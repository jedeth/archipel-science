// test/hasard.test.js — le générateur à graine doit être reproductible et borné.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';

test('même graine, même suite', () => {
  const a = creerHasard(42);
  const b = creerHasard(42);
  const suiteA = Array.from({ length: 20 }, () => a.entier(-9, 9));
  const suiteB = Array.from({ length: 20 }, () => b.entier(-9, 9));
  assert.deepEqual(suiteA, suiteB);
});

test('graines différentes, suites différentes', () => {
  const a = creerHasard(1);
  const b = creerHasard(2);
  const suiteA = Array.from({ length: 20 }, () => a.entier(0, 1000));
  const suiteB = Array.from({ length: 20 }, () => b.entier(0, 1000));
  assert.notDeepEqual(suiteA, suiteB);
});

test('entier reste dans les bornes, bornes incluses', () => {
  const h = creerHasard(7);
  const vus = new Set();
  for (let i = 0; i < 2000; i++) {
    const v = h.entier(-2, 2);
    assert.ok(v >= -2 && v <= 2);
    vus.add(v);
  }
  assert.deepEqual([...vus].sort(), [-1, -2, 0, 1, 2].sort());
});

test('entierSauf évite les valeurs exclues', () => {
  const h = creerHasard(3);
  for (let i = 0; i < 500; i++) {
    const v = h.entierSauf(-9, 9, [0, 1]);
    assert.notEqual(v, 0);
    assert.notEqual(v, 1);
  }
});

test('choisir rend un élément de la liste', () => {
  const h = creerHasard(5);
  for (let i = 0; i < 100; i++) assert.ok(['a', 'b', 'c'].includes(h.choisir(['a', 'b', 'c'])));
});

test('sans graine, deux générateurs diffèrent', () => {
  const a = creerHasard();
  const b = creerHasard();
  assert.notEqual(a.graine, b.graine);
});
