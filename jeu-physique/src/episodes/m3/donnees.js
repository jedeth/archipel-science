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

  SECONDE PARTIE (22 novembre 2026, à la fin de ce fichier) : la preuve d'Euclide en trois
  gestes, les pas de la preuve, la formule, le défi et la porte (étapes 5 à 11).

  LES ORIGINES DES VALEURS : dans la première tranche, tout est COMPTÉ. Les régions de 1 à 5
  points sont comptées par l'application, et c'est annoncé ; celles du sixième point sont
  comptées par le joueur. L'origine « démontrée », au cœur de l'épisode, arrive avec la
  preuve, dans la tranche suivante.
*/
import { creerValeurComptee, creerValeurAdmise, creerValeurCalculee, creerValeurLue } from "../../lib/valeurs.js";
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


// ============================================================================================
// SECONDE PARTIE (22 novembre 2026) : la preuve, ses pas, la formule, le défi, la porte
// ============================================================================================

// ---- Étape 5, seconde moitié : la preuve d'Euclide en trois gestes --------------------------
// Le triangle sur lequel le joueur fait les trois gestes : ses petits côtés mesurent 3 et 4
// carreaux (son grand côté en mesure donc 5). « gauche » et « droite » : le côté dessiné à
// gauche et celui dessiné à droite (voir src/lib/euclide.js).
export const TRIANGLE_DE_LA_PREUVE = { gauche: 3, droite: 4 };

// D'autres triangles, pour voir que les trois gestes marchent toujours. Leur grand côté ne
// tombe pas juste (environ 5,39 et 5,66 carreaux) : la preuve ne s'en soucie pas.
export const AUTRES_TRIANGLES = [
  { gauche: 2, droite: 5 },
  { gauche: 4, droite: 4 }
];

// Les trois gestes. Pour chacun :
//   titre    : le nom du geste, en un mot ;
//   consigne : ce que le joueur doit faire ;
//   constat  : ce qu'il vient de voir, écrit une fois le geste fini.
export const GESTES_D_EUCLIDE = [
  {
    numero: 1,
    titre: "Glisser",
    consigne: "Tire le point rouge jusqu'au bout de la ligne pointillée.",
    constat: "Le carré s'est couché en parallélogramme. Son aire n'a pas changé."
  },
  {
    numero: 2,
    titre: "Tourner",
    consigne: "Fais tourner la pièce d'un quart de tour : tire le point rouge le long de l'arc pointillé.",
    constat: "La pièce a tourné d'un quart de tour. Tourner une pièce ne change pas son aire."
  },
  {
    numero: 3,
    titre: "Glisser encore",
    consigne: "Fais descendre le point rouge le long de la ligne pointillée.",
    constat: "La pièce s'est redressée en rectangle, sous le grand côté. Son aire est toujours la même."
  }
];

// À partir de quel avancement un geste est tenu pour fini (0 : début, 1 : fin). Un doigt ne
// s'arrête jamais exactement au bout : on accepte les deux derniers centièmes.
export const GESTE_PRESQUE_FINI = 0.98;

export const ADMIS_DES_GESTES = [
  "Les petits côtés des triangles dessinés sont choisis par le concepteur : 3 et 4 carreaux, puis 2 et 5, puis 4 et 4. Les trois gestes ne se servent jamais de ces nombres.",
  "L'aire de la pièce est recalculée par l'application à chaque instant, à partir de ses quatre coins."
];

// ---- Étape 6 : les pas de la preuve --------------------------------------------------------
// Les raisons proposées au joueur, sous forme de tuiles.
export const TUILES_DE_RAISON = [
  { id: "base", texte: "Même base, même hauteur" },
  { id: "angle", texte: "Deux côtés égaux, et le même angle entre eux" },
  { id: "vu", texte: "Ça se voit sur le dessin" }
];

// Ce que répond le jeu quand le joueur donne « ça se voit » pour raison.
export const REPONSE_A_CA_SE_VOIT = "Sur le cercle aussi, « ça se voyait » : 1, 2, 4, 8, 16… et la sixième fois, 31. Voir ne suffit pas : ce pas reste rouge.";

