// client/donnees/gestes.js — le registre des gestes : rien que des données.
//
// Un GESTE est une manipulation définie par la tâche qu'elle accomplit
// (« isole t », « développe k(ax + b) »), pas par la notion. C'est l'unité de
// base de toute l'application : l'engin, la créature, la page parent comptent
// des gestes. Les onze compétences de l'exerciseur d'algèbre sont des gestes
// comme les autres : elles entrent ici AVEC LEUR CODE D'ORIGINE, pour que la
// progression existante reste valide sans migration de clés.
//
// Ce fichier est un module ES qui n'exporte qu'un objet littéral : un
// professeur le modifie comme il modifierait un JSON, et le serveur comme les
// tests l'importent en Node, où `fetch` d'un fichier local n'existe pas.
// Il n'est lu que par client/js/graphe.js : les autres modules passent par lui.
//
// Chaque entrée :
//   nom                : le libellé pour l'élève (algèbre : = LIBELLES_COMPETENCES, vérifié par test)
//   tache              : ce que le geste fait, en une ligne
//   famille            : 'algebre' | 'physique' — porteur : pour 'algebre', graphe.js
//                        vérifie que nom et erreurs coïncident avec gabarits.js ; une
//                        autre valeur est signalée par verifierRegistre
//   annee_maths        : où il se rencontre dans les programmes
//   prerequis          : les codes à maîtriser avant (directs ; graphe.js calcule la fermeture)
//   modeles            : les modèles physiques qui le réclament (vide : aucun)
//   gabarits_nus       : les identifiants des gabarits « lettres » (x, k, a…) — ÉCRITS
//                        ici et non dérivés des gabarits, pour qu'un professeur les lise ;
//                        un test vérifie qu'ils coïncident
//   gabarits_habilles  : les identifiants des gabarits « grandeurs » (z, g, t…)
//   erreurs            : { CODE: libellé } — algèbre : les libellés du parent
//                        (les messages se calculent par item dans gabarits.js) ;
//                        physique : le message pour l'élève, repris par les gabarits de l'étape 2.
//
// L'ordre des entrées est l'ordre d'affichage : l'algèbre dans l'ordre des
// niveaux, puis la physique dans l'ordre du brief. Les gestes de physique
// n'ont pas encore de gabarit (étape 2) : leurs listes sont vides.

