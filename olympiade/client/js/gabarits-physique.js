// client/js/gabarits-physique.js — les gabarits des gestes de physique (chute libre).
//
// Rôle : les cinq gestes de la chute libre (isoler dans un produit ou un
// quotient, manier un carré, isoler sous un carré ; et depuis la tranche 9 la
// loi affine et les unités) s'entraînent avec des gabarits du
// MÊME MOULE que l'algèbre (gabarits.js) : tirer → construire → erreursConnues
// → correction. Deux différences :
//   · un gabarit a deux FORMES possibles : nue (lettres x, y, k, des
//     coefficients numériques) ou habillée (grandeurs physiques z, g, t, v, avec
//     g = 9,8) ; `habille` le dit, et la fenêtre glissante du geste s'en souvient ;
//   · la réponse n'est pas un polynôme : une variable ISOLÉE (sens 'isoler' :
//     une forme choisie parmi celles du gabarit, ses trous entiers, parfois une
//     valeur à calculer en plus), un NOMBRE ('calculer'), une LOI AFFINE
//     ('affine' : pente et ordonnée dans y = □·x + □), ou un CHOIX parmi des
//     boutons ('choisir' : les étapes de lecture). Les natures (natures.js)
//     savent les juger.
//
// Une FORME est un objet { motif, structure, fraction, code, message } :
//   motif     : les jetons à dessiner (formules.js) ; '$a' est un trou ;
//   structure : un mot qui dit la forme sans ses coefficients ('racine_tout'…) ;
//   fraction  : le rationnel que valent les coefficients ({ num, den }) ;
//   code      : l'erreur que révèle le choix de cette forme (null pour la bonne) ;
//   message   : ce qu'on dit alors à l'élève.
// Une forme nue et sa jumelle habillée ont la même structure et le même
// code : c'est ce qui permet de distinguer un geste non acquis (échec en nu)
// d'un transfert non acquis (réussite en nu, échec en habillé).
//
// Les réglages de calcul sont ici (REGLAGES) ; ceux de l'atelier sont dans
// CONFIG (adaptatif.js). Ce module n'importe que des outils purs : pas de
// cycle avec le juge ni l'engin.
// À lire après graphe.js (qui réunit ces gabarits avec ceux d'algèbre).

import { motifHtml, formaterNombre, fractionReduite } from './formules.js';
import { proche } from './natures.js';
import { tableauHtml, grapheSvg } from './graphes.js';

/** Les réglages de calcul de la physique. */
export const REGLAGES = {
  G_TERRE: 9.8,               // g par défaut (le brief : 9,8 ; 9,81 viendra en option dans les réglages)
  TOLERANCE: 0.02,            // tolérance relative sur une valeur calculée en forme habillée (2 %)
  CHIFFRES_SIGNIFICATIFS: 2,  // ce qu'on demande à l'élève pour une valeur calculée
};
const G = REGLAGES.G_TERRE;

// ── Petits outils d'écriture ─────────────────────────────────────────────────

/** Une racine autour de jetons. */
const racine = (...jetons) => ({ racine: jetons });
/** Une fraction num / den (deux listes de jetons). */
const frac = (num, den) => ({ frac: { num, den } });
/** Le HTML d'un motif rempli (pour les énoncés et corrections). */
const html = (motif, valeurs = {}) => motifHtml(motif, { valeurs });
/** « t = 3 s » : une grandeur avec sa valeur et son unité. */
const grandeur = (lettre, valeur, unite) => `${lettre} = ${formaterNombre(valeur)}${unite ? ` ${unite}` : ''}`;
/** Arrondit à 3 décimales : les produits par 9,8 traînent des 0,0000001 flottants. */
export const net = (x) => Math.round(x * 1000) / 1000;
/** Le texte d'un énoncé, en deux lignes HTML : la loi, puis la consigne. Exporté : la géométrie s'en sert. */
export const enonce = (loi, consigne) => `${loi}<br><span class="consigne-physique">${consigne}</span>`;

/**
 * Les erreurs numériques d'un item, nettoyées : on retire celles qui tombent à
 * la tolérance près de la réponse juste (elles ne seraient plus une erreur)
 * et les doublons entre elles (deux calculs faux qui donnent le même nombre :
 * le premier nommé gagne).
 * Reçoit : l'item et une liste de { valeur, code, message }.
 * Renvoie : une liste de { reponse: { valeur }, code, message }.
 */
export function erreursNumeriquesNettes(item, liste) {
  const gardees = [];
  for (const e of liste) {
    const valeur = net(e.valeur);
    if (proche(valeur, item.attendu.valeur, item.tolerance, item.chiffres)) continue;
    if (gardees.some((g) => proche(valeur, g.reponse.valeur, item.tolerance, item.chiffres))) continue;
    gardees.push({ reponse: { valeur }, code: e.code, message: e.message });
  }
  return gardees;
}

// ── Les squelettes de formes ─────────────────────────────────────────────────
// Un squelette fabrique le catalogue de formes d'un gabarit à partir de ses
// lettres. Les mêmes squelettes servent en nu et en habillé.

/**
 * Isoler dans un produit ou un quotient : trois formes, « inc = y/k »
 * (quotient), « inc = k·y » (produit), « inc = k/y » (inverse). Laquelle est
 * juste dépend de la loi de départ : on le dit par `bonne`, et chaque autre
 * forme reçoit le code qu'elle révèle dans ce contexte.
 * Reçoit : la lettre isolée, la lettre y, le jeton k ('$k' pour un trou, ou
 *          une lettre comme 'g'), et la forme juste ('quotient' | 'produit' | 'inverse').
 * Renvoie : le catalogue { quotient, produit, inverse }.
 */
function formesProduitQuotient(inc, y, k, bonne) {
  const kEstTrou = k.startsWith('$');
  const nomK = kEstTrou ? k.slice(1) : null;
  // La fraction : le coefficient du trou s'il y en a un (sinon 1), au
  // numérateur ou au dénominateur selon la forme ; la structure fait le reste.
  const coef = (c) => (nomK ? (c[nomK] ?? 0) : 1);
  const lettres = { inc, y, k: kEstTrou ? 'k' : k };
  const motifs = {
    quotient: [inc, ' = ', frac([y], [k])],
    produit: [inc, ' = ', k, '·', y],
    inverse: [inc, ' = ', frac([k], [y])],
  };
  const fractions = {
    quotient: (c) => ({ num: 1, den: coef(c) }),
    produit: (c) => ({ num: coef(c), den: 1 }),
    inverse: (c) => ({ num: coef(c), den: 1 }),
  };
  const catalogue = {};
  for (const id of ['quotient', 'produit', 'inverse']) {
    const { code, message } = id === bonne ? { code: null, message: null } : erreurProduitQuotient(id, bonne, lettres);
    catalogue[id] = { motif: motifs[id], structure: id, fraction: fractions[id], code, message };
  }
  return catalogue;
}

/**
 * Le code et le message quand l'élève choisit `choisie` alors que `bonne`
 * était juste, dans le geste produit-quotient.
 * Reçoit : deux identifiants de forme et les lettres { inc, y, k }.
 * Renvoie : { code, message }.
 */
function erreurProduitQuotient(choisie, bonne, { inc, y, k }) {
  const ecrit = { quotient: `${y}/${k}`, produit: `${k}·${y}`, inverse: `${k}/${y}` };
  const juste = `${inc} = ${ecrit[bonne]}`;
  const faux = ecrit[choisie];
  if (choisie === 'inverse' || (choisie === 'quotient' && bonne === 'inverse')) {
    return { code: 'QUOTIENT_INVERSE', message: `Tu as inversé le quotient : ${juste}, pas ${faux}.` };
  }
  if (choisie === 'produit') {
    return { code: 'PRODUIT_AU_LIEU_QUOTIENT', message: `Pour défaire une multiplication, on divise : ${juste}, pas ${faux}.` };
  }
  // choisie === 'quotient', bonne === 'produit'
  return { code: 'QUOTIENT_AU_LIEU_PRODUIT', message: `Pour défaire une division, on multiplie : ${juste}, pas ${faux}.` };
}

/** Les messages du geste « isoler sous un carré », écrits avec les lettres de l'item. */
function messagesRacine({ inc, y, k }) {
  return {
    RACINE_OUBLIEE: `Tu as isolé ${inc}², pas ${inc} : il reste à prendre la racine carrée.`,
    FACTEUR_2_OUBLIE: 'Le ½ est passé de l’autre côté : il devient un facteur 2.',
    RACINE_PARTIELLE: `La racine porte sur tout le quotient, pas seulement sur ${y}.`,
    QUOTIENT_INVERSE: `Tu as inversé le quotient sous la racine : c’est ${y} sur ${k}, pas ${k} sur ${y}.`,
    DEMI_MAL_PASSE: 'Passer ½ de l’autre côté revient à multiplier par 2, pas à diviser.',
  };
}

/**
 * Isoler sous un carré, squelette AVEC quotient : « inc = √(a·y / b·k) ».
 * Quatre formes : racine sur tout (juste), sans racine, racine sur le
 * numérateur seul, quotient inversé. Les trous a et b sont les coefficients
 * entiers ; la fraction vaut a/b pour toutes (la structure les distingue).
 * Reçoit : la lettre isolée, y, et k (null en nu : le dénominateur est le trou
 *          seul ; une lettre en habillé, « b·g »).
 * Renvoie : le catalogue { racine_tout, sans_racine, racine_num, inverse }.
 */
