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
  Puis, le 17 décembre 2026 (PROCHAINE-TRANCHE.md de 20 h 15, P4a de la première), dans le même monde,
  les modes du « bloc structure » (src/ateliers/mondes/molecules.js) :
    carbone2 « Un, deux, trois, quatre »             : les alcanes, CₙH₂ₙ₊₂ ;
    carbone3 « Les mêmes pièces, un autre meuble »   : les isomères ;
    carbone4 « L'écriture rapide »                   : les formules semi-développée et topologique ;
    carbone5 « Le petit bout qui change tout »       : les groupes caractéristiques.
  On y admet, comme au collège, que chaque carbone veut quatre liaisons.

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

// Le bloc structure (carbone2 à carbone5, 17 décembre 2026) : le monde de l'atome, ses modes « alcanes »,
// « isomeres », « ecritures », « groupes ». La glissière va de x = 40 à x = 280, un cran par molécule.
function lesMolecules({ mode, choisis = {}, x = 40, nom = "la chaîne", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "atome", vue: [320, 280], atome: { mode, ...choisis }, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// Une ligne brisée de n carbones, pour lire une formule topologique.
function zigzag(n) {
  const pts = Array.from({ length: n }, (_, i) => [40 + i * (240 / (n - 1)), i % 2 ? 40 : 70]);
  return { type: "dessin", vue: [320, 110], alt: "Une ligne brisée de " + (n - 1) + " segments, en zigzag, sans aucune lettre.",
    svg: '<path class="t epais" d="M' + pts.map(([x, y]) => x + " " + y).join("L") + '"/>' };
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

  // ---- La première : le bloc structure (17 décembre 2026, P4a) ---------------------------------
  carbone2: {
    accroche: [
      "Le carbone fait quatre liaisons, l'hydrogène une seule.",
      "Le méthane, CH₄ : un carbone, quatre hydrogènes autour.",
      "Si on met deux carbones bout à bout, combien d'hydrogènes faut-il ?",
    ],
    figure: lesMolecules({ mode: "alcanes", x: 75, alt: "L'éthane développé : deux carbones liés, chacun avec trois hydrogènes." }),
    pari: {
      reponses: [
        { id: "a", texte: "Huit : deux fois quatre" },
        { id: "b", texte: "Six" },
        { id: "c", texte: "Quatre, comme le méthane" },
      ],
      bonne: "b",
      relectures: {
        a: "Chaque carbone a quatre liaisons, mais l'une d'elles le relie à l'autre carbone : il ne lui reste que trois places pour des hydrogènes. 3 + 3 = 6 : C₂H₆, l'éthane.",
        b: "Gagné. Une liaison de chaque carbone sert à tenir l'autre : il reste trois hydrogènes par carbone. C₂H₆, l'éthane.",
        c: "Avec quatre hydrogènes, les deux carbones n'auraient pas leurs quatre liaisons chacun. Compte les places libres : trois sur chaque carbone.",
      },
    },
    gestes: [
      {
        bouton: "Allonger la chaîne",
        figure: lesMolecules({ mode: "alcanes", alt: "L'atelier des alcanes : le curseur allonge la chaîne d'un carbone à huit." }),
        texte: "Glisse : un carbone de plus à chaque cran. Celui qu'on ajoute prend une place à son voisin, et apporte trois places à lui : la chaîne gagne deux hydrogènes à chaque carbone. Le compteur compte les H sur le dessin.",
      },
      {
        bouton: "Le tableau des alcanes",
        figure: { type: "tableau", entetes: ["n", "nom", "formule"], lignes: [["1", "méthane", "CH₄"], ["2", "éthane", "C₂H₆"], ["3", "propane", "C₃H₈"], ["4", "butane", "C₄H₁₀"]], alt: "Un tableau. 1 carbone : méthane, CH₄. 2 : éthane, C₂H₆. 3 : propane, C₃H₈. 4 : butane, C₄H₁₀." },
        texte: "Les hydrogènes : 4, 6, 8, 10. Deux de plus à chaque carbone, et deux de plus que le double : CₙH₂ₙ₊₂. Méth-, éth-, prop-, but- disent le nombre de carbones ; la fin, -ane, dit la famille.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Allonge la chaîne jusqu'à l'alcane qui a douze hydrogènes.",
        figure: lesMolecules({ mode: "alcanes", objectif: { corps: "c", mode: "arreter", mesure: { cle: "hydrogenes", min: 12, max: 12 } }, alt: "L'atelier des alcanes : la chaîne commence au méthane." }),
        reussi: "Oui : cinq carbones, douze hydrogènes, C₅H₁₂, le pentane. 2 × 5 + 2 = 12.",
        rate: "Compte les hydrogènes du compteur : il en faut 12. Avec n carbones, il y en a 2n + 2.",
      },
      {
        type: "nombre",
        consigne: "Un alcane a six carbones. Combien a-t-il d'hydrogènes ?",
        attendu: 14,
        reussi: "Oui : 2 × 6 + 2 = 14. C₆H₁₄, l'hexane.",
        rate: "Un alcane de n carbones a 2n + 2 hydrogènes.",
        indices: { "12": "Tu as fait 2 × 6. N'oublie pas les deux hydrogènes des bouts : + 2.", "24": "Tu as fait 4 × 6 : mais chaque carbone en tient un ou deux autres, il ne garde pas ses quatre places pour des H." },
      },
      {
        type: "choix",
        consigne: "Quel est le nom de l'alcane C₃H₈ ?",
        reponses: [{ id: "a", texte: "Le propane" }, { id: "b", texte: "Le butane" }, { id: "c", texte: "Le méthane" }],
        bonne: "a",
        relectures: {
          a: "Oui : trois carbones, prop-, et la fin -ane : le propane, le gaz des cuisinières.",
          b: "Le butane a quatre carbones, C₄H₁₀. Trois carbones, c'est prop- : le propane.",
          c: "Le méthane n'a qu'un carbone, CH₄. Trois carbones : le propane.",
        },
      },
    ],
    mots: [
      { mot: "Un alcane", texte: "Une chaîne de carbones complétée d'hydrogènes, chaque carbone à quatre liaisons simples. Formule CₙH₂ₙ₊₂." },
      { mot: "Le préfixe", texte: "Le début du nom dit le nombre de carbones : méth- 1, éth- 2, prop- 3, but- 4, pent- 5, hex- 6." },
    ],
  },

  carbone3: {
    accroche: [
      "Quatre carbones, dix hydrogènes : C₄H₁₀, le butane.",
      "Les carbones se tiennent en ligne.",
      "Peut-on assembler les mêmes quatorze atomes autrement ?",
    ],
    figure: lesMolecules({ mode: "isomeres", x: 280, nom: "la forme", alt: "Le squelette du 2-méthylpropane : trois carbones en ligne, et un quatrième accroché au carbone du milieu." }),
    pari: {
      reponses: [
        { id: "a", texte: "Non, la formule fixe la molécule" },
        { id: "b", texte: "Oui, en ramifiant la chaîne" },
        { id: "c", texte: "Oui, mais il faut un atome de plus" },
      ],
      bonne: "b",
      relectures: {
        a: "La formule brute ne dit que le compte des atomes, pas leur enchaînement. Avec quatre carbones, on peut faire une ligne, ou une ligne de trois avec une branche au milieu.",
        b: "Gagné. Trois carbones en ligne et le quatrième en branche : le 2-méthylpropane. Même formule C₄H₁₀, autre molécule : ce sont des isomères.",
        c: "Pas besoin d'un atome de plus : les mêmes quatorze atomes suffisent, autrement enchaînés. Même formule, autre molécule.",
      },
    },
    gestes: [
      {
        bouton: "Passer d'un isomère à l'autre",
        figure: lesMolecules({ mode: "isomeres", nom: "la forme", alt: "L'atelier des isomères : le curseur passe du butane au 2-méthylpropane." }),
        texte: "Glisse : le butane, puis le 2-méthylpropane. Le compteur compte les carbones et les hydrogènes : les mêmes. Seul change l'enchaînement : droit, ou ramifié. Les H ne sont pas dessinés, chaque carbone a quand même ses quatre liaisons.",
      },
      {
        bouton: "Avec cinq carbones",
        figure: lesMolecules({ mode: "isomeres", nom: "la forme", reglages: [{ cle: "brute", nom: "La formule brute" }], alt: "Le même atelier, avec un réglage de la formule brute : C₄H₁₀ ou C₅H₁₂." }),
        texte: "Passe à C₅H₁₂ et glisse. Trois isomères : le pentane en ligne, le 2-méthylbutane, une branche, et le 2,2-diméthylpropane, deux branches sur le même carbone. Plus la chaîne est longue, plus il y a de façons de l'enchaîner.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Avec C₅H₁₂, trouve l'isomère qui a deux branches.",
        figure: lesMolecules({ mode: "isomeres", choisis: { brute: 5 }, nom: "la forme", objectif: { corps: "c", mode: "arreter", mesure: { cle: "ramifications", min: 2, max: 2 } }, alt: "L'atelier des isomères de C₅H₁₂ : le pentane, en ligne." }),
        reussi: "Oui : le 2,2-diméthylpropane, un carbone au centre tenant les quatre autres. Toujours C₅H₁₂ : cinq carbones, douze hydrogènes.",
        rate: "Le compteur dit « ramifié » et le nombre de branches : il en faut deux.",
      },
      {
        type: "nombre",
        consigne: "Le 2-méthylbutane est un isomère du pentane, C₅H₁₂. Combien a-t-il d'hydrogènes ?",
        attendu: 12,
        reussi: "Oui : douze. Des isomères ont la même formule brute, donc le même compte d'atomes.",
        rate: "Des isomères ont exactement la même formule brute que celle du pentane.",
      },
      {
        type: "choix",
        consigne: "Le piège. On dessine le butane en ligne, puis le même, retourné tête en bas. Est-ce un isomère ?",
        reponses: [
          { id: "a", texte: "Non : c'est la même molécule, tournée" },
          { id: "b", texte: "Oui : le dessin a changé" },
          { id: "c", texte: "Oui, si on le retourne deux fois" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : tourner une molécule ne change pas qui est lié à qui. Pour un isomère, il faut un autre enchaînement, pas un autre point de vue.",
          b: "Le dessin a changé, pas l'enchaînement : chaque carbone tient toujours les mêmes voisins. C'est la même molécule.",
          c: "Retournée une ou deux fois, c'est toujours la même molécule : rien n'est délié ni relié autrement.",
        },
      },
    ],
    mots: [
      { mot: "La formule brute", texte: "Le compte des atomes, sans leur enchaînement : C₄H₁₀." },
      { mot: "Des isomères", texte: "Des molécules de même formule brute mais d'enchaînements différents, donc de propriétés différentes." },
      { mot: "Ramifié", texte: "Se dit d'une chaîne qui porte une branche : un carbone y tient plus de deux autres carbones." },
    ],
  },

  carbone4: {
    accroche: [
      "Le pentane développé : cinq carbones, douze hydrogènes, seize traits.",
      "Pour une molécule de médicament, il en faudrait des centaines.",
      "Faut-il vraiment tout dessiner ?",
    ],
    figure: lesMolecules({ mode: "ecritures", choisis: { notation: 3 }, x: 200, alt: "La formule topologique du pentane : une ligne brisée de quatre segments, un carbone à chaque sommet et à chaque bout." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, sinon on perd des atomes" },
        { id: "b", texte: "Non : on sous-entend ce qu'on peut retrouver" },
        { id: "c", texte: "Non : on écrit seulement la formule brute" },
      ],
      bonne: "b",
      relectures: {
        a: "Rien n'est perdu si la règle est connue : chaque carbone a quatre liaisons, donc on sait combien d'hydrogènes il porte sans les dessiner.",
        b: "Gagné. Les hydrogènes se déduisent des quatre liaisons du carbone : on peut les grouper (semi-développée), ou même les taire avec les carbones (topologique).",
        c: "La formule brute ne dit pas l'enchaînement : C₅H₁₂ est trois molécules différentes. Il faut garder le squelette.",
      },
    },
    gestes: [
      {
        bouton: "Les trois écritures",
        figure: lesMolecules({ mode: "ecritures", x: 200, reglages: [{ cle: "notation", nom: "L'écriture" }], alt: "L'atelier des écritures : le pentane, développé ; un réglage choisit l'écriture." }),
        texte: "Développée : tous les atomes, toutes les liaisons. Semi-développée : chaque carbone avec ses hydrogènes groupés, CH₃-CH₂-… Topologique : seule la ligne brisée ; chaque sommet et chaque bout est un carbone. Change l'écriture, puis la longueur avec le curseur.",
      },
      {
        bouton: "Lire une ligne brisée",
        figure: zigzag(4),
        texte: "Trois segments, quatre points : un bout, deux sommets, un bout. Quatre carbones : le butane. Les hydrogènes, on les retrouve : trois à chaque bout, deux à chaque sommet.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "En écriture topologique, montre l'hexane, l'alcane à six carbones.",
        figure: lesMolecules({ mode: "ecritures", choisis: { notation: 3 }, objectif: { corps: "c", mode: "arreter", mesure: { cle: "carbones", min: 6, max: 6 } }, alt: "L'atelier des écritures, en topologique : un seul carbone pour commencer." }),
        reussi: "Oui : une ligne brisée de cinq segments, six points. L'hexane, C₆H₁₄, sans un seul H dessiné.",
        rate: "Compte les points de la ligne, les bouts compris : il en faut six.",
      },
      {
        type: "nombre",
        consigne: "Combien de carbones dans cette formule topologique ?",
        figure: zigzag(5),
        attendu: 5,
        reussi: "Oui : cinq, les deux bouts et les trois sommets. C'est le pentane.",
        rate: "Chaque sommet est un carbone, et chaque bout aussi.",
        indices: { "4": "Tu as compté les segments : il y a un point de plus que de segments.", "3": "Tu as compté les sommets ; les deux bouts sont aussi des carbones." },
      },
      {
        type: "choix",
        consigne: "Quelle est la formule semi-développée du butane ?",
        reponses: [{ id: "a", texte: "CH₃-CH₂-CH₂-CH₃" }, { id: "b", texte: "C₄H₁₀" }, { id: "c", texte: "CH₂-CH₃-CH₃-CH₂" }],
        bonne: "a",
        relectures: {
          a: "Oui : trois hydrogènes aux bouts, deux au milieu. Total : 3 + 2 + 2 + 3 = 10.",
          b: "C₄H₁₀ est la formule brute : elle compte les atomes, sans dire comment ils s'enchaînent.",
          c: "Aux bouts, un carbone n'a qu'un voisin carbone : il lui reste trois places, CH₃. Au milieu, deux voisins : CH₂.",
        },
      },
    ],
    mots: [
      { mot: "La formule semi-développée", texte: "Les liaisons entre carbones dessinées, les hydrogènes groupés sur leur carbone : CH₃-CH₂-CH₃." },
      { mot: "La formule topologique", texte: "Une ligne brisée : chaque sommet et chaque bout est un carbone, les hydrogènes sont sous-entendus." },
    ],
  },

  carbone5: {
    accroche: [
      "L'éthane, C₂H₆ : un gaz sans odeur, qui ne fait rien de spécial.",
      "Remplace un de ses hydrogènes par -OH, ou trois atomes du bout par -COOH.",
      "Est-ce encore à peu près la même molécule ?",
    ],
    figure: lesMolecules({ mode: "groupes", choisis: { groupe: 2 }, x: 100, alt: "Deux carbones avec leurs hydrogènes, et au bout le groupe -COOH : l'acide éthanoïque." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : c'est toujours une chaîne de deux carbones" },
        { id: "b", texte: "Non : le groupe change sa famille" },
        { id: "c", texte: "Ça dépend de la longueur de la chaîne" },
      ],
      bonne: "b",
      relectures: {
        a: "La chaîne est la même, mais c'est le groupe qui agit : avec -OH, l'éthanol, un alcool ; avec -COOH, l'acide éthanoïque, celui du vinaigre. Rien à voir avec l'éthane.",
        b: "Gagné. Le groupe caractéristique fait la famille : -OH un alcool, -COOH un acide carboxylique, -NH₂ une amine. La chaîne porte, le groupe agit.",
        c: "La longueur change le nom (éthanol, propanol…), pas la famille : c'est le groupe qui la décide.",
      },
    },
    gestes: [
      {
        bouton: "Greffer un groupe",
        figure: lesMolecules({ mode: "groupes", x: 100, reglages: [{ cle: "groupe", nom: "Le groupe" }], alt: "L'atelier des groupes : une chaîne de deux carbones ; un réglage greffe un groupe au bout." }),
        texte: "Change le groupe : aucun (l'éthane), -OH (l'éthanol), -COOH (l'acide éthanoïque), -NH₂ (l'éthanamine). La chaîne ne bouge pas ; le nom et la famille changent avec le groupe. Le curseur, lui, allonge la chaîne.",
      },
      {
        bouton: "Le tableau des familles",
        figure: { type: "tableau", entetes: ["groupe", "famille", "nom en"], lignes: [["-OH", "alcool", "-ol"], ["-COOH", "acide", "acide …oïque"], ["-NH₂", "amine", "-amine"], ["C=O", "cétone, aldéhyde", "-one, -al"]], alt: "Un tableau. -OH : alcool, nom en -ol. -COOH : acide carboxylique, acide …oïque. -NH₂ : amine, -amine. C=O : cétone ou aldéhyde, -one ou -al." },
        texte: "La fin du nom dit le groupe : éthanol, acide éthanoïque, éthanamine. Le début dit toujours la longueur de la chaîne, comme pour les alcanes.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Fabrique l'acide du vinaigre : deux carbones, et le bon groupe au bout.",
        figure: lesMolecules({ mode: "groupes", reglages: [{ cle: "groupe", nom: "Le groupe" }], objectif: { corps: "c", mode: "arreter", mesure: [{ cle: "famille", min: 2, max: 2 }, { cle: "carbones", min: 2, max: 2 }] }, alt: "L'atelier des groupes : une chaîne d'un carbone, sans groupe." }),
        reussi: "Oui : l'acide éthanoïque, CH₃-COOH, l'acide acétique du vinaigre.",
        rate: "Il faut le groupe des acides, -COOH, et une chaîne de deux carbones (le compteur dit « éth- »).",
      },
      {
        type: "nombre",
        consigne: "Le propan-1-ol porte un groupe -OH. Combien de carbones a sa chaîne ?",
        attendu: 3,
        reussi: "Oui : prop-, trois carbones. Le -ol dit le groupe, -OH ; le prop- dit la longueur.",
        rate: "Le début du nom dit la longueur : méth- 1, éth- 2, prop- 3.",
      },
      {
        type: "choix",
        consigne: "CH₃-CH₂-NH₂ est :",
        reponses: [{ id: "a", texte: "Une amine" }, { id: "b", texte: "Un alcool" }, { id: "c", texte: "Un alcane" }],
        bonne: "a",
        relectures: {
          a: "Oui : le groupe -NH₂ fait une amine. Deux carbones : l'éthanamine.",
          b: "Un alcool porte -OH. Ici, c'est -NH₂ : une amine.",
          c: "Un alcane n'a que des carbones et des hydrogènes. Cette molécule porte un azote, dans un groupe -NH₂ : une amine.",
        },
      },
    ],
    mots: [
      { mot: "Le groupe caractéristique", texte: "Un petit groupe d'atomes greffé sur la chaîne, qui donne à la molécule sa famille et ses réactions." },
      { mot: "Les familles", texte: "-OH les alcools, -COOH les acides carboxyliques, -NH₂ les amines, C=O les cétones et les aldéhydes." },
    ],
  },
};
