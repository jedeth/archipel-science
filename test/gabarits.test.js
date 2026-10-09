// test/gabarits.test.js — les gabarits : plages, erreurs connues, rejouabilité.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { egal, developper, versHtml } from '../client/js/moteur.js';
import {
  FORMES, NIVEAUX, LIBELLES_COMPETENCES, GABARITS, gabaritParId, tirerItem, construireItem,
} from '../client/js/gabarits.js';

test('chaque niveau ne cite que des compétences libellées', () => {
  for (const niveau of NIVEAUX) {
    for (const code of niveau.competences) assert.ok(LIBELLES_COMPETENCES[code], code);
  }
});

test('chaque gabarit a un identifiant unique et un niveau connu', () => {
  const ids = GABARITS.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of GABARITS) {
    assert.ok(NIVEAUX.some((n) => n.numero === g.niveau), g.id);
    for (const code of g.competences) assert.ok(LIBELLES_COMPETENCES[code], `${g.id} : ${code}`);
  }
});

test('les formes assemblent ce que leur motif annonce', () => {
  const k = FORMES.k.assembler({ k: -2, a: 3, b: -4 }, '1');
  assert.equal(versHtml(k), `−2(3x − 4)`);
  const carre = FORMES.carre.assembler({ a: 2, b: 3 }, 'y');
  assert.deepEqual(developper(carre), { x2: 4, xy: 12, y2: 9 });
  const diff = FORMES.diff.assembler({ a: 1, b: 3, c: 1, d: 3 }, '1');
  assert.deepEqual(developper(diff), { x2: 1, 1: -9 });
  const kx = FORMES.kx.assembler({ k: 2, a: 3, b: 4 }, '1');
  assert.deepEqual(developper(kx), { x2: 6, x: 8 });
  for (const forme of Object.values(FORMES)) {
    const trousDuMotif = forme.motif.filter((j) => j.startsWith('$')).map((j) => j.slice(1));
    assert.deepEqual([...new Set(trousDuMotif)], forme.trous);
  }
});

test('un item se rejoue depuis son gabarit et ses coefficients', () => {
  const h = creerHasard(11);
  for (const g of GABARITS) {
    const item = tirerItem(g, h);
    const rejoue = construireItem(item.gabarit, item.coefficients);
    assert.deepEqual(rejoue, item, g.id);
  }
});