function formesRacineQuotient(inc, y, k = null) {
  const den = k ? ['$b', '·', k] : ['$b'];
  const numInverse = k ? ['$a', '·', k] : ['$a'];
  const fraction = (c) => ({ num: c.a ?? 0, den: c.b ?? 0 });
  const m = messagesRacine({ inc, y, k: k ?? 'k' });
  return {
    racine_tout: { motif: [inc, ' = ', racine(frac(['$a', '·', y], den))], structure: 'racine_tout', fraction, code: null, message: null },
    sans_racine: { motif: [inc, ' = ', frac(['$a', '·', y], den)], structure: 'sans_racine', fraction, code: 'RACINE_OUBLIEE', message: m.RACINE_OUBLIEE },
    racine_num: { motif: [inc, ' = ', frac([racine('$a', '·', y)], den)], structure: 'racine_num', fraction, code: 'RACINE_PARTIELLE', message: m.RACINE_PARTIELLE },
    inverse: { motif: [inc, ' = ', racine(frac(numInverse, ['$b', '·', y]))], structure: 'inverse', fraction, code: 'QUOTIENT_INVERSE', message: m.QUOTIENT_INVERSE },
  };
}

/**
 * Isoler sous un carré, squelette SANS quotient : « inc = √(a·facteurs) ».
 * Trois formes : racine sur tout (juste), sans racine, racine partielle (sur
 * le coefficient et le premier facteur seulement).
 * Reçoit : la lettre isolée, les jetons sous la racine avec le trou ('x' en
 *          nu ; 'g', '·', 'z' en habillé), les jetons qui restent dehors
 *          dans la forme partielle (['x'] en nu ; ['z'] en habillé), ceux qui
 *          restent dedans avec le trou, et comment nommer cette partie dans
 *          le message (« le nombre devant x », « 2·g »).
 * Renvoie : le catalogue { racine_tout, sans_racine, racine_num }.
 */
function formesRacineProduit(inc, dedans, dehors, dedansPartiel, partielTexte) {
  const fraction = (c) => ({ num: c.a ?? 0, den: 1 });
  const m = messagesRacine({ inc, y: dedans.join(''), k: '' });
  return {
    racine_tout: { motif: [inc, ' = ', racine('$a', '·', ...dedans)], structure: 'racine_tout', fraction, code: null, message: null },
    sans_racine: { motif: [inc, ' = ', '$a', '·', ...dedans], structure: 'sans_racine', fraction, code: 'RACINE_OUBLIEE', message: m.RACINE_OUBLIEE },
    racine_num: { motif: [inc, ' = ', racine('$a', ...dedansPartiel), '·', ...dehors], structure: 'racine_num', fraction, code: 'RACINE_PARTIELLE', message: `La racine porte sur tout le produit, pas seulement sur ${partielTexte}.` },
  };
}

/**
 * Les erreurs « de forme » d'un item isoler : pour chaque forme fausse du
 * catalogue, la réponse qu'un élève écrirait avec elle (les coefficients de
 * l'attendu, sauf pour le quotient inversé, où ils s'échangent). C'est ce qui
 * nourrit la chasse l'erreur (quatre isolations, une juste).
 * Reçoit : l'item. Renvoie : une liste de { reponse, code, message }.
 */
function erreursDeForme(item) {
  const { forme: bonne, coefficients } = item.attendu;
  return item.formes.filter((id) => id !== bonne).map((id) => {
    const f = item.catalogueFormes[id];
    // L'échange n'a de sens qu'avec deux trous : avec un seul (g = 2z/t²), on garde les coefficients.
    const c = id === 'inverse' && coefficients.a !== undefined && coefficients.b !== undefined ? { a: coefficients.b, b: coefficients.a } : { ...coefficients };
    return { reponse: { forme: id, coefficients: c }, code: f.code, message: f.message };
  });
}

// ── G_PROD_QUOT : isoler dans un produit ou un quotient ──────────────────────

/** Les lignes de correction d'une isolation produit-quotient, en nu. */
function correctionProduitQuotient(loi, etape, resultat) {
  return [loi, etape, resultat];
}

const GN_PROD_K = {
  id: 'GN_PROD_K', competences: ['G_PROD_QUOT'], habille: false, sens: 'isoler', modes: ['trous', 'chasse'],
  // y = k·x, k ∈ [2, 9] : 1 serait trivial.
  tirer: (h) => ({ k: h.entier(2, 9) }),
  construire({ k }) {
    const catalogue = formesProduitQuotient('x', 'y', '$k', 'quotient');
    return {
      inconnue: 'x', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'quotient', coefficients: { k } },
      valeurs: null, unites: {}, enonce: null,
      enonceHtml: enonce(`y = ${k}·x`, 'Isole x.'),
    };
  },
  erreursConnues: erreursDeForme,
  correction: (item) => correctionProduitQuotient(
    `y = ${item.coefficients.k}·x : x est multiplié par ${item.coefficients.k}.`,
    `Pour défaire une multiplication, on divise les deux côtés par ${item.coefficients.k}.`,
    `x = ${html(item.catalogueFormes.quotient.motif, item.attendu.coefficients).replace(/^x = /, '')}`,
  ),
};

const GN_QUOT_K = {
  id: 'GN_QUOT_K', competences: ['G_PROD_QUOT'], habille: false, sens: 'isoler', modes: ['trous', 'chasse'],
  tirer: (h) => ({ k: h.entier(2, 9) }),
  construire({ k }) {
    const catalogue = formesProduitQuotient('x', 'y', '$k', 'produit');
    return {
      inconnue: 'x', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'produit', coefficients: { k } },
      valeurs: null, unites: {}, enonce: null,
      enonceHtml: enonce(`y = ${html([frac(['x'], [String(k)])])}`, 'Isole x.'),
    };
  },
  erreursConnues: erreursDeForme,
  correction: (item) => correctionProduitQuotient(
    `y = x/${item.coefficients.k} : x est divisé par ${item.coefficients.k}.`,
    `Pour défaire une division, on multiplie les deux côtés par ${item.coefficients.k}.`,
    `x = ${item.coefficients.k}·y`,
  ),
};

const GN_QUOT_A = {
  id: 'GN_QUOT_A', competences: ['G_PROD_QUOT'], habille: false, sens: 'isoler', modes: ['trous', 'chasse'],
  // y = a/x, a parmi des nombres à beaucoup de diviseurs : l'élève peut vérifier avec une valeur.
  tirer: (h) => ({ a: h.choisir([6, 8, 10, 12, 15, 20]) }),
  construire({ a }) {
    const catalogue = formesProduitQuotient('x', 'y', '$k', 'inverse');
    return {
      inconnue: 'x', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'inverse', coefficients: { k: a } },
      valeurs: null, unites: {}, enonce: null,
      enonceHtml: enonce(`y = ${html([frac([String(a)], ['x'])])}`, 'Isole x.'),
    };
  },
  erreursConnues: erreursDeForme,
  correction: (item) => correctionProduitQuotient(
    `y = ${item.coefficients.a}/x : on multiplie les deux côtés par x, x·y = ${item.coefficients.a}.`,
    'Puis on divise les deux côtés par y.',
    `x = ${item.coefficients.a}/y : x et y s’échangent.`,
  ),
};

/**
 * Un gabarit habillé du geste produit-quotient, avec calcul : « loi. Isole
 * inc, puis calcule-le pour … ». Fabriqué par une fonction, car les trois
 * gabarits (GH_PROD_T, GH_PROD_G, GH_QUOT_D) ne diffèrent que par leurs lettres,
 * leur loi et leurs valeurs.
 * Reçoit : un descripteur { id, inc, y, k, bonne, loiHtml, unites, tirer,
 *          valeurs(coefficients) → { lettre: valeur }, attendu(valeurs), faux(valeurs) → [{ code, valeur }] }.
 * Renvoie : le gabarit.
 */
function gabaritProduitQuotientHabille(d) {
  return {
    id: d.id, competences: ['G_PROD_QUOT'], habille: true, sens: 'isoler', modes: ['trous'],
    tirer: d.tirer,
    construire(coefficients) {
      const catalogue = formesProduitQuotient(d.inc, d.y, d.k, d.bonne);
      const valeurs = d.valeurs(coefficients);
      const donnees = Object.entries(valeurs).map(([l, v]) => grandeur(l, v, d.unites[l])).join(' et ');
      return {
        inconnue: d.inc, formes: Object.keys(catalogue), catalogueFormes: catalogue,
        attendu: { forme: d.bonne, coefficients: {}, valeur: net(d.attendu(valeurs)) },
        valeurs, unites: d.unites, enonce: null,
        enonceHtml: enonce(d.loiHtml, `Isole ${d.inc}, puis calcule-le pour ${donnees}${d.avecG ? ` et g = ${formaterNombre(G)} m/s²` : ''}.`),
      };
    },
    erreursConnues: erreursDeForme,
    erreursNumeriques(item) {
      const lettres = { inc: d.inc, y: d.y, k: d.k };
      return erreursNumeriquesNettes(item, d.faux(item.valeurs).map((e) => ({ ...e, message: erreurProduitQuotient(e.forme, d.bonne, lettres).message })));
    },
    correction: (item) => [
      d.loiHtml,
      `${html(item.catalogueFormes[d.bonne].motif)}`,
      `${grandeur(d.inc, item.attendu.valeur, d.unites[d.inc])}`,
    ],
  };
}

