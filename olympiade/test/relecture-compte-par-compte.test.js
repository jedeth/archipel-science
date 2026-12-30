// test/relecture-compte-par-compte.test.js — l'anti-but, pris compte par compte (30/12/2026).
//
// L'ANTI-BUT DE LA CONCEPTION (§ 5.8) : un enfant ne voit JAMAIS rien de la relecture. Pas une
// route, pas un octet, pas un indice. Un échec dans ce fichier est cet anti-but atteint : il se
// corrige avant tout le reste.
//
// Sur le modèle de test/familles.test.js, qui prend les dix-sept routes du parent une par une :
// ici, les trois routes de la relecture × cinq comptes, en tableau. Un tableau plutôt que des
// essais épars, parce que le trou à craindre n'est pas une route qui répond mal — c'est une
// CASE QU'ON N'A PAS REGARDÉE.
//
// Les autres essais (test/commentaires-routes.test.js) vérifient que les routes FONCTIONNENT.
// Celui-ci vérifie qu'elles se TAISENT.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';
import { ENTETE_DES_COMMENTAIRES } from '../outils/fichier-des-commentaires.js';

let dossier, serveur, base;

const cookiesDe = (r) => r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');

function reunir(avant, apres) {
  const par = new Map();
  for (const morceau of [avant, apres].join('; ').split('; ').filter(Boolean)) {
    par.set(morceau.slice(0, morceau.indexOf('=')), morceau);
  }
  return [...par.values()].join('; ');
}

async function motDePasse(identifiant, mdp) {
  const r = await fetch(`${base}/api/connexion`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse: mdp }), redirect: 'manual',
  });
  return { r, cookies: cookiesDe(r) };
}

/** Une connexion complète. Un élève sur un appareil inconnu donne un code, délivré par « chef ». */
async function connexion(identifiant, mdp) {
  const premiere = await motDePasse(identifiant, mdp);
  const reponse = await premiere.r.clone().json();
  if (reponse.secondFacteur !== 'code') {
    assert.equal(premiere.r.status, 200, `connexion de ${identifiant}`);
    return premiere.cookies;
  }
  const duChef = (await motDePasse('chef', 'papa1234')).cookies;
  const { code } = await (await fetch(`${base}/api/parent/codes/${identifiant}`, {
    method: 'POST', headers: { cookie: duChef },
  })).json();
  const seconde = await fetch(`${base}/api/connexion/second-facteur`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: premiere.cookies },
    body: JSON.stringify({ code }),
  });
  assert.equal(seconde.status, 200, `second facteur de ${identifiant}`);
  return reunir(premiere.cookies, cookiesDe(seconde));
}

const MDP = {
  chef: 'papa1234', relecteur: 'secret123', ecolier: 'secret123',
  voisin: 'voisin1234', patron: 'patron1234',
};

/*
  CINQ COMPTES, choisis pour couvrir toutes les combinaisons qui comptent :
    chef      un parent QUI PORTE le droit — le cas de Jérôme ;
    relecteur un ÉLÈVE qui porte le droit — le compte « test » des essais ;
    ecolier   un élève ordinaire — Côme, Saul, Lélio : celui qu'il faut protéger ;
    voisin    un parent d'une AUTRE famille, sans le droit — Rodolphe ;
    patron    un SUPER ADMIN SANS le droit — la combinaison la plus facile à rater, car on
              suppose volontiers que le super admin voit tout. Il ne voit pas ceci.
*/
const COMPTES = [
  { identifiant: 'chef', hachage: bcrypt.hashSync(MDP.chef, 4), role: 'parent', famille: 'une', superAdmin: true, relecteur: true },
  { identifiant: 'relecteur', hachage: bcrypt.hashSync(MDP.relecteur, 4), role: 'eleve', famille: 'une', relecteur: true },
  { identifiant: 'ecolier', hachage: bcrypt.hashSync(MDP.ecolier, 4), role: 'eleve', classe: '4e', famille: 'une' },
  { identifiant: 'voisin', hachage: bcrypt.hashSync(MDP.voisin, 4), role: 'parent', famille: 'deux' },
  { identifiant: 'patron', hachage: bcrypt.hashSync(MDP.patron, 4), role: 'parent', famille: 'trois', superAdmin: true },
];

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'relecture-compte-par-compte-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify(COMPTES));
  const app = creerApplication({
    dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0,
    limiteEssais: { echecs: 1000, fenetreMs: 15 * 60 * 1000 },
  });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur?.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

const unCommentaire = (id, sur = 'etape:ep1') => ({
  id, quand: '2026-12-30T08:00:00.000Z', qui: null, appareil: 'a1', sorte: 'commentaire', sur,
  etiquette: 'ambigu', texte: 'La consigne est ambiguë.',
  contexte: { gabarit: 'DOUBLE', graine: 7, largeur: 390, hauteur: 844 }, repond_a: null,
});

// ---- LE TABLEAU : trois routes × cinq comptes ------------------------------------------------

