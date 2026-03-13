import tmi from 'tmi.js';

export interface ChatMessage {
    id: string;
    user: string;
    text: string;
    color?: string;
    timestamp: number;
}

// We'll use a singleton pattern for the Twitch client so we can easily share it
class TwitchChatService {
    private client: tmi.Client | null = null;
    private channel: string = '';
    private messageListeners: ((msg: ChatMessage) => void)[] = [];
    private commandListeners: ((command: string, user: string, msg: string) => void)[] = [];

    // Game State
    public activePlayers: Record<string, number> = {}; // username -> score
    private currentValidAnswers: string[] | null = null;
    private onScoreUpdateCallback: (() => void) | null = null;

    public connect(channelName: string) {
        if (this.client) {
            this.disconnect();
        }

        this.channel = channelName;
        this.client = new tmi.Client({
            options: { debug: false },
            connection: {
                reconnect: true,
                secure: true
            },
            channels: [channelName]
        });

        this.client.connect().catch(console.error);

        this.client.on('message', (channel, tags, message, self) => {
            if (self) return; // Ignore messages from the bot itself (if authenticated)

            const chatMsg: ChatMessage = {
                id: tags.id || Math.random().toString(36).substring(7),
                user: tags['display-name'] || tags.username || 'Anonymous',
                text: message,
                color: tags.color || '#FFFFFF',
                timestamp: Date.now()
            };

            // Notify all general message listeners
            this.messageListeners.forEach(listener => listener(chatMsg));

            // Check for specific commands (e.g., !join, A, B, C)
            this.checkCommands(message, chatMsg.user);
        });
    }

    public disconnect() {
        if (this.client) {
            this.client.disconnect();
            this.client = null;
        }
    }

    public onMessage(listener: (msg: ChatMessage) => void) {
        this.messageListeners.push(listener);
        return () => {
            this.messageListeners = this.messageListeners.filter(l => l !== listener);
        };
    }

    public onCommand(listener: (command: string, user: string, msg: string) => void) {
        this.commandListeners.push(listener);
        return () => {
            this.commandListeners = this.commandListeners.filter(l => l !== listener);
        };
    }

    private currentTargetIndex: number = -1;

    private checkCommands(message: string, user: string) {
        const msgLower = message.trim().toLowerCase();

        // Command "!join"
        if (msgLower === '!join') {
            if (this.activePlayers[user] === undefined) {
                this.activePlayers[user] = 0; // Initialize player score
                this.notifyCommand('!join', user, message);
                this.onScoreUpdateCallback?.();
            }
        }

        // Quiz answers (1, 2, 3 or A, B, C)
        if (this.currentValidAnswers && this.currentValidAnswers.includes(msgLower)) {
            if (this.activePlayers[user] !== undefined) {
                this.notifyCommand(msgLower.toUpperCase(), user, message);

                // Evaluate correctness
                let answerIndex = -1;
                if (['1', 'a'].includes(msgLower)) answerIndex = 0;
                else if (['2', 'b'].includes(msgLower)) answerIndex = 1;
                else if (['3', 'c'].includes(msgLower)) answerIndex = 2;

                if (answerIndex === this.currentTargetIndex) {
                    this.awardPoints(user, 10); // +10 points for a correct answer!
                }
            }
        }
    }

    private notifyCommand(command: string, user: string, rawMsg: string) {
        this.commandListeners.forEach(listener => listener(command, user, rawMsg));
    }

    // --- Quiz Logic Hooks ---
    public startListeningForAnswers(validAnswers: string[], targetCorrectIndex: number, onUpdate: () => void) {
        this.currentValidAnswers = validAnswers;
        this.currentTargetIndex = targetCorrectIndex;
        this.onScoreUpdateCallback = onUpdate;
    }

    public stopListeningForAnswers() {
        this.currentValidAnswers = null;
        this.currentTargetIndex = -1;
        this.onScoreUpdateCallback = null;
    }

    public awardPoints(user: string, points: number) {
        if (this.activePlayers[user] !== undefined) {
            this.activePlayers[user] += points;
            this.onScoreUpdateCallback?.();
        }
    }
}

export const twitchService = new TwitchChatService();

// Expose functional wrappers for the React components
export const startListeningForAnswers = (validAnswers: string[], targetCorrectIndex: number, onUpdate: () => void) => {
    twitchService.startListeningForAnswers(validAnswers, targetCorrectIndex, onUpdate);
}

export const stopListeningForAnswers = () => {
    twitchService.stopListeningForAnswers();
}

export const activePlayers = () => twitchService.activePlayers;
