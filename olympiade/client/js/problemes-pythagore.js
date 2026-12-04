// client/js/problemes-pythagore.js — ce que les problèmes de Pythagore ont de propre.
//
// Rôle : le moteur des problèmes (physique.js) est commun à tous les modèles ; ce
// module lui donne ce qui est propre à Pythagore (tranche 15) :
//   · TIRER un exercice : un triangle (lettres, sommet de l'angle droit) et des
//     longueurs qui tombent juste ;
//   · ses VALEURS : les noms des sommets et des côtés, les longueurs, les carrés,
//     tout ce que les textes de client/donnees/pythagore.js citent entre accolades
//     ({hyp}, {c1}, {a}…), et les coefficients à donner aux gabarits de géométrie
//     pour chaque étape de geste (`coefficients`, par la clé `ref` de l'étape) ;
//   · sa FIGURE codée (figures.js).
// Tout est pur : un exercice se reconstruit à l'identique depuis son tirage.
//
// À lire après gabarits-geometrie.js et figures.js ; physique.js s'en sert.

import { JEUX_DE_LETTRES, TRIPLETS, tirerTriangle, triangle, cotesDuTriplet, triangleReciproque } from './gabarits-geometrie.js';
import { triangleRectangle, figureLibre } from './figures.js';

/**
 * Les variantes du problème à deux triangles : ABC rectangle en B (côtés AB, BC,
 * hypoténuse AC), puis ACD rectangle en C (côtés AC, CD, hypoténuse AD). Chaque
 * triangle est un triplet de TRIPLETS : [indice pour ABC, indice pour ACD].
 * (3, 4, 5) puis (5, 12, 13) ; (9, 12, 15) puis (15, 20, 25) ; (12, 16, 20) puis (20, 21, 29).
 */
const DEUX_TRIANGLES = [[0, 2], [3, 7], [5, 8]];
/** L'indice du jeu de lettres A-C-D, pour le second triangle. */
const JEU_ACD = JEUX_DE_LETTRES.findIndex((j) => j.join('') === 'ACD');

/**
 * Tire un exercice de Pythagore.
 * Reçoit : l'identifiant (P1… P4) et le générateur. Renvoie : le tirage (des entiers).
 */
export function tirerPythagore(id, hasard) {
  if (id === 'P1_HYPOTENUSE' || id === 'P2_COTE') {
    return { ...tirerTriangle(hasard), triplet: hasard.entier(0, TRIPLETS.length - 1), sensTriplet: hasard.entier(0, 1) };
  }
  if (id === 'P3_RECIPROQUE') {
    return { jeu: hasard.entier(0, JEUX_DE_LETTRES.length - 2), rectangle: hasard.entier(0, 1), indice: hasard.entier(0, 20), ordre: hasard.entier(0, 2) };
  }
  if (id === 'P4_DEUX_TRIANGLES') return { variante: hasard.entier(0, DEUX_TRIANGLES.length - 1) };
  throw new Error(`Exercice de Pythagore inconnu : ${id}`);
}

/**
 * Les valeurs d'un exercice : ce que ses textes citent, et les coefficients de
 * ses étapes de geste. Reçoit : l'identifiant et le tirage. Renvoie : un objet.
 */
