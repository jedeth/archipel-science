/*
  DEUX ONDES AU MÊME ENDROIT
  ==========================
  Le calcul de l'épisode V5 (ligne de la vague), et une partie de celui de V6. Aucun dessin
  ici : seulement des nombres, vérifiés par interferences.test.js.

  L'IDÉE. Deux sources envoient la même onde. En un endroit donné, les deux ondes arrivent
  chacune après son propre trajet. Si l'un des trajets est plus long que l'autre, la
  seconde onde arrive EN RETARD sur la première.
    - retard d'un nombre entier de longueurs d'onde : bosse avec bosse, les deux ondes
      s'ajoutent (c'est un RENFORT) ;
    - retard d'un nombre entier de longueurs d'onde, plus une demie : bosse avec creux, les
      deux ondes se compensent (c'est un CALME).

  LA FLÈCHE TOURNANTE. Dans l'épisode 4, l'ombre d'un plot posé sur un disque qui tourne
  faisait le va-et-vient d'un oscillateur. On représente donc chaque onde par une flèche qui
  tourne : un tour par aller-retour. Le retard d'une onde est l'angle dont sa flèche est en
  arrière. Ajouter deux ondes, c'est mettre leurs flèches bout à bout.

  LES UNITÉS : mètres, secondes, hertz. Les retards sont comptés en TOURS (1 tour = une
  longueur d'onde de trajet en plus).
*/

// La longueur d'onde, en mètres : la distance que l'onde parcourt pendant un aller-retour
// de sa source.   célérité ÷ fréquence
export function longueurDOnde(celerite, frequence) {
  return celerite / frequence;
}

// ---- Deux sources, un micro ----------------------------------------------------------------
// Vu de dessus : les deux sources sont sur une ligne, écartées de « ecart », de part et
// d'autre du milieu. Le micro glisse sur un rail parallèle, à la distance « distance ».
//
//        source 1        source 2
//           ●───── ecart ─────●
//            \               /
//             \             /        distance
//              \           /
//      ─────────────○─────────────   le rail ; x : où est le micro (0 au milieu)
//
// Rend les deux trajets, en mètres : { premier, second }.
// (C'est le théorème de Pythagore, deux fois. Math.hypot(a, b) calcule racine(a² + b²).)
export function trajets(x, ecart, distance) {
  return {
    premier: Math.hypot(distance, x + ecart / 2),      // depuis la source 1, à gauche
    second: Math.hypot(distance, x - ecart / 2)        // depuis la source 2, à droite
  };
}

// La différence entre les deux trajets, en mètres, toujours comptée positive.
// Math.abs retire le signe : peu importe lequel des deux trajets est le plus long.
export function differenceDesTrajets(x, ecart, distance) {
  const chemins = trajets(x, ecart, distance);
  return Math.abs(chemins.premier - chemins.second);
}

// Le retard de la seconde onde sur la première, en tours.
export function retardEnTours(difference, lambda) {
  return difference / lambda;
}

// La longueur de la somme de deux flèches, de longueurs a1 et a2, la seconde étant en
// retard de « retard » tours sur la première.
// (C'est la « loi des cosinus » pour le triangle que forment les deux flèches mises bout à
// bout. Deux cas simples : retard 0 → a1 + a2 ; retard d'un demi-tour → a1 − a2.)
export function sommeDeDeuxFleches(a1, a2, retard) {
  const carre = a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(2 * Math.PI * retard);
  // Math.max(0, …) : à cause des arrondis, le carré peut valoir −0,0000000001 au lieu de 0.
  return Math.sqrt(Math.max(0, carre));
}

// Le niveau du son au micro, la valeur 1 étant celle d'une source seule quand le micro est
// au milieu du rail.
//   reglages : { ecart, distance, lambda } ;
//   actives  : [la source 1 joue-t-elle ?, la source 2 joue-t-elle ?].
// Chaque son s'affaiblit avec la distance : son ampleur est inversement proportionnelle au
// trajet. C'est pourquoi un « calme » n'est jamais un silence parfait : le son venu de la
// source la plus proche est un peu plus fort que l'autre.
export function niveauAuMicro(x, reglages, actives = [true, true]) {
  const chemins = trajets(x, reglages.ecart, reglages.distance);
  const reference = Math.hypot(reglages.distance, reglages.ecart / 2);    // le trajet, micro au milieu
  const a1 = actives[0] ? reference / chemins.premier : 0;
  const a2 = actives[1] ? reference / chemins.second : 0;
  return sommeDeDeuxFleches(a1, a2, retardEnTours(chemins.premier - chemins.second, reglages.lambda));
}