/*
  Ce que chaque compte doit recevoir, route par route. 404 = « cette route n'existe pas » ; c'est
  la seule réponse permise à qui n'a pas le droit. Un 403 dirait « elle existe, mais pas pour
  toi », et c'est déjà trop.

  L'EXCEPTION ASSUMÉE : /api/parent/commentaires est derrière la garde partagée des dix-sept
  routes du parent (serveur.js), qui répond 403 à un non-parent AVANT d'arriver à notre garde.
  Un élève y reçoit donc 403 — la même réponse que pour les seize autres routes du parent, qui
  n'apprend rien de particulier sur la relecture. La garde du DROIT, elle, répond bien 404 :
  c'est le cas « patron » et le cas « voisin ».
*/
const ATTENDU = {
  //           GET /api/commentaires   POST /api/commentaires   GET /api/parent/commentaires
  chef:      { lire: 200, deposer: 200, parent: 200 },
  relecteur: { lire: 200, deposer: 200, parent: 403 },
  ecolier:   { lire: 404, deposer: 404, parent: 403 },
  voisin:    { lire: 404, deposer: 404, parent: 404 },
  patron:    { lire: 404, deposer: 404, parent: 404 },
};

test('les trois routes de la relecture, compte par compte', async () => {
  let numero = 0;
  for (const [qui, attendu] of Object.entries(ATTENDU)) {
    const cookie = await connexion(qui, MDP[qui]);

    const lire = await fetch(`${base}/api/commentaires`, { headers: { cookie } });
    assert.equal(lire.status, attendu.lire, `GET /api/commentaires pour « ${qui} »`);

    numero += 1;
    const deposer = await fetch(`${base}/api/commentaires`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie, [ENTETE_DES_COMMENTAIRES]: qui },
      body: JSON.stringify({ lignes: [unCommentaire(`d${numero}`)] }),
    });
    assert.equal(deposer.status, attendu.deposer, `POST /api/commentaires pour « ${qui} »`);

    const duParent = await fetch(`${base}/api/parent/commentaires`, { headers: { cookie } });
    assert.equal(duParent.status, attendu.parent, `GET /api/parent/commentaires pour « ${qui} »`);
  }
});

test('aucun compte sans le droit ne laisse de trace dans data/commentaires/', () => {
  // Le corollaire du tableau : un refus n'écrit rien. Un fichier au nom d'un enfant, même
  // vide, serait déjà une trace de la relecture dans ses données.
  const ranges = fs.existsSync(path.join(dossier, 'commentaires'))
    ? fs.readdirSync(path.join(dossier, 'commentaires')) : [];
  assert.deepEqual(ranges.sort(), ['chef.jsonl', 'relecteur.jsonl'],
    'seuls les deux comptes qui portent le droit ont un fichier');
});

// ---- Ce que la relecture ne doit toucher nulle part -------------------------------------------

test('le commentaire d’un relecteur n’entre dans AUCUNE route que l’enfant lit', async () => {
  // Un enfant lit sa progression, son journal, ses devoirs et son compte. Le mot « relecture »
  // ne doit apparaître dans aucun des quatre, ni le texte d'un commentaire.
  const duRelecteur = await connexion('relecteur', MDP.relecteur);
  await fetch(`${base}/api/commentaires`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: duRelecteur, [ENTETE_DES_COMMENTAIRES]: 'relecteur' },
    body: JSON.stringify({ lignes: [unCommentaire('t1')] }),
  });
  const cookie = await connexion('ecolier', MDP.ecolier);
  for (const route of ['/api/compte', '/api/progression', '/api/devoirs']) {
    const r = await fetch(`${base}${route}`, { headers: { cookie } });
    const texte = await r.text();
    assert.doesNotMatch(texte, /ambigu|relect|commentaire/i, `${route} ne dit rien de la relecture`);
  }
});

test('l’aperçu du parent n’ouvre pas la relecture (§ 5.1, hors périmètre)', async () => {
  // Un seul compte commente, un seul fichier le reçoit : un fil ne traverse jamais deux
  // fichiers. Si l'aperçu ouvrait la route, le commentaire de Jérôme « en tant que Côme »
  // irait dans le fichier de Côme.
  const cookie = await connexion('chef', MDP.chef);
  const r = await fetch(`${base}/apercu/ecolier/api/commentaires`, { headers: { cookie } });
  assert.equal(r.status, 404, 'cette route n’existe pas');
});

test('« Tout réinitialiser » ne touche pas le fichier des commentaires', async () => {
  // La réinitialisation efface la progression de l'enfant. Les commentaires ne sont pas à
  // l'enfant : ils sont la trace du travail de relecture, et ils survivent.
  const duRelecteur = await connexion('relecteur', MDP.relecteur);
  await fetch(`${base}/api/commentaires`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: duRelecteur, [ENTETE_DES_COMMENTAIRES]: 'relecteur' },
    body: JSON.stringify({ lignes: [unCommentaire('r1', 'carte:distributivite')] }),
  });
  const chemin = path.join(dossier, 'commentaires', 'relecteur.jsonl');
  const avant = fs.readFileSync(chemin, 'utf8');

  const duChef = await connexion('chef', MDP.chef);
  const remise = await fetch(`${base}/api/parent/reinitialiser/relecteur`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', cookie: duChef }, body: JSON.stringify({}),
  });
  assert.ok(remise.status < 500, `la réinitialisation répond ${remise.status}`);
  assert.equal(fs.readFileSync(chemin, 'utf8'), avant, 'le fichier des commentaires est intact');
});

test('la page du parent ne sert aucun commentaire dans la section « Jeu de sciences »', async () => {
  // Le journal du jeu et les commentaires sont deux fichiers, deux routes, deux sections.
  // Un commentaire qui s'y glisserait serait lisible par un parent sans le droit.
  const cookie = await connexion('chef', MDP.chef);
  const r = await fetch(`${base}/api/parent/journal/relecteur`, { headers: { cookie } });
  assert.equal(r.status, 200);
  assert.doesNotMatch(await r.text(), /ambigu|La consigne est/i);
});
