// test/tableau-de-bord.test.js — le tableau de bord du parent (V2-F, 19/12/2026) : la semaine,
// les trois chiffres, où en est l'enfant, ce qu'il a croisé en construction.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tableauDeBord, duree, TEMPS_D_UNE_REPONSE_AU_PLUS, ILES_MONTREES } from '../client/js/tableau-de-bord.js';
import { phraseDuFait } from '../client/js/journal-du-jeu.js';
import { TITRES_DU_JEU } from '../../commun/titres-du-jeu.js';

// Samedi 19 décembre 2026, 15 h, à l'heure de l'appareil : la semaine a commencé lundi 14.
const SAMEDI = new Date(2026, 11, 19, 15);

/** Des titres d'essai, de la forme de commun/titres-du-jeu.js. */
const TITRES = {
  etapes: { parts1: 'Le gâteau coupé', parts2: 'Deux pizzas', parts3: 'Le plus gros', air1: 'Le verre retourné', air5: 'La pompe', boite1: 'La machine à nombres' },
  cartes: { 'mol-h2o': 'EAU' },
  revisables: ['parts1', 'parts2', 'parts3', 'boite1'],
  parentheses: ['DIST', 'SIGNE'],
  iles: {
    parts: { nom: 'Les parts du gâteau', etapes: ['parts1', 'parts2', 'parts3', 'parts4'] },
    air: { nom: 'Le poids de l’air', etapes: ['air1', 'air2', 'air3', 'air4', 'air5'] },
    boite: { nom: 'La boîte noire', etapes: ['boite1', 'boite2'] },
  },
};

let n = 0;
/** Un fait du journal, à midi (heure universelle) du jour donné du mois de décembre 2026. */
function fait(jour, sorte, sur, avec = {}) {
  n += 1;
  return { id: `f${n}`, quand: `2026-12-${String(jour).padStart(2, '0')}T12:00:00.000Z`, qui: 'come', appareil: 'pc', fait: sorte, sur, ...avec };
}
/** Une réponse de l'historique de l'appli, à midi du jour donné, avec son temps en millisecondes. */
const reponse = (jour, temps) => ({ gabarit: 'dist', juste: true, temps, date: `2026-12-${String(jour).padStart(2, '0')}T12:00:00.000Z` });

test('un enfant qui n’a rien fait : des zéros, des listes vides, et le lundi de la semaine', () => {
  const t = tableauDeBord({ faits: [], progression: {}, titres: TITRES, maintenant: SAMEDI });
  assert.equal(t.depuis, '2026-12-14');
  assert.deepEqual(t.semaine, { etapes: [], cartes: 0, revisions: { faites: 0, dues: 0 }, exercices: 0, minutes: 0, series: 0 });
  assert.deepEqual(t.chiffres.map((c) => [c.cle, c.nombre]), [['etapes', 0], ['revisions', 0], ['exercices', 0]]);
  assert.deepEqual(t.iles, []);
  assert.deepEqual(t.fragiles, []);
  assert.deepEqual(t.enConstruction, []);
  assert.equal(t.journalLu, true);
});

test('un journal illisible : le tableau se dessine quand même, et le dit', () => {
  const t = tableauDeBord({ faits: null, progression: { historique: [reponse(15, 20000)] }, titres: TITRES, maintenant: SAMEDI });
  assert.equal(t.journalLu, false);
  assert.equal(t.semaine.exercices, 1);
});

test('les étapes découvertes : la première traversée tombe cette semaine, une seule fois, sans les reprises', () => {
  const faits = [
    fait(10, 'etape-traversee', 'parts1'),                 // la semaine dernière
    fait(15, 'etape-traversee', 'parts1'),                 // rejouée cette semaine : pas une découverte
    fait(15, 'etape-traversee', 'parts2'),
    fait(16, 'etape-traversee', 'air1'),
    fait(16, 'etape-traversee', 'parts2'),                 // doublon
    fait(17, 'etape-traversee', 'boite1', { reprise: true }), // date inconnue
    fait(18, 'etape-traversee', 'inconnue9'),
  ];
  const { semaine } = tableauDeBord({ faits, titres: TITRES, maintenant: SAMEDI });
  assert.deepEqual(semaine.etapes, [
    { etape: 'parts2', titre: 'Deux pizzas', ile: 'Les parts du gâteau' },
    { etape: 'air1', titre: 'Le verre retourné', ile: 'Le poids de l’air' },
    { etape: 'inconnue9', titre: 'inconnue9', ile: null },
  ]);
});

test('après « Tout effacer », une étape retraversée est une découverte', () => {
  const faits = [fait(8, 'etape-traversee', 'parts1'), fait(14, 'parcours-efface', null), fait(15, 'etape-traversee', 'parts1')];
  assert.deepEqual(tableauDeBord({ faits, titres: TITRES, maintenant: SAMEDI }).semaine.etapes.map((e) => e.etape), ['parts1']);
});

test('les cartes de la semaine : l’océan, le Chimiodex et les parenthèses validées, ensemble', () => {
  const faits = [
    fait(15, 'etape-traversee', 'parts2'),   // une carte de l'océan
    fait(15, 'etape-traversee', 'air1'),     // une étape sans carte
    fait(12, 'carte-gagnee', 'mol-h2o'),     // le samedi d'avant
    fait(16, 'carte-gagnee', 'mol-co2'),     // cette semaine
  ];
  const progression = { validees: { DIST: '2026-12-17T10:00:00.000Z', SIGNE: '2026-12-01T10:00:00.000Z', AUTRE: '2026-12-17T10:00:00.000Z' } };
  assert.equal(tableauDeBord({ faits, progression, titres: TITRES, maintenant: SAMEDI }).semaine.cartes, 3);
});

