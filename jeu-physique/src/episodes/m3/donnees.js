/*
  ÉPISODE M3 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la mesure, troisième épisode : « La figure qui prouve ». Le scénario est dans
  LIGNE-MESURE.md, section 5. Ce fichier réunit tout ce que le concepteur a choisi : les
  nombres, les questions, les phrases « ce qu'on admet », et l'origine de chaque valeur.
  Changer un réglage de l'épisode, c'est changer une ligne ici.

  TRANCHE 1 (22 novembre 2026) : l'accroche, le dispositif, l'échauffement, le pari et la
  première moitié de la manipulation : les régions du cercle (étapes 1 à 5 du scénario,
  jusqu'à « cinq essais ne prouvaient rien »). La preuve d'Euclide en trois gestes, qui
  finit l'étape 5, est pour la tranche suivante, avec « les pas de la preuve ».

  LES ORIGINES DES VALEURS : dans cette tranche, tout est COMPTÉ. Les régions de 1 à 5
  points sont comptées par l'application, et c'est annoncé ; celles du sixième point sont
  comptées par le joueur. L'origine « démontrée », au cœur de l'épisode, arrive avec la
  preuve, dans la tranche suivante.
*/
import { creerValeurComptee } from "../../lib/valeurs.js";
import { pointsSurLeCercle, toutesLesCordes, polygoneDuDisque } from "../../lib/regions.js";

// ---- L'accroche ----------------------------------------------------------------------------
// Des triangles à angle droit dont les trois côtés sont des nombres entiers. Le joueur les
// essaie l'un après l'autre : sur chacun, les carrés des deux petits côtés font le carré du grand.
//   a et b : les deux petits côtés ;  c : le grand côté.
export const TRIANGLES_A_ESSAYER = [
  { a: 3, b: 4, c: 5 },
  { a: 5, b: 12, c: 13 },
  { a: 8, b: 15, c: 17 },
  { a: 7, b: 24, c: 25 },
  { a: 20, b: 21, c: 29 },
  { a: 9, b: 40, c: 41 }
];
// Après combien de triangles essayés la question de l'épisode apparaît.
export const ESSAIS_AVANT_LA_QUESTION = 3;

export const ADMIS_DE_L_ACCROCHE = [
  "Les triangles essayés ont des côtés entiers : ils sont choisis pour que le calcul tombe juste.",
  "On ne sait presque rien d'Euclide. Même la date, vers 300 avant notre ère, n'est connue qu'à peu près.",
  "Le nombre de propositions des Éléments change un peu d'une édition à l'autre : 465 est le compte le plus souvent donné."
];

// ---- Le dispositif -------------------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Ici, les traits n'ont pas d'épaisseur, et les points n'ont pas de taille.",
  "La règle n'a pas de graduation : elle trace, elle ne mesure pas.",
  "Le compas garde son écartement tant qu'on ne le change pas."
];

// ---- L'échauffement ------------------------------------------------------------------------
// Question 1 : le triangle dont le sommet glisse. Les longueurs sont en carreaux.
export const BASE_DU_TRIANGLE = 6;
export const HAUTEUR_DU_TRIANGLE = 4;
const AIRE_DU_TRIANGLE = (BASE_DU_TRIANGLE * HAUTEUR_DU_TRIANGLE) / 2;     // 12 carreaux
const CALCUL_DE_L_AIRE = BASE_DU_TRIANGLE + " × " + HAUTEUR_DU_TRIANGLE + " ÷ 2 = " + AIRE_DU_TRIANGLE + " carreaux";

export const QUESTION_DU_TRIANGLE_QUI_GLISSE = {
  situation: "Un triangle a sa base posée sur une droite. Son sommet glisse sur une autre droite, parallèle à la première. Essaie : fais glisser le point rouge.",
  demande: "Quand le sommet glisse, l'aire du triangle change-t-elle ?",
  bonne: "pareil",
  reponses: [
    { id: "grandit", texte: "Elle grandit", commentaire: "Fais glisser le sommet très loin : le triangle s'allonge, mais il s'amincit aussi. Sa base mesure toujours " + BASE_DU_TRIANGLE + " carreaux, sa hauteur toujours " + HAUTEUR_DU_TRIANGLE + " : " + CALCUL_DE_L_AIRE + ", où que soit le sommet." },
    { id: "pareil", texte: "Elle ne change pas", commentaire: "Oui : la base ne bouge pas, et la hauteur reste l'écart entre les deux droites. L'aire vaut toujours " + CALCUL_DE_L_AIRE + "." },
    { id: "diminue", texte: "Elle diminue", commentaire: "Fais glisser le sommet très loin : le triangle s'amincit, mais il s'allonge aussi. Sa base mesure toujours " + BASE_DU_TRIANGLE + " carreaux, sa hauteur toujours " + HAUTEUR_DU_TRIANGLE + " : " + CALCUL_DE_L_AIRE + ", où que soit le sommet." }
  ]
};

