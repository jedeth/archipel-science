/*
  LE MONDE DE L'ARDOISE (14 décembre 2026, pour six étapes neuves de seconde en maths)
  ===================================================================================
  Un monde sans moteur, comme la mole : le premier corps est un CURSEUR (un disque) qu'on traîne
  sur une glissière, en bas, et un compteur écrit les lignes en haut à droite. Chaque mode est
  un calcul qu'on fait pas à pas sur une ardoise, avec un dessin qui le rend visible. Six modes,
  chacun pour une notion de seconde qui n'avait pas d'étape (un talon) :

    vedette      (balance10) : une formule A = B × C (U = R × I, d = v × t, P = U × I, m = ρ × V)
                               et quatre crans pour isoler C : diviser les deux côtés par B,
                               simplifier, lire à l'envers. La balance reste droite : à chaque cran,
                               les deux côtés valent le même nombre.
    retourne     (balance11) : une inégalité a < b (2 < 5, −1 < 3, −4 < −2) multipliée par un
                               nombre k, de −3 à 3 par demis. Deux droites graduées : a et b en
                               haut, k × a et k × b en bas. Pour k négatif, les traits se croisent :
                               le sens se retourne ; pour k = 0, les deux images se confondent.
    chiffres     (geants10)  : un nombre (π, la vitesse de la lumière, l'épaisseur d'un cheveu,
                               1 ÷ 3) arrondi à 1 à 6 chiffres significatifs, et l'encadrement à
                               ce pas. Le cheveu n'a que trois chiffres mesurés : au-delà, le
                               compteur dit qu'on n'en sait pas plus.
    coefficients (sondage10) : trois notes (maths, français, anglais) et le coefficient des maths,
                               de 1 à 5. Les coefficients sont des jetons posés sur une règle
                               graduée de 0 à 20 ; la moyenne pondérée est le point d'équilibre.
    cas          (robot13)   : une propriété vraie pour tout entier n, prouvée cas par cas (n pair
                               ou impair ; le dernier chiffre de n, dix cas). Le curseur choisit n,
                               de 0 à 20 : le compteur dit dans quel cas il tombe et pourquoi la
                               propriété y est vraie.
    determinant  (tresor13)  : deux flèches u et v = (x ; 2), x de −4 à 8. Le parallélogramme
                               qu'elles tendent a pour aire |det(u, v)| ; il s'écrase quand le
                               déterminant s'annule : u et v sont colinéaires.
  Les fonctions de calcul sont pures, essayées par ardoise.test.js.
*/
import { ENCRE, ENCRE_DOUCE, nombre, auCran, texteAuHalo } from "./commun.js";
import { glissiere } from "./son.js";

const MODES = ["vedette", "retourne", "chiffres", "coefficients", "cas", "determinant"];
const REGLAGES = { vedette: ["formule"], retourne: ["inegalite"], chiffres: ["lecture"], coefficients: ["bulletin"], cas: ["propriete"], determinant: ["fleche"] };
const DEFAUTS = {
  vedette: { formule: 1 }, retourne: { inegalite: 1 }, chiffres: { lecture: 1 },
  coefficients: { bulletin: 1 }, cas: { propriete: 1 }, determinant: { fleche: 1 },
};
const BORNES = { formule: [1, 4], inegalite: [1, 3], lecture: [1, 4], bulletin: [1, 3], propriete: [1, 3], fleche: [1, 3] };
const VALEURS = {
  formule: [{ nom: "U = R × I", valeur: 1 }, { nom: "d = v × t", valeur: 2 }, { nom: "P = U × I", valeur: 3 }, { nom: "m = ρ × V", valeur: 4 }],
  inegalite: [{ nom: "2 < 5", valeur: 1 }, { nom: "−1 < 3", valeur: 2 }, { nom: "−4 < −2", valeur: 3 }],
  lecture: [{ nom: "π", valeur: 1 }, { nom: "la lumière", valeur: 2 }, { nom: "un cheveu", valeur: 3 }, { nom: "1 ÷ 3", valeur: 4 }],
  bulletin: [{ nom: "Léa", valeur: 1 }, { nom: "Hugo", valeur: 2 }, { nom: "Inès", valeur: 3 }],
  propriete: [{ nom: "n(n + 1) pair", valeur: 1 }, { nom: "le bout de n²", valeur: 2 }, { nom: "n² et 4", valeur: 3 }],
  fleche: [{ nom: "u (3 ; 1)", valeur: 1 }, { nom: "u (2 ; 2)", valeur: 2 }, { nom: "u (−2 ; 1)", valeur: 3 }],
};
const MESURABLES = {
  vedette: ["etape", "isolee"],
  retourne: ["facteur", "sens"],
  chiffres: ["chiffres", "arrondi"],
  coefficients: ["coefficient", "ponderee"],
  cas: ["entier", "cas"],
  determinant: ["abscisse", "det", "aire"],
};