// Le « numéro » d'un endroit : combien de DEMI-longueurs d'onde vaut, au plus près, la
// différence des trajets. Un numéro pair (0, 2, 4…) est un renfort ; impair (1, 3…), un calme.
export function numeroDeLEndroit(difference, lambda) {
  return Math.round(difference / (lambda / 2));
}

// De combien la différence des trajets s'écarte de la demi-longueur d'onde la plus proche.
export function ecartAuNumero(difference, lambda) {
  return Math.abs(difference - numeroDeLEndroit(difference, lambda) * lambda / 2);
}

// ---- La cuve à ondes -----------------------------------------------------------------------
// La hauteur de l'eau due à UNE source, à la distance « distance » de la source.
//   phase : où en est la source dans son va-et-vient, en tours ;
//   portee : la distance au bout de laquelle la vague a perdu la moitié de sa hauteur.
// La vague s'affaiblit en s'éloignant (elle s'étale sur un cercle de plus en plus grand).
export function hauteurDeLEau(distance, phase, lambda, portee) {
  return Math.cos(2 * Math.PI * (distance / lambda - phase)) / (1 + distance / portee);
}

// ---- Les battements --------------------------------------------------------------------------
// Deux notes de fréquences voisines : leurs flèches tournent presque à la même vitesse.
// L'une rattrape l'autre un certain nombre de fois par seconde : la différence des fréquences.
export function battementsParSeconde(f1, f2) {
  return Math.abs(f1 - f2);
}

// La force du son à l'instant « temps » (de 0 : silence, à 2 : le double d'une note seule),
// quand les deux notes jouent ensemble aussi fort l'une que l'autre.
export function forceDesBattements(temps, f1, f2) {
  return sommeDeDeuxFleches(1, 1, (f1 - f2) * temps);
}

// ---- Deux fentes et un écran (épisode V6) -----------------------------------------------------
// La distance entre deux franges brillantes voisines, sur un écran.
//   lambda : la longueur d'onde ; ecart : la distance entre les deux fentes ;
//   distance : la distance des fentes à l'écran. Tout dans la même unité.
// (Formule valable quand l'écran est très loin devant l'écart des fentes.)
export function interfrange(lambda, ecart, distance) {
  return lambda * distance / ecart;
}

// La formule retournée : la longueur d'onde, connaissant l'interfrange.
export function longueurDOndeParLesFranges(pasDesFranges, ecart, distance) {
  return pasDesFranges * ecart / distance;
}

// L'éclat de la lumière sur l'écran, de 0 (noir) à 1 (le plus brillant), à la distance
// « y » du centre. Deux flèches égales, dont le retard vaut y ÷ interfrange tours : l'éclat
// est le carré de la longueur de leur somme (divisé par 4 pour aller de 0 à 1).
export function eclatSurLEcran(y, pasDesFranges) {
  const somme = sommeDeDeuxFleches(1, 1, y / pasDesFranges);
  return somme * somme / 4;
}

// Chaque fente a une largeur : la lumière qui en sort ne s'étale pas à l'infini. Elle
// éclaire surtout une bande de l'écran, large de 2 × lambda × distance ÷ largeur, et presque
// rien au-delà. Cette fonction donne l'éclat dû à cet étalement, de 0 à 1 (1 au centre).
//   y : la distance au centre de l'écran ; largeur : la largeur d'une fente. Même unité partout.
// (La formule est celle de la « diffraction par une fente » ; on l'admet.)
export function etalementDUneFente(y, lambda, largeur, distance) {
  const angle = Math.PI * largeur * y / (lambda * distance);
  if (Math.abs(angle) < 0.000001) { return 1; }             // au centre : la formule donnerait 0 ÷ 0
  const rapport = Math.sin(angle) / angle;
  return rapport * rapport;
}

// L'éclat de la lumière sur l'écran, de 0 à 1, selon les fentes ouvertes.
//   reglages : { lambda, ecart, largeur, distance }, tout dans la même unité ;
//   ouvertes : le nombre de fentes ouvertes (0, 1 ou 2).
// Avec UNE fente : une bande unie, quatre fois moins brillante que le sommet des franges
// (une seule flèche, de longueur 1 : son carré vaut 1, contre 4 pour deux flèches alignées).
// Avec DEUX fentes : la même bande, découpée en franges.
export function eclatDesFentes(y, reglages, ouvertes) {
  if (ouvertes === 0) { return 0; }
  const bande = etalementDUneFente(y, reglages.lambda, reglages.largeur, reglages.distance);
  if (ouvertes === 1) { return bande / 4; }
  return bande * eclatSurLEcran(y, interfrange(reglages.lambda, reglages.ecart, reglages.distance));
}
