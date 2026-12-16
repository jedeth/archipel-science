// test/journal-du-jeu.test.js — le journal du jeu de sciences, côté serveur : les calculs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ENTETE_DU_JOURNAL, FAITS_PAR_ENVOI, LIGNES_PAR_REPONSE, OCTETS_PAR_JOURNAL,
  raisonDuRefus, erreurDeLEnvoi, lireLeFichier, deposer, lireDepuis, pourLeParent,
} from '../outils/journal-du-jeu.js';

/** Un fait bien formé, comme le jeu en écrit ; `avec` remplace ou ajoute des champs. */
function fait(id, avec = {}) {
  return { id, quand: '2026-12-05T16:12:03.000Z', qui: null, appareil: 'appareil-1', fait: 'etape-traversee', sur: 'parts1', ...avec };
}
const RECU = '2026-12-05T16:12:09.512Z';

test('le nom de l’en-tête', () => {
  assert.equal(ENTETE_DU_JOURNAL, 'X-Journal-Compte');
});

test('raisonDuRefus : un fait du jeu passe, avec ou sans nom, repris ou non', () => {
  assert.equal(raisonDuRefus(fait('a'), 'lelio'), null);
  assert.equal(raisonDuRefus(fait('a', { qui: 'lelio' }), 'lelio'), null);
  assert.equal(raisonDuRefus(fait('a', { reprise: true }), 'lelio'), null);
  assert.equal(raisonDuRefus(fait('a', { fait: 'parcours-efface', sur: null }), 'lelio'), null);
  // Un identifiant tiré par le navigateur (36 signes) et celui du plan B.
  assert.equal(raisonDuRefus(fait('3b241101-e2bb-4255-8caf-4136c566a962'), 'lelio'), null);
  assert.equal(raisonDuRefus(fait('h-19a2b3c4d5e-0000beef-00c0ffee'), 'lelio'), null);
});

// ── La révision (16/12/2026, REVISION.md) ─────────────────────────────────────
// Le serveur ne sait pas ce qu'est une révision : il vérifie la forme (la règle est dans
// commun/journal.js), range le fait, et le rend aux autres appareils avec sa réponse.
test('une révision : acceptée avec sa réponse, refusée sans elle', () => {
  const revision = (id, avec = {}) => fait(id, { fait: 'carte-revisee', sur: 'boite1', resultat: 'su', ...avec });
  for (const resultat of ['su', 'a-moitie', 'oublie']) assert.equal(raisonDuRefus(revision('r', { resultat }), 'come'), null, resultat);
  assert.equal(raisonDuRefus(revision('r', { resultat: undefined }), 'come'), 'forme');
  assert.equal(raisonDuRefus(revision('r', { resultat: 'bof' }), 'come'), 'forme');
  assert.equal(raisonDuRefus(revision('r', { sur: null }), 'come'), 'forme');
});

test('une révision : rangée et rendue comme les autres faits, la réponse gardée', () => {
  // Deux appareils ont révisé la même carte le même jour : le journal garde les deux faits.
  // C'est la vue du jeu (src/revision/boite.js) qui ne compte que le dernier de la journée.
  const envoi = [
    fait('g1'),
    fait('r1', { fait: 'carte-revisee', sur: 'parts1', resultat: 'oublie', quand: '2026-12-06T08:00:00.000Z' }),
    fait('r2', { fait: 'carte-revisee', sur: 'parts1', resultat: 'su', quand: '2026-12-06T17:00:00.000Z', appareil: 'appareil-2' }),
    fait('r3', { fait: 'carte-revisee', sur: 'parts1', quand: '2026-12-07T17:00:00.000Z' }),   // sans réponse : refusé
  ];
  const depot = deposer('', envoi, 'come', RECU);
  assert.deepEqual([depot.recus, depot.refuses], [3, 1]);
  const ranges = lireLeFichier(depot.ajout);
  assert.deepEqual(ranges.map((f) => [f.id, f.qui, f.resultat]), [['g1', 'come', undefined], ['r1', 'come', 'oublie'], ['r2', 'come', 'su']]);
  // Un autre appareil demande la suite : les révisions lui arrivent, avec leur réponse.
  const suite = lireDepuis(depot.ajout, 0, new Set());
  assert.deepEqual(suite.faits.filter((f) => f.fait === 'carte-revisee').map((f) => f.resultat), ['oublie', 'su']);
  assert.equal(suite.faits.some((f) => 'recu' in f), false);
  // Renvoyé une seconde fois, un fait de révision n'est pas rangé deux fois.
  assert.equal(deposer(depot.ajout, [envoi[1]], 'come', RECU).recus, 0);
});

