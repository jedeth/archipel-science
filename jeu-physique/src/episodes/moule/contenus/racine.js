/*
  ÎLE « LE CÔTÉ DU CARRÉ » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ==========================================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    racine1 « La corde à treize nœuds » : fabriquer un angle droit avec 3, 4 et 5 ;
    racine2 « Le chemin à l'envers »    : retrouver le côté d'un carré ;
    racine3 « Le carré penché »         : trouver un côté dont le carré vaut 2 ;
    racine4 « Entre 1,4 et 1,5 »        : encadrer un nombre qui ne tombe pas juste.
  Et quatre étapes du collège (10 décembre 2026), jouées dans l'ATELIER DES PUISSANCES
  (src/ateliers/mondes/puissances.js) :
    racine5 « Le nombre qui ne finit pas » : √2 n'est pas une fraction ;
    racine6 « Sortir du carré »            : simplifier une racine carrée ;
    racine7 « Le piège de l'addition »     : la racine d'une somme, et Pythagore ;
    racine8 « L'escargot »                 : construire √2, √3, √5 (la spirale de Théodore).
  Et une étape de la seconde (8 décembre 2026), jouée dans l'ATELIER DES RÉELS
  (src/ateliers/mondes/reels.js) :
    racine9 « Un tiers n'a pas de virgule » : décimal ou pas, et les familles ℕ, ℤ, 𝔻, ℚ, ℝ.

  Le fil de l'île : on compte les carreaux d'un carré, puis on fait le chemin à l'envers,
  des carreaux vers le côté. Tant que le compte tombe juste, tout va bien. Avec le carré
  penché de 2 carreaux, il ne tombe plus juste : on encadre.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departSurLaGlissiere } from "../../../ateliers/mondes/reels.js";

// Le triangle de la corde : côtés de 3, 4 et 5 intervalles, un nœud à chaque intervalle.
// « plus » : ce qu'on ajoute au dessin (l'équerre dans le coin).
function triangleDeCorde(plus, alt) {
  const noeuds = [
    [70, 160], [110, 160], [150, 160], [190, 160], [230, 160],
    [198, 136], [166, 112], [134, 88], [102, 64],
    [70, 40], [70, 80], [70, 120],
  ];
  return {
    type: "dessin",
    vue: [300, 200],
    alt,
    svg: `
        ${plus}
        <polygon class="t" points="70,160 230,160 70,40"/>
        ${noeuds.map(([x, y]) => `<circle class="p" cx="${x}" cy="${y}" r="5"/>`).join("")}
        <text class="gras" x="150" y="184" text-anchor="middle">4</text>
        <text class="gras" x="48" y="105" text-anchor="middle">3</text>
        <text class="gras" x="166" y="86" text-anchor="middle">5</text>`,
  };
}

// La planche à clous : « n » carreaux de côté, de « pas » points chacun.
// « formes » : les élastiques tendus, par leurs clous ([colonne, ligne], en partant d'en bas à gauche).
// « traits » : des trajets d'un clou à un autre. « textes » : des mots posés sur la planche.
function planche(n, pas, alt, formes = [], traits = [], textes = []) {
  const marge = 22;
  const X = (x) => marge + x * pas;
  const Y = (y) => marge + (n - y) * pas;
  const bout = marge + n * pas;
  let svg = "";
  for (const forme of formes) {
    svg += `<polygon class="${forme.classe}" points="${forme.points.map(([x, y]) => X(x) + "," + Y(y)).join(" ")}"/>`;
  }
  for (let i = 0; i <= n; i += 1) {
    svg += `<line class="d" x1="${X(i)}" y1="${marge}" x2="${X(i)}" y2="${bout}"/>`;
    svg += `<line class="d" x1="${marge}" y1="${Y(i)}" x2="${bout}" y2="${Y(i)}"/>`;
  }
  for (const trait of traits) {
    svg += `<line class="t ${trait.classe} epais" x1="${X(trait.de[0])}" y1="${Y(trait.de[1])}" x2="${X(trait.a[0])}" y2="${Y(trait.a[1])}"/>`;
  }
  for (let x = 0; x <= n; x += 1) {
    for (let y = 0; y <= n; y += 1) svg += `<circle class="e" cx="${X(x)}" cy="${Y(y)}" r="3.5"/>`;
  }
  for (const texte of textes) {
    svg += `<text class="petit gras" x="${X(texte.x)}" y="${Y(texte.y) + 4}" text-anchor="middle">${texte.texte}</text>`;
  }
  return { type: "dessin", vue: [2 * marge + n * pas, 2 * marge + n * pas], alt, svg };
}

// Le carré penché de 2 carreaux, sur une planche de 2 carreaux de côté.
const PENCHE = [[1, 0], [2, 1], [1, 2], [0, 1]];

// Le tableau des essais : le côté qu'on essaie, ce qu'il donne, et le verdict.
function essais(lignes, alt, surligner = []) {
  return { type: "tableau", entetes: ["Côté essayé", "Côté × côté", "Par rapport à 2"], lignes, surligner, alt };
}

// ---- L'atelier des puissances (racine5 à racine8) ----------------------------------------
// Un curseur qu'on traîne sur une glissière, un compteur qui écrit le calcul : voir
// src/ateliers/mondes/puissances.js (« monde: "puissances" »).
function ardoise(puissances, { x = 40, nom = "le curseur", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "puissances", vue: [320, 280], puissances, corps: [{ id: "g", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const CATHETES = { cle: "cathete", nom: "Le premier côté" };
// Le raisonnement par l'absurde (racine5), en cinq lignes.
const PREUVE = {
  type: "dessin",
  vue: [320, 190],
  alt: "Cinq lignes l'une sous l'autre : la racine de 2 égale p sur q, fraction simplifiée ; p au carré égale 2 q au carré ; p est pair ; q au carré égale 2 n au carré ; q est pair aussi, impossible.",
  svg: `<text class="gras" x="20" y="28">Si √2 = p/q, fraction simplifiée,</text>
      <text x="20" y="62">alors p² = 2q² : p² est pair, donc p aussi.</text>
      <text x="20" y="94">On écrit p = 2n : 4n² = 2q², donc q² = 2n².</text>
      <text x="20" y="126">Alors q² est pair, donc q aussi.</text>
      <text class="gras rouge" x="20" y="164">p et q pairs : pas simplifiée. Impossible !</text>`,
};

// ---- L'atelier des réels (racine9) ---------------------------------------------------------
// Un curseur sur une glissière : le nombre q de la division 1 ÷ q (mode « decimal »), ou le
// nombre à ranger dans sa famille (mode « familles », le rang dans la liste des douze).
// « depart » : la valeur où le curseur part ; departSurLaGlissiere (dans reels.js) la place.
function division(donnee, { depart = 0, reglages, objectif, alt }) {
  const { x, y } = departSurLaGlissiere(donnee, depart);
  const nom = donnee.mode === "decimal" ? "q" : "le nombre";
  const figure = { type: "atelier", monde: "reels", vue: [320, 280], reels: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  racine1: {
    accroche: [
      "Une corde porte treize nœuds, à écarts égaux : cela fait douze intervalles.",
      "On la tend en triangle, le dernier nœud sur le premier. Les côtés font 3, 4 et 5 intervalles.",
      "Sur un chantier, ce triangle sert à tracer le coin d'un mur.",
      "Lequel de ses trois coins a la forme d'un coin de mur ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 84],
      alt: "Une corde tendue toute droite, avec treize nœuds à écarts égaux. Deux nœuds en rouge la partagent en trois morceaux de 3, 4 et 5 intervalles.",
      svg: `
        <line class="t" x1="16" y1="38" x2="304" y2="38"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => `<circle class="${i === 3 || i === 7 ? "rouge" : "p"}" cx="${16 + 24 * i}" cy="38" r="5"/>`).join("")}
        <text class="gras" x="52" y="20" text-anchor="middle">3</text>
        <text class="gras" x="136" y="20" text-anchor="middle">4</text>
        <text class="gras" x="244" y="20" text-anchor="middle">5</text>
        <text class="petit doux" x="160" y="68" text-anchor="middle">treize nœuds, douze intervalles</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le coin entre les côtés de 3 et de 4" },
        { id: "b", texte: "Le coin entre les côtés de 4 et de 5" },
        { id: "c", texte: "Aucun : tout dépend de la façon de tirer" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Entre le côté de 3 et le côté de 4, le coin est exactement celui d'un mur, d'une feuille, d'une équerre.",
        b: "Ce coin-là est le plus pointu des trois, bien plus fermé qu'un coin de mur. Le bon coin est en face du grand côté de 5, entre les côtés de 3 et de 4.",
        c: "Avec trois longueurs fixées, la corde tendue ne peut prendre qu'une seule forme. On a beau la retendre, on retrouve chaque fois le même triangle, et le même coin droit.",
      },
    },
    gestes: [
      {
        bouton: "Tendre la corde",
        figure: triangleDeCorde("", "La corde tendue en triangle. Un côté couché de 4 intervalles, un côté debout de 3 intervalles, un côté en pente de 5 intervalles."),
        texte: "Voici le triangle : un côté de 3 intervalles, un de 4, un de 5. Le compte est bon : 3 + 4 + 5 = 12.",
      },
      {
        bouton: "Poser une équerre dans le coin",
        figure: triangleDeCorde(
          `<rect class="rouge" x="70" y="136" width="24" height="24"/><text class="petit rouge" x="102" y="140">angle droit</text>`,
          "Le même triangle. Une équerre rouge est calée dans le coin, entre le côté de 3 et le côté de 4.",
        ),
        texte: "L'équerre se cale pile entre le côté de 3 et le côté de 4 : c'est un angle droit. Les deux autres coins sont plus fermés.",
      },
      {
        bouton: "Poser un carré sur chaque côté",
        figure: {
          type: "dessin",
          vue: [280, 232],
          alt: "Le triangle, avec un carré posé sur chaque côté : 9 carreaux sur le côté de 3, 16 carreaux sur le côté de 4, 25 carreaux sur le côté de 5.",
          svg: `
        <rect class="q" x="50" y="88" width="54" height="54"/>
        <rect class="q" x="104" y="142" width="72" height="72"/>
        <polygon class="p" points="176,142 104,88 158,16 230,70"/>
        <polygon class="c" points="104,142 176,142 104,88"/>
        <path class="t fin" d="M68 88V142M86 88V142M50 106H104M50 124H104"/>
        <path class="t fin" d="M122 142V214M140 142V214M158 142V214M104 160H176M104 178H176M104 196H176"/>
        <text class="gras" x="100" y="80" text-anchor="end">9 carreaux</text>
        <text class="gras" x="184" y="184">16 carreaux</text>
        <text class="gras" x="167" y="84" text-anchor="middle">25 carreaux</text>`,
        },
        texte: "Sur le côté de 3, un carré de 3 × 3 = 9 carreaux. Sur le côté de 4, 4 × 4 = 16 carreaux. Sur le côté de 5, 5 × 5 = 25 carreaux. Et 9 + 16 = 25 : les deux petits carrés couvrent juste autant que le grand.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, trace un coin droit : 3 carreaux vers le haut, 4 carreaux vers la droite. Relie les deux bouts. Mesure ce troisième côté avec le bord d'une autre feuille à carreaux : il fait 5 carreaux tout rond.",
    defis: [
      {
        type: "choix",
        consigne: "Ce triangle a des côtés de 3, 4 et 5. On l'a tourné. Lequel de ses coins est l'angle droit ?",
        figure: {
          type: "dessin",
          vue: [280, 184],
          alt: "Un triangle posé sur son plus grand côté, de longueur 5, entre les coins A et B. Le côté de 4 va de A à C, le côté de 3 va de B à C. Le coin C est en haut.",
          svg: `
        <polygon class="q" points="40,150 240,150 168,54"/>
        <text class="gras" x="140" y="170" text-anchor="middle">5</text>
        <text class="gras" x="92" y="94" text-anchor="middle">4</text>
        <text class="gras" x="218" y="98" text-anchor="middle">3</text>
        <text class="gras rouge" x="24" y="156" text-anchor="middle">A</text>
        <text class="gras rouge" x="256" y="156" text-anchor="middle">B</text>
        <text class="gras rouge" x="168" y="42" text-anchor="middle">C</text>`,
        },
        reponses: [{ id: "a", texte: "Le coin A" }, { id: "b", texte: "Le coin B" }, { id: "c", texte: "Le coin C" }],
        bonne: "c",
        relectures: {
          a: "Le coin A est le plus pointu des trois. L'angle droit est en face du plus grand côté, entre les côtés de 3 et de 4.",
          b: "Le coin B touche le côté de 5. L'angle droit est entre les deux côtés les plus courts.",
          c: "Oui. L'angle droit est entre les côtés de 3 et de 4, en face du côté de 5. Tourner le triangle n'y change rien.",
        },
      },
      {
        type: "nombre",
        consigne: "On prend une corde plus longue et on la tend en triangle : 6, 8 et 10 intervalles. Calcule 6 × 6 + 8 × 8.",
        attendu: 100,
        reussi: "Oui : 36 + 64 = 100, et 10 × 10 = 100 aussi. Comme pour 3, 4 et 5, les deux petits carrés font le grand : ce triangle a un angle droit.",
        rate: "Calcule d'abord 6 × 6, puis 8 × 8, et ajoute les deux résultats.",
        indices: {
          "28": "Tu as fait 6 × 2 et 8 × 2. Ici, chaque nombre est multiplié par lui-même : 6 × 6 et 8 × 8.",
          "14": "Tu as ajouté 6 et 8. Il faut d'abord multiplier chaque nombre par lui-même.",
          "196": "Tu as ajouté 6 et 8, puis multiplié 14 par 14. Fais dans l'autre ordre : d'abord 6 × 6 et 8 × 8, ensuite l'addition.",
        },
      },
      {
        type: "choix",
        consigne: "Un triangle a des côtés de 4, 5 et 6. A-t-il un angle droit ?",
        reponses: [
          { id: "a", texte: "Oui : 4, 5 et 6 se suivent, comme 3, 4 et 5" },
          { id: "b", texte: "Non : 16 + 25 = 41, alors que 6 × 6 = 36" },
          { id: "c", texte: "On ne peut pas le savoir sans équerre" },
        ],
        bonne: "b",
        relectures: {
          a: "Se suivre ne suffit pas. Fais le test des carrés : 4 × 4 + 5 × 5 = 41, mais 6 × 6 = 36. Les deux petits carrés ne font pas le grand.",
          b: "Oui. 41 n'est pas 36 : pas d'angle droit. Parmi les nombres entiers qui se suivent, seuls 3, 4 et 5 réussissent ce test.",
          c: "On peut le savoir par le calcul : 4 × 4 + 5 × 5 = 41, et 6 × 6 = 36. Les deux nombres sont différents : pas d'angle droit.",
        },
      },
    ],
    mots: [
      { mot: "L'angle droit", texte: "Le coin d'une feuille, d'un livre, d'un mur. On le vérifie avec une équerre." },
      { mot: "Le carré d'un nombre", texte: "Le nombre multiplié par lui-même. 3 × 3 s'écrit 3² et se lit « 3 au carré ». 3² = 9, 4² = 16, 5² = 25." },
      { mot: "Le triangle 3, 4, 5", texte: "Ses trois côtés donnent 3² + 4² = 5². L'angle droit est entre le côté de 3 et le côté de 4, en face du côté de 5." },
    ],
  },

  // -------------------------------------------------------------------------------------
  racine2: {
    accroche: [
      "Un carré de 5 carreaux de côté compte 25 carreaux en tout : 5 rangées de 5.",
      "Maintenant, on fait le chemin à l'envers. Un autre carré compte 49 carreaux en tout.",
      "Combien de carreaux mesure son côté ?",
    ],
    figure: {
      type: "grille",
      colonnes: 5,
      lignes: 5,
      zones: [{ x: 0, y: 0, largeur: 5, hauteur: 5, classe: "q", texte: "25" }],
      alt: "Un carré de 5 carreaux de côté, sur un quadrillage. Il compte 25 carreaux.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Environ 12 : 49 partagé entre les 4 côtés" },
        { id: "b", texte: "Environ 24 : la moitié de 49" },
        { id: "c", texte: "7" },
      ],
      bonne: "c",
      relectures: {
        a: "Partager en 4, c'est pour le tour du carré. Ici, 49 compte les carreaux de l'intérieur : des rangées toutes pareilles, autant de rangées que de carreaux par rangée.",
        b: "La moitié de 49, c'est beaucoup trop : un carré de 24 de côté compterait 24 × 24 = 576 carreaux. On cherche le nombre qui, multiplié par lui-même, donne 49.",
        c: "Gagné. 7 × 7 = 49 : le carré a 7 rangées de 7 carreaux.",
      },
    },
    gestes: [
      {
        bouton: "Essayer un côté de 6",
        figure: {
          type: "grille",
          colonnes: 7,
          lignes: 7,
          zones: [{ x: 0, y: 0, largeur: 6, hauteur: 6, classe: "q", texte: "36" }],
          alt: "Un carré de 6 carreaux de côté, sur un quadrillage de 7 sur 7. Il compte 36 carreaux et ne remplit pas tout le quadrillage.",
        },
        texte: "Avec 6 de côté : 6 × 6 = 36 carreaux. Ce n'est pas assez, il en faut 49. Le côté est plus long.",
      },
      {
        bouton: "Essayer un côté de 7",
        figure: {
          type: "grille",
          colonnes: 7,
          lignes: 7,
          zones: [{ x: 0, y: 0, largeur: 7, hauteur: 7, classe: "p", texte: "49" }],
          alt: "Un carré de 7 carreaux de côté. Il remplit tout le quadrillage : 49 carreaux.",
        },
        texte: "Avec 7 de côté : 7 × 7 = 49 carreaux. Le compte tombe juste : le côté mesure 7.",
      },
      {
        bouton: "Lire le chemin dans les deux sens",
        figure: {
          type: "tableau",
          entetes: ["Côté", "Carreaux"],
          lignes: [["5", "25"], ["6", "36"], ["7", "49"]],
          surligner: [[2, 0]],
          alt: "Un tableau à deux colonnes. Côté 5 : 25 carreaux. Côté 6 : 36 carreaux. Côté 7 : 49 carreaux.",
        },
        texte: "De gauche à droite, on multiplie le côté par lui-même : 7 × 7 = 49. De droite à gauche, c'est le chemin à l'envers : on part des carreaux et on retrouve le côté. Pour 49, on retrouve 7.",
      },
    ],
    aRefaire: "Avec des jetons, des pions ou des pâtes, essaie de former un carré plein. Avec 16, ça marche. Avec 20, non. Cherche tous les nombres, jusqu'à 50, qui donnent un carré plein.",
    defis: [
      {
        type: "choix",
        consigne: "Un carré compte 36 carreaux en tout. Combien mesure son côté ?",
        reponses: [{ id: "a", texte: "6" }, { id: "b", texte: "9" }, { id: "c", texte: "18" }],
        bonne: "a",
        relectures: {
          a: "Oui : 6 × 6 = 36. Six rangées de six carreaux.",
          b: "9, c'est 36 partagé en 4. Mais 9 × 9 = 81 : ce carré serait bien trop grand.",
          c: "18 est la moitié de 36. Mais 18 × 18 = 324 : on cherche le nombre qui, multiplié par lui-même, donne 36.",
        },
      },
      {
        type: "nombre",
        consigne: "Un grand carré compte 144 carreaux en tout. Combien mesure son côté ?",
        attendu: 12,
        reussi: "Oui : 12 × 12 = 144. Un carré de 144 carreaux a 12 de côté.",
        rate: "Essaie des côtés : 10 × 10 = 100, c'est trop petit. Continue avec 11, puis avec les suivants.",
        indices: {
          "72": "72 est la moitié de 144. On cherche le nombre qui, multiplié par lui-même, donne 144.",
          "36": "36, c'est 144 partagé en 4. Mais 36 × 36 dépasse 1 000 : c'est beaucoup trop.",
          "11": "11 × 11 = 121 : encore trop petit. Essaie le nombre suivant.",
          "13": "13 × 13 = 169 : trop grand. Essaie le nombre juste avant.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "Un carré de 16 carreaux a 4 de côté" },
          { id: "b", texte: "Un carré de 16 carreaux a 8 de côté" },
          { id: "c", texte: "Un carré de 4 carreaux a 2 de côté" },
          { id: "d", texte: "Un carré de 100 carreaux a 50 de côté" },
          { id: "e", texte: "Un carré de 1 carreau a 1 de côté" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Pour 4 carreaux, le côté vaut bien la moitié : 2. Mais c'est un hasard. Pour 16, le côté est 4 et non 8. Pour 100, il est 10 et non 50.",
        rate: "Vérifie chaque phrase en multipliant le côté par lui-même : tu dois retrouver le nombre de carreaux. Prendre la moitié ne marche presque jamais.",
      },
    ],
    mots: [
      { mot: "Le carré d'un nombre", texte: "Le nombre multiplié par lui-même. 5 au carré, c'est 5 × 5 = 25. On écrit 5² = 25." },
      { mot: "La racine carrée", texte: "Le chemin à l'envers : le nombre qui, multiplié par lui-même, redonne le nombre de départ. La racine carrée de 25 est 5. On écrit √25 = 5." },
      { mot: "Un carré parfait", texte: "Un nombre dont la racine carrée est un nombre entier : 1, 4, 9, 16, 25, 36, 49…" },
    ],
  },

  // -------------------------------------------------------------------------------------
  racine3: {
    accroche: [
      "Sur une planche à clous, un élastique va d'un clou à son voisin en diagonale, quatre fois de suite. Il forme un carré penché.",
      "Ce carré couvre 4 demi-carreaux : cela fait exactement 2 carreaux.",
      "Le côté d'un carreau mesure 1. Combien mesure le côté du carré penché ?",
    ],
    figure: planche(2, 78, "Une planche à clous de 2 carreaux de côté. Un élastique relie les quatre clous du milieu des bords : il forme un carré penché, posé sur une pointe.", [{ points: PENCHE, classe: "q" }]),
    pari: {
      reponses: [
        { id: "a", texte: "1, comme le côté d'un carreau" },
        { id: "b", texte: "Un nombre entre 1 et 2" },
        { id: "c", texte: "2, puisqu'il couvre 2 carreaux" },
      ],
      bonne: "b",
      relectures: {
        a: "Le côté d'un carreau mesure 1, mais l'élastique passe en diagonale, et la diagonale est plus longue. Un carré de côté 1 ne couvre qu'un seul carreau.",
        b: "Gagné. Plus que 1, moins que 2 : un nombre qu'on ne trouve pas du premier coup.",
        c: "2, c'est le nombre de carreaux qu'il couvre, pas la longueur de son côté. Un carré de côté 2 couvrirait 2 × 2 = 4 carreaux.",
      },
    },
    gestes: [
      {
        bouton: "Compter les demi-carreaux",
        figure: planche(
          2, 78,
          "Le carré penché, découpé en quatre triangles. Chaque triangle est la moitié d'un carreau.",
          [
            { points: [[1, 0], [2, 1], [1, 1]], classe: "p" },
            { points: [[2, 1], [1, 2], [1, 1]], classe: "p" },
            { points: [[1, 2], [0, 1], [1, 1]], classe: "q" },
            { points: [[0, 1], [1, 0], [1, 1]], classe: "q" },
          ],
          [],
          [{ x: 1.34, y: 0.67, texte: "demi" }, { x: 1.34, y: 1.33, texte: "demi" }, { x: 0.66, y: 1.33, texte: "demi" }, { x: 0.66, y: 0.67, texte: "demi" }],
        ),
        texte: "L'élastique coupe chaque carreau en deux moitiés et en garde une. Quatre moitiés de carreau : deux à droite, deux à gauche. Deux moitiés font un carreau entier : le carré penché couvre bien 2 carreaux.",
      },
      {
        bouton: "Le ranger entre deux carrés droits",
        figure: {
          type: "dessin",
          vue: [300, 146],
          alt: "Trois carrés côte à côte. Un carré droit de côté 1 : 1 carreau. Le carré penché : 2 carreaux, côté inconnu. Un carré droit de côté 2 : 4 carreaux.",
          svg: `
        <rect class="q" x="22" y="60" width="40" height="40"/>
        <polygon class="p" points="150,20 190,60 150,100 110,60"/>
        <rect class="q" x="210" y="20" width="80" height="80"/>
        <path class="t fin" d="M250 20V100M210 60H290"/>
        <text class="petit" x="42" y="118" text-anchor="middle">1 carreau</text>
        <text class="petit" x="150" y="118" text-anchor="middle">2 carreaux</text>
        <text class="petit" x="250" y="118" text-anchor="middle">4 carreaux</text>
        <text class="gras" x="42" y="135" text-anchor="middle">côté 1</text>
        <text class="gras rouge" x="150" y="135" text-anchor="middle">côté ?</text>
        <text class="gras" x="250" y="135" text-anchor="middle">côté 2</text>`,
        },
        texte: "Un carré de côté 1 couvre 1 carreau. Un carré de côté 2 en couvre 4. Le carré penché en couvre 2 : il est plus grand que le premier, plus petit que le second. Son côté est entre 1 et 2.",
      },
      {
        bouton: "Mesurer le côté",
        figure: { type: "droite", de: 1, a: 2, pas: 0.1, marques: [{ x: 1.414, texte: "le côté", classe: "rouge" }], alt: "Une droite graduée de 1 à 2, de dixième en dixième. Un point rouge, le côté du carré penché, est un peu après 1,4." },
        texte: "Mesuré avec soin, le côté vaut à peu près 1,414. On vérifie : 1,414 × 1,414 = 1,999396. Presque 2, mais pas tout à fait.",
      },
    ],
    aRefaire: "Sur une feuille carrée ou un carreau de carrelage, mesure le côté, puis la diagonale. Avec une calculatrice, divise la diagonale par le côté : tu trouves environ 1,41, quelle que soit la taille du carré.",
    defis: [
      {
        type: "nombre",
        consigne: "Sur une planche plus grande, on tend un carré penché plus grand. Combien de carreaux couvre-t-il ?",
        figure: planche(4, 40, "Une planche à clous de 4 carreaux de côté. Un grand carré penché relie les milieux des quatre bords.", [{ points: [[2, 0], [4, 2], [2, 4], [0, 2]], classe: "q" }]),
        attendu: 8,
        unite: "carreaux",
        reussi: "Oui : 4 carreaux entiers au milieu, et 8 demi-carreaux sur les bords, qui font 4 carreaux de plus. En tout, 8 carreaux.",
        rate: "Compte d'abord les carreaux entiers, au milieu. Puis les demi-carreaux, deux par deux.",
        indices: {
          "4": "Tu as compté les 4 carreaux entiers du milieu. Il reste les demi-carreaux des bords : deux moitiés font un carreau.",
          "16": "16, c'est toute la planche. Le carré penché laisse les quatre coins dehors.",
          "12": "Tu as compté chaque demi-carreau comme un carreau entier. Deux moitiés ne font qu'un carreau.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces carrés, de celui qui a le plus petit côté à celui qui a le plus grand.",
        elements: [
          { id: "a", texte: "Un carré droit de 4 carreaux" },
          { id: "b", texte: "Un carré penché de 2 carreaux" },
          { id: "c", texte: "Un carré droit de 1 carreau" },
          { id: "d", texte: "Un carré penché de 8 carreaux" },
        ],
        ordre: ["c", "b", "a", "d"],
        reussi: "Oui : des côtés de 1, puis d'environ 1,414, puis de 2, puis d'un peu moins de 3. Plus un carré couvre de carreaux, plus son côté est long.",
        rate: "Droit ou penché, peu importe : plus un carré couvre de carreaux, plus son côté est long.",
      },
      {
        type: "choix",
        consigne: "Une fourmi va d'un clou au clou voisin. Trajet bleu : tout droit. Trajet rouge : en diagonale. Lequel est le plus long ?",
        figure: planche(
          2, 78,
          "Une planche à clous. Un trait bleu relie deux clous voisins le long d'une ligne. Un trait rouge relie deux clous voisins en diagonale.",
          [],
          [{ de: [0, 2], a: [1, 2], classe: "t-bleu" }, { de: [1, 0], a: [2, 1], classe: "t-rouge" }],
        ),
        reponses: [
          { id: "a", texte: "Les deux pareils : un clou d'écart" },
          { id: "b", texte: "Le trajet bleu, tout droit" },
          { id: "c", texte: "Le trajet rouge, en diagonale" },
        ],
        bonne: "c",
        relectures: {
          a: "Un clou d'écart dans les deux cas, mais pas la même longueur. Tout droit, la fourmi parcourt 1. En diagonale, elle parcourt le côté du carré penché : environ 1,414.",
          b: "Tout droit, la fourmi parcourt 1 : c'est le trajet le plus court. La diagonale d'un carreau est plus longue : environ 1,414.",
          c: "Oui. La diagonale d'un carreau est le côté du carré penché : environ 1,414, contre 1 pour le trajet tout droit.",
        },
      },
    ],
    mots: [
      { mot: "La diagonale", texte: "Le trait qui traverse un carré d'un coin au coin d'en face. Elle est toujours plus longue que le côté." },
      { mot: "La racine carrée de 2", texte: "Le côté du carré qui couvre 2 carreaux. Multiplié par lui-même, il donne 2. On l'écrit √2." },
      { mot: "À peu près 1,414", texte: "√2 ne tombe pas sur un nombre simple. 1,414 × 1,414 = 1,999396 : presque 2, pas exactement." },
    ],
  },

  // -------------------------------------------------------------------------------------
  racine4: {
    accroche: [
      "Le carré de 2 carreaux a un côté plus long que 1 et plus court que 2. On le cherche en essayant des nombres.",
      "1,4 × 1,4 = 1,96 : trop petit. 1,5 × 1,5 = 2,25 : trop grand.",
      "On continue avec plus de chiffres après la virgule : 1,41, puis 1,414…",
      "Finira-t-on par tomber pile sur 2 ?",
    ],
    figure: essais([["1,4", "1,96", "trop petit"], ["1,5", "2,25", "trop grand"]], "Un tableau de deux essais. 1,4 multiplié par lui-même donne 1,96 : trop petit. 1,5 donne 2,25 : trop grand."),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, dès le chiffre suivant" },
        { id: "b", texte: "Oui, mais il faudra beaucoup de chiffres" },
        { id: "c", texte: "Non, jamais : on s'approche sans tomber pile" },
      ],
      bonne: "c",
      relectures: {
        a: "Avec un chiffre de plus, on s'approche : 1,41 donne 1,9881 et 1,42 donne 2,0164. Mais aucun des deux ne tombe sur 2, et les chiffres suivants non plus.",
        b: "On peut ajouter cent chiffres, mille chiffres : on s'approche de plus en plus, mais le résultat garde toujours des chiffres après la virgule. Il ne vaut jamais 2 tout rond.",
        c: "Gagné. On peut s'approcher de 2 d'aussi près qu'on veut, mais aucun nombre à virgule n'y arrive exactement.",
      },
    },
    gestes: [
      {
        bouton: "Essayer 1,41 et 1,42",
        figure: essais(
          [["1,4", "1,96", "trop petit"], ["1,41", "1,9881", "trop petit"], ["1,42", "2,0164", "trop grand"], ["1,5", "2,25", "trop grand"]],
          "Le tableau des essais, avec deux lignes de plus. 1,41 donne 1,9881 : trop petit. 1,42 donne 2,0164 : trop grand.",
          [[1, 0], [2, 0]],
        ),
        texte: "1,41 × 1,41 = 1,9881 : encore trop petit. 1,42 × 1,42 = 2,0164 : trop grand. Le côté est coincé entre 1,41 et 1,42. L'étau se resserre.",
      },
      {
        bouton: "Ajouter encore un chiffre",
        figure: essais(
          [["1,41", "1,9881", "trop petit"], ["1,414", "1,999396", "trop petit"], ["1,415", "2,002225", "trop grand"], ["1,42", "2,0164", "trop grand"]],
          "Le tableau des essais, resserré. 1,414 donne 1,999396 : trop petit. 1,415 donne 2,002225 : trop grand.",
          [[1, 0], [2, 0]],
        ),
        texte: "1,414 donne 1,999396 : trop petit, de très peu. 1,415 donne 2,002225 : trop grand. Chaque chiffre ajouté resserre l'étau, mais on n'attrape toujours pas 2.",
      },
      {
        bouton: "Regarder le dernier chiffre",
        figure: {
          type: "tableau",
          entetes: ["Le nombre finit par", "Son carré finit par"],
          lignes: [["1 ou 9", "1"], ["2 ou 8", "4"], ["3 ou 7", "9"], ["4 ou 6", "6"], ["5", "5"]],
          alt: "Un tableau. Un nombre qui finit par 1 ou 9 a un carré qui finit par 1. Par 2 ou 8 : par 4. Par 3 ou 7 : par 9. Par 4 ou 6 : par 6. Par 5 : par 5. Jamais par 0.",
        },
        texte: "Quand on multiplie un nombre à virgule par lui-même, le dernier chiffre du résultat vient du dernier chiffre du nombre : 4 donne 6, 1 donne 1, 5 donne 5… Jamais 0. Il reste donc toujours des chiffres après la virgule : on ne tombe pas sur 2.",
      },
    ],
    aRefaire: "Avec une calculatrice, cherche le côté d'un carré de 7 carreaux. Essaie 2, puis 3. Puis resserre l'étau : un chiffre après la virgule, puis deux.",
    defis: [
      {
        type: "ranger",
        consigne: "Range ces nombres, du plus petit au plus grand.",
        elements: [
          { id: "a", texte: "1,5" },
          { id: "b", texte: "1,41" },
          { id: "c", texte: "1,4" },
          { id: "d", texte: "1,42" },
        ],
        ordre: ["c", "b", "d", "a"],
        reussi: "Oui : 1,4 puis 1,41 puis 1,42 puis 1,5. Les nombres 1,41 et 1,42 se glissent entre 1,4 et 1,5.",
        rate: "Écris-les tous avec deux chiffres après la virgule : 1,4 devient 1,40 et 1,5 devient 1,50. Compare ensuite.",
      },
      {
        type: "nombre",
        consigne: "On cherche le côté d'un carré de 3 carreaux. Voici quatre essais. Lequel est trop petit, mais le plus près du but ?",
        figure: {
          type: "tableau",
          entetes: ["Côté essayé", "Côté × côté"],
          lignes: [["1,7", "2,89"], ["1,73", "2,9929"], ["1,74", "3,0276"], ["1,8", "3,24"]],
          alt: "Un tableau de quatre essais. 1,7 donne 2,89. 1,73 donne 2,9929. 1,74 donne 3,0276. 1,8 donne 3,24.",
        },
        attendu: 1.73,
        reussi: "Oui : 1,73 donne 2,9929, juste sous 3. Et 1,74 donne 3,0276, juste au-dessus. Le côté est entre 1,73 et 1,74.",
        rate: "Cherche d'abord les essais dont le résultat reste sous 3. Parmi eux, garde le plus grand.",
        indices: {
          "1.74": "1,74 donne 3,0276 : c'est plus que 3. Cet essai est trop grand, de peu.",
          "1.7": "1,7 est bien trop petit, mais un autre essai trop petit arrive plus près de 3.",
          "1.8": "1,8 donne 3,24 : c'est plus que 3. Cet essai est trop grand.",
          "2.9929": "Tu as écrit le résultat. On demande l'essai lui-même, dans la première colonne.",
        },
      },
      {
        type: "choix",
        consigne: "Une calculatrice affiche 1,414213562 pour le côté du carré de 2 carreaux. On multiplie ce nombre par lui-même, à la main, sans rien arrondir. Que trouve-t-on ?",
        reponses: [
          { id: "a", texte: "Exactement 2 : il y a assez de chiffres" },
          { id: "b", texte: "Exactement 2 : une calculatrice ne se trompe pas" },
          { id: "c", texte: "Presque 2, mais pas 2" },
        ],
        bonne: "c",
        relectures: {
          a: "Neuf chiffres après la virgule, c'est beaucoup. Mais le nombre finit par 2 : multiplié par lui-même, il donne un résultat qui finit par 4. Il reste des chiffres après la virgule : ce n'est pas 2.",
          b: "La calculatrice ne se trompe pas : elle arrondit, parce que son écran n'a qu'une dizaine de chiffres. Le nombre affiché est très près du côté, sans être exactement lui.",
          c: "Oui. Le nombre finit par 2, donc son carré finit par 4 : il reste des chiffres après la virgule. La calculatrice montre un nombre très proche du côté, pas le côté exact.",
        },
      },
    ],
    mots: [
      { mot: "Encadrer", texte: "Coincer un nombre entre deux autres : un trop petit et un trop grand. Le côté du carré de 2 carreaux est entre 1,4 et 1,5." },
      { mot: "Resserrer", texte: "Ajouter un chiffre après la virgule pour rapprocher les deux bords : entre 1,41 et 1,42, puis entre 1,414 et 1,415." },
      { mot: "Jamais pile", texte: "Aucun nombre à virgule, multiplié par lui-même, ne donne exactement 2. On s'approche autant qu'on veut, sans y arriver." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier des puissances, les racines
  // =====================================================================================
  racine5: {
    accroche: [
      "√2 ≈ 1,414 213 562… et les décimales continuent, sans jamais se répéter.",
      "Peut-être existe-t-il une fraction qui tombe pile, avec un très grand dénominateur ?",
      "Une fraction p/q peut-elle avoir un carré égal à 2 ?",
    ],
    figure: ardoise({ mode: "racine2" }, { nom: "q, le dénominateur", alt: "Une loupe sur la droite graduée autour de 1,41 : la vraie racine de 2 en rouge, et la meilleure fraction p sur q en bleu. Une glissière choisit q, de 1 à 50." }),
    pari: {
      reponses: [
        { id: "a", texte: "Non, aucune, et on peut le prouver" },
        { id: "b", texte: "Oui, avec un dénominateur assez grand" },
        { id: "c", texte: "On ne pourra jamais le savoir" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Aucune fraction n'a pour carré exactement 2, et un raisonnement de quelques lignes le prouve. Resserre d'abord l'étau.",
        b: "Les fractions s'approchent de plus en plus, mais aucune ne tombe pile, et on peut le prouver pour toutes. Resserre l'étau, puis suis le raisonnement.",
        c: "On le sait depuis l'Antiquité : aucune fraction ne tombe pile. Resserre l'étau, puis suis le raisonnement.",
      },
    },
    gestes: [
      {
        bouton: "Resserrer l'étau",
        figure: ardoise({ mode: "racine2" }, { nom: "q, le dénominateur", alt: "La loupe sur la droite. Quand q grandit, le point bleu se colle au trait rouge, sans jamais tomber dessus." }),
        texte: "Traîne q : pour chaque dénominateur, la meilleure fraction p/q tombe tout près de √2. 17/12 a pour carré 2,007 ; 41/29, 1,9988 ; et 99/70, 2,0002. De plus en plus près, jamais pile.",
      },
      {
        bouton: "Suivre le raisonnement",
        figure: PREUVE,
        texte: "Suppose √2 = p/q, une fraction simplifiée. Alors p² = 2q² : p² est pair, donc p aussi, p = 2n. Alors 4n² = 2q², donc q² = 2n² : q est pair aussi. Deux nombres pairs, la fraction n'était pas simplifiée. Impossible : √2 n'est pas une fraction.",
      },
    ],
    aRefaire: "Avec une calculatrice, cherche la fraction p/q dont le carré s'approche le plus de 2, avec q plus petit que 100. 99/70 n'est pas loin : peux-tu faire mieux ? Écris chaque essai et son carré.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve une fraction dont le carré est à moins de 0,002 de 2. Lâche le curseur sur son dénominateur.",
        figure: ardoise({ mode: "racine2" }, { nom: "q, le dénominateur", objectif: { corps: "g", mode: "arreter", mesure: { cle: "ecart", max: 0.002 } }, alt: "La loupe sur la racine de 2, et la glissière du dénominateur." }),
        reussi: "Oui : 41/29 ou 58/41, à un millième près. Si près de 2, et jamais égal : √2 est irrationnel.",
        rate: "Les meilleurs dénominateurs avant 50 sont 29 et 41. Essaie-les.",
      },
      {
        type: "nombre",
        consigne: "Le carré de 7/5 vaut 49/25. Écris-le en nombre décimal.",
        attendu: 1.96,
        reussi: "Oui : 49 ÷ 25 = 1,96. Tout près de 2, mais il manque 0,04 : 7/5 = 1,4 est un peu trop petit pour être √2.",
        rate: "Divise 49 par 25. Un indice : 50 ÷ 25 = 2.",
        indices: {
          "2": "Presque : 50 ÷ 25 ferait 2, mais 49 ÷ 25 = 1,96.",
          "1.4": "C'est 7/5. On demande son carré, 49/25.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. √9 est-il, lui aussi, un nombre dont les décimales ne finissent pas ?",
        reponses: [
          { id: "a", texte: "Oui, comme toutes les racines" },
          { id: "b", texte: "Non : √9 = 3, tout rond" },
          { id: "c", texte: "Oui : 3,000… sans fin" },
        ],
        bonne: "b",
        relectures: {
          a: "Pas toutes : la racine d'un carré parfait tombe juste. √9 = 3, puisque 3 × 3 = 9.",
          b: "Oui : 3 × 3 = 9. Les racines des carrés parfaits, 4, 9, 16, 25…, tombent juste ; les autres, comme √2, jamais.",
          c: "3,000… c'est 3, un entier : il n'y a rien après la virgule. √9 = 3 tombe juste.",
        },
      },
    ],
    mots: [
      { mot: "Un nombre irrationnel", texte: "Un nombre qui n'est le quotient d'aucun couple d'entiers : √2, π. Ses décimales ne s'arrêtent pas et ne se répètent pas." },
      { mot: "Le raisonnement par l'absurde", texte: "On suppose le contraire de ce qu'on veut prouver, et on arrive à une impossibilité : la supposition était fausse." },
      { mot: "Les carrés parfaits", texte: "√4, √9, √16… tombent juste ; √2, √3, √5 ne tomberont jamais." },
    ],
  },

  // -------------------------------------------------------------------------------------
  racine6: {
    accroche: [
      "Un carré de 50 carreaux : son côté mesure √50, qui n'est pas un nombre entier.",
      "Mais ces 50 carreaux, ce sont aussi 25 petits carrés de 2 carreaux.",
      "Que dit ce découpage sur le côté du grand carré ?",
    ],
    figure: ardoise({ mode: "simplifier" }, { x: 158, nom: "le nombre", alt: "Des carrés colorés, tous pareils : le plus grand carré caché dans le nombre, répété. Une glissière choisit le nombre, de 2 à 100." }),
    pari: {
      reponses: [
        { id: "a", texte: "√50 = 5√2 : cinq fois le côté d'un petit carré" },
        { id: "b", texte: "√50 = 25√2" },
        { id: "c", texte: "√50 = √25 + √25 = 10" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : √50 = √(25 × 2) = 5√2. Le 25 sort de la racine en devenant 5. Cherche le carré caché pour le voir.",
        b: "25 sort de la racine, mais en devenant sa racine, 5 : √50 = 5√2. Cherche le carré caché pour le voir.",
        c: "La racine d'une somme n'est pas la somme des racines : 10 × 10 = 100, pas 50. Cherche le carré caché dans 50.",
      },
    },
    gestes: [
      {
        bouton: "Chercher le carré caché",
        figure: ardoise({ mode: "simplifier" }, { x: 158, nom: "le nombre", alt: "Le nombre 50 : deux carrés de 5 sur 5." }),
        texte: "Traîne le nombre : 50 = 25 × 2, et 25 est un carré parfait. √50 = √25 × √2 = 5√2. On cherche le plus grand carré caché dans le nombre, et on le sort de la racine : il devient sa racine, ici 5.",
      },
      {
        bouton: "Essayer d'autres nombres",
        figure: ardoise({ mode: "simplifier" }, { x: 40 + (10 / 98) * 240, nom: "le nombre", alt: "Le nombre 12 : trois carrés de 2 sur 2." }),
        texte: "√12 = √(4 × 3) = 2√3 ; √18 = √(9 × 2) = 3√2 ; √36 = 6, un carré parfait ; √7 ne se simplifie pas. Le produit et le quotient passent sous la racine, √(a × b) = √a × √b ; la somme, jamais.",
      },
    ],
    aRefaire: "Vérifie à la calculatrice que √50 et 5 × √2 donnent bien le même nombre. Puis écris toi-même √72 et √200 sous la forme a√b, et vérifie-les de la même façon.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve le nombre dont la racine se simplifie en 3√2. Lâche le curseur dessus.",
        figure: ardoise({ mode: "simplifier" }, { x: 158, nom: "le nombre", objectif: { corps: "g", mode: "arreter", mesure: [{ cle: "a", min: 3, max: 3 }, { cle: "b", min: 2, max: 2 }] }, alt: "Les carrés cachés et la glissière du nombre." }),
        reussi: "Oui : √18 = √(9 × 2) = 3√2. Deux carrés de 3 sur 3.",
        rate: "3√2 = √9 × √2 = √(9 × 2). Que vaut 9 × 2 ?",
      },
      {
        type: "nombre",
        consigne: "√75 = a√3. Que vaut a ?",
        attendu: 5,
        reussi: "Oui : 75 = 25 × 3, et √75 = 5√3. Le 25 sort en devenant 5.",
        rate: "Cherche le carré caché dans 75 : 75 = ? × 3.",
        indices: {
          "25": "25 est le carré caché ; il sort de la racine en devenant sa racine, 5.",
          "3": "Le 3 reste sous la racine : 75 = 25 × 3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. √8 se simplifie-t-il en 4√2 ?",
        reponses: [
          { id: "a", texte: "Oui : 8 = 4 × 2" },
          { id: "b", texte: "Non : le 4 sort en devenant 2, √8 = 2√2" },
          { id: "c", texte: "Non : √8 ne se simplifie pas" },
        ],
        bonne: "b",
        relectures: {
          a: "8 = 4 × 2, oui, mais le 4 sort de la racine en devenant √4 = 2 : √8 = 2√2.",
          b: "Oui : √8 = √4 × √2 = 2√2. On sort la racine du carré, pas le carré lui-même.",
          c: "Il se simplifie : 8 cache le carré 4. √8 = 2√2.",
        },
      },
    ],
    mots: [
      { mot: "Simplifier une racine", texte: "On sort le plus grand carré caché : √50 = √(25 × 2) = 5√2." },
      { mot: "Ce qui passe sous la racine", texte: "Le produit et le quotient : √(a × b) = √a × √b. Pas la somme." },
      { mot: "Un carré parfait", texte: "Le carré d'un entier : 4, 9, 16, 25, 36… Sa racine tombe juste." },
    ],
  },

  // -------------------------------------------------------------------------------------
  racine7: {
    accroche: [
      "Un carré de 9 carreaux, et un carré de 16 carreaux.",
      "On réunit tous leurs carreaux en un seul grand carré de 25 carreaux.",
      "Son côté mesure-t-il 3 + 4 = 7 ?",
    ],
    figure: ardoise({ mode: "pythagore" }, { nom: "b, le second côté", alt: "Un triangle rectangle de côtés 3 et b ; son grand côté, l'hypoténuse, en couleur. Une glissière choisit b, de 1 à 12." }),
    pari: {
      reponses: [
        { id: "a", texte: "Non : il mesure 5" },
        { id: "b", texte: "Oui : 7" },
        { id: "c", texte: "Non : il mesure 12" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 5 × 5 = 25. La racine de la somme, √25 = 5, n'est pas la somme des racines, 3 + 4 = 7. Allonge le côté pour le voir.",
        b: "Un carré de côté 7 aurait 49 carreaux, pas 25. Son côté est √25 = 5. Allonge le côté pour le voir.",
        c: "12, c'est 3 × 4. Le côté d'un carré de 25 carreaux est 5. Allonge le côté pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Allonger le côté",
        figure: ardoise({ mode: "pythagore" }, { nom: "b, le second côté", alt: "Le triangle. Avec b = 4, l'hypoténuse mesure 5." }),
        texte: "Traîne b jusqu'à 4 : √9 + √16 = 3 + 4 = 7, mais √(9 + 16) = √25 = 5. Les deux carrés sont posés sur les petits côtés d'un triangle rectangle : leurs aires s'ajoutent sur le grand côté. C'est le théorème de Pythagore.",
      },
      {
        bouton: "Chercher les nombres ronds",
        figure: ardoise({ mode: "pythagore" }, { nom: "b, le second côté", reglages: [CATHETES], alt: "Le triangle, avec un réglage : le premier côté vaut 3, 5 ou 6." }),
        texte: "Avec 3 et 4, l'hypoténuse fait 5 ; avec 5 et 12, 13 ; avec 6 et 8, 10. Ce sont des triplets de Pythagore. Et la racine d'une somme n'est jamais la somme des racines, sauf si l'un des deux nombres vaut zéro.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, trace un triangle rectangle dont les petits côtés font 6 et 8 carreaux. Mesure le grand côté à la règle, en carreaux : en trouves-tu 10 ? Recommence avec 2 et 3, et compare à √13.",
    defis: [
      {
        type: "atelier",
        consigne: "Avec un côté de 6, trouve l'autre côté qui donne une hypoténuse entière. Lâche le curseur dessus.",
        figure: ardoise({ mode: "pythagore", cathete: 6 }, { nom: "b, le second côté", objectif: { corps: "g", mode: "arreter", mesure: { cle: "entier", min: 1 } }, alt: "Le triangle de côté 6, et la glissière du second côté." }),
        reussi: "Oui : 6² + 8² = 36 + 64 = 100, et √100 = 10. C'est le triangle 3, 4, 5, agrandi deux fois.",
        rate: "Cherche b pour que 36 + b² soit un carré parfait : 49, 64, 81, 100…",
      },
      {
        type: "nombre",
        consigne: "Combien fait √(36 + 64) ?",
        attendu: 10,
        reussi: "Oui : 36 + 64 = 100, et √100 = 10. Pas 6 + 8 = 14.",
        rate: "Calcule d'abord ce qui est sous la racine, puis prends sa racine.",
        indices: {
          "14": "Tu as fait √36 + √64 = 6 + 8. On additionne d'abord sous la racine : 36 + 64 = 100.",
          "100": "C'est la somme sous la racine. Il reste à prendre sa racine.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On sait que √(a × b) = √a × √b. Alors √(a + b) = √a + √b ?",
        reponses: [
          { id: "a", texte: "Oui, c'est la même règle" },
          { id: "b", texte: "Non : seuls le produit et le quotient passent" },
          { id: "c", texte: "Oui, si a et b sont des carrés" },
        ],
        bonne: "b",
        relectures: {
          a: "La règle ne marche que pour le produit : √(9 + 16) = 5, alors que √9 + √16 = 7.",
          b: "Oui. √(9 + 16) = 5 et √9 + √16 = 7 : la somme ne passe pas sous la racine.",
          c: "Même avec des carrés : 9 et 16 en sont, et √(9 + 16) = 5, pas 7.",
        },
      },
    ],
    mots: [
      { mot: "La racine d'une somme", texte: "√(9 + 16) = 5, alors que √9 + √16 = 7 : la racine d'une somme n'est pas la somme des racines." },
      { mot: "Pythagore", texte: "Dans un triangle rectangle, le carré de l'hypoténuse égale la somme des carrés des deux autres côtés : 3² + 4² = 5²." },
      { mot: "Les triplets", texte: "3, 4, 5 ; 5, 12, 13 ; 6, 8, 10 : des triangles rectangles aux côtés entiers." },
    ],
  },

  // -------------------------------------------------------------------------------------
  racine8: {
    accroche: [
      "Un triangle rectangle de petits côtés 1 et 1 : son grand côté mesure √2.",
      "Sur ce grand côté, on pose un nouveau côté de 1, à angle droit : un deuxième triangle.",
      "Que mesure son grand côté à lui ?",
    ],
    figure: ardoise({ mode: "escargot" }, { nom: "les triangles", alt: "Une spirale de triangles rectangles posés les uns sur les autres, la dernière hypoténuse en couleur. Une glissière choisit le nombre de triangles, de 1 à 16." }),
    pari: {
      reponses: [
        { id: "a", texte: "√3" },
        { id: "b", texte: "2" },
        { id: "c", texte: "√2 + 1" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : √(2 + 1) = √3, d'après Pythagore. Ajoute des triangles pour voir la suite.",
        b: "2, ce sera au triangle suivant, √4. Ici, Pythagore donne √(2 + 1) = √3. Ajoute des triangles.",
        c: "On n'ajoute pas les côtés : on ajoute leurs carrés. √(2 + 1) = √3. Ajoute des triangles.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter des triangles",
        figure: ardoise({ mode: "escargot" }, { nom: "les triangles", alt: "La spirale. À chaque triangle de plus, la dernière hypoténuse grandit et s'enroule." }),
        texte: "Traîne le nombre de triangles : chacun s'appuie sur l'hypoténuse du précédent. D'après Pythagore, la nouvelle vaut √(2 + 1) = √3, puis √4 = 2, √5, √6… Chaque tour ajoute 1 sous la racine.",
      },
      {
        bouton: "Les carrés au passage",
        figure: ardoise({ mode: "escargot" }, { x: 40 + (8 / 15) * 240, nom: "les triangles", alt: "La spirale à 9 triangles : la dernière hypoténuse vaut la racine de 10." }),
        texte: "À 3 triangles, √4 = 2 ; à 8, √9 = 3 ; à 15, √16 = 4. Avec une règle et une équerre, on construit ainsi √2, √3, √5, des longueurs qu'aucune graduation ne donne. C'est la spirale de Théodore.",
      },
    ],
    aRefaire: "Sur une feuille, avec une règle et une équerre, construis l'escargot avec des côtés de 3 cm : chaque nouveau côté de 3 cm se pose à angle droit au bout de l'hypoténuse précédente. Mesure la cinquième : trouves-tu 3√6, environ 7,3 cm ?",
    defis: [
      {
        type: "atelier",
        consigne: "Construis la longueur √10. Lâche le curseur au bon nombre de triangles.",
        figure: ardoise({ mode: "escargot" }, { nom: "les triangles", objectif: { corps: "g", mode: "arreter", mesure: { cle: "n", min: 9, max: 9 } }, alt: "La spirale de Théodore et la glissière du nombre de triangles." }),
        reussi: "Oui : neuf triangles, et la dernière hypoténuse vaut √10, environ 3,16.",
        rate: "Le premier triangle donne √2 ; chaque triangle ajoute 1 sous la racine. Combien pour arriver à √10 ?",
      },
      {
        type: "nombre",
        consigne: "Combien de triangles faut-il pour que la dernière hypoténuse mesure exactement 5 ?",
        attendu: 24,
        unite: "triangles",
        reussi: "Oui : 5 = √25, et le n-ième triangle donne √(n + 1). Il en faut 24.",
        rate: "5 = √25. Le premier triangle donne √2, le deuxième √3 : lequel donne √25 ?",
        indices: {
          "25": "Le premier triangle donne déjà √2 : il en faut un de moins, 25 − 1.",
          "4": "√5 n'est pas 5. Il faut atteindre √25.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un triangle rectangle a des petits côtés de 1 et 2. Son grand côté mesure-t-il √3 ?",
        reponses: [
          { id: "a", texte: "Oui : 1 + 2 = 3" },
          { id: "b", texte: "Non : √(1 + 4) = √5" },
          { id: "c", texte: "Non : il mesure 3" },
        ],
        bonne: "b",
        relectures: {
          a: "Pythagore additionne les carrés des côtés, pas les côtés : 1² + 2² = 1 + 4 = 5. Le grand côté mesure √5.",
          b: "Oui : 1² + 2² = 5, donc √5, environ 2,24. On additionne les carrés.",
          c: "3 serait plus long que la somme des deux autres côtés : impossible pour un triangle. C'est √5.",
        },
      },
    ],
    mots: [
      { mot: "La spirale de Théodore", texte: "Des triangles rectangles posés les uns sur les autres : leurs hypoténuses valent √2, √3, √4…" },
      { mot: "Construire une racine", texte: "Avec une règle et une équerre, Pythagore donne des longueurs exactes comme √2 ou √5, qu'aucune graduation n'atteint." },
      { mot: "Un tour, un de plus", texte: "Chaque triangle ajoute 1 sous la racine : √n devient √(n + 1)." },
    ],
  },

  // -------------------------------------------------------------------------------------
  racine9: {
    accroche: [
      "Un quart, c'est 0,25 : la division s'arrête. Un tiers, c'est 0,333… et ça ne s'arrête jamais.",
      "Aucun nombre à virgule fini ne vaut exactement un tiers. Pourtant, un tiers d'heure dure pile vingt minutes.",
      "Pour quels nombres q la division de 1 par q s'arrête-t-elle ?",
    ],
    figure: division({ mode: "decimal" }, { depart: 3, alt: "La division de 1 par q posée chiffre après chiffre, avec ses restes, et la rangée de tous les restes possibles. Une glissière choisit q, de 1 à 12." }),
    pari: {
      reponses: [
        { id: "a", texte: "Quand q est pair" },
        { id: "b", texte: "Quand q n'est fait que de 2 et de 5 : 2, 4, 5, 8, 10…" },
        { id: "c", texte: "Quand q est plus petit que 10" },
      ],
      bonne: "b",
      relectures: {
        a: "6 est pair, et 1/6 = 0,1666… ne s'arrête pas. Ce qui compte, c'est que q ne contienne que des 2 et des 5 : 1/8 = 0,125 s'arrête, 1/6 non, à cause du 3 de 6 = 2 × 3.",
        b: "Oui. Notre écriture compte par dix, et 10 = 2 × 5. 1/2, 1/4, 1/5, 1/8 et 1/10 s'arrêtent. Dès que q contient un 3, un 7 ou un 11, les chiffres recommencent sans fin.",
        c: "1/3, 1/6, 1/7 et 1/9 ont un q sous 10, et pourtant leurs chiffres ne s'arrêtent pas. Ce qui compte, c'est que q ne soit fait que de 2 et de 5, comme 10 = 2 × 5.",
      },
    },
    gestes: [
      {
        bouton: "Poser 1 ÷ 7",
        figure: division({ mode: "decimal" }, { depart: 7, alt: "La division de 1 par 7 : les chiffres 142857, leurs restes, et les six restes possibles, tous rencontrés." }),
        texte: "On divise comme à la main : 10 ÷ 7 = 1, reste 3 ; 30 ÷ 7 = 4, reste 2… Les restes possibles sont 1, 2, 3, 4, 5 et 6 : au septième chiffre, un reste revient forcément, et les mêmes chiffres recommencent, 142857, 142857…",
      },
      {
        bouton: "Quand la division s'arrête",
        figure: division({ mode: "decimal" }, { depart: 8, alt: "La division de 1 par 8 : les chiffres 1, 2, 5, et les restes 2, 4, puis 0." }),
        texte: "1 ÷ 8 : restes 2, 4, puis 0. Un reste nul, et c'est fini : 1/8 = 0,125, un nombre décimal. Il s'écrit aussi 125/1 000, une fraction dont le dénominateur est une puissance de 10.",
      },
      {
        bouton: "Les familles emboîtées",
        figure: division({ mode: "familles" }, { depart: 0, alt: "Cinq cadres emboîtés, ℝ, ℚ, 𝔻, ℤ et ℕ, et douze nombres à ranger, choisis sur une glissière." }),
        texte: "Chaque famille contient la précédente. ℕ : 0 et 7. ℤ : −3 aussi. 𝔻, les décimaux : 0,5. ℚ, les fractions : 1/3. ℝ, toute la droite : √2 et π, qui ne sont pas des fractions. Range les douze nombres.",
      },
    ],
    aRefaire: "Avec une calculatrice, divise 1 par 7, puis 2 par 7, puis 3 par 7, jusqu'à 6 par 7. Écris les six résultats l'un sous l'autre : ce sont toujours les mêmes six chiffres, 1, 4, 2, 8, 5 et 7, qui tournent. Pourquoi six, et pas plus ?",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve toutes les valeurs de q, de 1 à 12, pour lesquelles l'écriture à virgule de 1/q s'arrête : lâche la glissière sur chacune.",
        figure: division({ mode: "decimal" }, { depart: 3, objectif: { corps: "x", mesure: { cle: "trouves", min: 6 } }, alt: "La division de 1 par q et la glissière de q ; chaque q lâché est marqué, vert si la division s'arrête." }),
        reussi: "Oui : 1, 2, 4, 5, 8 et 10. 1/1 = 1 s'arrête tout de suite, et les cinq autres ne sont faits que de 2 et de 5. Avec 3, 6, 7, 9, 11 ou 12, un reste revient et les chiffres tournent sans fin.",
        rate: "Essaie chaque q : vert quand un reste vaut 0. Regarde ce que les verts ont en commun.",
      },
      {
        type: "nombre",
        consigne: "1/7 = 0,142857142857… Quel est le dixième chiffre après la virgule ?",
        attendu: 8,
        reussi: "Oui. Les six chiffres 142857 reviennent : le dixième est le quatrième du deuxième tour, 1, 4, 2, 8. C'est 8.",
        rate: "Les six chiffres 1, 4, 2, 8, 5, 7 reviennent dans le même ordre : compte-les.",
        indices: {
          "7": "7 est le sixième chiffre, le dernier du premier tour. Le dixième vient quatre chiffres plus loin : 1, 4, 2, 8.",
          "2": "2 est le neuvième chiffre. Le dixième est juste après : 8.",
          "1": "Recompte : 1, 4, 2, 8, 5, 7 font six chiffres, puis 1, 4, 2, 8. Le dixième est 8.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans quelle famille, la plus petite possible, faut-il ranger −12/4 ?",
        figure: division({ mode: "familles" }, { depart: 0, alt: "Les cinq familles emboîtées et la glissière des douze nombres à ranger." }),
        reponses: [
          { id: "a", texte: "ℚ : c'est une fraction" },
          { id: "b", texte: "𝔻 : c'est un décimal" },
          { id: "c", texte: "ℤ : c'est −3, un entier" },
        ],
        bonne: "c",
        relectures: {
          a: "Une fraction, oui, mais elle tombe juste : 12 ÷ 4 = 3, donc −12/4 = −3. Un entier relatif, rangé dans ℤ, la plus petite famille qui le contient.",
          b: "−12/4 = −3 est un décimal, mais pas seulement : il est déjà entier. Sa plus petite famille est ℤ. L'écriture ne dit pas la famille : c'est la valeur qui compte.",
          c: "Oui. −12/4 = −3 : l'écriture en fraction cache un entier relatif. Sa plus petite famille est ℤ, et il est aussi dans 𝔻, ℚ et ℝ, qui contiennent ℤ.",
        },
      },
    ],
    mots: [
      { mot: "ℕ, ℤ, 𝔻, ℚ, ℝ", texte: "Les entiers naturels, les entiers relatifs, les décimaux, les rationnels, les réels. Chaque famille contient la précédente : ℕ ⊂ ℤ ⊂ 𝔻 ⊂ ℚ ⊂ ℝ." },
      { mot: "Un nombre décimal", texte: "Un nombre qui s'écrit avec un nombre fini de chiffres après la virgule : 0,25 = 25/100. Un tiers n'en est pas un." },
      { mot: "Un nombre rationnel", texte: "Un quotient de deux entiers, a/b avec b non nul. Son écriture à virgule s'arrête, ou se répète sans fin : 1/7 = 0,142857 142857…" },
    ],
  },
};
