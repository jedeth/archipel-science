// test/serveur.test.js — le serveur : connexion, garde, progression, comptes relus.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';

/** L'heure que voit le serveur pour prolonger la session : les tests la font avancer. */
let maintenant = Date.now();

let dossier;
let serveur;
let base;

/** Extrait les cookies d'une réponse pour les renvoyer à la requête suivante. */
function cookiesDe(reponse) {
  return reponse.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}

async function connexion(identifiant, motDePasse) {
  const r = await fetch(`${base}/api/connexion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse }),
    redirect: 'manual',
  });
  return { r, cookies: cookiesDe(r) };
}

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'algebre-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify([
    { identifiant: 'eleve', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },
    { identifiant: 'eleve2', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },
    { identifiant: 'parent', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent' },
  ]));
  const app = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0, horloge: () => maintenant });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

test('la page de connexion et la feuille de style sont publiques', async () => {
  assert.equal((await fetch(`${base}/connexion`)).status, 200);
  assert.equal((await fetch(`${base}/style.css`)).status, 200);
});

test('sans session : redirection vers /connexion pour une page, 401 pour l’API', async () => {
  const page = await fetch(`${base}/`, { redirect: 'manual' });
  assert.equal(page.status, 302);
  assert.equal(page.headers.get('location'), '/connexion');
  const api = await fetch(`${base}/api/progression`);
  assert.equal(api.status, 401);
});

test('connexion refusée : mauvais mot de passe, compte inconnu, corps vide', async () => {
  assert.equal((await connexion('eleve', 'faux')).r.status, 401);
  assert.equal((await connexion('inconnu', 'secret123')).r.status, 401);
  const vide = await fetch(`${base}/api/connexion`, { method: 'POST' });
  assert.equal(vide.status, 401);
});

test('un identifiant qui ressemble à un chemin est refusé sans toucher au disque', async () => {
  assert.equal((await connexion('../comptes', 'secret123')).r.status, 401);
  assert.equal((await connexion('a/b', 'secret123')).r.status, 401);
});

test('connexion réussie, compte, progression vide, écriture puis relecture', async () => {
  const { r, cookies } = await connexion('eleve', 'secret123');
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { identifiant: 'eleve', role: 'eleve' });

  const compte = await (await fetch(`${base}/api/compte`, { headers: { cookie: cookies } })).json();
  assert.deepEqual(compte, { identifiant: 'eleve', role: 'eleve', nomAppProvisoire: 'Test' });

  const vide = await (await fetch(`${base}/api/progression`, { headers: { cookie: cookies } })).json();
  assert.deepEqual(vide, {});

  const put = await fetch(`${base}/api/progression`, {
    method: 'PUT',
    headers: { cookie: cookies, 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: 1, serie: 3, competences: {}, historique: [], sessions: [] }),
  });
  assert.equal(put.status, 200);
  const relu = await (await fetch(`${base}/api/progression`, { headers: { cookie: cookies } })).json();
  assert.equal(relu.serie, 3);
  assert.ok(fs.existsSync(path.join(dossier, 'progression', 'eleve.json')));
  assert.ok(!fs.readdirSync(path.join(dossier, 'progression')).some((f) => f.endsWith('.tmp')), 'pas de fichier temporaire oublié');
});

test('PUT refuse ce qui n’est pas un objet JSON', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: { cookie: cookies, 'Content-Type': 'application/json' }, body: '[1,2]' });
  assert.equal(r.status, 400);
});

test('la page d’accueil est servie derrière la garde', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const r = await fetch(`${base}/`, { headers: { cookie: cookies } });
  assert.equal(r.status, 200);
  assert.ok((await r.text()).includes('<html'));
});

test('déconnexion : la session ne vaut plus rien', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const d = await fetch(`${base}/api/deconnexion`, { method: 'POST', headers: { cookie: cookies } });
  const apres = cookiesDe(d);
  const r = await fetch(`${base}/api/compte`, { headers: { cookie: apres } });
  assert.equal(r.status, 401);
});

test('comptes.json est relu à chaque connexion', async () => {
  const chemin = path.join(dossier, 'comptes.json');
  const comptes = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  comptes.push({ identifiant: 'nouveau', hachage: bcrypt.hashSync('nouveau12', 4), role: 'eleve' });
  fs.writeFileSync(chemin, JSON.stringify(comptes));
  assert.equal((await connexion('nouveau', 'nouveau12')).r.status, 200);
});

// ── Concurrence : un PUT porte la version qu'il a lue ───────────────────────
// Le client envoie dans X-Progression-Base le `modifieLe` de la progression
// qu'il a chargée. Si le fichier a changé depuis, le serveur refuse (409) et
// renvoie sa version : un onglet ancien ne peut plus écraser une partie faite
// ailleurs, et un chargement raté ne peut plus écraser le fichier réel.
test('PUT refuse une base périmée et renvoie la version du serveur', async () => {
  const { cookies } = await connexion('parent', 'papa1234');
  const entetes = (base) => ({ cookie: cookies, 'Content-Type': 'application/json', 'X-Progression-Base': base });
  // Première écriture : pas de fichier, n'importe quelle base passe.
  let r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes(''), body: JSON.stringify({ version: 1, modifieLe: 'T1', serie: 1, competences: {}, historique: [], sessions: [] }) });
  assert.equal(r.status, 200);
  // Base juste : accepté.
  r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes('T1'), body: JSON.stringify({ version: 1, modifieLe: 'T2', serie: 2, competences: {}, historique: [], sessions: [] }) });
  assert.equal(r.status, 200);
  // Base périmée (T1 alors que le fichier est à T2) : refusé, et le corps est la version du serveur.
  r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes('T1'), body: JSON.stringify({ version: 1, modifieLe: 'T3', serie: 3, competences: {}, historique: [], sessions: [] }) });
  assert.equal(r.status, 409);
  assert.equal((await r.json()).serie, 2);
  // Base absente alors qu'un fichier existe (chargement raté) : refusé aussi.
  r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes(''), body: JSON.stringify({ version: 1, modifieLe: 'T4', serie: 4, competences: {}, historique: [], sessions: [] }) });
  assert.equal(r.status, 409);
  const relu = await (await fetch(`${base}/api/progression`, { headers: { cookie: cookies } })).json();
  assert.equal(relu.serie, 2);
});

test('la session dure une heure et glisse avec l’activité', async () => {
  const { r, cookies } = await connexion('eleve', 'secret123');
  const expiration = (reponse) => {
    const session = reponse.headers.getSetCookie().find((c) => c.startsWith('session='));
    const m = session?.match(/expires=([^;]+)/i);
    return m ? Date.parse(m[1]) : null;
  };
  const uneHeure = 60 * 60 * 1000;
  const e1 = expiration(r);
  assert.ok(e1 !== null && Math.abs(e1 - (Date.now() + uneHeure)) < 2 * 60 * 1000, `expire dans une heure, pas ${e1}`);
  // Dans la même minute : rien à prolonger, le cookie n'est pas renvoyé.
  const r2 = await fetch(`${base}/api/compte`, { headers: { cookie: cookies } });
  assert.equal(expiration(r2), null);
  // Deux minutes plus tard : la session glisse, le cookie repart pour une heure.
  maintenant += 2 * 60 * 1000;
  const r3 = await fetch(`${base}/api/compte`, { headers: { cookie: cookies } });
  const e3 = expiration(r3);
  assert.ok(e3 !== null && Math.abs(e3 - (Date.now() + uneHeure)) < 2 * 60 * 1000, 'prolongée d’une heure');
});

// ── Tranche 6 : la page parent, les devoirs, la réinitialisation ────────────

/** Une progression minimale avec un historique sur les niveaux 1 et 3. */
function progressionDemo() {
  const t = (gabarit, juste, code, date) => ({ gabarit, coefficients: { k: 2, a: 3, b: 4 }, juste, code, temps: 4000, date });
  return {
    version: 1, modifieLe: '2026-10-10T10:00:00.000Z', nomApp: 'Demo', serie: 0,
    competences: { DIST: { tentatives: [{ juste: true, code: null, temps: 4000, mode: 'trous', date: '2026-10-10T10:00:00.000Z' }] }, FACT_COMMUN: { tentatives: [{ juste: false, code: 'FACT_RESTE_FAUX', temps: 9000, mode: 'trous', date: '2026-10-10T10:00:00.000Z' }] } },
    historique: [t('N1_DIST_DEV', true, null, '2026-10-10T10:00:00.000Z'), t('N3_FACT_K', false, 'FACT_RESTE_FAUX', '2026-10-10T10:01:00.000Z')],
    sessions: [], niveauxOuverts: [1, 2, 3], creature: { nom: 'Zog', stade: 2 }, defis: { records: { 1: { justes: 5, date: 'd' } }, parties: [] },
  };
}

test('rôles : /parent et /api/parent/* sont réservés au parent (Review Focus 1)', async () => {
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  const parent = (await connexion('parent', 'papa1234')).cookies;
  for (const chemin of ['/parent', '/parent.html']) {
    const r = await fetch(`${base}${chemin}`, { headers: { cookie: eleve }, redirect: 'manual' });
    assert.equal(r.status, 302, chemin);
    assert.equal(r.headers.get('location'), '/');
  }
  assert.equal((await fetch(`${base}/parent`, { headers: { cookie: parent } })).status, 200);
  assert.equal((await fetch(`${base}/api/parent/eleves`, { headers: { cookie: eleve } })).status, 403);
  assert.equal((await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: eleve } })).status, 403);
  assert.equal((await fetch(`${base}/api/parent/eleves`)).status, 401);
});

test('la page parent n’est jamais servie à un élève, même par un chemin encodé (relecture)', async () => {
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  // express.static décode les chemins : une garde qui compare le chemin brut
  // se contourne avec %2E ou une barre oblique en trop.
  for (const chemin of ['/parent', '/parent.html', '/parent%2Ehtml', '//parent.html', '/./parent.html']) {
    const r = await fetch(`${base}${chemin}`, { headers: { cookie: eleve }, redirect: 'manual' });
    const corps = r.status === 200 ? await r.text() : '';
    assert.ok(!corps.includes('Page parent'), `${chemin} sert la page parent à un élève (${r.status})`);
  }
  const parent = (await connexion('parent', 'papa1234')).cookies;
  assert.ok((await (await fetch(`${base}/parent`, { headers: { cookie: parent } })).text()).includes('Page parent'));
});

test('la connexion dit le rôle, pour que la page de connexion envoie le parent sur /parent', async () => {
  const { r } = await connexion('parent', 'papa1234');
  assert.deepEqual(await r.json(), { identifiant: 'parent', role: 'parent' });
});

test('eleves : les comptes de rôle eleve, sans hachage', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const liste = await (await fetch(`${base}/api/parent/eleves`, { headers: { cookie: parent } })).json();
  // D'autres tests ajoutent des comptes au fichier : on vérifie le contenu, pas la longueur.
  const identifiants = liste.map((c) => c.identifiant);
  assert.ok(identifiants.includes('eleve') && identifiants.includes('eleve2'));
  assert.ok(!identifiants.includes('parent'), 'le parent n’est pas un élève');
  for (const c of liste) assert.deepEqual(Object.keys(c), ['identifiant'], 'rien d’autre, surtout pas le hachage');
});

test('progression/:eleve : telle quelle, {} si absente, 404 si inconnu ou non élève, identifiant suspect refusé', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  // Sans fichier : un objet vide (un compte neuf n'a encore rien joué).
  fs.rmSync(chemin, { force: true });
  assert.deepEqual(await (await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: parent } })).json(), {});
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  const p = await (await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: parent } })).json();
  assert.equal(p.nomApp, 'Demo');
  assert.equal((await fetch(`${base}/api/parent/progression/inconnu`, { headers: { cookie: parent } })).status, 404);
  assert.equal((await fetch(`${base}/api/parent/progression/parent`, { headers: { cookie: parent } })).status, 404);
  assert.equal((await fetch(`${base}/api/parent/progression/..%2Fcomptes`, { headers: { cookie: parent } })).status, 404);
});

test('devoirs : créer avec validation, lister, modifier, clore, supprimer ; l’élève ne voit que les siens', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const poster = (corps) => fetch(`${base}/api/parent/devoirs/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  assert.equal((await poster({ niveaux: [], nombre: 20, echeance: '2026-10-17' })).status, 400, 'niveaux vide');
  assert.equal((await poster({ niveaux: [9], nombre: 20, echeance: '2026-10-17' })).status, 400, 'niveau inconnu');
  assert.equal((await poster({ niveaux: [3], nombre: 0, echeance: '2026-10-17' })).status, 400, 'nombre nul');
  assert.equal((await poster({ niveaux: [3], nombre: 101, echeance: '2026-10-17' })).status, 400, 'nombre trop grand');
  assert.equal((await poster({ niveaux: [3], nombre: 20, echeance: '17/10/2026' })).status, 400, 'date mal formée');
  assert.equal((await poster({ niveaux: [3], nombre: 20, echeance: '2026-10-17', competences: ['DIST'] })).status, 400, 'compétence hors des niveaux (Review Focus 5)');
  const r = await poster({ niveaux: [3], nombre: 20, echeance: '2026-10-17' });
  assert.equal(r.status, 201);
  const devoir = await r.json();
  assert.ok(typeof devoir.id === 'string' && devoir.id.length >= 8);
  assert.equal(devoir.clos, false);
  assert.equal(devoir.competences, null);
  assert.ok(Date.parse(devoir.creeLe) > 0);
  const liste = await (await fetch(`${base}/api/parent/devoirs/eleve2`, { headers: { cookie: parent } })).json();
  assert.deepEqual(liste, [devoir]);
  const m = await fetch(`${base}/api/parent/devoirs/eleve2/${devoir.id}`, { method: 'PUT', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: 10, clos: true, niveaux: [1] }) });
  assert.equal(m.status, 200);
  const modifie = await m.json();
  assert.deepEqual([modifie.nombre, modifie.clos, modifie.niveaux], [10, true, [3]]);
  assert.equal((await fetch(`${base}/api/parent/devoirs/eleve2/inconnu`, { method: 'PUT', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: '{}' })).status, 404);
  const eleve2 = (await connexion('eleve2', 'secret123')).cookies;
  assert.deepEqual(await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve2 } })).json(), [modifie]);
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  assert.deepEqual(await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve } })).json(), []);
  assert.equal((await fetch(`${base}/api/parent/devoirs/eleve2/${devoir.id}`, { method: 'DELETE', headers: { cookie: parent } })).status, 200);
  assert.deepEqual(await (await fetch(`${base}/api/parent/devoirs/eleve2`, { headers: { cookie: parent } })).json(), []);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dossier, 'devoirs', 'eleve2.json'), 'utf8')), []);
});

