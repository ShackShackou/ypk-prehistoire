import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Utensils, Bone, Home as HomeIcon, Brush, Info, Beef, Wheat } from "lucide-react";

interface LifestylePanelProps {
    isOpen: boolean;
    onClose: () => void;
    initialTab?: 'diet' | 'art' | 'health';
}

export default function LifestylePanel({ isOpen, onClose, initialTab = 'diet' }: LifestylePanelProps) {
    const [activeTab, setActiveTab] = useState<'diet' | 'art' | 'health'>(initialTab);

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
                <div className="relative z-10 max-w-5xl w-full max-h-[90vh] flex flex-col items-center bg-slate-900/40 border border-slate-600/30 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]">

                    {/* Header Tabs */}
                    <div className="w-full flex justify-center gap-4 p-6 bg-slate-900/60 border-b border-slate-700/50">
                        <button
                            onClick={() => setActiveTab('diet')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold tracking-wider uppercase transition-all ${activeTab === 'diet'
                                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                                    : 'text-slate-400 hover:text-amber-200 hover:bg-slate-800'
                                }`}
                        >
                            <Utensils size={18} /> Chasse & Agriculture
                        </button>
                        <button
                            onClick={() => setActiveTab('art')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold tracking-wider uppercase transition-all ${activeTab === 'art'
                                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                                    : 'text-slate-400 hover:text-purple-200 hover:bg-slate-800'
                                }`}
                        >
                            <Brush size={18} /> Art & Symboles
                        </button>
                        <button
                            onClick={() => setActiveTab('health')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold tracking-wider uppercase transition-all ${activeTab === 'health'
                                    ? 'bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                                    : 'text-slate-400 hover:text-red-200 hover:bg-slate-800'
                                }`}
                        >
                            <Bone size={18} /> Santé & Sédentarité
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="w-full p-8 overflow-y-auto custom-scrollbar">

                        {/* TAB: DIET (Paleo -> Neo) */}
                        {activeTab === 'diet' && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-display text-amber-400 uppercase tracking-widest mb-2">De la Traque à la Charrue</h2>
                                    <p className="text-slate-300">La plus grande révolution économique de l'histoire humaine.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-600/30">
                                        <div className="flex items-center gap-3 mb-4 text-amber-500/80">
                                            <Beef size={24} />
                                            <h3 className="text-xl font-bold uppercase tracking-wider">Paléolithique</h3>
                                        </div>
                                        <ul className="space-y-4 text-slate-300 text-sm">
                                            <li><b className="text-amber-100">Chasseurs-Cueilleurs :</b> Mode de vie nomade. Cueillette majoritaire (racines, baies) complétée par la chasse, la pêche et le charognage.</li>
                                            <li><b className="text-amber-100">Maîtrise du feu :</b> Permet de cuire la viande, tuant les parasites et facilitant la digestion. Le cerveau peut grandir !</li>
                                            <li><b className="text-amber-100">Outils :</b> Bifaces, racloirs, puis propulseurs permettant de tuer à distance sans risquer sa vie (Sapiens).</li>
                                        </ul>
                                    </div>
                                    <div className="bg-amber-900/20 p-6 rounded-2xl border border-amber-500/30">
                                        <div className="flex items-center gap-3 mb-4 text-amber-400">
                                            <Wheat size={24} />
                                            <h3 className="text-xl font-bold uppercase tracking-wider">Néolithique</h3>
                                        </div>
                                        <ul className="space-y-4 text-slate-300 text-sm">
                                            <li><b className="text-amber-100">Agriculture :</b> Domestication du blé, orge, riz, maïs. On passe d'une économie de prédation à une économie de production.</li>
                                            <li><b className="text-amber-100">Élevage & Lait :</b> Moutons, chèvres, bœufs. L'apparition d'une mutation génétique permet à certains humains adultes de digérer le lait (tolérance au lactose).</li>
                                            <li><b className="text-amber-100">Stockage :</b> Invention de la poterie (céramique) pour conserver les grains et protéger les récoltes des rongeurs.</li>
                                        </ul>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* TAB: ART (Blombos, Ishango, Lascaux) */}
                        {activeTab === 'art' && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-display text-purple-400 uppercase tracking-widest mb-2">La Révolution Cognitive</h2>
                                    <p className="text-slate-300">L'émergence de la pensée symbolique abstraite.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-slate-800/40 p-5 rounded-2xl border border-purple-500/20">
                                        <h3 className="text-lg font-bold text-purple-300 mb-2">Grotte de Blombos</h3>
                                        <p className="text-xs text-purple-200/50 mb-4">~73 000 ans (Afrique du Sud)</p>
                                        <p className="text-slate-300 text-sm">Des blocs d'ocre gravés avec des motifs géométriques croisés. C'est l'une des plus anciennes preuves de pensée symbolique et d'art purement abstrait chez Homo sapiens.</p>
                                    </div>
                                    <div className="bg-slate-800/40 p-5 rounded-2xl border border-purple-500/20">
                                        <h3 className="text-lg font-bold text-purple-300 mb-2">Os d'Ishango</h3>
                                        <p className="text-xs text-purple-200/50 mb-4">~20 000 ans (RDC)</p>
                                        <p className="text-slate-300 text-sm">Un os de babouin couvert d'entailles regroupées de manière non-aléatoire. Certains scientifiques pensent qu'il s'agit du plus ancien outil mathématique, calendrier lunaire ou bâton de comptage.</p>
                                    </div>
                                    <div className="bg-slate-800/40 p-5 rounded-2xl border border-purple-500/20">
                                        <h3 className="text-lg font-bold text-purple-300 mb-2">Art Pariétal</h3>
                                        <p className="text-xs text-purple-200/50 mb-4">~36 000 ans (Chauvet, Lascaux...)</p>
                                        <p className="text-slate-300 text-sm">Les premières grandes fresques. Des chevaux, rhinocéros, lions projetés sur la roche. Sapiens raconte des histoires, affirme sa présence ("mains négatives") et crée peut-être des sanctuaires chamaniques.</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* TAB: HEALTH (Sédentarisation & Conséquences) */}
                        {activeTab === 'health' && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-display text-red-400 uppercase tracking-widest mb-2">Le Piège de la Sédentarité</h2>
                                    <p className="text-slate-300">L'agriculture a fait exploser notre population, mais a détruit notre santé individuelle.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-600/30">
                                        <div className="flex items-center gap-3 mb-4 text-green-400">
                                            <HomeIcon size={24} />
                                            <h3 className="text-xl font-bold uppercase tracking-wider">Les Villes & L'Épidémie</h3>
                                        </div>
                                        <ul className="space-y-4 text-slate-300 text-sm">
                                            <li><b className="text-red-300">Zoonoses :</b> Vivre avec les animaux d'élevage (porcs, volailles, bovins) transmet de nouvelles maladies à l'homme (grippe, variole, tuberculose).</li>
                                            <li><b className="text-red-300">Concentration :</b> Les premiers villages (comme Çatal Höyük ou Jéricho) entassent des milliers d'humains sans égouts. Les épidémies font des ravages.</li>
                                        </ul>
                                    </div>
                                    <div className="bg-red-900/10 p-6 rounded-2xl border border-red-500/20">
                                        <div className="flex items-center gap-3 mb-4 text-red-400">
                                            <Bone size={24} />
                                            <h3 className="text-xl font-bold uppercase tracking-wider">L'Impact Squelettique</h3>
                                        </div>
                                        <ul className="space-y-4 text-slate-300 text-sm">
                                            <li><b className="text-red-300">Caries et Dents :</b> Le passage à une alimentation basée sur les céréales et bouillies de grains provoque une explosion de caries et d'abcès dentaires, rares chez les chasseurs-cueilleurs.</li>
                                            <li><b className="text-red-300">Tassements vertébraux :</b> Le travail répétitif et éreintant des champs (broyage du grain à genoux, portage) déforme les os et use prématurément les articulations. La taille moyenne diminue !</li>
                                        </ul>
                                    </div>
                                </div>
                                <div className="mt-4 bg-red-900/20 border border-red-500/30 p-4 rounded-xl flex items-center gap-4 text-red-200">
                                    <Info size={24} className="text-red-400 shrink-0" />
                                    <p className="text-sm">
                                        Conclusion paradoxale : Le chasseur-cueilleur avait une vie plus saine et plus variée. Le paysan néolithique travaillait beaucoup plus dur pour une moins bonne alimentation, mais la capacité à faire des stocks a garanti la survie de l'Espèce au détriment de l'Individu.
                                    </p>
                                </div>
                            </motion.div>
                        )}

                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

