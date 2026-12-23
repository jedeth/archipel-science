/*
  LE CALCUL LITTÉRAL DE SECONDE : LES HUIT GABARITS
  =================================================
  23 décembre 2026 (V2-E·c, premier temps : PROCHAINE-TRANCHE.md partie B ;
  journal/2026-12-23-litteral-de-seconde.md). Les niveaux 2 à 6 de l'ancienne appli (la double
  distributivité, le facteur commun, les identités remarquables, les expressions composées, le produit
  nul) sont du programme de seconde ; « Ma séance » n'en avait rien. Ils entrent dans le jeu, au moule de
  gabarits.js. Rien n'est retiré de l'ancienne appli dans cette tranche.

  RÉPONDRE PAR UNE EXPRESSION. Sept gabarits demandent l'expression entière, développée ou factorisée
  (expression(…), gabarits.js ; la forme est jugée par ./expressions.js, l'égalité par Giac) ; le produit
  nul demande ses deux solutions, dans n'importe quel ordre (enDesordre).

  LES ERREURS CONNUES ET LEURS CODES viennent de l'ancienne appli (olympiade/client/js/gabarits.js) :
  DOUBLE_PARTIELLE, CROISE_SIGNE, DP_OUBLIE, DP_MOITIE, CARRE_COEF, SIGNE_CARRE, DIFF_SIGNE,
  FACT_RESTE_FAUX, COMPOSE_SIGNE, PRODUIT_NUL_SIGNE, PRODUIT_NUL_COEF, avec des messages revus pour les
  écrans du jeu ; quelques codes neufs (IR_CONFONDUES, FACT_SIGNE, COMPOSE_PRODUIT) quand le brief nomme
  une erreur que l'ancienne appli ne nommait pas.

  LA PROGRESSION CONTINUE (« gestesNus ») : chaque réponse est aussi rangée sous la compétence de
  l'ancienne appli (« IR_CARRE_PLUS »…), en forme NUE (l'algèbre ne s'habille pas en grandeurs
  physiques : pas de marque « habille », contrairement aux gestes de la physique). La séance note
  « validees » quand une de ces compétences devient maîtrisée (../seance/seance.js, ranger) : l'île « Les
  parenthèses » se dore ainsi sans passer par l'ancienne appli.

  LA CHASSE À L'ERREUR : les quatre gabarits de développement ont leurs démarches, des calculs en x écrits
  terme à terme (« 2x × x + 2x × (−5) + 3 × x + 3 × (−5) ») : enExpression, ./demarches.js. Les
  factorisations et le produit nul se répondent aux cases seulement (facons = ["trous"]) : leur
  « démarche » serait la réponse elle-même.

  Ce qu'on ne reprend pas : la reconnaissance pure (RECO, un QCM). La forme canonique (CANONIQUE, de
  première) entre le 23/12/2026 (lit1-canonique, plus bas), pour que l'étape p11 de l'île « Les
  parenthèses » se joue dans le jeu ; elle n'est d'aucun chapitre de seconde.
*/
import { expression, couple, resultat, enDesordre, canonique } from "./gabarits.js";
import { enExpression } from "./demarches.js";

// ---- Écrire ----
// Le pgcd de deux entiers, positif.
const pgcd = (a, b) => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
// Un nombre relatif dans un calcul : (−5) entre parenthèses.
const rel = (n) => (n < 0 ? `(${n})` : `${n}`);
// a·x en LaTeX et pour Giac : x, −x, 3x.
const axL = (a) => (a === 1 ? "x" : a === -1 ? "-x" : `${a}x`);
const axG = (a) => (a === 1 ? "x" : a === -1 ? "-x" : `${a}*x`);

