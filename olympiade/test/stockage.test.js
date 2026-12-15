// test/stockage.test.js — localStorage d'abord, serveur ensuite, envoi en attente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerStockage, creerStockageApercu, CLE_ATTENTE, cleDeLAttente, ConflitProgression, cleLocale } from '../client/js/stockage.js';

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
      // Une copie, comme sur le vrai réseau (voir le 409, plus bas). Depuis la tranche E2, une
      // page rouverte après un conflit reprend la version du serveur : sans copie, elle
      // modifierait le « serveur » du test en se redatant.
      return { ok: true, json: async () => structuredClone(etat.serveur), text: async () => JSON.stringify(etat.serveur) };
    }
    if (url === '/api/progression' && options.method === 'PUT') {
      etat.comptesAnnonces = [...(etat.comptesAnnonces ?? []), options.headers?.['X-Progression-Compte']];
      // Comme le vrai serveur : la page annonce son compte ; si la session
      // (etat.session, quand le test la fixe) est celle d'un autre, refus.
      const annonce = options.headers?.['X-Progression-Compte'];
      if (etat.session && annonce !== undefined && annonce !== etat.session) {
        return { ok: false, status: 403, json: async () => ({ erreur: 'autre-compte' }) };
      }
      const base = options.headers?.['X-Progression-Base'] ?? '';
      const actuelle = etat.serveur?.modifieLe ?? '';
      if (etat.serveur && etat.serveur.version && base !== actuelle) {
        // Une copie, comme sur le vrai réseau : sinon la page qui reprend cette
        // version et la redate modifierait le « serveur » du test par ricochet.
        return { ok: false, status: 409, json: async () => structuredClone(etat.serveur) };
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
  assert.equal(ls.getItem(cleDeLAttente('eleve')), null);
});

