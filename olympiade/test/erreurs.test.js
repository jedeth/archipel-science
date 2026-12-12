// test/erreurs.test.js — le diagnostic nomme l'erreur, ou dit CALCUL.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { egal, developper } from '../client/js/moteur.js';
import { GABARITS, construireItem, tirerItem, gabaritParId } from '../client/js/gabarits.js';
import { diagnostiquer, MESSAGE_CALCUL, MESSAGE_RECO_MANQUEE } from '../client/js/erreurs.js';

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

// ── Tranche 4 : natures nouvelles et « aucune identité », sur des gabarits factices ──

const TEST_RECO_PIEGE = {
  id: 'TEST_RECO_PIEGE', niveau: 5, sens: 'factoriser', competences: ['RECO'],
  formes: ['carre', 'diff', 'aucune'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 3, c: 8 }),
  construire: ({ b, c }) => ({
    enonce: { x2: 1, x: -2 * b, 1: c }, // x² − 6x + 8 : pas un carré parfait
    attendu: { forme: 'aucune', coefficients: {}, code: 'RECO_FAUX_CARRE', message: 'pas un carré' },
    structure: null, forme: 'aucune', second: '1',
  }),
  erreursConnues: () => [{ reponse: { forme: 'carre', coefficients: { a: 1, b: -3 } }, code: 'RECO_FAUX_CARRE', message: '(x − 3)² = x² − 6x + 9' }],
  correction: () => ['aucune identité'],
};
const TEST_RECO_IDENT = {
  id: 'TEST_RECO_IDENT', niveau: 5, sens: 'factoriser', competences: ['RECO'],
  formes: ['carre', 'diff', 'aucune'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 3 }),
  construire: ({ b }) => ({
    enonce: { x2: 1, x: 2 * b, 1: b * b },
    attendu: { forme: 'carre', coefficients: { a: 1, b }, facteurs: [{ base: { x: 1, 1: b }, exposant: 2 }] },
    structure: null, forme: 'carre', second: '1',
  }),
  erreursConnues: () => [{ reponse: { forme: 'aucune', coefficients: {} }, code: 'RECO_MANQUEE', message: 'c’est bien (x + 3)²' }],
  correction: () => ['(x + 3)²'],
};
const TEST_RESOUDRE = {
  id: 'TEST_RESOUDRE', niveau: 6, sens: 'resoudre', competences: ['PRODUIT_NUL'], modes: ['trous', 'chasse'],
  tirer: () => ({ r1: 3, r2: -4 }),
  construire: ({ r1, r2 }) => ({
    enonce: [{ base: { x: 1, 1: -r1 }, exposant: 1 }, { base: { x: 1, 1: -r2 }, exposant: 1 }],
    enonceHtml: '(x − 3)(x + 4) = 0',
    attendu: { solutions: [r1, r2] }, structure: null, forme: null, second: '1',
  }),
  erreursConnues: ({ coefficients: { r1, r2 } }) => [{ reponse: { solutions: [-r1, -r2] }, code: 'PRODUIT_NUL_SIGNE', message: 'signes' }],
  correction: () => ['x − 3 = 0 donc x = 3', 'x + 4 = 0 donc x = −4'],
};
const TEST_CANONIQUE = {
  id: 'TEST_CANONIQUE', niveau: 7, sens: 'canonique', competences: ['CANONIQUE'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 6, c: -7 }),
  construire: ({ b, c }) => ({ enonce: { x2: 1, x: b, 1: c }, attendu: { p: b / 2, q: c - (b * b) / 4 }, structure: null, forme: null, second: '1' }),
  erreursConnues: ({ coefficients: { b, c } }) => [{ reponse: { p: b / 2, q: c }, code: 'CANO_CARRE', message: 'retranche p²' }],
  correction: () => ['(x + 3)² − 9 − 7', '= (x + 3)² − 16'],
};
GABARITS.push(TEST_RECO_PIEGE, TEST_RECO_IDENT, TEST_RESOUDRE, TEST_CANONIQUE);
const itemPiege = construireItem('TEST_RECO_PIEGE', { b: 3, c: 8 });
const itemIdent = construireItem('TEST_RECO_IDENT', { b: 3 });
const itemRes = construireItem('TEST_RESOUDRE', { r1: 3, r2: -4 });
const itemCano = construireItem('TEST_CANONIQUE', { b: 6, c: -7 });

test('« aucune » répondu à un piège → juste, même si l’expression se factorise autrement (Review Focus 1)', () => {
  assert.deepEqual(diagnostiquer(itemPiege, { forme: 'aucune', coefficients: {} }), { juste: true });
});