/*
  Un polynôme écrit, du plus haut degré au plus bas, sans terme nul : « 9x^{2} + 24x + 16 ».
  Reçoit : ses coefficients [a_n, …, a_0] (du degré n au degré 0). Renvoie : { latex, giac }.
*/
function poly(coefs) {
  const n = coefs.length - 1;
  const l = [], g = [];
  coefs.forEach((c, i) => {
    const k = n - i;
    if (c === 0) return;
    const lettre = k === 0 ? "" : k === 1 ? "x" : `x^{${k}}`;
    const lettreG = k === 0 ? "" : k === 1 ? "x" : `x^${k}`;
    const v = Math.abs(c);
    const corpsL = k === 0 ? `${v}` : v === 1 ? lettre : `${v}${lettre}`;
    const corpsG = k === 0 ? `${v}` : v === 1 ? lettreG : `${v}*${lettreG}`;
    l.push(l.length === 0 ? (c < 0 ? `-${corpsL}` : corpsL) : `${c < 0 ? "-" : "+"} ${corpsL}`);
    g.push((c < 0 ? "-" : g.length === 0 ? "" : "+") + corpsG);
  });
  return { latex: l.length === 0 ? "0" : l.join(" "), giac: g.length === 0 ? "0" : g.join("") };
}
// ax + b, entre parenthèses, en LaTeX et pour Giac : « (2x - 5) ».
const par = (a, b) => { const p = poly([a, b]); return { latex: `(${p.latex})`, giac: `(${p.giac})` }; };
// Une expression développée (la réponse, ou une erreur) à partir de ses coefficients.
const developpee = (coefs, forme = "developpee") => { const p = poly(coefs); return expression(p.giac, forme, p.latex); };
// Le nom de l'expression, écrit devant la case : « A = ☐ ».
const nommee = (reponse, nom = "A") => ({ ...reponse, grandeur: nom });

// ---- Les gabarits ----

const LIT2_DOUBLE = {
  id: "lit2-double", nom: "La double distributivité", notion: "distributivite", modes: ["saisie"],
  gestesNus: ["DOUBLE", "SIGNE"],
  libelles: { DOUBLE_PARTIELLE: "seuls les deux bouts multipliés", CROISE_SIGNE: "un signe perdu sur un terme croisé" },
  // (ax + b)(cx + d), sans terme en x nul ni identité remarquable (elles ont leurs gabarits).
  tirer(h) {
    for (;;) {
      const a = h.entier(1, 3), c = h.entier(1, 3), b = h.entierSauf(-7, 7, [0]), d = h.entierSauf(-7, 7, [0]);
      if (a * d + b * c === 0 || (a === c && (b === d || b === -d))) continue;
      return { a, b, c, d };
    }
  },
  demarches({ a, b, c, d }) {
    const terme = (pL, qL) => `${pL} \\times ${qL}`;
    const juste = enExpression(
      `${terme(axL(a), axL(c))} + ${terme(axL(a), rel(d))} + ${terme(rel(b), axL(c))} + ${terme(rel(b), rel(d))}`,
      `${axG(a)}*${axG(c)}+(${axG(a)})*(${d})+(${b})*(${axG(c)})+(${b})*(${d})`,
    );
    return {
      juste: { expression: juste, pourquoi: "chaque terme de la première parenthèse multiplie chaque terme de la seconde : quatre produits." },
      DOUBLE_PARTIELLE: { expression: enExpression(`${terme(axL(a), axL(c))} + ${terme(rel(b), rel(d))}`, `${axG(a)}*${axG(c)}+(${b})*(${d})`), nom: "seuls les deux bouts multipliés : il manque les termes croisés." },
      CROISE_SIGNE: { expression: enExpression(`${terme(axL(a), axL(c))} - ${terme(axL(a), rel(d))} + ${terme(rel(b), axL(c))} + ${terme(rel(b), rel(d))}`, `${axG(a)}*${axG(c)}-(${axG(a)})*(${d})+(${b})*(${axG(c)})+(${b})*(${d})`), nom: "le signe d'un terme croisé perdu." },
    };
  },
  construire({ a, b, c, d }) {
    const A = par(a, b), B = par(c, d);
    return {
      enonce: `Développe et réduis $A = ${A.latex}${B.latex}$.`,
      figure: null,
      attendu: nommee(developpee([a * c, a * d + b * c, b * d])),
      erreurs: [
        { code: "DOUBLE_PARTIELLE", valeur: developpee([a * c, 0, b * d]), message: `Tu n'as multiplié que les deux bouts. Il manque les termes croisés : $${axL(a)} \\times ${rel(d)}$ et $${rel(b)} \\times ${axL(c)}$.`, chasse: `Ce calcul ne multiplie que les deux bouts. Il manque les termes croisés : $${axL(a)} \\times ${rel(d)}$ et $${rel(b)} \\times ${axL(c)}$.` },
        { code: "CROISE_SIGNE", valeur: developpee([a * c, -a * d + b * c, b * d]), message: `Un signe perdu sur un terme croisé : $${axL(a)} \\times ${rel(d)} = ${axL(a * d)}$.` },
      ],
    };
  },
};

