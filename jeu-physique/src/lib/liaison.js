/*
  LE MONDE DES ÉPISODES 7a ET 7b : UNE LIAISON CHIMIQUE VUE COMME UN RESSORT
  =========================================================================
  Scénario : ../EPISODES-6-7.md, partie « ÉPISODE 7 ». Nombres des tables (NIST, Huber et
  Herzberg, 1979) et calculs passés au Giac du projet le 20 novembre 2026 :
    - H–³⁵Cl : raie fondamentale à 2886 cm⁻¹, soit 3,465 µm ; f = c/λ = 8,65 × 10¹³ Hz ;
      T = 1/f = 1,156 × 10⁻¹⁴ s ; k = 4π² m / T² = 495 N/m (le chlore pris pour un mur),
      481 N/m avec la masse réduite ; 516 N/m dans les tables (constante corrigée ωe).
    - D–³⁵Cl : raie à 2091 cm⁻¹, soit 4,78 µm. Prévisions : 4,90 µm (mur), 4,83 µm (masse
      réduite).

  DEUX MODÈLES, ICI :
    1. LA LUMIÈRE QUI POUSSE EN RYTHME (7a, scène « pousser au bon rythme »). La molécule est un
       oscillateur poussé : son amplitude est grande quand la lumière pousse à son rythme. La
       RÉSONANCE est une porte fermée du cadrage : elle est admise (la balançoire), pas calculée
       devant le joueur. La courbe ci-dessous sert seulement au dessin. Le creux du spectre est
       volontairement élargi (facteur de qualité 12) : la vraie bande de H–Cl s'étale de 3,3 à
       3,8 µm environ, parce que la molécule tourne aussi (c'est ce qu'Imes a vu en 1919).
    2. LA LIAISON QUI CASSE (7b, modèle de Morse). E(x) = D (1 − e^(−a x))², avec la même raideur
       qu'un ressort près du repos : k = 2 D a². Sa force plafonne à D a / 2, pour x = ln 2 / a.
       D = 4,618 eV (la profondeur du puits, des tables de spectroscopie) ; la valeur montrée au
       joueur, 431 kJ/mol, est l'énergie qu'il faut pour casser la liaison depuis son état le plus
       bas, un peu moins que D (l'écart est l'énergie de vibration qui reste : une porte fermée).
*/

export const VITESSE_DE_LA_LUMIERE = 2.998e8;   // m/s
export const LAMBDA_HCL = 3.465;                // µm, raie de H–³⁵Cl
export const LAMBDA_DCL = 4.782;                // µm, raie de D–³⁵Cl (2091 cm⁻¹)
export const MASSE_H_KG = 1.674e-27;            // kg, l'atome d'hydrogène
export const MASSE_H_U = 1.007825;              // u
export const MASSE_D_U = 2.014102;              // u, le deutérium
export const MASSE_CL_U = 34.968853;            // u, le chlore 35
export const RAIDEUR_DES_TABLES = 516;          // N/m, H–Cl comme D–Cl
export const RAIDEUR_RESSORT_SOUPLE = 4;        // N/m, celui des épisodes 2 à 5

// ---- 1. La lumière qui pousse ----------------------------------------------------------
const QUALITE = 12;

// L'amplitude de la vibration quand la lumière pousse à la longueur d'onde λ (en µm),
// ramenée à 1 au maximum. Oscillateur poussé et amorti : ω = 1/λ, au facteur près.
export function amplitudeRelative(lambda, lambda0 = LAMBDA_HCL, qualite = QUALITE) {
  const w = 1 / lambda;
  const w0 = 1 / lambda0;
  const brute = (w2) => 1 / Math.sqrt(Math.pow(w0 * w0 - w2 * w2, 2) + Math.pow((w0 * w2) / qualite, 2));
  return brute(w) / brute(w0);
}

// La part de lumière qui traverse le gaz (de 0 à 1) : elle est absorbée là où la molécule
// vibre fort. Le carré de l'amplitude règle la profondeur du creux.
export function transmission(lambda, creux = [{ lambda0: LAMBDA_HCL, profondeur: 0.9 }]) {
  let t = 1;
  for (const c of creux) {
    t = t * (1 - c.profondeur * Math.pow(amplitudeRelative(lambda, c.lambda0, c.qualite ?? QUALITE), 2));
  }
  return t;
}

// ---- 2. La liaison qui casse (Morse) -------------------------------------------------------
export const PROFONDEUR_J = 4.618 * 1.602177e-19;          // J (D = 4,618 eV)
export const PORTEE = Math.sqrt(RAIDEUR_DES_TABLES / (2 * PROFONDEUR_J)); // a, en 1/m

// Énergie (J) et force (N) pour un étirement x (en m).
export function energieDeMorse(x) {
  return PROFONDEUR_J * Math.pow(1 - Math.exp(-PORTEE * x), 2);
}
export function forceDeMorse(x) {
  return 2 * PROFONDEUR_J * PORTEE * (Math.exp(-PORTEE * x) - Math.exp(-2 * PORTEE * x));
}
export function forceDuRessort(x) {
  return RAIDEUR_DES_TABLES * x;
}
export function energieDuRessort(x) {
  return 0.5 * RAIDEUR_DES_TABLES * x * x;
}
// L'étirement où la force plafonne, et ce plafond.
export const ETIREMENT_DU_PLAFOND = Math.LN2 / PORTEE;     // m (0,037 nm)
export const FORCE_PLAFOND = forceDeMorse(ETIREMENT_DU_PLAFOND); // N (environ 7 nN)
