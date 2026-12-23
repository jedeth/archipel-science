/*
  ISOLER UNE GRANDEUR, ET LES LOIS AFFINES : LES CINQ GABARITS
  ============================================================
  23 décembre 2026 (PROCHAINE-TRANCHE.md partie A, V2-E·c second temps ; journal/2026-12-23-isoler-et-affines.md).
  Deux compétences de seconde n'existaient que dans l'ancienne appli : isoler une grandeur dans une loi
  (les gestes G_PROD_QUOT et G_ISOLER_CARRE) et lire une loi affine (G_AFFINE). Elles entrent dans le jeu,
  au moule de gabarits.js, avec les codes et les messages de l'ancienne appli
  (olympiade/client/js/gabarits-physique.js). Rien n'est retiré de l'ancienne appli.

  ISOLER : L'ÉLÈVE ÉCRIT LA FORMULE (formule(…), gabarits.js). Plus de forme à choisir, plus de cases :
  « t = ☐ », et il écrit √(2z/g) au pavé, qui ne montre que les lettres de la loi. Giac juge l'égalité,
  les grandeurs étant positives (jugerUneFormule). Les erreurs connues sont des formules aussi : 2z/g sans
  la racine, z/(2g), √(2z)/g…

  LES LOIS AFFINES : « ☐ x + ☐ » (affine(…)), comme dans l'ancienne appli, depuis un tableau de valeurs
  (écrit en LaTeX dans l'énoncé) ou une droite tracée (le repère de la séance) ; et la nature d'une
  relation (proportionnelle, affine, ou ni l'une ni l'autre), choisie parmi trois conclusions : la séance
  les montre comme la chasse à l'erreur (« propositions », plus bas), et la conclusion juste porte la
  preuve, les accroissements, que l'élève lit après avoir choisi.

  LA PROGRESSION CONTINUE : chaque réponse est rangée aussi sous le geste de l'ancienne appli. Les lois
  d'isolation sont des lois de physique (P = m·g, z = ½·g·t²) : « gestes », forme habillée, comme la
  physique de seconde. Les lois affines sont nues (x et y) : « gestesNus ».
*/
import { formule, affine, resultat } from "./gabarits.js";

// ---- Isoler dans un produit ou un quotient (G_PROD_QUOT) ----