// ── Vérification générique : cent tirages par gabarit ───────────────────────
// Pour chaque gabarit : les erreurs connues ne coïncident jamais avec la
// réponse juste, et un développement a toujours une structure.
for (const g of GABARITS) {
  test(`${g.id} : cent tirages sains`, () => {
    const h = creerHasard(100);
    for (let i = 0; i < 100; i++) {
      const palier = 1 + (i % 3);
      const item = tirerItem(g, h, { palier });
      if (item.sens === 'developper') {
        assert.ok(Array.isArray(item.structure) && item.structure.length > 0);
        for (const e of g.erreursConnues(item)) {
          assert.ok(!egal(e.reponse, item.attendu), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      } else {
        assert.ok(FORMES[item.forme], `${g.id} : forme ${item.forme}`);
        assert.ok(egal(developper(item.attendu.facteurs), item.enonce), `${g.id} : l'attendu ne redonne pas l'énoncé`);
        for (const e of g.erreursConnues(item)) {
          const developpe = developper(FORMES[e.reponse.forme].assembler(e.reponse.coefficients, item.second));
          assert.ok(!egal(developpe, item.enonce), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      }
      assert.ok(g.correction(item).length >= 1);
    }
  });
}

// ── Niveau 1 ────────────────────────────────────────────────────────────────
test('N1_DIST_DEV : plages et réponse', () => {
  const h = creerHasard(1);
  for (let i = 0; i < 100; i++) {
    const item = tirerItem(gabaritParId('N1_DIST_DEV'), h);
    const { k, a, b } = item.coefficients;
    assert.ok(k >= -9 && k <= 9 && k !== 0 && k !== 1);
    assert.ok(a >= 1 && a <= 9);
    assert.ok(b >= -9 && b <= 9 && b !== 0);
    assert.deepEqual(item.attendu, { x: k * a, 1: k * b });
    assert.deepEqual(item.structure, ['x', '1']);
  }
});

test('N1_DIST_DEV : erreurs connues', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const erreurs = gabaritParId('N1_DIST_DEV').erreursConnues(item);
  const parCode = Object.fromEntries(erreurs.map((e) => [e.code, e.reponse]));
  assert.deepEqual(parCode.DIST_PARTIELLE, { x: 6, 1: -5 });
  assert.deepEqual(parCode.SIGNE_MANGE, { x: 6, 1: 15 });
});

test('N1_SIGNE_DEV : k négatif, b négatif dans l’énoncé', () => {
  const h = creerHasard(2);
  for (let i = 0; i < 100; i++) {
    const item = tirerItem(gabaritParId('N1_SIGNE_DEV'), h);
    const { k, a, b } = item.coefficients;
    assert.ok(k <= -1 && k >= -9);
    assert.ok(a >= 1 && a <= 9);
    assert.ok(b <= -1 && b >= -9);
    assert.ok(versHtml(item.enonce).startsWith('−'));
  }
});

// ── Niveau 2 ────────────────────────────────────────────────────────────────
test('N2_DOUBLE_DEV : plages, exclusions et réponse', () => {
  const h = creerHasard(3);
  for (let i = 0; i < 200; i++) {
    const item = tirerItem(gabaritParId('N2_DOUBLE_DEV'), h);
    const { a, b, c, d } = item.coefficients;
    for (const v of [a, b, c, d]) assert.ok(v >= -6 && v <= 6 && v !== 0);
    assert.notEqual(a * d + b * c, 0, 'termes croisés qui s’annulent : exclu');
    assert.deepEqual(item.attendu, { x2: a * c, x: a * d + b * c, 1: b * d });
    assert.deepEqual(item.structure, ['x2', 'x', '1']);
  }
});

test('N2_DOUBLE_DEV : erreurs connues', () => {
  const item = construireItem('N2_DOUBLE_DEV', { a: 2, b: 3, c: 1, d: -4 }); // 2x² − 5x − 12
  const erreurs = gabaritParId('N2_DOUBLE_DEV').erreursConnues(item);
  const codes = erreurs.map((e) => e.code);
  assert.deepEqual(codes, ['DOUBLE_PARTIELLE', 'CROISE_SIGNE', 'CROISE_SIGNE', 'CROISE_SOMME', 'CROISE_SOMME']);
  assert.deepEqual(erreurs[0].reponse, { x2: 2, 1: -12 });
  assert.deepEqual(erreurs[1].reponse, { x2: 2, x: -11, 1: -12 }); // ad − bc = −8 − 3
  assert.deepEqual(erreurs[2].reponse, { x2: 2, x: 11, 1: -12 });  // −ad + bc
  assert.deepEqual(erreurs[3].reponse, { x2: 2, x: -8, 1: -12 });  // ad seul
  assert.deepEqual(erreurs[4].reponse, { x2: 2, x: 3, 1: -12 });   // bc seul
});

// ── Niveau 3 ────────────────────────────────────────────────────────────────
test('N3 : plages, pgcd 1, attendu cohérent', () => {
  const h = creerHasard(4);
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  for (const id of ['N3_FACT_K', 'N3_FACT_X', 'N3_FACT_KX']) {
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(gabaritParId(id), h);
      const { k, a, b } = item.coefficients;
      assert.ok(a >= 1 && a <= 9);
      assert.ok(b >= -9 && b <= 9 && b !== 0);
      assert.equal(pgcd(a, Math.abs(b)), 1);
      if (id !== 'N3_FACT_X') assert.ok(k >= 2 && k <= 9);
      assert.equal(item.sens, 'factoriser');
      assert.equal(item.forme, { N3_FACT_K: 'k', N3_FACT_X: 'x', N3_FACT_KX: 'kx' }[id]);
      assert.ok(egal(developper(item.attendu.facteurs), item.enonce));
    }
  }
});

test('N3_FACT_K : énoncé et erreurs', () => {
  const item = construireItem('N3_FACT_K', { k: 3, a: 2, b: -5 }); // 6x − 15
  assert.deepEqual(item.enonce, { x: 6, 1: -15 });
  assert.deepEqual(item.attendu.coefficients, { k: 3, a: 2, b: -5 });
  const codes = gabaritParId('N3_FACT_K').erreursConnues(item).map((e) => e.code);
  assert.deepEqual(codes, ['FACT_RESTE_FAUX', 'FACT_RESTE_FAUX']);
});

test('N3_FACT_KX : erreurs dont la forme incomplète k(…)', () => {
  const item = construireItem('N3_FACT_KX', { k: 2, a: 3, b: 4 }); // 6x² + 8x
  assert.deepEqual(item.enonce, { x2: 6, x: 8 });
  const erreurs = gabaritParId('N3_FACT_KX').erreursConnues(item);
  assert.ok(erreurs.some((e) => e.code === 'FACT_INCOMPLETE' && e.reponse.forme === 'k'));
});