const GH_PROD_T = gabaritProduitQuotientHabille({
  id: 'GH_PROD_T', inc: 't', y: 'v', k: 'g', bonne: 'quotient', avecG: true,
  loiHtml: 'v = g·t', unites: { t: 's', v: 'm/s', g: 'm/s²' },
  tirer: (h) => ({ n: h.entier(2, 6) }),           // v = 9,8·n : t tombe sur n secondes ; n ≥ 2 pour que g/v ≠ v/g
  valeurs: ({ n }) => ({ v: net(G * n) }),
  attendu: ({ v }) => v / G,
  faux: ({ v }) => [{ forme: 'inverse', code: 'QUOTIENT_INVERSE', valeur: G / v }, { forme: 'produit', code: 'PRODUIT_AU_LIEU_QUOTIENT', valeur: v * G }],
});

const GH_PROD_G = gabaritProduitQuotientHabille({
  id: 'GH_PROD_G', inc: 'g', y: 'v', k: 't', bonne: 'quotient', avecG: false,
  loiHtml: 'v = g·t', unites: { g: 'm/s²', v: 'm/s', t: 's' },
  tirer: (h) => ({ n: h.entier(2, 6) }),           // v = 9,8·n, t = n : g = 9,8
  valeurs: ({ n }) => ({ v: net(G * n), t: n }),
  attendu: ({ v, t }) => v / t,
  faux: ({ v, t }) => [{ forme: 'inverse', code: 'QUOTIENT_INVERSE', valeur: t / v }, { forme: 'produit', code: 'PRODUIT_AU_LIEU_QUOTIENT', valeur: v * t }],
});

const GH_QUOT_D = gabaritProduitQuotientHabille({
  id: 'GH_QUOT_D', inc: 't', y: 'd', k: 'v', bonne: 'quotient', avecG: false,
  loiHtml: `v = ${html([frac(['d'], ['t'])])}`, unites: { t: 's', d: 'm', v: 'm/s' },
  tirer: (h) => ({ v: h.entier(5, 30), n: h.entier(2, 9) }), // d = v·n : t tombe sur n secondes
  valeurs: ({ v, n }) => ({ d: v * n, v }),
  attendu: ({ d, v }) => d / v,
  faux: ({ d, v }) => [{ forme: 'inverse', code: 'QUOTIENT_INVERSE', valeur: v / d }, { forme: 'produit', code: 'PRODUIT_AU_LIEU_QUOTIENT', valeur: d * v }],
});

// z = ½·g·t², isoler g : c'est isoler un coefficient, donc un geste de produit-
// quotient (brief §5.3), avec le ½ à passer : g = 2z/t².
const GH_ISOLER_G = {
  id: 'GH_ISOLER_G', competences: ['G_PROD_QUOT'], habille: true, sens: 'isoler', modes: ['trous', 'chasse'],
  tirer: (h) => ({ n: h.entier(1, 6) }), // n ne sert qu'à varier le tirage : l'item est le même geste
  construire() {
    const fraction = (c) => ({ num: c.a ?? 0, den: 1 });
    const catalogue = {
      quotient: { motif: ['g', ' = ', frac(['$a', '·', 'z'], ['t', '²'])], structure: 'quotient', fraction, code: null, message: null },
      produit: { motif: ['g', ' = ', '$a', '·', 'z', '·', 't', '²'], structure: 'produit', fraction, code: 'PRODUIT_AU_LIEU_QUOTIENT', message: 'Pour défaire une multiplication par t², on divise : g = 2z/t², pas 2z·t².' },
      inverse: { motif: ['g', ' = ', frac(['t', '²'], ['$a', '·', 'z'])], structure: 'inverse', fraction, code: 'QUOTIENT_INVERSE', message: 'Tu as inversé le quotient : g = 2z/t², pas t²/2z.' },
    };
    return {
      inconnue: 'g', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'quotient', coefficients: { a: 2 } },
      valeurs: null, unites: { g: 'm/s²', z: 'm', t: 's' }, enonce: null,
      enonceHtml: enonce('z = ½·g·t²', 'Isole g.'),
    };
  },
  erreursConnues: (item) => [
    ...erreursDeForme(item),
    { reponse: { forme: 'quotient', coefficients: { a: 1 } }, code: 'DEMI_MAL_PASSE', message: 'Passer ½ de l’autre côté revient à multiplier par 2 : g = 2z/t², pas z/t².' },
  ],
  correction: () => [
    'z = ½·g·t² : on passe le ½ en multipliant les deux côtés par 2 : 2z = g·t².',
    'g est multiplié par t² : on divise les deux côtés par t².',
    `g = ${html([frac(['2', '·', 'z'], ['t', '²'])])}`,
  ],
};

// ── G_CARRE : manier un carré avec coefficient ───────────────────────────────

/**
 * Un gabarit « calculer » : un nombre attendu, une table d'erreurs numériques.
 * Reçoit : un descripteur { id, competences?, habille, inconnue, unite, entier, etiquette?, tirer,
 *          enonceHtml(c), attendu(c), faux(c) → [{ code, valeur, message }], correction(c, item) }.
 *          `competences` vaut ['G_CARRE'] par défaut : c'est le geste de presque tous
 *          les calculs ; v = g·t (tranche 10) est un produit, rangé sous G_PROD_QUOT.
 * Renvoie : le gabarit.
 */
export function gabaritCalcul(d) {
  return {
    id: d.id, competences: d.competences ?? ['G_CARRE'], habille: d.habille, sens: 'calculer', modes: ['trous'],
    tirer: d.tirer,
    construire(c) {
      return {
        inconnue: d.inconnue, unite: d.unite, entier: d.entier, enonce: null,
        etiquette: d.etiquette ?? null, // l'étiquette du champ, si « y = » ne convient pas
        attendu: { valeur: net(d.attendu(c)) },
        enonceHtml: d.enonceHtml(c),
      };
    },
    erreursConnues: (item) => erreursNumeriquesNettes(item, d.faux(item.coefficients)),
    correction: (item) => d.correction(item.coefficients, item),
  };
}

/** Les messages du geste « manier un carré », avec la loi de l'item. */
function messagesCarre(loi, sansDemi, sansCarre, carreProduit, carreDemi) {
  return {
    DEMI_OUBLIE: `Le ½ compte : ${loi}, pas ${sansDemi}.`,
    CARRE_OUBLIE: `C’est le carré qu’il faut : ${loi}, pas ${sansCarre}.`,
    CARRE_SUR_PRODUIT: `Seule la variable est au carré : ${loi}, pas ${carreProduit}.`,
    CARRE_DU_DEMI: `Le ½ n’est pas au carré : ${loi}, pas ${carreDemi}.`,
  };
}

const GN_CARRE_EVAL = gabaritCalcul({
  id: 'GN_CARRE_EVAL', habille: false, inconnue: 'y', unite: null, entier: true,
  tirer: (h) => ({ k: h.entier(2, 9), n: h.entier(2, 9) }), // n ≥ 2 : pour n = 1, k·n = k·n²
  enonceHtml: ({ k, n }) => enonce(`y = ${k}·x²`, `Calcule y pour x = ${n}.`),
  attendu: ({ k, n }) => k * n * n,
  faux: ({ k, n }) => {
    const m = messagesCarre(`${k}·x²`, '', `${k}·x`, `(${k}·x)²`, '');
    return [
      { code: 'CARRE_OUBLIE', valeur: k * n, message: m.CARRE_OUBLIE },
      { code: 'CARRE_SUR_PRODUIT', valeur: (k * n) ** 2, message: m.CARRE_SUR_PRODUIT },
    ];
  },
  correction: ({ k, n }) => [`x² = ${n}² = ${n * n}`, `y = ${k} × ${n * n} = ${k * n * n}`],
});

const GN_DEMI_EVAL = gabaritCalcul({
  id: 'GN_DEMI_EVAL', habille: false, inconnue: 'y', unite: null, entier: true,
  // k pair pour que ½·k·n² soit entier ; k ≠ 2, sinon (½·k)² = ½·k et CARRE_DU_DEMI coïncide avec la juste.
  // k ≠ 4 non plus : (½·4)² = 4 = 4, CARRE_DU_DEMI coïnciderait avec DEMI_OUBLIE.
  tirer: (h) => ({ k: h.choisir([6, 8, 10]), n: h.entier(2, 9) }),
  enonceHtml: ({ k, n }) => enonce(`y = ½·${k}·x²`, `Calcule y pour x = ${n}.`),
  attendu: ({ k, n }) => (k * n * n) / 2,
  faux: ({ k, n }) => {
    const m = messagesCarre(`½·${k}·x²`, `${k}·x²`, `½·${k}·x`, `½·(${k}·x)²`, `(½·${k})²·x²`);
    return [
      { code: 'DEMI_OUBLIE', valeur: k * n * n, message: m.DEMI_OUBLIE },
      { code: 'CARRE_OUBLIE', valeur: (k * n) / 2, message: m.CARRE_OUBLIE },
      { code: 'CARRE_SUR_PRODUIT', valeur: (k * n) ** 2 / 2, message: m.CARRE_SUR_PRODUIT },
      { code: 'CARRE_DU_DEMI', valeur: (k / 2) ** 2 * n * n, message: m.CARRE_DU_DEMI },
    ];
  },
  correction: ({ k, n }) => [`x² = ${n}² = ${n * n}`, `½ × ${k} = ${k / 2}`, `y = ${k / 2} × ${n * n} = ${(k * n * n) / 2}`],
});