export function valeursPythagore(id, tirage) {
  if (id === 'P1_HYPOTENUSE' || id === 'P2_COTE') {
    const t = triangle(tirage);
    const [a, b] = cotesDuTriplet(tirage);
    const c = TRIPLETS[tirage.triplet][2];
    const coefTriangle = { jeu: tirage.jeu, droit: tirage.droit, swap: tirage.swap, miroir: tirage.miroir };
    const coefTriplet = { ...coefTriangle, triplet: tirage.triplet, sensTriplet: tirage.sensTriplet };
    return {
      nom: t.nom, droit: t.droit, x1: t.autres[0], x2: t.autres[1], hyp: t.hyp, c1: t.c1, c2: t.c2,
      a, b, c, a2: a * a, b2: b * b, c2v: c * c, s2: a * a + b * b, d2: c * c - b * b,
      // Les gabarits que les étapes reprennent (client/donnees/pythagore.js, `ref`).
      coefficients: { triangle: coefTriangle, triplet: coefTriplet },
    };
  }
  if (id === 'P3_RECIPROQUE') {
    const t = triangleReciproque(tirage);
    const [[n1, l1], [n2, l2]] = t.autres;
    const g = t.longueurs[2];
    return {
      nom: t.lettres.join(''), grand: t.grand, n1, n2, g, l1, l2, g2: g * g, s2: l1 * l1 + l2 * l2, oppose: t.oppose,
      liste: t.cotes.map(([n, l]) => `${n} = ${l} cm`).join(', '),
      coefficients: { grand: { n: g }, somme: { a: l1, b: l2 }, reciproque: { ...tirage } },
    };
  }
  if (id === 'P4_DEUX_TRIANGLES') {
    const [i1, i2] = DEUX_TRIANGLES[tirage.variante];
    const [ab, bc, ac] = TRIPLETS[i1];
    const [, cd, ad] = TRIPLETS[i2];
    return {
      ab, bc, ac, cd, ad, ac2: ac * ac, ad2: ad * ad,
      coefficients: {
        // ABC rectangle en B : jeu A-B-C, angle droit en B (indice 1) ; [AB] horizontal (côté a), [BC] vertical.
        abc: { jeu: 0, droit: 1, swap: 0, miroir: 0, triplet: i1, sensTriplet: 0 },
        // ACD rectangle en C : jeu A-C-D, angle droit en C ; [AC] (côté a), [CD].
        acd: { jeu: JEU_ACD, droit: 1, swap: 0, miroir: 0, triplet: i2, sensTriplet: 0 },
      },
    };
  }
  throw new Error(`Exercice de Pythagore inconnu : ${id}`);
}

/**
 * La figure codée d'un exercice (du HTML : un SVG), ou null s'il n'en a pas.
 * Reçoit : l'identifiant, le tirage, les valeurs.
 */
export function figurePythagore(id, tirage, v) {
  if (id === 'P1_HYPOTENUSE') {
    return triangleRectangle({ droit: v.droit, autres: [v.x1, v.x2], proportions: [v.a, v.b], miroir: Boolean(tirage.miroir), etiquettes: { [v.c1]: `${v.a} cm`, [v.c2]: `${v.b} cm`, [v.hyp]: '?' } });
  }
  if (id === 'P2_COTE') {
    return triangleRectangle({ droit: v.droit, autres: [v.x1, v.x2], proportions: [v.a, v.b], miroir: Boolean(tirage.miroir), etiquettes: { [v.c1]: '?', [v.c2]: `${v.b} cm`, [v.hyp]: `${v.c} cm` } });
  }
  if (id === 'P4_DEUX_TRIANGLES') {
    // B à l'origine, A au-dessus, C à droite ; D au bout de la perpendiculaire à
    // [AC] en C, du côté opposé à B (le triangle ACD « déborde » vers la droite).
    const A = [0, v.ab];
    const C = [v.bc, 0];
    const n = Math.hypot(v.ab, v.bc);
    const D = [C[0] + (v.ab / n) * v.cd, C[1] + (v.bc / n) * v.cd];
    return figureLibre({
      points: { A, B: [0, 0], C, D },
      segments: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['C', 'D'], ['A', 'D']],
      anglesDroits: [['B', 'A', 'C'], ['C', 'A', 'D']],
      etiquettes: { AB: `${v.ab} cm`, BC: `${v.bc} cm`, CD: `${v.cd} cm`, AD: '?' },
    });
  }
  return null; // la réciproque : trois longueurs, pas de figure (le dessin ferait voir la réponse)
}
