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
  positionVraie,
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

// ---- Le tableur de la station (ajout du 23 novembre 2026) -----------------------
// Jérôme a essayé le prototype : les calculs étaient à faire à côté, sur une calculatrice.
// Les trois gestes à la main se font maintenant dans un petit tableur : le joueur écrit la
// formule dans une case, puis la recopie vers le bas.
//
// Les décimales sont choisies pour qu'une valeur fausse (−0,25 ; −9,4) s'affiche telle
// quelle dans sa case, sans être arrondie.
//
// La grille : une ligne par image du film. L'image 0 est sur la ligne 2 (la ligne 1 est
// celle des titres, comme dans un tableur ordinaire).
export const COLONNES = [
  { lettre: "A", titre: "image", unite: "", decimales: 0 },
  { lettre: "B", titre: "position", unite: "cm", decimales: 2 },
  { lettre: "C", titre: "vitesse", unite: "cm/s", decimales: 2 },
  { lettre: "D", titre: "changement", unite: "cm/s²", decimales: 1 },
  { lettre: "E", titre: "règle", unite: "cm", decimales: 3 },
];
export const PREMIERE_LIGNE = 2;
export const DERNIERE_LIGNE = PREMIERE_LIGNE + NOMBRE_D_IMAGES - 1;      // la ligne 22 : l'image 20

// La ligne du tableur où se trouve l'image numéro n.
export function ligneDeLImage(n) {
  return n + PREMIERE_LIGNE;
}

// La feuille au début de l'étape « page » : les numéros des images (colonne A), les
// positions lues sur le film (colonne B), et les deux premières images de la colonne
// « règle » (E2 et E3), dont la règle a besoin pour démarrer.
export function feuilleDeDepart() {
  const feuille = {};
  for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) {
    feuille["A" + ligneDeLImage(n)] = String(n);
    feuille["B" + ligneDeLImage(n)] = ecrire(LECTURES[n], 2);
  }
  feuille.E2 = feuille.B2;
  feuille.E3 = feuille.B3;
  return feuille;
}

// Les trois cases que le joueur doit remplir, une par scène :
//   cellule      : la case où écrire la formule ;
//   attendue     : la valeur que donne la bonne formule ;
//   finDeRecopie : la dernière ligne jusqu'où la recopier.
export const CIBLES = {
  vitesse: { cellule: "C2", colonne: "C", attendue: VITESSE_0_1, finDeRecopie: DERNIERE_LIGNE - 1 },
  changement: { cellule: "D2", colonne: "D", attendue: CHANGEMENT, finDeRecopie: DERNIERE_LIGNE - 2 },
  regle: { cellule: "E4", colonne: "E", attendue: COEFFICIENT * LECTURES[1] - LECTURES[0], finDeRecopie: DERNIERE_LIGNE },
};

// Les consignes des trois scènes du tableur.
export const CONSIGNES_DU_TABLEUR = {
  vitesse: "Dans la case C2, écris la vitesse de la masse entre l'image 0 et l'image 1 : son changement de position, divisé par la durée, 0,05 s. Touche C2, puis « Modifier ». Une formule commence par =.",
  recopieVitesse: "Ta formule est dans C2. Recopie-la vers le bas : elle calculera la vitesse entre chaque image et la suivante.",
  changement: "La vitesse change, elle aussi, d'une ligne à la suivante. Dans la case D2, écris de combien elle change en une seconde : le changement de vitesse, divisé par 0,05 s.",
  recopieChangement: "Recopie D2 vers le bas.",
  regle: "La colonne E part des deux premières images, 5,00 et 4,75. Dans la case E4, écris la règle : 1,9 fois l'image d'avant, moins l'image d'encore avant. Puis recopie E4 vers le bas, et branche la colonne sur le film.",
};

// Deux nombres sont-ils égaux « à très peu près » ? (Un ordinateur calcule avec de
// minuscules erreurs d'arrondi : −5 peut sortir sous la forme −4,999999999.)
function presque(a, b) {
  return Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
}

// Ce qu'on dit quand la case affiche une erreur ou reste vide ; null si elle contient un nombre.
function messageSansNombre(valeur, cellule) {
  if (valeur === null || valeur === undefined) return "La case " + cellule + " est vide.";
  if (valeur === "#?") return "La formule n'est pas comprise. Vérifie qu'elle commence par =, et que chaque parenthèse ouverte est refermée.";
  if (valeur === "#VIDE") return "La formule cite une case où rien n'est écrit.";
  if (valeur === "#DIV/0") return "La formule divise par zéro.";
  if (valeur === "#CYCLE") return "La formule cite sa propre case.";
  return null;
}

