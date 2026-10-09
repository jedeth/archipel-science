// test/stockage.test.js — localStorage d'abord, serveur ensuite, envoi en attente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerStockage, CLE_LOCALE, CLE_ATTENTE } from '../client/js/stockage.js';

/** Un localStorage en mémoire. */
function faireLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}

/** Un fetch factice : `etat.serveur` est l'état côté serveur, `etat.panne` coupe le réseau. */
function faireFetch(etat) {
  etat.appels = [];
  return async (url, options = {}) => {
    etat.appels.push({ url, methode: options.method ?? 'GET' });
    if (etat.panne) throw new TypeError('Failed to fetch');
    if (url === '/api/progression' && (options.method ?? 'GET') === 'GET') {
      return { ok: true, json: async () => etat.serveur, text: async () => JSON.stringify(etat.serveur) };
    }
    if (url === '/api/progression' && options.method === 'PUT') {
      etat.serveur = JSON.parse(options.body);
      return { ok: true, json: async () => ({ ok: true }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
}

test('charger : rien nulle part → progression neuve', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage() });
  const p = await s.charger();
  assert.equal(p.version, 1);
  assert.deepEqual(p.historique, []);
});

test('charger : serveur corrompu ou vide → progression neuve, sans planter', async () => {
  const etat = { serveur: { n: 'importe quoi' } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage() });
  assert.equal((await s.charger()).version, 1);
  const etat2 = { serveur: null };
  const s2 = creerStockage({ fetch: faireFetch(etat2), localStorage: faireLocalStorage() });
  assert.equal((await s2.charger()).version, 1);
});

test('enregistrer écrit le localStorage puis le serveur', async () => {
  const etat = { serveur: {} };
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls });
  const p = await s.charger();
  p.serie = 4;
  assert.equal(await s.enregistrer(p), true);
  assert.ok(p.modifieLe);
  assert.equal(JSON.parse(ls.getItem(CLE_LOCALE)).serie, 4);
  assert.equal(etat.serveur.serie, 4);
  assert.equal(ls.getItem(CLE_ATTENTE), null);
});

test('hors ligne : enregistrer garde en attente, renvoyerSiAttente rattrape', async () => {
  const etat = { serveur: {}, panne: true };
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls });
  const p = await s.charger();
  p.serie = 2;
  assert.equal(await s.enregistrer(p), false);
  assert.equal(ls.getItem(CLE_ATTENTE), '1');
  etat.panne = false;
  assert.equal(await s.renvoyerSiAttente(), true);
  assert.equal(etat.serveur.serie, 2);
  assert.equal(ls.getItem(CLE_ATTENTE), null);
});

test('charger : le plus récent gagne, et le local plus récent est renvoyé au serveur', async () => {
  const ls = faireLocalStorage();
  ls.setItem(CLE_LOCALE, JSON.stringify({ version: 1, modifieLe: '2026-10-09T10:00:00.000Z', serie: 7, competences: {}, historique: [], sessions: [] }));
  const etat = { serveur: { version: 1, modifieLe: '2026-10-09T09:00:00.000Z', serie: 1, competences: {}, historique: [], sessions: [] } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls });
  const p = await s.charger();
  assert.equal(p.serie, 7);
  assert.equal(etat.serveur.serie, 7, 'le local plus récent a été poussé');
  etat.serveur.modifieLe = '2026-10-09T11:00:00.000Z';
  etat.serveur.serie = 9;
  assert.equal((await s.charger()).serie, 9);
});

test('exporter / importer', () => {
  const s = creerStockage({ fetch: async () => { throw new Error(); }, localStorage: faireLocalStorage() });
  const p = { version: 1, modifieLe: null, nomApp: 'Zog', serie: 0, competences: {}, historique: [], sessions: [] };
  const texte = s.exporter(p);
  assert.deepEqual(s.importer(texte), p);
  assert.throws(() => s.importer('{"version": 2}'));
  assert.throws(() => s.importer('pas du json'));
});
