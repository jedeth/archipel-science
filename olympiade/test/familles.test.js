// test/familles.test.js — chaque parent ne voit que ses enfants (27/12/2026).
//
// Demande de Jérôme : Rodolphe est le parent de Garance ; il ne doit jamais atteindre Côme, Saul
// ni Lélio. Jusqu'ici le rôle « parent » n'était rattaché à aucun enfant : /api/parent/eleves
// rendait tous les élèves, /apercu/<eleve>/ ouvrait l'écran de n'importe lequel, et
// /api/parent/appareils listait les appareils de tous les comptes.
//
// On ajoute une clé « famille » (un slug) sur chaque compte, et « superAdmin » sur celui de
// Jérôme : lui voit toutes les familles, comme avant. On ajoute, on ne renomme rien.
//
// Un serveur à lui, sur des données jetables : aucun compte d'enfant, aucun mot de passe réel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { laFamilleDe, estSuperAdmin, comptesVisiblesPar, peutVoir, changerFamille, changerSuperAdmin } from '../outils/familles.js';

// Deux familles et un compte resté sans famille, comme comptes.json en portera.
const COMPTES = [
  { identifiant: 'chef', role: 'parent', famille: 'une', superAdmin: true },
  { identifiant: 'aine', role: 'eleve', classe: '2nde', famille: 'une' },
  { identifiant: 'cadet', role: 'eleve', classe: 'CE2', famille: 'une' },
  { identifiant: 'voisin', role: 'parent', famille: 'deux' },
  { identifiant: 'filleule', role: 'eleve', classe: 'CM2', famille: 'deux' },
  { identifiant: 'orphelin', role: 'eleve' },
];
const identifiants = (comptes) => comptes.map((c) => c.identifiant);

test('laFamilleDe : le slug, ou rien du tout', () => {
  assert.equal(laFamilleDe({ identifiant: 'aine', famille: 'une' }), 'une');
  assert.equal(laFamilleDe({ identifiant: 'orphelin' }), null);
  // Une clé abîmée ne vaut pas une famille : on ne devine pas.
  assert.equal(laFamilleDe({ famille: '' }), null);
  assert.equal(laFamilleDe({ famille: 3 }), null);
  assert.equal(laFamilleDe(null), null);
  assert.equal(laFamilleDe(undefined), null);
});

test('estSuperAdmin : vrai pour le seul « superAdmin: true »', () => {
  assert.equal(estSuperAdmin({ superAdmin: true }), true);
  assert.equal(estSuperAdmin({ superAdmin: 'oui' }), false, 'une chaîne ne donne pas les pleins pouvoirs');
  assert.equal(estSuperAdmin({ superAdmin: 1 }), false);
  assert.equal(estSuperAdmin({}), false);
  assert.equal(estSuperAdmin(null), false);
});

test('comptesVisiblesPar : un parent ne voit que sa famille', () => {
  assert.deepEqual(identifiants(comptesVisiblesPar(COMPTES, 'voisin')), ['voisin', 'filleule']);
});

test('comptesVisiblesPar : le super admin voit toutes les familles, et les comptes sans famille', () => {
  assert.deepEqual(identifiants(comptesVisiblesPar(COMPTES, 'chef')), identifiants(COMPTES));
});

test('comptesVisiblesPar : sans famille, un parent ne voit que lui-même', () => {
  // Le défaut ferme : un compte mal rangé n'ouvre rien à personne.
  const comptes = [...COMPTES, { identifiant: 'seul', role: 'parent' }];
  assert.deepEqual(identifiants(comptesVisiblesPar(comptes, 'seul')), ['seul']);
  // Et personne ne voit « orphelin », sauf le super admin.
  assert.equal(identifiants(comptesVisiblesPar(comptes, 'voisin')).includes('orphelin'), false);
});

test('comptesVisiblesPar : tant qu’aucune famille n’est déclarée, rien ne change pour personne', () => {
  // La règle s'allume le jour où le serveur connaît sa première famille. Avant, un comptes.json
  // d'avant le 27/12/2026 se lit comme il se lisait : une seule famille, le parent voit ses enfants.
  // Sans cela, la nouvelle version mise en ligne avant la migration du fichier n'aurait plus rien
  // montré à Jérôme, et cent essais écrits avant cette tranche seraient faux.
  const avant = [
    { identifiant: 'papa', role: 'parent' },
    { identifiant: 'un', role: 'eleve' },
    { identifiant: 'deux', role: 'eleve' },
  ];
  assert.deepEqual(identifiants(comptesVisiblesPar(avant, 'papa')), ['papa', 'un', 'deux']);
  assert.equal(peutVoir(avant, 'papa', 'un'), true);
  // Une seule famille déclarée suffit à l'allumer, et les comptes restés dehors s'éteignent.
  const unePremiere = [...avant, { identifiant: 'voisin', role: 'parent', famille: 'deux' }];
  assert.deepEqual(identifiants(comptesVisiblesPar(unePremiere, 'papa')), ['papa']);
  assert.equal(peutVoir(unePremiere, 'papa', 'un'), false);
});

