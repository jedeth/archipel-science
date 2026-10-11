// client/js/creature.js — le dragon : ses stades, et son dessin.
//
// Rôle : la récompense calme du jeu. Un dragon en SVG qui évolue par stades
// selon la part des compétences maîtrisées, nommé par l'élève, et qui
// n'évolue JAMAIS en arrière (brief §8). La partie pure (compter, calculer
// le stade, le mettre à jour, dire ce qu'il manque, dessiner en chaîne) est
// testée en Node ; une seule fonction touche le DOM.
//
// Pourquoi des parts du catalogue plutôt que des nombres fixes : le catalogue
// de compétences va grandir (7 aujourd'hui, 11 avec les niveaux 5, 6 et
// bonus). Le stade mémorisé dans la progression ne redescend pas quand la
// part baisse. À lire après adaptatif.js.

import { CONFIG, etatCompetence } from './adaptatif.js';
import { LIBELLES_COMPETENCES } from './gabarits.js';

/** Les noms des six stades, pour l'écran et le texte alternatif. */
export const NOMS_STADES = ['œuf', 'éclosion', 'petit dragon', 'jeune dragon', 'grand dragon', 'dragon accompli'];

/** Le nombre de compétences du catalogue aujourd'hui. */
export const TOTAL_CATALOGUE = Object.keys(LIBELLES_COMPETENCES).length;

/** Le nom par défaut, tant que l'élève n'en a pas donné. */
export const NOM_PAR_DEFAUT = 'ton dragon';

/** Le champ creature de la progression, créé s'il manque (progressions anciennes). */
function creatureDe(progression) {
  progression.creature ??= { nom: null, stade: 0 };
  return progression.creature;
}

/**
 * Compte les compétences du catalogue que l'élève maîtrise.
 * Reçoit : la progression. Renvoie : un entier.
 */
export function nombreMaitrisees(progression) {
  return Object.keys(LIBELLES_COMPETENCES).filter((code) => etatCompetence(progression, code).maitrisee).length;
}

/** Le nombre de compétences qu'exige le stade i, pour un catalogue de `total`. */
function seuilEnCompetences(i, total) {
  const part = CONFIG.STADES_CREATURE[i];
  return part >= 1 ? total : Math.ceil(total * part);
}

/**
 * Le stade qu'un nombre de compétences maîtrisées vaut.
 * Reçoit : nb (maîtrisées) et total (taille du catalogue).
 * Renvoie : le plus grand stade dont le seuil est atteint ; 0 si total vaut 0.
 */
export function stadeCalcule(nb, total) {
  if (total <= 0) return 0;
  let stade = 0;
  for (let i = 1; i < CONFIG.STADES_CREATURE.length; i++) {
    if (nb >= seuilEnCompetences(i, total)) stade = i;
  }
  return stade;
}

/**
 * Met à jour le stade mémorisé : le plus grand du calculé et du mémorisé.
 * Reçoit : la progression (mutée) et le total du catalogue.
 * Renvoie : { stade, evolue } — evolue vaut vrai si le stade vient de monter.
 */
export function mettreAJourStade(progression, total = TOTAL_CATALOGUE) {
  const creature = creatureDe(progression);
  const calcule = stadeCalcule(nombreMaitrisees(progression), total);
  const evolue = calcule > creature.stade;
  if (evolue) creature.stade = calcule;
  return { stade: creature.stade, evolue };
}

/**
 * Combien de compétences manquent pour le stade suivant le stade mémorisé.
 * Reçoit : la progression et le total. Renvoie : un entier ≥ 1, ou null au
 * dernier stade. Jamais 0 : si le seuil est déjà atteint, le stade monte
 * à la prochaine mise à jour, et d'ici là on dit « 1 ».
 */
export function prochainSeuil(progression, total = TOTAL_CATALOGUE) {
  const { stade } = creatureDe(progression);
  if (stade >= CONFIG.STADES_CREATURE.length - 1) return null;
  return Math.max(1, seuilEnCompetences(stade + 1, total) - nombreMaitrisees(progression));
}
