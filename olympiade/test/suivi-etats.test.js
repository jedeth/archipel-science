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
import { competencesDuGabarit, suiviDUneCompetence, faconVisee, jourEtMois, phrasesDuSuivi, bilanDesEtats, htmlDUneCompetence, bilanCompetence, courbeMaitrise } from '../client/js/suivi.js';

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
  // Des lignes de la fenêtre manquent à l'historique (comme quand le serveur en retire en
  // réinitialisant une compétence voisine) : l'historique ne raconte plus cette fenêtre.
  p.historique = p.historique.filter((_, i) => i % 2 === 0);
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

// ── Les phrases de la page (tâche 5) ─────────────────────────────────────────

test('jourEtMois : le jour et le mois, à l’heure de Paris', () => {
  assert.equal(jourEtMois('2026-12-12T08:00:00.000Z'), '12/12');
  // 23 h 30 à Londres le 11, déjà le 12 à Paris : c'est Paris qui compte.
  assert.equal(jourEtMois('2026-12-11T23:30:00.000Z'), '12/12');
  assert.equal(jourEtMois('hier'), null);
  assert.equal(jourEtMois(null), null);
});

test('phrasesDuSuivi : le mot de l’état et la phrase qui l’explique', () => {
  const libelleDe = (code) => ({ SIGNE: 'A − B au lieu de B − A' })[code] ?? code;
  const rappel = { date: '2026-12-18T08:00:00.000Z', jours: 5, reussi: true };
  assert.deepEqual(phrasesDuSuivi({ etat: 'jamais-vue', raison: null, acquiseLe: null, dernierRappel: null }, libelleDe), { mot: 'jamais vue', classe: 'etat-jamais-vue', detail: '' });
  assert.deepEqual(phrasesDuSuivi({ etat: 'en-cours', raison: null, acquiseLe: null, dernierRappel: null }, libelleDe), { mot: 'en cours', classe: 'etat-en-cours', detail: '' });
  assert.deepEqual(phrasesDuSuivi({ etat: 'acquise', raison: null, acquiseLe: '2026-12-12T08:00:00.000Z', dernierRappel: rappel }, libelleDe),
    { mot: 'acquise', classe: 'etat-acquise', detail: 'Acquise le 12/12. Dernier rappel : réussi le 18/12, après 5 jours sans la pratiquer.' });
  // Acquise avant les 200 derniers exercices : pas de date, pas de phrase.
  assert.equal(phrasesDuSuivi({ etat: 'acquise', raison: null, acquiseLe: null, dernierRappel: null }, libelleDe).detail, '');
  assert.deepEqual(phrasesDuSuivi({ etat: 'a-revoir', raison: { sorte: 'sans-pratique', jours: 6 }, acquiseLe: '2026-12-12T08:00:00.000Z', dernierRappel: null }, libelleDe),
    { mot: 'à revoir', classe: 'etat-a-revoir', detail: 'Pas pratiquée depuis 6 jours (acquise le 12/12).' });
  assert.equal(phrasesDuSuivi({ etat: 'a-revoir', raison: { sorte: 'sans-pratique', jours: 4 }, acquiseLe: null, dernierRappel: null }, libelleDe).detail, 'Pas pratiquée depuis 4 jours.');
  assert.equal(phrasesDuSuivi({ etat: 'a-revoir', raison: { sorte: 'maitrise-perdue', justes: 6, sur: 10, erreur: null }, acquiseLe: '2026-12-12T08:00:00.000Z', dernierRappel: { ...rappel, reussi: false } }, libelleDe).detail,
    '6 justes sur les 10 dernières : la maîtrise s’est perdue (acquise le 12/12). Dernier rappel : raté le 18/12, après 5 jours sans la pratiquer.');
  assert.equal(phrasesDuSuivi({ etat: 'a-revoir', raison: { sorte: 'maitrise-perdue', justes: 9, sur: 10, erreur: 'SIGNE' }, acquiseLe: null, dernierRappel: null }, libelleDe).detail,
    'Une erreur nommée parmi les 5 dernières (A − B au lieu de B − A) : la maîtrise s’est perdue.');
  assert.equal(phrasesDuSuivi({ etat: 'a-revoir', raison: { sorte: 'maitrise-perdue', justes: 1, sur: 10, erreur: null }, acquiseLe: null, dernierRappel: null }, libelleDe).detail,
    '1 juste sur les 10 dernières : la maîtrise s’est perdue.');
});

