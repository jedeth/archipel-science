/*
  LES JEUX DE MATHS (terminale, maths expertes) : la toile d'araignée, la marche aléatoire, Monte-Carlo,
  Brouncker, les racines dans C, la matrice qui transforme. Le moule d'un jeu est dit dans outils.js.
*/
import { borne } from "./outils.js";

const INDICES = "₀₁₂₃₄₅₆₇₈₉";

// ---- La toile d'araignée : u(n+1) = a u (1 − u), un pas à la fois ------------------------------------
export const suivant = (a, u) => a * u * (1 - u);
const FIN_DE_LA_TOILE = { 2.8: "La toile s'enroule autour de 0,643 : la suite converge.", 3.2: "Elle finit par aller et venir entre 0,513 et 0,799.", 3.9: "Aucun rythme, aucune limite : c'est le chaos." };
const toile = {
  titre: "Une toile d'araignée à tracer pas à pas.",
  choix: ["2.8", "3.2", "3.9", "pas", "zero"],
  depart: () => ({ a: 2.8, suite: [0.1] }),
  faire(etat, q) {
    if (q === "pas") return etat.suite.length <= 80 ? { ...etat, suite: [...etat.suite, suivant(etat.a, etat.suite[etat.suite.length - 1])] } : etat;
    if (q === "zero") return { ...etat, suite: [0.1] };
    return q in FIN_DE_LA_TOILE ? { a: Number(q), suite: [0.1] } : etat;
  },
  voir({ a, suite }) {
    const X = (v) => (26 + v * 128).toFixed(1), Y = (v) => (142 - v * 128).toFixed(1), u = suite[suite.length - 1], n = suite.length - 1;
    return {
      phrase: n === 0 ? "On part de 0,1. Appuie sur « un pas de plus »." : "u" + [...String(n)].map((d) => INDICES[d]).join("") + " = " + u.toFixed(3).replace(".", ",") + "." + (n >= 12 ? " " + FIN_DE_LA_TOILE[a] : ""),
      presses: { 2.8: a === 2.8, 3.2: a === 3.2, 3.9: a === 3.9 },
      poses: [
        ["[data-courbe]", { attr: { d: "M" + Array.from({ length: 41 }, (_, k) => X(k / 40) + " " + Y(suivant(a, k / 40))).join("L") } }],
        ["[data-toile]", { attr: { d: "M" + X(suite[0]) + " " + Y(0) + suite.slice(1).map((v) => "V" + Y(v) + "H" + X(v)).join("") } }],
        ["[data-point]", { attr: { cx: X(u), cy: n ? Y(u) : Y(0) } }],
      ],
    };
  },
};

// ---- La marche aléatoire : pile, on monte ; face, on descend ------------------------------------------
export const PAS_D_UNE_MARCHE = 100;
const cheminDeLaMarche = (m) => "M" + m.map((v, n) => (30 + n * 2.7).toFixed(1) + " " + (80 - borne(v, -27, 27) * 2.5).toFixed(1)).join("L");
const marche = {
  titre: "Une marche aléatoire à lancer.",
  choix: ["pas", "cent", "zero"],
  depart: () => ({ pas: [0], finies: [] }),
  faire(etat, q, hasard = Math.random) {
    if (q === "zero") return this.depart();
    if (q !== "pas" && q !== "cent") return etat;
    let pas = [...etat.pas];
    const avancer = () => pas.push(pas[pas.length - 1] + (hasard() < 0.5 ? 1 : -1));
    if (q === "pas") avancer(); else while (pas.length <= PAS_D_UNE_MARCHE) avancer();
    // Une marche finie est rangée, et la suivante repart de zéro.
    return pas.length > PAS_D_UNE_MARCHE ? { pas: [0], finies: [...etat.finies, pas] } : { pas, finies: etat.finies };
  },
  voir({ pas, finies }) {
    const vive = pas.length > 1 ? pas : finies[finies.length - 1] ?? pas, avant = finies.filter((m) => m !== vive).slice(-12), n = vive.length - 1, ou = vive[n];
    const pres = finies.filter((m) => Math.abs(m[PAS_D_UNE_MARCHE]) <= 10).length, d = Math.abs(ou);
    return {
      phrase: !n ? "Pile, on monte ; face, on descend. Lance la pièce." : (n === 1 ? "1 pas" : n + " pas") + (d ? " : à " + d + " du départ." : " : retour au départ.") + (finies.length > 1 ? " Sur " + finies.length + " marches de 100 pas, " + pres + (pres > 1 ? " finissent" : " finit") + " à 10 ou moins du départ." : ""),
      presses: {},
      poses: [
        ["[data-avant]", { attr: { d: avant.map(cheminDeLaMarche).join("") || "M30 80" } }],
        ["[data-marche]", { attr: { d: cheminDeLaMarche(vive) } }],
        ["[data-point]", { attr: { cx: (30 + n * 2.7).toFixed(1), cy: (80 - borne(ou, -27, 27) * 2.5).toFixed(1) } }],
      ],
    };
  },
};

