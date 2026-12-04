/*
  ÎLE « POUSSER, TIRER » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ==========================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    pousser1 « La patinoire »       : comprendre ce qui arrête un objet ;
    pousser7 « Soulever le monde »  : équilibrer un levier.
  (Les étapes pousser2 à pousser6 sont celles du collège et du lycée : elles ne sont pas ici.)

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
};
