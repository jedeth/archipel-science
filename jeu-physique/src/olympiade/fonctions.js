/*
  LES GABARITS DE FONCTIONS (SECONDE)
  ===================================
  Douze gabarits, un par geste du chapitre « Les fonctions » du parcours de seconde en maths
  (« La boîte noire ») : calculer une image, trouver un antécédent, lire une image et des
  antécédents sur la courbe, le sens de variation d'une parabole, son sommet, la parité, le signe
  d'une affine, le tableau de signes d'un produit, reconnaître une fonction de référence, compter
  les solutions de f(x) = k, faire parler un modèle. Étape 3 du plan de l'Olympiade de seconde
  (13 décembre 2026).

  Même moule que vecteurs.js. La figure d'un item porte des COURBES : { f, nom, couleur }, où f
  est une fonction JavaScript (le petit repère la dessine sans Giac) ; l'énoncé écrit la formule en
  LaTeX ; Giac corrige les réponses tapées. Les coefficients sont petits : les réponses sont des
  entiers ou des fractions, exactes.
*/
import { couple, nombre, fraction } from "./gabarits.js";

// Une formule ax² + bx + c en LaTeX, sans « 1x », sans « + −3 ».
export function latexDuTrinome(a, b, c) {
  const terme = (coef, puissance, premier) => {
    if (coef === 0) return "";
    const signe = coef < 0 ? "-" : premier ? "" : "+";
    const k = Math.abs(coef);
    const x = puissance === 2 ? "x^2" : puissance === 1 ? "x" : "";
    const nombre = puissance === 0 || k !== 1 ? String(k) : "";
    return signe + nombre + x;
  };
  const t = [terme(a, 2, true)];
  t.push(terme(b, 1, t.join("") === ""));
  t.push(terme(c, 0, t.join("") === ""));
  return t.join("") || "0";
}
// Un intervalle en LaTeX : [a ; +∞[ s'écrit avec les crochets français.
const I = (gauche, a, b, droite) => `${gauche}${a}\\ ;\\ ${b}${droite}`;
const INF = "+\\infty", MINF = "-\\infty";
const choix = (texte, latex, erreur = null) => ({ sorte: "choix", texte, latex, erreur });
const figure = (courbes, droites = [], points = []) => ({ points, vecteurs: [], courbes, droites });
const BLEU = "#1d5fbf", ROUGE = "#c8471f";

