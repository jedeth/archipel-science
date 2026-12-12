// client/js/distracteurs.js — les réponses fausses candidates d'un item.
//
// Rôle : réunir, pour un item, toutes les réponses fausses que les modes
// tuiles et chasse l'erreur peuvent utiliser comme distracteurs : d'abord
// la table d'erreurs du gabarit (les erreurs nommées du brief), puis des
// « formes voisines » que la table ne contient pas mais que le juge sait
// nommer aussi (FACT_INCOMPLETE pour un facteur commun partiel, RECO_FORME
// ou SIGNE_CARRE pour une identité prise pour une autre), ou qui servent de
// matière (les autres identités développées, pour les tuiles).
//
// Ce module ne juge rien et ne dédoublonne rien : il propose, les
// consommateurs trient. À lire après erreurs.js.

import { polynome, egal } from './moteur.js';
import { gabaritParId } from './graphe.js'; // toutes les familles

/**
 * Les diviseurs propres de n (ni 1 ni n), croissants.
 * Reçoit : un entier positif. Renvoie : un tableau d'entiers.
 */
function diviseursPropres(n) {
  const resultat = [];
  for (let d = 2; d < n; d++) if (n % d === 0) resultat.push(d);
  return resultat;
}

/**
 * Pour le développement d'une identité remarquable : les développements des
 * deux autres identités avec les mêmes a et b. Le juge les classe CALCUL ;
 * elles servent de tuiles (le 6x de x² − 9) et de bouche-trous.
 * Reçoit : un item de développement. Renvoie : un tableau de polynômes,
 * vide si l'item n'est pas une identité.
 */
function identitesDeveloppees(item) {
  if (!item.competences.some((c) => c.startsWith('IR_'))) return [];
  const { a, b, second } = item.coefficients;
  const xs = second === 'y' ? 'xy' : 'x'; // le monôme de x·second
  const s2 = second === 'y' ? 'y2' : '1'; // le monôme de second²
  const toutes = [
    polynome({ x2: a * a, [xs]: 2 * a * b, [s2]: b * b }),   // (ax + b)²
    polynome({ x2: a * a, [xs]: -2 * a * b, [s2]: b * b }),  // (ax − b)²
    polynome({ x2: a * a, [s2]: -b * b }),                   // (ax + b)(ax − b)
  ];
  return toutes.filter((p) => !egal(p, item.attendu));
}

/**
 * Les formes voisines d'une factorisation, selon la forme attendue : des
 * réponses fausses que la table ne contient pas mais que le juge sait nommer.
 * Reçoit : l'item et les coefficients de l'attendu. Renvoie : un tableau de
 * { forme, coefficients }, vide pour la forme x(…).
 */
function voisinesParForme(item, c) {
  switch (item.forme) {
    case 'k':
      // 18x + 24 = 6(3x + 4) : sortir 2 ou 3 seulement laisse un contenu.
      return diviseursPropres(c.k).map((d) => ({ forme: 'k', coefficients: { k: d, a: (c.k / d) * c.a, b: (c.k / d) * c.b } }));
    case 'kx':
      // 6x² − 8x = 2x(3x − 4) : sortir x seulement.
      return [{ forme: 'x', coefficients: { a: c.k * c.a, b: c.k * c.b } }];
    case 'carre':
    case 'diff': {
      // Les trois identités avec les mêmes a et b, sauf celle attendue.
      const a = c.a;
      const b = Math.abs(c.b);
      const toutes = [
        { forme: 'carre', coefficients: { a, b } },
        { forme: 'carre', coefficients: { a, b: -b } },
        { forme: 'diff', coefficients: { a, b, c: a, d: b } },
      ];
      return toutes.filter((f) => !(f.forme === item.forme && f.coefficients.b === c.b));
    }
    default:
      return [];
  }
}

/**
 * Les formes voisines d'un item : des réponses fausses qui ne viennent pas
 * de la table. En factorisation, le juge les nomme (FACT_INCOMPLETE,
 * RECO_FORME, SIGNE_CARRE…), et au niveau 5 « aucune identité » voisine
 * toute identité (RECO_MANQUEE) ; en développement d'une identité, ce sont
 * les autres identités développées. Les natures nouvelles (résoudre,
 * canonique) n'en ont pas : leur table suffit, les bouche-trous complètent.
 * Reçoit : un item. Renvoie : un tableau de { forme, coefficients } ou de
 * polynômes ; vide pour la forme x(…), un piège « aucune », les
 * développements hors identité et les natures nouvelles.
 */
export function formesVoisines(item) {
  if (item.sens !== 'developper' && item.sens !== 'factoriser') return [];
  if (item.sens === 'developper') return identitesDeveloppees(item);
  const c = item.attendu.coefficients;
  if (item.forme === 'aucune') return []; // un piège n'a pas de voisine : sa table dit les factorisations tentantes
  const voisines = voisinesParForme(item, c);
  // Au niveau 5, « aucune identité » est une voisine de toute identité.
  if (item.formes?.includes('aucune')) voisines.push({ forme: 'aucune', coefficients: {} });
  return voisines;
}

/**
 * Toutes les réponses fausses candidates d'un item, table d'abord.
 * Reçoit : un item. Renvoie : un tableau de réponses au format du juge.
 */
export function candidatsFaux(item) {
  const table = gabaritParId(item.gabarit).erreursConnues(item).map((e) => e.reponse);
  return [...table, ...formesVoisines(item)];
}