test('bilanDesEtats : combien de compétences dans chaque état, avec les accords', () => {
  const s = (etat) => ({ etat });
  assert.equal(bilanDesEtats([s('acquise'), s('acquise'), s('acquise'), s('en-cours'), s('a-revoir'), s('jamais-vue')]), '3 acquises · 1 en cours · 1 à revoir · 1 jamais vue');
  assert.equal(bilanDesEtats([s('acquise'), s('jamais-vue'), s('jamais-vue')]), '1 acquise · 0 en cours · 0 à revoir · 2 jamais vues');
});

test('htmlDUneCompetence : nom, état, chiffres, façon, phrase, erreurs, courbe ; rien du fichier ne devient une balise', () => {
  const html = htmlDUneCompetence({
    nom: 'Les coordonnées d’un vecteur',
    suivi: { etat: 'acquise', raison: null, acquiseLe: '2026-12-12T08:00:00.000Z', dernierRappel: null },
    bilan: { taux: 0.9, nbTentatives: 10, tempsMedian: 14, erreurs: { '<b>': 1, ECHANGE: 2 } }, // la moins fréquente d'abord : la page doit les trier
    libelleDe: (code) => ({ ECHANGE: 'x et y échangés' })[code] ?? code,
    facon: 'hasard',
    courbe: '<svg class="courbe"></svg>',
  });
  assert.match(html, /class="competence-parent etat-acquise"/);
  assert.match(html, /<span class="nom">Les coordonnées d’un vecteur<\/span><span class="mot-etat">acquise<\/span>/);
  assert.match(html, /9 \/ 10 · 14 s en médiane · en ce moment : au hasard/);
  assert.match(html, /Acquise le 12\/12\./);
  // Les plus fréquentes d'abord ; le code inconnu, échappé.
  assert.match(html, /x et y échangés × 2, &lt;b&gt; × 1/);
  assert.doesNotMatch(html, /<b>/);
  assert.match(html, /<svg class="courbe"><\/svg>/);
  // Jamais vue : ni chiffres, ni courbe ; la façon n'est montrée que si on la donne.
  const vide = htmlDUneCompetence({ nom: 'Le milieu', suivi: { etat: 'jamais-vue', raison: null, acquiseLe: null, dernierRappel: null }, bilan: { taux: 0, nbTentatives: 0, tempsMedian: null, erreurs: {} }, libelleDe: (c) => c, courbe: '<svg></svg>' });
  assert.match(vide, /<span class="mot-etat">jamais vue<\/span>/);
  assert.doesNotMatch(vide, /svg|en ce moment|chiffres/);
  const algebre = htmlDUneCompetence({ nom: 'La distributivité', suivi: { etat: 'en-cours', raison: null, acquiseLe: null, dernierRappel: null }, bilan: { taux: 0.5, nbTentatives: 4, tempsMedian: null, erreurs: {} }, libelleDe: (c) => c, courbe: '' });
  assert.match(algebre, /<p class="chiffres">2 \/ 4<\/p>/);
  assert.doesNotMatch(algebre, /class="detail"|class="erreurs"/);
  // Une compétence sans exercice dans l'historique (acquise avant les 200 derniers) : pas de courbe vide.
  const sansHistorique = htmlDUneCompetence({ nom: 'Le point', suivi: { etat: 'acquise', raison: null, acquiseLe: null, dernierRappel: null }, bilan: { taux: 1, nbTentatives: 10, nbItems: 0, tempsMedian: null, erreurs: {} }, libelleDe: (c) => c, courbe: '<svg class="courbe"></svg>' });
  assert.doesNotMatch(sansHistorique, /svg/);
  assert.match(sansHistorique, /10 \/ 10/);
  // Les noms des façons.
  for (const [facon, nom] of [['trous', 'les cases'], ['tuiles', 'les tuiles'], ['chasse', 'la chasse']]) {
    assert.match(htmlDUneCompetence({ nom: 'x', suivi: { etat: 'en-cours' }, bilan: { taux: 1, nbTentatives: 1, tempsMedian: null, erreurs: {} }, libelleDe: (c) => c, facon, courbe: '' }), new RegExp(`en ce moment : ${nom}<`));
  }
});

test('bilanCompetence et courbeMaitrise : les exercices d’une autre famille, par la fonction des compétences', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', [true, 'DIFFERENCE', true], 0);
  // Sans la fonction des vecteurs, le graphe de l'algèbre ne connaît pas « vec-somme » : rien.
  assert.equal(bilanCompetence(p, 'vec-somme').nbItems, 0);
  const b = bilanCompetence(p, 'vec-somme', VECTEURS);
  assert.equal(b.nbItems, 3);
  assert.deepEqual(b.erreurs, { DIFFERENCE: 1 });
  assert.equal(b.nbTentatives, 3);
  assert.equal(courbeMaitrise(p, 'vec-somme', undefined, VECTEURS).length, 3);
});

// ── La relecture (11/12/2026) : chaque constat Important, reproduit avant d'être corrigé ──────

