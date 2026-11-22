/*
  ÉPISODE C4 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de l'eau, quatrième épisode : « Pourquoi H₂O et pas HO ? ». Un ÉPISODE D'ENQUÊTE
  (variante de la matrice, ZONE-ELECTRICITE.md, section 2) : des étapes datées, le joueur n'a que
  les connaissances de l'époque, il parie comme les acteurs, et CHAQUE ÉTAPE PORTE UN CALCUL.
  Scénarios : LIGNE-CHIMIE-EAU.md (section 6, C4) et LIGNES-COURANT-EAU-SCENARIOS.md (section 12).

  Recommandations appliquées : la valeur de DALTON est 7 (sa mesure), avec 7,94 en face
  (décision 13) ; le tableau des quatre comptages, trop dense pour un téléphone, se joue une
  hypothèse à la fois ; la limite est dite (des gaz « par quatre » marcheraient aussi).
  Pas d'enveloppe scellée : le jeu ne garde rien d'un épisode à l'autre.

  LE CŒUR DU CALCUL : sous l'hypothèse d'Avogadro (un même volume de gaz contient le même
  nombre de molécules), les volumes sont proportionnels aux nombres de molécules de l'équation
  ajustée. On cherche donc, pour chaque hypothèse, les plus petits nombres entiers.
*/
import { compterCote } from "../../lib/paillasse.js";

export const VOLUMES_OBSERVES = [2, 1, 2];        // dihydrogène, dioxygène, vapeur d'eau
export const DALTON_O = 7;                         // la masse de l'oxygène chez Dalton (H = 1)
export const RAPPORT_MODERNE = 7.94;               // grammes d'oxygène pour 1 g d'hydrogène dans l'eau

// Les hypothèses : comment vont les gaz (atomes seuls, par paires, par quatre) et quelle eau.
export const HYPOTHESES = [
  { id: "seuls-HO", gaz: "atomes seuls", eau: "HO", h: "H", o: "O" },
  { id: "seuls-H2O", gaz: "atomes seuls", eau: "H2O", h: "H", o: "O" },
  { id: "paires-HO", gaz: "par paires", eau: "HO", h: "H2", o: "O2" },
  { id: "paires-H2O", gaz: "par paires", eau: "H2O", h: "H2", o: "O2" }
];
export const HYPOTHESE_PAR_QUATRE = { id: "quatre-H4O2", gaz: "par quatre", eau: "H4O2", h: "H4", o: "O4" };
// Relecture du 22/11 : une hypothèse « mixte » (l'hydrogène en atomes seuls, l'oxygène par
// paires, l'eau HO) colle AUSSI aux volumes. Le comptage de l'eau ne l'écarte que si l'on
// suppose l'hydrogène et l'oxygène faits de la même façon ; c'est l'ammoniac qui la ruine
// (3 volumes d'hydrogène pour 2 d'ammoniac : l'hydrogène doit se couper en deux).
export const HYPOTHESE_MIXTE = { id: "mixte-HO", gaz: "mixte", eau: "HO", h: "H", o: "O2" };

// Les plus petits nombres entiers a, b, c tels que a h + b o → c eau tombe juste.
export function ajuster(h) {
  for (let total = 3; total <= 30; total++) {
    for (let a = 1; a < total; a++) {
      for (let b = 1; a + b < total; b++) {
        const c = total - a - b;
        const g = compterCote([{ coef: a, formule: h.h }, { coef: b, formule: h.o }]);
        const d = compterCote([{ coef: c, formule: h.eau }]);
        const cles = new Set([...Object.keys(g), ...Object.keys(d)]);
        if ([...cles].every((k) => (g[k] ?? 0) === (d[k] ?? 0))) { return [a, b, c]; }
      }
    }
  }
  return null;
}

// Prévoit-elle les volumes observés ?
export function colleAuxVolumes(h) {
  const v = ajuster(h);
  return v !== null && v.join(",") === VOLUMES_OBSERVES.join(",");
}

