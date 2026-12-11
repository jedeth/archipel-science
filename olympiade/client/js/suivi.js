// client/js/suivi.js — le calcul du suivi, pour la page parent.
//
// Rôle : à partir d'une progression (la même structure que celle de
// l'enfant), calculer ce que le brief réserve au parent (§10) : le taux sur
// la fenêtre, la répartition des erreurs par type, le temps de réponse
// médian, la courbe de maîtrise dans le temps, le résumé d'un élève. Tout
// est pur et testé en Node ; la seule sortie « visuelle » est une chaîne SVG.
// L'historique étant borné (CONFIG.TAILLE_HISTORIQUE), erreurs, temps et
// courbe portent sur ces derniers items, et la page le dit.
// Depuis la tranche E4 (11/12/2026, conception
// docs/superpowers/specs/2026-12-11-e4-page-parent-design.md) : les quatre
// états d'une compétence (jamais vue, en cours, acquise, à revoir), la date où
// elle a été acquise, le dernier rappel et la façon de répondre visée.
// À lire après defi.js.

import { TOUS_GABARITS, competencesDuGabarit } from './graphe.js';
import { CONFIG, MODES, etatCompetence } from './adaptatif.js';
// Le choix de la façon de répondre, tel que l'engin le fait : dans le cœur commun à l'appli et
// au jeu (l'appli ne les réexporte pas, elle les enrobe).
import { CODES_GENERIQUES, modeSouhaite, modeAdmis } from '../../../commun/adaptatif.js';
import { nombreMaitrisees, TOTAL_CATALOGUE } from './creature.js';
import { defisDe } from './defi.js';

// Les compétences d'un gabarit, par son identifiant, viennent du graphe
// (toutes familles réunies) ; on la réexporte pour les tests et parent.js.
export { competencesDuGabarit };

/**
 * Les compétences qu'une réinitialisation emporte avec elle : celles que les
 * mêmes gabarits entraînent. Effacer les exercices de « la distributivité »
 * retire aussi des items à « le signe devant la parenthèse », puisque les
 * gabarits du niveau 1 travaillent les deux. La page le dit avant d'agir.
 * Reçoit : un code de compétence. Renvoie : les autres codes, sans doublon.
 */
export function competencesVoisines(code) {
  const voisines = new Set();
  for (const g of TOUS_GABARITS) {
    if (!g.competences.includes(code)) continue;
    for (const c of g.competences) if (c !== code) voisines.add(c);
  }
  return [...voisines];
}

/**
 * Échappe ce qui vient d'un fichier avant de le mettre dans du HTML : un
 * code d'erreur ou une suggestion viennent de la progression de l'enfant,
 * qui peut l'avoir importée ; rien de ce qu'il écrit ne doit devenir une
 * balise dans la page du parent.
 * Reçoit : n'importe quoi. Renvoie : du texte sûr (vide si c'est vide).
 */
