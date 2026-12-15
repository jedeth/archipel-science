// commun/appareil.js — ce que l'appareil retient de ses comptes, lu de la même façon par le jeu
// et par la page des exercices.
//
// Route A, tranche H3 (15/12/2026). Conception :
// olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.7 et § 5.8.
//
// Sans réseau, ni le jeu ni la page des exercices ne peuvent demander au serveur qui joue, ni sa
// classe. Ils lisent alors ce que l'appareil a retenu :
//   · LE PROPRIÉTAIRE : l'enfant à qui l'appareil est rattaché (« Oui, c'est le mien », dans le
//     jeu). Le jeu l'écrit (jeu-physique/src/lib/journal.js, CLE_DU_JOUEUR ; un essai du jeu les
//     tient ensemble) ; la séance et la page des exercices le lisent ;
//   · LA CLASSE de chaque compte, écrite dès que le serveur l'a dite. Sans elle, hors ligne, la
//     page des exercices montrerait la chute libre à un élève de 4e, et le jeu « Ma séance ».
//
// Chaque accès au carnet (localStorage) est protégé : il peut refuser (navigation privée, quota).

/** La clé où le jeu écrit le propriétaire de l'appareil. */
export const CLE_DU_PROPRIETAIRE = 'jeu-physique:joueur:v1';

// La forme d'un identifiant de compte (olympiade/outils/compte.js).
const FORME_D_UN_COMPTE = /^[a-z0-9_-]{1,32}$/;
/** Ce texte a-t-il la forme d'un identifiant de compte ? (Pour ce qu'on relit du carnet.) */
export function aLaFormeDUnCompte(texte) {
  return typeof texte === 'string' && FORME_D_UN_COMPTE.test(texte);
}
// Une classe : un nom court (« 2nde », « CM2 »).
const FORME_D_UNE_CLASSE = /^[A-Za-z0-9]{1,12}$/;

/**
 * L'enfant à qui l'appareil est rattaché.
 * Reçoit : le carnet. Renvoie : son identifiant, ou null (pas rattaché, abîmé, carnet refusé).
 */
export function proprietaireDeLAppareil(carnet) {
  try {
    const lu = carnet?.getItem(CLE_DU_PROPRIETAIRE);
    return typeof lu === 'string' && FORME_D_UN_COMPTE.test(lu) ? lu : null;
  } catch {
    return null;
  }
}

/** La clé où l'appareil retient la classe d'un compte. */
export function cleDeLaClasse(compte) {
  return `algebre.classe.${compte}`;
}

/**
 * Retient la classe d'un compte, telle que le serveur vient de la dire.
 * Reçoit : le carnet, le compte, sa classe (« 2nde »), ou null s'il n'en a pas (on efface).
 * Ne renvoie rien ; ne lève jamais d'erreur.
 */
export function retenirLaClasse(carnet, compte, classe) {
  if (typeof compte !== 'string' || !FORME_D_UN_COMPTE.test(compte)) return;
  try {
    if (classe === null || classe === undefined) carnet?.removeItem(cleDeLaClasse(compte));
    else if (typeof classe === 'string' && FORME_D_UNE_CLASSE.test(classe)) carnet?.setItem(cleDeLaClasse(compte), classe);
  } catch {
    // Un carnet plein ou refusé : hors ligne, on ne saura pas la classe, comme avant.
  }
}

/**
 * La classe retenue d'un compte.
 * Reçoit : le carnet, le compte (ou null). Renvoie : la classe, ou null.
 */
export function classeRetenue(carnet, compte) {
  if (typeof compte !== 'string') return null;
  try {
    const lue = carnet?.getItem(cleDeLaClasse(compte));
    return typeof lue === 'string' && FORME_D_UNE_CLASSE.test(lue) ? lue : null;
  } catch {
    return null;
  }
}