test('hors ligne : enregistrer garde en attente, renvoyerSiAttente rattrape', async () => {
  const etat = { serveur: {}, panne: true };
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const p = await s.charger();
  p.serie = 2;
  assert.equal(await s.enregistrer(p), false);
  assert.equal(ls.getItem(cleDeLAttente('eleve')), '1');
  etat.panne = false;
  assert.equal(await s.renvoyerSiAttente(), true);
  assert.equal(etat.serveur.serie, 2);
  assert.equal(ls.getItem(cleDeLAttente('eleve')), null);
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

test('route A, H3 : le serveur n’a rien encore ({}), une copie locale faite sans réseau attend → elle part au chargement', async () => {
  const ls = faireLocalStorage();
  const locale = { version: 2, modifieLe: '2026-12-15T10:00:00.000Z', nomApp: 'Archipel', serie: 1, competences: {}, historique: [{ gabarit: 'dist-1', juste: true, date: '2026-12-15T09:59:00.000Z' }], sessions: [], niveauxOuverts: [1], creature: { nom: 'Pif', stade: 0 }, defis: { records: {}, parties: [] }, physique: {}, routage_en_cours: null, validees: {} };
  ls.setItem(CLE_LOCALE, JSON.stringify(locale));
  ls.setItem(cleDeLAttente('eleve'), '1');
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const p = await s.charger();
  assert.equal(p.nomApp, 'Archipel');
  assert.equal(etat.serveur.nomApp, 'Archipel', 'la copie locale est au serveur');
  assert.equal(etat.serveur.creature.nom, 'Pif');
  assert.equal(ls.getItem(cleDeLAttente('eleve')), null, 'plus rien n’attend');
});

test('route A, H3 : un serveur illisible ou d’une version inconnue n’est jamais écrasé par la copie locale', async () => {
  for (const serveur of [{ version: 3, modifieLe: '2026-11-03T10:00:00.000Z', serie: 4, competences: {}, historique: [] }, { n: 'importe quoi' }]) {
    const ls = faireLocalStorage();
    ls.setItem(CLE_LOCALE, JSON.stringify({ version: 2, modifieLe: '2026-12-15T10:00:00.000Z', serie: 1, competences: {}, historique: [], sessions: [] }));
    ls.setItem(cleDeLAttente('eleve'), '1');
    const etat = { serveur: structuredClone(serveur) };
    const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
    await s.charger();
    assert.deepEqual(etat.serveur, serveur, JSON.stringify(serveur));
    assert.ok(!etat.appels.some((a) => a.methode === 'PUT'));
    assert.equal(ls.getItem(cleDeLAttente('eleve')), '1', 'la copie attend toujours');
  }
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
  assert.equal(eleve.oublierLocal(), true);
  assert.equal(ls.getItem(cleLocale('eleve')), null);
  assert.equal(ls.getItem(cleDeLAttente('eleve')), null);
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

test('session expirée (401) : surDeconnexion est appelée, et la copie de ce compte attend (route A, H3, relecture)', async () => {
  const etat = { serveur: {}, deconnecte: true };
  let appels = 0;
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve', surDeconnexion: () => { appels++; } });
  const p = await s.charger();
  assert.equal(p.version, 2, 'on ne plante pas : une progression neuve en attendant');
  assert.equal(appels, 1);
  assert.equal(await s.enregistrer(p), false);
  assert.equal(appels, 2);
  assert.equal(ls.getItem(cleDeLAttente('eleve')), '1', 'la copie n’est pas partie : elle attend (« Ma séance » attendra derrière elle)');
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

// ── Relecture de la tranche 18 (I1) : une étape dorée ne redevient jamais grise ──

test('relecture T18 : sur un conflit, les étapes dorées de la page restent dans la progression rendue', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  p.validees = { DIST: '2026-11-20T10:00:00.000Z' };
  await s.enregistrer(p);
  // Ailleurs (autre appareil, réinitialisation d'une compétence par le parent), le serveur avance.
  etat.serveur = { ...structuredClone(etat.serveur), serie: 8, modifieLe: '2099-01-01T00:00:00.000Z', validees: { DIST: '2026-11-20T10:00:00.000Z', SIGNE: '2026-11-21T10:00:00.000Z' } };
  // Ici, la réponse qui valide (a + b)² : la page le note, puis l'envoi tombe sur le conflit.
  p.validees.IR_CARRE_PLUS = '2026-11-27T10:00:00.000Z';
  let conflit = null;
  await s.enregistrer(p).catch((e) => { conflit = e; });
  assert.ok(conflit instanceof ConflitProgression);
  assert.equal(conflit.progressionServeur.serie, 8, 'c’est bien la version du serveur qu’on reprend');
  assert.deepEqual(Object.keys(conflit.progressionServeur.validees).sort(), ['DIST', 'IR_CARRE_PLUS', 'SIGNE']);
  assert.deepEqual(conflit.valideesRendues, ['IR_CARRE_PLUS'], 'la page sait ce que le serveur n’a pas encore');
  // Renvoyée, la progression reprise est acceptée : la carte du jeu lira l'étape dorée.
  assert.equal(await s.enregistrer(conflit.progressionServeur), true);
  assert.ok(etat.serveur.validees.IR_CARRE_PLUS);
});

test('relecture T18 : un conflit sans rien à rendre le dit (valideesRendues vide)', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  await s.enregistrer(p);
  etat.serveur = { ...structuredClone(etat.serveur), modifieLe: '2099-01-01T00:00:00.000Z', validees: { DIST: '2026-11-20T10:00:00.000Z' } };
  let conflit = null;
  await s.enregistrer(p).catch((e) => { conflit = e; });
  assert.deepEqual(conflit.valideesRendues, []);
  assert.deepEqual(conflit.progressionServeur.validees, { DIST: '2026-11-20T10:00:00.000Z' });
});

test('relecture T18 : au chargement, un local plus récent ne retire pas une étape dorée du serveur', async () => {
  // L'ordinateur a validé le facteur commun, en ligne.
  const etat = { serveur: {} };
  const ordinateur = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await ordinateur.charger();
  p.validees = { FACT_COMMUN: '2026-11-27T10:00:00.000Z' };
  await ordinateur.enregistrer(p);
  // La tablette, restée ouverte sur une copie d'avant, a joué une réponse sans réseau : son local est plus récent.
  const ls = faireLocalStorage();
  const vieille = { ...structuredClone(etat.serveur), validees: { DIST: '2026-11-01T10:00:00.000Z' }, serie: 1, modifieLe: '2099-01-01T00:00:00.000Z' };
  ls.setItem(CLE_LOCALE, JSON.stringify(vieille));
  const tablette = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const chargee = await tablette.charger();
  assert.equal(chargee.serie, 1, 'le local plus récent gagne, comme avant');
  assert.deepEqual(Object.keys(chargee.validees).sort(), ['DIST', 'FACT_COMMUN']);
  assert.deepEqual(Object.keys(etat.serveur.validees).sort(), ['DIST', 'FACT_COMMUN'], 'le serveur garde l’étape de l’ordinateur');
});

test('relecture T18 : au chargement, une étape validée hors ligne rejoint le serveur plus récent', async () => {
  const etat = { serveur: { ...JSON.parse(JSON.stringify((await creerStockage({ fetch: faireFetch({ serveur: {} }), localStorage: faireLocalStorage(), identifiant: 'eleve' }).charger()))), serie: 6, modifieLe: '2099-01-01T00:00:00.000Z' } };
  const ls = faireLocalStorage();
  // Le local est plus ancien, mais il porte une étape validée sans réseau.
  ls.setItem(CLE_LOCALE, JSON.stringify({ ...structuredClone(etat.serveur), serie: 2, modifieLe: '2026-11-27T10:00:00.000Z', validees: { IR_DIFF: '2026-11-27T09:59:00.000Z' } }));
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const chargee = await s.charger();
  assert.equal(chargee.serie, 6, 'le serveur plus récent gagne, comme avant');
  assert.deepEqual(chargee.validees, { IR_DIFF: '2026-11-27T09:59:00.000Z' });
  assert.deepEqual(etat.serveur.validees, { IR_DIFF: '2026-11-27T09:59:00.000Z' }, 'et l’étape est envoyée tout de suite : la carte la lit sur le serveur');
  assert.equal(etat.serveur.serie, 6);
  // Rien à rendre : aucun envoi au chargement (le chargement ordinaire reste une simple lecture).
  const appelsAvant = etat.appels.length;
  await creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' }).charger();
  assert.deepEqual(etat.appels.map((a) => a.methode), ['GET']);
  assert.ok(appelsAvant >= 2);
});

test('réseau lent : deux enregistrements rapprochés ne se prennent pas pour un conflit', async () => {
  // Trouvé par le banc de captures de la tranche 18 (un envoi retardé de 1,5 s) :
  // la page redate la MÊME progression à chaque réponse. Si la réponse suivante
  // arrive avant que le serveur ait accusé la précédente, la base retenue doit
  // être la date qui est PARTIE, pas celle que l'objet porte au retour.
  const etat = { serveur: {} };
  const reseau = faireFetch(etat);
  let liberer;
  const accuse = new Promise((suite) => { liberer = suite; });
  let premierEnvoi = true;
  const reseauLent = async (url, options = {}) => {
    const reponse = await reseau(url, options); // le serveur a reçu…
    if (options.method === 'PUT' && premierEnvoi) { premierEnvoi = false; await accuse; } // … mais son accusé traîne
    return reponse;
  };
  const s = creerStockage({ fetch: reseauLent, localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  p.serie = 1;
  const premier = s.enregistrer(p);
  await new Promise((suite) => setTimeout(suite, 5)); // deux dates différentes, à la milliseconde
  p.serie = 2;
  const second = s.enregistrer(p); // l'élève a répondu de nouveau : même objet, nouvelle date
  liberer();
  assert.equal(await premier, true);
  assert.equal(await second, true, 'le second envoi part de la date du premier : pas de conflit');
  assert.equal(etat.serveur.serie, 2);
  assert.equal(etat.appels.filter((a) => a.methode === 'PUT').length, 2);
});

// ── Relecture de la tâche 12 : la page n'enregistre que dans SON compte ─────
// L'écran de Côme resté affiché pendant que la session passe à Saul (autre
// onglet, ou page ressortie de la réserve du navigateur). Avant : le serveur
// répondait 409 avec la progression de Saul, et ce module y reportait les
// étapes dorées de Côme avant de la renvoyer.

test('chaque envoi annonce le compte de la page', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'come' });
  const p = await s.charger();
  await s.enregistrer(p);
  await s.enregistrer(p);
  assert.deepEqual(etat.comptesAnnonces, ['come', 'come']);
});

test('un compte inconnu (page ouverte sans réseau, jamais connectée ici) n’annonce rien', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage() });
  await s.enregistrer(await s.charger());
  assert.deepEqual(etat.comptesAnnonces, [undefined]);
});

