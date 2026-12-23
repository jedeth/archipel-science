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
import { defisDe } from './defis.js';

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

/**
 * Les items de l'historique qui entraînent une compétence, dans l'ordre où ils ont été joués.
 * Reçoit : la progression ; le code de la compétence ; competencesDe, la fonction qui dit quelles
 *          compétences un exercice fait travailler (le graphe de l'algèbre par défaut ; pour les
 *          vecteurs de « Ma séance », tranche E4, l'exercice est sa propre compétence).
 * Renvoie : la liste de ces exercices. Une ligne sans gabarit lisible (un fichier retouché) n'y
 * entre pas.
 */
function itemsDe(progression, code, competencesDe = competencesDuGabarit) {
  return (progression.historique ?? []).filter((t) => typeof t?.gabarit === 'string' && competencesDe(t.gabarit).includes(code));
}

/**
 * Le bilan d'une compétence.
 * Reçoit : la progression, le code de la compétence, et (tranche E4) la fonction des compétences
 * d'un exercice (celle du graphe de l'algèbre si on ne la donne pas).
 * Renvoie : { taux, maitrisee, nbTentatives } tels que l'engin les voit (sur
 * la fenêtre glissante), plus, sur l'historique : nbItems, la répartition des
 * erreurs par code (une erreur sans code compte comme CALCUL) et le temps
 * médian en secondes entières (null s'il n'y a aucun item).
 */
export function bilanCompetence(progression, code, competencesDe = competencesDuGabarit) {
  const { taux, maitrisee, nbTentatives } = etatCompetence(progressionLisible(progression, code), code);
  const items = itemsDe(progression, code, competencesDe);
  // On compte dans une Map, pas dans un objet : un code venu du fichier qui porte le nom d'une
  // propriété que tout objet possède déjà (« constructor », « toString ») y serait lu comme une
  // fonction, et le compte deviendrait absurde (relecture d'E4, M7).
  const compte = new Map();
  for (const t of items) {
    if (t.juste) continue;
    const c = t.code ?? 'CALCUL';
    compte.set(c, (compte.get(c) ?? 0) + 1);
  }
  // Object.fromEntries : de la Map, un objet { code: nombre }, dans l'ordre où les codes sont apparus.
  const erreurs = Object.fromEntries(compte);
  const m = mediane(items.map((t) => t.temps).filter(Number.isFinite));
  return { taux, maitrisee, nbTentatives, nbItems: items.length, erreurs, tempsMedian: m === null ? null : Math.round(m / 1000) };
}

/**
 * La courbe de maîtrise : pour chaque item de la compétence, le taux de
 * réussite sur les dix derniers (la taille de la fenêtre de l'engin). C'est
 * ce que la page parent dessine pour voir si ça monte.
 * Reçoit : la progression, le code, la taille de fenêtre, et (tranche E4) la fonction des
 *          compétences d'un exercice (celle du graphe de l'algèbre si on ne la donne pas).
 * Renvoie : [{ date, taux }], dans l'ordre des dates.
 */
