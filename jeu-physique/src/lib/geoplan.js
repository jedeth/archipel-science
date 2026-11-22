/*
  LE GÉOPLAN ET LA TABLETTE : « LE MONDE » DE L'ÉPISODE M1
  ========================================================
  Un géoplan est une planche quadrillée : chaque petite case, un « carreau », vaut une
  unité d'aire. Dans l'épisode M1, le joueur y compte des carreaux pour comparer trois
  carrés construits sur les trois côtés d'un triangle.

  Ce fichier ne contient que de la logique pure : des fonctions qui reçoivent des nombres
  et rendent des nombres. Il ne dessine rien et ne touche ni à l'écran ni à Giac. C'est ce
  qui permet de le vérifier par des tests (geoplan.test.js).

  LES COORDONNÉES. Un point est un objet { x, y }, compté en carreaux à partir du coin en
  haut à gauche du géoplan : x grandit vers la droite, y grandit vers le BAS, comme sur un
  écran (et à l'inverse du cours de mathématiques, où y grandit vers le haut).
*/

// ---- Les carrés ---------------------------------------------------------------------------

// Le nombre de carreaux qui remplissent un carré : son côté multiplié par lui-même.
//   aireDuCarre(3) rend 9.
export function aireDuCarre(cote) {
  return cote * cote;
}

// Les quatre sommets du CARRÉ PENCHÉ, celui qu'on construit sur le plus long côté d'un
// triangle rectangle de petits côtés a et b.
//
// On le range dans un CADRE carré de côté a + b, posé droit sur le géoplan. Chaque sommet
// du carré penché est sur un bord du cadre, à la distance a d'un coin et b de l'autre :
//
//        a       b
//      +----*---------+      Avec a = 3 et b = 4, le cadre mesure 7 sur 7, et les
//      |   /  \       | a    sommets sont (3, 0), (7, 3), (4, 7) et (0, 4).
//    b |  /     \     |
//      | /        \   *      Entre le carré penché et le cadre, il reste quatre
//      *            \/| b    triangles, tous pareils au triangle de départ.
//    a |  \         / |
//      +-----*--------+
//        b       a
export function carrePenche(a, b) {
  return [
    { x: a, y: 0 },
    { x: a + b, y: a },
    { x: b, y: a + b },
    { x: 0, y: b }
  ];
}

// Les quatre triangles qui restent dans les coins du cadre, autour du carré penché.
// Chacun est une liste de trois points : le coin du cadre, puis deux sommets du carré.
// L'ordre est celui des coins : en haut à gauche, en haut à droite, en bas à droite,
// en bas à gauche.
export function coinsDuCadre(a, b) {
  const cote = a + b;                       // le côté du cadre
  const [haut, droite, bas, gauche] = carrePenche(a, b);
  return [
    [{ x: 0, y: 0 }, haut, gauche],
    [{ x: cote, y: 0 }, droite, haut],
    [{ x: cote, y: cote }, bas, droite],
    [{ x: 0, y: cote }, gauche, bas]
  ];
}

// Compte le carré penché SANS compter ses carreaux un par un : on part du cadre entier,
// et on retire les quatre triangles des coins. Chaque triangle est la moitié d'un
// rectangle de a sur b carreaux.
//   compterParLesCoins(3, 4) rend { cadre: 49, coin: 6, carre: 25 } : 49 − 4 × 6 = 25.
export function compterParLesCoins(a, b) {
  const cadre = aireDuCarre(a + b);
  const coin = (a * b) / 2;
  return { cadre: cadre, coin: coin, carre: cadre - 4 * coin };
}

// ---- Un point est-il dans une figure ? ----------------------------------------------------

