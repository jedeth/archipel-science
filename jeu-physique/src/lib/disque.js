/*
  LE MODÈLE DU DISQUE ET DE SON OMBRE
  ===================================
  Ce fichier est « le monde » de l'épisode 4 (« Les lunes de Jupiter ») : un disque
  vertical qui tourne à vitesse constante, un plot fixé sur son pourtour, et l'ombre de
  ce plot projetée sur un mur par une lampe lointaine qui éclaire à l'horizontale.

  CE QUE LE MONDE ADMET (et que l'épisode dit au joueur) :
    - le disque tourne toujours à la même vitesse, sans à-coup ;
    - la lampe est très loin : ses rayons arrivent parallèles et horizontaux, donc
      l'ombre du plot est exactement à la HAUTEUR du plot, ni agrandie ni déformée ;
    - le plot est un point.

  CE QUE L'ÉPISODE VA DÉCOUVRIR : la hauteur de l'ombre est R × cos(angle). C'est
  exactement la loi de la masse au bout du ressort (oscillateur.js), à condition que le
  disque fasse un tour pendant que la masse fait un aller-retour.

  REPÈRE, le même que pour le ressort : les hauteurs sont des ÉCARTS à l'axe du disque,
  en centimètres, POSITIFS VERS LE BAS (comme la règle, qui se lit de haut en bas).
  Les écarts horizontaux sont positifs vers la DROITE. Le temps est en secondes.

  Au départ (t = 0), le plot est TOUT EN BAS du disque, comme la masse, lâchée sous sa
  position de repos.

  Logique pure : ni écran, ni Giac. Vérifié par disque.test.js.
*/

// L'angle parcouru par le plot, en TOURS (1 tour = un tour complet), à l'instant t.
//   toursParSeconde : la vitesse du disque, réglée par le joueur sur la molette.
// Le cadrage demande de parler en fractions de tour plutôt qu'en radians.
export function toursParcourus(toursParSeconde, t) {
  return toursParSeconde * t;
}

// La position du plot par rapport à l'axe du disque, à l'instant t.
//   rayon : en centimètres.
// Rend { x, y } : x vers la droite, y vers le bas. Au départ, { x: 0, y: rayon }.
// Un tour, c'est 2π en « radians », l'unité des fonctions cos et sin de JavaScript.
export function positionDuPlot(rayon, toursParSeconde, t) {
  const angle = 2 * Math.PI * toursParcourus(toursParSeconde, t);
  return { x: rayon * Math.sin(angle), y: rayon * Math.cos(angle) };
}

// La hauteur de l'ombre du plot sur le mur : la même que celle du plot, puisque la
// lumière arrive à l'horizontale. C'est un écart à la hauteur de l'axe, positif vers le bas.
export function hauteurDeLOmbre(rayon, toursParSeconde, t) {
  return positionDuPlot(rayon, toursParSeconde, t).y;
}

// La flèche VITESSE du plot, en centimètres par seconde : toujours tangente au cercle.
// Sa longueur ne change jamais : un tour (2π × rayon) parcouru en 1 / toursParSeconde.
export function vitesseDuPlot(rayon, toursParSeconde, t) {
  const angle = 2 * Math.PI * toursParcourus(toursParSeconde, t);
  const v = 2 * Math.PI * rayon * toursParSeconde;
  return { x: v * Math.cos(angle), y: -v * Math.sin(angle) };
}

// La flèche ACCÉLÉRATION du plot, en centimètres par seconde au carré : toujours dirigée
// du plot vers l'axe, et toujours de la même longueur (2π × toursParSeconde)² × rayon.
// C'est elle qui fait tourner la flèche vitesse (épisode 4, scène 2 ; démontré au niveau
// « prouver », scène 3).
export function accelerationDuPlot(rayon, toursParSeconde, t) {
  const p = positionDuPlot(rayon, toursParSeconde, t);
  const w2 = Math.pow(2 * Math.PI * toursParSeconde, 2);
  return { x: -w2 * p.x, y: -w2 * p.y };
}

