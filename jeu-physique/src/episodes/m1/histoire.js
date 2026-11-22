/*
  ÉPISODE M1 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  LA TABLETTE. Plimpton 322 est une tablette d'argile de la collection G. A. Plimpton, à
  l'université Columbia (New York). Elle a été écrite vers 1800 avant notre ère,
  probablement à Larsa, en Mésopotamie. Elle mesure environ 13 cm de large. Elle porte un
  tableau de quatre colonnes et quinze lignes. Les en-têtes de la deuxième et de la
  troisième colonne se lisent « largeur » et « diagonale » ; la quatrième est le numéro de
  la ligne.

  CE QU'ON NE SAIT PAS : à quoi elle servait. Le scénario (LIGNE-MESURE.md, 3.3) demande de
  le dire au joueur : « on ne sait pas à quoi servait cette tablette ; on sait ce qu'elle
  contient ». Ce sera fait sur la carte souvenir, dans une tranche suivante.

  Vérifié le 21 novembre 2026, sur trois sources qui s'accordent (liste SOURCES, plus bas) :
  ligne 1, largeur 119 (1 ; 59) et diagonale 169 (2 ; 49) ; ligne 5, 65 (1 ; 05) et 97
  (1 ; 37) ; ligne 11, 45 et 75 (1 ; 15).
  Le lieu (Larsa) a été vérifié le 19 novembre 2026 par l'auteur du scénario (LIGNE-MESURE.md,
  section 10.1) ; il n'a pas été relu le 21.
*/

// Le lieu et la date, pour l'accroche. « vers » : la date n'est connue qu'à peu près.
export const LIEU = "Larsa, en Mésopotamie";
export const DATE = "vers 1800 avant notre ère";

// Les sources des faits de cette tranche. La carte souvenir les affichera.
export const SOURCES = [
  {
    affirmation: "Une tablette d'argile écrite vers 1800 avant notre ère, large de 13 cm, conservée à l'université Columbia ; un tableau de quatre colonnes et quinze lignes.",
    source: "Wikipédia (en anglais), « Plimpton 322 »",
    consulteLe: "21 novembre 2026"
  },
  {
    affirmation: "Ligne 1 : 119 et 169 ; ligne 5 : 65 et 97 ; ligne 11 : 45 et 75. Les en-têtes des deux colonnes se lisent « largeur » et « diagonale ».",
    source: "Wikipédia (en anglais), « Plimpton 322 » ; D. Joyce, université Clark, « Plimpton 322 » ; A. Phillips, université Stony Brook, « The missing columns in Plimpton 322 »",
    consulteLe: "21 novembre 2026"
  },
  {
    affirmation: "La tablette vient probablement de Larsa.",
    source: "Wikipédia (en anglais), « Plimpton 322 », d'après le marchand Edgar Banks ; relevé dans LIGNE-MESURE.md, section 10.1",
    consulteLe: "19 novembre 2026"
  }
];

/* ==============================================================================================
   DEUXIÈME PARTIE DE L'ÉPISODE (22 novembre 2026) : LE DÉFI, LA TROUVAILLE, LA CARTE SOUVENIR
   ==============================================================================================
   Relu le 22 novembre 2026, par une recherche en ligne, sur les extraits des pages citées
   dans SOURCES_DE_LA_CARTE (et non sur les pages entières) :
     - Plimpton 322 : environ 13 cm de large, 9 de haut, 2 d'épaisseur ; achetée vers 1922
       par G. A. Plimpton au marchand E. J. Banks, qui la disait venue de Senkereh,
       l'ancienne Larsa ; quatre colonnes, quinze lignes ; son but n'est pas connu ;
     - ligne 9 : le scribe a écrit « 9 ; 1 » (541) là où l'on attend « 8 ; 1 » (481) : un 8
       recopié en 9. Longueur absente : 600. Ligne 13 : 161 et 289, longueur absente 240.
       Ligne 11 : 45 et 75, longueur absente 60 ;
     - YBC 7289 (collection babylonienne de Yale) : une tablette ronde d'écolier, un carré
       et ses diagonales ; « 30 » sur le côté ; « 1 ; 24, 51, 10 », soit 1,41421296, et
       « 42 ; 25, 35 », soit 42,426, sur la diagonale ;
     - Garfield : sa preuve paraît le 1er avril 1876 dans le New-England Journal of
       Education ; il est alors député de l'Ohio ; elle découpe un trapèze en trois triangles ;
     - la corde à nœuds : aucune trace ne montre que les Égyptiens aient construit des
       angles droits avec le triangle 3, 4, 5 ; l'idée vient de l'historien Moritz Cantor,
       en 1882. Les tendeurs de corde, eux, ont existé : des tombes de Thèbes les montrent.

   LES PASTILLES (hypoténuse, théorème, géométrie, gou-gu) ont été vérifiées le 19 novembre
   2026 par l'auteur du scénario (LIGNE-MESURE.md, section 11) dans le Trésor de la langue
   française et le dictionnaire de l'Académie ; elles n'ont pas été relues le 22.

   PAS D'IMAGE : la photographie de la tablette attend que sa licence soit vérifiée
   (LIGNE-MESURE.md, 12.8). La carte souvenir est donc faite de texte.
*/