test('raisonDuRefus : ce qui n’a pas la forme d’un fait est refusé', () => {
  for (const mauvais of [null, 12, 'texte', [], [fait('a')]]) assert.equal(raisonDuRefus(mauvais, 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait(''), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a/b'), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('x'.repeat(65)), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { appareil: '../etc' }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { fait: 'Etape' }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { sur: '' }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { sur: 12 }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { sur: 'x'.repeat(81) }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { sur: 'deux\nlignes' }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { reprise: false }), 'lelio'), 'forme');
  // Les plafonds propres au serveur. La règle commune (commun/journal.js) tient l'an
  // 10 000 pour un instant vrai ; le serveur, lui, veut une année en quatre chiffres,
  // pour que l'ordre des lettres reste l'ordre du temps dans le fichier.
  assert.equal(raisonDuRefus(fait('a', { quand: '+010000-01-01T00:00:00.000Z' }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { quand: '2026-02-30T00:00:00.000Z' }), 'lelio'), 'forme');
  assert.equal(raisonDuRefus(fait('a', { reprise: 'oui' }), 'lelio'), 'forme');
});

test('raisonDuRefus : l’instant s’écrit exactement comme le jeu l’écrit', () => {
  for (const mauvais of ['2026-12-05', '2026-12-05T16:12:03Z', '2026-12-05T16:12:03.000+01:00', '2026-13-05T16:12:03.000Z', '2026-02-30T10:00:00.000Z', 'hier', 1764950000000, null]) {
    assert.equal(raisonDuRefus(fait('a', { quand: mauvais }), 'lelio'), 'forme', String(mauvais));
  }
});

test('raisonDuRefus : le fait d’un autre est refusé, jamais rangé sous ce nom', () => {
  assert.equal(raisonDuRefus(fait('a', { qui: 'saul' }), 'lelio'), 'autre');
  assert.equal(raisonDuRefus(fait('a', { qui: '' }), 'lelio'), 'autre');
  assert.equal(raisonDuRefus(fait('a', { qui: 12 }), 'lelio'), 'autre');
});

test('raisonDuRefus : les champs inconnus sont gardés s’ils restent raisonnables', () => {
  assert.equal(raisonDuRefus(fait('a', { duree: 42, essais: [1, 2] }), 'lelio'), null);
  // Un nom de champ qui n'en est pas un (« __proto__ », un tiret, une capitale en tête).
  assert.equal(raisonDuRefus({ ...fait('a'), 'mon-champ': 1 }, 'lelio'), 'champs');
  assert.equal(raisonDuRefus({ ...fait('a'), Champ: 1 }, 'lelio'), 'champs');
  assert.equal(raisonDuRefus(JSON.parse('{"id":"a","quand":"2026-12-05T16:12:03.000Z","qui":null,"appareil":"x","fait":"etape-traversee","sur":"parts1","__proto__":{"a":1}}'), 'lelio'), 'champs');
  // Trop de champs.
  const charge = fait('a');
  for (let i = 0; i < 7; i += 1) charge[`champ${i}`] = i;
  assert.equal(raisonDuRefus(charge, 'lelio'), 'champs');
  // Trop lourd.
  assert.equal(raisonDuRefus(fait('a', { note: 'x'.repeat(1000) }), 'lelio'), 'poids');
});

test('erreurDeLEnvoi : un objet { faits, depuis }, rien d’autre', () => {
  assert.equal(erreurDeLEnvoi({ faits: [], depuis: null }), null);
  assert.equal(erreurDeLEnvoi({ faits: [fait('a')], depuis: 0 }), null);
  assert.equal(erreurDeLEnvoi({ faits: [], depuis: 42 }), null);
  for (const mauvais of [null, [], 'x', {}, { faits: 'x', depuis: 0 }, { faits: [] }, { faits: [], depuis: -1 }, { faits: [], depuis: 1.5 }, { faits: [], depuis: '3' }]) {
    assert.equal(typeof erreurDeLEnvoi(mauvais), 'string', JSON.stringify(mauvais));
  }
  const trop = Array.from({ length: FAITS_PAR_ENVOI + 1 }, (_, i) => fait(`f${i}`));
  assert.equal(typeof erreurDeLEnvoi({ faits: trop, depuis: null }), 'string');
  assert.equal(erreurDeLEnvoi({ faits: trop.slice(1), depuis: null }), null);
});

test('lireLeFichier : une ligne par fait ; une ligne abîmée garde son rang', () => {
  assert.deepEqual(lireLeFichier(''), []);
  const texte = `${JSON.stringify(fait('a'))}\nceci n’est pas du JSON\n${JSON.stringify(fait('b'))}\n"un texte"\n{"sans":"id"}\n`;
  const lignes = lireLeFichier(texte);
  assert.equal(lignes.length, 5);
  assert.equal(lignes[0].id, 'a');
  assert.equal(lignes[1], null);
  assert.equal(lignes[2].id, 'b');
  assert.equal(lignes[3], null);
  assert.equal(lignes[4], null);
  // Un fichier coupé au milieu d'une ligne : la ligne coupée compte, abîmée.
  assert.deepEqual(lireLeFichier(`${JSON.stringify(fait('a'))}\n{"id":"b","qua`).map((l) => l?.id ?? null), ['a', null]);
});

test('deposer : range les faits neufs, au nom du compte, avec l’heure du serveur', () => {
  const depot = deposer('', [fait('a'), fait('b', { qui: 'lelio' })], 'lelio', RECU);
  assert.equal(depot.recus, 2);
  assert.equal(depot.connus, 0);
  assert.equal(depot.refuses, 0);
  assert.ok(depot.ajout.endsWith('\n'));
  const lignes = lireLeFichier(depot.ajout);
  assert.deepEqual(lignes.map((l) => [l.id, l.qui, l.recu]), [['a', 'lelio', RECU], ['b', 'lelio', RECU]]);
  // Le fait reçu n'est pas modifié.
  const envoye = fait('c');
  deposer('', [envoye], 'lelio', RECU);
  assert.deepEqual(envoye, fait('c'));
});

test('deposer : un fait déjà rangé n’est pas rangé deux fois, même dans un seul envoi', () => {
  const premier = deposer('', [fait('a')], 'lelio', RECU);
  const second = deposer(premier.ajout, [fait('a'), fait('b'), fait('b')], 'lelio', RECU);
  assert.equal(second.recus, 1);
  assert.equal(second.connus, 2);
  assert.deepEqual(lireLeFichier(premier.ajout + second.ajout).map((l) => l.id), ['a', 'b']);
  // Rien de neuf : rien à écrire.
  assert.equal(deposer(premier.ajout, [fait('a')], 'lelio', RECU).ajout, '');
});

test('deposer : les faits refusés sont comptés, les autres passent', () => {
  const depot = deposer('', [fait('a'), fait('b', { qui: 'saul' }), 'n’importe quoi', fait('c')], 'lelio', RECU);
  assert.equal(depot.recus, 2);
  assert.equal(depot.refuses, 2);
  assert.deepEqual(lireLeFichier(depot.ajout).map((l) => l.id), ['a', 'c']);
});

test('deposer : l’heure d’arrivée est celle du serveur, pas celle que la page annonce', () => {
  const depot = deposer('', [fait('a', { recu: '1999-01-01T00:00:00.000Z' })], 'lelio', RECU);
  assert.equal(lireLeFichier(depot.ajout)[0].recu, RECU);
});

test('deposer : un fichier coupé au milieu d’une ligne est d’abord refermé', () => {
  const coupe = `${JSON.stringify(fait('a'))}\n{"id":"b","qua`;
  const depot = deposer(coupe, [fait('c')], 'lelio', RECU);
  assert.ok(depot.ajout.startsWith('\n'));
  assert.deepEqual(lireLeFichier(coupe + depot.ajout).map((l) => l?.id ?? null), ['a', null, 'c']);
});

test('lireDepuis : rend la suite du fichier, sans ce que la page vient d’envoyer, sans « recu »', () => {
  const texte = deposer('', [fait('a'), fait('b'), fait('c')], 'lelio', RECU).ajout;
  assert.deepEqual(lireDepuis(texte, null, new Set()), { curseur: null, faits: [], encore: false, reparti: false, lignes: 3 });
  const tout = lireDepuis(texte, 0, new Set());
  assert.equal(tout.curseur, 3);
  assert.equal(tout.encore, false);
  assert.equal(tout.reparti, false);
  assert.deepEqual(tout.faits.map((f) => f.id), ['a', 'b', 'c']);
  assert.equal('recu' in tout.faits[0], false);
  assert.equal(tout.faits[0].qui, 'lelio');
  assert.deepEqual(lireDepuis(texte, 1, new Set(['c'])).faits.map((f) => f.id), ['b']);
  assert.deepEqual(lireDepuis(texte, 3, new Set()), { curseur: 3, faits: [], encore: false, reparti: false, lignes: 3 });
});

test('lireDepuis : au plus LIGNES_PAR_REPONSE lignes, et « encore » dit qu’il en reste', () => {
  let texte = '';
  for (let debut = 0; debut < LIGNES_PAR_REPONSE + 20; debut += 100) {
    texte += deposer(texte, Array.from({ length: 100 }, (_, i) => fait(`f${debut + i}`)), 'lelio', RECU).ajout;
  }
  const total = lireLeFichier(texte).length;
  const premiere = lireDepuis(texte, 0, new Set());
  assert.equal(premiere.faits.length, LIGNES_PAR_REPONSE);
  assert.equal(premiere.curseur, LIGNES_PAR_REPONSE);
  assert.equal(premiere.encore, true);
  const suite = lireDepuis(texte, premiere.curseur, new Set());
  assert.equal(suite.curseur, total);
  assert.equal(suite.encore, false);
  assert.equal(premiere.faits.length + suite.faits.length, total);
});

test('lireDepuis : un repère plus loin que la fin du fichier fait tout reprendre', () => {
  const texte = deposer('', [fait('a'), fait('b')], 'lelio', RECU).ajout;
  const lecture = lireDepuis(texte, 40, new Set());
  assert.equal(lecture.reparti, true);
  assert.equal(lecture.curseur, 2);
  assert.equal(lecture.lignes, 2);
  assert.deepEqual(lecture.faits.map((f) => f.id), ['a', 'b']);
});

test('lireDepuis : une ligne abîmée est sautée mais comptée dans le repère', () => {
  const texte = `${JSON.stringify(fait('a'))}\nabîmée\n${JSON.stringify(fait('b'))}\n`;
  const lecture = lireDepuis(texte, 0, new Set());
  assert.equal(lecture.curseur, 3);
  assert.deepEqual(lecture.faits.map((f) => f.id), ['a', 'b']);
});

test('pourLeParent : tous les faits lisibles, avec leur heure d’arrivée, et le compte des lignes abîmées', () => {
  assert.deepEqual(pourLeParent(''), { faits: [], lignes: 0, illisibles: 0, plein: false });
  const texte = `${deposer('', [fait('a')], 'lelio', RECU).ajout}abîmée\n`;
  const vue = pourLeParent(texte);
  assert.equal(vue.lignes, 2);
  assert.equal(vue.illisibles, 1);
  assert.equal(vue.faits.length, 1);
  assert.equal(vue.faits[0].recu, RECU);
});

// ── Le plafond d'un journal (relecture du chantier 3, constat S1) ────────────
// Sans plafond, un enfant connecté (ou une page détournée) pouvait faire grossir
// son journal sans fin : 150 envois de 200 gros faits donnaient 27 Mo, relus en
// entier à chaque dépôt. Un journal s'arrête à OCTETS_PAR_JOURNAL.

/** Un journal déjà rempli : une longue ligne abîmée, qui laisse `place` octets libres. */
function journalPresquePlein(place) {
  return `${'x'.repeat(OCTETS_PAR_JOURNAL - place - 1)}\n`;
}
/** Le poids, en octets, de la ligne que le serveur écrit pour ce fait. */
function poidsDeLaLigne(unFait) {
  return Buffer.byteLength(deposer('', [unFait], 'lelio', RECU).ajout);
}

test('deposer : au plafond, le fait qui ne tient plus est refusé, et la réponse dit « plein »', () => {
  const poids = poidsDeLaLigne(fait('a'));
  // Il reste la place d'une ligne, pas de deux.
  const texte = journalPresquePlein(poids + 10);
  const depot = deposer(texte, [fait('a'), fait('b')], 'lelio', RECU);
  assert.equal(depot.recus, 1);
  assert.equal(depot.refuses, 1);
  assert.equal(depot.plein, true);
  assert.deepEqual([...depot.envoyes], ['a'], 'le fait refusé n’est pas compté comme envoyé');
  assert.ok(Buffer.byteLength(texte + depot.ajout) <= OCTETS_PAR_JOURNAL);
  // Un fait déjà rangé reste « connu » : le redire ne coûte rien, même au plafond.
  const apres = texte + depot.ajout;
  const redit = deposer(apres, [fait('a')], 'lelio', RECU);
  assert.deepEqual([redit.recus, redit.connus, redit.refuses, redit.plein, redit.ajout], [0, 1, 0, false, '']);
  // Et tant qu'il y a de la place, « plein » est faux.
  assert.equal(deposer('', [fait('a')], 'lelio', RECU).plein, false);
});

test('deposer : le plafond se compte en octets, pas en signes', () => {
  // « é » pèse deux octets : à place égale, le fait accentué ne tient pas, l'autre si.
  const place = poidsDeLaLigne(fait('a', { sur: 'ete' }));
  assert.equal(deposer(journalPresquePlein(place), [fait('a', { sur: 'été' })], 'lelio', RECU).recus, 0);
  assert.equal(deposer(journalPresquePlein(place), [fait('a', { sur: 'ete' })], 'lelio', RECU).recus, 1);
});

test('deposer : 150 envois de 200 gros faits ne font pas dépasser le plafond', () => {
  let texte = '';
  let numero = 0;
  let refuses = 0;
  for (let envoi = 0; envoi < 150; envoi += 1) {
    const faits = Array.from({ length: FAITS_PAR_ENVOI }, () => {
      numero += 1;
      // Six champs inconnus bien remplis : un fait proche du poids maximal.
      const charges = Object.fromEntries(Array.from({ length: 6 }, (_, k) => [`c${k}`, 'y'.repeat(115)]));
      return fait(`f${numero}`, charges);
    });
    assert.equal(erreurDeLEnvoi({ faits, depuis: null }), null);
    const depot = deposer(texte, faits, 'lelio', RECU);
    texte += depot.ajout;
    refuses += depot.refuses;
  }
  assert.ok(Buffer.byteLength(texte) <= OCTETS_PAR_JOURNAL, `le journal pèse ${Buffer.byteLength(texte)} octets`);
  assert.ok(refuses > 0, 'les faits de trop ont été refusés');
  assert.equal(pourLeParent(texte).plein, true);
});

test('pourLeParent : « plein » quand il ne reste plus la place d’un fait', () => {
  assert.equal(pourLeParent(deposer('', [fait('a')], 'lelio', RECU).ajout).plein, false);
  assert.equal(pourLeParent(journalPresquePlein(10)).plein, true);
});
