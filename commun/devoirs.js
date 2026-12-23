// commun/devoirs.js — compter un devoir, dans l'appli comme dans le jeu.
//
// (23 décembre 2026, les devoirs dans le jeu : PROCHAINE-TRANCHE.md partie C ;
// journal/2026-12-23-tout-dans-le-jeu.md.) Un devoir est un quota posé par le parent (« 20 exercices du
// niveau 4 avant le 17 »). Il ne garde aucun avancement : on compte, dans l'historique de la progression,
// les réponses faites dans son périmètre, entre sa création et la fin du jour de l'échéance. Ce calcul
// était dans l'appli seule (olympiade/client/js/devoirs.js) ; le jeu doit maintenant le faire aussi, et
// les réponses du jeu doivent compter. Ce qui ne dépend pas des gabarits de l'appli est donc écrit ici,
// une fois.
//
// UN DEVOIR EN RETARD SE FAIT ENCORE, SANS REPROCHE (le brief du 23/12/2026). Avant, on ne comptait que les
// réponses faites jusqu'à la fin du jour d'échéance : un devoir en retard ne pouvait plus avancer. On
// compte désormais toutes les réponses faites depuis sa création ; il reste « en retard » tant que le
// quota n'est pas atteint, puis il est « fait ».
//
// LE PÉRIMÈTRE D'UN DEVOIR, en deux parties qui s'ajoutent :
//   · des niveaux de l'appli (et, s'il le faut, quelques-unes de leurs compétences), comme avant ;
//   · depuis le 23/12/2026, des CHAPITRES du jeu (« les puissances », « la physique » :
//     commun/chapitres-du-moment.js), facultatifs.
// Une réponse de l'appli (son gabarit est un gabarit de l'appli) : l'appli seule sait la juger, par son
// gabarit. Une réponse du jeu porte ses compétences dans l'historique (« competences », écrit depuis le
// 23/12/2026 : commun/adaptatif.js) : elle compte si son gabarit est d'un chapitre du devoir, ou si une
// de ses compétences est une compétence admise par ses niveaux (« lit2-carre-plus » range IR_CARRE_PLUS).
//
// Logique pure, essayée par devoirs.test.js.

import { competencesDuChapitre, chapitreParCle } from './chapitres-du-moment.js';

/**
 * La fin du jour d'échéance, en millisecondes, à l'heure LOCALE : un devoir « avant le 17 » se travaille
 * jusqu'au 17 à minuit, pas jusqu'à 2 h du matin en heure universelle.
 * Reçoit : le devoir. Renvoie : un instant en ms.
 */
export function finEcheance(devoir) {
  return new Date(`${devoir.echeance}T23:59:59.999`).getTime();
}

/** Les chapitres d'un devoir (des clés connues), ou [] : un devoir d'avant le 23/12/2026 n'en a pas. */
export function chapitresDuDevoir(devoir) {
  return Array.isArray(devoir?.chapitres) ? devoir.chapitres.filter((cle) => chapitreParCle(cle) !== null) : [];
}

/**
 * Une réponse du JEU est-elle dans le périmètre du devoir ?
 * Reçoit : le devoir, la ligne d'historique (avec « competences »), et les compétences de l'appli que ses
 *          niveaux admettent (celles des niveaux, ou celles que le parent a cochées).
 * Renvoie : un booléen.
 */
export function reponseDuJeuDansLeDevoir(devoir, ligne, admises) {
  if (!Array.isArray(ligne.competences)) return false;
  if (chapitresDuDevoir(devoir).some((cle) => competencesDuChapitre(cle).includes(ligne.gabarit))) return true;
  return ligne.competences.some((code) => admises.includes(code));
}

/**
 * L'avancement d'un devoir : les réponses de son périmètre faites depuis sa création (même après
 * l'échéance : un devoir en retard se fait encore).
 * Reçoit : le devoir, l'historique de la progression, l'instant courant (ms), et la fonction qui dit si
 *          une ligne d'historique est dans le périmètre (celle de l'appli, qui connaît ses gabarits).
 * Renvoie : { fait, justes, erreurs (par code), etat }, où « etat » vaut 'clos' (le parent l'a clos),
 *          'fait' (le quota est atteint), 'en retard' (l'échéance est passée) ou 'en cours'. Rien n'est
 *          punitif : « en retard » n'enlève rien, c'est une information pour le parent.
 */
export function avancementDuDevoir(devoir, historique, maintenant, dansLePerimetre) {
  const debut = Date.parse(devoir.creeLe);
  const fin = finEcheance(devoir);
  const lignes = (historique ?? []).filter((t) => {
    const d = Date.parse(t.date);
    return Number.isFinite(d) && d >= debut && dansLePerimetre(t);
  });
  const erreurs = {};
  for (const t of lignes) {
    if (t.juste) continue;
    const code = t.code ?? 'CALCUL';
    erreurs[code] = (erreurs[code] ?? 0) + 1;
  }
  let etat = 'en cours';
  if (devoir.clos) etat = 'clos';
  else if (lignes.length >= devoir.nombre) etat = 'fait';
  else if (maintenant > fin) etat = 'en retard';
  return { fait: lignes.length, justes: lignes.filter((t) => t.juste).length, erreurs, etat };
}

/** Les noms des chapitres d'un devoir, en toutes lettres : « les puissances et la physique », ou ''. */
export function nomsDesChapitres(devoir) {
  const noms = chapitresDuDevoir(devoir).map((cle) => chapitreParCle(cle).nom);
  return noms.length <= 1 ? noms.join('') : `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)}`;
}
