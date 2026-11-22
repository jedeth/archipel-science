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

/* ==============================================================================================
   DEUXIÈME PARTIE DE L'ÉPISODE (22 novembre 2026)
   ==============================================================================================
   Feu vert de Jérôme le 22 novembre 2026 : « oui, épisodes complets ». Cette partie suit le
   scénario de la phase 5.4 à l'étape 11 (LIGNE-MESURE.md, 3.4). Le niveau « prouver »
   (3.5, la diagonale du carré de côté 1) n'y est pas : le scénario propose d'en faire une
   carte à part (décision 8, à trancher par Jérôme).

   Origines des valeurs nouvelles (LIGNE-MESURE.md, 3.8) :
     - les nombres de la tablette (119, 169, 541…) : ADMISES, données de la tablette ;
     - la longueur que le scribe n'a pas écrite (120…) : CALCULÉE, par Giac ;
     - la largeur et la hauteur d'un écran : LUES à la règle par le joueur ;
     - la diagonale de l'écran : CALCULÉE, par Giac.
*/

// ---- Phase 5.4 : les baguettes -------------------------------------------------------------
// Deux jeux de trois baguettes. Dans chacun : la baguette articulée à gauche, celle
// articulée à droite, puis la base, couchée. Les longueurs sont dans la même unité.
export const JEUX_DE_BAGUETTES = [
  { id: "premier", gauche: 5, droite: 12, base: 13 },
  { id: "second", gauche: 4, droite: 5, base: 6 }
];

export const ADMIS_DES_BAGUETTES = [
  "Avec trois longueurs données, on ne peut construire qu'un seul triangle, au retournement près.",
  "L'équerre est posée par l'application : c'est elle qui compare l'angle à un angle droit.",
  "Deux jeux de baguettes ne prouvent pas que ce sera vrai pour tous : ici, on l'admet."
];

// ---- Étape 6 : le découpage ----------------------------------------------------------------
// Les quatre triangles des coins du cadre sont rangés dans cet ordre (coinsDuCadre) : en
// haut à gauche, en haut à droite, en bas à droite, en bas à gauche. Deux d'entre eux
// glissent ; les deux autres ne bougent pas (null). Un glissement se compte en carreaux :
// dx vers la droite, dy vers le bas (un nombre négatif va vers la gauche, ou vers le haut).
//   Le triangle d'en haut à droite descend contre celui d'en bas à gauche ;
//   celui d'en bas à droite monte contre celui d'en haut à gauche.
export const GLISSEMENTS_DU_DECOUPAGE = [
  null,
  { dx: -COTE_A, dy: COTE_B },
  { dx: -COTE_B, dy: -COTE_A },
  null
];

export const ADMIS_DU_DECOUPAGE = [
  "Le découpage est fait sur le triangle 3, 4, 5. Qu'il marche pour tous les triangles à angle droit sera prouvé dans l'épisode M3.",
  "Les pièces glissent sans tourner ni se retourner : leur aire ne change pas."
];

// ---- Étape 7, phase 7.1 : la formule en mots -----------------------------------------------
// La phrase, découpée en morceaux, dans le bon ordre. Le mot « rectangle » (pour un
// triangle) et le nom du plus long côté attendent la trouvaille.
export const MOTS_DE_LA_PHRASE = [
  "Dans un triangle à angle droit,",
  "le carré du plus long côté",
  "est égal à",
  "la somme des carrés",
  "des deux autres côtés."
];
// L'ordre dans lequel les morceaux sont proposés au joueur : les numéros ci-dessus, mélangés.
export const ORDRE_PROPOSE = [3, 0, 4, 2, 1];

// ---- Étape 7, phase 7.2 : la formule en tuiles ---------------------------------------------
// Chaque tuile a trois écritures : celle de l'écran (LaTeX), celle que comprend Giac, et,
// pour les carrés, leur valeur sur le triangle 3, 4, 5 (pour montrer la conséquence d'un
// mauvais assemblage).
export const TUILES_DE_LA_FORMULE = [
  { id: "a2", latex: "a^{2}", giac: "a^2", valeur: COTE_A * COTE_A },
  { id: "b2", latex: "b^{2}", giac: "b^2", valeur: COTE_B * COTE_B },
  { id: "c2", latex: "c^{2}", giac: "c^2", valeur: 25 },
  { id: "plus", latex: "+", giac: "+" },
  { id: "moins", latex: "-", giac: "-" },
  { id: "egal", latex: "=", giac: "=" }
];
// Ce que la formule doit dire, en écriture Giac : la différence de ses deux membres.
export const FORMULE_ATTENDUE = "a^2+b^2-(c^2)";