test('une forme répondue à un piège → l’erreur de la table, sinon le code porté par l’attendu', () => {
  const d1 = diagnostiquer(itemPiege, { forme: 'carre', coefficients: { a: 1, b: -3 } });
  assert.equal(d1.code, 'RECO_FAUX_CARRE');
  assert.equal(d1.message, '(x − 3)² = x² − 6x + 9');
  const d2 = diagnostiquer(itemPiege, { forme: 'diff', coefficients: { a: 1, b: 2, c: 1, d: 2 } });
  assert.equal(d2.code, 'RECO_FAUX_CARRE');
  assert.equal(d2.message, 'pas un carré');
  assert.deepEqual(d2.correction, ['aucune identité']);
  // (x − 2)(x − 4) redonne l'énoncé, mais la question est « quelle identité » : ce n'est pas la réponse attendue.
  assert.equal(diagnostiquer(itemPiege, { forme: 'produit', coefficients: { a: 1, b: -2, c: 1, d: -4 } }).code, 'RECO_FAUX_CARRE');
});

test('« aucune » répondu à une identité → RECO_MANQUEE', () => {
  const d = diagnostiquer(itemIdent, { forme: 'aucune', coefficients: {} });
  assert.equal(d.code, 'RECO_MANQUEE');
  assert.equal(d.message, 'c’est bien (x + 3)²');
  assert.deepEqual(diagnostiquer(itemIdent, { forme: 'carre', coefficients: { a: 1, b: 3 } }), { juste: true });
  assert.equal(diagnostiquer(itemIdent, { forme: 'diff', coefficients: { a: 1, b: 3, c: 1, d: 3 } }).code, 'RECO_FORME');
});

test('« aucune » sans entrée dans la table → RECO_MANQUEE avec le message générique', () => {
  const itemK = construireItem('TEST_FACT', { k: 2, a: 3, b: 4 });
  const d = diagnostiquer(itemK, { forme: 'aucune', coefficients: {} });
  assert.equal(d.code, 'RECO_MANQUEE');
  assert.equal(d.message, MESSAGE_RECO_MANQUEE);
});

test('résoudre : les deux solutions dans n’importe quel ordre, les signes nommés, le reste CALCUL (Review Focus 2)', () => {
  assert.deepEqual(diagnostiquer(itemRes, { solutions: [3, -4] }), { juste: true });
  assert.deepEqual(diagnostiquer(itemRes, { solutions: [-4, 3] }), { juste: true });
  assert.equal(diagnostiquer(itemRes, { solutions: [-3, 4] }).code, 'PRODUIT_NUL_SIGNE');
  assert.equal(diagnostiquer(itemRes, { solutions: [3, 3] }).code, 'CALCUL');
  assert.equal(diagnostiquer(itemRes, { solutions: [3, 5] }).code, 'CALCUL');
  assert.ok(Array.isArray(diagnostiquer(itemRes, { solutions: [3, 3] }).correction));
});

test('canonique : juste, erreur nommée, CALCUL', () => {
  assert.deepEqual(diagnostiquer(itemCano, { p: 3, q: -16 }), { juste: true });
  assert.equal(diagnostiquer(itemCano, { p: 3, q: -7 }).code, 'CANO_CARRE');
  assert.equal(diagnostiquer(itemCano, { p: 2, q: -16 }).code, 'CALCUL');
});