// ---- Les calculs ----------------------------------------------------------------------

// Deux décimales au plus, sans les zéros de la fin : 1,5 ; 12,25 ; 4.
const court = (x) => nombre(x, 2).replace(/,?0+$/, "");

// VEDETTE. A = B × C, et les nombres de l'exemple (A = a, B = b, donc C = a ÷ b).
export const FORMULES = {
  1: { A: "U", B: "R", C: "I", a: 12, b: 4 },
  2: { A: "d", B: "v", C: "t", a: 150, b: 100 },
  3: { A: "P", B: "U", C: "I", a: 920, b: 230 },
  4: { A: "m", B: "ρ", C: "V", a: 27, b: 2.7 },
};
const formule = (k) => FORMULES[k] ?? FORMULES[1];
// Le cran k (0 à 3) : ce qu'on fait, les deux côtés écrits, et ce que chacun vaut.
export function pas(k, f) {
  const c = f.a / f.b;
  return [
    { note: "la formule", gauche: f.A, droite: f.B + " × " + f.C, valeurs: [f.a, f.b * c] },
    { note: "÷ " + f.B + " des deux côtés", gauche: f.A + " ÷ " + f.B, droite: f.B + " × " + f.C + " ÷ " + f.B, valeurs: [f.a / f.b, (f.b * c) / f.b] },
    { note: f.B + " ÷ " + f.B + " = 1", gauche: f.A + " ÷ " + f.B, droite: f.C, valeurs: [f.a / f.b, c] },
    { note: f.C + " est seul : isolé", gauche: f.C, droite: f.A + " ÷ " + f.B, valeurs: [c, f.a / f.b] },
  ][k];
}

// RETOURNE. Les deux nombres de l'inégalité a < b.
export const INEGALITES = { 1: [2, 5], 2: [-1, 3], 3: [-4, -2] };
const inegalite = (k) => INEGALITES[k] ?? INEGALITES[1];
// Le signe entre k × a et k × b : « < » gardé, « > » retourné, « = » si k = 0.
export const signe = (x, y) => (x < y ? "<" : x > y ? ">" : "=");

// CHIFFRES. Le nombre, et combien de ses chiffres on connaît vraiment (Infinity : tous).
export const LECTURES = {
  1: { nom: "π", x: Math.PI, connus: Infinity, unite: "" },
  2: { nom: "c", x: 299792458, connus: Infinity, unite: " m/s" },
  3: { nom: "d", x: 0.0000734, connus: 3, unite: " m" },
  4: { nom: "1 ÷ 3", x: 1 / 3, connus: Infinity, unite: "" },
};
const lecture = (k) => LECTURES[k] ?? LECTURES[1];
const EXPOSANTS = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const exposant = (p) => String(p).split("").map((c) => EXPOSANTS[c]).join("");
// Un nombre positif écrit avec n chiffres significatifs : en décimal s'il est entre 0,001 et
// 10 000, sinon en écriture scientifique (« 3,00 × 10⁸ », « 7,3 × 10⁻⁵ »).
export function ecrireAvec(x, n) {
  const p = Math.floor(Math.log10(x) + 1e-12);
  if (p >= -3 && p < 4) return nombre(x, Math.max(0, n - 1 - p));
  return nombre(x / 10 ** p, n - 1) + " × 10" + exposant(p);
}
// L'arrondi de x à n chiffres significatifs, et l'encadrement au même pas : lo ≤ x < hi.
export function arrondir(x, n) {
  const p = Math.floor(Math.log10(x) + 1e-12), pasDeLArrondi = 10 ** (p - n + 1);
  const q = x / pasDeLArrondi, arrondi = Math.round(q) * pasDeLArrondi, lo = Math.floor(q + 1e-9) * pasDeLArrondi;
  return { arrondi, lo, hi: lo + pasDeLArrondi };
}

