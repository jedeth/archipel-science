/*
  ÉPISODE 1 — LA DÉCLARATION DU CONCEPTEUR
  ========================================
  CADRAGE.md : « C'est le concepteur de l'activité qui choisit. Il déclare les valeurs de
  départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. »

  Ce fichier est cette déclaration pour les scènes 1 et 2. Tout ce qui est un CHOIX de
  conception est ici, et pas dispersé dans le code d'affichage. Pour la scène 1 :

    VALEURS ADMISES   la valeur gravée sur chaque masse (100 g) ;
    VALEURS LUES      la position du bout du ressort sur la règle, à vide puis chargé ;
    VALEURS CALCULÉES la masse totale suspendue (une addition),
                      l'allongement du ressort (une soustraction de deux lectures).

  Choix de grain (décision de Jérôme, 17 novembre 2026) : l'allongement n'est PAS lu
  directement. Il est obtenu par deux lectures et une soustraction.

  Pour la scène 3 (« la formule ») : g est une valeur ADMISE (10 N/kg par défaut, 9,81 N/kg
  par un réglage) ; la force du ressort et le nombre k sont des valeurs CALCULÉES.

  Pour la scène 2 (« les flèches »), voir plus bas : combien de masses pendent,
  l'échelle des flèches, et la liste de ce que la scène admet sans le démontrer.
  La scène 2 n'affiche AUCUN nombre : les forces n'y sont que des flèches. Leur valeur
  en newtons demande la valeur de g, qui n'arrive qu'à la scène 3.
*/
import {
  creerValeurLue, creerValeurAdmise, creerValeurCalculee, nombreEnLatex
} from "../../lib/valeurs.js";
import { creerRessort, positionDuBout, lireRegle } from "../../lib/ressort.js";

// ---- Les réglages de la scène ----------------------------------------------

// La valeur gravée sur chaque masse, en grammes.
export const MASSE_MARQUEE = 100;

// Combien de masses le joueur suspend en tout.
export const NOMBRE_DE_MASSES = 4;

// Avant quelle masse on demande le pari (CADRAGE.md : « avant la quatrième masse »).
export const MASSE_DU_PARI = 4;

// ---- Les fabriques de valeurs ----------------------------------------------
// Chaque fonction fabrique une valeur de l'épisode, avec son origine et la phrase
// qui sera montrée au joueur dans la fiche d'origine.

// La masse marquée numéro 1, 2, 3 ou 4 : une valeur ADMISE.
export function creerMasseMarquee(numero) {
  return creerValeurAdmise({
    symbole: "M_" + numero,
    nom: "masse marquée n° " + numero,
    nombre: MASSE_MARQUEE,
    unite: "g",
    decimales: 0,
    detail:
      "C'est la valeur gravée sur la masse par son fabricant. Nous l'acceptons " +
      "sans la vérifier : nous n'avons pas posé cette masse sur une balance."
  });
}

// La position du bout du ressort : une valeur LUE sur la règle.
//   numero : 0 pour le ressort à vide, puis 1, 2, 3, 4 selon le nombre de masses.
export function creerLecture(numero, nombre) {
  return creerValeurLue({
    symbole: "\\ell_" + numero,
    nom: numero === 0
      ? "position du bout du ressort, sans masse"
      : "position du bout du ressort, avec " + numero + (numero > 1 ? " masses" : " masse"),
    nombre: nombre,
    unite: "cm",
    decimales: 1,
    detail:
      "Lue sur la règle, en face du repère rouge. La règle est graduée en millimètres : " +
      "on retient la graduation la plus proche du repère."
  });
}

