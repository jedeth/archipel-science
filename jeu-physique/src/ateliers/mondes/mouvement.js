/*
  LE MONDE DU MOUVEMENT (14 décembre 2026, pour « La flèche de la vitesse », chute11, en seconde)
  ==============================================================================================
  Un monde sans moteur, comme l'optique et le circuit : le premier corps est un CURSEUR (un disque)
  qu'on traîne, et un compteur écrit les mesures en haut à droite. Un mode :

    chrono : la chronophotographie d'une balle, une image toutes les 0,1 s, vue de côté (100 pixels
             pour 1 m). On promène le curseur d'image en image (pas sur la première ni sur la
             dernière : il faut une voisine de chaque côté). En Mₖ, la flèche de la vitesse part de la
             balle : sa direction est celle de Mₖ₋₁Mₖ₊₁, sa longueur dit la vitesse, Mₖ₋₁Mₖ₊₁ ÷ 0,2 s
             (16 pixels pour 1 m/s). Le segment Mₖ₋₁Mₖ₊₁ est tracé en pointillés. Dès la deuxième
             image, la flèche de l'image d'avant est recopiée en gris au même point, et la
             différence des deux, Δv, va de sa pointe à celle de la flèche : 0,98 m/s vers le bas,
             à chaque image, comme le poids (9,8 m/s² pendant 0,1 s).
             Trois lancers : en cloche (3 m/s vers l'avant, 2,94 m/s vers le haut : la balle est au
             plus haut à la troisième image, et la vitesse y vaut 3 m/s, à l'horizontale), à
             l'horizontale (3 m/s), ou lâchée sans vitesse (la chute libre).

  Pour un mouvement à accélération constante, Mₖ₋₁Mₖ₊₁ ÷ 0,2 s donne la vitesse EXACTE en Mₖ (la
  moyenne des deux vitesses, qui est celle du milieu) : le « environ » de la carte vaut pour une
  vraie photo, où les points sont pointés à la main. Les positions sont calculées, pas simulées.
  Les fonctions de calcul sont pures, essayées par mouvement.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, longueurDuChemin, texteAuHalo } from "./commun.js";

const MODES = ["chrono"];
const REGLAGES = { chrono: ["lancer"] };
const DEFAUTS = { chrono: { lancer: 1, pesanteur: 9.8, pas: 0.1 } };   // 1 en cloche, 2 à l'horizontale, 3 lâchée ; m/s² ; s entre deux images
const BORNES = { lancer: [1, 3], pesanteur: [1, 30], pas: [0.05, 0.2] };
const VALEURS = { lancer: [{ nom: "en cloche", valeur: 1 }, { nom: "horizontal", valeur: 2 }, { nom: "sans élan", valeur: 3 }] };
const MESURABLES = { chrono: ["image", "vitesse", "angle"] };

// ---- Les calculs ----------------------------------------------------------------------
// Les trois lancers : la vitesse de départ (m/s, vers l'avant et vers le haut) et le point de départ
// (en pixels) ; 100 pixels valent 1 m. Le sol est en SOL ; les images s'arrêtent avant lui.
export const LANCERS = {
  1: { vx: 3, vy: 2.94, x0: 40, y0: 140 },
  2: { vx: 3, vy: 0, x0: 40, y0: 80 },
  3: { vx: 0, vy: 0, x0: 110, y0: 40 },
};
export const PIXELS_PAR_METRE = 100, PIXELS_PAR_M_S = 16, SOL = 262;
/**
 * Les images de la chronophotographie : la position de la balle (en pixels) toutes les « pas »
 * secondes, depuis le lâcher, tant qu'elle est au-dessus du sol (à 12 pixels près) et dans la vue.
 */
export function imagesDuLancer(lancer, pesanteur = 9.8, pas = 0.1) {
  const L = LANCERS[lancer] ?? LANCERS[1], images = [];
  for (let k = 0; k < 40; k++) {
    const t = k * pas, x = L.x0 + PIXELS_PAR_METRE * L.vx * t, y = L.y0 - PIXELS_PAR_METRE * (L.vy * t - (pesanteur * t * t) / 2);
    if (y > SOL - 30 || x > 300) break;
    images.push({ x, y, t });
  }
  return images;
}
/**
 * La vitesse en l'image k, par la règle de la carte : Mₖ₋₁Mₖ₊₁ ÷ (2 × pas).
 * Renvoie : { vx, vy } en m/s (vy vers le haut), la valeur v, la corde en mètres, l'angle en degrés
 * au-dessus de l'horizontale (négatif quand la balle descend).
 */
export function vitesseALImage(images, k, pas = 0.1) {
  const a = images[k - 1], b = images[k + 1];
  const dx = (b.x - a.x) / PIXELS_PAR_METRE, dy = -(b.y - a.y) / PIXELS_PAR_METRE;
  const vx = dx / (2 * pas), vy = dy / (2 * pas), v = Math.hypot(vx, vy);
  return { vx, vy, v, corde: Math.hypot(dx, dy), angle: (Math.atan2(vy, vx) * 180) / Math.PI };
}
// Les chiffres en indice, pour écrire M₃.
const INDICES = "₀₁₂₃₄₅₆₇₈₉";
export const enIndice = (n) => String(n).split("").map((c) => INDICES[Number(c)]).join("");

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

