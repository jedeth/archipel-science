/*
  ÎLE « POUSSER, TIRER » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ==========================================================
  Deux étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    pousser1 « La patinoire »       : comprendre ce qui arrête un objet ;
    pousser7 « Soulever le monde »  : équilibrer un levier.
  Et les six étapes du collège, jouées dans un ATELIER (6 décembre 2026 : d'abord l'essai
  demandé par Jérôme, un palet qu'on lance du doigt, ATELIER.md ; puis les cinq autres, dans
  la nuit, scénario B choisi par Jérôme) :
    pousser2 « Les flèches »                   : représenter une force et en additionner deux ;
    pousser3 « Poids n'est pas masse »         : distinguer le poids et la masse ;
    pousser5 « Le skate et le mur »            : reconnaître l'action et la réaction ;
    pousser6 « Ça frotte »                     : reconnaître les frottements ;
    pousser8 « La corde et les poulies »       : comprendre ce qu'une machine échange ;
    pousser10 « La petite balle qui s'envole » : suivre l'énergie dans un choc.
  Et une étape de la 5e, la nuit du 14 décembre 2026, en dessins (pas d'atelier) :
    pousser12 « Sans toucher »                 : distinguer une action de contact d'une action à distance.
  Toutes se jouent sur la même patinoire (patinoire()), sauf les poulies, qui pendent d'un
  plafond (poulies()).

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
// « palet: null » : pas de palet, seulement « corps ». « sol » : un autre frottement que la glace ;
// « reglable » : le joueur choisit le sol (glace, parquet, moquette).
function patinoire({ palet = { x: 160, y: 110 }, corps = [], cibles = [], poussees = [], trace = false, objectif, sol = 0.002, reglable = false, alt }) {
  const figure = {
    type: "atelier",
    vue: [320, 220],
    sol: { frottement: sol },
    corps: [...(palet === null ? [] : [{ id: "palet", forme: "disque", x: palet.x, y: palet.y, r: 16, masse: 1, classe: "p", nom: "le palet" }]), ...corps],
    cibles,
    poussees,
    trace,
    alt,
  };
  if (reglable) figure.reglages = [{ cle: "frottement", nom: "Le sol" }];
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// Le mur de la patinoire (pousser5) : fixe, à droite.
const MUR = { id: "mur", forme: "boite", x: 296, y: 110, largeur: 12, hauteur: 150, fixe: true, classe: "gris", nom: "le mur" };
// Un patineur : un disque qu'on pousse. « masse » : 1 pour un enfant, 3 pour un adulte.
const patineur = (id, x, nom, masse = 1, classe = "p") => ({ id, forme: "disque", x, y: 110, r: masse > 1 ? 24 : 16, masse, classe, nom });

// Les deux balances (pousser3) : à plateaux, à ressort. « lieu » : "Terre" ou "Lune" ; sur la
// Lune, le ressort s'étire six fois moins. « seule » : "plateaux" ou "ressort", pour n'en
// dessiner qu'une, en grand.
function balances({ lieu = "Terre", seule = null }, alt) {
  const lune = lieu === "Lune";
  const plateaux = (x) => `<line class="t epais" x1="${x}" y1="40" x2="${x}" y2="128"/>
      <path class="e" d="M${x - 22} 128h44l-4 8h-36z"/>
      <line class="t epais" x1="${x - 56}" y1="44" x2="${x + 56}" y2="44"/>
      <line class="t" x1="${x - 56}" y1="44" x2="${x - 56}" y2="84"/><line class="t" x1="${x + 56}" y1="44" x2="${x + 56}" y2="84"/>
      <path class="gris" d="M${x - 76} 84h40l-3 8h-34z"/><path class="gris" d="M${x + 36} 84h40l-3 8h-34z"/>
      <rect class="jaune" x="${x - 68}" y="58" width="24" height="26" rx="4"/>
      <text class="petit" x="${x - 56}" y="106" text-anchor="middle">la farine</text>
      <rect class="bleu" x="${x + 46}" y="62" width="20" height="22" rx="3"/>
      <text class="petit" x="${x + 56}" y="106" text-anchor="middle">1 kg</text>
      <text class="gras" x="${x}" y="30" text-anchor="middle">à plateaux</text>`;
  const ressort = (x) => {
    const etirement = lune ? 10 : 60;
    const bas = 48 + etirement;
    const zigzag = Array.from({ length: 8 }, (_, i) => `L${x + (i % 2 ? 10 : -10)} ${48 + (etirement * (i + 0.5)) / 8}`).join("");
    return `<line class="t epais" x1="${x - 30}" y1="40" x2="${x + 30}" y2="40"/>
      <path class="t" d="M${x} 40V48${zigzag}L${x} ${bas}"/>
      <line class="t" x1="${x}" y1="${bas}" x2="${x}" y2="${bas + 8}"/>
      <rect class="jaune" x="${x - 12}" y="${bas + 8}" width="24" height="26" rx="4"/>
      <line class="t fin" x1="${x + 30}" y1="48" x2="${x + 30}" y2="118"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((n) => `<line class="t fin" x1="${x + 30}" y1="${48 + 10 * n}" x2="${x + 36}" y2="${48 + 10 * n}"/>`).join("")}
      <text class="petit" x="${x + 40}" y="52">0 N</text>
      <text class="petit" x="${x + 40}" y="112">10 N</text>
      <text class="gras ${lune ? "bleu" : "rouge"}" x="${x}" y="${bas + 50}" text-anchor="middle">${lune ? "1,6 N" : "9,8 N"}</text>
      <text class="gras" x="${x}" y="30" text-anchor="middle">à ressort</text>`;
  };
  const svg = seule === "plateaux" ? plateaux(160) : seule === "ressort" ? ressort(140) : plateaux(96) + ressort(236);
  return { type: "dessin", vue: [320, 160], alt, svg: `<text class="petit doux" x="8" y="152">sur la ${lieu}</text>${svg}` };
}

// Les poulies (pousser8) : un seau pendu à une corde qui passe par une poulie fixe au plafond,
// et par une poulie mobile accrochée au seau si « mobile ». On tire la main vers le bas.
function poulies({ mobile, cibles = [], objectif, alt }) {
  const figure = {
    type: "atelier",
    vue: [320, 280],
    corps: [
      { id: "seau", forme: "boite", x: 110, y: 236, largeur: 40, hauteur: 44, masse: 10, classe: "jaune", nom: "le seau" },
      { id: "main", forme: "disque", x: 158, y: 70, r: 13, masse: 1, classe: "rouge", nom: "ta main" },
    ],
    cibles,
    poulies: { main: "main", charge: "seau", mobile, course: 200, plafond: 20 },
    alt,
  };
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// pousser12 « Sans toucher » (la nuit du 14 décembre 2026) : la table, le trombone et l'aimant ;
// la bille qu'un aimant dévie ; le saut, où seule la Terre agit.
const LA_TABLE_ET_L_AIMANT = `<rect class="gris" x="30" y="70" width="260" height="12" rx="2"/>
      <path class="t epais" d="M48 82V160M272 82V160"/>
      <path class="t" d="M150 58H176A6 6 0 0 1 176 70H152M154 62H174"/>
      <rect class="rouge" x="142" y="83" width="42" height="18" rx="3"/>
      <path class="t" d="M184 92H202"/>
      <path class="t t-bleu" d="M196 50H236M228 44l8 6-8 6M206 110H246M238 104l8 6-8 6"/>
      <text class="petit" x="163" y="44" text-anchor="middle">le trombone</text>
      <text class="petit" x="122" y="124" text-anchor="middle">l'aimant, sous la table</text>
      <text class="petit doux" x="90" y="64" text-anchor="middle">le bois</text>`;
const CHEMIN_DE_LA_BILLE = [[40, 50], [112, 50], [178, 64], [214, 104]];
function imageDeLaBille(k) {
  const [x, y] = CHEMIN_DE_LA_BILLE[k];
  const deja = CHEMIN_DE_LA_BILLE.slice(0, k + 1).map(([a, b], i) => `${i ? "L" : "M"}${a} ${b}`).join("");
  return `<path class="d" d="M20 50H300"/>
      ${k ? `<path class="t t-bleu" d="${deja}"/>` : ""}
      <rect class="rouge" x="204" y="124" width="36" height="18" rx="3"/>
      <circle class="gris" cx="${x}" cy="${y}" r="8"/>
      <text class="petit" x="222" y="158" text-anchor="middle">l'aimant</text>
      <text class="petit doux" x="40" y="30" text-anchor="middle">bille d'acier</text>`;
}
const LE_SAUT = `<path class="t" d="M40 150H280"/>
      <ellipse class="gris" cx="160" cy="150" rx="18" ry="3"/>
      <circle class="c" cx="160" cy="34" r="10"/>
      <path class="t" d="M160 44V80M160 54L144 42M160 54L176 42M160 80L150 102M160 80L170 102"/>
      <path class="t t-rouge epais" d="M196 50V104M188 94l8 10 8-10"/>
      <text class="petit rouge" x="208" y="74">la Terre,</text>
      <text class="petit rouge" x="208" y="90">à distance</text>
      <text class="petit doux" x="160" y="138" text-anchor="middle">plus rien ne te touche</text>`;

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

  // -------------------------------------------------------------------------------------
  pousser3: {
    accroche: [
      "Tu emportes sur la Lune un sac de 1 kg de farine, une balance à plateaux et une balance à ressort. Le sac contient toujours autant de farine qu'au départ.",
      "Sur la Lune, tout semble plus léger : les astronautes y bondissent. Pourtant, un des deux appareils affiche la même chose qu'à la maison.",
      "Lequel dit encore 1 kg, et pourquoi ?",
    ],
    figure: balances({}, "Sur la Terre, deux balances côte à côte. À plateaux : le sac de farine d'un côté, une masse marquée 1 kg de l'autre, à l'égalité. À ressort : le sac pend au ressort bien étiré, 9,8 N."),
    pari: {
      reponses: [
        { id: "a", texte: "La balance à plateaux" },
        { id: "b", texte: "La balance à ressort" },
        { id: "c", texte: "Aucune : sur la Lune, tout est plus léger" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les plateaux comparent le sac à une masse marquée : la Lune tire moins fort, mais des deux côtés à la fois. Le ressort, lui, mesure la force qui tire le sac vers le bas, et elle a changé.",
        b: "C'est l'inverse. Le ressort s'étire selon la force qui tire le sac vers le bas, et la Lune tire six fois moins fort que la Terre : il s'étire à peine. Les plateaux, eux, comparent deux objets que la Lune tire de la même façon.",
        c: "Tout pèse moins sur la Lune, c'est vrai. Mais la balance à plateaux ne pèse pas : elle compare. La Lune tire moins fort sur le sac, et tout autant moins fort sur la masse marquée d'en face. L'égalité tient.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la balance à plateaux",
        figure: balances({ lieu: "Lune", seule: "plateaux" }, "Sur la Lune, la balance à plateaux : le sac de farine d'un côté, la masse marquée 1 kg de l'autre. Les plateaux sont toujours à la même hauteur."),
        texte: "La balance à plateaux compare le sac à une masse marquée de 1 kg. Sur la Lune, la pesanteur tire moins fort, mais elle tire moins fort des deux côtés : les plateaux restent à l'égalité. Elle dit 1 kg ici comme là-haut. Elle mesure la masse, la quantité de matière du sac.",
      },
      {
        bouton: "Regarder la balance à ressort",
        figure: balances({ lieu: "Lune", seule: "ressort" }, "Sur la Lune, la balance à ressort : le sac pend au ressort, qui s'étire à peine. L'aiguille marque 1,6 N au lieu de 9,8 N."),
        texte: "Le ressort s'étire selon la force qui tire le sac vers le bas : son poids. Sur Terre, 1 kg pèse 9,8 N, le ressort s'étire bien. Sur la Lune, il pèse 1,6 N, six fois moins : le ressort s'étire à peine. Le sac n'a pas maigri. C'est la Lune qui l'attire moins fort que la Terre.",
      },
      {
        bouton: "Lancer le sac ici et là-haut",
        figure: patinoire({
          palet: null,
          corps: [
            { id: "terre", forme: "boite", x: 70, y: 70, largeur: 36, hauteur: 30, masse: 1, classe: "jaune", nom: "sur la Terre" },
            { id: "lune", forme: "boite", x: 70, y: 160, largeur: 36, hauteur: 30, masse: 1, classe: "jaune", nom: "sur la Lune" },
          ],
          poussees: [{ corps: "terre", dx: 3, dy: 0, nom: "3 N" }, { corps: "lune", dx: 3, dy: 0, nom: "3 N" }],
          alt: "Une patinoire simulée, vue de dessus. Deux sacs de farine identiques, l'un marqué sur la Terre, l'autre sur la Lune, chacun avec une flèche de poussée de 3 N vers la droite.",
        }),
        texte: "L'atelier simule une patinoire sur la Terre et une sur la Lune. Appuie sur « Pousser » : la même poussée sur le même sac, et les deux partent à la même vitesse. Pour lancer un sac de côté, la pesanteur ne compte pas, seule la masse compte. Elle est la même partout.",
      },
    ],
    aRefaire: "Dans un ascenseur, monte sur un pèse-personne. Au démarrage vers le haut, l'aiguille grimpe quelques instants ; au freinage, elle redescend. Ta masse n'a pas changé d'un gramme : c'est la force sous tes pieds qui change.",
    defis: [
      {
        type: "nombre",
        consigne: "Un astronaute a une masse de 60 kg. Sur la Lune, un kilogramme pèse 1,6 N. Quel est son poids là-haut, en newtons ?",
        attendu: 96,
        unite: "N",
        reussi: "Oui : 60 × 1,6 = 96 N. Sur Terre, le même astronaute pèse 60 × 9,8 = 588 N, six fois plus. Sa masse, elle, reste de 60 kg partout.",
        rate: "Le poids, c'est la masse multipliée par ce que pèse un kilogramme à cet endroit : 60 × 1,6.",
        indices: {
          "60": "60, c'est sa masse, en kilogrammes. Son poids est une force : multiplie par 1,6 N pour chaque kilogramme.",
          "588": "C'est son poids sur Terre, avec 9,8 N par kilogramme. Sur la Lune, un kilogramme ne pèse que 1,6 N.",
          "37.5": "Tu as divisé. Le poids, c'est la masse multipliée par ce que pèse un kilogramme.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche ce qui change quand on emporte un objet de la Terre à la Lune.",
        elements: [
          { id: "a", texte: "Sa masse" },
          { id: "b", texte: "Son poids" },
          { id: "c", texte: "Ce qu'affiche une balance à ressort" },
          { id: "d", texte: "Ce qu'affiche une balance à plateaux" },
        ],
        bonnes: ["b", "c"],
        reussi: "Oui. Le poids change, et le ressort qui le mesure avec lui. La masse ne change pas, et les plateaux, qui comparent deux masses, affichent la même chose.",
        rate: "Demande-toi, pour chaque ligne : est-ce une quantité de matière, ou une force qui tire vers le bas ?",
      },
      {
        type: "choix",
        consigne: "Le piège. Dans la Station spatiale, les astronautes flottent, et un sac de 10 kg flotte avec eux. Que dire de sa masse ?",
        reponses: [
          { id: "a", texte: "Elle est nulle : il flotte" },
          { id: "b", texte: "Toujours 10 kg : il est aussi dur à lancer qu'ici" },
          { id: "c", texte: "Plus petite qu'ici, mais pas nulle" },
        ],
        bonne: "b",
        relectures: {
          a: "Il flotte parce qu'il tombe en même temps que la station, pas parce qu'il n'a plus de matière. Pousse-le : il résiste autant qu'ici. Sa masse est toujours de 10 kg.",
          b: "Oui. La masse ne dépend pas de l'endroit : 10 kg de matière, aussi durs à mettre en mouvement là-haut qu'ici. Un astronaute qui lance ce sac trop fort part en arrière.",
          c: "La masse ne diminue pas avec l'altitude : ce qui change là-haut, c'est ce que l'on ressent de son poids, pas sa quantité de matière. Elle vaut toujours 10 kg.",
        },
      },
    ],
    mots: [
      { mot: "La masse", texte: "La quantité de matière, en kilogrammes. Elle ne change pas d'un lieu à l'autre : c'est elle qui rend un objet dur à mettre en mouvement." },
      { mot: "Le poids", texte: "La force avec laquelle une planète attire une masse, en newtons. Poids = masse × g : 60 kg pèsent 588 N sur Terre, 96 N sur la Lune." },
      { mot: "g, la pesanteur", texte: "Ce que pèse un kilogramme à cet endroit : 9,8 N sur Terre, 1,6 N sur la Lune. Goku, dans Dragon Ball, s'entraîne sous cent fois g : même masse, poids d'un camion." },
    ],
  },

  // -------------------------------------------------------------------------------------
  pousser5: {
    accroche: [
      "Debout sur ton skate, face à un mur, tu pousses le mur de toutes tes forces.",
      "Le mur ne bouge pas d'un millimètre. Et pourtant, c'est toi qui pars en arrière. Essaie sur la glace : le bouton « Pousser », c'est ta poussée sur le mur.",
      "Qui t'a poussé, au juste ?",
    ],
    figure: patinoire({
      palet: null,
      corps: [patineur("toi", 216, "toi"), MUR],
      poussees: [{ corps: "toi", dx: 4, dy: 0, nom: "toi sur le mur" }],
      alt: "La patinoire. Un patineur, toi, est tout près d'un mur gris à droite. Une flèche bleue part de lui vers le mur : ta poussée sur le mur.",
    }),
    pari: {
      reponses: [
        { id: "a", texte: "Personne : tu as rebondi, comme une balle" },
        { id: "b", texte: "Le mur : il t'a poussé aussi fort que tu l'as poussé" },
        { id: "c", texte: "Tes bras, en se dépliant" },
      ],
      bonne: "b",
      relectures: {
        a: "Une balle ne rebondit pas toute seule non plus : c'est le mur qui la renvoie. Quand tu pousses le mur, le mur te pousse en retour, exactement aussi fort, en sens inverse.",
        b: "Gagné. Tu pousses le mur, le mur te pousse : deux forces, de même grandeur, en sens opposés. Le mur, fixé au sol, ne bouge pas ; toi, sur tes roulettes, tu pars.",
        c: "Tes bras se déplient parce que quelque chose les repousse. Si tu poussais dans le vide, ils se déplieraient sans te faire reculer. C'est le mur qui te pousse, aussi fort que tu le pousses.",
      },
    },
    gestes: [
      {
        bouton: "Compter les forces",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Un patineur sur sa planche, face à un mur. Une flèche bleue va de ses mains vers le mur : toi sur le mur. Une flèche rouge de même longueur part du mur vers lui : le mur sur toi.",
          svg: `<line class="t epais" x1="16" y1="130" x2="246" y2="130"/>
            <rect class="gris" x="246" y="20" width="40" height="110"/>
            <line class="t epais" x1="110" y1="118" x2="190" y2="118"/>
            <circle class="e" cx="124" cy="124" r="6"/><circle class="e" cx="176" cy="124" r="6"/>
            <circle class="p" cx="152" cy="46" r="13"/>
            <path class="p" d="M138 64h28v50h-28z"/>
            <line class="t epais" x1="166" y1="76" x2="246" y2="70"/>
            <path class="t t-bleu epais" d="M190 40H232M224 32l8 8-8 8"/>
            <text class="gras bleu" x="212" y="28" text-anchor="middle">toi sur le mur</text>
            <path class="t t-rouge epais" d="M130 100H88M96 92l-8 8 8 8"/>
            <text class="gras rouge" x="88" y="84" text-anchor="middle">le mur sur toi</text>`,
        },
        texte: "Quand tu pousses le mur, le mur te pousse en retour, exactement aussi fort, en sens inverse. Deux forces, toujours par deux : l'une sur le mur, l'autre sur toi. Le mur est fixé au sol, il ne bouge pas. Toi, sur tes roulettes, rien ne te retient : tu pars en arrière.",
      },
      {
        bouton: "Pousser Nour au lieu du mur",
        figure: patinoire({
          palet: null,
          corps: [patineur("toi", 130, "toi"), patineur("nour", 190, "Nour", 1, "rouge")],
          poussees: [{ corps: "nour", dx: 3, dy: 0, nom: "toi sur Nour" }, { corps: "toi", dx: -3, dy: 0, nom: "Nour sur toi" }],
          trace: true,
          alt: "La patinoire. Deux patineurs face à face, toi et Nour. Une flèche part de Nour vers la droite, toi sur Nour, et une flèche de même longueur part de toi vers la gauche, Nour sur toi.",
        }),
        texte: "Sur la glace, pousse Nour : vous partez tous les deux, elle vers l'est, toi vers l'ouest, à la même vitesse. Tu n'as rien fait pour partir en arrière : c'est la force de Nour sur toi, égale à la tienne sur elle, qui t'a lancé. Les forces vont par deux, et chacune agit sur un corps différent.",
      },
      {
        bouton: "Pousser un adulte",
        figure: patinoire({
          palet: null,
          corps: [patineur("toi", 130, "toi"), patineur("adulte", 200, "un adulte", 3, "rouge")],
          poussees: [{ corps: "adulte", dx: 3, dy: 0, nom: "toi sur lui" }, { corps: "toi", dx: -3, dy: 0, nom: "lui sur toi" }],
          trace: true,
          alt: "La patinoire. Toi, petit disque, face à un adulte, grand disque. Deux flèches de même longueur, en sens opposés, l'une sur chacun.",
        }),
        texte: "La même paire de forces, mais l'adulte a trois fois ta masse : il part trois fois moins vite que toi. La force est la même des deux côtés ; ce que chacun en fait dépend de sa masse. Une fusée monte ainsi : elle pousse ses gaz vers le bas, et les gaz la poussent vers le haut.",
      },
    ],
    aRefaire: "Assieds-toi sur une chaise à roulettes, les pieds levés, et pousse un mur avec les mains : tu recules. Puis, face à quelqu'un sur une autre chaise, poussez-vous : qui recule le plus vite ? Comparez vos masses.",
    defis: [
      {
        type: "atelier",
        consigne: "Tu es sur la glace, immobile, dos à la cible, face au mur. Pousse le mur pour aller dans la cible : le bouton « Pousser » est ta poussée sur le mur. Le mur fera le reste.",
        figure: patinoire({
          palet: null,
          corps: [patineur("toi", 216, "toi"), MUR],
          cibles: [{ id: "but", x: 60, y: 110, r: 32, classe: "jaune", nom: "la cible" }],
          poussees: [{ corps: "toi", dx: 4, dy: 0, nom: "toi sur le mur" }],
          trace: true,
          objectif: { corps: "toi", cible: "but", mode: "passer" },
          alt: "La patinoire. Toi, près du mur gris à droite, une flèche de poussée vers le mur. La cible jaune est tout à gauche, derrière toi.",
        }),
        reussi: "Oui. Tu as poussé le mur vers l'est ; le mur t'a poussé vers l'ouest, aussi fort. C'est sa force sur toi qui t'a envoyé dans la cible.",
        rate: "Appuie sur « Pousser » : ta force va vers le mur. Le mur te rend la pareille, en sens inverse, et te renvoie vers la cible.",
      },
      {
        type: "choix",
        consigne: "Une fusée décolle. Qu'est-ce qui la pousse vers le haut ?",
        reponses: [
          { id: "a", texte: "L'air, sur lequel ses gaz s'appuient" },
          { id: "b", texte: "Ses gaz : elle les pousse vers le bas, ils la poussent vers le haut" },
          { id: "c", texte: "Le sol, qui la repousse" },
        ],
        bonne: "b",
        relectures: {
          a: "Dans le vide de l'espace, il n'y a pas d'air, et les fusées y avancent très bien. Les gaz ne s'appuient sur rien : la fusée les pousse vers le bas, et ils la poussent vers le haut.",
          b: "Oui. La fusée pousse ses gaz vers le bas, de toutes ses forces ; les gaz la poussent vers le haut, aussi fort. Deux forces : l'une sur les gaz, l'autre sur la fusée.",
          c: "Le sol pousse la fusée seulement tant qu'elle est posée dessus. Une fois en l'air, elle accélère encore : quelque chose d'autre la pousse, et ce sont ses propres gaz.",
        },
      },
      {
        type: "nombre",
        consigne: "Le piège. Un cheval tire une charrette avec une force de 500 N. Avec quelle force, en newtons, la charrette tire-t-elle le cheval en retour ?",
        attendu: 500,
        unite: "N",
        reussi: "Oui, 500 N, exactement autant. Et pourtant l'attelage avance : la charrette tire le cheval en arrière, mais le sol pousse ses sabots en avant, plus fort que 500 N.",
        rate: "Les forces vont par deux, toujours égales et opposées. Ce que le cheval fait à la charrette, la charrette le fait au cheval.",
        indices: {
          "0": "La charrette ne tire pas « rien ». Les forces vont toujours par deux : si le cheval tire la charrette, la charrette tire le cheval.",
          "250": "Pas la moitié : les deux forces d'une paire sont toujours égales.",
          "1000": "Pas le double : la force de la charrette sur le cheval est égale à celle du cheval sur la charrette.",
        },
      },
    ],
    mots: [
      { mot: "Action et réaction", texte: "Quand un corps pousse sur un autre, l'autre le pousse autant, en sens inverse. Les forces vont toujours par deux : c'est la troisième loi de Newton." },
      { mot: "Deux corps, deux forces", texte: "Les deux forces d'une paire ne s'annulent pas : l'une agit sur le mur, l'autre sur toi. Le mur, fixé au sol, n'en fait rien ; toi, sur tes roulettes, tu recules." },
      { mot: "La fusée", texte: "Elle pousse ses gaz vers le bas, les gaz la poussent vers le haut. Wall-E traverse le vide avec un extincteur : il pousse la mousse d'un côté, la mousse le pousse de l'autre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  pousser6: {
    accroche: [
      "Le même palet, le même lancer. Sur la glace, il file loin ; sur le parquet, moins loin ; sur la moquette, il s'arrête presque tout de suite.",
      "Personne ne le retient, pourtant. Lance-le toi-même, et change le sol entre deux lancers.",
      "Qu'est-ce qui l'arrête, et dans quel sens cela agit-il ?",
    ],
    figure: patinoire({ palet: { x: 60, y: 110 }, reglable: true, trace: true, alt: "Une piste vue de dessus, avec un palet à gauche et trois boutons pour choisir le sol : glace, parquet, moquette. Le palet laisse une trace de points quand il glisse." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le palet s'use et perd son élan" },
        { id: "b", texte: "Le sol le freine : une force contre son mouvement" },
        { id: "c", texte: "Son poids le tire vers l'arrière" },
      ],
      bonne: "b",
      relectures: {
        a: "Un élan ne s'use pas tout seul : il faut une force pour le prendre au palet. Cette force vient du sol, qui s'accroche au palet et le retient, toujours contre son mouvement.",
        b: "Gagné. Le sol exerce sur le palet une force dirigée contre son mouvement : le frottement. Plus le sol est rugueux, plus elle est grande, plus le palet s'arrête vite.",
        c: "Le poids tire vers le bas, pas vers l'arrière : il ne peut ni freiner ni pousser un palet qui glisse à plat. Ce qui freine, c'est le sol, qui s'accroche au palet.",
      },
    },
    gestes: [
      {
        bouton: "Dessiner la force qui freine",
        figure: {
          type: "dessin",
          vue: [320, 130],
          alt: "Un palet glisse vers la droite sur un sol rugueux. Une flèche bleue au-dessus montre son mouvement. Sous le palet, une flèche rouge pointe vers la gauche : le frottement.",
          svg: `<path class="t epais" d="M16 96l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5"/>
            <rect class="p" x="120" y="66" width="64" height="24" rx="7"/>
            <path class="t t-bleu epais" d="M194 56H262M252 48l10 8-10 8"/>
            <text class="gras bleu" x="228" y="40" text-anchor="middle">son mouvement</text>
            <path class="t t-rouge epais" d="M118 108H60M70 100l-10 8 10 8"/>
            <text class="gras rouge" x="90" y="128" text-anchor="middle">le frottement</text>`,
        },
        texte: "Dès que le palet glisse, le sol et lui s'accrochent par mille petites aspérités. Cela fait une force sur le palet, dirigée contre son mouvement : le frottement. Plus le sol est rugueux, plus elle est grande, plus le palet s'arrête vite. Sur la glace, elle est minuscule.",
      },
      {
        bouton: "Comparer les trois sols",
        figure: patinoire({ palet: { x: 60, y: 110 }, reglable: true, trace: true, alt: "La même piste, avec les trois sols au choix. La trace de points du palet se resserre là où il ralentit." }),
        texte: "Lance le palet avec le même geste sur la glace, puis sur le parquet, puis sur la moquette, et compare les traces : les points se resserrent quand il ralentit. Un même lancer, trois longueurs de glissade. Le palet n'a rien perdu de lui-même : c'est le sol qui lui a pris son élan.",
      },
      {
        bouton: "Marcher sans frottement",
        figure: {
          type: "dessin",
          vue: [320, 130],
          alt: "Un pied posé sur le sol. Une flèche rouge sous le pied pointe vers l'arrière : le pied pousse le sol. Une flèche bleue sur le pied pointe vers l'avant : le sol pousse le pied.",
          svg: `<line class="t epais" x1="16" y1="100" x2="304" y2="100"/>
            <path class="p" d="M120 100V60q0-10 10-10h20q10 0 10 10v18l34 10v12z"/>
            <path class="t t-rouge epais" d="M150 118H92M102 110l-10 8 10 8"/>
            <text class="gras rouge" x="232" y="124" text-anchor="middle">le pied pousse le sol</text>
            <path class="t t-bleu epais" d="M200 70H258M248 62l10 8-10 8"/>
            <text class="gras bleu" x="222" y="52" text-anchor="middle">le sol pousse le pied</text>`,
        },
        texte: "Sans frottement, pas un pas : ton pied pousse le sol vers l'arrière, et c'est le frottement du sol qui te pousse vers l'avant. Sur la glace, le pied glisse, tu n'avances pas. Pas de frein, pas de nœud, pas de pneu qui tienne non plus. Ennemi du palet, ami de la marche.",
      },
    ],
    aRefaire: "Pousse un gros livre à plat sur la table, d'une pichenette : il s'arrête vite. Pose-le sur trois crayons ronds et recommence : il va bien plus loin. Les roulements à billes d'un vélo font la même chose, en petit.",
    defis: [
      {
        type: "atelier",
        consigne: "Arrête le palet dans la cible : il faut qu'il y reste. Choisis le sol qui convient, puis lance-le. Sur la glace, il traversera sans s'arrêter.",
        figure: patinoire({
          palet: { x: 50, y: 110 },
          cibles: [{ id: "but", x: 240, y: 110, r: 34, classe: "jaune", nom: "la cible" }],
          reglable: true,
          trace: true,
          objectif: { corps: "palet", cible: "but", mode: "arreter" },
          alt: "La piste avec le palet à gauche, la cible jaune à droite, et les trois sols au choix.",
        }),
        reussi: "Oui. Il faut du frottement pour arrêter un palet : tu as choisi un sol qui freine, et dosé ton lancer. Sans frottement, rien ne s'arrête jamais.",
        rate: "Sur la glace, presque rien ne freine : le palet traverse la cible et rebondit. Choisis le parquet ou la moquette, puis lance-le doucement.",
      },
      {
        type: "cocher",
        consigne: "Coche les cas où l'on veut PLUS de frottement.",
        elements: [
          { id: "a", texte: "Les pneus d'un vélo sur la route mouillée" },
          { id: "b", texte: "La chaîne du vélo" },
          { id: "c", texte: "Les semelles de chaussures de randonnée" },
          { id: "d", texte: "Les patins d'un patineur" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Les pneus et les semelles doivent accrocher, sinon on glisse. La chaîne et les patins doivent glisser, sinon on peine.",
        rate: "Pour chaque cas, demande-toi : veut-on que ça accroche, ou que ça glisse ?",
      },
      {
        type: "nombre",
        consigne: "Le piège. Un palet glisse sur la glace à vitesse constante, tiré par une ficelle avec une force de 2 N. Quelle est la force de frottement, en newtons ?",
        attendu: 2,
        unite: "N",
        reussi: "Oui, 2 N. Vitesse constante, c'est l'équilibre : la ficelle tire 2 N vers l'avant, le frottement retient 2 N vers l'arrière, la somme est nulle. Le palet garde sa vitesse.",
        rate: "Le palet ne ralentit ni n'accélère : les forces sur lui s'annulent. La ficelle tire d'un côté ; qu'est-ce qui tire de l'autre, et de combien ?",
        indices: {
          "0": "S'il n'y avait aucun frottement, la ficelle ferait accélérer le palet. Il garde la même vitesse : une force le retient autant que la ficelle le tire.",
          "4": "Le frottement ne tire pas deux fois plus fort, sinon le palet ralentirait. Vitesse constante : les deux forces sont égales.",
          "1": "Pas la moitié : la somme des deux forces doit être nulle pour que la vitesse ne change pas.",
        },
      },
    ],
    mots: [
      { mot: "Le frottement", texte: "Une force qui s'oppose au glissement entre deux surfaces. Elle agit sur le palet contre son mouvement : plus le sol est rugueux, plus elle est grande." },
      { mot: "Ennemi et ami", texte: "Il freine le palet et use les semelles, mais sans lui rien ne tient : ni la marche, ni les freins, ni un nœud, ni un pneu dans un virage." },
      { mot: "Le régler", texte: "On le réduit avec de l'huile, des roulements, un coussin d'air ; on l'augmente avec du caoutchouc, du sable, des semelles crantées." },
    ],
  },

  // -------------------------------------------------------------------------------------
  pousser8: {
    accroche: [
      "Un seau trop lourd pour toi. Avec une corde et une poulie accrochée au seau, tu le soulèves en tirant deux fois moins fort.",
      "Un cadeau, sans rien payer en échange ? Tire la main vers le bas, du doigt, et regarde le compteur.",
      "Pour monter le seau d'un mètre, combien de corde dois-tu tirer ?",
    ],
    figure: poulies({ mobile: true, alt: "Un seau pendu à une corde. La corde part du plafond, passe sous une poulie accrochée au seau, remonte sur une poulie fixée au plafond, et redescend jusqu'à une main rouge qu'on tire vers le bas." }),
    pari: {
      reponses: [
        { id: "a", texte: "1 m : la poulie ne change rien à la corde" },
        { id: "b", texte: "2 m : deux fois plus de corde" },
        { id: "c", texte: "50 cm : la poulie raccourcit tout" },
      ],
      bonne: "b",
      relectures: {
        a: "Regarde le compteur : quand la main a tiré 1 m de corde, le seau n'est monté que de 50 cm. Deux brins de corde portent le seau, il faut les raccourcir tous les deux. Pour 1 m de montée : 2 m de corde.",
        b: "Gagné. Deux brins de corde portent le seau : tu tires deux fois moins fort, mais tu tires deux fois plus de corde. La poulie n'offre rien, elle échange.",
        c: "C'est l'inverse : moins de force, c'est plus de corde, pas moins. Le compteur le dit : pour monter le seau de 1 m, la main tire 2 m.",
      },
    },
    gestes: [
      {
        bouton: "Une seule poulie, fixe",
        figure: poulies({ mobile: false, alt: "Le seau pendu à une corde qui monte tout droit, passe sur la poulie fixée au plafond, et redescend jusqu'à la main." }),
        texte: "Tire la main vers le bas : le seau monte d'autant. Lis le compteur : 1 m de corde tirée, 1 m de montée. La poulie fixe ne change que le sens : tu tires vers le bas, le seau monte. La force à fournir, c'est tout le poids du seau.",
      },
      {
        bouton: "Ajouter une poulie mobile",
        figure: poulies({ mobile: true, alt: "Le seau avec sa poulie mobile. La corde part du plafond, passe sous la poulie du seau, remonte sur la poulie fixe, et redescend jusqu'à la main." }),
        texte: "La corde est accrochée au plafond, passe sous la poulie du seau, puis sur la poulie fixe, jusqu'à ta main. Deux brins portent le seau : chacun en tient la moitié, tu tires deux fois moins fort. Mais regarde le compteur : 2 m de corde pour 1 m de montée.",
      },
      {
        bouton: "Faire les comptes",
        figure: {
          type: "dessin",
          vue: [320, 130],
          alt: "Deux lignes de calcul. À la main : 100 N sur 1 m, soit 100 J. Avec la poulie mobile : 50 N sur 2 m, soit 100 J. Le même résultat des deux côtés.",
          svg: `<text class="gras" x="16" y="34">à la main</text>
            <text x="150" y="34">100 N × 1 m = 100 J</text>
            <text class="gras" x="16" y="78">avec la poulie mobile</text>
            <text x="150" y="104">50 N × 2 m = 100 J</text>
            <line class="t t-accent epais" x1="150" y1="44" x2="300" y2="44"/>
            <line class="t t-accent epais" x1="150" y1="114" x2="300" y2="114"/>`,
        },
        texte: "Un seau de 10 kg pèse 98 N, disons 100 N. À la main : 100 N sur 1 m. Avec la poulie mobile : 50 N sur 2 m. Multiplie la force par la distance : 100 dans les deux cas. C'est le travail, en joules. La machine échange de la force contre de la distance, et ne donne rien gratuitement.",
      },
    ],
    aRefaire: "Prends une corde, deux mousquetons ou deux poulies de bricolage, et un sac de courses rempli. Soulève-le à la main, puis par les poulies : moitié moins dur. Mesure alors la corde tirée : deux fois plus longue.",
    defis: [
      {
        type: "atelier",
        consigne: "Monte le seau de 1 m, jusqu'à la cible, avec la poulie mobile. Puis lis sur le compteur la corde que tu as tirée.",
        figure: poulies({
          mobile: true,
          cibles: [{ id: "haut", x: 110, y: 136, r: 16, classe: "jaune" }],
          objectif: { corps: "seau", cible: "haut", mode: "passer" },
          alt: "Le seau avec sa poulie mobile, et une cible jaune marquée 1 m, un mètre au-dessus de lui.",
        }),
        reussi: "Oui : le seau est monté de 1 m, et tu as tiré 2 m de corde. Moitié moins de force, deux fois plus de chemin : force × distance ne change pas.",
        rate: "Tire la main vers le bas, lentement, jusqu'à ce que le seau atteigne la cible. Le compteur dit combien de corde tu as tirée.",
      },
      {
        type: "nombre",
        consigne: "Avec une poulie mobile, tu tires avec 40 N au lieu de 80 N. Pour monter la charge de 3 m, quelle longueur de corde tires-tu, en mètres ?",
        attendu: 6,
        unite: "m",
        reussi: "Oui, 6 m. 40 N × 6 m = 240 J, autant que 80 N × 3 m. Le travail est le même : la machine a seulement changé la façon de le payer.",
        rate: "La force est divisée par deux ; la corde tirée est multipliée par deux. 3 m de montée, donc combien de corde ?",
        indices: {
          "3": "3 m, c'est la montée de la charge. La poulie mobile divise la force par deux et double la corde à tirer.",
          "1.5": "Tu as divisé. Moins de force, c'est plus de corde, pas moins.",
          "12": "Deux fois plus, pas quatre : la force est divisée par deux, la corde est multipliée par deux.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une publicité vante un palan « qui soulève 200 kg avec la force d'un enfant, sans effort ». Qu'en penses-tu ?",
        reponses: [
          { id: "a", texte: "Possible, mais l'enfant tirera énormément de corde" },
          { id: "b", texte: "Impossible : aucune machine ne réduit la force" },
          { id: "c", texte: "Possible, et sans rien tirer de plus : c'est le progrès" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Un palan peut diviser la force par dix, ou plus. Mais pour monter la charge de 1 m, l'enfant tirera 10 m de corde, ou plus. Le travail, force × distance, est le même : sans effort, non ; avec patience, oui.",
          b: "Si, une machine peut réduire la force : c'est à cela que servent le levier, la poulie, le palan. Ce qu'elle ne peut pas réduire, c'est le travail : elle fait payer en distance ce qu'elle épargne en force.",
          c: "Aucune machine ne donne de travail gratuitement. Si la force est divisée par dix, la corde à tirer est multipliée par dix. La publicité oublie de le dire.",
        },
      },
    ],
    mots: [
      { mot: "Le travail", texte: "Force × distance, en joules. 1 J, c'est 1 N sur 1 m : soulever une pomme d'un mètre." },
      { mot: "La poulie mobile", texte: "Deux brins portent la charge : la force est divisée par deux, la corde tirée est doublée. La poulie fixe, elle, ne change que le sens de la force." },
      { mot: "Rien n'est gratuit", texte: "Aucune machine ne donne de travail : elle échange de la force contre de la distance. Le levier de « Soulever le monde » fait pareil." },
    ],
  },

  // -------------------------------------------------------------------------------------
  pousser10: {
    accroche: [
      "Pose une balle de tennis sur un ballon de basket, et lâche les deux ensemble, de la hauteur de ta taille.",
      "Au rebond, la petite balle s'envole bien plus haut que l'endroit d'où tu l'as lâchée. Le ballon, lui, ne remonte presque plus.",
      "Qui lui a donné cet élan en plus ?",
    ],
    figure: patinoire({
      palet: null,
      corps: [
        { id: "ballon", forme: "disque", x: 90, y: 110, r: 28, masse: 4, classe: "rouge", nom: "le ballon" },
        { id: "balle", forme: "disque", x: 230, y: 110, r: 11, masse: 1, classe: "jaune", nom: "la balle" },
      ],
      alt: "La patinoire. Un gros ballon rouge à gauche, une petite balle jaune à droite. On peut les lancer l'un sur l'autre du doigt.",
    }),
    pari: {
      reponses: [
        { id: "a", texte: "Le sol, qui l'a renvoyée plus fort" },
        { id: "b", texte: "Le ballon, qui lui a passé son élan" },
        { id: "c", texte: "Personne : elle rebondit toujours plus haut" },
      ],
      bonne: "b",
      relectures: {
        a: "La balle n'a jamais touché le sol : elle est posée sur le ballon. C'est le ballon qui rebondit sur le sol, puis qui frappe la balle en remontant, et lui passe son élan.",
        b: "Gagné. Le ballon rebondit sur le sol et remonte ; il frappe la balle qui descend encore, et lui donne presque tout son élan. Lui ne remonte presque plus, elle s'envole.",
        c: "Lâche la balle seule : elle ne remonte jamais plus haut que son départ, elle remonte moins. L'élan en plus vient d'ailleurs : du ballon, qui en a perdu autant.",
      },
    },
    gestes: [
      {
        bouton: "Lancer le gros sur le petit",
        figure: patinoire({
          palet: null,
          corps: [
            { id: "ballon", forme: "disque", x: 70, y: 110, r: 28, masse: 4, classe: "rouge", nom: "le ballon" },
            { id: "balle", forme: "disque", x: 200, y: 110, r: 11, masse: 1, classe: "jaune", nom: "la balle" },
          ],
          poussees: [{ corps: "ballon", dx: 4, dy: 0, nom: "lancer" }],
          trace: true,
          alt: "La patinoire. Le gros ballon à gauche, avec une flèche de lancer vers la droite ; la petite balle immobile au milieu.",
        }),
        texte: "Appuie sur « Pousser » : le ballon fonce sur la balle immobile. Au choc, la balle part plus vite que le ballon n'allait, et le ballon continue, ralenti. Il lui a donné une partie de son élan. Quatre fois plus légère que lui, la balle en fait une vitesse plus grande que la sienne.",
      },
      {
        bouton: "Lancer le petit sur le gros",
        figure: patinoire({
          palet: null,
          corps: [
            { id: "balle", forme: "disque", x: 250, y: 110, r: 11, masse: 1, classe: "jaune", nom: "la balle" },
            { id: "ballon", forme: "disque", x: 100, y: 110, r: 28, masse: 4, classe: "rouge", nom: "le ballon" },
          ],
          poussees: [{ corps: "balle", dx: -4, dy: 0, nom: "lancer" }],
          trace: true,
          alt: "La patinoire. La petite balle à droite, avec une flèche de lancer vers la gauche ; le gros ballon immobile à gauche.",
        }),
        texte: "Cette fois, la balle fonce sur le ballon : elle rebondit et repart en arrière, le ballon avance à peine. Dans un choc, la lourde garde son élan, la légère prend le sien. C'est ce qui se passe au rebond : le ballon, lourd, repart vers le haut et frappe la balle qui descend encore.",
      },
      {
        bouton: "Suivre l'énergie",
        figure: {
          type: "dessin",
          vue: [320, 170],
          alt: "À gauche, avant : le ballon et la balle lâchés ensemble d'une hauteur de 1 m. À droite, après le rebond : la balle monte à 3 m, le ballon reste presque au sol.",
          svg: `<line class="t epais" x1="16" y1="150" x2="304" y2="150"/>
            <line class="d" x1="16" y1="100" x2="304" y2="100"/><text class="petit doux" x="20" y="96">1 m</text>
            <line class="d" x1="160" y1="20" x2="304" y2="20"/><text class="petit doux" x="164" y="16">3 m</text>
            <circle class="rouge" cx="80" cy="118" r="18"/>
            <circle class="jaune" cx="80" cy="92" r="8"/>
            <text class="petit" x="80" y="166" text-anchor="middle">avant</text>
            <circle class="rouge" cx="240" cy="132" r="18"/>
            <circle class="jaune" cx="240" cy="28" r="8"/>
            <path class="t t-bleu epais" d="M272 120V44M264 54l8-10 8 10"/>
            <text class="petit" x="240" y="166" text-anchor="middle">après le rebond</text>`,
        },
        texte: "L'énergie de mouvement vaut ½ × masse × vitesse². Au rebond, le ballon la passe presque toute à la balle. Même énergie, masse dix fois plus petite : la vitesse est bien plus grande, et la balle monte plusieurs fois plus haut que son départ. Rien n'est créé : l'élan a changé de corps.",
      },
    ],
    aRefaire: "Dehors, pose une balle de tennis sur un ballon de basket, lâche-les ensemble d'un mètre de haut, et regarde où monte la balle. Puis échange : le ballon sur la balle. Attention à la tête : la balle part vite.",
    defis: [
      {
        type: "atelier",
        consigne: "Avec le ballon, envoie la balle dans la cible. Tu ne peux lancer que le ballon : la balle attend au milieu.",
        figure: patinoire({
          palet: null,
          corps: [
            { id: "ballon", forme: "disque", x: 60, y: 110, r: 28, masse: 4, classe: "rouge", nom: "le ballon" },
            { id: "balle", forme: "disque", x: 170, y: 110, r: 11, masse: 1, classe: "jaune", nom: "la balle", attrapable: false },
          ],
          cibles: [{ id: "but", x: 280, y: 110, r: 30, classe: "jaune", nom: "la cible" }],
          objectif: { corps: "balle", cible: "but", mode: "passer" },
          alt: "La patinoire. Le ballon à gauche, la balle au milieu, la cible jaune à droite.",
        }),
        reussi: "Oui. Le ballon a donné son élan à la balle, qui est partie plus vite que lui. Dans un choc, c'est la légère qui repart le plus vite.",
        rate: "Lance le ballon droit sur la balle, pas trop fort : au choc, elle filera vers la cible plus vite que lui.",
      },
      {
        type: "nombre",
        consigne: "Une balle de 0,1 kg va à 10 m/s. Quelle est son énergie de mouvement, en joules ? Elle vaut ½ × masse × vitesse².",
        attendu: 5,
        unite: "J",
        reussi: "Oui : ½ × 0,1 × 10² = ½ × 0,1 × 100 = 5 J. Double la vitesse, et l'énergie est multipliée par quatre.",
        rate: "Calcule d'abord le carré de la vitesse, 10 × 10. Multiplie par la masse, puis prends la moitié.",
        indices: {
          "1": "Tu as oublié le carré : la vitesse se multiplie par elle-même, 10 × 10 = 100.",
          "10": "Tu as oublié la moitié : c'est ½ × 0,1 × 100.",
          "0.5": "Tu as pris 10 au lieu de 10² = 100.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Au rebond, la balle de tennis monte à trois fois sa hauteur de départ. D'où vient l'énergie en plus ?",
        reponses: [
          { id: "a", texte: "De nulle part : le rebond crée de l'énergie" },
          { id: "b", texte: "Du ballon, qui a perdu presque toute la sienne" },
          { id: "c", texte: "Du sol, qui a poussé la balle" },
        ],
        bonne: "b",
        relectures: {
          a: "L'énergie ne se crée pas. Regarde le ballon : il ne remonte presque plus. Ce qu'il a perdu, la balle l'a gagné.",
          b: "Oui. Lâchés ensemble, les deux ont de l'énergie. Au choc, le ballon passe presque toute la sienne à la balle, qui monte d'autant plus haut qu'elle est légère.",
          c: "Le sol a renvoyé le ballon, pas la balle : elle ne l'a jamais touché. C'est le ballon qui l'a frappée en remontant.",
        },
      },
    ],
    mots: [
      { mot: "L'énergie de mouvement", texte: "½ × masse × vitesse², en joules. Elle passe d'un corps à l'autre dans un choc." },
      { mot: "La légère repart vite", texte: "À énergie égale, une masse plus petite va plus vite : la balle de tennis s'envole, le ballon s'arrête presque." },
      { mot: "Rien n'apparaît", texte: "L'énergie ne se crée pas au rebond : ce que la balle gagne, le ballon l'a perdu. Balle de tennis cherche ballon de basket pour voyage en hauteur. Le ballon ne se plaint pas." },
    ],
  },
  pousser12: {
    accroche: [
      "Un trombone est posé sur une table. Sous la table, tu fais glisser un aimant : le trombone le suit.",
      "Le bois les sépare : l'aimant ne touche pas le trombone.",
      "Comment peut-il agir sur lui ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Une table vue de côté. Dessus, un trombone ; dessous, contre le bois, un aimant rouge. L'aimant glisse vers la droite, et le trombone, au-dessus, glisse avec lui.",
      svg: LA_TABLE_ET_L_AIMANT,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Il agit à distance, à travers le bois" },
        { id: "b", texte: "Il fait vibrer le bois, qui pousse le trombone" },
        { id: "c", texte: "Il pousse l'air, qui pousse le trombone" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. L'aimant agit sur le trombone sans le toucher : une action à distance. Le bois ne l'arrête pas, une feuille ou ta main non plus. La Terre fait pareil avec une pomme qui tombe.",
        b: "Le bois ne bouge pas : pose ta main dessus, rien ne vibre. L'aimant agit sur le trombone sans le toucher, à travers le bois : une action à distance, comme la Terre sur une pomme qui tombe.",
        c: "Fais l'essai sans air, dans une boîte vidée : le trombone suivrait encore. L'aimant agit sur lui sans le toucher, à distance. L'air n'y est pour rien.",
      },
    },
    gestes: [
      {
        bouton: "Trier les actions",
        figure: {
          type: "tableau",
          entetes: ["ce qui se passe", "qui agit", "comment"],
          lignes: [["le ballon part", "le pied", "contact"], ["la voile se gonfle", "le vent", "contact"], ["la pomme tombe", "la Terre", "à distance"], ["le trombone suit", "l'aimant", "à distance"], ["les cheveux se lèvent", "le ballon frotté", "à distance"]],
          surligner: [[2, 2], [3, 2], [4, 2]],
          alt: "Un tableau de cinq actions. Le pied sur le ballon et le vent sur la voile : par contact. La Terre sur la pomme, l'aimant sur le trombone, le ballon frotté sur les cheveux : à distance.",
        },
        texte: "Pour chaque action, cherche qui agit, et s'il touche. Le pied touche le ballon, le vent touche la voile : ce sont des actions de contact. La Terre, l'aimant, le ballon frotté agissent sans toucher : des actions à distance.",
      },
      {
        bouton: "Faire passer la bille",
        figure: {
          type: "film",
          vue: [320, 170],
          duree: 5000,
          images: [0, 1, 2, 3].map(imageDeLaBille),
          legendes: ["La bille roule tout droit", "Elle passe près de l'aimant", "Sa direction change", "Sans que rien ne la touche"],
          alt: "Une bille d'acier roule en ligne droite. Elle passe près d'un aimant posé à côté de son chemin : sa trajectoire se courbe vers l'aimant, sans qu'il la touche.",
        },
        texte: "La bille d'acier roulait tout droit. Près de l'aimant, sa direction change, sans contact. Une action, de contact ou à distance, peut mettre un objet en mouvement, changer sa vitesse ou sa direction, ou le déformer.",
      },
      {
        bouton: "Chercher qui agit pendant un saut",
        figure: {
          type: "dessin",
          vue: [320, 170],
          alt: "Un enfant en plein saut, les pieds au-dessus du sol. Une flèche rouge vers le bas : la Terre, qui agit à distance. Rien d'autre ne le touche.",
          svg: LE_SAUT,
        },
        texte: "Au départ du saut, le sol te pousse : une action de contact. En l'air, plus rien ne te touche, à part l'air. Pourtant tu redescends : la Terre agit sur toi à distance. Elle attire tout ce qui a une masse, d'ici jusqu'à la Lune.",
      },
    ],
    aRefaire: "Pose un trombone sur un gros livre et passe dessous deux aimants de tableau collés : le trombone suit-il ? Frotte un ballon de baudruche sur un pull en laine, puis approche-le de tes cheveux sans les toucher. Pour chaque action, dis qui agit, et s'il touche.",
    defis: [
      {
        type: "choix",
        consigne: "Le vent gonfle la voile d'un bateau. Quelle sorte d'action ?",
        reponses: [
          { id: "a", texte: "Une action de contact : l'air touche la voile" },
          { id: "b", texte: "Une action à distance : on ne voit pas le vent" },
          { id: "c", texte: "Ce n'est pas une action" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. L'air est invisible, mais il est là : il vient frapper la voile, il la touche. C'est une action de contact, comme ta main qui pousse une porte.",
          b: "Invisible ne veut pas dire à distance. L'air est fait de matière qui vient frapper la voile : il la touche. C'est une action de contact.",
          c: "La voile se gonfle, le bateau avance : quelque chose agit. C'est l'air, qui touche la voile en la frappant : une action de contact.",
        },
      },
      {
        type: "nombre",
        consigne: "Compte les actions à distance : le pied sur le ballon, la Terre sur la pomme, la main sur la porte, l'aimant sur le clou, le ballon frotté qui lève les cheveux de loin, la raquette sur la balle, la Terre sur la Lune.",
        attendu: 4,
        tolerance: 0,
        unite: "actions",
        reussi: "Oui : la Terre sur la pomme, l'aimant sur le clou, le ballon frotté sur les cheveux, la Terre sur la Lune. Le pied, la main et la raquette touchent : actions de contact.",
        rate: "Pour chacune, demande-toi : celui qui agit touche-t-il l'objet ? Le pied, la main, la raquette touchent ; les autres non.",
        indices: {
          "3": "Il en manque une. La Terre agit deux fois à distance dans la liste : sur la pomme, et sur la Lune.",
          "2": "Il en manque deux. Le ballon frotté lève les cheveux de loin, et la Terre retient la Lune sans la toucher.",
          "7": "Toutes ne sont pas à distance : le pied, la main et la raquette touchent ce qu'ils poussent.",
          "5": "Une de trop. Le pied, la main et la raquette touchent : ce sont trois actions de contact.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un livre est posé sur la table. Il ne bouge pas. Qui agit sur lui ?",
        reponses: [
          { id: "a", texte: "Personne : il ne bouge pas" },
          { id: "b", texte: "La Terre, à distance, et la table, par contact" },
          { id: "c", texte: "La table seulement, par contact" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège : immobile ne veut pas dire que rien n'agit. La Terre l'attire vers le bas, à distance ; la table le retient vers le haut, par contact. Les deux actions s'équilibrent.",
          b: "Oui. La Terre attire le livre, à distance ; la table le retient, par contact. Les deux se compensent : il ne bouge pas. Retire la table, il tombe.",
          c: "La table le retient, oui, par contact. Mais si elle seule agissait, elle le pousserait vers le haut ! La Terre l'attire aussi, à distance : les deux actions s'équilibrent.",
        },
      },
    ],
    mots: [
      { mot: "Une action de contact", texte: "Celui qui agit touche l'objet : le pied sur le ballon, la main sur la porte, l'air sur la voile, la table sous le livre." },
      { mot: "Une action à distance", texte: "Celui qui agit ne touche pas l'objet : la Terre sur tout ce qui a une masse, l'aimant sur le fer, un objet frotté sur des cheveux ou des bouts de papier." },
      { mot: "Ce que fait une action", texte: "Elle peut mettre un objet en mouvement, l'arrêter, changer sa vitesse ou sa direction, le déformer. Ou en retenir un autre, comme la table le livre." },
    ],
  },
};
