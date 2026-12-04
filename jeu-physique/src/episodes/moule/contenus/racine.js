/*
  ÎLE « LE CÔTÉ DU CARRÉ » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ============================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    racine1 « La corde à treize nœuds » : fabriquer un angle droit avec 3, 4 et 5 ;
    racine2 « Le chemin à l'envers »    : retrouver le côté d'un carré ;
    racine3 « Le carré penché »         : trouver un côté dont le carré vaut 2 ;
    racine4 « Entre 1,4 et 1,5 »        : encadrer un nombre qui ne tombe pas juste.

  Le fil de l'île : on compte les carreaux d'un carré, puis on fait le chemin à l'envers,
  des carreaux vers le côté. Tant que le compte tombe juste, tout va bien. Avec le carré
  penché de 2 carreaux, il ne tombe plus juste : on encadre.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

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
};