const GN_CARRE_FOIS = gabaritCalcul({
  id: 'GN_CARRE_FOIS', habille: false, inconnue: 'y', unite: null, entier: true,
  etiquette: 'y est multiplié par', // la réponse est un facteur, pas la valeur de y
  tirer: (h) => ({ k: h.entier(2, 9), m: h.choisir([2, 3, 4]) }),
  enonceHtml: ({ k, m }) => enonce(`y = ${k}·x²`, `Si x est multiplié par ${m}, y est multiplié par combien ?`),
  attendu: ({ m }) => m * m,
  faux: ({ k, m }) => [
    { code: 'CARRE_OUBLIE', valeur: m, message: `x est au carré : si x est multiplié par ${m}, x² l’est par ${m}² = ${m * m}, et y = ${k}·x² aussi.` },
  ],
  correction: ({ k, m }) => [`Si x devient ${m}·x, alors x² devient (${m}·x)² = ${m * m}·x².`, `Donc y = ${k}·x² est multiplié par ${m * m}.`],
});

const GH_CHUTE_Z = gabaritCalcul({
  id: 'GH_CHUTE_Z', habille: true, inconnue: 'z', unite: 'm', entier: false,
  tirer: (h) => ({ n: h.entier(2, 6) }), // n ≥ 2 : pour t = 1 s, ½·g·t = ½·g·t²
  enonceHtml: ({ n }) => enonce('z = ½·g·t²', `Une balle lâchée tombe pendant t = ${n} s, avec g = ${formaterNombre(G)} m/s². Calcule z.`),
  attendu: ({ n }) => 0.5 * G * n * n,
  faux: ({ n }) => {
    const m = messagesCarre('z = ½·g·t²', 'g·t²', '½·g·t', '½·(g·t)²', '(½·g)²·t²');
    return [
      { code: 'DEMI_OUBLIE', valeur: G * n * n, message: m.DEMI_OUBLIE },
      { code: 'CARRE_OUBLIE', valeur: 0.5 * G * n, message: m.CARRE_OUBLIE },
      { code: 'CARRE_SUR_PRODUIT', valeur: 0.5 * (G * n) ** 2, message: m.CARRE_SUR_PRODUIT },
      { code: 'CARRE_DU_DEMI', valeur: (0.5 * G) ** 2 * n * n, message: m.CARRE_DU_DEMI },
    ];
  },
  // n peut être décimal depuis la tranche 10 (E3 : t = 2,3 s) : on écrit les
  // nombres à la française et on arrondit t², sinon 2,3² s'afficherait 5,289999….
  correction: ({ n }, item) => [
    `t² = ${formaterNombre(n)}² = ${formaterNombre(net(n * n))}`,
    `½ × ${formaterNombre(G)} = ${formaterNombre(G / 2)}`,
    `z = ${formaterNombre(G / 2)} × ${formaterNombre(net(n * n))} = ${formaterNombre(item.attendu.valeur)} m`,
  ],
});

// v = g·t : un produit à évaluer. Rangé sous G_PROD_QUOT (le brief, §6.3, E4) :
// les erreurs prévisibles sont celles du produit et du quotient (diviser au lieu
// de multiplier). Créé pour l'exercice E4 (tranche 10), il s'entraîne aussi à l'atelier.
const GH_VITESSE_T = gabaritCalcul({
  id: 'GH_VITESSE_T', competences: ['G_PROD_QUOT'], habille: true, inconnue: 'v', unite: 'm/s', entier: false,
  tirer: (h) => ({ n: h.entier(2, 6) }), // n ≥ 2 : pour t = 1 s, g/t = g·t
  enonceHtml: ({ n }) => enonce('v = g·t', `Une pierre lâchée tombe depuis t = ${formaterNombre(n)} s, avec g = ${formaterNombre(G)} m/s². Calcule v.`),
  attendu: ({ n }) => G * n,
  faux: ({ n }) => [
    { code: 'QUOTIENT_AU_LIEU_PRODUIT', valeur: G / n, message: 'v = g·t est un produit : on multiplie g par t, on ne divise pas.' },
    { code: 'QUOTIENT_INVERSE', valeur: n / G, message: 'v = g·t est un produit : ni g/t ni t/g, on multiplie les deux.' },
  ],
  correction: ({ n }, item) => [`v = g·t = ${formaterNombre(G)} × ${formaterNombre(n)} = ${formaterNombre(item.attendu.valeur)} m/s`],
});

const GH_EC = gabaritCalcul({
  id: 'GH_EC', habille: true, inconnue: 'Ec', unite: 'J', entier: false,
  // m ≠ 2 kg : (½·m)² = ½·m pour m = 2 et CARRE_DU_DEMI coïnciderait avec la juste ;
  // m ≠ 4 : (½·4)² = 4 et CARRE_DU_DEMI coïnciderait avec DEMI_OUBLIE.
  tirer: (h) => ({ m: h.entierSauf(1, 9, [2, 4]), v: h.entier(2, 30) }),
  enonceHtml: ({ m, v }) => enonce('Ec = ½·m·v²', `Une masse m = ${m} kg va à v = ${v} m/s. Calcule Ec.`),
  attendu: ({ m, v }) => 0.5 * m * v * v,
  faux: ({ m, v }) => {
    const mess = messagesCarre('Ec = ½·m·v²', 'm·v²', '½·m·v', '½·(m·v)²', '(½·m)²·v²');
    return [
      { code: 'DEMI_OUBLIE', valeur: m * v * v, message: mess.DEMI_OUBLIE },
      { code: 'CARRE_OUBLIE', valeur: 0.5 * m * v, message: mess.CARRE_OUBLIE },
      { code: 'CARRE_SUR_PRODUIT', valeur: 0.5 * (m * v) ** 2, message: mess.CARRE_SUR_PRODUIT },
      { code: 'CARRE_DU_DEMI', valeur: (0.5 * m) ** 2 * v * v, message: mess.CARRE_DU_DEMI },
    ];
  },
  correction: ({ m, v }, item) => [`v² = ${v}² = ${v * v}`, `Ec = ½ × ${m} × ${v * v} = ${formaterNombre(item.attendu.valeur)} J`],
});

// ── G_ISOLER_CARRE : isoler sous un carré, puis prendre la racine ────────────

/** La lucarne du brief : x² = a a deux solutions ; ici on garde la positive. */
const LUCARNE = (inc) => `Lucarne : une équation ${inc}² = a a deux solutions, √a et −√a. Ici ${inc} est une grandeur positive : on garde √a.`;

const GN_ISOLER_K = {
  id: 'GN_ISOLER_K', competences: ['G_ISOLER_CARRE'], habille: false, sens: 'isoler', modes: ['trous', 'chasse'],
  tirer: (h) => ({ k: h.entier(2, 9) }),
  construire({ k }) {
    const catalogue = formesRacineQuotient('x', 'y');
    return {
      inconnue: 'x', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'racine_tout', coefficients: { a: 1, b: k } },
      valeurs: null, unites: {}, enonce: null,
      enonceHtml: enonce(`y = ${k}·x²`, 'Isole x (x positif).'),
    };
  },
  erreursConnues: erreursDeForme,
  correction: (item) => [
    `y = ${item.coefficients.k}·x² : on divise les deux côtés par ${item.coefficients.k} : x² = ${html([frac(['y'], [String(item.coefficients.k)])])}`,
    `On prend la racine carrée : ${html(item.catalogueFormes.racine_tout.motif, item.attendu.coefficients)}`,
    LUCARNE('x'),
  ],
};

const GN_ISOLER_DEMI = {
  id: 'GN_ISOLER_DEMI', competences: ['G_ISOLER_CARRE'], habille: false, sens: 'isoler', modes: ['trous', 'chasse'],
  // k pair : ½·k reste entier à l'écran et 2/k se réduit. k ≠ 2 : √(2y/2) = √y
  // ne se distinguerait plus de la racine partielle √(y)/1, et la chasse
  // montrerait deux propositions jumelles.
  tirer: (h) => ({ k: h.choisir([4, 6, 8, 10]) }),
  construire({ k }) {
    const catalogue = formesRacineQuotient('x', 'y');
    const reduite = fractionReduite(2, k); // l'attendu est écrit réduit : √(2y/8) = √(y/4)
    return {
      inconnue: 'x', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'racine_tout', coefficients: { a: reduite.num, b: reduite.den } },
      valeurs: null, unites: {}, enonce: null,
      enonceHtml: enonce(`y = ½·${k}·x²`, 'Isole x (x positif).'),
    };
  },
  erreursConnues(item) {
    const { k } = item.coefficients;
    const m = messagesRacine({ inc: 'x', y: 'y', k: 'k' });
    // Les erreurs propres à ce gabarit d'abord : la chasse prend la table dans
    // l'ordre, et les trois erreurs de forme suffiraient à remplir ses places.
    return [
      { reponse: { forme: 'racine_tout', coefficients: { a: 1, b: k } }, code: 'FACTEUR_2_OUBLIE', message: m.FACTEUR_2_OUBLIE },
      { reponse: { forme: 'racine_tout', coefficients: { a: 1, b: 2 * k } }, code: 'DEMI_MAL_PASSE', message: m.DEMI_MAL_PASSE },
      ...erreursDeForme(item),
    ];
  },
  correction: (item) => [
    `y = ½·${item.coefficients.k}·x² : on passe le ½ en multipliant les deux côtés par 2 : 2y = ${item.coefficients.k}·x²`,
    `On divise par ${item.coefficients.k} : x² = ${html([frac(['2', '·', 'y'], [String(item.coefficients.k)])])}`,
    `On prend la racine carrée : ${html(item.catalogueFormes.racine_tout.motif, { a: 2, b: item.coefficients.k })}, soit ${html(item.catalogueFormes.racine_tout.motif, item.attendu.coefficients)}`,
    LUCARNE('x'),
  ],
};

