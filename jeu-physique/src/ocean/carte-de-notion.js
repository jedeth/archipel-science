/*
  LA CARTE DE NOTION : LIRE UNE NOTION AVANT DE POUVOIR LA JOUER
  ==============================================================
  (26 décembre 2026, V3-ARCHITECTURE.md § 10, décision de Jérôme du 24/12.) Une carte de l'océan
  appartient à une ÉTAPE. Une carte de notion appartient à une NOTION qui n'a pas encore d'étape :
  elle n'a donc ni étape, ni numéro, et on ne lui en invente pas. Ses textes sont dans
  cartes-de-notion.js, un fichier fabriqué.

  UNE BRIQUE A TROIS ÉTATS POUR L'ENFANT :
    la silhouette           la notion n'a pas été lue : un contour, un nom, rien à lire ;
    la carte grise          sa carte de notion a été lue : elle se lit en entier, sans couleur ;
    la brique en couleurs   son étape a été jouée.
  etatDUneNotion, plus bas, est la seule règle qui les départage.

  QUI VOIT QUOI. Un enfant ne voit que les cartes que Jérôme a relues (« validee »). Le parent, et
  l'enfant à qui il a ouvert les étapes en préparation, voient aussi les autres, marquées « en
  relecture ». Le reste du jeu reçoit ce droit et les lectures dans un seul objet, « lecture » :
      { lues: ["produit-cartesien"], enRelecture: true }

  Des fonctions pures : ni écran, ni stockage. La partie vivante est dans album/lectures.svelte.js.
*/
import { CARTES_DE_NOTION } from "./cartes-de-notion.js";
import { cacherLesEtapesEnPreparation } from "../lib/hote.js";

/** Aucune lecture, aucun droit : ce que voit un écran qui ne connaît pas les cartes de notion. */
export const SANS_LECTURE = Object.freeze({ lues: Object.freeze([]), enRelecture: false });

/** Le titre d'une carte de notion, en signes, au plus (le brief du 24/12, § 2). */
export const TITRE_AU_PLUS = 32;

/**
 * Une carte de notion, sous la forme que Brique.svelte sait dessiner. Son île est celle qui
 * l'accueillera ; sa pastille n'est plus qu'un texte (la source reste dans le fichier fabriqué).
 */
export function enBrique(carte) {
  return { ...carte, ile: carte.ileProposee, moule: "brique", pastille: carte.pastille?.texte };
}

const PAR_NOTION = new Map(CARTES_DE_NOTION.map((carte) => [carte.notion, enBrique(carte)]));

/** Vrai si ce joueur a le droit de voir cette carte. Reçoit : la carte (ou undefined), la lecture. */
export function estVisible(carte, lecture = SANS_LECTURE) {
  return carte !== undefined && carte !== null && (carte.validee === true || lecture.enRelecture === true);
}

/** La carte d'une notion que ce joueur a le droit de voir, ou null. */
export function carteDeLaNotionALire(cle, lecture = SANS_LECTURE) {
  const carte = PAR_NOTION.get(cle);
  return estVisible(carte, lecture) ? carte : null;
}

/** Toutes les cartes de notion que ce joueur a le droit de voir, dans l'ordre des sources. */
export function cartesDeNotionVisibles(lecture = SANS_LECTURE) {
  return [...PAR_NOTION.values()].filter((carte) => estVisible(carte, lecture));
}

/**
 * L'état d'une notion pour le joueur.
 * Reçoit : carteDEtape   : la carte de son étape, ou null si elle n'en a pas ;
 *          carteDeNotion : sa carte de notion, si le joueur a le droit de la voir, ou null ;
 *          traversees    : les étapes traversées ; lues : les notions lues.
 * Renvoie : "gagnee" ou "a-gagner" (elle a une étape), "lue" ou "a-lire" (elle a une carte de
 *           notion), "talon" (rien encore).
 * L'ÉTAPE L'EMPORTE TOUJOURS : le jour où elle arrive, une notion lue devient « à gagner », puis
 * « gagnée ». Le fait « carte-lue » reste au journal et ne pèse plus.
 */
export function etatDUneNotion({ cle, carteDEtape = null, carteDeNotion = null, traversees = [], lues = [] }) {
  if (carteDEtape) return traversees.includes(carteDEtape.etape) ? "gagnee" : "a-gagner";
  if (carteDeNotion) return lues.includes(cle) ? "lue" : "a-lire";
  return "talon";
}

/**
 * Ce joueur voit-il les cartes en relecture ?
 * Reçoit : present : le jeu est-il ouvert par l'appli ? ; reglages : la lecture de l'hôte ;
 *          role : « parent », « eleve » ou null ; apercu : un parent regarde-t-il l'écran d'un enfant ?
 * EN APERÇU, le parent voit ce que voit l'enfant : son rôle ne compte pas, le réglage décide.
 */
export function voitLesCartesEnRelecture({ present, reglages, role = null, apercu = false }) {
  if (role === "parent" && !apercu) return true;
  return !cacherLesEtapesEnPreparation(present, reglages);
}

/**
 * Tout ce qui cloche dans une liste de cartes de notion : une phrase par défaut, ou une liste vide.
 * Reçoit : les cartes ; de quoi les juger : { notionExiste(cle), aUneCarteDEtape(cle),
 *          ileExiste(cle), formuleRefusee(latex) → le motif, ou null }.
 */
export function defautsDesCartesDeNotion(cartes, { notionExiste, aUneCarteDEtape, ileExiste, formuleRefusee }) {
  const defauts = [];
  const vues = new Set();
  for (const carte of cartes) {
    const dire = (quoi) => defauts.push(`${carte.notion} : ${quoi}`);
    if (!notionExiste(carte.notion)) dire("cette notion n'existe pas");
    if (vues.has(carte.notion)) dire("deux cartes pour la même notion");
    vues.add(carte.notion);
    if (aUneCarteDEtape(carte.notion)) dire("cette notion a déjà la carte d'une étape : retirer la carte de notion");
    if (!ileExiste(carte.ileProposee)) dire(`l'île « ${carte.ileProposee} » n'existe pas`);
    if ([...carte.titre].length > TITRE_AU_PLUS) dire(`un titre de plus de ${TITRE_AU_PLUS} signes`);
    if (typeof carte.validee !== "boolean") dire("« validee » doit valoir true ou false");
    for (const interdit of ["etape", "numero"]) if (interdit in carte) dire(`une carte de notion n'a pas de « ${interdit} »`);
    const motif = carte.formule === null ? null : formuleRefusee(carte.formule);
    if (motif) dire(`KaTeX refuse sa formule (${motif})`);
  }
  return defauts;
}
