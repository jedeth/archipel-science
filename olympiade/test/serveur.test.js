// test/serveur.test.js — le serveur : connexion, garde, progression, comptes relus.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';
import { OCTETS_PAR_JOURNAL } from '../outils/journal-du-jeu.js';

/** L'heure que voit le serveur pour prolonger la session : les tests la font avancer. */
let maintenant = Date.now();

let dossier;
let dossierJeu; // le faux jeu de physique (tranche 16)
let serveur;
let base;

/** Extrait les cookies d'une réponse pour les renvoyer à la requête suivante. */
function cookiesDe(reponse) {
  return reponse.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}

/** Réunit des chaînes de cookies ; la dernière valeur d'un nom gagne. */
function fusionnerCookies(...chaines) {
  const parNom = new Map();
  for (const chaine of chaines) {
    for (const morceau of chaine.split('; ')) {
      if (!morceau) continue;
      parNom.set(morceau.split('=')[0], morceau);
    }
  }
  return [...parNom.values()].join('; ');
}

/** La première étape seule : mot de passe, et les cookies qu'elle pose (session ouverte, ou pré-session). */
async function motDePasse(identifiant, mdp, cookies = '') {
  const r = await fetch(`${base}/api/connexion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: cookies },
    body: JSON.stringify({ identifiant, motDePasse: mdp }),
    redirect: 'manual',
  });
  return { r, cookies: fusionnerCookies(cookies, cookiesDe(r)) };
}

/** La seconde étape : le code, avec les cookies de la pré-session. */
async function secondFacteur(code, cookies) {
  const r = await fetch(`${base}/api/connexion/second-facteur`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: cookies, 'user-agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile Safari/537.36' },
    body: JSON.stringify({ code }),
  });
  return { r, cookies: fusionnerCookies(cookies, cookiesDe(r)) };
}

/** Un code d'autorisation pour un élève, demandé par le parent (qui entre sans TOTP : il n'en a pas). */
async function codePour(eleve) {
  const { cookies } = await motDePasse('parent', 'papa1234');
  const r = await fetch(`${base}/api/parent/codes/${eleve}`, { method: 'POST', headers: { cookie: cookies } });
  return (await r.json()).code;
}

/**
 * Une connexion complète, comme avant la tranche sécurité : mot de passe,
 * puis, si le serveur demande un code (appareil inconnu), le code que le
 * parent génère. Rend la réponse finale et tous les cookies (session + appareil).
 */
async function connexion(identifiant, mdp) {
  const premiere = await motDePasse(identifiant, mdp);
  if (!premiere.r.ok) return premiere;
  const corps = await premiere.r.clone().json();
  if (corps.secondFacteur !== 'code') return premiere;
  return secondFacteur(await codePour(identifiant), premiere.cookies);
}

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'algebre-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify([
    { identifiant: 'eleve', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },
    { identifiant: 'eleve2', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },
    { identifiant: 'parent', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent' },
  ]));
  // Un faux jeu de physique assemblé (tranche 16) : une page et un fichier, comme le dist/ de Vite.
  dossierJeu = fs.mkdtempSync(path.join(os.tmpdir(), 'jeu-'));
  fs.mkdirSync(path.join(dossierJeu, 'assets'));
  fs.writeFileSync(path.join(dossierJeu, 'index.html'), '<!doctype html><title>Jeu de physique</title><script src="./assets/jeu.js"></script>');
  fs.writeFileSync(path.join(dossierJeu, 'assets', 'jeu.js'), 'console.log("jeu");');
  // Le service worker de la copie hors ligne (route A, 15/12/2026), écrit par le build du jeu.
  fs.writeFileSync(path.join(dossierJeu, 'sw.js'), 'self.addEventListener("fetch", () => {});');
  // L'installation (route A, H2, 20/12/2026) : le manifeste et une icône, comme dans dist/.
  fs.writeFileSync(path.join(dossierJeu, 'manifest.webmanifest'), JSON.stringify({ name: 'Archipel science', icons: [{ src: 'icones/icone-192.png' }] }));
  fs.mkdirSync(path.join(dossierJeu, 'icones'));
  fs.writeFileSync(path.join(dossierJeu, 'icones', 'icone-192.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  // La limite d'essais (08/12/2026) est HAUTE ici : ces essais enchaînent exprès des échecs
  // (codes faux, TOTP faux), tous depuis 127.0.0.1, sur un même serveur. Avec la vraie limite,
  // les premiers bloqueraient les suivants. Elle a ses propres essais, sur un serveur à elle
  // (test/sessions-et-en-tetes.test.js).
  const app = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0, horloge: () => maintenant, dossierJeu, limiteEssais: { echecs: 1000, fenetreMs: 15 * 60 * 1000 } });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur.close();
  fs.rmSync(dossier, { recursive: true, force: true });
  fs.rmSync(dossierJeu, { recursive: true, force: true }); // oublié jusqu'au 08/12 : un /tmp/jeu-* par lancement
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
    headers: { cookie: cookies, 'Content-Type': 'application/json', 'X-Progression-Compte': 'eleve' },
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

test('l’accueil, depuis le retrait de l’ancienne appli (23/12/2026) : « / » et « /exercices » mènent l’élève au jeu (retour « / »), le parent à sa page', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const vers = async (adresse, qui = cookies) => {
    const r = await fetch(`${base}${adresse}`, { headers: { cookie: qui }, redirect: 'manual' });
    assert.equal(r.status, 302, adresse);
    return r.headers.get('location');
  };
  assert.equal(await vers('/'), '/jeu-physique/?retour=/');
  // « /exercices » reste vivante (favoris, icônes installées) : elle mène au jeu, avec ou sans question.
  assert.equal(await vers('/exercices'), '/jeu-physique/?retour=/');
  assert.equal(await vers('/exercices?autre=1'), '/jeu-physique/?retour=/');
  // « ?geste=DIST » (l'ancienne porte) : le jeu ouvre la série de l'étape de cette compétence.
  assert.equal(await vers('/?geste=DIST'), '/jeu-physique/?retour=/&geste=DIST');
  assert.equal(await vers('/exercices?geste=IR_DIFF&retour=%2Fjeu-physique%2F'), '/jeu-physique/?retour=/&geste=IR_DIFF');
  assert.equal(await vers('/?geste=<script>'), '/jeu-physique/?retour=/', 'une compétence mal formée n’est pas recopiée');
  // Le jeu sans adresse de retour reçoit la sienne.
  assert.equal(await vers('/jeu-physique/'), '/jeu-physique/?retour=/');
  const parent = (await connexion('parent', 'papa1234')).cookies;
  assert.equal(await vers('/', parent), '/parent');
  assert.equal(await vers('/exercices', parent), '/parent');
  assert.equal(await vers('/exercices?apercu=eleve2', parent), '/apercu/eleve2/');
  assert.equal(await vers('/?apercu=eleve2', parent), '/apercu/eleve2/');
});

test('l’aperçu d’un enfant dans le jeu (14/12/2026) : « /apercu/come/… » sert sa progression au parent, et à lui seul', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  fs.writeFileSync(path.join(dossier, 'progression', 'eleve2.json'), JSON.stringify({ version: 1, validees: { DIST: '2026-10-10T10:00:00.000Z' } }));
  const progression = await fetch(`${base}/apercu/eleve2/api/progression`, { headers: { cookie: parent } });
  assert.equal(progression.status, 200);
  assert.deepEqual((await progression.json()).validees, { DIST: '2026-10-10T10:00:00.000Z' });
  const compte = await (await fetch(`${base}/apercu/eleve2/api/compte`, { headers: { cookie: parent } })).json();
  assert.equal(compte.role, 'parent');
  assert.equal(compte.apercu, 'eleve2');
  assert.equal((await fetch(`${base}/apercu/eleve2/api/journal`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: '{}' })).status, 403);
  // Depuis le retrait de l'ancienne appli (23/12/2026), « /apercu/eleve2/ » ouvre le jeu en aperçu.
  const retour = await fetch(`${base}/apercu/eleve2/`, { headers: { cookie: parent }, redirect: 'manual' });
  assert.equal(retour.status, 302);
  assert.equal(retour.headers.get('location'), '/jeu-physique/?retour=/apercu/eleve2/');
  // L'aperçu n'écrit rien : ni progression, ni copie de l'ancienne page (ces routes n'existent pas sous /apercu).
  assert.equal((await fetch(`${base}/apercu/eleve2/api/progression`, { method: 'PUT', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: '{}' })).status, 404);
  assert.equal((await fetch(`${base}/apercu/inconnu/api/progression`, { headers: { cookie: parent } })).status, 404);
  // Un élève n'y a pas accès : retour à l'accueil.
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  const refus = await fetch(`${base}/apercu/eleve2/api/progression`, { headers: { cookie: eleve }, redirect: 'manual' });
  assert.equal(refus.status, 302);
  assert.equal(refus.headers.get('location'), '/');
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
  const entetes = (base) => ({ cookie: cookies, 'Content-Type': 'application/json', 'X-Progression-Base': base, 'X-Progression-Compte': 'parent' });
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

// ── Relecture de la tâche 12 : la page dit pour quel compte elle enregistre ──
// Sur un appareil partagé, l'écran de Côme peut rester affiché (autre onglet,
// page ressortie de la réserve du navigateur) alors que la session est passée
// à Saul. Sans ce garde-fou, son enregistrement partait dans le fichier de
// Saul. La page annonce donc son compte dans X-Progression-Compte, et le
// serveur refuse (403, « autre-compte ») si ce n'est pas celui de la session.
test('PUT refuse une progression annoncée pour un autre compte, et n’écrit rien', async () => {
  const { cookies } = await connexion('eleve2', 'secret123');
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  fs.rmSync(chemin, { force: true }); // un compte neuf : le cas où toute la progression de l'autre aurait été écrite
  const entetes = (compte, base = '') => ({ cookie: cookies, 'Content-Type': 'application/json', 'X-Progression-Base': base, ...(compte === null ? {} : { 'X-Progression-Compte': compte }) });
  const corps = (date) => JSON.stringify({ version: 2, modifieLe: date, serie: 9, competences: {}, historique: [], sessions: [], validees: { DIST: '2026-11-20T10:00:00.000Z' } });
  // La page de « eleve », restée affichée, enregistre sous la session de « eleve2 ».
  let r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes('eleve'), body: corps('T1') });
  assert.equal(r.status, 403);
  assert.equal((await r.json()).erreur, 'autre-compte');
  assert.equal(fs.existsSync(chemin), false, 'rien n’est écrit dans le compte de la session');
  // Le bon compte : accepté.
  r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes('eleve2'), body: corps('T1') });
  assert.equal(r.status, 200);
  // Un fichier existe maintenant : l'autre compte est refusé AVANT le contrôle de la base
  // (un 409 lui rendrait la progression de « eleve2 », et la page y mêlerait la sienne).
  r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes('eleve', 'T0'), body: corps('T2') });
  assert.equal(r.status, 403);
  assert.equal(JSON.parse(fs.readFileSync(chemin, 'utf8')).modifieLe, 'T1');
  // Un en-tête vide n'est pas « rien d'annoncé » : il ne désigne pas le compte de la session.
  r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes('', 'T1'), body: corps('T2') });
  assert.equal(r.status, 403);
  // Rien d'annoncé : refusé depuis le 08/12/2026 (audit, C4). Avant, les pages d'avant le
  // 28/11, qui n'annonçaient rien, enregistraient encore ; elles n'ont plus de session valable.
  r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes(null, 'T1'), body: corps('T2') });
  assert.equal(r.status, 400);
  assert.equal(JSON.parse(fs.readFileSync(chemin, 'utf8')).modifieLe, 'T1', 'rien d’écrit');
  fs.rmSync(chemin, { force: true });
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
    validees: { DIST: '2026-10-10T10:00:00.000Z', FACT_COMMUN: '2026-10-10T10:01:00.000Z' },
  };
}

test('rôles : /parent et /api/parent/* sont réservés au parent (Review Focus 1)', async () => {
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const r = await fetch(`${base}/parent`, { headers: { cookie: eleve }, redirect: 'manual' });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/');
  // L'ancienne adresse mène à « /parent » (une adresse par page, 08/12/2026), qui renvoie l'élève.
  const ancienne = await fetch(`${base}/parent.html`, { headers: { cookie: eleve }, redirect: 'manual' });
  assert.equal(ancienne.headers.get('location'), '/parent');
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

// ── 23/12/2026 : les devoirs dans le jeu (PROCHAINE-TRANCHE.md partie C) ──────────────────────────
test('devoirs : des chapitres du jeu, à côté des niveaux ou à leur place ; l’élève reçoit l’avancement, réponses du jeu comprises', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const poster = (corps) => fetch(`${base}/api/parent/devoirs/eleve`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  assert.equal((await poster({ niveaux: [], chapitres: ['inconnu'], nombre: 5, echeance: '2099-01-01' })).status, 400, 'chapitre inconnu');
  assert.equal((await poster({ niveaux: [], chapitres: ['4e-puissances', '4e-puissances'], nombre: 5, echeance: '2099-01-01' })).status, 400, 'chapitre en double');
  assert.equal((await poster({ niveaux: [], chapitres: [], nombre: 5, echeance: '2099-01-01' })).status, 400, 'ni niveau ni chapitre');
  const r = await poster({ niveaux: [], chapitres: ['2nde-litteral'], nombre: 5, echeance: '2099-01-01' });
  assert.equal(r.status, 201);
  const deChapitre = await r.json();
  assert.deepEqual([deChapitre.niveaux, deChapitre.chapitres], [[], ['2nde-litteral']]);
  const deNiveau = await (await poster({ niveaux: [4], nombre: 5, echeance: '2099-01-01' })).json();
  assert.equal(deNiveau.chapitres, undefined, 'un devoir sans chapitre s’écrit comme avant');
  // Deux réponses du jeu, après la création des devoirs : lit2-carre-plus (IR_CARRE_PLUS, niveau 4, et le
  // chapitre « 2nde-litteral »), et une réponse de l'appli au niveau 4.
  const apres = new Date(Date.now() + 1000).toISOString();
  fs.writeFileSync(path.join(dossier, 'progression', 'eleve.json'), JSON.stringify({ version: 2, competences: {}, historique: [
    { gabarit: 'lit2-carre-plus', coefficients: {}, juste: true, code: null, temps: 1, date: apres, forme: 'nue', competences: ['lit2-carre-plus', 'IR_CARRE_PLUS'] },
    { gabarit: 'N4_CARRE_PLUS_DEV', coefficients: {}, juste: false, code: 'DP_OUBLIE', temps: 1, date: apres, forme: 'nue' },
  ] }));
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  const vus = await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve } })).json();
  const chapitre = vus.find((d) => d.id === deChapitre.id), niveau = vus.find((d) => d.id === deNiveau.id);
  assert.equal(chapitre.avancement.fait, 1, 'le chapitre compte la réponse du jeu, pas celle de l’appli');
  assert.equal(chapitre.libelle.startsWith('Le calcul littéral · 5 exercices avant le '), true, chapitre.libelle);
  assert.deepEqual(chapitre.admises, []);
  assert.equal(niveau.avancement.fait, 2, 'le niveau compte les deux');
  assert.deepEqual(niveau.admises, ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF']);
  fs.rmSync(path.join(dossier, 'devoirs', 'eleve.json'), { force: true });
  fs.rmSync(path.join(dossier, 'progression', 'eleve.json'), { force: true });
});

// ── 23/12/2026 : un devoir fini le reste (PROCHAINE-TRANCHE.md § 1) ───────────────────────────────
test('un devoir fini le reste : 190, puis 200 autres réponses ne le font pas retomber ; 250 réponses déposées d’un coup comptent toutes', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const poster = async (corps) => (await fetch(`${base}/api/parent/devoirs/eleve`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })).json();
  const devoir = await poster({ niveaux: [4], nombre: 20, echeance: '2099-01-01' });
  const debut = Date.parse(devoir.creeLe) + 1000;
  // Une réponse du jeu : dans le périmètre (IR_CARRE_PLUS, niveau 4), ou dehors (les vecteurs).
  const ligne = (i, dedans) => ({ gabarit: dedans ? 'lit2-carre-plus' : 'vec-somme', coefficients: {}, juste: true, code: null, temps: 1, date: new Date(debut + i * 1000).toISOString(), forme: 'nue', competences: dedans ? ['lit2-carre-plus', 'IR_CARRE_PLUS'] : ['vec-somme'] });
  const historique = [];
  const ecrire = (extra = {}) => fs.writeFileSync(path.join(dossier, 'progression', 'eleve.json'), JSON.stringify({ version: 2, competences: {}, historique: historique.slice(-200), ...extra }));
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  const lire = async () => (await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve } })).json()).find((d) => d.id === devoir.id);
  for (let i = 0; i < 20; i++) historique.push(ligne(i, true));
  ecrire();
  let vu = await lire();
  assert.deepEqual([vu.avancement.fait, vu.avancement.etat], [20, 'fait']);
  const faitLe = vu.faitLe;
  assert.equal(faitLe, historique[19].date, 'la date de la vingtième réponse');
  // 190 autres réponses : l'historique (200) n'en garde plus que 10 du devoir.
  for (let i = 20; i < 210; i++) historique.push(ligne(i, false));
  ecrire();
  vu = await lire();
  assert.deepEqual([vu.avancement.fait, vu.avancement.etat, vu.faitLe], [20, 'fait', faitLe], 'pas 10 sur 20, en retard');
  // 200 autres encore : plus aucune réponse du devoir dans l'historique.
  for (let i = 210; i < 410; i++) historique.push(ligne(i, false));
  ecrire();
  vu = await lire();
  assert.deepEqual([vu.avancement.fait, vu.avancement.etat, vu.faitLe], [20, 'fait', faitLe], 'pas 0 sur 20');
  // La page du parent voit le meilleur compte et la date de fin.
  const pourLeParent = (await (await fetch(`${base}/api/parent/devoirs/eleve`, { headers: { cookie: parent } })).json()).find((d) => d.id === devoir.id);
  assert.deepEqual([pourLeParent.meilleur, pourLeParent.faitLe], [20, faitLe]);

  // 250 réponses faites hors ligne, déposées d'un coup par le jeu : 60 dans le périmètre d'un devoir de 100,
  // puis 190 dehors. L'historique (200) n'en garde que 10 du devoir ; le compte du jeu (« comptesDesDevoirs »)
  // les a toutes.
  const grand = await poster({ niveaux: [4], nombre: 100, echeance: '2099-01-01' });
  const debut2 = Date.parse(grand.creeLe) + 1000;
  const lot = Array.from({ length: 250 }, (_, i) => ({ ...ligne(0, i < 60), date: new Date(debut2 + i * 1000).toISOString() }));
  const actuelle = JSON.parse(fs.readFileSync(path.join(dossier, 'progression', 'eleve.json'), 'utf8'));
  const entetes = { cookie: eleve, 'Content-Type': 'application/json', 'X-Progression-Compte': 'eleve', 'X-Progression-Base': actuelle.modifieLe ?? '' };
  const r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: entetes, body: JSON.stringify({ version: 2, modifieLe: 'T-lot', competences: {}, historique: lot.slice(-200), comptesDesDevoirs: { [grand.id]: 60 } }) });
  assert.equal(r.status, 200);
  const garde = JSON.parse(fs.readFileSync(path.join(dossier, 'devoirs', 'eleve.json'), 'utf8')).find((d) => d.id === grand.id);
  assert.equal(garde.meilleur, 60, 'compté au dépôt, avant toute lecture (l’historique n’en montre que 10)');
  vu = (await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve } })).json()).find((d) => d.id === grand.id);
  assert.deepEqual([vu.avancement.fait, vu.avancement.etat], [60, 'en cours']);
  fs.rmSync(path.join(dossier, 'devoirs', 'eleve.json'), { force: true });
  fs.rmSync(path.join(dossier, 'progression', 'eleve.json'), { force: true });
});

// ── 23/12/2026 : le retrait de l'ancienne appli, la copie qu'elle a laissée en attente ──────────────
test('la copie de l’ancienne page des exercices : réunie avec celle du serveur, comme la page le faisait ; rien ne se perd', async () => {
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve.json');
  const tentative = (date) => ({ juste: true, code: null, temps: 1, mode: 'trous', date, forme: 'nue' });
  const ligne = (gabarit, date) => ({ gabarit, coefficients: {}, juste: true, code: null, temps: 1, date, forme: 'nue' });
  const prog = (modifieLe, dates, plus = {}) => ({ version: 2, modifieLe, serie: 0, competences: { DIST: { tentatives: dates.map(tentative) } }, historique: dates.map((d) => ligne('N1_DIST_DEV', d)), sessions: [], niveauxOuverts: [1], validees: {}, ...plus });
  const deposer = (corps, compte = 'eleve') => fetch(`${base}/api/progression/copie-de-l-appli`, { method: 'POST', headers: { cookie: eleve, 'Content-Type': 'application/json', 'X-Progression-Compte': compte }, body: JSON.stringify(corps) });

  // La copie est la plus récente : elle gagne (son nom, son dragon) et reçoit les réponses du serveur.
  fs.writeFileSync(chemin, JSON.stringify(prog('2026-12-10T10:00:00.000Z', ['2026-12-10T09:00:00.000Z'], { validees: { SIGNE: '2026-12-10T09:00:00.000Z' } })));
  let r = await deposer(prog('2026-12-11T10:00:00.000Z', ['2026-12-11T09:00:00.000Z'], { nomApp: 'Mon appli', creature: { nom: 'Pif', stade: 3 }, defis: { records: { N1: 12 }, parties: [] } }));
  assert.equal(r.status, 200);
  let p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.deepEqual(p.historique.map((t) => t.date), ['2026-12-10T09:00:00.000Z', '2026-12-11T09:00:00.000Z']);
  assert.deepEqual([p.nomApp, p.creature, p.defis.records], ['Mon appli', { nom: 'Pif', stade: 3 }, { N1: 12 }]);
  assert.ok(p.validees.SIGNE, 'l’étape validée au serveur n’est pas perdue');
  assert.deepEqual(await r.json(), p);

  // La copie est plus ancienne : le serveur gagne, et reçoit ses réponses.
  fs.writeFileSync(chemin, JSON.stringify(prog('2026-12-20T10:00:00.000Z', ['2026-12-20T09:00:00.000Z'], { nomApp: 'Le nom du serveur' })));
  r = await deposer(prog('2026-12-11T10:00:00.000Z', ['2026-12-11T09:00:00.000Z'], { nomApp: 'Vieux nom' }));
  p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.deepEqual(p.historique.map((t) => t.date), ['2026-12-11T09:00:00.000Z', '2026-12-20T09:00:00.000Z']);
  assert.equal(p.nomApp, 'Le nom du serveur');

  // Une copie d'avant une remise à neuf ne gagne pas, même plus récente, et ne ramène rien d'effacé.
  fs.writeFileSync(chemin, JSON.stringify(prog('2026-12-21T10:00:00.000Z', [], { neuveDepuis: '2026-12-21T08:00:00.000Z' })));
  r = await deposer(prog('2026-12-22T10:00:00.000Z', ['2026-12-20T09:00:00.000Z'], { nomApp: 'Avant la remise' }));
  p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.deepEqual(p.historique, []);
  assert.notEqual(p.nomApp, 'Avant la remise');

  // Un autre compte, une copie qui n'est pas une progression : refusées.
  assert.equal((await deposer(prog('x', []), 'autre')).status, 403);
  assert.equal((await fetch(`${base}/api/progression/copie-de-l-appli`, { method: 'POST', headers: { cookie: eleve, 'Content-Type': 'application/json', 'X-Progression-Compte': 'eleve' }, body: '[1]' })).status, 400);
  fs.rmSync(chemin, { force: true });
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
  // Depuis le 23/12/2026, l'élève reçoit aussi ce que le jeu ne sait pas calculer seul (libellé, compétences
  // admises, avancement, instant du compte) ; le devoir lui-même est le même.
  const vus = await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve2 } })).json();
  assert.deepEqual(vus.map(({ libelle, admises, avancement, luLe, ...d }) => d), [modifie]);
  assert.deepEqual(vus[0].admises, ['FACT_COMMUN']);
  assert.equal(vus[0].avancement.etat, 'clos');
  assert.match(vus[0].libelle, /^Niveau 3 · 10 exercices avant le /);
  assert.ok(Number.isFinite(Date.parse(vus[0].luLe)));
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
    // (Tranche E2 : la marque d'effacement datée, voir l'essai « réinitialiser : une marque ».)
    const { modifieLe, effacements, ...apres } = JSON.parse(fs.readFileSync(chemin, 'utf8'));
    const { modifieLe: _, ...avant } = progressionDemo();
    assert.deepEqual(apres, avant, 'aucun item retiré, rien d’autre touché');
    assert.deepEqual(effacements, { competences: { G_ISOLER_CARRE: modifieLe } });
  }
  assert.equal((await poster({ competence: 'FACT_COMMUN', confirme: true })).status, 200);
  let p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.equal(p.competences.FACT_COMMUN, undefined);
  assert.deepEqual(p.historique.map((t) => t.gabarit), ['N1_DIST_DEV'], 'les items de la compétence sont retirés');
  assert.ok(p.competences.DIST, 'les autres restent');
  // Tranche 18 : une étape dorée de la carte le reste, même quand sa fenêtre est vidée.
  assert.deepEqual(p.validees, progressionDemo().validees);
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
  // Tranche 18 : « tout » garde aussi les étapes dorées (ce qui a été gagné reste).
  assert.deepEqual(p.validees, progressionDemo().validees);
  assert.ok(p.modifieLe > avant, 'strictement plus récent');
  // Un fichier d’avant la tranche 18, ou un `validees` abîmé : « tout » rend un objet vide, jamais autre chose.
  for (const abime of [undefined, null, [], 'oui', 3]) {
    fs.writeFileSync(chemin, JSON.stringify({ ...progressionDemo(), validees: abime }));
    assert.equal((await poster({ tout: true, confirme: true })).status, 200);
    assert.deepEqual(JSON.parse(fs.readFileSync(chemin, 'utf8')).validees, {}, JSON.stringify(abime));
  }
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  fs.rmSync(chemin);
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
});

test('réinitialiser : « tout » garde la date de la remise à neuf, et n’en invente pas', async () => {
  // outils/compte.js date la remise à neuf d'un compte dans « neuveDepuis ». Si « Tout
  // réinitialiser » perdait ce champ, un appareil resté sur une vieille copie ramènerait
  // ses étapes dorées d'avant.
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  const poster = (corps) => fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  fs.writeFileSync(chemin, JSON.stringify({ ...progressionDemo(), neuveDepuis: '2026-12-04T15:00:00.000Z' }));
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  assert.equal(JSON.parse(fs.readFileSync(chemin, 'utf8')).neuveDepuis, '2026-12-04T15:00:00.000Z');
  assert.equal((await poster({ competence: 'FACT_COMMUN', confirme: true })).status, 200);
  assert.equal(JSON.parse(fs.readFileSync(chemin, 'utf8')).neuveDepuis, '2026-12-04T15:00:00.000Z');
  // Un compte d'enfant n'a pas ce champ : il n'apparaît pas.
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  assert.equal('neuveDepuis' in JSON.parse(fs.readFileSync(chemin, 'utf8')), false);
  // Un champ abîmé n'est pas recopié.
  fs.writeFileSync(chemin, JSON.stringify({ ...progressionDemo(), neuveDepuis: 'zzz' }));
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  assert.equal('neuveDepuis' in JSON.parse(fs.readFileSync(chemin, 'utf8')), false);
  fs.rmSync(chemin);
});

test('réinitialiser : une marque datée dit ce qui a été effacé, pour qu’une vieille copie ne le ramène pas (tranche E2)', async () => {
  // Depuis la tranche E2, l'appli réunit les réponses de deux copies qui ont divergé
  // (reunirReponses, client/js/adaptatif.js). Sans marque, une copie restée ouverte
  // rapporterait au serveur les réponses que le parent vient d'effacer.
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  const poster = (corps) => fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  const lire = () => JSON.parse(fs.readFileSync(chemin, 'utf8'));
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  // Une compétence : sa marque, à la date de la réinitialisation.
  assert.equal((await poster({ competence: 'FACT_COMMUN', confirme: true })).status, 200);
  let p = lire();
  assert.deepEqual(p.effacements, { competences: { FACT_COMMUN: p.modifieLe } });
  const premiere = p.modifieLe;
  // Une seconde compétence : les deux marques restent.
  assert.equal((await poster({ competence: 'DIST', confirme: true })).status, 200);
  p = lire();
  assert.deepEqual(p.effacements, { competences: { FACT_COMMUN: premiere, DIST: p.modifieLe } });
  // Tout : une seule marque, « tout », qui couvre les précédentes.
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  p = lire();
  assert.deepEqual(p.effacements, { tout: p.modifieLe });
  // Une compétence après « tout » : la marque « tout » reste.
  const toutLe = p.modifieLe;
  assert.equal((await poster({ competence: 'DIST', confirme: true })).status, 200);
  p = lire();
  assert.deepEqual(p.effacements, { tout: toutLe, competences: { DIST: p.modifieLe } });
  // Une marque abîmée dans le fichier n'est pas recopiée : la nouvelle repart d'un objet propre.
  for (const abime of ['oui', 3, [], { competences: 'x' }, { tout: 42, competences: [] }]) {
    fs.writeFileSync(chemin, JSON.stringify({ ...progressionDemo(), effacements: abime }));
    assert.equal((await poster({ competence: 'FACT_COMMUN', confirme: true })).status, 200);
    p = lire();
    assert.deepEqual(p.effacements, { competences: { FACT_COMMUN: p.modifieLe } }, JSON.stringify(abime));
  }
  fs.rmSync(chemin);
});

// ── Tranche sécurité : appareils de confiance et second facteur ─────────────
import { totp, hotp, decoderBase32, encoderBase32, signerAppareil } from '../outils/securite.js';

const SECRET_TOTP = encoderBase32(Buffer.from('12345678901234567890', 'ascii'));

/** Ajoute un parent avec TOTP et deux codes de secours au fichier des comptes. */
function ajouterParentTotp() {
  const chemin = path.join(dossier, 'comptes.json');
  const comptes = JSON.parse(fs.readFileSync(chemin, 'utf8')).filter((c) => c.identifiant !== 'parent2');
  comptes.push({
    identifiant: 'parent2', hachage: bcrypt.hashSync('maman1234', 4), role: 'parent',
    totp: { secret: SECRET_TOTP, creeLe: '2026-11-05T00:00:00.000Z', dernierPas: 0 },
    codesSecours: [bcrypt.hashSync('aaaa-bbbb', 4), bcrypt.hashSync('cccc-dddd', 4)],
  });
  fs.writeFileSync(chemin, JSON.stringify(comptes));
}

const lireFichierAppareils = () => JSON.parse(fs.readFileSync(path.join(dossier, 'appareils.json'), 'utf8'));

test('appareil inconnu : le mot de passe juste ne donne pas de session, il demande un code (Review Focus 3)', async () => {
  const { r, cookies } = await motDePasse('eleve2', 'secret123');
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { secondFacteur: 'code' });
  assert.ok(!cookiesDe(r).includes('appareil_'), 'pas de cookie d’appareil avant le second facteur');
  assert.equal((await fetch(`${base}/api/progression`, { headers: { cookie: cookies } })).status, 401, 'la pré-session n’ouvre rien');
  assert.equal((await fetch(`${base}/api/compte`, { headers: { cookie: cookies } })).status, 401);
});

test('code enfant : rendu une fois au parent, haché dans le fichier ; cinq erreurs le tuent, un bon code ensuite est refusé (Review Focus 4, 6)', async () => {
  const code = await codePour('eleve2');
  assert.match(code, /^\d{6}$/);
  const fichier = lireFichierAppareils();
  const entree = fichier.codes.find((c) => c.compte === 'eleve2');
  assert.ok(entree && !JSON.stringify(fichier).includes(code), 'le fichier ne contient pas le code en clair');
  let { cookies } = await motDePasse('eleve2', 'secret123');
  const faux = code === '000000' ? '111111' : '000000';
  for (let i = 1; i <= 4; i++) {
    const essai = await secondFacteur(faux, cookies);
    cookies = essai.cookies; // comme un navigateur : la pré-session mise à jour revient
    assert.equal(essai.r.status, 401);
    assert.equal((await essai.r.json()).essaisRestants, 5 - i);
    assert.equal(lireFichierAppareils().codes.find((c) => c.compte === 'eleve2').essais, i, 'le compteur est dans le fichier');
  }
  const cinquieme = await secondFacteur(faux, cookies);
  assert.equal(cinquieme.r.status, 401);
  assert.equal((await cinquieme.r.json()).recommencer, true, 'retour au mot de passe');
  assert.equal(lireFichierAppareils().codes.some((c) => c.compte === 'eleve2'), false, 'le code est mort');
  // Même avec une pré-session neuve, le bon code ne vaut plus rien.
  const neuve = await motDePasse('eleve2', 'secret123');
  assert.equal((await secondFacteur(code, neuve.cookies)).r.status, 401);
});

test('bon code : appareil créé, cookie posé, session ouverte ; connexion suivante directe ; cookie d’un autre compte ou falsifié → code (Review Focus 2, 5)', async () => {
  const avant = lireFichierAppareils().appareils.filter((a) => a.compte === 'eleve2').length;
  const premiere = await motDePasse('eleve2', 'secret123');
  const code = await codePour('eleve2');
  const { r, cookies } = await secondFacteur(code, premiere.cookies);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { identifiant: 'eleve2', role: 'eleve' });
  assert.ok(cookies.includes('appareil_eleve2='), 'le cookie d’appareil, au nom du compte');
  assert.equal((await fetch(`${base}/api/compte`, { headers: { cookie: cookies } })).status, 200);
  const appareil = lireFichierAppareils().appareils.filter((a) => a.compte === 'eleve2').at(-1);
  assert.ok(appareil);
  assert.equal(lireFichierAppareils().appareils.filter((a) => a.compte === 'eleve2').length, avant + 1);
  assert.equal(appareil.nom, 'Android · Chrome');
  assert.equal(lireFichierAppareils().codes.some((c) => c.compte === 'eleve2'), false, 'le code a servi une fois');
  // Connexion suivante, avec le cookie d'appareil seul (sans session) : directe.
  const cookieAppareil = cookies.split('; ').find((c) => c.startsWith('appareil_eleve2='));
  const directe = await motDePasse('eleve2', 'secret123', cookieAppareil);
  assert.deepEqual(await directe.r.json(), { identifiant: 'eleve2', role: 'eleve' });
  assert.ok(cookiesDe(directe.r).includes('appareil_eleve2='), 'le cookie est reposé');
  // Le même cookie présenté sous le nom d'un autre compte : second facteur (l'id est lié au compte).
  const autre = await motDePasse('eleve', 'secret123', cookieAppareil.replace('appareil_eleve2=', 'appareil_eleve='));
  assert.deepEqual(await autre.r.json(), { secondFacteur: 'code' });
  assert.equal(lireFichierAppareils().appareils.filter((a) => a.compte === 'eleve2').length, avant + 1, 'l’appareil d’eleve2 n’a pas bougé');
  // Signature fausse, autre secret, tronqué : second facteur.
  const id = appareil.id;
  for (const faux of [`appareil_eleve2=${id}.${'0'.repeat(64)}`, `appareil_eleve2=${signerAppareil(id, 'autre')}`, `appareil_eleve2=${cookieAppareil.slice('appareil_eleve2='.length, -1)}`]) {
    assert.deepEqual(await (await motDePasse('eleve2', 'secret123', faux)).r.json(), { secondFacteur: 'code' }, faux.slice(0, 30));
  }
});

test('la page parent liste les appareils (sans code), les retire ; un appareil retiré redemande un code', async () => {
  const { cookies: eleveCookies } = await connexion('eleve', 'secret123');
  const cookieAppareil = eleveCookies.split('; ').find((c) => c.startsWith('appareil_eleve='));
  const parent = await motDePasse('parent', 'papa1234');
  const liste = await (await fetch(`${base}/api/parent/appareils`, { headers: { cookie: parent.cookies } })).json();
  // L'appareil de CE cookie (les tests précédents en ont créé d'autres pour « eleve »).
  const idCookie = cookieAppareil.slice('appareil_eleve='.length).split('.')[0];
  const mien = liste.appareils.find((a) => a.compte === 'eleve' && a.id === idCookie);
  assert.ok(mien && mien.nom && mien.creeLe && mien.dernierUsage);
  assert.equal(mien.courant, false);
  assert.ok(!('code' in liste) && !('codes' in liste));
  // Un élève n'a pas ces routes (vérifié AVANT le retrait : après, sa session est morte).
  assert.equal((await fetch(`${base}/api/parent/appareils`, { headers: { cookie: eleveCookies } })).status, 403);
  assert.equal((await fetch(`${base}/api/parent/appareils/inconnu`, { method: 'DELETE', headers: { cookie: parent.cookies } })).status, 404);
  assert.equal((await fetch(`${base}/api/parent/appareils/${mien.id}`, { method: 'DELETE', headers: { cookie: parent.cookies } })).status, 200);
  // Depuis le 08/12/2026, retirer l'appareil coupe aussi la session ouverte dessus (audit, A2).
  assert.equal((await fetch(`${base}/api/compte`, { headers: { cookie: eleveCookies } })).status, 401);
  assert.deepEqual(await (await motDePasse('eleve', 'secret123', cookieAppareil)).r.json(), { secondFacteur: 'code' });
});

test('parent sans TOTP : entre comme avant, avec l’avertissement ; parent avec TOTP : code juste, rejeu refusé, code de secours consommé (Review Focus 1)', async () => {
  const sans = await motDePasse('parent', 'papa1234');
  assert.deepEqual(await sans.r.json(), { identifiant: 'parent', role: 'parent' });
  const compte = await (await fetch(`${base}/api/compte`, { headers: { cookie: sans.cookies } })).json();
  assert.equal(compte.avertissement, 'totp');

  ajouterParentTotp();
  const premiere = await motDePasse('parent2', 'maman1234');
  assert.deepEqual(await premiere.r.json(), { secondFacteur: 'totp' });
  const code = totp(SECRET_TOTP, maintenant);
  const { r, cookies } = await secondFacteur(code, premiere.cookies);
  assert.deepEqual(await r.json(), { identifiant: 'parent2', role: 'parent' });
  const compte2 = await (await fetch(`${base}/api/compte`, { headers: { cookie: cookies } })).json();
  assert.equal(compte2.avertissement, undefined);
  // Le même code, rejoué sur une pré-session neuve : refusé (dernierPas écrit dans le fichier).
  const rejeu = await motDePasse('parent2', 'maman1234');
  assert.equal((await secondFacteur(code, rejeu.cookies)).r.status, 401);
  const comptes = JSON.parse(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8'));
  assert.equal(comptes.find((c) => c.identifiant === 'parent2').totp.dernierPas, Math.floor(maintenant / 1000 / 30));
  // Un code de secours : accepté une fois.
  const secours = await secondFacteur('aaaa-bbbb', rejeu.cookies);
  assert.equal(secours.r.status, 200);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8')).find((c) => c.identifiant === 'parent2').codesSecours.length, 1);
  const encore = await motDePasse('parent2', 'maman1234');
  assert.equal((await secondFacteur('aaaa-bbbb', encore.cookies)).r.status, 401, 'consommé');
  // Le pas suivant passe (la fenêtre avance avec l'horloge).
  maintenant += 60 * 1000;
  const suivant = await secondFacteur(hotp(decoderBase32(SECRET_TOTP), Math.floor(maintenant / 1000 / 30)), encore.cookies);
  assert.equal(suivant.r.status, 200);
  // Le parent voit son propre appareil comme « courant ».
  const liste = await (await fetch(`${base}/api/parent/appareils`, { headers: { cookie: suivant.cookies } })).json();
  assert.ok(liste.appareils.some((a) => a.compte === 'parent2' && a.courant));
});

test('pré-session expirée : 401 et on recommence ; cinq TOTP faux : on recommence', async () => {
  ajouterParentTotp();
  const premiere = await motDePasse('parent2', 'maman1234');
  maintenant += 11 * 60 * 1000;
  const tard = await secondFacteur(totp(SECRET_TOTP, maintenant), premiere.cookies);
  assert.equal(tard.r.status, 401);
  assert.equal((await tard.r.json()).recommencer, true);
  let { cookies } = await motDePasse('parent2', 'maman1234');
  for (let i = 1; i <= 4; i++) {
    const essai = await secondFacteur('000000', cookies);
    cookies = essai.cookies;
    assert.equal(essai.r.status, 401);
  }
  const cinquieme = await secondFacteur('000000', cookies);
  assert.equal((await cinquieme.r.json()).recommencer, true);
  assert.equal((await secondFacteur(totp(SECRET_TOTP, maintenant), cinquieme.cookies)).r.status, 401, 'la pré-session est effacée');
});

// ── Relecture : les Important reproduits ────────────────────────────────────
test('Important 1 : un appareil partagé entre deux enfants reste connu pour chacun (un cookie par compte)', async () => {
  // Saül, puis Côme, puis Saül, dans le MÊME navigateur : la troisième connexion est directe.
  let navigateur = '';
  const saul = await connexion('eleve', 'secret123');
  navigateur = fusionnerCookies(navigateur, saul.cookies);
  const come1 = await motDePasse('eleve2', 'secret123', navigateur);
  assert.deepEqual(await come1.r.json(), { secondFacteur: 'code' }, 'Côme est inconnu ici');
  const come2 = await secondFacteur(await codePour('eleve2'), come1.cookies);
  assert.equal(come2.r.status, 200);
  navigateur = fusionnerCookies(navigateur, come2.cookies);
  const retour = await motDePasse('eleve', 'secret123', navigateur);
  assert.deepEqual(await retour.r.json(), { identifiant: 'eleve', role: 'eleve' }, 'Saül revient sans code');
  const encore = await motDePasse('eleve2', 'secret123', navigateur);
  assert.deepEqual(await encore.r.json(), { identifiant: 'eleve2', role: 'eleve' }, 'Côme aussi');
});

test('Important 2 : cinq TOTP faux bloquent le compte dix minutes, même en rejouant le cookie de pré-session ou en parallèle', async () => {
  ajouterParentTotp();
  const premiere = await motDePasse('parent2', 'maman1234');
  // Douze essais avec le MÊME cookie (celui rendu par /api/connexion), sans jamais renvoyer le cookie mis à jour.
  const essais = await Promise.all(Array.from({ length: 12 }, () => secondFacteur('000000', premiere.cookies)));
  for (const e of essais) assert.equal(e.r.status, 401);
  const compte = JSON.parse(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8')).find((c) => c.identifiant === 'parent2');
  assert.ok(compte.totp.bloqueJusqua, 'le blocage est dans le fichier');
  // Le bon code, sur une pré-session neuve : refusé tant que le blocage dure.
  const neuve = await motDePasse('parent2', 'maman1234');
  const bloque = await secondFacteur(totp(SECRET_TOTP, maintenant), neuve.cookies);
  assert.equal(bloque.r.status, 401);
  assert.match((await bloque.r.json()).erreur, /minutes/);
  // Dix minutes plus tard : le bon code passe, et le compteur repart de zéro.
  maintenant += 11 * 60 * 1000;
  const apres = await motDePasse('parent2', 'maman1234');
  const ok = await secondFacteur(totp(SECRET_TOTP, maintenant), apres.cookies);
  assert.equal(ok.r.status, 200);
  const relu = JSON.parse(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8')).find((c) => c.identifiant === 'parent2');
  assert.equal(relu.totp.echecs, 0);
});

test('Minor : cookie abîmé → second facteur, pas 500 ; code avec espaces accepté ; second-facteur sans pré-session ne coupe pas la session', async () => {
  const abime = await motDePasse('eleve', 'secret123', 'appareil_eleve=%E0%A4%A');
  assert.equal(abime.r.status, 200);
  assert.deepEqual(await abime.r.json(), { secondFacteur: 'code' });
  const code = await codePour('eleve');
  const avecEspaces = await secondFacteur(`${code.slice(0, 3)} ${code.slice(3)}`, abime.cookies);
  assert.equal(avecEspaces.r.status, 200, 'le code tel qu’il s’affiche chez le parent');
  // Une session ouverte, puis un onglet de connexion oublié qui envoie un code : la session reste.
  const session = avecEspaces.cookies;
  const perdu = await secondFacteur('123456', session);
  assert.equal(perdu.r.status, 401);
  assert.equal((await fetch(`${base}/api/compte`, { headers: { cookie: fusionnerCookies(session, perdu.cookies) } })).status, 200, 'toujours connecté');
});

test('la classe d’un élève (tranche 12) : dans /api/compte et dans /api/parent/eleves', async () => {
  const chemin = path.join(dossier, 'comptes.json');
  const comptes = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  fs.writeFileSync(chemin, JSON.stringify(comptes.map((c) => (c.identifiant === 'eleve' ? { ...c, classe: '4e' } : c))));
  try {
    const { cookies } = await connexion('eleve', 'secret123');
    const compte = await (await fetch(`${base}/api/compte`, { headers: { cookie: cookies } })).json();
    assert.equal(compte.classe, '4e');
    const parent = await connexion('parent', 'papa1234');
    const eleves = await (await fetch(`${base}/api/parent/eleves`, { headers: { cookie: parent.cookies } })).json();
    assert.equal(eleves.find((e) => e.identifiant === 'eleve').classe, '4e');
  } finally {
    fs.writeFileSync(chemin, JSON.stringify(comptes)); // les autres tests attendent un élève sans classe
  }
});

// ── Le jeu de physique, servi par l'appli derrière sa connexion (tranche 16) ──

test('le jeu de physique : réservé aux comptes de l’appli, servi depuis son dossier, adresses relatives comprises', async () => {
  // Sans connexion : la garde renvoie à la page de connexion, comme pour le reste.
  const anonyme = await fetch(`${base}/jeu-physique/`, { redirect: 'manual' });
  assert.equal(anonyme.status, 302);
  assert.equal(anonyme.headers.get('location'), '/connexion');
  const { cookies } = await connexion('eleve', 'secret123');
  const page = await fetch(`${base}/jeu-physique/`, { headers: { cookie: cookies } });
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Jeu de physique/);
  const fichier = await fetch(`${base}/jeu-physique/assets/jeu.js`, { headers: { cookie: cookies } });
  assert.equal(fichier.status, 200);
  // Sans la barre finale, on y est renvoyé : sinon « ./assets/… » se lirait depuis la racine.
  const sansBarre = await fetch(`${base}/jeu-physique`, { headers: { cookie: cookies }, redirect: 'manual' });
  assert.equal(sansBarre.status, 301);
  assert.equal(sansBarre.headers.get('location'), '/jeu-physique/');
});

// ── Jouer sans réseau (route A, tranche H1, 15/12/2026) ──
// Le service worker de la copie vit dans le jeu (/jeu-physique/sw.js), mais il couvre aussi la page
// des exercices et l'accueil : le serveur l'y autorise par l'en-tête Service-Worker-Allowed, sur ce
// seul fichier. Conception : docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.5.

test('route A : le service worker du jeu peut couvrir tout le site, et lui seul ; il reste derrière la garde', async () => {
  const anonyme = await fetch(`${base}/jeu-physique/sw.js`, { redirect: 'manual' });
  assert.equal(anonyme.status, 302);
  assert.equal(anonyme.headers.get('location'), '/connexion');
  assert.equal(anonyme.headers.get('service-worker-allowed'), null);
  const { cookies } = await connexion('eleve', 'secret123');
  const sw = await fetch(`${base}/jeu-physique/sw.js`, { headers: { cookie: cookies } });
  assert.equal(sw.status, 200);
  assert.equal(sw.headers.get('service-worker-allowed'), '/');
  assert.match(sw.headers.get('content-type'), /javascript/);
  // (La page des exercices et ses modules sont partis le 23/12/2026 ; /js/gabarits.js reste servi, la page du parent le lit.)
  for (const adresse of ['/jeu-physique/?retour=/', '/jeu-physique/index.html', '/jeu-physique/assets/jeu.js', '/js/gabarits.js', '/commun/journal.js', '/api/compte', '/jeu-physique/sw.js?x=1/../']) {
    const r = await fetch(`${base}${adresse}`, { headers: { cookie: cookies } });
    assert.equal(r.status, 200, adresse);
    assert.equal(r.headers.get('service-worker-allowed'), adresse === '/jeu-physique/sw.js?x=1/../' ? '/' : null, adresse);
  }
});

// ── L'installation (route A, tranche H2, 20/12/2026) ──
// Le navigateur va chercher le manifeste sans cookie, puis ses icônes : ils sont servis avant la
// garde, et AUCUN autre fichier du jeu. Conception : 2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.5.

test('route A, H2 : le manifeste et les icônes sont servis sans connexion, et aucun autre fichier du jeu', async () => {
  const manifeste = await fetch(`${base}/jeu-physique/manifest.webmanifest`, { redirect: 'manual' });
  assert.equal(manifeste.status, 200);
  assert.match(manifeste.headers.get('content-type'), /application\/manifest\+json/);
  assert.equal((await manifeste.json()).name, 'Archipel science');
  const icone = await fetch(`${base}/jeu-physique/icones/icone-192.png`, { redirect: 'manual' });
  assert.equal(icone.status, 200);
  assert.match(icone.headers.get('content-type'), /image\/png/);
  // Le reste du jeu, et toute adresse qui voudrait sortir du dossier des icônes : la garde.
  for (const adresse of ['/jeu-physique/', '/jeu-physique/index.html', '/jeu-physique/sw.js', '/jeu-physique/assets/jeu.js', '/jeu-physique/icones/', '/jeu-physique/icones/absente.png', '/jeu-physique/icones/..%2Findex.html', '/jeu-physique/icones/%2E%2E/index.html', '/jeu-physique/manifest.webmanifest/x']) {
    const r = await fetch(`${base}${adresse}`, { redirect: 'manual' });
    assert.ok(r.status === 302 || r.status === 403 || r.status === 404, `${adresse} : ${r.status}`);
    if (r.status === 302) assert.equal(r.headers.get('location'), '/connexion', adresse);
    assert.doesNotMatch(await r.text(), /<script src=".\/assets\/jeu.js">|console.log/, adresse);
  }
});

// L'installation depuis la page du parent (20/12/2026, décision de Jérôme) : elle porte le même
// manifeste que la page des exercices, donc la même appli, et l'élève, lui, ne la voit jamais.
test('l\'installation : la page du parent nomme le manifeste du jeu (la page des exercices est partie le 23/12/2026)', async () => {
  const lien = '<link rel="manifest" href="/jeu-physique/manifest.webmanifest">';
  const parent = (await connexion('parent', 'papa1234')).cookies;
  assert.ok((await (await fetch(`${base}/parent`, { headers: { cookie: parent } })).text()).includes(lien), 'la page du parent');
});

test('route A, H2 : sans jeu installé, le manifeste n\'est pas inventé (la garde, comme avant)', async () => {
  const autre = fs.mkdtempSync(path.join(os.tmpdir(), 'algebre-'));
  fs.writeFileSync(path.join(autre, 'comptes.json'), '[]');
  const sansJeu = creerApplication({ dossierData: autre, secret: 'test', delaiEchecMs: 0 });
  const s = await new Promise((ok) => { const x = sansJeu.listen(0, () => ok(x)); });
  try {
    const r = await fetch(`http://127.0.0.1:${s.address().port}/jeu-physique/manifest.webmanifest`, { redirect: 'manual' });
    assert.equal(r.status, 302);
    assert.equal(r.headers.get('location'), '/connexion');
  } finally {
    s.close();
    fs.rmSync(autre, { recursive: true, force: true });
  }
});

