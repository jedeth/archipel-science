/*
  ÉPISODE M6 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la mesure, sixième et dernier épisode : « La machine à prévoir ». Le scénario est
  dans LIGNE-MESURE.md, section 8. Ce fichier réunit tout ce que le concepteur a choisi :
  les nombres, les questions, les phrases « ce qu'on admet », et l'origine de chaque valeur.
  Changer un réglage de l'épisode, c'est changer une ligne ici.

  LE MONOCORDE (voir src/lib/monocorde.js). Une corde de 65 cm qui sonne à 110 Hz quand elle
  vibre tout entière : c'est la corde de La grave d'une guitare, celle du défi. Un chevalet
  glisse sous la corde ; seule vibre la partie comprise entre le bout fixe et le chevalet.

  LES MOTS. Les noms des notions (fonction, variable, image, antécédent, courbe
  représentative) n'apparaissent qu'à la trouvaille. Avant, on parle d'une « règle de
  calcul » et d'une « machine » : on y entre un nombre, elle en rend un autre. L'écriture
  f(L) est montrée dans la formule, et lue « f de L » ; son nom attend la trouvaille.
  L'accroche cite le mot « fonction » dans la bouche d'Euler, sans l'expliquer : c'est la
  question de l'épisode.

  LES ORIGINES DES VALEURS :
    - LUES      : la longueur qui vibre (sur la règle du monocorde), la fréquence (mesurée
                  pour le joueur par l'application : décision 13 du scénario) ;
    - ADMISES   : la masse par mètre de la corde, les fréquences demandées par le défi ;
    - CALCULÉES : 1 ÷ L, la vitesse sur la corde, les fréquences prévues, la tension, la
                  place du doigt, les parts des formes simples.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import { frequence, vitesseDeLaCorde } from "../../lib/monocorde.js";

// ---- Le monocorde --------------------------------------------------------------------------
// La longueur de la corde entière, en centimètres, et sa fréquence quand elle vibre tout entière.
export const LONGUEUR_A_VIDE = 65;
export const FREQUENCE_A_VIDE = 110;                   // en hertz : le La grave d'une guitare
// La vitesse d'une secousse sur cette corde, en mètres par seconde : 2 × 0,65 × 110 = 143.
export const VITESSE = vitesseDeLaCorde(LONGUEUR_A_VIDE / 100, FREQUENCE_A_VIDE);
// Le chevalet ne s'approche pas à moins de 13 cm du bout fixe (un cinquième de la corde).
export const LONGUEUR_MIN = 13;
// Le chevalet glisse par demi-centimètres.
export const PAS_DU_CHEVALET = 0.5;
// Les endroits remarquables : la moitié, les deux tiers, les trois quarts de la corde. Le
// chevalet s'y pose de lui-même quand il en est à moins de AIMANT centimètres.
export const REPERES = [
  { id: "moitie", part: 1 / 2, ecrit: "1/2", nom: "la moitié", intervalle: "l'octave" },
  { id: "deux-tiers", part: 2 / 3, ecrit: "2/3", nom: "les deux tiers", intervalle: "la quinte" },
  { id: "trois-quarts", part: 3 / 4, ecrit: "3/4", nom: "les trois quarts", intervalle: "la quarte" }
];
export const AIMANT = 0.8;

// La fréquence que l'application mesure pour une longueur donnée (en centimètres) : celle de
// la loi des cordes, arrondie au dixième de hertz comme le ferait un appareil.
export function mesurerLaFrequence(longueurEnCm) {
  return Math.round(frequence(longueurEnCm / 100, VITESSE) * 10) / 10;
}

// Place le chevalet : au demi-centimètre, entre les bornes, et sur un repère s'il en est tout près.
export function placerLeChevalet(longueurEnCm) {
  for (const repere of REPERES) {
    const endroit = repere.part * LONGUEUR_A_VIDE;
    if (Math.abs(longueurEnCm - endroit) <= AIMANT) { return endroit; }
  }
  const arrondi = Math.round(longueurEnCm / PAS_DU_CHEVALET) * PAS_DU_CHEVALET;
  return Math.min(LONGUEUR_A_VIDE, Math.max(LONGUEUR_MIN, arrondi));
}

// Le repère sur lequel le chevalet est posé, ou null s'il n'est sur aucun.
export function repereDe(longueurEnCm) {
  // "find" rend le premier élément qui convient ; « ?? null » : rien trouvé, on rend null.
  return REPERES.find((repere) => Math.abs(longueurEnCm - repere.part * LONGUEUR_A_VIDE) < 0.01) ?? null;
}

// ---- Étape 1 : l'accroche ------------------------------------------------------------------
export const REPONSES_DE_L_ACCROCHE = [
  { id: "oui", texte: "Oui, pour n'importe quel dessin" },
  { id: "regulier", texte: "Seulement pour les dessins réguliers" },
  { id: "non", texte: "Non : un dessin n'est pas une formule" }
];

export const ADMIS_DE_L_ACCROCHE = [
  "L'idée d'Euler est dite ici avec nos mots : son livre de 1748 est écrit en latin.",
  "La corde que tu tires sur le dessin est faite de deux traits droits. Une vraie corde s'arrondit un peu sous le doigt."
];

// ---- Étape 2 : le dispositif ---------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Ici, la corde est parfaitement souple, et sa tension ne change pas quand on déplace le chevalet.",
  "La fréquence est mesurée pour toi par l'application, au dixième de hertz : ton oreille entend la note, elle ne compte pas les allers-retours.",
  "Le son que joue le téléphone est un son simple, à la bonne fréquence. Une vraie corde a un son plus riche."
];

// ---- Étape 3 : l'échauffement --------------------------------------------------------------
// Trois questions, au format du composant partagé src/composants/Echauffement.svelte.
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    situation: "Un programme de calcul : « choisis un nombre, multiplie-le par 2, ajoute 1 ». On y entre 3.",
    demande: "Quel nombre en sort ?",
    bonne: "7",
    reponses: [
      { id: "6", texte: "6", commentaire: "6, c'est 3 × 2. Il reste une étape : ajouter 1." },
      { id: "7", texte: "7", commentaire: "Oui : 3 × 2 = 6, puis 6 + 1 = 7. Le programme donne un nombre pour chaque nombre qu'on y entre." },
      { id: "8", texte: "8", commentaire: "8, c'est (3 + 1) × 2 : tu as ajouté 1 avant de multiplier. Suis les étapes dans l'ordre : d'abord multiplier par 2, puis ajouter 1." }
    ]
  },
  {
    situation: "Dans la table des cordes, la corde de 45° vaut 2631,3 et celle de 52,5° vaut 3041,2. Il n'y a pas de ligne entre les deux.",
    demande: "Que vaut la corde de 50° ?",
    bonne: "entre",
    reponses: [
      { id: "basse", texte: "2631,3", commentaire: "C'est la corde de 45°. À 50°, l'angle est plus ouvert : la corde est plus longue." },
      { id: "entre", texte: "Entre les deux : la table ne le dit pas", commentaire: "Oui. On sait seulement qu'elle est entre 2631,3 et 3041,2. Une table ne répond que pour ses lignes ; entre deux lignes, il faut deviner." },
      { id: "haute", texte: "3041,2", commentaire: "C'est la corde de 52,5°. À 50°, l'angle est moins ouvert : la corde est plus courte." }
    ]
  },
  {
    situation: "Une masse au bout d'un ressort fait un aller-retour en 0,5 seconde.",
    demande: "Combien d'allers-retours fait-elle en une seconde ?",
    bonne: "2",
    reponses: [
      { id: "0,5", texte: "0,5", commentaire: "0,5 seconde, c'est la durée d'un aller-retour. En une seconde, il y a le temps d'en faire plus d'un." },
      { id: "2", texte: "2", commentaire: "Oui : 1 ÷ 0,5 = 2. Le nombre d'allers-retours par seconde s'appelle la fréquence ; elle se compte en hertz." },
      { id: "5", texte: "5", commentaire: "5 allers-retours de 0,5 seconde dureraient 2,5 secondes. En une seconde, il n'y en a que 2." }
    ]
  }
];

// ---- Étape 4 : le pari ---------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "double", texte: "Elle monte : la fréquence double" },
  { id: "moitie", texte: "Elle descend : la fréquence est divisée par deux" },
  { id: "pareil", texte: "Elle ne change pas" }
];
export const RAPPEL_DU_PARI = {
  double: "Ton pari : la note monte, et la fréquence double. C'est ce que dit la mesure.",
  moitie: "Ton pari : la note descend. La mesure dit le contraire : une corde plus courte vibre plus vite.",
  pareil: "Ton pari : la note ne change pas. La mesure dit le contraire : la fréquence a doublé."
};

// ---- Étape 5 : les mesures -----------------------------------------------------------------
// Combien de mesures il faut, au moins, avant de tracer le graphique.
export const MESURES_DEMANDEES = 4;

export const QUESTION_DE_LA_DROITE = {
  demande: "Avec 1 ÷ L en bas, les points sont alignés avec zéro. Qu'est-ce que cela dit ?",
  bonne: "inverse",
  reponses: [
    { id: "proportionnelle", texte: "La fréquence est proportionnelle à la longueur", commentaire: "Regarde le premier graphique : quand la longueur grandit, la fréquence diminue. Ce n'est pas une proportion." },
    { id: "inverse", texte: "La fréquence est proportionnelle à 1 ÷ L", commentaire: "Oui. Quand la longueur est divisée par 2, 1 ÷ L double, et la fréquence aussi. La fréquence multipliée par la longueur reste toujours la même." },
    { id: "hasard", texte: "Rien : c'est un hasard", commentaire: "Quatre points ou plus, alignés avec zéro, ce n'est pas un hasard. Essaie avec une autre longueur : le point tombera sur la même droite." }
  ]
};

export const ADMIS_DES_MESURES = [
  "Les fréquences sont mesurées pour toi par l'application, au dixième de hertz.",
  "Octave, quinte, quarte : ce sont les noms que les musiciens donnent aux écarts entre deux notes dont les fréquences sont dans les rapports 2, 3/2 et 4/3.",
  "On admet la loi des cordes : la fréquence multipliée par la longueur ne change pas, tant qu'on ne touche ni à la tension ni à la corde."
];

// ---- Étape 6 : les formes superposées ------------------------------------------------------
// L'endroit où la corde est pincée : au tiers de sa longueur.
export const ENDROIT_PINCE = 1 / 3;
// Les formes simples qu'on peut ajouter : de la numéro 1 à la numéro 8.
export const FORMES_PROPOSEES = [1, 2, 3, 4, 5, 6, 7, 8];
// Combien de formes il faut avoir ajoutées pour passer à la suite.
export const FORMES_DEMANDEES = 5;

export const ADMIS_DES_FORMES = [
  "La part de chaque forme simple est calculée par l'application, avec une formule de mathématiques qui n'est pas expliquée ici.",
  "La corde est dessinée à l'instant où on la lâche. Ensuite, chaque forme simple vibre à sa propre fréquence : la numéro 2 deux fois plus vite que la numéro 1, la numéro 3 trois fois plus vite.",
  "Avec huit formes, le coin du triangle reste un peu arrondi. Il en faudrait de plus en plus pour le rendre pointu."
];

// ---- Étape 7 : la formule ------------------------------------------------------------------
// Les longueurs que le joueur peut entrer dans la machine, en centimètres : aucune n'est un
// repère du monocorde.
export const LONGUEURS_A_PREVOIR = [26, 40, 55];

// La masse d'un mètre de corde, en grammes : un choix du concepteur, pour le calcul de la tension.
export const MASSE_PAR_METRE = 5;

// L'égalité de départ, puis les trois gestes qui isolent T (composant GestesGuides,
// src/episodes/ep5b). Dans les écritures pour Giac, « mu » est la masse par mètre.
export const DEPART_DE_LA_TENSION = "f = \\dfrac{1}{2L}\\sqrt{\\dfrac{T}{\\mu}}";
export const GESTES_POUR_ISOLER_T = [
  {
    latex: "2Lf = \\sqrt{\\dfrac{T}{\\mu}}",
    question: "La racine est divisée par 2L. Quel geste la laisse seule ?",
    gestes: [
      { texte: "Multiplier les deux membres par 2L", bon: true,
        verifications: [["(2*L*f)-(sqrt(T/mu))", "2*L*((f)-(1/(2*L)*sqrt(T/mu)))"]],
        explication: "Permis : L n'est pas nul, la corde a une longueur. 2L quitte le bas à droite et arrive à gauche." },
      { texte: "Diviser les deux membres par 2L", consequence: "La racine serait divisée deux fois par 2L : elle s'enfoncerait au lieu de sortir." },
      { texte: "Mettre les deux membres au carré", consequence: "C'est possible, mais 2L serait au carré lui aussi, et toujours en bas. Dégage d'abord la racine." }
    ]
  },
  {
    latex: "(2Lf)^{2} = \\dfrac{T}{\\mu}",
    question: "T est sous une racine carrée. Quel geste l'en sort ?",
    gestes: [
      { texte: "Prendre la racine carrée des deux membres", consequence: "Il y aurait une racine de racine à droite : T serait encore plus enfoui." },
      { texte: "Mettre les deux membres au carré", bon: true,
        verifications: [["(sqrt(T/mu))^2", "T/mu"]],
        explication: "Le carré défait la racine carrée : les deux membres sont positifs, rien ne se perd." },
      { texte: "Multiplier les deux membres par 2", consequence: "Doubler une racine ne l'enlève pas : la racine de 9 vaut 3, et deux fois 3 ne fait pas 9." }
    ]
  },
  {
    latex: "T = (2Lf)^{2} \\times \\mu",
    question: "T est divisé par μ. Quel geste le laisse seul ?",
    gestes: [
      { texte: "Diviser les deux membres par μ", consequence: "T serait divisé deux fois par μ : il s'enfoncerait au lieu de sortir." },
      { texte: "Retrancher μ aux deux membres", consequence: "μ ne s'ajoute pas à T : il le divise. Le retrancher ne le fait pas partir." },
      { texte: "Multiplier les deux membres par μ", bon: true,
        verifications: [["((2*L*f)^2*mu)-(T)", "mu*(((2*L*f)^2)-(T/mu))"]],
        explication: "Permis : μ n'est pas nul, la corde a une masse. T reste seul." }
    ]
  }
];

export const ADMIS_DE_LA_FORMULE = [
  "T est la tension de la corde, en newtons ; μ est la masse d'un mètre de corde, en kilogrammes par mètre. La formule entière est admise : c'est la loi des cordes.",
  "La machine ne vaut que pour cette corde, tendue de cette façon. Une autre corde, une autre tension : une autre machine.",
  "La masse par mètre (5 g) est un choix du concepteur du jeu, pour faire le calcul."
];

// ---- Étape 8 : le défi ---------------------------------------------------------------------
// Les deux notes demandées, en hertz : l'octave du La, puis sa quinte.
export const NOTES_DU_DEFI = [
  { id: "octave", frequence: 220, nom: "le La une octave plus haut" },
  { id: "quinte", frequence: 165, nom: "le Mi, une quinte au-dessus du La" }
];

// Le geste qui retourne la machine : trouver L quand on connaît f.
export const DEPART_POUR_L = "f = \\dfrac{v}{2L}";
export const GESTES_POUR_ISOLER_L = [
  {
    latex: "f \\times L = \\dfrac{v}{2}",
    question: "L est en bas, à droite. Quel geste l'en sort ?",
    gestes: [
      { texte: "Diviser les deux membres par L", consequence: "L serait encore plus en bas : il y serait deux fois." },
      { texte: "Multiplier les deux membres par L", bon: true,
        verifications: [["(f*L)-(v/2)", "L*((f)-(v/(2*L)))"]],
        explication: "Permis : L n'est pas nul. L quitte le bas à droite et arrive à gauche. La fréquence multipliée par la longueur ne change pas : c'est ce que disait ta droite." },
      { texte: "Retrancher L aux deux membres", consequence: "L ne s'ajoute pas : il divise. Le retrancher ne le fait pas partir." }
    ]
  },
  {
    latex: "L = \\dfrac{v}{2f}",
    question: "L est multiplié par f. Quel geste le laisse seul ?",
    gestes: [
      { texte: "Multiplier les deux membres par f", consequence: "L serait multiplié deux fois par f : il s'éloignerait." },
      { texte: "Retrancher f aux deux membres", consequence: "f ne s'ajoute pas à L : il le multiplie. Le retrancher ne le fait pas partir." },
      { texte: "Diviser les deux membres par f", bon: true,
        verifications: [["(L)-(v/(2*f))", "((f*L)-(v/2))/f"]],
        explication: "Permis : f n'est pas nul, la corde vibre. L reste seul : la machine est retournée." }
    ]
  }
];

export const ADMIS_DU_DEFI = [
  "Sur une guitare, c'est le doigt qui raccourcit la corde, en l'appuyant contre une barrette du manche. Ici, le doigt est un chevalet qui glisse.",
  "La corde à vide mesure 65 cm et sonne à 110 Hz : ce sont les nombres du scénario, proches de ceux d'une vraie guitare.",
  "Une vraie corde est un peu raide : ses notes aiguës sont légèrement trop hautes. Le jeu le néglige."
];

// ---- Étape 11 : la porte -------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "moyenne", texte: "Avec des moyennes, sur des durées de plus en plus courtes" },
  { id: "table", texte: "Avec une table, instant par instant" },
  { id: "impossible", texte: "On ne peut pas : un instant ne dure pas" }
];

// =============================================================================================
// LES VALEURS, ET LEUR ORIGINE
// =============================================================================================

// La longueur de corde qui vibre, lue sur la règle du monocorde.
export function creerLongueur(centimetres) {
  return creerValeurLue({
    symbole: "L",
    nom: "longueur de corde qui vibre",
    nombre: centimetres,
    unite: "cm",
    decimales: 1,
    detail: "Lue sur la règle du monocorde, du bout fixe au chevalet."
  });
}

// La fréquence mesurée pour le joueur.
export function creerFrequence(hertz) {
  return creerValeurLue({
    symbole: "f",
    nom: "fréquence de la note : le nombre d'allers-retours de la corde par seconde",
    nombre: hertz,
    unite: "Hz",
    decimales: 1,
    detail: "Mesurée pour toi par l'application, au dixième de hertz."
  });
}

// 1 ÷ L, avec L en mètres.
export function creerInverse(longueur) {
  return creerValeurCalculee({
    symbole: "\\dfrac{1}{L}",
    nom: "un divisé par la longueur, comptée en mètres",
    nombre: 1 / (longueur.nombre / 100),
    unite: "/m",
    decimales: 2,
    detail: "La longueur est d'abord convertie en mètres, puis on calcule 1 ÷ L.",
    parents: [longueur]
  });
}

// La vitesse d'une secousse sur la corde.
//   nombre : le résultat rendu par Giac, en mètres par seconde.
export function creerVitesse(nombre, longueur, frequenceMesuree) {
  return creerValeurCalculee({
    symbole: "v",
    nom: "vitesse d'une secousse le long de la corde",
    nombre: nombre,
    unite: "m/s",
    decimales: 1,
    detail: "Calculée par Giac, avec ses unités, à partir de la corde entière : des mètres fois des hertz donnent des mètres par seconde.",
    operation: "v = 2 \\times L \\times f",
    parents: [longueur, frequenceMesuree]
  });
}

// La fréquence que la machine prévoit pour une longueur.
//   nombre : le résultat rendu par Giac, en hertz.
export function creerFrequencePrevue(nombre, vitesse, longueur) {
  return creerValeurCalculee({
    symbole: "f(L)",
    nom: "fréquence prévue par la machine",
    nombre: nombre,
    unite: "Hz",
    decimales: 2,
    detail: "Calculée par Giac : la vitesse divisée par deux fois la longueur, comptée en mètres.",
    operation: "f(L) = \\dfrac{v}{2L}",
    parents: [vitesse, longueur]
  });
}

// La masse d'un mètre de corde.
export function creerMasseParMetre() {
  return creerValeurAdmise({
    symbole: "\\mu",
    nom: "masse d'un mètre de corde",
    nombre: MASSE_PAR_METRE,
    unite: "g/m",
    decimales: 0,
    detail: "Choisie par le concepteur du jeu : c'est l'ordre de grandeur d'une corde grave de guitare."
  });
}

// La tension de la corde.
//   nombre : le résultat rendu par Giac, en newtons.
export function creerTension(nombre, longueur, frequenceMesuree, masse) {
  return creerValeurCalculee({
    symbole: "T",
    nom: "tension de la corde",
    nombre: nombre,
    unite: "N",
    decimales: 1,
    detail: "Calculée par Giac, avec ses unités : il convertit les centimètres en mètres et les grammes en kilogrammes.",
    operation: "T = (2Lf)^{2} \\times \\mu",
    parents: [longueur, frequenceMesuree, masse]
  });
}

// Une note demandée par le défi.
export function creerFrequenceVoulue(hertz) {
  return creerValeurAdmise({
    symbole: "f",
    nom: "fréquence de la note demandée",
    nombre: hertz,
    unite: "Hz",
    decimales: 0,
    detail: "Donnée par l'énoncé du défi."
  });
}

// La longueur que la machine retournée donne pour cette note.
//   nombre : le résultat rendu par Giac, en centimètres.
export function creerLongueurCalculee(nombre, vitesse, frequenceVoulue) {
  return creerValeurCalculee({
    symbole: "L",
    nom: "longueur de corde à laisser vibrer",
    nombre: nombre,
    unite: "cm",
    decimales: 1,
    detail: "Calculée par Giac, avec ses unités : la vitesse divisée par deux fois la fréquence.",
    operation: "L = \\dfrac{v}{2f}",
    parents: [vitesse, frequenceVoulue]
  });
}

// L'endroit où la corde est pincée, et la part d'une forme simple dans la corde pincée.
export function creerEndroitPince() {
  return creerValeurAdmise({
    symbole: "p",
    nom: "endroit où la corde est pincée, en part de sa longueur",
    nombre: ENDROIT_PINCE,
    unite: "",
    decimales: 2,
    detail: "Choisi par le concepteur du jeu : la corde est pincée au tiers."
  });
}
export function creerPart(numero, nombre, endroit) {
  return creerValeurCalculee({
    symbole: "a_{" + numero + "}",
    nom: "part de la forme simple numéro " + numero + " dans la corde pincée",
    nombre: nombre,
    unite: "",
    decimales: 3,
    detail: "Calculée par l'application : par combien il faut multiplier cette forme simple avant de l'ajouter aux autres.",
    parents: [endroit]
  });
}
