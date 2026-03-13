import { motion, AnimatePresence } from "framer-motion";
import { X, ThermometerSnowflake, ThermometerSun, Info, LineChart } from "lucide-react";

interface ClimatePanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function ClimatePanel({ isOpen, onClose }: ClimatePanelProps) {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[500] flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {/* Background Overlay */}
                <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

                <button
                    onClick={onClose}
                    className="absolute top-8 right-8 z-10 text-white/60 hover:text-white transition-colors"
                >
                    <X size={36} />
                </button>

                {/* Content Container */}
                <div className="relative z-10 max-w-5xl w-full text-center flex flex-col items-center max-h-[90vh] overflow-y-auto overflow-x-hidden custom-scrollbar">
                    <motion.div
                        initial={{ y: -30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="mb-8"
                    >
                        <div className="flex items-center justify-center gap-4 mb-4">
                            <ThermometerSnowflake size={40} className="text-cyan-400" />
                            <h1
                                className="font-display text-4xl md:text-5xl text-slate-100 tracking-widest uppercase m-0"
                                style={{ textShadow: "0 0 20px rgba(255,255,255,0.2)" }}
                            >
                                Histoire Climatique
                            </h1>
                            <ThermometerSun size={40} className="text-amber-500" />
                        </div>
                        <p className="text-slate-300 text-sm tracking-[0.2em] uppercase max-w-2xl mx-auto">
                            Le moteur silencieux de l'évolution humaine et des migrations.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 gap-6 w-full px-4">
                        {/* 1. Longues glaciations du Pléistocène */}
                        <motion.div
                            initial={{ x: -40, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.3, type: "spring" }}
                            className="bg-panel-glass border border-cyan-500/30 p-6 rounded-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-[40px] rounded-full" />
                            <h2 className="text-2xl font-bold tracking-wider text-cyan-300 mb-4 flex items-center gap-2">
                                <LineChart size={20} />
                                Pléistocène (-2.5 Millions à -12 000 ans)
                            </h2>
                            <p className="text-slate-300 text-sm text-left mb-4 leading-relaxed">
                                L'ère de glace. Une alternance lente et cyclique de longues périodes glaciaires (froid extrême, calottes polaires recouvrant le nord) et de courts interglaciaires plus cléments.
                                Ce climat pousse <i>Homo Heidelbergensis</i>, <i>Néandertal</i> et <i>Sapiens</i> à s'adapter sans cesse, fabriquer des vêtements d'animaux et maîtriser le feu.
                            </p>

                            {/* Visual Timeline Bar */}
                            <div className="mt-6">
                                <span className="block text-left text-xs text-slate-400 mb-1">Chronologie simplifiée des derniers cycles (en milliers d'années) :</span>
                                <div className="h-4 w-full rounded-full flex overflow-hidden border border-slate-700/50">
                                    <div className="bg-cyan-800 w-[20%] relative group" title="Glaciation de Riss"><span className="opacity-0 group-hover:opacity-100 absolute -top-6 text-xs text-white">Riss</span></div>
                                    <div className="bg-amber-600 w-[5%] relative group" title="Interglaciaire Eémien (Très chaud)"><span className="opacity-0 group-hover:opacity-100 absolute -top-6 text-xs text-white">Eémien</span></div>
                                    <div className="bg-cyan-600 w-[60%] relative group" title="Glaciation de Würm (La plus récente, expansion max de la glace)"><span className="opacity-0 group-hover:opacity-100 absolute -top-6 text-xs text-white">Würm</span></div>
                                    <div className="bg-amber-500 w-[15%] relative group" title="Tardiglaciaire / Holocène"><span className="opacity-0 group-hover:opacity-100 absolute -top-6 text-xs text-white">Actuel</span></div>
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-500 mt-1 uppercase">
                                    <span>- 300 000 ans</span>
                                    <span>- 130 000 ans</span>
                                    <span>- 115 000 ans (Würm)</span>
                                    <span>- 12 000 ans</span>
                                    <span>Aujourd'hui</span>
                                </div>
                            </div>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                            {/* 2. Tardiglaciaire et Dryas Récent */}
                            <motion.div
                                initial={{ y: 40, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.5, type: "spring" }}
                                className="bg-slate-900/60 border border-slate-600/30 p-6 rounded-2xl relative"
                            >
                                <h2 className="text-xl font-bold tracking-wider text-slate-200 mb-4 flex items-center gap-2">
                                    <ThermometerSnowflake className="text-blue-300" size={20} />
                                    Le Tardiglaciaire & Le Dryas
                                </h2>
                                <p className="text-slate-300 text-sm text-left leading-relaxed">
                                    Entre -15 000 et -11 700 ans, la glace fond et le climat se radoucit : c'est le <b>Tardiglaciaire</b>, époque du <i>Mésolithique</i> où l'humain s'adapte aux forêts denses.
                                    <br /><br />
                                    Mais un coup de froid brutal d'environ 1000 ans frappe l'hémisphère nord : le <b>Dryas Récent</b> (-12 900 à -11 700). Cet ultime soubresaut glaciaire force des chasseurs-cueilleurs du Proche-Orient à se regrouper près des points d'eau et à expérimenter la proto-agriculture.
                                </p>
                            </motion.div>

                            {/* 3. Holocène et Néolithique */}
                            <motion.div
                                initial={{ y: 40, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.7, type: "spring" }}
                                className="bg-amber-900/20 border border-amber-500/30 p-6 rounded-2xl relative overflow-hidden"
                            >
                                <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-500/10 blur-[40px] rounded-full" />
                                <h2 className="text-xl font-bold tracking-wider text-amber-400 mb-4 flex items-center gap-2">
                                    <ThermometerSun size={20} />
                                    L'Holocène (Adieu la Glace)
                                </h2>
                                <p className="text-slate-300 text-sm text-left leading-relaxed">
                                    Après le Dryas, le climat planétaire entre dans une période exceptionnellement stable et chaude : l'<b>Holocène</b> (-11 700 à nos jours).
                                    <br /><br />
                                    Cette stabilité inédite offre les conditions climatiques parfaites pour la <b>Révolution Néolithique</b> : les rendements agricoles deviennent prévisibles, permettant la sédentarisation définitive, l'élevage et l'explosion démographique.
                                </p>
                            </motion.div>
                        </div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9 }}
                        className="mt-8 bg-blue-900/20 border border-blue-500/30 w-full p-4 mx-4 rounded-xl flex items-center gap-4 text-blue-200"
                    >
                        <Info size={24} className="text-blue-400 shrink-0" />
                        <p className="text-sm text-left">
                            <b>Un fil conducteur :</b> Le climat dicte les migrations et les innovations. Le froid extrême a sélectionné la robustesse de Néandertal. Le réchauffement stable de l'Holocène a permis à Sapiens d'inventer l'agriculture.
                        </p>
                    </motion.div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
