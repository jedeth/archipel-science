/*
  ÉPISODE M1 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la mesure, premier épisode : « Le carré de la diagonale ». Le scénario est dans
  LIGNE-MESURE.md, section 3. Ce fichier réunit tout ce que le concepteur a choisi : les
  nombres, les questions, les phrases « ce qu'on admet », et l'origine de chaque valeur.
  Changer un réglage de l'épisode, c'est changer une ligne ici.

  TRANCHE 1 (21 novembre 2026) : l'accroche, le dispositif, l'échauffement, le pari et la
  manipulation, jusqu'à « ouvrir l'angle » (étapes 1 à 5, phases 5.1 à 5.3 du scénario).

  LES ORIGINES DES VALEURS (règle 4 du cadrage, LIGNE-MESURE.md 3.8) :
    - 9 et 16 carreaux : COMPTÉES un par un sur le géoplan, donc exactes ;
    - 49 carreaux du cadre : COMPTÉE (7 rangées de 7) ; 6 carreaux d'un coin : COMPTÉE
      (la moitié d'un rectangle de 12 carreaux) ;
    - 25 carreaux du grand carré : CALCULÉE à partir de ces deux valeurs comptées,
      49 − 4 × 6. Le scénario l'appelle « comptée » ; ici la fiche montre l'opération.
      À VALIDER par Jérôme ;
    - 20,8 ou 29,2 carreaux quand l'angle n'est plus droit : CALCULÉE PAR L'APPLICATION,
      et c'est annoncé au joueur (règle 8 : une mesure faite pour lui est dite).
*/
import { creerValeurAdmise, creerValeurCalculee, creerValeurComptee, creerValeurLue } from "../../lib/valeurs.js";
import { aireDuCarre, compterParLesCoins, carreSurLeTroisiemeCote } from "../../lib/geoplan.js";

// ---- Le triangle de l'épisode --------------------------------------------------------------
// Ses deux petits côtés, en carreaux. Le troisième mesure alors 5 : c'est le triangle
// « 3, 4, 5 », le plus simple dont les trois côtés sont des nombres entiers.
export const COTE_A = 3;
export const COTE_B = 4;

// Entre quels angles le joueur peut ouvrir ou fermer le triangle (phase 5.3), en degrés.
export const ANGLE_MIN = 60;
export const ANGLE_MAX = 120;
// À moins de ce nombre de degrés de l'angle droit, le sommet « s'aimante » sur 90° :
// le doigt n'est pas assez précis pour s'arrêter pile dessus.
export const AIMANT = 2;

// ---- La tablette (accroche) ----------------------------------------------------------------
// La tablette porte quinze lignes. Trois sont traduites dans cette tranche : ce sont celles
// que le scénario cite pour l'accroche. Sur chaque ligne, deux nombres : la largeur et la
// diagonale d'un rectangle (source : histoire.js).
export const NOMBRE_DE_LIGNES = 15;
export const LIGNES_LISIBLES = [
  { numero: 1, largeur: 119, diagonale: 169 },
  { numero: 5, largeur: 65, diagonale: 97 },
  { numero: 11, largeur: 45, diagonale: 75 }
];

export const ADMIS_DE_L_ACCROCHE = [
  "Le dessin est un schéma, pas une copie de la tablette : les clous sont redessinés à partir des nombres.",
  "La traduction des clous en chiffres d'aujourd'hui est faite par l'application.",
  "Les scribes comptaient par soixantaines : 169 s'écrit « 2 ; 49 », c'est-à-dire 2 × 60 + 49.",
  "Seules trois des quinze lignes sont traduites ici."
];

// ---- Le champ (dispositif) -----------------------------------------------------------------
// Un champ rectangulaire vu d'en haut, de 4 carreaux sur 3 : sa diagonale mesure 5.
export const CHAMP = { largeur: COTE_B, hauteur: COTE_A };

