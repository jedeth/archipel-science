/*
  ÉPISODE C4 — L'HISTOIRE ET SES SOURCES
  ======================================
  Vérifié le 22 novembre 2026 (sources ouvertes, voir SOURCES) :
    - Dalton, A New System of Chemical Philosophy, partie 1 (Manchester, 1808) : « when only one
      combination of two bodies can be obtained, it must be presumed to be a binary one » ; l'eau
      « a binary compound of hydrogen and oxygen », « as 1:7, nearly » ; son doute (partie 2,
      1810) : « gases do not unite in equal or exact measures in any one instance; when they
      appear to do so, it is owing to the inaccuracy of our experiments » ;
    - Gay-Lussac, Mémoires de la Société d'Arcueil t. 2 (1809) : « 100 d'oxygène pour 200
      d'hydrogène » (avec Humboldt) ; l'ammoniac : 100 d'azote pour 300 d'hydrogène. Les deux
      volumes de vapeur et d'ammoniac, c'est Avogadro qui les rapporte (« comme M. Gay-Lussac l'a
      fait voir », « comme on sait ») ;
    - Avogadro, Journal de physique t. 73 (1811), p. 58-76, citations en français d'époque ;
    - Karlsruhe, 3-5 septembre 1860, premier congrès international de chimie ; les tirés à part
      du texte de Cannizzaro distribués par Angelo Pavesi ; Lothar Meyer et les écailles ;
    - Berzelius, Annals of Philosophy (1813-1814) : l'initiale du nom latin ; l'eau « 2H + O »,
      le nombre d'atomes au-dessus de la lettre.
  NON RETENU : la date du 31 décembre 1808 ; le dessin de l'eau de Dalton en deux cercles (non
  vu dans une source ouverte) ; une date pour le sens chimique de « formule » ou d'« indice ».
*/

export const DALTON = {
  idee:
    "Pour Dalton, la matière est faite d'atomes qu'on ne peut pas couper. Quand deux corps ne " +
    "donnent qu'un seul composé, il suppose le plus simple : un atome de chaque.",
  mesure:
    "Dalton pèse l'hydrogène et l'oxygène de l'eau : « comme 1 à 7, à peu près ». Pour 1 g " +
    "d'hydrogène, 7 g d'oxygène. Et comme il y a, pour lui, autant d'atomes de l'un que de " +
    "l'autre…"
};

export const GAY_LUSSAC = {
  texte:
    "Gay-Lussac ne pèse pas les gaz : il mesure leurs volumes. Avec Humboldt, il trouve que " +
    "l'eau se fait avec « 100 d'oxygène pour 200 d'hydrogène », exactement. Les gaz s'unissent " +
    "toujours selon des rapports simples de volumes (son mémoire paraît en 1809)."
};

// Ce qu'Avogadro rappelle en 1811 : la vapeur d'eau occupe le double du volume de l'oxygène.
export const VAPEUR =
  "Avogadro rappelle aussi une mesure : « le volume de l'eau supposée gazeuse est, comme M. " +
  "Gay-Lussac l'a fait voir, double de celui du gaz oxigène qui y entre ». Deux volumes de vapeur.";

export const DOUTE_DE_DALTON =
  "Dalton écrit, en 1810 : les gaz ne s'unissent jamais selon des mesures égales ou exactes ; « quand " +
  "ils semblent le faire, c'est à cause de l'inexactitude de nos expériences ».";

export const AVOGADRO = {
  texte:
    "Avogadro propose « de supposer que le nombre des molécules intégrantes dans les gaz " +
    "quelconques, est toujours le même à volume égal ». Un volume, une chaise, une molécule. " +
    "Essaie les comptages : comment vont l'hydrogène et l'oxygène, et quelle eau ?",
  citation:
    "« La molécule intégrante de l'eau […] sera composée d'une demi-molécule d'oxigène avec une " +
    "molécule, ou, ce qui est la même chose, deux demi-molécules d'hydrogène. »"
};

