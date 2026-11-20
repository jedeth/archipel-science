/*
  ÉPISODE 4 — LA DÉCLARATION DU CONCEPTEUR
  ========================================
  CADRAGE.md : « C'est le concepteur de l'activité qui choisit. Il déclare les valeurs de
  départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. »

  Ce fichier est cette déclaration pour l'épisode 4, « Les lunes de Jupiter » (titre retenu
  par Jérôme le 19 novembre 2026). Le scénario détaillé est dans ../../../../EPISODES-4-5.md.

  DÉCISIONS DE JÉRÔME (20 novembre 2026)
    - Le monde : le ressort souple de 4 N/m et la masse de 100 g des épisodes 2 et 3a,
      lâchée à 4 cm ; un disque de rayon 4 cm.
    - Une molette À CRANS pour la vitesse du disque (voir src/lib/disque.js).
    - Le niveau « prouver » (scènes 3 et 4) est codé, et FACULTATIF.
    - La carte « vrai ou légende ? » : le faux manuscrit de l'université du Michigan.

  Recommandations du scénario reprises (EPISODES-4-5.md, IV) : l'amplitude est fixée
  (lâcher à 4 cm, valeur admise) ; disque vertical, lampe à l'horizontale ; l'accroche
  dit « trois points, puis quatre » ; le cosinus en fractions de tour ; titres en deux temps.

  Les valeurs marquées « PROPOSITION DE CLAUDE » sont à valider par Jérôme à l'essai.
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee, nombreEnLatex } from "../../lib/valeurs.js";
import { creerOscillateur, periode, ecartALInstant, positionDeRepos } from "../../lib/oscillateur.js";
import { lireChronometre } from "../../lib/temps.js";

// ---- Le monde ---------------------------------------------------------------
export const RAIDEUR = 4;            // N/m : le ressort souple des épisodes 2 et 3a
export const MASSE = 100;            // g
export const AMPLITUDE = 4;          // cm : la masse est lâchée à 4 cm sous sa position de repos
export const RAYON = 4;              // cm : le rayon du disque, égal à l'amplitude
export const NOMBRE_DE_TOURS = 5;    // ce que l'application chronomètre à la scène 1

export const OSCILLATEUR = creerOscillateur({ raideur: RAIDEUR, masseEnGrammes: MASSE });
export const PERIODE = periode(OSCILLATEUR);              // 0,9935 s
export const BONNE_VITESSE = 1 / PERIODE;                 // 1,0066 tour par seconde
export const POSITION_DE_REPOS = positionDeRepos(OSCILLATEUR);   // 30,5 cm sur la règle

// L'écart de la masse à sa position de repos, en cm (positif vers le bas), à l'instant t.
export function ecartDeLaMasse(t) {
  return ecartALInstant(OSCILLATEUR, AMPLITUDE, t);
}

// La masse et l'ombre « restent ensemble » quand leur plus grand écart en cinq tours est
// sous un millimètre. PROPOSITION DE CLAUDE : un millimètre, c'est la lecture de la règle.
export const ECART_TOLERE = 0.1;     // cm

// La vitesse de départ de la molette : volontairement fausse.
export const VITESSE_DE_DEPART = 0.8;

// ---- Les valeurs et leur origine ----------------------------------------------

export function creerMasse() {
  return creerValeurAdmise({
    symbole: "m", nom: "masse suspendue", nombre: MASSE, unite: "g", decimales: 0,
    detail: "La masse marquée de 100 g des épisodes 2 et 3a : la valeur gravée par le fabricant."
  });
}

export function creerRaideur() {
  return creerValeurAdmise({
    symbole: "k", nom: "raideur du ressort souple", nombre: RAIDEUR, unite: "N/m", decimales: 0,
    detail: "Le ressort souple des épisodes 2 et 3a. Valeur donnée par le fabricant."
  });
}

export function creerAmplitude() {
  return creerValeurAdmise({
    symbole: "A", nom: "écart au lâcher (amplitude)", nombre: AMPLITUDE, unite: "cm", decimales: 0,
    detail:
      "La masse est toujours lâchée à 4 cm sous sa position de repos : c'est un réglage du " +
      "montage. Dans l'épisode 2, tu l'avais mesurée toi-même, par deux lectures sur la règle."
  });
}

export function creerRayon() {
  return creerValeurAdmise({
    symbole: "R", nom: "rayon du disque (distance du plot à l'axe)", nombre: RAYON, unite: "cm", decimales: 0,
    detail: "Une donnée de construction du disque : le plot est fixé à 4 cm de l'axe, autant que l'écart au lâcher."
  });
}

// La vitesse du disque : une valeur LUE sur la molette du moteur.
export function creerVitesseDuDisque(nombre) {
  return creerValeurLue({
    symbole: "f", nom: "vitesse du disque", nombre: nombre, unite: "tour/s", decimales: 3,
    detail: "Lue sur la molette du moteur, que tu as réglée toi-même."
  });
}

// Les durées de cinq tours et de cinq allers-retours : des valeurs LUES au chronomètre.
export function creerDureeDesTours(nombre) {
  return creerValeurLue({
    symbole: "t_{\\text{disque}}", nom: "durée de cinq tours du disque", nombre: nombre, unite: "s", decimales: 2,
    detail: "Lue au chronomètre de l'application, qui a compté cinq tours du plot pour toi."
  });
}

export function creerDureeDesAllersRetours(nombre) {
  return creerValeurLue({
    symbole: "t_{\\text{masse}}", nom: "durée de cinq allers-retours de la masse", nombre: nombre, unite: "s", decimales: 2,
    detail: "Lue au chronomètre de l'application, qui a compté cinq allers-retours de la masse pour toi."
  });
}

// L'écart entre la masse et l'ombre, lu sur la règle à l'arrêt sur image.
export function creerEcartLu(nombre) {
  return creerValeurLue({
    symbole: "d", nom: "écart entre la masse et l'ombre", nombre: nombre, unite: "cm", decimales: 1,
    detail: "Lu sur la règle, au millimètre, sur l'image arrêtée : la hauteur de la masse moins celle de l'ombre."
  });
}

// La période, calculée par Giac à partir des cinq allers-retours.
export function creerPeriode(duree, nombre) {
  return creerValeurCalculee({
    symbole: "T", nom: "durée d'un aller-retour", nombre: nombre, unite: "s", decimales: 3,
    detail: "La durée de cinq allers-retours, divisée par cinq. Calculé par Giac.",
    operation: "T = \\dfrac{" + duree.symbole + "}{5} = \\dfrac{" + nombreEnLatex(duree) + "}{5} = " +
      nombre.toFixed(3).replace(".", "{,}") + "\\,\\mathrm{s}",
    parents: [duree]
  });
}

// ---- L'accroche : les nuits de Galilée ------------------------------------------
// D'après les croquis du Sidereus Nuncius (1610), lus sur l'exemplaire numérisé de la
// Smithsonian (pages 41 à 44). Les POSITIONS sont simplifiées : on garde le côté (est à
// gauche, « Ori. » ; ouest à droite, « Occ. ») et l'ordre, pas les distances exactes.
// Chaque point est un écart à Jupiter, en diamètres de Jupiter, négatif à l'est.
export const NUITS = [
  { date: "7 janvier", points: [-2.6, -1.4, 2.2],
    texte: "Trois petits points, sur une ligne : deux à l'est de Jupiter, un à l'ouest." },
  { date: "8 janvier", points: [1.3, 2.2, 3.1],
    texte: "Les trois sont passés à l'ouest, et plus serrés." },
  { date: "10 janvier", points: [-3.0, -1.6],
    texte: "Deux seulement, à l'est. Le troisième se cache-t-il derrière Jupiter ?" },
  { date: "11 janvier", points: [-3.4, -2.0],
    texte: "Deux encore, à l'est, mais pas tout à fait aux mêmes places." },
  { date: "13 janvier", points: [-1.6, 1.1, 1.6, 2.1],
    texte: "Pour la première fois, quatre : trois à l'ouest, un à l'est." },
  { date: "15 janvier", points: [1.4, 2.2, 3.1, 4.2],
    texte: "Quatre, tous à l'ouest, toujours sur la même ligne." }
];

export const REPONSES_DE_L_ACCROCHE = [
  { id: "balancent", texte: "Ils se balancent de part et d'autre de Jupiter, comme une masse au bout d'un ressort" },
  { id: "tournent", texte: "Ils tournent autour de Jupiter, et nous les voyons par la tranche" },
  { id: "etoiles", texte: "Ce sont des étoiles lointaines : c'est Jupiter qui bouge devant elles" }
];

// ---- Scène 1 : superposer -----------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "toujours", texte: "Oui, tout le temps" },
  { id: "parfois", texte: "Seulement à certains instants" },
  { id: "jamais", texte: "Jamais : ce ne sont pas les mêmes mouvements" }
];

// ---- Scène 2 : les flèches -----------------------------------------------------
// Le curseur « instant » avance le plot d'un vingt-quatrième de tour à chaque cran.
export const CRANS_PAR_TOUR = 24;

export const REPONSES_DE_LA_VITESSE = [
  { id: "plusgrande", texte: "La plus grande possible" },
  { id: "zero", texte: "Zéro : pas d'ombre en hauteur" },
  { id: "moitie", texte: "La moitié de la plus grande" }
];
export const BONNE_REPONSE_DE_LA_VITESSE = "zero";
export const COMMENTAIRES_DE_LA_VITESSE = {
  plusgrande: "Le curseur a placé le plot tout en haut. Regarde la flèche vitesse, puis son ombre sur le mur : est-ce la plus longue que tu aies vue ?",
  zero: "Oui. Tout en haut, le plot va de côté : son ombre ne monte ni ne descend. C'est l'extrémité de la masse, là où elle fait demi-tour. Fais avancer le curseur d'un quart de tour : la flèche se dresse, son ombre est la plus longue. C'est là que la masse va le plus vite.",
  moitie: "Le curseur a placé le plot tout en haut. Regarde dans quel sens la flèche vitesse est tournée, et compare-la aux rayons de la lampe."
};

export const REPONSES_DE_L_ACCELERATION = [
  { id: "haut", texte: "Vers le haut" },
  { id: "bas", texte: "Vers le bas" }
];
export const BONNE_REPONSE_DE_L_ACCELERATION = "haut";
export const COMMENTAIRES_DE_L_ACCELERATION = {
  haut: "Oui : vers le haut, vers la position de repos. Quand la masse est au-dessus, l'ombre pointe vers le bas. Elle ramène toujours, comme la force de rappel de l'épisode 2.",
  bas: "Place le plot sous l'axe du disque avec le curseur, et suis la flèche accélération jusqu'à son bout : vers où vise-t-elle ? Regarde ensuite son ombre sur le mur."
};

// ---- Le défi ---------------------------------------------------------------------
// « Où sera la masse au bout du sixième d'un aller-retour ? » Réponse : 2 cm sous la
// position de repos (triangle équilatéral). La réponse « proportionnelle au temps »
// donnerait 1,33 cm sous le repos (un tiers du trajet de 8 cm).
export const INSTANT_DU_DEFI = PERIODE / 6;
export const ECART_DU_DEFI = AMPLITUDE / 2;
// PROPOSITION DE CLAUDE : la prévision du joueur est jugée « juste » à 3 mm près.
export const TOLERANCE_DU_DEFI = 0.3;   // cm

// ---- La porte ---------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "perdu", texte: "Il est perdu" },
  { id: "ressort", texte: "Il est rangé dans le ressort" },
  { id: "masse", texte: "Il reste caché dans la masse" }
];

// ---- Ce que l'épisode admet ----------------------------------------------------
export const ADMIS_DU_MONTAGE = [
  "Ici, pas de frottement : la masse oscille sans jamais ralentir, et le disque tourne toujours à la même vitesse.",
  "Ici, le ressort ne pèse rien.",
  "La lampe est très loin : ses rayons arrivent parallèles et horizontaux, et l'ombre du plot est exactement à sa hauteur. (Une lampe proche agrandirait l'ombre.)",
  "Le plot est un point : on ne compte pas sa taille.",
  "Le disque lui-même ne fait pas d'ombre : on le suppose transparent, seul le plot en fait une. (Avec un vrai disque, il faut un plot au bout d'une tige qui dépasse du bord.)",
  "Le dessin montre le mur de face, pour qu'on voie l'ombre à côté de la masse. En vrai, la lumière glisse le long du disque, vu par la tranche, et le mur lui fait face.",
  "Le disque et la masse partent au même instant, du même endroit : le plot tout en bas, la masse à 4 cm sous sa position de repos."
];

export const ADMIS_DES_FLECHES = [
  "Sur un cercle parcouru à vitesse constante, l'accélération est dirigée vers l'axe, et sa longueur ne change pas. Ici, on l'admet ; le niveau « prouver » le montre.",
  "Les flèches ne sont pas à la même échelle : on compare leurs directions et leurs ombres, pas leurs longueurs entre elles.",
  "L'ombre d'une flèche est sa partie verticale : la lumière arrive à l'horizontale."
];

export const ADMIS_DE_LA_PREUVE = [
  "La flèche vitesse garde la même longueur et tourne au même rythme que le plot.",
  "Deux mouvements qui ont la même loi d'accélération et qui partent du même endroit avec la même vitesse sont identiques. On l'admet : c'est le point délicat de la preuve.",
  "F = m a est repris de l'épisode 3a, comme un constat non démontré.",
  "Diviser par x n'est permis qu'à un instant où x n'est pas nul ; prendre la racine n'est sûr que pour des nombres positifs : une durée l'est."
];

// ---- Le raccourci de développement -------------------------------------------
// Le carnet d'un joueur qui a tout joué sans se tromper, et qui a choisi « prouver ».
// Il sert uniquement à ouvrir directement une étape pendant le développement.
export function carnetSimule() {
  return {
    pariDeLAccroche: REPONSES_DE_L_ACCROCHE[1],
    pariDeLaScene1: REPONSES_DU_PARI[0],
    mesuresDeLaScene1: {
      tours: creerDureeDesTours(lireChronometre(NOMBRE_DE_TOURS / 1.007)),
      allersRetours: creerDureeDesAllersRetours(lireChronometre(NOMBRE_DE_TOURS * PERIODE))
    },
    prouver: true,
    preuveFaite: true,
    ecartDuDefi: creerEcartLu(ECART_DU_DEFI)
  };
}