/*
  Les lois, une par tirage. Pour chacune : la loi en LaTeX, la lettre isolée, les lettres qui restent,
  la bonne formule (Giac, LaTeX) et les erreurs connues (code, Giac, LaTeX, message).
*/
const LOIS_PRODUIT = [
  {
    loi: "P = m \\cdot g", inconnue: "m", lettres: ["P", "g"], juste: ["P/g", "\\frac{P}{g}"],
    erreurs: [
      ["PRODUIT_AU_LIEU_QUOTIENT", "P*g", "P \\cdot g", "Pour défaire une multiplication, on divise : m = P/g, pas P·g."],
      ["QUOTIENT_INVERSE", "g/P", "\\frac{g}{P}", "Tu as inversé le quotient : m = P/g, pas g/P."],
    ],
  },
  {
    loi: "v = g \\cdot t", inconnue: "t", lettres: ["v", "g"], juste: ["v/g", "\\frac{v}{g}"],
    erreurs: [
      ["PRODUIT_AU_LIEU_QUOTIENT", "v*g", "v \\cdot g", "Pour défaire une multiplication, on divise : t = v/g, pas v·g."],
      ["QUOTIENT_INVERSE", "g/v", "\\frac{g}{v}", "Tu as inversé le quotient : t = v/g, pas g/v."],
    ],
  },
  {
    loi: "U = R \\cdot I", inconnue: "I", lettres: ["U", "R"], juste: ["U/R", "\\frac{U}{R}"],
    erreurs: [
      ["PRODUIT_AU_LIEU_QUOTIENT", "U*R", "U \\cdot R", "Pour défaire une multiplication, on divise : I = U/R, pas U·R."],
      ["QUOTIENT_INVERSE", "R/U", "\\frac{R}{U}", "Tu as inversé le quotient : I = U/R, pas R/U."],
    ],
  },
  {
    loi: "v = \\frac{d}{t}", inconnue: "t", lettres: ["d", "v"], juste: ["d/v", "\\frac{d}{v}"],
    erreurs: [
      ["PRODUIT_AU_LIEU_QUOTIENT", "d*v", "d \\cdot v", "On multiplie d'abord par t (v·t = d), puis on divise par v : t = d/v, pas d·v."],
      ["QUOTIENT_INVERSE", "v/d", "\\frac{v}{d}", "Tu as inversé le quotient : t = d/v, pas v/d."],
    ],
  },
  {
    loi: "v = \\frac{d}{t}", inconnue: "d", lettres: ["v", "t"], juste: ["v*t", "v \\cdot t"],
    erreurs: [
      ["QUOTIENT_AU_LIEU_PRODUIT", "v/t", "\\frac{v}{t}", "Pour défaire une division par t, on multiplie : d = v·t, pas v/t."],
      ["QUOTIENT_AU_LIEU_PRODUIT", "t/v", "\\frac{t}{v}", "Pour défaire une division par t, on multiplie : d = v·t, pas t/v."],
    ],
  },
  {
    // z = ½·g·t², isoler g : un coefficient à isoler, donc un geste de produit-quotient (comme
    // GH_ISOLER_G dans l'ancienne appli), avec le ½ à passer.
    loi: "z = \\frac{1}{2} \\cdot g \\cdot t^{2}", inconnue: "g", lettres: ["z", "t"], juste: ["2*z/t^2", "\\frac{2z}{t^{2}}"],
    erreurs: [
      ["FACTEUR_2_OUBLIE", "z/t^2", "\\frac{z}{t^{2}}", "Le ½ est passé de l'autre côté : il devient un facteur 2. g = 2z/t², pas z/t²."],
      ["DEMI_MAL_PASSE", "z/(2*t^2)", "\\frac{z}{2t^{2}}", "Passer ½ de l'autre côté revient à multiplier par 2, pas à diviser : g = 2z/t²."],
      ["PRODUIT_AU_LIEU_QUOTIENT", "2*z*t^2", "2z \\cdot t^{2}", "Pour défaire une multiplication par t², on divise : g = 2z/t², pas 2z·t²."],
      ["QUOTIENT_INVERSE", "t^2/(2*z)", "\\frac{t^{2}}{2z}", "Tu as inversé le quotient : g = 2z/t², pas t²/2z."],
    ],
  },
];

// ---- Isoler sous un carré (G_ISOLER_CARRE) ----

const LOIS_CARRE = [
  {
    loi: "z = \\frac{1}{2} \\cdot g \\cdot t^{2}", inconnue: "t", lettres: ["z", "g"], juste: ["sqrt(2*z/g)", "\\sqrt{\\frac{2z}{g}}"],
    erreurs: [
      ["RACINE_OUBLIEE", "2*z/g", "\\frac{2z}{g}", "Tu as isolé t², pas t : il reste à prendre la racine carrée."],
      ["FACTEUR_2_OUBLIE", "sqrt(z/g)", "\\sqrt{\\frac{z}{g}}", "Le ½ est passé de l'autre côté : il devient un facteur 2."],
      ["DEMI_MAL_PASSE", "sqrt(z/(2*g))", "\\sqrt{\\frac{z}{2g}}", "Passer ½ de l'autre côté revient à multiplier par 2, pas à diviser : t = √(2z/g)."],
      ["DEMI_MAL_PASSE", "z/(2*g)", "\\frac{z}{2g}", "Deux choses : passer ½ de l'autre côté revient à multiplier par 2, et il reste à prendre la racine : t = √(2z/g)."],
      ["RACINE_PARTIELLE", "sqrt(2*z)/g", "\\frac{\\sqrt{2z}}{g}", "La racine porte sur tout le quotient, pas seulement sur 2z."],
      ["QUOTIENT_INVERSE", "sqrt(g/(2*z))", "\\sqrt{\\frac{g}{2z}}", "Tu as inversé le quotient sous la racine : c'est 2z sur g, pas g sur 2z."],
    ],
  },
  {
    loi: "v^{2} = 2 \\cdot g \\cdot z", inconnue: "v", lettres: ["g", "z"], juste: ["sqrt(2*g*z)", "\\sqrt{2gz}"],
    erreurs: [
      ["RACINE_OUBLIEE", "2*g*z", "2gz", "Tu as isolé v², pas v : il reste à prendre la racine carrée."],
      ["FACTEUR_2_OUBLIE", "sqrt(g*z)", "\\sqrt{gz}", "Le 2 de la loi reste sous la racine : v = √(2gz)."],
      ["RACINE_PARTIELLE", "sqrt(2*g)*z", "\\sqrt{2g} \\cdot z", "La racine porte sur tout le produit 2·g·z, pas seulement sur 2·g."],
    ],
  },
  {
    loi: "d = \\frac{1}{2} \\cdot a \\cdot t^{2}", inconnue: "t", lettres: ["d", "a"], juste: ["sqrt(2*d/a)", "\\sqrt{\\frac{2d}{a}}"],
    erreurs: [
      ["RACINE_OUBLIEE", "2*d/a", "\\frac{2d}{a}", "Tu as isolé t², pas t : il reste à prendre la racine carrée."],
      ["FACTEUR_2_OUBLIE", "sqrt(d/a)", "\\sqrt{\\frac{d}{a}}", "Le ½ est passé de l'autre côté : il devient un facteur 2."],
      ["DEMI_MAL_PASSE", "sqrt(d/(2*a))", "\\sqrt{\\frac{d}{2a}}", "Passer ½ de l'autre côté revient à multiplier par 2, pas à diviser : t = √(2d/a)."],
      ["RACINE_PARTIELLE", "sqrt(2*d)/a", "\\frac{\\sqrt{2d}}{a}", "La racine porte sur tout le quotient, pas seulement sur 2d."],
      ["QUOTIENT_INVERSE", "sqrt(a/(2*d))", "\\sqrt{\\frac{a}{2d}}", "Tu as inversé le quotient sous la racine : c'est 2d sur a, pas a sur 2d."],
    ],
  },
];