export const KARLSRUHE = {
  texte:
    "L'idée d'Avogadro reste presque ignorée pendant cinquante ans. En septembre 1860, cent " +
    "quarante chimistes se réunissent à Karlsruhe, en Allemagne, pour le premier congrès " +
    "international de chimie, pour s'entendre sur la façon d'écrire les formules. À la fin, " +
    "un ami de l'Italien Stanislao Cannizzaro, Angelo Pavesi, distribue un petit texte où " +
    "Cannizzaro reprend l'idée d'Avogadro. Le chimiste Lothar Meyer racontera qu'en le lisant, " +
    "ce fut comme si des écailles lui tombaient des yeux."
};

export const PASTILLES = [
  {
    terme: "hypothèse",
    origine:
      "Du grec « hupothesis », l'action de mettre dessous : la base d'un raisonnement, ce qu'on " +
      "suppose pour voir ce qui en découle (en français dès 1539). L'hypothèse d'Avogadro est posée " +
      "dessous, et les volumes viennent dessus l'appuyer."
  },
  {
    terme: "formule",
    origine:
      "Du latin « formula », la petite forme, le modèle (en français dès 1372). En algèbre chez " +
      "Voltaire, en 1752. Une formule chimique est la petite forme écrite d'une molécule."
  },
  {
    terme: "symbole",
    origine:
      "Du grec « sumbolon », un objet coupé en deux, dont chacun gardait une moitié pour se " +
      "reconnaître. « Symboles chimiques » se lit en français dès 1803. Le H et le O sont les " +
      "moitiés qui permettent de reconnaître l'hydrogène et l'oxygène."
  },
  {
    terme: "volume",
    origine:
      "Du latin « volumen », une chose enroulée : un rouleau de manuscrit, d'où un livre. Plus " +
      "tard, la place qu'occupe un corps. Un volume de bibliothèque et un volume de gaz portent " +
      "le même mot."
  }
];

export const BERZELIUS = {
  texte:
    "En 1813, le Suédois Jöns Jacob Berzelius propose d'écrire chaque élément avec l'initiale " +
    "de son nom latin : H, O, C. Mais il écrit l'eau « 2H + O ». Notre H₂O, avec le petit " +
    "chiffre en bas, viendra plus tard."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "Dalton écrivait déjà l'eau H₂O.",
  explication:
    "Dalton pensait que l'eau était faite d'un atome d'hydrogène et d'un atome d'oxygène : HO. " +
    "Et l'écriture en lettres n'est pas la sienne : elle vient de Berzelius, quelques années " +
    "plus tard, qui écrivait lui-même l'eau « 2H + O ».",
  commentaires: {
    vrai: "Non : HO.",
    presque: "Pas même presque : HO.",
    legende: "Légende, en effet."
  }
};

export const SOURCES = [
  {
    affirmation: "Dalton, 1808 : la règle de simplicité, l'eau binaire, « 1:7, nearly » ; son doute de 1810.",
    source: "J. Dalton, A New System of Chemical Philosophy (1808, 1810), extraits en ligne, Le Moyne College (C. Giunta, « Classic Chemistry »)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Gay-Lussac, 1809 : 100 d'oxygène pour 200 d'hydrogène, 100 d'azote pour 300 d'hydrogène.",
    source: "J. L. Gay-Lussac, Mémoires de la Société d'Arcueil 2 (1809), p. 207-234, Le Moyne College",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Avogadro, 1811 : l'hypothèse, la demi-molécule d'oxygène, les deux volumes de vapeur et d'ammoniac.",
    source: "A. Avogadro, « Essai d'une manière de déterminer les masses relatives des molécules élémentaires des corps… », Journal de physique 73 (1811), p. 58-76, numérisation (université de Notre Dame) et Le Moyne College",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Karlsruhe, 3-5 septembre 1860, 140 participants, Pavesi, Lothar Meyer.",
    source: "« Karlsruhe Congress » (Wikipédia anglaise), d'après le récit de Lothar Meyer",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Berzelius : les initiales latines, l'eau « 2H + O ».",
    source: "J. J. Berzelius, Annals of Philosophy 2 (1813) et 3 (1814), Le Moyne College",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les pastilles hypothèse (1539), formule (1372, 1752), symbole (1803), volume.",
    source: "Trésor de la langue française informatisé (CNRTL), rubriques étymologie",
    consulteLe: "22 novembre 2026"
  }
];
