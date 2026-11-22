/*
  ÉPISODE C2 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de l'eau, deuxième épisode : « Refaire l'eau » (1783). Scénarios : LIGNE-CHIMIE-EAU.md
  (section 6) et LIGNES-COURANT-EAU-SCENARIOS.md (section 10). Mêmes règles que C1.

  L'ÉNERGIE RESTE QUALITATIVE (décision 7 recommandée) : « défaire coûte, refaire rend » se
  SENT (l'effort sous le doigt, l'éclair de l'accrochage) ; un seul nombre, en « et en vrai ? » :
  former 18 g d'eau rend 286 kJ, de quoi soulever 1 kg de 29 km (Giac).

  LA CUILLÈRE D'EAU (valeurs admises : masses volumiques à 20 °C) : 2 L de dihydrogène
  (0,0838 g/L) et 1 L de dioxygène (1,330 g/L) font 1,50 g d'eau, soit 1,5 mL.
*/
import { creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";

export const MASSE_VOLUMIQUE_H2 = 0.0838;   // g/L, à 20 °C
export const MASSE_VOLUMIQUE_O2 = 1.330;    // g/L, à 20 °C
export const ENTHALPIE_EAU = 285.83;        // kJ par mole (18 g) d'eau liquide formée (NIST)

export function creerMassesVolumiques() {
  return [
    creerValeurAdmise({ symbole: "\\rho_{H_2}", nom: "masse d'un litre de dihydrogène", nombre: MASSE_VOLUMIQUE_H2, unite: "g/L", decimales: 4, detail: "Une valeur de table, à 20 °C et à la pression de l'air." }),
    creerValeurAdmise({ symbole: "\\rho_{O_2}", nom: "masse d'un litre de dioxygène", nombre: MASSE_VOLUMIQUE_O2, unite: "g/L", decimales: 3, detail: "Une valeur de table, à 20 °C et à la pression de l'air." })
  ];
}

export function creerMasseDEau(nombre, parents) {
  return creerValeurCalculee({
    symbole: "m", nom: "masse d'eau formée avec 2 L de dihydrogène et 1 L de dioxygène", nombre: nombre, unite: "g", decimales: 2,
    detail: "Les atomes ne se perdent pas : la masse de l'eau est celle des deux gaz. Calculé par Giac.",
    operation: "m = 2\\,\\mathrm{L} \\times \\rho_{H_2} + 1\\,\\mathrm{L} \\times \\rho_{O_2}", parents
  });
}

// ---- Les questions ------------------------------------------------------------------------
export const QUESTIONS_DE_L_ECHAUFFEMENT = [
  {
    situation: "2 × 3 = 6.",
    demande: "Et 6 ÷ 2 ?",
    bonne: "3",
    reponses: [
      { id: "3", texte: "3", commentaire: "Oui : diviser défait ce que multiplier a fait." },
      { id: "4", texte: "4", commentaire: "6 − 2 = 4 : c'est une soustraction. 6 ÷ 2, c'est 6 partagé en deux parts égales." },
      { id: "12", texte: "12", commentaire: "12, c'est 6 × 2. Diviser fait l'inverse." }
    ]
  },
  {
    situation: "Tu soulèves une bille avec le doigt : ton effort est rangé dans sa hauteur (c'est l'épisode 6b).",
    demande: "Quand tu la lâches et qu'elle redescend, que devient cette énergie ?",
    bonne: "mouvement",
    reponses: [
      { id: "perdue", texte: "Elle est perdue", commentaire: "Une bille au bout d'un fil remonte presque à sa hauteur de départ : presque rien n'est perdu." },
      { id: "mouvement", texte: "Elle redevient du mouvement", commentaire: "Oui : ce qui a coûté à la montée est rendu à la descente. Retiens-le pour l'eau." }
    ]
  },
  {
    situation: "Dans l'épisode C1, on défaisait l'eau : 2 H₂O → 2 H₂ + O₂.",
    demande: "Combien de molécules d'eau pour un seul dioxygène ?",
    bonne: "2",
    reponses: [
      { id: "1", texte: "1", commentaire: "Une seule eau ne porte qu'un oxygène : il en faut deux pour un dioxygène." },
      { id: "2", texte: "2", commentaire: "Oui : deux molécules d'eau, deux oxygènes, un dioxygène." }
    ]
  }
];

export const REPONSES_DU_PARI = [
  { id: "1", texte: "1 dioxygène" },
  { id: "2", texte: "2 dioxygènes" },
  { id: "4", texte: "4 dioxygènes" }
];
export const RELECTURE_DU_PARI = {
  1: "C'était ton pari : deux dihydrogènes pour un dioxygène. Les deux oxygènes du dioxygène se partagent les deux eaux.",
  2: "Avec deux dioxygènes, un dioxygène entier resterait en trop, sans hydrogène pour l'accompagner. Un seul suffit.",
  4: "Avec quatre dioxygènes, trois resteraient en trop. Un seul suffit."
};

export const REPONSES_DE_LA_CUILLERE = [
  { id: "trois", texte: "3 litres d'eau" },
  { id: "deux", texte: "2 litres d'eau" },
  { id: "cuillere", texte: "Quelques gouttes" }
];

export const GESTES_DE_LA_FORMULE = [
  { id: "retourner", texte: "Retourner l'équation : échanger ses deux côtés", bon: true },
  { id: "egal", texte: "Remplacer la flèche par un signe =",
    consequence: "Un signe égal se lit dans les deux sens : 2 + 3 = 5 et 5 = 2 + 3. Une flèche, non : elle dit ce qui disparaît et ce qui apparaît. Ici, les gaz disparaissent et l'eau apparaît." },
  { id: "garder", texte: "Garder l'équation de C1 telle quelle",
    consequence: "Elle dit qu'on défait l'eau. Ici, on la refait : ce qui était à droite disparaît, ce qui était à gauche apparaît." }
];

export const REPONSES_DE_LA_PORTE = [
  { id: "fumee", texte: "De la fumée" },
  { id: "eau", texte: "De l'eau" },
  { id: "casserole", texte: "La vapeur de l'eau de la casserole" }
];

// ---- Ce que l'épisode admet -------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "La pile à combustible est un appareil d'aujourd'hui (son ancêtre date de 1842) : en 1783, Lavoisier brûlait les gaz. Le jeu met côte à côte une expérience ancienne et une machine récente.",
  "Pour que les molécules de gaz se défassent, il faut un coup de pouce au départ : une étincelle, ou un métal qui les aide (dans la pile). On ne le décrit pas ici."
];

export const ADMIS_DE_LA_PAILLASSE = [
  "Le nombre de trous de chaque boule est admis, comme dans C1.",
  "L'énergie reste ici une sensation : l'effort du doigt, l'éclair de l'accrochage. Son nombre est donné une seule fois, en fin de défi."
];
