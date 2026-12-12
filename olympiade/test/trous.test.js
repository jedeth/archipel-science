// test/trous.test.js — les fonctions pures du composant de saisie.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpreterSaisie, valeurDuTrou, solutionsDepuis, canoniqueDepuis, isolationDepuis, calculDepuis, affineDepuis } from '../client/js/trous.js';

test('interpreterSaisie garde les chiffres et repère le moins', () => {
  assert.deepEqual(interpreterSaisie('12'), { chiffres: '12', basculer: false });
  assert.deepEqual(interpreterSaisie('-3'), { chiffres: '3', basculer: true });
  assert.deepEqual(interpreterSaisie('−3'), { chiffres: '3', basculer: true });
  assert.deepEqual(interpreterSaisie('a1b'), { chiffres: '1', basculer: false });
  assert.deepEqual(interpreterSaisie(''), { chiffres: '', basculer: false });
  assert.deepEqual(interpreterSaisie('1234'), { chiffres: '123', basculer: false }, 'trois chiffres au plus');
});

test('valeurDuTrou', () => {
  assert.equal(valeurDuTrou('+', '12'), 12);
  assert.equal(valeurDuTrou('−', '12'), -12);
  assert.equal(valeurDuTrou('+', ''), null);
  assert.equal(valeurDuTrou('−', '0'), 0);
});

test('solutionsDepuis : les deux trous obligatoires (Review Focus 2)', () => {
  assert.deepEqual(solutionsDepuis(3, -4), { solutions: [3, -4] });
  assert.equal(solutionsDepuis(null, -4), null);
  assert.equal(solutionsDepuis(3, null), null);
  assert.deepEqual(solutionsDepuis(3, 3), { solutions: [3, 3] }, 'deux solutions égales : au juge de dire CALCUL');
});

test('canoniqueDepuis : p obligatoire, q vide vaut 0', () => {
  assert.deepEqual(canoniqueDepuis(3, -16), { p: 3, q: -16 });
  assert.deepEqual(canoniqueDepuis(3, null), { p: 3, q: 0 });
  assert.equal(canoniqueDepuis(null, 5), null);
});

// ── Tranche 8 : isoler et calculer ──────────────────────────────────────────
test('isolationDepuis : forme obligatoire, trous lus, valeur lue si demandée, sans trou → coefficients vides', () => {
  assert.equal(isolationDepuis(null, { a: 2 }, null, false), null, 'pas de forme');
  assert.equal(isolationDepuis('racine_tout', null, null, false), null, 'tous les trous vides');
  assert.deepEqual(isolationDepuis('racine_tout', { a: 2, b: 8 }, null, false), { forme: 'racine_tout', coefficients: { a: 2, b: 8 } });
  assert.deepEqual(isolationDepuis('quotient', undefined, null, false), { forme: 'quotient', coefficients: {} }, 'une forme sans trou');
  assert.deepEqual(isolationDepuis('quotient', undefined, '3', true), { forme: 'quotient', coefficients: {}, valeur: 3 });
  assert.deepEqual(isolationDepuis('racine_tout', { a: 2, b: 1 }, '3,05', true), { forme: 'racine_tout', coefficients: { a: 2, b: 1 }, valeur: 3.05 });
  assert.equal(isolationDepuis('racine_tout', { a: 2, b: 1 }, '', true), null, 'la valeur manque');
  assert.equal(isolationDepuis('racine_tout', { a: 2, b: 1 }, 'abc', true), null);
});

test('calculDepuis : un nombre ou rien', () => {
  assert.deepEqual(calculDepuis('44,1'), { valeur: 44.1 });
  assert.deepEqual(calculDepuis('48'), { valeur: 48 });
  assert.equal(calculDepuis(''), null);
  assert.equal(calculDepuis('x'), null);
});

test('Important 2 : un trou sans signe ignore le moins tapé (valeurDuTrou avec sansSigne)', () => {
  assert.equal(valeurDuTrou('−', '3', true), 3, 'le signe caché ne compte pas');
  assert.equal(valeurDuTrou('−', '3', false), -3);
  assert.equal(valeurDuTrou('+', '3', true), 3);
});

test('affineDepuis : deux nombres, sinon null (un trou vide ne vaut pas zéro)', () => {
  assert.deepEqual(affineDepuis(-3, 2), { a: -3, b: 2 });
  assert.deepEqual(affineDepuis(9.8, 0), { a: 9.8, b: 0 });
  assert.equal(affineDepuis(null, 2), null);
  assert.equal(affineDepuis(3, null), null);
});
