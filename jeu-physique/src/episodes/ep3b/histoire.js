/*
  ÉPISODE 3b — L'HISTOIRE, LES MOTS ET LEURS SOURCES
  ==================================================
  Tout ce que l'épisode 3b raconte d'historique et d'étymologique est rangé ici, à part
  du code d'affichage : l'accroche, la carte souvenir, les pastilles.

  RÈGLES DU CADRAGE :
    - « Vérifier chaque anecdote et chaque image sur une source avant intégration. »
    - « Chaque pastille doit être vérifiée dans un dictionnaire de référence avant intégration. »
    - « Une anecdote porte toujours un calcul ou une idée. »
  Chaque élément ci-dessous porte donc sa source (voir SOURCES, en bas de ce fichier).

  LA SOURCE PRINCIPALE est un texte de première main : le chapitre écrit par les deux
  inventeurs de la chaise, W. E. Thornton et J. Ord, « Physiological Mass Measurements in
  Skylab », dans le livre de la NASA Biomedical Results from Skylab (SP-377, 1977), p. 175-182.
  Lu le 19 novembre 2026 sur le serveur des rapports techniques de la NASA (NTRS).
*/

// ---- L'accroche --------------------------------------------------------------
export const ANNEE = 1973;

export const STATION = {
  nom: "Skylab",
  altitudeEnKm: 435,               // orbite presque circulaire, vers 435 km (EO Portal ; NASA JPL donne 400 km en arrondi)
  rayonDeLaTerreEnKm: 6371,
  gAuSol: 9.81                     // N/kg
};

// « Une anecdote porte toujours un calcul » : la pesanteur à l'altitude de Skylab.
// Elle diminue comme l'inverse du carré de la distance au centre de la Terre.
//   g = 9,81 × (6 371 / 6 806)² ≈ 8,6 N/kg : 88 % de sa valeur au sol.
export function pesanteurALaStation() {
  const rapport = STATION.rayonDeLaTerreEnKm / (STATION.rayonDeLaTerreEnKm + STATION.altitudeEnKm);
  return STATION.gAuSol * rapport * rapport;
}

// ---- Les pastilles étymologiques ----------------------------------------------
// « Tout terme introduit dans le jeu reçoit sa pastille étymologique, au moment de la
// trouvaille. » Type 1 : le mot dit le sens. Type 2 : le mot garde la trace d'une histoire,
// qu'il ne faut pas prendre au pied de la lettre.
// Vérifiées le 19 novembre 2026 : Dictionnaire de l'Académie française (9e édition) et Trésor
// de la langue française, par le portail du CNRTL (voir SOURCES).
export const PASTILLES = [
  {
    terme: "astronaute",
    type: 1,
    origine:
      "Un mot du XXe siècle, fabriqué avec deux mots grecs : « astron », l'astre, et " +
      "« nautês », le matelot. L'astronaute est un matelot des astres."
  },
  {
    terme: "masse",
    type: 2,
    origine:
      "Du latin « massa », la pâte, puis le tas, l'amas, lui-même venu du grec « maza », " +
      "la pâte, la galette. Le mot dit « beaucoup de matière ». En physique, il dit autre " +
      "chose : ce qui résiste quand on veut mettre un objet en mouvement. C'est ce sens-là " +
      "que mesure la chaise de Skylab, sans aucun poids."
  },
  {
    terme: "dimension",
    type: 1,
    origine:
      "Du latin « dimensio », le mesurage, tiré du verbe « dimetiri », mesurer en tous " +
      "sens. L'analyse dimensionnelle regarde de quoi une grandeur est faite : de " +
      "kilogrammes, de mètres, de secondes."
  },
  {
    terme: "seconde",
    type: 2,
    origine:
      "Du latin du Moyen Âge « minuta secunda », la minute « de second rang ». Les " +
      "astronomes anciens coupaient le degré du cercle en soixante « parties menues », les " +
      "minutes, puis chaque minute encore en soixante : ce deuxième découpage donne la " +
      "seconde. On a ensuite découpé l'heure de la même façon. Le Trésor de la langue " +
      "française trouve le sens de durée chez le savant Marin Mersenne, en 1636."
  }
];

// ---- La lettre π -------------------------------------------------------------------
// Vérifié le 19 novembre 2026 sur MacTutor (université de St Andrews), « Pi through the ages ».
export const LETTRE_PI = {
  texte:
    "La lettre grecque π n'a pas toujours désigné ce nombre. Le premier à l'écrire ainsi " +
    "est le mathématicien gallois William Jones, en 1706. Le grand Leonhard Euler l'adopte " +
    "en 1737, et tout le monde le suit."
};

// ---- La carte souvenir ------------------------------------------------------------
export const CHAISE_DE_SKYLAB = {
  texte:
    "La chaise a été inventée vers 1965 par un médecin de l'armée de l'air américaine, " +
    "William Thornton, avec John Ord, pour un projet de station militaire qui " +
    "n'a jamais volé. Elle a fini sur Skylab, où chaque astronaute se pesait tous les " +
    "matins. Sur Terre, on pèse avec des balances depuis cinq mille ans ; c'était la " +
    "première fois qu'il fallait faire sans le poids.",
  calcul:
    "Le chronomètre comptait trois allers-retours. L'astronaute lisait la durée à voix " +
    "haute pour Houston, où l'on calculait sa masse, puis on la lui renvoyait par " +
    "téléimprimeur. Tu as fait le travail de Houston.",
  resultat:
    "La pesée quotidienne a montré ce qu'on soupçonnait : en apesanteur, on perd de la " +
    "masse. L'équipage de Skylab 2 a perdu de 1,4 à 2,7 kg en un mois, surtout dans les " +
    "premiers jours. Les pesées se répétaient à 45 grammes près."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "Dans Skylab, à 435 km au-dessus du sol, il n'y a plus de pesanteur.",
  reponse: "legende",
  explication:
    "La Terre attire encore très fort à cette hauteur : la pesanteur y vaut environ " +
    "8,6 N/kg, contre 9,81 au sol. Ce qui disparaît, c'est le poids que l'on ressent. La " +
    "station et tout ce qu'elle contient tombent ensemble vers la Terre, et la ratent sans " +
    "cesse, parce qu'ils filent à près de 27 500 km/h : un tour de Terre en une heure et demie. Une balance qui tombe avec toi " +
    "n'est plus pressée par tes pieds : elle indique zéro. Ta masse, elle, n'a pas changé."
};

