/*
  LE FILM IMAGE PAR IMAGE : LES CALCULS (station A1 du parcours analytique)
  ==========================================================================
  Une masse au bout d'un ressort est filmée. D'une image à la suivante, il s'écoule
  toujours la même durée, qu'on appelle LE PAS (0,05 s pour vingt images par seconde).

  Ce fichier sait faire deux choses :
    1. dire où est LA VRAIE MASSE à chaque image (c'est « le film ») ;
    2. appliquer LA RÈGLE qui calcule une image à partir des deux précédentes :

           image suivante = 2 × image − image d'avant − (k/m) × pas² × image

       C'est la loi du mouvement écrite avec trois images qui se suivent. On note
       « coefficient » le nombre 2 − (k/m) × pas² : la règle devient

           image suivante = coefficient × image − image d'avant

  Aucun dessin ici, seulement des nombres : c'est ce qui permet de tester ces fonctions
  (voir film.test.js). Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 1.

  Unités : la raideur en newtons par mètre, la masse en kilogrammes, le pas en secondes.
  Les positions sont dans l'unité qu'on veut (ici des centimètres) : la règle ne fait que
  les multiplier et les soustraire.
*/

// La cadence de la masse, en radians par seconde : la racine de k/m.
// (Ce nom savant, « pulsation », n'arrive dans le jeu qu'à la station A2.)
export function cadence(raideur, masseEnKg) {
  return Math.sqrt(raideur / masseEnKg);
}

// La durée d'un aller-retour de la vraie masse, en secondes : 2π divisé par la cadence.
export function periodeVraie(raideur, masseEnKg) {
  return (2 * Math.PI) / cadence(raideur, masseEnKg);
}

// Le coefficient de la règle : 2 − (k/m) × pas².
// Avec le ressort du jeu (4 N/m, 0,1 kg) et un pas de 0,05 s : 2 − 40 × 0,0025 = 1,9.
export function coefficientDeLaRegle(raideur, masseEnKg, pas) {
  return 2 - (raideur / masseEnKg) * pas * pas;
}

// LE FILM : les positions de la vraie masse, lâchée sans vitesse à la position « depart ».
// Rend une liste de « nombre » positions : la première est celle de l'image 0.
// (La formule du cosinus est celle que le joueur trouvera à la station A2 ; ici, elle
// tient lieu de nature : c'est elle qui fabrique le film.)
export function imagesDuFilm({ raideur, masseEnKg, pas, depart, nombre }) {
  const w = cadence(raideur, masseEnKg);
  const positions = [];
  for (let n = 0; n < nombre; n = n + 1) {
    positions.push(depart * Math.cos(w * n * pas));
  }
  return positions;
}

// LA RÈGLE : les positions calculées de proche en proche.
//   - l'image 0 est la position de départ ;
//   - l'image 1 doit être donnée (la règle a besoin de deux images pour démarrer).
//     Pour une masse lâchée sans vitesse, on prend depart × (1 − (k/m) × pas² / 2) ;
//   - chaque image suivante vient de la règle.
// « premiere » permet d'imposer une autre image 1 (par exemple celle lue sur le film).
export function imagesParLaRegle({ raideur, masseEnKg, pas, depart, nombre, premiere = null }) {
  const coefficient = coefficientDeLaRegle(raideur, masseEnKg, pas);
  // "??" : si « premiere » vaut null, on prend la valeur calculée à droite.
  const image1 = premiere ?? depart * (1 - ((raideur / masseEnKg) * pas * pas) / 2);
  const positions = [depart, image1];
  while (positions.length < nombre) {
    const derniere = positions[positions.length - 1];
    const avantDerniere = positions[positions.length - 2];
    positions.push(coefficient * derniere - avantDerniere);
  }
  // Si on a demandé une seule image, on ne rend que la première.
  return positions.slice(0, nombre);
}

// Une vitesse entre deux images : la différence des positions, divisée par la durée.
export function vitesseEntre(avant, apres, pas) {
  return (apres - avant) / pas;
}

// La règle tourne-t-elle en rond, ou s'emballe-t-elle ?
// Elle s'emballe quand le coefficient sort de l'intervalle [−2 ; 2] : chaque image est
// alors plus grande que la précédente, sans fin.
export function laRegleSEmballe(raideur, masseEnKg, pas) {
  return Math.abs(coefficientDeLaRegle(raideur, masseEnKg, pas)) > 2;
}

// Le plus grand pas pour lequel la règle tient encore : 2 divisé par la cadence.
export function pasLimite(raideur, masseEnKg) {
  return 2 / cadence(raideur, masseEnKg);
}

// La durée d'un aller-retour D'APRÈS LA RÈGLE, en secondes, ou null si elle s'emballe.
// D'une image à la suivante, la règle fait tourner une aiguille d'un angle fixe, dont le
// cosinus vaut la moitié du coefficient. Un aller-retour, c'est un tour complet (2π).
export function periodeDeLaRegle(raideur, masseEnKg, pas) {
  if (laRegleSEmballe(raideur, masseEnKg, pas)) return null;
  const angleParImage = Math.acos(coefficientDeLaRegle(raideur, masseEnKg, pas) / 2);
  return ((2 * Math.PI) / angleParImage) * pas;
}

// La position de la vraie masse à un instant quelconque t (en secondes).
export function positionVraie(raideur, masseEnKg, depart, t) {
  return depart * Math.cos(cadence(raideur, masseEnKg) * t);
}

// La position du TÉMOIN à un instant quelconque t. Le témoin ne connaît que ses images :
// entre deux images, on le fait glisser en ligne droite de l'une à l'autre.
//   images : la liste des positions calculées par la règle ; pas : la durée entre deux.
export function positionDuTemoin(images, pas, t) {
  if (t <= 0) return images[0];
  const rang = t / pas;                        // 2,4 veut dire : entre l'image 2 et l'image 3
  const avant = Math.floor(rang);              // l'image d'avant (ici 2)
  if (avant >= images.length - 1) return images[images.length - 1];   // après la dernière image
  const part = rang - avant;                   // la part du chemin déjà faite (ici 0,4)
  return images[avant] + (images[avant + 1] - images[avant]) * part;
}

// ---- La masse LANCÉE (station A2, ajout du 23 novembre 2026) ---------------------------
// Dans A1, la masse est lâchée sans vitesse. Dans A2, elle part d'une position « depart »
// (en cm) AVEC un élan « vitesse » (en cm/s, positive vers les grandes positions).

// Où est la masse lancée à l'instant t (en secondes) ? C'est la formule que Giac rend
// dans la station : depart × cos(cadence × t) + (vitesse ÷ cadence) × sin(cadence × t).
export function positionLancee(raideur, masseEnKg, depart, vitesse, t) {
  const w = cadence(raideur, masseEnKg);
  return depart * Math.cos(w * t) + (vitesse / w) * Math.sin(w * t);
}

// Jusqu'où va la masse lancée : son amplitude, en cm. Par le carré de la diagonale :
// la racine de depart² + (vitesse ÷ cadence)².
export function amplitudeDuLancer(raideur, masseEnKg, depart, vitesse) {
  const w = cadence(raideur, masseEnKg);
  return Math.sqrt(depart * depart + (vitesse / w) * (vitesse / w));
}

// Les images du film de la masse lancée : « nombre » positions, une tous les « pas ».
export function imagesDuLancer({ raideur, masseEnKg, pas, depart, vitesse, nombre }) {
  return Array.from({ length: nombre }, (rien, n) => positionLancee(raideur, masseEnKg, depart, vitesse, n * pas));
}
