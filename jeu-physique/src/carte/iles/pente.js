/*
  ÎLE « LA PENTE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle nouvelle :
  une île peut s'ouvrir au collège sans carte du primaire. Ses deux étapes du collège se jouent depuis
  le 14 décembre 2026 : leurs résumés (ceux écrits avec les cartes ; celui de pente1 dit que le compteur
  ne s'arrête pas sur 60, puisqu'il y passe en accélérant) et leurs pictogrammes sont ici. Les 3 à 6, de la première,
  se jouent depuis le 17 décembre 2026 (P1) : leurs résumés et pictogrammes sont ici aussi. Les résumés
  des autres étapes sont dans pente.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Le compteur de vitesse »
  pente1: "Un trajet de 120 km en deux heures : 60 km/h de moyenne. Pourtant le compteur ne s'est jamais arrêté sur 60. Que mesure-t-il, lui ? Trace la distance en fonction du temps, et cherche la vitesse à un instant précis.",
  // Étape 2, « Le zoom qui redresse »
  pente2: "Une courbe bien ronde sur l'écran. Zoome sur un point, encore, encore : elle se redresse et finit par ressembler à une droite. Quelle est la pente de cette droite ? Et que se passe-t-il si tu zoomes sur une pointe ?",
  // Étape 3, « Le nombre de la pente »
  pente3: "La tangente a une pente, et cette pente est un nombre. Pour la courbe x², au point 1, combien vaut-il ? Calcule la pente entre 1 et 1,1, puis entre 1 et 1,01, puis encore plus près. Vers quoi tendent tes résultats ?",
  // Étape 4, « La courbe des pentes »
  pente4: "À chaque point de la courbe, un nombre dérivé. Mets-les bout à bout : ils dessinent une nouvelle courbe, la fonction dérivée. Pour x², quelle est-elle ? Devine-la sur le dessin avant de la calculer.",
  // Étape 5, « Monter, descendre »
  pente5: "Quand la dérivée est positive, la courbe monte ; négative, elle descend. Et quand elle vaut zéro ? Repère sur une courbe les endroits où la pente s'annule, et dis ce qui s'y passe : un sommet, un creux, ou autre chose ?",
  // Étape 6, « La plus grande boîte »
  pente6: "Une feuille carrée, quatre coins à découper, et on replie pour faire une boîte sans couvercle. Petits coins, boîte plate ; grands coins, boîte étroite. Quelle taille de coin donne la plus grande boîte ? La dérivée le sait.",
};

export const PICTOS = {
  // Un compteur de vitesse, son aiguille.
  pente1: '<path class="c" d="M2.5 17a9.5 9.5 0 0 1 19 0Z"/><path class="t" d="M12 17 17 10"/><circle class="e" cx="12" cy="17" r="1.6"/>',
  // Une loupe posée sur une courbe.
  pente2: '<path class="t" d="M2 21Q7 5 22 4"/><circle class="c" cx="12" cy="11" r="5"/><path class="t" d="M15.6 14.6 20.5 19.5"/>',
  // Une courbe, une loupe carrée sur un point, et le petit triangle de la pente.
  pente3: '<path class="t" d="M2 21Q8 18 13 9"/><rect class="c" x="9" y="7" width="8" height="8"/><path class="t" d="M13 11h6v-6"/>',
  // Deux repères empilés : une parabole en haut, une droite en bas.
  pente4: '<path class="t" d="M3 3Q12 17 21 3"/><path class="t" d="M3 22L21 13"/><circle class="c" cx="12" cy="17.5" r="1.8"/>',
  // Une courbe qui monte, descend, remonte : un sommet et un creux.
  pente5: '<path class="t" d="M2 18Q6 2 12 12T22 6"/><circle class="c" cx="7" cy="8.5" r="2"/><circle class="c" cx="16.5" cy="14" r="2"/>',
  // Une boîte ouverte, faite d'une feuille aux coins découpés.
  pente6: '<path class="c" d="M3 9l4 -4h10l4 4v10H3Z"/><path class="t" d="M3 9h18"/><path class="t" d="M7 5v4M17 5v4"/>',
};
