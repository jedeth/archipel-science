/*
  ÎLE « LA ROUILLE ET LA PILE » : LES FICHES DES ÉTAPES DU COLLÈGE
  ================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt), écrite le 14 décembre 2026
  parce qu'elle manquait au parcours de physique-chimie de la 4e (chapitre « Les transformations
  chimiques », entre la balance de tri10 et la buée de c3) :
    rouille5 « Le feu » : ce qu'il faut pour qu'une chose brûle.
  Et les quatre autres du collège, le même jour, hors des parcours (elles complètent le collège) :
    rouille1 « Le clou qui rougit »          : le fer chasse le cuivre, des électrons changent de main ;
    rouille2 « Le classement des métaux »    : qui chasse qui, du zinc à l'or ;
    rouille3 « Deux métaux dans un citron »  : la pile, une réaction obligée de passer par le fil ;
    rouille4 « Le vélo oublié »              : la rouille, l'eau et l'air, et comment la ralentir.
  Le sulfate de cuivre, les sels d'argent et la soude restent au laboratoire, dessinés : aucun
  « à refaire » n'y touche (rouille1 et rouille2 n'en ont pas).

  Le fil de l'île : des réactions où quelque chose cède et quelque chose prend (le fer et le
  cuivre, les métaux et leur classement, la pile au citron, la rouille, le feu). Au collège, le
  feu se raconte sans électrons : un combustible, le dioxygène de l'air, de la chaleur.
  Puis, le 18 décembre 2026, deux étapes de première (tranche P4b, PROCHAINE-TRANCHE.md de 14 h 15) :
    rouille6 « Le voleur d'électrons » : oxydant et réducteur, le clou de rouille1 relu en électrons ;
    rouille7 « Les demi-équations »    : écrire chaque moitié de l'échange, multiplier, additionner, dans
      un mode du monde de la mole (src/ateliers/mondes/transformations.js, mode « demi »). On admet les
      couples donnés. Les étapes 8 à 10 restent en construction.

  Aucune flamme dans « à refaire » (MOULE.md, § 4) : la bougie ne brûle que dans les dessins.
  Les films sont écrits par imageDeLaBougie(), imageDuClou() et imageDesTubes(), une image par instant.
  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;

// Une bougie posée sur la table (y = 150), centrée en x. « flamme » va de 1 (une flamme entière)
// à 0 (éteinte : un filet de fumée à la place).
function bougie(x, flamme = 1) {
  let svg = `<rect class="c" x="${x - 11}" y="100" width="22" height="50"/><path class="t" d="M${x} 100V92"/>`;
  if (flamme > 0) {
    const h = n(34 * flamme), l = n(10 * flamme);
    svg += `<path class="jaune" d="M${x} ${n(92 - h)}C${n(x + l)} ${n(92 - h * 0.5)} ${n(x + l * 0.8)} 90 ${x} 91C${n(x - l * 0.8)} 90 ${n(x - l)} ${n(92 - h * 0.5)} ${x} ${n(92 - h)}Z"/>`;
    svg += `<path class="rouge" d="M${x} ${n(92 - h * 0.5)}C${n(x + l * 0.4)} ${n(92 - h * 0.25)} ${n(x + l * 0.3)} 91 ${x} 91C${n(x - l * 0.3)} 91 ${n(x - l * 0.4)} ${n(92 - h * 0.25)} ${x} ${n(92 - h * 0.5)}Z"/>`;
  } else {
    svg += `<path class="d" d="M${x} 90C${x - 8} 80 ${x + 8} 72 ${x} 62C${x - 8} 54 ${x + 6} 46 ${x} 40"/>`;
  }
  return svg;
}
// Un verre retourné par-dessus une bougie centrée en x : ses bords touchent la table.
const verre = (x) => `<path class="t epais" d="M${x - 36} 150V60Q${x - 36} 52 ${x - 28} 52H${x + 28}Q${x + 36} 52 ${x + 36} 60V150"/>`;
const TABLE = '<path class="t" d="M10 150H290"/>';

const SCENE = {
  type: "dessin",
  vue: [300, 180],
  alt: "Deux bougies identiques allumées sur une table. Celle de droite est sous un verre retourné.",
  svg: TABLE + bougie(90) + bougie(210) + verre(210)
    + '<text x="90" y="172" text-anchor="middle">à l\'air libre</text><text x="210" y="172" text-anchor="middle">sous un verre</text>',
};

// Le film du geste 1 : la bougie sous le verre, et à côté une jauge du dioxygène. La jauge
// baisse d'un quart environ : la flamme s'éteint bien avant d'avoir pris tout le dioxygène.
// 10 images ; la flamme reste entière trois images, puis rapetisse, et s'éteint à la dernière.
function imageDeLaBougie(i) {
  const flamme = i < 3 ? 1 : i < 9 ? n(1 - (i - 2) / 7) : 0;
  const niveau = n(90 - (22 * Math.min(i, 8)) / 8);   // la hauteur de la jauge, de 90 à 68
  return TABLE + bougie(130, flamme) + verre(130)
    + `<rect class="t" x="240" y="60" width="20" height="90"/><rect class="bleu" x="240" y="${n(150 - niveau)}" width="20" height="${niveau}"/>`
    + '<text x="250" y="170" text-anchor="middle">le dioxygène</text>';
}
const LEGENDES_DE_LA_BOUGIE = ["on pose le verre", "la flamme brûle", "le dioxygène baisse", "le dioxygène baisse", "la flamme faiblit", "la flamme faiblit", "la flamme faiblit", "il en reste trop peu", "il en reste trop peu", "la flamme s'éteint"];

// Le triangle du feu : un côté par chose qu'il faut, une flamme au milieu.
const TRIANGLE_DU_FEU = {
  type: "dessin",
  vue: [300, 190],
  alt: "Un triangle. Sur le côté gauche : le combustible. Sur le côté droit : le dioxygène. En bas : la chaleur. Au milieu, une flamme.",
  svg: '<polygon class="t epais" points="150,20 90,160 210,160"/>'
    + '<path class="jaune" d="M150 82C162 100 160 126 150 134C140 126 138 100 150 82Z"/><path class="rouge" d="M150 108C155 116 154 128 150 132C146 128 145 116 150 108Z"/>'
    + '<text class="gras" x="112" y="92" text-anchor="end">le combustible</text><text class="gras" x="188" y="92">le dioxygène</text><text class="gras" x="150" y="180" text-anchor="middle">la chaleur</text>',
};

// ---- Les étapes 1 à 4 (collège, 14 décembre 2026) : des métaux qui cèdent leurs électrons ------

// Un tube à essai centré en x, rempli d'une solution (sa classe) jusqu'à y = 70.
function tubeA(x, solution) {
  return `<path class="${solution}" d="M${x - 18} 70V140a18 18 0 0 0 36 0V70Z"/><path class="t" d="M${x - 18} 34V140a18 18 0 0 0 36 0V34"/>`;
}
// Un clou debout dans le tube, la tête en haut ; « cuivre » : sa partie trempée s'est couverte de cuivre.
function clouDebout(x, cuivre = false) {
  return `<rect class="gris" x="${x - 4}" y="26" width="8" height="122"/><rect class="gris" x="${x - 10}" y="20" width="20" height="6"/>`
    + (cuivre ? `<rect class="rouge" x="${x - 5}" y="72" width="10" height="76"/>` : "");
}
const LE_CLOU = {
  type: "dessin",
  vue: [300, 190],
  alt: "Deux tubes. À gauche, avant : un clou gris dans une solution bleue. À droite, une heure après : la partie trempée du clou est rouge, et la solution a pâli.",
  svg: tubeA(90, "bleu") + clouDebout(90) + tubeA(210, "eau") + clouDebout(210, true)
    + '<text x="90" y="182" text-anchor="middle">avant</text><text x="210" y="182" text-anchor="middle">une heure après</text>',
};

// Une particule dessinée : un rond et son nom.
const particule = (x, y, classe, nom) => `<circle class="${classe}" cx="${x}" cy="${y}" r="13"/><text class="petit" x="${x}" y="${y + 4}" text-anchor="middle">${nom}</text>`;
// Le film du geste 1, de très près : la surface du clou (une colonne d'atomes de fer), un ion
// cuivre qui arrive, deux électrons qui passent, puis le cuivre qui reste et l'ion fer qui part.
const LES_AUTRES_IONS = [[260, 40], [190, 40], [160, 160]];
const FER_QUI_PART = [[74, 90], [130, 110], [190, 125], [250, 135]];
function imageDuClou(i) {
  let svg = '<path class="d" d="M58 12V168"/>';
  for (const y of [30, 60, 120, 150]) svg += particule(40, y, "gris", "Fe");
  svg += i < 6 ? particule(40, 90, "gris", "Fe") : particule(40, 90, "rouge", "Cu");
  for (const [x, y] of LES_AUTRES_IONS) svg += particule(x, y, "bleu", "Cu²⁺");
  if (i <= 3) svg += particule(n(240 - (166 * i) / 3), 90, "bleu", "Cu²⁺");
  else if (i <= 5) {
    const x = i === 4 ? 55 : 61;
    svg += particule(74, 90, "bleu", "Cu²⁺") + `<circle class="e" cx="${x}" cy="84" r="2.5"/><circle class="e" cx="${x}" cy="96" r="2.5"/>`;
  } else {
    const [x, y] = FER_QUI_PART[i - 6];
    svg += particule(x, y, "vert", "Fe²⁺");
  }
  return svg + '<text class="doux" x="30" y="184" text-anchor="middle">le clou</text><text class="doux" x="180" y="184" text-anchor="middle">la solution</text>';
}
const LEGENDES_DU_CLOU = ["un ion cuivre approche", "il approche", "il approche", "il touche le clou", "deux électrons quittent le fer", "l'ion cuivre les prend", "le cuivre reste sur le clou", "l'ion fer part dans l'eau", "l'ion fer part dans l'eau", "le clou rougit, atome par atome"];

// Le test à la soude, au laboratoire : deux tubes, un dépôt bleu et un dépôt vert au fond.
const flocons = (x, classe) => [[-8, 136], [4, 140], [-2, 146], [8, 132], [-10, 128]].map(([dx, y]) => `<circle class="${classe}" cx="${x + dx}" cy="${y}" r="5"/>`).join("");
const LE_TEST = {
  type: "dessin",
  vue: [300, 190],
  alt: "Deux tubes après quelques gouttes de soude. À gauche, la solution du début : un dépôt bleu au fond. À droite, la solution d'après : un dépôt vert.",
  svg: tubeA(90, "c") + flocons(90, "bleu") + tubeA(210, "c") + flocons(210, "vert")
    + '<text x="90" y="182" text-anchor="middle">ions cuivre : bleu</text><text x="210" y="182" text-anchor="middle">ions fer : vert</text>',
};

// Les lames et les solutions de l'étape 2 : zinc, fer, cuivre, argent.
const METAUX = [["Zn", "gris", "zinc", "c"], ["Fe", "gris", "fer", "vert"], ["Cu", "rouge", "cuivre", "bleu"], ["Ag", "c", "argent", "c"]];
const LAMES_ET_FLACONS = {
  type: "dessin",
  vue: [300, 190],
  alt: "En haut, quatre lames de métal : zinc, fer, cuivre, argent. En bas, quatre flacons : des ions zinc, des ions fer (vert pâle), des ions cuivre (bleu), des ions argent.",
  svg: METAUX.map(([s, classe, nom, solution], k) => {
    const x = 45 + 70 * k;
    return `<rect class="${classe}" x="${x - 9}" y="12" width="18" height="52"/><text class="gras" x="${x}" y="80" text-anchor="middle">${s}</text>`
      + `<path class="${solution}" d="M${x - 20} 120H${x + 20}V160H${x - 20}Z"/><path class="t" d="M${x - 8} 96V104H${x - 20}V160H${x + 20}V104H${x + 8}V96"/>`
      + `<text class="petit" x="${x}" y="176" text-anchor="middle">ions ${nom}</text>`;
  }).join(""),
};
// Le classement : du métal qui cède le plus volontiers ses électrons à celui qui les garde.
const LE_CLASSEMENT = {
  type: "dessin",
  vue: [300, 190],
  alt: "Une échelle de cinq métaux, de haut en bas : zinc, fer, cuivre, argent, or. Une flèche descend le long de l'échelle : en haut, ils cèdent facilement leurs électrons ; en bas, ils les gardent.",
  svg: [["Zn", "zinc", "gris"], ["Fe", "fer", "gris"], ["Cu", "cuivre", "rouge"], ["Ag", "argent", "c"], ["Au", "or", "jaune"]].map(([s, nom, classe], k) => {
    const y = 26 + 32 * k;
    return `<rect class="${classe}" x="120" y="${y - 12}" width="30" height="24" rx="3"/><text class="gras" x="135" y="${y + 5}" text-anchor="middle">${s}</text><text x="160" y="${y + 5}">${nom}</text>`;
  }).join("") + '<path class="t" d="M96 16V170M90 162L96 172L102 162"/>'
    + '<text class="petit" x="86" y="30" text-anchor="end">cède</text><text class="petit" x="86" y="43" text-anchor="end">facilement</text>'
    + '<text class="petit" x="86" y="150" text-anchor="end">garde ses</text><text class="petit" x="86" y="163" text-anchor="end">électrons</text>',
};

// L'atelier des demi-équations (rouille7, P4b) : le monde de la mole, mode « demi » ; le curseur essaie les
// multiplicateurs des deux demi-équations, de 1 × 1 à 3 × 3.
function bain(mole, alt, reglages, objectif) {
  const figure = { type: "atelier", monde: "mole", vue: [320, 280], mole, corps: [{ id: "k", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "les multiplicateurs" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const ECHANGE = { cle: "echange", nom: "L'échange" };

// Une flèche de (x1, y1) à (x2, y2), la pointe à l'arrivée.
function fleche(x1, y1, x2, y2) {
  const a = Math.atan2(y2 - y1, x2 - x1), pointe = (t) => `${n(x2 - 8 * Math.cos(a + t))} ${n(y2 - 8 * Math.sin(a + t))}`;
  return `<path class="t" d="M${x1} ${y1}L${x2} ${y2}M${pointe(0.45)}L${x2} ${y2}L${pointe(-0.45)}"/>`;
}
// La pile au citron de l'étape 3 : une lame de zinc, une de cuivre, et le voltmètre qui lit « lu ».
// « colles » : les deux lames se touchent dans le citron.
function citron(lu, colles = false, plus = "") {
  const [xz, xc] = colles ? [138, 150] : [100, 194];
  return '<ellipse class="jaune" cx="150" cy="138" rx="96" ry="44"/>'
    + `<rect class="gris" x="${xz - 6}" y="66" width="12" height="94"/><rect class="rouge" x="${xc - 6}" y="66" width="12" height="94"/>`
    + `<path class="t" d="M${xz} 66V34H132M168 34H${xc}V66"/><circle class="c" cx="150" cy="34" r="18"/><text class="petit gras" x="150" y="38" text-anchor="middle">${lu}</text>`
    + `<text class="petit" x="${xz - 10}" y="62" text-anchor="end">zinc</text><text class="petit" x="${xc + 10}" y="62">cuivre</text>` + plus;
}
const LE_CITRON = {
  type: "dessin",
  vue: [300, 190],
  alt: "Un citron, une lame de zinc et une lame de cuivre plantées dedans, reliées par des fils à un voltmètre qui lit 0,9 V.",
  svg: citron("0,9 V"),
};
const LES_ELECTRONS = {
  type: "dessin",
  vue: [300, 190],
  alt: "La pile au citron. Le long du fil, des flèches vont du zinc vers le cuivre : les électrons. Dans le jus, des ions zinc s'éloignent de la lame de zinc. Sur la lame de cuivre, de petites bulles.",
  svg: citron("0,9 V", false, fleche(104, 24, 128, 24) + fleche(172, 24, 196, 24) + '<text class="petit" x="116" y="16" text-anchor="middle">électrons</text>'
    + fleche(108, 120, 128, 132) + fleche(108, 146, 128, 158) + '<text class="petit" x="132" y="122">ions zinc</text>'
    + [[206, 104], [210, 118], [205, 132], [209, 146]].map(([x, y]) => `<circle class="c" cx="${x}" cy="${y}" r="2.5"/>`).join("") + '<text class="petit" x="221" y="142">bulles</text>'),
};
const LES_LAMES_COLLEES = {
  type: "dessin",
  vue: [300, 190],
  alt: "Le même citron, mais la lame de zinc et la lame de cuivre se touchent. Le voltmètre lit 0 V.",
  svg: citron("0 V", true),
};

// Le film de l'étape 4 : quatre tubes, un clou dans chacun, pendant une semaine.
const TUBES_DU_CLOU = [
  { x: 45, haut: "air sec", bas: "bouché", eau: false, huile: false, rouille: () => 0 },
  { x: 115, haut: "eau bouillie", bas: "sous l'huile", eau: true, huile: true, rouille: () => 0 },
  { x: 185, haut: "eau", bas: "à l'air", eau: true, huile: false, rouille: (j) => j },
  { x: 255, haut: "eau salée", bas: "à l'air", eau: true, huile: false, rouille: (j) => 2 * j },
];
// Les taches de rouille, de la surface de l'eau vers le bas, alternées d'un côté et de l'autre du clou.
const tachesDeRouille = (x, k) => Array.from({ length: Math.min(k, 14) }, (_, i) => `<circle class="rouge" cx="${x + (i % 2 ? 4 : -4)}" cy="${76 + 5 * i}" r="3.5"/>`).join("");
function imageDesTubes(j) {
  return TUBES_DU_CLOU.map(({ x, haut, bas, eau, huile, rouille }) => {
    let svg = eau ? `<path class="eau" d="M${x - 18} 70V140a18 18 0 0 0 36 0V70Z"/>` : `<circle class="c" cx="${x - 6}" cy="148" r="3"/><circle class="c" cx="${x + 6}" cy="150" r="3"/><circle class="c" cx="${x}" cy="153" r="3"/>`;
    if (huile) svg += `<rect class="jaune" x="${x - 18}" y="62" width="36" height="8"/>`;
    svg += `<path class="t" d="M${x - 18} 34V140a18 18 0 0 0 36 0V34"/>` + clouDebout(x) + tachesDeRouille(x, rouille(j));
    if (!eau) svg += `<rect class="gris" x="${x - 21}" y="30" width="42" height="10" rx="2"/>`;
    return svg + `<text class="petit" x="${x}" y="176" text-anchor="middle">${haut}</text><text class="petit" x="${x}" y="189" text-anchor="middle">${bas}</text>`;
  }).join("");
}
const JOURS = ["le premier jour", "un jour", "deux jours", "trois jours", "quatre jours", "cinq jours", "six jours", "une semaine"];

// La rouille qui s'écaille : une barre de fer en coupe, et sa croûte qui se soulève.
const LES_ECAILLES = {
  type: "dessin",
  vue: [300, 170],
  alt: "Une barre de fer vue en coupe, grise. Sur le dessus, une croûte rouge de rouille, fendue, dont des écailles se soulèvent et tombent ; sous les fentes, le fer est à nu.",
  svg: '<rect class="gris" x="30" y="90" width="240" height="50"/>'
    + [[30, 60], [96, 58], [160, 62], [226, 44]].map(([x, l], k) => `<rect class="rouge" x="${x + 4}" y="${78 - (k % 2) * 8}" width="${l}" height="12" transform="rotate(${k % 2 ? -8 : 4} ${x} 84)"/>`).join("")
    + '<circle class="rouge" cx="120" cy="150" r="3"/><circle class="rouge" cx="210" cy="156" r="3"/>'
    + fleche(150, 40, 150, 70) + '<text class="petit" x="150" y="32" text-anchor="middle">l\'air et l\'eau passent</text>'
    + '<text class="petit" x="150" y="122" text-anchor="middle">le fer</text>',
};

export const ETAPES = {
  // ---- Étape 1 (collège, 14 décembre 2026) : le fer chasse le cuivre ---------------------------
  rouille1: {
    accroche: [
      "Un clou en fer, bien propre, trempe dans une solution bleue de sulfate de cuivre.",
      "Au bout d'une heure, sa partie trempée est couverte d'un dépôt rouge, et le bleu de la solution a pâli.",
      "Qu'est-ce qui a changé de place ?",
    ],
    figure: LE_CLOU,
    pari: {
      reponses: [
        { id: "a", texte: "Rien : le clou a rouillé, le rouge, c'est la rouille" },
        { id: "b", texte: "Le fer est passé dans l'eau, le cuivre sur le clou" },
        { id: "c", texte: "Le bleu de l'eau s'est collé au clou" },
      ],
      bonne: "b",
      relectures: {
        a: "La rouille met des jours à venir, brune et friable. Ce dépôt-là est du cuivre : il était dans l'eau, en ions, et c'est lui qui donnait le bleu. En échange, du fer du clou est passé dans l'eau.",
        b: "Gagné. Le fer du clou passe dans l'eau, en ions fer ; les ions cuivre, qui donnaient le bleu, deviennent du cuivre métal et restent sur le clou. Moins d'ions cuivre : le bleu pâlit.",
        c: "Le bleu ne colle pas : il vient des ions cuivre dissous. Ils deviennent du cuivre métal, rouge, sur le clou, et quittent la solution, qui pâlit. En échange, du fer passe dans l'eau.",
      },
    },
    gestes: [
      {
        bouton: "Regarder de très près",
        figure: {
          type: "film",
          vue: [300, 190],
          duree: 5000,
          images: Array.from({ length: 10 }, (_, i) => imageDuClou(i)),
          legendes: LEGENDES_DU_CLOU,
          alt: "Le clou, une colonne d'atomes de fer, et des ions cuivre dans l'eau. Deux électrons passent d'un atome de fer à un ion cuivre : le cuivre se dépose, le fer part dans l'eau en ion.",
        },
        texte: "Un ion cuivre touche le clou. Un atome de fer lui cède deux électrons : l'ion devient un atome de cuivre et reste sur le clou ; l'atome de fer, devenu un ion, part dans l'eau. Des milliards de fois : le clou rougit.",
      },
      {
        bouton: "Faire les comptes",
        figure: {
          type: "tableau",
          entetes: ["l'espèce", "avant", "une heure après"],
          lignes: [["le fer", "dans le clou", "en ions, dans l'eau"], ["le cuivre", "en ions, dans l'eau", "sur le clou"], ["la solution", "bleue", "plus pâle, verdâtre"]],
          alt: "Un tableau. Le fer : avant, dans le clou ; après, en ions, dans l'eau. Le cuivre : avant, en ions, dans l'eau ; après, sur le clou. La solution : bleue, puis plus pâle et verdâtre.",
        },
        texte: "Rien n'a disparu, rien n'est apparu : le fer et le cuivre ont échangé leur place, et deux électrons par atome de fer ont changé de propriétaire. Une telle réaction s'appelle une oxydoréduction ; la rouille, le feu et la pile en sont aussi.",
      },
      {
        bouton: "Le vérifier au laboratoire",
        figure: LE_TEST,
        texte: "Au laboratoire, avec lunettes et gants, quelques gouttes de soude révèlent les ions : un dépôt bleu pour les ions cuivre, vert pour les ions fer. La solution du début donne du bleu ; une heure après, du vert apparaît : des ions fer sont bien passés dans l'eau.",
      },
    ],
    defis: [
      {
        type: "cocher",
        consigne: "Coche ce qui montre qu'une réaction a eu lieu dans le tube.",
        elements: [
          { id: "a", texte: "Un dépôt rouge apparaît sur le clou" },
          { id: "b", texte: "Le bleu de la solution pâlit" },
          { id: "c", texte: "La soude donne un dépôt vert, qu'elle ne donnait pas avant" },
          { id: "d", texte: "Le clou est toujours là, debout" },
          { id: "e", texte: "La solution devient plus bleue" },
          { id: "f", texte: "Le niveau de l'eau ne change pas" },
        ],
        bonnes: ["a", "b", "c"],
        reussi: "Oui : une espèce nouvelle sur le clou, le cuivre ; une espèce qui s'en va, les ions cuivre ; une espèce qui arrive, les ions fer. Le reste ne dit rien de la réaction.",
        rate: "Cherche ce qui montre qu'une espèce est apparue ou a disparu : un dépôt, une couleur qui change, un test qui répond.",
      },
      {
        type: "nombre",
        consigne: "Chaque atome de fer qui passe dans l'eau cède deux électrons, et chaque ion cuivre en prend deux. Si 300 atomes de fer sont passés dans l'eau, combien d'atomes de cuivre se sont déposés ?",
        attendu: 300,
        reussi: "Oui : 300. Les 600 électrons cédés par le fer sont pris deux par deux par les ions cuivre : un atome de cuivre pour un atome de fer.",
        rate: "Compte les électrons cédés par les 300 atomes de fer, puis partage-les entre les ions cuivre, deux par ion.",
        indices: {
          "600": "600, ce sont les électrons échangés. Chaque ion cuivre en prend deux pour devenir un atome : 600 ÷ 2.",
          "150": "Le fer en cède deux par atome, le cuivre en prend deux par ion : c'est un pour un, pas un pour deux.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Léo dit : « Du cuivre est apparu sur le clou : la réaction a fabriqué du cuivre. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : avant, il n'y avait pas de cuivre dans le tube" },
          { id: "b", texte: "Non : le cuivre était déjà là, en ions dans l'eau" },
          { id: "c", texte: "Non : ce cuivre vient de l'intérieur du clou" },
        ],
        bonne: "b",
        relectures: {
          a: "Il y en avait, mais invisible : en ions, dissous dans l'eau, et c'est lui qui la rendait bleue. Une réaction ne fabrique pas d'atomes : elle les change de forme, d'ion en métal ici.",
          b: "Oui. Le cuivre était dans la solution, en ions : il a seulement pris deux électrons pour redevenir du métal. Une réaction ne crée aucun atome et n'en détruit aucun.",
          c: "Le clou est en fer : il n'a pas de cuivre en lui. Le cuivre était dans l'eau, en ions, qui la rendaient bleue ; il a pris deux électrons au fer pour redevenir du métal.",
        },
      },
    ],
    mots: [
      { mot: "Un ion", texte: "Un atome qui a perdu ou gagné des électrons : il porte une charge. Cu²⁺ a deux électrons de moins qu'un atome de cuivre." },
      { mot: "L'oxydoréduction", texte: "Une réaction où des électrons passent d'une espèce à une autre : ici, le fer en cède, l'ion cuivre en prend." },
      { mot: "Rien ne se perd", texte: "Dans une réaction, aucun atome ne disparaît, aucun n'apparaît : le fer et le cuivre changent seulement de forme, métal ou ion." },
    ],
  },

  // ---- Étape 2 (collège, 14 décembre 2026) : qui chasse qui ---------------------------------
  rouille2: {
    accroche: [
      "Quatre lames de métal, zinc, fer, cuivre et argent, et quatre flacons de leurs ions dissous.",
      "On trempe chaque lame dans la solution des autres : parfois elle se couvre d'un métal, parfois rien ne se passe.",
      "Quel métal chasse tous les autres ?",
    ],
    figure: LAMES_ET_FLACONS,
    pari: {
      reponses: [
        { id: "a", texte: "Le zinc" },
        { id: "b", texte: "L'argent" },
        { id: "c", texte: "Aucun : chaque métal reste chez lui" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Une lame de zinc se couvre de fer, de cuivre ou d'argent, selon la solution : le zinc cède ses électrons plus volontiers que les trois autres. Il passe dans l'eau, et l'autre métal se dépose.",
        b: "L'argent, c'est l'inverse : il ne chasse personne. Une lame d'argent reste nette dans toutes les solutions, mais les ions argent se déposent sur toutes les autres lames. Celui qui chasse tout le monde, c'est le zinc.",
        c: "Le clou de l'étape 1 a bien chassé le cuivre. Les métaux se chassent, mais dans un seul sens : le zinc chasse le fer, le fer chasse le cuivre, jamais l'inverse.",
      },
    },
    gestes: [
      {
        bouton: "Faire tous les essais",
        figure: {
          type: "tableau",
          entetes: ["la lame", "ions zinc", "ions fer", "ions cuivre", "ions argent"],
          lignes: [
            ["zinc", "·", "du fer", "du cuivre", "de l'argent"],
            ["fer", "rien", "·", "du cuivre", "de l'argent"],
            ["cuivre", "rien", "rien", "·", "de l'argent"],
            ["argent", "rien", "rien", "rien", "·"],
          ],
          alt: "Un tableau : ce qui se dépose sur chaque lame. Zinc : fer, cuivre et argent. Fer : cuivre et argent. Cuivre : argent seulement. Argent : rien. Une lame dans ses propres ions n'est pas essayée.",
        },
        texte: "Une lame se couvre d'un dépôt quand elle cède ses électrons aux ions de la solution. Le zinc chasse les trois autres, le fer en chasse deux, le cuivre un seul, l'argent aucun. Dans l'autre sens, jamais rien.",
      },
      {
        bouton: "Ranger les métaux",
        figure: LE_CLASSEMENT,
        texte: "En haut, ceux qui cèdent facilement leurs électrons ; en bas, ceux qui les gardent. Un métal chasse de sa solution tout métal rangé plus bas. L'or est tout en bas : personne ne le chasse, et on le trouve pur dans la nature, en pépites.",
      },
      {
        bouton: "Les métaux dans la nature",
        figure: {
          type: "tableau",
          entetes: ["le métal", "dans la nature", "à l'air"],
          lignes: [["l'or", "pur, en pépites", "brille des siècles"], ["l'argent", "parfois pur", "noircit lentement"], ["le cuivre", "parfois pur", "verdit en années"], ["le fer", "dans des minerais", "rouille vite"]],
          alt: "Un tableau. L'or : pur, en pépites ; brille des siècles. L'argent : parfois pur ; noircit lentement. Le cuivre : parfois pur ; verdit en quelques années. Le fer : en minerais ; rouille vite.",
        },
        texte: "Plus un métal garde ses électrons, plus on le trouve pur, et plus il reste brillant. L'or des tombes d'Égypte brille encore ; le fer, lui, il a fallu apprendre à le tirer de ses minerais, au feu de charbon de bois.",
      },
    ],
    defis: [
      {
        type: "choix",
        consigne: "On plonge une lame de cuivre dans une solution d'ions zinc. Que se passe-t-il ?",
        reponses: [
          { id: "a", texte: "Elle se couvre de zinc" },
          { id: "b", texte: "Rien : le cuivre est rangé sous le zinc" },
          { id: "c", texte: "La solution bleuit tout de suite" },
        ],
        bonne: "b",
        relectures: {
          a: "Pour se couvrir de zinc, le cuivre devrait céder ses électrons aux ions zinc. Mais le zinc les cède plus volontiers que lui : c'est le zinc qui chasse le cuivre, jamais l'inverse.",
          b: "Oui. Le cuivre garde ses électrons mieux que le zinc : il ne les cède pas aux ions zinc. La lame reste nette, la solution reste incolore.",
          c: "Pour que la solution bleuisse, il faudrait que du cuivre y passe en ions, donc qu'il cède ses électrons aux ions zinc. Il ne le fait pas : rien ne se passe.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les essais où la lame se couvre d'un dépôt.",
        elements: [
          { id: "a", texte: "Une lame de fer dans des ions cuivre" },
          { id: "b", texte: "Un fil de cuivre dans des ions argent" },
          { id: "c", texte: "Une lame de zinc dans des ions fer" },
          { id: "d", texte: "Une lame d'argent dans des ions cuivre" },
          { id: "e", texte: "Un fil de cuivre dans des ions fer" },
          { id: "f", texte: "Une lame de fer dans des ions zinc" },
        ],
        bonnes: ["a", "b", "c"],
        reussi: "Oui : chaque fois, la lame est rangée au-dessus du métal de la solution. Le fil de cuivre dans les ions argent se couvre d'aiguilles brillantes : on l'appelle parfois l'arbre de Diane.",
        rate: "Un métal chasse de sa solution un métal rangé plus bas : zinc, fer, cuivre, argent. Compare les deux rangs à chaque fois.",
      },
      {
        type: "choix",
        consigne: "Le piège. Pour garder une solution d'ions cuivre, Léa prend un seau en fer recouvert de zinc, qui ne rouille pas. Bonne idée ?",
        reponses: [
          { id: "a", texte: "Oui : un seau qui ne rouille pas ne craint rien" },
          { id: "b", texte: "Non : le zinc et le fer cèdent leurs électrons aux ions cuivre" },
          { id: "c", texte: "Oui, si elle ferme bien le seau" },
        ],
        bonne: "b",
        relectures: {
          a: "Il ne rouille pas à l'air, mais les ions cuivre ne sont pas l'air : le zinc, puis le fer, leur cèdent leurs électrons. Le seau se couvre de cuivre et se fait ronger. Un seau en plastique conviendrait.",
          b: "Oui. Le zinc et le fer sont rangés au-dessus du cuivre : ils chasseraient le cuivre de la solution, et le seau serait rongé. Les jardiniers préparent ce genre de solution dans du plastique.",
          c: "Le couvercle n'y change rien : la réaction se passe entre le métal du seau et les ions cuivre, pas avec l'air. Le zinc et le fer cèdent leurs électrons, le seau est rongé.",
        },
      },
    ],
    mots: [
      { mot: "Le classement des métaux", texte: "Du métal qui cède le plus facilement ses électrons à celui qui les garde : zinc, fer, cuivre, argent, or." },
      { mot: "Chasser un métal", texte: "Une lame plongée dans les ions d'un métal rangé plus bas leur cède des électrons : elle passe dans l'eau, l'autre métal se dépose." },
      { mot: "Un métal noble", texte: "Un métal du bas du classement, comme l'or ou l'argent : il garde ses électrons, et il reste brillant." },
    ],
  },

  // ---- Étape 3 (collège, 14 décembre 2026) : la pile, une réaction obligée de passer par le fil ---
  rouille3: {
    accroche: [
      "Plante une lame de zinc et une lame de cuivre dans un citron, et relie-les à un voltmètre : presque un volt.",
      "Quelques semaines plus tard, la lame de zinc est rongée ; celle de cuivre est intacte.",
      "Par où sont passés les électrons du zinc ?",
    ],
    figure: LE_CITRON,
    pari: {
      reponses: [
        { id: "a", texte: "Par le jus du citron, tout droit vers le cuivre" },
        { id: "b", texte: "Par le fil, du zinc vers le cuivre" },
        { id: "c", texte: "Nulle part : ils sont restés dans le zinc" },
      ],
      bonne: "b",
      relectures: {
        a: "Dans le jus, ce sont des ions qui bougent, pas des électrons. Les électrons du zinc n'ont qu'un chemin : sortir par le fil, traverser le voltmètre, et rejoindre le cuivre. Ce passage obligé, c'est le courant.",
        b: "Gagné. Le zinc cède ses électrons plus volontiers que le cuivre ; leur seul chemin est le fil, jusqu'au cuivre, où l'acide du citron les prend. Le zinc, lui, passe dans le jus en ions : il est rongé.",
        c: "S'ils restaient, le zinc ne serait pas rongé. Il cède ses électrons, qui partent par le fil vers le cuivre, et il passe dans le jus en ions. Quand il n'en reste plus, la pile est morte.",
      },
    },
    gestes: [
      {
        bouton: "Suivre les électrons",
        figure: LES_ELECTRONS,
        texte: "Le zinc cède ses électrons et part dans le jus en ions zinc. Les électrons filent par le fil, traversent le voltmètre et arrivent au cuivre, où l'acide du citron les prend : de toutes petites bulles s'y forment. Le cuivre ne fait que passer le relais.",
      },
      {
        bouton: "Changer de métaux",
        figure: {
          type: "tableau",
          entetes: ["une lame", "l'autre lame", "la tension"],
          lignes: [["zinc", "cuivre", "0,9 V"], ["fer", "cuivre", "environ 0,5 V"], ["zinc", "zinc", "0 V"], ["magnésium", "cuivre", "1,6 V"]],
          surligner: [[2, 2]],
          alt: "Un tableau, dans un citron. Zinc et cuivre : 0,9 V. Fer et cuivre : environ 0,5 V. Zinc et zinc : 0 V. Magnésium et cuivre : 1,6 V.",
        },
        texte: "Plus les deux métaux sont éloignés dans le classement, plus la tension est grande. Deux lames du même métal : rien, aucune ne cède plus volontiers que l'autre. Le magnésium, rangé encore au-dessus du zinc, donne plus.",
      },
      {
        bouton: "Coller les deux lames",
        figure: LES_LAMES_COLLEES,
        texte: "Si les deux lames se touchent dans le citron, les électrons passent directement de l'une à l'autre : le zinc est rongé quand même, mais plus rien ne passe par le fil. Une pile sépare ses deux métaux pour obliger les électrons à faire le tour.",
      },
    ],
    aRefaire: "Plante un clou galvanisé (couvert de zinc) et une pièce de 5 centimes, couverte de cuivre, dans un citron, à 2 cm l'un de l'autre. Mesure la tension au multimètre. Remplace la pièce par un second clou galvanisé : que lis-tu ? Puis fais se toucher le clou et la pièce dans le citron.",
    defis: [
      {
        type: "nombre",
        consigne: "Dans la pile au citron, chaque atome de zinc rongé cède deux électrons. Combien d'électrons passent par le fil quand 1 000 atomes de zinc sont rongés ?",
        attendu: 2000,
        reussi: "Oui : 1 000 × 2 = 2 000 électrons. Ils traversent tous le fil, du zinc vers le cuivre. Un courant de 1 A en fait passer six milliards de milliards par seconde.",
        rate: "Chaque atome de zinc cède deux électrons, et tous passent par le fil.",
        indices: {
          "1000": "Chaque atome de zinc cède deux électrons, pas un : 1 000 × 2.",
          "500": "Tu as divisé. Chaque atome en cède deux : il y a deux fois plus d'électrons que d'atomes.",
        },
      },
      {
        type: "choix",
        consigne: "Une pile au citron, zinc et cuivre, a marché trois semaines, puis plus rien. Quelle pièce faut-il d'abord changer ?",
        reponses: [
          { id: "a", texte: "La lame de cuivre : elle est usée" },
          { id: "b", texte: "La lame de zinc : c'est elle qui est rongée" },
          { id: "c", texte: "Le fil : les électrons l'ont usé" },
        ],
        bonne: "b",
        relectures: {
          a: "Le cuivre ne fait que passer les électrons à l'acide du citron : il n'est pas rongé. C'est le zinc qui cède ses électrons et part dans le jus, jusqu'à ce qu'il n'en reste plus. Et le citron, sec, se change aussi.",
          b: "Oui. Le zinc cède ses électrons et part dans le jus, en ions : c'est lui que la pile consomme. Le citron, desséché et moins acide, se remplace aussi ; le cuivre et le fil, non.",
          c: "Les électrons traversent le fil sans l'abîmer : un fil de cuivre sert des années. Ce que la pile consomme, c'est le zinc, qui part dans le jus en ions. Et le citron, qui sèche.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans la pile au citron, ce sont des électrons qui traversent le jus, d'une lame à l'autre ?",
        reponses: [
          { id: "a", texte: "Oui : les électrons font tout le tour" },
          { id: "b", texte: "Non : dans le jus, ce sont des ions qui se déplacent" },
          { id: "c", texte: "Non : dans le jus, rien ne bouge" },
        ],
        bonne: "b",
        relectures: {
          a: "Les électrons ne voyagent que dans le métal : les lames, les fils, le voltmètre. Dans le jus, ce sont des ions qui se déplacent, comme les ions zinc qui quittent la lame : ce sont eux qui ferment la boucle.",
          b: "Oui. Les électrons ne circulent que dans le métal ; dans le jus, ce sont des ions qui bougent, et ferment la boucle. Sans liquide qui conduit, pas de pile.",
          c: "Si rien ne bougeait dans le jus, la boucle serait ouverte et le courant s'arrêterait. Des ions s'y déplacent : ceux du zinc quittent la lame, par exemple. Les électrons, eux, restent dans le métal.",
        },
      },
    ],
    mots: [
      { mot: "Une pile", texte: "Deux métaux de rangs différents dans un liquide qui conduit. Le plus haut cède ses électrons, qui doivent passer par le fil : c'est le courant." },
      { mot: "Le pôle négatif", texte: "Le métal qui cède ses électrons, le zinc : ils sortent de lui par le fil. Le cuivre est le pôle positif." },
      { mot: "L'électrolyte", texte: "Le liquide qui conduit entre les deux métaux, le jus du citron : des ions s'y déplacent, pas des électrons." },
    ],
  },

  // ---- Étape 4 (collège, 14 décembre 2026) : la rouille ----------------------------------------
  rouille4: {
    accroche: [
      "Un vélo a passé l'hiver dehors, sous la pluie : au printemps, sa chaîne est rouge et ne tourne plus.",
      "Celui de ton voisin, rangé tout l'hiver au garage, n'a rien.",
      "De quoi le fer a-t-il besoin pour rouiller ?",
    ],
    figure: { type: "dessin", vue: [300, 200], alt: "Quatre tubes, un clou dans chacun : le premier, bouché, plein d'air sec ; le deuxième, de l'eau bouillie sous l'huile ; le troisième, de l'eau à l'air ; le quatrième, de l'eau salée à l'air.", svg: imageDesTubes(0) },
    pari: {
      reponses: [
        { id: "a", texte: "D'eau, et d'eau seulement" },
        { id: "b", texte: "D'eau et d'air, les deux à la fois" },
        { id: "c", texte: "Du froid de l'hiver" },
      ],
      bonne: "b",
      relectures: {
        a: "Dans l'eau bouillie sous l'huile, il n'y a presque plus d'air, et le clou ne rouille pas. Il faut l'eau et le dioxygène de l'air ensemble : c'est le dioxygène qui prend les électrons du fer.",
        b: "Gagné. Le dioxygène de l'air prend les électrons du fer ; l'eau les aide à passer. Sans eau, dans l'air sec, rien ; sans air, sous l'huile, rien. Avec les deux, le clou rouille.",
        c: "Le froid ralentit plutôt les réactions. Ce qui a manqué au vélo du garage, c'est la pluie : le fer rouille quand il a, en même temps, de l'eau et le dioxygène de l'air.",
      },
    },
    gestes: [
      {
        bouton: "Regarder pendant une semaine",
        figure: {
          type: "film",
          vue: [300, 200],
          duree: 4800,
          images: JOURS.map((_, j) => imageDesTubes(j)),
          legendes: JOURS,
          alt: "Les quatre tubes pendant une semaine. Dans l'air sec et sous l'huile, le clou reste gris. Dans l'eau à l'air, la rouille apparaît jour après jour ; dans l'eau salée, bien plus vite.",
        },
        texte: "Dans l'air sec, rien ; dans l'eau sans air, rien. Dans l'eau à l'air, des taches rouges apparaissent en un jour ou deux. Dans l'eau salée, bien plus vite : elle conduit mieux, et la réaction s'emballe. D'où les voitures rouillées au bord de la mer.",
      },
      {
        bouton: "Protéger le fer",
        figure: {
          type: "tableau",
          entetes: ["la protection", "on la voit", "ce qu'elle fait"],
          lignes: [["la peinture", "sur un portail", "cache l'air et l'eau"], ["la graisse", "sur une chaîne", "cache l'air et l'eau"], ["le zinc", "sur un seau", "s'use à sa place"]],
          alt: "Un tableau. La peinture, sur un portail : elle cache l'air et l'eau. La graisse, sur une chaîne de vélo : de même. Le zinc, sur un seau galvanisé : il s'use à la place du fer.",
        },
        texte: "Pour sauver le fer, on lui enlève l'air ou l'eau : peinture, graisse, huile. Ou on le couvre de zinc, rangé au-dessus de lui : c'est le zinc qui cède ses électrons, à la place du fer, même là où il est rayé. On dit qu'il se sacrifie.",
      },
      {
        bouton: "La rouille qui s'écaille",
        figure: LES_ECAILLES,
        texte: "La rouille ne protège pas le fer : elle gonfle, se fend et tombe en écailles. L'air et l'eau atteignent le fer en dessous, qui rouille à son tour. Une barre oubliée peut rouiller de part en part.",
      },
    ],
    aRefaire: "Mets un clou dans un verre d'eau, un autre dans un verre d'eau très salée, un troisième dans un verre d'huile. Laisse-les une semaine sans couvrir, et regarde-les chaque jour : lequel rouille le premier ? Lequel ne rouille pas ?",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les gestes qui protègent le fer de la rouille.",
        elements: [
          { id: "a", texte: "Peindre le portail" },
          { id: "b", texte: "Graisser la chaîne du vélo" },
          { id: "c", texte: "Couvrir le fer d'une couche de zinc" },
          { id: "d", texte: "Ranger le vélo trempé sous une bâche, sans l'essuyer" },
          { id: "e", texte: "Rincer la voiture à l'eau de mer" },
          { id: "f", texte: "Poncer la peinture du portail sans repeindre" },
        ],
        bonnes: ["a", "b", "c"],
        reussi: "Oui : la peinture et la graisse cachent l'air et l'eau, le zinc s'use à la place du fer. Sous la bâche, le vélo reste mouillé ; l'eau de mer apporte le sel ; le fer poncé est mis à nu.",
        rate: "Cherche ce qui enlève au fer l'air ou l'eau, ou ce qui cède des électrons à sa place.",
      },
      {
        type: "nombre",
        consigne: "Un clou pesait 5,0 g. Rouillé, avec toute sa rouille, il pèse 5,6 g. Quelle masse a-t-il prise, en grammes ?",
        attendu: 0.6,
        unite: "g",
        reussi: "Oui : 5,6 − 5,0 = 0,6 g. Le fer ne fabrique pas de matière : il a pris du dioxygène et de l'eau à l'air. La rouille, c'est du fer qui s'est combiné à eux.",
        rate: "La masse prise, c'est la différence entre la masse rouillée et la masse du début.",
        indices: {
          "5.6": "5,6 g, c'est la masse du clou rouillé. Ce qu'il a pris, c'est la différence avec ses 5,0 g du début.",
          "10.6": "Tu as additionné les deux masses. Ce qu'il a pris, c'est la différence : 5,6 − 5,0.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une barque en fer porte un bloc de zinc vissé sous sa coque. Un an plus tard, le bloc est rongé, la coque intacte. Pourquoi ?",
        reponses: [
          { id: "a", texte: "Le zinc a cédé ses électrons à la place du fer" },
          { id: "b", texte: "Le zinc est plus fragile, il s'use au frottement" },
          { id: "c", texte: "L'eau de mer n'attaque que le zinc" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Le zinc est rangé au-dessus du fer : relié à la coque, c'est lui qui cède ses électrons, et il est rongé à sa place. On change le bloc de temps en temps ; on dit qu'il se sacrifie.",
          b: "Un bloc caché sous la coque ne frotte presque pas. Le zinc, rangé au-dessus du fer, cède ses électrons à sa place : c'est une réaction, pas une usure. On dit qu'il se sacrifie.",
          c: "L'eau de mer attaque très bien le fer : sans le bloc, la coque rouillerait vite. Le zinc, rangé au-dessus du fer et relié à lui, cède ses électrons à sa place : il se sacrifie.",
        },
      },
    ],
    mots: [
      { mot: "La corrosion", texte: "Un métal rongé par son entourage : il cède ses électrons au dioxygène de l'air, aidé par l'eau. La rouille est la corrosion du fer." },
      { mot: "La rouille", texte: "Du fer combiné au dioxygène et à l'eau : une poudre rouge qui s'écaille et laisse le fer en dessous à nu." },
      { mot: "Galvaniser", texte: "Couvrir le fer d'une couche de zinc. Le zinc, rangé au-dessus du fer, cède ses électrons à sa place." },
    ],
  },

  // ---- Étape 5 (collège, 4e) : ce qu'il faut pour qu'une chose brûle ------------------------
  rouille5: {
    accroche: [
      "Deux bougies identiques brûlent sur la table. Tu retournes un verre sur l'une d'elles.",
      "Quelques secondes plus tard, sa flamme faiblit, puis s'éteint. L'autre brûle toujours.",
      "Qu'a consommé la bougie sous le verre ?",
    ],
    figure: SCENE,
    pari: {
      reponses: [
        { id: "a", texte: "Tout l'air enfermé sous le verre" },
        { id: "b", texte: "Une partie de l'air : le dioxygène" },
        { id: "c", texte: "Rien : c'est sa fumée qui l'étouffe" },
      ],
      bonne: "b",
      relectures: {
        a: "Le verre n'est pas vide quand la flamme meurt : il reste un gaz, surtout du diazote, presque les quatre cinquièmes de l'air, qui ne brûle pas. La bougie n'a pris qu'une partie de l'air : le dioxygène, et même pas tout.",
        b: "Gagné. La flamme prend le dioxygène de l'air, environ un cinquième de ce qu'il y a sous le verre. Quand il en reste trop peu, elle s'éteint. Le reste, surtout du diazote, ne brûle pas.",
        c: "Sa fumée reste sous le verre, c'est vrai, mais ce n'est pas elle qui compte : la flamme a besoin du dioxygène de l'air. Sous un verre plus grand, avec plus de dioxygène, elle tient plus longtemps.",
      },
    },
    gestes: [
      {
        bouton: "Regarder sous le verre",
        figure: {
          type: "film",
          vue: [300, 180],
          duree: 4000,
          images: Array.from({ length: 10 }, (_, i) => imageDeLaBougie(i)),
          legendes: LEGENDES_DE_LA_BOUGIE,
          alt: "La bougie sous le verre, et à côté une jauge bleue du dioxygène. La jauge baisse d'un quart environ ; la flamme rapetisse, puis s'éteint : il reste un filet de fumée.",
        },
        texte: "Sous le verre, la flamme prend le dioxygène de l'air, et il en reste de moins en moins. Quand il en reste trop peu, elle s'éteint, bien avant de l'avoir tout pris. Le reste, surtout du diazote, presque les quatre cinquièmes de l'air, ne brûle pas.",
      },
      {
        bouton: "Dessiner le triangle du feu",
        figure: TRIANGLE_DU_FEU,
        texte: "Pour brûler, il faut trois choses à la fois : un combustible (la cire, le bois, le gaz), le dioxygène de l'air, et assez de chaleur pour démarrer. La cire se combine au dioxygène et part dans l'air en dioxyde de carbone et en vapeur d'eau : la bougie perd de la masse.",
      },
      {
        bouton: "Éteindre un feu",
        figure: {
          type: "tableau",
          entetes: ["On enlève", "Comment", "Par exemple"],
          lignes: [["le combustible", "on coupe la source", "fermer le gaz"], ["le dioxygène", "on étouffe", "un couvercle"], ["la chaleur", "on refroidit", "l'eau des pompiers"]],
          surligner: [[2, 2]],
          alt: "Un tableau. Enlever le combustible : fermer le gaz. Enlever le dioxygène : étouffer, avec un couvercle. Enlever la chaleur : refroidir, avec l'eau des pompiers.",
        },
        texte: "Enlève un seul côté du triangle, et le feu s'éteint. Le pompier arrose : l'eau refroidit ce qui brûle, elle enlève la chaleur. Souffler sur une maison en feu lui apporterait du dioxygène : c'est comme ça qu'on ranime les braises d'un feu de camp.",
      },
    ],
    aRefaire: "Sans rien allumer, fais le tour de la maison et trouve trois combustibles. Pour chacun, cherche comment on enlèverait un côté du triangle : un robinet à fermer, un couvercle à poser. Si tu vois un extincteur, lis son étiquette : sur quels feux s'utilise-t-il ?",
    defis: [
      {
        type: "nombre",
        consigne: "Le verre retourné contient 250 mL d'air. Dans l'air, environ un volume sur cinq est du dioxygène. Combien de millilitres de dioxygène y a-t-il sous le verre ?",
        attendu: 50,
        tolerance: 3,
        unite: "mL",
        reussi: "Oui : 250 ÷ 5 = 50 mL. Et la bougie s'éteint avant de les avoir tous pris : il reste encore du dioxygène sous le verre quand la flamme meurt.",
        rate: "Un volume sur cinq : partage les 250 mL en cinq parts égales.",
        indices: {
          "200": "200 mL, ce sont les quatre cinquièmes de l'air : surtout du diazote, qui ne brûle pas. Le dioxygène, c'est un cinquième : 250 ÷ 5.",
          "1250": "Tu as multiplié par 5. Un cinquième, c'est une part sur cinq : 250 ÷ 5.",
          "245": "Tu as enlevé 5. Un cinquième se calcule en divisant : 250 ÷ 5.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les gestes qui éteignent un feu en le privant de dioxygène.",
        elements: [
          { id: "a", texte: "Étouffer avec une couverture anti-feu" },
          { id: "b", texte: "Fermer le robinet du gaz" },
          { id: "c", texte: "Jeter du sable sur un feu de camp" },
          { id: "d", texte: "Arroser avec beaucoup d'eau" },
          { id: "e", texte: "Retourner un bocal sur une bougie" },
          { id: "f", texte: "Débroussailler autour de la maison" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : la couverture, le sable et le bocal empêchent l'air d'arriver. Fermer le gaz et débroussailler enlèvent le combustible ; l'eau enlève surtout la chaleur.",
        rate: "Cherche ceux qui empêchent l'air d'arriver jusqu'à ce qui brûle. Les autres enlèvent un autre côté du triangle.",
      },
      {
        type: "choix",
        consigne: "Le piège. Dans la cuisine, l'huile d'une poêle prend feu. Que faut-il faire ?",
        reponses: [
          { id: "a", texte: "Jeter un verre d'eau dessus, comme les pompiers" },
          { id: "b", texte: "Souffler fort pour chasser la flamme" },
          { id: "c", texte: "Couper le feu et poser un couvercle" },
        ],
        bonne: "c",
        relectures: {
          a: "Surtout pas. L'eau coule sous l'huile brûlante et se change d'un coup en vapeur : elle projette l'huile en flammes tout autour. Sur de l'huile, jamais d'eau : on coupe le feu et on pose un couvercle.",
          b: "Ton souffle apporterait du dioxygène : il attiserait le feu, et pourrait projeter de l'huile en flammes. On coupe le feu et on pose un couvercle, qui prive la flamme de dioxygène.",
          c: "Oui. Couper le feu arrête la chaleur qui chauffe l'huile ; le couvercle prive la flamme de dioxygène. Puis on le laisse en place, le temps que tout refroidisse. Si le feu grandit, on sort et on appelle le 18 ou le 112.",
        },
      },
    ],
    mots: [
      { mot: "La combustion", texte: "Une réaction avec le dioxygène de l'air, qui dégage de la chaleur. Le bois, le gaz, l'essence, la cire d'une bougie donnent du dioxyde de carbone et de l'eau." },
      { mot: "Le triangle du feu", texte: "Un combustible, le dioxygène, et assez de chaleur pour démarrer. Enlève l'une des trois, et le feu s'éteint." },
      { mot: "Combustible et comburant", texte: "Le combustible, c'est ce qui brûle : le bois, la cire, le gaz. Le dioxygène ne brûle pas : il fait brûler, c'est le comburant." },
    ],
  },

  // ---- Étape 6 (première, P4b, 18 décembre 2026) : oxydant et réducteur ----------------------------
  rouille6: {
    accroche: [
      "Un clou de fer plongé dans une solution bleue d'ions cuivre se couvre de cuivre rouge, et la solution pâlit.",
      "Au fond, ce sont des électrons qui passent d'une espèce à l'autre.",
      "Qui donne les électrons : le fer, ou l'ion cuivre ?",
    ],
    figure: { type: "dessin", vue: [300, 190], svg: imageDuClou(0), alt: "Le clou, une colonne d'atomes de fer, et des ions cuivre Cu²⁺ dans l'eau ; l'un d'eux s'approche du clou." },
    pari: {
      reponses: [
        { id: "a", texte: "Le fer" },
        { id: "b", texte: "L'ion cuivre" },
        { id: "c", texte: "Aucun : ils échangent des atomes" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Chaque atome de fer cède deux électrons et part dans l'eau en ion Fe²⁺ ; chaque ion Cu²⁺ les capte et se dépose en cuivre. Le fer est le réducteur, l'ion cuivre l'oxydant.",
        b: "L'ion cuivre, lui, les prend : Cu²⁺ capte deux électrons et devient du cuivre métal. C'est le fer qui les cède, et part en ion Fe²⁺. Le fer est le réducteur ; l'ion cuivre, l'oxydant.",
        c: "Les atomes restent ce qu'ils sont : le fer reste du fer, le cuivre du cuivre. Ce qui passe, ce sont deux électrons, du fer vers l'ion cuivre. Le fer est le réducteur, l'ion cuivre l'oxydant.",
      },
    },
    gestes: [
      {
        bouton: "Regarder de très près",
        figure: {
          type: "film",
          vue: [300, 190],
          duree: 5000,
          images: Array.from({ length: 10 }, (_, i) => imageDuClou(i)),
          legendes: LEGENDES_DU_CLOU,
          alt: "Le clou et les ions cuivre. Deux électrons passent d'un atome de fer à un ion cuivre : le cuivre se dépose, le fer part dans l'eau en ion Fe²⁺.",
        },
        texte: "Un ion cuivre touche le clou : deux électrons quittent un atome de fer et passent à l'ion. L'ion Cu²⁺ devient du cuivre, Cu : il a capté, il est réduit. Le fer, Fe, devient Fe²⁺ : il a cédé, il est oxydé.",
      },
      {
        bouton: "Nommer les rôles",
        figure: { type: "tableau", entetes: ["l'espèce", "ce qu'elle fait", "son rôle", "ce qui lui arrive"], lignes: [["Fe", "cède 2 électrons", "le réducteur", "oxydé en Fe²⁺"], ["Cu²⁺", "capte 2 électrons", "l'oxydant", "réduit en Cu"]], alt: "Un tableau. Le fer cède 2 électrons : c'est le réducteur, il est oxydé en Fe²⁺. L'ion cuivre capte 2 électrons : c'est l'oxydant, il est réduit en cuivre." },
        texte: "Le réducteur cède les électrons, l'oxydant les capte. Attention aux mots : le réducteur est oxydé, l'oxydant est réduit. Pour s'en souvenir : l'oxydant oxyde son partenaire, en lui prenant ses électrons.",
      },
      {
        bouton: "Changer de partenaire",
        figure: bain({ mode: "demi" }, "Deux demi-équations, les électrons cédés par le réducteur et captés par l'oxydant, et un réglage de l'échange : Zn et Cu²⁺, Cu et Ag⁺, Al et Cu²⁺.", [ECHANGE]),
        texte: "Passe de Zn et Cu²⁺ à Cu et Ag⁺. Face au zinc, l'ion cuivre capte les électrons : oxydant. Face aux ions argent, le cuivre métal les cède : réducteur, et le fil se couvre d'argent. Oxydant ou réducteur, c'est un rôle : il dépend du partenaire.",
      },
    ],
    aRefaire: "Avec un adulte : tapisse un bol de papier d'aluminium, verse de l'eau très chaude, une cuillère de bicarbonate et une de sel, et plonge une cuillère en argent noircie qui touche l'aluminium. Elle s'éclaircit. Qui cède les électrons : l'aluminium, ou le noir de la cuillère ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis l'échange où le cuivre métal est le réducteur. Combien de ses partenaires faut-il pour capter ses électrons ? Trouve-le au curseur.",
        figure: bain({ mode: "demi" }, "Les demi-équations, les rôles et le réglage de l'échange ; l'atelier s'ouvre sur le zinc et l'ion cuivre.", [ECHANGE], { corps: "k", mode: "arreter", reglages: { echange: 2 }, mesure: { cle: "equilibre", min: 1, max: 1 } }),
        reussi: "Oui : Cu et Ag⁺. Le cuivre cède 2 électrons, chaque ion argent en capte 1 : il en faut deux. Ici, le cuivre est le réducteur, l'ion argent l'oxydant.",
        rate: "Le cuivre métal cède ses électrons à un ion qui les capte plus volontiers que lui : l'ion argent.",
      },
      {
        type: "ranger",
        consigne: "Le zinc chasse le cuivre de ses ions ; le cuivre chasse l'argent des siens. Range ces trois métaux, de celui qui cède le plus volontiers ses électrons à celui qui les cède le moins.",
        elements: [
          { id: "a", texte: "Le cuivre" },
          { id: "b", texte: "L'argent" },
          { id: "c", texte: "Le zinc" },
        ],
        ordre: ["c", "a", "b"],
        reussi: "Oui : le zinc cède au cuivre, le cuivre cède à l'argent. Le zinc est le meilleur réducteur des trois, l'argent le moins bon.",
        rate: "Celui qui chasse l'autre de ses ions est celui qui cède ses électrons.",
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : « Le cuivre est un oxydant. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste, toujours" },
          { id: "b", texte: "Faux : le cuivre est toujours un réducteur" },
          { id: "c", texte: "Cela dépend de son partenaire" },
        ],
        bonne: "c",
        relectures: {
          a: "Pas toujours. Face au zinc, l'ion cuivre capte des électrons : il est oxydant. Mais face aux ions argent, le cuivre métal en cède : il est réducteur.",
          b: "Pas toujours non plus. Face aux ions argent, le cuivre cède ses électrons : réducteur. Face au zinc, l'ion cuivre les capte : oxydant.",
          c: "Oui. L'ion cuivre est oxydant face au zinc ; le cuivre métal est réducteur face aux ions argent. Oxydant et réducteur sont des rôles, pas des étiquettes.",
        },
      },
    ],
    mots: [
      { mot: "Le réducteur", texte: "L'espèce qui cède des électrons ; elle est oxydée." },
      { mot: "L'oxydant", texte: "L'espèce qui capte des électrons ; elle est réduite." },
      { mot: "Une oxydoréduction", texte: "Un transfert d'électrons : le réducteur d'un couple les donne à l'oxydant d'un autre." },
    ],
  },

  // ---- Étape 7 (première, P4b) : les demi-équations ----------------------------------------------
  rouille7: {
    accroche: [
      "Le zinc cède deux électrons à l'ion cuivre. Zn donne Zn²⁺ + 2 e⁻ ; Cu²⁺ + 2 e⁻ donne Cu. Chaque moitié de l'échange est une demi-équation.",
      "L'aluminium, lui, cède trois électrons, quand l'ion cuivre n'en capte que deux.",
      "Comment écrire l'échange entre l'aluminium et l'ion cuivre ?",
    ],
    figure: bain({ mode: "demi" }, "Les demi-équations du zinc et de l'ion cuivre, chacune multipliée par 1 ; les électrons cédés et captés, en points ; leur somme."),
    pari: {
      reponses: [
        { id: "a", texte: "Al + Cu²⁺ donne Al³⁺ + Cu : un électron se perd en route" },
        { id: "b", texte: "2 Al + 3 Cu²⁺ donne 2 Al³⁺ + 3 Cu" },
        { id: "c", texte: "Impossible : trois et deux ne vont pas ensemble" },
      ],
      bonne: "b",
      relectures: {
        a: "Un électron ne se perd pas : ceux que cède le réducteur, l'oxydant les capte tous. 3 cédés, 2 captés : il faut multiplier. 2 Al cèdent 6 électrons, 3 Cu²⁺ en captent 6.",
        b: "Gagné. On multiplie chaque demi-équation pour que les électrons cédés égalent les électrons captés : 2 × 3 = 3 × 2 = 6. On additionne : les 6 électrons s'annulent.",
        c: "Trois et deux vont ensemble dès qu'on multiplie : 2 × 3 = 3 × 2 = 6. Deux aluminiums cèdent six électrons, trois ions cuivre les captent : 2 Al + 3 Cu²⁺ donne 2 Al³⁺ + 3 Cu.",
      },
    },
    gestes: [
      {
        bouton: "Additionner deux demi-équations",
        figure: bain({ mode: "demi" }, "Les demi-équations du zinc et de l'ion cuivre ; le curseur essaie les multiplicateurs de chacune, de 1 à 3."),
        texte: "Zinc et ion cuivre : 2 électrons cédés, 2 captés. On additionne les deux demi-équations ; les électrons, présents des deux côtés, s'annulent : Zn + Cu²⁺ donne Zn²⁺ + Cu. Glisse le curseur : 2 et 2, c'est la même équation, doublée.",
      },
      {
        bouton: "Écrire une demi-équation",
        figure: { type: "tableau", entetes: ["le pas", "le couple Al³⁺ / Al"], lignes: [["les deux espèces", "Al³⁺ et Al"], ["les atomes", "un Al de chaque côté"], ["les charges", "3 charges + : 3 e⁻"], ["la demi-équation", "Al³⁺ + 3 e⁻ ⇌ Al"]], alt: "Un tableau en quatre pas pour le couple Al³⁺ / Al : les espèces, les atomes, les charges, et la demi-équation Al³⁺ + 3 e⁻ ⇌ Al." },
        texte: "Une demi-équation se fait en trois pas : écrire l'oxydant et le réducteur du couple, équilibrer les atomes, puis les charges avec des électrons. Al³⁺ porte trois charges + : il lui faut 3 e⁻ pour devenir Al. Les couples sont donnés : on les admet.",
      },
      {
        bouton: "Avec l'argent",
        figure: bain({ mode: "demi" }, "Les demi-équations, le curseur des multiplicateurs, et un réglage de l'échange : Zn et Cu²⁺, Cu et Ag⁺, Al et Cu²⁺.", [ECHANGE]),
        texte: "Choisis Cu et Ag⁺. Le cuivre cède 2 électrons, l'ion argent n'en capte qu'un : il faut 2 Ag⁺ pour 1 Cu. Cu + 2 Ag⁺ donne Cu²⁺ + 2 Ag.",
      },
    ],
    aRefaire: "Sur une feuille, écris les demi-équations du fer (Fe²⁺ / Fe, deux électrons) et de l'argent (Ag⁺ / Ag, un électron). Par combien multiplier chacune ? Écris l'équation complète, puis vérifie : autant de charges + de chaque côté ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis l'aluminium et l'ion cuivre, et trouve les multiplicateurs qui font s'annuler les électrons.",
        figure: bain({ mode: "demi" }, "Les demi-équations et le réglage de l'échange ; l'atelier s'ouvre sur le zinc et l'ion cuivre.", [ECHANGE], { corps: "k", mode: "arreter", reglages: { echange: 3 }, mesure: { cle: "equilibre", min: 1, max: 1 } }),
        reussi: "Oui : 2 et 3. Six électrons cédés, six captés : 2 Al + 3 Cu²⁺ donne 2 Al³⁺ + 3 Cu.",
        rate: "Cherche un nombre d'électrons que 3 et 2 divisent tous les deux.",
      },
      {
        type: "nombre",
        consigne: "Al donne Al³⁺ + 3 e⁻ ; Ag⁺ + e⁻ donne Ag. Combien d'ions argent faut-il pour un atome d'aluminium ?",
        attendu: 3,
        reussi: "Oui : l'aluminium cède 3 électrons, chaque ion argent en capte 1. Al + 3 Ag⁺ donne Al³⁺ + 3 Ag.",
        rate: "Combien d'électrons l'aluminium cède-t-il, et combien un ion argent en capte-t-il ?",
        indices: {
          "1": "Un seul ion argent ne capte qu'un électron ; l'aluminium en cède trois.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève écrit : « Al + Cu²⁺ donne Al³⁺ + Cu ». Il y a un aluminium et un cuivre de chaque côté. Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : les atomes sont équilibrés" },
          { id: "b", texte: "Faux : les charges ne le sont pas, 2+ à gauche, 3+ à droite" },
          { id: "c", texte: "Faux : il manque de l'oxygène" },
        ],
        bonne: "b",
        relectures: {
          a: "Les atomes, oui ; les charges, non : 2+ à gauche, 3+ à droite. Les électrons ne s'annulent pas, 3 cédés pour 2 captés. Il faut 2 Al + 3 Cu²⁺ donne 2 Al³⁺ + 3 Cu.",
          b: "Oui. 2+ d'un côté, 3+ de l'autre : un électron manquerait. On multiplie pour avoir 6 électrons de chaque côté : 2 Al + 3 Cu²⁺ donne 2 Al³⁺ + 3 Cu, 6+ de chaque côté.",
          c: "Aucun oxygène ne participe à cet échange : seuls des électrons passent. Ce qui ne va pas, ce sont les charges, 2+ à gauche, 3+ à droite.",
        },
      },
    ],
    mots: [
      { mot: "Une demi-équation", texte: "Le don ou la prise d'électrons d'un couple : Ox + n e⁻ ⇌ Red." },
      { mot: "Équilibrer les électrons", texte: "Multiplier chaque demi-équation pour que les électrons cédés égalent les électrons captés." },
      { mot: "L'équation complète", texte: "La somme des deux demi-équations : les électrons s'y annulent, ils n'apparaissent plus." },
    ],
  },
};
