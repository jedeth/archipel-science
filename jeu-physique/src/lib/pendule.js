/*
  LE MODÈLE DU PENDULE
  ====================
  Une bille au bout d'un fil, que l'on écarte de la verticale puis qu'on lâche.
  Dans l'épisode 2, le pendule sert de CONTRE-EXEMPLE : contrairement au ressort, sa
  période s'allonge quand on le lâche de plus loin.

  POURQUOI ? La force qui ramène la bille vers la verticale n'est pas proportionnelle à
  l'angle d'écart : elle est proportionnelle au SINUS de cet angle. Pour un petit angle,
  le sinus et l'angle sont presque égaux, et le pendule se comporte comme le ressort.
  Pour un grand angle, le sinus est plus petit que l'angle : la bille est ramenée moins
  fort qu'il ne faudrait, et elle met plus longtemps.

  ICI, PAS DE FORMULE EXACTE SIMPLE. On calcule donc le mouvement PAS À PAS : à chaque
  tout petit intervalle de temps, la force change un peu la vitesse, et la vitesse change
  un peu l'angle. Avec un pas d'un dix-millième de seconde, l'erreur est négligeable.

  Le calcul est fait UNE FOIS, sur un quart d'aller-retour (du lâcher jusqu'à la verticale),
  et rangé dans une table. Le reste du mouvement s'en déduit par symétrie. L'animation lit
  ensuite la table : elle ne dépend pas de la cadence à laquelle l'écran se redessine.

  CE QUE LE MONDE ADMET : pas de frottement ; le fil ne pèse rien et ne s'allonge pas ;
  la bille est toute petite.

  UNITÉS : longueur en centimètres, angles en degrés (0 = à la verticale), temps en secondes.

  Logique pure : ni écran, ni Giac. Vérifié par pendule.test.js.
*/
import { G_REEL } from "./ressort.js";

// Le pas du calcul, en secondes : un dix-millième de seconde.
const PAS_DE_CALCUL = 0.0001;

// On range dans la table une valeur tous les dix pas, soit une par milliseconde.
const UN_SUR = 10;

// Fabrique un pendule.
//   longueurEnCm : la longueur du fil, en centimètres ;
//   pesanteur    : en newtons par kilogramme.
export function creerPendule(reglages = {}) {
  return {
    longueurEnCm: reglages.longueurEnCm ?? 25,
    pesanteur: reglages.pesanteur ?? G_REEL
  };
}

// La période du pendule pour de très petits angles, en secondes : 2π × √(longueur / g).
// C'est la valeur dont le pendule s'écarte quand on le lâche de loin.
export function periodeAuxPetitsAngles(pendule) {
  return 2 * Math.PI * Math.sqrt((pendule.longueurEnCm / 100) / pendule.pesanteur);
}

// Calcule le mouvement du pendule lâché sans vitesse depuis un angle donné.
// Rend une « table » : { periode, pas, angles, angleDeDepart }
//   periode : la durée d'un aller-retour, en secondes ;
//   pas     : l'écart de temps entre deux valeurs de la table, en secondes ;
//   angles  : les angles, en degrés, du lâcher jusqu'au passage par la verticale.
export function tableDuPendule(pendule, angleEnDegres) {
  const gSurL = pendule.pesanteur / (pendule.longueurEnCm / 100);

  // Les calculs se font en radians, l'unité d'angle des fonctions mathématiques.
  let angle = (angleEnDegres * Math.PI) / 180;
  let vitesse = 0;                          // la vitesse de rotation, en radians par seconde
  let temps = 0;
  let numeroDuPas = 0;
  const angles = [angleEnDegres];           // la valeur à l'instant du lâcher

  // On avance tant que la bille n'a pas atteint la verticale (angle = 0).
  while (angle > 0) {
    const angleAvant = angle;
    // 1. La force change la vitesse. Le signe moins : elle ramène vers la verticale.
    vitesse = vitesse - gSurL * Math.sin(angle) * PAS_DE_CALCUL;
    // 2. La vitesse change l'angle.
    angle = angle + vitesse * PAS_DE_CALCUL;
    numeroDuPas = numeroDuPas + 1;

    if (angle <= 0) {
      // La verticale a été franchie pendant ce pas. On cherche à quel moment précis :
      // « part » est la fraction du pas déjà écoulée quand l'angle valait exactement 0.
      const part = angleAvant / (angleAvant - angle);
      temps = temps + part * PAS_DE_CALCUL;
    } else {
      temps = temps + PAS_DE_CALCUL;
      if (numeroDuPas % UN_SUR === 0) {
        angles.push((angle * 180) / Math.PI);
      }
    }
  }

  // Du lâcher à la verticale, il s'est écoulé un QUART d'aller-retour.
  return {
    periode: 4 * temps,
    pas: PAS_DE_CALCUL * UN_SUR,
    angles: angles,
    angleDeDepart: angleEnDegres
  };
}

// Lit dans la table l'angle pendant le premier quart d'aller-retour.
//   t : le temps depuis le lâcher, entre 0 et un quart de période.
function angleDuPremierQuart(table, t) {
  const rang = t / table.pas;
  const avant = Math.floor(rang);
  // Au-delà de la dernière valeur rangée, la bille arrive à la verticale : angle 0.
  const a = avant < table.angles.length ? table.angles[avant] : 0;
  const b = avant + 1 < table.angles.length ? table.angles[avant + 1] : 0;
  // Entre deux valeurs de la table, on prend un point de la ligne droite qui les relie.
  return a + (b - a) * (rang - avant);
}

// L'angle du pendule à l'instant t, en degrés. Positif du côté où on l'a lâché.
// Le mouvement se répète à chaque période, et chaque aller-retour se découpe en quatre
// quarts qui se ressemblent : descendre, remonter de l'autre côté, redescendre, remonter.
export function angleALInstant(table, t) {
  const T = table.periode;
  // « t modulo T » : le temps écoulé depuis le début de l'aller-retour en cours.
  const dansLaPeriode = ((t % T) + T) % T;
  const quart = T / 4;

  if (dansLaPeriode <= quart) {
    return angleDuPremierQuart(table, dansLaPeriode);              // il descend
  }
  if (dansLaPeriode <= 2 * quart) {
    return -angleDuPremierQuart(table, 2 * quart - dansLaPeriode); // il remonte de l'autre côté
  }
  if (dansLaPeriode <= 3 * quart) {
    return -angleDuPremierQuart(table, dansLaPeriode - 2 * quart); // il redescend
  }
  return angleDuPremierQuart(table, T - dansLaPeriode);            // il revient au départ
}
