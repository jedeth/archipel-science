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
// Le dernier, A-C-D, sert au second triangle du problème à deux triangles (tranche 15).
export const JEUX_DE_LETTRES = [['A', 'B', 'C'], ['E', 'F', 'G'], ['R', 'S', 'T'], ['K', 'L', 'M'], ['D', 'E', 'F'], ['I', 'J', 'K'], ['M', 'N', 'P'], ['U', 'V', 'W'], ['A', 'C', 'D']];

/** Des triangles rectangles aux côtés entiers : [côté, côté, hypoténuse]. */
export const TRIPLETS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [20, 21, 29]];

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
export const tirerTriangle = (h) => ({ jeu: h.entier(0, JEUX_DE_LETTRES.length - 1), droit: h.entier(0, 2), swap: h.entier(0, 1), miroir: h.entier(0, 1) });

/**
 * Le triangle d'un tirage : ses lettres et ses côtés nommés.
 * Reçoit : { jeu, droit, swap }. Renvoie : { nom (« EFG »), droit (« F »),
 *   autres ([horizontal, vertical]), hyp (« EG »), c1 (le côté horizontal), c2 (le vertical) }.
 */
export function triangle({ jeu, droit, swap }) {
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
export function cotesDuTriplet({ triplet, sensTriplet }) {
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

// ── Seconde livraison (16/11, après les premiers essais de Saul) ─────────────
// Le côté de l'angle droit, la réciproque, et des longueurs à arrondir au dixième.

/** Réussites (dans la fenêtre du geste) avant qu'un gabarit à arrondir soit tiré :
 *  décision du 16/11, d'abord la méthode avec des entiers, ensuite la calculatrice. */
const APRES_ARRONDIS = 4;

/** La valeur arrondie au dixième (comme le juge : natures.js, decimales). */
const auDixieme = (x) => Math.round(x * 10 + 1e-9) / 10;

/** Garde les erreurs numériques qui ne s'arrondissent pas comme la bonne réponse
 *  (sinon le juge, qui accepte l'arrondi, ne pourrait pas les nommer). */
const loinDe = (ref) => (e) => auDixieme(e.valeur) !== auDixieme(ref);

/** L'affichage d'une valeur approchée : trois décimales COUPÉES, pour ne jamais
 *  écrire « ≈ 7,55 » puis « soit 7,5 au dixième » (relecture du 16/11 : √57 = 7,5498…). */
const approche = (x) => String(Math.floor(x * 1000) / 1000).replace('.', ',');
/** L'affichage d'un arrondi au dixième, toujours avec sa décimale : « 13,0 », pas « 13 ». */
const dixieme = (x) => auDixieme(x).toFixed(1).replace('.', ',');

/** La troncature : la valeur coupée au dixième, si elle diffère de l'arrondi. */
function troncature(ref) {
  const coupe = Math.trunc(ref * 10 + 1e-9) / 10;
  return auDixieme(ref) === coupe ? [] : [{ code: 'TRONCATURE', valeur: coupe, message: `Arrondir, ce n’est pas couper : ${approche(ref)}… s’arrondit à ${dixieme(ref)}, pas à ${coupe.toFixed(1).replace('.', ',')}.` }];
}

/** Deux entiers dont la somme des carrés n'est pas un carré parfait (l'arrondi a du sens). */
function tirerCotesNonEntiers(h) {
  for (;;) {
    const a = h.entier(3, 15);
    const b = h.entier(3, 15);
    if (!Number.isInteger(Math.sqrt(a * a + b * b))) return { a, b };
  }
}

/** L'hypoténuse à arrondir au dixième, sur une figure. */
const GN_PYTHA_HYPO_ARRONDI = complete(gabaritCalcul({
  id: 'GN_PYTHA_HYPO_ARRONDI', competences: ['G_PYTHA_HYPOTENUSE'], habille: false, inconnue: 'hypoténuse', unite: 'cm', entier: false,
  tirer: (h) => ({ ...tirerTriangle(h), ...tirerCotesNonEntiers(h) }),
  enonceHtml(c) {
    const t = triangle(c);
    const figure = triangleRectangle({ droit: t.droit, autres: t.autres, proportions: [c.a, c.b], miroir: Boolean(c.miroir), etiquettes: { [t.c1]: `${c.a} cm`, [t.c2]: `${c.b} cm`, [t.hyp]: '?' } });
    return `${figure}<span class="consigne-physique">Le triangle ${t.nom} est rectangle en ${t.droit}. Calcule la longueur ${t.hyp}, arrondie au dixième.</span>`;
  },
  attendu: ({ a, b }) => Math.sqrt(a * a + b * b),
  faux(c) {
    const ref = Math.sqrt(c.a * c.a + c.b * c.b);
    return [...fauxHypotenuse(c.a, c.b, triangle(c).hyp), ...troncature(ref)].filter(loinDe(ref));
  },
  correction(c) {
    const t = triangle(c);
    const s2 = c.a * c.a + c.b * c.b;
    return [
      `D’après le théorème de Pythagore : ${t.hyp}² = ${t.c1}² + ${t.c2}²`,
      `${t.hyp}² = ${c.a}² + ${c.b}² = ${c.a * c.a} + ${c.b * c.b} = ${s2}`,
      `${t.hyp} = √${s2} ≈ ${approche(Math.sqrt(s2))} cm, soit ${dixieme(Math.sqrt(s2))} cm au dixième.`,
    ];
  },
}), (c) => ({ etiquette: `${triangle(c).hyp} =`, decimales: 1, attendu: { valeur: Math.sqrt(c.a * c.a + c.b * c.b) } })); // la valeur exacte : le juge l'arrondit lui-même
GN_PYTHA_HYPO_ARRONDI.apres = APRES_ARRONDIS;

// ── G_PYTHA_COTE : calculer un côté de l'angle droit ──

/** Les erreurs prévisibles quand on cherche un côté de l'angle droit (c : l'hypoténuse, b : l'autre côté). */
function fauxCote(c, b, inconnu) {
  return [
    { code: 'SOMME_AU_LIEU_DIFFERENCE', valeur: Math.sqrt(c * c + b * b), message: `Ici on cherche un côté de l’angle droit : on retire, on n’ajoute pas. ${inconnu}² = ${c}² − ${b}².` },
    { code: 'RACINE_OUBLIEE', valeur: c * c - b * b, message: `${c * c - b * b}, c’est ${inconnu}², pas ${inconnu} : il reste à prendre la racine carrée.` },
    { code: 'DIFFERENCE_DES_COTES', valeur: c - b, message: `On ne soustrait pas les longueurs : ce sont leurs carrés. ${inconnu}² = ${c}² − ${b}².` },
    { code: 'SOMME_DES_COTES', valeur: c + b, message: `On n’additionne pas les longueurs, et ici on cherche un côté de l’angle droit : ${inconnu}² = ${c}² − ${b}².` },
  ];
}

/** « Quelle égalité donne le côté cherché ? » : l'hypoténuse moins l'autre côté. */
const GN_PYTHA_COTE_EGALITE = {
  id: 'GN_PYTHA_COTE_EGALITE', famille: 'geometrie', competences: ['G_PYTHA_COTE'], habille: false, sens: 'choisir', modes: ['trous'],
  tirer: tirerTriangle,
  construire(c) {
    const t = triangle(c);
    const options = [
      { id: 'juste', html: `${t.c1}² = ${t.hyp}² − ${t.c2}²`, code: null, message: null },
      { id: 'somme', html: `${t.c1}² = ${t.hyp}² + ${t.c2}²`, code: 'SOMME_AU_LIEU_DIFFERENCE', message: `[${t.c1}] est un côté de l’angle droit : son carré est le carré de l’hypoténuse MOINS celui de l’autre côté.` },
      { id: 'envers', html: `${t.c1}² = ${t.c2}² − ${t.hyp}²`, code: 'SOUSTRACTION_A_L_ENVERS', message: `C’est l’hypoténuse [${t.hyp}], la plus longue, dont on retire l’autre carré : sinon le résultat serait négatif.` },
      { id: 'sans_carres', html: `${t.c1} = ${t.hyp} − ${t.c2}`, code: 'CARRES_OUBLIES', message: 'Le théorème de Pythagore parle des carrés des longueurs, pas des longueurs.' },
    ];
    const figure = triangleRectangle({ droit: t.droit, autres: t.autres, miroir: Boolean(c.miroir), etiquettes: { [t.c1]: '?' } });
    return {
      enonce: null, options, attendu: { choix: 'juste' },
      enonceHtml: `${figure}<span class="consigne-physique">Le triangle ${t.nom} est rectangle en ${t.droit}. On connaît ${t.hyp} et ${t.c2}. Quelle égalité donne ${t.c1} ?</span>`,
    };
  },
  erreursConnues: (item) => item.options.filter((o) => o.code).map((o) => ({ reponse: { choix: o.id }, code: o.code, message: o.message })),
  correction(item) {
    const t = triangle(item.coefficients);
    return [`L’hypoténuse est [${t.hyp}] (en face de l’angle droit) : ${t.hyp}² = ${t.c1}² + ${t.c2}².`, `Donc ${t.c1}² = ${t.hyp}² − ${t.c2}².`];
  },
};

/** Le côté de l'angle droit, sur une figure, avec un triplet (un entier). */
const GN_PYTHA_COTE = complete(gabaritCalcul({
  id: 'GN_PYTHA_COTE', competences: ['G_PYTHA_COTE'], habille: false, inconnue: 'côté', unite: 'cm', entier: true,
  tirer: (h) => ({ ...tirerTriangle(h), triplet: h.entier(0, TRIPLETS.length - 1), sensTriplet: h.entier(0, 1) }),
  enonceHtml(c) {
    const t = triangle(c);
    const [a, b] = cotesDuTriplet(c);
    const hyp = TRIPLETS[c.triplet][2];
    const figure = triangleRectangle({ droit: t.droit, autres: t.autres, proportions: [a, b], miroir: Boolean(c.miroir), etiquettes: { [t.c1]: '?', [t.c2]: `${b} cm`, [t.hyp]: `${hyp} cm` } });
    return `${figure}<span class="consigne-physique">Le triangle ${t.nom} est rectangle en ${t.droit}. Calcule la longueur ${t.c1}.</span>`;
  },
  attendu: (c) => cotesDuTriplet(c)[0],
  faux(c) {
    const [, b] = cotesDuTriplet(c);
    return fauxCote(TRIPLETS[c.triplet][2], b, triangle(c).c1);
  },
  correction(c) {
    const t = triangle(c);
    const [a, b] = cotesDuTriplet(c);
    const hyp = TRIPLETS[c.triplet][2];
    return [
      `Le triangle ${t.nom} est rectangle en ${t.droit} : ${t.hyp}² = ${t.c1}² + ${t.c2}², donc ${t.c1}² = ${t.hyp}² − ${t.c2}².`,
      `${t.c1}² = ${hyp}² − ${b}² = ${hyp * hyp} − ${b * b} = ${a * a}`,
      `${t.c1} = √${a * a} = ${a} cm`,
    ];
  },
}), (c) => ({ etiquette: `${triangle(c).c1} =` }));

/** Le côté de l'angle droit à arrondir au dixième. */
const GN_PYTHA_COTE_ARRONDI = complete(gabaritCalcul({
  id: 'GN_PYTHA_COTE_ARRONDI', competences: ['G_PYTHA_COTE'], habille: false, inconnue: 'côté', unite: 'cm', entier: false,
  tirer(h) {
    for (;;) {
      const hyp = h.entier(6, 20);
      const b = h.entier(2, hyp - 1);
      if (!Number.isInteger(Math.sqrt(hyp * hyp - b * b))) return { ...tirerTriangle(h), hyp, b };
    }
  },
  enonceHtml(c) {
    const t = triangle(c);
    const a = Math.sqrt(c.hyp * c.hyp - c.b * c.b);
    const figure = triangleRectangle({ droit: t.droit, autres: t.autres, proportions: [a, c.b], miroir: Boolean(c.miroir), etiquettes: { [t.c1]: '?', [t.c2]: `${c.b} cm`, [t.hyp]: `${c.hyp} cm` } });
    return `${figure}<span class="consigne-physique">Le triangle ${t.nom} est rectangle en ${t.droit}. Calcule la longueur ${t.c1}, arrondie au dixième.</span>`;
  },
  attendu: (c) => Math.sqrt(c.hyp * c.hyp - c.b * c.b),
  faux(c) {
    const ref = Math.sqrt(c.hyp * c.hyp - c.b * c.b);
    return [...fauxCote(c.hyp, c.b, triangle(c).c1), ...troncature(ref)].filter(loinDe(ref));
  },
  correction(c) {
    const t = triangle(c);
    const d = c.hyp * c.hyp - c.b * c.b;
    return [
      `${t.c1}² = ${t.hyp}² − ${t.c2}² = ${c.hyp}² − ${c.b}² = ${c.hyp * c.hyp} − ${c.b * c.b} = ${d}`,
      `${t.c1} = √${d} ≈ ${approche(Math.sqrt(d))} cm, soit ${dixieme(Math.sqrt(d))} cm au dixième.`,
    ];
  },
}), (c) => ({ etiquette: `${triangle(c).c1} =`, decimales: 1, attendu: { valeur: Math.sqrt(c.hyp * c.hyp - c.b * c.b) } }));
GN_PYTHA_COTE_ARRONDI.apres = APRES_ARRONDIS;

/** Des situations où l'on cherche un côté de l'angle droit (hyp : la longueur donnée, b : l'autre côté donné). */
const SITUATIONS_COTE = [
  { texte: (hyp, b) => `Une échelle de ${hyp} m est appuyée contre un mur vertical ; son pied est à ${b} m du mur.`, question: 'À quelle hauteur touche-t-elle le mur ?', unite: 'm', facteur: 1, triplets: [0, 1], modele: 'Le mur est vertical et le sol horizontal : l’échelle est l’hypoténuse, la hauteur est un côté de l’angle droit.' },
  { texte: (hyp, b) => `Le fil tendu d’un cerf-volant mesure ${hyp} m ; Lucie se tient à ${b} m du point du sol situé juste sous le cerf-volant.`, question: 'À quelle hauteur vole-t-il (on néglige la taille de Lucie) ?', unite: 'm', facteur: 10, triplets: [0, 2, 4], modele: 'La hauteur est verticale, la distance au sol horizontale : le fil est l’hypoténuse.' },
  { texte: (hyp, b) => `Une rampe d’accès mesure ${hyp} m de long et monte de ${b} m.`, question: 'Quelle distance horizontale couvre-t-elle ?', unite: 'm', facteur: 1, triplets: [2, 6], modele: 'La montée est verticale, la distance horizontale : la rampe est l’hypoténuse.' },
];

/** Un côté de l'angle droit dans une situation concrète. */
const GH_PYTHA_COTE = complete(gabaritCalcul({
  id: 'GH_PYTHA_COTE', competences: ['G_PYTHA_COTE'], habille: true, inconnue: 'longueur', unite: null, entier: true,
  tirer(h) {
    const situation = h.entier(0, SITUATIONS_COTE.length - 1);
    return { situation, triplet: h.choisir(SITUATIONS_COTE[situation].triplets) };
  },
  enonceHtml(c) {
    const s = SITUATIONS_COTE[c.situation];
    const [a, b, hyp] = TRIPLETS[c.triplet].map((x) => x * s.facteur);
    return situation(s.texte(hyp, a < b ? a : b), s.question);
  },
  // On donne le plus petit côté de l'angle droit, on cherche le plus grand.
  attendu(c) {
    const [a, b] = TRIPLETS[c.triplet];
    return Math.max(a, b) * SITUATIONS_COTE[c.situation].facteur;
  },
  faux(c) {
    const s = SITUATIONS_COTE[c.situation];
    const [a, b, hyp] = TRIPLETS[c.triplet].map((x) => x * s.facteur);
    return fauxCote(hyp, Math.min(a, b), 'la longueur cherchée');
  },
  correction(c) {
    const s = SITUATIONS_COTE[c.situation];
    const [a, b, hyp] = TRIPLETS[c.triplet].map((x) => x * s.facteur);
    const petit = Math.min(a, b);
    const grand = Math.max(a, b);
    return [s.modele, `longueur² = ${hyp}² − ${petit}² = ${hyp * hyp} − ${petit * petit} = ${grand * grand}`, `longueur = √${grand * grand} = ${grand} ${s.unite}`];
  },
}), (c) => ({ unite: SITUATIONS_COTE[c.situation].unite }));

// ── G_PYTHA_RECIPROQUE : le triangle est-il rectangle ? ──

/** Des triangles qui ne sont pas rectangles, proches de triangles qui le sont. */
export const PRESQUE = [[6, 8, 11], [5, 12, 14], [7, 9, 12], [4, 6, 7], [8, 10, 13], [9, 12, 16], [5, 11, 13]];

/**
 * Le triangle de la réciproque : trois longueurs placées sur ses trois côtés.
 * Reçoit : { jeu, rectangle, indice, ordre }. Renvoie : { lettres, cotes : [[nom, longueur]…]
 *   dans l'ordre d'affichage, grand (le nom du plus grand côté), oppose (le sommet en face),
 *   autres (les deux autres côtés), rectangle (booléen) }.
 */
export function triangleReciproque({ jeu, rectangle, indice, ordre }) {
  const lettres = JEUX_DE_LETTRES[jeu];
  const longueurs = rectangle ? TRIPLETS[indice % TRIPLETS.length] : PRESQUE[indice % PRESQUE.length];
  const noms = [cote(lettres[0], lettres[1]), cote(lettres[1], lettres[2]), cote(lettres[0], lettres[2])];
  // Le plus grand côté va sur le segment n° ordre ; les deux autres ensuite.
  const places = [ordre % 3, (ordre + 1) % 3, (ordre + 2) % 3];
  const cotes = [[noms[places[0]], longueurs[2]], [noms[places[1]], longueurs[0]], [noms[places[2]], longueurs[1]]];
  const grand = cotes[0][0];
  const oppose = lettres.find((l) => !grand.includes(l));
  // L'affichage dans l'ordre alphabétique des côtés : le plus grand n'est pas toujours le dernier écrit.
  const affichage = [...cotes].sort((x, y) => x[0].localeCompare(y[0]));
  return { lettres, cotes: affichage, grand, oppose, autres: cotes.slice(1), rectangle: Boolean(rectangle), longueurs };
}

/** Le calcul de la réciproque, en deux lignes : le carré du plus grand, la somme des deux autres. */
function calculReciproque(t) {
  const [[n1, l1], [n2, l2]] = t.autres;
  const g = t.longueurs[2];
  return [
    `Le plus grand côté est [${t.grand}] : ${t.grand}² = ${g}² = ${g * g}.`,
    `${n1}² + ${n2}² = ${l1}² + ${l2}² = ${l1 * l1} + ${l2 * l2} = ${l1 * l1 + l2 * l2}.`,
  ];
}

const GN_PYTHA_RECIPROQUE = {
  id: 'GN_PYTHA_RECIPROQUE', famille: 'geometrie', competences: ['G_PYTHA_RECIPROQUE'], habille: false, sens: 'choisir', modes: ['trous'],
  tirer: (h) => ({ jeu: h.entier(0, JEUX_DE_LETTRES.length - 1), rectangle: h.entier(0, 1), indice: h.entier(0, 20), ordre: h.entier(0, 2) }),
  construire(c) {
    const t = triangleReciproque(c);
    const nom = t.lettres.join('');
    const options = t.lettres.map((l) => {
      const juste = t.rectangle && l === t.oppose;
      let code = null;
      let message = null;
      if (!juste) {
        // Le message dit la conclusion ; le calcul est dans la correction, juste dessous (vu aux captures : il se répétait).
        if (!t.rectangle) { code = 'RECTANGLE_A_TORT'; message = `Le carré du plus grand côté [${t.grand}] n’est pas la somme des carrés des deux autres : le triangle n’est pas rectangle.`; }
        else { code = 'SOMMET_MAL_CHOISI'; message = `L’angle droit est en face du plus grand côté [${t.grand}] : c’est en ${t.oppose}.`; }
      }
      return { id: `en_${l}`, html: `Oui, rectangle en ${l}`, code, message };
    });
    options.push({
      id: 'non', html: 'Non, il n’est pas rectangle',
      code: t.rectangle ? 'RECIPROQUE_MANQUEE' : null,
      message: t.rectangle ? `Le carré du plus grand côté [${t.grand}] est bien la somme des carrés des deux autres : d’après la réciproque du théorème de Pythagore, il est rectangle en ${t.oppose}.` : null,
    });
    const donnees = t.cotes.map(([n, l]) => `${n} = ${l}\u00a0cm`).join(', '); // espace insécable : « 5 » et « cm » restent ensemble
    return {
      enonce: null, options,
      attendu: { choix: t.rectangle ? `en_${t.oppose}` : 'non' },
      enonceHtml: `<span class="consigne-physique">Dans le triangle ${nom} : ${donnees}. Ce triangle est-il rectangle ?</span>`,
    };
  },
  erreursConnues: (item) => item.options.filter((o) => o.code).map((o) => ({ reponse: { choix: o.id }, code: o.code, message: o.message })),
  correction(item) {
    const t = triangleReciproque(item.coefficients);
    const conclusion = t.rectangle
      ? `Égalité : d’après la réciproque du théorème de Pythagore, le triangle est rectangle en ${t.oppose}.`
      : 'Pas d’égalité : le triangle n’est pas rectangle (sinon, le théorème de Pythagore donnerait l’égalité).';
    return [...calculReciproque(t), conclusion];
  },
};

/** La réciproque dans une situation : vérifier un angle droit sur un chantier. */
const SITUATIONS_RECIPROQUE = [
  { texte: (a, b, c) => `Pour vérifier qu’un coin de terrasse est à angle droit, un maçon mesure ${a}\u00a0cm sur un bord, ${b}\u00a0cm sur l’autre, et ${c}\u00a0cm entre les deux marques.`, question: 'Le coin est-il à angle droit ?' },
  { texte: (a, b, c) => `Un menuisier assemble un cadre. Il mesure ${a}\u00a0cm et ${b}\u00a0cm sur deux côtés qui se touchent, et ${c}\u00a0cm pour la diagonale.`, question: 'L’angle du cadre est-il droit ?' },
];

const GH_PYTHA_RECIPROQUE = {
  id: 'GH_PYTHA_RECIPROQUE', famille: 'geometrie', competences: ['G_PYTHA_RECIPROQUE'], habille: true, sens: 'choisir', modes: ['trous'],
  tirer: (h) => ({ situation: h.entier(0, SITUATIONS_RECIPROQUE.length - 1), rectangle: h.entier(0, 1), indice: h.entier(0, 20), facteur: h.choisir([10, 20]) }),
  construire(c) {
    const s = SITUATIONS_RECIPROQUE[c.situation];
    const [a, b, d] = (c.rectangle ? TRIPLETS[c.indice % 4] : PRESQUE[c.indice % PRESQUE.length]).map((x) => x * c.facteur);
    const calcul = `${d}² = ${d * d} ; ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}.`;
    const options = [
      // « la plus grande longueur » : chez le maçon, ce n'est pas une diagonale (relecture du 16/11).
      { id: 'oui', html: 'Oui, l’angle est droit', code: c.rectangle ? null : 'RECTANGLE_A_TORT', message: c.rectangle ? null : 'Le carré de la plus grande longueur n’est pas la somme des carrés des deux autres : l’angle n’est pas droit.' },
      { id: 'non', html: 'Non, l’angle n’est pas droit', code: c.rectangle ? 'RECIPROQUE_MANQUEE' : null, message: c.rectangle ? 'Le carré de la plus grande longueur est bien la somme des carrés des deux autres : d’après la réciproque du théorème de Pythagore, l’angle est droit.' : null },
    ];
    return { enonce: null, options, attendu: { choix: c.rectangle ? 'oui' : 'non' }, enonceHtml: situation(s.texte(a, b, d), s.question), calcul };
  },
  erreursConnues: (item) => item.options.filter((o) => o.code).map((o) => ({ reponse: { choix: o.id }, code: o.code, message: o.message })),
  correction: (item) => ['On compare le carré de la plus grande longueur à la somme des carrés des deux autres.', item.calcul, item.attendu.choix === 'oui' ? 'Égalité : l’angle est droit (réciproque du théorème de Pythagore).' : 'Pas d’égalité : l’angle n’est pas droit.'],
};

// ── Tranche 15 : les carrés qu'on calcule en rédigeant (« BC² = 3² + 4² = ? ») ──

/** BC² = AB² + AC² = ? : remplacer par les longueurs et calculer le carré de l'hypoténuse. */
const GN_PYTHA_CARRE_HYPO = complete(gabaritCalcul({
  id: 'GN_PYTHA_CARRE_HYPO', competences: ['G_PYTHA_HYPOTENUSE'], habille: false, inconnue: 'carré', unite: null, entier: true,
  tirer: (h) => ({ ...tirerTriangle(h), triplet: h.entier(0, TRIPLETS.length - 1), sensTriplet: h.entier(0, 1) }),
  enonceHtml(c) {
    const t = triangle(c);
    const [a, b] = cotesDuTriplet(c);
    return situation(`Le triangle ${t.nom} est rectangle en ${t.droit}, avec ${t.c1} = ${a}\u00a0cm et ${t.c2} = ${b}\u00a0cm.`, `Calcule ${t.hyp}².`);
  },
  attendu: (c) => { const [a, b] = cotesDuTriplet(c); return a * a + b * b; },
  faux(c) {
    const [a, b] = cotesDuTriplet(c);
    return [
      { code: 'CARRES_OUBLIES', valeur: a + b, message: `Ce sont les carrés qu’on additionne : ${a}² + ${b}² = ${a * a} + ${b * b}.` },
      { code: 'DOUBLE_AU_LIEU_CARRE', valeur: 2 * a + 2 * b, message: `${a}² = ${a} × ${a}, pas ${a} × 2.` },
      { code: 'CARRE_DE_LA_SOMME', valeur: (a + b) * (a + b), message: `On additionne les carrés, on ne met pas la somme au carré : ${a}² + ${b}² n’est pas (${a} + ${b})².` },
    ];
  },
  correction(c) {
    const t = triangle(c);
    const [a, b] = cotesDuTriplet(c);
    return [`${t.hyp}² = ${t.c1}² + ${t.c2}² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`];
  },
}), (c) => ({ etiquette: `${triangle(c).hyp}² =` }));

/** AB² = BC² − AC² = ? : le carré d'un côté de l'angle droit. */
const GN_PYTHA_CARRE_COTE = complete(gabaritCalcul({
  id: 'GN_PYTHA_CARRE_COTE', competences: ['G_PYTHA_COTE'], habille: false, inconnue: 'carré', unite: null, entier: true,
  tirer: (h) => ({ ...tirerTriangle(h), triplet: h.entier(0, TRIPLETS.length - 1), sensTriplet: h.entier(0, 1) }),
  enonceHtml(c) {
    const t = triangle(c);
    const [, b] = cotesDuTriplet(c);
    const hyp = TRIPLETS[c.triplet][2];
    return situation(`Le triangle ${t.nom} est rectangle en ${t.droit}, avec ${t.hyp} = ${hyp}\u00a0cm et ${t.c2} = ${b}\u00a0cm.`, `Calcule ${t.c1}².`);
  },
  attendu: (c) => { const [a] = cotesDuTriplet(c); return a * a; },
  faux(c) {
    const [, b] = cotesDuTriplet(c);
    const hyp = TRIPLETS[c.triplet][2];
    return [
      { code: 'SOMME_AU_LIEU_DIFFERENCE', valeur: hyp * hyp + b * b, message: `Pour un côté de l’angle droit, on retire : ${hyp}² − ${b}².` },
      { code: 'SOUSTRACTION_A_L_ENVERS', valeur: b * b - hyp * hyp, message: `C’est du carré de l’hypoténuse qu’on retire l’autre : ${hyp}² − ${b}², pas ${b}² − ${hyp}².` },
      { code: 'CARRES_OUBLIES', valeur: hyp - b, message: `Ce sont les carrés qu’on soustrait : ${hyp}² − ${b}² = ${hyp * hyp} − ${b * b}.` },
    ];
  },
  correction(c) {
    const t = triangle(c);
    const [a, b] = cotesDuTriplet(c);
    const hyp = TRIPLETS[c.triplet][2];
    return [`${t.c1}² = ${t.hyp}² − ${t.c2}² = ${hyp}² − ${b}² = ${hyp * hyp} − ${b * b} = ${a * a}`];
  },
}), (c) => ({ etiquette: `${triangle(c).c1}² =` }));

/** a² + b² = ? : la somme de deux carrés (la réciproque en a besoin). */
const GN_SOMME_CARRES = {
  ...gabaritCalcul({
    id: 'GN_SOMME_CARRES', competences: ['G_CARRES'], habille: false, inconnue: 'somme', unite: null, entier: true,
    etiquette: 'Résultat :',
    tirer: (h) => ({ a: h.entier(3, 12), b: h.entier(3, 12) }), // à partir de 3 : 2² + 2² = 2×2 + 2×2, le double et le carré se confondraient
    enonceHtml: ({ a, b }) => `${a}² + ${b}²`,
    attendu: ({ a, b }) => a * a + b * b,
    faux: ({ a, b }) => [
      { code: 'DOUBLE_AU_LIEU_CARRE', valeur: 2 * a + 2 * b, message: `${a}² = ${a} × ${a}, pas ${a} × 2.` },
      { code: 'CARRE_DE_LA_SOMME', valeur: (a + b) * (a + b), message: `${a}² + ${b}², ce n’est pas (${a} + ${b})² : on calcule chaque carré, puis on additionne.` },
    ],
    correction: ({ a, b }) => [`${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`],
  }),
  famille: 'geometrie',
};

/** Les gabarits de géométrie, dans l'ordre du registre (gestes.js le vérifie). */
export const GABARITS_GEOMETRIE = [
  GN_CARRE_DE, GN_RACINE_DE, GN_SOMME_CARRES, GH_COTE_DU_CARRE,
  GN_PYTHA_EGALITE, GN_PYTHA_CARRE_HYPO, GN_PYTHA_HYPO, GN_PYTHA_HYPO_ARRONDI, GH_PYTHA_HYPO,
  GN_PYTHA_COTE_EGALITE, GN_PYTHA_CARRE_COTE, GN_PYTHA_COTE, GN_PYTHA_COTE_ARRONDI, GH_PYTHA_COTE,
  GN_PYTHA_RECIPROQUE, GH_PYTHA_RECIPROQUE,
];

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
