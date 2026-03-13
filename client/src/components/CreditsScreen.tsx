import { motion, AnimatePresence } from "framer-motion";
import { X, Heart } from "lucide-react";

interface CreditsScreenProps {
    isOpen: boolean;
    onClose: () => void;
}

const collaborators = [
    {
        name: "Cadavre",
        role: "Producteur & Cinéaste",
        description: "Celui qui allume le feu. Donne la vie au projet par ses vidéos et recommandations.",
        emoji: "🔥",
        color: "#FF6B35",
    },
    {
        name: "Shack",
        role: "Designer & Animateur",
        description: "L'artiste rupestre. Dessine les personnages et anime les scènes sur les murs de la grotte numérique.",
        emoji: "🎨",
        color: "#00F0FF",
    },
    {
        name: "Tourtot",
        role: "Scientifique & Narrateur",
        description: "Le chasseur de savoirs. Traque, étudie et met en forme la science derrière chaque époque.",
        emoji: "🔬",
        color: "#FFD700",
    },
    {
        name: "Metal Fatigué",
        role: "Musicien",
        description: "Le maître des ondes. Compose toutes les musiques et ambiances sonores du projet.",
        emoji: "🎸",
        color: "#9D4EDD",
    },
    {
        name: "Paknous",
        role: "Relecteur",
        description: "L'œil de lynx. Relit attentivement les notes et corrige les erreurs du passé.",
        emoji: "📖",
        color: "#4ADE80",
    },
];

