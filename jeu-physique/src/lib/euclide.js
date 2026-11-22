/*
  LA FIGURE D'EUCLIDE
  ===================
  La logique pure de la preuve du théorème de Pythagore par Euclide (Éléments, livre I,
  proposition 47), pour la seconde partie de l'épisode M3 (LIGNE-MESURE.md, 5.1, étape 5).
  « Pure » veut dire : ce fichier ne touche ni à l'écran ni au doigt ; il ne fait que des
  calculs, vérifiés par des tests (euclide.test.js).

  LA FIGURE. Un triangle rectangle ABC, l'angle droit en C. Son hypoténuse AB est couchée ;
  C est au-dessus. Sur chaque côté, un carré est construit vers l'extérieur. La hauteur
  issue de C, prolongée vers le bas, coupe le carré de l'hypoténuse en deux rectangles.

            (carré de gauche)   C   (carré de droite)
                              / | \
                            /   |   \
                          A-----L-----B          L : le pied de la hauteur
                          |     |     |
                          |     |     |          le carré de l'hypoténuse, coupé en
                          D-----+-----E          deux rectangles par la hauteur prolongée

  LA PREUVE, EN TROIS GESTES, pour le carré de gauche (et de même pour celui de droite) :
    1. GLISSER : le côté du carré qui passe par C glisse le long de la droite (CB), jusqu'à
       ce que C arrive en B. Le carré devient un parallélogramme, de même aire ;
    2. TOURNER : ce parallélogramme tourne d'un quart de tour autour de A. Son côté AB
       vient sur AD, le côté gauche du grand carré ;
    3. GLISSER : le côté qui passe par C glisse le long de la hauteur, jusqu'à ce que C
       arrive en L. Le parallélogramme devient le rectangle de gauche.

  LES COORDONNÉES sont celles des mathématiques : x vers la droite, y vers le HAUT (le
  composant qui dessine les retourne pour l'écran). A est en (0, 0), B en (c, 0).
  Les points sont des objets { x, y } ; un polygone est une liste de points.
*/

// Les points de la figure, pour un triangle rectangle dont les deux petits côtés mesurent
// « gauche » (le côté AC) et « droite » (le côté BC).
//   Rend { A, B, C, L, D, E, c } : c est la longueur de l'hypoténuse.
export function figure(gauche, droite) {
  const c = Math.hypot(gauche, droite);         // le théorème, pour placer les points
  // C est à la distance « gauche » de A et « droite » de B : ses coordonnées s'en déduisent.
  const C = { x: (gauche * gauche) / c, y: (gauche * droite) / c };
  return {
    A: { x: 0, y: 0 },
    B: { x: c, y: 0 },
    C: C,
    L: { x: C.x, y: 0 },                        // le pied de la hauteur issue de C
    D: { x: 0, y: -c },                         // les deux coins du bas du grand carré
    E: { x: c, y: -c },
    c: c
  };
}

// ---- De petits outils sur les points ---------------------------------------------------------

// La somme de deux déplacements (ou d'un point et d'un déplacement).
function plus(p, q) { return { x: p.x + q.x, y: p.y + q.y }; }
// Le déplacement qui mène de p à q.
function de(p, q) { return { x: q.x - p.x, y: q.y - p.y }; }
// Un déplacement multiplié par un nombre : fois(d, 0.5) est la moitié du chemin.
function fois(d, nombre) { return { x: d.x * nombre, y: d.y * nombre }; }

// Fait tourner un point autour d'un centre. L'angle est en degrés ; il est positif dans
// le sens inverse des aiguilles d'une montre.
export function tourner(point, centre, degres) {
  const radians = (degres * Math.PI) / 180;
  const d = de(centre, point);
  return {
    x: centre.x + d.x * Math.cos(radians) - d.y * Math.sin(radians),
    y: centre.y + d.x * Math.sin(radians) + d.y * Math.cos(radians)
  };
}

