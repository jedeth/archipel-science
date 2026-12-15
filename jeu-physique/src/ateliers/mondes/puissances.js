/*
  LE MONDE DES PUISSANCES (10 décembre 2026, pour « Les briques des nombres », « Les géants »
  et « La racine » au collège)
  ========================================================================================
  Un monde sans moteur : le premier corps est un CURSEUR (un disque) qu'on traîne sur une
  glissière, un compteur écrit le calcul en haut à droite, et le dessin le montre. Treize modes :

    facteurs   : un nombre de 2 à 120, cassé en briques premières : 60 = 2² × 3 × 5 ;
    carreaux   : une pièce de 240 × 180 cm et des carreaux carrés : seuls les diviseurs communs
                 tombent juste, le plus grand est le PGCD ;
    phares     : deux phares qui clignotent toutes les 6 et 8 secondes : ensemble à 24 s (PPCM) ;
    impairs    : deux nombres en paires de points : deux impairs font toujours un pair ;
    echelle    : une puissance de dix de mètres, de 10⁻¹⁰ (un atome) à 10³ (un kilomètre) ;
    exposants  : 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ ;
    valise     : un très grand ou très petit nombre ; on déplace la virgule : a × 10ⁿ, et
                 l'écriture scientifique quand 1 ≤ a < 10 ;
    louche     : des battements de cœur, de respirations, comptés sur une durée : l'ordre de
                 grandeur, une puissance de dix ;
    racine2    : une fraction p/q au plus près de √2 : son carré n'atteint jamais 2 ;
    simplifier : √n = a√b, le plus grand carré sorti de la racine ;
    pythagore  : deux côtés 3 et b, √9 + √b² contre √(9 + b²), l'hypoténuse ;
    escargot   : la spirale de Théodore, un triangle de plus à chaque cran : √2, √3, √4… ;
    prefixes   : une puissance de dix de mètres, de 10⁻⁹ à 10⁹, écrite avec son préfixe :
                 100 nm, 1 µm, 10 km, 1 Gm (14 décembre 2026, pour « Du nano au giga »).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, dureeLisible, auCran, texteAuHalo } from "./commun.js";

const MODES = ["facteurs", "carreaux", "phares", "impairs", "echelle", "exposants", "valise", "louche", "racine2", "simplifier", "pythagore", "escargot", "prefixes"];
const REGLAGES = { facteurs: [], carreaux: ["piece"], phares: ["rythmes"], impairs: ["second"], echelle: [], exposants: ["puissance"], valise: ["grandeur"], louche: ["battement"], racine2: [], simplifier: [], pythagore: ["cathete"], escargot: [], prefixes: [] };
const DEFAUTS = {
  facteurs: { max: 120 }, carreaux: { piece: 1 }, phares: { rythmes: 68 }, impairs: { second: 5 }, echelle: {}, exposants: { puissance: 3 },
  valise: { grandeur: 1 }, louche: { battement: 70 }, racine2: { max: 50 }, simplifier: { max: 100 }, pythagore: { cathete: 3 }, escargot: { max: 16 }, prefixes: {},
};
const BORNES = { max: [4, 200], piece: [1, 3], rythmes: [10, 9999], second: [1, 20], puissance: [1, 9], grandeur: [1, 3], battement: [1, 200], cathete: [1, 12] };
const VALEURS = {
  piece: [{ nom: "240 × 180", valeur: 1 }, { nom: "150 × 90", valeur: 2 }, { nom: "84 × 60", valeur: 3 }],
  rythmes: [{ nom: "6 s et 8 s", valeur: 68 }, { nom: "4 s et 6 s", valeur: 46 }, { nom: "9 s et 12 s", valeur: 912 }],
  second: [{ nom: "5", valeur: 5 }, { nom: "9", valeur: 9 }, { nom: "6", valeur: 6 }],
  puissance: [{ nom: "10³", valeur: 3 }, { nom: "10²", valeur: 2 }, { nom: "10⁵", valeur: 5 }],
  grandeur: [{ nom: "le Soleil", valeur: 1 }, { nom: "une bactérie", valeur: 2 }, { nom: "les humains", valeur: 3 }],
  battement: [{ nom: "le cœur", valeur: 70 }, { nom: "la respiration", valeur: 15 }],
  cathete: [{ nom: "3", valeur: 3 }, { nom: "5", valeur: 5 }, { nom: "6", valeur: 6 }],
};
const MESURABLES = { facteurs: ["n", "distincts", "premier"], carreaux: ["cote", "juste", "carreaux"], phares: ["t", "ensemble"], impairs: ["premier", "somme", "pair"], echelle: ["exposant"],
  exposants: ["exposant", "b"], valise: ["scientifique", "exposant"], louche: ["ordre", "duree"], racine2: ["ecart", "q"], simplifier: ["n", "a", "b"], pythagore: ["entier", "b"], escargot: ["n"], prefixes: ["exposant"] };

// ---- Les calculs ----------------------------------------------------------------------
export function decomposer(n) {
  const facteurs = []; let reste = n;
  for (let p = 2; p * p <= reste; p++) while (reste % p === 0) { facteurs.push(p); reste /= p; }
  if (reste > 1) facteurs.push(reste);
  return facteurs;
}
const EXPOSANTS = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻", "−": "⁻", "+": "⁺" };
export const exposant = (k) => String(k).split("").map((c) => EXPOSANTS[c] ?? c).join("");
export function ecrireLesFacteurs(facteurs) {
  const compte = new Map(); for (const p of facteurs) compte.set(p, (compte.get(p) ?? 0) + 1);
  return [...compte].map(([p, k]) => (k > 1 ? p + exposant(k) : String(p))).join(" × ");
}
export const PIECES = { 1: [240, 180], 2: [150, 90], 3: [84, 60] };
export const pgcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
export const RYTHMES = { 68: [6, 8], 46: [4, 6], 912: [9, 12] };
export const REPERES = [
  { e: -10, nom: "un atome" }, { e: -9, nom: "une molécule d'ADN, en largeur" }, { e: -7, nom: "un virus" }, { e: -6, nom: "une bactérie" }, { e: -5, nom: "une cellule" },
  { e: -4, nom: "l'épaisseur d'un cheveu" }, { e: -3, nom: "une fourmi, un millimètre" }, { e: -2, nom: "un ongle, un centimètre" }, { e: -1, nom: "une main" },
  { e: 0, nom: "un enfant, un mètre" }, { e: 1, nom: "une maison" }, { e: 2, nom: "un terrain de foot" }, { e: 3, nom: "un kilomètre" },
];
// Les préfixes, de nano à giga (14 décembre 2026, geants9) : le nom de chaque puissance de dix qui en a
// un. De nano à milli, puis de kilo à giga, mille fois plus d'un nom au suivant ; près de l'unité, centi,
// déci, déca et hecto vont de dix en dix.
export const PREFIXES = [
  { e: -9, symbole: "n", nom: "nano" }, { e: -6, symbole: "µ", nom: "micro" }, { e: -3, symbole: "m", nom: "milli" },
  { e: -2, symbole: "c", nom: "centi" }, { e: -1, symbole: "d", nom: "déci" }, { e: 0, symbole: "", nom: "" },
  { e: 1, symbole: "da", nom: "déca" }, { e: 2, symbole: "h", nom: "hecto" }, { e: 3, symbole: "k", nom: "kilo" },
  { e: 6, symbole: "M", nom: "méga" }, { e: 9, symbole: "G", nom: "giga" },
];
// Ce qui a cette taille, du kilomètre au gigamètre (en dessous, les repères de l'échelle, plus haut).
export const REPERES_DU_GRAND = [
  { e: 3, nom: "un quart d'heure de marche" }, { e: 4, nom: "un avion de ligne, en altitude" }, { e: 5, nom: "le bord de l'espace" }, { e: 6, nom: "la France, d'un bout à l'autre" },
  { e: 7, nom: "la Terre, d'un bord à l'autre" }, { e: 8, nom: "Jupiter, d'un bord à l'autre" }, { e: 9, nom: "le Soleil, d'un bord à l'autre" },
];
// 10ᵉ mètres écrits avec un préfixe : le plus grand préfixe qui ne dépasse pas, et 1, 10 ou 100 devant.
// avecUnPrefixe(-7) : { devant: 100, symbole: "nm", unite: "100 nm", nom: "cent nanomètres" }.
export function avecUnPrefixe(e) {
  const prefixe = PREFIXES.filter((p) => p.e <= e).at(-1);
  const devant = 10 ** (e - prefixe.e);
  const enLettres = { 1: "un", 10: "dix", 100: "cent" }[devant];
  return { devant, symbole: prefixe.symbole + "m", unite: devant + " " + prefixe.symbole + "m", nom: enLettres + " " + prefixe.nom + "mètre" + (devant > 1 ? "s" : "") };
}
export const GRANDEURS = { 1: { valeur: 1.5e8, unite: "km", nom: "la distance du Soleil" }, 2: { valeur: 2e-6, unite: "m", nom: "une bactérie" }, 3: { valeur: 8e9, unite: "", nom: "les humains sur Terre" } };
// La louche : les durées, en minutes, d'une minute à cent ans.
export const DUREES = [1, 10, 60, 600, 1440, 10080, 43200, 525600, 5256000, 10512000, 15768000, 42048000, 52560000];
const NOMS_DES_DUREES = ["1 minute", "10 minutes", "1 heure", "10 heures", "1 jour", "1 semaine", "1 mois", "1 an", "10 ans", "20 ans", "30 ans", "80 ans", "100 ans"];
const dureeDeS = (s) => DUREES[Math.round(Math.min(1, Math.max(0, s)) * (DUREES.length - 1))];
export const RACINE_DE_2 = Math.SQRT2;

// Écrit un nombre en entier ou en décimal, selon sa taille (le nombre « en valise »).
function enClair(x) {
  if (x === 0) return "0";
  if (Math.abs(x) >= 1) return Math.abs(x - Math.round(x)) < 1e-9 ? nombre(Math.round(x)) : nombre(x, 6).replace(/0+$/, "").replace(/,$/, "");
  const d = Math.min(12, -Math.floor(Math.log10(Math.abs(x))) + 2);
  return nombre(x, d).replace(/0+$/, "").replace(/,$/, "");
}

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
const entier = (s, de, a) => Math.round(de + Math.min(1, Math.max(0, s)) * (a - de));

function mesures(r, mode, s) {
  if (mode === "facteurs") {
    const n = entier(s, 2, r.max), facteurs = decomposer(n), premier = facteurs.length === 1 ? 1 : 0, distincts = new Set(facteurs).size;
    const groupee = ecrireLesFacteurs(facteurs), sansCarre = groupee === facteurs.join(" × ");
    return { n, facteurs, premier, distincts, jauge: null, lignes: [String(n), premier ? "premier : une seule brique" : "= " + facteurs.join(" × "), premier ? "il ne se casse pas" : sansCarre ? "chaque brique une seule fois" : "= " + groupee] };
  }
  if (mode === "carreaux") {
    const [L, l] = PIECES[r.piece], cote = entier(s, 1, 120), juste = L % cote === 0 && l % cote === 0 ? 1 : 0;
    const carreaux = juste ? (L / cote) * (l / cote) : 0;
    return { cote, juste, carreaux, jauge: null, lignes: ["une pièce de " + L + " × " + l + " cm", "carreau de " + cote + " cm", juste ? (L / cote) + " × " + (l / cote) + " = " + carreaux + " carreaux, sans couper" : "il faudrait couper des carreaux"] };
  }
  if (mode === "phares") {
    const [a, b] = RYTHMES[r.rythmes], t = entier(s, 0, 60), A = t > 0 && t % a === 0, B = t > 0 && t % b === 0, ensemble = A && B ? 1 : 0;
    return { t, ensemble, jauge: null, lignes: ["à " + t + " s", "phare A, toutes les " + a + " s : " + (A ? "il clignote" : "éteint"), "phare B, toutes les " + b + " s : " + (B ? (A ? "ensemble !" : "il clignote") : "éteint")] };
  }
  if (mode === "impairs") {
    const premier = 2 * entier(s, 0, 9) + 1, somme = premier + r.second, pair = somme % 2 === 0 ? 1 : 0;
    const k = (premier - 1) / 2, ecrit = (n) => (n % 2 ? "2 × " + (n - 1) / 2 + " + 1" : "2 × " + n / 2);
    return { premier, somme, pair, jauge: null, lignes: [premier + " + " + r.second + " = " + somme, premier + " = " + (k > 0 ? "2 × " + k + " + 1" : "1") + " ; " + r.second + " = " + ecrit(r.second), pair ? "pair : les points seuls font une paire" : "impair : un point reste seul"] };
  }
  if (mode === "echelle") {
    const e = entier(s, -10, 3), repere = REPERES.find((p) => p.e === e);
    return { exposant: e, jauge: null, lignes: ["10" + exposant(e) + " m", "= " + enClair(Math.pow(10, e)) + " m", repere ? repere.nom : "…"] };
  }
  if (mode === "exposants") {
    const b = entier(s, -4, 6), e = r.puissance + b;
    return { b, exposant: e, jauge: null, lignes: ["10" + exposant(r.puissance) + " × 10" + exposant(b), "= 10" + exposant(r.puissance + (b >= 0 ? "+" + b : "−" + -b)), "= 10" + exposant(e) + " = " + enClair(Math.pow(10, e))] };
  }
  if (mode === "valise") {
    const g = GRANDEURS[r.grandeur], n = entier(s, -10, 10), a = g.valeur / Math.pow(10, n), scientifique = a >= 1 - 1e-9 && a < 10 - 1e-9 ? 1 : 0;
    return { exposant: n, a, scientifique, jauge: null, lignes: [g.nom + " : " + enClair(g.valeur) + (g.unite ? " " + g.unite : ""), "= " + enClair(a) + " × 10" + exposant(n), scientifique ? "écriture scientifique : oui" : a >= 10 ? "trop grand devant : la virgule à gauche" : "trop petit devant : la virgule à droite"] };
  }
  if (mode === "louche") {
    // L'ordre de grandeur : un seul chiffre devant une puissance de dix (« 4 × 10⁷ ») ; « ordre » est cette puissance.
    const minutes = dureeDeS(s), compte = r.battement * minutes, brut = Math.floor(Math.log10(compte));
    let devant = Math.round(compte / Math.pow(10, brut)), ordre = brut;
    if (devant >= 10) { devant = 1; ordre += 1; }
    const quoi = r.battement >= 50 ? "battements de cœur" : "respirations";
    return { duree: minutes, compte, ordre, jauge: null, lignes: ["en " + NOMS_DES_DUREES[DUREES.indexOf(minutes)], nombre(compte) + " " + quoi, "≈ " + devant + " × 10" + exposant(ordre)] };
  }
  if (mode === "racine2") {
    const q = entier(s, 1, r.max), p = Math.round(q * RACINE_DE_2), carre = (p * p) / (q * q), ecart = Math.abs(carre - 2);
    const court = (x) => nombre(x, 5).replace(/0+$/, "").replace(/,$/, "");
    const manque = 2 - carre;
    return { q, p, carre, ecart, jauge: null, lignes: [p + "/" + q + " = " + court(p / q), "son carré : " + p * p + "/" + q * q + " = " + court(carre), ecart < 1e-12 ? "exactement 2" : manque > 0 ? "pas tout à fait 2 : il manque " + court(manque) : "un peu plus que 2 : " + court(-manque) + " de trop"] };
  }
  if (mode === "simplifier") {
    const n = entier(s, 2, r.max); let a = 1; for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) a = k;
    const b = n / (a * a);
    return { n, a, b, jauge: null, lignes: ["√" + n, a > 1 ? "= √(" + a * a + " × " + b + ")" : "aucun carré caché", b === 1 ? "= " + a + " : un carré parfait" : a > 1 ? "= " + a + "√" + b : "√" + n + " reste comme il est"] };
  }
  if (mode === "pythagore") {
    const a = r.cathete, b = entier(s, 1, 12), h = Math.sqrt(a * a + b * b), entierH = Math.abs(h - Math.round(h)) < 1e-9 ? 1 : 0;
    return { b, h, entier: entierH, jauge: null, lignes: ["√" + a * a + " + √" + b * b + " = " + a + " + " + b + " = " + (a + b), "√(" + a * a + " + " + b * b + ") = √" + (a * a + b * b) + (entierH ? " = " + Math.round(h) : " ≈ " + nombre(h, 2)), "la racine d'une somme n'est pas la somme des racines"] };
  }
  if (mode === "prefixes") {
    const e = entier(s, -9, 9), { unite, nom } = avecUnPrefixe(e), repere = REPERES_DU_GRAND.find((p) => p.e === e) ?? REPERES.find((p) => p.e === e);
    return { exposant: e, jauge: null, lignes: ["10" + exposant(e) + " m", "= " + unite + " : " + nom, repere ? repere.nom : "…"] };
  }
  // escargot
  const n = entier(s, 1, r.max), h = Math.sqrt(n + 1), carre = Number.isInteger(h);
  return { n, h, jauge: null, lignes: [n + " triangle" + (n > 1 ? "s" : ""), "la dernière hypoténuse : √" + (n + 1) + (carre ? " = " + h : " ≈ " + nombre(h, 2)), carre ? "un carré parfait au passage" : "chaque tour ajoute 1 sous la racine"] };
}

function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) {
  const crans = { facteurs: r.max - 2, carreaux: 119, phares: 60, impairs: 9, echelle: 13, exposants: 10, valise: 20, louche: DUREES.length - 1, racine2: r.max - 1, simplifier: r.max - 2, pythagore: 11, escargot: r.max - 1, prefixes: 18 }[mode];
  return auCran(s, crans);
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
function brique(ctx, x, y, w, h, texte, teinte) {
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill(); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, texte, x + w / 2, y + h / 2 + 5, { gras: true, taille: 13 });
}
function rond(ctx, x, y, r, teinte) { ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore(); }

function dessiner(ctx, g, m, o) {
  const r = o.r, mode = o.mode, accent = o.accent;
  if (mode === "facteurs") {
    // L'arbre : le nombre, cassé par son plus petit facteur, jusqu'aux briques premières.
    // En cascade : chaque reste se casse sous lui, une brique première à gauche, le reste à droite.
    const niveaux = m.facteurs.length - 1, decalage = Math.min(34, 130 / Math.max(1, niveaux)), haut = Math.min(30, 140 / Math.max(1, niveaux));
    let reste = m.n, cx = 110, y = 74;
    brique(ctx, cx - 24, y, 48, 24, String(m.n), "#ffffff");
    for (const p of m.facteurs.slice(0, -1)) {
      const suivant = reste / p, yb = y + 24 + haut - 22;
      ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, y + 24); ctx.lineTo(cx - decalage, yb); ctx.moveTo(cx, y + 24); ctx.lineTo(cx + decalage, yb); ctx.stroke(); ctx.restore();
      brique(ctx, cx - decalage - 20, yb, 40, 22, String(p), accent);
      cx += decalage; y = yb; reste = suivant;
      brique(ctx, cx - 24, y, 48, 22, String(suivant), "#ffffff");
    }
    if (m.premier) texteAuHalo(ctx, "une brique première", 160, 130, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "2"], [58 / 118, "60"], [1, String(r.max)]], accent);
  } else if (mode === "carreaux") {
    const [L, l] = PIECES[r.piece], k = Math.min(240 / L, 140 / l), x0 = 160 - (L * k) / 2, y0 = 80;
    ctx.save(); ctx.fillStyle = "#f6f1e7"; ctx.fillRect(x0, y0, L * k, l * k);
    ctx.strokeStyle = m.juste ? accent : COULEURS.rouge; ctx.lineWidth = 1;
    for (let x = m.cote; x < L; x += m.cote) { ctx.beginPath(); ctx.moveTo(x0 + x * k, y0); ctx.lineTo(x0 + x * k, y0 + l * k); ctx.stroke(); }
    for (let y = m.cote; y < l; y += m.cote) { ctx.beginPath(); ctx.moveTo(x0, y0 + y * k); ctx.lineTo(x0 + L * k, y0 + y * k); ctx.stroke(); }
    if (!m.juste) { ctx.fillStyle = "rgba(209, 73, 91, 0.25)"; const rx = L % m.cote, ry = l % m.cote; if (rx) ctx.fillRect(x0 + (L - rx) * k, y0, rx * k, l * k); if (ry) ctx.fillRect(x0, y0 + (l - ry) * k, L * k, ry * k); }
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.strokeRect(x0, y0, L * k, l * k); ctx.restore();
    texteAuHalo(ctx, L + " cm", 160, y0 + l * k + 16, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "1 cm"], [59 / 119, "60 cm"], [1, "120 cm"]], accent);
  } else if (mode === "phares") {
    const [a, b] = RYTHMES[r.rythmes], X = (t) => 30 + (t / 60) * 260;
    for (const [rang, p, y] of [[0, a, 110], [1, b, 160]]) {
      ctx.save(); ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(290, y); ctx.stroke(); ctx.restore();
      for (let t = p; t <= 60; t += p) rond(ctx, X(t), y, t % a === 0 && t % b === 0 ? 7 : 4.5, t % a === 0 && t % b === 0 ? COULEURS.jaune : rang ? accent : COULEURS.rouge);
      texteAuHalo(ctx, "phare " + (rang ? "B" : "A") + " : " + p + " s", 30, y - 14, { taille: 11, teinte: ENCRE_DOUCE, alignement: "left" });
    }
    ctx.save(); ctx.strokeStyle = ENCRE; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(m.t), 90); ctx.lineTo(X(m.t), 180); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, "le temps", X(m.t), 200, { taille: 11 });
    glissiere(ctx, g, o.s, [[0, "0 s"], [0.4, "24 s"], [1, "60 s"]], accent);
  } else if (mode === "impairs") {
    // Les deux nombres en paires de points ; les points seuls se mettent ensemble.
    const ligne = (n, y, teinte) => { for (let k = 0; k < n; k++) rond(ctx, 40 + Math.floor(k / 2) * 22, y + (k % 2) * 18, 6, teinte); };
    ligne(m.premier, 90, accent); ligne(r.second, 150, COULEURS.jaune);
    texteAuHalo(ctx, String(m.premier), 28, 104, { gras: true, alignement: "right" }); texteAuHalo(ctx, String(r.second), 28, 164, { gras: true, alignement: "right" });
    texteAuHalo(ctx, m.pair ? "les deux points seuls font une paire" : "un point reste seul", 160, 214, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "1"], [4 / 9, "9"], [1, "19"]], accent);
  } else if (mode === "echelle") {
    const X = (e) => 30 + ((e + 10) / 13) * 260;
    ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(26, 170); ctx.lineTo(294, 170); ctx.stroke();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "9px system-ui, sans-serif"; ctx.textAlign = "center";
    for (let e = -10; e <= 3; e++) { ctx.beginPath(); ctx.moveTo(X(e), 165); ctx.lineTo(X(e), 175); ctx.stroke(); if (e % 2 === 0 || e === 3) ctx.fillText("10" + exposant(e), X(e), 190); }
    ctx.restore();
    // Un carré dont le côté grandit d'un cran à l'autre (dessiné au logarithme : chaque cran, dix fois plus).
    const cote = 14 + ((m.exposant + 10) / 13) * 60;
    ctx.save(); ctx.fillStyle = accent; ctx.globalAlpha = 0.25; ctx.fillRect(160 - cote / 2, 150 - cote, cote, cote); ctx.globalAlpha = 1; ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.strokeRect(160 - cote / 2, 150 - cote, cote, cote); ctx.restore();
    rond(ctx, X(m.exposant), 170, 6, accent);
    glissiere(ctx, g, o.s, [[0, "10⁻¹⁰"], [10 / 13, "1 m"], [1, "10³"]], accent);
  } else if (mode === "exposants") {
    // Les zéros alignés : 10³ a trois zéros, 10⁴ en a quatre ; ensemble, sept.
    const ecrire = (e) => (e >= 0 ? "1" + "0".repeat(e) : "0," + "0".repeat(-e - 1) + "1");
    texteAuHalo(ctx, ecrire(r.puissance), 160, 104, { gras: true, taille: 16 });
    texteAuHalo(ctx, "×", 160, 128, { taille: 14 });
    texteAuHalo(ctx, ecrire(m.b), 160, 152, { gras: true, taille: 16 });
    ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(60, 164); ctx.lineTo(260, 164); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, m.exposant <= 12 ? ecrire(m.exposant) : "1 suivi de " + m.exposant + " zéros", 160, 190, { gras: true, taille: 16, teinte: accent });
    glissiere(ctx, g, o.s, [[0, "10⁻⁴"], [0.4, "10⁰"], [1, "10⁶"]], accent);
  } else if (mode === "valise") {
    const ecrit = enClair(m.a) + " × 10" + exposant(m.exposant), taille = ecrit.length <= 14 ? 22 : ecrit.length <= 20 ? 16 : 12;
    texteAuHalo(ctx, ecrit, 160, 132, { gras: true, taille, teinte: m.scientifique ? accent : ENCRE });
    texteAuHalo(ctx, m.scientifique ? "un seul chiffre avant la virgule, et pas zéro" : "la valise n'est pas bien faite", 160, 172, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "10⁻¹⁰"], [0.5, "10⁰"], [1, "10¹⁰"]], accent);
  } else if (mode === "louche") {
    // Un cœur qui bat (ou des poumons), et un tas de points qui grossit d'une puissance de dix à l'autre.
    const t = (o.etat.t ?? 0), bat = 1 + 0.08 * Math.max(0, Math.sin(t * (r.battement / 60) * 2 * Math.PI));
    ctx.save(); ctx.translate(70, 140); ctx.scale(bat, bat); ctx.fillStyle = r.battement >= 50 ? COULEURS.rouge : "#7fb8e6"; ctx.beginPath();
    ctx.moveTo(0, 18); ctx.bezierCurveTo(-30, -6, -18, -30, 0, -14); ctx.bezierCurveTo(18, -30, 30, -6, 0, 18); ctx.fill(); ctx.restore();
    const puissance = Math.max(0, Math.min(10, m.ordre)), bloc = 6;
    for (let k = 0; k < puissance; k++) { const x = 130 + (k % 5) * 30, y = 110 + Math.floor(k / 5) * 40; ctx.save(); ctx.fillStyle = accent; ctx.globalAlpha = 0.3 + 0.07 * k; ctx.fillRect(x, y, bloc * 3, bloc * 3); ctx.restore(); }
    texteAuHalo(ctx, "un carré par puissance de dix", 205, 204, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "1 min"], [4 / 12, "1 jour"], [7 / 12, "1 an"], [1, "100 ans"]], accent);
  } else if (mode === "racine2") {
    // La droite tout près de √2 : la fraction et la vraie racine, côte à côte.
    const x0 = 30, x1 = 290, de = 1.38, a = 1.45, X = (v) => x0 + ((v - de) / (a - de)) * (x1 - x0);
    ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, 160); ctx.lineTo(x1, 160); ctx.stroke();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center"; for (const v of [1.39, 1.41, 1.43, 1.45]) { ctx.beginPath(); ctx.moveTo(X(v), 155); ctx.lineTo(X(v), 165); ctx.stroke(); ctx.fillText(nombre(v, 2), X(v), 180); }
    ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(RACINE_DE_2), 128); ctx.lineTo(X(RACINE_DE_2), 160); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, "√2", X(RACINE_DE_2), 122, { gras: true, teinte: COULEURS.rouge });
    const v = m.p / m.q; if (v >= de && v <= a) { rond(ctx, X(v), 160, 6, accent); texteAuHalo(ctx, m.p + "/" + m.q, X(v), 204, { gras: true }); } else texteAuHalo(ctx, m.p + "/" + m.q + " est hors de la loupe", 160, 204, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "q = 1"], [11 / 49, "12"], [28 / 49, "29"], [1, String(r.max)]], accent);
  } else if (mode === "simplifier") {
    // b carrés de a × a points : le grand carré caché, répété.
    const k = Math.min(8, 140 / (m.a * Math.min(m.b, 6) + 6)), blocs = Math.min(m.b, 12);
    for (let i = 0; i < blocs; i++) {
      const bx = 40 + (i % 6) * (m.a * k + 8), by = 80 + Math.floor(i / 6) * (m.a * k + 8);
      ctx.save(); ctx.fillStyle = m.a > 1 ? accent : "#d9d5cb"; ctx.globalAlpha = 0.85; ctx.fillRect(bx, by, m.a * k, m.a * k); ctx.globalAlpha = 1; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, m.a * k, m.a * k); ctx.restore();
    }
    texteAuHalo(ctx, m.a > 1 ? m.b + " carré" + (m.b > 1 ? "s" : "") + " de " + m.a + " × " + m.a : "aucun carré plus grand que 1", 160, 214, { taille: 11, teinte: ENCRE_DOUCE });
    glissiere(ctx, g, o.s, [[0, "2"], [48 / 98, "50"], [1, String(r.max)]], accent);
  } else if (mode === "pythagore") {
    // Le triangle rectangle de côtés a et b, et son hypoténuse.
    const k = 120 / Math.max(r.cathete, 12), ox = 70, oy = 210, ax = ox + m.b * k, ay = oy - r.cathete * k;
    ctx.save(); ctx.fillStyle = "rgba(242, 193, 78, 0.35)"; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ax, oy); ctx.lineTo(ox, ay); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.stroke(); ctx.strokeRect(ox, oy - 10, 10, 10);
    ctx.strokeStyle = accent; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(ax, oy); ctx.lineTo(ox, ay); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, String(r.cathete), ox - 10, (oy + ay) / 2 + 4, { gras: true, alignement: "right" });
    texteAuHalo(ctx, String(m.b), (ox + ax) / 2, oy + 16, { gras: true });
    texteAuHalo(ctx, m.entier ? String(Math.round(m.h)) : "≈ " + nombre(m.h, 2), (ax + ox) / 2 + 12, (oy + ay) / 2 - 6, { gras: true, teinte: accent, alignement: "left" });
    glissiere(ctx, g, o.s, [[0, "b = 1"], [3 / 11, "4"], [1, "12"]], accent);
  } else if (mode === "prefixes") {
    // L'échelle de 10⁻⁹ m à 10⁹ m : un trait par puissance de dix, un nom tous les trois crans,
    // et la longueur du cran choisi écrite en grand, avec son préfixe.
    const X = (e) => 30 + ((e + 9) / 18) * 260;
    ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(26, 170); ctx.lineTo(294, 170); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
    for (let e = -9; e <= 9; e++) {
      const nomme = e % 3 === 0, demi = nomme ? 8 : 4;
      ctx.beginPath(); ctx.moveTo(X(e), 170 - demi); ctx.lineTo(X(e), 170 + demi); ctx.stroke();
      if (nomme) ctx.fillText(avecUnPrefixe(e).symbole, X(e), 192);
    }
    ctx.restore();
    const { unite, nom } = avecUnPrefixe(m.exposant);
    texteAuHalo(ctx, unite, 160, 112, { gras: true, taille: 26, teinte: accent });
    texteAuHalo(ctx, nom, 160, 136, { taille: 13 });
    texteAuHalo(ctx, "d'un nom au suivant : × 1 000", 160, 214, { taille: 11, teinte: ENCRE_DOUCE });
    rond(ctx, X(m.exposant), 170, 6, accent);
    glissiere(ctx, g, o.s, [[0, "10⁻⁹"], [0.5, "1 m"], [1, "10⁹"]], accent);
  } else {
    // La spirale de Théodore : chaque triangle s'appuie sur l'hypoténuse du précédent.
    const k = 22, cx = 160, cy = 150; let angle = 0;
    ctx.save();
    for (let i = 1; i <= m.n; i++) {
      const rayon = Math.sqrt(i), suivant = Math.sqrt(i + 1), da = Math.atan(1 / rayon);
      const p1 = { x: cx + k * rayon * Math.cos(angle), y: cy - k * rayon * Math.sin(angle) }, p2 = { x: cx + k * suivant * Math.cos(angle + da), y: cy - k * suivant * Math.sin(angle + da) };
      ctx.fillStyle = i % 2 ? "rgba(242, 193, 78, 0.45)" : "rgba(127, 184, 230, 0.45)"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; ctx.stroke();
      if (i === m.n) { ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p2.x, p2.y); ctx.stroke(); }
      angle += da;
    }
    ctx.restore();
    glissiere(ctx, g, o.s, [[0, "1"], [3 / 15, "4"], [8 / 15, "9"], [1, String(r.max)]], accent);
  }
  o.outils.ecrireLesLignes(ctx, m.lignes);
}
function avancer(etat, dt) { etat.t = (etat.t ?? 0) + dt / 1000; }

export const PUISSANCES = {
  monde: "puissances", nom: "le monde des puissances",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, avancer, dessiner,
};
