/*
  LE MONDE DU REPÈRE (9 décembre 2026, pour « La carte au trésor » et « Règle et compas », au lycée)
  =================================================================================================
  Le quatrième monde du lycée. Il porte quatre étapes de seconde : tresor7 (« Les rails »),
  tresor11 (« La flèche étirée »), tresor12 (« La droite en trois nombres ») et compas12
  (« L'ombre au pied du mur »). Un monde sans moteur, comme les autres mondes à curseur : le
  premier corps est un CURSEUR, le compteur écrit en haut à droite, le dessin montre. Ici, le
  curseur ne glisse pas sous le dessin : il est DANS le quadrillage, on le prend à la main.
  Quatre modes :

    rails   (tresor7)  : deux rails, chacun porté par un vecteur. Le premier, u, est fixe ; on
                 traîne la pointe du second, v = (6 ; y), vers le haut ou vers le bas. Le
                 compteur calcule le déterminant xy′ − x′y. Nul : les rails sont parallèles, v
                 est un multiple de u. Sinon, il dit où les rails se croisent, même très loin ;
    etirer  (tresor11) : le vecteur u = (3 ; 2) multiplié par k, de −2 à 3. On traîne la pointe
                 de la flèche ku, qui reste sur la droite de u. Ses coordonnées (3k ; 2k), sa
                 longueur par Pythagore, le petit escalier « 3k à droite, 2k en haut » ;
    droite  (tresor12) : une droite par son équation ax + by + c = 0, et son vecteur directeur
                 (−b ; a). On monte un point M sur la verticale x = 6 ; le compteur remplace x
                 et y dans l'équation : 0, M est sur la droite ; autre chose, il n'y est pas ;
    projete (compas12) : un sol (plat ou en pente), un poteau penché, son sommet A, le soleil
                 tout en haut. On promène M sur le sol : AM s'allonge ou raccourcit ; au plus
                 court, l'angle en M est droit, M est le projeté orthogonal H de A. Sur la pente,
                 le point juste en dessous de A n'est PAS le plus proche.

  Tous les nombres du quadrillage sont des « unités » (un carreau) ; versLaVue les change en
  pixels. Le curseur n'a pas d'état : tout se lit dans sa position (pas d'etatDeDepart).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, CUIVRE, auCran, texteAuHalo } from "./commun.js";
import { ecrire } from "./fonctions.js";

const MODES = ["rails", "etirer", "droite", "projete"];
// Les clés de réglage sont propres à ce monde (VALEURS_PAR_DEFAUT met ensemble celles de tous les mondes).
const REGLAGES = { rails: ["rail"], etirer: [], droite: ["equation"], projete: ["terrain"] };
const DEFAUTS = { rails: { rail: 1 }, etirer: {}, droite: { equation: 1 }, projete: { terrain: 1 } };
const BORNES = { rail: [1, 3], equation: [1, 3], terrain: [1, 2] };
// Les noms d'une valeur de réglage tiennent en 14 signes (le contrôleur de l'atelier le vérifie).
const VALEURS = {
  rail: [{ nom: "u (2 ; 3)", valeur: 1 }, { nom: "u (3 ; 1)", valeur: 2 }, { nom: "u (4 ; 3)", valeur: 3 }],
  equation: [{ nom: "2x − 3y + 3", valeur: 1 }, { nom: "4x − 6y + 6", valeur: 2 }, { nom: "x − 3", valeur: 3 }],
  terrain: [{ nom: "plat", valeur: 1 }, { nom: "en pente", valeur: 2 }],
};
// Ce qu'un objectif de fiche peut exiger, mode par mode.
const MESURABLES = { rails: ["x", "det", "paralleles"], etirer: ["x", "vx", "vy", "longueur"], droite: ["x", "valeur", "dessus"], projete: ["x", "am", "angle", "pied"] };

// Les couleurs du dessin qui ne sont pas celles de l'île.
const DOUX = "#e6e2d8";             // le quadrillage
const GRIS = "#a9a49a";             // les rails, les traits en pointillés
const TERRE = "#ece3d0";            // le sol, sous la ligne du sol
const BOIS = "#6e4b2a";             // le poteau penché : un brun sombre, pour ne pas le confondre avec le fil

// ---- Le quadrillage de chaque mode ----------------------------------------------------------
// Les nombres qu'il montre (x de xmin à xmax, y de ymin à ymax), la taille d'un carreau en pixels
// (U), et la place, dans la vue, du coin en haut à gauche. Chaque quadrillage tient entre les
// lignes du compteur (en haut) et le bas de la vue, centré en largeur.
export const QUADRILLAGES = {
  rails: { xmin: 0, xmax: 13, ymin: 0, ymax: 10, U: 16, gauche: 56, haut: 70 },
  etirer: { xmin: -7, xmax: 10, ymin: -5, ymax: 7, U: 14, gauche: 41, haut: 66, auBord: true },   // auBord : les nombres au bord, pour laisser les axes à l'escalier
  droite: { xmin: -1, xmax: 9, ymin: -1, ymax: 8, U: 18, gauche: 70, haut: 68 },
  projete: { xmin: -1, xmax: 9, ymin: -1, ymax: 8, U: 18, gauche: 70, haut: 68 },
};
/**
 * La place dans la vue d'un point du quadrillage.
 * Reçoit : Q, un quadrillage ; x, y, en unités.  Renvoie : { x, y }, en pixels.
 */