// L'aire d'un polygone (formule « du lacet »).
export function aire(polygone) {
  let somme = 0;
  for (let i = 0; i < polygone.length; i++) {
    const p = polygone[i];
    const q = polygone[(i + 1) % polygone.length];      // le sommet suivant ; après le dernier, le premier
    somme = somme + p.x * q.y - q.x * p.y;
  }
  return Math.abs(somme) / 2;
}

// ---- Ce qui dépend du côté choisi ------------------------------------------------------------
// Pour le carré de GAUCHE, tout se passe autour de A ; pour celui de DROITE, autour de B,
// et les rôles de A et B s'échangent. Cette fonction réunit ce qui change.
//   pivot  : le sommet de l'hypoténuse autour duquel le carré tourne (A ou B) ;
//   autre  : l'autre sommet de l'hypoténuse ;
//   coin   : le coin du grand carré situé sous le pivot (D ou E) ;
//   sens   : le sens du quart de tour (−1 : sens des aiguilles d'une montre ; +1 : sens inverse) ;
//   dehors : le déplacement qui mène d'un sommet du petit côté au sommet voisin du carré.
function roles(f, cote) {
  if (cote === "gauche") {
    // Le côté AC, tourné d'un quart de tour dans le sens inverse des aiguilles : il part vers l'extérieur.
    const versC = de(f.A, f.C);
    return { pivot: f.A, autre: f.B, coin: f.D, sens: -1, dehors: { x: -versC.y, y: versC.x } };
  }
  const versC = de(f.B, f.C);
  return { pivot: f.B, autre: f.A, coin: f.E, sens: +1, dehors: { x: versC.y, y: -versC.x } };
}

// Le carré construit sur un petit côté, vers l'extérieur du triangle.
//   cote : "gauche" (le carré du côté AC) ou "droite" (celui du côté BC).
export function carreDuCote(f, cote) {
  const r = roles(f, cote);
  return [r.pivot, f.C, plus(f.C, r.dehors), plus(r.pivot, r.dehors)];
}

// Le carré de l'hypoténuse, sous le triangle, et ses deux rectangles.
export function carreDeLHypotenuse(f) {
  return [f.A, f.B, f.E, f.D];
}
export function rectangleSousLHypotenuse(f, cote) {
  const bas = { x: f.L.x, y: -f.c };            // le point du bas du grand carré, sous L
  return cote === "gauche" ? [f.A, f.L, bas, f.D] : [f.B, f.L, bas, f.E];
}

// LA PIÈCE QUI BOUGE : le carré d'un petit côté, à un moment de la preuve.
//   geste : 1, 2 ou 3 ;   avancement : de 0 (début du geste) à 1 (fin du geste).
// Rend un polygone de quatre points.
export function piece(f, cote, geste, avancement) {
  const r = roles(f, cote);
  if (geste === 1) {
    // Le côté qui passe par C glisse vers l'autre bout de l'hypoténuse.
    const glissement = fois(de(f.C, r.autre), avancement);
    return [r.pivot, plus(f.C, glissement), plus(plus(f.C, r.dehors), glissement), plus(r.pivot, r.dehors)];
  }
  if (geste === 2) {
    // Le parallélogramme obtenu à la fin du geste 1 tourne autour du pivot.
    const parallelogramme = piece(f, cote, 1, 1);
    return parallelogramme.map((point) => tourner(point, r.pivot, r.sens * 90 * avancement));
  }
  // Geste 3 : le côté qui passe par C glisse le long de la hauteur, jusqu'à L.
  const descente = fois(de(f.C, f.L), avancement);
  const versC = de(r.pivot, f.C);
  return [r.pivot, r.coin, plus(plus(r.coin, versC), descente), plus(f.C, descente)];
}

