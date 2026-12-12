// client/donnees/pythagore.js — le modèle « Pythagore » : rien que des données (tranche 15).
//
// Les problèmes rédigés de Pythagore, pour Saul en 4e, au même moule que la chute
// libre (chute_libre.js) : une fiche qu'on relit, des codes d'erreur de lecture, et
// des exercices en ÉTAPES de lecture (lire la figure, repérer l'hypoténuse,
// conclure) et de geste (écrire l'égalité, remplacer, calculer). Décision du 16/11 :
// la rédaction complète, comme sur une copie.
//
// Dans les textes, {clé} est remplacé par une valeur de l'exercice tiré, fournie par
// client/js/problemes-pythagore.js : {nom} (le triangle, « EFG »), {droit} (le sommet
// de l'angle droit), {x1}, {x2} (les deux autres sommets), {hyp} (l'hypoténuse, « EG »),
// {c1}, {c2} (les côtés de l'angle droit), {a}, {b}, {c} (leurs longueurs), {s2}, {d2}
// (les carrés), et pour le problème à deux triangles {ab}, {bc}, {ac}, {cd}, {ad}.
// Une étape de geste cite un gabarit de géométrie et, par `ref`, les coefficients que
// problemes-pythagore.js prépare pour lui.

export const PYTHAGORE = {
  id: 'pythagore',
  nom: 'Pythagore',
  description: 'Calculer une longueur dans un triangle rectangle, et dire si un triangle est rectangle, en rédigeant comme sur une copie.',
  classe_min: '4e',
  gestes: ['G_CARRES', 'G_PYTHA_HYPOTENUSE', 'G_PYTHA_COTE', 'G_PYTHA_RECIPROQUE'],

  // ── La fiche : des sections génériques (titre, lignes), ouvertes à l'ancre utile ──
  fiche: {
    sections: [
      {
        ancre: 'theoreme', titre: 'Le théorème de Pythagore',
        lignes: [
          'Si un triangle est rectangle, alors le carré de l’hypoténuse est égal à la somme des carrés des deux autres côtés.',
          'L’hypoténuse est le côté en face de l’angle droit ; c’est le plus long.',
          'Dans ABC rectangle en A : BC² = AB² + AC².',
          'Pour un côté de l’angle droit, on retire : AB² = BC² − AC².',
        ],
      },
      {
        ancre: 'reciproque', titre: 'La réciproque',
        lignes: [
          'On repère le plus grand côté, on calcule son carré, puis la somme des carrés des deux autres.',
          'S’ils sont égaux, le triangle est rectangle, et l’angle droit est en face du plus grand côté.',
          'S’ils sont différents, le triangle n’est pas rectangle.',
        ],
      },
      {
        ancre: 'redaction', titre: 'Rédiger',
        lignes: [
          'Le triangle ABC est rectangle en A.',
          'D’après le théorème de Pythagore : BC² = AB² + AC².',
          'BC² = 3² + 4² = 9 + 16 = 25.',
          'BC = √25 = 5 cm.',
        ],
      },
      {
        ancre: 'carres', titre: 'Les carrés parfaits',
        lignes: ['1² = 1 · 2² = 4 · 3² = 9 · 4² = 16 · 5² = 25 · 6² = 36', '7² = 49 · 8² = 64 · 9² = 81 · 10² = 100 · 11² = 121 · 12² = 144'],
      },
    ],
  },

  // ── Les erreurs de lecture (libellés pour la page parent) ──
  erreurs_lecture: {
    ANGLE_DROIT_MAL_LU: 'angle droit mal lu sur la figure',
    HYPOTENUSE_MAL_CHOISIE: 'hypoténuse mal choisie',
    CONCLUSION_SANS_RACINE: 'conclusion avec le carré',
    UNITE_OUBLIEE: 'unité oubliée',
    UNITE_FAUSSE: 'mauvaise unité',
    PLUS_GRAND_MAL_CHOISI: 'plus grand côté mal choisi',
    TRIANGLE_MAL_CHOISI: 'mauvais triangle',
    TRIANGLE_PAS_RECTANGLE: 'triangle qui n’est pas rectangle',
  },

  exercices: {
    P1_HYPOTENUSE: {
      titre: 'Calculer l’hypoténuse',
      enonce: 'Sur la figure codée, {c1} = {a} cm et {c2} = {b} cm.',
      question: 'Calcule la longueur {hyp}.',
      etapes: [
        {
          type: 'lecture', code: 'TRIANGLE', ancre: 'theoreme',
          question: 'D’après le codage, le triangle {nom} est rectangle en quel sommet ?',
          options: [
            { id: 'droit', html: 'en {droit}', code: null },
            { id: 'x1', html: 'en {x1}', code: 'ANGLE_DROIT_MAL_LU', message: 'Regarde bien la figure : un petit carré marque l’angle droit.' },
            { id: 'x2', html: 'en {x2}', code: 'ANGLE_DROIT_MAL_LU', message: 'Regarde bien la figure : un petit carré marque l’angle droit.' },
          ],
          explication: 'Le petit carré marque l’angle droit : le triangle {nom} est rectangle en {droit}.',
        },
        {
          type: 'lecture', code: 'HYPOTENUSE', ancre: 'theoreme',
          question: 'Quelle est son hypoténuse ?',
          options: [
            { id: 'hyp', html: '[{hyp}]', code: null },
            { id: 'c1', html: '[{c1}]', code: 'HYPOTENUSE_MAL_CHOISIE', message: 'L’hypoténuse est en face de l’angle droit : [{c1}] passe par {droit}.' },
            { id: 'c2', html: '[{c2}]', code: 'HYPOTENUSE_MAL_CHOISIE', message: 'L’hypoténuse est en face de l’angle droit : [{c2}] passe par {droit}.' },
          ],
          explication: 'L’hypoténuse est le côté en face de l’angle droit {droit} : [{hyp}].',
        },
        { type: 'geste', role: 'egalite', geste: 'G_PYTHA_HYPOTENUSE', gabarit: 'GN_PYTHA_EGALITE', ref: 'triangle', question: 'D’après le théorème de Pythagore, quelle égalité écrit-on ?' },
        { type: 'geste', role: 'remplacer', geste: 'G_PYTHA_HYPOTENUSE', gabarit: 'GN_PYTHA_CARRE_HYPO', ref: 'triplet', question: 'Remplace par les longueurs et calcule : {hyp}² = {a}² + {b}² = ?' },
        { type: 'geste', role: 'calculer', geste: 'G_PYTHA_HYPOTENUSE', gabarit: 'GN_PYTHA_HYPO', ref: 'triplet', question: 'Calcule {hyp}.' },
        {
          type: 'lecture', code: 'CONCLUSION', ancre: 'redaction',
          question: 'Quelle phrase conclut ?',
          options: [
            { id: 'juste', html: '{hyp} = {c} cm', code: null },
            { id: 'carre', html: '{hyp} = {s2} cm', code: 'CONCLUSION_SANS_RACINE', message: '{s2}, c’est {hyp}², pas {hyp}.' },
            { id: 'sans_unite', html: '{hyp} = {c}', code: 'UNITE_OUBLIEE', message: 'Une longueur se donne avec son unité : des centimètres.' },
            { id: 'aire', html: '{hyp} = {c} cm²', code: 'UNITE_FAUSSE', message: 'Des cm² mesurent une aire ; {hyp} est une longueur, en cm.' },
          ],
          explication: 'On conclut par la longueur, avec son unité : {hyp} = {c} cm.',
        },
      ],
      verification: 'Contrôle : l’hypoténuse est le plus long côté. {c} cm est plus long que {a} cm et que {b} cm.',
    },

    P2_COTE: {
      titre: 'Calculer un côté de l’angle droit',
      enonce: 'Sur la figure codée, {hyp} = {c} cm et {c2} = {b} cm.',
      question: 'Calcule la longueur {c1}.',
      etapes: [
        {
          type: 'lecture', code: 'TRIANGLE', ancre: 'theoreme',
          question: 'D’après le codage, le triangle {nom} est rectangle en quel sommet ?',
          options: [
            { id: 'droit', html: 'en {droit}', code: null },
            { id: 'x1', html: 'en {x1}', code: 'ANGLE_DROIT_MAL_LU', message: 'Regarde bien la figure : un petit carré marque l’angle droit.' },
            { id: 'x2', html: 'en {x2}', code: 'ANGLE_DROIT_MAL_LU', message: 'Regarde bien la figure : un petit carré marque l’angle droit.' },
          ],
          explication: 'Le petit carré marque l’angle droit : le triangle {nom} est rectangle en {droit}.',
        },
        {
          type: 'lecture', code: 'HYPOTENUSE', ancre: 'theoreme',
          question: 'Quelle est son hypoténuse ?',
          options: [
            { id: 'hyp', html: '[{hyp}]', code: null },
            { id: 'c1', html: '[{c1}]', code: 'HYPOTENUSE_MAL_CHOISIE', message: 'L’hypoténuse est en face de l’angle droit : [{c1}] passe par {droit}.' },
            { id: 'c2', html: '[{c2}]', code: 'HYPOTENUSE_MAL_CHOISIE', message: 'L’hypoténuse est en face de l’angle droit : [{c2}] passe par {droit}.' },
          ],
          explication: 'L’hypoténuse est le côté en face de l’angle droit {droit} : [{hyp}]. On cherche donc un côté de l’angle droit.',
        },
        { type: 'geste', role: 'egalite', geste: 'G_PYTHA_COTE', gabarit: 'GN_PYTHA_COTE_EGALITE', ref: 'triangle', question: 'Quelle égalité donne {c1}² ?' },
        { type: 'geste', role: 'remplacer', geste: 'G_PYTHA_COTE', gabarit: 'GN_PYTHA_CARRE_COTE', ref: 'triplet', question: 'Remplace par les longueurs et calcule : {c1}² = {c}² − {b}² = ?' },
        { type: 'geste', role: 'calculer', geste: 'G_PYTHA_COTE', gabarit: 'GN_PYTHA_COTE', ref: 'triplet', question: 'Calcule {c1}.' },
        {
          type: 'lecture', code: 'CONCLUSION', ancre: 'redaction',
          question: 'Quelle phrase conclut ?',
          options: [
            { id: 'juste', html: '{c1} = {a} cm', code: null },
            { id: 'carre', html: '{c1} = {d2} cm', code: 'CONCLUSION_SANS_RACINE', message: '{d2}, c’est {c1}², pas {c1}.' },
            { id: 'sans_unite', html: '{c1} = {a}', code: 'UNITE_OUBLIEE', message: 'Une longueur se donne avec son unité : des centimètres.' },
            { id: 'aire', html: '{c1} = {a} cm²', code: 'UNITE_FAUSSE', message: 'Des cm² mesurent une aire ; {c1} est une longueur, en cm.' },
          ],
          explication: 'On conclut par la longueur, avec son unité : {c1} = {a} cm.',
        },
      ],
      verification: 'Contrôle : un côté de l’angle droit est plus court que l’hypoténuse. {a} cm est bien plus court que {c} cm.',
    },

    P3_RECIPROQUE: {
      titre: 'Le triangle est-il rectangle ?',
      enonce: 'Dans le triangle {nom} : {liste}.',
      question: 'Ce triangle est-il rectangle ?',
      etapes: [
        {
          type: 'lecture', code: 'PLUS_GRAND', ancre: 'reciproque',
          question: 'Quel est son plus grand côté ?',
          options: [
            { id: 'grand', html: '[{grand}]', code: null },
            { id: 'n1', html: '[{n1}]', code: 'PLUS_GRAND_MAL_CHOISI', message: '[{n1}] mesure {l1}\u00a0cm : un autre côté est plus long. Compare les trois longueurs.' },
            { id: 'n2', html: '[{n2}]', code: 'PLUS_GRAND_MAL_CHOISI', message: '[{n2}] mesure {l2}\u00a0cm : un autre côté est plus long. Compare les trois longueurs.' },
          ],
          explication: 'Le plus grand côté est [{grand}], qui mesure {g} cm.',
        },
        { type: 'geste', role: 'carre', geste: 'G_CARRES', gabarit: 'GN_CARRE_DE', ref: 'grand', question: 'Calcule {grand}² = {g}².' },
        { type: 'geste', role: 'somme', geste: 'G_CARRES', gabarit: 'GN_SOMME_CARRES', ref: 'somme', question: 'Calcule {n1}² + {n2}² = {l1}² + {l2}².' },
        { type: 'geste', role: 'conclure', geste: 'G_PYTHA_RECIPROQUE', gabarit: 'GN_PYTHA_RECIPROQUE', ref: 'reciproque', question: 'Compare et conclus : le triangle {nom} est-il rectangle ?' },
      ],
      verification: 'Contrôle : si le triangle est rectangle, l’angle droit est toujours en face du plus grand côté.',
    },

    P4_DEUX_TRIANGLES: {
      titre: 'Deux triangles',
      enonce: 'Sur la figure, ABC est rectangle en B et ACD est rectangle en C. AB = {ab} cm, BC = {bc} cm et CD = {cd} cm.',
      question: 'Calcule la longueur AD.',
      etapes: [
        {
          type: 'lecture', code: 'TRIANGLE', ancre: 'theoreme',
          question: 'Dans quel triangle peut-on calculer une longueur tout de suite ?',
          options: [
            { id: 'abc', html: 'ABC', code: null },
            { id: 'acd', html: 'ACD', code: 'TRIANGLE_MAL_CHOISI', message: 'Dans ACD, on ne connaît qu’un côté, CD : il faut d’abord AC.' },
            { id: 'abd', html: 'ABD', code: 'TRIANGLE_PAS_RECTANGLE', message: 'ABD n’a pas d’angle droit codé : le théorème de Pythagore ne s’y applique pas.' },
          ],
          explication: 'Dans ABC, rectangle en B, on connaît AB et BC : on peut y calculer AC.',
        },
        { type: 'geste', role: 'calculer', geste: 'G_PYTHA_HYPOTENUSE', gabarit: 'GN_PYTHA_HYPO', ref: 'abc', cle: 'CALCULER_AC', question: 'Dans ABC rectangle en B : AC² = AB² + BC². Calcule AC.' },
        {
          type: 'lecture', code: 'TRIANGLE_2', ancre: 'theoreme',
          question: 'Pour calculer AD, dans quel triangle se placer ?',
          options: [
            { id: 'acd', html: 'ACD, rectangle en C', code: null },
            { id: 'abd', html: 'ABD', code: 'TRIANGLE_PAS_RECTANGLE', message: 'ABD n’a pas d’angle droit codé.' },
            { id: 'abc', html: 'ABC, rectangle en B', code: 'TRIANGLE_MAL_CHOISI', message: '[AD] n’est pas un côté du triangle ABC.' },
          ],
          explication: 'AD est l’hypoténuse du triangle ACD, rectangle en C, dont on connaît maintenant AC et CD.',
        },
        { type: 'geste', role: 'calculer', geste: 'G_PYTHA_HYPOTENUSE', gabarit: 'GN_PYTHA_HYPO', ref: 'acd', cle: 'CALCULER_AD', question: 'Dans ACD rectangle en C : AD² = AC² + CD², avec AC = {ac}\u00a0cm. Calcule AD.' },
        {
          type: 'lecture', code: 'CONCLUSION', ancre: 'redaction',
          question: 'Quelle phrase conclut ?',
          options: [
            { id: 'juste', html: 'AD = {ad} cm', code: null },
            { id: 'carre', html: 'AD = {ad2} cm', code: 'CONCLUSION_SANS_RACINE', message: '{ad2}, c’est AD², pas AD.' },
            { id: 'sans_unite', html: 'AD = {ad}', code: 'UNITE_OUBLIEE', message: 'Une longueur se donne avec son unité : des centimètres.' },
          ],
          explication: 'On conclut par la longueur, avec son unité : AD = {ad} cm.',
        },
      ],
      verification: 'Contrôle : AD est l’hypoténuse de ACD, donc plus longue que AC ({ac} cm) et que CD ({cd} cm).',
    },
  },
};
