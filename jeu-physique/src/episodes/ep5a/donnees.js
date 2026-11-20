/*
  ÉPISODE 5a — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  L'épisode 5a, « Les deux jauges » (titre retenu par Jérôme le 19 novembre 2026), est la
  première moitié de l'épisode 5 du cadrage. Scénario détaillé : EPISODES-4-5.md, partie II.

  DÉCISIONS DE JÉRÔME (20 novembre 2026)
    - L'épisode 5 est COUPÉ EN DEUX : 5a (les jauges, l'effort et le triangle : l'énergie et
      le travail) et 5b (la formule, la vitesse, le portrait de phase, le lanceur).
    - Scène 3 : le téléphone VIBRE de plus en plus à mesure que le doigt comprime le ressort,
      et une flèche de force grandit.
    - L'accroche garde la phrase du cadrage sur Émilie du Châtelet.

  Recommandations du scénario reprises (EPISODES-4-5.md, IV) : le ressort souple de 4 N/m
  et la masse de 100 g, couchés sur une table, vus de côté ; les jauges en carreaux, puis en
  millijoules ; pas de pari « à mi-chemin ».

  Les valeurs marquées « PROPOSITION DE CLAUDE » sont à valider par Jérôme à l'essai.
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee, nombreEnLatex } from "../../lib/valeurs.js";
import { MILLIJOULES_PAR_CARREAU } from "../../lib/energie.js";

// ---- Le montage --------------------------------------------------------------------
// PROPOSITION DE CLAUDE : la règle horizontale part du mur ; le ressort mesure 20 cm au
// repos, la position de repos se lit donc à 20 cm. La masse peut aller de 12 à 28 cm.
export const POSITION_DE_REPOS_SUR_LA_REGLE = 20;   // cm
export const ECART_MAX = 8;                          // cm, de part et d'autre
export const PREMIERE_AMPLITUDE = 4;                 // cm
export const SECONDE_AMPLITUDE = 8;                  // cm
export const COMPRESSION_DU_DOIGT = 4;               // cm (scène 3)
export const NOMBRE_DE_FIGEMENTS = 3;                // scène 2 : figer trois fois
export const RALENTI = 0.25;                         // le bouton « ralenti » : quatre fois moins vite

// ---- Les valeurs et leur origine ----------------------------------------------------

export function creerMasse() {
  return creerValeurAdmise({
    symbole: "m", nom: "masse", nombre: 100, unite: "g", decimales: 0,
    detail: "La masse marquée de 100 g des épisodes précédents : la valeur gravée par le fabricant."
  });
}

export function creerRaideur() {
  return creerValeurAdmise({
    symbole: "k", nom: "raideur du ressort souple", nombre: 4, unite: "N/m", decimales: 0,
    detail: "Le ressort souple des épisodes 2 à 4. Valeur donnée par le fabricant."
  });
}

// L'amplitude : deux lectures sur la règle horizontale, puis une soustraction (comme à
// l'épisode 2). La soustraction est faite ici par JavaScript : un nombre entier de
// demi-centimètres, sans risque d'arrondi.
export function creerAmplitude(positionDuLacher) {
  const lacher = creerValeurLue({
    symbole: "\\ell", nom: "position de la masse au lâcher", nombre: positionDuLacher, unite: "cm", decimales: 1,
    detail: "Lue sur la règle horizontale, au demi-centimètre, au moment où tu as lâché."
  });
  const repos = creerValeurLue({
    symbole: "\\ell_0", nom: "position de repos", nombre: POSITION_DE_REPOS_SUR_LA_REGLE, unite: "cm", decimales: 1,
    detail: "Lue sur la règle quand la masse est immobile, le ressort ni étiré ni comprimé."
  });
  const nombre = positionDuLacher - POSITION_DE_REPOS_SUR_LA_REGLE;
  return creerValeurCalculee({
    symbole: "A", nom: "écart au lâcher (amplitude)", nombre: nombre, unite: "cm", decimales: 1,
    detail: "La position au lâcher moins la position de repos : deux lectures et une soustraction.",
    operation: "A = \\ell - \\ell_0 = " + nombreEnLatex(lacher) + " - " + nombreEnLatex(repos),
    parents: [lacher, repos]
  });
}

// Une lecture des jauges, en carreaux : une valeur LUE (sur les jauges de l'application).
export function creerLectureDeJauge(nom, symbole, nombre) {
  return creerValeurLue({
    symbole: symbole, nom: nom, nombre: nombre, unite: "carreaux", decimales: 1,
    detail: "Le nombre affiché par la jauge de l'application, au dixième de carreau, sur l'image arrêtée. (Sur le dessin, l'œil ne lirait que le carreau entier.)"
  });
}

// Le travail du doigt (l'aire du triangle), calculé par Giac à la scène 3.
export function creerTravail(compression, nombre) {
  return creerValeurCalculee({
    symbole: "W", nom: "travail du doigt : l'aire du triangle sous la droite", nombre: nombre, unite: "mJ", decimales: 1,
    detail: "La moitié de la base (la compression) multipliée par la hauteur (la force k x). Calculé par Giac.",
    operation: "W = \\dfrac{1}{2}\\,x \\times k\\,x = \\dfrac{1}{2} \\times " + nombreEnLatex(compression) + " \\times 4\\,\\mathrm{N/m} \\times " + nombreEnLatex(compression),
    parents: [compression, creerRaideur()]
  });
}

export function creerCompression(nombre) {
  return creerValeurLue({
    symbole: "x", nom: "compression du ressort par le doigt", nombre: nombre, unite: "cm", decimales: 1,
    detail: "Lue sur la règle : de combien ton doigt a poussé la masse vers le mur."
  });
}

export { MILLIJOULES_PAR_CARREAU };

// ---- Les paris et les questions -------------------------------------------------------

export const REPONSES_DE_L_ARGILE = [
  { id: "double", texte: "Deux fois plus profond" },
  { id: "quadruple", texte: "Quatre fois plus profond" },
  { id: "pareil", texte: "Pareil" }
];

export const REPONSES_DU_PARI = [
  { id: "perdu", texte: "Il est perdu" },
  { id: "ressort", texte: "Il est rangé dans le ressort" },
  { id: "masse", texte: "Il reste caché dans la masse" }
];

// Le retour au pari, une fois les jauges vues : la conséquence de chaque réponse.
export const RETOURS_DU_PARI = {
  perdu: "Perdu ? S'il était perdu, la masse ne repartirait pas. Or elle repart, et va aussi loin de l'autre côté.",
  masse: "Resté dans la masse ? À l'extrémité, la jauge « mouvement » est vide : la masse est immobile.",
  ressort: "Rangé dans le ressort : c'est ce que montrent les jauges. Ce que la masse perd en mouvement, le ressort le gagne."
};

export const REPONSES_DU_SECOND_PARI = [
  { id: "meme", texte: "Le même" },
  { id: "double", texte: "Deux fois plus grand" },
  { id: "quadruple", texte: "Quatre fois plus grand" }
];
export const BONNE_REPONSE_DU_SECOND_PARI = "quadruple";

// Scène 3 : comment calculer l'aire sous la droite ?
// giac : le calcul avec x = 4 cm et k = 4 N/m, demandé en millijoules.
export const FORMULES_DE_L_AIRE = [
  { id: "triangle", latex: "\\dfrac{1}{2}\\,x \\times k\\,x", giac: "1/2*4_cm*(4_(N/m)*4_cm)", bonne: true,
    commentaire: "Oui : la moitié du rectangle de base x et de hauteur k x. C'est l'aire du triangle." },
  { id: "rectangle", latex: "x \\times k\\,x", giac: "4_cm*(4_(N/m)*4_cm)",
    commentaire: "C'est l'aire du rectangle. Il dépasse au-dessus de la droite : il compte un effort que tu n'as pas fourni, car au début tu poussais presque sans force." },
  { id: "force", latex: "\\dfrac{1}{2}\\,k\\,x", giac: "1/2*4_(N/m)*4_cm",
    commentaire: "Une raideur multipliée par une longueur, c'est une force, pas une énergie. Il manque la base du triangle." }
];

// ---- La porte -----------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "oui", texte: "Oui, avec les jauges et une formule" },
  { id: "mesure", texte: "Non, il faut la mesurer" },
  { id: "masse", texte: "Seulement si on connaît la masse" }
];

// ---- Ce que l'épisode admet ------------------------------------------------------------
export const ADMIS_DU_MONTAGE = [
  "Ici, pas de frottement : la table est parfaitement glissante. Au lycée, on s'en approche avec une table à coussin d'air. Un vrai ressort finit par s'arrêter.",
  "Ici, le ressort ne pèse rien.",
  "La pesanteur tire la masse vers la table, et la table la retient : ces deux forces se compensent et n'agissent pas sur le mouvement, qui est horizontal.",
  "Le ressort obéit à la loi de l'épisode 1, qu'on l'étire ou qu'on le comprime, jusqu'à 8 cm."
];

export const ADMIS_DES_JAUGES = [
  "Les jauges sont des instruments du jeu : elles calculent pour toi, à chaque instant, ce que contiennent le mouvement et le ressort. Les carreaux n'ont pas encore d'unité : elle viendra à la scène suivante.",
  "Les deux jauges sont lues au même instant, sur l'image arrêtée : additionner la jauge « ressort » d'une extrémité et la jauge « mouvement » du passage n'aurait pas de sens."
];

export const ADMIS_DE_L_EFFORT = [
  "On pousse lentement, sans lancer la masse : tout l'effort du doigt passe dans le ressort.",
  "Le téléphone ne rend pas la force : la vibration et la flèche n'en sont que des signes. Pense au ressort d'un stylo, entre deux doigts.",
  "Le nom « énergie du mouvement » et sa formule viendront dans l'épisode suivant : ici, la jauge « mouvement » se lit seulement."
];
