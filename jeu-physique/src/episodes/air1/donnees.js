/*
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — LA DÉCLARATION DU CONCEPTEUR
  ======================================================================
  « Le verre retourné », puis, une fois la trouvaille faite, « L'air qui appuie ». Scénario :
  LIGNE-AIR.md (à la racine du dépôt). Niveau : dès l'école primaire.

  LE VERRE est DROIT (un cylindre) et PLEIN À RAS BORD : 7 cm de large, 10 cm de haut. Avec un
  verre évasé ou à moitié plein, l'expérience marche aussi, mais l'explication demande une
  étape de plus (l'air enfermé se détend) : on le dit dans « ce qu'on admet », sans le montrer.

  LA CARTE est une carte postale (10,5 cm sur 14,8 cm) : elle couvre l'ouverture. Une carte à
  jouer (6,3 cm de large) serait trop étroite pour ce verre.

  LES TROIS CALCULS de la pesée sont faits par Giac, avec leurs unités :
    - l'ouverture du verre :  π × (3,5 cm)²                       = 38,5 cm² ;
    - la poussée de l'air :   101 325 Pa × 38,5 cm² ÷ 9,80665 N/kg = 39,8 kg ;
    - l'eau du verre :        38,5 cm² × 10 cm × 1 g/cm³           = 385 g.
  Les mêmes nombres sont refaits en JavaScript dans lib/pression.js, pour les tests.

  « COMME LE POIDS D'UN OBJET DE 39,8 KG » : on compare des forces en kilos, pour un joueur de
  l'école primaire. Les newtons viendront à l'étape 6.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import { PRESSION_NORMALE, PESANTEUR_NORMALE } from "../../lib/pression.js";

export const DIAMETRE_DU_VERRE = 7;    // cm
export const HAUTEUR_DU_VERRE = 10;    // cm

// Ce qu'on demande à Giac. Le rayon est la moitié du diamètre.
const DISQUE = "pi*(" + DIAMETRE_DU_VERRE / 2 + "_cm)^2";
export const EXPRESSION_DE_L_OUVERTURE = DISQUE;
export const EXPRESSION_DE_LA_POUSSEE = PRESSION_NORMALE + "_Pa*" + DISQUE + "/(" + PESANTEUR_NORMALE + "_(N/kg))";
export const EXPRESSION_DE_L_EAU = DISQUE + "*" + HAUTEUR_DU_VERRE + "_cm*1_(g/cm^3)";

/**
 * Fabrique les trois valeurs de la pesée, avec leur origine.
 * Reçoit : les trois nombres rendus par Giac (l'ouverture en cm², la poussée en kg, l'eau en g).
 * Renvoie : { ouverture, poussee, eau, rapport }, des valeurs « calculées » qui connaissent
 *           leurs parents ; « rapport » dit combien de fois la poussée dépasse le poids de l'eau.
 */
export function creerValeursDeLaPesee(nombres) {
  const diametre = creerValeurLue({
    symbole: "d", nom: "largeur de l'ouverture du verre", nombre: DIAMETRE_DU_VERRE, unite: "cm", decimales: 0,
    detail: "Lue à la règle, d'un bord à l'autre du verre."
  });
  const hauteur = creerValeurLue({
    symbole: "h", nom: "hauteur du verre", nombre: HAUTEUR_DU_VERRE, unite: "cm", decimales: 0,
    detail: "Lue à la règle, du fond jusqu'au bord."
  });
  const pression = creerValeurAdmise({
    symbole: "P", nom: "pression de l'air au bord de la mer", nombre: PRESSION_NORMALE, unite: "Pa", decimales: 0,
    detail: "L'atmosphère normale, fixée par convention en 1954 : 101 325 pascals, c'est-à-dire 101 325 newtons par mètre carré. La vraie pression change un peu avec la météo."
  });
  const pesanteur = creerValeurAdmise({
    symbole: "g", nom: "pesanteur", nombre: PESANTEUR_NORMALE, unite: "N/kg", decimales: 5,
    detail: "Elle traduit une force en « poids d'un objet de tant de kilos ». Valeur fixée par convention."
  });
  const eauDUnCube = creerValeurAdmise({
    symbole: "\\rho", nom: "masse d'un centimètre cube d'eau", nombre: 1, unite: "g/cm^3", decimales: 0,
    detail: "Une valeur de table, presque exacte : 0,998 g à 20 °C."
  });
  const ouverture = creerValeurCalculee({
    symbole: "S", nom: "surface de l'ouverture du verre", nombre: nombres.ouverture, unite: "cm^2", decimales: 1,
    detail: "L'ouverture est un disque : le nombre π, multiplié par la moitié de la largeur, encore multiplié par la moitié de la largeur. Calculé par Giac.",
    operation: "S = \\pi \\times \\dfrac{d}{2} \\times \\dfrac{d}{2}", parents: [diametre]
  });
  const poussee = creerValeurCalculee({
    symbole: "m_{air}", nom: "poussée de l'air sous la carte, dite en kilos", nombre: nombres.poussee, unite: "kg", decimales: 1,
    detail: "La pression de l'air, multipliée par la surface de l'ouverture : une force. Divisée par la pesanteur, elle se lit « comme le poids d'un objet de tant de kilos ». Calculé par Giac.",
    operation: "m_{air} = \\dfrac{P \\times S}{g}", parents: [pression, ouverture, pesanteur]
  });
  const eau = creerValeurCalculee({
    symbole: "m_{eau}", nom: "masse de l'eau du verre", nombre: nombres.eau, unite: "g", decimales: 0,
    detail: "La surface de l'ouverture, multipliée par la hauteur du verre : son volume. Chaque centimètre cube d'eau pèse un gramme. Calculé par Giac.",
    operation: "m_{eau} = S \\times h \\times \\rho", parents: [ouverture, hauteur, eauDUnCube]
  });
  const rapport = creerValeurCalculee({
    symbole: "n", nom: "combien de fois la poussée de l'air dépasse le poids de l'eau", nombre: (nombres.poussee * 1000) / nombres.eau, unite: "fois", decimales: 0,
    detail: "La poussée de l'air, en grammes, divisée par la masse de l'eau.",
    operation: "n = \\dfrac{m_{air}}{m_{eau}}", parents: [poussee, eau]
  });
  return { ouverture, poussee, eau, rapport };
}

