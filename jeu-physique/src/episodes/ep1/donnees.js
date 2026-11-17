/*
  ÉPISODE 1 — LA DÉCLARATION DU CONCEPTEUR
  ========================================
  CADRAGE.md : « C'est le concepteur de l'activité qui choisit. Il déclare les valeurs de
  départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. »

  Ce fichier est cette déclaration pour les scènes 1 et 2. Tout ce qui est un CHOIX de
  conception est ici, et pas dispersé dans le code d'affichage. Pour la scène 1 :

    VALEURS ADMISES   la valeur gravée sur chaque masse (100 g) ;
    VALEURS LUES      la position du bout du ressort sur la règle, à vide puis chargé ;
    VALEURS CALCULÉES la masse totale suspendue (une addition),
                      l'allongement du ressort (une soustraction de deux lectures).

  Choix de grain (décision de Jérôme, 17 novembre 2026) : l'allongement n'est PAS lu
  directement. Il est obtenu par deux lectures et une soustraction.

  Pour la scène 2 (« les flèches »), voir la fin du fichier : combien de masses pendent,
  l'échelle des flèches, et la liste de ce que la scène admet sans le démontrer.
  La scène 2 n'affiche AUCUN nombre : les forces n'y sont que des flèches. Leur valeur
  en newtons demande la valeur de g, qui n'arrive qu'à la scène 3.
*/
import {
  creerValeurLue, creerValeurAdmise, creerValeurCalculee, nombreEnLatex
} from "../../lib/valeurs.js";
import { creerRessort, positionDuBout, lireRegle } from "../../lib/ressort.js";

// ---- Les réglages de la scène ----------------------------------------------

// La valeur gravée sur chaque masse, en grammes.
export const MASSE_MARQUEE = 100;

// Combien de masses le joueur suspend en tout.
export const NOMBRE_DE_MASSES = 4;

// Avant quelle masse on demande le pari (CADRAGE.md : « avant la quatrième masse »).
export const MASSE_DU_PARI = 4;

// ---- Les fabriques de valeurs ----------------------------------------------
// Chaque fonction fabrique une valeur de l'épisode, avec son origine et la phrase
// qui sera montrée au joueur dans la fiche d'origine.

// La masse marquée numéro 1, 2, 3 ou 4 : une valeur ADMISE.
export function creerMasseMarquee(numero) {
  return creerValeurAdmise({
    symbole: "M_" + numero,
    nom: "masse marquée n° " + numero,
    nombre: MASSE_MARQUEE,
    unite: "g",
    decimales: 0,
    detail:
      "C'est la valeur gravée sur la masse par son fabricant. Nous l'acceptons " +
      "sans la vérifier : nous n'avons pas posé cette masse sur une balance."
  });
}

// La position du bout du ressort : une valeur LUE sur la règle.
//   numero : 0 pour le ressort à vide, puis 1, 2, 3, 4 selon le nombre de masses.
export function creerLecture(numero, nombre) {
  return creerValeurLue({
    symbole: "\\ell_" + numero,
    nom: numero === 0
      ? "position du bout du ressort, sans masse"
      : "position du bout du ressort, avec " + numero + (numero > 1 ? " masses" : " masse"),
    nombre: nombre,
    unite: "cm",
    decimales: 1,
    detail:
      "Lue sur la règle, en face du repère rouge. La règle est graduée en millimètres : " +
      "on retient la graduation la plus proche du repère."
  });
}

// La masse totale suspendue : une valeur CALCULÉE par addition.
//   precedente : la masse totale d'avant (null pour la première masse) ;
//   ajoutee    : la masse marquée que l'on vient de suspendre ;
//   resultat   : { nombre, unite }, le résultat rendu par Giac (ou la valeur gravée, pour la première).
export function creerMasseTotale(numero, precedente, ajoutee, resultat) {
  const symbole = "m_" + numero;

  // Première masse : la masse totale est simplement celle de la masse suspendue.
  if (precedente === null) {
    return creerValeurCalculee({
      symbole: symbole,
      nom: "masse totale suspendue au ressort",
      nombre: resultat.nombre,
      unite: resultat.unite,
      decimales: 0,
      detail: "Une seule masse pend au ressort : la masse totale est la sienne.",
      operation: symbole + " = " + ajoutee.symbole + " = " + nombreEnLatex(ajoutee),
      parents: [ajoutee]
    });
  }

  const total = { nombre: resultat.nombre, unite: resultat.unite, decimales: 0 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "masse totale suspendue au ressort",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 0,
    detail: "On ajoute la masse que l'on vient de suspendre à celles qui pendaient déjà.",
    operation:
      symbole + " = " + precedente.symbole + " + " + ajoutee.symbole + " = " +
      nombreEnLatex(precedente) + " + " + nombreEnLatex(ajoutee) + " = " + nombreEnLatex(total),
    parents: [precedente, ajoutee]
  });
}

