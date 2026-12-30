// test/commentaires-routes.test.js — les routes des commentaires de relecture (30/12/2026).
//
// Trois routes, une règle : SANS LE DROIT, 404 — jamais 403. Comme pour les familles, un 403
// dirait « cette route existe, mais pas pour toi », et c'est déjà trop : Rodolphe ne doit pas
// même apprendre qu'une boucle de relecture existe, et un enfant encore moins.
//
// L'essai le plus important de ce fichier est le premier : il prend les trois routes compte par
// compte. L'anti-but de la conception est qu'un enfant voie quoi que ce soit de la relecture ;
// un échec ici est cet anti-but atteint.
//
// Un serveur à lui, sur des données jetables : aucun compte d'enfant, aucun mot de passe réel.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';
import { ENTETE_DES_COMMENTAIRES } from '../outils/fichier-des-commentaires.js';

let dossier;
let serveur;
let base;

function cookiesDe(reponse) {
  return reponse.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}

/**
 * Réunit deux chaînes de cookies, le dernier l'emportant à nom égal.
 * Sans cela, le cookie de pré-session posé par le mot de passe masquerait celui que le second
 * facteur vient de poser, et la session resterait fermée.
 */
function reunir(avant, apres) {
  const par = new Map();
  for (const morceau of [avant, apres].join('; ').split('; ').filter(Boolean)) {
    par.set(morceau.slice(0, morceau.indexOf('=')), morceau);
  }
  return [...par.values()].join('; ');
}

/** Le mot de passe seul. Rend la réponse et les cookies. */
async function motDePasse(identifiant, mdp) {
  const r = await fetch(`${base}/api/connexion`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse: mdp }), redirect: 'manual',
  });
  return { r, cookies: cookiesDe(r) };
}

/**
 * Une connexion complète. Un élève sur un appareil inconnu doit donner un second facteur : un
 * code lu sur la page du parent. « chef » n'a pas de TOTP, il entre avec son seul mot de passe
 * et peut donc en délivrer un. Même rouage que test/sessions-et-en-tetes.test.js.
 */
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

/** Dépose des lignes au nom du compte connecté. */
const deposer = (cookie, compte, lignes, entete = compte) => fetch(`${base}/api/commentaires`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', cookie, ...(entete === null ? {} : { [ENTETE_DES_COMMENTAIRES]: entete }) },
  body: JSON.stringify({ lignes }),
});

const unCommentaire = (id, sur = 'etape:ep1', quand = '2026-12-30T08:00:00.000Z') => ({
  id, quand, qui: null, appareil: 'a1', sorte: 'commentaire', sur,
  etiquette: 'ambigu', texte: 'La consigne est ambiguë.', contexte: { gabarit: 'DOUBLE', graine: 7 }, repond_a: null,
});

