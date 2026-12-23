/*
  LES GABARITS DE 4e : LE PROGRAMME « QUATRIEME » DE « MA SÉANCE »
  ================================================================
  La séance commune (20 décembre 2026, journal/2026-12-20-seance-commune.md). Saul est en 4e ; Jérôme
  a choisi ce qu'il s'entraîne à faire d'abord : LES PUISSANCES ; LES ÉQUATIONS ET LE CALCUL LITTÉRAL ;
  PYTHAGORE ET LES PROPORTIONS. Quatorze gabarits, dans l'ordre où on les apprend.

  Chaque gabarit suit le moule de gabarits.js (comme vecteurs.js) : tirer(h) → construire(c) →
  { enonce, figure, attendu, erreurs }. La réponse est TAPÉE (jamais un QCM) : modes = ["saisie"].
    - « nombre » : un nombre exact (un entier, une fraction, un décimal, une racine) ;
    - « couple » écrit « affine » : deux nombres, a et b, dans les cases « ☐ x + ☐ » (réduire,
      développer). Le second peut être négatif : « 3x + (−12) », c'est 3x − 12.
  LES ERREURS CONNUES sont celles qu'un élève de 4e fait vraiment : les exposants multipliés au lieu
  d'être ajoutés, un exposant négatif lu comme un nombre négatif, un carré de négatif pris négatif,
  un terme changé de membre sans changer de signe, la racine carrée oubliée, la division par 100
  oubliée… Chacune a son message (« Tu as… »), son message de chasse quand il dit « tu » (« Ce
  calcul… », pour l'élève qui l'a choisi sans l'avoir fait) et son libellé pour le parent.
  UN RÉSULTAT, PAS UN CALCUL : Giac calcule ce qu'on tape ; « 2^5 » passerait pour juste à « Calcule
  2⁵ ». Les réponses sont donc marquées resultat(…) (gabarits.js) : un nombre, entier, décimal ou
  fraction, sans opération. Sauf Pythagore : la réponse y est une racine, √13.
  LES DÉMARCHES (la chasse à l'erreur, ../seance/modes.js) : les gabarits dont la réponse est un
  nombre écrivent leur calcul juste et un calcul par erreur, en arbres (demarches.js) ; un essai
  vérifie que chaque calcul vaut ce qu'il prétend. Les gabarits « affine » et l'écriture scientifique
  n'en ont pas : ils se répondent aux cases seulement (facons = ["trous"]).

  Les NOMS s'affichent en capitales au-dessus de l'exercice : sans formule (« RÉSOUDRE AX + B = C »
  se lisait mal).
  Les identifiants sont posés une fois pour toutes : on en AJOUTE, on n'en renomme jamais (la
  progression de l'enfant range ses réponses sous ces noms). Vérifié par quatrieme.test.js.
*/
import { nombre, fraction, affine, resultat, scientifique, membres } from "./gabarits.js";
import { nb, plus, moins, fois, sur, racine, carre, absolu, valeurDUneExpression } from "./demarches.js";

// ---- Écrire les nombres ----

// Un entier en LaTeX, avec une espace fine tous les trois chiffres : 45000 → « 45\,000 ».
function entierLatex(n) {
  const signe = n < 0 ? "-" : "";
  return signe + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");
}

/*
  Un nombre décimal, écrit à la française en LaTeX : la virgule « {,} », une espace fine tous les
  trois chiffres de la partie entière.
  Reçoit : une fraction num/den dont l'écriture décimale s'arrête (den ne divise que par 2 et 5).
  Renvoie : « 12{,}5 », « 0{,}0045 » (les décimales ne sont pas groupées), « 45\,000 ».
*/
function decimalLatex(num, den) {
  // La fraction simplifiée d'abord : 30000/100 est 300, sans « ,00 » (vu au banc le 20/12/2026).
  const pgcd = (a, b) => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
  const p = pgcd(num, den);
  num /= p; den /= p;
  // k : le plus petit nombre de chiffres après la virgule, tel que den divise 10^k.
  let k = 0;
  while ((10 ** k) % den !== 0) k++;
  const enCentiemes = (num * (10 ** k)) / den;   // un entier : la valeur multipliée par 10^k
  const signe = enCentiemes < 0 ? "-" : "";
  const chiffres = String(Math.abs(enCentiemes)).padStart(k + 1, "0");
  const entiere = chiffres.slice(0, chiffres.length - k);
  const decimales = chiffres.slice(chiffres.length - k);
  return signe + entierLatex(Number(entiere)) + (k > 0 ? "{,}" + decimales : "");
}

// Un nombre relatif dans un calcul : entre parenthèses s'il est négatif, « (-2) ».
const rel = (n) => (n < 0 ? `(${n})` : `${n}`);

/*
  Un terme d'une expression en x : son signe, son coefficient, sa lettre.
  Reçoit : le coefficient (un entier), la lettre (« x », « x^2 » ou « » pour un nombre seul), et vrai
           si c'est le premier terme (pas de « + » devant).
  Renvoie : « 3x », « - 2x », « + 7 », « x^2 », « - x »… ; « » pour un coefficient nul.
*/
function terme(coef, lettre, premier) {
  if (coef === 0) return "";
  const signe = coef < 0 ? (premier ? "-" : " - ") : premier ? "" : " + ";
  const valeur = Math.abs(coef);
  const nombreEcrit = lettre !== "" && valeur === 1 ? "" : String(valeur);
  return signe + nombreEcrit + lettre;
}
// Une expression : la suite de ses termes, [[coef, lettre], …].
function expression(termes) {
  let texte = "";
  for (const [coef, lettre] of termes) texte += terme(coef, lettre, texte === "");
  return texte === "" ? "0" : texte;
}

/*
  LES MORCEAUX D'UNE RÉPONSE « ax + b », POUR LA SALLE D'ARCADE (23 décembre 2026, V2-E·b·1 ; voir
  ../arcade/arcade.js et le crochet « morceaux » décrit dans gabarits.js).
  Reçoit : une réponse affine (affine(a, b) : l'attendu, ou la valeur d'une erreur connue).
  Renvoie : ses termes dans l'ordre où on les écrit, [{ coef: a, lettre: "x" }, { coef: b, lettre: "" }],
            sans les termes nuls (« 5x + 0 » s'écrit « 5x ») ; s'ils le sont tous, le terme constant seul.
  Un coefficient qui n'est pas entier (aucun gabarit d'aujourd'hui n'en donne) n'est pas un morceau
  qu'on sait écrire sur un astéroïde : la liste est alors vide, et l'arcade ne s'en sert pas.
*/
export function termesDUnAffine(reponse) {
  const termes = [{ coef: Number(reponse.x), lettre: "x" }, { coef: Number(reponse.y), lettre: "" }];
  if (!termes.every((t) => Number.isInteger(t.coef))) return [];
  const nonNuls = termes.filter((t) => t.coef !== 0);
  return nonNuls.length > 0 ? nonNuls : [termes[1]];
}

// Un produit répété, a × a × … × a (n fois), en arbre de démarche.
function produitRepete(a, n) {
  let e = nb(a);
  for (let i = 1; i < n; i++) e = fois(e, nb(a));
  return e;
}

// La valeur exacte d'une racine carrée d'entier, comme les gabarits l'écrivent : « 5 », « sqrt(13) ».
const racineDe = (n) => valeurDUneExpression(racine(nb(n)));
// Une démarche qui répond par un nombre.
const enNombre = (valeur) => ({ sorte: "nombre", valeur });

// ---- Les puissances ----