test('la session est passée à un autre compte : rien n’est mêlé, la page est prévenue', async () => {
  const deSaul = { version: 2, modifieLe: '2026-11-27T18:00:00.000Z', serie: 1, competences: {}, historique: [], sessions: [], validees: {} };
  const etat = { serveur: {} };
  const ls = faireLocalStorage();
  let prevenue = 0;
  let deconnexions = 0;
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'come', surDeconnexion: () => { deconnexions += 1; }, surAutreCompte: () => { prevenue += 1; } });
  const p = await s.charger();
  p.validees = { DIST: '2026-11-20T10:00:00.000Z' };
  // Saul se connecte dans un autre onglet : la session et le fichier lu sont désormais les siens.
  etat.session = 'saul';
  etat.serveur = structuredClone(deSaul);
  assert.equal(await s.enregistrer(p), false, 'pas de ConflitProgression : il n’y a rien à reprendre du compte d’un autre');
  assert.equal(prevenue, 1);
  assert.equal(deconnexions, 0);
  assert.deepEqual(etat.serveur, deSaul, 'la progression de Saul est intacte, sans les étapes de Côme');
  assert.equal(ls.getItem(cleDeLAttente('saul')), null, 'rien n’attend pour Saul');
  assert.equal(ls.getItem(cleDeLAttente('come')), '1', 'la copie de Côme n’est pas partie : elle attend, sous sa marque à lui');
  assert.deepEqual(JSON.parse(ls.getItem(cleLocale('come'))).validees, p.validees, 'ce que Côme vient de faire reste sur l’appareil, sous sa clé');
});

