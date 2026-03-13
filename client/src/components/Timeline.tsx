import { EvolutionStep } from "../data/evolutionData";
import { RobotCompanion } from "./RobotCompanion";
import { motion } from "framer-motion";
import { usePerformance } from "../contexts/PerformanceContext";

interface TimelineProps {
  stepsData: EvolutionStep[];
  currentStep: number;
  onStepClick: (index: number) => void;
  panelOpen?: boolean;
}

export default function Timeline({ stepsData, currentStep, onStepClick, panelOpen }: TimelineProps) {
  const { isLite } = usePerformance();
  return (
    <div className="fixed bottom-0 left-0 w-full h-16 bg-gradient-to-t from-[#02050f] to-transparent flex items-end justify-center pb-4 z-[90] pointer-events-none transition-all duration-500" style={{ filter: (!isLite && panelOpen) ? 'blur(4px)' : 'none', opacity: panelOpen ? 0.6 : 1 }}>
      <div className="flex items-center gap-1 w-full max-w-5xl px-8 pointer-events-auto">
        {stepsData.map((step, index) => {
          const isActive = index === currentStep;
          const isPast = index < currentStep;
          const distance = currentStep >= 0 ? Math.abs(index - currentStep) : 0;
          const blurAmount = isLite ? 0 : Math.min(distance * 0.8, 4);
          const distanceOpacity = Math.max(1 - distance * 0.08, 0.5);

          return (
            <div key={step.id} className="flex items-center flex-1 last:flex-none group cursor-none" onClick={() => onStepClick(index)}
              style={{
                filter: (!isLite && distance > 0) ? `blur(${blurAmount}px)` : 'none',
                opacity: distanceOpacity,
                transition: 'filter 0.5s ease, opacity 0.5s ease',
              }}
            >
              <div className="relative flex flex-col items-center">
                <div className="absolute bottom-6 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-panel-glass border border-neon-cyan text-white text-xs py-1 px-3 rounded pointer-events-none shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                  {step.title}
                </div>

                {isActive && (
                  <motion.div 
                    layoutId="timeline-robot"
                    transition={{ type: "spring", stiffness: 50, damping: 14 }}
                    className="absolute bottom-2 pointer-events-none flex justify-center items-end z-50" 
                    style={{ width: '0px' }}
                  >
                    <div className="origin-bottom scale-75 pointer-events-auto">
                      <RobotCompanion currentStep={currentStep} inline={true} />
                    </div>
                  </motion.div>
                )}

                <div
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${isActive
                    ? 'border-neon-gold bg-neon-gold shadow-[0_0_15px_#FFD700] scale-125'
                    : isPast
                      ? 'border-neon-cyan bg-neon-cyan shadow-[0_0_10px_#00F0FF]'
                      : 'border-slate-700 bg-slate-900 group-hover:border-neon-cyan group-hover:bg-neon-cyan/50'
                    }`}
                />
              </div>

              {index < stepsData.length - 1 && (
                <div className={`flex-1 mx-2 transition-all duration-500 ${isPast || isActive ? 'h-[4px] bg-[#00F0FF] shadow-[0_0_20px_#00F0FF,0_0_40px_rgba(0,240,255,0.7)]' : 'h-[2px] bg-slate-800'
                  }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}