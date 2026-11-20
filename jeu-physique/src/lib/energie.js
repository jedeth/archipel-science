/*
  LE RESSORT COUCHÉ ET SES DEUX ÉNERGIES
  ======================================
  Ce fichier est « le monde » des épisodes 5a et 5b : le ressort souple (4 N/m) couché sur
  une table et fixé à un mur, avec la masse de 100 g au bout. La table est parfaitement
  glissante : rien ne freine la masse.

  CE QUE LE MONDE ADMET (et que les épisodes disent au joueur) :
    - pas de frottement ;
    - le ressort ne pèse rien ;
    - la pesanteur et la table se compensent : elles n'agissent pas sur le mouvement, qui
      est horizontal (c'est pour cela qu'on a couché le ressort : CADRAGE.md, section 5) ;
    - le ressort obéit à la loi de l'épisode 1, en compression comme en extension.

  REPÈRE : x est l'ÉCART de la masse à sa position de repos, en centimètres, POSITIF VERS
  LA DROITE (le ressort est étiré), négatif vers le mur (il est comprimé). Le temps est en
  secondes. Au lâcher (t = 0), la masse est à l'écart A, immobile.

  LES DEUX JAUGES (épisode 5a, scène 2) mesurent deux énergies, en millijoules :
    - « ressort »   : ½ k x²   (k en N/m, x en mètres : des joules) ;
    - « mouvement » : ½ m v²   (m en kg, v en m/s : des joules).
  Elles s'affichent d'abord en CARREAUX, sans unité : le nom et l'unité viennent après la
  chose (décision du scénario, EPISODES-4-5.md, IV.14). Un carreau vaut 0,2 mJ ; le joueur
  le découvre à la scène 3.

  Logique pure : ni écran, ni Giac. Vérifié par energie.test.js.
*/

export const RAIDEUR = 4;          // N/m : le ressort souple des épisodes 2 à 4
export const MASSE = 100;          // g
export const MILLIJOULES_PAR_CARREAU = 0.2;

// La pulsation, en radians par seconde : elle règle la cadence (voir oscillateur.js).
function pulsation(raideur, masseEnGrammes) {
  return Math.sqrt(raideur / (masseEnGrammes / 1000));
}

// La durée d'un aller-retour, en secondes : 2π √(m/k). Elle ne dépend pas de l'amplitude.
export function periode(raideur = RAIDEUR, masseEnGrammes = MASSE) {
  return (2 * Math.PI) / pulsation(raideur, masseEnGrammes);
}

// L'écart de la masse à l'instant t, en cm, lâchée à l'écart A (en cm) sans élan.
export function ecartALInstant(amplitude, t, raideur = RAIDEUR, masseEnGrammes = MASSE) {
  return amplitude * Math.cos(pulsation(raideur, masseEnGrammes) * t);
}

// La vitesse de la masse à l'instant t, en cm/s (positive vers la droite).
export function vitesseALInstant(amplitude, t, raideur = RAIDEUR, masseEnGrammes = MASSE) {
  const w = pulsation(raideur, masseEnGrammes);
  return -amplitude * w * Math.sin(w * t);
}

// L'énergie du ressort, ½ k x², en millijoules, pour un écart x en cm.
export function energieDuRessort(ecartEnCm, raideur = RAIDEUR) {
  const x = ecartEnCm / 100;                     // en mètres
  return 0.5 * raideur * x * x * 1000;           // joules → millijoules
}

// L'énergie du mouvement, ½ m v², en millijoules, pour une vitesse en cm/s.
export function energieDuMouvement(vitesseEnCmParS, masseEnGrammes = MASSE) {
  const v = vitesseEnCmParS / 100;               // en m/s
  return 0.5 * (masseEnGrammes / 1000) * v * v * 1000;
}

// Les deux jauges à l'instant t, en carreaux : { ressort, mouvement, total }.
export function jaugesALInstant(amplitude, t) {
  const ressort = energieDuRessort(ecartALInstant(amplitude, t)) / MILLIJOULES_PAR_CARREAU;
  const mouvement = energieDuMouvement(vitesseALInstant(amplitude, t)) / MILLIJOULES_PAR_CARREAU;
  return { ressort, mouvement, total: ressort + mouvement };
}

// La force du ressort sur le doigt qui le comprime de x (en cm), en newtons : k x.
export function forceDuRessort(compressionEnCm, raideur = RAIDEUR) {
  return raideur * (compressionEnCm / 100);
}

// Cale un écart voulu par le doigt au demi-centimètre, entre deux bornes, en cm.
export function calerAuDemiCentimetre(ecartEnCm, minimum, maximum) {
  const cale = Math.round(ecartEnCm * 2) / 2;
  return Math.min(maximum, Math.max(minimum, cale));
}
