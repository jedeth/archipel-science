// client/donnees/chute_libre.js — le modèle « chute libre » : rien que des données.
//
// Un MODÈLE PHYSIQUE est une situation qu'on sait mettre en équations : ici, un
// objet lâché sans vitesse, qui tombe sans frottement. Ce fichier contient tout
// ce que l'élève lit à son sujet :
//   · la FICHE, qu'on relit en trente secondes quand on a oublié une loi ;
//   · les SITUATIONS concrètes tirées au sort (un pont, un puits…) ;
//   · les EXERCICES, chacun une suite d'ÉTAPES de lecture ou de geste.
//
// Comme gestes.js, c'est un module ES qui n'exporte qu'un objet littéral : un
// professeur le modifie comme un JSON. Il n'est lu que par client/js/physique.js
// (les exercices) et client/js/fiche.js (la fiche). Ce qui n'est PAS ici, parce
// que c'est du calcul : les formules qui donnent t, v ou z à partir de la
// donnée tirée (physique.js, VALEURS_DERIVEES), et les erreurs de calcul des
// étapes de geste, qui sont celles des gabarits (gabarits-physique.js).
//
// Dans les textes, {h}, {t}, {v} sont remplacés par la valeur tirée, écrite à
// la française (« 37 », « 2,3 »). Les ancres (`ancre`) sont les endroits de la
// fiche où un échec de lecture l'ouvre : la loi en question, ou le tableau des
// grandeurs et unités.