export function versLaVue(Q, x, y) {
  return { x: Q.gauche + (x - Q.xmin) * Q.U, y: Q.haut + (Q.ymax - y) * Q.U };
}
// Un vecteur écrit avec ses coordonnées : « (4,5 ; 3) ».
export const coordonnees = (x, y) => "(" + ecrire(x) + " ; " + ecrire(y) + ")";
// Le produit en croix de deux vecteurs, xy′ − x′y : le déterminant.
export const determinant = ([x, y], [x2, y2]) => x * y2 - x2 * y;

// ---- Les rails (tresor7) --------------------------------------------------------------------
// Le premier rail part de A(0 ; 0), porté par u ; le second part de B(6 ; 0), porté par v = (6 ; y).
export const RAILS = { 1: [2, 3], 2: [3, 1], 3: [4, 3] };
const A_DU_RAIL = [0, 0], B_DU_RAIL = [6, 0];

// ---- La flèche étirée (tresor11) --------------------------------------------------------------
export const U_ETIRE = [3, 2];

// ---- Les droites (tresor12) -------------------------------------------------------------------
// Chaque équation : ses trois nombres a, b, c, son écriture, et le point d'où part la flèche de
// son vecteur directeur (−b ; a). Les deux premières décrivent la même droite.
export const EQUATIONS = {
  1: { a: 2, b: -3, c: 3, ecrit: "2x − 3y + 3 = 0", depart: [0, 1] },
  2: { a: 4, b: -6, c: 6, ecrit: "4x − 6y + 6 = 0", depart: [0, 1] },
  3: { a: 1, b: 0, c: -3, ecrit: "x − 3 = 0", depart: [3, 1] },
};
const X_DE_M = 6;                     // le point M monte sur la verticale x = 6
/**
 * Le calcul posé de ax + by + c pour le point (x ; y), sans les termes nuls : « 2 × 6 − 3 × 4 + 3 ».
 * Reçoit : E, une équation ; x, y.  Renvoie : le texte.
 */
export function calculPose(E, x, y) {
  const termes = [];
  if (E.a !== 0) termes.push([E.a, Math.abs(E.a) === 1 ? ecrire(x) : ecrire(Math.abs(E.a)) + " × " + ecrire(x)]);
  if (E.b !== 0) termes.push([E.b, Math.abs(E.b) === 1 ? ecrire(y) : ecrire(Math.abs(E.b)) + " × " + ecrire(y)]);
  if (E.c !== 0) termes.push([E.c, ecrire(Math.abs(E.c))]);
  return termes.map(([signe, texte], rang) => (rang === 0 ? (signe < 0 ? "−" : "") + texte : (signe < 0 ? " − " : " + ") + texte)).join("");
}