// L'allongement du ressort : une valeur CALCULÉE par soustraction de deux lectures.
export function creerAllongement(numero, lectureChargee, lectureAVide, resultat) {
  const symbole = "x_" + numero;
  const difference = { nombre: resultat.nombre, unite: resultat.unite, decimales: 1 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "allongement du ressort, avec " + numero + (numero > 1 ? " masses" : " masse"),
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 1,
    detail:
      "L'allongement ne se lit pas directement. C'est la distance dont le bout du ressort " +
      "est descendu : la position lue avec les masses, moins la position lue sans masse.",
    operation:
      symbole + " = " + lectureChargee.symbole + " - " + lectureAVide.symbole + " = " +
      nombreEnLatex(lectureChargee) + " - " + nombreEnLatex(lectureAVide) + " = " + nombreEnLatex(difference),
    parents: [lectureChargee, lectureAVide]
  });
}

// ---- Les réglages de la scène 2 « les flèches » ------------------------------
// PROPOSITIONS DE CLAUDE (17 novembre 2026), À VALIDER PAR JÉRÔME.

// Combien de masses pendent au ressort pendant la scène 2.
// Deux, et non quatre : il reste alors autant de place sur la règle pour tirer les masses
// vers le bas (jusqu'à la position mesurée avec quatre masses) que pour les soulever
// (jusqu'à la position à vide).
export const MASSES_SCENE_2 = 2;

// L'échelle des flèches : combien de centimètres de règle pour un newton.
// Avec 3, le poids de deux masses (1,96 N) donne une flèche de 5,9 cm.
export const ECHELLE_FLECHES = 3;

// De combien de centimètres il faut écarter les masses de leur position de repos pour que
// la scène considère que le joueur les a vraiment tirées (ou soulevées).
export const ECART_QUI_COMPTE = 2;

// Ce que la scène 2 admet ou simplifie. Règle du cadrage : « ce qui est admis est dit ».
// Le joueur peut afficher cette liste sous le graphique.
export const ADMIS_SCENE_2 = [
  "Un objet qui reste immobile subit des forces qui se compensent : leur somme est nulle.",
  "Le ressort tire de la même façon chaque fois qu'il a le même allongement, que ce soit une masse ou ton doigt qui l'étire.",
  "Entre deux points mesurés dans la scène 1, le ressort se comporte comme sur ces points.",
  "Les flèches sont dessinées à côté des masses pour rester lisibles. En réalité, les deux forces agissent sur les masses, le long de la même verticale."
];

// ---- Raccourci de développement -------------------------------------------
// Rend les points que le joueur obtient en jouant la scène 1 sans se tromper :
// [{ x: 100, y: 4.9 }, { x: 200, y: 9.8 }, …] (masse en grammes, allongement en centimètres).
// Il sert uniquement à ouvrir la scène 2 directement pendant le développement
// (voir src/App.svelte), sans rejouer la scène 1 à chaque essai.
export function pointsSimulesDeLaScene1() {
  const ressort = creerRessort();
  const lectureAVide = lireRegle(positionDuBout(ressort, 0));
  const points = [];
  for (let numero = 1; numero <= NOMBRE_DE_MASSES; numero = numero + 1) {
    const masse = numero * MASSE_MARQUEE;
    const lecture = lireRegle(positionDuBout(ressort, masse));
    // Math.round(… * 10) / 10 arrondit au dixième : cela efface les miettes de calcul
    // de l'ordinateur (16.9 - 12 donne 4.899999999999999 et non 4.9).
    points.push({ x: masse, y: Math.round((lecture - lectureAVide) * 10) / 10 });
  }
  return points;
}