/*
  Un gabarit d'isolation, fabriqué depuis sa liste de lois.
  Reçoit : son identifiant, son nom, son geste, la liste des lois, et la précision sur le signe (« t est
           positif ») pour les lois sous un carré.
*/
function gabaritDIsolation(id, nom, geste, lois, positif) {
  return {
    id, nom, notion: "isoler-une-variable", modes: ["saisie"], facons: ["trous"],
    // La loi est une loi de physique : la réponse est rangée aussi sous le geste de l'ancienne appli, en
    // forme habillée (comme la physique de seconde).
    gestes: [geste],
    libelles: {
      PRODUIT_AU_LIEU_QUOTIENT: "multiplié au lieu de diviser", QUOTIENT_AU_LIEU_PRODUIT: "divisé au lieu de multiplier",
      QUOTIENT_INVERSE: "le quotient inversé", FACTEUR_2_OUBLIE: "le facteur 2 oublié", DEMI_MAL_PASSE: "le ½ mal passé",
      RACINE_OUBLIEE: "la racine oubliée", RACINE_PARTIELLE: "la racine sur une partie seulement",
    },
    tirer(h) { return { loi: h.entier(0, lois.length - 1) }; },
    construire({ loi }) {
      const l = lois[loi];
      const ecrire = (giac, latex) => formule(giac, latex, l.lettres, l.inconnue);
      return {
        enonce: `Dans la loi $${l.loi}$, isole $${l.inconnue}$${positif ? ` ($${l.inconnue}$ est positif)` : ""}. Écris $${l.inconnue}$ avec les autres lettres.`,
        figure: null,
        attendu: ecrire(...l.juste),
        erreurs: l.erreurs.map(([code, giac, latex, message]) => ({ code, valeur: ecrire(giac, latex), message })),
      };
    },
  };
}

const ISO_PRODUIT = gabaritDIsolation("iso-produit", "Isoler dans un produit ou un quotient", "G_PROD_QUOT", LOIS_PRODUIT, false);
const ISO_CARRE = gabaritDIsolation("iso-carre", "Isoler sous un carré", "G_ISOLER_CARRE", LOIS_CARRE, true);

// ---- Les lois affines (G_AFFINE) ----

// Les x du tableau : de 1 à 5, comme l'ancienne appli (X_NU).
const XS = [1, 2, 3, 4, 5];
// Un nombre dans un tableau LaTeX : « -3 » (KaTeX l'écrit avec le vrai moins).
const n = (v) => String(v);

