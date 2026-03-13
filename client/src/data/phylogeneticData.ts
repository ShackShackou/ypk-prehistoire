/**
 * Phylogenetic Tree Data — Based on Youphok's hand-drawn tree
 * Path from 3 Domains → Homo sapiens with lateral branches
 */

export interface PhyloNode {
    id: string;
    label: string;
    sublabel?: string;        // French common name or note
    isMainPath: boolean;      // True = on the direct line to Homo sapiens
    children: PhyloNode[];
    collapsed?: boolean;      // For branches we show as leaves
}

export const phylogeneticTree: PhyloNode = {
    id: "root",
    label: "Vie",
    sublabel: "Origine commune",
    isMainPath: true,
    children: [
        {
            id: "bacteria",
            label: "Bacteria",
            sublabel: "Bactéries",
            isMainPath: false,
            children: [],
        },
        {
            id: "archaea",
            label: "Archaea",
            sublabel: "Archées",
            isMainPath: false,
            children: [],
        },
        {
            id: "eukaryota",
            label: "Eukaryota",
            sublabel: "Eucaryotes — Nous",
            isMainPath: true,
            children: [
                {
                    id: "uniconta",
                    label: "Uniconta",
                    sublabel: "",
                    isMainPath: true,
                    children: [
                        {
                            id: "opisthokonta",
                            label: "Opisthokonta",
                            sublabel: "",
                            isMainPath: true,
                            children: [
                                {
                                    id: "fungi",
                                    label: "Fungi",
                                    sublabel: "Champignons",
                                    isMainPath: false,
                                    children: [],
                                },
                                {
                                    id: "animalia",
                                    label: "Animalia",
                                    sublabel: "Animaux",
                                    isMainPath: true,
                                    children: [
                                        {
                                            id: "cnidaria",
                                            label: "Cnidaria",
                                            sublabel: "Méduses, coraux",
                                            isMainPath: false,
                                            children: [],
                                        },
                                        {
                                            id: "bilateria",
                                            label: "Bilateria",
                                            sublabel: "Symétrie bilatérale",
                                            isMainPath: true,
                                            children: [
                                                {
                                                    id: "arthropoda",
                                                    label: "Arthropoda",
                                                    sublabel: "Insectes, crustacés",
                                                    isMainPath: false,
                                                    children: [],
                                                },
                                                {
                                                    id: "chordata",
                                                    label: "Chordata",
                                                    sublabel: "Cordés",
                                                    isMainPath: true,
                                                    children: [
                                                        {
                                                            id: "olfactores",
                                                            label: "Olfactores",
                                                            sublabel: "Trait nasal",
                                                            isMainPath: true,
                                                            children: [
                                                                {
                                                                    id: "vertebrata",
                                                                    label: "Vertebrata",
                                                                    sublabel: "Vertébrés — Colonne vertébrale",
                                                                    isMainPath: true,
                                                                    children: [
                                                                        {
                                                                            id: "chondrichthyes",
                                                                            label: "Chondrichthyes",
                                                                            sublabel: "Requins, raies",
                                                                            isMainPath: false,
                                                                            children: [],
                                                                        },
                                                                        {
                                                                            id: "osteichthyes",
                                                                            label: "Osteichthyes",
                                                                            sublabel: "Poissons osseux",
                                                                            isMainPath: true,
                                                                            children: [
                                                                                {
                                                                                    id: "actinopterygii",
                                                                                    label: "Actinopterygii",
                                                                                    sublabel: "Poissons à nageoires rayonnées",
                                                                                    isMainPath: false,
                                                                                    children: [],
                                                                                },
                                                                                {
                                                                                    id: "tetrapoda",
                                                                                    label: "Tetrapoda",
                                                                                    sublabel: "Tétrapodes — 4 membres",
                                                                                    isMainPath: true,
                                                                                    children: [
                                                                                        {
                                                                                            id: "amphibia",
                                                                                            label: "Amphibia",
                                                                                            sublabel: "Amphibiens",
                                                                                            isMainPath: false,
                                                                                            children: [],
                                                                                        },
                                                                                        {
                                                                                            id: "amniota",
                                                                                            label: "Amniota",
                                                                                            sublabel: "Amniotes — Œuf terrestre",
                                                                                            isMainPath: true,
                                                                                            children: [
                                                                                                {
                                                                                                    id: "reptilia",
                                                                                                    label: "Reptilia",
                                                                                                    sublabel: "Reptiles, oiseaux, dinosaures",
                                                                                                    isMainPath: false,
                                                                                                    children: [],
                                                                                                },
                                                                                                {
                                                                                                    id: "mammalia",
                                                                                                    label: "Mammalia",
                                                                                                    sublabel: "Mammifères",
                                                                                                    isMainPath: true,
                                                                                                    children: [
                                                                                                        {
                                                                                                            id: "prototheria",
                                                                                                            label: "Prototheria",
                                                                                                            sublabel: "Monotremata — Ornithorynque",
                                                                                                            isMainPath: false,
                                                                                                            children: [],
                                                                                                        },
                                                                                                        {
                                                                                                            id: "theria",
                                                                                                            label: "Theria",
                                                                                                            sublabel: "",
                                                                                                            isMainPath: true,
                                                                                                            children: [
                                                                                                                {
                                                                                                                    id: "metatheria",
                                                                                                                    label: "Metatheria",
                                                                                                                    sublabel: "Marsupiaux — Kangourou",
                                                                                                                    isMainPath: false,
                                                                                                                    children: [],
                                                                                                                },
                                                                                                                {
                                                                                                                    id: "eutheria",
                                                                                                                    label: "Eutheria",
                                                                                                                    sublabel: "",
                                                                                                                    isMainPath: true,
                                                                                                                    children: [
                                                                                                                        {
                                                                                                                            id: "placentalia",
                                                                                                                            label: "Placentalia",
                                                                                                                            sublabel: "Placentaires — Le placenta",
                                                                                                                            isMainPath: true,
                                                                                                                            children: [
                                                                                                                                {
                                                                                                                                    id: "laurasiatheria",
                                                                                                                                    label: "Laurasiatheria",
                                                                                                                                    sublabel: "Carnivores, chauves-souris, ongulés",
                                                                                                                                    isMainPath: false,
                                                                                                                                    children: [],
                                                                                                                                },
                                                                                                                                {
                                                                                                                                    id: "euarchontoglires",
                                                                                                                                    label: "Euarchontoglires",
                                                                                                                                    sublabel: "",
                                                                                                                                    isMainPath: true,
                                                                                                                                    children: [
                                                                                                                                        {
                                                                                                                                            id: "glires",
                                                                                                                                            label: "Glires",
                                                                                                                                            sublabel: "Rongeurs + Lagomorphes",
                                                                                                                                            isMainPath: false,
                                                                                                                                            children: [
                                                                                                                                                { id: "rodentia", label: "Rodentia", sublabel: "Rongeurs", isMainPath: false, children: [] },
                                                                                                                                                { id: "lagomorpha", label: "Lagomorpha", sublabel: "Lapins, lièvres", isMainPath: false, children: [] },
                                                                                                                                            ],
                                                                                                                                        },
                                                                                                                                        {
                                                                                                                                            id: "euarchonta",
                                                                                                                                            label: "Euarchonta",
                                                                                                                                            sublabel: "",
                                                                                                                                            isMainPath: true,
                                                                                                                                            children: [
                                                                                                                                                {
                                                                                                                                                    id: "scandentia",
                                                                                                                                                    label: "Scandentia",
                                                                                                                                                    sublabel: "Tupaïas",
                                                                                                                                                    isMainPath: false,
                                                                                                                                                    children: [],
                                                                                                                                                },
                                                                                                                                                {
                                                                                                                                                    id: "primates",
                                                                                                                                                    label: "Primates",
                                                                                                                                                    sublabel: "Primates",
                                                                                                                                                    isMainPath: true,
                                                                                                                                                    children: [
                                                                                                                                                        {
                                                                                                                                                            id: "strepsirrhini",
                                                                                                                                                            label: "Strepsirrhini",
                                                                                                                                                            sublabel: "Lémuriens",
                                                                                                                                                            isMainPath: false,
                                                                                                                                                            children: [],
                                                                                                                                                        },
                                                                                                                                                        {
                                                                                                                                                            id: "haplorhini",
                                                                                                                                                            label: "Haplorhini",
                                                                                                                                                            sublabel: "",
                                                                                                                                                            isMainPath: true,
                                                                                                                                                            children: [
                                                                                                                                                                {
                                                                                                                                                                    id: "tarsiiformes",
                                                                                                                                                                    label: "Tarsiiformes",
                                                                                                                                                                    sublabel: "Tarsiers",
                                                                                                                                                                    isMainPath: false,
                                                                                                                                                                    children: [],
                                                                                                                                                                },
                                                                                                                                                                {
                                                                                                                                                                    id: "simiiformes",
                                                                                                                                                                    label: "Simiiformes",
                                                                                                                                                                    sublabel: "Singes",
                                                                                                                                                                    isMainPath: true,
                                                                                                                                                                    children: [
                                                                                                                                                                        {
                                                                                                                                                                            id: "platyrrhini",
                                                                                                                                                                            label: "Platyrrhini",
                                                                                                                                                                            sublabel: "Singes du Nouveau Monde",
                                                                                                                                                                            isMainPath: false,
                                                                                                                                                                            children: [
                                                                                                                                                                                { id: "cebidae", label: "Cebidae", sublabel: "Capucins", isMainPath: false, children: [] },
                                                                                                                                                                                { id: "atelidae", label: "Atelidae", sublabel: "Singes-araignées", isMainPath: false, children: [] },
                                                                                                                                                                            ],
                                                                                                                                                                        },
                                                                                                                                                                        {
                                                                                                                                                                            id: "catarrhini",
                                                                                                                                                                            label: "Catarrhini",
                                                                                                                                                                            sublabel: "Narines vers le bas",
                                                                                                                                                                            isMainPath: true,
                                                                                                                                                                            children: [
                                                                                                                                                                                {
                                                                                                                                                                                    id: "cercopithecoidea",
                                                                                                                                                                                    label: "Cercopithecoidea",
                                                                                                                                                                                    sublabel: "Babouins, macaques",
                                                                                                                                                                                    isMainPath: false,
                                                                                                                                                                                    children: [],
                                                                                                                                                                                },
                                                                                                                                                                                {
                                                                                                                                                                                    id: "hominoidea",
                                                                                                                                                                                    label: "Hominoidea",
                                                                                                                                                                                    sublabel: "Hominoïdes",
                                                                                                                                                                                    isMainPath: true,
                                                                                                                                                                                    children: [
                                                                                                                                                                                        {
                                                                                                                                                                                            id: "hylobatidae",
                                                                                                                                                                                            label: "Hylobatidae",
                                                                                                                                                                                            sublabel: "Gibbons",
                                                                                                                                                                                            isMainPath: false,
                                                                                                                                                                                            children: [],
                                                                                                                                                                                        },
                                                                                                                                                                                        {
                                                                                                                                                                                            id: "hominidae",
                                                                                                                                                                                            label: "Hominidae",
                                                                                                                                                                                            sublabel: "Grands singes",
                                                                                                                                                                                            isMainPath: true,
                                                                                                                                                                                            children: [
                                                                                                                                                                                                {
                                                                                                                                                                                                    id: "ponginae",
                                                                                                                                                                                                    label: "Ponginae",
                                                                                                                                                                                                    sublabel: "Pongo — Orang-outan",
                                                                                                                                                                                                    isMainPath: false,
                                                                                                                                                                                                    children: [],
                                                                                                                                                                                                },
                                                                                                                                                                                                {
                                                                                                                                                                                                    id: "homininae",
                                                                                                                                                                                                    label: "Homininae",
                                                                                                                                                                                                    sublabel: "",
                                                                                                                                                                                                    isMainPath: true,
                                                                                                                                                                                                    children: [
                                                                                                                                                                                                        {
                                                                                                                                                                                                            id: "gorillini",
                                                                                                                                                                                                            label: "Gorillini",
                                                                                                                                                                                                            sublabel: "Gorilles",
                                                                                                                                                                                                            isMainPath: false,
                                                                                                                                                                                                            children: [],
                                                                                                                                                                                                        },
                                                                                                                                                                                                        {
                                                                                                                                                                                                            id: "hominini",
                                                                                                                                                                                                            label: "Hominini",
                                                                                                                                                                                                            sublabel: "",
                                                                                                                                                                                                            isMainPath: true,
                                                                                                                                                                                                            children: [
                                                                                                                                                                                                                {
                                                                                                                                                                                                                    id: "pan",
                                                                                                                                                                                                                    label: "Pan",
                                                                                                                                                                                                                    sublabel: "Chimpanzés, Bonobos",
                                                                                                                                                                                                                    isMainPath: false,
                                                                                                                                                                                                                    children: [],
                                                                                                                                                                                                                },
                                                                                                                                                                                                                {
                                                                                                                                                                                                                    id: "hominina",
                                                                                                                                                                                                                    label: "Hominina",
                                                                                                                                                                                                                    sublabel: "",
                                                                                                                                                                                                                    isMainPath: true,
                                                                                                                                                                                                                    children: [
                                                                                                                                                                                                                        {
                                                                                                                                                                                                                            id: "homo",
                                                                                                                                                                                                                            label: "Homo",
                                                                                                                                                                                                                            sublabel: "Genre humain — 2,8 Ma",
                                                                                                                                                                                                                            isMainPath: true,
                                                                                                                                                                                                                            children: [
                                                                                                                                                                                                                                { id: "homo_habilis", label: "H. habilis", sublabel: "~2,4 Ma", isMainPath: false, children: [] },
                                                                                                                                                                                                                                { id: "homo_erectus", label: "H. erectus", sublabel: "~1,9 Ma", isMainPath: false, children: [] },
                                                                                                                                                                                                                                { id: "homo_neanderthalensis", label: "H. neanderthalensis", sublabel: "~400 ka", isMainPath: false, children: [] },
                                                                                                                                                                                                                                {
                                                                                                                                                                                                                                    id: "homo_sapiens",
                                                                                                                                                                                                                                    label: "Homo sapiens",
                                                                                                                                                                                                                                    sublabel: "Nous — 300 000 ans",
                                                                                                                                                                                                                                    isMainPath: true,
                                                                                                                                                                                                                                    children: [],
                                                                                                                                                                                                                                },
                                                                                                                                                                                                                            ],
                                                                                                                                                                                                                        },
                                                                                                                                                                                                                    ],
                                                                                                                                                                                                                },
                                                                                                                                                                                                            ],
                                                                                                                                                                                                        },
                                                                                                                                                                                                    ],
                                                                                                                                                                                                },
                                                                                                                                                                                            ],
                                                                                                                                                                                        },
                                                                                                                                                                                    ],
                                                                                                                                                                                },
                                                                                                                                                                            ],
                                                                                                                                                                        },
                                                                                                                                                                    ],
                                                                                                                                                                },
                                                                                                                                                            ],
                                                                                                                                                        },
                                                                                                                                                    ],
                                                                                                                                                },
                                                                                                                                            ],
                                                                                                                                        },
                                                                                                                                    ],
                                                                                                                                },
                                                                                                                            ],
                                                                                                                        },
                                                                                                                    ],
                                                                                                                },
                                                                                                            ],
                                                                                                        },
                                                                                                    ],
                                                                                                },
                                                                                            ],
                                                                                        },
                                                                                    ],
                                                                                },
                                                                            ],
                                                                        },
                                                                    ],
                                                                },
                                                            ],
                                                        },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

/** Flatten tree for rendering — horizontal layout */
export interface FlatPhyloNode {
    id: string;
    label: string;
    sublabel: string;
    isMainPath: boolean;
    depth: number;
    x: number;
    y: number;
    parentId: string | null;
    childCount: number;
    isLeaf: boolean;
}

function flattenTree(
    node: PhyloNode,
    depth: number = 0,
    parentId: string | null = null,
    yOffset: { value: number } = { value: 0 }
): FlatPhyloNode[] {
    const result: FlatPhyloNode[] = [];

    const x = depth * 220;
    const y = yOffset.value;

    result.push({
        id: node.id,
        label: node.label,
        sublabel: node.sublabel || '',
        isMainPath: node.isMainPath,
        depth,
        x,
        y,
        parentId,
        childCount: node.children.length,
        isLeaf: node.children.length === 0,
    });

    if (node.children.length > 0) {
        // Sort: main path child first for visual clarity
        const sorted = [...node.children].sort((a, b) => {
            if (a.isMainPath && !b.isMainPath) return -1;
            if (!a.isMainPath && b.isMainPath) return 1;
            return 0;
        });

        for (const child of sorted) {
            yOffset.value += 60;
            result.push(...flattenTree(child, depth + 1, node.id, yOffset));
        }
    }

    return result;
}

export function getFlatTree(): FlatPhyloNode[] {
    return flattenTree(phylogeneticTree);
}