export const GESTES = {
  // ── Algèbre : niveau 1 ─────────────────────────────────────────────────────
  DIST: {
    nom: 'la distributivité',
    tache: 'Développer k(ax + b)',
    famille: 'algebre',
    annee_maths: '4e',
    prerequis: [],
    modeles: [],
    gabarits_nus: ['N1_DIST_DEV', 'N1_SIGNE_DEV'],
    gabarits_habilles: [],
    erreurs: { SIGNE_MANGE: 'signe devant la parenthèse oublié', DIST_PARTIELLE: 'distributivité incomplète' },
  },
  SIGNE: {
    nom: 'le signe devant la parenthèse',
    tache: 'Distribuer un signe moins, ou un facteur négatif, à toute la parenthèse',
    famille: 'algebre',
    annee_maths: '4e',
    prerequis: [],
    modeles: [],
    gabarits_nus: ['N1_DIST_DEV', 'N1_SIGNE_DEV', 'N2_DOUBLE_DEV'],
    gabarits_habilles: [],
    erreurs: { SIGNE_MANGE: 'signe devant la parenthèse oublié', CROISE_SIGNE: 'signe d’un terme croisé' },
  },
  // ── Niveau 2 ───────────────────────────────────────────────────────────────
  DOUBLE: {
    nom: 'la double distributivité',
    tache: 'Développer (ax + b)(cx + d)',
    famille: 'algebre',
    annee_maths: '3e',
    prerequis: ['DIST'],
    modeles: [],
    gabarits_nus: ['N2_DOUBLE_DEV'],
    gabarits_habilles: [],
    erreurs: { DOUBLE_PARTIELLE: 'double distributivité incomplète', CROISE_SIGNE: 'signe d’un terme croisé', CROISE_SOMME: 'termes croisés non additionnés' },
  },
  // ── Niveau 3 ───────────────────────────────────────────────────────────────
  FACT_COMMUN: {
    nom: 'le facteur commun',
    tache: 'Factoriser kax + kb, ax² + bx, kax² + kbx',
    famille: 'algebre',
    annee_maths: '3e',
    prerequis: ['DIST'],
    modeles: [],
    gabarits_nus: ['N3_FACT_K', 'N3_FACT_X', 'N3_FACT_KX'],
    gabarits_habilles: [],
    erreurs: { FACT_RESTE_FAUX: 'reste de la factorisation faux', FACT_INCOMPLETE: 'factorisation incomplète' },
  },
  // ── Niveau 4 ───────────────────────────────────────────────────────────────
  IR_CARRE_PLUS: {
    nom: '(a + b)²',
    tache: 'Développer et factoriser le carré d’une somme',
    famille: 'algebre',
    annee_maths: '3e-2nde',
    prerequis: ['DOUBLE'],
    modeles: [],
    gabarits_nus: ['N4_CARRE_PLUS_DEV', 'N4_CARRE_PLUS_FACT'],
    gabarits_habilles: [],
    erreurs: { DP_OUBLIE: 'double produit oublié', DP_MOITIE: 'double produit divisé par deux', CARRE_COEF: 'carré d’un coefficient', SIGNE_CARRE: 'signe du carré' },
  },
  IR_CARRE_MOINS: {
    nom: '(a − b)²',
    tache: 'Développer et factoriser le carré d’une différence',
    famille: 'algebre',
    annee_maths: '3e-2nde',
    prerequis: ['DOUBLE'],
    modeles: [],
    gabarits_nus: ['N4_CARRE_MOINS_DEV', 'N4_CARRE_MOINS_FACT'],
    gabarits_habilles: [],
    erreurs: { DP_OUBLIE: 'double produit oublié', DP_MOITIE: 'double produit divisé par deux', SIGNE_CARRE: 'signe du carré', CARRE_COEF: 'carré d’un coefficient' },
  },
  IR_DIFF: {
    nom: '(a + b)(a − b)',
    tache: 'Développer et factoriser une différence de deux carrés',
    famille: 'algebre',
    annee_maths: '3e-2nde',
    prerequis: ['DOUBLE'],
    modeles: [],
    gabarits_nus: ['N4_DIFF_DEV', 'N4_DIFF_FACT'],
    gabarits_habilles: [],
    erreurs: { DIFF_SIGNE: 'signe de la différence de carrés', CARRE_COEF: 'carré d’un coefficient' },
  },
  // ── Niveau 5 ───────────────────────────────────────────────────────────────
  RECO: {
    nom: 'reconnaître une identité',
    tache: 'Dire quelle identité remarquable s’applique, ou aucune, puis factoriser',
    famille: 'algebre',
    annee_maths: '2nde',
    prerequis: ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF'],
    modeles: [],
    gabarits_nus: ['N5_RECO_CARRE_PLUS', 'N5_RECO_CARRE_MOINS', 'N5_RECO_DIFF', 'N5_RECO_AUCUNE'],
    gabarits_habilles: [],
    erreurs: { RECO_FORME: 'mauvaise forme choisie', RECO_MANQUEE: 'identité non reconnue', RECO_FAUX_CARRE: 'faux carré pris pour une identité', RECO_SOMME_CARRES: 'somme de carrés prise pour une identité', SIGNE_CARRE: 'signe du carré', CARRE_COEF: 'carré d’un coefficient' },
  },
  // ── Niveau 6 ───────────────────────────────────────────────────────────────
  COMPOSE: {
    nom: 'factoriser une expression composée',
    tache: 'Factoriser A² − B² et C·P ± C·Q en un produit de deux facteurs',
    famille: 'algebre',
    annee_maths: '2nde',
    prerequis: ['FACT_COMMUN', 'IR_DIFF'],
    modeles: [],
    gabarits_nus: ['N6_COMPOSE_DIFF', 'N6_COMPOSE_COMMUN'],
    gabarits_habilles: [],
    erreurs: { COMPOSE_SIGNE: 'signe dans l’expression composée' },
  },
  PRODUIT_NUL: {
    nom: 'l’équation produit nul',
    tache: 'Résoudre (ax + b)(cx + d) = 0',
    famille: 'algebre',
    annee_maths: '2nde',
    prerequis: ['FACT_COMMUN'],
    // Réclamé par la physique : le retour au sol d'un lancer vertical,
    // t·(v₀ − ½·g·t) = 0 (brief chute libre, §6.5). Le pont entre les deux mondes.
    modeles: ['chute_libre'],
    gabarits_nus: ['N6_PRODUIT_NUL'],
    gabarits_habilles: [],
    erreurs: { PRODUIT_NUL_SIGNE: 'signe d’une solution', PRODUIT_NUL_COEF: 'division par le coefficient oubliée' },
  },
  // ── Bonus ──────────────────────────────────────────────────────────────────
  CANONIQUE: {
    nom: 'la forme canonique',
    tache: 'Écrire x² + bx + c sous la forme (x + p)² + q',
    famille: 'algebre',
    annee_maths: '1re',
    prerequis: ['IR_CARRE_PLUS', 'IR_CARRE_MOINS'],
    modeles: [],
    gabarits_nus: ['BONUS_CANONIQUE'],
    gabarits_habilles: [],
    erreurs: { CANO_MOITIE: 'moitié de b oubliée', CANO_CARRE: 'carré non retranché', CANO_SIGNE: 'signe dans la parenthèse canonique' },
  },

  // ── Physique : les gestes de la chute libre (brief, §5) ────────────────────
  // Sans gabarit à l'étape 1 : ils sont déclarés pour que le graphe, la
  // créature et la page parent les connaissent. Leurs gabarits nus et
  // habillés arrivent à l'étape 2, avec les messages ci-dessous.
  G_PROD_QUOT: {
    nom: 'isoler dans un produit ou un quotient',
    tache: 'Isoler une variable dans y = k·x, y = x/k, y = a/x',
    famille: 'physique',
    annee_maths: '5e-4e',
    prerequis: [],
    modeles: ['chute_libre'],
    gabarits_nus: ['GN_PROD_K', 'GN_QUOT_K', 'GN_QUOT_A'],
    gabarits_habilles: ['GH_PROD_T', 'GH_PROD_G', 'GH_QUOT_D', 'GH_ISOLER_G', 'GH_VITESSE_T'], // GH_VITESSE_T : v = g·t, tranche 10
    erreurs: {
      QUOTIENT_INVERSE: 'Tu as inversé le quotient : pour isoler t dans v = g·t, c’est t = v/g, pas g/v.',
      PRODUIT_AU_LIEU_QUOTIENT: 'Pour défaire une multiplication, on divise : t = v/g, pas v·g.',
      QUOTIENT_AU_LIEU_PRODUIT: 'Pour défaire une division, on multiplie : d = v·t, pas v/t.',
      // Isoler g dans z = ½·g·t² est un geste de produit-quotient (brief §5.3) ; le ½ à passer vient avec.
      DEMI_MAL_PASSE: 'Passer ½ de l’autre côté revient à multiplier par 2 : g = 2z/t², pas z/t².',
    },
  },
  G_CARRE: {
    nom: 'manier un carré avec coefficient',
    tache: 'Évaluer k·x² et ½·k·x², savoir que doubler x quadruple k·x²',
    famille: 'physique',
    annee_maths: '4e-2nde',
    prerequis: [],
    modeles: ['chute_libre'],
    gabarits_nus: ['GN_CARRE_EVAL', 'GN_DEMI_EVAL', 'GN_CARRE_FOIS'],
    gabarits_habilles: ['GH_CHUTE_Z', 'GH_EC'],
    erreurs: {
      DEMI_OUBLIE: 'Le ½ compte : z = ½·g·t², pas g·t².',
      CARRE_OUBLIE: 'C’est t au carré : ½·g·t², pas ½·g·t.',
      CARRE_SUR_PRODUIT: 'Seul t est au carré : ½·g·t², pas ½·(g·t)².',
      CARRE_DU_DEMI: 'Le ½ n’est pas au carré : ½·g·t², pas (½·g)²·t².',
    },
  },
  G_ISOLER_CARRE: {
    nom: 'isoler sous un carré',
    tache: 'Isoler une variable qui apparaît au carré, puis prendre la racine',
    famille: 'physique',
    annee_maths: '2nde',
    prerequis: ['G_PROD_QUOT', 'G_CARRE'],
    modeles: ['chute_libre'],
    gabarits_nus: ['GN_ISOLER_K', 'GN_ISOLER_DEMI', 'GN_ISOLER_Y2'],
    gabarits_habilles: ['GH_ISOLER_T', 'GH_ISOLER_V'],
    erreurs: {
      RACINE_OUBLIEE: 'Tu as isolé t², pas t : il reste à prendre la racine carrée.',
      FACTEUR_2_OUBLIE: 'Le ½ est passé de l’autre côté : il devient un facteur 2.',
      RACINE_PARTIELLE: 'La racine porte sur tout le quotient, pas seulement sur le numérateur.',
      QUOTIENT_INVERSE: 'Tu as inversé le quotient sous la racine.',
      DEMI_MAL_PASSE: 'Passer ½ de l’autre côté revient à multiplier par 2, pas à diviser.',
    },
  },
  G_AFFINE: {
    nom: 'lire et écrire une loi affine',
    tache: 'Donner la pente et l’ordonnée à l’origine d’un tableau ou d’un graphe, reconnaître une proportionnalité',
    famille: 'physique',
    annee_maths: '3e-2nde',
    prerequis: ['G_PROD_QUOT'],
    modeles: ['chute_libre'],
    gabarits_nus: ['GN_AFFINE_TABLEAU', 'GN_AFFINE_GRAPHE', 'GN_AFFINE_NATURE'],
    gabarits_habilles: ['GH_AFFINE_TABLEAU_V', 'GH_AFFINE_GRAPHE_V', 'GH_AFFINE_NATURE'],
    erreurs: {
      PENTE_INVERSE: 'La pente est Δy/Δx (l’accroissement de y divisé par celui de x), pas l’inverse.',
      PENTE_UN_POINT: 'y/x en un seul point ne donne la pente que si la droite passe par l’origine (b = 0).',
      ORDONNEE_FAUSSE: 'L’ordonnée à l’origine est la valeur de y quand x vaut 0.',
      AFFINE_A_TORT: 'Les accroissements de y ne sont pas constants : cette relation n’est pas affine.',
      AFFINE_MANQUEE: 'Les accroissements de y sont constants : c’est bien une relation affine.',
    },
  },
  G_UNITES: {
    nom: 'convertir et vérifier les unités',
    tache: 'Convertir km/h ↔ m/s, ms ↔ s, cm ↔ m, et vérifier qu’une formule donne la bonne unité',
    famille: 'physique',
    annee_maths: '5e-2nde',
    prerequis: [],
    modeles: ['chute_libre'],
    gabarits_nus: ['GN_KMH_MS', 'GN_MS_KMH', 'GN_MS_S', 'GN_CM_M', 'GN_KM_M'],
    gabarits_habilles: ['GH_IMPACT_KMH', 'GH_CHRONO_S', 'GH_HOMOGENEITE'],
    erreurs: {
      KMH_MS_INVERSE: 'Pour passer de m/s en km/h, on multiplie par 3,6 ; de km/h en m/s, on divise.',
      MS_S: 'Des millisecondes, pas des secondes : 1 s = 1 000 ms.',
      PUISSANCE_DIX: 'Une puissance de dix s’est perdue en route : revois le facteur de conversion.',
      HOMOGENEITE_FAUSSE: 'Cette formule ne donne pas l’unité attendue : vérifie les unités de chaque grandeur.',
    },
  },

  // ── Géométrie (tranche 12, pour Saul en 4e) : le théorème de Pythagore ─────
  G_CARRES: {
    nom: 'carrés et racines carrées',
    tache: 'Connaître les carrés parfaits de 1 à 144 et leurs racines carrées',
    famille: 'geometrie',
    annee_maths: '4e',
    prerequis: [],
    modeles: ['pythagore'],
    gabarits_nus: ['GN_CARRE_DE', 'GN_RACINE_DE', 'GN_SOMME_CARRES'],
    gabarits_habilles: ['GH_COTE_DU_CARRE'],
    erreurs: {
      DOUBLE_AU_LIEU_CARRE: 'Le carré, c’est le nombre multiplié par lui-même, pas multiplié par 2.',
      CARRE_DE_LA_SOMME: 'a² + b² n’est pas (a + b)² : on calcule chaque carré, puis on additionne.',
      MOITIE_AU_LIEU_RACINE: 'La racine carrée n’est pas la moitié : c’est le nombre qui, multiplié par lui-même, redonne le nombre de départ.',
      AIRE_DIVISEE_PAR_4: 'Diviser par 4 donne le côté à partir du périmètre ; à partir de l’aire, on prend la racine carrée.',
    },
  },
  G_PYTHA_HYPOTENUSE: {
    nom: 'calculer l’hypoténuse (Pythagore)',
    tache: 'Dans un triangle rectangle, repérer l’hypoténuse et la calculer avec le théorème de Pythagore',
    famille: 'geometrie',
    annee_maths: '4e',
    prerequis: ['G_CARRES'],
    modeles: ['pythagore'],
    gabarits_nus: ['GN_PYTHA_EGALITE', 'GN_PYTHA_CARRE_HYPO', 'GN_PYTHA_HYPO', 'GN_PYTHA_HYPO_ARRONDI'],
    gabarits_habilles: ['GH_PYTHA_HYPO'],
    erreurs: {
      HYPOTENUSE_MAL_CHOISIE: 'L’hypoténuse est le côté en face de l’angle droit, le plus long.',
      CARRES_OUBLIES: 'Le théorème porte sur les carrés des longueurs, pas sur les longueurs.',
      SOMME_DES_COTES: 'On n’additionne pas les longueurs : ce sont leurs carrés qui s’additionnent.',
      RACINE_OUBLIEE: 'Tu as trouvé le carré de l’hypoténuse : il reste à prendre la racine carrée.',
      TRONCATURE: 'Arrondir, ce n’est pas couper : regarde le chiffre suivant.',
      DOUBLE_AU_LIEU_CARRE: 'Le carré, c’est le nombre multiplié par lui-même, pas multiplié par 2.',
      CARRE_DE_LA_SOMME: 'On additionne les carrés, on ne met pas la somme au carré.',
    },
  },
  G_PYTHA_COTE: {
    nom: 'calculer un côté de l’angle droit (Pythagore)',
    tache: 'Dans un triangle rectangle, calculer un côté de l’angle droit : le carré de l’hypoténuse moins celui de l’autre côté',
    famille: 'geometrie',
    annee_maths: '4e',
    prerequis: ['G_PYTHA_HYPOTENUSE'],
    modeles: ['pythagore'],
    gabarits_nus: ['GN_PYTHA_COTE_EGALITE', 'GN_PYTHA_CARRE_COTE', 'GN_PYTHA_COTE', 'GN_PYTHA_COTE_ARRONDI'],
    gabarits_habilles: ['GH_PYTHA_COTE'],
    erreurs: {
      SOMME_AU_LIEU_DIFFERENCE: 'Pour un côté de l’angle droit, on retire le carré de l’autre côté au carré de l’hypoténuse.',
      SOUSTRACTION_A_L_ENVERS: 'C’est du carré de l’hypoténuse, le plus grand, qu’on retire l’autre carré.',
      CARRES_OUBLIES: 'Le théorème porte sur les carrés des longueurs, pas sur les longueurs.',
      DIFFERENCE_DES_COTES: 'On ne soustrait pas les longueurs : ce sont leurs carrés.',
      SOMME_DES_COTES: 'On n’additionne pas les longueurs.',
      RACINE_OUBLIEE: 'Tu as trouvé le carré du côté : il reste à prendre la racine carrée.',
      TRONCATURE: 'Arrondir, ce n’est pas couper : regarde le chiffre suivant.',
    },
  },
  G_PYTHA_RECIPROQUE: {
    nom: 'la réciproque de Pythagore',
    tache: 'Avec trois longueurs, dire si un triangle est rectangle, et en quel sommet',
    famille: 'geometrie',
    annee_maths: '4e',
    prerequis: ['G_CARRES'],
    modeles: ['pythagore'],
    gabarits_nus: ['GN_PYTHA_RECIPROQUE'],
    gabarits_habilles: ['GH_PYTHA_RECIPROQUE'],
    erreurs: {
      RECTANGLE_A_TORT: 'Le carré du plus grand côté n’est pas la somme des deux autres : le triangle n’est pas rectangle.',
      RECIPROQUE_MANQUEE: 'Le carré du plus grand côté est bien la somme des deux autres : le triangle est rectangle.',
      SOMMET_MAL_CHOISI: 'L’angle droit est en face du plus grand côté.',
    },
  },
};
