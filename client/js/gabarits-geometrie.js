// client/js/gabarits-geometrie.js — les gabarits des gestes de géométrie (4e : Pythagore).
//
// Rôle : la troisième famille de gestes (tranche 12), pour Saul, en 4e. Le
// théorème de Pythagore et ce qu'il demande : connaître les carrés parfaits et
// leurs racines (repère de 4e : de 1 à 144), repérer l'hypoténuse, écrire
// l'égalité, calculer. Même moule que la physique (gabarits-physique.js) :
// tirer → construire → erreursConnues → correction, une forme nue (une figure
// codée, des lettres) et une forme habillée (une situation concrète, en mots,
// qu'il faut d'abord voir comme un triangle rectangle). Les items se fabriquent
// par fabriquerItem, l'atelier les tire comme ceux de la physique.
//
// Les longueurs tombent juste (les « triplets de Pythagore » : 3-4-5, 5-12-13…) :
// décision du 16/11, d'abord la méthode, ensuite la calculatrice et l'arrondi.
// Les lettres du triangle changent d'un item à l'autre, et l'angle droit n'est
// pas toujours au même sommet : l'élève ne doit pas apprendre « BC est
// l'hypoténuse », mais « l'hypoténuse est en face de l'angle droit ».
//
// À lire après gabarits-physique.js et figures.js ; graphe.js les réunit aux autres.

import { gabaritCalcul, fabriquerItem } from './gabarits-physique.js';
import { triangleRectangle } from './figures.js';

/** Des jeux de trois lettres pour nommer les triangles (sans O, qu'on confond avec 0). */
const JEUX_DE_LETTRES = [['A', 'B', 'C'], ['E', 'F', 'G'], ['R', 'S', 'T'], ['K', 'L', 'M'], ['D', 'E', 'F'], ['I', 'J', 'K'], ['M', 'N', 'P'], ['U', 'V', 'W']];

/** Des triangles rectangles aux côtés entiers : [côté, côté, hypoténuse]. */
const TRIPLETS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [20, 21, 29]];

/**
 * L'énoncé d'une situation concrète : du texte courant, pas une formule en gros
 * caractères (vu aux captures : « Un terrain rectangulaire… » s'affichait en titre).
 */
const situation = (texte, question) => `<span class="consigne-physique">${texte} ${question}</span>`;

/** Le nom d'un côté par ses deux lettres, dans l'ordre alphabétique : [EF], jamais [FE]. */
const cote = (p, q) => [p, q].sort().join('');

/**
 * Tire un triangle nommé : un jeu de lettres, le sommet de l'angle droit parmi
 * les trois, l'ordre des deux autres, et l'angle droit à gauche ou à droite.
 * Reçoit : le générateur. Renvoie : { jeu, droit, swap, miroir } (des entiers et un booléen : rejouable).
 */
const tirerTriangle = (h) => ({ jeu: h.entier(0, JEUX_DE_LETTRES.length - 1), droit: h.entier(0, 2), swap: h.entier(0, 1), miroir: h.entier(0, 1) });

/**
 * Le triangle d'un tirage : ses lettres et ses côtés nommés.
 * Reçoit : { jeu, droit, swap }. Renvoie : { nom (« EFG »), droit (« F »),
 *   autres ([horizontal, vertical]), hyp (« EG »), c1 (le côté horizontal), c2 (le vertical) }.
 */
function triangle({ jeu, droit, swap }) {
  const lettres = JEUX_DE_LETTRES[jeu];
  const d = lettres[droit];
  const reste = lettres.filter((l) => l !== d);
  const autres = swap ? [reste[1], reste[0]] : reste;
  return { nom: lettres.join(''), droit: d, autres, hyp: cote(autres[0], autres[1]), c1: cote(d, autres[0]), c2: cote(d, autres[1]) };
}

/** Le message de l'hypoténuse mal choisie, avec les lettres de l'item. */
const messageHypotenuse = (t) => `L’hypoténuse est le côté en face de l’angle droit : c’est [${t.hyp}], le plus long. C’est son carré qui est la somme des carrés des deux autres côtés.`;

// ── G_CARRES : carrés et racines carrées (les carrés parfaits de 1 à 144) ──────

