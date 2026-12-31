/*
  LA NOTE QUE LA PAGE DU PARENT LAISSE AU JEU
  ===========================================
  Tranche T3 de la visite guidée (30/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md, § « Les deux coutures ».

  LE PROBLÈME. Le bouton de l'avis emmène dans le jeu, au premier arrêt de la visite des
  nouveautés. Mais cette visite est FABRIQUÉE à partir du repère de Jérôme, et le jeu ne connaît
  pas le repère : il importe commun/ au moment de l'assemblage, il n'appelle aucune route du
  parent, et il ne le pourra jamais pour un compte élève comme `test`.

  LE CHEMIN EST CELUI QUI EXISTE DÉJÀ. La page du parent dépose une note dans le carnet du
  navigateur ; le jeu la lit et L'EFFACE EN LA PRENANT. C'est exactement le mécanisme de
  « jeu-physique:hote:v1 » (jeu-physique/src/lib/hote.js), effacé par client/js/note-du-jeu.js à
  chaque connexion et déconnexion. La note de visite suit les mêmes règles et s'efface aux mêmes
  moments.

  ELLE NE PORTE QUE DES CLÉS DE NOUVEAUTÉS. Pas de progression, pas de prénom, rien du repère
  lui-même : « aucune visite, aucune note de visite, n'expose une donnée d'enfant » est un anti-but
  de la conception. La pose REFUSE donc tout ce qui n'est pas une liste de chaînes, plutôt que de
  faire confiance à l'appelant.

  CE FICHIER EST DANS commun/ parce que les deux bouts en ont besoin et qu'ils ne se parlent pas
  autrement : la page du parent (du JavaScript ordinaire, sans assembleur) pose, le jeu (Svelte)
  prend. Une clé écrite deux fois serait une clé qui finirait par différer.
*/

/** La clé du carnet du navigateur. Comme celle de l'hôte : un nom, et sa version. */
export const CLE_DE_LA_NOTE_DE_VISITE = 'jeu-physique:visite:v1';

/** Vrai si la valeur est une liste de clés, et rien d'autre : au moins une, toutes des chaînes. */
function cEstBienDesCles(valeur) {
  return Array.isArray(valeur) && valeur.length > 0
    && valeur.every((cle) => typeof cle === 'string' && cle !== '');
}

/**
 * Pose la note. Appelée par la page du parent, quand Jérôme lance la visite des nouveautés.
 * Reçoit : sac  : le carnet du navigateur (window.localStorage), ou n'importe quoi ;
 *          cles : les clés des nouveautés à visiter.
 * Renvoie : rien. Elle NE POSE RIEN si ce ne sont pas des clés, ou s'il n'y en a aucune — une
 *           note vide lancerait une visite sans arrêt. Un carnet qui refuse (navigation privée)
 *           ne fait pas tomber la page : sans note, le lien ouvre simplement le jeu.
 */
export function poserLaNote(sac, cles) {
  if (!cEstBienDesCles(cles)) return;
  try {
    sac.setItem(CLE_DE_LA_NOTE_DE_VISITE, JSON.stringify(cles));
  } catch {
    /* Sans carnet, pas de visite lancée depuis l'avis : le lien ouvre le jeu, et c'est tout. */
  }
}

/**
 * Prend la note — c'est-à-dire la lit ET l'efface.
 * Reçoit : le carnet du navigateur, ou n'importe quoi.
 * Renvoie : la liste des clés, ou NULL : pas de note, une note abîmée, ou un carnet qui refuse.
 * POURQUOI L'EFFACER EN LA PRENANT : sans cela, un rechargement relancerait la visite, et elle
 * se rattraperait à chaque ouverture du jeu. Une note se consomme une fois.
 * Une note abîmée est effacée elle aussi : elle ne doit pas rester coincée dans le carnet.
 */
export function prendreLaNote(sac) {
  let brut = null;
  try {
    brut = sac.getItem(CLE_DE_LA_NOTE_DE_VISITE);
  } catch {
    return null;
  }
  if (brut === null) return null;
  try {
    sac.removeItem(CLE_DE_LA_NOTE_DE_VISITE);
  } catch {
    /* Elle ne s'efface pas : tant pis, on rend quand même ce qu'on a lu. */
  }
  try {
    const lu = JSON.parse(brut);
    return cEstBienDesCles(lu) ? lu : null;
  } catch {
    return null;
  }
}
