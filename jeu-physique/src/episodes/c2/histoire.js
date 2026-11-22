/*
  ÉPISODE C2 — L'HISTOIRE ET SES SOURCES
  ======================================
  Vérifié le 20 novembre 2026 (sources ouvertes, voir SOURCES) :
    - Cavendish : expériences de l'été 1781, lues à la Royal Society le 15 janvier 1784 ;
      « 423 mesures d'air inflammable suffisent presque pour 1000 d'air commun » ; sa
      conclusion : « l'air déphlogistiqué n'est que de l'eau privée de son phlogistique » ;
    - Lavoisier et Laplace, juin 1783, après la visite de Charles Blagden qui leur raconte les
      essais de Cavendish (la présence de Blagden à l'expérience n'est PAS confirmée : on ne
      la dit pas) ;
    - la grande expérience de la fin février 1785, avec les gazomètres conçus par Meusnier et
      construits par Mégnié ; 82 parts d'air vital pour 100 d'eau défaite, 86 pour 14 dans la
      synthèse ;
    - Apollo : les piles à combustible fournissaient la plus grande partie de l'eau des
      astronautes (Smithsonian) ; Grove, pile à gaz, 1842 (APS) ;
    - 285,83 kJ par mole d'eau liquide formée (NIST, CODATA).
*/

export const PASTILLES = [
  {
    terme: "hydrogène",
    origine:
      "Créé en 1787 par Lavoisier et ses amis, dans leur Méthode de nomenclature chimique : du " +
      "grec « hudôr », l'eau, et « -gène », qui engendre. « Qui engendre l'eau » : le mot garde " +
      "la trace de l'expérience de cet épisode."
  },
  {
    terme: "oxygène",
    origine:
      "Du grec « oxus », aigre, acide : « qui engendre l'acide » (« principe oxygine » en 1783, " +
      "« oxygène » en 1787). Lavoisier croyait qu'il n'y a pas d'acide sans oxygène : c'était " +
      "faux. Le nom est resté, avec son erreur."
  },
  {
    terme: "phlogistique",
    origine:
      "Du grec « phlogistos », inflammable, consumé par la flamme. Pour les chimistes d'avant " +
      "Lavoisier, une matière du feu que les corps perdent en brûlant. Le mot est en français en " +
      "1750 ; la théorie a disparu, le mot reste dans l'histoire."
  },
  {
    terme: "synthèse",
    origine:
      "Du grec « sunthesis », l'action de mettre ensemble. En chimie, fabriquer un corps à " +
      "partir d'autres (en français dans ce sens en 1805). Son contraire : l'analyse, délier."
  }
];

export const LAVOISIER = {
  texte:
    "Pendant des siècles, l'eau a été un élément, comme le feu ou l'air. En Angleterre, Henry " +
    "Cavendish brûle « l'air inflammable » (notre dihydrogène) dès l'été 1781 et recueille de " +
    "l'eau. Mais il pense en termes de phlogistique, et conclut que l'un de ses gaz « n'est que " +
    "de l'eau privée de son phlogistique ». Il ne lit son travail à Londres qu'en janvier 1784.",
  suite:
    "Entre-temps, en juin 1783, un savant anglais, Charles Blagden, raconte ces essais à Paris. " +
    "Lavoisier et Laplace refont l'expérience et l'annoncent aussitôt : l'eau n'est pas un " +
    "élément, elle est faite de deux gaz. Fin février 1785, devant de nombreux témoins, " +
    "Lavoisier défait puis refait l'eau, avec des réservoirs de gaz mesurés au plus près, les " +
    "gazomètres, conçus par l'ingénieur et mathématicien Meusnier.",
  mesures:
    "Les mesures de 1785 : 82 parts d'oxygène pour 18 d'hydrogène dans un sens, 86 pour 14 dans " +
    "l'autre. Aujourd'hui : 88,8 pour 11,2. Les volumes de Cavendish (423 mesures d'air " +
    "inflammable pour 1000 d'air, qui contient 21 % de dioxygène, une valeur admise) donnent " +
    "2,02 volumes pour 1 : à 1 % près de 2. Les pesées de Lavoisier se trompaient bien plus : " +
    "l'une d'environ un quart, l'autre de plus de 40 %. Mesurer des volumes de gaz était plus " +
    "facile que les peser."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "Lavoisier a découvert que l'eau est un corps composé.",
  explication:
    "Cavendish avait les faits avant lui, et James Watt l'idée dans une lettre de 1783 ; " +
    "la priorité a été disputée. Lavoisier est le premier à l'expliquer sans phlogistique, et à le " +
    "prouver dans les deux sens : défaire l'eau, et la refaire.",
  commentaires: {
    vrai: "Presque.",
    presque: "Presque, en effet.",
    legende: "Pas une légende : presque vrai."
  }
};

export const BONUS = {
  texte:
    "En 1842, l'Anglais William Grove décrit une pile à gaz : du dihydrogène et du dioxygène y " +
    "donnent de l'électricité. Plus de cent vingt ans plus tard, les vaisseaux Apollo emportent des " +
    "piles à combustible : elles fournissent l'électricité, et la plus grande partie de l'eau " +
    "que boivent les astronautes."
};

export const SOURCES = [
  {
    affirmation: "Cavendish : été 1781, lu le 15 janvier 1784, 423 pour 1000, l'eau privée de phlogistique.",
    source: "H. Cavendish, « Experiments on Air », Philosophical Transactions 74 (1784), texte numérisé (corpus OCR des Philosophical Transactions, J. Clifford)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Juin 1783, après la visite de Blagden ; le mémoire de Lavoisier sur l'eau.",
    source: "A. Lavoisier, mémoire sur la nature de l'eau, traduction en ligne de C. Giunta (Le Moyne College) ; Dictionary of Scientific Biography, notice Meusnier",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Fin février 1785, les gazomètres de Meusnier et Mégnié, 82 et 86 parts.",
    source: "Sabers en acció (Institut d'Estudis Catalans), « Travelling experiments »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Apollo : la plus grande partie de l'eau des astronautes ; Grove, 1842.",
    source: "Smithsonian National Air and Space Museum, « Apollo astronaut life » ; APS News, « Grove letter to Faraday » (2019)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "285,83 kJ par mole d'eau liquide formée.",
    source: "NIST Chemistry WebBook, eau, valeur CODATA",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Les pastilles hydrogène (1787), oxygène (1783, 1787), phlogistique (1750), synthèse (1805).",
    source: "Trésor de la langue française informatisé (CNRTL), rubriques étymologie",
    consulteLe: "20 novembre 2026"
  }
];