const PUI_VALEUR = {
  id: "pui-valeur", nom: "La valeur d'une puissance", notion: "notation-puissance", modes: ["saisie"],
  libelles: { PRODUIT: "la base multipliée par l'exposant", INVERSE: "la base et l'exposant échangés", ZERO: "un zéro de trop" },
  demarches({ a, n }) {
    return {
      juste: { expression: enNombre(produitRepete(a, n)), pourquoi: "un produit de facteurs égaux à la base, autant de facteurs que l'exposant." },
      PRODUIT: { expression: enNombre(fois(nb(a), nb(n))), nom: "la base multipliée par l'exposant." },
      INVERSE: { expression: enNombre(produitRepete(n, a)), nom: "la base et l'exposant échangés." },
      ZERO: { expression: enNombre(produitRepete(a, n + 1)), nom: "un facteur 10 de trop." },
    };
  },
  tirer(h) {
    const a = h.choisir([2, 3, 4, 5, 10]);
    const n = a === 10 ? h.entier(2, 6) : a === 2 ? h.entier(3, 6) : h.entier(2, 4);
    return { a, n };
  },
  construire({ a, n }) {
    const erreurs = [
      // (Le 23/12/2026, seul le texte a changé : « multiplié par lui-même n fois » ferait n + 1 facteurs ;
      // le cours dit « un produit de n facteurs égaux à a ».)
      { code: "PRODUIT", valeur: nombre(a * n), message: `Tu as multiplié ${a} par ${n}. $${a}^{${n}}$, c'est un produit de ${n} facteurs égaux à ${a}.`, chasse: `Ce calcul multiplie ${a} par ${n}. $${a}^{${n}}$, c'est un produit de ${n} facteurs égaux à ${a}.` },
      { code: "INVERSE", valeur: nombre(n ** a), message: `Tu as calculé $${n}^{${a}}$ : la base et l'exposant sont échangés. La base est ${a}, l'exposant ${n}.`, chasse: `Ce calcul fait $${n}^{${a}}$ : la base et l'exposant sont échangés. La base est ${a}, l'exposant ${n}.` },
    ];
    if (a === 10) erreurs.push({ code: "ZERO", valeur: nombre(10 ** (n + 1)), message: `Un zéro de trop : $10^{${n}}$ s'écrit avec ${n} zéros.` });
    return {
      enonce: `Calcule $${a}^{${n}}$.`,
      figure: null,
      attendu: resultat(nombre(a ** n, entierLatex(a ** n))),
      erreurs,
    };
  },
};

const PUI_DIX_NEGATIF = {
  id: "pui-dix-negatif", nom: "Les puissances de 10 d'exposant négatif", notion: "puissances-de-dix", modes: ["saisie"],
  libelles: { NEGATIF: "un exposant négatif lu comme un nombre négatif", ZERO_DE_TROP: "un zéro de trop", ZERO_DE_MOINS: "un zéro de moins" },
  demarches({ n }) {
    const d = {
      juste: { expression: enNombre(sur(nb(1), produitRepete(10, n))), pourquoi: "un exposant négatif, c'est un sur 10 multiplié par lui-même." },
      NEGATIF: { expression: enNombre(fois(nb(-1), produitRepete(10, n))), nom: "le signe moins de l'exposant mis devant le nombre." },
      ZERO_DE_TROP: { expression: enNombre(sur(nb(1), produitRepete(10, n + 1))), nom: "un facteur 10 de trop." },
    };
    if (n >= 2) d.ZERO_DE_MOINS = { expression: enNombre(sur(nb(1), produitRepete(10, n - 1))), nom: "un facteur 10 de moins." };
    return d;
  },
  tirer(h) { return { n: h.entier(1, 5) }; },
  construire({ n }) {
    const erreurs = [
      { code: "NEGATIF", valeur: nombre(-(10 ** n)), message: `Un exposant négatif ne rend pas le nombre négatif : $10^{-${n}} = \\frac{1}{10^{${n}}}$, un nombre plus petit que 1.` },
      { code: "ZERO_DE_TROP", valeur: nombre(fraction(1, 10 ** (n + 1))), message: `Un zéro de trop : dans $10^{-${n}}$, le 1 est au rang ${n} après la virgule.` },
    ];
    if (n >= 2) erreurs.push({ code: "ZERO_DE_MOINS", valeur: nombre(fraction(1, 10 ** (n - 1))), message: `Un zéro de moins : dans $10^{-${n}}$, le 1 est au rang ${n} après la virgule.` });
    return {
      enonce: `Écris $10^{-${n}}$ en nombre décimal.`,
      figure: null,
      attendu: resultat(nombre(fraction(1, 10 ** n), decimalLatex(1, 10 ** n))),
      erreurs,
    };
  },
};

const PUI_PRODUIT = {
  id: "pui-produit", nom: "Le produit de deux puissances de 10", notion: "regles-puissances", modes: ["saisie"],
  libelles: { PRODUIT: "les exposants multipliés", SOUSTRACTION: "les exposants soustraits" },
  demarches({ m, n }) {
    return {
      juste: { expression: enNombre(plus(nb(m), nb(n))), pourquoi: "pour un produit de puissances de 10, on ajoute les exposants." },
      PRODUIT: { expression: enNombre(fois(nb(m), nb(n))), nom: "les exposants multipliés." },
      SOUSTRACTION: { expression: enNombre(moins(nb(m), nb(n))), nom: "les exposants soustraits, comme pour un quotient." },
    };
  },
  tirer(h) { return { m: h.entierSauf(-4, 6, [0, 1]), n: h.entierSauf(-4, 6, [0, 1]) }; },
  construire({ m, n }) {
    return {
      enonce: `Complète : $10^{${m}} \\times 10^{${n}} = 10^{\\ldots}$. Quel est l'exposant ?`,
      figure: null,
      attendu: resultat(nombre(m + n)),
      erreurs: [
        { code: "PRODUIT", valeur: nombre(m * n), message: `Tu as multiplié les exposants. Pour un produit de puissances de 10, on les ajoute : $${m} + ${rel(n)}$.`, chasse: `Ce calcul multiplie les exposants. Pour un produit de puissances de 10, on les ajoute : $${m} + ${rel(n)}$.` },
        { code: "SOUSTRACTION", valeur: nombre(m - n), message: `Tu as soustrait les exposants : c'est la règle d'un quotient. Pour un produit, on les ajoute.`, chasse: `Ce calcul soustrait les exposants : c'est la règle d'un quotient. Pour un produit, on les ajoute.` },
      ],
    };
  },
};

const PUI_QUOTIENT = {
  id: "pui-quotient", nom: "Le quotient de deux puissances de 10", notion: "regles-puissances", modes: ["saisie"],
  libelles: { ADDITION: "les exposants ajoutés", INVERSE: "le bas moins le haut", DIVISION: "les exposants divisés" },
  demarches({ m, n }) {
    const d = {
      juste: { expression: enNombre(moins(nb(m), nb(n))), pourquoi: "pour un quotient de puissances de 10, l'exposant du haut moins celui du bas." },
      ADDITION: { expression: enNombre(plus(nb(m), nb(n))), nom: "les exposants ajoutés, comme pour un produit." },
      INVERSE: { expression: enNombre(moins(nb(n), nb(m))), nom: "l'exposant du bas moins celui du haut." },
    };
    if (m % n === 0) d.DIVISION = { expression: enNombre(sur(nb(m), nb(n))), nom: "les exposants divisés." };
    return d;
  },
  tirer(h) {
    const m = h.entierSauf(-3, 8, [0, 1]);
    return { m, n: h.entierSauf(-3, 6, [0, 1, m]) };
  },
  construire({ m, n }) {
    const erreurs = [
      { code: "ADDITION", valeur: nombre(m + n), message: `Tu as ajouté les exposants : c'est la règle d'un produit. Pour un quotient, on soustrait : $${m} - ${rel(n)}$.`, chasse: `Ce calcul ajoute les exposants : c'est la règle d'un produit. Pour un quotient, on soustrait : $${m} - ${rel(n)}$.` },
      { code: "INVERSE", valeur: nombre(n - m), message: `Tu as fait l'exposant du bas moins celui du haut. C'est le haut moins le bas : $${m} - ${rel(n)}$.`, chasse: `Ce calcul fait l'exposant du bas moins celui du haut. C'est le haut moins le bas : $${m} - ${rel(n)}$.` },
    ];
    if (m % n === 0) erreurs.push({ code: "DIVISION", valeur: nombre(m / n), message: `Tu as divisé les exposants. Pour un quotient de puissances, on les soustrait.`, chasse: `Ce calcul divise les exposants. Pour un quotient de puissances, on les soustrait.` });
    return {
      enonce: `Complète : $\\dfrac{10^{${m}}}{10^{${n}}} = 10^{\\ldots}$. Quel est l'exposant ?`,
      figure: null,
      attendu: resultat(nombre(m - n)),
      erreurs,
    };
  },
};

