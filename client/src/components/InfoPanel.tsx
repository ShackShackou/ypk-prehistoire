import { Maximize2, X, Brain, PenTool, BookOpen } from "lucide-react";
import { EvolutionStep } from "../data/evolutionData";
import { useRef, useEffect, useState } from "react";
import { usePerformance } from "../contexts/PerformanceContext";

interface InfoPanelProps {
  step: EvolutionStep | null;
  subStepIndex?: number;
  isOpen: boolean;
  isHidden: boolean;
  onClose: () => void;
}

// Typewriter effect component
const TypeWriter = ({ content, speed = 2, resetKey }: { content: string, speed?: number, resetKey: any }) => {
  const [displayedContent, setDisplayedContent] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    setDisplayedContent("");
    setIsTyping(true);

    const typeSpeed = speed;
    let i = 0;
    let rafId = 0;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const typeNext = () => {
      if (cancelled) return;
      if (i < content.length) {
        if (content[i] === '<') {
          const tagEnd = content.indexOf('>', i);
          if (tagEnd !== -1) {
            i = tagEnd + 1;
          } else {
            i++;
          }
        } else {
          i += 3;
        }

        if (i > content.length) i = content.length;
        setDisplayedContent(content.substring(0, i));

        if (i < content.length) {
          rafId = requestAnimationFrame(() => {
            if (cancelled) return;
            timerId = setTimeout(typeNext, typeSpeed);
          });
        } else {
          setIsTyping(false);
        }
      } else {
        setIsTyping(false);
      }
    };

    typeNext();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [content, resetKey]);

  return (
    <div className="relative">
      <div
        className="content-html"
        dangerouslySetInnerHTML={{ __html: displayedContent }}
      />
      {isTyping && (
        <span className="inline-block w-2 h-4 bg-neon-cyan animate-pulse ml-1 align-middle" />
      )}
    </div>
  );
};

