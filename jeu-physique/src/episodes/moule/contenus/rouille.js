/*
  ÎLE « LA ROUILLE ET LA PILE » : LES FICHES DES ÉTAPES DU COLLÈGE
  ================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt), écrite le 14 décembre 2026
  parce qu'elle manquait au parcours de physique-chimie de la 4e (chapitre « Les transformations
  chimiques », entre la balance de tri10 et la buée de c3) :
    rouille5 « Le feu » : ce qu'il faut pour qu'une chose brûle.

  Le fil de l'île : des réactions où quelque chose cède et quelque chose prend (le fer et le
  cuivre, les métaux et leur classement, la pile au citron, la rouille, le feu). Au collège, le
  feu se raconte sans électrons : un combustible, le dioxygène de l'air, de la chaleur. Les
  autres étapes restent en construction.

  Aucune flamme dans « à refaire » (MOULE.md, § 4) : la bougie ne brûle que dans les dessins.
  Le film du geste 1 est écrit par imageDeLaBougie(), une image par instant.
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

export const ETAPES = {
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
};
