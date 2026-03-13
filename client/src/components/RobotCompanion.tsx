import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RobotIdle, RobotReact, RobotPanic } from "./RobotAssets";
import { soundEngine } from "@/lib/soundEngine";

interface RobotCompanionProps {
    currentStep: number;
    inline?: boolean;
}

export const RobotCompanion: React.FC<RobotCompanionProps> = ({ currentStep, inline }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [clicked, setClicked] = useState(false);
    const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
        };
    }, []);

    // Determine robot state
    let RobotState = RobotIdle;
    let tooltipText = "Bip ! Prêt à explorer le temps !";

    if (clicked) {
        RobotState = RobotReact;
        tooltipText = "Hé ! Ne tape pas sur la carrosserie !";
    } else if (currentStep === -1) {
        RobotState = RobotPanic;
        tooltipText = "Attention !! Le BIG BANG !!";
    } else if (currentStep > 8) {
        RobotState = RobotReact;
        tooltipText = "Les humains... fascinants, non ?";
    } else if (isHovered) {
        RobotState = RobotReact;
        tooltipText = "Besoin d'aide temporelle ?";
    } else if (currentStep >= 0) {
        RobotState = RobotIdle;
        tooltipText = "J'enregistre toutes ces données...";
    }

    const handleClick = () => {
        soundEngine.playClick();
        setClicked(true);
        if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
        clickTimerRef.current = setTimeout(() => setClicked(false), 2000);
    };

    return (
        <div
            className={`${inline ? 'relative mb-2' : 'fixed bottom-6 left-6'} z-[100] cursor-pointer flex items-end gap-3 pointer-events-auto`}
            onMouseEnter={() => { soundEngine.playHover(); setIsHovered(true); }}
            onMouseLeave={() => setIsHovered(false)}
            onClick={handleClick}
        >
            <motion.div
                animate={{
                    y: [0, -10, 0],
                    rotate: isHovered ? [0, -5, 5, 0] : 0,
                }}
                transition={{
                    y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 0.5 }
                }}
                className="w-24 h-24 filter drop-shadow-[0_0_10px_rgba(0,240,255,0.3)]"
            >
                <RobotState transform="scale(0.15) translate(0, 200)" />
            </motion.div>

            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, x: -10, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -10, scale: 0.9 }}
                        className={`bg-panel-glass backdrop-blur-md border border-cyan-500/30 text-cyan-50 font-mono text-xs p-3 rounded-lg shadow-[0_0_15px_rgba(0,240,255,0.2)] max-w-[200px] ${inline ? 'absolute bottom-full left-1/2 -translate-x-1/2 mb-4 text-center' : 'rounded-bl-none'}`}
                    >
                        {tooltipText}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
