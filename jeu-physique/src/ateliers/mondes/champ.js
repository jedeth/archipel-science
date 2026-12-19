/*
  LE MONDE DU CHAMP (19 décembre 2026, PROCHAINE-TRANCHE.md, P5 : l'île « Les charges »)
  =======================================================================================
  « Une table d'électrostatique : des charges + et − à poser, deux plaques à brancher. On saupoudre une poudre légère et
  les lignes du champ apparaissent. » Un monde sans moteur, comme les autres mondes à curseur : le premier corps est un
  CURSEUR sur une glissière, en bas ; le compteur écrit en haut à droite. Deux modes :

    lignes  (charges1) : des charges posées sur la table (réglage « pose » : une charge +, une charge −, une + et une −,
                         deux +), chacune de 1 nC. La poudre dessine les lignes du champ (on les suit pas à pas le long de
                         E, depuis les charges +, ou vers les charges − quand il n'y a pas de +). Une charge d'essai q de
                         1 nC glisse sur une ligne à 4 cm au-dessus des charges (le curseur, de 0 à 24 cm) ; une flèche
                         montre la force F = qE, et le compteur écrit E en V/m et F en µN.
    plaques (charges1) : deux plaques parallèles, la + en haut, la − en bas, à 4 cm l'une de l'autre, sous une tension de
                         100, 200 ou 400 V (réglage « generateur »). Entre elles, le champ est uniforme, E = U ÷ d, vers le
                         bas : des lignes parallèles, également serrées. La charge d'essai glisse de gauche à droite ; hors
                         des plaques, le champ est presque nul (on néglige les bords).

  L'ORIGINE DES VALEURS. Le champ d'une charge ponctuelle est CALCULÉ par la loi de Coulomb, E = k Q ÷ r², avec
  k = 9 × 10⁹ (unités SI) ; celui des plaques, par E = U ÷ d. La donnée « poudre » (0 ou 1) cache ou montre les lignes :
  l'ouverture de la fiche les cache, pour qu'on parie d'abord sur leur dessin.
  Le dessin : 10 pixels pour 1 cm ; les charges sur la ligne y = 150 de la vue. Fonctions pures pour les calculs.
*/
import { ENCRE, ENCRE_DOUCE, nombre, auCran, texteAuHalo } from "./commun.js";
import { glissiere } from "./son.js";

const VIOLET = "#4b3f8f";
const MODES = ["lignes", "plaques"];
const REGLAGES = { lignes: ["pose"], plaques: ["generateur"] };
const DEFAUTS = { lignes: { pose: 1, poudre: 1 }, plaques: { generateur: 100, poudre: 1 } };
const BORNES = { pose: [1, 4], generateur: [100, 400], poudre: [0, 1] };
const VALEURS = {
  pose: [{ nom: "une +", valeur: 1 }, { nom: "une −", valeur: 2 }, { nom: "une + et une −", valeur: 3 }, { nom: "deux +", valeur: 4 }],
  generateur: [{ nom: "100 V", valeur: 100 }, { nom: "200 V", valeur: 200 }, { nom: "400 V", valeur: 400 }],
};
const MESURABLES = { lignes: ["x", "champ", "force", "angle"], plaques: ["x", "champ", "force"] };

// ---- Les calculs (en centimètres sur la table, en unités SI dans les formules) -----------------
export const K = 9e9, CHARGE = 1e-9, ESSAI = 1e-9;   // k de Coulomb ; les charges posées et la charge d'essai : 1 nC
export const HAUTEUR_DE_L_ESSAI = 4, LONGUEUR = 24;  // la ligne de la charge d'essai, à 4 cm ; de 0 à 24 cm
/** Les charges posées : [x en cm, y en cm, signe]. Elles sont sur la ligne y = 0. */
export const POSES = {
  1: [[12, 0, 1]],
  2: [[12, 0, -1]],
  3: [[11, 0, 1], [21, 0, -1]],
  4: [[8, 0, 1], [16, 0, 1]],
};
const pose = (k) => POSES[k] ?? POSES[1];
/** Le champ en (x ; y), en cm, créé par les charges : [Ex, Ey] en V/m (y vers le haut). */
export function champEn(x, y, charges) {
  let ex = 0, ey = 0;
  for (const [cx, cy, signe] of charges) {
    const dx = (x - cx) / 100, dy = (y - cy) / 100, r2 = dx * dx + dy * dy;
    if (r2 < 1e-10) continue;
    const r = Math.sqrt(r2), e = (K * signe * CHARGE) / r2;
    ex += (e * dx) / r; ey += (e * dy) / r;
  }
  return [ex, ey];
}
// Les plaques : de x = 6 à 18 cm, à y = 2 cm (la +) et y = −2 cm (la −), soit 4 cm d'écart.
export const PLAQUES = { de: 6, a: 18, haut: 2, bas: -2 };
export const ECART = (PLAQUES.haut - PLAQUES.bas) / 100;   // d, en mètres
/** Le champ entre les plaques sous la tension U : uniforme, vers le bas, U ÷ d ; nul dehors. */
export const champDesPlaques = (U, x) => (x >= PLAQUES.de && x <= PLAQUES.a ? U / ECART : 0);

