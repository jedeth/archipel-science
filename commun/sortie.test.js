// Les sorties : avant de quitter le jeu ou la page des exercices pour une page qui demande le réseau
// (la connexion, la déconnexion), on vérifie que le serveur répond (route A, tranche H3, § 5.9).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leServeurRepond, statutDuServeur, PAS_DE_RESEAU, DELAI_DE_LA_SORTIE_MS } from './sortie.js';

const repondre = (status) => async () => ({ status, ok: status >= 200 && status < 300 });

test('une réponse du serveur, même « personne n’est connecté » (401), dit oui', async () => {
  for (const status of [200, 204, 401, 403, 404]) {
    assert.equal(await leServeurRepond({ chercher: repondre(status) }), true, String(status));
  }
});

test('une panne du relais (500 et plus), comme pour le service worker, dit non', async () => {
  for (const status of [500, 502, 503, 504]) {
    assert.equal(await leServeurRepond({ chercher: repondre(status) }), false, String(status));
  }
});

test('pas de réseau (le fetch échoue) dit non', async () => {
  assert.equal(await leServeurRepond({ chercher: async () => { throw new TypeError('Failed to fetch'); } }), false);
});

test('pas de réponse à temps dit non, sans attendre plus que le délai', async () => {
  const debut = Date.now();
  assert.equal(await leServeurRepond({ chercher: () => new Promise(() => {}), delaiMs: 30 }), false);
  assert.ok(Date.now() - debut < 1000);
});

test('la demande : /api/compte, sans cache ni redirection suivie, et le délai par défaut est de 2 secondes', async () => {
  const vues = [];
  await leServeurRepond({ chercher: async (adresse, options) => { vues.push({ adresse, options }); return { status: 200, ok: true }; } });
  assert.equal(vues.length, 1);
  assert.equal(vues[0].adresse, '/api/compte');
  assert.equal(vues[0].options.cache, 'no-store');
  assert.equal(vues[0].options.redirect, 'manual');
  assert.ok(vues[0].options.signal);
  assert.equal(DELAI_DE_LA_SORTIE_MS, 2000);
});

test('la phrase', () => {
  assert.equal(PAS_DE_RESEAU, 'Pas de réseau pour l’instant.'.replace('’', "'"));
});

test('statutDuServeur rend le statut de sa réponse (401 : la session est éteinte), ou null sans réponse utile', async () => {
  for (const status of [200, 401, 0]) assert.equal(await statutDuServeur({ chercher: repondre(status) }), status, String(status));
  assert.equal(await statutDuServeur({ chercher: repondre(502) }), null);
  assert.equal(await statutDuServeur({ chercher: async () => { throw new TypeError('Failed to fetch'); } }), null);
  assert.equal(await statutDuServeur({ chercher: () => new Promise(() => {}), delaiMs: 30 }), null);
});
