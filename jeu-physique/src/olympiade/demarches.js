/*
  LES DÉMARCHES : UN CALCUL ÉCRIT, ET CE QU'IL VAUT
  ================================================
  La tranche E3 du recadrage (11 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-e3-tuiles-chasse-design.md, § 4).

  Dans « Ma séance », la chasse à l'erreur montre quatre CALCULS écrits avec les nombres de
  l'énoncé, sans leur résultat : « (2 − 5 ; −3 − 1) », « (5 − 2 ; 1 − (−3)) »… L'élève juge la
  méthode, pas l'arithmétique. Un seul de ces calculs est juste.

  Un calcul montré qui ne vaudrait pas ce qu'on dit serait pire que rien. Alors chaque démarche
  est écrite UNE SEULE FOIS, comme un petit arbre de calcul :

      moins(nb(2), nb(5))          se lit « 2 − 5 »  et vaut −3
      sur(plus(nb(5), nb(2)), nb(2))  « (5 + 2) / 2 »  et vaut 7/2

  et ce même arbre donne à la fois ce qu'on montre (latexDUneExpression) et ce que ça vaut
  (valeurDUneExpression). Les essais vérifient, sur cent exercices de chaque gabarit, que la
  démarche juste vaut la bonne réponse et que chaque démarche fausse vaut l'erreur qu'elle
  illustre (vecteurs-demarches.test.js) : l'écran ne peut pas mentir.

  LES VALEURS sont calculées exactement, en fractions d'entiers (jamais en nombres à virgule),
  et écrites comme les gabarits écrivent leurs réponses : « 7/2 », « −1 », « 3 », « sqrt(18) ».
  On peut donc les comparer telles quelles aux réponses des gabarits.

  Logique pure, sans écran : vérifiée par demarches.test.js.
*/
import { fraction, couple, nombre, expression } from "./gabarits.js";

// ---- Les briques d'une expression ----
// Chacune est un petit objet : son opération (« op ») et ce sur quoi elle porte.
export const nb = (n) => ({ op: "nb", n });                   // un nombre entier : 5, −3
export const plus = (a, b) => ({ op: "plus", a, b });         // a + b
export const moins = (a, b) => ({ op: "moins", a, b });       // a − b
export const fois = (a, b) => ({ op: "fois", a, b });         // a × b
export const sur = (a, b) => ({ op: "sur", a, b });           // a divisé par b, écrit en fraction
export const racine = (a) => ({ op: "racine", a });           // √a
export const carre = (a) => ({ op: "carre", a });             // a²
export const absolu = (a) => ({ op: "absolu", a });           // |a|, la valeur absolue
// Un nombre décimal, n divisé par 10 puissance p, écrit à la française : dec(98, 1) se lit « 9,8 »,
// dec(12, 2) « 0,12 ». Ajouté le 22 décembre 2026 pour la physique (V2-E·a) : g = 9,8 m/s², une durée
// de 0,04 s. Sa valeur reste exacte (une fraction, 98/10 = 49/5) : les démarches ne calculent jamais
// en nombres à virgule.
export const dec = (n, p) => ({ op: "dec", n, p });
/*
  UNE DÉMARCHE DÉJÀ ÉCRITE (23 décembre 2026, le calcul littéral de seconde) : un calcul en x, comme
  « 2x × x + 2x × (−5) + 3 × x + 3 × (−5) », dont la valeur est un polynôme. Les arbres ci-dessus ne
  calculent que des nombres ; ici, le gabarit écrit lui-même le LaTeX montré et l'écriture pour Giac, et
  la valeur est celle du polynôme (./expressions.js). Un essai vérifie, avec le vrai Giac, que le LaTeX
  et l'écriture disent le même calcul, et que chaque démarche vaut l'erreur qu'elle illustre.
  Reçoit : le LaTeX montré, l'écriture pour Giac. Renvoie : la démarche { sorte: "expression", latex, ecriture }.
*/
export const enExpression = (latex, ecriture) => ({ sorte: "expression", latex, ecriture });

/*
  ecrireUnDecimal(num, den)
  Reçoit : une fraction num/den dont l'écriture décimale s'arrête (den ne se divise que par 2 et 5).
  Renvoie : son écriture à la française en LaTeX, « 9{,}8 », « 0{,}04 », « 12 ».
  (La même règle que decimalLatex de quatrieme.js, sans les espaces des milliers : les nombres d'une
  démarche restent courts. Écrite ici pour que ce fichier n'importe pas les gabarits de 4e.)
*/
function ecrireUnDecimal(num, den) {
  const g = pgcd(num, den) || 1;
  num /= g; den /= g;
  // k : le plus petit nombre de chiffres après la virgule tel que den divise 10^k.
  let k = 0;
  while ((10 ** k) % den !== 0) k++;
  const entier = (num * 10 ** k) / den;
  const signe = entier < 0 ? "-" : "";
  const chiffres = String(Math.abs(entier)).padStart(k + 1, "0");
  const avant = chiffres.slice(0, chiffres.length - k), apres = chiffres.slice(chiffres.length - k);
  return signe + avant + (k > 0 ? "{,}" + apres : "");
}