const GN_ISOLER_Y2 = {
  id: 'GN_ISOLER_Y2', competences: ['G_ISOLER_CARRE'], habille: false, sens: 'isoler', modes: ['trous', 'chasse'],
  tirer: (h) => ({ a: h.entier(2, 9) }),
  construire({ a }) {
    const catalogue = formesRacineProduit('y', ['x'], ['x'], [], 'le nombre devant x');
    return {
      inconnue: 'y', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'racine_tout', coefficients: { a } },
      valeurs: null, unites: {}, enonce: null,
      enonceHtml: enonce(`y² = ${a}·x`, 'Isole y (y positif).'),
    };
  },
  erreursConnues: erreursDeForme,
  correction: (item) => [
    `y² = ${item.coefficients.a}·x : y est déjà seul au carré.`,
    `On prend la racine carrée de tout le produit : ${html(item.catalogueFormes.racine_tout.motif, item.attendu.coefficients)}`,
    LUCARNE('y'),
  ],
};

const GH_ISOLER_T = {
  id: 'GH_ISOLER_T', competences: ['G_ISOLER_CARRE'], habille: true, sens: 'isoler', modes: ['trous'],
  tirer: (h) => ({ n: h.entier(2, 6) }), // z = 4,9·n² : t tombe sur n secondes ; n ≥ 2 pour que 2z/g ≠ t
  construire({ n }) {
    const catalogue = formesRacineQuotient('t', 'z', 'g');
    const z = net(0.5 * G * n * n);
    return {
      inconnue: 't', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'racine_tout', coefficients: { a: 2, b: 1 }, valeur: n },
      valeurs: { z }, unites: { t: 's', z: 'm', g: 'm/s²' }, enonce: null,
      enonceHtml: enonce('z = ½·g·t²', `Isole t, puis calcule-le pour z = ${formaterNombre(z)} m et g = ${formaterNombre(G)} m/s².`),
    };
  },
  erreursConnues(item) {
    const m = messagesRacine({ inc: 't', y: 'z', k: 'g' });
    return [
      { reponse: { forme: 'racine_tout', coefficients: { a: 1, b: 1 } }, code: 'FACTEUR_2_OUBLIE', message: m.FACTEUR_2_OUBLIE },
      { reponse: { forme: 'racine_tout', coefficients: { a: 1, b: 2 } }, code: 'DEMI_MAL_PASSE', message: m.DEMI_MAL_PASSE },
      ...erreursDeForme(item),
    ];
  },
  erreursNumeriques(item) {
    const { z } = item.valeurs;
    const m = messagesRacine({ inc: 't', y: 'z', k: 'g' });
    return erreursNumeriquesNettes(item, [
      { code: 'RACINE_OUBLIEE', valeur: (2 * z) / G, message: m.RACINE_OUBLIEE },
      { code: 'FACTEUR_2_OUBLIE', valeur: Math.sqrt(z / G), message: m.FACTEUR_2_OUBLIE },
      { code: 'RACINE_PARTIELLE', valeur: Math.sqrt(2 * z) / G, message: m.RACINE_PARTIELLE },
      { code: 'QUOTIENT_INVERSE', valeur: Math.sqrt(G / (2 * z)), message: m.QUOTIENT_INVERSE },
      { code: 'DEMI_MAL_PASSE', valeur: Math.sqrt(z / (2 * G)), message: m.DEMI_MAL_PASSE },
    ]);
  },
  correction: (item) => [
    'z = ½·g·t² : on passe le ½ en multipliant par 2 : 2z = g·t²',
    `On divise par g : t² = ${html([frac(['2', '·', 'z'], ['g'])])}`,
    `On prend la racine carrée : ${html(item.catalogueFormes.racine_tout.motif, { a: 2, b: 1 })}`,
    // La ligne du calcul n'existe que si l'item demande un calcul. Dans un
    // exercice (tranche 10), l'étape « isoler » vient AVANT l'étape « calculer » :
    // sa correction ne doit pas donner le nombre que l'étape suivante demande.
    // net() : dans un exercice, t n'est pas un entier (√(2 × 65 / 9,8) = 3,642…).
    ...(item.valeurs ? [`t = √(2 × ${formaterNombre(item.valeurs.z)} / ${formaterNombre(G)}) = ${formaterNombre(net(item.attendu.valeur))} s`] : []),
    LUCARNE('t'),
  ],
};

const GH_ISOLER_V = {
  id: 'GH_ISOLER_V', competences: ['G_ISOLER_CARRE'], habille: true, sens: 'isoler', modes: ['trous'],
  // z choisi pour que 2·g·z soit un carré parfait : v = 7, 14, 21, 28, 35, 42 m/s.
  tirer: (h) => ({ z: h.choisir([2.5, 10, 22.5, 40, 62.5, 90]) }),
  construire({ z }) {
    const catalogue = formesRacineProduit('v', ['g', '·', 'z'], ['z'], ['·', 'g'], '2·g');
    return {
      inconnue: 'v', formes: Object.keys(catalogue), catalogueFormes: catalogue,
      attendu: { forme: 'racine_tout', coefficients: { a: 2 }, valeur: net(Math.sqrt(2 * G * z)) },
      valeurs: { z }, unites: { v: 'm/s', z: 'm', g: 'm/s²' }, enonce: null,
      enonceHtml: enonce('v² = 2·g·z', `Isole v, puis calcule-le pour z = ${formaterNombre(z)} m et g = ${formaterNombre(G)} m/s².`),
    };
  },
  erreursConnues(item) {
    const m = messagesRacine({ inc: 'v', y: 'g·z', k: '' });
    return [
      { reponse: { forme: 'racine_tout', coefficients: { a: 1 } }, code: 'FACTEUR_2_OUBLIE', message: m.FACTEUR_2_OUBLIE },
      ...erreursDeForme(item),
    ];
  },
  erreursNumeriques(item) {
    const { z } = item.valeurs;
    const m = messagesRacine({ inc: 'v', y: 'g·z', k: '' });
    return erreursNumeriquesNettes(item, [
      { code: 'RACINE_OUBLIEE', valeur: 2 * G * z, message: m.RACINE_OUBLIEE },
      { code: 'RACINE_PARTIELLE', valeur: Math.sqrt(2 * G) * z, message: 'La racine porte sur tout le produit 2·g·z, pas seulement sur 2·g.' },
      { code: 'FACTEUR_2_OUBLIE', valeur: Math.sqrt(G * z), message: m.FACTEUR_2_OUBLIE },
    ]);
  },
  correction: (item) => [
    'v² = 2·g·z : v est déjà seul au carré.',
    `On prend la racine carrée de tout le produit : ${html(item.catalogueFormes.racine_tout.motif, { a: 2 })}`,
    // Même règle que GH_ISOLER_T : sans valeurs (étape d'un exercice), pas de nombre.
    ...(item.valeurs ? [`v = √(2 × ${formaterNombre(G)} × ${formaterNombre(item.valeurs.z)}) = ${formaterNombre(item.attendu.valeur)} m/s`] : []),
    LUCARNE('v'),
  ],
};

// ── G_AFFINE : lire et écrire une loi affine (tranche 9) ─────────────────────
// La réponse est la loi elle-même, y = □·x + □ (nature `affine`) ; ou la nature
// de la relation, par boutons (nature `choisir`). Le tableau ou le graphe est
// dans l'énoncé, dessiné par graphes.js. En nu, x va de 1 à 5 : l'ordonnée à
// l'origine se déduit, elle ne se lit pas dans la première ligne.

const X_NU = [1, 2, 3, 4, 5];
const T_HABILLE = [1, 2, 3, 4];

/**
 * Les erreurs d'une loi affine, nettoyées de celles qui coïncideraient avec la
 * juste (quand b = 0, « y/x au premier point » donne la bonne pente).
 * Reçoit : l'item et une liste de { a, b, code, message }.
 * Renvoie : une liste de { reponse: { a, b }, code, message }.
 */
function erreursAffineNettes(item, liste) {
  const memes = (u, v) => proche(u.a, v.a, item.tolerance, item.chiffres) && proche(u.b, v.b, item.tolerance, item.chiffres);
  const gardees = [];
  for (const e of liste) {
    const reponse = { a: net(e.a), b: net(e.b) };
    if (memes(reponse, item.attendu)) continue;
    if (gardees.some((g) => memes(reponse, g.reponse))) continue;
    gardees.push({ reponse, code: e.code, message: e.message });
  }
  return gardees;
}

