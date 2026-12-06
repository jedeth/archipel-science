/*
  LE MONDE DES NOMBRES (10 décembre 2026, pour « Les parts du gâteau », « Sous le zéro » et
  « La recette » au collège)
  ========================================================================================
  Un monde sans moteur : le premier corps est un CURSEUR (un disque) qu'on traîne sur une
  glissière, un compteur écrit le calcul en haut à droite, et le dessin le montre. Onze modes :

    somme       : 1/2 + 1/3 (ou 1/4 + 2/3, 2/5 + 1/2) ; le curseur recoupe les barres en parts
                  de 1/n : quand n tombe juste pour les deux, on compte, 3/6 + 2/6 = 5/6 ;
    produit     : une bande de 1/3 du carré ; le curseur en prend une fraction (en douzièmes) :
                  la moitié du tiers, c'est le sixième du carré ;
    division    : une bouteille de 2 L et des verres de 1/8 à 1 L : 2 ÷ 1/4 = 8 verres ;
    soustraction: la droite des relatifs ; on part de 5 et on soustrait b : 5 − (−3) = 5 + 3 ;
    oppose      : un nombre et son reflet de l'autre côté du zéro ;
    signes      : (−3) × b : b sauts de −3, à reculons si b est négatif ;
    prix        : le prix d'une masse, à tant le kilo (et un forfait ou non) : le tableau, la
                  quatrième proportionnelle, la droite qui passe (ou non) par zéro ;
    pourcentage : 500 g, plus ou moins p % : multiplier par 1 + p/100 ;
    soldes      : 100 €, une hausse, puis une baisse : on ne revient pas au départ ;
    course      : une distance, une durée : la vitesse moyenne, en m/s et en km/h.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, dureeLisible, auCran, texteAuHalo } from "./commun.js";

const MODES = ["somme", "produit", "division", "soustraction", "oppose", "signes", "prix", "pourcentage", "soldes", "course"];
const REGLAGES = { somme: ["paire"], produit: ["fraction"], division: ["bouteille"], soustraction: ["depart"], oppose: [], signes: ["facteur"], prix: ["tarif", "forfait"], pourcentage: [], soldes: ["hausse"], course: ["parcours"] };
const DEFAUTS = {
  somme: { paire: 1, max: 12 }, produit: { fraction: 3 }, division: { bouteille: 2 }, soustraction: { depart: 5 }, oppose: {}, signes: { facteur: -3 },
  prix: { tarif: 2.4, forfait: 0, max: 10 }, pourcentage: { base: 500 }, soldes: { hausse: 20 }, course: { parcours: 100 },
};
const BORNES = { paire: [1, 3], max: [2, 24], fraction: [2, 6], bouteille: [1, 5], depart: [-9, 9], facteur: [-5, 5], tarif: [0.5, 20], forfait: [0, 50], base: [10, 10000], hausse: [5, 100], parcours: [10, 50000] };
const VALEURS = {
  paire: [{ nom: "1/2 + 1/3", valeur: 1 }, { nom: "1/4 + 2/3", valeur: 2 }, { nom: "2/5 + 1/2", valeur: 3 }],
  fraction: [{ nom: "1/3", valeur: 3 }, { nom: "1/2", valeur: 2 }, { nom: "1/4", valeur: 4 }],
  bouteille: [{ nom: "2 L", valeur: 2 }, { nom: "1 L", valeur: 1 }, { nom: "3 L", valeur: 3 }],
  depart: [{ nom: "5", valeur: 5 }, { nom: "−2", valeur: -2 }, { nom: "0", valeur: 0 }],
  facteur: [{ nom: "−3", valeur: -3 }, { nom: "3", valeur: 3 }, { nom: "−2", valeur: -2 }],
  tarif: [{ nom: "2,40 € le kg", valeur: 2.4 }, { nom: "2,50 € le kg", valeur: 2.5 }, { nom: "4 € le kg", valeur: 4 }],
  forfait: [{ nom: "aucun", valeur: 0 }, { nom: "5 € d'entrée", valeur: 5 }],
  hausse: [{ nom: "+ 20 %", valeur: 20 }, { nom: "+ 25 %", valeur: 25 }, { nom: "+ 50 %", valeur: 50 }],
  parcours: [{ nom: "100 m", valeur: 100 }, { nom: "400 m", valeur: 400 }, { nom: "un marathon", valeur: 42195 }],
};
const MESURABLES = { somme: ["juste", "parts"], produit: ["produit", "douziemes"], division: ["verres", "verre"], soustraction: ["resultat", "b"], oppose: ["nombre"], signes: ["resultat", "b"],
  prix: ["prix", "masse"], pourcentage: ["resultat", "taux"], soldes: ["final", "baisse"], course: ["kmh", "duree"] };

// ---- Les fractions ---------------------------------------------------------------------
export const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const ppcm = (a, b) => Math.abs(a * b) / pgcd(a, b);
export function simplifier(n, d) { const g = pgcd(n, d); return [n / g, d / g]; }
export const ecrire = (n, d) => { const [a, b] = simplifier(n, d); return b === 1 ? String(a) : a + "/" + b; };
export const PAIRES = { 1: [[1, 2], [1, 3]], 2: [[1, 4], [2, 3]], 3: [[2, 5], [1, 2]] };
export const VERRES = [[1, 8], [1, 6], [1, 5], [1, 4], [1, 3], [1, 2], [1, 1]];
export const relatif = (x, decimales = 0) => (x < 0 ? "−" + nombre(-x, decimales) : nombre(x, decimales));
const entreParentheses = (x) => (x < 0 ? "(" + relatif(x) + ")" : relatif(x));
// La course : les durées proposées, en secondes, de 5 s à 4 h.
export const DUREES = [5, 6, 7, 8, 9, 9.58, 10, 11, 12, 15, 20, 30, 45, 60, 90, 120, 180, 240, 300, 600, 900, 1200, 1800, 2700, 3600, 5400, 7200, 7560, 9000, 10800, 14400];
export const sDeLaDuree = (secondes) => Math.log(secondes / 5) / Math.log(14400 / 5);
const dureeDeS = (s) => 5 * Math.pow(14400 / 5, Math.min(1, Math.max(0, s)));

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
const entier = (s, de, a) => Math.round(de + Math.min(1, Math.max(0, s)) * (a - de));

function mesures(r, mode, s) {
  if (mode === "somme") {
    const [[a, b], [c, d]] = PAIRES[r.paire], parts = entier(s, 1, r.max);
    const juste = parts % b === 0 && parts % d === 0 ? 1 : 0, [sn, sd] = simplifier(a * d + c * b, b * d);
    const lignes = ["en parts de 1/" + parts];
    if (juste) lignes.push(a + "/" + b + " = " + (a * parts) / b + "/" + parts + " et " + c + "/" + d + " = " + (c * parts) / d + "/" + parts, a + "/" + b + " + " + c + "/" + d + " = " + (a * parts / b + c * parts / d) + "/" + parts + (sd !== parts ? " = " + ecrire(sn, sd) : ""));
    else lignes.push((parts % b !== 0 ? a + "/" + b : c + "/" + d) + " ne tombe pas juste", "recoupe autrement");
    return { parts, juste, somme: sn / sd, jauge: null, lignes };
  }
  if (mode === "produit") {
    const douziemes = entier(s, 0, 12), produit = douziemes / (12 * r.fraction);
    const pris = douziemes === 0 ? "0" : ecrire(douziemes, 12);
    return { douziemes, produit, jauge: null, lignes: ["la bande : 1/" + r.fraction + " du carré", "on en prend " + pris, pris + " × 1/" + r.fraction + " = " + (douziemes === 0 ? "0" : ecrire(douziemes, 12 * r.fraction)) + " du carré"] };
  }
  if (mode === "division") {
    const [n, d] = VERRES[entier(s, 0, VERRES.length - 1)], verre = n / d, verres = r.bouteille / verre;
    return { verre, verres, jauge: null, lignes: ["une bouteille de " + r.bouteille + " L", "des verres de " + (d === 1 ? "1 L" : "1/" + d + " L"), r.bouteille + " ÷ " + (d === 1 ? "1" : "1/" + d) + " = " + r.bouteille + " × " + d + " = " + nombre(verres) + " verres"] };
  }
  if (mode === "soustraction") {
    const b = entier(s, -6, 6), resultat = r.depart - b;
    return { b, resultat, jauge: null, lignes: [relatif(r.depart) + " − " + entreParentheses(b), "= " + relatif(r.depart) + " + " + entreParentheses(-b), "= " + relatif(resultat)] };
  }
  if (mode === "oppose") {
    const x = entier(s, -10, 10);
    return { nombre: x, jauge: null, lignes: ["le nombre : " + relatif(x), "son opposé : " + relatif(-x), relatif(x) + " + " + entreParentheses(-x) + " = 0"] };
  }
  if (mode === "signes") {
    const b = entier(s, -5, 5), resultat = r.facteur * b;
    const regle = b === 0 ? "fois zéro : zéro" : (r.facteur < 0) === (b < 0) ? "deux signes pareils : plus" : "deux signes contraires : moins";
    return { b, resultat, jauge: null, lignes: [entreParentheses(r.facteur) + " × " + entreParentheses(b), regle, "= " + relatif(resultat)] };
  }
  if (mode === "prix") {
    const masse = Math.round(s * r.max * 2) / 2, prix = r.tarif * masse + r.forfait;
    const lignes = ["masse : " + nombre(masse, masse % 1 ? 1 : 0) + " kg", "prix : " + nombre(prix, 2) + " €"];
    lignes.push(r.forfait > 0 ? "0 kg coûte " + nombre(r.forfait) + " € : pas proportionnel" : "le prix d'un kilo : " + nombre(r.tarif, 2) + " €");
    return { masse, prix, jauge: null, lignes };
  }
  if (mode === "pourcentage") {
    const taux = Math.round((s * 100 - 50) / 5) * 5, coef = 1 + taux / 100, resultat = r.base * coef;
    return { taux, resultat, jauge: null, lignes: [(taux >= 0 ? "+ " : "− ") + nombre(Math.abs(taux)) + " % de " + nombre(r.base) + " g", "= " + nombre(r.base) + " × " + nombre(coef, 2).replace(/0$/, "").replace(/,$/, ""), "= " + nombre(resultat) + " g"] };
  }
  if (mode === "soldes") {
    const baisse = Math.round(s * 50 / 5) * 5, apres = 100 * (1 + r.hausse / 100), final = apres * (1 - baisse / 100);
    const bilan = Math.abs(final - 100) < 0.005 ? "revenu pile à 100 €" : final < 100 ? "plus bas qu'au départ" : "plus haut qu'au départ";
    return { baisse, final, jauge: null, lignes: ["100 € + " + r.hausse + " % = " + nombre(apres, apres % 1 ? 2 : 0) + " €", nombre(apres, apres % 1 ? 2 : 0) + " € − " + baisse + " % = " + nombre(final, 2) + " €", bilan] };
  }
  // course
  const t = dureeDeS(s), proche = DUREES.reduce((a, b) => (Math.abs(Math.log(b / t)) < Math.abs(Math.log(a / t)) ? b : a)), ms = r.parcours / proche, kmh = ms * 3.6;
  const nomParcours = r.parcours >= 40000 ? "un marathon" : nombre(r.parcours) + " m";
  return { duree: proche, ms, kmh, jauge: { valeur: kmh, min: 0, max: 50, unite: "km/h" }, lignes: [nomParcours + " en " + dureeLisible(proche), "vitesse : " + nombre(ms, ms < 10 ? 2 : 1) + " m/s", "= " + nombre(kmh, kmh < 10 ? 1 : 0) + " km/h"] };
}

function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) {
  const crans = { somme: r.max - 1, produit: 12, division: VERRES.length - 1, soustraction: 12, oppose: 20, signes: 10, prix: r.max * 2, pourcentage: 20, soldes: 10 }[mode];
  if (crans !== undefined) return auCran(s, crans);
  const t = dureeDeS(s), proche = DUREES.reduce((a, b) => (Math.abs(Math.log(b / t)) < Math.abs(Math.log(a / t)) ? b : a));
  return sDeLaDuree(proche);
}

// ---- Le dessin ------------------------------------------------------------------------
function glissiere(ctx, g, s, etiquettes, accent) {
  const { depart: a, fin: b } = g;
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const [t, texte] of etiquettes) { const x = a.x + t * (b.x - a.x); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, a.y + 7); ctx.lineTo(x, a.y + 12); ctx.stroke(); ctx.fillText(texte, x, a.y + 23); }
  const x = a.x + s * (b.x - a.x);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, a.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// Une barre de longueur 240 : la part a/b coloriée, découpée en n parts.
function barre(ctx, y, a, b, n, teinte, etiquette) {
  const x0 = 40, L = 240, h = 26;
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y, L, h);
  ctx.fillStyle = teinte; ctx.fillRect(x0, y, (L * a) / b, h);
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; for (let k = 1; k < n; k++) { ctx.beginPath(); ctx.moveTo(x0 + (L * k) / n, y); ctx.lineTo(x0 + (L * k) / n, y + h); ctx.stroke(); }
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.strokeRect(x0, y, L, h);
  ctx.restore();
  texteAuHalo(ctx, etiquette, x0 - 6, y + 18, { gras: true, alignement: "right", taille: 12 });
}
function droiteDesRelatifs(ctx, y, de, a) {
  const x0 = 24, x1 = 296, X = (v) => x0 + ((v - de) / (a - de)) * (x1 - x0);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - 6, y); ctx.lineTo(x1 + 6, y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (let v = de; v <= a; v++) { ctx.lineWidth = v === 0 ? 2.5 : 1; ctx.beginPath(); ctx.moveTo(X(v), y - (v === 0 ? 8 : 4)); ctx.lineTo(X(v), y + (v === 0 ? 8 : 4)); ctx.stroke(); if (v % 2 === 0) ctx.fillText(relatif(v), X(v), y + 20); }
  ctx.restore();
  return X;
}
function saut(ctx, X, y, de, a, teinte, haut = true) {
  if (de === a) return;
  const x1 = X(de), x2 = X(a), h = Math.min(34, 10 + Math.abs(x2 - x1) * 0.3) * (haut ? -1 : 1);
  ctx.save(); ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x1, y); ctx.quadraticCurveTo((x1 + x2) / 2, y + 2 * h, x2, y); ctx.stroke();
  const dir = Math.sign(x2 - x1); ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - dir * 8, y + (haut ? -7 : 7)); ctx.lineTo(x2 - dir * 2, y + (haut ? -10 : 10)); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function point(ctx, x, y, teinte, nom) { ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 7, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore(); if (nom) texteAuHalo(ctx, nom, x, y - 14, { gras: true }); }

function dessiner(ctx, g, m, o) {
  const r = o.r, mode = o.mode, accent = o.accent;
  if (mode === "somme") {
    const [[a, b], [c, d]] = PAIRES[r.paire], n = m.parts;
    barre(ctx, 92, a, b, n, accent, a + "/" + b); barre(ctx, 132, c, d, n, COULEURS.jaune, c + "/" + d);
    // La somme : les deux morceaux mis bout à bout.
    const x0 = 40, L = 240;
    ctx.save(); ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, 182, L, 26); ctx.fillStyle = accent; ctx.fillRect(x0, 182, (L * a) / b, 26); ctx.fillStyle = COULEURS.jaune; ctx.fillRect(x0 + (L * a) / b, 182, (L * c) / d, 26);
    if (m.juste) { ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; for (let k = 1; k < n; k++) { ctx.beginPath(); ctx.moveTo(x0 + (L * k) / n, 182); ctx.lineTo(x0 + (L * k) / n, 208); ctx.stroke(); } }
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.strokeRect(x0, 182, L, 26); ctx.restore();
    texteAuHalo(ctx, "=", 26, 200, { gras: true, alignement: "center", taille: 14 });
    texteAuHalo(ctx, m.juste ? "la somme" : "la somme : ?", 160, 226, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "1"], [5 / 11, "1/6"], [1, "1/12"]], accent);
  } else if (mode === "produit") {
    const x0 = 70, y0 = 76, L = 150;
    ctx.save(); ctx.fillStyle = "#ffffff"; ctx.fillRect(x0, y0, L, L);
    ctx.fillStyle = "rgba(242, 193, 78, 0.55)"; ctx.fillRect(x0, y0 + L - L / r.fraction, L, L / r.fraction);
    ctx.fillStyle = accent; ctx.fillRect(x0, y0 + L - L / r.fraction, (L * m.douziemes) / 12, L / r.fraction);
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; for (let k = 1; k < r.fraction; k++) { ctx.beginPath(); ctx.moveTo(x0, y0 + (L * k) / r.fraction); ctx.lineTo(x0 + L, y0 + (L * k) / r.fraction); ctx.stroke(); }
    ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x0 + (L * m.douziemes) / 12, y0); ctx.lineTo(x0 + (L * m.douziemes) / 12, y0 + L); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, L, L); ctx.restore();
    texteAuHalo(ctx, "le carré entier : 1", x0 + L / 2, y0 - 8, { taille: 11, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, "1/" + r.fraction, x0 - 8, y0 + L - L / (2 * r.fraction) + 4, { gras: true, alignement: "right" });
    glissiere(ctx, g, o.s, [[0, "0"], [1 / 4, "1/4"], [1 / 2, "1/2"], [3 / 4, "3/4"], [1, "1"]], accent);
  } else if (mode === "division") {
    // La bouteille, et les verres alignés.
    const bx = 30, by = 80, bh = 130, plein = Math.min(1, r.bouteille / 3);
    ctx.save(); ctx.fillStyle = "rgba(169, 216, 234, 0.8)"; ctx.fillRect(bx + 2, by + bh * (1 - plein), 46, bh * plein - 2);
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bx + 16, by - 22); ctx.lineTo(bx + 16, by - 6); ctx.lineTo(bx, by + 8); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + 50, by + bh); ctx.lineTo(bx + 50, by + 8); ctx.lineTo(bx + 34, by - 6); ctx.lineTo(bx + 34, by - 22); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, r.bouteille + " L", bx + 25, by + bh + 16, { taille: 11, teinte: ENCRE_DOUCE });
    const n = Math.round(m.verres), cote = n > 16 ? 12 : 16, colonnes = Math.floor(200 / (cote + 6)), h = 10 + 26 * Math.min(1, m.verre);
    for (let k = 0; k < Math.min(n, 48); k++) {
      const x = 100 + (k % colonnes) * (cote + 6), y = 210 - Math.floor(k / colonnes) * (h + 8);
      ctx.save(); ctx.fillStyle = "rgba(169, 216, 234, 0.8)"; ctx.fillRect(x, y - h, cote, h); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.strokeRect(x, y - h, cote, h); ctx.restore();
    }
    glissiere(ctx, g, o.s, [[0, "1/8"], [3 / 6, "1/4"], [5 / 6, "1/2"], [1, "1 L"]], accent);
  } else if (mode === "soustraction") {
    const X = droiteDesRelatifs(ctx, 160, -10, 10);
    point(ctx, X(r.depart), 160, "#ffffff", "départ");
    saut(ctx, X, 160, r.depart, m.resultat, accent);
    point(ctx, X(Math.max(-10, Math.min(10, m.resultat))), 160, accent, null);
    texteAuHalo(ctx, "− " + entreParentheses(m.b) + " : on va de " + (m.b <= 0 ? relatif(-m.b) + " vers la droite" : relatif(m.b) + " vers la gauche"), 160, 212, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "b = −6"], [0.5, "0"], [1, "6"]], accent);
  } else if (mode === "oppose") {
    const X = droiteDesRelatifs(ctx, 160, -10, 10);
    ctx.save(); ctx.strokeStyle = "#c9c4b8"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(0), 96); ctx.lineTo(X(0), 200); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, "le miroir", X(0), 90, { taille: 11, teinte: ENCRE_DOUCE });
    point(ctx, X(m.nombre), 160, accent, relatif(m.nombre));
    if (m.nombre !== 0) { saut(ctx, X, 160, m.nombre, -m.nombre, "#c9c4b8", false); point(ctx, X(-m.nombre), 160, "#ffffff", null); texteAuHalo(ctx, relatif(-m.nombre), X(-m.nombre), 146, { gras: true, teinte: ENCRE_DOUCE }); }
    glissiere(ctx, g, o.s, [[0, "−10"], [0.5, "0"], [1, "10"]], accent);
  } else if (mode === "signes") {
    const X = droiteDesRelatifs(ctx, 160, -15, 15), pas = m.b >= 0 ? r.facteur : -r.facteur;
    for (let k = 0; k < Math.abs(m.b); k++) saut(ctx, X, 160, k * pas, (k + 1) * pas, k % 2 ? accent : COULEURS.rouge, true);
    point(ctx, X(0), 160, "#ffffff", null); point(ctx, X(Math.max(-15, Math.min(15, m.resultat))), 160, accent, relatif(m.resultat));
    texteAuHalo(ctx, Math.abs(m.b) + " saut" + (Math.abs(m.b) > 1 ? "s" : "") + " de " + relatif(r.facteur) + (m.b < 0 ? ", à reculons" : ""), 160, 212, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "−5"], [0.5, "0"], [1, "5"]], accent);
  } else if (mode === "prix") {
    // Le graphique : le prix selon la masse ; la droite part de zéro, ou du forfait.
    const gx0 = 50, gx1 = 290, gy0 = 222, gy1 = 86, pMax = r.tarif * r.max + r.forfait, X = (kg) => gx0 + (kg / r.max) * (gx1 - gx0), Y = (e) => gy0 - (e / Math.max(10, pMax)) * (gy0 - gy1);
    ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(gx0, gy1 - 6); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1 + 6, gy0); ctx.stroke();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center"; for (let kg = 0; kg <= r.max; kg += 2) ctx.fillText(kg + " kg", X(kg), gy0 + 13);
    ctx.textAlign = "right"; ctx.fillText(nombre(Math.max(10, pMax)) + " €", gx0 - 4, gy1 + 3); ctx.fillText("0", gx0 - 4, gy0 + 3);
    ctx.strokeStyle = accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(0), Y(r.forfait)); ctx.lineTo(X(r.max), Y(pMax)); ctx.stroke();
    ctx.strokeStyle = "#c9c4b8"; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(m.masse), gy0); ctx.lineTo(X(m.masse), Y(m.prix)); ctx.lineTo(gx0, Y(m.prix)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(X(m.masse), Y(m.prix), 5, 0, 2 * Math.PI); ctx.fill();
    if (r.forfait === 0) { ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.arc(X(0), Y(0), 3.5, 0, 2 * Math.PI); ctx.fill(); }
    ctx.restore();
    glissiere(ctx, g, o.s, [[0, "0 kg"], [0.5, nombre(r.max / 2) + " kg"], [1, nombre(r.max) + " kg"]], accent);
  } else if (mode === "pourcentage") {
    const x0 = 40, L = 160, y = 120, h = 40;
    ctx.save(); ctx.fillStyle = "rgba(242, 193, 78, 0.7)"; ctx.fillRect(x0, y, L, h); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.strokeRect(x0, y, L, h);
    ctx.fillStyle = accent; ctx.fillRect(x0, y + h + 14, (L * m.resultat) / r.base, h); ctx.strokeRect(x0, y + h + 14, (L * m.resultat) / r.base, h);
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; for (let k = 1; k <= 7; k++) { ctx.beginPath(); ctx.moveTo(x0 + (L * k) / 5, y + h + 10); ctx.lineTo(x0 + (L * k) / 5, y + 2 * h + 18); ctx.stroke(); }
    ctx.restore();
    texteAuHalo(ctx, nombre(r.base) + " g : 100 %", x0 + L / 2, y - 8, { taille: 11, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, nombre(100 + m.taux) + " %", x0 + (L * m.resultat) / r.base + 8, y + h + 40, { gras: true, alignement: "left" });
    glissiere(ctx, g, o.s, [[0, "− 50 %"], [0.5, "0"], [1, "+ 50 %"]], accent);
  } else if (mode === "soldes") {
    const base = 210, k = 0.9, apres = 100 * (1 + r.hausse / 100);
    const colonne = (x, v, teinte, texte) => { ctx.save(); ctx.fillStyle = teinte; ctx.fillRect(x, base - v * k, 56, v * k); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.strokeRect(x, base - v * k, 56, v * k); ctx.restore(); texteAuHalo(ctx, texte, x + 28, base - v * k - 6, { gras: true }); };
    colonne(40, 100, "#d9d5cb", "100 €"); colonne(132, apres, COULEURS.rouge, nombre(apres, apres % 1 ? 2 : 0) + " €"); colonne(224, m.final, accent, nombre(m.final, 2) + " €");
    ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(30, base - 100 * k); ctx.lineTo(290, base - 100 * k); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, "+ " + r.hausse + " %", 116, base + 16, { taille: 11, teinte: ENCRE_DOUCE }); texteAuHalo(ctx, "− " + m.baisse + " %", 210, base + 16, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "0 %"], [0.4, "− 20 %"], [1, "− 50 %"]], accent);
  } else {
    // La piste, le coureur au bout, et le compteur de vitesse.
    ctx.save(); ctx.fillStyle = "#e9d8c4"; ctx.fillRect(20, 168, 280, 22); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(20, 179); ctx.lineTo(300, 179); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ENCRE; ctx.fillRect(296, 160, 4, 38); ctx.fillRect(20, 160, 4, 38); ctx.restore();
    texteAuHalo(ctx, "départ", 22, 154, { taille: 10, teinte: ENCRE_DOUCE }); texteAuHalo(ctx, "arrivée", 298, 154, { taille: 10, teinte: ENCRE_DOUCE, alignement: "right" });
    const animaux = [[1, "un escargot"], [5, "un marcheur"], [15, "un coureur"], [36, "un sprinteur"], [Infinity, "plus vite que Bolt"]];
    const qui = animaux.find(([v]) => m.kmh <= v)[1];
    texteAuHalo(ctx, "comme " + qui, 160, 214, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "5 s"], [sDeLaDuree(60), "1 min"], [sDeLaDuree(3600), "1 h"], [1, "4 h"]], accent);
    o.outils.jauge(ctx, m.jauge);
  }
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const NOMBRES = {
  monde: "nombres", nom: "le monde des nombres",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, dessiner,
};