export default function CreditsScreen({ isOpen, onClose }: CreditsScreenProps) {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[500] flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {/* Cave background */}
                <div
                    className="absolute inset-0"
                    style={{
                        background: "radial-gradient(ellipse at 50% 80%, #2a1a0a 0%, #1a0f05 40%, #0a0502 70%, #000 100%)",
                    }}
                />

                {/* Cave texture overlay */}
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.828-1.415 1.415L51.8 0h2.827zM5.373 0l-.83.828L5.96 2.243 8.2 0H5.374zM48.97 0l3.657 3.657-1.414 1.414L46.143 0h2.828zM11.03 0L7.372 3.657 8.787 5.07 13.857 0H11.03zm32.284 0L49.8 6.485 48.384 7.9l-7.9-7.9h2.83zM16.686 0L10.2 6.485 11.616 7.9l7.9-7.9h-2.83z' fill='%23ffffff' fill-opacity='0.05' fill-rule='evenodd'/%3E%3C/svg%3E")`,
                    }}
                />

                {/* Flickering firelight effect */}
                <div
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-20"
                    style={{
                        background: "radial-gradient(circle, rgba(255,107,53,0.4) 0%, rgba(255,165,0,0.2) 30%, transparent 70%)",
                        animation: "fireFlicker 2s ease-in-out infinite alternate",
                    }}
                />

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 z-10 text-white/60 hover:text-white transition-colors"
                >
                    <X size={32} />
                </button>

                {/* Content - Hand-drawn Cave Scene */}
                <div className="relative z-10 w-full h-full max-w-5xl mx-auto flex flex-col items-center justify-center p-4">

                    {/* Title */}
                    <motion.div
                        initial={{ y: -30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="absolute top-12 left-1/2 -translate-x-1/2 text-center"
                    >
                        <h1
                            className="font-display text-4xl md:text-5xl text-amber-200 tracking-[0.15em] uppercase mb-2"
                            style={{ textShadow: "0 0 20px rgba(255,165,0,0.4)" }}
                        >
                            Merci
                        </h1>
                        <p className="text-amber-600/80 text-sm tracking-[0.3em] uppercase">
                            Les Artisans de la Grotte
                        </p>
                    </motion.div>

                    {/* SVG Campfire Scene */}
                    <div className="relative w-full aspect-video max-h-[70vh] flex items-center justify-center mt-16">
                        <svg viewBox="0 0 1000 600" className="w-full h-full max-w-4xl overflow-visible">
                            <defs>
                                <filter id="fire-glow" x="-50%" y="-50%" width="200%" height="200%">
                                    <feMerge><feMergeNode in="SourceGraphic" /></feMerge>
                                </filter>
                                {/* Rough/Sketchy filter for hand-drawn look */}
                                <filter id="sketchypath" x="-10%" y="-10%" width="120%" height="120%">
                                    <feMerge><feMergeNode in="SourceGraphic" /></feMerge>
                                </filter>
                            </defs>

                            {/* Background Elements (Stones, Cave Walls) */}
                            <path d="M 100 500 Q 200 480 300 510 T 500 500 T 700 520 T 900 490 L 900 600 L 100 600 Z" fill="#1c140d" filter="url(#sketchypath)" opacity="0.8" />
                            <path d="M 50 600 L 150 450 L 250 600 Z" fill="#2d2018" filter="url(#sketchypath)" opacity="0.6" />
                            <path d="M 800 600 L 880 470 L 950 600 Z" fill="#2d2018" filter="url(#sketchypath)" opacity="0.6" />

                            {/* The Campfire */}
                            <g transform="translate(500, 480)">
                                {/* Fire Glow Base */}
                                <ellipse cx="0" cy="-20" rx="80" ry="40" fill="#ff6b35" opacity="0.1" filter="url(#fire-glow)">
                                    <animate attributeName="rx" values="80; 90; 75; 85; 80" dur="2s" repeatCount="indefinite" />
                                    <animate attributeName="opacity" values="0.1; 0.15; 0.08; 0.12; 0.1" dur="1.5s" repeatCount="indefinite" />
                                </ellipse>

                                {/* Stones */}
                                <path d="M -40 10 Q -25 0 -10 12 Q 5 5 20 15 Q 35 8 45 20 Q 20 25 -10 25 Q -30 20 -40 10 Z" fill="#3a2e24" filter="url(#sketchypath)" />
                                <path d="M -30 15 Q -15 25 0 20 Q 15 28 30 18 Q 15 10 -15 15 Z" fill="#1c140d" />

                                {/* Logs */}
                                <path d="M -30 5 L 20 -10 L 25 -5 L -25 10 Z" fill="#2d1a11" filter="url(#sketchypath)" />
                                <path d="M -20 -10 L 30 5 L 25 10 L -25 -5 Z" fill="#3d261a" filter="url(#sketchypath)" />

                                {/* Flames */}
                                <path d="M -15 0 Q -20 -30 0 -50 Q 5 -20 10 0 Z" fill="#ff9e00" filter="url(#fire-glow)">
                                    <animate attributeName="d" values="M -15 0 Q -20 -30 0 -50 Q 5 -20 10 0 Z; M -10 0 Q -30 -40 -5 -60 Q 15 -30 15 0 Z; M -15 0 Q -20 -30 0 -50 Q 5 -20 10 0 Z" dur="1.2s" repeatCount="indefinite" />
                                </path>
                                <path d="M -5 5 Q 0 -40 20 -60 Q 25 -25 10 5 Z" fill="#ff3d00" filter="url(#fire-glow)">
                                    <animate attributeName="d" values="M -5 5 Q 0 -40 20 -60 Q 25 -25 10 5 Z; M -10 5 Q 10 -50 30 -70 Q 20 -20 5 5 Z; M -5 5 Q 0 -40 20 -60 Q 25 -25 10 5 Z" dur="0.9s" repeatCount="indefinite" />
                                </path>
                                <path d="M 5 0 Q 30 -20 15 -40 Q 5 -15 0 0 Z" fill="#ffea00">
                                    <animate attributeName="d" values="M 5 0 Q 30 -20 15 -40 Q 5 -15 0 0 Z; M 0 0 Q 20 -30 25 -45 Q -5 -20 5 0 Z; M 5 0 Q 30 -20 15 -40 Q 5 -15 0 0 Z" dur="1.5s" repeatCount="indefinite" />
                                </path>
                            </g>

                            {/* COLLABORATOR 1: CADAVRE (Left Foreground) */}
                            <g transform="translate(250, 480)">
                                {/* Stick/Sketch Figure */}
                                <path d="M 0 -30 C -20 -30 -20 -10 0 -10 C 20 -10 20 -30 0 -30 Z" fill="none" stroke="#FF6B35" strokeWidth="3" filter="url(#sketchypath)" />
                                <path d="M 0 -10 L 0 40" fill="none" stroke="#FF6B35" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Arms holding a camera or stick */}
                                <path d="M 0 0 L 30 10 L 40 -5" fill="none" stroke="#FF6B35" strokeWidth="3" filter="url(#sketchypath)" />
                                <path d="M 0 5 L 20 15" fill="none" stroke="#FF6B35" strokeWidth="3" filter="url(#sketchypath)" />
                                {/* Legs sitting */}
                                <path d="M 0 40 L 30 50 L 50 60" fill="none" stroke="#FF6B35" strokeWidth="4" filter="url(#sketchypath)" />
                                <path d="M 0 40 L -20 55" fill="none" stroke="#FF6B35" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Camera Box */}
                                <rect x="35" y="-15" width="20" height="15" fill="none" stroke="#FF6B35" strokeWidth="2" filter="url(#sketchypath)" />
                                <circle cx="55" cy="-7" r="5" fill="none" stroke="#FF6B35" strokeWidth="2" />
                            </g>

                            {/* COLLABORATOR 2: SHACK (Top Left Background) */}
                            <g transform="translate(350, 320)">
                                <path d="M 0 -25 C -15 -25 -15 -5 0 -5 C 15 -5 15 -25 0 -25 Z" fill="none" stroke="#00F0FF" strokeWidth="3" filter="url(#sketchypath)" />
                                <path d="M 0 -5 L 0 35" fill="none" stroke="#00F0FF" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Drawing on wall */}
                                <path d="M 0 5 L -30 -10 C -40 -20 -30 -30 -20 -40" fill="none" stroke="#00F0FF" strokeWidth="3" filter="url(#sketchypath)" />
                                {/* Legs standing */}
                                <path d="M 0 35 L -15 60" fill="none" stroke="#00F0FF" strokeWidth="4" filter="url(#sketchypath)" />
                                <path d="M 0 35 L 15 60" fill="none" stroke="#00F0FF" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Splash rough circles */}
                                <circle cx="-30" cy="-30" r="15" fill="none" stroke="#00F0FF" strokeWidth="1" strokeDasharray="4 4" filter="url(#sketchypath)" />
                            </g>

                            {/* COLLABORATOR 3: TOURTOT (Top Right Background) */}
                            <g transform="translate(680, 330)">
                                <path d="M 0 -25 C -15 -25 -15 -5 0 -5 C 15 -5 15 -25 0 -25 Z" fill="none" stroke="#FFD700" strokeWidth="3" filter="url(#sketchypath)" />
                                <path d="M 0 -5 L 0 35" fill="none" stroke="#FFD700" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Examining a skull/bone */}
                                <path d="M 0 5 L -20 15 L -25 5" fill="none" stroke="#FFD700" strokeWidth="3" filter="url(#sketchypath)" />
                                <circle cx="-25" cy="0" r="6" fill="none" stroke="#FFD700" strokeWidth="2" filter="url(#sketchypath)" />
                                {/* Legs sitting awkwardly */}
                                <path d="M 0 35 L -10 50 L -30 50" fill="none" stroke="#FFD700" strokeWidth="4" filter="url(#sketchypath)" />
                                <path d="M 0 35 L 15 50" fill="none" stroke="#FFD700" strokeWidth="4" filter="url(#sketchypath)" />
                            </g>

                            {/* COLLABORATOR 4: METAL FATIGUÉ (Right Foreground) */}
                            <g transform="translate(800, 480)">
                                <path d="M 0 -30 C -20 -30 -20 -10 0 -10 C 20 -10 20 -30 0 -30 Z" fill="none" stroke="#9D4EDD" strokeWidth="3" filter="url(#sketchypath)" />
                                <path d="M 0 -10 L 0 40" fill="none" stroke="#9D4EDD" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Playing an instrument (Guitar/Flute) */}
                                <path d="M 0 5 L -25 15 L -45 5" fill="none" stroke="#9D4EDD" strokeWidth="3" filter="url(#sketchypath)" />
                                <path d="M -10 10 L -30 25 M -5 12 L -25 27" fill="none" stroke="#9D4EDD" strokeWidth="1.5" filter="url(#sketchypath)" />
                                {/* Legs crossed */}
                                <path d="M 0 40 L -15 50 L 10 55" fill="none" stroke="#9D4EDD" strokeWidth="4" filter="url(#sketchypath)" />
                                <path d="M 0 40 L 20 45" fill="none" stroke="#9D4EDD" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Music Notes */}
                                <text x="-50" y="-10" fill="#9D4EDD" fontSize="24" fontFamily="serif" style={{ animation: "floatUp 3s infinite" }}>♪</text>
                                <text x="-30" y="-30" fill="#9D4EDD" fontSize="18" fontFamily="serif" style={{ animation: "floatUp 3s infinite 1.5s" }}>♫</text>
                            </g>

                            {/* COLLABORATOR 5: PAKNOUS (Top Center Background) */}
                            <g transform="translate(520, 260)">
                                <path d="M 0 -25 C -15 -25 -15 -5 0 -5 C 15 -5 15 -25 0 -25 Z" fill="none" stroke="#4ADE80" strokeWidth="3" filter="url(#sketchypath)" />
                                <path d="M 0 -5 L 0 35" fill="none" stroke="#4ADE80" strokeWidth="4" filter="url(#sketchypath)" />
                                {/* Reading a scroll or document */}
                                <path d="M 0 5 L -15 15 L -5 5" fill="none" stroke="#4ADE80" strokeWidth="3" filter="url(#sketchypath)" />
                                <rect x="-25" y="10" width="15" height="10" fill="none" stroke="#4ADE80" strokeWidth="1.5" filter="url(#sketchypath)" />
                                {/* Legs sitting */}
                                <path d="M 0 35 L -10 50 L -25 50" fill="none" stroke="#4ADE80" strokeWidth="4" filter="url(#sketchypath)" />
                                <path d="M 0 35 L 15 50" fill="none" stroke="#4ADE80" strokeWidth="4" filter="url(#sketchypath)" />
                            </g>

                        </svg>

                        {/* HTML Overlays for Text Content (Positioned over the SVG) */}
                        <div className="absolute inset-0 max-w-4xl mx-auto pointer-events-none">
                            {/* Cadavre Info */}
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="absolute bottom-[10%] left-[5%] text-left max-w-[200px]">
                                <h3 className="text-[#FF6B35] font-display text-xl tracking-widest uppercase filter drop-shadow-md">Cadavre</h3>
                                <p className="text-xs text-[#FF6B35]/70 uppercase tracking-widest mb-1">Cinéaste</p>
                                <p className="text-slate-300 text-xs italic opacity-80">"Celui qui allume le feu. Donne la vie au projet par ses vidéos."</p>
                            </motion.div>

                            {/* Shack Info */}
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }} className="absolute top-[35%] left-[10%] text-left max-w-[200px]">
                                <h3 className="text-[#00F0FF] font-display text-xl tracking-widest uppercase filter drop-shadow-md">Shack</h3>
                                <p className="text-xs text-[#00F0FF]/70 uppercase tracking-widest mb-1">Animateur</p>
                                <p className="text-slate-300 text-xs italic opacity-80">"L'artiste rupestre. Dessine et anime les scènes."</p>
                            </motion.div>

                            {/* Tourtot Info */}
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="absolute top-[35%] right-[10%] text-right max-w-[200px]">
                                <h3 className="text-[#FFD700] font-display text-xl tracking-widest uppercase filter drop-shadow-md">Tourtot</h3>
                                <p className="text-xs text-[#FFD700]/70 uppercase tracking-widest mb-1">Scientifique</p>
                                <p className="text-slate-300 text-xs italic opacity-80">"Le chasseur de savoirs. Traque et étudie la science."</p>
                            </motion.div>

                            {/* Metal Fatigué Info */}
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="absolute bottom-[10%] right-[5%] text-right max-w-[200px]">
                                <h3 className="text-[#9D4EDD] font-display text-xl tracking-widest uppercase filter drop-shadow-md">Metal Fatigué</h3>
                                <p className="text-xs text-[#9D4EDD]/70 uppercase tracking-widest mb-1">Musicien</p>
                                <p className="text-slate-300 text-xs italic opacity-80">"Maître des ondes. Compose les ambiances sonores."</p>
                            </motion.div>

                            {/* Paknous Info */}
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="absolute top-[8%] left-[40%] text-center max-w-[200px]">
                                <h3 className="text-[#4ADE80] font-display text-xl tracking-widest uppercase filter drop-shadow-md">Paknous</h3>
                                <p className="text-xs text-[#4ADE80]/70 uppercase tracking-widest mb-1">Relecteur</p>
                                <p className="text-slate-300 text-xs italic opacity-80">"Relit les notes et corrige."</p>
                            </motion.div>
                        </div>
                    </div>

                    {/* Bottom message */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.5 }}
                        className="mt-12 flex items-center justify-center gap-2 text-amber-600/60 text-sm"
                    >
                        <Heart size={14} className="text-red-500 animate-pulse" />
                        <span>Fait avec passion depuis le fond d'une grotte</span>
                        <Heart size={14} className="text-red-500 animate-pulse" />
                    </motion.div>
                </div>

                {/* CSS */}
                <style>{`
          @keyframes fireFlicker {
            0% { opacity: 0.15; transform: translateX(-50%) scale(1); }
            50% { opacity: 0.25; transform: translateX(-50%) scale(1.05); }
            100% { opacity: 0.18; transform: translateX(-50%) scale(0.98); }
          }
          @keyframes floatUp {
            0% { opacity: 0; transform: translateY(0) scale(0.8); }
            50% { opacity: 0.8; transform: translateY(-15px) scale(1.2); }
            100% { opacity: 0; transform: translateY(-30px) scale(1); }
          }
        `}</style>
            </motion.div>
        </AnimatePresence>
    );
}
