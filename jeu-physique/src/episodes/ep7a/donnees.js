/*
  ÉPISODE 7a — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  L'épisode 7a, « La liaison-ressort ». Décision de Jérôme (20 novembre 2026) : l'épisode 7
  du scénario est coupé en deux, 7a (la raie, le rythme, le mur de chlore, la raideur) et 7b
  (l'hydrogène lourd, la liaison qui casse, la porte vers la chimie de l'eau).
  Scénario : EPISODES-6-7.md, partie « ÉPISODE 7 ».

  Recommandations du scénario appliquées : longueurs d'onde en µm, le nombre d'onde des
  chimistes en pastille (D11) ; la résonance admise par la balançoire (D12) ; une ligne sur
  les quanta dans « ce qu'on admet » (D13) ; le chlore pris pour un mur au niveau « voir », la
  masse réduite au niveau « prouver » (D14) ; 495 N/m affiché, « environ 500 » à la trouvaille
  (D17).
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee } from "../../lib/valeurs.js";
import { LAMBDA_HCL, VITESSE_DE_LA_LUMIERE, MASSE_H_KG } from "../../lib/liaison.js";

export const MOLETTE_MIN = 2;          // µm
export const MOLETTE_MAX = 6;          // µm
export const MOLETTE_PAS = 0.005;      // µm
export const MOLETTE_DEPART = 2.3;     // µm
export const TOLERANCE = 0.06;         // µm : assez près du creux pour que la lecture se pose

// ---- Les valeurs ------------------------------------------------------------------------
export function creerLongueurDOnde() {
  return creerValeurLue({
    symbole: "\\lambda", nom: "longueur d'onde absorbée par H–Cl", nombre: LAMBDA_HCL, unite: "µm", decimales: 3,
    detail: "Lue sur l'échelle du spectromètre, au fond du creux. Le spectromètre trie la lumière avec un prisme ou un réseau : c'est une lecture, comme celle d'un chronomètre."
  });
}

export function creerVitesseDeLaLumiere() {
  return creerValeurAdmise({
    symbole: "c", nom: "vitesse de la lumière", nombre: VITESSE_DE_LA_LUMIERE, unite: "m/s", decimales: 3, scientifique: true,
    detail: "Une valeur de table : près de 300 000 km par seconde. Nous ne l'avons pas mesurée."
  });
}

export function creerFrequence(nombre, lambda) {
  return creerValeurCalculee({
    symbole: "f", nom: "fréquence : poussées par seconde", nombre: nombre, unite: "Hz", decimales: 2, scientifique: true,
    detail: "La lumière avance de c en une seconde, et fait une poussée par longueur d'onde : f = c / λ. Calculé par Giac.",
    operation: "f = \\dfrac{c}{\\lambda}", parents: [creerVitesseDeLaLumiere(), lambda]
  });
}

export function creerPeriode(nombre, f) {
  return creerValeurCalculee({
    symbole: "T", nom: "durée d'un aller-retour de la liaison", nombre: nombre, unite: "s", decimales: 3, scientifique: true,
    detail: "f allers-retours en une seconde : chacun dure 1 / f. Soit environ 11,6 femtosecondes (millionièmes de milliardième de seconde). Calculé par Giac.",
    operation: "T = \\dfrac{1}{f}", parents: [f]
  });
}

export function creerMasseH() {
  return creerValeurAdmise({
    symbole: "m", nom: "masse de l'atome d'hydrogène", nombre: MASSE_H_KG, unite: "kg", decimales: 3, scientifique: true,
    detail: "Une valeur de table. Nous ne l'avons pas pesée : il faudrait une balance d'un autre genre."
  });
}

export function creerRaideur(nombre, m, T) {
  return creerValeurCalculee({
    symbole: "k", nom: "raideur de la liaison H–Cl (le chlore pris pour un mur)", nombre: nombre, unite: "N/m", decimales: 0,
    detail: "Ta formule, k = 4π² m / T², avec la masse de l'hydrogène et la durée d'un aller-retour. Calculé par Giac.",
    operation: "k = \\dfrac{4\\pi^{2}\\,m}{T^{2}}", parents: [m, T]
  });
}

// ---- Les questions ------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "rien", texte: "Rien, elle la laisse passer" },
  { id: "renvoie", texte: "Elle la renvoie, comme un miroir" },
  { id: "vibrer", texte: "Elle s'en sert pour vibrer" }
];

export const RELECTURE_DU_PARI = {
  rien: "Tu avais parié qu'elle la laisse passer. Mais la lumière de 3,465 µm n'arrive presque pas au détecteur : elle a été prise.",
  renvoie: "Tu avais parié qu'elle la renvoie. Renvoyée, elle repartirait vers la lampe ; ici, la molécule vibre de plus en plus fort : la lumière est devenue de la vibration.",
  vibrer: "C'était ton pari : la molécule prend la lumière qui la pousse à son rythme, et vibre de plus en plus fort."
};

export const DUREES = [
  { id: "inverse", texte: "T = 1 / f", bonne: true },
  { id: "egal", texte: "T = f", bonne: false,
    commentaire: "Tu as pris un nombre de poussées par seconde pour une durée : Giac refuserait, des hertz ne sont pas des secondes. Et pense au nombre : 86 mille milliards d'allers-retours tiennent dans une seule seconde, chacun doit être minuscule." }
];

export const REPONSES_DES_FORCES = [
  { id: "h", texte: "La flèche sur l'hydrogène" },
  { id: "cl", texte: "La flèche sur le chlore" },
  { id: "egales", texte: "Elles sont égales" }
];
export const COMMENTAIRES_DES_FORCES = {
  h: "Si la flèche sur l'hydrogène était plus grande, la molécule partirait toute seule de son côté. Le même ressort tire les deux bouts, aussi fort.",
  cl: "Si la flèche sur le chlore était plus grande, la molécule partirait toute seule de son côté. Le même ressort tire les deux bouts, aussi fort.",
  egales: "Oui : le même ressort tire ses deux bouts, aussi fort l'un que l'autre. C'est le principe des actions réciproques (programme de seconde)."
};

export const REPONSES_DU_DEFI = [
  { id: "jour", texte: "Environ un jour" },
  { id: "siecle", texte: "Environ un siècle" },
  { id: "millions", texte: "Plus de deux millions d'années" }
];

export const REPONSES_DE_LA_PORTE = [
  { id: "meme", texte: "Au même endroit" },
  { id: "loin", texte: "Plus loin, vers les grandes longueurs d'onde" },
  { id: "pres", texte: "Plus près, vers les petites" }
];

// ---- Ce que l'épisode admet -------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Ici, la molécule ne tourne pas sur elle-même. En vrai, elle tourne aussi, et la raie se découpe en dizaines de petites raies.",
  "Un atome n'est pas une boule, une liaison n'est pas un ressort : c'est un modèle. L'épisode 7b montre où il cesse de marcher.",
  "La lumière pousse la molécule comme une main pousse une balançoire. Elle le peut parce que le chlore attire un peu les électrons de la liaison : quand la molécule vibre, des charges un peu séparées bougent. Dans une molécule de deux atomes identiques, comme l'azote de l'air, la vibration ne fait bouger aucune charge séparée : la lumière ne la pousse pas.",
  "En vrai, la vibration d'une molécule ne peut prendre que certaines énergies, par paliers. C'est une porte fermée : la physique quantique (Planck en 1900, puis les années 1920)."
];

export const ADMIS_DU_RYTHME = [
  "Pourquoi la molécule vibre fort seulement à son rythme, on l'admet : c'est la balançoire poussée au bon moment (la résonance, une porte fermée).",
  "La vitesse de la lumière est une valeur de table."
];

export const ADMIS_DE_LA_FORMULE = [
  "La masse de l'atome d'hydrogène est une valeur de table : nous ne l'avons pas pesée.",
  "On prend le chlore pour un mur (au niveau « prouver », on tient compte de ce qu'il bouge un peu).",
  "La formule T = 2π √(m / k) de l'épisode 3b vaut pour la liaison comme pour le ressort : c'est tout le pari du modèle."
];
