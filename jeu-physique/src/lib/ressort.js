/*
  LE MODÈLE DU RESSORT
  ====================
  Ce fichier est « le monde » de l'épisode 1 : il dit de combien le ressort s'allonge
  quand on y suspend une masse. Le joueur ne voit jamais ces formules ; il ne voit que
  ce que le montage lui montre, et il doit retrouver la loi par ses mesures.

  RÈGLE DE CONCEPTION : le monde simulé n'arrondit pas. Le ressort obéit à la vraie
  pesanteur (g = 9,81 N/kg), même quand le joueur choisit de calculer avec g = 10 N/kg.

  Logique pure : ni écran, ni Giac. Vérifié par ressort.test.js.
*/

// L'intensité de la pesanteur utilisée par le monde simulé, en newtons par kilogramme.
export const G_REEL = 9.81;

// Fabrique un ressort. Les valeurs par défaut sont celles de l'épisode 1.
//   raideur       : en newtons par mètre. 20 N/m : 100 g l'allongent d'environ 4,9 cm.
//   positionAVide : la position du bout du ressort sur la règle quand il ne porte rien,
//                   en centimètres. Le zéro de la règle est à la hauteur du support.
export function creerRessort(reglages = {}) {
  return {
    raideur: reglages.raideur ?? 20,
    positionAVide: reglages.positionAVide ?? 12
  };
}

// De combien le ressort s'allonge-t-il sous une masse donnée ?
//   masseEnGrammes : la masse totale suspendue, en grammes.
// Rend l'allongement en centimètres, SANS l'arrondir.
export function allongement(ressort, masseEnGrammes) {
  const masseEnKg = masseEnGrammes / 1000;
  // Le poids de la masse, en newtons : c'est lui qui tire sur le ressort.
  const poids = masseEnKg * G_REEL;
  // À l'équilibre, la force du ressort compense le poids : k × x = poids, donc x = poids / k.
  const allongementEnMetres = poids / ressort.raideur;
  return allongementEnMetres * 100;
}

// Où se trouve le bout du ressort sur la règle, en centimètres, sans arrondi ?
export function positionDuBout(ressort, masseEnGrammes) {
  return ressort.positionAVide + allongement(ressort, masseEnGrammes);
}

// Ce qu'on lit sur la règle : la graduation la plus proche, au millimètre.
// La règle est graduée en millimètres, donc on arrondit à un dixième de centimètre.
// (Les incertitudes de mesure seront traitées plus tard : ici, la lecture est sans hasard.)
export function lireRegle(positionEnCm) {
  return Math.round(positionEnCm * 10) / 10;
}
