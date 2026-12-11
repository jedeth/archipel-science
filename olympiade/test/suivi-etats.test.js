// test/suivi-etats.test.js — les quatre états d'une compétence et le dernier rappel, pour la
// page du parent (tranche E4, 11/12/2026 ; conception
// docs/superpowers/specs/2026-12-11-e4-page-parent-design.md, § 2).
//
// Les progressions sont fabriquées par l'engin lui-même (enregistrerTentative du cœur), avec
// des dates écrites : on sait ainsi exactement quand chaque réponse a été donnée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enregistrerTentative } from '../../commun/adaptatif.js';
import { creerProgression } from '../client/js/adaptatif.js';
import { competencesDuGabarit, suiviDUneCompetence, faconVisee } from '../client/js/suivi.js';

const JOUR = 24 * 3600 * 1000;
const HEURE = 3600 * 1000;
// L'instant zéro des essais.
const T0 = Date.parse('2026-12-01T08:00:00.000Z');
// Les vecteurs de « Ma séance » : un exercice est sa propre compétence.
const VECTEURS = (gabarit) => (gabarit.startsWith('vec-') ? [gabarit] : []);

/**
 * Range des réponses à un gabarit, une par minute à partir du jour `debut`.
 * Reçoit : la progression, le gabarit, les réponses (true : juste ; un code : fausse, avec cette
 * erreur), le jour de la première, et la fonction des compétences (VECTEURS par défaut).
 * Renvoie : la date de la dernière réponse rangée.
 */
function repondre(p, gabarit, reponses, debut, competencesDe = VECTEURS) {
  let date = null;
  reponses.forEach((r, i) => {
    date = new Date(T0 + debut * JOUR + i * 60 * 1000).toISOString();
    const item = { gabarit, coefficients: { i, debut }, competences: competencesDe(gabarit), mode: 'trous' };
    enregistrerTentative(p, item, r === true ? { juste: true, code: null } : { juste: false, code: r }, 5000, date);
  });
  return date;
}
const justes = (n) => Array(n).fill(true);
const suivi = (p, code, maintenant, competencesDe = VECTEURS) => suiviDUneCompetence(p, code, competencesDe, maintenant);

test('jamais vue : aucune réponse', () => {
  assert.deepEqual(suivi(creerProgression(), 'vec-somme', T0), { etat: 'jamais-vue', raison: null, acquiseLe: null, dernierRappel: null, joursSansPratique: null });
});

test('en cours : des réponses, jamais acquise', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(5), 0);
  const s = suivi(p, 'vec-somme', T0 + 2 * HEURE);
  assert.equal(s.etat, 'en-cours');
  assert.equal(s.raison, null);
  assert.equal(s.acquiseLe, null);
  assert.equal(s.joursSansPratique, 0);
});

test('acquise : la date de la réponse qui l’a fait passer à « acquise »', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(12), 0);
  const dixieme = new Date(T0 + 9 * 60 * 1000).toISOString(); // une réponse par minute : la 10e à la 9e minute
  const s = suivi(p, 'vec-somme', T0 + 2 * JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, dixieme);
  assert.equal(s.joursSansPratique, 1);
  assert.equal(s.raison, null);
});

test('à revoir sans pratique : 3 jours pile ; 2 jours et 23 heures : encore acquise', () => {
  const p = creerProgression();
  const derniere = Date.parse(repondre(p, 'vec-milieu', justes(10), 0));
  const avant = suivi(p, 'vec-milieu', derniere + 3 * JOUR - HEURE);
  assert.equal(avant.etat, 'acquise');
  assert.equal(avant.joursSansPratique, 2);
  const apres = suivi(p, 'vec-milieu', derniere + 3 * JOUR);
  assert.equal(apres.etat, 'a-revoir');
  assert.deepEqual(apres.raison, { sorte: 'sans-pratique', jours: 3 });
  assert.equal(apres.acquiseLe, new Date(derniere).toISOString());
  assert.equal(suivi(p, 'vec-milieu', derniere + 6.5 * JOUR).raison.jours, 6);
});

test('à revoir, maîtrise perdue : trop peu de justes', () => {
  const p = creerProgression();
  const acquise = repondre(p, 'vec-somme', justes(10), 0);
  repondre(p, 'vec-somme', ['CALCUL', 'CALCUL', 'CALCUL'], 1);
  const s = suivi(p, 'vec-somme', T0 + 1.1 * JOUR);
  assert.equal(s.etat, 'a-revoir');
  assert.deepEqual(s.raison, { sorte: 'maitrise-perdue', justes: 7, sur: 10, erreur: null });
  assert.equal(s.acquiseLe, acquise);
});

