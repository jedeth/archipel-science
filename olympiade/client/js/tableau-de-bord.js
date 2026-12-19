// client/js/tableau-de-bord.js — le tableau de bord du parent (19/12/2026, V2-F, première tranche).
//
// Rôle : dire en un coup d'œil, pour un enfant, sa semaine et où il en est. C'est le haut de
// l'onglet de chaque enfant sur la page du parent ; l'inventaire d'avant reste dessous, replié.
// V2-PLAN-DE-REFONTE.md § 3.5 : « cette semaine », « où il en est », « ce qu'il a croisé en
// construction », et trois chiffres par enfant, pas trente.
//
// Ce fichier ne fait que CALCULER (aucun DOM) : parent.js écrit les phrases dans la page. Tout se
// calcule à chaque lecture, depuis ce qui existe déjà :
//   - le journal du jeu de sciences (les faits datés : étapes, cartes, révisions, étapes en
//     construction touchées, séries de l'Olympiade) ;
//   - la progression de l'appli (l'historique des réponses, chacune datée avec son temps ; les
//     compétences des parenthèses validées) ;
//   - les titres du jeu (commun/titres-du-jeu.js : le titre des étapes, les îles et leurs étapes) ;
//   - l'état des compétences, calculé par suivi.js et passé tout fait (« suivis »).
// Rien n'est gardé, rien n'est écrit.
//
// « CETTE SEMAINE » commence le lundi, à minuit, à l'heure de l'appareil du parent, comme la ligne
// des révisions (journal-du-jeu.js). Un fait « repris » d'un ancien enregistrement n'y compte
// jamais : sa date est celle de la reprise, pas celle où l'enfant l'a fait.

import {
  ETAPE_TRAVERSEE, CARTE_GAGNEE, ETAPE_EN_CONSTRUCTION, duPlusAncienAuPlusRecent, depuisLeDernierEffacement, jourLocal,
} from '../../../commun/journal.js';
import { estLisible, lundiDeLaSemaine, revisionsDeLEnfant } from './journal-du-jeu.js';

// Une série de l'Olympiade finie dans le jeu (écrite par le jeu depuis le 14/12/2026,
// jeu-physique/src/lib/journal.js) : « sur » porte le domaine et le score, « vecteurs:7/10 ».
export const SERIE_OLYMPIADE = 'serie-olympiade';

// Le temps d'une réponse compte au plus cinq minutes : un enfant parti goûter, l'exercice resté
// ouvert, ne fait pas une heure de travail.
export const TEMPS_D_UNE_REPONSE_AU_PLUS = 5 * 60 * 1000;

// Combien d'îles « où il en est » montre, au plus, et combien de compétences fragiles.
export const ILES_MONTREES = 3;
export const FRAGILES_MONTREES = 3;

/**
 * Le titre d'une étape, ou son nom de programme si le jeu ne le connaît pas.
 * Object.hasOwn : seulement les titres écrits, jamais une clé du langage (« toString »).
 */
function titreDeLEtape(etape, titres) {
  const liste = titres?.etapes;
  return typeof liste === 'object' && liste !== null && Object.hasOwn(liste, etape) && typeof liste[etape] === 'string' ? liste[etape] : etape;
}

/**
 * L'île d'une étape, d'après la partie « iles » des titres du jeu.
 * Reçoit : le nom de l'étape et les titres. Renvoie : { cle, nom } ou null.
 */
function ileDeLEtape(etape, titres) {
  const iles = titres?.iles;
  if (typeof iles !== 'object' || iles === null) return null;
  for (const [cle, ile] of Object.entries(iles)) {
    if (Array.isArray(ile?.etapes) && ile.etapes.includes(etape)) return { cle, nom: ile.nom };
  }
  return null;
}

/**
 * La première fois que chaque sujet d'une sorte apparaît, dans l'ordre.
 * Reçoit : des faits rangés du plus ancien au plus récent, et une sorte.
 * Renvoie : une Map sujet → le premier fait.
 */
function premieresFois(faits, sorte) {
  const premiers = new Map();
  for (const fait of faits) {
    if (fait.fait === sorte && typeof fait.sur === 'string' && !premiers.has(fait.sur)) premiers.set(fait.sur, fait);
  }
  return premiers;
}

