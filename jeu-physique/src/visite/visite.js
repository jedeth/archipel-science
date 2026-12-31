/*
  LA MÉCANIQUE D'UNE VISITE
  =========================
  Tranche T3 de la visite guidée (30/12/2026).

  Le bandeau (Visite.svelte) dessine ; ici on décide. Tout est pur : une visite est une valeur, et
  avancer d'un arrêt rend une NOUVELLE visite plutôt que de modifier l'ancienne. C'est ce qui
  permet d'éprouver la mécanique sans navigateur, et de laisser au banc Playwright les seules
  questions qu'un essai ne peut pas poser (le bandeau recouvre-t-il ce qu'il fait regarder ?).

  CE QUI DISTINGUE CETTE VISITE DU CONFÉRENCIER, et qui explique la moitié de ce fichier : le
  conférencier se pose PAR-DESSUS le jeu et montre des copies ; la visite CONDUIT le jeu et montre
  le vrai écran. Jérôme peut donc taper une réponse en pleine visite, devant son visiteur — et les
  flèches du clavier doivent alors appartenir à la case de saisie, pas à la visite.
*/

/**
 * Commence une visite.
 * Reçoit : ses arrêts (voir commun/visites.js).
 * Renvoie : { arrets, rang: 0 }, ou NULL s'il n'y a aucun arrêt. La porte « nouveautés »
 *           n'apparaît pas quand le filtre ne donne rien ; si malgré tout une visite vide
 *           arrivait ici, elle ne doit pas faire tomber le jeu.
 */
export function laVisiteCommence(arrets) {
  if (!Array.isArray(arrets) || arrets.length === 0) return null;
  return { arrets, rang: 0 };
}

/** L'arrêt où l'on est, ou null si la visite n'existe pas. */
export function arretCourant(visite) {
  return visite === null ? null : visite.arrets[visite.rang];
}

/** L'arrêt suivant — et le dernier reste le dernier : on ne sort jamais par les bords. */
export function auSuivant(visite) {
  if (visite === null) return null;
  return { ...visite, rang: Math.min(visite.rang + 1, visite.arrets.length - 1) };
}

/** L'arrêt précédent, et le premier reste le premier. */
export function auPrecedent(visite) {
  if (visite === null) return null;
  return { ...visite, rang: Math.max(visite.rang - 1, 0) };
}

/** « 3 / 8 » — ce que le bandeau écrit. Rien du tout sans visite. */
export function leNumero(visite) {
  return visite === null ? "" : `${visite.rang + 1} / ${visite.arrets.length}`;
}

/** Est-on au dernier arrêt ? C'est lui qui change « Suivant ▸ » en « Terminer ». */
export function cEstLeDernier(visite) {
  return visite === null || visite.rang === visite.arrets.length - 1;
}

/** Les balises où l'on écrit : les flèches y appartiennent au texte, jamais à la visite. */
const ON_Y_ECRIT = new Set(["TEXTAREA", "SELECT", "MATH-FIELD"]);

/** Les sortes de case où une flèche ne déplace aucun curseur : elles laissent passer. */
const CASES_A_COCHER = new Set(["checkbox", "radio"]);

/**
 * Les flèches du clavier ont-elles le droit de changer d'arrêt ?
 * Reçoit : l'élément qui a le curseur (document.activeElement), ou null.
 * Renvoie : faux dès que l'on écrit quelque part — une case de texte, une zone de texte, une
 *           liste déroulante, un champ mathématique (MathLive, qui lit lui-même les flèches), ou
 *           n'importe quel élément rendu modifiable. Vrai partout ailleurs.
 * Une case à cocher n'est PAS une case où l'on écrit : elle ne consomme pas les flèches, et la
 * visite peut avancer.
 */
export function lesFlechesAgissent(ouEstLeCurseur) {
  if (ouEstLeCurseur === null || ouEstLeCurseur === undefined) return true;
  if (ouEstLeCurseur.isContentEditable === true) return false;
  const balise = String(ouEstLeCurseur.tagName ?? "").toUpperCase();
  if (balise === "INPUT") return CASES_A_COCHER.has(ouEstLeCurseur.type);
  return !ON_Y_ECRIT.has(balise);
}
