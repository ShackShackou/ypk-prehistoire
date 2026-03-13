import { useState } from "react";
import { EvolutionStep } from "../data/evolutionData";
import { ChevronDown, ChevronRight, X } from "lucide-react";

interface TreeNavProps {
    stepsData: EvolutionStep[];
    currentStep: number;
    revealedSteps: Set<number>;
    onStepClick: (index: number) => void;
    onClose: () => void;
}

export default function TreeNav({ stepsData, currentStep, revealedSteps, onStepClick, onClose }: TreeNavProps) {
    const [expandedStep, setExpandedStep] = useState<number | null>(currentStep);

    return (
        <div className="fixed inset-0 z-[300] flex" style={{ animation: 'treeNavIn 0.4s ease forwards' }}>
            <style>{`
        @keyframes treeNavIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes treeSlideIn {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>

            {/* Dark overlay */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

            {/* Tree panel — centered */}
            <div
                className="relative z-10 m-auto w-[500px] max-h-[80vh] overflow-y-auto rounded-2xl border border-neon-cyan/30 bg-[#060f1e]/95 backdrop-blur-xl shadow-[0_0_60px_rgba(0,240,255,0.1)]"
                style={{ animation: 'treeSlideIn 0.4s ease 0.1s both' }}
            >
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3 border-b border-neon-cyan/20 bg-[#060f1e]/95 backdrop-blur-md">
                    <h3 className="text-sm font-display tracking-widest text-neon-cyan uppercase">
                        🌍 Arbre de l'Évolution
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-white/50 hover:text-white transition-colors"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Step list */}
                <div className="py-2">
                    {stepsData.map((step, i) => {
                        const isRevealed = revealedSteps.has(i);
                        const isCurrent = i === currentStep;
                        const isExpanded = expandedStep === i;
                        const hasSubs = step.subSteps && step.subSteps.length > 0;

                        return (
                            <div key={i}>
                                {/* Main step row */}
                                <button
                                    className={`w-full flex items-center gap-3 px-4 py-1.5 text-left transition-all duration-200 hover:bg-neon-cyan/10 group ${isCurrent ? 'bg-neon-cyan/15 border-l-2 border-neon-cyan' : 'border-l-2 border-transparent'
                                        } ${!isRevealed ? 'opacity-40' : ''}`}
                                    onClick={() => {
                                        onStepClick(i);
                                        onClose();
                                    }}
                                >
                                    {/* Node indicator */}
                                    <div className={`w-3 h-3 rounded-full flex-shrink-0 transition-all ${isCurrent
                                            ? 'bg-neon-cyan shadow-[0_0_8px_#00F0FF]'
                                            : isRevealed
                                                ? 'bg-white/40 group-hover:bg-neon-cyan/60'
                                                : 'bg-white/15'
                                        }`} />

                                    {/* Step info */}
                                    <div className="flex-1 min-w-0">
                                        <div className={`text-[11px] font-semibold truncate ${isCurrent ? 'text-neon-cyan' : 'text-white/80 group-hover:text-white'
                                            }`}>
                                            {step.title}
                                        </div>
                                        <div className="text-[10px] text-white/30 truncate">
                                            {step.date}
                                        </div>
                                    </div>

                                    {/* Expand toggle for substeps */}
                                    {hasSubs && (
                                        <div
                                            className="text-white/30 hover:text-neon-cyan p-1"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setExpandedStep(isExpanded ? null : i);
                                            }}
                                        >
                                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                        </div>
                                    )}
                                </button>

                                {/* Substeps */}
                                {hasSubs && isExpanded && (
                                    <div className="ml-8 border-l border-white/10">
                                        {step.subSteps!.map((sub, si) => (
                                            <div
                                                key={si}
                                                className="flex items-start gap-2 px-4 py-2 text-[10px] text-white/50 hover:text-white/80 hover:bg-white/5 transition-all cursor-default"
                                            >
                                                <div className="w-1.5 h-1.5 rounded-full bg-white/20 mt-1 flex-shrink-0" />
                                                <div>
                                                    <span className="text-white/60 font-medium">{sub.title}</span>
                                                    <span className="text-white/30 ml-1">— {sub.description.slice(0, 80)}...</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
