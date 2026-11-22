/*
  LE CÔNE COUPÉ
  =============
  La logique pure de l'épisode M4, « Le cône coupé » (LIGNE-MESURE.md, section 6).
  « Pure » veut dire : ce fichier ne touche ni à l'écran ni au doigt ; il ne fait que des
  calculs, vérifiés par des tests (coniques.test.js).

  Il contient deux mondes.

  1. LA LAMPE ET LE MUR. Une lampe de poche éclaire un mur. Son faisceau est un cône de
     lumière ; le mur est un plan qui coupe ce cône. La tache de lumière est donc la
     « coupe » du cône par le mur.

         vue de profil                         Les angles sont en degrés.
                                               inclinaison   : de combien la lampe est penchée
              mur |      /  bord du haut                       vers le haut (0 : elle vise le
                  |    /                                       mur bien en face) ;
                  |  /  ) demi-ouverture       demiOuverture : l'angle entre l'axe du faisceau
         lampe o--|-------  axe (penché)                       et son bord ;
                  |  \                         distance      : de la lampe au mur.
                  |    \  bord du bas

     Sur le mur, les points sont repérés par x (vers la droite) et y (vers le haut), comptés
     depuis le point du mur situé juste en face de la lampe.

  2. LA COURBE À LA FICELLE. Une punaise plantée à la hauteur f au-dessus du creux de la
     courbe, une droite tracée à la même distance f en dessous. La courbe est faite des
     points qui sont aussi loin de la punaise que de la droite. Le creux de la courbe est
     en (0, 0) ; la punaise en (0, f) ; la droite est à la hauteur −f.
*/

// Les fonctions de l'ordinateur (Math.sin, Math.cos, Math.tan) comptent les angles en
// radians : un demi-tour vaut π radians, soit 180 degrés.
export function enRadians(degres) {
  return (degres * Math.PI) / 180;
}

// =============================================================================================
// 1. LA LAMPE ET LE MUR
// =============================================================================================

// Un rayon du bord du faisceau : dans quelle direction part-il ?
//   autour : où se trouve ce rayon sur le tour du faisceau, en degrés (0 : à droite ;
//            90 : en haut ; 180 : à gauche ; 270 : en bas).
// Rend une direction { x, y, z } : x vers la droite, y vers le haut, z vers le mur.
export function rayonDuBord(autour, inclinaison, demiOuverture) {
  const a = enRadians(demiOuverture);
  const t = enRadians(inclinaison);
  const p = enRadians(autour);
  // Le rayon, vu depuis la lampe non penchée : il s'écarte de l'axe de l'angle a.
  const droite = Math.sin(a) * Math.cos(p);
  const haut = Math.sin(a) * Math.sin(p);
  const devant = Math.cos(a);
  // La lampe est penchée vers le haut de l'angle t : ce qui était « devant » monte.
  return {
    x: droite,
    y: haut * Math.cos(t) + devant * Math.sin(t),
    z: -haut * Math.sin(t) + devant * Math.cos(t)
  };
}

// Le bord de la tache de lumière sur le mur : une liste de points { x, y }.
//   pas     : l'écart entre deux rayons calculés, en degrés ;
//   plafond : on ne garde pas les points plus hauts que « plafond » fois la distance (une
//             tache très penchée monte à des dizaines de mètres : inutile de la suivre).
// Les points sont donnés dans l'ordre, en partant du haut du faisceau et en faisant le
// tour : quand la tache est ouverte, ou coupée par le plafond, le trou est donc entre le
// dernier point et le premier.
export function bordDeLaTache(inclinaison, demiOuverture, distance, pas = 3, plafond = 60) {
  const points = [];
  for (let autour = 90; autour < 450; autour = autour + pas) {
    const rayon = rayonDuBord(autour, inclinaison, demiOuverture);
    // Un rayon qui ne va pas vers le mur (z négatif ou nul) ne le touche jamais.
    if (rayon.z <= 1e-9) { continue; }           // « continue » : on passe au rayon suivant
    // Le rayon avance de « distance » vers le mur ; pendant ce temps il monte et va de côté.
    const point = { x: (distance * rayon.x) / rayon.z, y: (distance * rayon.y) / rayon.z };
    if (point.y > plafond * distance) { continue; }
    points.push(point);
  }
  return points;
}

// La tache se referme-t-elle ? Et sinon, comment est-elle ouverte ?
//   "ronde"   : la lampe vise le mur bien en face ;
//   "fermee"  : la lampe est penchée, mais tous ses rayons touchent encore le mur ;
//   "limite"  : le bord du haut du faisceau est exactement parallèle au mur ;
//   "ouverte" : le bord du haut s'écarte du mur.
export function natureDeLaTache(inclinaison, demiOuverture) {
  // Le bord du haut fait, avec la direction « droit vers le mur », l'angle inclinaison +
  // demi-ouverture. À 90°, il est parallèle au mur.
  const bordDuHaut = inclinaison + demiOuverture;
  if (inclinaison === 0) { return "ronde"; }
  if (Math.abs(bordDuHaut - 90) < 1e-9) { return "limite"; }
  return bordDuHaut < 90 ? "fermee" : "ouverte";
}

