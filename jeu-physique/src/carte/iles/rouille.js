/*
  ÎLE « LA ROUILLE ET LA PILE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle
  nouvelle : une île peut s'ouvrir au collège sans carte du primaire. Ses étapes 1 à 5, du collège, se
  jouent depuis le 14 décembre 2026 (la 5 manquait au parcours de physique-chimie de la 4e) : leurs
  résumés (ceux écrits avec les cartes, accordés aux fiches pour les étapes 1, 3 et 4) et leurs pictogrammes sont ici. Les résumés des autres étapes sont dans rouille.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Le clou qui rougit »
  rouille1: "Un clou en fer trempe dans une solution bleue de sulfate de cuivre. Au bout d'une heure, il est rouge, et la solution a pâli. Qu'est-ce qui a changé de place ? Suis deux électrons, d'un atome de fer à un ion cuivre.",
  // Étape 2, « Le classement des métaux »
  rouille2: "Zinc, fer, cuivre, argent : trempe chaque lame dans la solution de chacun des autres, et note qui se couvre de quoi. Qui chasse qui ? Range-les du plus généreux au plus avare, et prédis ce que fera une lame que tu n'as pas essayée.",
  // Étape 3, « Deux métaux dans un citron »
  rouille3: "Une lame de zinc, une lame de cuivre, un citron et un voltmètre. Presque un volt. Par où passent les électrons du zinc ? Change de métaux : deux lames de zinc, du fer, du magnésium. Lequel donne le plus ?",
  // Étape 4, « Le vélo oublié »
  rouille4: "Un vélo passe l'hiver dehors : au printemps, la chaîne est rouge et ne tourne plus. Quatre clous dans quatre tubes : l'air sec, l'eau sous l'huile, l'eau, l'eau salée. Lequel rouille le premier ? Et comment protéger le vélo ?",
  // Étape 5, « Le feu »
  rouille5: "Une bougie sous un verre retourné s'éteint en quelques secondes. Qu'a-t-elle consommé ? Pèse une bougie avant et après l'avoir laissée brûler : elle a perdu de la masse. Où est-elle partie, et avec quoi s'est-elle combinée ?",
};

export const PICTOS = {
  // Un clou debout, sa pointe rougie.
  rouille1: '<path class="t" d="M7 3h10M12 3v18"/><path class="p" d="M10.5 12h3v7l-1.5 3-1.5-3Z"/>',
  // Trois lames de hauteurs différentes : le classement.
  rouille2: '<rect class="p" x="3" y="4" width="5" height="17"/><rect class="c" x="9.5" y="9" width="5" height="12"/><rect class="c" x="16" y="14" width="5" height="7"/><path class="t" d="M2 21.5h20"/>',
  // Un citron et ses deux lames.
  rouille3: '<ellipse class="p" cx="12" cy="16" rx="9.5" ry="5.5"/><path class="t" d="M8 18V5M16 18V5M8 5h8"/>',
  // Une chaîne de vélo, trois maillons rouillés.
  rouille4: '<ellipse class="c" cx="6" cy="12" rx="4.5" ry="3"/><ellipse class="p" cx="12" cy="12" rx="4.5" ry="3"/><ellipse class="c" cx="18" cy="12" rx="4.5" ry="3"/>',
  // Une bougie allumée sous un verre retourné.
  rouille5: '<path class="t" d="M5 22V4h14v18"/><rect class="c" x="10" y="14" width="4" height="8"/><path class="p" d="M12 6c2.5 2.5 2.5 5 0 7c-2.5-2-2.5-4.5 0-7z"/>',
};