/**
 * Le tableau de bord d'un enfant.
 * Reçoit : {
 *   faits       : le journal du jeu (GET /api/parent/journal/:eleve), ou null s'il n'a pas pu être lu ;
 *   progression : la progression de l'appli, migrée (historique, validees) ;
 *   titres      : les titres du jeu (TITRES_DU_JEU) ;
 *   suivis      : [{ nom, etat }] : l'état de chaque compétence (suivi.js, suiviDUneCompetence) ;
 *   maintenant  : l'heure de l'appareil du parent (une Date).
 * }
 * Renvoie : {
 *   depuis    : le lundi de la semaine, « 2026-12-14 » ;
 *   semaine   : {
 *     etapes     : [{ etape, titre, ile }] : les étapes DÉCOUVERTES cette semaine (la première
 *                  traversée depuis le dernier « Tout effacer » tombe cette semaine), dans l'ordre ;
 *     cartes     : combien de cartes gagnées cette semaine, les trois albums ensemble (l'océan, le
 *                  Chimiodex, les parenthèses validées dans l'appli) ;
 *     revisions  : { faites, dues } (revisionsDeLEnfant) ;
 *     exercices  : combien de réponses à des exercices (l'appli et « Ma séance ») ;
 *     minutes    : le temps passé à y répondre, en minutes arrondies ;
 *     series     : combien de séries de l'Olympiade finies dans le jeu ;
 *   } ;
 *   chiffres  : les trois chiffres du haut : [{ cle, nombre, libelle }] ;
 *   iles      : [{ cle, nom, traversees, total }] : les îles où l'enfant a avancé, de la plus
 *               récemment visitée à la plus ancienne, ILES_MONTREES au plus ;
 *   fragiles  : les noms des compétences « à revoir », FRAGILES_MONTREES au plus ;
 *   enConstruction : [{ etape, titre, ile, jours, derniere }] : les étapes en construction que
 *               l'enfant a touchées sur la carte (depuis toujours : c'est une liste de travail),
 *               les plus souvent touchées d'abord ; « jours » : combien de jours différents ;
 *   journalLu : faux si le journal n'a pas pu être lu (les chiffres du jeu valent alors 0).
 * }
 */