export const ADMIS_DU_DISPOSITIF = [
  "Ici, le champ est parfaitement plat.",
  "Ici, la corde n'a pas d'épaisseur et ne s'allonge pas quand on la tend.",
  "Ici, les coins du champ sont des angles droits exacts."
];

// ---- L'échauffement ------------------------------------------------------------------------
// Les deux premières questions sont des questions à choix. Une mauvaise réponse n'est pas
// dite fausse : l'application en montre la conséquence, par un dessin (« pose ») ou une phrase.
export const QUESTION_DU_CARRE = {
  situation: "Un carré de 3 carreaux de côté est dessiné sur le géoplan.",
  demande: "Combien de carreaux faut-il pour le remplir ?",
  bonne: "9",
  reponses: [
    { id: "6", texte: "6", pose: 6, commentaire: "Avec 6 carreaux, deux rangées sont pleines et la troisième reste vide : il en manque 3." },
    { id: "9", texte: "9", pose: 9, commentaire: "Oui : 3 rangées de 3 carreaux. Le carré est plein, sans rien qui dépasse." },
    { id: "12", texte: "12", pose: 12, commentaire: "12, c'est le tour du carré : 3 + 3 + 3 + 3. Posés dedans, 3 carreaux débordent." }
  ]
};

export const QUESTION_DU_COTE = {
  situation: "Un autre carré est rempli par 25 carreaux, tout juste.",
  demande: "Combien de carreaux mesure son côté ?",
  bonne: "5",
  reponses: [
    { id: "5", texte: "5", commentaire: "Oui : 5 rangées de 5 font 25. Remonter du nombre de carreaux au côté, c'est prendre la racine carrée." },
    { id: "12,5", texte: "12,5", commentaire: "12,5, c'est la moitié de 25. Mais un carré de 12,5 de côté demanderait 12,5 × 12,5, soit plus de 156 carreaux." },
    { id: "10", texte: "10", commentaire: "Un carré de 10 de côté demanderait 10 rangées de 10 : 100 carreaux, pas 25." }
  ]
};

// La troisième question se fait avec le doigt : compter les carreaux de deux carrés.
export const CONSIGNE_DE_COMPTAGE =
  "Un triangle a un angle droit ; ses deux petits côtés mesurent 3 et 4 carreaux. Un carré est construit sur chacun d'eux.";

// ---- Le pari -------------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "moins", texte: "Moins" },
  { id: "autant", texte: "Autant" },
  { id: "plus", texte: "Plus" }
];

// La phrase qui rappelle le pari devant la jauge, sans le juger (scénario, phase 5.2).
export const RAPPEL_DU_PARI = {
  moins: "Ton pari : le grand carré contient moins de carreaux que les deux petits réunis.",
  autant: "Ton pari : le grand carré contient autant de carreaux que les deux petits réunis.",
  plus: "Ton pari : le grand carré contient plus de carreaux que les deux petits réunis."
};

// ---- La manipulation -----------------------------------------------------------------------
export const ADMIS_DE_LA_JAUGE = [
  "Quand l'angle n'est plus droit, le grand carré ne tombe plus sur des carreaux entiers : c'est l'application qui calcule son nombre de carreaux, à ta place.",
  "Pendant que tu pousses le sommet, les deux côtés gardent leur longueur, 3 et 4 carreaux.",
  "L'angle affiché est arrondi au degré."
];

// ---- Les valeurs et leur origine -----------------------------------------------------------
// Chaque fonction ci-dessous fabrique UNE valeur, avec son origine et la phrase que le
// joueur lira en la touchant. On passe par des fonctions, et non par des constantes, pour
// que chaque partie jouée reçoive ses propres valeurs.

// Un petit carré, compté carreau par carreau. « lettre » vaut "a" ou "b".
export function creerPetitCarre(lettre) {
  const cote = lettre === "a" ? COTE_A : COTE_B;
  return creerValeurComptee({
    symbole: "N_" + lettre,
    nom: "carreaux du carré construit sur le côté de " + cote,
    nombre: aireDuCarre(cote),
    unite: "carreaux",
    decimales: 0,
    detail: "Comptés un par un sur le géoplan : un nombre exact, sans incertitude."
  });
}