// La masse totale suspendue : une valeur CALCULÉE par addition.
//   precedente : la masse totale d'avant (null pour la première masse) ;
//   ajoutee    : la masse marquée que l'on vient de suspendre ;
//   resultat   : { nombre, unite }, le résultat rendu par Giac (ou la valeur gravée, pour la première).
export function creerMasseTotale(numero, precedente, ajoutee, resultat) {
  const symbole = "m_" + numero;

  // Première masse : la masse totale est simplement celle de la masse suspendue.
  if (precedente === null) {
    return creerValeurCalculee({
      symbole: symbole,
      nom: "masse totale suspendue au ressort",
      nombre: resultat.nombre,
      unite: resultat.unite,
      decimales: 0,
      detail: "Une seule masse pend au ressort : la masse totale est la sienne.",
      operation: symbole + " = " + ajoutee.symbole + " = " + nombreEnLatex(ajoutee),
      parents: [ajoutee]
    });
  }

  const total = { nombre: resultat.nombre, unite: resultat.unite, decimales: 0 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "masse totale suspendue au ressort",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 0,
    detail: "On ajoute la masse que l'on vient de suspendre à celles qui pendaient déjà.",
    operation:
      symbole + " = " + precedente.symbole + " + " + ajoutee.symbole + " = " +
      nombreEnLatex(precedente) + " + " + nombreEnLatex(ajoutee) + " = " + nombreEnLatex(total),
    parents: [precedente, ajoutee]
  });
}

// L'allongement du ressort : une valeur CALCULÉE par soustraction de deux lectures.
export function creerAllongement(numero, lectureChargee, lectureAVide, resultat) {
  const symbole = "x_" + numero;
  const difference = { nombre: resultat.nombre, unite: resultat.unite, decimales: 1 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "allongement du ressort, avec " + numero + (numero > 1 ? " masses" : " masse"),
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 1,
    detail:
      "L'allongement ne se lit pas directement. C'est la distance dont le bout du ressort " +
      "est descendu : la position lue avec les masses, moins la position lue sans masse.",
    operation:
      symbole + " = " + lectureChargee.symbole + " - " + lectureAVide.symbole + " = " +
      nombreEnLatex(lectureChargee) + " - " + nombreEnLatex(lectureAVide) + " = " + nombreEnLatex(difference),
    parents: [lectureChargee, lectureAVide]
  });
}

// ---- Les réglages de la scène 2 « les flèches » ------------------------------
// PROPOSITIONS DE CLAUDE (17 novembre 2026), À VALIDER PAR JÉRÔME.

// Combien de masses pendent au ressort pendant la scène 2.
// Deux, et non quatre : il reste alors autant de place sur la règle pour tirer les masses
// vers le bas (jusqu'à la position mesurée avec quatre masses) que pour les soulever
// (jusqu'à la position à vide).
export const MASSES_SCENE_2 = 2;

// L'échelle des flèches : combien de centimètres de règle pour un newton.
// Avec 3, le poids de deux masses (1,96 N) donne une flèche de 5,9 cm.
export const ECHELLE_FLECHES = 3;

// De combien de centimètres il faut écarter les masses de leur position de repos pour que
// la scène considère que le joueur les a vraiment tirées (ou soulevées).
export const ECART_QUI_COMPTE = 2;

// Ce que la scène 2 admet ou simplifie. Règle du cadrage : « ce qui est admis est dit ».
// Le joueur peut afficher cette liste sous le graphique.
export const ADMIS_SCENE_2 = [
  "Un objet qui reste immobile subit des forces qui se compensent : leur somme est nulle.",
  "Le ressort tire de la même façon chaque fois qu'il a le même allongement, que ce soit une masse ou ton doigt qui l'étire.",
  "Entre deux points mesurés dans la scène 1, le ressort se comporte comme sur ces points.",
  "Les flèches sont dessinées à côté des masses pour rester lisibles. En réalité, les deux forces agissent sur les masses, le long de la même verticale."
];

// ---- Les réglages et les valeurs de la scène 3 « la formule » ----------------

// Les deux valeurs de g proposées au joueur, en newtons par kilogramme.
// Décision de Jérôme (17 novembre 2026) : 10 par défaut, avec un commentaire sur l'arrondi,
// qui sert à apprendre à manier les ordres de grandeur ; un réglage permet de revenir à 9,81.
export const G_ARRONDI = 10;
export const G_PRECIS = 9.81;

// La raideur du second ressort, « plus raide », montré à la fin de la scène 3, en N/m.
// Le double de celle du premier : sa droite est nettement plus redressée.
export const RAIDEUR_DU_SECOND_RESSORT = 40;