// Les trois pas. Pour chacun :
//   geste       : le numéro du geste qu'il justifie ;
//   phrase      : ce que le pas affirme ;
//   raison      : l'identifiant de la bonne tuile ;
//   explication : pourquoi cette raison s'applique, une fois la bonne tuile posée ;
//   autre       : ce que le jeu répond si le joueur pose l'autre raison sérieuse.
export const PAS_DE_LA_PREUVE = [
  {
    geste: 1,
    phrase: "Le carré et le parallélogramme ont la même aire.",
    raison: "base",
    explication: "Ils ont pour base le même côté, et leurs côtés d'en face sont sur une même droite, parallèle à cette base. C'est ici que l'angle droit du triangle sert : sans lui, cette droite ne serait pas parallèle.",
    autre: "Dans ce pas, rien ne tourne, et aucun angle n'est comparé : la pièce glisse entre deux droites parallèles."
  },
  {
    geste: 2,
    phrase: "La pièce tournée a la même aire, et elle s'appuie sur un côté du grand carré.",
    raison: "angle",
    explication: "Le quart de tour pose un côté du petit carré sur l'autre, et le grand côté du triangle sur un côté du grand carré. La moitié de la pièce avant, et sa moitié après, sont deux triangles qui ont deux côtés égaux et le même angle entre eux : on peut les poser l'un sur l'autre.",
    autre: "Ici la pièce ne glisse pas entre deux parallèles : elle tourne. Il faut une raison qui parle de côtés et d'angle."
  },
  {
    geste: 3,
    phrase: "Le parallélogramme et le rectangle ont la même aire.",
    raison: "base",
    explication: "Ils ont pour base le même côté du grand carré, et leurs côtés d'en face sont sur une même droite : la hauteur du triangle, prolongée vers le bas. Elle est parallèle à cette base.",
    autre: "Dans ce pas, rien ne tourne : la pièce glisse de nouveau entre deux droites parallèles."
  }
];

// Ce que la preuve admet. Les cinq premières phrases sont les cinq « demandes » qu'Euclide
// pose au début de son livre, dites en mots simples ; la cinquième est donnée sous une forme
// plus récente, équivalente à la sienne (voir histoire.js).
export const ADMIS_DE_LA_PREUVE = [
  "Par deux points, on peut tracer un trait droit.",
  "Un trait droit peut toujours être prolongé.",
  "On peut tracer un cercle de n'importe quel centre, avec n'importe quel écartement de compas.",
  "Tous les angles droits sont égaux entre eux.",
  "Par un point hors d'une droite, il ne passe qu'une parallèle à cette droite. C'est la cinquième demande d'Euclide, dite ici sous une forme plus récente.",
  "Les deux raisons, « même base, même hauteur » et « deux côtés égaux et le même angle entre eux », sont établies plus tôt dans le livre d'Euclide. Elles ne sont pas prouvées dans cet épisode."
];

// ---- Étape 7 : la formule ------------------------------------------------------------------
// Le cadre de l'épisode M1 : un carré de côté a + b, qui contient quatre triangles et le
// carré du grand côté c. Les petits côtés du dessin : 3 et 4 carreaux.
export const CADRE = { a: 3, b: 4 };

// Avant d'écrire l'égalité : l'aire d'un des quatre triangles du cadre.
export const QUESTION_DU_TRIANGLE_DU_CADRE = {
  demande: "Quelle est l'aire d'un des quatre triangles ?",
  reponses: [
    { id: "produit", texte: "a × b", commentaire: "a × b, c'est le rectangle entier de côtés a et b : 12 carreaux sur le dessin. Le triangle en est la moitié." },
    { id: "moitie", texte: "a × b ÷ 2", commentaire: "Oui : la moitié d'un rectangle de côtés a et b. Sur le dessin, 3 × 4 ÷ 2 = 6 carreaux." },
    { id: "somme", texte: "a + b", commentaire: "a + b est une longueur : c'est le côté du cadre. Une aire demande un produit." }
  ],
  bonne: "moitie"
};

// L'égalité de départ : l'aire du cadre, comptée de deux façons.
export const DEPART_DU_CADRE = "(a+b)^{2} = 4 \\times \\dfrac{ab}{2} + c^{2}";

