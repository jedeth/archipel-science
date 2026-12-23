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
// UN DEVOIR FINI LE RESTE (23/12/2026, PROCHAINE-TRANCHE.md § 1, défaut trouvé par claude.ai). L'historique
// ne garde que les 200 dernières réponses : un devoir de 20, fini, puis 190 autres réponses, retombait à
// « 10 sur 20, en retard », et revenait dans « Aujourd'hui ». Désormais l'avancement ne redescend jamais :
//   · le serveur garde, dans le fichier des devoirs, le plus haut compte atteint (« meilleur ») et, au
//     quota, la date de fin (« faitLe ») : olympiade/serveur.js, tenirLesDevoirs ;
//   · le jeu tient aussi son compte à part, réponse par réponse (jeu-physique/src/lib/devoirs.js), et le
//     dépose avec la progression (« comptesDesDevoirs ») : 250 réponses faites hors ligne, déposées d'un
//     coup, comptent toutes, même si l'historique n'en garde que 200.
// Le compte montré est le plus grand des trois : celui de l'historique, le meilleur gardé, celui du jeu.
// L'historique ne grandit pas : cela n'aurait fait que repousser le défaut.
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
 * Reçoit : le devoir (avec, s'il les a, « meilleur » et « faitLe », gardés par le serveur), l'historique de
 *          la progression, l'instant courant (ms), la fonction qui dit si une ligne d'historique est dans
 *          le périmètre (celle de l'appli, qui connaît ses gabarits), et le compte tenu par le jeu (0 s'il
 *          n'y en a pas).
 * Renvoie : { fait, justes, erreurs (par code), etat, faitLe }. « fait » : le plus grand de l'historique,
 *          du meilleur gardé et du compte du jeu (il ne redescend jamais) ; « justes » et « erreurs » :
 *          ceux de l'historique ; « etat » : 'clos' (le parent l'a clos), 'fait' (le quota a été atteint),
 *          'en retard' (l'échéance est passée) ou 'en cours'. Rien n'est punitif : « en retard » n'enlève
 *          rien, c'est une information pour le parent. « faitLe » : la date de fin gardée ; sinon, quand
 *          l'historique atteint le quota, la date de la réponse qui l'a atteint ; sinon null.
 */
export function avancementDuDevoir(devoir, historique, maintenant, dansLePerimetre, compteDuJeu = 0) {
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
  const entier = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);
  const fait = Math.max(lignes.length, entier(devoir.meilleur), entier(compteDuJeu));
  const faitLe = typeof devoir.faitLe === 'string' ? devoir.faitLe : lignes.length >= devoir.nombre ? lignes[devoir.nombre - 1].date : null;
  let etat = 'en cours';
  if (devoir.clos) etat = 'clos';
  else if (fait >= devoir.nombre || faitLe !== null) etat = 'fait';
  else if (maintenant > fin) etat = 'en retard';
  return { fait, justes: lignes.filter((t) => t.juste).length, erreurs, etat, faitLe };
}

/*
  Le compte qu'un jeu a tenu pour un devoir, lu dans la progression (« comptesDesDevoirs », { id: n }).
  Reçoit : la progression, l'identifiant du devoir. Renvoie : un entier, 0 s'il n'y en a pas.
*/
export function compteDuJeuPour(progression, id) {
  const n = progression?.comptesDesDevoirs?.[id];
  return Number.isInteger(n) && n >= 0 ? n : 0;
}

/** Les noms des chapitres d'un devoir, en toutes lettres : « les puissances et la physique », ou ''. */
export function nomsDesChapitres(devoir) {
  const noms = chapitresDuDevoir(devoir).map((cle) => chapitreParCle(cle).nom);
  return noms.length <= 1 ? noms.join('') : `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)}`;
}
