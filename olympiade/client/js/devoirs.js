// client/js/devoirs.js — l'avancement d'un devoir, calculé depuis l'historique.
//
// Rôle : un devoir est un quota (« 20 exercices du niveau 3 avant le 17 »).
// Il ne stocke aucun avancement : on compte, dans l'historique de la
// progression, les items joués dans son périmètre, entre sa création et la
// fin du jour de l'échéance. La page de l'enfant et la page parent font donc
// le même calcul avec ce module, pur et testé en Node, et personne n'a
// besoin d'écrire dans le fichier de l'autre.
// À lire après gabarits.js.
//
// Depuis le 23/12/2026 (les devoirs dans le jeu, ../../../journal/2026-12-23-tout-dans-le-jeu.md) : le
// calcul qui ne dépend pas des gabarits de l'appli est dans ../../../commun/devoirs.js, que le jeu lit
// aussi ; les réponses faites dans le jeu comptent, et un devoir peut porter sur des chapitres du jeu.

import { GABARITS, NIVEAUX, LIBELLES_COMPETENCES } from './gabarits.js';
import { finEcheance as finDuJour, avancementDuDevoir, reponseDuJeuDansLeDevoir, nomsDesChapitres, chapitresDuDevoir, compteDuJeuPour } from '../../../commun/devoirs.js';

/**
 * Les compétences de l'appli qu'un devoir admet : celles que le parent a cochées, sinon toutes celles de
 * ses niveaux. Reçoit : le devoir. Renvoie : une liste de codes (« DIST », « IR_DIFF »), peut-être vide.
 */
export function competencesAdmises(devoir) {
  if (devoir.competences) return [...devoir.competences];
  const niveaux = devoir.niveaux ?? [];
  return [...new Set(NIVEAUX.filter((n) => niveaux.includes(n.numero)).flatMap((n) => n.competences))];
}

/**
 * L'item est-il dans le périmètre du devoir ?
 * Reçoit : le devoir et un item (ou une ligne d'historique : son `gabarit` suffit).
 * Renvoie : un booléen. Un gabarit inconnu (version plus ancienne) est hors
 * périmètre : on ne devine pas.
 */
export function dansPerimetre(devoir, item) {
  const g = GABARITS.find((x) => x.id === item.gabarit);
  // Une réponse du jeu (23/12/2026) : elle porte ses compétences ; commun/devoirs.js la juge.
  if (!g) return reponseDuJeuDansLeDevoir(devoir, item, competencesAdmises(devoir));
  if (!(devoir.niveaux ?? []).includes(g.niveau)) return false;
  // Des compétences précisées : il faut que le gabarit en entraîne au moins une.
  if (devoir.competences && !g.competences.some((c) => devoir.competences.includes(c))) return false;
  return true;
}

/**
 * La fin du jour d'échéance, en millisecondes, à l'heure LOCALE : un devoir
 * « avant le 17 » se travaille jusqu'au 17 à minuit, pas jusqu'à 2 h du
 * matin en heure universelle.
 * Reçoit : le devoir. Renvoie : un instant en ms.
 */
export function finEcheance(devoir) {
  return finDuJour(devoir);
}

/**
 * L'avancement d'un devoir.
 * Reçoit : le devoir, la progression, l'instant courant (ms).
 * Renvoie : { fait, justes, erreurs (par code), etat }, où `etat` vaut
 * 'clos' (le parent l'a clos), 'fait' (le quota est atteint), 'en retard'
 * (l'échéance est passée) ou 'en cours'. Rien n'est punitif : « en retard »
 * n'enlève rien, c'est une information pour le parent.
 */
export function avancement(devoir, progression, maintenant = Date.now()) {
  // Depuis le 23/12/2026, il ne redescend jamais : le meilleur gardé par le serveur et le compte tenu par
  // le jeu comptent aussi (commun/devoirs.js).
  return avancementDuDevoir(devoir, progression.historique, maintenant, (t) => dansPerimetre(devoir, t), compteDuJeuPour(progression, devoir.id));
}

/** « a », « a et b », « a, b et c ». */
function enumerer(mots) {
  return mots.length <= 1 ? mots.join('') : `${mots.slice(0, -1).join(', ')} et ${mots.at(-1)}`;
}

/**
 * Le périmètre en toutes lettres : « Niveau 3 », « Niveaux 1, 2 et bonus »,
 * avec les compétences entre parenthèses s'il y en a.
 */
export function libellePerimetre(devoir) {
  const niveaux = devoir.niveaux ?? [];
  const morceaux = [];
  if (niveaux.length > 0) {
    const noms = niveaux.map((n) => (NIVEAUX.find((x) => x.numero === n)?.bonus ? 'bonus' : String(n)));
    let texte = `${niveaux.length > 1 ? 'Niveaux' : 'Niveau'} ${enumerer(noms)}`;
    if (devoir.competences) texte += ` (${enumerer(devoir.competences.map((c) => LIBELLES_COMPETENCES[c] ?? c))})`;
    morceaux.push(texte);
  }
  // Les chapitres du jeu (23/12/2026) : « Le calcul littéral », « Les puissances et la physique ».
  const chapitres = nomsDesChapitres(devoir);
  if (chapitres) morceaux.push(chapitres.charAt(0).toUpperCase() + chapitres.slice(1));
  return morceaux.join(' ; ');
}

/** Vrai si le devoir se fait aussi dans cette appli : il a des niveaux (un devoir de chapitres seuls se fait dans le jeu). */
export function seFaitDansLAppli(devoir) {
  return (devoir.niveaux ?? []).length > 0;
}

// Les chapitres d'un devoir, pour qui en a besoin (le serveur, la page du parent).
export { chapitresDuDevoir };

/** « Niveau 3 · 20 exercices avant le vendredi 17 octobre ». */
export function libelleDevoir(devoir) {
  // Midi pour la mise en forme : on évite qu'un fuseau décale le jour affiché.
  const date = new Date(`${devoir.echeance}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `${libellePerimetre(devoir)} · ${devoir.nombre} exercice${devoir.nombre > 1 ? 's' : ''} avant le ${date}`;
}
