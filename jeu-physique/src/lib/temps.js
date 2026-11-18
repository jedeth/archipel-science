/*
  LE TEMPS QUI PASSE
  ==================
  Trois petites fonctions pour faire avancer le temps d'une expérience et le lire comme
  sur un chronomètre.

  LE PROBLÈME À RÉSOUDRE. L'écran se redessine environ 60 fois par seconde, mais pas
  régulièrement : une image peut arriver en retard, et le téléphone peut même suspendre
  l'application un moment. Si l'on comptait « une image = un soixantième de seconde »,
  le chronomètre serait faux. On mesure donc le temps RÉELLEMENT écoulé entre deux images,
  et on l'ajoute au temps de l'expérience.

  DEUX GARDE-FOUS :
    - un plafond : si l'écart entre deux images est énorme (l'application était en
      arrière-plan), on ne l'ajoute pas en entier. L'expérience reprend où elle en était ;
    - une limite : la mesure s'arrête EXACTEMENT à la durée prévue (dix allers-retours),
      même si la dernière image arrive un peu après.

  Logique pure : ni écran, ni horloge. C'est horloge.svelte.js qui lit l'heure réelle et
  appelle ces fonctions. Vérifié par temps.test.js.
*/

// L'écart de temps maximal accepté entre deux images, en secondes.
export const PLAFOND_D_ECART = 0.1;

// Fait avancer le temps de l'expérience.
//   temps  : le temps de l'expérience avant cette image, en secondes ;
//   ecart  : le temps réel écoulé depuis l'image précédente, en secondes ;
//   limite : l'instant où la mesure doit s'arrêter, en secondes (Infinity : jamais).
// Rend { temps, fini } : le nouveau temps, et « fini » à true si la limite est atteinte.
export function avancerLeTemps(temps, ecart, limite = Infinity) {
  // Math.max(0, …) écarte un écart négatif ; Math.min(…, PLAFOND) applique le plafond.
  const ecartRetenu = Math.min(Math.max(0, ecart), PLAFOND_D_ECART);
  const nouveau = temps + ecartRetenu;
  if (nouveau >= limite) {
    return { temps: limite, fini: true };
  }
  return { temps: nouveau, fini: false };
}

// Combien d'allers-retours complets ont été faits à cet instant ?
//   temps   : le temps écoulé depuis le lâcher, en secondes ;
//   periode : la durée d'un aller-retour, en secondes.
// Math.floor garde la partie entière : 2,7 allers-retours, c'est 2 allers-retours complets.
// (On ajoute un milliardième pour qu'un aller-retour tout juste terminé soit bien compté,
// malgré les miettes de calcul de l'ordinateur.)
export function allersRetoursFaits(temps, periode) {
  return Math.floor(temps / periode + 1e-9);
}

// Ce qu'affiche le chronomètre : le temps arrondi au centième de seconde.
// (Comme pour la règle de l'épisode 1, la lecture est sans hasard : décision de Jérôme.)
export function lireChronometre(tempsEnSecondes) {
  return Math.round(tempsEnSecondes * 100) / 100;
}