// ---- Le projeté orthogonal (compas12) -----------------------------------------------------
// Chaque sol : son origine O et sa direction d (une longueur de 1), le sommet A du poteau, la
// place du pied du poteau sur le sol (t, la distance à O), et les bornes du curseur. M = O + t d.
// Sur le sol plat, H = (3 ; 0) et AH = 4 ; le poteau mesure 5 (un triangle 3, 4, 5). Sur la
// pente (direction (4 ; 3) ÷ 5), H = (4 ; 3) et AH = 5 ; le point juste en dessous de A est (1 ; 0,75).
export const TERRAINS = {
  1: { O: [0, 0], d: [1, 0], A: [3, 4], pied: 6, de: 0, a: 9 },
  2: { O: [0, 0], d: [0.8, 0.6], A: [1, 7], pied: 8, de: 0, a: 10 },
};
/**
 * Le projeté orthogonal de A sur un sol : la place tH de H (sa distance à O), la distance AH,
 * et la place tV du point du sol juste en dessous de A (là où tombe l'ombre d'un soleil à la verticale).
 * Reçoit : T, un sol.  Renvoie : { tH, AH, tV }.
 */
export function projete(T) {
  const OA = [T.A[0] - T.O[0], T.A[1] - T.O[1]];
  const tH = OA[0] * T.d[0] + OA[1] * T.d[1];          // le produit scalaire OA · d
  const AH = Math.abs(determinant(T.d, OA));             // la distance de A à la droite
  const tV = (T.A[0] - T.O[0]) / T.d[0];                 // le point du sol de même abscisse que A
  return { tH, AH, tV };
}
const pointDuSol = (T, t) => [T.O[0] + t * T.d[0], T.O[1] + t * T.d[1]];

// ---- La fenêtre, le curseur et ses crans --------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
/**
 * Ce que parcourt le curseur : la valeur au début, à la fin, et le pas d'un cran.
 * Reçoit : r, les réglages ; mode.  Renvoie : { de, a, pas }.
 */