// Un lycéen sur Skylab. Vérifié le 19 novembre 2026 : légendes des photos NASA (Marshall
// Space Flight Center, n° 0102084) et fiche NTRS du Skylab Student Project.
export const EXPERIENCE_DU_LYCEEN = {
  texte:
    "En 1972, la NASA et l'association des professeurs de sciences américains choisissent " +
    "25 projets d'élèves de lycée pour voler sur Skylab. L'un d'eux, celui de Vincent " +
    "Converse, de Rockford (Illinois), porte sur la mesure des masses en apesanteur, avec " +
    "une lame de ressort qui vibre."
};

// L'expérience à refaire chez soi, tirée du livret de la NASA pour les lycées (1973).
export const BALANCE_D_INERTIE = {
  texte:
    "La NASA proposait aux lycées de fabriquer une « balance d'inertie » : deux lames de " +
    "scie à métaux fixées entre deux blocs de bois, un plateau au bout, de la pâte à " +
    "fixe pour tenir l'objet. On chronomètre cinquante à cent allers-retours, et on " +
    "compare à ceux d'une masse connue. Le livret propose même de la tourner pour qu'elle " +
    "vibre de haut en bas : la période ne change pas. La pesanteur n'y est pour rien."
};

// Le bonus de la Lune (CADRAGE.md, épisode 3b) : il porte une idée de l'épisode 2.
export const BONUS_DE_LA_LUNE = {
  texte:
    "Sur la Lune, où la pesanteur est six fois plus faible, ta chaise oscillerait " +
    "exactement comme sur Terre ou dans Skylab : la formule n'a pas de g. Un pendule, lui, " +
    "y ralentirait. Pourquoi ? Ce sera l'épisode du pendule."
};

// ---- Les sources ------------------------------------------------------------------
export const SOURCES = [
  {
    affirmation:
      "La chaise est un oscillateur masse-ressorts dont le mouvement est contraint en ligne droite, conçu à partir de " +
      "1965 pour le Manned Orbiting Laboratory de l'armée de l'air, prototypes en 1966 ; " +
      "capacité de 100 kg, période réglée vers 2 s, trois allers-retours chronométrés, " +
      "lecture transmise à la voix au sol où la masse était calculée ; répétabilité de ±45 g ; " +
      "étalonnage en vol avec des masses de précision ; souffle retenu pendant la mesure.",
    source: "W. E. Thornton et J. Ord, « Physiological Mass Measurements in Skylab », dans Biomedical Results from Skylab, NASA SP-377, 1977, p. 175-182 (NTRS 19770026836)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation:
      "La chaise était montée sur pivots flexibles et ressorts (« spring/flexure-pivot-mounted ») ; " +
      "l'astronaute s'y sanglait, se tenait à une barre et retenait son souffle.",
    source: "NASA, légende de la photo S73-20622 (1973) ; Thornton et Ord, SP-377, fig. 19-3 (« forward elastic flexure pivots »)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation:
      "L'équipage de Skylab 2 a perdu de 3 à 6 livres (1,4 à 2,7 kg) en un mois, surtout dans les premiers jours.",
    source: "NASA Goddard, « From Stargazers to Starships », page « Weightlessness and Skylab » (pwg.gsfc.nasa.gov/stargaze/Sskylab.htm)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation:
      "Le chronomètre est déclenché par une lame fixée à la chaise, qui coupe un faisceau de lumière ; la « balance d'inertie » en lames de scie à métaux est proposée aux lycées.",
    source: "NASA, Skylab Experiments, Volume 6: Mechanics, 1973, section 3 (NTRS 19740013384)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation:
      "Vincent W. Converse, de Rockford (Illinois), auteur du projet ED-74 « Mass Measurement », l'un des 25 projets d'élèves retenus en mars 1972 par la NASA et la National Science Teachers Association.",
    source: "NASA Marshall Space Flight Center, photo 0102084, légende (Wikimedia Commons) ; NTRS 20160013587, « Skylab Student Project: Summary Description »",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "L'orbite de Skylab est presque circulaire, vers 435 km d'altitude, inclinée de 50°.",
    source: "eoPortal (ESA), fiche « Skylab » ; NASA JPL, Mission and Spacecraft Library",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "William Jones écrit π pour ce nombre en 1706 ; Euler adopte le symbole en 1737.",
    source: "MacTutor History of Mathematics (université de St Andrews), « Pi through the ages »",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "Les pastilles astronaute, masse, dimension et seconde.",
    source: "Dictionnaire de l'Académie française, 9e édition, et Trésor de la langue française informatisé, par le portail du CNRTL (cnrtl.fr/etymologie)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "La photo d'Alan Bean, commandant de Skylab 3, se pesant sur la chaise (1973).",
    source: "NASA, domaine public ; Wikimedia Commons, « Skylab 3 Bean measures body mass.jpg » (voir CREDITS-IMAGES.md)",
    consulteLe: "19 novembre 2026"
  }
];
