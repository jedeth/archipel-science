// test/moteur.test.js — le moteur symbolique : polynômes, formes, affichage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  polynome, ajouter, soustraire, multiplierParEntier, multiplier, carre,
  egal, estNul, degre, contenu,
  facteur, developper, analyserForme, estFactorisee, versHtml, monomeHtml, MOINS,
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

test('developper une forme', () => {
  // −2(3x − 4) = −6x + 8
  assert.deepEqual(developper([facteur(-2), facteur({ x: 3, 1: -4 })]), { x: -6, 1: 8 });
  // (2x + 3)² = 4x² + 12x + 9
  assert.deepEqual(developper([facteur({ x: 2, 1: 3 }, 2)]), { x2: 4, x: 12, 1: 9 });
  // 2x(3x + 4) = 6x² + 8x
  assert.deepEqual(developper([facteur(2), facteur({ x: 1 }), facteur({ x: 3, 1: 4 })]), { x2: 6, x: 8 });
});

test('analyserForme sépare l’entier, les facteurs, et repère un contenu restant', () => {
  const a = analyserForme([facteur(2), facteur({ x: 9, 1: 12 })]);
  assert.equal(a.entier, 2);
  assert.equal(a.facteurs.length, 1);
  assert.equal(a.contenuRestant, true);
  const b = analyserForme([facteur({ x: 0, 1: 2 }), facteur({ x: 3, 1: 4 })]);
  assert.equal(b.entier, 2); // un facteur constant compte comme entier
  assert.equal(b.facteurs.length, 1);
  assert.equal(b.contenuRestant, false);
  const c = analyserForme([facteur({ x: 1, 1: 3 }, 2)]);
  assert.equal(c.facteurs.length, 2); // l'exposant compte pour deux
});

test('estFactorisee', () => {
  assert.ok(estFactorisee([facteur(2), facteur({ x: 3, 1: 4 })]));
  assert.ok(estFactorisee([facteur(-2), facteur({ x: -3, 1: -4 })]));
  assert.ok(!estFactorisee([facteur(1), facteur({ x: 6, 1: 8 })]));
  assert.ok(!estFactorisee([facteur(2), facteur({ x: 9, 1: 12 })])); // 2(9x + 12) : il reste 3
  assert.ok(estFactorisee([facteur({ x: 1, 1: 3 }, 2)]));
  assert.ok(estFactorisee([facteur({ x: 1 }), facteur({ x: 3, 1: 4 })]));
  assert.ok(estFactorisee([facteur({ x: 0, 1: 2 }), facteur({ x: 3, 1: 4 })])); // (0x + 2)(3x + 4)
  assert.ok(!estFactorisee([facteur(0), facteur({ x: 3, 1: 4 })]));
});

test('versHtml d’un polynôme', () => {
  assert.equal(versHtml({ x2: 3, x: -5, 1: 2 }), `3x<sup>2</sup> ${MOINS} 5x + 2`);
  assert.equal(versHtml({ x: 1, 1: -1 }), `x ${MOINS} 1`);
  assert.equal(versHtml({ x: -1, 1: 3 }), `${MOINS}x + 3`);
  assert.equal(versHtml({ x2: 1, y2: -4 }), `x<sup>2</sup> ${MOINS} 4y<sup>2</sup>`);
  assert.equal(versHtml({ x2: 1, xy: 6, y2: 9 }), 'x<sup>2</sup> + 6xy + 9y<sup>2</sup>');
  assert.equal(versHtml({}), '0');
  assert.equal(versHtml({ 1: -7 }), `${MOINS}7`);
});

test('versHtml d’une forme', () => {
  assert.equal(versHtml([facteur(-2), facteur({ x: 3, 1: -4 })]), `${MOINS}2(3x ${MOINS} 4)`);
  assert.equal(versHtml([facteur(-1), facteur({ x: 3, 1: -4 })]), `${MOINS}(3x ${MOINS} 4)`);
  assert.equal(versHtml([facteur({ x: 2, 1: 3 }, 2)]), '(2x + 3)<sup>2</sup>');
  assert.equal(versHtml([facteur(2), facteur({ x: 1 }), facteur({ x: 3, 1: 4 })]), '2x(3x + 4)');
  assert.equal(versHtml([facteur({ x: 1, 1: 3 }), facteur({ x: 1, 1: -3 })]), `(x + 3)(x ${MOINS} 3)`);
  assert.equal(versHtml([facteur(1), facteur({ x: 1, 1: 3 })]), '(x + 3)');
});

test('monomeHtml', () => {
  assert.equal(monomeHtml('x2'), 'x<sup>2</sup>');
  assert.equal(monomeHtml('1'), '');
});
