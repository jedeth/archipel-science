/*
  ÎLE « LES CHAÎNES DE CARBONE » : LES FICHES DES ÉTAPES DU COLLÈGE ET DU LYCÉE
  ===========================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt), écrite le 14 décembre 2026
  parce qu'elle manquait au parcours de physique-chimie de la seconde (chapitre « Les
  molécules », entre les gants du laboratoire, x5, et le coup double, x4) :
    carbone1 « Quatre bras » : le carbone fait quatre liaisons.
  Et le même jour, un talon de seconde qui reçoit son étape, dans le MONDE DE L'ATOME
  (src/ateliers/mondes/atome.js, mode lewis) :
    carbone12 « Des points et des traits » : le schéma de Lewis, doublets liants et non liants.

  Le fil de l'île : des atomes aimantés, chacun avec ses bras (le carbone quatre, l'oxygène deux,
  l'hydrogène un), qu'on assemble sans laisser un bras libre. Les carbones se tiennent entre eux :
  chaînes, anneaux, arbres. Les étapes suivantes, du lycée (la longueur des chaînes, les deux
  butanes, l'écriture en zigzag, les alcools et les acides…), restent en construction : celle-ci
  ne nomme pas encore les molécules de même formule, elle les montre seulement.

  Les molécules sont dessinées par leurs formules développées : chaque atome est un symbole,
  chaque bras un trait (deux traits pour une liaison double).
  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Un atome : son symbole dans un rond, plein pour le carbone, clair pour l'oxygène, blanc pour
// l'hydrogène.
const CLASSE = { C: "e", O: "rouge", H: "c" };
const TEXTE = { C: "blanc", O: "blanc", H: "" };
function atome([x, y], symbole) {
  const r = symbole === "H" ? 9 : 12;
  return `<circle class="${CLASSE[symbole]}" cx="${x}" cy="${y}" r="${r}"/><text class="gras ${TEXTE[symbole]}" x="${x}" y="${y + 4.5}" text-anchor="middle">${symbole}</text>`;
}
// Un bras entre deux atomes : un trait épais, tracé avant les ronds pour qu'il parte de leur bord.
const bras = ([x1, y1], [x2, y2]) => `<path class="t epais" d="M${x1} ${y1}L${x2} ${y2}"/>`;
// Une molécule : une liste d'atomes [x, y, symbole] et une liste de bras [i, j] (les numéros des
// atomes qu'ils relient). Les bras d'abord, les atomes par-dessus.
function molecule(atomes, liaisons) {
  return liaisons.map(([i, j]) => bras(atomes[i], atomes[j])).join("") + atomes.map(([x, y, s]) => atome([x, y], s)).join("");
}
// Un carbone au centre (x, y) et ses quatre voisins, en croix, à 34 points.
function enCroix(x, y, voisins) {
  const places = [[x, y - 34], [x + 34, y], [x, y + 34], [x - 34, y]];
  return [[x, y, "C"], ...voisins.map((s, k) => [...places[k], s])];
}

const METHANE = molecule(enCroix(150, 80, ["H", "H", "H", "H"]), [[0, 1], [0, 2], [0, 3], [0, 4]]);
// Deux carbones, six hydrogènes, un oxygène, assemblés de deux façons.
// L'oxygène au bout de la chaîne : H₃C, puis CH₂, puis OH.
const ETHANOL = molecule([[60, 80, "C"], [104, 80, "C"], [148, 80, "O"], [60, 46, "H"], [26, 80, "H"], [60, 114, "H"], [104, 46, "H"], [104, 114, "H"], [176, 80, "H"]],
  [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [2, 8]]);
// L'oxygène entre les deux carbones.
const ENTRE_DEUX = (dx) => molecule([[dx + 34, 80, "C"], [dx + 78, 80, "O"], [dx + 122, 80, "C"], [dx + 34, 46, "H"], [dx, 80, "H"], [dx + 34, 114, "H"], [dx + 122, 46, "H"], [dx + 156, 80, "H"], [dx + 122, 114, "H"]],
  [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5], [2, 6], [2, 7], [2, 8]]);

const SCENE = {
  type: "dessin",
  vue: [300, 150],
  alt: "Sur la table, des atomes en vrac avec leurs bras : deux carbones à quatre bras, un oxygène à deux bras, six hydrogènes à un bras.",
  svg: [[40, 50], [110, 40]].map(([x, y]) => `<path class="t epais" d="M${x} ${y - 20}V${y + 20}M${x - 20} ${y}H${x + 20}"/>` + atome([x, y], "C")).join("")
    + `<path class="t epais" d="M184 70L170 56M184 70L198 56"/>` + atome([184, 70], "O")
    + [[60, 120], [104, 110], [150, 124], [230, 40], [250, 100], [270, 130]].map(([x, y]) => `<path class="t epais" d="M${x} ${y}H${x + 16}"/>` + atome([x, y], "H")).join(""),
};
const DEUX_FACONS = {
  type: "dessin",
  vue: [360, 210],
  alt: "Deux molécules faites des mêmes atomes, deux carbones, six hydrogènes, un oxygène. En haut, l'oxygène au bout de la chaîne, tenant un hydrogène. En bas, l'oxygène entre les deux carbones.",
  svg: '<g transform="translate(20 -20)">' + ETHANOL + "</g>" + '<g transform="translate(150 70)">' + ENTRE_DEUX(0) + "</g>"
    + '<text x="222" y="56">l\'oxygène</text><text x="222" y="74">au bout</text>'
    + '<text x="20" y="150">l\'oxygène</text><text x="20" y="168">entre les deux</text>',
};
// Trois squelettes de carbones (les hydrogènes ne sont pas dessinés) : une chaîne, un anneau, un arbre.
const SQUELETTES = {
  type: "dessin",
  vue: [320, 150],
  alt: "Trois squelettes de carbones, sans leurs hydrogènes : une chaîne de quatre carbones, un anneau de six, un arbre de quatre, ramifié.",
  svg: molecule([[24, 70, "C"], [56, 70, "C"], [88, 70, "C"], [120, 70, "C"]], [[0, 1], [1, 2], [2, 3]])
    + molecule([[200, 38, "C"], [228, 54, "C"], [228, 86, "C"], [200, 102, "C"], [172, 86, "C"], [172, 54, "C"]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]])
    + molecule([[276, 46, "C"], [276, 80, "C"], [248, 108, "C"], [304, 108, "C"]], [[0, 1], [1, 2], [1, 3]])
    + '<text x="72" y="140" text-anchor="middle">une chaîne</text><text x="200" y="140" text-anchor="middle">un anneau</text><text x="276" y="140" text-anchor="middle">un arbre</text>',
};
// Le dioxyde de carbone : un carbone entre deux oxygènes, deux bras de chaque côté.
const DIOXYDE = {
  type: "dessin",
  vue: [300, 110],
  alt: "Le dioxyde de carbone : un carbone au milieu, un oxygène de chaque côté, et deux traits entre le carbone et chaque oxygène.",
  svg: '<path class="t epais" d="M100 49H200M100 61H200"/>' + atome([96, 55], "O") + atome([150, 55], "C") + atome([204, 55], "O"),
};

// Des points et des traits (carbone12, 14 décembre 2026) : le monde de l'atome, mode « lewis ». Le curseur
// forme les liaisons une à une, de aucune (x = 40) à toutes (x = 280).
function atelierDeLewis({ molecule, x = 40, reglages, objectif, alt }) {
  const atome = molecule === undefined ? { mode: "lewis" } : { mode: "lewis", molecule };
  const figure = { type: "atelier", monde: "atome", vue: [320, 280], atome, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom: "les liaisons" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // ---- Étape 1 (collège, seconde) : le carbone fait quatre liaisons --------------------------
  carbone1: {
    accroche: [
      "Des atomes aimantés sur la table : le carbone a quatre bras, l'oxygène deux, l'hydrogène un seul.",
      "La règle : deux atomes se tiennent par un bras chacun, et une molécule finie n'a plus aucun bras libre.",
      "Avec deux carbones, six hydrogènes et un oxygène, combien de molécules différentes peux-tu construire ?",
    ],
    figure: SCENE,
    pari: {
      reponses: [
        { id: "a", texte: "Une seule : mêmes atomes, même molécule" },
        { id: "b", texte: "Deux" },
        { id: "c", texte: "Aucune : il reste toujours un bras libre" },
      ],
      bonne: "b",
      relectures: {
        a: "Mêmes atomes, mais pas forcément même assemblage. L'oxygène peut se mettre au bout de la chaîne de carbones, ou entre les deux carbones : deux molécules différentes, un liquide et un gaz.",
        b: "Gagné. L'oxygène au bout de la chaîne : c'est l'éthanol, l'alcool, un liquide. L'oxygène entre les deux carbones : un gaz, tout autre chose. Mêmes atomes, deux molécules : seul l'assemblage change.",
        c: "Tous les bras se referment : chaque carbone en tient quatre, l'oxygène deux, chaque hydrogène un. Et il y a même deux façons de faire : l'oxygène au bout de la chaîne, ou entre les deux carbones.",
      },
    },
    gestes: [
      {
        bouton: "Construire avec un seul carbone",
        figure: { type: "dessin", vue: [300, 160], alt: "Le méthane : un carbone au centre, quatre hydrogènes autour, en croix, chacun tenu par un bras.", svg: METHANE },
        texte: "Un carbone, et un hydrogène au bout de chacun de ses quatre bras : CH₄, le méthane, le gaz de ville. Le carbone fait toujours quatre liaisons, l'oxygène deux, l'hydrogène une : c'est pour ça qu'on dit qu'il a quatre bras.",
      },
      {
        bouton: "Placer l'oxygène",
        figure: DEUX_FACONS,
        texte: "Deux carbones se tiennent par un bras : la chaîne commence. L'oxygène au bout, tenant un hydrogène : l'éthanol. L'oxygène entre les deux carbones : un gaz, tout autre chose. Même formule, C₂H₆O, deux molécules : l'assemblage compte.",
      },
      {
        bouton: "Faire des chaînes, des anneaux, des arbres",
        figure: SQUELETTES,
        texte: "Les carbones se tiennent la main en chaînes, en anneaux, en arbres : c'est la chimie du vivant, du pétrole et des plastiques. Les hydrogènes occupent les bras qui restent. Le butane du briquet, C₄H₁₀, est une chaîne de quatre carbones.",
      },
    ],
    aRefaire: "Avec de la pâte à modeler et des cure-dents : une boule à quatre cure-dents pour chaque carbone, à deux pour l'oxygène, à un pour chaque hydrogène. Construis le méthane, puis les deux molécules de deux carbones, six hydrogènes et un oxygène. En trouves-tu une troisième ?",
    defis: [
      {
        type: "nombre",
        consigne: "Une chaîne de trois carbones ; tous leurs autres bras tiennent un hydrogène. C'est le propane, le gaz des bouteilles de camping. Combien a-t-il d'hydrogènes ?",
        attendu: 8,
        unite: "hydrogènes",
        reussi: "Oui : C₃H₈. Les carbones des bouts tiennent chacun trois hydrogènes, celui du milieu deux : 3 + 2 + 3 = 8. Les douze bras des trois carbones, moins les quatre qui les tiennent entre eux.",
        rate: "Dessine la chaîne : les carbones des bouts n'ont qu'un voisin carbone, celui du milieu en a deux.",
        indices: {
          "12": "Trois carbones ont bien douze bras en tout, mais quatre servent à les tenir entre eux : deux liaisons, deux bras chacune. Restent 8.",
          "9": "Tu as donné trois hydrogènes à chaque carbone. Celui du milieu tient deux carbones : il ne lui reste que deux bras.",
          "10": "Dix, c'est le butane, quatre carbones. Ici, trois : 3 + 2 + 3.",
        },
      },
      {
        type: "choix",
        consigne: "L'une de ces molécules ne peut pas exister. Laquelle ?",
        reponses: [
          { id: "a", texte: "CH₄" },
          { id: "b", texte: "CH₃OH" },
          { id: "c", texte: "CH₅" },
        ],
        bonne: "c",
        relectures: {
          a: "CH₄ existe : c'est le méthane, un hydrogène sur chacun des quatre bras du carbone. Celle qui ne peut pas exister, c'est CH₅ : un carbone n'a pas cinq bras.",
          b: "CH₃OH existe : trois hydrogènes et un oxygène sur les quatre bras du carbone, et l'oxygène tient le dernier hydrogène. C'est le méthanol. Celle qui ne peut pas exister, c'est CH₅.",
          c: "Oui : un carbone n'a que quatre bras, il ne peut pas tenir cinq hydrogènes. CH₄, le méthane, et CH₃OH, le méthanol, ferment tous leurs bras.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans le dioxyde de carbone, CO₂, le carbone n'a que deux voisins, les deux oxygènes. Que sont devenus ses deux autres bras ?",
        figure: DIOXYDE,
        reponses: [
          { id: "a", texte: "Il les a perdus : ici, il n'en a que deux" },
          { id: "b", texte: "Il tient chaque oxygène par deux bras" },
          { id: "c", texte: "Ils restent libres" },
        ],
        bonne: "b",
        relectures: {
          a: "Le carbone a toujours ses quatre bras. Ici, il en donne deux à chaque oxygène, qui en donne deux en retour : deux liaisons doubles. Compter les voisins ne suffit pas : il faut compter les bras.",
          b: "Oui : deux bras vers chaque oxygène, deux liaisons doubles. Le carbone fait bien quatre liaisons, l'oxygène deux, et aucun bras ne reste libre. Compter les voisins ne suffit pas : il faut compter les bras.",
          c: "Une molécule finie n'a aucun bras libre. Le carbone en donne deux à chaque oxygène, qui en donne deux en retour : deux liaisons doubles, quatre bras pour le carbone, deux pour chaque oxygène.",
        },
      },
    ],
    mots: [
      { mot: "Les quatre liaisons du carbone", texte: "Le carbone fait toujours quatre liaisons : avec l'hydrogène, l'oxygène, l'azote, ou un autre carbone, une fois ou deux fois avec le même." },
      { mot: "Le méthane", texte: "CH₄ : un carbone, quatre hydrogènes. Le gaz de ville." },
      { mot: "Une chaîne de carbones", texte: "Des carbones qui se tiennent : en chaîne, en anneau, en arbre. La chimie du vivant, du pétrole et des plastiques." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 12 — « Des points et des traits » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  carbone12: {
    accroche: [
      "L'oxygène a six électrons sur sa couche externe, l'hydrogène un seul.",
      "Pour en avoir huit autour de lui, ou deux pour l'hydrogène, chacun met des électrons en commun avec ses voisins.",
      "Dans l'eau, combien de liaisons l'oxygène forme-t-il ?",
    ],
    figure: atelierDeLewis({ x: 280, alt: "Le schéma de Lewis de l'eau : un oxygène au centre, un hydrogène de chaque côté relié par un trait, et deux traits collés à l'oxygène, en haut et en bas." }),
    pari: {
      reponses: [
        { id: "a", texte: "Six : une par électron" },
        { id: "b", texte: "Deux : il lui en manque deux" },
        { id: "c", texte: "Une seule, pour toute la molécule" },
      ],
      bonne: "b",
      relectures: {
        a: "Six électrons, mais il lui en manque seulement deux pour l'octet. Chaque liaison lui en apporte un de plus : deux liaisons suffisent. Ses quatre autres électrons restent à lui, en deux doublets non liants.",
        b: "Gagné. Il a six électrons, il lui en manque deux : chaque liaison avec un hydrogène lui en apporte un. Deux liaisons, et ses quatre électrons restants forment deux doublets non liants.",
        c: "Une liaison relie deux atomes : il en faut une par hydrogène, donc deux. Chacune apporte un électron à l'oxygène : 6 + 2 = 8, l'octet.",
      },
    },
    gestes: [
      {
        bouton: "Former les liaisons une à une",
        figure: atelierDeLewis({ alt: "Les atomes de l'eau, séparés, avec leurs électrons en points ; le curseur forme les liaisons." }),
        texte: "Chaque point est un électron seul ; chaque trait collé à un atome, un doublet. Glisse : deux électrons seuls, un de chaque atome, deviennent un trait entre eux, un doublet liant. Un atome dont le cercle s'allume a son octet, ou son duet pour l'hydrogène.",
      },
      {
        bouton: "Changer de molécule",
        figure: atelierDeLewis({ reglages: [{ cle: "molecule", nom: "La molécule" }], alt: "Le même atelier, avec un réglage de la molécule : l'eau, l'ammoniac, le méthane ou le dioxyde de carbone." }),
        texte: "L'azote, cinq électrons, forme trois liaisons ; le carbone, quatre électrons, en forme quatre. Dans le CO₂, le carbone partage deux paires avec chaque oxygène : deux traits, une liaison double. Le nombre de liaisons, c'est ce qui manque à l'octet.",
      },
      {
        bouton: "Le tableau des doublets",
        figure: { type: "tableau", entetes: ["molécule", "liants", "non liants"], lignes: [["H₂O", "2", "2"], ["NH₃", "3", "1"], ["CH₄", "4", "0"], ["CO₂", "4", "4"]], alt: "Un tableau. H₂O : 2 doublets liants, 2 non liants. NH₃ : 3 et 1. CH₄ : 4 et 0. CO₂ : 4 et 4." },
        texte: "Les doublets liants, ce sont les traits entre deux atomes ; les non liants, ceux qui restent à un seul. Dans le CO₂, deux liaisons doubles font quatre doublets liants, et chaque oxygène garde deux doublets non liants.",
      },
    ],
    aRefaire: "Avec de la pâte à modeler, fais une boule pour l'oxygène et deux plus petites pour les hydrogènes. Relie-les par des cure-dents, un par liaison. Puis pique deux cure-dents nus dans l'oxygène, pour ses doublets non liants : voilà pourquoi l'eau est coudée.",
    defis: [
      {
        type: "atelier",
        consigne: "Dans le dioxyde de carbone, forme les liaisons jusqu'à ce que chaque atome ait son octet.",
        figure: atelierDeLewis({ molecule: 4, objectif: { corps: "c", mode: "arreter", mesure: { cle: "complete", min: 1, max: 1 } }, alt: "Les trois atomes du CO₂, séparés : un carbone entre deux oxygènes, leurs électrons en points." }),
        reussi: "Oui : quatre liaisons, deux de chaque côté. O=C=O : le carbone a ses huit électrons, chaque oxygène aussi, avec deux doublets non liants.",
        rate: "Une seule liaison de chaque côté ne suffit pas : le carbone n'aurait que six électrons. Continue jusqu'à ce que les trois cercles s'allument.",
      },
      {
        type: "nombre",
        consigne: "Dans l'ammoniac, NH₃, l'azote a cinq électrons de valence et forme trois liaisons. Combien de doublets non liants porte-t-il ?",
        attendu: 1,
        reussi: "Oui : trois de ses cinq électrons vont aux liaisons ; les deux qui restent forment un doublet non liant. 3 doublets liants + 1 non liant : l'octet.",
        rate: "Retire de ses cinq électrons ceux qui partent dans les trois liaisons, puis range ce qui reste par paires.",
        indices: {
          "3": "Trois, ce sont les doublets liants, les traits entre l'azote et les hydrogènes. Les non liants restent collés à l'azote seul.",
          "4": "Tu as compté tous les doublets autour de l'azote : trois liants et un non liant.",
          "2": "Il reste deux électrons, soit une seule paire : un doublet.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans le chlorure d'hydrogène, HCl, le chlore a sept électrons de valence. Quel est son schéma de Lewis ?",
        reponses: [
          { id: "a", texte: "Une liaison, et trois doublets non liants sur le chlore" },
          { id: "b", texte: "Sept liaisons, une par électron du chlore" },
          { id: "c", texte: "Une liaison, et aucun doublet : il n'y a que deux atomes" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : il manque un électron au chlore, une liaison suffit. Ses six autres électrons restent à lui, en trois doublets non liants : 2 + 6 = 8, l'octet. L'hydrogène, lui, a son duet.",
          b: "L'hydrogène n'a qu'un électron à partager : une seule liaison est possible. Elle suffit au chlore, à qui il ne manquait qu'un électron ; les six autres forment trois doublets non liants.",
          c: "Les électrons du chlore ne disparaissent pas : un va à la liaison, les six autres restent, en trois doublets non liants. Sans eux, il n'aurait que deux électrons autour de lui.",
        },
      },
    ],
    mots: [
      { mot: "Le doublet liant", texte: "Deux électrons mis en commun par deux atomes : un trait entre eux, une liaison." },
      { mot: "Le doublet non liant", texte: "Deux électrons qui restent à un seul atome : un trait collé à lui." },
      { mot: "L'octet", texte: "Huit électrons autour d'un atome, comme le gaz noble le plus proche ; deux pour l'hydrogène, le duet." },
    ],
  },
};
