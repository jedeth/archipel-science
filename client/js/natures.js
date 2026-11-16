// client/js/natures.js — le registre des natures de réponse.
//
// Rôle : l'élève répond de six façons selon l'exercice : un polynôme
// (développer), une forme factorisée (factoriser), deux solutions
// (résoudre une équation produit nul), une forme canonique (x + p)² + q,
// et, depuis la tranche 8 (physique), une variable isolée (isoler : une
// forme choisie parmi celles de l'item, ses trous entiers, parfois une
// valeur calculée) et un nombre (calculer).
// Ce registre dit, pour chaque nature, ce que le juge et la chasse l'erreur
// ont besoin de savoir sans connaître la nature par son nom :
//   - versPolynome : le polynôme que vaut la réponse (les natures d'algèbre :
//     c'est ce qu'on compare) ;
//   - cle : la clé de dédoublonnage (les natures de physique, qui n'ont pas
//     de polynôme ; pour l'algèbre elle se déduit de versPolynome) ;
//   - html : comment l'afficher ;
//   - decaler : la réponse avec UN coefficient décalé, pour fabriquer un
//     bouche-trou de calcul ; null si le décalage n'a pas de sens ;
//   - juger (physique seulement) : le verdict, puisque la règle polynomiale
//     du juge ne s'applique pas ; erreurs.js lui délègue.
// Ainsi, ajouter une nature de réponse, c'est ajouter une entrée ici : le
// juge, la chasse et les distracteurs n'ont pas à changer.
// À lire après gabarits.js, avant erreurs.js.

