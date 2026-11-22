/*
  ÉPISODE M2 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la mesure, deuxième épisode : « L'ombre de la pyramide ». Le scénario est dans
  LIGNE-MESURE.md, section 4. Ce fichier réunit tout ce que le concepteur a choisi : les
  nombres, les questions, les phrases « ce qu'on admet », et l'origine de chaque valeur.
  Changer un réglage de l'épisode, c'est changer une ligne ici.

  TRANCHE 1 (22 novembre 2026) : l'accroche, le dispositif, l'échauffement, le pari et la
  manipulation avec ses deux méthodes (étapes 1 à 5 du scénario).

  LE MONDE DE L'ÉPISODE. L'application connaît la vraie hauteur de la pyramide (HAUTEUR) :
  elle s'en sert pour fabriquer les ombres, comme le ferait le Soleil. Le joueur, lui, ne
  la voit jamais écrite avant de l'avoir trouvée.

  LES ORIGINES DES VALEURS (règle 4 du cadrage, LIGNE-MESURE.md 4.2) :
    - le bâton, 2 m : ADMISE (c'est la donnée de départ) ;
    - les ombres et le côté de la base : LUES au décamètre. C'est l'application qui le
      déroule, et c'est annoncé au joueur (règle 8 : une mesure faite pour lui est dite) ;
    - la demi-base, l'ombre entière, la hauteur, le rapport des ombres : CALCULÉES.
*/
import { creerValeurAdmise, creerValeurCalculee, creerValeurLue } from "../../lib/valeurs.js";
import { angleDuSoleil, ombreHorsDeLaBase, auCentimetre } from "../../lib/ombres.js";

// ---- Le monde ------------------------------------------------------------------------------
// Toutes les longueurs sont en mètres.
export const BATON = 2;                  // la longueur du bâton planté tout droit
export const HAUTEUR = 146.6;            // la hauteur d'origine de la pyramide (histoire.js)
export const COTE_DE_LA_BASE = 230.3;    // un côté de sa base carrée (histoire.js)
// La distance entre le milieu de la base et le pied de la pyramide : la moitié du côté.
export const DEMI_BASE = COTE_DE_LA_BASE / 2;

// ---- Le Soleil -----------------------------------------------------------------------------
// Le joueur ne règle pas un angle : il déplace le Soleil, et lit l'ombre du bâton. Le
// Soleil avance par petits sauts ; à chaque saut, l'ombre du bâton change de 10 cm. Ainsi
// toutes les longueurs lues tombent juste au centimètre.
export const PAS_DE_L_OMBRE = 0.1;
export const OMBRE_MIN = 0.8;            // l'ombre du bâton quand le Soleil est au plus haut
export const OMBRE_MAX = 2.8;            // et quand il est au plus bas

// Combien de mesures, à des heures différentes, demande la seconde méthode.
export const NOMBRE_DE_MESURES = 3;

// Ramène une longueur d'ombre du bâton sur un des sauts permis, entre OMBRE_MIN et OMBRE_MAX.
//   2,37 devient 2,4 ;   5 devient 2,8 (le Soleil ne descend pas plus bas).
export function reglerLOmbre(longueur) {
  // On compte en sauts entiers, puis on revient aux mètres : cela évite les poussières
  // de calcul (0,1 × 24 donne 2,4000000000000004 pour un ordinateur).
  const sauts = Math.round(longueur / PAS_DE_L_OMBRE);
  const bornee = Math.min(OMBRE_MAX, Math.max(OMBRE_MIN, sauts * PAS_DE_L_OMBRE));
  return Math.round(bornee * 10) / 10;
}

// Les boutons « Soleil plus haut » et « Soleil plus bas » font un saut double : 20 cm
// d'ombre. Ils s'arrêtent toujours sur un nombre pair de décimètres (2,6 ; 2,4 ; 2,2 ; 2,0…),
// pour que l'ombre de 2 m, celle du bon moment, reste atteignable d'où qu'on parte.
//   sens : +1 pour descendre le Soleil (l'ombre s'allonge), −1 pour le monter.
export function sautDuSoleil(longueur, sens) {
  const decimetres = Math.round(longueur * 10);
  // Math.floor arrondit vers le bas, Math.ceil vers le haut.
  //   En descendant : 25 dm → 26 ; 26 dm → 28.     En montant : 25 dm → 24 ; 24 dm → 22.
  const suivants = sens > 0 ? (Math.floor(decimetres / 2) + 1) * 2 : (Math.ceil(decimetres / 2) - 1) * 2;
  return reglerLOmbre(suivants / 10);
}

