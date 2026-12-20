// commun/journal.test.js : les essais des règles du journal que le jeu et l'appli partagent.
//
// Pour les lancer, depuis la racine du dépôt :   npm run test:commun
//
// Ces essais sont écrits avec l'outil d'essais de Node (node:test), comme ceux de
// l'appli : ce dossier n'a ainsi besoin d'aucune bibliothèque. Les essais du jeu
// (src/lib/journal.test.js) et ceux de l'appli (test/journal-du-jeu.test.js)
// passent par ces mêmes règles : ils les vérifient une deuxième fois, chacun de son côté.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE, CARTE_REVISEE, RESULTATS_D_UNE_REVISION,
  FORME_D_UN_IDENTIFIANT, FORME_D_UNE_SORTE,
  estUnInstant, aLaFormeDUnFait, estUnFait,
  duPlusAncienAuPlusRecent, depuisLeDernierEffacement,
} from './journal.js';

const LUNDI = '2026-12-07T08:00:00.000Z';
const MARDI = '2026-12-08T08:00:00.000Z';

/** Un fait bien écrit, que chaque essai abîme à sa façon. */
function fait(id, avec = {}) {
  return { id, quand: LUNDI, qui: null, appareil: 'appareil-1', fait: ETAPE_TRAVERSEE, sur: 'parts1', ...avec };
}

test('les trois sortes de faits portent le nom que le jeu écrit', () => {
  assert.deepEqual([ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE], ['etape-traversee', 'carte-gagnee', 'parcours-efface']);
});

test('un identifiant : lettres, chiffres, tirets, 64 signes au plus', () => {
  for (const bon of ['a', 'appareil-1', 'A_b-9', 'x'.repeat(64)]) assert.equal(FORME_D_UN_IDENTIFIANT.test(bon), true, bon);
  for (const faux of ['', 'deux mots', 'é', 'x'.repeat(65), 'a/b']) assert.equal(FORME_D_UN_IDENTIFIANT.test(faux), false, faux);
});

test('une sorte de fait : des minuscules, des chiffres et des tirets, une lettre en tête', () => {
  for (const bon of ['etape-traversee', 'quiz2', 'a']) assert.equal(FORME_D_UNE_SORTE.test(bon), true, bon);
  for (const faux of ['', 'Etape', '2quiz', 'deux mots', 'a'.repeat(41)]) assert.equal(FORME_D_UNE_SORTE.test(faux), false, faux);
});

test('estUnInstant : seulement l’écriture du jeu, et seulement une date qui existe', () => {
  assert.equal(estUnInstant(LUNDI), true);
  assert.equal(estUnInstant(new Date(0).toISOString()), true);
  for (const faux of ['2026-12-07', '2026-12-07T08:00:00Z', '2026-02-30T08:00:00.000Z', 'hier', '', 12, null, undefined]) {
    assert.equal(estUnInstant(faux), false, String(faux));
  }
});

test('aLaFormeDUnFait : tout est regardé, sauf le nom de l’enfant', () => {
  assert.equal(aLaFormeDUnFait(fait('a')), true);
  assert.equal(aLaFormeDUnFait(fait('a', { sur: null, fait: PARCOURS_EFFACE })), true);
  assert.equal(aLaFormeDUnFait(fait('a', { reprise: true })), true);
  // Une sorte que cette version ne connaît pas, un champ de plus : c'est encore un fait.
  assert.equal(aLaFormeDUnFait(fait('a', { fait: 'quiz-reussi', score: 4 })), true);
  // Le nom de l'enfant n'est pas regardé ici : c'est le travail de estUnFait, ou du serveur.
  assert.equal(aLaFormeDUnFait(fait('a', { qui: 12 })), true);
  const abimes = [
    null, undefined, 'un texte', 12, [], [fait('a')],
    fait(''), fait('deux mots'), fait(12),
    fait('a', { quand: 'hier' }), fait('a', { quand: '2026-02-30T08:00:00.000Z' }),
    fait('a', { appareil: '' }), fait('a', { appareil: null }),
    fait('a', { fait: 'Etape' }), fait('a', { fait: null }),
    fait('a', { sur: '' }), fait('a', { sur: 3 }), fait('a', { sur: undefined }),
    fait('a', { reprise: false }), fait('a', { reprise: 'oui' }),
  ];
  for (const valeur of abimes) assert.equal(aLaFormeDUnFait(valeur), false, JSON.stringify(valeur));
});

