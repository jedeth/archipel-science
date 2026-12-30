// test/outil-commentaires.test.js — l'outil de session des commentaires (30/12/2026).
//
// Comment Claude Code lit les fils sur le serveur, et y répond. Route tranchée par Jérôme le
// 28/12 : rien ne descend sur le PC, c'est le travail qui monte.
//
// Deux choses que ces essais tiennent :
//   – « regle » et « toujours-pas » appartiennent à Jérôme, depuis le jeu. L'outil ne sait dire
//     que « lu » et « change » : sans cela, Claude Code pourrait fermer un fil tout seul, et la
//     boucle de relecture n'aurait plus de juge ;
//   – l'outil honore DATA, comme tout outil qui écrit dans data/ (le piège du 13/10, où
//     compte.js a écrit des comptes de test en production).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cheminDesCommentaires } from '../outils/commentaires.js';

const OUTIL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'outils', 'commentaires.js');

const LIGNE = {
  id: 'c1', quand: '2026-12-30T08:00:00.000Z', qui: 'test', appareil: 'a1', recu: '2026-12-30T08:00:01.000Z',
  sorte: 'commentaire', sur: 'etape:ep1', etiquette: 'ambigu',
  texte: 'La consigne est ambiguë.', contexte: { gabarit: 'DOUBLE', graine: 1234 }, repond_a: null,
};

/** Un dossier de données jetable, avec un fichier de commentaires pour « test ». */
function dossierAvec(lignes, compte = 'test') {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'outil-commentaires-'));
  fs.mkdirSync(path.join(dossier, 'commentaires'), { recursive: true });
  fs.writeFileSync(path.join(dossier, 'commentaires', `${compte}.jsonl`), lignes.map((l) => JSON.stringify(l)).join('\n') + '\n');
  return dossier;
}

const lancer = (dossier, ...mots) => spawnSync(process.execPath, [OUTIL, ...mots], { env: { ...process.env, DATA: dossier }, encoding: 'utf8' });
const lignesDe = (dossier, compte = 'test') => fs.readFileSync(path.join(dossier, 'commentaires', `${compte}.jsonl`), 'utf8')
  .trim().split('\n').map((l) => JSON.parse(l));

test('le chemin des commentaires suit DATA, comme celui des comptes (le piège du 13/10)', () => {
  assert.equal(cheminDesCommentaires('test', { DATA: '/tmp/x' }), path.join('/tmp/x', 'commentaires', 'test.jsonl'));
  assert.ok(cheminDesCommentaires('test', {}).endsWith(path.join('data', 'commentaires', 'test.jsonl')));
});