// ---- Monte-Carlo : des points au hasard dans un carré, on compte ceux du quart de disque --------------
export const POINTS_AU_PLUS = 10000;
const mille = (v) => String(v).replace(/(\d)(\d{3})$/, "$1\u00a0$2");
const points = {
  titre: "Des points à lancer au hasard pour approcher pi.",
  choix: ["1", "100", "1000", "zero"],
  depart: () => ({ n: 0, dans: 0, dD: "", dH: "" }),
  faire(etat, q, hasard = Math.random) {
    if (q === "zero") return this.depart();
    if (!["1", "100", "1000"].includes(q)) return etat;
    let { n, dans, dD, dH } = etat;
    for (let k = Number(q); k > 0 && n < POINTS_AU_PLUS; k--) {
      const x = hasard(), y = hasard(), t = "M" + (24 + x * 130).toFixed(1) + " " + (146 - y * 130).toFixed(1) + "h.01";
      n++;
      if (x * x + y * y <= 1) { dans++; dD += t; } else dH += t;
    }
    return { n, dans, dD, dH };
  },
  voir({ n, dans, dD, dH }) {
    return {
      phrase: !n ? "Lance des points au hasard dans le carré." : n < 100 ? "Avec si peu de points, le résultat saute beaucoup." : n >= POINTS_AU_PLUS ? "10 000 points : l'erreur est de l'ordre de 0,02. On s'arrête là." : "Erreur habituelle avec " + mille(n) + " points : environ " + (1.64 / Math.sqrt(n)).toFixed(2).replace(".", ",") + ".",
      presses: {},
      poses: [
        ["[data-dans]", { attr: { d: dD || "M0 0" } }],
        ["[data-hors]", { attr: { d: dH || "M0 0" } }],
        ["[data-n]", { texte: mille(n) + (n > 1 ? " points" : " point") }],
        ["[data-k]", { texte: mille(dans) + " dedans" }],
        ["[data-pi]", { texte: n ? "4 × " + (dans / n).toFixed(4).replace(".", ",") : "4 × …" }],
        ["[data-res]", { texte: n ? "= " + (4 * dans / n).toFixed(3).replace(".", ",") : "= ?" }],
      ],
    };
  },
};

// ---- Brouncker : on remplit l'aire sous 1/x avec des rectangles de plus en plus fins ------------------
export const ETAPES_DE_BROUNCKER = 7;
/** Les rectangles posés jusqu'à l'étape e : [{ a, b, bas, haut, etape }], et leur aire en tout. */
export function rectanglesDeBrouncker(e) {
  const rectangles = [];
  let somme = 0;
  for (let k = 0; k <= e; k++) for (let i = 0, m = 2 ** k; i < m; i++) {
    if (k && i % 2) continue;
    const a = 1 + i / m, b = 1 + (i + 1) / m, haut = 1 / b, bas = k ? 1 / (1 + (i + 2) / m) : 0;
    somme += (b - a) * (haut - bas);
    rectangles.push({ a, b, bas, haut, etape: k });
  }
  return { rectangles, somme };
}
const rectangles = {
  titre: "Des rectangles à ajouter sous la courbe de 1/x.",
  choix: ["plus", "zero"],
  depart: () => ({ e: 0 }),
  faire: (etat, q) => (q === "zero" ? { e: 0 } : q === "plus" ? { e: Math.min(ETAPES_DE_BROUNCKER, etat.e + 1) } : etat),
  voir({ e }) {
    const X = (x) => 34 + (x - 1) * 150, Y = (y) => 146 - y * 120, { rectangles: tous, somme } = rectanglesDeBrouncker(e);
    const dessin = (r) => `<path d="M${X(r.a).toFixed(1)} ${Y(r.bas).toFixed(1)}V${Y(r.haut).toFixed(1)}H${X(r.b).toFixed(1)}V${Y(r.bas).toFixed(1)}Z" style="fill:${r.etape === e ? "#f2b705" : "#f8dd86"};stroke:#141210;stroke-width:${r.etape > 3 ? 0.6 : 1.6}"/>`;
    const neuf = ["1/2", "1/12", "1/30 + 1/56"][e];
    return {
      phrase: (e ? "Étape " + e : "Départ") + (neuf ? " : on pose " + neuf + "." : " : on pose " + 2 ** (e - 1) + " petits rectangles.") + " Il manque " + (Math.LN2 - somme).toFixed(4).replace(".", ",") + (e >= ETAPES_DE_BROUNCKER ? ". C'est assez fin pour l'écran." : "."),
      presses: {},
      poses: [
        ["[data-rect]", { html: tous.filter((r) => r.etape !== e).map(dessin).join("") + tous.filter((r) => r.etape === e).map(dessin).join("") }],
        ["[data-somme]", { texte: somme.toFixed(4).replace(".", ",") }],
      ],
    };
  },
};

