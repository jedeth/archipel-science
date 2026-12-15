// test/compte-de-la-page.test.js — la page vérifie qu'elle montre bien le compte connecté.
//
// Né de la relecture de la tâche 12 (tranche 18, livraison 2). Sur un appareil
// partagé, l'écran d'un enfant peut rester affiché alors que la session est
// passée à un autre : un second onglet, ou la page ressortie de la réserve du
// navigateur avec « page précédente ». client/js/compte-de-la-page.js pose la
// question au serveur à chaque retour sur la page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ENTETE_DU_COMPTE, COMPTE_INCONNU, verifierLeCompte, surveillerLeCompte, compteHorsLigne, CLE_DU_DERNIER_COMPTE } from '../client/js/compte-de-la-page.js';

/** Un fetch factice pour /api/compte. `reponse` : { status, corps } ou une Error (hors ligne). */
function fauxFetch(reponse) {
  const appels = [];
  const fetch = async (url) => {
    appels.push(url);
    if (reponse instanceof Error) throw reponse;
    return { status: reponse.status, ok: reponse.status === 200, json: async () => reponse.corps };
  };
  fetch.appels = appels;
  return fetch;
}

/** Une cible d'événements en plus petit : addEventListener, et `emettre` pour les tests. */
function fausseCible(proprietes = {}) {
  const ecouteurs = {};
  return {
    ...proprietes,
    addEventListener: (nom, f) => { (ecouteurs[nom] ??= []).push(f); },
    emettre: (nom, evenement = {}) => Promise.all((ecouteurs[nom] ?? []).map((f) => f(evenement))),
  };
}

test('l’en-tête porte le nom que le serveur lit', () => {
  assert.equal(ENTETE_DU_COMPTE, 'X-Progression-Compte');
  assert.ok(fs.readFileSync(new URL('../serveur.js', import.meta.url), 'utf8').includes('ENTETE_DU_COMPTE'), 'le serveur importe la même constante');
});

test('le compte inconnu porte le nom que la page lui donne depuis toujours', () => {
  // interface.js et stockage.js : « inconnu » quand la page s'ouvre sans réseau sur un appareil
  // où personne ne s'est jamais connecté. Une page dans cet état n'annonce rien et ne compare rien.
  assert.equal(COMPTE_INCONNU, 'inconnu');
});

test('même compte : rien ne se passe', async () => {
  let sortie = 0;
  const fetch = fauxFetch({ status: 200, corps: { identifiant: 'come', role: 'eleve' } });
  const verdict = await verifierLeCompte({ fetch, identifiant: 'come', surDeconnexion: () => { sortie += 1; }, surAutreCompte: () => { sortie += 1; } });
  assert.equal(verdict, 'meme');
  assert.equal(sortie, 0);
  assert.deepEqual(fetch.appels, ['/api/compte']);
});

test('la session est celle d’un autre : la page est prévenue', async () => {
  let autre = 0;
  let deconnexion = 0;
  const verdict = await verifierLeCompte({ fetch: fauxFetch({ status: 200, corps: { identifiant: 'saul', role: 'eleve' } }), identifiant: 'come', surDeconnexion: () => { deconnexion += 1; }, surAutreCompte: () => { autre += 1; } });
  assert.equal(verdict, 'autre');
  assert.deepEqual([autre, deconnexion], [1, 0]);
});

test('plus de session : retour à la connexion', async () => {
  let autre = 0;
  let deconnexion = 0;
  const verdict = await verifierLeCompte({ fetch: fauxFetch({ status: 401, corps: { erreur: 'Non connecté.' } }), identifiant: 'come', surDeconnexion: () => { deconnexion += 1; }, surAutreCompte: () => { autre += 1; } });
  assert.equal(verdict, 'deconnecte');
  assert.deepEqual([autre, deconnexion], [0, 1]);
});

test('hors ligne, réponse illisible, serveur en panne, page sans compte connu : on ne sait pas, on reste', async () => {
  let sortie = 0;
  const gestes = { surDeconnexion: () => { sortie += 1; }, surAutreCompte: () => { sortie += 1; } };
  assert.equal(await verifierLeCompte({ fetch: fauxFetch(new TypeError('Failed to fetch')), identifiant: 'come', ...gestes }), 'inconnu');
  assert.equal(await verifierLeCompte({ fetch: fauxFetch({ status: 200, corps: {} }), identifiant: 'come', ...gestes }), 'inconnu');
  assert.equal(await verifierLeCompte({ fetch: fauxFetch({ status: 500, corps: { identifiant: 'saul' } }), identifiant: 'come', ...gestes }), 'inconnu');
  assert.equal(await verifierLeCompte({ fetch: fauxFetch({ status: 200, corps: { identifiant: 'saul' } }), identifiant: COMPTE_INCONNU, ...gestes }), 'inconnu');
  // Avant le démarrage, la page n'a pas encore de compte (null) : rien à comparer non plus.
  assert.equal(await verifierLeCompte({ fetch: fauxFetch({ status: 200, corps: { identifiant: 'saul' } }), identifiant: null, ...gestes }), 'inconnu');
  assert.equal(sortie, 0);
});