test('compte neuf en face : la progression de la page n’y est pas écrite en entier', async () => {
  const etat = { serveur: {} };
  let prevenue = 0;
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'come', surAutreCompte: () => { prevenue += 1; } });
  const p = await s.charger();
  p.serie = 7;
  etat.session = 'saul'; // Saul n'a encore aucun fichier
  assert.equal(await s.enregistrer(p), false);
  assert.deepEqual(etat.serveur, {});
  assert.equal(prevenue, 1);
});

test('un autre 403 reste une panne ordinaire : l’envoi attend', async () => {
  const ls = faireLocalStorage();
  let prevenue = 0;
  const fetch = async (url, options = {}) => (options.method === 'PUT'
    ? { ok: false, status: 403, json: async () => ({ erreur: 'Interdit.' }) }
    : { ok: true, json: async () => ({}) });
  const s = creerStockage({ fetch, localStorage: ls, identifiant: 'come', surAutreCompte: () => { prevenue += 1; } });
  assert.equal(await s.enregistrer(await s.charger()), false);
  assert.equal(prevenue, 0);
  assert.equal(ls.getItem(cleDeLAttente('come')), '1');
});

// ── Route A, H3, relecture : une marque d'attente par compte ────────────────────

test('la marque d’attente est celle du compte : l’envoi réussi d’un autre compte ne l’efface pas', async () => {
  const ls = faireLocalStorage();
  const etatCome = { serveur: {}, panne: true };
  const come = creerStockage({ fetch: faireFetch(etatCome), localStorage: ls, identifiant: 'come' });
  const p = await come.charger();
  p.nomApp = 'Archipel';
  assert.equal(await come.enregistrer(p), false);
  assert.equal(ls.getItem(cleDeLAttente('come')), '1');
  const etatSaul = { serveur: {} };
  const saul = creerStockage({ fetch: faireFetch(etatSaul), localStorage: ls, identifiant: 'saul' });
  assert.equal(await saul.enregistrer(await saul.charger()), true);
  assert.equal(ls.getItem(cleDeLAttente('come')), '1', 'la copie de Côme attend toujours');
  assert.equal(ls.getItem(cleDeLAttente('saul')), null);
});

test('un conflit (409) laisse la copie en attente, jusqu’au prochain envoi réussi', async () => {
  const ls = faireLocalStorage();
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const p = await s.charger();
  etat.serveur = { version: 2, modifieLe: '2026-12-15T12:00:00.000Z', serie: 0, competences: {}, historique: [], sessions: [] };
  await assert.rejects(() => s.enregistrer(p), (e) => e instanceof ConflitProgression);
  assert.equal(ls.getItem(cleDeLAttente('eleve')), '1');
  assert.equal(await s.enregistrer(p), true);
  assert.equal(ls.getItem(cleDeLAttente('eleve')), null);
});

