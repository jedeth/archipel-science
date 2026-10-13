// test/chasse.test.js — les quatre propositions de la chasse l'erreur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS, construireItem, tirerItem } from '../client/js/gabarits.js';
import { diagnostiquer } from '../client/js/erreurs.js';
import { cleReponse } from '../client/js/natures.js';
import { preparerChasse, MESSAGE_CHASSE_CALCUL } from '../client/js/chasse.js';

/** La clé d'une proposition : son polynôme, en JSON canonique (celle du registre). */
const cle = cleReponse;

test('quatre propositions, une juste, trois nommées quand la table suffit', () => {
  const item = construireItem('N2_DOUBLE_DEV', { a: 2, b: 3, c: 4, d: 5 });
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(1));
  assert.equal(propositions.length, 4);
  assert.equal(propositions.filter((p) => p.juste).length, 1);
  assert.equal(nbNommees, 3);
  const juste = propositions.find((p) => p.juste);
  assert.equal(juste.code, null);
  assert.deepEqual(diagnostiquer(item, juste.reponse), { juste: true });
  for (const p of propositions.filter((x) => !x.juste)) {
    assert.equal(diagnostiquer(item, p.reponse).code, p.code);
    assert.ok(p.message.length > 5);
  }
});

test('le bouche-trou de calcul n’apparaît que si la table manque', () => {
  const item = construireItem('N3_FACT_X', { a: 3, b: 4 }); // une seule erreur nommée
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(2));
  assert.equal(propositions.length, 4);
  assert.equal(nbNommees, 1);
  const calculs = propositions.filter((p) => p.code === 'CALCUL');
  assert.equal(calculs.length, 2);
  assert.ok(calculs.every((p) => p.message === MESSAGE_CHASSE_CALCUL));
  assert.ok(calculs.every((p) => p.reponse.forme === 'x'));
});

test('k = −1 : SIGNE_MANGE et DIST_PARTIELLE ne font qu’une proposition (Review Focus 3)', () => {
  const item = construireItem('N1_SIGNE_DEV', { k: -1, a: 2, b: -5 }); // −(2x − 5) = −2x + 5
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(3));
  assert.equal(nbNommees, 1);
  assert.equal(new Set(propositions.map((p) => cle(item, p.reponse))).size, 4);
});

test('une factorisation : la juste porte la forme attendue, les voisines sont nommées', () => {
  const item = construireItem('N4_DIFF_FACT', { a: 1, b: 1, second: '1' }); // x² − 1, table vide
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(4));
  assert.deepEqual(propositions.find((p) => p.juste).reponse, { forme: 'diff', coefficients: { a: 1, b: 1, c: 1, d: 1 } });
  assert.equal(nbNommees, 2); // (x + 1)² et (x − 1)² → RECO_FORME
  assert.ok(propositions.some((p) => p.code === 'RECO_FORME'));
});

// ── Tranche 4 : natures nouvelles, « aucune identité » ──────────────────────
const TEST_RESOUDRE = {
  id: 'TEST_RESOUDRE', niveau: 6, sens: 'resoudre', competences: ['PRODUIT_NUL'], modes: ['trous', 'chasse'],
  tirer: () => ({ r1: 3, r2: -4 }),
  construire: ({ r1, r2 }) => ({ enonce: [{ base: { x: 1, 1: -r1 }, exposant: 1 }, { base: { x: 1, 1: -r2 }, exposant: 1 }], enonceHtml: '(x − 3)(x + 4) = 0', attendu: { solutions: [r1, r2] }, structure: null, forme: null, second: '1' }),
  erreursConnues: ({ coefficients: { r1, r2 } }) => [
    { reponse: { solutions: [-r1, r2] }, code: 'PRODUIT_NUL_SIGNE', message: 's1' },
    { reponse: { solutions: [r1, -r2] }, code: 'PRODUIT_NUL_SIGNE', message: 's2' },
  ],
  correction: () => ['…'],
};
const TEST_RECO_IDENT = {
  id: 'TEST_RECO_IDENT', niveau: 5, sens: 'factoriser', competences: ['RECO'], formes: ['carre', 'diff', 'aucune'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 3 }),
  construire: ({ b }) => ({ enonce: { x2: 1, x: 2 * b, 1: b * b }, attendu: { forme: 'carre', coefficients: { a: 1, b }, facteurs: [{ base: { x: 1, 1: b }, exposant: 2 }] }, structure: null, forme: 'carre', second: '1' }),
  erreursConnues: () => [{ reponse: { forme: 'aucune', coefficients: {} }, code: 'RECO_MANQUEE', message: 'si' }],
  correction: () => ['…'],
};
GABARITS.push(TEST_RESOUDRE, TEST_RECO_IDENT);

