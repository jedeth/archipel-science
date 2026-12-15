/*
  LE MONDE DE L'OPTIQUE (10 décembre 2026, pour « Le rayon » au collège)
  =====================================================================
  Un monde sans moteur : le premier corps est un CURSEUR (un disque) qu'on traîne, un compteur
  écrit les mesures en haut à droite. Quatre modes, un par étape (le quatrième pour « Le ciel ») :

    foyer   : des rayons parallèles (ceux du Soleil) traversent une lentille ; on glisse un
              écran de papier derrière elle. La tache se resserre jusqu'au foyer, où le papier
              noircit, puis s'élargit de nouveau. La lentille se règle : très bombée (20
              dioptries, foyer à 5 cm), peu bombée (8 dioptries, 12,5 cm), une vitre (rien) ;
    image   : une bougie glissée le long de l'axe d'une lentille de 4 cm de distance focale ;
              deux rayons (celui qui passe par le centre, celui qui arrive parallèle et ressort
              par le foyer) construisent l'image : renversée et réelle au-delà du foyer, droite
              et agrandie en deçà (la loupe). 1 ÷ OA′ − 1 ÷ OA = 1 ÷ f′ ;
    lumiere : la distance d'un voyage, de 1 000 km à un milliard de km (puissances de dix), de
              la Terre à la Lune, au Soleil, à Jupiter ; un éclair part de la Terre, le compteur
              dit combien de temps met la lumière (300 000 km/s), ou une fusée, ou un avion ;
    annees  : (14 décembre 2026, pour « Le ciel » 12) la même règle des puissances de dix, de 10⁵ à
              10²⁰ km, de la Lune à la galaxie d'Andromède, avec l'étoile voisine et Sirius ; un trait
              doré marque une année-lumière, 9,46 × 10¹² km. Le compteur écrit la distance en écriture
              scientifique, puis en « temps de lumière » (secondes-lumière… années-lumière), puis le
              temps du voyage : la même distance, mais dix mille fois plus de temps pour une fusée.
  Et, le 14 décembre 2026, quatre modes du lycée (la fin de « Le rayon » en seconde), écrits dans
  optique-lycee.js et branchés ici : refraction (rayon9), totale (rayon10), oeil (rayon14),
  raies (rayon11).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, dureeLisible, auCran, texteAuHalo } from "./commun.js";
import { exposant } from "./puissances.js";
import { MODES_DU_LYCEE, REGLAGES_DU_LYCEE, DEFAUTS_DU_LYCEE, BORNES_DU_LYCEE, VALEURS_DU_LYCEE, MESURABLES_DU_LYCEE,
  mesuresDuLycee, geometrieDuLycee, ajusterDuLycee, dessinerDuLycee } from "./optique-lycee.js";

const MODES = ["foyer", "image", "lumiere", "annees", ...MODES_DU_LYCEE];
const REGLAGES = { foyer: ["lentille"], image: [], lumiere: ["messager"], annees: ["messager"], ...REGLAGES_DU_LYCEE };
const DEFAUTS = {
  foyer: { lentille: 20, faisceau: 4.4 },        // dioptries, demi-largeur du faisceau en cm
  image: { focale: 4, objet: 3 },                // cm, cm (la hauteur de la bougie)
  lumiere: { messager: 300000 },                 // km/s
  annees: { messager: 300000 },                  // km/s
  ...DEFAUTS_DU_LYCEE,
};
const BORNES = { lentille: [0, 50], faisceau: [1, 6], focale: [2, 8], objet: [1, 5], messager: [0.01, 300000], ...BORNES_DU_LYCEE };
const VALEURS = {
  lentille: [{ nom: "très bombée", valeur: 20 }, { nom: "peu bombée", valeur: 8 }, { nom: "une vitre", valeur: 0 }],
  messager: [{ nom: "la lumière", valeur: 300000 }, { nom: "une fusée", valeur: 11 }, { nom: "un avion", valeur: 0.25 }],
  ...VALEURS_DU_LYCEE,
};
const MESURABLES = { foyer: ["tache", "distance"], image: ["grandissement", "image", "objet"], lumiere: ["temps", "distance"], annees: ["annees", "distance", "temps"], ...MESURABLES_DU_LYCEE };

// ---- Les calculs ----------------------------------------------------------------------
export const FOYER = { lentille: 100, axe: 150, ecran0: 115, ecran1: 305, pxParCm: 10 };
export const IMAGE = { lentille: 170, axe: 162, objet0: 20, objet1: 155, pxParCm: 10 };
export const LUMIERE = { x0: 44, x1: 300, axe: 150, de: 3, a: 9 };     // les puissances de dix des kilomètres, de 10³ à 10⁹
export const REPERES = [{ d: 4e4, nom: "un tour de Terre" }, { d: 3.84e5, nom: "la Lune" }, { d: 1.5e8, nom: "le Soleil" }, { d: 6.3e8, nom: "Jupiter" }];
export const sDeLaDistance = (km) => (Math.log10(km) - LUMIERE.de) / (LUMIERE.a - LUMIERE.de);
const distanceDeS = (s) => Math.pow(10, LUMIERE.de + Math.min(1, Math.max(0, s)) * (LUMIERE.a - LUMIERE.de));
/**
 * La largeur de la tache sur l'écran, en cm.
 * Reçoit : d, l'écran à d cm de la lentille ; vergence en dioptries (0 : une vitre) ; faisceau, la demi-largeur des rayons.
 */
