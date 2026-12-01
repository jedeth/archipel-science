/*
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — L'HISTOIRE ET SES SOURCES
  ====================================================================
  Vérifié le 1er décembre 2026 (sources ouvertes, voir SOURCES) :
    - « atmosphère » (Trésor de la langue française) : du grec « atmos », la vapeur humide, et
      « sphaira », la sphère céleste ; première attestation en 1665 (une lettre de Chapelain) ;
      Furetière, 1690 : « C'est la partie de l'air qui est chargée de vapeurs, ou de nuages » ;
      1834 : « unité de mesure de pression » ;
    - « pression » (même dictionnaire) : emprunté au latin « pressio », tiré de « premere »,
      presser, aux sens de « pesanteur, poids » ; vers 1256 dans un livre de médecine
      (Aldebrandin de Sienne) ; 1647 : « pesanteur et pression de l'air », dans une lettre de
      Pascal à Périer ;
    - l'atmosphère normale : résolution 4 de la 10e Conférence générale des poids et mesures
      (1954), « 101 325 newtons par mètre carré ».
  NON RETENU faute de source ouverte relue : la phrase de Torricelli sur « l'océan d'air »
  (1644), la date et le lieu de l'expérience des demi-boules, l'histoire du tonneau éclaté.
  Ces trois récits attendent les étapes 7, 3 et 8 : ils y seront vérifiés avant d'être écrits.

  AUCUN SAVANT N'EST RACONTÉ ICI : l'étape 1 se joue dans une cuisine. Pascal n'apparaît que
  dans l'origine du mot « pression ».
*/

// D'où viennent les mots de la trouvaille.
export const PASTILLES = [
  {
    terme: "atmosphère",
    origine:
      "Du grec « atmos », la vapeur humide, et « sphaira », la sphère. Le mot est en français " +
      "depuis 1665. En 1690, un dictionnaire l'explique ainsi : « la partie de l'air qui est " +
      "chargée de vapeurs, ou de nuages ». En 1834, « une atmosphère » devient aussi une " +
      "unité : celle qui mesure la force avec laquelle l'air appuie."
  },
  {
    terme: "pression",
    origine:
      "Du latin « pressio », tiré de « premere », presser : la pesanteur, le poids. Le mot est " +
      "en français vers 1256, dans un livre de médecine. En 1647, Blaise Pascal écrit dans une " +
      "lettre : « pesanteur et pression de l'air »."
  }
];

// La carte souvenir : un nombre fixé pour que tout le monde parle de la même pression.
export const ATMOSPHERE_NORMALE = {
  texte:
    "La pression de l'air change un peu avec la météo, et beaucoup quand on monte en altitude. " +
    "Pour que tous les laboratoires du monde parlent de la même, on en a fixé une par " +
    "convention, en 1954 : 101 325 newtons par mètre carré. On l'appelle « l'atmosphère " +
    "normale ». C'est à peu près la pression de l'air au bord de la mer."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "Au bord de la mer, l'air qui se trouve au-dessus d'un mètre carré de sol pèse dix tonnes.",
  explication:
    "L'air appuie sur un mètre carré comme le poids d'un objet de 10 332 kg : un peu plus de " +
    "dix tonnes. C'est le poids de tout l'air empilé au-dessus, jusqu'en haut de l'atmosphère. " +
    "On ne sent rien : l'air pousse de tous les côtés à la fois, et l'intérieur de notre corps " +
    "pousse autant en retour.",
  commentaires: {
    vrai: "Oui, c'est vrai.",
    presque: "C'est même vrai, et un peu plus.",
    legende: "Eh non : c'est vrai."
  }
};

export const SOURCES = [
  {
    affirmation: "L'atmosphère normale vaut 101 325 newtons par mètre carré, par convention depuis 1954.",
    source: "Bureau international des poids et mesures, résolution 4 de la 10e Conférence générale des poids et mesures (1954)",
    consulteLe: "1er décembre 2026"
  },
  {
    affirmation: "Le mot « atmosphère » : son origine grecque, 1665, 1690, 1834.",
    source: "Trésor de la langue française informatisé (CNRTL), article « atmosphère »",
    consulteLe: "1er décembre 2026"
  },
  {
    affirmation: "Le mot « pression » : son origine latine, vers 1256, la lettre de Pascal de 1647.",
    source: "Trésor de la langue française informatisé (CNRTL), article « pression »",
    consulteLe: "1er décembre 2026"
  }
];
