/*
  LES RÉGIONS D'UN DISQUE
  =======================
  La logique pure de l'épisode M3, « La figure qui prouve » (LIGNE-MESURE.md, section 5).
  « Pure » veut dire : ce fichier ne touche ni à l'écran ni au doigt ; il ne fait que des
  calculs, vérifiés par des tests (regions.test.js).

  LE PROBLÈME. On place des points sur un cercle, et on les relie tous deux à deux par des
  traits droits : des « cordes ». Les cordes découpent le disque en régions. Combien ?
    1 point : 1 région ;  2 : 2 ;  3 : 4 ;  4 : 8 ;  5 : 16 ;  6 : … 31, et non 32.
  Cinq essais dessinent une règle (« ça double ») que le sixième dément.

  COMMENT ON TROUVE UNE RÉGION. Chaque corde traverse le disque de part en part : elle le
  coupe en deux côtés. Une région, c'est l'ensemble des points qui sont du même côté de
  CHAQUE corde. Pour trouver la région qui contient un point, on part du disque entier,
  et on le rogne corde après corde, en gardant chaque fois le côté où est le point.

  Les points sont des objets { x, y }. Un polygone est une liste de points, dans l'ordre
  où on les relie. Les coordonnées sont celles d'un dessin : y grandit vers le BAS.
*/

// Place des points sur un cercle.
//   angles : la position de chaque point, en degrés, comptés depuis la droite du cercle
//            en tournant dans le sens inverse des aiguilles d'une montre ;
//   centre : le centre du cercle, { x, y } ;   rayon : son rayon.
export function pointsSurLeCercle(angles, centre, rayon) {
  return angles.map((angle) => {
    const radians = (angle * Math.PI) / 180;      // les fonctions de JavaScript comptent en radians
    // « moins » pour y : dans un dessin, monter c'est diminuer y.
    return { x: centre.x + rayon * Math.cos(radians), y: centre.y - rayon * Math.sin(radians) };
  });
}

// Toutes les cordes qui relient des points deux à deux.
// Rend une liste d'objets { a, b } : les deux bouts de chaque corde.
//   3 points donnent 3 cordes ; 6 points en donnent 15.
export function toutesLesCordes(points) {
  const cordes = [];
  // Deux boucles l'une dans l'autre : chaque point i est relié aux points j qui le suivent.
  // Ainsi chaque paire n'est prise qu'une fois (on relie 1 et 3, pas ensuite 3 et 1).
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      cordes.push({ a: points[i], b: points[j] });
    }
  }
  return cordes;
}

// De quel côté d'une corde un point se trouve-t-il ?
// Rend un nombre : positif d'un côté, négatif de l'autre, zéro si le point est sur la corde.
// Le calcul est un « produit en croix » des deux déplacements a → b et a → point : son
// signe change exactement quand le point traverse la droite.
export function coteDe(point, corde) {
  return (corde.b.x - corde.a.x) * (point.y - corde.a.y) - (corde.b.y - corde.a.y) * (point.x - corde.a.x);
}

// La « signature » d'un point : pour chaque corde, de quel côté il est, écrit « + » ou « - ».
// Deux points sont dans la même région exactement quand ils ont la même signature.
export function signature(point, cordes) {
  return cordes.map((corde) => (coteDe(point, corde) >= 0 ? "+" : "-")).join("");
}

// Un polygone à beaucoup de côtés, qui tient lieu de disque pour les calculs.
// Avec 120 côtés, l'œil ne voit plus la différence avec un cercle.
export function polygoneDuDisque(centre, rayon, cotes = 120) {
  const sommets = [];
  for (let k = 0; k < cotes; k++) {
    const radians = (2 * Math.PI * k) / cotes;
    sommets.push({ x: centre.x + rayon * Math.cos(radians), y: centre.y + rayon * Math.sin(radians) });
  }
  return sommets;
}