const PUI_SCIENTIFIQUE = {
  id: "pui-scientifique", nom: "L'écriture scientifique", notion: "ecriture-scientifique", modes: ["saisie"], facons: ["trous"],
  libelles: { ZEROS: "les zéros comptés au lieu des rangs", CHIFFRES: "les chiffres comptés au lieu des rangs", SIGNE: "le signe de l'exposant oublié" },
  tirer(h) {
    // La mantisse a deux chiffres, le second non nul : 4,5 ; 3,2 ; 7,1… ; l'exposant, de −4 à −1 ou de 2 à 6.
    return { mantisse: h.entier(1, 9) * 10 + h.entier(1, 9), e: h.choisir([-4, -3, -2, -1, 2, 3, 4, 5, 6]) };
  },
  construire({ mantisse, e }) {
    // Le nombre vaut mantisse × 10^(e − 1) : 45 × 10^3 = 45 000 = 4,5 × 10^4.
    const ecrit = e - 1 >= 0 ? entierLatex(mantisse * 10 ** (e - 1)) : decimalLatex(mantisse, 10 ** (1 - e));
    const m = `${Math.floor(mantisse / 10)}{,}${mantisse % 10}`;
    const erreurs = e > 0
      ? [
          { code: "ZEROS", valeur: nombre(e - 1), message: `Tu as compté les zéros. L'exposant dit de combien de rangs la virgule se déplace : de ${m.replace("{,}", ",")} à ce nombre, ${e} rangs.` },
          { code: "CHIFFRES", valeur: nombre(e + 1), message: `Tu as compté les chiffres. L'exposant dit de combien de rangs la virgule se déplace : ${e} rangs.` },
        ]
      : [
          { code: "SIGNE", valeur: nombre(-e), message: `Ce nombre est plus petit que 1 : son exposant est négatif, $10^{${e}}$.` },
          { code: "ZEROS", valeur: nombre(e + 1), message: `Un rang de moins : la virgule se déplace de ${-e} rangs vers la droite pour arriver à ${m.replace("{,}", ",")}.` },
        ];
    return {
      enonce: `Complète l'écriture scientifique : $${ecrit} = ${m} \\times 10^{\\ldots}$. Quel est l'exposant ?`,
      figure: null,
      attendu: resultat(nombre(e)),
      erreurs,
    };
  },
};

// ---- Le calcul littéral et les équations ----

const LIT_VALEUR = {
  id: "lit-valeur", nom: "Calculer une expression pour une valeur de x", notion: "expression-litterale", modes: ["saisie"],
  libelles: { CARRE: "le carré d'un nombre négatif pris négatif", SIGNE: "une erreur de signe dans le produit", DOUBLE: "(ax)² au lieu de a × x²" },
  demarches({ a, b, c, x }) {
    const fin = (premier) => plus(plus(premier, fois(nb(b), nb(x))), nb(c));
    const d = {
      juste: { expression: enNombre(fin(fois(nb(a), carre(nb(x))))), pourquoi: "on remplace x par sa valeur, entre parenthèses, et le carré passe avant la multiplication." },
      CARRE: { expression: enNombre(fin(fois(nb(a), nb(-(x * x))))), nom: `le carré de ${x} pris négatif.` },
      SIGNE: { expression: enNombre(plus(plus(fois(nb(a), carre(nb(x))), nb(-(b * x))), nb(c))), nom: "le produit des deux négatifs pris négatif." },
    };
    if (a !== 1) d.DOUBLE = { expression: enNombre(fin(carre(fois(nb(a), nb(x))))), nom: `le carré de ${a} × x, au lieu de ${a} fois le carré de x.` };
    return d;
  },
  tirer(h) {
    return { a: h.entier(1, 4), b: h.entierSauf(-6, 6, [0]), c: h.entier(-9, 9), x: h.entier(-4, -1) };
  },
  construire({ a, b, c, x }) {
    const erreurs = [
      { code: "CARRE", valeur: nombre(-a * x * x + b * x + c), message: `Tu as pris $(${x})^2$ pour $${-(x * x)}$. Le carré d'un nombre négatif est positif : $(${x})^2 = ${x * x}$.`, chasse: `Ce calcul prend $(${x})^2$ pour $${-(x * x)}$. Le carré d'un nombre négatif est positif : $(${x})^2 = ${x * x}$.` },
      { code: "SIGNE", valeur: nombre(a * x * x - b * x + c), message: `Une erreur de signe : $${b} \\times (${x}) = ${b * x}$.`, chasse: `Ce calcul se trompe de signe : $${b} \\times (${x}) = ${b * x}$.` },
    ];
    if (a !== 1) erreurs.push({ code: "DOUBLE", valeur: nombre((a * x) ** 2 + b * x + c), message: `Tu as élevé $${a} \\times (${x})$ au carré. Seul x est au carré : $${a}x^2 = ${a} \\times (${x})^2$.`, chasse: `Ce calcul élève $${a} \\times (${x})$ au carré. Seul x est au carré : $${a}x^2 = ${a} \\times (${x})^2$.` });
    return {
      enonce: `Calcule $A = ${expression([[a, "x^2"], [b, "x"], [c, ""]])}$ pour $x = ${x}$.`,
      figure: null,
      attendu: resultat(nombre(a * x * x + b * x + c)),
      erreurs,
    };
  },
};

const LIT_REDUIRE = {
  id: "lit-reduire", nom: "Réduire une expression", notion: "expression-litterale", modes: ["saisie"], facons: ["trous"],
  libelles: { SIGNE: "le signe d'un terme en x oublié", MELANGE: "les x et les nombres seuls mélangés" },
  tirer(h) {
    const p = h.entier(2, 9);
    return { p, q: h.entierSauf(-9, 9, [0]), r: h.entierSauf(-9, 9, [0, -p]), s: h.entierSauf(-9, 9, [0]) };
  },
  construire({ p, q, r, s }) {
    const erreurs = [
      { code: "MELANGE", valeur: affine(p + q + r + s, 0), message: "Tu as mélangé les x et les nombres seuls. On ajoute les x entre eux, puis les nombres seuls entre eux." },
    ];
    if (r < 0) erreurs.push({ code: "SIGNE", valeur: affine(p - r, q + s), message: `Le signe devant $${terme(-r, "x", true)}$ va avec lui : $${terme(p, "x", true)}${terme(r, "x", false)} = ${terme(p + r, "x", true)}$.` });
    // (Le texte seul a changé le 23/12/2026 : « x » et « −x », plus « 1x » ni « −1x » ; ni le code ni la valeur.)
    return {
      enonce: `Réduis $A = ${expression([[p, "x"], [q, ""], [r, "x"], [s, ""]])}$. Écris-la sous la forme $ax + b$ (b peut être négatif).`,
      figure: null,
      attendu: resultat(affine(p + r, q + s)),
      erreurs,
    };
  },
  // La salle d'arcade (23/12/2026) : les termes de la réponse réduite, ou d'une erreur connue.
  morceaux(c, reponse = LIT_REDUIRE.construire(c).attendu) { return termesDUnAffine(reponse); },
};

const LIT_DEVELOPPER = {
  id: "lit-developper", nom: "Développer une expression", notion: "expression-litterale", modes: ["saisie"], facons: ["trous"],
  // L'île « Les parenthèses » dans le jeu (23/12/2026) : la réponse avance aussi la distributivité de
  // l'ancienne appli (DIST, l'étape p1), et le signe devant la parenthèse (SIGNE, p2) quand k est négatif.
  gestesNus: ["DIST", "SIGNE"],
  gestesNusDe: ({ k }) => (k < 0 ? ["DIST", "SIGNE"] : ["DIST"]),
  libelles: { OUBLI: "le second terme pas multiplié", SIGNE: "une erreur de signe", ADDITION: "k ajouté au lieu d'être multiplié" },
  tirer(h) { return { k: h.entierSauf(-9, 9, [0, 1, -1]), a: h.entierSauf(-9, 9, [0]) }; },
  construire({ k, a }) {
    return {
      enonce: `Développe et réduis $A = ${k}(${expression([[1, "x"], [a, ""]])})$. Écris-la sous la forme $ax + b$ (b peut être négatif).`,
      figure: null,
      attendu: resultat(affine(k, k * a)),
      erreurs: [
        { code: "OUBLI", valeur: affine(k, a), message: `Tu n'as multiplié que x par ${k}. Le ${k} multiplie chaque terme de la parenthèse : $${k} \\times ${rel(a)} = ${k * a}$.` },
        { code: "SIGNE", valeur: affine(k, -k * a), message: `Une erreur de signe : $${k} \\times ${rel(a)} = ${k * a}$.` },
        { code: "ADDITION", valeur: affine(k, k + a), message: `Tu as ajouté ${k} et ${a}. Développer, c'est multiplier : $${k} \\times ${rel(a)} = ${k * a}$.` },
      ],
    };
  },
  // La salle d'arcade (23/12/2026) : les termes du développement, ou d'une erreur connue.
  morceaux(c, reponse = LIT_DEVELOPPER.construire(c).attendu) { return termesDUnAffine(reponse); },
};

