// test/repere-routes.test.js — les deux routes du repère (30/12/2026, visite guidée T4).
//
// CE QUE CES ESSAIS GARDENT, ET QUI EST LA RAISON D'ÊTRE DE LA TRANCHE :
//   · UNE SEULE ROUTE AVANCE LE REPÈRE, celle du bouton « vu ». Règle du 25/12/2026, née d'un vrai
//     dégât : une copie plus ancienne de la page effaçait les réglages du parent. Un repère que le
//     dépôt d'une progression ferait avancer ferait disparaître l'avis SANS QUE PERSONNE N'AIT
//     RIEN VU — et personne ne repasserait derrière ;
//   · SANS REPÈRE, LE SERVEUR LE POSE À LA VERSION SERVIE et l'avis se tait (décision 13) ;
//   · un élève n'approche pas ces routes.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';
import { NOUVEAUTES } from '../../commun/nouveautes.js';

let dossier;
let dossierJeu;
let serveur;
let base;

const VERSION_SERVIE = 'e4e121a';

/** Un index d'apparition pour de faux, posé dans le dossier du jeu comme le build le ferait. */
function poserUnIndex(contenu) {
  fs.writeFileSync(path.join(dossierJeu, 'index-d-apparition.json'), JSON.stringify(contenu));
}
const INDEX = {
  versions: [{ commit: 'aaaaaaa', instant: '2026-12-01T10:00:00Z' },
             { commit: VERSION_SERVIE, instant: '2026-12-30T10:00:00Z' }],
  apparitions: { 'ile:zero': VERSION_SERVIE, 'notion:entiers': 'aaaaaaa', 'carte:produit': VERSION_SERVIE },
  porteurs: { 'ile:zero': 'zero', 'carte:produit': 'robot' },
  nomsDesIles: { zero: 'Le zéro', robot: 'Le robot' },
};

