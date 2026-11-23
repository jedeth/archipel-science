/*
  STATION A1 — « LE FILM IMAGE PAR IMAGE » : LES DONNÉES
  ======================================================
  Tout ce que la station affiche et qui n'est pas du dessin : les valeurs du montage, les
  nombres lus sur le film, les questions, les textes. Les composants ne contiennent
  presque aucun texte : ils viennent le chercher ici.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 1. C'est un PROTOTYPE (23 novembre
  2026) : la première station du parcours analytique, codée pour essayer la forme
  « page de calcul + témoin » validée par Jérôme le 22 novembre 2026.

  UNE DIFFÉRENCE AVEC LE SCÉNARIO, à signaler : le tableau « mesure » du scénario donnait
  pour le film les nombres de la règle (4,750 ; 4,025 ; 2,897). Ici, le film montre la
  VRAIE masse (4,75 ; 4,03 ; 2,91, lus au centième de centimètre), et la règle ne fait que
  s'en approcher. C'est plus juste : c'est bien l'écart entre les deux qu'on veut voir.

  Règle du jeu respectée : les noms des notions (dérivée, équation différentielle)
  n'apparaissent qu'à la trouvaille. Avant, on dit « vitesse » et « changement de vitesse ».
*/
import {
  imagesDuFilm,
  imagesParLaRegle,
  vitesseEntre,
  coefficientDeLaRegle,
} from "../../lib/film.js";

import { formaterNombre } from "../../lib/valeurs.js";

// Écrit un nombre à la française, avec le VRAI signe moins (« − ») quand il est négatif.
// Le clavier donne un trait d'union (« - »), plus court ; dans toute la station on écrit
// le signe moins des livres, le même que dans les réponses proposées au joueur.
export function ecrire(nombre, decimales) {
  return formaterNombre(nombre, decimales).replace("-", "−");
}

// ---- Le montage -------------------------------------------------------------
export const RAIDEUR = 4;             // le ressort du jeu, en newtons par mètre (admise)
export const MASSE_EN_KG = 0.1;       // la masse du jeu : 100 g (admise)
export const PAS_DU_FILM = 0.05;      // vingt images par seconde : 0,05 s entre deux images
export const DEPART = 5;              // la masse est lâchée à 5 cm de sa position de repos
export const NOMBRE_D_IMAGES = 21;    // les images 0 à 20 : un aller-retour complet

const MONTAGE = { raideur: RAIDEUR, masseEnKg: MASSE_EN_KG, pas: PAS_DU_FILM, depart: DEPART };

// Le film : la position de la vraie masse à chaque image, en centimètres.
export const FILM = imagesDuFilm({ ...MONTAGE, nombre: NOMBRE_D_IMAGES });

// Ce qu'on lit sur la règle graduée du film : au centième de centimètre.
export function lecture(position) {
  return Math.round(position * 100) / 100;
}
export const LECTURES = FILM.map(lecture);      // 5 ; 4,75 ; 4,03 ; 2,91 ; 1,51…

// Le coefficient de la règle au pas du film : 1,9.
export const COEFFICIENT = coefficientDeLaRegle(RAIDEUR, MASSE_EN_KG, PAS_DU_FILM);

// Ce que donne la règle, en partant des deux premières images LUES sur le film.
export const REGLE = imagesParLaRegle({ ...MONTAGE, nombre: NOMBRE_D_IMAGES, premiere: LECTURES[1] });

// Les nombres des gestes à la main (calculés ici pour que les textes ne mentent pas ;
// donnees.test.js vérifie qu'ils valent bien ce que les textes annoncent).
export const VITESSE_0_1 = vitesseEntre(LECTURES[0], LECTURES[1], PAS_DU_FILM);     // −5,0 cm/s
export const VITESSE_1_2 = vitesseEntre(LECTURES[1], LECTURES[2], PAS_DU_FILM);     // −14,4 cm/s
export const CHANGEMENT = (VITESSE_1_2 - VITESSE_0_1) / PAS_DU_FILM;                // −188 cm/s par seconde
export const FORCE_A_L_IMAGE_1 = RAIDEUR * (LECTURES[1] / 100);                     // 0,19 N
export const MASSE_FOIS_CHANGEMENT = MASSE_EN_KG * (Math.abs(CHANGEMENT) / 100);    // 0,188 N

// Le nombre d'images que le joueur doit noter pendant la mesure : les images 0 à 3.
export const IMAGES_A_NOTER = 4;

