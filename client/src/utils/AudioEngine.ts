class AudioEngine {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private currentOscillators: OscillatorNode[] = [];
    private currentSources: AudioBufferSourceNode[] = [];

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.connect(this.ctx.destination);
            // Lower master volume to be safe
            this.masterGain.gain.value = 0.5;
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    private playTone(freq: number, type: OscillatorType, startTime: number, duration: number, vol: number = 0.5) {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(vol, startTime + (duration * 0.1));
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(startTime);
        osc.stop(startTime + duration);
        this.currentOscillators.push(osc);

        osc.onended = () => {
            const index = this.currentOscillators.indexOf(osc);
            if (index > -1) this.currentOscillators.splice(index, 1);
        };
    }

    private playNoise(startTime: number, duration: number, isRumble: boolean = false, vol: number = 1) {
        if (!this.ctx || !this.masterGain) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // Brown noise approximation for rumble, White noise for impact explosion
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            if (isRumble) {
                lastOut = (lastOut + (0.02 * white)) / 1.02;
                data[i] = lastOut * 3.5;
            } else {
                data[i] = white;
            }
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        // Rumble gets a lowpass filter so it's a deep EQ bass sound.
        filter.type = isRumble ? 'lowpass' : 'bandpass';
        filter.frequency.value = isRumble ? 400 : 1200;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(isRumble ? 0 : vol, startTime);
        if (isRumble) {
            gain.gain.linearRampToValueAtTime(vol, startTime + 0.5);
            gain.gain.linearRampToValueAtTime(0, startTime + duration);
        } else {
            // sharp impact explosion decay
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        }

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        noise.start(startTime);
        this.currentSources.push(noise);

        noise.onended = () => {
            const index = this.currentSources.indexOf(noise);
            if (index > -1) this.currentSources.splice(index, 1);
        };
    }

    playAct1() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        // Peaceful pentatonic notes (Nature/Calm vibes) -> C major pentatonic
        const notes = [130.81, 146.83, 164.81, 196.00, 220.00]; // C3, D3, E3, G3, A3
        for (let i = 0; i < 8; i++) {
            const freq = notes[Math.floor(Math.random() * notes.length)];
            this.playTone(freq, 'sine', now + i * 0.5, 2.0, 0.4);
        }
    }

    playAct2() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        // Suspense bass build up and reaction "sting" (dissonance)
        this.playTone(55, 'sawtooth', now, 2, 0.5); // Low rumble chord
        this.playTone(58, 'sawtooth', now, 2, 0.5); // Slightly dissonant

        // High pitched dramatic string approximation
        this.playTone(880, 'sine', now + 0.5, 1.5, 0.2);
    }

    playAct3() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        // Panic Sequence: Continuous deep rumble for earthquake
        this.playNoise(now, 3, true, 2.0);

        // Fast repeating alarm/panic high beeps
        for (let i = 0; i < 12; i++) {
            this.playTone(1200 + Math.random() * 400, 'square', now + i * 0.25, 0.1, 0.1);
        }
    }

    playAct4() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        // MASSIVE IMPACT
        // 1. Initial sharp bang (White noise)
        this.playNoise(now, 4, false, 2.5);
        // 2. Lingering Low frequency explosion rumble (Brown noise)
        this.playNoise(now, 5, true, 3.0);
        // 3. Eerie aftermath descending bass tone (Cosmic hollow wind)
        this.playTone(60, 'sine', now, 6, 1.5);
    }

    stopAll() {
        const now = this.ctx?.currentTime || 0;
        this.currentOscillators.forEach(osc => { try { osc.stop(now); } catch (e) { } });
        this.currentSources.forEach(src => { try { src.stop(now); } catch (e) { } });
        this.currentOscillators = [];
        this.currentSources = [];
    }
}

export const audioEngine = new AudioEngine();
