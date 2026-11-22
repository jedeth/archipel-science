/*
  ÉPISODE M5 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  HIPPARQUE. Né à Nicée, en Bithynie. Ses observations vont de 147 à 127 avant notre ère,
  et l'on pense qu'il les a faites à Rhodes. Catalogue d'environ 850 étoiles ; découverte
  de la précession des équinoxes. Un seul de ses livres nous est parvenu, le Commentaire
  sur Aratos et Eudoxe, qui n'est pas une de ses œuvres majeures.

  LA DISTANCE DE LA LUNE. DÉSACCORD AVEC LE SCÉNARIO : LIGNE-MESURE.md (7.1) écrit « entre
  59 et 67 rayons terrestres ». Les sources lues le 22 novembre donnent d'autres nombres :
  entre 62 et 73 (page de la NASA, d'après Pannekoek) ; 62 au plus près, 67 1/3 en moyenne,
  72 2/3 au plus loin (ce que Ptolémée et Pappus rapportent de son second livre). Le livre
  d'Hipparque est perdu, et ses deux calculs ne donnaient pas le même résultat. Le jeu
  écrit « entre 62 et 73 », et dit que les nombres viennent d'auteurs postérieurs.
  À VALIDER par Jérôme.

  LA TABLE DES CORDES. Elle est perdue. Selon G. J. Toomer, Hipparque la calculait tous les
  7,5° (un quarante-huitième de tour), pour un cercle dont le rayon vaut 3438 minutes ; il
  la tirait des cordes de 60° et de 90° et de deux formules. NUANCE : le rayon de 3438 est
  une reconstitution, et elle est discutée (un article de 2023 défend 3600). Le jeu dit
  « table reconstituée ».

  PTOLÉMÉE, trois siècles plus tard : un cercle de rayon 60, une corde tous les demi-degrés.
  C'est la plus ancienne table qui nous soit parvenue. La corde de 90° y vaut 60 × √2, soit
  84 ; 51 ; 10 en base soixante : c'est un calcul (vérifié par les tests de
  src/lib/cordes.js), et ce sont les chiffres de la tablette YBC 7289 de l'épisode M1.

  LE MOT « SINUS ». Le sanskrit jyā ou jīva, « corde d'arc », devient en arabe jiba, puis
  est lu jaib, « pli, poche ». Les traducteurs latins du XIIe siècle le rendent par sinus,
  « pli ». Qui l'a fait le premier est discuté : Gérard de Crémone selon les uns, Robert de
  Chester en 1145 selon les autres. « Cosinus » : proposé par Edmund Gunter en 1620.
  « Tangente » : employé pour la première fois par Thomas Fincke en 1583.

  LES ÉTYMOLOGIES de « trigonométrie » et de « sinus » ont été relevées le 19 novembre 2026
  dans le Trésor de la langue française (LIGNE-MESURE.md, section 11).

  CE QUI N'EST PAS DANS L'ÉPISODE : le téléphone tenu comme un viseur (décision 12 : il
  faudrait lire les capteurs de l'appareil) ; le niveau « prouver » (7.3) ; la jonction avec
  l'épisode 4 (7.4).
*/

// Le lieu et la date, pour l'accroche. « vers » : la date n'est connue qu'à peu près.
export const LIEU = "Rhodes";
export const DATE = "vers 140 avant notre ère";

