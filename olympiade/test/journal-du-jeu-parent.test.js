// test/journal-du-jeu-parent.test.js — le journal du jeu de sciences, lu par la page du parent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAITS_MONTRES, nomDuSujet, phraseDuFait, resumeDuJournal, revisionsDeLEnfant, phraseDesRevisions, cartesGagneesEnTout, phraseDesCartes, ligneDesCartes } from '../client/js/journal-du-jeu.js';
import { TITRES_DU_JEU } from '../../commun/titres-du-jeu.js';

/** Des titres d'essai, de la forme de commun/titres-du-jeu.js. */
const TITRES = { etapes: { parts1: 'Le gâteau coupé en deux', air1: 'Le verre retourné' }, cartes: { 'mol-h2o': 'EAU' } };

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
  // La révision (16/12/2026) : la carte, et la réponse de l'enfant avec ses mots.
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'carte-revisee', sur: 'boite1', resultat: 'su' })), 'carte boite1 révisée : je savais');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'carte-revisee', sur: 'boite1', resultat: 'a-moitie' })), 'carte boite1 révisée : à moitié');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'carte-revisee', sur: 'boite1', resultat: 'oublie' })), 'carte boite1 révisée : je ne savais plus');
});

test('resumeDuJournal : un journal vide', () => {
  assert.deepEqual(resumeDuJournal([]), { vide: true, etapes: [], cartes: [], nomsDesEtapes: [], nomsDesCartes: [], inconnus: [], dernierDepot: null, appareils: 0, effacements: 0, dernierEffacement: null, recents: [] });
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

// ── Les titres du jeu (réunion des deux dépôts, 04/12/2026) ──

test('nomDuSujet : le titre entre guillemets quand le jeu le connaît, sinon le nom tel quel', () => {
  assert.equal(nomDuSujet('etape-traversee', 'air1', TITRES), '« Le verre retourné »');
  assert.equal(nomDuSujet('carte-gagnee', 'mol-h2o', TITRES), '« EAU »');
  // Une étape n'est pas une carte : chaque sorte a sa liste.
  assert.equal(nomDuSujet('carte-gagnee', 'air1', TITRES), 'air1');
  assert.equal(nomDuSujet('etape-traversee', 'ile-inconnue', TITRES), 'ile-inconnue');
  // Une sorte de fait que cette page ne connaît pas n'a pas de liste de titres.
  assert.equal(nomDuSujet('quiz-fini', 'air1', TITRES), 'air1');
  // Un nom qui existe déjà dans le langage (« toString », « constructor ») n'est pas un titre.
  assert.equal(nomDuSujet('etape-traversee', 'toString', TITRES), 'toString');
  assert.equal(nomDuSujet('etape-traversee', 'constructor', TITRES), 'constructor');
  // Sans liste de titres, rien ne casse.
  assert.equal(nomDuSujet('etape-traversee', 'air1'), 'air1');
  assert.equal(nomDuSujet('etape-traversee', 'air1', {}), 'air1');
});

test('phraseDuFait : avec les titres du jeu, la phrase dit le titre', () => {
  assert.equal(phraseDuFait(fait('a', 1, { sur: 'air1' }), TITRES), 'étape « Le verre retourné » traversée');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'carte-gagnee', sur: 'mol-h2o' }), TITRES), 'carte « EAU » gagnée');
  assert.equal(phraseDuFait(fait('a', 1, { sur: 'ile-inconnue' }), TITRES), 'étape ile-inconnue traversée');
  assert.equal(phraseDuFait(fait('a', 1, { fait: 'parcours-efface', sur: null }), TITRES), 'parcours effacé');
});

