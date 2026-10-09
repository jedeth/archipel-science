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
