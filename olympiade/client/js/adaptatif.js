// client/js/adaptatif.js — l'engin qui choisit l'exercice suivant.
//
// Rôle : il ne sait rien de l'écran. Il reçoit la progression (un objet JSON,
// voir creerProgression), en déduit l'état de chaque compétence, les niveaux
// ouverts, et tire l'exercice suivant en favorisant ce qui est fragile. Il
// enregistre aussi chaque tentative, et résume une session. Depuis la
// tranche 2, il choisit aussi le MODE de saisie de chaque item (trous, tuiles,
// chasse l'erreur) et fait remonter les compétences maîtrisées qu'on n'a pas
// revues depuis longtemps (rappel espacé).
//
// Tous les réglages sont dans CONFIG, en tête : c'est là qu'on ajuste le jeu.

import { GABARITS, NIVEAUX, LIBELLES_COMPETENCES, tirerItem } from './gabarits.js';
import { preparerChasse } from './chasse.js';
import { VERSION_PROGRESSION } from './migration.js';
import { CODES_GESTES, gesteParCode, gabaritsDuGeste } from './graphe.js';
import { tirerItemPhysique } from './gabarits-physique.js';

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
  // ── Tranche 2 ──
  TUILES_DISTRACTEURS_MAX: 4,     // distracteurs au plus dans un jeu de tuiles
  CHASSE_MIN_ERREURS_NOMMEES: 2,  // erreurs nommées distinctes pour proposer la chasse
  MODE_MIN_TENTATIVES: 3,         // en dessous, toujours les trous
  MODE_TUILES_DES: 0.5,           // taux à partir duquel l'engin propose les tuiles
  MODE_CHASSE_DES: 0.8,           // taux à partir duquel il propose la chasse l'erreur
  RAPPEL_JOURS: 3,                // tranche de jours sans pratique
  RAPPEL_PAR_PALIER: 0.1,         // poids ajouté par tranche à une compétence maîtrisée
  RAPPEL_MAX: 0.5,                // plafond du poids de rappel
  // ── Tranche 3 ──
  // La part des compétences du catalogue à maîtriser pour chaque stade de la
  // créature (6 stades). Des parts plutôt que des nombres : le catalogue grandit.
  STADES_CREATURE: [0, 0.15, 0.4, 0.65, 0.85, 1],
  // ── Tranche 5 : le défi ──
  DEFI_DISTANCE: 6,              // pas entre le monstre et le dragon au départ
  DEFI_SECONDES_PAR_PAS: 8,      // secondes sans réponse avant un pas, au début
  DEFI_ACCELERATION: 0.93,       // facteur appliqué au délai à chaque bonne réponse
  DEFI_PLANCHER_SECONDES: 1.5,   // le délai ne descend jamais sous ce plancher (sous tout temps de réponse humain : le monstre finit toujours par arriver)
  DEFI_PARTIES_MAX: 50,          // parties gardées dans progression.defis.parties
  // ── Tranche 8 : l'atelier d'un geste de physique ──
  ATELIER_NU_MIN: 3,             // tentatives en forme nue avant de proposer la forme habillée
  ATELIER_PART_HABILLEE: 0.5,    // ensuite, part des items tirés en forme habillée
  // ── Tranche 10 : les exercices de physique ──
  EXERCICES_PHYSIQUE_PAR_SESSION: 4, // un exercice est plus long qu'un item : quatre font une session
  // ── Tranche 11 : le détour par l'atelier (valeurs du brief, validées le 09/11) ──
  ROUTAGE_PART_HABILLEE: 0.6,        // dans le détour, part des items en forme habillée, dès le premier
  ROUTAGE_REUSSITES_POUR_RETOUR: 3,  // réussites d'affilée (dont une habillée) pour revenir à l'exercice
  ROUTAGE_MAX_ITEMS: 8,              // au-delà, on propose de revenir quand même (retour « partiel »)
  // ── Tranche 13 : la partie bonus des astéroïdes (décisions du 16/11) ──
  BONUS_SERIE: 15,                // justes d'affilée pour qu'on propose la partie (et 30, 45…)
  ASTEROIDES_VIES: 3,             // pièges touchés avant la fin de la partie
  ASTEROIDES_PAR_TROU: 4,         // astéroïdes par trou : le bon morceau et trois pièges au plus
  ASTEROIDES_VITESSE: 45,         // vitesse de chute au départ, en pixels par seconde
  ASTEROIDES_ACCELERATION: 0.15,  // +15 % de vitesse par niveau (un niveau toutes les deux questions)
  ASTEROIDES_PARTIES_MAX: 20,     // parties gardées dans progression.bonus.parties
  // ── Tranche 14 : le vaisseau (décisions du 16/11) ──
  ASTEROIDES_VAISSEAU_APRES: 2,   // exercices résolus dans la partie avant que le vaisseau arrive
  VAISSEAU_TIRS_MAX: 3,           // tirs à l'écran en même temps, au plus
  VAISSEAU_CADENCE_MS: 250,       // temps minimal entre deux tirs
  VAISSEAU_VITESSE_TIR: 420,      // vitesse d'un tir, en pixels par seconde
};

