// client/js/adaptatif.js — l'engin qui choisit l'exercice suivant.
//
// Rôle : il ne sait rien de l'écran. Il reçoit la progression (un objet JSON,
// voir creerProgression), en déduit l'état de chaque compétence, les niveaux
// ouverts, et tire l'exercice suivant en favorisant ce qui est fragile. Il
// enregistre aussi chaque tentative, et résume une session.
//
// Tous les réglages sont dans CONFIG, en tête : c'est là qu'on ajuste le jeu.

import { GABARITS, NIVEAUX, LIBELLES_COMPETENCES, tirerItem } from './gabarits.js';

export const CONFIG = {
  TAILLE_FENETRE: 10,          // tentatives gardées par compétence (fenêtre glissante)
  SEUIL_MAITRISE: 8,           // réussites sur la fenêtre pleine pour être maîtrisée
  FENETRE_SANS_ERREUR: 5,      // dernières tentatives sans erreur nommée pour être maîtrisée
  POIDS_PLANCHER: 0.1,         // ajouté à (1 − taux) : aucune compétence ne tombe à 0
  POIDS_RAPPEL: 0.1,           // poids d'une compétence maîtrisée (rappel léger)
  ITEMS_PAR_SESSION: 10,       // une session courte
  ESPACEMENT_GABARIT: 5,       // pas le même gabarit dans les N derniers items
  ESPACEMENT_COEFFICIENTS: 20, // pas les mêmes coefficients dans les N derniers
  TAILLE_HISTORIQUE: 200,      // items gardés dans l'historique
  PALIER_2_DES: 0.5,           // taux à partir duquel le niveau 4 propose a = 2x, 3x
  PALIER_3_DES: 0.8,           // taux à partir duquel il propose la seconde lettre
};

/** Les erreurs génériques ne comptent pas comme « erreur nommée » pour la maîtrise. */
const CODES_GENERIQUES = ['CALCUL', null, undefined];

/** Une progression neuve : la structure décrite dans la conception, §6. */
export function creerProgression() {
  return { version: 1, modifieLe: null, nomApp: null, serie: 0, competences: {}, historique: [], sessions: [] };
}

/**
 * L'état d'une compétence.
 * Reçoit : la progression et un code de compétence.
 * Renvoie : { taux, maitrisee, nbTentatives }. Maîtrisée = fenêtre pleine,
 * au moins SEUIL_MAITRISE réussites, et aucune erreur nommée dans les
 * FENETRE_SANS_ERREUR dernières tentatives.
 */
export function etatCompetence(progression, code) {
  const tentatives = progression.competences[code]?.tentatives ?? [];
  const nb = tentatives.length;
  const reussites = tentatives.filter((t) => t.juste).length;
  const taux = nb === 0 ? 0 : reussites / nb;
  const recentes = tentatives.slice(-CONFIG.FENETRE_SANS_ERREUR);
  const erreurNommee = recentes.some((t) => !t.juste && !CODES_GENERIQUES.includes(t.code));
  const maitrisee = nb >= CONFIG.TAILLE_FENETRE && reussites >= CONFIG.SEUIL_MAITRISE && !erreurNommee;
  return { taux, maitrisee, nbTentatives: nb };
}

/**
 * Les niveaux ouverts, triés. Un niveau s'ouvre quand toutes les compétences
 * du précédent sont maîtrisées, et il reste ouvert ensuite : on mémorise
 * l'ouverture dans la progression (niveauxOuverts) pour ne JAMAIS
 * reverrouiller, même si une compétence redescend. Le brief interdit toute perte.
 */
export function niveauxDebloques(progression) {
  progression.niveauxOuverts ??= [1];
  for (let i = 0; i < NIVEAUX.length - 1; i++) {
    const courant = NIVEAUX[i];
    const suivant = NIVEAUX[i + 1];
    if (progression.niveauxOuverts.includes(suivant.numero)) continue;
    const tout = courant.competences.every((c) => etatCompetence(progression, c).maitrisee);
    if (tout && progression.niveauxOuverts.includes(courant.numero)) progression.niveauxOuverts.push(suivant.numero);
  }
  return [...progression.niveauxOuverts].sort((a, b) => a - b);
}

/** Le poids d'une compétence dans le tirage : fort si fragile, léger si maîtrisée. */
function poids(progression, code) {
  const { taux, maitrisee } = etatCompetence(progression, code);
  return maitrisee ? CONFIG.POIDS_RAPPEL : 1 - taux + CONFIG.POIDS_PLANCHER;
}

/**
 * Tire un élément d'une liste pondérée [{ valeur, poids }] : on place un
 * curseur au hasard entre 0 et la somme des poids, et on avance jusqu'à
 * l'élément qui le contient.
 */
