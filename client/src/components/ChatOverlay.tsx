import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { twitchService, ChatMessage } from "../lib/twitchChat";

const mockMessages: ChatMessage[] = [
    { id: '1', user: "Cadavre", color: "#FF5733", text: "Est-ce qu'on parle de Néandertal ?", timestamp: Date.now() },
    { id: '2', user: "Chac", color: "#33FF57", text: "La ligne bleue est stylée !", timestamp: Date.now() },
    { id: '3', user: "Metal_Fatigué", color: "#3357FF", text: "Toumaï c'est pas encore sûr...", timestamp: Date.now() },
];

export const ChatOverlay: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);

    // Fallback interval for mock messages if no real ones arrive
    const [mockIndex, setMockIndex] = useState(0);
    const fallbackMocks = [
        { user: "PalaeoFan", color: "#F333FF", text: "Lascaux c'est pour quand ?" },
        { user: "Shack", color: "#FF5733", text: "Jai envie de chier" },
        { user: "DinoRex", color: "#FF33A8", text: "Trop bien l'encart Climat !" },
        { user: "Historicus", color: "#33FFF3", text: "Out of Africa 2 let's go." },
    ];

    useEffect(() => {
        // Connect to a default channel (e.g., the user's friend's channel)
        twitchService.connect('youphok');

        const unsubscribe = twitchService.onMessage((msg) => {
            setMessages((prev) => {
                const updated = [...prev, msg];
                if (updated.length > 5) return updated.slice(updated.length - 5);
                return updated;
            });
        });

        // Also run a slow mock interval just in case the stream is offline
        // so the presentation still looks "alive"
        const fallbackInterval = setInterval(() => {
            setMockIndex(prev => {
                const next = (prev + 1) % fallbackMocks.length;
                const mock = fallbackMocks[next];
                setMessages(current => {
                    const newMsg: ChatMessage = {
                        id: Math.random().toString(36),
                        ...mock,
                        timestamp: Date.now()
                    };
                    const updated = [...current, newMsg];
                    if (updated.length > 5) return updated.slice(updated.length - 5);
                    return updated;
                });
                return next;
            });
        }, 8000);

        return () => {
            unsubscribe();
            clearInterval(fallbackInterval);
            twitchService.disconnect();
        };
    }, []);

    return (
        <div className="fixed bottom-8 left-4 w-64 md:w-80 h-[280px] z-[300] pointer-events-none flex flex-col justify-end overflow-hidden">
            {/* Header removed */}

            {/* Gradient mask to fade out top messages cleanly */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/10 pointer-events-none z-0" style={{ maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 100%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 100%)' }} />

            <div className="flex flex-col gap-[2px] justify-end h-full z-10 pb-2">
                <AnimatePresence>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, x: 20, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                            className="bg-transparent text-white/90 text-[13px] px-3 py-1.5 border-l-[3px] flex items-start leading-tight"
                            style={{
                                borderColor: msg.color,
                                borderTopRightRadius: '4px',
                                borderBottomRightRadius: '4px',
                                textShadow: '0 2px 8px rgba(0, 0, 0, 0.75)',
                            }}
                        >
                            <span className="font-bold mr-2 text-shadow-sm shrink-0" style={{ color: msg.color }}>
                                {msg.user}:
                            </span>
                            <span className="break-words" style={{ fontSize: '13px' }}>{msg.text}</span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};