const EQ_PREMIER_DEGRE = {
  id: "eq-premier-degre", nom: "Résoudre une équation", notion: "equation-premier-degre", modes: ["saisie"],
  libelles: { TRANSPOSE: "un nombre changé de membre sans changer de signe", MULTIPLIE: "multiplié par a au lieu de diviser", SOUSTRAIT: "a soustrait au lieu de diviser" },
  demarches({ a, b, c }) {
    return {
      juste: { expression: enNombre(sur(moins(nb(c), nb(b)), nb(a))), pourquoi: "on enlève le nombre seul des deux côtés, puis on divise par le nombre devant x." },
      TRANSPOSE: { expression: enNombre(sur(plus(nb(c), nb(b)), nb(a))), nom: "le nombre seul passé de l'autre côté sans changer de signe." },
      MULTIPLIE: { expression: enNombre(fois(moins(nb(c), nb(b)), nb(a))), nom: "multiplié par le nombre devant x au lieu de diviser." },
      SOUSTRAIT: { expression: enNombre(moins(moins(nb(c), nb(b)), nb(a))), nom: "le nombre devant x soustrait au lieu de diviser." },
    };
  },
  tirer(h) {
    const a = h.entierSauf(-9, 9, [0, 1, -1]), x = h.entier(-9, 9), b = h.entierSauf(-9, 9, [0]);
    return { a, b, c: a * x + b };
  },
  construire({ a, b, c }) {
    const x = (c - b) / a;
    const etape = `$${a}x = ${c} - ${rel(b)} = ${c - b}$`;
    return {
      enonce: `Résous l'équation $${expression([[a, "x"], [b, ""]])} = ${c}$. Quelle est la valeur de $x$ ?`,
      figure: null,
      attendu: resultat(nombre(x)),
      erreurs: [
        { code: "TRANSPOSE", valeur: nombre(fraction(c + b, a)), message: `Quand ${b} change de membre, il change de signe : ${etape}.`, chasse: `Dans ce calcul, ${b} change de membre sans changer de signe : ${etape}.` },
        { code: "MULTIPLIE", valeur: nombre((c - b) * a), message: `Tu as multiplié par ${a}. Pour isoler x, on divise par ${a}.`, chasse: `Ce calcul multiplie par ${a}. Pour isoler x, on divise par ${a}.` },
        { code: "SOUSTRAIT", valeur: nombre(c - b - a), message: `Tu as soustrait ${a}. $${a}x$, c'est ${a} fois x : on divise par ${a}.`, chasse: `Ce calcul soustrait ${a}. $${a}x$, c'est ${a} fois x : on divise par ${a}.` },
      ],
    };
  },
};

const EQ_DEUX_MEMBRES = {
  id: "eq-deux-membres", nom: "Une équation, des x des deux côtés", notion: "equation-premier-degre", modes: ["saisie"],
  libelles: { SIGNE_X: "un terme en x changé de membre sans changer de signe", SIGNE_NOMBRE: "un nombre changé de membre sans changer de signe", INVERSE: "la division à l'envers" },
  demarches({ a, b, c, d }) {
    const r = {
      juste: { expression: enNombre(sur(moins(nb(d), nb(b)), moins(nb(a), nb(c)))), pourquoi: "les x d'un côté, les nombres de l'autre, en changeant de signe ce qui change de membre ; puis on divise." },
      SIGNE_NOMBRE: { expression: enNombre(sur(plus(nb(d), nb(b)), moins(nb(a), nb(c)))), nom: "le nombre seul de gauche passé à droite sans changer de signe." },
    };
    if (a + c !== 0) r.SIGNE_X = { expression: enNombre(sur(moins(nb(d), nb(b)), plus(nb(a), nb(c)))), nom: "les x de droite passés à gauche sans changer de signe." };
    if (d !== b) r.INVERSE = { expression: enNombre(sur(moins(nb(a), nb(c)), moins(nb(d), nb(b)))), nom: "la division faite à l'envers." };
    return r;
  },
  tirer(h) {
    const a = h.entier(2, 9), c = h.entierSauf(-5, 9, [0, a]), x = h.entierSauf(-6, 6, [0]), b = h.entier(-9, 9);
    return { a, b, c, d: (a - c) * x + b };
  },
  construire({ a, b, c, d }) {
    const x = (d - b) / (a - c);
    const erreurs = [
      { code: "SIGNE_NOMBRE", valeur: nombre(fraction(d + b, a - c)), message: `Quand ${b} change de membre, il change de signe : $${a - c}x = ${d} - ${rel(b)}$.`, chasse: `Dans ce calcul, ${b} change de membre sans changer de signe : $${a - c}x = ${d} - ${rel(b)}$.` },
    ];
    if (a + c !== 0) erreurs.push({ code: "SIGNE_X", valeur: nombre(fraction(d - b, a + c)), message: `Quand $${c}x$ change de membre, il change de signe : $${a}x - ${rel(c)}x = ${a - c}x$.`, chasse: `Dans ce calcul, $${c}x$ change de membre sans changer de signe : $${a}x - ${rel(c)}x = ${a - c}x$.` });
    if (d !== b) erreurs.push({ code: "INVERSE", valeur: nombre(fraction(a - c, d - b)), message: `Tu as divisé à l'envers : de $${a - c}x = ${d - b}$, on tire $x = \\frac{${d - b}}{${a - c}}$.`, chasse: `Ce calcul divise à l'envers : de $${a - c}x = ${d - b}$, on tire $x = \\frac{${d - b}}{${a - c}}$.` });
    return {
      enonce: `Résous l'équation $${expression([[a, "x"], [b, ""]])} = ${expression([[c, "x"], [d, ""]])}$. Quelle est la valeur de $x$ ?`,
      figure: null,
      attendu: resultat(nombre(x)),
      erreurs,
    };
  },
};

// ---- Pythagore et les proportions ----

const PYTH_HYPOTENUSE = {
  id: "pyth-hypotenuse", nom: "Pythagore : l'hypoténuse", notion: "theoreme-pythagore", modes: ["saisie"],
  // La progression continue (23/12/2026, PROCHAINE-TRANCHE.md § 3) : la réponse avance aussi le geste de
  // géométrie de l'ancienne appli, en forme nue (des longueurs, pas des grandeurs physiques).
  gestesNus: ["G_PYTHA_HYPOTENUSE"],
  libelles: { SOMME: "les longueurs ajoutées, pas leurs carrés", RACINE: "la racine carrée oubliée", DIFFERENCE: "une différence de carrés au lieu d'une somme" },
  demarches({ a, b }) {
    const d = {
      juste: { expression: enNombre(racine(plus(carre(nb(a)), carre(nb(b))))), pourquoi: "le carré de l'hypoténuse est la somme des carrés des deux autres côtés." },
      SOMME: { expression: enNombre(plus(nb(a), nb(b))), nom: "les longueurs ajoutées, pas leurs carrés." },
      RACINE: { expression: enNombre(plus(carre(nb(a)), carre(nb(b)))), nom: "la racine carrée oubliée : c'est BC² et pas BC." },
    };
    if (a !== b) d.DIFFERENCE = { expression: enNombre(racine(absolu(moins(carre(nb(a)), carre(nb(b)))))), nom: "une différence de carrés au lieu d'une somme." };
    return d;
  },
  tirer(h) { return { a: h.entier(2, 12), b: h.entier(2, 12) }; },
  construire({ a, b }) {
    const erreurs = [
      { code: "SOMME", valeur: nombre(a + b), message: "Tu as ajouté les longueurs. Pythagore ajoute leurs carrés : $BC^2 = AB^2 + AC^2$.", chasse: "Ce calcul ajoute les longueurs. Pythagore ajoute leurs carrés : $BC^2 = AB^2 + AC^2$." },
      { code: "RACINE", valeur: nombre(a * a + b * b), message: `Tu as trouvé $BC^2 = ${a * a + b * b}$. Il reste à prendre la racine carrée.`, chasse: `Ce calcul s'arrête à $BC^2 = ${a * a + b * b}$. Il reste à prendre la racine carrée.` },
    ];
    if (a !== b) erreurs.push({ code: "DIFFERENCE", valeur: nombre(racineDe(Math.abs(a * a - b * b))), message: "BC est l'hypoténuse : son carré est la somme des deux autres carrés, pas leur différence." });
    return {
      enonce: `Le triangle $ABC$ est rectangle en $A$, avec $AB = ${a}$ cm et $AC = ${b}$ cm. Calcule $BC$ en cm, en valeur exacte.`,
      figure: null,
      attendu: nombre(racineDe(a * a + b * b)),
      erreurs,
    };
  },
};

