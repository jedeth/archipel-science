// commun/sortie.js — avant une sortie, le serveur répond-il ?
//
// Route A, tranche H3 (15/12/2026). Conception :
// olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.9.
//
// Sans réseau, le jeu et la page des exercices s'ouvrent depuis la copie de l'appareil. Mais la
// connexion, la page du parent et l'aperçu ne sont pas dans la copie : un bouton qui y mène
// (« Me connecter », « Se déconnecter ») vérifie d'abord que le serveur répond, et sinon le dit,
// au lieu d'ouvrir une page d'erreur du navigateur (ou, pour « Se déconnecter », d'effacer la copie
// locale avant d'échouer).
//
// Lu par le jeu (jeu-physique/src/…) et par la page des exercices (olympiade/client/js/…).

/** Combien de temps on attend la réponse du serveur avant de dire « pas de réseau ». */
export const DELAI_DE_LA_SORTIE_MS = 2000;

/** Ce qu'on dit quand le serveur ne répond pas. */
export const PAS_DE_RESEAU = "Pas de réseau pour l'instant.";

/**
 * Le serveur répond-il ?
 * Reçoit : { chercher (fetch), delaiMs }.
 * Renvoie : une promesse de true si le serveur a répondu (même « personne n'est connecté », 401) ;
 *           false sans réseau, sans réponse à temps, ou sur une panne du relais (500 et plus : ce
 *           que rend le relais quand l'appli redémarre ; le service worker la tient aussi pour une
 *           absence de réseau).
 */
export async function leServeurRepond({ chercher = globalThis.fetch, delaiMs = DELAI_DE_LA_SORTIE_MS } = {}) {
  const arret = new AbortController();
  let minuteur;
  const trop = new Promise((resoudre) => {
    minuteur = setTimeout(() => {
      arret.abort();
      resoudre(null);
    }, delaiMs);
  });
  try {
    const reponse = await Promise.race([
      chercher('/api/compte', { cache: 'no-store', redirect: 'manual', signal: arret.signal }),
      trop,
    ]);
    return reponse !== null && typeof reponse.status === 'number' && reponse.status < 500;
  } catch {
    return false;
  } finally {
    clearTimeout(minuteur);
  }
}