test('resumeDuJournal : avec les titres, les étapes et les cartes sont nommées, et les noms inconnus sont relevés', () => {
  const faits = [
    fait('a', 1),
    fait('b', 2, { sur: 'air1' }),
    fait('c', 3, { fait: 'carte-gagnee', sur: 'mol-h2o' }),
    fait('d', 4, { sur: 'ile-inconnue' }),
    fait('e', 5, { fait: 'carte-gagnee', sur: 'carte-inconnue' }),
    fait('f', 6, { sur: 'ile-inconnue', appareil: 'tel' }),
  ];
  const r = resumeDuJournal(faits, TITRES);
  // Les noms de programme restent là, dans le même ordre : rien n'est caché.
  assert.deepEqual(r.etapes, ['parts1', 'air1', 'ile-inconnue']);
  assert.deepEqual(r.nomsDesEtapes, ['« Le gâteau coupé en deux »', '« Le verre retourné »', 'ile-inconnue']);
  assert.deepEqual(r.cartes, ['mol-h2o', 'carte-inconnue']);
  assert.deepEqual(r.nomsDesCartes, ['« EAU »', 'carte-inconnue']);
  // Ce que le jeu de ce dépôt ne connaît pas : chaque nom une fois.
  assert.deepEqual(r.inconnus, ['ile-inconnue', 'carte-inconnue']);
  assert.equal(r.recents[0].phrase, 'étape ile-inconnue traversée');
  assert.equal(r.recents[4].phrase, 'étape « Le verre retourné » traversée');
});

test('resumeDuJournal : un nom inconnu d’avant le dernier « Tout effacer » n’est plus relevé', () => {
  const faits = [fait('a', 1, { sur: 'ile-inconnue' }), fait('b', 2, { fait: 'parcours-efface', sur: null }), fait('c', 3, { sur: 'air1' })];
  assert.deepEqual(resumeDuJournal(faits, TITRES).inconnus, []);
});

test('les titres du dépôt : la page du parent lit le fichier que le jeu écrit', () => {
  // commun/titres-du-jeu.js est écrit par « npm run titres », dans jeu-physique.
  assert.equal(TITRES_DU_JEU.etapes.ep1, 'Le message codé');
  assert.equal(TITRES_DU_JEU.cartes['mol-h2o'], 'EAU');
  const r = resumeDuJournal([fait('a', 1, { sur: 'ep1' }), fait('b', 2, { fait: 'carte-gagnee', sur: 'mol-h2o' })], TITRES_DU_JEU);
  assert.deepEqual(r.nomsDesEtapes, ['« Le message codé »']);
  assert.deepEqual(r.nomsDesCartes, ['« EAU »']);
  assert.deepEqual(r.inconnus, []);
});

// ── La révision : une ligne pour le parent (REVISION.md, tranche A3, 16/12/2026) ──────────
// Les dates sont fabriquées à l'heure de la machine qui lance l'essai (new Date(année, mois,
// jour, heure)) : l'essai dit la même chose à Paris et sur GitHub.

/** Un instant, écrit comme dans le journal : le jour de décembre 2026 et l'heure, à l'heure locale. */
const le = (jour, heure = 17) => new Date(2026, 11, jour, heure).toISOString();
/** Une étape traversée, puis une révision, de la forme rangée par le serveur. */
const gain = (id, sur, jour) => ({ id, quand: le(jour), qui: 'come', appareil: 'pc', fait: 'etape-traversee', sur, recu: le(jour) });
const revision = (id, sur, jour, resultat = 'su', heure = 18) => ({ id, quand: le(jour, heure), qui: 'come', appareil: 'pc', fait: 'carte-revisee', sur, resultat, recu: le(jour, heure) });
/** Trois étapes dont deux ont une carte de l'océan. */
const REVISABLES = { etapes: { boite1: 'La machine à nombres', boite2: 'B', ep1: 'Le message codé' }, revisables: ['boite1', 'boite2'] };

test('revisionsDeLEnfant : rien de fait, rien de dû, sur un journal vide ou illisible', () => {
  const mercredi = new Date(2026, 11, 16, 12);
  assert.deepEqual(revisionsDeLEnfant([], REVISABLES, mercredi), { faites: 0, dues: 0 });
  assert.deepEqual(revisionsDeLEnfant(null, REVISABLES, mercredi), { faites: 0, dues: 0 });
  assert.deepEqual(revisionsDeLEnfant([gain('g', 'boite1', 15)], null, mercredi), { faites: 0, dues: 0 });
});

