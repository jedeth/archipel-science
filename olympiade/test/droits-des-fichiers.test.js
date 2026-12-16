// Les données des enfants (comptes, secret du parent, progressions, journaux)
// ne doivent être lisibles que par le serveur : fichiers en 600, dossiers en 700.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { creerApplication, ecrireAtomique } from '../serveur.js';

const droits = (chemin) => fs.statSync(chemin).mode & 0o777;

// Windows n'a pas les droits 600 et 700 de Linux : Node y lit toujours 666. Ces deux essais
// ne disent donc rien sur le PC ; ils tournent sur GitHub et sur le serveur, où vivent les
// données des enfants. (16/12/2026, le travail sur le PC)
const SAUTER = process.platform === 'win32' ? 'les droits 600 et 700 n’existent pas sous Windows' : false;

test('ecrireAtomique écrit un fichier lisible par son seul propriétaire', { skip: SAUTER }, () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'droits-'));
  const chemin = path.join(dossier, 'comptes.json');
  ecrireAtomique(chemin, '{}');
  assert.equal(droits(chemin), 0o600);
  // Réécrit par-dessus un fichier trop ouvert, il le referme.
  fs.chmodSync(chemin, 0o644);
  ecrireAtomique(chemin, '{"a":1}');
  assert.equal(droits(chemin), 0o600);
});

test('les dossiers de données créés au démarrage sont fermés aux autres', { skip: SAUTER }, () => {
  const dossierData = fs.mkdtempSync(path.join(os.tmpdir(), 'droits-'));
  fs.writeFileSync(path.join(dossierData, 'comptes.json'), '{"comptes":[]}');
  creerApplication({ dossierData, secret: 'x'.repeat(32) });
  for (const nom of ['progression', 'devoirs', 'journal']) {
    assert.equal(droits(path.join(dossierData, nom)), 0o700, nom);
  }
});