export function courbeMaitrise(progression, code, fenetre = CONFIG.TAILLE_FENETRE, competencesDe = competencesDuGabarit) {
  const items = itemsDe(progression, code, competencesDe).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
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
 * La progression telle que la page du parent la lit pour une compétence : la même, sauf que la
 * fenêtre de cette compétence perd ses réponses illisibles (une entrée qui n'est pas un objet,
 * dans un fichier retouché). Sans cela, la règle de l'engin (etatCompetence) s'arrêterait sur
 * elle, et toute la page du parent avec (relecture d'E4, M8).
 * Reçoit : la progression et le code.
 * Renvoie : la même progression si la fenêtre est propre ; sinon une copie dont seule cette
 * fenêtre change (la progression reçue n'est jamais modifiée).
 */
function progressionLisible(progression, code) {
  const fenetre = progression.competences?.[code]?.tentatives;
  if (!Array.isArray(fenetre)) return progression;
  const propres = fenetre.filter((t) => t !== null && typeof t === 'object');
  if (propres.length === fenetre.length) return progression;
  // Les « ... » recopient les autres champs : seule la liste des tentatives est remplacée.
  return { ...progression, competences: { ...progression.competences, [code]: { ...progression.competences[code], tentatives: propres } } };
}

// Ce que rend le rejeu quand l'historique ne raconte pas la fenêtre : on n'en tire rien.
const REJEU_MUET = Object.freeze({ aEteAcquise: false, finitAcquise: false, acquiseLe: null, dernierRappel: null });

/**
 * Deux compétences ont-elles un exercice en commun (un gabarit de l'appli qui les fait travailler
 * toutes les deux, comme la double distributivité pour DOUBLE et SIGNE) ?
 * Reçoit : deux codes. Renvoie : vrai ou faux. Un vecteur n'en partage jamais : aucun gabarit de
 * l'appli ne le fait travailler.
 */
function partagentUnExercice(a, b) {
  return TOUS_GABARITS.some((g) => {
    const codes = competencesDuGabarit(g.id);
    return codes.includes(a) && codes.includes(b);
  });
}

/**
 * L'historique est-il sûrement complet pour cette compétence, depuis sa toute première réponse ?
 * Il ne l'est plus si l'historique a déjà atteint sa taille (CONFIG.TAILLE_HISTORIQUE : les
 * plus anciennes réponses en sont sorties), ou si le parent a réinitialisé une AUTRE compétence
 * qui partage des exercices avec celle-ci (le serveur a alors retiré ces exercices de
 * l'historique, alors qu'ils avaient compté pour elle aussi).
 * Reçoit : la progression et le code. Renvoie : vrai ou faux.
 */
function historiqueComplet(progression, code) {
  if ((progression.historique ?? []).length >= CONFIG.TAILLE_HISTORIQUE) return false;
  const marques = progression.effacements?.competences;
  if (marques === null || typeof marques !== 'object') return true;
  return Object.keys(marques).every((c) => c === code || !partagentUnExercice(c, code));
}

/**
 * Rejoue l'historique d'une compétence, réponse après réponse, avec une fenêtre qui glisse comme
 * celle de l'engin, pour savoir ce que la fenêtre actuelle a oublié : la compétence a-t-elle été
 * acquise, quand, et où sont les rappels.
 * Reçoit : la progression, le code, la fonction qui dit quelles compétences un exercice de
 *          l'historique fait travailler (competencesDe(gabarit) → liste de codes), et la vraie
 *          fenêtre de la compétence (ses dix dernières réponses, celles que l'engin regarde).
 * Renvoie : { aEteAcquise, finitAcquise, acquiseLe, dernierRappel } :
 *   aEteAcquise  : vrai si la règle de l'engin l'a dite acquise à un moment du rejeu ;
 *   finitAcquise : vrai si elle l'est encore après la dernière réponse rejouée ;
 *   acquiseLe    : la date de la réponse qui l'a fait passer à « acquise », la DERNIÈRE fois
 *                  (null si cette réponse n'a pas de date lisible, si on ne peut pas savoir
 *                  qu'elle ne l'était pas déjà avant, ou si cela n'est jamais arrivé) ;
 *   dernierRappel : { date, jours, reussi } pour la dernière réponse donnée au moins
 *                  CONFIG.RAPPEL_JOURS jours après la précédente, la compétence étant acquise
 *                  juste avant elle ; null s'il n'y en a pas.
 * L'historique est dans l'ordre où les réponses ont été données : l'engin ajoute à la fin, et la
 * réunion de deux copies d'un même compte le retrie par date (reunirReponses, adaptatif.js).
 *
 * Trois précautions, trouvées par la relecture d'E4 :
 *  · Un exercice de l'historique n'a pas toujours compté pour toutes les compétences de son
 *    gabarit : joué « hors du sentier » (choisirItemGeste, adaptatif.js), il ne compte que pour
 *    le geste choisi. L'historique ne le dit pas ; la vraie fenêtre, si : depuis sa plus ancienne
 *    réponse, une ligne qui n'y est pas n'a pas compté pour cette compétence, on l'écarte.
 *  · La fin du rejeu doit retrouver la vraie fenêtre. Sinon (le parent a réinitialisé une
 *    compétence voisine, et le serveur a retiré des lignes que la fenêtre garde), l'historique ne
 *    raconte pas cette compétence : on n'en tire rien (REJEU_MUET).
 *  · Quand l'historique n'est pas complet (historiqueComplet), le rejeu part d'une fenêtre vide
 *    alors que la vraie ne l'était pas : la PREMIÈRE fois que sa fenêtre est pleine, il ne sait
 *    pas si la compétence était déjà acquise avant. Une acquisition trouvée à ce moment-là n'a
 *    donc pas de date. Les suivantes, si : sa fenêtre est alors la vraie.
 */
function rejouer(progression, code, competencesDe, fenetre) {
  // Les exercices de l'historique qui font travailler cette compétence, d'après leur gabarit.
  const duGabarit = (progression.historique ?? []).filter((t) => typeof t?.gabarit === 'string' && competencesDe(t.gabarit).includes(code));
  // Depuis la plus ancienne réponse datée de la vraie fenêtre, seules comptent celles qui y sont.
  // (Math.min d'une liste vide vaut Infinity : sans date lisible, on ne peut rien écarter.)
  const datesDeLaFenetre = new Set(fenetre.map((t) => t?.date));
  const debut = Math.min(...fenetre.map((t) => Date.parse(t?.date)).filter(Number.isFinite));
  const items = duGabarit.filter((t) => !(Date.parse(t.date) >= debut) || datesDeLaFenetre.has(t.date));
  // Le garde-fou : les dernières lignes rejouées sont-elles les dernières réponses de la fenêtre ?
  const n = Math.min(items.length, fenetre.length);
  const fin = items.slice(items.length - n);
  const coherent = fin.every((t, i) => {
    const vraie = fenetre[fenetre.length - n + i];
    return vraie?.date === t.date && vraie?.juste === t.juste;
  });
  if (!coherent) return REJEU_MUET;
  const complet = historiqueComplet(progression, code);
  const glissante = [];
  let avant = false;             // acquise juste avant la réponse qu'on rejoue ?
  let aEteAcquise = false;
  let acquiseLe = null;
  let dernierRappel = null;
  let datePrecedente = NaN;      // NaN : pas de réponse précédente (ou une date illisible)
  items.forEach((t, rang) => {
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
    if (acquise && !avant) {
      // La première fenêtre pleine d'un historique incomplet : acquise, oui ; depuis quand, on ne
      // sait pas (voir plus haut).
      const datable = Number.isFinite(date) && (rang !== CONFIG.TAILLE_FENETRE - 1 || complet);
      acquiseLe = datable ? t.date : null;
    }
    if (acquise) aEteAcquise = true;
    avant = acquise;
    datePrecedente = date;
  });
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
 *   acquiseLe : la date de la dernière acquisition, ou null (jamais acquise ; ou on ne peut pas
 *     la dater : plus ancienne que l'historique, ou un historique qui ne raconte pas la fenêtre) ;
 *   dernierRappel : voir rejouer ;
 *   joursSansPratique : jours entiers depuis la dernière réponse (null si jamais vue).
 * Ce qui décide d'« acquise aujourd'hui », c'est la fenêtre de l'engin, pas le rejeu : c'est elle
 * qu'il regarde pour choisir les exercices.
 */
export function suiviDUneCompetence(progression, code, competencesDe, maintenant) {
  if (!Number.isFinite(maintenant)) {
    throw new TypeError("suiviDUneCompetence : il faut l'instant présent, en millisecondes, donné par celui qui appelle");
  }
  const lisible = progressionLisible(progression, code);   // sans les réponses illisibles
  const fenetre = lisible.competences?.[code]?.tentatives ?? [];
  if (fenetre.length === 0) return { etat: 'jamais-vue', raison: null, acquiseLe: null, dernierRappel: null, joursSansPratique: null };
  const rejeu = rejouer(lisible, code, competencesDe, fenetre);
  const joursSansPratique = joursDepuisLaDerniere(fenetre, maintenant);
  const commun = { dernierRappel: rejeu.dernierRappel, joursSansPratique };
  if (etatCompetence(lisible, code).maitrisee) {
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
  const lisible = progressionLisible(progression, code);   // sans les réponses illisibles
  if (etatCompetence(lisible, code).maitrisee) return 'hasard';
  return modeAdmis(admises, modeSouhaite(lisible, [code], HASARD_INUTILE));
}

// ── Les phrases de la page (tranche E4) ──────────────────────────────────────

// Le mot de chaque état, tel que la page l'écrit.
const MOTS_DES_ETATS = { 'jamais-vue': 'jamais vue', 'en-cours': 'en cours', acquise: 'acquise', 'a-revoir': 'à revoir' };
// Le nom de chaque façon de répondre, tel que la page l'écrit après « en ce moment : ».
export const NOMS_DES_FACONS = { trous: 'les cases', tuiles: 'les tuiles', chasse: 'la chasse', hasard: 'au hasard' };

// Le jour et le mois d'une date, toujours à l'heure de Paris (là où vit la famille), quelle que
// soit l'heure de la machine qui calcule.
const JOUR_ET_MOIS = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', timeZone: 'Europe/Paris' });

/**
 * Le jour et le mois d'une date : « 12/12 ».
 * Reçoit : une date écrite (« 2026-12-12T08:00:00.000Z »). Renvoie : « 12/12 », ou null si elle
 * ne se lit pas.
 */
export function jourEtMois(iso) {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? JOUR_ET_MOIS.format(new Date(ms)) : null;
}

/**
 * Le nombre et le mot, accordé : « 1 jour », « 5 jours ».
 * Reçoit : le nombre, le mot au singulier et le mot au pluriel.
 * Renvoie : le texte ; le pluriel à partir de 2, comme le veut le français (« 0 juste », « 1 jour »).
 */
function nombreEt(n, singulier, pluriel) {
  return `${n} ${n > 1 ? pluriel : singulier}`;
}

/**
 * Ce que la page écrit d'un suivi (conception E4, § 1).
 * Reçoit : un suivi (ce que rend suiviDUneCompetence), et la fonction qui donne le libellé d'une
 *          erreur à partir de son code.
 * Renvoie : { mot, classe, detail } : le mot de l'état (« à revoir »), la classe CSS qui le
 * colore (« etat-a-revoir »), et la phrase qui l'explique, en texte simple (vide s'il n'y a rien
 * à dire). C'est à celui qui l'écrit dans la page de l'échapper.
 */
export function phrasesDuSuivi(suivi, libelleDe) {
  const date = jourEtMois(suivi.acquiseLe);
  const morceaux = [];
  if (suivi.etat === 'acquise' && date) morceaux.push(`Acquise le ${date}.`);
  if (suivi.etat === 'a-revoir') {
    const r = suivi.raison;
    const pourquoi = r.sorte === 'sans-pratique'
      ? `Pas pratiquée depuis ${nombreEt(r.jours, 'jour', 'jours')}`
      : r.erreur
        ? `Une erreur nommée parmi les ${CONFIG.FENETRE_SANS_ERREUR} dernières (${libelleDe(r.erreur)}) : la maîtrise s’est perdue`
        : `${nombreEt(r.justes, 'juste', 'justes')} sur les ${r.sur} dernières : la maîtrise s’est perdue`;
    morceaux.push(`${pourquoi}${date ? ` (acquise le ${date})` : ''}.`);
  }
  const rappel = suivi.dernierRappel;
  if (rappel) {
    morceaux.push(`Dernier rappel : ${rappel.reussi ? 'réussi' : 'raté'} le ${jourEtMois(rappel.date)}, après ${nombreEt(rappel.jours, 'jour', 'jours')} sans la pratiquer.`);
  }
  return { mot: MOTS_DES_ETATS[suivi.etat], classe: `etat-${suivi.etat}`, detail: morceaux.join(' ') };
}

/**
 * Le libellé d'une erreur, cherché dans plusieurs tables, la première d'abord.
 * Reçoit : le code (il vient de la progression de l'enfant : il peut être n'importe quoi), puis
 *          les tables { CODE: libellé }.
 * Renvoie : le libellé de la première table qui a ce code EN PROPRE (Object.hasOwn : pas ce que
 * tout objet hérite, comme « constructor »), sinon le code lui-même, écrit en texte.
 */
export function libelleDansLesTables(code, ...tables) {
  for (const table of tables) {
    if (typeof code === 'string' && Object.hasOwn(table, code)) return table[code];
  }
  return String(code);
}

/**
 * Le bilan d'une liste de compétences, en haut de la section : combien dans chaque état.
 * Reçoit : des suivis. Renvoie : « 3 acquises · 4 en cours · 1 à revoir · 1 jamais vue ».
 */
export function bilanDesEtats(suivis) {
  const combien = (etat) => suivis.filter((s) => s.etat === etat).length;
  return [
    nombreEt(combien('acquise'), 'acquise', 'acquises'),
    `${combien('en-cours')} en cours`,
    `${combien('a-revoir')} à revoir`,
    nombreEt(combien('jamais-vue'), 'jamais vue', 'jamais vues'),
  ].join(' · ');
}

/**
 * Le HTML d'une compétence dans la page du parent : son nom et son état, ses chiffres (justes
 * sur la fenêtre, temps médian, façon visée), la phrase de son état, ses erreurs nommées (les
 * plus fréquentes d'abord) et sa courbe.
 * Reçoit : { nom, suivi, bilan, libelleDe, facon, courbe } : le nom de la compétence ; son suivi
 *          (suiviDUneCompetence) ; son bilan (bilanCompetence) ; la fonction des libellés
 *          d'erreurs ; la façon visée (faconVisee), ou rien pour ne pas la montrer ; la courbe,
 *          déjà en SVG (dessinerCourbe).
 * Renvoie : une chaîne HTML. Tout texte qui peut venir d'un fichier (un code d'erreur inconnu,
 * par exemple) est échappé : rien de ce qui est dans la progression ne devient une balise.
 * Une compétence jamais vue n'a ni chiffres ni courbe ; une compétence sans exercice dans
 * l'historique (bilan.nbItems à 0) n'a pas de courbe.
 */
export function htmlDUneCompetence({ nom, suivi, bilan, libelleDe, facon = null, courbe = '' }) {
  const p = phrasesDuSuivi(suivi, libelleDe);
  let html = `<div class="competence-parent ${p.classe}"><div class="ligne"><span class="nom">${echapperHtml(nom)}</span><span class="mot-etat">${p.mot}</span></div>`;
  if (suivi.etat !== 'jamais-vue') {
    // Les réussites sur la fenêtre de l'engin, pas un pourcentage abstrait.
    const chiffres = [bilan.nbTentatives === 0 ? 'pas encore' : `${Math.round(bilan.taux * bilan.nbTentatives)} / ${bilan.nbTentatives}`];
    if (bilan.tempsMedian !== null) chiffres.push(`${bilan.tempsMedian} s en médiane`);
    if (facon) chiffres.push(`en ce moment : ${NOMS_DES_FACONS[facon]}`);
    html += `<p class="chiffres">${chiffres.join(' · ')}</p>`;
  }
  if (p.detail) html += `<p class="detail">${echapperHtml(p.detail)}</p>`;
  // Les erreurs les plus fréquentes d'abord : c'est ce qu'on travaille.
  const erreurs = Object.entries(bilan.erreurs).sort((a, b) => b[1] - a[1]).map(([code, n]) => `${echapperHtml(libelleDe(code))} × ${n}`).join(', ');
  if (erreurs) html += `<p class="erreurs">${erreurs}</p>`;
  // La courbe se dessine avec l'historique : sans exercice dedans (jamais vue, ou acquise avant
  // les 200 derniers), elle serait vide ; on ne la montre pas.
  if (suivi.etat !== 'jamais-vue' && bilan.nbItems !== 0) html += courbe;
  return `${html}</div>`;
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
