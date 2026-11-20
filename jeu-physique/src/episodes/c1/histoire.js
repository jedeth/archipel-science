/*
  ÉPISODE C1 — L'HISTOIRE ET SES SOURCES
  ======================================
  Vérifié le 20 novembre 2026 (sources ouvertes, voir SOURCES) :
    - en 1800, à Londres, le chirurgien Anthony Carlisle et le chimiste-ingénieur William
      Nicholson montent la pile décrite par Volta ; Banks avait montré la lettre à Carlisle ;
      une goutte d'eau posée sur le disque du haut « pour un meilleur contact » donne des
      bulles (Electrochemical Society) ;
    - la lettre de Volta est datée du 20 mars 1800, lue à la Royal Society le 26 juin, publiée
      la même année dans les Philosophical Transactions (Royal Society ; Lehigh) ;
    - c'est Ritter qui recueille les deux gaz séparément ; aucun rapport de volumes n'est
      attribué à Carlisle et Nicholson (Electrochemical Society) ;
    - Davy isole le potassium et le sodium en 1807, par l'électricité (Science History Institute) ;
    - les sous-marins nucléaires : dioxygène par électrolyse, dihydrogène rejeté à la mer
      (A. Cook, Atmosphere control in nuclear submarines) ;
    - avec des électrodes de graphite, moins de gaz, et un rapport pas forcément 2 (Kim, Paik
      et Rhee, J. Chem. Educ. 2021).
  NON RETENU faute de source primaire lue : le jour exact (30 avril ?) et les « 17
  demi-couronnes ». PAS D'EXPÉRIENCE À LA MAISON : aucun protocole sûr n'a été trouvé dans
  une source d'enseignement ; il est à faire relire avant d'en proposer un.
*/

export const ANNEE = 1800;

export const PASTILLES = [
  {
    terme: "atome",
    origine:
      "Du grec « atomos », qu'on ne peut pas couper. Le mot est français vers 1350-1400 ; son " +
      "sens de chimiste date de 1845. On a appris depuis à couper l'atome : le mot garde le nom " +
      "d'une idée abandonnée."
  },
  {
    terme: "molécule",
    origine: "Formé en 1674 sur le latin « moles », la masse : une « petite masse »."
  },
  {
    terme: "électrolyse",
    origine:
      "De l'anglais « electrolysis », sur le modèle d'« analysis », avec le grec « lusis », la " +
      "dissolution, le fait de délier : délier par l'électricité. Le mot est formé en 1834 par " +
      "Faraday, avec l'aide du savant William Whewell ; il arrive en français en 1856."
  },
  {
    terme: "sodium",
    origine:
      "Créé par Humphry Davy en 1807, sur l'anglais « soda », la soude : c'est de la soude qu'il " +
      "tire ce métal, avec une grande pile. Il arrive en français en 1808. Son symbole, Na, vient " +
      "d'un autre nom : le latin « natrium », du natron."
  }
];

export const VOLTA = {
  texte:
    "Le 20 mars 1800, Alessandro Volta écrit de Côme à Joseph Banks, le président de la Royal " +
    "Society de Londres : il décrit une pile de disques de métal qui donne un courant continu. " +
    "Banks montre la lettre à son ami Anthony Carlisle, chirurgien, qui monte une pile avec " +
    "William Nicholson. Pour améliorer un contact, ils posent une goutte d'eau sur le disque du " +
    "haut : des bulles apparaissent. La lettre de Volta n'est lue à la Royal Society que le 26 " +
    "juin : la découverte qu'elle a rendue possible est déjà faite.",
  davy:
    "Sept ans plus tard, en 1807, Humphry Davy fait passer le courant d'une grande pile dans la " +
    "potasse, puis dans la soude, et en tire deux métaux inconnus : le potassium et le sodium. " +
    "L'électrolyse ne fait pas que défaire l'eau : elle découvre des éléments."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "Carlisle et Nicholson ont mesuré deux fois plus de dihydrogène que de dioxygène.",
  reponse: "legende",
  explication:
    "Aucune source lue ne leur attribue ce rapport. La même année, l'Allemand Johann Ritter " +
    "recueille les deux gaz séparément. Le rapport de 2 pour 1 sera mesuré avec soin plus tard, " +
    "et il ne tombe pas toujours juste : avec des électrodes de graphite (des mines de crayon), " +
    "on recueille moins de gaz, et le rapport n'est pas forcément 2.",
  commentaires: {
    vrai: "Non, pas eux.",
    legende: "Légende, en effet.",
    presque: "Pas même presque : aucune source lue ne leur attribue de rapport."
  }
};

export const SOURCES = [
  {
    affirmation: "Carlisle (chirurgien) et Nicholson (chimiste-ingénieur), la lettre montrée par Banks, la goutte d'eau, les bulles ; Ritter recueille les deux gaz séparément.",
    source: "Electrochemical Society, « Pillars of modern electrochemistry », knowledge.electrochem.org",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "La lettre de Volta : datée du 20 mars 1800, lue le 26 juin ; Philosophical Transactions 90 (1800), p. 403-431.",
    source: "Royal Society, « Making Science », L&P/11/137 ; bibliothèques de l'université Lehigh, exposition « Royal Society »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Davy, 1807 : le potassium et le sodium par l'électricité.",
    source: "Science History Institute, « Science and Celebrity : Humphry Davy's Rising Star »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Les sous-marins : dioxygène fabriqué par électrolyse, dihydrogène rejeté à la mer.",
    source: "A. Cook, « Atmosphere control in nuclear submarines », Institute of Marine Engineering, Science and Technology",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Avec du graphite, moins de gaz, et un rapport pas forcément 2.",
    source: "Kim, Paik et Rhee, Journal of Chemical Education 98 (2021), p. 2381-2386",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Les pastilles atome, molécule, électrolyse, sodium.",
    source: "Trésor de la langue française informatisé (CNRTL), rubriques étymologie",
    consulteLe: "20 novembre 2026"
  }
];
