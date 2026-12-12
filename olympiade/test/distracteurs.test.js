// test/distracteurs.test.js — les réponses fausses candidates d'un item.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem } from '../client/js/gabarits.js';
import { candidatsFaux, formesVoisines } from '../client/js/distracteurs.js';

test('développement : les candidats sont les réponses de la table, dans l’ordre', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 }); // 6x − 15
  const c = candidatsFaux(item);
  assert.deepEqual(c, [{ x: 6, 1: 15 }, { x: 6, 1: -5 }]);
  assert.deepEqual(formesVoisines(item), []);
});

test('factorisation k(…) : les diviseurs de k donnent des factorisations incomplètes', () => {
  const item = construireItem('N3_FACT_K', { k: 6, a: 3, b: 4 }); // 18x + 24
  assert.deepEqual(formesVoisines(item), [
    { forme: 'k', coefficients: { k: 2, a: 9, b: 12 } },
    { forme: 'k', coefficients: { k: 3, a: 6, b: 8 } },
  ]);
  const premier = construireItem('N3_FACT_K', { k: 7, a: 3, b: 4 });
  assert.deepEqual(formesVoisines(premier), []);
});

test('factorisation kx(…) : x sorti sans k', () => {
  const item = construireItem('N3_FACT_KX', { k: 2, a: 3, b: -4 }); // 6x² − 8x
  assert.deepEqual(formesVoisines(item), [{ forme: 'x', coefficients: { a: 6, b: -8 } }]);
});

test('identités : les deux autres identités, mêmes a et b', () => {
  const diff = construireItem('N4_DIFF_FACT', { a: 1, b: 3, second: '1' }); // x² − 9
  assert.deepEqual(formesVoisines(diff), [
    { forme: 'carre', coefficients: { a: 1, b: 3 } },
    { forme: 'carre', coefficients: { a: 1, b: -3 } },
  ]);
  const plus = construireItem('N4_CARRE_PLUS_FACT', { a: 2, b: 1, second: 'y' }); // (2x + y)²
  assert.deepEqual(formesVoisines(plus), [
    { forme: 'carre', coefficients: { a: 2, b: -1 } },
    { forme: 'diff', coefficients: { a: 2, b: 1, c: 2, d: 1 } },
  ]);
});

test('développement d’une identité : les deux autres identités développées', () => {
  const diff = construireItem('N4_DIFF_DEV', { a: 1, b: 3, second: '1' }); // x² − 9
  assert.deepEqual(formesVoisines(diff), [{ x2: 1, x: 6, 1: 9 }, { x2: 1, x: -6, 1: 9 }]);
  const plusY = construireItem('N4_CARRE_PLUS_DEV', { a: 2, b: 1, second: 'y' }); // 4x² + 4xy + y²
  assert.deepEqual(formesVoisines(plusY), [{ x2: 4, xy: -4, y2: 1 }, { x2: 4, y2: -1 }]);
});

test('x(…) : aucune forme voisine, la table seule', () => {
  const item = construireItem('N3_FACT_X', { a: 3, b: 4 });
  assert.deepEqual(formesVoisines(item), []);
  assert.equal(candidatsFaux(item).length, 1);
});

test('reconnaissance : « aucune » voisine d’une identité, rien pour un piège ni les natures nouvelles', () => {
  const ident = { sens: 'factoriser', forme: 'carre', formes: ['carre', 'diff', 'aucune'], attendu: { forme: 'carre', coefficients: { a: 1, b: 3 } } };
  assert.deepEqual(formesVoisines(ident).at(-1), { forme: 'aucune', coefficients: {} });
  const n4 = construireItem('N4_CARRE_PLUS_FACT', { a: 1, b: 3, second: '1' });
  assert.ok(!formesVoisines(n4).some((f) => f.forme === 'aucune'), 'pas au niveau 4');
  assert.deepEqual(formesVoisines({ sens: 'factoriser', forme: 'aucune', formes: ['carre', 'diff', 'aucune'], attendu: { forme: 'aucune', coefficients: {} } }), []);
  assert.deepEqual(formesVoisines({ sens: 'resoudre', attendu: { solutions: [1, 2] } }), []);
  assert.deepEqual(formesVoisines({ sens: 'canonique', attendu: { p: 1, q: 2 } }), []);
});