/** Les messages du geste affine, avec les lettres de l'item. */
function messagesAffine({ x, y }) {
  return {
    PENTE_INVERSE: `La pente est Δ${y}/Δ${x} (l’accroissement de ${y} divisé par celui de ${x}), pas l’inverse.`,
    PENTE_UN_POINT: `${y}/${x} en un seul point ne donne la pente que si la droite passe par l’origine (b = 0).`,
    ORDONNEE_FAUSSE: `L’ordonnée à l’origine est la valeur de ${y} quand ${x} vaut 0 : elle ne se lit pas dans la première ligne (ni au premier point), elle se calcule (${y}₁ − a·${x}₁).`,
  };
}

/** Un nombre après un opérateur : entre parenthèses s'il est négatif (« 8 − (−5) », lisible). */
const apresOperateur = (n) => (n < 0 ? `(${formaterNombre(n)})` : formaterNombre(n));

/** Les lignes de correction d'une pente et d'une ordonnée, depuis deux points. */
function correctionAffine({ x, y }, [x1, y1], [x2, y2], a, b) {
  return [
    `Pente : a = (${y}₂ − ${y}₁)/(${x}₂ − ${x}₁) = (${formaterNombre(y2)} − ${apresOperateur(y1)})/(${formaterNombre(x2)} − ${apresOperateur(x1)}) = ${formaterNombre(a)}`,
    `Ordonnée à l’origine : b = ${y}₁ − a·${x}₁ = ${formaterNombre(y1)} − ${apresOperateur(a)} × ${formaterNombre(x1)} = ${formaterNombre(b)}`,
    `${y} = ${formaterNombre(a)}·${x} ${b < 0 ? '−' : '+'} ${formaterNombre(Math.abs(b))}`,
  ];
}

/** Les erreurs d'une loi affine nue (y = a·x + b, x de 1 à 5). */
function erreursAffineNues(item) {
  const { a, b } = item.attendu;
  const m = messagesAffine(item.lettres);
  return erreursAffineNettes(item, [
    { a: a + b, b, code: 'PENTE_UN_POINT', message: m.PENTE_UN_POINT }, // y(1)/1
    { a, b: a + b, code: 'ORDONNEE_FAUSSE', message: m.ORDONNEE_FAUSSE }, // la première valeur prise pour b
  ]);
}

const tirerAffineNu = (h) => ({ a: h.entierSauf(-4, 4, [0]), b: h.entier(-6, 6) });

const GN_AFFINE_TABLEAU = {
  id: 'GN_AFFINE_TABLEAU', competences: ['G_AFFINE'], habille: false, sens: 'affine', modes: ['trous'],
  tirer: tirerAffineNu,
  construire({ a, b }) {
    const lignes = X_NU.map((x) => [x, a * x + b]);
    return {
      lettres: { x: 'x', y: 'y' }, entier: true, enonce: null,
      attendu: { a, b },
      enonceHtml: enonce(tableauHtml({ colonnes: [{ nom: 'x' }, { nom: 'y' }], lignes }), 'Écris la loi qui relie y à x.'),
    };
  },
  erreursConnues: erreursAffineNues,
  correction: (item) => correctionAffine(item.lettres, [1, item.attendu.a + item.attendu.b], [2, 2 * item.attendu.a + item.attendu.b], item.attendu.a, item.attendu.b),
};

/**
 * L'échelle des y d'un graphe nu : un pas de 1 TOUJOURS (chaque valeur entière,
 * b compris, tombe sur une ligne : en nu la lecture est exacte, la grille doit
 * le permettre ; graphes.js n'étiquette qu'une ligne sur deux au-delà de
 * douze), des bornes entières, et 0 toujours dedans (on y lit b).
 */
function echelleY(valeurs) {
  const bas = Math.min(0, ...valeurs);
  const haut = Math.max(0, ...valeurs);
  return { min: bas, max: haut === bas ? bas + 1 : haut, pas: 1 };
}

const GN_AFFINE_GRAPHE = {
  id: 'GN_AFFINE_GRAPHE', competences: ['G_AFFINE'], habille: false, sens: 'affine', modes: ['trous'],
  tirer: tirerAffineNu,
  construire({ a, b }) {
    const points = [1, 2, 3, 4].map((x) => [x, a * x + b]);
    const y = echelleY([b, ...points.map((p) => p[1])]);
    return {
      lettres: { x: 'x', y: 'y' }, entier: true, enonce: null,
      echelle: y, // l'échelle des y, pour que les tests vérifient que tout tombe sur la grille
      attendu: { a, b },
      enonceHtml: enonce(grapheSvg({ x: { nom: 'x', max: 5, pas: 1 }, y: { nom: 'y', ...y }, points, droite: { a, b } }), 'Écris la loi de cette droite.'),
    };
  },
  erreursConnues: erreursAffineNues,
  correction: (item) => correctionAffine(item.lettres, [1, item.attendu.a + item.attendu.b], [2, 2 * item.attendu.a + item.attendu.b], item.attendu.a, item.attendu.b),
};

/**
 * Les trois options de « quelle relation ? », avec les codes que chacune révèle
 * selon la vraie nature (prop, affine, ou ni l'une ni l'autre).
 * Reçoit : la nature vraie et les lettres. Renvoie : la liste des options.
 */
function optionsNature(vraie, { x, y }) {
  const code = (id) => {
    if (id === vraie) return { code: null, message: null };
    if (vraie === 'ni') return { code: 'AFFINE_A_TORT', message: `Les accroissements de ${y} ne sont pas constants quand ${x} augmente de 1 : ce n’est ni proportionnel ni affine.` };
    if (id === 'ni') return { code: 'AFFINE_MANQUEE', message: `Les accroissements de ${y} sont constants : c’est bien une relation affine.` };
    return vraie === 'prop'
      ? { code: 'ORDONNEE_FAUSSE', message: `Ici b vaut 0 : ${y} = a·${x}, c’est une proportionnalité.` }
      : { code: 'ORDONNEE_FAUSSE', message: `Ici b n’est pas nul : ${y} n’est pas proportionnel à ${x}, mais la relation est affine.` };
  };
  return [
    { id: 'prop', html: 'proportionnelle', ...code('prop') },
    { id: 'affine', html: 'affine, mais pas proportionnelle', ...code('affine') },
    { id: 'ni', html: 'ni l’une ni l’autre', ...code('ni') },
  ];
}

/** La correction de « quelle relation ? » : les accroissements, puis la conclusion. */
function correctionNature(vraie, lignes, { x, y }) {
  const accroissements = lignes.slice(1).map((l, i) => formaterNombre(net(l[1] - lignes[i][1])));
  const premiere = [
    `Quand ${x} augmente de ${formaterNombre(lignes[1][0] - lignes[0][0])}, ${y} augmente de : ${accroissements.join(', ')}.`,
  ];
  if (vraie === 'ni') return [...premiere, `Les accroissements ne sont pas constants : la relation n’est pas affine (ici, ${y} grandit comme le carré de ${x} : c’est l’entrée vers la fonction carré).`];
  const a = net((lignes[1][1] - lignes[0][1]) / (lignes[1][0] - lignes[0][0]));
  const b = net(lignes[0][1] - a * lignes[0][0]);
  return [...premiere, `Accroissements constants : la relation est affine, de pente ${formaterNombre(a)} et d’ordonnée à l’origine ${formaterNombre(b)}.`, vraie === 'prop' ? 'b = 0 : c’est même une proportionnalité.' : 'b ≠ 0 : affine, mais pas proportionnelle.'];
}

const GN_AFFINE_NATURE = {
  id: 'GN_AFFINE_NATURE', competences: ['G_AFFINE'], habille: false, sens: 'choisir', modes: ['trous'],
  // Une fois sur trois : proportionnelle (b = 0), affine (b ≠ 0), ou y = a·x².
  tirer: (h) => ({ nature: h.choisir(['prop', 'affine', 'ni']), a: h.entier(1, 4), b: h.entierSauf(-6, 6, [0]) }),
  construire({ nature, a, b }) {
    const f = nature === 'prop' ? (x) => a * x : nature === 'affine' ? (x) => a * x + b : (x) => a * x * x;
    const lignes = X_NU.map((x) => [x, f(x)]);
    return {
      lettres: { x: 'x', y: 'y' }, lignes, nature, enonce: null,
      options: optionsNature(nature, { x: 'x', y: 'y' }),
      attendu: { choix: nature },
      enonceHtml: enonce(tableauHtml({ colonnes: [{ nom: 'x' }, { nom: 'y' }], lignes }), 'Cette relation est-elle proportionnelle, affine, ou ni l’une ni l’autre ?'),
    };
  },
  erreursConnues: () => [], // les options portent leurs codes
  correction: (item) => correctionNature(item.nature, item.lignes, item.lettres),
};

/** Les erreurs d'une loi affine habillée v = g·t + v₀. */
function erreursAffineHabillees(item) {
  const { a, b } = item.attendu;
  const m = messagesAffine(item.lettres);
  return erreursAffineNettes(item, [
    { a: 1 / a, b, code: 'PENTE_INVERSE', message: m.PENTE_INVERSE },
    { a: a + b, b, code: 'PENTE_UN_POINT', message: m.PENTE_UN_POINT }, // v(1)/1
    { a, b: a + b, code: 'ORDONNEE_FAUSSE', message: m.ORDONNEE_FAUSSE },
  ]);
}

