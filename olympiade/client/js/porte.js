// client/js/porte.js — la porte de l'appli : une adresse qui ouvre l'atelier d'un geste.
//
// Rôle : depuis la tranche 18, la carte du jeu de sciences a une île, « Les
// parenthèses », dont chaque étape est une compétence d'algèbre. Toucher une étape
// ouvre l'appli à cette adresse :
//
//     /?geste=IR_CARRE_PLUS&retour=/jeu-physique/%3Fretour%3D%2F
//
// `geste` dit quoi travailler ; `retour` dit où revenir quand on a fini. C'est la
// page qui ouvre qui dit où revenir : l'appli ne sait rien de la carte, elle sait
// seulement qu'on lui a laissé une adresse. Le jeu fait de même dans l'autre sens
// (son fichier src/lib/retour.js).
//
// Ce module ne fait que LIRE l'adresse, et il est pur : pas d'écran, pas de réseau.
// Il tient deux promesses, gardées par test/porte.test.js :
//   1. la porte n'ouvre que sur un geste du registre qui a de quoi faire travailler ;
//   2. l'adresse de retour ne sort jamais du site, ni même du dossier du jeu. Sans
//      cela, un lien piégé envoyé à un enfant (« /?geste=DIST&retour=https://… »)
//      afficherait dans l'appli un bouton « La carte » qui mène ailleurs.
//
// À lire après graphe.js. C'est interface.js qui s'en sert, au démarrage.

import { GESTES, gabaritsDuGeste } from './graphe.js';

/** Le dossier où le serveur sert le jeu de sciences : le seul endroit où la porte sait ramener. */
const DOSSIER_DU_JEU = '/jeu-physique/';

/**
 * Vrai si le code est un geste du registre que l'appli sait faire travailler
 * aujourd'hui (au moins un gabarit, nu ou habillé).
 * Reçoit : un code (n'importe quelle chaîne) et le registre.
 * Renvoie : un booléen. `Object.hasOwn` écarte « constructor » ou « __proto__ »,
 * qui existent sur tout objet sans être des gestes.
 */
function gesteJouable(code, registre) {
  if (!Object.hasOwn(registre, code)) return false;
  const { nus, habilles } = gabaritsDuGeste(code, registre);
  return nus.length + habilles.length > 0;
}

/**
 * Vrai si l'adresse de retour est un chemin du même site, dans le dossier du jeu.
 * Reçoit : une chaîne (ou null). Renvoie : un booléen.
 *
 * Trois vérifications, de la plus simple à la plus sûre :
 *   1. elle commence par « /jeu-physique/ » ;
 *   2. elle ne contient ni barre à l'envers, ni espace, ni caractère de contrôle :
 *      un navigateur lit « \ » comme « / » et retire tabulations et retours à la
 *      ligne, ce qui transformerait une adresse d'apparence sage en « //ailleurs » ;
 *   3. on la fait lire par le lecteur d'adresses du langage, posée sur un site
 *      d'essai : elle doit rester sur ce site, et son chemin, une fois les « .. »
 *      résolus, doit rester dans le dossier du jeu.
 */
function retourSur(adresse) {
  if (typeof adresse !== 'string' || !adresse.startsWith(DOSSIER_DU_JEU)) return false;
  if (/[\\\s\u0000-\u001f\u007f]/.test(adresse)) return false;
  const SITE_D_ESSAI = 'https://site.invalid';
  try {
    const lue = new URL(adresse, SITE_D_ESSAI);
    return lue.origin === SITE_D_ESSAI && lue.pathname.startsWith(DOSSIER_DU_JEU);
  } catch {
    return false; // illisible : on ne devine pas
  }
}

/**
 * Lit la porte dans la partie « ?… » de l'adresse de la page.
 * Reçoit : cette partie (`location.search`, avec ou sans « ? »), et le registre
 *          des gestes (par défaut celui de l'appli ; les tests en passent un autre).
 * Renvoie : { geste, retour } si l'adresse demande un geste que l'appli sait
 *           faire travailler ; `retour` vaut null s'il manque ou s'il sort du jeu
 *           (la porte s'ouvre quand même : on travaille, sans bouton pour revenir).
 *           Renvoie null s'il n'y a pas de porte : la page démarre comme d'habitude.
 */
export function lireLaPorte(recherche, registre = GESTES) {
  const parametres = new URLSearchParams(recherche ?? '');
  const geste = parametres.get('geste');
  if (!geste || !gesteJouable(geste, registre)) return null;
  const retour = parametres.get('retour');
  return { geste, retour: retourSur(retour) ? retour : null };
}
