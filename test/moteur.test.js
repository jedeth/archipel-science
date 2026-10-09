// test/moteur.test.js — le moteur symbolique : polynômes, formes, affichage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  polynome, ajouter, soustraire, multiplierParEntier, multiplier, carre,
  egal, estNul, degre, contenu,
} from '../client/js/moteur.js';

test('polynome met en forme canonique : zéros omis', () => {
  assert.deepEqual(polynome({ x2: 0, x: 3, 1: -2 }), { x: 3, 1: -2 });
  assert.deepEqual(polynome({}), {});
});

test('polynome refuse un monôme inconnu ou un coefficient non entier', () => {
  assert.throws(() => polynome({ z: 1 }));
  assert.throws(() => polynome({ x: 1.5 }));
});

test('ajouter et soustraire', () => {
  assert.deepEqual(ajouter({ x: 3, 1: 1 }, { x: -3, 1: 4 }), { 1: 5 });
  assert.deepEqual(soustraire({ x2: 1 }, { x2: 1, x: 2 }), { x: -2 });
});

test('multiplierParEntier', () => {
  assert.deepEqual(multiplierParEntier({ x: 2, 1: -3 }, -2), { x: -4, 1: 6 });
  assert.deepEqual(multiplierParEntier({ x: 2 }, 0), {});
});

test('multiplier deux facteurs du premier degré', () => {
  // (2x + 3)(x − 1) = 2x² + x − 3
  assert.deepEqual(multiplier({ x: 2, 1: 3 }, { x: 1, 1: -1 }), { x2: 2, x: 1, 1: -3 });
  // (x + 2y)(x − 2y) = x² − 4y²
  assert.deepEqual(multiplier({ x: 1, y: 2 }, { x: 1, y: -2 }), { x2: 1, y2: -4 });
});

test('multiplier refuse un degré total supérieur à 2', () => {
  assert.throws(() => multiplier({ x2: 1 }, { x: 1 }));
});

test('carre', () => {
  assert.deepEqual(carre({ x: 2, 1: -3 }), { x2: 4, x: -12, 1: 9 });
  assert.deepEqual(carre({ x: 1, y: 3 }), { x2: 1, xy: 6, y2: 9 });
});

test('egal compare les formes canoniques', () => {
  assert.ok(egal({ x: 1, 1: 0 }, { x: 1 }));
  assert.ok(!egal({ x: 1 }, { x: -1 }));
  assert.ok(!egal({ x: 1 }, { x: 1, 1: 2 }));
});

test('estNul, degre, contenu', () => {
  assert.ok(estNul({ x: 0 }));
  assert.equal(degre({ x2: 1, 1: 4 }), 2);
  assert.equal(degre({ x: 1 }), 1);
  assert.equal(degre({ 1: 4 }), 0);
  assert.equal(degre({}), 0);
  assert.equal(contenu({ x: 6, 1: -9 }), 3);
  assert.equal(contenu({ x: 2, 1: 3 }), 1);
  assert.equal(contenu({}), 0);
});
