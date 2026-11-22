/*
  ÉPISODE C3 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de l'eau, troisième épisode : « La flamme qui fabrique de l'eau ». Scénarios :
  LIGNE-CHIMIE-EAU.md (section 6) et LIGNES-COURANT-EAU-SCENARIOS.md (section 11). Mêmes
  règles que C1 et C2 (bilan à la place des flèches, origine « comptée », molécules entières).

  LE CARBONE a quatre trous (valeur ADMISE, comme ceux des autres boules) ; le méthane CH₄ est
  un tétraèdre, DONNÉ ; le dioxyde de carbone O=C=O tient par deux liaisons doubles.
  LE MONOXYDE DE CARBONE du défi reste dans l'ÉQUATION : sa liaison ne suit pas la règle des
  trous de la boîte (avec une liaison double, il resterait deux trous libres au carbone). On
  le dit dans « ce qu'on admet », sans l'expliquer : une porte fermée.

  LA BUÉE (valeurs admises, puis Giac) : 16 g de méthane brûlé donnent 36 g d'eau ; un litre
  de méthane pèse 0,668 g (à 20 °C) ; donc 1 L de méthane brûlé donne 1,50 g d'eau.
*/
import { creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import { bilan, orphelins } from "../../lib/paillasse.js";

// La scène de la paillasse est finie : un CO₂ et deux H₂O, rien d'autre, et AUCUN trou libre
// (les deux liaisons doubles du carbone sont faites).
export function sceneBruleFinie(etat) {
  const b = bilan(etat);
  return orphelins(etat).length === 0 && b.parFormule.CO2 === 1 && b.parFormule.H2O === 2 && Object.keys(b.parFormule).length === 2;
}

export const MASSE_D_UN_LITRE_DE_METHANE = 0.668;   // g/L, à 20 °C

export function creerValeursDeLaBuee(nombre) {
  const rapport = creerValeurAdmise({
    symbole: "r", nom: "eau formée par gramme de méthane brûlé", nombre: 36 / 16, unite: "g/g", decimales: 2,
    detail: "Une valeur de table : 16 g de méthane brûlé donnent 36 g d'eau."
  });
  const litre = creerValeurAdmise({
    symbole: "\\rho", nom: "masse d'un litre de méthane", nombre: MASSE_D_UN_LITRE_DE_METHANE, unite: "g/L", decimales: 3,
    detail: "Une valeur de table, à 20 °C et à la pression de l'air."
  });
  return creerValeurCalculee({
    symbole: "m", nom: "eau formée en brûlant 1 L de méthane", nombre: nombre, unite: "g", decimales: 2,
    detail: "La masse d'un litre de méthane, multipliée par la masse d'eau que donne chaque gramme. Calculé par Giac.",
    operation: "m = 1\\,\\mathrm{L} \\times \\rho \\times r", parents: [litre, rapport]
  });
}

// ---- Les questions ------------------------------------------------------------------------
export const QUESTIONS_DE_L_ECHAUFFEMENT = [
  {
    situation: "Une molécule de méthane porte 1 carbone et 4 hydrogènes.",
    demande: "Combien d'hydrogènes dans 3 méthanes ?",
    bonne: "12",
    reponses: [
      { id: "7", texte: "7", commentaire: "7, c'est 3 + 4. Trois molécules de quatre hydrogènes : trois fois quatre." },
      { id: "12", texte: "12", commentaire: "Oui : 3 × 4 = 12." },
      { id: "4", texte: "4", commentaire: "4, c'est pour un seul méthane." }
    ]
  },
  {
    situation: "Dans l'épisode C1, une molécule d'eau H₂O porte deux hydrogènes.",
    demande: "Avec 4 hydrogènes, combien de molécules d'eau ?",
    bonne: "2",
    reponses: [
      { id: "2", texte: "2", commentaire: "Oui : deux hydrogènes par molécule d'eau." },
      { id: "4", texte: "4", commentaire: "Il faudrait alors 8 hydrogènes : deux par molécule." }
    ]
  }
];

export const REPONSES_DU_PARI = [
  { id: "fumee", texte: "De la fumée" },
  { id: "eau", texte: "De l'eau" },
  { id: "rien", texte: "Rien, juste de la chaleur" }
];
export const RELECTURE_DU_PARI = {
  fumee: "Tu avais parié de la fumée. Une flamme bleue bien réglée ne fume pas : la buée est de l'eau, elle s'essuie et ne noircit pas.",
  eau: "C'était ton pari : de l'eau. Mais d'où vient-elle, puisque ni le gaz ni l'air sec n'en contiennent ?",
  rien: "Tu avais parié rien que de la chaleur. Pourtant le fond de la casserole se mouille : la flamme fabrique quelque chose."
};

// Les gestes du niveau « formule » : régler les nombres de molécules, jamais les formules.
export const AIDE_DE_LA_FORMULE =
  "Compte élément par élément. Le carbone d'abord (un seul de chaque côté ?), puis l'hydrogène (combien de H₂O pour 4 hydrogènes ?), puis l'oxygène, qu'on règle en dernier avec le O₂.";

export const REPONSES_DE_LA_PORTE = [
  { id: "mesure", texte: "Une mesure des volumes de gaz" },
  { id: "vote", texte: "Un vote entre chimistes" },
  { id: "rien", texte: "Personne : c'est une convention" }
];

// ---- Ce que l'épisode admet -------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Le gaz de ville (le gaz naturel, celui qui arrive par un tuyau) est surtout du méthane, autour de 95 %. On fait comme s'il en était fait entièrement. Le gaz des bouteilles (butane, propane) est un autre gaz.",
  "Le carbone a quatre trous ; la forme du méthane, une pyramide à quatre faces (un tétraèdre), est donnée par la boîte, pas trouvée.",
  "Ne jamais faire d'expérience avec le gaz de la cuisinière, ni toucher une casserole sur le feu : la flamme se regarde seulement."
];

export const ADMIS_DE_LA_BUEE = [
  "La flamme fabrique aussi un gaz invisible. On l'admet ici ; la paillasse va le trouver.",
  "L'air humide de la cuisine apporte un peu de vapeur d'eau ; la flamme en apporte bien davantage.",
  "16 g de méthane brûlé donnent 36 g d'eau ; un litre de méthane pèse 0,668 g : valeurs de table."
];

export const ADMIS_DU_DEFI = [
  "Le monoxyde de carbone, CO, ne suit pas la règle des trous de la boîte : sa liaison est particulière. On l'écrit dans l'équation sans le construire sur la paillasse : une porte fermée.",
  "Le monoxyde de carbone est un gaz invisible, sans odeur et toxique. C'est une information, jamais une expérience."
];
