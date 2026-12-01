/*
  L'AIR QUI APPUIE
  ================
  Les calculs de l'île « Le poids de l'air » : avec quelle force l'air appuie sur une surface,
  et combien pèse l'eau d'un verre. Aucun dessin ici : seulement des nombres, vérifiés par
  pression.test.js. (Le fichier voisin air.js sert à la ligne de la vague : la vitesse du son.)

  L'IDÉE. L'air qui nous entoure appuie sur tout ce qu'il touche. Sa PRESSION dit avec quelle
  force il appuie sur chaque mètre carré :

      force = pression × surface

  Au niveau de la mer, la pression vaut environ 101 325 pascals (un pascal, c'est un newton
  par mètre carré). Sur un petit carré d'un centimètre de côté, cela fait la même force que le
  poids d'un objet de 1,03 kg posé dessus.

  « COMME LE POIDS D'UN OBJET DE TANT DE KILOS ». Une force se mesure en newtons. Pour un
  joueur de l'école primaire, on la traduit : « comme le poids d'un objet de 39,8 kg ». La
  traduction divise la force par la pesanteur, 9,80665 newtons par kilogramme.

  LE VERRE RETOURNÉ (étape 1). Un verre droit plein d'eau, retourné sur une carte. L'air appuie
  sous la carte. L'eau pèse dessus. Tout en haut du verre retourné, contre son fond, la pression
  de l'eau vaut : la pression de l'air, moins celle d'une colonne d'eau haute comme le verre.
  Tant que ce nombre reste positif, l'air retient toute l'eau. Il tombe à zéro pour une colonne
  d'un peu plus de dix mètres : ce sera l'étape 7.

  LES UNITÉS : pascals, mètres carrés, newtons, kilogrammes, mètres. Les fonctions qui parlent
  en centimètres ou en grammes le disent dans leur nom.

  CE QU'ON ADMET (et que l'épisode dit au joueur) :
    - la pression « normale » de l'air, 101 325 pascals : une valeur fixée par convention en
      1954 (10e Conférence générale des poids et mesures). La vraie pression change un peu
      avec la météo, et beaucoup avec l'altitude ;
    - la pesanteur « normale », 9,80665 newtons par kilogramme : elle aussi fixée par convention ;
    - un centimètre cube d'eau pèse un gramme (c'est presque exact : 0,998 g à 20 °C).
*/

// La pression de l'air au niveau de la mer, en pascals (la « pression normale »).
export const PRESSION_NORMALE = 101325;
// La pesanteur « normale », en newtons par kilogramme (ou en mètres par seconde carrée).
export const PESANTEUR_NORMALE = 9.80665;
// La masse d'un mètre cube d'eau, en kilogrammes.
export const MASSE_VOLUMIQUE_DE_L_EAU = 1000;

/**
 * L'aire d'un disque.
 * Reçoit : son diamètre (dans n'importe quelle unité de longueur).
 * Renvoie : son aire, dans l'unité « au carré » (un diamètre en cm donne des cm²).
 */
export function aireDuDisque(diametre) {
  const rayon = diametre / 2;
  return Math.PI * rayon * rayon;
}

/**
 * La force avec laquelle un fluide (l'air, l'eau) appuie sur une surface.
 * Reçoit : la pression, en pascals ; l'aire de la surface, en mètres carrés.
 * Renvoie : la force, en newtons.
 */
export function forceDePression(pression, aire) {
  return pression * aire;
}

/**
 * Traduit une force en « poids d'un objet de tant de kilos ».
 * Reçoit : une force, en newtons.
 * Renvoie : la masse de l'objet qui pèserait autant, en kilogrammes.
 */
export function masseQuiPeseAutant(force) {
  return force / PESANTEUR_NORMALE;
}

/**
 * La poussée de l'air sur une surface, dite « comme le poids d'un objet de tant de kilos ».
 * Reçoit : l'aire de la surface, en CENTIMÈTRES carrés ; la pression de l'air, en pascals.
 * Renvoie : une masse, en kilogrammes.
 */
export function pousseeDeLAirEnKilos(aireEnCm2, pression = PRESSION_NORMALE) {
  // Un mètre carré contient 100 × 100 = 10 000 centimètres carrés.
  return masseQuiPeseAutant(forceDePression(pression, aireEnCm2 / 10000));
}

/**
 * La masse de l'eau qui remplit un verre droit (un cylindre).
 * Reçoit : le diamètre de l'ouverture et la hauteur du verre, en CENTIMÈTRES.
 * Renvoie : la masse de l'eau, en GRAMMES (un centimètre cube d'eau pèse un gramme).
 */
export function masseDEauDuVerreDroit(diametreEnCm, hauteurEnCm) {
  return aireDuDisque(diametreEnCm) * hauteurEnCm;
}

/**
 * La pression de l'eau tout en haut d'un verre plein retourné sur une carte.
 * Reçoit : la hauteur du verre, en mètres ; la pression de l'air, en pascals.
 * Renvoie : cette pression, en pascals. Tant qu'elle est positive, l'air retient l'eau.
 */
export function pressionEnHautDuVerreRetourne(hauteur, pression = PRESSION_NORMALE) {
  return pression - MASSE_VOLUMIQUE_DE_L_EAU * PESANTEUR_NORMALE * hauteur;
}

/**
 * La plus haute colonne d'eau que l'air peut retenir.
 * Reçoit : la pression de l'air, en pascals.
 * Renvoie : la hauteur de la colonne, en mètres (10,33 m sous la pression normale).
 */
export function hauteurDEauRetenue(pression = PRESSION_NORMALE) {
  return pression / (MASSE_VOLUMIQUE_DE_L_EAU * PESANTEUR_NORMALE);
}