// ── L'état du serveur (la synchro pour un serveur intermittent, 20/12/2026) ──
// L'appli installée sonde GET /api/etat : le serveur est-il allumé, et quelle version du jeu sert-il ?
// Publique, et sans session : une sonde ne prolonge pas la session d'un enfant.

test('/api/etat : sans connexion, « je suis là » et la version du jeu servi ; rien d\'autre', async () => {
  const versionJson = path.join(dossierJeu, 'version.json');
  fs.writeFileSync(versionJson, JSON.stringify({ date: '20/12', commit: 'e314020' }));
  try {
    const r = await fetch(`${base}/api/etat`, { redirect: 'manual' });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('cache-control'), 'no-store');
    assert.equal(r.headers.get('set-cookie'), null, 'aucun cookie posé');
    assert.deepEqual(await r.json(), { enLigne: true, version: { date: '20/12', commit: 'e314020' } });
    // Sans fichier de version (un jeu assemblé avant cette tranche) : le serveur est là, sa version est inconnue.
    fs.rmSync(versionJson);
    assert.deepEqual(await (await fetch(`${base}/api/etat`)).json(), { enLigne: true, version: null });
  } finally {
    fs.rmSync(versionJson, { force: true });
  }
});

test('/api/etat : une sonde ne prolonge pas la session (la règle d\'une heure sans activité tient)', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  // Deux minutes plus tard, une requête derrière la garde renverrait un cookie neuf (la session
  // « glisse ») : la sonde, elle, n'en renvoie aucun.
  maintenant += 2 * 60 * 1000;
  const sonde = await fetch(`${base}/api/etat`, { headers: { cookie: cookies } });
  assert.equal(sonde.status, 200);
  assert.equal(sonde.headers.get('set-cookie'), null);
  const compte = await fetch(`${base}/api/compte`, { headers: { cookie: cookies } });
  assert.equal(compte.status, 200);
  assert.notEqual(compte.headers.get('set-cookie'), null, 'témoin : une vraie requête, elle, prolonge la session');
});