// Les noms que reçoit la trouvaille, et d'où viennent ces mots.
export const PASTILLES = [
  { terme: "Hypoténuse", origine: "Du grec hupoteinousa, « tendue dessous » : le côté tendu sous l'angle droit, comme une corde." },
  { terme: "Théorème", origine: "Du grec theôrêma, « ce qu'on peut contempler » : un théorème se regarde avant de se démontrer." },
  { terme: "Géométrie", origine: "Du grec geômetria, « mesure de la terre » : c'est le nom de cette ligne d'épisodes." },
  { terme: "Gou-gu", origine: "En chinois, le théorème porte le nom d'un outil et non d'un homme : gou, « le crochet », et gu, « la cuisse », sont les deux côtés de l'équerre du charpentier." }
];

// La carte principale : la tablette.
export const TABLETTE = {
  titre: "Vers 1800 avant notre ère : Plimpton 322",
  texte: "Une tablette d'argile large de 13 cm, conservée à l'université Columbia, à New York. Elle viendrait de Larsa, en Mésopotamie. Quinze lignes de nombres, écrits en base soixante : sur chacune, une largeur et une diagonale.",
  suite: "Sur chaque ligne, la longueur que le scribe n'écrit pas est un nombre entier. Plus de mille ans avant Pythagore, des scribes savaient donc fabriquer ces triangles.",
  doute: "On ne sait pas à quoi servait cette tablette. On sait ce qu'elle contient."
};

// La carte bonus : la tablette de Yale.
export const BONUS = {
  titre: "Bonus : la tablette d'un écolier",
  texte: "YBC 7289, à l'université Yale : une tablette ronde, de la même époque. Un écolier y a tracé un carré et ses diagonales. Sur la diagonale, le nombre « 1 ; 24, 51, 10 » : en base dix, 1,41421296. C'est la diagonale d'un carré de côté 1, juste à moins d'un millionième près.",
  calcul: "1 + 24 ÷ 60 + 51 ÷ 3 600 + 10 ÷ 216 000 = 1,41421296…"
};

// Les cartes « vrai ou légende ? ». Pour chacune : l'affirmation, la bonne réponse
// ("vrai" ou "legende"), et l'explication lue après le choix.
export const VRAI_OU_LEGENDE = [
  {
    id: "corde",
    affirmation: "Les arpenteurs égyptiens tendaient une corde à 12 nœuds en triangle 3, 4, 5 pour tracer leurs angles droits.",
    reponse: "legende",
    explication: "Aucune trace ne le montre. L'idée vient d'un historien, Moritz Cantor, en 1882. Ce qui est vrai : les « tendeurs de corde » ont existé, et des tombes de Thèbes les montrent au travail."
  },
  {
    id: "garfield",
    affirmation: "Un président des États-Unis a trouvé sa propre preuve du théorème.",
    reponse: "vrai",
    explication: "James Garfield la publie le 1er avril 1876, cinq ans avant d'être président : il est alors député. Sa preuve découpe un trapèze en trois triangles."
  }
];

// Les sources de la carte souvenir et du défi.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Plimpton 322 mesure environ 13 cm de large ; elle est à l'université Columbia ; selon le marchand qui l'a vendue, elle vient de Senkereh, l'ancienne Larsa ; son but n'est pas connu.",
    source: "Wikipédia (en anglais), « Plimpton 322 »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Ligne 9 : le scribe a écrit 541 (« 9 ; 1 ») pour 481 (« 8 ; 1 »), un 8 recopié en 9 ; la longueur absente vaut 600. Lignes 11 et 13 : longueurs absentes 60 et 240.",
    source: "A. Abdulaziz, « The Plimpton 322 Tablet and the Babylonian Method of Generating Pythagorean Triples » (arXiv 1004.0025) ; R. Gardner, notes d'après H. Eves, East Tennessee State University",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "YBC 7289 porte un carré, ses diagonales, et les nombres 30, « 1 ; 24, 51, 10 » (1,41421296) et « 42 ; 25, 35 ». C'est une tablette ronde d'écolier.",
    source: "Wikipédia (en anglais), « YBC 7289 » ; D. Melville, université St. Lawrence ; Cuneiform Digital Library Initiative",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "La preuve de James Garfield paraît le 1er avril 1876 dans le New-England Journal of Education ; il est alors député de l'Ohio.",
    source: "S. Kolpas, « Mathematical Treasure: James A. Garfield's Proof of the Pythagorean Theorem », Mathematical Association of America ; Wikipédia (en anglais)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Aucune trace ne montre que les Égyptiens aient tracé des angles droits avec le triangle 3, 4, 5 ; la conjecture est de Moritz Cantor, en 1882 ; les tendeurs de corde sont peints dans des tombes de Thèbes.",
    source: "Wikipédia (en anglais), « Knotted cord » et « Rope stretcher » ; K. Schaffer, Bridges 2025",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les étymologies d'hypoténuse, théorème, géométrie ; gou et gu, le crochet et la cuisse.",
    source: "Trésor de la langue française et dictionnaire de l'Académie (CNRTL) ; Wikipédia (en anglais), « Zhoubi Suanjing » — relevés du 19 novembre 2026 (LIGNE-MESURE.md, section 11)",
    consulteLe: "19 novembre 2026"
  }
];
