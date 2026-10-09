// client/js/gabarits.js — les exercices, décrits par des gabarits.
//
// Rôle : un gabarit ne contient pas un exercice, il sait en fabriquer une
// infinité. Il porte le niveau, les compétences entraînées, les plages de
// coefficients, et surtout la TABLE DES ERREURS CONNUES : à partir des
// coefficients tirés, il sait calculer la réponse fausse que produit chaque
// erreur typique, pour que le diagnostic (erreurs.js) la nomme.
//
// Lecture conseillée : d'abord LIBELLES_COMPETENCES, NIVEAUX et FORMES, puis
// le niveau 1, qui est le plus simple, puis les autres niveaux, qui suivent le
// même moule : tirer → construire → erreursConnues → correction.

import { polynome, facteur, carre, multiplier, versHtml, MOINS } from './moteur.js';

// ── Libellés et niveaux ──────────────────────────────────────────────────────

/** Les compétences, écrites pour un élève (la carte de progression les affiche). */
export const LIBELLES_COMPETENCES = {
  DIST: 'la distributivité',
  SIGNE: 'le signe devant la parenthèse',
  DOUBLE: 'la double distributivité',
  FACT_COMMUN: 'le facteur commun',
  IR_CARRE_PLUS: '(a + b)²',
  IR_CARRE_MOINS: '(a − b)²',
  IR_DIFF: '(a + b)(a − b)',
};