// ---- Les questions ------------------------------------------------------------------------

// Scène 1 : avant de retourner le verre.
export const REPONSES_DU_PARI = [
  { id: "tombe", texte: "L'eau tombe d'un coup" },
  { id: "coule", texte: "L'eau coule peu à peu par les bords" },
  { id: "reste", texte: "L'eau reste dans le verre" }
];
export const RELECTURE_DU_PARI = {
  tombe: "Tu avais parié que l'eau tomberait d'un coup. Elle pèse pourtant bien sur la carte : quelque chose la retient.",
  coule: "Tu avais parié que l'eau coulerait par les bords. Pas une goutte : quelque chose plaque la carte contre le verre.",
  reste: "C'était ton pari : l'eau reste. Mais elle pèse sur la carte. Qui la retient ?"
};

// Scène 2 : avant de lever le doigt du petit trou.
export const REPONSES_DU_TROU = [
  { id: "rien", texte: "Rien ne change" },
  { id: "filet", texte: "Un filet d'eau jaillit par le petit trou" },
  { id: "tout", texte: "La carte et l'eau tombent" }
];
export const RELECTURE_DU_TROU = {
  rien: "Tu avais parié que rien ne changerait. Pourtant un tout petit trou a suffi : tout est tombé.",
  filet: "Tu avais parié un filet d'eau par le trou. C'est l'inverse : de l'air est entré par le trou, et l'eau est sortie par le bas.",
  tout: "C'était ton pari : tout tombe. Un trou d'épingle a suffi."
};

// Scène 3 : avant de calculer.
export const REPONSES_DE_LA_PESEE = [
  { id: "pomme", texte: "D'une pomme : 150 g" },
  { id: "bouteille", texte: "D'une bouteille d'eau : 1,5 kg" },
  { id: "enfant", texte: "D'un enfant : 40 kg" }
];
export const RELECTURE_DE_LA_PESEE = {
  pomme: "Tu avais parié le poids d'une pomme. C'est bien plus : l'air pousse comme le poids d'un enfant.",
  bouteille: "Tu avais parié le poids d'une bouteille d'eau. C'est bien plus : l'air pousse comme le poids d'un enfant.",
  enfant: "C'était ton pari : le poids d'un enfant. Sur une simple carte !"
};

// La porte : vers l'étape 2, « Le bidon qui se froisse ».
export const REPONSES_DE_LA_PORTE = [
  { id: "froid", texte: "Le froid, qui fait rétrécir le métal" },
  { id: "eau", texte: "L'eau du fond, qui aspire les parois" },
  { id: "air", texte: "L'air du dehors" }
];

// ---- Ce que l'étape admet ----------------------------------------------------------------
export const ADMIS_DU_VERRE = [
  "Le verre est droit et plein à ras bord. Avec un verre à moitié plein, la carte tient aussi, mais il faut une explication de plus : l'air enfermé dans le verre se détend. Ce sera pour l'étape de la seringue.",
  "L'eau mouille la carte et le bord du verre : elle fait joint, et empêche l'air d'entrer. Sans ce joint, l'eau tomberait.",
  "À refaire pour de vrai, au-dessus de l'évier : une carte bien plate et bien rigide, une main dessous pendant qu'on retourne."
];

export const ADMIS_DU_TROU = [
  "L'air appuie aussi sur les côtés du gobelet et sur son fond. Le gobelet est rigide : il ne bouge pas.",
  "Avec le doigt sur le trou, l'eau n'est pas « aspirée » vers le haut : rien ne la tire. Elle est poussée par-dessous."
];

export const ADMIS_DE_LA_PESEE = [
  "On compare des forces en disant « comme le poids d'un objet de tant de kilos ». Les physiciens mesurent les forces en newtons : ce sera pour une autre étape.",
  "La pression de l'air est celle du bord de la mer, un jour de temps moyen : 101 325 pascals. En montagne, l'air appuie moins fort.",
  "Un centimètre cube d'eau pèse un gramme : c'est presque exact."
];