/** v₀ : nulle une fois sur deux (lâché), sinon un lancer vers le bas. L'énoncé ne donne jamais sa valeur : b se calcule. */
const tirerV0 = (h) => ({ v0: h.entier(0, 1) === 0 ? 0 : h.choisir([2, 5, 10]) });
/** Sur un graphe à grille de 10, v₀ doit tomber sur une ligne : 0 ou 10. */
const tirerV0Graphe = (h) => ({ v0: h.choisir([0, 10]) });
const SITUATION_V = (v0) => (v0 === 0 ? 'Une bille est lâchée' : 'Une bille est lancée vers le bas');

const GH_AFFINE_TABLEAU_V = {
  id: 'GH_AFFINE_TABLEAU_V', competences: ['G_AFFINE'], habille: true, sens: 'affine', modes: ['trous'],
  tirer: tirerV0,
  construire({ v0 }) {
    const lignes = T_HABILLE.map((t) => [t, net(v0 + G * t)]);
    const situation = SITUATION_V(v0);
    return {
      lettres: { x: 't', y: 'v' }, unites: { t: 's', v: 'm/s' }, entier: false, enonce: null,
      attendu: { a: G, b: v0 },
      enonceHtml: enonce(tableauHtml({ colonnes: [{ nom: 't', unite: 's' }, { nom: 'v', unite: 'm/s' }], lignes }), `${situation} ; on mesure sa vitesse chaque seconde. Écris la loi v = a·t + b.`),
    };
  },
  erreursConnues: erreursAffineHabillees,
  correction: (item) => correctionAffine(item.lettres, [1, net(item.attendu.b + G)], [2, net(item.attendu.b + 2 * G)], G, item.attendu.b),
};

const GH_AFFINE_GRAPHE_V = {
  id: 'GH_AFFINE_GRAPHE_V', competences: ['G_AFFINE'], habille: true, sens: 'affine', modes: ['trous'],
  tirer: tirerV0Graphe,
  construire({ v0 }) {
    const points = T_HABILLE.map((t) => [t, net(v0 + G * t)]);
    const situation = SITUATION_V(v0);
    return {
      lettres: { x: 't', y: 'v' }, unites: { t: 's', v: 'm/s' }, entier: false, enonce: null,
      tolerance: 0.05, // on LIT sur une grille de 10 en 10 : 10 pour 9,8 est une bonne lecture
      attendu: { a: G, b: v0 },
      enonceHtml: enonce(grapheSvg({ x: { nom: 't', unite: 's', max: 4, pas: 1 }, y: { nom: 'v', unite: 'm/s', max: 50, pas: 10 }, points, droite: { a: G, b: v0 } }), `${situation} ; voici sa vitesse au cours du temps. Lis la pente et l’ordonnée à l’origine, puis écris la loi.`),
    };
  },
  erreursConnues: erreursAffineHabillees,
  correction: (item) => correctionAffine(item.lettres, [1, net(item.attendu.b + G)], [2, net(item.attendu.b + 2 * G)], G, item.attendu.b),
};

const GH_AFFINE_NATURE = {
  id: 'GH_AFFINE_NATURE', competences: ['G_AFFINE'], habille: true, sens: 'choisir', modes: ['trous'],
  // (t, v) d'une bille lâchée : proportionnelle ; lancée : affine ; (t, z) : ni l'une ni l'autre.
  tirer: (h) => ({ nature: h.choisir(['prop', 'affine', 'ni']), v0: h.choisir([2, 5, 10]) }),
  construire({ nature, v0 }) {
    const grandeur = nature === 'ni' ? 'z' : 'v';
    const f = nature === 'prop' ? (t) => G * t : nature === 'affine' ? (t) => v0 + G * t : (t) => 0.5 * G * t * t;
    const lignes = T_HABILLE.map((t) => [t, net(f(t))]);
    // La phrase ne trahit pas la nature : ni « lâchée » ni « lancée », seulement ce qu'on mesure.
    const texte = nature === 'ni' ? 'Une bille tombe ; on mesure la hauteur z dont elle est descendue chaque seconde.' : 'Une bille tombe ; on mesure sa vitesse chaque seconde.';
    return {
      lettres: { x: 't', y: grandeur }, lignes, nature, enonce: null,
      options: optionsNature(nature, { x: 't', y: grandeur }),
      attendu: { choix: nature },
      enonceHtml: enonce(tableauHtml({ colonnes: [{ nom: 't', unite: 's' }, { nom: grandeur, unite: grandeur === 'z' ? 'm' : 'm/s' }], lignes }), `${texte} La relation entre t et ${grandeur} est-elle proportionnelle, affine, ou ni l’une ni l’autre ?`),
    };
  },
  erreursConnues: () => [],
  correction: (item) => correctionNature(item.nature, item.lignes, item.lettres),
};

// ── G_UNITES : convertir et vérifier les unités (tranche 9) ──────────────────
// Des conversions à valeurs qui tombent juste (nature `calculer`), et
// l'homogénéité d'une formule par boutons (nature `choisir`).

/** Un gabarit de conversion : « grandeur = valeur unité. En autre unité ? » */
function gabaritConversion(d) {
  return {
    id: d.id, competences: ['G_UNITES'], habille: d.habille, sens: 'calculer', modes: ['trous'],
    tirer: (h) => ({ v: h.choisir(d.valeurs) }),
    construire({ v }) {
      return {
        inconnue: d.lettre, unite: d.vers, entier: false, enonce: null,
        attendu: { valeur: net(d.convertir(v)) },
        enonceHtml: enonce(d.enonce(v), `En ${d.vers} ?`),
      };
    },
    erreursConnues: (item) => erreursNumeriquesNettes(item, d.faux(item.coefficients.v)),
    correction: (item) => d.correction(item.coefficients.v, item.attendu.valeur),
  };
}

const MESSAGES_UNITES = {
  KMH_MS_INVERSE: 'Pour passer de m/s en km/h, on multiplie par 3,6 ; de km/h en m/s, on divise.',
  MS_S: 'Des millisecondes, pas des secondes : 1 s = 1 000 ms.',
  PUISSANCE_DIX: 'Une puissance de dix s’est perdue en route : revois le facteur de conversion.',
};

const GN_KMH_MS = gabaritConversion({
  id: 'GN_KMH_MS', habille: false, lettre: 'v', vers: 'm/s', valeurs: [36, 54, 72, 90, 108],
  enonce: (v) => `v = ${v} km/h`,
  convertir: (v) => v / 3.6,
  faux: (v) => [
    { code: 'KMH_MS_INVERSE', valeur: v * 3.6, message: MESSAGES_UNITES.KMH_MS_INVERSE },
    { code: 'PUISSANCE_DIX', valeur: v / 36, message: MESSAGES_UNITES.PUISSANCE_DIX },
  ],
  correction: (v, r) => ['1 km/h = 1 000 m / 3 600 s = 1/3,6 m/s', `v = ${v} / 3,6 = ${formaterNombre(r)} m/s`],
});

const GN_MS_KMH = gabaritConversion({
  id: 'GN_MS_KMH', habille: false, lettre: 'v', vers: 'km/h', valeurs: [10, 15, 20, 25, 30],
  enonce: (v) => `v = ${v} m/s`,
  convertir: (v) => v * 3.6,
  faux: (v) => [
    { code: 'KMH_MS_INVERSE', valeur: v / 3.6, message: MESSAGES_UNITES.KMH_MS_INVERSE },
    { code: 'PUISSANCE_DIX', valeur: v * 36, message: MESSAGES_UNITES.PUISSANCE_DIX },
    { code: 'PUISSANCE_DIX', valeur: v * 0.36, message: MESSAGES_UNITES.PUISSANCE_DIX },
  ],
  correction: (v, r) => ['1 m/s = 3 600 m/h = 3,6 km/h', `v = ${v} × 3,6 = ${formaterNombre(r)} km/h`],
});

const GN_MS_S = gabaritConversion({
  id: 'GN_MS_S', habille: false, lettre: 't', vers: 's', valeurs: [50, 150, 250, 350, 450, 550, 650, 750, 850, 950],
  enonce: (t) => `t = ${t} ms`,
  convertir: (t) => t / 1000,
  faux: (t) => [
    { code: 'MS_S', valeur: t, message: MESSAGES_UNITES.MS_S },
    { code: 'PUISSANCE_DIX', valeur: t / 100, message: MESSAGES_UNITES.PUISSANCE_DIX },
    { code: 'PUISSANCE_DIX', valeur: t / 10000, message: MESSAGES_UNITES.PUISSANCE_DIX },
  ],
  correction: (t, r) => ['1 s = 1 000 ms, donc 1 ms = 0,001 s', `t = ${t} / 1 000 = ${formaterNombre(r)} s`],
});

const GN_CM_M = gabaritConversion({
  id: 'GN_CM_M', habille: false, lettre: 'd', vers: 'm', valeurs: [25, 50, 150, 175, 250, 320],
  enonce: (d) => `d = ${d} cm`,
  convertir: (d) => d / 100,
  faux: (d) => [
    { code: 'PUISSANCE_DIX', valeur: d / 10, message: MESSAGES_UNITES.PUISSANCE_DIX },
    { code: 'PUISSANCE_DIX', valeur: d / 1000, message: MESSAGES_UNITES.PUISSANCE_DIX },
  ],
  correction: (d, r) => ['1 m = 100 cm', `d = ${d} / 100 = ${formaterNombre(r)} m`],
});

