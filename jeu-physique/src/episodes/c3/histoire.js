/*
  ÉPISODE C3 — L'HISTOIRE ET SES SOURCES
  ======================================
  Vérifié le 22 novembre 2026 (sources ouvertes, voir SOURCES) :
    - Volta, 1776 : il recueille le gaz qui monte en petites bulles des eaux boueuses du lac
      Majeur, « l'air inflammable natif des marais » (Museo Galileo) ; ses lettres au père
      Carlo Giuseppe Campi (les deux premières datées des 14 et 21 novembre 1776). Le jour de
      l'observation n'est pas sûr : on dit « en 1776 ». Franklin avait entendu parler du gaz
      des marais dès 1764 : Volta n'est pas le premier à l'avoir vu brûler ;
    - Hofmann, 1865, Royal Institution : boules de croquet colorées (hydrogène blanc, oxygène
      rouge, carbone noir…), reliées par des tiges métalliques ; modèles plats, méthane plat ;
      le tétraèdre : van 't Hoff et Le Bel, chacun de son côté, en 1874.
  NON RETENU faute de source ouverte : le bâton, le flacon renversé, Angera, le 7 avril 1865,
  le « croquet de table », les tubes de laiton.
*/

export const PASTILLES = [
  {
    terme: "méthane",
    origine:
      "Tiré de « méthyle », lui-même tiré de « méthylène », un mot de 1835 fait sur le grec " +
      "« methu », la boisson fermentée, et « hulê », le bois : « l'esprit-de-bois », un alcool " +
      "qu'on tirait du bois. « Méthane » arrive en français vers 1876. Son nom n'a donc rien à " +
      "voir avec les marais où Volta l'a recueilli."
  },
  {
    terme: "combustion",
    origine:
      "Du latin « combustio », l'action de brûler (en français vers 1180, au sens d'incendie). " +
      "Avec Lavoisier, brûler devient une combinaison avec l'oxygène de l'air."
  },
  {
    terme: "carbone",
    origine:
      "Du latin « carbo », le charbon. Le mot est de 1787, dans la nomenclature chimique de " +
      "Guyton de Morveau et de ses amis, dont Lavoisier : le charbon est presque du carbone pur."
  },
  {
    terme: "tétraèdre",
    origine:
      "Du grec « tetraedron », figure à quatre faces (en français dès 1542). " +
      "C'est la forme du méthane, le carbone au centre, un hydrogène à chaque sommet."
  }
];

export const VOLTA = {
  texte:
    "En 1776, sur le lac Majeur, en Italie, Alessandro Volta voit monter de petites bulles des " +
    "eaux boueuses du bord. Il recueille ce gaz : il brûle. D'autres avaient déjà vu brûler le " +
    "gaz des marais ; Volta l'étudie, l'appelle « l'air inflammable natif des marais », et le " +
    "raconte dans des lettres au père Campi. C'est le méthane, le gaz de ville."
};

export const HOFMANN = {
  texte:
    "Londres, 1865. Devant le public de la Royal Institution, le chimiste August Wilhelm " +
    "Hofmann montre des molécules faites de boules de croquet, reliées par des tiges de métal, " +
    "une couleur par sorte d'atome : l'hydrogène blanc, l'oxygène rouge, le carbone noir. Ses " +
    "modèles sont plats, son méthane aussi. La pyramide n'est proposée qu'en 1874, par van 't " +
    "Hoff et Le Bel, chacun de son côté. Les couleurs de ta boîte ressemblent encore à celles de ces boules."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "Les atomes ont une couleur.",
  explication:
    "La couleur qu'on voit est celle d'une matière faite d'innombrables atomes ; un atome seul " +
    "n'a pas de couleur qu'on puisse peindre sur une boule. " +
    "Le carbone noir, l'oxygène rouge, l'hydrogène blanc sont une convention des boîtes de " +
    "modèles, née des boules colorées de Hofmann et de ses successeurs. Le charbon est noir, " +
    "mais l'oxygène est un gaz incolore.",
  commentaires: {
    vrai: "Non : une convention.",
    presque: "Pas même presque : une convention.",
    legende: "Légende, en effet."
  }
};

export const SOURCES = [
  {
    affirmation: "Volta, 1776 : le gaz recueilli au lac Majeur, « l'air inflammable natif des marais ».",
    source: "Museo Galileo, catalogue en ligne, « Methane » ; Christie's, notice des « Lettere sull'aria infiammabile nativa delle paludi » (lettres des 14 et 21 novembre 1776)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Franklin entend parler du gaz des marais en 1764.",
    source: "K. Olsen, « Methane », Montclair State University",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Hofmann, 1865, Royal Institution : boules de croquet, couleurs, modèles plats ; van 't Hoff et Le Bel, chacun de son côté.",
    source: "Dataphys, « Hofmann's croquet ball models » ; H. Rzepa, blog de l'Imperial College ; Science History Institute, « Jacobus Henricus van 't Hoff »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le gaz naturel (gaz de ville), autour de 95 % de méthane ; le monoxyde de carbone, 3 000 à 4 000 intoxications par an en France.",
    source: "Connaissance des énergies, « Gaz naturel » ; Santé publique France, « Monoxyde de carbone » et communiqué du 26 novembre 2025",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les pastilles méthane (méthylène 1835, méthane vers 1876), combustion, carbone (1787), tétraèdre (1542).",
    source: "Trésor de la langue française informatisé (CNRTL), rubriques étymologie",
    consulteLe: "22 novembre 2026"
  }
];
