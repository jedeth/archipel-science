/*
  ÉPISODE 2 — LA DÉCLARATION DU CONCEPTEUR
  ========================================
  CADRAGE.md : « C'est le concepteur de l'activité qui choisit. Il déclare les valeurs de
  départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. »

  Ce fichier est cette déclaration pour l'épisode 2. Tout ce qui est un CHOIX de conception
  est ici, et pas dispersé dans le code d'affichage.

  DÉCISIONS DE JÉRÔME (18 novembre 2026)
    - Un NOUVEAU ressort, plus souple que celui de l'épisode 1, et annoncé comme tel :
      4 N/m, une masse de 100 g. Un aller-retour dure presque une seconde.
    - L'AMPLITUDE est une valeur CALCULÉE : la position de lâcher lue sur la règle, moins
      la position de repos lue aussi. Le joueur tire librement ; la position se cale au
      demi-centimètre.
    - L'application chronomètre DIX allers-retours (valeur LUE) ; la PÉRIODE est CALCULÉE
      en divisant par dix.
    - Le chronomètre est parfait : ni hasard, ni dispersion.

  Les valeurs marquées « PROPOSITION DE CLAUDE » sont à valider par Jérôme à l'essai.
*/
import {
  creerValeurLue, creerValeurAdmise, creerValeurCalculee, nombreEnLatex
} from "../../lib/valeurs.js";
import { lireRegle } from "../../lib/ressort.js";
import { G_LUNE, creerOscillateur, positionDeRepos, periode, calerLEcart } from "../../lib/oscillateur.js";
import { creerPendule, tableDuPendule } from "../../lib/pendule.js";
import { lireChronometre } from "../../lib/temps.js";

// ---- Le montage ------------------------------------------------------------

// La raideur du ressort de l'épisode 2, en newtons par mètre. Celui de l'épisode 1
// faisait environ 20 N/m : celui-ci est cinq fois plus souple.
export const RAIDEUR = 4;

// La position du bout du ressort sur la règle quand il ne porte rien, en centimètres.
export const POSITION_A_VIDE = 6;

// La masse suspendue, en grammes : une seule masse marquée.
export const MASSE = 100;

// L'oscillateur de l'épisode, sur la Terre.
export function creerOscillateurDeLEpisode() {
  return creerOscillateur({ raideur: RAIDEUR, positionAVide: POSITION_A_VIDE, masseEnGrammes: MASSE });
}

// Le même ressort et la même masse, emportés sur la Lune.
export function creerOscillateurSurLaLune() {
  return creerOscillateur({
    raideur: RAIDEUR, positionAVide: POSITION_A_VIDE, masseEnGrammes: MASSE, pesanteur: G_LUNE
  });
}

// ---- Les réglages des mesures ------------------------------------------------

// Combien d'allers-retours l'application chronomètre à chaque mesure.
export const NOMBRE_D_ALLERS_RETOURS = 10;

// La position de lâcher se cale sur ce pas, en centimètres.
export const PAS_D_AMPLITUDE = 0.5;

// La plus grande amplitude permise, en centimètres. Au-delà, l'anneau sous la masse
// sortirait du dessin du montage.
export const AMPLITUDE_MAX = 6;

// La plus grande amplitude permise sur la Lune. Le ressort n'y est allongé que de 4 cm
// au repos : lâchée de plus loin, la masse remonterait au-dessus de la position à vide.
export const AMPLITUDE_MAX_SUR_LA_LUNE = 3.5;

// Combien de mesures le joueur fait dans la scène 2.
export const NOMBRE_DE_MESURES = 3;

// Cale un écart voulu par le doigt sur le pas d'amplitude, entre 0 et le maximum.
//   3,26 cm  →  3,5 cm          −1 cm  →  0 cm          9 cm  →  6 cm
export function calerLAmplitude(ecartEnCm, maximum = AMPLITUDE_MAX) {
  // Le calcul est dans src/lib/oscillateur.js : le banc de mesure s'en sert aussi.
  return calerLEcart(ecartEnCm, maximum, PAS_D_AMPLITUDE);
}

// ---- Les fabriques de valeurs ----------------------------------------------
// Chaque fonction fabrique une valeur de l'épisode, avec son origine et la phrase
// qui sera montrée au joueur dans la fiche d'origine.

// La position de repos de la masse : une valeur LUE sur la règle.
export function creerLectureDuRepos(nombre) {
  return creerValeurLue({
    symbole: "\\ell_0",
    nom: "position de repos de la masse",
    nombre: nombre,
    unite: "cm",
    decimales: 1,
    detail:
      "Lue sur la règle, en face du repère rouge, quand la masse est immobile au bout " +
      "du ressort. On retient la graduation la plus proche du repère."
  });
}

// La position d'où la masse est lâchée : une valeur LUE sur la règle.
//   numero : le numéro de la mesure (1, 2, 3…).
export function creerLectureDuLacher(numero, nombre) {
  return creerValeurLue({
    symbole: "\\ell_" + numero,
    nom: "position de lâcher, mesure n° " + numero,
    nombre: nombre,
    unite: "cm",
    decimales: 1,
    detail:
      "Lue sur la règle, en face du repère rouge, à l'instant où tu as lâché la masse."
  });
}