test('les exercices de la semaine et leur temps, chaque réponse comptée cinq minutes au plus', () => {
  const historique = [reponse(12, 60000), reponse(15, 30000), reponse(16, 90000), reponse(18, 60 * 60000), { date: 'pas une date', temps: 1000 }, reponse(19, 'rien')];
  const { semaine, chiffres } = tableauDeBord({ faits: [], progression: { historique }, titres: TITRES, maintenant: SAMEDI });
  assert.equal(semaine.exercices, 4);
  // 30 s + 90 s + 5 min (au lieu d'une heure) = 7 min.
  assert.equal(semaine.minutes, Math.round((30000 + 90000 + TEMPS_D_UNE_REPONSE_AU_PLUS) / 60000));
  assert.equal(semaine.minutes, 7);
  assert.deepEqual(chiffres[2], { cle: 'exercices', nombre: 4, libelle: 'exercices' });
});

test('les séries de l’Olympiade et les révisions de la semaine', () => {
  const faits = [
    fait(15, 'serie-olympiade', 'vecteurs:7/10'),
    fait(11, 'serie-olympiade', 'vecteurs:5/10'),
    fait(10, 'etape-traversee', 'parts1'),
    fait(16, 'carte-revisee', 'parts1', { resultat: 'su' }),
  ];
  const t = tableauDeBord({ faits, titres: TITRES, maintenant: SAMEDI });
  assert.equal(t.semaine.series, 1);
  assert.equal(t.semaine.revisions.faites, 1);
  assert.deepEqual(t.chiffres[1], { cle: 'revisions', nombre: 1, libelle: 'carte revue' });
});

test('où il en est : les îles où il a avancé, la plus récemment visitée d’abord, avec leurs comptes', () => {
  const faits = [
    fait(2, 'etape-traversee', 'boite1'),
    fait(5, 'etape-traversee', 'parts1'),
    fait(6, 'etape-traversee', 'parts2'),
    fait(16, 'etape-traversee', 'air1'),
    fait(17, 'etape-traversee', 'parts1'),   // rejouée : l'île des parts redevient la plus récente
  ];
  const { iles } = tableauDeBord({ faits, titres: TITRES, maintenant: SAMEDI });
  assert.deepEqual(iles, [
    { cle: 'parts', nom: 'Les parts du gâteau', traversees: 2, total: 4 },
    { cle: 'air', nom: 'Le poids de l’air', traversees: 1, total: 5 },
    { cle: 'boite', nom: 'La boîte noire', traversees: 1, total: 2 },
  ]);
  assert.ok(iles.length <= ILES_MONTREES);
});

test('les compétences fragiles : celles « à revoir », trois au plus', () => {
  const suivis = [
    { nom: 'Développer', etat: 'acquise' }, { nom: 'Factoriser', etat: 'a-revoir' }, { nom: 'Distribuer', etat: 'en-cours' },
    { nom: 'Signes', etat: 'a-revoir' }, { nom: 'Puissances', etat: 'a-revoir' }, { nom: 'Fractions', etat: 'a-revoir' },
  ];
  assert.deepEqual(tableauDeBord({ faits: [], suivis, titres: TITRES, maintenant: SAMEDI }).fragiles, ['Factoriser', 'Signes', 'Puissances']);
});

test('ce qu’il a croisé en construction : par étape, en jours différents, les plus touchées d’abord, effacements compris', () => {
  const faits = [
    fait(3, 'etape-en-construction', 'air5'),
    fait(9, 'etape-en-construction', 'parts4'),
    fait(10, 'parcours-efface', null),
    fait(15, 'etape-en-construction', 'air5'),
    { ...fait(15, 'etape-en-construction', 'air5'), quand: '2026-12-15T13:00:00.000Z' },   // le même jour
  ];
  assert.deepEqual(tableauDeBord({ faits, titres: TITRES, maintenant: SAMEDI }).enConstruction, [
    { etape: 'air5', titre: 'La pompe', ile: 'Le poids de l’air', jours: 2, derniere: '2026-12-15T13:00:00.000Z' },
    { etape: 'parts4', titre: 'parts4', ile: 'Les parts du gâteau', jours: 1, derniere: '2026-12-09T12:00:00.000Z' },
  ]);
});

test('le fait « étape en construction » a sa phrase dans la liste du jeu', () => {
  assert.equal(phraseDuFait(fait(15, 'etape-en-construction', 'air5'), TITRES), 'étape « La pompe » touchée, en construction');
});

test('avec les vrais titres du jeu : chaque étape d’une île y a un titre', () => {
  assert.ok(Object.keys(TITRES_DU_JEU.iles).length > 40);
  const faits = [fait(15, 'etape-traversee', 'boite1'), fait(16, 'etape-en-construction', 'air5')];
  const t = tableauDeBord({ faits, titres: TITRES_DU_JEU, maintenant: SAMEDI });
  assert.equal(t.iles[0].cle, 'boite');
  assert.equal(t.semaine.etapes[0].titre, TITRES_DU_JEU.etapes.boite1);
  assert.equal(t.enConstruction[0].ile, TITRES_DU_JEU.iles.air.nom);
});

test('duree : « 25 min », « 1 h 05 », rien pour zéro', () => {
  assert.equal(duree(0), '');
  assert.equal(duree(25), '25 min');
  assert.equal(duree(65), '1 h 05');
  assert.equal(duree(120), '2 h 00');
});