const GN_KM_M = gabaritConversion({
  id: 'GN_KM_M', habille: false, lettre: 'd', vers: 'm', valeurs: [0.5, 1.2, 2.5, 3, 4.8],
  enonce: (d) => `d = ${formaterNombre(d)} km`,
  convertir: (d) => d * 1000,
  faux: (d) => [
    { code: 'PUISSANCE_DIX', valeur: d * 100, message: MESSAGES_UNITES.PUISSANCE_DIX },
    { code: 'PUISSANCE_DIX', valeur: d * 10000, message: MESSAGES_UNITES.PUISSANCE_DIX },
  ],
  correction: (d, r) => ['1 km = 1 000 m', `d = ${formaterNombre(d)} × 1 000 = ${formaterNombre(r)} m`],
});

const GH_IMPACT_KMH = gabaritConversion({
  id: 'GH_IMPACT_KMH', habille: true, lettre: 'v', vers: 'km/h', valeurs: [10, 15, 20, 25, 30],
  enonce: (v) => `Une pierre touche le sol à v = ${v} m/s.`,
  convertir: (v) => v * 3.6,
  faux: (v) => [
    { code: 'KMH_MS_INVERSE', valeur: v / 3.6, message: MESSAGES_UNITES.KMH_MS_INVERSE },
    { code: 'PUISSANCE_DIX', valeur: v * 36, message: MESSAGES_UNITES.PUISSANCE_DIX },
    { code: 'PUISSANCE_DIX', valeur: v * 0.36, message: MESSAGES_UNITES.PUISSANCE_DIX },
  ],
  correction: (v, r) => ['1 m/s = 3,6 km/h', `v = ${v} × 3,6 = ${formaterNombre(r)} km/h`],
});

const GH_CHRONO_S = gabaritConversion({
  id: 'GH_CHRONO_S', habille: true, lettre: 't', vers: 's', valeurs: [150, 250, 350, 450, 550, 650, 750, 850, 950],
  enonce: (t) => `Le chronomètre affiche t = ${t} ms à l’impact.`,
  convertir: (t) => t / 1000,
  faux: (t) => [
    { code: 'MS_S', valeur: t, message: MESSAGES_UNITES.MS_S },
    { code: 'PUISSANCE_DIX', valeur: t / 100, message: MESSAGES_UNITES.PUISSANCE_DIX },
    { code: 'PUISSANCE_DIX', valeur: t / 10000, message: MESSAGES_UNITES.PUISSANCE_DIX },
  ],
  correction: (t, r) => ['1 s = 1 000 ms', `t = ${t} / 1 000 = ${formaterNombre(r)} s`],
});

/**
 * L'homogénéité : pour chaque unité cible, la formule juste et trois formules
 * fausses avec l'unité qu'elles donnent vraiment (dite dans le message).
 */
const HOMOGENEITE = {
  s: {
    question: 'Laquelle de ces formules donne des secondes ?',
    juste: { id: 'racine_quotient', motif: [racine(frac(['2', '·', 'z'], ['g']))] },
    fausses: [
      { id: 'quotient', motif: [frac(['2', '·', 'z'], ['g'])], unite: 'des s² (des mètres divisés par des m/s²)' },
      { id: 'racine_produit', motif: [racine('2', '·', 'g', '·', 'z')], unite: 'des m/s (la racine de m²/s²)' },
      { id: 'produit', motif: ['g', '·', 't'], unite: 'des m/s (des m/s² multipliés par des secondes)' },
    ],
    correction: ['z est en m, g en m/s² : z/g est en m ÷ (m/s²) = s².', 'La racine carrée de s² donne des s : √(2z/g) est bien un temps.'],
  },
  'm/s': {
    question: 'Laquelle de ces formules donne des m/s ?',
    juste: { id: 'racine_produit', motif: [racine('2', '·', 'g', '·', 'z')] },
    fausses: [
      { id: 'produit', motif: ['2', '·', 'g', '·', 'z'], unite: 'des m²/s² (sans la racine)' },
      { id: 'racine_quotient', motif: [racine(frac(['2', '·', 'z'], ['g']))], unite: 'des secondes' },
      { id: 'demi', motif: ['½', '·', 'g', '·', 't', '²'], unite: 'des mètres' },
    ],
    correction: ['g est en m/s², z en m : g·z est en m²/s².', 'La racine carrée de m²/s² donne des m/s : √(2·g·z) est bien une vitesse.'],
  },
  m: {
    question: 'Laquelle de ces formules donne des mètres ?',
    juste: { id: 'demi', motif: ['½', '·', 'g', '·', 't', '²'] },
    fausses: [
      { id: 'produit', motif: ['g', '·', 't'], unite: 'des m/s' },
      { id: 'demi_sans_carre', motif: ['½', '·', 'g', '·', 't'], unite: 'des m/s' },
      { id: 'racine_quotient', motif: [racine(frac(['2', '·', 'z'], ['g']))], unite: 'des secondes' },
    ],
    correction: ['g est en m/s², t² en s² : g·t² est en (m/s²)·s² = m.', '½·g·t² est bien une longueur.'],
  },
};

const GH_HOMOGENEITE = {
  id: 'GH_HOMOGENEITE', competences: ['G_UNITES'], habille: true, sens: 'choisir', modes: ['trous'],
  tirer: (h) => ({ cible: h.choisir(['s', 'm/s', 'm']) }),
  construire({ cible }) {
    const d = HOMOGENEITE[cible];
    const options = [
      { id: d.juste.id, html: html(d.juste.motif), code: null, message: null },
      ...d.fausses.map((f) => ({ id: f.id, html: html(f.motif), code: 'HOMOGENEITE_FAUSSE', message: `Cette formule donne ${f.unite}, pas ${cible === 's' ? 'des secondes' : cible === 'm' ? 'des mètres' : 'des m/s'} : vérifie les unités de chaque grandeur.` })),
    ];
    return {
      cible, enonce: null, options,
      attendu: { choix: d.juste.id },
      enonceHtml: enonce(d.question, 'Avec z en m, g en m/s², t en s, v en m/s.'), // la question en titre, la légende en dessous
    };
  },
  erreursConnues: () => [],
  correction: (item) => HOMOGENEITE[item.cible].correction,
};

// ── La liste, et la fabrique d'items ─────────────────────────────────────────

export const GABARITS_PHYSIQUE = [
  GN_PROD_K, GN_QUOT_K, GN_QUOT_A, GH_PROD_T, GH_PROD_G, GH_QUOT_D, GH_ISOLER_G, GH_VITESSE_T,
  GN_CARRE_EVAL, GN_DEMI_EVAL, GN_CARRE_FOIS, GH_CHUTE_Z, GH_EC,
  GN_ISOLER_K, GN_ISOLER_DEMI, GN_ISOLER_Y2, GH_ISOLER_T, GH_ISOLER_V,
  GN_AFFINE_TABLEAU, GN_AFFINE_GRAPHE, GN_AFFINE_NATURE, GH_AFFINE_TABLEAU_V, GH_AFFINE_GRAPHE_V, GH_AFFINE_NATURE,
  GN_KMH_MS, GN_MS_KMH, GN_MS_S, GN_CM_M, GN_KM_M, GH_IMPACT_KMH, GH_CHRONO_S, GH_HOMOGENEITE,
];

/** Un gabarit de physique par son identifiant ; lève s'il est inconnu. */
export function gabaritPhysiqueParId(id) {
  const g = GABARITS_PHYSIQUE.find((x) => x.id === id);
  if (!g) throw new Error(`Gabarit de physique inconnu : ${id}`);
  return g;
}

/**
 * Fabrique l'item complet d'un gabarit de physique, comme construireItem le
 * fait pour l'algèbre : rejouable depuis l'identifiant et les coefficients.
 * Reçoit : l'identifiant et les coefficients tirés.
 * Renvoie : l'item : gabarit, famille, competences, habille, sens, modes,
 *           coefficients, tolerance (0 en nu : entiers exacts ; 2 % en
 *           habillé), chiffres (significatifs demandés), ce que construire
 *           a produit, et mode: 'trous'.
 */
export function construireItemPhysique(id, coefficients) {
  return fabriquerItem(gabaritPhysiqueParId(id), coefficients);
}

/**
 * Fabrique l'item d'un gabarit donné (pas seulement de physique) : la géométrie
 * (tranche 12) a le même moule et passe par ici. La famille vient du gabarit
 * (`famille`), 'physique' s'il n'en dit rien.
 * Reçoit : le gabarit et ses coefficients. Renvoie : l'item (voir construireItemPhysique).
 */
export function fabriquerItem(g, coefficients) {
  const construit = g.construire(coefficients);
  return {
    gabarit: g.id,
    famille: g.famille ?? 'physique',
    competences: g.competences,
    habille: g.habille,
    sens: g.sens,
    modes: g.modes,
    coefficients,
    // Une tolérance de 2 % pour les décimaux habillés ; jamais pour un entier attendu
    // (relecture du 16/11 : 128 passait pour 130 dans un terrain de Pythagore).
    tolerance: g.habille && !construit.entier ? REGLAGES.TOLERANCE : 0,
    chiffres: REGLAGES.CHIFFRES_SIGNIFICATIFS, // la réponse arrondie à ce nombre de chiffres est acceptée
    ...construit,
    mode: 'trous',
  };
}

/** Tire des coefficients puis construit l'item. */
export function tirerItemPhysique(gabarit, hasard) {
  // fabriquerItem et pas construireItemPhysique : l'atelier tire aussi les gabarits de géométrie.
  return fabriquerItem(gabarit, gabarit.tirer(hasard));
}
