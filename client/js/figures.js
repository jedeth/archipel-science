// client/js/figures.js — des figures de géométrie, dessinées en SVG.
//
// Rôle : un exercice de Pythagore se lit sur une figure codée : un triangle, un
// petit carré qui marque l'angle droit, des lettres aux sommets, des longueurs
// sur les côtés et un « ? » sur celle qu'on cherche. Ce module fabrique cette
// figure sous forme de chaîne SVG, sans rien savoir de l'exercice, comme
// graphes.js le fait pour les graphes : c'est du texte, testable en Node.
// Les couleurs viennent du CSS (classes), pour suivre le thème clair ou sombre.
//
// À lire après graphes.js ; gabarits-geometrie.js s'en sert.

/** La taille du dessin (viewBox) : large et pas trop haut, pour un téléphone. */
const LARGEUR = 320;
const HAUTEUR = 230;

/** Échappe le texte d'une étiquette (les longueurs viennent des gabarits, mais on reste prudent). */
function texte(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Pousse un point loin du centre de gravité du triangle, d'une distance donnée :
 * c'est là qu'on écrit une lettre ou une longueur, à l'extérieur de la figure.
 * Reçoit : le point [x, y], le centre [x, y], la distance. Renvoie : [x, y].
 */
function versLExterieur([x, y], [cx, cy], distance) {
  const dx = x - cx;
  const dy = y - cy;
  const n = Math.hypot(dx, dy) || 1;
  return [x + (dx / n) * distance, y + (dy / n) * distance];
}

/** Un nombre de pixels lisible dans le SVG (une décimale au plus). */
const px = (v) => Math.round(v * 10) / 10;

/**
 * Le triangle rectangle.
 * Reçoit : {
 *   droit : la lettre du sommet de l'angle droit (« F ») ;
 *   autres : les deux autres lettres, [horizontal, vertical] (« E », « G ») : la
 *            première est au bout du côté horizontal, la seconde au bout du vertical ;
 *   proportions : [longueur horizontale, longueur verticale], pour que la figure
 *            ressemble au triangle (3 et 4, 5 et 12…) ; par défaut [4, 3] ;
 *   etiquettes : { 'EF': '6 cm', 'FG': '8 cm', 'EG': '?' } — le texte de chaque
 *            côté, nommé par ses deux lettres dans n'importe quel ordre ; un côté
 *            absent n'a pas d'étiquette ;
 *   miroir : vrai pour mettre l'angle droit à droite plutôt qu'à gauche.
 * }
 * Renvoie : une chaîne SVG.
 */
export function triangleRectangle({ droit, autres, proportions = [4, 3], etiquettes = {}, miroir = false }) {
  // Les côtés de l'angle droit, mis à l'échelle pour tenir dans le cadre en gardant
  // les proportions (un triangle 5-12-13 doit avoir l'air allongé).
  const [h, v] = proportions;
  const echelle = Math.min(200 / h, 150 / v);
  const ox = miroir ? LARGEUR - 60 : 60; // l'angle droit, en bas
  const oy = 185;
  const sens = miroir ? -1 : 1;
  const points = {
    [droit]: [ox, oy],
    [autres[0]]: [ox + sens * h * echelle, oy],
    [autres[1]]: [ox, oy - v * echelle],
  };
  const centre = [
    (points[droit][0] + points[autres[0]][0] + points[autres[1]][0]) / 3,
    (points[droit][1] + points[autres[0]][1] + points[autres[1]][1]) / 3,
  ];

  // Le petit carré de l'angle droit, le long des deux côtés.
  const c = 14;
  const carre = `M ${px(ox + sens * c)} ${oy} L ${px(ox + sens * c)} ${oy - c} L ${ox} ${oy - c}`;

  // Les lettres aux sommets, poussées vers l'extérieur.
  const lettres = Object.entries(points).map(([lettre, p]) => {
    const [x, y] = versLExterieur(p, centre, 16);
    return `<text class="sommet" x="${px(x)}" y="${px(y + 5)}" text-anchor="middle">${texte(lettre)}</text>`;
  }).join('');

  // Les étiquettes des côtés, au milieu de chacun, poussées PERPENDICULAIREMENT au
  // côté, vers l'extérieur (vu aux captures : poussées depuis le centre, « 9 cm »
  // touchait le côté vertical). Le texte s'aligne du côté où il part : à gauche
  // d'un côté vertical, il finit contre lui (text-anchor « end »).
  const cotes = [[droit, autres[0]], [droit, autres[1]], [autres[0], autres[1]]];
  const textes = cotes.map(([p, q]) => {
    const valeur = etiquettes[`${p}${q}`] ?? etiquettes[`${q}${p}`];
    if (valeur === undefined) return '';
    const [px1, py1] = points[p];
    const [qx, qy] = points[q];
    const milieu = [(px1 + qx) / 2, (py1 + qy) / 2];
    let [nx, ny] = [-(qy - py1), qx - px1]; // une perpendiculaire au côté
    const n = Math.hypot(nx, ny) || 1;
    [nx, ny] = [nx / n, ny / n];
    // Elle doit pointer à l'opposé du centre du triangle.
    if (nx * (milieu[0] - centre[0]) + ny * (milieu[1] - centre[1]) < 0) [nx, ny] = [-nx, -ny];
    const x = milieu[0] + nx * 10;
    const y = milieu[1] + ny * 10 + (ny > 0.5 ? 12 : ny < -0.5 ? -2 : 5); // sous un côté horizontal, on descend d'une ligne
    const ancre = nx > 0.5 ? 'start' : nx < -0.5 ? 'end' : 'middle';
    const classe = valeur === '?' ? 'longueur inconnue' : 'longueur';
    return `<text class="${classe}" x="${px(x)}" y="${px(y)}" text-anchor="${ancre}">${texte(valeur)}</text>`;
  }).join('');

  const contour = [points[droit], points[autres[0]], points[autres[1]]].map(([x, y]) => `${px(x)},${px(y)}`).join(' ');
  const description = `Triangle ${droit}${autres[0]}${autres[1]} rectangle en ${droit}.`;
  // Le cadre commence juste au-dessus du sommet le plus haut (vu aux captures : un
  // triangle aplati laissait un grand vide au-dessus de lui).
  const haut = Math.max(0, Math.min(...Object.values(points).map(([, y]) => y)) - 34);
  return `<svg class="figure" viewBox="0 ${px(haut)} ${LARGEUR} ${px(HAUTEUR - haut)}" role="img" aria-label="${texte(description)}">`
    + `<polygon class="cote" points="${contour}" />`
    + `<path class="angle-droit" d="${carre}" />`
    + lettres + textes
    + '</svg>';
}
