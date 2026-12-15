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

  Et un mode de plus, le même jour, pour « Dix lâchers, dix temps » (chute12, la variabilité de la
  mesure, un talon de seconde jusque-là), essayé par mouvement-dix.test.js :

    dix    : une balle lâchée de 2 m tombe en 0,64 s (√(2h ÷ g)). Vingt élèves chronomètrent la même
             chute : au chronomètre, à la main (le pouce part et s'arrête en retard, de façon
             inégale : une moyenne de 0,65 s, un écart-type d'environ 0,05 s, et une mesure ratée,
             la septième, à 0,78 s) ; ou à la vidéo, en comptant les images (50 par seconde : des
             temps de 0,62, 0,64 ou 0,66 s, un écart-type d'environ 0,01 s). Le curseur prend les
             mesures une à une, de 1 à 20 ; chacune pose un carré dans l'histogramme (des classes
             de 0,02 s), la dernière en couleur. Le compteur écrit la mesure, la moyenne et
             l'écart-type de celles déjà prises. L'écart-type est celui des physiciens et du tableur
             (on divise par n − 1) : il faut deux mesures pour en avoir un.

  Pour un mouvement à accélération constante, Mₖ₋₁Mₖ₊₁ ÷ 0,2 s donne la vitesse EXACTE en Mₖ (la
  moyenne des deux vitesses, qui est celle du milieu) : le « environ » de la carte vaut pour une
  vraie photo, où les points sont pointés à la main. Les positions sont calculées, pas simulées.
  Les fonctions de calcul sont pures, essayées par mouvement.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, longueurDuChemin, texteAuHalo, auCran } from "./commun.js";
import { glissiere } from "./son.js";

const MODES = ["chrono", "dix"];
const REGLAGES = { chrono: ["lancer"], dix: ["releve"] };
const DEFAUTS = { chrono: { lancer: 1, pesanteur: 9.8, pas: 0.1 }, dix: { releve: 1 } };   // 1 en cloche, 2 à l'horizontale, 3 lâchée ; m/s² ; s entre deux images ; 1 au chronomètre, 2 à la vidéo
const BORNES = { lancer: [1, 3], pesanteur: [1, 30], pas: [0.05, 0.2], releve: [1, 2] };
const VALEURS = { lancer: [{ nom: "en cloche", valeur: 1 }, { nom: "horizontal", valeur: 2 }, { nom: "sans élan", valeur: 3 }],
  releve: [{ nom: "chronomètre", valeur: 1 }, { nom: "vidéo", valeur: 2 }] };
const MESURABLES = { chrono: ["image", "vitesse", "angle"], dix: ["mesures", "valeur", "moyenne", "ecart"] };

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