// estUneSomme(e)
// Reçoit : une expression. Renvoie : vrai pour une somme ou une différence, celles qu'il faut
// mettre entre parenthèses sous un moins ou dans un produit (« 2 × (1 + 3) »).
const estUneSomme = (e) => e.op === "plus" || e.op === "moins";

/*
  Écrit une expression en LaTeX (KaTeX la dessine).
  Reçoit : e : l'expression ;
           apresUnSigne : vrai quand l'expression suit une opération (« 1 − … », « 2 × … ») :
                          un nombre négatif s'y écrit entre parenthèses, « 1 − (−3) ».
  Renvoie : le texte LaTeX. En tête, un nombre négatif s'écrit sans parenthèses : « −3 − 1 ».
*/
function ecrire(e, apresUnSigne) {
  switch (e.op) {
    case "nb":
      return e.n < 0 && apresUnSigne ? `(${e.n})` : `${e.n}`;
    case "dec": {
      // L'écriture à la française de n / 10^p : la fraction simplifiée, sans zéro inutile (0,5 et
      // pas 0,50), la virgule « {,} » de KaTeX.
      const texte = ecrireUnDecimal(e.n, 10 ** e.p);
      return e.n < 0 && apresUnSigne ? `(${texte})` : texte;
    }
    case "plus":
      // La partie gauche garde la place de la somme ; la droite suit le signe +.
      return `${ecrire(e.a, apresUnSigne)} + ${ecrire(e.b, true)}`;
    case "moins":
      // Ce qu'on soustrait est entre parenthèses si c'est une somme : 1 − (2 + 3).
      return `${ecrire(e.a, apresUnSigne)} - ${estUneSomme(e.b) ? `(${ecrire(e.b, false)})` : ecrire(e.b, true)}`;
    case "fois":
      // Une somme multipliée est entre parenthèses, des deux côtés : 2 × (1 + 3), (1 − 3) × 2.
      return `${estUneSomme(e.a) ? `(${ecrire(e.a, false)})` : ecrire(e.a, apresUnSigne)} \\times ${estUneSomme(e.b) ? `(${ecrire(e.b, false)})` : ecrire(e.b, true)}`;
    case "sur":
      // Le haut et le bas d'une fraction sont chacun « en tête ».
      return `\\frac{${ecrire(e.a, false)}}{${ecrire(e.b, false)}}`;
    case "racine":
      return `\\sqrt{${ecrire(e.a, false)}}`;
    case "carre":
      // Seul un nombre positif s'élève au carré sans parenthèses : 3², mais (−3)² et (2 − 5)².
      return e.a.op === "nb" && e.a.n >= 0 ? `${e.a.n}^{2}` : `(${ecrire(e.a, false)})^{2}`;
    case "absolu":
      return `\\left\\lvert ${ecrire(e.a, false)} \\right\\rvert`;
    default:
      throw new TypeError(`démarche : l'opération « ${e.op} » n'existe pas`);
  }
}

/*
  Le LaTeX d'une expression.
  Reçoit : une expression. Renvoie : son texte LaTeX, « 1 - (-3) », « \frac{5 + 2}{2} ».
*/
export function latexDUneExpression(e) {
  return ecrire(e, false);
}

// ---- Le calcul exact ----
// Une valeur est une fraction { n, d } (d > 0, réduite), ou { racineDe: m } pour √m quand m
// n'est pas un carré parfait. Avec une racine, on ne calcule plus rien : elle ne peut être que
// tout en haut d'une démarche (la distance).

// pgcd(a, b)
// Reçoit : deux entiers. Renvoie : leur plus grand diviseur commun, positif (algorithme
// d'Euclide : on remplace (a, b) par (b, reste de a par b) jusqu'à un reste nul).
const pgcd = (a, b) => (b === 0 ? Math.abs(a) : pgcd(b, a % b));

/*
  rationnel(n, d)
  Reçoit : un numérateur et un dénominateur entiers.
  Renvoie : la fraction réduite { n, d }, le signe en haut et d > 0 : rationnel(3, −6) →
            { n: −1, d: 2 }. Lève une erreur pour un dénominateur nul.
*/
function rationnel(n, d) {
  if (d === 0) throw new TypeError("démarche : une division par zéro");
  if (d < 0) { n = -n; d = -d; }
  const g = pgcd(n, d) || 1;
  // « + 0 » change un éventuel −0 en 0.
  return { n: n / g + 0, d: d / g };
}