test('au chargement, la marque s’efface quand le serveur a déjà tout ce que garde la copie', async () => {
  const ls = faireLocalStorage();
  const serveur = { version: 2, modifieLe: '2026-12-15T12:00:00.000Z', serie: 1, competences: {}, historique: [{ gabarit: 'dist-1', juste: true, date: '2026-12-15T11:00:00.000Z' }], sessions: [] };
  ls.setItem(cleLocale('come'), JSON.stringify({ ...structuredClone(serveur), modifieLe: '2026-12-15T11:30:00.000Z' }));
  ls.setItem(cleDeLAttente('come'), '1');
  const s = creerStockage({ fetch: faireFetch({ serveur: structuredClone(serveur) }), localStorage: ls, identifiant: 'come' });
  await s.charger();
  assert.equal(ls.getItem(cleDeLAttente('come')), null);
});

test('au chargement, sans copie locale, rien n’attend', async () => {
  const ls = faireLocalStorage();
  ls.setItem(cleDeLAttente('come'), '1');
  const s = creerStockage({ fetch: faireFetch({ serveur: {} }), localStorage: ls, identifiant: 'come' });
  await s.charger();
  assert.equal(ls.getItem(cleDeLAttente('come')), null);
});

test('serveur injoignable au chargement : la marque reste', async () => {
  const ls = faireLocalStorage();
  ls.setItem(cleLocale('come'), JSON.stringify({ version: 2, modifieLe: '2026-12-15T11:30:00.000Z', serie: 0, competences: {}, historique: [], sessions: [] }));
  ls.setItem(cleDeLAttente('come'), '1');
  const s = creerStockage({ fetch: faireFetch({ serveur: {}, panne: true }), localStorage: ls, identifiant: 'come' });
  await s.charger();
  assert.equal(ls.getItem(cleDeLAttente('come')), '1');
});

test('oublierLocal n’efface pas une copie qui attend d’être envoyée', async () => {
  const ls = faireLocalStorage();
  const etat = { serveur: {}, panne: true };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'come' });
  const p = await s.charger();
  p.nomApp = 'Archipel';
  await s.enregistrer(p);
  assert.equal(s.oublierLocal(), false, 'rien n’est effacé');
  assert.equal(JSON.parse(ls.getItem(cleLocale('come'))).nomApp, 'Archipel');
  assert.equal(ls.getItem(cleDeLAttente('come')), '1');
});

test('la marque d’avant H3, commune à l’appareil, devient celle du premier compte qui ouvre la page', async () => {
  const ls = faireLocalStorage();
  ls.setItem(CLE_ATTENTE, '1');
  ls.setItem(cleLocale('come'), JSON.stringify({ version: 2, modifieLe: '2026-12-15T11:30:00.000Z', serie: 0, competences: {}, historique: [], sessions: [] }));
  const s = creerStockage({ fetch: faireFetch({ serveur: {}, panne: true }), localStorage: ls, identifiant: 'come' });
  await s.charger();
  assert.equal(ls.getItem(CLE_ATTENTE), null);
  assert.equal(ls.getItem(cleDeLAttente('come')), '1');
});

test('un envoi réussi le dit (surEnvoiReussi) : la page retire le bandeau de session terminée', async () => {
  const etat = { serveur: {}, deconnecte: true };
  let reussis = 0;
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve', surEnvoiReussi: () => { reussis += 1; } });
  const p = await s.charger();
  assert.equal(await s.enregistrer(p), false);
  assert.equal(reussis, 0);
  etat.deconnecte = false;
  assert.equal(await s.enregistrer(p), true);
  assert.equal(reussis, 1);
});

// ── La remise à neuf d'un compte (04/12/2026) ───────────────────────────────
// outils/compte.js écrit sur le serveur une progression neuve, datée dans « neuveDepuis ».
// Un appareil qui garde une copie d'avant ne doit ni ramener ses étapes dorées, ni
// réécrire le serveur avec.