const LIT2_CARRE_PLUS = {
  id: "lit2-carre-plus", nom: "L'identité (a + b)²", notion: "identites-remarquables", modes: ["saisie"],
  gestesNus: ["IR_CARRE_PLUS"],
  libelles: { DP_OUBLIE: "le double produit oublié", DP_MOITIE: "le produit pas doublé", CARRE_COEF: "le coefficient de x pas mis au carré" },
  tirer(h) { return { a: h.entier(1, 5), b: h.entier(1, 9) }; },
  demarches({ a, b }) {
    const d = {
      juste: { expression: enExpression(`(${axL(a)})^{2} + 2 \\times ${axL(a)} \\times ${b} + ${b}^{2}`, `(${axG(a)})^2+2*${axG(a)}*${b}+${b}^2`), pourquoi: "(a + b)² = a² + 2ab + b² : le carré du premier, le double produit, le carré du second." },
      DP_OUBLIE: { expression: enExpression(`(${axL(a)})^{2} + ${b}^{2}`, `(${axG(a)})^2+${b}^2`), nom: "le double produit 2ab oublié." },
      DP_MOITIE: { expression: enExpression(`(${axL(a)})^{2} + ${axL(a)} \\times ${b} + ${b}^{2}`, `(${axG(a)})^2+${axG(a)}*${b}+${b}^2`), nom: "le produit ab, pas doublé." },
    };
    if (a >= 2) d.CARRE_COEF = { expression: enExpression(`${a}x^{2} + 2 \\times ${axL(a)} \\times ${b} + ${b}^{2}`, `${a}*x^2+2*${axG(a)}*${b}+${b}^2`), nom: `le carré de ${a}x pris pour ${a}x².` };
    return d;
  },
  construire({ a, b }) {
    const erreurs = [
      { code: "DP_OUBLIE", valeur: developpee([a * a, 0, b * b]), message: `Tu as écrit a² + b² : il manque le double produit, $2 \\times ${axL(a)} \\times ${b} = ${axL(2 * a * b)}$.`, chasse: `Ce calcul écrit a² + b² : il manque le double produit, $2 \\times ${axL(a)} \\times ${b} = ${axL(2 * a * b)}$.` },
      { code: "DP_MOITIE", valeur: developpee([a * a, a * b, b * b]), message: `Le double produit est 2ab, pas ab : $2 \\times ${axL(a)} \\times ${b} = ${axL(2 * a * b)}$.` },
    ];
    if (a >= 2) erreurs.push({ code: "CARRE_COEF", valeur: developpee([a, 2 * a * b, b * b]), message: `$(${axL(a)})^{2} = ${axL(a)} \\times ${axL(a)} = ${a * a}x^{2}$, pas $${a}x^{2}$.` });
    return { enonce: `Développe et réduis $A = (${poly([a, b]).latex})^{2}$.`, figure: null, attendu: nommee(developpee([a * a, 2 * a * b, b * b])), erreurs };
  },
};