function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) { return auCran(s, LONGUEUR); }

// Écrit une force en µN.
const microNewtons = (f) => nombre(f * 1e6, f * 1e6 < 10 ? 2 : 1) + " µN";
function mesures(r, mode, s) {
  const x = Math.round(Math.min(1, Math.max(0, s)) * LONGUEUR);
  if (mode === "plaques") {
    const champ = champDesPlaques(r.generateur, x), force = ESSAI * champ;
    return { x, champ, force, jauge: null,
      lignes: ["x = " + x + " cm", champ > 0 ? "E = " + nombre(champ) + " V/m, vers le bas" : "E presque nul : hors des plaques", "F = qE = " + microNewtons(force)] };
  }
  const [ex, ey] = champEn(x, HAUTEUR_DE_L_ESSAI, pose(r.pose)), champ = Math.hypot(ex, ey), force = ESSAI * champ;
  const angle = Math.round(((Math.atan2(ey, ex) * 180) / Math.PI) * 10) / 10;
  return { x, champ, force, angle, ex, ey, jauge: null,
    lignes: ["x = " + x + " cm", "E = " + nombre(champ) + " V/m", "F = qE = " + microNewtons(force)] };
}

// ---- Le dessin : 10 pixels par cm ; x = 0 cm en X = 40, la ligne des charges en Y = 150 -------------
const X = (x) => 40 + 10 * x, Y = (y) => 150 - 10 * y;
const CADRE = { x0: 14, x1: 306, y0: 66, y1: 228 };
const dansLeCadre = (px, py) => px >= CADRE.x0 && px <= CADRE.x1 && py >= CADRE.y0 && py <= CADRE.y1;
/**
 * Une ligne de champ, suivie pas à pas le long de E (sens +1) ou contre lui (sens −1), depuis (x ; y) en cm. Elle s'arrête
 * hors du cadre, près d'une charge, ou au bout de 400 pas. Rend la liste des points en pixels.
 */
export function ligneDeChamp(x, y, charges, sens = 1) {
  const points = [[X(x), Y(y)]];
  for (let i = 0; i < 400; i++) {
    const [ex, ey] = champEn(x, y, charges), e = Math.hypot(ex, ey);
    if (e === 0) break;
    x += (sens * 0.3 * ex) / e; y += (sens * 0.3 * ey) / e;
    const px = X(x), py = Y(y);
    if (!dansLeCadre(px, py)) break;
    points.push([px, py]);
    if (charges.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < 0.6)) break;
  }
  return points;
}
function tracer(ctx, points, teinte, epaisseur = 1.4) {
  if (points.length < 2) return;
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineJoin = "round"; ctx.beginPath();
  points.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py))); ctx.stroke(); ctx.restore();
}
// Une petite pointe de flèche au milieu d'une ligne, dans le sens où elle est parcourue (ou à rebours).
function pointe(ctx, points, teinte, aRebours = false) {
  if (points.length < 8) return;
  const i = Math.floor(points.length / 2), [ax, ay] = points[i - 1], [bx, by] = points[i + 1];
  const a = Math.atan2(by - ay, bx - ax) + (aRebours ? Math.PI : 0), [px, py] = points[i];
  ctx.save(); ctx.fillStyle = teinte; ctx.beginPath();
  ctx.moveTo(px + 5 * Math.cos(a), py + 5 * Math.sin(a));
  ctx.lineTo(px + 4 * Math.cos(a + 2.4), py + 4 * Math.sin(a + 2.4)); ctx.lineTo(px + 4 * Math.cos(a - 2.4), py + 4 * Math.sin(a - 2.4));
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function fleche(ctx, x1, y1, x2, y2, teinte, epaisseur = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), t = 9, l = 5;
  ctx.save(); ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - t * Math.cos(a), y2 - t * Math.sin(a)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - t * Math.cos(a) - l * Math.sin(a), y2 - t * Math.sin(a) + l * Math.cos(a));
  ctx.lineTo(x2 - t * Math.cos(a) + l * Math.sin(a), y2 - t * Math.sin(a) - l * Math.cos(a)); ctx.closePath(); ctx.fill(); ctx.restore();
}
// Une charge : un rond, « + » à la couleur de l'île ou « − » en blanc.
function charge(ctx, px, py, signe, accent, rayon = 11) {
  ctx.save(); ctx.fillStyle = signe > 0 ? accent : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, py, rayon, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = signe > 0 ? "#ffffff" : ENCRE; ctx.lineWidth = 2.2; ctx.beginPath();
  ctx.moveTo(px - rayon * 0.5, py); ctx.lineTo(px + rayon * 0.5, py);
  if (signe > 0) { ctx.moveTo(px, py - rayon * 0.5); ctx.lineTo(px, py + rayon * 0.5); }
  ctx.stroke(); ctx.restore();
}
// La flèche de la force sur la charge d'essai : une longueur qui grandit avec F, sans dépasser 46 pixels.
function flecheDeLaForce(ctx, px, py, fx, fy, accent) {
  const f = Math.hypot(fx, fy);
  if (f === 0) return;
  const longueur = Math.min(46, 8 + 7 * Math.log10(1 + f * 1e6 * 3));
  fleche(ctx, px, py, px + (longueur * fx) / f, py - (longueur * fy) / f, VIOLET, 2.5);
}