// Question 2 : la somme des angles d'un triangle.
export const QUESTION_DES_ANGLES = {
  situation: "Un triangle a un angle droit, de 90°, et un angle de 35°.",
  demande: "Combien mesure son troisième angle ?",
  bonne: "55",
  reponses: [
    { id: "45", texte: "45°", commentaire: "90 + 35 + 45 = 170°. Il manque 10° : les trois angles d'un triangle font toujours 180° en tout." },
    { id: "55", texte: "55°", commentaire: "Oui : 90 + 35 + 55 = 180°. Les trois angles d'un triangle font toujours un demi-tour." },
    { id: "65", texte: "65°", commentaire: "90 + 35 + 65 = 190°. C'est 10° de trop : les trois angles d'un triangle font toujours 180° en tout." }
  ]
};

// Question 3 : la proportion de l'épisode M2.
export const QUESTION_DE_L_ARBRE = {
  situation: "Un bâton de 2 m a une ombre de 3 m. Au même instant, l'ombre d'un arbre mesure 12 m.",
  demande: "Quelle est la hauteur de l'arbre ?",
  bonne: "8",
  reponses: [
    { id: "8", texte: "8 m", commentaire: "Oui : l'ombre de l'arbre est 4 fois celle du bâton, l'arbre est donc 4 fois plus haut que lui. 2 × 4 = 8." },
    { id: "11", texte: "11 m", commentaire: "11, c'est 12 − 1 : le bâton est plus court que son ombre de 1 m. Mais l'ombre de l'arbre est 4 fois celle du bâton : l'écart, lui aussi, est 4 fois plus grand." },
    { id: "18", texte: "18 m", commentaire: "18, c'est 12 × 1,5 : la longueur de l'ombre d'un objet de 12 m. Ici, 12 m est déjà l'ombre : l'arbre est plus court qu'elle, comme le bâton." }
  ]
};

// ---- Le cercle et ses points ---------------------------------------------------------------
// Le dessin du cercle : son centre et son rayon, dans les unités du dessin (viewBox 340 × 320).
export const CENTRE = { x: 170, y: 160 };
export const RAYON = 150;

// Les six emplacements des points, en degrés autour du cercle. Ils sont choisis pour que
// trois cordes ne se croisent jamais au même endroit, et que la plus petite des 31
// régions reste assez grande pour un doigt (recherche du 22 novembre 2026).
export const ANGLES_DES_POINTS = [47, 93, 152, 209, 269, 322];
export const NOMBRE_DE_POINTS = ANGLES_DES_POINTS.length;        // 6

// Tous les emplacements, placés une fois pour toutes sur le cercle.
export const EMPLACEMENTS = pointsSurLeCercle(ANGLES_DES_POINTS, CENTRE, RAYON);

// Le disque, sous la forme d'un polygone à 120 côtés : c'est lui qu'on découpe en régions.
export const DISQUE = polygoneDuDisque(CENTRE, RAYON);

// Les cordes tracées quand les « nombre » premiers points sont placés.
export function cordesPour(nombre) {
  // slice(0, nombre) prend les premiers éléments de la liste.
  return toutesLesCordes(EMPLACEMENTS.slice(0, nombre));
}

// ---- Le pari -------------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "30", texte: "30" },
  { id: "31", texte: "31" },
  { id: "32", texte: "32" }
];

// La phrase qui rappelle le pari une fois les régions comptées, sans le juger.
export const RAPPEL_DU_PARI = {
  "30": "Ton pari : 30 régions. Tu en as trouvé une de plus.",
  "31": "Ton pari : 31 régions. La suite « 1, 2, 4, 8, 16 » ne t'a pas entraîné.",
  "32": "Ton pari : 32 régions, le double de 16. La case 32 reste vide."
};

// Le nombre de cases de la rangée « à remplir » : celui que la suite laissait attendre.
export const CASES_ATTENDUES = 32;

export const ADMIS_DU_CERCLE = [
  "Les emplacements des points sont choisis par l'application : trois traits ne s'y croisent jamais au même endroit. Six points placés régulièrement ne donneraient que 30 régions.",
  "De 1 à 5 points, les régions sont comptées pour toi par l'application.",
  "On peut démontrer que six points ne donnent jamais plus de 31 régions. Cette preuve n'est pas dans l'épisode."
];

// ---- Les valeurs et leur origine -----------------------------------------------------------
// Le nombre de régions pour un nombre de points donné.
//   points : combien de points sont reliés ;  regions : combien de régions on a comptées ;
//   parLeJoueur : true si c'est le joueur qui a compté, false si c'est l'application ;
//   aidees : combien de régions l'application a coloriées à la demande du joueur.
// La valeur n'a pas d'unité écrite : le mot « régions » est dans son nom, et dans l'en-tête
// du tableau où elle s'affiche.
export function creerRegions(points, regions, parLeJoueur, aidees = 0) {
  let detail = "Comptées pour toi par l'application, une par une : un nombre exact, sans incertitude.";
  if (parLeJoueur && aidees === 0) {
    detail = "Comptées par toi, une par une, en les coloriant : un nombre exact, sans incertitude.";
  } else if (parLeJoueur) {
    detail = "Comptées en les coloriant une par une : " + (regions - aidees) + " par toi, " + aidees + " par l'application, à ta demande. Un nombre exact, sans incertitude.";
  }
  return creerValeurComptee({
    symbole: "R_{" + points + "}",
    nom: "nombre de régions du disque, pour " + points + (points > 1 ? " points reliés" : " point"),
    nombre: regions,
    unite: "",
    decimales: 0,
    detail: detail
  });
}