const LIT2_CARRE_MOINS = {
  id: "lit2-carre-moins", nom: "L'identité (a − b)²", notion: "identites-remarquables", modes: ["saisie"],
  gestesNus: ["IR_CARRE_MOINS"],
  libelles: { DP_OUBLIE: "le double produit oublié", IR_CONFONDUES: "(a − b)² pris pour a² − b²", SIGNE_CARRE: "le carré de −b pris négatif", DP_MOITIE: "le produit pas doublé" },
  tirer(h) { return { a: h.entier(1, 5), b: h.entier(1, 9) }; },
  demarches({ a, b }) {
    return {
      juste: { expression: enExpression(`(${axL(a)})^{2} - 2 \\times ${axL(a)} \\times ${b} + ${b}^{2}`, `(${axG(a)})^2-2*${axG(a)}*${b}+${b}^2`), pourquoi: "(a − b)² = a² − 2ab + b² : le double produit est soustrait, le carré de b est positif." },
      DP_OUBLIE: { expression: enExpression(`(${axL(a)})^{2} + ${b}^{2}`, `(${axG(a)})^2+${b}^2`), nom: "le double produit oublié." },
      IR_CONFONDUES: { expression: enExpression(`(${axL(a)})^{2} - ${b}^{2}`, `(${axG(a)})^2-${b}^2`), nom: "(a − b)² pris pour a² − b²." },
      SIGNE_CARRE: { expression: enExpression(`(${axL(a)})^{2} - 2 \\times ${axL(a)} \\times ${b} - ${b}^{2}`, `(${axG(a)})^2-2*${axG(a)}*${b}-${b}^2`), nom: "le carré de −b pris négatif." },
    };
  },
  construire({ a, b }) {
    return {
      enonce: `Développe et réduis $A = (${poly([a, -b]).latex})^{2}$.`,
      figure: null,
      attendu: nommee(developpee([a * a, -2 * a * b, b * b])),
      erreurs: [
        { code: "IR_CONFONDUES", valeur: developpee([a * a, 0, -b * b]), message: `(a − b)² n'est pas a² − b² : c'est a² − 2ab + b². Il manque le double produit, et le carré de ${b} est positif.` },
        { code: "DP_OUBLIE", valeur: developpee([a * a, 0, b * b]), message: `Tu as écrit a² + b² : il manque le double produit, $-2 \\times ${axL(a)} \\times ${b} = ${axL(-2 * a * b)}$.`, chasse: `Ce calcul écrit a² + b² : il manque le double produit, $-2 \\times ${axL(a)} \\times ${b} = ${axL(-2 * a * b)}$.` },
        { code: "SIGNE_CARRE", valeur: developpee([a * a, -2 * a * b, -b * b]), message: `$(-${b})^{2} = +${b * b}$ : un carré est toujours positif.` },
      ],
    };
  },
};

const LIT2_DIFFERENCE = {
  id: "lit2-difference", nom: "L'identité (a + b)(a − b)", notion: "identites-remarquables", modes: ["saisie"],
  gestesNus: ["IR_DIFF"],
  libelles: { DIFF_SIGNE: "b² ajouté au lieu d'être soustrait", CARRE_COEF: "le coefficient de x pas mis au carré", DOUBLE_PARTIELLE: "des termes croisés en trop" },
  // (ax − b)(ax + b) ou (ax + b)(ax − b), l'ordre tiré au sort.
  tirer(h) { return { a: h.entier(1, 5), b: h.entier(1, 9), moinsDAbord: h.entier(0, 1) === 1 }; },
  demarches({ a, b }) {
    const d = {
      juste: { expression: enExpression(`(${axL(a)})^{2} - ${b}^{2}`, `(${axG(a)})^2-${b}^2`), pourquoi: "(a + b)(a − b) = a² − b² : les termes croisés s'annulent." },
      DIFF_SIGNE: { expression: enExpression(`(${axL(a)})^{2} + ${b}^{2}`, `(${axG(a)})^2+${b}^2`), nom: "b² ajouté au lieu d'être soustrait." },
    };
    if (a >= 2) d.CARRE_COEF = { expression: enExpression(`${a}x^{2} - ${b}^{2}`, `${a}*x^2-${b}^2`), nom: `le carré de ${a}x pris pour ${a}x².` };
    return d;
  },
  construire({ a, b, moinsDAbord }) {
    const P = par(a, b).latex, M = par(a, -b).latex;
    const erreurs = [{ code: "DIFF_SIGNE", valeur: developpee([a * a, 0, b * b]), message: `(a + b)(a − b) = a² − b² : le carré de ${b} se soustrait.` }];
    if (a >= 2) erreurs.push({ code: "CARRE_COEF", valeur: developpee([a, 0, -b * b]), message: `$(${axL(a)})^{2} = ${a * a}x^{2}$, pas $${a}x^{2}$.` });
    return { enonce: `Développe et réduis $A = ${moinsDAbord ? M + P : P + M}$.`, figure: null, attendu: nommee(developpee([a * a, 0, -b * b])), erreurs };
  },
};

