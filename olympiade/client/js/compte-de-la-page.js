// client/js/compte-de-la-page.js — la page montre-t-elle encore le compte connecté ?
//
// Rôle : sur un appareil partagé, l'écran d'un enfant peut rester affiché alors
// que la session est passée à un autre. Deux chemins y mènent, trouvés par la
// relecture de la tâche 12 (tranche 18, livraison 2) :
//   · deux onglets : l'appli de Côme reste ouverte dans le premier, Saul se
//     connecte dans le second. Le navigateur n'a qu'une session par site : le
//     premier onglet montre Côme, mais ce qu'il envoie arrive chez Saul ;
//   · « page précédente » : Côme se déconnecte, Saul se connecte, puis quelqu'un
//     revient en arrière. Le navigateur ressort l'écran de Côme de sa réserve
//     (le « bfcache ») tel qu'il était, sans rien redemander au serveur.
// Dans les deux cas, le premier enregistrement de cette page écrivait dans le
// compte de Saul : ses étapes dorées, ou toute sa progression si Saul n'en
// avait pas encore.
//
// Deux garde-fous, qui se complètent :
//   1. la page ANNONCE son compte à chaque enregistrement (l'en-tête ci-dessous,
//      posé par stockage.js) et le serveur refuse si la session est celle d'un
//      autre. C'est le verrou : il tient même si la page n'a rien remarqué ;
//   2. la page POSE LA QUESTION au serveur chaque fois qu'on revient sur elle
//      (onglet de nouveau visible, page ressortie de la réserve) et se recharge
//      si le compte a changé. C'est le confort : l'enfant ne joue pas dix
//      minutes sur l'écran d'un autre avant d'apprendre que rien n'est gardé.
//
// Ce module ne touche ni à l'écran ni au stockage : il reçoit `fetch`, la page
// et les gestes à faire, pour que les tests le fassent tourner en Node.

import { proprietaireDeLAppareil, aLaFormeDUnCompte } from '../../../commun/appareil.js';

/** Le nom de l'en-tête où la page dit pour quel compte elle enregistre. Le serveur lit le même. */
export const ENTETE_DU_COMPTE = 'X-Progression-Compte';

/**
 * Le nom que porte la page quand elle ne sait pas qui est connecté : ouverte
 * sans réseau, sur un appareil où personne ne s'est encore connecté. Une page
 * dans cet état n'annonce rien et ne compare rien : elle n'a rien à comparer.
 */
export const COMPTE_INCONNU = 'inconnu';

/**
 * Demande au serveur qui est connecté, et le compare au compte de la page.
 * Reçoit : { fetch (celui du navigateur par défaut),
 *            identifiant : le compte que la page affiche,
 *            surDeconnexion : appelée s'il n'y a plus de session,
 *            surAutreCompte : appelée si la session est celle d'un autre }.
 * Renvoie : une promesse de 'meme', 'autre', 'deconnecte' ou 'inconnu'.
 *           'inconnu' = on ne sait pas (hors ligne, serveur en panne, réponse
 *           illisible, page sans compte connu) : aucun geste n'est appelé, on
 *           reste sur la page, comme avant.
 */
export async function verifierLeCompte({ fetch = globalThis.fetch, identifiant, surDeconnexion = () => {}, surAutreCompte = () => {} }) {
  let reponse;
  try {
    reponse = await fetch('/api/compte');
  } catch {
    return 'inconnu'; // hors ligne : on continue en local
  }
  if (reponse.status === 401) {
    surDeconnexion();
    return 'deconnecte';
  }
  if (!reponse.ok) return 'inconnu';
  let connecte;
  try {
    connecte = (await reponse.json())?.identifiant;
  } catch {
    return 'inconnu';
  }
  if (typeof connecte !== 'string' || typeof identifiant !== 'string' || identifiant === COMPTE_INCONNU) return 'inconnu';
  if (connecte === identifiant) return 'meme';
  surAutreCompte();
  return 'autre';
}

/**
 * Branche la vérification sur les deux moments où l'on revient sur une page :
 *   · l'onglet redevient visible (téléphone déverrouillé, retour d'un autre onglet) ;
 *   · la page ressort de la réserve du navigateur (« page précédente »). Le
 *     navigateur le dit par l'événement `pageshow` avec `persisted` à vrai. Au
 *     premier affichage, `persisted` est faux : la page vient de lire son compte.
 * Reçoit : { document, fenetre (ceux du navigateur par défaut), fetch,
 *            identifiant : une FONCTION qui rend le compte de la page (il n'est
 *                          connu qu'une fois la page démarrée),
 *            surDeconnexion, surAutreCompte : voir verifierLeCompte }.
 * Renvoie : rien.
 */
export function surveillerLeCompte({ document = globalThis.document, fenetre = globalThis.window, fetch = globalThis.fetch, identifiant, surDeconnexion, surAutreCompte }) {
  const verifier = () => verifierLeCompte({ fetch, identifiant: identifiant(), surDeconnexion, surAutreCompte });
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'visible' ? verifier() : undefined));
  fenetre.addEventListener('pageshow', (evenement) => (evenement.persisted ? verifier() : undefined));
}

/** La clé où la page retient le dernier compte vu sur cet appareil. */
export const CLE_DU_DERNIER_COMPTE = 'algebre.dernierCompte';

/**
 * Le compte de la page quand le serveur ne répond pas (route A, tranche H3 ; conception § 5.8).
 * Sur un appareil rattaché à un enfant, c'est lui : la règle du journal du jeu. Le dernier compte
 * vu pouvait être un frère, une sœur ou le parent, qui avait emprunté l'appareil (relecture de H1).
 * Sinon, le dernier compte vu, comme avant.
 * Reçoit : le carnet (localStorage). Renvoie : l'identifiant, ou null.
 */
export function compteHorsLigne(carnet = globalThis.localStorage) {
  const proprietaire = proprietaireDeLAppareil(carnet);
  if (proprietaire !== null) return proprietaire;
  try {
    // Une valeur abîmée deviendrait l'identifiant et l'en-tête de la page : on ne la prend pas.
    const lu = carnet?.getItem(CLE_DU_DERNIER_COMPTE);
    return aLaFormeDUnCompte(lu) ? lu : null;
  } catch {
    return null;
  }
}
