// client/js/stockage.js — où va la progression.
//
// Rôle : la page est servie par le serveur, qui garde un fichier JSON par
// compte. Mais un téléphone perd le réseau : on écrit donc TOUJOURS d'abord
// dans le localStorage du navigateur, puis on envoie au serveur ; si l'envoi
// échoue, on note qu'il est en attente et on réessaie plus tard (au prochain
// enregistrement, ou quand le navigateur signale le retour du réseau).
//
// `fetch` et `localStorage` sont injectables : les tests tournent en Node,
// sans navigateur, avec des versions factices.

import { creerProgression } from './adaptatif.js';

/** La clé du localStorage où dort la progression. */
export const CLE_LOCALE = 'algebre.progression';
/** La clé posée quand un envoi au serveur a échoué et doit être retenté. */
export const CLE_ATTENTE = 'algebre.envoiEnAttente';

/** Vrai si l'objet ressemble à une progression qu'on sait lire. */
function estProgression(p) {
  return !!p && typeof p === 'object' && p.version === 1 && Array.isArray(p.historique) && typeof p.competences === 'object';
}

/**
 * Crée le stockage.
 * Reçoit : { fetch, localStorage } (par défaut ceux du navigateur).
 * Renvoie : { charger, enregistrer, renvoyerSiAttente, exporter, importer }.
 */
export function creerStockage({ fetch = globalThis.fetch, localStorage = globalThis.localStorage } = {}) {
  // Chaque accès au localStorage est protégé : il peut lever une erreur en
  // navigation privée ou quand le quota est dépassé. On préfère continuer sans.
  function lireLocal() {
    try {
      const texte = localStorage.getItem(CLE_LOCALE);
      const p = texte ? JSON.parse(texte) : null;
      return estProgression(p) ? p : null;
    } catch {
      return null;
    }
  }

  function ecrireLocal(p) {
    try { localStorage.setItem(CLE_LOCALE, JSON.stringify(p)); } catch { /* tant pis */ }
  }

  async function lireServeur() {
    try {
      const reponse = await fetch('/api/progression');
      if (!reponse.ok) return null;
      const p = await reponse.json();
      return estProgression(p) ? p : null;
    } catch {
      return null;
    }
  }

  /** Envoie au serveur ; renvoie vrai si accepté, sinon pose l'attente et renvoie faux. */
  async function envoyer(p) {
    try {
      const reponse = await fetch('/api/progression', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p),
      });
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
      try { localStorage.removeItem(CLE_ATTENTE); } catch { /* tant pis */ }
      return true;
    } catch {
      try { localStorage.setItem(CLE_ATTENTE, '1'); } catch { /* tant pis */ }
      return false;
    }
  }

  /**
   * Charge la progression : la plus récente du local et du serveur (par
   * `modifieLe`), une neuve si rien n'existe. Si le local est plus récent,
   * c'est qu'un envoi a été manqué : on le pousse au passage.
   */
  async function charger() {
    const local = lireLocal();
    const serveur = await lireServeur();
    if (!local && !serveur) return creerProgression();
    if (!serveur) return local;
    if (!local) return serveur;
    if ((local.modifieLe ?? '') > (serveur.modifieLe ?? '')) {
      await envoyer(local);
      return local;
    }
    return serveur;
  }

  /** Date, écrit en local, envoie. Renvoie vrai si le serveur a accepté. */
  async function enregistrer(p) {
    p.modifieLe = new Date().toISOString();
    ecrireLocal(p);
    return envoyer(p);
  }

  /** À appeler au retour du réseau : renvoie le local si un envoi attend. */
  async function renvoyerSiAttente() {
    let enAttente = false;
    try { enAttente = localStorage.getItem(CLE_ATTENTE) === '1'; } catch { /* tant pis */ }
    const local = lireLocal();
    if (!enAttente || !local) return true;
    return envoyer(local);
  }

  function exporter(p) {
    return JSON.stringify(p, null, 2);
  }

  function importer(texte) {
    const p = JSON.parse(texte);
    if (!estProgression(p)) throw new Error('Ce fichier n’est pas une progression lisible.');
    return p;
  }

  return { charger, enregistrer, renvoyerSiAttente, exporter, importer };
}
