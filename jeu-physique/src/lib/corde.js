/*
  LA CORDE TENDUE
  ===============
  Le calcul de l'épisode V3 (ligne de la vague) : une corde fixée à ses deux bouts, tendue
  par un poids. Aucun dessin ici : seulement des nombres, vérifiés par corde.test.js.

  DE LA FILE À LA CORDE. Dans l'épisode V2, une secousse voyage le long d'une file de masses
  à la célérité a × racine(k ÷ m). Si l'on serre les masses jusqu'à ne plus les distinguer,
  deux grandeurs remplacent a, k et m :
    - la TENSION F de la corde, en newtons (la force qui la tend) ;
    - sa MASSE PAR MÈTRE μ, en kilogrammes par mètre.
  La célérité devient racine(F ÷ μ) : c'est la même formule, écrite pour une corde.

  TROIS CHOSES SONT CALCULÉES ICI :
    1. la célérité, et les fréquences auxquelles la corde vibre d'elle-même ;
    2. la forme de la corde PINCÉE, à chaque instant ;
    3. la forme de la corde SECOUÉE à un bout, à une cadence réglable. Pour certaines
       cadences, la corde « s'emballe » : elle se partage en fuseaux.

  LES UNITÉS : mètres, secondes, newtons, kilogrammes par mètre, hertz.

  CE QU'ON ADMET pour la corde secouée (et que l'épisode dit au joueur) :
    - la corde perd un peu d'énergie à chaque aller-retour ; sans cela, à la bonne cadence,
      son mouvement grandirait sans fin. Cette perte est réglée par un seul nombre, la
      « qualité » : plus elle est grande, moins la corde perd ;
    - on montre le mouvement une fois installé, pas le temps qu'il met à s'installer.
*/
import { partDeLaForme } from "./monocorde.js";

// La célérité d'une secousse sur la corde, en mètres par seconde.
//   tension : en newtons ;  masseParMetre : en kilogrammes par mètre.
export function celerite(tension, masseParMetre) {
  return Math.sqrt(tension / masseParMetre);
}

// La fréquence à laquelle la corde vibre avec « numero » fuseaux, en hertz.
// Un fuseau est une demi-longueur d'onde : la corde en contient un nombre entier.
//   numero : le nombre de fuseaux (1 : la note la plus grave).
export function frequenceDuMode(numero, longueur, tension, masseParMetre) {
  return numero * celerite(tension, masseParMetre) / (2 * longueur);
}

// La longueur d'onde quand la corde a « numero » fuseaux, en mètres : deux fuseaux.
export function longueurDOnde(numero, longueur) {
  return 2 * longueur / numero;
}

// La tension qu'il faut pour que la corde donne une fréquence voulue avec « numero » fuseaux.
// C'est la formule de la fréquence, retournée : F = μ × (2 L f ÷ n)².
export function tensionPour(frequence, numero, longueur, masseParMetre) {
  return masseParMetre * (2 * longueur * frequence / numero) ** 2;
}

// ---- La corde pincée ---------------------------------------------------------------------

// La hauteur de la corde pincée, à l'endroit x et à l'instant « temps ».
//   x         : l'endroit, de 0 (bout gauche) à 1 (bout droit) ;
//   temps     : en secondes depuis le lâcher ;
//   pince     : l'endroit où on l'a pincée (0,5 : au milieu) ;
//   frequence : la fréquence de la note la plus grave de la corde, en hertz ;
//   nombreDeFormes : combien de formes simples on ajoute (plus il y en a, plus le triangle est net).
// La corde pincée est une somme de formes simples (épisode M6). Chacune oscille à son
// rythme : la forme numéro n, n fois plus vite que la première. La hauteur vaut 1 à
// l'endroit pincé, à l'instant du lâcher.
export function cordePincee(x, temps, pince, frequence, nombreDeFormes = 12) {
  let hauteur = 0;
  for (let numero = 1; numero <= nombreDeFormes; numero += 1) {
    hauteur += partDeLaForme(numero, pince) * Math.sin(numero * Math.PI * x) * Math.cos(2 * Math.PI * numero * frequence * temps);
  }
  return hauteur;
}

// ---- La corde secouée à un bout --------------------------------------------------------------
// La main secoue le bout gauche, de haut en bas, à une cadence donnée ; le bout droit est
// fixe. Une fois le mouvement installé, chaque point de la corde monte et descend à la
// cadence de la main, avec une ampleur qui dépend de l'endroit.
//
// Le calcul utilise des nombres « à deux parts » (les nombres complexes). On ne les nomme
// pas : on porte simplement les deux parts, appelées ici « re » et « im », dans des objets.

// Le sinus d'un angle à deux parts. (Une formule de mathématiques, admise ici.)
function sinusADeuxParts(re, im) {
  return { re: Math.sin(re) * Math.cosh(im), im: Math.cos(re) * Math.sinh(im) };
}

// Le quotient de deux nombres à deux parts.
function quotient(a, b) {
  const diviseur = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / diviseur, im: (a.im * b.re - a.re * b.im) / diviseur };
}

// Ce que fait le point x de la corde par rapport à la main : un nombre à deux parts, dont
// la « taille » dit de combien le point bouge (1 : autant que la main).
//   reglages : { longueur, tension, masseParMetre, qualite }
function reponseDeLaCorde(x, cadence, reglages) {
  // L'angle parcouru par l'onde d'un bout à l'autre de la corde, pour cette cadence.
  const angle = 2 * Math.PI * cadence * reglages.longueur / celerite(reglages.tension, reglages.masseParMetre);
  // La petite perte d'énergie : elle donne à l'angle une seconde part, négative.
  const perte = 1 / (2 * reglages.qualite);
  const haut = sinusADeuxParts(angle * (1 - x), -angle * (1 - x) * perte);
  const bas = sinusADeuxParts(angle, -angle * perte);
  return quotient(haut, bas);
}

// L'ampleur du mouvement du point x : de combien il s'écarte au plus, la main s'écartant de 1.
export function ampleurDuPoint(x, cadence, reglages) {
  const reponse = reponseDeLaCorde(x, cadence, reglages);
  return Math.hypot(reponse.re, reponse.im);            // la « taille » du nombre à deux parts
}

// La hauteur du point x à un moment donné du va-et-vient de la main.
//   phase : où en est la main dans son va-et-vient, en radians (elle augmente de 2π à chaque
//           aller-retour). La main est à la hauteur sinus(phase).
export function cordeSecouee(x, phase, cadence, reglages) {
  const reponse = reponseDeLaCorde(x, cadence, reglages);
  // La part « im » du produit (réponse × nombre tournant) : la main elle-même est à sin(phase).
  return reponse.re * Math.sin(phase) + reponse.im * Math.cos(phase);
}

// La hauteur du plus grand ventre de la corde, la main s'écartant de 1 : on cherche le
// point qui bouge le plus.
export function hauteurDuVentre(cadence, reglages) {
  let plusGrande = 0;
  for (let numero = 0; numero <= 200; numero += 1) {
    plusGrande = Math.max(plusGrande, ampleurDuPoint(numero / 200, cadence, reglages));
  }
  return plusGrande;
}

// Le nombre de fuseaux que la corde montre à cette cadence, si elle « s'emballe » : le
// numéro de la fréquence propre la plus proche. Rend 0 si la cadence est trop basse.
export function fuseauxLesPlusProches(cadence, reglages) {
  const premiere = frequenceDuMode(1, reglages.longueur, reglages.tension, reglages.masseParMetre);
  return Math.round(cadence / premiere);
}
