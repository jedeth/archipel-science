/*
  ÎLE « POUSSER, TIRER » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ==========================================================
  Deux étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    pousser1 « La patinoire »       : comprendre ce qui arrête un objet ;
    pousser7 « Soulever le monde »  : équilibrer un levier.
  Et la première étape du collège jouée dans un ATELIER (6 décembre 2026 au soir, l'essai
  demandé par Jérôme : un palet qu'on lance du doigt, ATELIER.md) :
    pousser2 « Les flèches »        : représenter une force et en additionner deux.

  Le fil de l'île : rien ne bouge, ne s'arrête ni ne bascule sans qu'on le pousse ou qu'on
  le retienne. D'abord ce qui freine un palet, ensuite ce qui fait pencher une bascule.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Les pistes de glisse (pousser1), l'une sous l'autre. Chaque piste : son nom, sa couleur,
// et « fin », l'endroit où le palet s'arrête (rien : le palet file hors de la piste).
function pistes(lignes, alt) {
  const dessin = lignes.map(({ nom, classe, fin = null, petit = false }, rang) => {
    const y = 12 + 36 * rang;
    const bout = fin ?? 304;
    return `<rect class="${classe}" x="96" y="${y}" width="216" height="24"/>
      <text${petit ? ' class="petit"' : ""} x="10" y="${y + 17}">${nom}</text>
      <line class="t" x1="104" y1="${y + 4}" x2="104" y2="${y + 20}"/>
      <path class="t t-bleu" d="M104 ${y + 12}H${bout - 12}M${bout - 20} ${y + 6}l8 6-8 6"/>
      ${fin === null ? "" : `<circle class="e" cx="${fin}" cy="${y + 12}" r="8"/>`}`;
  }).join("");
  return { type: "dessin", vue: [320, 12 + 36 * lignes.length], alt, svg: dessin };
}
const TAPIS = { nom: "tapis", classe: "q", fin: 134 };
const PARQUET = { nom: "parquet", classe: "jaune", fin: 184 };
const GLACE = { nom: "glace", classe: "eau", fin: 286 };

// La balançoire à bascule (pousser7). Le pivot est au milieu ; les places 1 à 4 sont à pas
// réguliers de chaque côté. « gauche » et « droite » : la charge posée ({ place, kg, gros }) ou rien.
// « penche » : -1 si le côté gauche est en bas, 1 si c'est le droit, 0 si la planche est à l'horizontale.
function bascule({ gauche = null, droite = null, penche = 0 }, alt) {
  const places = [1, 2, 3, 4].map((n) => `<text class="petit" x="${160 - 32 * n}" y="120" text-anchor="middle">${n}</text>
      <text class="petit" x="${160 + 32 * n}" y="120" text-anchor="middle">${n}</text>`).join("");
  const charge = (cote, sens) => {
    if (cote === null) return "";
    const x = 160 + sens * 32 * cote.place;
    const [largeur, hauteur] = cote.gros ? [34, 42] : [24, 28];
    return `<rect class="${cote.gros ? "bleu" : "rouge"}" x="${x - largeur / 2}" y="${96 - hauteur}" width="${largeur}" height="${hauteur}" rx="6"/>
      <text class="gras" x="${x}" y="${88 - hauteur}" text-anchor="middle">${cote.kg} kg</text>`;
  };
  return {
    type: "dessin",
    vue: [320, 160],
    alt,
    svg: `<line class="t" x1="40" y1="148" x2="280" y2="148"/>
      <polygon class="e" points="160,104 144,148 176,148"/>
      <g transform="rotate(${7 * penche} 160 100)">
        <rect class="p" x="24" y="96" width="272" height="8" rx="3"/>
        ${places}
        ${charge(gauche, -1)}
        ${charge(droite, 1)}
      </g>`,
  };
}


// La patinoire (pousser2) : un palet sur la glace, qu'on lance du doigt. « palet » : où il est
// posé ; « corps » : d'autres corps (un mur) ; « cibles », « poussees », « trace », « objectif »,
// « alt » : voir src/ateliers/atelier.js.
function patinoire({ palet = { x: 160, y: 110 }, corps = [], cibles = [], poussees = [], trace = false, objectif, alt }) {
  const figure = {
    type: "atelier",
    vue: [320, 220],
    sol: { frottement: 0.002 },
    corps: [{ id: "palet", forme: "disque", x: palet.x, y: palet.y, r: 16, masse: 1, classe: "p", nom: "le palet" }, ...corps],
    cibles,
    poussees,
    trace,
    alt,
  };
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  pousser1: {
    accroche: [
      "Tu lances un palet en le faisant glisser, toujours avec le même élan. Sur un tapis, il s'arrête presque tout de suite. Sur un parquet, il va plus loin.",
      "Sur la glace d'une patinoire, il glisse beaucoup, beaucoup plus loin.",
      "Imagine maintenant un sol encore plus glissant, où plus rien du tout ne retient le palet. Que ferait le palet ?",
    ],
    figure: pistes([TAPIS, PARQUET, GLACE], "Trois pistes l'une sous l'autre. Sur le tapis, la flèche du palet est courte. Sur le parquet, elle est plus longue. Sur la glace, elle va presque au bout de la piste."),
    pari: {
      reponses: [
        { id: "a", texte: "Il finirait quand même par s'arrêter : son élan s'use" },
        { id: "b", texte: "Il continuerait tout droit, sans ralentir" },
        { id: "c", texte: "Il irait de plus en plus vite" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est ce qu'on voit tous les jours, alors on le croit. Mais regarde les trois pistes : le palet va plus loin quand le sol le retient moins. L'élan ne s'use pas tout seul : quelque chose le freine.",
        b: "Gagné. Sur les trois pistes, c'est le sol qui retient le palet, plus ou moins fort. Si plus rien ne le retient, plus rien ne le freine : il continue.",
        c: "Pour aller plus vite, il faudrait que quelque chose continue à le pousser. Une fois lâché, plus rien ne le pousse. Et ici, plus rien ne le freine non plus : sa vitesse ne change pas.",
      },
    },
    gestes: [
      {
        bouton: "Chercher ce qui change",
        figure: null,
        texte: "Le palet est le même. L'élan est le même. Une seule chose change d'une piste à l'autre : le sol. Le tapis accroche le palet, le parquet l'accroche moins, la glace presque pas.",
      },
      {
        bouton: "Regarder sous le palet",
        figure: {
          type: "dessin",
          vue: [300, 124],
          alt: "Un palet glisse vers la droite sur le sol, une flèche bleue montre son mouvement. Sous le palet, une flèche rouge pointe vers l'arrière : le sol frotte et le retient.",
          svg: `<line class="t epais" x1="20" y1="84" x2="280" y2="84"/>
            <rect class="e" x="112" y="62" width="64" height="22" rx="7"/>
            <path class="t t-bleu" d="M186 72H246M238 66l8 6-8 6"/>
            <text class="bleu" x="216" y="54" text-anchor="middle">le palet glisse</text>
            <path class="t t-rouge" d="M172 94H116M124 88l-8 6 8 6"/>
            <text class="rouge" x="144" y="114" text-anchor="middle">le sol frotte</text>`,
        },
        texte: "Dès que le palet glisse, le sol frotte contre lui et le retient. Plus le sol frotte, plus vite le palet s'arrête. Moins il frotte, plus le palet va loin.",
      },
      {
        bouton: "Imaginer un sol qui ne frotte pas",
        figure: pistes([TAPIS, PARQUET, GLACE, { nom: "ne frotte pas", classe: "c", petit: true }], "Une quatrième piste, blanche, sous les trois autres : un sol qui ne frotte pas. La flèche du palet va jusqu'au bout de la piste : aucun palet ne s'y arrête."),
        texte: "Sur un sol qui ne frotterait pas du tout, et sans air pour le freiner, rien ne retiendrait le palet. Il continuerait tout droit, à la même vitesse. Un objet lancé ne s'arrête pas tout seul.",
      },
    ],
    aRefaire: "D'une pichenette, fais glisser une pièce de monnaie sur un tapis, puis sur une table lisse, en essayant de donner le même élan. Mesure chaque glissade avec une règle. Essaie ensuite sur une feuille de papier.",
    defis: [
      {
        type: "ranger",
        consigne: "Même palet, même élan, trois sols. Range-les, de la glissade la plus courte à la glissade la plus longue.",
        elements: [
          { id: "a", texte: "une plaque de glace" },
          { id: "b", texte: "une table en bois ciré" },
          { id: "c", texte: "une feuille de papier de verre" },
        ],
        ordre: ["c", "b", "a"],
        reussi: "Oui. Le papier de verre accroche très fort, le bois ciré beaucoup moins, la glace presque pas. Moins ça frotte, plus le palet va loin.",
        rate: "Passe ton doigt, en pensée, sur chacun des trois sols. Lequel accroche le plus ? C'est sur celui-là que le palet s'arrête le plus vite.",
      },
      {
        type: "cocher",
        consigne: "Parfois on veut que ça glisse, parfois on veut que ça accroche. Coche ce que l'on fait pour que ça frotte MOINS.",
        elements: [
          { id: "a", texte: "Mettre de l'huile sur la chaîne d'un vélo" },
          { id: "b", texte: "Serrer les freins du vélo" },
          { id: "c", texte: "Glisser sur le parquet en chaussettes plutôt qu'en baskets" },
          { id: "d", texte: "Poser un tapis antidérapant dans la baignoire" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. L'huile et les chaussettes font glisser. Les freins et le tapis antidérapant font le contraire : là, on veut que ça frotte fort, pour s'arrêter ou pour ne pas tomber.",
        rate: "Pour chaque idée, demande-toi : cherche-t-on à mieux glisser, ou à mieux accrocher ?",
      },
      {
        type: "choix",
        consigne: "Dans l'espace, très loin de toute planète, il n'y a ni sol ni air pour frotter. Une astronaute lance un tournevis droit devant elle. Que fait le tournevis ?",
        reponses: [
          { id: "a", texte: "Il continue tout droit, à la même vitesse" },
          { id: "b", texte: "Il ralentit peu à peu, puis il s'arrête" },
          { id: "c", texte: "Il s'arrête dès que la main le lâche" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Rien ne frotte, donc rien ne le freine. Un objet lancé ne s'arrête pas tout seul : le tournevis continue tout droit, tant que rien ne l'arrête.",
          b: "Sur Terre, tout finit par ralentir, parce que le sol ou l'air frottent toujours un peu. Là-bas, rien ne frotte. Qu'est-ce qui pourrait freiner le tournevis ?",
          c: "La main a donné son élan au tournevis. Quand elle le lâche, rien ne lui reprend cet élan : il n'y a là-bas ni sol ni air pour le freiner.",
        },
      },
    ],
    mots: [
      { mot: "Frottement", texte: "Ce qui retient un objet quand il glisse sur un sol ou qu'il traverse l'air. C'est le frottement qui le freine." },
      { mot: "Moins ça frotte, plus ça va loin", texte: "Avec le même élan, le palet s'arrête vite sur le tapis et glisse très loin sur la glace." },
      { mot: "Jamais tout seul", texte: "Un objet lancé ne s'arrête pas tout seul. Si rien ne le freinait, il continuerait tout droit, à la même vitesse." },
    ],
  },

  // -------------------------------------------------------------------------------------
  pousser7: {
    accroche: [
      "Une grande balançoire à bascule. De chaque côté du pivot, le support du milieu, quatre places espacées régulièrement, numérotées 1, 2, 3, 4 en partant du pivot.",
      "Un adulte de 90 kg s'assoit à la place 1. Toi, tu pèses 30 kg.",
      "En t'asseyant de l'autre côté, peux-tu le soulever ?",
    ],
    figure: bascule({ gauche: { place: 1, kg: 90, gros: true }, penche: -1 }, "Une balançoire à bascule posée sur son pivot. De chaque côté, quatre places numérotées de 1 à 4 en partant du pivot. Un bloc de 90 kg est à la place 1, à gauche : la planche penche de son côté."),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, si tu t'assois assez loin du pivot" },
        { id: "b", texte: "Oui, si tu t'assois tout près du pivot" },
        { id: "c", texte: "Non : il est trois fois plus lourd que toi, c'est perdu" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Sur une bascule, le poids ne fait pas tout : la distance au pivot compte autant. Reste à trouver à quelle place t'asseoir.",
        b: "C'est l'inverse : plus tu es près du pivot, moins ton poids fait pencher la planche. Pour soulever plus lourd que toi, il faut t'éloigner.",
        c: "À la même distance du pivot, oui, le plus lourd l'emporte toujours. Mais tu peux choisir ta place : plus tu es loin du pivot, plus ton poids fait pencher la planche.",
      },
    },
    gestes: [
      {
        bouton: "T'asseoir en face, à la place 1",
        figure: bascule({ gauche: { place: 1, kg: 90, gros: true }, droite: { place: 1, kg: 30 }, penche: -1 }, "Le bloc de 30 kg est à la place 1 à droite, face au bloc de 90 kg à la place 1 à gauche. La planche penche toujours à gauche."),
        texte: "Tu t'assois à la place 1, comme lui : la même distance au pivot des deux côtés. 30 kg contre 90 kg : la planche ne bouge pas. Il reste en bas, et toi en l'air.",
      },
      {
        bouton: "Reculer jusqu'à la place 3",
        figure: bascule({ gauche: { place: 1, kg: 90, gros: true }, droite: { place: 3, kg: 30 } }, "Le bloc de 30 kg est maintenant à la place 3 à droite. La planche est à l'horizontale."),
        texte: "Tu recules jusqu'à la place 3 : trois fois plus loin du pivot que lui. La planche se met à l'horizontale. Tes 30 kg équilibrent ses 90 kg : trois fois plus loin, il suffit de trois fois moins de poids.",
      },
      {
        bouton: "Reculer encore, à la place 4",
        figure: bascule({ gauche: { place: 1, kg: 90, gros: true }, droite: { place: 4, kg: 30 }, penche: 1 }, "Le bloc de 30 kg est à la place 4 à droite. La planche penche à droite : le bloc de 90 kg est soulevé."),
        texte: "À la place 4, c'est toi qui descends et lui qui monte. Multiplie le poids par la place : 90 × 1 = 90 pour lui, 30 × 4 = 120 pour toi. Le plus grand produit l'emporte. À la place 3, c'était 30 × 3 = 90 : égalité.",
      },
    ],
    aRefaire: "Pose une règle plate en équilibre sur un crayon. D'un côté, empile deux pièces identiques près du crayon. De l'autre, cherche où poser une seule pièce pour que la règle reste à l'horizontale. Mesure les deux distances au crayon.",
    defis: [
      {
        type: "nombre",
        consigne: "Un sac de 40 kg est posé à la place 1. De l'autre côté, à quelle place faut-il poser un sac de 20 kg pour que la planche reste à l'horizontale ?",
        figure: bascule({ gauche: { place: 1, kg: 40, gros: true }, penche: -1 }, "La bascule avec un sac de 40 kg à la place 1, à gauche. Le côté droit est vide : places 1, 2, 3 et 4."),
        attendu: 2,
        reussi: "Oui, à la place 2. D'un côté 40 × 1 = 40, de l'autre 20 × 2 = 40 : le même produit des deux côtés. Deux fois moins lourd, donc deux fois plus loin.",
        rate: "Multiplie le poids par le numéro de la place, de chaque côté. Il faut trouver le même résultat des deux côtés.",
        indices: {
          "1": "À la même place des deux côtés, le sac le plus lourd l'emporte : 40 × 1 contre 20 × 1. Le sac léger doit aller plus loin.",
          "4": "Trop loin : 20 × 4 = 80, c'est plus que 40 × 1 = 40. Le petit sac ferait basculer la planche de son côté.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les bascules qui restent à l'horizontale.",
        elements: [
          { id: "a", texte: "60 kg à la place 1, face à 30 kg à la place 2" },
          { id: "b", texte: "40 kg à la place 2, face à 20 kg à la place 3" },
          { id: "c", texte: "80 kg à la place 1, face à 20 kg à la place 4" },
          { id: "d", texte: "50 kg à la place 3, face à 25 kg à la place 4" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. 60 × 1 = 30 × 2 = 60, et 80 × 1 = 20 × 4 = 80. Pour les deux autres, les produits sont différents : 80 contre 60, et 150 contre 100.",
        rate: "Pour chaque bascule, calcule poids × place de chaque côté. Elle reste à l'horizontale seulement si les deux produits sont égaux.",
      },
      {
        type: "choix",
        consigne: "À gauche, 50 kg à la place 2. À droite, 30 kg à la place 4. De quel côté la planche descend-elle ?",
        reponses: [
          { id: "a", texte: "À gauche : 50 kg, c'est le plus lourd" },
          { id: "b", texte: "Elle reste à l'horizontale" },
          { id: "c", texte: "À droite : les 30 kg sont assez loin du pivot" },
        ],
        bonne: "c",
        relectures: {
          a: "Le plus lourd ne gagne pas toujours : la place compte aussi. Calcule poids × place de chaque côté, et compare.",
          b: "Vérifie avec les produits : 50 × 2 d'un côté, 30 × 4 de l'autre. Sont-ils égaux ?",
          c: "Oui. À gauche 50 × 2 = 100, à droite 30 × 4 = 120. Le plus grand produit l'emporte : la planche descend à droite, du côté le plus léger.",
        },
      },
    ],
    mots: [
      { mot: "Levier", texte: "Une barre qui bascule autour d'un point fixe. La balançoire à bascule en est un. Avec un levier, une petite force placée loin soulève une grande charge placée près." },
      { mot: "Pivot", texte: "Le point fixe autour duquel le levier bascule. C'est à partir de lui qu'on mesure les distances." },
      { mot: "Force × distance", texte: "Force × distance au pivot : le même produit des deux côtés. Trois fois plus loin du pivot, il suffit de trois fois moins de force. Ici, la force est le poids de chacun." },
    ],
  },

  // =====================================================================================
  // LE COLLÈGE
  // =====================================================================================
  pousser2: {
    accroche: [
      "Sur la glace, deux enfants poussent le même palet en même temps : Nour vers le nord, Elias vers l'est, aussi fort l'un que l'autre.",
      "On dessine chaque poussée par une flèche. Avant de regarder, lance le palet toi-même du doigt, pour sentir la glace.",
      "De quel côté le palet part-il ?",
    ],
    figure: patinoire({ alt: "Une patinoire vue de dessus, avec un palet au milieu. On peut l'attraper du doigt et le lancer : il glisse et rebondit sur les bords." }),
    pari: {
      reponses: [
        { id: "a", texte: "Vers le nord ou vers l'est : une poussée l'emporte" },
        { id: "b", texte: "Entre les deux, vers le nord-est" },
        { id: "c", texte: "Il ne bouge pas : les deux poussées se gênent" },
      ],
      bonne: "b",
      relectures: {
        a: "Aucune poussée ne l'emporte : les deux agissent ensemble, et le palet part entre les deux, vers le nord-est. Regarde les flèches mises bout à bout.",
        b: "Gagné. Les deux poussées s'ajoutent : nord plus est, le palet part en diagonale, vers le nord-est.",
        c: "Deux poussées se gênent quand elles sont opposées. Ici elles sont à angle droit : elles s'ajoutent, et le palet part vers le nord-est.",
      },
    },
    gestes: [
      {
        bouton: "Pousser avec les deux flèches",
        figure: patinoire({
          poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "Nour" }, { corps: "palet", dx: 3, dy: 0, nom: "Elias" }],
          trace: true,
          alt: "La patinoire. Deux flèches bleues partent du palet : une vers le haut, Nour, une vers la droite, Elias. Le bouton Pousser les applique ensemble.",
        }),
        texte: "Appuie sur « Pousser » : les deux flèches agissent en même temps. Le palet part en diagonale, vers le nord-est, le long de la flèche orange en pointillés : c'est la somme des deux poussées. Recommence, et lance-le toi-même du doigt : ta main aussi est une flèche.",
      },
      {
        bouton: "Mettre les flèches bout à bout",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "Une flèche de 3 N vers le haut, puis, à sa pointe, une flèche de 3 N vers la droite. Une flèche orange en pointillés va du pied de la première à la pointe de la seconde : 4,2 N vers le nord-est.",
          svg: `<circle class="p" cx="80" cy="150" r="14"/>
            <path class="t t-bleu epais" d="M80 150V70M72 80l8-10 8 10"/>
            <text class="gras bleu" x="60" y="112" text-anchor="end">3 N</text>
            <path class="t t-bleu epais" d="M80 70H160M150 62l10 8-10 8"/>
            <text class="gras bleu" x="120" y="56" text-anchor="middle">3 N</text>
            <path class="d" d="M80 150L160 70"/>
            <path class="t t-rouge epais" d="M80 150L156 74M156 86l4-12-12 4"/>
            <text class="gras rouge" x="146" y="128">4,2 N</text>
            <text class="petit doux" x="80" y="180" text-anchor="middle">le palet</text>
            <text class="petit doux" x="236" y="150" text-anchor="middle">la somme</text>
            <text class="petit doux" x="236" y="164" text-anchor="middle">du pied à la pointe</text>`,
        },
        texte: "Pour additionner deux forces, on met la deuxième flèche à la pointe de la première. La somme va du pied de la première à la pointe de la deuxième. Deux poussées de 3 N à angle droit font une poussée de 4,2 N vers le nord-est, pas 6 N : elles ne tirent pas dans la même direction.",
      },
      {
        bouton: "Pousser dans deux sens opposés",
        figure: patinoire({
          poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "Nour" }, { corps: "palet", dx: 0, dy: 3, nom: "Elias" }],
          alt: "La patinoire. Deux flèches bleues de même longueur partent du palet, l'une vers le haut, l'autre vers le bas.",
        }),
        texte: "Deux flèches de même longueur, en sens opposés : leur somme est nulle, le palet ne bouge pas quand on appuie sur « Pousser ». Et pourtant ça pousse des deux côtés. On dit que le palet est en équilibre.",
      },
    ],
    aRefaire: "Pose une boîte sur une table lisse et attache-lui deux ficelles. Tire sur les deux à angle droit, aussi fort l'une que l'autre : la boîte part en diagonale. Tire-les en sens opposés, aussi fort : elle ne bouge pas.",
    defis: [
      {
        type: "atelier",
        consigne: "Lance le palet du doigt pour qu'il passe dans la cible. Le mur gris barre la route en bas : vise en diagonale. Un geste court et rapide suffit.",
        figure: patinoire({
          palet: { x: 60, y: 160 },
          corps: [{ id: "mur", forme: "boite", x: 165, y: 182, largeur: 12, hauteur: 76, fixe: true, classe: "gris", nom: "le mur" }],
          cibles: [{ id: "but", x: 270, y: 55, r: 30, classe: "jaune", nom: "la cible" }],
          objectif: { corps: "palet", cible: "but", mode: "passer" },
          alt: "La patinoire. Le palet est en bas à gauche, un mur gris barre le bas du milieu, une cible jaune attend en haut à droite.",
        }),
        reussi: "Oui. Ta main a donné au palet une force : une direction, un sens, une longueur. Sur la glace, il garde ce mouvement jusqu'à la cible.",
        rate: "Vise la cible en passant au-dessus du mur, en diagonale, ou fais rebondir le palet sur le bord du haut. Un geste court et rapide suffit : la glace ne freine presque pas.",
      },
      {
        type: "nombre",
        consigne: "Deux forces de 3 N poussent une boîte dans la même direction et le même sens. Quelle est la force totale, en newtons ?",
        attendu: 6,
        unite: "N",
        reussi: "Oui : dans le même sens, les longueurs s'ajoutent, 3 + 3 = 6 N. Mises bout à bout, les deux flèches en font une de 6 N.",
        rate: "Mets la deuxième flèche à la pointe de la première : les deux vont du même côté.",
        indices: {
          "3": "Il y a deux forces, pas une : mets la deuxième flèche à la pointe de la première.",
          "0": "Elles s'annuleraient si elles étaient opposées. Ici, elles poussent du même côté.",
          "4.2": "4,2 N, c'est pour deux forces de 3 N à angle droit. Dans le même sens, les longueurs s'ajoutent simplement.",
          "9": "Tu as multiplié. Deux flèches bout à bout : on additionne les longueurs.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une force de 4 N tire une caisse vers l'est, une autre de 3 N la tire vers l'ouest, en même temps. Que fait la caisse ?",
        reponses: [
          { id: "a", texte: "Elle est en équilibre : deux forces opposées s'annulent" },
          { id: "b", texte: "Elle part vers l'est, poussée par 1 N" },
          { id: "c", texte: "Elle part vers l'est, poussée par 7 N" },
        ],
        bonne: "b",
        relectures: {
          a: "Deux forces opposées s'annulent seulement si elles sont égales. 4 N contre 3 N : il reste 1 N vers l'est, et la caisse part de ce côté.",
          b: "Oui. Bout à bout, 4 N vers l'est puis 3 N vers l'ouest : la somme va du pied à la pointe, 1 N vers l'est.",
          c: "7 N, ce serait si les deux tiraient du même côté. Ici elles s'opposent : 4 moins 3, il reste 1 N vers l'est.",
        },
      },
    ],
    mots: [
      { mot: "La flèche d'une force", texte: "Sa direction, son sens, et sa longueur pour l'intensité, en newtons. 1 N, c'est à peu près le poids d'une pomme." },
      { mot: "Bout à bout", texte: "Pour additionner deux forces, on met la deuxième flèche à la pointe de la première : la somme va du pied de l'une à la pointe de l'autre." },
      { mot: "L'équilibre", texte: "Deux forces égales et opposées s'annulent : l'objet est en équilibre. Rien ne bouge, et pourtant ça tire." },
    ],
  },
};
