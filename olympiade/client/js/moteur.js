// client/js/moteur.js — le moteur symbolique minimal.
//
// Rôle : représenter un polynôme de degré au plus 2 en x (et en y pour les
// gabarits à deux lettres), l'additionner, le multiplier, le mettre au carré,
// comparer deux polynômes, et l'afficher en HTML lisible. Il sait aussi
// manipuler une « forme factorisée » : une liste de facteurs qu'on peut
// développer. Deuxième fichier à lire : tout le reste s'appuie sur lui.
//
// Choix central : un polynôme est un objet { monôme: coefficient } où les
// monômes sont des clés fixes ('x2', 'xy', 'y2', 'x', 'y', '1'). Un coefficient
// nul est ABSENT de l'objet. C'est la « forme canonique » : deux polynômes
// sont égaux si et seulement si leurs objets ont les mêmes clés avec les mêmes
// valeurs. Un objet plutôt qu'un tableau de coefficients, parce que la seconde
// lettre y entre sans cas particulier.

/** Les monômes connus, dans l'ordre d'affichage (du plus haut degré au plus bas). */
export const MONOMES = ['x2', 'xy', 'y2', 'x', 'y', '1'];

/** Le degré de chaque monôme : sert à refuser un produit de degré > 2. */
const DEGRE = { x2: 2, xy: 2, y2: 2, x: 1, y: 1, 1: 0 };

/** Le produit de deux monômes de degré 1 ; les autres cas se déduisent. */
const PRODUIT_DEGRE_1 = { 'x·x': 'x2', 'x·y': 'xy', 'y·x': 'xy', 'y·y': 'y2' };

/**
 * Le produit de deux monômes.
 * Reçoit : deux clés de MONOMES. Renvoie : la clé du produit.
 * Lève une erreur si le degré dépasse 2 : aucun gabarit n'en a besoin, et
 * une erreur franche vaut mieux qu'un résultat silencieusement tronqué.
 */
function produitMonomes(m, n) {
  if (m === '1') return n;
  if (n === '1') return m;
  if (DEGRE[m] + DEGRE[n] > 2) throw new Error(`Degré trop grand : ${m} × ${n}`);
  return PRODUIT_DEGRE_1[`${m}·${n}`];
}

/**
 * Construit un polynôme en forme canonique.
 * Reçoit : un objet { monôme: coefficient entier } (zéros tolérés).
 * Renvoie : un nouvel objet, sans les zéros.
 * Lève une erreur si un monôme est inconnu ou un coefficient non entier :
 * mieux vaut planter tôt que calculer faux.
 */
export function polynome(coefficients = {}) {
  const resultat = {};
  for (const [monome, coefficient] of Object.entries(coefficients)) {
    if (!MONOMES.includes(monome)) throw new Error(`Monôme inconnu : ${monome}`);
    if (!Number.isInteger(coefficient)) throw new Error(`Coefficient non entier pour ${monome} : ${coefficient}`);
    if (coefficient !== 0) resultat[monome] = coefficient;
  }
  return resultat;
}

/** p + q : on additionne monôme par monôme, puis on remet en forme canonique. */
export function ajouter(p, q) {
  const somme = { ...p };
  for (const [monome, coefficient] of Object.entries(q)) {
    somme[monome] = (somme[monome] || 0) + coefficient;
  }
  return polynome(somme);
}

/** k × p : chaque coefficient est multiplié par l'entier k. */
export function multiplierParEntier(p, k) {
  const produit = {};
  for (const [monome, coefficient] of Object.entries(p)) produit[monome] = coefficient * k;
  return polynome(produit);
}

/** p − q, écrit comme p + (−1) × q pour ne pas dupliquer la boucle. */
export function soustraire(p, q) {
  return ajouter(p, multiplierParEntier(q, -1));
}

/**
 * p × q : chaque terme de p multiplie chaque terme de q (c'est la double
 * distributivité, exactement ce qu'on fait entraîner). Les produits de même
 * monôme s'additionnent.
 */
export function multiplier(p, q) {
  const produit = {};
  for (const [m, c] of Object.entries(p)) {
    for (const [n, d] of Object.entries(q)) {
      const monome = produitMonomes(m, n);
      produit[monome] = (produit[monome] || 0) + c * d;
    }
  }
  return polynome(produit);
}

/** p² = p × p. */
export function carre(p) {
  return multiplier(p, p);
}

/** Vrai si p et q ont la même forme canonique. */
export function egal(p, q) {
  const a = polynome(p);
  const b = polynome(q);
  const clesA = Object.keys(a);
  return clesA.length === Object.keys(b).length && clesA.every((m) => a[m] === b[m]);
}

/** Vrai si p vaut 0 (aucun monôme après mise en forme canonique). */
export function estNul(p) {
  return Object.keys(polynome(p)).length === 0;
}

/** Le degré de p ; 0 pour une constante et, par convention ici, pour 0. */
export function degre(p) {
  return Math.max(0, ...Object.keys(polynome(p)).map((m) => DEGRE[m]));
}

/**
 * Le « contenu » de p : le PGCD des valeurs absolues de ses coefficients.
 * Sert à repérer qu'une parenthèse peut encore être factorisée (9x + 12 a
 * un contenu de 3). Vaut 0 pour le polynôme nul.
 */
export function contenu(p) {
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  return Object.values(polynome(p)).reduce((acc, c) => pgcd(acc, Math.abs(c)), 0);
}