test('surveiller : la question est posée quand l’onglet redevient visible, pas quand il se cache', async () => {
  let autre = 0;
  const document = fausseCible({ visibilityState: 'hidden' });
  const fenetre = fausseCible();
  const fetch = fauxFetch({ status: 200, corps: { identifiant: 'saul' } });
  surveillerLeCompte({ document, fenetre, fetch, identifiant: () => 'come', surDeconnexion: () => {}, surAutreCompte: () => { autre += 1; } });
  await document.emettre('visibilitychange');
  assert.deepEqual([fetch.appels.length, autre], [0, 0]);
  document.visibilityState = 'visible';
  await document.emettre('visibilitychange');
  assert.deepEqual([fetch.appels.length, autre], [1, 1]);
});

test('surveiller : la question est posée quand la page ressort de la réserve du navigateur', async () => {
  let autre = 0;
  let deconnexion = 0;
  const document = fausseCible({ visibilityState: 'visible' });
  const fenetre = fausseCible();
  const reponse = { status: 200, corps: { identifiant: 'saul' } };
  const fetch = fauxFetch(reponse);
  surveillerLeCompte({ document, fenetre, fetch, identifiant: () => 'come', surDeconnexion: () => { deconnexion += 1; }, surAutreCompte: () => { autre += 1; } });
  await fenetre.emettre('pageshow', { persisted: false }); // premier affichage : demarrer() vient de lire le compte
  assert.equal(fetch.appels.length, 0);
  await fenetre.emettre('pageshow', { persisted: true });
  assert.deepEqual([autre, deconnexion], [1, 0]);
  reponse.status = 401; // « page précédente » après une simple déconnexion
  await fenetre.emettre('pageshow', { persisted: true });
  assert.deepEqual([autre, deconnexion], [1, 1]);
});

test('surveiller : l’identifiant est relu à chaque fois (il n’est connu qu’après le démarrage)', async () => {
  let autre = 0;
  let compte = COMPTE_INCONNU;
  const document = fausseCible({ visibilityState: 'visible' });
  surveillerLeCompte({ document, fenetre: fausseCible(), fetch: fauxFetch({ status: 200, corps: { identifiant: 'saul' } }), identifiant: () => compte, surDeconnexion: () => {}, surAutreCompte: () => { autre += 1; } });
  await document.emettre('visibilitychange');
  assert.equal(autre, 0);
  compte = 'come';
  await document.emettre('visibilitychange');
  assert.equal(autre, 1);
});

// ── Le branchement dans la page de l'élève ──────────────────────────────────
// interface.js n'a pas de banc d'essai en Node (il lui faut un navigateur) : on
// lit son texte, commentaires retirés pour qu'un appel mis en commentaire ne
// compte pas. Le vrai contrôle est le banc navigateur du registre d'exécution.

/** Le texte d'un fichier JS sans ses commentaires (assez pour ces fichiers : aucun « // » dans une chaîne). */
function sansCommentaires(texte) {
  return texte.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

test('la page de l’élève surveille son compte et prévient son stockage', () => {
  const code = sansCommentaires(fs.readFileSync(new URL('../client/js/interface.js', import.meta.url), 'utf8'));
  assert.match(code, /surveillerLeCompte\(\{[^}]*identifiant: \(\) => etat\.identifiant[^}]*surAutreCompte: [a-zA-Z]+[^}]*\}\)/, 'la surveillance reçoit le compte de la page et le geste à faire');
  assert.match(code, /creerStockage\(\{[^}]*surAutreCompte: [a-zA-Z]+[^}]*\}\)/, 'le stockage aussi');
  assert.doesNotMatch(code, /function surveillerSession/, 'l’ancienne surveillance, qui ne regardait que le 401, est remplacée');
});

// ── Route A, tranche H3 : le compte de la page, sans réseau ──────────────────
function carnet(donnees = {}) {
  return { getItem: (c) => (c in donnees ? donnees[c] : null), setItem: (c, v) => { donnees[c] = String(v); }, removeItem: (c) => { delete donnees[c]; } };
}

test('hors ligne, sur un appareil rattaché : le propriétaire, avant le dernier compte vu (un frère, une sœur, le parent)', () => {
  assert.equal(CLE_DU_DERNIER_COMPTE, 'algebre.dernierCompte');
  assert.equal(compteHorsLigne(carnet({ 'jeu-physique:joueur:v1': 'come', 'algebre.dernierCompte': 'jerome' })), 'come');
  assert.equal(compteHorsLigne(carnet({ 'jeu-physique:joueur:v1': 'come' })), 'come', 'aucun compte vu : le propriétaire (le nom « inconnu » n’est plus pris)');
});

test('hors ligne, sur un appareil non rattaché : le dernier compte vu, comme avant ; sinon null', () => {
  assert.equal(compteHorsLigne(carnet({ 'algebre.dernierCompte': 'saul' })), 'saul');
  assert.equal(compteHorsLigne(carnet()), null);
  assert.equal(compteHorsLigne({ getItem: () => { throw new Error('SecurityError'); } }), null);
});

test('hors ligne : un dernier compte abîmé n’est pas pris (relecture de H3)', () => {
  for (const abime of ['', '../admin', 'Saul Martin', 'x'.repeat(33), '<b>']) {
    assert.equal(compteHorsLigne(carnet({ 'algebre.dernierCompte': abime })), null, abime);
  }
});