// Les gestes proposés (voir src/episodes/ep5b/GestesGuides.svelte). Un geste « bon » porte
// les paires d'écritures que Giac doit trouver égales avant de l'appliquer.
export const GESTES_DU_CADRE = [
  {
    latex: "a^{2} + 2ab + b^{2} = 2ab + c^{2}",
    question: "À gauche, le carré d'une somme. Quel geste l'ouvre ?",
    gestes: [
      { texte: "Écrire (a + b)² = a² + b²",
        consequence: "Essaie sur 3 et 4 : (3 + 4)² = 49, mais 3² + 4² = 25. Il manque 24 : les deux rectangles de 3 sur 4 du cadre." },
      { texte: "Développer : (a + b)² = a² + 2ab + b²", bon: true,
        verifications: [["expand((a+b)^2)", "a^2+2*a*b+b^2"], ["4*(a*b/2)", "2*a*b"]],
        explication: "Le carré de la somme s'ouvre en trois morceaux : a², b², et deux rectangles a × b. À droite, les quatre triangles font aussi deux rectangles." },
      { texte: "Diviser les deux membres par 2",
        consequence: "Rien ne s'ouvre : le carré de (a + b) reste fermé, et tout est seulement deux fois plus petit." }
    ]
  },
  {
    latex: "a^{2} + b^{2} = c^{2}",
    question: "2ab est des deux côtés. Quel geste l'enlève ?",
    gestes: [
      { texte: "Diviser les deux membres par 2ab",
        consequence: "Diviser une somme, c'est diviser chacun de ses termes : a² et b² seraient divisés eux aussi, et 2ab deviendrait 1, pas rien." },
      { texte: "Ajouter 2ab aux deux membres",
        consequence: "Il y en aurait deux fois plus de chaque côté : 4ab à gauche, 4ab à droite." },
      { texte: "Retrancher 2ab aux deux membres", bon: true,
        verifications: [["(a^2+2*a*b+b^2)-(2*a*b)", "a^2+b^2"], ["(2*a*b+c^2)-(2*a*b)", "c^2"]],
        explication: "Les deux rectangles s'en vont des deux côtés. Il reste le résultat, pour toutes les valeurs de a et de b d'un seul coup." }
    ]
  }
];

// Ce qu'on demande à Giac à la fin, pour voir le calcul fait d'une traite :
// l'aire du cadre, moins les quatre triangles.
export const CALCUL_DE_GIAC = "expand((a+b)^2-4*(a*b/2))";

export const ADMIS_DE_LA_FORMULE = [
  "Le cadre est celui de l'épisode M1 : quatre triangles égaux, tournés d'un quart de tour l'un après l'autre.",
  "On admet que la figure du milieu est bien un carré : ses quatre côtés sont égaux, et ses angles sont droits parce que les deux angles aigus d'un triangle à angle droit font ensemble un angle droit.",
  "Giac vérifie les calculs sur les lettres. Il ne vérifie pas que le dessin est bien fait."
];

// ---- Étape 8 : le défi ---------------------------------------------------------------------
// Un segment couché [PQ] et un point libre M. Les longueurs sont celles du dessin
// (340 sur 230). Le joueur cherche où poser M pour que l'angle en M soit droit.
export const SEGMENT_DU_DEFI = { P: { x: 40, y: 200 }, Q: { x: 300, y: 200 } };
// Le milieu du segment et la moitié de sa longueur : le centre et le rayon du demi-cercle
// que le joueur va découvrir.
export const MILIEU_DU_DEFI = { x: 170, y: 200 };
export const RAYON_DU_DEFI = 130;
// À moins de cette distance du demi-cercle, le point s'y pose : un doigt n'est pas un compas.
export const TOLERANCE_DU_DEFI = 7;
// Combien d'endroits à trouver, et l'écart qu'il faut entre deux endroits pour qu'ils comptent.
export const ENDROITS_A_TROUVER = 4;
export const ECART_ENTRE_ENDROITS = 34;

export const QUESTION_DU_DEMI_CERCLE = {
  demande: "Tes quatre endroits ne sont pas n'importe où. Sur quelle ligne sont-ils ?",
  reponses: [
    { id: "droite", texte: "Sur une droite parallèle au segment", commentaire: "Regarde tes marques : celles du milieu sont plus hautes que celles des bords. Ce n'est pas une droite." },
    { id: "cercle", texte: "Sur un demi-cercle, dont le segment est le diamètre", commentaire: "Oui. Toutes tes marques sont à la même distance du milieu du segment." },
    { id: "triangle", texte: "Sur les côtés d'un triangle", commentaire: "Une ligne brisée aurait un coin. Tes marques dessinent une courbe." }
  ],
  bonne: "cercle"
};

