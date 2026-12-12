// client/js/devoirs.js — l'avancement d'un devoir, calculé depuis l'historique.
//
// Rôle : un devoir est un quota (« 20 exercices du niveau 3 avant le 17 »).
// Il ne stocke aucun avancement : on compte, dans l'historique de la
// progression, les items joués dans son périmètre, entre sa création et la
// fin du jour de l'échéance. La page de l'enfant et la page parent font donc
// le même calcul avec ce module, pur et testé en Node, et personne n'a
// besoin d'écrire dans le fichier de l'autre.
// À lire après gabarits.js.

import { GABARITS, NIVEAUX, LIBELLES_COMPETENCES } from './gabarits.js';

/**
 * L'item est-il dans le périmètre du devoir ?
 * Reçoit : le devoir et un item (ou une ligne d'historique : son `gabarit` suffit).
 * Renvoie : un booléen. Un gabarit inconnu (version plus ancienne) est hors
 * périmètre : on ne devine pas.
 */
export function dansPerimetre(devoir, item) {
  const g = GABARITS.find((x) => x.id === item.gabarit);
  if (!g || !devoir.niveaux.includes(g.niveau)) return false;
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
  return new Date(`${devoir.echeance}T23:59:59.999`).getTime();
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
  const debut = Date.parse(devoir.creeLe);
  const fin = finEcheance(devoir);
  const items = (progression.historique ?? []).filter((t) => {
    const d = Date.parse(t.date);
    return Number.isFinite(d) && d >= debut && d <= fin && dansPerimetre(devoir, t);
  });
  const erreurs = {};
  for (const t of items) {
    if (t.juste) continue;
    const code = t.code ?? 'CALCUL';
    erreurs[code] = (erreurs[code] ?? 0) + 1;
  }
  let etat = 'en cours';
  if (devoir.clos) etat = 'clos';
  else if (items.length >= devoir.nombre) etat = 'fait';
  else if (maintenant > fin) etat = 'en retard';
  return { fait: items.length, justes: items.filter((t) => t.juste).length, erreurs, etat };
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
  const noms = devoir.niveaux.map((n) => (NIVEAUX.find((x) => x.numero === n)?.bonus ? 'bonus' : String(n)));
  let texte = `${devoir.niveaux.length > 1 ? 'Niveaux' : 'Niveau'} ${enumerer(noms)}`;
  if (devoir.competences) texte += ` (${enumerer(devoir.competences.map((c) => LIBELLES_COMPETENCES[c] ?? c))})`;
  return texte;
}

/** « Niveau 3 · 20 exercices avant le vendredi 17 octobre ». */
export function libelleDevoir(devoir) {
  // Midi pour la mise en forme : on évite qu'un fuseau décale le jour affiché.
  const date = new Date(`${devoir.echeance}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `${libellePerimetre(devoir)} · ${devoir.nombre} exercice${devoir.nombre > 1 ? 's' : ''} avant le ${date}`;
}
