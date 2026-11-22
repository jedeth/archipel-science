/*
  LE MONOCORDE
  ============
  La logique pure de l'épisode M6, « La machine à prévoir » (LIGNE-MESURE.md, section 8).
  « Pure » veut dire : ce fichier ne touche ni à l'écran, ni au doigt, ni au haut-parleur ; il
  ne fait que des calculs, vérifiés par des tests (monocorde.test.js).

  LE MONOCORDE. Une corde tendue sur une planche. Un chevalet (une petite cale) glisse sous
  la corde : seule vibre la partie de la corde comprise entre le chevalet et le bout fixe.

        bout fixe                 chevalet
           |==========================^- - - - - - - -|
           |<--- longueur qui vibre --->|

  LA LOI DES CORDES (admise dans l'épisode). La fréquence est le nombre d'allers-retours de
  la corde en une seconde ; elle se compte en hertz (Hz). Elle vaut :

        fréquence = vitesse ÷ (2 × longueur)

  où « vitesse » est la vitesse à laquelle une secousse court le long de la corde. Cette
  vitesse dépend de la tension de la corde et de sa masse par mètre :

        vitesse = racine carrée de (tension ÷ masse par mètre)

  LA CORDE PINCÉE. On tire un point de la corde, puis on lâche. Juste avant de lâcher, la
  corde a la forme d'un triangle. Cette forme est la somme de formes simples, des vagues
  régulières à 1, 2, 3… ventres. Ici, la corde va de 0 à 1 (sa longueur est prise comme
  unité), et l'endroit pincé est donné comme une part de la longueur (1/3 : au tiers).
*/

// La fréquence d'une corde, en hertz.
//   longueur : la longueur qui vibre, en mètres ;
//   vitesse  : la vitesse d'une secousse sur la corde, en mètres par seconde.
export function frequence(longueur, vitesse) {
  return vitesse / (2 * longueur);
}

// La longueur qu'il faut laisser vibrer pour obtenir une fréquence donnée : la même
// formule, lue dans l'autre sens.
export function longueurPour(frequenceVoulue, vitesse) {
  return vitesse / (2 * frequenceVoulue);
}

// La vitesse d'une secousse sur la corde, quand on connaît une longueur et sa fréquence.
export function vitesseDeLaCorde(longueur, frequenceMesuree) {
  return 2 * longueur * frequenceMesuree;
}

// La tension qu'il faut donner à la corde pour une fréquence voulue, en newtons.
//   masseParMetre : en kilogrammes par mètre.
export function tensionPour(frequenceVoulue, longueur, masseParMetre) {
  const vitesse = vitesseDeLaCorde(longueur, frequenceVoulue);
  return vitesse * vitesse * masseParMetre;
}

// ---- La corde pincée et ses formes simples ---------------------------------------------------

// La hauteur de la corde pincée, à l'endroit x (de 0 à 1), quand on l'a tirée d'une hauteur 1
// à l'endroit « pince » (une part de la longueur, entre 0 et 1). C'est un triangle.
export function formePincee(x, pince) {
  if (x <= pince) { return x / pince; }                 // la montée, du bout gauche à l'endroit pincé
  return (1 - x) / (1 - pince);                         // la descente, jusqu'au bout droit
}

// La forme simple numéro n, à l'endroit x : une vague régulière à n ventres, fixée aux deux bouts.
export function formeSimple(numero, x) {
  return Math.sin(numero * Math.PI * x);
}

// La part de la forme simple numéro n dans la corde pincée : par combien il faut la
// multiplier avant de l'ajouter aux autres. (C'est un résultat de mathématiques : on
// l'admet ici, et un test vérifie que la somme redonne bien le triangle.)
export function partDeLaForme(numero, pince) {
  return (2 * Math.sin(numero * Math.PI * pince)) / (numero * numero * Math.PI * Math.PI * pince * (1 - pince));
}

// La somme des formes simples choisies, à l'endroit x.
//   numeros : la liste des numéros des formes ajoutées, par exemple [1, 2, 4].
export function sommeDesFormes(numeros, x, pince) {
  let somme = 0;
  for (const numero of numeros) {
    somme = somme + partDeLaForme(numero, pince) * formeSimple(numero, x);
  }
  return somme;
}

// Une courbe prête pour le dessin : la liste des points { x, y } d'une fonction, pour x de 0 à 1.
//   fonction : ce qui donne y quand on connaît x ;  pas : l'écart entre deux points.
export function courbe(fonction, pas = 0.01) {
  const points = [];
  const nombre = Math.round(1 / pas);
  for (let rang = 0; rang <= nombre; rang = rang + 1) {
    const x = rang / nombre;
    points.push({ x: x, y: fonction(x) });
  }
  return points;
}

// Le plus grand écart entre la corde pincée et la somme des formes choisies : il dit à quel
// point la somme ressemble déjà au triangle.
export function ecartAuTriangle(numeros, pince) {
  let plusGrand = 0;
  for (const point of courbe((x) => sommeDesFormes(numeros, x, pince) - formePincee(x, pince))) {
    plusGrand = Math.max(plusGrand, Math.abs(point.y));
  }
  return plusGrand;
}