export const ADMIS_DU_DEFI = [
  "L'angle est mesuré par l'application sur le dessin, au degré près.",
  "À moins de quelques millimètres du demi-cercle, le point s'y pose : un doigt n'est pas un compas.",
  "Que l'angle soit droit partout sur le demi-cercle se démontre, avec la somme des angles d'un triangle. Cette preuve n'est pas dans l'épisode."
];

// Ce qu'il faut pour le défi « chez soi ».
export const MATERIEL_CHEZ_SOI = ["une ficelle", "deux crayons", "une feuille", "un livre pour tracer droit"];

// ---- Étape 11 : la porte -------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "ovale", texte: "Un cercle étiré, qui se referme" },
  { id: "ouverte", texte: "Une courbe qui ne se referme jamais" },
  { id: "depend", texte: "Ça dépend de l'inclinaison de la coupe" }
];

// ---- Les valeurs de la seconde partie, et leur origine ---------------------------------------
// Un petit côté du triangle de la preuve.
//   cote : "gauche" ou "droite" ;  nombre : sa longueur, en carreaux.
export function creerPetitCote(cote, nombre) {
  return creerValeurAdmise({
    symbole: cote === "gauche" ? "a" : "b",
    nom: "petit côté du triangle, à " + cote,
    nombre: nombre,
    unite: "carreaux",
    decimales: 0,
    detail: "Choisi par le concepteur du jeu. Les trois gestes de la preuve ne se servent pas de ce nombre."
  });
}

// L'aire du carré construit sur un petit côté.
//   valeurDuCote : la valeur créée par creerPetitCote.
export function creerAireDuCarre(valeurDuCote) {
  return creerValeurCalculee({
    symbole: valeurDuCote.symbole + "^{2}",
    nom: "aire du carré construit sur le côté " + valeurDuCote.symbole,
    nombre: valeurDuCote.nombre * valeurDuCote.nombre,
    unite: "carreaux",
    decimales: 0,
    detail: "Le côté multiplié par lui-même.",
    operation: valeurDuCote.symbole + "^{2} = " + valeurDuCote.symbole + " \\times " + valeurDuCote.symbole,
    parents: [valeurDuCote]
  });
}

// L'aire de la pièce qui bouge, à un instant d'un geste.
//   nombre : l'aire calculée par src/lib/euclide.js à partir des quatre coins de la pièce ;
//   cotes  : les deux petits côtés du triangle, dont dépendent ces coins.
export function creerAireDeLaPiece(nombre, cotes) {
  return creerValeurCalculee({
    symbole: "\\mathcal{A}",
    nom: "aire de la pièce qui bouge",
    nombre: nombre,
    unite: "carreaux",
    decimales: 0,
    detail: "Calculée par l'application à chaque instant, à partir des quatre coins de la pièce.",
    operation: null,
    parents: cotes
  });
}

// L'angle en M, dans le défi.
//   degres : l'angle, en degrés ;  pose : true si le point est posé sur le demi-cercle.
export function creerAngleDuDefi(degres, pose) {
  return creerValeurLue({
    symbole: "\\widehat{M}",
    nom: "angle au point M",
    nombre: degres,
    unite: "°",
    decimales: 0,
    detail: pose
      ? "Mesuré par l'application sur le dessin, au degré près. Le point est posé sur le demi-cercle."
      : "Mesuré par l'application sur le dessin, au degré près."
  });
}

// La somme des aires des deux petits carrés : ce que les deux rectangles remplissent.
//   aireGauche, aireDroite : les valeurs créées par creerAireDuCarre.
export function creerSommeDesCarres(aireGauche, aireDroite) {
  return creerValeurCalculee({
    symbole: "a^{2} + b^{2}",
    nom: "aire des deux petits carrés ensemble",
    nombre: aireGauche.nombre + aireDroite.nombre,
    unite: "carreaux",
    decimales: 0,
    detail: "Les deux rectangles remplissent le grand carré, sans trou et sans se recouvrir : leur somme est son aire.",
    operation: "a^{2} + b^{2}",
    parents: [aireGauche, aireDroite]
  });
}
