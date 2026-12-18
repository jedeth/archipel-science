/*
  LE MONDE DE LA MOLE (14 décembre 2026, pour l'île « La douzaine du chimiste » au lycée)
  =======================================================================================
  Un monde sans moteur, comme l'optique, le son et l'atome : le premier corps est un CURSEUR (un
  disque) qu'on traîne sur une glissière, en bas, et un compteur écrit les mesures en haut à
  droite. Six modes :

    paquets  (douzaine2) : une balance de cuisine, un bocal, et ce qu'on y pèse, de 0 à 200 g, gramme
                           par gramme : de l'eau, du dioxyde de carbone, du fer ou du sucre. À côté,
                           les « paquets » : un carré par mole, 6,02 × 10²³ entités. Le compteur
                           écrit la masse, le nombre d'entités N (la masse divisée par celle d'une
                           entité) et la quantité de matière n = N ÷ 6,02 × 10²³.
    molaire  (douzaine3) : la même pesée ; le compteur écrit la masse molaire M, somme de celles
                           des atomes (C 12, H 1, O 16 g/mol ; le fer 55,8), et n = m ÷ M.
    litre    (douzaine4) : un pot gradué de 2 L, du sel dissous (5,85 g, 11,7 g, 58,5 g, ou 9 g
                           comme le sérum physiologique), et l'eau qu'on ajoute jusqu'au trait,
                           de 0,2 à 2 L par 0,1 L. Les grains dessinés, cent par mole, se serrent
                           ou s'écartent : C = n ÷ V, en mol/L, et C × M en g/L.
    equation (douzaine5) : une équation à ajuster (le méthane qui brûle, le dihydrogène qui
                           brûle, le fer qui rouille). Le curseur essaie les coefficients, un
                           devant le dioxygène (1 à 4) et un devant le produit (1 à 3), douze
                           combinaisons ; les molécules sont dessinées, boules par boules, et le
                           compteur compte les atomes de chaque élément, avant et après.
    limitant (douzaine6) : 2 H₂ + O₂ donne 2 H₂O. Le dihydrogène du départ (2, 3 ou 4 mol) ;
                           le curseur règle le dioxygène, de 0 à 3 mol par demi-mole. Des barres,
                           au départ et à la fin : l'eau formée, et ce qui reste.
    gamme    (douzaine9) : six tubes d'une gamme de sirop, de 0 à 10 g/L, du plus clair au plus
                           foncé, et un verre inconnu qu'on glisse entre deux tubes (ou après le
                           dernier). Le compteur dit où on l'a placé ; l'œil juge la teinte.
  Et un mode de plus, le même jour, pour « Allonger le sirop » (tri13, la dilution, un talon de seconde
  jusque-là), essayé par mole-dilution.test.js :
    dilution (tri13)     : une solution mère de sirop à 10 g/L, une pipette graduée qui en prélève de
                           5 à 50 mL, par 5 mL, et une fiole jaugée (50, 100 ou 200 mL) qu'on complète
                           d'eau jusqu'au trait. Un point par millilitre prélevé, soit 10 mg de
                           sucre ; les mêmes points dans la pipette et dans la
                           fiole, serrés ici, écartés là : la masse de sucre ne change pas, le volume
                           grandit. Le compteur écrit le facteur de dilution, F = V fiole ÷ V prélevé,
                           et la concentration fille, C = C mère × V prélevé ÷ V fiole.
  Et six modes de la première (18 décembre 2026, P4b : mesurer et transformer), dans transformations.js :
  avancement (douzaine7), volume (douzaine10), titrage (douzaine8, la burette), couple (chou8), demi
  (rouille7) et carburant (vite7, les barres d'énergie). Un monde n'appartient pas à une île : la burette
  sert au chou rouge, les demi-équations à la rouille, les carburants à « Vite ou jamais ».
  Les masses molaires sont arrondies comme au lycée ; le nombre d'Avogadro, 6,02 × 10²³.
  Les fonctions de calcul sont pures, essayées par mole.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo } from "./commun.js";
import { glissiere } from "./son.js";
import { MODES_DES_TRANSFORMATIONS, REGLAGES_DES_TRANSFORMATIONS, DEFAUTS_DES_TRANSFORMATIONS, BORNES_DES_TRANSFORMATIONS, VALEURS_DES_TRANSFORMATIONS,
  MESURABLES_DES_TRANSFORMATIONS, crans as cransDesTransformations, mesuresDesTransformations, dessinerLesTransformations } from "./transformations.js";

const MODES = ["paquets", "molaire", "litre", "equation", "limitant", "gamme", "dilution", ...MODES_DES_TRANSFORMATIONS];
const REGLAGES = { paquets: ["espece"], molaire: ["espece"], litre: ["dissous"], equation: ["reaction"], limitant: ["dihydrogene"], gamme: ["inconnu"], dilution: ["fiole"], ...REGLAGES_DES_TRANSFORMATIONS };
const DEFAUTS = {
  paquets: { espece: 1 }, molaire: { espece: 2 },   // 1 l'eau, 2 le dioxyde de carbone, 3 le fer, 4 le sucre
  litre: { dissous: 5.85 },                         // g de sel dissous
  equation: { reaction: 1 },                        // 1 le méthane, 2 le dihydrogène, 3 le fer
  limitant: { dihydrogene: 3 },                     // mol de H₂ au départ
  gamme: { inconnu: 5 },                            // g/L, la concentration du verre inconnu
  dilution: { fiole: 100, mere: 10 },               // mL, le volume de la fiole jaugée ; g/L, la solution mère
  ...DEFAUTS_DES_TRANSFORMATIONS,
};
const BORNES = { espece: [1, 4], dissous: [1, 100], reaction: [1, 3], dihydrogene: [1, 6], inconnu: [0, 20], fiole: [10, 500], mere: [1, 50], ...BORNES_DES_TRANSFORMATIONS };
const VALEURS = {
  espece: [{ nom: "l'eau", valeur: 1 }, { nom: "le CO₂", valeur: 2 }, { nom: "le fer", valeur: 3 }, { nom: "le sucre", valeur: 4 }],
  dissous: [{ nom: "5,85 g de sel", valeur: 5.85 }, { nom: "11,7 g de sel", valeur: 11.7 }, { nom: "58,5 g de sel", valeur: 58.5 }, { nom: "9 g de sel", valeur: 9 }],
  reaction: [{ nom: "le méthane", valeur: 1 }, { nom: "le dihydrogène", valeur: 2 }, { nom: "le fer", valeur: 3 }],
  dihydrogene: [{ nom: "3 mol de H₂", valeur: 3 }, { nom: "2 mol de H₂", valeur: 2 }, { nom: "4 mol de H₂", valeur: 4 }],
  inconnu: [{ nom: "le verre A", valeur: 5 }, { nom: "le verre B", valeur: 3 }, { nom: "le verre C", valeur: 9 }, { nom: "le verre D", valeur: 14 }],
  fiole: [{ nom: "100 mL", valeur: 100 }, { nom: "50 mL", valeur: 50 }, { nom: "200 mL", valeur: 200 }],
  ...VALEURS_DES_TRANSFORMATIONS,
};
const MESURABLES = {
  paquets: ["masse", "moles", "entites"],
  molaire: ["masse", "moles"],
  litre: ["volume", "moles", "concentration"],
  equation: ["oxygene", "produit", "ajustee"],
  limitant: ["dioxygene", "eau", "limitant"],
  gamme: ["place", "encadre"],
  dilution: ["prelevement", "facteur", "fille"],
  ...MESURABLES_DES_TRANSFORMATIONS,
};

// ---- Les calculs ----------------------------------------------------------------------

export const AVOGADRO = 6.02e23;
// Ce qu'on pèse : son nom, sa formule, sa masse molaire (g/mol) et comment elle se calcule.
export const ESPECES = {
  1: { de: "d'eau", formule: "H₂O", M: 18, somme: "2 × 1 + 16", entites: "molécules", une: "une molécule", teinte: COULEURS.eau },
  2: { de: "de CO₂", formule: "CO₂", M: 44, somme: "12 + 2 × 16", entites: "molécules", une: "une molécule", teinte: "#c9ccd3", gaz: true },
  3: { de: "de fer", formule: "Fe", M: 55.8, somme: null, entites: "atomes", une: "un atome", teinte: "#6b6f78" },
  4: { de: "de sucre", formule: "C₁₂H₂₂O₁₁", M: 342, somme: "144 + 22 + 176", entites: "molécules", une: "une molécule", teinte: "#fbf7ee" },
};
const espece = (k) => ESPECES[k] ?? ESPECES[1];
// La masse d'une entité, en grammes : M ÷ 6,02 × 10²³ (une molécule d'eau : 2,99 × 10⁻²³ g).
export const masseDUneEntite = (k) => espece(k).M / AVOGADRO;
const EXPOSANTS = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
// Un nombre en écriture scientifique, à trois chiffres : « 6,02 × 10²³ », « 2,99 × 10⁻²³ ».
export function scientifique(x, chiffres = 3) {
  if (x === 0) return "0";
  let p = Math.floor(Math.log10(Math.abs(x))), a = x / 10 ** p;
  if (Number(a.toFixed(chiffres - 1)) >= 10) { p += 1; a /= 10; }
  return nombre(a, chiffres - 1) + " × 10" + String(p).split("").map((c) => EXPOSANTS[c]).join("");
}
export const MASSE_DU_SEL = 58.5;     // g/mol, NaCl
// Le volume du pot, de 0,2 à 2 L par 0,1 L.
const volumeDu = (s) => Math.round(2 + Math.round(Math.min(1, Math.max(0, s)) * 18)) / 10;
// Les trois équations : [formule, coefficient (ou « x » le dioxygène, « y » le produit), atomes].
export const REACTIONS = {
  1: { avant: [["CH₄", 1, { C: 1, H: 4 }], ["O₂", "x", { O: 2 }]], apres: [["CO₂", 1, { C: 1, O: 2 }], ["H₂O", "y", { H: 2, O: 1 }]], elements: ["C", "H", "O"] },
  2: { avant: [["H₂", 2, { H: 2 }], ["O₂", "x", { O: 2 }]], apres: [["H₂O", "y", { H: 2, O: 1 }]], elements: ["H", "O"] },
  3: { avant: [["Fe", 4, { Fe: 1 }], ["O₂", "x", { O: 2 }]], apres: [["Fe₂O₃", "y", { Fe: 2, O: 3 }]], elements: ["Fe", "O"] },
};
const reaction = (k) => REACTIONS[k] ?? REACTIONS[1];
const coef = (c, x, y) => (c === "x" ? x : c === "y" ? y : c);
// Les atomes de chaque élément d'un côté de l'équation.
export function compter(cote, x, y) {
  const total = {};
  for (const [, c, atomes] of cote) for (const [e, n] of Object.entries(atomes)) total[e] = (total[e] ?? 0) + coef(c, x, y) * n;
  return total;
}
// L'équation écrite : « CH₄ + 2 O₂ donne CO₂ + 2 H₂O ».
export function ecrire(r, x, y) {
  const cote = (liste) => liste.map(([f, c]) => { const n = coef(c, x, y); return (n > 1 ? n + " " : "") + f; }).join(" + ");
  return cote(reaction(r).avant) + " donne " + cote(reaction(r).apres);
}
// 2 H₂ + O₂ donne 2 H₂O : ce qui se forme, ce qui reste, et qui s'épuise le premier
// (1 le dihydrogène, 2 le dioxygène, 0 les deux ensemble).
export function bilan(h, o) {
  const avance = Math.min(h / 2, o);
  return { eau: 2 * avance, resteH: h - 2 * avance, resteO: o - avance, limitant: h / 2 < o ? 1 : h / 2 > o ? 2 : 0 };
}
// La gamme : six tubes de sirop, en g/L.
export const GAMME = [0, 2, 4, 6, 8, 10];
// La teinte d'un sirop de concentration c (g/L), du presque blanc au rouge sombre.
export function teinte(c) {
  const t = Math.min(1, Math.max(0, c / 14)), m = (a, b) => Math.round(a + (b - a) * t);
  return "rgb(" + m(255, 150) + ", " + m(248, 10) + ", " + m(240, 40) + ")";
}
// Juste : le verre inconnu, placé après le tube k − 1 et avant le tube k (ou après le dernier).
export const bienPlace = (c, k) => GAMME[k - 1] < c && (k >= GAMME.length || c < GAMME[k]);
// La dilution : le volume prélevé, de 5 à 50 mL par 5 mL ; le facteur et la concentration fille.
export const diluer = (mere, preleve, fiole) => ({ facteur: fiole / preleve, fille: (mere * preleve) / fiole });
// Écrire 3 et 0,5 sans « ,0 » inutile.
const mol = (x) => (Number.isInteger(x) ? nombre(x) : nombre(x, 1));
// Deux décimales au plus, sans les zéros de la fin : 5,85 ; 11,7 ; 117.
const court = (x) => nombre(x, 2).replace(/,?0+$/, "");

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) {
  if (mode === "paquets" || mode === "molaire") return auCran(s, 200);
  if (mode === "litre") return auCran(s, 18);
  if (mode === "equation") return auCran(s, 11);
  if (mode === "limitant") return auCran(s, 6);
  if (mode === "dilution") return auCran(s, 9);
  if (MODES_DES_TRANSFORMATIONS.includes(mode)) return auCran(s, cransDesTransformations(mode));
  return auCran(s, 5);
}

function mesures(r, mode, s) {
  if (MODES_DES_TRANSFORMATIONS.includes(mode)) return mesuresDesTransformations(r, mode, s);
  const t = Math.min(1, Math.max(0, s));
  if (mode === "paquets" || mode === "molaire") {
    const masse = Math.round(t * 200), e = espece(r.espece), moles = masse / e.M, entites = moles * AVOGADRO;
    const lignes = mode === "paquets"
      ? ["m = " + nombre(masse) + " g " + e.de, "N = " + scientifique(entites) + " " + e.entites, "n = " + nombre(moles, 2) + " mol"]
      : ["M = " + (e.somme ? e.somme + " = " : "") + nombre(e.M, Number.isInteger(e.M) ? 0 : 1) + " g/mol", "m = " + nombre(masse) + " g " + e.de, "n = m ÷ M = " + nombre(moles, 2) + " mol"];
    return { masse, moles, entites, jauge: null, lignes };
  }
  if (mode === "litre") {
    const volume = volumeDu(t), moles = r.dissous / MASSE_DU_SEL, concentration = moles / volume;
    return { volume, moles, concentration, jauge: null,
      lignes: ["sel : " + court(r.dissous) + " g, soit " + nombre(moles, 2) + " mol", "V = " + nombre(volume, 1) + " L de solution",
        "C = n ÷ V = " + nombre(concentration, 2) + " mol/L", "en masse : " + court(r.dissous / volume) + " g/L"] };
  }
  if (mode === "equation") {
    const k = Math.round(t * 11), x = 1 + Math.floor(k / 3), y = 1 + (k % 3), R = reaction(r.reaction);
    const avant = compter(R.avant, x, y), apres = compter(R.apres, x, y), ajustee = R.elements.every((e) => avant[e] === apres[e]) ? 1 : 0;
    return { oxygene: x, produit: y, ajustee, equation: ecrire(r.reaction, x, y), jauge: null,
      lignes: [...R.elements.map((e) => e + " : " + avant[e] + " avant, " + apres[e] + " après"), ajustee ? "ajustée" : "pas ajustée"] };
  }
  if (mode === "limitant") {
    const dioxygene = Math.round(t * 6) / 2, h = r.dihydrogene, b = bilan(h, dioxygene);
    const reste = b.resteH > 0 ? "reste : " + mol(b.resteH) + " mol de H₂" : b.resteO > 0 ? "reste : " + mol(b.resteO) + " mol de O₂" : "reste : rien, tout a réagi";
    return { dioxygene, eau: b.eau, limitant: b.limitant, resteH: b.resteH, resteO: b.resteO, jauge: null,
      lignes: ["départ : " + mol(h) + " mol de H₂, " + mol(dioxygene) + " mol de O₂", "il se forme " + mol(b.eau) + " mol d'eau", reste] };
  }
  if (mode === "dilution") {
    const prelevement = 5 + 5 * Math.round(t * 9), { facteur, fille } = diluer(r.mere, prelevement, r.fiole);
    return { prelevement, facteur, fille, jauge: null,
      lignes: ["pipette : " + prelevement + " mL à " + court(r.mere) + " g/L", "fiole de " + r.fiole + " mL : " + (facteur === 1 ? "pas diluée" : "diluée " + court(facteur) + " fois"),
        "C = " + court(r.mere) + " × " + prelevement + " ÷ " + r.fiole + " = " + court(fille) + " g/L"] };
  }
  const place = 1 + Math.round(t * 5), encadre = bienPlace(r.inconnu, place) ? 1 : 0;
  return { place, encadre, jauge: null,
    lignes: ["le verre inconnu", place < GAMME.length ? "placé entre " + GAMME[place - 1] + " et " + GAMME[place] + " g/L" : "placé après " + GAMME.at(-1) + " g/L"] };
}

// ---- Le dessin ------------------------------------------------------------------------

function cercle(ctx, x, y, r, remplissage, trait = ENCRE, epaisseur = 1) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fill(); }
  if (trait) { ctx.strokeStyle = trait; ctx.lineWidth = epaisseur; ctx.stroke(); }
  ctx.restore();
}
function rectangle(ctx, x, y, l, h, remplissage, trait = ENCRE, epaisseur = 1.5) {
  ctx.save();
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fillRect(x, y, l, h); }
  if (trait) { ctx.strokeStyle = trait; ctx.lineWidth = epaisseur; ctx.strokeRect(x, y, l, h); }
  ctx.restore();
}
// Une flèche dessinée (pas un caractère) : « donne ».
function fleche(ctx, x1, x2, y) {
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.fillStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - 6, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - 8, y - 5); ctx.lineTo(x2 - 8, y + 5); ctx.closePath(); ctx.fill(); ctx.restore();
}

// La pesée : la balance, le bocal, et les paquets d'une mole.
function dessinerLaPesee(ctx, g, m, o) {
  const e = espece(o.r.espece), plein = m.masse / 200;
  // Le bocal sur le plateau : rempli selon la masse ; le gaz, lui, remplit tout, plus ou moins dense.
  rectangle(ctx, 60, 90, 60, 80, "#ffffff", ENCRE, 1.5);
  if (e.gaz) { ctx.save(); ctx.globalAlpha = 0.15 + 0.85 * plein; rectangle(ctx, 61, 91, 58, 78, e.teinte, null); ctx.restore(); rectangle(ctx, 56, 84, 68, 6, "#a7adb8", ENCRE, 1); }
  else if (m.masse > 0) rectangle(ctx, 61, 169 - 78 * plein, 58, 78 * plein, e.teinte, null);
  rectangle(ctx, 40, 170, 100, 6, "#d9d5cb", ENCRE, 1.2);
  rectangle(ctx, 45, 176, 90, 30, "#ffffff", ENCRE, 1.5);
  rectangle(ctx, 60, 182, 60, 18, ENCRE, null);
  texteAuHalo(ctx, nombre(m.masse) + " g", 90, 196, { taille: 11, gras: true, teinte: "#ffffff", halo: ENCRE });
  texteAuHalo(ctx, e.formule, 90, 222, { taille: 11, teinte: ENCRE_DOUCE });
  // Les paquets : un carré par mole, en lignes de six ; le dernier, rempli en partie.
  const pleins = Math.floor(m.moles), part = m.moles - pleins;
  for (let k = 0; k < Math.min(12, Math.ceil(m.moles)); k++) {
    const x = 170 + 23 * (k % 6), y = 112 + 26 * Math.floor(k / 6), f = k < pleins ? 1 : part;
    rectangle(ctx, x, y, 20, 20, "#f4f1ea", ENCRE_DOUCE, 1);
    rectangle(ctx, x, y + 20 * (1 - f), 20, 20 * f, o.accent, null);
  }
  texteAuHalo(ctx, "un carré : 1 mol", 170, 100, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  if (o.mode === "paquets") texteAuHalo(ctx, e.une + " : " + scientifique(masseDUneEntite(o.r.espece), 2) + " g", 310, 190, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.5, "100"], [1, "200 g"]]);
  texteAuHalo(ctx, o.nom ?? "la masse", 40, 240, { taille: 11, alignement: "left" });
}

// Le pot gradué : 70 pixels par litre, du fond (y = 222) à 2 L (y = 82) ; cent grains par mole.
function dessinerLePot(ctx, g, m, o) {
  const fond = 222, haut = fond - 70 * m.volume, n = Math.round(100 * m.moles);
  rectangle(ctx, 60, haut, 120, fond - haut, "#dcecf2", null);
  rectangle(ctx, 60, 80, 120, fond - 80, null, ENCRE, 2);
  for (const v of [0.5, 1, 1.5, 2]) {
    const y = fond - 70 * v;
    ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(180, y); ctx.lineTo(188, y); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, nombre(v, v % 1 ? 1 : 0) + " L", 192, y + 4, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  }
  // Les grains, semés toujours aux mêmes places (la suite « R2 », sans rayures), dans l'eau qu'il y a.
  for (let k = 0; k < n; k++) {
    const u = (0.5 + k * 0.7548776662) % 1, w = (0.5 + k * 0.5698402910) % 1;
    cercle(ctx, 66 + 108 * u, fond - 4 - (fond - haut - 8) * w, 1.8, "#ffffff", ENCRE_DOUCE, 0.8);
  }
  texteAuHalo(ctx, "un grain : 0,01 mol", 300, 140, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "0,2"], [8 / 18, "1"], [1, "2 L"]]);
  texteAuHalo(ctx, o.nom ?? "le volume", 40, 240, { taille: 11, alignement: "left" });
}

// Les atomes : leur teinte et leur taille.
const ATOMES = { C: ["#3a3f48", 6], H: ["#ffffff", 4], O: [COULEURS.rouge, 6], Fe: ["#a0724e", 6.5] };
// La forme de chaque molécule : [élément, dx, dy] pour chaque atome.
const FORMES = {
  "CH₄": [["H", -9, 0], ["H", 9, 0], ["H", 0, -9], ["H", 0, 9], ["C", 0, 0]],
  "O₂": [["O", -5, 0], ["O", 5, 0]],
  "CO₂": [["O", -10, 0], ["O", 10, 0], ["C", 0, 0]],
  "H₂O": [["H", -7, 5], ["H", 7, 5], ["O", 0, 0]],
  "H₂": [["H", -3.5, 0], ["H", 3.5, 0]],
  "Fe": [["Fe", 0, 0]],
  "Fe₂O₃": [["O", -11, 5], ["O", 0, 7], ["O", 11, 5], ["Fe", -6, -3], ["Fe", 6, -3]],
};
function molecules(ctx, cote, x, y, x0) {
  const liste = cote.flatMap(([f, c]) => Array.from({ length: coef(c, x, y) }, () => f));
  liste.forEach((f, k) => {
    const cx = x0 + 17 + 34 * (k % 4), cy = 142 + 32 * Math.floor(k / 4);
    for (const [e, dx, dy] of FORMES[f]) cercle(ctx, cx + dx, cy + dy, ATOMES[e][1], ATOMES[e][0], ENCRE, 1);
  });
}
function dessinerLEquation(ctx, g, m, o) {
  const R = reaction(o.r.reaction);
  texteAuHalo(ctx, m.equation, 160, 108, { taille: 14, gras: true, teinte: m.ajustee ? o.accent : ENCRE });
  molecules(ctx, R.avant, m.oxygene, m.produit, 8);
  fleche(ctx, 146, 170, 142);
  molecules(ctx, R.apres, m.oxygene, m.produit, 174);
  R.elements.forEach((e, k) => {
    const x = 40 + 70 * k; cercle(ctx, x, 214, ATOMES[e][1], ATOMES[e][0], ENCRE, 1);
    texteAuHalo(ctx, e, x + 10, 218, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  });
  glissiere(ctx, g, o.s, o.accent, [[0, "1 O₂"], [3 / 11, "2 O₂"], [6 / 11, "3 O₂"], [9 / 11, "4 O₂"]]);
  texteAuHalo(ctx, o.nom ?? "les coefficients", 40, 240, { taille: 11, alignement: "left" });
}

// Les barres, 22 pixels par mole, posées sur y = 206.
function barre(ctx, x, n, teinteDeLaBarre, nom, accent) {
  const h = 22 * n;
  if (h > 0) rectangle(ctx, x - 11, 206 - h, 22, h, teinteDeLaBarre, ENCRE, 1.2);
  texteAuHalo(ctx, mol(n), x, 206 - h - 4, { taille: 10, gras: true, teinte: accent });
  texteAuHalo(ctx, nom, x, 220, { taille: 10, teinte: ENCRE_DOUCE });
}
function dessinerLeBilan(ctx, g, m, o) {
  const h = o.r.dihydrogene;
  texteAuHalo(ctx, "au départ", 72, 96, { taille: 11, gras: true });
  texteAuHalo(ctx, "à la fin", 222, 96, { taille: 11, gras: true });
  barre(ctx, 55, h, COULEURS.bleu, "H₂", ENCRE);
  barre(ctx, 90, m.dioxygene, COULEURS.rouge, "O₂", ENCRE);
  fleche(ctx, 118, 148, 160);
  barre(ctx, 185, m.resteH, COULEURS.bleu, "H₂", ENCRE);
  barre(ctx, 220, m.resteO, COULEURS.rouge, "O₂", ENCRE);
  barre(ctx, 260, m.eau, COULEURS.eau, "H₂O", o.accent);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(30, 206); ctx.lineTo(115, 206); ctx.moveTo(160, 206); ctx.lineTo(290, 206); ctx.stroke(); ctx.restore();
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [1 / 3, "1"], [2 / 3, "2"], [1, "3 mol"]]);
  texteAuHalo(ctx, o.nom ?? "le dioxygène", 40, 240, { taille: 11, alignement: "left" });
}

// La gamme : six tubes, x = 50 + 45 i ; le verre inconnu, entre deux tubes ou après le dernier.
function tube(ctx, x, c, trait, epaisseur) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - 9, 100); ctx.lineTo(x - 9, 182); ctx.arc(x, 182, 9, Math.PI, 0, true); ctx.lineTo(x + 9, 100);
  ctx.fillStyle = teinte(c); ctx.fill(); ctx.strokeStyle = trait; ctx.lineWidth = epaisseur; ctx.stroke(); ctx.restore();
}
function dessinerLaGamme(ctx, g, m, o) {
  GAMME.forEach((c, i) => { tube(ctx, 50 + 45 * i, c, ENCRE, 1.5); texteAuHalo(ctx, c + (i === GAMME.length - 1 ? " g/L" : ""), 50 + 45 * i, 207, { taille: 10, teinte: ENCRE_DOUCE }); });
  const x = 50 + 45 * m.place - 22.5;
  tube(ctx, x, o.r.inconnu, o.accent, 3);
  texteAuHalo(ctx, "?", x, 92, { taille: 13, gras: true, teinte: o.accent });
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? "le verre inconnu", 40, 240, { taille: 11, alignement: "left" });
}

// La dilution : le flacon de la solution mère, la pipette graduée et ses points, la fiole jaugée.
// Un point par millilitre prélevé : les mêmes points dans la pipette et dans la fiole.
const PIPETTE = { x: 118, l: 16, bas: 200, parMl: 2.6 };
function dessinerLaDilution(ctx, g, m, o) {
  const r = o.r, P = PIPETTE;
  // Le flacon de la solution mère.
  rectangle(ctx, 20, 130, 50, 76, teinte(r.mere), null);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(36, 106); ctx.lineTo(36, 120); ctx.lineTo(18, 120); ctx.lineTo(18, 208); ctx.lineTo(72, 208); ctx.lineTo(72, 120); ctx.lineTo(54, 120); ctx.lineTo(54, 106); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, "mère : " + court(r.mere) + " g/L", 45, 224, { taille: 10, teinte: ENCRE_DOUCE });
  // La pipette : le sirop prélevé, ses points, ses graduations tous les 10 mL.
  const haut = P.bas - P.parMl * m.prelevement;
  rectangle(ctx, P.x, haut, P.l, P.bas - haut, teinte(r.mere), null);
  ctx.save(); ctx.fillStyle = ENCRE;
  for (let k = 0; k < m.prelevement; k++) { ctx.beginPath(); ctx.arc(P.x + 4 + 4 * (k % 3), P.bas - 4 - 7.8 * Math.floor(k / 3), 1.6, 0, 2 * Math.PI); ctx.fill(); }
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(P.x, 64); ctx.lineTo(P.x, P.bas); ctx.lineTo(P.x + P.l / 2 - 2, P.bas + 14); ctx.moveTo(P.x + P.l, 64); ctx.lineTo(P.x + P.l, P.bas); ctx.lineTo(P.x + P.l / 2 + 2, P.bas + 14); ctx.stroke();
  ctx.lineWidth = 1; ctx.beginPath();
  for (let ml = 10; ml <= 50; ml += 10) { const y = P.bas - P.parMl * ml; ctx.moveTo(P.x + P.l, y); ctx.lineTo(P.x + P.l + 5, y); }
  ctx.stroke(); ctx.restore();
  // Le volume prélevé, à gauche de la pipette, à hauteur du sirop (au-dessus, il touchait le compteur).
  texteAuHalo(ctx, m.prelevement + " mL", P.x - 6, haut + 4, { taille: 11, gras: true, alignement: "right", teinte: o.accent });
  fleche(ctx, 146, 196, 172);
  // La fiole jaugée : son ventre, rond, d'autant plus gros qu'elle contient plus ; son col et son trait.
  const R = 28 * Math.cbrt(r.fiole / 100), cx = 248, cy = 212 - R, col = 6, trait = 104;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.rect(cx - col, trait, 2 * col, cy - trait);
  ctx.fillStyle = teinte(m.fille); ctx.fill(); ctx.restore();
  ctx.save(); ctx.fillStyle = ENCRE;
  for (let k = 0; k < m.prelevement; k++) {
    const rho = (R - 4) * Math.sqrt((k + 0.5) / m.prelevement), a = k * 2.39996;
    ctx.beginPath(); ctx.arc(cx + rho * Math.cos(a), cy + rho * Math.sin(a), 1.6, 0, 2 * Math.PI); ctx.fill();
  }
  const ouverture = Math.asin(col / R);
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2 + ouverture, 1.5 * Math.PI - ouverture);
  ctx.moveTo(cx - col, cy - R * Math.cos(ouverture)); ctx.lineTo(cx - col, 84); ctx.moveTo(cx + col, cy - R * Math.cos(ouverture)); ctx.lineTo(cx + col, 84); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - col - 4, trait); ctx.lineTo(cx + col + 4, trait); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, "trait", cx + col + 6, trait + 4, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "fiole de " + r.fiole + " mL", cx, 226, { taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "+ eau", 171, 164, { taille: 10, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "5 mL"], [1, "50 mL"]]);
  texteAuHalo(ctx, o.nom ?? "la pipette", 40, 240, { taille: 11, alignement: "left" });
}

function dessiner(ctx, g, m, o) {
  if (MODES_DES_TRANSFORMATIONS.includes(o.mode)) { dessinerLesTransformations(ctx, g, m, o); o.outils.ecrireLesLignes(ctx, m.lignes); return; }
  if (o.mode === "dilution") { dessinerLaDilution(ctx, g, m, o); o.outils.ecrireLesLignes(ctx, m.lignes); return; }
  ({ paquets: dessinerLaPesee, molaire: dessinerLaPesee, litre: dessinerLePot, equation: dessinerLEquation, limitant: dessinerLeBilan, gamme: dessinerLaGamme })[o.mode](ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const MOLE = {
  monde: "mole", nom: "le monde de la mole",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, dessiner,
};