test('résoudre : quatre paires distinctes, les signes nommés, un bouche-trou au besoin', () => {
  const item = construireItem('TEST_RESOUDRE', { r1: 3, r2: -4 });
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(7));
  assert.equal(propositions.length, 4);
  assert.equal(nbNommees, 2);
  assert.ok(propositions.some((p) => p.html === 'x = 3 ou x = −4' && p.juste));
  for (const p of propositions) assert.equal(diagnostiquer(item, p.reponse).juste, p.juste);
});

test('reconnaissance : « Aucune identité » est proposée et nommée RECO_MANQUEE', () => {
  const item = construireItem('TEST_RECO_IDENT', { b: 3 });
  const { propositions } = preparerChasse(item, creerHasard(8));
  const aucune = propositions.find((p) => p.html === 'Aucune identité');
  assert.ok(aucune && !aucune.juste && aucune.code === 'RECO_MANQUEE');
});

// ── Générique : cent tirages par gabarit ────────────────────────────────────
for (const g of GABARITS) {
  test(`${g.id} : cent chasses saines`, () => {
    const h = creerHasard(400);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      const { propositions, nbNommees } = preparerChasse(item, h);
      // Un piège « aucune identité » n'a pas de bouche-trou (rien à décaler) :
      // ses propositions sont sa table et la juste, parfois moins de quatre ;
      // il n'est alors pas éligible à la chasse (moins de deux nommées).
      const attenduAucune = item.attendu.forme === 'aucune';
      if (attenduAucune && propositions.length < 4) assert.ok(nbNommees < 2, `${g.id} : ${propositions.length} propositions mais éligible`);
      else assert.equal(propositions.length, 4, `${g.id} : ${propositions.length} propositions`);
      const n = propositions.length;
      assert.equal(propositions.filter((p) => p.juste).length, 1);
      assert.equal(new Set(propositions.map((p) => cle(item, p.reponse))).size, n, `${g.id} : doublon`);
      assert.equal(new Set(propositions.map((p) => p.html)).size, n, `${g.id} : deux HTML identiques`);
      for (const p of propositions) {
        const d = diagnostiquer(item, p.reponse);
        assert.equal(d.juste, p.juste, `${g.id} : ${p.html}`);
        if (!p.juste) assert.equal(d.code, p.code);
      }
    }
  });
}

test('un bouche-trou ne fait jamais disparaître un coefficient (pas de « 7(7x) »)', () => {
  // N3_FACT_K avec k premier n'a que deux erreurs nommées : un bouche-trou
  // complète. Décaler b = 1 de −1 donnerait 7(7x), une proposition absurde.
  for (const b of [1, -1]) {
    for (let graine = 1; graine <= 20; graine++) {
      const item = construireItem('N3_FACT_K', { k: 7, a: 7, b });
      const { propositions } = preparerChasse(item, creerHasard(graine));
      for (const p of propositions) assert.notEqual(p.reponse.coefficients.b, 0, p.html);
    }
  }
  // Même règle en développement : le coefficient décalé ne devient pas 0.
  for (let graine = 1; graine <= 20; graine++) {
    const item = construireItem('N1_SIGNE_DEV', { k: -1, a: 1, b: -9 }); // −(x − 9) = −x + 9
    const { propositions } = preparerChasse(item, creerHasard(graine));
    for (const p of propositions) assert.ok('x' in p.reponse, p.html);
  }
});

test('niveau 5 réel : « Aucune identité » est la juste d’un piège, et éligible pour la somme de carrés', () => {
  const somme = construireItem('N5_RECO_AUCUNE', { piege: 'somme', b: 3, c: 0, signe: 1 });
  const { propositions, nbNommees } = preparerChasse(somme, creerHasard(9));
  assert.ok(propositions.find((p) => p.juste).html === 'Aucune identité');
  assert.equal(propositions.length, 4);
  assert.equal(nbNommees, 3);
  const ident = construireItem('N5_RECO_DIFF', { a: 1, b: 3, second: '1' });
  const r = preparerChasse(ident, creerHasard(10));
  assert.ok(r.propositions.some((p) => p.html === 'Aucune identité' && p.code === 'RECO_MANQUEE'));
  assert.ok(r.nbNommees >= 2);
});