const LIT2_FACTEUR = {
  id: "lit2-facteur", nom: "Le facteur commun", notion: "factoriser", modes: ["saisie"], facons: ["trous"],
  gestesNus: ["FACT_COMMUN"],
  libelles: { FACT_RESTE_FAUX: "un seul terme divisé par le facteur commun", FACT_SIGNE: "le signe dans la parenthèse" },
  // kx(px + q), p et q premiers entre eux : l'énoncé est kp x² + kq x.
  tirer(h) {
    for (;;) {
      const k = h.entier(2, 6), p = h.entier(1, 5), q = h.entierSauf(-9, 9, [0]);
      if (pgcd(p, q) === 1) return { k, p, q };
    }
  },
  construire({ k, p, q }) {
    const reste = par(p, q);
    return {
      enonce: `Factorise $B = ${poly([k * p, k * q, 0]).latex}$ le plus possible.`,
      figure: null,
      attendu: nommee(expression(`${k}*x*${reste.giac}`, "factorisee", `${k}x${reste.latex}`), "B"),
      erreurs: [
        { code: "FACT_RESTE_FAUX", valeur: expression(`${k}*x*${par(p, k * q).giac}`, null, `${k}x${par(p, k * q).latex}`), message: `Tu as divisé le premier terme par ${k}x, mais pas le second : $${axL(k * q)} \\div ${k}x = ${q}$.` },
        { code: "FACT_SIGNE", valeur: expression(`${k}*x*${par(p, -q).giac}`, null, `${k}x${par(p, -q).latex}`), message: `Le signe dans la parenthèse : $${k}x \\times ${rel(q)} = ${axL(k * q)}$.` },
      ],
    };
  },
};

const LIT2_FACTEUR_GROUPE = {
  id: "lit2-facteur-groupe", nom: "Un facteur commun entre parenthèses", notion: "factoriser", modes: ["saisie"], facons: ["trous"],
  gestesNus: ["COMPOSE"],
  libelles: { COMPOSE_PRODUIT: "les parenthèses multipliées au lieu d'être ajoutées", COMPOSE_SIGNE: "le signe de la seconde parenthèse oublié" },
  /*
    (x + a)(bx + c) ± (x + a)(dx + e) = (x + a)[(b ± d)x + (c ± e)], puis le facteur commun de la seconde
    parenthèse sorti : 4(x + 2)(x + 1). Jamais une seconde parenthèse réduite à un nombre ni à un multiple
    de x seul.
  */
  tirer(h) {
    for (;;) {
      const a = h.entierSauf(-6, 6, [0]), b = h.entier(1, 4), d = h.entier(1, 4), c = h.entierSauf(-7, 7, [0]), e = h.entierSauf(-7, 7, [0]);
      const moins = h.entier(0, 2) === 0;
      const p = moins ? b - d : b + d, q = moins ? c - e : c + e;
      if (p <= 0 || q === 0 || (moins && c + e === q)) continue;
      return { a, b, c, d, e, moins };
    }
  },
  construire({ a, b, c, d, e, moins }) {
    const p = moins ? b - d : b + d, q = moins ? c - e : c + e, g = pgcd(p, q);
    const commun = par(1, a), P = par(p / g, q / g);
    const attendu = g === 1 ? expression(`${commun.giac}*${P.giac}`, "factorisee", `${commun.latex}${P.latex}`) : expression(`${g}*${commun.giac}*${P.giac}`, "factorisee", `${g}${commun.latex}${P.latex}`);
    const erreurs = [{ code: "COMPOSE_PRODUIT", valeur: expression(`${commun.giac}*${par(b, c).giac}*${par(d, e).giac}`, null, `${commun.latex}${par(b, c).latex}${par(d, e).latex}`), message: `Les deux produits s'ajoutent : $${commun.latex}${par(b, c).latex} ${moins ? "-" : "+"} ${commun.latex}${par(d, e).latex} = ${commun.latex}[${par(b, c).latex} ${moins ? "-" : "+"} ${par(d, e).latex}]$. On ne multiplie pas les parenthèses entre elles.` }];
    if (moins) {
      const faux = par(b - d, c + e);
      erreurs.push({ code: "COMPOSE_SIGNE", valeur: expression(`${commun.giac}*${faux.giac}`, null, `${commun.latex}${faux.latex}`), message: `Dans A − B, tout B change de signe : $-${par(d, e).latex} = ${poly([-d, -e]).latex}$.` });
    }
    return {
      enonce: `Factorise $C = ${commun.latex}${par(b, c).latex} ${moins ? "-" : "+"} ${commun.latex}${par(d, e).latex}$ le plus possible.`,
      figure: null,
      attendu: nommee(attendu, "C"),
      erreurs,
    };
  },
};