const PYTH_COTE = {
  id: "pyth-cote", nom: "Pythagore : un côté de l'angle droit", notion: "theoreme-pythagore", modes: ["saisie"],
  // La progression continue (23/12/2026, PROCHAINE-TRANCHE.md § 3) : la réponse avance aussi le geste de
  // géométrie de l'ancienne appli, en forme nue (des longueurs, pas des grandeurs physiques).
  gestesNus: ["G_PYTHA_COTE"],
  libelles: { SOMME: "une somme de carrés au lieu d'une différence", RACINE: "la racine carrée oubliée", DIFFERENCE: "les longueurs soustraites, pas leurs carrés" },
  demarches({ a, c }) {
    return {
      juste: { expression: enNombre(racine(moins(carre(nb(c)), carre(nb(a))))), pourquoi: "le carré d'un côté de l'angle droit est le carré de l'hypoténuse moins le carré de l'autre côté." },
      SOMME: { expression: enNombre(racine(plus(carre(nb(c)), carre(nb(a))))), nom: "une somme de carrés au lieu d'une différence." },
      RACINE: { expression: enNombre(moins(carre(nb(c)), carre(nb(a)))), nom: "la racine carrée oubliée : c'est AC² et pas AC." },
      DIFFERENCE: { expression: enNombre(moins(nb(c), nb(a))), nom: "les longueurs soustraites, pas leurs carrés." },
    };
  },
  tirer(h) { const a = h.entier(2, 10); return { a, c: h.entier(a + 1, a + 8) }; },
  construire({ a, c }) {
    return {
      enonce: `Le triangle $ABC$ est rectangle en $A$, avec $BC = ${c}$ cm et $AB = ${a}$ cm. Calcule $AC$ en cm, en valeur exacte.`,
      figure: null,
      attendu: nombre(racineDe(c * c - a * a)),
      erreurs: [
        { code: "SOMME", valeur: nombre(racineDe(c * c + a * a)), message: "BC est l'hypoténuse : $AC^2 = BC^2 - AB^2$, une différence." },
        { code: "RACINE", valeur: nombre(c * c - a * a), message: `Tu as trouvé $AC^2 = ${c * c - a * a}$. Il reste à prendre la racine carrée.`, chasse: `Ce calcul s'arrête à $AC^2 = ${c * c - a * a}$. Il reste à prendre la racine carrée.` },
        { code: "DIFFERENCE", valeur: nombre(c - a), message: "Tu as soustrait les longueurs. Pythagore soustrait leurs carrés : $AC^2 = BC^2 - AB^2$.", chasse: "Ce calcul soustrait les longueurs. Pythagore soustrait leurs carrés : $AC^2 = BC^2 - AB^2$." },
      ],
    };
  },
};

// Les situations de la quatrième proportionnelle : une quantité, un prix ou une longueur qui suit.
const SITUATIONS = [
  { quoi: "cahiers", combien: "coûtent", unite: "€" },
  { quoi: "kilos de pommes", combien: "coûtent", unite: "€" },
  { quoi: "tours de piste", combien: "font", unite: "km" },
  { quoi: "paquets de farine", combien: "pèsent", unite: "kg" },
];

const PROP_QUATRIEME = {
  id: "prop-quatrieme", nom: "La quatrième proportionnelle", notion: "proportionnalite", modes: ["saisie"],
  libelles: { ADDITIF: "un écart ajouté au lieu d'un rapport", INVERSE: "le rapport pris à l'envers" },
  demarches({ n1, p1, n2 }) {
    return {
      juste: { expression: enNombre(sur(fois(nb(p1), nb(n2)), nb(n1))), pourquoi: "la valeur pour un, multipliée par la quantité voulue : un produit en croix." },
      ADDITIF: { expression: enNombre(plus(nb(p1), moins(nb(n2), nb(n1)))), nom: "l'écart des quantités ajouté à la valeur connue." },
      INVERSE: { expression: enNombre(sur(fois(nb(n1), nb(n2)), nb(p1))), nom: "le rapport pris à l'envers." },
    };
  },
  tirer(h) {
    // n1 vaut 2, 4 ou 5 : la réponse a au plus deux chiffres après la virgule.
    const n1 = h.choisir([2, 4, 5]);
    return { s: h.entier(0, SITUATIONS.length - 1), n1, p1: h.entier(3, 20), n2: h.entierSauf(3, 12, [n1]) };
  },
  construire({ s, n1, p1, n2 }) {
    const { quoi, combien, unite } = SITUATIONS[s];
    return {
      enonce: `${n1} ${quoi} ${combien} ${p1} ${unite}. Combien ${combien} ${n2} ${quoi}, en ${unite} ?`,
      figure: null,
      attendu: resultat(nombre(fraction(p1 * n2, n1), decimalLatex(p1 * n2, n1))),
      erreurs: [
        { code: "ADDITIF", valeur: nombre(p1 + n2 - n1), message: `Tu as ajouté l'écart des quantités. En proportionnalité, on multiplie : $\\frac{${p1} \\times ${n2}}{${n1}}$.`, chasse: `Ce calcul ajoute l'écart des quantités. En proportionnalité, on multiplie : $\\frac{${p1} \\times ${n2}}{${n1}}$.` },
        { code: "INVERSE", valeur: nombre(fraction(n1 * n2, p1)), message: `Le rapport est à l'envers : pour un, c'est $\\frac{${p1}}{${n1}}$, pas $\\frac{${n1}}{${p1}}$.` },
      ],
    };
  },
};

const PROP_POURCENTAGE = {
  id: "prop-pourcentage", nom: "Appliquer un pourcentage", notion: "pourcentage", modes: ["saisie"],
  libelles: { PRODUIT: "la division par 100 oubliée", SOUSTRACTION: "t soustrait au lieu de prendre t %" },
  demarches({ t, n }) {
    return {
      juste: { expression: enNombre(sur(fois(nb(t), nb(n)), nb(100))), pourquoi: "un pourcentage, ce sont des centièmes : on multiplie, puis on divise par 100." },
      PRODUIT: { expression: enNombre(fois(nb(t), nb(n))), nom: "la division par 100 oubliée." },
      SOUSTRACTION: { expression: enNombre(moins(nb(n), nb(t))), nom: "le pourcentage soustrait du nombre." },
    };
  },
  tirer(h) { return { t: h.choisir([5, 10, 15, 20, 25, 30, 40, 50, 75]), n: 20 * h.entier(1, 20) }; },
  construire({ t, n }) {
    return {
      enonce: `Calcule $${t}\\,\\%$ de $${entierLatex(n)}$.`,
      figure: null,
      attendu: resultat(nombre(fraction(t * n, 100), decimalLatex(t * n, 100))),
      erreurs: [
        { code: "PRODUIT", valeur: nombre(t * n), message: `Tu as oublié de diviser par 100 : $${t}\\,\\%$ de ${n}, c'est $\\frac{${t}}{100} \\times ${n}$.`, chasse: `Ce calcul oublie de diviser par 100 : $${t}\\,\\%$ de ${n}, c'est $\\frac{${t}}{100} \\times ${n}$.` },
        { code: "SOUSTRACTION", valeur: nombre(n - t), message: `Prendre $${t}\\,\\%$, ce n'est pas enlever ${t} : c'est $\\frac{${t}}{100} \\times ${n}$.` },
      ],
    };
  },
};

// =====================================================================================================
// L'ENTRAÎNEMENT DE 4e, LOT 1 (23 décembre 2026, PROCHAINE-TRANCHE.md ; ENTRAINEMENT-4E-MATHS.md § 3 B
// et H ; journal/2026-12-23-4e-puissances.md). Saul a commencé les puissances et fini Pythagore : cinq
// gabarits de puissances, réglés sur son cours, et la réciproque de Pythagore pour le rappel. Ils ne
// sont pas dans le programme « quatrieme » (il garde ses quatorze) : ce sont les chapitres de la 4e qui
// les prennent (../seance/programmes.js, « 4e-puissances », « 4e-triangles »).
// =====================================================================================================

// Un exposant en LaTeX, avec le vrai moins : 10^{-6}.
const exposant = (n) => `^{${n}}`;

