/*
  ÎLE « LE GRAND TRI » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ========================================================
  Six étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    tri1 « Solide, liquide, gaz »         : reconnaître les trois états de la matière ;
    tri2 « Le glaçon ne pèse pas moins »  : vérifier que la masse ne change pas ;
    tri3 « Où est passé le sucre ? »      : comprendre ce que veut dire dissoudre ;
    tri4 « Le café et le filtre »         : séparer un liquide de ses morceaux ;
    tri5 « L'encre qui grimpe »           : séparer les colorants d'une encre ;
    tri6 « Le verre à étages »            : ranger des liquides par densité.

  Le fil de l'île : la matière est faite de grains trop petits pour être vus. On ne les
  voit pas, mais la balance les compte, le filtre les arrête ou non, l'eau les emporte.
  Tout se passe dans une cuisine, avec de l'eau, du sucre, du sirop, de l'huile : aucun
  produit ménager, aucune flamme.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// ---- Les grains, vus de très près -------------------------------------------------------

// Des grains de matière : une liste de centres [x, y], dessinés en ronds de la même classe.
function grains(centres, classe = "p", rayon = 7) {
  return centres.map(([x, y]) => `<circle class="${classe}" cx="${x}" cy="${y}" r="${rayon}"/>`).join("");
}

// Seize grains rangés et serrés, en carré : un solide.
const RANGES = [34, 50, 66, 82].flatMap((y) => [21, 37, 53, 69].map((x) => [x, y]));
// Seize grains serrés mais en désordre, tassés au fond : un liquide.
const SERRES = [[9, 82], [25, 80], [41, 83], [57, 81], [73, 83], [16, 67], [32, 65], [48, 68], [65, 66], [81, 69], [10, 53], [26, 50], [42, 53], [58, 51], [74, 54], [34, 36]];
// Cinq grains éloignés : un gaz. Chacun a son petit trait de vitesse.
const ELOIGNES = [[14, 16], [70, 24], [40, 50], [78, 74], [18, 80]];
const VITESSES = `<path class="t fin" d="M24 22l8 5M61 19l-8-4M40 60v9M69 79l-8 5M27 75l8-4"/>`;
// Douze grains rangés, un peu moins serrés : le glaçon.
const GLACE = [44, 62, 80].flatMap((y) => [18, 36, 54, 72].map((x) => [x, y]));

// Une boîte vue de très près, posée en (x, y) : un cadre, son contenu, un nom dessous.
function boite(x, y, contenu, nom, sous = "") {
  return `<g transform="translate(${x} ${y})"><rect class="c" x="-3" y="0" width="96" height="94" rx="6"/>${contenu}</g>
      <text class="gras" x="${x + 45}" y="${y + 114}" text-anchor="middle">${nom}</text>
      ${sous === "" ? "" : `<text class="petit doux" x="${x + 45}" y="${y + 130}" text-anchor="middle">${sous}</text>`}`;
}

// Les trois boîtes côte à côte : [contenu, nom] pour chacune.
function troisBoites(boites, alt) {
  return {
    type: "dessin",
    vue: [320, 140],
    alt,
    svg: boites.map(([contenu, nom], rang) => boite(11 + rang * 104, 8, contenu, nom)).join(""),
  };
}

// ---- tri1 : le caillou et les deux seringues ----------------------------------------------

// Une seringue sans aiguille, debout, le bout bouché. « piston » : sa hauteur (60 : tiré, 95 : enfoncé).
function seringue(x, classe, piston) {
  return `<rect class="c" x="${x}" y="50" width="40" height="80" rx="3"/>
      <rect class="${classe}" x="${x + 2}" y="${piston}" width="36" height="${128 - piston}"/>
      <rect class="e" x="${x + 2}" y="${piston - 7}" width="36" height="7"/>
      <line class="t epais" x1="${x + 20}" y1="${piston - 7}" x2="${x + 20}" y2="${piston - 44}"/>
      <line class="t epais" x1="${x + 6}" y1="${piston - 44}" x2="${x + 34}" y2="${piston - 44}"/>
      <rect class="c" x="${x + 15}" y="130" width="10" height="9"/>
      <rect class="rouge" x="${x + 12}" y="139" width="16" height="6" rx="2"/>`;
}

// La table : le caillou, la seringue d'eau, la seringue d'air. « etats » : ce qu'on écrit sous chacun.
function table(pistonAir, etats, alt) {
  const avecEtats = etats.some((texte) => texte !== "");
  const sous = etats.map((texte, rang) => (texte === "" ? "" : `<text class="petit rouge" x="${[55, 150, 250][rang]}" y="183" text-anchor="middle">${texte}</text>`)).join("");
  return {
    type: "dessin",
    vue: [320, avecEtats ? 196 : 178],
    alt,
    svg: `<line class="t" x1="10" y1="146" x2="310" y2="146"/>
      <path class="gris" d="M28 146q-8-22 10-34q20-14 38 0q14 14 6 34Z"/>
      ${seringue(130, "eau", 60)}
      ${seringue(230, "c", pistonAir)}
      ${pistonAir > 60 ? '<path class="t t-rouge epais" d="M250 12v26M242 30l8 9 8-9"/>' : ""}
      <text class="gras" x="55" y="166" text-anchor="middle">le caillou</text>
      <text class="gras" x="150" y="166" text-anchor="middle">l'eau</text>
      <text class="gras" x="250" y="166" text-anchor="middle">l'air</text>
      ${sous}`,
  };
}

// ---- tri2 et tri3 : la balance de cuisine -------------------------------------------------

// La balance, ce qui est posé dessus, et ce qu'elle affiche.
function balance(dessus, affichage, alt) {
  return {
    type: "dessin",
    vue: [320, 190],
    alt,
    svg: `${dessus}
      <rect class="e" x="95" y="134" width="130" height="6" rx="2"/>
      <rect class="gris" x="85" y="140" width="150" height="38" rx="8"/>
      <rect class="c" x="122" y="149" width="76" height="20" rx="4"/>
      <text class="gras" x="160" y="164" text-anchor="middle">${affichage}</text>`,
  };
}

// Le bocal fermé, posé sur la balance.
const BOCAL = `<rect class="c" x="122" y="44" width="76" height="90" rx="8"/>
      <rect class="e" x="117" y="36" width="86" height="10" rx="3"/>
      <text class="doux" x="212" y="66">le bocal fermé</text>`;

// Le verre posé sur la balance, avec son eau.
const VERRE = `<path class="c" d="M128 52h64l-6 82h-52Z"/>
      <path class="eau" d="M131 84h58l-4 48h-50Z"/>`;

// ---- tri3 : le sucre dissous, vu de très près ---------------------------------------------

// Un liquide vu de très près : des grains d'eau serrés, en désordre, et quelques grains de sucre glissés entre eux.
function eauSucree() {
  const sucres = ["0,2", "1,7", "2,4", "3,9", "4,1", "2,10", "4,6"];
  let ronds = "";
  for (let ligne = 0; ligne < 5; ligne += 1) {
    const decale = ligne % 2 === 1;
    for (let colonne = 0; colonne < (decale ? 10 : 11); colonne += 1) {
      const x = 60 + colonne * 18 + (decale ? 9 : 0) + ((colonne * 7 + ligne * 13) % 5) - 2;
      const y = 24 + ligne * 18 + ((colonne * 11 + ligne * 5) % 5) - 2;
      ronds += `<circle class="${sucres.includes(ligne + "," + colonne) ? "rouge" : "eau"}" cx="${x}" cy="${y}" r="7.5"/>`;
    }
  }
  return ronds;
}

// ---- tri4 : le bocal d'eau boueuse, l'entonnoir et son filtre -------------------------------

// Un bocal d'eau boueuse posé en x. « repose » : la terre est tombée au fond.
function bocalBoueux(x, repose) {
  const morceaux = (centres) => grains(centres.map(([cx, cy]) => [x + cx, cy]), "e", 3);
  const dedans = repose
    ? `<rect class="eau" x="${x + 3}" y="72" width="64" height="62"/><rect class="e" x="${x + 3}" y="134" width="64" height="13" opacity="0.8"/>${morceaux([[20, 100], [48, 118], [38, 88]])}`
    : `<rect class="gris" x="${x + 3}" y="72" width="64" height="75"/>${morceaux([[15, 88], [40, 96], [55, 82], [25, 116], [50, 126], [13, 136], [36, 140], [30, 102], [58, 108]])}`;
  return `<rect class="c" x="${x}" y="50" width="70" height="100" rx="6"/>${dedans}`;
}

// L'entonnoir garni de son filtre, au-dessus d'un verre.
const ENTONNOIR = `<polygon class="c" points="186,44 274,44 238,100 222,100"/>
      <rect class="c" x="222" y="100" width="16" height="14"/>
      <polygon class="q" points="194,48 266,48 233,96 227,96"/>
      <rect class="c" x="196" y="122" width="68" height="50" rx="4"/>`;

// ---- tri5 : la bande de papier ------------------------------------------------------------

// Une bande de papier debout, posée en x. « taches » : des taches de couleur [classe, hauteur].
function bande(x, taches) {
  return `<rect class="c" x="${x}" y="14" width="44" height="150"/>`
    + taches.map(([classe, y]) => `<ellipse class="${classe}" cx="${x + 22}" cy="${y}" rx="14" ry="8"/>`).join("");
}

// La bande trempée dans son verre. « etiquettes » : les noms écrits à gauche, [texte, hauteur].
function bandeAuVerre(taches, etiquettes, alt, enPlus = "") {
  return {
    type: "dessin",
    vue: [300, 190],
    alt,
    svg: `<rect class="eau" x="122" y="150" width="116" height="20"/>
      ${bande(158, taches)}
      ${enPlus}
      <path class="t" d="M120 60v112h120v-112"/>
      ${etiquettes.map(([texte, y]) => `<text x="112" y="${y + 4}" text-anchor="end">${texte}</text>`).join("")}`,
  };
}

// ---- tri6 : le grand verre et ses étages ---------------------------------------------------

// Le grand verre. « etages » : les liquides déjà versés, parmi "sirop", "eau", "huile".
function grandVerre(etages, alt) {
  const couches = {
    sirop: `<rect class="rouge" x="102" y="118" width="86" height="36"/><text x="200" y="141">le sirop</text>`,
    eau: `<rect class="eau" x="102" y="64" width="86" height="54"/><text x="200" y="96">l'eau</text>`,
    huile: `<rect class="jaune" x="102" y="38" width="86" height="26"/><text x="200" y="56">l'huile</text>`,
  };
  return {
    type: "dessin",
    vue: [300, 176],
    alt,
    svg: `<path class="c" d="M100 20v136h90v-136"/>${etages.map((nom) => couches[nom]).join("")}`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  tri1: {
    accroche: [
      "Sur la table : un caillou, une seringue pleine d'eau et une seringue pleine d'air. Les seringues n'ont pas d'aiguille, et leur bout est bouché.",
      "Tu serres le caillou dans ta main. Puis tu pousses fort sur le piston de chaque seringue.",
      "Lequel des trois se laisse tasser dans moins de place ?",
    ],
    figure: table(60, ["", "", ""], "Sur une table, un caillou et deux seringues debout, sans aiguille, le bout bouché. L'une est pleine d'eau, l'autre pleine d'air. Les deux pistons sont tirés."),
    pari: {
      reponses: [
        { id: "a", texte: "L'eau et l'air : ils sont mous tous les deux" },
        { id: "b", texte: "L'air seulement" },
        { id: "c", texte: "Aucun des trois : la matière ne se tasse pas" },
      ],
      bonne: "b",
      relectures: {
        a: "L'eau est molle sous le doigt parce qu'elle s'écarte et coule ailleurs. Enfermée dans la seringue, elle n'a nulle part où aller : le piston ne bouge pas. Seul l'air se laisse tasser.",
        b: "Gagné. Le piston de la seringue d'air s'enfonce. Celui de la seringue d'eau reste bloqué, et le caillou ne change pas.",
        c: "Presque : le caillou et l'eau ne se tassent pas. Mais l'air, lui, se laisse serrer dans moins de place. Tu le sens quand tu bouches une pompe à vélo avec le doigt et que tu pousses.",
      },
    },
    gestes: [
      {
        bouton: "Pousser sur la seringue d'air",
        figure: table(95, ["", "", "se tasse"], "Les mêmes objets. Le piston de la seringue d'air est enfoncé à moitié : l'air occupe deux fois moins de place."),
        texte: "Le piston s'enfonce : l'air se serre dans moins de place. Plus tu pousses, plus il résiste. Si tu lâches, le piston revient en arrière tout seul.",
      },
      {
        bouton: "Pousser sur la seringue d'eau",
        figure: table(95, ["ne bouge pas", "ne bouge pas", "se tasse"], "Les mêmes objets. Le piston de la seringue d'eau n'a pas bougé. Le caillou n'a pas changé. Seul l'air s'est tassé."),
        texte: "Tu as beau pousser, le piston ne bouge pas : l'eau ne se laisse pas tasser. Le caillou non plus. Pourquoi l'air, et pas eux ?",
      },
      {
        bouton: "Regarder de très, très près",
        figure: troisBoites(
          [[grains(RANGES, "gris"), "le caillou"], [grains(SERRES, "eau"), "l'eau"], [VITESSES + grains(ELOIGNES, "q"), "l'air"]],
          "Trois boîtes vues de très près. Le caillou : des grains serrés, rangés en lignes. L'eau : des grains serrés, en désordre. L'air : quelques grains éloignés, qui filent.",
        ),
        texte: "Toute matière est faite de grains bien trop petits pour être vus. Dans un solide comme le caillou, ils sont rangés et serrés. Dans un liquide comme l'eau, serrés aussi, mais ils glissent. Dans un gaz comme l'air, ils sont éloignés : il reste de la place pour les rapprocher.",
      },
    ],
    aRefaire: "Prends deux petites bouteilles en plastique. Remplis-en une d'eau à ras bord, laisse l'autre pleine d'air, et visse bien les bouchons. Serre-les dans tes mains : laquelle s'écrase un peu, laquelle reste dure ?",
    defis: [
      {
        type: "cocher",
        consigne: "Dans la cuisine, qu'est-ce qui est liquide ? Coche tout ce qui convient.",
        elements: [
          { id: "a", texte: "L'huile" },
          { id: "b", texte: "Une fourchette en métal" },
          { id: "c", texte: "Le vinaigre" },
          { id: "d", texte: "L'air d'un ballon" },
          { id: "e", texte: "Une cuillère en bois" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. L'huile et le vinaigre coulent et prennent la forme de leur bouteille : ce sont des liquides. La fourchette et la cuillère sont des solides, l'air est un gaz.",
        rate: "Pas tout à fait. Un liquide coule et prend la forme de ce qui le contient. Lesquels peux-tu verser dans un verre ?",
      },
      {
        type: "choix",
        consigne: "Trois matières vues de très, très près. Laquelle est un liquide ?",
        figure: troisBoites(
          [[VITESSES + grains(ELOIGNES), "A"], [grains(RANGES), "B"], [grains(SERRES), "C"]],
          "Trois boîtes de grains. A : quelques grains éloignés qui filent. B : des grains serrés, rangés en lignes. C : des grains serrés, en désordre, tassés au fond.",
        ),
        reponses: [{ id: "a", texte: "La boîte A" }, { id: "b", texte: "La boîte B" }, { id: "c", texte: "La boîte C" }],
        bonne: "c",
        relectures: {
          a: "Dans la boîte A, les grains sont éloignés et filent dans tous les sens : c'est un gaz. Cherche des grains serrés, mais en désordre.",
          b: "Dans la boîte B, les grains sont serrés et bien rangés, en lignes : c'est un solide. Dans un liquide, ils sont serrés mais ils glissent, sans rester en rang.",
          c: "Oui. Les grains sont serrés, mais pas rangés : ils glissent. C'est un liquide.",
        },
      },
      {
        type: "choix",
        consigne: "Le sable sec coule entre tes doigts et prend la forme du seau, comme l'eau. Alors, le sable est-il un liquide ?",
        reponses: [
          { id: "a", texte: "Oui : il coule et il prend la forme du seau" },
          { id: "b", texte: "Non : chaque grain de sable est un petit solide" },
          { id: "c", texte: "C'est un gaz : ses grains sont séparés" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le tas qui coule, pas le sable lui-même. Regarde un seul grain : il est dur et il garde sa forme. Le sable est un tas de tout petits solides.",
          b: "Oui. Chaque grain de sable est un caillou minuscule, dur, qui garde sa forme. Attention : un grain de sable n'est pas un grain de matière. Il en contient lui-même un nombre énorme.",
          c: "Les grains de sable se touchent et restent en tas : rien à voir avec un gaz, qui s'échappe partout. Regarde un seul grain : il est dur et il garde sa forme.",
        },
      },
    ],
    mots: [
      { mot: "Solide", texte: "Un des trois états de la matière. Un solide garde sa forme : ses grains sont rangés et serrés." },
      { mot: "Liquide", texte: "Un liquide coule et prend la forme de ce qui le contient : ses grains sont serrés, mais ils glissent." },
      { mot: "Gaz", texte: "Un gaz prend toute la place qu'on lui laisse, et on peut le tasser : ses grains sont éloignés, ils filent dans tous les sens." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri2: {
    accroche: [
      "Tu enfermes trois glaçons dans un bocal, tu visses le couvercle et tu poses le tout sur la balance : 250 g.",
      "Tu laisses le bocal sur la balance, sans l'ouvrir, jusqu'à ce que les glaçons aient complètement fondu.",
      "Que marque la balance maintenant ?",
    ],
    figure: balance(
      `${BOCAL}
      <rect class="c" x="130" y="108" width="24" height="24" rx="5"/>
      <rect class="c" x="161" y="106" width="24" height="24" rx="5" transform="rotate(8 173 118)"/>
      <rect class="c" x="145" y="81" width="24" height="24" rx="5" transform="rotate(-10 157 93)"/>
      <text class="doux" x="212" y="122">3 glaçons</text>`,
      "250 g",
      "Une balance de cuisine. Dessus, un bocal fermé par un couvercle, avec trois glaçons dedans. La balance affiche 250 grammes.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Moins de 250 g : l'eau est plus légère que la glace" },
        { id: "b", texte: "Plus de 250 g : l'eau pèse plus lourd que la glace" },
        { id: "c", texte: "Toujours 250 g" },
      ],
      bonne: "c",
      relectures: {
        a: "Un glaçon paraît plus lourd parce qu'il est dur. Mais en fondant, il ne perd rien : toute sa matière est encore dans le bocal. La balance marque toujours 250 g.",
        b: "L'eau coule et s'étale au fond du bocal, mais rien n'est entré : le couvercle est vissé. La balance marque toujours 250 g.",
        c: "Gagné. Rien n'est entré dans le bocal, rien n'en est sorti. La balance marque toujours 250 g.",
      },
    },
    gestes: [
      {
        bouton: "Attendre que tout ait fondu",
        figure: balance(
          `${BOCAL}
      <rect class="eau" x="125" y="112" width="70" height="19" rx="4"/>
      <text class="doux" x="212" y="126">de l'eau</text>`,
          "250 g",
          "La même balance. Dans le bocal fermé, plus de glaçons : un fond d'eau. La balance affiche toujours 250 grammes.",
        ),
        texte: "Plus de glaçons : rien que de l'eau au fond du bocal. La balance marque toujours 250 g. Pas un gramme de plus, pas un gramme de moins.",
      },
      {
        bouton: "Regarder de très, très près",
        figure: {
          type: "dessin",
          vue: [320, 152],
          alt: "Deux boîtes vues de très près. À gauche, dans le glaçon : douze grains rangés en lignes. À droite, dans l'eau : douze grains serrés, en désordre.",
          svg: `${boite(47, 6, grains(GLACE, "eau"), "dans le glaçon", "12 grains")}
      <path class="t t-accent epais" d="M150 53h20M162 45l9 8-9 8"/>
      ${boite(183, 6, grains(SERRES.slice(0, 12), "eau"), "dans l'eau", "12 grains")}`,
        },
        texte: "Dans le glaçon, les grains de l'eau étaient rangés. Dans l'eau liquide, ils glissent. Mais ce sont les mêmes grains : compte-les. Le bocal est fermé, aucun n'est entré, aucun n'est sorti. Voilà pourquoi la balance ne change pas.",
      },
    ],
    aRefaire: "Refais-le avec la balance de la cuisine : des glaçons dans un bocal fermé, une pesée avant, une pesée après. Si de la buée se pose sur le bocal froid, essuie-la avant de peser : cette eau vient de l'air de la pièce, pas du bocal.",
    defis: [
      {
        type: "choix",
        consigne: "Une tablette de chocolat de 100 g, dans son emballage fermé, est restée au soleil. Elle est toute fondue. Combien pèse-t-elle ?",
        reponses: [{ id: "a", texte: "Moins de 100 g" }, { id: "b", texte: "100 g" }, { id: "c", texte: "Plus de 100 g" }],
        bonne: "b",
        relectures: {
          a: "Le chocolat a coulé, mais il est resté dans l'emballage. Rien n'est sorti : il pèse toujours 100 g.",
          b: "Oui. Le chocolat est devenu liquide, mais rien ne s'est ajouté ni perdu : 100 g.",
          c: "Rien n'est entré dans l'emballage. Fondu ou dur, c'est le même chocolat : 100 g.",
        },
      },
      {
        type: "nombre",
        consigne: "Un bocal vide pèse 100 g avec son couvercle. Tu y enfermes 4 glaçons de 20 g chacun. Les glaçons fondent. Que marque la balance, en grammes ?",
        attendu: 180,
        unite: "g",
        reussi: "Oui : 4 glaçons de 20 g, cela fait 80 g de glace, puis 80 g d'eau. Avec le bocal : 100 + 80 = 180 g.",
        rate: "Calcule d'abord ce que pèsent les 4 glaçons ensemble. Fondus, ils pèsent autant. N'oublie pas le bocal.",
        indices: {
          "80": "80 g, c'est l'eau des glaçons fondus. La balance porte aussi le bocal et son couvercle.",
          "100": "100 g, c'est le bocal vide. L'eau des glaçons fondus est toujours dedans, et elle pèse autant que les glaçons.",
          "120": "Il y a 4 glaçons de 20 g dans le bocal, pas un seul.",
        },
      },
      {
        type: "cocher",
        consigne: "Une bouteille d'eau en plastique, bien fermée et pas tout à fait pleine, passe la nuit au congélateur. Le matin, elle est gonflée : la glace prend plus de place que l'eau. Coche ce qui a changé.",
        elements: [
          { id: "a", texte: "La place que prend l'eau" },
          { id: "b", texte: "Ce que marque la balance" },
          { id: "c", texte: "L'état de l'eau : liquide, puis solide" },
          { id: "d", texte: "Le nombre de grains dans la bouteille" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. L'eau est devenue solide et elle prend plus de place, parce que ses grains se sont rangés autrement. Mais ce sont les mêmes grains : la balance marque le même nombre.",
        rate: "Attention au piège : plus gros ne veut pas dire plus lourd. La bouteille est restée fermée. Des grains ont-ils pu entrer ou sortir ?",
      },
    ],
    mots: [
      { mot: "La masse", texte: "Ce que mesure la balance, en grammes ou en kilogrammes. Elle dit combien il y a de matière." },
      { mot: "Changer d'état", texte: "Passer de solide à liquide, comme le glaçon qui fond, ou de liquide à solide, comme l'eau qui gèle." },
      { mot: "La masse ne change pas", texte: "Quand un glaçon fond, aucun grain ne s'ajoute ni ne se perd. Sa masse reste exactement la même." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri3: {
    accroche: [
      "Un verre vide est posé sur la balance. Tu appuies sur le bouton « zéro » : la balance ne compte plus le verre.",
      "Tu verses de l'eau : 200 g. Tu y laisses tomber un morceau de sucre : 205 g.",
      "Tu remues, puis tu retires la cuillère : on ne voit plus le sucre du tout.",
      "Que marque la balance maintenant ?",
    ],
    figure: balance(
      `${VERRE}
      <rect class="c" x="152" y="116" width="15" height="15" rx="2"/>
      <text class="doux" x="204" y="100">200 g d'eau</text>
      <text class="doux" x="204" y="128">le sucre : 5 g</text>`,
      "205 g",
      "Une balance de cuisine. Dessus, un verre d'eau avec un morceau de sucre posé au fond. La balance affiche 205 grammes.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "205 g : le sucre est toujours dans le verre" },
        { id: "b", texte: "200 g : le sucre a disparu" },
        { id: "c", texte: "Entre les deux : le sucre fondu pèse moins" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On ne voit plus le sucre, mais il est toujours dans le verre, et la balance le compte : 205 g.",
        b: "Tes yeux ne voient plus le sucre, mais la balance, elle, le compte toujours : 205 g. Il n'a pas disparu, il s'est défait en grains trop petits pour être vus.",
        c: "Le sucre n'a rien perdu en se défaisant dans l'eau. Ses 5 g sont toujours là : la balance marque 205 g.",
      },
    },
    gestes: [
      {
        bouton: "Lire la balance",
        figure: balance(
          VERRE,
          "205 g",
          "La même balance. Dans le verre, l'eau est claire, on ne voit plus de sucre. La balance affiche toujours 205 grammes.",
        ),
        texte: "L'eau est redevenue claire, on ne voit plus un seul morceau. Pourtant la balance marque toujours 205 g : les 200 g d'eau, et les 5 g de sucre. Le sucre est encore dans le verre.",
      },
      {
        bouton: "Regarder de très, très près",
        figure: {
          type: "dessin",
          vue: [300, 150],
          alt: "L'eau sucrée vue de très près : beaucoup de grains d'eau, bleus, serrés et en désordre. Quelques grains de sucre, rouges, sont dispersés entre eux.",
          svg: `<rect class="c" x="34" y="4" width="232" height="114" rx="8"/>
      ${eauSucree()}
      <circle class="eau" cx="92" cy="136" r="6"/><text x="104" y="141">eau</text>
      <circle class="rouge" cx="170" cy="136" r="6"/><text x="182" y="141">sucre</text>`,
        },
        texte: "Le morceau s'est défait en grains bien trop petits pour être vus. Ils se sont glissés partout entre les grains de l'eau. Aucun n'est sorti du verre : voilà pourquoi la balance les compte encore.",
      },
      {
        bouton: "Choisir le bon mot",
        figure: null,
        texte: "On dit que le sucre s'est dissous dans l'eau. On ne dit pas qu'il a fondu. Fondre, c'est devenir liquide quand il fait assez chaud, comme un glaçon ou du beurre : pas besoin d'eau pour cela.",
      },
    ],
    aRefaire: "Avec la balance de la cuisine : pèse un verre d'eau, pèse à part une cuillerée de sel, et additionne. Verse le sel dans l'eau, remue jusqu'à ne plus le voir, et pèse encore. Compare avec ton addition.",
    defis: [
      {
        type: "nombre",
        consigne: "Dans une casserole, 500 g d'eau froide. Tu y dissous 20 g de sel : on ne le voit plus. Combien pèse l'eau salée, en grammes ?",
        attendu: 520,
        unite: "g",
        reussi: "Oui : 500 + 20 = 520 g. Le sel ne se voit plus, mais il pèse toujours ses 20 g.",
        rate: "Le sel est-il sorti de la casserole ? Compte tout ce qu'elle contient.",
        indices: {
          "500": "500 g, c'est l'eau toute seule. Le sel ne se voit plus, mais il est toujours dans la casserole.",
          "480": "Tu as retiré le sel. Mais il est entré dans l'eau : il faut l'ajouter.",
        },
      },
      {
        type: "cocher",
        consigne: "Se dissoudre ou fondre ? Coche seulement ce qui se dissout.",
        elements: [
          { id: "a", texte: "Du sel dans l'eau des pâtes" },
          { id: "b", texte: "Un glaçon au soleil" },
          { id: "c", texte: "Du sucre dans une tisane" },
          { id: "d", texte: "Du beurre dans une poêle chaude" },
          { id: "e", texte: "De la neige dans la main" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Le sel et le sucre se défont dans un liquide : ils se dissolvent. Le glaçon, le beurre et la neige deviennent liquides avec la chaleur, sans rien d'autre : ils fondent.",
        rate: "Pour se dissoudre, il faut un liquide dans lequel se défaire. Pour fondre, il suffit qu'il fasse assez chaud. Reprends chaque ligne avec cette question.",
      },
      {
        type: "choix",
        consigne: "Deux verres pareils, deux eaux bien claires. L'un contient 200 g d'eau. Dans l'autre, on a dissous 3 morceaux de sucre de 5 g dans 200 g d'eau. Sans goûter, comment retrouver le verre sucré ?",
        reponses: [
          { id: "a", texte: "Impossible : le sucre dissous n'existe plus" },
          { id: "b", texte: "En regardant bien : on finit par voir les grains" },
          { id: "c", texte: "En les pesant : le verre sucré pèse 15 g de plus" },
        ],
        bonne: "c",
        relectures: {
          a: "Le sucre dissous existe toujours, en grains trop petits pour être vus. Et il pèse toujours autant : un instrument de la cuisine peut le trouver.",
          b: "Même avec une loupe, on ne voit rien : les grains du sucre dissous sont bien trop petits. Mais ils pèsent toujours autant. Quel instrument peut les trouver ?",
          c: "Oui. 3 morceaux de 5 g font 15 g. Le verre sucré contient 215 g, l'autre 200 g. La balance voit ce que l'œil ne voit pas.",
        },
      },
    ],
    mots: [
      { mot: "Se dissoudre", texte: "Se défaire dans un liquide en grains trop petits pour être vus. Le sucre dissous dans l'eau n'a pas disparu : il est toujours là." },
      { mot: "Fondre", texte: "Passer de solide à liquide quand il fait assez chaud, comme le glaçon. Le sucre dans l'eau ne fond pas : on dit qu'il « se dissout »." },
      { mot: "La preuve par la balance", texte: "200 g d'eau et 5 g de sucre font 205 g, avant comme après avoir remué. Rien ne s'est perdu." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri4: {
    accroche: [
      "Tu as rempli un bocal dans une flaque : l'eau est marron, pleine de terre.",
      "Dans le placard, tu trouves un filtre à café en papier. Tu le poses dans un entonnoir, au-dessus d'un verre, et tu verses l'eau boueuse dedans.",
      "Qu'est-ce qui coule dans le verre ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 186],
      alt: "À gauche, un bocal d'eau boueuse, pleine de petits morceaux de terre. À droite, un entonnoir garni d'un filtre à café, au-dessus d'un verre vide marqué d'un point d'interrogation.",
      svg: `${bocalBoueux(40, false)}
      <text class="gras" x="75" y="172" text-anchor="middle">l'eau boueuse</text>
      ${ENTONNOIR}
      <text class="gras" x="230" y="32" text-anchor="middle">le filtre à café</text>
      <text class="gras rouge" x="230" y="154" text-anchor="middle" font-size="22">?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "De l'eau aussi boueuse : la terre passe avec l'eau" },
        { id: "b", texte: "De l'eau bien plus claire" },
        { id: "c", texte: "Rien : la boue bouche le filtre" },
      ],
      bonne: "b",
      relectures: {
        a: "L'eau passe, mais pas la terre : ses morceaux sont plus gros que les trous du papier. Ils restent dans le filtre, et l'eau du verre est bien plus claire.",
        b: "Gagné. L'eau traverse le papier, la terre reste dedans.",
        c: "Le filtre ralentit quand la terre s'entasse, mais l'eau trouve son chemin à travers le papier. Elle tombe goutte à goutte dans le verre, bien plus claire.",
      },
    },
    gestes: [
      {
        bouton: "Laisser reposer le bocal",
        figure: {
          type: "dessin",
          vue: [320, 186],
          alt: "Deux fois le même bocal. Avant : l'eau est trouble partout. Une heure après : la terre forme une couche sombre au fond, l'eau du dessus est plus claire.",
          svg: `${bocalBoueux(40, false)}
      <text class="gras" x="75" y="172" text-anchor="middle">avant</text>
      <path class="t t-accent epais" d="M122 100h24M138 92l9 8-9 8"/>
      ${bocalBoueux(160, true)}
      <text class="gras" x="195" y="172" text-anchor="middle">une heure après</text>
      <text class="doux" x="238" y="145">la terre</text>`,
        },
        texte: "Avant de filtrer, tu laisses le bocal tranquille. Une heure après, les plus gros morceaux de terre sont tombés au fond. L'eau du dessus est déjà plus claire, mais encore trouble.",
      },
      {
        bouton: "Verser dans le filtre",
        figure: {
          type: "dessin",
          vue: [320, 186],
          alt: "L'entonnoir et son filtre. Des morceaux de terre sont restés dans le filtre. Des gouttes tombent dans le verre, où l'eau est claire.",
          svg: `${ENTONNOIR}
      ${grains([[214, 60], [230, 68], [246, 58], [228, 84], [238, 76], [221, 73]], "e", 3.5)}
      <rect class="eau" x="199" y="146" width="62" height="23"/>
      <circle class="eau" cx="230" cy="120" r="3.5"/>
      <circle class="eau" cx="230" cy="134" r="3.5"/>
      <text class="gras" x="176" y="74" text-anchor="end">la terre reste</text>
      <text class="gras" x="186" y="162" text-anchor="end">l'eau passe</text>`,
        },
        texte: "Tu verses doucement l'eau du dessus dans le filtre. Elle traverse le papier et tombe goutte à goutte dans le verre, bien plus claire. La terre, elle, reste dans le filtre.",
      },
      {
        bouton: "Regarder le papier de très près",
        figure: {
          type: "dessin",
          vue: [300, 156],
          alt: "Le papier du filtre vu de très près : une barrière percée de trous. Les gros morceaux de terre restent dessus. Les petits grains d'eau passent par les trous.",
          svg: `<rect class="gris" x="20" y="74" width="38" height="8"/>
      <rect class="gris" x="72" y="74" width="46" height="8"/>
      <rect class="gris" x="132" y="74" width="46" height="8"/>
      <rect class="gris" x="192" y="74" width="46" height="8"/>
      <rect class="gris" x="252" y="74" width="28" height="8"/>
      ${grains([[95, 59], [155, 57], [216, 59]], "e", 13)}
      ${grains([[40, 52], [65, 42], [125, 36], [185, 36], [245, 46], [262, 62], [65, 78], [185, 78], [125, 100], [65, 104], [245, 98], [185, 112], [100, 118], [215, 120]], "eau", 5)}
      <text class="gras" x="150" y="20" text-anchor="middle">les morceaux restent dessus</text>
      <text class="gras" x="150" y="144" text-anchor="middle">l'eau passe par les trous</text>`,
        },
        texte: "Le papier est plein de trous minuscules. L'eau s'y faufile. Les morceaux de terre, plus gros que les trous, restent dessus. Attention : claire ne veut pas dire bonne à boire. Les microbes et ce qui est dissous passent aussi.",
      },
    ],
    aRefaire: "Avec un adulte : un peu de terre dans un verre d'eau, un filtre à café posé dans une passoire, au-dessus d'un bol. Laisse reposer, puis verse doucement. Compare l'eau du bol et celle du départ. Ne la bois pas.",
    defis: [
      {
        type: "cocher",
        consigne: "Lesquels de ces objets font le travail d'un filtre : laisser passer le liquide et garder les morceaux ?",
        elements: [
          { id: "a", texte: "Une passoire à pâtes" },
          { id: "b", texte: "Une cuillère à soupe" },
          { id: "c", texte: "Un sachet de thé" },
          { id: "d", texte: "Un bol" },
          { id: "e", texte: "Une épuisette" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Tous les trois ont des trous : l'eau passe, et les pâtes, les feuilles de thé ou le poisson restent. Seule la taille des trous change.",
        rate: "Cherche les objets qui ont des trous : assez grands pour l'eau, trop petits pour ce qu'on veut garder.",
      },
      {
        type: "ranger",
        consigne: "Tu veux de l'eau claire à partir d'un seau d'eau pleine de sable. Range les gestes dans le bon ordre.",
        elements: [
          { id: "a", texte: "Verser doucement l'eau du dessus dans un filtre" },
          { id: "b", texte: "Recueillir l'eau claire sous le filtre" },
          { id: "c", texte: "Laisser reposer le seau sans le remuer" },
        ],
        ordre: ["c", "a", "b"],
        reussi: "Oui : on laisse d'abord le sable tomber au fond, puis on filtre l'eau du dessus. Le filtre a moins de travail et se bouche moins vite.",
        rate: "Qu'est-ce qui épargne du travail au filtre ? Commence par ce qui ne demande que de la patience.",
      },
      {
        type: "choix",
        consigne: "Tu verses de l'eau salée, bien claire, dans un filtre à café. Le sel y est dissous : on ne le voit pas. L'eau qui coule dans le verre est-elle encore salée ?",
        reponses: [
          { id: "a", texte: "Non : le filtre a retenu le sel" },
          { id: "b", texte: "Oui : le sel dissous passe avec l'eau" },
          { id: "c", texte: "À moitié : le filtre en garde une partie" },
        ],
        bonne: "b",
        relectures: {
          a: "Un filtre n'arrête que les morceaux plus gros que ses trous. Le sel dissous est en grains bien trop petits : ils passent avec l'eau, qui reste salée.",
          b: "Oui. Dissous, le sel est en grains bien trop petits pour être arrêtés par les trous du papier. Il passe avec l'eau. Un filtre ne trie que les morceaux.",
          c: "Le papier ne garde rien du sel : dissous, ses grains sont bien plus petits que les trous. Tout le sel passe avec l'eau.",
        },
      },
    ],
    mots: [
      { mot: "Filtrer", texte: "Séparer un liquide des morceaux solides qu'il transporte. Le liquide traverse les trous du filtre, les morceaux restent." },
      { mot: "Décanter", texte: "Laisser reposer un mélange pour que les morceaux solides tombent au fond." },
      { mot: "Ce qu'un filtre ne trie pas", texte: "Ce qui est dissous, comme le sel ou le sucre, passe à travers le filtre avec l'eau." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri5: {
    accroche: [
      "Tu as une bande de papier découpée dans un filtre à café. À deux doigts du bas, tu fais un gros point avec un feutre noir, de ceux qui partent à l'eau.",
      "Tu trempes le bas de la bande dans un fond d'eau. Le point reste au-dessus de l'eau, qui se met à grimper dans le papier.",
      "Que verra-t-on sur la bande dix minutes plus tard ?",
    ],
    figure: bandeAuVerre(
      [],
      [["le point noir", 128]],
      "Une bande de papier debout dans un verre. Son bas trempe dans un fond d'eau. Un gros point noir est dessiné sur la bande, un peu au-dessus de l'eau.",
      `<circle class="e" cx="180" cy="128" r="7"/><text x="248" y="165">l'eau</text>`,
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Plusieurs couleurs, les unes au-dessus des autres" },
        { id: "b", texte: "Une longue traînée noire" },
        { id: "c", texte: "Le même point noir : l'eau ne change rien" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. L'eau emporte l'encre vers le haut, et le noir se sépare en plusieurs couleurs.",
        b: "L'eau emporte bien l'encre vers le haut. Mais la traînée n'est pas noire : elle se défait en plusieurs couleurs, étagées sur la bande.",
        c: "Cette encre part à l'eau : en montant, l'eau l'emporte avec elle. Et le point ne reste même pas noir : il se sépare en plusieurs couleurs.",
      },
    },
    gestes: [
      {
        bouton: "Laisser l'eau grimper",
        figure: bandeAuVerre(
          [],
          [["l'eau monte", 104]],
          "La même bande. Le papier est mouillé jusqu'au-dessus du point noir, qui commence à s'étirer vers le haut. Une flèche montre que l'eau monte.",
          `<rect class="eau" x="159" y="100" width="42" height="63" opacity="0.55"/>
      <ellipse class="e" cx="180" cy="121" rx="8" ry="12" opacity="0.8"/>
      <path class="t t-bleu epais" d="M218 140v-42M210 107l8-9 8 9"/>`,
        ),
        texte: "Le papier boit l'eau, qui monte toute seule. Quand elle atteint le point noir, elle emporte l'encre avec elle, vers le haut.",
      },
      {
        bouton: "Attendre dix minutes",
        figure: bandeAuVerre(
          [["jaune", 40], ["rouge", 72], ["bleu", 104]],
          [["du jaune", 40], ["du rouge", 72], ["du bleu", 104]],
          "La même bande, dix minutes après. Le point noir a disparu. Plus haut, trois taches étagées : une bleue, une rouge au-dessus, une jaune tout en haut.",
        ),
        texte: "Le point noir a disparu. Plus haut, des taches de couleur, chacune à sa hauteur : ici du bleu, du rouge et du jaune. L'encre noire était un mélange de plusieurs colorants. D'un feutre à l'autre, les couleurs changent.",
      },
      {
        bouton: "Comprendre pourquoi",
        figure: null,
        texte: "Tous les colorants sont partis du même point, au même moment. Mais chacun grimpe à sa vitesse : celui que l'eau emporte facilement monte loin, celui qui s'accroche au papier reste en arrière. Voilà comment ils se séparent.",
      },
    ],
    aRefaire: "Avec un adulte pour les ciseaux : découpe des bandes dans un filtre à café et essaie plusieurs feutres, un par bande. Le point doit rester au-dessus de l'eau. Un feutre permanent ne donne rien : son encre ne part pas à l'eau.",
    defis: [
      {
        type: "nombre",
        consigne: "Voici la bande d'un feutre vert, dix minutes après. Combien de colorants y avait-il dans son encre ?",
        figure: bandeAuVerre(
          [["jaune", 50], ["bleu", 96]],
          [],
          "Une bande de papier dans un verre. Deux taches de couleur ont grimpé : une jaune en haut, une bleue plus bas.",
        ),
        attendu: 2,
        unite: "colorants",
        reussi: "Oui, deux : un jaune et un bleu. Mélangés dans le feutre, ils donnaient du vert.",
        rate: "Compte les taches de couleur sur la bande : chacune est un colorant.",
        indices: {
          "1": "À l'œil, le feutre n'a qu'une couleur. Mais regarde la bande : combien de taches comptes-tu ?",
          "3": "Le vert n'est plus sur la bande : il s'est séparé. Compte seulement les taches que tu vois.",
        },
      },
      {
        type: "ranger",
        consigne: "Sur cette bande, trois colorants sont partis du même point, au même moment. Range-les du plus lent au plus rapide.",
        figure: bandeAuVerre(
          [["jaune", 40], ["bleu", 84], ["rouge", 118]],
          [["le jaune", 40], ["le bleu", 84], ["le rouge", 118]],
          "Une bande de papier dans un verre. Trois taches : la jaune tout en haut, la bleue au milieu, la rouge tout en bas.",
        ),
        elements: [{ id: "a", texte: "Le jaune" }, { id: "b", texte: "Le rouge" }, { id: "c", texte: "Le bleu" }],
        ordre: ["b", "c", "a"],
        reussi: "Oui. Le rouge a très peu monté : c'est le plus lent. Le jaune est allé le plus haut : c'est le plus rapide.",
        rate: "Ils ont tous grimpé pendant le même temps. Celui qui est allé le moins loin est le plus lent.",
      },
      {
        type: "choix",
        consigne: "Deux feutres noirs, de deux marques. Voici leurs bandes. Les deux encres sont-elles les mêmes ?",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "Deux bandes de papier. Bande A : une tache jaune, une rouge, une bleue. Bande B : une tache rouge, à la même hauteur que celle de A, et une verte plus bas.",
          svg: `${bande(70, [["jaune", 40], ["rouge", 76], ["bleu", 112]])}
      ${bande(186, [["rouge", 76], ["vert", 124]])}
      <text class="gras" x="92" y="182" text-anchor="middle">feutre A</text>
      <text class="gras" x="208" y="182" text-anchor="middle">feutre B</text>`,
        },
        reponses: [
          { id: "a", texte: "Oui : noir, c'est noir" },
          { id: "b", texte: "Non : elles n'ont pas les mêmes colorants" },
          { id: "c", texte: "On ne peut pas le savoir" },
        ],
        bonne: "b",
        relectures: {
          a: "À l'œil, les deux traits sont du même noir. Mais regarde les bandes : l'une donne du jaune, du rouge et du bleu, l'autre du rouge et du vert. Ce ne sont pas les mêmes mélanges.",
          b: "Oui. L'encre A contient du jaune, du rouge et du bleu. L'encre B, du rouge et du vert. Deux noirs pareils à l'œil, deux mélanges différents.",
          c: "Les bandes le disent : l'une donne du jaune, du rouge et du bleu, l'autre du rouge et du vert. Les deux noirs ne sont pas faits des mêmes colorants.",
        },
      },
    ],
    mots: [
      { mot: "Colorant", texte: "Une matière qui donne sa couleur à une encre. Une encre en mélange souvent plusieurs." },
      { mot: "Chacun à sa vitesse", texte: "L'eau monte dans le papier et emporte les colorants. Chacun grimpe à sa vitesse : c'est ce qui les sépare." },
      { mot: "Chromatographie", texte: "Le nom savant de ce tri. Grâce à lui, on voit que le noir d'un feutre se sépare en plusieurs couleurs." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri6: {
    accroche: [
      "Trois petits verres : du sirop de grenadine, de l'eau, de l'huile.",
      "Tu vas les verser l'un après l'autre dans un grand verre, tout doucement, sans remuer.",
      "Que verra-t-on dans le grand verre ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 180],
      alt: "Trois petits verres : du sirop rouge, de l'eau, de l'huile jaune. À droite, un grand verre vide, marqué d'un point d'interrogation.",
      svg: `<rect class="c" x="16" y="62" width="46" height="62" rx="4"/><rect class="rouge" x="19" y="84" width="40" height="37"/>
      <rect class="c" x="76" y="62" width="46" height="62" rx="4"/><rect class="eau" x="79" y="84" width="40" height="37"/>
      <rect class="c" x="136" y="62" width="46" height="62" rx="4"/><rect class="jaune" x="139" y="84" width="40" height="37"/>
      <text x="39" y="144" text-anchor="middle">le sirop</text>
      <text x="99" y="144" text-anchor="middle">l'eau</text>
      <text x="159" y="144" text-anchor="middle">l'huile</text>
      <path class="c" d="M222 26v126h72v-126"/>
      <text class="gras rouge" x="258" y="102" text-anchor="middle" font-size="26">?</text>
      <text class="gras" x="258" y="170" text-anchor="middle">le grand verre</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un seul liquide rose : tout se mélange" },
        { id: "b", texte: "L'huile au fond : elle est plus épaisse que l'eau" },
        { id: "c", texte: "Trois étages : le sirop, l'eau, puis l'huile en haut" },
      ],
      bonne: "c",
      relectures: {
        a: "Si tu remuais, le sirop et l'eau se mélangeraient. Mais versés tout doucement, les liquides restent chacun à son étage : le sirop au fond, l'eau au milieu, l'huile en haut.",
        b: "L'huile coule lentement, alors on la croit lourde. Pourtant, à volume égal, elle pèse moins que l'eau : elle reste au-dessus. C'est le sirop qui va au fond.",
        c: "Gagné. Le sirop reste au fond, l'eau se pose dessus, et l'huile flotte tout en haut.",
      },
    },
    gestes: [
      {
        bouton: "Verser le sirop, puis l'eau",
        figure: grandVerre(["sirop", "eau"], "Le grand verre, avec deux étages : le sirop rouge au fond, l'eau posée dessus."),
        texte: "Le sirop d'abord. Puis l'eau, que tu fais couler tout doucement sur le dos d'une cuillère. Elle ne descend pas dans le sirop : elle se pose dessus. Deux étages.",
      },
      {
        bouton: "Verser l'huile",
        figure: grandVerre(["sirop", "eau", "huile"], "Le grand verre, avec trois étages : le sirop rouge au fond, l'eau au milieu, l'huile jaune tout en haut."),
        texte: "L'huile ne descend pas non plus : elle s'étale au-dessus de l'eau. Trois étages, et tu n'as rien rangé toi-même.",
      },
      {
        bouton: "Peser la même quantité de chacun",
        figure: {
          type: "barres",
          barres: [{ nom: "Le sirop", valeur: 130, classe: "rouge" }, { nom: "L'eau", valeur: 100, classe: "eau" }, { nom: "L'huile", valeur: 92, classe: "jaune" }],
          unite: "g",
          alt: "Trois barres : ce que pèsent 100 millilitres de chaque liquide. Le sirop : 130 grammes. L'eau : 100 grammes. L'huile : 92 grammes.",
        },
        texte: "Tu pèses 100 mL de chaque liquide, dans le même petit verre. Le sirop : environ 130 g. L'eau : 100 g. L'huile : environ 92 g. Dans le grand verre, ils se sont rangés dans cet ordre : le plus lourd au fond.",
      },
    ],
    aRefaire: "Avec un adulte, et seulement avec des liquides de la cuisine qui se mangent : un fond de sirop dans un verre, puis de l'eau versée tout doucement sur le dos d'une cuillère, puis un peu d'huile. Regarde de côté. Ne le bois pas.",
    defis: [
      {
        type: "choix",
        consigne: "On a pesé 100 mL de trois liquides qui ne se mélangent pas. Versés doucement dans un même verre, lequel se place tout en haut ?",
        figure: {
          type: "tableau",
          entetes: ["Liquide", "100 mL pèsent"],
          lignes: [["A", "115 g"], ["B", "88 g"], ["C", "100 g"]],
          alt: "Un tableau : 100 millilitres du liquide A pèsent 115 grammes, du liquide B 88 grammes, du liquide C 100 grammes.",
        },
        reponses: [{ id: "a", texte: "Le liquide A" }, { id: "b", texte: "Le liquide B" }, { id: "c", texte: "Le liquide C" }],
        bonne: "b",
        relectures: {
          a: "A est le plus lourd des trois, à volume égal : il va au fond. Tout en haut, on trouve le plus léger.",
          b: "Oui. À volume égal, B est le plus léger : il se place au-dessus des deux autres.",
          c: "C pèse moins que A, mais plus que B : il se place au milieu. Tout en haut, on trouve le plus léger.",
        },
      },
      {
        type: "ranger",
        consigne: "Voici à peu près ce que pèsent 100 mL de quatre liquides. Range-les du fond du verre jusqu'en haut.",
        elements: [
          { id: "a", texte: "L'huile : 92 g" },
          { id: "b", texte: "Le miel : 140 g" },
          { id: "c", texte: "L'eau : 100 g" },
          { id: "d", texte: "Le sirop : 130 g" },
        ],
        ordre: ["b", "d", "c", "a"],
        reussi: "Oui : le miel, le sirop, l'eau, puis l'huile. Du plus lourd au plus léger, à volume égal.",
        rate: "Le plus lourd pour 100 mL va au fond, le plus léger tout en haut. Compare les quatre nombres.",
      },
      {
        type: "choix",
        consigne: "Imagine un seau avec un seul verre d'eau au fond. On y verse une bouteille entière d'huile : il y a maintenant bien plus d'huile que d'eau. Qui est au fond du seau ?",
        reponses: [
          { id: "a", texte: "L'eau, comme dans le grand verre" },
          { id: "b", texte: "L'huile : il y en a beaucoup plus" },
          { id: "c", texte: "Les deux, mélangées" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Ce n'est pas la quantité versée qui compte. À volume égal, l'eau pèse plus que l'huile : même un tout petit peu d'eau reste sous beaucoup d'huile.",
          b: "Toute cette huile pèse plus lourd que le verre d'eau, c'est vrai. Mais ce qui compte, c'est le poids à volume égal : 100 mL d'huile pèsent moins que 100 mL d'eau. L'huile reste au-dessus.",
          c: "L'eau et l'huile ne se mélangent pas. Et c'est toujours le liquide le plus lourd à volume égal qui se retrouve au fond.",
        },
      },
    ],
    mots: [
      { mot: "Dense", texte: "Un liquide est plus dense qu'un autre s'il pèse plus lourd à volume égal. Le sirop est plus dense que l'eau, et l'eau plus dense que l'huile." },
      { mot: "Le verre à étages", texte: "Versés doucement, les liquides se rangent tout seuls : le plus dense va au fond, le moins dense reste en haut." },
      { mot: "À volume égal", texte: "Pour comparer deux liquides, on en pèse la même quantité, par exemple 100 mL. La quantité versée dans le verre ne change pas l'étage." },
    ],
  },
};
