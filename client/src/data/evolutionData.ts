export interface SubStep {
  title: string;
  description: string;
  img?: string;
}

export interface EvolutionStep {
  id: number;
  x: number;
  y: number;
  pathDraw: string[];
  title: string;
  date: string;
  video: string;
  img: string;
  content: string;
  subSteps?: SubStep[];
  stats?: {
    cranial_capacity: string;
    height: string;
    weight: string;
    diet: string;
  };
  tools?: string[];
  presenterNotes: string;
  hologramType?: 'video' | 'image';
  hologramSrc?: string;
}

export const stepsData: EvolutionStep[] = [
  {
    id: 0, x: -2880, y: 4040, pathDraw: [],
    title: "Le Big Bang", date: "Il y a ~13,8 Milliards d'années",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://via.placeholder.com/800x450?text=Image+en+attente",
    content: "<p>Tout commence par une singularité. L'univers naît d'une expansion fulgurante : le <b>Big Bang</b>. En une fraction de seconde, l'espace, le temps, la matière et l'énergie apparaissent.</p><ul><li><b>Formation des atomes :</b> Hydrogène, hélium, puis les premières étoiles qui forgeront les éléments lourds.</li><li><b>13,8 milliards d'années :</b> L'âge de notre univers.</li></ul>",
    stats: {
      cranial_capacity: "N/A",
      height: "Observable : 93 Mds al",
      weight: "~10⁵³ kg",
      diet: "Hydrogène + Hélium"
    },
    tools: ["Expansion", "Fusion nucléaire"],
    subSteps: [
      { title: "Expansion de l'univers", description: "En une fraction de seconde, l'espace s'étend à une vitesse vertigineuse. La température chute de milliards de degrés." },
      { title: "Création de la matière", description: "L'énergie pure se condense pour former les premières particules : quarks et électrons remplissent l'univers naissant." },
      { title: "Les premiers atomes", description: "380 000 ans plus tard, l'univers refroidit assez pour que les électrons se lient aux noyaux. La lumière est enfin libre de voyager." }
    ],
    presenterNotes: "OUVERTURE : On part de RIEN. Le Big Bang n'est pas une explosion DANS l'espace, c'est l'expansion DE l'espace. Les premiers atomes se forment en 3 minutes.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/CMB_Timeline300_no_WMAP.jpg/400px-CMB_Timeline300_no_WMAP.jpg"
  },
  {
    id: 1, x: -640, y: 3620, pathDraw: ['path-0-1'],
    title: "Formation du Système Solaire", date: "Il y a ~4,6 Milliards d'années",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://via.placeholder.com/800x450?text=Image+en+attente",
    content: "<p>Un nuage de gaz et de poussières s'effondre sur lui-même. Au centre, notre <b>Soleil</b> s'allume. Les débris restants forment les planètes par accrétion — dont notre <b>Terre</b>.</p><ul><li><b>Nébuleuse solaire :</b> La matière tourne, se comprime, se réchauffe.</li><li><b>Terre primitive :</b> Une boule de magma bombardée par les météorites.</li></ul>",
    stats: {
      cranial_capacity: "N/A",
      height: "Rayon terrestre : 6 371 km",
      weight: "5,97 × 10²⁴ kg",
      diet: "Magma + Bombardement"
    },
    tools: ["Gravitation", "Accrétion"],
    subSteps: [
      { title: "Le Soleil s'allume", description: "Il y a 5 milliards d'années, une étoile s'allume au cœur d'un nuage de gaz et de poussière. C'est notre Soleil." },
      { title: "Le vent solaire", description: "Le nouveau Soleil émet de puissants vents solaires qui balayent les gaz légers vers les confins du système planétaire en devenir." },
      { title: "Accrétion planétaire", description: "Autour du soleil, roche et poussière s'agglomèrent par accrétion pour former les planètes rocheuses près du Soleil, et gazeuses plus loin." },
      { title: "Les Géantes Gazeuses", description: "Jupiter, Saturne, Uranus et Neptune se gavent des gaz rejetés par le vent solaire et deviennent gigantesques." },
      { title: "Proto-Terre en fusion", description: "La jeune Terre fait 1200°C. Pas d'air, mais du CO2, de la vapeur d'eau. C'est une roche en fusion." },
      { title: "Un bombardement d'astéroïdes", description: "La gravité de Jupiter propulse des milliers de comètes et météorites riches en eau vers les orbites internes." }
    ],
    presenterNotes: "Le Soleil contient 99,86% de la masse du système. La Terre est un résidu. Mentionner que les atomes de notre corps viennent d'étoiles mortes avant le Soleil.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Solar_sys8.jpg/400px-Solar_sys8.jpg"
  },
  {
    id: 2, x: 1600, y: 3200, pathDraw: ['path-1-2'],
    title: "L'Impact de Théia", date: "Il y a ~4,5 Milliards d'années",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://via.placeholder.com/800x450?text=Image+en+attente",
    content: "<p>L'histoire de notre évolution ne commence pas avec la biologie, mais avec un cataclysme astronomique. La très jeune Terre est violemment percutée par <b>Théia</b>, une protoplanète de la taille de Mars.</p><ul><li><b>Création de la Lune :</b> Des milliards de tonnes de magma sont éjectées en orbite et s'agglomèrent.</li></ul>",
    stats: {
      cranial_capacity: "N/A (Planète)",
      height: "Rayon de 3 389 km",
      weight: "10% masse terrestre",
      diet: "Magma en fusion"
    },
    tools: ["Impact Cinétique", "Gravité"],
    subSteps: [
      { title: "L'impact à 15 km/s", description: "La protoplanète Théia percute la Terre à 15 000 km/s. L'énergie libérée est colossale." },
      { title: "Débris en orbite", description: "Des milliards de tonnes de roche en fusion sont éjectées en orbite autour de la Terre." },
      { title: "Naissance de la Lune", description: "Par accrétion, ces débris se rassemblent et forment notre Lune en environ un an." },
      { title: "Jours de 6 heures", description: "L'impact fait tourner la Terre beaucoup plus vite : les jours ne durent que 6 heures !" }
    ],
    presenterNotes: "INTRO: Bien insister sur le fait que la Lune stabilise notre climat. Sans elle, pas de saisons stables, donc pas d'évolution complexe possible.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/400px-FullMoon2010.jpg"
  },
  {
    id: 3, x: 3840, y: 2800, pathDraw: ['path-1'],
    title: "Toumaï : L'Aube de la Bipédie", date: "Il y a ~7 Millions d'années",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Sahelanthropus_tchadensis_-_TM_266-01-060-1.jpg/800px-Sahelanthropus_tchadensis_-_TM_266-01-060-1.jpg",
    content: "<p>Découvert dans le désert du Djourab au Tchad, <i>Sahelanthropus tchadensis</i> (surnommé Toumaï) bouleverse la paléontologie. Il se situe extrêmement proche de la séparation entre la lignée des chimpanzés et la nôtre.</p><ul><li><b>Preuve de Bipédie :</b> La position très avancée de son trou occipital.</li></ul>",
    stats: {
      cranial_capacity: "320 - 380 cm³",
      height: "1.15m - 1.25m",
      weight: "35kg - 50kg",
      diet: "Omnivore (fruits, feuilles, insectes)"
    },
    tools: ["Bâtons simples", "Pierres non taillées"],
    subSteps: [
      { title: "Grand bombardement tardif", description: "3,9 milliards d'années : le système solaire envoie des météorites sur la Terre pendant 20 millions d'années. Avec elles : du sel contenant des gouttes d'eau." },
      { title: "Cheminées hydrothermales", description: "Au fond des océans, des cheminées crachent de l'eau chaude chargée en minéraux. Ce mélange crée la 'soupe primordiale' qui donnera naissance aux premières bactéries." },
      { title: "Stromatolites", description: "3,8 milliards d'années : des colonies de bactéries font la photosynthèse, transformant le CO2 et l'eau en glucose, libérant de l'oxygène dans l'atmosphère." },
      { title: "Terre boule de neige", description: "650 millions d'années : trop de CO2 piégé dans la roche, la température chute à -50°C. La glace atteint 3 km d'épaisseur. Il faudra 15 millions d'années pour que ça fonde." },
      { title: "Explosion cambrienne", description: "540 millions d'années : la vie explose ! Trilobites, Anomalocaris, Pikaia (première épine dorsale, ancêtre des vertébrés)." },
      { title: "Couche d'ozone", description: "L'oxygène au contact des UV forme l'ozone. Cette couche protectrice met 120 millions d'années à se former. La vie peut enfin coloniser la terre ferme." },
      { title: "Premières plantes", description: "Sur terre : de la mousse, les premières plantes. Puis les graines permettent de survivre loin de l'eau. Naîtent alors les arbres et les forêts." },
      { title: "Tiktaalik sort de l'eau", description: "Il y a 360 millions d'années, un poisson utilise ses nageoires pour monter sur terre. En 15 millions d'années, il évolue en tétrapode à 4 pattes." },
      { title: "L'ère des dinosaures", description: "Les dinosaures apparaissent vers 240 Ma sur la Pangée. Ils règnent en maîtres, forçant les mammifères à rester dans les arbres." },
      { title: "L'astéroïde de 65 Ma", description: "Un astéroïde de 10 km frappe le Golfe du Mexique. 275°C. Nuit noire pendant des mois. Les dinosaures s'éteignent. Les mammifères survivent sous terre." },
      { title: "Rift africain", description: "La faille du Rift s'ouvre sur 6 000 km. Les montagnes bloquent l'humidité. La forêt recule, la savane s'installe. Les singes descendent des arbres et marchent sur 2 pattes." }
    ],
    presenterNotes: "Anecdote: Toumaï signifie 'Espoir de vie' en langue gorane. Rappeler qu'on a juste un crâne, c'est le trou occipital qui prouve la bipédie.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Sahelanthropus_tchadensis_-_TM_266-01-060-1.jpg/400px-Sahelanthropus_tchadensis_-_TM_266-01-060-1.jpg"
  },
  {
    id: 4, x: 6080, y: 2400, pathDraw: ['path-2'],
    title: "L'Australopithèque (Lucy)", date: "De -4,2 à -2 Millions d'années",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Lucy_blackbg.jpg/800px-Lucy_blackbg.jpg",
    content: "<p>Les Australopithèques peuplent l'Afrique de l'Est et du Sud. Face à l'assèchement du climat et au recul des grandes forêts, la bipédie devient un avantage vital.</p>",
    stats: {
      cranial_capacity: "380 - 430 cm³",
      height: "1.05m (femelle) - 1.50m (mâle)",
      weight: "30kg - 45kg",
      diet: "Végétarien (tubercules, racines)"
    },
    tools: ["Galets aménagés primitifs (Lomekwien)"],
    subSteps: [
      { title: "Le grand asséchement", description: "Le climat change, la forêt tropicale d'Afrique de l'Est diminue. Les Australopithèques doivent s'aventurer dans la savane pour trouver de la nourriture." },
      { title: "La Bipédie assumée", description: "Pour voir au-dessus des hautes herbes, fuir les prédateurs, et porter les tubercules, la marche debout devient le moyen de locomotion principal." }
    ],
    presenterNotes: "LUCY: Découverte en 1974. La chanson 'Lucy in the Sky with Diamonds' des Beatles passait dans le campement des chercheurs ce soir-là ! Mimer la démarche chaloupée.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Lucy_blackbg.jpg/400px-Lucy_blackbg.jpg"
  },
  {
    id: 5, x: 7360, y: 2900, pathDraw: ['path-3'],
    title: "Impasse : Le Paranthrope", date: "De -2,6 à -1,2 Millions d'années",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Paranthropus_boisei_skull.jpg/800px-Paranthropus_boisei_skull.jpg",
    content: "<p>L'évolution n'est pas une ligne droite vers nous, c'est un buisson touffu. Le genre <i>Paranthropus</i> est une branche cousine robuste qui a fini par s'éteindre.</p>",
    stats: {
      cranial_capacity: "420 - 500 cm³",
      height: "1.30m - 1.40m",
      weight: "40kg - 50kg",
      diet: "Végétarien strict (plantes coriaces)"
    },
    tools: ["Outils osseux primitifs"],
    presenterNotes: "IMPASSE: C'est le cousin musclé qui a tout misé sur la mâchoire plutôt que le cerveau. Trop spécialisé = Extinction au premier changement climatique.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Paranthropus_boisei_skull.jpg/400px-Paranthropus_boisei_skull.jpg"
  },
  {
    id: 6, x: 8320, y: 2000, pathDraw: ['path-4'],
    title: "Homo Erectus : L'Outil & Le Feu", date: "De -3 Millions à -300 000 ans",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Biface_de_Saint-Acheul_-_Mus%C3%A9um_de_Toulouse.jpg/800px-Biface_de_Saint-Acheul_-_Mus%C3%A9um_de_Toulouse.jpg",
    content: "<p>L'émergence du genre <b>Homo</b> marque une explosion cérébrale et technologique sans précédent. La Maîtrise du FEU change tout.</p>",
    stats: {
      cranial_capacity: "850 - 1100 cm³",
      height: "1.50m - 1.85m",
      weight: "50kg - 65kg",
      diet: "Omnivore (viande cuite)"
    },
    tools: ["Bifaces (Acheuléen)", "Maîtrise du Feu"],
    subSteps: [
      { title: "La Domestication du Feu", description: "C'est la plus grande révolution technologique humaine avant l'agriculture. Le feu chauffe, éclaire, protège, et cuit." },
      { title: "Un second estomac", description: "La viande cuite est prédigérée. Le corps dépense beaucoup moins d'énergie à digérer, il peut la réallouer... à la taille du cerveau." },
      { title: "L'Expansion hors d'Afrique", description: "Homo Erectus est le premier véritable explorateur. Il quitte l'Afrique et se répand en Eurasie jusqu'en Chine (Homme de Pékin) et en Indonésie (Homme de Java)." }
    ],
    presenterNotes: "POINT CLÉ: Le feu prédigère la viande. Moins d'énergie pour l'estomac = plus d'énergie pour faire grandir le cerveau ! C'est le point de bascule.",
    hologramType: "video",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/transcoded/5/54/Campfire_video.webm/Campfire_video.webm.360p.vp9.webm"
  },
  {
    id: 7, x: 10560, y: 1600, pathDraw: ['path-5'],
    title: "Paléolithique Moyen", date: "De -300 000 à -45 000 ans",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Levallois_point.jpg/800px-Levallois_point.jpg",
    content: "<p>Partout sur le globe, les différentes espèces humaines franchissent un cap cognitif majeur avec la méthode Levallois et les premières sépultures.</p>",
    stats: {
      cranial_capacity: "1200 - 1400 cm³",
      height: "1.60m - 1.75m",
      weight: "60kg - 75kg",
      diet: "Omnivore complexe"
    },
    tools: ["Pointes Levallois", "Racloirs"],
    presenterNotes: "C'est l'époque où l'on commence à enterrer les morts. L'humain se projette dans l'au-delà. La conscience de soi est complète.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Levallois_point.jpg/400px-Levallois_point.jpg"
  },
  {
    id: 8, x: 11840, y: 2100, pathDraw: ['path-6'],
    title: "Impasse : Néandertal", date: "De -300 000 à -30 000 ans",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Neanderthal_reconstruction.jpg/800px-Neanderthal_reconstruction.jpg",
    content: "<p>Isolé en Eurasie pendant les longues ères glaciaires, <i>Homo neanderthalensis</i> est un super-prédateur parfaitement adapté au froid.</p>",
    stats: {
      cranial_capacity: "1450 - 1600 cm³ (Plus grand que Sapiens!)",
      height: "1.55m - 1.65m",
      weight: "70kg - 85kg",
      diet: "Super-prédateur (90% viande)"
    },
    tools: ["Moustérien", "Vêtements de peaux"],
    presenterNotes: "BRISER LE MYTHE : Néandertal n'était pas un abruti. Cerveau plus gros que le nôtre. On a tous 2% de son ADN (sauf populations africaines).",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Neanderthal_skull_at_the_Natural_History_Museum%2C_London.jpg/400px-Neanderthal_skull_at_the_Natural_History_Museum%2C_London.jpg"
  },
  {
    id: 9, x: 12800, y: 1200, pathDraw: ['path-7'],
    title: "Homo Sapiens : L'Explosion", date: "De -45 000 à -12 000 ans",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Lascaux_painting.jpg/800px-Lascaux_painting.jpg",
    content: "<p>L'arrivée d'Homo Sapiens en Europe déclenche ce qu'on appelle la \"Révolution Cognitive\". L'Art Pariétal et l'armement mortel (Propulseur).</p>",
    stats: {
      cranial_capacity: "1350 - 1450 cm³",
      height: "1.65m - 1.80m",
      weight: "60kg - 75kg",
      diet: "Omnivore généraliste"
    },
    tools: ["Propulseur", "Aiguille à chas", "Art Pariétal"],
    subSteps: [
      { title: "Révolution cognitive", description: "Sapiens sait raconter des histoires et coopérer en très grands groupes. C'est son avantage décisif face à Néandertal." },
      { title: "L'art de Lascaux", description: "Des peintures de chevaux, de taureaux, vieilles de 17 000 ans. La pensée symbolique est née. L'humain imagine, crée, s'exprime." },
      { title: "Fin de Néandertal", description: "Il y a 30 000 ans, Néandertal disparaît. Trop spécialisé, groupes trop petits. Mais on porte tous 2% de son ADN." }
    ],
    presenterNotes: "L'art de Lascaux. Sapiens gagne car il sait raconter des histoires et coopérer en très grands groupes, contrairement à Néandertal.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Lascaux_painting.jpg/400px-Lascaux_painting.jpg"
  },
  {
    id: 10, x: 15040, y: 800, pathDraw: ['path-8'],
    title: "Mésolithique", date: "De -12 000 à -9 000 ans",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Microliths.jpg/800px-Microliths.jpg",
    content: "<p>Le climat se réchauffe brutalement. Les immenses steppes à mammouths disparaissent sous la montée des eaux et de denses forêts recouvrent l'Europe.</p>",
    stats: {
      cranial_capacity: "1350 - 1400 cm³",
      height: "1.60m - 1.75m",
      weight: "55kg - 70kg",
      diet: "Petit gibier, coquillages"
    },
    tools: ["Arc et flèches", "Microlithes", "Domestication du chien"],
    presenterNotes: "Changement climatique = adaptation. Fin des mammouths, début du sanglier. Invention de l'arc ! Et le chien devient notre meilleur ami.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Microliths.jpg/400px-Microliths.jpg"
  },
  {
    id: 11, x: 17280, y: 400, pathDraw: ['path-9'],
    title: "La Révolution Néolithique", date: "De -10 000 à -3 000 ans",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Stonehenge_Total.jpg/800px-Stonehenge_Total.jpg",
    content: "<p>C'est le plus grand bouleversement économique et social de l'Histoire humaine. Agriculture, élevage et sédentarisation.</p>",
    stats: {
      cranial_capacity: "1350 cm³",
      height: "1.55m - 1.70m",
      weight: "55kg - 65kg",
      diet: "Céréales cultivées, lait"
    },
    tools: ["Haches polies", "Poterie", "Mégalithes"],
    subSteps: [
      { title: "Domestication des plantes", description: "Le blé, l'orge, le riz. L'humain passe de chasseur-cueilleur à agriculteur. La population explose." },
      { title: "Domestication des animaux", description: "Chèvres, moutons, bœufs. L'élevage fournit viande, lait, cuir, et force de traction." },
      { title: "Sédentarisation", description: "Les premiers villages, puis les villes. Hiérarchie sociale, religion organisée, écriture. La civilisation est née." }
    ],
    presenterNotes: "CONCLUSION: La révolution agricole. Paradoxalement, la santé de Sapiens décline au début (caries, épidémies dues aux animaux). Mais la population explose.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Stonehenge_Total.jpg/400px-Stonehenge_Total.jpg"
  },
  {
    id: 12, x: 19520, y: 0, pathDraw: ['path-10'],
    title: "L'Aube de l'Histoire", date: "De -3 000 ans à nos jours",
    video: "https://via.placeholder.com/800x450?text=Vid%C3%A9o+en+attente",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Ziggurat_of_Ur.jpg/800px-Ziggurat_of_Ur.jpg",
    content: "<p>Les premiers villages deviennent des cités-États (Uruk, Jéricho, Ur). L'invention de l'écriture marque la fin de la Préhistoire et le début de l'Histoire.</p>",
    stats: {
      cranial_capacity: "1350 cm³",
      height: "1.60m - 1.75m",
      weight: "60kg - 75kg",
      diet: "Omnivore agraire"
    },
    tools: ["Écriture Cunéiforme", "Roue", "Métallurgie (Bronze)"],
    subSteps: [
      { title: "L'Écriture", description: "Pour compter les récoltes et les impôts, l'Homme invente des symboles. L'Histoire commence." },
      { title: "L'État et la Guerre", description: "L'accumulation de richesses nécessite des murs, des armées, et des rois." }
    ],
    presenterNotes: "C'est la fin du voyage pour cet épisode. L'écriture fige la mémoire humaine. D'ici, on file vers la Rome Antique, le Moyen Âge et nous.",
    hologramType: "image",
    hologramSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Ziggurat_of_Ur.jpg/400px-Ziggurat_of_Ur.jpg"
  }
];