// commun/note-de-visite.test.js — la note que la page du parent laisse au jeu (30/12/2026).
//
// LA COUTURE QUE CECI RÉSOUT. Le bouton de l'avis emmène dans le jeu, au premier arrêt de la visite
// des nouveautés. Mais cette visite est FABRIQUÉE à partir du repère, et le jeu ne connaît pas le
// repère : il importe commun/ au build, il n'appelle aucune route du parent, et il ne le pourra
// jamais pour un compte élève comme `test`.
//
// Le chemin est celui qui existe déjà : la page du parent dépose une note dans le navigateur, le
// jeu la lit et L'EFFACE EN LA PRENANT. C'est le mécanisme de « jeu-physique:hote:v1 ».
//
// ELLE NE CONTIENT QUE DES CLÉS DE NOUVEAUTÉS — aucune donnée d'enfant, rien du repère lui-même.
// C'est un anti-but de la conception, et le dernier essai de ce fichier le garde.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLE_DE_LA_NOTE_DE_VISITE, poserLaNote, prendreLaNote } from './note-de-visite.js';

/** Un carnet de navigateur pour de faux. `casse` : il refuse tout, comme en navigation privée. */
function carnet({ casse = false } = {}) {
  const sac = new Map();
  return {
    getItem: (cle) => { if (casse) throw new Error('refusé'); return sac.get(cle) ?? null; },
    setItem: (cle, valeur) => { if (casse) throw new Error('refusé'); sac.set(cle, String(valeur)); },
    removeItem: (cle) => { if (casse) throw new Error('refusé'); sac.delete(cle); },
    taille: () => sac.size,
  };
}

test('la note se pose, puis se prend UNE SEULE FOIS', () => {
  const sac = carnet();
  poserLaNote(sac, ['commenter-en-jouant', 'battement-de-la-relecture']);
  assert.deepEqual(prendreLaNote(sac), ['commenter-en-jouant', 'battement-de-la-relecture']);
  // Prise, elle n'existe plus : un rechargement ne relance pas la visite.
  assert.equal(prendreLaNote(sac), null);
  assert.equal(sac.taille(), 0, 'le carnet est rendu propre');
});

test('sans note, rien : le lien ouvre simplement le jeu', () => {
  // Un signet, un rechargement, la copie hors ligne : aucune visite ne se lance.
  assert.equal(prendreLaNote(carnet()), null);
});

test('une note abîmée vaut une absence de note, et elle est effacée', () => {
  for (const abime of ['', 'pas du json', '{}', '[]', '["bonne", 12]', 'null', '"une chaîne"']) {
    const sac = carnet();
    sac.setItem(CLE_DE_LA_NOTE_DE_VISITE, abime);
    assert.equal(prendreLaNote(sac), null, abime);
    assert.equal(sac.taille(), 0, `effacée : ${abime}`);
  }
});

test('un carnet qui refuse tout ne fait pas tomber le jeu', () => {
  // En navigation privée, localStorage lève à la moindre écriture. Le jeu s'en passe.
  const sac = carnet({ casse: true });
  assert.doesNotThrow(() => poserLaNote(sac, ['a']));
  assert.equal(prendreLaNote(sac), null);
  assert.equal(prendreLaNote(null), null);
});

test('la note ne porte QUE des clés : tout le reste est refusé à la pose', () => {
  // L'anti-but : « aucune visite, aucune note de visite, n'expose une donnée d'enfant ». La note
  // est donc une liste de chaînes, et rien d'autre ne peut y entrer.
  const sac = carnet();
  for (const interdit of [null, 'une chaîne', { eleve: 'come' }, [{ eleve: 'come' }], ['bonne', { eleve: 'come' }], [12]]) {
    sac.removeItem(CLE_DE_LA_NOTE_DE_VISITE);
    poserLaNote(sac, interdit);
    assert.equal(sac.taille(), 0, `rien n'est posé pour ${JSON.stringify(interdit)}`);
  }
});

test('une liste vide ne pose pas de note : il n’y aurait rien à visiter', () => {
  const sac = carnet();
  poserLaNote(sac, []);
  assert.equal(sac.taille(), 0);
});