test('revisionsDeLEnfant : une carte gagnée hier est due aujourd’hui ; une étape sans carte ne l’est jamais', () => {
  const faits = [gain('g1', 'boite1', 15), gain('g2', 'ep1', 15)];
  assert.deepEqual(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 15, 20)), { faites: 0, dues: 0 }); // le soir du gain
  assert.deepEqual(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 16, 8)), { faites: 0, dues: 1 });  // le lendemain
});

test('revisionsDeLEnfant : une carte revue n’est plus due, et compte pour la semaine', () => {
  const faits = [gain('g1', 'boite1', 15), gain('g2', 'boite2', 15), revision('r1', 'boite1', 16)];
  // Mercredi soir : boite1 est revue (dans trois jours), boite2 attend encore.
  assert.deepEqual(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 16, 20)), { faites: 1, dues: 1 });
  // Samedi 19, trois jours après : la revoilà.
  assert.deepEqual(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 19, 9)), { faites: 1, dues: 2 });
});

test('revisionsDeLEnfant : la semaine commence lundi à minuit ; deux réponses le même jour comptent une fois', () => {
  const faits = [
    gain('g1', 'boite1', 1), gain('g2', 'boite2', 1),
    revision('r0', 'boite1', 13, 'oublie'),             // dimanche 13 : la semaine d'avant
    revision('r1', 'boite1', 14, 'oublie', 8),          // lundi 14, deux fois
    revision('r2', 'boite1', 14, 'su', 19),
    revision('r3', 'boite2', 15, 'a-moitie'),           // mardi 15
  ];
  assert.equal(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 16, 12)).faites, 2);
  // Le lundi suivant, à 0 h 05 : la semaine recommence.
  assert.equal(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 21, 0, 5)).faites, 0);
  // Un dimanche : la semaine est celle qui a commencé le lundi d'avant.
  assert.equal(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 20, 23)).faites, 2);
});

test('revisionsDeLEnfant : après « Tout effacer », plus rien n’est dû ni compté', () => {
  const faits = [gain('g1', 'boite1', 14), revision('r1', 'boite1', 15),
    { id: 'e', quand: le(15, 20), qui: 'come', appareil: 'pc', fait: 'parcours-efface', sur: null, recu: le(15, 20) }];
  assert.deepEqual(revisionsDeLEnfant(faits, REVISABLES, new Date(2026, 11, 18, 12)), { faites: 0, dues: 0 });
});

test('revisionsDeLEnfant : dix cartes dues au plus, comme dans la porte « Réviser » de l’enfant', () => {
  const noms = Array.from({ length: 14 }, (_, i) => `ile${i}`);
  const faits = noms.map((nom, i) => gain(`g${i}`, nom, 10));
  assert.equal(revisionsDeLEnfant(faits, { revisables: noms }, new Date(2026, 11, 16, 12)).dues, 10);
});

test('revisionsDeLEnfant : le vrai fichier des titres dit quelles étapes ont une carte', () => {
  assert.ok(TITRES_DU_JEU.revisables.includes('boite1'));
  assert.deepEqual(revisionsDeLEnfant([gain('g1', 'boite1', 15)], TITRES_DU_JEU, new Date(2026, 11, 16, 8)), { faites: 0, dues: 1 });
});

// ── Toutes les cartes gagnées, en une ligne (16/12/2026) ────────────────────────────────────

test('cartesGagneesEnTout : l’océan, le Chimiodex et les parenthèses, comptés ensemble', () => {
  const titres = { ...REVISABLES, parentheses: ['DIST', 'SIGNE', 'DOUBLE'] };
  const faits = [
    gain('g1', 'boite1', 14), gain('g2', 'boite2', 14), gain('g3', 'ep1', 14),       // deux cartes de l'océan ; ep1 n'en a pas
    gain('g4', 'boite1', 15),                                                           // la même étape, rejouée : une seule carte
    { ...gain('c1', 'mol-h2o', 15), fait: 'carte-gagnee' },                             // une carte du Chimiodex
  ];
  const validees = { DIST: '2026-12-01T10:00:00.000Z', DOUBLE: '2026-12-02T10:00:00.000Z', AUTRE: '2026-12-03T10:00:00.000Z' };
  assert.deepEqual(cartesGagneesEnTout(faits, titres, validees), { ocean: 2, chimiodex: 1, parentheses: 2, total: 5 });
  // Sans progression, ou avec une progression abîmée : les parenthèses comptent pour zéro.
  for (const abimee of [null, undefined, [], 'DIST', 12]) assert.equal(cartesGagneesEnTout(faits, titres, abimee).parentheses, 0);
  // Sans titres : seul le Chimiodex se compte (ses cartes sont des faits à elles seules).
  assert.deepEqual(cartesGagneesEnTout(faits, null, validees), { ocean: 0, chimiodex: 1, parentheses: 0, total: 1 });
  assert.deepEqual(cartesGagneesEnTout(null, titres, null), { ocean: 0, chimiodex: 0, parentheses: 0, total: 0 });
});