// Le chemin du curseur : les images de la deuxième à l'avant-dernière, reliées.
function geometrie(r) {
  const images = imagesDuLancer(r.lancer, r.pesanteur, r.pas);
  return { images, chemin: images.slice(1, -1).map(({ x, y }) => ({ x, y })) };
}
// La fraction du chemin de chaque image où le curseur peut s'arrêter (la première du chemin est M₁).
function crans(chemin) {
  const L = longueurDuChemin(chemin), fractions = [0];
  for (let k = 1; k < chemin.length; k++) fractions.push(fractions[k - 1] + Math.hypot(chemin[k].x - chemin[k - 1].x, chemin[k].y - chemin[k - 1].y) / L);
  return fractions;
}
// Le curseur s'arrête toujours sur une image : la plus proche.
function ajuster(r, mode, s) {
  const f = crans(geometrie(r).chemin);
  return f.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
}
// Le numéro de l'image où est le curseur.
function imageDuCurseur(chemin, s) {
  const f = crans(chemin);
  let k = 0;
  for (let i = 1; i < f.length; i++) if (Math.abs(f[i] - s) < Math.abs(f[k] - s)) k = i;
  return k + 1;
}

function mesures(r, mode, s) {
  const { images, chemin } = geometrie(r), k = imageDuCurseur(chemin, s);
  const v = vitesseALImage(images, k, r.pas);
  const lignes = ["M" + enIndice(k) + " : t = " + nombre(images[k].t, 1) + " s",
    "M" + enIndice(k - 1) + "M" + enIndice(k + 1) + " = " + nombre(v.corde * 100) + " cm en " + nombre(2 * r.pas, 1) + " s",
    "v = " + nombre(v.v, 2) + " m/s"];
  let dv = null;
  if (k >= 2) {
    const avant = vitesseALImage(images, k - 1, r.pas);
    dv = { x: v.vx - avant.vx, y: v.vy - avant.vy };
    const vers = Math.abs(dv.x) < 1e-6 ? (dv.y < 0 ? ", vers le bas" : ", vers le haut") : "";
    lignes.push("Δv = " + nombre(Math.hypot(dv.x, dv.y), 2) + " m/s" + vers);
  }
  return { image: k, vitesse: v.v, angle: v.angle, vx: v.vx, vy: v.vy, dv, jauge: null, lignes };
}

// ---- Le dessin ------------------------------------------------------------------------
// Une flèche de (x, y) à (x + dx, y + dy), avec sa pointe.
function fleche(ctx, x, y, dx, dy, teinte, epaisseur = 3) {
  const L = Math.hypot(dx, dy);
  if (L < 1) return;
  const ux = dx / L, uy = dy / L, p = Math.min(9, L * 0.6);
  ctx.save(); ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx - ux * p * 0.8, y + dy - uy * p * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx - ux * p - uy * p * 0.5, y + dy - uy * p + ux * p * 0.5); ctx.lineTo(x + dx - ux * p + uy * p * 0.5, y + dy - uy * p - ux * p * 0.5); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function dessiner(ctx, g, m, o) {
  const r = o.r, images = g.images, k = m.image, ici = images[k];
  // Le sol.
  ctx.save(); ctx.fillStyle = COULEURS.gris; ctx.fillRect(0, SOL, o.LARGEUR, o.HAUTEUR - SOL); ctx.restore();
  // Les images de la balle, numérotées : au-dessus pour un lancer, de part et d'autre pour une chute.
  images.forEach((p, i) => {
    ctx.save(); ctx.fillStyle = "#f2d9a6"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
    const chute = r.lancer === 3, gauche = i % 2 === 0;
    texteAuHalo(ctx, "M" + enIndice(i), chute ? p.x + (gauche ? -10 : 10) : p.x, chute ? p.y + 4 : p.y - 10, { taille: 10, teinte: ENCRE_DOUCE, alignement: chute ? (gauche ? "right" : "left") : "center" });
  });
  // La corde Mₖ₋₁Mₖ₊₁, en pointillés.
  const a = images[k - 1], b = images[k + 1];
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
  // La flèche d'avant, recopiée en gris, et Δv en rouge, de sa pointe à celle de la flèche.
  const F = PIXELS_PAR_M_S, vx = m.vx * F, vy = -m.vy * F;
  if (m.dv) {
    const ax = vx - m.dv.x * F, ay = vy + m.dv.y * F;
    fleche(ctx, ici.x, ici.y, ax, ay, "#b9b2a3", 2.5);
    fleche(ctx, ici.x + ax, ici.y + ay, m.dv.x * F, -m.dv.y * F, COULEURS.rouge, 2.5);
    // « Δv » à côté de la petite flèche rouge : à gauche pour une chute, ou quand la droite manque de place.
    const aGauche = r.lancer === 3 || ici.x + ax > o.LARGEUR - 40;
    texteAuHalo(ctx, "Δv", ici.x + ax + (aGauche ? -12 : 12), ici.y + ay + 8, { taille: 11, gras: true, teinte: COULEURS.rouge, alignement: aGauche ? "right" : "left" });
  }
  fleche(ctx, ici.x, ici.y, vx, vy, o.accent, 3);
  // Le curseur : un anneau autour de la balle.
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ici.x, ici.y, 10, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
  // Son nom, sur le sol : sous l'anneau, il cacherait les images voisines.
  texteAuHalo(ctx, (o.nom ?? "la flèche") + " : traîne-la d'image en image", 10, SOL + 13, { taille: 11, alignement: "left", teinte: ENCRE_DOUCE, halo: COULEURS.gris });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const MOUVEMENT = {
  monde: "mouvement", nom: "le monde du mouvement",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, dessiner,
};
// Pour les essais : la fraction du chemin où le curseur est sur l'image k.
export function sDeLImage(r, k) { return crans(geometrie(r).chemin)[k - 1]; }
