/*
  ÉPISODE M1 — DEUX OUTILS POUR LES DESSINS
  =========================================
  Les dessins de l'épisode sont des images SVG : des figures décrites par des coordonnées,
  que le navigateur trace. Ce fichier donne deux petites fonctions dont plusieurs scènes ont
  besoin.
*/

// Écrit une liste de points du géoplan sous la forme que le SVG attend pour un polygone :
// "x1,y1 x2,y2 x3,y3".
//   points : des objets { x, y } comptés en carreaux ;
//   pas    : la taille d'un carreau dans le dessin ;
//   x0, y0 : où se trouve, dans le dessin, le point { x: 0, y: 0 } du géoplan.
export function enPoints(points, pas, x0 = 0, y0 = 0) {
  // "map" transforme chaque point en un texte "x,y" ; "join" colle ces textes avec une espace.
  return points.map((p) => (x0 + p.x * pas) + "," + (y0 + p.y * pas)).join(" ");
}

// Où est le doigt, dans les coordonnées du dessin ?
// Le navigateur donne la position du doigt en pixels de l'écran (clientX, clientY). Le
// dessin, lui, a ses propres coordonnées : de 0 à « largeur » et de 0 à « hauteur », quelle
// que soit sa taille à l'écran. On fait donc une règle de trois.
//   dessin    : la balise <svg> ;
//   evenement : ce que le navigateur envoie quand le doigt touche ou bouge.
export function pointDuDoigt(dessin, evenement, largeur, hauteur) {
  // getBoundingClientRect rend la place que le dessin occupe à l'écran, en pixels.
  const cadre = dessin.getBoundingClientRect();
  return {
    x: ((evenement.clientX - cadre.left) / cadre.width) * largeur,
    y: ((evenement.clientY - cadre.top) / cadre.height) * hauteur
  };
}
