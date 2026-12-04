// test/graphe.test.js — le registre des gestes et sa lecture.
//
// Ce que ce test protège : le registre (client/donnees/gestes.js) est une
// DONNÉE écrite à la main, et une donnée fausse ne plante pas à l'écriture.
// verifierRegistre() doit donc rougir ici, dans npm test, avant qu'un élève ne
// voie un geste sans gabarit ou un prérequis qui tourne en rond.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GABARITS, LIBELLES_COMPETENCES, LIBELLES_ERREURS } from '../client/js/gabarits.js';
import { GABARITS_PHYSIQUE } from '../client/js/gabarits-physique.js';
import { GABARITS_GEOMETRIE } from '../client/js/gabarits-geometrie.js';
import {
  GESTES, CODES_GESTES, gesteParCode, gestesDuModele, modelesDuGeste, prerequisDe,
  gabaritsDuGeste, TOUS_GABARITS, gabaritParId, competencesDuGabarit, verifierRegistre,
} from '../client/js/graphe.js';

test('le registre est cohérent : verifierRegistre ne trouve rien', () => {
  assert.deepEqual(verifierRegistre(), []);
});

test('les onze compétences d’algèbre sont des gestes, avec le même code et le même libellé', () => {
  for (const [code, libelle] of Object.entries(LIBELLES_COMPETENCES)) {
    const geste = gesteParCode(code);
    assert.equal(geste.nom, libelle, code);
    assert.equal(geste.famille, 'algebre', code);
  }
});

test('le catalogue compte vingt gestes : onze d’algèbre, cinq de physique, quatre de géométrie', () => {
  assert.equal(CODES_GESTES.length, 20);
  assert.deepEqual(CODES_GESTES.filter((c) => GESTES[c].famille === 'geometrie'), ['G_CARRES', 'G_PYTHA_HYPOTENUSE', 'G_PYTHA_COTE', 'G_PYTHA_RECIPROQUE']);
  assert.deepEqual(CODES_GESTES.filter((c) => GESTES[c].famille === 'physique'), ['G_PROD_QUOT', 'G_CARRE', 'G_ISOLER_CARRE', 'G_AFFINE', 'G_UNITES']);
  // L'ordre du fichier est celui de l'affichage : l'algèbre d'abord, dans l'ordre des niveaux.
  assert.deepEqual(CODES_GESTES.slice(0, 11), Object.keys(LIBELLES_COMPETENCES));
});

test('les gabarits nus d’un geste d’algèbre sont exactement les gabarits qui le citent', () => {
  for (const code of Object.keys(LIBELLES_COMPETENCES)) {
    const attendus = GABARITS.filter((g) => g.competences.includes(code)).map((g) => g.id);
    assert.deepEqual(gesteParCode(code).gabarits_nus, attendus, code);
    assert.deepEqual(gabaritsDuGeste(code).nus.map((g) => g.id), attendus, code);
    assert.deepEqual(gabaritsDuGeste(code).habilles, [], code);
  }
});

test('les codes d’erreur des gestes d’algèbre sont ceux du parent (LIBELLES_ERREURS)', () => {
  for (const code of Object.keys(LIBELLES_COMPETENCES)) {
    for (const [erreur, libelle] of Object.entries(gesteParCode(code).erreurs)) {
      assert.equal(libelle, LIBELLES_ERREURS[erreur], `${code} / ${erreur}`);
    }
  }
});

test('gestesDuModele : la chute libre réclame ses cinq gestes et le produit nul', () => {
  assert.deepEqual(gestesDuModele('chute_libre'), ['PRODUIT_NUL', 'G_PROD_QUOT', 'G_CARRE', 'G_ISOLER_CARRE', 'G_AFFINE', 'G_UNITES']);
  assert.deepEqual(gestesDuModele('inconnu'), []);
  assert.deepEqual(modelesDuGeste('PRODUIT_NUL'), ['chute_libre']);
  assert.deepEqual(modelesDuGeste('DIST'), []);
});

test('prerequisDe : transitif, sans doublon, sans le geste lui-même', () => {
  assert.deepEqual(prerequisDe('G_ISOLER_CARRE'), ['G_PROD_QUOT', 'G_CARRE']);
  assert.deepEqual(prerequisDe('G_AFFINE'), ['G_PROD_QUOT']);
  assert.deepEqual(prerequisDe('DIST'), []);
  // Un registre artificiel à deux étages : C demande B qui demande A.
  const registre = { A: { prerequis: [] }, B: { prerequis: ['A'] }, C: { prerequis: ['B', 'A'] } };
  assert.deepEqual(prerequisDe('C', registre), ['B', 'A']);
});

test('un cycle de prérequis est signalé, pas parcouru sans fin', () => {
  const registre = {
    A: { nom: 'a', famille: 'physique', prerequis: ['B'], modeles: [], gabarits_nus: [], gabarits_habilles: [], erreurs: {} },
    B: { nom: 'b', famille: 'physique', prerequis: ['A'], modeles: [], gabarits_nus: [], gabarits_habilles: [], erreurs: {} },
  };
  assert.deepEqual(prerequisDe('A', registre), ['B']); // s'arrête : A n'est pas son propre prérequis
  assert.ok(verifierRegistre(registre).some((m) => /cycle/i.test(m)));
});

test('verifierRegistre nomme chaque incohérence', () => {
  const sain = (sup) => ({ nom: 'x', famille: 'physique', prerequis: [], modeles: [], gabarits_nus: [], gabarits_habilles: [], erreurs: {}, ...sup });
  assert.ok(verifierRegistre({ A: sain({ prerequis: ['Z'] }) }).some((m) => /prérequis/.test(m) && /Z/.test(m)));
  assert.ok(verifierRegistre({ A: sain({ famille: 'algébre' }) }).some((m) => /famille/.test(m)));
  assert.ok(verifierRegistre({ A: sain({ gabarits_nus: ['N0_FANTOME'] }) }).some((m) => /gabarit/.test(m) && /N0_FANTOME/.test(m)));
  assert.ok(verifierRegistre({ DIST: sain({ nom: 'pas le bon', famille: 'algebre', gabarits_nus: ['N1_DIST_DEV', 'N1_SIGNE_DEV'] }) }).some((m) => /libellé/.test(m)));
  // Un gabarit qui cite une compétence absente du registre : le registre d'essai ne contient pas SIGNE.
  assert.ok(verifierRegistre({ DIST: sain({ nom: LIBELLES_COMPETENCES.DIST, famille: 'algebre', gabarits_nus: ['N1_DIST_DEV', 'N1_SIGNE_DEV'] }) }).some((m) => /SIGNE/.test(m)));
});

test('gabaritParId réunit les familles et lève sur un inconnu', () => {
  assert.equal(TOUS_GABARITS.length, GABARITS.length + GABARITS_PHYSIQUE.length + GABARITS_GEOMETRIE.length); // depuis la tranche 12, trois familles
  assert.equal(gabaritParId('N1_DIST_DEV').id, 'N1_DIST_DEV');
  assert.throws(() => gabaritParId('N0_FANTOME'), /inconnu/i);
  assert.deepEqual(competencesDuGabarit('N1_DIST_DEV'), ['DIST', 'SIGNE']);
  assert.deepEqual(competencesDuGabarit('N0_FANTOME'), []);
});