// ---- Les étapes simples : un titre, des paragraphes, un bouton ---------------
export const TEXTES = {
  accroche: {
    consigne: "1768. Le mathématicien Leonhard Euler décrit une façon de suivre un mouvement pas à pas, sans en connaître la formule. Voici le film d'une masse lâchée au bout d'un ressort.",
    geste: "Fais défiler le film, image par image, jusqu'à l'image 5.",
    suite: "D'une image à l'autre, la masse ne se déplace pas toujours de la même distance. Y a-t-il une règle ?",
    bouton: "Regarder le montage",
  },
  montage: {
    consigne: "Le montage : la masse de 100 g du jeu, au bout du ressort de 4 N/m. On la lâche à 5 cm de sa position de repos.",
    paragraphes: [
      "Une caméra prend vingt images par seconde : il s'écoule 0,05 s d'une image à la suivante.",
      "Une règle graduée est posée sous la masse. Le film permet de la lire au centième de centimètre.",
      "Ce qu'on néglige : les frottements.",
    ],
    bouton: "Ouvrir le carnet",
  },
  carnet: {
    consigne: "Ton carnet : ce que tu apportes des épisodes déjà traversés.",
    paragraphes: [
      "De l'épisode 1 : le ressort tire en proportion de l'allongement. À 5 cm, il tire 0,20 N.",
      "De l'épisode 3 : un aller-retour de cette masse dure 0,99 s.",
      "Du cours de mathématiques : une vitesse moyenne est une distance divisée par une durée.",
    ],
    admis: "Ce qu'on admet dans toute cette île : la masse multipliée par le changement de sa vitesse en une seconde est égale à la force qui la tire. Les épisodes du jeu ne l'ont pas établi.",
    bouton: "Faire un pari",
  },
  trouvaille: {
    consigne: "La trouvaille.",
    paragraphes: [
      "Avec deux images qui se suivent, tu calcules la suivante. La règle n'est pas exacte, mais elle s'approche du film d'aussi près qu'on veut quand le pas rétrécit.",
      "Quand le pas devient très petit, la vitesse entre deux images devient une grandeur attachée à un instant : la DÉRIVÉE de la position. Le changement de vitesse devient la DÉRIVÉE SECONDE.",
      "La règle devient alors une égalité entre la position et sa dérivée seconde. On l'appelle une ÉQUATION DIFFÉRENTIELLE. Son inconnue n'est pas un nombre : c'est un mouvement entier.",
    ],
    formule: "m\\,\\ddot x = -k\\,x",
    legende: "Les deux points au-dessus de x se lisent « dérivée seconde de x ».",
    bouton: "Voir la carte souvenir",
  },
  carte: {
    consigne: "Ta carte souvenir : les quatre premières images du film, et la règle.",
    question: "« Vrai ou légende ? » Un calcul pas à pas n'est qu'une approximation grossière.",
    reponse: "Légende. À vingt images par seconde, la règle se trompe de 0,4 % sur la durée d'un aller-retour. C'est de cette façon que le jeu calcule tous ses mouvements.",
    bouton: "Aller à la porte",
  },
  porte: {
    consigne: "La porte.",
    paragraphes: [
      "La règle donne les images une à une. Existe-t-il une formule qui les donne toutes d'un coup ?",
      "C'est la question de la station suivante, « Le mouvement deviné ». Elle n'est pas encore construite.",
    ],
  },
};

// ---- Le pari ----------------------------------------------------------------
export const DEMANDE_DU_PARI =
  "Tu connais deux images qui se suivent. Peux-tu calculer la suivante sans regarder le film ?";
export const REPONSES_DU_PARI = [
  { id: "oui", texte: "Oui, exactement" },
  { id: "presque", texte: "Oui, mais seulement à peu près" },
  { id: "non", texte: "Non, il faut regarder le film" },
];
// Ce que la page rappellera, une fois la règle essayée.
export const RAPPEL_DU_PARI = {
  oui: "Ton pari : oui, exactement. La règle tombe très près du film, sans être exacte : l'écart se voit au bout de quelques images.",
  presque: "Ton pari : oui, mais à peu près. C'est ce que montre la règle : très près du film, et d'autant plus près que le pas est petit.",
  non: "Ton pari : non, il faut le film. La règle dit autre chose : deux images suffisent pour calculer la suivante, à très peu près.",
};

