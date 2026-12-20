// « Repartir de zéro » sur la page du parent (20/12/2026, pré-version V2, PROCHAINE-TRANCHE.md
// partie C) : la vraie remise à neuf d'un enfant (outils/compte.js, ecrireLaRemiseANeuf), demandée
// par le parent avec une confirmation ferme. Un serveur à lui, sur des données jetables.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';
import { confirmationValable } from '../client/js/repartir-de-zero.js';
import { depuisLeDernierEffacement, PARCOURS_EFFACE } from '../../commun/journal.js';

const MAINTENANT = Date.parse('2026-12-20T20:00:00.000Z');
let dossier;
let serveur;
let base;

const ANCIENNE = { version: 9, modifieLe: '2026-12-18T10:00:00.000Z', nomApp: 'Le labo de Côme', tentatives: [{ id: 't1' }] };
const JOURNAL = [
  { id: 'a1', quand: '2026-12-10T16:00:00.000Z', qui: 'come', appareil: 'tel', fait: 'etape-traversee', sur: 'boite1' },
  { id: 'a2', quand: '2026-12-12T16:00:00.000Z', qui: 'come', appareil: 'tel', fait: 'carte-revisee', sur: 'boite1', resultat: 'su' },
].map((f) => JSON.stringify(f)).join('\n') + '\n';

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'repartir-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify([
    { identifiant: 'come', hachage: bcrypt.hashSync('come1234', 4), role: 'eleve', classe: '2nde' },
    { identifiant: 'saul', hachage: bcrypt.hashSync('saul1234', 4), role: 'eleve', classe: '4e' },
    { identifiant: 'papa', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent' },
  ]));
  fs.mkdirSync(path.join(dossier, 'progression'));
  fs.mkdirSync(path.join(dossier, 'journal'));
  fs.writeFileSync(path.join(dossier, 'progression', 'come.json'), JSON.stringify(ANCIENNE));
  fs.writeFileSync(path.join(dossier, 'journal', 'come.jsonl'), JOURNAL);
  fs.writeFileSync(path.join(dossier, 'progression', 'saul.json'), JSON.stringify({ ...ANCIENNE, nomApp: 'Saül' }));
  const app = creerApplication({ dossierData: dossier, secret: 'test', delaiEchecMs: 0, horloge: () => MAINTENANT });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

async function entrer(identifiant, motDePasse) {
  const r = await fetch(`${base}/api/connexion`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifiant, motDePasse }) });
  return r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}

const repartir = (cookies, eleve, corps) => fetch(`${base}/api/parent/remettre-a-neuf/${eleve}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', cookie: cookies }, body: JSON.stringify(corps),
});

const lire = (...morceaux) => fs.readFileSync(path.join(dossier, ...morceaux), 'utf8');

test('la confirmation : le nom de l\'enfant, sans compter les majuscules, les accents ni les espaces autour', () => {
  assert.equal(confirmationValable('come', 'come'), true);
  assert.equal(confirmationValable('  Côme ', 'come'), true);
  assert.equal(confirmationValable('COME', 'come'), true);
  for (const saisie of ['', 'com', 'comee', 'saul', 'oui', null, undefined, 42, ['come']]) {
    assert.equal(confirmationValable(saisie, 'come'), false, String(saisie));
  }
  assert.equal(confirmationValable('', ''), false);
});

test('sans la bonne confirmation, rien n\'est effacé', async () => {
  const cookies = await entrer('papa', 'papa1234');
  for (const corps of [{}, { confirmation: '' }, { confirmation: 'saul' }, { confirmation: 'oui' }, { confirme: true }]) {
    const r = await repartir(cookies, 'come', corps);
    assert.equal(r.status, 400, JSON.stringify(corps));
  }
  assert.equal(lire('journal', 'come.jsonl'), JOURNAL);
  assert.deepEqual(JSON.parse(lire('progression', 'come.json')), ANCIENNE);
  assert.equal(fs.existsSync(path.join(dossier, 'avant-remise-a-neuf')), false);
});

test('un élève ne peut pas la demander ; un enfant inconnu ou le parent lui-même non plus', async () => {
  const eleve = await entrer('saul', 'saul1234');
  // Saul n'a pas d'appareil connu : sans second facteur, il n'a pas de session, et l'API le refuse.
  assert.ok([401, 403].includes((await repartir(eleve, 'come', { confirmation: 'come' })).status));
  const parent = await entrer('papa', 'papa1234');
  assert.equal((await repartir(parent, 'personne', { confirmation: 'personne' })).status, 404);
  assert.equal((await repartir(parent, 'papa', { confirmation: 'papa' })).status, 404);
  assert.equal((await fetch(`${base}/api/parent/remettre-a-neuf/come`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"confirmation":"come"}' })).status, 401);
  assert.equal(lire('journal', 'come.jsonl'), JOURNAL);
});

test('avec le nom retapé : le journal reçoit l\'effacement daté, la progression repart, l\'ancienne est gardée', async () => {
  const cookies = await entrer('papa', 'papa1234');
  const r = await repartir(cookies, 'come', { confirmation: 'Côme' });
  assert.equal(r.status, 200);
  const { ok, date, sauvegarde } = await r.json();
  assert.equal(ok, true);
  assert.equal(sauvegarde, true);
  assert.equal(date, new Date(MAINTENANT).toISOString());
  // Le journal : les anciens faits restent, l'effacement est au bout, et plus rien ne compte.
  const faits = lire('journal', 'come.jsonl').trim().split('\n').map((ligne) => JSON.parse(ligne));
  assert.equal(faits.length, 3);
  assert.equal(faits[2].fait, PARCOURS_EFFACE);
  assert.equal(faits[2].quand, date);
  assert.deepEqual(depuisLeDernierEffacement(faits), []);
  // La progression des exercices : neuve, datée (neuveDepuis : un vieil appareil ne la ramène pas).
  const neuve = JSON.parse(lire('progression', 'come.json'));
  assert.equal(neuve.neuveDepuis, date);
  assert.equal(neuve.modifieLe, date);
  assert.notEqual(neuve.nomApp, ANCIENNE.nomApp);
  // L'ancienne, gardée telle quelle.
  const gardees = fs.readdirSync(path.join(dossier, 'avant-remise-a-neuf'));
  assert.equal(gardees.length, 1);
  assert.match(gardees[0], /^come-2026-12-20T20-00-00-000Z\.json$/);
  assert.deepEqual(JSON.parse(lire('avant-remise-a-neuf', gardees[0])), ANCIENNE);
  // Les autres comptes ne bougent pas.
  assert.equal(JSON.parse(lire('progression', 'saul.json')).nomApp, 'Saül');
  assert.equal(fs.existsSync(path.join(dossier, 'journal', 'saul.jsonl')), false);
  // La page du parent relit l'enfant : son journal dit l'effacement.
  const journal = await (await fetch(`${base}/api/parent/journal/come`, { headers: { cookie: cookies } })).json();
  assert.equal(depuisLeDernierEffacement(journal.faits ?? journal).length, 0);
});