function dessinerLesLignes(ctx, m, o) {
  const charges = pose(o.r.pose), positives = charges.filter(([, , s]) => s > 0);
  if (o.r.poudre !== 0) {
    // Les lignes partent des charges + (12 par charge) ; sans charge +, elles arrivent sur les charges −.
    const departs = positives.length > 0 ? positives : charges;
    const sens = positives.length > 0 ? 1 : -1;
    for (const [cx, cy] of departs) {
      for (let k = 0; k < 12; k++) {
        const a = (2 * Math.PI * (k + 0.5)) / 12, points = ligneDeChamp(cx + 0.8 * Math.cos(a), cy + 0.8 * Math.sin(a), charges, sens);
        tracer(ctx, points, ENCRE_DOUCE); pointe(ctx, points, ENCRE_DOUCE, sens < 0);
      }
    }
  }
  for (const [cx, cy, s] of charges) charge(ctx, X(cx), Y(cy), s, o.accent);
  // La ligne de la charge d'essai, et la charge d'essai avec sa force.
  ctx.save(); ctx.strokeStyle = "#cfc9bc"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath();
  ctx.moveTo(X(0), Y(HAUTEUR_DE_L_ESSAI)); ctx.lineTo(X(LONGUEUR), Y(HAUTEUR_DE_L_ESSAI)); ctx.stroke(); ctx.restore();
  const px = X(m.x), py = Y(HAUTEUR_DE_L_ESSAI);
  // (Pas de flèche tant que la poudre n'est pas semée : à l'ouverture, elle soufflerait le dessin des lignes.)
  if (o.r.poudre !== 0) flecheDeLaForce(ctx, px, py, m.ex, m.ey, o.accent);
  charge(ctx, px, py, 1, o.accent, 6);
  texteAuHalo(ctx, "charges de 1 nC", 12, 18, { taille: 12, alignement: "left", gras: true });
  texteAuHalo(ctx, "q = 1 nC", 12, 35, { taille: 11, alignement: "left" });
}

function dessinerLesPlaques(ctx, m, o) {
  const { de, a, haut, bas } = PLAQUES;
  if (o.r.poudre !== 0) {
    // Les lignes : verticales, également serrées, de la plaque + à la plaque −, avec une pointe vers le bas.
    for (let x = de + 1; x < a; x += 1.5) {
      const points = [[X(x), Y(haut) + 4], [X(x), Y(bas) - 4]];
      tracer(ctx, points, ENCRE_DOUCE);
      ctx.save(); ctx.fillStyle = ENCRE_DOUCE; ctx.beginPath(); ctx.moveTo(X(x), Y(0) + 5); ctx.lineTo(X(x) - 3.5, Y(0) - 2); ctx.lineTo(X(x) + 3.5, Y(0) - 2); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  // Les deux plaques.
  for (const [y, signe] of [[haut, 1], [bas, -1]]) {
    ctx.save(); ctx.fillStyle = signe > 0 ? o.accent : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.fillRect(X(de), Y(y) - (signe > 0 ? 6 : 0), X(a) - X(de), 6); ctx.strokeRect(X(de), Y(y) - (signe > 0 ? 6 : 0), X(a) - X(de), 6); ctx.restore();
    texteAuHalo(ctx, signe > 0 ? "+" : "−", X(a) + 12, Y(y) + (signe > 0 ? 1 : 7), { taille: 16, gras: true });
  }
  texteAuHalo(ctx, "4 cm", X(de) - 18, Y(0) + 4, { taille: 10, teinte: ENCRE_DOUCE });
  const px = X(m.x), py = Y(0);
  if (m.champ > 0) flecheDeLaForce(ctx, px, py, 0, -m.force, o.accent);
  charge(ctx, px, py, 1, o.accent, 6);
  texteAuHalo(ctx, "plaques sous " + o.r.generateur + " V", 12, 18, { taille: 12, alignement: "left", gras: true });
  texteAuHalo(ctx, "q = 1 nC", 12, 35, { taille: 11, alignement: "left" });
}

function dessiner(ctx, g, m, o) {
  if (o.mode === "plaques") dessinerLesPlaques(ctx, m, o); else dessinerLesLignes(ctx, m, o);
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? "la charge d'essai", 40, 240, { taille: 11, alignement: "left" });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

/** Où poser le curseur d'une fiche pour que la charge d'essai parte à x cm : { x, y } dans la vue. */
export const departDeLaChargeDEssai = (x) => ({ x: Math.round(40 + (240 * x) / LONGUEUR), y: 256 });

export const CHAMP = {
  monde: "champ", nom: "le monde du champ",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler, mesures, geometrie, ajuster, dessiner,
};
