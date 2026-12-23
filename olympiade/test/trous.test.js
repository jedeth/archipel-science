// test/trous.test.js — les fonctions pures du composant de saisie.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpreterSaisie, valeurDuTrou, solutionsDepuis, canoniqueDepuis, isolationDepuis, calculDepuis, affineDepuis, reponseDesTrous, caseVide, estUneCaseVide } from '../client/js/trous.js';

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

test('solutionsDepuis : les deux trous obligatoires (Review Focus 2) ; une seule remplie : une case vide, pas jugée (23/12/2026)', () => {
  assert.deepEqual(solutionsDepuis(3, -4), { solutions: [3, -4] });
  assert.equal(solutionsDepuis(null, null), null);
  assert.equal(estUneCaseVide(solutionsDepuis(null, -4)), true);
  assert.equal(estUneCaseVide(solutionsDepuis(3, null)), true);
  assert.deepEqual(solutionsDepuis(3, 3), { solutions: [3, 3] }, 'deux solutions égales : au juge de dire CALCUL');
});

test('canoniqueDepuis : p et q à remplir ; q vide ne vaut plus 0, c\'est une case vide (23/12/2026)', () => {
  assert.deepEqual(canoniqueDepuis(3, -16), { p: 3, q: -16 });
  assert.deepEqual(canoniqueDepuis(3, 0), { p: 3, q: 0 }, 's\'il n\'y a pas de terme, on écrit 0');
  assert.equal(estUneCaseVide(canoniqueDepuis(3, null)), true);
  assert.equal(estUneCaseVide(canoniqueDepuis(null, 5)), true);
  assert.equal(canoniqueDepuis(null, null), null);
});

// ── 23/12/2026 : une case vide n'est jamais une faute (PROCHAINE-TRANCHE.md partie D) ──────────
test('reponseDesTrous : toutes vides → null ; une vide → case vide (et son rang) ; toutes remplies → les valeurs', () => {
  assert.equal(reponseDesTrous([{ nom: 'a', valeur: null }, { nom: 'b', valeur: null }]), null);
  assert.deepEqual(reponseDesTrous([{ nom: 'a', valeur: 2 }, { nom: 'b', valeur: null }]), { caseVide: true, rang: 1 });
  assert.deepEqual(reponseDesTrous([{ nom: 'a', valeur: null }, { nom: 'b', valeur: 8 }]), { caseVide: true, rang: 0 });
  assert.deepEqual(reponseDesTrous([{ nom: 'a', valeur: 2 }, { nom: 'b', valeur: 0 }]), { a: 2, b: 0 }, 'un 0 tapé est une valeur');
  assert.deepEqual(reponseDesTrous([{ nom: 'a', valeur: 2 }, { nom: 'b', valeur: 1 }]), { a: 2, b: 1 });
});

test('isolationDepuis : une case vide passe telle quelle (pas jugée)', () => {
  const vide = caseVide();
  assert.equal(isolationDepuis('racine_tout', vide, null, false), vide);
  assert.equal(estUneCaseVide(isolationDepuis('racine_tout', vide, '3', true)), true);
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

test('affineDepuis : deux nombres (un trou vide ne vaut pas zéro) ; un seul rempli : une case vide (23/12/2026)', () => {
  assert.deepEqual(affineDepuis(-3, 2), { a: -3, b: 2 });
  assert.deepEqual(affineDepuis(9.8, 0), { a: 9.8, b: 0 });
  assert.equal(affineDepuis(null, null), null);
  assert.equal(estUneCaseVide(affineDepuis(null, 2)), true);
  assert.equal(estUneCaseVide(affineDepuis(3, null)), true);
});