/** Les erreurs génériques ne comptent pas comme « erreur nommée » pour la maîtrise. */
const CODES_GENERIQUES = ['CALCUL', null, undefined];

/** Les trois modes de saisie, dans l'ordre de l'échelle (du plus guidé au plus rapide). */
export const MODES = ['trous', 'tuiles', 'chasse'];
const JOUR_MS = 86400000;

/**
 * Une progression neuve : la structure décrite dans la conception, §6, plus
 * `creature` (tranche 3) : le nom donné par l'élève et le stade atteint,
 * qui ne redescend jamais ; plus, depuis la version 2 (tranche 7), `physique`
 * (par exercice de physique) et `routage_en_cours` (un détour vers l'atelier
 * en attente, ou null) ; plus, depuis la tranche 18, `validees` : les gestes
 * validés un jour, avec la date où on l'a noté (noterValidees). Même forme que
 * ce que migration.js produit à partir d'un profil ancien : les deux sont tenus
 * d'accord par un test.
 */
export function creerProgression() {
  return {
    version: VERSION_PROGRESSION,
    modifieLe: null,
    nomApp: null,
    serie: 0,
    competences: {},
    historique: [],
    sessions: [],
    niveauxOuverts: [1],
    creature: { nom: null, stade: 0 },
    defis: { records: {}, parties: [] },
    physique: {},
    routage_en_cours: null,
    validees: {},
  };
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
 * Les niveaux ouverts, triés. Un niveau s'ouvre quand tous ses prérequis
 * (par défaut le précédent) sont ouverts et que toutes leurs compétences
 * sont maîtrisées. L'ouverture est mémorisée dans la progression
 * (niveauxOuverts) pour ne JAMAIS reverrouiller, même si une compétence
 * redescend : le brief interdit toute perte. On parcourt les niveaux dans
 * l'ordre, donc un niveau ouvert à ce tour peut en ouvrir un autre au même
 * tour (le 5 ouvre le 6 et le bonus d'un coup).
 * Reçoit : la progression (modifiée : niveauxOuverts). Renvoie : les numéros ouverts, triés.
 */
export function niveauxDebloques(progression) {
  progression.niveauxOuverts ??= [1];
  const ouverts = progression.niveauxOuverts;
  // Retrouve un niveau par son numéro (les numéros suivent l'ordre du tableau, mais on ne s'y fie pas).
  const niveau = (numero) => NIVEAUX.find((n) => n.numero === numero);
  // Vrai si toutes les compétences du niveau sont maîtrisées aujourd'hui.
  const maitrise = (numero) => niveau(numero).competences.every((c) => etatCompetence(progression, c).maitrisee);
  for (const n of NIVEAUX) {
    if (ouverts.includes(n.numero)) continue; // déjà ouvert : rien à vérifier, jamais refermé
    const prerequis = n.prerequis ?? [n.numero - 1];
    if (prerequis.every((p) => ouverts.includes(p) && maitrise(p))) ouverts.push(n.numero);
  }
  return [...ouverts].sort((a, b) => a - b);
}

/**
 * Note les gestes VALIDÉS (tranche 18) : ceux que l'élève a maîtrisés un jour.
 * C'est ce que la carte du jeu de sciences lit pour dorer les étapes de l'île
 * « Les parenthèses ». La maîtrise, elle, se recalcule sur les dix dernières
 * réponses et peut baisser ; `validees` ne fait que grandir. Une étape dorée ne
 * redevient jamais grise : le brief interdit toute perte, comme pour les niveaux
 * ouverts et le stade du dragon.
 *
 * Reçoit : la progression (modifiée : `validees`), et la date à inscrire (par
 *          défaut l'instant présent ; les tests en passent une).
 * Renvoie : les codes notés À CE PASSAGE, [] s'il n'y a rien de neuf. C'est ce
 *           qui permet à l'écran de dire « tu viens de valider cette étape ».
 *
 * Deux sources :
 *   1. les gestes maîtrisés aujourd'hui, toutes familles confondues, y compris
 *      un geste travaillé hors du sentier (son niveau n'a pas besoin d'être ouvert) ;
 *   2. le rattrapage : un niveau ouvert prouve que les niveaux qu'il demande ont
 *      été maîtrisés un jour (niveauxDebloques ne l'ouvre qu'à cette condition).
 *      C'est ce qui dore d'office les étapes d'un élève qui avait avancé avant la
 *      tranche 18, même si sa maîtrise a baissé depuis. Leur date est alors celle
 *      du rattrapage, faute de connaître la vraie.
 * La fonction est idempotente : un second passage ne change rien.
 */
export function noterValidees(progression, maintenant = new Date().toISOString()) {
  // Un champ absent (progression d'avant la tranche 18) ou abîmé (fichier retouché
  // à la main) repart d'un objet vide ; un objet sain n'est jamais remplacé.
  const sain = progression.validees && typeof progression.validees === 'object' && !Array.isArray(progression.validees);
  if (!sain) progression.validees = {};
  const validees = progression.validees;
  const nouvelles = [];
  const noter = (code) => {
    if (Object.hasOwn(validees, code)) return; // déjà validé : la première date reste
    validees[code] = maintenant;
    nouvelles.push(code);
  };
  for (const code of CODES_GESTES) {
    if (etatCompetence(progression, code).maitrisee) noter(code);
  }
  const ouverts = niveauxDebloques(progression);
  for (const niveau of NIVEAUX) {
    if (!ouverts.includes(niveau.numero)) continue;
    // Les niveaux demandés par ce niveau ouvert (par défaut le précédent ; le
    // niveau 1 n'en demande aucun : il n'existe pas de niveau 0).
    for (const numero of niveau.prerequis ?? [niveau.numero - 1]) {
      for (const code of NIVEAUX.find((n) => n.numero === numero)?.competences ?? []) noter(code);
    }
  }
  return nouvelles;
}

/**
 * Le nombre de jours écoulés depuis la dernière tentative de la fenêtre.
 * Reçoit : la progression, le code, l'instant courant (ms).
 * Renvoie : un nombre ≥ 0 ; 0 si aucune tentative n'a de date lisible
 * (fichier retouché à la main) : on ne sait pas, on ne pénalise pas.
 */
// Un instant comme le langage les écrit : « 2026-12-04T15:00:00.000Z ».
const FORME_D_UN_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

/**
 * La date de la REMISE À NEUF d'une progression, s'il y en a eu une (04/12/2026).
 * `outils/compte.js remettre-a-neuf` écrit sur le serveur une progression de premier
 * lancement et y inscrit sa date, dans le champ `neuveDepuis`. Ce champ dit aux pages :
 * « ce qui a été validé avant cette date ne compte plus ». Il est fait pour le compte
 * d'essai ; les comptes des enfants ne l'ont pas, et sans lui rien ne change.
 * Reçoit : une progression, ou n'importe quoi.
 * Renvoie : la date (texte ISO), ou '' s'il n'y a pas eu de remise à neuf. Un champ
 *           abîmé (fichier retouché à la main) vaut '' : on ne retire rien sur la foi
 *           d'une valeur qu'on ne sait pas lire.
 */
export function neuveDepuis(progression) {
  const date = progression && typeof progression === 'object' ? progression.neuveDepuis : undefined;
  if (typeof date !== 'string' || !FORME_D_UN_INSTANT.test(date)) return '';
  return Number.isNaN(Date.parse(date)) ? '' : date; // « 2099-13-45T… » a la forme, mais ce n'est pas une date
}

/**
 * Réunit les étapes dorées de deux copies de la progression d'un même élève.
 * Pourquoi : la page ne garde qu'UNE progression, et il arrive qu'elle en
 * remplace une par une autre (conflit de sauvegarde, copie locale contre copie
 * du serveur, import d'un fichier). Sans cette réunion, une étape validée dans
 * la copie écartée redevenait grise sur la carte. Avec elle, `validees` ne
 * rétrécit jamais, même d'un appareil à l'autre (relecture de la tranche 18).
 * Une étape présente des deux côtés garde sa date la plus ancienne.
 *
 * Une seule exception, la REMISE À NEUF (voir neuveDepuis, juste au-dessus) : si
 * l'une des deux copies en porte la date, les étapes validées AVANT cette date
 * ne sont ni reprises ni gardées, et la copie qu'on garde reçoit cette date
 * (la plus récente des deux). Sans cela, un appareil resté sur une copie d'avant
 * ramènerait tout ce que la remise à neuf vient d'effacer. Sans date de remise à
 * neuf, d'un côté comme de l'autre, cette fonction fait exactement ce qu'elle
 * faisait avant : c'est le cas de tous les comptes des enfants.
 * (Les dates des étapes viennent de l'horloge de l'appareil, celle de la remise
 * à neuf de l'horloge du serveur : un appareil qui retarde de quelques minutes
 * peut perdre une étape validée juste après. C'est accepté pour un compte d'essai.)
 *
 * Reçoit : progression — celle qu'on garde, modifiée sur place ;
 *          autre — celle qu'on écarte (elle n'est pas modifiée ; n'importe
 *          quoi d'illisible est simplement ignoré).
 * Renvoie : les codes que `progression` n'avait pas, dans l'ordre de `autre`.
 */
export function reunirValidees(progression, autre) {
  const estObjet = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  if (!estObjet(progression.validees)) progression.validees = {}; // champ absent ou abîmé : on repart d'un objet vide
  const validees = progression.validees;
  const rendues = [];
  // La remise à neuf la plus récente des deux copies ('' : aucune). Les dates ISO se
  // comparent comme du texte.
  const seuil = neuveDepuis(progression) > neuveDepuis(autre) ? neuveDepuis(progression) : neuveDepuis(autre);
  if (seuil !== '') {
    progression.neuveDepuis = seuil;
    for (const [code, date] of Object.entries(validees)) {
      if (typeof date === 'string' && date < seuil) delete validees[code];
    }
  }
  if (!estObjet(autre) || !estObjet(autre.validees)) return rendues;
  for (const [code, date] of Object.entries(autre.validees)) {
    if (typeof date !== 'string') continue; // une date est un texte ISO : le reste ne vient pas de l'appli
    if (date < seuil) continue; // validée avant la remise à neuf (sans remise à neuf, seuil vaut '' : rien n'est écarté)
    if (!Object.hasOwn(validees, code)) {
      validees[code] = date;
      rendues.push(code);
    } else if (typeof validees[code] !== 'string' || date < validees[code]) {
      validees[code] = date; // les dates ISO se comparent comme du texte : la plus ancienne reste
    }
  }
  return rendues;
}

function joursSansPratique(progression, code, maintenant) {
  const dates = (progression.competences[code]?.tentatives ?? [])
    .map((t) => Date.parse(t.date))
    .filter(Number.isFinite);
  if (dates.length === 0) return 0;
  return Math.max(0, (maintenant - Math.max(...dates)) / JOUR_MS);
}

/**
 * Le poids d'une compétence dans le tirage : fort si fragile ; léger si
 * maîtrisée, mais croissant avec le temps sans pratique (rappel espacé,
 * brief §7), plafonné. Reçoit : la progression, le code, l'instant courant.
 * Renvoie : un nombre strictement positif.
 */
export function poidsCompetence(progression, code, maintenant = Date.now()) {
  const { taux, maitrisee } = etatCompetence(progression, code);
  if (!maitrisee) return 1 - taux + CONFIG.POIDS_PLANCHER;
  const paliers = Math.floor(joursSansPratique(progression, code, maintenant) / CONFIG.RAPPEL_JOURS);
  return Math.min(CONFIG.RAPPEL_MAX, CONFIG.POIDS_RAPPEL + CONFIG.RAPPEL_PAR_PALIER * paliers);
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
 * La chasse vaut-elle pour cet item ? Seulement si la table (et les formes
 * voisines) fournissent assez d'erreurs nommées distinctes : sinon les
 * propositions seraient des bouche-trous de calcul, et le mode perdrait son
 * sens. Reçoit : l'item et un générateur. Renvoie : un booléen.
 */
export function chasseEligible(item, hasard) {
  return preparerChasse(item, hasard).nbNommees >= CONFIG.CHASSE_MIN_ERREURS_NOMMEES;
}

/**
 * Le mode le plus proche, vers le bas, parmi ceux que l'item admet : chasse
 * → tuiles → trous. Un gabarit qui n'admet pas les tuiles (équation, forme
 * canonique, reconnaissance) reçoit des trous à leur place.
 * Reçoit : l'item et un mode souhaité. Renvoie : un mode admis.
 */
function modeAdmis(item, mode) {
  const admis = item.modes ?? MODES;
  let i = MODES.indexOf(mode);
  while (i > 0 && !admis.includes(MODES[i])) i--; // on descend l'échelle jusqu'à un mode admis
  return admis.includes(MODES[i]) ? MODES[i] : admis[0];
}

/**
 * Choisit le mode de saisie d'un item (brief §7) : compétence faible → trous ;
 * en progrès → tuiles ; proche de la maîtrise → chasse ; maîtrisée → au
 * hasard. La compétence la plus faible de l'item décide. Un mode forcé
 * court-circuite l'échelle, pas la garde de la chasse ni les modes admis
 * par le gabarit (modeAdmis).
 * Reçoit : la progression, l'item, un générateur, et le mode forcé
 * ('trous' | 'tuiles' | 'chasse', autre chose = l'engin choisit).
 * Renvoie : 'trous' | 'tuiles' | 'chasse'.
 */
export function choisirMode(progression, item, hasard, modeForce = null) {
  let mode;
  if (MODES.includes(modeForce)) {
    mode = modeForce;
  } else {
    const etats = item.competences.map((c) => etatCompetence(progression, c));
    const faible = etats.reduce((a, b) => (b.taux < a.taux ? b : a));
    if (faible.maitrisee) mode = hasard.choisir(MODES);
    else if (faible.nbTentatives < CONFIG.MODE_MIN_TENTATIVES || faible.taux < CONFIG.MODE_TUILES_DES) mode = 'trous';
    else if (faible.taux < CONFIG.MODE_CHASSE_DES) mode = 'tuiles';
    else mode = 'chasse';
  }
  mode = modeAdmis(item, mode);
  if (mode === 'chasse' && !chasseEligible(item, hasard)) mode = modeAdmis(item, 'tuiles');
  return mode;
}

/**
 * Choisit l'exercice suivant.
 * Reçoit : la progression, un générateur, et des options
 *   { modeForce: mode imposé ou null, maintenant: instant courant en ms,
 *     niveaux: numéros de niveaux où tirer (le défi, un devoir), ou null pour
 *     tous les niveaux ouverts, competences: codes où se restreindre dans ces
 *     niveaux (un devoir), ou null, historique: liste de { gabarit,
 *     coefficients } pour l'espacement, à la place de celui de la
 *     progression (le défi), niveauxLibres: numéros de niveaux où tirer MÊME
 *     S'ILS SONT FERMÉS (tranche 18 : un geste choisi sur la carte ou dans
 *     l'onglet Gestes), ou null ; seul choisirItemGeste s'en sert, jamais le
 *     mélange de l'écran Jouer }.
 * Renvoie : un item, avec son mode de saisie (item.mode).
 * 1. une compétence parmi les niveaux ouverts, au poids (rappel espacé compris) ;
 * 2. un gabarit qui l'entraîne, en évitant les derniers joués ;
 * 3. des coefficients absents des derniers items (on retire jusqu'à 30 fois) ;
 * 4. le mode de saisie, par choisirMode.
 */
export function choisirItem(progression, hasard, options = {}) {
  const { modeForce = null, maintenant = Date.now(), niveaux = null, competences: competencesVoulues = null, historique = progression.historique, niveauxLibres = null } = options;
  const ouverts = niveauxDebloques(progression);
  // Le défi restreint à un niveau : on ne garde que les niveaux ouverts demandés ;
  // si aucun ne l'est, on retombe sur tous les niveaux ouverts plutôt que de planter.
  const demandes = niveaux ? ouverts.filter((n) => niveaux.includes(n)) : ouverts;
  // Tranche 18 : des niveaux libres passent devant tout le reste, ouverts ou non.
  const niveauxJoues = niveauxLibres ?? (demandes.length > 0 ? demandes : ouverts);
  // Les compétences des niveaux joués qui ont au moins un gabarit à jouer :
  // un niveau déclaré sans gabarit (en cours de construction) ne doit pas
  // faire tirer dans le vide.
  const jouable = (c) => GABARITS.some((g) => niveauxJoues.includes(g.niveau) && g.competences.includes(c));
  const competences = [...new Set(NIVEAUX.filter((n) => niveauxJoues.includes(n.numero)).flatMap((n) => n.competences))].filter(jouable);
  // Un devoir peut restreindre aux compétences cochées ; un périmètre qui ne
  // laisse rien (compétence d'un autre niveau) retombe sur la liste entière
  // plutôt que de planter.
  const retenues = competencesVoulues ? competences.filter((c) => competencesVoulues.includes(c)) : competences;
  const candidates = retenues.length > 0 ? retenues : competences;
  const competence = tirerPondere(hasard, candidates.map((c) => ({ valeur: c, poids: poidsCompetence(progression, c, maintenant) })));

  const recentsGabarits = historique.slice(-CONFIG.ESPACEMENT_GABARIT).map((t) => t.gabarit);
  let candidats = GABARITS.filter((g) => niveauxJoues.includes(g.niveau) && g.competences.includes(competence));
  const espaces = candidats.filter((g) => !recentsGabarits.includes(g.id));
  if (espaces.length > 0) candidats = espaces; // sinon on accepte une répétition plutôt que rien
  const gabarit = hasard.choisir(candidats);

  // Palier du niveau 4 : il monte avec le taux, et on laisse un peu de hasard
  // pour que les paliers bas restent visités.
  const palierMax = palierPour(progression, competence);
  const optionsTirage = { palier: hasard.entier(1, palierMax) };
  const avecMode = (item) => { item.mode = choisirMode(progression, item, hasard, modeForce); return item; };

  const recents = historique.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
  for (let essai = 0; essai < 30; essai++) {
    const item = tirerItem(gabarit, hasard, optionsTirage);
    const deja = recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients));
    if (!deja) return avecMode(item);
  }
  return avecMode(tirerItem(gabarit, hasard, optionsTirage));
}

/**
 * Les niveaux où tirer un geste d'algèbre dont AUCUN niveau n'est ouvert (tranche 18).
 * Reçoit : la progression et le code du geste.
 * Renvoie : null si un niveau ouvert entraîne déjà ce geste (le tirage ordinaire
 *           suffit, et il n'est pas modifié) ; sinon les numéros des niveaux,
 *           fermés, dont un gabarit entraîne ce geste.
 * Exemple : pour un élève qui n'a que le niveau 1, « le signe devant la
 * parenthèse » (niveaux 1 et 2) renvoie null : il reste au niveau 1. « (a + b)² »
 * (niveau 4) renvoie [4] : l'élève peut l'essayer tout de suite.
 */
function niveauxDuGesteHorsSentier(progression, code) {
  const niveauxDuGeste = [...new Set(GABARITS.filter((g) => g.competences.includes(code)).map((g) => g.niveau))];
  const ouverts = niveauxDebloques(progression);
  // Un geste sans aucun gabarit n'a pas de niveau où aller : null, et choisirItem
  // retombe sur le mélange des niveaux ouverts, comme avant, plutôt que de tirer dans le vide.
  if (niveauxDuGeste.length === 0 || niveauxDuGeste.some((n) => ouverts.includes(n))) return null;
  return niveauxDuGeste;
}

/**
 * Choisit l'exercice suivant dans l'ATELIER d'un geste (tranche 8) : on
 * s'entraîne sur un seul geste, choisi par l'élève dans l'onglet Gestes.
 * Reçoit : la progression, un générateur, le code du geste, et des options
 *   { modeForce, historique } comme choisirItem, plus partHabillee : la part
 *   d'items habillés à tirer dès le premier (le détour de la tranche 11) ; null
 *   par défaut, et l'atelier ordinaire suit la règle ci-dessous.
 * Renvoie : un item, avec son mode de saisie.
 * Un geste d'algèbre : c'est choisirItem restreint à cette compétence, comme un
 * devoir. Depuis la tranche 18, il n'y a plus de verrou : un geste se joue même
 * si son niveau est fermé. Le tirage reste pourtant sur le sentier quand il le
 * peut : il pioche dans les niveaux OUVERTS qui entraînent ce geste, et
 * seulement s'il n'y en a aucun, dans ses autres niveaux (niveauxDuGesteHorsSentier).
 * Un geste de physique :
 *   1. la forme : nue tant que le geste compte moins de ATELIER_NU_MIN
 *      tentatives nues (on apprend le geste avec des lettres avant de le
 *      transférer aux grandeurs), puis habillée avec la probabilité
 *      ATELIER_PART_HABILLEE ; un geste sans gabarit de la forme voulue
 *      retombe sur l'autre ;
 *   2. un gabarit de cette forme, en évitant les derniers joués ;
 *   3. des coefficients absents des derniers items (jusqu'à 30 essais) ;
 *   4. le mode de saisie, par choisirMode (les modes admis par le gabarit :
 *      jamais de tuiles, jamais de chasse sur une valeur calculée).
 */
export function choisirItemGeste(progression, hasard, code, options = {}) {
  const { modeForce = null, historique = progression.historique, partHabillee = null } = options;
  const geste = gesteParCode(code);
  if (geste.famille === 'algebre') {
    const horsSentier = niveauxDuGesteHorsSentier(progression, code);
    const item = choisirItem(progression, hasard, { modeForce, historique, competences: [code], niveauxLibres: horsSentier });
    // Hors du sentier, l'essai ne compte que pour le geste choisi. Un gabarit
    // peut entraîner deux compétences (la double distributivité entraîne aussi
    // « le signe », qui est du niveau 1) : sans cette ligne, quatre essais ratés
    // d'une étape lointaine abîmaient la fenêtre d'une compétence du sentier et
    // reculaient l'ouverture du niveau suivant (relecture de la tranche 18).
    // On remplace la liste de l'ITEM, jamais celle du gabarit.
    if (horsSentier) item.competences = [code];
    return item;
  }

  const { nus: tousNus, habilles } = gabaritsDuGeste(code);
  // Un gabarit peut attendre que le geste soit déjà su : `apres` réussites dans la
  // fenêtre (Pythagore, tranche 12 : les longueurs à arrondir après les entiers).
  const reussites = (progression.competences[code]?.tentatives ?? []).filter((t) => t.juste).length;
  const nus = tousNus.filter((g) => (g.apres ?? 0) <= reussites);
  const tentativesNues = (progression.competences[code]?.tentatives ?? []).filter((t) => t.forme !== 'habillee').length;
  // Le tirage de la forme se fait AVANT de savoir s'il servira, pour que la
  // suite du tirage ne dépende pas de l'état du geste.
  // Un seul tirage dans les deux cas : l'atelier ordinaire tire exactement comme avant.
  const veutHabille = hasard.entier(1, 100) <= (partHabillee ?? CONFIG.ATELIER_PART_HABILLEE) * 100;
  // Le détour n'attend pas trois items nus : l'élève vient d'échouer en habillé.
  const habille = partHabillee !== null ? veutHabille : tentativesNues >= CONFIG.ATELIER_NU_MIN && veutHabille;
  let candidats = habille ? habilles : nus;
  if (candidats.length === 0) candidats = habille ? nus : habilles; // pas de gabarit de cette forme : l'autre
  if (candidats.length === 0) throw new Error(`Le geste ${code} n’a pas encore de gabarit`);

  const recentsGabarits = historique.slice(-CONFIG.ESPACEMENT_GABARIT).map((t) => t.gabarit);
  const espaces = candidats.filter((g) => !recentsGabarits.includes(g.id));
  const gabarit = hasard.choisir(espaces.length > 0 ? espaces : candidats);

  const recents = historique.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
  let item = tirerItemPhysique(gabarit, hasard);
  for (let essai = 0; essai < 30; essai++) {
    const deja = recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients));
    if (!deja) break;
    item = tirerItemPhysique(gabarit, hasard);
  }
  item.mode = choisirMode(progression, item, hasard, modeForce);
  return item;
}

