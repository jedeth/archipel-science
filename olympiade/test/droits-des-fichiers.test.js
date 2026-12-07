// Les données des enfants (comptes, secret du parent, progressions, journaux)
// ne doivent être lisibles que par le serveur : fichiers en 600, dossiers en 700.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { creerApplication, ecrireAtomique } from '../serveur.js';

const droits = (chemin) => fs.statSync(chemin).mode & 0o777;

test('ecrireAtomique écrit un fichier lisible par son seul propriétaire', () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'droits-'));
  const chemin = path.join(dossier, 'comptes.json');
  ecrireAtomique(chemin, '{}');
  assert.equal(droits(chemin), 0o600);
  // Réécrit par-dessus un fichier trop ouvert, il le referme.
  fs.chmodSync(chemin, 0o644);
  ecrireAtomique(chemin, '{"a":1}');
  assert.equal(droits(chemin), 0o600);
});

test('les dossiers de données créés au démarrage sont fermés aux autres', () => {
  const dossierData = fs.mkdtempSync(path.join(os.tmpdir(), 'droits-'));
  fs.writeFileSync(path.join(dossierData, 'comptes.json'), '{"comptes":[]}');
  creerApplication({ dossierData, secret: 'x'.repeat(32) });
  for (const nom of ['progression', 'devoirs', 'journal']) {
    assert.equal(droits(path.join(dossierData, nom)), 0o700, nom);
  }
});