// Les sources des faits de la première partie de l'épisode.
export const SOURCES = [
  {
    affirmation: "Hipparque naît à Nicée ; ses observations vont de 147 à 127 avant notre ère et auraient été faites à Rhodes.",
    source: "Biographical Encyclopedia of Astronomers (Springer, 2007), article « Hipparchus » (copie de l'archive MacTutor) ; Wikipédia (en anglais), « Hipparchus »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Hipparque trouve la Lune entre 62 et 73 rayons terrestres ; la valeur d'aujourd'hui est d'environ 60.",
    source: "D. P. Stern, « From Stargazers to Starships », NASA (d'après A. Pannekoek)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Selon Ptolémée et Pappus, le second livre d'Hipparque donnait 62 au plus près et 67 1/3 en moyenne ; ce livre est perdu.",
    source: "C. C. Carman, étude sur « On Sizes and Distances » (archives de l'université de New York) ; Wikipédia (en anglais), « On Sizes and Distances (Hipparchus) »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "La table d'Hipparque donnait la corde tous les 7,5°, pour un rayon de 3438 minutes ; elle est perdue et a été reconstituée.",
    source: "G. J. Toomer, « Hipparchus », Dictionary of Scientific Biography (copie de l'archive MacTutor) ; université de Cambridge, « Hipparchus and Trigonometry »",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : d'où viennent les mots de la trouvaille.
export const PASTILLES = [
  { terme: "Trigonométrie", origine: "Du grec trigônon, « triangle », et -metria, « mesure » : la mesure des triangles. Le mot est le titre d'un livre de 1595 ; il est en français depuis 1613." },
  { terme: "Sinus", origine: "En latin, sinus veut dire « pli », comme le pli d'une toge. Le mot traduit l'arabe jaib, « pli, poche », qui s'écrit comme jiba, pris au sanskrit jīva : « corde d'arc ». Une demi-corde porte donc le nom d'un pli." },
  { terme: "Cosinus, tangente", origine: "« Cosinus » est proposé par Edmund Gunter en 1620 : le sinus de l'angle « complément ». « Tangente » est employé pour la première fois par Thomas Fincke en 1583." }
];

// La carte d'Hipparque.
export const HIPPARQUE = {
  titre: "Hipparque, et sa table perdue",
  texte: "Il dresse un catalogue d'environ 850 étoiles, et découvre que le ciel entier glisse très lentement au fil des siècles. Pour calculer, il lui faut des cordes : il en fait une table.",
  perdue: "De tous ses livres, un seul nous est parvenu, et ce n'est pas l'un des grands. Sa table des cordes est perdue : des historiens l'ont reconstituée d'après les calculs qu'on connaît de lui."
};

// Les cartes « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "sinus",
    affirmation: "Le mot « sinus » vient d'une erreur de lecture.",
    reponse: "vrai",
    verdict: "C'est vrai, à une nuance près.",
    explication: "L'arabe s'écrit sans ses voyelles courtes : jiba, qui ne voulait rien dire, a été lu jaib, « pli », et traduit en latin par sinus. Mais on ne sait pas qui l'a fait le premier : Gérard de Crémone, ou Robert de Chester, vers le milieu du XIIe siècle."
  },
  {
    id: "table",
    affirmation: "On peut voir la table d'Hipparque dans un musée.",
    reponse: "legende",
    verdict: "C'est faux.",
    explication: "Elle est perdue. La plus ancienne table des cordes qui nous soit parvenue est celle de Ptolémée, trois siècles plus tard : un cercle de rayon 60, une corde tous les demi-degrés."
  }
];

export const BONUS = {
  titre: "Bonus : la tablette revient",
  texte: "Dans un cercle de rayon 60, comme celui de Ptolémée, la corde de 90° vaut 60 × √2. En base soixante, ce nombre s'écrit 84 ; 51 ; 10.",
  suite: "Ce sont les chiffres de la tablette de l'épisode M1, gravée plus de mille cinq cents ans avant Ptolémée : 1 ; 24 ; 51 ; 10. La corde de l'angle droit, c'est la diagonale du carré."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Hipparque dresse un catalogue d'environ 850 étoiles et découvre la précession des équinoxes ; un seul de ses livres nous est parvenu, le Commentaire sur Aratos et Eudoxe.",
    source: "Archive MacTutor, université de St Andrews, « Hipparchus of Rhodes »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "La table de Ptolémée : un cercle de rayon 60, une corde tous les demi-degrés ; c'est la plus ancienne qui nous soit parvenue.",
    source: "Wikipédia (en anglais), « Ptolemy's table of chords » ; article de la revue Mathematics Teacher (NCTM, septembre 2010)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le sanskrit jyā devient en arabe jiba, lu jaib, « pli », puis sinus en latin.",
    source: "Archive MacTutor, « The trigonometric functions » ; Encyclopædia Britannica, « Trigonometry: India and the Islamic world »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le premier emploi de sinus est attribué tantôt à Gérard de Crémone, tantôt à Robert de Chester (1145).",
    source: "Encyclopædia Britannica (même article) ; note sur l'histoire des fonctions trigonométriques, université de Stony Brook (d'après Boyer et Eves)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "« Cosinus » : Gunter, 1620 ; « tangente » : Fincke, 1583.",
    source: "Archive MacTutor, « The trigonometric functions »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les étymologies de « trigonométrie » et de « sinus ».",
    source: "Trésor de la langue française (CNRTL), relevé du 19 novembre 2026 (LIGNE-MESURE.md, section 11)",
    consulteLe: "19 novembre 2026"
  }
];
