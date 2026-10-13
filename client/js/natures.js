// client/js/natures.js — le registre des natures de réponse.
//
// Rôle : l'élève répond de quatre façons selon l'exercice : un polynôme
// (développer), une forme factorisée (factoriser), deux solutions
// (résoudre une équation produit nul), une forme canonique (x + p)² + q.
// Ce registre dit, pour chaque nature, trois choses que le juge et la chasse
// l'erreur ont besoin de savoir sans connaître la nature par son nom :
//   - versPolynome : le polynôme que vaut la réponse (c'est ce qu'on compare) ;
//   - html : comment l'afficher ;
//   - decaler : la réponse avec UN coefficient décalé, pour fabriquer un
//     bouche-trou de calcul ; null si le décalage n'a pas de sens.
// Ainsi, ajouter une nature de réponse, c'est ajouter une entrée ici : le
// juge, la chasse et les distracteurs n'ont pas à changer.
// À lire après gabarits.js, avant erreurs.js.

import { polynome, ajouter, developper, carre, facteur, versHtml, MOINS } from './moteur.js';
import { FORMES, nombreHtml } from './gabarits.js';

/**
 * Assemble la forme choisie par l'élève avec ses coefficients, dans le
 * contexte de l'item (qui dit si le second terme porte y).
 * Reçoit : l'item et { forme, coefficients }. Renvoie : un tableau de
 * facteurs, ou null pour la forme « aucune » (qui n'a pas de facteurs).
 */
export function assembler(item, reponse) {
  const forme = FORMES[reponse.forme];
  if (!forme) throw new Error(`Forme inconnue : ${reponse.forme}`);
  return forme.assembler(reponse.coefficients, item.second);
}

/**
 * Vrai si la réponse est « aucune identité » : une réponse de factorisation
 * aux trous ou à la chasse ({ forme, coefficients }) dont la forme s'appelle
 * 'aucune'. Un tableau de facteurs (tuiles) n'est jamais « aucune ».
 */
function estAucune(reponse) {
  return !Array.isArray(reponse) && reponse.forme === 'aucune';
}

/**
 * La forme (tableau de facteurs) d'une réponse de factorisation : le tableau
 * tel quel s'il vient des tuiles, sinon la forme assemblée avec ses coefficients.
 */
function formeDe(item, reponse) {
  return Array.isArray(reponse) ? reponse : assembler(item, reponse);
}

/**
 * L'intérieur de la parenthèse canonique : « x + 3 », « x − 2 », ou « x »
 * seul quand p vaut 0. Reçoit : p, un entier. Renvoie : du texte.
 */
function interieurCanonique(p) {
  if (p === 0) return 'x';
  return `x ${p < 0 ? MOINS : '+'} ${Math.abs(p)}`;
}

/**
 * Le registre : une entrée par sens d'item. Chaque fonction reçoit l'item
 * (pour le contexte : structure, second) et la réponse de l'élève.
 */
export const NATURES = {
  developper: {
    // La réponse est déjà un polynôme ; on le normalise (zéros ôtés).
    versPolynome: (item, r) => polynome(r),
    html: (item, r) => versHtml(r),
    // On décale le coefficient du monôme de degré 1 (x, ou xy), jamais
    // jusqu'à zéro : le terme disparaîtrait, ce n'est plus une erreur plausible.
    decaler(item, r, d) {
      const monome = item.structure.find((m) => m === 'x' || m === 'xy') ?? item.structure[0];
      const actuel = r[monome] ?? 0;
      return actuel + d === 0 ? null : polynome({ ...r, [monome]: actuel + d });
    },
  },
  factoriser: {
    // On développe la forme : c'est le polynôme qu'elle vaut. « Aucune
    // identité » ne vaut aucun polynôme : null.
    versPolynome: (item, r) => (estAucune(r) ? null : developper(formeDe(item, r))),
    html: (item, r) => (estAucune(r) ? 'Aucune identité' : versHtml(formeDe(item, r))),
    // On décale b, le second terme du premier facteur linéaire (toutes les
    // formes en ont un), jamais jusqu'à zéro (« 7(7x) » n'est pas une erreur
    // plausible). Un tableau de facteurs ou « aucune » ne se décale pas.
    decaler(item, r, d) {
      if (Array.isArray(r) || estAucune(r) || r.coefficients.b + d === 0) return null;
      return { forme: r.forme, coefficients: { ...r.coefficients, b: r.coefficients.b + d } };
    },
  },
  resoudre: {
    // Deux solutions valent le polynôme (x − s₁)(x − s₂) : même paire, même
    // polynôme, quel que soit l'ordre ; un signe changé, un autre polynôme.
    versPolynome: (item, r) => developper([facteur({ x: 1, 1: -r.solutions[0] }), facteur({ x: 1, 1: -r.solutions[1] })]),
    html: (item, r) => `x = ${nombreHtml(r.solutions[0])} ou x = ${nombreHtml(r.solutions[1])}`,
    // On décale la première solution ; si elle rejoint la seconde, le
    // décalage n'a pas de sens (une équation produit nul a deux solutions).
    decaler(item, r, d) {
      const s1 = r.solutions[0] + d;
      return s1 === r.solutions[1] ? null : { solutions: [s1, r.solutions[1]] };
    },
  },
  canonique: {
    // (x + p)² + q, développé : x² + 2px + p² + q.
    versPolynome: (item, r) => ajouter(carre({ x: 1, 1: r.p }), polynome({ 1: r.q })),
    html(item, r) {
      // q nul : on n'écrit pas « + 0 ».
      const q = r.q === 0 ? '' : ` ${r.q < 0 ? MOINS : '+'} ${Math.abs(r.q)}`;
      return `(${interieurCanonique(r.p)})<sup>2</sup>${q}`;
    },
    // On décale q, la constante : toujours une erreur plausible, même à zéro.
    decaler: (item, r, d) => ({ p: r.p, q: r.q + d }),
  },
};

/**
 * La nature d'un item, par son sens.
 * Reçoit : un item. Renvoie : l'entrée du registre. Erreur franche si le sens
 * est inconnu : mieux vaut planter qu'un juge qui dirait « faux » à tort.
 */
export function natureDe(item) {
  const nature = NATURES[item.sens];
  if (!nature) throw new Error(`Nature inconnue : ${item.sens}`);
  return nature;
}

/**
 * La clé de dédoublonnage d'une réponse : son polynôme en JSON canonique
 * (clés triées), ou 'aucune'. Deux réponses de même clé sont la même réponse
 * (« x = 3 ou x = −4 » et « x = −4 ou x = 3 », par exemple).
 */
export function cleReponse(item, reponse) {
  const p = natureDe(item).versPolynome(item, reponse);
  if (p === null) return 'aucune';
  return JSON.stringify(Object.fromEntries(Object.entries(polynome(p)).sort()));
}

/**
 * La réponse attendue, au format d'une réponse d'élève : pour une
 * factorisation, le couple forme + coefficients (l'attendu porte aussi les
 * facteurs, inutiles ici ; un piège « aucune » n'a pas de coefficients) ;
 * pour les autres natures, l'attendu lui-même.
 */
export function reponseJuste(item) {
  if (item.sens !== 'factoriser') return item.attendu;
  return { forme: item.attendu.forme, coefficients: item.attendu.coefficients ?? {} };
}