export function fenetre(r, mode) {
  if (mode === "rails") return { de: 0, a: 10, pas: 0.5 };        // le y de v
  if (mode === "etirer") return { de: -2, a: 3, pas: 0.5 };       // le nombre k
  if (mode === "droite") return { de: 0, a: 8, pas: 0.5 };        // le y de M
  const T = TERRAINS[r.terrain];
  return { de: T.de, a: T.a, pas: 0.5 };                          // la place de M sur le sol
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
export function valeurDuCurseur(r, mode, s) {
  const e = fenetre(r, mode);
  return e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
}
export const sDeLaValeur = (r, mode, v) => { const e = fenetre(r, mode); return (v - e.de) / (e.a - e.de); };
// Le point du quadrillage que montre une valeur du curseur : la pointe de v, de ku, le point M.
function pointDuCurseur(r, mode, v) {
  if (mode === "rails") return [B_DU_RAIL[0] + 6, v];
  if (mode === "etirer") return [v * U_ETIRE[0], v * U_ETIRE[1]];
  if (mode === "droite") return [X_DE_M, v];
  return pointDuSol(TERRAINS[r.terrain], v);
}
// L'axe du curseur : un segment du quadrillage, de la première valeur à la dernière. Le point
// dépend de la valeur de façon affine : la place sur le segment suit la valeur, cran par cran.
function geometrie(r, mode) {
  const Q = QUADRILLAGES[mode], e = fenetre(r, mode);
  return { depart: versLaVue(Q, ...pointDuCurseur(r, mode, e.de)), fin: versLaVue(Q, ...pointDuCurseur(r, mode, e.a)) };
}
function ajuster(r, mode, s) { return auCran(s, crans(fenetre(r, mode))); }
/**
 * Où poser le curseur dans une fiche : le point du quadrillage qui montre la valeur voulue.
 * Reçoit : donnee ({ mode, … }) ; valeur.  Renvoie : { x, y }, en pixels.
 */
export function departDuCurseur(donnee, valeur) {
  const r = regler(donnee), p = versLaVue(QUADRILLAGES[donnee.mode], ...pointDuCurseur(r, donnee.mode, valeur));
  return { x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 };
}

// ---- Les mesures ------------------------------------------------------------------------
// Un nombre « à peu près » : « = 5 » s'il tombe juste au centième, « ≈ 4,47 » sinon.
const egalOuEnviron = (v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? "= " : "≈ ") + ecrire(v);
function mesures(r, mode, s) {
  const v = valeurDuCurseur(r, mode, s);
  if (mode === "rails") {
    const u = RAILS[r.rail], w = [6, v], det = determinant(u, w), paralleles = Math.abs(det) < 1e-9 ? 1 : 0;
    // Où les rails se croisent : A + s u = B + t w ; le produit en croix donne s = (AB × w) ÷ (u × w).
    let troisieme;
    if (paralleles) troisieme = "parallèles : v = " + ecrire(6 / u[0]) + " u";
    else {
      const AB = [B_DU_RAIL[0] - A_DU_RAIL[0], B_DU_RAIL[1] - A_DU_RAIL[1]], k = determinant(AB, w) / det;
      troisieme = "ils se croisent en " + coordonnees(A_DU_RAIL[0] + k * u[0], A_DU_RAIL[1] + k * u[1]);
    }
    return { x: v, det, paralleles, lignes: ["u " + coordonnees(...u) + "   v " + coordonnees(...w), ecrire(u[0]) + " × " + ecrire(v) + " − 6 × " + ecrire(u[1]) + " = " + ecrire(det), troisieme] };
  }
  if (mode === "etirer") {
    const vx = v * U_ETIRE[0], vy = v * U_ETIRE[1], longueur = Math.hypot(vx, vy);
    const troisieme = v === 0 ? "longueur 0 : la flèche nulle" : "longueur √(" + ecrire(Math.abs(vx)) + "² + " + ecrire(Math.abs(vy)) + "²) " + egalOuEnviron(longueur);
    return { x: v, vx, vy, longueur, lignes: ["k = " + ecrire(v), ecrire(v) + " × (3 ; 2) = " + coordonnees(vx, vy), troisieme] };
  }
  if (mode === "droite") {
    const E = EQUATIONS[r.equation], valeur = E.a * X_DE_M + E.b * v + E.c, dessus = Math.abs(valeur) < 1e-9 ? 1 : 0;
    return { x: v, valeur, dessus, lignes: [E.ecrit, "M" + coordonnees(X_DE_M, v) + " : " + calculPose(E, X_DE_M, v) + " = " + ecrire(valeur), dessus ? "M est sur la droite" : "M n'est pas sur la droite"] };
  }
  // Le projeté : AM par Pythagore dans le triangle AHM, rectangle en H ; l'angle en M, entre MA et le sol.
  const { tH, AH } = projete(TERRAINS[r.terrain]), HM = Math.abs(v - tH), am = Math.hypot(AH, HM);
  const angle = Math.round((Math.atan2(AH, HM) * 180) / Math.PI), pied = HM < 1e-9 ? 1 : 0;
  const lignes = ["AM " + egalOuEnviron(am), "angle en M : " + angle + "°"];
  if (pied) lignes.push("M est en H : le plus court");
  return { x: v, am, angle, pied, lignes };
}

// ---- Le dessin : le quadrillage, les droites, le curseur ------------------------------------
function quadrillage(ctx, Q) {
  const P = (x, y) => versLaVue(Q, x, y), coin = P(Q.xmin, Q.ymax), autre = P(Q.xmax, Q.ymin);
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(coin.x, coin.y, autre.x - coin.x, autre.y - coin.y);
  ctx.strokeStyle = DOUX; ctx.lineWidth = 1;
  for (let x = Q.xmin; x <= Q.xmax; x++) { ctx.beginPath(); ctx.moveTo(P(x, 0).x, coin.y); ctx.lineTo(P(x, 0).x, autre.y); ctx.stroke(); }
  for (let y = Q.ymin; y <= Q.ymax; y++) { ctx.beginPath(); ctx.moveTo(coin.x, P(0, y).y); ctx.lineTo(autre.x, P(0, y).y); ctx.stroke(); }
  // Les deux axes, et un nombre tous les deux carreaux.
  const o = P(0, 0);
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(coin.x, o.y); ctx.lineTo(autre.x, o.y); ctx.moveTo(o.x, coin.y); ctx.lineTo(o.x, autre.y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "9px system-ui, sans-serif";
  // Les nombres longent les axes ; ou, si le quadrillage le demande (auBord), son bord du bas et
  // son bord de gauche : le long des axes, ils gêneraient les nombres de la figure (l'escalier de ku).
  const ligneDesX = Q.auBord ? autre.y : o.y, colonneDesY = Q.auBord ? coin.x : o.x;
  ctx.textAlign = "center";
  for (let x = Q.xmin; x <= Q.xmax; x++) if ((Q.auBord || x !== 0) && x % 2 === 0) ctx.fillText(ecrire(x), P(x, 0).x, ligneDesX + 11);
  ctx.textAlign = "right";
  for (let y = Q.ymin; y <= Q.ymax; y++) if ((Q.auBord || y !== 0) && y % 2 === 0) ctx.fillText(ecrire(y), colonneDesY - 3, P(0, y).y + 3);
  if (!Q.auBord) ctx.fillText("0", o.x - 3, o.y + 11);
  ctx.restore();
}
// Une droite entière, par un point et une direction, coupée aux bords du quadrillage.
function droiteEntiere(ctx, Q, [x, y], [dx, dy], teinte, { epaisseur = 2, tirets = null } = {}) {
  const coin = versLaVue(Q, Q.xmin, Q.ymax), autre = versLaVue(Q, Q.xmax, Q.ymin);
  const a = versLaVue(Q, x - 100 * dx, y - 100 * dy), b = versLaVue(Q, x + 100 * dx, y + 100 * dy);
  ctx.save();
  ctx.beginPath(); ctx.rect(coin.x, coin.y, autre.x - coin.x, autre.y - coin.y); ctx.clip();
  ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; if (tirets) ctx.setLineDash(tirets);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.restore();
}
// Un vecteur : une flèche d'un point du quadrillage à un autre (rien s'il est nul).
function vecteur(ctx, Q, o, [x1, y1], [x2, y2], teinte, epaisseur = 3) {
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-9) return;
  const a = versLaVue(Q, x1, y1), b = versLaVue(Q, x2, y2);
  o.outils.fleche(ctx, a.x, a.y, b.x, b.y, teinte, epaisseur);
}
// Un point du quadrillage : un rond plein, et son nom à côté.
function pointNomme(ctx, Q, [x, y], nom, teinte, { dx = 8, dy = -8, alignement = "left" } = {}) {
  const p = versLaVue(Q, x, y);
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
  if (nom) texteAuHalo(ctx, nom, p.x + dx, p.y + dy, { gras: true, taille: 11, alignement });
}
// Le curseur : un anneau de la couleur de l'île, assez transparent pour laisser voir la pointe
// de la flèche qu'il tient.
function anneau(ctx, p, accent) {
  ctx.save();
  ctx.globalAlpha = 0.3; ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 2 * Math.PI); ctx.fill();
  ctx.globalAlpha = 1; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
// Le petit carré de l'angle droit, au point p, entre les directions d1 et d2 (des longueurs de 1).
function angleDroit(ctx, Q, [x, y], d1, d2) {
  const c = 0.45, pts = [[x + c * d1[0], y + c * d1[1]], [x + c * (d1[0] + d2[0]), y + c * (d1[1] + d2[1])], [x + c * d2[0], y + c * d2[1]]].map((p) => versLaVue(Q, ...p));
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y); ctx.stroke(); ctx.restore();
}