// LES DIAGNOSTICS. Chacun reçoit ce que vaut la case du joueur et rend
// { juste: true ou false, texte: ce qu'on lui dit }. Une valeur fausse n'est pas punie :
// le texte dit ce qu'elle voudrait dire pour la masse.
export function diagnosticDeLaVitesse(valeur) {
  const sansNombre = messageSansNombre(valeur, "C2");
  if (sansNombre !== null) return { juste: false, texte: sansNombre };
  if (presque(valeur, VITESSE_0_1)) return { juste: true, texte: "(4,75 − 5,00) ÷ 0,05 = −5,0 cm/s. Le signe moins dit que la masse revient vers le milieu." };
  if (presque(valeur, LECTURES[1] - LECTURES[0])) return { juste: false, texte: "−0,25, c'est la différence des deux positions, en centimètres. À cette vitesse, la masse mettrait vingt secondes à revenir au milieu ; le film la montre qui y arrive en un quart de seconde. Il reste à diviser par la durée." };
  if (presque(valeur, -VITESSE_0_1)) return { juste: false, texte: "Avec un signe plus, la masse s'éloignerait du milieu. Le film la montre qui s'en rapproche : c'est la position d'après (B3) moins la position d'avant (B2)." };
  return { juste: false, texte: "Ta case vaut " + ecrire(valeur, 3) + ". Une vitesse est le changement de position, B3 moins B2, divisé par la durée, 0,05 s." };
}

export function diagnosticDuChangement(valeur) {
  const sansNombre = messageSansNombre(valeur, "D2");
  if (sansNombre !== null) return { juste: false, texte: sansNombre };
  if (presque(valeur, CHANGEMENT)) return { juste: true, texte: "(−14,4 − (−5,0)) ÷ 0,05 = −188. À ce rythme, la vitesse changerait de 188 cm/s en une seconde, vers le milieu." };
  if (presque(valeur, VITESSE_1_2 - VITESSE_0_1)) return { juste: false, texte: "−9,4, c'est le changement en un vingtième de seconde. En une seconde entière, il est vingt fois plus grand : il reste à diviser par 0,05." };
  if (presque(valeur, (VITESSE_1_2 + VITESSE_0_1) / PAS_DU_FILM)) return { juste: false, texte: "−388 vient de l'addition des deux vitesses. Un changement est une différence : la vitesse d'après (C3) moins la vitesse d'avant (C2)." };
  if (presque(valeur, -CHANGEMENT)) return { juste: false, texte: "Avec un signe plus, la masse serait poussée loin du milieu, de plus en plus vite. C'est la vitesse d'après (C3) moins la vitesse d'avant (C2)." };
  return { juste: false, texte: "Ta case vaut " + ecrire(valeur, 3) + ". C'est le même geste que pour la vitesse, fait sur les vitesses : C3 moins C2, divisé par 0,05 s." };
}

export function diagnosticDeLaRegle(valeur) {
  const sansNombre = messageSansNombre(valeur, "E4");
  if (sansNombre !== null) return { juste: false, texte: sansNombre };
  if (presque(valeur, CIBLES.regle.attendue)) return { juste: true, texte: "1,9 × 4,75 − 5,00 = 4,025. Le film dit 4,03 cm : la règle tombe à moins d'un dixième de millimètre." };
  if (presque(valeur, 2 * LECTURES[1] - LECTURES[0])) return { juste: false, texte: "4,500 vient de 2 × E3 − E2 : la règle sans le ressort. Recopie-la et branche-la sur le film pour voir ce qu'elle fait faire au témoin." };
  if (presque(valeur, COEFFICIENT * LECTURES[1] - LECTURES[1])) return { juste: false, texte: "4,275 vient de 1,9 × E3 − E3. L'image d'encore avant est dans la case E2." };
  return { juste: false, texte: "Ta case vaut " + ecrire(valeur, 3) + ". La règle : 1,9 × E3 − E2. Tu peux aussi la recopier et la brancher sur le film, pour voir ce qu'elle fait faire au témoin." };
}

// L'écart, en centimètres, au-delà duquel on dit que le témoin a quitté la masse : 1 mm.
export const TOLERANCE_DU_TEMOIN = 0.1;