test('I1 — historique tronqué à 200 : une acquisition d’avant n’est pas redatée à chaque séance', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);   // acquise le 01/12, jamais perdue
  for (let j = 1; j <= 30; j++) { repondre(p, 'vec-milieu', justes(9), j); repondre(p, 'vec-somme', [true], j + 0.5); }
  assert.equal(p.historique.length, 200);     // les premières réponses sont sorties de l'historique
  const s = suivi(p, 'vec-somme', T0 + 31 * JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, null);            // on ne sait plus quand : pas de date, plutôt qu'une fausse
});

test('I1 — historique tronqué : une acquisition vue en entier dans l’historique garde sa date', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  for (let j = 1; j <= 30; j++) { repondre(p, 'vec-milieu', justes(9), j); repondre(p, 'vec-somme', [true], j + 0.5); }
  repondre(p, 'vec-somme', ['CALCUL', 'CALCUL', 'CALCUL'], 31);  // la maîtrise se perd…
  const regagnee = repondre(p, 'vec-somme', justes(8), 32);       // …et se regagne, sous nos yeux
  const s = suivi(p, 'vec-somme', T0 + 32.1 * JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, regagnee);
});

test('I2 a — un exercice joué « hors du sentier » ne compte pas pour la compétence qu’il n’a pas créditée', () => {
  const p = creerProgression();
  repondre(p, 'N1_SIGNE_DEV', [...Array(3).fill('CALCUL'), ...justes(7)], 0, competencesDuGabarit);
  // choisirItemGeste, hors du sentier : la double distributivité ne compte que pour DOUBLE.
  repondre(p, 'N2_DOUBLE_DEV', justes(10), 1, () => ['DOUBLE']);
  const s = suivi(p, 'SIGNE', T0 + 1.1 * JOUR, competencesDuGabarit);
  assert.equal(s.etat, 'en-cours');
  assert.equal(s.acquiseLe, null);
});

test('I2 a — ni un faux rappel : la compétence n’a pas été pratiquée, ce n’est pas un rappel réussi', () => {
  const p = creerProgression();
  repondre(p, 'N1_SIGNE_DEV', justes(10), 0, competencesDuGabarit);     // SIGNE acquise
  repondre(p, 'N2_DOUBLE_DEV', [true], 4, () => ['DOUBLE']);              // hors du sentier, 4 jours après
  const s = suivi(p, 'SIGNE', T0 + 4.1 * JOUR, competencesDuGabarit);
  assert.equal(s.dernierRappel, null);
  assert.equal(s.etat, 'a-revoir');
  assert.deepEqual(s.raison, { sorte: 'sans-pratique', jours: 4 });
});

test('I2 b — le parent réinitialise une compétence voisine : pas de « maîtrise perdue » inventée', () => {
  const p = creerProgression();
  for (let i = 0; i < 10; i++) {
    repondre(p, 'N2_DOUBLE_DEV', [true], i * 0.01, competencesDuGabarit);
    repondre(p, 'N1_SIGNE_DEV', ['CROISE_SIGNE'], i * 0.01 + 0.001, competencesDuGabarit);
  }
  assert.equal(suivi(p, 'SIGNE', T0 + JOUR, competencesDuGabarit).etat, 'en-cours');
  // Ce que fait la route du serveur (serveur.js, /api/parent/reinitialiser) pour DIST.
  delete p.competences.DIST;
  p.historique = p.historique.filter((t) => !competencesDuGabarit(t.gabarit).includes('DIST'));
  p.effacements = { competences: { DIST: new Date(T0 + JOUR).toISOString() } };
  const s = suivi(p, 'SIGNE', T0 + JOUR, competencesDuGabarit);
  assert.equal(s.etat, 'en-cours');
  assert.equal(s.acquiseLe, null);
});

test('I2 a — des exercices hors du sentier glissés entre les réponses n’empêchent pas de dater', () => {
  const p = creerProgression();
  for (let i = 0; i < 10; i++) {
    repondre(p, 'N1_SIGNE_DEV', [true], i * 0.01, competencesDuGabarit);
    repondre(p, 'N2_DOUBLE_DEV', ['CALCUL'], i * 0.01 + 0.001, () => ['DOUBLE']);   // ne compte pas pour SIGNE
  }
  const s = suivi(p, 'SIGNE', T0 + JOUR, competencesDuGabarit);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, new Date(T0 + 9 * 0.01 * JOUR).toISOString());
});

