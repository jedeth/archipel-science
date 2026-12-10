// test/adaptatif-commun.test.js — l'appli et le cœur de l'engin, branchés l'un sur l'autre.
//
// Depuis la tranche E1 (10/12/2026), le cœur de l'engin adaptatif vit dans commun/adaptatif.js,
// à la racine du dépôt, pour que le jeu puisse le lire aussi. client/js/adaptatif.js l'importe et
// le réexporte sous les mêmes noms : le reste de l'appli ne voit pas la différence.
// Ces essais vérifient trois choses :
//   1. les réglages : le CONFIG de l'appli recopie celui du cœur, et personne ne l'a réécrit d'un
//      seul côté (sinon l'appli croirait avoir changé un seuil que le cœur ne voit pas) ;
//   2. les fonctions réexportées sont bien CELLES du cœur, pas des copies ;
//   3. les deux fonctions dont le cœur exige l'heure (poidsCompetence, enregistrerTentative)
//      gardent dans l'appli leur ancienne façon d'être appelées : l'appli lit l'horloge pour elles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as coeur from '../../commun/adaptatif.js';
import { CONFIG, MODES, etatCompetence, poidsCompetence, enregistrerTentative, creerProgression } from '../client/js/adaptatif.js';

const JOUR_MS = 86400000;

test('les réglages du cœur ont la même valeur dans le CONFIG de l’appli', () => {
  for (const [cle, valeur] of Object.entries(coeur.CONFIG)) {
    assert.equal(CONFIG[cle], valeur, `CONFIG.${cle} : ${CONFIG[cle]} dans l’appli, ${valeur} dans commun/adaptatif.js`);
  }
});

test('le CONFIG de l’appli garde ses réglages à elle (défi, astéroïdes, dragon…)', () => {
  for (const cle of ['PALIER_2_DES', 'TUILES_DISTRACTEURS_MAX', 'STADES_CREATURE', 'DEFI_DISTANCE', 'ATELIER_NU_MIN', 'ROUTAGE_MAX_ITEMS', 'ASTEROIDES_VIES', 'VAISSEAU_TIRS_MAX']) {
    assert.ok(Object.hasOwn(CONFIG, cle), cle);
    assert.equal(Object.hasOwn(coeur.CONFIG, cle), false, `${cle} ne regarde que l’appli`);
  }
});

test('MODES et etatCompetence sont ceux du cœur, réexportés tels quels', () => {
  assert.equal(MODES, coeur.MODES);
  assert.equal(etatCompetence, coeur.etatCompetence);
});

test('poidsCompetence, dans l’appli, lit l’horloge quand on ne lui donne pas l’instant', () => {
  const p = creerProgression();
  // Une compétence maîtrisée il y a sept jours et demi : deux paliers de rappel, loin d'une limite.
  const date = new Date(Date.now() - 7.5 * JOUR_MS).toISOString();
  p.competences.DIST = { tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null, temps: 1, mode: 'trous', date })) };
  assert.equal(poidsCompetence(p, 'DIST'), coeur.poidsCompetence(p, 'DIST', Date.now()));
  assert.equal(poidsCompetence(p, 'DIST', Date.parse(date)), CONFIG.POIDS_RAPPEL); // un instant donné passe tel quel
});

test('enregistrerTentative, dans l’appli, date la réponse à l’heure de l’appareil', () => {
  const p = creerProgression();
  const avant = new Date().toISOString();
  enregistrerTentative(p, { gabarit: 'g', coefficients: {}, competences: ['DIST'], mode: 'trous' }, { juste: true }, 1200);
  const apres = new Date().toISOString();
  const { date } = p.competences.DIST.tentatives[0];
  assert.ok(avant <= date && date <= apres, `${avant} ≤ ${date} ≤ ${apres}`); // les dates ISO se comparent comme du texte
  assert.equal(p.historique[0].date, date);
});
