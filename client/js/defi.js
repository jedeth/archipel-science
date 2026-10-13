// client/js/defi.js — le mode défi : un monstre, un dragon, un record.
//
// Rôle : un jeu bonus, réservé à un niveau entièrement maîtrisé (brief §8).
// Un monstre avance d'un pas vers le dragon toutes les N secondes sans
// réponse ; une bonne réponse le fait reculer ; une erreur gèle le temps et
// affiche la correction ; quand il arrive, la partie est finie et le nombre
// de bonnes réponses devient un record personnel. Jamais de perte : arrêter
// compte comme une partie, le record ne baisse jamais, le dragon ne subit rien.
//
// Trois parties : les RÈGLES (pures, testées en Node : le temps réel n'y
// entre jamais), la SCÈNE (le SVG du monstre et du dragon), le CYCLE
// (l'écran : minuteur, items, saisie, juge). À lire après creature.js et saisie.js.

import { CONFIG } from './adaptatif.js';

// ── Règles ───────────────────────────────────────────────────────────────────

/**
 * Un défi neuf sur un niveau : le monstre au départ, rien de compté.
 * Reçoit : le numéro du niveau. Renvoie : l'état du défi, que les fonctions
 * ci-dessous modifient en place (`joues` : les items déjà vus, pour l'espacement).
 */
export function creerDefi(niveau) {
  return { niveau, position: 0, justes: 0, items: 0, gele: false, fini: false, joues: [] };
}

/** Un pas du monstre, sauf gelé ou fini ; arrivé à la distance, le défi est fini. */
export function avancer(defi) {
  if (defi.gele || defi.fini) return defi;
  defi.position += 1;
  if (defi.position >= CONFIG.DEFI_DISTANCE) defi.fini = true;
  return defi;
}

/** Une bonne réponse : le monstre recule d'un pas (jamais sous zéro), on compte. */
export function reussir(defi) {
  defi.justes += 1;
  defi.items += 1;
  defi.position = Math.max(0, defi.position - 1);
  return defi;
}

/** Une erreur : le temps se gèle (le monstre s'endort), l'item compte, pas la bonne réponse. */
export function rater(defi) {
  defi.items += 1;
  defi.gele = true;
  return defi;
}

/** Fin du gel : le temps repart. */
export function reprendre(defi) {
  defi.gele = false;
  return defi;
}

/** L'élève arrête (ou le monstre arrive) : la partie est finie, le score reste. */
export function arreter(defi) {
  defi.fini = true;
  return defi;
}

/**
 * Le délai avant le prochain pas, en secondes : il se resserre à chaque
 * bonne réponse (facteur DEFI_ACCELERATION, élevé à la puissance du nombre
 * de bonnes réponses), sans descendre sous le plancher. Ainsi le monstre
 * finit toujours par arriver, et le record a un sens.
 */
export function secondesParPas(defi) {
  return Math.max(CONFIG.DEFI_PLANCHER_SECONDES, CONFIG.DEFI_SECONDES_PAR_PAS * CONFIG.DEFI_ACCELERATION ** defi.justes);
}

// ── Progression ──────────────────────────────────────────────────────────────

/** Vrai si c'est une partie lisible : niveau et justes entiers. */
function estPartie(x) {
  return !!x && typeof x === 'object' && Number.isInteger(x.niveau) && Number.isInteger(x.justes) && x.justes >= 0;
}

/**
 * Le champ `defis` de la progression, remis d'aplomb et posé sur elle :
 * absent → vide ; parties non lisibles écartées ; records non entiers
 * ignorés ; un record manquant est recalculé depuis les parties. Une
 * progression des tranches 1 à 4 (sans ce champ) passe donc telle quelle.
 * Reçoit : la progression (modifiée). Renvoie : `progression.defis`.
 */
export function defisDe(progression) {
  const brut = progression.defis && typeof progression.defis === 'object' ? progression.defis : {};
  const parties = (Array.isArray(brut.parties) ? brut.parties : []).filter(estPartie)
    .map((x) => ({
      niveau: x.niveau,
      justes: x.justes,
      items: Number.isInteger(x.items) ? x.items : x.justes,
      duree: Number.isFinite(x.duree) ? x.duree : 0,
      date: typeof x.date === 'string' ? x.date : '',
    }));
  const records = {};
  const bruts = brut.records && typeof brut.records === 'object' ? brut.records : {};
  for (const [niveau, r] of Object.entries(bruts)) {
    if (r && Number.isInteger(r.justes) && r.justes >= 0) records[niveau] = { justes: r.justes, date: typeof r.date === 'string' ? r.date : '' };
  }
  // Un niveau sans record dans le champ brut le retrouve dans ses parties
  // (la meilleure ; la première en cas d'égalité).
  for (const partie of parties) {
    if (partie.niveau in bruts) continue; // le champ brut avait son mot à dire, même invalide : on ne devine pas
    if (!records[partie.niveau] || records[partie.niveau].justes < partie.justes) {
      records[partie.niveau] = { justes: partie.justes, date: partie.date };
    }
  }
  progression.defis = { records, parties };
  return progression.defis;
}

/** Vrai si ce défi bat strictement le record du niveau (ou s'il n'y en a pas). */
export function estRecord(progression, defi) {
  const record = defisDe(progression).records[defi.niveau];
  return !record || defi.justes > record.justes;
}

/**
 * Enregistre une partie finie : l'ajoute aux parties (bornées, les plus
 * récentes en fin) et monte le record du niveau si elle le bat. Jamais à la
 * baisse. Reçoit : la progression, le défi, la durée en ms (hors gel), la date ISO.
 * Renvoie : `progression.defis`.
 */
export function enregistrerDefi(progression, defi, duree, date = new Date().toISOString()) {
  const nouveau = estRecord(progression, defi); // passe par defisDe, qui pose progression.defis
  const defis = progression.defis;
  if (nouveau) defis.records[defi.niveau] = { justes: defi.justes, date };
  defis.parties.push({ niveau: defi.niveau, justes: defi.justes, items: defi.items, duree, date });
  if (defis.parties.length > CONFIG.DEFI_PARTIES_MAX) defis.parties.splice(0, defis.parties.length - CONFIG.DEFI_PARTIES_MAX);
  return defis;
}