test('/api/etat : sans jeu installé, le serveur est là, sans version', async () => {
  const autre = fs.mkdtempSync(path.join(os.tmpdir(), 'algebre-'));
  fs.writeFileSync(path.join(autre, 'comptes.json'), '[]');
  const sansJeu = creerApplication({ dossierData: autre, secret: 'test', delaiEchecMs: 0 });
  const s = await new Promise((ok) => { const x = sansJeu.listen(0, () => ok(x)); });
  try {
    const r = await fetch(`http://127.0.0.1:${s.address().port}/api/etat`);
    assert.deepEqual(await r.json(), { enLigne: true, version: null });
  } finally {
    s.close();
    fs.rmSync(autre, { recursive: true, force: true });
  }
});

// ── Le dossier commun au jeu et à l'appli (réunion des deux dépôts, 04/12/2026) ──

test('le dossier commun : servi sous /commun/ derrière la garde, pour que la page du parent lise les règles du jeu', async () => {
  // Sans connexion : la garde renvoie à la page de connexion, comme pour le reste.
  const anonyme = await fetch(`${base}/commun/journal.js`, { redirect: 'manual' });
  assert.equal(anonyme.status, 302);
  assert.equal(anonyme.headers.get('location'), '/connexion');
  const { cookies } = await connexion('eleve', 'secret123');
  const regles = await fetch(`${base}/commun/journal.js`, { headers: { cookie: cookies } });
  assert.equal(regles.status, 200);
  assert.match(regles.headers.get('content-type'), /javascript/);
  // C'est bien LE fichier que le serveur importe lui-même, pas une copie.
  assert.match(await regles.text(), /export function aLaFormeDUnFait/);
  // L'adresse qu'écrit la page du parent (« ../../../commun/… » depuis /js/) : le
  // navigateur ne remonte pas plus haut que la racine du site, il demande /commun/….
  assert.equal(new URL('../../../commun/journal.js', `${base}/js/journal-du-jeu.js`).pathname, '/commun/journal.js');
  // Rien d'autre que ce dossier ne sort par cette porte.
  const ailleurs = await fetch(`${base}/commun/%2e%2e/serveur.js`, { headers: { cookie: cookies } });
  assert.notEqual(ailleurs.status, 200);
});