// La longueur d'ombre de la pyramide qui dépasse de son pied, quand l'ombre du bâton a
// cette longueur. C'est ici que l'application joue le rôle du Soleil. Rend 0 si l'ombre
// ne sort pas de la base.
export function ombreDeLaPyramide(ombreDuBaton) {
  const angle = angleDuSoleil(BATON, ombreDuBaton);
  return auCentimetre(ombreHorsDeLaBase(HAUTEUR, DEMI_BASE, angle));
}

// ---- L'accroche ----------------------------------------------------------------------------
// Trois traits que le joueur touche sur le dessin de la pyramide : peut-on les mesurer ?
export const TRAITS_DE_L_ACCROCHE = [
  { id: "base", nom: "Le côté de la base", texte: "La base est au sol : on peut tendre une corde le long d'un côté, et la mesurer." },
  { id: "pente", nom: "La face", texte: "On peut grimper sur une face avec une corde. Mais la face est penchée : elle est plus longue que la hauteur." },
  { id: "hauteur", nom: "La hauteur", texte: "La hauteur descend tout droit de la pointe jusqu'au sol, au cœur de la pierre. Aucune corde ne peut la suivre." }
];

export const ADMIS_DE_L_ACCROCHE = [
  "Le dessin est un schéma : la pyramide est vue de côté, comme coupée en deux par le milieu.",
  "On raconte que Thalès a mesuré la pyramide. Les récits qui le disent ont été écrits plusieurs siècles après lui : on ne sait pas s'il l'a fait."
];

// ---- Le dispositif -------------------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Ici, le sol est parfaitement plat.",
  "Ici, les rayons du Soleil sont parallèles entre eux.",
  "Ici, le Soleil est un point : le bord de l'ombre est net.",
  "Ici, le Soleil est juste en face de la pyramide : l'ombre tombe droit devant elle.",
  "Le bâton est dessiné à part, en grand : à l'échelle de la pyramide, il ne serait qu'un point.",
  "Le Soleil avance par petits sauts : à chaque saut, l'ombre du bâton change de 10 cm."
];

// ---- L'échauffement ------------------------------------------------------------------------
// Trois questions à choix. Une mauvaise réponse n'est pas dite fausse : l'application en
// montre la conséquence, par un dessin ou par une phrase.

// Question 1 : la règle « multiplier par 3 ». « litres » est le nombre écrit dans le tableau.
export const QUESTION_DU_ROBINET = {
  situation: "Un robinet coule toujours de la même façon. En 2 minutes, il verse 6 litres ; en 5 minutes, 15 litres.",
  demande: "Combien de litres verse-t-il en 8 minutes ?",
  bonne: "24",
  reponses: [
    { id: "12", texte: "12 litres", litres: 12, commentaire: "12, c'est 8 + 4 : de 2 à 6, on a bien ajouté 4. Mais avec cette règle, 5 minutes donneraient 9 litres, pas 15." },
    { id: "18", texte: "18 litres", litres: 18, commentaire: "18, c'est 8 + 10 : de 5 à 15, on a bien ajouté 10. Mais avec cette règle, 2 minutes donneraient 12 litres, pas 6." },
    { id: "24", texte: "24 litres", litres: 24, commentaire: "Oui : 3 litres chaque minute. Les trois durées sont multipliées par le même nombre, 3." }
  ]
};

// Question 2 : deux ombres au même instant. « ombre » est la longueur dessinée, en mètres.
export const QUESTION_DU_POTEAU = {
  situation: "Un bâton de 1 m, planté tout droit, a une ombre de 1,5 m. À côté de lui, au même instant, un poteau de 2 m.",
  demande: "Quelle est la longueur de l'ombre du poteau ?",
  bonne: "3",
  reponses: [
    { id: "1,5", texte: "1,5 m", ombre: 1.5, commentaire: "La même ombre que le bâton, pour un poteau deux fois plus haut ? Regarde les deux rayons : ils ne sont plus parallèles. Il faudrait deux Soleils." },
    { id: "2,5", texte: "2,5 m", ombre: 2.5, commentaire: "2,5, c'est 1,5 + 1 : un mètre de haut en plus, un mètre d'ombre en plus. Regarde les deux rayons : ils ne sont plus parallèles. Il faudrait deux Soleils." },
    { id: "3", texte: "3 m", ombre: 3, commentaire: "Oui : le poteau est deux fois plus haut, son ombre est deux fois plus longue. Les deux rayons sont parallèles." }
  ]
};