/*
  Les erreurs d'une loi affine nue, celles de l'ancienne appli (erreursAffineNues) : y(1)/1 pris pour la
  pente, la première valeur prise pour b. Une erreur égale à la réponse, ou à une autre erreur, n'est pas
  gardée (b = 0 : la première serait juste).
*/
function erreursAffines(a, b) {
  const vues = new Set([`${a};${b}`]);
  const erreurs = [];
  for (const [code, x, y, message] of [
    ["PENTE_UN_POINT", a + b, b, "y/x en un seul point ne donne la pente que si la droite passe par l'origine (b = 0) : la pente est l'accroissement de y quand x augmente de 1."],
    ["ORDONNEE_FAUSSE", a, a + b, "L'ordonnée à l'origine est la valeur de y quand x vaut 0 : elle ne se lit pas au premier point (x = 1), elle se calcule (y₁ − a·x₁)."],
  ]) {
    if (vues.has(`${x};${y}`)) continue;
    vues.add(`${x};${y}`);
    erreurs.push({ code, valeur: affine(x, y), message });
  }
  return erreurs;
}

const LIBELLES_AFFINES = { PENTE_UN_POINT: "la pente lue en un seul point", ORDONNEE_FAUSSE: "l'ordonnée à l'origine lue au premier point" };

const AFF_TABLEAU = {
  id: "aff-tableau", nom: "La loi d'un tableau de valeurs", notion: "fonction-affine", modes: ["saisie"], facons: ["trous"],
  gestesNus: ["G_AFFINE"],
  libelles: LIBELLES_AFFINES,
  tirer(h) { return { a: h.entierSauf(-4, 4, [0]), b: h.entier(-6, 6) }; },
  construire({ a, b }) {
    const ligne = (nom, valeurs) => `${nom} & ${valeurs.map(n).join(" & ")}`;
    const tableau = `\\begin{array}{c|ccccc} ${ligne("x", XS)} \\\\ \\hline ${ligne("y", XS.map((x) => a * x + b))} \\end{array}`;
    return {
      enonce: `Voici des valeurs de $y$ en fonction de $x$ : $${tableau}$ Écris la loi qui relie $y$ à $x$, sous la forme $y = ax + b$.`,
      figure: null,
      attendu: resultat(affine(a, b)),
      erreurs: erreursAffines(a, b),
    };
  },
};

const AFF_GRAPHE = {
  id: "aff-graphe", nom: "La loi d'une droite tracée", notion: "fonction-affine", modes: ["saisie"], facons: ["trous"],
  gestesNus: ["G_AFFINE"],
  libelles: LIBELLES_AFFINES,
  // La droite passe par des points du quadrillage, entre −7 et 7 pour x de 0 à 3 : le repère de la séance
  // les montre tous, avec une graduation d'une unité.
  tirer(h) {
    for (;;) {
      const a = h.entierSauf(-3, 3, [0]), b = h.entier(-5, 5);
      if ([0, 1, 2, 3].every((x) => Math.abs(a * x + b) <= 7)) return { a, b };
    }
  },
  construire({ a, b }) {
    const f = (x) => a * x + b;
    return {
      enonce: "Voici une droite. Lis sa pente et son ordonnée à l'origine, puis écris sa loi sous la forme $y = ax + b$.",
      figure: { points: [1, 2, 3].map((x) => ({ nom: "", x, y: f(x) })), vecteurs: [], courbes: [{ f, nom: "", couleur: "#1d5fbf" }], droites: [] },
      attendu: resultat(affine(a, b)),
      erreurs: erreursAffines(a, b),
    };
  },
};

/*
  LA NATURE D'UNE RELATION : proportionnelle, affine (mais pas proportionnelle), ou ni l'une ni l'autre
  (y = a·x², l'entrée vers la fonction carré), comme GN_AFFINE_NATURE. Trois conclusions à choisir, que la
  séance montre comme la chasse à l'erreur (« propositions » : tirerUnItem, ../seance/seance.js). Chacune
  porte son code d'erreur quand elle est fausse ; la juste porte la preuve, les accroissements de y, que
  l'élève lit après avoir choisi.
*/
const NATURES = ["prop", "affine", "ni"];
const TEXTES_DES_NATURES = { prop: "proportionnelle", affine: "affine, mais pas proportionnelle", ni: "ni l'une ni l'autre" };
const latexDuTexte = (texte) => `\\text{${texte.replace(/'/g, "’")}}`;