test('le dossier commun : seuls ses modules sortent, ni ses essais ni ses autres fichiers', async () => {
  // La page du parent n'a besoin que des fichiers .js. Le reste du dossier (son
  // mode d'emploi, son package.json, ses essais) n'a rien à faire dans un
  // navigateur : on ne le sert pas, pour qu'un fichier posé là un jour par
  // mégarde ne devienne pas lisible par tous les comptes.
  const { cookies } = await connexion('eleve', 'secret123');
  for (const nom of ['LISEZ-MOI.md', 'package.json', 'journal.test.js']) {
    const r = await fetch(`${base}/commun/${nom}`, { headers: { cookie: cookies } });
    assert.equal(r.status, 404, `${nom} ne devrait pas être servi`);
  }
  const titres = await fetch(`${base}/commun/titres-du-jeu.js`, { headers: { cookie: cookies } });
  assert.equal(titres.status, 200);
  // La boîte à cartes de la révision (tranche A3) : la page du parent l'importe pour compter
  // les cartes dues, et la boîte importe à son tour les règles du journal, sa voisine.
  const boite = await fetch(`${base}/commun/boite-a-cartes.js`, { headers: { cookie: cookies } });
  assert.equal(boite.status, 200);
  assert.match(await boite.text(), /from "\.\/journal\.js"/);
});

