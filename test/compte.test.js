// test/compte.test.js — les fonctions pures du script de comptes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { PassThrough } from 'node:stream';
import { ajouterCompte, changerMotDePasse, demanderSansEcho, cheminComptes } from '../outils/compte.js';

test('ajouterCompte hache le mot de passe et refuse les doublons et les identifiants invalides', () => {
  const comptes = ajouterCompte([], 'eleve', 'eleve', 'secret123');
  assert.equal(comptes.length, 1);
  assert.equal(comptes[0].identifiant, 'eleve');
  assert.equal(comptes[0].role, 'eleve');
  assert.ok(bcrypt.compareSync('secret123', comptes[0].hachage));
  assert.throws(() => ajouterCompte(comptes, 'eleve', 'parent', 'x'), /existe/);
  assert.throws(() => ajouterCompte(comptes, 'Élève!', 'eleve', 'secret123'), /identifiant/i);
  assert.throws(() => ajouterCompte(comptes, 'prof', 'admin', 'secret123'), /rôle/i);
  assert.throws(() => ajouterCompte(comptes, 'prof', 'parent', 'court'), /8/);
});

test('changerMotDePasse', () => {
  let comptes = ajouterCompte([], 'eleve', 'eleve', 'secret123');
  comptes = changerMotDePasse(comptes, 'eleve', 'nouveau123');
  assert.ok(bcrypt.compareSync('nouveau123', comptes[0].hachage));
  assert.throws(() => changerMotDePasse(comptes, 'inconnu', 'nouveau123'), /inconnu/);
});

test('demanderSansEcho lit deux lignes arrivées par un tube en un seul paquet', async () => {
  // Quand on fait « printf "abc\nabc\n" | node outils/compte.js creer … »,
  // les deux lignes arrivent d'un seul bloc : chaque appel doit en prendre une.
  const entree = new PassThrough();
  const sortie = new PassThrough();
  entree.end('abc\nabc\n');
  const premiere = await demanderSansEcho('Mot de passe : ', entree, sortie);
  const seconde = await demanderSansEcho('Encore : ', entree, sortie);
  assert.equal(premiere, 'abc');
  assert.equal(seconde, 'abc');
});

test('cheminComptes : data/ du dépôt par défaut, le dossier de DATA sinon (pour ne pas toucher les vrais comptes)', () => {
  assert.ok(cheminComptes({}).endsWith('/data/comptes.json'));
  assert.equal(cheminComptes({ DATA: '/tmp/essai' }), '/tmp/essai/comptes.json');
  assert.equal(cheminComptes({ DATA: '' }).endsWith('/data/comptes.json'), true, 'une variable vide ne compte pas');
});
