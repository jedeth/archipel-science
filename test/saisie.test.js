// test/saisie.test.js — ce que le mode calme et le défi partagent : consignes et messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem } from '../client/js/gabarits.js';
import { consignePour, messageVidePour } from '../client/js/saisie.js';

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
  assert.equal(messageVidePour({ ...dev, mode: 'trous' }), 'Remplis au moins un trou.');
  const cano = { ...construireItem('BONUS_CANONIQUE', { b: 2, c: 1 }), mode: 'trous' };
  assert.equal(messageVidePour(cano), 'Remplis au moins le premier trou.');
});