const PUI_BASE_NEGATIVE = {
  id: "pui-base-negative", nom: "Une puissance d'un nombre négatif", notion: "notation-puissance", modes: ["saisie"],
  libelles: { SIGNE: "le signe du résultat", PRODUIT: "la base multipliée par l'exposant", "SANS-PARENTHESES": "−a^n lu (−a)^n" },
  /*
    Deux écritures : « (−2)^5 », la base négative entre parenthèses (le signe suit la parité de
    l'exposant), et « −3^4 », le moins devant une puissance (l'exposant pair seulement : c'est là que
    −3⁴ = −81 et (−3)⁴ = 81 diffèrent ; impair, les deux écritures valent la même chose).
  */
  tirer(h) {
    const parentheses = h.entier(0, 2) > 0;   // deux fois sur trois, les parenthèses
    let a, n;
    do { a = h.entier(2, 5); n = parentheses ? h.entier(2, 5) : h.choisir([2, 4]); } while ((a === 2 && n === 2) || a ** n > 1000);
    return { a, n, parentheses };
  },
  demarches({ a, n, parentheses }) {
    const juste = parentheses ? produitRepete(-a, n) : fois(nb(-1), produitRepete(a, n));
    const d = { juste: { expression: enNombre(juste), pourquoi: parentheses ? `un produit de ${n} facteurs égaux à −${a} : le signe dépend de la parité de l'exposant.` : `l'exposant ne porte que sur ${a} : on calcule ${a}^${n}, puis on met le moins devant.` } };
    if (parentheses) {
      d.SIGNE = { expression: enNombre(n % 2 === 0 ? fois(nb(-1), produitRepete(a, n)) : produitRepete(a, n)), nom: "le signe du résultat changé." };
    } else {
      d["SANS-PARENTHESES"] = { expression: enNombre(produitRepete(-a, n)), nom: `−${a}^${n} lu comme (−${a})^${n}.` };
    }
    d.PRODUIT = { expression: enNombre(fois(nb(-a), nb(n))), nom: "la base multipliée par l'exposant." };
    return d;
  },
  construire({ a, n, parentheses }) {
    const v = parentheses ? (-a) ** n : -(a ** n);
    const ecrit = parentheses ? `(-${a})${exposant(n)}` : `-${a}${exposant(n)}`;
    const erreurs = [];
    if (!parentheses) erreurs.push({ code: "SANS-PARENTHESES", valeur: nombre(a ** n), message: `Sans parenthèses, l'exposant ne porte que sur ${a} : $-${a}^{${n}} = -(${a}^{${n}}) = ${v}$. C'est $(-${a})^{${n}}$ qui vaut ${a ** n}.`, chasse: `Ce calcul lit $-${a}^{${n}}$ comme $(-${a})^{${n}}$. Sans parenthèses, l'exposant ne porte que sur ${a} : $-${a}^{${n}} = ${v}$.` });
    erreurs.push({ code: "SIGNE", valeur: nombre(-v), message: parentheses ? `Le signe : $(-${a})^{${n}}$ est un produit de ${n} facteurs négatifs. ${n % 2 === 0 ? "Un nombre pair de facteurs négatifs donne un résultat positif." : "Un nombre impair de facteurs négatifs donne un résultat négatif."}` : `Le signe : le moins devant $${a}^{${n}}$ reste devant, $-${a}^{${n}} = ${v}$.` });
    erreurs.push({ code: "PRODUIT", valeur: nombre(-a * n), message: `Tu as multiplié −${a} par ${n}. $${ecrit}$ n'est pas −${a} × ${n} : c'est un produit de ${n} facteurs.`, chasse: `Ce calcul multiplie −${a} par ${n}. $${ecrit}$ n'est pas −${a} × ${n} : c'est un produit de ${n} facteurs.` });
    return { enonce: `Calcule $${ecrit}$.`, figure: null, attendu: resultat(nombre(v, entierLatex(v))), erreurs };
  },
};

const PUI_PETITS_EXPOSANTS = {
  id: "pui-petits-exposants", nom: "Les exposants 0, 1 et négatifs", notion: "exposants-negatifs", modes: ["saisie"],
  libelles: { "ZERO-NUL": "a⁰ pris pour 0", "ZERO-BASE": "a⁰ pris pour a", "UN-UN": "a¹ pris pour 1", NEGATIF: "un exposant négatif lu comme un nombre négatif", "NEGATIF-PRODUIT": "a⁻ⁿ pris pour −a × n" },
  // Trois sortes : a⁰ (a de 2 à 9), a¹, et a⁻ⁿ (a de 2 à 5, n de 1 à 3, pour tout a comme dans le cours).
  tirer(h) {
    const sorte = h.choisir(["zero", "un", "negatif", "negatif"]);
    if (sorte === "negatif") return { sorte, a: h.entier(2, 5), n: h.entier(1, 3) };   // au plus 5³ = 125
    return { sorte, a: h.entier(2, 9), n: sorte === "zero" ? 0 : 1 };
  },
  demarches({ sorte, a, n }) {
    if (sorte === "zero") return {
      juste: { expression: enNombre(sur(nb(a), nb(a))), pourquoi: `${a}⁰ = ${a}¹ ÷ ${a}¹ : un nombre non nul divisé par lui-même.` },
      "ZERO-NUL": { expression: enNombre(fois(nb(a), nb(0))), nom: "la base multipliée par l'exposant 0." },
      "ZERO-BASE": { expression: enNombre(nb(a)), nom: "la base recopiée." },
    };
    if (sorte === "un") return {
      juste: { expression: enNombre(nb(a)), pourquoi: "un produit d'un seul facteur : la base elle-même." },
      "UN-UN": { expression: enNombre(sur(nb(a), nb(a))), nom: `${a}¹ pris pour 1.` },
    };
    const d = {
      juste: { expression: enNombre(sur(nb(1), produitRepete(a, n))), pourquoi: "un exposant négatif, c'est l'inverse de la puissance positive." },
      NEGATIF: { expression: enNombre(fois(nb(-1), produitRepete(a, n))), nom: "le moins de l'exposant mis devant le nombre." },
    };
    if (a * n !== a ** n) d["NEGATIF-PRODUIT"] = { expression: enNombre(fois(nb(-a), nb(n))), nom: "la base multipliée par l'exposant." };
    return d;
  },
  construire({ sorte, a, n }) {
    if (sorte === "zero") return {
      enonce: `Calcule $${a}^{0}$.`, figure: null, attendu: resultat(nombre(1)),
      erreurs: [
        { code: "ZERO-NUL", valeur: nombre(0), message: `Tout nombre non nul à la puissance 0 vaut 1 : $${a}^{0} = 1$, pas 0.` },
        { code: "ZERO-BASE", valeur: nombre(a), message: `C'est $${a}^{1}$ qui vaut ${a}. À la puissance 0, tout nombre non nul vaut 1.` },
      ],
    };
    if (sorte === "un") return {
      enonce: `Calcule $${a}^{1}$.`, figure: null, attendu: resultat(nombre(a)),
      erreurs: [{ code: "UN-UN", valeur: nombre(1), message: `$${a}^{1}$ est un produit d'un seul facteur égal à ${a} : il vaut ${a}. C'est $${a}^{0}$ qui vaut 1.` }],
    };
    const p = a ** n;
    const erreurs = [{ code: "NEGATIF", valeur: nombre(-p), message: `Un exposant négatif ne rend pas le nombre négatif : $${a}^{-${n}} = \\frac{1}{${a}^{${n}}} = \\frac{1}{${p}}$.` }];
    if (a * n !== p) erreurs.push({ code: "NEGATIF-PRODUIT", valeur: nombre(-a * n), message: `Tu as multiplié ${a} par −${n}. $${a}^{-${n}}$ est l'inverse de $${a}^{${n}}$ : $\\frac{1}{${p}}$.`, chasse: `Ce calcul multiplie ${a} par −${n}. $${a}^{-${n}}$ est l'inverse de $${a}^{${n}}$ : $\\frac{1}{${p}}$.` });
    return { enonce: `Écris $${a}^{-${n}}$ sous la forme d'une fraction.`, figure: null, attendu: resultat(nombre(fraction(1, p))), erreurs };
  },
};

