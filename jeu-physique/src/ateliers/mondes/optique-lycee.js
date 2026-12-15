/*
  L'OPTIQUE DU LYCÉE (14 décembre 2026, pour la fin de l'île « Le rayon » en seconde)
  ===================================================================================
  Quatre modes du monde de l'optique (optique.js les branche, sans toucher aux siens). Le curseur
  glisse sur une glissière, en bas (x de 40 à 280), le compteur écrit les mesures en haut à droite :

    refraction (rayon9)  : un rayon passe de l'air (n = 1) dans le verre (1,5), l'eau (1,33) ou le
                           diamant (2,42). On règle l'angle d'incidence i₁, de 0 à 80° par degré ;
                           le rayon réfracté fait i₂ avec la normale : sin i₁ = n × sin i₂ (la loi
                           de Snell-Descartes). Le compteur écrit les deux angles, pas leurs sinus :
                           la règle se cherche. 50° dans l'air, 30,7° dans le verre.
    totale     (rayon10) : le même rayon, mais du verre vers l'air : il s'éloigne de la normale,
                           n × sin i = sin r, et au-delà de l'angle limite (sin i = 1 ÷ n : 41,8°
                           pour le verre, 48,8° pour l'eau, 24,4° pour le diamant), rien ne sort :
                           la réflexion totale. Le rayon réfléchi, pâle tant qu'une part sort, devient
                           plein. Par degré, le premier angle sans sortie : 42° (verre), 49° (eau).
    oeil       (rayon14) : l'œil, une lentille (le cristallin) et un écran (la rétine), 17 mm
                           derrière, environ. On règle la distance focale du cristallin, de 15 à
                           18 mm par 0,1 mm ; l'objet est au loin (100 m), à 1 m ou à 25 cm. L'image
                           se forme à OA′ = 1 ÷ (1 ÷ f′ − 1 ÷ d) ; nette si elle tombe sur la rétine
                           à 0,05 mm près : f′ = 17,0 mm au loin, 16,7 mm à 1 m, 15,9 mm à 25 cm. Le
                           cristallin se bombe pour voir de près : il accommode. Le dessin grossit
                           les écarts (huit fois) : un dixième de millimètre ne se verrait pas.
    raies      (rayon11) : deux bandes, de 400 à 700 nm : en haut le spectre d'une étoile (le
                           Soleil, ou une étoile chaude), un arc-en-ciel strié de raies noires ; en
                           bas celui d'une lampe du laboratoire (hydrogène, sodium, hélium), des
                           raies colorées sur fond noir. Un repère promené par nanomètre, qui
                           s'accroche à une raie à 3 nm près, dit si les deux spectres ont là une
                           raie. Les raies, aux tables à 1 nm près : hydrogène 410, 434, 486, 656 ;
                           sodium 589 et 590 (589,0 et 589,6) ; hélium 447, 471, 492, 502, 588, 668.
                           Le Soleil : l'hydrogène et le sodium (il en a des milliers d'autres) ;
                           l'étoile chaude : l'hydrogène et l'hélium.
  Les fonctions de calcul sont pures, essayées par optique-lycee.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, texteAuHalo, auCran } from "./commun.js";
import { glissiere } from "./son.js";

export const MODES_DU_LYCEE = ["refraction", "totale", "oeil", "raies"];
export const REGLAGES_DU_LYCEE = { refraction: ["indice"], totale: ["indice"], oeil: ["regard"], raies: ["element"] };
export const DEFAUTS_DU_LYCEE = {
  refraction: { indice: 1.5 },
  totale: { indice: 1.5 },
  oeil: { regard: 100000, retine: 17 },     // mm ; mm
  raies: { element: 1, etoile: 1 },          // 1 hydrogène, 2 sodium, 3 hélium ; 1 le Soleil, 2 une étoile chaude
};
export const BORNES_DU_LYCEE = { indice: [1, 3], regard: [100, 1000000], retine: [10, 30], element: [1, 3], etoile: [1, 2] };
export const VALEURS_DU_LYCEE = {
  indice: [{ nom: "du verre", valeur: 1.5 }, { nom: "de l'eau", valeur: 1.33 }, { nom: "du diamant", valeur: 2.42 }],
  regard: [{ nom: "au loin", valeur: 100000 }, { nom: "à 1 m", valeur: 1000 }, { nom: "à 25 cm", valeur: 250 }],
  element: [{ nom: "l'hydrogène", valeur: 1 }, { nom: "le sodium", valeur: 2 }, { nom: "l'hélium", valeur: 3 }],
};
export const MESURABLES_DU_LYCEE = { refraction: ["incidence", "refraction"], totale: ["incidence", "totale"], oeil: ["focale", "image", "nette"], raies: ["onde", "etoile", "lampe", "commune"] };

// ---- Les calculs ----------------------------------------------------------------------
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
export const NOMS_DES_MILIEUX = { 1.5: "le verre", 1.33: "l'eau", 2.42: "le diamant" };
const nomDuMilieu = (n) => NOMS_DES_MILIEUX[n] ?? "le milieu";
const ecrireLIndice = (n) => nombre(n, Math.round(n * 10) === n * 10 ? 1 : 2);
// L'angle réfracté, en degrés, du milieu n1 vers le milieu n2 (null : la réflexion totale).
export function angleRefracte(i, n1, n2) {
  const s = (n1 * Math.sin(rad(i))) / n2;
  return Math.abs(s) > 1 ? null : deg(Math.asin(s));
}
export const angleLimite = (n) => deg(Math.asin(1 / n));
// L'image dans l'œil : à OA′ mm derrière le cristallin de distance focale f mm, pour un objet à d mm.
export const imageDansLOeil = (f, d) => 1 / (1 / f - 1 / d);
export const focaleDuCristallin = (s) => Math.round((15 + 3 * Math.min(1, Math.max(0, s))) * 10) / 10;
export const RAIES = { 1: [410, 434, 486, 656], 2: [589, 590], 3: [447, 471, 492, 502, 588, 668] };
export const NOMS_DES_ELEMENTS = { 1: "l'hydrogène", 2: "le sodium", 3: "l'hélium" };
const LAMPES = { 1: "la lampe à hydrogène", 2: "la lampe à sodium", 3: "la lampe à hélium" };
export const ETOILES = { 1: { nom: "le Soleil", raies: [...RAIES[1], ...RAIES[2]] }, 2: { nom: "une étoile chaude", raies: [...RAIES[1], ...RAIES[3]] } };
export const ONDE = { de: 400, a: 700 };
export const sDeLOnde = (l) => (l - ONDE.de) / (ONDE.a - ONDE.de);
// Le nom d'une couleur, à la louche.
export function nomDeLaCouleur(l) {
  return l < 450 ? "du violet" : l < 480 ? "du bleu" : l < 500 ? "du bleu-vert" : l < 560 ? "du vert" : l < 590 ? "du jaune" : l < 620 ? "de l'orange" : "du rouge";
}
// La couleur d'une longueur d'onde, pour peindre l'arc-en-ciel (une approximation connue, par morceaux).
export function couleurDeLOnde(l) {
  let r = 0, v = 0, b = 0;
  if (l < 440) { r = (440 - l) / 60; b = 1; }
  else if (l < 490) { v = (l - 440) / 50; b = 1; }
  else if (l < 510) { v = 1; b = (510 - l) / 20; }
  else if (l < 580) { r = (l - 510) / 70; v = 1; }
  else if (l < 645) { r = 1; v = (645 - l) / 65; }
  else r = 1;
  const f = l < 420 ? 0.3 + (0.7 * (l - 380)) / 40 : 1;
  return `rgb(${Math.round(255 * r * f)}, ${Math.round(255 * v * f)}, ${Math.round(255 * b * f)})`;
}

const GLISSIERE = { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
export function geometrieDuLycee() { return GLISSIERE; }
export function ajusterDuLycee(r, mode, s) {
  if (mode === "refraction" || mode === "totale") return auCran(s, 80);
  if (mode === "oeil") return auCran(s, 30);
  // raies : par nanomètre, accroché à une raie de l'étoile ou de la lampe à 3 nm près.
  const l = ONDE.de + Math.min(1, Math.max(0, s)) * (ONDE.a - ONDE.de);
  const raies = [...ETOILES[r.etoile].raies, ...RAIES[r.element]];
  const proche = raies.reduce((a, b) => (Math.abs(b - l) < Math.abs(a - l) ? b : a));
  return sDeLOnde(Math.abs(proche - l) <= 3 ? proche : Math.round(l));
}

export function mesuresDuLycee(r, mode, s) {
  const t = Math.min(1, Math.max(0, s));
  if (mode === "refraction") {
    const incidence = Math.round(t * 80), refraction = angleRefracte(incidence, 1, r.indice);
    return { incidence, refraction, jauge: null,
      lignes: ["dans l'air : i₁ = " + nombre(incidence) + "°", "dans " + nomDuMilieu(r.indice) + " : i₂ = " + nombre(refraction, 1) + "°"] };
  }
  if (mode === "totale") {
    const incidence = Math.round(t * 80), sortie = angleRefracte(incidence, r.indice, 1);
    return { incidence, sortie, totale: sortie === null ? 1 : 0, limite: angleLimite(r.indice), jauge: null,
      lignes: ["dans " + nomDuMilieu(r.indice) + " : i = " + nombre(incidence) + "°", sortie === null ? "rien ne sort : réflexion totale" : "dans l'air : r = " + nombre(sortie, 1) + "°"] };
  }
  if (mode === "oeil") {
    const focale = focaleDuCristallin(t), image = imageDansLOeil(focale, r.regard), nette = Math.abs(image - r.retine) <= 0.05 + 1e-9 ? 1 : 0;
    return { focale, image, nette, jauge: null,
      lignes: ["le cristallin : f′ = " + nombre(focale, 1) + " mm", "l'image se forme à " + nombre(image, 1) + " mm",
        nette ? "sur la rétine : nette" : image < r.retine ? "devant la rétine : floue" : "derrière la rétine : floue"] };
  }
  const onde = Math.round(ONDE.de + t * (ONDE.a - ONDE.de)), etoile = ETOILES[r.etoile] ?? ETOILES[1];
  const dansLEtoile = etoile.raies.includes(onde) ? 1 : 0, dansLaLampe = RAIES[r.element].includes(onde) ? 1 : 0;
  return { onde, etoile: dansLEtoile, lampe: dansLaLampe, commune: dansLEtoile && dansLaLampe ? 1 : 0, jauge: null,
    lignes: ["λ = " + onde + " nm, " + nomDeLaCouleur(onde), etoile.nom + " : " + (dansLEtoile ? "une raie noire" : "pas de raie"), NOMS_DES_ELEMENTS[r.element] + " : " + (dansLaLampe ? "une raie" : "pas de raie")] };
}

// ---- Le dessin ------------------------------------------------------------------------
const RAYON = "#f2b705", VERRE = "rgba(169, 216, 234, 0.45)";
function trait(ctx, x1, y1, x2, y2, { teinte = RAYON, epaisseur = 2.5, alpha = 1, pointilles = false } = {}) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round"; if (pointilles) ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
// Un rayon de A vers B, avec une pointe en son milieu qui dit le sens de la lumière.
function rayon(ctx, ax, ay, bx, by, alpha = 1) {
  trait(ctx, ax, ay, bx, by, { alpha });
  const mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay);
  if (L < 20) return;
  const ux = (bx - ax) / L, uy = (by - ay) / L;
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = RAYON; ctx.beginPath();
  ctx.moveTo(mx + 6 * ux, my + 6 * uy); ctx.lineTo(mx - 4 * ux - 4 * uy, my - 4 * uy + 4 * ux); ctx.lineTo(mx - 4 * ux + 4 * uy, my - 4 * uy - 4 * ux); ctx.closePath(); ctx.fill(); ctx.restore();
}
function arcDAngle(ctx, x, y, rayonDeLArc, de, a, accent) {
  if (Math.abs(a - de) < 1e-3) return;
  ctx.save(); ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, rayonDeLArc, Math.min(de, a), Math.max(de, a)); ctx.stroke(); ctx.restore();
}
const I = { x: 160, y: 150 }, BAS = 232, LONG = 80;
// Les deux milieux, la surface et la normale ; le verre (ou l'eau) en bas.
function milieux(ctx, n) {
  ctx.save(); ctx.fillStyle = VERRE; ctx.fillRect(16, I.y, 288, BAS - I.y);
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(16, I.y); ctx.lineTo(304, I.y); ctx.stroke(); ctx.restore();
  trait(ctx, I.x, 70, I.x, BAS, { teinte: ENCRE_DOUCE, epaisseur: 1, pointilles: true });
  texteAuHalo(ctx, "l'air, n = 1", 22, 88, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  texteAuHalo(ctx, nomDuMilieu(n) + ", n = " + ecrireLIndice(n), 22, BAS - 8, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left", halo: "#dcecf2" });
}
function dessinerLaRefraction(ctx, g, m, o) {
  const i1 = rad(m.incidence), i2 = rad(m.refraction ?? 0);
  milieux(ctx, o.r.indice);
  // Le reflet, pâle ; le rayon qui arrive ; le rayon réfracté, coupé au bas du bloc.
  trait(ctx, I.x, I.y, I.x + 60 * Math.sin(i1), I.y - 60 * Math.cos(i1), { alpha: 0.25 });
  rayon(ctx, I.x - LONG * Math.sin(i1), I.y - LONG * Math.cos(i1), I.x, I.y);
  const L2 = Math.min(LONG, (BAS - I.y - 2) / Math.max(0.05, Math.cos(i2)));
  rayon(ctx, I.x, I.y, I.x + L2 * Math.sin(i2), I.y + L2 * Math.cos(i2));
  arcDAngle(ctx, I.x, I.y, 26, -Math.PI / 2 - i1, -Math.PI / 2, o.accent);
  arcDAngle(ctx, I.x, I.y, 26, Math.PI / 2 - i2, Math.PI / 2, o.accent);
  // Les noms des angles, juste au-delà de chaque rayon (du côté opposé à la normale), pour ne pas le couvrir.
  const a1 = rad(Math.min(80, m.incidence + 16)), a2 = rad(Math.min(80, (m.refraction ?? 0) + 16));
  texteAuHalo(ctx, "i₁", I.x - 42 * Math.sin(a1), I.y - 42 * Math.cos(a1) + 4, { taille: 11, gras: true, teinte: o.accent });
  texteAuHalo(ctx, "i₂", I.x + 42 * Math.sin(a2), I.y + 42 * Math.cos(a2) + 4, { taille: 11, gras: true, teinte: o.accent, halo: "#dcecf2" });
  glissiere(ctx, g, o.s, o.accent, [[0, "0°"], [0.25, "20°"], [0.5, "40°"], [0.75, "60°"], [1, "80°"]]);
  texteAuHalo(ctx, o.nom ?? "l'angle", 40, 244, { taille: 11, alignement: "left" });
}
function dessinerLaReflexionTotale(ctx, g, m, o) {
  const i = rad(m.incidence);
  milieux(ctx, o.r.indice);
  // Le rayon arrive par en bas, dans le verre ; une part se réfléchit (pâle), le reste sort, s'il peut.
  const Lr = Math.min(LONG, (BAS - I.y - 2) / Math.max(0.05, Math.cos(i)));
  rayon(ctx, I.x - Lr * Math.sin(i), I.y + Lr * Math.cos(i), I.x, I.y);
  rayon(ctx, I.x, I.y, I.x + Lr * Math.sin(i), I.y + Lr * Math.cos(i), m.totale ? 1 : 0.3);
  if (!m.totale) { const r = rad(m.sortie); rayon(ctx, I.x, I.y, I.x + LONG * Math.sin(r), I.y - LONG * Math.cos(r)); arcDAngle(ctx, I.x, I.y, 26, -Math.PI / 2, -Math.PI / 2 + r, o.accent); }
  arcDAngle(ctx, I.x, I.y, 26, Math.PI / 2, Math.PI / 2 + i, o.accent);
  const a = rad(Math.min(80, m.incidence + 16));
  texteAuHalo(ctx, "i", I.x - 42 * Math.sin(a), I.y + 42 * Math.cos(a) + 4, { taille: 11, gras: true, teinte: o.accent, halo: "#dcecf2" });
  if (m.totale) texteAuHalo(ctx, "tout est réfléchi", 300, 140, { taille: 11, gras: true, teinte: COULEURS.rouge, alignement: "right" });
  glissiere(ctx, g, o.s, o.accent, [[0, "0°"], [0.25, "20°"], [0.5, "40°"], [0.75, "60°"], [1, "80°"]]);
  texteAuHalo(ctx, o.nom ?? "l'angle", 40, 244, { taille: 11, alignement: "left" });
}
// L'œil : le cristallin en x = 161, la rétine 17 mm plus loin (6,4 pixels par mm) ; un arbre à
// gauche ; trois rayons partis du haut de l'arbre. Le point où ils se croisent est placé à huit fois
// son écart réel à la rétine, pour qu'on le voie.
function dessinerLOeil(ctx, g, m, o) {
  const r = o.r, cx = 161, retine = cx + 6.4 * r.retine, axe = 150, k = 6.4 * 8;
  // Le globe : un cercle dont le fond, la rétine, passe par x = 270 sur l'axe.
  ctx.save(); ctx.fillStyle = "#fbf7ee"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(213, axe, 58, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(213, axe, 58, -0.75, 0.75); ctx.stroke();
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillStyle = "rgba(169, 216, 234, 0.35)"; ctx.beginPath(); ctx.moveTo(158, 122); ctx.quadraticCurveTo(138, axe, 158, 178); ctx.fill(); ctx.stroke(); ctx.restore();
  // Le cristallin, d'autant plus bombé que sa distance focale est courte.
  const e = 4 + (18 - m.focale) * 4, demi = 24;
  ctx.save(); ctx.fillStyle = "rgba(169, 216, 234, 0.8)"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(cx, axe - demi); ctx.quadraticCurveTo(cx + e, axe, cx, axe + demi); ctx.quadraticCurveTo(cx - e, axe, cx, axe - demi); ctx.fill(); ctx.stroke(); ctx.restore();
  // L'arbre, petit : ainsi son image tombe près de l'axe, sur le fond du globe.
  ctx.save(); ctx.fillStyle = "#8a6a4a"; ctx.fillRect(47, axe - 10, 4, 10); ctx.fillStyle = "#4f9a5a"; ctx.beginPath(); ctx.arc(49, axe - 18, 9, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  trait(ctx, 20, axe, 300, axe, { teinte: ENCRE_DOUCE, epaisseur: 1, pointilles: true });
  // Les rayons : du haut de l'arbre au cristallin, puis vers le point où ils se croisent.
  const haut = { x: 49, y: axe - 18 }, xi = Math.min(retine + 40, Math.max(cx + 50, retine + k * (m.image - r.retine)));
  const pente = (axe - haut.y) / (cx - haut.x), yi = axe + pente * (xi - cx);
  const sur = (p, q, x) => p.y + ((q.y - p.y) * (x - p.x)) / (q.x - p.x);
  let bas = Infinity, hautDeLaTache = -Infinity;
  for (const yl of [axe - demi + 4, axe, axe + demi - 4]) {
    trait(ctx, haut.x, haut.y, cx, yl, { epaisseur: 1.5, alpha: 0.9 });
    const fin = { x: Math.min(xi, retine), y: sur({ x: cx, y: yl }, { x: xi, y: yi }, Math.min(xi, retine)) };
    trait(ctx, cx, yl, fin.x, fin.y, { epaisseur: 1.5, alpha: 0.9 });
    let yr = fin.y;
    if (xi < retine) { yr = sur({ x: cx, y: yl }, { x: xi, y: yi }, retine); trait(ctx, xi, yi, retine, yr, { epaisseur: 1.5, alpha: 0.6 }); }
    bas = Math.min(bas, yr); hautDeLaTache = Math.max(hautDeLaTache, yr);
  }
  // Sur la rétine : un point net, ou une tache.
  ctx.save(); ctx.fillStyle = m.nette ? o.accent : "rgba(214, 69, 80, 0.6)";
  if (m.nette) { ctx.beginPath(); ctx.arc(retine, yi, 4, 0, 2 * Math.PI); ctx.fill(); } else ctx.fillRect(retine - 3, bas, 6, Math.max(3, hautDeLaTache - bas));
  ctx.restore();
  texteAuHalo(ctx, "le cristallin", cx - 14, axe - 42, { taille: 10, teinte: ENCRE_DOUCE, alignement: "right" });
  texteAuHalo(ctx, "la rétine", 284, 94, { taille: 10, teinte: COULEURS.rouge });
  texteAuHalo(ctx, "écarts grossis 8 fois", 306, 230, { taille: 9, teinte: ENCRE_DOUCE, alignement: "right" });
  glissiere(ctx, g, o.s, o.accent, [[0, "15 mm"], [1 / 3, "16"], [2 / 3, "17"], [1, "18 mm"]]);
  texteAuHalo(ctx, o.nom ?? "le cristallin", 40, 244, { taille: 11, alignement: "left" });
}
// Les raies : l'étoile en haut, la lampe en bas, de 400 à 700 nm (0,8 pixel par nm).
function dessinerLesRaies(ctx, g, m, o) {
  const r = o.r, xl = (l) => 40 + (240 * (l - ONDE.de)) / (ONDE.a - ONDE.de), etoile = ETOILES[r.etoile] ?? ETOILES[1];
  const H1 = 80, H2 = 150, h = 30;
  ctx.save();
  for (let x = 40; x < 280; x++) { ctx.fillStyle = couleurDeLOnde(ONDE.de + ((x - 40) * (ONDE.a - ONDE.de)) / 240); ctx.fillRect(x, H1, 1.2, h); }
  ctx.fillStyle = "#000"; for (const l of etoile.raies) ctx.fillRect(xl(l) - 0.8, H1, 1.6, h);
  ctx.fillRect(40, H2, 240, h);
  for (const l of RAIES[r.element]) { ctx.fillStyle = couleurDeLOnde(l); ctx.fillRect(xl(l) - 1, H2, 2, h); }
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 1; ctx.strokeRect(40, H1, 240, h); ctx.strokeRect(40, H2, 240, h); ctx.restore();
  texteAuHalo(ctx, etoile.nom + " (son spectre)", 40, H1 - 6, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  texteAuHalo(ctx, LAMPES[r.element], 40, H2 - 6, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  for (const l of [400, 500, 600, 700]) {
    trait(ctx, xl(l), H2 + h, xl(l), H2 + h + 4, { teinte: ENCRE_DOUCE, epaisseur: 1 });
    texteAuHalo(ctx, l === 700 ? "700 nm" : String(l), xl(l), H2 + h + 15, { taille: 10, teinte: ENCRE_DOUCE });
  }
  trait(ctx, xl(m.onde), H1 - 2, xl(m.onde), H2 + h + 2, { teinte: o.accent, epaisseur: 1.5, pointilles: true });
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? "le repère", 40, 244, { taille: 11, alignement: "left" });
}
export function dessinerDuLycee(ctx, g, m, o) {
  ({ refraction: dessinerLaRefraction, totale: dessinerLaReflexionTotale, oeil: dessinerLOeil, raies: dessinerLesRaies })[o.mode](ctx, g, m, o);
}
