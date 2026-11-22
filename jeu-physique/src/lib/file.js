/*
  LA FILE DE MASSES ET DE RESSORTS
  ================================
  Le calcul de l'épisode V2 (ligne de la vague). Aucun dessin ici : seulement des nombres,
  vérifiés par file.test.js.

  LE MONDE. Des masses égales, à la file, à distances égales ; chacune est reliée à ses deux
  voisines par un ressort. On déplace la première ; les autres suivent.

      main → o~~o~~o~~o~~o~~o~~o~~o~~ … ~~o| mur
             0  1  2  3  4  5  6  7

  LA RÈGLE DES VOISINS. C'est la seule loi de ce monde, et on peut la dire à un enfant :
      « chaque masse est tirée vers le MILIEU de ses deux voisines ».
  En nombres : force = raideur × (voisine de gauche + voisine de droite − 2 × moi).
  Si la masse est au milieu de ses voisines, la force est nulle. L'équation des ondes, qui
  demande le calcul différentiel, n'apparaît nulle part : cette règle en tient lieu.

  COMMENT ON AVANCE LE TEMPS. Par tout petits pas d'un millième de seconde. À chaque pas :
    1. la main (ou le poussoir) place la première masse ;
    2. la règle des voisins donne la force sur chaque autre masse, donc son accélération
       (force ÷ masse), qui change un peu sa vitesse ;
    3. chaque masse avance un peu, de sa vitesse.
  C'est exactement ce que fait l'application, image après image.

  LES UNITÉS. Les écarts des masses sont dans l'unité qu'on veut (l'épisode prend le
  centimètre) : la règle est une proportion, elle marche dans toutes les unités. Les temps
  sont en secondes, la raideur en newtons par mètre, la masse en kilogrammes.

  Une « file » est un objet { positions, vitesses, temps, sommets } :
    positions[i] : l'écart de la masse numéro i ;
    vitesses[i]  : sa vitesse ;
    temps        : le temps écoulé, en secondes ;
    sommets      : pour chaque repère, l'instant où le sommet de la bosse y est passé.
*/

// Le pas de calcul, en secondes : un millième de seconde.
export const PAS_DE_CALCUL = 0.001;

// Fabrique une file au repos.
//   nombre : le nombre de masses (la dernière est fixée au mur du bout).
export function creerFile(nombre) {
  return {
    // new Array(nombre).fill(0) : une liste de « nombre » zéros.
    positions: new Array(nombre).fill(0),
    vitesses: new Array(nombre).fill(0),
    temps: 0,
    sommets: {}
  };
}

// Le milieu des deux voisines de la masse numéro i.
export function milieuDesVoisines(positions, i) {
  return (positions[i - 1] + positions[i + 1]) / 2;
}

// La force sur la masse numéro i, d'après la règle des voisins.
// (Avec des positions en mètres et une raideur en newtons par mètre, la force est en newtons.)
// On peut la lire de deux façons, qui donnent le même nombre :
//   raideur × (gauche − moi) + raideur × (droite − moi)     : les deux ressorts, un par un ;
//   2 × raideur × (milieu des voisines − moi)               : un ressort deux fois plus raide,
//                                                             accroché au milieu des voisines.
export function forceSurLaMasse(positions, i, raideur) {
  return 2 * raideur * (milieuDesVoisines(positions, i) - positions[i]);
}

// La vitesse d'une secousse le long de la file, en unités d'écart par seconde.
//   ecart : la distance entre deux masses voisines (en centimètres : résultat en cm/s).
// C'est la formule que le joueur trouve par les unités : v = a × racine(k ÷ m).
export function celerite(ecart, raideur, masse) {
  return ecart * Math.sqrt(raideur / masse);
}

// Le temps que met la secousse pour passer d'une masse à la suivante, en secondes.
// C'est racine(m ÷ k) : la période de l'épisode 3b, divisée par 2π.
export function dureeDUnIntervalle(raideur, masse) {
  return Math.sqrt(masse / raideur);
}

// Le geste du poussoir : une bosse lisse. La première masse part de 0, monte à 1, et
// revient à 0, en « duree » secondes ; avant et après, elle reste à 0.
// (C'est un sinus au carré : ni départ brutal, ni arrêt brutal.)
export function bosse(temps, duree) {
  if (temps <= 0 || temps >= duree) { return 0; }
  return Math.sin(Math.PI * temps / duree) ** 2;
}

