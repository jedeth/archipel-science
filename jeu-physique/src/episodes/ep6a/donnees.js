/*
  ÉPISODE 6a — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  L'épisode 6a, « L'horloge qui retarde » (titre retenu par Jérôme le 19 novembre 2026).
  Scénario détaillé : EPISODES-6-7.md, partie 6a.

  DÉCISIONS DE JÉRÔME (20 novembre 2026)
    - Les triangles semblables (scène 3) : au niveau « voir », une superposition animée et
      k = m g / L ; la proportion écrite passe au niveau « prouver », facultatif.
    - La scène 2 garde les quatre longueurs (25, 50, 75 cm et 1 m) pour redresser T²(L),
      et allège le reste : deux billes, un seul écart refait, et un bouton « accéléré ».
  Recommandations du scénario reprises (6a.11) : la fiche de g qui se retourne (D1) ; cinq
  allers-retours (D2) ; des écarts jusqu'à 8° (D3) ; l'écart 148 s / 128 s en bonus sur la
  carte (D4) ; « Newton rapporte », sans « vrai ou légende ? » sur l'origine du chiffre (D5).

  LE MONDE : le pendule de src/lib/pendule.js (celui de l'épisode 2), qui calcule la
  période EXACTE à n'importe quel écart. La pesanteur du monde est 9,81 N/kg.
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee, nombreEnLatex } from "../../lib/valeurs.js";
import { creerPendule, tableDuPendule } from "../../lib/pendule.js";
import { lireChronometre } from "../../lib/temps.js";

export const PESANTEUR = 9.81;            // N/kg : celle du monde
export const NOMBRE_D_ALLERS_RETOURS = 5;
export const LONGUEURS = [25, 50, 75, 100];   // cm
export const MASSES = [50, 100];              // g
export const ECART_DE_BASE = 5;               // degrés
export const ECART_REFAIT = 8;                // degrés : « un seul écart refait »
export const ECART_MAX = 8;                   // degrés : à 8°, la lecture ne bouge que d'un centième au plus (rien à 25 cm)
export const ACCELERE = 4;                    // le bouton « accéléré » : quatre fois plus vite

// La durée de cinq allers-retours, lue au chronomètre (au centième), pour une longueur et un
// écart. La masse n'entre pas : le monde l'ignore, c'est ce que la scène 2 va constater.
export function dureeLue(longueurEnCm, ecartEnDegres) {
  const table = tableDuPendule(creerPendule({ longueurEnCm, pesanteur: PESANTEUR }), ecartEnDegres);
  return lireChronometre(NOMBRE_D_ALLERS_RETOURS * table.periode);
}

// La table du mouvement (pour l'animation).
export function tablePour(longueurEnCm, ecartEnDegres) {
  return tableDuPendule(creerPendule({ longueurEnCm, pesanteur: PESANTEUR }), ecartEnDegres);
}

// ---- Les valeurs et leur origine ----------------------------------------------------
export function creerLongueur(cm) {
  return creerValeurLue({
    symbole: "L_{" + cm + "}", nom: "longueur du fil", nombre: cm, unite: "cm", decimales: 0,
    detail: "Lue sur la règle verticale, du point d'attache au centre de la bille. On admet que la bille est assez petite pour que son centre soit le bon repère."
  });
}

export function creerMasse(g) {
  return creerValeurAdmise({
    symbole: "m", nom: "masse de la bille", nombre: g, unite: "g", decimales: 0,
    detail: "La valeur gravée sur la bille par son fabricant."
  });
}

export function creerDuree(cm, nombre) {
  return creerValeurLue({
    symbole: "t_{" + cm + "}", nom: "durée de cinq allers-retours (fil de " + cm + " cm)", nombre: nombre, unite: "s", decimales: 2,
    detail: "Lue au chronomètre de l'application, au centième de seconde, sur cinq allers-retours."
  });
}

export function creerPeriode(cm, duree, nombre) {
  return creerValeurCalculee({
    symbole: "T_{" + cm + "}", nom: "durée d'un aller-retour (fil de " + cm + " cm)", nombre: nombre, unite: "s", decimales: 3,
    detail: "La durée de cinq allers-retours, divisée par cinq. Calculé par Giac.",
    operation: "T_{" + cm + "} = \\dfrac{" + duree.symbole + "}{5} = \\dfrac{" + nombreEnLatex(duree) + "}{5}",
    parents: [duree]
  });
}

export function creerCarre(cm, periode, nombre) {
  return creerValeurCalculee({
    symbole: "T_{" + cm + "}^{2}", nom: "carré de la période (fil de " + cm + " cm)", nombre: nombre, unite: "s^2", decimales: 3,
    detail: "La période multipliée par elle-même.",
    operation: "T_{" + cm + "}^{2} = " + nombreEnLatex(periode) + " \\times " + nombreEnLatex(periode),
    parents: [periode]
  });
}

// La pesanteur de l'épisode 1 : ADMISE, tirée d'une table.
export function creerPesanteurAdmise() {
  return creerValeurAdmise({
    symbole: "g", nom: "intensité de la pesanteur (épisode 1)", nombre: 9.81, unite: "N/kg", decimales: 2,
    detail: "Valeur admise, tirée d'une table : dans l'épisode 1, nous ne l'avons pas mesurée."
  });
}

// La pesanteur de l'épisode 6a : CALCULÉE à partir d'une longueur lue et d'une durée lue.
export function creerPesanteurMesuree(longueur, periode, nombre) {
  return creerValeurCalculee({
    symbole: "g", nom: "intensité de la pesanteur, mesurée avec le pendule", nombre: nombre, unite: "N/kg", decimales: 2,
    detail:
      "Calculée à partir d'une longueur LUE sur la règle et d'une durée LUE au chronomètre, " +
      "par deux lois : T = t / 5, puis g = 4π² L / T². Deux lois traversées depuis les lectures.",
    operation: "g = \\dfrac{4\\pi^{2} L}{T^{2}} = \\dfrac{4\\pi^{2} \\times " + nombreEnLatex(longueur) + "}{(" + nombreEnLatex(periode) + ")^{2}}",
    parents: [longueur, periode]
  });
}

export function creerRaideurEquivalente(nombre) {
  return creerValeurCalculee({
    symbole: "k", nom: "raideur du « ressort déguisé » (100 g, fil de 25 cm)", nombre: nombre, unite: "N/m", decimales: 2,
    detail: "k = m g / L, avec la bille de 100 g, g = 9,81 N/kg (la table) et le fil de 25 cm. Calculé par Giac.",
    operation: "k = \\dfrac{m\\,g}{L} = \\dfrac{100\\,\\mathrm{g} \\times 9{,}81\\,\\mathrm{N/kg}}{25\\,\\mathrm{cm}}",
    parents: [creerMasse(100), creerPesanteurAdmise(), creerLongueur(25)]
  });
}

// ---- Les paris et les questions -----------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "plus", texte: "Plus longtemps" },
  { id: "autant", texte: "Autant" },
  { id: "moins", texte: "Moins longtemps" }
];

export const REPONSES_DE_LA_DROITE = [
  { id: "oui", texte: "Oui, sur une droite qui part de l'origine" },
  { id: "non", texte: "Non" }
];

// Les redressements (comme dans l'épisode 3a) : seul T² aligne les points.
export const REDRESSEMENTS = [
  { id: "racine", bouton: "√T", f: (T) => Math.sqrt(T), titre: "√T", droite: false },
  { id: "inverse", bouton: "1/T", f: (T) => 1 / T, titre: "1/T", droite: false },
  { id: "carre", bouton: "T²", f: (T) => T * T, titre: "T² (s²)", droite: true }
];

export const REPONSES_DU_POIDS = [
  { id: "verticale", texte: "La flèche verticale, vers le bas" },
  { id: "fil", texte: "La flèche le long du fil" }
];

// Le défi.
export const SECONDES_PAR_JOUR = 86400;
export const RETARD = 148;     // s par jour : rapporté par Newton (Principia, livre III, prop. XX)

export const DIVISIONS = [
  { id: "bonne", latex: "\\dfrac{148}{86\\,400}", giac: "148/86400", bonne: true },
  { id: "inverse", latex: "\\dfrac{86\\,400}{148}", giac: "86400/148",
    commentaire: "Ce nombre (584) dit combien de fois 148 s tient dans un jour, pas de combien chaque aller-retour s'est allongé." },
  { id: "minutes", latex: "\\dfrac{148}{60}", giac: "148/60",
    commentaire: "Ce sont des minutes de retard (2,47), pas une part de la journée. Il faut comparer le retard à la durée d'un jour entier." }
];

export const REPONSES_DE_LA_CAUSE = [
  { id: "longueur", texte: "La longueur du fil" },
  { id: "masse", texte: "La masse de la bille" },
  { id: "g", texte: "La pesanteur g" }
];
export const COMMENTAIRES_DE_LA_CAUSE = {
  longueur: "Newton y a pensé aussi : la chaleur de Cayenne allonge un peu une tige de métal. L'effet existe, mais il ne fait que quelques secondes par jour, loin des 148. Il faut chercher ailleurs.",
  masse: "La scène 2 l'a montré : la masse de la bille ne change rien à la période.",
  g: "C'est ce que pensèrent Huygens et Newton : à Cayenne, près de l'équateur, la pesanteur est un peu plus faible."
};

export const REPONSES_DU_DOUBLE = [
  { id: "017", texte: "De 0,17 %" },
  { id: "034", texte: "De 0,34 %" },
  { id: "0085", texte: "De 0,085 %" }
];
export const BONNE_REPONSE_DU_DOUBLE = "034";
export const COMMENTAIRES_DU_DOUBLE = {
  "017": "Si g avait baissé de 0,17 %, la période n'aurait augmenté que de la moitié : g est sous une racine. Regarde le calcul ci-dessous.",
  "034": "Oui : la racine carrée divise les petits écarts par deux ; dans l'autre sens, on les double. 1,0017² = 1,0034.",
  "0085": "Tu as divisé par deux. Mais c'est g qui est sous la racine : pour remonter de T à g, on élève au carré, et le petit écart double."
};

export const REPONSES_DE_LA_PORTE = [
  { id: "perdu", texte: "Il est perdu" },
  { id: "hauteur", texte: "Il est rangé dans la hauteur" },
  { id: "fil", texte: "Il est rangé dans le fil" }
];

// ---- Ce que l'épisode admet ----------------------------------------------------------
export const ADMIS_DU_MONTAGE = [
  "Ici, le fil ne pèse rien et ne s'allonge pas.",
  "Ici, l'air ne freine pas : le pendule ne ralentit pas.",
  "La bille est toute petite : on mesure la longueur jusqu'à son centre.",
  "Chaque bille fait bien la masse gravée dessus.",
  "Le chronomètre est parfait, au centième de seconde.",
  "Les écarts restent petits : 8° au plus. Au-delà, la période s'allonge un peu (l'épisode 2 l'a montré à 60°)."
];

export const ADMIS_DES_FLECHES = [
  "Pour un petit écart, on confond le chemin de la bille le long de l'arc avec son écart à l'horizontale. L'erreur sur la période reste sous 0,2 % jusqu'à 10°, sous 1 % jusqu'à 22°.",
  "Au moment du lâcher, la bille est immobile : le fil compense exactement la part du poids qui le suit. La part qui ramène est perpendiculaire au fil.",
  "Les deux triangles ont la même forme parce qu'ils ont les mêmes angles : on l'admet ici. Ce sont des triangles semblables, cousins du théorème de Thalès (programme de 3e)."
];

export const ADMIS_DU_DEFI = [
  "Le retard de 148 s par jour est le chiffre publié par Newton : ce n'est pas une lecture faite par nous.",
  "On suppose que la tige du pendule de l'horloge a gardé sa longueur. En réalité, la chaleur de Cayenne l'allonge un peu.",
  "On prend 9,81 N/kg pour Paris."
];