test('lister : l’item en clair, l’étiquette et le contexte', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    const r = lancer(dossier, 'lister');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /Étape · Le message codé/, 'le titre, pas la clé nue');
    assert.match(r.stdout, /Ambigu/);
    assert.match(r.stdout, /DOUBLE/, 'le gabarit, pour refaire l’écran');
    assert.match(r.stdout, /1234/, 'et la graine');
    assert.match(r.stdout, /La consigne est ambiguë\./);
    assert.match(r.stdout, /c1/, 'l’identifiant, pour pouvoir répondre');
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('lister : les fils ouverts d’abord', () => {
  const regle = { ...LIGNE, id: 'a1', quand: '2026-12-28T08:00:00.000Z', sur: 'carte:distributivite' };
  const sareponse = { ...LIGNE, id: 'a2', quand: '2026-12-28T09:00:00.000Z', sorte: 'regle', etiquette: null, contexte: null, repond_a: 'a1', texte: 'Réglé.' };
  const dossier = dossierAvec([regle, sareponse, LIGNE]);
  try {
    const r = lancer(dossier, 'lister');
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.stdout.indexOf('c1') < r.stdout.indexOf('a1'), 'le fil ouvert passe devant le fil réglé');
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('lister --ouverts : un fil réglé n’apparaît pas', () => {
  const regle = { ...LIGNE, id: 'a1', sur: 'carte:distributivite' };
  const sareponse = { ...LIGNE, id: 'a2', quand: '2026-12-28T09:00:00.000Z', sorte: 'regle', etiquette: null, contexte: null, repond_a: 'a1', texte: 'Réglé.' };
  const dossier = dossierAvec([regle, sareponse, LIGNE]);
  try {
    const r = lancer(dossier, 'lister', '--ouverts');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /c1/);
    assert.doesNotMatch(r.stdout, /carte:distributivite|La distributivité/, 'le fil réglé est tu');
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('lister : plusieurs comptes relecteurs, chacun son bloc', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    fs.writeFileSync(path.join(dossier, 'commentaires', 'jerome.jsonl'),
      JSON.stringify({ ...LIGNE, id: 'z1', qui: 'jerome', sur: 'ecran:ma-seance' }) + '\n');
    const r = lancer(dossier, 'lister');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /test/);
    assert.match(r.stdout, /jerome/);
    assert.match(r.stdout, /Écran · Ma séance/);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('lister : rien à lire se dit, et ne plante pas', () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'outil-vide-'));
  try {
    const r = lancer(dossier, 'lister');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /[Aa]ucun/);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('lister dit « FICHIER PLEIN » quand le fichier l’est', () => {
  // Sinon les commentaires suivants seraient refusés sans que personne ne le sache.
  const dossier = dossierAvec([LIGNE]);
  try {
    const chemin = path.join(dossier, 'commentaires', 'test.jsonl');
    fs.appendFileSync(chemin, `${'x'.repeat(2_000_000)}\n`);
    const r = lancer(dossier, 'lister');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /FICHIER PLEIN/);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('repondre : une ligne « change » s’ajoute et le fil attend Jérôme', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    const r = lancer(dossier, 'repondre', 'c1', 'change', 'La consigne est récrite.');
    assert.equal(r.status, 0, r.stderr);
    const lignes = lignesDe(dossier);
    assert.equal(lignes.length, 2);
    const ajoutee = lignes[1];
    assert.equal(ajoutee.sorte, 'change');
    assert.equal(ajoutee.repond_a, 'c1');
    assert.equal(ajoutee.texte, 'La consigne est récrite.');
    assert.equal(ajoutee.qui, 'test', 'la ligne est rangée au nom du compte du fil');
    assert.equal(ajoutee.appareil, 'serveur', 'c’est ainsi qu’on reconnaît une réponse de session');
    assert.equal(ajoutee.sur, 'etape:ep1', 'la réponse porte sur le même item');
    assert.equal(ajoutee.etiquette, null);
    assert.equal(ajoutee.contexte, null);
    // Une réponse ne précède JAMAIS ce à quoi elle répond : l'horloge du téléphone qui a
    // écrit le commentaire peut être en avance sur celle du serveur. Sans cela, le fil
    // resterait « ouvert » alors qu'il attend Jérôme.
    assert.ok(ajoutee.quand > LIGNE.quand, `la réponse (${ajoutee.quand}) doit suivre le commentaire (${LIGNE.quand})`);
    // Et « lister » le montre.
    assert.match(lancer(dossier, 'lister').stdout, /ATTEND JÉRÔME/);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('repondre : « lu » aussi', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    assert.equal(lancer(dossier, 'repondre', 'c1', 'lu', 'Vu, je m’en occupe.').status, 0);
    assert.equal(lignesDe(dossier)[1].sorte, 'lu');
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('repondre : « regle » et « toujours-pas » sont refusés — ils appartiennent à Jérôme', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    for (const sorte of ['regle', 'toujours-pas', 'commentaire', 'nimporte']) {
      const r = lancer(dossier, 'repondre', 'c1', sorte, 'Hop.');
      assert.equal(r.status, 1, `« ${sorte} » doit être refusé`);
    }
    assert.equal(lignesDe(dossier).length, 1, 'rien n’a été écrit');
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('repondre : un fil inconnu est refusé, et rien n’est écrit', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    const r = lancer(dossier, 'repondre', 'jamais-vu', 'lu', 'Hop.');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /jamais-vu/);
    assert.equal(lignesDe(dossier).length, 1);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('repondre : un texte trop long est refusé avant d’être écrit', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    assert.equal(lancer(dossier, 'repondre', 'c1', 'lu', 'a'.repeat(401)).status, 1);
    assert.equal(lignesDe(dossier).length, 1);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('l’outil n’écrit jamais hors du dossier que DATA lui donne', () => {
  const dossier = dossierAvec([LIGNE]);
  const temoin = fs.mkdtempSync(path.join(os.tmpdir(), 'temoin-'));
  try {
    // Un dossier data/ du dépôt existe peut-être : on vérifie qu'il n'est pas touché, en
    // comparant ce que l'outil a écrit à ce qui est sous DATA, et rien d'autre.
    const avant = fs.readdirSync(temoin);
    lancer(dossier, 'repondre', 'c1', 'change', 'Fait.');
    assert.deepEqual(fs.readdirSync(temoin), avant);
    assert.equal(lignesDe(dossier).length, 2, 'c’est bien sous DATA que la ligne est allée');
  } finally {
    fs.rmSync(dossier, { recursive: true, force: true });
    fs.rmSync(temoin, { recursive: true, force: true });
  }
});

test('sans commande, l’outil dit son usage', () => {
  const dossier = dossierAvec([LIGNE]);
  try {
    const r = lancer(dossier);
    assert.match(r.stdout, /lister/);
    assert.match(r.stdout, /repondre <id> <lu\|change>/);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});