test('cartesGagneesEnTout : « Tout effacer » efface l’océan et le Chimiodex, pas une compétence validée', () => {
  const titres = { ...REVISABLES, parentheses: ['DIST'] };
  const faits = [gain('g1', 'boite1', 14), { ...gain('c1', 'mol-h2o', 14), fait: 'carte-gagnee' },
    { id: 'e', quand: le(15, 20), qui: 'come', appareil: 'pc', fait: 'parcours-efface', sur: null, recu: le(15, 20) },
    gain('g2', 'boite2', 16)];
  assert.deepEqual(cartesGagneesEnTout(faits, titres, { DIST: '2026-12-01T10:00:00.000Z' }), { ocean: 1, chimiodex: 0, parentheses: 1, total: 2 });
});

test('cartesGagneesEnTout : le vrai fichier des titres connaît les onze compétences des parenthèses', () => {
  assert.equal(TITRES_DU_JEU.parentheses.length, 11);
  const toutes = Object.fromEntries(TITRES_DU_JEU.parentheses.map((geste) => [geste, '2026-12-01T10:00:00.000Z']));
  assert.equal(cartesGagneesEnTout([gain('g1', 'boite1', 15)], TITRES_DU_JEU, toutes).total, 12);
});

test('ligneDesCartes : des parenthèses validées font une ligne, même si le jeu n’a rien déposé', () => {
  const titres = { ...REVISABLES, parentheses: ['DIST', 'SIGNE'] };
  const validees = { DIST: '2026-12-01T10:00:00.000Z', SIGNE: '2026-12-02T10:00:00.000Z' };
  // Rien de déposé par le jeu, deux compétences validées dans l'appli : deux cartes.
  assert.equal(ligneDesCartes([], titres, validees), '2 cartes gagnées.');
  assert.equal(ligneDesCartes(null, titres, { DIST: validees.DIST }), '1 carte gagnée.');
  // Rien de déposé, rien de validé : pas de ligne (la section dit déjà « Rien de déposé »).
  assert.equal(ligneDesCartes([], titres, {}), '');
  assert.equal(ligneDesCartes(null, titres, null), '');
  assert.equal(ligneDesCartes([{ pas: 'un fait' }], titres, null), '');
  // Le jeu a déposé une étape sans carte : la ligne dit qu'il n'y a pas de carte.
  assert.equal(ligneDesCartes([gain('g', 'ep1', 15)], titres, null), 'Aucune carte gagnée.');
  // Les deux ensemble.
  assert.equal(ligneDesCartes([gain('g', 'boite1', 15)], titres, validees), '3 cartes gagnées.');
});

test('phraseDesCartes : un seul nombre, accordé', () => {
  assert.equal(phraseDesCartes({ total: 0 }), 'Aucune carte gagnée.');
  assert.equal(phraseDesCartes({ total: 1 }), '1 carte gagnée.');
  assert.equal(phraseDesCartes({ total: 12 }), '12 cartes gagnées.');
});

test('phraseDesRevisions : deux nombres, accordés, sans jugement', () => {
  assert.equal(phraseDesRevisions({ faites: 0, dues: 0 }), 'Révisions : 0 faite cette semaine · 0 due aujourd’hui.');
  assert.equal(phraseDesRevisions({ faites: 1, dues: 1 }), 'Révisions : 1 faite cette semaine · 1 due aujourd’hui.');
  assert.equal(phraseDesRevisions({ faites: 3, dues: 2 }), 'Révisions : 3 faites cette semaine · 2 dues aujourd’hui.');
});