// Le cadre de 7 sur 7 qui entoure le carré penché.
export function creerCadre() {
  return creerValeurComptee({
    symbole: "N_{cadre}",
    nom: "carreaux du cadre qui entoure le grand carré",
    nombre: compterParLesCoins(COTE_A, COTE_B).cadre,
    unite: "carreaux",
    decimales: 0,
    detail: "Le cadre est droit sur le géoplan : 7 rangées de 7 carreaux."
  });
}

// Un des quatre triangles qui restent dans les coins du cadre.
export function creerCoin() {
  return creerValeurComptee({
    symbole: "N_{coin}",
    nom: "carreaux d'un triangle de coin",
    nombre: compterParLesCoins(COTE_A, COTE_B).coin,
    unite: "carreaux",
    decimales: 0,
    detail: "Le triangle est la moitié d'un rectangle de 3 sur 4, qui contient 12 carreaux."
  });
}

// Le grand carré, penché : le cadre moins ses quatre coins.
export function creerGrandCarre(cadre, coin) {
  return creerValeurCalculee({
    symbole: "N_c",
    nom: "carreaux du grand carré, sur le côté le plus long",
    nombre: compterParLesCoins(COTE_A, COTE_B).carre,
    unite: "carreaux",
    decimales: 0,
    detail: "Ses carreaux sont coupés par ses bords : on ne peut pas les compter un par un. On retire du cadre ses quatre coins.",
    operation: "N_c = N_{cadre} - 4 \\times N_{coin}",
    parents: [cadre, coin]
  });
}

// La somme des deux petits carrés, pour la jauge.
export function creerSomme(carreA, carreB) {
  return creerValeurCalculee({
    symbole: "N_a + N_b",
    nom: "carreaux des deux petits carrés réunis",
    nombre: carreA.nombre + carreB.nombre,
    unite: "carreaux",
    decimales: 0,
    detail: "Les carreaux des deux petits carrés, mis ensemble.",
    operation: "N_a + N_b",
    parents: [carreA, carreB]
  });
}

// L'angle entre les deux petits côtés, lu sur le rapporteur du dessin.
export function creerAngle(degres) {
  return creerValeurLue({
    symbole: "\\alpha",
    nom: "angle entre les deux petits côtés",
    nombre: degres,
    unite: "°",
    decimales: 0,
    detail: "Lu sur le rapporteur du dessin, au degré près."
  });
}

// Les deux côtés qui ne changent pas pendant qu'on ouvre l'angle.
export function creerCotes() {
  return [
    creerValeurAdmise({ symbole: "a", nom: "premier petit côté", nombre: COTE_A, unite: "carreaux", decimales: 0, detail: "Ce côté garde sa longueur pendant que tu pousses le sommet : c'est la règle de cette scène." }),
    creerValeurAdmise({ symbole: "b", nom: "second petit côté", nombre: COTE_B, unite: "carreaux", decimales: 0, detail: "Ce côté garde sa longueur pendant que tu pousses le sommet : c'est la règle de cette scène." })
  ];
}

// Le grand carré quand l'angle n'est plus droit : calculé par l'application.
// « angle » est la valeur lue ; « cotes » la liste rendue par creerCotes.
export function creerGrandCarreSousAngle(angle, cotes) {
  return creerValeurCalculee({
    symbole: "N_c",
    nom: "carreaux du carré sur le troisième côté",
    nombre: carreSurLeTroisiemeCote(COTE_A, COTE_B, angle.nombre),
    unite: "carreaux",
    decimales: 1,
    detail: "Calculé par l'application, à ta place : le carré ne tombe plus sur des carreaux entiers, on ne peut plus les compter. La formule qu'elle utilise viendra plus tard.",
    operation: null,
    parents: [...cotes, angle]
  });
}