// Dit si un point est à l'intérieur d'un polygone CONVEXE (sans creux), bords compris.
// Les sommets doivent être donnés en tournant toujours dans le même sens.
//
// L'idée : on fait le tour du polygone. Pour chaque côté, on regarde si le point est à
// gauche ou à droite de ce côté. S'il est toujours du même côté, il est dedans.
// Le « produit en croix » ci-dessous est positif d'un côté, négatif de l'autre, nul dessus.
export function estDedans(polygone, point) {
  let signe = 0;                            // le côté trouvé jusqu'ici : +1, −1, ou 0 si inconnu
  for (let i = 0; i < polygone.length; i++) {
    const depart = polygone[i];
    // "%" est le reste de la division : après le dernier sommet, on revient au premier.
    const arrivee = polygone[(i + 1) % polygone.length];
    const croix =
      (arrivee.x - depart.x) * (point.y - depart.y) -
      (arrivee.y - depart.y) * (point.x - depart.x);
    // Un tout petit nombre compte pour zéro : le point est sur le bord.
    if (Math.abs(croix) < 1e-9) { continue; }
    const cote = croix > 0 ? 1 : -1;
    if (signe === 0) {
      signe = cote;
    } else if (cote !== signe) {
      return false;                         // le point a changé de côté : il est dehors
    }
  }
  return true;
}

// Les carreaux ENTIERS contenus dans un polygone convexe : ceux dont les quatre coins
// sont dedans. « taille » est le nombre de carreaux du géoplan dans chaque direction.
// Rend une liste de cases { colonne, ligne }.
//
// Pour le carré penché de 3 et 4, on n'en trouve que 13, loin des 25 carreaux de son
// aire : c'est ce que montre l'épisode quand le joueur ne compte que les carreaux entiers.
export function carreauxEntiers(polygone, taille) {
  const cases = [];
  for (let ligne = 0; ligne < taille; ligne++) {
    for (let colonne = 0; colonne < taille; colonne++) {
      const coins = [
        { x: colonne, y: ligne },
        { x: colonne + 1, y: ligne },
        { x: colonne + 1, y: ligne + 1 },
        { x: colonne, y: ligne + 1 }
      ];
      // "every" : vrai seulement si la condition est vraie pour TOUS les coins.
      if (coins.every((coin) => estDedans(polygone, coin))) {
        cases.push({ colonne: colonne, ligne: ligne });
      }
    }
  }
  return cases;
}

// ---- Quand l'angle n'est plus droit --------------------------------------------------------

// Le nombre de carreaux du carré construit sur le TROISIÈME côté d'un triangle dont deux
// côtés mesurent a et b et font entre eux l'angle donné, en degrés.
//
// C'est l'application qui fait ce calcul pour le joueur, et l'épisode le dit : dès que
// l'angle n'est plus droit, les carreaux ne sont plus entiers et on ne peut plus compter.
// La formule (le théorème d'Al-Kashi, au programme du lycée) n'est pas montrée au joueur.
//   à 90° : 9 + 16 = 25 ;   à 80° : 20,8 ;   à 100° : 29,2.
export function carreSurLeTroisiemeCote(a, b, angleEnDegres) {
  // Math.cos attend un angle en radians : un demi-tour vaut 180° ou π radians.
  const angleEnRadians = (angleEnDegres * Math.PI) / 180;
  return a * a + b * b - 2 * a * b * Math.cos(angleEnRadians);
}

// Où se trouve le bout du côté b quand il fait l'angle donné avec le côté a ?
// Le sommet de l'angle est en { x: 0, y: 0 }, le côté a est couché vers la droite, et le
// côté b tourne vers le HAUT de l'écran (y négatif) : à 90°, il est debout.
export function boutDuCote(longueur, angleEnDegres) {
  const angleEnRadians = (angleEnDegres * Math.PI) / 180;
  return { x: longueur * Math.cos(angleEnRadians), y: -longueur * Math.sin(angleEnRadians) };
}

// L'angle, en degrés, sous lequel on voit un point depuis le sommet { x: 0, y: 0 }, mesuré
// comme dans boutDuCote : 0° vers la droite, 90° vers le haut de l'écran.
export function angleVers(point) {
  // Math.atan2 rend l'angle d'une direction ; le signe moins remet le haut de l'écran en haut.
  return (Math.atan2(-point.y, point.x) * 180) / Math.PI;
}

// ---- La base soixante des scribes ----------------------------------------------------------

