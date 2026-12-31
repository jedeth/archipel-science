/*
  LES DESSINS QUI SE JOUENT : OÙ TROUVER LE JEU D'UNE CARTE (31 décembre 2026)
  ============================================================================
  54 cartes de notion ont un dessin qui vit : 42 se jouent avec des boutons ou au doigt, 12 sont des
  figures qu'on tourne. jeux-de-notion.js (fabriqué, petit) dit quelle carte a quel jeu ; ici, dans
  quelle FAMILLE est chaque jeu. Une famille est un fichier à part, que le jeu ne charge que
  lorsqu'on ouvre en grand une carte qui en a besoin : rien de tout cela ne pèse sur les autres écrans.

      jeuDeLaNotion("triangle-du-feu")        → "feu", ou null si le dessin de cette carte ne se joue pas
      await chargerLeJeu("triangle-du-feu")   → le jeu (son moule est dit dans outils.js)
*/
import { JEUX_DE_NOTION } from "../jeux-de-notion.js";

/** Chaque famille, et les jeux qu'elle porte. */
export const FAMILLES = {
  metiers: ["auto-maintien", "tableau", "oeil", "feu"],
  maths: ["toile", "marche", "points", "rectangles", "racines", "matrice"],
  mouvement: ["train", "virage", "triphase", "champ-tournant", "aimant", "quatre-temps"],
  froid: ["isolant", "froid", "tube", "detente", "piston"],
  ondes: ["mach", "fibre", "cristal", "image", "porteuse", "poutre", "aile", "navire", "lueur"],
  chimie: ["lambda", "anode", "trempe", "rendement", "flotteur", "cheveu", "indicateur", "afm", "tampon", "noyaux", "molecules"],
  espace: ["maille"],
};

// Un import par famille, écrit en toutes lettres : c'est ainsi que l'assembleur en fait un fichier à part.
const CHARGER = {
  metiers: () => import("./famille-metiers.js"),
  maths: () => import("./famille-maths.js"),
  mouvement: () => import("./famille-mouvement.js"),
  froid: () => import("./famille-froid.js"),
  ondes: () => import("./famille-ondes.js"),
  chimie: () => import("./famille-chimie.js"),
  espace: () => import("./famille-espace.js"),
};

/** Le nom du jeu de cette carte, ou null. Reçoit : la clé de la notion (celle du dessin). */
export function jeuDeLaNotion(notion) {
  return JEUX_DE_NOTION[notion] ?? null;
}

/** La famille d'un jeu, ou null. */
export function familleDuJeu(nom) {
  return Object.keys(FAMILLES).find((famille) => FAMILLES[famille].includes(nom)) ?? null;
}

/**
 * Le jeu d'une carte, sa famille chargée. Renvoie null si la carte n'a pas de jeu.
 * Lève si la famille n'arrive pas (hors ligne sans copie) : à l'appelant de garder le dessin fixe.
 */
export async function chargerLeJeu(notion) {
  const nom = jeuDeLaNotion(notion), famille = nom === null ? null : familleDuJeu(nom);
  if (famille === null) return null;
  return (await CHARGER[famille]()).JEUX[nom] ?? null;
}