// La première image où une colonne de positions s'écarte du film de plus que la tolérance.
// Rend le numéro de l'image, ou null si la colonne suit le film jusqu'au bout.
export function premiereImageEcartee(positions) {
  for (let n = 0; n < positions.length; n = n + 1) {
    if (Math.abs(positions[n] - FILM[n]) > TOLERANCE_DU_TEMOIN) return n;
  }
  return null;
}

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

// ---- Le graphique (ajout du 23 novembre 2026) ---------------------------------
// Jérôme a proposé d'associer au tableur une représentation graphique des points obtenus
// par le calcul des petits pas. Le graphique se nourrit du tableur : en abscisse le temps,
// en ordonnée une colonne (ou deux). Le dessin est dans src/composants/NuageDePoints.svelte.

// Les CADRES des graphiques : ils sont fixes, pour que le dessin ne saute pas quand un
// nombre change. { xMin, xMax, yMin, yMax }.
//   - les positions : de 0 à 1 s (les images 0 à 20), de −6 à 6 cm ;
//   - les vitesses : la plus grande vaut environ 32 cm/s, le cadre va de −40 à 40 ;
//   - l'épreuve : toute la durée d'un essai.
export const CADRE_DES_POSITIONS = { xMin: 0, xMax: (NOMBRE_D_IMAGES - 1) * PAS_DU_FILM, yMin: -6, yMax: 6 };
export const CADRE_DES_VITESSES = { xMin: 0, xMax: (NOMBRE_D_IMAGES - 1) * PAS_DU_FILM, yMin: -40, yMax: 40 };
export const CADRE_DE_L_EPREUVE = { xMin: 0, xMax: DUREE_DE_L_ESSAI, yMin: -6, yMax: 6 };

// Les points d'une colonne du tableur : pour chaque ligne qui contient un nombre, un point
// { x: l'instant, y: le nombre }.
//   valeurs  : ce que valent les cases (rendu par calculerLaFeuille) ;
//   lettre   : la lettre de la colonne ("B", "C", "E") ;
//   decalage : 0 si le nombre est attaché à une image (une position) ;
//              0,5 s'il est attaché à l'intervalle entre l'image et la suivante (une
//              vitesse) : on le place alors au milieu de l'intervalle.
export function pointsDeLaColonne(valeurs, lettre, decalage = 0) {
  const points = [];
  for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) {
    const valeur = valeurs[lettre + ligneDeLImage(n)];
    if (typeof valeur === "number") {
      points.push({ x: (n + decalage) * PAS_DU_FILM, y: valeur });
    }
  }
  return points;
}

// Ramène le numéro d'une ligne du tableur à un numéro d'image permis : entre 0 et « dernier ».
// (Si aucune case n'est choisie, ligne vaut null : on prend l'image 0.)
function imageDeLaLigne(ligne, dernier) {
  const n = ligne === null ? 0 : ligne - PREMIERE_LIGNE;
  return Math.max(0, Math.min(dernier, n));
}

// LE SEGMENT DE LA VITESSE : il relie, sur le graphique des positions, l'image de la ligne
// choisie à l'image suivante. Sa pente est la vitesse entre ces deux images.
//   valeurs : ce que valent les cases ; ligne : la ligne de la case choisie (2 pour l'image 0).
// Rend { de, a, etiquette }, comme l'attend le composant NuageDePoints.
// L'étiquette donne les deux ingrédients (le changement de position et la durée). La pente
// elle-même n'est écrite qu'une fois que le joueur a mis un nombre dans la case de la
// vitesse : sinon le graphique ferait le calcul à sa place.
export function segmentDeLaVitesse(valeurs, ligne) {
  const n = imageDeLaLigne(ligne, NOMBRE_D_IMAGES - 2);         // la dernière image n'a pas de suivante
  const avant = valeurs["B" + ligneDeLImage(n)];
  const apres = valeurs["B" + ligneDeLImage(n + 1)];
  if (typeof avant !== "number" || typeof apres !== "number") return null;
  let etiquette = "de l'image " + n + " à l'image " + (n + 1) + " : " +
    ecrire(apres - avant, 2) + " cm en " + ecrire(PAS_DU_FILM, 2) + " s";
  if (typeof valeurs["C" + ligneDeLImage(n)] === "number") {
    etiquette = etiquette + " ; pente du segment : " + ecrire((apres - avant) / PAS_DU_FILM, 2) + " cm/s";
  }
  return {
    de: { x: n * PAS_DU_FILM, y: avant },
    a: { x: (n + 1) * PAS_DU_FILM, y: apres },
    etiquette: etiquette,
  };
}

