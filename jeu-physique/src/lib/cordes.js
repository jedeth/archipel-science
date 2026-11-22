/*
  LA TABLE DES CORDES
  ===================
  La logique pure de l'épisode M5, « La table des cordes » (LIGNE-MESURE.md, section 7).
  « Pure » veut dire : ce fichier ne touche ni à l'écran ni au doigt ; il ne fait que des
  calculs, vérifiés par des tests (cordes.test.js).

  LA CORDE. Deux points A et B sur un cercle de centre O. La corde est le segment [AB].
  L'angle au centre est l'angle entre les deux rayons [OA] et [OB].

                  B                    Le rayon qui passe par le milieu M de la corde lui
                 /|                    est perpendiculaire. Il coupe la figure en deux
        rayon  /  |                    triangles à angle droit, égaux :
             /    M  ← milieu            - le grand côté est le rayon [OA] ;
           /      |                      - le côté en face de O est la DEMI-CORDE [MA] ;
         O--------A                      - l'angle en O est la MOITIÉ de l'angle au centre.
             rayon

  Tous les angles sont en degrés.

  LE TRIANGLE À ANGLE DROIT. Dans un triangle à angle droit, pour l'un des deux autres
  angles, trois rapports de côtés ne dépendent que de cet angle, pas de la taille du
  triangle :
      en face ÷ grand côté   (sa touche sur les calculatrices : sin)
      à côté  ÷ grand côté   (cos)
      en face ÷ à côté       (tan)
*/

// Les fonctions de l'ordinateur (Math.sin, Math.cos, Math.tan) comptent les angles en
// radians : un demi-tour vaut π radians, soit 180 degrés.
export function enRadians(degres) {
  return (degres * Math.PI) / 180;
}

// Les trois rapports d'un angle, donné en degrés.
export function sinus(degres) { return Math.sin(enRadians(degres)); }
export function cosinus(degres) { return Math.cos(enRadians(degres)); }
export function tangente(degres) { return Math.tan(enRadians(degres)); }

// La longueur de la corde, pour un angle au centre et un rayon donnés.
// La demi-corde est le côté « en face » d'un triangle à angle droit dont le grand côté est
// le rayon et dont l'angle est la moitié de l'angle au centre.
export function demiCorde(angle, rayon) {
  return rayon * sinus(angle / 2);
}
export function corde(angle, rayon) {
  return 2 * demiCorde(angle, rayon);
}

// La distance du centre du cercle au milieu de la corde : le côté « à côté » du même triangle.
export function distanceAuCentre(angle, rayon) {
  return rayon * cosinus(angle / 2);
}

// La table des cordes : une ligne tous les « pas » degrés, de « pas » jusqu'à 180°.
//   Rend une liste d'objets { angle, corde }.
export function tableDesCordes(rayon, pas) {
  const lignes = [];
  // On compte les lignes plutôt que d'ajouter le pas : 7,5 + 7,5 + … finirait par s'écarter
  // un peu du compte juste, à cause des arrondis de l'ordinateur.
  const nombre = Math.round(180 / pas);
  for (let rang = 1; rang <= nombre; rang = rang + 1) {
    const angle = rang * pas;
    lignes.push({ angle: angle, corde: corde(angle, rayon) });
  }
  return lignes;
}

// Le rayon d'un cercle dont le tour mesure « tour » : le tour vaut 2 × π × rayon.
// Avec un tour de 21 600 (360 degrés de 60 minutes), on trouve 3437,75 : presque 3438.
export function rayonPourUnTour(tour) {
  return tour / (2 * Math.PI);
}

// Un point du cercle, dans un dessin d'écran (où y descend).
//   angle  : sa place sur le cercle, en degrés, comptée depuis la droite et en montant ;
//   centre : le centre du cercle { x, y } ;  rayon : son rayon, dans les unités du dessin.
export function pointDuCercle(angle, centre, rayon) {
  return { x: centre.x + rayon * cosinus(angle), y: centre.y - rayon * sinus(angle) };
}

// L'angle au centre que désigne un doigt posé en « point », pour un cercle de centre donné.
// Rend un angle entre 0° et 180° : sous le diamètre horizontal, on garde le bout le plus proche.
export function angleDuDoigt(point, centre) {
  // Math.atan2 donne l'angle d'une direction ; on retourne y parce que l'écran descend.
  const degres = (Math.atan2(centre.y - point.y, point.x - centre.x) * 180) / Math.PI;
  if (degres >= 0) { return degres; }
  // Sous le diamètre : à droite du centre, c'est 0° ; à gauche, 180°.
  return point.x >= centre.x ? 0 : 180;
}

// Arrondit un angle au multiple de « pas » le plus proche.
export function auPas(angle, pas) {
  return Math.round(angle / pas) * pas;
}

// VISER LE HAUT D'UN ARBRE.
// On est à « distance » du pied de l'arbre ; on lève les yeux de l'angle « angle » pour voir
// sa cime. La hauteur de la cime AU-DESSUS DES YEUX est le côté « en face » ; la distance
// est le côté « à côté » : hauteur ÷ distance = tan(angle).
export function hauteurAuDessusDesYeux(distance, angle) {
  return distance * tangente(angle);
}

// L'angle sous lequel on voit, à « distance », un point situé à « hauteur » au-dessus des yeux.
export function angleDeVisee(distance, hauteur) {
  return (Math.atan2(hauteur, distance) * 180) / Math.PI;
}

// Écrit un nombre en base soixante, comme les astronomes grecs : la partie entière, puis
// les soixantièmes, puis les soixantièmes de soixantième.
//   84,8528… donne [84, 51, 10] : 84 + 51/60 + 10/3600.
export function enBaseSoixante(nombre) {
  // On passe par le nombre entier de 3600es, pour arrondir une seule fois.
  const total = Math.round(nombre * 3600);
  const entier = Math.floor(total / 3600);
  const soixantiemes = Math.floor((total - entier * 3600) / 60);
  const secondes = total - entier * 3600 - soixantiemes * 60;
  return [entier, soixantiemes, secondes];
}
