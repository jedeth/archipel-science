// test/defis.test.js — les défis rangés dans une progression (23/12/2026 : sortis de defi.js, parti avec la page
// des exercices ; la page du parent montre encore leurs records).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerProgression } from '../client/js/adaptatif.js';
import { defisDe } from '../client/js/defis.js';

test('defisDe : champ absent → vide ; champ abîmé → réparé, record recalculé depuis les parties (Review Focus 5)', () => {
  const p = creerProgression();
  assert.deepEqual(defisDe(p), { records: {}, parties: [] });
  assert.deepEqual(p.defis, { records: {}, parties: [] }, 'posé sur la progression');
  const abime = { ...creerProgression(), defis: { records: '12', parties: [null, 'x', { niveau: 4, justes: 7, items: 9, duree: 1000, date: 'd' }, { niveau: 4, justes: 'dix' }] } };
  const repare = defisDe(abime);
  assert.deepEqual(repare.parties, [{ niveau: 4, justes: 7, items: 9, duree: 1000, date: 'd' }]);
  assert.deepEqual(repare.records, { 4: { justes: 7, date: 'd' } });
  const recordsFaux = { ...creerProgression(), defis: { records: { 4: { justes: 'x' }, 5: { justes: 3, date: 'd' } }, parties: [] } };
  assert.deepEqual(defisDe(recordsFaux).records, { 5: { justes: 3, date: 'd' } });
});
