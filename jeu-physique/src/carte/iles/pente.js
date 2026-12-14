/*
  ÎLE « LA PENTE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle nouvelle :
  une île peut s'ouvrir au collège sans carte du primaire. Ses deux étapes du collège se jouent depuis
  le 14 décembre 2026 : leurs résumés (ceux écrits avec les cartes ; celui de pente1 dit que le compteur
  ne s'arrête pas sur 60, puisqu'il y passe en accélérant) et leurs pictogrammes sont ici. Les résumés
  des autres étapes sont dans pente.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Le compteur de vitesse »
  pente1: "Un trajet de 120 km en deux heures : 60 km/h de moyenne. Pourtant le compteur ne s'est jamais arrêté sur 60. Que mesure-t-il, lui ? Trace la distance en fonction du temps, et cherche la vitesse à un instant précis.",
  // Étape 2, « Le zoom qui redresse »
  pente2: "Une courbe bien ronde sur l'écran. Zoome sur un point, encore, encore : elle se redresse et finit par ressembler à une droite. Quelle est la pente de cette droite ? Et que se passe-t-il si tu zoomes sur une pointe ?",
};

export const PICTOS = {
  // Un compteur de vitesse, son aiguille.
  pente1: '<path class="c" d="M2.5 17a9.5 9.5 0 0 1 19 0Z"/><path class="t" d="M12 17 17 10"/><circle class="e" cx="12" cy="17" r="1.6"/>',
  // Une loupe posée sur une courbe.
  pente2: '<path class="t" d="M2 21Q7 5 22 4"/><circle class="c" cx="12" cy="11" r="5"/><path class="t" d="M15.6 14.6 20.5 19.5"/>',
};
