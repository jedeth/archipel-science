/*
  LE PARCOURS DE LA PREMIÈRE EN PHYSIQUE-CHIMIE (SPÉCIALITÉ)
  =========================================================
  Le parcours de première (15 décembre 2026, réaccordé le 16 sur la carte du 16), sur le modèle
  de seconde-physique-chimie.js. Il suit
  le programme officiel de l'enseignement de spécialité de première générale (2019), thème par
  thème : constitution et transformations de la matière ; mouvement et interactions ; l'énergie,
  conversions et transferts ; ondes et signaux.

  Mêmes règles qu'en seconde ; même champ « aCreer » qu'en première-maths (les étapes à dessiner
  pour les 20 talons de première de l'audit de physique-chimie, AUDIT-PHYSIQUE-CHIMIE-LYCEE.md).

  CE QUE LE PROGRAMME DEMANDE ET QUE LA CARTE PLACE AILLEURS (à trancher par Jérôme, voir
  PREMIERE.md § 4) : le photon et l'effet photoélectrique, les niveaux d'énergie, la spectroscopie
  infrarouge, le rendement d'une synthèse sont en terminale sur la carte et en première au
  programme. Ils sont cités ici quand une étape existe ; le contrôle ne s'en plaint pas (il ne
  vérifie que les notions de la classe du parcours).

  Logique pure : des listes, et c'est tout. Rien dans le jeu ne lit encore ce fichier.
*/
export const PREMIERE_PHYSIQUE_CHIMIE = {
  cle: "premiere-physique-chimie",
  nom: "La première, en physique-chimie",
  classe: "1re",
  champ: "physique-chimie",
  disciplines: ["physique", "chimie"],
  chapitres: [
    {
      titre: "Suivre l'évolution d'un système chimique",
      programme: "Constitution et transformations de la matière : tableau d'avancement, réactif limitant, titrage, dosage par étalonnage, loi de Beer-Lambert, oxydoréduction",
      etapes: ["douzaine5", "douzaine6", "douzaine7", "douzaine10", "rouille6", "rouille7", "douzaine8", "douzaine9", "chou8"],
      note: "chou8 (couple acide-base) est en première sur la carte et en terminale au programme de 2019 : cité ici pour que le contrôle passe, déplacement à trancher (PREMIERE.md § 4)",
      aCreer: [{ cle: "empreinte1", notion: "beer-lambert", titre: "Plus c'est foncé, plus il y en a", note: "existe en brume ; à dessiner dans le catalogue" }, { cle: "mesure1", notion: "incertitude-type", titre: "De combien je peux me tromper" }],
      histoire: "1852 : August Beer vérifie que l'absorbance d'une solution est proportionnelle à sa concentration, après que Lambert, en 1760, avait fait de même avec l'épaisseur. Une loi en deux morceaux, écrite à 92 ans d'écart, qui fait aujourd'hui tourner tous les spectrophotomètres des laboratoires.",
      refs: ["Dr. Stone (le dosage à l'œil, puis à la colonne : Senku refait le laboratoire)", "Les analyses d'eau du robinet (le nitrate dosé par la couleur : Beer-Lambert chaque matin à l'usine)"],
    },
    {
      titre: "De la structure à la polarité d'une entité",
      programme: "Constitution de la matière : schéma de Lewis, géométrie des molécules, électronégativité, polarité, cohésion des solides et liquides, dissolution, solvatation",
      etapes: ["x2", "x3", "tableau11", "tableau9", "tri8"],
      aCreer: [{ cle: "x19", notion: "cohesion-interactions", titre: "Ce qui tient un liquide ensemble" }, { cle: "x20", notion: "liaison-hydrogene", titre: "Le petit pont de l'eau" }, { cle: "tri16", notion: "solvatation", titre: "Le sel disparaît, les ions restent" }, { cle: "tableau12", notion: "etat-cristallin", titre: "Le sel en cubes" }],
      histoire: "1932 : Linus Pauling publie son échelle d'électronégativité, de 0,7 pour le césium à 4,0 pour le fluor, et explique pourquoi l'eau est tordue à 104,5° et pourquoi elle colle à elle-même. Il aura deux prix Nobel, le second pour la paix, en 1962.",
      refs: ["Interstellar (la planète d'eau : la liaison hydrogène, et une vague d'un kilomètre)", "Le Problème à trois corps (déshydrater un Trisolarien : ce qu'il reste d'un corps sans son eau)"],
    },
    {
      titre: "Les entités organiques",
      programme: "Constitution de la matière : chaînes carbonées, groupes caractéristiques, formules semi-développées et topologiques, spectroscopie infrarouge",
      etapes: ["x14", "carbone2", "carbone3", "carbone4", "x11", "carbone5", "carbone7", "ep7a"],
      aCreer: [],
      histoire: "1858 : Kekulé, dans un rêve sur l'impériale d'un omnibus de Londres, voit les atomes de carbone se tenir par la main en chaînes ; en 1865, un serpent qui se mord la queue lui donne le cycle du benzène. Il raconte les deux rêves lui-même, en 1890 : à vérifier, carte « vrai ou légende ? ».",
      refs: ["Dr. Stone (le pétrole, l'éthanol, le nylon : des chaînes de carbone, dans l'ordre où l'humanité les a eues)", "Les ingénieurs de l'ESA (le spectromètre infrarouge de Rosetta qui lit les molécules d'une comète)"],
    },
    {
      titre: "La synthèse d'une espèce chimique",
      programme: "Transformations de la matière : protocole de synthèse, réaction, isolement, purification, analyse, rendement",
      etapes: ["carbone9", "carbone10"],
      aCreer: [{ cle: "carbone13", notion: "etapes-d-une-synthese", titre: "Quatre temps pour une molécule" }, { cle: "tri17", notion: "extraction-liquide-liquide", titre: "L'ampoule à décanter" }],
      histoire: "1856 : William Perkin, 18 ans, cherche à synthétiser la quinine pendant ses vacances de Pâques et obtient une boue noire ; en la lavant à l'alcool, une couleur violette apparaît. La mauvéine, premier colorant de synthèse, fait sa fortune. Un échec de synthèse, isolé, purifié, analysé.",
      refs: ["Dr. Stone (le sulfamide de Ruri : une synthèse en quatre temps, mise en scène sur douze chapitres)", "Les laboratoires du CNRS (le rendement : 70 % par étape, et 12 % au bout de six)"],
    },
    {
      titre: "Les interactions fondamentales et la notion de champ",
      programme: "Mouvement et interactions : loi de Coulomb, champ électrique, champ de gravitation, champ magnétique",
      // 19/12/2026 : le champ électrique est charges1 (ex-aimant10), et l'aCreer aimant13 (la loi de Coulomb) est l'étape charges2.
      etapes: ["ciel6", "charges2", "charges1", "aimant8"],
      aCreer: [{ cle: "ciel15", notion: "champ-de-gravitation", titre: "La pesanteur en chaque point" }],
      histoire: "1785 : Coulomb mesure la force entre deux boules chargées avec une balance de torsion, un fil de soie et un cadran gradué. La force décroît comme le carré de la distance, comme la gravitation de Newton, mais 10³⁶ fois plus forte entre deux protons. Un fil de soie contre une planète.",
      refs: ["Interstellar (le champ de gravitation de Gargantua : plus fort près, et la marée qui déchire)", "Le CERN (le champ magnétique de 8 teslas qui courbe les protons sur 27 km)"],
    },
    {
      titre: "Un fluide au repos",
      programme: "Mouvement et interactions : pression, loi fondamentale de la statique des fluides, loi de Boyle-Mariotte",
      etapes: ["air6", "air9", "air8", "air11", "air10"],
      aCreer: [],
      histoire: "1648 : Pascal fait monter son beau-frère Périer au puy de Dôme avec un tube de mercure ; en haut, la colonne a baissé de 8 cm sur 1 465 m de dénivelé. L'air pèse, et de moins en moins avec l'altitude. 1662 : Boyle, 1676 : Mariotte, séparément : à température fixe, pV ne bouge pas.",
      refs: ["Interstellar (la pression sur la planète de Mann : ce que l'atmosphère dit avant qu'on la respire)", "Les plongeurs de la Comex (10 m d'eau, 1 bar de plus : la loi de Boyle dans les poumons)"],
    },
    {
      titre: "Le mouvement d'un système",
      programme: "Mouvement et interactions : vecteur vitesse, vecteur variation de vitesse, lien avec la somme des forces",
      etapes: ["chute2", "chute6", "chute11", "pousser4"],
      aCreer: [],
      histoire: "1604 : Galilée fait rouler des billes sur un plan incliné et mesure le temps avec de l'eau qui coule d'un vase : les distances vont comme 1, 4, 9, 16. La vitesse croît régulièrement, l'accélération est constante. Il n'avait pas de chronomètre ; il chantait pour tenir le rythme (à vérifier).",
      refs: ["Interstellar (le vecteur variation de vitesse : l'arrimage à l'Endurance en rotation, sans marge)", "La NASA (Perseverance en 2021 : sept minutes de freinage, la somme des forces réglée seconde par seconde)"],
    },
    {
      titre: "L'énergie électrique",
      programme: "L'énergie : puissance et énergie électriques, effet Joule, générateur réel, rendement, sources d'énergie",
      etapes: ["circuit7", "circuit8", "circuit11", "circuit13"],
      aCreer: [{ cle: "circuit17", notion: "generateur-reel", titre: "La pile n'est pas parfaite" }, { cle: "circuit18", notion: "rendement-energetique", titre: "Ce qu'on récupère sur ce qu'on fournit" }, { cle: "circuit19", notion: "energies-stocks-flux", titre: "Stocks et flux" }],
      histoire: "1841 : James Joule, brasseur de Manchester, mesure la chaleur dégagée par un fil parcouru par un courant : elle va comme le carré de l'intensité. En 1843 il paie 4,2 joules par calorie en agitant de l'eau avec des palettes. Une unité, un effet, un brasseur.",
      refs: ["Dr. Stone (la première dynamo du royaume : un générateur réel, avec sa résistance interne)", "Le réseau RTE (le rendement d'une ligne à haute tension : pourquoi 400 000 volts)"],
    },
    {
      titre: "L'énergie mécanique",
      programme: "L'énergie : travail d'une force, théorème de l'énergie cinétique, énergie potentielle, conservation et non-conservation de l'énergie mécanique",
      etapes: ["pousser8", "pousser10", "ep1", "ep5a", "ep5b", "ep6a", "ep6b", "chaud9"],
      aCreer: [{ cle: "pousser13", notion: "theoreme-energie-cinetique", titre: "Le travail change la vitesse" }],
      histoire: "1686 : Leibniz défend la « force vive » mv² contre la « quantité de mouvement » mv de Descartes ; la dispute dure cinquante ans. 1829 : Coriolis met le ½ devant et nomme « travail » le produit force × déplacement. L'énergie cinétique ½mv² a donc deux pères et un demi.",
      refs: ["Interstellar (la fronde gravitationnelle autour de Gargantua : l'énergie mécanique, prêtée puis rendue)", "Le CERN (7 TeV par proton : une énergie cinétique qu'on donne par un travail, tour après tour)"],
    },
    {
      titre: "L'énergie chimique et les combustions",
      programme: "L'énergie : énergie libérée par une combustion, énergie reçue par un système, capacité thermique (place exacte dans le programme de 2019 à vérifier)",
      etapes: ["vite7", "chaud6"],
      aCreer: [],
      histoire: "1780 : Lavoisier et Laplace enferment un cochon d'Inde dans un calorimètre à glace et pèsent l'eau fondue : la respiration est une combustion lente, qui chauffe comme une bougie. 1 kg d'essence brûlé libère 44 MJ, de quoi chauffer 100 litres d'eau de 0 à 100 °C (à vérifier).",
      refs: ["Dr. Stone (la poudre noire, puis le moteur : l'énergie d'une combustion mise au travail)", "Les moteurs d'Ariane 6 (hydrogène et oxygène : la combustion de l'eau à l'envers, 135 tonnes de poussée)"],
    },
    {
      titre: "Les ondes mécaniques",
      programme: "Ondes et signaux : ondes mécaniques progressives, célérité, période, longueur d'onde, ondes périodiques",
      etapes: ["v1", "v2", "tambour2", "tambour3", "tambour5", "tambour7"],
      aCreer: [{ cle: "v9", notion: "longueur-d-onde", titre: "La période dans l'espace" }, { cle: "tambour9", notion: "gamme-musicale", titre: "L'octave de Pythagore" }],
      histoire: "1822 : à Montlhéry et Villejuif, l'Académie fait tirer des canons la nuit et chronomètre l'éclair puis le bruit à 18,6 km de distance : 340,9 m/s à 16 °C. 2015 : LIGO mesure une onde gravitationnelle dont la longueur d'onde fait des milliers de kilomètres, avec un bras de 4 km.",
      refs: ["Interstellar (l'onde sur la planète d'eau : une période de 1 h et une longueur d'onde qu'on peut mesurer sur l'écran)", "Le CNRS (LIGO-Virgo : la longueur d'onde d'une onde que personne n'entend)"],
    },
    {
      titre: "La lumière : images et couleurs",
      programme: "Ondes et signaux : lentilles minces, relation de conjugaison, grandissement, l'œil, couleur des objets, synthèses additive et soustractive",
      etapes: ["rayon6", "rayon7", "rayon14"],
      aCreer: [{ cle: "rayon16", notion: "relation-de-conjugaison", titre: "Où se forme l'image" }, { cle: "rayon17", notion: "synthese-soustractive", titre: "La couleur des objets" }, { cle: "rayon18", notion: "couleur-complementaire", titre: "La couleur d'une solution" }],
      histoire: "1704 : Newton publie l'Opticks, où un prisme sépare la lumière blanche et un second la recompose : la couleur est dans la lumière, pas dans le verre. 1861 : Maxwell projette trois photographies d'un ruban, filtrées en rouge, vert et bleu, et la première image en couleurs apparaît sur un écran.",
      refs: ["Le télescope James-Webb (la relation de conjugaison d'un miroir de 6,5 m : où se forme l'image d'une galaxie)", "Les écrans (le pixel RVB : la synthèse additive sous une loupe)"],
    },
    {
      titre: "Les modèles ondulatoire et particulaire de la lumière",
      programme: "Ondes et signaux : spectre électromagnétique, photon, E = hν, interaction lumière-matière, niveaux d'énergie, loi de Wien",
      etapes: ["rayon11", "v6"],
      aCreer: [{ cle: "rayon19", notion: "spectre-electromagnetique", titre: "Des ondes radio aux rayons gamma" }, { cle: "chaud17", notion: "loi-de-wien", titre: "Plus c'est chaud, plus c'est bleu" }, { cle: "grains2", notion: "photon", titre: "Le grain de lumière", note: "déjà dessinée dans la brume (grains1 à grains3, l'île des grains de lumière) : à sortir de la brume, pas à créer ; notion en terminale sur la carte, en première au programme" }, { cle: "grains1", notion: "effet-photoelectrique", titre: "La couleur qui arrache", note: "idem, brume" }, { cle: "grains3", notion: "niveaux-d-energie", titre: "L'escalier de l'atome", note: "idem, brume" }],
      histoire: "1905 : Einstein explique l'effet photoélectrique par des grains de lumière d'énergie hν ; c'est pour cela, et non pour la relativité, qu'il reçoit le Nobel en 1921. 1893 : Wien avait relié la couleur d'un corps chaud à sa température : le Soleil, à 5 800 K, émet au maximum dans le vert.",
      refs: ["Interstellar (la couleur de Gargantua : le disque d'accrétion, et Wien qui dit sa température)", "Le télescope James-Webb (voir dans l'infrarouge : la lumière des premières galaxies, décalée par l'expansion)"],
    },
  ],
  routes: [
    { entre: ["chute6", "pente4"], phrase: "L'accélération est la pente de la vitesse : la chute se lit sur la courbe des pentes, dérivée deux fois." },
    { entre: ["douzaine9", "boite3"], phrase: "Le dosage par la couleur lit une concentration sur une droite d'étalonnage : résoudre f(x) = k, avec un spectrophotomètre." },
    { entre: ["charges1", "ciel6"], phrase: "Deux champs, une même loi en 1/d² : Coulomb a copié Newton, et le proton le dit 10³⁶ fois plus fort." },
    { entre: ["v1", "roue6"], phrase: "La vague qui revient et la grande roue qui tourne tracent la même sinusoïde." },
  ],
  // Les routes qui attendent une étape à créer : elles passent dans « routes » le jour où l'étape existe.
  routesAVenir: [
    { entre: ["rouille7", "circuit14"], phrase: "La pile est une oxydoréduction qui a trouvé un fil : les demi-équations d'un côté, la résistance interne de l'autre." },
  ],
};