function dessinerLesRails(ctx, Q, m, o) {
  const u = RAILS[o.r.rail], w = [6, m.x], A = A_DU_RAIL, B = B_DU_RAIL;
  // Les deux rails, en pointillés, et leurs traverses : un rond à chaque pas du vecteur.
  droiteEntiere(ctx, Q, A, u, GRIS, { epaisseur: 2, tirets: [6, 4] });
  droiteEntiere(ctx, Q, B, w, GRIS, { epaisseur: 2, tirets: [6, 4] });
  ctx.save(); ctx.fillStyle = GRIS;
  for (const [depart, pas] of [[A, u], [B, w]]) {
    for (let k = -6; k <= 6; k++) {
      const p = versLaVue(Q, depart[0] + k * pas[0], depart[1] + k * pas[1]);
      if (p.x < Q.gauche - 1 || p.x > Q.gauche + (Q.xmax - Q.xmin) * Q.U + 1 || p.y < Q.haut - 1 || p.y > Q.haut + (Q.ymax - Q.ymin) * Q.U + 1) continue;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 2 * Math.PI); ctx.fill();
    }
  }
  ctx.restore();
  // Le point de rencontre, s'il tombe dans le quadrillage (et pas au départ des rails).
  if (!m.paralleles) {
    const AB = [B[0] - A[0], B[1] - A[1]], k = determinant(AB, w) / m.det, I = [A[0] + k * u[0], A[1] + k * u[1]];
    if (I[0] >= Q.xmin && I[0] <= Q.xmax && I[1] >= Q.ymin && I[1] <= Q.ymax) pointNomme(ctx, Q, I, "ils se croisent", COULEURS.rouge, { dx: 0, dy: -10, alignement: "center" });
  }
  vecteur(ctx, Q, o, A, [A[0] + u[0], A[1] + u[1]], ENCRE, 3);
  vecteur(ctx, Q, o, B, [B[0] + w[0], B[1] + w[1]], o.accent, 3);
  const pu = versLaVue(Q, A[0] + u[0] / 2, A[1] + u[1] / 2);
  texteAuHalo(ctx, "u", pu.x - 9, pu.y, { gras: true, taille: 12 });
  const pv = versLaVue(Q, B[0] + w[0] / 2, B[1] + w[1] / 2);
  texteAuHalo(ctx, "v", pv.x + 10, pv.y + 12, { gras: true, taille: 12 });
  if (m.paralleles) texteAuHalo(ctx, "les rails ne se croisent jamais", 160, Q.haut + (Q.ymax - Q.ymin) * Q.U + 32, { gras: true, taille: 12, teinte: COULEURS.vert });
  anneau(ctx, versLaVue(Q, B[0] + w[0], B[1] + w[1]), o.accent);
}

