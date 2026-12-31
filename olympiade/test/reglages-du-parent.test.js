// test/reglages-du-parent.test.js — les réglages du parent ne s'effacent plus (25/12/2026).
//
// PROCHAINE-TRANCHE.md du 23/12/2026, 23 h 45 : le serveur est maître des réglages du parent
// (outils/reglages-du-parent.js). Un dépôt de l'élève, par PUT /api/progression ou par la copie de
// l'ancienne page (POST /api/progression/copie-de-l-appli), ne les allume ni ne les éteint. Et
// l'aperçu du parent connaît la classe de l'enfant.
// Un serveur à lui, sur des données jetables : aucun compte d'enfant, aucun mot de passe réel.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';
import { REGLAGES_DU_PARENT, lesReglagesDe, remettreLesReglages } from '../outils/reglages-du-parent.js';

// ── Les fonctions pures ─────────────────────────────────────────────────────────────────────────

test('la liste des réglages du parent : quatre noms, écrits une fois', () => {
  assert.deepEqual([...REGLAGES_DU_PARENT], ['enTeteDesCartes', 'montrerEnPreparation', 'lectureAVoixHaute', 'chapitresDuMoment']);
  assert.ok(Object.isFrozen(REGLAGES_DU_PARENT));
});

test('lesReglagesDe : les seuls réglages lisibles, comme « tout réinitialiser » les gardait', () => {
  assert.deepEqual(lesReglagesDe(null), {});
  assert.deepEqual(lesReglagesDe([1]), {});
  assert.deepEqual(lesReglagesDe({ serie: 3 }), {});
  assert.deepEqual(lesReglagesDe({
    enTeteDesCartes: 'cycle', montrerEnPreparation: true, lectureAVoixHaute: true,
    chapitresDuMoment: { '4e-puissances': 'en-ce-moment', inconnu: 'vu' }, serie: 3,
  }), { enTeteDesCartes: 'cycle', montrerEnPreparation: true, lectureAVoixHaute: true, chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } });
  // Une valeur abîmée ne se garde pas.
  assert.deepEqual(lesReglagesDe({ enTeteDesCartes: 3, montrerEnPreparation: 'oui', lectureAVoixHaute: false, chapitresDuMoment: { inconnu: 'vu' } }), {});
});

test('remettreLesReglages : ceux qui arrivent partent, ceux du serveur reviennent, le reste ne bouge pas', () => {
  const recue = { serie: 5, lectureAVoixHaute: true, enTeteDesCartes: 'rien', historique: [1] };
  remettreLesReglages(recue, { chapitresDuMoment: { '4e-puissances': 'vu' } });
  assert.deepEqual(recue, { serie: 5, historique: [1], chapitresDuMoment: { '4e-puissances': 'vu' } });
  // Sans réglage au serveur : plus aucun.
  assert.deepEqual(remettreLesReglages({ montrerEnPreparation: true, serie: 1 }, {}), { serie: 1 });
});

// ── Le serveur ──────────────────────────────────────────────────────────────────────────────────

let dossier;
let serveur;
let base;

function cookiesDe(reponse) {
  return reponse.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}
function fusionnerCookies(...chaines) {
  const parNom = new Map();
  for (const chaine of chaines) for (const morceau of chaine.split('; ')) if (morceau) parNom.set(morceau.split('=')[0], morceau);
  return [...parNom.values()].join('; ');
}
async function motDePasse(identifiant, mdp, cookies = '') {
  const r = await fetch(`${base}/api/connexion`, { method: 'POST', headers: { 'Content-Type': 'application/json', cookie: cookies }, body: JSON.stringify({ identifiant, motDePasse: mdp }), redirect: 'manual' });
  return { r, cookies: fusionnerCookies(cookies, cookiesDe(r)) };
}
// Une connexion complète : mot de passe, puis le code d'appareil que le parent demande (il entre sans TOTP).
async function connexion(identifiant, mdp) {
  const premiere = await motDePasse(identifiant, mdp);
  const corps = await premiere.r.clone().json();
  if (corps.secondFacteur !== 'code') return premiere.cookies;
  const parent = (await motDePasse('parent', 'papa1234')).cookies;
  const { code } = await (await fetch(`${base}/api/parent/codes/${identifiant}`, { method: 'POST', headers: { cookie: parent } })).json();
  const r = await fetch(`${base}/api/connexion/second-facteur`, { method: 'POST', headers: { 'Content-Type': 'application/json', cookie: premiere.cookies }, body: JSON.stringify({ code }) });
  return fusionnerCookies(premiere.cookies, cookiesDe(r));
}

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'reglages-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify([
    { identifiant: 'quatre', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: '4e' },
    { identifiant: 'petit', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: 'CE2' },
    { identifiant: 'grand', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: '2nde' },
    { identifiant: 'sansclasse', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },
    { identifiant: 'parent', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent' },
  ]));
  const app = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0, limiteEssais: { echecs: 1000, fenetreMs: 15 * 60 * 1000 } });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