/**
 * Enregistre une tentative dans la progression (mutation en place).
 * Reçoit : la progression, l'item, le diagnostic, le temps de réponse en ms.
 * Met à jour la fenêtre de chaque compétence de l'item, l'historique, la série.
 */
export function enregistrerTentative(progression, item, diagnostic, tempsMs) {
  const date = new Date().toISOString();
  // Depuis la version 2 : la FORME du geste, nue (lettres : x, k, a…) ou
  // habillée (grandeurs physiques : z, g, t…), et, pour un item joué dans un
  // exercice de physique, le modèle et l'exercice. L'algèbre est toujours nue.
  const contexte = { forme: item.habille ? 'habillee' : 'nue' };
  if (item.modele) contexte.modele = item.modele;
  if (item.exercice) contexte.exercice = item.exercice;
  const tentative = { juste: diagnostic.juste, code: diagnostic.juste ? null : diagnostic.code, temps: tempsMs, mode: item.mode, date, ...contexte };
  for (const code of item.competences) {
    progression.competences[code] ??= { tentatives: [] };
    const liste = progression.competences[code].tentatives;
    liste.push(tentative);
    if (liste.length > CONFIG.TAILLE_FENETRE) liste.splice(0, liste.length - CONFIG.TAILLE_FENETRE);
  }
  progression.historique.push({ gabarit: item.gabarit, coefficients: item.coefficients, juste: tentative.juste, code: tentative.code, temps: tempsMs, date, ...contexte });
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
  // Le nom du geste : le libellé d'algèbre, ou celui du registre pour un geste de physique.
  const texteSuggestion = suggestion ? `La prochaine fois, on travaille ${LIBELLES_COMPETENCES[suggestion] ?? gesteParCode(suggestion).nom}.` : 'Continue comme ça.';
  return { phrase, suggestion, texteSuggestion };
}
