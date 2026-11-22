/*
  ÉPISODE V2 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la vague, deuxième épisode : « La file de ressorts ». Le scénario est dans
  LIGNES-VAGUE-FEU-SCENARIOS.md, section 4 (et LIGNE-ONDES.md, section 6). Ce fichier réunit
  tout ce que le concepteur a choisi : les nombres, les questions, les phrases « ce qu'on
  admet », et l'origine de chaque valeur.

  LA FILE (voir src/lib/file.js). Des masses de 100 g, une tous les 2 cm, reliées par des
  ressorts de 4 N/m. On déplace la première EN TRAVERS de la file. Un poussoir refait
  toujours le même geste, en 2 secondes : une bosse lisse, douce (1 cm) ou forte (2 cm).
  Deux repères, aux masses 5 et 15, sont à 20 cm l'un de l'autre ; le chronomètre part
  quand le SOMMET de la bosse passe au premier, et s'arrête quand il passe au second.

  POURQUOI UN POUSSOIR (essais du 22 novembre 2026). La file a un grain : une secousse brève
  s'y déforme, et son sommet prend du retard (12,1 cm/s pour un geste d'une demi-seconde).
  Un geste de 2 s voyage sans se déformer : 12,65 cm/s, la valeur de la formule. Le doigt
  sert à voir ; le poussoir sert à mesurer.

  LES MOTS. Les noms des notions (onde, célérité, milieu, transversale, longitudinale)
  attendent la trouvaille. Avant, on dit « la secousse », « la bosse », « la vitesse de la
  bosse », « la file ».

  LES ORIGINES DES VALEURS :
    - ADMISES   : la masse, la raideur, l'écart entre deux masses (les objets du jeu) ;
    - COMPTÉE   : la distance entre les repères (dix intervalles de 2 cm) ;
    - LUES      : les durées, au chronomètre ;
    - CALCULÉES : les vitesses (distance ÷ durée), et celles que donne la formule (Giac).
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee, creerValeurComptee } from "../../lib/valeurs.js";
import { filePoussee, forceSurLaMasse, milieuDesVoisines } from "../../lib/file.js";

// ---- La file -------------------------------------------------------------------------------
export const MASSE = 0.1;                 // en kilogrammes : la masse de 100 g
export const RAIDEUR = 4;                 // en newtons par mètre : le ressort des épisodes précédents
export const ECART = 2;                   // en centimètres : la distance entre deux masses voisines
// Les autres réglages que le joueur peut essayer.
export const RAIDEUR_FORTE = 16;          // des ressorts quatre fois plus raides
export const MASSE_LEGERE = 0.025;        // des masses quatre fois plus légères (25 g)

// La file calculée est plus longue que la file dessinée : ainsi, rien ne revient du bout
// pendant une mesure. (Ce qui se passe au bout est gardé pour l'épisode V3.)
export const NOMBRE_DE_MASSES = 60;
export const MASSES_VISIBLES = 35;
// Quand le joueur secoue la file à la main, l'expérience n'a pas de fin : la file calculée
// est alors bien plus longue, et ses masses cachées sont freinées peu à peu, pour que rien
// ne revienne du bout (voir simulation.svelte.js).
export const NOMBRE_DE_MASSES_A_LA_MAIN = 200;

// ---- Le poussoir ---------------------------------------------------------------------------
export const DUREE_DU_GESTE = 2;          // en secondes : le geste du poussoir
export const HAUTEUR_DOUCE = 1;           // en centimètres : la poussée douce
export const HAUTEUR_FORTE = 2;           // la poussée forte : deux fois plus
// Après le passage du sommet au second repère, on laisse courir un instant, puis on arrête.
export const APRES_LE_SECOND_REPERE = 0.6;

// ---- Les repères ---------------------------------------------------------------------------
export const REPERES = [5, 15];           // les numéros des deux masses qui portent un repère
export const REPERES_DU_DEFI = [2, 32];   // ceux du défi : trente intervalles
// Le nombre d'intervalles entre deux repères, et leur distance en centimètres.
export function intervallesEntre(reperes) { return reperes[1] - reperes[0]; }
export function distanceEntre(reperes) { return intervallesEntre(reperes) * ECART; }

// Ce que montre le chronomètre à un instant donné.
//   vue     : la vue de la simulation (voir simulation.svelte.js) ;
//   reperes : les deux repères.
// Il est à zéro tant que le sommet n'est pas passé au premier repère ; il court ensuite ;
// il s'arrête quand le sommet passe au second.
export function tempsDuChronometre(vue, reperes) {
  const depart = vue.sommets[reperes[0]];
  const arrivee = vue.sommets[reperes[1]];
  if (depart === undefined) { return 0; }
  if (arrivee === undefined) { return vue.temps - depart; }
  return arrivee - depart;
}

// ---- Étape 1 : l'accroche ------------------------------------------------------------------
// Combien de temps le joueur doit avoir secoué la file avant de pouvoir continuer, en secondes.
export const DUREE_DE_LA_SECOUSSE = 2.5;
export const ADMIS_DE_L_ACCROCHE = [
  "Ici, pas de frottement : la bosse ne s'use pas en route.",
  "Les écarts des masses sont dessinés grossis, pour que la bosse se voie : d'une masse à la suivante, il y a 2 cm.",
  "La file continue au-delà du dessin : on n'en voit que le début."
];

// ---- Étape 2 : le dispositif ---------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Le poussoir refait toujours le même geste, en 2 secondes : la première masse monte, puis revient à sa place.",
  "Le chronomètre suit le sommet de la bosse : il part quand le sommet passe au premier repère, et s'arrête au second.",
  "C'est l'application qui chronomètre, au centième de seconde."
];

// ---- Étape 3 : l'échauffement --------------------------------------------------------------
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    situation: "Dans l'épisode 3b, tu cherchais la durée d'un aller-retour d'une masse m au bout d'un ressort de raideur k. Les unités ne laissaient qu'une combinaison possible.",
    demande: "Laquelle donne des secondes ?",
    bonne: "racine-m-k",
    reponses: [
      { id: "m-k", texte: "m ÷ k", commentaire: "m ÷ k donne des secondes au carré : des kilogrammes divisés par des kilogrammes par seconde carrée. Il manque un geste pour revenir à des secondes." },
      { id: "racine-m-k", texte: "la racine de m ÷ k", commentaire: "Oui. m ÷ k donne des secondes au carré ; sa racine donne des secondes. Les unités avaient trouvé la racine, et les mesures le nombre caché devant : 2π." },
      { id: "racine-k-m", texte: "la racine de k ÷ m", commentaire: "La racine de k ÷ m donne des « par seconde » : c'est l'inverse d'une durée. Il faut retourner la fraction." }
    ]
  },
  {
    // Question qui sème l'idée : ce qui voyage n'est pas ce qui bouge.
    situation: "Dans un stade, les spectateurs font une ola : chacun se lève quand son voisin se lève, puis se rassoit. La ola fait le tour des tribunes.",
    demande: "Un spectateur a-t-il changé de place ?",
    bonne: "non",
    reponses: [
      { id: "oui", texte: "Oui : ils suivent la ola", commentaire: "Regarde un seul spectateur : il se lève, il se rassoit, à sa place. Personne ne court autour du stade." },
      { id: "non", texte: "Non : chacun se lève et se rassoit à sa place", commentaire: "Oui. Chaque spectateur monte et redescend sur place. Ce qui fait le tour du stade, ce n'est pas quelqu'un : c'est un mouvement. Garde cette idée." },
      { id: "premier", texte: "Seulement le premier", commentaire: "Le premier spectateur se lève et se rassoit comme les autres. Personne ne change de place." }
    ]
  },
  {
    situation: "Dans l'épisode V1, deux masses sont reliées par un petit ressort. On écarte l'une et on la lâche ; l'autre est au repos.",
    demande: "Que devient le mouvement de la masse lâchée ?",
    bonne: "passe",
    reponses: [
      { id: "garde", texte: "Elle le garde pour toujours", commentaire: "Ce serait vrai sans le petit ressort. Avec lui, la jauge d'énergie glissait d'un bout à l'autre." },
      { id: "passe", texte: "Il passe peu à peu à l'autre masse", commentaire: "Oui : en 4,2 s, tout le mouvement était passé à l'autre masse. Un ressort entre deux masses suffit à faire voyager le mouvement." },
      { id: "perd", texte: "Il s'use et disparaît", commentaire: "Il n'y avait pas de frottement : rien ne s'usait. La barre d'énergie gardait sa longueur ; le mouvement changeait seulement de masse." }
    ]
  }
];

// ---- Étape 4 : le pari ---------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "tot", texte: "Plus tôt" },
  { id: "meme", texte: "Au même instant" },
  { id: "tard", texte: "Plus tard" }
];
export const RAPPEL_DU_PARI = {
  tot: "Ton pari : poussée plus fort, la bosse arrive plus tôt. Le chronomètre dit autre chose : exactement la même durée.",
  meme: "Ton pari : poussée plus fort, la bosse arrive au même instant. C'est ce que dit le chronomètre.",
  tard: "Ton pari : poussée plus fort, la bosse arrive plus tard. Le chronomètre dit autre chose : exactement la même durée."
};

// ---- Étape 5 : les mesures -----------------------------------------------------------------
// Les cinq mesures à faire. Pour chacune : la file, la poussée, et ce que le tableau écrit.
export const MESURES_A_FAIRE = [
  { id: "douce", raideur: RAIDEUR, masse: MASSE, hauteur: HAUTEUR_DOUCE, nom: "4 N/m, 100 g, poussée douce" },
  { id: "forte", raideur: RAIDEUR, masse: MASSE, hauteur: HAUTEUR_FORTE, nom: "4 N/m, 100 g, poussée forte" },
  { id: "raide", raideur: RAIDEUR_FORTE, masse: MASSE, hauteur: null, nom: "16 N/m, 100 g" },
  { id: "legere", raideur: RAIDEUR, masse: MASSE_LEGERE, hauteur: null, nom: "4 N/m, 25 g" },
  { id: "les-deux", raideur: RAIDEUR_FORTE, masse: MASSE_LEGERE, hauteur: null, nom: "16 N/m, 25 g" }
];
// Quelle ligne du tableau une expérience remplit-elle ? (Pour la file de base, la poussée
// compte : il y a une ligne « douce » et une ligne « forte ». Pour les autres files, peu
// importe la poussée : « hauteur: null ».)
export function mesureCorrespondante(raideur, masse, hauteur) {
  return MESURES_A_FAIRE.find((mesure) =>
    mesure.raideur === raideur && mesure.masse === masse && (mesure.hauteur === null || mesure.hauteur === hauteur)
  ) ?? null;
}
export const QUESTION_DU_CARRE = {
  demande: "Avec des ressorts quatre fois plus raides, la bosse va…",
  bonne: "2",
  reponses: [
    { id: "2", texte: "2 fois plus vite", commentaire: "Oui : 25 au lieu de 12,7. Quatre fois plus raide, deux fois plus vite : il y a un carré caché, comme dans l'épisode 3a. Et quatre fois plus léger fait le même effet." },
    { id: "4", texte: "4 fois plus vite", commentaire: "Compare les deux vitesses du tableau : 12,7 et 25. Ce n'est pas quatre fois plus." },
    { id: "16", texte: "16 fois plus vite", commentaire: "Compare les deux vitesses du tableau : 12,7 et 25. Ce n'est pas seize fois plus." }
  ]
};
export const ADMIS_DES_MESURES = [
  "Une vraie file s'arrêterait peu à peu : ici, on néglige les frottements.",
  "Chaque ressort tire en proportion de l'écart en travers. C'est vrai pour des ressorts déjà bien tendus.",
  "Les mouvements restent petits : 2 cm au plus."
];

// ---- Étape 6 : les flèches (la règle des voisins) ------------------------------------------
// La bosse à l'arrêt : la file telle qu'elle est 3 secondes après le départ du poussoir doux.
export const INSTANT_DE_L_ARRET = 3;
export function bosseALArret() {
  const file = filePoussee({ raideur: RAIDEUR, masse: MASSE, nombre: NOMBRE_DE_MASSES, dureeDuGeste: DUREE_DU_GESTE, hauteur: HAUTEUR_DOUCE }, INSTANT_DE_L_ARRET);
  return file.positions.slice(0, MASSES_VISIBLES);
}
// La force sur une masse de la bosse, en MILLINEWTONS (les écarts sont en centimètres).
//   positions : les écarts, en centimètres ; i : le numéro de la masse.
// (raideur × écart en cm ÷ 100 donne des newtons ; × 1000 donne des millinewtons.)
export function forceEnMillinewtons(positions, i) {
  return forceSurLaMasse(positions, i, RAIDEUR) / 100 * 1000;
}
// La phrase que l'écran dit sur une masse touchée.
export function phraseDeLaMasse(positions, i) {
  const milieu = milieuDesVoisines(positions, i);
  const ecart = milieu - positions[i];
  if (Math.abs(ecart) < 0.004) { return "Cette masse est presque au milieu de ses deux voisines : sa flèche est presque nulle."; }
  return ecart > 0
    ? "Cette masse est sous le milieu de ses deux voisines : sa flèche la tire vers le haut."
    : "Cette masse est au-dessus du milieu de ses deux voisines : sa flèche la tire vers le bas.";
}
// Combien de masses le joueur doit avoir touchées avant les questions.
export const MASSES_A_TOUCHER = 3;
// Combien de points de dessin vaut un millinewton, pour la longueur des flèches.
export const POINTS_PAR_MILLINEWTON = 7;
export const QUESTIONS_DES_FLECHES = [
  {
    demande: "Une masse est exactement alignée avec ses deux voisines, sur une pente. Sa flèche est…",
    bonne: "nulle",
    reponses: [
      { id: "haut", texte: "vers le haut", commentaire: "Si elle est alignée avec ses voisines, elle est exactement à leur milieu. Vers où le milieu la tirerait-il ?" },
      { id: "nulle", texte: "nulle", commentaire: "Oui : alignée avec ses voisines, elle est déjà à leur milieu. Une pente bien droite ne tire sur personne ; seul un pli tire." },
      { id: "bas", texte: "vers le bas", commentaire: "Si elle est alignée avec ses voisines, elle est exactement à leur milieu. Vers où le milieu la tirerait-il ?" }
    ]
  },
  {
    demande: "Juste devant la bosse, une masse est encore au repos. Sa flèche pointe vers le haut. Que va-t-elle faire ?",
    bonne: "monter",
    reponses: [
      { id: "rester", texte: "Rester au repos", commentaire: "Une masse tirée par une force ne reste pas en place : sa flèche pointe vers le haut." },
      { id: "monter", texte: "Se mettre à monter", commentaire: "Oui : tirée vers le haut, elle se met à monter. Un instant plus tard, c'est elle qui sera sur la pente : la bosse est arrivée jusqu'à elle." },
      { id: "descendre", texte: "Descendre", commentaire: "Sa flèche pointe vers le haut : elle ne peut pas partir vers le bas." }
    ]
  },
  {
    demande: "Juste derrière la bosse, une masse est en train de redescendre. Sa flèche pointe vers le haut, elle aussi. Que fait cette flèche ?",
    bonne: "freine",
    reponses: [
      { id: "accelere", texte: "Elle la fait descendre plus vite", commentaire: "La masse descend, et sa flèche pointe vers le haut : la force s'oppose au mouvement. Elle ne peut pas l'accélérer." },
      { id: "freine", texte: "Elle freine sa descente", commentaire: "Oui : la force s'oppose au mouvement. La masse ralentit, et s'arrête à sa place de repos, là où elle était avant le passage de la bosse." },
      { id: "rien", texte: "Rien du tout", commentaire: "Une force change toujours le mouvement. Ici elle pointe vers le haut, alors que la masse descend." }
    ]
  }
];
export const ADMIS_DES_FLECHES = [
  "La règle des voisins tient lieu de loi : c'est elle que l'application applique à chaque masse, mille fois par seconde.",
  "Derrière elle se cache une équation que l'on écrit avec d'autres outils de calcul : cette porte reste fermée."
];

// ---- Étape 7 : la formule ------------------------------------------------------------------
// Quatre façons de combiner l'écart a, la raideur k et la masse m. Pour chacune : son
// écriture, ce que Giac reçoit (avec les unités), et ce que l'écran dit si Giac refuse.
export const COMBINAISONS = [
  {
    id: "a-racine-m-k", latex: "a\\sqrt{\\dfrac{m}{k}}", giac: "(2_cm)*sqrt((100_g)/(4_(N/m)))",
    refus: "des mètres multipliés par des secondes : ce n'est pas une vitesse."
  },
  {
    id: "a-racine-k-m", latex: "a\\sqrt{\\dfrac{k}{m}}", giac: "(2_cm)*sqrt((4_(N/m))/(100_g))",
    refus: ""
  },
  {
    id: "a-k-m", latex: "\\dfrac{a\\,k}{m}", giac: "(2_cm)*(4_(N/m))/(100_g)",
    refus: "des mètres par seconde carrée : c'est une accélération, pas une vitesse."
  },
  {
    id: "racine-k-m", latex: "\\sqrt{\\dfrac{k}{m}}", giac: "sqrt((4_(N/m))/(100_g))",
    refus: "des « par seconde » : il manque une longueur."
  }
];
export const BONNE_COMBINAISON = "a-racine-k-m";
// Ce que Giac reçoit pour calculer la durée d'un intervalle : racine de m ÷ k.
export const EXPRESSION_D_UN_INTERVALLE = "sqrt((100_g)/(4_(N/m)))";
export const ADMIS_DE_LA_FORMULE = [
  "Les unités ne démontrent pas la formule : elles disent seulement quelle combinaison est possible.",
  "La formule est exacte pour une bosse longue devant l'écart entre deux masses. Une secousse très brève se déforme en route, et son sommet prend du retard : 12,1 cm/s pour un geste d'une demi-seconde."
];

// ---- Étape 8 : le défi ---------------------------------------------------------------------
// Ce que Giac reçoit pour prévoir la durée sur 60 cm : distance ÷ vitesse.
export const EXPRESSION_DE_LA_DUREE_DU_DEFI = "(60_cm)/((2_cm)*sqrt((4_(N/m))/(100_g)))";
export const QUESTION_DU_RESSORT = {
  demande: "Quel ressort faut-il pour que la bosse aille deux fois plus vite, avec les mêmes masses ?",
  bonne: "16",
  reponses: [
    { id: "8", texte: "8 N/m", commentaire: "Avec 8 N/m, la raideur double, et la vitesse est multipliée par la racine de 2 : environ 1,4. Pour doubler la vitesse, il faut plus." },
    { id: "16", texte: "16 N/m", commentaire: "Oui : la raideur est sous une racine. Pour doubler la vitesse, il faut quadrupler la raideur. C'est la mesure que tu as faite." },
    { id: "32", texte: "32 N/m", commentaire: "Avec 32 N/m, la raideur est multipliée par 8, et la vitesse par la racine de 8 : environ 2,8. C'est trop." }
  ]
};
export const TEXTE_CHEZ_SOI = "Chez toi : pose un ressort-jouet sur le sol, bien étiré entre deux personnes. Donne un coup sec sur le côté, et suis la bosse. Ou fais une ola, à plusieurs, en te levant quand ton voisin se lève.";

// ---- Étape 11 : la porte -------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "pareil", texte: "Rien ne change : la bosse voyage de la même façon" },
  { id: "arret", texte: "La bosse ne peut plus avancer" },
  { id: "note", texte: "On obtient une corde, comme celle d'une guitare" }
];

// ---- Les valeurs, avec leur origine --------------------------------------------------------

export function creerMasse(kilogrammes = MASSE) {
  return creerValeurAdmise({
    symbole: "m", nom: "masse de chaque masse de la file", nombre: kilogrammes * 1000, unite: "g",
    detail: kilogrammes === MASSE ? "C'est la masse de 100 g des épisodes précédents." : "Des masses quatre fois plus légères : un choix du jeu."
  });
}
export function creerRaideur(newtonsParMetre = RAIDEUR) {
  return creerValeurAdmise({
    symbole: "k", nom: "raideur de chaque ressort de la file", nombre: newtonsParMetre, unite: "N/m",
    detail: newtonsParMetre === RAIDEUR ? "C'est le ressort de 4 N/m des épisodes précédents." : "Des ressorts quatre fois plus raides : un choix du jeu."
  });
}
export function creerEcart() {
  return creerValeurAdmise({
    symbole: "a", nom: "distance entre deux masses voisines", nombre: ECART, unite: "cm",
    detail: "Les masses sont placées tous les 2 cm : un choix du jeu."
  });
}

// La distance entre les deux repères : on compte les intervalles.
export function creerDistance(reperes = REPERES) {
  return creerValeurComptee({
    symbole: "d", nom: "distance entre les deux repères", nombre: distanceEntre(reperes), unite: "cm",
    detail: intervallesEntre(reperes) + " intervalles de 2 cm, comptés entre les deux repères."
  });
}

// La durée du trajet de la bosse entre les deux repères, lue au chronomètre.
export function creerDuree(secondes) {
  return creerValeurLue({
    symbole: "t", nom: "durée du trajet du sommet entre les deux repères", nombre: Math.round(secondes * 100) / 100, unite: "s", decimales: 2,
    detail: "Lue au chronomètre de l'application, au centième de seconde."
  });
}

// La vitesse de la bosse : la distance divisée par la durée.
export function creerVitesse(distance, duree) {
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse de la bosse le long de la file", nombre: Math.round(distance.nombre / duree.nombre * 10) / 10, unite: "cm/s", decimales: 1,
    operation: "distance entre les repères ÷ durée du trajet",
    parents: [distance, duree]
  });
}

// La vitesse que donne la formule, calculée par Giac avec les unités.
export function creerVitesseParFormule(centimetresParSeconde) {
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse de la bosse donnée par la formule", nombre: Math.round(centimetresParSeconde * 100) / 100, unite: "cm/s", decimales: 2,
    operation: "a × racine de (k ÷ m), calculé par Giac avec les unités",
    parents: [creerEcart(), creerRaideur(), creerMasse()]
  });
}

// La durée d'un intervalle : le temps que met la bosse pour passer d'une masse à la suivante.
export function creerDureeDUnIntervalle(secondes) {
  return creerValeurCalculee({
    symbole: "\\sqrt{m/k}", nom: "temps de passage d'une masse à la suivante", nombre: Math.round(secondes * 1000) / 1000, unite: "s", decimales: 3,
    operation: "racine de (m ÷ k), calculé par Giac avec les unités",
    parents: [creerMasse(), creerRaideur()]
  });
}

// La durée prévue pour le défi : distance ÷ vitesse de la formule.
export function creerDureePrevue(secondes) {
  return creerValeurCalculee({
    symbole: "t", nom: "durée prévue du trajet sur 60 cm", nombre: Math.round(secondes * 100) / 100, unite: "s", decimales: 2,
    operation: "distance ÷ vitesse de la formule, calculé par Giac avec les unités",
    parents: [creerDistance(REPERES_DU_DEFI), creerEcart(), creerRaideur(), creerMasse()]
  });
}
