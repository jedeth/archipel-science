/*
  ÉPISODE V3 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  MERSENNE, 1636. Le père Marin Mersenne (1588-1648) publie à Paris l'Harmonie universelle.
  On y trouve ce qu'on appelle aujourd'hui les lois de Mersenne : la fréquence d'une corde
  est inversement proportionnelle à sa longueur (connu des Anciens), proportionnelle à la
  racine carrée de la force qui la tend, et inversement proportionnelle à la racine carrée
  de sa masse par unité de longueur. Son exemple : une corde tendue par dix livres doit
  l'être par quarante pour sonner une octave plus haut.

  VINCENZO GALILEI, vers 1589. Luthiste, théoricien de la musique, père de Galilée (mort le
  2 juillet 1591). On croyait alors que, pour une octave, le rapport des poids devait être de
  2 à 1, comme celui des longueurs. Il suspend des poids à des cordes et trouve qu'il faut un
  rapport de 4 à 1. Il le décrit dans un Discorso de 1589.

  SAUVEUR, 1701. Joseph Sauveur (1653-1716) explique devant l'Académie des sciences de Paris
  qu'une corde peut vibrer à des fréquences plus hautes en se partageant en parts égales,
  séparées par des points immobiles. Il nomme ces sons « sons harmoniques » et ces points
  « nœuds ». Il propose aussi le mot « acoustique ».
    NON VÉRIFIÉ : que le mot « ventre » soit aussi de lui. Le jeu ne le dit pas.

  MELDE, 1859. Le physicien allemand Franz Melde (1832-1901) fait vibrer une corde tendue à
  l'aide d'un diapason et y observe des fuseaux immobiles. Vers 1860, il nomme ces ondes
  « stehende Wellen », ondes stationnaires.
    NUANCE : dans l'expérience de 1859, le diapason faisait varier la TENSION de la corde,
    à deux fois sa fréquence propre. Dans le jeu, la main secoue le bout de la corde en
    travers. Le jeu dit seulement « à l'aide d'un diapason ».

  HERTZ. L'unité porte le nom du physicien allemand Heinrich Rudolf Hertz (1857-1894), le
  premier à avoir prouvé l'existence des ondes électromagnétiques. Avant elle, on disait
  « cycles par seconde ».
    NON VÉRIFIÉ : l'année où le nom a été choisi (souvent donnée : 1930), et celle de son
    adoption officielle (souvent donnée : 1960). Le jeu ne donne pas ces dates.

  LES MOTS. « Harmonique », « nœud » et « onde stationnaire » sont donnés avec ceux qui les
  ont choisis (Sauveur, Melde), d'après les sources ci-dessous. Aucune étymologie de
  dictionnaire n'a été relevée pour cet épisode : le Trésor de la langue française n'a pas
  pu être ouvert le 22 novembre 2026.
*/

// Le lieu et la date, pour l'accroche.
export const LIEU = "Paris";
export const DATE = "1636";

// Les sources des faits de la première partie de l'épisode.
export const SOURCES = [
  {
    affirmation: "En 1636, le père Marin Mersenne publie l'Harmonie universelle, où il donne les lois de la corde vibrante.",
    source: "Wikipédia (en anglais), articles « Marin Mersenne » et « Mersenne's laws » ; MacTutor, « Marin Mersenne »",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : qui a choisi les mots de l'épisode.
export const PASTILLES = [
  { terme: "Hertz", origine: "C'est le nom d'un physicien allemand, Heinrich Hertz (1857-1894), le premier à prouver que les ondes électromagnétiques existent. Avant de dire « hertz », on disait « cycles par seconde »." },
  { terme: "Harmonique", origine: "En 1701, devant l'Académie des sciences de Paris, Joseph Sauveur explique qu'une corde peut vibrer plus vite en se partageant en parts égales. Il appelle ces sons des « sons harmoniques »." },
  { terme: "Nœud", origine: "Dans le même exposé, Sauveur nomme « nœuds » les points de la corde qui restent immobiles entre deux fuseaux. Les musiciens savaient les trouver ; il leur a donné un nom." },
  { terme: "Onde stationnaire", origine: "Vers 1860, le physicien allemand Franz Melde nomme « stehende Wellen », ondes qui restent sur place, les fuseaux d'une corde qu'il fait vibrer à l'aide d'un diapason." }
];

// La carte de Mersenne.
export const MERSENNE = {
  titre: "Paris, 1636",
  texte: "Le père Marin Mersenne publie l'Harmonie universelle. Il y écrit ce qui fixe la note d'une corde : sa longueur, la force qui la tend, et sa masse. Son exemple est le tien : une corde tendue par dix livres doit l'être par quarante pour sonner une octave plus haut.",
  suite: "La longueur, les Anciens la connaissaient déjà. La racine carrée du poids, c'est une loi nouvelle."
};

// La carte « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "octave",
    affirmation: "Pour monter d'une octave, il suffit de doubler le poids qui tend la corde.",
    reponse: "legende",
    verdict: "C'est une légende.",
    explication: "On l'a cru longtemps : une corde deux fois plus courte sonne une octave plus haut, alors pourquoi pas un poids deux fois plus lourd ? Vers 1589, Vincenzo Galilei, luthiste et père de Galilée, suspend des poids à des cordes : il en faut quatre fois plus. C'était ton pari."
  }
];

export const BONUS = {
  titre: "Bonus : les fuseaux ont une date",
  texte: "En 1859, le physicien allemand Franz Melde fait vibrer une corde tendue à l'aide d'un diapason. Pour certaines tensions, la corde se partage en fuseaux qui ne bougent plus de place. C'est l'expérience que tu as faite en secouant le bout de la corde.",
  suite: "On la refait encore dans les salles de cours, avec un vibreur électrique à la place du diapason."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "L'exemple de Mersenne : dix livres, puis quarante, pour une octave.",
    source: "Wikipédia (en anglais), article « Mersenne's laws »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Vincenzo Galilei suspend des poids à des cordes et trouve un rapport de 4 à 1 pour l'octave ; il le publie en 1589 ; il meurt le 2 juillet 1591.",
    source: "American Physical Society, « This Month in Physics History », juillet 2015 ; Dictionary of Scientific Biography (encyclopedia.com), « Galilei, Vincenzio »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "En 1701, Sauveur nomme « sons harmoniques » et « nœuds ».",
    source: "Dictionary of Scientific Biography (encyclopedia.com), « Sauveur, Joseph »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le hertz porte le nom de Heinrich Hertz (1857-1894) ; il a remplacé « cycles par seconde ».",
    source: "Wikipédia (en anglais), article « Hertz »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "L'expérience de Melde date de 1859 ; il nomme les ondes stationnaires vers 1860 ; l'expérience sert encore à l'enseignement.",
    source: "Wikipédia (en anglais), articles « Franz Melde » et « Melde's experiment »",
    consulteLe: "22 novembre 2026"
  }
];