// COEFFICIENTS. Trois notes : maths, français, anglais.
export const BULLETINS = { 1: { nom: "Léa", notes: [16, 10, 7] }, 2: { nom: "Hugo", notes: [6, 14, 13] }, 3: { nom: "Inès", notes: [12, 12, 12] } };
export const MATIERES = ["maths", "français", "anglais"];
const bulletin = (k) => BULLETINS[k] ?? BULLETINS[1];
// La moyenne des notes, les maths comptant c fois, les autres une fois.
export const ponderee = (notes, c) => (c * notes[0] + notes[1] + notes[2]) / (c + 2);

// CAS. Pour chaque propriété : son énoncé, et, pour un entier n, son cas et l'argument.
export const PROPRIETES = {
  1: {
    enonce: "n × (n + 1) est pair",
    cas: (n) => (n % 2 === 0 ? 1 : 2),
    noms: ["n pair", "n impair"],
    raisons: [["n est pair,", "donc le produit aussi"], ["n + 1 est pair,", "donc le produit aussi"]],
    calcul: (n) => n + " × " + (n + 1) + " = " + n * (n + 1) + ", pair",
  },
  2: {
    enonce: "n² finit par 0, 1, 4, 5, 6 ou 9",
    cas: (n) => (n % 10) + 1,
    noms: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => "finit par " + d),
    raisons: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => [d + " × " + d + " = " + d * d]),
    calcul: (n) => n + "² = " + n * n + " finit par " + ((n * n) % 10),
  },
  3: {
    enonce: "n² divisé par 4 laisse 0 ou 1",
    cas: (n) => (n % 2 === 0 ? 1 : 2),
    noms: ["n pair", "n impair"],
    raisons: [["n = 2k", "n² = 4k² = 4 × k²", "reste 0"], ["n = 2k + 1", "n² = 4k² + 4k + 1", "= 4(k² + k) + 1 : reste 1"]],
    calcul: (n) => n * n + " = 4 × " + Math.floor((n * n) / 4) + " + " + ((n * n) % 4),
  },
};
const propriete = (k) => PROPRIETES[k] ?? PROPRIETES[1];

// DÉTERMINANT. La flèche u ; la flèche v vaut (x ; 2).
export const FLECHES = { 1: [3, 1], 2: [2, 2], 3: [-2, 1] };
const fleche = (k) => FLECHES[k] ?? FLECHES[1];
export const determinant = ([a, b], [c, d]) => a * d - b * c;
// Un nombre entre parenthèses s'il est négatif : « 1 × (−4) ».
const facteur = (x) => (x < 0 ? "(" + nombre(x) + ")" : nombre(x));

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
const CRANS = { vedette: 3, retourne: 12, chiffres: 5, coefficients: 4, cas: 20, determinant: 12 };
function ajuster(r, mode, s) { return auCran(s, CRANS[mode]); }

