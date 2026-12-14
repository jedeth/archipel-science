/*
  ÎLE « LA DOUZAINE DU CHIMISTE » : LES FICHES DES ÉTAPES DU COLLÈGE
  ==================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt), écrite le 14 décembre 2026
  parce qu'elle manquait au parcours de physique-chimie de la seconde (chapitre « La mole ») :
    douzaine1 « Compter en pesant » : compter des objets trop petits en les pesant.

  Le fil de l'île : on compte des vis, des grains de riz, puis des atomes, toujours de la même
  façon : on pèse un petit nombre, on pèse le tas, on divise. Le paquet d'atomes du chimiste
  s'appelle la mole. Les étapes suivantes, du lycée (le nombre d'Avogadro, la masse molaire, la
  concentration, les proportions d'une réaction), restent en construction.

  Les masses du riz (100 grains, environ 2,5 g) viennent de la carte ; celles des vis et des
  trombones sont des exemples, choisis pour des calculs justes.
  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Une balance de cuisine, autour de « x » : le socle, le plateau, l'écran qui affiche « masse ».
// « dessus » est ce qu'on a posé sur le plateau (du dessin).
function balance(x, masse, dessus) {
  return `<rect class="c" x="${x - 52}" y="118" width="104" height="34" rx="6"/><rect class="e" x="${x - 30}" y="126" width="60" height="18" rx="2"/>`
    + `<text class="blanc gras" x="${x}" y="140" text-anchor="middle">${masse}</text>`
    + `<ellipse class="q" cx="${x}" cy="112" rx="48" ry="7"/>` + dessus;
}
// Une vis couchée sur le plateau : une tête, une tige rayée, 16 points de long.
const vis = (x, y) => `<rect class="gris" x="${x}" y="${y - 3}" width="4" height="7"/><path class="t" d="M${x + 4} ${y}H${x + 16}M${x + 8} ${y - 2}V${y + 2}M${x + 12} ${y - 2}V${y + 2}"/>`;
// Les dix vis en pyramide : quatre, trois, deux, une.
const DIX_VIS = [[-40, 104], [-20, 104], [0, 104], [20, 104], [-30, 95], [-10, 95], [10, 95], [-20, 86], [0, 86], [-10, 77]];
const SAC = (x) => `<path class="q" d="M${x - 30} 106Q${x - 38} 60 ${x - 14} 48L${x - 8} 40H${x + 8}L${x + 14} 48Q${x + 38} 60 ${x + 30} 106Z"/><path class="t" d="M${x - 10} 44H${x + 10}"/>`;
const DEUX_BALANCES = {
  type: "dessin",
  vue: [300, 180],
  alt: "Deux balances de cuisine. Sur la première, dix vis : l'écran affiche 30 g. Sur la seconde, le sac plein de vis : 1 500 g.",
  svg: balance(80, "30 g", DIX_VIS.map(([dx, y]) => vis(80 + dx, y)).join("")) + balance(220, "1 500 g", SAC(220))
    + '<text x="80" y="172" text-anchor="middle">dix vis</text><text x="220" y="172" text-anchor="middle">le sac</text>',
};
// Un petit tas de poudre noire sur le plateau : du carbone.
const TAS_DE_CARBONE = {
  type: "dessin",
  vue: [300, 130],
  alt: "Une balance de cuisine, et sur son plateau un petit tas de poudre noire, du carbone : l'écran affiche 12 g. Un paquet d'atomes de carbone : une mole.",
  svg: '<g transform="translate(0 -50)">' + balance(150, "12 g", '<path class="e" d="M126 108Q150 78 174 108Z"/>')
    + '<text x="150" y="172" text-anchor="middle">une mole d\'atomes de carbone</text></g>',
};

export const ETAPES = {
  // ---- Étape 1 (collège, seconde) : compter en pesant ---------------------------------------
  douzaine1: {
    accroche: [
      "Un sac plein de vis, toutes pareilles. Tu dois savoir combien il y en a, et les compter une à une prendrait des heures.",
      "Sur la balance de cuisine, dix vis pèsent 30 g. Les vis du sac, sans le sac, pèsent 1 500 g.",
      "Combien y a-t-il de vis dans le sac ?",
    ],
    figure: DEUX_BALANCES,
    pari: {
      reponses: [
        { id: "a", texte: "50" },
        { id: "b", texte: "500" },
        { id: "c", texte: "45 000" },
      ],
      bonne: "b",
      relectures: {
        a: "50, c'est le nombre de paquets de dix vis : 1 500 ÷ 30. Chaque paquet compte dix vis : 50 × 10 = 500. Ou bien : une vis pèse 3 g, et 1 500 ÷ 3 = 500.",
        b: "Gagné. Une vis pèse 30 ÷ 10 = 3 g ; les vis du sac, 1 500 g : 1 500 ÷ 3 = 500 vis. Tu les as comptées sans en toucher une seule de plus. Ça marche parce qu'elles ont toutes la même masse.",
        c: "Tu as multiplié : 45 000 vis pèseraient bien plus que 1 500 g ! Pour savoir combien de fois 3 g tiennent dans 1 500 g, on divise : 1 500 ÷ 3 = 500.",
      },
    },
    gestes: [
      {
        bouton: "Peser une seule vis",
        figure: { type: "tableau", entetes: ["vis", "masse"], lignes: [["10", "30 g"], ["1", "3 g"], ["500", "1 500 g"]], surligner: [[2, 0]], alt: "Un tableau. 10 vis : 30 g. 1 vis : 3 g. 500 vis : 1 500 g." },
        texte: "Dix vis pèsent 30 g : une vis pèse 3 g. Les vis du sac pèsent 1 500 g : il y en a 1 500 ÷ 3 = 500. On pèse un petit nombre, on pèse le tas, on divise. Ça marche dès que tous les objets ont la même masse.",
      },
      {
        bouton: "Passer aux grains de riz",
        figure: { type: "tableau", entetes: ["grains de riz", "masse"], lignes: [["100", "environ 2,5 g"], ["environ 40 000", "1 000 g"]], surligner: [[1, 0]], alt: "Un tableau. 100 grains de riz : environ 2,5 g. Un paquet de 1 000 g : environ 40 000 grains." },
        texte: "Pareil avec le riz : 100 grains pèsent environ 2,5 g. Un paquet d'un kilo en contient environ 1 000 ÷ 2,5 × 100 = 40 000. Personne ne les a comptés : on a pesé.",
      },
      {
        bouton: "Passer aux atomes",
        figure: TAS_DE_CARBONE,
        texte: "Le chimiste ne peut ni voir ni compter ses atomes : trop petits, trop nombreux. Alors il pèse. Il connaît la masse d'un paquet d'atomes, toujours le même nombre, immense ; il pèse sa poudre et divise. Ce paquet s'appelle la mole : pour le carbone, il pèse environ 12 g.",
      },
    ],
    aRefaire: "Compte 200 grains de riz et pèse-les sur la balance de cuisine : autour de 5 g. Pèse ensuite le paquet entier, et calcule combien de grains il contient, sans en compter un de plus. Puis demande-toi pourquoi personne n'a jamais compté les grains de sucre d'une boîte.",
    defis: [
      {
        type: "nombre",
        consigne: "Une boîte de trombones tous pareils. Les trombones, sans la boîte, pèsent 120 g ; vingt d'entre eux pèsent 8 g. Combien y a-t-il de trombones ?",
        attendu: 300,
        unite: "trombones",
        reussi: "Oui : un trombone pèse 8 ÷ 20 = 0,4 g, et 120 ÷ 0,4 = 300. Ou bien : 120 g, c'est 15 fois 8 g, donc 15 paquets de vingt, 15 × 20 = 300.",
        rate: "Trouve d'abord la masse d'un seul trombone, puis combien de fois elle tient dans 120 g.",
        indices: {
          "15": "15, c'est le nombre de paquets de vingt trombones : 120 ÷ 8. Chaque paquet en compte vingt.",
          "6": "Tu as divisé 120 par 20. Ce sont vingt trombones qui pèsent 8 g, pas un seul : un trombone pèse 0,4 g.",
          "960": "Tu as multiplié. Pour savoir combien de trombones tiennent dans 120 g, on divise par la masse d'un seul.",
        },
      },
      {
        type: "choix",
        consigne: "Compter en pesant donne le nombre exact des vis d'un sac. Pourquoi pas celui des pommes d'un cageot ?",
        reponses: [
          { id: "a", texte: "Les pommes n'ont pas toutes la même masse" },
          { id: "b", texte: "Les pommes sont trop grosses pour la balance" },
          { id: "c", texte: "On peut : c'est pareil que les vis" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Une grosse pomme peut peser deux fois une petite : diviser la masse du cageot par celle d'une pomme ne donne qu'un nombre approché. Les vis, elles, sont toutes pareilles.",
          b: "Une balance assez grande pèserait le cageot. Le problème est ailleurs : les pommes n'ont pas toutes la même masse, alors diviser ne donne qu'un nombre approché.",
          c: "On obtiendrait seulement un nombre approché : une grosse pomme peut peser deux fois une petite. Compter en pesant ne tombe juste que si tous les objets ont la même masse.",
        },
      },
      {
        type: "nombre",
        consigne: "Le piège. Tu poses un bol vide sur la balance : 200 g. Tu y verses les vis du sac : la balance affiche 800 g. Une vis pèse 3 g. Combien de vis as-tu versées ?",
        attendu: 200,
        unite: "vis",
        reussi: "Oui : les vis pèsent 800 − 200 = 600 g, et 600 ÷ 3 = 200 vis. Sans enlever le bol, on en aurait trouvé près de 67 de trop.",
        rate: "La balance pèse tout ce qui est posé dessus : le bol compris.",
        indices: {
          "267": "Tu as divisé 800 g par 3, mais la balance pèse aussi le bol : enlève ses 200 g d'abord.",
          "266": "Tu as divisé 800 g par 3, mais la balance pèse aussi le bol : enlève ses 200 g d'abord.",
          "333": "Tu as ajouté le bol. Il faut l'enlever : la balance pèse le bol et les vis.",
        },
      },
    ],
    mots: [
      { mot: "Compter en pesant", texte: "Diviser la masse du tas par la masse d'un seul objet. Le nombre tombe juste si tous les objets ont la même masse." },
      { mot: "La mole", texte: "Le paquet d'atomes du chimiste : toujours le même nombre, immense. Une mole d'atomes de carbone pèse environ 12 g." },
    ],
  },
};
