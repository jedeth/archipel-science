/*
  ÉPISODE V5 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  YOUNG, 1802. Thomas Young (1773-1829) est nommé professeur de « philosophie naturelle » à
  la Royal Institution de Londres en 1801. Il y donne ses leçons de janvier à mai 1802, les
  reprend en 1803, puis quitte son poste. Elles paraissent en 1807 : « A Course of Lectures
  on Natural Philosophy and the Mechanical Arts ». Avec une cuve à ondes, il y montre ce que
  font deux séries de vagues qui se rencontrent ; le livre en donne un dessin.
    LA CUVE : une bougie éclaire le fond de verre de la cuve, sous un miroir incliné à
    45 degrés (lu le 22 novembre, en préparant l'épisode V6). La carte souvenir le dit.

  LE MOT « INTERFÉRENCE ». Dictionnaire de l'Académie française, 9e édition : XIXe siècle ;
  emprunté de l'anglais interference, « intervention, immixtion ». Etymonline : en physique,
  le mot est employé à partir de 1802, dans ce sens, par Thomas Young ; l'anglais vient de
  l'ancien français « entreferir », se frapper l'un l'autre, du latin ferire, « frapper ».

  LE MOT « PHASE ». Dictionnaire de l'Académie française, 9e édition : XVe siècle ; emprunté
  du grec phasis, qui désigne l'apparence de la Lune, la phase de la Lune ; lui-même dérivé
  de phainein, « rendre visible ; faire briller ».

  LUEG, 1933. Le physicien allemand Paul Lueg dépose en 1933, en Allemagne, un brevet pour
  faire taire un bruit en lui ajoutant un second son, de même force et opposé ; le brevet
  est accordé en 1936. L'électronique de l'époque ne permettait pas de le réaliser. Les
  premiers casques « à réduction de bruit » sont vendus dans les années 1980.

  LES LIGNES DE CALME SONT DES HYPERBOLES. Ce n'est pas un fait d'histoire mais de
  géométrie : l'ensemble des points dont la différence des distances à deux points fixes est
  constante est une hyperbole (définition « par les deux foyers »). L'épisode M4 a nommé
  l'hyperbole ; la carte y renvoie.

  Le Trésor de la langue française n'a pas pu être ouvert le 22 novembre 2026.
*/

// Le lieu et la date, pour l'accroche.
export const LIEU = "Londres";
export const DATE = "1802";

// Les sources des faits de la première partie de l'épisode.
export const SOURCES = [
  {
    affirmation: "Thomas Young donne ses leçons à la Royal Institution en 1802 et 1803 ; il y montre, avec une cuve à ondes, ce que font deux séries de vagues qui se rencontrent ; les leçons paraissent en 1807.",
    source: "Wikipédia (en anglais), articles « Thomas Young (scientist) » et « Young's interference experiment » ; Devon and Exeter Institution, « Thomas Young (1773-1829) »",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : d'où viennent les mots de l'épisode.
export const PASTILLES = [
  { terme: "Interférence", origine: "De l'anglais interference. C'est Thomas Young qui lui donne son sens de physique, en 1802. Le mot anglais vient lui-même d'un vieux verbe français, « entreferir » : se frapper l'un l'autre." },
  { terme: "Phase", origine: "Du grec phasis, qui désigne l'apparence de la Lune : croissant, quartier, pleine lune. La phase d'une onde dit, de la même façon, où elle en est dans son cycle." }
];

// La carte de Young.
export const YOUNG = {
  titre: "Londres, 1802",
  texte: "Thomas Young a vingt-huit ans. Médecin, il vient d'être nommé professeur à la Royal Institution. Dans ses leçons, il fait voir, sur l'eau d'une cuve à fond de verre éclairée par une bougie, comment deux séries de vagues qui se croisent s'ajoutent ici, et s'effacent là.",
  suite: "Il donne à cette rencontre un nom, « interference », et une règle. Il pense déjà que la lumière fait la même chose."
};

// La carte « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "casque",
    affirmation: "Un casque « à réduction de bruit » fait du silence en ajoutant du son.",
    reponse: "vrai",
    verdict: "C'est vrai.",
    explication: "Un petit micro écoute le bruit du dehors. Le casque joue alors le même son, retourné : creux contre bosse. Les deux s'ajoutent, et il ne reste presque rien. L'idée est d'un physicien allemand, Paul Lueg, qui dépose son brevet en 1933. Il a fallu une cinquantaine d'années d'électronique pour en faire un casque."
  }
];

export const BONUS = {
  titre: "Bonus : les lignes de calme ont un nom",
  texte: "Dans la cuve, les endroits calmes dessinent des lignes courbes. Sur chacune, la différence des distances aux deux pointes est la même : une demi-longueur d'onde, ou une et demie, ou deux et demie.",
  suite: "Les géomètres connaissent cette courbe depuis l'Antiquité : c'est l'hyperbole de l'épisode M4. Les deux pointes sont ses foyers."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Young, né le 13 juin 1773, est nommé professeur à la Royal Institution en 1801 ; il est médecin. Sa cuve à ondes a un fond de verre, qu'éclaire une bougie.",
    source: "Wikipédia (en anglais), articles « Thomas Young (scientist) » et « Young's interference experiment » ; Dictionary of Scientific Biography, « Young, Thomas »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le mot « interference » prend son sens de physique avec Young, en 1802 ; il vient de l'ancien français « entreferir ».",
    source: "Etymonline, « interference » ; Dictionnaire de l'Académie française, 9e édition, « interférence »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "« Phase » vient du grec phasis, l'apparence de la Lune.",
    source: "Dictionnaire de l'Académie française, 9e édition, « phase »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Paul Lueg dépose en 1933 un brevet pour annuler un bruit par un second son opposé ; les premiers casques sont vendus dans les années 1980.",
    source: "Wikipédia (en anglais), articles « Active noise control » et « Noise-cancelling headphones » ; H. G. Leventhall, « Active attenuators : a historical review », Institute of Acoustics",
    consulteLe: "22 novembre 2026"
  }
];