// ---- Étape 7, phase 7.3 : isoler c, puis isoler b ------------------------------------------
// Ces listes sont lues par le composant GestesGuides (épisode 5b) : à chaque étape, trois
// gestes ; le bon est vérifié par Giac (les deux écritures de « verifications » doivent
// être égales), les autres sont montrés par leur conséquence.
export const DEPART_DE_LA_FORMULE = "a^{2} + b^{2} = c^{2}";

export const GESTES_POUR_ISOLER_C = [
  {
    latex: "c = \\sqrt{a^{2} + b^{2}}",
    question: "c est au carré. Quel geste le laisse seul ?",
    gestes: [
      { texte: "Diviser les deux membres par 2", consequence: "On aurait c² ÷ 2 : c resterait au carré. Le petit 2 du carré n'est pas une multiplication par 2." },
      { texte: "Prendre la racine carrée des deux membres", bon: true,
        verifications: [["(sqrt(a^2+b^2))^2", "a^2+b^2"]],
        explication: "La racine carrée défait le carré : le nombre dont le carré vaut a² + b², c'est c." },
      { texte: "Retrancher b² des deux membres", consequence: "On aurait a² = c² − b² : c ne serait pas seul." }
    ]
  }
];

// La question posée après ce geste : le signe de c.
export const REPONSES_DU_SIGNE = [
  { id: "non", texte: "Non" },
  { id: "oui", texte: "Oui" }
];

export const GESTES_POUR_ISOLER_B = [
  {
    latex: "b^{2} = c^{2} - a^{2}",
    question: "b² est ajouté à a². Quel geste laisse b² seul ?",
    gestes: [
      { texte: "Retrancher a des deux membres", consequence: "On aurait a² − a + b² : a² ne s'en va pas. C'est a² qu'il faut retrancher, pas a." },
      { texte: "Prendre la racine carrée des deux membres", consequence: "La racine d'une somme n'est pas la somme des racines : sur le triangle 3, 4, 5, la racine de 9 + 16 vaut 5, et non 3 + 4. b resterait pris sous la racine." },
      { texte: "Retrancher a² des deux membres", bon: true,
        verifications: [["(b^2)-(c^2-a^2)", "(a^2+b^2)-(c^2)"]],
        explication: "a² quitte le membre de gauche et vient en moins à droite." }
    ]
  },
  {
    latex: "b = \\sqrt{c^{2} - a^{2}}",
    question: "b est au carré. Quel geste le laisse seul ?",
    gestes: [
      { texte: "Enlever tous les carrés : b = c − a", consequence: "Essaie sur le triangle 3, 4, 5 : 5 − 3 = 2, et non 4. Avec un côté de 2, le triangle ne se ferme pas." },
      { texte: "Prendre la racine carrée des deux membres", bon: true,
        verifications: [["(sqrt(c^2-a^2))^2", "c^2-a^2"]],
        explication: "Comme pour c : la racine carrée défait le carré, et b est une longueur, donc positive." },
      { texte: "Diviser les deux membres par 2", consequence: "On aurait b² ÷ 2 : b resterait au carré." }
    ]
  }
];

export const ADMIS_DE_LA_FORMULE = [
  "Une longueur est positive : c'est pour cela qu'il n'y a qu'une racine.",
  "La formule est vue sur des exemples et par le découpage. Elle sera prouvée dans l'épisode M3."
];

// ---- Étape 7, phase 7.4 : les phrases « si…, alors… » --------------------------------------
// Quatre morceaux de phrase. « sorte » dit de quoi parle le morceau : de l'angle, ou des carrés.
export const MORCEAUX_DE_LOGIQUE = [
  { id: "droit", texte: "l'angle est droit", sorte: "angle" },
  { id: "pasDroit", texte: "l'angle n'est pas droit", sorte: "angle" },
  { id: "egal", texte: "a² + b² = c²", sorte: "carres" },
  { id: "pasEgal", texte: "a² + b² ≠ c²", sorte: "carres" }
];

