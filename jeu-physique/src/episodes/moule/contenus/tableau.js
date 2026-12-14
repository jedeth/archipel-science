/*
  ÎLE « LE GRAND TABLEAU » : LES FICHES DES ÉTAPES DU COLLÈGE
  ===========================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt), écrite le 14 décembre 2026
  parce qu'elle manquait au parcours de physique-chimie de la 4e (chapitre « Atomes et
  molécules ») et à celui de la seconde :
    tableau3 « La réussite du chimiste » : comment le tableau a été rangé.

  Le fil de l'île : quinze éléments sur des cartes, du lithium au chlore, chacun avec sa masse et
  ses manières. Rangés par masse croissante, les manières recommencent toutes les huit cartes :
  on va à la ligne, et les cousins tombent l'un sous l'autre. Les lignes sont les périodes, les
  colonnes les familles. Les autres étapes (l'atome, son noyau, ses électrons, les ions…) restent
  en construction.

  Les masses sont celles des tables, arrondies à l'unité (au demi pour le chlore, 35,45).
  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Les quinze cartes, par masse croissante : [symbole, masse écrite].
const LIGNE_DU_LITHIUM = [["Li", "7"], ["Be", "9"], ["B", "11"], ["C", "12"], ["N", "14"], ["O", "16"], ["F", "19"], ["Ne", "20"]];
const LIGNE_DU_SODIUM = [["Na", "23"], ["Mg", "24"], ["Al", "27"], ["Si", "28"], ["P", "31"], ["S", "32"], ["Cl", "35,5"]];
// Les deux familles qu'on suit : le lithium et le sodium (en couleur de l'île), le fluor et le
// chlore (en jaune).
const COULEUR = { Li: "q", Na: "q", F: "jaune", Cl: "jaune" };

// Une carte posée sur la table : un rectangle blanc, le symbole en gras, la masse en petit.
// « x » et « y » sont le centre de la carte ; « tourne » l'incline de quelques degrés.
function carte([symbole, masse], x, y, tourne = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${tourne})"><rect class="${COULEUR[symbole] ?? "c"}" x="-22" y="-27" width="44" height="54" rx="4"/>`
    + `<text class="gras" x="0" y="-2" text-anchor="middle">${symbole}</text><text class="petit doux" x="0" y="17" text-anchor="middle">${masse}</text></g>`;
}
const trouver = (symbole) => [...LIGNE_DU_LITHIUM, ...LIGNE_DU_SODIUM].find(([s]) => s === symbole);

// La scène : neuf des quinze cartes, en vrac sur la table.
const EN_VRAC = [["Na", 40, 45, -8], ["O", 100, 62, 6], ["Li", 165, 40, -4], ["Cl", 230, 60, 10], ["C", 286, 44, -6],
  ["F", 58, 142, 5], ["Mg", 125, 150, -10], ["N", 195, 136, 4], ["S", 266, 148, -5]];
const SCENE = {
  type: "dessin",
  vue: [320, 200],
  alt: "Des cartes en vrac sur la table, chacune avec un symbole et une masse : Na 23, O 16, Li 7, Cl 35,5, C 12, F 19, Mg 24, N 14, S 32.",
  svg: EN_VRAC.map(([s, x, y, r]) => carte(trouver(s), x, y, r)).join(""),
};

// Geste 1 : les quinze cartes sur une seule ligne, par masse croissante. Deux crochets montrent
// que le sodium vient huit cartes après le lithium, le chlore huit cartes après le fluor.
const UNE_LIGNE = {
  type: "dessin",
  vue: [340, 130],
  alt: "Les quinze cartes sur une ligne, par masse : Li, Be, B, C, N, O, F, Ne, Na, Mg, Al, Si, P, S, Cl. Un crochet rouge va du lithium au sodium, un bleu du fluor au chlore : huit cartes plus loin.",
  svg: [...LIGNE_DU_LITHIUM, ...LIGNE_DU_SODIUM].map(([s], k) => `<rect class="${COULEUR[s] ?? "c"}" x="${5 + 22 * k}" y="40" width="20" height="30" rx="2"/><text class="gras petit" x="${15 + 22 * k}" y="59" text-anchor="middle">${s}</text>`).join("")
    + '<path class="t t-rouge epais" d="M15 76V84H191V76"/><text class="rouge" x="103" y="102" text-anchor="middle">8 cartes plus loin</text>'
    + '<path class="t t-bleu epais" d="M147 36V28H323V36"/><text class="bleu" x="235" y="20" text-anchor="middle">8 cartes plus loin</text>',
};

// Geste 2 : deux lignes de huit, le sodium sous le lithium.
const DEUX_LIGNES = {
  type: "dessin",
  vue: [340, 170],
  alt: "Deux lignes. En haut : Li 7, Be 9, B 11, C 12, N 14, O 16, F 19, Ne 20. En dessous : Na 23 sous Li, Mg 24, Al 27, Si 28, P 31, S 32, Cl 35,5 sous F. Les cousins sont en couleur.",
  svg: [LIGNE_DU_LITHIUM, LIGNE_DU_SODIUM].map((ligne, r) => ligne.map(([s, m], k) =>
    `<rect class="${COULEUR[s] ?? "c"}" x="${8 + 41 * k}" y="${14 + 48 * r}" width="38" height="44" rx="3"/><text class="gras" x="${27 + 41 * k}" y="${34 + 48 * r}" text-anchor="middle">${s}</text><text class="petit doux" x="${27 + 41 * k}" y="${51 + 48 * r}" text-anchor="middle">${m}</text>`).join("")).join("")
    + '<text x="10" y="134">les lignes : les périodes</text><text x="10" y="156">les colonnes : les familles</text>',
};

// Geste 3 : la silhouette du tableau d'aujourd'hui, 18 colonnes et 7 lignes, plus les deux
// lignes du bas, mises à part pour que le tableau tienne en largeur. Chaque case fait 16 points,
// tous les 17 points. Les colonnes de chaque ligne, de 1 à 18 :
const COLONNES = [[1, 18], [1, 2, ...range(13, 18)], [1, 2, ...range(13, 18)], range(1, 18), range(1, 18), [1, 2, ...range(4, 18)], [1, 2, ...range(4, 18)]];
function range(de, a) { return Array.from({ length: a - de + 1 }, (_, i) => de + i); }
function silhouette() {
  let svg = "";
  COLONNES.forEach((colonnes, r) => {
    for (const c of colonnes) {
      // Les quinze cartes (la 2e ligne, et la 3e sans l'argon, sa dernière case) en couleur ; le
      // lithium et le sodium plus foncés.
      const nosCartes = r === 1 || (r === 2 && c !== 18);
      const classe = nosCartes && c === 1 ? "p" : nosCartes ? "q" : "c";
      svg += `<rect class="${classe}" x="${7 + 17 * (c - 1)}" y="${6 + 17 * r}" width="16" height="16"/>`;
    }
  });
  // La case qui renvoie aux deux lignes du bas, dans la 6e et la 7e ligne, et ces deux lignes.
  for (const r of [5, 6]) svg += `<rect class="d" x="41" y="${6 + 17 * r}" width="16" height="16"/>`;
  for (const f of [0, 1]) for (let k = 0; k < 15; k++) svg += `<rect class="c" x="${41 + 17 * k}" y="${131 + 17 * f}" width="16" height="16"/>`;
  return svg + '<text class="rouge" x="126" y="45" text-anchor="middle">tes quinze cartes</text><text x="160" y="182" text-anchor="middle">118 cases</text>';
}
const TABLEAU_D_AUJOURD_HUI = {
  type: "dessin",
  vue: [320, 190],
  alt: "La silhouette du tableau d'aujourd'hui : 18 colonnes, 7 lignes, et deux lignes à part en bas, 118 cases. La 2e et la 3e ligne, celles de tes quinze cartes, sont en couleur.",
  svg: silhouette(),
};

export const ETAPES = {
  // ---- Étape 3 (collège, 4e et seconde) : comment le tableau a été rangé ---------------------
  tableau3: {
    accroche: [
      "Tu reçois quinze cartes en vrac, une par élément, du lithium au chlore. Sur chacune, sa masse et ses manières.",
      "Le lithium et le sodium sont des métaux qui réagissent vivement avec l'eau. Le fluor et le chlore, des gaz qui attaquent les métaux.",
      "Tu les ranges en lignes, par masse croissante. Combien de cartes par ligne pour que les cousins tombent l'un sous l'autre ?",
    ],
    figure: SCENE,
    pari: {
      reponses: [
        { id: "a", texte: "Dix, pour faire des lignes bien rondes" },
        { id: "b", texte: "Huit" },
        { id: "c", texte: "Dix-huit, comme sur l'affiche de la classe" },
      ],
      bonne: "b",
      relectures: {
        a: "Dix, c'est rond pour compter, mais les éléments ne comptent pas en dizaines. Par masse, le sodium arrive huit cartes après le lithium, le chlore huit après le fluor : avec dix par ligne, les cousins ne tombent plus l'un sous l'autre.",
        b: "Gagné. Par masse croissante, le sodium arrive huit cartes après le lithium, et le chlore huit cartes après le fluor : les manières recommencent toutes les huit cartes. Huit par ligne, et chaque cousin tombe sous l'autre.",
        c: "L'affiche a 18 colonnes parce qu'elle range aussi le fer, le cuivre, l'or : dès la quatrième ligne, dix éléments de plus s'y glissent. Pour tes quinze cartes, huit suffisent : le sodium arrive huit cartes après le lithium.",
      },
    },
    gestes: [
      {
        bouton: "Ranger par masse",
        figure: UNE_LIGNE,
        texte: "Par masse croissante : Li 7, Be 9, B 11, C 12, N 14, O 16, F 19, Ne 20, puis Na 23. Le sodium, qui a les manières du lithium, arrive huit cartes plus loin. Le chlore, cousin du fluor, aussi. Les manières recommencent toutes les huit cartes.",
      },
      {
        bouton: "Aller à la ligne",
        figure: DEUX_LIGNES,
        texte: "Va à la ligne avant le sodium : il tombe sous le lithium, le chlore sous le fluor, le soufre sous l'oxygène. Les lignes s'appellent les périodes, les colonnes les familles. C'est ainsi que Mendeleïev a rangé, en 1869, les 63 éléments connus.",
      },
      {
        bouton: "Regarder le tableau d'aujourd'hui",
        figure: TABLEAU_D_AUJOURD_HUI,
        texte: "Aujourd'hui, chaque élément a un numéro, de 1 à 118, et on range par numéro plutôt que par masse : le lithium est le 3, le sodium le 11. Le tableau a 118 cases. Tes quinze cartes en occupent deux lignes ; dès la quatrième, dix éléments de plus s'intercalent.",
      },
    ],
    aRefaire: "Comme Mendeleïev, fais un jeu de cartes : découpe aux ciseaux quinze rectangles dans une feuille, écris sur chacun un élément, du lithium au chlore, avec sa masse. Mélange-les, puis étale-les comme une réussite, par masse, en allant à la ligne au sodium. Les cousins tombent-ils l'un sous l'autre ?",
    defis: [
      {
        type: "nombre",
        consigne: "Le lithium porte le numéro 3, le sodium le 11, juste en dessous. Le potassium, leur cousin, est encore en dessous, et la ligne du sodium compte huit cases. Quel est le numéro du potassium ?",
        attendu: 19,
        reussi: "Oui : 11 + 8 = 19. Le potassium ouvre la ligne suivante, sous le sodium. Et comme ses cousins, c'est un métal qui réagit vivement avec l'eau.",
        rate: "Du lithium au sodium, l'écart est de 8 : c'est la longueur de la ligne. Fais le même saut depuis le sodium.",
        indices: {
          "18": "18, c'est la dernière case de la ligne du sodium, celle de l'argon. Le potassium ouvre la ligne suivante, une case plus loin.",
          "14": "Tu as ajouté 3, le numéro du lithium. C'est l'écart entre deux cousins qui compte : 8.",
          "27": "Tu as ajouté 16, deux lignes. Le potassium est juste sous le sodium : une ligne, 8 cases.",
        },
      },
      {
        type: "choix",
        consigne: "Le carbone fait CH₄ et l'azote NH₃. Sous le carbone, le silicium fait SiH₄. Et le phosphore, sous l'azote : quelle molécule fait-il avec l'hydrogène ?",
        reponses: [
          { id: "a", texte: "PH₄, comme son voisin le silicium" },
          { id: "b", texte: "PH₃, comme l'azote au-dessus" },
          { id: "c", texte: "PH₂, un de moins que l'azote" },
        ],
        bonne: "b",
        relectures: {
          a: "Le silicium est son voisin de ligne, pas son cousin : les manières se lisent dans la colonne. Le phosphore est sous l'azote, qui fait NH₃ : il fait PH₃.",
          b: "Oui : PH₃. Une famille, ce sont les mêmes manières : le carbone et le silicium tiennent quatre hydrogènes, l'azote et le phosphore trois, l'oxygène et le soufre deux, H₂O et H₂S.",
          c: "Rien ne change en descendant d'une case : les cousins ont les mêmes manières. L'azote tient trois hydrogènes, NH₃ ; le phosphore, juste en dessous, aussi : PH₃.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Après le chlore viennent l'argon, 40, un gaz qui ne réagit presque avec rien, comme le néon, et le potassium, 39, un métal qui réagit vivement avec l'eau, comme le sodium. Où les ranges-tu ?",
        reponses: [
          { id: "a", texte: "L'argon sous le néon, le potassium sous le sodium" },
          { id: "b", texte: "Par masse : le potassium d'abord, sous le néon" },
          { id: "c", texte: "On les met de côté : ils cassent le rangement" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Les manières comptent plus que les masses : l'argon va sous le néon, et le potassium ouvre la ligne suivante, sous le sodium. Les numéros le confirment : argon 18, potassium 19. Ranger par numéro règle tout.",
          b: "Par masse, le potassium tomberait sous le néon : un métal qui réagit avec l'eau dans la famille d'un gaz qui ne réagit presque avec rien. Les manières comptent plus que les masses : l'argon d'abord, puis le potassium.",
          c: "Une carte qui dérange ne se jette pas : c'est elle qui apprend quelque chose. Les manières comptent plus que les masses : l'argon sous le néon, le potassium sous le sodium. Leurs numéros, 18 et 19, sont dans cet ordre.",
        },
      },
    ],
    mots: [
      { mot: "La classification périodique", texte: "Le tableau des éléments, rangés par numéro. Les manières reviennent à intervalles réguliers : c'est ce que veut dire « périodique »." },
      { mot: "Une période", texte: "Une ligne du tableau. On va à la ligne quand les manières recommencent." },
      { mot: "Une famille", texte: "Une colonne du tableau : des éléments aux mêmes manières, comme le lithium, le sodium et le potassium, ou le fluor et le chlore." },
    ],
  },
};
