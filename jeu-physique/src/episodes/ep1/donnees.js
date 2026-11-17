/*
  ÉPISODE 1 — LA DÉCLARATION DU CONCEPTEUR
  ========================================
  CADRAGE.md : « C'est le concepteur de l'activité qui choisit. Il déclare les valeurs de
  départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. »

  Ce fichier est cette déclaration pour la scène 1. Tout ce qui est un CHOIX de conception
  est ici, et pas dispersé dans le code d'affichage :

    VALEURS ADMISES   la valeur gravée sur chaque masse (100 g) ;
    VALEURS LUES      la position du bout du ressort sur la règle, à vide puis chargé ;
    VALEURS CALCULÉES la masse totale suspendue (une addition),
                      l'allongement du ressort (une soustraction de deux lectures).

  Choix de grain (décision de Jérôme, 17 novembre 2026) : l'allongement n'est PAS lu
  directement. Il est obtenu par deux lectures et une soustraction.
*/
import {
  creerValeurLue, creerValeurAdmise, creerValeurCalculee, nombreEnLatex
} from "../../lib/valeurs.js";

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
