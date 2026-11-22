/*
  LE MONDE DES OMBRES
  ===================
  La logique pure de l'épisode M2, « L'ombre de la pyramide » (LIGNE-MESURE.md, section 4).
  « Pure » veut dire : ce fichier ne touche ni à l'écran ni au doigt. Il ne fait que des
  calculs, ce qui permet de le vérifier par des tests (ombres.test.js).

  LE MODÈLE. On regarde la scène de côté. Le sol est plat. Le Soleil est si loin que ses
  rayons arrivent tous parallèles : ils font tous le même angle avec le sol. Cet angle,
  c'est la « hauteur du Soleil », en degrés : 0° quand il est sur l'horizon, 90° quand il
  est juste au-dessus de nos têtes.

  Un objet planté tout droit, sa hauteur et son ombre forment un triangle à angle droit :

        pointe
          |\
          | \   ← le rayon qui frôle la pointe
  hauteur |  \
          |   \
          |____\ ← bout de l'ombre
          ombre

  Dans ce triangle, la tangente de l'angle du Soleil vaut hauteur ÷ ombre. La tangente est
  une fonction de la calculatrice (touche « tan ») ; le joueur n'en a pas besoin, et
  l'épisode ne la nomme pas : elle ne sert qu'à l'application, pour fabriquer le monde.
*/

// Change des degrés en radians. Les fonctions de JavaScript (Math.tan, Math.atan…)
// comptent les angles en radians : un demi-tour vaut π radians, c'est-à-dire 180°.
export function enRadians(degres) {
  return (degres * Math.PI) / 180;
}

// Change des radians en degrés : le calcul inverse.
export function enDegres(radians) {
  return (radians * 180) / Math.PI;
}

// La hauteur du Soleil, en degrés, quand un objet de cette hauteur a une ombre de cette
// longueur. Les deux longueurs sont dans la même unité (des mètres, par exemple).
//   Un bâton de 2 m dont l'ombre mesure 2 m : le Soleil est à 45°.
export function angleDuSoleil(hauteur, ombre) {
  // Math.atan2(a, b) rend l'angle dont la tangente vaut a ÷ b. Elle accepte b = 0
  // (une ombre nulle : le Soleil est à 90°), là où une division échouerait.
  return enDegres(Math.atan2(hauteur, ombre));
}

// La longueur de l'ombre d'un objet de cette hauteur, quand le Soleil est à cet angle.
// L'ombre est comptée depuis le point du sol qui est juste SOUS la pointe de l'objet.
export function longueurDeLOmbre(hauteur, angle) {
  return hauteur / Math.tan(enRadians(angle));
}

// La part de l'ombre d'une pyramide qui dépasse de sa base.
// La pointe d'une pyramide est au-dessus du MILIEU de sa base : son ombre commence donc
// sous la pierre. On ne voit que ce qui dépasse du pied.
//   demiBase : la distance entre le milieu de la base et le pied de la pyramide.
// Si l'ombre entière est plus courte que la demi-base, rien ne dépasse : on rend 0.
export function ombreHorsDeLaBase(hauteur, demiBase, angle) {
  // Math.max garde le plus grand des deux nombres : jamais moins que zéro.
  return Math.max(0, longueurDeLOmbre(hauteur, angle) - demiBase);
}

// La pente d'une face de la pyramide, en degrés. Quand le Soleil est plus haut que cette
// pente, il éclaire aussi la face arrière : l'ombre ne sort pas de la base.
export function penteDeLaFace(hauteur, demiBase) {
  return enDegres(Math.atan2(hauteur, demiBase));
}

// Arrondit une longueur en mètres au centimètre : 60,7700000001 devient 60,77.
// Un ordinateur calcule avec des nombres qui ont parfois une poussière au bout
// (0,1 + 0,2 donne 0,30000000000000004). Une mesure lue sur un décamètre n'en a pas.
export function auCentimetre(longueur) {
  return Math.round(longueur * 100) / 100;
}

// La droite qui passe au plus près d'une série de points.
//   points : une liste d'objets { x, y }, avec au moins deux abscisses différentes.
// Rend { pente, ordonnee } : la droite est y = pente × x + ordonnee. « ordonnee » est la
// hauteur où la droite coupe l'axe vertical : c'est la valeur de y quand x vaut zéro.
// Si les points ne permettent pas de tracer une droite, on rend null.
//
// La méthode s'appelle « les moindres carrés » : parmi toutes les droites, on prend celle
// qui rend la plus petite possible la somme des carrés des écarts aux points. Quand les
// points sont parfaitement alignés, c'est simplement la droite qui passe par eux.
export function droiteParLesPoints(points) {
  const nombre = points.length;
  if (nombre < 2) { return null; }

  // Les moyennes des abscisses et des ordonnées : le « centre » des points.
  // reduce parcourt la liste en ajoutant chaque valeur à un total qui part de 0.
  const moyenneX = points.reduce((total, p) => total + p.x, 0) / nombre;
  const moyenneY = points.reduce((total, p) => total + p.y, 0) / nombre;

  // Pour chaque point, son écart au centre, en x et en y.
  let sommeDesProduits = 0;     // la somme des (écart en x) × (écart en y)
  let sommeDesCarres = 0;       // la somme des (écart en x)²
  for (const p of points) {
    sommeDesProduits = sommeDesProduits + (p.x - moyenneX) * (p.y - moyenneY);
    sommeDesCarres = sommeDesCarres + (p.x - moyenneX) * (p.x - moyenneX);
  }

  // Tous les points ont la même abscisse : ils sont l'un au-dessus de l'autre, et
  // aucune droite « y = pente × x + ordonnee » ne les relie.
  if (sommeDesCarres === 0) { return null; }

  const pente = sommeDesProduits / sommeDesCarres;
  // La droite passe par le centre des points : on en tire l'ordonnée à l'origine.
  return { pente: pente, ordonnee: moyenneY - pente * moyenneX };
}
