/*
  ÉPISODE V4 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  BOYLE, 1660. Robert Boyle publie à Oxford les « New Experiments Physico-Mechanicall,
  Touching the Spring of the Air ». Robert Hooke l'a aidé à construire la pompe à air. Dans
  l'expérience 27, une montre est suspendue par un fil sous la cloche de verre ; quand on
  retire l'air, on cesse d'entendre son tic-tac.
    NUANCE : un musée de Florence décrit l'expérience avec une cloche ; la Royal Society,
    avec une montre. Le jeu suit la Royal Society.

  NEWTON, 1687. Les Principia contiennent un calcul de la vitesse du son : 979 pieds anglais
  par seconde (298 m/s), trop petit d'environ 15 %. La première édition donnait 968 pieds.
  Les mesures du temps donnaient 1 142 pieds. Pour combler l'écart, Newton a ajouté des
  corrections (notamment l'« épaisseur » des particules de l'air) que rien ne justifiait.

  PARIS, 1738. L'Académie des sciences fait tirer le canon de nuit, entre l'Observatoire,
  Montmartre, Fontenay-aux-Roses et Montlhéry. Résultat : 173 toises par seconde par temps
  calme ; ramené à 0 °C, 332 ou 333 m/s selon les sources.
    NON VÉRIFIÉ : la distance entre les stations (23 km ou 28,5 km selon les sources). Le
    jeu ne la donne pas.

  LAPLACE, 1816. Le 23 décembre 1816, Laplace lit devant l'Académie des sciences une note
  « Sur la vitesse du son dans l'air et dans l'eau » : la chaleur dégagée par la compression
  augmente le ressort de l'air, donc la vitesse du son.
    NON VÉRIFIÉ : la valeur du nombre que Laplace a utilisée en 1816. Le jeu prend 1,4, la
    valeur d'aujourd'hui, et le dit.

  VILLEJUIF ET MONTLHÉRY, 1822. Sur la proposition de Laplace, le Bureau des longitudes fait
  refaire la mesure. Les nuits des 21 et 22 juin 1822, à partir de onze heures du soir, deux
  canons tirent chacun leur tour. Prony, Mathieu et Arago sont à Villejuif ; Humboldt,
  Bouvard et Gay-Lussac à Montlhéry. Distance : 9 549,6 toises (18 612 m). Durée moyenne :
  54,6 s. Température : 15,9 °C. Vitesse : 340,89 m/s.
    La distance et la durée viennent d'un sujet de baccalauréat de 2010, qui cite un traité
    de physique de 1836 ; la vitesse et la température, des Annales de chimie et de physique.
    Le mémoire d'Arago lui-même n'a pas été lu en entier.

  COLLADON ET STURM, 1826. Sur le lac Léman, entre Rolle et Thonon : une cloche frappée sous
  l'eau, un éclair de poudre au même instant, un cornet plongé dans le lac pour écouter.
  13 487 m en 9,4 s : 1 435 m/s, dans une eau à 8 °C.
    NUANCE : certaines sources donnent 1827.

  LE MOT « ÉCHO ». Dictionnaire de l'Académie française, 9e édition : XIIIe siècle ; emprunté
  du latin echo, lui-même du grec êkhô, « son, bruit répercuté, rumeur ». Etymonline : dans
  la mythologie, Écho est une nymphe des montagnes, éprise de Narcisse, dont il ne resta
  que la voix. Le Trésor de la langue française n'a pas pu être ouvert.
*/

// Le lieu et la date, pour l'accroche.
export const LIEU = "Oxford";
export const DATE = "vers 1660";

