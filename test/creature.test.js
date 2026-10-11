// test/creature.test.js — la créature : stades, mise à jour sans retour, dessin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem, LIBELLES_COMPETENCES } from '../client/js/gabarits.js';
import { CONFIG, creerProgression, enregistrerTentative } from '../client/js/adaptatif.js';
import {
  NOMS_STADES, TOTAL_CATALOGUE, nombreMaitrisees, stadeCalcule, mettreAJourStade, prochainSeuil,
} from '../client/js/creature.js';

/** Maîtrise une compétence : dix réussites sur un gabarit qui la porte. */
function maitriser(progression, idGabarit, coefficients) {
  const item = construireItem(idGabarit, coefficients);
  for (let i = 0; i < 10; i++) enregistrerTentative(progression, item, { juste: true }, 500);
}

test('le catalogue compte sept compétences aujourd’hui', () => {
  assert.equal(TOTAL_CATALOGUE, Object.keys(LIBELLES_COMPETENCES).length);
  assert.equal(NOMS_STADES.length, CONFIG.STADES_CREATURE.length);
});

test('stadeCalcule : pour 7 compétences, les seuils tombent à 0, 2, 3, 5, 6, 7', () => {
  const attendu = { 0: 0, 1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5 };
  for (const [nb, stade] of Object.entries(attendu)) assert.equal(stadeCalcule(Number(nb), 7), stade, `nb = ${nb}`);
});

test('stadeCalcule : pour 11 compétences, 0, 2, 5, 8, 10, 11', () => {
  const attendu = { 0: 0, 1: 0, 2: 1, 4: 1, 5: 2, 7: 2, 8: 3, 9: 3, 10: 4, 11: 5 };
  for (const [nb, stade] of Object.entries(attendu)) assert.equal(stadeCalcule(Number(nb), 11), stade, `nb = ${nb}`);
  assert.equal(stadeCalcule(0, 0), 0, 'catalogue vide');
});

test('nombreMaitrisees compte les compétences maîtrisées du catalogue', () => {
  const p = creerProgression();
  assert.equal(nombreMaitrisees(p), 0);
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }); // DIST et SIGNE
  assert.equal(nombreMaitrisees(p), 2);
});

test('mettreAJourStade monte une fois, puis ne bouge plus', () => {
  const p = creerProgression();
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: true });
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: false });
  assert.equal(p.creature.stade, 1);
});

test('jamais en arrière : une compétence perdue ne fait pas redescendre (Review Focus 2)', () => {
  const p = creerProgression();
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  mettreAJourStade(p);
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  for (let i = 0; i < 5; i++) enregistrerTentative(p, item, { juste: false, code: 'SIGNE_MANGE' }, 500);
  assert.equal(nombreMaitrisees(p), 0);
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: false });
  assert.ok(prochainSeuil(p) >= 1);
});

test('jamais en arrière : un catalogue qui grandit ne fait pas redescendre (Review Focus 5)', () => {
  const p = creerProgression();
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  assert.equal(mettreAJourStade(p, 7).stade, 1);
  // Avec 11 compétences, 2 maîtrisées valent encore le stade 1 ; avec 20, le stade 0 : le stade reste.
  assert.deepEqual(mettreAJourStade(p, 20), { stade: 1, evolue: false });
  const q = creerProgression();
  q.creature = { nom: 'Zog', stade: 5 };
  assert.deepEqual(mettreAJourStade(q, 11), { stade: 5, evolue: false });
});

test('mettreAJourStade ajoute le champ creature s’il manque (Review Focus 1)', () => {
  const p = creerProgression();
  delete p.creature;
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  assert.deepEqual(p.creature, { nom: null, stade: 0 });
});

test('prochainSeuil : ce qu’il manque pour le stade suivant, null au dernier', () => {
  const p = creerProgression();
  assert.equal(prochainSeuil(p, 7), 2);
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  mettreAJourStade(p, 7);
  assert.equal(prochainSeuil(p, 7), 1); // stade 2 à 3 compétences
  p.creature.stade = 5;
  assert.equal(prochainSeuil(p, 7), null);
});