const PUI_PUISSANCE = {
  id: "pui-puissance", nom: "La puissance d'une puissance de 10", notion: "regles-puissances", modes: ["saisie"],
  libelles: { AJOUT: "les exposants ajoutés", PUISSANCE: "un exposant élevé à la puissance de l'autre" },
  // Jamais n = p = 2 : ajouter, multiplier et élever donneraient tous 4.
  tirer(h) { let n, p; do { n = h.entier(2, 5); p = h.entier(2, 4); } while (n === 2 && p === 2); return { n, p }; },
  demarches({ n, p }) {
    return {
      juste: { expression: enNombre(fois(nb(n), nb(p))), pourquoi: `${p} fois le facteur $10^{${n}}$ : on multiplie les exposants.` },
      AJOUT: { expression: enNombre(plus(nb(n), nb(p))), nom: "les exposants ajoutés, comme pour un produit." },
      PUISSANCE: { expression: enNombre(produitRepete(n, p)), nom: `${n} élevé à la puissance ${p}.` },
    };
  },
  construire({ n, p }) {
    const repete = Array.from({ length: p }, () => `10^{${n}}`).join(" \\times ");
    return {
      enonce: `Complète : $(10^{${n}})^{${p}} = 10^{\\ldots}$. Quel est l'exposant ?`,
      figure: null,
      attendu: resultat(nombre(n * p)),
      erreurs: [
        { code: "AJOUT", valeur: nombre(n + p), message: `Tu as ajouté les exposants. $(10^{${n}})^{${p}} = ${repete}$ : ${p} fois l'exposant ${n}, donc ${n} × ${p}.`, chasse: `Ce calcul ajoute les exposants. $(10^{${n}})^{${p}} = ${repete}$ : ${p} fois l'exposant ${n}, donc ${n} × ${p}.` },
        { code: "PUISSANCE", valeur: nombre(n ** p), message: `Tu as élevé ${n} à la puissance ${p}. Les exposants se multiplient : ${n} × ${p}.`, chasse: `Ce calcul élève ${n} à la puissance ${p}. Les exposants se multiplient : ${n} × ${p}.` },
      ],
    };
  },
};

// Les préfixes que le cours demande de connaître, de giga à nano : symbole, nom, exposant.
export const PREFIXES = Object.freeze([
  { symbole: "G", nom: "giga", e: 9 }, { symbole: "M", nom: "méga", e: 6 }, { symbole: "k", nom: "kilo", e: 3 },
  { symbole: "h", nom: "hecto", e: 2 }, { symbole: "da", nom: "déca", e: 1 }, { symbole: "d", nom: "déci", e: -1 },
  { symbole: "c", nom: "centi", e: -2 }, { symbole: "m", nom: "milli", e: -3 }, { symbole: "µ", nom: "micro", e: -6 },
  { symbole: "n", nom: "nano", e: -9 },
]);
// Le préfixe voisin qu'on confond : celui d'à côté, vers l'unité (micro pour nano, milli pour micro,
// kilo pour méga…) ; pour déca et déci, qui touchent l'unité, celui d'au-delà (hecto, centi).
function voisin(i) {
  const p = PREFIXES[i];
  if (p.e === 1) return PREFIXES[i - 1];
  if (p.e === -1) return PREFIXES[i + 1];
  return p.e > 0 ? PREFIXES[i + 1] : PREFIXES[i - 1];
}
// Les conversions entre deux préfixes voisins de mille (là seulement, « deux rangs au lieu d'un » a un
// sens : entre giga et méga, il n'y a qu'un rang de mille), avec leurs unités. Le micro et le nano n'y
// entrent pas : leurs symboles ne s'écrivent pas dans une unité de la correction.
const CONVERSIONS = Object.freeze([
  { grand: "G", petit: "M", unites: ["o", "W"] }, { grand: "M", petit: "k", unites: ["o", "W"] },
  { grand: "k", petit: "", unites: ["g", "m", "W"] }, { grand: "", petit: "m", unites: ["g", "m", "L"] },
]);
// Le nom d'un préfixe de conversion, avec son article : « le kilo », « l'unité ».
const nommer = (s) => ({ G: "le giga", M: "le méga", k: "le kilo", "": "l'unité", m: "le milli" })[s];

const PUI_PREFIXE = {
  id: "pui-prefixe", nom: "Les préfixes et les puissances de 10", notion: "prefixes-unites", modes: ["saisie"], facons: ["trous"],
  libelles: { SIGNE: "le signe de l'exposant", VOISIN: "le préfixe voisin", "DEUX-RANGS": "deux rangs de mille au lieu d'un", SENS: "multiplié au lieu de divisé, ou l'inverse" },
  tirer(h) {
    if (h.entier(0, 1) === 0) {
      const i = h.entier(0, PREFIXES.length - 1);
      const unite = PREFIXES[i].e <= -6 ? h.choisir(["m", "g", "s"]) : h.choisir(["m", "g", "L"]);
      return { sorte: "exposant", i, unite };
    }
    const k = h.entier(0, CONVERSIONS.length - 1);
    return { sorte: "conversion", k, unite: h.choisir(CONVERSIONS[k].unites), quantite: h.entier(2, 9), versLePetit: h.entier(0, 1) === 1 };
  },
  construire(c) {
    if (c.sorte === "exposant") {
      const p = PREFIXES[c.i], v = voisin(c.i);
      return {
        enonce: `Complète : 1 ${p.symbole}${c.unite} = $10^{\\ldots}$ ${c.unite}. Quel est l'exposant ?`,
        figure: null,
        attendu: resultat(nombre(p.e)),
        erreurs: [
          { code: "SIGNE", valeur: nombre(-p.e), message: p.e > 0 ? `Le ${p.nom} est plus grand que l'unité : son exposant est positif, 1 ${p.symbole}${c.unite} = $10^{${p.e}}$ ${c.unite}.` : `Le ${p.nom} est plus petit que l'unité : son exposant est négatif, 1 ${p.symbole}${c.unite} = $10^{${p.e}}$ ${c.unite}.` },
          { code: "VOISIN", valeur: nombre(v.e), message: `C'est le ${v.nom} qui vaut $10^{${v.e}}$. Le ${p.nom} vaut $10^{${p.e}}$.` },
        ],
      };
    }
    const conv = CONVERSIONS[c.k], q = c.quantite;
    const de = c.versLePetit ? conv.grand : conv.petit, vers = c.versLePetit ? conv.petit : conv.grand;
    const juste = c.versLePetit ? q * 1000 : fraction(q, 1000);
    const justeLatex = c.versLePetit ? entierLatex(q * 1000) : decimalLatex(q, 1000);
    const sens = c.versLePetit ? fraction(q, 1000) : q * 1000;
    const deux = c.versLePetit ? q * 1000000 : fraction(q, 1000000);
    const pourquoi = c.versLePetit ? `1 ${conv.grand}${c.unite} = 1 000 ${conv.petit}${c.unite} : on multiplie par 1 000.` : `1 ${conv.grand}${c.unite} = 1 000 ${conv.petit}${c.unite} : on divise par 1 000.`;
    return {
      enonce: `Complète : ${q} ${de}${c.unite} = … ${vers}${c.unite}.`,
      figure: null,
      attendu: mesureSansNom(nombre(juste, justeLatex), vers + c.unite),
      erreurs: [
        { code: "SENS", valeur: nombre(sens), message: c.versLePetit ? `On passe à une unité plus petite : il en faut plus, on multiplie. ${pourquoi}` : `On passe à une unité plus grande : il en faut moins, on divise. ${pourquoi}` },
        { code: "DEUX-RANGS", valeur: nombre(deux), message: `Entre ${nommer(conv.grand)} et ${nommer(conv.petit)}, il n'y a qu'un rang de mille : ${pourquoi}` },
      ],
    };
  },
};
// Un nombre avec son unité, comme la physique (« ☐ Mo ») : l'unité est écrite après la case, pas tapée.
const mesureSansNom = (reponse, unite) => ({ ...resultat(reponse), grandeur: null, unite });