/** Les niveaux et leurs compétences : un niveau s'ouvre quand le précédent est maîtrisé. */
export const NIVEAUX = [
  { numero: 1, titre: 'Distributivité simple', competences: ['DIST', 'SIGNE'] },
  { numero: 2, titre: 'Double distributivité', competences: ['DOUBLE', 'SIGNE'] },
  { numero: 3, titre: 'Facteur commun', competences: ['FACT_COMMUN'] },
  { numero: 4, titre: 'Identités remarquables', competences: ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF'] },
];

// ── Les formes de factorisation ──────────────────────────────────────────────
// En factorisation, l'élève choisit d'abord une forme (par un bouton), puis
// remplit ses trous. Chaque forme déclare :
//   · libelle  : ce qu'affiche le bouton ;
//   · trous    : les noms des coefficients à saisir ;
//   · motif    : comment l'afficher, jeton par jeton ('$k' est un trou nommé
//                k, 'S' est le monôme du second terme, '²' un exposant, le
//                reste du texte) ;
//   · assembler(coefficients, second) : la forme (tableau de facteurs) que
//                donnent ces coefficients.
// `second` est le monôme que multiplie le second terme de chaque parenthèse :
// '1' d'habitude (3x + 4), 'y' pour les gabarits à deux lettres (3x + 4y).

/** Le facteur linéaire ax + b·second. */
function lineaire(a, b, second) {
  return facteur({ x: a, [second]: b });
}

export const FORMES = {
  k: {
    libelle: 'k(…)',
    trous: ['k', 'a', 'b'],
    motif: ['$k', '(', '$a', 'x', ' + ', '$b', 'S', ')'],
    assembler: (c, s) => [facteur(c.k), lineaire(c.a, c.b, s)],
  },
  x: {
    libelle: 'x(…)',
    trous: ['a', 'b'],
    motif: ['x', '(', '$a', 'x', ' + ', '$b', 'S', ')'],
    assembler: (c, s) => [facteur({ x: 1 }), lineaire(c.a, c.b, s)],
  },
  kx: {
    libelle: 'kx(…)',
    trous: ['k', 'a', 'b'],
    motif: ['$k', 'x', '(', '$a', 'x', ' + ', '$b', 'S', ')'],
    assembler: (c, s) => [facteur(c.k), facteur({ x: 1 }), lineaire(c.a, c.b, s)],
  },
  carre: {
    libelle: '(…)²',
    trous: ['a', 'b'],
    motif: ['(', '$a', 'x', ' + ', '$b', 'S', ')', '²'],
    assembler: (c, s) => [facteur({ x: c.a, [s]: c.b }, 2)],
  },
  produit: {
    libelle: '(…)(…)',
    trous: ['a', 'b', 'c', 'd'],
    motif: ['(', '$a', 'x', ' + ', '$b', 'S', ')', '(', '$c', 'x', ' + ', '$d', 'S', ')'],
    assembler: (c, s) => [lineaire(c.a, c.b, s), lineaire(c.c, c.d, s)],
  },
  diff: {
    libelle: '(… + …)(… − …)',
    trous: ['a', 'b', 'c', 'd'],
    motif: ['(', '$a', 'x', ' + ', '$b', 'S', ')', '(', '$c', 'x', ' − ', '$d', 'S', ')'],
    assembler: (c, s) => [lineaire(c.a, c.b, s), lineaire(c.c, -c.d, s)],
  },
};

// ── Petits outils partagés par les gabarits ─────────────────────────────────

/** « −3 » avec le moins typographique, pour les messages. */
export function nombreHtml(n) {
  return n < 0 ? `${MOINS}${Math.abs(n)}` : String(n);
}

/** Un nombre entre parenthèses s'il est négatif : « (−3) », sinon « 3 ». */
function entreParentheses(n) {
  return n < 0 ? `(${nombreHtml(n)})` : String(n);
}

/** Le PGCD de deux entiers (valeur absolue), par l'algorithme d'Euclide. */
function pgcd(a, b) {
  return b === 0 ? Math.abs(a) : pgcd(b, a % b);
}

/** La structure de réponse d'un développement de degré 2 selon la lettre. */
function structureDegre2(second) {
  return second === 'y' ? ['x2', 'xy', 'y2'] : ['x2', 'x', '1'];
}

// ── Niveau 1 : distributivité simple ─────────────────────────────────────────
// Deux gabarits qui partagent construction, erreurs et correction : seul le
// tirage change. Le second force un k négatif et un b négatif : c'est le
// « signe mangé » du brief, l'erreur la plus fréquente de ce niveau.

const distributivite = {
  /** Reçoit { k, a, b } ; l'énoncé est k(ax + b), l'attendu kax + kb. */
  construire({ k, a, b }) {
    return {
      enonce: [facteur(k), facteur({ x: a, 1: b })],
      attendu: polynome({ x: k * a, 1: k * b }),
      structure: ['x', '1'],
      forme: null,
      second: '1',
    };
  },
  erreursConnues(item) {
    const { k, a, b } = item.coefficients;
    return [
      {
        // k n'a multiplié que le premier terme.
        reponse: polynome({ x: k * a, 1: b }),
        code: 'DIST_PARTIELLE',
        message: `${nombreHtml(k)} multiplie les deux termes de la parenthèse, pas seulement ${a}x. Ici : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}.`,
      },
      {
        // Le signe du second terme n'a pas été changé.
        reponse: polynome({ x: k * a, 1: -k * b }),
        code: 'SIGNE_MANGE',
        message: `Attention au signe du second terme : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}.`,
      },
    ];
  },
  correction(item) {
    const { k, a, b } = item.coefficients;
    return [
      `${versHtml(item.enonce)} = ${nombreHtml(k)} × ${a}x + ${nombreHtml(k)} × ${entreParentheses(b)}`,
      `= ${versHtml(item.attendu)}`,
    ];
  },
};

const N1_DIST_DEV = {
  id: 'N1_DIST_DEV',
  niveau: 1,
  sens: 'developper',
  competences: ['DIST', 'SIGNE'],
  // k ∈ [−9, 9] sans 0 (dégénéré) ni 1 (trivial) ; a ∈ [1, 9] ; b ∈ [−9, 9] sans 0.
  tirer(h) {
    return { k: h.entierSauf(-9, 9, [0, 1]), a: h.entier(1, 9), b: h.entierSauf(-9, 9, [0]) };
  },
  ...distributivite,
};

const N1_SIGNE_DEV = {
  id: 'N1_SIGNE_DEV',
  niveau: 1,
  sens: 'developper',
  competences: ['SIGNE', 'DIST'],
  // Une fois sur deux k = −1 (l'énoncé commence par « −( »), sinon k ∈ [−9, −2].
  tirer(h) {
    const k = h.entier(0, 1) === 0 ? -1 : h.entier(-9, -2);
    return { k, a: h.entier(1, 9), b: -h.entier(1, 9) };
  },
  ...distributivite,
};

// ── Niveau 2 : double distributivité ─────────────────────────────────────────

const N2_DOUBLE_DEV = {
  id: 'N2_DOUBLE_DEV',
  niveau: 2,
  sens: 'developper',
  competences: ['DOUBLE', 'SIGNE'],
  // Coefficients dans [−6, 6] sans 0. On retire quand les termes croisés
  // s'annulent (ad + bc = 0) : l'erreur DOUBLE_PARTIELLE coïnciderait alors
  // avec la réponse juste, et le diagnostic ne pourrait plus la distinguer.
  tirer(h) {
    let c;
    do {
      c = { a: h.entierSauf(-6, 6, [0]), b: h.entierSauf(-6, 6, [0]), c: h.entierSauf(-6, 6, [0]), d: h.entierSauf(-6, 6, [0]) };
    } while (c.a * c.d + c.b * c.c === 0);
    return c;
  },
  /** Reçoit { a, b, c, d } ; l'énoncé est (ax + b)(cx + d). */
  construire({ a, b, c, d }) {
    return {
      enonce: [facteur({ x: a, 1: b }), facteur({ x: c, 1: d })],
      attendu: multiplier({ x: a, 1: b }, { x: c, 1: d }),
      structure: ['x2', 'x', '1'],
      forme: null,
      second: '1',
    };
  },
  erreursConnues(item) {
    const { a, b, c, d } = item.coefficients;
    const ac = a * c;
    const bd = b * d;
    const ad = a * d;
    const bc = b * c;
    const croises = `${nombreHtml(ad)}x et ${nombreHtml(bc)}x`;
    return [
      // Les extrêmes seulement : ac x² + bd.
      { reponse: polynome({ x2: ac, 1: bd }), code: 'DOUBLE_PARTIELLE', message: `Il manque les termes croisés : ${a}x × ${entreParentheses(d)} et ${entreParentheses(b)} × ${c}x, soit ${croises}.` },
      // Un terme croisé avec le mauvais signe (l'un ou l'autre).
      { reponse: polynome({ x2: ac, x: ad - bc, 1: bd }), code: 'CROISE_SIGNE', message: `Erreur de signe sur un terme croisé : ${entreParentheses(b)} × ${c}x = ${nombreHtml(bc)}x.` },
      { reponse: polynome({ x2: ac, x: -ad + bc, 1: bd }), code: 'CROISE_SIGNE', message: `Erreur de signe sur un terme croisé : ${a}x × ${entreParentheses(d)} = ${nombreHtml(ad)}x.` },
      // Un seul des deux termes croisés gardé.
      { reponse: polynome({ x2: ac, x: ad, 1: bd }), code: 'CROISE_SOMME', message: `Les deux termes croisés s’ajoutent : ${croises} donnent ${nombreHtml(ad + bc)}x.` },
      { reponse: polynome({ x2: ac, x: bc, 1: bd }), code: 'CROISE_SOMME', message: `Les deux termes croisés s’ajoutent : ${croises} donnent ${nombreHtml(ad + bc)}x.` },
    ];
  },
  correction(item) {
    const { a, b, c, d } = item.coefficients;
    return [
      `${versHtml(item.enonce)} = ${a}x × ${c}x + ${a}x × ${entreParentheses(d)} + ${entreParentheses(b)} × ${c}x + ${entreParentheses(b)} × ${entreParentheses(d)}`,
      `= ${versHtml({ x2: a * c })} + ${versHtml({ x: a * d })} + ${versHtml({ x: b * c })} + ${versHtml({ 1: b * d })}`,
      `= ${versHtml(item.attendu)}`,
    ];
  },
};

// ── Liste et fonctions d'accès ───────────────────────────────────────────────

export const GABARITS = [N1_DIST_DEV, N1_SIGNE_DEV, N2_DOUBLE_DEV];

export function gabaritParId(id) {
  const g = GABARITS.find((x) => x.id === id);
  if (!g) throw new Error(`Gabarit inconnu : ${id}`);
  return g;
}

/**
 * Fabrique l'item complet à partir d'un gabarit et de coefficients.
 * C'est ce qui rend un item REJOUABLE : l'historique ne garde que l'identifiant
 * du gabarit et les coefficients, et cette fonction refait le reste.
 */
export function construireItem(idGabarit, coefficients) {
  const g = gabaritParId(idGabarit);
  const construit = g.construire(coefficients);
  return {
    gabarit: g.id,
    niveau: g.niveau,
    sens: g.sens,
    competences: g.competences,
    coefficients,
    ...construit,
    mode: 'trous',
  };
}

/** Tire des coefficients puis construit l'item. `options.palier` sert au niveau 4. */
export function tirerItem(gabarit, hasard, options = {}) {
  return construireItem(gabarit.id, gabarit.tirer(hasard, options));
}
