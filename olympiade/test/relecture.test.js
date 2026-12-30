// test/relecture.test.js — le droit de relecture (30/12/2026).
//
// Demande de Jérôme : le compte avec lequel il relit dispose d'un droit particulier, qui ouvre
// la zone de commentaire liée à l'item affiché. Ce droit est un AXE DIFFÉRENT de celui des
// familles : il ne dit pas qui voit qui, il dit qui prend part à la boucle de relecture. D'où un
// module pur à part, et non une fonction de plus dans familles.js.
//
// Deux points qui le distinguent du super admin :
//   – un ÉLÈVE peut le porter, parce que la relecture se fait en jouant. C'est le cas de « test » ;
//   – il n'ouvre AUCUNE vue sur un autre compte et ne donne aucun pouvoir de parent.
//
// Pur, sans dépendance : les essais n'ont rien à préparer.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estRelecteur, changerRelecteur } from '../outils/relecture.js';

// Les comptes tels que comptes.json les porte : un élève qui relit, un parent qui lit la liste
// dans sa page, et des comptes ordinaires.
const COMPTES = [
  { identifiant: 'jerome', role: 'parent', famille: 'molina', superAdmin: true, relecteur: true },
  { identifiant: 'test', role: 'eleve', relecteur: true },
  { identifiant: 'come', role: 'eleve', classe: '2nde', famille: 'molina' },
  { identifiant: 'rodolphe', role: 'parent', famille: 'rodolphe' },
];

test('estRelecteur : vrai pour le seul « relecteur: true »', () => {
  assert.equal(estRelecteur({ relecteur: true }), true);
  // Une valeur approchante dans un fichier édité à la main n'ouvre pas le mode.
  assert.equal(estRelecteur({ relecteur: 'oui' }), false, 'une chaîne ne donne pas le droit');
  assert.equal(estRelecteur({ relecteur: 1 }), false);
  assert.equal(estRelecteur({ relecteur: 'true' }), false);
  assert.equal(estRelecteur({}), false);
  assert.equal(estRelecteur(null), false);
  assert.equal(estRelecteur(undefined), false);
});

test('estRelecteur : le droit ne se déduit jamais du rôle', () => {
  // Ni un parent, ni un super admin ne l'a d'office : seule la commande, nommant le compte, le pose.
  assert.equal(estRelecteur({ identifiant: 'rodolphe', role: 'parent' }), false);
  assert.equal(estRelecteur({ identifiant: 'chef', role: 'parent', superAdmin: true }), false);
  assert.equal(estRelecteur(COMPTES.find((c) => c.identifiant === 'come')), false);
});

test('changerRelecteur : un élève peut porter le droit', () => {
  // La relecture se fait en jouant, et c'est « test », un élève, qui relit.
  const apres = changerRelecteur([{ identifiant: 'test', role: 'eleve' }], 'test', true);
  assert.equal(estRelecteur(apres[0]), true);
});

test('changerRelecteur : un parent aussi', () => {
  // Jérôme le porte pour lire la liste des fils ouverts dans sa page : le droit veut dire
  // « prend part à la boucle de relecture », et ce qu'il ouvre dépend de l'écran.
  const apres = changerRelecteur(COMPTES, 'rodolphe', true);
  assert.equal(estRelecteur(apres.find((c) => c.identifiant === 'rodolphe')), true);
});

test('changerRelecteur : retirer enlève la clé, il ne pose pas « false »', () => {
  // Une seule façon d'écrire « ce compte est ordinaire », comme changerSuperAdmin.
  const apres = changerRelecteur(COMPTES, 'test', false);
  const test = apres.find((c) => c.identifiant === 'test');
  assert.equal('relecteur' in test, false);
  assert.equal(estRelecteur(test), false);
});

test('changerRelecteur : la liste reçue ne bouge pas', () => {
  const avant = JSON.stringify(COMPTES);
  changerRelecteur(COMPTES, 'come', true);
  assert.equal(JSON.stringify(COMPTES), avant, 'la liste d’origine est intacte');
});

test('changerRelecteur : les autres comptes ne sont pas touchés', () => {
  const apres = changerRelecteur(COMPTES, 'come', true);
  assert.deepEqual(apres.filter((c) => c.identifiant !== 'come'), COMPTES.filter((c) => c.identifiant !== 'come'));
  assert.equal(apres.length, COMPTES.length);
});

test('changerRelecteur : un compte inconnu lève', () => {
  assert.throws(() => changerRelecteur(COMPTES, 'personne', true), /personne/);
});

test('changerRelecteur : le droit n’ouvre aucune vue sur un autre compte', () => {
  // Poser le droit ne touche ni la famille ni le super admin : les deux axes restent séparés.
  const apres = changerRelecteur(COMPTES, 'come', true);
  const come = apres.find((c) => c.identifiant === 'come');
  assert.equal(come.famille, 'molina');
  assert.equal(come.superAdmin, undefined);
  assert.equal(come.role, 'eleve');
});