// Ce que vaut le grand carré quand l'angle est ouvert à 100° : pour montrer une phrase fausse.
const GRAND_CARRE_A_100 = carreSurLeTroisiemeCote(COTE_A, COTE_B, 100).toFixed(1).replace(".", ",");

// Le verdict de chaque phrase « si [si], alors [alors] ». La clé réunit les deux morceaux.
//   vraie : true ou false ;  commentaire : ce que le joueur lit.
const VERDICTS = {
  "droit>egal": { vraie: true, commentaire: "Vrai. C'est ce que tu as trouvé avec les trois carrés, et vu avec le découpage." },
  "egal>droit": { vraie: true, commentaire: "Vrai. C'est la phrase précédente, retournée. Les baguettes 5, 12, 13 l'ont montrée ; ici, on l'admet." },
  "pasEgal>pasDroit": { vraie: true, commentaire: "Vrai, par la logique seule : si l'angle était droit, les carrés seraient égaux. Cette phrase servira au défi." },
  "pasDroit>pasEgal": { vraie: true, commentaire: "Vrai, par la logique seule : si les carrés étaient égaux, l'angle serait droit." },
  "droit>pasEgal": { vraie: false, commentaire: "Faux. Sur le triangle 3, 4, 5, l'angle est droit, et pourtant 9 + 16 = 25." },
  "pasDroit>egal": { vraie: false, commentaire: "Faux. Ouvre l'angle à 100° : le grand carré vaut " + GRAND_CARRE_A_100 + " carreaux, et les deux petits 25." },
  "egal>pasDroit": { vraie: false, commentaire: "Faux. Les baguettes 5, 12, 13 : 25 + 144 = 169, et l'équerre se pose dans l'angle." },
  "pasEgal>droit": { vraie: false, commentaire: "Faux. Les baguettes 4, 5, 6 : 16 + 25 = 41, et non 36 ; l'équerre ne se pose pas." }
};

// Juge une phrase « si…, alors… ».
//   si, alors : deux morceaux de MORCEAUX_DE_LOGIQUE.
// Rend { vraie, commentaire }. « vraie » vaut null quand la phrase ne relie rien : ses deux
// morceaux parlent de la même chose.
export function jugerLaPhrase(si, alors) {
  if (si.sorte === alors.sorte) {
    return {
      vraie: null,
      commentaire: si.sorte === "angle"
        ? "Cette phrase ne parle que de l'angle : elle ne dit rien des carrés. Choisis un morceau de chaque sorte."
        : "Cette phrase ne parle que des carrés : elle ne dit rien de l'angle. Choisis un morceau de chaque sorte."
    };
  }
  return VERDICTS[si.id + ">" + alors.id];
}

// Combien de phrases vraies le joueur doit trouver pour finir la scène.
export const PHRASES_A_TROUVER = 3;

// ---- Étape 8 : le défi ---------------------------------------------------------------------
// Les lignes de la tablette qui servent au défi (histoire.js en donne les sources).
//   largeur, diagonale : les deux nombres écrits par le scribe ;  longueur : celui qu'il n'a pas écrit.
export const LIGNE_DU_DEFI = { ligne: 1, largeur: 119, diagonale: 169, longueur: 120 };
export const LIGNES_AU_CHOIX = [
  { ligne: 11, largeur: 45, diagonale: 75, longueur: 60 },
  { ligne: 13, largeur: 161, diagonale: 289, longueur: 240 }
];
// La ligne 9 : le scribe a écrit 541 ; les historiens lisent une erreur de copie, pour 481.
export const LIGNE_FAUTIVE = { ligne: 9, largeurEcrite: 541, largeurCorrigee: 481, diagonale: 769, longueur: 600 };

// Les formules du carnet, parmi lesquelles le joueur choisit pour trouver la longueur.
export const FORMULES_DU_CARNET = [
  { id: "c", latex: "c = \\sqrt{a^{2} + b^{2}}", consequence: "Cette formule donne le plus long côté. Ici il est déjà connu : c'est la diagonale, 169." },
  { id: "faux", latex: "b = c - a", consequence: "169 − 119 = 50. Mais 119 × 119 + 50 × 50 = 16 661, et 169 × 169 = 28 561 : avec une longueur de 50, le rectangle ne se ferme pas." },
  { id: "b", latex: "b = \\sqrt{c^{2} - a^{2}}", bonne: true }
];