function dessinerLaFlecheEtiree(ctx, Q, m, o) {
  // Le petit escalier de la flèche ku : 3k à droite, puis 2k en haut (les deux côtés de l'angle droit).
  if (m.x !== 0) {
    const a = versLaVue(Q, 0, 0), b = versLaVue(Q, m.vx, 0), c = versLaVue(Q, m.vx, m.vy);
    ctx.save(); ctx.strokeStyle = GRIS; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, ecrire(Math.abs(m.vx)), (a.x + b.x) / 2, a.y + (m.vy > 0 ? 13 : -6), { taille: 10, teinte: ENCRE_DOUCE });
    // Le côté vertical est nommé à sa droite : dehors quand k > 0, dans le triangle quand k < 0 (à
    // sa gauche, il touchait les nombres du bord). Les nombres des axes sont au bord du quadrillage
    // (QUADRILLAGES.etirer.auBord) : ces deux-là ne les touchent pas.
    texteAuHalo(ctx, ecrire(Math.abs(m.vy)), b.x + 6, (b.y + c.y) / 2 + 3, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  }
  // La droite qui porte u : la flèche ku ne la quitte jamais.
  droiteEntiere(ctx, Q, [0, 0], U_ETIRE, GRIS, { epaisseur: 1.2, tirets: [6, 4] });
  vecteur(ctx, Q, o, [0, 0], [m.vx, m.vy], o.accent, 4);
  vecteur(ctx, Q, o, [0, 0], U_ETIRE, ENCRE, 2);
  const pu = versLaVue(Q, 1.5, 1);
  texteAuHalo(ctx, "u", pu.x - 6, pu.y - 6, { gras: true, taille: 12 });
  if (m.x === 0) pointNomme(ctx, Q, [0, 0], "", o.accent);
  anneau(ctx, versLaVue(Q, m.vx, m.vy), o.accent);
}

function dessinerLaDroite(ctx, Q, m, o) {
  const E = EQUATIONS[o.r.equation], directeur = [-E.b, E.a];
  droiteEntiere(ctx, Q, E.depart, directeur, ENCRE, { epaisseur: 2.5 });
  // Le vecteur directeur (−b ; a), posé sur la droite, et son nom.
  const fin = [E.depart[0] + directeur[0], E.depart[1] + directeur[1]];
  vecteur(ctx, Q, o, E.depart, fin, o.accent, 3.5);
  const milieu = versLaVue(Q, (E.depart[0] + fin[0]) / 2, (E.depart[1] + fin[1]) / 2);
  // Son nom va sous la droite, à droite du milieu : au-dessus à gauche, il tombait sur l'axe des y.
  texteAuHalo(ctx, coordonnees(...directeur), milieu.x + (E.b === 0 ? 8 : 2), milieu.y + (E.b === 0 ? 0 : 15), { gras: true, taille: 11, alignement: "left", teinte: ENCRE });
  // La verticale où monte M, en pointillés.
  droiteEntiere(ctx, Q, [X_DE_M, 0], [0, 1], GRIS, { epaisseur: 1.2, tirets: [4, 4] });
  pointNomme(ctx, Q, [X_DE_M, m.x], "M", m.dessus ? COULEURS.vert : COULEURS.rouge, { dx: 14, dy: 4 });
  anneau(ctx, versLaVue(Q, X_DE_M, m.x), o.accent);
}

