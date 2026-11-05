// test/natures.test.js — le registre des natures de réponse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { egal, polynome } from '../client/js/moteur.js';
import { construireItem } from '../client/js/gabarits.js';
import { NATURES, natureDe, cleReponse, reponseJuste, assembler, proche } from '../client/js/natures.js';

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

// ── Tranche 8 : les natures de la physique ───────────────────────────────────
// Un item « isoler » fabriqué à la main, à l'image de GN_ISOLER_DEMI avec k = 8 :
// y = ½·8·x², x = √(2y/8). Quatre formes, la bonne et trois qui révèlent chacune
// une erreur ; la table de l'item (passée au juge) nomme deux erreurs de coefficients.
const RACINE_QUOTIENT = { racine: [{ frac: { num: ['$a', '·', 'y'], den: ['$b'] } }] };
const catalogue = {
  racine_tout: { motif: ['x', ' = ', RACINE_QUOTIENT], structure: 'racine_tout', fraction: (c) => ({ num: c.a ?? 0, den: c.b ?? 0 }), code: null, message: null },
  sans_racine: { motif: ['x', ' = ', { frac: { num: ['$a', '·', 'y'], den: ['$b'] } }], structure: 'sans_racine', fraction: (c) => ({ num: c.a ?? 0, den: c.b ?? 0 }), code: 'RACINE_OUBLIEE', message: 'Il reste la racine.' },
  racine_num: { motif: ['x', ' = ', { frac: { num: [{ racine: ['$a', '·', 'y'] }], den: ['$b'] } }], structure: 'racine_num', fraction: (c) => ({ num: c.a ?? 0, den: c.b ?? 0 }), code: 'RACINE_PARTIELLE', message: 'La racine porte sur tout.' },
  inverse: { motif: ['x', ' = ', { racine: [{ frac: { num: ['$a'], den: ['$b', '·', 'y'] } }] }], structure: 'inverse', fraction: (c) => ({ num: c.a ?? 0, den: c.b ?? 0 }), code: 'QUOTIENT_INVERSE', message: 'Quotient inversé.' },
};
const itemIso = {
  sens: 'isoler', inconnue: 'x', formes: Object.keys(catalogue), catalogueFormes: catalogue,
  attendu: { forme: 'racine_tout', coefficients: { a: 1, b: 4 } }, valeurs: null, tolerance: 0,
};
const tableIso = [
  { reponse: { forme: 'racine_tout', coefficients: { a: 1, b: 8 } }, code: 'FACTEUR_2_OUBLIE', message: 'Le ½ devient un facteur 2.' },
  { reponse: { forme: 'racine_tout', coefficients: { a: 1, b: 16 } }, code: 'DEMI_MAL_PASSE', message: 'Multiplier par 2, pas diviser.' },
];
const juge = (r, item = itemIso) => NATURES.isoler.juger(item, r, { table: tableIso, tableNumerique: [] });

test('isoler : la clé est la structure et la fraction réduite', () => {
  const n = NATURES.isoler;
  assert.equal(n.cle(itemIso, { forme: 'racine_tout', coefficients: { a: 2, b: 8 } }), 'racine_tout:1/4');
  assert.equal(n.cle(itemIso, { forme: 'racine_tout', coefficients: { a: 1, b: 4 } }), 'racine_tout:1/4');
  assert.equal(n.cle(itemIso, { forme: 'sans_racine', coefficients: { a: 1, b: 4 } }), 'sans_racine:1/4', 'la structure compte');
  assert.equal(n.cle(itemIso, { forme: 'racine_tout', coefficients: { a: 2, b: 0 } }), 'racine_tout:2/0', 'un dénominateur nul ne divise pas');
  assert.equal(n.cle(itemIso, { forme: 'truc', coefficients: {} }), 'inconnue:truc');
  assert.equal(cleReponse(itemIso, { forme: 'racine_tout', coefficients: { a: 2, b: 8 } }), 'racine_tout:1/4', 'cleReponse passe par cle');
});

test('isoler : html, decaler, reponseJuste', () => {
  const n = NATURES.isoler;
  assert.equal(n.html(itemIso, { forme: 'racine_tout', coefficients: { a: 2, b: 8 } }), 'x = <span class="racine"><span class="radicande"><span class="frac"><span class="num">2·y</span><span class="den">8</span></span></span></span>');
  assert.deepEqual(n.decaler(itemIso, { forme: 'racine_tout', coefficients: { a: 2, b: 8 } }, 1), { forme: 'racine_tout', coefficients: { a: 3, b: 8 } });
  assert.equal(n.decaler(itemIso, { forme: 'racine_tout', coefficients: { a: 1, b: 8 } }, -1), null, 'jamais à zéro');
  assert.equal(n.decaler(itemIso, { forme: 'truc', coefficients: {} }, 1), null);
  assert.deepEqual(reponseJuste({ ...itemIso, attendu: { forme: 'racine_tout', coefficients: { a: 1, b: 4 }, valeur: 3 } }), { forme: 'racine_tout', coefficients: { a: 1, b: 4 } }, 'sans la valeur');
});