const GN_CARRE_DE = {
  ...gabaritCalcul({
    id: 'GN_CARRE_DE', competences: ['G_CARRES'], habille: false, inconnue: 'résultat', unite: null, entier: true,
    etiquette: 'Résultat :',
    tirer: (h) => ({ n: h.entier(3, 12) }), // n ≥ 3 : pour n = 2, 2² = 2 × 2, le double et le carré se confondent
    enonceHtml: ({ n }) => `${n}²`, // la consigne « Calcule : » est au-dessus
    attendu: ({ n }) => n * n,
    faux: ({ n }) => [{ code: 'DOUBLE_AU_LIEU_CARRE', valeur: 2 * n, message: `${n}² = ${n} × ${n}, pas ${n} × 2 : le carré, c’est le nombre multiplié par lui-même.` }],
    correction: ({ n }) => [`${n}² = ${n} × ${n} = ${n * n}`],
  }),
  famille: 'geometrie',
};

const GN_RACINE_DE = {
  ...gabaritCalcul({
    id: 'GN_RACINE_DE', competences: ['G_CARRES'], habille: false, inconnue: 'résultat', unite: null, entier: true,
    etiquette: 'Résultat :',
    tirer: (h) => ({ n: h.entier(2, 12) }),
    enonceHtml: ({ n }) => `√${n * n}`,
    attendu: ({ n }) => n,
    faux: ({ n }) => [{ code: 'MOITIE_AU_LIEU_RACINE', valeur: (n * n) / 2, message: `La racine carrée n’est pas la moitié : √${n * n} est le nombre qui, multiplié par lui-même, donne ${n * n}.` }],
    correction: ({ n }) => [`${n} × ${n} = ${n * n}`, `donc √${n * n} = ${n}`],
  }),
  famille: 'geometrie',
};

const GH_COTE_DU_CARRE = {
  ...gabaritCalcul({
    id: 'GH_COTE_DU_CARRE', competences: ['G_CARRES'], habille: true, inconnue: 'côté', unite: 'cm', entier: true,
    tirer: (h) => ({ n: h.entier(3, 12) }),
    enonceHtml: ({ n }) => situation(`Un carré a une aire de ${n * n} cm².`, 'Quelle est la longueur de son côté ?'),
    attendu: ({ n }) => n,
    faux: ({ n }) => [
      { code: 'AIRE_DIVISEE_PAR_4', valeur: (n * n) / 4, message: `Diviser par 4, c’est retrouver le côté à partir du périmètre. Pour une aire, on cherche le nombre qui, multiplié par lui-même, donne ${n * n} : √${n * n}.` },
      { code: 'MOITIE_AU_LIEU_RACINE', valeur: (n * n) / 2, message: `La racine carrée n’est pas la moitié : on cherche le nombre qui, multiplié par lui-même, donne ${n * n}.` },
    ],
    correction: ({ n }) => [`L’aire d’un carré, c’est côté × côté = côté².`, `côté² = ${n * n}, donc côté = √${n * n} = ${n} cm (car ${n} × ${n} = ${n * n}).`],
  }),
  famille: 'geometrie',
};

// ── G_PYTHA_HYPOTENUSE : calculer l'hypoténuse ─────────────────────────────────

/** « Quelle égalité ? » : lire la figure, repérer l'angle droit, donc l'hypoténuse. */
const GN_PYTHA_EGALITE = {
  id: 'GN_PYTHA_EGALITE', famille: 'geometrie', competences: ['G_PYTHA_HYPOTENUSE'], habille: false, sens: 'choisir', modes: ['trous'],
  tirer: tirerTriangle,
  construire(c) {
    const t = triangle(c);
    const options = [
      { id: 'juste', html: `${t.hyp}² = ${t.c1}² + ${t.c2}²`, code: null, message: null },
      { id: 'hyp1', html: `${t.c1}² = ${t.hyp}² + ${t.c2}²`, code: 'HYPOTENUSE_MAL_CHOISIE', message: messageHypotenuse(t) },
      { id: 'hyp2', html: `${t.c2}² = ${t.hyp}² + ${t.c1}²`, code: 'HYPOTENUSE_MAL_CHOISIE', message: messageHypotenuse(t) },
      { id: 'sans_carres', html: `${t.hyp} = ${t.c1} + ${t.c2}`, code: 'CARRES_OUBLIES', message: 'Le théorème de Pythagore parle des carrés des longueurs, pas des longueurs : dans un triangle, un côté est toujours plus court que la somme des deux autres.' },
    ];
    const figure = triangleRectangle({ droit: t.droit, autres: t.autres, miroir: Boolean(c.miroir) });
    return {
      enonce: null, options, attendu: { choix: 'juste' },
      enonceHtml: `${figure}<span class="consigne-physique">Le triangle ${t.nom} est rectangle en ${t.droit}. Quelle égalité donne le théorème de Pythagore ?</span>`,
    };
  },
  erreursConnues: (item) => item.options.filter((o) => o.code).map((o) => ({ reponse: { choix: o.id }, code: o.code, message: o.message })),
  correction(item) {
    const t = triangle(item.coefficients);
    return [`Le triangle ${t.nom} est rectangle en ${t.droit} : l’hypoténuse est le côté en face, [${t.hyp}].`, `Son carré est la somme des carrés des deux autres : ${t.hyp}² = ${t.c1}² + ${t.c2}².`];
  },
};