// ---- z² − 2z + c = 0 : les deux racines se rejoignent, puis quittent la droite réelle -----------------
/** Les deux racines de z² − 2z + k = 0 : [[partie réelle, partie imaginaire], …]. */
export function racinesDe(k) {
  const s = Math.sqrt(Math.abs(1 - k));
  return k <= 1 ? [[1 - s, 0], [1 + s, 0]] : [[1, s], [1, -s]];
}
const racines = {
  titre: "Les racines d'une équation du second degré, à déplacer.",
  choix: ["-1", "1"],
  depart: () => ({ k: 5 }),
  faire: (etat, q) => (q === "1" || q === "-1" ? { k: borne(etat.k + Number(q), -3, 6) } : etat),
  voir({ k }) {
    const nombre = (v) => String(Math.round(v * 100) / 100).replace(".", ",").replace("-", "−"), X = (v) => 74 + v * 27, Y = (v) => 80 - v * 27;
    const s = Math.sqrt(Math.abs(1 - k)), reel = k <= 1, P = racinesDe(k);
    return {
      phrase: k < 1 ? "Δ positif : deux racines réelles, sur l'axe." : k === 1 ? "Δ nul : les deux racines se rejoignent en 1." : "Δ négatif : elles quittent l'axe, l'une vers le haut, l'autre vers le bas. Leur somme reste 2.",
      presses: {},
      poses: [
        ...P.map(([x, y], i) => ['[data-racine="' + i + '"]', { attr: { cx: X(x).toFixed(1), cy: Y(y).toFixed(1) } }]),
        ["[data-tirets]", { attr: { d: reel ? "M0 0" : "M" + X(0) + " " + Y(s).toFixed(1) + "H" + X(1) + "V" + Y(-s).toFixed(1) + "H" + X(0) } }],
        ["[data-eq]", { texte: "z² − 2z" + (k < 0 ? " − " + -k : k ? " + " + k : "") + " = 0" }],
        ["[data-delta]", { texte: "Δ = " + nombre(4 - 4 * k) }],
        ["[data-sol]", { texte: k === 1 ? "z = 1, double" : reel ? nombre(1 - s) + " et " + nombre(1 + s) : "1 ± " + (s === 1 ? "" : nombre(s) + " ") + "i" }],
      ],
    };
  },
};

// ---- Une matrice qui transforme une figure : les gestes se multiplient à gauche -----------------------
const LETTRE_F = [[0.5, 0], [0.5, 3], [2, 3], [2, 2.4], [1.1, 2.4], [1.1, 1.8], [1.7, 1.8], [1.7, 1.2], [1.1, 1.2], [1.1, 0]];
export const GESTES = { tour: [0, -1, 1, 0], miroir: [1, 0, 0, -1], pencher: [1, 0.5, 0, 1] };
const DIT_DU_GESTE = { tour: "Un quart de tour vers la gauche.", miroir: "Un miroir, posé sur l'axe horizontal.", pencher: "On penche la figure, sans changer son aire." };
const IDENTITE = "La matrice identité : rien ne bouge.";
/** Le produit G × M de deux matrices 2 × 2, écrites [a, b, c, d] ligne après ligne. */
export const produit = ([a, b, d, e], [m, n, o, p]) => [a * m + b * o, a * n + b * p, d * m + e * o, d * n + e * p].map((v) => v + 0);
const matrice = {
  titre: "Une lettre F à transformer par des matrices.",
  choix: ["tour", "miroir", "pencher", "zero"],
  depart: () => ({ M: [1, 0, 0, 1], dit: IDENTITE }),
  faire(etat, q) {
    if (q === "zero") return this.depart();
    if (!(q in GESTES)) return etat;
    const N = produit(GESTES[q], etat.M);
    if (LETTRE_F.some(([x, y]) => Math.max(Math.abs(N[0] * x + N[1] * y), Math.abs(N[2] * x + N[3] * y)) > 5)) return { ...etat, dit: "La figure sortirait du cadre. Essaie un autre geste, ou efface.", refus: true };
    return { M: N, dit: DIT_DU_GESTE[q] };
  },
  voir({ M, dit, refus }) {
    const nombre = (v) => String(v).replace(".", ",").replace("-", "−"), d = M[0] * M[3] - M[1] * M[2];
    return {
      phrase: dit + (!refus && d < 0 ? " Déterminant négatif : la lettre est à l'envers, comme dans un miroir." : ""),
      presses: {},
      poses: [
        ["[data-figure]", { attr: { d: "M" + LETTRE_F.map(([x, y]) => (88 + 15 * (M[0] * x + M[1] * y)).toFixed(1) + " " + (82 - 15 * (M[2] * x + M[3] * y)).toFixed(1)).join("L") + "Z" } }],
        ["[data-m]", (el) => ({ texte: nombre(M[Number(el.m)]) })],
        ["[data-i]", { attr: { d: "M88 82L" + (88 + 15 * M[0]) + " " + (82 - 15 * M[2]) } }],
        ["[data-j]", { attr: { d: "M88 82L" + (88 + 15 * M[1]) + " " + (82 - 15 * M[3]) } }],
        ["[data-det]", { texte: "déterminant : " + nombre(d) }],
      ],
    };
  },
};

export const JEUX = { toile, marche, points, rectangles, racines, matrice };