function dessinerLeProjete(ctx, Q, m, o) {
  const T = TERRAINS[o.r.terrain], { tH, tV } = projete(T), A = T.A, H = pointDuSol(T, tH), V = pointDuSol(T, tV), P = pointDuSol(T, T.pied), M = pointDuSol(T, m.x);
  // La terre sous le sol : tout ce qui est sous la ligne, coupé au quadrillage.
  const coin = versLaVue(Q, Q.xmin, Q.ymax), autre = versLaVue(Q, Q.xmax, Q.ymin);
  const loin = (t) => versLaVue(Q, ...pointDuSol(T, t));
  ctx.save(); ctx.beginPath(); ctx.rect(coin.x, coin.y, autre.x - coin.x, autre.y - coin.y); ctx.clip();
  const g = loin(-40), d = loin(40);
  ctx.fillStyle = TERRE; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(d.x, d.y); ctx.lineTo(d.x, d.y + 2000); ctx.lineTo(g.x, g.y + 2000); ctx.closePath(); ctx.fill();
  ctx.restore();
  droiteEntiere(ctx, Q, T.O, T.d, ENCRE, { epaisseur: 2.5 });
  // Le soleil tout en haut, au-dessus de A, et son rayon jusqu'au sol : l'ombre du sommet tombe en V.
  const soleil = versLaVue(Q, A[0], Q.ymax - 0.1), pA = versLaVue(Q, ...A), pV = versLaVue(Q, ...V), pP = versLaVue(Q, ...P);
  ctx.save();
  ctx.strokeStyle = COULEURS.jaune; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(soleil.x, soleil.y); ctx.lineTo(pV.x, pV.y); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = COULEURS.jaune; ctx.strokeStyle = CUIVRE;
  ctx.beginPath(); ctx.arc(soleil.x, soleil.y, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  // L'ombre du poteau, du pied P à V, posée sur le sol.
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.globalAlpha = 0.4;
  ctx.beginPath(); ctx.moveTo(pP.x, pP.y); ctx.lineTo(pV.x, pV.y); ctx.stroke();
  // Le poteau penché, du pied au sommet.
  ctx.globalAlpha = 1; ctx.strokeStyle = BOIS; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(pP.x, pP.y); ctx.lineTo(pA.x, pA.y); ctx.stroke();
  ctx.restore();
  // Le fil de A à M, de la couleur de l'île, plus fin que le poteau, et l'angle droit quand M est au pied H.
  const pM = versLaVue(Q, ...M);
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pM.x, pM.y); ctx.stroke(); ctx.restore();
  if (m.pied) {
    const n = [A[0] - H[0], A[1] - H[1]], L = Math.hypot(...n);
    angleDroit(ctx, Q, H, T.d, [n[0] / L, n[1] / L]);
  }
  // Le nom de A, à sa gauche ; mais tout près de l'axe des y (la pente), à sa droite, au-dessus du poteau.
  const pres = A[0] < 2;
  pointNomme(ctx, Q, A, "A", ENCRE, { dx: pres ? 9 : -8, dy: pres ? -8 : -6, alignement: pres ? "left" : "right" });
  if (Math.abs(tV - tH) > 1e-9) pointNomme(ctx, Q, V, "", GRIS);
  if (m.pied) texteAuHalo(ctx, "H", pM.x + 4, pM.y + 16, { gras: true, taille: 11, alignement: "left" });
  anneau(ctx, pM, o.accent);
}

function dessiner(ctx, g, m, o) {
  const Q = QUADRILLAGES[o.mode];
  quadrillage(ctx, Q);
  if (o.mode === "rails") dessinerLesRails(ctx, Q, m, o);
  else if (o.mode === "etirer") dessinerLaFlecheEtiree(ctx, Q, m, o);
  else if (o.mode === "droite") dessinerLaDroite(ctx, Q, m, o);
  else dessinerLeProjete(ctx, Q, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const REPERE = {
  monde: "repere", nom: "le monde du repère",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Changer de sol déplace l'axe du curseur : tout repart de neuf.
  regler, mesures, geometrie, ajuster, refaire: ["terrain"], dessiner,
};