// Fait avancer la file d'UN pas de calcul.
//   reglages : { raideur, masse } ;
//   premiere : où la main place la première masse à la fin de ce pas ;
//   guet     : (facultatif) { reperes: [5, 15], seuil: 0.3 } : les masses où l'on guette le
//              passage du sommet, et la hauteur au-dessous de laquelle on ne guette pas.
// La file est modifiée sur place (c'est plus rapide que d'en fabriquer une neuve à chaque pas).
export function unPas(file, reglages, premiere, guet = null) {
  const positions = file.positions;
  const vitesses = file.vitesses;
  const dernier = positions.length - 1;
  const parMasse = reglages.raideur / reglages.masse;      // raideur ÷ masse, calculé une fois

  // 1. La main place la première masse. Sa vitesse est celle de ce déplacement.
  vitesses[0] = (premiere - positions[0]) / PAS_DE_CALCUL;
  positions[0] = premiere;

  // 2. La règle des voisins change la vitesse de chaque masse (sauf la première, tenue par
  //    la main, et la dernière, fixée au mur).
  for (let i = 1; i < dernier; i += 1) {
    const acceleration = parMasse * (positions[i - 1] + positions[i + 1] - 2 * positions[i]);
    // On garde l'ancienne vitesse des repères, pour voir si elle change de signe (étape 4).
    if (guet !== null && guet.reperes.includes(i)) { file["vitesseAvant" + i] = vitesses[i]; }
    vitesses[i] += acceleration * PAS_DE_CALCUL;
  }

  // 3. Chaque masse avance de sa vitesse.
  for (let i = 1; i < dernier; i += 1) {
    positions[i] += vitesses[i] * PAS_DE_CALCUL;
  }
  const avant = file.temps;
  file.temps = avant + PAS_DE_CALCUL;

  // 4. Le sommet de la bosse passe-t-il à un repère pendant ce pas ? C'est le cas quand la
  //    masse, assez haute, cesse de monter : sa vitesse passe du positif au négatif (ou nul).
  if (guet !== null) {
    for (const repere of guet.reperes) {
      if (file.sommets[repere] !== undefined) { continue; }          // déjà noté
      const vitesseAvant = file["vitesseAvant" + repere];
      const vitesseApres = vitesses[repere];
      if (positions[repere] >= guet.seuil && vitesseAvant > 0 && vitesseApres <= 0) {
        // L'instant exact est entre le début et la fin du pas : on le place en proportion
        // des deux vitesses (une règle de trois).
        const part = vitesseAvant / (vitesseAvant - vitesseApres);
        file.sommets[repere] = avant + part * PAS_DE_CALCUL;
      }
    }
  }
}

// Lance le poussoir sur une file au repos et chronomètre la bosse entre deux repères.
// C'est l'expérience entière, faite d'un coup (sans attendre le temps réel) : elle sert aux
// tests, et à connaître d'avance ce que le chronomètre affichera.
//   reglages : { raideur, masse, nombre, dureeDuGeste, hauteur, reperes: [premier, second] }
// Rend { depart, arrivee, duree } en secondes, ou null si la bosse n'atteint pas les repères.
export function chronometrer(reglages) {
  const file = creerFile(reglages.nombre);
  const guet = { reperes: reglages.reperes, seuil: 0.3 * reglages.hauteur };
  const [premier, second] = reglages.reperes;
  // On s'arrête dès que le sommet est passé au second repère ; au pire, quand une secousse
  // aurait eu le temps de parcourir toute la file.
  const limite = reglages.dureeDuGeste + reglages.nombre * dureeDUnIntervalle(reglages.raideur, reglages.masse);
  while (file.temps < limite && file.sommets[second] === undefined) {
    const main = reglages.hauteur * bosse(file.temps + PAS_DE_CALCUL, reglages.dureeDuGeste);
    unPas(file, reglages, main, guet);
  }
  if (file.sommets[premier] === undefined || file.sommets[second] === undefined) { return null; }
  return {
    depart: file.sommets[premier],
    arrivee: file.sommets[second],
    duree: file.sommets[second] - file.sommets[premier]
  };
}

// Fabrique la file telle qu'elle est « instant » secondes après le départ du poussoir.
// Elle sert à montrer une bosse À L'ARRÊT (l'étape des flèches), sans attendre le temps réel.
//   reglages : { raideur, masse, nombre, dureeDuGeste, hauteur }
export function filePoussee(reglages, instant) {
  const file = creerFile(reglages.nombre);
  // Math.round : le nombre de pas entiers contenus dans « instant ».
  const nombreDePas = Math.round(instant / PAS_DE_CALCUL);
  for (let numero = 1; numero <= nombreDePas; numero += 1) {
    unPas(file, reglages, reglages.hauteur * bosse(numero * PAS_DE_CALCUL, reglages.dureeDuGeste));
  }
  return file;
}
