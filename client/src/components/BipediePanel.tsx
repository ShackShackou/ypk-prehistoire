import { motion, AnimatePresence } from "framer-motion";
import { X, Footprints, Info, CircleCheck, AlertTriangle } from "lucide-react";

interface BipediePanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function BipediePanel({ isOpen, onClose }: BipediePanelProps) {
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
                <div
                    className="absolute inset-0 bg-black/80 backdrop-blur-md"
                />

                <button
                    onClick={onClose}
                    className="absolute top-8 right-8 z-10 text-white/60 hover:text-white transition-colors"
                >
                    <X size={36} />
                </button>

                {/* Content Container */}
                <div className="relative z-10 max-w-5xl w-full text-center flex flex-col items-center">
                    <motion.div
                        initial={{ y: -30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="mb-8"
                    >
                        <div className="flex items-center justify-center gap-4 mb-4">
                            <Footprints size={40} className="text-neon-cyan" />
                            <h1
                                className="font-display text-4xl md:text-5xl text-neon-cyan tracking-widest uppercase m-0"
                                style={{ textShadow: "0 0 20px rgba(0,240,255,0.4)" }}
                            >
                                L'Anatomie de la Bipédie
                            </h1>
                        </div>
                        <p className="text-cyan-100/70 text-sm tracking-[0.2em] uppercase max-w-2xl mx-auto">
                            Une adaptation vitale apparue bien avant le genre Homo.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                        {/* Bipédie Partielle (Lucy) */}
                        <motion.div
                            initial={{ x: -40, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.3, type: "spring" }}
                            className="bg-panel-glass border border-amber-500/30 p-8 rounded-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[50px] rounded-full" />
                            <h2 className="text-2xl font-bold tracking-wider text-amber-400 mb-6 flex items-center gap-2">
                                <AlertTriangle size={20} />
                                Bipédie Partielle
                            </h2>
                            <p className="text-slate-300 text-sm text-left mb-6 leading-relaxed">
                                Chez les premiers Hominines comme l'<b>Australopithèque (Lucy)</b> ou le <b>Sahelanthrope (Toumaï)</b>, la bipédie existe mais le squellette reste encore partiellement adapté à la vie dans les arbres (arboricolisme).
                            </p>
                            <ul className="text-left text-sm space-y-4 text-amber-100/80">
                                <li className="flex gap-3">
                                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                                    <span><b>Bassin large et évasé :</b> Marche chaloupée, perte d'énergie.</span>
                                </li>
                                <li className="flex gap-3">
                                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                                    <span><b>Orteils préhensiles :</b> Pieds encore capables de s'agripper aux branches.</span>
                                </li>
                                <li className="flex gap-3">
                                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                                    <span><b>Bras longs :</b> Allonge importante par rapport aux jambes pour grimper.</span>
                                </li>
                            </ul>
                        </motion.div>

                        {/* Bipédie Totale (Homo) */}
                        <motion.div
                            initial={{ x: 40, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.5, type: "spring" }}
                            className="bg-panel-glass border border-neon-green/30 p-8 rounded-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-neon-green/5 blur-[50px] rounded-full" />
                            <h2 className="text-2xl font-bold tracking-wider text-neon-green mb-6 flex items-center gap-2">
                                <CircleCheck size={20} />
                                Bipédie Installée
                            </h2>
                            <p className="text-slate-300 text-sm text-left mb-6 leading-relaxed">
                                Avec l'apparition du genre <b>Homo</b> (comme <i>Homo erectus</i> ou <i>sapiens</i>), la bipédie devient exclusive. Le corps est optimisé pour de longues marches et la course d'endurance dans la savane.
                            </p>
                            <ul className="text-left text-sm space-y-4 text-green-100/80">
                                <li className="flex gap-3">
                                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-neon-green flex-shrink-0" />
                                    <span><b>Hallux non opposable :</b> Le gros orteil est aligné, propulsant le corps vers l'avant.</span>
                                </li>
                                <li className="flex gap-3">
                                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-neon-green flex-shrink-0" />
                                    <span><b>Voûte plantaire & Talon :</b> Amortisseur naturel pour supporter le poids lors de l'impact (Course).</span>
                                </li>
                                <li className="flex gap-3">
                                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-neon-green flex-shrink-0" />
                                    <span><b>Trou occipital centré :</b> La tête est parfaitement en équilibre vertical au-dessus de la colonne.</span>
                                </li>
                            </ul>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        className="mt-8 bg-blue-900/20 border border-blue-500/30 w-full p-4 justify-center rounded-xl flex items-center gap-4 text-blue-200"
                    >
                        <Info size={24} className="text-blue-400" />
                        <p className="text-sm">
                            <b>Le saviez-vous ?</b> La bipédie précède le développement d'un gros cerveau de plusieurs millions d'années.
                            C'est parce que nos mains ont été libérées pour porter et fabriquer des outils que l'intelligence a pu exploser.
                        </p>
                    </motion.div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