// L'intensité de la pesanteur g : une valeur ADMISE.
//   precis : false pour la valeur arrondie (10 N/kg), true pour 9,81 N/kg.
export function creerPesanteur(precis) {
  if (precis) {
    return creerValeurAdmise({
      symbole: "g",
      nom: "intensité de la pesanteur",
      nombre: G_PRECIS,
      unite: "N/kg",
      decimales: 2,
      detail:
        "Valeur tirée d'une table : nous ne l'avons pas mesurée. Elle dit que, sur Terre, " +
        "chaque kilogramme pèse environ 9,81 newtons. Elle change un peu selon l'endroit : " +
        "de 9,78 à l'équateur à 9,83 aux pôles."
    });
  }
  return creerValeurAdmise({
    symbole: "g",
    nom: "intensité de la pesanteur, arrondie",
    nombre: G_ARRONDI,
    unite: "N/kg",
    decimales: 0,
    detail:
      "Valeur admise ET arrondie. Mesurée avec soin, elle vaut environ 9,81 N/kg. On " +
      "l'arrondit à 10 pour calculer de tête : l'erreur est de 2 %, ce qui suffit pour " +
      "un ordre de grandeur. Le réglage de la scène permet de reprendre 9,81."
  });
}

// La force du ressort pour une ligne du carnet : une valeur CALCULÉE.
// Au repos, le ressort tire exactement autant que le poids des masses (scène 2) :
// on calcule donc ce poids, la masse suspendue multipliée par g.
//   resultat : { nombre, unite }, rendu par Giac.
export function creerForce(numero, masseTotale, g, resultat) {
  const symbole = "F_" + numero;
  // La force est affichée avec autant de décimales que g : « 1 N » avec g = 10 N/kg,
  // « 0,98 N » avec g = 9,81 N/kg.
  const force = { nombre: resultat.nombre, unite: resultat.unite, decimales: g.decimales };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "force du ressort, avec " + numero + (numero > 1 ? " masses" : " masse"),
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: g.decimales,
    detail:
      "Au repos, le ressort tire exactement autant que le poids des masses : tu l'as vu " +
      "dans la scène 2. On calcule donc ce poids : la masse suspendue, multipliée par g. " +
      "Giac convertit les grammes en kilogrammes.",
    operation:
      symbole + " = " + masseTotale.symbole + " \\times g = " +
      nombreEnLatex(masseTotale) + " \\times " + nombreEnLatex(g) + " = " + nombreEnLatex(force),
    parents: [masseTotale, g]
  });
}

// Le nombre k du ressort : une valeur CALCULÉE, la force divisée par l'allongement.
// (Son nom, « raideur », n'est donné au joueur qu'à la trouvaille, à la fin de l'épisode.)
export function creerRaideur(numero, force, allongement, resultat) {
  const raideur = { nombre: resultat.nombre, unite: resultat.unite, decimales: 1 };
  return creerValeurCalculee({
    symbole: "k",
    nom: "nombre k du ressort, d'après la ligne " + numero + " du carnet",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 1,
    detail:
      "La force du ressort, divisée par son allongement. Giac convertit les centimètres " +
      "en mètres : k se donne en newtons par mètre.",
    operation:
      "k = \\dfrac{" + force.symbole + "}{" + allongement.symbole + "} = \\dfrac{" +
      nombreEnLatex(force) + "}{" + nombreEnLatex(allongement) + "} = " + nombreEnLatex(raideur),
    parents: [force, allongement]
  });
}