test('une révision : la carte et l’une des trois réponses, obligatoires (16/12/2026)', () => {
  assert.equal(CARTE_REVISEE, 'carte-revisee');
  assert.deepEqual(RESULTATS_D_UNE_REVISION, ['su', 'a-moitie', 'oublie']);
  const revision = (avec) => fait('r', { fait: CARTE_REVISEE, sur: 'boite1', resultat: 'su', ...avec });
  for (const resultat of RESULTATS_D_UNE_REVISION) assert.equal(aLaFormeDUnFait(revision({ resultat })), true, resultat);
  assert.equal(estUnFait(revision({ qui: 'come' })), true);
  // Sans réponse, avec une réponse inconnue, ou sans carte : ce n'est pas une révision.
  for (const avec of [{ resultat: undefined }, { resultat: 'bof' }, { resultat: null }, { resultat: 1 }, { sur: null }]) {
    assert.equal(aLaFormeDUnFait(revision(avec)), false, JSON.stringify(avec));
  }
  // Les autres sortes de faits n'ont pas à porter de réponse.
  assert.equal(aLaFormeDUnFait(fait('a')), true);
});

test('estUnFait : la forme, et un nom d’enfant qui est null ou un texte', () => {
  assert.equal(estUnFait(fait('a')), true);
  assert.equal(estUnFait(fait('a', { qui: 'lelio' })), true);
  for (const qui of ['', 12, undefined, {}]) assert.equal(estUnFait(fait('a', { qui })), false, String(qui));
  assert.equal(estUnFait(fait('a', { quand: 'hier' })), false);
});

test('duPlusAncienAuPlusRecent : la date d’abord, puis l’identifiant', () => {
  const faits = [fait('b', { quand: MARDI }), fait('z'), fait('a')];
  assert.deepEqual([...faits].sort(duPlusAncienAuPlusRecent).map((f) => f.id), ['a', 'z', 'b']);
  assert.equal(duPlusAncienAuPlusRecent(fait('a'), fait('a')), 0);
});

test('depuisLeDernierEffacement : ce qui suit le dernier « Tout effacer »', () => {
  const efface = (id) => fait(id, { fait: PARCOURS_EFFACE, sur: null });
  const faits = [fait('a'), efface('b'), fait('c'), efface('d'), fait('e'), fait('f')];
  assert.deepEqual(depuisLeDernierEffacement(faits).map((f) => f.id), ['e', 'f']);
  // Sans effacement, tout compte ; et la liste reçue n'est pas modifiée.
  assert.deepEqual(depuisLeDernierEffacement([fait('a'), fait('c')]).map((f) => f.id), ['a', 'c']);
  assert.equal(faits.length, 6);
  assert.deepEqual(depuisLeDernierEffacement([]), []);
});

test('depuisLeDernierEffacement : une reprise (l\'ancienne mémoire d\'un appareil) ne passe jamais par-dessus un effacement', () => {
  const efface = (id) => fait(id, { fait: PARCOURS_EFFACE, sur: null });
  const reprise = (id) => fait(id, { reprise: true });
  // Sans effacement, la reprise compte : c'est ce que l'enfant avait fait avant le journal.
  assert.deepEqual(depuisLeDernierEffacement([reprise('a'), fait('b')]).map((f) => f.id), ['a', 'b']);
  // Un vieux téléphone rouvert après une remise à neuf : sa reprise vient APRÈS l'effacement,
  // mais elle raconte ce qui le précède. Elle ne compte pas ; ce qui est joué ensuite, si.
  assert.deepEqual(depuisLeDernierEffacement([fait('a'), efface('b'), reprise('c'), reprise('d'), fait('e')]).map((f) => f.id), ['e']);
  // Une reprise d'avant l'effacement est effacée, comme tout ce qui le précède.
  assert.deepEqual(depuisLeDernierEffacement([reprise('a'), efface('b'), fait('c')]).map((f) => f.id), ['c']);
});