// Rogne un polygone : ne garde que la partie qui est d'un côté d'une corde.
//   signe : +1 pour garder le côté positif, −1 pour garder le côté négatif.
// On fait le tour du polygone. Chaque sommet du bon côté est gardé ; chaque fois qu'une
// arête traverse la corde, on ajoute le point de traversée.
export function couper(polygone, corde, signe) {
  const garde = [];
  for (let i = 0; i < polygone.length; i++) {
    const p = polygone[i];
    const q = polygone[(i + 1) % polygone.length];     // le sommet suivant ; après le dernier, le premier
    const coteP = coteDe(p, corde) * signe;
    const coteQ = coteDe(q, corde) * signe;
    if (coteP >= 0) { garde.push(p); }
    // L'arête p → q traverse la corde : les deux bouts sont de côtés opposés.
    if ((coteP > 0 && coteQ < 0) || (coteP < 0 && coteQ > 0)) {
      const part = coteP / (coteP - coteQ);             // où, entre p et q, se fait la traversée (de 0 à 1)
      garde.push({ x: p.x + part * (q.x - p.x), y: p.y + part * (q.y - p.y) });
    }
  }
  return garde;
}

// L'aire d'un polygone (formule « du lacet » : on additionne des produits en croix
// de sommets voisins, puis on prend la moitié).
export function aire(polygone) {
  let somme = 0;
  for (let i = 0; i < polygone.length; i++) {
    const p = polygone[i];
    const q = polygone[(i + 1) % polygone.length];
    somme = somme + p.x * q.y - q.x * p.y;
  }
  return Math.abs(somme) / 2;
}

// Un point à l'intérieur d'une région : la moyenne de ses sommets.
// (Les régions sont « convexes » : sans creux. La moyenne des sommets est alors dedans.)
export function milieuDe(polygone) {
  const x = polygone.reduce((total, p) => total + p.x, 0) / polygone.length;
  const y = polygone.reduce((total, p) => total + p.y, 0) / polygone.length;
  return { x: x, y: y };
}

// La région qui contient un point : on rogne le disque corde après corde, en gardant
// chaque fois le côté où se trouve le point.
export function regionDe(point, cordes, disque) {
  let region = disque;
  for (const corde of cordes) {
    region = couper(region, corde, coteDe(point, corde) >= 0 ? +1 : -1);
  }
  return region;
}

// Toutes les régions du disque. On part d'un seul morceau, le disque ; chaque corde
// coupe en deux les morceaux qu'elle traverse.
// Un morceau plus petit que « aireMinimale » est une poussière de calcul : on l'ignore.
export function toutesLesRegions(cordes, disque, aireMinimale = 0.001) {
  let morceaux = [disque];
  for (const corde of cordes) {
    const suivants = [];
    for (const morceau of morceaux) {
      for (const signe of [+1, -1]) {
        const part = couper(morceau, corde, signe);
        if (part.length >= 3 && aire(part) > aireMinimale) { suivants.push(part); }
      }
    }
    morceaux = suivants;
  }
  return morceaux;
}

// Le nombre de façons de choisir k objets parmi n, sans tenir compte de l'ordre.
//   Choisir 2 points parmi 4 : 6 façons.
export function combinaisons(n, k) {
  if (k > n) { return 0; }
  let resultat = 1;
  // On multiplie et on divise au fur et à mesure : n × (n−1) × … ÷ (1 × 2 × …).
  for (let i = 1; i <= k; i++) {
    resultat = (resultat * (n - k + i)) / i;
  }
  return Math.round(resultat);
}

// Le nombre de régions que la preuve prévoit, pour n points reliés deux à deux quand
// trois cordes ne se croisent jamais au même endroit :
//   1 (le disque) + une région de plus par corde + une de plus par croisement.
// Il y a autant de cordes que de paires de points, et autant de croisements que de
// groupes de quatre points (quatre points donnent exactement un croisement).
export function regionsPrevues(n) {
  return 1 + combinaisons(n, 2) + combinaisons(n, 4);
}