const PUI_SCI_ECRIRE = {
  id: "pui-sci-ecrire", nom: "Écrire en écriture scientifique", notion: "ecriture-scientifique", modes: ["saisie"], facons: ["trous"],
  libelles: { "TROP-GRAND": "égal, mais le premier nombre au-delà de 10", "TROP-PETIT": "égal, mais le premier nombre sous 1", SIGNE: "le signe de l'exposant", ENVERS: "la virgule compensée à l'envers" },
  /*
    Deux sortes : un nombre écrit en entier ou en décimal (45 000, 0,0032), et un nombre déjà écrit avec
    une puissance de 10 mais pas scientifique (0,45 × 10³, 45 × 10²). La mantisse a deux chiffres, le
    second non nul (4,5) ; l'exposant de la réponse va de −4 à 6, sans 0.
    « La virgule compensée à l'envers » n'a de sens que pour la seconde sorte : pour 45 000, elle
    donnerait la bonne réponse (choix de Jérôme, 23/12).
  */
  tirer(h) {
    const mantisse = h.entier(1, 9) * 10 + h.entier(1, 9), e = h.choisir([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
    // d : la virgule de l'écriture de départ, un rang à droite (45 × 10^…) ou à gauche (0,45 × 10^…) ;
    // jamais un départ « × 10⁰ ».
    let d = h.choisir([-1, 1]);
    if (e - d === 0) d = -d;
    return { mantisse, e, puissance: h.entier(0, 2) === 0, d };
  },
  construire({ mantisse, e, puissance, d }) {
    const m = fraction(mantisse, 10), mEcrit = decimalLatex(mantisse, 10);
    // La figure : « la virgule qui glisse » (../composants/VirguleQuiGlisse.svelte), sur le nombre à
    // réécrire, en chiffres (« 45000 », « 0,0073 », « 0,45 ») ; elle n'écrit pas l'exposant.
    const enChiffres = (latex) => latex.replace(/\\,/g, "").replace("{,}", ",");
    const pasScientifique = "C'est bien égal, mais le premier nombre doit être entre 1 et 10, 10 exclu.";
    const tropGrand = { code: "TROP-GRAND", valeur: scientifique(mantisse, e - 1), message: `${pasScientifique} ${mantisse} n'y est pas : $${mantisse} = ${mEcrit} \\times 10$, l'exposant monte donc de 1.` };
    const tropPetit = { code: "TROP-PETIT", valeur: scientifique(fraction(mantisse, 100), e + 1), message: `${pasScientifique} ${decimalLatex(mantisse, 100).replace("{,}", ",")} n'y est pas : la virgule avance d'un rang, l'exposant baisse donc de 1.` };
    if (!puissance) {
      const ecrit = e - 1 >= 0 ? entierLatex(mantisse * 10 ** (e - 1)) : decimalLatex(mantisse, 10 ** (1 - e));
      const erreurs = [tropGrand, tropPetit];
      if (e < 0) erreurs.push({ code: "SIGNE", valeur: scientifique(m, -e), message: `Ce nombre est plus petit que 1 : l'exposant de 10 est négatif, $10^{${e}}$.` });
      else erreurs.push({ code: "SIGNE", valeur: scientifique(m, -e), message: `Ce nombre est plus grand que 10 : l'exposant de 10 est positif, $10^{${e}}$.` });
      return { enonce: `Écris $${ecrit}$ en écriture scientifique.`, figure: { sorte: "virgule", ecrit: enChiffres(ecrit) }, attendu: resultat(scientifique(m, e)), erreurs };
    }
    // Déjà une puissance de 10 : d = 1, « 45 × 10^(e−1) » ; d = −1, « 0,45 × 10^(e+1) ».
    const k = e - d;
    const ecrit = d === 1 ? `${mantisse} \\times 10^{${k}}` : `${decimalLatex(mantisse, 100)} \\times 10^{${k}}`;
    const recopie = d === 1 ? tropGrand : tropPetit;   // la même écriture, recopiée : égale, pas scientifique
    const envers = { code: "ENVERS", valeur: scientifique(m, k - d), message: d === 1
      ? `La virgule recule d'un rang : le premier nombre est divisé par 10, l'exposant doit donc AUGMENTER de 1 : $10^{${k}}$ devient $10^{${e}}$.`
      : `La virgule avance d'un rang : le premier nombre est multiplié par 10, l'exposant doit donc DIMINUER de 1 : $10^{${k}}$ devient $10^{${e}}$.` };
    return { enonce: `Écris $${ecrit}$ en écriture scientifique.`, figure: { sorte: "virgule", ecrit: enChiffres(d === 1 ? String(mantisse) : decimalLatex(mantisse, 100)) }, attendu: resultat(scientifique(m, e)), erreurs: [recopie, envers] };
  },
};

// Les triangles rectangles à côtés entiers, au plus 30 (les familles 3-4-5, 5-12-13, 8-15-17, 7-24-25,
// 20-21-29 et leurs agrandissements).
const RECTANGLES = Object.freeze([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);

const PYTH_RECIPROQUE = {
  id: "pyth-reciproque", nom: "Pythagore : le triangle est-il rectangle ?", notion: "theoreme-pythagore", modes: ["saisie"], facons: ["trous"],
  // La progression continue (23/12/2026, PROCHAINE-TRANCHE.md § 3) : la réponse avance aussi le geste de
  // géométrie de l'ancienne appli, en forme nue (des longueurs, pas des grandeurs physiques).
  gestesNus: ["G_PYTHA_RECIPROQUE"],
  libelles: { SOMME: "les longueurs ajoutées, pas leurs carrés", "GRAND-DANS-LA-SOMME": "le plus grand côté mis dans la somme" },
  /*
    Un triangle sur deux à peu près est rectangle (un triplet de RECTANGLES), l'autre non (trois côtés
    entiers de 4 à 15 qui font un triangle, sans être un triplet). Les côtés sont donnés dans le
    désordre, sur AB, AC et BC : il faut d'abord trouver le plus grand.
  */
  tirer(h) {
    let cotes;
    if (h.entier(0, 1) === 0) cotes = [...h.choisir(RECTANGLES)];
    else {
      let a, b, c;
      do { [a, b, c] = [h.entier(4, 15), h.entier(4, 15), h.entier(4, 15)].sort((x, y) => x - y); } while (!(a + b > c) || a * a + b * b === c * c || c === b);
      cotes = [a, b, c];
    }
    const [x, y, z] = h.melanger(cotes);
    return { AB: x, AC: y, BC: z };
  },
  construire({ AB, AC, BC }) {
    const cotes = [["AB", AB], ["AC", AC], ["BC", BC]];
    const grand = [...cotes].sort((p, q) => q[1] - p[1])[0];
    const autres = cotes.filter((p) => p !== grand);
    const c2 = grand[1] ** 2, s = autres[0][1] ** 2 + autres[1][1] ** 2;
    const sommet = { AB: "C", AC: "B", BC: "A" }[grand[0]];
    const noms = [`${grand[0]}^2`, `${autres[0][0]}^2 + ${autres[1][0]}^2`];
    // « Le plus grand dans la somme » : le premier côté de l'énoncé pris pour le plus grand (ou le deuxième).
    const pris = cotes[0] === grand ? cotes[1] : cotes[0];
    const restants = cotes.filter((p) => p !== pris);
    return {
      enonce: `Le triangle $ABC$ a pour côtés $AB = ${AB}$ cm, $AC = ${AC}$ cm et $BC = ${BC}$ cm. Calcule le carré du plus grand côté, puis la somme des carrés des deux autres.`,
      figure: null,
      attendu: resultat(membres(c2, s, noms)),
      explication: c2 === s
        ? `$${noms[0]} = ${c2}$ et $${noms[1]} = ${s}$ : égaux, donc le triangle est rectangle en $${sommet}$ (la réciproque de Pythagore).`
        : `$${noms[0]} = ${c2}$ et $${noms[1]} = ${s}$ : différents, donc le triangle n'est pas rectangle.`,
      erreurs: [
        { code: "SOMME", valeur: membres(grand[1], autres[0][1] + autres[1][1], noms), message: "Tu as écrit les longueurs, pas leurs carrés. Pythagore compare les CARRÉS des côtés.", chasse: "Ce calcul prend les longueurs, pas leurs carrés. Pythagore compare les CARRÉS des côtés." },
        { code: "GRAND-DANS-LA-SOMME", valeur: membres(pris[1] ** 2, restants[0][1] ** 2 + restants[1][1] ** 2, noms), message: `Le plus grand côté est $${grand[0]} = ${grand[1]}$ cm : c'est lui qu'on met au carré seul, et les deux autres dans la somme.` },
      ],
    };
  },
};

// Les gabarits du lot 1, dans l'ordre du cours de Saul (les puissances), puis la réciproque.
export const GABARITS_QUATRIEME_LOT_1 = [PUI_BASE_NEGATIVE, PUI_PETITS_EXPOSANTS, PUI_PUISSANCE, PUI_PREFIXE, PUI_SCI_ECRIRE, PYTH_RECIPROQUE];

// Les quatorze gabarits, dans l'ordre où on les apprend.
export const GABARITS_QUATRIEME = [
  PUI_VALEUR, PUI_DIX_NEGATIF, PUI_PRODUIT, PUI_QUOTIENT, PUI_SCIENTIFIQUE,
  LIT_VALEUR, LIT_REDUIRE, LIT_DEVELOPPER, EQ_PREMIER_DEGRE, EQ_DEUX_MEMBRES,
  PYTH_HYPOTENUSE, PYTH_COTE, PROP_QUATRIEME, PROP_POURCENTAGE,
];

// Un gabarit par son identifiant.
// (Les gabarits du lot 1 y sont aussi, le 23/12/2026 : les chapitres de la 4e les trouvent ici.)
export const GABARIT_QUATRIEME = Object.fromEntries([...GABARITS_QUATRIEME, ...GABARITS_QUATRIEME_LOT_1].map((g) => [g.id, g]));

// Pour les essais : l'écriture des décimaux.
export { decimalLatex, entierLatex };
