// client/js/graphes.js — un tableau de valeurs et un graphe, à partir de données.
//
// Rôle : la physique lit des tableaux de mesures et des graphes (le geste
// « loi affine », puis les exercices E6 et E7). Ce module les dessine en pur :
// il reçoit des nombres, rend du HTML (le tableau) ou du SVG (le graphe), et ne
// sait rien de l'exercice. Zéro bibliothèque : le graphe est du SVG écrit à la
// main, pleine largeur, grille lisible, points gros, aucune interactivité
// (brief §8). Les couleurs viennent de la feuille de style (variables CSS),
// jamais d'ici : le graphe suit le thème clair ou sombre tout seul.
//
// Deux fonctions : tableauHtml et grapheSvg. Testées en Node sur la chaîne
// produite. À lire après formules.js, avant gabarits-physique.js.

import { formaterNombre } from './formules.js';

/** Échappe ce qu'il faut pour que des noms venus des données soient du texte. */
function echapper(texte) {
  return String(texte).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** « t (s) » ou « x » : le nom d'une grandeur avec son unité si elle en a une. */
function etiquette({ nom, unite }) {
  return echapper(unite ? `${nom} (${unite})` : nom);
}

/**
 * Un tableau de valeurs.
 * Reçoit : { colonnes: [{ nom, unite? }…], lignes: [[valeur par colonne]…] }.
 * Renvoie : une chaîne HTML <table class="valeurs">, une ligne d'en-tête puis
 *           une ligne par couple, les nombres à la française.
 */
export function tableauHtml({ colonnes, lignes }) {
  const entete = colonnes.map((c) => `<th>${etiquette(c)}</th>`).join('');
  const corps = lignes.map((l) => `<tr>${l.map((v) => `<td>${typeof v === 'number' ? formaterNombre(v) : echapper(v)}</td>`).join('')}</tr>`).join('');
  return `<table class="valeurs"><thead><tr>${entete}</tr></thead><tbody>${corps}</tbody></table>`;
}

// Le cadre du dessin, en unités SVG : la zone tracée va de GAUCHE à DROITE et
// de HAUT à BAS ; le reste accueille les graduations et les noms des axes.
const LARGEUR = 320;
const HAUTEUR = 240;
const GAUCHE = 40;
const DROITE = 310;
const HAUT = 10;
const BAS = 212;
const RAYON_POINT = 5;

/** Les graduations d'un axe : min, min + pas, …, max (à l'arrondi près : 0,1 + 0,2 n'est pas 0,3 en flottant). */
function graduations({ min = 0, max, pas }) {
  const liste = [];
  for (let i = 0; min + i * pas <= max + pas / 1000; i++) liste.push(Math.round((min + i * pas) * 1e6) / 1e6);
  return liste;
}

/**
 * Un graphe.
 * Reçoit : { x: { nom, unite?, min = 0, max, pas }, y: { nom, unite?, min = 0, max, pas },
 *            points: [[x, y]…], droite: { a, b } ou rien }.
 * Renvoie : une chaîne SVG (viewBox 0 0 320 240, largeur 100 %) : la grille au
 *           pas donné avec ses graduations, les axes (celui des x à y = 0, même
 *           si l'échelle descend sous zéro), les noms des grandeurs, un cercle
 *           par point, et, si `droite` est donnée, la droite y = a·x + b tracée
 *           de x = min à x = max et coupée au cadre : on lit b sur l'axe (une
 *           droite entièrement hors de l'échelle ne se trace pas).
 * Lève si un point sort de l'échelle : c'est une faute du gabarit, pas une
 * donnée d'élève, et un point hors cadre tromperait la lecture.
 */
export function grapheSvg({ x, y, points, droite = null }) {
  const xMin = x.min ?? 0;
  const yMin = y.min ?? 0;
  // Les deux fonctions qui passent des valeurs aux coordonnées du dessin.
  const px = (v) => GAUCHE + ((v - xMin) / (x.max - xMin)) * (DROITE - GAUCHE);
  const py = (v) => BAS - ((v - yMin) / (y.max - yMin)) * (BAS - HAUT);
  const f = (n) => n.toFixed(1);
  for (const [vx, vy] of points) {
    if (vx < xMin || vx > x.max || vy < yMin || vy > y.max) throw new Error(`Point (${vx}, ${vy}) hors de l’échelle du graphe`);
  }

  let s = `<svg class="graphe" viewBox="0 0 ${LARGEUR} ${HAUTEUR}" role="img" aria-label="Graphe de ${etiquette(y)} en fonction de ${etiquette(x)}">`;
  // La grille et ses graduations : verticales pour x, horizontales pour y.
  for (const g of graduations({ min: xMin, max: x.max, pas: x.pas })) {
    s += `<line class="grille-x" x1="${f(px(g))}" y1="${HAUT}" x2="${f(px(g))}" y2="${BAS}"/>`;
    s += `<text class="graduation" x="${f(px(g))}" y="${BAS + 14}" text-anchor="middle">${formaterNombre(g)}</text>`;
  }
  // Au-delà de douze lignes, on n'étiquette qu'une graduation sur deux (la
  // grille reste fine pour que chaque valeur entière tombe sur une ligne, mais
  // les nombres ne se chevauchent pas) ; 0 garde toujours son étiquette.
  const gradY = graduations({ min: yMin, max: y.max, pas: y.pas });
  const unSurDeux = gradY.length > 13;
  gradY.forEach((g, i) => {
    s += `<line class="grille-y" x1="${GAUCHE}" y1="${f(py(g))}" x2="${DROITE}" y2="${f(py(g))}"/>`;
    const parite = unSurDeux ? Math.round((g - 0) / y.pas) % 2 !== 0 : false; // les étiquettes gardées sont celles de même parité que 0
    if (!parite) s += `<text class="graduation" x="${GAUCHE - 6}" y="${f(py(g) + 4)}" text-anchor="end">${formaterNombre(g)}</text>`;
  });
  // Les axes : celui des y au bord gauche, celui des x à y = 0 (ou en bas si 0 n'est pas dans l'échelle).
  const yZero = yMin <= 0 && y.max >= 0 ? py(0) : BAS;
  s += `<line class="axe-y" x1="${GAUCHE}" y1="${HAUT}" x2="${GAUCHE}" y2="${BAS}"/>`;
  s += `<line class="axe-x" x1="${GAUCHE}" y1="${f(yZero)}" x2="${DROITE}" y2="${f(yZero)}"/>`;
  // Les noms des grandeurs : x en bas à droite, y en haut à gauche.
  s += `<text class="nom-axe" x="${DROITE}" y="${HAUTEUR - 4}" text-anchor="end">${etiquette(x)}</text>`;
  s += `<text class="nom-axe" x="${GAUCHE + 4}" y="${HAUT + 12}">${etiquette(y)}</text>`;
  // La droite y = a·x + b, de x = min à x = max, coupée aux bords haut et bas du cadre.
  if (droite) {
    const { a, b } = droite;
    const yDe = (v) => a * v + b;
    // On cherche l'intervalle de x où la droite reste dans l'échelle des y.
    let x1 = xMin;
    let x2 = x.max;
    const dansY = (v) => v >= yMin && v <= y.max;
    let tracer = true;
    if (!dansY(yDe(x1)) || !dansY(yDe(x2))) {
      // Les x où la droite coupe y = yMin et y = y.max, s'ils existent.
      const bornes = a === 0 ? [] : [(yMin - b) / a, (y.max - b) / a];
      const presque = (v) => dansY(yDe(v)) || Math.abs(yDe(v) - yMin) < 1e-9 || Math.abs(yDe(v) - y.max) < 1e-9;
      const candidats = [x1, x2, ...bornes].filter((v) => v >= xMin && v <= x.max && presque(v));
      // Aucun point de la droite dans le cadre (une horizontale hors échelle) : on ne trace rien.
      if (candidats.length < 2) tracer = false;
      else { x1 = Math.min(...candidats); x2 = Math.max(...candidats); }
    }
    if (tracer) s += `<line class="droite" x1="${f(px(x1))}" y1="${f(py(yDe(x1)))}" x2="${f(px(x2))}" y2="${f(py(yDe(x2)))}"/>`;
  }
  for (const [vx, vy] of points) s += `<circle class="point" cx="${f(px(vx))}" cy="${f(py(vy))}" r="${RAYON_POINT}"/>`;
  return `${s}</svg>`;
}
