/*
  ÉPISODE M4 — LA VUE EN VOLUME : LES CALCULS
  ===========================================
  ESSAI du 22 novembre 2026, à la demande de Jérôme : montrer en trois dimensions une
  scène où l'espace est le sujet. Ici, un cône de lumière coupé par un mur.

  Ce fichier ne dessine rien : il dit où sont les choses et où se tient la caméra. Le
  dessin est dans LampeEnVolume.svelte. Tout est « pur » (pas d'écran, pas de doigt), donc
  vérifiable par des tests : voir volume.test.js.

  LE REPÈRE DE LA SCÈNE, en mètres :
      X  de la lampe vers le mur        (la lampe est en X = 0, le mur en X = distance)
      Y  vers le haut                   (la lampe est à la hauteur 0)
      Z  vers la droite du mur, quand on le regarde depuis la lampe
  src/lib/coniques.js compte autrement (x à droite, y en haut, z vers le mur) :
  versLaScene() fait le passage.
*/
import { enRadians } from "../../lib/coniques.js";

// Le morceau de mur que l'on montre : de 0,8 m sous la lampe à 4 m au-dessus, et 1,6 m
// de chaque côté. C'est à peu près ce que montre le dessin à deux vues.
export const MUR = { bas: -0.8, haut: 4, demiLargeur: 1.6 };

// Jusqu'où l'on suit un rayon qui ne touche pas le mur, en mètres.
export const PORTEE = 8;

// Passe d'un point de coniques.js { x, y, z } à un point de la scène [X, Y, Z].
export function versLaScene(point) {
  return [point.z, point.y, point.x];
}

/*
  LA CAMÉRA tourne autour d'un point fixe, la « cible », comme au bout d'un bras.
    azimut    : de combien elle a tourné autour de la scène, en degrés ;
    elevation : de combien elle s'est élevée, en degrés (0 : à la hauteur de la cible).
  Trois vues toutes prêtes. Les deux premières sont celles du dessin à deux vues :
  on les retrouve en tournant autour de la même scène.
*/
export const VUES = {
  profil: { azimut: 0, elevation: 0 },            // sur le côté : la lampe à gauche, le mur à droite
  face: { azimut: -90, elevation: 0 },            // derrière la lampe : le mur bien en face
  troisQuarts: { azimut: -52, elevation: 16 },    // entre les deux, un peu au-dessus
};

// Les limites de l'azimut : au-delà, la caméra passerait derrière le mur.
export const AZIMUT_MIN = -125;
export const AZIMUT_MAX = 20;

// Garde un azimut entre ses deux limites.
export function borner(azimut) {
  return Math.min(AZIMUT_MAX, Math.max(AZIMUT_MIN, azimut));
}

// Le point que la caméra regarde : à mi-chemin entre la lampe et le mur, à mi-hauteur
// du morceau de mur.
export function cibleDeLaCamera(distance) {
  return [distance / 2, (MUR.bas + MUR.haut) / 2, 0];
}

// Rend la place [X, Y, Z] de la caméra.
//   rayon : la longueur du « bras », en mètres.
export function placeDeLaCamera(azimut, elevation, rayon, cible) {
  const a = enRadians(azimut);
  const e = enRadians(elevation);
  return [
    cible[0] + rayon * Math.cos(e) * Math.sin(a),
    cible[1] + rayon * Math.sin(e),
    cible[2] + rayon * Math.cos(e) * Math.cos(a),
  ];
}

/*
  À quelle distance la caméra doit-elle se tenir pour que le morceau de mur tienne dans
  l'image ?
    champ  : l'angle de vue de la caméra, de haut en bas, en degrés ;
    aspect : la largeur de l'image divisée par sa hauteur.
  On veut voir toute la hauteur du mur (plus une marge), et toute sa largeur.
*/
export function rayonPourCadrer(champ, aspect) {
  const demiHauteur = (MUR.haut - MUR.bas) / 2 + 0.25;
  const demiLargeur = MUR.demiLargeur + 0.25;
  const pente = Math.tan(enRadians(champ / 2));
  return Math.max(demiHauteur / pente, demiLargeur / (pente * aspect));
}

// Fait un pas d'une valeur vers une autre : « part » vaut 0,15 pour parcourir 15 % du
// chemin restant. Répété à chaque image, cela donne un mouvement qui ralentit en arrivant.
export function approcher(actuelle, voulue, part) {
  return actuelle + (voulue - actuelle) * part;
}