test('le jeu de physique absent (dossier non réglé) : une page qui le dit, pas une erreur', async () => {
  const sansJeu = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0, horloge: () => maintenant });
  const s2 = await new Promise((ok) => { const srv = sansJeu.listen(0, () => ok(srv)); });
  try {
    const { cookies } = await connexion('eleve', 'secret123');
    const r = await fetch(`http://127.0.0.1:${s2.address().port}/jeu-physique/`, { headers: { cookie: cookies } });
    assert.equal(r.status, 404);
    assert.match(await r.text(), /pas encore installé/);
  } finally {
    s2.close();
  }
});

// ── Chantier 3 : le journal du jeu de sciences, gardé par l'appli ────────────
// Le jeu dépose ses faits (étape traversée, carte gagnée…) dans un fichier par
// enfant, data/journal/<compte>.jsonl, une ligne par fait. Le serveur range au
// nom du compte connecté, n'écrit qu'à la fin, et rend ce que la page n'a pas.

/** Un fait bien formé, comme le jeu en écrit. */
function faitDuJeu(id, avec = {}) {
  return { id, quand: '2026-12-05T16:12:03.000Z', qui: null, appareil: 'appareil-1', fait: 'etape-traversee', sur: 'parts1', ...avec };
}

/** Dépose dans le journal : rend la réponse. `compte` : ce que la page annonce (null : rien). */
function deposerLeJournal(cookies, compte, corps) {
  return fetch(`${base}/api/journal`, {
    method: 'POST',
    headers: { cookie: cookies, 'Content-Type': 'application/json', ...(compte === null ? {} : { 'X-Journal-Compte': compte }) },
    body: JSON.stringify(corps),
  });
}