function mesures(r, mode, s) {
  const t = Math.min(1, Math.max(0, s)), k = Math.round(t * CRANS[mode]);
  if (mode === "vedette") {
    const f = formule(r.formule), p = pas(k, f);
    return { etape: k, isolee: k === 3 ? 1 : 0, cote: p, jauge: null,
      lignes: [p.note, p.gauche + " = " + p.droite, "avec " + f.A + " = " + court(f.a) + ", " + f.B + " = " + court(f.b) + " : " + court(p.valeurs[0]) + " = " + court(p.valeurs[1])] };
  }
  if (mode === "retourne") {
    const [a, b] = inegalite(r.inegalite), x = -3 + k / 2, ka = x * a, kb = x * b, sg = signe(ka, kb);
    const sens = sg === "<" ? 1 : sg === ">" ? -1 : 0;
    return { facteur: x, sens, a, b, ka, kb, jauge: null,
      lignes: [nombre(a) + " < " + nombre(b) + ", fois " + court(x) + " :", court(ka) + " " + sg + " " + court(kb),
        sens === 1 ? "le sens est gardé" : sens === -1 ? "le sens se retourne" : "plus d'inégalité : 0 = 0"] };
  }
  if (mode === "chiffres") {
    const L = lecture(r.lecture), n = k + 1, { arrondi, lo, hi } = arrondir(L.x, n);
    if (n > L.connus) {
      return { chiffres: n, arrondi: arrondir(L.x, L.connus).arrondi, jauge: null,
        lignes: [L.nom + " = " + ecrireAvec(L.x, L.connus) + L.unite, "à " + n + " chiffres : on n'en sait rien", "seuls " + L.connus + " chiffres sont mesurés"] };
    }
    return { chiffres: n, arrondi, lo, hi, jauge: null,
      lignes: [L.nom + " ≈ " + ecrireAvec(arrondi, n) + L.unite + " (" + n + " chiffre" + (n > 1 ? "s" : "") + ")",
        ecrireAvec(lo, n) + " ≤ " + L.nom + " < " + ecrireAvec(hi, n)] };
  }
  if (mode === "coefficients") {
    const B = bulletin(r.bulletin), c = k + 1, moyenne = ponderee(B.notes, c), simple = ponderee(B.notes, 1);
    return { coefficient: c, ponderee: moyenne, simple, jauge: null,
      lignes: ["notes : " + B.notes.join(", "), "coefficient des maths : " + c, "moyenne pondérée : " + court(moyenne), "sans coefficient : " + court(simple)] };
  }
  if (mode === "cas") {
    const P = propriete(r.propriete), n = k, c = P.cas(n);
    return { entier: n, cas: c, jauge: null,
      lignes: ["n = " + n + ", cas « " + P.noms[c - 1] + " »", P.calcul(n)] };
  }
  const u = fleche(r.fleche), x = k - 4, v = [x, 2], det = determinant(u, v);
  return { abscisse: x, det, aire: Math.abs(det), u, v, jauge: null,
    lignes: ["u (" + nombre(u[0]) + " ; " + nombre(u[1]) + "), v (" + nombre(x) + " ; 2)",
      "det = " + facteur(u[0]) + " × 2 − " + facteur(u[1]) + " × " + facteur(x) + " = " + nombre(det),
      det === 0 ? "aire nulle : colinéaires" : "aire : " + nombre(Math.abs(det)) + " carreau" + (Math.abs(det) > 1 ? "x" : "")] };
}

// ---- Le dessin ------------------------------------------------------------------------

function trait(ctx, points, couleur = ENCRE, epaisseur = 1.5, pointilles = null) {
  ctx.save(); ctx.strokeStyle = couleur; ctx.lineWidth = epaisseur; if (pointilles) ctx.setLineDash(pointilles);
  ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
}
function rectangle(ctx, x, y, l, h, remplissage, couleur = ENCRE, epaisseur = 1.5) {
  ctx.save();
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fillRect(x, y, l, h); }
  if (couleur) { ctx.strokeStyle = couleur; ctx.lineWidth = epaisseur; ctx.strokeRect(x, y, l, h); }
  ctx.restore();
}
function rond(ctx, x, y, r, remplissage, couleur = ENCRE, epaisseur = 1.5) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fill(); }
  if (couleur) { ctx.strokeStyle = couleur; ctx.lineWidth = epaisseur; ctx.stroke(); }
  ctx.restore();
}
function polygone(ctx, points, remplissage, couleur = ENCRE, epaisseur = 1.5) {
  ctx.save(); ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fill(); }
  if (couleur) { ctx.strokeStyle = couleur; ctx.lineWidth = epaisseur; ctx.stroke(); }
  ctx.restore();
}
// Une flèche de (x1, y1) à (x2, y2), sa pointe dessinée.
function tracerFleche(ctx, x1, y1, x2, y2, couleur, epaisseur = 2.5) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 1) { rond(ctx, x1, y1, 3, couleur, null); return; }
  const bx = x2 - 9 * Math.cos(a), by = y2 - 9 * Math.sin(a), px = -Math.sin(a) * 5, py = Math.cos(a) * 5;
  trait(ctx, [[x1, y1], [bx, by]], couleur, epaisseur);
  polygone(ctx, [[x2, y2], [bx + px, by + py], [bx - px, by - py]], couleur, null);
}
const PAPIER = "#f4f1ea";

