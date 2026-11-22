/*
  ÉPISODE V6 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la vague, sixième et dernier épisode : « La lumière fait des franges ». C'est un
  ÉPISODE D'ENQUÊTE : la lumière est-elle faite de grains, ou est-ce une onde ? Scénario de
  base : LIGNE-ONDES.md, section 6 ; les choix de détail sont listés dans LISEZ-MOI.md.

  LE MONTAGE (voir src/lib/interferences.js). De la lumière d'une seule couleur arrive sur
  un écran percé de deux fentes très fines, écartées de 0,2 mm. Deux mètres plus loin, un
  second écran reçoit la lumière. On y voit des franges : des bandes brillantes, séparées
  par des bandes noires. En lumière rouge, il y en a une tous les 6,5 mm.

  CE QUE LE JOUEUR FAIT. Il mesure le pas des franges avec une règle, puis en tire, par deux
  triangles de même forme, la longueur d'onde de la lumière : 650 milliardièmes de mètre.

  NUANCE D'HISTOIRE. En 1803, Young n'utilise pas deux fentes mais une languette de carton
  placée dans un rayon de soleil (voir histoire.js). Les deux fentes, il les propose dans
  ses leçons publiées en 1807 ; c'est la forme sous laquelle on refait l'expérience
  aujourd'hui. Le jeu le dit, et en fait sa carte « vrai ou légende ? ».

  LES MOTS. Les noms (interfrange, diffraction, nanomètre) attendent la trouvaille. Avant,
  on dit « le pas des franges », « la lumière s'étale », « milliardième de mètre ». « Hz »,
  « longueur d'onde », « interférence » et « différence de marche » sont déjà connus.

  LES UNITÉS. Dans les calculs du jeu, TOUT EST EN MILLIMÈTRES : 650 nm = 0,00065 mm ;
  2 m = 2000 mm. Giac, lui, reçoit chaque grandeur avec son unité propre.

  LES ORIGINES DES VALEURS :
    - ADMISES   : l'écart des fentes, la distance de l'écran, la longueur d'onde du vert ;
    - LUES      : les places des franges sur la règle ;
    - COMPTÉS   : les intervalles entre deux franges ;
    - CALCULÉES : le pas des franges, les longueurs d'onde (Giac), le pas prévu (Giac).
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee, creerValeurComptee } from "../../lib/valeurs.js";
import { interfrange } from "../../lib/interferences.js";

// ---- Le montage (en millimètres) -------------------------------------------------------------
export const ECART_DES_FENTES = 0.2;      // la distance entre les deux fentes
export const LARGEUR_D_UNE_FENTE = 0.04;  // la largeur de chaque fente
export const DISTANCE_DE_L_ECRAN = 2000;  // des fentes à l'écran : 2 m

// Les lumières de l'épisode : leur nom, leur longueur d'onde en millimètres et en
// milliardièmes de mètre (nanomètres).
export const LUMIERES = {
  rouge: { id: "rouge", nom: "rouge", lambda: 0.00065, nanometres: 650 },
  vert: { id: "vert", nom: "verte", lambda: 0.00053, nanometres: 530 },
  bleu: { id: "bleu", nom: "bleue", lambda: 0.00045, nanometres: 450 }
};
// La lumière blanche est un mélange : le jeu la fabrique avec ces trois couleurs.
export const COULEURS_DU_BLANC = [LUMIERES.rouge, LUMIERES.vert, LUMIERES.bleu];

// Les réglages du montage pour une lumière, dans le format attendu par interferences.js.
export function montagePour(lumiere) {
  return { lambda: lumiere.lambda, ecart: ECART_DES_FENTES, largeur: LARGEUR_D_UNE_FENTE, distance: DISTANCE_DE_L_ECRAN };
}

// Le pas des franges pour une lumière, en millimètres.
export function pasDesFranges(lumiere) {
  return interfrange(lumiere.lambda, ECART_DES_FENTES, DISTANCE_DE_L_ECRAN);
}

// ---- La règle posée sous l'écran --------------------------------------------------------------
export const LARGEUR_DE_L_ECRAN = 60;     // en millimètres : la partie de l'écran que l'on voit
export const CENTRE_DE_L_ECRAN = 30;      // la graduation de la règle qui est au centre de l'écran
export const FRANGES_DE_CHAQUE_COTE = 4;  // on peut viser quatre franges de chaque côté de la centrale

// La place sur la règle, en millimètres, de la frange brillante numéro « numero »
// (0 : la frange centrale ; négatif : à gauche). Arrondie au dixième de millimètre.
export function placeDeLaFrange(numero, lumiere) {
  return Math.round((CENTRE_DE_L_ECRAN + numero * pasDesFranges(lumiere)) * 10) / 10;
}

// Le numéro de la frange brillante la plus proche d'un endroit de la règle.
export function frangeLaPlusProche(millimetres, lumiere) {
  const numero = Math.round((millimetres - CENTRE_DE_L_ECRAN) / pasDesFranges(lumiere));
  // On ne sort pas des franges bien visibles.
  return Math.min(FRANGES_DE_CHAQUE_COTE, Math.max(-FRANGES_DE_CHAQUE_COTE, numero));
}

// ---- Étape 1 : l'accroche et le pari ----------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "deux", texte: "Deux bandes brillantes, une derrière chaque fente" },
  { id: "franges", texte: "Beaucoup de bandes, brillantes et noires tour à tour" },
  { id: "une", texte: "Une seule bande, deux fois plus brillante" }
];
export const RAPPEL_DU_PARI = {
  deux: "Ton pari : deux bandes, une derrière chaque fente. C'est ce que feraient des grains. L'écran montre autre chose.",
  franges: "Ton pari : des bandes brillantes et noires tour à tour. C'est ce que montre l'écran : ce que ferait une onde.",
  une: "Ton pari : une seule bande, plus brillante. L'écran montre autre chose : des bandes brillantes et noires tour à tour."
};
export const ADMIS_DE_L_ACCROCHE = [
  "Les deux dessins sont des prévisions, calculées par le jeu : ce que ferait une pluie de grains, ce que ferait une onde.",
  "Le dessin n'est pas à l'échelle : les fentes sont écartées de deux dixièmes de millimètre, l'écran est à deux mètres."
];

// ---- Étape 2 : l'échauffement ------------------------------------------------------------------
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    situation: "Dans l'épisode V5, deux haut-parleurs jouaient la même note. À un endroit du rail, la différence des deux trajets valait une longueur d'onde et demie.",
    demande: "À cet endroit, le son était-il fort, ou presque nul ?",
    bonne: "nul",
    reponses: [
      { id: "fort", texte: "Fort", commentaire: "Le son est fort quand la différence vaut un nombre ENTIER de longueurs d'onde. Une et demie, c'est un entier et demi : les deux flèches sont opposées." },
      { id: "nul", texte: "Presque nul", commentaire: "Oui : un entier et demi, les deux flèches sont opposées. Garde cette règle : elle va servir pour la lumière." }
    ]
  },
  {
    situation: "Un bâton planté droit, haut de 1 m, fait une ombre de 2 m. Au même moment, un arbre fait une ombre de 10 m. Le bâton et son ombre, l'arbre et la sienne, dessinent deux triangles de même forme.",
    demande: "Quelle est la hauteur de l'arbre ?",
    bonne: "5",
    reponses: [
      { id: "5", texte: "5 m", commentaire: "Oui : dans les deux triangles, la hauteur vaut la moitié de l'ombre. Deux triangles de même forme ont leurs côtés dans les mêmes rapports. C'est le geste de cet épisode." },
      { id: "20", texte: "20 m", commentaire: "Le bâton est deux fois plus COURT que son ombre. L'arbre aussi : sa hauteur est la moitié de 10 m." },
      { id: "9", texte: "9 m", commentaire: "Ce n'est pas une différence qui se conserve, mais un rapport : la hauteur du bâton est la moitié de son ombre. Celle de l'arbre aussi." }
    ]
  },
  {
    situation: "Un millimètre contient mille micromètres. Un micromètre contient mille milliardièmes de mètre.",
    demande: "Combien de milliardièmes de mètre y a-t-il dans un millimètre ?",
    bonne: "million",
    reponses: [
      { id: "mille", texte: "Mille", commentaire: "Mille, c'est le nombre de micromètres dans un millimètre. Chacun en contient encore mille." },
      { id: "million", texte: "Un million", commentaire: "Oui : mille fois mille. Un milliardième de mètre est donc un millionième de millimètre. Tu vas en mesurer quelques centaines, avec une règle." },
      { id: "milliard", texte: "Un milliard", commentaire: "Un milliard, c'est le nombre de milliardièmes de mètre dans un MÈTRE. Un millimètre est mille fois plus petit." }
    ]
  }
];

// ---- Étape 3 : l'expérience de Young -----------------------------------------------------------
export const ADMIS_DE_YOUNG = [
  "Le jeu refait l'expérience avec deux fentes et une lumière d'une seule couleur, comme on la fait aujourd'hui. En 1803, Young a utilisé un rayon de soleil et une languette de carton.",
  "Les franges brillantes sont quatre fois plus lumineuses que la bande d'une fente seule : l'éclat suit le carré de la longueur de la somme des flèches. On l'admet.",
  "L'écran montre la partie centrale de la lumière : 6 cm de large."
];

// ---- Étape 4 : la mesure -----------------------------------------------------------------------
export const ADMIS_DE_LA_MESURE = [
  "Les places des franges sont relevées pour toi, au dixième de millimètre, au milieu de chaque bande brillante.",
  "Plus les deux franges visées sont éloignées, moins une erreur de lecture pèse sur le pas : c'est pourquoi on compte plusieurs intervalles."
];

// ---- Étape 5 : les triangles et la formule -----------------------------------------------------
export const QUESTION_DES_TRIANGLES = {
  demande: "Les deux triangles ont la même forme. Dans le petit, le côté δ est au côté a ce que, dans le grand, le côté i est au côté…",
  bonne: "D",
  reponses: [
    { id: "a", texte: "a", commentaire: "Le côté a appartient au petit triangle. Dans le grand, le côté i fait face au même angle que δ ; cherche celui qui tient la place de a." },
    { id: "D", texte: "D", commentaire: "Oui : δ ÷ a = i ÷ D. Or, sur la première frange brillante à côté du centre, la différence de marche δ vaut exactement une longueur d'onde." },
    { id: "lambda", texte: "λ", commentaire: "La longueur d'onde n'est pas un côté du grand triangle : ses côtés sont i et D." }
  ]
};
// Ce que Giac reçoit pour la longueur d'onde : a × i ÷ D, chaque grandeur avec son unité.
export function expressionDeLambda(pasEnMillimetres) {
  return "(" + ECART_DES_FENTES + "_mm)*(" + pasEnMillimetres + "_mm)/(2_m)";
}
export const ADMIS_DES_TRIANGLES = [
  "Les deux triangles n'ont pas tout à fait la même forme, mais presque : l'écran est dix mille fois plus loin que les fentes ne sont écartées. L'erreur est bien plus petite que celle de la règle.",
  "Le dessin n'est pas à l'échelle : à l'échelle, les deux fentes seraient confondues."
];

// ---- Étape 6 : le défi -------------------------------------------------------------------------
// Ce que Giac reçoit pour prévoir le pas des franges en lumière verte : λ × D ÷ a.
export const EXPRESSION_DU_PAS_VERT = "(530_nm)*(2_m)/(0.2_mm)";
export const QUESTION_DU_BLANC = {
  demande: "En lumière blanche, les franges sont bordées de couleurs, mais celle du centre reste blanche. Pourquoi ?",
  bonne: "egaux",
  reponses: [
    { id: "egaux", texte: "Au centre, les deux trajets sont égaux pour toutes les couleurs", commentaire: "Oui : différence de marche nulle, toutes les couleurs y sont brillantes ensemble, et leur mélange est blanc. Plus loin, chaque couleur a son propre pas : les franges se décalent, et les couleurs se séparent. C'est ce que Young a vu, avec son rayon de soleil." },
    { id: "fort", texte: "Au centre, la lumière est trop forte pour qu'on voie les couleurs", commentaire: "Baisse la lumière, le centre reste blanc. Cherche du côté des deux trajets : que vaut leur différence, juste au centre ?" },
    { id: "rouge", texte: "Le rouge y efface les autres couleurs", commentaire: "Au centre, aucune couleur n'en efface une autre : elles y sont toutes brillantes. Cherche pourquoi : que vaut la différence des deux trajets, juste au centre ?" }
  ]
};
export const TEXTE_CHEZ_SOI = "Chez toi, la nuit : regarde de loin une petite lumière (un lampadaire, une lampe de poche posée au bout du couloir) à travers le tissu tendu d'un parapluie, ou un rideau très fin. Elle s'entoure de taches colorées, rangées en croix : chaque fil du tissu fait comme le bord d'une fente. Ne regarde jamais le Soleil.";

// ---- Étape 7 : Fresnel et Poisson --------------------------------------------------------------
export const REPONSES_SUR_POISSON = [
  { id: "absurde", texte: "C'est absurde : la théorie de Fresnel est fausse" },
  { id: "regarder", texte: "C'est étrange : il faut faire l'expérience" }
];
export const RAPPEL_SUR_POISSON = {
  absurde: "Tu pensais comme Poisson : un point brillant au milieu d'une ombre, c'est absurde. L'expérience dit le contraire.",
  regarder: "Tu pensais comme Arago : il faut regarder. L'expérience lui a donné raison."
};
export const ADMIS_DE_FRESNEL = [
  "Le dessin de l'ombre est un schéma : le point brillant est en vrai très petit, et il faut un disque bien rond pour le voir.",
  "On admet le calcul de Fresnel : il demande des mathématiques que le jeu n'a pas."
];

// ---- Étape 10 : la porte -----------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "ether", texte: "Un milieu invisible, qui remplit tout l'espace" },
  { id: "rien", texte: "Rien : la lumière n'a pas besoin de milieu" },
  { id: "air", texte: "Un air très fin, qu'on ne sait pas pomper" }
];

// ---- Les valeurs, avec leur origine ------------------------------------------------------------

export function creerEcartDesFentes() {
  return creerValeurAdmise({
    symbole: "a", nom: "distance entre les deux fentes", nombre: ECART_DES_FENTES, unite: "mm", decimales: 1,
    detail: "Les deux fentes sont écartées de deux dixièmes de millimètre : une donnée du montage."
  });
}
export function creerDistanceDeLEcran() {
  return creerValeurAdmise({
    symbole: "D", nom: "distance des fentes à l'écran", nombre: DISTANCE_DE_L_ECRAN / 1000, unite: "m",
    detail: "L'écran est à deux mètres des fentes : une donnée du montage."
  });
}

// La place d'une frange brillante, relevée sur la règle.
//   rang : 1 pour la première frange visée, 2 pour la seconde.
export function creerPlace(rang, millimetres) {
  return creerValeurLue({
    symbole: "x_" + rang, nom: "place de la frange numéro " + rang + " sur la règle", nombre: millimetres, unite: "mm", decimales: 1,
    detail: "Relevée pour toi sur la règle, au dixième de millimètre, au milieu de la bande brillante."
  });
}

// Le nombre d'intervalles entre les deux franges visées : on les compte.
export function creerIntervalles(nombre) {
  return creerValeurComptee({
    symbole: "n", nom: "nombre d'intervalles entre les deux franges visées", nombre: nombre, unite: nombre > 1 ? "intervalles" : "intervalle",
    detail: "Comptés sur l'écran, d'une frange brillante à la suivante."
  });
}

// Le pas des franges : la distance entre les deux franges visées, divisée par le nombre d'intervalles.
export function creerPas(premiere, seconde, intervalles) {
  const distance = Math.abs(seconde.nombre - premiere.nombre);
  return creerValeurCalculee({
    symbole: "i", nom: "pas des franges : la distance d'une frange brillante à la suivante", nombre: Math.round(distance / intervalles.nombre * 100) / 100, unite: "mm", decimales: 1,
    operation: "distance entre les deux franges visées ÷ nombre d'intervalles",
    parents: [premiere, seconde, intervalles]
  });
}

// Le pas des franges repris d'une étape précédente (pour le raccourci de développement) :
// on refait la mesure « du livre », de la frange −4 à la frange +4.
export function creerPasDuLivre(lumiere) {
  const premiere = creerPlace(1, placeDeLaFrange(-FRANGES_DE_CHAQUE_COTE, lumiere));
  const seconde = creerPlace(2, placeDeLaFrange(FRANGES_DE_CHAQUE_COTE, lumiere));
  return creerPas(premiere, seconde, creerIntervalles(2 * FRANGES_DE_CHAQUE_COTE));
}

// La longueur d'onde, calculée par Giac, en milliardièmes de mètre.
export function creerLongueurDOnde(nanometres, pas) {
  return creerValeurCalculee({
    symbole: "\\lambda", nom: "longueur d'onde de la lumière", nombre: Math.round(nanometres), unite: "nm",
    operation: "a × i ÷ D, calculé par Giac avec les unités. « nm » se lit : milliardièmes de mètre.",
    parents: [creerEcartDesFentes(), pas, creerDistanceDeLEcran()]
  });
}

// La longueur d'onde de la lumière verte, donnée pour le défi.
export function creerLongueurDOndeDuVert() {
  return creerValeurAdmise({
    symbole: "\\lambda", nom: "longueur d'onde de la lumière verte du défi", nombre: LUMIERES.vert.nanometres, unite: "nm",
    detail: "La lampe verte du défi : 530 milliardièmes de mètre. Une donnée du jeu."
  });
}

// Le pas des franges prévu pour la lumière verte, calculé par Giac.
export function creerPasPrevu(millimetres) {
  return creerValeurCalculee({
    symbole: "i", nom: "pas des franges prévu en lumière verte", nombre: Math.round(millimetres * 100) / 100, unite: "mm", decimales: 1,
    operation: "λ × D ÷ a, calculé par Giac avec les unités",
    parents: [creerLongueurDOndeDuVert(), creerDistanceDeLEcran(), creerEcartDesFentes()]
  });
}
