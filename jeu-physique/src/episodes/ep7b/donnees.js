/*
  ÉPISODE 7b — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  L'épisode 7b, « L'hydrogène lourd ». Décisions de Jérôme (20 novembre 2026) : l'épisode 7
  est coupé en deux ; la liaison qui casse est une VRAIE SCÈNE (le doigt étire, le téléphone
  vibre, la courbe plafonne) ; la carte « prouver » de la porte (16 et pas 8) est gardée,
  avec la mention « d'après les tables ».
  Scénario : EPISODES-6-7.md, partie « ÉPISODE 7 », étapes 8 à 11 et scène 6.

  Les trois nombres du défi, du plus simple au plus fin : 4,90 µm (le chlore est un mur) ;
  4,83 µm (masse réduite, niveau « prouver ») ; 4,78 µm (mesure). Le dernier pour-cent : la
  liaison qui mollit quand on l'étire (scène de la liaison qui casse).
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee } from "../../lib/valeurs.js";
import { LAMBDA_HCL, LAMBDA_DCL, MASSE_H_U, MASSE_D_U } from "../../lib/liaison.js";

export const ENERGIE_DE_LIAISON = 431;          // kJ/mol, H–Cl (valeur de table)
export const NOMBRE_D_AVOGADRO = 6.02214e23;    // par mole
export const ETIREMENT_MAX_PM = 300;            // pm : le bout de la course du doigt
// pm : la liaison lâche. Là, le doigt a fourni 98 % de l'énergie de liaison, et l'effort est
// retombé à moins de 5 % de son plafond (relecture du 20/11 : à 115 pm, il n'en avait
// fourni que les trois quarts).
export const ETIREMENT_DE_RUPTURE_PM = 240;

// ---- Les valeurs ------------------------------------------------------------------------
export function creerLambdaH() {
  return creerValeurLue({
    symbole: "\\lambda_H", nom: "longueur d'onde absorbée par H–Cl", nombre: LAMBDA_HCL, unite: "µm", decimales: 3,
    detail: "Lue au fond du creux, dans l'épisode 7a."
  });
}

export function creerLambdaD() {
  return creerValeurLue({
    symbole: "\\lambda_D", nom: "longueur d'onde absorbée par D–Cl", nombre: LAMBDA_DCL, unite: "µm", decimales: 3,
    detail: "Lue au fond du creux du spectre de D–Cl. La mesure est faite pour toi."
  });
}

export function creerMasseH() {
  return creerValeurAdmise({ symbole: "m_H", nom: "masse de l'hydrogène", nombre: MASSE_H_U, unite: "u", decimales: 3, detail: "Une valeur de table, en unités de masse atomique." });
}
export function creerMasseD() {
  return creerValeurAdmise({ symbole: "m_D", nom: "masse du deutérium", nombre: MASSE_D_U, unite: "u", decimales: 3, detail: "Une valeur de table : deux fois l'hydrogène, à un millième près." });
}

export function creerPrevision(nombre, lambdaH, mH, mD) {
  return creerValeurCalculee({
    symbole: "\\lambda_D", nom: "longueur d'onde prévue pour D–Cl (le chlore est un mur)", nombre: nombre, unite: "µm", decimales: 2,
    detail: "La période est √(m_D / m_H) fois plus longue, la longueur d'onde aussi. Calculé par Giac.",
    operation: "\\lambda_D = \\lambda_H \\times \\sqrt{\\dfrac{m_D}{m_H}}", parents: [lambdaH, mH, mD]
  });
}

// ---- Les questions ------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "meme", texte: "Au même endroit" },
  { id: "loin", texte: "Plus loin, vers les grandes longueurs d'onde" },
  { id: "pres", texte: "Plus près, vers les petites" }
];
export const COMMENTAIRES_DU_PARI = {
  meme: "Au même endroit, la raie dirait que la masse ne compte pas. C'était vrai pour le pendule ; pour un ressort, non : une masse plus lourde vibre plus lentement.",
  loin: "Oui : plus lourd, plus lent ; une poussée plus lente, c'est une longueur d'onde plus grande.",
  pres: "Plus près voudrait dire un rythme plus rapide. Un atome plus lourd, sur le même ressort, vibre plus lentement."
};

export const REPONSES_DU_RAPPORT = [
  { id: "racine", texte: "√2, environ 1,41" },
  { id: "deux", texte: "2" }
];
export const COMMENTAIRES_DU_RAPPORT = {
  racine: "Oui : la masse est sous la racine. k, le même pour les deux, disparaît du rapport.",
  deux: "Avec deux fois plus de temps, la raie serait à 6,9 µm. La masse est sous la racine : regarde la formule."
};

export const REPONSES_DE_LA_PORTE = [
  { id: "oui", texte: "Oui" },
  { id: "non", texte: "Non" }
];

// ---- Ce que l'épisode admet -------------------------------------------------------------
export const ADMIS_DU_DEFI = [
  "Le deutérium ne change pas la liaison : seule la masse change. C'est ce que disent les tables (516 N/m pour H–Cl comme pour D–Cl).",
  "Les masses des atomes sont des valeurs de table.",
  "La raie de D–Cl est lue pour toi, sur un spectre mesuré."
];

export const ADMIS_DE_LA_CASSE = [
  "L'énergie de liaison est une valeur de table.",
  "La courbe de la liaison est un modèle, elle aussi (celui de Morse, 1929) : plus juste que le ressort, pas exacte.",
  "Le plafond du modèle (4,6 électronvolts, soit 446 kJ/mol) est un peu plus haut que les 431 kJ/mol des tables : même au repos, une liaison garde un peu d'énergie de vibration. C'est une porte fermée, celle de la physique quantique.",
  "Une mesure faite en 1999 sur une autre liaison, silicium–carbone, donne une rupture vers 2 nanonewtons : le même ordre de grandeur que le plafond de ce modèle."
];