// Le nombre k du ressort, lu cette fois comme la PENTE de la droite du graphique : une
// valeur CALCULÉE à partir de deux points de la droite. C'est cette valeur que l'épisode
// garde pour la suite (décision de Jérôme, 18 novembre 2026).
//   bas, haut : les deux points choisis, chacun { force, allongement } ; « haut » est
//               le plus éloigné de l'origine ;
//   resultat  : { nombre, unite }, rendu par Giac.
export function creerPente(bas, haut, resultat) {
  const pente = { nombre: resultat.nombre, unite: resultat.unite, decimales: 1 };
  return creerValeurCalculee({
    symbole: "k",
    nom: "nombre k du ressort, lu comme la pente de la droite",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 1,
    detail:
      "La pente de la droite du graphique : l'écart de force entre deux de ses points, " +
      "divisé par l'écart d'allongement entre ces mêmes points. Giac convertit les " +
      "centimètres en mètres : k se donne en newtons par mètre.",
    operation:
      "k = \\dfrac{" + haut.force.symbole + " - " + bas.force.symbole + "}{" +
      haut.allongement.symbole + " - " + bas.allongement.symbole + "} = \\dfrac{" +
      nombreEnLatex(haut.force) + " - " + nombreEnLatex(bas.force) + "}{" +
      nombreEnLatex(haut.allongement) + " - " + nombreEnLatex(bas.allongement) + "} = " +
      nombreEnLatex(pente),
    parents: [haut.force, bas.force, haut.allongement, bas.allongement]
  });
}

// ---- Passer d'une scène à l'autre -------------------------------------------

// Rend les points du graphique de la scène 1 à partir des lignes du carnet :
// [{ x: 100, y: 4.9 }, …] (masse en grammes, allongement en centimètres).
export function pointsDuCarnet(mesures) {
  return mesures.map((m) => ({ x: m.masse.nombre, y: m.allongement.nombre }));
}

// Arrondit un nombre à tant de décimales. Sert à effacer les miettes de calcul de
// l'ordinateur : 16.9 - 12 donne 4.899999999999999 et non 4.9.
function arrondir(nombre, decimales) {
  return Number(nombre.toFixed(decimales));
}

// RACCOURCI DE DÉVELOPPEMENT. Rend le carnet qu'un joueur obtient en jouant les scènes 1
// et 3 sans se tromper, avec g = 10 N/kg. Il sert uniquement à ouvrir directement une étape
// de l'épisode pendant le développement (voir src/App.svelte), sans rejouer tout ce qui
// précède. Les calculs sont faits ici par JavaScript ; dans le jeu, c'est Giac qui les fait.
export function carnetSimule() {
  const ressort = creerRessort();
  const lectureAVide = creerLecture(0, lireRegle(positionDuBout(ressort, 0)));

  // La scène 1 : quatre masses, quatre lectures, quatre allongements.
  const mesures = [];
  let masseTotale = null;
  for (let numero = 1; numero <= NOMBRE_DE_MASSES; numero = numero + 1) {
    const ajoutee = creerMasseMarquee(numero);
    masseTotale = creerMasseTotale(numero, masseTotale, ajoutee,
      { nombre: numero * MASSE_MARQUEE, unite: "g" });
    const lecture = creerLecture(numero, lireRegle(positionDuBout(ressort, numero * MASSE_MARQUEE)));
    const allongement = creerAllongement(numero, lecture, lectureAVide,
      { nombre: arrondir(lecture.nombre - lectureAVide.nombre, 1), unite: "cm" });
    mesures.push({ masse: masseTotale, lecture: lecture, allongement: allongement });
  }

  // La scène 3 : g, les quatre forces, et k lu comme la pente de la droite, entre le
  // premier et le dernier point.
  const g = creerPesanteur(false);
  const forces = mesures.map((m, i) => creerForce(i + 1, m.masse, g,
    { nombre: arrondir((m.masse.nombre / 1000) * g.nombre, g.decimales), unite: "N" }));
  const dernier = mesures.length - 1;
  const bas = { force: forces[0], allongement: mesures[0].allongement };
  const haut = { force: forces[dernier], allongement: mesures[dernier].allongement };
  const ecartDeForce = haut.force.nombre - bas.force.nombre;
  const ecartDAllongement = (haut.allongement.nombre - bas.allongement.nombre) / 100;   // en mètres
  const k = creerPente(bas, haut,
    { nombre: arrondir(ecartDeForce / ecartDAllongement, 1), unite: "N/m" });

  return { lectureAVide: lectureAVide, mesures: mesures, g: g, forces: forces, k: k };
}