test('comptesVisiblesPar : un identifiant inconnu ne voit rien', () => {
  assert.deepEqual(comptesVisiblesPar(COMPTES, 'personne'), []);
  assert.deepEqual(comptesVisiblesPar(COMPTES, undefined), []);
});

test('peutVoir : la question que posera chaque route', () => {
  assert.equal(peutVoir(COMPTES, 'voisin', 'filleule'), true);
  assert.equal(peutVoir(COMPTES, 'voisin', 'aine'), false, 'l’enfant de l’autre famille');
  assert.equal(peutVoir(COMPTES, 'voisin', 'orphelin'), false, 'le compte sans famille');
  assert.equal(peutVoir(COMPTES, 'chef', 'filleule'), true, 'le super admin');
  assert.equal(peutVoir(COMPTES, 'voisin', 'voisin'), true, 'lui-même');
});

test('changerFamille : range un compte, ou l’en sort', () => {
  const range = changerFamille(COMPTES, 'orphelin', 'deux');
  assert.equal(range.find((c) => c.identifiant === 'orphelin').famille, 'deux');
  assert.equal(COMPTES.find((c) => c.identifiant === 'orphelin').famille, undefined, 'la liste reçue ne bouge pas');
  const sorti = changerFamille(COMPTES, 'filleule', 'aucune');
  assert.equal('famille' in sorti.find((c) => c.identifiant === 'filleule'), false, 'la clé part, elle ne reste pas vide');
  assert.throws(() => changerFamille(COMPTES, 'personne', 'une'), /Compte inconnu/);
  assert.throws(() => changerFamille(COMPTES, 'aine', 'Une Famille'), /Famille invalide/, 'même forme qu’un identifiant');
});

test('changerSuperAdmin : donne et retire les pleins pouvoirs', () => {
  const donne = changerSuperAdmin(COMPTES, 'voisin', true);
  assert.equal(estSuperAdmin(donne.find((c) => c.identifiant === 'voisin')), true);
  const retire = changerSuperAdmin(COMPTES, 'chef', false);
  assert.equal('superAdmin' in retire.find((c) => c.identifiant === 'chef'), false, 'la clé part');
  assert.throws(() => changerSuperAdmin(COMPTES, 'aine', true), /pas un parent/, 'jamais un élève');
  assert.throws(() => changerSuperAdmin(COMPTES, 'personne', true), /Compte inconnu/);
});

// ── Le serveur : les vraies routes du parent ─────────────────────────────────────────────────────

import { test as essai, before, after } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';

let dossier;
let serveur;
let base;

function cookiesDe(reponse) {
  return reponse.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}
// Un parent sans TOTP entre avec son seul mot de passe : pas de second facteur à jouer ici.
async function connexion(identifiant, mdp) {
  const r = await fetch(`${base}/api/connexion`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse: mdp }), redirect: 'manual',
  });
  assert.equal(r.status, 200, `connexion de ${identifiant}`);
  return cookiesDe(r);
}

// Deux familles : « une » (le super admin et ses deux enfants) et « deux » (le voisin et sa fille).
before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'familles-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify([
    { identifiant: 'chef', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent', famille: 'une', superAdmin: true },
    { identifiant: 'aine', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: '2nde', famille: 'une' },
    { identifiant: 'cadet', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: 'CE2', famille: 'une' },
    { identifiant: 'voisin', hachage: bcrypt.hashSync('voisin1234', 4), role: 'parent', famille: 'deux' },
    { identifiant: 'filleule', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: 'CM2', famille: 'deux' },
    { identifiant: 'orphelin', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },
  ]));
  // Un appareil par compte, pour voir ce que chaque parent en apprend.
  fs.writeFileSync(path.join(dossier, 'appareils.json'), JSON.stringify({
    appareils: [
      { id: 'app-aine', compte: 'aine', nom: 'Le téléphone de l’aîné', creeLe: '2026-12-01T10:00:00.000Z', dernierUsage: '2026-12-20T10:00:00.000Z' },
      { id: 'app-filleule', compte: 'filleule', nom: 'La tablette de la filleule', creeLe: '2026-12-01T10:00:00.000Z', dernierUsage: '2026-12-20T10:00:00.000Z' },
      { id: 'app-voisin', compte: 'voisin', nom: 'L’ordinateur du voisin', creeLe: '2026-12-01T10:00:00.000Z', dernierUsage: '2026-12-20T10:00:00.000Z' },
    ],
    codes: [],
  }));
  const app = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0, limiteEssais: { echecs: 1000, fenetreMs: 15 * 60 * 1000 } });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

