// test/journal-du-jeu-parent.test.js — le journal du jeu de sciences, lu par la page du parent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAITS_MONTRES, phraseDuFait, resumeDuJournal } from '../client/js/journal-du-jeu.js';

/** Un fait rangé par le serveur ; `minute` le place dans l'heure, `avec` change des champs. */
function fait(id, minute, avec = {}) {
  const mm = String(minute).padStart(2, '0');
  return { id, quand: `2026-12-05T16:${mm}:00.000Z`, qui: 'lelio', appareil: 'pc', fait: 'etape-traversee', sur: 'parts1', recu: `2026-12-05T17:${mm}:30.000Z`, ...avec };
}

test('phraseDuFait : une phrase par sorte de fait, et la sorte telle quelle si elle est inconnue', () => {
  assert.equal(phraseDuFait(fait('a', 1)), 'étape parts1 traversée');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'carte-gagnee', sur: 'Ox' })), 'carte Ox gagnée');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'parcours-efface', sur: null })), 'parcours effacé');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'quiz-fini', sur: 'air' })), 'quiz-fini : air');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'quiz-fini', sur: null })), 'quiz-fini');
});

test('resumeDuJournal : un journal vide', () => {
  assert.deepEqual(resumeDuJournal([]), { vide: true, etapes: [], cartes: [], dernierDepot: null, appareils: 0, effacements: 0, dernierEffacement: null, recents: [] });
  // Ce qui n'est pas une liste (une réponse inattendue) se lit comme un journal vide.
  assert.equal(resumeDuJournal(null).vide, true);
  assert.equal(resumeDuJournal({}).vide, true);
});

test('resumeDuJournal : étapes et cartes, sans doublon, dans l’ordre où elles sont arrivées dans le jeu', () => {
  const faits = [
    fait('c', 3, { fait: 'carte-gagnee', sur: 'Ox' }),
    fait('a', 1),
    fait('b', 2, { sur: 'parts2', appareil: 'tel' }),
    fait('d', 4, { sur: 'parts1', appareil: 'tel' }), // la même étape, refaite sur un autre appareil
  ];
  const r = resumeDuJournal(faits);
  assert.equal(r.vide, false);
  assert.deepEqual(r.etapes, ['parts1', 'parts2']);
  assert.deepEqual(r.cartes, ['Ox']);
  assert.equal(r.appareils, 2);
  assert.equal(r.effacements, 0);
  assert.equal(r.dernierEffacement, null);
  // Le dernier dépôt : l'heure d'arrivée la plus tardive, celle du serveur.
  assert.equal(r.dernierDepot, '2026-12-05T17:04:30.000Z');
});

test('resumeDuJournal : après un « Tout effacer », seul ce qui suit compte, mais tout reste montré', () => {
  const faits = [
    fait('a', 1),
    fait('b', 2, { fait: 'carte-gagnee', sur: 'Ox' }),
    fait('e', 3, { fait: 'parcours-efface', sur: null }),
    fait('c', 4, { sur: 'air1' }),
  ];
  const r = resumeDuJournal(faits);
  assert.deepEqual(r.etapes, ['air1']);
  assert.deepEqual(r.cartes, []);
  assert.equal(r.effacements, 1);
  assert.equal(r.dernierEffacement, '2026-12-05T16:03:00.000Z');
  assert.equal(r.recents.length, 4);
});

test('resumeDuJournal : les derniers faits, les plus récents d’abord, la reprise signalée', () => {
  const faits = [fait('a', 1), fait('b', 2, { sur: 'parts2', reprise: true }), fait('c', 3, { fait: 'carte-gagnee', sur: 'Ox' })];
  const r = resumeDuJournal(faits);
  assert.deepEqual(r.recents, [
    { quand: '2026-12-05T16:03:00.000Z', phrase: 'carte Ox gagnée', reprise: false },
    { quand: '2026-12-05T16:02:00.000Z', phrase: 'étape parts2 traversée', reprise: true },
    { quand: '2026-12-05T16:01:00.000Z', phrase: 'étape parts1 traversée', reprise: false },
  ]);
  // Pas plus de FAITS_MONTRES lignes.
  const beaucoup = Array.from({ length: FAITS_MONTRES + 15 }, (_, i) => fait(`f${i}`, i % 60, { sur: `e${i}` }));
  assert.equal(resumeDuJournal(beaucoup).recents.length, FAITS_MONTRES);
});

test('resumeDuJournal : deux faits au même instant gardent un ordre fixe ; une ligne sans date est ignorée', () => {
  const un = resumeDuJournal([fait('b', 1, { sur: 'x' }), fait('a', 1, { sur: 'y' })]);
  const deux = resumeDuJournal([fait('a', 1, { sur: 'y' }), fait('b', 1, { sur: 'x' })]);
  assert.deepEqual(un.etapes, deux.etapes);
  assert.deepEqual(un.etapes, ['y', 'x']);
  // Une ligne retouchée à la main, sans date ni sorte : elle ne casse rien.
  const r = resumeDuJournal([fait('a', 1), { id: 'z' }, null, 'bruit']);
  assert.deepEqual(r.etapes, ['parts1']);
  assert.equal(r.recents.length, 1);
});