export function largeurDeLaTache(d, vergence, faisceau = 4.4) {
  if (vergence <= 0) return 2 * faisceau;
  const f = 100 / vergence;
  return (2 * faisceau * Math.abs(d - f)) / f;
}
/**
 * L'image d'un objet par une lentille convergente (les distances comptées depuis la lentille,
 * l'objet en avant : OA < 0).
 * Reçoit : OA en cm (négatif), f la distance focale en cm.
 * Renvoie : { image: OA′ (Infinity au foyer), grandissement: OA′ ÷ OA }.
 */
export function imageParLaLentille(OA, f) {
  if (Math.abs(f + OA) < 1e-9) return { image: Infinity, grandissement: Infinity };
  const image = (f * OA) / (f + OA);
  return { image, grandissement: image / OA };
}
export const VITESSE_DE_LA_LUMIERE = 300000;   // km/s

// Le mode « annees ». Une année-lumière : 299 792,458 km/s pendant une année de 365,25 jours. (À
// 300 000 km/s, l'arrondi du compteur, la lumière la parcourt en 365 jours : le compteur le dit.)
export const ANNEE = 365.25 * 86400;                                   // s
export const ANNEE_LUMIERE = 9.4607e12;                                // km
export const ANNEES = { x0: 44, x1: 300, axe: 150, de: 5, a: 20 };    // les puissances de dix des kilomètres, de 10⁵ à 10²⁰
export const REPERES_DU_CIEL = [
  { d: 3.84e5, nom: "la Lune" }, { d: 1.5e8, nom: "le Soleil" }, { d: 4.5e9, nom: "Neptune" },
  { d: 4.02e13, nom: "l'étoile voisine" }, { d: 8.6 * ANNEE_LUMIERE, nom: "Sirius" }, { d: 2.5e6 * ANNEE_LUMIERE, nom: "Andromède" },
];
export const sDesAnnees = (km) => (Math.log10(km) - ANNEES.de) / (ANNEES.a - ANNEES.de);
const distanceDesAnnees = (s) => Math.pow(10, ANNEES.de + Math.min(1, Math.max(0, s)) * (ANNEES.a - ANNEES.de));
// Une distance en écriture scientifique, trois chiffres : « 9,46 × 10¹² km ».
export function ecritureScientifique(km) {
  let n = Math.floor(Math.log10(km)), a = Math.round((km / Math.pow(10, n)) * 100) / 100;
  if (a >= 10) { a /= 10; n += 1; }
  return nombre(a, 2) + " × 10" + exposant(n) + " km";
}
/**
 * Un nombre d'unités, écrit comme on le dit : « 1 an », « 4,2 ans », « 27 300 ans », « 2,5 millions
 * d'années ». Au singulier au-dessous de 2.
 * Reçoit : x, le nombre ; un et plusieurs, l'unité au singulier et au pluriel ; grand, l'unité après
 * « millions d' » (par défaut, le pluriel).
 */
