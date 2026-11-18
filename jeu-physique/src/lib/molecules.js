/*
  LES MODÈLES MOLÉCULAIRES
  ========================
  Ce fichier décrit les « boules » d'une boîte de modèles moléculaires : leur couleur,
  leur taille, leur nombre de trous, et la direction de ces trous.

  UN TROU est l'endroit où une boule peut s'accrocher à une autre. Le nombre de trous
  d'un atome dit combien de liaisons il forme : un pour l'hydrogène, deux pour l'oxygène,
  quatre pour le carbone. C'EST UN SAVOIR ADMIS : la boîte de modèles le donne toute
  faite, le joueur ne le découvre pas. Il faudra le lui dire (« ce qui est admis est dit »).

  LES DIRECTIONS DES TROUS sont admises elles aussi. Elles viennent de mesures faites sur
  les vraies molécules : 104,5 degrés entre les deux liaisons de l'eau ; les quatre
  liaisons du carbone pointent vers les sommets d'un tétraèdre.

  Une direction est une liste de trois nombres [x, y, z] : de combien on avance vers la
  droite (x), vers le haut (y) et vers l'observateur (z). Sa longueur vaut toujours 1.

  Logique pure : ni écran, ni bibliothèque 3D. Vérifié par molecules.test.js.
*/

// La distance entre les centres de deux atomes liés, dans les unités du dessin 3D.
export const LONGUEUR_LIAISON = 1.75;

// L'angle entre les deux liaisons de la molécule d'eau, en degrés.
export const ANGLE_DE_L_EAU = 104.5;

// Les boules disponibles. Les couleurs sont celles que les chimistes utilisent par
// convention : blanc pour l'hydrogène, rouge pour l'oxygène, noir pour le carbone.
// (0xd32f2f est une couleur écrite en base seize, comme #d32f2f dans une feuille de style.)
export const ELEMENTS = {
  H: { nom: "hydrogène", couleur: 0xf2f2f2, rayon: 0.48, trous: 1 },
  O: { nom: "oxygène", couleur: 0xd32f2f, rayon: 0.80, trous: 2 },
  C: { nom: "carbone", couleur: 0x3a3f47, rayon: 0.85, trous: 4 }
};

// Ramène une direction à la longueur 1, sans changer vers où elle pointe.
// La longueur d'une flèche [x, y, z] est la racine carrée de x² + y² + z² :
// c'est le théorème de Pythagore, dans l'espace.
function normer(direction) {
  const longueur = Math.hypot(direction[0], direction[1], direction[2]);
  return [direction[0] / longueur, direction[1] / longueur, direction[2] / longueur];
}

// Rend les directions des trous d'un atome : une liste de directions [x, y, z].
export function directionsDesTrous(element) {
  if (element === "H") {
    // Un seul trou, vers le haut.
    return [[0, 1, 0]];
  }
  if (element === "O") {
    // Deux trous, écartés de 104,5 degrés, de part et d'autre de la verticale vers le bas.
    // Math.sin et Math.cos attendent des radians : on convertit (180 degrés = pi radians).
    const moitie = ((ANGLE_DE_L_EAU / 2) * Math.PI) / 180;
    return [
      [Math.sin(moitie), -Math.cos(moitie), 0],
      [-Math.sin(moitie), -Math.cos(moitie), 0]
    ];
  }
  if (element === "C") {
    // Quatre trous, vers quatre sommets d'un cube qui ne se touchent pas : ils forment
    // un tétraèdre. Chaque trou est aussi loin que possible des trois autres.
    return [
      normer([1, 1, 1]),
      normer([1, -1, -1]),
      normer([-1, 1, -1]),
      normer([-1, -1, 1])
    ];
  }
  return [];
}

// L'angle entre deux directions, en degrés.
// Le « produit scalaire » de deux directions de longueur 1 (x1·x2 + y1·y2 + z1·z2)
// est le cosinus de l'angle qui les sépare ; Math.acos retrouve l'angle.
export function angleEntre(a, b) {
  const produit = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return (Math.acos(produit) * 180) / Math.PI;
}

// Une molécule en construction est-elle complète ? Elle l'est quand aucun trou n'est libre.
//   occupes : une liste de vrai / faux, un par trou de l'atome central.
export function estComplete(occupes) {
  return occupes.every((occupe) => occupe);
}