export const CHUTE_LIBRE = {
  id: 'chute_libre',
  nom: 'Chute libre',
  description: 'Un objet qui tombe : la durée de la chute, la hauteur, la vitesse à l’arrivée, en m/s et en km/h.',
  niveau_physique: 'Terminale (abordable dès la 2nde)',
  // La classe à partir de laquelle le modèle a du sens (client/js/classes.js) :
  // l'onglet Physique ne le montre pas à un élève plus jeune (Saul, en 4e).
  classe_min: '2nde',
  // Les gestes que le modèle réclame, dans l'ordre où la fiche les liste.
  gestes: ['G_PROD_QUOT', 'G_CARRE', 'G_ISOLER_CARRE', 'G_AFFINE', 'G_UNITES'],

  // ── La fiche ────────────────────────────────────────────────────────────────
  fiche: {
    hypotheses: [
      'L’objet est lâché sans vitesse au départ.',
      'On néglige les frottements de l’air.',
      'g est constant : 9,8 m/s² sur Terre.',
      'L’axe z est vertical, orienté vers le bas, avec z = 0 au point de départ.',
    ],
    lois: [
      { id: 'loi_v', ancre: 'loi-v', ecriture: 'v = g·t', lecture: 'La vitesse grandit avec le temps, proportionnellement : chaque seconde ajoute 9,8 m/s.' },
      { id: 'loi_z', ancre: 'loi-z', ecriture: 'z = ½·g·t²', lecture: 'La hauteur de chute grandit comme le carré du temps.' },
      {
        id: 'loi_v2', ancre: 'loi-v2', ecriture: 'v² = 2·g·z', lecture: 'Elle relie la vitesse et la hauteur, sans passer par le temps.',
        // La « lucarne » : une loi nouvelle, obtenue par deux gestes connus (isoler, remplacer).
        origine: 'D’où vient-elle ? On isole t dans la première, on le remplace dans la deuxième.',
        calcul: [
          'v = g·t donne t = v/g.',
          'On remplace t dans z = ½·g·t² : z = ½·g·(v/g)² = ½·v²/g.',
          'On multiplie les deux côtés par 2·g : v² = 2·g·z.',
        ],
      },
    ],
    // Le tableau des grandeurs : ce qu'on ouvre quand une unité est mal choisie.
    grandeurs: [
      { lettre: 't', nom: 'la durée de la chute', unite: 's' },
      { lettre: 'z', nom: 'la hauteur de chute', unite: 'm' },
      { lettre: 'v', nom: 'la vitesse (× 3,6 pour des km/h)', unite: 'm/s' },
      { lettre: 'g', nom: 'l’intensité de la pesanteur', unite: 'm/s²' },
    ],
    ordres_de_grandeur: [
      'En 1 s, on tombe d’environ 5 m.',
      'En 2 s, d’environ 20 m.',
      'En 3 s, d’environ 45 m.',
      'Du haut d’une tour de 300 m : environ 7,8 s de chute, et 77 m/s à l’arrivée, soit 280 km/h.',
    ],
    conseil: 'Si ton résultat est très loin de ces nombres, relis ton calcul.',
    // La « lucarne de Galilée » : une idée visible dès la 2nde, qui ouvre sur plus loin.
    galilee: [
      'La masse n’intervient pas : sans air, un marteau et une plume tombent ensemble. Un astronaute d’Apollo 15 l’a montré sur la Lune, en 1971.',
      'En 1, 2, 3 secondes, les distances parcourues sont comme 1, 4, 9 : c’est la fonction carré, celle du cours de maths, qui décrit une chute.',
    ],
  },

  // ── Les situations ──────────────────────────────────────────────────────────
  // Chacune a une plage de hauteurs réaliste (en mètres) et deux phrases : l'une
  // donne la hauteur (E1, E2), l'autre la durée (E3, E4). Les durées se tirent
  // dans la plage que donnent ces hauteurs : un balcon ne fait pas tomber 6 s.
  situations: [
    { id: 'pont', hauteur_min: 8, hauteur_max: 60, hauteur: 'Un caillou est lâché du haut d’un pont, {h} m au-dessus de l’eau.', duree: 'Un caillou lâché du haut d’un pont met {t} s à toucher l’eau.' },
    { id: 'balcon', hauteur_min: 3, hauteur_max: 30, hauteur: 'Une balle est lâchée d’un balcon, à {h} m du sol.', duree: 'Une balle lâchée d’un balcon met {t} s à toucher le sol.' },
    { id: 'puits', hauteur_min: 5, hauteur_max: 80, hauteur: 'Une pierre est lâchée dans un puits : elle tombe de {h} m avant de toucher l’eau.', duree: 'Une pierre lâchée dans un puits met {t} s à toucher l’eau.' },
    { id: 'falaise', hauteur_min: 20, hauteur_max: 120, hauteur: 'Un galet est lâché du haut d’une falaise de {h} m.', duree: 'Un galet lâché du haut d’une falaise met {t} s à toucher la plage.' },
    { id: 'tour', hauteur_min: 30, hauteur_max: 120, hauteur: 'Une bille est lâchée du haut d’une tour, à {h} m du sol.', duree: 'Une bille lâchée du haut d’une tour met {t} s à toucher le sol.' },
    { id: 'grue', hauteur_min: 10, hauteur_max: 60, hauteur: 'Un boulon tombe du bras d’une grue, à {h} m du sol.', duree: 'Un boulon tombé du bras d’une grue met {t} s à toucher le sol.' },
  ],

  // ── Les erreurs de lecture ──────────────────────────────────────────────────
  // Une erreur de lecture est une erreur de MODÈLE (quelle loi, quelle grandeur,
  // quelle unité), pas de calcul : elle n'entre dans la fenêtre d'aucun geste.
  // Libellés pour la page parent ; les messages à l'élève sont dans les options.
  erreurs_lecture: {
    LOI_LINEAIRE: 'loi linéaire au lieu du carré',
    LOI_DEMI_OUBLIE: 'loi sans le ½',
    LOI_MAUVAISE_GRANDEUR: 'loi d’une autre grandeur',
    LOI_CARRE_SUR_V: 'v au lieu de v²',
    LOI_FACTEUR_OUBLIE: 'loi sans le facteur 2',
    LOI_QUOTIENT: 'quotient au lieu de produit',
    LOI_CARRE_EN_TROP: 'carré en trop',
    GRANDEUR_DONNEE: 'isoler la grandeur donnée',
    GRANDEUR_CONSTANTE: 'isoler la constante g',
    UNITE_FAUSSE: 'mauvaise unité',
  },

  // ── Les exercices ───────────────────────────────────────────────────────────
  // Chacun : titre, la grandeur donnée (`donnee` : 'h' ou 't'), la question, les
  // étapes, la phrase de vérification (un ordre de grandeur).
  // Une étape de LECTURE : { type: 'lecture', code, question, ancre, options,
  //   explication } ; chaque option { id, html, code, message }, la bonne avec
  //   code null. `explication` est donnée au second échec, avec la réponse.
  // Une étape de GESTE : { type: 'geste', role, geste, gabarit, question } ;
  //   `role` dit ce que l'item demande ('isoler', 'calculer', 'convertir'),
  //   `gabarit` le gabarit dont l'étape reprend les formes, les erreurs et la
  //   correction (son identifiant reste dans l'historique).
  exercices: {
    E1_TEMPS_DE_CHUTE: {
      titre: 'Temps de chute',
      donnee: 'h',
      question: 'Combien de temps dure la chute ?',
      etapes: [
        {
          type: 'lecture', code: 'LOI', ancre: 'loi-z',
          question: 'Quelle loi relie la hauteur de chute et sa durée ?',
          options: [
            { id: 'z_demi', html: 'z = ½·g·t²', code: null },
            { id: 'z_lineaire', html: 'z = g·t', code: 'LOI_LINEAIRE', message: 'z = g·t ferait tomber l’objet à vitesse constante : la hauteur grandit avec t², pas avec t.' },
            { id: 'z_sans_demi', html: 'z = g·t²', code: 'LOI_DEMI_OUBLIE', message: 'Presque : il manque le ½.' },
            { id: 'v_demi', html: 'v = ½·g·t²', code: 'LOI_MAUVAISE_GRANDEUR', message: 'Cette écriture donne v, une vitesse ; on parle ici d’une hauteur, z.' },
          ],
          explication: 'La loi qui relie la hauteur z et la durée t est z = ½·g·t².',
        },
        {
          type: 'lecture', code: 'GRANDEUR', ancre: 'unites',
          question: 'Quelle grandeur dois-tu isoler ?',
          options: [
            { id: 't', html: 't', code: null },
            { id: 'z', html: 'z', code: 'GRANDEUR_DONNEE', message: 'z, c’est la hauteur : l’énoncé la donne. On cherche la durée.' },
            { id: 'g', html: 'g', code: 'GRANDEUR_CONSTANTE', message: 'g est une constante, 9,8 m/s² : on la connaît déjà.' },
          ],
          explication: 'On cherche la durée de la chute : c’est t qu’on isole.',
        },
        { type: 'geste', role: 'isoler', geste: 'G_ISOLER_CARRE', gabarit: 'GH_ISOLER_T', question: 'Isole t dans z = ½·g·t².' },
        { type: 'geste', role: 'calculer', geste: 'G_ISOLER_CARRE', gabarit: 'GH_ISOLER_T', question: 'Calcule t pour z = {h} m et g = 9,8 m/s².' },
        {
          type: 'lecture', code: 'UNITE', ancre: 'unites',
          question: 'Dans quelle unité est ce résultat ?',
          options: [
            { id: 's', html: 's', code: null },
            { id: 'm', html: 'm', code: 'UNITE_FAUSSE', message: 'Le mètre mesure une longueur ; t est une durée.' },
            { id: 'm/s', html: 'm/s', code: 'UNITE_FAUSSE', message: 'm/s mesure une vitesse ; t est une durée.' },
            { id: 'm/s²', html: 'm/s²', code: 'UNITE_FAUSSE', message: 'm/s² est l’unité de g ; t est une durée.' },
          ],
          explication: 't est une durée : elle se mesure en secondes, s.',
        },
      ],
      verification: 'Ordre de grandeur : en 1 s on tombe d’environ 5 m, en 2 s d’environ 20 m, en 3 s d’environ 45 m.',
    },

    E2_VITESSE_IMPACT: {
      titre: 'Vitesse à l’arrivée',
      donnee: 'h',
      question: 'Quelle est sa vitesse en arrivant en bas ?',
      etapes: [
        {
          type: 'lecture', code: 'LOI', ancre: 'loi-v2',
          question: 'Quelle loi relie directement la vitesse et la hauteur de chute ?',
          // Écartées exprès : v = g·t et z = ½·g·t², justes et utilisables (en
          // deux temps) ; les compter fausses serait mentir. Le second chemin
          // viendra plus tard (brief §6.3).
          options: [
            { id: 'v2', html: 'v² = 2·g·z', code: null },
            { id: 'v_sans_carre', html: 'v = 2·g·z', code: 'LOI_CARRE_SUR_V', message: 'C’est v² qui vaut 2·g·z, pas v.' },
            { id: 'v2_sans_2', html: 'v² = g·z', code: 'LOI_FACTEUR_OUBLIE', message: 'Il manque le facteur 2.' },
            { id: 'v2_t', html: 'v² = 2·g·t', code: 'LOI_MAUVAISE_GRANDEUR', message: 'Cette écriture parle de t, la durée, qu’on ne connaît pas ici ; et elle est fausse.' },
          ],
          explication: 'La loi qui relie la vitesse v et la hauteur z, sans passer par le temps, est v² = 2·g·z.',
        },
        {
          type: 'lecture', code: 'GRANDEUR', ancre: 'unites',
          question: 'Quelle grandeur dois-tu isoler ?',
          options: [
            { id: 'v', html: 'v', code: null },
            { id: 'z', html: 'z', code: 'GRANDEUR_DONNEE', message: 'z, c’est la hauteur : l’énoncé la donne. On cherche la vitesse.' },
            { id: 'g', html: 'g', code: 'GRANDEUR_CONSTANTE', message: 'g est une constante, 9,8 m/s² : on la connaît déjà.' },
          ],
          explication: 'On cherche la vitesse : c’est v qu’on isole.',
        },
        { type: 'geste', role: 'isoler', geste: 'G_ISOLER_CARRE', gabarit: 'GH_ISOLER_V', question: 'Isole v dans v² = 2·g·z.' },
        { type: 'geste', role: 'calculer', geste: 'G_ISOLER_CARRE', gabarit: 'GH_ISOLER_V', question: 'Calcule v pour z = {h} m et g = 9,8 m/s².' },
        {
          type: 'lecture', code: 'UNITE', ancre: 'unites',
          question: 'Dans quelle unité est ce résultat ?',
          options: [
            { id: 'm/s', html: 'm/s', code: null },
            { id: 'm', html: 'm', code: 'UNITE_FAUSSE', message: 'Le mètre mesure une longueur ; v est une vitesse.' },
            { id: 's', html: 's', code: 'UNITE_FAUSSE', message: 'La seconde mesure une durée ; v est une vitesse.' },
            { id: 'm/s²', html: 'm/s²', code: 'UNITE_FAUSSE', message: 'm/s² est l’unité de g ; v est une vitesse.' },
          ],
          explication: 'v est une vitesse : avec des mètres et des secondes, elle sort en m/s.',
        },
      ],
      verification: 'Ordre de grandeur : après 20 m de chute, on va à environ 20 m/s ; après 45 m, à environ 30 m/s.',
    },

    E3_HAUTEUR: {
      titre: 'Hauteur de chute',
      donnee: 't',
      question: 'Quelle est la hauteur de la chute ?',
      etapes: [
        {
          type: 'lecture', code: 'LOI', ancre: 'loi-z',
          question: 'Quelle loi donne la hauteur de chute à partir de sa durée ?',
          options: [
            { id: 'z_demi', html: 'z = ½·g·t²', code: null },
            { id: 'z_lineaire', html: 'z = g·t', code: 'LOI_LINEAIRE', message: 'z = g·t ferait tomber l’objet à vitesse constante : la hauteur grandit avec t², pas avec t.' },
            { id: 'z_sans_demi', html: 'z = g·t²', code: 'LOI_DEMI_OUBLIE', message: 'Presque : il manque le ½.' },
            { id: 'v_demi', html: 'v = ½·g·t²', code: 'LOI_MAUVAISE_GRANDEUR', message: 'Cette écriture donne v, une vitesse ; on cherche une hauteur, z.' },
          ],
          explication: 'La loi qui donne la hauteur z à partir de la durée t est z = ½·g·t².',
        },
        // Pas d'étape « quelle grandeur isoler ? » : z est déjà seul dans la loi.
        { type: 'geste', role: 'calculer', geste: 'G_CARRE', gabarit: 'GH_CHUTE_Z', question: 'Calcule z pour t = {t} s et g = 9,8 m/s².' },
        {
          type: 'lecture', code: 'UNITE', ancre: 'unites',
          question: 'Dans quelle unité est ce résultat ?',
          options: [
            { id: 'm', html: 'm', code: null },
            { id: 's', html: 's', code: 'UNITE_FAUSSE', message: 'La seconde mesure une durée ; z est une hauteur.' },
            { id: 'm/s', html: 'm/s', code: 'UNITE_FAUSSE', message: 'm/s mesure une vitesse ; z est une hauteur.' },
            { id: 'm²', html: 'm²', code: 'UNITE_FAUSSE', message: 'm² mesure une surface : les s² de t² s’en vont avec ceux de g.' },
          ],
          explication: 'z est une hauteur : elle se mesure en mètres, m.',
        },
      ],
      verification: 'Ordre de grandeur : en 1 s on tombe d’environ 5 m, en 2 s d’environ 20 m, en 3 s d’environ 45 m.',
    },

    E4_VITESSE_APRES_T: {
      titre: 'Vitesse après une durée',
      donnee: 't',
      // Pas « en m/s » ici : l'étape « quelle unité ? » le demande plus loin (relecture du 09/11).
      question: 'Quelle est sa vitesse en arrivant ? On la voudra aussi en km/h.',
      etapes: [
        {
          type: 'lecture', code: 'LOI', ancre: 'loi-v',
          question: 'Quelle loi donne la vitesse à partir de la durée de chute ?',
          options: [
            { id: 'v_gt', html: 'v = g·t', code: null },
            { id: 'v_quotient', html: 'v = g/t', code: 'LOI_QUOTIENT', message: 'Plus on tombe longtemps, plus on va vite : v grandit avec t, c’est un produit.' },
            { id: 'v_demi', html: 'v = ½·g·t²', code: 'LOI_MAUVAISE_GRANDEUR', message: '½·g·t², c’est la hauteur z, pas la vitesse.' },
            { id: 'v_carre', html: 'v = g·t²', code: 'LOI_CARRE_EN_TROP', message: 'La vitesse grandit comme t, pas comme t².' },
          ],
          explication: 'La loi qui donne la vitesse v à partir de la durée t est v = g·t.',
        },
        { type: 'geste', role: 'calculer', geste: 'G_PROD_QUOT', gabarit: 'GH_VITESSE_T', question: 'Calcule v pour t = {t} s et g = 9,8 m/s².' },
        {
          type: 'lecture', code: 'UNITE', ancre: 'unites',
          question: 'Dans quelle unité est ce résultat ?',
          options: [
            { id: 'm/s', html: 'm/s', code: null },
            { id: 'm', html: 'm', code: 'UNITE_FAUSSE', message: 'Le mètre mesure une longueur ; v est une vitesse.' },
            { id: 's', html: 's', code: 'UNITE_FAUSSE', message: 'La seconde mesure une durée ; v est une vitesse.' },
            { id: 'km/h', html: 'km/h', code: 'UNITE_FAUSSE', message: 'km/h est bien une vitesse, mais avec g en m/s² et t en s, le calcul donne des m/s.' },
          ],
          explication: 'Avec g en m/s² et t en s, v = g·t sort en m/s.',
        },
        // La conversion porte sur la vitesse juste arrondie à deux chiffres, celle
        // que l'élève vient de lire, pas sur sa propre réponse (qui a pu être fausse).
        { type: 'geste', role: 'convertir', geste: 'G_UNITES', gabarit: 'GH_IMPACT_KMH', question: 'Convertis v = {v} m/s en km/h.' },
      ],
      verification: 'Ordre de grandeur : chaque seconde de chute ajoute environ 10 m/s, soit environ 35 km/h.',
    },
  },
};
