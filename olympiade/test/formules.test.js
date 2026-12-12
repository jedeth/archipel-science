// test/formules.test.js — le rendu pur des motifs à racine et fraction, et les nombres.
//
// Ce que ce test protège : les boutons de forme, les propositions de la chasse
// l'erreur et les messages de correction sont fabriqués par motifHtml ; un
// jeton mal rendu se verrait partout. Les nombres « à la française » (virgule,
// moins typographique) et leur lecture sont au cœur du champ de calcul.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { motifHtml, formaterNombre, lireNombre, arrondirSignificatif, pgcd, fractionReduite } from '../client/js/formules.js';

test('motifHtml : un trou vide est une case, un trou rempli est son nombre', () => {
  assert.equal(motifHtml(['x', ' = ', '$k', '·', 'y']), 'x = <span class="case">□</span>·y');
  assert.equal(motifHtml(['x', ' = ', '$k', '·', 'y'], { valeurs: { k: 5 } }), 'x = 5·y');
  assert.equal(motifHtml(['$k'], { valeurs: { k: -3 } }), '−3', 'moins typographique');
  assert.equal(motifHtml(['$k'], { trou: '_' }), '<span class="case">_</span>', 'le glyphe de la case se choisit');
});

test('motifHtml : un coefficient 1 devant un point s’efface, un dénominateur 1 aussi', () => {
  assert.equal(motifHtml(['$a', '·', 'y'], { valeurs: { a: 1 } }), 'y');
  assert.equal(motifHtml([{ frac: { num: ['$a', '·', 'y'], den: ['$b'] } }], { valeurs: { a: 2, b: 1 } }), '2·y');
  // Sans valeurs, rien ne s'efface : la case reste visible.
  assert.equal(motifHtml(['$a', '·', 'y']), '<span class="case">□</span>·y');
});

test('motifHtml : racine, fraction, exposant, emboîtement', () => {
  assert.equal(motifHtml(['t', '²']), 't<sup>2</sup>');
  assert.equal(motifHtml([{ racine: ['y'] }]), '<span class="racine"><span class="radicande">y</span></span>');
  assert.equal(
    motifHtml([{ frac: { num: ['$a', '·', 'z'], den: ['$b', '·', 'g'] } }]),
    '<span class="frac"><span class="num"><span class="case">□</span>·z</span><span class="den"><span class="case">□</span>·g</span></span>',
  );
  assert.equal(
    motifHtml(['t', ' = ', { racine: [{ frac: { num: ['$a', '·', 'z'], den: ['g'] } }] }], { valeurs: { a: 2 } }),
    't = <span class="racine"><span class="radicande"><span class="frac"><span class="num">2·z</span><span class="den">g</span></span></span></span>',
  );
});

test('motifHtml échappe le texte, et refuse un jeton inconnu', () => {
  assert.equal(motifHtml(['a<b']), 'a&lt;b');
  assert.throws(() => motifHtml([{ truc: [] }]), /Jeton inconnu/);
});

test('formaterNombre : virgule, moins typographique, chiffres significatifs', () => {
  assert.equal(formaterNombre(44.1), '44,1');
  assert.equal(formaterNombre(-3), '−3');
  assert.equal(formaterNombre(9.8, 2), '9,8');
  assert.equal(formaterNombre(432.18, 2), '430');
  assert.equal(formaterNombre(0.0491, 2), '0,049');
  assert.equal(formaterNombre(3, 2), '3', 'pas de zéro inutile');
  assert.equal(formaterNombre(44.1, 2), '44');
});

test('lireNombre : virgule ou point, moins typographique, sinon null', () => {
  assert.equal(lireNombre('44,1'), 44.1);
  assert.equal(lireNombre(' 44.1 '), 44.1);
  assert.equal(lireNombre('−3'), -3);
  assert.equal(lireNombre('-3,5'), -3.5);
  assert.equal(lireNombre('12'), 12);
  assert.equal(lireNombre(''), null);
  assert.equal(lireNombre('4a'), null);
  assert.equal(lireNombre('1,2,3'), null);
  assert.equal(lireNombre(','), null);
});

test('arrondirSignificatif, pgcd, fractionReduite', () => {
  assert.equal(arrondirSignificatif(44.1, 2), 44);
  assert.equal(arrondirSignificatif(432.18, 2), 430);
  assert.equal(arrondirSignificatif(0, 2), 0);
  assert.equal(pgcd(8, 12), 4);
  assert.equal(pgcd(7, 0), 7);
  assert.deepEqual(fractionReduite(2, 8), { num: 1, den: 4 });
  assert.deepEqual(fractionReduite(2, 1), { num: 2, den: 1 });
  assert.deepEqual(fractionReduite(0, 5), { num: 0, den: 1 });
  assert.deepEqual(fractionReduite(3, -6), { num: -1, den: 2 }, 'le signe passe au numérateur');
  assert.deepEqual(fractionReduite(3, 0), { num: 3, den: 0 }, 'un dénominateur nul reste tel quel, sans division');
});

test('lireNombre : les espaces (et insécables) des milliers sont ignorés', () => {
  assert.equal(lireNombre('2 500'), 2500);
  assert.equal(lireNombre('1 000'), 1000);
  assert.equal(lireNombre('1 000,5'), 1000.5);
});