test('le journal du jeu : fermé sans connexion, fermé au parent', async () => {
  const anonyme = await fetch(`${base}/api/journal`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"faits":[],"depuis":null}' });
  assert.equal(anonyme.status, 401);
  const parent = await connexion('parent', 'papa1234');
  const r = await deposerLeJournal(parent.cookies, 'parent', { faits: [faitDuJeu('p1')], depuis: null });
  assert.equal(r.status, 403);
  assert.equal(fs.existsSync(path.join(dossier, 'journal', 'parent.jsonl')), false, 'le parent ne dépose jamais');
});

test('le journal du jeu : la page dit pour quel compte elle dépose, sinon rien n’est écrit', async () => {
  const { cookies } = await connexion('eleve2', 'secret123');
  const chemin = path.join(dossier, 'journal', 'eleve2.jsonl');
  fs.rmSync(chemin, { force: true });
  // Sans l'en-tête : refusé. Ici il est obligatoire, la route est neuve.
  let r = await deposerLeJournal(cookies, null, { faits: [faitDuJeu('a')], depuis: null });
  assert.equal(r.status, 400);
  // La page de « eleve », restée affichée, dépose sous la session de « eleve2 ».
  r = await deposerLeJournal(cookies, 'eleve', { faits: [faitDuJeu('a')], depuis: 0 });
  assert.equal(r.status, 403);
  assert.equal((await r.json()).erreur, 'autre-compte');
  assert.equal(fs.existsSync(chemin), false);
  // Un envoi qui n'a pas la forme d'un envoi.
  for (const corps of [{}, { faits: 'x', depuis: 0 }, { faits: [], depuis: -1 }, []]) {
    r = await deposerLeJournal(cookies, 'eleve2', corps);
    assert.equal(r.status, 400, JSON.stringify(corps));
  }
  assert.equal(fs.existsSync(chemin), false);
});