// ---- Les questions ------------------------------------------------------------------------
export const QUESTIONS_DE_L_ECHAUFFEMENT = [
  {
    situation: "Un litre d'un gaz, deux litres d'un autre.",
    demande: "Le second est combien de fois plus grand ?",
    bonne: "2",
    reponses: [
      { id: "2", texte: "2 fois", commentaire: "Oui : 2 ÷ 1 = 2. Un rapport de petits nombres entiers." },
      { id: "1", texte: "1 litre de plus", commentaire: "C'est vrai aussi, mais ce n'est pas un rapport : combien de FOIS plus ?" }
    ]
  },
  {
    situation: "Dans une salle, chaque chaise porte un élève. Il y a 30 chaises.",
    demande: "Combien d'élèves ? Et si chaque chaise en portait deux ?",
    bonne: "30-60",
    reponses: [
      { id: "30-60", texte: "30, puis 60", commentaire: "Oui : même nombre de chaises, deux fois plus d'élèves si chacun en porte deux. Retiens-le : les chaises seront des volumes, les élèves des atomes." },
      { id: "30-30", texte: "30, puis 30", commentaire: "Trente chaises de deux élèves, cela fait soixante élèves." },
      { id: "15-30", texte: "15, puis 30", commentaire: "Une chaise, un élève : trente chaises, trente élèves." }
    ]
  },
  {
    situation: "Dans l'épisode C1, la pile défait l'eau dans deux tubes.",
    demande: "Quels volumes de gaz recueille-t-on ?",
    bonne: "2-1",
    reponses: [
      { id: "2-1", texte: "Deux fois plus d'hydrogène que d'oxygène", commentaire: "Oui : 2 volumes d'hydrogène pour 1 d'oxygène." },
      { id: "1-1", texte: "Autant de chaque", commentaire: "Le tube 1 se remplissait deux fois plus vite." }
    ]
  }
];

export const REPONSES_DU_DOUTE = [
  { id: "oui", texte: "Oui, des mesures peuvent se tromper" },
  { id: "non", texte: "Non, les mesures sont justes" },
  { id: "on-ne-sait-pas", texte: "On ne peut pas encore savoir" }
];
export const COMMENTAIRES_DU_DOUTE = {
  oui: "Ton pari est noté. Un savant prudent doute des mesures, c'est vrai. Qui a raison ? L'étape suivante le dira.",
  non: "Ton pari est noté. Mais en 1810, si les mesures sont justes, personne ne sait encore pourquoi elles ne collent pas avec les atomes de Dalton.",
  "on-ne-sait-pas": "Ton pari est noté : c'est une position prudente en 1810. Les volumes sont mesurés, mais aucune idée ne les explique encore."
};

export const FORMULES_DE_L_AMMONIAC = [
  { id: "NH", texte: "NH" },
  { id: "NH3", texte: "NH₃" },
  { id: "N2H6", texte: "N₂H₆" },
  { id: "NH2", texte: "NH₂" }
];

export const REPONSES_DE_LA_PORTE = [
  { id: "tableau", texte: "La place de l'atome parmi les autres éléments" },
  { id: "hasard", texte: "Le hasard" },
  { id: "masse", texte: "Sa masse" }
];

// ---- Ce que l'épisode admet -------------------------------------------------------------
export const ADMIS_D_AVOGADRO = [
  "L'hypothèse d'Avogadro : un même volume de gaz, pris à la même température et à la même pression, contient le même nombre de molécules. C'est le sujet de cet épisode, et une hypothèse : on la suppose pour voir si elle explique les volumes.",
  "Les volumes sont mesurés tous à la même température : la vapeur d'eau est comptée chaude, comme un gaz.",
  "On dessine une molécule par volume. En vrai, il y en a des milliards de milliards, mais le même nombre dans chaque volume.",
  "On suppose l'hydrogène et l'oxygène faits de la même façon (tous deux en atomes seuls, ou tous deux par paires). Sinon, une eau HO avec un hydrogène seul et un oxygène par paires collerait aussi : l'ammoniac, juste après, va l'écarter."
];

export const ADMIS_DU_COMPTAGE = [
  "Le comptage ne prouve pas que les gaz vont par deux plutôt que par quatre : des gaz par quatre, avec une eau H₄O₂, donneraient aussi 2, 1 et 2. Il a fallu d'autres indices pour trancher : on retient les paires, les plus simples qui marchent."
];

export const ADMIS_DE_DALTON = [
  "Les « trous » sont l'image de ce jeu. Dalton ne parlait pas de trous : il supposait seulement l'eau faite d'un atome de chaque. L'idée qu'un atome se lie à un, deux ou quatre autres viendra vers 1850."
];

export const ADMIS_DE_L_AMMONIAC = [
  "On suppose, comme pour l'hydrogène et l'oxygène, que l'azote va par paires : du diazote, N₂."
];

export const REPONSES_DE_L_ACCEPTATION = [
  { id: "vite", texte: "Tout de suite, c'est si clair" },
  { id: "dix", texte: "En une dizaine d'années" },
  { id: "cinquante", texte: "Il faudra un demi-siècle" }
];
