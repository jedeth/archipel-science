/*
  LE MODÈLE DE L'OSCILLATEUR
  ==========================
  Ce fichier est « le monde » de l'épisode 2 : une masse suspendue à un ressort vertical,
  que l'on écarte de sa position de repos puis qu'on lâche. Il dit où se trouve la masse
  à chaque instant, à quelle vitesse elle va, et quelle force la ramène.

  Le joueur ne voit jamais ces formules : il regarde la masse bouger et lit un chronomètre.

  CE QUE LE MONDE ADMET (et que l'épisode dit au joueur) :
    - pas de frottement : une fois lâchée, la masse oscille sans jamais ralentir ;
    - le ressort ne pèse rien ;
    - le ressort obéit à la loi de l'épisode 1, force proportionnelle à l'allongement.

  POURQUOI PAS DE CALCUL « PAS À PAS » ? Avec ces trois hypothèses, les mathématiques
  donnent la position exacte à n'importe quel instant :

      écart(t) = amplitude × cos(pulsation × t)

  On n'a donc pas besoin d'avancer le temps par petits pas en accumulant des erreurs :
  on demande directement « où est la masse à l'instant t ? ». Le résultat ne dépend pas
  de la cadence à laquelle l'écran se redessine.

  UNITÉS : masses en grammes, positions et écarts en centimètres sur la règle (qui se lit
  de haut en bas), temps en secondes, forces en newtons, raideur en newtons par mètre.
  CONVENTION DE SIGNE, la même que dans ressort.js : positif = vers le BAS.

  Logique pure : ni écran, ni Giac. Vérifié par oscillateur.test.js.
*/
import { G_REEL } from "./ressort.js";

// L'intensité de la pesanteur à la surface de la Lune, en newtons par kilogramme.
// Elle sert à la scène « Terre et Lune » de l'épisode 2.
export const G_LUNE = 1.62;

// Fabrique un oscillateur. Les valeurs par défaut sont celles de l'épisode 2.
//   raideur        : en newtons par mètre. 4 N/m : cinq fois plus souple que le ressort
//                    de l'épisode 1 (décision de Jérôme, 18 novembre 2026) ;
//   positionAVide  : la position du bout du ressort sur la règle quand il ne porte rien, en cm ;
//   masseEnGrammes : la masse suspendue ;
//   pesanteur      : en newtons par kilogramme. Par défaut, celle de la Terre.
export function creerOscillateur(reglages = {}) {
  return {
    raideur: reglages.raideur ?? 4,
    positionAVide: reglages.positionAVide ?? 6,
    masseEnGrammes: reglages.masseEnGrammes ?? 100,
    pesanteur: reglages.pesanteur ?? G_REEL
  };
}

// Où la masse reste-t-elle immobile ? C'est la position de repos, en cm sur la règle.
// Le ressort y tire vers le haut exactement autant que le poids tire vers le bas :
// raideur × allongement = masse × pesanteur.
export function positionDeRepos(oscillateur) {
  const poids = (oscillateur.masseEnGrammes / 1000) * oscillateur.pesanteur;   // en newtons
  const allongementEnMetres = poids / oscillateur.raideur;
  return oscillateur.positionAVide + allongementEnMetres * 100;
}

// La pulsation : le nombre qui règle la cadence de l'oscillation, en radians par seconde.
// Elle ne dépend que de la raideur et de la masse. La pesanteur n'y figure pas, et
// l'amplitude non plus : tout l'épisode 2 tient dans cette remarque.
export function pulsation(oscillateur) {
  const masseEnKg = oscillateur.masseEnGrammes / 1000;
  return Math.sqrt(oscillateur.raideur / masseEnKg);
}

// La période : la durée d'un aller-retour complet, en secondes.
// Un tour complet du cosinus vaut 2π : la période est donc 2π divisé par la pulsation.
export function periode(oscillateur) {
  return (2 * Math.PI) / pulsation(oscillateur);
}

// Jusqu'où peut-on écarter la masse sans que le ressort cesse d'être étiré ?
// En remontant, la masse ne doit pas dépasser la position à vide : l'amplitude ne peut
// donc pas dépasser l'allongement au repos. Rend des centimètres.
export function amplitudeMaximale(oscillateur) {
  return positionDeRepos(oscillateur) - oscillateur.positionAVide;
}

// L'écart de la masse à sa position de repos, à l'instant t, en centimètres.
//   amplitudeEnCm : de combien la masse a été écartée avant d'être lâchée (vers le bas) ;
//   t             : le temps écoulé depuis le lâcher, en secondes.
// À t = 0, le cosinus vaut 1 : la masse est là où on l'a lâchée, à « amplitude » sous le repos.
export function ecartALInstant(oscillateur, amplitudeEnCm, t) {
  return amplitudeEnCm * Math.cos(pulsation(oscillateur) * t);
}

// La position de la masse sur la règle à l'instant t, en centimètres.
export function positionALInstant(oscillateur, amplitudeEnCm, t) {
  return positionDeRepos(oscillateur) + ecartALInstant(oscillateur, amplitudeEnCm, t);
}

// La vitesse de la masse à l'instant t, en centimètres par seconde.
// Positive quand la masse descend, négative quand elle monte.
// À t = 0 elle est nulle : on lâche la masse sans la lancer.
export function vitesseALInstant(oscillateur, amplitudeEnCm, t) {
  const omega = pulsation(oscillateur);
  return -amplitudeEnCm * omega * Math.sin(omega * t);
}

// La force de rappel, en newtons : la SOMME du poids et de la force du ressort.
//   ecartEnCm : l'écart de la masse à sa position de repos (positif : elle est plus bas).
// Elle ne dépend que de cet écart : ni de la masse, ni de la pesanteur. Le signe « moins »
// dit qu'elle ramène toujours vers la position de repos : masse plus bas, force vers le haut.
export function forceDeRappel(oscillateur, ecartEnCm) {
  return -oscillateur.raideur * (ecartEnCm / 100);
}

// Relève la position de la masse à intervalles réguliers, pour tracer la courbe de son
// écart en fonction du temps.
//   duree  : la durée à couvrir, en secondes ;
//   nombre : combien de points relever (plus il y en a, plus la courbe est lisse).
// Rend une liste [{ t, x }] : t en secondes, x l'écart en centimètres.
export function echantillonner(oscillateur, amplitudeEnCm, duree, nombre) {
  const points = [];
  for (let i = 0; i <= nombre; i = i + 1) {
    const t = (i / nombre) * duree;
    points.push({ t: t, x: ecartALInstant(oscillateur, amplitudeEnCm, t) });
  }
  return points;
}

// Cale un écart voulu par le doigt sur un pas régulier, entre 0 et un maximum, en centimètres.
// Avec un pas d'un demi-centimètre et un maximum de 6 cm :
//   3,26 cm  →  3,5 cm          −1 cm  →  0 cm          9 cm  →  6 cm
export function calerLEcart(ecartEnCm, maximum, pas = 0.5) {
  const cale = Math.round(ecartEnCm / pas) * pas;
  return Math.min(maximum, Math.max(0, cale));
}