test('à revoir, maîtrise perdue : assez de justes, mais une erreur nommée parmi les cinq dernières', () => {
  const p = creerProgression();
  repondre(p, 'vec-coordonnees', justes(10), 0);
  repondre(p, 'vec-coordonnees', ['SIGNE'], 1);
  const s = suivi(p, 'vec-coordonnees', T0 + 1.1 * JOUR);
  assert.equal(s.etat, 'a-revoir');
  assert.deepEqual(s.raison, { sorte: 'maitrise-perdue', justes: 9, sur: 10, erreur: 'SIGNE' });
});

test('perdue puis regagnée : la date de la dernière acquisition, pas de la première', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  repondre(p, 'vec-somme', ['CALCUL', 'CALCUL', 'CALCUL'], 1);
  // Il faut huit justes pour que les trois fausses sortent assez de la fenêtre (8 sur 10).
  const huitieme = repondre(p, 'vec-somme', justes(8), 2);
  repondre(p, 'vec-somme', justes(2), 2.5);
  const s = suivi(p, 'vec-somme', T0 + 2.6 * JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, huitieme);
});

test('rappel réussi : une réponse juste au moins 3 jours après la précédente, la compétence acquise', () => {
  const p = creerProgression();
  const derniere = Date.parse(repondre(p, 'vec-somme', justes(10), 0));
  const rappel = new Date(derniere + 5 * JOUR + 2 * HEURE).toISOString();
  enregistrerTentative(p, { gabarit: 'vec-somme', coefficients: {}, competences: ['vec-somme'], mode: 'chasse' }, { juste: true, code: null }, 4000, rappel);
  const s = suivi(p, 'vec-somme', Date.parse(rappel) + HEURE);
  assert.equal(s.etat, 'acquise');
  assert.deepEqual(s.dernierRappel, { date: rappel, jours: 5, reussi: true });
});

test('rappel raté : la réponse est fausse, et la maîtrise se perd', () => {
  const p = creerProgression();
  const derniere = Date.parse(repondre(p, 'vec-coordonnees', justes(10), 0));
  const rappel = new Date(derniere + 4 * JOUR).toISOString();
  enregistrerTentative(p, { gabarit: 'vec-coordonnees', coefficients: {}, competences: ['vec-coordonnees'], mode: 'chasse' }, { juste: false, code: 'SIGNE' }, 4000, rappel);
  const s = suivi(p, 'vec-coordonnees', Date.parse(rappel) + HEURE);
  assert.deepEqual(s.dernierRappel, { date: rappel, jours: 4, reussi: false });
  assert.equal(s.etat, 'a-revoir');
  assert.equal(s.raison.erreur, 'SIGNE');
});

test('pas un rappel : un écart de 2 jours et 23 heures ; ou une compétence pas encore acquise', () => {
  const p = creerProgression();
  const derniere = Date.parse(repondre(p, 'vec-somme', justes(10), 0));
  repondre(p, 'vec-somme', [true], (derniere - T0 + 3 * JOUR - HEURE) / JOUR);
  assert.equal(suivi(p, 'vec-somme', derniere + 4 * JOUR).dernierRappel, null);
  const q = creerProgression();
  repondre(q, 'vec-milieu', justes(5), 0);
  repondre(q, 'vec-milieu', [true], 5);
  assert.equal(suivi(q, 'vec-milieu', T0 + 5.1 * JOUR).dernierRappel, null);
});

test('un rappel à 3 jours pile compte', () => {
  const p = creerProgression();
  const derniere = Date.parse(repondre(p, 'vec-somme', justes(10), 0));
  const rappel = new Date(derniere + 3 * JOUR).toISOString();
  enregistrerTentative(p, { gabarit: 'vec-somme', coefficients: {}, competences: ['vec-somme'], mode: 'chasse' }, { juste: true, code: null }, 4000, rappel);
  assert.deepEqual(suivi(p, 'vec-somme', derniere + 4 * JOUR).dernierRappel, { date: rappel, jours: 3, reussi: true });
});

test('pas un rappel : une réponse tardive sur une compétence acquise un jour, mais plus juste avant', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  repondre(p, 'vec-somme', ['CALCUL', 'CALCUL', 'CALCUL'], 1);   // la maîtrise se perd
  repondre(p, 'vec-somme', [true], 6);                            // cinq jours plus tard
  assert.equal(suivi(p, 'vec-somme', T0 + 6.1 * JOUR).dernierRappel, null);
});

test('la fenêtre et l’historique ne disent pas la même chose : pas de date, plutôt qu’une date fausse', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  repondre(p, 'vec-somme', ['CALCUL', 'CALCUL', 'CALCUL'], 1);
  // La fenêtre dit « acquise » (dix justes), l'historique finit sur une maîtrise perdue : la date
  // qu'il connaît est celle d'une acquisition d'avant, pas de celle que la fenêtre montre.
  p.competences['vec-somme'].tentatives = p.historique.slice(0, 10).map((h) => ({ ...h, mode: 'trous' }));
  const s = suivi(p, 'vec-somme', T0 + 1.1 * JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, null);
});