// La balance de la vedette : le fléau reste droit, chaque plateau porte un côté de l'égalité.
function dessinerLaVedette(ctx, g, m, o) {
  const p = m.cote;
  polygone(ctx, [[160, 128], [146, 214], [174, 214]], "#d9d5cb", ENCRE, 1.5);
  rectangle(ctx, 110, 214, 100, 8, "#d9d5cb", ENCRE, 1.2);
  trait(ctx, [[50, 128], [270, 128]], ENCRE, 4);
  rond(ctx, 160, 128, 5, ENCRE, null);
  for (const [x, texte, valeur] of [[80, p.gauche, p.valeurs[0]], [240, p.droite, p.valeurs[1]]]) {
    trait(ctx, [[x - 34, 180], [x, 128], [x + 34, 180]], ENCRE_DOUCE, 1.2);
    trait(ctx, [[x - 44, 184], [x + 44, 184]], ENCRE, 3);
    rectangle(ctx, x - 44, 150, 88, 30, "#ffffff", o.accent, 2);
    texteAuHalo(ctx, texte, x, 170, { taille: 13, gras: true });
    texteAuHalo(ctx, "vaut " + court(valeur), x, 202, { taille: 11, teinte: ENCRE_DOUCE });
  }
  texteAuHalo(ctx, "étape " + (m.etape + 1) + " sur 4", 20, 96, { taille: 11, alignement: "left", teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "formule"], [1, "isolée"]]);
}

// Les deux droites graduées : a et b en haut, k × a et k × b en bas, de −15 à 15.
const enX = (v) => 160 + 9 * v;
function droiteGraduee(ctx, y) {
  trait(ctx, [[20, y], [300, y]], ENCRE, 1.5);
  for (let v = -15; v <= 15; v += 5) {
    trait(ctx, [[enX(v), y - 4], [enX(v), y + 4]], ENCRE, 1.2);
    texteAuHalo(ctx, nombre(v), enX(v), y + 17, { taille: 10, teinte: ENCRE_DOUCE });
  }
}
function dessinerLeRetournement(ctx, g, m, o) {
  droiteGraduee(ctx, 110); droiteGraduee(ctx, 196);
  trait(ctx, [[enX(m.a), 110], [enX(m.ka), 196]], ENCRE_DOUCE, 1.2, [4, 3]);
  trait(ctx, [[enX(m.b), 110], [enX(m.kb), 196]], o.accent, 1.2, [4, 3]);
  rond(ctx, enX(m.a), 110, 6, "#ffffff"); rond(ctx, enX(m.b), 110, 6, o.accent);
  rond(ctx, enX(m.ka), 196, 6, "#ffffff"); rond(ctx, enX(m.kb), 196, 6, o.accent);
  texteAuHalo(ctx, "a", enX(m.a), 96, { taille: 11, gras: true }); texteAuHalo(ctx, "b", enX(m.b), 96, { taille: 11, gras: true, teinte: o.accent });
  texteAuHalo(ctx, "× " + court(m.facteur), 20, 158, { taille: 12, gras: true, alignement: "left" });
  glissiere(ctx, g, o.s, o.accent, [[0, "−3"], [0.5, "0"], [1, "3"]]);
}