// ---- Les réglages et les valeurs de la scène 4 « le défi » -------------------
// PROPOSITIONS DE CLAUDE (17 novembre 2026), À VALIDER PAR JÉRÔME.

// La masse de l'objet inconnu, en grammes. Le joueur ne la voit jamais : il la
// retrouve avec le ressort, puis la balance la confirme.
export const MASSE_DE_L_OBJET = 250;

// Les charges de la surcharge, en grammes : au-delà des 400 g de la scène 1.
export const CHARGES_EN_SURCHARGE = [500, 600, 700];

// La position du bout du ressort avec l'objet : une valeur LUE sur la règle.
export function creerLectureObjet(nombre) {
  return creerValeurLue({
    symbole: "\\ell_{\\text{objet}}",
    nom: "position du bout du ressort, avec l'objet",
    nombre: nombre,
    unite: "cm",
    decimales: 1,
    detail:
      "Lue sur la règle, en face du repère rouge. La règle est graduée en millimètres : " +
      "on retient la graduation la plus proche du repère."
  });
}

// L'allongement du ressort avec l'objet : une valeur CALCULÉE, comme dans la scène 1.
export function creerAllongementObjet(lectureObjet, lectureAVide, resultat) {
  const difference = { nombre: resultat.nombre, unite: resultat.unite, decimales: 1 };
  return creerValeurCalculee({
    symbole: "x_{\\text{objet}}",
    nom: "allongement du ressort, avec l'objet",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 1,
    detail:
      "Comme dans la scène 1 : la position lue avec l'objet, moins la position lue sans rien.",
    operation:
      "x_{\\text{objet}} = " + lectureObjet.symbole + " - " + lectureAVide.symbole + " = " +
      nombreEnLatex(lectureObjet) + " - " + nombreEnLatex(lectureAVide) + " = " + nombreEnLatex(difference),
    parents: [lectureObjet, lectureAVide]
  });
}

// La force du ressort avec l'objet : une valeur CALCULÉE par la loi F = k x.
export function creerForceObjet(k, allongementObjet, resultat) {
  const force = { nombre: resultat.nombre, unite: resultat.unite, decimales: 2 };
  return creerValeurCalculee({
    symbole: "F_{\\text{objet}}",
    nom: "force du ressort, avec l'objet",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 2,
    detail:
      "Par la loi du ressort : sa force vaut k fois son allongement. Giac convertit " +
      "les centimètres en mètres.",
    operation:
      "F_{\\text{objet}} = k \\times x_{\\text{objet}} = " +
      nombreEnLatex(k) + " \\times " + nombreEnLatex(allongementObjet) + " = " + nombreEnLatex(force),
    parents: [k, allongementObjet]
  });
}

// La masse de l'objet : une valeur CALCULÉE, la force divisée par g.
export function creerMasseObjet(forceObjet, g, resultat) {
  const masse = { nombre: resultat.nombre, unite: resultat.unite, decimales: 0 };
  return creerValeurCalculee({
    symbole: "m_{\\text{objet}}",
    nom: "masse de l'objet, pesé avec le ressort",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 0,
    detail:
      "L'objet est immobile : la force du ressort est égale à son poids. Le poids vaut la " +
      "masse multipliée par g : la masse est donc le poids divisé par g. Giac convertit " +
      "les kilogrammes en grammes.",
    operation:
      "m_{\\text{objet}} = \\dfrac{F_{\\text{objet}}}{g} = \\dfrac{" +
      nombreEnLatex(forceObjet) + "}{" + nombreEnLatex(g) + "} = " + nombreEnLatex(masse),
    parents: [forceObjet, g]
  });
}

// La masse de l'objet d'après la balance : une valeur LUE, sur un autre instrument.
export function creerMasseBalance() {
  return creerValeurLue({
    symbole: "m_{\\text{balance}}",
    nom: "masse de l'objet, lue sur une balance",
    nombre: MASSE_DE_L_OBJET,
    unite: "g",
    decimales: 0,
    detail:
      "Lue sur l'écran d'une balance de cuisine, qui affiche au gramme près. C'est un " +
      "autre instrument que le ressort : il sert ici à vérifier le résultat."
  });
}