const chemin = () => path.join(dossier, 'progression', 'quatre.json');
const lire = () => JSON.parse(fs.readFileSync(chemin(), 'utf8'));

// Une progression de l'élève, telle que l'ancienne page ou le jeu la garde.
function progression(modifieLe, plus = {}) {
  return { version: 2, modifieLe, serie: 0, competences: {}, historique: [], sessions: [], niveauxOuverts: [1], validees: {}, ...plus };
}

// Le parent règle, par les vraies routes de sa page.
async function regler(parent, route, corps) {
  const r = await fetch(`${base}/api/parent/${route}/quatre`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  assert.equal(r.status, 200, route);
}

function deposerLaCopie(eleve, corps) {
  return fetch(`${base}/api/progression/copie-de-l-appli`, { method: 'POST', headers: { cookie: eleve, 'Content-Type': 'application/json', 'X-Progression-Compte': 'quatre' }, body: JSON.stringify(corps) });
}
function poser(eleve, corps, baseLue) {
  return fetch(`${base}/api/progression`, { method: 'PUT', headers: { cookie: eleve, 'Content-Type': 'application/json', 'X-Progression-Compte': 'quatre', 'X-Progression-Base': baseLue }, body: JSON.stringify(corps) });
}

test('le défaut du 23/12 rejoué : une copie de l’ancienne page, plus récente, n’efface plus les réglages ; et dans l’autre sens, ne les rallume pas', async () => {
  const parent = await connexion('parent', 'papa1234');
  const eleve = await connexion('quatre', 'secret123');
  fs.mkdirSync(path.dirname(chemin()), { recursive: true });
  fs.writeFileSync(chemin(), JSON.stringify(progression('2026-12-20T10:00:00.000Z')));

  // Le parent règle les deux.
  await regler(parent, 'lecture-a-voix-haute', { lectureAVoixHaute: true });
  await regler(parent, 'chapitres', { chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } });
  // L'appareil dépose une copie de l'ancienne page, plus récente que la version du serveur, sans réglage.
  let r = await deposerLaCopie(eleve, progression('2099-01-01T10:00:00.000Z', { nomApp: 'Copie de l’ancienne page' }));
  assert.equal(r.status, 200);
  let p = lire();
  assert.equal(p.nomApp, 'Copie de l’ancienne page', 'la copie, plus récente, a bien gagné');
  assert.equal(p.lectureAVoixHaute, true, 'la lecture à voix haute reste allumée');
  assert.deepEqual(p.chapitresDuMoment, { '4e-puissances': 'en-ce-moment' }, 'le chapitre du moment reste');
  assert.deepEqual((await r.json()).chapitresDuMoment, { '4e-puissances': 'en-ce-moment' }, 'la réponse les porte aussi');

  // L'inverse : le parent éteint la lecture ; une vieille copie qui l'avait allumée (et d'autres réglages) arrive.
  await regler(parent, 'lecture-a-voix-haute', { lectureAVoixHaute: false });
  r = await deposerLaCopie(eleve, progression('2099-06-01T10:00:00.000Z', { lectureAVoixHaute: true, montrerEnPreparation: true, enTeteDesCartes: 'rien', chapitresDuMoment: { '4e-puissances': 'vu' } }));
  assert.equal(r.status, 200);
  p = lire();
  assert.equal('lectureAVoixHaute' in p, false, 'éteinte par le parent, elle reste éteinte');
  assert.equal('montrerEnPreparation' in p, false);
  assert.equal('enTeteDesCartes' in p, false);
  assert.deepEqual(p.chapitresDuMoment, { '4e-puissances': 'en-ce-moment' });

  // La copie plus ancienne (le serveur gagne) : les réglages du serveur, toujours.
  r = await deposerLaCopie(eleve, progression('2000-01-01T10:00:00.000Z', { lectureAVoixHaute: true }));
  assert.equal('lectureAVoixHaute' in lire(), false);
  fs.rmSync(chemin(), { force: true });
});

