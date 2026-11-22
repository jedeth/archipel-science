/*
  ÉPISODE C1 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de l'eau, premier épisode : « Défaire l'eau » (1800). Scénarios : LIGNE-CHIMIE-EAU.md
  (section 6) et LIGNES-COURANT-EAU-SCENARIOS.md (section 9).

  Décisions de Jérôme (20 novembre 2026) : la paillasse en 3D tout de suite ; C1 et C2 codés
  d'abord. Recommandations du scénario appliquées : l'étape « flèches » devient le BILAN
  (décision 2) ; une quatrième origine, COMPTÉE (décision 3) ; on n'ajoute que des molécules
  entières (décision 4) ; la liaison double du dioxygène est montrée par deux tiges (décision
  5) ; « dihydrogène » pour le gaz, « hydrogène » pour l'atome (décision 8).
  Pas d'enveloppe scellée vers C4 : le jeu ne garde rien d'un épisode à l'autre.

  LES TUBES (valeurs calculées pour le scénario, puis arrondies en lectures) : à 0,5 A, la
  pile dégage 3,74 mL de dihydrogène et 1,87 mL de dioxygène par minute. Le joueur LIT les
  graduations, au millilitre : au bout de 10 minutes, 37 mL et 18 mL (le second un peu en
  dessous du modèle, comme dans une vraie électrolyse, où le rapport dépasse un peu 2).
*/
import { creerValeurLue, creerValeurComptee } from "../../lib/valeurs.js";

export const DUREE = 10;                       // minutes
export const DEBIT_H2 = 3.74;                  // mL par minute (modèle)
export const DEBIT_O2 = 1.87;                  // mL par minute (modèle)
export const LECTURES_H2 = [0, 4, 7, 11, 15, 19, 22, 26, 30, 34, 37];  // mL, lues chaque minute
export const LECTURES_O2 = [0, 2, 4, 5, 7, 9, 11, 13, 14, 16, 18];

export function creerVolumeLu(gaz, mL, minutes) {
  return creerValeurLue({
    symbole: gaz === "H2" ? "V_{H_2}" : "V_{O_2}",
    nom: "volume de " + (gaz === "H2" ? "dihydrogène" : "dioxygène") + " au bout de " + minutes + " min",
    nombre: mL, unite: "mL", decimales: 0,
    detail: "Lu sur les graduations du tube, au millilitre près."
  });
}

export function creerCompte(element, nombre, quand) {
  return creerValeurComptee({
    symbole: "N_{" + element + "}", nom: "atomes d'" + (element === "H" ? "hydrogène" : "oxygène") + " " + quand,
    nombre: nombre, unite: "atomes", decimales: 0,
    detail: "Comptés un par un sur la paillasse : un nombre exact, sans incertitude."
  });
}

// ---- Les questions ------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "meme", texte: "À la même vitesse" },
  { id: "different", texte: "L'un plus vite que l'autre" }
];

export const QUESTIONS_DE_L_ECHAUFFEMENT = [
  {
    situation: "On a 3 boîtes de 6 œufs.",
    demande: "Combien d'œufs en tout ?",
    bonne: "18",
    reponses: [
      { id: "9", texte: "9", commentaire: "9, c'est 3 + 6. Trois boîtes de six, c'est trois fois six." },
      { id: "18", texte: "18", commentaire: "Oui : 3 × 6 = 18." },
      { id: "36", texte: "36", commentaire: "36, c'est 6 × 6 : il n'y a que trois boîtes." }
    ]
  },
  {
    situation: "Une voiture a 4 roues.",
    demande: "Combien de roues pour 5 voitures ?",
    bonne: "20",
    reponses: [
      { id: "9", texte: "9", commentaire: "9, c'est 4 + 5. Cinq voitures de quatre roues, c'est cinq fois quatre." },
      { id: "20", texte: "20", commentaire: "Oui : 5 × 4 = 20. On compte des voitures entières, et chacune apporte ses quatre roues." }
    ]
  },
  {
    situation: "Deux enfants veulent se partager 3 billes, à parts égales.",
    demande: "Peuvent-ils le faire sans casser une bille ?",
    bonne: "non",
    reponses: [
      { id: "oui", texte: "Oui", commentaire: "Chacun en prend une : il en reste une. Pour la partager, il faudrait la casser." },
      { id: "non", texte: "Non, avec 3 billes", commentaire: "Oui : il en reste une. Avec 4 billes, ou 6, ça marcherait. Retiens cette bille en trop : elle va revenir." }
    ]
  }
];

export const GESTES_DE_LA_FORMULE = [
  { id: "deux", texte: "Mettre un 2 devant H₂O : deux molécules d'eau", bon: true },
  { id: "o2", texte: "Écrire O₂ à la place de O, sans rien d'autre",
    consequence: "Le compte n'y est plus : à droite deux oxygènes, à gauche un seul. Un atome ne sort pas de nulle part." },
  { id: "indice", texte: "Écrire H₄O₂ à la place de H₂O",
    consequence: "H₄O₂ serait une autre molécule, pas de l'eau. On ne change jamais une formule : seulement le NOMBRE de molécules, le chiffre devant." }
];

export const REPONSES_DE_LA_PORTE = [
  { id: "rien", texte: "Rien, juste de l'eau" },
  { id: "energie", texte: "De l'énergie, celle qu'on a dépensée" },
  { id: "plus", texte: "Plus d'énergie qu'on n'en a dépensé" }
];

// ---- Ce que l'épisode admet -------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "L'eau pure laisse très mal passer le courant. On y dissout un peu de sulfate de sodium (Na₂SO₄), qui aide le courant à passer : il n'est pas transformé.",
  "À la maison, jamais de sel de cuisine dans une électrolyse : il dégage un gaz toxique, le dichlore."
];

// Montré APRÈS la lecture des tubes (relecture du 20/11 : avant, il dévoilait le pari).
export const ADMIS_DES_TUBES = [
  "Ce que contient chaque tube, on l'admet ici : le gaz du tube 1 brûle avec un petit bruit sec (du dihydrogène) ; celui du tube 2 rallume une braise (du dioxygène)."
];

export const ADMIS_DE_LA_PAILLASSE = [
  "Le nombre de trous de chaque boule (un pour l'hydrogène, deux pour l'oxygène) est une donnée du fabricant de la boîte. Pourquoi ces nombres ? C'est la question de l'épisode C4.",
  "Un atome n'est pas une boule dure, une liaison n'est pas une tige. Les angles des molécules sont donnés, pas trouvés.",
  "Les couleurs sont une convention : un atome n'a pas de couleur."
];

export const ADMIS_DE_LA_FORMULE = [
  "Deux fois plus de molécules de gaz donnent deux fois plus de volume. C'est une hypothèse, celle d'Avogadro : l'épisode C4 la discutera."
];
