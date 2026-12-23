// Les essais du réglage « chapitre du moment » (23 décembre 2026, l'entraînement de 4e, lot 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAPITRES_DU_MOMENT, ETATS_DES_CHAPITRES, EN_CE_MOMENT, VU_EN_CLASSE,
  chapitresDeLaClasse, lireLesChapitres, chapitreEnCeMoment, chapitresVus,
} from './chapitres-du-moment.js';

test('les cinq chapitres de 4e et les quatre de 2nde (23/12/2026 : les fonctions affines ensuite), leurs clés posées une fois pour toutes', () => {
  assert.deepEqual(CHAPITRES_DU_MOMENT.map((c) => c.cle), ['4e-puissances', '4e-litteral', '4e-equations', '4e-proportions', '4e-triangles', '2nde-litteral', '2nde-vecteurs', '2nde-physique', '2nde-fonctions']);
  assert.deepEqual(chapitresDeLaClasse('4e').length, 5);
  assert.deepEqual(chapitresDeLaClasse('2nde').map((c) => c.nom), ['le calcul littéral', 'les vecteurs', 'la physique', 'les fonctions affines']);
  assert.deepEqual(chapitresDeLaClasse('3e'), []);
  assert.deepEqual(ETATS_DES_CHAPITRES.map((e) => e.libelle), ['pas encore', 'en ce moment', 'vu en classe']);
});

test('lire un réglage : les clés et les états inconnus sont ignorés, un seul « en ce moment »', () => {
  assert.deepEqual(lireLesChapitres({ '4e-puissances': EN_CE_MOMENT, '4e-triangles': VU_EN_CLASSE }), { '4e-puissances': 'en-ce-moment', '4e-triangles': 'vu' });
  assert.deepEqual(lireLesChapitres({ '4e-puissances': 'bientot', 'inconnu': 'vu', '4e-litteral': '' }), {});
  assert.deepEqual(lireLesChapitres({ '4e-triangles': EN_CE_MOMENT, '4e-puissances': EN_CE_MOMENT }), { '4e-puissances': 'en-ce-moment' });
  for (const abime of [null, undefined, 'vu', 3, [], ['4e-puissances']]) assert.deepEqual(lireLesChapitres(abime), {});
  // Une clé héritée (toString…) n'est pas un chapitre.
  assert.deepEqual(lireLesChapitres(Object.create({ '4e-puissances': EN_CE_MOMENT })), {});
});

test('le chapitre du moment et les chapitres vus', () => {
  const r = { '4e-triangles': 'vu', '4e-puissances': 'en-ce-moment', '4e-litteral': 'vu' };
  assert.equal(chapitreEnCeMoment(r), '4e-puissances');
  assert.deepEqual(chapitresVus(r), ['4e-litteral', '4e-triangles']);
  assert.equal(chapitreEnCeMoment({ '4e-triangles': 'vu' }), null);
  assert.equal(chapitreEnCeMoment(null), null);
});
