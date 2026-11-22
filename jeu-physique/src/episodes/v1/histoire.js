/*
  ÉPISODE V1 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  HUYGENS, 1665. En février 1665, Christiaan Huygens, légèrement souffrant, garde la chambre
  à La Haye. Deux horloges à pendule qu'il vient de faire construire, destinées à donner
  l'heure en mer (le problème de la longitude), sont suspendues côte à côte. Il remarque que
  leurs balanciers battent ensemble, en sens opposés ; s'il les dérange, ils retrouvent cet
  accord en une demi-heure environ. Le 26 février 1665, il l'écrit à son père, Constantijn,
  et parle d'une « sympathie ». Dans cette lettre, il l'attribue à un mouvement
  imperceptible de l'air. Il monte ensuite les horloges sur une barre posée sur les dossiers
  de deux chaises, et conclut que ce sont les petits mouvements du support commun qui
  portent l'effet d'une horloge à l'autre.

  GEORGIA TECH. M. Bennett, M. Schatz, H. Rockwood et K. Wiesenfeld ont reconstruit le
  dispositif (article de 2002, Proceedings of the Royal Society A, vol. 458, p. 563-579) :
  deux horloges sur une plate-forme lestée, des lasers pour suivre les balanciers. Les
  balanciers finissent toujours en sens opposés ; avec une plate-forme plus légère, il
  arrive qu'un balancier, ou les deux, s'arrêtent. Les caisses des horloges de Huygens
  étaient lestées de plomb pour rester droites en mer : sans ce lest, disent les auteurs,
  le rapport des masses n'aurait pas donné cet accord.
    NUANCE : une source écrit « 100 lbs (40 kg) » pour ce lest ; les deux nombres ne
    s'accordent pas, et le jeu ne donne pas de masse.

  CE QUE LE JEU NE DIT PAS, parce que ce n'est pas le même phénomène : les horloges de
  Huygens ont un moteur et des frottements, et c'est pour cela qu'elles finissent par
  s'accorder. Les deux masses de l'épisode n'ont ni l'un ni l'autre : elles se passent le
  mouvement sans fin. C'est dit au joueur sur la carte souvenir.

  L'ÉTYMOLOGIE de « sympathie » a été relevée le 22 novembre 2026 dans le Dictionnaire de
  l'Académie française (9e édition). Le Trésor de la langue française, source habituelle du
  projet, n'a pas pu être ouvert ce jour-là.
*/

// Le lieu et la date, pour l'accroche.
export const LIEU = "La Haye";
export const DATE = "février 1665";

// Les sources des faits de la première partie de l'épisode.
export const SOURCES = [
  {
    affirmation: "Le 26 février 1665, Huygens écrit à son père que ses deux horloges, dérangées, retrouvent leur accord en une demi-heure ; il parle d'une « sympathie ».",
    source: "A. Pikovsky, M. Rosenblum, J. Kurths, « Synchronization » (Cambridge University Press), appendice : traduction de la lettre",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Huygens, souffrant, gardait la chambre ; ses horloges étaient faites pour donner l'heure en mer.",
    source: "American Physical Society, « This Month in Physics History », juin 2017 ; Physics World, « The secret of the synchronized pendulums »",
    consulteLe: "22 novembre 2026"
  }
];

// La pastille : d'où vient le mot de Huygens.
export const PASTILLES = [
  { terme: "Sympathie", origine: "Du grec sumpatheia, « communauté de sentiments », par le latin sympathia, « accord, affinité naturelle ». Du temps de Huygens, on parlait de sympathie entre des choses qui semblaient s'accorder sans se toucher. Le mot garde la trace de cette idée." }
];

// La carte de Huygens.
export const HUYGENS = {
  titre: "La Haye, 26 février 1665",
  texte: "Christiaan Huygens, souffrant, garde la chambre. Il observe deux horloges à pendule qu'il destine aux navires. Leurs balanciers battent ensemble, en sens opposés. Il les dérange : une demi-heure plus tard, l'accord est revenu. Il l'écrit à son père, et parle d'une « sympathie ».",
  suite: "Pour en avoir le cœur net, il pose une barre sur les dossiers de deux chaises, et y suspend les deux horloges."
};

// La carte « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "barre",
    affirmation: "Huygens a compris tout de suite que c'était la barre qui portait la sympathie d'une horloge à l'autre.",
    reponse: "legende",
    verdict: "C'est une légende.",
    explication: "Dans sa lettre du 26 février, il accuse l'air, que les balanciers remueraient sans qu'on le sente. C'est ensuite, par l'expérience, qu'il conclut : ce sont les mouvements minuscules du support commun. C'était la question du début de l'épisode."
  }
];

export const BONUS = {
  titre: "Bonus : l'expérience refaite",
  texte: "Des physiciens de Georgia Tech, aux États-Unis, ont reconstruit les deux horloges et suivi leurs balanciers au laser (article de 2002). Les balanciers finissent toujours en sens opposés, comme chez Huygens. Mais si la plate-forme est trop légère, l'un des deux s'arrête. Les caisses de Huygens étaient lestées de plomb, pour tenir droit en mer : ce lest a compté.",
  suite: "Tes deux masses ne s'accordent jamais : elles se passent le mouvement sans fin. Les horloges, elles, ont un moteur et des frottements, et c'est pour cela qu'elles finissent par battre ensemble. Cette porte-là reste fermée."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Dans sa lettre, Huygens attribue d'abord la sympathie à un mouvement imperceptible de l'air ; il conclut ensuite que la cause est le support commun.",
    source: "R. Dilão, « On the problem of synchronization of identical dynamical systems: The Huygens's clocks » (arXiv) ; article « Huygens' clocks revisited » (PubMed Central)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Huygens monte les horloges sur une barre posée sur les dossiers de deux chaises ; elles retrouvent leur accord, en sens opposés, en une demi-heure environ.",
    source: "Article « Synchronization of clocks and metronomes » (arXiv) ; K. Wiesenfeld et D. Borrero-Echeverry, « Huygens (and others) revisited »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "L'expérience a été refaite à Georgia Tech : balanciers toujours en sens opposés ; arrêt d'un balancier avec une plate-forme légère ; rôle du lest de plomb.",
    source: "M. Bennett, M. Schatz, H. Rockwood, K. Wiesenfeld, « Huygens's clocks », Proc. R. Soc. Lond. A 458 (2002) ; Science News, « Staying in Step »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "L'étymologie de « sympathie ».",
    source: "Dictionnaire de l'Académie française, 9e édition, article « sympathie »",
    consulteLe: "22 novembre 2026"
  }
];
