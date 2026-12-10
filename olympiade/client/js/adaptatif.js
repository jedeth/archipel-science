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
// Les réglages sont dans CONFIG, en tête : ceux de l'appli (défi, astéroïdes, dragon…) s'ajustent
// ici ; ceux de l'engin (maîtrise, rappel, modes) dans commun/adaptatif.js (voir juste dessous).
//
// DEPUIS LA TRANCHE E1 (10/12/2026), le CŒUR de l'engin n'est plus écrit ici : il vit dans
// commun/adaptatif.js, à la racine du dépôt, pour que le jeu puisse le lire aussi (recadrage
// CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md, § 4). Le cœur, c'est ce qui ne connaît aucun
// exercice : l'état d'une compétence, son poids et le rappel espacé, le tirage pondéré,
// l'échelle des modes, l'espacement des exercices, l'enregistrement d'une réponse. Ce fichier
// garde ce qui a besoin des gabarits, des niveaux et des gestes de l'appli, et il RÉEXPORTE le
// cœur sous les mêmes noms : le reste de l'appli importe toujours tout d'ici.
// Le cœur ne lit pas l'horloge (règle du dossier commun) : les deux fonctions qui en ont besoin,
// poidsCompetence et enregistrerTentative, sont donc enrobées plus bas, et lisent l'heure pour lui.
// Les réglages de l'engin (maîtrise, rappel, modes) se changent dans commun/adaptatif.js.

// L'adresse « ../../../commun/… » se lit de deux façons, et tombe juste les deux fois :
//   - Node (le serveur, outils/compte.js, les essais) remonte de client/js/ jusqu'à la racine du
//     dépôt, puis entre dans commun/ (dans l'image Docker, /app/olympiade/ et /app/commun/) ;
//   - le navigateur ne remonte pas plus haut que la racine du site : il demande
//     /commun/adaptatif.js, que serveur.js sert à qui est connecté.
// « X as Y » importe X sous un autre nom, Y : le CONFIG du cœur devient CONFIG_DE_L_ENGIN (ce
// fichier a son propre CONFIG), et deux fonctions du cœur prennent un autre nom parce que ce
// fichier garde des fonctions du même nom qui les enrobent (poidsCompetence, enregistrerTentative).
import {
  CONFIG as CONFIG_DE_L_ENGIN, MODES, etatCompetence,
  poidsCompetence as poidsDuCoeur, tirerPondere, modeSouhaite, modeAdmis,
  gabaritsEspaces, dejaTire, enregistrerTentative as enregistrerDansLeCoeur,
} from '../../../commun/adaptatif.js';
import { GABARITS, NIVEAUX, LIBELLES_COMPETENCES, tirerItem } from './gabarits.js';
import { preparerChasse } from './chasse.js';
import { VERSION_PROGRESSION } from './migration.js';
import { CODES_GESTES, gesteParCode, gabaritsDuGeste, competencesDuGabarit } from './graphe.js';
import { tirerItemPhysique } from './gabarits-physique.js';

// Le CONFIG de l'appli : d'abord les réglages de l'ENGIN, recopiés du cœur (`...` recopie tous les
// champs d'un objet dans celui qu'on fabrique), puis ceux qui ne regardent que l'appli. Un essai
// (test/adaptatif-commun.test.js) vérifie que personne n'a réécrit ici un réglage du cœur : le
// cœur ne le verrait pas. L'objet est GELÉ (Object.freeze, à la fin), comme celui du cœur : une
// écriture en marche (« CONFIG.TAILLE_FENETRE = 3 ») changerait ce que lit l'appli, mais pas ce
// que lit le cœur, sans rien dire ; gelé, elle lève une erreur.
export const CONFIG = Object.freeze({
  ...CONFIG_DE_L_ENGIN,
  PALIER_2_DES: 0.5,           // taux à partir duquel le niveau 4 propose a = 2x, 3x
  PALIER_3_DES: 0.8,           // taux à partir duquel il propose la seconde lettre
  // ── Tranche 2 ── (les réglages des modes et du rappel sont dans le cœur)
  TUILES_DISTRACTEURS_MAX: 4,     // distracteurs au plus dans un jeu de tuiles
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
});

// Réexportés tels quels : les trois modes de saisie (trous, tuiles, chasse), et l'état d'une
// compétence (taux, maîtrise, nombre de tentatives). Voir commun/adaptatif.js.
export { MODES, etatCompetence };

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

