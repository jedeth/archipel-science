// test/stockage.test.js — localStorage d'abord, serveur ensuite, envoi en attente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerStockage, creerStockageApercu, CLE_ATTENTE, ConflitProgression, cleLocale } from '../client/js/stockage.js';

const CLE_LOCALE = cleLocale('eleve');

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
    if (etat.deconnecte) return { ok: false, status: 401, json: async () => ({ erreur: 'Non connecté.' }) };
    if (url === '/api/progression' && (options.method ?? 'GET') === 'GET') {
      return { ok: true, json: async () => etat.serveur, text: async () => JSON.stringify(etat.serveur) };
    }
    if (url === '/api/progression' && options.method === 'PUT') {
      const base = options.headers?.['X-Progression-Base'] ?? '';
      const actuelle = etat.serveur?.modifieLe ?? '';
      if (etat.serveur && etat.serveur.version && base !== actuelle) {
        return { ok: false, status: 409, json: async () => etat.serveur };
      }
      etat.serveur = JSON.parse(options.body);
      return { ok: true, json: async () => ({ ok: true }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
}

test('charger : rien nulle part → progression neuve', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  assert.equal(p.version, 2);
  assert.deepEqual(p.historique, []);
});

test('charger : serveur corrompu ou vide → progression neuve, sans planter', async () => {
  const etat = { serveur: { n: 'importe quoi' } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  assert.equal((await s.charger()).version, 2);
  const etat2 = { serveur: null };
  const s2 = creerStockage({ fetch: faireFetch(etat2), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  assert.equal((await s2.charger()).version, 2);
});

test('enregistrer écrit le localStorage puis le serveur', async () => {
  const etat = { serveur: {} };
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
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
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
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
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const p = await s.charger();
  assert.equal(p.serie, 7);
  assert.equal(etat.serveur.serie, 7, 'le local plus récent a été poussé');
  etat.serveur.modifieLe = '2026-10-09T11:00:00.000Z';
  etat.serveur.serie = 9;
  assert.equal((await s.charger()).serie, 9);
});

test('exporter / importer', () => {
  const s = creerStockage({ fetch: async () => { throw new Error(); }, localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = { version: 2, modifieLe: null, nomApp: 'Zog', serie: 0, competences: {}, historique: [], sessions: [], niveauxOuverts: [1], creature: { nom: null, stade: 0 }, defis: { records: {}, parties: [] }, physique: {}, routage_en_cours: null, validees: {} };
  const texte = s.exporter(p);
  assert.deepEqual(s.importer(texte), p);
  // Un export de la version 1 est accepté et migré ; une version inconnue est refusée.
  const v1 = s.importer('{"version": 1, "modifieLe": null, "nomApp": "Zog", "serie": 0, "competences": {}, "historique": [], "sessions": []}');
  assert.equal(v1.version, 2);
  assert.equal(v1.nomApp, 'Zog');
  assert.throws(() => s.importer('{"version": 3, "competences": {}, "historique": []}'));
  assert.throws(() => s.importer('{"version": 2}'));
  assert.throws(() => s.importer('pas du json'));
});

// ── Les trois cas de perte relevés en revue ──────────────────────────────────

test('chaque compte a sa propre copie locale, et la déconnexion l’oublie', async () => {
  const ls = faireLocalStorage();
  const etatEleve = { serveur: {} };
  const eleve = creerStockage({ fetch: faireFetch(etatEleve), localStorage: ls, identifiant: 'eleve' });
  const p = await eleve.charger();
  p.nomApp = 'Zog';
  await eleve.enregistrer(p);
  // Le parent se connecte sur le même navigateur : il ne doit pas voir « Zog ».
  const etatParent = { serveur: {} };
  const parent = creerStockage({ fetch: faireFetch(etatParent), localStorage: ls, identifiant: 'parent' });
  const q = await parent.charger();
  assert.equal(q.nomApp, null);
  assert.equal(etatEleve.serveur.nomApp, 'Zog', 'le serveur de l’élève est intact');
  eleve.oublierLocal();
  assert.equal(ls.getItem(cleLocale('eleve')), null);
  assert.equal(ls.getItem(CLE_ATTENTE), null);
});

test('serveur injoignable au chargement, sans local : la première sauvegarde ne l’écrase pas', async () => {
  const etat = { serveur: { version: 1, modifieLe: '2026-10-09T09:00:00.000Z', serie: 5, competences: {}, historique: [], sessions: [] }, panne: true };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  assert.equal(p.serie, 0, 'progression neuve faute de mieux');
  etat.panne = false;
  p.serie = 1;
  await assert.rejects(() => s.enregistrer(p), (e) => e instanceof ConflitProgression && e.progressionServeur.serie === 5);
  assert.equal(etat.serveur.serie, 5, 'le serveur n’a pas été écrasé');
});

test('un onglet ancien ne peut pas écraser ce qui a été fait ailleurs', async () => {
  const etat = { serveur: { version: 1, modifieLe: '2026-10-09T09:00:00.000Z', serie: 1, competences: {}, historique: [], sessions: [] } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  // Pendant ce temps, l'ordinateur a joué :
  etat.serveur = { ...etat.serveur, modifieLe: '2026-10-09T10:00:00.000Z', serie: 8 };
  p.serie = 2;
  await assert.rejects(() => s.enregistrer(p), (e) => e instanceof ConflitProgression && e.progressionServeur.serie === 8);
  assert.equal(etat.serveur.serie, 8);
  // Après avoir repris la version du serveur, on peut enregistrer à nouveau.
  const q = await s.charger();
  q.serie = 9;
  assert.equal(await s.enregistrer(q), true);
  assert.equal(etat.serveur.serie, 9);
});

test('deux enregistrements rapprochés partent dans l’ordre, chacun avec la bonne base', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  p.serie = 1;
  const a = s.enregistrer(p);
  p.serie = 2;
  const b = s.enregistrer(p);
  assert.deepEqual(await Promise.all([a, b]), [true, true]);
  assert.equal(etat.serveur.serie, 2);
});

test('importer accepte une progression sans champ creature (tranches 1 et 2), et la migre', () => {
  const s = creerStockage({ fetch: async () => { throw new Error(); }, localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const ancienne = '{"version":1,"modifieLe":null,"nomApp":"Zog","serie":0,"competences":{},"historique":[],"sessions":[]}';
  const importee = s.importer(ancienne);
  assert.equal(importee.version, 2);
  assert.deepEqual(importee.creature, { nom: null, stade: 0 }); // créé par la migration, comme creature.js le ferait
  assert.equal(importee.nomApp, 'Zog');
});

test('session expirée (401) : surDeconnexion est appelée, rien n’est mis en attente', async () => {
  const etat = { serveur: {}, deconnecte: true };
  let appels = 0;
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve', surDeconnexion: () => { appels++; } });
  const p = await s.charger();
  assert.equal(p.version, 2, 'on ne plante pas : une progression neuve en attendant');
  assert.equal(appels, 1);
  assert.equal(await s.enregistrer(p), false);
  assert.equal(appels, 2);
  assert.equal(ls.getItem(CLE_ATTENTE), null, 'un 401 n’est pas une panne réseau : rien à renvoyer plus tard');
});

// ── Tranche 7 : la migration à la lecture, depuis l'application (relecture) ──

test('charger : une version 1 locale plus récente est rendue en version 2, et poussée au serveur en version 2', async () => {
  const ls = faireLocalStorage();
  ls.setItem(CLE_LOCALE, JSON.stringify({ version: 1, modifieLe: '2026-10-09T10:00:00.000Z', serie: 7, competences: { DIST: { tentatives: [{ juste: true, code: null, temps: 1, mode: 'trous', date: 'd' }] } }, historique: [{ gabarit: 'N1_DIST_DEV', coefficients: {}, juste: true, code: null, temps: 1, date: 'd' }], sessions: [] }));
  const etat = { serveur: { version: 1, modifieLe: '2026-10-09T09:00:00.000Z', serie: 1, competences: {}, historique: [], sessions: [] } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const p = await s.charger();
  assert.equal(p.version, 2);
  assert.equal(p.competences.DIST.tentatives[0].forme, 'nue');
  assert.equal(p.historique[0].forme, 'nue');
  assert.equal(etat.serveur.version, 2, 'ce qui part au serveur est en version 2');
  assert.equal(etat.serveur.serie, 7);
});

test('charger : une version 2 complète du serveur est rendue intacte', async () => {
  const complete = { version: 2, modifieLe: '2026-11-03T10:00:00.000Z', nomApp: 'Zog', serie: 3, competences: { G_CARRE: { tentatives: [{ juste: true, code: null, temps: 1, mode: 'trous', date: 'd', forme: 'habillee', modele: 'chute_libre' }] } }, historique: [], sessions: [], niveauxOuverts: [1], creature: { nom: 'Zog', stade: 1 }, defis: { records: {}, parties: [] }, physique: { E1_TEMPS_DE_CHUTE: { tentatives: 1 } }, routage_en_cours: { modele: 'chute_libre', exercice: 'E1_TEMPS_DE_CHUTE' }, validees: { DIST: '2026-11-27T10:00:00.000Z' } };
  const etat = { serveur: JSON.parse(JSON.stringify(complete)) };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  assert.equal(JSON.stringify(await s.charger()), JSON.stringify(complete));
});

test('charger : une version inconnue (3) du serveur donne un profil neuf, et le serveur n’est pas touché (Review Focus 3)', async () => {
  const etat = { serveur: { version: 3, modifieLe: '2026-11-03T10:00:00.000Z', serie: 4, competences: {}, historique: [] } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  assert.equal(p.version, 2);
  assert.equal(p.serie, 0);
  assert.equal(etat.serveur.version, 3, 'rien n’a été écrit');
  assert.ok(!etat.appels.some((a) => a.methode === 'PUT'));
});

test('une progression SANS numéro de version (brief §4.5) se charge et arrive en version 2', async () => {
  // Un fichier retouché à la main, clé `version` retirée, le reste intact.
  const sansVersion = { modifieLe: '2026-10-09T09:00:00.000Z', nomApp: 'Zog', serie: 5, competences: { DIST: { tentatives: [] } }, historique: [], sessions: [] };
  const etat = { serveur: JSON.parse(JSON.stringify(sansVersion)) };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  assert.equal(p.version, 2);
  assert.equal(p.serie, 5, 'le profil est repris, pas remplacé par un neuf');
  assert.equal(p.nomApp, 'Zog');
  // La même chose en local, et à l'import.
  const ls = faireLocalStorage();
  ls.setItem(CLE_LOCALE, JSON.stringify(sansVersion));
  const s2 = creerStockage({ fetch: faireFetch({ serveur: {} }), localStorage: ls, identifiant: 'eleve' });
  assert.equal((await s2.charger()).serie, 5);
  assert.equal(s2.importer(JSON.stringify(sansVersion)).version, 2);
});

test('ce qui passe la porte ressort en version 2 : competences null est refusé, jamais rendu en version 1', () => {
  const s = creerStockage({ fetch: async () => { throw new Error(); }, localStorage: faireLocalStorage(), identifiant: 'eleve' });
  assert.throws(() => s.importer('{"version":1,"competences":null,"historique":[]}'));
  assert.throws(() => s.importer('{"version":1,"competences":{},"historique":"pas une liste"}'));
});

test('un conflit rend la version du serveur déjà migrée (Review Focus 4)', async () => {
  // Le serveur vient de réinitialiser avec un vieux conteneur : sa version est la 1.
  const etat = { serveur: { version: 1, modifieLe: '2026-10-09T09:00:00.000Z', serie: 1, competences: {}, historique: [{ gabarit: 'N1_DIST_DEV', coefficients: {}, juste: true, code: null, temps: 1, date: 'd' }], sessions: [] } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  etat.serveur = { version: 1, modifieLe: '2026-10-09T10:00:00.000Z', serie: 8, competences: {}, historique: [{ gabarit: 'N1_DIST_DEV', coefficients: {}, juste: true, code: null, temps: 1, date: 'd' }], sessions: [] };
  p.serie = 2;
  await assert.rejects(() => s.enregistrer(p), (e) => e instanceof ConflitProgression && e.progressionServeur.version === 2 && e.progressionServeur.historique[0].forme === 'nue' && e.progressionServeur.serie === 8);
});

// ── L'aperçu du parent (« voir comme Côme ») : lire, ne jamais écrire ────────

/** Un fetch qui note chaque appel et rend la progression d'un élève sur la route parent. */
function fetchApercu(progressionEleve, appels) {
  return async (url, options = {}) => {
    appels.push({ url, methode: options.method ?? 'GET' });
    if (url === '/api/parent/progression/come') return { ok: true, status: 200, json: async () => progressionEleve };
    return { ok: false, status: 404, json: async () => ({}) };
  };
}

test('aperçu : charge la progression de l’élève par la route parent, migrée en version 2', async () => {
  const appels = [];
  const s = creerStockageApercu({ fetch: fetchApercu({ competences: {}, historique: [], serie: 3, modifieLe: '2026-11-01' }, appels), eleve: 'come' });
  const p = await s.charger();
  assert.equal(p.version, 2);
  assert.equal(p.serie, 3);
  assert.deepEqual(appels, [{ url: '/api/parent/progression/come', methode: 'GET' }]);
});

test('aperçu : enregistrer n’envoie RIEN et n’écrit rien en local (sinon la progression de l’élève irait dans celle du parent)', async () => {
  const appels = [];
  const local = faireLocalStorage();
  const s = creerStockageApercu({ fetch: fetchApercu({ competences: {}, historique: [] }, appels), eleve: 'come', localStorage: local });
  const p = await s.charger();
  p.serie = 99;
  assert.equal(await s.enregistrer(p), true);
  assert.equal(await s.renvoyerSiAttente(), true);
  assert.deepEqual(appels.map((a) => a.methode), ['GET'], 'aucun PUT');
  assert.equal(local.m.size, 0, 'rien en local');
});

test('aperçu : un élève sans progression donne une progression neuve ; une réponse illisible aussi', async () => {
  const neuf = await creerStockageApercu({ fetch: fetchApercu({}, []), eleve: 'come' }).charger();
  assert.equal(neuf.version, 2);
  assert.deepEqual(neuf.historique, []);
  const panne = await creerStockageApercu({ fetch: async () => { throw new Error('réseau'); }, eleve: 'come' }).charger();
  assert.equal(panne.version, 2);
});