// L'écran d'exemple du défi « chez soi » : un écran vendu pour 6,1 pouces (LIGNE-MESURE.md, 8.3).
export const ECRAN_D_EXEMPLE = { largeur: 6.49, hauteur: 14.07 };
// Un pouce vaut 2,54 cm : c'est une définition, pas une mesure.
export const CM_PAR_POUCE = 2.54;

export const ADMIS_DU_DEFI = [
  "Les nombres de la tablette sont ceux que lisent les historiens ; l'erreur de la ligne 9 est leur lecture.",
  "Les coins d'un écran sont arrondis : la diagonale annoncée est celle du rectangle entier, que l'écran n'a pas tout à fait.",
  "Un pouce vaut exactement 2,54 cm : c'est une définition."
];

// Un nombre écrit sur la tablette.
//   colonne : "largeur" ou "diagonale".
export function creerNombreDeLaTablette(nombre, ligne, colonne) {
  return creerValeurAdmise({
    symbole: colonne === "largeur" ? "a" : "c",
    nom: colonne + " écrite sur la tablette, ligne " + ligne,
    nombre: nombre,
    unite: "",
    decimales: 0,
    detail: "Donnée de la tablette : le nombre que les historiens y lisent, traduit de la base soixante."
  });
}

// La longueur que le scribe n'a pas écrite, calculée à partir de la largeur et de la diagonale.
//   nombre : le résultat rendu par Giac.
export function creerLongueurManquante(nombre, largeur, diagonale) {
  // Number.isInteger dit si un nombre est entier : 120 l'est, 546,516 ne l'est pas.
  const entier = Number.isInteger(nombre);
  return creerValeurCalculee({
    symbole: "b",
    nom: "longueur que le scribe n'a pas écrite",
    nombre: nombre,
    unite: "",
    decimales: entier ? 0 : 3,
    detail: "Calculée par Giac avec la formule de ton carnet.",
    operation: "b = \\sqrt{c^{2} - a^{2}}",
    parents: [diagonale, largeur]
  });
}

// La largeur ou la hauteur d'un écran, en centimètres.
//   quoi : "largeur" ou "hauteur" ;  parLeJoueur : true si c'est sa mesure, false pour l'exemple.
export function creerCoteDEcran(nombre, quoi, parLeJoueur) {
  return creerValeurLue({
    symbole: quoi === "largeur" ? "a" : "b",
    nom: quoi + " de l'écran",
    nombre: nombre,
    unite: "cm",
    decimales: 2,
    detail: parLeJoueur
      ? "Mesurée par toi, à la règle, sur l'écran."
      : "Exemple donné par l'application : un écran vendu pour 6,1 pouces."
  });
}

// La diagonale de l'écran, en centimètres, puis en pouces.
export function creerDiagonaleDEcran(nombre, largeur, hauteur) {
  return creerValeurCalculee({
    symbole: "c",
    nom: "diagonale de l'écran",
    nombre: nombre,
    unite: "cm",
    decimales: 2,
    detail: "Calculée par Giac : l'écran est un rectangle, sa diagonale est le plus long côté d'un triangle à angle droit.",
    operation: "c = \\sqrt{a^{2} + b^{2}}",
    parents: [largeur, hauteur]
  });
}

export function creerDiagonaleEnPouces(diagonale) {
  return creerValeurCalculee({
    symbole: "c",
    nom: "diagonale de l'écran, en pouces",
    nombre: diagonale.nombre / CM_PAR_POUCE,
    unite: "pouces",
    decimales: 1,
    detail: "Un pouce vaut 2,54 cm : on divise les centimètres par 2,54.",
    operation: "c \\div 2{,}54",
    parents: [diagonale]
  });
}

// ---- Étape 11 : la porte -------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "corde", texte: "Avec une corde tendue du sommet jusqu'au sol" },
  { id: "ombre", texte: "Avec son ombre" },
  { id: "pierres", texte: "En comptant ses rangées de pierres" }
];
