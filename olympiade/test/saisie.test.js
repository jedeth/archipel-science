// test/saisie.test.js — ce que le mode calme et le défi partagent : consignes et messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem } from '../client/js/gabarits.js';
import { consignePour, messageVidePour, MESSAGE_CASE_VIDE, retourCaseVide, avecRemarqueDesUns } from '../client/js/saisie.js';
import { caseVide } from '../client/js/trous.js';

test('consignePour : par mode puis par nature, « reconnaitre » quand l’item offre « aucune »', () => {
  const dev = { ...construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 }), mode: 'trous' };
  assert.equal(consignePour(dev), 'Développe et réduis :');
  assert.equal(consignePour({ ...dev, mode: 'chasse' }), 'Développer : laquelle est juste ?');
  const reco = { ...construireItem('N5_RECO_DIFF', { a: 1, b: 3, second: '1' }), mode: 'trous' };
  assert.equal(consignePour(reco), 'Quelle identité ? Factorise, ou choisis « aucune » :');
  const nul = { ...construireItem('N6_PRODUIT_NUL', { r1: 1, r2: 2, a1: 1, a2: 1 }), mode: 'trous' };
  assert.equal(consignePour(nul), 'Résous :');
});

test('messageVidePour : un texte par mode, et par nature pour les trous', () => {
  const dev = { ...construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 }), mode: 'tuiles' };
  assert.equal(messageVidePour(dev), 'Pose au moins une tuile.');
  assert.equal(messageVidePour({ ...dev, mode: 'trous' }), 'Remplis les trous. Devant une lettre seule, écris 1. S’il n’y a pas de terme, écris 0.');
  const cano = { ...construireItem('BONUS_CANONIQUE', { b: 2, c: 1 }), mode: 'trous' };
  assert.equal(messageVidePour(cano), 'Remplis les deux trous. S’il n’y a pas de terme, écris 0.');
});

// ── Tranche 8 : les natures de la physique ──────────────────────────────────
test('consignePour et messageVidePour : isoler (avec ou sans calcul), calculer, chasse sur isoler', async () => {
  const { construireItemPhysique } = await import('../client/js/gabarits-physique.js');
  const iso = { ...construireItemPhysique('GN_ISOLER_K', { k: 5 }), mode: 'trous' };
  assert.equal(consignePour(iso), 'Choisis la forme, puis remplis :');
  assert.equal(messageVidePour(iso), 'Choisis la forme et remplis ses trous. Devant une lettre seule, écris 1.');
  assert.equal(consignePour({ ...iso, mode: 'chasse' }), 'Isoler : laquelle est juste ?');
  assert.equal(messageVidePour({ ...iso, mode: 'chasse' }), 'Choisis une proposition.');
  const avecCalcul = { ...construireItemPhysique('GH_ISOLER_T', { n: 2 }), mode: 'trous' };
  assert.equal(consignePour(avecCalcul), 'Choisis la forme, remplis, puis calcule :');
  assert.equal(messageVidePour(avecCalcul), 'Choisis la forme, remplis ses trous et écris la valeur calculée.');
  const calc = { ...construireItemPhysique('GH_CHUTE_Z', { n: 3 }), mode: 'trous' };
  assert.equal(consignePour(calc), 'Calcule :');
  assert.equal(messageVidePour(calc), 'Écris la valeur.');
});

test('consignePour et messageVidePour : affine et choisir (tranche 9)', async () => {
  const { construireItemPhysique } = await import('../client/js/gabarits-physique.js');
  const affine = { ...construireItemPhysique('GN_AFFINE_TABLEAU', { a: 2, b: 1 }), mode: 'trous' };
  assert.equal(consignePour(affine), 'Pente et ordonnée à l’origine :');
  assert.equal(messageVidePour(affine), 'Remplis la pente et l’ordonnée à l’origine (0 se tape).');
  const choix = { ...construireItemPhysique('GH_HOMOGENEITE', { cible: 's' }), mode: 'trous' };
  assert.equal(consignePour(choix), 'Choisis :');
  assert.equal(messageVidePour(choix), 'Choisis une réponse.');
});

// ── 23/12/2026 : une case vide n'est jamais une faute (PROCHAINE-TRANCHE.md partie D) ──────────
test('une case vide : le message du brief, un rappel « à compléter », et le curseur dans la première case vide', () => {
  assert.equal(MESSAGE_CASE_VIDE, "Il reste une case vide. Devant une lettre seule, écris 1. S'il n'y a pas de terme, écris 0.");
  let curseur = false;
  const retour = retourCaseVide(caseVide(() => { curseur = true; }));
  assert.deepEqual(retour, { aCompleter: true, juste: false, message: MESSAGE_CASE_VIDE });
  assert.equal(curseur, true);
});

test('après une réponse juste, « 1 × g s’écrit simplement g » (une fois par lettre) ; rien après une réponse fausse', () => {
  const saisie = { uns: () => [{ lettre: 'g', valeur: 1 }, { lettre: 'g', valeur: 1 }, { lettre: 'x', valeur: -1 }] };
  assert.equal(avecRemarqueDesUns({ juste: true }, saisie).remarque, '1 × g s’écrit simplement g. −1 × x s’écrit simplement −x.');
  assert.equal(avecRemarqueDesUns({ juste: true, remarque: 'Déjà une remarque.' }, saisie).remarque, 'Déjà une remarque. 1 × g s’écrit simplement g. −1 × x s’écrit simplement −x.');
  assert.deepEqual(avecRemarqueDesUns({ juste: false, code: 'X' }, saisie), { juste: false, code: 'X' });
  assert.deepEqual(avecRemarqueDesUns({ juste: true }, { uns: () => [] }), { juste: true });
  assert.deepEqual(avecRemarqueDesUns({ juste: true }, {}), { juste: true });
});