/** Les comptes : deux familles, et le droit de relecture posé sur un élève et sur un parent. */
const COMPTES = [
  { identifiant: 'chef', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent', famille: 'une', superAdmin: true, relecteur: true },
  { identifiant: 'essai', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', famille: 'une', relecteur: true },
  { identifiant: 'aine', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: '2nde', famille: 'une' },
  { identifiant: 'voisin', hachage: bcrypt.hashSync('voisin1234', 4), role: 'parent', famille: 'deux' },
  { identifiant: 'filleule', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', classe: 'CM2', famille: 'deux' },
  // La famille de démonstration (30/12/2026, visite guidée T3) : c'est elle, et elle seule, qui
  // ouvre la porte « une visite au choix ». `montreur` est un ÉLÈVE, comme `test` en production.
  { identifiant: 'montreur', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', famille: 'demo' },
];

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'commentaires-routes-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify(COMPTES));
  const app = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0, limiteEssais: { echecs: 1000, fenetreMs: 15 * 60 * 1000 } });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur?.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

// ---- L'anti-but : sans le droit, rien ------------------------------------------------------

test('sans le droit : les routes de la relecture répondent 404, jamais 403', async () => {
  // Compte par compte, route par route. Un 403 dirait « cette route existe, mais pas pour toi » :
  // c'est déjà trop. Une seule exception, et elle est ANTÉRIEURE à ce chantier : la garde
  // partagée de /api/parent répond 403 à qui n'est pas parent, pour ses dix-sept routes. Un
  // élève reçoit donc d'elle la même réponse que sur /api/parent/eleves depuis toujours : elle
  // n'apprend rien de la relecture. Ce qui compte ici, c'est qu'un PARENT sans le droit reçoive
  // un 404 — vérifié juste après.
  const sansDroit = [
    ['aine', 'secret123'],          // un élève ordinaire
    ['voisin', 'voisin1234'],       // un parent ordinaire, d'une autre famille
    ['filleule', 'secret123'],      // une élève d'une autre famille
  ];
  for (const [identifiant, mdp] of sansDroit) {
    const cookie = await connexion(identifiant, mdp);
    const depot = await deposer(cookie, identifiant, [unCommentaire('x1')]);
    assert.equal(depot.status, 404, `POST /api/commentaires pour ${identifiant}`);
    const lecture = await fetch(`${base}/api/commentaires`, { headers: { cookie } });
    assert.equal(lecture.status, 404, `GET /api/commentaires pour ${identifiant}`);
  }
});

test('un parent sans le droit : la section n’existe pas pour lui (404)', async () => {
  // Rodolphe ne doit pas même apprendre qu'une boucle de relecture existe.
  const cookie = await connexion('voisin', 'voisin1234');
  const r = await fetch(`${base}/api/parent/commentaires`, { headers: { cookie } });
  assert.equal(r.status, 404);
});

test('un élève reçoit de la garde partagée de /api/parent sa réponse habituelle', async () => {
  // Antérieur à ce chantier, et le même pour les dix-sept routes du parent : on ne change pas
  // cette garde pour une seule route, ce serait une incohérence de plus, pas une fuite de moins.
  const cookie = await connexion('aine', 'secret123');
  const r = await fetch(`${base}/api/parent/commentaires`, { headers: { cookie } });
  assert.equal(r.status, 403);
  const temoin = await fetch(`${base}/api/parent/eleves`, { headers: { cookie } });
  assert.equal(temoin.status, 403, 'la même réponse que sur une route du parent qui existe depuis toujours');
});

test('un relecteur élève n’atteint pas la route du parent', async () => {
  // Le droit veut dire « prend part à la boucle », pas « peut tout » : « essai » commente en
  // jouant, il ne lit pas la liste des fils dans une page de parent.
  const cookie = await connexion('essai', 'secret123');
  const r = await fetch(`${base}/api/parent/commentaires`, { headers: { cookie } });
  assert.equal(r.status, 403, 'la garde partagée de /api/parent passe avant celle du droit');
});

test('GET /api/compte : « relecteur » n’apparaît que pour qui l’a', async () => {
  const avec = await (await fetch(`${base}/api/compte`, { headers: { cookie: await connexion('essai', 'secret123') } })).json();
  assert.equal(avec.relecteur, true);
  const sans = await (await fetch(`${base}/api/compte`, { headers: { cookie: await connexion('aine', 'secret123') } })).json();
  assert.equal('relecteur' in sans, false, 'le champ est absent, pas « false »');
});

// ---- Le dépôt -------------------------------------------------------------------------------

test('avec le droit : un commentaire se dépose et revient dans les fils', async () => {
  const cookie = await connexion('essai', 'secret123');
  const r = await deposer(cookie, 'essai', [unCommentaire('d1')]);
  assert.equal(r.status, 200);
  const corps = await r.json();
  assert.equal(corps.recus, 1);
  assert.equal(corps.refuses, 0);
  assert.equal(corps.plein, false);
  const fil = corps.fils.find((f) => f.id === 'd1');
  assert.ok(fil, 'le fil revient dans la réponse, pour que chaque appareil l’ait en entier');
  assert.equal(fil.sur, 'etape:ep1');
  assert.equal(fil.etat, 'ouvert');
  // Et on le relit par GET.
  const lu = await (await fetch(`${base}/api/commentaires`, { headers: { cookie } })).json();
  assert.ok(lu.fils.some((f) => f.id === 'd1'));
});

test('le même envoi rejoué : connu, pas dupliqué', async () => {
  const cookie = await connexion('essai', 'secret123');
  await deposer(cookie, 'essai', [unCommentaire('d2')]);
  const encore = await (await deposer(cookie, 'essai', [unCommentaire('d2')])).json();
  assert.equal(encore.recus, 0);
  assert.equal(encore.connus, 1);
});

test('l’en-tête manquant : 400 ; l’en-tête d’un autre compte : 403 autre-compte', async () => {
  // Même garde-fou que pour le journal : sur un appareil partagé, une page peut rester affichée
  // alors que la session est passée à un autre compte.
  const cookie = await connexion('essai', 'secret123');
  const sans = await deposer(cookie, 'essai', [unCommentaire('d3')], null);
  assert.equal(sans.status, 400);
  const autre = await deposer(cookie, 'essai', [unCommentaire('d3')], 'chef');
  assert.equal(autre.status, 403);
  assert.equal((await autre.json()).erreur, 'autre-compte');
});

test('un envoi mal formé : 400, et rien n’est rangé', async () => {
  const cookie = await connexion('essai', 'secret123');
  const r = await fetch(`${base}/api/commentaires`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie, [ENTETE_DES_COMMENTAIRES]: 'essai' },
    body: JSON.stringify({ pas_des_lignes: [] }),
  });
  assert.equal(r.status, 400);
});