test('le dernier rappel : le plus récent', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  repondre(p, 'vec-somme', ['CALCUL'], 4);
  const second = repondre(p, 'vec-somme', [true], 8);
  assert.deepEqual(suivi(p, 'vec-somme', T0 + 8.1 * JOUR).dernierRappel, { date: second, jours: 4, reussi: true });
});

test('acquise sans date : l’historique ne remonte plus jusqu’à l’acquisition', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  p.historique = p.historique.slice(-4); // les 200 derniers exercices ne gardent que quatre de ceux-ci
  const s = suivi(p, 'vec-somme', T0 + JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, null);
});

test('les réponses des autres compétences ne comptent pas dans le rejeu', () => {
  const p = creerProgression();
  // Les deux compétences s'entremêlent : la somme toujours juste, le milieu toujours faux.
  for (let i = 0; i < 10; i++) {
    repondre(p, 'vec-somme', [true], i * 0.01);
    repondre(p, 'vec-milieu', ['DEMI-VECTEUR'], i * 0.01 + 0.001);
  }
  const s = suivi(p, 'vec-somme', T0 + JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, new Date(T0 + 9 * 0.01 * JOUR).toISOString()); // la 10e réponse à la somme
});

test('une date illisible compte dans la fenêtre, mais ne date ni une acquisition ni un rappel', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  // Un fichier retouché à la main : la dixième réponse a perdu sa date.
  p.historique[9].date = 'hier soir';
  p.competences['vec-somme'].tentatives[9].date = 'hier soir';
  repondre(p, 'vec-somme', [true], 5);
  const s = suivi(p, 'vec-somme', T0 + 5.1 * JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, null);
  assert.equal(s.dernierRappel, null);
});

test('une date dans le futur : jamais moins de zéro jour sans pratique', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 3);
  const s = suivi(p, 'vec-somme', T0);
  assert.equal(s.joursSansPratique, 0);
  assert.equal(s.etat, 'acquise');
});

test('l’algèbre : un exercice qui travaille deux compétences compte pour chacune', () => {
  const p = creerProgression();
  const derniere = repondre(p, 'N1_DIST_DEV', justes(10), 0, competencesDuGabarit);
  for (const code of ['DIST', 'SIGNE']) {
    const s = suivi(p, code, T0 + JOUR, competencesDuGabarit);
    assert.equal(s.etat, 'acquise', code);
    assert.equal(s.acquiseLe, derniere, code);
  }
});

test('sans l’instant présent, une erreur tout de suite (la fonction ne lit pas l’horloge)', () => {
  assert.throws(() => suiviDUneCompetence(creerProgression(), 'vec-somme', VECTEURS), TypeError);
  assert.throws(() => suiviDUneCompetence(creerProgression(), 'vec-somme', VECTEURS, new Date()), TypeError);
});

test('faconVisee : la règle de l’engin, puis une façon que la compétence admet', () => {
  const p = creerProgression();
  assert.equal(faconVisee(p, 'vec-somme'), 'trous');                    // jamais vue
  repondre(p, 'vec-somme', [true, true], 0);
  assert.equal(faconVisee(p, 'vec-somme'), 'trous');                    // moins de trois réponses
  repondre(p, 'vec-somme', ['CALCUL'], 0.1);
  assert.equal(faconVisee(p, 'vec-somme'), 'tuiles');                   // 2 sur 3 : 67 %
  repondre(p, 'vec-somme', justes(3), 0.2);
  assert.equal(faconVisee(p, 'vec-somme'), 'chasse');                   // 5 sur 6 : 83 %, pas acquise
  repondre(p, 'vec-somme', justes(6), 0.3);
  assert.equal(faconVisee(p, 'vec-somme'), 'hasard');                   // acquise : au hasard
  const q = creerProgression();
  repondre(q, 'vec-distance', [true, true, 'SANS-RACINE'], 0);
  assert.equal(faconVisee(q, 'vec-distance', ['trous', 'chasse']), 'trous'); // les tuiles, refusées
  repondre(q, 'vec-distance', justes(3), 0.1);
  assert.equal(faconVisee(q, 'vec-distance', ['trous', 'chasse']), 'chasse');
  const r = creerProgression();
  repondre(r, 'vec-milieu', [true, 'CALCUL', 'CALCUL'], 0);
  assert.equal(faconVisee(r, 'vec-milieu'), 'trous');                   // 1 sur 3 : sous la moitié
});