// Les chiffres : la mantisse en cases, les n premières en couleur, puis l'encadrement.
function dessinerLesChiffres(ctx, g, m, o) {
  const L = lecture(o.r.lecture), p = Math.floor(Math.log10(L.x) + 1e-12);
  const chiffres = (L.x / 10 ** p).toPrecision(12).replace(".", "").slice(0, 8).split("");
  const visibles = Math.min(8, L.connus === Infinity ? 8 : L.connus);
  chiffres.forEach((c, i) => {
    const x = 34 + i * 30 + (i > 0 ? 8 : 0), dedans = i < m.chiffres && i < visibles;
    rectangle(ctx, x, 96, 26, 34, i >= visibles ? "#ece8df" : dedans ? o.accent : "#ffffff", ENCRE_DOUCE, 1.2);
    texteAuHalo(ctx, i >= visibles ? "?" : c, x + 13, 120, { taille: 16, gras: true, teinte: dedans ? "#ffffff" : ENCRE_DOUCE, halo: dedans ? o.accent : "#ffffff" });
  });
  texteAuHalo(ctx, ",", 63, 128, { taille: 16, gras: true });
  texteAuHalo(ctx, p === 0 ? "" : "× 10" + exposant(p), 300, 152, { taille: 12, alignement: "right", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "les chiffres qui comptent", 34, 88, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  // L'encadrement : un segment de lo à hi, la vraie valeur dedans.
  if (m.lo !== undefined) {
    const u = (L.x - m.lo) / (m.hi - m.lo);
    trait(ctx, [[60, 196], [260, 196]], o.accent, 4);
    for (const x of [60, 260]) trait(ctx, [[x, 188], [x, 204]], ENCRE, 1.5);
    rond(ctx, 60 + 200 * u, 196, 5, ENCRE, null);
    texteAuHalo(ctx, ecrireAvec(m.lo, m.chiffres), 60, 222, { taille: 10, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, ecrireAvec(m.hi, m.chiffres), 260, 222, { taille: 10, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, L.nom, 60 + 200 * u, 182, { taille: 11, gras: true });
  }
  glissiere(ctx, g, o.s, o.accent, [[0, "1"], [1, "6 chiffres"]]);
}

// La règle des notes, de 0 à 20 : des jetons aux notes, le point d'équilibre à la moyenne.
const surLaRegle = (note) => 30 + 13 * note;
function dessinerLesCoefficients(ctx, g, m, o) {
  const B = bulletin(o.r.bulletin), y = 186;
  // Les jetons d'une même note s'empilent (Inès a trois fois 12).
  const piles = {};
  B.notes.forEach((note, i) => {
    const combien = i === 0 ? m.coefficient : 1;
    for (let j = 0; j < combien; j++) {
      const h = piles[note] ?? 0; piles[note] = h + 1;
      rectangle(ctx, surLaRegle(note) - 7, y - 14 - 13 * h, 14, 12, i === 0 ? o.accent : "#ffffff", ENCRE, 1.2);
    }
  });
  rectangle(ctx, 24, y, 272, 6, "#d9d5cb", ENCRE, 1.2);
  for (let v = 0; v <= 20; v += 5) texteAuHalo(ctx, nombre(v), surLaRegle(v), y + 40, { taille: 10, teinte: ENCRE_DOUCE });
  polygone(ctx, [[surLaRegle(m.ponderee), y + 7], [surLaRegle(m.ponderee) - 9, y + 26], [surLaRegle(m.ponderee) + 9, y + 26]], o.accent, ENCRE, 1.2);
  trait(ctx, [[surLaRegle(m.simple), y + 8], [surLaRegle(m.simple), y + 30]], ENCRE_DOUCE, 1.5, [3, 3]);
  texteAuHalo(ctx, "en couleur : les coefficients des maths", 20, 84, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "1"], [1, "5"]]);
}

// Les cas : une case par cas, celle de n entourée ; dessous, les entiers de 0 à 20.
function dessinerLesCas(ctx, g, m, o) {
  const P = propriete(o.r.propriete), nb = P.noms.length;
  texteAuHalo(ctx, P.enonce, 20, 84, { taille: 11, gras: true, alignement: "left" });
  if (nb === 2) {
    [0, 1].forEach((i) => {
      const x = 20 + 145 * i, ici = m.cas === i + 1;
      rectangle(ctx, x, 94, 135, 82, ici ? "#ffffff" : PAPIER, ici ? o.accent : ENCRE_DOUCE, ici ? 3 : 1);
      texteAuHalo(ctx, "cas " + (i + 1) + " : " + P.noms[i], x + 67, 113, { taille: 11, gras: true });
      P.raisons[i].forEach((ligne, j) => texteAuHalo(ctx, ligne, x + 67, 133 + 15 * j, { taille: 9, teinte: ENCRE_DOUCE }));
    });
  } else {
    P.noms.forEach((_, i) => {
      const x = 20 + 56 * (i % 5), y = 94 + 38 * Math.floor(i / 5), ici = m.cas === i + 1;
      rectangle(ctx, x, y, 52, 34, ici ? "#ffffff" : PAPIER, ici ? o.accent : ENCRE_DOUCE, ici ? 3 : 1);
      texteAuHalo(ctx, "… " + i, x + 26, y + 14, { taille: 10, gras: true });
      texteAuHalo(ctx, "→ … " + ((i * i) % 10), x + 26, y + 28, { taille: 10, teinte: ENCRE_DOUCE });
    });
  }
  for (let n = 0; n <= 20; n++) {
    const x = 34 + 12 * n, c = P.cas(n), ici = n === m.entier;
    rectangle(ctx, x - 6, 196, 12, 18, ici ? o.accent : c % 2 ? "#ffffff" : "#e6e1d6", ENCRE_DOUCE, 0.8);
    texteAuHalo(ctx, String(n), x, 209, { taille: 8, teinte: ici ? "#ffffff" : ENCRE, halo: ici ? o.accent : "#ffffff" });
  }
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.5, "10"], [1, "20"]]);
}