// Toutes les routes qui portent « :eleve » : elles passent par le même point de contrôle.
const ROUTES_AVEC_ELEVE = [
  ['GET', (e) => `/apercu/${e}/`],
  ['GET', (e) => `/apercu/${e}/api/progression`],
  ['GET', (e) => `/apercu/${e}/api/compte`],
  ['POST', (e) => `/apercu/${e}/api/journal`],
  ['POST', (e) => `/api/parent/codes/${e}`],
  ['GET', (e) => `/api/parent/progression/${e}`],
  ['GET', (e) => `/api/parent/journal/${e}`],
  ['GET', (e) => `/api/parent/devoirs/${e}`],
  ['POST', (e) => `/api/parent/devoirs/${e}`],
  ['PUT', (e) => `/api/parent/devoirs/${e}/1`],
  ['DELETE', (e) => `/api/parent/devoirs/${e}/1`],
  ['POST', (e) => `/api/parent/remettre-a-neuf/${e}`],
  ['POST', (e) => `/api/parent/reinitialiser/${e}`],
  ['POST', (e) => `/api/parent/en-tete/${e}`],
  ['POST', (e) => `/api/parent/en-preparation/${e}`],
  ['POST', (e) => `/api/parent/lecture-a-voix-haute/${e}`],
  ['POST', (e) => `/api/parent/chapitres/${e}`],
];

function appeler(methode, chemin, cookies) {
  return fetch(`${base}${chemin}`, {
    method: methode, headers: { cookie: cookies, 'Content-Type': 'application/json' },
    body: methode === 'GET' ? undefined : '{}', redirect: 'manual',
  });
}

essai('l’enfant d’une autre famille est « inconnu » sur chacune des routes du parent', async () => {
  const voisin = await connexion('voisin', 'voisin1234');
  for (const [methode, chemin] of ROUTES_AVEC_ELEVE) {
    const r = await appeler(methode, chemin('aine'), voisin);
    assert.equal(r.status, 404, `${methode} ${chemin('aine')}`);
    // 404 et non 403 : le voisin n'apprend même pas que « aine » existe.
    assert.deepEqual(await r.json(), { erreur: 'Élève inconnu.' }, `${methode} ${chemin('aine')}`);
  }
});

essai('un élève sans famille n’est visible d’aucun parent', async () => {
  const voisin = await connexion('voisin', 'voisin1234');
  const r = await appeler('GET', '/api/parent/progression/orphelin', voisin);
  assert.equal(r.status, 404);
});

essai('son propre enfant reste atteignable', async () => {
  const voisin = await connexion('voisin', 'voisin1234');
  const r = await appeler('GET', '/api/parent/progression/filleule', voisin);
  assert.equal(r.status, 200);
});

essai('le super admin atteint les enfants de toutes les familles', async () => {
  const chef = await connexion('chef', 'papa1234');
  for (const eleve of ['aine', 'filleule', 'orphelin']) {
    const r = await appeler('GET', `/api/parent/progression/${eleve}`, chef);
    assert.equal(r.status, 200, eleve);
  }
});

essai('la liste des élèves ne montre que ceux de sa famille', async () => {
  const voisin = await connexion('voisin', 'voisin1234');
  const liste = await (await appeler('GET', '/api/parent/eleves', voisin)).json();
  assert.deepEqual(liste, [{ identifiant: 'filleule', classe: 'CM2' }]);
});

essai('la liste des élèves, pour le super admin, les montre tous', async () => {
  const chef = await connexion('chef', 'papa1234');
  const liste = await (await appeler('GET', '/api/parent/eleves', chef)).json();
  assert.deepEqual(liste.map((e) => e.identifiant), ['aine', 'cadet', 'filleule', 'orphelin']);
});

essai('les appareils : ceux de sa famille, jamais ceux d’une autre', async () => {
  const voisin = await connexion('voisin', 'voisin1234');
  const { appareils } = await (await appeler('GET', '/api/parent/appareils', voisin)).json();
  assert.deepEqual(appareils.map((a) => a.id).sort(), ['app-filleule', 'app-voisin']);
});

