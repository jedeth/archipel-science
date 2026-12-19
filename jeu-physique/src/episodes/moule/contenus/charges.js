/*
  ÎLE « LES CHARGES » — LES FICHES DES ÉTAPES (19 décembre 2026, PROCHAINE-TRANCHE.md, P5 de la première)
  =======================================================================================================
  La troisième île de L'Étincelle, l'électrostatique. Une étape construite :
    charges1 « Les lignes invisibles » : le champ électrique, autour d'une charge et entre deux plaques.
  Elle se joue dans le monde neuf du champ (src/ateliers/mondes/champ.js) : des charges posées, la poudre qui dessine
  les lignes, une charge d'essai qui sent la force F = qE ; deux plaques et leur champ uniforme.
  charges2 (la loi de Coulomb) et charges3 (une charge dans un champ uniforme, terminale) attendent.

  L'ORIGINE DES VALEURS : le champ d'une charge est calculé par la loi de Coulomb (k = 9 × 10⁹, charges de 1 nC) ; entre
  les plaques, par E = U ÷ d. Les fiches le disent.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDeLaChargeDEssai } from "../../../ateliers/mondes/champ.js";

// La table d'électrostatique : la charge d'essai part à x cm (de 0 à 24) sur la glissière du bas.
function surLaTable(donnee, { x = 0, reglages, objectif, alt }) {
  const depart = departDeLaChargeDEssai(x);
  const figure = { type: "atelier", monde: "champ", vue: [320, 280], champ: donnee, corps: [{ id: "c", forme: "disque", x: depart.x, y: depart.y, r: 11, classe: "p", nom: "la charge d'essai" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// Les deux plaques, la + en haut, la − en bas, et un électron qu'on lâche entre elles (le piège).
const L_ELECTRON = {
  type: "dessin",
  vue: [320, 180],
  alt: "Deux plaques horizontales, la + en haut, la − en bas. Entre elles, des lignes verticales fléchées vers le bas, et un petit électron au milieu.",
  svg: '<rect class="p" x="60" y="30" width="200" height="10"/><rect class="c" x="60" y="140" width="200" height="10"/>'
    + '<path class="t" d="M90 44V136M130 44V136M190 44V136M230 44V136"/>'
    + '<path class="e" d="M86 96h8l-4 8ZM126 96h8l-4 8ZM186 96h8l-4 8ZM226 96h8l-4 8Z"/>'
    + '<circle class="c" cx="160" cy="90" r="9"/><text class="gras" x="160" y="95" text-anchor="middle">−</text>'
    + '<text class="gras" x="276" y="42">+</text><text class="gras" x="276" y="152">−</text>',
};

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  // Étape 1 (première) : le champ électrique, modes « lignes » et « plaques » du monde du champ.
  charges1: {
    accroche: [
      "Une règle frottée attire des confettis sans les toucher. Entre elle et eux, rien à voir.",
      "Pose une charge positive sur la table, et sème autour une poudre légère, qui s'aligne sur ce qu'elle sent.",
      "Quel dessin la poudre va-t-elle faire ?",
    ],
    figure: surLaTable({ mode: "lignes", poudre: 0 }, { x: 4, alt: "Une table vue de dessus, une charge positive au milieu, sans poudre encore. Au-dessus, sur une ligne pointillée, une petite charge d'essai et la flèche de la force qu'elle sent." }),
    pari: {
      reponses: [
        { id: "a", texte: "Des rayons droits, qui partent de la charge dans tous les sens" },
        { id: "b", texte: "Des cercles autour de la charge, comme des ronds dans l'eau" },
        { id: "c", texte: "Rien : la poudre ne bouge que si l'on touche la charge" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Une charge positive pousse vers l'extérieur dans toutes les directions : les lignes du champ partent d'elle en rayons. Une charge d'essai posée sur une ligne est poussée le long de cette ligne.",
        b: "Des cercles, ce serait autour d'un fil parcouru par un courant : c'est le champ magnétique. Autour d'une charge immobile, la poudre s'aligne en rayons, qui partent de la charge positive.",
        c: "Une charge agit sans toucher, comme la règle sur les confettis : c'est tout l'objet du champ. La poudre s'aligne en rayons autour d'elle.",
      },
    },
    gestes: [
      {
        bouton: "Semer la poudre",
        figure: surLaTable({ mode: "lignes" }, { x: 4, alt: "La charge positive et la poudre : des lignes droites qui partent d'elle dans toutes les directions, fléchées vers l'extérieur." }),
        texte: "Le champ électrique se dessine par ses lignes : autour d'une charge positive, elles partent tout droit, dans toutes les directions. Une charge d'essai posée n'importe où est poussée le long de la ligne qui passe par là.",
      },
      {
        bouton: "Promener la charge d'essai",
        figure: surLaTable({ mode: "lignes" }, { x: 0, alt: "Les lignes de la charge positive, et la charge d'essai qu'on promène sur une ligne pointillée, 4 cm au-dessus ; la flèche de la force tourne et grandit." }),
        texte: "La flèche est la force F = qE sur la charge d'essai q = 1 nC. Juste au-dessus de la charge, à 4 cm : E = 5 625 V/m. À deux fois la distance, le champ est quatre fois plus faible : il décroît comme 1 ÷ r², la loi de Coulomb.",
      },
      {
        bouton: "Deux plaques",
        figure: surLaTable({ mode: "plaques", generateur: 100 }, { x: 12, reglages: [{ cle: "generateur", nom: "La tension" }], alt: "Deux plaques parallèles, la + en haut, la − en bas, à 4 cm l'une de l'autre. Entre elles, des lignes verticales également serrées, et la charge d'essai." }),
        texte: "Entre deux plaques chargées, les lignes sont parallèles et également serrées : le champ est uniforme, le même partout entre elles, E = U ÷ d. Avec 100 V et 4 cm, 2 500 V/m. Hors des plaques, presque rien.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Pose une charge + et une charge −, puis trouve le point de la ligne où la force sur la charge d'essai est parallèle à la ligne des deux charges.",
        figure: surLaTable({ mode: "lignes", pose: 1 }, { x: 4, reglages: [{ cle: "pose", nom: "Les charges" }], objectif: { corps: "c", mode: "arreter", reglages: { pose: 3 }, mesure: { cle: "angle", min: -0.5, max: 0.5 } }, alt: "La table, le réglage des charges posées (une +, une −, une + et une −, deux +), et la charge d'essai sur sa ligne." }),
        reussi: "Oui : à mi-chemin, en x = 16 cm. Le + pousse la charge d'essai, le − la tire, et leurs deux forces, aussi fortes l'une que l'autre, s'additionnent en une flèche qui va du + vers le −.",
        rate: "Choisis « une + et une − », puis promène la charge d'essai : la flèche doit être horizontale. Cherche à égale distance des deux charges.",
      },
      {
        type: "nombre",
        consigne: "Une charge q = 2 nC est placée dans un champ électrique de 3 000 V/m. Quelle force subit-elle, en micronewtons (µN) ?",
        attendu: 6,
        unite: "µN",
        reussi: "Oui : F = qE = 2 × 10⁻⁹ × 3 000 = 6 × 10⁻⁶ N, soit 6 µN. Deux fois plus de charge, deux fois plus de force, dans le même champ.",
        rate: "F = qE, avec q en coulombs : 2 × 10⁻⁹ × 3 000, puis traduis en micronewtons (1 µN = 10⁻⁶ N).",
        indices: {
          "1500": "Tu as divisé le champ par la charge. La force est le produit : F = qE.",
          "3": "3 µN, ce serait pour une charge de 1 nC. Elle en porte 2 : deux fois plus de force.",
          "6000": "6 000, c'est q × E sans les puissances de dix : 2 nC = 2 × 10⁻⁹ C, et la force fait 6 × 10⁻⁶ N.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On lâche un électron, de charge négative, entre les deux plaques, où le champ pointe vers le bas. Un élève dit : « Il descend, dans le sens du champ. » A-t-il raison ?",
        figure: L_ELECTRON,
        reponses: [
          { id: "a", texte: "Oui : une charge suit toujours le sens du champ" },
          { id: "b", texte: "Non : une charge négative va à l'opposé du champ, vers le haut" },
          { id: "c", texte: "Non : il reste immobile, le champ ne pousse que les charges positives" },
        ],
        bonne: "b",
        relectures: {
          a: "F = qE : avec q négative, la force est dans le sens opposé à E. L'électron est poussé vers le haut, vers la plaque +, qui l'attire. Seule une charge positive suit le sens du champ.",
          b: "Oui. F = qE, et q est négative : la force est opposée au champ. L'électron monte vers la plaque positive, qui l'attire. Le champ dit où va une charge positive ; une négative va à l'opposé.",
          c: "Le champ pousse toute charge : F = qE. Pour une charge négative, la force est simplement opposée au champ. L'électron monte vers la plaque +.",
        },
      },
    ],
    mots: [
      { mot: "Le champ électrique", texte: "Ce qu'une charge fait à l'espace autour d'elle : en chaque point, une charge q y subirait une force F = qE. Le champ ne dépend pas de q, mais du lieu." },
      { mot: "Les lignes de champ", texte: "Elles sortent des charges positives et entrent dans les négatives. Plus elles sont serrées, plus le champ est fort." },
      { mot: "Le champ uniforme", texte: "Entre deux plaques parallèles chargées, le champ est le même partout : des lignes parallèles, également serrées. E = U ÷ d." },
    ],
  },
};
