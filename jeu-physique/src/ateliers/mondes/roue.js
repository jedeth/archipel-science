/*
  LE MONDE DE LA ROUE (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, partie E, tranche P2 de la première)
  =============================================================================================================
  « Une grande roue qu'on fait tourner à la main. La hauteur de la nacelle se trace toute seule à
  côté. On règle la taille, la vitesse, le départ, et on regarde la vague changer. »

  Un monde sans moteur : le premier corps est la NACELLE, un curseur qu'on fait tourner au doigt
  AUTOUR de la roue (le chemin du curseur est le cercle lui-même, parcouru dans le sens direct depuis
  la droite). Il s'arrête tous les 15° (24 crans par tour) : 30°, 45°, 60°, 90°… tombent sur un cran.
  Six modes, un par étape :

    radian   (roue2) : l'arc parcouru, déroulé à droite comme une ficelle, mesuré en rayons ; un tour
                       fait 2π ≈ 6,28 rayons. Le réglage « unite » écrit l'angle en degrés ou en radians.
    cercle   (roue3) : le cercle de rayon 1, le point M, son abscisse (le cosinus) et sa hauteur (le sinus).
    valeurs  (roue4) : le même, et aux angles « ronds », la valeur EXACTE (1/2, √2/2, √3/2), donnée par Giac.
    identite (roue5) : le triangle rectangle de côtés |cos x| et |sin x|, d'hypoténuse 1 : cos² + sin² = 1,
                       que Giac confirme (simplify(cos(x)^2+sin(x)^2-1) → 0).
    vague    (roue6) : la hauteur de la nacelle se trace en vague à droite ; le réglage « taille » change le
                       rayon (la hauteur de la vague), jamais la période, un tour, 2π.
    reglages (roue7) : la vague x ↦ a·sin(bx + c), et ses trois réglages : « amplitude » (a), « pulsation »
                       (b, la période vaut 2π/b), « phase » (c, le départ) ; sin x en pointillé pour comparer.

  GIAC (correctifs D et E : toute vérité algébrique passe par Giac). Au chargement de l'atelier, preparer()
  demande à Giac les valeurs exactes de cos et sin aux angles remarquables (simplify(cos(k*pi/12))), et
  l'identité ; il les garde, pour que le curseur reste instantané. Tant que Giac n'a pas répondu, une table
  écrite à la main sert de repli, et roue.test.js vérifie qu'elle dit la même chose que le vrai Giac.
  Les fonctions de calcul sont pures, essayées par roue.test.js.
*/
import { ENCRE, ENCRE_DOUCE, nombre, texteAuHalo, auCran } from "./commun.js";

const MODES = ["radian", "cercle", "valeurs", "identite", "vague", "reglages"];
const REGLAGES = { radian: ["unite"], cercle: ["unite"], valeurs: [], identite: [], vague: ["taille"], reglages: ["amplitude", "pulsation", "phase"] };
const DEFAUTS = { radian: { unite: 1 }, cercle: { unite: 1 }, valeurs: {}, identite: {}, vague: { taille: 1 }, reglages: { amplitude: 1, pulsation: 1, phase: 0 } };
const BORNES = { unite: [1, 2], taille: [1, 2], amplitude: [1, 2], pulsation: [1, 3], phase: [0, 2] };
const VALEURS = {
  unite: [{ nom: "degrés", valeur: 1 }, { nom: "radians", valeur: 2 }],
  taille: [{ nom: "petite roue", valeur: 1 }, { nom: "grande roue", valeur: 2 }],
  amplitude: [{ nom: "a = 1", valeur: 1 }, { nom: "a = 2", valeur: 2 }],
  pulsation: [{ nom: "b = 1", valeur: 1 }, { nom: "b = 2", valeur: 2 }, { nom: "b = 3", valeur: 3 }],
  phase: [{ nom: "c = 0", valeur: 0 }, { nom: "c = π/2", valeur: 1 }, { nom: "c = π", valeur: 2 }],
};
const MESURABLES = {
  radian: ["degres", "radians", "arc"], cercle: ["degres", "cos", "sin"], valeurs: ["degres", "cos", "sin", "exacte"],
  identite: ["degres", "somme"], vague: ["degres", "hauteur"], reglages: ["degres", "valeur"],
};

