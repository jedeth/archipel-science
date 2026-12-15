/*
  ÎLE « LA DOUZAINE DU CHIMISTE » : LES FICHES DES ÉTAPES DU COLLÈGE ET DU LYCÉE
  ==============================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt), écrite le 14 décembre 2026
  parce qu'elle manquait au parcours de physique-chimie de la seconde (chapitre « La mole ») :
    douzaine1 « Compter en pesant » : compter des objets trop petits en les pesant.
  Puis, le même jour, six étapes du lycée, dans un atelier neuf, le monde de la mole
  (src/ateliers/mondes/mole.js) :
    douzaine2 « Le paquet géant »      : du nombre d'entités à la quantité de matière ;
    douzaine3 « Le poids du paquet »   : la masse molaire, de la masse aux moles ;
    douzaine4 « Paquets par litre »    : la concentration en quantité de matière ;
    douzaine5 « La recette exacte »    : ajuster une équation, lire ses proportions ;
    douzaine6 « Le pain qui manque »   : le réactif limitant, ce qui reste ;
    douzaine9 « La couleur qui dose »  : doser par une gamme de teintes.
  La masse molaire et la concentration en mol/L (douzaine3, douzaine4) sont surtout du programme de
  première : leurs fiches suivent leur carte, sans se dire de seconde. douzaine7, douzaine8 et
  douzaine10 n'ont pas de carte : pas de fiche.

  Le fil de l'île : on compte des vis, des grains de riz, puis des atomes, toujours de la même
  façon : on pèse un petit nombre, on pèse le tas, on divise. Le paquet d'atomes du chimiste
  s'appelle la mole. Au lycée : le nombre d'Avogadro, la masse molaire, la concentration, les
  proportions d'une réaction, l'ingrédient qui manque, et la couleur qui dose.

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


// ---- Le lycée (douzaine2 à 6, douzaine9) : l'atelier de la mole ------------------------------
// La glissière du bas, x = 40 + 240 × s.
function paillasse({ mole, curseur, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "mole", vue: [320, 280], mole, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const curseur = (id, nom, x = 40) => ({ id, forme: "disque", x, y: 256, r: 11, classe: "p", nom });
// La masse, de 0 à 200 g : x = 40 + 1,2 × m (18 g en 62, 44 g en 93).
const MASSE = (x = 40) => curseur("m", "la masse", x);
const ESPECE = { cle: "espece", nom: "Ce qu'on pèse" };
const ESPECE_CO2_D_ABORD = { ...ESPECE, valeurs: [{ nom: "le CO₂", valeur: 2 }, { nom: "l'eau", valeur: 1 }, { nom: "le fer", valeur: 3 }, { nom: "le sucre", valeur: 4 }] };
// Le volume, de 0,2 à 2 L : 1 L en x = 40 + 240 × 8 ÷ 18 ≈ 147.
const VOLUME = (x = 40) => curseur("v", "le volume", x);
const DISSOUS = { cle: "dissous", nom: "Le sel" };
const SERUM_D_ABORD = { ...DISSOUS, valeurs: [{ nom: "9 g de sel", valeur: 9 }, { nom: "5,85 g de sel", valeur: 5.85 }, { nom: "11,7 g de sel", valeur: 11.7 }, { nom: "58,5 g de sel", valeur: 58.5 }] };
const COEFFICIENTS = curseur("k", "les coefficients");
const REACTION = { cle: "reaction", nom: "La réaction" };
// Le dioxygène, de 0 à 3 mol par demi-mole : 2 mol en x = 200.
const DIOXYGENE = (x = 200) => curseur("o", "le dioxygène", x);
const DIHYDROGENE = { cle: "dihydrogene", nom: "Le dihydrogène" };
const VERRE_INCONNU = curseur("g", "le verre inconnu");
const INCONNU = { cle: "inconnu", nom: "Le verre inconnu" };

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

  // ---- Étape 2 (lycée) : le paquet géant --------------------------------------------------------
  douzaine2: {
    accroche: [
      "Le boulanger compte par douzaines, le chimiste par moles : une mole, c'est un paquet de 6,02 × 10²³ entités, atomes ou molécules.",
      "Six cent deux mille milliards de milliards.",
      "Pourquoi un paquet aussi énorme ?",
    ],
    figure: paillasse({ mole: { mode: "paquets" }, curseur: MASSE(62), alt: "Une balance de cuisine, un bocal où l'on a versé 18 g d'eau ; à côté, un carré plein : une mole. Le compteur écrit la masse, le nombre de molécules, le nombre de moles." }),
    pari: {
      reponses: [
        { id: "a", texte: "Pour compter aussi les étoiles de l'univers" },
        { id: "b", texte: "Les molécules sont minuscules : il en faut autant pour une gorgée" },
        { id: "c", texte: "Par hasard : un savant l'a choisi un jour" },
      ],
      bonne: "b",
      relectures: {
        a: "Le paquet sert à compter des atomes, pas des étoiles. Il est énorme parce que les molécules sont minuscules : une gorgée d'eau, 18 g, en contient 6,02 × 10²³, une mole.",
        b: "Gagné. Une molécule d'eau pèse 3,0 × 10⁻²³ g : une gorgée de 18 g en contient 6,02 × 10²³. Le paquet est choisi pour peser quelques grammes, ce qu'on manie au laboratoire.",
        c: "Il n'est pas tiré au hasard : on l'a choisi pour qu'une mole pèse quelques grammes, ce qu'on manie au laboratoire. Et comme les molécules sont minuscules, il en faut un nombre énorme.",
      },
    },
    gestes: [
      {
        bouton: "Peser de l'eau",
        figure: paillasse({ mole: { mode: "paquets" }, curseur: MASSE(62), alt: "La balance, le bocal d'eau qu'on remplit de 0 à 200 g, et les carrés des moles qui se remplissent." }),
        texte: "Verse de l'eau. 18 g, une gorgée : 6,02 × 10²³ molécules, une mole, un carré plein. 36 g : deux moles. Le nombre de molécules N et le nombre de moles n vont ensemble : n = N ÷ (6,02 × 10²³). n s'appelle la quantité de matière.",
      },
      {
        bouton: "Peser une molécule",
        figure: { type: "tableau", entetes: ["l'atome", "sa masse"], lignes: [["l'hydrogène, H", "1,67 × 10⁻²⁴ g"], ["le carbone, C", "1,99 × 10⁻²³ g"], ["l'oxygène, O", "2,66 × 10⁻²³ g"]], alt: "Un tableau. Un atome d'hydrogène pèse 1,67 × 10⁻²⁴ g ; un de carbone, 1,99 × 10⁻²³ g ; un d'oxygène, 2,66 × 10⁻²³ g." },
        texte: "Une molécule d'eau, H₂O : deux hydrogènes et un oxygène, 2 × 1,67 × 10⁻²⁴ + 2,66 × 10⁻²³ = 2,99 × 10⁻²³ g. Dans 18 g d'eau, il y en a 18 ÷ (2,99 × 10⁻²³), environ 6,0 × 10²³ : une mole.",
      },
      {
        bouton: "Changer de matière",
        figure: paillasse({ mole: { mode: "paquets" }, curseur: MASSE(62), reglages: [ESPECE], alt: "La balance et ses moles, et un réglage de ce qu'on pèse : de l'eau, du dioxyde de carbone, du fer, du sucre." }),
        texte: "Pèse 18 g de fer : 1,94 × 10²³ atomes, un tiers de mole seulement, car un atome de fer pèse plus lourd qu'une molécule d'eau. Le paquet compte toujours 6,02 × 10²³ entités ; sa masse dépend de ce qu'on y met.",
      },
    ],
    aRefaire: "Pose un verre vide sur la balance de la cuisine et remets-la à zéro. Remplis-le d'eau : combien de grammes ? Divise par 18 : c'est le nombre de moles d'eau du verre. Multiplie par 6,02 × 10²³ : le nombre de molécules que tu vas boire.",
    defis: [
      {
        type: "atelier",
        consigne: "Pèse 2 moles d'eau.",
        figure: paillasse({
          mole: { mode: "paquets" }, curseur: MASSE(),
          objectif: { corps: "m", mode: "arreter", mesure: { cle: "moles", min: 1.99, max: 2.01 } },
          alt: "La balance, le bocal vide, et les carrés des moles ; la masse part de 0 g.",
        }),
        reussi: "Oui : 36 g, deux gorgées. 1,20 × 10²⁴ molécules : deux paquets de 6,02 × 10²³.",
        rate: "Une mole d'eau pèse 18 g : il en faut deux fois plus.",
      },
      {
        type: "nombre",
        consigne: "Un verre contient 3,01 × 10²⁴ molécules d'eau. Combien de moles ?",
        attendu: 5,
        unite: "mol",
        reussi: "Oui : n = 3,01 × 10²⁴ ÷ (6,02 × 10²³) = 5 mol, soit 5 × 18 = 90 g d'eau, un petit verre.",
        rate: "Combien de paquets de 6,02 × 10²³ dans 3,01 × 10²⁴ ? n = N ÷ (6,02 × 10²³).",
        indices: {
          "0.2": "Tu as divisé le paquet par le nombre de molécules : c'est l'inverse. n = N ÷ (6,02 × 10²³).",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : « Une mole de fer et une mole d'eau pèsent pareil : c'est le même paquet. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : même paquet, même masse" },
          { id: "b", texte: "Faux : même nombre d'entités, pas la même masse" },
          { id: "c", texte: "Faux : une mole de fer contient plus d'atomes" },
        ],
        bonne: "b",
        relectures: {
          a: "Même nombre, pas même masse : un atome de fer pèse plus lourd qu'une molécule d'eau. Une mole de fer pèse 55,8 g, une mole d'eau 18 g.",
          b: "Oui. Les deux paquets comptent 6,02 × 10²³ entités, mais un atome de fer pèse plus lourd qu'une molécule d'eau : 55,8 g la mole de fer, 18 g la mole d'eau.",
          c: "Une mole, c'est toujours 6,02 × 10²³ entités, quelle que soit la matière. Ce qui change, c'est la masse du paquet : 55,8 g pour le fer, 18 g pour l'eau.",
        },
      },
    ],
    mots: [
      { mot: "La mole", texte: "Un paquet de 6,02 × 10²³ entités, atomes ou molécules : le paquet du chimiste." },
      { mot: "Le nombre d'Avogadro", texte: "6,02 × 10²³, le nombre d'entités dans une mole." },
      { mot: "La quantité de matière", texte: "Le nombre de moles, n = N ÷ (6,02 × 10²³), avec N le nombre d'entités." },
    ],
  },

  // ---- Étape 3 (lycée) : la masse molaire ---------------------------------------------------------
  douzaine3: {
    accroche: [
      "Une mole d'atomes de carbone pèse 12 g ; une mole d'atomes d'oxygène, 16 g. Ce sont leurs masses molaires.",
      "Une molécule de dioxyde de carbone, CO₂, réunit un carbone et deux oxygènes.",
      "Que pèse une mole de CO₂ ?",
    ],
    figure: paillasse({ mole: { mode: "molaire" }, curseur: MASSE(93), alt: "La balance de cuisine, un bocal fermé de dioxyde de carbone, 44 g ; à côté, un carré plein, une mole. Le compteur écrit la masse molaire et le nombre de moles." }),
    pari: {
      reponses: [
        { id: "a", texte: "28 g : 12 + 16" },
        { id: "b", texte: "44 g : 12 + 2 × 16" },
        { id: "c", texte: "192 g : 12 × 16" },
      ],
      bonne: "b",
      relectures: {
        a: "Il y a deux oxygènes dans CO₂ : 12 + 16 + 16 = 44 g. Une mole de molécules, c'est une mole de carbone et deux moles d'oxygène.",
        b: "Gagné. Une mole de CO₂ contient une mole de carbone, 12 g, et deux moles d'oxygène, 2 × 16 = 32 g : 44 g en tout. La masse molaire de CO₂ : 44 g/mol.",
        c: "Les masses s'additionnent, elles ne se multiplient pas : un carbone, 12 g, plus deux oxygènes, 2 × 16 = 32 g : 44 g pour une mole de CO₂.",
      },
    },
    gestes: [
      {
        bouton: "Peser du CO₂",
        figure: paillasse({ mole: { mode: "molaire" }, curseur: MASSE(93), alt: "La balance et le bocal de dioxyde de carbone, qu'on remplit de 0 à 200 g ; les carrés des moles se remplissent." }),
        texte: "M(CO₂) = 12 + 2 × 16 = 44 g/mol. Pèse 44 g : une mole. 88 g : deux. Pour compter les moles en pesant, on divise la masse par la masse molaire : n = m ÷ M. C'est la pesée du riz, avec un paquet géant.",
      },
      {
        bouton: "Calculer une masse molaire",
        figure: { type: "tableau", entetes: ["la molécule", "le calcul", "M, en g/mol"], lignes: [["H₂O", "2 × 1 + 16", "18"], ["CO₂", "12 + 2 × 16", "44"], ["CH₄", "12 + 4 × 1", "16"], ["C₁₂H₂₂O₁₁", "144 + 22 + 176", "342"]], alt: "Un tableau. L'eau : 2 × 1 + 16 = 18 g/mol. Le CO₂ : 12 + 2 × 16 = 44. Le méthane : 12 + 4 × 1 = 16. Le sucre : 144 + 22 + 176 = 342." },
        texte: "Pour chaque atome de la formule, on ajoute sa masse molaire, lue dans le tableau : H 1, C 12, O 16 g/mol. Le sucre, C₁₂H₂₂O₁₁ : 12 × 12 + 22 × 1 + 11 × 16 = 342 g/mol.",
      },
      {
        bouton: "Changer de matière",
        figure: paillasse({ mole: { mode: "molaire", espece: 2 }, curseur: MASSE(160), reglages: [ESPECE_CO2_D_ABORD], alt: "La balance, 100 g sur le plateau, et un réglage de ce qu'on pèse : le dioxyde de carbone, l'eau, le fer, le sucre." }),
        texte: "100 g de chaque. L'eau : 5,56 mol ; le fer : 1,79 mol ; le sucre : 0,29 mol seulement. Plus la masse molaire est grande, moins il y a de moles dans la même masse.",
      },
    ],
    aRefaire: "Sur la balance de la cuisine, pèse 6 morceaux de sucre : environ 34 g. La masse molaire du sucre est 342 g/mol : tu tiens un dixième de mole, 6 × 10²² molécules. Combien de morceaux faudrait-il pour une mole entière ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis le sucre, puis pèses-en une demi-mole.",
        figure: paillasse({
          mole: { mode: "molaire", espece: 2 }, curseur: MASSE(), reglages: [ESPECE_CO2_D_ABORD],
          objectif: { corps: "m", mode: "arreter", reglages: { espece: 4 }, mesure: { cle: "moles", min: 0.499, max: 0.501 } },
          alt: "La balance et le réglage de ce qu'on pèse ; l'atelier s'ouvre sur le dioxyde de carbone, à 0 g.",
        }),
        reussi: "Oui : 0,5 × 342 = 171 g de sucre. Pour peser n moles : m = n × M.",
        rate: "m = n × M : la moitié de 342 g.",
      },
      {
        type: "nombre",
        consigne: "Combien de moles dans 22 g de dioxyde de carbone, de masse molaire 44 g/mol ?",
        attendu: 0.5,
        unite: "mol",
        reussi: "Oui : n = m ÷ M = 22 ÷ 44 = 0,5 mol, un demi-paquet, 3,01 × 10²³ molécules.",
        rate: "n = m ÷ M.",
        indices: {
          "2": "Tu as divisé 44 par 22 : c'est l'inverse. n = m ÷ M = 22 ÷ 44.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : « Une mole de dioxygène, O₂, pèse 16 g : c'est la masse molaire de l'oxygène. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : M(O) = 16 g/mol" },
          { id: "b", texte: "Faux : O₂ porte deux atomes, 32 g/mol" },
          { id: "c", texte: "Faux : un gaz ne pèse rien" },
        ],
        bonne: "b",
        relectures: {
          a: "16 g/mol, c'est une mole d'atomes d'oxygène. Le dioxygène de l'air est fait de molécules O₂, deux atomes chacune : M(O₂) = 2 × 16 = 32 g/mol.",
          b: "Oui. Le dioxygène est fait de molécules O₂ : une mole de molécules, c'est deux moles d'atomes, 2 × 16 = 32 g.",
          c: "Un gaz pèse : un litre d'air, environ 1,2 g. Et une mole de dioxygène, O₂, pèse 2 × 16 = 32 g, deux moles d'atomes d'oxygène.",
        },
      },
    ],
    mots: [
      { mot: "La masse molaire M", texte: "La masse d'une mole, en g/mol. Celle d'une molécule est la somme de celles de ses atomes : M(CO₂) = 44 g/mol." },
      { mot: "n = m ÷ M", texte: "Le nombre de moles dans une masse m : on pèse, et on divise par la masse molaire." },
      { mot: "Le tableau périodique", texte: "Il donne la masse molaire de chaque élément : H 1, C 12, O 16, Na 23 g/mol." },
    ],
  },

  // ---- Étape 4 (lycée) : la concentration en quantité de matière ----------------------------------
  douzaine4: {
    accroche: [
      "Tu dissous 58,5 g de sel, une mole, et tu ajoutes de l'eau jusqu'à faire 1 litre de solution : 1 mole par litre.",
      "Puis tu en verses la moitié dans un autre récipient.",
      "Dans ce récipient, la concentration change-t-elle ?",
    ],
    figure: paillasse({ mole: { mode: "litre", dissous: 58.5 }, curseur: VOLUME(147), alt: "Un pot gradué jusqu'à 2 L, rempli de solution jusqu'à 1 L ; cent grains de sel dessinés dedans. Le compteur écrit le sel, le volume, et la concentration : 1 mol/L." }),
    pari: {
      reponses: [
        { id: "a", texte: "Elle est divisée par deux : moitié moins de sel" },
        { id: "b", texte: "Elle ne change pas : moitié moins de sel, moitié moins d'eau" },
        { id: "c", texte: "Elle double : le sel reste au fond du premier" },
      ],
      bonne: "b",
      relectures: {
        a: "Moitié moins de sel, oui : 0,5 mol. Mais aussi moitié moins de solution : 0,5 L. C = 0,5 ÷ 0,5 = 1 mol/L, comme avant. Le sel et l'eau partent ensemble.",
        b: "Gagné. La moitié emporte 0,5 mol de sel dans 0,5 L : C = 0,5 ÷ 0,5 = 1 mol/L. Une solution est la même partout ; en verser une part ne change pas sa concentration.",
        c: "Le sel est dissous : il est partout dans l'eau, pas au fond. La moitié emporte 0,5 mol dans 0,5 L : toujours 1 mol/L.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter de l'eau",
        figure: paillasse({ mole: { mode: "litre", dissous: 58.5 }, curseur: VOLUME(147), alt: "Le pot gradué, une mole de sel dissoute, et l'eau qu'on ajoute de 0,2 à 2 L ; les grains s'écartent." }),
        texte: "Une mole de sel dissoute : dans 0,5 L de solution, 2 mol/L ; dans 1 L, 1 mol/L ; dans 2 L, 0,5 mol/L. Les grains s'écartent. C = n ÷ V : le nombre de moles par litre de solution. Et C × M = 58,5 g/L en masse.",
      },
      {
        bouton: "Verser une part",
        figure: { type: "tableau", entetes: ["", "n, le sel", "V, la solution", "C = n ÷ V"], lignes: [["tout le pot", "1 mol", "1 L", "1 mol/L"], ["la moitié", "0,5 mol", "0,5 L", "1 mol/L"], ["un verre", "0,2 mol", "0,2 L", "1 mol/L"]], alt: "Un tableau. Tout le pot : 1 mol dans 1 L, 1 mol/L. La moitié : 0,5 mol dans 0,5 L, 1 mol/L. Un verre : 0,2 mol dans 0,2 L, 1 mol/L." },
        texte: "En versant une part, le sel et l'eau partent dans la même proportion : n et V sont divisés ensemble, C ne change pas. Seule l'eau qu'on ajoute, ou qui s'évapore, change la concentration.",
      },
      {
        bouton: "Le sérum physiologique",
        figure: paillasse({ mole: { mode: "litre", dissous: 9 }, curseur: VOLUME(147), reglages: [SERUM_D_ABORD], alt: "Le pot gradué, 9 g de sel dans 1 L, et un réglage de la masse de sel dissoute." }),
        texte: "9 g de sel dans 1 L : 0,15 mol/L, le sérum physiologique, aussi salé que le sang. Les soignants ne perfusent jamais d'eau pure : moins salée que l'intérieur des globules rouges, elle y entrerait jusqu'à les faire éclater.",
      },
    ],
    aRefaire: "Dans une bouteille de 1 litre, dissous 10 morceaux de sucre, environ 57 g, et complète d'eau jusqu'en haut : environ 0,17 mol par litre. Verse un verre et goûte : aussi sucré que la bouteille ? Puis remplis un verre à moitié de cette eau sucrée et complète avec de l'eau : goûte encore.",
    defis: [
      {
        type: "atelier",
        consigne: "Avec 5,85 g de sel, prépare une solution à 0,1 mol/L.",
        figure: paillasse({
          mole: { mode: "litre" }, curseur: VOLUME(),
          objectif: { corps: "v", mode: "arreter", mesure: { cle: "concentration", min: 0.099, max: 0.101 } },
          alt: "Le pot gradué, 5,85 g de sel dissous ; le volume part de 0,2 L.",
        }),
        reussi: "Oui : 5,85 g de sel, c'est 0,1 mol ; dans 1 L de solution, 0,1 mol/L, soit 5,85 g/L.",
        rate: "C = n ÷ V : avec 0,1 mol, pour 0,1 mol/L, il faut V = 1 L.",
      },
      {
        type: "nombre",
        consigne: "On dissout 0,3 mol de sucre dans de l'eau, jusqu'à 0,5 L de solution. Quelle concentration ?",
        attendu: 0.6,
        unite: "mol/L",
        reussi: "Oui : C = n ÷ V = 0,3 ÷ 0,5 = 0,6 mol/L.",
        rate: "C = n ÷ V : les moles divisées par les litres.",
        indices: {
          "0.15": "Tu as multiplié : 0,3 × 0,5. C = n ÷ V.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 0,5 mol de sel dans 2 L de solution. Un élève calcule C = 0,5 × 2 = 1 mol/L. Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : plus de volume, plus de concentration" },
          { id: "b", texte: "Faux : C = n ÷ V = 0,25 mol/L" },
          { id: "c", texte: "Faux : C = V ÷ n = 4 mol/L" },
        ],
        bonne: "b",
        relectures: {
          a: "Plus d'eau pour le même sel, la solution est moins concentrée, pas plus. C = n ÷ V = 0,5 ÷ 2 = 0,25 mol/L.",
          b: "Oui : C = n ÷ V = 0,5 ÷ 2 = 0,25 mol/L. Plus de solution pour le même sel, la concentration baisse.",
          c: "4, ce seraient des litres par mole. La concentration compte les moles par litre : C = n ÷ V = 0,5 ÷ 2 = 0,25 mol/L.",
        },
      },
    ],
    mots: [
      { mot: "La concentration C", texte: "Le nombre de moles de soluté par litre de solution : C = n ÷ V, en mol/L." },
      { mot: "La concentration en masse", texte: "La masse de soluté par litre : C × M. Pour le sel à 1 mol/L, 58,5 g/L." },
      { mot: "Une solution", texte: "Un soluté dissous dans un solvant, l'eau : la même concentration partout." },
    ],
  },

  // ---- Étape 5 (lycée) : ajuster une équation ---------------------------------------------------
  douzaine5: {
    accroche: [
      "Le gaz de la cuisinière, le méthane CH₄, brûle avec le dioxygène de l'air : il donne du dioxyde de carbone et de l'eau.",
      "Dans une réaction, les atomes changent de partenaires, mais aucun ne se perd.",
      "Pour une molécule de méthane, combien faut-il de molécules de dioxygène ?",
    ],
    figure: paillasse({ mole: { mode: "equation" }, curseur: COEFFICIENTS, alt: "L'équation CH₄ + O₂ donne CO₂ + H₂O, et les molécules dessinées en boules : à gauche le méthane et le dioxygène, à droite le dioxyde de carbone et l'eau. Le compteur compte les atomes." }),
    pari: {
      reponses: [
        { id: "a", texte: "Une : CH₄ + O₂" },
        { id: "b", texte: "Deux : CH₄ + 2 O₂" },
        { id: "c", texte: "Quatre, une par hydrogène" },
      ],
      bonne: "b",
      relectures: {
        a: "Compte les oxygènes à la fin : 2 dans CO₂, et 1 dans chacune des 2 molécules d'eau, 4 en tout. Une O₂ n'en apporte que 2 : il en faut deux.",
        b: "Gagné. Les 4 hydrogènes du méthane font 2 molécules d'eau. À la fin, 2 oxygènes dans CO₂ et 2 dans l'eau : 4, soit 2 O₂. CH₄ + 2 O₂ donne CO₂ + 2 H₂O.",
        c: "Les hydrogènes ne prennent pas un dioxygène chacun : ils font 2 molécules d'eau. À la fin, il y a 4 oxygènes, ceux de 2 O₂ seulement.",
      },
    },
    gestes: [
      {
        bouton: "Essayer des coefficients",
        figure: paillasse({ mole: { mode: "equation" }, curseur: COEFFICIENTS, alt: "L'équation du méthane ; le curseur essaie un nombre devant O₂, puis devant H₂O, et les molécules se redessinent." }),
        texte: "Le curseur essaie un nombre devant O₂, puis devant H₂O : ce sont les coefficients. Les molécules se dessinent, et le compteur compte les atomes de chaque côté. L'équation est ajustée quand chaque élément en a autant avant qu'après.",
      },
      {
        bouton: "Ajuster dans l'ordre",
        figure: { type: "tableau", entetes: ["l'élément", "avant", "après"], lignes: [["C", "1, dans CH₄", "1, dans CO₂"], ["H", "4, dans CH₄", "2 × 2, dans 2 H₂O"], ["O", "2 × 2, dans 2 O₂", "2 + 2"]], alt: "Un tableau. Le carbone : 1 avant, dans CH₄ ; 1 après, dans CO₂. L'hydrogène : 4 avant ; 2 × 2 après, dans 2 H₂O. L'oxygène : 2 × 2 avant, dans 2 O₂ ; 2 + 2 après." },
        texte: "Commence par le carbone : 1 de chaque côté. Puis l'hydrogène : 4 avant, il faut 2 H₂O. L'oxygène en dernier, car il est partout : 2 dans CO₂, 2 dans l'eau, 4 en tout : 2 O₂. On ne touche jamais aux formules, seulement aux nombres devant.",
      },
      {
        bouton: "Lire les proportions",
        figure: paillasse({ mole: { mode: "equation" }, curseur: COEFFICIENTS, reglages: [REACTION], alt: "L'équation à ajuster, et un réglage de la réaction : le méthane, le dihydrogène, le fer." }),
        texte: "Les coefficients disent aussi les proportions, en moles : 1 mol de méthane réclame 2 mol de dioxygène, et donne 1 mol de dioxyde de carbone et 2 mol d'eau. Change de réaction : le dihydrogène qui brûle, le fer qui rouille.",
      },
    ],
    aRefaire: "Avec de la pâte à modeler de trois couleurs, fais des boules : une noire pour le carbone, quatre blanches pour l'hydrogène, quatre rouges pour l'oxygène. Assemble un méthane et deux dioxygènes. Défais-les, et refais avec les mêmes boules un dioxyde de carbone et deux molécules d'eau. En reste-t-il ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis le fer, puis ajuste l'équation de la rouille.",
        figure: paillasse({
          mole: { mode: "equation" }, curseur: COEFFICIENTS, reglages: [REACTION],
          objectif: { corps: "k", mode: "arreter", reglages: { reaction: 3 }, mesure: { cle: "ajustee", min: 1, max: 1 } },
          alt: "L'équation à ajuster et le réglage de la réaction ; l'atelier s'ouvre sur le méthane.",
        }),
        reussi: "Oui : 4 Fe + 3 O₂ donne 2 Fe₂O₃. 4 atomes de fer et 6 d'oxygène de chaque côté.",
        rate: "Fe₂O₃ porte 2 fers : avec 4 Fe, il en faut 2. Puis compte les oxygènes : 2 × 3 = 6.",
      },
      {
        type: "nombre",
        consigne: "Le propane du camping brûle : C₃H₈ + 5 O₂ donne 3 CO₂ + … H₂O. Quel nombre manque devant H₂O ?",
        attendu: 4,
        reussi: "Oui : 8 hydrogènes, 2 par molécule d'eau, 4 H₂O. Et les oxygènes : 3 × 2 + 4 = 10 après, autant que dans 5 O₂.",
        rate: "Compte les hydrogènes du propane : chaque molécule d'eau en emporte 2.",
        indices: {
          "8": "8, ce sont les atomes d'hydrogène. Chaque H₂O en porte 2.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour ajuster « H₂ + O₂ donne H₂O », un élève écrit : H₂ + O₂ donne H₂O₂. Les atomes sont bien comptés. Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : 2 H et 2 O de chaque côté" },
          { id: "b", texte: "Faux : on ne change pas une formule, seulement les nombres devant" },
          { id: "c", texte: "Faux : il fallait écrire H₄O₂" },
        ],
        bonne: "b",
        relectures: {
          a: "Les atomes tombent juste, mais H₂O₂ n'est plus de l'eau : c'est l'eau oxygénée, une autre molécule. On ajuste avec les nombres devant : 2 H₂ + O₂ donne 2 H₂O.",
          b: "Oui. Changer la formule, c'est changer de molécule : H₂O₂ est l'eau oxygénée. On ajuste avec les coefficients : 2 H₂ + O₂ donne 2 H₂O.",
          c: "H₄O₂ n'existe pas, et changer une formule, c'est changer de molécule. On ajuste avec les nombres devant : 2 H₂ + O₂ donne 2 H₂O.",
        },
      },
    ],
    mots: [
      { mot: "Une équation de réaction", texte: "La recette d'une transformation : les réactifs, puis « donne », puis les produits." },
      { mot: "Les coefficients", texte: "Les nombres devant les formules. Ils ajustent l'équation : autant d'atomes de chaque élément avant et après." },
      { mot: "Les proportions", texte: "Lues dans les coefficients, en moles : CH₄ + 2 O₂, une mole de méthane pour deux de dioxygène." },
    ],
  },

  // ---- Étape 6 (lycée) : le réactif limitant --------------------------------------------------
  douzaine6: {
    accroche: [
      "Un sandwich, c'est 2 pains et 1 steak. Avec dix pains et trois steaks : trois sandwichs, et il reste quatre pains.",
      "Une réaction fait pareil : 2 H₂ + O₂ donne 2 H₂O. Tu mélanges 3 mol de dihydrogène et 2 mol de dioxygène.",
      "Lequel s'épuise le premier ?",
    ],
    figure: paillasse({ mole: { mode: "limitant" }, curseur: DIOXYGENE(), alt: "Des barres. Au départ : 3 mol de dihydrogène, 2 mol de dioxygène. À la fin : plus de dihydrogène, 0,5 mol de dioxygène, 3 mol d'eau." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le dioxygène : il y en a moins" },
        { id: "b", texte: "Le dihydrogène : il en faut deux fois plus" },
        { id: "c", texte: "Aucun : les deux s'épuisent ensemble" },
      ],
      bonne: "b",
      relectures: {
        a: "Il y en a moins, mais il en faut moins : 1 O₂ pour 2 H₂. Les 3 mol de dihydrogène n'en demandent que 1,5 mol. Le dihydrogène s'épuise le premier, et 0,5 mol de dioxygène reste.",
        b: "Gagné. 3 mol de H₂ réclament 1,5 mol de O₂ ; il y en a 2. Le dihydrogène s'épuise le premier : c'est le réactif limitant. Il se forme 3 mol d'eau, et 0,5 mol de dioxygène reste.",
        c: "Pour tout épuiser, il faudrait 1,5 mol de dioxygène, la moitié du dihydrogène. Avec 2 mol, il en reste 0,5 : le dihydrogène s'épuise le premier.",
      },
    },
    gestes: [
      {
        bouton: "Faire varier le dioxygène",
        figure: paillasse({ mole: { mode: "limitant" }, curseur: DIOXYGENE(), alt: "Les barres du départ et de la fin ; on règle le dioxygène de 0 à 3 mol." }),
        texte: "Avec 3 mol de dihydrogène, règle le dioxygène. Peu de dioxygène : il s'épuise le premier, du dihydrogène reste. Beaucoup : c'est le dihydrogène qui s'épuise. À 1,5 mol tout juste, rien ne reste : les proportions de l'équation, 2 pour 1.",
      },
      {
        bouton: "Comparer aux sandwichs",
        figure: { type: "tableau", entetes: ["", "les sandwichs", "la réaction"], lignes: [["la recette", "2 pains, 1 jambon", "2 H₂ + O₂"], ["au départ", "6 pains, 5 jambons", "3 mol H₂, 2 mol O₂"], ["on fabrique", "3 sandwichs", "3 mol de H₂O"], ["il reste", "2 jambons", "0,5 mol de O₂"]], alt: "Un tableau. La recette : 2 pains et 1 jambon, ou 2 H₂ et 1 O₂. Au départ : 6 pains, 5 jambons ; 3 mol de H₂, 2 de O₂. On fabrique 3 sandwichs ; 3 mol d'eau. Il reste 2 jambons ; 0,5 mol de O₂." },
        texte: "6 pains font 3 sandwichs, 5 jambons en feraient 5 : le pain manque le premier. En chimie, divise chaque quantité par son coefficient : 3 ÷ 2 = 1,5 pour H₂, 2 ÷ 1 = 2 pour O₂. Le plus petit, H₂, est le réactif limitant.",
      },
      {
        bouton: "Changer le départ",
        figure: paillasse({ mole: { mode: "limitant" }, curseur: DIOXYGENE(), reglages: [DIHYDROGENE], alt: "Les barres, le dioxygène qu'on règle, et un réglage du dihydrogène du départ : 3, 2 ou 4 mol." }),
        texte: "Change le dihydrogène du départ. Avec 4 mol, il faut 2 mol de dioxygène pour que rien ne reste ; avec 2 mol, 1 mol suffit. L'eau formée est toujours fixée par le réactif limitant.",
      },
    ],
    aRefaire: "Avec un adulte, dans un verre posé dans l'évier, mets une cuillère de bicarbonate et verse du vinaigre peu à peu : ça mousse. Quand plus rien ne mousse, l'un des deux est épuisé. Ajoute une pincée de bicarbonate : si ça mousse encore, c'était lui qui manquait.",
    defis: [
      {
        type: "atelier",
        consigne: "Avec 4 mol de dihydrogène, règle le dioxygène pour que rien ne reste.",
        figure: paillasse({
          mole: { mode: "limitant" }, curseur: DIOXYGENE(40), reglages: [DIHYDROGENE],
          objectif: { corps: "o", mode: "arreter", reglages: { dihydrogene: 4 }, mesure: { cle: "limitant", min: 0, max: 0 } },
          alt: "Les barres du départ et de la fin, et le réglage du dihydrogène ; le dioxygène part de 0 mol.",
        }),
        reussi: "Oui : 2 mol de dioxygène, la moitié. Il se forme 4 mol d'eau, et rien ne reste : 2 H₂ pour 1 O₂.",
        rate: "Choisis 4 mol de dihydrogène. L'équation demande 1 O₂ pour 2 H₂ : la moitié.",
      },
      {
        type: "nombre",
        consigne: "Avec 5 mol de dihydrogène et 2 mol de dioxygène, combien de moles d'eau se forment ?",
        attendu: 4,
        unite: "mol",
        reussi: "Oui : 5 ÷ 2 = 2,5 pour H₂, 2 ÷ 1 = 2 pour O₂ : le dioxygène limite. 2 mol de O₂ font 4 mol d'eau ; il reste 1 mol de dihydrogène.",
        rate: "Cherche d'abord le réactif limitant : divise chaque quantité par son coefficient.",
        indices: {
          "5": "5 mol d'eau demanderaient 2,5 mol de dioxygène ; il n'y en a que 2.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 3 mol de dihydrogène, 2 mol de dioxygène. Un élève dit : « Le dioxygène est limitant, puisqu'il y en a moins. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : 2 est plus petit que 3" },
          { id: "b", texte: "Faux : il faut comparer à la recette, 2 H₂ pour 1 O₂" },
          { id: "c", texte: "Faux : aucun n'est limitant, tout réagit" },
        ],
        bonne: "b",
        relectures: {
          a: "Il y en a moins, mais il en faut deux fois moins. 3 mol de H₂ ne réclament que 1,5 mol de O₂ : c'est le dihydrogène qui s'épuise, et 0,5 mol de dioxygène reste.",
          b: "Oui. Divisé par son coefficient : 3 ÷ 2 = 1,5 pour H₂, 2 ÷ 1 = 2 pour O₂. Le dihydrogène limite ; 0,5 mol de dioxygène reste.",
          c: "Tout ne réagit que si les quantités suivent la recette, 2 pour 1 : 3 mol de H₂ avec 1,5 mol de O₂. Avec 2 mol, il reste 0,5 mol de dioxygène.",
        },
      },
    ],
    mots: [
      { mot: "Le réactif limitant", texte: "Celui qui s'épuise le premier : il arrête la réaction, et fixe ce qui se forme." },
      { mot: "En excès", texte: "Le réactif dont il reste une part à la fin." },
      { mot: "Les proportions de la recette", texte: "Les quantités qui ne laissent rien : celles des coefficients, 2 mol de H₂ pour 1 mol de O₂." },
    ],
  },

  // ---- Étape 9 (lycée) : la couleur qui dose ------------------------------------------------------
  douzaine9: {
    accroche: [
      "Un verre de sirop de grenadine, sans étiquette. Plus un sirop est concentré, plus il est foncé.",
      "À côté, une rangée de tubes de concentration connue, du plus clair au plus foncé : une gamme.",
      "Comment lire la concentration du verre ?",
    ],
    figure: paillasse({ mole: { mode: "gamme" }, curseur: VERRE_INCONNU, alt: "Six tubes de sirop, de 0 à 10 g/L, du presque blanc au rouge sombre ; un verre inconnu, cerclé de couleur, glissé entre deux tubes." }),
    pari: {
      reponses: [
        { id: "a", texte: "En le goûtant : plus c'est sucré, plus c'est concentré" },
        { id: "b", texte: "En le glissant dans la gamme, entre deux teintes" },
        { id: "c", texte: "En mesurant la hauteur du sirop dans le verre" },
      ],
      bonne: "b",
      relectures: {
        a: "Au laboratoire, on ne goûte jamais. Et la langue dit « plus » ou « moins », pas combien. On compare la teinte du verre à celles de la gamme : sa concentration est entre celles des deux tubes qui l'encadrent.",
        b: "Gagné. Plus foncé que le tube à 4 g/L, plus clair que celui à 6 g/L : sa concentration est entre les deux. L'œil ne sait pas dire combien, mais il sait très bien dire « pareil » ou « plus foncé ».",
        c: "La hauteur dit combien de sirop il y a, pas sa concentration. Deux verres du même sirop ont la même teinte, pleins ou à moitié. On compare la teinte à celles de la gamme.",
      },
    },
    gestes: [
      {
        bouton: "Glisser le verre dans la gamme",
        figure: paillasse({ mole: { mode: "gamme" }, curseur: VERRE_INCONNU, alt: "La gamme de six tubes, et le verre inconnu qu'on glisse d'un intervalle à l'autre." }),
        texte: "Promène le verre inconnu le long de la gamme. Là où il est plus foncé que le tube de gauche et plus clair que celui de droite, il est à sa place : sa concentration est entre les leurs. Le verre A : entre 4 et 6 g/L.",
      },
      {
        bouton: "Préparer la gamme",
        figure: { type: "tableau", entetes: ["sirop à 10 g/L", "eau", "concentration"], lignes: [["2 mL", "8 mL", "2 g/L"], ["4 mL", "6 mL", "4 g/L"], ["6 mL", "4 mL", "6 g/L"], ["8 mL", "2 mL", "8 g/L"]], alt: "Un tableau. 2 mL de sirop à 10 g/L et 8 mL d'eau : 2 g/L. 4 mL et 6 mL : 4 g/L. 6 mL et 4 mL : 6 g/L. 8 mL et 2 mL : 8 g/L." },
        texte: "La gamme se prépare par dilution, à partir d'un sirop à 10 g/L : 2 mL complétés à 10 mL avec de l'eau, c'est cinq fois moins concentré, 2 g/L. 4 mL complétés à 10 mL : 4 g/L. Chaque tube a sa concentration connue.",
      },
      {
        bouton: "Les limites de l'œil",
        figure: paillasse({ mole: { mode: "gamme" }, curseur: VERRE_INCONNU, reglages: [INCONNU], alt: "La gamme, le verre inconnu, et un réglage du verre : A, B, C ou D." }),
        texte: "Le verre D est plus foncé que tous les tubes : il dépasse 10 g/L, sans plus. Il faut le diluer, puis le doser. Et l'œil ne donne qu'un encadrement. Un appareil, le spectrophotomètre, mesure la lumière que la solution absorbe et donne un nombre.",
      },
    ],
    aRefaire: "Dans cinq verres transparents identiques, prépare une gamme : 1, 2, 3, 4, puis 5 cuillères de sirop, chaque fois complétées d'eau jusqu'au même niveau. Pendant que tu as le dos tourné, quelqu'un prépare un sixième verre en cachette. Glisse-le dans ta gamme : combien de cuillères a-t-il mis ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis le verre C et place-le dans la gamme.",
        figure: paillasse({
          mole: { mode: "gamme" }, curseur: VERRE_INCONNU, reglages: [INCONNU],
          objectif: { corps: "g", mode: "arreter", reglages: { inconnu: 9 }, mesure: { cle: "encadre", min: 1, max: 1 } },
          alt: "La gamme, le verre inconnu et le réglage du verre ; l'atelier s'ouvre sur le verre A.",
        }),
        reussi: "Oui : entre 8 et 10 g/L. Pour en savoir plus, il faudrait une gamme plus fine entre 8 et 10.",
        rate: "Cherche où il est plus foncé que le tube de gauche, et plus clair que celui de droite.",
      },
      {
        type: "nombre",
        consigne: "Pour la gamme, tu verses 3 mL d'un sirop à 10 g/L et tu complètes avec de l'eau jusqu'à 10 mL. Quelle concentration ?",
        attendu: 3,
        unite: "g/L",
        reussi: "Oui : 3 mL sur 10 mL, c'est 3 dixièmes du sirop : 10 × 3 ÷ 10 = 3 g/L.",
        rate: "Le sirop est dilué : 3 mL de sirop dans 10 mL en tout.",
        indices: {
          "30": "Tu as multiplié 3 par 10. Le sirop est dilué : sa concentration baisse.",
          "7": "7 mL, c'est l'eau ajoutée. La concentration : 10 × 3 ÷ 10.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Le verre inconnu est plus foncé que le tube à 4 g/L et plus clair que celui à 6 g/L. Un élève écrit : « 5 g/L exactement. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : il est pile entre les deux" },
          { id: "b", texte: "Trop précis : on sait seulement qu'il est entre 4 et 6 g/L" },
          { id: "c", texte: "Faux : il est à 4 g/L, le tube le plus proche" },
        ],
        bonne: "b",
        relectures: {
          a: "Rien ne dit qu'il est au milieu : à 4,5 ou à 5,8 g/L, il serait aussi entre les deux tubes. La gamme donne un encadrement, entre 4 et 6 g/L.",
          b: "Oui. La gamme encadre : entre 4 et 6 g/L. Pour mieux dire, il faudrait des tubes plus serrés, ou un appareil qui mesure la teinte.",
          c: "Il est plus foncé que le tube à 4 g/L : il est donc au-dessus. On sait seulement qu'il est entre 4 et 6 g/L.",
        },
      },
    ],
    mots: [
      { mot: "Une gamme étalon", texte: "Des solutions de concentrations connues, du plus clair au plus foncé." },
      { mot: "Diluer", texte: "Ajouter de l'eau : la concentration baisse. 2 mL de sirop complétés à 10 mL, cinq fois moins concentré." },
      { mot: "Doser", texte: "Trouver la concentration d'une solution : ici, en l'encadrant entre deux teintes de la gamme." },
    ],
  },
};
