/*
  ÎLE « RÈGLE ET COMPAS » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DE LA SECONDE
  ============================================================================
  Six étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    compas1 « La fleur à six pétales »  : reporter une longueur au compas ;
    compas2 « Le milieu sans mesurer »  : tracer la médiatrice d'un segment ;
    compas3 « Le pliage »               : reconnaître un axe de symétrie ;
    compas4 « Le coin partagé »         : couper un angle en deux angles égaux ;
    compas5 « Les trois coins déchirés » : trouver la somme des angles d'un triangle ;
    compas6 « Trois baguettes »         : savoir si trois longueurs font un triangle.

  Trois étapes du collège (14 décembre 2026), pour le parcours de 4e, en dessins et en quadrillages :
    compas7 « Demi-tour »               : le symétrique d'un point par rapport à un centre ;
    compas8 « Glisser, tourner »        : la translation et la rotation ;
    compas9 « Le sol sans trou »        : le pavage, et le pentagone régulier qui n'y arrive pas.

  Une étape du collège (14 décembre 2026), qui manquait au parcours de maths de seconde :
    compas10 « Le cercle voit tout »    : le triangle rectangle et son cercle, la médiane.
  Et la suivante, le même jour, hors des parcours (elle complète le collège), en dessins :
    compas11 « La photocopieuse »       : agrandir, réduire, les triangles semblables.
  Sa scène est un dessin ; ses gestes se jouent dans l'atelier du repère (le mode « cercle »).

  Et une étape de la seconde (9 décembre 2026), jouée dans l'ATELIER DU REPÈRE (un quadrillage,
  un sol et un poteau, src/ateliers/mondes/repere.js) :
    compas12 « L'ombre au pied du mur » : le projeté orthogonal, le point le plus proche.

  Et une étape du collège ajoutée au bout de l'île (14 décembre 2026), pour la 4e :
    compas13 « Le triangle au téléphone » : les cas d'égalité des triangles.

  Le fil de l'île : on construit d'abord, sans lire un seul nombre sur la règle, et on
  regarde ensuite ce que le dessin a d'exact. Les arcs de compas sont de la couleur de
  l'île, ce qu'on vient de trouver est en rouge.

  Les dessins sont calculés par les petites fonctions du début (un point à telle distance
  dans telle direction, un arc, un secteur) : aucune coordonnée n'est posée à l'œil.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departSurLeSol } from "../../../ateliers/mondes/repere.js";

// L'ATELIER DU REPÈRE (la seconde) : le sol, le poteau, et le point M qu'on promène sur le sol.
// Et depuis le 14 décembre 2026, pour compas10 (le collège), le cercle de diamètre [AB] et le
// point M qu'on promène dessus, ou sur la droite y = 3.
// « depart » : la valeur où le curseur part ; departSurLeSol (dans repere.js) la place dans la vue.
function auSol(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departSurLeSol(donnee, depart);
  const nom = { projete: "le point M", cercle: "le point M" }[donnee.mode];
  const figure = { type: "atelier", monde: "repere", vue: [320, 280], repere: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LE_TERRAIN = { cle: "terrain", nom: "Le sol" };
const LA_PROMENADE = { cle: "promenade", nom: "La promenade" };

// ---------------------------------------------------------------------------------------
// De quoi dessiner
// ---------------------------------------------------------------------------------------

// Une coordonnée, arrondie au dixième.
const dixieme = (n) => Math.round(n * 10) / 10;
const sin = (angle) => Math.sin((angle * Math.PI) / 180);
const cos = (angle) => Math.cos((angle * Math.PI) / 180);

// Le point à « distance » du point [x, y], dans la direction « angle » (en degrés : 0 vers
// la droite, 90 vers le haut, comme sur un rapporteur).
function vers([x, y], distance, angle) {
  return [dixieme(x + distance * cos(angle)), dixieme(y - distance * sin(angle))];
}

// Un trait droit entre deux points.
function trait([x1, y1], [x2, y2], classe = "t") {
  return `<line class="${classe}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

// Un arc de cercle de centre « centre », de l'angle « de » à l'angle « a » (a > de).
function arc(centre, rayon, de, a, classe = "t t-accent") {
  const [x1, y1] = vers(centre, rayon, de);
  const [x2, y2] = vers(centre, rayon, a);
  return `<path class="${classe}" d="M${x1} ${y1}A${rayon} ${rayon} 0 ${a - de > 180 ? 1 : 0} 0 ${x2} ${y2}"/>`;
}

// Une part de disque, pleine : le coin d'un triangle.
function secteur(centre, rayon, de, a, classe) {
  const [x1, y1] = vers(centre, rayon, de);
  const [x2, y2] = vers(centre, rayon, a);
  return `<path class="${classe}" d="M${centre[0]} ${centre[1]}L${x1} ${y1}A${rayon} ${rayon} 0 ${a - de > 180 ? 1 : 0} 0 ${x2} ${y2}Z"/>`;
}

// Un gros point.
function point([x, y], classe = "e", rayon = 4) {
  return `<circle class="${classe}" cx="${x}" cy="${y}" r="${rayon}"/>`;
}

// Un mot posé en [x, y]. « ancre » : "start", "middle" ou "end".
function mot([x, y], texte, classe = "", ancre = "middle") {
  return `<text${classe ? ` class="${classe}"` : ""} x="${x}" y="${y}" text-anchor="${ancre}">${texte}</text>`;
}

// ---- Étape 1 : le cercle et ses six marques ---------------------------------------------
const CENTRE = [150, 96];
const RAYON = 62;
// La marque de rang k sur le cercle : 0 est le départ, 6 retombe dessus.
const marque = (k) => vers(CENTRE, RAYON, 60 * k);

function cercle(contenu, alt) {
  return {
    type: "dessin",
    vue: [300, 190],
    alt,
    svg: `<circle class="t" cx="${CENTRE[0]}" cy="${CENTRE[1]}" r="${RAYON}"/>` + contenu + point(CENTRE, "e", 3),
  };
}

// La figure à six côtés qui relie les six marques.
const SIX_COTES = `<polygon class="t t-rouge" points="${[0, 1, 2, 3, 4, 5].map((k) => marque(k).join(",")).join(" ")}"/>`;
const SIX_POINTS = [0, 1, 2, 3, 4, 5].map((k) => point(marque(k), "rouge")).join("");

// ---- Étape 2 : le segment et ses deux arcs ----------------------------------------------
// Le segment [AB] va de « a » à « b », à la hauteur 100. Les arcs ont pour rayons « ra »
// (depuis A) et « rb » (depuis B). Rend les deux croisements, celui du haut d'abord.
function croisements(a, b, ra, rb) {
  const x = (ra * ra - rb * rb + (b - a) * (b - a)) / (2 * (b - a));
  const y = Math.sqrt(ra * ra - x * x);
  return [[dixieme(a + x), dixieme(100 - y)], [dixieme(a + x), dixieme(100 + y)]];
}

// « etapes » : 1, l'arc depuis A ; 2, les deux arcs et leurs croisements ; 3, la droite.
function segment(etapes, alt) {
  const A = [70, 100];
  const B = [230, 100];
  const [haut, bas] = croisements(70, 230, 110, 110);
  let svg = trait(A, B, "t epais") + point(A) + point(B) + mot([54, 105], "A", "gras", "end") + mot([246, 105], "B", "gras", "start");
  if (etapes >= 1) svg += arc(A, 110, -51, 51);
  if (etapes >= 2) svg += arc(B, 110, 129, 231) + point(haut, "rouge") + point(bas, "rouge");
  if (etapes >= 3) {
    svg += trait([150, 14], [150, 186], "t t-rouge") + `<path class="t fin" d="M150 90H160V100"/>`
      + point([150, 100], "rouge") + mot([137, 119], "M", "gras rouge");
  }
  return { type: "dessin", vue: [300, 200], alt, svg };
}

// ---- Étape 3 : la feuille sur ses carreaux ----------------------------------------------
// La feuille est un rectangle de 6 carreaux sur 4, posé sur un quadrillage de 8 sur 6.
const FEUILLE = [[1, 0], [7, 0], [7, 4], [1, 4]];
function feuille(reste, alt) {
  return { type: "grille", de: [0, 0], colonnes: 8, lignes: 6, quadrillage: true, alt, ...reste };
}

// ---- Étape 4 : l'angle et ses trois coups de compas -------------------------------------
// « etapes » : 1, l'arc depuis la pointe ; 2, les deux arcs qui se croisent ; 3, le trait.
function angle(etapes, alt) {
  const S = [40, 160];            // la pointe
  const ouverture = 50;
  const P = vers(S, 90, 0);       // la marque du côté du bas
  const Q = vers(S, 90, ouverture);
  // Le croisement des deux arcs de rayon 70 : il est sur le trait du milieu, à la distance t.
  const demi = ouverture / 2;
  const t = 90 * cos(demi) + Math.sqrt(70 * 70 - 90 * 90 * sin(demi) * sin(demi));
  const R = vers(S, t, demi);
  let svg = trait(S, [280, 160], "t epais") + trait(S, vers(S, 175, ouverture), "t epais") + point(S);
  if (etapes >= 1) svg += arc(S, 90, -8, ouverture + 8) + point(P, "rouge") + point(Q, "rouge");
  if (etapes >= 2) svg += arc(P, 70, 38, 78) + arc(Q, 70, -28, 12);
  if (etapes >= 3) svg += trait(S, vers(S, 215, demi), "t t-rouge") + point(R, "rouge");
  return { type: "dessin", vue: [300, 180], alt, svg };
}

// ---- Étape 5 : le triangle et ses trois coins -------------------------------------------
// Un triangle posé sur sa base, de « ax » à « bx », à la hauteur « y ». « angleA » et
// « angleB » sont ses deux angles du bas. Rend le dessin (sans cadre) : les trois coins
// coloriés, et un mot sur chacun si « noms » en donne ([coin A, coin B, coin du haut]).
function triangle(angleA, angleB, { ax = 50, bx = 250, y = 150, rayon = 30, noms = null } = {}) {
  const A = [ax, y];
  const B = [bx, y];
  const angleC = 180 - angleA - angleB;
  const C = vers(A, ((bx - ax) * sin(angleB)) / sin(angleC), angleA);
  let svg = `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`
    + secteur(A, rayon, 0, angleA, "rouge") + secteur(B, rayon, 180 - angleB, 180, "bleu") + secteur(C, rayon, 180 + angleA, 360 - angleB, "vert");
  if (noms) {
    const [xa, ya] = vers(A, rayon + 20, angleA / 2);
    const [xb, yb] = vers(B, rayon + 20, 180 - angleB / 2);
    const [xc, yc] = vers(C, rayon + 16, 180 + angleA + angleC / 2);
    svg += mot([xa, ya + 5], noms[0], "gras") + mot([xb, yb + 5], noms[1], "gras") + mot([xc, yc + 5], noms[2], "gras");
  }
  return svg;
}

// Les trois coins rassemblés, pointe contre pointe, autour du point « centre ».
function eventail(angleA, angleB, centre, rayon) {
  const [x, y] = centre;
  return trait([x - rayon - 24, y], [x + rayon + 24, y], "d")
    + secteur(centre, rayon, 0, angleA, "rouge") + secteur(centre, rayon, angleA, angleA + angleB, "bleu") + secteur(centre, rayon, angleA + angleB, 180, "vert");
}

// ---- Étape 6 : les baguettes --------------------------------------------------------------
// Un centimètre de baguette fait 22 points sur le dessin.
const CM = 22;
const COULEURS = ["t t-rouge epais", "t t-bleu epais", "t epais"];

// Trois baguettes rangées l'une sous l'autre, de la plus courte à la plus longue.
function baguettes(longueurs, alt) {
  const svg = longueurs.map((longueur, rang) => {
    const y = 24 + rang * 30;
    return trait([40, y], [40 + longueur * CM, y], COULEURS[rang]) + mot([52 + longueur * CM, y + 5], longueur + " cm", "gras", "start");
  }).join("");
  return { type: "dessin", vue: [300, 108], alt, svg };
}

// ---- Étapes 7, 8 et 9 (14 décembre 2026, pour la 4e) : le demi-tour, glisser et tourner, le pavage ----

// Un cœur de carte à jouer, la pointe en bas, centré sur [x, y], de demi-largeur « s ».
function coeur([x, y], s, classe = "rouge") {
  return `<path class="${classe}" d="M${x} ${dixieme(y + s)}L${x - s} ${y}A${s / 2} ${s / 2} 0 0 1 ${x} ${y}A${s / 2} ${s / 2} 0 0 1 ${x + s} ${y}Z"/>`;
}

// Le roi de cœur, debout sur la table : la carte, son coin du haut (un R et un cœur) et sa
// couronne ; la moitié du bas est la même, tournée d'un demi-tour autour du centre de la carte.
const CENTRE_DE_LA_CARTE = [70, 100];
function roiDeCoeur() {
  const [cx, cy] = CENTRE_DE_LA_CARTE;
  const moitie = mot([34, 46], "R", "gras rouge") + coeur([34, 58], 6)
    + `<polygon class="p" points="54,90 54,70 62,78 70,64 78,78 86,70 86,90"/>`;
  return `<rect class="c" x="22" y="28" width="96" height="144" rx="8"/>` + moitie
    + `<g transform="rotate(180 ${cx} ${cy})">${moitie}</g>` + trait([30, 118], [110, 82], "t fin");
}

// Une lettre écrite en grand, centrée sur [x, y] ; « retournee » : après un demi-tour autour de son centre.
// Le jeu fixe la taille des textes (13 points) : on agrandit la lettre par une mise à l'échelle.
function lettre([x, y], texte, retournee = false, classe = "gras") {
  return `<g transform="translate(${x} ${y})${retournee ? " rotate(180)" : ""} scale(2.6)"><text class="${classe}" x="0" y="4.6" text-anchor="middle">${texte}</text></g>`;
}

// Le petit fanion de la frise : un mât de 4 carreaux et sa flamme, le pied en [x, y]. Rend les
// formes d'une grille : la flamme (un polygone) et le mât (un segment).
function fanion([x, y], classe = "p") {
  return { flamme: { points: [[x, y + 4], [x + 2, y + 3], [x, y + 2]], classe }, mat: { de: [x, y], a: [x, y + 4], classe: "t-accent" } };
}
// Le point [x, y] tourné d'un quart de tour, dans le sens des aiguilles d'une montre, autour de [ox, oy].
const quartDeTour = ([x, y], [ox, oy]) => [ox + (y - oy), oy - (x - ox)];
// Le fanion tourné « quarts » fois d'un quart de tour autour de [ox, oy].
function fanionTourne(pied, centre, quarts, classe = "p") {
  const { flamme, mat } = fanion(pied, classe);
  const tourner = (p) => { let q = p; for (let k = 0; k < quarts; k += 1) q = quartDeTour(q, centre); return q; };
  return { flamme: { points: flamme.points.map(tourner), classe }, mat: { de: tourner(mat.de), a: tourner(mat.a), classe: "t-accent" } };
}
// Une grille de 12 carreaux sur 8, avec des fanions, d'autres segments et des points.
function cour(fanions, { segments = [], points = [], alt }) {
  return {
    type: "grille", de: [0, 0], colonnes: 12, lignes: 8, quadrillage: true,
    polygones: fanions.map((f) => f.flamme), segments: [...fanions.map((f) => f.mat), ...segments], points, alt,
  };
}
const O_DU_MANEGE = [6, 3];
const LE_FANION = fanion([2, 2]);

// Des carreaux réguliers à « cotes » côtés, de côté « s », posés autour du point P : le premier a
// un côté vers la droite, les suivants tournent chacun d'un coin. On suit le bord du carreau en
// tournant à gauche de 360 ÷ cotes degrés à chaque coin.
function carreauxAutour(P, cotes, nombre, s, classes) {
  const coin = 180 - 360 / cotes;
  let svg = "";
  for (let j = 0; j < nombre; j += 1) {
    const sommets = [P];
    let direction = j * coin;
    for (let i = 0; i < cotes - 1; i += 1) {
      sommets.push(vers(sommets[sommets.length - 1], s, direction));
      direction += 360 / cotes;
    }
    svg += `<polygon class="${classes[j % classes.length]}" points="${sommets.map((p) => p.join(",")).join(" ")}"/>`;
  }
  return svg;
}

// Un carrelage de triangles quelconques : le triangle ABC (A en bas à gauche, B à « b » à sa
// droite, C en [cx, cy] de A), et son demi-tour autour du milieu de [BC], qui font un
// parallélogramme ; les parallélogrammes glissent ensuite le long de AB et de AC.
function carrelage([ax, ay], b, [cx, cy], rangees, colonnes, plus = "") {
  let svg = "";
  for (let j = 0; j < rangees; j += 1) {
    for (let i = 0; i < colonnes; i += 1) {
      const A = [dixieme(ax + i * b + j * cx), dixieme(ay - j * cy)];
      const B = [dixieme(A[0] + b), A[1]];
      const C = [dixieme(A[0] + cx), dixieme(A[1] - cy)];
      const D = [dixieme(B[0] + cx), dixieme(B[1] - cy)];
      svg += `<polygon class="${i === 0 && j === 0 ? "p" : "q"}" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`;
      svg += `<polygon class="${i === 0 && j === 0 ? "rouge" : "c"}" points="${B.join(",")} ${D.join(",")} ${C.join(",")}"/>`;
    }
  }
  return svg + plus;
}

// La maison du piège : un carré surmonté d'un toit en triangle, le coin du bas à gauche en [x, y].
function maison([x, y], cote, toit, classe = "p") {
  return `<polygon class="${classe}" points="${x},${y} ${x + cote},${y} ${x + cote},${y - cote} ${x + cote / 2},${y - cote - toit} ${x},${y - cote}"/>`;
}

// ---- Étape 10 : le cercle et ses promeneurs -----------------------------------------------
// Un cercle de centre O_DU_CERCLE. Une place sur le cercle se dit par un angle, en degrés comme
// sur un rapporteur : 0 à droite, 90 en haut, 180 à gauche.
const O_DU_CERCLE = [150, 100];
const R_DU_CERCLE = 74;
const surLeCercle = (place) => vers(O_DU_CERCLE, R_DU_CERCLE, place);

// La direction où l'on voit le point p depuis le point q, en degrés comme sur un rapporteur
// (de 0 à 360 ; le haut du dessin a des y plus petits, d'où le « q[1] − p[1] »).
function direction(q, p) {
  return ((Math.atan2(q[1] - p[1], p[0] - q[0]) * 180) / Math.PI + 360) % 360;
}

// L'angle sous lequel on voit A et B depuis le point P : un petit arc rouge entre les deux
// directions, du côté où il fait moins de 180° (l'angle du triangle), et « texte » au milieu.
function angleVu(P, A, B, texte) {
  const versA = direction(P, A);
  const versB = direction(P, B);
  const ecart = (versB - versA + 360) % 360;
  const de = ecart < 180 ? versA : versB;
  const a = de + (ecart < 180 ? ecart : 360 - ecart);
  const [x, y] = vers(P, 28, (de + a) / 2);
  return arc(P, 14, de, a, "t t-rouge") + mot([x, dixieme(y + 5)], texte, "gras rouge");
}

// Le cercle, de la couleur de l'île, et la corde [AB] entre les places « a » et « b » (180 et
// 0 : le diamètre). Chaque promeneur { place, nom } est relié à A et à B, son angle marqué
// d'un « ? ». « centre » : marquer le centre O. Les noms sont posés hors du cercle.
function promenade({ a = 180, b = 0, promeneurs = [], centre = false }, alt) {
  const A = surLeCercle(a);
  const B = surLeCercle(b);
  const nom = (place, texte) => { const [x, y] = vers(O_DU_CERCLE, R_DU_CERCLE + 14, place); return mot([x, dixieme(y + 5)], texte, "gras"); };
  let svg = `<circle class="t t-accent" cx="${O_DU_CERCLE[0]}" cy="${O_DU_CERCLE[1]}" r="${R_DU_CERCLE}"/>`;
  for (const { place } of promeneurs) svg += trait(A, surLeCercle(place)) + trait(surLeCercle(place), B);
  svg += trait(A, B, "t epais");
  for (const { place, nom: texte } of promeneurs) svg += angleVu(surLeCercle(place), A, B, "?") + point(surLeCercle(place)) + nom(place, texte);
  svg += point(A) + point(B) + nom(a, "A") + nom(b, "B");
  if (centre) svg += point(O_DU_CERCLE, "e", 3) + mot([O_DU_CERCLE[0], O_DU_CERCLE[1] - 8], "O", "gras");
  return { type: "dessin", vue: [300, 200], alt, svg };
}

// ---- Étape 13 (14 décembre 2026) : le triangle dicté au téléphone ---------------------------
// Le triangle de la scène a pour côtés AB = 6 cm, AC = 5 cm et BC = 4 cm. Ses angles en A et
// en B se calculent par la loi des cosinus, pour que le dessin soit exact :
// cos A = (36 + 25 − 16) ÷ 60 = 0,75, A ≈ 41,4° ; cos B = (36 + 16 − 25) ÷ 48 = 0,5625, B ≈ 55,8°.
const EN_A = (Math.acos(45 / 60) * 180) / Math.PI;
const EN_B = (Math.acos(27 / 48) * 180) / Math.PI;

// Un mot centré sur le point [x, y] (le bas des lettres un peu plus bas que le point).
const motSur = ([x, y], texte, classe) => mot([x, dixieme(y + 4)], texte, classe);

// La scène : ton triangle ABC à gauche, le téléphone de ton ami à droite, qui attend.
function auTelephone(alt) {
  const A = [30, 150];
  const B = vers(A, 6 * CM, 0);
  const C = vers(A, 5 * CM, EN_A);
  const svg = `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`
    + point(A) + point(B) + point(C)
    + mot([A[0], A[1] + 20], "A", "gras") + mot([B[0], B[1] + 20], "B", "gras") + mot([C[0], C[1] - 10], "C", "gras")
    + `<path class="t" d="M190 80q8 12 0 24M180 72q14 20 0 40"/>`
    + `<rect class="e" x="216" y="30" width="72" height="128" rx="12"/><rect class="c" x="224" y="44" width="56" height="96" rx="4"/>`
    + `<g transform="translate(252 104) scale(2.6)"><text class="gras rouge" x="0" y="0" text-anchor="middle">?</text></g>`;
  return { type: "dessin", vue: [320, 180], alt, svg };
}

// Les trois côtés dictés : [AB] de 6 cm, un arc de 5 cm autour de A, un arc de 4 cm autour de
// B. Les arcs se croisent deux fois, de part et d'autre de [AB] : le même triangle, retourné.
function troisCotes(alt) {
  const A = [94, 100];
  const B = [94 + 6 * CM, 100];
  const [haut, bas] = croisements(A[0], B[0], 5 * CM, 4 * CM);
  const svg = `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${haut.join(",")}"/>`
    + `<polygon class="d" points="${A.join(",")} ${B.join(",")} ${bas.join(",")}"/>`
    + arc(A, 5 * CM, EN_A - 14, EN_A + 14) + arc(A, 5 * CM, -EN_A - 14, -EN_A + 14)
    + arc(B, 4 * CM, 180 - EN_B - 16, 180 - EN_B + 16) + arc(B, 4 * CM, 180 + EN_B - 16, 180 + EN_B + 16)
    + point(A) + point(B) + point(haut, "rouge") + point(bas, "rouge")
    + mot([A[0] - 10, A[1] + 5], "A", "gras", "end") + mot([B[0] + 10, B[1] + 5], "B", "gras", "start")
    + mot([160, 94], "6 cm", "petit") + mot([134, 58], "5 cm", "petit", "end") + mot([206, 58], "4 cm", "petit", "start");
  return { type: "dessin", vue: [320, 200], alt, svg };
}

// Les deux autres dictées, côte à côte, à 20 points le centimètre. À gauche, [AB] de 6 cm et
// les angles de 50° et 60° à ses bouts : les deux demi-droites ne se croisent qu'en un point.
// À droite, deux côtés de 5 cm et 4 cm, et l'angle de 70° entre eux : on ferme le triangle.
function deuxDictees(alt) {
  const U = 20;
  const A = [24, 150];
  const B = vers(A, 6 * U, 0);
  const C = vers(A, (6 * U * sin(60)) / sin(70), 50);
  const D = [184, 150];
  const E = vers(D, 5 * U, 0);
  const F = vers(D, 4 * U, 70);
  const svg = trait(A, vers(A, 140, 50), "d") + trait(B, vers(B, 128, 120), "d")
    + `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`
    + secteur(A, 18, 0, 50, "rouge") + secteur(B, 18, 120, 180, "bleu") + point(C, "rouge")
    + motSur(vers(A, 36, 25), "50°", "petit") + motSur(vers(B, 36, 150), "60°", "petit") + mot([A[0] + 3 * U, 168], "6 cm", "petit")
    + `<polygon class="c" points="${D.join(",")} ${E.join(",")} ${F.join(",")}"/>`
    + secteur(D, 18, 0, 70, "vert") + trait(E, F, "t t-rouge epais")
    + motSur(vers(D, 36, 35), "70°", "petit") + mot([D[0] + 2.5 * U, 168], "5 cm", "petit") + mot([190, 112], "4 cm", "petit", "end")
    + mot([84, 22], "un côté, deux angles", "petit doux") + mot([234, 22], "deux côtés, l'angle entre eux", "petit doux");
  return { type: "dessin", vue: [320, 180], alt, svg };
}

// Trois angles dictés, 50°, 60° et 70° : deux triangles qui les ont tous les trois, un petit
// et un grand. Même forme, pas même taille.
function troisAngles(alt) {
  const svg = triangle(50, 60, { ax: 24, bx: 104, y: 160, rayon: 14 })
    + triangle(50, 60, { ax: 136, bx: 300, y: 160, rayon: 24, noms: ["50°", "60°", "70°"] })
    + mot([64, 182], "celui-ci ?", "petit doux") + mot([218, 182], "ou celui-là ?", "petit doux");
  return { type: "dessin", vue: [320, 192], alt, svg };
}

// Le piège : [AB] de 6 cm, une demi-droite qui part de A à 30° de [AB], et C quelque part
// dessus, à 4 cm de B.
function dicteePiegee(alt) {
  const A = [36, 150];
  const B = vers(A, 6 * CM, 0);
  const svg = trait(A, vers(A, 250, 30)) + secteur(A, 26, 0, 30, "rouge") + trait(A, B, "t epais")
    + point(A) + point(B)
    + mot([A[0] - 8, A[1] + 5], "A", "gras", "end") + mot([B[0] + 8, B[1] + 5], "B", "gras", "start")
    + motSur(vers(A, 44, 15), "30°", "petit") + mot([A[0] + 3 * CM, 170], "6 cm", "petit")
    + mot([190, 128], "BC = 4 cm", "gras", "start");
  return { type: "dessin", vue: [320, 180], alt, svg };
}

// ---- Étape 11 (collège, 14 décembre 2026) : la photocopieuse ------------------------------
// Le triangle 3-4-5, la base [AB] de 5 cm en bas : 37° en A, 53° en B, l'angle droit en C.
const ANGLE_EN_A = (Math.atan(3 / 4) * 180) / Math.PI;
const ANGLE_EN_B = 90 - ANGLE_EN_A;
// Le triangle posé de ax à bx sur y, ses trois angles écrits dehors (« angles » : en A, en B, en C).
function triangleNomme(ax, bx, y, rayon, angles, base) {
  const C = vers([ax, y], (bx - ax) * cos(ANGLE_EN_A), ANGLE_EN_A);
  return triangle(ANGLE_EN_A, ANGLE_EN_B, { ax, bx, y, rayon })
    + mot([ax + 8, y + 16], angles[0], "petit") + mot([bx - 8, y + 16], angles[1], "petit") + mot([C[0], C[1] - 8], angles[2], "petit")
    + mot([dixieme((ax + bx) / 2), y + 16], base, "petit");
}
// Ton dessin, et sa photocopie à 200 % : deux fois plus grande, mêmes couleurs aux mêmes angles.
function photocopie(angles, alt) {
  const svg = triangleNomme(10, 110, 196, 12, angles, "5 cm") + triangleNomme(116, 316, 196, 22, angles, "10 cm")
    + mot([60, 228], "ton dessin", "petit doux") + mot([216, 228], "la photocopie à 200 %", "petit doux");
  return { type: "dessin", vue: [320, 236], alt, svg };
}
// La configuration de Thalès : le triangle ABC coupé par (MN), parallèle à (BC).
const THALES = (() => {
  const A = [160, 24], B = [40, 184], C = [290, 184], M = [100, 104], N = [225, 104];
  const svg = `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`
    + secteur(A, 20, 233.13, 309.09, "rouge") + secteur(B, 20, 0, 53.13, "bleu") + secteur(M, 20, 0, 53.13, "bleu")
    + secteur(C, 20, 129.09, 180, "vert") + secteur(N, 20, 129.09, 180, "vert") + trait(M, N, "t t-rouge epais")
    + mot([160, 14], "A", "gras") + mot([28, 196], "B", "gras") + mot([302, 196], "C", "gras") + mot([86, 104], "M", "gras") + mot([240, 104], "N", "gras")
    + mot([165, 206], "(MN) parallèle à (BC)", "petit doux");
  return { type: "dessin", vue: [320, 214], alt: "Un grand triangle ABC, coupé par [MN] en rouge, parallèle à [BC], M sur [AB], N sur [AC]. L'angle en A, en rouge, est commun ; les angles en M et en B sont bleus, ceux en N et en C verts.", svg };
})();

// ---- Étapes 14 à 16 (la nuit du 14 décembre 2026) : le parallélogramme, les angles des
// parallèles, les hauteurs. Trois notions de 5e que la carte n'avait pas.
const poly = (points, classe) => `<polygon class="${classe}" points="${points.map((p) => p.join(",")).join(" ")}"/>`;

// Étape 14. Deux baguettes croisées en leur milieu O : la bleue couchée, la rouge tournée de
// « angle » degrés. Leurs quatre bouts, A, B, C, D, et l'élastique qui les entoure.
const O14 = [150, 95];
function baguettesCroisees(angle, { noms = false, demiTour = false } = {}) {
  const [A, B, C, D] = [vers(O14, 110, 180), vers(O14, 62, 180 + angle), vers(O14, 110, 0), vers(O14, 62, angle)];
  let svg = poly([A, B, C, D], "c");
  if (demiTour) svg += poly([A, B, O14], "rouge") + poly([C, D, O14], "bleu") + arc(O14, 30, 20, 200, "t t-accent epais");
  svg += trait(A, C, "t t-bleu epais") + trait(B, D, "t t-rouge epais") + point(O14);
  if (noms) {
    const [xb, yb] = vers(O14, 80, 180 + angle), [xd, yd] = vers(O14, 80, angle);
    svg += mot([A[0] - 12, A[1] + 6], "A", "gras") + mot([xb, yb + 6], "B", "gras") + mot([C[0] + 12, C[1] + 6], "C", "gras") + mot([xd, yd + 6], "D", "gras") + mot([O14[0] + 4, O14[1] + 24], "O", "gras");
  }
  return svg;
}
const CROISEMENTS = [[25, "croisées à 25°"], [55, "à 55°"], [90, "à 90° : un losange"], [125, "à 125°"], [155, "à 155°"]];

// Étape 15. Deux parallèles, y = 50 et y = 140, et une sécante qui monte à 65° : P1 en haut, P2 en bas.
const HAUT = 50, BAS = 140, PENTE = 65;
const P1 = [172, HAUT];
const P2 = vers(P1, (BAS - HAUT) / sin(PENTE), PENTE + 180);
function parallelesEtSecante() {
  return trait([14, HAUT], [286, HAUT], "t epais") + trait([14, BAS], [286, BAS], "t epais") + trait(vers(P1, 40, PENTE), vers(P2, 40, PENTE + 180), "t epais");
}
// Le carrefour qui glisse le long de la rue : k de 0 (en haut) à 4 (en bas).
function imageDuGlissement(k) {
  const Q = [dixieme(P1[0] + ((P2[0] - P1[0]) * k) / 4), dixieme(P1[1] + ((P2[1] - P1[1]) * k) / 4)];
  return parallelesEtSecante() + secteur(P1, 26, 0, PENTE, "c") + trait([14, Q[1]], [286, Q[1]], "t t-rouge") + secteur(Q, 26, 0, PENTE, "rouge") + mot([Q[0] + 44, Q[1] - 6], "65°", "gras rouge");
}

// Étape 16. Un triangle aux trois angles aigus, et le pied de la hauteur issue de P sur (QR).
function pied([px, py], [qx, qy], [rx, ry]) {
  const ux = rx - qx, uy = ry - qy, k = ((px - qx) * ux + (py - qy) * uy) / (ux * ux + uy * uy);
  return [dixieme(qx + k * ux), dixieme(qy + k * uy)];
}
const TA = [40, 160], TB = [260, 160], TC = [190, 32];
const PIED_A = pied(TA, TB, TC), PIED_B = pied(TB, TA, TC), PIED_C = pied(TC, TA, TB);
// L'orthocentre : sur la hauteur issue de C, verticale, là où elle croise celle issue de A.
const ORTHOCENTRE = [TC[0], dixieme(TA[1] + ((TC[0] - TA[0]) / (PIED_A[0] - TA[0])) * (PIED_A[1] - TA[1]))];
function hauteur(P, H) {
  return trait(P, H, "t t-rouge epais");
}
function nomsDuTriangle() {
  return mot([TA[0] - 12, TA[1] + 6], "A", "gras") + mot([TB[0] + 12, TB[1] + 6], "B", "gras") + mot([TC[0] + 4, TC[1] - 10], "C", "gras");
}
function imageDesHauteurs(n) {
  let svg = poly([TA, TB, TC], "c") + nomsDuTriangle() + hauteur(TC, PIED_C) + `<path class="t" d="M${PIED_C[0] - 10} ${PIED_C[1]}V${PIED_C[1] - 10}H${PIED_C[0]}"/>`;
  if (n >= 2) svg += hauteur(TA, PIED_A);
  if (n >= 3) svg += hauteur(TB, PIED_B) + point(ORTHOCENTRE, "e", 6) + mot([ORTHOCENTRE[0] + 16, ORTHOCENTRE[1] + 18], "H", "gras");
  return svg;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  compas1: {
    accroche: [
      "Pour dessiner une fleur au compas, on trace d'abord un cercle.",
      "Puis, sans changer l'écartement, on pique la pointe sur le cercle et on fait une marque un peu plus loin, sur le cercle.",
      "On pique sur cette marque, on en fait une autre, et ainsi de suite, tout autour.",
      "Combien de marques faudra-t-il pour revenir au point de départ ?",
    ],
    figure: cercle(
      trait(CENTRE, marque(0), "t t-rouge") + arc(marque(0), RAYON, 106, 134) + point(marque(0), "rouge")
        + mot([222, 101], "départ", "gras", "start") + mot([168, 113], "l'écartement", "petit rouge"),
      "Un cercle et son centre. Un trait rouge va du centre au point de départ, sur le cercle. Un petit arc fait une première marque sur le cercle.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Ça dépend de la taille du cercle" },
        { id: "b", texte: "Six, et la sixième retombe pile sur le départ" },
        { id: "c", texte: "À peu près six, mais jamais pile" },
      ],
      bonne: "b",
      relectures: {
        a: "Un grand cercle est plus long à parcourir, c'est vrai. Mais pour le tracer, on a ouvert le compas plus grand : les pas grandissent avec le cercle. Il en faut toujours six.",
        b: "Gagné. L'écartement du compas tient exactement six fois sur le cercle, quelle que soit sa taille.",
        c: "Sur le papier, un petit écart peut venir du compas qui a bougé. Mais avec un écartement bien gardé, la sixième marque tombe pile sur le départ.",
      },
    },
    gestes: [
      {
        bouton: "Faire la première marque",
        figure: cercle(
          trait(CENTRE, marque(0), "t t-rouge") + trait(CENTRE, marque(1), "d") + trait(marque(0), marque(1), "t t-rouge epais")
            + point(marque(0), "rouge") + point(marque(1), "rouge")
            + mot([222, 101], "départ", "gras", "start") + mot([181, 113], "un rayon", "petit rouge") + mot([207, 64], "un rayon", "petit rouge", "start"),
          "Le cercle, avec le départ et la première marque. Le trait qui les relie est aussi long que le trait qui va du centre au départ.",
        ),
        texte: "L'écartement du compas, c'est la distance du centre au cercle : le rayon. En ligne droite, du départ à la première marque, il y a donc exactement un rayon.",
      },
      {
        bouton: "Faire tout le tour",
        figure: cercle(
          SIX_COTES + SIX_POINTS
            + [1, 2, 3, 4, 5].map((k) => { const [x, y] = vers(CENTRE, RAYON + 15, 60 * k); return mot([x, y + 4.5], String(k), "gras"); }).join("")
            + mot([223, 96], "6", "gras", "start") + mot([223, 112], "départ", "petit doux", "start"),
          "Le cercle porte six marques à égale distance, numérotées de 1 à 6. La sixième est sur le départ. Les marques voisines sont reliées par six traits rouges.",
        ),
        texte: "Une marque, deux, trois… À la sixième, on retombe pile sur le départ. Le rayon se reporte exactement six fois sur le cercle. Avec un cercle plus grand, le rayon est plus grand lui aussi : c'est encore six.",
      },
      {
        bouton: "Tracer les pétales",
        figure: cercle(
          [0, 1, 2, 3, 4, 5].map((k) => arc(marque(k), RAYON, 60 * k + 120, 60 * k + 240, "t t-rouge")).join("") + SIX_POINTS,
          "Dans le cercle, six arcs rouges partent des six marques et passent tous par le centre. Ils dessinent une fleur à six pétales.",
        ),
        texte: "Depuis chaque marque, toujours avec le même écartement, on trace un arc d'un bord à l'autre du cercle. Il passe par le centre. Six marques, six arcs : la fleur a six pétales.",
      },
    ],
    aRefaire: "Trace un cercle au compas. Sans changer l'écartement, fais les six marques, puis trace les six arcs qui passent par le centre. Attention à la pointe du compas : elle pique.",
    defis: [
      {
        type: "choix",
        consigne: "Un compas est ouvert à 4 cm. On trace un cercle, puis on fait les marques tout autour sans changer l'écartement. En ligne droite, quelle distance sépare deux marques voisines ?",
        reponses: [{ id: "a", texte: "4 cm" }, { id: "b", texte: "6 cm" }, { id: "c", texte: "8 cm" }],
        bonne: "a",
        relectures: {
          a: "Oui : chaque marque est faite avec l'écartement du compas, donc à 4 cm de la précédente.",
          b: "6, c'est le nombre de marques. La distance entre deux marques, c'est l'écartement du compas.",
          c: "8 cm, c'est deux fois l'écartement : la largeur du cercle. Entre deux marques voisines, il y a juste l'écartement du compas.",
        },
      },
      {
        type: "nombre",
        consigne: "Le rayon de ce cercle mesure 5 cm. On a fait les six marques, puis on a relié les marques voisines à la règle. Combien mesure le tour complet de la figure rouge ?",
        figure: cercle(
          SIX_COTES + trait(CENTRE, marque(0), "t") + SIX_POINTS + mot([181, 89], "5 cm", "gras"),
          "Un cercle et, dedans, une figure rouge à six côtés égaux dont les six pointes touchent le cercle. Le rayon mesure 5 cm.",
        ),
        attendu: 30,
        unite: "cm",
        reussi: "Oui : six côtés, et chacun mesure un rayon. 6 × 5 = 30 cm.",
        rate: "Combien la figure rouge a-t-elle de côtés ? Et combien mesure chacun, puisqu'il a été reporté au compas ?",
        indices: {
          "5": "5 cm, c'est un seul côté. Le tour complet en compte six.",
          "11": "Tu as ajouté 6 et 5. Il y a six côtés de 5 cm chacun : c'est une multiplication.",
          "10": "10 cm, c'est la largeur du cercle. Le tour de la figure rouge, ce sont ses six côtés mis bout à bout.",
        },
      },
      {
        type: "nombre",
        consigne: "Sur un petit cercle de rayon 2 cm, il faut 6 marques pour revenir au départ. On recommence sur un grand cercle de rayon 20 cm, en ouvrant le compas à 20 cm. Combien de marques faut-il ?",
        attendu: 6,
        unite: "marques",
        reussi: "Oui, six encore. Le cercle est dix fois plus grand, mais chaque pas de compas aussi.",
        rate: "Le cercle a grandi, mais l'écartement du compas aussi. Combien de fois le rayon se reporte-t-il sur son cercle ?",
        indices: {
          "60": "Le cercle est dix fois plus grand, mais le compas est ouvert dix fois plus grand lui aussi. Le nombre de pas ne change pas.",
          "20": "20 cm, c'est la longueur d'un pas. On demande combien de pas font le tour.",
        },
      },
    ],
    mots: [
      { mot: "Le rayon", texte: "La distance du centre au cercle. C'est l'écartement du compas qui a tracé le cercle." },
      { mot: "Reporter une longueur", texte: "Garder l'écartement du compas et le poser ailleurs. On recopie une longueur sans la mesurer. Le rayon se reporte exactement six fois sur son cercle." },
      { mot: "L'hexagone régulier", texte: "La figure à six côtés égaux qu'on obtient en reliant les six marques. Chacun de ses côtés mesure un rayon." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas2: {
    accroche: [
      "Un segment est tracé sur une feuille. Tu veux marquer son milieu, exactement.",
      "Ta règle est si usée qu'on n'y lit plus aucune graduation : elle ne sert plus qu'à tracer des traits droits. Il te reste un compas.",
      "Peux-tu quand même le trouver ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 80],
      alt: "Un segment horizontal, du point A au point B. Un point d'interrogation est posé au-dessus de son milieu.",
      svg: trait([70, 50], [230, 50], "t epais") + point([70, 50]) + point([230, 50])
        + mot([54, 55], "A", "gras", "end") + mot([246, 55], "B", "gras", "start") + mot([150, 36], "?", "gras rouge"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Non : sans graduations, on ne peut rien mesurer" },
        { id: "b", texte: "Oui, mais à peu près seulement, à vue d'œil" },
        { id: "c", texte: "Oui, et pile au milieu, grâce au compas" },
      ],
      bonne: "c",
      relectures: {
        a: "On ne peut rien mesurer, c'est vrai. Mais on n'en a pas besoin : le compas et la règle trouvent le milieu sans aucune mesure.",
        b: "À vue d'œil, on tombe presque toujours un peu à côté. Le compas fait mieux : deux arcs, un trait, et le milieu est exact.",
        c: "Gagné. Deux arcs de compas et un trait de règle suffisent, sans rien mesurer.",
      },
    },
    gestes: [
      {
        bouton: "Tracer un arc depuis A",
        figure: segment(1, "Le segment de A à B. Un grand arc de cercle, centré sur A, passe au-dessus et au-dessous du segment et le coupe au-delà de son milieu."),
        texte: "On pique la pointe en A. On ouvre le compas plus grand que la moitié du segment, à vue d'œil, et on trace un grand arc, au-dessus et au-dessous du segment.",
      },
      {
        bouton: "Tracer le même arc depuis B",
        figure: segment(2, "Deux grands arcs de même rayon, l'un centré sur A, l'autre sur B. Ils se croisent en deux points rouges, l'un au-dessus du segment, l'autre au-dessous."),
        texte: "Sans changer l'écartement, on pique en B et on trace le même arc. Les deux arcs se croisent en deux points : un au-dessus du segment, un au-dessous.",
      },
      {
        bouton: "Relier les deux croisements",
        figure: segment(3, "Une droite rouge passe par les deux croisements des arcs. Elle coupe le segment au point M, à égale distance de A et de B, en faisant un angle droit."),
        texte: "À la règle, on relie les deux croisements. Cette droite coupe le segment au point M, pile en son milieu, et à angle droit. Chacun de ses points est aussi loin de A que de B.",
      },
    ],
    aRefaire: "Trace un segment sans le mesurer, puis trouve son milieu au compas. Vérifie ensuite avec une règle graduée : les deux moitiés ont-elles bien la même longueur ?",
    defis: [
      {
        type: "cocher",
        consigne: "On a tracé deux arcs de même rayon, un depuis chaque bout d'un segment, puis la droite qui passe par leurs deux croisements. Coche tout ce qui est vrai pour cette droite.",
        elements: [
          { id: "a", texte: "Elle passe par le milieu du segment" },
          { id: "b", texte: "Elle passe par un des bouts du segment" },
          { id: "c", texte: "Elle coupe le segment à angle droit" },
          { id: "d", texte: "Elle ne touche pas le segment" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui : elle passe pile par le milieu, et elle coupe le segment à angle droit.",
        rate: "Revois le dernier dessin : où la droite rouge coupe-t-elle le segment, et quel coin fait-elle avec lui ?",
      },
      {
        type: "choix",
        consigne: "Le segment mesure 6 cm. Depuis A, l'arc a un rayon de 5 cm. Mais avant de piquer en B, on a un peu refermé le compas : 4 cm. La droite rouge passe par les deux croisements. Où coupe-t-elle le segment ?",
        figure: (() => {
          const A = [84, 100];
          const B = [216, 100];
          const [haut, bas] = croisements(84, 216, 110, 88);
          return {
            type: "dessin",
            vue: [300, 200],
            alt: "Un segment de A à B, son milieu marqué d'un petit trait. Un grand arc est centré sur A, un arc plus petit sur B. La droite rouge qui passe par leurs croisements est à droite du milieu.",
            svg: trait(A, B, "t epais") + point(A) + point(B) + mot([70, 105], "A", "gras", "end") + mot([230, 105], "B", "gras", "start")
              + arc(A, 110, -50, 50) + arc(B, 88, 105, 255)
              + trait([150, 92], [150, 108], "t") + mot([126, 121], "milieu", "petit doux", "end")
              + trait([haut[0], 14], [haut[0], 186], "t t-rouge") + point(haut, "rouge") + point(bas, "rouge"),
          };
        })(),
        reponses: [
          { id: "a", texte: "Au milieu : deux arcs suffisent toujours" },
          { id: "b", texte: "Plus près de B que de A" },
          { id: "c", texte: "Plus près de A que de B" },
        ],
        bonne: "b",
        relectures: {
          a: "Regarde le petit trait du milieu : la droite rouge passe à côté. Deux arcs ne suffisent pas, il faut deux arcs de même rayon.",
          b: "Oui. L'arc tracé depuis B est plus petit, alors les croisements se rapprochent de B. Pour tomber au milieu, il faut garder le même écartement des deux côtés.",
          c: "C'est l'inverse. L'arc tracé depuis B est le plus petit : les croisements sont tirés vers B, et la droite rouge aussi.",
        },
      },
      {
        type: "nombre",
        consigne: "Un segment mesure 10 cm. Pour tracer les deux arcs, on a ouvert le compas à 7 cm, des deux côtés. À combien de centimètres du point A la droite des croisements coupe-t-elle le segment ?",
        attendu: 5,
        unite: "cm",
        reussi: "Oui : 5 cm, la moitié de 10. L'écartement du compas n'y change rien, tant qu'il est le même des deux côtés.",
        rate: "L'écartement sert seulement à tracer les arcs. En quel point du segment la droite passe-t-elle toujours ?",
        indices: {
          "7": "7 cm, c'est l'écartement du compas : la distance de A à chaque croisement. La droite, elle, coupe le segment en son milieu.",
          "3.5": "Tu as pris la moitié de l'écartement. C'est le segment que la droite partage en deux.",
          "3": "10 − 7 = 3, mais l'écartement n'entre pas dans le calcul. La droite coupe le segment en son milieu.",
        },
      },
    ],
    mots: [
      { mot: "Le milieu", texte: "Le point d'un segment qui est à la même distance de ses deux bouts." },
      { mot: "La médiatrice", texte: "La droite qui coupe un segment en son milieu, à angle droit. Deux arcs de même rayon, un depuis chaque bout : elle passe par leurs deux croisements." },
      { mot: "À égale distance", texte: "Chaque point de la médiatrice est aussi loin d'un bout du segment que de l'autre. C'est pour cela que les deux arcs doivent avoir le même rayon." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas3: {
    accroche: [
      "Une feuille de papier a la forme d'un rectangle, plus long que large.",
      "Tu la plies le long d'une diagonale : le pli va d'un coin au coin opposé.",
      "Les deux moitiés vont-elles se recouvrir exactement ?",
    ],
    figure: feuille(
      { polygones: [{ points: FEUILLE, classe: "q" }], segments: [{ de: [1, 0], a: [7, 4], classe: "t-rouge" }] },
      "Une feuille rectangulaire de 6 carreaux sur 4. Un trait rouge la traverse d'un coin au coin opposé.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Non : des coins vont dépasser" },
        { id: "b", texte: "Oui : la diagonale coupe la feuille en deux moitiés pareilles" },
        { id: "c", texte: "Oui, mais seulement si on plie avec beaucoup de soin" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les deux moitiés ont la même forme, mais le pliage ne les pose pas l'une sur l'autre : un coin dépasse de chaque côté.",
        b: "Les deux moitiés sont bien pareilles : deux triangles de même forme. Mais en pliant, elles ne tombent pas l'une sur l'autre. Deux moitiés pareilles, cela ne suffit pas.",
        c: "Le soin n'y change rien : même avec un pli parfait, des coins dépassent. Ce pli-là ne peut pas marcher.",
      },
    },
    gestes: [
      {
        bouton: "Plier le long de la diagonale",
        figure: feuille(
          {
            polygones: [{ points: [[1, 0], [1, 4], [7, 4]], classe: "q" }, { points: [[1, 0], [7, 4], [3.31, 5.54]], classe: "rouge" }],
            segments: [{ de: [1, 0], a: [7, 0], classe: "d" }, { de: [7, 0], a: [7, 4], classe: "d" }],
          },
          "La feuille pliée le long de sa diagonale. La moitié rabattue, en rouge, dépasse en haut. Un coin de l'autre moitié dépasse à gauche.",
        ),
        texte: "La moitié du bas se rabat par-dessus, en rouge. Elle ne tombe pas sur l'autre moitié : sa pointe dépasse en haut, et un coin de la feuille dépasse à gauche. Les deux moitiés ne se recouvrent pas.",
      },
      {
        bouton: "Plier par le milieu",
        figure: feuille(
          {
            polygones: [{ points: FEUILLE, classe: "q" }],
            segments: [{ de: [4, 0], a: [4, 4], classe: "t-rouge" }, { de: [1, 2], a: [7, 2], classe: "t-bleu" }],
          },
          "La feuille dépliée, avec deux plis : un trait rouge debout, au milieu de la longueur, et un trait bleu couché, au milieu de la largeur.",
        ),
        texte: "On déplie, et on plie autrement : le long du trait rouge, qui passe par le milieu des deux grands côtés. Cette fois, les deux moitiés se recouvrent bord à bord. Le trait bleu marche aussi. Le rectangle a deux plis qui marchent, pas plus.",
      },
      {
        bouton: "Suivre un point",
        figure: feuille(
          {
            polygones: [{ points: FEUILLE, classe: "q" }],
            segments: [{ de: [4, 0], a: [4, 4], classe: "t-rouge" }, { de: [1, 4], a: [7, 4], classe: "d" }, { de: [2, 1], a: [6, 1], classe: "d" }],
            points: [{ x: 1, y: 4, texte: "A", classe: "bleu" }, { x: 7, y: 4, texte: "A'", classe: "bleu" }, { x: 2, y: 1, texte: "B", classe: "vert" }, { x: 6, y: 1, texte: "B'", classe: "vert" }],
          },
          "La feuille et son pli rouge, debout au milieu. Le coin A est à 3 carreaux à gauche du pli, le point A' à 3 carreaux à droite. B est à 2 carreaux à gauche, B' à 2 carreaux à droite.",
        ),
        texte: "Quand on plie le long du trait rouge, le coin A arrive sur A', et le point B sur B'. Compte les carreaux : A est à 3 carreaux du pli, A' aussi. B est à 2 carreaux, B' aussi. Chaque point arrive juste en face, à la même distance du pli.",
      },
    ],
    aRefaire: "Prends une feuille rectangulaire. Plie-la le long d'une diagonale, puis par le milieu, et compare. Essaie ensuite avec une feuille carrée : cette fois, combien de plis posent une moitié exactement sur l'autre ?",
    defis: [
      {
        type: "cocher",
        consigne: "Imagine ces lettres majuscules, découpées dans du papier. Coche celles qu'on peut plier en deux moitiés qui se recouvrent exactement.",
        elements: [
          { id: "a", texte: "A" },
          { id: "b", texte: "F" },
          { id: "c", texte: "M" },
          { id: "d", texte: "R" },
          { id: "e", texte: "T" },
          { id: "f", texte: "G" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : A, M et T se plient en deux le long d'un trait debout, au milieu. F, R et G n'ont aucun pli qui marche.",
        rate: "Pour chaque lettre, cherche un pli, debout ou couché, qui pose une moitié exactement sur l'autre. Certaines lettres n'en ont aucun.",
      },
      {
        type: "nombre",
        consigne: "On plie la feuille le long du trait rouge. Le point P est à 4 carreaux du pli. Combien de carreaux séparent P du point où il arrive ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 10, lignes: 4, quadrillage: true,
          segments: [{ de: [5, 0], a: [5, 4], classe: "t-rouge" }],
          points: [{ x: 1, y: 2, texte: "P", classe: "bleu" }],
          alt: "Un quadrillage de 10 carreaux sur 4. Un trait rouge debout le coupe en son milieu. Le point P est à 4 carreaux à gauche du trait.",
        },
        attendu: 8,
        unite: "carreaux",
        reussi: "Oui : 4 carreaux jusqu'au pli, et encore 4 de l'autre côté. P et son point d'arrivée sont à la même distance du pli.",
        rate: "P arrive de l'autre côté du pli, aussi loin de lui qu'au départ. Compte le chemin entier, d'un point à l'autre.",
        indices: {
          "4": "4 carreaux, c'est la distance de P au pli. Son point d'arrivée est de l'autre côté, encore 4 carreaux plus loin.",
          "0": "P ne reste pas sur place : il passe de l'autre côté du pli.",
          "5": "Compte les carreaux entre P et le trait rouge : il y en a 4. Puis continue de l'autre côté.",
        },
      },
      {
        type: "choix",
        consigne: "Le trait rouge coupe cette figure penchée en deux moitiés exactement pareilles. Si on plie le long du trait rouge, les deux moitiés se recouvrent-elles ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 8, lignes: 3, quadrillage: true,
          polygones: [{ points: [[1, 0], [5, 0], [7, 3], [3, 3]], classe: "q" }],
          segments: [{ de: [4, 0], a: [4, 3], classe: "t-rouge" }],
          alt: "Une figure à quatre côtés, penchée vers la droite : ses côtés du haut et du bas sont couchés, les deux autres sont penchés. Un trait rouge debout la coupe en deux moitiés pareilles.",
        },
        reponses: [
          { id: "a", texte: "Oui : deux moitiés pareilles se recouvrent toujours" },
          { id: "b", texte: "Non : en pliant, des pointes dépassent" },
          { id: "c", texte: "On ne peut pas le savoir sans découper la figure" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Les deux moitiés sont pareilles, mais pour les poser l'une sur l'autre il faudrait en faire tourner une, pas la plier. Au pliage, une pointe dépasse de chaque côté.",
          b: "Oui. La pointe du bas, à gauche, se rabat en bas à droite, là où il n'y a pas de papier. Deux moitiés pareilles ne suffisent pas : il faut qu'elles se recouvrent au pliage.",
          c: "On peut le savoir en suivant un coin. La pointe du bas, à gauche, se rabat en bas à droite : là, il n'y a pas de papier. Les moitiés ne se recouvrent pas.",
        },
      },
    ],
    mots: [
      { mot: "Axe de symétrie", texte: "Une droite le long de laquelle on peut plier une figure pour que ses deux moitiés se recouvrent exactement. Le rectangle en a deux." },
      { mot: "L'image d'un point", texte: "Le point sur lequel il arrive quand on plie. Un point et son image sont à la même distance de l'axe, juste en face l'un de l'autre." },
      { mot: "Deux moitiés pareilles ne suffisent pas", texte: "La diagonale coupe le rectangle en deux moitiés pareilles, mais elles ne se recouvrent pas au pliage : ce n'est pas un axe de symétrie." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas4: {
    accroche: [
      "Sur une feuille, deux traits partent du même point : ils forment un coin.",
      "Tu veux partager ce coin en deux coins exactement égaux, d'un seul trait qui part de la pointe.",
      "Tu n'as pas de rapporteur, l'outil qui mesure les angles : seulement un compas et une règle sans graduations.",
      "Peux-tu y arriver ?",
    ],
    figure: angle(0, "Deux traits épais partent du même point, à gauche, et s'écartent : l'un est couché, l'autre monte vers la droite."),
    pari: {
      reponses: [
        { id: "a", texte: "Non : pour partager un angle, il faut d'abord le mesurer" },
        { id: "b", texte: "Oui, exactement, avec le compas et la règle" },
        { id: "c", texte: "Oui, mais à peu près seulement" },
      ],
      bonne: "b",
      relectures: {
        a: "Mesurer puis diviser par deux, c'est une façon de faire. Mais elle n'est pas obligatoire : le compas partage l'angle sans qu'on connaisse sa mesure.",
        b: "Gagné. Trois coups de compas et un trait de règle : l'angle est partagé en deux, exactement.",
        c: "À vue d'œil, ce serait à peu près. Mais le compas fait mieux : le trait tombe exactement au milieu de l'angle.",
      },
    },
    gestes: [
      {
        bouton: "Premier coup de compas",
        figure: angle(1, "L'angle. Un arc centré sur la pointe coupe ses deux côtés. Les deux points où il les coupe sont marqués en rouge."),
        texte: "On pique sur la pointe de l'angle et on trace un arc qui coupe les deux côtés. Les deux marques rouges sont à la même distance de la pointe : une sur chaque côté.",
      },
      {
        bouton: "Deux autres coups de compas",
        figure: angle(2, "L'angle et ses deux marques rouges. Deux petits arcs de même rayon, un depuis chaque marque, se croisent à l'intérieur de l'angle."),
        texte: "On pique sur une marque et on trace un petit arc, à l'intérieur de l'angle. Sans changer l'écartement, on fait pareil depuis l'autre marque. Les deux arcs se croisent.",
      },
      {
        bouton: "Tracer le trait",
        figure: angle(3, "Un trait rouge part de la pointe de l'angle et passe par le croisement des deux petits arcs. Il partage l'angle en deux angles égaux."),
        texte: "À la règle, on relie la pointe au croisement. Ce trait partage l'angle en deux angles égaux. Trois coups de compas ont suffi, et on n'a lu aucun nombre.",
      },
    ],
    aRefaire: "Trace un angle sur une feuille et partage-le en deux au compas. Puis plie la feuille le long de ton trait : les deux côtés de l'angle doivent tomber l'un sur l'autre.",
    defis: [
      {
        type: "choix",
        consigne: "Dans lequel de ces trois dessins le trait rouge partage-t-il l'angle en deux angles égaux ?",
        figure: (() => {
          const penches = [15, 42, 30];
          const svg = penches.map((penche, rang) => {
            const S = [18 + rang * 108, 104];
            return trait(S, vers(S, 84, 0), "t epais") + trait(S, vers(S, 84, 60), "t epais") + trait(S, vers(S, 84, penche), "t t-rouge")
              + mot([S[0] + 42, 124], "ABC"[rang], "gras");
          }).join("");
          return { type: "dessin", vue: [330, 134], alt: "Trois angles pareils, A, B et C. Dans A, le trait rouge est près du côté du bas. Dans B, il est près du côté du haut. Dans C, il est au milieu.", svg };
        })(),
        reponses: [{ id: "a", texte: "Le dessin A" }, { id: "b", texte: "Le dessin B" }, { id: "c", texte: "Le dessin C" }],
        bonne: "c",
        relectures: {
          a: "Dans le dessin A, le trait rouge est couché vers le côté du bas : l'angle du bas est bien plus petit que celui du haut.",
          b: "Dans le dessin B, le trait rouge est collé vers le côté du haut : l'angle du haut est bien plus petit que celui du bas.",
          c: "Oui : dans le dessin C, le trait rouge est aussi loin d'un côté que de l'autre. Les deux angles sont égaux.",
        },
      },
      {
        type: "ranger",
        consigne: "Remets dans l'ordre les gestes qui partagent un angle en deux angles égaux.",
        elements: [
          { id: "a", texte: "Un trait de règle, de la pointe au croisement des arcs" },
          { id: "b", texte: "Un arc depuis la pointe, qui coupe les deux côtés" },
          { id: "c", texte: "Un arc depuis chacune des deux marques, même écartement" },
        ],
        ordre: ["b", "c", "a"],
        reussi: "Oui : un arc depuis la pointe, deux arcs depuis les marques, puis le trait. Trois coups de compas et un coup de règle.",
        rate: "Par quoi commence-t-on ? Il faut d'abord deux marques à la même distance de la pointe, une sur chaque côté.",
      },
      {
        type: "choix",
        consigne: "Ici, on a posé les deux marques sans compas : l'une à 2 cm de la pointe, l'autre à 6 cm. Le trait rouge part de la pointe et passe par le milieu des deux marques. Partage-t-il l'angle en deux angles égaux ?",
        figure: (() => {
          const S = [44, 160];
          const P = vers(S, 50, 0);
          const Q = vers(S, 150, 60);
          const M = [dixieme((P[0] + Q[0]) / 2), dixieme((P[1] + Q[1]) / 2)];
          const pente = (Math.atan2(S[1] - M[1], M[0] - S[0]) * 180) / Math.PI;
          return {
            type: "dessin",
            vue: [300, 190],
            alt: "Un angle. Une marque est à 2 cm de la pointe sur le côté du bas, l'autre à 6 cm sur le côté du haut. Le trait rouge passe par leur milieu : il est bien plus près du côté du haut.",
            svg: trait(S, [270, 160], "t epais") + trait(S, vers(S, 170, 60), "t epais") + trait(P, Q, "d")
              + trait(S, vers(S, 170, pente), "t t-rouge") + point(S) + point(P, "bleu") + point(Q, "bleu") + point(M, "rouge")
              + mot([P[0], 178], "2 cm", "petit", "middle") + mot([Q[0] - 12, Q[1] + 2], "6 cm", "petit", "end") + mot([M[0] + 10, M[1] + 14], "milieu", "petit rouge", "start"),
          };
        })(),
        reponses: [
          { id: "a", texte: "Oui : il passe par le milieu des deux marques" },
          { id: "b", texte: "Non : il penche vers l'un des deux côtés" },
          { id: "c", texte: "On ne peut pas le savoir sans rapporteur" },
        ],
        bonne: "b",
        relectures: {
          a: "Passer par le milieu ne suffit pas. Les deux marques ne sont pas à la même distance de la pointe : le trait est tiré vers la plus lointaine. Voilà à quoi sert le premier coup de compas.",
          b: "Oui. Le trait est tiré vers la marque la plus lointaine. Pour qu'il tombe juste, les deux marques doivent être à la même distance de la pointe : c'est le travail du premier coup de compas.",
          c: "Pas besoin de rapporteur : sur le dessin, l'angle du haut est bien plus petit que celui du bas. Les deux marques ne sont pas à la même distance de la pointe.",
        },
      },
    ],
    mots: [
      { mot: "Le sommet", texte: "La pointe d'un angle : le point où ses deux côtés se rejoignent." },
      { mot: "La bissectrice", texte: "Le trait qui part du sommet d'un angle et le partage en deux angles égaux." },
      { mot: "Trois coups de compas", texte: "Un arc depuis le sommet, puis deux arcs de même rayon depuis les deux marques. Ils suffisent pour tracer la bissectrice, sans rapporteur." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas5: {
    accroche: [
      "On dessine un triangle sur une feuille et on colorie ses trois coins.",
      "On le découpe, puis on déchire les trois coins et on les rassemble, pointe contre pointe, bord contre bord.",
      "Que vont-ils former, tous les trois ensemble ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "Un triangle. Ses trois coins sont coloriés : celui de gauche en rouge, celui de droite en bleu, celui du haut en vert.",
      svg: triangle(50, 60, { ax: 60, bx: 240, y: 150 }),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un tour complet, comme un disque" },
        { id: "b", texte: "Ça dépend du triangle : pointu, aplati, grand, petit" },
        { id: "c", texte: "Un demi-tour, avec un bord tout droit" },
      ],
      bonne: "c",
      relectures: {
        a: "Un tour complet, ce serait deux fois trop. Les trois coins ne remplissent qu'un demi-tour : leur bord forme une ligne droite.",
        b: "On pourrait le croire, tant les triangles sont différents. Pourtant, quand un coin s'ouvre, les deux autres se referment d'autant. Les trois ensemble font toujours un demi-tour.",
        c: "Gagné. Les trois coins rassemblés font un demi-tour, avec un bord tout droit. Et c'est vrai pour tous les triangles.",
      },
    },
    gestes: [
      {
        bouton: "Rassembler les trois coins",
        figure: {
          type: "dessin",
          vue: [300, 130],
          alt: "Les trois coins, rouge, bleu et vert, posés pointe contre pointe. Ensemble, ils forment un demi-disque : leur bord du bas suit une ligne droite.",
          svg: eventail(50, 60, [150, 104], 80),
        },
        texte: "Pointe contre pointe, les trois coins se rangent côte à côte, sans trou et sans se chevaucher. Leur bord du bas suit une ligne bien droite : à eux trois, ils font un demi-tour.",
      },
      {
        bouton: "Essayer un triangle aplati",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "En haut, un triangle très aplati : deux coins pointus, rouge et bleu, et un coin vert très ouvert. En bas, ses trois coins rassemblés forment encore un demi-disque.",
          svg: triangle(20, 30, { ax: 30, bx: 270, y: 76, rayon: 36 }) + eventail(20, 30, [150, 174], 70),
        },
        texte: "Un triangle très aplati : deux coins pointus et un coin très ouvert. Rassemblés, ils font encore un demi-tour. Le grand coin vert prend la place que les deux petits laissent libre.",
      },
      {
        bouton: "Compter en degrés",
        figure: {
          type: "tableau",
          entetes: ["Triangle", "Ses trois angles", "En tout"],
          lignes: [["le premier", "50° + 60° + 70°", "180°"], ["l'aplati", "20° + 30° + 130°", "180°"]],
          surligner: [[0, 2], [1, 2]],
          alt: "Un tableau. Premier triangle : 50 degrés plus 60 degrés plus 70 degrés, 180 degrés en tout. Triangle aplati : 20 plus 30 plus 130, 180 degrés en tout.",
        },
        texte: "Les angles se mesurent en degrés. Un angle droit, comme le coin d'une feuille, mesure 90°. Le demi-tour en vaut deux : 180°. Les trois angles d'un triangle font donc toujours 180° en tout.",
      },
    ],
    aRefaire: "Avec un adulte pour les ciseaux, découpe un triangle dans une feuille. Colorie ses trois coins, déchire-les et pose-les pointe contre pointe. Recommence avec un triangle très pointu, puis avec un triangle très aplati.",
    defis: [
      {
        type: "nombre",
        consigne: "Dans ce triangle, deux angles mesurent 40° et 60°. Combien mesure le troisième ?",
        figure: {
          type: "dessin",
          vue: [300, 170],
          alt: "Un triangle. L'angle de gauche mesure 40 degrés, l'angle de droite 60 degrés. L'angle du haut porte un point d'interrogation.",
          svg: triangle(40, 60, { ax: 50, bx: 250, y: 150, noms: ["40°", "60°", "?"] }),
        },
        attendu: 80,
        unite: "°",
        reussi: "Oui : 40 + 60 = 100, et il manque 80 pour arriver à 180. Le troisième angle mesure 80°.",
        rate: "Additionne les deux angles connus, puis cherche ce qui manque pour arriver au total des trois angles.",
        indices: {
          "100": "100°, c'est ce que font les deux angles connus ensemble. Le troisième est ce qui manque pour arriver à 180°.",
          "260": "Tu es parti de 360°, un tour complet. Les trois angles d'un triangle ne font qu'un demi-tour : 180°.",
        },
      },
      {
        type: "cocher",
        consigne: "Voici cinq trios d'angles. Coche ceux qui peuvent être les trois angles d'un triangle.",
        elements: [
          { id: "a", texte: "60°, 60° et 60°" },
          { id: "b", texte: "90°, 60° et 40°" },
          { id: "c", texte: "100°, 50° et 30°" },
          { id: "d", texte: "90°, 90° et 10°" },
          { id: "e", texte: "120°, 40° et 20°" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : dans ces trois trios, le total fait 180°. Dans les deux autres, il fait 190° : un tel triangle n'existe pas.",
        rate: "Additionne les trois angles de chaque trio. Un seul total donne un triangle.",
      },
      {
        type: "nombre",
        consigne: "Une équerre a trois angles de 30°, 60° et 90°. Une équerre géante, pour le tableau de la classe, a la même forme, avec des côtés trois fois plus longs. Combien font ses trois angles, en tout ?",
        attendu: 180,
        unite: "°",
        reussi: "Oui : 180°, comme pour tous les triangles. Agrandir un triangle allonge ses côtés, pas ses angles.",
        rate: "Les côtés ont grandi. Mais les coins de l'équerre sont-ils plus ouverts pour autant ?",
        indices: {
          "540": "Les côtés sont trois fois plus longs, pas les angles. L'équerre géante garde les mêmes coins : 30°, 60° et 90°.",
          "360": "360°, c'est un tour complet. Les trois angles d'un triangle, même géant, font un demi-tour.",
        },
      },
    ],
    mots: [
      { mot: "Le degré", texte: "L'unité qui mesure les angles. On l'écrit avec un petit rond : un angle droit mesure 90°." },
      { mot: "L'angle plat", texte: "Un angle ouvert en demi-tour : ses deux côtés forment une ligne droite. Il mesure 180°, deux angles droits." },
      { mot: "La somme des angles", texte: "Les trois angles d'un triangle, mis bout à bout, font toujours un angle plat : 180°. Grand ou petit, pointu ou aplati, cela ne change pas." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas6: {
    accroche: [
      "Tu as trois baguettes : une de 3 cm, une de 4 cm et une de 8 cm.",
      "Tu veux en faire un triangle, en les faisant se toucher par les bouts.",
      "Vas-tu y arriver ?",
    ],
    figure: baguettes([3, 4, 8], "Trois baguettes rangées l'une sous l'autre : une rouge de 3 cm, une bleue de 4 cm et une noire de 8 cm."),
    pari: {
      reponses: [
        { id: "a", texte: "Non : les deux petites ne pourront pas se rejoindre" },
        { id: "b", texte: "Oui : avec trois baguettes, on fait toujours un triangle" },
        { id: "c", texte: "Oui, mais un triangle très aplati" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les deux petites, même mises bout à bout, sont trop courtes pour aller d'un bout à l'autre de la grande.",
        b: "Trois côtés ne suffisent pas toujours. Ici, les deux petites baguettes font 7 cm à elles deux, et la grande en fait 8 : elles ne peuvent pas se rejoindre.",
        c: "Même tout aplati, le triangle ne se ferme pas : couchées bout à bout, les deux petites font 7 cm, et il en faudrait plus de 8.",
      },
    },
    gestes: [
      {
        bouton: "Poser la grande baguette",
        figure: (() => {
          const A = [62, 150];
          const B = [62 + 8 * CM, 150];
          return {
            type: "dessin",
            vue: [300, 180],
            alt: "La baguette de 8 cm est posée à plat. La baguette rouge de 3 cm part de son bout gauche, la bleue de 4 cm de son bout droit. Elles se penchent l'une vers l'autre sans se toucher.",
            svg: arc(A, 3 * CM, 0, 90, "d") + arc(B, 4 * CM, 90, 180, "d")
              + trait(A, B, COULEURS[2]) + trait(A, vers(A, 3 * CM, 40), COULEURS[0]) + trait(B, vers(B, 4 * CM, 145), COULEURS[1])
              + mot([150, 171], "8 cm", "gras") + mot([70, 112], "3 cm", "gras rouge", "end") + mot([226, 98], "4 cm", "gras bleu", "start"),
          };
        })(),
        texte: "On pose la baguette de 8 cm. On accroche celle de 3 cm à un bout, celle de 4 cm à l'autre, et on les fait tourner l'une vers l'autre. Leurs pointes ne se rencontrent jamais.",
      },
      {
        bouton: "Les coucher bout à bout",
        figure: (() => {
          const x = 62;
          return {
            type: "dessin",
            vue: [300, 96],
            alt: "Les baguettes de 3 cm et de 4 cm sont couchées bout à bout au-dessus de celle de 8 cm. Elles s'arrêtent 1 cm avant le bout de la grande.",
            svg: trait([x, 62], [x + 8 * CM, 62], COULEURS[2]) + trait([x, 46], [x + 3 * CM - 3, 46], COULEURS[0]) + trait([x + 3 * CM + 3, 46], [x + 7 * CM, 46], COULEURS[1])
              + trait([x + 7 * CM, 36], [x + 7 * CM, 70], "d") + trait([x + 8 * CM, 36], [x + 8 * CM, 70], "d")
              + mot([x + 1.5 * CM, 30], "3 cm", "gras rouge") + mot([x + 5 * CM, 30], "4 cm", "gras bleu") + mot([x + 7.5 * CM, 28], "1 cm", "petit") + mot([150, 86], "8 cm", "gras"),
          };
        })(),
        texte: "Même couchées bout à bout sur la grande, les deux petites ne font que 3 + 4 = 7 cm. Il manque 1 cm pour atteindre l'autre bout. Le triangle ne peut pas se fermer.",
      },
      {
        bouton: "Changer la 3 cm pour une 6 cm",
        figure: (() => {
          const A = [62, 100];
          const B = [62 + 8 * CM, 100];
          // Le sommet : à « x » cm du bout gauche le long de la grande baguette (6² − 4² + 8²) / (2 × 8).
          const x = (36 - 16 + 64) / 16;
          const C = [dixieme(62 + x * CM), dixieme(100 - Math.sqrt(36 - x * x) * CM)];
          return {
            type: "dessin",
            vue: [300, 130],
            alt: "Un triangle fermé : la baguette de 8 cm en bas, une baguette rouge de 6 cm à gauche et la bleue de 4 cm à droite. Leurs pointes se touchent en haut.",
            svg: trait(A, B, COULEURS[2]) + trait(A, C, COULEURS[0]) + trait(B, C, COULEURS[1])
              + mot([150, 121], "8 cm", "gras") + mot([112, 58], "6 cm", "gras rouge", "end") + mot([218, 64], "4 cm", "gras bleu", "start"),
          };
        })(),
        texte: "Avec une baguette de 6 cm à la place de celle de 3 cm, les deux font 6 + 4 = 10 cm bout à bout : plus que 8. Cette fois, les pointes se rejoignent et le triangle se ferme.",
      },
    ],
    aRefaire: "Casse des spaghettis crus en morceaux de 3 cm, 4 cm et 8 cm, mesurés à la règle, et essaie de fermer le triangle. Puis change un morceau jusqu'à ce que ça marche.",
    defis: [
      {
        type: "choix",
        consigne: "Tu as une baguette de 10 cm. Avec quelles deux autres baguettes peux-tu fermer un triangle ?",
        reponses: [{ id: "a", texte: "4 cm et 5 cm" }, { id: "b", texte: "2 cm et 7 cm" }, { id: "c", texte: "6 cm et 7 cm" }],
        bonne: "c",
        relectures: {
          a: "4 + 5 = 9 cm : c'est moins que 10. Ces deux baguettes ne se rejoignent pas.",
          b: "2 + 7 = 9 cm : c'est moins que 10. Ces deux baguettes ne se rejoignent pas.",
          c: "Oui : 6 + 7 = 13 cm, c'est plus que 10. Les deux baguettes se rejoignent.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les trios de baguettes avec lesquels on peut fermer un triangle.",
        elements: [
          { id: "a", texte: "2 cm, 2 cm et 9 cm" },
          { id: "b", texte: "5 cm, 5 cm et 5 cm" },
          { id: "c", texte: "1 cm, 6 cm et 10 cm" },
          { id: "d", texte: "3 cm, 4 cm et 5 cm" },
          { id: "e", texte: "6 cm, 7 cm et 12 cm" },
        ],
        bonnes: ["b", "d", "e"],
        reussi: "Oui. 5 + 5 = 10, plus que 5. 3 + 4 = 7, plus que 5. 6 + 7 = 13, plus que 12. Dans les deux autres trios, les petites sont trop courtes.",
        rate: "Dans chaque trio, repère la plus longue baguette, puis mets les deux autres bout à bout. Sont-elles plus longues qu'elle ?",
      },
      {
        type: "choix",
        consigne: "Trois baguettes : 3 cm, 5 cm et 8 cm. Peut-on fermer un triangle ?",
        figure: baguettes([3, 5, 8], "Trois baguettes rangées l'une sous l'autre : une rouge de 3 cm, une bleue de 5 cm et une noire de 8 cm."),
        reponses: [
          { id: "a", texte: "Oui : 3 + 5 = 8, ça tombe juste" },
          { id: "b", texte: "Non : les deux petites se couchent à plat sur la grande" },
          { id: "c", texte: "Oui, un triangle très pointu" },
        ],
        bonne: "b",
        relectures: {
          a: "Ça tombe juste, et c'est bien le problème : pour se rejoindre, les deux petites doivent se coucher sur la grande. Il ne reste aucune place pour un triangle.",
          b: "Oui. 3 + 5 = 8 : les deux petites ne se rejoignent que couchées sur la grande. Pour un vrai triangle, il faut qu'elles soient plus longues qu'elle, pas égales.",
          c: "Pour se rejoindre, les deux petites doivent se coucher complètement sur la grande : on obtient un trait, pas un triangle.",
        },
      },
    ],
    mots: [
      { mot: "Bout à bout", texte: "Mettre deux longueurs à la suite l'une de l'autre, c'est les additionner : 3 cm et 4 cm bout à bout font 7 cm." },
      { mot: "L'inégalité triangulaire", texte: "Un triangle ne se ferme que si son plus long côté est plus court que les deux autres mis bout à bout. Avec 3, 4 et 8, c'est raté." },
      { mot: "Quand ça tombe juste", texte: "Si les deux petits côtés font exactement la longueur du grand, ils se couchent sur lui : on obtient un trait, pas un triangle." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Le collège (14 décembre 2026), pour le parcours de 4e : « Les transformations ».
  compas7: {
    accroche: [
      "Pose un roi de cœur sur la table, et fais-lui faire un demi-tour, en le pivotant autour de son centre.",
      "Surprise : c'est toujours le roi de cœur, à l'endroit, comme si de rien n'était.",
      "Et ces trois lettres : laquelle reste pareille après un demi-tour ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 200],
      alt: "Un roi de cœur debout : sa moitié du bas est sa moitié du haut, la tête en bas. Une flèche courbe fait le demi-tour. À droite, trois grandes lettres : A, E et N.",
      svg: roiDeCoeur() + `<path class="t t-accent" d="M126 56A52 52 0 0 1 126 144"/><path class="t t-accent" d="M118 138l8 6 3-10"/>`
        + lettre([176, 96], "A") + lettre([224, 96], "E") + lettre([270, 96], "N") + mot([223, 160], "après un demi-tour ?", "petit doux"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le N" },
        { id: "b", texte: "Le A, pareil à gauche et à droite" },
        { id: "c", texte: "Le E, pareil en haut et en bas" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Tourne le N tête en bas : c'est encore un N. Pourtant, plié en deux, il ne se recouvre dans aucun sens. Le demi-tour et le pliage ne sont pas le même geste.",
        b: "Le A se plie bien en deux, sa moitié gauche sur sa moitié droite. Mais après un demi-tour, il a la pointe en bas : ce n'est plus un A. Le N, lui, reste un N.",
        c: "Le E se plie bien en deux, de haut en bas. Mais après un demi-tour, ses trois branches regardent à gauche : c'est son reflet, pas un E. Le N, lui, reste un N.",
      },
    },
    gestes: [
      {
        bouton: "Tourner les trois lettres",
        figure: {
          type: "dessin",
          vue: [300, 200],
          alt: "En haut, A, E et N. En dessous, les mêmes après un demi-tour : le A a la pointe en bas, le E regarde à gauche, le N est resté un N, entouré de rouge.",
          svg: lettre([70, 50], "A") + lettre([150, 50], "E") + lettre([230, 50], "N")
            + trait([70, 82], [70, 104], "t t-accent") + trait([150, 82], [150, 104], "t t-accent") + trait([230, 82], [230, 104], "t t-accent")
            + lettre([70, 136], "A", true) + lettre([150, 136], "E", true) + lettre([230, 136], "N", true, "gras rouge")
            + `<circle class="t t-rouge" cx="230" cy="136" r="30"/>` + mot([230, 188], "pareil", "petit rouge") + mot([110, 188], "changés", "petit doux"),
        },
        texte: "Après un demi-tour, le A a la pointe en bas, le E regarde à gauche, le N n'a pas bougé. Il a un centre de symétrie : le point autour duquel un demi-tour le laisse pareil, le milieu de son trait penché. Le roi de cœur en a un aussi, au milieu de la carte.",
      },
      {
        bouton: "Construire le symétrique d'un point",
        figure: {
          type: "grille", de: [0, 0], colonnes: 12, lignes: 8, quadrillage: true,
          segments: [{ de: [2, 6], a: [6, 4], classe: "t-accent" }, { de: [6, 4], a: [10, 2], classe: "t-rouge" }],
          points: [{ x: 2, y: 6, texte: "A" }, { x: 6, y: 4, texte: "O" }, { x: 10, y: 2, texte: "A′", classe: "rouge" }],
          alt: "Un quadrillage. Le point A, le point O, et le trait de A à O prolongé d'autant de l'autre côté, jusqu'au point A′, en rouge.",
        },
        texte: "Le demi-tour autour de O envoie le point A en A′. Pour le tracer, prolonge [AO] au-delà de O, d'autant : 4 carreaux vers la droite et 2 vers le bas, puis encore 4 et 2. O est le milieu de [AA′]. A′ est le symétrique de A par rapport à O.",
      },
      {
        bouton: "Faire tourner un triangle",
        figure: {
          type: "grille", de: [0, 0], colonnes: 12, lignes: 8, quadrillage: true,
          polygones: [{ points: [[1, 5], [4, 7], [4, 4]], classe: "q" }, { points: [[11, 3], [8, 1], [8, 4]], classe: "p" }],
          segments: [{ de: [1, 5], a: [11, 3], classe: "d" }, { de: [4, 7], a: [8, 1], classe: "d" }],
          points: [{ x: 6, y: 4, texte: "O", classe: "rouge" }, { x: 1, y: 5, texte: "A" }, { x: 4, y: 7, texte: "B" }, { x: 11, y: 3, texte: "A′" }, { x: 8, y: 1, texte: "B′" }],
          alt: "Un triangle ABC en clair, et son symétrique A′B′C′ par rapport à O, plus foncé. Les pointillés de A à A′ et de B à B′ se croisent en O.",
        },
        texte: "Chaque sommet a son symétrique, et le triangle A′B′C′ est le triangle ABC après un demi-tour autour de O : tête en bas, mais de même forme et de même taille. Les longueurs et les angles ne changent pas, et [A′B′] est parallèle à [AB].",
      },
    ],
    aRefaire: "Prends un jeu de cartes et trie-le : d'un côté les cartes qui restent les mêmes après un demi-tour sur la table, de l'autre celles qui changent. Regarde bien le milieu de chaque carte. Puis cherche, dans ton prénom, les lettres qui résistent au demi-tour.",
    defis: [
      {
        type: "nombre",
        consigne: "Sur une règle, le point O est à la graduation 7 cm et le point A à 2 cm. À quelle graduation est le symétrique A′ de A par rapport à O ?",
        figure: { type: "droite", de: 0, a: 14, pas: 1, etiquettes: 2, marques: [{ x: 2, texte: "A" }, { x: 7, texte: "O", classe: "rouge" }], alt: "Une règle graduée de 0 à 14 cm. Le point A est à 2 cm, le point O à 7 cm." },
        attendu: 12,
        unite: "cm",
        reussi: "Oui : A est à 5 cm de O, à gauche ; A′ est à 5 cm de O, à droite, en 7 + 5 = 12. Et O est bien le milieu de [AA′] : (2 + 12) ÷ 2 = 7.",
        rate: "Mesure OA, puis reporte cette longueur de l'autre côté de O.",
        indices: {
          "5": "5 cm, c'est la distance de A à O. A′ est à 5 cm de O, de l'autre côté : pars de 7, et avance de 5.",
          "-2": "Tu as pris le symétrique par rapport au zéro de la règle. Ici, le centre est O, à 7 cm : A′ est à 5 cm à droite de O.",
          "4.5": "4,5, c'est le milieu de [AO]. C'est O qui doit être le milieu de [AA′] : A′ est aussi loin de O que A, de l'autre côté.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les figures qui ont un centre de symétrie.",
        elements: [
          { id: "a", texte: "Un carré" },
          { id: "b", texte: "Un triangle équilatéral" },
          { id: "c", texte: "Un rectangle" },
          { id: "d", texte: "Un trapèze isocèle" },
          { id: "e", texte: "Un parallélogramme" },
          { id: "f", texte: "Un cercle" },
        ],
        bonnes: ["a", "c", "e", "f"],
        reussi: "Oui : le carré, le rectangle, le parallélogramme et le cercle retombent sur eux-mêmes après un demi-tour autour de leur centre. Le triangle équilatéral et le trapèze isocèle ont des axes, mais pas de centre de symétrie.",
        rate: "Imagine chaque figure épinglée en son milieu, et fais-lui faire un demi-tour. Retombe-t-elle sur elle-même ? Avoir un axe ne suffit pas.",
      },
      {
        type: "choix",
        consigne: "Le piège. Pour tracer le symétrique d'une figure par rapport à un point O, ton voisin plie sa feuille le long d'une droite qui passe par O, et décalque. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui, puisque la droite passe par O" },
          { id: "b", texte: "Oui : plier ou tourner, c'est pareil" },
          { id: "c", texte: "Non : plier, ce n'est pas faire un demi-tour" },
        ],
        bonne: "c",
        relectures: {
          a: "Plier le long d'une droite donne le reflet de la figure, comme dans un miroir : un N plié devient son reflet. Le demi-tour autour de O garde le N à l'endroit. En pliant, il faudrait plier deux fois, selon deux droites perpendiculaires en O.",
          b: "Essaie avec un E. Plié de haut en bas, il reste un E ; tourné d'un demi-tour, il regarde à gauche. Plier et tourner ne donnent pas la même figure.",
          c: "Oui. Le pliage donne le symétrique par rapport à une droite, un reflet de miroir. Le demi-tour autour de O, lui, ne retourne pas la figure. Deux pliages, le long de deux droites perpendiculaires en O, font un demi-tour.",
        },
      },
    ],
    mots: [
      { mot: "Le symétrique d'un point", texte: "Le symétrique de A par rapport au point O est le point A′ tel que O soit le milieu de [AA′] : à la même distance de O, de l'autre côté." },
      { mot: "La symétrie centrale", texte: "Elle fait faire un demi-tour à toute la figure autour de O. Les longueurs et les angles ne changent pas, et chaque segment a une image parallèle." },
      { mot: "Le centre de symétrie", texte: "Le point autour duquel un demi-tour laisse une figure pareille : le N, le roi de cœur, le rectangle, le cercle. Un axe ne suffit pas : le A en a un, et pas de centre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas8: {
    accroche: [
      "Sur le mur de la cour, une frise : le même petit fanion, peint à la file. Au milieu de la cour, un manège.",
      "Sur ce quadrillage, un fanion F, et sa jumelle F′, pareille mais posée ailleurs.",
      "Quel geste pose le fanion F pile sur F′ ?",
    ],
    figure: cour([LE_FANION, fanionTourne([2, 2], O_DU_MANEGE, 1, "rouge")], {
      points: [{ x: 2, y: 2, texte: "F" }, { x: 5, y: 7, texte: "F′", classe: "rouge" }, { x: 6, y: 3, texte: "O" }],
      alt: "Un quadrillage. À gauche, un fanion debout, la flamme vers la droite : F. En haut à droite, le même fanion couché, la flamme vers le bas : F′. Un point O entre les deux.",
    }),
    pari: {
      reponses: [
        { id: "a", texte: "Le faire glisser vers la droite" },
        { id: "b", texte: "Le retourner, comme dans un miroir" },
        { id: "c", texte: "Le faire tourner d'un quart de tour autour de O" },
      ],
      bonne: "c",
      relectures: {
        a: "En glissant, le fanion resterait debout, la flamme vers la droite. Or F′ est couché, la flamme vers le bas : il a tourné. Un quart de tour autour de O, dans le sens des aiguilles d'une montre, le pose pile dessus.",
        b: "Retourné comme dans un miroir, le fanion aurait sa flamme vers la gauche. F′ n'est pas un reflet : il a tourné d'un quart de tour autour de O, dans le sens des aiguilles d'une montre.",
        c: "Gagné. Un quart de tour autour de O, dans le sens des aiguilles d'une montre : le pied du mât, en (2 ; 2), arrive en (5 ; 7), et la flamme se retrouve vers le bas. O, lui, ne bouge pas.",
      },
    },
    gestes: [
      {
        bouton: "Faire glisser la frise",
        figure: cour([fanion([1, 2]), fanion([5, 2], "q"), fanion([9, 2], "q")], {
          segments: [{ de: [1, 6], a: [5, 6], classe: "t-rouge", fleche: true }, { de: [3, 5], a: [7, 5], classe: "t-rouge", fleche: true }, { de: [1, 2], a: [5, 2], classe: "t-rouge", fleche: true }],
          alt: "Trois fanions à la file, debout, la flamme vers la droite. Trois flèches rouges toutes pareilles, de 4 carreaux vers la droite, vont du premier fanion au deuxième.",
        }),
        texte: "Dans la frise, chaque point du fanion avance de la même flèche : 4 carreaux vers la droite. Rien ne tourne, rien ne se retourne. C'est une translation : toute la figure glisse d'un même vecteur, une flèche qui dit la direction, le sens et la longueur.",
      },
      {
        bouton: "Faire tourner autour de O",
        figure: cour([LE_FANION, fanionTourne([2, 2], O_DU_MANEGE, 1, "rouge")], {
          segments: [{ de: [6, 3], a: [2, 2], classe: "t-bleu" }, { de: [6, 3], a: [5, 7], classe: "t-bleu" }],
          points: [{ x: 6, y: 3, texte: "O", classe: "rouge" }],
          alt: "Le fanion F et sa jumelle F′. Deux traits bleus partent de O : l'un vers le pied du mât de F, l'autre vers celui de F′. Ils font un angle droit.",
        }),
        texte: "Pour F′, un seul point ne bouge pas : le centre O. Tous les autres tournent autour de lui du même angle, ici 90°, un quart de tour, dans le sens des aiguilles d'une montre. Chacun reste à la même distance de O. C'est une rotation de centre O et d'angle 90°.",
      },
      {
        bouton: "Faire tourner le manège",
        figure: cour([0, 1, 2, 3].map((k) => fanionTourne([7, 4], [6, 4], k, k === 0 ? "p" : "q")), {
          points: [{ x: 6, y: 4, texte: "O", classe: "rouge" }],
          alt: "Quatre fanions autour du point O, comme les nacelles d'un manège : chacun est le précédent tourné d'un quart de tour autour de O.",
        }),
        texte: "Quatre quarts de tour autour de O, et le fanion revient à sa place. Deux quarts de tour font un demi-tour : la symétrie de centre O. Glisser ou tourner, la figure garde ses longueurs et ses angles : le mât mesure toujours 4 carreaux.",
      },
    ],
    aRefaire: "Décalque un petit dessin sur du papier calque. Fais glisser le calque le long d'une règle : c'est une translation. Puis pique la pointe d'un compas sur un point du calque, et fais-le tourner : c'est une rotation. Quel point du dessin ne bouge pas ?",
    defis: [
      {
        type: "nombre",
        consigne: "Une translation fait glisser le point A(1 ; 2) jusqu'en A′(5 ; 3). Le point B(2 ; 6) glisse de la même flèche jusqu'en B′. Quelle est l'abscisse de B′ ?",
        attendu: 6,
        reussi: "Oui : la flèche fait 4 carreaux vers la droite et 1 vers le haut. B(2 ; 6) arrive en B′(6 ; 7). Chaque point glisse exactement pareil.",
        rate: "Lis la flèche sur A : de combien de carreaux avance-t-il vers la droite ? Fais avancer B d'autant.",
        indices: {
          "5": "5, c'est l'abscisse de A′. B glisse de la même flèche que A, 4 carreaux vers la droite, mais en partant de 2 : 2 + 4.",
          "4": "4, c'est la longueur du glissement vers la droite. Pars de l'abscisse de B, 2, et ajoute ces 4 carreaux.",
          "-2": "Tu as reculé au lieu d'avancer : A va de 1 à 5, vers la droite. B aussi : 2 + 4.",
        },
      },
      {
        type: "cocher",
        consigne: "Une figure tourne d'un quart de tour autour d'un point. Coche ce qui ne change pas.",
        elements: [
          { id: "a", texte: "Les longueurs de ses côtés" },
          { id: "b", texte: "Sa place" },
          { id: "c", texte: "Ses angles" },
          { id: "d", texte: "La direction de ses côtés" },
          { id: "e", texte: "Son aire" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : longueurs, angles et aire restent les mêmes. La place change, et la direction de chaque côté tourne d'un quart de tour, comme la flamme du fanion.",
        rate: "La figure n'est ni étirée ni écrasée : seule sa position change. Mais un côté horizontal reste-t-il horizontal après un quart de tour ?",
      },
      {
        type: "choix",
        consigne: "Le piège. Le manège fait un quart de tour. Léa est assise tout près du centre, Malo tout au bord. Qui a parcouru le plus long chemin ?",
        reponses: [
          { id: "a", texte: "Personne : ils ont tourné du même quart de tour" },
          { id: "b", texte: "Malo, au bord" },
          { id: "c", texte: "Léa, près du centre" },
        ],
        bonne: "b",
        relectures: {
          a: "Ils ont tourné du même angle, 90°, mais Malo parcourt le quart d'un grand cercle, Léa le quart d'un petit. Dans une rotation, l'angle est le même pour tous, pas le chemin.",
          b: "Oui. Même angle pour tous, 90°, mais Malo est sur un plus grand cercle : son quart de tour est plus long. Dans une translation, au contraire, chaque point fait exactement le même chemin.",
          c: "Léa tourne du même angle que Malo, sur un plus petit cercle : son chemin est plus court. Au centre même, on ne bougerait pas du tout : c'est le seul point fixe de la rotation.",
        },
      },
    ],
    mots: [
      { mot: "La translation", texte: "Toute la figure glisse d'un même vecteur : chaque point fait le même chemin, dans la même direction et le même sens. Rien ne tourne." },
      { mot: "La rotation", texte: "Toute la figure tourne d'un même angle autour d'un centre, le seul point qui ne bouge pas. La rotation d'un demi-tour, c'est la symétrie centrale." },
      { mot: "Ce qui ne change pas", texte: "Glisser ou tourner, la figure garde ses longueurs, ses angles et son aire. Seules sa place et, si elle tourne, sa direction changent." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas9: {
    accroche: [
      "Tu carrelles le sol d'une salle avec un seul modèle de carreau, sans laisser de trou, sans qu'un carreau en chevauche un autre.",
      "Avec des carrés, c'est facile. Tu as aussi des triangles équilatéraux, des pentagones et des hexagones réguliers.",
      "Avec lequel est-ce impossible ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 200],
      alt: "Un bout de sol carrelé de carrés. À côté, trois carreaux qui attendent : un triangle équilatéral, un pentagone régulier et un hexagone régulier.",
      svg: [0, 1, 2].map((i) => [0, 1, 2].map((j) => `<rect class="${(i + j) % 2 === 0 ? "p" : "q"}" x="${14 + 36 * i}" y="${40 + 36 * j}" width="36" height="36"/>`).join("")).join("")
        + carreauxAutour([136, 124], 3, 1, 40, ["c"]) + carreauxAutour([190, 124], 5, 1, 28, ["c"]) + carreauxAutour([248, 124], 6, 1, 22, ["c"])
        + mot([210, 168], "lequel ne va pas ?", "petit doux"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le triangle équilatéral, trop pointu" },
        { id: "b", texte: "Le pentagone régulier" },
        { id: "c", texte: "L'hexagone régulier, qui a trop de côtés" },
      ],
      bonne: "b",
      relectures: {
        a: "Pointu, mais ça marche : six triangles équilatéraux se rejoignent en un point, 6 × 60° = 360°, et le sol se couvre sans trou. C'est le pentagone régulier qui ne va pas.",
        b: "Gagné. Ses coins mesurent 108° : trois coins font 324°, il reste un trou ; quatre font 432°, ils se chevauchent. Le pentagone régulier ne pave pas le sol.",
        c: "Six côtés, mais ça marche : trois hexagones se rejoignent en un point, 3 × 120° = 360°, comme les cases d'une ruche. C'est le pentagone régulier qui ne va pas.",
      },
    },
    gestes: [
      {
        bouton: "Compter les coins autour d'un point",
        figure: {
          type: "dessin",
          vue: [320, 160],
          alt: "Trois carrelages vus autour d'un point rouge : six triangles équilatéraux, quatre carrés, trois hexagones réguliers. Chaque fois, les coins font le tour complet.",
          svg: carreauxAutour([56, 76], 3, 6, 40, ["p", "q"]) + carreauxAutour([160, 76], 4, 4, 40, ["p", "q"]) + carreauxAutour([264, 76], 6, 3, 30, ["p", "q", "c"])
            + point([56, 76], "rouge") + point([160, 76], "rouge") + point([264, 76], "rouge")
            + mot([56, 150], "6 × 60°", "petit") + mot([160, 150], "4 × 90°", "petit") + mot([264, 150], "3 × 120°", "petit"),
        },
        texte: "Autour de chaque point du carrelage, les coins des carreaux doivent faire juste un tour, 360°. Six triangles équilatéraux : 6 × 60° = 360°. Quatre carrés : 4 × 90°. Trois hexagones réguliers : 3 × 120°. Le compte tombe juste.",
      },
      {
        bouton: "Essayer le pentagone",
        figure: {
          type: "dessin",
          vue: [300, 180],
          alt: "Trois pentagones réguliers posés autour d'un point. Entre le troisième et le premier, un trou en forme de coin, en rouge : 36°.",
          svg: carreauxAutour([150, 100], 5, 3, 46, ["p", "q", "c"]) + secteur([150, 100], 40, 324, 360, "rouge") + point([150, 100], "e", 3)
            + mot([206, 122], "36°", "gras rouge", "start"),
        },
        texte: "Un coin de pentagone régulier mesure 108°. Trois coins font 324° : il reste un trou de 36°. Un quatrième ne tient pas : 432°, il chevauche. Aucun nombre de pentagones ne fait 360° : le pentagone régulier ne pave pas le plan.",
      },
      {
        bouton: "Paver avec n'importe quel triangle",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Un triangle quelconque, foncé, et en rouge son demi-tour autour du milieu d'un côté : ensemble, un parallélogramme. Des copies glissées couvrent le sol sans trou.",
          svg: carrelage([14, 170], 70, [20, 46], 3, 3),
        },
        texte: "Prends un triangle quelconque. Fais-lui faire un demi-tour autour du milieu d'un de ses côtés : les deux font un parallélogramme. Fais glisser les parallélogrammes bout à bout : tout le sol est couvert. Autour de chaque point, chaque angle du triangle revient deux fois : 2 × 180° = 360°.",
      },
    ],
    aRefaire: "Avec des ciseaux, découpe un triangle quelconque dans une feuille. Trace son contour sur une autre feuille, fais-lui faire un demi-tour autour du milieu d'un côté et trace encore, puis fais-le glisser et recommence. La feuille se remplit sans trou ni chevauchement.",
    defis: [
      {
        type: "nombre",
        consigne: "Un coin d'octogone régulier mesure 135°. Deux octogones réguliers se touchent par un côté. Autour de leur coin commun, combien de degrés reste-t-il pour faire juste un tour ?",
        attendu: 90,
        unite: "°",
        reussi: "Oui : 360 − 2 × 135 = 90°, juste le coin d'un carré. Des octogones réguliers et des carrés pavent ensemble le sol : c'est un carrelage qu'on voit souvent.",
        rate: "Le tour complet fait 360°. Ôte les deux coins d'octogone.",
        indices: {
          "225": "Tu n'as ôté qu'un coin d'octogone. Il y en a deux autour du point : 360 − 135 − 135.",
          "270": "270°, c'est ce que prennent les deux coins d'octogone ensemble. Ôte-les du tour complet, 360°.",
          "45": "180 − 135 = 45 : c'est un demi-tour, pas un tour. Autour d'un point, le tour complet fait 360°.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les carreaux qui, tous pareils, peuvent paver un sol.",
        elements: [
          { id: "a", texte: "Un triangle quelconque" },
          { id: "b", texte: "Un pentagone régulier" },
          { id: "c", texte: "Un quadrilatère quelconque" },
          { id: "d", texte: "Un octogone régulier" },
          { id: "e", texte: "Un hexagone régulier" },
          { id: "f", texte: "Un disque" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : n'importe quel triangle, n'importe quel quadrilatère, et l'hexagone régulier. Le pentagone et l'octogone réguliers laissent des trous, et des disques en laissent entre eux.",
        rate: "Autour d'un point, les coins doivent faire 360°. Et un disque n'a pas de coin : entre trois disques qui se touchent, que reste-t-il ?",
      },
      {
        type: "choix",
        consigne: "Le piège. Ton carreau a la forme d'une petite maison : un carré surmonté d'un toit en triangle. C'est un pentagone, mais pas régulier. Peut-on paver le sol avec ?",
        figure: { type: "dessin", vue: [240, 130], alt: "Un carreau en forme de maison : un carré, et un toit en triangle posé dessus. Il a cinq côtés.", svg: maison([90, 116], 60, 30) },
        reponses: [
          { id: "a", texte: "Oui : une maison sur deux tête en bas" },
          { id: "b", texte: "Non : un pentagone ne pave jamais le sol" },
          { id: "c", texte: "Non : ses coins ne sont pas tous égaux" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Pose les maisons côte à côte, puis une rangée tête en bas, décalée d'une demi-maison : chaque toit retourné se glisse juste dans le creux entre deux toits. Le pentagone régulier ne pave pas, d'autres pentagones si.",
          b: "C'est le pentagone régulier qui ne pave pas, à cause de ses coins de 108°. Celui-ci a d'autres coins : une maison sur deux tête en bas, les toits s'emboîtent, et le sol se couvre.",
          c: "Des coins tous égaux ne sont pas nécessaires : un triangle quelconque pave le sol. Ici, une maison sur deux tête en bas, les toits s'emboîtent : le sol se couvre sans trou.",
        },
      },
    ],
    mots: [
      { mot: "Un pavage", texte: "Des copies d'une même figure qui recouvrent tout le plan, sans trou ni chevauchement, posées par translations, rotations ou symétries." },
      { mot: "Le tour complet", texte: "Autour de chaque point d'un pavage, les coins des carreaux font 360°. Six triangles équilatéraux, quatre carrés, trois hexagones réguliers : le compte tombe juste." },
      { mot: "Le pentagone régulier", texte: "Ses coins mesurent 108° : trois font 324°, quatre font 432°, jamais 360°. Il ne pave pas le plan. D'autres pentagones, eux, y arrivent." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // L'étape du collège (14 décembre 2026), pour le parcours de maths de seconde. La scène est un
  // dessin : à l'atelier, le compteur écrirait 90° avant qu'on ait parié. Les gestes et le
  // premier défi se jouent dans l'atelier du repère (le mode « cercle », voir repere.js).
  compas10: {
    accroche: [
      "Plante deux piquets A et B, et tends un fil entre eux : c'est le diamètre d'un cercle.",
      "Promène-toi sur ce cercle en regardant les deux piquets à la fois.",
      "Sous quel angle les vois-tu, quand tu changes de place ?",
    ],
    figure: promenade(
      { promeneurs: [{ place: 125, nom: "M" }, { place: 290, nom: "N" }] },
      "Un cercle et son diamètre [AB], un fil tendu entre deux piquets. Deux promeneurs, M et N, sont sur le cercle, reliés à A et à B. L'angle sous lequel chacun les voit porte un point d'interrogation.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Plus ouvert tout en haut, face au milieu du fil" },
        { id: "b", texte: "Plus ouvert près d'un piquet" },
        { id: "c", texte: "Toujours le même : un angle droit" },
      ],
      bonne: "c",
      relectures: {
        a: "Tout en haut, l'angle vaut 90°. Sur le côté aussi, et sous le fil : promène M, le compteur dit 90° partout. Le triangle AMB est rectangle en M, où que soit M sur le cercle.",
        b: "Près d'un piquet, le fil vers lui raccourcit et l'autre s'allonge, mais l'angle entre les deux reste 90°. Au piquet lui-même, il n'y a plus de triangle : le curseur saute par-dessus.",
        c: "Gagné. Partout sur le cercle, l'angle AMB vaut 90° : le triangle AMB est rectangle en M. Son côté [AB] est un diamètre du cercle qui passe par ses trois sommets.",
      },
    },
    gestes: [
      {
        bouton: "Faire le tour",
        figure: auSol({ mode: "cercle" }, { depart: 135, alt: "Un quadrillage, le cercle de diamètre [AB], et un point M qui en fait le tour, relié à A et à B ; le compteur mesure l'angle AMB." }),
        texte: "Promène M sur le cercle, tout autour, au-dessus du fil comme en dessous. Le compteur mesure l'angle AMB : 90° partout. Le triangle AMB est toujours rectangle en M. Son côté [AB] est un diamètre de son cercle circonscrit, le cercle qui passe par A, M et B.",
      },
      {
        bouton: "Mesurer OM",
        figure: auSol({ mode: "cercle" }, { depart: 60, alt: "Le cercle, le triangle AMB rectangle en M, et la médiane [OM] en pointillés, du centre O au point M." }),
        texte: "O, le centre, est le milieu de [AB] : OA = OB = 5. M est sur le cercle, donc OM = 5 aussi, la moitié de AB = 10. Dans le triangle rectangle AMB, [OM] est la médiane issue de l'angle droit : elle vaut la moitié de l'hypoténuse.",
      },
      {
        bouton: "Quitter le cercle",
        figure: auSol({ mode: "cercle", promenade: 2 }, { depart: 0, reglages: [{ ...LA_PROMENADE, valeurs: [{ nom: "une droite", valeur: 2 }, { nom: "le cercle", valeur: 1 }] }], alt: "Le cercle, et une droite en pointillés qui le traverse ; M se promène sur la droite. Un réglage le ramène sur le cercle." }),
        texte: "Promène M sur la droite y = 3. Dans le cercle, l'angle AMB s'ouvre : environ 118° en (0 ; 3). Hors du cercle, il se ferme : environ 56° en (6 ; 3). Il n'est droit qu'à deux endroits. Réciproquement : si l'angle en M est droit, M est sur le cercle.",
      },
    ],
    aRefaire: "Trace au compas un cercle de 5 cm de rayon, et à la règle un diamètre [AB]. Place trois points M sur le cercle, n'importe où, et relie chacun à A et à B. Glisse le coin d'une feuille dans chaque angle en M : épouse-t-il l'angle exactement ?",
    defis: [
      {
        type: "atelier",
        consigne: "M se promène sur la droite y = 3. Arrête-le là où l'angle AMB est droit.",
        figure: auSol({ mode: "cercle", promenade: 2 }, { depart: 0, objectif: { corps: "x", mode: "arreter", mesure: { cle: "droit", min: 1 } }, alt: "Le cercle de diamètre [AB] et la droite y = 3 ; M glisse sur la droite, relié à A et à B." }),
        reussi: "Oui : en (4 ; 3) ou en (−4 ; 3), là où la droite coupe le cercle. OM = 5 : M est bien sur le cercle de diamètre [AB].",
        rate: "Dans le cercle, l'angle est trop ouvert ; dehors, trop fermé. Cherche l'endroit où la droite traverse le cercle.",
      },
      {
        type: "nombre",
        consigne: "Un triangle est rectangle, et son hypoténuse mesure 13 cm. Combien mesure la médiane issue de l'angle droit, en centimètres ?",
        attendu: 6.5,
        unite: "cm",
        reussi: "Oui : 6,5 cm. Le cercle de diamètre l'hypoténuse passe par le sommet de l'angle droit : la médiane est un rayon, la moitié de 13.",
        rate: "La médiane va du sommet de l'angle droit au milieu de l'hypoténuse, le centre du cercle. Ce sommet est sur le cercle.",
        indices: {
          "13": "13 cm, c'est toute l'hypoténuse, le diamètre. La médiane va du sommet de l'angle droit au centre du cercle : c'est un rayon.",
          "26": "26 cm, c'est le double. La médiane est un rayon du cercle de diamètre l'hypoténuse : la moitié de 13, pas le double.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. A, B et C sont sur un cercle de centre O, mais la corde [AB] ne passe pas par O. Le triangle ABC est-il rectangle en C ?",
        figure: promenade(
          { a: 200, b: 340, promeneurs: [{ place: 100, nom: "C" }], centre: true },
          "Un cercle de centre O. La corde [AB] passe sous le centre, sans le toucher. Le point C, en haut du cercle, est relié à A et à B ; son angle porte un point d'interrogation.",
        ),
        reponses: [
          { id: "a", texte: "Oui : ses trois sommets sont sur un cercle" },
          { id: "b", texte: "Non : [AB] n'est pas un diamètre" },
          { id: "c", texte: "Ça dépend de la place de C sur le cercle" },
        ],
        bonne: "b",
        relectures: {
          a: "Trois points d'un cercle font toujours un triangle, mais pas forcément rectangle : il faudrait qu'un côté soit un diamètre. [AB] ne passe pas par le centre O : l'angle en C n'est pas droit.",
          b: "Oui. La règle demande qu'un côté soit un diamètre. [AB] ne passe pas par le centre O : ce n'est qu'une corde, et l'angle en C n'est pas droit.",
          c: "Où que soit C sur le cercle, l'angle en C n'est droit que si [AB] est un diamètre. Ici, [AB] ne passe pas par O : l'angle en C n'est droit nulle part.",
        },
      },
    ],
    mots: [
      { mot: "Le triangle dans le demi-cercle", texte: "Si un côté d'un triangle est un diamètre de son cercle circonscrit, le triangle est rectangle au troisième sommet. Le cercle circonscrit passe par les trois sommets." },
      { mot: "La réciproque", texte: "Réciproquement, le cercle de diamètre l'hypoténuse d'un triangle rectangle passe par le sommet de l'angle droit. Sur la droite y = 3, l'angle n'était droit que sur le cercle." },
      { mot: "La médiane", texte: "La médiane issue de l'angle droit va de ce sommet au milieu de l'hypoténuse, le centre du cercle : elle vaut la moitié de l'hypoténuse. Pour AB = 10, OM = 5." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 11 (collège, 14 décembre 2026) : agrandir ou réduire, en gardant les angles
  compas11: {
    accroche: [
      "Tu dessines un triangle et tu le passes à la photocopieuse, réglée sur 200 %.",
      "Toutes les longueurs doublent : le côté de 5 cm en mesure 10.",
      "Et les angles, que deviennent-ils ?",
    ],
    figure: photocopie(["?", "?", "?"], "Deux triangles de même forme. À gauche, ton dessin, une base de 5 cm ; à droite, sa photocopie à 200 %, une base de 10 cm. Leurs angles portent un point d'interrogation."),
    pari: {
      reponses: [
        { id: "a", texte: "Ils doublent aussi" },
        { id: "b", texte: "Ils ne changent pas" },
        { id: "c", texte: "Ils changent tous, sauf l'angle droit" },
      ],
      bonne: "b",
      relectures: {
        a: "Doublés, les trois angles feraient 360°, et plus un triangle. L'agrandissement allonge les côtés, mais garde leur écartement : 37°, 53° et 90° avant, les mêmes après.",
        b: "Gagné. 37°, 53° et 90° sur ton dessin ; 37°, 53° et 90° sur la photocopie. Les côtés doublent tous ensemble et gardent leur écartement : même forme, en plus grand.",
        c: "L'angle droit reste droit, et les deux autres gardent aussi leur mesure : 37° et 53°. Si un angle changeait, la photocopie n'aurait plus la même forme que ton dessin.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer les angles",
        figure: photocopie(["37°", "53°", "90°"], "Les deux triangles, leurs angles mesurés : 37°, 53° et 90° sur l'un comme sur l'autre, de la même couleur."),
        texte: "Au rapporteur : 37°, 53° et 90° sur ton dessin, les mêmes sur la photocopie. Les longueurs ont doublé, les angles sont restés. Deux figures de même forme, l'une agrandie ou réduite, sont dites semblables.",
      },
      {
        bouton: "Comparer les longueurs",
        figure: {
          type: "tableau",
          entetes: ["le côté", "ton dessin", "à 200 %", "à 50 %"],
          lignes: [["[AB]", "5 cm", "10 cm", "2,5 cm"], ["[AC]", "4 cm", "8 cm", "2 cm"], ["[BC]", "3 cm", "6 cm", "1,5 cm"]],
          alt: "Un tableau. [AB] : 5 cm, 10 cm à 200 %, 2,5 cm à 50 %. [AC] : 4 cm, 8 cm, 2 cm. [BC] : 3 cm, 6 cm, 1,5 cm.",
        },
        texte: "Chaque longueur est multipliée par le même nombre, le rapport : 2 à 200 %, 0,5 à 50 %. Les longueurs de la copie sont proportionnelles à celles du dessin. Plus grand que 1, c'est un agrandissement ; plus petit, une réduction.",
      },
      {
        bouton: "Deux angles suffisent",
        figure: THALES,
        texte: "Coupe le triangle ABC par une droite parallèle à (BC). Le petit triangle AMN a l'angle A en commun avec ABC, et ses angles en M et en B sont égaux. Deux angles égaux suffisent : AMN est une réduction de ABC. C'est la configuration de Thalès.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, dessine un triangle dont les sommets sont sur des croisements. Recopie-le à côté en doublant chaque déplacement sur les carreaux. Décalque un angle du petit triangle sur du papier calque, et pose-le sur l'angle du grand : le recouvre-t-il ?",
    defis: [
      {
        type: "nombre",
        consigne: "Un triangle a des côtés de 4 cm, 6 cm et 7 cm. On l'agrandit : le côté de 4 cm devient 10 cm. Combien mesure l'image du côté de 6 cm, en centimètres ?",
        attendu: 15,
        unite: "cm",
        reussi: "Oui : le rapport est 10 ÷ 4 = 2,5, et 6 × 2,5 = 15 cm. Le côté de 7 cm devient 17,5 cm.",
        rate: "Trouve d'abord le rapport : par combien a-t-on multiplié 4 pour obtenir 10 ? Puis multiplie 6 par ce nombre.",
        indices: {
          "12": "Tu as ajouté 6, comme 4 + 6 = 10. Mais un agrandissement multiplie : le rapport est 10 ÷ 4 = 2,5.",
          "2.5": "2,5, c'est le rapport. Il reste à multiplier le côté de 6 cm par ce rapport.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche ce qu'un agrandissement de rapport 3 ne change pas.",
        elements: [
          { id: "a", texte: "Les angles" },
          { id: "b", texte: "La forme de la figure" },
          { id: "c", texte: "Deux côtés parallèles restent parallèles" },
          { id: "d", texte: "Les longueurs des côtés" },
          { id: "e", texte: "Le périmètre" },
          { id: "f", texte: "L'aire" },
        ],
        bonnes: ["a", "b", "c"],
        reussi: "Oui : les angles, la forme et le parallélisme restent. Les longueurs et le périmètre sont multipliés par 3, l'aire par 3 × 3 = 9.",
        rate: "Un agrandissement multiplie toutes les longueurs par le même nombre. Cherche ce qui ne se mesure pas en centimètres.",
      },
      {
        type: "choix",
        consigne: "Le piège. On agrandit un carré de 2 cm de côté avec un rapport 3. Son aire est-elle multipliée par 3 ?",
        reponses: [
          { id: "a", texte: "Oui : tout est multiplié par 3" },
          { id: "b", texte: "Non : par 9, la longueur et la largeur triplent" },
          { id: "c", texte: "Non : par 6, deux côtés triplent" },
        ],
        bonne: "b",
        relectures: {
          a: "Les longueurs, oui : le côté passe de 2 à 6 cm. Mais l'aire passe de 2 × 2 = 4 cm² à 6 × 6 = 36 cm² : multipliée par 9. Une aire est une longueur fois une longueur, chacune triple.",
          b: "Oui. Le côté passe de 2 à 6 cm, l'aire de 4 à 36 cm² : 3 × 3 = 9 fois plus. Le géant de l'île du plein le sait : ses os, des aires, ne suivent pas son poids.",
          c: "Les deux côtés triplent, et l'aire est leur produit : 3 × 3 = 9, pas 3 + 3. Le carré de 2 cm (4 cm²) devient un carré de 6 cm (36 cm²).",
        },
      },
    ],
    mots: [
      { mot: "Agrandir, réduire", texte: "Multiplier toutes les longueurs par un même nombre, le rapport : plus grand que 1, on agrandit ; plus petit, on réduit." },
      { mot: "Des figures semblables", texte: "Deux figures de même forme, l'une agrandie ou réduite : mêmes angles, longueurs proportionnelles." },
      { mot: "Deux angles suffisent", texte: "Deux triangles qui ont deux angles égaux sont semblables : leurs côtés sont proportionnels, comme dans la configuration de Thalès." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas12: {
    accroche: [
      "Le soleil est juste au-dessus d'un sol plat. Un poteau penché projette son ombre.",
      "Ses rayons tombent tout droit : l'ombre du sommet A tombe juste en dessous de lui.",
      "Le point du sol le plus proche de A est-il cette ombre, ou le pied du poteau ?",
    ],
    figure: auSol({ mode: "projete", terrain: 1 }, { depart: 6, alt: "Un sol plat, un poteau penché de sommet A, le soleil au-dessus et l'ombre au sol. Un point M glisse sur le sol, relié à A par un fil." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le pied du poteau : le poteau touche le sol là" },
        { id: "b", texte: "L'ombre du sommet : le fil y tombe à angle droit" },
        { id: "c", texte: "Un point entre les deux" },
      ],
      bonne: "b",
      relectures: {
        a: "Au pied du poteau, AM = 5, la longueur du poteau penché. Glisse M vers l'ombre : AM raccourcit jusqu'à 4, quand le fil tombe à angle droit sur le sol. Le plus court, c'est la perpendiculaire.",
        b: "Oui. Le point H où la perpendiculaire au sol passant par A touche le sol est le plus proche : AH = 4. Pour tout autre point M, le triangle AHM est rectangle en H, et AM, son hypoténuse, est plus long.",
        c: "Entre les deux, AM vaut encore plus que 4. Le plus court est pile à l'ombre H, là où l'angle en M est droit : AH = 4.",
      },
    },
    gestes: [
      {
        bouton: "Promener M",
        figure: auSol({ mode: "projete", terrain: 1 }, { depart: 8, alt: "Le sol plat, le poteau, et le point M relié au sommet A ; le compteur donne AM et l'angle en M." }),
        texte: "Glisse M sur le sol et regarde AM. Il raccourcit, puis rallonge : son plus petit, 4, tombe en H, pile sous A, là où le fil fait un angle droit avec le sol. H est le projeté orthogonal de A sur le sol.",
      },
      {
        bouton: "Pythagore le prouve",
        figure: auSol({ mode: "projete", terrain: 1 }, { depart: 5, alt: "Le point M à deux carreaux de H : le triangle AHM est rectangle en H." }),
        texte: "Pour M à 2 de H, le triangle AHM est rectangle en H : AM² = AH² + HM² = 16 + 4 = 20, et AM ≈ 4,47. Dès que M quitte H, HM² s'ajoute : AM est plus long que AH. La distance de A au sol, c'est AH = 4.",
      },
      {
        bouton: "Sur une pente",
        figure: auSol({ mode: "projete", terrain: 2 }, { depart: 1.5, reglages: [{ ...LE_TERRAIN, valeurs: [{ nom: "en pente", valeur: 2 }, { nom: "plat", valeur: 1 }] }], alt: "Un sol en pente : l'ombre du sommet tombe juste en dessous de A, mais le point le plus proche est ailleurs." }),
        texte: "Sur une pente, le soleil met encore l'ombre juste en dessous de A. Mais le point le plus proche n'y est plus : c'est H, au pied de la perpendiculaire à la pente. Le projeté orthogonal se fait toujours à angle droit avec la droite.",
      },
    ],
    aRefaire: "Le soir, pose une lampe juste au-dessus d'une table. Tiens un crayon penché, la pointe sur la table, et regarde l'ombre de son autre bout. Redresse-le, penche-le : l'ombre du crayon est-elle jamais plus longue que le crayon ?",
    defis: [
      {
        type: "atelier",
        consigne: "Le poteau est maintenant sur une pente. Trouve le point M du sol le plus proche du sommet A.",
        figure: auSol({ mode: "projete", terrain: 2 }, { depart: 1, objectif: { corps: "x", mode: "arreter", mesure: { cle: "pied", min: 1 } }, alt: "Le sol en pente, le poteau, le sommet A et le point M qu'on glisse sur la pente." }),
        reussi: "Oui : M est en H, AM = 5, et l'angle en M est droit. Ce n'est pas le point juste sous A : sur une pente, la perpendiculaire penche avec le sol.",
        rate: "Fais grandir l'angle en M jusqu'à 90° : c'est là que AM est le plus court.",
      },
      {
        type: "nombre",
        consigne: "Le sommet d'un mât est à 12 m d'un sol plat. Un câble tendu va du sommet à un point du sol situé à 5 m du pied H de la perpendiculaire. Quelle est la longueur du câble, en mètres ?",
        attendu: 13,
        unite: "m",
        reussi: "Oui : le triangle est rectangle en H. AM² = 12² + 5² = 144 + 25 = 169, et AM = 13 m, plus long que les 12 m de AH.",
        rate: "Le câble est l'hypoténuse du triangle rectangle en H : AM² = AH² + HM².",
        indices: {
          "17": "12 + 5 = 17 serait le chemin qui descend, puis longe le sol. Le câble coupe tout droit : √(12² + 5²) = 13.",
          "12": "12 m, c'est la distance la plus courte, AH. Le câble arrive 5 m plus loin : il est plus long, √(144 + 25) = 13.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sur la pente, l'ombre du sommet tombe en V, juste en dessous de A, et AV = 6,25. La distance de A à la pente vaut-elle 6,25 ?",
        figure: auSol({ mode: "projete", terrain: 2 }, { depart: 1.5, alt: "Le sol en pente : l'ombre V, juste sous A, et le point M posé tout près." }),
        reponses: [
          { id: "a", texte: "Oui : l'ombre tombe tout droit, c'est le plus court" },
          { id: "b", texte: "Non : elle se mesure à angle droit avec la pente, AH = 5" },
          { id: "c", texte: "Oui : une distance au sol se mesure à la verticale" },
        ],
        bonne: "b",
        relectures: {
          a: "Tout droit vers le bas n'est pas à angle droit avec une pente. Le triangle AHV est rectangle en H : AV est son hypoténuse, plus longue que AH = 5. La distance de A à la pente, c'est AH.",
          b: "Oui. La distance d'un point à une droite se mesure sur la perpendiculaire : AH = 5. AV = 6,25 est l'hypoténuse du triangle AHV, rectangle en H. Sur un sol plat, H et l'ombre se confondent ; sur une pente, non.",
          c: "À la verticale, seulement quand le sol est horizontal. Sur la pente, la perpendiculaire penche avec le sol : AH = 5, plus court que AV = 6,25.",
        },
      },
    ],
    mots: [
      { mot: "Le projeté orthogonal", texte: "Le projeté orthogonal du point A sur la droite d est le point H de d tel que (AH) est perpendiculaire à d." },
      { mot: "Le point le plus proche", texte: "Pour tout autre point M de d, le triangle AHM est rectangle en H : AM² = AH² + HM², donc AM est plus long que AH." },
      { mot: "La distance à une droite", texte: "La distance du point A à la droite d, c'est la longueur AH, mesurée sur la perpendiculaire, jamais en biais." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Ajoutée le 14 décembre 2026, au bout de l'île : les cas d'égalité des triangles (la 4e).
  compas13: {
    accroche: [
      "Ton ami doit tracer exactement le même triangle que toi, mais il ne le voit pas.",
      "Tu le lui dictes au téléphone : des longueurs, des angles.",
      "Combien de mesures faut-il lui donner, et lesquelles ?",
    ],
    figure: auTelephone("À gauche, ton triangle ABC, posé sur son côté AB. À droite, le téléphone de ton ami, avec un point d'interrogation : il attend tes mesures, sans voir le triangle."),
    pari: {
      reponses: [
        { id: "a", texte: "Les six : les trois côtés et les trois angles" },
        { id: "b", texte: "Trois, mais pas n'importe lesquelles" },
        { id: "c", texte: "Trois, n'importe lesquelles" },
      ],
      bonne: "b",
      relectures: {
        a: "Les six marchent, mais c'est trop : trois mesures bien choisies fixent déjà tout le reste. Dicte seulement les trois côtés, et regarde : les angles viennent tout seuls.",
        b: "Gagné. Trois mesures suffisent, si elles sont bien choisies : les trois côtés, ou un côté et les deux angles à ses bouts, ou deux côtés et l'angle entre eux. Trois angles, non. Regarde pourquoi.",
        c: "Pas n'importe lesquelles : avec trois angles, ton ami trace un triangle de la bonne forme, mais grand comme il veut. Il faut au moins une longueur, et des mesures bien placées.",
      },
    },
    gestes: [
      {
        bouton: "Dicter les trois côtés",
        figure: troisCotes("Le côté AB de 6 cm. Un arc de 5 cm autour de A et un arc de 4 cm autour de B se croisent deux fois : au-dessus de AB, un triangle plein ; au-dessous, le même en pointillés, retourné."),
        texte: "Tu dictes 6 cm, 5 cm et 4 cm. Ton ami trace [AB] de 6 cm, puis un arc de 5 cm autour de A et un arc de 4 cm autour de B. Les arcs se croisent deux fois : c'est le même triangle, retourné. Les angles, il ne les a pas choisis : ils sont venus tout seuls.",
      },
      {
        bouton: "Dicter un ou deux angles",
        figure: deuxDictees("À gauche, un côté de 6 cm et des angles de 50° et 60° à ses bouts : les demi-droites se croisent en un point. À droite, deux côtés de 5 cm et 4 cm, et l'angle de 70° entre eux."),
        texte: "Un côté et les deux angles à ses bouts : de chaque bout, une demi-droite au rapporteur, et elles ne se croisent qu'en un point. Deux côtés et l'angle entre eux : on trace l'angle, on reporte les deux longueurs, on ferme. Chaque fois, un seul triangle.",
      },
      {
        bouton: "Dicter trois angles",
        figure: troisAngles("Deux triangles aux mêmes angles, 50°, 60° et 70°, coloriés pareil : un petit à gauche, un grand à droite."),
        texte: "Tu dictes 50°, 60° et 70°. Ton ami peut tracer un triangle grand comme un timbre, ou comme un mur : même forme, pas même taille, et ils ne se superposent pas. Le troisième angle ne lui apprend d'ailleurs rien : 180 − 50 − 60 = 70.",
      },
    ],
    aRefaire: "Trace au compas et à la règle un triangle de 6 cm, 5 cm et 4 cm. Dicte ces trois longueurs à quelqu'un, qui le trace sur une autre feuille sans voir le tien. Superposez les deux feuilles contre une vitre, en plein jour : les triangles se recouvrent, quitte à retourner une feuille.",
    defis: [
      {
        type: "cocher",
        consigne: "Au téléphone, quelles dictées permettent à ton ami de tracer un triangle, et un seul ? Coche-les.",
        elements: [
          { id: "a", texte: "7 cm, 5 cm et 4 cm" },
          { id: "b", texte: "[AB] de 6 cm, 50° en A et 60° en B" },
          { id: "c", texte: "Trois angles : 40°, 60° et 80°" },
          { id: "d", texte: "AB = 5 cm, AC = 4 cm et 70° en A" },
          { id: "e", texte: "3 cm, 4 cm et 8 cm" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. Trois côtés ; un côté et les deux angles à ses bouts ; deux côtés et l'angle entre eux : un seul triangle. Trois angles laissent la taille libre, et 3 cm, 4 cm et 8 cm ne ferment pas : 3 + 4 est plus court que 8.",
        rate: "Une dictée suffit quand ton ami n'a plus aucun choix, ni de forme ni de taille. Repense aux trois dictées qui marchent, et vérifie aussi que le triangle existe.",
      },
      {
        type: "nombre",
        consigne: "Tu dictes [AB] de 6 cm, un angle de 40° en A et un angle de 75° en C. Pour tracer au rapporteur, ton ami veut l'angle en B. Combien mesure-t-il ?",
        attendu: 65,
        unite: "°",
        reussi: "Oui : 180 − 40 − 75 = 65°. Avec [AB] et ses deux angles, 40° en A et 65° en B, ton ami trace le triangle. Deux angles et un côté suffisent toujours : le troisième angle s'en déduit.",
        rate: "Les trois angles d'un triangle font 180° : retire de 180 les deux angles dictés.",
        indices: {
          "115": "115, c'est la somme des deux angles dictés. Les trois angles d'un triangle font 180° : il reste 180 − 115.",
          "140": "180 − 40 = 140 : il manque encore l'angle en C. 180 − 40 − 75.",
          "105": "180 − 75 = 105 : il manque encore l'angle en A. 180 − 40 − 75.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Tu dictes : « AB = 6 cm, BC = 4 cm, et l'angle en A mesure 30° ». Trois mesures, dont un angle : ton ami tracera-t-il à coup sûr ton triangle ?",
        figure: dicteePiegee("Le côté AB de 6 cm, et une demi-droite qui part de A en faisant un angle de 30° avec AB. Le point C est quelque part sur cette demi-droite, à 4 cm de B."),
        reponses: [
          { id: "a", texte: "Oui : trois mesures, dont un angle, c'est assez" },
          { id: "b", texte: "Non : l'arc de 4 cm coupe la demi-droite deux fois" },
          { id: "c", texte: "Non : seules trois longueurs fixent un triangle" },
        ],
        bonne: "b",
        relectures: {
          a: "Trace-le : un arc de 4 cm autour de B coupe la demi-droite deux fois, à environ 2,6 cm et 7,8 cm de A. Deux triangles différents : l'angle dicté n'est pas entre les deux côtés dictés.",
          b: "Oui. L'angle de 30° est en A, mais les côtés dictés se rejoignent en B : il n'est pas entre eux. L'arc de 4 cm autour de B coupe la demi-droite à environ 2,6 cm et 7,8 cm de A : deux triangles.",
          c: "Trois longueurs suffisent, mais pas seulement : un côté et ses deux angles, ou deux côtés et l'angle entre eux, marchent aussi. Ici, l'angle n'est pas entre les deux côtés : deux triangles possibles.",
        },
      },
    ],
    mots: [
      { mot: "Des triangles égaux", texte: "Deux triangles qui se superposent, quitte à retourner l'un : mêmes trois côtés, mêmes trois angles." },
      { mot: "Les trois dictées qui suffisent", texte: "Les trois côtés ; un côté et les deux angles à ses bouts ; deux côtés et l'angle entre eux. Chacune ne laisse qu'un triangle." },
      { mot: "Ce qui ne suffit pas", texte: "Trois angles : la forme, sans la taille. Deux côtés et un angle qui n'est pas entre eux : parfois deux triangles." },
    ],
  },

  // ---- Étape 14 (5e, la nuit du 14 décembre 2026) : le parallélogramme -----------------------
  compas14: {
    accroche: [
      "Deux crayons de longueurs différentes, croisés en leur milieu.",
      "Un élastique tendu autour de leurs quatre bouts dessine un quadrilatère.",
      "Si tu tournes l'un des crayons, que devient ce quadrilatère ?",
    ],
    figure: { type: "dessin", vue: [300, 190], alt: "Deux baguettes croisées en leur milieu O, une bleue et une rouge, et l'élastique tendu autour de leurs quatre bouts.", svg: baguettesCroisees(50) },
    pari: {
      reponses: [
        { id: "a", texte: "Il reste toujours un parallélogramme" },
        { id: "b", texte: "Il devient un trapèze dès qu'on tourne" },
        { id: "c", texte: "Il peut devenir n'importe quel quadrilatère" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les crayons sont les diagonales du quadrilatère, et elles se coupent toujours en leur milieu : c'est un parallélogramme, quel que soit l'angle. À angle droit, c'est même un losange.",
        b: "Tourne autant que tu veux : les crayons se coupent toujours en leur milieu. Un quadrilatère dont les diagonales ont le même milieu est un parallélogramme, jamais un simple trapèze.",
        c: "Pas n'importe lequel : les crayons, ses diagonales, se coupent toujours en leur milieu. Le quadrilatère change de forme, mais il reste un parallélogramme ; à angle droit, un losange.",
      },
    },
    gestes: [
      {
        bouton: "Tourner un crayon",
        figure: {
          type: "film",
          vue: [300, 190],
          duree: 6000,
          images: CROISEMENTS.map(([angle]) => baguettesCroisees(angle)),
          legendes: CROISEMENTS.map(([, texte]) => texte),
          alt: "La baguette rouge tourne autour de O, de 25° à 155°. L'élastique dessine à chaque fois un parallélogramme ; à 90°, un losange.",
        },
        texte: "Les crayons sont les diagonales, et elles gardent le même milieu. À chaque angle, l'élastique dessine un parallélogramme : ses côtés opposés sont parallèles. À 90°, ses quatre côtés sont égaux : un losange. Avec deux crayons de même longueur, ce serait un rectangle.",
      },
      {
        bouton: "Faire un demi-tour autour de O",
        figure: { type: "dessin", vue: [300, 190], alt: "Le parallélogramme ABCD, son centre O, le triangle ABO en rouge et le triangle CDO en bleu ; une flèche courbe fait un demi-tour autour de O.", svg: baguettesCroisees(50, { noms: true, demiTour: true }) },
        texte: "Un demi-tour autour de O envoie A sur C et B sur D : le parallélogramme retombe sur lui-même, O est son centre de symétrie. Le triangle rouge se pose sur le bleu : [AB] et [CD] ont la même longueur, comme [BC] et [DA].",
      },
      {
        bouton: "Ranger les quadrilatères",
        figure: {
          type: "tableau",
          entetes: ["Quadrilatère", "Côtés parallèles", "Diagonales"],
          lignes: [["parallélogramme", "deux paires", "même milieu"], ["rectangle", "deux paires", "même milieu"], ["losange", "deux paires", "même milieu"], ["carré", "deux paires", "même milieu"], ["trapèze", "une paire", "pas le même"], ["cerf-volant", "aucune", "pas le même"]],
          alt: "Un tableau : le parallélogramme, le rectangle, le losange et le carré ont deux paires de côtés parallèles et des diagonales de même milieu ; le trapèze et le cerf-volant non.",
        },
        texte: "Le rectangle, le losange et le carré sont des parallélogrammes particuliers. Le trapèze n'a qu'une paire de côtés parallèles, le cerf-volant aucune : leurs diagonales ne se coupent pas en leur milieu.",
      },
    ],
    aRefaire: "Croise deux crayons de longueurs différentes en leur milieu, tiens-les serrés, et tends un élastique autour de leurs quatre bouts. Tourne un crayon : l'élastique dessine toujours un parallélogramme. Pour quel angle obtiens-tu un losange ? Et avec deux crayons de même longueur ?",
    defis: [
      {
        type: "nombre",
        consigne: "ABCD est un parallélogramme : AB = 7 cm et BC = 4 cm. Quel est son périmètre ?",
        attendu: 22,
        unite: "cm",
        reussi: "Oui : ses côtés opposés ont la même longueur, CD = AB = 7 cm et DA = BC = 4 cm. Le périmètre : 7 + 4 + 7 + 4 = 22 cm, ou 2 × (7 + 4).",
        rate: "Un parallélogramme a quatre côtés, et ses côtés opposés ont la même longueur : CD = AB et DA = BC.",
        indices: {
          "11": "Tu as ajouté deux côtés seulement. Un parallélogramme en a quatre : deux de 7 cm, deux de 4 cm.",
          "28": "4 × 7 : seuls [AB] et [CD] mesurent 7 cm ; [BC] et [DA], 4 cm.",
          "16": "4 × 4 : seuls [BC] et [DA] mesurent 4 cm ; [AB] et [CD], 7 cm.",
          "14": "Tu as compté [AB] et [CD]. Il manque [BC] et [DA], 4 cm chacun.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les quadrilatères qui sont toujours des parallélogrammes.",
        elements: [
          { id: "a", texte: "Un rectangle" },
          { id: "b", texte: "Un trapèze" },
          { id: "c", texte: "Un losange" },
          { id: "d", texte: "Un cerf-volant" },
          { id: "e", texte: "Un carré" },
          { id: "f", texte: "Un quadrilatère dont les diagonales ont le même milieu" },
        ],
        bonnes: ["a", "c", "e", "f"],
        reussi: "Oui : le rectangle, le losange et le carré ont leurs côtés opposés parallèles. Et des diagonales de même milieu suffisent : c'est la propriété des baguettes croisées. Le trapèze et le cerf-volant n'y arrivent pas.",
        rate: "Cherche ceux dont les côtés opposés sont parallèles deux à deux, ou dont les diagonales se coupent en leur milieu.",
      },
      {
        type: "choix",
        consigne: "Le piège. Un quadrilatère a deux côtés opposés de même longueur. Est-ce forcément un parallélogramme ?",
        reponses: [
          { id: "a", texte: "Oui : deux côtés opposés égaux suffisent" },
          { id: "b", texte: "Non : un trapèze peut en avoir aussi" },
          { id: "c", texte: "Oui, si ses diagonales ont la même longueur" },
        ],
        bonne: "b",
        relectures: {
          a: "Non : un trapèze isocèle, comme un abat-jour vu de côté, a deux côtés opposés égaux, penchés l'un vers l'autre. Ses deux autres côtés sont parallèles mais de longueurs différentes : ce n'est pas un parallélogramme.",
          b: "Oui. Un trapèze isocèle a deux côtés opposés de même longueur sans être un parallélogramme : ses diagonales ne se coupent pas en leur milieu. Il faut deux paires de côtés opposés égaux, ou des diagonales de même milieu.",
          c: "Le trapèze isocèle a justement des diagonales de même longueur, et deux côtés opposés égaux : ce n'est pas un parallélogramme. Ce qui compte, c'est que les diagonales aient le même milieu, pas la même longueur.",
        },
      },
    ],
    mots: [
      { mot: "Le parallélogramme", texte: "Un quadrilatère dont les côtés opposés sont parallèles. Ses côtés opposés ont aussi la même longueur, et ses diagonales se coupent en leur milieu." },
      { mot: "Le centre de symétrie", texte: "Le point où se coupent les diagonales. Un demi-tour autour de lui pose le parallélogramme exactement sur lui-même." },
      { mot: "Les parallélogrammes particuliers", texte: "Le rectangle a un angle droit, le losange quatre côtés égaux, le carré les deux à la fois." },
    ],
  },

  // ---- Étape 15 (5e) : les angles alternes-internes et correspondants -------------------------
  compas15: {
    accroche: [
      "Une rue toute droite coupe deux avenues parallèles.",
      "Au premier carrefour, l'angle entre la rue et l'avenue mesure 65°.",
      "Au second carrefour, à la même place, combien mesure l'angle ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 190],
      alt: "Deux avenues parallèles et une rue en biais qui les coupe. Au premier carrefour, l'angle de 65° est marqué ; au second, à la même place, un point d'interrogation.",
      svg: parallelesEtSecante() + secteur(P1, 26, 0, PENTE, "rouge") + mot([P1[0] + 44, P1[1] - 6], "65°", "gras rouge") + secteur(P2, 26, 0, PENTE, "c") + mot([P2[0] + 44, P2[1] - 6], "?", "gras") + mot([50, HAUT - 10], "avenue", "petit doux") + mot([50, BAS - 10], "avenue", "petit doux") + mot([P1[0] + 30, 20], "rue", "petit doux"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "65° aussi" },
        { id: "b", texte: "115°" },
        { id: "c", texte: "On ne peut pas savoir sans mesurer" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Fais glisser l'avenue du haut le long de la rue jusqu'à celle du bas : elle reste parallèle, l'angle ne bouge pas. Deux angles à la même place à chaque carrefour sont correspondants : égaux.",
        b: "115°, c'est l'angle voisin, de l'autre côté de la rue : 180 − 65. À la même place, l'angle est celui du premier carrefour, 65°, parce que les avenues sont parallèles.",
        c: "Le parallélisme suffit : fais glisser l'avenue du haut le long de la rue jusqu'à celle du bas, elle s'y pose sans tourner. L'angle à la même place mesure donc 65°, sans rien mesurer.",
      },
    },
    gestes: [
      {
        bouton: "Faire glisser le carrefour",
        figure: {
          type: "film",
          vue: [300, 190],
          duree: 5000,
          images: [0, 1, 2, 3, 4].map(imageDuGlissement),
          legendes: ["65° au premier carrefour", "on glisse la droite le long de la rue", "elle reste parallèle", "l'angle ne change pas", "au second carrefour : 65°"],
          alt: "Une droite rouge, parallèle aux avenues, glisse le long de la rue du premier carrefour jusqu'au second, en emportant son angle de 65°.",
        },
        texte: "La droite rouge glisse le long de la rue sans tourner : elle reste parallèle aux avenues, et son angle avec la rue reste 65°. Au second carrefour, elle se pose sur l'avenue. Deux angles à la même place à chaque carrefour, en forme de F : des angles correspondants, égaux.",
      },
      {
        bouton: "Faire un demi-tour entre les carrefours",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "Les deux angles en Z, entre les avenues, de part et d'autre de la rue, en rouge ; une flèche courbe fait un demi-tour autour du milieu M des deux carrefours.",
          svg: parallelesEtSecante() + secteur(P1, 26, 180, 180 + PENTE, "rouge") + secteur(P2, 26, 0, PENTE, "rouge") + point([dixieme((P1[0] + P2[0]) / 2), (HAUT + BAS) / 2]) + mot([dixieme((P1[0] + P2[0]) / 2) + 18, (HAUT + BAS) / 2 + 5], "M", "gras") + `<path class="t t-accent epais" d="M${P1[0] - 60} ${HAUT}L${P1[0]} ${HAUT}L${P2[0]} ${BAS}L${P2[0] + 60} ${BAS}"/>`,
        },
        texte: "Un demi-tour autour de M, le milieu entre les deux carrefours, envoie chaque avenue sur l'autre et la rue sur elle-même. L'angle rouge du haut tombe sur celui du bas. Entre les avenues, de part et d'autre de la rue, en forme de Z : des angles alternes-internes, égaux.",
      },
      {
        bouton: "Prouver les 180°",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "Un triangle ABC, ses angles en rouge, bleu et vert. Par C passe la parallèle à (AB) : en C, un angle rouge et un angle bleu, alternes-internes avec ceux de A et de B, entourent le vert.",
          svg: (() => {
            const A = [70, 170], C = vers(A, (160 * sin(50)) / sin(60), 70);
            return triangle(70, 50, { ax: 70, bx: 230, y: 170, rayon: 24, noms: ["A", "B", "C"] }) + trait([C[0] - 110, C[1]], [C[0] + 110, C[1]], "t t-accent epais") + secteur(C, 24, 180, 250, "rouge") + secteur(C, 24, 310, 360, "bleu");
          })(),
        },
        texte: "Trace par C la parallèle à (AB). L'angle rouge en C et l'angle en A sont alternes-internes : égaux. Pareil pour les bleus, avec B. En C, rouge, vert et bleu forment un angle plat, 180° : les trois angles du triangle aussi.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, les lignes sont parallèles. Trace à la règle une droite en biais qui en coupe plusieurs, puis mesure au rapporteur l'angle qu'elle fait avec chaque ligne, toujours du même côté : tous pareils. Puis les angles en Z : pareils aussi.",
    defis: [
      {
        type: "nombre",
        consigne: "Deux droites parallèles sont coupées par une sécante. Un des angles aigus mesure 72°. Combien mesure chacun des angles obtus ?",
        attendu: 108,
        unite: "°",
        reussi: "Oui : 180 − 72 = 108°. Les quatre angles aigus mesurent 72°, les quatre obtus 108°, et chaque obtus forme un angle plat avec son voisin aigu.",
        rate: "Un angle obtus est le voisin d'un angle aigu sur la même droite : à eux deux, ils forment un angle plat, 180°.",
        indices: {
          "72": "Les angles aigus sont tous égaux, à 72°. Un angle obtus est le voisin d'un aigu sur une même droite : à eux deux, un angle plat.",
          "288": "360 − 72 : mais deux angles voisins sur une droite forment un angle plat, 180°, pas un tour complet.",
          "18": "90 − 72 : deux voisins sur une droite ne font pas un angle droit, mais un angle plat, 180°.",
          "36": "Tu as pris la moitié de 72. Un angle obtus et son voisin aigu forment un angle plat : 180 − 72.",
        },
      },
      {
        type: "cocher",
        consigne: "Deux droites parallèles sont coupées par une sécante. Coche les phrases toujours vraies.",
        elements: [
          { id: "a", texte: "Deux angles alternes-internes sont égaux" },
          { id: "b", texte: "Deux angles correspondants sont égaux" },
          { id: "c", texte: "Deux angles alternes-internes font 90°" },
          { id: "d", texte: "Deux angles voisins sur la même droite font 180° à eux deux" },
          { id: "e", texte: "Les huit angles sont égaux" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui : alternes-internes égaux, correspondants égaux, et deux voisins sur une droite forment un angle plat. Les huit angles ne sont égaux, à 90°, que si la sécante est perpendiculaire.",
        rate: "Pense au Z et au F : les angles qui s'y répondent sont égaux. Et deux voisins sur une même droite forment un angle plat.",
      },
      {
        type: "choix",
        consigne: "Le piège. Une sécante coupe deux droites. Deux angles alternes-internes mesurent 70° et 71°. Ces droites sont-elles parallèles ?",
        reponses: [
          { id: "a", texte: "Oui, presque : 1° de différence ne compte pas" },
          { id: "b", texte: "Non : prolongées, elles finissent par se couper" },
          { id: "c", texte: "On ne peut rien dire sans les prolonger" },
        ],
        bonne: "b",
        relectures: {
          a: "En géométrie, presque ne suffit pas : des angles alternes-internes de 70° et de 71° ne sont pas égaux, donc les droites ne sont pas parallèles. Prolongées, elles se croisent, peut-être loin de la feuille, mais elles se croisent.",
          b: "Oui. Des droites sont parallèles exactement quand leurs angles alternes-internes sont égaux. À 70° et 71°, ils ne le sont pas : en prolongeant les droites assez loin, on finit par trouver leur point commun.",
          c: "Les angles suffisent, sans rien prolonger : des droites sont parallèles exactement quand leurs angles alternes-internes sont égaux. 70° et 71° ne le sont pas : les droites se coupent quelque part.",
        },
      },
    ],
    mots: [
      { mot: "La sécante", texte: "Une droite qui en coupe deux autres. Elle fait quatre angles à chaque carrefour, huit en tout." },
      { mot: "Alternes-internes", texte: "Deux angles entre les deux droites, de part et d'autre de la sécante : ils dessinent un Z. Égaux si les droites sont parallèles, et seulement dans ce cas." },
      { mot: "Correspondants", texte: "Deux angles à la même place à chaque carrefour : ils dessinent un F. Égaux si les droites sont parallèles, et seulement dans ce cas." },
    ],
  },

  // ---- Étape 16 (5e) : les hauteurs d'un triangle ---------------------------------------------
  compas16: {
    accroche: [
      "Un triangle de carton : pour son aire, base × hauteur ÷ 2.",
      "Mais il a trois côtés : trois bases possibles, chacune avec sa hauteur.",
      "Les trois calculs donnent-ils la même aire ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 190],
      alt: "Un triangle ABC dont les trois côtés sont en couleur : rouge, bleu et vert. Chacun peut servir de base.",
      svg: poly([TA, TB, TC], "c") + trait(TA, TB, "t t-rouge epais") + trait(TB, TC, "t t-bleu epais") + trait(TC, TA, "t t-vert epais") + nomsDuTriangle() + mot([150, 184], "trois côtés, trois bases", "petit doux"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui, toujours la même aire" },
        { id: "b", texte: "Non : la plus grande base donne la plus grande aire" },
        { id: "c", texte: "Seulement si le triangle est équilatéral" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. L'aire du carton ne dépend pas de la façon de la calculer. Une grande base va avec une petite hauteur, une petite base avec une grande : base × hauteur ÷ 2 donne toujours le même nombre.",
        b: "La plus grande base a la plus petite hauteur : les deux se compensent exactement. Le carton ne change pas selon le côté que tu poses en bas : son aire non plus.",
        c: "Pour tous les triangles : l'aire est celle du carton, quel que soit le côté qu'on appelle la base. Une base plus longue va avec une hauteur plus courte, et base × hauteur ÷ 2 ne bouge pas.",
      },
    },
    gestes: [
      {
        bouton: "Tracer une hauteur",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "Le triangle ABC. Du sommet C, un trait rouge tombe à angle droit sur le côté [AB] : la hauteur issue de C. [AB] est sa base.",
          svg: imageDesHauteurs(1) + mot([PIED_C[0] - 36, 112], "hauteur", "petit rouge") + mot([100, 182], "base", "petit"),
        },
        texte: "La hauteur issue de C part du sommet C et tombe d'aplomb sur le côté d'en face, [AB] : elle le coupe à angle droit. Avec [AB] pour base, l'aire du triangle est AB × cette hauteur ÷ 2, la moitié du rectangle qui l'entoure.",
      },
      {
        bouton: "Tracer les trois hauteurs",
        figure: {
          type: "film",
          vue: [300, 190],
          duree: 4500,
          images: [1, 2, 3].map(imageDesHauteurs),
          legendes: ["la hauteur issue de C", "puis celle issue de A", "la troisième passe par H"],
          alt: "Les hauteurs du triangle ABC apparaissent une à une : celle issue de C, puis celle issue de A, puis celle issue de B, qui passe par leur point commun H.",
        },
        texte: "Chaque sommet a sa hauteur, qui tombe à angle droit sur le côté d'en face. Les trois se croisent en un même point, H, l'orthocentre du triangle. Ici, le triangle a trois angles aigus : H est à l'intérieur.",
      },
      {
        bouton: "Changer de base",
        figure: {
          type: "tableau",
          entetes: ["Base", "Hauteur", "Base × hauteur ÷ 2"],
          lignes: [["10 cm", "4,8 cm", "24 cm²"], ["8 cm", "6 cm", "24 cm²"], ["6 cm", "8 cm", "24 cm²"]],
          alt: "Un tableau pour un triangle de côtés 6, 8 et 10 cm : base 10 cm et hauteur 4,8 cm, base 8 cm et hauteur 6 cm, base 6 cm et hauteur 8 cm ; à chaque fois, 24 cm².",
        },
        texte: "Un triangle de côtés 6 cm, 8 cm et 10 cm. Pour chaque côté pris comme base, la hauteur change, mais base × hauteur ÷ 2 donne toujours 24 cm². L'aire ne dépend pas du côté qu'on choisit.",
      },
    ],
    aRefaire: "Avec un adulte pour les ciseaux, découpe un triangle dans du carton fin. Trace ses trois hauteurs à l'équerre : pose l'angle droit sur un côté et fais glisser jusqu'au sommet d'en face. Se croisent-elles en un point ? Mesure chaque côté et sa hauteur à la règle : les trois aires sont-elles égales ?",
    defis: [
      {
        type: "nombre",
        consigne: "Un triangle a un côté de 12 cm, et la hauteur qui tombe sur ce côté mesure 5 cm. Quelle est son aire ?",
        attendu: 30,
        unite: "cm²",
        reussi: "Oui : 12 × 5 ÷ 2 = 30 cm², la moitié du rectangle de 12 cm sur 5 cm qui l'entoure.",
        rate: "L'aire d'un triangle, c'est base × hauteur ÷ 2 : la moitié d'un rectangle de mêmes base et hauteur.",
        indices: {
          "60": "Tu as oublié de diviser par 2 : un triangle, c'est la moitié d'un rectangle de mêmes base et hauteur.",
          "17": "Tu as ajouté. L'aire, c'est base × hauteur ÷ 2.",
          "8.5": "Tu as fait (12 + 5) ÷ 2. L'aire multiplie la base par la hauteur, puis divise par 2.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les phrases vraies sur les hauteurs d'un triangle.",
        elements: [
          { id: "a", texte: "Une hauteur passe par un sommet" },
          { id: "b", texte: "Une hauteur coupe le côté opposé, ou son prolongement, à angle droit" },
          { id: "c", texte: "Une hauteur passe par le milieu du côté opposé" },
          { id: "d", texte: "Les trois hauteurs se croisent en un même point" },
          { id: "e", texte: "Les hauteurs sont toujours à l'intérieur du triangle" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. Une hauteur part d'un sommet et tombe d'aplomb sur le côté d'en face, ou sur son prolongement ; les trois se croisent en un point. La droite qui coupe un côté en son milieu, à angle droit, c'est la médiatrice.",
        rate: "Une hauteur part d'un sommet, à angle droit avec le côté d'en face. Le milieu du côté, c'est l'affaire de la médiatrice.",
      },
      {
        type: "choix",
        consigne: "Le piège. Dans un triangle qui a un angle obtus, où se croisent ses trois hauteurs ?",
        reponses: [
          { id: "a", texte: "À l'intérieur du triangle, comme toujours" },
          { id: "b", texte: "À l'extérieur du triangle" },
          { id: "c", texte: "Nulle part : elles ne se croisent pas" },
        ],
        bonne: "b",
        relectures: {
          a: "Pas toujours. Dans un triangle obtus, deux hauteurs tombent sur le prolongement d'un côté, hors du triangle : les trois droites se croisent dehors, au-delà du sommet de l'angle obtus.",
          b: "Oui. Dans un triangle obtus, deux hauteurs tombent sur le prolongement d'un côté. Les trois droites se croisent quand même en un point, mais hors du triangle. Dans un triangle rectangle, c'est le sommet de l'angle droit.",
          c: "Elles se croisent toujours, toutes les trois au même point. Dans un triangle obtus, ce point est hors du triangle : il faut prolonger les hauteurs pour le trouver.",
        },
      },
    ],
    mots: [
      { mot: "La hauteur", texte: "La droite qui passe par un sommet et coupe le côté opposé, ou son prolongement, à angle droit. Sa longueur, du sommet au côté, sert à calculer l'aire." },
      { mot: "L'orthocentre", texte: "Le point où se croisent les trois hauteurs d'un triangle : dedans si le triangle a trois angles aigus, dehors s'il a un angle obtus." },
      { mot: "Hauteur ou médiatrice ?", texte: "La hauteur part d'un sommet ; la médiatrice d'un côté passe par son milieu. Toutes les deux coupent le côté à angle droit." },
    ],
  },
};