function messageDeNature(vraie, choisie) {
  if (vraie === "ni") return { code: "AFFINE_A_TORT", message: "Les accroissements de y ne sont pas constants quand x augmente de 1 : ce n'est ni proportionnel ni affine." };
  if (choisie === "ni") return { code: "AFFINE_MANQUEE", message: "Les accroissements de y sont constants : c'est bien une relation affine." };
  return vraie === "prop"
    ? { code: "ORDONNEE_FAUSSE", message: "Ici b vaut 0 : y = a·x, c'est une proportionnalité." }
    : { code: "ORDONNEE_FAUSSE", message: "Ici b n'est pas nul : y n'est pas proportionnel à x, mais la relation est affine." };
}

const AFF_NATURE = {
  id: "aff-nature", nom: "Proportionnelle, affine, ou ni l'une ni l'autre", notion: "fonction-affine", modes: ["saisie"], facons: ["chasse"],
  gestesNus: ["G_AFFINE"],
  libelles: { AFFINE_A_TORT: "dit affine à tort", AFFINE_MANQUEE: "une relation affine pas reconnue", ORDONNEE_FAUSSE: "proportionnelle et affine confondues" },
  tirer(h) { return { nature: h.choisir(NATURES), a: h.entier(1, 4), b: h.entierSauf(-6, 6, [0]) }; },
  construire({ nature, a, b }) {
    const f = nature === "prop" ? (x) => a * x : nature === "affine" ? (x) => a * x + b : (x) => a * x * x;
    const ys = XS.map(f);
    const tableau = `\\begin{array}{c|ccccc} x & ${XS.join(" & ")} \\\\ \\hline y & ${ys.map(n).join(" & ")} \\end{array}`;
    const erreurs = NATURES.filter((id) => id !== nature).map((id) => ({ code: messageDeNature(nature, id).code, valeur: { sorte: "choix", texte: TEXTES_DES_NATURES[id], latex: latexDuTexte(TEXTES_DES_NATURES[id]) }, message: messageDeNature(nature, id).message, nature: id }));
    return {
      enonce: `Voici des valeurs de $y$ en fonction de $x$ : $${tableau}$ Cette relation est-elle proportionnelle, affine, ou ni l'une ni l'autre ?`,
      figure: null,
      attendu: { sorte: "choix", texte: TEXTES_DES_NATURES[nature], latex: latexDuTexte(TEXTES_DES_NATURES[nature]) },
      erreurs,
      consigne: "Une seule de ces réponses est juste. Laquelle ?",
    };
  },
  /*
    Les trois conclusions, pour la séance : { latex, juste, code, note, recopie }. La note de la juste est
    la preuve (les accroissements de y, puis la valeur en 0) ; celle d'une fausse, ce qu'elle oublie.
  */
  propositions({ nature, a, b }) {
    const f = nature === "prop" ? (x) => a * x : nature === "affine" ? (x) => a * x + b : (x) => a * x * x;
    const accroissements = XS.slice(1).map((x) => f(x) - f(x - 1));
    const constants = accroissements.every((d) => d === accroissements[0]);
    // Un nombre négatif s'écrit avec le vrai signe moins (« −6 »), comme dans les formules.
    const ecrit = (v) => (v < 0 ? `−${-v}` : String(v));
    const preuve = constants
      ? `quand x augmente de 1, y augmente toujours de ${ecrit(accroissements[0])} (affine) ; et y vaut ${ecrit(f(0))} quand x vaut 0 (${f(0) === 0 ? "proportionnelle" : "pas proportionnelle"}).`
      : `quand x augmente de 1, y augmente de ${accroissements.map(ecrit).join(", ")} : pas toujours du même nombre.`;
    return NATURES.map((id) => (id === nature
      ? { latex: latexDuTexte(TEXTES_DES_NATURES[id]), juste: true, code: null, recopie: false, note: preuve.charAt(0).toUpperCase() + preuve.slice(1) }
      : { latex: latexDuTexte(TEXTES_DES_NATURES[id]), juste: false, code: messageDeNature(nature, id).code, recopie: false, note: messageDeNature(nature, id).message }));
  },
};

// Les cinq gabarits, dans l'ordre du brief.
export const GABARITS_ISOLER_ET_AFFINES = [ISO_PRODUIT, ISO_CARRE, AFF_TABLEAU, AFF_GRAPHE, AFF_NATURE];
export const GABARIT_ISOLER_ET_AFFINES = Object.fromEntries(GABARITS_ISOLER_ET_AFFINES.map((g) => [g.id, g]));
// Pour les essais : les lois, avec leurs erreurs.
export { LOIS_PRODUIT, LOIS_CARRE };