// ---- Les calculs ----------------------------------------------------------------------------
export const CRANS = 24;                       // un cran tous les 15°, soit π/12
const k = (s) => Math.round(Math.min(1, Math.max(0, s)) * CRANS);   // 0 à 24 : le tour complet compte
/** L'angle (en radians) du curseur, à la fraction s du tour ; 24 crans. */
export const angleDe = (s) => (k(s) * Math.PI) / 12;
const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
/** k × π/12 écrit en radians, simplifié : 6 → « π/2 », 8 → « 2π/3 », 0 → « 0 », 24 → « 2π ». */
export function radiansEnTexte(kk) {
  if (kk === 0) return "0";
  const d = pgcd(kk, 12), num = kk / d, den = 12 / d;
  return (num === 1 ? "" : num) + "π" + (den === 1 ? "" : "/" + den);
}
// Les valeurs exactes, écrites à la main (le repli) : aux multiples de π/6 et de π/4. null ailleurs.
const R2 = "√2/2", R3 = "√3/2";
const PREMIER_QUADRANT = { 0: ["1", "0"], 2: [R3, "1/2"], 3: [R2, R2], 4: ["1/2", R3], 6: ["0", "1"] };
/** La valeur exacte de cos et sin à k × π/12, ou null si l'angle n'est pas remarquable. */
export function exactesALaMain(kk) {
  kk = ((kk % 24) + 24) % 24;
  const q = Math.floor(kk / 6), r = kk % 6;
  const base = PREMIER_QUADRANT[r] ?? null;
  if (base === null) return null;
  const moins = (t) => (t === "0" ? "0" : "−" + t);
  const [c, s] = base;
  // Quart de tour par quart de tour : (cos, sin) → (−sin, cos).
  return [[c, s], [moins(s), c], [moins(c), moins(s)], [s, moins(c)]][q].map((t) => t.replace("−−", ""));
}
// Ce que Giac a rendu (preparer) : les valeurs exactes par k, et l'identité.
const DE_GIAC = { exactes: {}, identite: null };
/** Oublie ce que Giac a rendu (pour les essais). */
export function oublierGiac() { DE_GIAC.exactes = {}; DE_GIAC.identite = null; }
// L'écriture de Giac, lisible : sqrt(3)/2 → √3/2, -1/2 → −1/2.
const lisible = (t) => String(t).split("=")[0].trim().replace(/sqrt\((\d+)\)/g, "√$1").replace(/^-/, "−").replace(/\(-/g, "(−");
/**
 * Demande à Giac les valeurs exactes aux angles remarquables, et l'identité. « demander » : une fonction
 * (commande) → promesse de la réponse (demanderAGiac dans le jeu, le vrai Giac sous Node dans les essais).
 */
export async function preparer(demander) {
  for (let kk = 0; kk < 24; kk++) {
    if (exactesALaMain(kk) === null) continue;
    const c = lisible(await demander("simplify(cos(" + kk + "*pi/12))")), s = lisible(await demander("simplify(sin(" + kk + "*pi/12))"));
    DE_GIAC.exactes[kk] = [c, s];
  }
  DE_GIAC.identite = lisible(await demander("simplify(cos(x)^2+sin(x)^2-1)"));
  return DE_GIAC;
}
const exactes = (kk) => DE_GIAC.exactes[((kk % 24) + 24) % 24] ?? exactesALaMain(kk);
/** La vague réglée : a·sin(b x + c), c pris dans 0, π/2, π. */
export const PHASES = [0, Math.PI / 2, Math.PI];
export const vague = (a, b, c, x) => a * Math.sin(b * x + PHASES[c]);

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

// La roue : son centre, son rayon à l'écran (la grande roue de vague est plus grande).
export const CX = 84, CY = 150;
const rayonALEcran = (r, mode) => (mode === "vague" && r.taille === 2 ? 64 : mode === "vague" ? 40 : 58);
/** Le chemin du curseur : le cercle, depuis la droite, dans le sens direct (vers le haut). */
function geometrie(r, mode) {
  const R = rayonALEcran(r, mode), chemin = [];
  for (let i = 0; i <= 96; i++) { const t = (i / 96) * 2 * Math.PI; chemin.push({ x: CX + R * Math.cos(t), y: CY - R * Math.sin(t) }); }
  return { chemin, R };
}
function ajuster(r, mode, s) { return auCran(s, CRANS); }

function mesures(r, mode, s) {
  const kk = k(s), x = (kk * Math.PI) / 12, degres = kk * 15, c = Math.cos(x), sn = Math.sin(x);
  const enDegres = r.unite !== 2;
  const angle = enDegres ? degres + "°" : radiansEnTexte(kk) + " rad";
  const base = { degres, k: kk, jauge: null };
  const n2 = (v) => nombre(Math.abs(v) < 1e-12 ? 0 : v, 2);
  if (mode === "radian") {
    return { ...base, radians: x, arc: x, lignes: ["angle : " + angle, enDegres ? "= " + radiansEnTexte(kk) + " rad" : "= " + degres + "°", "arc : " + n2(x) + " rayons"] };
  }
  if (mode === "cercle") return { ...base, cos: c, sin: sn, lignes: ["x = " + angle, "cos x = " + n2(c), "sin x = " + n2(sn)] };
  if (mode === "valeurs") {
    const e = exactes(kk), deGiac = DE_GIAC.exactes[kk] !== undefined;
    return { ...base, cos: c, sin: sn, exacte: e ? 1 : 0,
      lignes: ["x = " + radiansEnTexte(kk) + " (" + degres + "°)", e ? "cos x = " + e[0] + (deGiac ? " (Giac)" : "") : "cos x ≈ " + n2(c), e ? "sin x = " + e[1] + (deGiac ? " (Giac)" : "") : "sin x ≈ " + n2(sn)] };
  }
  if (mode === "identite") {
    const somme = c * c + sn * sn;
    return { ...base, somme, lignes: ["cos² x = " + n2(c * c), "sin² x = " + n2(sn * sn), "somme = " + nombre(somme, 2) + (DE_GIAC.identite === "0" ? " (Giac : toujours)" : "")] };
  }
  if (mode === "vague") {
    const h = r.taille * sn;
    return { ...base, hauteur: h, lignes: ["angle : " + degres + "°", "hauteur : " + n2(h), "période : un tour, 2π"] };
  }
  const v = vague(r.amplitude, r.pulsation, r.phase, x);
  const c0 = ["", " + π/2", " + π"][r.phase], b0 = r.pulsation === 1 ? "x" : r.pulsation + "x", a0 = r.amplitude === 1 ? "" : r.amplitude + " ";
  return { ...base, valeur: v, lignes: ["f(x) = " + a0 + "sin(" + b0 + c0 + ")", "x = " + radiansEnTexte(kk), "f(x) = " + n2(v)] };
}

// ---- Le dessin ------------------------------------------------------------------------------
// Le centre de la roue, le repère de droite et les outils de trait sont exportés (22 décembre 2026) : le monde de la
// sinusoïde (sinusoide.js), qui dérive de la roue, dessine avec eux.
export function trait(ctx, points, teinte, epaisseur = 2, pointille = false) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineJoin = "round"; if (pointille) ctx.setLineDash([4, 4]);
  ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
}
export function rond(ctx, x, y, r, teinte, plein = true) {
  ctx.save(); ctx.fillStyle = plein ? teinte : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
}
// Le repère de droite, pour x de 0 à 2π : x0..x1 en abscisse, autour de y0, « unite » pixels par 1.
export const GX0 = 166, GX1 = 306, GY = 150;
export const gx = (x) => GX0 + (x / (2 * Math.PI)) * (GX1 - GX0);
function axesDeDroite(ctx) {
  trait(ctx, [[GX0, GY], [GX1 + 4, GY]], ENCRE_DOUCE, 1.2); trait(ctx, [[GX0, GY - 76], [GX0, GY + 76]], ENCRE_DOUCE, 1.2);
  for (const [x, t] of [[Math.PI, "π"], [2 * Math.PI, "2π"]]) { trait(ctx, [[gx(x), GY - 3], [gx(x), GY + 3]], ENCRE_DOUCE, 1.2); texteAuHalo(ctx, t, gx(x), GY + 16, { taille: 10, teinte: ENCRE_DOUCE }); }
}
export function courbe(ctx, f, x0, x1, unite, teinte, epaisseur = 2.5, pointille = false) {
  const pts = [];
  for (let i = 0; i <= 120; i++) { const x = x0 + ((x1 - x0) * i) / 120; pts.push([gx(x), GY - unite * f(x)]); }
  if (pts.length > 1) trait(ctx, pts, teinte, epaisseur, pointille);
}