// Question 3 : le triangle de l'épisode M1, agrandi deux fois.
export const QUESTION_DU_TRIANGLE = {
  situation: "Un triangle a un angle droit. Ses deux petits côtés mesurent 6 et 8 carreaux.",
  demande: "Combien de carreaux mesure son troisième côté ?",
  bonne: "10",
  reponses: [
    { id: "10", texte: "10", commentaire: "Oui : 36 + 64 = 100, et 10 × 10 = 100. C'est le triangle 3, 4, 5 de l'épisode précédent, agrandi deux fois : mêmes angles, côtés doublés." },
    { id: "14", texte: "14", commentaire: "14, c'est 6 + 8 : les deux petits côtés mis bout à bout. Le troisième côté va tout droit d'un bout à l'autre : il est plus court que ce détour." },
    { id: "100", texte: "100", commentaire: "100, c'est le nombre de carreaux du carré construit sur ce côté : 36 + 64. Le côté, lui, est plus court." }
  ]
};

// ---- Le pari -------------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "courte", texte: "Plus courte" },
  { id: "egale", texte: "Aussi longue" },
  { id: "longue", texte: "Plus longue" }
];

// La phrase qui rappelle le pari à la fin de la première méthode, sans le juger.
export const RAPPEL_DU_PARI = {
  courte: "Ton pari : à cet instant, l'ombre de la pyramide est plus courte que sa hauteur.",
  egale: "Ton pari : à cet instant, l'ombre de la pyramide est aussi longue que sa hauteur.",
  longue: "Ton pari : à cet instant, l'ombre de la pyramide est plus longue que sa hauteur."
};

// ---- La première méthode : attendre le bon moment ------------------------------------------
// La question posée après la première mesure. Les trois réponses mènent toutes à la suite :
// l'application dessine la pyramide qu'aurait donnée la longueur mesurée.
//   longueur : le texte de la longueur mesurée, par exemple « 31,45 m ».
export function reponsesDeLaHauteur(longueur) {
  return [
    { id: "moins", texte: "Moins de " + longueur, commentaire: "En orange : une pyramide haute de " + longueur + ", sur la même base. La vraie est déjà bien plus haute qu'elle." },
    { id: "egal", texte: longueur, commentaire: "En orange : une pyramide haute de " + longueur + ", sur la même base. La vraie est plus de quatre fois plus haute. Il manque quelque chose à la mesure." },
    { id: "plus", texte: "Plus de " + longueur, commentaire: "Oui. En orange : une pyramide haute de " + longueur + ", sur la même base. La vraie la dépasse de beaucoup : il manque quelque chose à la mesure." }
  ];
}

export const ADMIS_DU_BON_MOMENT = [
  "Ici, la pointe de la pyramide est exactement au-dessus du milieu de sa base.",
  "Les longueurs au sol sont mesurées par l'application, au centimètre : c'est elle qui déroule le décamètre.",
  "La pyramide du jeu a sa hauteur d'origine. Aujourd'hui, elle a perdu presque tout son revêtement lisse : elle mesure 138,5 m."
];

// ---- La seconde méthode : à n'importe quelle heure -----------------------------------------
// D'où l'on compte l'ombre de la pyramide sur le graphique.
export const DEPARTS_DE_L_OMBRE = [
  { id: "pied", texte: "son pied" },
  { id: "milieu", texte: "le milieu de sa base" }
];

// La question qui ferme la scène. Les commentaires lisent deux valeurs sur la droite du
// graphique : l'ombre entière de la pyramide pour 1 m, puis pour 2 m d'ombre du bâton.
//   pourUn, pourDeux : ces deux longueurs, déjà écrites en texte (« 73,30 m », « 146,60 m »).
export function reponsesDuDouble(pourUn, pourDeux) {
  const lecture = "Sur la droite : " + pourUn + " pour 1 m d'ombre du bâton, " + pourDeux + " pour 2 m.";
  return [
    { id: "pareil", texte: "Elle ne change pas", commentaire: lecture + " Elle a changé." },
    { id: "ajoute", texte: "Elle s'allonge de 1 m, comme celle du bâton", commentaire: lecture + " Elle s'est allongée de " + pourUn + ", pas de 1 m." },
    { id: "double", texte: "Elle double aussi", commentaire: "Oui. " + lecture + " Quand une ombre double, l'autre double." }
  ];
}
export const BONNE_REPONSE_DU_DOUBLE = "double";

export const ADMIS_DES_HEURES = [
  "Trois mesures alignées ne prouvent pas que toutes le seront : ici, on l'admet.",
  "Les deux ombres sont mesurées par l'application, au même instant.",
  "La droite du graphique est tracée par l'application : c'est celle qui passe par tes points."
];