export default function InfoPanel({ step, subStepIndex = 0, isOpen, isHidden, onClose }: InfoPanelProps) {
  const { isLite } = usePerformance();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeTab, setActiveTab] = useState<'histoire' | 'stats' | 'outils'>('histoire');

  useEffect(() => {
    if (videoRef.current) {
      if (isOpen && step?.video) {
        videoRef.current.play().catch(e => console.log("Clic requis."));
      } else {
        videoRef.current.pause();
      }
    }
  }, [isOpen, step]);

  // Reset tab when step changes
  useEffect(() => {
    setActiveTab('histoire');
  }, [step?.id]);

  const toggleFullScreen = () => {
    if (!videoRef.current) return;
    const vid = videoRef.current as any;
    if (vid.requestFullscreen) vid.requestFullscreen();
    else if (vid.webkitRequestFullscreen) vid.webkitRequestFullscreen();
    else if (vid.msRequestFullscreen) vid.msRequestFullscreen();
  };

  return (
    <div
      id="info-panel"
      className={`fixed top-0 w-[500px] max-w-full bg-[var(--color-panel-glass)] ${isLite ? '' : 'backdrop-blur-[15px]'} border-l border-neon-cyan shadow-[-15px_15px_40px_rgba(0,0,0,0.8)] p-10 box-border overflow-hidden z-[150] pointer-events-auto transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${isOpen && !isHidden ? 'right-0 opacity-100' : '-right-[600px] opacity-0'}`}
      style={{ height: '100vh' }}
    >
      <button
        className="close-btn absolute top-5 right-5 bg-transparent border-none text-[30px] text-neon-cyan p-0 transition-transform hover:scale-110 hover:text-white z-10"
        onClick={onClose}
      >
        <X size={32} />
      </button>

      {step && (
        <>
          <div className="flex-shrink-0">
            <h2 id="info-title" className="font-display text-[32px] m-0 mb-1 text-white leading-[1.1] uppercase">{step.title}</h2>
            <div id="info-date" className="text-neon-gold font-semibold text-base mb-6 pb-2 border-b border-neon-gold/30">{step.date}</div>

            {step.img ? (
              <div className="rounded overflow-hidden mb-6 border border-neon-cyan/30 relative group pointer-events-none shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                <img id="info-img" src={step.img} alt="Document Référence" className="w-full h-[220px] object-cover border border-[#334] shadow-[0_10px_20px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </div>
            ) : step.video ? (
              <div id="video-container" className="flex flex-col gap-2.5 mb-6">
                <video
                  ref={videoRef}
                  id="info-video"
                  src={step.video}
                  controls
                  loop
                  muted
                  autoPlay
                  playsInline
                  className="w-full h-[220px] object-cover rounded-lg border border-[#334] shadow-[0_10px_20px_rgba(0,0,0,0.5)] bg-black"
                />
                <button
                  className="fullscreen-btn w-full p-1.5 text-sm bg-neon-cyan/10 border border-neon-cyan text-neon-cyan rounded-lg font-bold transition-all duration-300 hover:bg-neon-cyan hover:text-black hover:shadow-[0_0_15px_#00F0FF] flex items-center justify-center gap-2"
                  onClick={toggleFullScreen}
                >
                  <Maximize2 size={18} /> Plein Écran (F)
                </button>
              </div>
            ) : (
              <div className="mb-6 w-full h-[220px] rounded-lg border border-dashed border-slate-600 bg-slate-900/40 flex flex-col items-center justify-center gap-3">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="text-slate-500 text-sm italic">Document de référence à venir</span>
              </div>
            )}

            {/* TABS NAVIGATION */}
            <div className="flex border-b border-slate-700 mb-6 relative">
              <button
                onClick={() => setActiveTab('histoire')}
                className={`flex items-center gap-2 pb-2 px-3 transition-colors font-semibold text-xs ${activeTab === 'histoire' ? 'text-neon-cyan' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <BookOpen size={14} /> Histoire
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`flex items-center gap-2 pb-2 px-3 transition-colors font-semibold text-xs ${activeTab === 'stats' ? 'text-neon-cyan' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Brain size={14} /> Anatomie
              </button>
              <button
                onClick={() => setActiveTab('outils')}
                className={`flex items-center gap-2 pb-2 px-3 transition-colors font-semibold text-xs ${activeTab === 'outils' ? 'text-neon-cyan' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <PenTool size={14} /> Outils
              </button>

              {/* Active tab indicator line */}
              <div
                className="absolute bottom-[-1px] h-[2px] bg-neon-cyan transition-all duration-300 shadow-[0_0_8px_#00F0FF]"
                style={{
                  left: activeTab === 'histoire' ? '0' : activeTab === 'stats' ? '110px' : '230px',
                  width: activeTab === 'histoire' ? '100px' : activeTab === 'stats' ? '110px' : '100px'
                }}
              />
            </div>
          </div>

          {/* TAB CONTENT - Scrollable area */}
          <div className="flex-1 overflow-y-auto pr-2 info-scroll pb-10">
            {activeTab === 'histoire' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <TypeWriter content={step.content} resetKey={step.id} />
                {/* Sub-steps revealed by "Plus" button */}
                {step.subSteps && subStepIndex > 0 && (
                  <div className="mt-6 flex flex-col gap-3">
                    {step.subSteps.slice(0, subStepIndex).map((sub, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-neon-cyan/5 border border-neon-cyan/20 rounded-lg animate-in fade-in slide-in-from-bottom-2 duration-300"
                        style={{ animationDelay: `${idx * 100}ms` }}
                      >
                        <h4 className="text-neon-cyan font-bold text-sm uppercase tracking-wider mb-1">{sub.title}</h4>
                        <p className="text-slate-300 text-sm leading-relaxed m-0">{sub.description}</p>
                        {sub.img && <img src={sub.img} alt={sub.title} className="mt-2 w-full h-32 object-cover rounded border border-slate-700" />}
                      </div>
                    ))}
                    {subStepIndex < step.subSteps.length && (
                      <p className="text-neon-green text-xs italic text-center mt-1 animate-pulse">Appuyez sur + pour plus de détails...</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'stats' && step.stats && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 flex flex-col gap-4">
                <div className="bg-slate-900/50 border border-slate-700 p-4 rounded-lg flex items-center gap-4">
                  <div className="bg-neon-cyan/10 p-3 rounded-full text-neon-cyan">
                    <Brain size={24} />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Volume Crânien</div>
                    <div className="text-lg text-white font-mono">{step.stats.cranial_capacity}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900/50 border border-slate-700 p-4 rounded-lg text-center">
                    <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Taille estimée</div>
                    <div className="text-neon-gold font-mono">{step.stats.height}</div>
                  </div>
                  <div className="bg-slate-900/50 border border-slate-700 p-4 rounded-lg text-center">
                    <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Poids estimé</div>
                    <div className="text-neon-gold font-mono">{step.stats.weight}</div>
                  </div>
                </div>

                <div className="bg-slate-900/50 border border-slate-700 p-4 rounded-lg">
                  <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Régime Alimentaire</div>
                  <div className="text-white border-l-2 border-neon-cyan pl-3 py-1 bg-neon-cyan/5">
                    {step.stats.diet}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'outils' && step.tools && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <p className="text-slate-300 mb-4">Technologies et inventions marquantes de cette époque :</p>
                <div className="flex flex-col gap-3">
                  {step.tools.map((tool, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-900/80 to-transparent border border-slate-800 rounded-lg hover:border-neon-cyan/50 transition-colors"
                      style={{ animationDelay: `${idx * 150}ms` }}
                    >
                      <div className="w-8 h-8 rounded bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center text-neon-cyan flex-shrink-0">
                        <PenTool size={16} />
                      </div>
                      <span className="text-white font-medium">{tool}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fallback messages if data missing */}
            {activeTab === 'stats' && !step.stats && (
              <p className="text-slate-500 italic">Données anatomiques non disponibles pour cette étape.</p>
            )}
            {activeTab === 'outils' && !step.tools && (
              <p className="text-slate-500 italic">Outils non documentés pour cette étape.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}