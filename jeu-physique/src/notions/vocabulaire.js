/*
  LE VOCABULAIRE DE LA CARTE DES NOTIONS
  ======================================
  La carte des notions (voir NOTIONS.md à la racine du dépôt) range chaque notion dans une
  discipline, un domaine et un cycle. Ce fichier dit quels mots ont le droit d'être
  employés. Les notions elles-mêmes sont dans maths.js, physique.js, chimie.js et
  informatique.js, et les talons (les notions des programmes sans étape) dans talons.js ; leur
  sorte de brique dans sortes.js ; les ponts entre disciplines dans ponts.js ; ce que chaque
  étape du jeu touche dans etapes.js. Tout est rassemblé et vérifié par notions.js.

  Rien ici ne touche à l'écran : des listes, et c'est tout.
*/

// Les disciplines. Le vivant et la Terre n'ont pas encore de notion : leur place est prise,
// elles viendront quand les quatre premières seront accrochées aux étapes du jeu.
export const DISCIPLINES = {
  maths: "Mathématiques",
  physique: "Physique",
  chimie: "Chimie",
  info: "Informatique",
  vivant: "Le vivant (à venir)",
  terre: "La Terre et l'Univers (à venir)",
};

// Les domaines, discipline par discipline. Un domaine est un rayon de la bibliothèque,
// pas un chapitre de manuel : il doit rester vrai du primaire à bac + 3.
export const DOMAINES = {
  maths: {
    nombres: "Les nombres : entiers, décimaux, fractions, relatifs, puissances, racines",
    proportionnalite: "La proportionnalité, les pourcentages, les échelles",
    arithmetique: "L'arithmétique : diviseurs, nombres premiers, congruences",
    "calcul-litteral": "Le calcul littéral : développer, factoriser",
    equations: "Les équations, les inéquations, les systèmes",
    geometrie: "La géométrie des figures : constructions, transformations, théorèmes",
    grandeurs: "Les grandeurs : longueurs, aires, volumes, angles, unités",
    reperes: "Les repères, les coordonnées, les vecteurs",
    fonctions: "Les fonctions et leurs courbes",
    suites: "Les suites",
    analyse: "L'analyse : limites, dérivées, intégrales, équations différentielles",
    trigonometrie: "La trigonométrie et les fonctions périodiques",
    probabilites: "Les probabilités",
    statistiques: "Les statistiques",
    logique: "La logique et le raisonnement",
    algebre: "L'algèbre : nombres complexes, matrices, structures",
    topologie: "La topologie et la géométrie des surfaces",
    numerique: "Le calcul numérique : approcher, et savoir de combien on se trompe",
  },
  physique: {
    mouvement: "Le mouvement : position, vitesse, accélération, trajectoires",
    forces: "Les forces, les lois de Newton, les machines simples",
    energie: "L'énergie : formes, transferts, conservation",
    gravitation: "La gravitation et l'astronomie",
    fluides: "Les fluides : pression, poussée, écoulements",
    thermique: "La chaleur, la température, la thermodynamique",
    electricite: "L'électricité : circuits, tension, courant, puissance",
    magnetisme: "Le magnétisme, l'induction, les champs",
    optique: "L'optique : rayons, lentilles, couleurs, spectres",
    ondes: "Les ondes : vibrations, son, interférences",
    moderne: "La physique moderne : quanta, relativité, solide",
    signal: "Le signal : capteurs, filtres, numérisation",
    // Créé le 11/12/2026 pour le fil de la mesure, que les programmes du lycée suivent de la
    // seconde à la terminale (audits/AUDIT-PHYSIQUE-CHIMIE-LYCEE.md) : il donnera leur précision
    // à toutes les briques « instrument ».
    mesure: "La mesure : incertitudes, étalonnage, comparaison à une référence",
    materiaux: "Les matériaux : contrainte, déformation, rupture, fatigue, essais",
  },
  chimie: {
    matiere: "La matière : états, mélanges, séparations",
    atome: "L'atome, les éléments, le tableau périodique",
    liaison: "Les liaisons et les molécules",
    reactions: "Les transformations chimiques et leurs bilans",
    quantites: "Les quantités de matière : la mole, les concentrations, les dosages",
    "acides-bases": "Les acides et les bases",
    oxydoreduction: "L'oxydoréduction : piles, corrosion, électrolyse",
    organique: "La chimie organique : chaînes de carbone, fonctions, mécanismes",
    noyau: "Le noyau : radioactivité, fission, fusion",
    thermochimie: "L'énergie des réactions et les équilibres",
    cinetique: "La vitesse des réactions",
    analyse: "L'analyse : spectroscopies, chromatographies",
    solide: "Le solide : cristaux, empilements",
    procedes: "Les procédés : bilans, opérations unitaires, réacteurs, traitement de l'eau",
  },
  info: {
    algorithmes: "Les algorithmes : chercher, trier, parcourir",
    programmation: "Programmer : variables, boucles, fonctions, tests",
    machine: "La machine : bits, portes, processeur, système",
    reseau: "Le réseau : adresses, paquets, protocoles",
    securite: "La sécurité : chiffrer, signer, sauvegarder",
    web: "Le web : pages, serveurs, API",
    donnees: "Les données : tables, requêtes, modèles",
    ia: "L'intelligence artificielle : apprendre par l'exemple",
    robotique: "La robotique : capteurs, moteurs, rétroaction",
    gestion: "Les grandes applications : relation client, gestion d'entreprise",
  },
  vivant: {},
  terre: {},
};

// Les cycles, dans l'ordre. Un cycle dit où le programme français place la notion : c'est
// une aide pour viser les programmes, jamais une barrière (le jeu fait jouer en CM2 des
// notions que l'école ne nomme qu'en 1re, et c'est voulu).
export const CYCLES = [
  { cle: "C2", nom: "Cycle 2", sous: "CP, CE1, CE2" },
  { cle: "C3", nom: "Cycle 3", sous: "CM1, CM2, 6e" },
  { cle: "C4", nom: "Cycle 4", sous: "5e, 4e, 3e" },
  { cle: "2de", nom: "Seconde", sous: "" },
  { cle: "1re", nom: "Première", sous: "spécialité ou enseignement scientifique" },
  { cle: "Tle", nom: "Terminale", sous: "spécialité ou enseignement scientifique" },
  { cle: "TleX", nom: "Terminale, maths expertes", sous: "" },
  { cle: "U1", nom: "Bac + 1", sous: "" },
  { cle: "U2", nom: "Bac + 2", sous: "" },
  { cle: "U3", nom: "Bac + 3", sous: "" },
];

// Les anneaux de la carte : dans quel ordre elle s'écrit, et avec quel détail.
//   1  primaire et collège, complet, accroché à toutes les étapes du jeu ;
//   2  le lycée, complet ;
//   3  l'après-bac, en horizon : les grandes idées, peu de détail.
export const ANNEAU_DU_CYCLE = {
  C2: 1, C3: 1, C4: 1,
  "2de": 2, "1re": 2, Tle: 2, TleX: 2,
  U1: 3, U2: 3, U3: 3,
};

// Le niveau d'une étape du jeu (src/ocean/catalogue.js), et les cycles qu'il recouvre.
export const CYCLES_DU_NIVEAU = {
  P: ["C2", "C3"],
  C: ["C3", "C4"],
  L: ["2de", "1re", "Tle"],
  X: ["TleX"],
  U1: ["U1"], U2: ["U2"], U3: ["U3"],
};