export function compte(x, un, plusieurs, grand = plusieurs) {
  const [t, mot] = x >= 1e9 ? [x / 1e9, "milliard"] : x >= 1e6 ? [x / 1e6, "million"] : [x, null];
  const p = t >= 10 ? Math.pow(10, Math.floor(Math.log10(t)) - 2) : 1;   // trois chiffres
  const texte = t < 1 ? nombre(t, 2) : t < 10 ? nombre(t, 1).replace(/,0$/, "") : nombre(Math.round(t / p) * p);
  const pluriel = Number(texte.replace(/\u202f/g, "").replace(",", ".")) >= 2;
  return mot === null ? texte + " " + (pluriel ? plusieurs : un) : texte + " " + mot + (pluriel ? "s" : "") + " d'" + grand;
}
// Une distance en temps de lumière : « 1,3 seconde-lumière », « 8,3 minutes-lumière », « 4,2 années-lumière ».
export function enLumiere(km) {
  const t = km / (ANNEE_LUMIERE / ANNEE);
  if (t < 60) return compte(t, "seconde-lumière", "secondes-lumière");
  if (t < 3600) return compte(t / 60, "minute-lumière", "minutes-lumière");
  if (t < 86400) return compte(t / 3600, "heure-lumière", "heures-lumière");
  if (t < ANNEE) return compte(t / 86400, "jour-lumière", "jours-lumière");
  return compte(t / ANNEE, "année-lumière", "années-lumière");
}
// Une durée, même très longue : « 8 min 20 s », « 365 jours », « 4,2 ans », « 2,5 millions d'années ».
export function dureeLongue(secondes) {
  return secondes < ANNEE ? dureeLisible(secondes) : compte(secondes / ANNEE, "an", "ans", "années");
}
const quiVoyage = (messager) => (messager >= VITESSE_DE_LA_LUMIERE ? "la lumière" : messager >= 1 ? "la fusée" : "l'avion");

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

function mesures(r, mode, s) {
  if (MODES_DU_LYCEE.includes(mode)) return mesuresDuLycee(r, mode, s);
  if (mode === "foyer") {
    const distance = (FOYER.ecran0 + s * (FOYER.ecran1 - FOYER.ecran0) - FOYER.lentille) / FOYER.pxParCm;
    const tache = largeurDeLaTache(distance, r.lentille, r.faisceau), auFoyer = r.lentille > 0 && tache < 0.25;
    return { distance, tache, auFoyer, jauge: null, lignes: ["l'écran à " + nombre(distance, 1) + " cm de la lentille", "la tache : " + nombre(tache, 1) + " cm de large",
      r.lentille <= 0 ? "les rayons restent parallèles" : auFoyer ? "au foyer : le papier noircit" : "la lumière est étalée"] };
  }
  if (mode === "image") {
    const objet = (IMAGE.lentille - (IMAGE.objet0 + s * (IMAGE.objet1 - IMAGE.objet0))) / IMAGE.pxParCm;   // la distance, positive
    const { image, grandissement } = imageParLaLentille(-objet, r.focale);
    const lignes = ["la bougie à " + nombre(objet, 1) + " cm de la lentille"];
    if (!Number.isFinite(image)) lignes.push("pas d'image : la bougie est au foyer", "les rayons ressortent parallèles");
    else {
      const g = Math.abs(grandissement), taille = Math.abs(g - 1) < 0.05 ? "de la même taille" : g > 1 ? nombre(g, 1) + " fois plus grande" : nombre(1 / g, 1) + " fois plus petite";
      if (image > 0) lignes.push("son image à " + nombre(image, 1) + " cm derrière", "renversée, " + taille);
      else lignes.push("image droite, du côté de la bougie", "agrandie " + nombre(g, 1) + " fois : une loupe");
    }
    return { objet, image, grandissement, jauge: null, lignes };
  }
  if (mode === "annees") {
    const distance = distanceDesAnnees(s), temps = distance / r.messager, annees = distance / ANNEE_LUMIERE;
    const repere = REPERES_DU_CIEL.find((p) => Math.abs(sDesAnnees(p.d) - s) < 0.004);
    const lignes = [ecritureScientifique(distance) + (repere ? ", " + repere.nom : ""), "soit " + enLumiere(distance), quiVoyage(r.messager) + " met " + dureeLongue(temps)];
    return { distance, temps, annees, repere: repere?.nom ?? null, jauge: null, lignes };
  }
  // lumiere
  const distance = distanceDeS(s), temps = distance / r.messager;
  const repere = REPERES.find((p) => Math.abs(sDeLaDistance(p.d) - s) < 0.004);
  const qui = r.messager >= VITESSE_DE_LA_LUMIERE ? "la lumière" : r.messager >= 1 ? "la fusée" : "l'avion";
  const arrondi = (d) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(d)) - 2)); return Math.round(d / p) * p; };   // trois chiffres
  const lignes = ["distance : " + nombre(arrondi(distance)) + " km" + (repere ? ", " + repere.nom : ""), qui + " met " + dureeLisible(temps)];
  if (r.messager >= VITESSE_DE_LA_LUMIERE) lignes.push("à 300\u202f000 km par seconde");
  return { distance, temps, repere: repere?.nom ?? null, jauge: null, lignes };
}