const COMPTES = [
  { identifiant: 'chef', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent', famille: 'une', superAdmin: true },
  { identifiant: 'voisin', hachage: bcrypt.hashSync('voisin1234', 4), role: 'parent', famille: 'deux' },
  { identifiant: 'enfant', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve', famille: 'une' },
];

async function connexion(identifiant, mdp) {
  const reponse = await fetch(`${base}/api/connexion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse: mdp }),
  });
  return reponse.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}

/**
 * La connexion d'un ÉLÈVE sur un appareil inconnu demande un second facteur : un code, que son
 * parent lit sur sa page (sécurité du 05/11/2026). Sans ce détour, l'élève n'obtient jamais de
 * session, et la route répondrait 401 — ce qui ne prouverait rien de la garde du parent.
 */
async function connexionEleve(identifiant, mdp, cookieDuParent) {
  const premier = await fetch(`${base}/api/connexion`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse: mdp }),
  });
  let cookie = premier.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  const attendu = await premier.json();
  if (attendu.secondFacteur === 'code') {
    const { code } = await (await fetch(`${base}/api/parent/codes/${identifiant}`, {
      method: 'POST', headers: { cookie: cookieDuParent },
    })).json();
    const second = await fetch(`${base}/api/connexion/second-facteur`, {
      method: 'POST', headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    cookie = second.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ') || cookie;
  }
  return cookie;
}

const lire = (cookie) => fetch(`${base}/api/parent/nouveautes`, { headers: { cookie } });
const marquer = (cookie, corps) => fetch(`${base}/api/parent/nouveautes/vu`, {
  method: 'POST', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(corps),
});
const surLeDisque = (qui) => {
  const chemin = path.join(dossier, 'parents', `${qui}.json`);
  return fs.existsSync(chemin) ? JSON.parse(fs.readFileSync(chemin, 'utf8')) : null;
};

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'repere-routes-'));
  dossierJeu = fs.mkdtempSync(path.join(os.tmpdir(), 'repere-jeu-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify(COMPTES));
  // Le jeu servi annonce sa version, comme « npm run build » l'écrit dans dist/version.json.
  fs.writeFileSync(path.join(dossierJeu, 'version.json'),
    JSON.stringify({ date: '30/12', commit: VERSION_SERVIE, instant: '2026-12-30T04:34:19.000Z' }));
  const app = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test',
    delaiEchecMs: 0, dossierJeu, limiteEssais: { echecs: 1000, fenetreMs: 15 * 60 * 1000 } });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur?.close();
  fs.rmSync(dossier, { recursive: true, force: true });
  fs.rmSync(dossierJeu, { recursive: true, force: true });
});

test('un élève n’approche pas ces routes : la garde partagée du parent répond 403', async () => {
  const cookie = await connexionEleve('enfant', 'secret123', await connexion('chef', 'papa1234'));
  assert.equal((await lire(cookie)).status, 403);
  assert.equal((await marquer(cookie, { cles: ['commenter-en-jouant'] })).status, 403);
  assert.equal(surLeDisque('enfant'), null, 'et rien n’a été écrit');
});

test('première ouverture : le repère se pose à la version servie, et le COMPTAGE part de zéro', async () => {
  /*
    DÉCISION 13, ET SA PORTÉE EXACTE — un arbitrage, pas une évidence, et il est ici parce que
    c'est ici qu'on le verra si l'on en change d'avis.

    La décision dit : « Sans repère, le serveur le pose à la version servie. Autrement la première
    planche annoncerait 835 notions et toutes les îles. » Elle parle du COMPTAGE, qui se fait
    depuis `vuJusquAuCommit` — et c'est bien ce que cet essai garde : la version est posée, donc
    rien n'est apparu « depuis ».

    Elle ne dit rien des NOUVEAUTÉS, qui ne se comptent pas mais se nomment, et que la décision 9
    règle à l'opposé : une entrée jamais marquée vue s'affiche QUELLE QUE SOIT SA DATE, parce que
    personne ne repassera derrière. Les marquer vues d'office à la première ouverture les perdrait
    toutes, définitivement — exactement le défaut que la décision 9 corrige.

    Elles paraissent donc, et le plafond de quatre fait le reste : une première ouverture montre
    quatre lignes et dit combien restent, jamais une liste interminable.
  */
  const cookie = await connexion('chef', 'papa1234');
  const corps = await (await lire(cookie)).json();
  assert.equal(corps.vuJusquAuCommit, VERSION_SERVIE, 'le comptage part de la version servie');
  assert.equal(corps.versionServie, VERSION_SERVIE);
  assert.equal(corps.nouveautes.length, Math.min(NOUVEAUTES.length, 4),
               'les nouveautés jamais marquées vues paraissent, elles');
  assert.equal(corps.nouveautes.length + corps.restent, NOUVEAUTES.length);
  // Et il est GARDÉ : sans cela, la prochaine mise en ligne recompterait depuis le début du monde,
  // puisque le défaut serait de nouveau « la version servie du jour ».
  assert.deepEqual(surLeDisque('chef'), { vuJusquAuCommit: VERSION_SERVIE, nouveautesVues: [] });
});

test('les nouveautés non vues reviennent, et « vu » les fait taire', async () => {
  const cookie = await connexion('voisin', 'voisin1234');
  await lire(cookie);                       // le repère se pose
  // On le ramène en arrière comme une vraie mise en ligne le ferait : des nouveautés apparaissent.
  fs.writeFileSync(path.join(dossier, 'parents', 'voisin.json'),
    JSON.stringify({ vuJusquAuCommit: 'aaaaaaa', nouveautesVues: [] }));
  const avant = await (await lire(cookie)).json();
  assert.equal(avant.nouveautes.length, Math.min(NOUVEAUTES.length, 4), avant.nouveautes.length);
  assert.equal(avant.nouveautes.every((n) => typeof n.cle === 'string' && typeof n.phrase === 'string'), true);

  const cles = avant.nouveautes.map((n) => n.cle);
  const apres = await marquer(cookie, { cles });
  assert.equal(apres.status, 200);
  const relu = await (await lire(cookie)).json();
  assert.deepEqual(relu.nouveautes.map((n) => n.cle), [], 'elles ne reviennent plus');
  assert.deepEqual(surLeDisque('voisin').nouveautesVues.sort(), [...cles].sort());
});

test('« vu » est LE SEUL geste qui avance la version du repère', async () => {
  const cookie = await connexion('chef', 'papa1234');
  fs.writeFileSync(path.join(dossier, 'parents', 'chef.json'),
    JSON.stringify({ vuJusquAuCommit: 'aaaaaaa', nouveautesVues: [] }));
  // Lire ne l'avance pas : la planche doit rester lisible tant qu'il n'a pas dit « vu ».
  await lire(cookie);
  assert.equal(surLeDisque('chef').vuJusquAuCommit, 'aaaaaaa', 'LIRE n’avance rien');
  // Déposer une progression non plus : c'est le dégât du 25/12 que l'on évite ici.
  await fetch(`${base}/api/progression`, {
    method: 'PUT',
    headers: { cookie, 'Content-Type': 'application/json', 'X-Progression-Compte': 'chef' },
    body: JSON.stringify({ version: 2, modifieLe: new Date().toISOString() }),
  });
  assert.equal(surLeDisque('chef').vuJusquAuCommit, 'aaaaaaa', 'DÉPOSER n’avance rien');
  // Seul « vu » le fait.
  assert.equal((await marquer(cookie, { cles: [] })).status, 200);
  assert.equal(surLeDisque('chef').vuJusquAuCommit, VERSION_SERVIE);
});

test('un corps bizarre ne casse rien, et n’écrit rien d’autre que des clés', async () => {
  const cookie = await connexion('voisin', 'voisin1234');
  fs.writeFileSync(path.join(dossier, 'parents', 'voisin.json'),
    JSON.stringify({ vuJusquAuCommit: 'aaaaaaa', nouveautesVues: [] }));
  for (const corps of [{}, { cles: 'une chaîne' }, { cles: [12, null, { eleve: 'come' }] }, { autre: 1 }]) {
    assert.equal((await marquer(cookie, corps)).status, 200, JSON.stringify(corps));
  }
  assert.deepEqual(surLeDisque('voisin').nouveautesVues, [], 'rien d’étranger n’est entré');
});

test('un repère abîmé sur le disque ne casse pas la page du parent', async () => {
  const cookie = await connexion('voisin', 'voisin1234');
  fs.writeFileSync(path.join(dossier, 'parents', 'voisin.json'), 'ceci n’est pas du JSON');
  const reponse = await lire(cookie);
  assert.equal(reponse.status, 200);
  assert.equal((await reponse.json()).vuJusquAuCommit, VERSION_SERVIE, 'on repart de la version servie');
});

test('la planche compte ce qui est apparu depuis le repère, et nomme les îles', async () => {
  poserUnIndex(INDEX);
  const cookie = await connexion('chef', 'papa1234');
  fs.writeFileSync(path.join(dossier, 'parents', 'chef.json'),
    JSON.stringify({ vuJusquAuCommit: 'aaaaaaa', nouveautesVues: [] }));
  const corps = await (await lire(cookie)).json();
  assert.equal(corps.planche.muette, false);
  assert.equal(corps.planche.sortes.ile.nombre, 1);
  assert.equal(corps.planche.sortes.carte.nombre, 1);
  assert.equal(corps.planche.sortes.notion.nombre, 0, 'celle d’avant le repère ne compte pas');
  // Les noms des îles voyagent avec la planche : la page lie chaque chose à l'île qui la porte.
  assert.equal(corps.planche.nomsDesIles.zero, 'Le zéro');
  assert.equal(corps.planche.porteurs['carte:produit'], 'robot');
});

test('sans index d’apparition, la planche est MUETTE — jamais menteuse', async () => {
  // Le cas réel : un jeu reconstruit depuis une archive, sans dépôt git. Compter depuis le début
  // du monde annoncerait 1 852 nouveautés à quelqu’un qui n’a rien manqué.
  fs.rmSync(path.join(dossierJeu, 'index-d-apparition.json'), { force: true });
  const cookie = await connexion('chef', 'papa1234');
  const corps = await (await lire(cookie)).json();
  assert.equal(corps.planche.muette, true);
  assert.equal(corps.planche.sortes.ile.nombre, 0);
});

test('la réponse ne porte AUCUNE donnée d’enfant', async () => {
  // L’anti-but de la conception, vérifié sur la réponse entière, telle qu’elle part sur le réseau.
  poserUnIndex(INDEX);
  const cookie = await connexion('chef', 'papa1234');
  const texte = await (await lire(cookie)).text();
  for (const interdit of ['enfant', 'progression', 'serie', 'reponses', 'hachage', 'totp']) {
    assert.equal(texte.includes(interdit), false, interdit);
  }
});

test('copie hors ligne en écart : l’avis se TAIT, plutôt que de compter faux', async () => {
  /*
    POURQUOI (plan T6, « mieux muet que menteur »). verifierLaCopie compare la copie hors ligne du
    jeu aux fichiers de l’appli. En écart, le jeu servi N’EST PAS celui qu’on vient d’assembler :
    il n’a pas été recompilé avec cette version. Le repère, lui, parle de la version servie.
    Compter « depuis le repère » annoncerait alors des nouveautés que personne ne peut voir, ou
    en cacherait qui sont là. Une planche fausse est pire qu’une planche absente : elle se croit.
  */
  poserUnIndex(INDEX);
  // Une copie hors ligne qui réclame un fichier de l’appli avec une empreinte qui ne colle pas.
  fs.writeFileSync(path.join(dossierJeu, 'sw.js'),
    'const LISTE = [{"chemin":"/commun/adaptatif.js","empreinte":"pas-la-bonne-empreinte"}];');
  const cookie = await connexion('chef', 'papa1234');
  fs.writeFileSync(path.join(dossier, 'parents', 'chef.json'),
    JSON.stringify({ vuJusquAuCommit: 'aaaaaaa', nouveautesVues: [] }));
  const corps = await (await lire(cookie)).json();
  assert.equal(corps.planche.muette, true, 'la planche se tait');
  assert.equal(corps.planche.raisonDuSilence, 'copie-en-ecart');
  // MAIS LES NOUVEAUTÉS, ELLES, RESTENT : elles ne se comptent pas, elles se nomment, et leurs
  // clés ne dépendent d’aucune version. Taire tout serait taire plus que nécessaire.
  assert.equal(corps.nouveautes.length > 0, true);
  fs.rmSync(path.join(dossierJeu, 'sw.js'), { force: true });
});
