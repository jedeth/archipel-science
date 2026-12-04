/*
  ÎLE « LE CIRCUIT » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ======================================================
  Trois étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    circuit1 « La boucle »                     : fermer un circuit pour allumer une lampe ;
    circuit2 « Ça passe ou ça ne passe pas »   : trier conducteurs et isolants ;
    circuit3 « La guirlande de Noël »          : distinguer série et dérivation.

  Le fil de l'île : une pile, des fils, une ampoule. L'ampoule dit tout de suite si le
  courant passe. Tout se fait avec des PILES : jamais de prise de courant, jamais le secteur.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Les petits traits qui rayonnent autour d'une ampoule allumée, de rayon r.
function rayons(cx, cy, r) {
  return [180, 225, 270, 315, 0].map((angle) => {
    const c = Math.cos((angle * Math.PI) / 180), s = Math.sin((angle * Math.PI) / 180);
    const x = (d) => (cx + d * c).toFixed(1), y = (d) => (cy + d * s).toFixed(1);
    return `<line class="t t-accent" x1="${x(r + 6)}" y1="${y(r + 6)}" x2="${x(r + 14)}" y2="${y(r + 14)}"/>`;
  }).join("");
}

// Le montage de « La boucle » : la pile en bas, l'ampoule sur son support en haut, un fil
// rouge à gauche (de la borne + à l'ampoule) et, selon « retour », un fil bleu à droite :
//   "aucun"       : pas de second fil ;
//   "ferme"       : le second fil revient à la borne −, la boucle est fermée ;
//   "trou"        : le second fil est écarté de l'ampoule ;
//   "meme-borne"  : le second fil revient à la borne +, comme le premier.
function montage(retour, allumee, alt) {
  const memeBorne = retour === "meme-borne";
  const filBleu = {
    aucun: "",
    ferme: '<path class="t t-bleu" d="M190 106V88H250V67H185"/>',
    trou: '<path class="t t-bleu" d="M190 106V88H250V67H218"/><text class="petit rouge" x="204" y="57">un trou</text>',
    "meme-borne": '<path class="t t-bleu" d="M185 67H250V96H134V106"/>',
  }[retour];
  return {
    type: "dessin",
    vue: [320, 184],
    alt,
    svg: `
      <path class="t t-rouge" d="${memeBorne ? "M128 106V84H70V67H135" : "M130 106V88H70V67H135"}"/>
      ${filBleu}
      <rect class="q" x="110" y="122" width="100" height="50" rx="6"/>
      <rect class="gris" x="125" y="106" width="10" height="16"/>
      <rect class="gris" x="185" y="106" width="10" height="16"/>
      <text class="gras" x="130" y="141" text-anchor="middle">+</text>
      <text class="gras" x="190" y="141" text-anchor="middle">−</text>
      <text class="petit doux" x="160" y="162" text-anchor="middle">pile</text>
      <circle class="${allumee ? "jaune" : "c"}" cx="160" cy="42" r="18"/>
      ${allumee ? rayons(160, 42, 18) : ""}
      <rect class="gris" x="135" y="62" width="50" height="10"/>
      <circle class="e" cx="135" cy="67" r="3"/>
      <circle class="e" cx="185" cy="67" r="3"/>`,
  };
}

// Le banc d'essai de « Ça passe ou ça ne passe pas » : la pile à gauche, l'ampoule à droite,
// et un trou dans le fil du bas où l'on pose un objet.
//   objet : null (le trou, avec un point d'interrogation), "gomme", "regle", "trombone" ou
//           "trombone-plastique" ; nom : ce qu'on écrit sous l'objet.
function banc(objet, nom, allumee, alt) {
  const dessin = {
    gomme: '<rect class="rouge" x="126" y="142" width="68" height="16" rx="4"/>',
    regle: '<rect class="jaune" x="124" y="145" width="72" height="10"/><path class="t fin" d="M136 145v5M148 145v5M160 145v5M172 145v5M184 145v5"/>',
    trombone: '<path class="t" d="M126 150H188a6 6 0 0 0 0-11H142a4 4 0 0 0 0 7H182"/>',
    "trombone-plastique": '<path class="t t-bleu epais" d="M126 150H188a6 6 0 0 0 0-11H142a4 4 0 0 0 0 7H182"/>',
  }[objet] ?? '<text class="gras rouge" x="160" y="155" text-anchor="middle">?</text>';
  return {
    type: "dessin",
    vue: [320, 182],
    alt,
    svg: `
      <path class="t" d="M52 36V18H200V86H240"/>
      <path class="t" d="M52 128V150H126"/>
      <path class="t" d="M194 150H250V92"/>
      <rect class="q" x="30" y="44" width="44" height="84" rx="5"/>
      <rect class="gris" x="45" y="36" width="14" height="8"/>
      <text class="gras" x="52" y="63" text-anchor="middle">+</text>
      <text class="petit doux" x="52" y="92" text-anchor="middle">pile</text>
      <text class="gras" x="52" y="121" text-anchor="middle">−</text>
      <circle class="${allumee ? "jaune" : "c"}" cx="250" cy="60" r="18"/>
      ${allumee ? rayons(250, 60, 18) : ""}
      ${allumee === null ? '<text class="gras rouge" x="250" y="65" text-anchor="middle">?</text>' : ""}
      <rect class="gris" x="240" y="78" width="20" height="14"/>
      ${dessin}
      ${nom ? `<text class="gras" x="160" y="173" text-anchor="middle">${nom}</text>` : ""}`,
  };
}

// Une ampoule de guirlande : "allumee" (jaune), "eteinte" (blanche) ou "grillee" (grise, barrée de rouge).
function lampion(cx, cy, etat) {
  const classe = { allumee: "jaune", eteinte: "c", grillee: "gris" }[etat];
  const croix = etat === "grillee" ? `<path class="t t-rouge" d="M${cx - 7} ${cy - 7}L${cx + 7} ${cy + 7}M${cx + 7} ${cy - 7}L${cx - 7} ${cy + 7}"/>` : "";
  return `<circle class="${classe}" cx="${cx}" cy="${cy}" r="13"/>${croix}`;
}

// Le dessin d'une guirlande de trois ampoules et de sa pile, à poser à la hauteur y.
//   sorte : "file" (les trois ampoules sur une seule boucle) ou "chacune" (chaque ampoule a ses fils) ;
//   etats : l'état des trois ampoules, de gauche à droite ; nom : le texte écrit dessous.
function traitsDeGuirlande(sorte, etats, nom, y) {
  const xs = [100, 170, 240];
  const fils = sorte === "file"
    ? '<path class="t" d="M29 44V28H300V100H29V88"/>'
    : '<path class="t" d="M29 44V28H240M29 88V100H240M100 28V100M170 28V100M240 28V100"/>';
  const hauteur = sorte === "file" ? 28 : 64;
  return `
      <g transform="translate(0,${y})">
        ${fils}
        <rect class="q" x="14" y="44" width="30" height="44" rx="4"/>
        <text class="petit" x="29" y="59" text-anchor="middle">+</text>
        <text class="petit" x="29" y="83" text-anchor="middle">−</text>
        ${xs.map((x, rang) => lampion(x, hauteur, etats[rang])).join("")}
        <text class="gras" x="165" y="120" text-anchor="middle">${nom}</text>
      </g>`;
}

// Une figure avec une seule guirlande.
function guirlande(sorte, etats, nom, alt) {
  return { type: "dessin", vue: [320, 132], alt, svg: traitsDeGuirlande(sorte, etats, nom, 0) };
}

const TOUTES = ["allumee", "allumee", "allumee"];

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  circuit1: {
    accroche: [
      "Tu as une pile, une petite ampoule sur son support et un seul fil.",
      "Avec le fil, tu relies la borne + de la pile à l'ampoule.",
      "L'ampoule s'allume-t-elle ?",
    ],
    figure: montage("aucun", false, "Une pile avec ses deux bornes, plus et moins, et une ampoule sur son support. Un seul fil va de la borne plus à l'ampoule. L'autre côté de l'ampoule n'est relié à rien."),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : le courant va de la pile à l'ampoule par le fil" },
        { id: "b", texte: "Non : il manque un chemin pour revenir à la pile" },
        { id: "c", texte: "Oui, mais elle brille faiblement" },
      ],
      bonne: "b",
      relectures: {
        a: "On imagine souvent que le courant part de la pile et s'arrête dans l'ampoule. En fait, il doit pouvoir faire un tour complet : sans chemin de retour, rien ne circule.",
        b: "Gagné. Avec un seul fil, le chemin s'arrête à l'ampoule. Il faut un second fil pour revenir à la pile.",
        c: "Elle ne brille pas du tout. Un seul fil ne laisse passer ni un peu ni beaucoup de courant : tant qu'il n'y a pas de chemin de retour, rien ne circule.",
      },
    },
    gestes: [
      {
        bouton: "Regarder l'ampoule",
        figure: null,
        texte: "L'ampoule reste éteinte. Avec un seul fil, rien ne circule : le chemin s'arrête à l'ampoule.",
      },
      {
        bouton: "Ajouter un second fil",
        figure: montage("ferme", true, "Le même montage avec un second fil, de l'autre côté de l'ampoule à la borne moins de la pile. Le chemin fait une boucle. L'ampoule est allumée."),
        texte: "Un second fil relie l'autre côté de l'ampoule à la borne − de la pile. Le chemin fait maintenant une boucle fermée : de la pile à l'ampoule, et retour à la pile. Le courant circule, l'ampoule s'allume.",
      },
      {
        bouton: "Écarter un bout de fil",
        figure: montage("trou", false, "Le même montage, mais le second fil ne touche plus l'ampoule : il y a un trou dans la boucle. L'ampoule est éteinte."),
        texte: "On écarte un seul bout de fil. La boucle est ouverte : le courant ne circule plus du tout, et l'ampoule s'éteint. Un seul trou, et tout s'éteint.",
      },
    ],
    aRefaire: "Avec une pile plate, une ampoule de lampe de poche et deux fils, ferme la boucle : l'ampoule s'allume. Écarte un fil : elle s'éteint. Des piles seulement, jamais de prise de courant. Et ne relie jamais les deux bornes par un fil seul : la pile chauffe.",
    defis: [
      {
        type: "ranger",
        consigne: "L'ampoule est allumée : le courant fait le tour de la boucle. Range ce qu'il traverse, en partant de la pile.",
        elements: [
          { id: "a", texte: "L'ampoule" },
          { id: "b", texte: "Le fil qui revient à la pile" },
          { id: "c", texte: "La pile, d'où part le courant" },
          { id: "d", texte: "Le fil qui va vers l'ampoule" },
        ],
        ordre: ["c", "d", "a", "b"],
        reussi: "Oui : la pile, un fil, l'ampoule, l'autre fil, et retour à la pile. C'est une boucle.",
        rate: "Pas tout à fait. Suis le chemin du doigt : on part de la pile, et il faut y revenir à la fin.",
      },
      {
        type: "cocher",
        consigne: "L'ampoule est allumée. Coche tout ce qui ouvre un trou dans la boucle, et donc l'éteint.",
        elements: [
          { id: "a", texte: "Débrancher un fil de la pile" },
          { id: "b", texte: "Prendre un fil plus long" },
          { id: "c", texte: "Dévisser l'ampoule de son support" },
          { id: "d", texte: "Ouvrir un interrupteur placé dans la boucle" },
          { id: "e", texte: "Tordre un fil sans le débrancher" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. Un fil débranché, une ampoule dévissée, un interrupteur ouvert : trois façons de faire un trou. Un fil long ou tordu reste un chemin.",
        rate: "Pas tout à fait. Pour chaque idée, demande-toi : le chemin est-il coupé quelque part, ou seulement plus long ou plus tordu ?",
      },
      {
        type: "choix",
        consigne: "Cette fois, il y a bien deux fils. Mais regarde où ils sont branchés sur la pile. L'ampoule s'allume-t-elle ?",
        figure: montage("meme-borne", false, "Une pile et une ampoule reliées par deux fils. Les deux fils partent de la même borne de la pile, la borne plus. Rien n'est branché sur la borne moins."),
        reponses: [
          { id: "a", texte: "Oui : avec deux fils, ça marche toujours" },
          { id: "b", texte: "Oui, mais deux fois moins fort" },
          { id: "c", texte: "Non : les deux fils partent de la même borne" },
        ],
        bonne: "c",
        relectures: {
          a: "Ce n'est pas le nombre de fils qui compte. Suis le chemin : il part de la borne + et revient à la borne +, sans traverser la pile. La borne − n'est reliée à rien.",
          b: "Elle ne brille pas du tout. Le chemin part de la borne + et revient à la borne + : il ne traverse pas la pile, rien ne circule.",
          c: "Oui. La boucle doit partir d'une borne de la pile et revenir à l'autre. Ici les deux fils arrivent à la borne + : rien ne circule.",
        },
      },
    ],
    mots: [
      { mot: "Le circuit", texte: "Le chemin du courant : la pile, les fils, la lampe. Le courant ne circule que si ce chemin forme une boucle fermée." },
      { mot: "Circuit fermé, circuit ouvert", texte: "Fermé : la boucle est complète, de la pile à la lampe et retour à la pile. Ouvert : il y a un trou quelque part, et tout s'éteint." },
      { mot: "Les deux bornes", texte: "La pile a deux bornes, marquées + et −. La boucle part de l'une et revient à l'autre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit2: {
    accroche: [
      "Une pile, une ampoule, des fils : mais il reste un trou entre deux fils, et l'ampoule est éteinte.",
      "Tu bouches le trou tour à tour avec trois objets de ta trousse : une gomme, une règle en plastique, un trombone.",
      "Avec lequel l'ampoule s'allume-t-elle ?",
    ],
    figure: banc(null, null, false, "Une pile et une ampoule reliées par des fils. Le fil du bas est coupé : il y a un trou, marqué d'un point d'interrogation. L'ampoule est éteinte."),
    pari: {
      reponses: [
        { id: "a", texte: "Avec les trois : dès que le trou est bouché, ça passe" },
        { id: "b", texte: "Avec aucun : il faut un vrai fil" },
        { id: "c", texte: "Seulement avec le trombone" },
      ],
      bonne: "c",
      relectures: {
        a: "Boucher le trou ne suffit pas : il faut que le courant puisse traverser l'objet. La gomme et le plastique l'arrêtent. Seul le trombone, en métal, le laisse passer.",
        b: "Un fil n'a rien de magique : c'est du métal, entouré de plastique. Le trombone est en métal lui aussi : il laisse passer le courant, et l'ampoule s'allume.",
        c: "Gagné. Le trombone est en métal : il laisse passer le courant. La gomme et la règle en plastique l'arrêtent.",
      },
    },
    gestes: [
      {
        bouton: "Essayer la gomme",
        figure: banc("gomme", "la gomme", false, "La gomme est posée dans le trou, elle touche les deux fils. L'ampoule reste éteinte."),
        texte: "La gomme touche bien les deux fils, mais l'ampoule reste éteinte. Le courant ne traverse pas la gomme.",
      },
      {
        bouton: "Essayer la règle en plastique",
        figure: banc("regle", "la règle en plastique", false, "La règle en plastique est posée dans le trou, elle touche les deux fils. L'ampoule reste éteinte."),
        texte: "Même résultat : l'ampoule reste éteinte. Le courant ne traverse pas le plastique non plus.",
      },
      {
        bouton: "Essayer le trombone",
        figure: banc("trombone", "le trombone", true, "Le trombone en métal est posé dans le trou, il touche les deux fils. L'ampoule est allumée."),
        texte: "Cette fois, l'ampoule s'allume. Le trombone est en métal : le courant le traverse, et la boucle est fermée. Avec d'autres objets, on trouve la même chose : le métal laisse passer le courant, pas le plastique ni la gomme.",
      },
    ],
    aRefaire: "Avec une pile plate, une ampoule de lampe de poche et trois fils, laisse un trou dans la boucle. Bouche-le avec des objets de la maison : cuillère, clé, bouchon, élastique. Trie-les en deux tas. Des piles seulement, jamais de prise de courant.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les objets qui allument l'ampoule quand on les pose dans le trou.",
        elements: [
          { id: "a", texte: "Une cuillère en métal" },
          { id: "b", texte: "Une paille en plastique" },
          { id: "c", texte: "Une pièce de monnaie" },
          { id: "d", texte: "Une bille en verre" },
          { id: "e", texte: "Une feuille de papier d'aluminium" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. La cuillère, la pièce et l'aluminium sont en métal : le courant les traverse. Le plastique et le verre l'arrêtent.",
        rate: "Pas tout à fait. Pour chaque objet, demande-toi en quoi il est fait. Attention : l'aluminium est un métal.",
      },
      {
        type: "choix",
        consigne: "Un fil électrique est fait de cuivre, un métal, entouré d'une gaine en plastique. À quoi sert la gaine ?",
        reponses: [
          { id: "a", texte: "À faire passer plus de courant" },
          { id: "b", texte: "À garder le courant à l'intérieur du fil" },
          { id: "c", texte: "Seulement à faire joli" },
        ],
        bonne: "b",
        relectures: {
          a: "Le plastique ne laisse pas passer le courant. C'est le cuivre, à l'intérieur, qui le transporte. La gaine, elle, l'empêche de sortir par les côtés.",
          b: "Oui. Le courant passe dans le cuivre, et le plastique l'arrête sur les côtés : il ne peut pas s'échapper vers un autre fil ou vers tes doigts.",
          c: "Les couleurs aident à reconnaître les fils, mais la gaine a un vrai travail : le plastique arrête le courant, qui reste dans le cuivre.",
        },
      },
      {
        type: "choix",
        consigne: "Ce trombone-ci est en métal, mais recouvert partout d'une couche de plastique bleu. Tu le poses dans le trou. Que fait l'ampoule ?",
        figure: banc("trombone-plastique", "le trombone recouvert de plastique", null, "Un trombone bleu, recouvert de plastique, est posé dans le trou et touche les deux fils. L'ampoule porte un point d'interrogation."),
        reponses: [
          { id: "a", texte: "Elle reste éteinte : le plastique arrête le courant" },
          { id: "b", texte: "Elle s'allume : dessous, c'est du métal" },
          { id: "c", texte: "Elle s'allume : un trombone, ça marche toujours" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Les fils ne touchent que le plastique, et le plastique arrête le courant. Peu importe le métal caché dessous. Il faudrait gratter le plastique aux deux bouts.",
          b: "Il y a bien du métal dessous, mais les fils ne le touchent pas : ils touchent le plastique, qui arrête le courant. L'ampoule reste éteinte.",
          c: "Ce n'est pas le nom de l'objet qui compte, c'est la matière que les fils touchent. Ici, c'est du plastique : le courant ne passe pas.",
        },
      },
    ],
    mots: [
      { mot: "Conducteur", texte: "Une matière qui laisse passer le courant. Les métaux sont des conducteurs : le fer, le cuivre, l'aluminium." },
      { mot: "Isolant", texte: "Une matière qui arrête le courant : le plastique, le bois sec, le verre, la gomme." },
      { mot: "La matière, pas l'objet", texte: "Ce qui compte, c'est en quoi l'objet est fait. Un fil électrique a les deux : un métal conducteur dedans, un plastique isolant autour." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit3: {
    accroche: [
      "Voici deux guirlandes à piles, de trois ampoules chacune.",
      "Dans la guirlande A, les ampoules sont à la file sur un seul fil. Dans la guirlande B, chaque ampoule est reliée à la pile par ses propres fils.",
      "Dans chacune, l'ampoule du milieu grille.",
      "Que deviennent les deux autres ampoules ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 258],
      alt: "Deux guirlandes de trois ampoules allumées, avec leur pile. En haut, A : une seule boucle passe par les trois ampoules. En bas, B : chaque ampoule a son propre fil, entre deux fils communs.",
      svg: traitsDeGuirlande("file", TOUTES, "guirlande A", 0) + traitsDeGuirlande("chacune", TOUTES, "guirlande B", 126),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Dans A, elles s'éteignent. Dans B, elles restent allumées" },
        { id: "b", texte: "Dans A comme dans B, elles restent allumées" },
        { id: "c", texte: "Dans A comme dans B, elles s'éteignent" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Dans A, il n'y a qu'un chemin : l'ampoule grillée le coupe pour tout le monde. Dans B, chaque ampoule a son chemin : les deux autres ne remarquent rien.",
        b: "C'est vrai pour B, où chaque ampoule a son propre chemin. Mais dans A, il n'y a qu'un seul chemin pour les trois : l'ampoule grillée y fait un trou, et tout s'éteint.",
        c: "C'est vrai pour A, où les trois ampoules partagent un seul chemin. Mais dans B, chaque ampoule a son propre chemin vers la pile : les deux autres restent allumées.",
      },
    },
    gestes: [
      {
        bouton: "Griller une ampoule de A",
        figure: guirlande("file", ["eteinte", "grillee", "eteinte"], "guirlande A", "La guirlande A. L'ampoule du milieu est grillée, barrée d'une croix. Les deux autres sont éteintes."),
        texte: "Dans une ampoule grillée, le petit fil qui brille est cassé : c'est un trou dans le chemin. Or dans A, il n'y a qu'un seul chemin pour les trois ampoules. Un seul trou, et tout s'éteint.",
      },
      {
        bouton: "Griller une ampoule de B",
        figure: guirlande("chacune", ["allumee", "grillee", "allumee"], "guirlande B", "La guirlande B. L'ampoule du milieu est grillée, barrée d'une croix. Les deux autres sont toujours allumées."),
        texte: "Dans B, le trou ne coupe que le chemin de l'ampoule du milieu. Les deux autres ont chacune leur chemin, de la pile à la pile : elles restent allumées.",
      },
    ],
    aRefaire: "Avec une pile plate, deux ampoules de lampe de poche sur leurs supports et des fils, monte les deux ampoules à la file, puis dévisses-en une. Recommence en donnant à chacune son propre chemin. Des piles seulement, jamais de prise de courant.",
    defis: [
      {
        type: "choix",
        consigne: "Sur une voiture, un phare grille. L'autre phare continue d'éclairer. Comment les deux phares sont-ils reliés à la batterie ?",
        reponses: [
          { id: "a", texte: "À la file, sur un seul chemin" },
          { id: "b", texte: "Chacun par son propre chemin" },
          { id: "c", texte: "On ne peut pas le savoir" },
        ],
        bonne: "b",
        relectures: {
          a: "À la file, le phare grillé ferait un trou dans le seul chemin, et l'autre s'éteindrait aussi. Or il éclaire toujours.",
          b: "Oui. Si l'autre phare éclaire encore, c'est qu'il a son propre chemin, que le phare grillé ne coupe pas.",
          c: "On peut le savoir en regardant ce qui se passe : un phare grille, l'autre reste allumé. Sur un seul chemin, ce serait impossible.",
        },
      },
      {
        type: "nombre",
        consigne: "Une guirlande à piles a 10 ampoules. Chaque ampoule a son propre chemin vers la pile. Deux ampoules grillent. Combien d'ampoules restent allumées ?",
        attendu: 8,
        unite: "ampoules",
        reussi: "Oui : 10 − 2 = 8. Chaque ampoule a son chemin : seules les deux ampoules grillées s'éteignent.",
        rate: "Chaque ampoule a son propre chemin. Une ampoule grillée coupe-t-elle le chemin des autres ?",
        indices: {
          "0": "Tout s'éteindrait si les ampoules étaient à la file sur un seul chemin. Ici, chacune a le sien.",
          "10": "Deux ampoules ont grillé : celles-là ne brillent plus. Combien en reste-t-il ?",
        },
      },
      {
        type: "choix",
        consigne: "Trois ampoules à la file, sur un seul chemin. Cette fois, c'est la dernière qui grille, la plus éloignée de la borne +. Que font les deux premières ?",
        reponses: [
          { id: "a", texte: "Elles brillent : le courant les atteint avant le trou" },
          { id: "b", texte: "Elles s'éteignent : la boucle est ouverte" },
          { id: "c", texte: "Elles brillent plus fort qu'avant" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Le courant ne part pas de la pile pour s'arrêter au trou : il circule dans toute la boucle à la fois, ou pas du tout. Un trou, où qu'il soit, éteint tout.",
          b: "Oui. Peu importe où se trouve le trou : dès que la boucle est ouverte, le courant ne circule plus nulle part.",
          c: "Avec un trou dans la boucle, plus rien ne circule : aucune ampoule ne peut briller.",
        },
      },
    ],
    mots: [
      { mot: "En série", texte: "Les ampoules sont à la file sur une seule boucle. Le courant n'a qu'un chemin : une ampoule grille, tout s'éteint." },
      { mot: "En dérivation", texte: "Chaque ampoule a son propre chemin, de la pile à la pile. Une ampoule grille : les autres restent allumées." },
      { mot: "Une ampoule grillée", texte: "Son petit fil intérieur est cassé : le courant ne peut plus la traverser. C'est un trou dans le chemin." },
    ],
  },
};