test('une ligne refusée est comptée, les autres passent', async () => {
  const cookie = await connexion('essai', 'secret123');
  const corps = await (await deposer(cookie, 'essai', [
    { ...unCommentaire('d4'), sur: null },
    unCommentaire('d5'),
  ])).json();
  assert.equal(corps.refuses, 1);
  assert.equal(corps.recus, 1);
});

// ---- La route du parent ---------------------------------------------------------------------

test('GET /api/parent/commentaires : les comptes visibles et relecteurs, et eux seuls', async () => {
  const cookie = await connexion('essai', 'secret123');
  await deposer(cookie, 'essai', [unCommentaire('p1', 'carte:distributivite')]);
  const duChef = await fetch(`${base}/api/parent/commentaires`, { headers: { cookie: await connexion('chef', 'papa1234') } });
  assert.equal(duChef.status, 200);
  const corps = await duChef.json();
  const noms = corps.comptes.map((c) => c.compte).sort();
  // « essai » (relecteur, même famille) et « chef » lui-même : « aine » et les autres n'ont pas
  // le droit, donc ils n'ont pas de section du tout.
  assert.deepEqual(noms, ['chef', 'essai']);
  const essai = corps.comptes.find((c) => c.compte === 'essai');
  assert.ok(essai.fils.some((f) => f.id === 'p1'));
});

// ---- Le droit retiré pendant la session (point de vigilance 1) --------------------------------

test('le droit retiré pendant la session : le prochain envoi est un 404', async () => {
  // La garde relit comptes.json à chaque requête, comme celle des familles : une session ouverte
  // ne garde pas un droit qu'on vient de retirer.
  const cookie = await connexion('essai', 'secret123');
  assert.equal((await deposer(cookie, 'essai', [unCommentaire('v1')])).status, 200);
  const avec = JSON.parse(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify(
    avec.map((c) => (c.identifiant === 'essai' ? (({ relecteur: _p, ...reste }) => reste)(c) : c)),
  ));
  try {
    assert.equal((await deposer(cookie, 'essai', [unCommentaire('v2')])).status, 404);
    assert.equal((await fetch(`${base}/api/commentaires`, { headers: { cookie } })).status, 404);
  } finally {
    fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify(avec));
  }
});

// ---- Le commentaire n'entre jamais dans le journal de l'enfant --------------------------------

test('le commentaire n’entre pas dans le journal de l’enfant', async () => {
  const cookie = await connexion('essai', 'secret123');
  await deposer(cookie, 'essai', [unCommentaire('j1')]);
  // Aucun fichier de journal n'a été créé ni touché par le dépôt d'un commentaire.
  const journal = path.join(dossier, 'journal', 'essai.jsonl');
  const contenu = fs.existsSync(journal) ? fs.readFileSync(journal, 'utf8') : '';
  assert.equal(contenu.includes('j1'), false, 'le commentaire n’est pas dans le journal');
  // Et la page du parent, qui lit le journal, n'en voit rien.
  const duParent = await (await fetch(`${base}/api/parent/journal/essai`, { headers: { cookie: await connexion('chef', 'papa1234') } })).json();
  assert.equal(duParent.faits.some((f) => f.id === 'j1'), false);
});

test('le fichier des commentaires est rangé à part, dans data/commentaires/', async () => {
  const cookie = await connexion('essai', 'secret123');
  await deposer(cookie, 'essai', [unCommentaire('f1')]);
  const fichier = path.join(dossier, 'commentaires', 'essai.jsonl');
  assert.ok(fs.existsSync(fichier), 'data/commentaires/<compte>.jsonl');
  assert.ok(fs.readFileSync(fichier, 'utf8').includes('f1'));
});

// ---- Une page n'écrit pas les mots de Claude Code (audit du 30/12/2026) -----------------------
//
// Rejoué sur un vrai serveur par l'audit : POST /api/commentaires acceptait « lu » et « change »,
// réservés à l'outil de session. Deux conséquences, et la seconde est la pire :
//   - le compte qui commente est AUSSI celui des démonstrations (`test`) : une page pouvait
//     fabriquer une réponse signée Claude Code ;
//   - un « change » fait passer le fil à « attend-jerome », donc le SORT de « lister --ouverts ».
//     Un vrai commentaire aurait pu disparaître de la liste sans que personne l'ait traité.
// La ligne est refusée SEULE, comme toute ligne refusée : l'envoi ne tombe pas en bloc (400), et
// une page honnête qui envoie un paquet garde ses autres lignes.