const LIT2_FACTORISER_IDENTITE = {
  id: "lit2-factoriser-identite", nom: "Factoriser avec une identité", notion: "identites-remarquables", modes: ["saisie"], facons: ["trous"],
  // La compétence de l'ancienne appli dépend de l'identité tirée (gestesNusDe). Et RECO, « reconnaître
  // une identité » (l'étape p8, 23/12/2026) : factoriser avec une identité, c'est l'avoir reconnue.
  gestesNus: ["IR_DIFF", "IR_CARRE_PLUS", "IR_CARRE_MOINS", "RECO"],
  gestesNusDe: ({ sorte }) => [{ diff: "IR_DIFF", plus: "IR_CARRE_PLUS", moins: "IR_CARRE_MOINS" }[sorte], "RECO"],
  libelles: { IR_CONFONDUES: "a² − b² pris pour (a − b)²", CARRE_COEF: "le coefficient de x² pris pour celui de x", SIGNE_CARRE: "le signe du double produit" },
  // Trois sortes : a²x² − b², a²x² + 2abx + b², a²x² − 2abx + b² ; a et b premiers entre eux, a ≥ 2.
  tirer(h) {
    for (;;) {
      const a = h.entier(2, 5), b = h.entier(1, 9);
      if (pgcd(a, b) === 1) return { sorte: h.choisir(["diff", "plus", "moins"]), a, b };
    }
  },
  construire({ sorte, a, b }) {
    const F = (x, y) => { const p = par(x, y); return p; };
    const carre = (x, y) => expression(`${F(x, y).giac}^2`, null, `${F(x, y).latex}^{2}`);
    if (sorte === "diff") {
      const M = F(a, -b), P = F(a, b);
      return {
        enonce: `Factorise $B = ${poly([a * a, 0, -b * b]).latex}$.`, figure: null,
        attendu: nommee(expression(`${M.giac}*${P.giac}`, "factorisee", `${M.latex}${P.latex}`), "B"),
        erreurs: [
          { code: "IR_CONFONDUES", valeur: carre(a, -b), message: `a² − b² = (a − b)(a + b), pas (a − b)² : $${F(a, -b).latex}^{2}$ redonnerait un double produit.` },
          { code: "CARRE_COEF", valeur: expression(`${F(a * a, -b).giac}*${F(a * a, b).giac}`, null, `${F(a * a, -b).latex}${F(a * a, b).latex}`), message: `$${a * a}x^{2}$ est le carré de $${a}x$, pas de $${a * a}x$.` },
        ],
      };
    }
    const signe = sorte === "plus" ? 1 : -1;
    return {
      enonce: `Factorise $B = ${poly([a * a, signe * 2 * a * b, b * b]).latex}$.`, figure: null,
      attendu: nommee(expression(`${F(a, signe * b).giac}^2`, "factorisee", `${F(a, signe * b).latex}^{2}`), "B"),
      erreurs: [
        { code: "CARRE_COEF", valeur: carre(a * a, signe * b), message: `$${a * a}x^{2}$ est le carré de $${a}x$, pas de $${a * a}x$ : c'est $${F(a, signe * b).latex}^{2}$.` },
        { code: "SIGNE_CARRE", valeur: carre(a, -signe * b), message: sorte === "plus" ? `Le double produit est positif ($+${2 * a * b}x$) : c'est (a + b)², pas (a − b)².` : `Le double produit est négatif ($-${2 * a * b}x$) : c'est (a − b)², pas (a + b)².` },
      ],
    };
  },
};

const LIT2_PRODUIT_NUL = {
  id: "lit2-produit-nul", nom: "L'équation produit nul", notion: "equation-produit-nul", modes: ["saisie"], facons: ["trous"],
  gestesNus: ["PRODUIT_NUL"],
  libelles: { PRODUIT_NUL_SIGNE: "le signe d'une solution", PRODUIT_NUL_COEF: "le coefficient de x pas divisé" },
  // (a₁x − a₁r₁)(a₂x − a₂r₂) = 0 : solutions r₁ et r₂, distinctes, jamais opposées (le signe changé
  // redonnerait les deux bonnes, dans l'autre ordre).
  tirer(h) {
    for (;;) {
      const a1 = h.entier(1, 3), a2 = h.entier(1, 3), r1 = h.entierSauf(-6, 6, [0]), r2 = h.entierSauf(-6, 6, [0]);
      if (r1 === r2 || r1 === -r2) continue;
      return { a1, r1, a2, r2 };
    }
  },
  construire({ a1, r1, a2, r2 }) {
    const solutions = (x, y) => enDesordre(couple(x, y));
    const erreurs = [
      { code: "PRODUIT_NUL_SIGNE", valeur: solutions(-r1, -r2), message: `Si $${poly([a1, -a1 * r1]).latex} = 0$, alors $x = ${r1}$ : le nombre change de signe en passant de l'autre côté.` },
    ];
    const etapes = [];
    if (a1 > 1) etapes.push([a1 * r1, r2, `$${a1}x = ${a1 * r1}$ donc $x = ${r1}$`]);
    if (a2 > 1) etapes.push([r1, a2 * r2, `$${a2}x = ${a2 * r2}$ donc $x = ${r2}$`]);
    for (const [x, y, phrase] of etapes) erreurs.push({ code: "PRODUIT_NUL_COEF", valeur: solutions(x, y), message: `Il reste à diviser par le coefficient de x : ${phrase}.` });
    return {
      enonce: `Résous l'équation $${par(a1, -a1 * r1).latex}${par(a2, -a2 * r2).latex} = 0$.`,
      figure: null,
      attendu: { ...enDesordre(resultat(couple(r1, r2))), ecriture: "solutions" },
      erreurs,
    };
  },
};