// L'amplitude : une valeur CALCULÉE par soustraction de deux lectures.
//   resultat : { nombre, unite }, le résultat rendu par Giac.
export function creerAmplitude(numero, lectureDuLacher, lectureDuRepos, resultat) {
  const symbole = "A_" + numero;
  const difference = { nombre: resultat.nombre, unite: resultat.unite, decimales: 1 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "écart de la masse à sa position de repos, au lâcher (mesure n° " + numero + ")",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 1,
    detail:
      "De combien la masse a été écartée de sa position de repos avant d'être lâchée : " +
      "la position de lâcher, moins la position de repos. Elle ne se lit pas directement.",
    operation:
      symbole + " = " + lectureDuLacher.symbole + " - " + lectureDuRepos.symbole + " = " +
      nombreEnLatex(lectureDuLacher) + " - " + nombreEnLatex(lectureDuRepos) + " = " +
      nombreEnLatex(difference),
    parents: [lectureDuLacher, lectureDuRepos]
  });
}

// La durée de dix allers-retours : une valeur LUE au chronomètre.
//   objet : ce qui oscille, pour la phrase de la fiche (« la masse », « le pendule »).
export function creerDuree(numero, nombre, objet = "la masse") {
  return creerValeurLue({
    symbole: "t_{" + numero + "}",
    nom: "durée de " + NOMBRE_D_ALLERS_RETOURS + " allers-retours (mesure n° " + numero + ")",
    nombre: nombre,
    unite: "s",
    decimales: 2,
    detail:
      "Lue au chronomètre de l'application, déclenché à l'instant du lâcher et arrêté " +
      "quand " + objet + " revient pour la dixième fois à son point de départ. Le " +
      "chronomètre affiche les centièmes de seconde."
  });
}

// La période : une valeur CALCULÉE, la durée de dix allers-retours divisée par dix.
//   resultat : { nombre, unite }, le résultat rendu par Giac.
export function creerPeriode(numero, duree, resultat) {
  const symbole = "T_{" + numero + "}";
  const quotient = { nombre: resultat.nombre, unite: resultat.unite, decimales: 3 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "durée d'un aller-retour (mesure n° " + numero + ")",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 3,
    detail:
      "Un aller-retour est trop bref pour être chronométré seul avec précision. On en " +
      "chronomètre dix, puis on divise la durée par dix : l'erreur de lecture du " +
      "chronomètre est elle aussi divisée par dix.",
    operation:
      symbole + " = \\dfrac{" + duree.symbole + "}{" + NOMBRE_D_ALLERS_RETOURS + "} = \\dfrac{" +
      nombreEnLatex(duree) + "}{" + NOMBRE_D_ALLERS_RETOURS + "} = " + nombreEnLatex(quotient),
    parents: [duree]
  });
}

// L'intensité de la pesanteur sur la Lune : une valeur ADMISE, et arrondie.
export function creerPesanteurLunaire() {
  return creerValeurAdmise({
    symbole: "g_L",
    nom: "intensité de la pesanteur sur la Lune, arrondie",
    nombre: 1.6,
    unite: "N/kg",
    decimales: 1,
    detail:
      "Valeur tirée d'une table : nous ne l'avons pas mesurée. Sur la Lune, chaque " +
      "kilogramme pèse environ 1,6 newton, soit six fois moins que sur la Terre."
  });
}

// ---- Les flèches de la scène 3 (PROPOSITIONS DE CLAUDE) ------------------------

// Les deux amplitudes comparées dans la scène des flèches, en centimètres : l'une est
// le double de l'autre.
export const PETITE_AMPLITUDE = 2;
export const GRANDE_AMPLITUDE = 4;

// L'échelle des flèches de force : combien de centimètres de règle pour un newton.
// À 4 cm de la position de repos, la force de rappel vaut 0,16 N : une flèche de 4 cm.
export const ECHELLE_DES_FORCES = 25;

// L'échelle des flèches de vitesse : combien de centimètres de règle pour un centimètre
// par seconde. La vitesse maximale à 4 cm d'amplitude est d'environ 25 cm/s : 3,8 cm.
export const ECHELLE_DES_VITESSES = 0.15;

// Les réglages de vitesse proposés pour la seconde masse (« elle va … fois plus vite »).
export const FACTEURS_DE_VITESSE = [1, 1.5, 2, 3];

// Combien d'allers-retours de la première masse dure un essai de réglage.
export const ALLERS_RETOURS_DE_L_ESSAI = 4;

// ---- La scène « Terre et Lune » (PROPOSITIONS DE CLAUDE) ------------------------

// L'échelle des flèches de force dans cette scène, en centimètres de règle par newton.
// Le poids de la masse sur la Terre (0,98 N) y donne une flèche de 9,8 cm.
export const ECHELLE_TERRE_LUNE = 10;

