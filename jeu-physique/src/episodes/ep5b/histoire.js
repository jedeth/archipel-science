/*
  ÉPISODE 5b — L'HISTOIRE, LES MOTS ET LEURS SOURCES
  ==================================================
  RÈGLES DU CADRAGE : vérifier chaque anecdote et chaque pastille sur une source ; une
  anecdote porte toujours un calcul ou une idée.

  L'idée de la carte : le ½ de ½ m v² ne vient pas d'une mesure, mais d'un calcul, celui du
  triangle (épisode 5a) ou de Pythagore (niveau « prouver »). C'est Coriolis qui l'a mis.
*/

export const PASTILLES = [
  {
    terme: "phase",
    type: 1,
    origine:
      "Du grec « phasis », l'apparition d'une étoile, la phase de la Lune, tiré de " +
      "« phainomai », briller, paraître. La phase dit où en est la Lune de son mois ; le " +
      "portrait de phase dit où en est la masse de son tour : sa position et sa vitesse."
  },
  {
    terme: "cinétique",
    type: 1,
    origine:
      "Rappel : du grec « kinêtikos », qui met en mouvement. L'énergie cinétique a maintenant " +
      "sa formule : ½ m v²."
  }
];

export const CORIOLIS = {
  texte:
    "En 1829, l'ingénieur français Gaspard-Gustave Coriolis publie un livre sur le calcul de " +
    "l'effet des machines. Il appelle « travail » l'effort qui déplace, celui de ton doigt. " +
    "Et il appelle « force vive » la MOITIÉ de la masse multipliée par le carré de la " +
    "vitesse : avec cette moitié, l'énergie du mouvement est exactement égale au travail qui " +
    "l'a produite. Une simple affaire de coefficient, dit un dictionnaire d'histoire des " +
    "sciences, mais bien commode.",
  bonus:
    "Son nom est resté pour une autre découverte, en 1835 : la force de Coriolis, qui dévie " +
    "tout ce qui se déplace sur une Terre qui tourne, et fait tourner les grandes tempêtes."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "Le ½ de l'énergie du mouvement, ½ m v², a été trouvé en mesurant des vitesses.",
  reponse: "legende",
  explication:
    "Aucune mesure ne l'a donné : il vient d'un calcul. L'effort du doigt est l'aire d'un " +
    "TRIANGLE, la moitié d'un rectangle. Pour que l'énergie du mouvement soit égale à cet " +
    "effort, il lui faut la même moitié. Young, en 1807, écrivait m v² sans le ½ ; Coriolis " +
    "l'a ajouté en 1829. Si tu as fait le niveau « prouver », tu as vu ce ½ rendre exact " +
    "le théorème de Pythagore, sur le cercle de l'épisode 4."
};

export const SOURCES = [
  {
    affirmation:
      "Coriolis, Du calcul de l'effet des machines (1829) : le « travail » ; la « force vive » " +
      "appliquée à la moitié de m V², « simple matter of coefficient » mais commode.",
    source: "Dictionary of Scientific Biography, notice « Coriolis » (MacTutor, St Andrews) ; Trésor de la langue française, « travail »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "La force de Coriolis, 1835.",
    source: "Wikipedia, « Gaspard-Gustave de Coriolis »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Young, 1807 : l'énergie est m v², sans le ½.",
    source: "T. Young, Lectures on Natural Philosophy, 1807, t. 1, p. 78 (voir l'épisode 5a)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "La pastille « phase ».",
    source: "Trésor de la langue française, « phase » (cnrtl.fr/etymologie)",
    consulteLe: "19 novembre 2026"
  }
];
