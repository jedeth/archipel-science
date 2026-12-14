/*
  ÎLE « LA GRANDE ROUE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle
  nouvelle : une île peut s'ouvrir au collège sans carte du primaire. Sa première étape, du
  collège, se joue depuis le 14 décembre 2026 : son résumé (celui écrit avec la carte, tel quel)
  et son pictogramme sont ici. Les résumés des autres étapes sont dans roue.suite.js.
*/
export const RESUMES = {
  // Étape 1, « La nacelle »
  roue1: "Une grande roue tourne lentement. Tu es dans une nacelle, et on trace ta hauteur au fil du tour. Quelle forme a la courbe ? À quel moment montes-tu le plus vite ? La hauteur de la nacelle a un nom : le sinus.",
};

export const PICTOS = {
  // La grande roue, ses rayons et son pied ; ta nacelle, en couleur, à la hauteur de l'axe.
  roue1: '<circle class="t" cx="12" cy="10" r="7.5"/><path class="t" d="M12 2.5v15M4.5 10h15M6.7 4.7l10.6 10.6M17.3 4.7 6.7 15.3"/><path class="t" d="M12 10 7.5 22M12 10l4.5 12M5 22h14"/><circle class="p" cx="19.5" cy="10" r="2.3"/>',
};