// De combien la masse est écartée de sa position de repos pour comparer les forces, en cm.
export const ECART_TERRE_LUNE = 3;

// ---- Le pendule de la scène 4 (PROPOSITIONS DE CLAUDE) --------------------------

// La longueur du fil, en centimètres.
export const LONGUEUR_DU_PENDULE = 25;

// Les deux angles de lâcher, en degrés. CADRAGE.md : « un pendule lâché à 60° ».
export const PETIT_ANGLE = 10;
export const GRAND_ANGLE = 60;

export function creerPenduleDeLEpisode() {
  return creerPendule({ longueurEnCm: LONGUEUR_DU_PENDULE });
}

// ---- Ce que l'épisode admet ----------------------------------------------------
// Règle du cadrage : « ce qui est admis est dit ». Ces listes sont montrées au joueur.

export const ADMIS_DU_MONTAGE = [
  "Ici, pas de frottement : une fois lâchée, la masse oscille sans jamais ralentir. Un vrai ressort finit par s'arrêter.",
  "Ici, le ressort ne pèse rien.",
  "Le ressort obéit à la loi de l'épisode 1 : sa force est proportionnelle à son allongement.",
  "La masse marquée fait bien 100 g : c'est la valeur gravée par son fabricant."
];

export const ADMIS_TERRE_LUNE = [
  "La pesanteur sur la Lune, environ 1,6 newton par kilogramme, est une valeur tirée d'une table.",
  "Le ressort se comporte sur la Lune comme sur la Terre : sa raideur ne dépend pas de l'endroit.",
  "Un objet qui reste immobile subit des forces qui se compensent : leur somme est nulle."
];

export const ADMIS_DES_FLECHES = [
  "La force de rappel est la somme du poids et de la force du ressort. Dans l'épisode 1, tu as vu qu'elle ne dépend que de l'écart à la position de repos.",
  "Une force plus grande fait changer la vitesse plus vite. On l'admet ici ; ce sera le sujet d'un prochain épisode.",
  "Les flèches sont dessinées à côté des masses pour rester lisibles."
];

export const ADMIS_DU_PENDULE = [
  "Ici, pas de frottement : le pendule ne ralentit pas.",
  "Le fil ne pèse rien et ne s'allonge pas ; la bille est toute petite.",
  "L'angle de lâcher est celui qu'indique le rapporteur dessiné derrière le pendule."
];

// ---- Passer d'une scène à l'autre -------------------------------------------

// Rend les points du graphique « période en fonction de l'amplitude » à partir des
// mesures du carnet : [{ x: 2, y: 0.993 }, …] (amplitude en cm, période en secondes).
export function pointsDesMesures(mesures) {
  return mesures.map((m) => ({ x: m.amplitude.nombre, y: m.periode.nombre }));
}

// Arrondit un nombre à tant de décimales, pour effacer les miettes de calcul de l'ordinateur.
function arrondir(nombre, decimales) {
  return Number(nombre.toFixed(decimales));
}

// RACCOURCI DE DÉVELOPPEMENT. Rend le carnet qu'un joueur obtient en jouant les scènes 1
// et 2 sans se tromper, avec trois mesures à 2, 4 et 6 cm. Il sert uniquement à ouvrir
// directement une étape de l'épisode pendant le développement (voir src/App.svelte).
// Les calculs sont faits ici par JavaScript ; dans le jeu, c'est Giac qui les fait.
export function carnetSimule() {
  const oscillateur = creerOscillateurDeLEpisode();
  const repos = positionDeRepos(oscillateur);
  const lectureDuRepos = creerLectureDuRepos(lireRegle(repos));

  const mesures = [2, 4, 6].map((ecart, i) => {
    const numero = i + 1;
    const lectureDuLacher = creerLectureDuLacher(numero, lireRegle(repos + ecart));
    const amplitude = creerAmplitude(numero, lectureDuLacher, lectureDuRepos,
      { nombre: arrondir(lectureDuLacher.nombre - lectureDuRepos.nombre, 1), unite: "cm" });
    const duree = creerDuree(numero, lireChronometre(NOMBRE_D_ALLERS_RETOURS * periode(oscillateur)));
    const laPeriode = creerPeriode(numero, duree,
      { nombre: arrondir(duree.nombre / NOMBRE_D_ALLERS_RETOURS, 3), unite: "s" });
    return { amplitude: amplitude, lectureDuLacher: lectureDuLacher, duree: duree, periode: laPeriode };
  });

  return { pari: { id: "autant", texte: "Aussi longtemps" }, lectureDuRepos: lectureDuRepos, mesures: mesures };
}

// Ce que lira le joueur au chronomètre pour le pendule, à un angle donné : la durée de
// dix allers-retours, en secondes. (Sert aux tests et à la scène 4.)
export function dureeLueDuPendule(angleEnDegres) {
  const table = tableDuPendule(creerPenduleDeLEpisode(), angleEnDegres);
  return lireChronometre(NOMBRE_D_ALLERS_RETOURS * table.periode);
}
