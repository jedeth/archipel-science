// test/natures.test.js — le registre des natures de réponse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { egal, polynome } from '../client/js/moteur.js';
import { construireItem } from '../client/js/gabarits.js';
import { NATURES, natureDe, cleReponse, reponseJuste, assembler } from '../client/js/natures.js';

const itemDev = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 }); // 6x − 15
const itemFact = construireItem('N3_FACT_K', { k: 2, a: 3, b: 4 });   // 6x + 8 = 2(3x + 4)
// Des items fabriqués pour les natures nouvelles : seuls sens, attendu et structure comptent ici.
const itemRes = { sens: 'resoudre', attendu: { solutions: [3, -4] }, structure: null };
const itemCano = { sens: 'canonique', attendu: { p: 3, q: -16 }, structure: null };

test('developper : la réponse est déjà un polynôme', () => {
  const n = NATURES.developper;
  assert.deepEqual(n.versPolynome(itemDev, { x: 6, 1: -15 }), { x: 6, 1: -15 });
  assert.equal(n.html(itemDev, { x: 6, 1: -15 }), '6x − 15');
  assert.deepEqual(n.decaler(itemDev, { x: 6, 1: -15 }, 1), { x: 7, 1: -15 });
  assert.equal(n.decaler(itemDev, { x: 1, 1: 2 }, -1), null, 'un décalage qui annule le terme');
});

test('factoriser : forme + coefficients ou tableau de facteurs, et « aucune »', () => {
  const n = NATURES.factoriser;
  assert.ok(egal(n.versPolynome(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), { x: 6, 1: 8 }));
  assert.ok(egal(n.versPolynome(itemFact, [{ base: 2, exposant: 1 }, { base: { x: 3, 1: 4 }, exposant: 1 }]), { x: 6, 1: 8 }));
  assert.equal(n.versPolynome(itemFact, { forme: 'aucune', coefficients: {} }), null);
  assert.equal(n.html(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), '2(3x + 4)');
  assert.equal(n.html(itemFact, { forme: 'aucune', coefficients: {} }), 'Aucune identité');
  assert.deepEqual(n.decaler(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }, -1), { forme: 'k', coefficients: { k: 2, a: 3, b: 3 } });
  assert.equal(n.decaler(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 1 } }, -1), null);
  assert.equal(n.decaler(itemFact, { forme: 'aucune', coefficients: {} }, 1), null);
  assert.deepEqual(assembler(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), [{ base: 2, exposant: 1 }, { base: { x: 3, 1: 4 }, exposant: 1 }]);
});

test('resoudre : deux solutions sans ordre, (x − s₁)(x − s₂)', () => {
  const n = NATURES.resoudre;
  const p = n.versPolynome(itemRes, { solutions: [3, -4] });
  assert.ok(egal(p, { x2: 1, x: 1, 1: -12 }));
  assert.ok(egal(n.versPolynome(itemRes, { solutions: [-4, 3] }), p), 'l’ordre ne compte pas');
  assert.ok(!egal(n.versPolynome(itemRes, { solutions: [-3, 4] }), p), 'les signes comptent');
  assert.equal(n.html(itemRes, { solutions: [3, -4] }), 'x = 3 ou x = −4');
  assert.equal(n.html(itemRes, { solutions: [0, 5] }), 'x = 0 ou x = 5');
  assert.deepEqual(n.decaler(itemRes, { solutions: [3, -4] }, 1), { solutions: [4, -4] });
  assert.equal(n.decaler(itemRes, { solutions: [3, 4] }, 1), null, 'deux solutions égales n’ont pas de sens');
});

test('canonique : (x + p)² + q', () => {
  const n = NATURES.canonique;
  assert.ok(egal(n.versPolynome(itemCano, { p: 3, q: -16 }), { x2: 1, x: 6, 1: -7 }));
  assert.equal(n.html(itemCano, { p: 3, q: -16 }), '(x + 3)<sup>2</sup> − 16');
  assert.equal(n.html(itemCano, { p: -2, q: 0 }), '(x − 2)<sup>2</sup>');
  assert.equal(n.html(itemCano, { p: 0, q: 5 }), '(x)<sup>2</sup> + 5');
  assert.deepEqual(n.decaler(itemCano, { p: 3, q: -16 }, 2), { p: 3, q: -14 });
});

test('natureDe, cleReponse, reponseJuste', () => {
  assert.equal(natureDe(itemRes), NATURES.resoudre);
  assert.throws(() => natureDe({ sens: 'chanter' }));
  assert.equal(cleReponse(itemRes, { solutions: [3, -4] }), cleReponse(itemRes, { solutions: [-4, 3] }));
  assert.equal(cleReponse(itemFact, { forme: 'aucune', coefficients: {} }), 'aucune');
  assert.deepEqual(reponseJuste(itemDev), polynome({ x: 6, 1: -15 }));
  assert.deepEqual(reponseJuste(itemFact), { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } });
  assert.deepEqual(reponseJuste(itemRes), { solutions: [3, -4] });
  assert.deepEqual(reponseJuste({ sens: 'factoriser', attendu: { forme: 'aucune', code: 'X', message: 'm' } }), { forme: 'aucune', coefficients: {} });
});