test('les mêmes cas par PUT : les réglages qui arrivent sont ignorés, ceux du serveur remis', async () => {
  const parent = await connexion('parent', 'papa1234');
  const eleve = await connexion('quatre', 'secret123');
  fs.mkdirSync(path.dirname(chemin()), { recursive: true });
  fs.writeFileSync(chemin(), JSON.stringify(progression('2026-12-20T10:00:00.000Z')));
  await regler(parent, 'lecture-a-voix-haute', { lectureAVoixHaute: true });
  await regler(parent, 'en-tete', { enTeteDesCartes: 'cycle' });

  // Une page qui a bien lu la dernière version, mais dont la copie n'a pas les réglages (ou les a perdus).
  let lue = lire();
  assert.equal((await poser(eleve, progression('2026-12-24T10:00:00.000Z', { serie: 4 }), lue.modifieLe)).status, 200);
  let p = lire();
  assert.equal(p.serie, 4, 'le dépôt est écrit');
  assert.equal(p.lectureAVoixHaute, true);
  assert.equal(p.enTeteDesCartes, 'cycle');

  // Une page qui voudrait rallumer ou changer un réglage : ignoré.
  await regler(parent, 'lecture-a-voix-haute', { lectureAVoixHaute: false });
  lue = lire();
  assert.equal((await poser(eleve, progression('2026-12-24T11:00:00.000Z', { lectureAVoixHaute: true, enTeteDesCartes: 'rien', montrerEnPreparation: true, chapitresDuMoment: { '4e-puissances': 'vu' } }), lue.modifieLe)).status, 200);
  p = lire();
  assert.equal('lectureAVoixHaute' in p, false);
  assert.equal(p.enTeteDesCartes, 'cycle');
  assert.equal('montrerEnPreparation' in p, false);
  assert.equal('chapitresDuMoment' in p, false);
  fs.rmSync(chemin(), { force: true });
});

test('une séance faite hors ligne pendant que le parent change un réglage : au retour, le réglage du parent tient', async () => {
  const parent = await connexion('parent', 'papa1234');
  const eleve = await connexion('quatre', 'secret123');
  fs.mkdirSync(path.dirname(chemin()), { recursive: true });
  fs.writeFileSync(chemin(), JSON.stringify(progression('2026-12-20T10:00:00.000Z', { lectureAVoixHaute: true })));
  // L'appareil lit la progression, puis perd le réseau : sa copie a la lecture allumée.
  const copie = lire();
  // Pendant ce temps, le parent éteint la lecture et met un chapitre.
  await regler(parent, 'lecture-a-voix-haute', { lectureAVoixHaute: false });
  await regler(parent, 'chapitres', { chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } });
  // L'appareil revient : sa séance part avec l'ancienne base. Le serveur refuse (409) et rend sa version.
  const tentative = { date: '2026-12-21T09:00:00.000Z', juste: true, code: null, temps: 1, mode: 'trous' };
  const seance = { ...copie, modifieLe: '2026-12-21T10:00:00.000Z', competences: { DIST: { tentatives: [tentative] } } };
  let r = await poser(eleve, seance, copie.modifieLe);
  assert.equal(r.status, 409);
  const duServeur = await r.json();
  assert.equal('lectureAVoixHaute' in duServeur, false);
  // Même si la page réunit mal et renvoie ses propres réglages sur la bonne base, ils sont ignorés.
  r = await poser(eleve, { ...duServeur, competences: seance.competences, lectureAVoixHaute: true, chapitresDuMoment: {}, modifieLe: '2026-12-25T10:00:00.000Z' }, duServeur.modifieLe);
  assert.equal(r.status, 200);
  const p = lire();
  assert.deepEqual(p.competences.DIST.tentatives, [tentative], 'la séance hors ligne est rangée');
  assert.equal('lectureAVoixHaute' in p, false, 'la lecture éteinte par le parent ne se rallume pas');
  assert.deepEqual(p.chapitresDuMoment, { '4e-puissances': 'en-ce-moment' }, 'le chapitre mis par le parent reste');
  // La copie de l'ancienne page, déposée ensuite, ne change rien non plus.
  await deposerLaCopie(eleve, { ...copie, modifieLe: '2099-01-01T00:00:00.000Z' });
  assert.equal('lectureAVoixHaute' in lire(), false);
  fs.rmSync(chemin(), { force: true });
});