const uneReponse = (id, sorte, repond_a) => ({
  id, quand: '2026-12-30T09:00:00.000Z', qui: null, appareil: 'a1', sorte,
  sur: 'etape:ep1', etiquette: null, texte: 'Vu, je m’en occupe.', contexte: null, repond_a,
});

test('une page ne peut écrire ni « lu » ni « change », même avec le droit', async () => {
  const cookie = await connexion('essai', 'secret123');
  for (const sorte of ['lu', 'change']) {
    const corps = await (await deposer(cookie, 'essai', [uneReponse(`s-${sorte}`, sorte, null)])).json();
    assert.equal(corps.recus, 0, `« ${sorte} » n’est pas rangé`);
    assert.equal(corps.refuses, 1, `« ${sorte} » est refusé`);
  }
  const fichier = fs.readFileSync(path.join(dossier, 'commentaires', 'essai.jsonl'), 'utf8');
  assert.equal(fichier.includes('"sorte":"lu"'), false, 'rien de « lu » dans le fichier');
  assert.equal(fichier.includes('"sorte":"change"'), false, 'rien de « change » dans le fichier');
});

test('une page ne peut pas faire sortir un fil de « lister --ouverts »', async () => {
  const cookie = await connexion('essai', 'secret123');
  await deposer(cookie, 'essai', [unCommentaire('ouvert1')]);
  // Le « change » tenterait de clore le fil : il doit rester ouvert, donc visible.
  await deposer(cookie, 'essai', [uneReponse('faux-change', 'change', 'ouvert1')]);
  const { fils } = await (await fetch(`${base}/api/commentaires`, { headers: { cookie } })).json();
  const le = fils.find((f) => f.id === 'ouvert1');
  assert.ok(le, 'le fil est toujours là');
  assert.equal(le.etat, 'ouvert', 'le fil attend toujours Claude Code');
});

test('une page garde ses lignes honnêtes quand l’une est d’une sorte réservée', async () => {
  const cookie = await connexion('essai', 'secret123');
  const corps = await (await deposer(cookie, 'essai', [
    uneReponse('melange-lu', 'lu', null),
    unCommentaire('melange-vrai'),
  ])).json();
  assert.equal(corps.recus, 1, 'le commentaire honnête est rangé');
  assert.equal(corps.refuses, 1, 'la sorte réservée est refusée');
});

// ---- Le jeu instanté parle encore à ce serveur (audit du 30/12/2026) --------------------------
//
// CE QUI LIE LES DEUX MOITIÉS DE LA CORRECTION 2. Depuis l'audit, la version du jeu porte un
// troisième champ (« instant »), sans quoi deux versions ne s'ordonnent pas. Or estUneVersion
// (commun/commentaires.js) exigeait EXACTEMENT deux champs : un jeu assemblé avec l'instant,
// parlant à un serveur d'avant, aurait vu TOUS ses commentaires refusés pour « forme ».
// Cet essai est le garde-fou de bout en bout : c'est la vraie forme que la page envoie.

test('un commentaire dont la version porte son instant est accepté', async () => {
  const cookie = await connexion('essai', 'secret123');
  const ligne = {
    ...unCommentaire('i1'),
    contexte: { largeur: 384, hauteur: 694, version: { date: '30/12', commit: '3a89ce1', instant: '2026-12-30T04:32:00.000Z' } },
  };
  const corps = await (await deposer(cookie, 'essai', [ligne])).json();
  assert.equal(corps.recus, 1, 'la ligne du jeu instanté est rangée');
  assert.equal(corps.refuses, 0);
});

test('GET /api/compte : « visiteAuChoix » n’apparaît que pour la famille de démonstration', async () => {
  // Le pendant de l'essai du droit `relecteur` : le champ est ABSENT quand la porte est fermée,
  // jamais « false ». `essai` porte pourtant le droit de relecture — les deux sont sans rapport.
  const demo = await (await fetch(`${base}/api/compte`, { headers: { cookie: await connexion('montreur', 'secret123') } })).json();
  assert.equal(demo.visiteAuChoix, true);
  const autre = await (await fetch(`${base}/api/compte`, { headers: { cookie: await connexion('essai', 'secret123') } })).json();
  assert.equal('visiteAuChoix' in autre, false, 'le champ est absent, pas faux');
});
