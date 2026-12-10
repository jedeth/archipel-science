// test/adaptatif-commun.test.js — l'appli et le cœur de l'engin, branchés l'un sur l'autre.
//
// Depuis la tranche E1 (10/12/2026), le cœur de l'engin adaptatif vit dans commun/adaptatif.js,
// à la racine du dépôt, pour que le jeu puisse le lire aussi. client/js/adaptatif.js l'importe et
// le réexporte sous les mêmes noms : le reste de l'appli ne voit pas la différence.
// Ces essais vérifient quatre choses :
//   1. les réglages : le CONFIG de l'appli recopie celui du cœur, et personne ne l'a réécrit d'un
//      seul côté (sinon l'appli croirait avoir changé un seuil que le cœur ne voit pas) ;
//   2. les fonctions réexportées sont bien CELLES du cœur, pas des copies ;
//   3. les deux fonctions dont le cœur exige l'heure (poidsCompetence, enregistrerTentative)
//      gardent dans l'appli leur ancienne façon d'être appelées : l'appli lit l'horloge pour elles ;
//   4. l'ESSAI DE RÉFÉRENCE (le dernier) : une suite de 150 exercices, tirée à graine fixe, donne
//      exactement l'empreinte qu'elle donnait avec l'engin d'avant la tranche E1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as coeur from '../../commun/adaptatif.js';
import { CONFIG, MODES, etatCompetence, poidsCompetence, enregistrerTentative, creerProgression, choisirItem } from '../client/js/adaptatif.js';
import { creerHasard } from '../client/js/hasard.js';

const JOUR_MS = 86400000;

test('les réglages du cœur ont la même valeur dans le CONFIG de l’appli', () => {
  for (const [cle, valeur] of Object.entries(coeur.CONFIG)) {
    assert.equal(CONFIG[cle], valeur, `CONFIG.${cle} : ${CONFIG[cle]} dans l’appli, ${valeur} dans commun/adaptatif.js`);
  }
});

test('le CONFIG de l’appli garde ses réglages à elle (défi, astéroïdes, dragon…)', () => {
  for (const cle of ['PALIER_2_DES', 'TUILES_DISTRACTEURS_MAX', 'STADES_CREATURE', 'DEFI_DISTANCE', 'ATELIER_NU_MIN', 'ROUTAGE_MAX_ITEMS', 'ASTEROIDES_VIES', 'VAISSEAU_TIRS_MAX']) {
    assert.ok(Object.hasOwn(CONFIG, cle), cle);
    assert.equal(Object.hasOwn(coeur.CONFIG, cle), false, `${cle} ne regarde que l’appli`);
  }
});

test('le CONFIG de l’appli est gelé, comme celui du cœur', () => {
  assert.equal(Object.isFrozen(CONFIG), true);
  assert.throws(() => { CONFIG.TAILLE_FENETRE = 3; }, TypeError); // un module est toujours en mode strict
  assert.equal(CONFIG.TAILLE_FENETRE, coeur.CONFIG.TAILLE_FENETRE);
});

test('MODES et etatCompetence sont ceux du cœur, réexportés tels quels', () => {
  assert.equal(MODES, coeur.MODES);
  assert.equal(etatCompetence, coeur.etatCompetence);
});

test('poidsCompetence, dans l’appli, lit l’horloge quand on ne lui donne pas l’instant', () => {
  const p = creerProgression();
  // Une compétence maîtrisée il y a sept jours et demi : deux paliers de rappel, loin d'une limite.
  const date = new Date(Date.now() - 7.5 * JOUR_MS).toISOString();
  p.competences.DIST = { tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null, temps: 1, mode: 'trous', date })) };
  assert.equal(poidsCompetence(p, 'DIST'), coeur.poidsCompetence(p, 'DIST', Date.now()));
  assert.equal(poidsCompetence(p, 'DIST', Date.parse(date)), CONFIG.POIDS_RAPPEL); // un instant donné passe tel quel
});

test('enregistrerTentative, dans l’appli, date la réponse à l’heure de l’appareil', () => {
  const p = creerProgression();
  const avant = new Date().toISOString();
  enregistrerTentative(p, { gabarit: 'g', coefficients: {}, competences: ['DIST'], mode: 'trous' }, { juste: true }, 1200);
  const apres = new Date().toISOString();
  const { date } = p.competences.DIST.tentatives[0];
  assert.ok(avant <= date && date <= apres, `${avant} ≤ ${date} ≤ ${apres}`); // les dates ISO se comparent comme du texte
  assert.equal(p.historique[0].date, date);
});

test('essai de référence : la suite d’exercices tirée à graine fixe n’a pas changé depuis l’engin d’avant E1', () => {
  // Le scénario : un élève qui réussit 85 % du temps joue 150 exercices du mélange de « Jouer ».
  // Entre deux exercices passe une minute, parfois quatre jours (pour le rappel espacé). On note
  // chaque exercice tiré (son gabarit, ses nombres, son mode de saisie).
  const JOUR = 86400000;
  const hasard = creerHasard(20261210); // le hasard de l'engin
  const eleve = creerHasard(7);         // les choix du scénario : le temps qui passe, juste ou faux
  const p = creerProgression();
  let instant = Date.parse('2026-12-01T08:00:00.000Z');
  const suite = [];
  let auHasard = 0;
  for (let i = 0; i < 150; i++) {
    instant += eleve.entier(1, 100) <= 10 ? 4 * JOUR : 60000;
    const item = choisirItem(p, hasard, { maintenant: instant });
    suite.push(`${item.gabarit} ${JSON.stringify(item.coefficients)} ${item.mode}`);
    // Compté pour s'assurer que le scénario passe bien par le mode tiré au hasard (compétence
    // la plus faible déjà maîtrisée) : c'est là qu'un appel au hasard de trop ou de moins se verrait.
    if (item.competences.map((c) => etatCompetence(p, c)).reduce((a, b) => (b.taux < a.taux ? b : a)).maitrisee) auHasard++;
    const juste = eleve.entier(1, 100) <= 85;
    // Le cœur, avec la date du scénario : c'est ce que fait enregistrerTentative de l'appli, avec
    // l'heure de l'appareil à la place (ce qui rendrait l'essai différent à chaque lancement).
    coeur.enregistrerTentative(p, item, { juste, code: juste ? null : 'SIGNE' }, 1000, new Date(instant).toISOString());
  }
  assert.deepEqual(suite.slice(0, 2), ['N1_SIGNE_DEV {"k":-1,"a":4,"b":-4} trous', 'N1_DIST_DEV {"k":7,"a":8,"b":4} trous']);
  assert.equal(auHasard, 17);
  assert.deepEqual([...new Set(suite.map((s) => s.split(' ').at(-1)))].sort(), ['chasse', 'trous', 'tuiles']);
  // L'empreinte (SHA-256) des 150 lignes, calculée le 10/12/2026 avec l'engin de main (04bf832),
  // avant la tranche E1. Elle change si UN SEUL exercice change. Si elle change exprès un jour
  // (un réglage modifié, un gabarit ajouté au niveau 1…), on la recalcule et on dit pourquoi.
  assert.equal(createHash('sha256').update(suite.join('\n')).digest('hex'), 'e9cc978a2901fe7715900ce9e570469578efefec24c8290e4f10d7afbbac6f15');
});
