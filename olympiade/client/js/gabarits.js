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

import { polynome, facteur, carre, multiplier, ajouter, soustraire, multiplierParEntier, versHtml, MOINS } from './moteur.js';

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
  RECO: 'reconnaître une identité',
  COMPOSE: 'factoriser une expression composée',
  PRODUIT_NUL: 'l’équation produit nul',
  CANONIQUE: 'la forme canonique',
};

/**
 * Les erreurs nommées, écrites pour le parent : la page parent compte les
 * erreurs par type, et un code (SIGNE_MANGE) ne se lit pas d'un coup d'œil.
 */
export const LIBELLES_ERREURS = {
  CALCUL: 'erreur de calcul (sans nom)',
  DIST_PARTIELLE: 'distributivité incomplète',
  SIGNE_MANGE: 'signe devant la parenthèse oublié',
  DOUBLE_PARTIELLE: 'double distributivité incomplète',
  CROISE_SIGNE: 'signe d’un terme croisé',
  CROISE_SOMME: 'termes croisés non additionnés',
  FACT_RESTE_FAUX: 'reste de la factorisation faux',
  FACT_INCOMPLETE: 'factorisation incomplète',
  DP_OUBLIE: 'double produit oublié',
  DP_MOITIE: 'double produit divisé par deux',
  SIGNE_CARRE: 'signe du carré',
  CARRE_COEF: 'carré d’un coefficient',
  DIFF_SIGNE: 'signe de la différence de carrés',
  RECO_FORME: 'mauvaise forme choisie',
  RECO_MANQUEE: 'identité non reconnue',
  RECO_FAUX_CARRE: 'faux carré pris pour une identité',
  RECO_SOMME_CARRES: 'somme de carrés prise pour une identité',
  COMPOSE_SIGNE: 'signe dans l’expression composée',
  PRODUIT_NUL_SIGNE: 'signe d’une solution',
  PRODUIT_NUL_COEF: 'division par le coefficient oubliée',
  CANO_MOITIE: 'moitié de b oubliée',
  CANO_CARRE: 'carré non retranché',
  CANO_SIGNE: 'signe dans la parenthèse canonique',
};

/**
 * Les niveaux, dans l'ordre de la Carte. `prerequis` : les niveaux à
 * maîtriser pour ouvrir celui-ci (par défaut, le précédent). Le bonus
 * demande les niveaux 4 et 5, pas le 6 (brief, niveau BONUS), et porte
 * `bonus: true` pour que la Carte le présente à part.
 */
export const NIVEAUX = [
  { numero: 1, titre: 'Distributivité simple', competences: ['DIST', 'SIGNE'] },
  { numero: 2, titre: 'Double distributivité', competences: ['DOUBLE', 'SIGNE'] },
  { numero: 3, titre: 'Facteur commun', competences: ['FACT_COMMUN'] },
  { numero: 4, titre: 'Identités remarquables', competences: ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF'] },
  { numero: 5, titre: 'Reconnaissance', competences: ['RECO'] },
  { numero: 6, titre: 'Expressions composées et produit nul', competences: ['COMPOSE', 'PRODUIT_NUL'] },
  { numero: 7, titre: 'Forme canonique', competences: ['CANONIQUE'], prerequis: [4, 5], bonus: true },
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
  aucune: {
    // Le niveau 5 demande « quelle identité ? » : « aucune » est une réponse,
    // sans trou, qui ne s'assemble en rien.
    libelle: 'Aucune identité',
    trous: [],
    motif: [],
    assembler: () => null,
  },
};

/** Les six formes des niveaux 3 et 4 : ce qu'un item propose quand son gabarit ne dit rien. */
export const FORMES_HISTORIQUES = ['k', 'x', 'kx', 'carre', 'produit', 'diff'];
/** Les modes de saisie qu'un gabarit admet par défaut. */
export const MODES_PAR_DEFAUT = ['trous', 'tuiles', 'chasse'];

// ── Petits outils partagés par les gabarits ─────────────────────────────────

/** « −3 » avec le moins typographique, pour les messages. */
export function nombreHtml(n) {
  return n < 0 ? `${MOINS}${Math.abs(n)}` : String(n);
}

/** Un nombre entre parenthèses s'il est négatif : « (−3) », sinon « 3 ». */
function entreParentheses(n) {
  return n < 0 ? `(${nombreHtml(n)})` : String(n);
}

/** « ax » lisible : « x » pour a = 1, « −x » pour a = −1, « 3x » sinon. */
function termeX(a) {
  if (a === 1) return 'x';
  if (a === -1) return `${MOINS}x`;
  return `${nombreHtml(a)}x`;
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
    // SIGNE_MANGE est listée en premier : quand k = −1, les deux erreurs
    // donnent la même réponse, et c'est le signe mangé qu'on veut nommer
    // (c'est l'erreur que le brief présente comme la plus fréquente).
    return [
      {
        // Le signe du second terme n'a pas été changé.
        reponse: polynome({ x: k * a, 1: -k * b }),
        code: 'SIGNE_MANGE',
        message: `Attention au signe du second terme : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}.`,
      },
      {
        // k n'a multiplié que le premier terme.
        reponse: polynome({ x: k * a, 1: b }),
        code: 'DIST_PARTIELLE',
        message: `${nombreHtml(k)} multiplie les deux termes de la parenthèse, pas seulement ${termeX(a)}. Ici : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}.`,
      },
    ];
  },
  correction(item) {
    const { k, a, b } = item.coefficients;
    return [
      `${versHtml(item.enonce)} = ${nombreHtml(k)} × ${termeX(a)} + ${entreParentheses(k)} × ${entreParentheses(b)}`,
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
      { reponse: polynome({ x2: ac, 1: bd }), code: 'DOUBLE_PARTIELLE', message: `Il manque les termes croisés : ${termeX(a)} × ${entreParentheses(d)} et ${entreParentheses(b)} × ${termeX(c)}, soit ${croises}.` },
      // Un terme croisé avec le mauvais signe (l'un ou l'autre).
      { reponse: polynome({ x2: ac, x: ad - bc, 1: bd }), code: 'CROISE_SIGNE', message: `Erreur de signe sur un terme croisé : ${entreParentheses(b)} × ${termeX(c)} = ${nombreHtml(bc)}x.` },
      { reponse: polynome({ x2: ac, x: -ad + bc, 1: bd }), code: 'CROISE_SIGNE', message: `Erreur de signe sur un terme croisé : ${termeX(a)} × ${entreParentheses(d)} = ${nombreHtml(ad)}x.` },
      // Un seul des deux termes croisés gardé.
      { reponse: polynome({ x2: ac, x: ad, 1: bd }), code: 'CROISE_SOMME', message: `Les deux termes croisés s’ajoutent : ${croises} donnent ${nombreHtml(ad + bc)}x.` },
      { reponse: polynome({ x2: ac, x: bc, 1: bd }), code: 'CROISE_SOMME', message: `Les deux termes croisés s’ajoutent : ${croises} donnent ${nombreHtml(ad + bc)}x.` },
    ];
  },
  correction(item) {
    const { a, b, c, d } = item.coefficients;
    return [
      `${versHtml(item.enonce)} = ${termeX(a)} × ${termeX(c)} + ${termeX(a)} × ${entreParentheses(d)} + ${entreParentheses(b)} × ${termeX(c)} + ${entreParentheses(b)} × ${entreParentheses(d)}`,
      `= ${versHtml({ x2: a * c })} + ${versHtml({ x: a * d })} + ${versHtml({ x: b * c })} + ${versHtml({ 1: b * d })}`,
      `= ${versHtml(item.attendu)}`,
    ];
  },
};