/** Les lignes de correction du calcul de l'hypoténuse (nu ou habillé). */
function correctionHypotenuse(hyp, c1, c2, a, b, unite) {
  return [
    `D’après le théorème de Pythagore : ${hyp}² = ${c1}² + ${c2}²`,
    `${hyp}² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`,
    `${hyp} = √${a * a + b * b} = ${Math.sqrt(a * a + b * b)} ${unite}`,
  ];
}

/**
 * Les deux erreurs prévisibles du calcul : la somme des côtés, la racine oubliée.
 * Reçoit : les deux côtés, et le nom de ce qu'on cherche : « VW » sur une figure,
 * null dans une situation (« la longueur », « le carré de la longueur »).
 */
const fauxHypotenuse = (a, b, hyp) => {
  const long = hyp ?? 'la longueur';
  const carre = hyp ? `${hyp}²` : 'le carré de la longueur';
  const egalite = hyp ? `${hyp}² = ${a}² + ${b}²` : `longueur² = ${a}² + ${b}²`;
  return [
    { code: 'SOMME_DES_COTES', valeur: a + b, message: `On n’additionne pas les longueurs : ce sont leurs carrés qui s’additionnent, et ${egalite}.` },
    { code: 'RACINE_OUBLIEE', valeur: a * a + b * b, message: `${a * a + b * b}, c’est ${carre}, pas ${long} : il reste à prendre la racine carrée.` },
  ];
};

/**
 * Complète un gabarit de calcul dont l'étiquette ou l'unité dépendent du tirage
 * (« EG = », des mètres ou des centimètres) : gabaritCalcul les veut fixes.
 * Reçoit : le gabarit de base et une fonction (coefficients → champs à ajouter).
 * Renvoie : le gabarit, famille géométrie, avec un construire complété.
 */
function complete(base, enPlus) {
  return { ...base, famille: 'geometrie', construire: (c) => ({ ...base.construire(c), ...enPlus(c) }) };
}

/** Le calcul de l'hypoténuse sur une figure codée. */
const GN_PYTHA_HYPO = complete(gabaritCalcul({
  id: 'GN_PYTHA_HYPO', competences: ['G_PYTHA_HYPOTENUSE'], habille: false, inconnue: 'hypoténuse', unite: 'cm', entier: true,
  tirer: (h) => ({ ...tirerTriangle(h), triplet: h.entier(0, TRIPLETS.length - 1), sensTriplet: h.entier(0, 1) }),
  enonceHtml(c) {
    const t = triangle(c);
    const [a, b] = cotesDuTriplet(c);
    const figure = triangleRectangle({ droit: t.droit, autres: t.autres, proportions: [a, b], miroir: Boolean(c.miroir), etiquettes: { [t.c1]: `${a} cm`, [t.c2]: `${b} cm`, [t.hyp]: '?' } });
    return `${figure}<span class="consigne-physique">Le triangle ${t.nom} est rectangle en ${t.droit}. Calcule la longueur ${t.hyp}.</span>`;
  },
  attendu: (c) => TRIPLETS[c.triplet][2],
  faux(c) {
    const [a, b] = cotesDuTriplet(c);
    return fauxHypotenuse(a, b, triangle(c).hyp);
  },
  correction(c) {
    const t = triangle(c);
    const [a, b] = cotesDuTriplet(c);
    return [`Le triangle ${t.nom} est rectangle en ${t.droit} : son hypoténuse est [${t.hyp}].`, ...correctionHypotenuse(t.hyp, t.c1, t.c2, a, b, 'cm')];
  },
}), (c) => ({ etiquette: `${triangle(c).hyp} =` })); // le champ dit quelle longueur on écrit : « EG = »

