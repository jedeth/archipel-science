// test/compte.test.js — les fonctions pures du script de comptes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { ajouterCompte, changerMotDePasse } from '../outils/compte.js';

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