// L'ombre d'une flèche sur le mur : sa seule partie verticale. Une flèche couchée dans la
// lumière (horizontale) n'a pas d'ombre en hauteur.
export function ombreDUneFleche(fleche) {
  return fleche.y;
}

// ---- La molette du moteur -----------------------------------------------------
// Décision de Jérôme (20 novembre 2026) : une molette À CRANS. Des crans de 0,05 tour par
// seconde de 0,50 à 1,50, et, près de 1 (de 0,95 à 1,05), un RÉGLAGE FIN au millième :
// la bonne vitesse, 1 / 0,9935 = 1,0066 tour par seconde, ne tombe sur aucun cran de 0,05.

export const MOLETTE_MIN = 0.5;
export const MOLETTE_MAX = 1.5;
export const CRAN = 0.05;
export const CRAN_FIN = 0.001;
export const ZONE_FINE = [0.95, 1.05];

// Arrondit un nombre de tours par seconde au millième, pour effacer les miettes de calcul
// de l'ordinateur (0,1 + 0,2 ne fait pas exactement 0,3 pour lui).
function auMillieme(nombre) {
  return Math.round(nombre * 1000) / 1000;
}

// Tourne la molette d'un cran, vers le haut (sens = +1) ou vers le bas (sens = -1).
// Rend la nouvelle vitesse, calée sur la grille des crans et bornée. Depuis un réglage fin
// (1,007 par exemple), on va au cran VOISIN dans le sens demandé : 1,05 vers le haut,
// 1,00 vers le bas (relecture du 20/11 : on sautait sinon un cran entier).
export function tournerLaMolette(vitesse, sens) {
  const position = vitesse / CRAN;                       // combien de crans, peut-être pas entier
  const surUnCran = Math.abs(position - Math.round(position)) < 1e-6;
  let suivante;
  if (surUnCran) {
    suivante = (Math.round(position) + sens) * CRAN;
  } else {
    suivante = (sens > 0 ? Math.ceil(position) : Math.floor(position)) * CRAN;
  }
  return Math.min(MOLETTE_MAX, Math.max(MOLETTE_MIN, auMillieme(suivante)));
}

// Le réglage fin : ± un millième, seulement dans la zone fine.
export function reglerFinement(vitesse, sens) {
  const suivante = auMillieme(vitesse + sens * CRAN_FIN);
  return Math.min(ZONE_FINE[1], Math.max(ZONE_FINE[0], suivante));
}

// Le réglage fin est-il proposé à cette vitesse ?
export function reglageFinPossible(vitesse) {
  return vitesse >= ZONE_FINE[0] - 1e-9 && vitesse <= ZONE_FINE[1] + 1e-9;
}

// L'écart entre la masse et l'ombre du plot, en centimètres, à l'instant t.
// Positif : la masse est plus bas que l'ombre.
//   ecartDeLaMasse : l'écart de la masse à sa position de repos à cet instant (oscillateur.js).
export function ecartMasseOmbre(ecartDeLaMasse, rayon, toursParSeconde, t) {
  return ecartDeLaMasse - hauteurDeLOmbre(rayon, toursParSeconde, t);
}

// Le plus grand écart entre la masse et l'ombre pendant une durée donnée, en centimètres.
//   ecartDeLaMasseA : une fonction qui rend l'écart de la masse à l'instant t.
// Sert à juger si le réglage est « bon » : la masse et l'ombre restent-elles ensemble ?
export function plusGrandEcart(ecartDeLaMasseA, rayon, toursParSeconde, duree, pas = 0.01) {
  let plusGrand = 0;
  for (let t = 0; t <= duree + 1e-9; t = t + pas) {
    const e = Math.abs(ecartMasseOmbre(ecartDeLaMasseA(t), rayon, toursParSeconde, t));
    plusGrand = Math.max(plusGrand, e);
  }
  return plusGrand;
}