/** Les deux côtés de l'angle droit d'un tirage, [horizontal, vertical], dans l'ordre tiré. */
function cotesDuTriplet({ triplet, sensTriplet }) {
  const [a, b] = TRIPLETS[triplet];
  return sensTriplet ? [b, a] : [a, b];
}

/** Des situations où se cache un triangle rectangle ; on cherche l'hypoténuse. */
const SITUATIONS_HYPOTENUSE = [
  { texte: (a, b) => `Un terrain rectangulaire mesure ${a} m sur ${b} m.`, question: 'Quelle est la longueur de sa diagonale ?', unite: 'm', facteur: 10, modele: 'Les deux côtés du terrain forment un angle droit : la diagonale est l’hypoténuse.' },
  { texte: (a, b) => `Un écran mesure ${a} cm de large et ${b} cm de haut.`, question: 'Quelle est la longueur de sa diagonale ?', unite: 'cm', facteur: 4, modele: 'La largeur et la hauteur de l’écran forment un angle droit : la diagonale est l’hypoténuse.' },
  { texte: (a, b) => `Un câble tendu relie le haut d’un mât de ${b} m à un point du sol situé à ${a} m de son pied.`, question: 'Quelle est la longueur du câble ?', unite: 'm', facteur: 1, modele: 'Le mât est vertical et le sol horizontal : ils forment un angle droit, et le câble est l’hypoténuse.' },
];

/** L'hypoténuse dans une situation concrète, en mots : il faut voir le triangle. */
const GH_PYTHA_HYPO = complete(gabaritCalcul({
    id: 'GH_PYTHA_HYPO', competences: ['G_PYTHA_HYPOTENUSE'], habille: true, inconnue: 'longueur', unite: null, entier: true,
    // Les triplets les plus petits, mis à l'échelle de la situation (un terrain de 30 m sur 40 m).
    tirer: (h) => ({ situation: h.entier(0, SITUATIONS_HYPOTENUSE.length - 1), triplet: h.entier(0, 4), sensTriplet: h.entier(0, 1) }),
    enonceHtml(c) {
      const s = SITUATIONS_HYPOTENUSE[c.situation];
      const [a, b] = cotesDuTriplet(c).map((x) => x * s.facteur);
      return situation(s.texte(a, b), s.question);
    },
    attendu: (c) => TRIPLETS[c.triplet][2] * SITUATIONS_HYPOTENUSE[c.situation].facteur,
    faux(c) {
      const [a, b] = cotesDuTriplet(c).map((x) => x * SITUATIONS_HYPOTENUSE[c.situation].facteur);
      return fauxHypotenuse(a, b, null);
    },
    correction(c) {
      const s = SITUATIONS_HYPOTENUSE[c.situation];
      const [a, b] = cotesDuTriplet(c).map((x) => x * s.facteur);
      return [s.modele, `longueur² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`, `longueur = √${a * a + b * b} = ${Math.sqrt(a * a + b * b)} ${s.unite}`];
    },
}), (c) => ({ unite: SITUATIONS_HYPOTENUSE[c.situation].unite })); // des mètres ou des centimètres, selon la situation

/** Les gabarits de géométrie, dans l'ordre du registre (gestes.js le vérifie). */
export const GABARITS_GEOMETRIE = [GN_CARRE_DE, GN_RACINE_DE, GH_COTE_DU_CARRE, GN_PYTHA_EGALITE, GN_PYTHA_HYPO, GH_PYTHA_HYPO];

/** Un gabarit de géométrie par son identifiant ; lève s'il est inconnu. */
export function gabaritGeometrieParId(id) {
  const g = GABARITS_GEOMETRIE.find((x) => x.id === id);
  if (!g) throw new Error(`Gabarit de géométrie inconnu : ${id}`);
  return g;
}

/** Fabrique l'item d'un gabarit de géométrie, rejouable depuis son identifiant et ses coefficients. */
export function construireItemGeometrie(id, coefficients) {
  return fabriquerItem(gabaritGeometrieParId(id), coefficients);
}