function dessiner(ctx, g, m, o) {
  const { r, mode, accent } = o, R = g.R, x = (m.k * Math.PI) / 12, px = CX + R * Math.cos(x), py = CY - R * Math.sin(x);
  // La roue : le cercle, les rayons, le centre.
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
  if (mode === "radian" || mode === "vague" || mode === "reglages") for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4; trait(ctx, [[CX, CY], [CX + R * Math.cos(t), CY - R * Math.sin(t)]], "#d9d5cb", 1.2); }
  else { trait(ctx, [[CX - R - 10, CY], [CX + R + 10, CY]], ENCRE_DOUCE, 1.2); trait(ctx, [[CX, CY + R + 10], [CX, CY - R - 10]], ENCRE_DOUCE, 1.2); }
  if (mode === "radian") {
    // L'arc parcouru, et la même longueur déroulée à droite, comptée en rayons.
    if (m.k > 0) { ctx.save(); ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(CX, CY, R, 0, -x, true); ctx.stroke(); ctx.restore(); }
    const pas = 20, y = 92, long = Math.min(x, 2 * Math.PI) * pas;
    trait(ctx, [[GX0 - 6, y], [GX0 - 6 + long, y]], accent, 5);
    for (let i = 0; i <= 6; i++) { trait(ctx, [[GX0 - 6 + i * pas, y + 8], [GX0 - 6 + i * pas, y + 14]], ENCRE_DOUCE, 1.2); texteAuHalo(ctx, String(i), GX0 - 6 + i * pas, y + 26, { taille: 10, teinte: ENCRE_DOUCE }); }
    texteAuHalo(ctx, "en rayons", GX0 - 6, y + 42, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
    trait(ctx, [[CX, CY], [CX + R, CY]], ENCRE, 2);
  } else if (mode === "cercle" || mode === "valeurs" || mode === "identite") {
    // Le point M, son abscisse (le cosinus) et sa hauteur (le sinus).
    trait(ctx, [[CX, CY], [px, py]], ENCRE, 1.5);
    trait(ctx, [[px, py], [px, CY]], "#4b3f8f", 2, true);
    trait(ctx, [[CX, CY], [px, CY]], accent, 4);
    trait(ctx, [[px, CY], [px, py]], accent, 4);
    texteAuHalo(ctx, "cos", (CX + px) / 2, CY + (py > CY ? -8 : 14), { taille: 10, teinte: accent, gras: true });
    texteAuHalo(ctx, "sin", px + (px >= CX ? 14 : -14), (CY + py) / 2, { taille: 10, teinte: accent, gras: true });
    texteAuHalo(ctx, "1", CX - 6, CY - R - 14, { taille: 10, teinte: ENCRE_DOUCE });
    if (mode === "identite") texteAuHalo(ctx, "cos² + sin² = 1", 236, 92, { taille: 13, gras: true });
    if (mode === "valeurs") texteAuHalo(ctx, "√2/2 · √3/2 · 1/2", 236, 92, { taille: 12, teinte: ENCRE_DOUCE });
  } else if (mode === "vague") {
    axesDeDroite(ctx);
    const u = 30;
    courbe(ctx, (t) => r.taille * Math.sin(t), 0, 2 * Math.PI, u, "#d9d5cb", 2);
    courbe(ctx, (t) => r.taille * Math.sin(t), 0, x, u, accent, 3);
    rond(ctx, gx(x), GY - u * m.hauteur, 4.5, accent);
    trait(ctx, [[px, py], [gx(x), GY - u * m.hauteur]], ENCRE_DOUCE, 1, true);
  } else {
    axesDeDroite(ctx);
    const u = 30;
    courbe(ctx, (t) => Math.sin(t), 0, 2 * Math.PI, u, ENCRE_DOUCE, 1.5, true);
    courbe(ctx, (t) => vague(r.amplitude, r.pulsation, r.phase, t), 0, 2 * Math.PI, u, accent, 3);
    rond(ctx, gx(x), GY - u * m.valeur, 4.5, accent);
  }
  // La nacelle : le curseur, sur la roue.
  rond(ctx, px, py, 8, accent);
  texteAuHalo(ctx, o.nom ?? "la nacelle", 10, 262, { taille: 11, alignement: "left", teinte: ENCRE_DOUCE });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const ROUE = {
  monde: "roue", nom: "le monde de la roue",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, dessiner,
  // Au chargement de l'atelier (Atelier.svelte) : les valeurs exactes et l'identité par Giac, une fois.
  preparer: () => import("../../lib/giac.js").then(({ demanderAGiac }) => preparer(demanderAGiac)),
};