function geometrie(r, mode) {
  if (MODES_DU_LYCEE.includes(mode)) return geometrieDuLycee();
  if (mode === "foyer") return { depart: { x: FOYER.ecran0, y: 236 }, fin: { x: FOYER.ecran1, y: 236 } };
  if (mode === "image") return { depart: { x: IMAGE.objet0, y: IMAGE.axe }, fin: { x: IMAGE.objet1, y: IMAGE.axe } };
  if (mode === "annees") return { depart: { x: ANNEES.x0, y: ANNEES.axe }, fin: { x: ANNEES.x1, y: ANNEES.axe } };
  return { depart: { x: LUMIERE.x0, y: LUMIERE.axe }, fin: { x: LUMIERE.x1, y: LUMIERE.axe } };
}
// Les crans : l'écran et la bougie par demi-centimètres ; la distance s'accroche aux repères (dans
// le mode « annees », aussi au trait doré d'une année-lumière).
function ajuster(r, mode, s) {
  if (MODES_DU_LYCEE.includes(mode)) return ajusterDuLycee(r, mode, s);
  if (mode === "foyer") return auCran(s, (FOYER.ecran1 - FOYER.ecran0) / (FOYER.pxParCm / 2));
  if (mode === "image") return auCran(s, (IMAGE.objet1 - IMAGE.objet0) / (IMAGE.pxParCm / 2));
  if (mode === "annees") return [ANNEE_LUMIERE, ...REPERES_DU_CIEL.map((p) => p.d)].map(sDesAnnees).find((sp) => Math.abs(sp - s) < 0.008) ?? s;   // deux pixels
  const proche = REPERES.map((p) => sDeLaDistance(p.d)).find((sp) => Math.abs(sp - s) < 0.008);   // deux pixels
  return proche ?? s;
}
function etatDeDepart() { return { voyage: 0, pause: 0 }; }
// L'éclair de la lumière : il part de la Terre, arrive au curseur, attend, repart. Son voyage dure
// entre 0,8 et 3 secondes à l'écran, quel que soit le vrai temps (que le compteur dit).
function avancer(etat, dt, { mode, m, tenu }) {
  if (mode !== "lumiere" && mode !== "annees") return;
  if (tenu) { etat.voyage = 0; etat.pause = 0; return; }
  const h = dt / 1000;
  if (etat.pause > 0) { etat.pause -= h; if (etat.pause <= 0) etat.voyage = 0; return; }
  const duree = Math.min(3, Math.max(0.8, m.temps));
  etat.voyage = Math.min(1, etat.voyage + h / duree);
  if (etat.voyage >= 1) etat.pause = 1;
}

