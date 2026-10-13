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