export function tableauDeBord({ faits = null, progression = null, titres = null, suivis = [], maintenant }) {
  const journalLu = Array.isArray(faits);
  const lus = (journalLu ? faits : []).filter(estLisible).sort(duPlusAncienAuPlusRecent);
  const actuels = depuisLeDernierEffacement(lus);
  // Les jours s'écrivent « 2026-12-14 » : les comparer comme des textes, c'est comparer les dates.
  const lundi = jourLocal(lundiDeLaSemaine(maintenant));
  const aujourdHui = jourLocal(maintenant);
  const cetteSemaine = (instant) => {
    const jour = jourLocal(instant);
    return typeof jour === 'string' && jour >= lundi && jour <= aujourdHui;
  };
  const dateDeCetteSemaine = (fait) => fait.reprise !== true && cetteSemaine(fait.quand);

  // ---- Les étapes découvertes ----
  const etapes = [...premieresFois(actuels, ETAPE_TRAVERSEE).values()]
    .filter(dateDeCetteSemaine)
    .map((fait) => ({ etape: fait.sur, titre: titreDeLEtape(fait.sur, titres), ile: ileDeLEtape(fait.sur, titres)?.nom ?? null }));

  // ---- Les cartes gagnées : les trois albums de cartesGagneesEnTout, comptés cette semaine ----
  const revisables = new Set(Array.isArray(titres?.revisables) ? titres.revisables : []);
  const ocean = etapes.filter(({ etape }) => revisables.has(etape)).length;
  const chimiodex = [...premieresFois(actuels, CARTE_GAGNEE).values()].filter(dateDeCetteSemaine).length;
  const validees = typeof progression?.validees === 'object' && progression.validees !== null && !Array.isArray(progression.validees) ? progression.validees : {};
  const parentheses = (Array.isArray(titres?.parentheses) ? titres.parentheses : [])
    .filter((geste) => Object.hasOwn(validees, geste) && cetteSemaine(validees[geste])).length;

  // ---- Les exercices : l'historique de l'appli, où « Ma séance » range aussi ses réponses ----
  const reponses = (Array.isArray(progression?.historique) ? progression.historique : [])
    .filter((reponse) => typeof reponse?.date === 'string' && cetteSemaine(reponse.date));
  const temps = reponses.reduce((somme, reponse) => {
    const t = Number(reponse.temps);
    return somme + (Number.isFinite(t) && t > 0 ? Math.min(t, TEMPS_D_UNE_REPONSE_AU_PLUS) : 0);
  }, 0);
  const series = lus.filter((fait) => fait.fait === SERIE_OLYMPIADE && dateDeCetteSemaine(fait)).length;

  const revisions = revisionsDeLEnfant(lus, titres, maintenant);
  const semaine = {
    etapes,
    cartes: ocean + chimiodex + parentheses,
    revisions,
    exercices: reponses.length,
    minutes: Math.round(temps / 60000),
    series,
  };

  // ---- Où il en est : les îles où il a avancé, la plus récemment visitée d'abord ----
  const derniereVisite = new Map();   // île → l'instant de sa dernière traversée
  const traverseesParIle = new Map(); // île → l'ensemble de ses étapes traversées
  for (const fait of actuels) {
    if (fait.fait !== ETAPE_TRAVERSEE || typeof fait.sur !== 'string') continue;
    const ile = ileDeLEtape(fait.sur, titres);
    if (ile === null) continue;
    derniereVisite.set(ile.cle, fait.quand);
    if (!traverseesParIle.has(ile.cle)) traverseesParIle.set(ile.cle, new Set());
    traverseesParIle.get(ile.cle).add(fait.sur);
  }
  const iles = [...derniereVisite.entries()]
    .sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0))
    .slice(0, ILES_MONTREES)
    .map(([cle]) => ({ cle, nom: titres.iles[cle].nom, traversees: traverseesParIle.get(cle).size, total: titres.iles[cle].etapes.length }));

  const fragiles = (Array.isArray(suivis) ? suivis : []).filter((s) => s?.etat === 'a-revoir').map((s) => s.nom).slice(0, FRAGILES_MONTREES);

  // ---- Ce qu'il a croisé en construction (depuis toujours, effacements compris : c'est du travail) ----
  const croisees = new Map();   // étape → { jours: Set, derniere }
  for (const fait of lus) {
    if (fait.fait !== ETAPE_EN_CONSTRUCTION || typeof fait.sur !== 'string') continue;
    if (!croisees.has(fait.sur)) croisees.set(fait.sur, { jours: new Set(), derniere: fait.quand });
    const c = croisees.get(fait.sur);
    c.jours.add(jourLocal(fait.quand));
    c.derniere = fait.quand;
  }
  const enConstruction = [...croisees.entries()]
    .map(([etape, c]) => ({ etape, titre: titreDeLEtape(etape, titres), ile: ileDeLEtape(etape, titres)?.nom ?? null, jours: c.jours.size, derniere: c.derniere }))
    .sort((a, b) => b.jours - a.jours || (a.derniere < b.derniere ? 1 : a.derniere > b.derniere ? -1 : 0));

  // ---- Les trois chiffres ----
  const chiffres = [
    { cle: 'etapes', nombre: etapes.length, libelle: etapes.length > 1 ? 'étapes découvertes' : 'étape découverte' },
    { cle: 'revisions', nombre: revisions.faites, libelle: revisions.faites > 1 ? 'cartes revues' : 'carte revue' },
    { cle: 'exercices', nombre: semaine.exercices, libelle: semaine.exercices > 1 ? 'exercices' : 'exercice' },
  ];

  return { depuis: lundi, semaine, chiffres, iles, fragiles, enConstruction, journalLu };
}

/**
 * « 25 min », « 1 h 05 », ou un texte vide pour zéro.
 * Reçoit : un nombre de minutes. Renvoie : le texte.
 */
export function duree(minutes) {
  if (!(minutes > 0)) return '';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}