// ── Niveau 3 : facteur commun ────────────────────────────────────────────────
// Dans les trois gabarits, a et b sont premiers entre eux : ainsi la
// factorisation complète est unique, et toute autre forme égale à l'énoncé
// est incomplète (le diagnostic la repère par son contenu restant).

/** Tire a ∈ [1, 9] et b ∈ [−9, 9] \ {0} premiers entre eux. */
function tirerPremiersEntreEux(h) {
  let a;
  let b;
  do {
    a = h.entier(1, 9);
    b = h.entierSauf(-9, 9, [0]);
  } while (pgcd(a, b) !== 1);
  return { a, b };
}

/** L'attendu d'une factorisation : la forme, ses coefficients, et les facteurs assemblés. */
function attenduFactorise(forme, coefficients, second = '1') {
  return { forme, coefficients, facteurs: FORMES[forme].assembler(coefficients, second) };
}

const N3_FACT_K = {
  id: 'N3_FACT_K',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer(h) {
    return { k: h.entier(2, 9), ...tirerPremiersEntreEux(h) };
  },
  /** Reçoit { k, a, b } ; l'énoncé est kax + kb, l'attendu k(ax + b). */
  construire({ k, a, b }) {
    return { enonce: polynome({ x: k * a, 1: k * b }), attendu: attenduFactorise('k', { k, a, b }), structure: null, forme: 'k', second: '1' };
  },
  erreursConnues(item) {
    const { k, a, b } = item.coefficients;
    return [
      // Le signe du second terme perdu dans la parenthèse.
      { reponse: { forme: 'k', coefficients: { k, a, b: -b } }, code: 'FACT_RESTE_FAUX', message: `Le signe dans la parenthèse : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}, donc c’est ${entreParentheses(b)} qui reste.` },
      // Le premier terme divisé par k, pas le second.
      { reponse: { forme: 'k', coefficients: { k, a, b: k * b } }, code: 'FACT_RESTE_FAUX', message: `Tu as divisé le premier terme par ${k}, mais pas le second : ${nombreHtml(k * b)} ÷ ${k} = ${nombreHtml(b)}.` },
    ];
  },
  correction(item) {
    const { k, a, b } = item.coefficients;
    return [`${versHtml(item.enonce)} = ${k} × ${termeX(a)} + ${k} × ${entreParentheses(b)}`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N3_FACT_X = {
  id: 'N3_FACT_X',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer(h) {
    return tirerPremiersEntreEux(h);
  },
  /** Reçoit { a, b } ; l'énoncé est ax² + bx, l'attendu x(ax + b). */
  construire({ a, b }) {
    return { enonce: polynome({ x2: a, x: b }), attendu: attenduFactorise('x', { a, b }), structure: null, forme: 'x', second: '1' };
  },
  erreursConnues(item) {
    const { a, b } = item.coefficients;
    return [
      { reponse: { forme: 'x', coefficients: { a, b: -b } }, code: 'FACT_RESTE_FAUX', message: `Le signe : ${nombreHtml(b)}x = x × ${entreParentheses(b)}, donc ${entreParentheses(b)} reste dans la parenthèse.` },
    ];
  },
  correction(item) {
    const { a, b } = item.coefficients;
    return [`${versHtml(item.enonce)} = x × ${termeX(a)} + x × ${entreParentheses(b)}`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N3_FACT_KX = {
  id: 'N3_FACT_KX',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer(h) {
    return { k: h.entier(2, 9), ...tirerPremiersEntreEux(h) };
  },
  /** Reçoit { k, a, b } ; l'énoncé est kax² + kbx, l'attendu kx(ax + b). */
  construire({ k, a, b }) {
    return { enonce: polynome({ x2: k * a, x: k * b }), attendu: attenduFactorise('kx', { k, a, b }), structure: null, forme: 'kx', second: '1' };
  },
  erreursConnues(item) {
    const { k, a, b } = item.coefficients;
    return [
      { reponse: { forme: 'kx', coefficients: { k, a, b: -b } }, code: 'FACT_RESTE_FAUX', message: `Le signe dans la parenthèse : ${nombreHtml(k * b)}x = ${k}x × ${entreParentheses(b)}.` },
      // k sorti, mais pas x : la forme k(…) ne peut pas donner un x².
      { reponse: { forme: 'k', coefficients: { k, a, b } }, code: 'FACT_INCOMPLETE', message: `${k} est bien en facteur, mais x aussi : les deux termes contiennent x. Le facteur commun est ${k}x.` },
    ];
  },
  correction(item) {
    const { k, a, b } = item.coefficients;
    return [`${versHtml(item.enonce)} = ${k}x × ${termeX(a)} + ${k}x × ${entreParentheses(b)}`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

// ── Niveau 4 : identités remarquables ────────────────────────────────────────
// Trois paliers, choisis par l'engin : a = x ; puis a = 2x ou 3x ; puis une
// seconde lettre (b porte y). Dans ce qui suit, `a` désigne le coefficient
// de x et `b` le second terme, toujours positif dans les coefficients : le
// signe est porté par l'identité.

function tirerIdentite(h, options = {}) {
  const palier = options.palier ?? 1;
  const second = palier === 3 ? 'y' : '1';
  let a;
  let b;
  do {
    a = palier === 1 ? 1 : palier === 2 ? h.entier(2, 3) : h.entier(1, 3);
    b = second === 'y' ? h.entier(1, 3) : h.entier(1, 9);
  } while (pgcd(a, b) !== 1); // sinon (2x + 2)² = 4(x + 1)² : l'attendu aurait un contenu
  return { a, b, second };
}

/** Les monômes du développement : x·second et second². */
function monomesIdentite(second) {
  return second === 'y' ? { xs: 'xy', s2: 'y2' } : { xs: 'x', s2: '1' };
}

/** L'erreur CARRE_COEF en développement (2x au carré donne 2x²), seulement si a ≥ 2. */
function erreurCarreCoef(a, b, second, signeDP, signeB2) {
  if (a < 2) return [];
  const { xs, s2 } = monomesIdentite(second);
  return [{
    reponse: polynome({ x2: a, [xs]: signeDP * 2 * a * b, [s2]: signeB2 * b * b }),
    code: 'CARRE_COEF',
    message: `(${a}x)² = ${a}x × ${a}x = ${a * a}x², pas ${a}x².`,
  }];
}

/** Construit l'item d'un carré : (ax ± b)², selon le signe. */
function construireCarre(signe) {
  return ({ a, b, second }) => {
    const base = { x: a, [second]: signe * b };
    return { enonce: [facteur(base, 2)], attendu: carre(base), structure: structureDegre2(second), forme: null, second };
  };
}

function correctionCarre(item, signe) {
  const { a, b, second } = item.coefficients;
  const s = second === 'y' ? 'y' : '';
  const op = signe > 0 ? '+' : MOINS;
  return [
    `${versHtml(item.enonce)} = (${termeX(a)})² ${op} 2 × ${termeX(a)} × ${b}${s} + (${b}${s})²`,
    `= ${versHtml(item.attendu)}`,
  ];
}

const N4_CARRE_PLUS_DEV = {
  id: 'N4_CARRE_PLUS_DEV',
  niveau: 4,
  sens: 'developper',
  competences: ['IR_CARRE_PLUS'],
  tirer: tirerIdentite,
  construire: construireCarre(1),
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    const { xs, s2 } = monomesIdentite(second);
    const s = second === 'y' ? 'y' : '';
    const m = xs === 'xy' ? 'xy' : 'x';
    return [
      { reponse: polynome({ x2: a * a, [s2]: b * b }), code: 'DP_OUBLIE', message: `Tu as écrit a² + b² : il manque le double produit 2ab. Ici : 2 × ${a}x × ${b}${s} = ${2 * a * b}${m}.` },
      { reponse: polynome({ x2: a * a, [xs]: a * b, [s2]: b * b }), code: 'DP_MOITIE', message: `Le double produit est 2ab, pas ab : 2 × ${a}x × ${b}${s} = ${2 * a * b}${m}.` },
      ...erreurCarreCoef(a, b, second, 1, 1),
    ];
  },
  correction: (item) => correctionCarre(item, 1),
};

const N4_CARRE_MOINS_DEV = {
  id: 'N4_CARRE_MOINS_DEV',
  niveau: 4,
  sens: 'developper',
  competences: ['IR_CARRE_MOINS'],
  tirer: tirerIdentite,
  construire: construireCarre(-1),
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    const { xs, s2 } = monomesIdentite(second);
    const s = second === 'y' ? 'y' : '';
    const m = xs === 'xy' ? 'xy' : 'x';
    return [
      { reponse: polynome({ x2: a * a, [s2]: b * b }), code: 'DP_OUBLIE', message: `Tu as écrit a² + b² : il manque le double produit. Ici : ${MOINS}2 × ${a}x × ${b}${s} = ${nombreHtml(-2 * a * b)}${m}.` },
      { reponse: polynome({ x2: a * a, [xs]: -a * b, [s2]: b * b }), code: 'DP_MOITIE', message: `Le double produit est 2ab, pas ab : 2 × ${a}x × ${b}${s} = ${2 * a * b}${m}.` },
      { reponse: polynome({ x2: a * a, [xs]: -2 * a * b, [s2]: -b * b }), code: 'SIGNE_CARRE', message: `(${MOINS}${b}${s})² = +${b * b}${s ? 'y²' : ''} : un carré est toujours positif.` },
      ...erreurCarreCoef(a, b, second, -1, 1),
    ];
  },
  correction: (item) => correctionCarre(item, -1),
};

const N4_DIFF_DEV = {
  id: 'N4_DIFF_DEV',
  niveau: 4,
  sens: 'developper',
  competences: ['IR_DIFF'],
  tirer: tirerIdentite,
  /** L'énoncé est (ax + b)(ax − b), l'attendu a²x² − b². Le trou du milieu attend 0. */
  construire({ a, b, second }) {
    const { s2 } = monomesIdentite(second);
    return {
      enonce: [facteur({ x: a, [second]: b }), facteur({ x: a, [second]: -b })],
      attendu: polynome({ x2: a * a, [s2]: -b * b }),
      structure: structureDegre2(second),
      forme: null,
      second,
    };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    const { s2 } = monomesIdentite(second);
    const s = second === 'y' ? 'y' : '';
    return [
      { reponse: polynome({ x2: a * a, [s2]: b * b }), code: 'DIFF_SIGNE', message: `(a + b)(a − b) = a² − b² : le carré de ${b}${s} se soustrait.` },
      ...erreurCarreCoef(a, b, second, 0, -1),
    ];
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${termeX(a)})² ${MOINS} (${b}${s})²`, `= ${versHtml(item.attendu)}`];
  },
};

// Les factorisations : l'énoncé est le développement, l'attendu la forme.

/** Les erreurs CARRE_COEF en factorisation : a² pris pour a, ou b² pris pour b. */
function erreursCarreCoefFact(forme, a, b, signeB, second) {
  const erreurs = [];
  if (a >= 2) {
    const coefficients = forme === 'diff' ? { a: a * a, b, c: a * a, d: b } : { a: a * a, b: signeB * b };
    erreurs.push({ reponse: { forme, coefficients }, code: 'CARRE_COEF', message: `${a * a}x² est le carré de ${a}x, pas de ${a * a}x.` });
  }
  if (b >= 2) {
    const s = second === 'y' ? 'y²' : '';
    const coefficients = forme === 'diff' ? { a, b: b * b, c: a, d: b * b } : { a, b: signeB * b * b };
    erreurs.push({ reponse: { forme, coefficients }, code: 'CARRE_COEF', message: `${b * b}${s} est le carré de ${b}${second === 'y' ? 'y' : ''}, pas de ${b * b}.` });
  }
  return erreurs;
}

const N4_CARRE_PLUS_FACT = {
  id: 'N4_CARRE_PLUS_FACT',
  niveau: 4,
  sens: 'factoriser',
  competences: ['IR_CARRE_PLUS'],
  tirer: tirerIdentite,
  construire({ a, b, second }) {
    return { enonce: carre({ x: a, [second]: b }), attendu: attenduFactorise('carre', { a, b }, second), structure: null, forme: 'carre', second };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    return [
      { reponse: { forme: 'carre', coefficients: { a, b: -b } }, code: 'SIGNE_CARRE', message: `Le double produit est positif (+${2 * a * b}), donc c’est (a + b)², pas (a − b)².` },
      ...erreursCarreCoefFact('carre', a, b, 1, second),
    ];
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${termeX(a)})² + 2 × ${termeX(a)} × ${b}${s} + (${b}${s})²`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N4_CARRE_MOINS_FACT = {
  id: 'N4_CARRE_MOINS_FACT',
  niveau: 4,
  sens: 'factoriser',
  competences: ['IR_CARRE_MOINS'],
  tirer: tirerIdentite,
  construire({ a, b, second }) {
    return { enonce: carre({ x: a, [second]: -b }), attendu: attenduFactorise('carre', { a, b: -b }, second), structure: null, forme: 'carre', second };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    return [
      { reponse: { forme: 'carre', coefficients: { a, b } }, code: 'SIGNE_CARRE', message: `Le double produit est négatif (${MOINS}${2 * a * b}), donc c’est (a − b)², pas (a + b)².` },
      ...erreursCarreCoefFact('carre', a, b, -1, second),
    ];
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${termeX(a)})² ${MOINS} 2 × ${termeX(a)} × ${b}${s} + (${b}${s})²`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N4_DIFF_FACT = {
  id: 'N4_DIFF_FACT',
  niveau: 4,
  sens: 'factoriser',
  competences: ['IR_DIFF'],
  tirer: tirerIdentite,
  construire({ a, b, second }) {
    const { s2 } = monomesIdentite(second);
    return { enonce: polynome({ x2: a * a, [s2]: -b * b }), attendu: attenduFactorise('diff', { a, b, c: a, d: b }, second), structure: null, forme: 'diff', second };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    return erreursCarreCoefFact('diff', a, b, 1, second);
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${termeX(a)})² ${MOINS} (${b}${s})²`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

// ── Niveau 5 : reconnaissance ────────────────────────────────────────────────
// « Quelle identité s'applique, ou aucune ? » Trois gabarits reprennent les
// identités du niveau 4 (sans seconde lettre) et un quatrième pose les
// pièges du brief. Tous offrent trois formes : (…)², (… + …)(… − …) et
// « Aucune identité ». Pas de tuiles : elles donneraient la forme.

/** Les formes offertes au niveau 5 : les deux identités, et « aucune ». */
const FORMES_RECO = ['carre', 'diff', 'aucune'];
/** Les modes admis au niveau 5 : pas de tuiles, elles trahiraient la forme. */
const MODES_RECO = ['trous', 'chasse'];

/**
 * Tire a de 1 à 3, b de 1 à 9, premiers entre eux, jamais de seconde lettre :
 * au niveau 5 on reconnaît, on ne jongle pas avec deux lettres.
 * Reçoit : le générateur. Renvoie : { a, b, second: '1' }.
 */
function tirerReco(h) {
  let a;
  let b;
  do {
    a = h.entier(1, 3);
    b = h.entier(1, 9);
  } while (pgcd(a, b) !== 1);
  return { a, b, second: '1' };
}

/**
 * L'erreur « aucune identité » répondue à une vraie identité (RECO_MANQUEE,
 * le miroir des deux erreurs nommées du brief).
 * Reçoit : l'item. Renvoie : une entrée de table.
 */
function erreurManquee(item) {
  return {
    reponse: { forme: 'aucune', coefficients: {} },
    code: 'RECO_MANQUEE',
    message: `C’est bien une identité : ${versTexte(item.attendu.facteurs)}. Regarde le double produit et son signe.`,
  };
}

/**
 * Un gabarit de reconnaissance bâti sur un gabarit de factorisation du
 * niveau 4 : même construction, mêmes erreurs, même correction, plus
 * RECO_MANQUEE ; compétence RECO, formes et modes du niveau 5.
 * Reçoit : l'identifiant du nouveau gabarit et le gabarit modèle.
 * Renvoie : le gabarit du niveau 5.
 */
function gabaritReco(id, modele) {
  return {
    id,
    niveau: 5,
    sens: 'factoriser',
    competences: ['RECO'],
    formes: FORMES_RECO,
    modes: MODES_RECO,
    tirer: tirerReco,
    construire: modele.construire,
    erreursConnues: (item) => [...modele.erreursConnues(item), erreurManquee(item)],
    correction: modele.correction,
  };
}

const N5_RECO_CARRE_PLUS = gabaritReco('N5_RECO_CARRE_PLUS', N4_CARRE_PLUS_FACT);
const N5_RECO_CARRE_MOINS = gabaritReco('N5_RECO_CARRE_MOINS', N4_CARRE_MOINS_FACT);
const N5_RECO_DIFF = gabaritReco('N5_RECO_DIFF', N4_DIFF_FACT);

/**
 * Le gabarit des pièges : une expression qui RESSEMBLE à une identité sans
 * en être une. La bonne réponse est « aucune identité » ; l'attendu porte
 * le code et le message de l'erreur que fait l'élève qui factorise quand même.
 */
const N5_RECO_AUCUNE = {
  id: 'N5_RECO_AUCUNE',
  niveau: 5,
  sens: 'factoriser',
  competences: ['RECO'],
  formes: FORMES_RECO,
  modes: MODES_RECO,
  // Trois pièges : somme de carrés x² + b² ; faux carré x² ± 2bx + c avec
  // c ≠ b² ; faux double produit x² ± cx + b² avec c ≠ 2b.
  tirer(h) {
    const piege = h.choisir(['somme', 'fauxCarre', 'fauxDouble']);
    if (piege === 'somme') return { piege, b: h.entier(1, 9), c: 0, signe: 1 };
    const b = h.entier(1, 4);
    const signe = h.choisir([1, -1]);
    // Faux carré : c proche de b² (de b² − 3 à b² + 3), jamais b², jamais < 1.
    if (piege === 'fauxCarre') return { piege, b, c: h.entierSauf(Math.max(1, b * b - 3), b * b + 3, [b * b]), signe };
    // Faux double produit : le coefficient de x n'est pas 2b.
    return { piege, b, c: h.entierSauf(1, 9, [2 * b]), signe };
  },
  construire({ piege, b, c, signe }) {
    let enonce;
    if (piege === 'somme') enonce = polynome({ x2: 1, 1: b * b });
    else if (piege === 'fauxCarre') enonce = polynome({ x2: 1, x: 2 * b * signe, 1: c });
    else enonce = polynome({ x2: 1, x: c * signe, 1: b * b });
    const tentant = carre({ x: 1, 1: signe * b }); // le carré que l'élève pourrait croire voir
    const code = piege === 'somme' ? 'RECO_SOMME_CARRES' : 'RECO_FAUX_CARRE';
    const message = piege === 'somme'
      ? `x² + ${b * b} est une somme de deux carrés : aucune identité ne s’applique.`
      : `Ce n’est pas un carré parfait : (x ${signe > 0 ? '+' : MOINS} ${b})² = ${versTexte(tentant)}, pas ${versTexte(enonce)}.`;
    return { enonce, attendu: { forme: 'aucune', coefficients: {}, code, message }, structure: null, forme: 'aucune', second: '1' };
  },
  /** Les factorisations tentantes, toutes nommées du code du piège. */
  erreursConnues(item) {
    const { piege, b, signe } = item.coefficients;
    const { code, message } = item.attendu;
    if (piege === 'somme') {
      // x² + 9 : les deux carrés (x ± 3)² et la différence (x + 3)(x − 3)
      // sont tentants ; avec « aucune », ce sont les quatre choix de la chasse.
      return [
        { reponse: { forme: 'carre', coefficients: { a: 1, b } }, code, message },
        { reponse: { forme: 'carre', coefficients: { a: 1, b: -b } }, code, message },
        { reponse: { forme: 'diff', coefficients: { a: 1, b, c: 1, d: b } }, code, message },
      ];
    }
    return [{ reponse: { forme: 'carre', coefficients: { a: 1, b: signe * b } }, code, message }];
  },
  correction(item) {
    const { piege, b, signe } = item.coefficients;
    if (piege === 'somme') {
      return [`${versHtml(item.enonce)} = x² + ${b}² : une somme de deux carrés.`, 'Aucune identité ne s’applique.'];
    }
    return [
      `(x ${signe > 0 ? '+' : MOINS} ${b})² = ${versHtml(carre({ x: 1, 1: signe * b }))}, ce n’est pas ${versHtml(item.enonce)}.`,
      'Aucune identité ne s’applique (l’expression peut avoir une autre factorisation, mais ce n’est pas une identité).',
    ];
  },
};

// ── Niveau 6 : expressions composées et équation produit nul ─────────────────
// Deux gabarits de factorisation dont l'énoncé est une expression que le
// moteur ne sait pas afficher (une différence de carrés, une somme de
// produits) : chaque item porte enonceHtml, et enonce reste le polynôme
// développé que le juge compare. Puis une nature nouvelle : résoudre
// (ax + b)(cx + d) = 0, les solutions toujours entières par construction.

/**
 * Une expression en texte brut pour un MESSAGE (affiché en textContent, pas
 * en HTML) : l'exposant devient le caractère « ² ».
 * Reçoit : un polynôme ou une forme. Renvoie : du texte sans balise.
 */
function versTexte(objet) {
  return versHtml(objet).replaceAll('<sup>2</sup>', '²');
}

/** Le HTML d'un facteur linéaire entre parenthèses : « (2x + 1) ». */
function parenthese(p) {
  return `(${versHtml(p)})`;
}

/**
 * La même parenthèse, insécable, pour un énoncé : sur un téléphone, un
 * énoncé composé se coupe entre les facteurs, jamais au milieu d'un.
 */
function parentheseInsecable(p) {
  return `<span class="insecable">${parenthese(p)}</span>`;
}

const N6_COMPOSE_DIFF = {
  id: 'N6_COMPOSE_DIFF',
  niveau: 6,
  sens: 'factoriser',
  competences: ['COMPOSE'],
  formes: ['produit'],
  // A = ax + b, B = cx + d. On retire tant que (A + B) ou (A − B) serait un
  // nombre, un multiple de x, ou aurait un contenu : la réponse attendue
  // doit être une factorisation complète en deux facteurs du premier degré.
  tirer(h) {
    let a; let b; let c; let d;
    do {
      a = h.entier(1, 3); c = h.entier(1, 3);
      b = h.entierSauf(-5, 5, [0]); d = h.entierSauf(-5, 5, [0]);
    } while (a === c || b + d === 0 || b - d === 0 || pgcd(a + c, b + d) !== 1 || pgcd(a - c, b - d) !== 1);
    return { a, b, c, d };
  },
  construire({ a, b, c, d }) {
    const A = polynome({ x: a, 1: b });
    const B = polynome({ x: c, 1: d });
    return {
      enonce: soustraire(carre(A), carre(B)),
      enonceHtml: `${parentheseInsecable(A)}<sup>2</sup> ${MOINS} ${parentheseInsecable(B)}<sup>2</sup>`,
      attendu: attenduFactorise('produit', { a: a + c, b: b + d, c: a - c, d: b - d }),
      structure: null,
      forme: 'produit',
      second: '1',
    };
  },
  erreursConnues(item) {
    const { a, b, c, d } = item.coefficients;
    const B = polynome({ x: c, 1: d });
    return [{
      // Dans A − B, le second terme de B n'a pas changé de signe.
      reponse: { forme: 'produit', coefficients: { a: a + c, b: b + d, c: a - c, d: b + d } },
      code: 'COMPOSE_SIGNE',
      message: `Dans A − B, tout B change de signe : −${parenthese(B)} = ${versHtml(multiplierParEntier(B, -1))}.`,
    }];
  },
  correction(item) {
    const { a, b, c, d } = item.coefficients;
    const A = polynome({ x: a, 1: b });
    const B = polynome({ x: c, 1: d });
    return [
      `A = ${versHtml(A)} et B = ${versHtml(B)} : A² − B² = (A + B)(A − B)`,
      `= ${parenthese(ajouter(A, B))}${parenthese(soustraire(A, B))}`,
    ];
  },
};

const N6_COMPOSE_COMMUN = {
  id: 'N6_COMPOSE_COMMUN',
  niveau: 6,
  sens: 'factoriser',
  competences: ['COMPOSE'],
  formes: ['produit'],
  // C = ax + b en facteur commun, P = cx + d, Q = ex + f, signe ± entre les
  // deux produits. Le reste (P ± Q) ne doit être ni un nombre, ni kx, ni
  // avoir un contenu.
  tirer(h) {
    let a; let b; let c; let d; let e; let f; let signe;
    do {
      a = h.entier(1, 3); b = h.entierSauf(-5, 5, [0]);
      c = h.entier(1, 4); d = h.entierSauf(-6, 6, [0]);
      e = h.entier(1, 4); f = h.entierSauf(-6, 6, [0]);
      signe = h.choisir([1, -1]);
    } while (pgcd(a, b) !== 1 || c + signe * e === 0 || d + signe * f === 0 || pgcd(c + signe * e, d + signe * f) !== 1);
    return { a, b, c, d, e, f, signe };
  },
  construire({ a, b, c, d, e, f, signe }) {
    const C = polynome({ x: a, 1: b });
    const P = polynome({ x: c, 1: d });
    const Q = polynome({ x: e, 1: f });
    return {
      enonce: ajouter(multiplier(C, P), multiplierParEntier(multiplier(C, Q), signe)),
      enonceHtml: `${parentheseInsecable(C)}${parentheseInsecable(P)} ${signe > 0 ? '+' : MOINS} ${parentheseInsecable(C)}${parentheseInsecable(Q)}`,
      attendu: attenduFactorise('produit', { a, b, c: c + signe * e, d: d + signe * f }),
      structure: null,
      forme: 'produit',
      second: '1',
    };
  },
  erreursConnues(item) {
    const { a, b, c, d, e, f, signe } = item.coefficients;
    const Q = polynome({ x: e, 1: f });
    return [{
      // Le signe devant le second produit n'a pas été distribué à f.
      reponse: { forme: 'produit', coefficients: { a, b, c: c + signe * e, d: d - signe * f } },
      code: 'COMPOSE_SIGNE',
      message: signe < 0
        ? `Le moins s’applique à tout ${parenthese(Q)} : −${parenthese(Q)} = ${versHtml(multiplierParEntier(Q, -1))}.`
        : `On ajoute tout ${parenthese(Q)}, y compris ${nombreHtml(f)}.`,
    }];
  },
  correction(item) {
    const { a, b, c, d, e, f, signe } = item.coefficients;
    const C = polynome({ x: a, 1: b });
    const P = polynome({ x: c, 1: d });
    const Q = polynome({ x: e, 1: f });
    const reste = ajouter(P, multiplierParEntier(Q, signe));
    return [
      `Le facteur commun est ${parenthese(C)} : ${parenthese(C)}[${parenthese(P)} ${signe > 0 ? '+' : MOINS} ${parenthese(Q)}]`,
      `= ${parenthese(C)}${parenthese(reste)}`,
    ];
  },
};

const N6_PRODUIT_NUL = {
  id: 'N6_PRODUIT_NUL',
  niveau: 6,
  sens: 'resoudre',
  competences: ['PRODUIT_NUL'],
  modes: ['trous', 'chasse'],
  // On tire les SOLUTIONS, puis les facteurs (a·x − a·r) : x = r est entier
  // par construction, et a de 1 à 3 oblige parfois à diviser.
  tirer(h) {
    let r1; let r2;
    do { r1 = h.entier(-9, 9); r2 = h.entier(-9, 9); } while (r1 === r2);
    return { r1, r2, a1: h.entier(1, 3), a2: h.entier(1, 3) };
  },
  construire({ r1, r2, a1, a2 }) {
    const f1 = facteur({ x: a1, 1: -a1 * r1 });
    const f2 = facteur({ x: a2, 1: -a2 * r2 });
    // enonce : la forme (deux facteurs), ce que le moteur sait afficher ;
    // enonceHtml ajoute le « = 0 » de l'équation.
    return { enonce: [f1, f2], enonceHtml: `${versHtml([f1, f2])} = 0`, attendu: { solutions: [r1, r2] }, structure: null, forme: null, second: '1' };
  },
  /**
   * Les signes inversés (une solution ou les deux), et l'oubli de diviser
   * par a (x = −b au lieu de −b/a). On écarte les variantes qui redonnent la
   * juste (racine nulle : −0 = 0) ou deux solutions égales.
   */
  erreursConnues(item) {
    const { r1, r2, a1, a2 } = item.coefficients;
    // Le message désigne le facteur dont le signe a été inversé : le premier
    // si s1 n'est plus r1, sinon le second.
    const signe = (s1, s2) => {
      const [a, r] = s1 !== r1 ? [a1, r1] : [a2, r2];
      return {
        reponse: { solutions: [s1, s2] },
        code: 'PRODUIT_NUL_SIGNE',
        message: `Si ${versHtml([facteur({ x: a, 1: -a * r })])} = 0, alors x = ${nombreHtml(r)} : on change le signe en passant de l’autre côté.`,
      };
    };
    // Le message désigne chaque facteur dont la solution n'a pas été divisée.
    const division = (a, r) => `${a}x = ${nombreHtml(a * r)} donc x = ${nombreHtml(r)}`;
    const coef = (s1, s2) => {
      const etapes = [];
      if (s1 !== r1) etapes.push(division(a1, r1));
      if (s2 !== r2) etapes.push(division(a2, r2));
      return {
        reponse: { solutions: [s1, s2] },
        code: 'PRODUIT_NUL_COEF',
        message: `Il reste à diviser par le coefficient de x : ${etapes.join(' ; ')}.`,
      };
    };
    const candidates = [signe(-r1, r2), signe(r1, -r2), signe(-r1, -r2)];
    if (a1 > 1) candidates.push(coef(a1 * r1, r2));
    if (a2 > 1) candidates.push(coef(r1, a2 * r2));
    if (a1 > 1 && a2 > 1) candidates.push(coef(a1 * r1, a2 * r2));
    const memePaire = (s) => s.includes(r1) && s.includes(r2);
    return candidates
      .map((e) => ({ ...e, reponse: { solutions: e.reponse.solutions.map((s) => (s === 0 ? 0 : s)) } })) // jamais −0
      .filter((e) => e.reponse.solutions[0] !== e.reponse.solutions[1] && !memePaire(e.reponse.solutions));
  },
  correction(item) {
    const { r1, r2, a1, a2 } = item.coefficients;
    return [
      `${versHtml([facteur({ x: a1, 1: -a1 * r1 })])} = 0 donc x = ${nombreHtml(r1)}`,
      `${versHtml([facteur({ x: a2, 1: -a2 * r2 })])} = 0 donc x = ${nombreHtml(r2)}`,
    ];
  },
};

// ── Bonus : forme canonique ──────────────────────────────────────────────────
// x² + bx + c = (x + b/2)² + (c − b²/4), avec b PAIR pour rester en entiers
// (brief). Une nature nouvelle : la réponse est la paire { p, q }.

/**
 * « (x + 3)² − 16 », avec les signes typographiques, pour la correction.
 * Reçoit : p et q entiers. Renvoie : du texte (sans « + 0 » quand q est nul).
 */
function canoniqueHtml(p, q) {
  const dedans = p === 0 ? 'x' : `x ${p < 0 ? MOINS : '+'} ${Math.abs(p)}`;
  const fin = q === 0 ? '' : ` ${q < 0 ? MOINS : '+'} ${Math.abs(q)}`;
  return `(${dedans})²${fin}`;
}

const BONUS_CANONIQUE = {
  id: 'BONUS_CANONIQUE',
  niveau: 7,
  sens: 'canonique',
  competences: ['CANONIQUE'],
  modes: ['trous', 'chasse'],
  // b pair de −8 à 8 sans 0 (2 × un entier de −4 à 4 sans 0), c de −9 à 9.
  tirer(h) {
    return { b: 2 * h.entierSauf(-4, 4, [0]), c: h.entier(-9, 9) };
  },
  construire({ b, c }) {
    return { enonce: polynome({ x2: 1, x: b, 1: c }), attendu: { p: b / 2, q: c - (b * b) / 4 }, structure: null, forme: null, second: '1' };
  },
  /** Les trois erreurs du brief : b au lieu de b/2 (deux variantes), p² non retranché, signe de p inversé. */
  erreursConnues(item) {
    const { b, c } = item.coefficients;
    const p = b / 2;
    const q = c - (b * b) / 4;
    const moitie = `Le double produit vaut ${nombreHtml(b)}x, donc dans la parenthèse c’est la moitié : ${nombreHtml(p)}.`;
    return [
      { reponse: { p: b, q: c - b * b }, code: 'CANO_MOITIE', message: moitie },
      { reponse: { p: b, q: c }, code: 'CANO_MOITIE', message: moitie },
      { reponse: { p, q: c }, code: 'CANO_CARRE', message: `(x ${p < 0 ? MOINS : '+'} ${Math.abs(p)})² fait apparaître ${p * p} en trop : il faut le retrancher, ${nombreHtml(c)} − ${p * p} = ${nombreHtml(q)}.` },
      { reponse: { p: -p, q }, code: 'CANO_SIGNE', message: `Le signe dans la parenthèse est celui de ${nombreHtml(b)}x : (x ${p < 0 ? MOINS : '+'} ${Math.abs(p)})².` },
    ];
  },
  correction(item) {
    const { b, c } = item.coefficients;
    const p = b / 2;
    return [
      `${versHtml(item.enonce)} = (x ${p < 0 ? MOINS : '+'} ${Math.abs(p)})² ${MOINS} ${p * p} ${c < 0 ? MOINS : '+'} ${Math.abs(c)}`,
      `= ${canoniqueHtml(p, c - p * p)}`,
    ];
  },
};

// ── Liste et fonctions d'accès ───────────────────────────────────────────────

export const GABARITS = [
  N1_DIST_DEV, N1_SIGNE_DEV,
  N2_DOUBLE_DEV,
  N3_FACT_K, N3_FACT_X, N3_FACT_KX,
  N4_CARRE_PLUS_DEV, N4_CARRE_PLUS_FACT,
  N4_CARRE_MOINS_DEV, N4_CARRE_MOINS_FACT,
  N4_DIFF_DEV, N4_DIFF_FACT,
  N5_RECO_CARRE_PLUS, N5_RECO_CARRE_MOINS, N5_RECO_DIFF, N5_RECO_AUCUNE,
  N6_COMPOSE_DIFF, N6_COMPOSE_COMMUN, N6_PRODUIT_NUL,
  BONUS_CANONIQUE,
];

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
    formes: g.formes ?? FORMES_HISTORIQUES, // les boutons de forme offerts (factorisation)
    modes: g.modes ?? MODES_PAR_DEFAUT,     // les modes de saisie admis
    ...construit,                           // enonce, attendu, structure, forme, second, et enonceHtml s'il existe
    mode: 'trous',
  };
}

/** Tire des coefficients puis construit l'item. `options.palier` sert au niveau 4. */
export function tirerItem(gabarit, hasard, options = {}) {
  return construireItem(gabarit.id, gabarit.tirer(hasard, options));
}