test('réinitialiser : une compétence vide sa fenêtre et son historique ; tout garde nom, dragon, défis, niveaux ; confirme exigé (Review Focus 3)', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  const poster = (corps) => fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  assert.equal((await poster({ competence: 'FACT_COMMUN' })).status, 400, 'sans confirme');
  assert.equal((await poster({ competence: 'INCONNUE', confirme: true })).status, 400);
  // Un geste du registre sans gabarit (physique, étape 1) est un code valide : rien à retirer, rien ne casse.
  assert.equal((await poster({ competence: 'G_ISOLER_CARRE', confirme: true })).status, 200);
  {
    // Rien ne casse : le fichier entier est celui de départ, à la date près.
    const { modifieLe, ...apres } = JSON.parse(fs.readFileSync(chemin, 'utf8'));
    const { modifieLe: _, ...avant } = progressionDemo();
    assert.deepEqual(apres, avant, 'aucun item retiré, rien d’autre touché');
  }
  assert.equal((await poster({ competence: 'FACT_COMMUN', confirme: true })).status, 200);
  let p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.equal(p.competences.FACT_COMMUN, undefined);
  assert.deepEqual(p.historique.map((t) => t.gabarit), ['N1_DIST_DEV'], 'les items de la compétence sont retirés');
  assert.ok(p.competences.DIST, 'les autres restent');
  assert.ok(p.modifieLe > '2026-10-10T10:00:00.000Z');
  const avant = p.modifieLe;
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.deepEqual(p.competences, {});
  assert.deepEqual(p.historique, []);
  assert.equal(p.nomApp, 'Demo');
  assert.deepEqual(p.creature, { nom: 'Zog', stade: 2 });
  assert.equal(p.defis.records[1].justes, 5);
  assert.deepEqual(p.niveauxOuverts, [1, 2, 3]);
  // Tranche 7 : « tout » rend une version 2, la physique à zéro, aucun détour en attente.
  assert.equal(p.version, 2);
  assert.deepEqual(p.physique, {});
  assert.equal(p.routage_en_cours, null);
  assert.ok(p.modifieLe > avant, 'strictement plus récent');
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  fs.rmSync(chemin);
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
});
