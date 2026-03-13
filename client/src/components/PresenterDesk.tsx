import { EvolutionStep } from "../data/evolutionData";
import { Mic, Volume2, VolumeX, Clock, MonitorPlay, Settings2 } from "lucide-react";
import { useState, useEffect } from "react";
import { soundEngine } from "../lib/soundEngine";
import { motion, AnimatePresence } from "framer-motion";

interface PresenterDeskProps {
  step: EvolutionStep | null;
  totalSteps: number;
}

export default function PresenterDesk({ step, totalSteps }: PresenterDeskProps) {
  const [time, setTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Timer logic
  useEffect(() => {
    const interval = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    soundEngine.setMuted(!isMuted);
    if (isMuted) soundEngine.playClick();
  };

  return (
    <motion.div 
      className="fixed top-1/2 -translate-y-1/2 z-[150]"
      initial={false}
      animate={{ 
        x: isOpen ? 32 : -300 // 32px (left-8) or hidden
      }}
      transition={{ 
        type: "spring", 
        stiffness: 300, 
        damping: 25,
        mass: 1
      }}
    >
      {/* Toggle Handle */}
      <button 
        onClick={() => {
          setIsOpen(!isOpen);
          soundEngine.playClick();
        }}
        className="absolute -right-8 top-1/2 -translate-y-1/2 w-8 h-16 bg-panel-glass border-y border-r border-neon-cyan/50 rounded-r-lg flex items-center justify-center text-neon-cyan hover:bg-neon-cyan/20 cursor-none shadow-[5px_0_15px_rgba(0,0,0,0.5)]"
      >
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
          <Settings2 size={16} />
        </motion.div>
      </button>

      <div className="w-[280px] bg-panel-glass backdrop-blur-xl border border-neon-cyan/50 rounded-xl p-5 shadow-[0_0_30px_rgba(0,0,0,0.8)] flex flex-col gap-5">
        
        {/* Header / Status */}
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2 text-neon-red animate-pulse">
            <MonitorPlay size={16} />
            <span className="text-xs font-bold tracking-wider uppercase">En Ligne</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-neon-gold bg-black/50 px-2 py-1 rounded">
            <Clock size={14} />
            <span>{formatTime(time)}</span>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex justify-between items-center bg-black/40 p-2 rounded-lg border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold uppercase">Système Audio</span>
          <div className="flex gap-2">
            <button 
              onClick={toggleMute}
              className={`p-2 rounded-md transition-colors cursor-none ${isMuted ? 'bg-red-500/20 text-red-400' : 'bg-neon-cyan/20 text-neon-cyan'}`}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button className="p-2 rounded-md bg-neon-cyan/20 text-neon-cyan cursor-none">
              <Mic size={16} />
            </button>
          </div>
        </div>

        {/* Presenter Teleprompter */}
        <div className="flex-1 flex flex-col gap-2">
          <div className="text-xs text-neon-cyan uppercase tracking-wider font-bold flex items-center justify-between">
            <span>Notes du Présentateur</span>
            <span className="text-slate-500 font-mono">
              {step ? `${step.id + 1}/${totalSteps}` : 'Vue Globale'}
            </span>
          </div>
          
          <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-4 min-h-[150px] relative group overflow-hidden">
            {/* Scanline effect over notes */}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #00F0FF 2px, #00F0FF 4px)' }}></div>
            
            <AnimatePresence mode="wait">
              {step ? (
                <motion.p 
                  key={`note-${step.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="text-sm text-slate-300 font-medium leading-relaxed relative z-10"
                >
                  {step.presenterNotes}
                </motion.p>
              ) : (
                <motion.div 
                  key="no-note"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center h-full text-slate-500 italic text-sm relative z-10"
                >
                  Sélectionnez une époque...
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        
      </div>
    </motion.div>
  );
}