// Le déterminant : un quadrillage de 16 points, l'origine en (120 ; 208).
const enGrille = ([x, y]) => [120 + 16 * x, 208 - 16 * y];
function dessinerLeDeterminant(ctx, g, m, o) {
  for (let x = 24; x <= 296; x += 16) trait(ctx, [[x, 96], [x, 224]], "#e6e1d6", 1);
  for (let y = 96; y <= 224; y += 16) trait(ctx, [[24, y], [296, y]], "#e6e1d6", 1);
  const O = enGrille([0, 0]), U = enGrille(m.u), V = enGrille(m.v), W = enGrille([m.u[0] + m.v[0], m.u[1] + m.v[1]]);
  ctx.save(); ctx.globalAlpha = 0.25; polygone(ctx, [O, U, W, V], o.accent, null); ctx.restore();
  polygone(ctx, [O, U, W, V], null, o.accent, 1.2);
  tracerFleche(ctx, O[0], O[1], U[0], U[1], ENCRE);
  tracerFleche(ctx, O[0], O[1], V[0], V[1], o.accent);
  rond(ctx, O[0], O[1], 3, ENCRE, null);
  texteAuHalo(ctx, "u", (O[0] + U[0]) / 2 - 8, (O[1] + U[1]) / 2 + 14, { taille: 12, gras: true });
  texteAuHalo(ctx, "v", (O[0] + V[0]) / 2 - 10, (O[1] + V[1]) / 2 - 4, { taille: 12, gras: true, teinte: o.accent });
  glissiere(ctx, g, o.s, o.accent, [[0, "x = −4"], [1, "x = 8"]]);
}

function dessiner(ctx, g, m, o) {
  ({ vedette: dessinerLaVedette, retourne: dessinerLeRetournement, chiffres: dessinerLesChiffres, coefficients: dessinerLesCoefficients, cas: dessinerLesCas, determinant: dessinerLeDeterminant })[o.mode](ctx, g, m, o);
  if (o.nom) texteAuHalo(ctx, o.nom, 40, 240, { taille: 11, alignement: "left" });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const ARDOISE = {
  monde: "ardoise", nom: "le monde de l'ardoise",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, dessiner,
};