/*
  exigerUnRationnel(v)
  Reçoit : une valeur, fraction { n, d } ou racine { racineDe }.
  Renvoie : la même valeur si c'est une fraction ; lève une erreur pour une racine, qu'on ne
            sait écrire exactement qu'en haut d'une démarche, pas au milieu d'un calcul.
*/
function exigerUnRationnel(v) {
  if (v.racineDe !== undefined) throw new TypeError("démarche : une racine ne peut pas entrer dans un calcul");
  return v;
}

/*
  Calcule une expression exactement.
  Reçoit : une expression.
  Renvoie : { n, d } (une fraction réduite) ou { racineDe: m } (une racine qui ne tombe pas juste).
  Lève une TypeError pour ce qui ne se calcule pas exactement ici : un nombre qui n'est pas
  entier, une division par zéro, la racine d'un nombre négatif ou d'une fraction, une racine
  dans un calcul, une opération inconnue.
*/
function calculer(e) {
  switch (e.op) {
    case "nb":
      if (!Number.isInteger(e.n)) throw new TypeError(`démarche : ${e.n} n'est pas un entier`);
      return rationnel(e.n, 1);
    case "dec":
      if (!Number.isInteger(e.n) || !Number.isInteger(e.p) || e.p < 0) throw new TypeError(`démarche : ${e.n} × 10^-${e.p} n'est pas un décimal écrit avec des entiers`);
      return rationnel(e.n, 10 ** e.p);
    case "plus": case "moins": case "fois": case "sur": {
      const a = exigerUnRationnel(calculer(e.a)), b = exigerUnRationnel(calculer(e.b));
      if (e.op === "plus") return rationnel(a.n * b.d + b.n * a.d, a.d * b.d);
      if (e.op === "moins") return rationnel(a.n * b.d - b.n * a.d, a.d * b.d);
      if (e.op === "fois") return rationnel(a.n * b.n, a.d * b.d);
      return rationnel(a.n * b.d, a.d * b.n); // diviser, c'est multiplier par l'inverse
    }
    case "carre": {
      const a = exigerUnRationnel(calculer(e.a));
      return rationnel(a.n * a.n, a.d * a.d);
    }
    case "absolu": {
      const a = exigerUnRationnel(calculer(e.a));
      return rationnel(Math.abs(a.n), a.d);
    }
    case "racine": {
      const a = exigerUnRationnel(calculer(e.a));
      if (a.d !== 1 || a.n < 0) throw new TypeError("démarche : seule la racine d'un entier positif se calcule ici");
      const r = Math.round(Math.sqrt(a.n));
      return r * r === a.n ? rationnel(r, 1) : { racineDe: a.n };
    }
    default:
      throw new TypeError(`démarche : l'opération « ${e.op} » n'existe pas`);
  }
}

/*
  La valeur exacte d'une expression, écrite comme les gabarits l'écrivent.
  Reçoit : une expression.
  Renvoie : « 7/2 », « -3 », « 0 », « sqrt(18) ».
*/
export function valeurDUneExpression(e) {
  const v = calculer(e);
  return v.racineDe !== undefined ? `sqrt(${v.racineDe})` : fraction(v.n, v.d);
}

// ---- Une démarche entière ----
// Une démarche est la réponse d'un exercice écrite en calcul : { sorte: "couple", x, y } (deux
// expressions) ou { sorte: "nombre", valeur } (une expression).

/*
  Le LaTeX d'une démarche.
  Reçoit : une démarche. Renvoie : « \left(2 - 5\ ;\ -3 - 1\right) », ou le LaTeX du nombre.
*/
export function latexDUneDemarche(d) {
  if (d.sorte === "expression") return d.latex;
  if (d.sorte === "couple") return `\\left(${latexDUneExpression(d.x)}\\ ;\\ ${latexDUneExpression(d.y)}\\right)`;
  return latexDUneExpression(d.valeur);
}

/*
  Ce que vaut une démarche.
  Reçoit : une démarche.
  Renvoie : une réponse de la forme de celles des gabarits, couple(…) ou nombre(…), qu'on
            compare à l'attendu ou à une erreur par texteDe (gabarits.js).
*/
export function valeurDUneDemarche(d) {
  if (d.sorte === "expression") return expression(d.ecriture, null, d.latex);
  if (d.sorte === "couple") return couple(valeurDUneExpression(d.x), valeurDUneExpression(d.y));
  return nombre(valeurDUneExpression(d.valeur));
}
