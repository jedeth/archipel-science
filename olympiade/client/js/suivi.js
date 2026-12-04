// client/js/suivi.js — le calcul du suivi, pour la page parent.
//
// Rôle : à partir d'une progression (la même structure que celle de
// l'enfant), calculer ce que le brief réserve au parent (§10) : le taux sur
// la fenêtre, la répartition des erreurs par type, le temps de réponse
// médian, la courbe de maîtrise dans le temps, le résumé d'un élève. Tout
// est pur et testé en Node ; la seule sortie « visuelle » est une chaîne SVG.
// L'historique étant borné (CONFIG.TAILLE_HISTORIQUE), erreurs, temps et
// courbe portent sur ces derniers items, et la page le dit.
// À lire après defi.js.

import { TOUS_GABARITS, competencesDuGabarit } from './graphe.js';
import { CONFIG, etatCompetence } from './adaptatif.js';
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