function tirerPondere(hasard, liste) {
  const total = liste.reduce((s, e) => s + e.poids, 0);
  let curseur = (hasard.entier(0, 1000000) / 1000000) * total;
  for (const e of liste) {
    curseur -= e.poids;
    if (curseur <= 0) return e.valeur;
  }
  return liste.at(-1).valeur;
}

/** Le palier le plus haut qu'une compétence du niveau 4 autorise, selon son taux. */
function palierPour(progression, code) {
  const { taux } = etatCompetence(progression, code);
  if (taux < CONFIG.PALIER_2_DES) return 1;
  if (taux < CONFIG.PALIER_3_DES) return 2;
  return 3;
}

/**
 * Choisit l'exercice suivant.
 * Reçoit : la progression et un générateur. Renvoie : un item.
 * 1. une compétence parmi les niveaux ouverts, au poids ;
 * 2. un gabarit qui l'entraîne, en évitant les derniers joués ;
 * 3. des coefficients absents des derniers items (on retire jusqu'à 30 fois).
 */
export function choisirItem(progression, hasard) {
  const niveaux = niveauxDebloques(progression);
  const competences = [...new Set(NIVEAUX.filter((n) => niveaux.includes(n.numero)).flatMap((n) => n.competences))];
  const competence = tirerPondere(hasard, competences.map((c) => ({ valeur: c, poids: poids(progression, c) })));

  const recentsGabarits = progression.historique.slice(-CONFIG.ESPACEMENT_GABARIT).map((t) => t.gabarit);
  let candidats = GABARITS.filter((g) => niveaux.includes(g.niveau) && g.competences.includes(competence));
  const espaces = candidats.filter((g) => !recentsGabarits.includes(g.id));
  if (espaces.length > 0) candidats = espaces; // sinon on accepte une répétition plutôt que rien
  const gabarit = hasard.choisir(candidats);

  // Palier du niveau 4 : il monte avec le taux, et on laisse un peu de hasard
  // pour que les paliers bas restent visités.
  const palierMax = palierPour(progression, competence);
  const options = { palier: hasard.entier(1, palierMax) };

  const recents = progression.historique.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
  for (let essai = 0; essai < 30; essai++) {
    const item = tirerItem(gabarit, hasard, options);
    const deja = recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients));
    if (!deja) return item;
  }
  return tirerItem(gabarit, hasard, options);
}

/**
 * Enregistre une tentative dans la progression (mutation en place).
 * Reçoit : la progression, l'item, le diagnostic, le temps de réponse en ms.
 * Met à jour la fenêtre de chaque compétence de l'item, l'historique, la série.
 */
export function enregistrerTentative(progression, item, diagnostic, tempsMs) {
  const date = new Date().toISOString();
  const tentative = { juste: diagnostic.juste, code: diagnostic.juste ? null : diagnostic.code, temps: tempsMs, mode: item.mode, date };
  for (const code of item.competences) {
    progression.competences[code] ??= { tentatives: [] };
    const liste = progression.competences[code].tentatives;
    liste.push(tentative);
    if (liste.length > CONFIG.TAILLE_FENETRE) liste.splice(0, liste.length - CONFIG.TAILLE_FENETRE);
  }
  progression.historique.push({ gabarit: item.gabarit, coefficients: item.coefficients, juste: tentative.juste, code: tentative.code, temps: tempsMs, date });
  if (progression.historique.length > CONFIG.TAILLE_HISTORIQUE) {
    progression.historique.splice(0, progression.historique.length - CONFIG.TAILLE_HISTORIQUE);
  }
  progression.serie = diagnostic.juste ? progression.serie + 1 : 0;
  return progression;
}

/**
 * Le bilan d'une session : une phrase, et UNE suggestion (la compétence au
 * taux le plus bas sur la session), ou aucune si tout est juste.
 * Reçoit : [{ competences, juste }]. Renvoie : { phrase, suggestion, texteSuggestion }.
 */
export function bilanSession(tentatives) {
  const nbJustes = tentatives.filter((t) => t.juste).length;
  const nbItems = tentatives.length;
  const phrase = nbJustes === nbItems ? `${nbJustes} sur ${nbItems}, sans faute.` : `${nbJustes} sur ${nbItems}.`;
  const parCompetence = {};
  for (const t of tentatives) {
    for (const c of t.competences) {
      parCompetence[c] ??= { justes: 0, total: 0 };
      parCompetence[c].total++;
      if (t.juste) parCompetence[c].justes++;
    }
  }
  let suggestion = null;
  let pire = 1;
  for (const [code, { justes, total }] of Object.entries(parCompetence)) {
    const taux = justes / total;
    if (taux < pire) { pire = taux; suggestion = code; }
  }
  const texteSuggestion = suggestion ? `La prochaine fois, on travaille ${LIBELLES_COMPETENCES[suggestion]}.` : 'Continue comme ça.';
  return { phrase, suggestion, texteSuggestion };
}
