/*
  L'AIR QUI PORTE LE SON
  ======================
  Le calcul de l'épisode V4 (ligne de la vague) : à quelle vitesse une secousse voyage dans
  l'air. Aucun dessin ici : seulement des nombres, vérifiés par air.test.js.

  DE LA FILE À L'AIR. Dans l'épisode V2, une secousse voyage le long d'une file de masses et
  de ressorts ; sur la corde de V3, à la vitesse racine(F ÷ μ). Newton (1687) regarde l'air
  de la même façon : des tranches d'air qui se poussent l'une l'autre.
    - le RESSORT de l'air, c'est sa PRESSION P, en pascals ;
    - son INERTIE, c'est sa MASSE VOLUMIQUE ρ, en kilogrammes par mètre cube.
  La vitesse devient racine(P ÷ ρ). Elle est trop petite de 16 %.

  LA RÉPARATION DE LAPLACE (1816). Dans un son, l'air est comprimé puis détendu très vite :
  la chaleur n'a pas le temps de s'en aller. L'air comprimé vite s'échauffe, et résiste
  davantage : son ressort est 1,4 fois plus raide. La vitesse devient racine(1,4 × P ÷ ρ).

  LES UNITÉS : pascals, kilogrammes par mètre cube, mètres par seconde, degrés Celsius.

  CE QU'ON ADMET (et que l'épisode dit au joueur) :
    - le nombre 1,4 : c'est une propriété de l'air, mesurée ;
    - l'air est sec, et se comporte comme un gaz « parfait » : sa masse volumique est
      inversement proportionnelle à sa température comptée depuis −273,15 °C.
*/

// La pression de l'air au niveau de la mer, en pascals (la « pression normale »).
export const PRESSION_NORMALE = 101325;
// La masse d'un mètre cube d'air sec à 0 °C, sous la pression normale, en kilogrammes.
export const MASSE_VOLUMIQUE_A_ZERO = 1.293;
// Le nombre de Laplace pour l'air : son ressort est 1,4 fois plus raide quand on le comprime vite.
export const GAMMA = 1.4;
// Le zéro des températures « absolues », en degrés Celsius.
export const ZERO_ABSOLU = -273.15;

// La vitesse du son d'après Newton, en mètres par seconde : racine(P ÷ ρ).
export function celeriteDeNewton(pression, masseVolumique) {
  return Math.sqrt(pression / masseVolumique);
}

// La vitesse du son d'après Laplace : racine(γ × P ÷ ρ). C'est celle de Newton, multipliée
// par racine(1,4).
export function celeriteDeLaplace(pression, masseVolumique, gamma = GAMMA) {
  return Math.sqrt(gamma * pression / masseVolumique);
}

// La masse d'un mètre cube d'air sec à une température donnée, sous la pression normale.
// Plus l'air est chaud, plus il est léger : sa masse volumique est inversement
// proportionnelle à sa température comptée depuis le zéro absolu.
export function masseVolumiqueDeLAir(celsius) {
  return MASSE_VOLUMIQUE_A_ZERO * (0 - ZERO_ABSOLU) / (celsius - ZERO_ABSOLU);
}

// La vitesse du son dans l'air sec à une température donnée, sous la pression normale.
export function celeriteDuSon(celsius) {
  return celeriteDeLaplace(PRESSION_NORMALE, masseVolumiqueDeLAir(celsius));
}

// ---- Le piston --------------------------------------------------------------------------------
// On enfonce un piston dans un cylindre fermé : le volume d'air diminue d'une « part »
// (0,1 : un dixième). Par combien la pression est-elle multipliée ?
//   LENTEMENT : la chaleur a le temps de s'en aller, la température ne change pas, et la
//               pression est inversement proportionnelle au volume (loi de Boyle et Mariotte) ;
//   VITE      : la chaleur reste, l'air s'échauffe, et la pression monte davantage : le
//               rapport des volumes est élevé à la puissance 1,4.
export function pressionApresCompression(part, vite, gamma = GAMMA) {
  const rapportDesVolumes = 1 / (1 - part);
  return vite ? rapportDesVolumes ** gamma : rapportDesVolumes;
}

// La température de l'air après une compression RAPIDE, en degrés Celsius.
// (Comptée depuis le zéro absolu, elle est multipliée par le rapport des volumes à la
// puissance 0,4.)
export function temperatureApresCompressionRapide(celsius, part, gamma = GAMMA) {
  const rapportDesVolumes = 1 / (1 - part);
  return (celsius - ZERO_ABSOLU) * rapportDesVolumes ** (gamma - 1) + ZERO_ABSOLU;
}

// ---- La pompe à air ---------------------------------------------------------------------------
// La part de l'air qui reste sous la cloche après un certain nombre de coups de pompe,
// chaque coup retirant la même part de ce qui reste.
//   partRetiree : 0,5 pour « la moitié à chaque coup ».
export function airRestant(coups, partRetiree) {
  return (1 - partRetiree) ** coups;
}

// ---- Les trajets ------------------------------------------------------------------------------
// La durée d'un trajet, en secondes : distance ÷ vitesse.
export function dureeDuTrajet(distance, celerite) {
  return distance / celerite;
}

// La distance d'un obstacle d'après le retard de son écho : le son fait l'ALLER ET LE RETOUR.
export function distanceDeLEcho(retard, celerite) {
  return celerite * retard / 2;
}
