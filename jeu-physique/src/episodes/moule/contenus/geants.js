/*
  ÎLE « GÉANTS ET MINUSCULES » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ==============================================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    geants1 « L'échiquier du roi »        : mesurer la force d'un doublement ;
    geants2 « Le petit chiffre en l'air » : lire une puissance ;
    geants3 « Compter les zéros »         : écrire un grand nombre avec une puissance de 10 ;
    geants4 « Le voyage du zoom »         : changer d'ordre de grandeur.
  Et quatre étapes du collège (10 décembre 2026), jouées dans l'ATELIER DES PUISSANCES
  (src/ateliers/mondes/puissances.js) :
    geants5 « Les minuscules »            : lire un exposant négatif ;
    geants6 « Empiler les exposants »     : calculer avec les puissances ;
    geants7 « Le nombre en valise »       : l'écriture scientifique ;
    geants8 « À la louche »               : estimer un ordre de grandeur.
  Et une neuvième, du collège (14 décembre 2026), ajoutée au bout de l'île pour la 4e, jouée
  dans le même atelier (son mode « prefixes ») :
    geants9 « Du nano au giga »           : les préfixes de nano à giga.

  Et une étape de la seconde (14 décembre 2026), au bout de l'île, pour une notion qui n'avait pas
  d'étape, jouée dans le MONDE DE L'ARDOISE (src/ateliers/mondes/ardoise.js ; sa fonction s'appelle
  surLArdoise, la fonction ardoise de ce fichier étant celle des puissances) :
    geants10 « Les chiffres qui comptent » : arrondir, encadrer, les chiffres significatifs.

  Et une étape de la 6e (15 décembre 2026, au matin), au bout de l'île, en dessins :
    geants11 « Huit milliards »           : lire et écrire les grands nombres entiers.

  Le fil de l'île : multiplier encore et encore emmène très vite très loin. On le voit sur
  l'échiquier (on double), on apprend à l'écrire (le petit chiffre), on compte les zéros de
  10, puis on monte un escalier dont chaque marche multiplie par mille.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// L'échiquier de la scène : 8 cases sur 8. Les trois premières cases portent leurs grains,
// la dernière un point d'interrogation.
function echiquier(alt) {
  let sombres = "";
  for (let ligne = 0; ligne < 8; ligne += 1) {
    for (let colonne = 0; colonne < 8; colonne += 1) {
      if ((ligne + colonne) % 2 === 1) sombres += `M${70 + colonne * 20} ${14 + ligne * 20}h20v20h-20Z`;
    }
  }
  return {
    type: "dessin",
    vue: [300, 188],
    alt,
    svg: `
      <rect class="c" x="70" y="14" width="160" height="160"/>
      <path class="q" d="${sombres}"/>
      <text class="gras" x="80" y="29" text-anchor="middle">1</text>
      <text class="gras" x="100" y="29" text-anchor="middle">2</text>
      <text class="gras" x="120" y="29" text-anchor="middle">4</text>
      <text class="gras rouge" x="220" y="169" text-anchor="middle">?</text>
      <text class="petit doux" x="62" y="28" text-anchor="end">case 1</text>
      <text class="petit doux" x="238" y="168">case 64</text>`,
  };
}

// Une rangée de huit cases, avec les grains de chacune. La dernière est mise en couleur.
function rangee(nombres, alt) {
  const cases = nombres.map((nombre, rang) => `
      <rect class="${rang === nombres.length - 1 ? "q" : "c"}" x="${16 + rang * 36}" y="30" width="36" height="36"/>
      <text class="gras" x="${34 + rang * 36}" y="53" text-anchor="middle">${nombre}</text>`).join("");
  return {
    type: "dessin",
    vue: [320, 80],
    alt,
    svg: `<text class="petit doux" x="16" y="20">La première rangée : les grains de chaque case</text>${cases}`,
  };
}

// L'escalier des longueurs : 1 mm, 1 m, 1 km, 1 000 km. « marches » : combien de marches on
// a déjà montées (0 pour la scène, qui pose la question ; 3 pour tout l'escalier).
function escalier(marches, alt) {
  const paliers = [[47, 160, "1 mm"], [122, 120, "1 m"], [197, 80, "1 km"]];
  if (marches === 3) paliers.push([272, 40, "1 000 km"]);
  const dessous = [null, ["1 000 mm"], ["un million", "de mm"], ["un milliard", "de mm"]];
  let textes = paliers.map(([x, y, nom]) => `<text class="gras" x="${x}" y="${y - 8}" text-anchor="middle">${nom}</text>`).join("");
  for (let rang = 1; rang <= marches; rang += 1) {
    const [x, y] = [47 + rang * 75, 160 - rang * 40];
    textes += `<text class="gras rouge" x="${x}" y="${y + 20}" text-anchor="middle">× 1 000</text>`;
    dessous[rang].forEach((ligne, i) => {
      textes += `<text class="petit" x="${x}" y="${y + 36 + i * 13}" text-anchor="middle">${ligne}</text>`;
    });
  }
  if (marches === 0) {
    textes += `<text class="petit" x="122" y="142" text-anchor="middle">1 000 mm</text>`;
    textes += `<text class="gras rouge" x="197" y="104" text-anchor="middle">? mm</text>`;
  }
  const quatrieme = marches === 3
    ? `<rect class="q" x="235" y="40" width="75" height="140"/>`
    : `<path class="d" d="M235 80V40H310V180H235"/>`;
  return {
    type: "dessin",
    vue: [320, 190],
    alt,
    svg: `<polygon class="q" points="10,160 85,160 85,120 160,120 160,80 235,80 235,180 10,180"/>${quatrieme}${textes}`,
  };
}

// Un milliard, chiffre par chiffre, avec le numéro de chaque zéro écrit dessous.
function milliard(alt) {
  const places = [70, 92, 114, 150, 172, 194, 230, 252, 274];
  const zeros = places.map((x) => `
      <text class="gras" x="${x / 1.6}" y="0" text-anchor="middle">0</text>`).join("");
  const numeros = places.map((x, rang) => `
      <text class="petit rouge" x="${x}" y="68" text-anchor="middle">${rang + 1}</text>`).join("");
  return {
    type: "dessin",
    vue: [320, 84],
    alt,
    svg: `<g transform="translate(0 44) scale(1.6)"><text class="gras" x="25" y="0" text-anchor="middle">1</text>${zeros}</g>${numeros}`,
  };
}

// ---- L'atelier des puissances (geants5 à geants9) ----------------------------------------
// Un curseur qu'on traîne sur une glissière, un compteur qui écrit le calcul : voir
// src/ateliers/mondes/puissances.js (« monde: "puissances" »).
function ardoise(puissances, { x = 40, nom = "le curseur", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "puissances", vue: [320, 280], puissances, corps: [{ id: "g", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const PUISSANCES_DE_DEPART = { cle: "puissance", nom: "Au départ" };
const GRANDEURS = { cle: "grandeur", nom: "Le nombre" };
const BATTEMENTS = { cle: "battement", nom: "On compte" };

// ---- La scène de geants9 : une bactérie et un virus, pas à la même échelle ----------------
// La bactérie est un bâtonnet ; le virus, un rond hérissé de huit pointes, une tous les 45°.
function bacterieEtVirus(alt) {
  const dixieme = (n) => Math.round(n * 10) / 10;
  const [cx, cy] = [250, 78];
  let pointes = "";
  for (let k = 0; k < 8; k += 1) {
    const angle = (k * Math.PI) / 4 + Math.PI / 8;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    pointes += `<line class="t" x1="${dixieme(cx + 28 * c)}" y1="${dixieme(cy + 28 * s)}" x2="${dixieme(cx + 38 * c)}" y2="${dixieme(cy + 38 * s)}"/>`
      + `<circle class="rouge" cx="${dixieme(cx + 41 * c)}" cy="${dixieme(cy + 41 * s)}" r="3.5"/>`;
  }
  return {
    type: "dessin",
    vue: [320, 168],
    alt,
    svg: `<text class="petit doux" x="160" y="16" text-anchor="middle">au microscope électronique, pas à la même échelle</text>`
      + `<rect class="vert" x="24" y="56" width="130" height="44" rx="22"/><path class="t" d="M154 78q8 -8 16 0t16 0"/>`
      + `<text class="gras" x="89" y="126" text-anchor="middle">2 µm</text><text class="petit doux" x="89" y="142" text-anchor="middle">une bactérie</text>`
      + pointes + `<circle class="rouge" cx="${cx}" cy="${cy}" r="28"/>`
      + `<text class="gras" x="${cx}" y="146" text-anchor="middle">100 nm</text><text class="petit doux" x="${cx}" y="162" text-anchor="middle">un virus</text>`,
  };
}

// ---- L'atelier de l'ardoise (14 décembre 2026, les étapes neuves de seconde) ----------------
// Un curseur sur la glissière du bas, x = 40 + 240 × s ; le monde de l'ardoise (src/ateliers/mondes/ardoise.js).
function surLArdoise(donnee, { x = 40, nom, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "ardoise", vue: [320, 280], ardoise: donnee, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// ---- geants11 « Huit milliards » (15 décembre 2026, au matin : un manque du parcours de 6e) ----
const LE_COMPTEUR = `<rect class="e" x="20" y="40" width="280" height="64" rx="8"/>
      <text class="gras blanc" x="160" y="82" text-anchor="middle">8231456789</text>
      <text class="petit doux" x="160" y="132" text-anchor="middle">habitants de la Terre, ce matin</text>`;
// La droite des milliards, de 0 à 10 : la population de la Terre en 1800, en 1927, aujourd'hui.
const LA_DROITE_DES_MILLIARDS = (() => {
  const x0 = 20, pas = 28;
  let traits = "";
  for (let n = 0; n <= 10; n++) traits += `M${x0 + pas * n} 72V88`;
  const nombres = [0, 2, 4, 6, 8, 10].map((n) => `<text class="petit" x="${x0 + pas * n}" y="108" text-anchor="middle">${n}</text>`).join("");
  // Les dates de 1800 et de 1927, trop proches, s'écartent : l'une finit à gauche de son point, l'autre commence à droite.
  const points = [[1, "1800", "end", -4], [2, "1927", "start", 4], [8.2, "2025", "middle", 0]].map(([v, an, ancre, decalage]) => `<circle class="p" cx="${(x0 + pas * v).toFixed(1)}" cy="80" r="6"/>` +
    `<text class="petit rouge" x="${(x0 + pas * v + decalage).toFixed(1)}" y="58" text-anchor="${ancre}">${an}</text>`).join("");
  return `<path class="t" d="M${x0} 80H${x0 + pas * 10}${traits}"/>${nombres}${points}
      <text class="petit doux" x="160" y="134" text-anchor="middle">en milliards d'habitants</text>`;
})();

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  geants1: {
    accroche: [
      "Un échiquier a 64 cases. Sur la première, on pose 1 grain de riz. Sur la deuxième, 2 grains. Sur la troisième, 4.",
      "On continue ainsi : chaque case reçoit le double de la case d'avant.",
      "Combien de grains faut-il pour la dernière case, la 64e ?",
    ],
    figure: echiquier("Un échiquier de 64 cases. Les trois premières portent 1, 2 et 4 grains. La dernière, en bas à droite, porte un point d'interrogation."),
    pari: {
      reponses: [
        { id: "a", texte: "Environ 128 grains : une poignée" },
        { id: "b", texte: "Environ un million de grains : un gros sac" },
        { id: "c", texte: "Des milliards de milliards de grains" },
      ],
      bonne: "c",
      relectures: {
        a: "128, c'est 64 × 2. Mais doubler à chaque case, ce n'est pas multiplier une seule fois par 2 : la 8e case porte déjà 128 grains, et il reste 56 cases à doubler.",
        b: "Un million, c'est déjà beaucoup. Pourtant il est dépassé dès la 21e case, et il en reste 43 à doubler. La dernière case demande des milliards de milliards de grains.",
        c: "Gagné. À force de doubler, la dernière case demande environ neuf milliards de milliards de grains.",
      },
    },
    gestes: [
      {
        bouton: "Remplir la première rangée",
        figure: rangee([1, 2, 4, 8, 16, 32, 64, 128], "Les huit cases de la première rangée : 1, 2, 4, 8, 16, 32, 64 et 128 grains."),
        texte: "Sur la première rangée, rien d'inquiétant : 1, 2, 4, 8, 16, 32, 64, 128. La 8e case porte 128 grains, une petite poignée.",
      },
      {
        bouton: "Sauter de rangée en rangée",
        figure: {
          type: "tableau",
          entetes: ["Case", "Grains"],
          lignes: [["8", "128"], ["16", "32 768"], ["24", "8 388 608"], ["32", "2 147 483 648"]],
          surligner: [[3, 1]],
          alt: "Un tableau : case 8, 128 grains ; case 16, 32 768 ; case 24, 8 388 608 ; case 32, 2 147 483 648.",
        },
        texte: "Au bout de la deuxième rangée, la case 16 porte déjà 32 768 grains. La case 24 : plus de 8 millions. La case 32 : plus de 2 milliards. Et on n'est qu'à la moitié de l'échiquier.",
      },
      {
        bouton: "Aller jusqu'à la case 64",
        figure: {
          type: "dessin",
          vue: [320, 112],
          alt: "Sur la case 64, la dernière : 9 223 372 036 854 775 808 grains, environ 9 milliards de milliards.",
          svg: `
            <text class="petit doux" x="160" y="22" text-anchor="middle">Sur la case 64, la dernière :</text>
            <rect class="q" x="44" y="34" width="232" height="30" rx="6"/>
            <text class="gras" x="160" y="54" text-anchor="middle">9 223 372 036 854 775 808</text>
            <text x="160" y="84" text-anchor="middle">grains de riz</text>
            <text class="gras rouge" x="160" y="103" text-anchor="middle">environ 9 milliards de milliards</text>`,
        },
        texte: "De la case 1 à la case 64, on a doublé 63 fois. Sur la dernière case, cela donne environ neuf milliards de milliards de grains : un nombre de 19 chiffres.",
      },
    ],
    aRefaire: "Sur une feuille, dessine huit grandes cases. Pose 1 grain de riz (ou une lentille) sur la première, 2 sur la suivante, et double à chaque case. À partir de quelle case les grains débordent-ils ?",
    defis: [
      {
        type: "nombre",
        consigne: "Tu plies une feuille en deux : 2 épaisseurs. Tu la plies encore en deux : 4 épaisseurs. Combien d'épaisseurs après 5 pliages ?",
        attendu: 32,
        unite: "épaisseurs",
        reussi: "Oui : 2, 4, 8, 16, 32. Chaque pliage double le paquet entier.",
        rate: "Écris le nombre d'épaisseurs après chaque pliage : 2, puis 4, puis…",
        indices: {
          "10": "10, c'est 5 × 2 : tu as ajouté 2 épaisseurs à chaque pliage. Mais chaque pliage double tout le paquet : 2, 4, 8…",
          "16": "16, c'est après 4 pliages. Il en reste un : on double encore une fois.",
        },
      },
      {
        type: "choix",
        consigne: "Dans la boîte A, on ajoute 10 billes chaque jour. Dans la boîte B, on met 1 bille le premier jour, puis son contenu double chaque jour. Laquelle contient le plus de billes le 10e jour ?",
        figure: {
          type: "tableau",
          entetes: ["Jour", "1", "2", "3", "4", "5"],
          lignes: [["Boîte A", "10", "20", "30", "40", "50"], ["Boîte B", "1", "2", "4", "8", "16"]],
          alt: "Les cinq premiers jours. Boîte A : 10, 20, 30, 40, 50 billes. Boîte B : 1, 2, 4, 8, 16 billes.",
        },
        reponses: [
          { id: "a", texte: "La boîte A : elle a beaucoup d'avance" },
          { id: "b", texte: "La boîte B : elle finit par passer devant" },
          { id: "c", texte: "Aucune : elles finissent à égalité" },
        ],
        bonne: "b",
        relectures: {
          a: "La boîte A mène pendant sept jours. Mais continue le tableau : le 8e jour, A contient 80 billes et B en contient 128. Le 10e jour : 100 contre 512.",
          b: "Oui. Le 10e jour, A contient 100 billes et B en contient 512. Ajouter fait avancer d'un pas égal ; doubler démarre lentement, puis s'envole.",
          c: "Continue le tableau jour après jour : le 7e jour, 70 contre 64 ; le 8e, 80 contre 128. B passe devant sans jamais être à égalité, et le 10e jour elle a 512 billes contre 100.",
        },
      },
      {
        type: "nombre",
        consigne: "Imagine une mare où la surface couverte par les nénuphars double chaque jour. Le 30e jour, la mare est entièrement couverte. Quel jour était-elle couverte à moitié ?",
        attendu: 29,
        reussi: "Oui, le 29e jour. Quand la surface double chaque jour, la veille du dernier jour elle n'en est qu'à la moitié. Un doublement fait le plus gros du chemin tout à la fin.",
        rate: "La surface double chaque jour. Si la mare est pleine un jour, qu'en était-il la veille ?",
        indices: {
          "15": "15, c'est la moitié de 30 jours. Mais la surface ne grandit pas d'un même morceau chaque jour : elle double. Pense à la veille du 30e jour.",
          "28": "Du 28e au 30e jour, la surface double deux fois. Le 28e jour, la mare n'est donc couverte qu'au quart.",
        },
      },
    ],
    mots: [
      { mot: "Doubler", texte: "Multiplier par 2. En doublant encore et encore à partir de 1, on obtient 1, 2, 4, 8, 16, 32…" },
      { mot: "2⁶³", texte: "Le nombre de grains de la 64e case. Cette écriture courte veut dire : partir de 1 et doubler 63 fois. Cela fait environ neuf milliards de milliards." },
      { mot: "Lent, puis géant", texte: "Un doublement démarre tout doucement, puis il s'emballe : chaque case porte à elle seule plus de grains que toutes les cases d'avant réunies." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants2: {
    accroche: [
      "Sur une page de cahier, tu lis ceci : un 2 de taille normale, et un petit 5 accroché en haut à droite.",
      "Ce n'est pas une faute : c'est un calcul, écrit en raccourci.",
      "Combien vaut-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 130],
      alt: "Une page de cahier. Au milieu, un grand 2 avec un petit 5 en haut à droite.",
      svg: `
        <rect class="c" x="60" y="10" width="180" height="110" rx="6"/>
        <line class="t fin" opacity="0.25" x1="60" y1="40" x2="240" y2="40"/>
        <line class="t fin" opacity="0.25" x1="60" y1="66" x2="240" y2="66"/>
        <line class="t fin" opacity="0.25" x1="60" y1="92" x2="240" y2="92"/>
        <g transform="translate(128 90) scale(3.2)"><text class="gras" x="0" y="0">2<tspan class="petit rouge" dy="-7">5</tspan></text></g>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "32" },
        { id: "b", texte: "10" },
        { id: "c", texte: "25" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le petit 5 demande d'écrire cinq fois le 2 et de multiplier : 2 × 2 × 2 × 2 × 2 = 32.",
        b: "10, c'est 2 × 5. Mais le petit 5 ne se multiplie pas avec le 2 : il dit combien de 2 on multiplie entre eux. 2 × 2 × 2 × 2 × 2 = 32.",
        c: "25, c'est le 2 et le 5 lus à la suite. Mais le 5 n'est pas à côté du 2, il est en l'air : il dit combien de 2 on multiplie entre eux. Cela donne 32.",
      },
    },
    gestes: [
      {
        bouton: "Dérouler le raccourci",
        figure: {
          type: "dessin",
          vue: [320, 100],
          alt: "Le 2 avec son petit 5, puis le signe égale, puis 2 × 2 × 2 × 2 × 2. Une accolade sous les cinq 2 dit : cinq fois le 2.",
          svg: `
            <g transform="translate(30 46) scale(1.6)">
              <text class="gras" x="6" y="0">2<tspan class="petit rouge" dy="-6">5</tspan></text>
              <text class="gras" x="36" y="0" text-anchor="middle">=</text>
              <text class="gras" x="56" y="0" text-anchor="middle">2</text>
              <text x="68" y="0" text-anchor="middle">×</text>
              <text class="gras" x="80" y="0" text-anchor="middle">2</text>
              <text x="92" y="0" text-anchor="middle">×</text>
              <text class="gras" x="104" y="0" text-anchor="middle">2</text>
              <text x="116" y="0" text-anchor="middle">×</text>
              <text class="gras" x="128" y="0" text-anchor="middle">2</text>
              <text x="140" y="0" text-anchor="middle">×</text>
              <text class="gras" x="152" y="0" text-anchor="middle">2</text>
            </g>
            <path class="t t-rouge" d="M110 56v8h173v-8"/>
            <text class="gras rouge" x="196" y="84" text-anchor="middle">cinq fois le 2</text>`,
        },
        texte: "Le petit 5 dit combien de fois écrire le 2 : cinq fois, avec un signe × entre chaque. Le raccourci se déroule en 2 × 2 × 2 × 2 × 2.",
      },
      {
        bouton: "Calculer de proche en proche",
        figure: {
          type: "tableau",
          entetes: ["Nombre de 2", "Produit", "Résultat"],
          lignes: [["2", "2 × 2", "4"], ["3", "2 × 2 × 2", "8"], ["4", "2 × 2 × 2 × 2", "16"], ["5", "2 × 2 × 2 × 2 × 2", "32"]],
          surligner: [[3, 2]],
          alt: "Un tableau : deux 2 multipliés donnent 4, trois donnent 8, quatre donnent 16, cinq donnent 32.",
        },
        texte: "On multiplie de proche en proche : 2 × 2 = 4, puis 8, puis 16, puis 32. Le calcul caché sur la page vaut 32.",
      },
      {
        bouton: "Comparer avec 2 × 5",
        figure: {
          type: "tableau",
          entetes: ["On écrit", "On calcule", "On trouve"],
          lignes: [["2 × 5", "2 + 2 + 2 + 2 + 2", "10"], ["2⁵", "2 × 2 × 2 × 2 × 2", "32"]],
          alt: "Deux lignes. 2 × 5 : cinq 2 additionnés, 10. Le 2 avec son petit 5 : cinq 2 multipliés, 32.",
        },
        texte: "Dans les deux cas, il y a cinq fois le 2. Avec 2 × 5, on les additionne : 10. Avec le petit 5 en l'air, on les multiplie : 32. Ce n'est pas du tout le même nombre.",
      },
    ],
    aRefaire: "Avec une calculatrice, tape 2 × 2, puis encore × 2, et encore. À chaque fois, note le résultat avec son petit chiffre : 2², 2³, 2⁴… Jusqu'où vas-tu avant de dépasser 1 000 ?",
    defis: [
      {
        type: "choix",
        consigne: "Quel calcul se cache derrière 3⁴ ?",
        reponses: [
          { id: "a", texte: "3 × 4" },
          { id: "b", texte: "4 × 4 × 4" },
          { id: "c", texte: "3 × 3 × 3 × 3" },
        ],
        bonne: "c",
        relectures: {
          a: "3 × 4, ce serait 3 + 3 + 3 + 3. Le petit 4 dit autre chose : il compte les 3 qu'on multiplie entre eux.",
          b: "Tu as échangé les rôles. Le nombre qu'on répète est celui du bas, le 3. Le petit 4 dit combien de fois l'écrire.",
          c: "Oui : quatre fois le 3, multipliés entre eux. Cela fait 81.",
        },
      },
      {
        type: "nombre",
        consigne: "Combien vaut 4³ ?",
        attendu: 64,
        reussi: "Oui : 4 × 4 = 16, puis 16 × 4 = 64.",
        rate: "Écris le produit en entier : le petit 3 dit combien de 4 il contient. Puis calcule de proche en proche.",
        indices: {
          "12": "12, c'est 4 × 3. Le petit 3 ne se multiplie pas avec le 4 : il dit d'écrire trois 4 et de les multiplier entre eux.",
          "81": "81, c'est 3 × 3 × 3 × 3 : tu as échangé les rôles. Ici, c'est le 4 qu'on écrit trois fois.",
          "16": "16, c'est 4 × 4 : il n'y a que deux 4. Le petit 3 en demande trois.",
        },
      },
      {
        type: "ranger",
        consigne: "Calcule chaque nombre, puis range-les du plus petit au plus grand.",
        elements: [
          { id: "a", texte: "2⁵" },
          { id: "b", texte: "5²" },
          { id: "c", texte: "2 × 5" },
          { id: "d", texte: "3³" },
        ],
        ordre: ["c", "b", "d", "a"],
        reussi: "Oui : 2 × 5 = 10, puis 5² = 25, puis 3³ = 27, puis 2⁵ = 32. Avec le petit chiffre, échanger les deux nombres change tout : 5² et 2⁵ ne valent pas pareil.",
        rate: "Déroule chaque raccourci avant de ranger : 5², c'est 5 × 5, et 2⁵, c'est cinq 2 multipliés entre eux. Aucun des deux ne vaut 2 × 5.",
      },
    ],
    mots: [
      { mot: "Puissance", texte: "2⁵ se lit « 2 puissance 5 ». C'est 2 × 2 × 2 × 2 × 2, soit 32." },
      { mot: "L'exposant", texte: "C'est le nom du petit chiffre en l'air. Il dit combien de fois le nombre du bas est écrit dans le produit." },
      { mot: "Multiplier, pas additionner", texte: "2 × 5 additionne cinq 2 : cela fait 10. 2 puissance 5 multiplie cinq 2 : cela fait 32." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants3: {
    accroche: [
      "Mille s'écrit 1 000. Un million s'écrit 1 000 000 : on se perd vite dans les zéros.",
      "Il existe une écriture courte. Pour mille, c'est 10³.",
      "Avec la même écriture, comment s'écrit un million ?",
    ],
    figure: {
      type: "tableau",
      entetes: ["En lettres", "En chiffres", "En court"],
      lignes: [["mille", "1 000", "10³"], ["un million", "1 000 000", "?"]],
      surligner: [[1, 2]],
      alt: "Un tableau. Mille : 1 000, et en court 10 avec un petit 3. Un million : 1 000 000, et en court un point d'interrogation.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "10⁷ : un million a sept chiffres" },
        { id: "b", texte: "10⁶ : un million a six zéros" },
        { id: "c", texte: "10⁴ : le million vient après mille" },
      ],
      bonne: "b",
      relectures: {
        a: "Un million a bien sept chiffres. Mais regarde mille : quatre chiffres, et pourtant 10³. Ce qu'on compte, ce sont les zéros : trois pour mille, six pour un million.",
        b: "Gagné. Mille a trois zéros et s'écrit 10³. Un million a six zéros : il s'écrit 10⁶.",
        c: "10⁴, c'est 10 × 10 × 10 × 10 : dix mille. Pour arriver au million, il faut multiplier six 10 entre eux : 10⁶.",
      },
    },
    gestes: [
      {
        bouton: "Dérouler 10³",
        figure: {
          type: "tableau",
          entetes: ["On écrit", "On calcule", "On trouve"],
          lignes: [["10¹", "10", "10"], ["10²", "10 × 10", "100"], ["10³", "10 × 10 × 10", "1 000"]],
          surligner: [[2, 2]],
          alt: "Un tableau : 10 puissance 1 vaut 10 ; 10 puissance 2, c'est 10 × 10, soit 100 ; 10 puissance 3, c'est 10 × 10 × 10, soit 1 000.",
        },
        texte: "10³, c'est trois 10 multipliés entre eux. Chaque multiplication par 10 pose un zéro de plus à droite : 10, 100, 1 000. Trois 10, trois zéros.",
      },
      {
        bouton: "Continuer jusqu'au million",
        figure: {
          type: "tableau",
          entetes: ["On écrit", "On trouve"],
          lignes: [["10⁴", "10 000"], ["10⁵", "100 000"], ["10⁶", "1 000 000"]],
          surligner: [[2, 1]],
          alt: "Un tableau : 10 puissance 4 vaut 10 000 ; 10 puissance 5 vaut 100 000 ; 10 puissance 6 vaut 1 000 000.",
        },
        texte: "Encore trois multiplications par 10, encore trois zéros. Un million a six zéros : c'est 10⁶. Le petit chiffre compte les zéros écrits derrière le 1.",
      },
      {
        bouton: "Compter les zéros d'un milliard",
        figure: milliard("Le nombre 1 000 000 000. Sous chaque zéro, son numéro, de 1 à 9."),
        texte: "Un milliard s'écrit 1 000 000 000. Derrière le 1, on compte neuf zéros. Un milliard, c'est donc 10⁹.",
      },
    ],
    aRefaire: "Écris un 1 au bord d'une longue bande de papier, puis ajoute des zéros un par un. À chaque zéro, dis le nom du nombre à voix haute : dix, cent, mille, dix mille…",
    defis: [
      {
        type: "nombre",
        consigne: "Écris 10⁴ en entier, avec tous ses chiffres.",
        attendu: 10000,
        reussi: "Oui : 10 000, un 1 suivi de quatre zéros. C'est dix mille.",
        rate: "Le petit 4 te dit combien de zéros écrire derrière le 1.",
        indices: {
          "40": "40, c'est 10 × 4. Ici, le petit 4 demande d'écrire quatre 10 et de les multiplier : 10 × 10 × 10 × 10.",
          "100000": "Tu as écrit cinq zéros. Le petit 4 compte les zéros derrière le 1 : il en faut quatre, pas un de plus.",
          "1000": "Trois zéros, c'est 10³. Pour 10⁴, il en faut un de plus.",
        },
      },
      {
        type: "choix",
        consigne: "On multiplie un million par mille : 1 000 000 × 1 000. Comment s'écrit le résultat ?",
        reponses: [
          { id: "a", texte: "10⁹" },
          { id: "b", texte: "10¹⁸" },
          { id: "c", texte: "10⁷" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Multiplier par mille ajoute trois zéros aux six zéros du million : neuf zéros. 10⁹, c'est un milliard.",
          b: "18, c'est 6 × 3. Mais multiplier par mille ajoute seulement trois zéros à ceux du million : six zéros, plus trois, cela fait neuf.",
          c: "Un seul zéro de plus, c'est multiplier par 10. Multiplier par mille en ajoute trois : six plus trois, neuf zéros.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les égalités vraies.",
        elements: [
          { id: "a", texte: "10² = 20" },
          { id: "b", texte: "10⁴ = 10 000" },
          { id: "c", texte: "10⁶ = 10 000 000" },
          { id: "d", texte: "10¹ = 10" },
          { id: "e", texte: "10⁵ = 100 000" },
        ],
        bonnes: ["b", "d", "e"],
        reussi: "Oui. 10² vaut 100, pas 20. Et 10⁶ est un 1 suivi de six zéros : dans 10 000 000, il y en a sept.",
        rate: "Pour chaque égalité, compte les zéros derrière le 1 : il en faut autant que le dit le petit chiffre. Et souviens-toi : 10², ce n'est pas 10 × 2.",
      },
    ],
    mots: [
      { mot: "Puissance de 10", texte: "Un produit de plusieurs 10 : 10³ = 10 × 10 × 10 = 1 000. On lit « 10 puissance 3 »." },
      { mot: "L'exposant compte les zéros", texte: "10³ vaut 1 000 : trois zéros. Un million, c'est 10 puissance 6 : six zéros." },
      { mot: "Un milliard", texte: "Mille millions : 1 000 000 000. Neuf zéros, donc 10⁹." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants4: {
    accroche: [
      "Colle ton œil sur ta règle : entre deux petits traits, il y a 1 mm.",
      "Recule : un grand pas mesure à peu près 1 m, soit 1 000 mm. Recule encore : 1 km, c'est 1 000 m.",
      "Combien de millimètres y a-t-il dans 1 km ?",
    ],
    figure: escalier(0, "Un escalier de trois marches : 1 mm, 1 m, 1 km. Sous le mètre : 1 000 mm. Sous le kilomètre : un point d'interrogation."),
    pari: {
      reponses: [
        { id: "a", texte: "2 000 mm" },
        { id: "b", texte: "100 000 mm" },
        { id: "c", texte: "1 000 000 mm" },
      ],
      bonne: "c",
      relectures: {
        a: "2 000, c'est 1 000 + 1 000. Mais chacun des 1 000 mètres du kilomètre contient lui-même 1 000 mm : il faut mille fois 1 000, donc un million.",
        b: "Presque : il manque un zéro. Mille fois 1 000, c'est un 1 suivi de six zéros : 1 000 000.",
        c: "Gagné. 1 km, c'est 1 000 m, et chaque mètre fait 1 000 mm : mille fois mille, un million.",
      },
    },
    gestes: [
      {
        bouton: "Du millimètre au mètre",
        figure: escalier(1, "L'escalier. La première marche, du millimètre au mètre, multiplie par 1 000 : 1 m, c'est 1 000 mm."),
        texte: "Première marche : du millimètre au mètre, c'est 1 000 fois plus grand. Mille petits écarts de la règle, mis bout à bout, font un grand pas.",
      },
      {
        bouton: "Du mètre au kilomètre",
        figure: escalier(2, "L'escalier. La deuxième marche, du mètre au kilomètre, multiplie encore par 1 000 : 1 km, c'est un million de millimètres."),
        texte: "Deuxième marche : du mètre au kilomètre, encore 1 000 fois plus grand. Deux marches de suite : 1 000 × 1 000, un million. Dans 1 km, il y a 1 000 000 mm.",
      },
      {
        bouton: "Reculer encore d'un cran",
        figure: escalier(3, "L'escalier, avec une marche de plus : 1 000 km. Trois marches qui multiplient chacune par 1 000 : un milliard de millimètres."),
        texte: "Une marche de plus : 1 000 km, un très long voyage. En millimètres : 1 000 × 1 000 × 1 000, un milliard. Trois marches suffisent pour passer du trait de la règle au grand voyage.",
      },
    ],
    aRefaire: "Cherche autour de toi une chose d'environ 1 mm, une chose d'environ 1 m, et un endroit à environ 1 km de chez toi. De l'une à l'autre, il y a chaque fois une marche de mille.",
    defis: [
      {
        type: "nombre",
        consigne: "Pour les masses, c'est le même escalier : 1 g, c'est 1 000 mg, et 1 kg, c'est 1 000 g. Combien de milligrammes y a-t-il dans 1 kg ?",
        attendu: 1000000,
        unite: "mg",
        reussi: "Oui : mille fois mille, un million de milligrammes dans 1 kg.",
        rate: "Il y a deux marches à monter, et chacune multiplie par 1 000.",
        indices: {
          "2000": "2 000, c'est 1 000 + 1 000. Mais chacun des 1 000 grammes contient lui-même 1 000 mg : les marches se multiplient.",
          "1000": "1 000, c'est une seule marche. Du milligramme au kilogramme, il y en a deux.",
          "100000": "Il manque un zéro : mille fois mille, c'est un 1 suivi de six zéros.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces longueurs, de la plus courte à la plus longue.",
        elements: [
          { id: "a", texte: "2 km" },
          { id: "b", texte: "500 mm" },
          { id: "c", texte: "3 m" },
          { id: "d", texte: "1 000 000 mm" },
        ],
        ordre: ["b", "c", "d", "a"],
        reussi: "Oui : 500 mm, c'est un demi-mètre ; puis 3 m ; puis 1 000 000 mm, qui font 1 km ; puis 2 km.",
        rate: "Ne te fie pas à la taille des nombres : regarde aussi l'unité. Mets tout sur la même marche, par exemple en mètres : 1 000 mm font 1 m.",
      },
      {
        type: "choix",
        consigne: "Du milligramme à la tonne, il y a trois marches de mille : milligramme, gramme, kilogramme, tonne. Combien de milligrammes y a-t-il dans 1 tonne ?",
        reponses: [
          { id: "a", texte: "3 000" },
          { id: "b", texte: "Un milliard" },
          { id: "c", texte: "Un million" },
        ],
        bonne: "b",
        relectures: {
          a: "3 000, c'est 3 × 1 000 : tu as additionné les marches. Elles se multiplient : 1 000 × 1 000 × 1 000.",
          b: "Oui : 1 000 × 1 000 × 1 000. Trois marches de mille, c'est un milliard.",
          c: "Un million, c'est deux marches : du milligramme au kilogramme. Jusqu'à la tonne, il y en a une troisième.",
        },
      },
    ],
    mots: [
      { mot: "Ordre de grandeur", texte: "La taille d'une chose, dite en gros : plutôt 1 mm, 1 m ou 1 km ? On ne cherche pas le nombre exact, on cherche la bonne marche." },
      { mot: "Une marche de mille", texte: "Du millimètre au mètre, du mètre au kilomètre : chaque marche multiplie par 1 000." },
      { mot: "Trois marches", texte: "1 000 × 1 000 × 1 000 : un milliard. Les marches se multiplient, elles ne s'additionnent pas." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier des puissances, les puissances de dix
  // =====================================================================================
  geants5: {
    accroche: [
      "Le zoom repart dans l'autre sens : dix fois plus près, puis encore dix fois.",
      "Un cheveu, une cellule, un atome : des tailles avec des zéros sans fin après la virgule.",
      "Comment les écrire sans aligner tous ces zéros ?",
    ],
    figure: ardoise({ mode: "echelle" }, { x: 225, nom: "l'exposant", alt: "Une échelle des puissances de dix de mètres, de 10 puissance moins 10 à 10 puissance 3, et un carré qui grandit d'un cran à l'autre. Une glissière choisit l'exposant." }),
    pari: {
      reponses: [
        { id: "a", texte: "Avec une puissance de dix négative : 10⁻³" },
        { id: "b", texte: "Avec des fractions à rallonge" },
        { id: "c", texte: "On ne peut pas : il faut tous les zéros" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 10⁻³ m, c'est 0,001 m, un millimètre. L'exposant négatif dit combien de fois on divise par dix. Zoome pour le voir.",
        b: "Une fraction comme 1/1 000 marche, mais 1/10 000 000 000 devient vite illisible. Il y a plus court : une puissance de dix négative. Zoome pour la voir.",
        c: "On peut : une puissance de dix négative dit où tombe le chiffre, sans écrire les zéros. Zoome pour la voir.",
      },
    },
    gestes: [
      {
        bouton: "Zoomer",
        figure: ardoise({ mode: "echelle" }, { x: 225, nom: "l'exposant", alt: "L'échelle. À chaque cran vers la gauche, l'exposant baisse de un et la taille est divisée par dix." }),
        texte: "Traîne l'exposant vers la gauche : 10⁻¹ m = 0,1 m, une main ; 10⁻³ m = 0,001 m, une fourmi ; 10⁻⁶ m, une bactérie. Un exposant négatif dit « divisé par » : 10⁻³ = 1/10³ = 0,001. À chaque cran vers le petit, l'exposant baisse de un.",
      },
      {
        bouton: "Jusqu'à l'atome",
        figure: ardoise({ mode: "echelle" }, { x: 40, nom: "l'exposant", alt: "L'échelle tout à gauche : 10 puissance moins 10 mètre, un atome." }),
        texte: "10⁻¹⁰ m, un atome : 0,000 000 000 1 m, avec le 1 au dixième chiffre après la virgule. L'exposant dit où il tombe. Un millimètre vaut 10⁻³ m, un micromètre 10⁻⁶ m, un nanomètre 10⁻⁹ m.",
      },
    ],
    aRefaire: "Sur une règle, regarde un millimètre : c'est 10⁻³ m. À la loupe, combien de cheveux posés côte à côte font un millimètre ? Déduis-en l'épaisseur d'un cheveu, en millimètres puis en puissance de dix.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve la taille d'une bactérie sur l'échelle. Lâche le curseur dessus.",
        figure: ardoise({ mode: "echelle" }, { x: 225, nom: "l'exposant", objectif: { corps: "g", mode: "arreter", mesure: { cle: "exposant", min: -6, max: -6 } }, alt: "L'échelle des puissances de dix et la glissière de l'exposant." }),
        reussi: "Oui : 10⁻⁶ m, un micromètre, un millième de millimètre. Mille bactéries en file font un millimètre.",
        rate: "Une bactérie est mille fois plus petite qu'une fourmi : trois crans sous 10⁻³.",
      },
      {
        type: "nombre",
        consigne: "10⁻² m, c'est combien de centimètres ?",
        attendu: 1,
        unite: "cm",
        reussi: "Oui : 10⁻² m = 0,01 m = 1 cm. Un centimètre, c'est un centième de mètre.",
        rate: "10⁻² = 1/100 : un centième de mètre. Combien de centimètres ?",
        indices: {
          "0.01": "C'est la bonne taille, mais en mètres. En centimètres : 0,01 m = 1 cm.",
          "100": "10² ferait 100 ; avec l'exposant négatif, on divise par 100.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 10⁻² est-il un nombre négatif ?",
        reponses: [
          { id: "a", texte: "Oui : il y a un signe moins" },
          { id: "b", texte: "Non : c'est 0,01, positif mais petit" },
          { id: "c", texte: "Oui : il vaut −100" },
        ],
        bonne: "b",
        relectures: {
          a: "Le moins est dans l'exposant, pas devant le nombre : il dit « divisé par ». 10⁻² = 0,01, un nombre positif.",
          b: "Oui : 10⁻² = 1/100 = 0,01. Plus petit que 1, mais plus grand que 0.",
          c: "−100 s'écrirait −10². 10⁻², c'est 1 divisé par 100 : 0,01.",
        },
      },
    ],
    mots: [
      { mot: "L'exposant négatif", texte: "10⁻³ = 1/10³ = 0,001 : le moins dans l'exposant dit « divisé par »." },
      { mot: "Du mètre à l'atome", texte: "Un millimètre, 10⁻³ m ; une bactérie, 10⁻⁶ m ; un atome, 10⁻¹⁰ m." },
      { mot: "Petit, pas négatif", texte: "10⁻² est positif : c'est un centième, plus petit que 1 mais plus grand que 0." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants6: {
    accroche: [
      "Multiplier 10³ par 10⁴ : mille fois dix mille.",
      "Écrire tous les zéros, c'est long, et on s'y perd vite.",
      "Existe-t-il un raccourci ?",
    ],
    figure: ardoise({ mode: "exposants" }, { x: 136, nom: "b, l'exposant", alt: "Le calcul posé : 1 000 multiplié par une puissance de dix choisie à la glissière, et le résultat écrit en entier." }),
    pari: {
      reponses: [
        { id: "a", texte: "Additionner les exposants : 10⁷" },
        { id: "b", texte: "Multiplier les exposants : 10¹²" },
        { id: "c", texte: "Ajouter les nombres : 11 000" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : les trois zéros de 1 000 et les quatre de 10 000 se mettent bout à bout, sept zéros. Multiplie pour le voir.",
        b: "Douze zéros, c'est trop : 1 000 × 10 000 = 10 000 000, sept zéros. Les exposants s'additionnent. Multiplie pour le voir.",
        c: "11 000, c'est 1 000 + 10 000, une addition. Le produit est bien plus grand : 10 000 000. Multiplie pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Multiplier",
        figure: ardoise({ mode: "exposants" }, { x: 136, nom: "b, l'exposant", alt: "Le calcul. Avec b = 4, le résultat a sept zéros." }),
        texte: "Traîne b jusqu'à 4 : 10³ × 10⁴ = 1 000 × 10 000 = 10 000 000 = 10⁷. Les zéros se mettent bout à bout : 3 + 4 = 7. Pour multiplier deux puissances de dix, on additionne les exposants.",
      },
      {
        bouton: "Avec un exposant négatif",
        figure: ardoise({ mode: "exposants" }, { x: 136, nom: "b, l'exposant", alt: "Le calcul. Avec b = −2, le résultat n'a plus qu'un zéro : 10." }),
        texte: "10³ × 10⁻² = 10¹ = 10 : multiplier par 10⁻², c'est diviser par 100. Diviser, c'est soustraire les exposants : 10⁷ ÷ 10² = 10⁵. Et (10²)³ = 10² × 10² × 10² = 10⁶ : on les multiplie.",
      },
      {
        bouton: "Changer de départ",
        figure: ardoise({ mode: "exposants" }, { x: 136, nom: "b, l'exposant", reglages: [PUISSANCES_DE_DEPART], alt: "Le calcul, avec un réglage : partir de 10³, de 10² ou de 10⁵." }),
        texte: "10⁵ × 10³ = 10⁸ ; 10² × 10² = 10⁴. La règle marche pour tous les nombres : 2³ × 2⁴ = 2⁷ = 128. L'exposant compte les facteurs ; en multipliant, on les met bout à bout.",
      },
    ],
    aRefaire: "Avec une calculatrice, vérifie que 2³ × 2⁴ donne 2⁷, puis que 3² × 3³ donne 3⁵. Essaie ensuite 2³ + 2⁴ : est-ce aussi 2⁷ ?",
    defis: [
      {
        type: "atelier",
        consigne: "En partant de 10⁵, trouve b pour que 10⁵ × 10ᵇ fasse 100. Lâche le curseur au bon endroit.",
        figure: ardoise({ mode: "exposants", puissance: 5 }, { x: 136, nom: "b, l'exposant", objectif: { corps: "g", mode: "arreter", mesure: { cle: "exposant", min: 2, max: 2 } }, alt: "Le calcul qui part de 10 puissance 5, et la glissière de b." }),
        reussi: "Oui : 10⁵ × 10⁻³ = 10² = 100. Multiplier par 10⁻³, c'est diviser par mille.",
        rate: "100 = 10². Il faut 5 + b = 2 : quel nombre b ?",
      },
      {
        type: "nombre",
        consigne: "10⁸ ÷ 10³ = 10 à la puissance combien ?",
        attendu: 5,
        reussi: "Oui : 10⁸ ÷ 10³ = 10⁸⁻³ = 10⁵. Diviser, c'est soustraire les exposants.",
        rate: "En divisant, on soustrait les exposants : 8 − 3.",
        indices: {
          "11": "Tu as additionné : c'est pour la multiplication. En divisant, on soustrait.",
          "24": "On ne multiplie pas les exposants pour une division : on les soustrait.",
        },
      },
      {
        // La puissance d'une puissance (23/12/2026, PROCHAINE-TRANCHE.md partie C) : un quatrième défi, par
        // exception au moule, avant le piège, qui reste le dernier.
        type: "nombre",
        consigne: "(10²)³ = 10 à la puissance combien ?",
        attendu: 6,
        reussi: "Oui : (10²)³ = 10² × 10² × 10² = 10⁶. Trois fois l'exposant 2 : on multiplie, 2 × 3.",
        rate: "(10²)³, c'est 10² × 10² × 10² : combien d'exposants 2 ajoutés ?",
        indices: {
          "5": "Tu as ajouté 2 et 3. Mais (10²)³ = 10² × 10² × 10² : trois fois l'exposant 2, donc 2 × 3.",
          "8": "Tu as calculé 2³. Les exposants ne s'élèvent pas l'un à l'autre : 10² trois fois, c'est 2 + 2 + 2.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 10² + 10³, est-ce 10⁵ ?",
        reponses: [
          { id: "a", texte: "Oui : on additionne les exposants" },
          { id: "b", texte: "Non : c'est 1 100" },
          { id: "c", texte: "Non : c'est 10⁶" },
        ],
        bonne: "b",
        relectures: {
          a: "On additionne les exposants pour un produit, pas pour une somme. 100 + 1 000 = 1 100, bien loin de 100 000.",
          b: "Oui : 100 + 1 000 = 1 100. Aucune règle d'exposants pour une addition.",
          c: "10⁶, c'est un million. 100 + 1 000 = 1 100 : pour une somme, on calcule.",
        },
      },
    ],
    mots: [
      { mot: "Multiplier des puissances", texte: "10³ × 10⁴ = 10⁷ : pour un produit, les exposants s'additionnent." },
      { mot: "Diviser, élever", texte: "Diviser, c'est soustraire les exposants : 10⁷ ÷ 10² = 10⁵. Élever au cube, c'est les multiplier : (10²)³ = 10⁶." },
      { mot: "Pas pour l'addition", texte: "10² + 10³ = 1 100 : aucune règle d'exposants pour une somme." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants7: {
    accroche: [
      "De la Terre au Soleil : environ 150 000 000 km. Une bactérie : environ 0,000 002 m.",
      "Des zéros à n'en plus finir, impossibles à comparer d'un coup d'œil.",
      "Comment ranger ces nombres dans une valise de quelques signes ?",
    ],
    figure: ardoise({ mode: "valise" }, { x: 160, nom: "l'exposant", alt: "Un grand nombre écrit sous la forme d'un nombre fois une puissance de dix. Une glissière déplace la virgule en changeant l'exposant." }),
    pari: {
      reponses: [
        { id: "a", texte: "Un chiffre avant la virgule, puis une puissance de dix" },
        { id: "b", texte: "En enlevant les zéros" },
        { id: "c", texte: "Avec des lettres, comme M ou G" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 1,5 × 10⁸ km. Un seul chiffre avant la virgule, et la puissance de dix dit la taille. Déplace la virgule pour le voir.",
        b: "Sans les zéros, 150 000 000 deviendrait 15 : on ne saurait plus sa taille. Il faut garder la puissance de dix. Déplace la virgule.",
        c: "Les lettres existent (mégamètre, gigamètre), mais il en faut une par taille. La puissance de dix marche pour toutes. Déplace la virgule.",
      },
    },
    gestes: [
      {
        bouton: "Déplacer la virgule",
        figure: ardoise({ mode: "valise" }, { x: 160, nom: "l'exposant", alt: "Le nombre du Soleil. Quand l'exposant monte, la virgule recule et le nombre devant rapetisse." }),
        texte: "Traîne l'exposant : 150 000 000 = 15 × 10⁷ = 1,5 × 10⁸. Quand le nombre devant est entre 1 et 10, c'est l'écriture scientifique : un seul chiffre avant la virgule, et la puissance de dix qui dit la taille.",
      },
      {
        bouton: "Les petits et les grands",
        figure: ardoise({ mode: "valise" }, { x: 160, nom: "l'exposant", reglages: [GRANDEURS], alt: "La valise, avec un réglage : la distance du Soleil, une bactérie, les humains sur Terre." }),
        texte: "Une bactérie : 0,000 002 m = 2 × 10⁻⁶ m. Les humains sur Terre : 8 000 000 000 = 8 × 10⁹. Pour comparer, on regarde d'abord l'exposant : 10⁹ dépasse 10⁸, quels que soient les chiffres devant.",
      },
    ],
    aRefaire: "Cherche dans un journal ou un livre un très grand ou un très petit nombre : la population d'un pays, une distance dans l'espace, la taille d'un microbe. Écris-le en écriture scientifique.",
    defis: [
      {
        type: "atelier",
        consigne: "Écris en écriture scientifique le nombre des humains sur Terre. Lâche le curseur au bon endroit.",
        figure: ardoise({ mode: "valise", grandeur: 3 }, { x: 160, nom: "l'exposant", objectif: { corps: "g", mode: "arreter", mesure: { cle: "scientifique", min: 1 } }, alt: "La valise du nombre des humains, et la glissière de l'exposant." }),
        reussi: "Oui : 8 000 000 000 = 8 × 10⁹. Neuf chiffres derrière le 8 : l'exposant les compte.",
        rate: "Il faut un seul chiffre avant la virgule : déplace-la jusqu'à 8.",
      },
      {
        type: "nombre",
        consigne: "3,2 × 10⁴, c'est combien ?",
        attendu: 32000,
        reussi: "Oui : la virgule avance de quatre crans, 3,2 devient 32 000.",
        rate: "× 10⁴, c'est avancer la virgule de quatre crans vers la droite.",
        indices: {
          "320000": "Cinq crans, c'est un de trop : × 10⁴ avance la virgule de quatre.",
          "3200": "Trois crans seulement : il en faut quatre.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 25 × 10³ est-il écrit en écriture scientifique ?",
        reponses: [
          { id: "a", texte: "Oui : il y a une puissance de dix" },
          { id: "b", texte: "Non : il faut 2,5 × 10⁴" },
          { id: "c", texte: "Oui, puisqu'il vaut 25 000" },
        ],
        bonne: "b",
        relectures: {
          a: "Une puissance de dix ne suffit pas : le nombre devant doit être entre 1 et 10. 25 × 10³ = 2,5 × 10⁴.",
          b: "Oui : 25 n'est pas entre 1 et 10. On recule la virgule d'un cran, et l'exposant gagne un : 2,5 × 10⁴.",
          c: "Il vaut bien 25 000, mais l'écriture scientifique veut un seul chiffre avant la virgule : 2,5 × 10⁴.",
        },
      },
    ],
    mots: [
      { mot: "L'écriture scientifique", texte: "Un nombre entre 1 et 10, fois une puissance de dix : 1,5 × 10⁸." },
      { mot: "Comparer d'un coup d'œil", texte: "On compare d'abord les exposants : 8 × 10⁹ dépasse 9 × 10⁸." },
      { mot: "La virgule voyage", texte: "Chaque cran de la virgule vers la gauche ajoute 1 à l'exposant ; vers la droite, il en retire 1." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants8: {
    accroche: [
      "Combien de fois ton cœur bat-il en un an ?",
      "Pas de calculatrice : seulement des nombres ronds.",
      "Une puissance de dix suffit-elle pour répondre ?",
    ],
    figure: ardoise({ mode: "louche" }, { nom: "la durée", alt: "Un cœur qui bat, et des carrés, un par puissance de dix du nombre de battements. Une glissière choisit la durée, d'une minute à cent ans." }),
    pari: {
      reponses: [
        { id: "a", texte: "Environ quarante millions : 4 × 10⁷" },
        { id: "b", texte: "Environ quarante mille" },
        { id: "c", texte: "Environ quatre milliards" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 4 × 10⁷, quarante millions de battements par an. Allonge la durée pour suivre le compte.",
        b: "Quarante mille, c'est à peine plus de 9 heures de battements. En un an, c'est mille fois plus. Allonge la durée.",
        c: "Quatre milliards, c'est le compte d'une vie entière, pas d'un an. Allonge la durée pour suivre le compte.",
      },
    },
    gestes: [
      {
        bouton: "Allonger la durée",
        figure: ardoise({ mode: "louche" }, { nom: "la durée", alt: "Le cœur et ses carrés. Quand la durée s'allonge, un carré s'ajoute à chaque puissance de dix." }),
        texte: "Traîne la durée : 70 battements par minute, environ 4 000 par heure, 100 000 par jour, 40 millions par an : 4 × 10⁷. L'ordre de grandeur, c'est la bonne puissance de dix ; on arrondit chaque nombre, et on ne garde qu'un chiffre.",
      },
      {
        bouton: "Respirer",
        figure: ardoise({ mode: "louche" }, { nom: "la durée", reglages: [BATTEMENTS], alt: "Le compte, avec un réglage : le cœur ou la respiration." }),
        texte: "La respiration, 15 fois par minute : 8 millions de fois par an, 8 × 10⁶. Arrondir 70 à 100 ou 365 à 400 décale le résultat, mais garde la bonne puissance de dix : c'est elle qui compte.",
      },
    ],
    aRefaire: "Compte tes battements de cœur pendant 15 secondes, deux doigts sur le cou, et multiplie par 4. Estime à la louche combien de fois il a battu depuis ta naissance, puis vérifie à la calculatrice.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve une durée où le cœur a battu environ un milliard de fois : un chiffre, fois 10⁹.",
        figure: ardoise({ mode: "louche" }, { nom: "la durée", objectif: { corps: "g", mode: "arreter", mesure: { cle: "ordre", min: 9, max: 9 } }, alt: "Le cœur, ses carrés et la glissière de la durée." }),
        reussi: "Oui : en 30 ans, environ un milliard de battements, 1 × 10⁹ ; en 80 ans, trois milliards. Une vie, c'est deux ou trois milliards de battements.",
        rate: "Un an, c'est 4 × 10⁷. Pour gagner deux puissances de dix, il faut environ cent fois plus de temps… ou un peu moins.",
      },
      {
        type: "nombre",
        consigne: "À la louche, combien de secondes dans une journée ? Arrondis 24 à 20 et 3 600 à 4 000, puis donne le résultat.",
        attendu: 80000,
        reussi: "Oui : 20 × 4 000 = 80 000, soit 8 × 10⁴. Le vrai compte, 86 400, a la même puissance de dix.",
        rate: "Multiplie les deux nombres arrondis : 20 × 4 000.",
        indices: {
          "86400": "C'est le vrai compte, très bien ! À la louche, avec les nombres arrondis : 20 × 4 000.",
          "8000": "Il manque un zéro : 20 × 4 000 = 80 000.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une vie humaine dure environ 80 ans. Cela fait-il plus ou moins d'un milliard de secondes ?",
        reponses: [
          { id: "a", texte: "Moins : un milliard, c'est énorme" },
          { id: "b", texte: "Plus : environ deux milliards et demi" },
          { id: "c", texte: "Pile un milliard" },
        ],
        bonne: "b",
        relectures: {
          a: "Un an compte environ 3 × 10⁷ secondes ; 80 ans, 80 fois plus : 2,5 × 10⁹. Un milliard de secondes, c'est seulement 32 ans.",
          b: "Oui : 80 × 3 × 10⁷ ≈ 2,5 × 10⁹ secondes. On fête son milliardième seconde vers 32 ans.",
          c: "Un milliard de secondes, c'est environ 32 ans. 80 ans en font deux fois et demie plus.",
        },
      },
    ],
    mots: [
      { mot: "L'ordre de grandeur", texte: "La bonne puissance de dix : 4 × 10⁷ battements par an, et non 10⁶ ou 10⁹." },
      { mot: "Calculer à la louche", texte: "On arrondit chaque nombre, on compte les puissances de dix, on ne garde qu'un chiffre." },
      { mot: "Un milliard de secondes", texte: "Environ 32 ans : une vie en compte deux ou trois." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Ajoutée le 14 décembre 2026, au bout de l'île : les préfixes de nano à giga (la 4e).
  geants9: {
    accroche: [
      "Au microscope électronique, une bactérie mesure 2 µm de long, et un virus 100 nm.",
      "À lire les nombres seuls, 100 écrase 2.",
      "Combien de ces virus, mis bout à bout, font la longueur de la bactérie ?",
    ],
    figure: bacterieEtVirus("À gauche, une bactérie en forme de bâtonnet, marquée 2 µm. À droite, un virus rond hérissé de pointes, marqué 100 nm. Les deux dessins ne sont pas à la même échelle."),
    pari: {
      reponses: [
        { id: "a", texte: "Aucun : 100 contre 2, le virus est le plus long" },
        { id: "b", texte: "Deux mille : un virus par nanomètre" },
        { id: "c", texte: "Vingt : la bactérie est vingt fois plus longue" },
      ],
      bonne: "c",
      relectures: {
        a: "Les nombres seuls trompent : 2 µm et 100 nm ne sont pas dans la même unité. Un micromètre vaut mille nanomètres, donc 2 µm = 2 000 nm, vingt fois plus que 100 nm.",
        b: "2 µm = 2 000 nm, c'est juste. Mais chaque virus prend 100 nm de la longueur, pas 1 nm : 2 000 ÷ 100 = 20 virus, pas 2 000.",
        c: "Gagné. Un micromètre vaut mille nanomètres : 2 µm = 2 000 nm. Et 2 000 ÷ 100 = 20 : vingt virus bout à bout font une bactérie.",
      },
    },
    gestes: [
      {
        bouton: "Parcourir l'échelle",
        figure: ardoise({ mode: "prefixes" }, { x: 160, nom: "l'exposant", alt: "Une échelle des puissances de dix de mètres, de 10 puissance moins 9 à 10 puissance 9, nommées tous les trois crans : nm, µm, mm, m, km, Mm, Gm. Une glissière choisit l'exposant." }),
        texte: "Traîne le curseur : à chaque cran, la longueur est multipliée par dix. Certains crans ont un nom, le préfixe, collé devant le mètre : milli (10⁻³), micro (10⁻⁶), nano (10⁻⁹) vers le petit ; kilo (10³), méga (10⁶), giga (10⁹) vers le grand. Va voir le virus, puis la bactérie.",
      },
      {
        bouton: "Passer à la même unité",
        figure: { type: "tableau", entetes: ["", "En mètres", "En nanomètres"], lignes: [["la bactérie", "2 × 10⁻⁶ m", "2 000 nm"], ["le virus", "10⁻⁷ m", "100 nm"]], alt: "Un tableau : la bactérie mesure 2 fois 10 puissance moins 6 mètre, soit 2 000 nm ; le virus 10 puissance moins 7 mètre, soit 100 nm." },
        texte: "Pour comparer, il faut une seule unité. Un micromètre vaut 10⁻⁶ m, soit mille fois 10⁻⁹ m : mille nanomètres. Donc 2 µm = 2 000 nm, et 2 000 ÷ 100 = 20 : vingt virus bout à bout font la bactérie. Le 100 était le plus grand nombre, pas la plus grande longueur.",
      },
      {
        bouton: "Des préfixes partout",
        figure: { type: "tableau", entetes: ["Préfixe", "Symbole", "Puissance", "Par exemple"], lignes: [["giga", "G", "10⁹", "le Soleil : 1,4 Gm"], ["méga", "M", "10⁶", "900 MW : un réacteur"], ["kilo", "k", "10³", "1 kg de farine"], ["milli", "m", "10⁻³", "330 mL : une canette"], ["micro", "µ", "10⁻⁶", "2 µm : une bactérie"], ["nano", "n", "10⁻⁹", "100 nm : un virus"]], alt: "Un tableau des six préfixes, de giga à nano : leur symbole, leur puissance de dix, et un exemple pour chacun." },
        texte: "Les mêmes préfixes servent à toutes les unités : le gramme, le litre, le watt, la seconde. Une nanoseconde, c'est 10⁻⁹ s. Près de l'unité, il y en a quatre de plus, qui vont de dix en dix : hecto (10²), déca (10), déci (10⁻¹), centi (10⁻²).",
      },
    ],
    aRefaire: "Fais la chasse aux préfixes dans la maison : mL sur une bouteille, kWh sur une facture, Go sur un téléphone, mg sur une boîte de céréales. Pour chacun, écris la quantité avec une puissance de dix, par exemple 330 mL = 330 × 10⁻³ L = 0,33 L.",
    defis: [
      {
        type: "atelier",
        consigne: "Mille kilomètres : trouve cette longueur sur l'échelle, et lâche le curseur dessus.",
        figure: ardoise({ mode: "prefixes" }, { x: 160, nom: "l'exposant", objectif: { corps: "g", mode: "arreter", mesure: { cle: "exposant", min: 6, max: 6 } }, alt: "L'échelle des préfixes, de 10 puissance moins 9 à 10 puissance 9 mètres, et la glissière de l'exposant." }),
        reussi: "Oui : 1 000 km = 10³ × 10³ m = 10⁶ m, un mégamètre. À peu près la France, d'un bout à l'autre.",
        rate: "Un kilomètre, c'est 10³ m. Mille fois plus, c'est trois crans de plus vers la droite : 10⁶ m.",
      },
      {
        type: "nombre",
        consigne: "Un cheveu fait 80 µm d'épaisseur. Combien cela fait-il de millimètres ?",
        attendu: 0.08,
        unite: "mm",
        reussi: "Oui : un millimètre vaut 1 000 µm, donc 80 µm = 80 ÷ 1 000 = 0,08 mm. Moins d'un dixième de millimètre.",
        rate: "Un micromètre est mille fois plus petit qu'un millimètre : divise 80 par 1 000.",
        indices: {
          "80000": "Tu as multiplié par 1 000. Mais le micromètre est le plus petit des deux : 80 µm font moins d'un millimètre. Divise : 80 ÷ 1 000.",
          "0.8": "Entre micro et milli, il y a trois crans de puissance de dix, un facteur 1 000, pas 100 : 80 ÷ 1 000 = 0,08.",
          "8": "Entre micro et milli, il y a trois crans de puissance de dix, un facteur 1 000, pas 10 : 80 ÷ 1 000 = 0,08.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sur la fiche d'une éolienne, on lit « 3 MW ». Ton voisin traduit : « 3 milliwatts ». A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : M veut dire milli" },
          { id: "b", texte: "Non : M majuscule, c'est méga, trois millions de watts" },
          { id: "c", texte: "Peu importe : M ou m, c'est la même lettre" },
        ],
        bonne: "b",
        relectures: {
          a: "Milli s'écrit avec un m minuscule : 3 mW. Le M majuscule, c'est méga, 10⁶ : 3 MW = 3 × 10⁶ W, trois millions de watts. Entre les deux, un facteur 10⁹, un milliard.",
          b: "Oui. M majuscule, méga, 10⁶ ; m minuscule, milli, 10⁻³. 3 MW = 3 000 000 W. Une seule lettre change, et la puissance est un milliard de fois plus grande.",
          c: "Elle ne se lit pas pareil : m minuscule, milli (10⁻³) ; M majuscule, méga (10⁶). 3 mW et 3 MW diffèrent d'un facteur 10⁹, un milliard. Sur une étiquette, une majuscule n'est jamais là par hasard.",
        },
      },
    ],
    mots: [
      { mot: "Le préfixe", texte: "Un nom collé devant l'unité pour dire une puissance de dix : giga 10⁹, méga 10⁶, kilo 10³, puis l'unité seule, milli 10⁻³, micro 10⁻⁶, nano 10⁻⁹. D'une marche à la suivante, un facteur 1 000." },
      { mot: "Une seule unité pour comparer", texte: "2 µm et 100 nm ne se comparent pas sur leurs nombres : 2 µm = 2 000 nm, vingt fois 100 nm. On passe d'abord à la même unité." },
      { mot: "Majuscule ou minuscule", texte: "M, c'est méga (10⁶) ; m, c'est milli (10⁻³) : un facteur d'un milliard entre les deux. µ est la lettre grecque mu, pour micro." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 10 — « Les chiffres qui comptent » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  geants10: {
    accroche: [
      "Ta calculatrice écrit π = 3,141592654 : dix chiffres.",
      "Archimède, il y a plus de 2 200 ans, n'en était sûr que de trois : 3,14.",
      "Combien de chiffres faut-il garder d'un nombre ?",
    ],
    figure: surLArdoise({ mode: "chiffres" }, { x: 136, nom: "les chiffres", alt: "Les huit premiers chiffres de π dans des cases, les trois premiers en couleur ; dessous, un segment de 3,14 à 3,15 avec π dedans. Le compteur écrit l'arrondi et l'encadrement." }),
    pari: {
      reponses: [
        { id: "a", texte: "Tous ceux de la calculatrice : plus, c'est plus juste" },
        { id: "b", texte: "Autant que les mesures en donnent, pas plus" },
        { id: "c", texte: "Toujours deux après la virgule" },
      ],
      bonne: "b",
      relectures: {
        a: "Les chiffres de la calculatrice sont justes pour le calcul, pas pour le monde. Si tes données ne sont sûres qu'à trois chiffres, les suivants du résultat sont inventés.",
        b: "Gagné. Un résultat n'est pas plus précis que les mesures qui l'ont donné. Mesuré au millimètre, 10,0 cm a trois chiffres sûrs : 10 ÷ 3 s'écrira 3,33, pas 3,333333333.",
        c: "Deux décimales, c'est une habitude, pas une règle : 0,00734 m n'y garderait qu'un chiffre utile, 299 792 458 m/s en aurait onze. On compte les chiffres significatifs.",
      },
    },
    gestes: [
      {
        bouton: "Arrondir chiffre par chiffre",
        figure: surLArdoise({ mode: "chiffres" }, { x: 136, nom: "les chiffres", reglages: [{ cle: "lecture", nom: "Le nombre" }], alt: "Les cases de chiffres et l'encadrement, avec un réglage pour choisir le nombre : π, la vitesse de la lumière, l'épaisseur d'un cheveu, 1 ÷ 3." }),
        texte: "Glisse le curseur : à chaque chiffre de plus, l'encadrement devient dix fois plus étroit. La lumière file à 3,00 × 10⁸ m/s à trois chiffres : l'écriture scientifique dit combien comptent, 300 000 000 ne le dit pas.",
      },
      {
        bouton: "Compter les chiffres",
        figure: { type: "tableau", entetes: ["le nombre", "chiffres significatifs"], lignes: [["3,14", "3"], ["0,0734", "3"], ["2,50", "3"], ["2,5", "2"], ["1,20 × 10⁴", "3"]], alt: "Un tableau. 3,14 : trois chiffres significatifs. 0,0734 : trois. 2,50 : trois. 2,5 : deux. 1,20 × 10⁴ : trois." },
        texte: "On compte à partir du premier chiffre qui n'est pas zéro : les zéros de devant ne comptent pas, ceux de la fin si. 2,50 dit qu'on a mesuré les centièmes ; 2,5 ne le dit pas.",
      },
    ],
    aRefaire: "Mesure la longueur de ta trousse à la règle, au millimètre près, puis divise-la par 3 à la calculatrice. L'écran affiche dix chiffres : combien sont vrais ? Mesure encore deux fois : le dernier chiffre bouge-t-il ? Garde autant de chiffres que ta mesure en donne.",
    defis: [
      {
        type: "atelier",
        consigne: "Arrondis la vitesse de la lumière à deux chiffres significatifs.",
        figure: surLArdoise({ mode: "chiffres", lecture: 2 }, { nom: "les chiffres", objectif: { corps: "c", mode: "arreter", mesure: { cle: "chiffres", min: 2, max: 2 } }, alt: "Les cases des chiffres de 299 792 458 m/s ; le curseur part d'un seul chiffre." }),
        reussi: "Oui : 3,0 × 10⁸ m/s. Le 0 compte : il dit qu'on est sûr du dixième.",
        rate: "Compte les chiffres en couleur : il en faut deux, 3,0.",
      },
      {
        type: "nombre",
        consigne: "Arrondis 0,004 528 à deux chiffres significatifs.",
        attendu: 0.0045,
        reussi: "Oui : 0,0045. Les zéros de devant ne comptent pas : les deux chiffres significatifs sont 4 et 5, et le 2 qui suit fait arrondir en dessous.",
        rate: "Les zéros de devant ne comptent pas : commence au 4, et garde deux chiffres.",
        indices: {
          "0": "À deux décimales, il ne reste rien. On compte les chiffres significatifs à partir du 4.",
          "0.0046": "Le chiffre qui suit le 5 est un 2 : on arrondit en dessous, 0,0045.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un rectangle mesure 2,4 cm sur 1,3 cm. Un élève écrit son aire : 3,12 cm². Combien de chiffres garder ?",
        reponses: [
          { id: "a", texte: "3,12 cm² : le calcul est exact" },
          { id: "b", texte: "3,1 cm² : deux chiffres, comme les mesures" },
          { id: "c", texte: "3 cm² : un seul chiffre" },
        ],
        bonne: "b",
        relectures: {
          a: "Le produit 2,4 × 1,3 = 3,12 est exact, mais 2,4 et 1,3 ne sont sûrs qu'à deux chiffres. Le 2 des centièmes est inventé : on écrit 3,1 cm².",
          b: "Oui : les mesures ont deux chiffres significatifs, le résultat aussi, 3,1 cm². Le 2 des centièmes ne veut rien dire.",
          c: "Trop court : les mesures ont deux chiffres sûrs, l'aire peut en garder deux : 3,1 cm².",
        },
      },
    ],
    mots: [
      { mot: "Un chiffre significatif", texte: "Tout chiffre écrit à partir du premier qui n'est pas zéro : 0,0734 en a trois, 2,50 aussi." },
      { mot: "Arrondir", texte: "Garder le nombre le plus proche avec moins de chiffres : π ≈ 3,14 à trois chiffres." },
      { mot: "Encadrer", texte: "Donner deux bornes au même pas : 3,14 ≤ π < 3,15 encadre π au centième." },
    ],
  },
  geants11: {
    accroche: [
      "Sur un site, le compteur de la population mondiale affiche 8231456789.",
      "Pas un espace entre les chiffres.",
      "Combien d'habitants y a-t-il sur Terre ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 150],
      alt: "Un compteur noir aux chiffres blancs : 8231456789, sans espace. Dessous : habitants de la Terre, ce matin.",
      svg: LE_COMPTEUR,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Huit cent vingt-trois millions, et des poussières" },
        { id: "b", texte: "Huit milliards deux cent trente et un millions…" },
        { id: "c", texte: "Quatre-vingt-deux milliards, et des poussières" },
      ],
      bonne: "b",
      relectures: {
        a: "Tu as coupé depuis la gauche. On coupe par trois en partant de la droite : 8 231 456 789. Le 8, tout seul à gauche, compte des milliards : huit milliards deux cent trente et un millions…",
        b: "Gagné. Par trois depuis la droite : 789 unités, 456 milliers, 231 millions, et 8 milliards. Environ huit milliards d'habitants.",
        c: "Il y a dix chiffres. Coupés par trois depuis la droite, le premier groupe n'en a qu'un : 8 231 456 789. Huit milliards, pas quatre-vingt-deux.",
      },
    },
    gestes: [
      {
        bouton: "Couper par trois",
        figure: {
          type: "tableau",
          entetes: ["milliards", "millions", "milliers", "unités"],
          lignes: [["8", "231", "456", "789"]],
          surligner: [[0, 0]],
          alt: "Un tableau des classes. Le nombre du compteur : 8 milliards, 231 millions, 456 milliers, 789 unités.",
        },
        texte: "On coupe les chiffres par trois, en partant de la droite : unités, milliers, millions, milliards. Le compteur dit 8 231 456 789 : huit milliards deux cent trente et un millions, et des poussières. La France : 68 600 000, soixante-huit millions six cent mille.",
      },
      {
        bouton: "Comparer en barres",
        figure: {
          type: "barres",
          barres: [{ nom: "la Terre", valeur: 8.2, classe: "p" }, { nom: "l'Inde", valeur: 1.46, classe: "jaune" }, { nom: "la Chine", valeur: 1.42, classe: "jaune" }, { nom: "la France", valeur: 0.069, classe: "rouge" }],
          alt: "Quatre barres, en milliards d'habitants : la Terre 8,2 ; l'Inde 1,46 ; la Chine 1,42 ; la France 0,069, une barre presque invisible.",
        },
        texte: "Toutes les barres à la même échelle, en milliards. L'Inde et la Chine dépassent chacune le milliard. La France, 0,069 milliard, tient à peine : il en faudrait environ 120 pour peupler la Terre.",
      },
      {
        bouton: "Placer sur la droite",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Une droite graduée de 0 à 10 milliards. Trois points : 1 milliard en 1800, 2 milliards en 1927, 8,2 milliards en 2025.",
          svg: LA_DROITE_DES_MILLIARDS,
        },
        texte: "De milliard en milliard, la population de la Terre tombe juste après 8 : 8,2 milliards en 2025. Vers 1800, elle venait d'atteindre son premier milliard ; le deuxième a demandé plus d'un siècle, jusqu'en 1927.",
      },
    ],
    aRefaire: "Avec une calculatrice : combien de chiffres son écran montre-t-il au plus ? Tape 999 999 999 + 1 : que se passe-t-il ? Puis lis à voix haute le nombre d'habitants de ta ville, de ton pays, de la Terre, en coupant par trois depuis la droite.",
    defis: [
      {
        type: "choix",
        consigne: "Comment se lit 2 050 000 000 ?",
        reponses: [
          { id: "a", texte: "Deux millions cinquante mille" },
          { id: "b", texte: "Deux milliards cinquante millions" },
          { id: "c", texte: "Deux cent cinq millions" },
        ],
        bonne: "b",
        relectures: {
          a: "Compte les groupes de trois depuis la droite : 000 unités, 000 milliers, 050 millions, et 2 milliards. Deux milliards cinquante millions.",
          b: "Oui. 2 | 050 | 000 | 000 : deux milliards, cinquante millions, zéro millier, zéro unité.",
          c: "Il y a dix chiffres, pas neuf : le 2 est seul dans la classe des milliards. Deux milliards cinquante millions.",
        },
      },
      {
        type: "nombre",
        consigne: "La Terre compte environ 8 200 millions d'habitants, la France 68 millions. Combien de fois plus d'habitants sur Terre qu'en France ? Arrondis à l'unité.",
        attendu: 121,
        tolerance: 0.5,
        unite: "fois",
        reussi: "Oui : 8 200 ÷ 68 ≈ 120,6, soit 121 fois plus. La Terre compte environ cent vingt France.",
        rate: "Divise le plus grand nombre de millions par le plus petit, puis arrondis à l'unité.",
        indices: {
          "120": "Presque : 8 200 ÷ 68 ≈ 120,6. Au-delà de la demie, on arrondit à l'unité du dessus : 121.",
          "0.008": "Tu as divisé dans l'autre sens : c'est le grand nombre qu'on divise par le petit.",
          "1206": "Un zéro de trop : 8 200 ÷ 68 ≈ 120,6.",
          "12": "Il manque un zéro : 8 200 ÷ 68 ≈ 120,6.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un milliard, c'est combien de millions ?",
        reponses: [
          { id: "a", texte: "100 millions" },
          { id: "b", texte: "1 000 millions" },
          { id: "c", texte: "1 000 000 de millions" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. 1 000 000 000 a trois zéros de plus que 1 000 000 : trois zéros de plus, c'est mille fois plus. Un milliard, c'est mille millions.",
          b: "Oui. Un milliard, 1 000 000 000, c'est mille millions. Chaque classe vaut mille fois la précédente.",
          c: "Un million de millions, c'est mille milliards : on l'appelle un billion. Un milliard n'est que mille millions.",
        },
      },
    ],
    mots: [
      { mot: "Les classes", texte: "Des groupes de trois chiffres, depuis la droite : unités, milliers, millions, milliards. Chaque classe vaut mille fois la précédente." },
      { mot: "Un milliard", texte: "1 000 000 000 : mille millions. Il s'écrit avec neuf zéros." },
      { mot: "Le billion", texte: "En français, un billion vaut mille milliards. L'anglais billion, lui, ne vaut qu'un milliard : attention aux traductions." },
    ],
  },
};