// Écrit un nombre entier en base soixante, comme les scribes de Mésopotamie : une liste de
// « chiffres » compris entre 0 et 59, le plus grand d'abord.
//   enBaseSoixante(169) rend [2, 49], car 169 = 2 × 60 + 49.
//   enBaseSoixante(45)  rend [45].
export function enBaseSoixante(nombre) {
  if (nombre === 0) { return [0]; }
  const chiffres = [];
  let reste = nombre;
  while (reste > 0) {
    // "unshift" ajoute au DÉBUT de la liste : on trouve d'abord le chiffre de droite.
    chiffres.unshift(reste % 60);
    reste = Math.floor(reste / 60);
  }
  return chiffres;
}

// Un chiffre de base soixante s'écrit avec deux sortes de clous : des chevrons, qui valent
// dix chacun, et des clous droits, qui valent un chacun.
//   clousDuChiffre(49) rend { chevrons: 4, clous: 9 }.
export function clousDuChiffre(chiffre) {
  return { chevrons: Math.floor(chiffre / 10), clous: chiffre % 10 };
}

// ---- Les baguettes : construire un triangle à partir de ses trois côtés --------------------
// (Deuxième partie de l'épisode M1, 22 novembre 2026.)

// Où se rejoignent deux baguettes articulées aux deux bouts d'une troisième ?
//   base   : la longueur de la baguette couchée, de { x: 0, y: 0 } à { x: base, y: 0 } ;
//   gauche : la longueur de la baguette articulée au bout gauche ;
//   droite : la longueur de celle articulée au bout droit.
// Rend le point de rencontre { x, y } : x est compté depuis le bout gauche de la base, et
// y est la hauteur au-dessus d'elle (un nombre positif). Rend null si les baguettes sont
// trop courtes pour se rejoindre.
//
// D'où vient le calcul : le point est à la distance « gauche » d'un bout et « droite » de
// l'autre. En écrivant le théorème de l'épisode pour les deux triangles à angle droit que
// dessine la hauteur, puis en soustrayant, les y² s'en vont et il reste x.
export function rencontreDesBaguettes(gauche, droite, base) {
  const x = (gauche * gauche - droite * droite + base * base) / (2 * base);
  const carreDeLaHauteur = gauche * gauche - x * x;
  if (carreDeLaHauteur < 0) { return null; }
  return { x: x, y: Math.sqrt(carreDeLaHauteur) };
}

// L'angle, en degrés, que font entre eux deux côtés d'un triangle, quand on connaît ses
// trois côtés. « enFace » est le côté qui fait face à cet angle.
//   angleEntre(5, 12, 13) rend 90 : le triangle 5, 12, 13 a un angle droit.
//   angleEntre(4, 5, 6) rend environ 82,8 : pas d'angle droit.
// La formule est celle de carreSurLeTroisiemeCote, lue à l'envers ; elle n'est pas montrée
// au joueur.
export function angleEntre(a, b, enFace) {
  const cosinus = (a * a + b * b - enFace * enFace) / (2 * a * b);
  return (Math.acos(cosinus) * 180) / Math.PI;
}

// ---- Le découpage : des pièces qu'on déplace dans un cadre ---------------------------------

// Déplace un polygone sans le tourner ni le retourner : chaque sommet avance de dx vers la
// droite et de dy vers le bas.
export function deplacer(polygone, dx, dy) {
  return polygone.map((point) => ({ x: point.x + dx, y: point.y + dy }));
}

// Regarde, petit carreau par petit carreau, combien de pièces recouvrent chaque endroit
// d'un cadre carré. Sert à montrer ce qui est recouvert deux fois quand deux pièces se
// chevauchent.
//   pieces : une liste de polygones convexes ;  taille : le côté du cadre, en carreaux ;
//   pas    : le côté des petits carreaux d'essai (un demi-carreau par défaut).
// Rend une liste d'objets { x, y, pas, compte } : le coin en haut à gauche de chaque petit
// carreau, et le nombre de pièces qui contiennent son centre.
export function couverture(pieces, taille, pas = 0.5) {
  const cases = [];
  for (let y = 0; y < taille; y = y + pas) {
    for (let x = 0; x < taille; x = x + pas) {
      const centre = { x: x + pas / 2, y: y + pas / 2 };
      // filter garde les pièces qui contiennent le centre ; length les compte.
      const compte = pieces.filter((piece) => estDedans(piece, centre)).length;
      cases.push({ x: x, y: y, pas: pas, compte: compte });
    }
  }
  return cases;
}
