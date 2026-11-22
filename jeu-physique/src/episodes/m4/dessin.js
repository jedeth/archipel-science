/*
  ÉPISODE M4 — LE DESSIN DE LA COURBE À LA FICELLE
  ================================================
  Trois scènes de l'épisode dessinent la même chose : un quadrillage, la droite du bas, la
  punaise et la courbe. Ce fichier réunit ce qu'elles partagent : la taille du dessin, et le
  passage des « carreaux » aux unités du dessin.

  LES COORDONNÉES. La courbe est décrite en carreaux : x vers la droite, y vers le HAUT, le
  creux de la courbe en (0, 0). Le dessin SVG, lui, compte en unités d'écran, avec y vers le
  BAS. Les fonctions px et py font le passage ; versLesCarreaux fait le chemin inverse, pour
  savoir où est le doigt.
*/
import { hauteurDeLaCourbe } from "../../lib/coniques.js";
import { PUNAISE, DEMI_LARGEUR, HAUT_DE_LA_REGLE } from "./donnees.js";

// La taille du dessin, dans ses propres unités (il s'étire ensuite à la largeur de l'écran).
export const LARGEUR = 340;
export const HAUTEUR = 292;
// La taille d'un carreau, et l'endroit du dessin où tombe le creux de la courbe.
export const CARREAU = 26;
const X0 = 170;
const Y0 = 252;

// D'un nombre de carreaux à une position dans le dessin.
export function px(x) { return X0 + x * CARREAU; }
export function py(y) { return Y0 - y * CARREAU; }       // le signe moins : y monte, l'écran descend

// D'un point du dessin à un point en carreaux.
export function versLesCarreaux(point) {
  return { x: (point.x - X0) / CARREAU, y: (Y0 - point.y) / CARREAU };
}

// Les traits du quadrillage : les positions des traits verticaux et horizontaux, en carreaux.
export const TRAITS_VERTICAUX = [];
for (let x = -DEMI_LARGEUR; x <= DEMI_LARGEUR; x = x + 1) { TRAITS_VERTICAUX.push(x); }
export const TRAITS_HORIZONTAUX = [];
for (let y = -PUNAISE; y <= Math.floor(HAUT_DE_LA_REGLE); y = y + 1) { TRAITS_HORIZONTAUX.push(y); }

// Un morceau de la courbe, de x = debut à x = fin, écrit pour une balise <polyline> :
// "x1,y1 x2,y2 …". On calcule un point tous les quarts de carreau : à l'œil, c'est lisse.
export function morceauDeCourbe(debut, fin) {
  const points = [];
  for (let x = debut; x < fin; x = x + 0.25) {
    points.push(px(x).toFixed(1) + "," + py(hauteurDeLaCourbe(x, PUNAISE)).toFixed(1));
  }
  // Le dernier point, exactement au bout.
  points.push(px(fin).toFixed(1) + "," + py(hauteurDeLaCourbe(fin, PUNAISE)).toFixed(1));
  return points.join(" ");
}
