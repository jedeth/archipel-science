/*
  ÉPISODE V6 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  GRAINS OU ONDE. Au début du XIXe siècle, la plupart des savants suivent Newton : la
  lumière est faite de corpuscules. Christiaan Huygens avait défendu l'idée d'une onde.
    NON VÉRIFIÉ le 22 novembre : les dates de leurs livres. Le jeu ne les donne pas.

  YOUNG, 24 NOVEMBRE 1803. Thomas Young lit devant la Royal Society de Londres sa
  « Bakerian Lecture » : « Experiments and Calculations relative to physical Optics ». Il a
  fait entrer un rayon de soleil dans une pièce par un petit trou. Dans ce rayon, il place
  une languette de carton large d'environ un trentième de pouce (0,85 mm), et regarde son
  ombre sur le mur. De chaque côté de l'ombre, et dans l'ombre même, il voit des franges
  colorées ; le milieu de l'ombre reste toujours blanc. Ces franges, dit-il, sont l'effet
  conjoint des deux parts de lumière qui passent de chaque côté de la languette : s'il
  arrête l'une des deux avec un petit écran, les franges de l'ombre disparaissent.
    LES DEUX FENTES. Dans ses leçons publiées en 1807, Young décrit la variante où la
    lumière passe par « deux très petits trous ou fentes ». C'est sous cette forme qu'on
    refait l'expérience aujourd'hui, et que le jeu la présente.
    SES NOMBRES. Il en tire la « largeur des ondulations » : environ un 36 000e de pouce
    pour le rouge extrême (0,71 millième de millimètre), un 60 000e pour le violet extrême
    (0,42 millième de millimètre). Ce sont, à peu de chose près, les valeurs d'aujourd'hui.
    GRIMALDI. Young attribue à Grimaldi la première observation de franges dans l'ombre
    d'un objet.

  FRESNEL ET POISSON, 1819. L'Académie des sciences de Paris met au concours, pour son grand
  prix de 1819, l'étude de la diffraction. Augustin Fresnel (1788-1827), ingénieur, ancien
  élève de l'École polytechnique, envoie un mémoire fondé sur l'idée d'onde. Parmi les
  juges : Arago (qui préside), Poisson, Biot, Laplace. Poisson tire des formules de Fresnel
  une conséquence qui lui semble absurde : au centre de l'ombre d'un petit disque opaque, il
  devrait y avoir un point brillant. Arago fait l'expérience : le point brillant est là.
  Fresnel reçoit le prix.

  LE MOT « FRANGE ». Larousse : du latin populaire « frimbia », du latin classique
  « fimbria ». Premier sens : une bordure de fils qui pendent, au bord d'un tissu. Le
  dictionnaire de l'Académie et le Trésor de la langue française n'ont pas pu être
  consultés pour ce mot le 22 novembre 2026.
*/

// Le lieu et la date, pour l'étape de Young.
export const LIEU = "Londres";
export const DATE = "24 novembre 1803";

// Les sources des faits de l'enquête.
export const SOURCES = [
  {
    affirmation: "Au début du XIXe siècle, la plupart des savants suivent Newton : la lumière est faite de corpuscules. Huygens avait défendu l'idée d'une onde.",
    source: "Encyclopædia Britannica, article sur Fresnel ; Académie des sciences, La Lettre n° 37-38, « Wave vs corpuscular theories »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le 24 novembre 1803, Young décrit devant la Royal Society les franges qu'il voit dans l'ombre d'une languette de carton large d'un trentième de pouce, placée dans un rayon de soleil ; s'il arrête la lumière d'un côté, les franges disparaissent.",
    source: "T. Young, « The Bakerian Lecture. Experiments and Calculations relative to physical Optics », Philosophical Transactions, 1804 ; C. Simon, « Thomas Young's Bakerian lecture », The Fortnightly Review",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Pour le grand prix de 1819, Fresnel envoie son mémoire sur la diffraction ; Poisson en tire un point brillant au centre de l'ombre d'un disque ; Arago l'observe ; Fresnel reçoit le prix.",
    source: "Encyclopædia Britannica, article sur Fresnel ; American Physical Society, « This Month in Physics History », juillet 2016 ; MacTutor, « Augustin Jean Fresnel »",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : d'où viennent les mots de l'épisode.
export const PASTILLES = [
  { terme: "Frange", origine: "Du latin fimbria. Une frange, c'est d'abord la bordure de fils qui pendent au bord d'un tissu ou d'un tapis. Les bandes de lumière, serrées et régulières, en ont pris le nom." }
];

// La carte de Fresnel.
export const FRESNEL = {
  titre: "Paris, 1819",
  texte: "L'Académie des sciences offre son grand prix à qui expliquera pourquoi la lumière s'étale au bord des objets. Augustin Fresnel, un ingénieur de trente ans, envoie un mémoire où tout se calcule en traitant la lumière comme une onde. Les juges, presque tous partisans des grains de Newton, lui donnent le prix.",
  suite: "Il ne connaissait pas, au départ, les expériences de Young : il avait refait le chemin seul."
};

// La carte « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "fentes",
    affirmation: "En 1803, Young a montré ses franges en faisant passer la lumière par deux fentes.",
    reponse: "legende",
    verdict: "Pas tout à fait.",
    explication: "Ce jour-là, il décrit une autre expérience : une languette de carton, large d'un trentième de pouce, placée dans un rayon de soleil. La lumière passe des deux côtés, et des franges apparaissent dans l'ombre. Les « deux très petits trous ou fentes », il les décrit dans ses leçons publiées en 1807. C'est cette version que l'on refait partout, et que tu viens de jouer."
  }
];

export const BONUS = {
  titre: "Bonus : les nombres de Young",
  texte: "Young ne s'est pas contenté de voir des franges : il en a tiré des longueurs. Pour le rouge extrême, environ un trente-six millième de pouce ; pour le violet extrême, un soixante millième.",
  suite: "Cela fait 0,71 et 0,42 millième de millimètre : presque les valeurs qu'on donne aujourd'hui. Ta lumière rouge, à 0,65 millième, tombe entre les deux."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Fresnel (1788-1827) est ingénieur, ancien élève de l'École polytechnique ; il ne connaissait pas d'abord les expériences de Young ; les juges de 1819 comptent Arago, Poisson, Biot et Laplace.",
    source: "Encyclopædia Britannica, article sur Fresnel ; MacTutor, « Augustin Jean Fresnel » ; Académie des sciences, La Lettre n° 37-38",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Dans ses leçons publiées en 1807, Young décrit la variante à « deux très petits trous ou fentes », et donne la largeur des ondulations : un 36 000e de pouce pour le rouge extrême, un 60 000e pour le violet extrême.",
    source: "Wikipédia (en anglais), article « Young's interference experiment », qui cite les Lectures de 1807",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "« Frange » vient du latin fimbria.",
    source: "Dictionnaire Larousse, « frange »",
    consulteLe: "22 novembre 2026"
  }
];