// À quelle hauteur du mur arrive le bord du haut du faisceau ?
// Rend null s'il n'y arrive jamais (tache "limite" ou "ouverte").
export function hautDeLaTache(inclinaison, demiOuverture, distance) {
  if (inclinaison + demiOuverture >= 90 - 1e-9) { return null; }
  return distance * Math.tan(enRadians(inclinaison + demiOuverture));
}

// À quelle hauteur du mur arrive le bord du bas du faisceau ? (Il y arrive toujours.)
export function basDeLaTache(inclinaison, demiOuverture, distance) {
  return distance * Math.tan(enRadians(inclinaison - demiOuverture));
}

/*
  Tous les rayons du bord du faisceau, avec l'endroit où chacun s'arrête. Sert à la vue en
  volume (22 novembre 2026) : on y dessine le faisceau entier, pas seulement sa tache.
    pas    : l'écart entre deux rayons, en degrés, sur le tour du faisceau ;
    portee : la longueur au-delà de laquelle on ne suit plus un rayon, en mètres.
  Rend une liste d'objets { autour, touche, bout } :
    autour : la place du rayon sur le tour du faisceau (90 : en haut ; 270 : en bas) ;
    touche : true si le rayon atteint le mur avant la fin de sa portée ;
    bout   : le point { x, y, z } où le rayon s'arrête, compté depuis la lampe (x vers la
             droite, y vers le haut, z vers le mur). Si le rayon touche le mur, z vaut la
             distance de la lampe au mur ; sinon, le point est au bout de la portée.
*/
export function rayonsDuFaisceau(inclinaison, demiOuverture, distance, pas = 6, portee = 8) {
  const rayons = [];
  for (let autour = 90; autour < 450; autour = autour + pas) {
    const direction = rayonDuBord(autour, inclinaison, demiOuverture);   // de longueur 1
    // Pour avancer de « distance » vers le mur, le rayon doit parcourir distance / z.
    // S'il ne va pas vers le mur (z négatif ou nul), il ne l'atteint jamais.
    const longueurJusquAuMur = direction.z > 1e-9 ? distance / direction.z : Infinity;
    const touche = longueurJusquAuMur <= portee;
    const longueur = touche ? longueurJusquAuMur : portee;
    rayons.push({
      autour: autour % 360,
      touche,
      bout: { x: direction.x * longueur, y: direction.y * longueur, z: direction.z * longueur }
    });
  }
  return rayons;
}

// =============================================================================================
// 2. LA COURBE À LA FICELLE
// =============================================================================================

// La hauteur du point de la courbe situé à la distance x de l'axe.
//   f : la distance du creux de la courbe à la punaise.
export function hauteurDeLaCourbe(x, f) {
  return (x * x) / (4 * f);
}

// Les deux distances d'un point { x, y } : à la punaise, et à la droite du bas.
export function distanceALaPunaise(point, f) {
  return Math.hypot(point.x, point.y - f);       // Math.hypot : la diagonale, par le théorème de M1
}
export function distanceALaDroite(point, f) {
  return Math.abs(point.y + f);                  // Math.abs : la distance ne compte pas le signe
}

// La distance du creux à la punaise, pour une courbe dont on connaît la largeur et la
// profondeur (un réflecteur, une antenne) : le bord est à x = largeur ÷ 2 et y = profondeur.
export function distanceDeLaPunaise(largeur, profondeur) {
  const demiLargeur = largeur / 2;
  return (demiLargeur * demiLargeur) / (4 * profondeur);
}

// UN RAYON DE LUMIÈRE QUI REBONDIT SUR LA COURBE.
// Une ampoule est sur l'axe, à la hauteur « ampoule » au-dessus du creux. Un de ses rayons
// touche la courbe à la distance x de l'axe, puis repart comme une balle sur un mur.
//   Rend { depart, direction } : le point de la courbe touché, et la direction du rayon
//   qui repart (une flèche de longueur 1).
export function rayonRenvoye(x, f, ampoule) {
  const depart = { x: x, y: hauteurDeLaCourbe(x, f) };
  // La direction du rayon qui arrive : de l'ampoule vers le point touché, ramenée à la longueur 1.
  const longueur = Math.hypot(depart.x, depart.y - ampoule);
  const arrive = { x: depart.x / longueur, y: (depart.y - ampoule) / longueur };
  // La « normale » : la direction perpendiculaire à la courbe au point touché. La courbe
  // monte de x ÷ (2f) quand on avance de 1 : sa perpendiculaire est (−x ÷ (2f), 1).
  const pente = x / (2 * f);
  const taille = Math.hypot(pente, 1);
  const normale = { x: -pente / taille, y: 1 / taille };
  // Le rebond : on retourne la part du rayon qui va contre la normale.
  const contre = arrive.x * normale.x + arrive.y * normale.y;
  return {
    depart: depart,
    direction: { x: arrive.x - 2 * contre * normale.x, y: arrive.y - 2 * contre * normale.y }
  };
}
