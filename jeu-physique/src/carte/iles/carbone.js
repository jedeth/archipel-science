/*
  ÎLE « LES CHAÎNES DE CARBONE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle
  nouvelle : une île peut s'ouvrir au collège sans carte du primaire. Sa première étape, du
  collège, se joue depuis le 14 décembre 2026 (elle manquait au parcours de physique-chimie de la
  seconde) : son résumé (celui écrit avec la carte, tel quel) et son pictogramme sont ici. Et la 12,
  de seconde, se joue depuis le même jour (le schéma de Lewis, un talon jusque-là). Les résumés des
  autres étapes sont dans carbone.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Quatre bras »
  carbone1: "Des atomes aimantés sur la table : le carbone a quatre bras, l'hydrogène un seul, l'oxygène deux. Assemble-les sans laisser un bras libre. Combien de molécules différentes peux-tu faire avec un carbone ? Avec deux ?",
  // Étape 12, « Des points et des traits » (14 décembre 2026)
  carbone12: "Pose les atomes de l'eau avec leurs électrons de valence : un point par électron seul, un trait par paire. Forme les liaisons une à une, jusqu'à ce que chaque atome ait huit électrons autour de lui, deux pour l'hydrogène. Que reste-t-il à l'oxygène ?",
};

export const PICTOS = {
  // Un atome de carbone et ses quatre bras, un hydrogène au bout de chacun.
  carbone1: '<path class="t" d="M12 4v16M4 12h16"/><circle class="e" cx="12" cy="12" r="4.5"/><circle class="c" cx="12" cy="3.5" r="2"/><circle class="c" cx="20.5" cy="12" r="2"/><circle class="c" cx="12" cy="20.5" r="2"/><circle class="c" cx="3.5" cy="12" r="2"/>',
  // L'eau en schéma de Lewis : deux liaisons, deux doublets non liants.
  carbone12: '<path class="t" d="M5 12h3.5M15.5 12h3.5M9.5 5h5M9.5 19h5"/><circle class="e" cx="12" cy="12" r="3.5"/><circle class="c" cx="3" cy="12" r="2"/><circle class="c" cx="21" cy="12" r="2"/>',
};
