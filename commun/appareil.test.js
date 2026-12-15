// L'appareil : à qui il est rattaché, et la classe retenue de chaque compte (route A, tranche H3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLE_DU_PROPRIETAIRE, proprietaireDeLAppareil, cleDeLaClasse, retenirLaClasse, classeRetenue } from './appareil.js';

function fauxCarnet(depart = {}) {
  const donnees = { ...depart };
  return { donnees, getItem: (c) => (c in donnees ? donnees[c] : null), setItem: (c, v) => { donnees[c] = String(v); }, removeItem: (c) => { delete donnees[c]; } };
}
const carnetQuiRefuse = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('QuotaExceededError'); } };

test('le propriétaire : la clé du jeu, un identifiant bien formé, ou null', () => {
  assert.equal(CLE_DU_PROPRIETAIRE, 'jeu-physique:joueur:v1');
  assert.equal(proprietaireDeLAppareil(fauxCarnet({ [CLE_DU_PROPRIETAIRE]: 'come' })), 'come');
  assert.equal(proprietaireDeLAppareil(fauxCarnet()), null);
  for (const abime of ['', 'Côme', 'come saul', 'x'.repeat(33), '../parent']) {
    assert.equal(proprietaireDeLAppareil(fauxCarnet({ [CLE_DU_PROPRIETAIRE]: abime })), null, abime);
  }
  assert.equal(proprietaireDeLAppareil(carnetQuiRefuse), null);
  assert.equal(proprietaireDeLAppareil(null), null);
});

test('la classe retenue : écrite en ligne, relue hors ligne, compte par compte', () => {
  const carnet = fauxCarnet();
  assert.equal(cleDeLaClasse('come'), 'algebre.classe.come');
  assert.equal(classeRetenue(carnet, 'come'), null);
  retenirLaClasse(carnet, 'come', '2nde');
  retenirLaClasse(carnet, 'saul', '4e');
  assert.equal(classeRetenue(carnet, 'come'), '2nde');
  assert.equal(classeRetenue(carnet, 'saul'), '4e');
});

test('la classe retenue : un compte sans classe l’efface ; un compte ou une classe abîmés ne s’écrivent pas', () => {
  const carnet = fauxCarnet({ 'algebre.classe.come': '2nde' });
  retenirLaClasse(carnet, 'come', null);
  assert.equal(classeRetenue(carnet, 'come'), null);
  retenirLaClasse(carnet, null, '2nde');
  retenirLaClasse(carnet, 'come', 42);
  retenirLaClasse(carnet, 'come', 'x'.repeat(13));
  assert.deepEqual(carnet.donnees, {});
  assert.equal(classeRetenue(carnet, null), null);
  assert.equal(classeRetenue(fauxCarnet({ 'algebre.classe.come': 'x'.repeat(13) }), 'come'), null);
});

test('un carnet qui refuse : rien ne casse', () => {
  assert.doesNotThrow(() => retenirLaClasse(carnetQuiRefuse, 'come', '2nde'));
  assert.equal(classeRetenue(carnetQuiRefuse, 'come'), null);
  assert.doesNotThrow(() => retenirLaClasse(null, 'come', '2nde'));
});