// ---- Les trois gestes à la main (format du composant Question) ---------------
export const QUESTION_VITESSE = {
  demande: "De l'image 0 à l'image 1, la masse passe de 5,00 cm à 4,75 cm en 0,05 s. Quelle est sa vitesse ?",
  bonne: "juste",
  reponses: [
    { id: "difference", texte: "−0,25 cm/s", commentaire: "−0,25, c'est la différence des deux positions, en centimètres. À cette vitesse, la masse mettrait vingt secondes à revenir au milieu ; le film la montre qui y arrive en un quart de seconde. Il reste à diviser par la durée." },
    { id: "juste", texte: "−5,0 cm/s", commentaire: "(4,75 − 5,00) ÷ 0,05 = −5,0 cm/s. Le signe moins dit que la masse revient vers le milieu." },
    { id: "signe", texte: "+5,0 cm/s", commentaire: "Avec un signe plus, la masse s'éloignerait du milieu. Le film la montre qui s'en rapproche : sa position diminue." },
  ],
};

export const QUESTION_CHANGEMENT = {
  demande: "D'un intervalle au suivant, la vitesse passe de −5,0 cm/s à −14,4 cm/s, en 0,05 s. De combien change-t-elle en une seconde ?",
  bonne: "juste",
  reponses: [
    { id: "juste", texte: "−188 cm/s", commentaire: "(−14,4 − (−5,0)) ÷ 0,05 = −188. À ce rythme, la vitesse changerait de 188 cm/s en une seconde, vers le milieu." },
    { id: "vingtieme", texte: "−9,4 cm/s", commentaire: "−9,4, c'est le changement en un vingtième de seconde. En une seconde entière, il est vingt fois plus grand." },
    { id: "somme", texte: "−388 cm/s", commentaire: "−388 viendrait de l'addition des deux vitesses. Un changement est une différence : la seconde vitesse moins la première." },
  ],
};

export const QUESTION_REGLE = {
  demande: "Avec l'image 0 (5,00 cm) et l'image 1 (4,75 cm), que donne la règle pour l'image 2 ?",
  bonne: "juste",
  reponses: [
    { id: "sansressort", texte: "4,500 cm", commentaire: "4,500 viendrait de 2 × 4,75 − 5,00 : la règle sans le ressort. La masse garderait la même vitesse, sans être tirée vers le milieu. Le film la montre déjà plus loin." },
    { id: "mauvaiseimage", texte: "4,275 cm", commentaire: "4,275 viendrait de 1,9 × 4,75 − 4,75. L'image d'avant n'est pas l'image 1 : c'est l'image 0, à 5,00 cm." },
    { id: "juste", texte: "4,025 cm", commentaire: "1,9 × 4,75 − 5,00 = 4,025. Le film dit 4,03 cm : la règle tombe à moins d'un dixième de millimètre." },
  ],
};

// ---- Les deux annonces avant Giac --------------------------------------------
// Une annonce : ce que le joueur attend, puis la commande envoyée à Giac.
// (Réponses de Giac relevées le 23 novembre 2026 : "h+2*t" puis "2*t".)
export const ANNONCE_DIFFERENCE = {
  demande: "Sur une fonction que tu connais, le carré. Entre l'instant t et l'instant t + h, il change de (t + h)² − t². Tu vas demander à Giac de diviser ce changement par h et de simplifier. Qu'attends-tu ?",
  reponses: [
    { id: "a", texte: "t + h" },
    { id: "b", texte: "h + 2t" },
    { id: "c", texte: "2t" },
  ],
  commande: "normal(((t+h)^2-t^2)/h)",
  cle: "giac-difference",
};
export const ANNONCE_LIMITE = {
  demande: "Et quand h devient aussi petit qu'on veut ? Tu vas demander à Giac la limite. Qu'attends-tu ?",
  reponses: [
    { id: "a", texte: "0" },
    { id: "b", texte: "h" },
    { id: "c", texte: "2t" },
  ],
  commande: "limit(((t+h)^2-t^2)/h,h=0)",
  cle: "giac-limite",
};

// ---- L'épreuve : changer le pas -----------------------------------------------
export const PAS_DE_L_EPREUVE = [0.025, 0.05, 0.1, 0.2, 0.3, 0.35];
// La durée de chaque essai de l'épreuve, en secondes : un peu plus de deux allers-retours.
export const DUREE_DE_L_ESSAI = 2.1;
// Le nombre de pas à essayer avant de pouvoir continuer (dont celui qui s'emballe).
export const ESSAIS_DEMANDES = 3;
