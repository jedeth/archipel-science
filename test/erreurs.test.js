// test/erreurs.test.js — le diagnostic nomme l'erreur, ou dit CALCUL.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS, construireItem, tirerItem } from '../client/js/gabarits.js';
import { diagnostiquer, MESSAGE_CALCUL } from '../client/js/erreurs.js';

test('développement juste', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  assert.deepEqual(diagnostiquer(item, { x: 6, 1: -15 }), { juste: true });
});

test('développement : erreur nommée, avec correction', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const d = diagnostiquer(item, { x: 6, 1: 15 });
  assert.equal(d.juste, false);
  assert.equal(d.code, 'SIGNE_MANGE');
  assert.ok(d.message.length > 10);
  assert.ok(Array.isArray(d.correction) && d.correction.length >= 1);
});

test('développement : erreur inconnue → CALCUL', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const d = diagnostiquer(item, { x: 7, 1: -15 });
  assert.equal(d.code, 'CALCUL');
  assert.equal(d.message, MESSAGE_CALCUL);
});

// Les tests de factorisation s'appuient sur un gabarit factice, pour ne pas
// dépendre des gabarits du niveau 3. Il est inscrit dans GABARITS le temps du test.
const FACTICE = {
  id: 'TEST_FACT',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer: () => ({ k: 2, a: 3, b: 4 }),
  construire({ k, a, b }) {
    return {
      enonce: { x: k * a, 1: k * b },
      attendu: { forme: 'k', coefficients: { k, a, b }, facteurs: [{ base: k, exposant: 1 }, { base: { x: a, 1: b }, exposant: 1 }] },
      structure: null,
      forme: 'k',
      second: '1',
    };
  },
  erreursConnues: () => [
    { reponse: { forme: 'k', coefficients: { k: 2, a: 3, b: -4 } }, code: 'FACT_RESTE_FAUX', message: 'signe' },
  ],
  correction: () => ['ligne'],
};
GABARITS.push(FACTICE);
const itemFact = construireItem('TEST_FACT', { k: 2, a: 3, b: 4 }); // 6x + 8

test('factorisation juste', () => {
  assert.deepEqual(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), { juste: true });
  assert.deepEqual(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: -2, a: -3, b: -4 } }), { juste: true });
});

test('factorisation juste sous une autre forme reste juste', () => {
  // (0x + 2)(3x + 4) = 6x + 8 : c'est factorisé, même si la forme n'est pas celle attendue
  assert.deepEqual(diagnostiquer(itemFact, { forme: 'produit', coefficients: { a: 0, b: 2, c: 3, d: 4 } }), { juste: true });
});

test('factorisation égale mais incomplète → FACT_INCOMPLETE', () => {
  const d = diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 1, a: 6, b: 8 } });
  assert.equal(d.code, 'FACT_INCOMPLETE');
  const item18 = construireItem('TEST_FACT', { k: 6, a: 3, b: 4 }); // 18x + 24
  assert.equal(diagnostiquer(item18, { forme: 'k', coefficients: { k: 2, a: 9, b: 12 } }).code, 'FACT_INCOMPLETE');
});

test('factorisation : erreur connue de même forme', () => {
  assert.equal(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: -4 } }).code, 'FACT_RESTE_FAUX');
});

test('factorisation : mauvaise forme sans erreur connue → RECO_FORME', () => {
  const d = diagnostiquer(itemFact, { forme: 'carre', coefficients: { a: 1, b: 1 } });
  assert.equal(d.code, 'RECO_FORME');
  assert.ok(d.message.includes('k(…)'));
});

test('factorisation : bonne forme, calcul faux → CALCUL', () => {
  assert.equal(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 5 } }).code, 'CALCUL');
});

test('factorisation : forme inconnue → erreur franche', () => {
  assert.throws(() => diagnostiquer(itemFact, { forme: 'inconnue', coefficients: {} }));
});

// ── Une liste de facteurs (les tuiles) est jugée comme un couple forme + coefficients ──

test('liste de facteurs juste, quelle que soit la forme', () => {
  // 2(3x + 4) posé en tuiles : [2, (3x + 4)]
  const facteurs = [{ base: 2, exposant: 1 }, { base: { x: 3, 1: 4 }, exposant: 1 }];
  assert.deepEqual(diagnostiquer(itemFact, facteurs), { juste: true });
  // (−2)(−3x − 4) aussi
  assert.deepEqual(diagnostiquer(itemFact, [{ base: -2, exposant: 1 }, { base: { x: -3, 1: -4 }, exposant: 1 }]), { juste: true });
});

test('liste de facteurs égale mais incomplète → FACT_INCOMPLETE', () => {
  const item18 = construireItem('TEST_FACT', { k: 6, a: 3, b: 4 }); // 18x + 24
  const d = diagnostiquer(item18, [{ base: 2, exposant: 1 }, { base: { x: 9, 1: 12 }, exposant: 1 }]);
  assert.equal(d.code, 'FACT_INCOMPLETE');
  assert.ok(Array.isArray(d.correction));
});

test('liste de facteurs : erreur connue nommée, même sous une autre forme', () => {
  // La table dit { forme: 'k', k: 2, a: 3, b: −4 } = 2(3x − 4). Posé autrement : (3x − 4) puis 2.
  const d = diagnostiquer(itemFact, [{ base: { x: 3, 1: -4 }, exposant: 1 }, { base: 2, exposant: 1 }]);
  assert.equal(d.code, 'FACT_RESTE_FAUX');
});

test('liste de facteurs inconnue → CALCUL, jamais RECO_FORME', () => {
  const d = diagnostiquer(itemFact, [{ base: { x: 1, 1: 1 }, exposant: 2 }]);
  assert.equal(d.code, 'CALCUL');
  assert.equal(d.message, MESSAGE_CALCUL);
});

test('liste de facteurs vide → CALCUL (le produit vide vaut 1)', () => {
  assert.equal(diagnostiquer(itemFact, []).code, 'CALCUL');
});

// ── Vérification générique : chaque erreur connue est reconnue ──────────────
for (const g of GABARITS) {
  test(`${g.id} : chaque erreur connue est nommée sur cent tirages`, () => {
    const h = creerHasard(200);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      const erreurs = g.erreursConnues(item);
      for (const e of erreurs) {
        const d = diagnostiquer(item, e.reponse);
        assert.equal(d.juste, false, `${g.id} ${e.code} jugée juste`);
        // Deux erreurs peuvent produire la même réponse fausse : on accepte
        // alors que l'une ou l'autre soit nommée, jamais CALCUL.
        assert.notEqual(d.code, 'CALCUL', `${g.id} ${e.code} non reconnue`);
        assert.ok(erreurs.some((autre) => autre.code === d.code), `${g.id} : ${d.code} inattendu pour ${e.code}`);
      }
    }
  });
}