test('niveau 5 réel : x² − 6x + 8 → « aucune » juste, (x − 3)² nommée, et la correction ne nie pas la factorisation (Review Focus 1)', () => {
  const item = construireItem('N5_RECO_AUCUNE', { piege: 'fauxCarre', b: 3, c: 8, signe: -1 });
  assert.deepEqual(diagnostiquer(item, { forme: 'aucune', coefficients: {} }), { juste: true });
  const d = diagnostiquer(item, { forme: 'carre', coefficients: { a: 1, b: -3 } });
  assert.equal(d.code, 'RECO_FAUX_CARRE');
  assert.ok(d.correction.join(' ').includes('Aucune identité'));
  assert.ok(!d.correction.join(' ').toLowerCase().includes('ne se factorise pas'));
  const somme = construireItem('N5_RECO_AUCUNE', { piege: 'somme', b: 3, c: 0, signe: 1 });
  assert.equal(diagnostiquer(somme, { forme: 'diff', coefficients: { a: 1, b: 3, c: 1, d: 3 } }).code, 'RECO_SOMME_CARRES');
  const ident = construireItem('N5_RECO_CARRE_PLUS', { a: 2, b: 3, second: '1' });
  assert.equal(diagnostiquer(ident, { forme: 'aucune', coefficients: {} }).code, 'RECO_MANQUEE');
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

test('niveau 6 réel : COMPOSE_SIGNE nommée, PRODUIT_NUL_COEF nommée', () => {
  const diff = construireItem('N6_COMPOSE_DIFF', { a: 2, b: 1, c: 1, d: -3 }); // (2x + 1)² − (x − 3)² = (3x − 2)(x + 4)
  assert.deepEqual(diagnostiquer(diff, { forme: 'produit', coefficients: { a: 3, b: -2, c: 1, d: 4 } }), { juste: true });
  assert.deepEqual(diagnostiquer(diff, { forme: 'produit', coefficients: { a: 1, b: 4, c: 3, d: -2 } }), { juste: true }, 'les facteurs dans l’autre ordre');
  assert.equal(diagnostiquer(diff, { forme: 'produit', coefficients: { a: 3, b: -2, c: 1, d: -2 } }).code, 'COMPOSE_SIGNE');
  const commun = construireItem('N6_COMPOSE_COMMUN', { a: 1, b: 2, c: 1, d: -5, e: 3, f: -1, signe: -1 }); // (x + 2)(x − 5) − (x + 2)(3x − 1) = (x + 2)(−2x − 4) ?
  // Ici (−2x − 4) a un contenu : ce tirage est exclu par tirer(), mais construire() reste honnête.
  assert.ok(egal(developper(commun.attendu.facteurs), commun.enonce));
  const nul = construireItem('N6_PRODUIT_NUL', { r1: 3, r2: -4, a1: 2, a2: 1 }); // (2x − 6)(x + 4) = 0
  assert.deepEqual(diagnostiquer(nul, { solutions: [-4, 3] }), { juste: true });
  assert.equal(diagnostiquer(nul, { solutions: [6, -4] }).code, 'PRODUIT_NUL_COEF');
  assert.equal(diagnostiquer(nul, { solutions: [-3, -4] }).code, 'PRODUIT_NUL_SIGNE');
  assert.equal(diagnostiquer(nul, { solutions: [-3, 4] }).code, 'PRODUIT_NUL_SIGNE');
  // Le message désigne le facteur dont le signe a été inversé.
  assert.ok(diagnostiquer(nul, { solutions: [3, 4] }).message.includes('x + 4) = 0, alors x = −4'));
  assert.ok(diagnostiquer(nul, { solutions: [-3, -4] }).message.includes('2x − 6) = 0, alors x = 3'));
});

test('bonus réel : les trois erreurs du brief sont nommées et distinctes', () => {
  const item = construireItem('BONUS_CANONIQUE', { b: 6, c: -7 }); // x² + 6x − 7 = (x + 3)² − 16
  assert.deepEqual(diagnostiquer(item, { p: 3, q: -16 }), { juste: true });
  assert.equal(diagnostiquer(item, { p: 6, q: -43 }).code, 'CANO_MOITIE');
  assert.equal(diagnostiquer(item, { p: 6, q: -7 }).code, 'CANO_MOITIE');
  assert.equal(diagnostiquer(item, { p: 3, q: -7 }).code, 'CANO_CARRE');
  assert.equal(diagnostiquer(item, { p: -3, q: -16 }).code, 'CANO_SIGNE');
  assert.equal(diagnostiquer(item, { p: 2, q: -16 }).code, 'CALCUL');
  const codes = new Set(gabaritParId('BONUS_CANONIQUE').erreursConnues(item).map((e) => e.code));
  assert.deepEqual([...codes].sort(), ['CANO_CARRE', 'CANO_MOITIE', 'CANO_SIGNE']);
  assert.deepEqual(diagnostiquer(item, { p: 2, q: -16 }).correction, ['x<sup>2</sup> + 6x − 7 = (x + 3)² − 9 − 7', '= (x + 3)² − 16']);
});

test('PRODUIT_NUL_COEF : le message désigne le facteur non divisé, ou les deux (relecture)', () => {
  const nul = construireItem('N6_PRODUIT_NUL', { r1: 3, r2: -4, a1: 2, a2: 3 }); // (2x − 6)(3x + 12) = 0
  const second = diagnostiquer(nul, { solutions: [3, -12] });
  assert.equal(second.code, 'PRODUIT_NUL_COEF');
  assert.ok(second.message.includes('3x = −12 donc x = −4') && !second.message.includes('2x = 6'));
  const deux = diagnostiquer(nul, { solutions: [6, -12] });
  assert.ok(deux.message.includes('2x = 6 donc x = 3') && deux.message.includes('3x = −12 donc x = −4'));
});