test('le journal du jeu : dépôt, redépôt, et ce qu’un second appareil reçoit', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const chemin = path.join(dossier, 'journal', 'eleve.jsonl');
  fs.rmSync(chemin, { force: true });
  // Premier appareil : deux faits, dont un sans nom ; il ne demande rien en retour.
  let r = await deposerLeJournal(cookies, 'eleve', { faits: [faitDuJeu('a'), faitDuJeu('b', { qui: 'eleve', fait: 'carte-gagnee', sur: 'Ox' })], depuis: null });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { curseur: null, faits: [], encore: false, reparti: false, lignes: 2, recus: 2, connus: 0, refuses: 0, plein: false });
  const lignes = fs.readFileSync(chemin, 'utf8').trimEnd().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lignes.map((l) => [l.id, l.qui]), [['a', 'eleve'], ['b', 'eleve']]);
  assert.equal(lignes[0].recu, new Date(maintenant).toISOString(), 'l’heure d’arrivée est celle du serveur');
  // Le même envoi une seconde fois (la réponse s'était perdue) : rien n'est rangé deux fois.
  r = await deposerLeJournal(cookies, 'eleve', { faits: [faitDuJeu('a'), faitDuJeu('b', { qui: 'eleve', fait: 'carte-gagnee', sur: 'Ox' })], depuis: null });
  assert.deepEqual((await r.json()).connus, 2);
  assert.equal(fs.readFileSync(chemin, 'utf8').trimEnd().split('\n').length, 2);
  // Second appareil : il dépose un fait à lui, un fait d'un autre et une chose sans forme,
  // et demande tout depuis le début. Il reçoit a et b, pas le sien.
  r = await deposerLeJournal(cookies, 'eleve', { faits: [faitDuJeu('c', { appareil: 'appareil-2' }), faitDuJeu('d', { qui: 'eleve2' }), 'bruit'], depuis: 0 });
  const recu = await r.json();
  assert.equal(recu.recus, 1);
  assert.equal(recu.refuses, 2);
  assert.equal(recu.curseur, 3);
  assert.equal(recu.encore, false);
  assert.deepEqual(recu.faits.map((f) => f.id), ['a', 'b']);
  assert.equal('recu' in recu.faits[0], false);
  // Plus tard, il reprend où il s'était arrêté : rien de neuf.
  r = await deposerLeJournal(cookies, 'eleve', { faits: [], depuis: 3 });
  assert.deepEqual(await r.json(), { curseur: 3, faits: [], encore: false, reparti: false, lignes: 3, recus: 0, connus: 0, refuses: 0, plein: false });
  // Le fichier a été remis d'une sauvegarde plus courte : le serveur le dit et rend tout.
  r = await deposerLeJournal(cookies, 'eleve', { faits: [], depuis: 12 });
  const repris = await r.json();
  assert.equal(repris.reparti, true);
  assert.equal(repris.faits.length, 3);
  // Le journal d'un autre enfant n'a rien reçu.
  assert.equal(fs.existsSync(path.join(dossier, 'journal', 'eleve2.jsonl')), false);
  fs.rmSync(chemin, { force: true });
});

test('le journal du jeu : le parent lit celui de chaque enfant, pas l’inverse', async () => {
  const eleve = await connexion('eleve', 'secret123');
  const chemin = path.join(dossier, 'journal', 'eleve.jsonl');
  fs.rmSync(chemin, { force: true });
  const parent = await connexion('parent', 'papa1234');
  // Rien de déposé : un journal vide, pas une erreur.
  let r = await fetch(`${base}/api/parent/journal/eleve`, { headers: { cookie: parent.cookies } });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { faits: [], lignes: 0, illisibles: 0, plein: false });
  await deposerLeJournal(eleve.cookies, 'eleve', { faits: [faitDuJeu('a')], depuis: null });
  fs.appendFileSync(chemin, 'une ligne abîmée\n');
  r = await fetch(`${base}/api/parent/journal/eleve`, { headers: { cookie: parent.cookies } });
  const vue = await r.json();
  assert.equal(vue.lignes, 2);
  assert.equal(vue.illisibles, 1);
  assert.equal(vue.faits[0].id, 'a');
  assert.equal(vue.faits[0].recu, new Date(maintenant).toISOString());
  // Un enfant inconnu, un élève qui demande : refusés.
  r = await fetch(`${base}/api/parent/journal/inconnu`, { headers: { cookie: parent.cookies } });
  assert.equal(r.status, 404);
  r = await fetch(`${base}/api/parent/journal/eleve2`, { headers: { cookie: eleve.cookies } });
  assert.equal(r.status, 403);
  // Un nom qui voudrait sortir du dossier du journal : ce n'est pas un élève, rien n'est lu.
  for (const nom of ['..%2F..%2Fcomptes', '..%2Fprogression%2Feleve', 'eleve.jsonl', 'eleve%00', 'ELEVE']) {
    r = await fetch(`${base}/api/parent/journal/${nom}`, { headers: { cookie: parent.cookies } });
    assert.equal(r.status, 404, nom);
    assert.deepEqual(await r.json(), { erreur: 'Élève inconnu.' }, nom);
  }
  fs.rmSync(chemin, { force: true });
});

// La révision (REVISION.md, tranche A3, 16/12/2026). Le serveur ne compte rien : il rend au
// parent les faits de chaque enfant, et la page calcule sa ligne avec la boîte du jeu
// (commun/boite-a-cartes.js). L'essai fait tout le chemin : deux élèves déposent, le parent lit.
test('la révision : la ligne du parent, « faites cette semaine / dues aujourd’hui », une par enfant', async () => {
  const { revisionsDeLEnfant, phraseDesRevisions } = await import('../client/js/journal-du-jeu.js');
  const { TITRES_DU_JEU } = await import('../../commun/titres-du-jeu.js');
  for (const nom of ['eleve', 'eleve2']) fs.rmSync(path.join(dossier, 'journal', `${nom}.jsonl`), { force: true });
  // Mardi 15 décembre 2026, à l'heure de la machine : deux cartes gagnées par le premier
  // enfant, une par le second. Mercredi 16, le premier en revoit une : « je savais ».
  const le = (jour, heure) => new Date(2026, 11, jour, heure).toISOString();
  const eleve = await connexion('eleve', 'secret123');
  await deposerLeJournal(eleve.cookies, 'eleve', { depuis: null, faits: [
    faitDuJeu('g1', { sur: 'boite1', quand: le(15, 17) }),
    faitDuJeu('g2', { sur: 'boite2', quand: le(15, 18) }),
    faitDuJeu('r1', { fait: 'carte-revisee', sur: 'boite1', resultat: 'su', quand: le(16, 9) }),
    faitDuJeu('r2', { fait: 'carte-revisee', sur: 'boite2', quand: le(16, 10) }),   // sans réponse : refusé
  ] });
  const eleve2 = await connexion('eleve2', 'secret123');
  await deposerLeJournal(eleve2.cookies, 'eleve2', { depuis: null, faits: [faitDuJeu('h1', { sur: 'boite1', quand: le(15, 17) })] });
  const parent = await connexion('parent', 'papa1234');
  const ligne = async (nom, maintenantDuParent) => {
    const r = await fetch(`${base}/api/parent/journal/${nom}`, { headers: { cookie: parent.cookies } });
    return phraseDesRevisions(revisionsDeLEnfant((await r.json()).faits, TITRES_DU_JEU, maintenantDuParent));
  };
  const mercrediMidi = new Date(2026, 11, 16, 12);
  assert.equal(await ligne('eleve', mercrediMidi), 'Révisions : 1 faite cette semaine · 1 due aujourd’hui.');
  assert.equal(await ligne('eleve2', mercrediMidi), 'Révisions : 0 faite cette semaine · 1 due aujourd’hui.');
  // Samedi 19 : la carte revue mercredi revient (trois jours), l'autre attend toujours.
  assert.equal(await ligne('eleve', new Date(2026, 11, 19, 12)), 'Révisions : 1 faite cette semaine · 2 dues aujourd’hui.');
  // Toutes les cartes gagnées en une ligne (16/12/2026) : celles de l'océan (deux étapes
  // traversées qui ont une carte), plus les parenthèses validées dans la progression que le
  // serveur rend au parent. L'élève n'a encore rien validé : le serveur rend une progression vide.
  const { cartesGagneesEnTout, phraseDesCartes } = await import('../client/js/journal-du-jeu.js');
  const lus = await Promise.all(['journal', 'progression'].map(async (quoi) => (await fetch(`${base}/api/parent/${quoi}/eleve`, { headers: { cookie: parent.cookies } })).json()));
  assert.equal(phraseDesCartes(cartesGagneesEnTout(lus[0].faits, TITRES_DU_JEU, lus[1].validees)), '2 cartes gagnées.');
  assert.equal(phraseDesCartes(cartesGagneesEnTout(lus[0].faits, TITRES_DU_JEU, { DIST: '2026-12-01T10:00:00.000Z' })), '3 cartes gagnées.');
  // Un enfant dont le jeu n'a RIEN déposé, mais dont l'appli a validé deux compétences des
  // parenthèses (16/12/2026, réponse de PROCHAINE-TRANCHE.md) : le serveur rend au parent un
  // journal vide et sa progression ; la ligne des cartes s'écrit quand même.
  const { ligneDesCartes } = await import('../client/js/journal-du-jeu.js');
  fs.rmSync(path.join(dossier, 'journal', 'eleve2.jsonl'), { force: true });
  const progressionDeLEleve2 = path.join(dossier, 'progression', 'eleve2.json');
  const avant = fs.existsSync(progressionDeLEleve2) ? fs.readFileSync(progressionDeLEleve2, 'utf8') : null;
  fs.mkdirSync(path.dirname(progressionDeLEleve2), { recursive: true });
  fs.writeFileSync(progressionDeLEleve2, JSON.stringify({ version: 2, modifieLe: '2026-12-16T10:00:00.000Z', validees: { DIST: '2026-12-01T10:00:00.000Z', SIGNE: '2026-12-02T10:00:00.000Z' } }));
  const pourLEleve2 = await Promise.all(['journal', 'progression'].map(async (quoi) => (await fetch(`${base}/api/parent/${quoi}/eleve2`, { headers: { cookie: parent.cookies } })).json()));
  assert.deepEqual(pourLEleve2[0].faits, []);
  assert.equal(ligneDesCartes(pourLEleve2[0].faits, TITRES_DU_JEU, pourLEleve2[1].validees), '2 cartes gagnées.');
  // Sans rien de validé non plus, pas de ligne.
  assert.equal(ligneDesCartes(pourLEleve2[0].faits, TITRES_DU_JEU, {}), '');
  if (avant === null) fs.rmSync(progressionDeLEleve2, { force: true }); else fs.writeFileSync(progressionDeLEleve2, avant);
  // La page du parent a sa ligne, et rien d'autre de neuf.
  const page = await (await fetch(`${base}/parent`, { headers: { cookie: parent.cookies } })).text();
  assert.match(page, /<p id="jeu-revisions"><\/p>/);
  for (const nom of ['eleve', 'eleve2']) fs.rmSync(path.join(dossier, 'journal', `${nom}.jsonl`), { force: true });
});