essai('les appareils, pour le super admin : tous', async () => {
  const chef = await connexion('chef', 'papa1234');
  const { appareils } = await (await appeler('GET', '/api/parent/appareils', chef)).json();
  assert.deepEqual(appareils.map((a) => a.id).sort(), ['app-aine', 'app-filleule', 'app-voisin']);
});

essai('révoquer l’appareil d’une autre famille : refusé, et l’appareil reste', async () => {
  const voisin = await connexion('voisin', 'voisin1234');
  const r = await appeler('DELETE', '/api/parent/appareils/app-aine', voisin);
  assert.equal(r.status, 404);
  const fichier = JSON.parse(fs.readFileSync(path.join(dossier, 'appareils.json'), 'utf8'));
  assert.equal(fichier.appareils.some((a) => a.id === 'app-aine'), true, 'l’appareil de l’autre famille n’a pas bougé');
});

essai('révoquer l’appareil de son propre enfant : accepté', async () => {
  const voisin = await connexion('voisin', 'voisin1234');
  const r = await appeler('DELETE', '/api/parent/appareils/app-filleule', voisin);
  assert.equal(r.status, 200);
});

// ── L'outil des comptes : ranger un compte dans une famille ──────────────────────────────────────

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const OUTIL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'outils', 'compte.js');

essai('les commandes « famille » et « super-admin », de bout en bout, dans un dossier jetable', () => {
  const jetable = fs.mkdtempSync(path.join(os.tmpdir(), 'outil-familles-'));
  // DATA, toujours : l'outil ne doit jamais écrire dans les vrais comptes (le piège du 13/10).
  const lancer = (...args) => spawnSync(process.execPath, [OUTIL, ...args], { env: { ...process.env, DATA: jetable }, encoding: 'utf8' });
  const lus = () => JSON.parse(fs.readFileSync(path.join(jetable, 'comptes.json'), 'utf8'));
  const compte = (id) => lus().find((c) => c.identifiant === id);
  try {
    fs.writeFileSync(path.join(jetable, 'comptes.json'), JSON.stringify([
      { identifiant: 'papa', role: 'parent', hachage: 'x' },
      { identifiant: 'fils', role: 'eleve', classe: 'CM2', hachage: 'y' },
    ]));

    // Ranger les deux comptes dans la même famille.
    assert.equal(lancer('famille', 'papa', 'chezeux').status, 0);
    assert.equal(lancer('famille', 'fils', 'chezeux').status, 0);
    assert.equal(compte('papa').famille, 'chezeux');
    assert.equal(compte('fils').famille, 'chezeux');
    assert.equal(compte('fils').classe, 'CM2', 'la classe ne bouge pas');

    // L'en sortir.
    assert.equal(lancer('famille', 'fils', 'aucune').status, 0);
    assert.equal('famille' in compte('fils'), false);

    // Les pleins pouvoirs, donnés puis retirés ; jamais à un élève.
    assert.equal(lancer('super-admin', 'papa', 'oui').status, 0);
    assert.equal(compte('papa').superAdmin, true);
    assert.equal(lancer('super-admin', 'papa', 'non').status, 0);
    assert.equal('superAdmin' in compte('papa'), false);
    const refus = lancer('super-admin', 'fils', 'oui');
    assert.equal(refus.status, 1);
    assert.match(refus.stderr, /pas un parent/);

    // Un compte inconnu, une famille mal écrite : refusés, rien n'est touché.
    const avant = fs.readFileSync(path.join(jetable, 'comptes.json'), 'utf8');
    assert.equal(lancer('famille', 'fantome', 'chezeux').status, 1);
    assert.equal(lancer('famille', 'papa', 'Chez Eux').status, 1);
    assert.equal(fs.readFileSync(path.join(jetable, 'comptes.json'), 'utf8'), avant);

    // « lister » dit la famille : c'est là qu'on vérifie qu'aucun compte n'est resté dehors.
    assert.equal(lancer('famille', 'fils', 'chezeux').status, 0);
    assert.equal(lancer('super-admin', 'papa', 'oui').status, 0);
    const liste = lancer('lister').stdout;
    assert.match(liste, /^papa\tparent\tfamille chezeux\tsuper admin$/m);
    assert.match(liste, /^fils\televe\tCM2\tfamille chezeux$/m);
    // Un compte sans famille se voit du premier coup d'œil.
    assert.equal(lancer('famille', 'fils', 'aucune').status, 0);
    assert.match(lancer('lister').stdout, /^fils\televe\tCM2\tSANS FAMILLE$/m);
  } finally {
    fs.rmSync(jetable, { recursive: true, force: true });
  }
});
