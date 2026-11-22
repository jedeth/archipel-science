/*
  ÉPISODE M5 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la mesure, cinquième épisode : « La table des cordes ». Le scénario est dans
  LIGNE-MESURE.md, section 7. Ce fichier réunit tout ce que le concepteur a choisi : les
  nombres, les questions, les phrases « ce qu'on admet », et l'origine de chaque valeur.
  Changer un réglage de l'épisode, c'est changer une ligne ici.

  LES MOTS. Les noms des notions (sinus, cosinus, tangente, trigonométrie) n'apparaissent
  qu'à la trouvaille. Avant, on parle de « corde », de « demi-corde », et de trois rapports
  de côtés : « en face ÷ grand côté », « à côté ÷ grand côté », « en face ÷ à côté ».
  UNE EXCEPTION, dans la formule : les touches de la calculatrice, sin et tan, sont écrites
  telles qu'on les lit sur l'appareil. Leurs noms entiers et leur histoire attendent la
  trouvaille.

  LES ORIGINES DES VALEURS :
    - LUES      : l'angle ouvert sur le cercle, l'angle de visée de l'arbre, les mesures
                  que le joueur tape « chez soi » ;
    - ADMISES   : le rayon du cercle (3438, celui de la table reconstituée d'Hipparque),
                  la distance de l'arbre et la hauteur des yeux (données par l'énoncé) ;
    - CALCULÉES : les cordes de la table, les rapports de côtés, la hauteur de l'arbre.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import { corde, demiCorde, distanceAuCentre, hauteurAuDessusDesYeux, angleDeVisee } from "../../lib/cordes.js";

// ---- Le cercle d'Hipparque -----------------------------------------------------------------
// Le rayon : 3438. Le tour du cercle est partagé en 360 degrés de 60 minutes, soit 21 600
// minutes ; mesuré avec la même unité, le rayon vaut 21 600 ÷ (2 × π), à peu près 3438.
export const RAYON = 3438;
// Le pas de la table : une ligne tous les 7,5° (un quarante-huitième de tour).
export const PAS_DE_LA_TABLE = 7.5;

// ---- Étape 1 : l'accroche ------------------------------------------------------------------
// La distance de la Lune, en rayons de la Terre : ce qu'Hipparque trouve, et la valeur
// d'aujourd'hui (voir histoire.js pour les sources et pour l'écart avec le scénario).
export const LUNE_SELON_HIPPARQUE = { min: 62, max: 73 };
export const LUNE_AUJOURD_HUI = 60;

export const ADMIS_DE_L_ACCROCHE = [
  "Le livre d'Hipparque sur les distances est perdu. Ses nombres sont rapportés par des auteurs venus après lui, et ils ne sont pas tous d'accord.",
  "« Environ 60 » est une moyenne : la Lune s'approche et s'éloigne un peu au cours du mois.",
  "Sur le dessin, la Terre et la Lune sont à l'échelle de leur distance. La Lune y est dessinée un peu trop grosse, pour qu'on la voie."
];

// ---- Étape 2 : le dispositif ---------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Le cercle est parfait, et la corde est un trait droit, sans épaisseur.",
  "Le rayon mesure 3438 : c'est le nombre de la table reconstituée d'Hipparque. Son unité est la minute, la soixantième partie d'un degré, reportée sur le tour du cercle.",
  "L'angle se règle de 7,5° en 7,5° : c'est le pas de la table."
];

// ---- Étape 3 : l'échauffement --------------------------------------------------------------
// Trois questions, au format du composant partagé src/composants/Echauffement.svelte.
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    situation: "Une roue a un rayon de 3 m. Le tour d'un cercle vaut 2 × π × le rayon, et π vaut à peu près 3,14.",
    demande: "Quelle longueur fait le tour de la roue ?",
    bonne: "18,85",
    reponses: [
      { id: "9,42", texte: "9,42 m", commentaire: "9,42, c'est π × 3 : la moitié du tour. Il faut le diamètre, deux fois le rayon." },
      { id: "18,85", texte: "18,85 m", commentaire: "Oui : 2 × 3,14 × 3 = 18,84, et un peu plus avec un π plus précis. Le tour d'un cercle grandit comme son rayon." },
      { id: "28,27", texte: "28,27 m", commentaire: "28,27, c'est π × 3 × 3 : l'aire du disque, en mètres carrés. Le tour, lui, est une longueur." }
    ]
  },
  {
    situation: "Dans un cercle, deux rayons font entre eux un angle de 60°. Une corde joint leurs deux bouts.",
    demande: "Cette corde est-elle plus courte que le rayon, aussi longue, ou plus longue ?",
    bonne: "egale",
    reponses: [
      { id: "courte", texte: "Plus courte", commentaire: "Le triangle formé par les deux rayons et la corde a deux côtés égaux et un angle de 60° entre eux. Ses deux autres angles se partagent 120° : 60° chacun." },
      { id: "egale", texte: "Aussi longue", commentaire: "Oui : le triangle a deux côtés égaux et un angle de 60° entre eux. Ses trois angles valent donc 60°, et ses trois côtés sont égaux." },
      { id: "longue", texte: "Plus longue", commentaire: "Le triangle formé par les deux rayons et la corde a deux côtés égaux et un angle de 60° entre eux. Ses deux autres angles se partagent 120° : 60° chacun." }
    ]
  },
  {
    situation: "Un triangle a un angle droit. Ses deux petits côtés mesurent 3 cm et 4 cm.",
    demande: "Combien mesure son grand côté ?",
    bonne: "5",
    reponses: [
      { id: "5", texte: "5 cm", commentaire: "Oui : 3 × 3 + 4 × 4 = 25, et 25 = 5 × 5. C'est le théorème de la tablette." },
      { id: "7", texte: "7 cm", commentaire: "7, c'est 3 + 4. Mais le grand côté va tout droit : il est plus court que le détour par les deux autres." },
      { id: "12", texte: "12 cm", commentaire: "12, c'est 3 × 4. Le grand côté ne peut pas être plus long que les deux autres mis bout à bout : 7 cm." }
    ]
  }
];

// ---- Étape 4 : le pari ---------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "double", texte: "Oui : elle double aussi" },
  { id: "moins", texte: "Non : elle fait moins que doubler" },
  { id: "plus", texte: "Non : elle fait plus que doubler" }
];
export const RAPPEL_DU_PARI = {
  double: "Ton pari : la corde double avec l'angle. La table dit non : à 120°, elle vaut 5954,8 et non 6876.",
  moins: "Ton pari : la corde fait moins que doubler. C'est ce que dit la table.",
  plus: "Ton pari : la corde fait plus que doubler. La table dit le contraire : elle fait moins."
};

// ---- Étape 5 : la table --------------------------------------------------------------------
// Les trois angles que le joueur doit relever : chacun est le double du précédent.
export const ANGLES_A_RELEVER = [30, 60, 120];

export const ADMIS_DE_LA_TABLE = [
  "Les cordes sont calculées par l'application. Hipparque les calculait à la main, de proche en proche, à partir des cordes de 60° et de 90°.",
  "La table d'Hipparque est perdue. Celle-ci est une reconstitution : son pas de 7,5° et son rayon de 3438 sont ceux que des historiens ont retrouvés dans ses calculs.",
  "Les cordes sont écrites avec un chiffre après la virgule ; la table ancienne ne donnait que des nombres entiers."
];

// ---- Étape 6 : la demi-corde ---------------------------------------------------------------
// Les deux tailles de cercle : celui d'Hipparque, et celui de Ptolémée, trois siècles plus tard.
export const RAYONS_A_COMPARER = [3438, 60];
// L'angle au centre montré au départ, et ses bornes (le triangle doit rester lisible).
export const ANGLE_DE_DEPART = 75;
export const ANGLE_MIN = 30;
export const ANGLE_MAX = 150;

export const QUESTION_DU_RAPPORT = {
  demande: "Quand le cercle change de taille, que devient le rapport « demi-corde ÷ rayon » ?",
  bonne: "pareil",
  reponses: [
    { id: "grandit", texte: "Il grandit avec le cercle", commentaire: "Regarde les nombres : la demi-corde et le rayon changent tous les deux, mais leur rapport reste le même." },
    { id: "pareil", texte: "Il ne change pas", commentaire: "Oui. Un petit cercle et un grand donnent deux triangles de même forme : leurs côtés gardent le même rapport (épisode M2). Ce rapport ne dépend que de l'angle." },
    { id: "diminue", texte: "Il diminue quand le cercle grandit", commentaire: "Regarde les nombres : la demi-corde et le rayon changent tous les deux, mais leur rapport reste le même." }
  ]
};

export const ADMIS_DE_LA_DEMI_CORDE = [
  "Le rayon qui passe par le milieu de la corde lui est perpendiculaire : on l'admet ici.",
  "Deux triangles qui ont les mêmes angles ont des côtés qui gardent le même rapport : c'est ce qui était admis dans l'épisode M2.",
  "Les rapports sont écrits avec trois chiffres après la virgule : ils sont arrondis."
];

// ---- Étape 7 : la formule ------------------------------------------------------------------
// Les lignes de la table que le joueur peut faire recalculer par Giac.
export const LIGNES_A_RECALCULER = [30, 60, 120];

// L'égalité de départ, puis le geste qui isole h (composant GestesGuides, src/episodes/ep5b).
export const DEPART_DE_LA_TANGENTE = "\\tan(\\alpha) = \\dfrac{h}{d}";
export const GESTE_POUR_ISOLER_H = [
  {
    latex: "h = d \\times \\tan(\\alpha)",
    question: "h est divisé par d. Quel geste le laisse seul ?",
    gestes: [
      { texte: "Diviser les deux membres par d", consequence: "h serait divisé deux fois par d : il s'enfoncerait au lieu de sortir." },
      { texte: "Multiplier les deux membres par d", bon: true,
        verifications: [["(d*tan(a))-(h)", "d*((tan(a))-(h/d))"]],
        explication: "Permis : d n'est pas nul, on n'est pas au pied de l'arbre. d quitte le bas à droite et arrive à gauche." },
      { texte: "Retrancher d aux deux membres", consequence: "d ne s'ajoute pas à h : il le divise. Le retrancher ne le fait pas partir." }
    ]
  }
];

export const ADMIS_DE_LA_FORMULE = [
  "sin et tan sont les touches de la calculatrice pour deux des trois rapports. Giac les connaît aussi.",
  "Giac compte les angles en radians : un demi-tour y vaut π. L'application fait la conversion.",
  "Giac donne dix chiffres après la virgule. La table n'en gardait qu'un : les deux nombres sont les mêmes, à l'arrondi près."
];

// ---- Étape 8 : le défi ---------------------------------------------------------------------
// Un arbre, vu depuis le sol. Les longueurs sont en mètres.
//   distance : du joueur au pied de l'arbre ;  yeux : la hauteur de ses yeux ;
//   cime : la hauteur de la cime AU-DESSUS DES YEUX (14 m : vue sous 35° à 20 m, à très peu près).
export const ARBRE = { distance: 20, yeux: 1.5, cime: 14 };
// L'angle de visée : ses bornes, son départ, et l'angle juste (arrondi au degré).
export const VISEE_MIN = 0;
export const VISEE_MAX = 50;
export const VISEE_DE_DEPART = 10;
export const VISEE_JUSTE = Math.round(angleDeVisee(ARBRE.distance, ARBRE.cime));     // 35°

export const QUESTION_DES_YEUX = {
  demande: "L'arbre calculé (en pointillés) est plus court que le vrai. D'où vient l'écart ?",
  bonne: "yeux",
  reponses: [
    { id: "angle", texte: "L'angle est mal mesuré", commentaire: "La ligne de visée passe bien par la cime : l'angle est bon. Regarde plutôt d'où part cette ligne." },
    { id: "yeux", texte: "La visée part des yeux, pas du sol", commentaire: "Oui : le triangle a son coin à la hauteur de tes yeux. Sa hauteur se compte depuis là, pas depuis le sol." },
    { id: "distance", texte: "La distance est trop courte", commentaire: "La distance est bien de 20 m. Regarde plutôt d'où part la ligne de visée." }
  ]
};

export const ADMIS_DU_DEFI = [
  "Ici, le sol est plat et l'arbre est vertical.",
  "L'angle est lu au degré près. Un degré d'erreur change la hauteur d'environ un demi-mètre.",
  "La distance jusqu'au pied de l'arbre se mesure au sol, en marchant ou avec un décamètre."
];

// L'exemple proposé « chez soi » à qui n'a rien à mesurer : un immeuble.
export const EXEMPLE_CHEZ_SOI = { distance: 30, angle: 40, yeux: 1.6 };

// ---- Étape 11 : la porte -------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "table", texte: "Non : il faudra toujours une table, de plus en plus fine" },
  { id: "regle", texte: "Oui : une règle de calcul, qui vaut pour tous les angles" },
  { id: "mesure", texte: "Non : il faut mesurer chaque fois" }
];

// =============================================================================================
// LES VALEURS, ET LEUR ORIGINE
// =============================================================================================

// Le rayon du cercle. « nombre » : 3438 par défaut, ou 60 pour le cercle de Ptolémée.
export function creerRayon(nombre = RAYON) {
  return creerValeurAdmise({
    symbole: "R",
    nom: "rayon du cercle",
    nombre: nombre,
    unite: "",
    decimales: 0,
    detail: nombre === RAYON
      ? "C'est le rayon de la table reconstituée d'Hipparque : le tour du cercle compté en minutes d'angle (21 600), divisé par 2 × π."
      : "C'est le rayon de la table de Ptolémée, trois siècles après Hipparque."
  });
}

// L'angle au centre, entre les deux rayons.
export function creerAngle(degres) {
  return creerValeurLue({
    symbole: "\\alpha",
    nom: "angle au centre, entre les deux rayons",
    nombre: degres,
    unite: "°",
    decimales: Number.isInteger(degres) ? 0 : 1,      // 7,5° s'écrit avec un chiffre après la virgule
    detail: "Lu sur le rapporteur, de 7,5° en 7,5°."
  });
}

// La corde, pour un angle et un rayon donnés (deux valeurs).
export function creerCorde(angle, rayon) {
  return creerValeurCalculee({
    symbole: "c",
    nom: "longueur de la corde",
    nombre: corde(angle.nombre, rayon.nombre),
    unite: "",
    decimales: 1,
    detail: "Calculée par l'application, pour cet angle et ce rayon. Elle est dans la même unité que le rayon.",
    parents: [angle, rayon]
  });
}

// La demi-corde, et la distance du centre au milieu de la corde.
export function creerDemiCorde(angle, rayon) {
  return creerValeurCalculee({
    symbole: "m",
    nom: "demi-corde : le côté en face de l'angle du triangle",
    nombre: demiCorde(angle.nombre, rayon.nombre),
    unite: "",
    decimales: 1,
    detail: "La moitié de la corde.",
    operation: "m = \\dfrac{c}{2}",
    parents: [angle, rayon]
  });
}
export function creerDistanceAuCentre(angle, rayon) {
  return creerValeurCalculee({
    symbole: "p",
    nom: "distance du centre au milieu de la corde : le côté à côté de l'angle",
    nombre: distanceAuCentre(angle.nombre, rayon.nombre),
    unite: "",
    decimales: 1,
    detail: "Calculée par l'application, avec le théorème de l'épisode M1 : le rayon est le grand côté, la demi-corde un petit côté.",
    operation: "p = \\sqrt{R^{2} - m^{2}}",
    parents: [angle, rayon]
  });
}

// Un rapport de deux côtés du triangle.
//   symbole : comment l'écrire (une fraction, par exemple m sur R) ;  nom : ce qu'il compare ;
//   haut, bas : les deux valeurs divisées.
export function creerRapport(symbole, nom, haut, bas) {
  return creerValeurCalculee({
    symbole: symbole,
    nom: nom,
    nombre: haut.nombre / bas.nombre,
    unite: "",
    decimales: 3,
    detail: "Un côté du triangle divisé par un autre. Le résultat n'a pas d'unité, et il est arrondi au millième.",
    parents: [haut, bas]
  });
}

// ---- Le défi -------------------------------------------------------------------------------
export function creerDistanceDeLArbre(metres, tapee = false) {
  const description = {
    symbole: "d",
    nom: "distance jusqu'au pied de ce qu'on mesure",
    nombre: metres,
    unite: "m",
    decimales: 1,
    detail: tapee ? "Mesurée et tapée par toi." : "Donnée par l'énoncé du défi."
  };
  return tapee ? creerValeurLue(description) : creerValeurAdmise(description);
}

export function creerAngleDeVisee(degres, tapee = false) {
  return creerValeurLue({
    symbole: "\\alpha",
    nom: "angle de visée, au-dessus de l'horizontale",
    nombre: degres,
    unite: "°",
    decimales: 0,
    detail: tapee ? "Mesuré et tapé par toi." : "Lu sur le viseur, au degré près."
  });
}

export function creerHauteurDesYeux(metres, tapee = false) {
  const description = {
    symbole: "y",
    nom: "hauteur des yeux au-dessus du sol",
    nombre: metres,
    unite: "m",
    decimales: 2,
    detail: tapee ? "Mesurée et tapée par toi." : "Donnée par l'énoncé du défi."
  };
  return tapee ? creerValeurLue(description) : creerValeurAdmise(description);
}

// La hauteur de la cime au-dessus des yeux.
//   nombre : le résultat rendu par Giac, en mètres.
export function creerHauteurVisee(nombre, distance, angle) {
  return creerValeurCalculee({
    symbole: "h",
    nom: "hauteur au-dessus des yeux",
    nombre: nombre,
    unite: "m",
    decimales: 2,
    detail: "Calculée par Giac : la distance multipliée par le rapport « en face ÷ à côté » de l'angle de visée.",
    operation: "h = d \\times \\tan(\\alpha)",
    parents: [distance, angle]
  });
}

// La hauteur entière : au-dessus des yeux, plus la hauteur des yeux.
export function creerHauteurEntiere(hauteurVisee, yeux) {
  return creerValeurCalculee({
    symbole: "H",
    nom: "hauteur entière, depuis le sol",
    nombre: hauteurVisee.nombre + yeux.nombre,
    unite: "m",
    decimales: 2,
    detail: "La hauteur au-dessus des yeux, plus la hauteur des yeux.",
    operation: "H = h + y",
    parents: [hauteurVisee, yeux]
  });
}

// Ce que change un degré d'erreur sur l'angle, pour l'arbre du défi : environ 0,53 m.
export const ECART_POUR_UN_DEGRE = hauteurAuDessusDesYeux(ARBRE.distance, VISEE_JUSTE + 1) - hauteurAuDessusDesYeux(ARBRE.distance, VISEE_JUSTE);