test('un élève sans progression sur le serveur : les réglages reçus sont ignorés aussi, par PUT comme par la copie', async () => {
  const eleve = await connexion('quatre', 'secret123');
  fs.rmSync(chemin(), { force: true });
  assert.equal((await poser(eleve, progression('2026-12-24T10:00:00.000Z', { lectureAVoixHaute: true, enTeteDesCartes: 'rien' }), '')).status, 200);
  let p = lire();
  assert.equal(p.modifieLe, '2026-12-24T10:00:00.000Z', 'la progression est écrite');
  assert.equal('lectureAVoixHaute' in p, false);
  assert.equal('enTeteDesCartes' in p, false);
  fs.rmSync(chemin(), { force: true });
  assert.equal((await deposerLaCopie(eleve, progression('2026-12-24T10:00:00.000Z', { montrerEnPreparation: true, chapitresDuMoment: { '4e-puissances': 'vu' } }))).status, 200);
  p = lire();
  assert.equal('montrerEnPreparation' in p, false);
  assert.equal('chapitresDuMoment' in p, false);
  fs.rmSync(chemin(), { force: true });
});

test('« tout réinitialiser » garde les quatre réglages, par la même liste', async () => {
  const parent = await connexion('parent', 'papa1234');
  fs.mkdirSync(path.dirname(chemin()), { recursive: true });
  fs.writeFileSync(chemin(), JSON.stringify(progression('2026-12-20T10:00:00.000Z', { serie: 7 })));
  await regler(parent, 'en-tete', { enTeteDesCartes: 'les-deux' });
  await regler(parent, 'en-preparation', { montrerEnPreparation: true });
  await regler(parent, 'lecture-a-voix-haute', { lectureAVoixHaute: true });
  await regler(parent, 'chapitres', { chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } });
  const avant = lesReglagesDe(lire());
  assert.deepEqual(Object.keys(avant), [...REGLAGES_DU_PARENT], 'les quatre sont posés');
  const r = await fetch(`${base}/api/parent/reinitialiser/quatre`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify({ tout: true, confirme: true }) });
  assert.equal(r.status, 200);
  const p = lire();
  assert.equal(p.serie, 0, 'la progression est bien remise à zéro');
  assert.deepEqual(lesReglagesDe(p), avant, 'les réglages restent');
  fs.rmSync(chemin(), { force: true });
});

/*
  LA GARDE DE LA LISTE. Chaque route du parent qui écrit est rangée ici, avec un appel valable. On les
  appelle toutes, et on regarde les clés de la progression qui ont changé : hors « modifieLe », chacune
  doit être un réglage de la liste (outils/reglages-du-parent.js). Une route du parent ajoutée un jour
  sans être rangée ici fait échouer l'essai : il faut alors dire si elle règle quelque chose.
  Les routes qui ne touchent pas aux réglages (devoirs, codes, appareils, réinitialisation, remise à
  neuf) sont rangées comme telles ; on ne regarde que celles qui écrivent dans la progression.
*/
const ROUTES_QUI_REGLENT = {
  'post /api/parent/en-tete/:eleve': { enTeteDesCartes: 'cycle' },
  'post /api/parent/en-preparation/:eleve': { montrerEnPreparation: true },
  'post /api/parent/lecture-a-voix-haute/:eleve': { lectureAVoixHaute: true },
  'post /api/parent/chapitres/:eleve': { chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } },
};
const ROUTES_QUI_NE_REGLENT_RIEN = new Set([
  'get /api/parent/eleves', 'get /api/parent/appareils', 'delete /api/parent/appareils/:id', 'post /api/parent/codes/:eleve',
  'get /api/parent/progression/:eleve', 'get /api/parent/journal/:eleve',
  // Les fils ouverts de la relecture (30/12/2026) : elle LIT un fichier à part, data/commentaires/,
  // et ne touche à aucune progression.
  'get /api/parent/commentaires',
  // LE REPÈRE DE LA VISITE GUIDÉE (30/12/2026). Il écrit, mais dans data/parents/<parent>.json, un
  // fichier à lui : la progression d'un enfant n'est pas touchée. C'est voulu — le repère est un
  // réglage du PARENT sur lui-même, pas sur un enfant, et il ne voyage pas avec une progression.
  // Le GET en fait partie : il pose le repère la première fois (décision 13), et rien d'autre.
  'get /api/parent/nouveautes', 'post /api/parent/nouveautes/vu',
  'get /api/parent/devoirs/:eleve', 'post /api/parent/devoirs/:eleve', 'put /api/parent/devoirs/:eleve/:id', 'delete /api/parent/devoirs/:eleve/:id',
  // Ces deux-là réécrivent la progression, mais gardent les réglages (essai juste au-dessus, et la remise à
  // neuf, qui repart d'une progression vierge, est le seul « tout oublier » voulu : outils/compte.js).
  'post /api/parent/remettre-a-neuf/:eleve', 'post /api/parent/reinitialiser/:eleve',
]);