test('I1 — une compétence voisine réinitialisée a emporté des lignes anciennes : la première acquisition n’a plus de date', () => {
  const p = creerProgression();
  repondre(p, 'N1_SIGNE_DEV', justes(10), 0, competencesDuGabarit);     // SIGNE (et DIST) acquises le 01/12
  repondre(p, 'N2_DOUBLE_DEV', justes(10), 2, competencesDuGabarit);    // SIGNE pratiquée par la double
  // Le parent réinitialise DIST : les lignes N1 partent, la fenêtre de SIGNE (dix N2) reste.
  delete p.competences.DIST;
  p.historique = p.historique.filter((t) => !competencesDuGabarit(t.gabarit).includes('DIST'));
  p.effacements = { competences: { DIST: new Date(T0 + 3 * JOUR).toISOString() } };
  const s = suivi(p, 'SIGNE', T0 + 3 * JOUR, competencesDuGabarit);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, null);      // pas le 03/12 : elle l'était depuis le 01/12, on ne le voit plus
  // La compétence réinitialisée elle-même repart d'un historique complet : ses dates restent sûres.
  const q = creerProgression();
  q.effacements = { competences: { 'vec-somme': new Date(T0).toISOString() } };
  const dixieme = repondre(q, 'vec-somme', justes(10), 1);
  assert.equal(suivi(q, 'vec-somme', T0 + 2 * JOUR).acquiseLe, dixieme);
});

test('une réponse que la fenêtre et l’historique ne disent pas de la même façon : on ne tire rien de l’historique', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  p.historique[9].juste = false;   // un fichier retouché : l'historique dit faux, la fenêtre juste
  const s = suivi(p, 'vec-somme', T0 + JOUR);
  assert.equal(s.etat, 'acquise');
  assert.equal(s.acquiseLe, null);
});

// ── Les points mineurs de la relecture que l'on corrige (M1, M7, M8) ─────────────────────────────

test('M1 — le détail échappe un code d’erreur venu du fichier : rien ne devient une balise', () => {
  const html = htmlDUneCompetence({
    nom: 'x',
    suivi: { etat: 'a-revoir', raison: { sorte: 'maitrise-perdue', justes: 9, sur: 10, erreur: '<img src=x onerror=alert(1)>' }, acquiseLe: null, dernierRappel: null },
    bilan: { taux: 0.9, nbTentatives: 10, nbItems: 10, tempsMedian: null, erreurs: {} },
    libelleDe: (c) => String(c),
  });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img/);
});

test('M7 — un code d’erreur qui porte le nom d’une propriété d’objet se compte comme les autres', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', ['constructor', 'toString', 'toString'], 0);
  assert.deepEqual({ ...bilanCompetence(p, 'vec-somme', VECTEURS).erreurs }, { constructor: 1, toString: 2 });
});

test('M8 — une réponse illisible dans la fenêtre (un fichier retouché) ne bloque pas la page', () => {
  const p = creerProgression();
  repondre(p, 'vec-somme', justes(10), 0);
  p.competences['vec-somme'].tentatives[3] = null;
  assert.doesNotThrow(() => suivi(p, 'vec-somme', T0 + JOUR));
  // Les trois lectures de la page passent : l'état, la façon visée, les chiffres.
  assert.equal(faconVisee(p, 'vec-somme'), 'chasse');            // 9 réponses lisibles, toutes justes
  assert.equal(bilanCompetence(p, 'vec-somme', VECTEURS).nbTentatives, 9);
  assert.equal(p.competences['vec-somme'].tentatives.length, 10); // la progression n'est pas touchée
});

test('I1 — une compétence réinitialisée qui ne partage aucun exercice avec celle-ci ne lui retire pas sa date', () => {
  const marque = { competences: { DIST: new Date(T0).toISOString() } };
  // Un vecteur : aucun exercice d'algèbre ne le fait travailler.
  const p = creerProgression();
  p.effacements = marque;
  const dixieme = repondre(p, 'vec-somme', justes(10), 1);
  assert.equal(suivi(p, 'vec-somme', T0 + 2 * JOUR).acquiseLe, dixieme);
  // La double distributivité : elle partage ses exercices avec le signe, pas avec la distributivité.
  const q = creerProgression();
  q.effacements = marque;
  const dixiemeDouble = repondre(q, 'N2_DOUBLE_DEV', justes(10), 1, competencesDuGabarit);
  assert.equal(suivi(q, 'DOUBLE', T0 + 2 * JOUR, competencesDuGabarit).acquiseLe, dixiemeDouble);
  // La compétence réinitialisée elle-même repart d'un historique complet : sa date reste sûre.
  const r = creerProgression();
  r.effacements = marque;
  const dixiemeDist = repondre(r, 'N1_SIGNE_DEV', justes(10), 1, competencesDuGabarit);
  assert.equal(suivi(r, 'DIST', T0 + 2 * JOUR, competencesDuGabarit).acquiseLe, dixiemeDist);
});