import { polynome, ajouter, developper, carre, facteur, versHtml, MOINS } from './moteur.js';
import { FORMES, nombreHtml } from './gabarits.js';
import { motifHtml, formaterNombre, fractionReduite, arrondirSignificatif } from './formules.js';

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

  // ── Les natures de la physique (tranche 8) ──────────────────────────────
  // Une réponse « isoler » : { forme, coefficients, valeur? }. La forme est
  // une clé de item.catalogueFormes (chaque forme : motif, structure,
  // fraction(coefficients), code, message) ; les coefficients remplissent ses
  // trous ; la valeur n'existe que si l'item demande aussi un calcul
  // (item.valeurs). Pas de polynôme : la réponse vaut une STRUCTURE (racine
  // sur tout, pas de racine, racine partielle, quotient inversé…) et une
  // FRACTION (le rationnel que font les coefficients). Même structure, même
  // fraction réduite : même réponse. C'est ce qui accepte √(2y/8) pour √(y/4).
  isoler: {
    cle(item, r) {
      const forme = item.catalogueFormes?.[r.forme];
      if (!forme) return `inconnue:${r.forme}`;
      const f = fractionReduite(...fractionDe(forme, r.coefficients));
      return `${forme.structure}:${f.num}/${f.den}`;
    },
    html(item, r) {
      const forme = item.catalogueFormes?.[r.forme];
      return forme ? motifHtml(forme.motif, { valeurs: r.coefficients ?? {} }) : '?';
    },
    // On décale le premier trou de la forme, jamais à zéro ni en dessous (un
    // coefficient de physique est positif) ; une forme sans trou ne se décale pas.
    decaler(item, r, d) {
      const forme = item.catalogueFormes?.[r.forme];
      const nom = forme ? premierTrou(forme.motif) : null;
      if (nom === null) return null;
      const actuel = r.coefficients?.[nom] ?? 0;
      return actuel + d <= 0 ? null : { forme: r.forme, coefficients: { ...r.coefficients, [nom]: actuel + d } };
    },
    reponseJuste: (item) => ({ forme: item.attendu.forme, coefficients: item.attendu.coefficients }),
    /**
     * Le verdict d'une isolation.
     * Reçoit : l'item, la réponse, et { table, tableNumerique } (les erreurs
     *          connues du gabarit : de forme, puis de valeur).
     * Renvoie : { juste: true, remarque? } ou { juste: false, code, message }
     *           (message null : le juge général mettra le sien).
     * L'ordre : la forme et ses coefficients d'abord (clé contre clé) ; une
     * clé de la table → son erreur ; une forme autre que l'attendue → le code
     * que cette forme révèle ; sinon CALCUL. Forme juste et calcul demandé :
     * la valeur à la tolérance près, puis la table numérique, sinon CALCUL.
     */
    juger(item, r, { table = [], tableNumerique = [] } = {}) {
      const cle = NATURES.isoler.cle(item, r);
      const juste = NATURES.isoler.reponseJuste(item);
      if (cle !== NATURES.isoler.cle(item, juste)) {
        const erreur = table.find((e) => NATURES.isoler.cle(item, e.reponse) === cle);
        if (erreur) return { juste: false, code: erreur.code, message: erreur.message };
        const forme = item.catalogueFormes?.[r.forme];
        if (forme && r.forme !== juste.forme && forme.code) return { juste: false, code: forme.code, message: forme.message ?? null };
        return { juste: false, code: 'CALCUL', message: null };
      }
      if (item.valeurs) {
        if (typeof r.valeur !== 'number') return { juste: false, code: 'CALCUL', message: 'Il manque la valeur calculée.' };
        if (!proche(r.valeur, item.attendu.valeur, item.tolerance, item.chiffres)) {
          const erreur = tableNumerique.find((e) => proche(r.valeur, e.reponse.valeur, item.tolerance, item.chiffres));
          return erreur ? { juste: false, code: erreur.code, message: erreur.message } : { juste: false, code: 'CALCUL', message: null };
        }
      }
      // Juste. Même forme mais d'autres coefficients : l'écriture n'est pas
      // réduite ; on le dit, sans rien retirer.
      const memesCoefficients = JSON.stringify(r.coefficients ?? {}) === JSON.stringify(juste.coefficients ?? {});
      if (r.forme === juste.forme && !memesCoefficients) {
        return { juste: true, remarque: `On peut simplifier : ${NATURES.isoler.html(item, juste)}.` };
      }
      return { juste: true };
    },
  },

  // Une réponse « calculer » : { valeur }. Un nombre, c'est tout : entier
  // exact en forme nue (item.entier), décimal à la tolérance relative
  // item.tolerance en forme habillée. Pas de bouche-trou : la chasse
  // l'erreur sur une valeur calculée est un QCM de calcul, interdit (brief §15).
  calculer: {
    // Un chiffre de plus que ce qu'on demande à l'élève : deux réponses qui ne diffèrent qu'au-delà sont la même.
    // Un item « arrondi au dixième » (item.decimales, tranche 12) : une décimale de plus.
    cle(item, r) {
      if (typeof r.valeur !== 'number' || item.entier) return String(r.valeur);
      if (typeof item.decimales === 'number') return String(Math.round(r.valeur * 10 ** (item.decimales + 1)) / 10 ** (item.decimales + 1));
      return String(arrondirSignificatif(r.valeur, (item.chiffres ?? 2) + 1));
    },
    html: (item, r) => `${item.etiquette ?? `${item.inconnue} =`} ${formaterNombre(r.valeur)}${item.unite ? ` ${item.unite}` : ''}`,
    decaler: () => null,
    reponseJuste: (item) => ({ valeur: item.attendu.valeur }),
    juger(item, r, { table = [] } = {}) {
      if (typeof r.valeur !== 'number') return { juste: false, code: 'CALCUL', message: null };
      // « Arrondi au dixième » : juste à moins d'un demi-dixième (l'arrondi correct,
      // ou plus précis) ; sinon la tolérance relative et les chiffres significatifs.
      // Juste si la réponse, arrondie au dixième, est la bonne valeur arrondie au
      // dixième (relecture du 16/11 : « à un demi-dixième près » acceptait 7,6 pour
      // 7,5498 et 14,82 pour 14,866). Les erreurs connues se comparent de même.
      const arrondi = (x) => Math.round(x * 10 ** item.decimales + 1e-9) / 10 ** item.decimales;
      const pres = typeof item.decimales === 'number'
        ? (v, ref) => arrondi(v) === arrondi(ref)
        : (v, ref) => proche(v, ref, item.tolerance, item.chiffres);
      if (pres(r.valeur, item.attendu.valeur)) return { juste: true };
      const erreur = table.find((e) => pres(r.valeur, e.reponse.valeur));
      return erreur ? { juste: false, code: erreur.code, message: erreur.message } : { juste: false, code: 'CALCUL', message: null };
    },
  },

  // ── Les natures de la tranche 9 ────────────────────────────────────────
  // Une réponse « affine » : { a, b }, la pente et l'ordonnée à l'origine,
  // écrites dans la loi elle-même (y = □·x + □). Entiers avec signe en nu,
  // décimaux en habillé, à la tolérance de l'item (2 % sur un tableau, 5 %
  // sur un graphe : on y lit, on n'y calcule pas) ou à l'arrondi demandé.
  affine: {
    cle: (item, r) => `${nombreCle(r.a)}/${nombreCle(r.b)}`,
    html(item, r) {
      const { x, y } = item.lettres;
      const b = typeof r.b === 'number' && r.b < 0 ? `${MOINS} ${formaterNombre(-r.b)}` : `+ ${formaterNombre(r.b ?? 0)}`;
      return `${y} = ${formaterNombre(r.a ?? 0)}·${x} ${b}`;
    },
    decaler: () => null, // pas de chasse l'erreur : quatre couples seraient un QCM de calcul
    reponseJuste: (item) => ({ a: item.attendu.a, b: item.attendu.b }),
    juger(item, r, { table = [] } = {}) {
      if (typeof r.a !== 'number' || typeof r.b !== 'number') return { juste: false, code: 'CALCUL', message: null };
      const memes = (u, v) => proche(u.a, v.a, item.tolerance, item.chiffres) && proche(u.b, v.b, item.tolerance, item.chiffres);
      if (memes(r, item.attendu)) return { juste: true };
      const erreur = table.find((e) => memes(r, e.reponse));
      return erreur ? { juste: false, code: erreur.code, message: erreur.message } : { juste: false, code: 'CALCUL', message: null };
    },
  },

  // Une réponse « choisir » : { choix }, l'id d'une option de item.options
  // ([{ id, html, code, message }], la bonne avec code null). C'est la nature
  // des étapes de LECTURE du brief (quelle loi, quelle unité, affine ou pas) :
  // on choisit un modèle, on ne reconnaît pas une valeur calculée. Chaque
  // mauvaise option nomme l'erreur qu'elle révèle. Pas de chasse : les
  // boutons sont déjà la question.
  choisir: {
    cle: (item, r) => `choix:${r.choix}`,
    html: (item, r) => item.options.find((o) => o.id === r.choix)?.html ?? '?',
    decaler: () => null,
    reponseJuste: (item) => ({ choix: item.attendu.choix }),
    juger(item, r) {
      if (r.choix === item.attendu.choix) return { juste: true };
      const option = item.options.find((o) => o.id === r.choix);
      if (option && option.code) return { juste: false, code: option.code, message: option.message ?? null };
      return { juste: false, code: 'CALCUL', message: null };
    },
  },
};