/** Ce que l'outil écrit : une progression neuve, remise à neuf à cette date. */
async function remiseANeuf(date) {
  const neuve = await creerStockage({ fetch: faireFetch({ serveur: {} }), localStorage: faireLocalStorage(), identifiant: 'eleve' }).charger();
  return { ...structuredClone(neuve), modifieLe: date, neuveDepuis: date };
}

test('remise à neuf : une copie locale d’avant ne ramène pas ses étapes dorées', async () => {
  const etat = { serveur: await remiseANeuf('2026-12-04T15:00:00.000Z') };
  const ls = faireLocalStorage();
  ls.setItem(CLE_LOCALE, JSON.stringify({ ...structuredClone(etat.serveur), neuveDepuis: undefined, serie: 7, modifieLe: '2026-12-03T10:00:00.000Z', validees: { DIST: '2026-11-20T10:00:00.000Z' } }));
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const chargee = await s.charger();
  assert.equal(chargee.serie, 0);
  assert.deepEqual(chargee.validees, {}, 'l’étape dorée d’avant ne revient pas');
  assert.equal(chargee.neuveDepuis, '2026-12-04T15:00:00.000Z');
  assert.deepEqual(etat.appels.map((a) => a.methode), ['GET'], 'rien n’est renvoyé au serveur');
});

test('remise à neuf : une copie locale plus récente, mais qui ignore la remise à neuf, n’écrase pas le serveur', async () => {
  // La page est restée ouverte sans réseau et a enregistré APRÈS la remise à neuf : son
  // « modifieLe » est le plus récent. Sans la règle, elle réécrirait tout le serveur.
  const etat = { serveur: await remiseANeuf('2026-12-04T15:00:00.000Z') };
  const ls = faireLocalStorage();
  ls.setItem(CLE_LOCALE, JSON.stringify({ ...structuredClone(etat.serveur), neuveDepuis: undefined, serie: 9, modifieLe: '2099-01-01T00:00:00.000Z', validees: { DIST: '2026-11-20T10:00:00.000Z' } }));
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const chargee = await s.charger();
  assert.equal(chargee.serie, 0, 'c’est la progression neuve du serveur qu’on rend');
  assert.deepEqual(chargee.validees, {});
  assert.equal(etat.serveur.serie, 0, 'le serveur n’a pas été réécrit');
  assert.deepEqual(etat.appels.map((a) => a.methode), ['GET']);
});

test('remise à neuf : la copie locale qui la connaît garde ses droits (le plus récent gagne, comme avant)', async () => {
  const etat = { serveur: await remiseANeuf('2026-12-04T15:00:00.000Z') };
  const ls = faireLocalStorage();
  // On a rejoué après la remise à neuf, sans réseau : la copie locale porte la même date de remise à neuf.
  ls.setItem(CLE_LOCALE, JSON.stringify({ ...structuredClone(etat.serveur), serie: 3, modifieLe: '2026-12-04T18:00:00.000Z', validees: { DIST: '2026-12-04T17:30:00.000Z' } }));
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls, identifiant: 'eleve' });
  const chargee = await s.charger();
  assert.equal(chargee.serie, 3);
  assert.deepEqual(chargee.validees, { DIST: '2026-12-04T17:30:00.000Z' });
  assert.equal(etat.serveur.serie, 3, 'et elle est poussée au serveur');
  assert.equal(etat.serveur.neuveDepuis, '2026-12-04T15:00:00.000Z', 'la date de la remise à neuf reste dans le fichier');
});

test('remise à neuf : la page restée ouverte reprend la progression neuve, sans y reporter ses anciennes étapes', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const p = await s.charger();
  p.validees = { DIST: '2026-11-20T10:00:00.000Z' };
  await s.enregistrer(p);
  // L'outil remet le compte à neuf pendant que la page est ouverte.
  etat.serveur = await remiseANeuf('2099-01-01T00:00:00.000Z');
  let conflit = null;
  await s.enregistrer(p).catch((e) => { conflit = e; });
  assert.ok(conflit instanceof ConflitProgression);
  assert.deepEqual(conflit.progressionServeur.validees, {});
  assert.deepEqual(conflit.valideesRendues, [], 'rien à renvoyer : l’étape datait d’avant');
  assert.equal(conflit.progressionServeur.neuveDepuis, '2099-01-01T00:00:00.000Z');
});