test('le journal du jeu : un journal plein ne grossit plus, et le parent le voit', async () => {
  const eleve = await connexion('eleve', 'secret123');
  const parent = await connexion('parent', 'papa1234');
  const chemin = path.join(dossier, 'journal', 'eleve.jsonl');
  // Un journal rempli à la main jusqu'à 20 octets du plafond.
  fs.writeFileSync(chemin, `${'x'.repeat(OCTETS_PAR_JOURNAL - 21)}\n`);
  const avant = fs.statSync(chemin).size;
  let r = await deposerLeJournal(eleve.cookies, 'eleve', { faits: [faitDuJeu('a'), faitDuJeu('b')], depuis: null });
  assert.equal(r.status, 200);
  const reponse = await r.json();
  assert.deepEqual([reponse.recus, reponse.refuses, reponse.plein], [0, 2, true]);
  assert.equal(fs.statSync(chemin).size, avant, 'rien n’a été écrit');
  r = await fetch(`${base}/api/parent/journal/eleve`, { headers: { cookie: parent.cookies } });
  assert.equal((await r.json()).plein, true);
  fs.rmSync(chemin, { force: true });
});

// L'en-tête des cartes du jeu (tranche M4b, 16/12/2026, PROCHAINE-TRANCHE.md réponse 5) : le parent
// le règle, le serveur le range dans la progression et la date ; la remise à neuf le garde.
test('en-tête des cartes : quatre valeurs, rangé dans la progression et daté ; refusé à un élève et avant la première partie ; gardé par « tout réinitialiser »', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  const poster = (corps, cookie = parent) => fetch(`${base}/api/parent/en-tete/eleve2`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  // Pas encore de progression : le réglage attend la première partie, et aucun fichier n'est écrit.
  fs.rmSync(chemin, { force: true });
  assert.equal((await poster({ enTeteDesCartes: 'cycle' })).status, 409);
  assert.equal(fs.existsSync(chemin), false);
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  for (const abime of [{}, { enTeteDesCartes: 'tout' }, { enTeteDesCartes: 3 }]) assert.equal((await poster(abime)).status, 400, JSON.stringify(abime));
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  assert.equal((await poster({ enTeteDesCartes: 'rien' }, eleve)).status, 403, 'un élève ne règle pas');
  const r = await poster({ enTeteDesCartes: 'les-deux' });
  assert.equal(r.status, 200);
  const { modifieLe, enTeteDesCartes, ...apres } = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  const { modifieLe: ancien, ...avant } = progressionDemo();
  assert.equal(enTeteDesCartes, 'les-deux');
  assert.ok(modifieLe > ancien, 'daté après l’ancienne version : l’appareil de l’enfant reprendra celle-ci');
  assert.deepEqual(apres, avant, 'rien d’autre n’est touché');
  // La progression lue par le parent (et par le jeu, par api/progression) le porte.
  assert.equal((await (await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: parent } })).json()).enTeteDesCartes, 'les-deux');
  // « Tout réinitialiser » efface les tentatives, pas ce réglage.
  const remise = await fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify({ tout: true, confirme: true }) });
  assert.equal(remise.status, 200);
  assert.equal(JSON.parse(fs.readFileSync(chemin, 'utf8')).enTeteDesCartes, 'les-deux');
});

// Les étapes en préparation du jeu (17/12/2026, correctif C) : un booléen, rangé et daté comme l'en-tête.
test('étapes en préparation : un booléen, rangé dans la progression et daté ; refusé à un élève et avant la première partie ; gardé par « tout réinitialiser »', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  const poster = (corps, cookie = parent) => fetch(`${base}/api/parent/en-preparation/eleve2`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  fs.rmSync(chemin, { force: true });
  assert.equal((await poster({ montrerEnPreparation: true })).status, 409);
  assert.equal(fs.existsSync(chemin), false);
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  for (const abime of [{}, { montrerEnPreparation: 'oui' }, { montrerEnPreparation: 1 }]) assert.equal((await poster(abime)).status, 400, JSON.stringify(abime));
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  assert.equal((await poster({ montrerEnPreparation: true }, eleve)).status, 403, 'un élève ne règle pas');
  assert.equal((await poster({ montrerEnPreparation: true })).status, 200);
  const { modifieLe, montrerEnPreparation, ...apres } = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  const { modifieLe: ancien, ...avant } = progressionDemo();
  assert.equal(montrerEnPreparation, true);
  assert.ok(modifieLe > ancien);
  assert.deepEqual(apres, avant, 'rien d’autre n’est touché');
  const remise = await fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify({ tout: true, confirme: true }) });
  assert.equal(remise.status, 200);
  assert.equal(JSON.parse(fs.readFileSync(chemin, 'utf8')).montrerEnPreparation, true);
  // Décocher retire la clé.
  assert.equal((await poster({ montrerEnPreparation: false })).status, 200);
  assert.equal('montrerEnPreparation' in JSON.parse(fs.readFileSync(chemin, 'utf8')), false);
});

// La lecture à voix haute (21/12/2026, V2-J) : le même chemin que les étapes en préparation.
test('lecture à voix haute : un booléen, rangé dans la progression et daté ; refusé à un élève et avant la première partie ; gardé par « tout réinitialiser »', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  const poster = (corps, cookie = parent) => fetch(`${base}/api/parent/lecture-a-voix-haute/eleve2`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  fs.rmSync(chemin, { force: true });
  assert.equal((await poster({ lectureAVoixHaute: true })).status, 409);
  assert.equal(fs.existsSync(chemin), false);
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  for (const abime of [{}, { lectureAVoixHaute: 'oui' }, { lectureAVoixHaute: 1 }]) assert.equal((await poster(abime)).status, 400, JSON.stringify(abime));
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  assert.equal((await poster({ lectureAVoixHaute: true }, eleve)).status, 403, 'un élève ne règle pas');
  assert.equal((await poster({ lectureAVoixHaute: true })).status, 200);
  const { modifieLe, lectureAVoixHaute, ...apres } = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  const { modifieLe: ancien, ...avant } = progressionDemo();
  assert.equal(lectureAVoixHaute, true);
  assert.ok(modifieLe > ancien, 'daté après l’ancienne version : l’appareil de l’enfant reprendra celle-ci');
  assert.deepEqual(apres, avant, 'rien d’autre n’est touché');
  // La progression lue par le parent (et par le jeu, par api/progression) le porte.
  assert.equal((await (await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: parent } })).json()).lectureAVoixHaute, true);
  const remise = await fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify({ tout: true, confirme: true }) });
  assert.equal(remise.status, 200);
  assert.equal(JSON.parse(fs.readFileSync(chemin, 'utf8')).lectureAVoixHaute, true);
  // Décocher retire la clé.
  assert.equal((await poster({ lectureAVoixHaute: false })).status, 200);
  assert.equal('lectureAVoixHaute' in JSON.parse(fs.readFileSync(chemin, 'utf8')), false);
});

// Le chapitre du moment (23/12/2026, l'entraînement de 4e) : le même chemin, un objet relu par
// lireLesChapitres (commun/chapitres-du-moment.js).
test('chapitre du moment : rangé relu (clés et états inconnus ignorés, un seul « en ce moment ») et daté ; refusé à un élève et avant la première partie ; gardé par « tout réinitialiser » ; vide, la clé disparaît', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  const poster = (corps, cookie = parent) => fetch(`${base}/api/parent/chapitres/eleve2`, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  fs.rmSync(chemin, { force: true });
  assert.equal((await poster({ chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } })).status, 409);
  assert.equal(fs.existsSync(chemin), false);
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  for (const abime of [{}, { chapitresDuMoment: 'vu' }, { chapitresDuMoment: ['4e-puissances'] }, { chapitresDuMoment: null }]) assert.equal((await poster(abime)).status, 400, JSON.stringify(abime));
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  assert.equal((await poster({ chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } }, eleve)).status, 403, 'un élève ne règle pas');
  const reponse = await poster({ chapitresDuMoment: { '4e-triangles': 'en-ce-moment', '4e-puissances': 'en-ce-moment', '4e-litteral': 'vu', inconnu: 'vu', '4e-equations': 'bientot' } });
  assert.equal(reponse.status, 200);
  const attendu = { '4e-puissances': 'en-ce-moment', '4e-litteral': 'vu' };
  assert.deepEqual((await reponse.json()).chapitresDuMoment, attendu);
  const { modifieLe, chapitresDuMoment, ...apres } = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  const { modifieLe: ancien, ...avant } = progressionDemo();
  assert.deepEqual(chapitresDuMoment, attendu);
  assert.ok(modifieLe > ancien, 'daté après l’ancienne version : l’appareil de l’enfant reprendra celle-ci');
  assert.deepEqual(apres, avant, 'rien d’autre n’est touché');
  assert.deepEqual((await (await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: parent } })).json()).chapitresDuMoment, attendu);
  const remise = await fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify({ tout: true, confirme: true }) });
  assert.equal(remise.status, 200);
  assert.deepEqual(JSON.parse(fs.readFileSync(chemin, 'utf8')).chapitresDuMoment, attendu);
  // Tout remis à « pas encore » : la clé disparaît, la séance redevient celle d'avant.
  assert.equal((await poster({ chapitresDuMoment: {} })).status, 200);
  assert.equal('chapitresDuMoment' in JSON.parse(fs.readFileSync(chemin, 'utf8')), false);
});