// LE SEGMENT DU CHANGEMENT : il relie, sur le graphique des vitesses, la vitesse de la ligne
// choisie à la vitesse de la ligne suivante. Sa pente est le changement de vitesse en une
// seconde. Même principe que le segment de la vitesse.
export function segmentDuChangement(valeurs, ligne) {
  const n = imageDeLaLigne(ligne, NOMBRE_D_IMAGES - 3);         // il faut deux vitesses : trois images
  const avant = valeurs["C" + ligneDeLImage(n)];
  const apres = valeurs["C" + ligneDeLImage(n + 1)];
  if (typeof avant !== "number" || typeof apres !== "number") return null;
  let etiquette = "de la ligne " + ligneDeLImage(n) + " à la ligne " + ligneDeLImage(n + 1) + " : " +
    ecrire(apres - avant, 2) + " cm/s en " + ecrire(PAS_DU_FILM, 2) + " s";
  if (typeof valeurs["D" + ligneDeLImage(n)] === "number") {
    etiquette = etiquette + " ; pente du segment : " + ecrire((apres - avant) / PAS_DU_FILM, 1) + " cm/s²";
  }
  return {
    de: { x: (n + 0.5) * PAS_DU_FILM, y: avant },
    a: { x: (n + 1.5) * PAS_DU_FILM, y: apres },
    etiquette: etiquette,
  };
}

// Pour l'épreuve : les points de la vraie masse, toutes les 0,05 s, sur toute la durée
// d'un essai. Et les points que donne la règle au pas choisi, jusqu'à l'instant « jusqua ».
export const POINTS_DE_LA_MASSE = Array.from(
  { length: Math.floor(DUREE_DE_L_ESSAI / PAS_DU_FILM + 1e-9) + 1 },
  (rien, n) => ({ x: n * PAS_DU_FILM, y: positionVraie(RAIDEUR, MASSE_EN_KG, DEPART, n * PAS_DU_FILM) })
);
//   images : les positions calculées par la règle (la première est à l'instant 0) ;
//   pas    : la durée entre deux images, en secondes ;
//   jusqua : on ne garde que les points dont l'instant ne dépasse pas cette valeur.
export function pointsDeLaRegle(images, pas, jusqua) {
  return images
    .map((position, n) => ({ x: n * pas, y: position }))
    .filter((point) => point.x <= jusqua + 1e-9);
}

// Les textes du graphique, scène par scène : le titre de l'axe vertical, les noms des
// séries dans la légende, la note écrite sous le dessin, et la description que lit un
// lecteur d'écran. Le rouge est la couleur du segment ; les ronds pleins sont ce qui est
// lu sur le film, les anneaux ce que donne une règle.
export const TEXTES_DU_GRAPHIQUE = {
  axeDuTemps: "temps (s)",
  vitesse: {
    axe: "position (cm)",
    film: "le film (colonne B)",
    note: "Touche une ligne du tableur : le segment rouge relie son image à la suivante. Plus il penche, plus la masse va vite.",
    description: "Les positions lues sur le film, en fonction du temps. Un segment relie l'image de la ligne choisie à la suivante.",
  },
  changement: {
    axe: "vitesse (cm/s)",
    vitesses: "tes vitesses (colonne C)",
    note: "Chaque vitesse est placée au milieu de ses deux images. Le segment rouge relie celle de la ligne choisie à la suivante.",
    description: "Les vitesses de la colonne C, en fonction du temps. Un segment relie la vitesse de la ligne choisie à la suivante.",
  },
  regle: {
    axe: "position (cm)",
    film: "le film (colonne B)",
    colonne: "ta règle (colonne E)",
    note: "Les anneaux sont les nombres de ta colonne E. Une règle qui suit le film pose chaque anneau sur son rond.",
    noteBranchee: "Le trait pointillé marque l'image affichée sur le film.",
    description: "Les positions du film et les nombres de la colonne E, en fonction du temps.",
  },
  epreuve: {
    axe: "position (cm)",
    masse: "la masse, toutes les 0,05 s",
    regle: "la règle, au pas choisi",
    note: "Entre deux anneaux, la règle ne dit rien : le trait qui les relie n'est là que pour l'œil.",
    description: "La position de la masse et les images calculées par la règle au pas choisi, en fonction du temps.",
  },
};