// Les sources des faits de l'enquête (les quatre temps de l'épisode).
export const SOURCES = [
  {
    affirmation: "En 1660, Boyle, aidé de Hooke, suspend une montre sous la cloche de sa pompe à air : le tic-tac s'éteint quand l'air s'en va.",
    source: "Royal Society, « Making waves » (2024) ; Science History Institute, « Full Boyle »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Newton calcule 979 pieds anglais par seconde (298 m/s), trop peu d'environ 15 %.",
    source: "Wikipédia (en anglais), article « Speed of sound » ; B. S. Finn, « Laplace and the Speed of Sound », Isis, 1964",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "En 1738, l'Académie des sciences fait tirer le canon de nuit autour de Paris : 332 ou 333 m/s, ramené à 0 °C.",
    source: "Encyclopædia Britannica, « Acoustics : Measuring the speed of sound » ; Techno-Science, « Vitesse du son »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le 23 décembre 1816, Laplace explique l'écart par la chaleur que dégage la compression de l'air.",
    source: "Laplace, « Sur la vitesse du son dans l'air et dans l'eau », Annales de chimie et de physique, 1816 (traduction anglaise de B. Roberts)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les nuits des 21 et 22 juin 1822, entre Villejuif et Montlhéry : 18 612 m, 54,6 s, 15,9 °C, 340,89 m/s.",
    source: "Baccalauréat S, métropole, septembre 2010, exercice II (labolycee.org) ; Annales de chimie et de physique ; Arago, « Vitesse du son », Œuvres complètes",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : d'où viennent les mots de l'épisode.
export const PASTILLES = [
  { terme: "Écho", origine: "Du latin echo, lui-même du grec êkhô : « son, bruit répercuté ». Dans la mythologie grecque, Écho est une nymphe des montagnes, dont il ne resta que la voix." }
];

// La carte de 1822.
export const NUITS_DE_1822 = {
  titre: "Villejuif et Montlhéry, 21 et 22 juin 1822",
  texte: "À onze heures du soir, deux canons se répondent à dix-huit kilomètres l'un de l'autre. Prony, Mathieu et Arago écoutent à Villejuif ; Humboldt, Bouvard et Gay-Lussac à Montlhéry. Chacun note sur son chronomètre le temps entre la lueur et le bruit.",
  suite: "C'est Laplace qui avait proposé de refaire la mesure de 1738, avec des chronomètres plus précis et des tirs dans les deux sens."
};

// La carte « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "newton",
    affirmation: "Voyant son calcul trop court, Newton y a ajouté des corrections sans fondement, jusqu'à retomber sur la mesure.",
    reponse: "vrai",
    verdict: "C'est vrai.",
    explication: "Son calcul donnait 979 pieds par seconde, les mesures 1 142. Dans une édition suivante de son livre, il invoque notamment l'épaisseur des particules de l'air, et retrouve le bon nombre. Ces raisons ne tenaient pas. Il a fallu attendre Laplace, plus d'un siècle après."
  }
];

export const BONUS = {
  titre: "Bonus : et dans l'eau ?",
  texte: "En 1826, sur le lac Léman, Jean-Daniel Colladon et Charles Sturm frappent une cloche sous l'eau. Au même instant, un éclair de poudre part de la barque. Dans une autre barque, à 13 487 m, on écoute avec un cornet plongé dans le lac : le son arrive 9,4 secondes après l'éclair.",
  suite: "Cela fait 1 435 m/s : plus de quatre fois la vitesse du son dans l'air. L'eau est bien plus lourde que l'air, mais son « ressort » est immensément plus raide."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Les observateurs de 1822 : Prony, Mathieu et Arago à Villejuif ; Humboldt, Bouvard et Gay-Lussac à Montlhéry ; l'expérience est faite sur la proposition de Laplace.",
    source: "J. Tyndall, « On the Motions of Sound », Popular Science Monthly, août 1875 (Wikisource) ; Arago, « Vitesse du son », Œuvres complètes",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Newton ajoute des corrections sans fondement (« crassitude » des particules de l'air) pour retrouver la mesure de 1 142 pieds.",
    source: "Wikipédia (en anglais), article « Speed of sound » ; W. Whewell, History of the Inductive Sciences, 1858",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "En 1826, Colladon et Sturm mesurent la vitesse du son dans le lac Léman : 13 487 m en 9,4 s, soit 1 435 m/s.",
    source: "Université de Genève, revue Campus n° 106 ; arXiv 1710.03777 ; Discovery of Sound in the Sea (dosits.org)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "« Écho » vient du latin echo, du grec êkhô ; Écho est une nymphe de la mythologie.",
    source: "Dictionnaire de l'Académie française, 9e édition ; Etymonline",
    consulteLe: "22 novembre 2026"
  }
];