// LA POIGNÉE : le sommet de la pièce que le doigt tire pendant un geste.
export function poignee(f, cote, geste, avancement) {
  const r = roles(f, cote);
  if (geste === 1) { return plus(f.C, fois(de(f.C, r.autre), avancement)); }             // le coin qui était en C
  if (geste === 2) { return tourner(r.autre, r.pivot, r.sens * 90 * avancement); }        // le coin qui était au bout de l'hypoténuse
  return plus(f.C, fois(de(f.C, f.L), avancement));                                       // le coin qui est en C
}

// OÙ EN EST LE GESTE, quand le doigt est à un endroit donné ? Rend un avancement de 0 à 1.
//   Gestes 1 et 3 : on regarde où le doigt se projette sur le chemin droit de la poignée.
//   Geste 2 : on regarde de quel angle le doigt a tourné autour du pivot.
export function avancementPour(f, cote, geste, doigt) {
  const r = roles(f, cote);
  const borner = (nombre) => Math.min(1, Math.max(0, nombre));
  if (geste === 2) {
    // L'angle du doigt et l'angle de départ de la poignée, vus du pivot, en degrés.
    const angle = (p) => (Math.atan2(p.y - r.pivot.y, p.x - r.pivot.x) * 180) / Math.PI;
    let tourne = r.sens * (angle(doigt) - angle(r.autre));
    // On ramène l'angle entre −180° et 180°, pour ne pas sauter d'un tour entier.
    while (tourne > 180) { tourne = tourne - 360; }
    while (tourne < -180) { tourne = tourne + 360; }
    return borner(tourne / 90);
  }
  const depart = f.C;
  const arrivee = geste === 1 ? r.autre : f.L;
  const chemin = de(depart, arrivee);
  const versLeDoigt = de(depart, doigt);
  // La projection : la part du chemin parcourue quand on rabat le doigt sur lui.
  const part = (versLeDoigt.x * chemin.x + versLeDoigt.y * chemin.y) / (chemin.x * chemin.x + chemin.y * chemin.y);
  return borner(part);
}

// ---- Loger la figure dans un dessin ----------------------------------------------------------
// La figure change de taille quand on change de triangle. Ces trois fonctions la font tenir
// dans un dessin de taille donnée, quel que soit le triangle.

// LE CADRE : à quelle échelle dessiner la figure, et où poser son point A, pour que les
// trois carrés tiennent dans un dessin de « largeur » sur « hauteur », avec une marge ?
//   Rend { echelle, x0, y0 } : echelle est la taille d'une unité de la figure dans le dessin ;
//   (x0, y0) est l'endroit du dessin où tombe le point (0, 0) de la figure.
export function cadre(f, largeur, hauteur, marge) {
  // Tous les coins des trois carrés : la figure ne dépasse jamais ces points.
  const coins = [...carreDuCote(f, "gauche"), ...carreDuCote(f, "droite"), ...carreDeLHypotenuse(f)];
  const xs = coins.map((p) => p.x);
  const ys = coins.map((p) => p.y);
  // Math.min(...liste) rend le plus petit nombre de la liste ; Math.max, le plus grand.
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...ys), yMax = Math.max(...ys);
  // L'échelle la plus grande qui laisse tenir la figure en largeur ET en hauteur.
  const echelle = Math.min((largeur - 2 * marge) / (xMax - xMin), (hauteur - 2 * marge) / (yMax - yMin));
  return {
    echelle: echelle,
    // On centre la figure : la place qui reste est partagée entre les deux bords.
    x0: (largeur - (xMax - xMin) * echelle) / 2 - xMin * echelle,
    y0: (hauteur - (yMax - yMin) * echelle) / 2 + yMax * echelle
  };
}

// De la figure au dessin. Dans un dessin d'écran, y descend : d'où le signe moins.
export function versLeDessin(point, c) {
  return { x: c.x0 + point.x * c.echelle, y: c.y0 - point.y * c.echelle };
}

// Du dessin à la figure : le chemin inverse, pour savoir où est le doigt dans la figure.
export function versLaFigure(point, c) {
  return { x: (point.x - c.x0) / c.echelle, y: (c.y0 - point.y) / c.echelle };
}
