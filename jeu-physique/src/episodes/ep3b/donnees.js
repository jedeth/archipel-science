/*
  ÉPISODE 3b — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  CADRAGE.md : « C'est le concepteur de l'activité qui choisit. Il déclare les valeurs de
  départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. »

  Ce fichier est cette déclaration pour l'épisode 3b, « Peser un astronaute » (titre
  retenu par Jérôme le 19 novembre 2026). Tout ce qui est un CHOIX de conception est ici,
  et pas dispersé dans le code d'affichage.

  LE SCÉNARIO (CADRAGE.md, épisode 3b)
    - Accroche : Skylab, 1973. En apesanteur, une balance n'indique rien.
    - Scène 1, les unités : décomposer le newton, puis assembler m et k. Une seule
      combinaison donne des secondes, et c'est Giac qui refuse les autres.
    - Scène 2, le nombre caché : diviser les périodes de l'épisode 3a par √(m/k). On trouve
      toujours 6,28 : c'est 2π.
    - Scène 3 : isoler m dans T = 2π √(m/k).
    - Défi : peser un astronaute avec la chaise de Skylab.

  LA DÉCISION OUVERTE N° 2 DE PARCOURS-OSCILLATEUR.md (l'arrondi de g) DISPARAÎT ICI :
  l'épisode repart des deux ressorts de l'épisode 3a, de raideurs connues (4 et 16 N/m).
  Aucune valeur de g n'entre dans le calcul, et le 6,28 tombe juste, aux arrondis du
  chronomètre près. PROPOSITION DE CLAUDE, à valider par Jérôme.

  Les valeurs marquées « PROPOSITION DE CLAUDE » sont à valider par Jérôme à l'essai.
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee, nombreEnLatex } from "../../lib/valeurs.js";
import { lireChronometre } from "../../lib/temps.js";
import {
  RAIDEURS, MASSES, NOMBRE_D_ALLERS_RETOURS, creerMasse, creerDuree, creerPeriode, dureeLue,
  nomDuRessort, estRaide
} from "../ep3a/donnees.js";

// On reprend tels quels le monde et les fabriques de l'épisode 3a : mêmes ressorts, mêmes
// masses, mêmes durées lues. C'est ce qui permet de dire « les mesures de l'épisode 3a ».
export { RAIDEURS, MASSES, NOMBRE_D_ALLERS_RETOURS, nomDuRessort, estRaide };

// ---- La raideur des ressorts -----------------------------------------------------

// La raideur d'un ressort : une valeur ADMISE, donnée par le fabricant.
// Dans l'épisode 1, le joueur a mesuré lui-même la raideur d'un autre ressort : il sait
// d'où vient un tel nombre. Ici, on lui fait confiance.
export function creerRaideur(raideur) {
  return creerValeurAdmise({
    symbole: "k" + (estRaide(raideur) ? "'" : ""),
    nom: "raideur du " + nomDuRessort(raideur),
    nombre: raideur,
    unite: "N/m",
    decimales: 0,
    detail:
      "C'est la valeur donnée par le fabricant du ressort. Nous ne l'avons pas mesurée " +
      "ici ; dans l'épisode 1, tu as vu comment on la mesure : la force divisée par " +
      "l'allongement."
  });
}

// ---- Scène 1 : les unités --------------------------------------------------------
// Phase 1 : le newton. Le joueur s'appuie sur F = m a, que l'épisode 3a a donné comme un
// constat : la force est une masse (en kg) multipliée par une accélération (en m/s²).
export const REPONSES_DU_NEWTON = [
  { id: "kgm", texte: "kg × m" },
  { id: "kgms2", texte: "kg × m / s²" },
  { id: "kgs2", texte: "kg / s²" }
];
export const BONNE_REPONSE_DU_NEWTON = "kgms2";
export const COMMENTAIRES_DU_NEWTON = {
  kgm: "Il manque le temps. Une accélération n'est pas une longueur : c'est une vitesse qui change à chaque seconde, des mètres par seconde, par seconde.",
  kgms2: "Oui : des kilogrammes, multipliés par des mètres par seconde au carré. Un newton, c'est ce qu'il faut pour faire gagner 1 m/s chaque seconde à une masse de 1 kg.",
  kgs2: "Il manque la longueur : une accélération se compte en mètres par seconde, par seconde. Et ces mètres restent dans le newton."
};

// Phase 2 : la raideur. Des newtons par mètre : (kg × m / s²) / m.
export const REPONSES_DE_LA_RAIDEUR = [
  { id: "kgs2", texte: "kg / s²" },
  { id: "kgm2s2", texte: "kg × m² / s²" },
  { id: "kgms2", texte: "kg × m / s²" }
];
export const BONNE_REPONSE_DE_LA_RAIDEUR = "kgs2";
export const COMMENTAIRES_DE_LA_RAIDEUR = {
  kgs2: "Oui : les mètres du newton et les mètres de « par mètre » s'en vont ensemble. Il reste des kilogrammes par seconde au carré : une masse et un temps, plus de longueur.",
  kgm2s2: "On a multiplié par des mètres au lieu de diviser : « par mètre » veut dire « divisé par un mètre ».",
  kgms2: "Ça, c'est le newton seul. La raideur est un newton DIVISÉ par un mètre : le mètre doit s'en aller."
};

// Phase 3 : assembler m et k. Chaque combinaison porte :
//   id, latex   : son nom et son écriture ;
//   giac        : fabrique l'expression Giac à partir de m et k en écriture Giac ;
//   duree       : true pour la seule qui donne des secondes ;
//   commentaire : ce que veut dire l'unité que Giac a trouvée (la conséquence, pas « faux »).
// Vérifié avec le Giac embarqué le 19 novembre 2026 (m = 100 g, k = 4 N/m) :
//   √(m/k) → 0,158 s ; m/k → 0,025 s² ; √(m k) → 0,632 kg/s ; √(k/m) → 6,32 /s ;
//   m k → 0,4 kg²/s² ; k/m → 40 /s². Seul √(m/k) se convertit en secondes.
export const COMBINAISONS = [
  {
    id: "produit", latex: "m\\,k", giac: (m, k) => m + "*" + k, duree: false,
    commentaire: "Des kilogrammes au carré par seconde au carré : rien qui ressemble à une durée. Multiplier la masse par la raideur mélange les deux au lieu de les opposer."
  },
  {
    id: "quotient", latex: "\\dfrac{m}{k}", giac: (m, k) => m + "/" + k, duree: false,
    commentaire: "Des secondes au carré : c'est le carré d'une durée, pas une durée. Souviens-toi de l'épisode 3a : c'est T², et non T, qui suit la masse. Il manque une racine."
  },
  {
    id: "inverse", latex: "\\dfrac{k}{m}", giac: (m, k) => k + "/" + m, duree: false,
    commentaire: "Des « par seconde au carré » : l'inverse du carré d'une durée. La fraction est à l'envers, et il manque une racine."
  },
  {
    id: "racineProduit", latex: "\\sqrt{m\\,k}", giac: (m, k) => "sqrt(" + m + "*" + k + ")", duree: false,
    commentaire: "Des kilogrammes par seconde : une masse est restée. Pour qu'ils s'en aillent, les kilogrammes de k doivent diviser ceux de m, pas les multiplier."
  },
  {
    id: "racineQuotient", latex: "\\sqrt{\\dfrac{m}{k}}", giac: (m, k) => "sqrt(" + m + "/" + k + ")", duree: true,
    commentaire: "Des secondes : une durée ! Les kilogrammes de m et ceux de k s'en vont ensemble, et la racine défait le carré des secondes. C'est la seule combinaison qui le fait."
  },
  {
    id: "racineInverse", latex: "\\sqrt{\\dfrac{k}{m}}", giac: (m, k) => "sqrt(" + k + "/" + m + ")", duree: false,
    commentaire: "Des « par seconde » : l'inverse d'une durée, c'est-à-dire combien de fois quelque chose se produit en une seconde. La fraction est à l'envers."
  }
];

// La masse et le ressort utilisés pour essayer les combinaisons : 100 g, ressort souple.
export const MASSE_DE_L_ESSAI = 100;
export const RAIDEUR_DE_L_ESSAI = 4;

// Rend une unité rendue par la commande mksa de Giac, en LaTeX lisible.
//   "kg*s^-1.0"  →  "\mathrm{kg}\cdot\mathrm{s}^{-1}"      "s^2.0"  →  "\mathrm{s}^{2}"
// mksa ramène tout aux unités de base : kilogramme, mètre, seconde.
// (Formes relevées le 19 novembre 2026 avec giac 1.9.0.)
export function uniteMksaEnLatex(unite) {
  return unite.split("*").map((morceau) => {
    const [nom, puissance] = morceau.split("^");
    if (puissance === undefined) { return "\\mathrm{" + nom + "}"; }
    // Number("-1.0") rend -1 : on écrit l'exposant sans sa partie décimale inutile.
    return "\\mathrm{" + nom + "}^{" + Number(puissance) + "}";
  }).join("\\cdot ");
}

// ---- Scène 2 : le nombre caché ---------------------------------------------------
// Les huit mesures de l'épisode 3a, refaites pour le joueur et annoncées comme telles
// (règle 8 du parcours : « une mesure faite pour le joueur est annoncée comme telle »).
// L'application ne garde rien d'un épisode à l'autre : ce sont donc les mêmes valeurs,
// recalculées ici, et non celles de SA partie.
//   resultatDeGiac : (tests et raccourci) une fonction qui imite Giac pour la division par cinq.
export function mesuresDeLEpisode3a() {
  const mesures = [];
  for (const raideur of RAIDEURS) {
    for (const masseEnGrammes of MASSES) {
      const duree = creerDuree(raideur, masseEnGrammes, dureeLue(raideur, masseEnGrammes));
      const laPeriode = creerPeriode(raideur, masseEnGrammes, duree, {
        nombre: Number((duree.nombre / NOMBRE_D_ALLERS_RETOURS).toFixed(3)), unite: "s"
      });
      mesures.push({
        raideur: raideur, masse: creerMasse(masseEnGrammes), k: creerRaideur(raideur),
        duree: duree, periode: laPeriode
      });
    }
  }
  return mesures;
}

// L'écriture Giac du quotient T / √(m/k) pour une mesure. Le résultat n'a pas d'unité :
// mksa le rend comme un simple nombre (« 6.28660798841 »).
export function quotientEnGiac(mesure) {
  return "mksa(" + mesure.periode.nombre + "_s/sqrt(" + mesure.masse.nombre + "_g/" +
    mesure.raideur + "_(N/m)))";
}

// Le quotient : une valeur CALCULÉE, sans unité.
//   nombre : le résultat rendu par Giac.
export function creerQuotient(mesure, nombre) {
  const symbole = "c_{" + mesure.masse.nombre + "}" + (estRaide(mesure.raideur) ? "'" : "");
  return creerValeurCalculee({
    symbole: symbole,
    nom: "période divisée par √(m/k) (" + mesure.masse.nombre + " g, " + nomDuRessort(mesure.raideur) + ")",
    nombre: nombre,
    unite: "",
    decimales: 2,
    detail:
      "La période lue (divisée par cinq) est divisée par la racine de la masse sur la " +
      "raideur. Les unités s'en vont : ce nombre n'en a pas. Il est calculé par Giac.",
    operation:
      symbole + " = \\dfrac{" + mesure.periode.symbole + "}{\\sqrt{m/k}} = \\dfrac{" +
      nombreEnLatex(mesure.periode) + "}{\\sqrt{" + mesure.masse.nombre + "\\,\\mathrm{g} / " +
      mesure.raideur + "\\,\\mathrm{N/m}}} = " + nombre.toFixed(2).replace(".", "{,}"),
    parents: [mesure.periode, mesure.masse, mesure.k]
  });
}

// Ce que JavaScript trouve, sans Giac (tests et raccourci de développement).
export function quotientSansGiac(mesure) {
  return mesure.periode.nombre / Math.sqrt((mesure.masse.nombre / 1000) / mesure.raideur);
}

// La question de la scène 2 : ce nombre, le connais-tu ? L'échauffement l'a préparée
// (le tour d'une roue de rayon 1 m).
export const REPONSES_DU_NOMBRE = [
  { id: "deuxpi", texte: "Le tour d'un cercle de rayon 1 : 2π" },
  { id: "pi2", texte: "π au carré" },
  { id: "hasard", texte: "Un nombre sans signification" }
];
export const BONNE_REPONSE_DU_NOMBRE = "deuxpi";
export const COMMENTAIRES_DU_NOMBRE = {
  deuxpi: "Oui : 2 × 3,14159… = 6,28318… Les petits écarts viennent du chronomètre, qui arrondit au centième. Le nombre du cercle se cache dans le ressort.",
  pi2: "π au carré vaut 3,14 × 3,14 ≈ 9,87 : c'est bien plus que 6,28. Repense à la dernière question de l'échauffement.",
  hasard: "Un nombre qui revient huit fois, sur deux ressorts et quatre masses, n'est sans doute pas un hasard. Repense à la dernière question de l'échauffement."
};

// ---- Scène 3 : isoler m ----------------------------------------------------------
// Le chemin attendu : diviser par 2π, élever au carré, multiplier par k (voir arbre.js).
// Le joueur peut en essayer d'autres : chaque geste garde l'égalité vraie.

// ---- Le défi : la chaise de Skylab -----------------------------------------------
// LES FAITS (histoire.js, vérifiés le 19 novembre 2026 dans le chapitre de W. Thornton et
// J. Ord, NASA SP-377, 1977) : la chaise est une masse tenue entre des ressorts, qui oscille
// en ligne droite ; l'appareil chronomètre TROIS allers-retours ; la période est réglée vers
// 2 secondes ; l'appareil pèse jusqu'à 100 kg ; la masse était calculée au sol, à Houston.
//
// LES NOMBRES DU JEU sont INVENTÉS, du même ordre de grandeur (PROPOSITION DE CLAUDE) :
// la NASA n'a pas publié la raideur de la chaise, qu'elle étalonnait avec des masses connues.
export const RAIDEUR_DE_LA_CHAISE = 900;       // N/m
export const MASSE_DE_LA_CHAISE = 10;          // kg
export const MASSE_DE_L_ASTRONAUTE = 72;       // kg, au premier jour
export const MASSE_AU_JOUR_28 = 70;            // kg : l'équipage de Skylab 2 a perdu de 1,4 à 2,7 kg en un mois
export const ALLERS_RETOURS_DE_SKYLAB = 3;

// La durée de trois allers-retours de la chaise, en secondes, au centième : ce que le
// chronomètre de l'appareil affiche. Le monde ne triche pas : T = 2π √(m/k).
export function dureeDeLaChaise(masseDeLAstronaute) {
  const masseTotale = masseDeLAstronaute + MASSE_DE_LA_CHAISE;
  const laPeriode = 2 * Math.PI * Math.sqrt(masseTotale / RAIDEUR_DE_LA_CHAISE);
  return lireChronometre(ALLERS_RETOURS_DE_SKYLAB * laPeriode);
}

export function creerRaideurDeLaChaise() {
  return creerValeurAdmise({
    symbole: "k_{c}", nom: "raideur des ressorts de la chaise", nombre: RAIDEUR_DE_LA_CHAISE,
    unite: "N/m", decimales: 0,
    detail:
      "Valeur inventée pour le jeu, du même ordre que celle de Skylab. La NASA ne calculait " +
      "pas avec la raideur : elle étalonnait la chaise en orbite avec des masses connues."
  });
}

export function creerMasseDeLaChaise() {
  return creerValeurAdmise({
    symbole: "m_{c}", nom: "masse de la chaise seule", nombre: MASSE_DE_LA_CHAISE,
    unite: "kg", decimales: 0,
    detail:
      "Valeur inventée pour le jeu. La chaise oscille avec l'astronaute : elle a sa propre " +
      "masse, que l'on connaît d'avance."
  });
}

export function creerDureeDeLaChaise(jour, nombre) {
  return creerValeurLue({
    symbole: "t_{" + jour + "}", nom: "durée de trois allers-retours de la chaise (jour " + jour + ")",
    nombre: nombre, unite: "s", decimales: 2,
    detail:
      "Lue sur le chronomètre de l'appareil : un faisceau de lumière, coupé par une lame " +
      "fixée à la chaise, déclenche et arrête le compte. Comme sur Skylab, il compte trois " +
      "allers-retours."
  });
}

export function creerPeriodeDeLaChaise(jour, duree, nombre) {
  return creerValeurCalculee({
    symbole: "T_{" + jour + "}", nom: "durée d'un aller-retour de la chaise (jour " + jour + ")",
    nombre: nombre, unite: "s", decimales: 3,
    detail: "La durée de trois allers-retours, divisée par trois. Calculé par Giac.",
    operation: "T_{" + jour + "} = \\dfrac{" + duree.symbole + "}{3} = \\dfrac{" + nombreEnLatex(duree) +
      "}{3} = " + nombre.toFixed(3).replace(".", "{,}") + "\\,\\mathrm{s}",
    parents: [duree]
  });
}

export function creerMasseTotale(jour, laPeriode, k, nombre) {
  return creerValeurCalculee({
    symbole: "m_{" + jour + "}", nom: "masse qui oscille : astronaute et chaise (jour " + jour + ")",
    nombre: nombre, unite: "kg", decimales: 1,
    detail: "Ta formule, appliquée par Giac : le carré de la période divisée par 2π, fois la raideur.",
    operation: "m_{" + jour + "} = \\left(\\dfrac{" + laPeriode.symbole + "}{2\\pi}\\right)^{2} k_{c} = \\left(\\dfrac{" +
      nombreEnLatex(laPeriode) + "}{2\\pi}\\right)^{2} \\times " + nombreEnLatex(k) + " = " +
      nombre.toFixed(1).replace(".", "{,}") + "\\,\\mathrm{kg}",
    parents: [laPeriode, k]
  });
}

export function creerMasseDeLAstronaute(jour, totale, chaise, nombre) {
  return creerValeurCalculee({
    symbole: "m_{a," + jour + "}", nom: "masse de l'astronaute (jour " + jour + ")",
    nombre: nombre, unite: "kg", decimales: 1,
    detail: "La masse qui oscille, moins celle de la chaise. Calculé par Giac.",
    operation: "m_{a," + jour + "} = m_{" + jour + "} - m_{c}",
    parents: [totale, chaise]
  });
}

// La masse perdue entre deux pesées : une valeur CALCULÉE (relecture du 19 novembre 2026 :
// toute valeur affichée a une origine).
export function creerPerte(premiere, seconde, nombre) {
  return creerValeurCalculee({
    symbole: "\\Delta m", nom: "masse perdue en vingt-huit jours", nombre: nombre, unite: "kg", decimales: 1,
    detail: "La masse du premier jour moins celle du vingt-huitième. Calculé par Giac.",
    operation: "\\Delta m = " + premiere.symbole + " - " + seconde.symbole + " = " + nombreEnLatex(premiere) +
      " - " + nombreEnLatex(seconde),
    parents: [premiere, seconde]
  });
}

// La période PRÉVUE par la formule pour une mesure, sans chronomètre : une valeur CALCULÉE.
export function creerPeriodePrevue(mesure, nombre) {
  return creerValeurCalculee({
    symbole: "T_{p}", nom: "période prévue par la formule (" + mesure.masse.nombre + " g, " +
      nomDuRessort(mesure.raideur) + ")",
    nombre: nombre, unite: "s", decimales: 3,
    detail: "Calculée par Giac avec la formule T = 2π √(m/k), sans aucun chronomètre.",
    operation: "T_{p} = 2\\pi\\,\\sqrt{\\dfrac{" + nombreEnLatex(mesure.masse) + "}{" + nombreEnLatex(mesure.k) + "}}",
    parents: [mesure.masse, mesure.k]
  });
}

// La question du défi : la masse trouvée est-elle celle de l'astronaute ?
export const REPONSES_DE_LA_CHAISE = [
  { id: "oui", texte: "Oui, c'est sa masse" },
  { id: "retirer", texte: "Non : il faut retirer la chaise" },
  { id: "ajouter", texte: "Non : il faut ajouter la chaise" }
];
export const BONNE_REPONSE_DE_LA_CHAISE = "retirer";
export const COMMENTAIRES_DE_LA_CHAISE = {
  oui: "La chaise bouge avec lui : le ressort met en mouvement l'astronaute ET la chaise. Annoncer ce nombre, ce serait lui ajouter dix kilos.",
  retirer: "Oui. Ce qui oscille, c'est l'astronaute et la chaise ensemble. On retire la masse de la chaise, connue d'avance.",
  ajouter: "La chaise est déjà dans le nombre trouvé : c'est tout ce qui oscille. L'ajouter encore la compterait deux fois."
};

// ---- La porte ------------------------------------------------------------------
// CADRAGE.md : « Pourquoi le nombre du cercle se cache-t-il dans un ressort ? »
export const REPONSES_DE_LA_PORTE = [
  { id: "cercle", texte: "Le va-et-vient ressemble à quelque chose qui tourne" },
  { id: "hasard", texte: "C'est une coïncidence" },
  { id: "spirale", texte: "Parce que le ressort est enroulé en cercle" }
];

// ---- Ce que l'épisode admet ----------------------------------------------------
// Règle du cadrage : « ce qui est admis est dit ».
export const ADMIS_DES_UNITES = [
  "La relation F = m a est reprise de l'épisode 3a, comme un constat : elle n'est pas démontrée.",
  "On suppose que la période ne dépend QUE de la masse et de la raideur. L'épisode 2 a montré qu'elle ne dépend pas de l'écart au lâcher ; l'épisode 3a, qu'elle dépend de la masse et de la raideur. Rien ne prouve qu'il n'y a rien d'autre.",
  "Les unités ne démontrent rien : elles disent quelle combinaison est POSSIBLE. Elles ne disent pas s'il faut multiplier par un nombre sans unité. C'est l'objet de la scène suivante."
];

export const ADMIS_DU_NOMBRE = [
  "Ce sont les mesures de l'épisode 3a, refaites pour toi : même monde, mêmes ressorts, même chronomètre.",
  "La raideur des ressorts est celle donnée par le fabricant : 4 et 16 N/m.",
  "Le chronomètre arrondit au centième de seconde : c'est la seule source des petits écarts autour de 6,28.",
  "Ici, pas de frottement ; le ressort ne pèse rien."
];

export const ADMIS_DE_L_ISOLEMENT = [
  "Diviser les deux membres n'est permis que par un nombre qui n'est pas nul : c'est le cas de 2π et de la raideur.",
  "Élever les deux membres au carré garde l'égalité vraie. Le chemin inverse, prendre la racine, n'est sûr que pour des nombres positifs : une durée l'est."
];

export const ADMIS_DU_DEFI = [
  "Les nombres de la chaise sont inventés pour le jeu, du même ordre que ceux de Skylab ; les faits, eux, sont ceux de la NASA.",
  "Le dessin est simplifié : la vraie chaise ne glissait pas sur un rail, elle était tenue par des pivots flexibles et des ressorts, qui la laissaient aller et venir à peu près en ligne droite.",
  "L'astronaute se tient raide et retient son souffle : sinon ses organes bougent un peu à l'intérieur de lui, et la chaise ne fait plus un mouvement simple. Les astronautes de Skylab le faisaient vraiment.",
  "Ici, pas de frottement, et les ressorts de la chaise ne pèsent rien.",
  "En orbite, rien ne pèse sur la chaise : le poids ne joue aucun rôle. C'est la masse seule qui résiste au ressort."
];

// ---- Le raccourci de développement -------------------------------------------
// Rend le carnet qu'un joueur obtient en jouant sans se tromper. Il sert uniquement à
// ouvrir directement une étape de l'épisode pendant le développement (voir src/App.svelte).
export function carnetSimule() {
  const mesures = mesuresDeLEpisode3a().map((m) => ({
    ...m, quotient: creerQuotient(m, quotientSansGiac(m))
  }));
  return { mesures: mesures, masseDeLAstronaute: null };
}