// ── Réunir les réponses de deux copies (tranche E2, relecture, 10/12/2026) ────────────────
// Depuis la tranche E2, « Ma séance », dans le jeu de sciences, range aussi des réponses dans
// cette progression. Deux copies divergent alors couramment : l'appli et le jeu ouverts dans
// deux onglets, une copie restée hors ligne, deux appareils. Avant, la copie la plus récente
// gagnait TOUT, et les réponses de l'autre étaient perdues (relecture de E2 : trois scénarios
// reproduits). Désormais, comme pour les étapes dorées (reunirValidees), chaque copie reçoit
// les réponses que l'autre a de plus. Une réponse est reconnue à sa date : deux réponses ne
// sont jamais données à la même milliseconde.
// Ce qui n'est pas une réponse (les sessions, les défis, la physique, le dragon) suit toujours
// la règle d'avant : la copie retenue l'emporte.
//
// LES EFFACEMENTS. Réunir ne doit pas faire revenir ce que le parent a effacé : sinon, une
// copie restée ouverte rapporterait tout ce qu'une réinitialisation vient de retirer. Le serveur
// laisse donc une marque datée à chaque réinitialisation (`effacements`, voir la route
// /api/parent/reinitialiser de serveur.js) : { tout: date } pour « tout réinitialiser »,
// { competences: { DIST: date } } pour une compétence. Une réponse plus ancienne que la marque
// ne revient pas, et une copie périmée la perd en apprenant la marque. Une remise à neuf
// (`neuveDepuis`) vaut une marque « tout ».

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste.
function estUnObjet(valeur) {
  return Boolean(valeur) && typeof valeur === 'object' && !Array.isArray(valeur);
}