/** Un nombre pour une clé : trois chiffres significatifs, ou tel quel s'il n'en est pas un. */
function nombreCle(n) {
  return typeof n === 'number' ? String(arrondirSignificatif(n, 3)) : String(n);
}

/**
 * La fraction d'une forme pour des coefficients : [num, den], des entiers
 * (un trou vide vaut 0, par lireTous ; une fonction de forme absente vaut 1/1).
 */
function fractionDe(forme, coefficients) {
  const f = forme.fraction ? forme.fraction(coefficients ?? {}) : { num: 1, den: 1 };
  return [f.num ?? 0, f.den ?? 0];
}

/** Le nom du premier trou d'un motif (en descendant dans racines et fractions), ou null. */
function premierTrou(motif) {
  for (const jeton of motif) {
    if (typeof jeton === 'string') {
      if (jeton.startsWith('$')) return jeton.slice(1);
    } else if (jeton.racine) {
      const nom = premierTrou(jeton.racine);
      if (nom !== null) return nom;
    } else if (jeton.frac) {
      const nom = premierTrou(jeton.frac.num) ?? premierTrou(jeton.frac.den);
      if (nom !== null) return nom;
    }
  }
  return null;
}

/**
 * Vrai si deux nombres sont égaux à la tolérance relative près (tolérance 0 :
 * égalité stricte, pour les entiers), ou si le premier est le second arrondi
 * à `chiffres` chiffres significatifs. La tolérance se mesure par rapport à
 * la valeur de référence (la seconde) : 2 % de 44,1, pas 2 % de la réponse.
 */
export function proche(valeur, reference, tolerance = 0, chiffres = null) {
  if (tolerance === 0) return valeur === reference;
  if (Math.abs(valeur - reference) <= tolerance * Math.abs(reference)) return true;
  // On demande à l'élève « deux chiffres significatifs » : sa réponse arrondie
  // (20 pour 19,6) peut s'écarter de plus de 2 %. Si elle est l'arrondi de la
  // référence, elle est juste.
  return chiffres !== null && arrondirSignificatif(valeur, chiffres) === arrondirSignificatif(reference, chiffres);
}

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
 * La clé de dédoublonnage d'une réponse : celle de sa nature si elle en
 * définit une (physique), sinon son polynôme en JSON canonique (clés
 * triées), ou 'aucune'. Deux réponses de même clé sont la même réponse
 * (« x = 3 ou x = −4 » et « x = −4 ou x = 3 », par exemple).
 */
export function cleReponse(item, reponse) {
  const nature = natureDe(item);
  if (nature.cle) return nature.cle(item, reponse); // la physique : pas de polynôme
  const p = nature.versPolynome(item, reponse);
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
  const nature = natureDe(item);
  if (nature.reponseJuste) return nature.reponseJuste(item); // la physique : sans la valeur calculée
  if (item.sens !== 'factoriser') return item.attendu;
  return { forme: item.attendu.forme, coefficients: item.attendu.coefficients ?? {} };
}