// ---- Les valeurs et leur origine -----------------------------------------------------------
// Chaque fonction ci-dessous fabrique UNE valeur, avec son origine et la phrase que le
// joueur lira en la touchant. On passe par des fonctions, et non par des constantes, pour
// que chaque partie jouée reçoive ses propres valeurs.

// Le bâton.
export function creerBaton() {
  return creerValeurAdmise({
    symbole: "b",
    nom: "longueur du bâton",
    nombre: BATON,
    unite: "m",
    decimales: 0,
    detail: "C'est la donnée de départ : le bâton a été coupé à 2 m avant d'être planté."
  });
}

// L'ombre du bâton, pour une position du Soleil.
export function creerOmbreDuBaton(longueur) {
  return creerValeurLue({
    symbole: "s",
    nom: "ombre du bâton",
    nombre: longueur,
    unite: "m",
    decimales: 2,
    detail: "Lue au décamètre, du pied du bâton au bout de son ombre."
  });
}

// L'ombre de la pyramide qui dépasse de son pied, au même instant.
//   ombreDuBaton : la longueur de l'ombre du bâton, en mètres (un nombre, pas une valeur).
export function creerOmbreAuPied(ombreDuBaton) {
  return creerValeurLue({
    symbole: "p",
    nom: "ombre de la pyramide, depuis son pied",
    nombre: ombreDeLaPyramide(ombreDuBaton),
    unite: "m",
    decimales: 2,
    detail: "Mesurée pour toi au décamètre, du pied de la pyramide au bout de son ombre."
  });
}

// Le côté de la base.
export function creerCote() {
  return creerValeurLue({
    symbole: "c",
    nom: "côté de la base de la pyramide",
    nombre: COTE_DE_LA_BASE,
    unite: "m",
    decimales: 2,
    detail: "Mesuré pour toi au décamètre, d'un coin de la base à l'autre."
  });
}

// La demi-base : ce qui sépare le milieu de la base du pied de la pyramide.
export function creerDemiBase(cote) {
  return creerValeurCalculee({
    symbole: "d",
    nom: "moitié du côté de la base",
    nombre: auCentimetre(cote.nombre / 2),
    unite: "m",
    decimales: 2,
    detail: "La pointe est au-dessus du milieu de la base (c'est admis) : du milieu au pied, il y a la moitié du côté.",
    operation: "d = c \\div 2",
    parents: [cote]
  });
}

// L'ombre entière de la pyramide : la part cachée sous la pierre, plus la part qu'on voit.
export function creerOmbreEntiere(auPied, demiBase) {
  return creerValeurCalculee({
    symbole: "S",
    nom: "ombre entière de la pyramide, depuis le milieu de sa base",
    nombre: auCentimetre(auPied.nombre + demiBase.nombre),
    unite: "m",
    decimales: 2,
    detail: "L'ombre part de sous la pointe. On ajoute ce qui est caché sous la pierre à ce qui dépasse.",
    operation: "S = p + d",
    parents: [auPied, demiBase]
  });
}

// La hauteur de la pyramide, par la première méthode : elle vaut l'ombre entière, à
// l'instant où l'ombre du bâton est aussi longue que le bâton.
export function creerHauteur(ombreEntiere, baton, ombreDuBaton) {
  return creerValeurCalculee({
    symbole: "H",
    nom: "hauteur de la pyramide",
    nombre: ombreEntiere.nombre,
    unite: "m",
    decimales: 2,
    detail: "À cet instant, l'ombre du bâton est aussi longue que le bâton. La pyramide est donc aussi haute que son ombre entière.",
    operation: "H = S",
    parents: [ombreEntiere, baton, ombreDuBaton]
  });
}

// Le rapport des deux ombres : combien de fois l'ombre de la pyramide contient celle du bâton.
export function creerRapport(ombreEntiere, ombreDuBaton) {
  return creerValeurCalculee({
    symbole: "S \\div s",
    nom: "ombre entière de la pyramide, divisée par l'ombre du bâton",
    nombre: ombreEntiere.nombre / ombreDuBaton.nombre,
    unite: "",
    decimales: 1,
    detail: "Un nombre sans unité : des mètres divisés par des mètres. Il dit combien de fois l'ombre de la pyramide contient celle du bâton.",
    // Pas d'opération à part : le symbole « S ÷ s » la dit déjà en entier.
    operation: null,
    parents: [ombreEntiere, ombreDuBaton]
  });
}
