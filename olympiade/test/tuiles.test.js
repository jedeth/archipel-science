// test/tuiles.test.js — le matériel des tuiles : justes, distracteurs, règles de pose.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS, construireItem, tirerItem } from '../client/js/gabarits.js';
import { egal, developper, ajouter } from '../client/js/moteur.js';
import { preparerTuiles, peutPoser, reponseDesTuiles, cleTuile } from '../client/js/tuiles.js';

const justes = (t) => t.filter((x) => x.juste);
const faux = (t) => t.filter((x) => !x.juste);

test('développement : une tuile juste par terme, les opposés en distracteurs', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 }); // 6x − 15
  const { tuiles } = preparerTuiles(item, creerHasard(1));
  assert.deepEqual(justes(tuiles).map((t) => t.cle).sort(), ['1:-15', 'x:6']);
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes('1:15') && cles.includes('x:-6'), cles.join());
  assert.equal(new Set(tuiles.map((t) => t.cle)).size, tuiles.length, 'pas de doublon');
});

test('x² − 9 : aucune tuile juste en x, mais 6x et −6x en distracteurs (Review Focus 1)', () => {
  const item = construireItem('N4_DIFF_DEV', { a: 1, b: 3, second: '1' });
  const { tuiles } = preparerTuiles(item, creerHasard(2));
  assert.ok(justes(tuiles).every((t) => t.monome !== 'x'));
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes('x:6') && cles.includes('x:-6'), cles.join());
  assert.deepEqual(reponseDesTuiles(justes(tuiles), 'developper'), { x2: 1, 1: -9 });
});

test('factorisation : un carré est une seule tuile, les signes opposés en distracteurs', () => {
  const item = construireItem('N4_CARRE_PLUS_FACT', { a: 1, b: 3, second: '1' }); // (x + 3)²
  const { tuiles } = preparerTuiles(item, creerHasard(3));
  assert.equal(justes(tuiles).length, 1);
  assert.equal(justes(tuiles)[0].cle, cleTuile({ base: { x: 1, 1: 3 }, exposant: 2 }));
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes(cleTuile({ base: { x: 1, 1: -3 }, exposant: 2 })), cles.join());
  assert.ok(faux(tuiles).length >= 2);
});

test('factorisation kx(…) : trois tuiles justes, k − 1 et le signe opposé en distracteurs', () => {
  const item = construireItem('N3_FACT_KX', { k: 3, a: 2, b: -5 }); // 6x² − 15x = 3x(2x − 5)
  const { tuiles } = preparerTuiles(item, creerHasard(4));
  assert.deepEqual(justes(tuiles).map((t) => t.cle).sort(), [
    cleTuile({ base: 3, exposant: 1 }), cleTuile({ base: { x: 1 }, exposant: 1 }), cleTuile({ base: { x: 2, 1: -5 }, exposant: 1 }),
  ].sort());
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes(cleTuile({ base: 2, exposant: 1 })), 'k − 1');
  assert.ok(cles.includes(cleTuile({ base: { x: 2, 1: 5 }, exposant: 1 })), 'signe opposé');
});

test('peutPoser refuse un produit de degré > 2 (Review Focus 2)', () => {
  const carre = { valeur: { base: { x: 1, 1: 3 }, exposant: 2 } };
  const lineaire = { valeur: { base: { x: 1, 1: -3 }, exposant: 1 } };
  const entier = { valeur: { base: 2, exposant: 1 } };
  assert.equal(peutPoser([carre], lineaire, 'factoriser'), false);
  assert.equal(peutPoser([lineaire], lineaire, 'factoriser'), true);
  assert.equal(peutPoser([lineaire, lineaire], entier, 'factoriser'), true);
  assert.equal(peutPoser([lineaire, lineaire], lineaire, 'factoriser'), false);
  assert.equal(peutPoser([], carre, 'factoriser'), true);
  assert.equal(peutPoser([{ valeur: { x: 1 } }], { valeur: { x: -1 } }, 'developper'), true);
});

test('reponseDesTuiles : null si rien, somme ou liste sinon', () => {
  assert.equal(reponseDesTuiles([], 'developper'), null);
  assert.equal(reponseDesTuiles([], 'factoriser'), null);
  assert.deepEqual(reponseDesTuiles([{ valeur: { x2: 1 } }, { valeur: { 1: -9 } }], 'developper'), { x2: 1, 1: -9 });
  const f = { base: 2, exposant: 1 };
  assert.deepEqual(reponseDesTuiles([{ valeur: f }], 'factoriser'), [f]);
});

test('le plafond de distracteurs est respecté', () => {
  const item = construireItem('N2_DOUBLE_DEV', { a: 2, b: 3, c: 4, d: 5 });
  const { tuiles } = preparerTuiles(item, creerHasard(5), { maxDistracteurs: 2 });
  assert.equal(faux(tuiles).length, 2);
});

// ── Générique : cent tirages par gabarit ────────────────────────────────────
for (const g of GABARITS.filter((x) => (x.modes ?? ['tuiles']).includes('tuiles'))) {
  test(`${g.id} : cent jeux de tuiles sains`, () => {
    const h = creerHasard(300);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      const { tuiles } = preparerTuiles(item, h);
      assert.equal(new Set(tuiles.map((t) => t.cle)).size, tuiles.length, `${g.id} : doublon`);
      assert.ok(faux(tuiles).length >= 2 && faux(tuiles).length <= 4, `${g.id} : ${faux(tuiles).length} distracteurs`);
      assert.ok(tuiles.every((t) => typeof t.html === 'string' && t.html.length > 0));
      const bonnes = justes(tuiles);
      if (item.sens === 'developper') {
        assert.ok(egal(reponseDesTuiles(bonnes, 'developper'), item.attendu), `${g.id} : la somme des justes`);
      } else {
        // Les justes se posent l'une après l'autre sans dépasser le degré 2, et leur produit redonne l'énoncé.
        const posees = [];
        for (const t of bonnes) { assert.ok(peutPoser(posees, t, 'factoriser')); posees.push(t); }
        assert.ok(egal(developper(reponseDesTuiles(bonnes, 'factoriser')), item.enonce), `${g.id} : le produit des justes`);
      }
    }
  });
}

test('les tuiles refusent franchement une nature qu’elles ne savent pas poser', () => {
  const item = { sens: 'resoudre', attendu: { solutions: [1, 2] }, gabarit: 'X', competences: [] };
  assert.throws(() => preparerTuiles(item, creerHasard(1)), /tuiles/);
  const piege = { sens: 'factoriser', attendu: { forme: 'aucune', coefficients: {} }, gabarit: 'X', competences: [] };
  assert.throws(() => preparerTuiles(piege, creerHasard(1)), /tuiles/);
});

test('une identité du niveau 5 (voisine « aucune ») reste posable en tuiles, sans tuile vide', () => {
  const item = { ...construireItem('N4_CARRE_PLUS_FACT', { a: 1, b: 3, second: '1' }), formes: ['carre', 'diff', 'aucune'] };
  const { tuiles } = preparerTuiles(item, creerHasard(3));
  assert.ok(tuiles.every((t) => t.valeur && t.html.length > 0));
});