// ---- Le dessin ------------------------------------------------------------------------
function lentille(ctx, x, y, demi, vergence, accent) {
  ctx.save();
  ctx.fillStyle = "rgba(169, 216, 234, 0.55)"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  const e = vergence <= 0 ? 0 : Math.min(18, 3 + vergence * 0.6);
  ctx.beginPath();
  if (e === 0) ctx.rect(x - 3, y - demi, 6, 2 * demi);
  else { ctx.moveTo(x, y - demi); ctx.quadraticCurveTo(x + 2 * e, y, x, y + demi); ctx.quadraticCurveTo(x - 2 * e, y, x, y - demi); }
  ctx.fill(); ctx.stroke();
  ctx.restore();
}
const RAYON = "#f2b705";
const NUIT = "#14182a", CLAIR = "#e8ecf8";
function trait(ctx, x1, y1, x2, y2, { teinte = RAYON, epaisseur = 2, pointilles = false } = {}) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round"; if (pointilles) ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function dessinerLeFoyer(ctx, g, m, o) {
  const r = o.r, L = FOYER.lentille, y = FOYER.axe, k = FOYER.pxParCm;
  const xe = g.depart.x + o.s * (g.fin.x - g.depart.x);
  // Le Soleil, à gauche, et ses rayons parallèles.
  ctx.save(); ctx.fillStyle = COULEURS.jaune; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-4, y, 26, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.stroke(); ctx.restore();
  const decalages = [-1, -0.5, 0, 0.5, 1].map((t) => t * r.faisceau * k);
  for (const dy of decalages) {
    trait(ctx, 22, y + dy, L, y + dy);
    // Après la lentille : vers le foyer (ou tout droit dans une vitre), jusqu'à l'écran.
    const pente = r.lentille > 0 ? -dy / ((100 / r.lentille) * k) : 0;
    trait(ctx, L, y + dy, xe, y + dy + pente * (xe - L));
  }
  lentille(ctx, L, y, r.faisceau * k + 14, r.lentille, o.accent);
  texteAuHalo(ctx, "la lentille", L, y - r.faisceau * k - 22, { taille: 11, teinte: ENCRE_DOUCE });
  // L'écran de papier, la tache, la brûlure au foyer.
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillRect(xe, 74, 8, 152); ctx.strokeRect(xe, 74, 8, 152); ctx.restore();
  const demi = Math.max(1.5, (m.tache * k) / 2);
  ctx.save(); ctx.fillStyle = `rgba(242, 183, 5, ${Math.min(1, 0.25 + 2 / (m.tache + 0.3))})`; ctx.fillRect(xe - 1, Math.max(74, y - demi), 6, Math.min(152, 2 * demi)); ctx.restore();
  if (m.auFoyer) {
    ctx.save(); ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(xe + 4, y, 4, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = "#a9a49a"; ctx.lineWidth = 1.5; for (const d of [0, 6]) { ctx.beginPath(); ctx.moveTo(xe + 10 + d, y - 4); ctx.quadraticCurveTo(xe + 18 + d, y - 18, xe + 10 + d, y - 30); ctx.stroke(); }
    ctx.restore();
    texteAuHalo(ctx, "le foyer", xe + 4, y + 30, { gras: true, taille: 12 });
  }
  // La poignée de l'écran (le curseur), sur son rail.
  ctx.save(); ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(g.depart.x, g.depart.y); ctx.lineTo(g.fin.x, g.fin.y); ctx.stroke();
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xe + 4, 226); ctx.lineTo(xe + 4, g.depart.y); ctx.stroke();
  ctx.fillStyle = o.accent; ctx.beginPath(); ctx.arc(xe + 4, g.depart.y, 10, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (let cm = 5; cm <= 20; cm += 5) { const x = L + cm * k; ctx.fillRect(x, g.depart.y + 12, 1, 5); ctx.fillText(cm + " cm", x, g.depart.y + 28); }
  ctx.restore();
}
function fleche(ctx, x, y0, y1, teinte, pointilles = false) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = 3.5; ctx.lineCap = "round"; if (pointilles) ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.setLineDash([]);
  const sens = Math.sign(y1 - y0) || -1;
  ctx.beginPath(); ctx.moveTo(x, y1 + sens * 2); ctx.lineTo(x - 6, y1 - sens * 8); ctx.lineTo(x + 6, y1 - sens * 8); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function dessinerLImage(ctx, g, m, o) {
  const r = o.r, L = IMAGE.lentille, y = IMAGE.axe, k = IMAGE.pxParCm, f = r.focale * k, h = r.objet * k;
  const xo = g.depart.x + o.s * (g.fin.x - g.depart.x), yo = y - h;
  // L'axe, la lentille, les deux foyers.
  trait(ctx, 0, y, o.LARGEUR, y, { teinte: "#c9c4b8", epaisseur: 1.2 });
  lentille(ctx, L, y, 74, 25, o.accent);
  ctx.save(); ctx.fillStyle = ENCRE; for (const x of [L - f, L + f]) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 2 * Math.PI); ctx.fill(); } ctx.restore();
  texteAuHalo(ctx, "F", L - f, y - 9, { taille: 12 }); texteAuHalo(ctx, "F′", L + f, y - 9, { taille: 12 });
  // La bougie : une flèche orange et sa flamme.
  fleche(ctx, xo, y, yo + 4, "#e65100");
  ctx.save(); ctx.fillStyle = COULEURS.jaune; ctx.beginPath(); ctx.ellipse(xo, yo - 6, 4, 7, 0, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  // Les deux rayons : par le centre, tout droit ; parallèle à l'axe, puis par le foyer F′.
  const W = o.LARGEUR;
  const penteCentre = (y - yo) / (L - xo), penteFoyer = (y - yo) / f;
  trait(ctx, xo, yo, W, yo + penteCentre * (W - xo));
  trait(ctx, xo, yo, L, yo);
  trait(ctx, L, yo, W, yo + penteFoyer * (W - L));
  if (Number.isFinite(m.image)) {
    const xi = L + m.image * k, yi = y - m.grandissement * h;
    if (m.image > 0) {
      if (xi < W - 4) {
        fleche(ctx, xi, y, yi, "#e65100");
        ctx.save(); ctx.strokeStyle = "#c9c4b8"; ctx.lineWidth = 6; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(xi + 7, Math.min(y, yi) - 20); ctx.lineTo(xi + 7, Math.max(y, yi) + 20); ctx.stroke(); ctx.restore();
        texteAuHalo(ctx, "l'image", xi, Math.max(y, yi) + 34, { taille: 11, teinte: ENCRE_DOUCE });
      } else texteAuHalo(ctx, "l'image est plus loin →", W - 6, y + 40, { taille: 11, teinte: ENCRE_DOUCE, alignement: "right" });
    } else {
      // La loupe : les rayons s'écartent ; leurs prolongements (en pointillés) se croisent sur l'image droite.
      trait(ctx, L, yo, xi, yi, { teinte: "#c9a227", epaisseur: 1.5, pointilles: true });
      trait(ctx, xo, yo, xi, yi, { teinte: "#c9a227", epaisseur: 1.5, pointilles: true });
      if (xi > 2) { fleche(ctx, xi, y, Math.max(8, yi), "#e65100", true); texteAuHalo(ctx, "l'image (vue à la loupe)", Math.max(70, xi), y + 34, { taille: 11, teinte: ENCRE_DOUCE }); }
    }
  }
  o.outils.ecrireLeNom(ctx, o.nom ?? "la bougie", xo, y, 4);
}
function dessinerLaLumiere(ctx, g, m, o) {
  const y = LUMIERE.axe, x = g.depart.x + o.s * (g.fin.x - g.depart.x), X = (km) => LUMIERE.x0 + sDeLaDistance(km) * (LUMIERE.x1 - LUMIERE.x0);
  ctx.save(); ctx.fillStyle = NUIT; ctx.fillRect(0, 76, o.LARGEUR, 166); ctx.restore();
  // L'échelle : une graduation par puissance de dix.
  ctx.save(); ctx.strokeStyle = "#6f7590"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(LUMIERE.x0, y + 44); ctx.lineTo(LUMIERE.x1, y + 44); ctx.stroke();
  ctx.fillStyle = "#c9cde0"; ctx.font = "9px system-ui, sans-serif"; ctx.textAlign = "center";
  const noms = { 3: ["mille km", "left"], 6: ["un million", "center"], 9: ["un milliard", "right"] };
  for (let p = LUMIERE.de; p <= LUMIERE.a; p++) { const xp = X(Math.pow(10, p)); ctx.beginPath(); ctx.moveTo(xp, y + 40); ctx.lineTo(xp, y + 48); ctx.stroke(); if (noms[p]) { ctx.textAlign = noms[p][1]; ctx.fillText(noms[p][0], xp + (p === 3 ? -6 : p === 9 ? 6 : 0), y + 60); } }
  ctx.restore();
  // La Terre, les repères.
  ctx.save(); ctx.fillStyle = "#4a90d9"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(22, y, 13, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COULEURS.vert; ctx.beginPath(); ctx.ellipse(18, y - 3, 5, 4, 0.5, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  texteAuHalo(ctx, "la Terre", 22, y - 20, { taille: 10, teinte: CLAIR, halo: NUIT, alignement: "left" });
  const teintes = { "un tour de Terre": "#7fb8e6", "la Lune": "#d9d5cb", "le Soleil": COULEURS.jaune, Jupiter: "#e0a46a" };
  const rayons = { "un tour de Terre": 4, "la Lune": 6, "le Soleil": 11, Jupiter: 8 };
  REPERES.forEach((p, rang) => {
    const xp = X(p.d);
    ctx.save(); ctx.fillStyle = teintes[p.nom]; ctx.beginPath(); ctx.arc(xp, y, rayons[p.nom], 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = "#c9cde0"; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(p.nom, xp, rang % 2 === 0 ? y - 20 : y + 30); ctx.restore();
  });
  // L'éclair qui voyage, et le temps qu'il a mis jusque-là.
  const v = o.etat.voyage ?? 0;
  if (v > 0) {
    const xv = 36 + v * (x - 36);
    ctx.save(); ctx.strokeStyle = "rgba(255, 230, 120, 0.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(xv, y); ctx.stroke();
    const halo = ctx.createRadialGradient(xv, y, 1, xv, y, 10); halo.addColorStop(0, "rgba(255, 240, 160, 1)"); halo.addColorStop(1, "rgba(255, 240, 160, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(xv, y, 10, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = "#fff0a0"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(dureeLisible(v * m.temps), Math.min(o.LARGEUR - 30, Math.max(60, xv)), y - 38); ctx.restore();
  }
  // Le curseur : un petit miroir posé à la distance choisie.
  ctx.save(); ctx.fillStyle = o.accent; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 44, 9, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 35); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, o.nom ?? "le voyage", Math.min(o.LARGEUR - 30, Math.max(30, x)), y + 80, { taille: 11, teinte: CLAIR, halo: NUIT });
}
// Le mode « annees » : la même nuit que « lumiere », une règle de 10⁵ à 10²⁰ km, le trait doré
// d'une année-lumière dessus ; les astres le long de l'axe, leurs noms au-dessus ou au-dessous.
const ASTRES = {
  "la Lune": { teinte: "#d9d5cb", r: 5, dy: 0, dessus: false }, "le Soleil": { teinte: COULEURS.jaune, r: 9, dy: 0, dessus: true },
  Neptune: { teinte: "#6f9be8", r: 6, dy: 0, dessus: false }, "l'étoile voisine": { teinte: "#ff9f7a", r: 4, dy: -6, dessus: true },
  Sirius: { teinte: "#eef3ff", r: 5, dy: 6, dessus: false }, "Andromède": { teinte: "#c9b8ef", r: 10, dy: 0, dessus: true },
};
function dessinerLesAnnees(ctx, g, m, o) {
  const y = ANNEES.axe, x = g.depart.x + o.s * (g.fin.x - g.depart.x), X = (km) => ANNEES.x0 + sDesAnnees(km) * (ANNEES.x1 - ANNEES.x0);
  ctx.save(); ctx.fillStyle = NUIT; ctx.fillRect(0, 76, o.LARGEUR, 166); ctx.restore();
  // La règle : une graduation par puissance de dix ; ses deux bouts ; le trait doré.
  ctx.save(); ctx.strokeStyle = "#6f7590"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ANNEES.x0, y + 44); ctx.lineTo(ANNEES.x1, y + 44); ctx.stroke();
  for (let p = ANNEES.de; p <= ANNEES.a; p++) { const xp = X(Math.pow(10, p)); ctx.beginPath(); ctx.moveTo(xp, y + 40); ctx.lineTo(xp, y + 48); ctx.stroke(); }
  ctx.fillStyle = "#c9cde0"; ctx.font = "9px system-ui, sans-serif";
  ctx.textAlign = "left"; ctx.fillText("100\u202f000 km", ANNEES.x0 - 6, y + 64);
  ctx.textAlign = "right"; ctx.fillText("10" + exposant(ANNEES.a) + " km", ANNEES.x1 + 6, y + 64);
  const xa = X(ANNEE_LUMIERE);
  ctx.strokeStyle = RAYON; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(xa, y + 36); ctx.lineTo(xa, y + 52); ctx.stroke();
  ctx.fillStyle = RAYON; ctx.font = "bold 10px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("1 année-lumière", xa, y + 64);
  ctx.restore();
  // La Terre, puis les astres.
  ctx.save(); ctx.fillStyle = "#4a90d9"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(22, y, 13, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COULEURS.vert; ctx.beginPath(); ctx.ellipse(18, y - 3, 5, 4, 0.5, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  texteAuHalo(ctx, "la Terre", 22, y - 20, { taille: 10, teinte: CLAIR, halo: NUIT, alignement: "left" });
  for (const p of REPERES_DU_CIEL) {
    const a = ASTRES[p.nom], xp = X(p.d);
    ctx.save(); ctx.fillStyle = a.teinte; ctx.beginPath();
    if (p.nom === "Andromède") ctx.ellipse(xp, y, a.r, a.r * 0.4, -0.4, 0, 2 * Math.PI); else ctx.arc(xp, y + a.dy, a.r, 0, 2 * Math.PI);
    ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = "#c9cde0"; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(p.nom, xp, a.dessus ? y - 20 : y + 30); ctx.restore();
  }
  // L'éclair qui voyage, et le temps qu'il a mis jusque-là.
  const v = o.etat.voyage ?? 0;
  if (v > 0) {
    const xv = 36 + v * (x - 36);
    ctx.save(); ctx.strokeStyle = "rgba(255, 230, 120, 0.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(xv, y); ctx.stroke();
    const halo = ctx.createRadialGradient(xv, y, 1, xv, y, 10); halo.addColorStop(0, "rgba(255, 240, 160, 1)"); halo.addColorStop(1, "rgba(255, 240, 160, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(xv, y, 10, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = "#fff0a0"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(dureeLongue(v * m.temps), Math.min(o.LARGEUR - 70, Math.max(70, xv)), y - 38); ctx.restore();
  }
  // Le curseur, sur la règle, relié à l'axe des astres par un pointillé.
  ctx.save(); ctx.fillStyle = o.accent; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 44, 9, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 35); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, o.nom ?? "le voyage", Math.min(o.LARGEUR - 30, Math.max(30, x)), y + 82, { taille: 11, teinte: CLAIR, halo: NUIT });
}
function dessiner(ctx, g, m, o) {
  if (MODES_DU_LYCEE.includes(o.mode)) dessinerDuLycee(ctx, g, m, o);
  else if (o.mode === "foyer") dessinerLeFoyer(ctx, g, m, o);
  else if (o.mode === "image") dessinerLImage(ctx, g, m, o);
  else if (o.mode === "annees") dessinerLesAnnees(ctx, g, m, o);
  else dessinerLaLumiere(ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}
// Dans les modes « lumiere » et « annees », le curseur se prend sur l'échelle, sous la ligne des astres.
function positionDuCurseur(g, s, mode) {
  const p = { x: g.depart.x + s * (g.fin.x - g.depart.x), y: g.depart.y };
  if (mode === "lumiere" || mode === "annees") p.y += 44;
  return p;
}

export const OPTIQUE = {
  monde: "optique", nom: "le monde de l'optique",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, avancer, dessiner, etatDeDepart, positionDuCurseur,
};