export function echapperHtml(valeur) {
  return String(valeur ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/**
 * La médiane d'une liste de nombres : la valeur du milieu une fois triée (la
 * moyenne des deux du milieu si la liste est paire). Plus juste que la
 * moyenne pour un temps de réponse, qu'une seule longue hésitation fausse.
 * Reçoit : une liste de nombres. Renvoie : un nombre, ou null si elle est vide.
 */
export function mediane(valeurs) {
  if (valeurs.length === 0) return null;
  const triees = [...valeurs].sort((a, b) => a - b);
  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 === 1 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
}

/** Les items de l'historique qui entraînent une compétence, dans l'ordre où ils ont été joués. */
function itemsDe(progression, code) {
  return (progression.historique ?? []).filter((t) => competencesDuGabarit(t.gabarit).includes(code));
}

/**
 * Le bilan d'une compétence.
 * Reçoit : la progression et le code de la compétence.
 * Renvoie : { taux, maitrisee, nbTentatives } tels que l'engin les voit (sur
 * la fenêtre glissante), plus, sur l'historique : nbItems, la répartition des
 * erreurs par code (une erreur sans code compte comme CALCUL) et le temps
 * médian en secondes entières (null s'il n'y a aucun item).
 */
export function bilanCompetence(progression, code) {
  const { taux, maitrisee, nbTentatives } = etatCompetence(progression, code);
  const items = itemsDe(progression, code);
  const erreurs = {};
  for (const t of items) {
    if (t.juste) continue;
    const c = t.code ?? 'CALCUL';
    erreurs[c] = (erreurs[c] ?? 0) + 1;
  }
  const m = mediane(items.map((t) => t.temps).filter(Number.isFinite));
  return { taux, maitrisee, nbTentatives, nbItems: items.length, erreurs, tempsMedian: m === null ? null : Math.round(m / 1000) };
}

/**
 * La courbe de maîtrise : pour chaque item de la compétence, le taux de
 * réussite sur les dix derniers (la taille de la fenêtre de l'engin). C'est
 * ce que la page parent dessine pour voir si ça monte.
 * Reçoit : la progression, le code, et la taille de fenêtre.
 * Renvoie : [{ date, taux }], dans l'ordre des dates.
 */
export function courbeMaitrise(progression, code, fenetre = CONFIG.TAILLE_FENETRE) {
  const items = itemsDe(progression, code).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return items.map((t, i) => {
    const tranche = items.slice(Math.max(0, i - fenetre + 1), i + 1);
    return { date: t.date, taux: tranche.filter((x) => x.juste).length / tranche.length };
  });
}

// ── Les quatre états (tranche E4) ────────────────────────────────────────────

// Un jour, en millisecondes.
const JOUR_MS = 24 * 60 * 60 * 1000;

/**
 * Le nombre de jours entiers depuis la dernière réponse de la fenêtre.
 * Reçoit : les réponses de la fenêtre, et l'instant présent (en millisecondes).
 * Renvoie : un entier ≥ 0, arrondi vers le bas (2 jours et 23 heures : 2) ; 0 si aucune date ne
 * se lit (comme l'engin : on ne sait pas, on ne compte pas) ou si la dernière est dans le futur
 * (l'horloge d'un appareil en avance).
 */
function joursDepuisLaDerniere(fenetre, maintenant) {
  const dates = fenetre.map((t) => Date.parse(t.date)).filter(Number.isFinite);
  if (dates.length === 0) return 0;
  // Math.max(...dates) : la plus récente ; Math.max(0, …) : jamais moins de zéro.
  return Math.max(0, Math.floor((maintenant - Math.max(...dates)) / JOUR_MS));
}

/**
 * Rejoue l'historique d'une compétence, réponse après réponse, avec une fenêtre qui glisse comme
 * celle de l'engin, pour savoir ce que la fenêtre actuelle a oublié : la compétence a-t-elle été
 * acquise, quand, et où sont les rappels.
 * Reçoit : la progression, le code, et la fonction qui dit quelles compétences un exercice de
 *          l'historique fait travailler (competencesDe(gabarit) → liste de codes).
 * Renvoie : { aEteAcquise, finitAcquise, acquiseLe, dernierRappel } :
 *   aEteAcquise  : vrai si la règle de l'engin l'a dite acquise à un moment du rejeu ;
 *   finitAcquise : vrai si elle l'est encore après la dernière réponse rejouée ;
 *   acquiseLe    : la date de la réponse qui l'a fait passer à « acquise », la DERNIÈRE fois
 *                  (null si cette réponse n'a pas de date lisible, ou si cela n'est jamais arrivé) ;
 *   dernierRappel : { date, jours, reussi } pour la dernière réponse donnée au moins
 *                  CONFIG.RAPPEL_JOURS jours après la précédente, la compétence étant acquise
 *                  juste avant elle ; null s'il n'y en a pas.
 * L'historique est dans l'ordre où les réponses ont été données : l'engin ajoute à la fin, et la
 * réunion de deux copies d'un même compte le retrie par date (reunirReponses, adaptatif.js).
 */
function rejouer(progression, code, competencesDe) {
  // Les exercices de l'historique qui font travailler cette compétence, et eux seuls.
  const items = (progression.historique ?? []).filter((t) => typeof t?.gabarit === 'string' && competencesDe(t.gabarit).includes(code));
  const glissante = [];
  let avant = false;             // acquise juste avant la réponse qu'on rejoue ?
  let aEteAcquise = false;
  let acquiseLe = null;
  let dernierRappel = null;
  let datePrecedente = NaN;      // NaN : pas de réponse précédente (ou une date illisible)
  for (const t of items) {
    const date = Date.parse(t.date);
    // L'écart avec la réponse précédente, en jours ; NaN si l'une des deux dates ne se lit pas,
    // et une comparaison avec NaN est toujours fausse : pas de rappel.
    const ecart = (date - datePrecedente) / JOUR_MS;
    if (avant && ecart >= CONFIG.RAPPEL_JOURS) {
      dernierRappel = { date: t.date, jours: Math.floor(ecart), reussi: t.juste === true };
    }
    // La fenêtre qui glisse : on ajoute la réponse, on retire la plus ancienne au-delà de la taille.
    glissante.push({ juste: t.juste, code: t.code });
    if (glissante.length > CONFIG.TAILLE_FENETRE) glissante.shift();
    // La règle de l'engin, appelée telle quelle sur une progression réduite à cette fenêtre.
    const acquise = etatCompetence({ competences: { [code]: { tentatives: glissante } } }, code).maitrisee;
    if (acquise && !avant) acquiseLe = Number.isFinite(date) ? t.date : null;
    if (acquise) aEteAcquise = true;
    avant = acquise;
    datePrecedente = date;
  }
  return { aEteAcquise, finitAcquise: avant, acquiseLe, dernierRappel };
}

/**
 * Pourquoi une compétence acquise un jour ne l'est plus : la règle de l'engin dit « au moins
 * SEUIL_MAITRISE justes sur la fenêtre, et aucune erreur nommée dans les FENETRE_SANS_ERREUR
 * dernières » ; c'est l'une des deux moitiés qui manque.
 * Reçoit : les réponses de la fenêtre.
 * Renvoie : { sorte: 'maitrise-perdue', justes, sur, erreur } : erreur est le code de l'erreur
 * nommée la plus récente parmi les dernières si les justes suffisent, null sinon.
 */
function raisonDeLaPerte(fenetre) {
  const justes = fenetre.filter((t) => t.juste).length;
  let erreur = null;
  if (justes >= CONFIG.SEUIL_MAITRISE) {
    // .slice(-n) : les n dernières ; .reverse() pour trouver la plus récente d'abord.
    const nommee = fenetre.slice(-CONFIG.FENETRE_SANS_ERREUR).reverse().find((t) => !t.juste && !CODES_GENERIQUES.includes(t.code));
    erreur = nommee?.code ?? null;
  }
  return { sorte: 'maitrise-perdue', justes, sur: fenetre.length, erreur };
}

/**
 * Le suivi d'une compétence, pour la page du parent (conception E4, § 2).
 * Reçoit : la progression ;
 *          le code de la compétence (« DIST », « vec-somme ») ;
 *          competencesDe : la fonction qui dit quelles compétences un exercice de l'historique
 *            fait travailler (l'algèbre : competencesDuGabarit ; les vecteurs : l'exercice est
 *            sa propre compétence) ;
 *          maintenant : l'instant présent, un NOMBRE de millisecondes (Date.now()), donné par la
 *            page : cette fonction ne lit pas l'horloge, ce qui permet de l'essayer à toute date.
 * Renvoie : { etat, raison, acquiseLe, dernierRappel, joursSansPratique } :
 *   etat : 'jamais-vue' (fenêtre vide) | 'acquise' | 'a-revoir' | 'en-cours' ;
 *   raison, pour « à revoir » seulement : { sorte: 'sans-pratique', jours } (acquise, mais pas
 *     pratiquée depuis CONFIG.RAPPEL_JOURS jours ou plus) ou { sorte: 'maitrise-perdue', justes,
 *     sur, erreur } (acquise un jour, plus aujourd'hui) ;
 *   acquiseLe : la date de la dernière acquisition, ou null (jamais acquise, ou plus ancienne
 *     que l'historique) ;
 *   dernierRappel : voir rejouer ;
 *   joursSansPratique : jours entiers depuis la dernière réponse (null si jamais vue).
 * Ce qui décide d'« acquise aujourd'hui », c'est la fenêtre de l'engin, pas le rejeu : c'est elle
 * qu'il regarde pour choisir les exercices.
 */
export function suiviDUneCompetence(progression, code, competencesDe, maintenant) {
  if (!Number.isFinite(maintenant)) {
    throw new TypeError("suiviDUneCompetence : il faut l'instant présent, en millisecondes, donné par celui qui appelle");
  }
  const fenetre = progression.competences?.[code]?.tentatives ?? [];
  if (fenetre.length === 0) return { etat: 'jamais-vue', raison: null, acquiseLe: null, dernierRappel: null, joursSansPratique: null };
  const rejeu = rejouer(progression, code, competencesDe);
  const joursSansPratique = joursDepuisLaDerniere(fenetre, maintenant);
  const commun = { dernierRappel: rejeu.dernierRappel, joursSansPratique };
  if (etatCompetence(progression, code).maitrisee) {
    // La date n'est sûre que si le rejeu finit, lui aussi, sur une compétence acquise : sinon
    // l'historique ne remonte plus jusqu'au moment où elle l'est devenue.
    const acquiseLe = rejeu.finitAcquise ? rejeu.acquiseLe : null;
    if (joursSansPratique >= CONFIG.RAPPEL_JOURS) {
      return { etat: 'a-revoir', raison: { sorte: 'sans-pratique', jours: joursSansPratique }, acquiseLe, ...commun };
    }
    return { etat: 'acquise', raison: null, acquiseLe, ...commun };
  }
  if (rejeu.aEteAcquise) return { etat: 'a-revoir', raison: raisonDeLaPerte(fenetre), acquiseLe: rejeu.acquiseLe, ...commun };
  return { etat: 'en-cours', raison: null, acquiseLe: null, ...commun };
}

// Un hasard qui refuse de servir : modeSouhaite ne l'appelle que pour une compétence acquise, et
// faconVisee répond « hasard » avant d'en arriver là.
const HASARD_INUTILE = { choisir() { throw new Error('faconVisee : le hasard ne devait pas être appelé'); } };

/**
 * La façon de répondre que l'engin vise en ce moment pour une compétence (conception E4, § 1).
 * Reçoit : la progression, le code, et les façons que la compétence admet (toutes par défaut ;
 *          la distance de « Ma séance » n'admet pas les tuiles).
 * Renvoie : 'trous' | 'tuiles' | 'chasse', ou 'hasard' pour une compétence acquise (l'engin
 * tire alors l'une des façons admises au hasard, à chaque exercice).
 */
export function faconVisee(progression, code, admises = MODES) {
  if (etatCompetence(progression, code).maitrisee) return 'hasard';
  return modeAdmis(admises, modeSouhaite(progression, [code], HASARD_INUTILE));
}

/**
 * Le résumé d'un élève, en haut de son onglet.
 * Reçoit : la progression (même incomplète : un compte neuf passe sans erreur).
 * Renvoie : { nom, stade, maitrisees, total, niveauxOuverts, derniereSession, records }.
 */
export function resumeEleve(progression) {
  const creature = progression.creature ?? { nom: null, stade: 0 };
  return {
    nom: creature.nom ?? null,
    stade: Number.isInteger(creature.stade) ? creature.stade : 0,
    maitrisees: nombreMaitrisees(progression),
    total: TOTAL_CATALOGUE,
    niveauxOuverts: [...(progression.niveauxOuverts ?? [1])].sort((a, b) => a - b),
    derniereSession: progression.sessions?.at(-1) ?? null,
    records: defisDe(progression).records,
  };
}

/**
 * Le résumé de la physique, pour la page parent (tranche 11, version minimale :
 * la page complète est l'étape 6 du brief).
 * Reçoit : la progression. Renvoie : { exercices: [{ id, tentatives, sansFaute,
 *   detours (ou null) }], detours: le total, gesteDetours: { code, nombre } du geste
 *   qui provoque le plus de détours, ou null }. Une progression sans physique
 *   donne des listes vides.
 */
export function resumePhysique(progression) {
  const exercices = Object.entries(progression.physique?.exercices ?? {}).map(([id, e]) => ({
    id, tentatives: e.tentatives ?? 0, sansFaute: e.sans_faute ?? 0, detours: e.detours ?? null,
  }));
  const parGeste = progression.physique?.detours_par_geste ?? {};
  let gesteDetours = null;
  for (const [code, nombre] of Object.entries(parGeste)) {
    if (gesteDetours === null || nombre > gesteDetours.nombre) gesteDetours = { code, nombre };
  }
  const detours = Object.values(parGeste).reduce((a, b) => a + b, 0);
  return { exercices, detours, gesteDetours };
}

/**
 * La courbe en SVG, sans bibliothèque : une ligne brisée, le dernier point
 * marqué, un repère en pointillés au seuil de maîtrise (8 sur 10), et un
 * libellé accessible. Un seul point : pas de ligne, juste le point. Aucun
 * point : un SVG vide avec son libellé.
 * Reçoit : les points de courbeMaitrise, et la taille voulue.
 * Renvoie : une chaîne SVG.
 */
export function dessinerCourbe(points, { largeur = 300, hauteur = 80 } = {}) {
  if (points.length === 0) return `<svg class="courbe" viewBox="0 0 ${largeur} ${hauteur}" role="img" aria-label="Pas encore de tentative"></svg>`;
  const marge = 8;
  // Les abscisses se répartissent sur la largeur ; un point seul se met au milieu.
  const x = (i) => (points.length === 1 ? largeur / 2 : marge + ((largeur - 2 * marge) * i) / (points.length - 1));
  // Un taux de 1 est en haut, 0 en bas (l'axe des y descend en SVG).
  const y = (taux) => hauteur - marge - taux * (hauteur - 2 * marge);
  const coords = points.map((p, i) => `${x(i).toFixed(1)},${y(p.taux).toFixed(1)}`);
  const dernier = points.at(-1);
  const pourcent = Math.round(dernier.taux * 100);
  const ligne = points.length > 1 ? `<polyline class="trace" points="${coords.join(' ')}"/>` : '';
  return `<svg class="courbe" viewBox="0 0 ${largeur} ${hauteur}" role="img" aria-label="Courbe de maîtrise : ${points.length} tentative${points.length > 1 ? 's' : ''}, dernier taux ${pourcent} %">`
    + `<line class="repere" x1="${marge}" y1="${y(0.8).toFixed(1)}" x2="${largeur - marge}" y2="${y(0.8).toFixed(1)}"/>`
    + ligne
    + `<circle class="point" cx="${x(points.length - 1).toFixed(1)}" cy="${y(dernier.taux).toFixed(1)}" r="4"/>`
    + `</svg>`;
}