test('isoler : juste, juste non réduite avec remarque, erreurs de la table, forme fausse, CALCUL', () => {
  assert.deepEqual(juge({ forme: 'racine_tout', coefficients: { a: 1, b: 4 } }), { juste: true });
  const nonReduite = juge({ forme: 'racine_tout', coefficients: { a: 2, b: 8 } });
  assert.equal(nonReduite.juste, true);
  assert.match(nonReduite.remarque, /simplifier/);
  assert.equal(juge({ forme: 'racine_tout', coefficients: { a: 1, b: 8 } }).code, 'FACTEUR_2_OUBLIE');
  assert.equal(juge({ forme: 'racine_tout', coefficients: { a: 2, b: 32 } }).code, 'DEMI_MAL_PASSE', 'la table se compare par clé, donc réduite');
  const forme = juge({ forme: 'sans_racine', coefficients: { a: 1, b: 4 } });
  assert.equal(forme.code, 'RACINE_OUBLIEE');
  assert.equal(forme.message, 'Il reste la racine.');
  assert.equal(juge({ forme: 'sans_racine', coefficients: { a: 7, b: 3 } }).code, 'RACINE_OUBLIEE', 'forme fausse hors table : le code de la forme');
  const calcul = juge({ forme: 'racine_tout', coefficients: { a: 7, b: 3 } });
  assert.equal(calcul.code, 'CALCUL');
  assert.equal(calcul.message, null, 'le juge général met le message générique');
  assert.equal(juge({ forme: 'racine_tout', coefficients: { a: 1, b: 0 } }).code, 'CALCUL');
});

test('isoler avec calcul : la forme d’abord, puis la valeur à la tolérance', () => {
  const item = { ...itemIso, valeurs: { y: 32 }, tolerance: 0.02, attendu: { forme: 'racine_tout', coefficients: { a: 1, b: 4 }, valeur: 2.83 } };
  const numerique = [{ reponse: { valeur: 8 }, code: 'RACINE_OUBLIEE', message: 'Numérique : racine oubliée.' }];
  const j = (r) => NATURES.isoler.juger(item, r, { table: tableIso, tableNumerique: numerique });
  assert.equal(j({ forme: 'sans_racine', coefficients: { a: 1, b: 4 }, valeur: 2.83 }).code, 'RACINE_OUBLIEE', 'forme fausse même si la valeur est bonne');
  assert.deepEqual(j({ forme: 'racine_tout', coefficients: { a: 1, b: 4 }, valeur: 2.8 }), { juste: true }, 'à 2 % près');
  assert.equal(j({ forme: 'racine_tout', coefficients: { a: 1, b: 4 }, valeur: 8 }).code, 'RACINE_OUBLIEE');
  assert.equal(j({ forme: 'racine_tout', coefficients: { a: 1, b: 4 }, valeur: 5 }).code, 'CALCUL');
  assert.equal(j({ forme: 'racine_tout', coefficients: { a: 1, b: 4 }, valeur: null }).code, 'CALCUL', 'valeur absente');
  assert.equal(j({ forme: 'racine_tout', coefficients: { a: 1, b: 4 } }).code, 'CALCUL');
});

test('calculer : clé, html, pas de décalage, juge à la tolérance ou exact', () => {
  const n = NATURES.calculer;
  const decimal = { sens: 'calculer', inconnue: 'z', unite: 'm', entier: false, tolerance: 0.02, attendu: { valeur: 44.1 } };
  const table = [{ reponse: { valeur: 88.2 }, code: 'DEMI_OUBLIE', message: 'Le ½ compte.' }];
  assert.equal(n.cle(decimal, { valeur: 44.1 }), '44.1');
  assert.equal(n.cle(decimal, { valeur: 44.1004 }), '44.1', 'trois chiffres significatifs');
  assert.equal(n.html(decimal, { valeur: 44.1 }), 'z = 44,1 m');
  assert.equal(n.decaler(decimal, { valeur: 44.1 }, 1), null, 'pas de chasse l’erreur sur une valeur');
  assert.deepEqual(n.juger(decimal, { valeur: 44 }, { table }), { juste: true });
  assert.deepEqual(n.juger(decimal, { valeur: 44.9 }, { table }), { juste: true });
  assert.equal(n.juger(decimal, { valeur: 88.2 }, { table }).code, 'DEMI_OUBLIE');
  assert.equal(n.juger(decimal, { valeur: 50 }, { table }).code, 'CALCUL');
  assert.equal(n.juger(decimal, { valeur: null }, { table }).code, 'CALCUL');
  const entier = { sens: 'calculer', inconnue: 'y', unite: null, entier: true, tolerance: 0, attendu: { valeur: 48 } };
  assert.deepEqual(n.juger(entier, { valeur: 48 }, { table: [] }), { juste: true });
  assert.equal(n.juger(entier, { valeur: 47 }, { table: [] }).code, 'CALCUL', 'un entier se juge exactement');
  assert.equal(n.html(entier, { valeur: 48 }), 'y = 48');
  assert.deepEqual(reponseJuste(entier), { valeur: 48 });
});

test('calculer : la clé tient sur une valeur absente ; proche accepte l’égalité des arrondis', () => {
  const decimal = { sens: 'calculer', inconnue: 'z', unite: 'm', entier: false, tolerance: 0.02, chiffres: 2, attendu: { valeur: 19.6 } };
  assert.equal(NATURES.calculer.cle(decimal, { valeur: null }), 'null');
  assert.equal(proche(20, 19.6, 0.02, 2), true, '20 est 19,6 arrondi à deux chiffres');
  assert.equal(proche(20, 19.6, 0.02), false, 'sans chiffres : la tolérance seule');
  assert.equal(proche(21, 19.6, 0.02, 2), false);
  assert.equal(proche(48, 48, 0, 2), true);
  assert.equal(proche(47, 48, 0, 2), false, 'exact quand la tolérance est nulle, même arrondi');
});
