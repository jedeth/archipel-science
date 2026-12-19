/*
  ÎLE « LES ESCALIERS » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ======================================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    escaliers1 « La suite logique »                : trouver la règle d'une suite ;
    escaliers2 « Toujours la même marche »         : reconnaître une suite arithmétique ;
    escaliers3 « L'écolier qui additionnait vite » : additionner les entiers de 1 à 100 ;
    escaliers4 « Le nénuphar »                     : sentir ce que veut dire doubler ;
    escaliers5 « Les lapins »                      : construire la suite de Fibonacci.
  Puis une étape du collège (14 décembre 2026) :
    escaliers6 « Toujours le même zoom »           : reconnaître une suite géométrique.

  Le fil de l'île : une suite est un escalier. Chaque nombre est une marche, haute comme
  lui, et l'on cherche comment on passe d'une marche à la suivante.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseurDeLAlgebre } from "../../../ateliers/mondes/algebre-et-hasard.js";

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const arrondi = (x) => Math.round(x * 10) / 10;

// Un escalier vu de côté : une marche par nombre, haute comme ce nombre, le nombre écrit
// dessous. Dans « valeurs », null est une marche inconnue (un « ? » rouge) et "" une marche
// qu'on ne montre pas. Les réglages :
//   ecarts : ce qu'on écrit au-dessus d'une marche (« +3 »), sa montée étant tracée en rouge ;
//   fortes : les rangs des marches à mettre en avant ;
//   noms   : une seconde ligne sous les nombres (« mois 1 ») ;
//   max    : le nombre qui donne l'échelle, pour que deux dessins de suite se ressemblent.
function escalier(valeurs, alt, { ecarts = [], fortes = [], noms = [], max = null } = {}) {
  const largeur = Math.min(46, Math.floor(300 / valeurs.length));
  const gauche = Math.round((320 - valeurs.length * largeur) / 2);
  const sol = 132;
  const sommet = max ?? Math.max(...valeurs.filter((valeur) => typeof valeur === "number"));
  const unite = (sol - 24) / sommet;
  let formes = "";
  let textes = "";
  valeurs.forEach((valeur, rang) => {
    const x = gauche + rang * largeur;
    const milieu = x + largeur / 2;
    if (typeof valeur === "number") {
      const haut = arrondi(sol - valeur * unite);
      formes += `<rect class="${fortes.includes(rang) ? "p" : "q"}" x="${x}" y="${haut}" width="${largeur}" height="${arrondi(sol - haut)}"/>`;
      textes += `<text class="gras" x="${milieu}" y="${sol + 17}" text-anchor="middle">${String(valeur).replace(".", ",")}</text>`;   // la virgule, pour escaliers6 (22,5)
      if (ecarts[rang]) {
        const avant = arrondi(sol - valeurs[rang - 1] * unite);
        if (avant !== haut) formes += `<line class="t t-rouge epais" x1="${x}" y1="${avant}" x2="${x}" y2="${haut}"/>`;
        textes += `<text class="gras rouge" x="${milieu}" y="${arrondi(haut - 6)}" text-anchor="middle">${ecarts[rang]}</text>`;
      }
    } else if (valeur === null) {
      textes += `<text class="gras rouge" x="${milieu}" y="${sol + 17}" text-anchor="middle">?</text>`;
    }
    if (noms[rang]) textes += `<text class="petit doux" x="${milieu}" y="${sol + 31}" text-anchor="middle">${noms[rang]}</text>`;
  });
  const sol_ = `<line class="t" x1="8" y1="${sol}" x2="312" y2="${sol}"/>`;
  return { type: "dessin", vue: [320, sol + (noms.length > 0 ? 40 : 26)], alt, svg: formes + sol_ + textes };
}

// Les noms des dix marches et des sept mois, pour la seconde ligne d'un escalier.
const DIX_MARCHES = ["1re", "2e", "3e", "4e", "5e", "6e", "7e", "8e", "9e", "10e"];
const SEPT_MOIS = [1, 2, 3, 4, 5, 6, 7].map((mois) => "mois " + mois);

// Les nombres de 1 à 10 sur une ligne, reliés deux par deux par des ponts : le premier avec
// le dernier, le deuxième avec l'avant-dernier, et ainsi de suite.
function pontsDeUnADix() {
  let svg = "";
  for (let rang = 0; rang < 5; rang++) {
    const x1 = 25 + rang * 30;
    const x2 = 25 + (9 - rang) * 30;
    svg += `<path class="t t-accent" d="M${x1} 104A${(x2 - x1) / 2} ${20 + (4 - rang) * 17} 0 0 1 ${x2} 104"/>`;
  }
  for (let nombre = 1; nombre <= 10; nombre++) {
    svg += `<text class="gras" x="${25 + (nombre - 1) * 30}" y="122" text-anchor="middle">${nombre}</text>`;
  }
  svg += `<text class="petit doux" x="160" y="140" text-anchor="middle">chaque pont relie deux nombres qui font 11</text>`;
  return {
    type: "dessin",
    vue: [320, 148],
    alt: "Les nombres de 1 à 10 sur une ligne. Cinq ponts les relient deux par deux : 1 avec 10, 2 avec 9, 3 avec 8, 4 avec 7, 5 avec 6.",
    svg,
  };
}

// Des étangs côte à côte, un par jour. La part couverte par le nénuphar est en vert.
// Chaque étang : { nom: "29e jour", part: 0.5, dit: "la moitié", point: true pour un nénuphar minuscule }.
function etangs(jours, alt) {
  const largeur = jours.length <= 2 ? 110 : 66;
  const ecart = jours.length <= 2 ? 30 : 10;
  const gauche = Math.round((320 - jours.length * largeur - (jours.length - 1) * ecart) / 2);
  let svg = "";
  jours.forEach((jour, rang) => {
    const x = gauche + rang * (largeur + ecart);
    svg += `<rect class="eau" x="${x}" y="12" width="${largeur}" height="70" rx="6"/>`;
    if (jour.part > 0) svg += `<rect class="vert" x="${x}" y="12" width="${arrondi(largeur * jour.part)}" height="70" rx="6"/>`;
    if (jour.point) svg += `<circle class="vert" cx="${x + 16}" cy="64" r="1.5"/>`;
    svg += `<text class="gras" x="${x + largeur / 2}" y="100" text-anchor="middle">${jour.nom}</text>`;
    if (jour.dit) svg += `<text class="petit doux" x="${x + largeur / 2}" y="114" text-anchor="middle">${jour.dit}</text>`;
  });
  return { type: "dessin", vue: [320, 124], alt, svg };
}

// ---- L'atelier de la première (P3, 19 décembre 2026) ---------------------------------------------
// Un mode d'algebre-et-hasard.js, branché sur le monde de l'île (src/ateliers/mondes/) ; le curseur part au
// cran « cran » de la glissière du bas (departDuCurseurDeLAlgebre le place).
function dansLAlgebre(monde, donnee, { cran = 0, nom, reglages, objectif, alt }) {
  const { x, y } = departDuCurseurDeLAlgebre(donnee, cran);
  const figure = { type: "atelier", monde, vue: [320, 280], [monde]: donnee, corps: [{ id: "c", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  escaliers1: {
    accroche: [
      "Sur les marches d'un escalier, quelqu'un a peint des nombres : 2, 5, 8, 11.",
      "La peinture de la cinquième marche s'est effacée.",
      "Quel nombre y était écrit ?",
    ],
    figure: escalier([2, 5, 8, 11, null], "Un escalier de cinq marches de plus en plus hautes. Sous les quatre premières : 2, 5, 8 et 11. La cinquième n'est pas dessinée : un point d'interrogation.", { max: 14 }),
    pari: {
      reponses: [
        { id: "a", texte: "12 : c'est le nombre qui vient après 11" },
        { id: "b", texte: "13 : il y a deux nombres entre deux marches" },
        { id: "c", texte: "14" },
      ],
      bonne: "c",
      relectures: {
        a: "12 vient après 11 quand on compte de 1 en 1. Mais sur cet escalier, on avance par sauts : de 2 à 5, de 5 à 8, de 8 à 11, toujours de 3. Après 11 vient 14.",
        b: "Entre 2 et 5, il y a bien deux nombres cachés : 3 et 4. Mais pour aller de 2 à 5, on avance de 3. Après 11, on avance encore de 3 : 12, 13, 14.",
        c: "Gagné. D'une marche à la suivante, on ajoute toujours 3. Après 11 vient 14.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer chaque montée",
        figure: escalier([2, 5, 8, 11, null], "Le même escalier. Chaque montée est tracée en rouge et marquée « +3 » : de 2 à 5, de 5 à 8, de 8 à 11.", { max: 14, ecarts: [null, "+3", "+3", "+3"] }),
        texte: "De 2 à 5, on monte de 3. De 5 à 8, encore de 3. De 8 à 11, toujours de 3. On tient la règle : pour passer d'un nombre au suivant, on ajoute 3.",
      },
      {
        bouton: "Monter une marche de plus",
        figure: escalier([2, 5, 8, 11, 14], "L'escalier complet : 2, 5, 8, 11 et une cinquième marche, plus foncée, qui vaut 14. Chaque montée est marquée « +3 ».", { max: 14, ecarts: [null, "+3", "+3", "+3", "+3"], fortes: [4] }),
        texte: "On applique la règle une fois de plus : 11 + 3 = 14. Le nombre effacé était 14.",
      },
    ],
    aRefaire: "Invente une suite de cinq nombres avec une règle secrète, et fais-la deviner à quelqu'un. Il doit donner le nombre suivant, et aussi dire ta règle.",
    defis: [
      {
        type: "nombre",
        consigne: "Voici une autre suite : 4, 9, 14, 19. Quel nombre vient ensuite ?",
        figure: escalier([4, 9, 14, 19, null], "Un escalier de cinq marches. Sous les quatre premières : 4, 9, 14 et 19. La cinquième est un point d'interrogation.", { max: 24 }),
        attendu: 24,
        reussi: "Oui. On ajoute 5 à chaque fois : 19 + 5 = 24.",
        rate: "Cherche d'abord de combien on avance pour passer de 4 à 9, puis de 9 à 14.",
        indices: {
          "20": "20 vient après 19 quand on compte de 1 en 1. Ici, on avance par sauts : regarde de combien on avance entre 4 et 9.",
          "5": "5, c'est la règle : on ajoute 5. La question demande le nombre suivant : ajoute 5 à 19.",
          "23": "Presque. De 4 à 9, on avance de 5, pas de 4 : recompte sur tes doigts.",
        },
      },
      {
        type: "nombre",
        consigne: "Cette suite descend : 40, 34, 28, 22. Quel nombre se cache sous le point rouge ?",
        figure: {
          type: "droite",
          de: 10,
          a: 42,
          pas: 2,
          etiquettes: 17,
          marques: [{ x: 40, texte: "40" }, { x: 34, texte: "34" }, { x: 28, texte: "28" }, { x: 22, texte: "22" }, { x: 16, texte: "?", classe: "rouge" }],
          sauts: [{ de: 40, a: 34 }, { de: 34, a: 28 }, { de: 28, a: 22 }],
          alt: "Une droite graduée de 2 en 2. Quatre points : 40, 34, 28, 22, reliés par trois sauts égaux vers la gauche. Un point rouge, plus à gauche, porte un point d'interrogation.",
        },
        attendu: 16,
        reussi: "Oui. Ici la règle est « on enlève 6 » : 22 − 6 = 16. Une règle peut aussi faire descendre.",
        rate: "Cherche ce qu'on enlève pour passer de 40 à 34, puis de 34 à 28.",
        indices: {
          "28": "Tu as ajouté 6. Regarde le sens : 40, 34, 28… les nombres descendent. Il faut enlever 6 à 22.",
          "21": "21 vient juste avant 22 quand on compte à l'envers. Mais ici on descend par sauts plus grands : de 40 à 34, combien ?",
          "6": "6, c'est ce qu'on enlève à chaque fois. La question demande le nombre suivant : enlève 6 à 22.",
        },
      },
      {
        type: "choix",
        consigne: "Voici une suite : 3, 6, 12, 24. Quelle règle marche d'un bout à l'autre ?",
        reponses: [
          { id: "a", texte: "On ajoute 3 à chaque fois" },
          { id: "b", texte: "On double à chaque fois" },
          { id: "c", texte: "On ajoute 6 à chaque fois" },
        ],
        bonne: "b",
        relectures: {
          a: "De 3 à 6, on ajoute bien 3. Mais essaie plus loin : 6 + 3 = 9, et la suite dit 12. Une règle doit marcher pour tous les passages, pas seulement pour le premier.",
          b: "Oui. 3 × 2 = 6, 6 × 2 = 12, 12 × 2 = 24. Une règle n'est pas toujours une addition : ici, on multiplie par 2.",
          c: "De 6 à 12, on ajoute bien 6. Mais de 3 à 6, on n'ajoute que 3, et de 12 à 24, on ajoute 12. Cherche une règle qui marche partout.",
        },
      },
    ],
    mots: [
      { mot: "Une suite", texte: "Des nombres rangés dans un ordre précis : un premier, un deuxième, un troisième… Par exemple 2, 5, 8, 11, 14." },
      { mot: "La règle", texte: "Ce qui fait passer d'un nombre au suivant. Pour 2, 5, 8, 11, la règle est « on ajoute 3 » : après 11 vient 14." },
      { mot: "Vérifier partout", texte: "Une règle se vérifie sur tous les passages, pas seulement sur le premier. Elle peut ajouter, enlever ou multiplier." },
    ],
  },

  // -------------------------------------------------------------------------------------
  escaliers2: {
    accroche: [
      "Un escalier de dix marches. Sur les cinq premières, on lit : 3, 5, 7, 9, 11.",
      "Les nombres des cinq marches suivantes sont cachés.",
      "Quel nombre est écrit sur la dixième marche ?",
    ],
    figure: escalier([3, 5, 7, 9, 11, "", "", "", "", null], "Un escalier de dix marches. Les cinq premières sont dessinées, avec leurs nombres : 3, 5, 7, 9, 11. Les suivantes manquent. Sous la dixième, un point d'interrogation.", { max: 21, noms: DIX_MARCHES }),
    pari: {
      reponses: [
        { id: "a", texte: "21" },
        { id: "b", texte: "22 : le double de la cinquième marche" },
        { id: "c", texte: "23 : on ajoute dix fois 2 à 3" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. De la première marche à la dixième, on monte 9 fois de 2 : 3 + 18 = 21.",
        b: "Doubler le numéro de la marche ne double pas le nombre écrit dessus. De la cinquième à la dixième, on monte 5 fois de 2 : 11 + 10 = 21.",
        c: "Tu as monté dix fois. Mais sur la première marche, on n'a encore rien monté : on y lit déjà 3. Jusqu'à la dixième, il reste 9 montées : 3 + 9 × 2 = 21.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer chaque montée",
        figure: escalier([3, 5, 7, 9, 11], "Les cinq premières marches : 3, 5, 7, 9, 11. Chaque montée est tracée en rouge et marquée « +2 ».", { ecarts: [null, "+2", "+2", "+2", "+2"] }),
        texte: "D'une marche à la suivante, on ajoute 2. Toujours 2, jamais plus, jamais moins : toutes les marches ont la même hauteur.",
      },
      {
        bouton: "Compter les montées",
        figure: {
          type: "tableau",
          entetes: ["Marche", "Montées de 2", "Nombre"],
          lignes: [["1re", "0", "3"], ["2e", "1", "5"], ["3e", "2", "7"], ["4e", "3", "9"], ["10e", "9", "?"]],
          surligner: [[4, 1]],
          alt: "Un tableau. Marche 1 : aucune montée, nombre 3. Marche 2 : une montée, 5. Marche 3 : deux montées, 7. Marche 4 : trois montées, 9. Marche 10 : neuf montées.",
        },
        texte: "Sur la 1re marche, on n'a encore rien monté. Sur la 2e, on a monté une fois. Sur la 3e, deux fois. Toujours une montée de moins que le numéro de la marche. Pour la 10e : 9 montées.",
      },
      {
        bouton: "Monter d'un seul coup",
        figure: escalier([3, 5, 7, 9, 11, 13, 15, 17, 19, 21], "L'escalier complet, dix marches : 3, 5, 7, 9, 11, 13, 15, 17, 19 et 21. La dixième est plus foncée.", { max: 21, noms: DIX_MARCHES, fortes: [9] }),
        texte: "9 montées de 2, cela fait 18. On part de 3 : 3 + 9 × 2 = 21. Pas besoin de monter les marches une à une.",
      },
    ],
    aRefaire: "Aligne dix objets en file, à égale distance les uns des autres : des cubes, des cailloux, des crayons. Compte les objets, puis les espaces entre eux. Lequel des deux nombres est le plus petit ?",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les suites où l'on ajoute toujours le même nombre.",
        elements: [
          { id: "a", texte: "4, 8, 12, 16" },
          { id: "b", texte: "1, 2, 4, 8" },
          { id: "c", texte: "10, 20, 30, 40" },
          { id: "d", texte: "1, 3, 6, 10" },
          { id: "e", texte: "7, 9, 11, 13" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : on ajoute toujours 4, toujours 10, toujours 2. Dans 1, 2, 4, 8, les montées grandissent : 1, puis 2, puis 4. Dans 1, 3, 6, 10 aussi : 2, puis 3, puis 4.",
        rate: "Pour chaque suite, mesure toutes les montées, pas seulement la première. Si l'une d'elles est différente des autres, ne coche pas.",
      },
      {
        type: "nombre",
        consigne: "Un escalier part de 5 et monte de 4 à chaque marche : 5, 9, 13… Quel nombre est écrit sur la 6e marche ?",
        attendu: 25,
        reussi: "Oui. Pour arriver à la 6e marche, on monte 5 fois : 5 + 5 × 4 = 25.",
        rate: "Combien de montées entre la 1re marche et la 6e ? Compte-les, puis ajoute-les au nombre de départ.",
        indices: {
          "29": "Tu as monté 6 fois. Sur la 1re marche, on est déjà à 5 sans avoir monté : jusqu'à la 6e, il n'y a que 5 montées.",
          "24": "6 × 4 = 24 : tu as oublié le nombre de départ, 5. Et jusqu'à la 6e marche, il n'y a que 5 montées.",
          "20": "5 montées de 4 font bien 20. Il reste à les ajouter au nombre de départ, 5.",
        },
      },
      {
        type: "nombre",
        consigne: "Une suite commence ainsi : 10, 15, 20, 25. Son 4e nombre est 25. Quel est son 8e nombre ?",
        attendu: 45,
        reussi: "Oui : 45. Du 1er au 8e nombre, on monte 7 fois de 5 : 10 + 35 = 45. Ce n'est pas le double de 25.",
        rate: "Du 4e nombre au 8e, combien de montées de 5 ? Pars de 25 et monte-les une à une.",
        indices: {
          "50": "50 est le double de 25, et c'est aussi 10 + 8 × 5. Les deux idées trompent : du 4e au 8e nombre, on ne monte que 4 fois de 5.",
          "40": "40, c'est 8 × 5. Mais la suite ne part pas de 0 : elle part de 10, et jusqu'au 8e nombre on monte 7 fois de 5.",
        },
      },
    ],
    mots: [
      { mot: "Suite arithmétique", texte: "Une suite où l'on ajoute toujours le même nombre pour passer au suivant. En partant de 3 et en montant de 2 : 3, 5, 7, 9, 11." },
      { mot: "La raison", texte: "Le nombre qu'on ajoute à chaque fois : la hauteur de la marche. Pour 3, 5, 7, 9, 11, la raison est 2." },
      { mot: "Une montée de moins", texte: "Pour aller de la 1re marche à la 10e, on monte 9 fois, pas 10. La dixième marche vaut 3 + 9 × 2 = 21." },
    ],
  },

  // -------------------------------------------------------------------------------------
  escaliers3: {
    accroche: [
      "Au tableau, une addition très longue : 1 + 2 + 3 + 4, et ainsi de suite jusqu'à 100.",
      "Un écolier donne le total presque tout de suite, sans calculatrice.",
      "À ton avis, combien vaut ce total ?",
    ],
    figure: {
      type: "dessin",
      vue: [260, 60],
      alt: "Un tableau noir où est écrit : 1 + 2 + 3 + 4 + … + 99 + 100 = ?",
      svg: `
        <rect class="e" x="6" y="6" width="248" height="48" rx="6"/>
        <text class="gras blanc" x="130" y="35" text-anchor="middle">1 + 2 + 3 + 4 + … + 99 + 100 = ?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Environ 1 000" },
        { id: "b", texte: "5 050" },
        { id: "c", texte: "10 000 : cent nombres qui vont jusqu'à 100" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est bien plus. Rien que les dix derniers nombres, de 91 à 100, font déjà presque 1 000. Le total est 5 050.",
        b: "Gagné : 5 050. Et pour le trouver, pas besoin d'additionner les cent nombres un par un.",
        c: "10 000, ce serait cent fois le nombre 100. Mais presque tous les nombres de l'addition sont plus petits que 100 : 1, 2, 3… Le total est à peu près la moitié : 5 050.",
      },
    },
    gestes: [
      {
        bouton: "Essayer d'abord de 1 à 10",
        figure: pontsDeUnADix(),
        texte: "On marie le premier nombre avec le dernier : 1 + 10 = 11. Puis le deuxième avec l'avant-dernier : 2 + 9 = 11. Encore 11 pour 3 + 8, 4 + 7 et 5 + 6. Cinq paires de 11 : le total est 5 × 11 = 55.",
      },
      {
        bouton: "Faire pareil jusqu'à 100",
        figure: {
          type: "tableau",
          entetes: ["La paire", "Elle vaut"],
          lignes: [["1 + 100", "101"], ["2 + 99", "101"], ["3 + 98", "101"], ["…", "…"], ["50 + 51", "101"]],
          alt: "Un tableau de paires : 1 + 100, 2 + 99, 3 + 98, et ainsi de suite jusqu'à 50 + 51. Chaque paire vaut 101.",
        },
        texte: "1 + 100 = 101. 2 + 99 = 101. 3 + 98 = 101. Chaque paire vaut 101, jusqu'à la dernière, 50 + 51. Avec 100 nombres, on fait 50 paires.",
      },
      {
        bouton: "Compter les paires",
        figure: null,
        texte: "Cinquante paires qui valent chacune 101 : 50 × 101 = 5 050. Une seule multiplication remplace toute l'addition.",
      },
    ],
    aRefaire: "Additionne les nombres de 1 à 10 dans l'ordre, un par un. Puis recommence avec les paires. Trouves-tu 55 les deux fois ? Laquelle des deux façons est la plus rapide ?",
    defis: [
      {
        type: "choix",
        consigne: "Tu veux additionner vite les nombres de 1 à 8 : 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8. Avec quel nombre maries-tu le 3 ?",
        reponses: [
          { id: "a", texte: "Avec le 6" },
          { id: "b", texte: "Avec le 5" },
          { id: "c", texte: "Avec le 4" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. 1 + 8 = 9, 2 + 7 = 9, 3 + 6 = 9, 4 + 5 = 9 : toutes les paires valent 9. Quatre paires de 9, cela fait 36.",
          b: "3 + 5 = 8. Mais la première paire, 1 + 8, vaut 9. Il faut que toutes les paires aient le même total.",
          c: "3 et 4 sont voisins, mais 3 + 4 = 7, alors que 1 + 8 = 9. Marie plutôt le 3 avec un nombre de l'autre bout.",
        },
      },
      {
        type: "nombre",
        consigne: "Additionne tous les nombres de 1 à 20, en faisant des paires. Quel est le total ?",
        attendu: 210,
        reussi: "Oui. 1 + 20 = 21, 2 + 19 = 21… Avec 20 nombres, on fait 10 paires : 10 × 21 = 210.",
        rate: "Marie le premier avec le dernier : combien vaut cette paire ? Puis compte combien de paires on peut faire avec 20 nombres.",
        indices: {
          "420": "Tu as compté 20 paires. Mais chaque paire prend deux nombres : avec 20 nombres, on ne fait que 10 paires.",
          "21": "21, c'est ce que vaut une paire : 1 + 20. Il reste à compter les paires, puis à multiplier.",
          "200": "Chaque paire vaut 1 + 20 = 21, pas 20. Et il y a 10 paires.",
        },
      },
      {
        type: "nombre",
        consigne: "Additionne tous les nombres de 1 à 9, en faisant des paires. Quel est le total ?",
        attendu: 45,
        reussi: "Oui : 45. Quatre paires de 10 (1 + 9, 2 + 8, 3 + 7, 4 + 6), et le 5 reste seul au milieu : 40 + 5 = 45.",
        rate: "Fais tes paires en partant des deux bouts : 1 + 9, 2 + 8… Regarde bien si chaque nombre trouve un partenaire.",
        indices: {
          "50": "Tu as compté 5 paires de 10. Mais avec 9 nombres, on ne fait que 4 paires : le 5, au milieu, reste tout seul. Il ne compte qu'une fois.",
          "40": "Les 4 paires de 10 sont bonnes. Mais un nombre est resté sans partenaire, au milieu : il faut l'ajouter aussi.",
        },
      },
    ],
    mots: [
      { mot: "La somme", texte: "Le résultat d'une addition. La somme des nombres de 1 à 100 vaut 5 050." },
      { mot: "Les paires", texte: "On marie le premier nombre avec le dernier, le deuxième avec l'avant-dernier… 1 + 100, 2 + 99, 3 + 98 : chaque paire vaut 101." },
      { mot: "Compter les paires", texte: "Cinquante paires qui valent chacune 101, cela fait 50 × 101 = 5 050. Une multiplication remplace toute l'addition." },
    ],
  },

  // -------------------------------------------------------------------------------------
  escaliers4: {
    accroche: [
      "Sur un étang pousse un nénuphar. Chaque jour, la surface qu'il couvre double.",
      "Le 30e jour, il couvre l'étang tout entier.",
      "Quel jour couvrait-il la moitié de l'étang ?",
    ],
    figure: etangs([{ nom: "30e jour", part: 1 }], "Un étang entièrement vert, couvert par le nénuphar. Dessous : 30e jour."),
    pari: {
      reponses: [
        { id: "a", texte: "Le 15e jour" },
        { id: "b", texte: "Le 25e jour" },
        { id: "c", texte: "Le 29e jour" },
      ],
      bonne: "c",
      relectures: {
        a: "15 est la moitié de 30, c'est vrai. Mais le nénuphar ne grandit pas de la même quantité chaque jour : il double. Pour passer de la moitié à tout, il lui suffit d'un jour. C'était le 29e.",
        b: "Plus près, mais pas encore. Puisqu'il double en un jour, il lui suffit d'un seul jour pour passer de la moitié à tout. La moitié, c'était la veille : le 29e jour.",
        c: "Gagné. Doubler la moitié, c'est obtenir le tout. Le nénuphar couvrait donc la moitié de l'étang la veille : le 29e jour.",
      },
    },
    gestes: [
      {
        bouton: "Reculer d'un jour",
        figure: etangs([{ nom: "29e jour", part: 0.5, dit: "la moitié" }, { nom: "30e jour", part: 1, dit: "tout" }], "Deux étangs. Le 29e jour, la moitié est verte. Le 30e jour, tout est vert."),
        texte: "Avancer d'un jour, c'est doubler. Alors reculer d'un jour, c'est couper en deux. La veille du 30e jour, le nénuphar couvrait la moitié de l'étang. C'était le 29e jour.",
      },
      {
        bouton: "Reculer encore",
        figure: etangs(
          [{ nom: "27e jour", part: 0.125, dit: "un huitième" }, { nom: "28e jour", part: 0.25, dit: "un quart" }, { nom: "29e jour", part: 0.5, dit: "la moitié" }, { nom: "30e jour", part: 1, dit: "tout" }],
          "Quatre étangs. Le 27e jour, un huitième est vert. Le 28e, un quart. Le 29e, la moitié. Le 30e, tout.",
        ),
        texte: "Le 28e jour : un quart de l'étang. Le 27e : un huitième. Trois jours avant la fin, presque tout l'étang est encore libre.",
      },
      {
        bouton: "Retourner au 15e jour",
        figure: etangs([{ nom: "15e jour", part: 0, point: true }], "Un étang bleu, presque vide : le nénuphar n'est qu'un point vert minuscule. Dessous : 15e jour."),
        texte: "Du 15e au 30e jour, le nénuphar doit encore doubler 15 fois. Le 15e jour, il couvre bien moins d'un millième de l'étang : on le voit à peine.",
      },
    ],
    aRefaire: "Plie une feuille de papier en deux, puis encore en deux, et encore. Compte les épaisseurs à chaque pliage : 2, 4, 8… Au bout de combien de pliages n'y arrives-tu plus ?",
    defis: [
      {
        type: "nombre",
        consigne: "Sur une mare, des lentilles d'eau couvrent chaque jour deux fois plus de surface que la veille. Le 12e jour, elles couvrent toute la mare. Quel jour en couvraient-elles le quart ?",
        attendu: 10,
        reussi: "Oui. La moitié la veille, le 11e jour. Le quart encore un jour avant : le 10e jour.",
        rate: "Recule un jour à la fois. Chaque jour en arrière, la surface est coupée en deux.",
        indices: {
          "3": "12 divisé par 4 fait 3. Mais les lentilles ne grandissent pas de la même quantité chaque jour : elles doublent. Recule plutôt jour par jour, depuis le 12e.",
          "11": "Le 11e jour, la veille, c'est la moitié de la mare. Pour le quart, il faut reculer encore d'un jour.",
          "9": "Tu as reculé d'un jour de trop : le 9e jour, c'est un huitième. Le quart, c'est la moitié de la moitié.",
          "6": "6 est la moitié de 12. Mais ici, ce n'est pas le temps qu'on coupe en deux : chaque jour en arrière coupe la surface en deux.",
        },
      },
      {
        type: "ranger",
        consigne: "Plier une feuille en deux double le nombre d'épaisseurs. Toutes les feuilles sont les mêmes. Range du moins épais au plus épais.",
        elements: [
          { id: "a", texte: "Une pile de 20 feuilles" },
          { id: "b", texte: "1 feuille pliée en deux 6 fois de suite" },
          { id: "c", texte: "1 feuille pliée en deux 4 fois de suite" },
          { id: "d", texte: "1 feuille pliée en deux 5 fois de suite" },
        ],
        ordre: ["c", "a", "d", "b"],
        reussi: "Oui. 4 pliages : 16 épaisseurs. La pile : 20. 5 pliages : 32. 6 pliages : 64. Un seul pliage de plus, et la feuille pliée dépasse la pile.",
        rate: "Compte les épaisseurs en doublant à chaque pliage : 2, 4, 8… Puis compare avec la pile de 20 feuilles.",
      },
      {
        type: "choix",
        consigne: "Dans un bassin, un nénuphar double chaque jour et couvre tout le bassin le 20e jour. On recommence avec deux nénuphars dès le premier jour. Quel jour le bassin est-il couvert ?",
        reponses: [
          { id: "a", texte: "Le 10e jour : deux fois plus vite" },
          { id: "b", texte: "Le 19e jour : un seul jour de gagné" },
          { id: "c", texte: "Le 20e jour : cela ne change rien" },
        ],
        bonne: "b",
        relectures: {
          a: "Deux nénuphars ne vont pas deux fois plus vite. Un nénuphar seul devient grand comme deux dès le lendemain : partir à deux, c'est seulement partir avec un jour d'avance.",
          b: "Oui. Un nénuphar seul devient grand comme deux dès le lendemain. Partir à deux, c'est donc avoir un jour d'avance, pas plus : le 19e jour.",
          c: "Cela change un peu : à tout moment, les deux nénuphars couvrent le double d'un seul. Ils ont donc un jour d'avance, et le bassin est couvert le 19e jour.",
        },
      },
    ],
    mots: [
      { mot: "Doubler", texte: "Multiplier par 2. Ce qui double chaque jour grandit ainsi : 1, 2, 4, 8, 16, 32…" },
      { mot: "La veille, la moitié", texte: "Ce qui double chaque jour était deux fois plus petit la veille. Le nénuphar couvre tout l'étang le 30e jour : il en couvrait la moitié le 29e." },
      { mot: "Tout se joue à la fin", texte: "Quand on double, on ne voit presque rien pendant longtemps. Puis les derniers jours suffisent à tout remplir." },
    ],
  },

  // -------------------------------------------------------------------------------------
  escaliers5: {
    accroche: [
      "Un couple de jeunes lapins arrive dans un enclos. Il lui faut un mois pour grandir. Ensuite, il a un couple de petits chaque mois.",
      "Les petits font pareil à leur tour. On compte les couples, mois après mois : 1, 1, 2, 3, 5, 8.",
      "Combien de couples y aura-t-il le mois suivant ?",
    ],
    figure: escalier([1, 1, 2, 3, 5, 8, null], "Un escalier de sept marches, une par mois. Sous les six premières : 1, 1, 2, 3, 5 et 8. Sous la septième, un point d'interrogation.", { max: 13, noms: SEPT_MOIS }),
    pari: {
      reponses: [
        { id: "a", texte: "11 : on ajoute 3, comme la dernière fois" },
        { id: "b", texte: "13" },
        { id: "c", texte: "16 : le nombre de couples double" },
      ],
      bonne: "b",
      relectures: {
        a: "De 5 à 8, on a bien ajouté 3. Mais regarde avant : on avait ajouté 1, puis 2. Ce qu'on ajoute change chaque mois. Cette fois, on ajoute 5 : il y aura 13 couples.",
        b: "Gagné : 13. Pour trouver un nombre de cette suite, on additionne les deux qui le précèdent : 5 + 8 = 13.",
        c: "Si tout doublait, on aurait 1, 2, 4, 8, 16. Mais tous les couples n'ont pas de petits : les plus jeunes doivent d'abord grandir. Il y aura 13 couples, pas 16.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer chaque montée",
        figure: escalier([1, 1, 2, 3, 5, 8, null], "Le même escalier. Au-dessus des marches, les montées en rouge : +0, +1, +1, +2, +3.", { max: 13, noms: SEPT_MOIS, ecarts: [null, "+0", "+1", "+1", "+2", "+3"] }),
        texte: "Les montées ne sont pas égales : 0, 1, 1, 2, 3. Regarde de près. Pour monter à 8, on a ajouté 3 à 5 : et 3 est le nombre juste avant 5. Pour monter à 5, on a ajouté 2 à 3 : et 2 est juste avant 3.",
      },
      {
        bouton: "Additionner les deux derniers",
        figure: {
          type: "tableau",
          entetes: ["Les deux d'avant", "Le suivant"],
          lignes: [["1 + 1", "2"], ["1 + 2", "3"], ["2 + 3", "5"], ["3 + 5", "8"], ["5 + 8", "13"]],
          surligner: [[4, 1]],
          alt: "Un tableau : 1 + 1 donne 2, 1 + 2 donne 3, 2 + 3 donne 5, 3 + 5 donne 8, et 5 + 8 donne 13.",
        },
        texte: "Chaque nombre est la somme des deux qui le précèdent. Le mois suivant : 5 + 8 = 13 couples.",
      },
      {
        bouton: "Retourner voir les lapins",
        figure: escalier([1, 1, 2, 3, 5, 8, 13], "L'escalier complet, sept mois : 1, 1, 2, 3, 5, 8 et 13. La marche du septième mois est plus foncée.", { max: 13, noms: SEPT_MOIS, fortes: [6] }),
        texte: "Pourquoi cette règle ? Le 7e mois, les 8 couples du 6e mois sont toujours là. Et les 5 couples déjà présents le 5e mois sont assez grands : chacun a un couple de petits. 8 + 5 = 13. (Dans ce problème, aucun lapin ne meurt.)",
      },
    ],
    aRefaire: "Écris les douze premiers nombres de cette suite, sans calculatrice. Le douzième doit être 144 : sinon, cherche l'addition qui a glissé.",
    defis: [
      {
        type: "nombre",
        consigne: "La suite continue : 1, 1, 2, 3, 5, 8, 13, 21. Quel nombre vient ensuite ?",
        attendu: 34,
        reussi: "Oui : 13 + 21 = 34.",
        rate: "Additionne les deux derniers nombres de la liste.",
        indices: {
          "29": "Tu as ajouté 8, comme au passage d'avant. Mais ce qu'on ajoute change à chaque fois : cette fois, c'est 13.",
          "42": "Tu as doublé 21. Dans cette suite, on ne double pas : on additionne les deux derniers nombres.",
        },
      },
      {
        type: "nombre",
        consigne: "On garde la même règle, mais on part de 2 et de 5 : 2, 5, 7, 12, 19. Quel nombre vient ensuite ?",
        attendu: 31,
        reussi: "Oui : 12 + 19 = 31. La règle est la même, seuls les deux premiers nombres ont changé.",
        rate: "Vérifie la règle sur cette liste : 2 + 5 = 7, 5 + 7 = 12… Puis applique-la une fois de plus.",
        indices: {
          "26": "Tu as ajouté 7, comme au passage d'avant. Ici, on additionne les deux derniers nombres : 12 et 19.",
          "38": "Tu as doublé 19. La règle n'est pas de doubler, mais d'additionner les deux derniers nombres.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les listes où chaque nombre, à partir du troisième, est la somme des deux qui le précèdent.",
        elements: [
          { id: "a", texte: "2, 2, 4, 6, 10" },
          { id: "b", texte: "1, 2, 4, 8, 16" },
          { id: "c", texte: "3, 1, 4, 5, 9" },
          { id: "d", texte: "1, 3, 5, 7, 9" },
          { id: "e", texte: "5, 5, 10, 15, 25" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. 1, 2, 4, 8, 16 double à chaque fois, et 1, 3, 5, 7, 9 ajoute toujours 2 : ce sont d'autres règles. Et 3, 1, 4, 5, 9 est bonne, même si elle commence par descendre.",
        rate: "Vérifie chaque liste nombre par nombre : le troisième est-il la somme des deux premiers ? Et le suivant, la somme des deux d'avant ? Une liste qui monte vite n'est pas forcément la bonne.",
      },
    ],
    mots: [
      { mot: "Suite de Fibonacci", texte: "La suite 1, 1, 2, 3, 5, 8, 13, 21… Elle est née en 1202 d'un problème de lapins qui se multiplient." },
      { mot: "La somme des deux précédents", texte: "La règle de cette suite : chaque nombre s'obtient en additionnant les deux qui sont juste avant lui. 8 + 13 = 21." },
      { mot: "Même règle, autre départ", texte: "Avec la même règle et deux autres nombres pour commencer, on fabrique une suite différente : 2, 5, 7, 12, 19, 31…" },
    ],
  },
  // ---- Étape 6 (collège, 14 décembre 2026) : la suite géométrique --------------------------------
  // Les nombres : 10 cm à 150 %, puis 15 ; 22,5 ; 33,75 cm. Deux copies de suite : × 2,25. La feuille
  // de 0,1 mm pliée n fois : 0,1 × 2ⁿ mm, soit 10,24 cm au 10e pli, 104,86 m au 20e, 107,4 km au 30e,
  // 439 805 km au 42e (la Lune est à 384 400 km en moyenne). Le record, douze plis et 1 200 m de papier
  // toilette, est celui de la carte.
  escaliers6: {
    accroche: [
      "Une photocopieuse réglée sur 150 %. Tu copies un trait de 10 cm : la copie mesure 15 cm.",
      "Puis tu copies la copie, puis la copie de la copie, toujours à 150 %.",
      "De combien le trait grandit-il à chaque copie ?",
    ],
    figure: escalier([10, 15, null], "Deux marches et une inconnue : le trait de 10 cm, la copie de 15 cm, puis la copie de la copie, marquée d'un point d'interrogation.", { noms: ["le trait", "copie 1", "copie 2"], max: 33.75 }),
    pari: {
      reponses: [
        { id: "a", texte: "De plus en plus : chaque copie fait 1,5 fois la précédente" },
        { id: "b", texte: "De 5 cm à chaque fois, comme la première" },
        { id: "c", texte: "De moins en moins : la copie s'approche d'une limite" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. 150 %, c'est × 1,5 : 15 × 1,5 = 22,5 cm. Le trait gagne 7,5 cm cette fois, puis 11,25 cm à la copie suivante. La marche change, le zoom reste.",
        b: "La machine ne sait pas qu'elle a ajouté 5 cm : elle agrandit ce qu'on lui donne, à 150 %. 15 × 1,5 = 22,5 cm : le trait gagne 7,5 cm, plus que 5.",
        c: "La machine agrandit toujours de la même façon ce qu'on lui donne : 150 % de 15 cm, c'est 22,5 cm. Plus le trait est long, plus il gagne.",
      },
    },
    gestes: [
      {
        bouton: "Copier trois fois",
        figure: escalier([10, 15, 22.5, 33.75], "Quatre marches : 10, 15, 22,5 et 33,75 cm. Au-dessus des montées, en rouge : + 5, + 7,5, + 11,25.", { ecarts: ["", "+ 5", "+ 7,5", "+ 11,25"], noms: ["le trait", "copie 1", "copie 2", "copie 3"], max: 33.75 }),
        texte: "10, puis 15, puis 22,5, puis 33,75 cm. La marche grandit : + 5, puis + 7,5, puis + 11,25. Ce n'est pas une suite arithmétique, comme à l'étape 2 : on n'ajoute pas toujours la même chose.",
      },
      {
        bouton: "Chercher ce qui ne change pas",
        figure: escalier([10, 15, 22.5, 33.75], "Les mêmes quatre marches. Au-dessus de chaque montée, en rouge, la même inscription : × 1,5.", { ecarts: ["", "× 1,5", "× 1,5", "× 1,5"], noms: ["le trait", "copie 1", "copie 2", "copie 3"], fortes: [1, 2, 3], max: 33.75 }),
        texte: "À chaque copie, on multiplie par 1,5 : c'est toujours le même zoom. Une suite où l'on passe d'un terme au suivant en multipliant par le même nombre est une suite géométrique ; ce nombre, ici 1,5, est sa raison.",
      },
      {
        bouton: "Plier une feuille",
        figure: {
          type: "tableau",
          entetes: ["les plis", "l'épaisseur"],
          lignes: [["0", "0,1 mm"], ["1", "0,2 mm"], ["2", "0,4 mm"], ["10", "10,24 cm"], ["20", "105 m"], ["30", "107 km"], ["42", "440 000 km"]],
          surligner: [[6, 1]],
          alt: "Un tableau. Une feuille de 0,1 mm. Un pli : 0,2 mm. Deux : 0,4 mm. Dix : 10,24 cm. Vingt : 105 m. Trente : 107 km. Quarante-deux : 440 000 km.",
        },
        texte: "Une feuille de 0,1 mm, pliée en deux : 0,2 mm, puis 0,4. Raison 2. Au 10e pli, 10 cm ; au 20e, 105 m ; au 42e, 440 000 km, au-delà de la Lune. Le record du monde est de douze plis, avec un rouleau de papier toilette de 1 200 m.",
      },
    ],
    aRefaire: "Plie une feuille de papier en deux, puis encore en deux, autant de fois que tu peux. Combien de plis ? Mesure l'épaisseur à la règle, puis calcule 0,1 mm multiplié par 2 autant de fois que de plis. Les deux nombres se ressemblent-ils ?",
    defis: [
      {
        type: "choix",
        consigne: "Laquelle de ces suites est géométrique ?",
        reponses: [
          { id: "a", texte: "2, 5, 8, 11, 14" },
          { id: "b", texte: "1, 4, 9, 16, 25" },
          { id: "c", texte: "3, 6, 12, 24, 48" },
        ],
        bonne: "c",
        relectures: {
          a: "Ici, on ajoute 3 à chaque fois : la marche est toujours la même, c'est une suite arithmétique. Une suite géométrique multiplie toujours par le même nombre.",
          b: "Ce sont les carrés : 1², 2², 3²… On passe de 4 à 9 en multipliant par 2,25, puis de 9 à 16 par environ 1,78 : pas toujours le même zoom.",
          c: "Oui : on multiplie toujours par 2. 3, 6, 12, 24, 48 : une suite géométrique de raison 2.",
        },
      },
      {
        type: "nombre",
        consigne: "Une suite géométrique commence à 3, et sa raison est 2. Quel est son 6e terme ?",
        attendu: 96,
        reussi: "Oui : 3, 6, 12, 24, 48, 96. Du 1er au 6e terme, cinq multiplications par 2 : 3 × 2⁵ = 96.",
        rate: "Écris les termes un par un, en multipliant par 2 à chaque fois, jusqu'au sixième.",
        indices: {
          "13": "Tu as ajouté 2 à chaque fois. Dans une suite géométrique, on multiplie par la raison.",
          "48": "C'est le 5e terme. Encore une fois × 2.",
          "192": "Tu as compté un terme de trop : le 1er terme est 3, il n'y a que cinq multiplications jusqu'au 6e.",
          "18": "3 × 6, c'est multiplier par le rang. Ici, on multiplie par 2 à chaque terme.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Tu fais deux copies de suite à 150 %. Par combien le trait de départ a-t-il été multiplié ?",
        reponses: [
          { id: "a", texte: "Par 3 : 150 % plus 150 %" },
          { id: "b", texte: "Par 2,25 : 1,5 × 1,5" },
          { id: "c", texte: "Par 2 : 150 % plus 50 %" },
        ],
        bonne: "b",
        relectures: {
          a: "Les zooms ne s'additionnent pas, ils se multiplient : la deuxième copie agrandit la première. 1,5 × 1,5 = 2,25 : 10 cm deviennent 22,5 cm, pas 30.",
          b: "Oui. Deux zooms de suite se multiplient : 1,5 × 1,5 = 2,25. 10 cm deviennent 22,5 cm.",
          c: "Les zooms se multiplient : la deuxième copie agrandit à 150 % la première, déjà agrandie. 1,5 × 1,5 = 2,25, donc 22,5 cm et non 20.",
        },
      },
    ],
    mots: [
      { mot: "Une suite géométrique", texte: "Une suite où l'on passe d'un terme au suivant en multipliant toujours par le même nombre : 3, 6, 12, 24. Toujours le même zoom." },
      { mot: "La raison", texte: "Le nombre par lequel on multiplie : 2 pour 3, 6, 12, 24 ; 1,5 pour la photocopieuse à 150 %." },
      { mot: "Le terme de rang n", texte: "Le premier terme multiplié n fois par la raison : uₙ = u₀ × qⁿ. Pour la feuille pliée n fois : 0,1 × 2ⁿ mm." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 9 (première, P3, 19 décembre 2026) : la suite définie par récurrence, mode « marches » du monde des réels.
  escaliers9: {
    accroche: [
      "Une seule recette pour fabriquer la marche suivante : coupe le nombre en deux, puis ajoute 3.",
      "Pars de 100 et applique-la vingt fois. Recommence en partant de 0.",
      "Où ces deux escaliers t'emmènent-ils ?",
    ],
    figure: dansLAlgebre("reels", { mode: "marches" }, { nom: "le rang n", alt: "Un repère : en bas, le rang n de 0 à 20 ; en hauteur, les termes. Le premier, 100, est posé. Une ligne violette marque la hauteur 6." }),
    pari: {
      reponses: [
        { id: "a", texte: "Vers 6, tous les deux : l'un descend, l'autre monte" },
        { id: "b", texte: "Le premier tombe vers 0, le second reste à 0" },
        { id: "c", texte: "Ils montent sans fin : on ajoute 3 à chaque fois" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. De 100 : 53, 29,5, 17,75… De 0 : 3, 4,5, 5,25… Les deux s'approchent de 6, le seul nombre que la recette ne change pas : 6 ÷ 2 + 3 = 6.",
        b: "Couper en deux ferait tomber vers 0, mais on ajoute 3 à chaque marche. De 0, on passe à 3, puis 4,5, puis 5,25 : l'escalier monte. Les deux s'approchent de 6, que la recette laisse en place.",
        c: "On ajoute 3, mais après avoir coupé en deux : au-dessus de 6, on perd plus qu'on ne gagne. De 100 : 53, 29,5, 17,75… Les deux escaliers s'approchent de 6 sans jamais l'atteindre.",
      },
    },
    gestes: [
      {
        bouton: "Monter l'escalier",
        figure: dansLAlgebre("reels", { mode: "marches", premier: 100 }, { nom: "le rang n", reglages: [{ cle: "premier", nom: "Le départ" }], alt: "Le repère des termes, avec un réglage du premier terme : 100, 0 ou 6. Chaque cran du curseur ajoute une marche." }),
        texte: "Avance le rang n : chaque terme se calcule avec le précédent, uₙ₊₁ = uₙ ÷ 2 + 3. C'est une suite définie par récurrence : pour connaître u₁₀, il faut passer par u₉. Change le départ : de 6, l'escalier reste à plat.",
      },
      {
        bouton: "Le point fixe",
        figure: dansLAlgebre("reels", { mode: "marches" }, { cran: 14, nom: "le rang n", alt: "L'escalier parti de 100, monté jusqu'au rang 14 : les marches se tassent contre la ligne violette du 6." }),
        texte: "Pourquoi 6 ? C'est le nombre que la recette laisse tel quel : ℓ = ℓ ÷ 2 + 3 donne ℓ = 6. Et l'écart à 6 est coupé en deux à chaque marche : 94, 47, 23,5… Au rang 14, il passe sous 0,01.",
      },
      {
        bouton: "Changer de recette",
        figure: dansLAlgebre("reels", { mode: "marches", recette: 1 }, { nom: "le rang n", reglages: [{ cle: "recette", nom: "La recette" }], alt: "Le repère des termes, avec un réglage de la recette : u ÷ 2 + 3, 2u − 6 ou 9 − u ÷ 2. Toutes les trois laissent 6 en place." }),
        texte: "Trois recettes, toutes avec 6 pour point fixe. 2u − 6 s'en éloigne : de 100, on passe à 194, puis 382. 9 − u ÷ 2 y va en sautant d'un côté à l'autre. Un point fixe ne suffit pas : il faut que la recette rapproche.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Pars de 100 avec la recette uₙ₊₁ = uₙ ÷ 2 + 3, et avance jusqu'à un terme à moins de 0,01 de 6.",
        figure: dansLAlgebre("reels", { mode: "marches" }, { nom: "le rang n", objectif: { corps: "c", mode: "arreter", mesure: { cle: "ecart", max: 0.01 } }, alt: "L'escalier de la recette u ÷ 2 + 3, parti de 100, au rang 0." }),
        reussi: "Oui : u₁₄ ≈ 6,0057. L'écart, 94 au départ, est divisé par deux à chaque marche : 94 ÷ 2¹⁴ ≈ 0,006. Au rang 13, il valait encore 0,011.",
        rate: "Avance le rang n jusqu'à ce que l'écart à 6, écrit par le compteur, passe sous 0,01.",
      },
      {
        type: "nombre",
        consigne: "Avec la recette uₙ₊₁ = 2uₙ − 6 et u₀ = 7, calcule u₃.",
        attendu: 14,
        reussi: "Oui : u₁ = 2 × 7 − 6 = 8, u₂ = 10, u₃ = 14. L'écart à 6 double à chaque marche : 1, 2, 4, 8. Cet escalier-là s'éloigne de son point fixe.",
        rate: "Applique la recette trois fois de suite, en partant de 7 : u₁ = 2 × 7 − 6, puis u₂ avec u₁, puis u₃ avec u₂.",
        indices: {
          "8": "8, c'est u₁. Encore deux marches : u₂ = 2 × 8 − 6 = 10, puis u₃.",
          "10": "10, c'est u₂. Encore une marche : u₃ = 2 × 10 − 6.",
          "50": "Tu as multiplié trois fois par 2 et retiré 6 une seule fois : la recette retire 6 à chaque marche.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève lit uₙ₊₁ = uₙ ÷ 2 + 3, avec u₀ = 100, et calcule u₂₀ = 20 ÷ 2 + 3 = 13. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : on remplace n par 20" },
          { id: "b", texte: "Non : la recette part du terme d'avant, pas du rang" },
          { id: "c", texte: "Non : il fallait calculer 19 ÷ 2 + 3" },
        ],
        bonne: "b",
        relectures: {
          a: "La recette ne prend pas le rang, elle prend le terme d'avant : u₂₀ = u₁₉ ÷ 2 + 3. Il faut monter les vingt marches depuis u₀ = 100, et on arrive tout près de 6, pas à 13.",
          b: "Oui. Dans uₙ₊₁ = uₙ ÷ 2 + 3, on divise le terme uₙ, pas le rang n. On monte les marches une à une depuis 100 : u₂₀ ≈ 6,0001.",
          c: "19 ÷ 2 + 3 confond encore le rang et le terme. La recette prend u₁₉, le terme d'avant, qui vaut environ 6,0002 : u₂₀ ≈ 6,0001.",
        },
      },
    ],
    mots: [
      { mot: "La suite par récurrence", texte: "Chaque terme se fabrique avec le précédent : uₙ₊₁ = f(uₙ), à partir d'un premier terme u₀. Pour aller loin, on monte les marches une à une." },
      { mot: "Le point fixe", texte: "Le nombre que la recette ne change pas : f(ℓ) = ℓ. Pour u ÷ 2 + 3, c'est 6. Si l'escalier converge, c'est vers un point fixe." },
      { mot: "Rapprocher ou éloigner", texte: "u ÷ 2 + 3 divise l'écart à 6 par deux, 2u − 6 le double. Le même point fixe, deux destins." },
    ],
  },
};