export const GABARITS_FONCTIONS = [
  {
    id: "fct-image", nom: "Calculer une image", notion: "image-antecedent", modes: ["qcm", "saisie"],
    tirer(h) { return { a: h.entierSauf(-2, 2, 0), b: h.entier(-5, 5), c: h.entier(-5, 5), x0: h.entierSauf(-3, 3, 0) }; },
    construire({ a, b, c, x0 }) {
      const f = (x) => a * x * x + b * x + c;
      return {
        enonce: `$f(x) = ${latexDuTrinome(a, b, c)}$. Calcule $f(${x0})$.`,
        figure: figure([{ f, nom: "f", couleur: BLEU }]),
        attendu: nombre(f(x0)),
        erreurs: [
          { code: "CARRE-DU-SIGNE", valeur: nombre(-a * x0 * x0 + b * x0 + c), message: `(${x0})² = ${x0 * x0} : le carré d'un nombre est toujours positif.` },
          { code: "PRIORITE", valeur: nombre((a * x0) * (a * x0) + b * x0 + c), message: `${a}x² veut dire ${a} × x² : on élève x au carré d'abord, on multiplie par ${a} ensuite.` },
        ],
      };
    },
  },
  {
    id: "fct-antecedent", nom: "Trouver un antécédent", notion: "image-antecedent", modes: ["qcm", "saisie"],
    tirer(h) { return { a: h.entierSauf(-4, 4, 0), b: h.entier(-5, 5), k: h.entier(-6, 6) }; },
    construire({ a, b, k }) {
      const f = (x) => a * x + b;
      return {
        enonce: `$f(x) = ${latexDuTrinome(0, a, b)}$. Quel nombre a pour image $${k}$ ? Autrement dit, résous $f(x) = ${k}$.`,
        figure: figure([{ f, nom: "f", couleur: BLEU }], [{ y: k }]),
        attendu: nombre(fraction(k - b, a)),
        erreurs: [
          { code: "SIGNE", valeur: nombre(fraction(k + b, a)), message: `Pour isoler x, on retire ${b} des deux côtés : ${a}x = ${k} − (${b}).` },
          { code: "IMAGE", valeur: nombre(f(k)), message: `Tu as calculé f(${k}) : c'est l'image de ${k}. On cherche l'antécédent : le nombre x tel que f(x) = ${k}.` },
        ],
      };
    },
  },
  {
    id: "fct-lecture-image", nom: "Lire une image sur la courbe", notion: "courbe-d-une-fonction", modes: ["qcm", "saisie"],
    tirer(h) { return { a: h.choisir([-1, 1]), s: h.entier(-2, 2), v: h.entier(-3, 3), x0: h.entierSauf(-3, 3, 0) }; },
    construire({ a, s, v, x0 }) {
      const f = (x) => a * (x - s) * (x - s) + v;
      return {
        enonce: `La courbe de $f$ est dessinée. Lis $f(${x0})$ sur la courbe.`,
        figure: figure([{ f, nom: "f", couleur: BLEU }], [], [{ nom: "", x: x0, y: f(x0) }]),
        attendu: nombre(f(x0)),
        erreurs: [{ code: "ABSCISSE", valeur: nombre(x0), message: `${x0} est l'entrée. L'image se lit sur l'axe vertical, à la hauteur du point de la courbe.` }],
      };
    },
  },
  {
    id: "fct-lecture-antecedents", nom: "Lire des antécédents sur la courbe", notion: "resolution-graphique", modes: ["qcm"],
    tirer(h) { const s = h.entier(-2, 2), d = h.entier(1, 3); return { s, d, v: h.entier(-3, 1) }; },
    construire({ s, d, v }) {
      // f(x) = (x − s)² + v : les antécédents de k = v + d² sont s − d et s + d.
      const f = (x) => (x - s) * (x - s) + v, k = v + d * d, x1 = s - d, x2 = s + d;
      return {
        enonce: `La courbe de $f$ est dessinée, et la droite $y = ${k}$. Quels sont les antécédents de $${k}$ par $f$ ?`,
        figure: figure([{ f, nom: "f", couleur: BLEU }], [{ y: k }], [{ nom: "", x: x1, y: k }, { nom: "", x: x2, y: k }]),
        attendu: choix(`${x1} et ${x2}`, `${x1}\\ \\text{et}\\ ${x2}`),
        autresChoix: [choix(`${k}`, `${k}`, "IMAGE"), choix(`${s}`, `${s}`, "SOMMET"), choix(`${x1}`, `${x1}`, "UN-SEUL")],
        erreurs: [
          { code: "IMAGE", valeur: choix(`${k}`), message: `${k} est la valeur de sortie. Les antécédents sont les entrées : les abscisses des points où la courbe croise la droite y = ${k}.` },
          { code: "SOMMET", valeur: choix(`${s}`), message: "C'est l'abscisse du sommet. On cherche là où la courbe coupe la droite horizontale." },
          { code: "UN-SEUL", valeur: choix(`${x1}`), message: "La droite coupe la courbe en deux points : il y a deux antécédents." },
        ],
      };
    },
  },
  {
    id: "fct-variations", nom: "Le sens de variation d'une parabole", notion: "variations", modes: ["qcm"],
    tirer(h) { return { a: h.choisir([-1, 1]), s: h.entier(-3, 3), v: h.entier(-3, 3) }; },
    construire({ a, s, v }) {
      const f = (x) => a * (x - s) * (x - s) + v;
      const apres = I("[", s, INF, "["), avant = I("]", MINF, s, "]");
      return {
        enonce: `La courbe de $f$ est dessinée. Sur quel intervalle $f$ est-elle croissante ?`,
        figure: figure([{ f, nom: "f", couleur: BLEU }], [], [{ nom: "S", x: s, y: v }]),
        attendu: choix(a > 0 ? `[${s} ; +∞[` : `]−∞ ; ${s}]`, a > 0 ? apres : avant),
        autresChoix: [choix(a > 0 ? `]−∞ ; ${s}]` : `[${s} ; +∞[`, a > 0 ? avant : apres, "SENS"), choix(`[${v} ; +∞[`, I("[", v, INF, "["), "ORDONNEE"), choix("partout", "\\mathbb{R}", null)],
        erreurs: [
          { code: "SENS", valeur: choix("sens"), message: a > 0 ? "La parabole descend puis monte : f est croissante après le sommet, en allant vers la droite." : "La parabole monte puis descend : f est croissante avant le sommet." },
          { code: "ORDONNEE", valeur: choix("ordonnee"), message: "Un intervalle de variation se lit sur l'axe des x, pas sur celui des y." },
        ],
      };
    },
  },
  {
    id: "fct-extremum", nom: "Le sommet d'une parabole", notion: "variations", modes: ["qcm", "saisie"],
    tirer(h) { return { a: h.choisir([-1, 1]), s: h.entierSauf(-3, 3, 0), v: h.entierSauf(-3, 3, 0) }; },
    construire({ a, s, v }) {
      const f = (x) => a * (x - s) * (x - s) + v;
      return {
        enonce: `La courbe de $f$ est dessinée. Quelles sont les coordonnées de son sommet, là où $f$ atteint son ${a > 0 ? "minimum" : "maximum"} ?`,
        figure: figure([{ f, nom: "f", couleur: BLEU }]),
        attendu: couple(s, v),
        erreurs: [
          { code: "ECHANGE", valeur: couple(v, s), message: "L'abscisse d'abord, l'ordonnée ensuite : le sommet est au-dessus de x = " + s + ", à la hauteur " + v + "." },
          { code: "SIGNE", valeur: couple(-s, v), message: "Regarde de quel côté de l'axe vertical est le sommet : son abscisse est " + s + "." },
        ],
      };
    },
  },
  {
    id: "fct-parite", nom: "Paire, impaire, ou ni l'une ni l'autre", notion: "parite-fonction", modes: ["qcm"],
    tirer(h) { return { quelle: h.entier(0, 5) }; },
    construire({ quelle }) {
      const FONCTIONS = [
        { latex: "x^2", f: (x) => x * x, parite: "paire", raison: "f(-x) = (-x)^2 = x^2 = f(x)" },
        { latex: "x^3", f: (x) => x * x * x, parite: "impaire", raison: "f(-x) = (-x)^3 = -x^3 = -f(x)" },
        { latex: "\\frac{1}{x}", f: (x) => 1 / x, parite: "impaire", raison: "f(-x) = \\frac{1}{-x} = -f(x)" },
        { latex: "x^2 + x", f: (x) => x * x + x, parite: "ni l'une ni l'autre", raison: "f(-x) = x^2 - x : ni f(x), ni -f(x)" },
        { latex: "|x|", f: (x) => Math.abs(x), parite: "paire", raison: "f(-x) = |-x| = |x| = f(x)" },
        { latex: "x^3 + x", f: (x) => x * x * x + x, parite: "impaire", raison: "f(-x) = -x^3 - x = -f(x)" },
      ];
      const g = FONCTIONS[quelle];
      const tous = ["paire", "impaire", "ni l'une ni l'autre"];
      return {
        enonce: `$f(x) = ${g.latex}$. La fonction $f$ est-elle paire, impaire, ou ni l'une ni l'autre ?`,
        figure: figure([{ f: g.f, nom: "f", couleur: BLEU }]),
        attendu: choix(g.parite, `\\text{${g.parite}}`),
        autresChoix: tous.filter((p) => p !== g.parite).map((p) => choix(p, `\\text{${p}}`, null)),
        explication: `$${g.raison}$ : $f$ est ${g.parite}. ${g.parite === "paire" ? "Sa courbe a l'axe vertical pour miroir." : g.parite === "impaire" ? "Un demi-tour autour de l'origine remet sa courbe en place." : "Sa courbe n'a ni miroir ni centre."}`,
        erreurs: [],
      };
    },
  },
  {
    id: "fct-signe-affine", nom: "Le signe d'une fonction affine", notion: "tableau-de-signes", modes: ["qcm"],
    tirer(h) { return { a: h.entierSauf(-3, 3, 0), b: h.entierSauf(-6, 6, 0) }; },
    construire({ a, b }) {
      const f = (x) => a * x + b, r = fraction(-b, a), rl = r.replace(/^(-?)(\d+)\/(\d+)$/, "$1\\frac{$2}{$3}");
      const apres = I("[", rl, INF, "["), avant = I("]", MINF, rl, "]");
      return {
        enonce: `$f(x) = ${latexDuTrinome(0, a, b)}$. Sur quel intervalle a-t-on $f(x) \\geq 0$ ?`,
        figure: figure([{ f, nom: "f", couleur: BLEU }]),
        attendu: choix(a > 0 ? `[${r} ; +∞[` : `]−∞ ; ${r}]`, a > 0 ? apres : avant),
        autresChoix: [choix(a > 0 ? `]−∞ ; ${r}]` : `[${r} ; +∞[`, a > 0 ? avant : apres, "SENS"), choix(`[${fraction(b, a)} ; +∞[`, I("[", fraction(b, a).replace(/^(-?)(\d+)\/(\d+)$/, "$1\\frac{$2}{$3}"), INF, "["), "SIGNE-RACINE"), choix("partout", "\\mathbb{R}", null)],
        erreurs: [
          { code: "SENS", valeur: choix("sens"), message: a > 0 ? `Le coefficient ${a} est positif : f monte, elle est positive après son zéro ${r}.` : `Le coefficient ${a} est négatif : f descend, elle est positive avant son zéro ${r}.` },
          { code: "SIGNE-RACINE", valeur: choix("racine"), message: `f s'annule en x = −b/a = ${r} : attention au signe.` },
        ],
      };
    },
  },
  {
    id: "fct-tableau-signes", nom: "Le signe d'un produit", notion: "tableau-de-signes", modes: ["qcm"],
    tirer(h) { const p = h.entier(-4, 2); return { p, q: h.entier(p + 1, p + 4) }; },
    construire({ p, q }) {
      const f = (x) => (x - p) * (x - q);
      return {
        enonce: `$f(x) = (x ${p < 0 ? "+" : "-"} ${Math.abs(p)})(x ${q < 0 ? "+" : "-"} ${Math.abs(q)})$. Sur quel intervalle a-t-on $f(x) \\leq 0$ ?`,
        figure: figure([{ f, nom: "f", couleur: BLEU }], [], [{ nom: "", x: p, y: 0 }, { nom: "", x: q, y: 0 }]),
        attendu: choix(`[${p} ; ${q}]`, I("[", p, q, "]")),
        autresChoix: [choix(`en dehors de [${p} ; ${q}]`, `${I("]", MINF, p, "]")}\\cup${I("[", q, INF, "[")}`, "EXTERIEUR"), choix(`[${-q} ; ${-p}]`, I("[", -q, -p, "]"), "SIGNE-RACINES"), choix("partout", "\\mathbb{R}", null)],
        erreurs: [
          { code: "EXTERIEUR", valeur: choix("exterieur"), message: `Entre les deux zéros, un facteur est positif et l'autre négatif : le produit est négatif entre ${p} et ${q}, positif à l'extérieur.` },
          { code: "SIGNE-RACINES", valeur: choix("racines"), message: `(x − ${p}) s'annule en x = ${p}, pas en ${-p} : le zéro d'un facteur est le nombre qui l'annule.` },
        ],
      };
    },
  },
  {
    id: "fct-reference", nom: "Reconnaître une fonction de référence", notion: "fonction-carre-inverse", modes: ["qcm"],
    tirer(h) { return { quelle: h.entier(0, 4) }; },
    construire({ quelle }) {
      const FONCTIONS = [
        { texte: "x²", latex: "x^2", f: (x) => x * x }, { texte: "x³", latex: "x^3", f: (x) => x * x * x }, { texte: "1/x", latex: "\\frac{1}{x}", f: (x) => 1 / x },
        { texte: "√x", latex: "\\sqrt{x}", f: (x) => (x < 0 ? NaN : Math.sqrt(x)) }, { texte: "|x|", latex: "|x|", f: (x) => Math.abs(x) },
      ];
      const g = FONCTIONS[quelle];
      return {
        enonce: `Une courbe est dessinée. De quelle fonction est-ce la courbe ?`,
        figure: figure([{ f: g.f, nom: "", couleur: BLEU }]),
        attendu: choix(g.texte, g.latex),
        autresChoix: FONCTIONS.filter((x) => x !== g).map((x) => choix(x.texte, x.latex, null)),
        explication: "Les cinq courbes à connaître : la parabole de $x^2$ (un bol), la courbe de $x^3$ (elle traverse l'origine), l'hyperbole de $\\frac{1}{x}$ (deux branches), la demi-parabole couchée de $\\sqrt{x}$ (seulement à droite), le V de $|x|$.",
        erreurs: [],
      };
    },
  },
  {
    id: "fct-nombre-de-solutions", nom: "Combien de solutions ?", notion: "resolution-graphique", modes: ["qcm", "saisie"],
    tirer(h) { const v = h.entier(-3, 3); return { s: h.entier(-2, 2), v, k: h.choisir([v - 2, v, v + 3]) }; },
    construire({ s, v, k }) {
      const f = (x) => (x - s) * (x - s) + v;
      const n = k < v ? 0 : k === v ? 1 : 2;
      return {
        enonce: `La courbe de $f$ est dessinée, et la droite $y = ${k}$. Combien l'équation $f(x) = ${k}$ a-t-elle de solutions ?`,
        figure: figure([{ f, nom: "f", couleur: BLEU }], [{ y: k }]),
        attendu: nombre(n),
        explication: n === 0 ? `La droite passe sous le sommet (${v}) : elle ne touche pas la courbe, aucune solution.` : n === 1 ? "La droite passe par le sommet : elle touche la courbe une fois." : "La droite coupe la courbe en deux points : deux solutions.",
        erreurs: [],
      };
    },
  },
  {
    id: "fct-modele", nom: "Faire parler un modèle", notion: "modeliser-par-une-fonction", modes: ["qcm", "saisie"],
    tirer(h) { return { v: h.choisir([30, 50, 70, 90, 110, 130]) }; },
    construire({ v }) {
      const d = (x) => (x * x) / 100;
      return {
        enonce: `La distance de freinage d'une voiture, en mètres, suit $d(v) = \\frac{v^2}{100}$, avec $v$ en km/h. Quelle distance de freinage à $${v}$ km/h ?`,
        figure: figure([{ f: (x) => d(x * 10) / 10, nom: "d", couleur: ROUGE }]),
        attendu: nombre(d(v)),
        erreurs: [
          { code: "SANS-CARRE", valeur: nombre(fraction(v, 100)), message: "Le carré est oublié : d(v) = v × v ÷ 100. À vitesse double, la distance quadruple." },
          { code: "DIVISEUR", valeur: nombre(fraction(v * v, 10)), message: "On divise v² par 100, pas par 10." },
        ],
      };
    },
  },
];

export const GABARIT_FONCTION = Object.fromEntries(GABARITS_FONCTIONS.map((g) => [g.id, g]));
