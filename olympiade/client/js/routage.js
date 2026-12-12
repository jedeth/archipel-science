// client/js/routage.js — le détour par l'atelier, et le retour à l'exercice.
//
// Rôle : quand un élève rate une étape de GESTE dans un exercice de physique
// (isoler t, calculer v…) et que ce geste n'est pas encore maîtrisé, on
// l'envoie s'entraîner sur ce geste à l'atelier, puis on le RAMÈNE exactement
// où il était : même exercice, mêmes valeurs, même étape (brief §7.2). C'est
// l'idée centrale du module chute libre : relier un modèle physique aux gestes
// mathématiques qu'il réclame.
//
// Ce module tient le DÉTOUR comme une petite machine à états, sans écran :
//   · demarrerRoutage : on part en détour ; il note tout ce qu'il faudra pour
//     revenir (l'exercice et son tirage, l'étape, le journal des étapes déjà
//     faites, la session en cours) ;
//   · noterItemDetour : chaque item de l'atelier fait avancer le détour, jusqu'au
//     critère de retour (« pret ») ou au plafond d'items (« partiel ») ;
//   · reprendreExercice : on revient ; il reconstruit l'exercice et son déroulé.
// Le détour est un objet JSON simple : il vit dans progression.routage_en_cours
// et voyage jusqu'au serveur. Fermer l'application au milieu ne perd rien.
//
// Les décisions du 09/11 (Jérôme) : retour après CONFIG.ROUTAGE_REUSSITES_POUR_RETOUR
// réussites d'affilée dont au moins une en forme habillée ; au plus
// CONFIG.ROUTAGE_MAX_ITEMS items avant de proposer de revenir quand même.
//
// À lire après physique.js ; ecran-physique.js et interface.js s'en servent.

import { CONFIG } from './adaptatif.js';
import { construireExercice } from './physique.js';

/**
 * Part en détour.
 * Reçoit : { deroule (l'exercice en cours, arrêté sur l'étape ratée), geste (son
 *          code), session ({ ordre, rang, finis } : où l'on en est dans la session,
 *          finis = les journaux des exercices déjà terminés), date (« 2026-11-09 ») }.
 * Renvoie : le détour, un objet JSON :
 *   { modele, exercice, tirage, etape, geste, journal, detours, session,
 *     serie (les formes réussies d'affilée : 'nue' | 'habillee'), items,
 *     statut ('en_cours' | 'pret' | 'partiel'), debut }.
 */
export function demarrerRoutage({ deroule, geste, session, date }) {
  return {
    modele: deroule.exercice.modele ?? 'chute_libre', // la chute libre, ou Pythagore (tranche 15)
    exercice: deroule.exercice.id,
    tirage: { ...deroule.exercice.tirage },
    etape: deroule.index,
    geste,
    journal: deroule.journal.map((l) => ({ ...l })),
    detours: (deroule.detours ?? []).map((x) => ({ ...x })),
    session: JSON.parse(JSON.stringify(session)),
    serie: [],
    items: 0,
    statut: 'en_cours',
    debut: date,
  };
}

/**
 * Un item de l'atelier vient d'être jugé : le détour avance.
 * Reçoit : le détour (modifié), l'item ({ competences, habille }) et son verdict.
 * Renvoie : le statut : 'pret' (on peut revenir), 'partiel' (le plafond est
 *           atteint sans le critère), ou 'en_cours'.
 * Un item d'un autre geste (l'élève a ouvert un autre atelier) ne compte pas.
 */
export function noterItemDetour(routage, item, verdict) {
  if (!item.competences.includes(routage.geste)) return routage.statut;
  routage.items++;
  // La série : les formes des réussites d'affilée ; un échec la vide.
  if (verdict.juste) routage.serie.push(item.habille ? 'habillee' : 'nue');
  else routage.serie = [];
  const n = CONFIG.ROUTAGE_REUSSITES_POUR_RETOUR;
  // Les n dernières réussites d'affilée, dont au moins une avec des grandeurs
  // physiques : l'élève vient d'échouer en habillé, c'est là qu'il doit tenir.
  const critere = routage.serie.length >= n && routage.serie.slice(-n).includes('habillee');
  // Recalculé à chaque item, jamais figé : un élève qui avait atteint le critère
  // puis rate (après une reprise, par exemple) n'est plus « pret » (relecture du 09/11).
  if (critere) routage.statut = 'pret';
  else routage.statut = routage.items >= CONFIG.ROUTAGE_MAX_ITEMS ? 'partiel' : 'en_cours';
  return routage.statut;
}

/**
 * Revient à l'exercice : le reconstruit depuis son tirage, et rend un déroulé
 * arrêté sur l'étape ratée, avec le journal d'avant, le détour ajouté à la liste
 * de l'exercice, et la marque « déjà routé ici » (jamais deux détours sur la
 * même étape).
 * Reçoit : le détour (tel que la progression le garde).
 * Renvoie : { deroule, session }.
 */
export function reprendreExercice(routage) {
  const exercice = construireExercice(routage.exercice, routage.tirage);
  const deroule = {
    exercice,
    index: routage.etape,
    // Zéro : une valeur trop arrondie garde son second essai. C'est detourFait,
    // pas ce compteur, qui interdit un second détour (et marque l'étape « pas du
    // premier coup » dans le journal).
    essais: 0,
    fini: false,
    journal: routage.journal.map((l) => ({ ...l })),
    // partiel : revenu « quand même », après le plafond d'items sans le critère
    // (le statut au moment du retour ; atteindre le critère ensuite efface le partiel).
    detours: [...routage.detours.map((x) => ({ ...x })), { geste: routage.geste, items: routage.items, partiel: routage.statut === 'partiel', resultat: null }],
    detourFait: routage.etape,
  };
  return { deroule, session: JSON.parse(JSON.stringify(routage.session)) };
}
