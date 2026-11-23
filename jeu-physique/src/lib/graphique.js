/*
  LE GRAPHIQUE : LES CALCULS
  ==========================
  Un graphique place des POINTS dans un cadre : chaque point a une abscisse (x, lue sur
  l'axe horizontal) et une ordonnée (y, lue sur l'axe vertical).

  Ce fichier fait les calculs qui ne dépendent d'aucun dessin :
    - trouver les BORNES d'un nuage de points (le plus petit et le plus grand x, et y) ;
    - choisir des GRADUATIONS rondes pour un axe (0 ; 0,2 ; 0,4… plutôt que 0 ; 0,17 ; 0,34…) ;
    - fabriquer une ÉCHELLE, qui transforme une valeur en une position sur le dessin ;
    - calculer la PENTE d'un segment entre deux points.

  Demandé par Jérôme le 23 novembre 2026 : montrer sur un graphique les points que donne
  le calcul par petits pas. L'affichage est dans src/composants/NuageDePoints.svelte.
  (Le composant Graphique.svelte, plus ancien, fait ses propres calculs : il ne se sert
  pas de ce fichier.)
*/

// Un nombre « utilisable » : ni infini, ni « pas un nombre ».
function utilisable(nombre) {
  return typeof nombre === "number" && Number.isFinite(nombre);
}

// Les bornes d'une liste de points : { xMin, xMax, yMin, yMax }, ou null si la liste ne
// contient aucun point utilisable.
export function bornesDesPoints(points) {
  const bons = points.filter((p) => utilisable(p.x) && utilisable(p.y));
  if (bons.length === 0) return null;
  // Math.min(...liste) rend le plus petit nombre de la liste.
  return {
    xMin: Math.min(...bons.map((p) => p.x)),
    xMax: Math.max(...bons.map((p) => p.x)),
    yMin: Math.min(...bons.map((p) => p.y)),
    yMax: Math.max(...bons.map((p) => p.y)),
  };
}

// Un PAS ROND pour graduer un axe : 1, 2 ou 5, multiplié par une puissance de dix.
//   etendue : la longueur de l'axe (le maximum moins le minimum) ;
//   voulu   : à peu près combien d'intervalles on veut.
// Exemple : pour une étendue de 1 et 5 intervalles, le pas brut vaut 0,2 : il est déjà rond.
// Pour une étendue de 12, le pas brut vaut 2,4 : on prend 2 (ou 5 s'il est plus proche).
export function pasRond(etendue, voulu = 5) {
  if (!(etendue > 0)) return 1;
  const brut = etendue / voulu;
  // La puissance de dix juste en dessous du pas brut : 0,01 ; 0,1 ; 1 ; 10…
  const puissance = Math.pow(10, Math.floor(Math.log10(brut)));
  const reste = brut / puissance;              // un nombre entre 1 et 10
  let rond = 10;
  if (reste < 1.5) rond = 1;
  else if (reste < 3.5) rond = 2;
  else if (reste < 7.5) rond = 5;
  return rond * puissance;
}

// Les graduations d'un axe : tous les multiples du pas rond compris entre min et max.
export function graduations(min, max, voulu = 5) {
  if (!(max > min)) return [min];
  const pas = pasRond(max - min, voulu);
  const liste = [];
  // On part du premier multiple du pas qui n'est pas en dessous de min.
  // (Les « + 1e-9 » absorbent les minuscules erreurs d'arrondi de l'ordinateur.)
  const premier = Math.ceil(min / pas - 1e-9);
  for (let i = premier; i * pas <= max + pas * 1e-9; i = i + 1) {
    // toPrecision(12) puis Number : efface les queues du genre 0,30000000000000004.
    liste.push(Number((i * pas).toPrecision(12)));
  }
  return liste;
}

// Combien de chiffres après la virgule faut-il pour écrire les graduations ?
// Un pas de 2 : aucun ; de 0,2 : un ; de 0,05 : deux.
export function decimalesDuPas(pas) {
  if (!(pas > 0) || pas >= 1) return 0;
  return Math.min(6, Math.ceil(-Math.log10(pas) - 1e-9));
}

// Fabrique une ÉCHELLE : une fonction qui transforme une valeur (entre min et max) en une
// position sur le dessin (entre debut et fin). C'est une simple règle de trois.
// Pour l'axe vertical, on donne « debut » en bas et « fin » en haut : les grandes valeurs
// montent, alors que sur un écran les ordonnées descendent.
export function fabriquerLEchelle(min, max, debut, fin) {
  const etendue = max - min === 0 ? 1 : max - min;
  return (valeur) => debut + ((valeur - min) / etendue) * (fin - debut);
}

// La pente du segment qui va du point « de » au point « a » : de combien y monte quand x
// avance d'une unité. Rend null si les deux points ont la même abscisse.
export function pente(de, a) {
  if (a.x === de.x) return null;
  return (a.y - de.y) / (a.x - de.x);
}

// Un point est-il dans le cadre du graphique ?
export function dansLeCadre(point, bornes) {
  return (
    utilisable(point.x) && utilisable(point.y) &&
    point.x >= bornes.xMin && point.x <= bornes.xMax &&
    point.y >= bornes.yMin && point.y <= bornes.yMax
  );
}