// ── Formes factorisées ───────────────────────────────────────────────────────
// Une forme est un TABLEAU de facteurs. Un facteur est { base, exposant } où
// base est un entier (facteur numérique) ou un polynôme, et exposant vaut 1
// ou 2. Exemple : −2(3x − 4) s'écrit
//   [ { base: -2, exposant: 1 }, { base: { x: 3, 1: -4 }, exposant: 1 } ]
// Un tableau plutôt qu'un objet, pour que versHtml distingue d'un coup d'œil
// une forme (Array) d'un polynôme (objet).

/**
 * Construit un facteur.
 * Reçoit : une base (entier ou objet de coefficients) et un exposant (1 par défaut).
 * Renvoie : { base, exposant }, la base polynomiale mise en forme canonique.
 */
export function facteur(base, exposant = 1) {
  return { base: Number.isInteger(base) ? base : polynome(base), exposant };
}

/** Le polynôme de base d'un facteur, que la base soit un entier ou un polynôme. */
function baseEnPolynome(f) {
  return Number.isInteger(f.base) ? polynome({ 1: f.base }) : f.base;
}

/**
 * Développe une forme : multiplie tous ses facteurs, autant de fois que
 * l'exposant le dit. On part de 1, l'élément neutre du produit.
 */
export function developper(forme) {
  let resultat = polynome({ 1: 1 });
  for (const f of forme) {
    for (let i = 0; i < f.exposant; i++) resultat = multiplier(resultat, baseEnPolynome(f));
  }
  return resultat;
}

/**
 * Décompose une forme pour juger si elle est « vraiment » factorisée.
 * Renvoie : { entier, facteurs, contenuRestant } où `entier` est le produit
 * de tous les facteurs constants (y compris une parenthèse qui ne contient
 * qu'un nombre), `facteurs` la liste des facteurs non constants (répétés
 * selon l'exposant), et `contenuRestant` vaut vrai si l'un d'eux a encore un
 * diviseur commun > 1 (comme 9x + 12, dont on peut sortir 3).
 */
export function analyserForme(forme) {
  let entier = 1;
  const facteurs = [];
  let contenuRestant = false;
  for (const f of forme) {
    const base = baseEnPolynome(f);
    for (let i = 0; i < f.exposant; i++) {
      if (degre(base) === 0) {
        entier *= base['1'] || 0;
      } else {
        if (contenu(base) > 1) contenuRestant = true;
        facteurs.push(base);
      }
    }
  }
  return { entier, facteurs, contenuRestant };
}

/**
 * Une forme est factorisée si elle est un vrai produit : soit au moins deux
 * facteurs non constants, soit un facteur non constant multiplié par un entier
 * autre que 0, 1 et −1 ; et dans tous les cas sans contenu restant.
 * Ainsi 2(3x + 4) et −2(−3x − 4) sont factorisés, 1(6x + 8) et 2(9x + 12) non.
 */
export function estFactorisee(forme) {
  const { entier, facteurs, contenuRestant } = analyserForme(forme);
  if (contenuRestant || entier === 0) return false;
  if (facteurs.length >= 2) return true;
  return facteurs.length === 1 && Math.abs(entier) >= 2;
}

// ── Affichage ────────────────────────────────────────────────────────────────
// Les règles d'un affichage lisible : ordre fixe des monômes, « 1x » devient
// « x », « + −3 » devient « − 3 », zéro omis, et le signe moins est le vrai
// signe typographique (U+2212), plus large que le trait d'union.

/** Le signe moins typographique, pour l'affichage uniquement. */
export const MOINS = '−';

/** Le HTML d'un monôme seul : « x<sup>2</sup> », « xy », « x », « » pour la constante. */
export function monomeHtml(m) {
  return { x2: 'x<sup>2</sup>', xy: 'xy', y2: 'y<sup>2</sup>', x: 'x', y: 'y', 1: '' }[m];
}

/** Un terme sans son signe : « 3x », « x » (et non « 1x »), « 7 ». */
function termeHtml(coefficient, monome) {
  const absolu = Math.abs(coefficient);
  const nombre = absolu === 1 && monome !== '1' ? '' : String(absolu);
  return nombre + monomeHtml(monome);
}

function polynomeHtml(p) {
  const presents = MONOMES.filter((m) => m in p);
  if (presents.length === 0) return '0';
  return presents
    .map((m, i) => {
      const c = p[m];
      // Le premier terme n'a pas de « + » devant ; les suivants sont séparés
      // par « + » ou « − » entourés d'espaces.
      if (i === 0) return (c < 0 ? MOINS : '') + termeHtml(c, m);
      return ` ${c < 0 ? MOINS : '+'} ${termeHtml(c, m)}`;
    })
    .join('');
}

function formeHtml(forme) {
  return forme
    .map((f) => {
      let corps;
      if (Number.isInteger(f.base)) {
        // Un facteur 1 ne s'écrit pas ; un facteur −1 n'est qu'un signe.
        if (f.base === 1) corps = '';
        else if (f.base === -1) corps = MOINS;
        else corps = (f.base < 0 ? MOINS : '') + Math.abs(f.base);
      } else {
        // Un facteur réduit à « x » (ou « y ») se passe de parenthèses.
        const monomes = Object.keys(f.base);
        const simple = monomes.length === 1 && monomes[0] !== '1' && f.base[monomes[0]] === 1;
        corps = simple ? polynomeHtml(f.base) : `(${polynomeHtml(f.base)})`;
      }
      return f.exposant === 2 ? `${corps}<sup>2</sup>` : corps;
    })
    .join('');
}

/**
 * Affiche un polynôme ou une forme en HTML lisible.
 * Reçoit : un objet de coefficients, ou un tableau de facteurs.
 * Renvoie : une chaîne HTML (avec <sup> pour les exposants).
 */
export function versHtml(objet) {
  return Array.isArray(objet) ? formeHtml(objet) : polynomeHtml(polynome(objet));
}