// Les noms qu'on ne recopie jamais d'un objet à l'autre : ils toucheraient à la mécanique du
// langage (le « prototype » des objets) au lieu d'ajouter une compétence.
const NOMS_INTERDITS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Les marques d'effacement de plusieurs copies, réunies.
 * Reçoit : les champs `effacements` des copies (n'importe quoi : une marque abîmée est ignorée).
 * Renvoie : { tout?, competences } avec, pour chaque clé, la date la plus récente. Les dates
 * ISO se comparent comme du texte.
 */
function reunirEffacements(...marques) {
  const reunies = { competences: {} };
  for (const marque of marques) {
    if (!estUnObjet(marque)) continue;
    if (typeof marque.tout === 'string' && (reunies.tout === undefined || marque.tout > reunies.tout)) reunies.tout = marque.tout;
    if (!estUnObjet(marque.competences)) continue;
    for (const [code, date] of Object.entries(marque.competences)) {
      if (typeof date !== 'string' || NOMS_INTERDITS.has(code)) continue;
      if (!Object.hasOwn(reunies.competences, code) || date > reunies.competences[code]) reunies.competences[code] = date;
    }
  }
  return reunies;
}

// Trie une liste de réponses par date, sur place, sans changer l'ordre de deux réponses de même
// date (le tri du langage est « stable »). Une réponse sans date (très ancienne) passe devant.
function trierParDate(liste) {
  const dateDe = (t) => (estUnObjet(t) && typeof t.date === 'string' ? t.date : '');
  liste.sort((a, b) => (dateDe(a) < dateDe(b) ? -1 : dateDe(a) > dateDe(b) ? 1 : 0));
}

/**
 * Réunit dans une progression les réponses d'une autre copie.
 * Reçoit : progression : la copie qu'on garde (modifiée sur place) ;
 *          autre       : l'autre copie (n'importe quoi : une copie abîmée n'apporte rien).
 * Renvoie : le nombre de réponses ajoutées (0 : rien de neuf).
 * Ce qu'elle fait, dans l'ordre :
 *   1. réunit les marques d'effacement des deux copies, et retire de la progression ce qui est
 *      plus ancien qu'une marque (une copie périmée apprend la réinitialisation) ;
 *   2. ajoute les réponses de l'autre copie qui manquent : dans la fenêtre de chaque compétence
 *      (les TAILLE_FENETRE plus récentes restent) et dans l'historique (les TAILLE_HISTORIQUE
 *      plus récentes restent), rangées par date ;
 *   3. recalcule la série (les justes d'affilée à la fin de l'historique réuni) ;
 *   4. garde les marques réunies, pour les prochaines réunions.
 * Une réponse sans date ne passe jamais d'une copie à l'autre : on ne saurait pas la reconnaître.
 * Idempotente : une seconde réunion avec la même copie ne change rien.
 */
export function reunirReponses(progression, autre) {
  const aLaForme = (p) => estUnObjet(p) && estUnObjet(p.competences) && Array.isArray(p.historique);
  if (!aLaForme(progression)) return 0;
  const lisible = aLaForme(autre);

  // 1. Les effacements : la date avant laquelle tout est effacé, et celle de chaque compétence.
  const effacements = reunirEffacements(progression.effacements, lisible ? autre.effacements : undefined);
  const plusTard = (a, b) => (a > b ? a : b);
  const seuilTout = [effacements.tout ?? '', neuveDepuis(progression), lisible ? neuveDepuis(autre) : ''].reduce(plusTard, '');
  const seuilDe = (code) => plusTard(seuilTout, Object.hasOwn(effacements.competences, code) ? effacements.competences[code] : '');
  const aUneDate = (t) => estUnObjet(t) && typeof t.date === 'string';
  const tentativeEffacee = (code, t) => aUneDate(t) && t.date < seuilDe(code);
  // Une ligne d'historique est effacée avec n'importe laquelle des compétences de son gabarit.
  // Un gabarit que l'appli ne connaît pas (ceux du jeu, « vec-milieu ») est sa propre compétence.
  const ligneEffacee = (t) => {
    if (!aUneDate(t)) return false;
    const codes = competencesDuGabarit(t.gabarit);
    return (codes.length > 0 ? codes : [t.gabarit]).some((code) => t.date < seuilDe(code));
  };
  for (const code of Object.keys(progression.competences)) {
    const competence = progression.competences[code];
    if (estUnObjet(competence) && Array.isArray(competence.tentatives)) {
      competence.tentatives = competence.tentatives.filter((t) => !tentativeEffacee(code, t));
    }
  }
  progression.historique = progression.historique.filter((t) => !ligneEffacee(t));

  // 2. Les réponses de l'autre copie qui manquent ici. On note la date de chacune : une même
  // réponse est dans la fenêtre de chaque compétence de son item ET dans l'historique.
  const ajoutees = new Set();
  if (lisible) {
    // Une tentative est reconnue à sa date, à son verdict, à son code et à son temps.
    const cleTentative = (t) => `${t.date}|${t.juste}|${t.code}|${t.temps}`;
    for (const code of Object.keys(autre.competences)) {
      const venue = autre.competences[code];
      if (NOMS_INTERDITS.has(code) || !estUnObjet(venue) || !Array.isArray(venue.tentatives)) continue;
      const ici = Object.hasOwn(progression.competences, code) ? progression.competences[code] : undefined;
      // Une compétence abîmée ici : on n'y touche pas (on ne répare pas ce qu'on ne comprend pas).
      if (ici !== undefined && !(estUnObjet(ici) && Array.isArray(ici.tentatives))) continue;
      const liste = ici?.tentatives ?? [];
      const vues = new Set(liste.filter(aUneDate).map(cleTentative));
      const manquantes = [];
      for (const t of venue.tentatives) {
        if (!aUneDate(t) || tentativeEffacee(code, t) || vues.has(cleTentative(t))) continue;
        vues.add(cleTentative(t));
        manquantes.push({ ...t });
        ajoutees.add(t.date);
      }
      if (manquantes.length === 0) continue;
      const reunie = [...liste, ...manquantes];
      trierParDate(reunie);
      progression.competences[code] = { ...(ici ?? {}), tentatives: reunie.slice(-CONFIG.TAILLE_FENETRE) };
    }
    // Une ligne d'historique est reconnue à sa date et à son gabarit.
    const cleLigne = (t) => `${t.date}|${t.gabarit}`;
    const vues = new Set(progression.historique.filter(aUneDate).map(cleLigne));
    const lignes = [];
    for (const t of autre.historique) {
      if (!aUneDate(t) || typeof t.gabarit !== 'string' || ligneEffacee(t) || vues.has(cleLigne(t))) continue;
      vues.add(cleLigne(t));
      lignes.push(JSON.parse(JSON.stringify(t))); // une copie : les deux copies ne partagent rien
      ajoutees.add(t.date);
    }
    if (lignes.length > 0) {
      const reuni = [...progression.historique, ...lignes];
      trierParDate(reuni);
      progression.historique = reuni.slice(-CONFIG.TAILLE_HISTORIQUE);
    }
  }

  // 3. La série : les justes d'affilée à la fin de l'historique réuni. Si tout l'historique est
  // juste, la série a pu commencer avant lui : la plus longue des deux copies reste.
  if (ajoutees.size > 0) {
    let fin = 0;
    for (let i = progression.historique.length - 1; i >= 0 && progression.historique[i]?.juste === true; i -= 1) fin += 1;
    const series = [progression.serie, lisible ? autre.serie : 0].filter(Number.isInteger);
    progression.serie = fin === progression.historique.length ? Math.max(fin, ...series) : fin;
  }

  // 4. Les marques, gardées pour la prochaine réunion (pas de champ s'il n'y en a aucune).
  if (effacements.tout !== undefined || Object.keys(effacements.competences).length > 0) progression.effacements = effacements;
  return ajoutees.size;
}

/**
 * Le poids d'une compétence dans le tirage (rappel espacé compris) : voir poidsCompetence dans
 * commun/adaptatif.js. Le cœur exige l'instant présent ; ici, faute d'instant donné, on lit
 * l'horloge de l'appareil, comme avant la tranche E1.
 * Reçoit : la progression, le code, l'instant présent (facultatif) : un NOMBRE de millisecondes,
 *          comme Date.now() ou Date.parse(…), pas un objet Date (le cœur le refuserait).
 * Renvoie : un nombre strictement positif.
 */
export function poidsCompetence(progression, code, maintenant = Date.now()) {
  return poidsDuCoeur(progression, code, maintenant);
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
 * Choisit le mode de saisie d'un item (brief §7) : compétence faible → trous ;
 * en progrès → tuiles ; proche de la maîtrise → chasse ; maîtrisée → au
 * hasard. La compétence la plus faible de l'item décide (modeSouhaite, dans le
 * cœur). Un mode forcé court-circuite l'échelle, pas la garde de la chasse ni
 * les modes admis par le gabarit (modeAdmis, dans le cœur : un gabarit qui
 * n'admet pas les tuiles reçoit des trous à leur place).
 * Reçoit : la progression, l'item, un générateur, et le mode forcé
 * ('trous' | 'tuiles' | 'chasse', autre chose = l'engin choisit).
 * Renvoie : 'trous' | 'tuiles' | 'chasse'.
 */
export function choisirMode(progression, item, hasard, modeForce = null) {
  // Le mode forcé passe devant ; sinon, l'échelle (qui ne tire au hasard que pour une compétence maîtrisée).
  let mode = MODES.includes(modeForce) ? modeForce : modeSouhaite(progression, item.competences, hasard);
  const admis = item.modes ?? MODES; // un gabarit qui ne dit rien admet les trois modes
  mode = modeAdmis(admis, mode);
  // La chasse demande assez d'erreurs nommées dans la table de l'item (chasse.js, propre à l'appli).
  if (mode === 'chasse' && !chasseEligible(item, hasard)) mode = modeAdmis(admis, 'tuiles');
  return mode;
}

/**
 * Choisit l'exercice suivant.
 * Reçoit : la progression, un générateur, et des options
 *   { modeForce: mode imposé ou null, maintenant: instant courant en ms (un nombre, pas un objet Date),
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

  // Un gabarit qui entraîne la compétence, en écartant les derniers joués (gabaritsEspaces, dans
  // le cœur : s'il n'en reste aucun, il accepte une répétition plutôt que rien).
  const candidats = GABARITS.filter((g) => niveauxJoues.includes(g.niveau) && g.competences.includes(competence));
  const gabarit = hasard.choisir(gabaritsEspaces(candidats, historique));

  // Palier du niveau 4 : il monte avec le taux, et on laisse un peu de hasard
  // pour que les paliers bas restent visités.
  const palierMax = palierPour(progression, competence);
  const optionsTirage = { palier: hasard.entier(1, palierMax) };
  const avecMode = (item) => { item.mode = choisirMode(progression, item, hasard, modeForce); return item; };

  // Des coefficients absents des derniers items (dejaTire, dans le cœur) : on retire jusqu'à 30 fois.
  for (let essai = 0; essai < 30; essai++) {
    const item = tirerItem(gabarit, hasard, optionsTirage);
    if (!dejaTire(historique, item)) return avecMode(item);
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

  // Comme choisirItem : un gabarit pas trop récent, puis des coefficients neufs (le cœur, encore).
  const gabarit = hasard.choisir(gabaritsEspaces(candidats, historique));

  let item = tirerItemPhysique(gabarit, hasard);
  for (let essai = 0; essai < 30; essai++) {
    if (!dejaTire(historique, item)) break;
    item = tirerItemPhysique(gabarit, hasard);
  }
  item.mode = choisirMode(progression, item, hasard, modeForce);
  return item;
}

/**
 * Enregistre une tentative dans la progression (mutation en place) : voir enregistrerTentative
 * dans commun/adaptatif.js. Le cœur exige la date de la réponse ; ici, c'est l'heure de
 * l'appareil, comme avant la tranche E1.
 * Reçoit : la progression, l'item, le diagnostic, le temps de réponse en ms.
 * Met à jour la fenêtre de chaque compétence de l'item, l'historique, la série.
 * Renvoie : la progression.
 */
export function enregistrerTentative(progression, item, diagnostic, tempsMs) {
  return enregistrerDansLeCoeur(progression, item, diagnostic, tempsMs, new Date().toISOString());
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