/*
  LA FORME CANONIQUE (23/12/2026, PROCHAINE-TRANCHE.md partie B, l'étape p11) : x² + bx + c = (x + p)² + q,
  avec p = b/2 et q = c − p². Le tirage et les trois erreurs de l'ancienne appli (BONUS_CANONIQUE) :
  b au lieu de b/2 (deux variantes), p² pas retranché, le signe de p inversé.
*/
const LIT1_CANONIQUE = {
  id: "lit1-canonique", nom: "La forme canonique", notion: "forme-canonique", modes: ["saisie"], facons: ["trous"],
  gestesNus: ["CANONIQUE"],
  libelles: { CANO_MOITIE: "b au lieu de sa moitié", CANO_CARRE: "p² pas retranché", CANO_SIGNE: "le signe dans la parenthèse" },
  // b pair de −8 à 8 sans 0, c de −9 à 9 : p entier, de −4 à 4 sans 0.
  tirer(h) { return { b: 2 * h.entierSauf(-4, 4, [0]), c: h.entier(-9, 9) }; },
  construire({ b, c }) {
    const p = b / 2, q = c - p * p;
    const dans = `(x ${p < 0 ? "-" : "+"} ${Math.abs(p)})^{2}`;
    const moitie = `Le double produit vaut $${b}x$ : dans la parenthèse, c'est sa moitié, $${p}$.`;
    // Une erreur égale à la bonne réponse ne se nomme pas (b/2 = b n'arrive pas : b ≠ 0) ; deux erreurs
    // égales entre elles non plus : on garde la première.
    const erreurs = [];
    const vues = new Set([`${p};${q}`]);
    for (const [code, x, y, message] of [
      ["CANO_MOITIE", b, c - b * b, moitie],
      ["CANO_MOITIE", b, c, moitie],
      ["CANO_CARRE", p, c, `$${dans}$ fait apparaître $${p * p}$ en trop : il faut le retrancher, $${c} - ${p * p} = ${q}$.`],
      ["CANO_SIGNE", -p, q, `Le signe dans la parenthèse est celui de $${b}x$ : $${dans}$.`],
    ]) {
      if (vues.has(`${x};${y}`)) continue;
      vues.add(`${x};${y}`);
      erreurs.push({ code, valeur: canonique(x, y), message });
    }
    return {
      enonce: `Écris $${poly([1, b, c]).latex}$ sous la forme canonique $(x + p)^{2} + q$ (un nombre négatif se tape avec son moins).`,
      figure: null,
      attendu: resultat(canonique(p, q)),
      erreurs,
    };
  },
};

// Les huit gabarits, dans l'ordre des niveaux de l'ancienne appli.
export const GABARITS_LITTERAL_SECONDE = [LIT2_DOUBLE, LIT2_CARRE_PLUS, LIT2_CARRE_MOINS, LIT2_DIFFERENCE, LIT2_FACTEUR, LIT2_FACTEUR_GROUPE, LIT2_FACTORISER_IDENTITE, LIT2_PRODUIT_NUL];
// Le gabarit de première (23/12/2026), à part : il n'est d'aucun chapitre de seconde, seulement de l'île.
export const GABARITS_LITTERAL_PREMIERE = [LIT1_CANONIQUE];
export const GABARIT_LITTERAL_SECONDE = Object.fromEntries([...GABARITS_LITTERAL_SECONDE, ...GABARITS_LITTERAL_PREMIERE].map((g) => [g.id, g]));
