/*
  ÎLE « LES PARTS DU GÂTEAU » — D'OÙ VIENNENT LES MOTS
  ====================================================
  Trois mots arrivent à l'étape 1 : fraction, dénominateur, numérateur. Leur histoire est
  racontée dans l'écran de la trouvaille, après la découverte.

  RÈGLE DE LA MAISON : rien n'est écrit ici de mémoire. Chaque affirmation a sa source, lue
  à la date indiquée, rangée dans SOURCES et montrée au joueur qui la demande.
*/

// Les pastilles d'étymologie de l'étape 1.
export const PASTILLES = [
  {
    terme: "Fraction",
    origine: "Du latin « fractio », l'action de briser. Vers 1187, en français, le mot désigne le geste de rompre le pain. En 1273, il veut dire « partie d'un tout »."
  },
  {
    terme: "Dénominateur",
    origine: "Du latin « denominator », celui qui nomme. C'est lui qui donne son nom à la part : quart, sixième, huitième."
  },
  {
    terme: "Numérateur",
    origine: "Du latin « numerator », celui qui compte. Il compte les parts que l'on prend."
  },
  {
    terme: "1484",
    origine: "Cette année-là, Nicolas Chuquet écrit les deux mots, numérateur et dénominateur, dans son livre de calcul, le « Triparty »."
  }
];

export const SOURCES = [
  {
    affirmation: "« Fraction » : vers 1187, « action de rompre (le pain) » ; 1273, « partie d'un tout » ; emprunté au bas latin fractio, « action de briser ».",
    source: "Trésor de la langue française informatisé, étymologie de « fraction », cnrtl.fr/etymologie/fraction",
    consulteLe: "2 décembre 2026"
  },
  {
    affirmation: "« Numérateur » : 1484, Nicolas Chuquet, Triparty ; emprunté au bas latin numerator, « celui qui compte ».",
    source: "Trésor de la langue française informatisé, étymologie de « numérateur », cnrtl.fr/etymologie/numérateur",
    consulteLe: "2 décembre 2026"
  },
  {
    affirmation: "« Dénominateur » : 1484, Nicolas Chuquet ; emprunté au bas latin denominator, « celui qui nomme ».",
    source: "Trésor de la langue française informatisé, étymologie de « dénominateur », cnrtl.fr/etymologie/dénominateur",
    consulteLe: "2 décembre 2026"
  }
];