// ---- Dix lâchers, dix temps (dix, chute12) ------------------------------------------------
// La durée de la chute depuis 2 m, √(2h ÷ g) = 0,64 s, et les vingt temps relevés, en secondes.
export const HAUTEUR_DU_LACHER = 2, DUREE_VRAIE = Math.sqrt((2 * HAUTEUR_DU_LACHER) / 9.8);
export const RELEVES = {
  1: { nom: "au chronomètre", temps: [0.66, 0.59, 0.71, 0.63, 0.68, 0.62, 0.78, 0.64, 0.60, 0.67, 0.65, 0.70, 0.61, 0.66, 0.63, 0.69, 0.58, 0.64, 0.67, 0.62] },
  2: { nom: "à la vidéo", temps: [0.64, 0.62, 0.64, 0.66, 0.64, 0.64, 0.62, 0.66, 0.64, 0.64, 0.66, 0.62, 0.64, 0.64, 0.66, 0.64, 0.62, 0.64, 0.66, 0.64] },
};
const releve = (k) => RELEVES[k] ?? RELEVES[1];
export const moyenne = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
// L'écart-type des physiciens et du tableur : on divise par n − 1. Rien avant deux mesures.
export function ecartType(xs) {
  if (xs.length < 2) return null;
  const m = moyenne(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}
// L'histogramme : des classes de 0,02 s, de 0,56 à 0,80 s ; la classe d'un temps, de 0 à 11.
export const CLASSE = 0.02, DEBUT_DES_CLASSES = 0.56, CLASSES = 12;
export const classeDe = (t) => Math.min(CLASSES - 1, Math.max(0, Math.floor((t - DEBUT_DES_CLASSES) / CLASSE + 1e-9)));
const MESURES_AU_PLUS = 20;

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

// Le chemin du curseur : les images de la deuxième à l'avant-dernière, reliées. Pour dix, une glissière.
function geometrie(r, mode) {
  if (mode === "dix") return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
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
  if (mode === "dix") return auCran(s, MESURES_AU_PLUS - 1);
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
  if (mode === "dix") {
    const R = releve(r.releve), n = 1 + Math.round(Math.min(1, Math.max(0, s)) * (MESURES_AU_PLUS - 1));
    const pris = R.temps.slice(0, n), valeur = pris[n - 1], m = moyenne(pris), e = ecartType(pris);
    return { mesures: n, valeur, moyenne: m, ecart: e ?? 0, pris, jauge: null,
      lignes: ["mesure n° " + n + " : " + nombre(valeur, 2) + " s", "moyenne des " + n + " : " + nombre(m, 2) + " s",
        e === null ? "une mesure : pas d'écart-type" : "écart-type : " + nombre(e, 2) + " s"] };
  }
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
// Dix lâchers : un chronomètre (ou une pellicule) qui affiche la mesure, l'histogramme des mesures
// prises, la moyenne en trait plein et la bande d'un écart-type de part et d'autre, la vraie durée en pointillés.
const XH = (t) => 40 + ((t - DEBUT_DES_CLASSES) / (CLASSE * CLASSES)) * 240, BASE = 212, CARRE = 9;
function dessinerLesDix(ctx, g, m, o) {
  const video = o.r.releve === 2;
  // L'appareil, en haut à gauche, et la mesure qu'il affiche.
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  if (video) {
    ctx.fillRect(14, 22, 74, 40); ctx.strokeRect(14, 22, 74, 40);
    ctx.fillStyle = ENCRE; for (let x = 18; x < 88; x += 10) { ctx.fillRect(x, 25, 5, 4); ctx.fillRect(x, 55, 5, 4); }
  } else {
    ctx.beginPath(); ctx.arc(51, 46, 22, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ENCRE; ctx.fillRect(47, 18, 8, 5);
  }
  ctx.restore();
  texteAuHalo(ctx, nombre(m.valeur, 2) + " s", 51, 51, { taille: 12, gras: true, teinte: o.accent });
  texteAuHalo(ctx, video ? "à la vidéo" : "au chronomètre", 14, 84, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  // La bande d'un écart-type, la moyenne, la vraie durée.
  if (m.pris.length >= 2) {
    ctx.save(); ctx.fillStyle = o.accent; ctx.globalAlpha = 0.12;
    ctx.fillRect(XH(m.moyenne - m.ecart), 104, XH(m.moyenne + m.ecart) - XH(m.moyenne - m.ecart), BASE - 104); ctx.restore();
  }
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(XH(DUREE_VRAIE), 112); ctx.lineTo(XH(DUREE_VRAIE), BASE); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, "vraie durée", XH(DUREE_VRAIE) - 4, 110, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(XH(m.moyenne), 100); ctx.lineTo(XH(m.moyenne), BASE); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, "moyenne", XH(m.moyenne) + 4, 98, { taille: 10, gras: true, alignement: "left", teinte: o.accent });
  // L'histogramme : un carré par mesure, empilés dans leur classe ; la dernière en couleur.
  const piles = new Array(CLASSES).fill(0);
  m.pris.forEach((t, i) => {
    const c = classeDe(t), x = 40 + c * 20 + 2, y = BASE - (piles[c] + 1) * (CARRE + 1);
    piles[c] += 1;
    ctx.save(); ctx.fillStyle = i === m.pris.length - 1 ? o.accent : "#d9d5cb"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1;
    ctx.fillRect(x, y, 16, CARRE); ctx.strokeRect(x, y, 16, CARRE); ctx.restore();
  });
  // L'axe des temps.
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(40, BASE); ctx.lineTo(280, BASE);
  for (let k = 0; k <= CLASSES; k += 2) { const x = 40 + k * 20; ctx.moveTo(x, BASE); ctx.lineTo(x, BASE + 4); }
  ctx.stroke(); ctx.restore();
  for (let k = 0; k <= CLASSES; k += 4) texteAuHalo(ctx, nombre(DEBUT_DES_CLASSES + k * CLASSE, 2) + (k === CLASSES ? " s" : ""), 40 + k * 20, BASE + 15, { taille: 10, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "1"], [1, "20 mesures"]]);
  texteAuHalo(ctx, o.nom ?? "les mesures", 40, 240, { taille: 11, alignement: "left" });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}
function dessiner(ctx, g, m, o) {
  if (o.mode === "dix") return dessinerLesDix(ctx, g, m, o);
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