test('une route du parent ne range dans la progression que des réglages de la liste (sinon, l’essai échoue)', async () => {
  // Les routes du parent, lues dans le routeur d'une application neuve.
  const app = creerApplication({ dossierData: dossier, secret: 'test', delaiEchecMs: 0 });
  const routes = app.router.stack.filter((couche) => couche.route && couche.route.path.startsWith('/api/parent'))
    .flatMap((couche) => Object.keys(couche.route.methods).map((methode) => `${methode} ${couche.route.path}`));
  assert.ok(routes.length >= 16, 'le routeur est bien lu');
  for (const route of routes) {
    assert.ok(Object.hasOwn(ROUTES_QUI_REGLENT, route) || ROUTES_QUI_NE_REGLENT_RIEN.has(route),
      `route du parent inconnue de cet essai : « ${route} ». Si elle règle quelque chose dans la progression, ajouter le réglage à outils/reglages-du-parent.js et la route à ROUTES_QUI_REGLENT.`);
  }

  const parent = await connexion('parent', 'papa1234');
  for (const [route, corps] of Object.entries(ROUTES_QUI_REGLENT)) {
    fs.mkdirSync(path.dirname(chemin()), { recursive: true });
    const avant = progression('2026-12-20T10:00:00.000Z');
    fs.writeFileSync(chemin(), JSON.stringify(avant));
    const adresse = route.split(' ')[1].replace(':eleve', 'quatre');
    const r = await fetch(`${base}${adresse}`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
    assert.equal(r.status, 200, route);
    const apres = lire();
    const changees = [...new Set([...Object.keys(avant), ...Object.keys(apres)])]
      .filter((cle) => cle !== 'modifieLe' && JSON.stringify(avant[cle]) !== JSON.stringify(apres[cle]));
    assert.ok(changees.length > 0, `${route} range bien quelque chose`);
    for (const cle of changees) assert.ok(REGLAGES_DU_PARENT.includes(cle), `${route} range « ${cle} », qui n'est pas dans la liste des réglages du parent`);
  }
  fs.rmSync(chemin(), { force: true });
});

// ── L'aperçu connaît la classe ──────────────────────────────────────────────────────────────────

test('l’aperçu rend la classe de l’enfant (CE2, 4e, 2nde) ; sans classe, rien ; et l’aperçu n’écrit toujours rien', async () => {
  const parent = await connexion('parent', 'papa1234');
  const compte = async (eleve) => (await fetch(`${base}/apercu/${eleve}/api/compte`, { headers: { cookie: parent } })).json();
  assert.deepEqual(await compte('petit'), { identifiant: 'parent', role: 'parent', nomAppProvisoire: 'Test', apercu: 'petit', classe: 'CE2' });
  assert.equal((await compte('quatre')).classe, '4e');
  assert.equal((await compte('grand')).classe, '2nde');
  assert.equal('classe' in (await compte('sansclasse')), false);
  assert.equal((await fetch(`${base}/apercu/inconnu/api/compte`, { headers: { cookie: parent } })).status, 404);
  assert.equal((await fetch(`${base}/apercu/quatre/api/progression`, { method: 'PUT', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: '{}' })).status, 404);
  assert.equal((await fetch(`${base}/apercu/quatre/api/progression/copie-de-l-appli`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: '{}' })).status, 404);
});
