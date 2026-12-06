/*
  ÎLE « L'AIMANT » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ==================================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    aimant1 « Le ballon et les cheveux »  : charger un objet en le frottant ;
    aimant2 « Le dessin de la limaille »  : rendre visible le champ d'un aimant ;
    aimant3 « L'aimant cassé »            : chercher un pôle tout seul ;
    aimant4 « La Terre est un aimant »    : comprendre pourquoi la boussole indique le nord ;
    aimant5 « Le clou qui attrape »       : fabriquer un aimant avec du courant.
  Et trois étapes du collège (10 décembre 2026), jouées dans l'ATELIER DE L'AIMANT (ATELIER.md
  § 3 septies, src/ateliers/mondes/aimant.js) :
    aimant6 « L'aiguille qui sursaute »   : un courant dévie une boussole (la boussole sous le fil) ;
    aimant7 « Ça tourne »                 : le moteur électrique et son collecteur ;
    aimant8 « Bouger pour allumer »       : l'induction (l'aimant traîné vers la bobine).
  Les étapes 9 à 12 sont du lycée : pas de fiche.

  Le fil de l'île : des objets qui agissent sans se toucher. D'abord le ballon frotté, puis
  l'aimant et ce qui l'entoure, enfin le courant qui fabrique un aimant.

  SÛRETÉ : des aimants de frigo ou de tableau, une petite pile, jamais de prise. La limaille
  et l'électroaimant sont montrés par les gestes, avec un adulte ; on ne casse pas d'aimant.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// ---- aimant1 : une tête, ses cheveux, un ballon --------------------------------------
// « loin » : le ballon est écarté de la tête ; « dresses » : les cheveux se tendent vers
// lui ; « signes » : on écrit les charges, « − » sur le ballon et « + » sur les cheveux.
function teteEtBallon({ loin = false, dresses = false, signes = false }, alt) {
  const bx = loin ? 208 : 152;
  const by = loin ? 58 : 60;
  const ballon = `
        <ellipse class="p" cx="${bx}" cy="${by}" rx="32" ry="40"/>
        <polygon class="p" points="${bx},${by + 40} ${bx - 5},${by + 49} ${bx + 5},${by + 49}"/>`;
  const frotte = loin ? "" : `
        <path class="t fin" d="M196 34q9 10 0 22M208 28q12 16 0 34"/>`;
  const meches = dresses ? `
        <path class="t" d="M73 95Q76 78 86 68M87 86Q92 70 104 62M103 84Q110 68 124 60M119 89Q128 74 143 66M129 98Q140 84 156 76M136 109Q150 98 164 92"/>` : "";
  const charges = signes ? `
        <text class="blanc gras" font-size="20" x="${bx - 14}" y="${by - 8}" text-anchor="middle">−</text>
        <text class="blanc gras" font-size="20" x="${bx + 10}" y="${by + 8}" text-anchor="middle">−</text>
        <text class="blanc gras" font-size="20" x="${bx - 6}" y="${by + 28}" text-anchor="middle">−</text>
        <text class="blanc gras" font-size="15" x="82" y="107" text-anchor="middle">+</text>
        <text class="blanc gras" font-size="15" x="100" y="102" text-anchor="middle">+</text>
        <text class="blanc gras" font-size="15" x="118" y="107" text-anchor="middle">+</text>` : "";
  return {
    type: "dessin",
    vue: [300, 180],
    alt,
    svg: `
        <path class="q" d="M50 180Q100 146 150 180Z"/>
        <circle class="c" cx="100" cy="122" r="38"/>
        <circle class="e" cx="88" cy="126" r="3"/>
        <circle class="e" cx="112" cy="126" r="3"/>
        <path class="t" d="M88 140q12 9 24 0"/>
        <path class="e" d="M62 120A38 38 0 0 1 138 120Q100 96 62 120Z"/>${meches}${ballon}${frotte}${charges}`,
  };
}

// ---- aimant2 : un aimant droit et les files de limaille -----------------------------
// Le barreau, moitié rouge (N) et moitié bleue (S), au milieu d'une vue de 320 sur 200.
const BARREAU_AU_CENTRE = `
        <rect class="rouge" x="110" y="88" width="50" height="24"/>
        <rect class="bleu" x="160" y="88" width="50" height="24"/>
        <text class="blanc gras" x="135" y="105" text-anchor="middle">N</text>
        <text class="blanc gras" x="185" y="105" text-anchor="middle">S</text>`;

// Les files de grains : trois boucles au-dessus, trois au-dessous, et celles qui partent des bouts.
const FILES_DE_GRAINS = `
        <path class="d" d="M110 92C50 70 70 14 160 14S270 70 210 92M112 88C90 60 110 40 160 40S230 60 208 88M124 88C124 72 140 64 160 64S196 72 196 88"/>
        <path class="d" d="M110 108C50 130 70 186 160 186S270 130 210 108M112 112C90 140 110 160 160 160S230 140 208 112M124 112C124 128 140 136 160 136S196 128 196 112"/>
        <path class="d" d="M110 100H22M110 96C80 90 50 70 26 46M110 104C80 110 50 130 26 154M210 100H298M210 96C240 90 270 70 294 46M210 104C240 110 270 130 294 154"/>`;

// Une petite boussole posée en (cx ; cy), la pointe rouge tournée de « angle » degrés
// (0 : vers la droite, 180 : vers la gauche).
function boussole(cx, cy, angle) {
  return `
        <g transform="translate(${cx} ${cy}) rotate(${angle})">
          <circle class="c" cx="0" cy="0" r="12"/>
          <polygon class="rouge" points="0,-4 10,0 0,4"/>
          <polygon class="gris" points="0,-4 -10,0 0,4"/>
        </g>`;
}

// Une lettre dans une pastille blanche, pour désigner un endroit du dessin.
function pastille(cx, cy, lettre) {
  return `
        <circle class="c" cx="${cx}" cy="${cy}" r="10"/>
        <text class="gras" x="${cx}" y="${cy + 4.5}" text-anchor="middle">${lettre}</text>`;
}

function aimantEtLimaille(extra, alt) {
  return { type: "dessin", vue: [320, 200], alt, svg: FILES_DE_GRAINS + BARREAU_AU_CENTRE + extra };
}

// ---- aimant3 : des barreaux, entiers ou en morceaux ---------------------------------
// Un barreau de largeur « l », posé en (x ; y) : une moitié rouge N, une moitié bleue S.
function barreau(x, y, l, h = 30) {
  const m = l / 2;
  return `
        <rect class="rouge" x="${x}" y="${y}" width="${m}" height="${h}"/>
        <rect class="bleu" x="${x + m}" y="${y}" width="${m}" height="${h}"/>
        <text class="blanc gras" x="${x + m / 2}" y="${y + h / 2 + 5}" text-anchor="middle">N</text>
        <text class="blanc gras" x="${x + m + m / 2}" y="${y + h / 2 + 5}" text-anchor="middle">S</text>`;
}

// ---- aimant4 : la rose des vents, vue de dessus -------------------------------------
// Une aiguille de boussole centrée en (cx ; cy), la pointe rouge vers le haut du dessin.
function aiguille(cx, cy, t = 9) {
  return `
        <polygon class="rouge" points="${cx},${cy - t} ${cx + t / 3},${cy} ${cx - t / 3},${cy}"/>
        <polygon class="gris" points="${cx},${cy + t} ${cx + t / 3},${cy} ${cx - t / 3},${cy}"/>`;
}

function vueDeDessus(extra, alt) {
  return {
    type: "dessin",
    vue: [300, 200],
    alt,
    svg: `
        <path class="d" d="M150 30V170M62 100H238"/>
        <text class="gras" x="150" y="22" text-anchor="middle">nord</text>
        <text x="150" y="190" text-anchor="middle">sud</text>
        <text x="246" y="104">est</text>
        <text x="54" y="104" text-anchor="end">ouest</text>
        <rect class="rouge" x="138" y="55" width="24" height="45"/>
        <rect class="bleu" x="138" y="100" width="24" height="45"/>
        <text class="blanc gras" x="150" y="83" text-anchor="middle">N</text>
        <text class="blanc gras" x="150" y="128" text-anchor="middle">S</text>${extra}`,
  };
}

// ---- aimant5 : le clou, le fil enroulé, la pile, les trombones ----------------------
// « branche » : les deux bouts du fil touchent la pile, et le clou tient les trombones.
function clou(branche, alt) {
  const fil = branche
    ? `<path class="t t-rouge" d="M218 76V140H206"/>`
    : `<path class="t t-rouge" d="M218 76V102q0 10 12 12"/>`;
  const trombones = branche
    ? `<rect class="t" x="257" y="72" width="8" height="18" rx="4"/>
        <rect class="t" x="257" y="88" width="8" height="18" rx="4"/>
        <rect class="t" x="257" y="104" width="8" height="18" rx="4"/>`
    : `<rect class="t" x="226" y="162" width="18" height="8" rx="4"/>
        <rect class="t" x="250" y="162" width="18" height="8" rx="4"/>
        <rect class="t" x="274" y="162" width="18" height="8" rx="4"/>`;
  return {
    type: "dessin",
    vue: [320, 190],
    alt,
    svg: `
        <line class="t fin" x1="16" y1="172" x2="304" y2="172"/>
        <rect class="gris" x="60" y="52" width="10" height="32"/>
        <rect class="gris" x="70" y="62" width="170" height="12"/>
        <polygon class="gris" points="240,62 262,68 240,74"/>
        <path class="t t-rouge" d="M96 80l6 -24M106 80l6 -24M116 80l6 -24M126 80l6 -24M136 80l6 -24M146 80l6 -24M156 80l6 -24M166 80l6 -24M176 80l6 -24M186 80l6 -24M196 80l6 -24M206 80l6 -24"/>
        <path class="t t-rouge" d="M92 76V140H120"/>
        ${fil}
        <rect class="c" x="120" y="128" width="80" height="24" rx="4"/>
        <rect class="e" x="200" y="134" width="6" height="12"/>
        <text class="petit" x="160" y="144" text-anchor="middle">pile 1,5 V</text>
        ${trombones}`,
  };
}

// ---- L'atelier de l'aimant (aimant6 à aimant8) ------------------------------------------
// Un curseur qu'on traîne (la boussole, le courant du moteur, l'aimant), un compteur qui écrit
// les mesures : voir ATELIER.md § 3 septies et src/ateliers/mondes/aimant.js (« monde: "aimant" »).
function tableDAimants({ aimant, curseur, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "aimant", vue: [320, 280], aimant, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// La boussole (aimant6) part juste sous le fil ; le courant du moteur (aimant7) part de 0 ; l'aimant (aimant8) part du creux de la bobine.
const BOUSSOLE = { id: "b", forme: "disque", x: 190, y: 170, r: 24, classe: "c", nom: "la boussole" };
const BOUSSOLE_A_L_OUEST = { ...BOUSSOLE, x: 100 };
const COURANT = { cle: "courant", nom: "Le courant" };
const POSITION = { cle: "position", nom: "La boussole" };
const MANETTE = { id: "m", forme: "disque", x: 40, y: 254, r: 11, classe: "p", nom: "le courant" };
const COLLECTEUR = { cle: "collecteur", nom: "Le collecteur" };
const SENS = { cle: "sens", nom: "La pile" };
const AIMANT_DROIT = { id: "a", forme: "disque", x: 222, y: 150, r: 22, classe: "rouge", nom: "l'aimant" };
const SPIRES = { cle: "spires", nom: "Les spires" };
// L'alternateur (aimant8) : un aimant qui tourne devant une bobine reliée à une lampe.
const ALTERNATEUR = {
  type: "dessin",
  vue: [320, 180],
  alt: "Un aimant rond, moitié rouge moitié blanc, qui tourne sur un axe, une flèche courbe autour. À droite, une bobine de fil reliée à une lampe allumée.",
  svg: `<circle class="c" cx="90" cy="90" r="40"/>
      <path class="rouge" d="M90 50A40 40 0 0 1 90 130Z"/>
      <text class="gras blanc" x="104" y="96" text-anchor="middle">N</text>
      <text class="gras" x="76" y="96" text-anchor="middle">S</text>
      <path class="t t-accent epais" d="M40 50A64 64 0 0 1 130 32M122 24L130 32L120 38"/>
      ${[0, 1, 2, 3, 4, 5].map((k) => `<ellipse class="t" cx="${166 + k * 12}" cy="90" rx="7" ry="32"/>`).join("")}
      <path class="t" d="M166 122V156H284V118M226 58V30H284V82"/>
      <circle class="jaune" cx="284" cy="100" r="17"/>
      <text class="petit doux" x="90" y="160" text-anchor="middle">l'aimant tourne</text>
      <text class="petit doux" x="196" y="20" text-anchor="middle">la bobine</text>
      <text class="petit doux" x="284" y="174" text-anchor="middle">la lampe</text>`,
};

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  aimant1: {
    accroche: [
      "Tu frottes un ballon de baudruche sur tes cheveux secs, une dizaine de fois.",
      "Puis tu l'écartes de quelques centimètres : il ne touche plus ta tête.",
      "Que font tes cheveux ?",
    ],
    figure: teteEtBallon({}, "Un enfant frotte un ballon de baudruche sur ses cheveux."),
    pari: {
      reponses: [
        { id: "a", texte: "Ils retombent : le ballon ne les touche plus" },
        { id: "b", texte: "Ils se dressent vers le ballon" },
        { id: "c", texte: "Ils s'aplatissent, repoussés par le ballon" },
      ],
      bonne: "b",
      relectures: {
        a: "On croit souvent qu'il faut toucher pour agir. Ici, non : le ballon frotté attire tes cheveux à distance, et ils se dressent vers lui.",
        b: "Gagné. Le ballon frotté attire tes cheveux sans les toucher : ils se dressent vers lui.",
        c: "Tu as senti qu'une force agit à distance, et c'est vrai. Mais ici elle attire : le ballon et les cheveux portent des charges opposées, et les cheveux se dressent vers lui.",
      },
    },
    gestes: [
      {
        bouton: "Écarter le ballon",
        figure: teteEtBallon({ loin: true, dresses: true }, "Le ballon est écarté de la tête. Les cheveux se dressent et se tendent vers lui."),
        texte: "Tes cheveux se dressent et suivent le ballon, sans qu'il les touche. Quelque chose les tire vers lui.",
      },
      {
        bouton: "Regarder ce que le frottement a fait",
        figure: teteEtBallon({ loin: true, dresses: true, signes: true }, "Le même dessin, avec des signes moins sur le ballon et des signes plus sur les cheveux."),
        texte: "En frottant, de minuscules charges électriques ont quitté tes cheveux pour le ballon. Le ballon en a en trop : on le note « − ». Tes cheveux en manquent : on les note « + ». Deux objets chargés de façon opposée s'attirent.",
      },
      {
        bouton: "Regarder les cheveux entre eux",
        figure: null,
        texte: "Tes cheveux portent tous la même charge, « + ». Deux objets chargés de la même façon se repoussent : tes cheveux s'écartent les uns des autres, en éventail.",
      },
    ],
    aRefaire: "Frotte un ballon sur tes cheveux secs ou sur un pull en laine, puis pose-le contre un mur : il y reste collé un moment. Par temps sec, cela marche mieux.",
    defis: [
      {
        type: "choix",
        consigne: "On frotte un ballon sur un pull en laine. Le tableau dit la charge de chacun après le frottement. On approche le ballon du pull. Que se passe-t-il ?",
        figure: {
          type: "tableau",
          entetes: ["Objet", "Charge"],
          lignes: [["Le ballon", "−"], ["Le pull en laine", "+"]],
          alt: "Un tableau : le ballon porte la charge moins, le pull en laine porte la charge plus.",
        },
        reponses: [
          { id: "a", texte: "Le ballon se colle au pull" },
          { id: "b", texte: "Le pull repousse le ballon" },
          { id: "c", texte: "Rien du tout" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. « − » et « + » : des charges opposées, qui s'attirent.",
          b: "Ils se repousseraient s'ils portaient la même charge. Regarde le tableau : l'un est « − », l'autre « + ».",
          c: "Le frottement a tout changé : le ballon et le pull sont chargés maintenant. Regarde leurs signes dans le tableau.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tous les cas où un objet se charge parce qu'on le frotte.",
        elements: [
          { id: "a", texte: "Un peigne en plastique passé dans des cheveux secs" },
          { id: "b", texte: "Une lampe de poche qu'on allume" },
          { id: "c", texte: "Une règle en plastique frottée sur un pull" },
          { id: "d", texte: "Un aimant qu'on colle sur le frigo" },
          { id: "e", texte: "Un pull qui crépite quand on l'enlève" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Le peigne, la règle et le pull se chargent par frottement. La lampe marche avec une pile, et l'aimant attire sans qu'on le frotte.",
        rate: "Pas tout à fait. Garde seulement les objets que l'on frotte contre autre chose. Une pile ou un aimant, c'est une autre histoire.",
      },
      {
        type: "choix",
        consigne: "On frotte deux ballons sur le même pull, puis on les pend côte à côte. Ils portent tous les deux la charge « − ». Que font-ils ?",
        figure: {
          type: "dessin",
          vue: [300, 172],
          alt: "Deux ballons pendus côte à côte à une barre, chacun marqué de signes moins. Un point d'interrogation entre eux.",
          svg: `
        <line class="t epais" x1="50" y1="14" x2="250" y2="14"/>
        <line class="t fin" x1="112" y1="14" x2="112" y2="64"/>
        <line class="t fin" x1="188" y1="14" x2="188" y2="64"/>
        <polygon class="p" points="112,72 107,63 117,63"/>
        <polygon class="p" points="188,72 183,63 193,63"/>
        <ellipse class="p" cx="112" cy="108" rx="28" ry="36"/>
        <ellipse class="p" cx="188" cy="108" rx="28" ry="36"/>
        <text class="blanc gras" font-size="20" x="104" y="104" text-anchor="middle">−</text>
        <text class="blanc gras" font-size="20" x="120" y="126" text-anchor="middle">−</text>
        <text class="blanc gras" font-size="20" x="180" y="104" text-anchor="middle">−</text>
        <text class="blanc gras" font-size="20" x="196" y="126" text-anchor="middle">−</text>
        <text class="gras rouge" font-size="20" x="150" y="114" text-anchor="middle">?</text>`,
        },
        reponses: [
          { id: "a", texte: "Ils se collent l'un à l'autre" },
          { id: "b", texte: "Ils s'écartent l'un de l'autre" },
          { id: "c", texte: "Ils pendent tout droit, comme avant" },
        ],
        bonne: "b",
        relectures: {
          a: "Chargé ne veut pas dire « qui attire tout ». Ces deux ballons portent la même charge, « − » et « − » : ils se repoussent.",
          b: "Oui. La même charge des deux côtés : ils se repoussent et s'écartent. Seules les charges opposées s'attirent.",
          c: "Ils ont été frottés : ils sont chargés tous les deux, et de la même façon. Deux objets de même charge se repoussent.",
        },
      },
    ],
    mots: [
      { mot: "Électricité statique", texte: "Des charges électriques qui restent sur un objet au lieu de circuler dans un fil. On charge un objet en le frottant contre un autre." },
      { mot: "Charges « + » et « − »", texte: "Il y a deux sortes de charges. En frottant, des charges « − » passent d'un objet à l'autre : celui qui les reçoit devient « − », celui qui les perd devient « + »." },
      { mot: "Attirer, repousser", texte: "Deux objets chargés de façon opposée s'attirent. Deux objets chargés de la même façon se repoussent." },
    ],
  },

  // -------------------------------------------------------------------------------------
  aimant2: {
    accroche: [
      "Un aimant droit est caché sous une feuille de papier.",
      "Un adulte saupoudre sur la feuille de la limaille de fer, une fine poussière de fer, puis tapote la feuille du doigt.",
      "Quel dessin la limaille va-t-elle former ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 200],
      alt: "Une feuille de papier vue de dessus. On devine l'aimant dessous. Des grains de limaille sont éparpillés en désordre.",
      svg: `
        <rect class="c" x="14" y="12" width="292" height="176" rx="4"/>
        <rect class="rouge" x="110" y="88" width="50" height="24" opacity="0.35"/>
        <rect class="bleu" x="160" y="88" width="50" height="24" opacity="0.35"/>
        <path class="t fin" d="M40 34l5 3M70 28l-3 5M98 40l6 0M130 30l2 6M165 36l-5 3M200 28l5 2M236 38l-2 6M270 30l5 -3M50 70l3 -5M82 64l-6 2M250 66l4 4M280 76l-5 3M44 104l6 1M76 112l-3 -5M246 108l5 -2M282 114l-2 6M52 140l4 4M88 150l-6 1M120 142l3 5M158 152l-5 -3M196 144l6 1M232 150l-3 5M268 142l5 3M60 170l5 -2M110 172l-4 -4M170 174l6 0M220 170l-3 -5M276 168l4 3M100 76l4 -4M214 78l-5 -3M150 72l5 2M180 126l-4 3M136 124l5 2M90 96l-5 2M228 94l4 4"/>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Deux tas, un sur chaque bout de l'aimant" },
        { id: "b", texte: "Aucun dessin : le papier arrête l'aimant" },
        { id: "c", texte: "Des lignes courbes, d'un bout de l'aimant à l'autre" },
      ],
      bonne: "c",
      relectures: {
        a: "Les grains sont bien plus serrés près des deux bouts, tu as raison. Mais ils ne s'y entassent pas tous : ils dessinent des lignes courbes qui relient un bout à l'autre.",
        b: "L'aimant agit à travers le papier, comme un aimant de frigo qui tient une feuille. Les grains le sentent et se rangent en lignes courbes.",
        c: "Gagné. Les grains se rangent en lignes courbes, d'un bout de l'aimant à l'autre.",
      },
    },
    gestes: [
      {
        bouton: "Saupoudrer et tapoter",
        figure: aimantEtLimaille("", "L'aimant droit, un bout N et un bout S. Autour de lui, la limaille dessine des lignes courbes qui vont d'un bout à l'autre, serrées près des bouts."),
        texte: "Les grains ne restent pas en désordre. Ils se rangent en files courbes, qui partent d'un bout de l'aimant et rejoignent l'autre. Près des deux bouts, les files sont serrées.",
      },
      {
        bouton: "Poser trois petites boussoles",
        figure: aimantEtLimaille(boussole(160, 40, 0) + boussole(52, 100, 180) + boussole(268, 100, 180), "Le même dessin avec trois petites boussoles. Chaque aiguille est couchée le long de la ligne de limaille qui passe sous elle."),
        texte: "Chaque aiguille se couche le long de la file de grains qui passe sous elle. Un grain de limaille fait pareil : c'est une minuscule aiguille de fer, que l'aimant oriente.",
      },
      {
        bouton: "Enlever la limaille",
        figure: null,
        texte: "Le dessin part avec les grains. Mais ce qui les rangeait est toujours là, tout autour de l'aimant, invisible. La limaille ne l'a pas fabriqué : elle l'a seulement montré.",
      },
    ],
    aRefaire: "Sans limaille : pends un trombone à un fil et approche-le doucement d'un aimant de frigo ou de tableau. Cherche à quelle distance le trombone commence à bouger, de chaque côté de l'aimant. Ne mets jamais un aimant à la bouche.",
    defis: [
      {
        type: "choix",
        consigne: "Sous la feuille, on tourne l'aimant d'un quart de tour, puis on tapote de nouveau. Que fait le dessin de limaille ?",
        reponses: [
          { id: "a", texte: "Il tourne lui aussi d'un quart de tour" },
          { id: "b", texte: "Il ne change pas : les grains sont déjà rangés" },
          { id: "c", texte: "Il se brouille pour de bon" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Le dessin suit l'aimant : ce sont ses lignes à lui, pas celles des grains.",
          b: "Les grains ne gardent pas leur place tout seuls. Dès qu'on tapote, l'aimant les range de nouveau autour de lui, là où il est maintenant.",
          c: "Les grains se brouillent un instant, puis l'aimant les range de nouveau. Le dessin revient, tourné comme lui.",
        },
      },
      {
        type: "ranger",
        consigne: "Là où les files de grains sont serrées, l'aimant agit fort. Range ces trois endroits, de celui où l'aimant agit le plus fort à celui où il agit le moins.",
        figure: aimantEtLimaille(pastille(88, 100, "A") + pastille(160, 40, "B") + pastille(284, 178, "C"), "L'aimant et ses lignes de limaille. L'endroit A touche presque un bout de l'aimant, B est au-dessus du milieu, C est dans un coin, loin de tout."),
        elements: [
          { id: "c", texte: "L'endroit C" },
          { id: "a", texte: "L'endroit A" },
          { id: "b", texte: "L'endroit B" },
        ],
        ordre: ["a", "b", "c"],
        reussi: "Oui : A, tout près d'un bout, puis B, puis C. Plus on s'éloigne de l'aimant, plus les files s'espacent, et moins il agit.",
        rate: "Regarde les files autour de chaque lettre : sont-elles serrées, espacées, ou absentes ?",
      },
      {
        type: "choix",
        consigne: "On enlève toute la limaille. Puis on pose une petite boussole sur la feuille propre, près de l'aimant caché. Que fait son aiguille ?",
        reponses: [
          { id: "a", texte: "Rien : sans limaille, il n'y a plus de lignes" },
          { id: "b", texte: "Elle se tourne, guidée par l'aimant" },
          { id: "c", texte: "Elle tourne sans jamais s'arrêter" },
        ],
        bonne: "b",
        relectures: {
          a: "Les lignes ne viennent pas de la limaille. L'aimant agit autour de lui même quand rien ne le montre : l'aiguille se tourne.",
          b: "Oui. Avec ou sans limaille, l'aimant agit tout autour de lui. L'aiguille se place comme le faisaient les grains à cet endroit.",
          c: "Elle tourne, puis s'arrête : l'aimant lui donne une direction, comme il en donnait une à chaque grain.",
        },
      },
    ],
    mots: [
      { mot: "Champ magnétique", texte: "Ce qui entoure un aimant et agit à distance sur le fer et sur les autres aimants. On ne le voit pas, mais il est là." },
      { mot: "Lignes de champ", texte: "Les courbes que dessine la limaille de fer. Elles vont d'un pôle de l'aimant à l'autre." },
      { mot: "Les pôles", texte: "Les deux bouts d'un aimant, là où il agit le plus fort. L'un s'appelle nord, l'autre sud." },
    ],
  },

  // -------------------------------------------------------------------------------------
  aimant3: {
    accroche: [
      "Un aimant droit a un bout rouge marqué N, pour nord, et un bout bleu marqué S, pour sud.",
      "Il tombe et se casse en deux, juste au milieu. Tu ramasses le morceau rouge.",
      "Qu'as-tu dans la main ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "En haut, l'aimant entier : une moitié rouge marquée N, une moitié bleue marquée S. En bas, les deux morceaux séparés, avec un point d'interrogation sur chaque cassure.",
      svg: `${barreau(70, 20, 160)}
        <polygon class="rouge" points="44,104 124,104 130,112 122,119 130,127 124,134 44,134"/>
        <polygon class="bleu" points="176,104 256,104 256,134 176,134 182,127 174,119 182,112"/>
        <text class="blanc gras" x="62" y="124" text-anchor="middle">N</text>
        <text class="blanc gras" x="108" y="124" text-anchor="middle">?</text>
        <text class="blanc gras" x="196" y="124" text-anchor="middle">?</text>
        <text class="blanc gras" x="238" y="124" text-anchor="middle">S</text>
        <text class="petit doux" x="86" y="154" text-anchor="middle">le morceau ramassé</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un aimant complet, avec un nord et un sud" },
        { id: "b", texte: "Un pôle nord tout seul" },
        { id: "c", texte: "Un bout de métal qui n'attire plus rien" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le morceau rouge est un aimant complet : sa cassure est devenue un pôle sud.",
        b: "C'est ce qu'on attend : le rouge était le côté nord. Mais la cassure est devenue un pôle sud. Ton morceau a ses deux pôles, comme l'aimant entier.",
        c: "Casser un aimant ne l'éteint pas. Chaque morceau attire encore, et chacun a ses deux pôles.",
      },
    },
    gestes: [
      {
        bouton: "Tester le bout cassé",
        figure: {
          type: "dessin",
          vue: [300, 110],
          alt: "À gauche, le morceau ramassé : N puis S, le S du côté de la cassure. À droite, un autre aimant présente son pôle N. Deux petites flèches montrent qu'ils s'attirent.",
          svg: `${barreau(26, 30, 100)}${barreau(174, 30, 100)}
        <path class="t t-vert" d="M132 45h12M144 45l-5 -4M144 45l-5 4M168 45h-12M156 45l5 -4M156 45l5 4"/>
        <text class="petit doux" x="76" y="82" text-anchor="middle">le morceau ramassé</text>
        <text class="petit doux" x="224" y="82" text-anchor="middle">un autre aimant</text>
        <text class="petit vert" x="150" y="100" text-anchor="middle">ils s'attirent</text>`,
        },
        texte: "On approche le bout cassé du pôle nord d'un autre aimant : ils se collent. Or deux pôles nord se repoussent, alors qu'un nord et un sud s'attirent. Le bout cassé est donc un pôle sud, tout neuf.",
      },
      {
        bouton: "Regarder l'autre morceau",
        figure: {
          type: "dessin",
          vue: [300, 90],
          alt: "Les deux morceaux côte à côte. Chacun a une moitié rouge N et une moitié bleue S.",
          svg: `${barreau(36, 26, 100)}${barreau(164, 26, 100)}
        <text class="petit doux" x="150" y="78" text-anchor="middle">deux aimants complets</text>`,
        },
        texte: "L'autre morceau a gagné un pôle nord sur sa cassure. Un aimant cassé en deux donne deux aimants complets, plus petits.",
      },
      {
        bouton: "Casser encore",
        figure: {
          type: "dessin",
          vue: [300, 80],
          alt: "Quatre petits aimants en ligne. Chacun a une moitié rouge N et une moitié bleue S.",
          svg: `${barreau(12, 24, 60)}${barreau(84, 24, 60)}${barreau(156, 24, 60)}${barreau(228, 24, 60)}`,
        },
        texte: "On casse chaque morceau en deux. Quatre morceaux, quatre aimants complets : quatre nord, quatre sud. Jamais un nord tout seul, jamais un sud tout seul.",
      },
    ],
    aRefaire: "Ne casse pas d'aimant : les éclats coupent. Fais l'inverse : colle deux aimants de tableau l'un sur l'autre. Ils se comportent comme un seul aimant, plus épais. Sépare-les : tu as de nouveau deux aimants complets.",
    defis: [
      {
        type: "nombre",
        consigne: "On coupe un aimant droit en 3 morceaux. Combien de pôles nord compte-t-on en tout ?",
        attendu: 3,
        unite: "pôles nord",
        reussi: "Oui : trois morceaux, trois aimants complets, donc trois pôles nord. Et trois pôles sud.",
        rate: "Chaque morceau est un aimant complet. Compte un pôle nord par morceau.",
        indices: {
          "1": "Un seul pôle nord, c'était avant de couper. Maintenant chaque morceau a le sien.",
          "6": "6, c'est le nombre de pôles en tout. La question porte seulement sur les pôles nord : un par morceau.",
        },
      },
      {
        type: "choix",
        consigne: "Voici un aimant coupé en deux. Deux lettres manquent, de chaque côté de la coupure. Lesquelles ?",
        figure: {
          type: "dessin",
          vue: [300, 100],
          alt: "Deux morceaux d'aimant. Le morceau 1 porte N à gauche et un point d'interrogation à droite. Le morceau 2 porte un point d'interrogation à gauche et S à droite.",
          svg: `
        <rect class="rouge" x="36" y="24" width="50" height="30"/>
        <rect class="c" x="86" y="24" width="50" height="30"/>
        <rect class="c" x="164" y="24" width="50" height="30"/>
        <rect class="bleu" x="214" y="24" width="50" height="30"/>
        <text class="blanc gras" x="61" y="44" text-anchor="middle">N</text>
        <text class="gras rouge" x="111" y="44" text-anchor="middle">?</text>
        <text class="gras rouge" x="189" y="44" text-anchor="middle">?</text>
        <text class="blanc gras" x="239" y="44" text-anchor="middle">S</text>
        <text class="petit doux" x="86" y="76" text-anchor="middle">morceau 1</text>
        <text class="petit doux" x="214" y="76" text-anchor="middle">morceau 2</text>`,
        },
        reponses: [
          { id: "a", texte: "S sur le morceau 1, N sur le morceau 2" },
          { id: "b", texte: "N sur le morceau 1, S sur le morceau 2" },
          { id: "c", texte: "Aucune : une coupure n'a pas de pôle" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Le morceau 1 a déjà son N : il lui faut un S. Le morceau 2 a déjà son S : il lui faut un N.",
          b: "Le morceau 1 aurait alors deux pôles nord et aucun sud. Chaque morceau doit avoir un nord et un sud.",
          c: "Chaque morceau est un aimant complet : il a deux pôles. Celui qui manque est du côté de la coupure.",
        },
      },
      {
        type: "cocher",
        consigne: "On découpe des aimants, encore et encore. Coche ce qu'on peut vraiment obtenir.",
        elements: [
          { id: "a", texte: "Un aimant plus petit, avec un nord et un sud" },
          { id: "b", texte: "Un pôle nord tout seul" },
          { id: "c", texte: "Deux aimants complets" },
          { id: "d", texte: "Un morceau qui a deux pôles sud et aucun nord" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. On a beau couper, chaque morceau garde un nord et un sud. On n'obtient jamais un pôle tout seul.",
        rate: "Souviens-toi : chaque morceau, même minuscule, est un aimant complet, avec ses deux pôles différents.",
      },
    ],
    mots: [
      { mot: "Pôle nord, pôle sud", texte: "Les deux bouts d'un aimant. Deux pôles pareils se repoussent, deux pôles différents s'attirent." },
      { mot: "Toujours par deux", texte: "Un aimant a toujours un nord et un sud. Coupé en deux, il donne deux aimants complets." },
      { mot: "Pôle isolé", texte: "Un nord sans sud, ou un sud sans nord. On n'en obtient jamais en coupant un aimant." },
    ],
  },

  // -------------------------------------------------------------------------------------
  aimant4: {
    accroche: [
      "Tu pends un aimant droit à un fil, bien à plat, loin de tout objet en fer.",
      "Il tourne, se balance, puis s'arrête. Tu le relances du doigt et tu recommences dix fois.",
      "Dans quelle direction s'arrête-t-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 150],
      alt: "Un aimant droit, moitié rouge N et moitié bleue S, pendu à plat au bout d'un fil. Un cercle en pointillé montre qu'il peut tourner.",
      svg: `
        <line class="t epais" x1="90" y1="14" x2="210" y2="14"/>
        <ellipse class="d" cx="150" cy="96" rx="84" ry="26"/>
        <line class="t fin" x1="150" y1="14" x2="150" y2="84"/>${barreau(100, 84, 100, 24)}
        <text class="gras rouge" font-size="20" x="258" y="103" text-anchor="middle">?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Jamais la même : cela dépend de l'élan" },
        { id: "b", texte: "Toujours la même : un bout vers le nord" },
        { id: "c", texte: "Toujours la même : un bout vers le Soleil" },
      ],
      bonne: "b",
      relectures: {
        a: "L'élan change le temps qu'il met à se calmer, pas la direction finale. À chaque essai, il s'arrête un bout vers le nord : quelque chose le guide.",
        b: "Gagné. À chaque essai, le même bout se tourne vers le nord.",
        c: "Il prend bien toujours la même direction. Mais le Soleil se déplace dans le ciel au fil de la journée, et l'aimant, lui, ne le suit pas : son bout N reste tourné vers le nord.",
      },
    },
    gestes: [
      {
        bouton: "Lâcher l'aimant dix fois",
        figure: vueDeDessus(`
        <text class="petit doux" x="14" y="190">vu de dessus</text>`, "L'aimant vu de dessus, au centre d'une croix nord, sud, est, ouest. Son bout N est tourné vers le nord, son bout S vers le sud."),
        texte: "Dix essais, dix fois le même résultat : le bout marqué N s'arrête vers le nord, le bout S vers le sud.",
      },
      {
        bouton: "Poser une boussole plus loin",
        figure: vueDeDessus(`
        <circle class="c" cx="214" cy="100" r="20"/>${aiguille(214, 100, 15)}
        <text class="petit doux" x="214" y="140" text-anchor="middle">la boussole,</text>
        <text class="petit doux" x="214" y="154" text-anchor="middle">bien plus loin</text>`, "Le même dessin avec une boussole, posée bien plus loin sur la table. La pointe rouge de son aiguille est tournée vers le nord, comme le bout N de l'aimant."),
        texte: "Sur la même table, mais loin de l'aimant, l'aiguille d'une boussole prend la même direction que lui. Rien d'étonnant : cette aiguille est elle-même un petit aimant léger, libre de tourner sur une pointe.",
      },
      {
        bouton: "Regarder la Terre entière",
        figure: {
          type: "dessin",
          vue: [300, 200],
          alt: "La Terre, entourée de lignes courbes en pointillé qui vont d'un pôle à l'autre. Dessus, trois petites aiguilles de boussole pointent toutes vers le nord, en haut.",
          svg: `
        <path class="d" d="M158 50C230 24 230 176 158 150M142 50C70 24 70 176 142 150M154 46C290 -16 290 216 154 154M146 46C10 -16 10 216 146 154"/>
        <circle class="eau" cx="150" cy="100" r="52"/>${aiguille(150, 74, 12)}${aiguille(122, 108, 12)}${aiguille(178, 116, 12)}
        <text class="gras" x="150" y="22" text-anchor="middle">nord</text>
        <text x="150" y="190" text-anchor="middle">sud</text>`,
        },
        texte: "Partout sur la Terre, les aiguilles s'alignent ainsi. La Terre se comporte comme un énorme aimant, qui agit jusque sur ta table. Tout aimant libre de tourner s'aligne dessus.",
      },
    ],
    aRefaire: "Si tu as une boussole, pose-la à plat, loin de tout aimant et de tout objet en fer. Cherche de quel côté de ta chambre se trouve le nord, puis dessine le plan de ta chambre avec une flèche vers le nord.",
    defis: [
      {
        type: "choix",
        consigne: "En randonnée, tu veux marcher vers le sud. La pointe rouge de l'aiguille de ta boussole est son pôle nord. Dans quel sens pars-tu ?",
        reponses: [
          { id: "a", texte: "Dans le sens de la pointe rouge" },
          { id: "b", texte: "À l'opposé de la pointe rouge" },
          { id: "c", texte: "Vers la droite de la pointe rouge" },
        ],
        bonne: "b",
        relectures: {
          a: "La pointe rouge montre le nord. Toi, tu veux aller au sud : c'est de l'autre côté.",
          b: "Oui. La pointe rouge montre le nord, et le sud est juste à l'opposé.",
          c: "À droite du nord, quand on lui fait face, c'est l'est. Le sud est à l'opposé du nord.",
        },
      },
      {
        type: "cocher",
        consigne: "Une boussole indique le nord tant que rien d'autre ne guide son aiguille. Coche ce qui peut la tromper quand on le pose tout près d'elle.",
        elements: [
          { id: "a", texte: "Un aimant de tableau" },
          { id: "b", texte: "Une gomme" },
          { id: "c", texte: "Un gros marteau en acier" },
          { id: "d", texte: "Une règle en plastique" },
          { id: "e", texte: "Un verre d'eau" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. L'aiguille est un aimant : un autre aimant, ou un gros objet en fer ou en acier posé tout près, la détourne du nord.",
        rate: "L'aiguille est un petit aimant. Pour chaque objet, demande-toi : un aimant y ferait-il attention ?",
      },
      {
        type: "choix",
        consigne: "Ta boussole est posée sur la table, l'aiguille calmée. Tu fais tourner son boîtier d'un demi-tour, sans le soulever. Que fait l'aiguille ?",
        reponses: [
          { id: "a", texte: "Elle tourne avec le boîtier" },
          { id: "b", texte: "Elle garde sa direction, vers le nord" },
          { id: "c", texte: "Elle se retourne et montre le sud" },
        ],
        bonne: "b",
        relectures: {
          a: "L'aiguille n'est pas collée au boîtier : elle tourne librement sur sa pointe. C'est la Terre qui la guide, et la Terre n'a pas bougé.",
          b: "Oui. Le boîtier tourne autour de l'aiguille. Elle, elle suit la Terre : sa pointe nord reste vers le nord.",
          c: "Rien n'a changé pour l'aiguille : la Terre la guide toujours de la même façon. C'est le boîtier qui a fait demi-tour, pas elle.",
        },
      },
    ],
    mots: [
      { mot: "Boussole", texte: "Une aiguille aimantée, libre de tourner. Son pôle nord pointe vers le nord." },
      { mot: "La Terre, un aimant", texte: "La Terre se comporte comme un énorme aimant. Son champ magnétique entoure toute la planète et guide les boussoles." },
      { mot: "Pôle nord d'un aimant", texte: "Le bout qui se tourne vers le nord quand l'aimant est libre de tourner. C'est de là que vient son nom." },
    ],
  },

  // -------------------------------------------------------------------------------------
  aimant5: {
    accroche: [
      "Un grand clou en fer ne retient pas un seul trombone.",
      "Un adulte enroule autour du clou un long fil électrique gainé de plastique, puis relie les deux bouts du fil à une pile de 1,5 V.",
      "On approche le clou des trombones. Que se passe-t-il ?",
    ],
    figure: clou(false, "Un clou couché, entouré d'un fil rouge enroulé. Un bout du fil touche une pile, l'autre n'est pas encore relié. Trois trombones sont posés sur la table."),
    pari: {
      reponses: [
        { id: "a", texte: "Rien : il n'y a pas d'aimant dans ce montage" },
        { id: "b", texte: "Le clou les attrape et les garde pour toujours" },
        { id: "c", texte: "Le clou les attrape tant que la pile est branchée" },
      ],
      bonne: "c",
      relectures: {
        a: "Il n'y a pas d'aimant au départ, c'est vrai. Mais le courant en fabrique un : tant qu'il passe dans le fil enroulé, le clou attrape les trombones.",
        b: "Il les attrape, oui. Mais pas pour toujours : dès qu'on débranche la pile, le courant s'arrête et le clou lâche tout.",
        c: "Gagné. Le clou attrape tant que le courant passe, et lâche tout dès qu'on débranche.",
      },
    },
    gestes: [
      {
        bouton: "Brancher la pile",
        figure: clou(true, "Les deux bouts du fil touchent la pile. Trois trombones pendent à la pointe du clou."),
        texte: "Le courant passe dans le fil enroulé. Le clou attrape les trombones : il est devenu un aimant.",
      },
      {
        bouton: "Débrancher la pile",
        figure: clou(false, "Un bout du fil est détaché de la pile. Les trois trombones sont retombés sur la table."),
        texte: "Plus de courant : les trombones tombent. Le clou n'était un aimant que pendant que le courant passait.",
      },
      {
        bouton: "Essayer le fil sans le clou",
        figure: null,
        texte: "On retire le clou et on rebranche. Le fil enroulé, tout seul, fait déjà tourner l'aiguille d'une boussole posée à côté. C'est le courant qui fait l'aimant. Le clou en fer le rend beaucoup plus fort.",
      },
    ],
    aRefaire: "L'expérience est sur la carte que tu vas gagner. Elle se fait avec un adulte et une petite pile, jamais avec une prise de courant. On débranche vite : le fil chauffe.",
    defis: [
      {
        type: "nombre",
        consigne: "Le clou entouré de fil tient 6 trombones. On débranche la pile. Combien de trombones tient-il encore ?",
        attendu: 0,
        unite: "trombones",
        reussi: "Oui : zéro. Sans courant, le clou n'est plus un aimant, il lâche tout.",
        rate: "Demande-toi ce qui rend le clou capable d'attraper, et si c'est encore là.",
        indices: {
          "6": "Le clou ne garde pas son pouvoir. Ce qui le rend aimant, c'est le courant, et il vient de s'arrêter.",
          "3": "Il ne lâche pas à moitié. Sans courant, le clou n'est plus du tout un aimant.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche ce qu'il faut absolument pour que le clou attrape des trombones.",
        elements: [
          { id: "a", texte: "Un fil enroulé autour du clou" },
          { id: "b", texte: "Un aimant de frigo collé sur le clou" },
          { id: "c", texte: "Une pile qui fait passer un courant dans le fil" },
          { id: "d", texte: "Frotter le clou sur un pull" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui : un fil enroulé, et un courant qui passe dedans. Pas besoin d'un autre aimant, ni de frotter.",
        rate: "Reprends le montage : de quoi est-il fait ? Rien d'autre n'est nécessaire.",
      },
      {
        type: "choix",
        consigne: "La pile est là, mais un seul bout du fil y est relié. L'autre bout pend dans le vide. Le clou attrape-t-il les trombones ?",
        figure: clou(false, "Le clou et son fil enroulé. Un seul bout du fil touche la pile, l'autre pend sans rien toucher. Les trombones sont sur la table."),
        reponses: [
          { id: "a", texte: "Oui : la pile est toute proche, cela suffit" },
          { id: "b", texte: "Oui, mais deux fois moins fort" },
          { id: "c", texte: "Non : le courant ne passe pas" },
        ],
        bonne: "c",
        relectures: {
          a: "La pile n'agit pas par sa seule présence. Il faut que le courant circule, et pour cela les deux bouts du fil doivent être reliés à la pile.",
          b: "Un seul bout relié ne donne pas la moitié du courant : il n'en donne pas du tout. Le courant doit pouvoir faire le tour, de la pile à la pile.",
          c: "Oui. Avec un seul bout relié, le chemin est ouvert : aucun courant, donc aucun aimant.",
        },
      },
    ],
    mots: [
      { mot: "Électroaimant", texte: "Un fil enroulé autour d'un morceau de fer. Il est un aimant tant que le courant passe, et cesse de l'être dès qu'on coupe." },
      { mot: "Bobine", texte: "Un fil enroulé en nombreux tours serrés. Chaque tour ajoute son effet à celui des autres." },
      { mot: "Courant et aimant", texte: "Un fil parcouru par un courant devient un aimant. L'électricité et le magnétisme sont liés." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier de l'aimant
  // =====================================================================================
  aimant6: {
    accroche: [
      "Une boussole sur la table, un fil tendu juste au-dessus d'elle, du sud au nord, une pile et un interrupteur.",
      "Tu fermes le circuit : l'aiguille sursaute et se met de travers, alors qu'aucun aimant n'est à côté.",
      "Qu'est-ce qui l'a poussée ?",
    ],
    figure: tableDAimants({ aimant: { mode: "fil" }, curseur: BOUSSOLE, reglages: [COURANT], alt: "Vue de dessus : un fil de cuivre tendu du sud au nord, une boussole juste dessous. Un réglage coupe le courant ou l'envoie dans un sens ou dans l'autre." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le courant : il fait un aimant autour du fil" },
        { id: "b", texte: "La pile : c'est un aimant caché" },
        { id: "c", texte: "Le fil de cuivre : il est aimanté" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le courant qui passe dans le fil crée autour de lui un champ magnétique, comme un aimant invisible. Coupe-le : l'aiguille revient au nord.",
        b: "La pile est loin de la boussole, et sans le fil elle ne fait rien. C'est le courant qui passe dans le fil qui agit : coupe-le, l'aiguille revient au nord.",
        c: "Le cuivre n'est pas aimanté : quand le courant est coupé, le même fil ne fait rien à l'aiguille. C'est le courant qui crée le champ.",
      },
    },
    gestes: [
      {
        bouton: "Fermer le circuit",
        figure: tableDAimants({ aimant: { mode: "fil" }, curseur: BOUSSOLE, reglages: [COURANT], alt: "Le fil et la boussole juste dessous. Quand le courant passe vers le nord, l'aiguille tourne presque en travers, vers l'ouest." }),
        texte: "Choisis « vers le nord » : sous le fil, l'aiguille tourne de 79° vers l'ouest. Un courant crée autour de son fil un champ magnétique. Ørsted l'a vu en 1820, en plein cours : pour la première fois, électricité et magnétisme se touchaient.",
      },
      {
        bouton: "S'éloigner du fil",
        figure: tableDAimants({ aimant: { mode: "fil", courant: 1 }, curseur: BOUSSOLE, alt: "Le fil parcouru par le courant. On traîne la boussole d'ouest en est : l'aiguille tourne fort sous le fil, à peine loin de lui." }),
        texte: "Traîne la boussole vers l'est ou vers l'ouest : à 3 cm du fil, l'aiguille ne tourne plus que de 27° ; à 10 cm, presque plus. Le champ du fil faiblit vite avec la distance, et celui de la Terre, 20 microteslas, reprend le dessus.",
      },
      {
        bouton: "Retourner le courant",
        figure: tableDAimants({ aimant: { mode: "fil" }, curseur: BOUSSOLE, reglages: [COURANT, POSITION], alt: "Le fil et la boussole, avec deux réglages : le sens du courant, et la boussole sous le fil ou posée dessus." }),
        texte: "Retourne le courant : l'aiguille part de l'autre côté, vers l'est. Pose la boussole sur le fil au lieu de dessous : elle change de côté aussi. Le champ du fil tourne autour de lui, en cercles : dessous il pousse d'un côté, dessus de l'autre.",
      },
    ],
    aRefaire: "Avec un adulte : pose une boussole sur la table, et un fil électrique juste au-dessus, dans le sens de l'aiguille. Relie un bout du fil à une pile plate, et touche l'autre borne avec l'autre bout, une seconde seulement. Puis retourne la pile.",
    defis: [
      {
        type: "atelier",
        consigne: "La boussole est posée sur le fil. Fais tourner son aiguille vers l'est, de plus de 45°.",
        figure: tableDAimants({
          aimant: { mode: "fil", position: -1 }, curseur: BOUSSOLE_A_L_OUEST, reglages: [COURANT],
          objectif: { corps: "b", mode: "passer", mesure: { cle: "angle", min: 45 } },
          alt: "Le fil, la boussole posée dessus, à l'ouest du fil, et le réglage du courant.",
        }),
        reussi: "Oui : posée sur le fil, avec le courant vers le nord, l'aiguille part vers l'est. Dessous, elle serait partie vers l'ouest : le champ du fil tourne autour de lui.",
        rate: "Mets le courant, approche la boussole tout près du fil, et essaie les deux sens du courant.",
      },
      {
        type: "nombre",
        consigne: "Juste sous un fil, un courant de 5 A fait un champ de 100 microteslas. Quel champ fait un courant de 10 A au même endroit ?",
        attendu: 200,
        unite: "µT",
        reussi: "Oui : le champ du fil est proportionnel au courant. Deux fois plus de courant, deux fois plus de champ : 200 µT, dix fois celui de la Terre.",
        rate: "Le champ du fil suit le courant : deux fois plus de courant, combien de fois plus de champ ?",
        indices: {
          "100": "C'est le champ pour 5 A. Le courant a doublé : le champ aussi.",
          "50": "Tu as divisé. Plus de courant, c'est plus de champ.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un fil de cuivre, sans aucun courant, passe juste au-dessus d'une boussole. C'est le même fil que tout à l'heure. Que fait l'aiguille ?",
        reponses: [
          { id: "a", texte: "Elle tourne : le cuivre est aimanté" },
          { id: "b", texte: "Rien : c'est le courant qui crée le champ" },
          { id: "c", texte: "Elle tourne, mais moins fort" },
        ],
        bonne: "b",
        relectures: {
          a: "Le cuivre ne s'aimante pas, ni avant ni après. Sans courant, le fil n'est qu'un fil : l'aiguille reste au nord.",
          b: "Oui. Le champ n'est pas dans le fil, il naît du courant qui le parcourt. Pas de courant, pas de champ : l'aiguille reste au nord.",
          c: "Même pas un peu : sans courant, pas de champ du tout. Ce qui faisait tourner l'aiguille, c'était le mouvement des charges dans le fil.",
        },
      },
    ],
    mots: [
      { mot: "Le champ d'un courant", texte: "Un courant crée autour de son fil un champ magnétique qui tourne en cercles autour de lui. Il faiblit vite quand on s'en éloigne." },
      { mot: "Ørsted, 1820", texte: "Pendant un cours, Hans Christian Ørsted voit une boussole bouger quand il ferme un circuit. Électricité et magnétisme : les deux faces d'une même chose." },
      { mot: "La boussole, détecteur", texte: "Une aiguille aimantée suit le champ le plus fort autour d'elle : celui de la Terre, d'un aimant, ou d'un courant." },
    ],
  },

  // -------------------------------------------------------------------------------------
  aimant7: {
    accroche: [
      "Une bobine de fil entre deux aimants, une pile, et sur l'axe un petit anneau coupé en deux.",
      "Tu branches : la bobine se met à tourner toute seule, et ne s'arrête plus.",
      "Qui la pousse, et pourquoi ne s'arrête-t-elle pas au bout d'un demi-tour ?",
    ],
    figure: tableDAimants({ aimant: { mode: "moteur" }, curseur: MANETTE, alt: "Vue de dessus : un aimant rouge marqué N à gauche, un blanc marqué S à droite, une bobine en forme de barre qui tourne entre eux. En bas, une glissière de courant, de 0 à 2 ampères." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le courant en fait un aimant, retourné à chaque demi-tour" },
        { id: "b", texte: "Les aimants fixes la poussent toujours du même côté" },
        { id: "c", texte: "Elle a pris de l'élan au départ" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le courant fait de la bobine un aimant, attiré par les aimants fixes. Et l'anneau coupé retourne ce petit aimant à chaque demi-tour. Monte le courant pour le voir.",
        b: "Des aimants fixes ne poussent pas une barre de fer à tourner sans fin : elle s'alignerait et s'arrêterait. C'est la bobine qu'on transforme en aimant. Monte le courant.",
        c: "L'élan s'épuise vite, à cause des frottements. Elle tourne sans fin parce que quelque chose la relance à chaque demi-tour. Monte le courant pour voir quoi.",
      },
    },
    gestes: [
      {
        bouton: "Envoyer le courant",
        figure: tableDAimants({ aimant: { mode: "moteur" }, curseur: MANETTE, alt: "Le moteur. Quand le courant passe, la bobine montre un pôle nord rouge et tourne ; ses pôles changent de côté à chaque demi-tour." }),
        texte: "Monte le courant : la bobine devient un aimant, son nord en rouge, et se tourne pour mettre son nord face au sud de l'aimant fixe. Juste quand elle y arrive, le collecteur, l'anneau coupé sur l'axe, inverse le courant : ses pôles changent de côté, et elle repart.",
      },
      {
        bouton: "Enlever le collecteur",
        figure: tableDAimants({ aimant: { mode: "moteur" }, curseur: MANETTE, reglages: [COLLECTEUR], alt: "Le moteur, avec un réglage : avec ou sans collecteur. Sans lui, la bobine oscille, puis s'arrête alignée entre les aimants." }),
        texte: "Sans collecteur, le courant ne s'inverse jamais : la bobine se tourne, dépasse un peu, revient, et s'arrête alignée, son nord face au sud. Un aimant qui a trouvé sa place ne bouge plus. Tout le secret du moteur : l'empêcher d'arriver.",
      },
      {
        bouton: "Retourner la pile",
        figure: tableDAimants({ aimant: { mode: "moteur" }, curseur: MANETTE, reglages: [SENS], alt: "Le moteur, avec un réglage : la pile dans un sens ou retournée. Le moteur tourne dans un sens ou dans l'autre." }),
        texte: "Retourne la pile : le courant change de sens dans la bobine, ses pôles aussi, et le moteur tourne dans l'autre sens. Plus de courant, il tourne plus vite : 60 tours par minute à 1 A, 120 à 2 A.",
      },
    ],
    aRefaire: "Avec un adulte, le moteur le plus simple du monde : pose une petite pile debout sur un aimant rond puissant, et plie un fil de cuivre dénudé pour qu'il touche le haut de la pile et frôle l'aimant. Le fil tourne. Il chauffe vite : quelques secondes seulement.",
    defis: [
      {
        type: "atelier",
        consigne: "Fais tourner le moteur dans le sens des aiguilles d'une montre, à plus de 100 tours par minute.",
        figure: tableDAimants({
          aimant: { mode: "moteur" }, curseur: MANETTE, reglages: [COLLECTEUR, SENS],
          objectif: { corps: "m", mode: "passer", mesure: { cle: "vitesse", max: -100 } },
          alt: "Le moteur, sa glissière de courant, et deux réglages : le collecteur et le sens de la pile.",
        }),
        reussi: "Oui : la pile retournée change le sens du courant, donc celui de la rotation, et beaucoup de courant la fait tourner vite. C'est ainsi qu'une voiture électrique recule : on inverse le courant.",
        rate: "Il faut trois choses : le collecteur, beaucoup de courant, et la pile dans l'autre sens.",
      },
      {
        type: "nombre",
        consigne: "Le moteur d'une voiture électrique tourne à 6 000 tours par minute. Combien de tours fait-il en une seconde ?",
        attendu: 100,
        unite: "tours",
        reussi: "Oui : une minute, c'est 60 secondes, et 6 000 ÷ 60 = 100 tours chaque seconde. Le collecteur, ou l'électronique qui le remplace, inverse le courant deux cents fois par seconde.",
        rate: "Une minute, c'est 60 secondes. Partage les 6 000 tours entre les 60 secondes.",
        indices: {
          "360000": "Tu as multiplié par 60. En une seconde, il fait 60 fois moins de tours qu'en une minute.",
          "6000": "C'est en une minute. En une seconde, 60 fois moins.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On coupe le courant d'un moteur qui tournait vite. Que fait la bobine ?",
        reponses: [
          { id: "a", texte: "Elle s'arrête net : plus de courant, plus d'aimant" },
          { id: "b", texte: "Elle continue sur son élan, ralentit, puis s'arrête" },
          { id: "c", texte: "Elle repart en arrière" },
        ],
        bonne: "b",
        relectures: {
          a: "Plus d'aimant, oui, donc plus de poussée. Mais rien non plus pour l'arrêter d'un coup : elle continue sur son élan, et les frottements la ralentissent peu à peu.",
          b: "Oui. Sans courant, plus rien ne la pousse ni ne la retient : elle tourne sur son élan, et les frottements la freinent jusqu'à l'arrêt. Coupe le courant dans l'atelier pour le voir.",
          c: "Pour repartir en arrière, il faudrait une poussée dans l'autre sens. Sans courant, il n'y en a plus : elle continue sur son élan, puis s'arrête.",
        },
      },
    ],
    mots: [
      { mot: "Le moteur électrique", texte: "Une bobine parcourue par un courant devient un aimant, et se tourne pour s'aligner avec un aimant fixe. On l'empêche d'arriver : elle tourne." },
      { mot: "Le collecteur", texte: "Un anneau coupé en deux sur l'axe, qui inverse le courant dans la bobine à chaque demi-tour : ses pôles changent de côté, et elle repart." },
      { mot: "Partout", texte: "Ventilateur, perceuse, trottinette, voiture électrique, vibreur du téléphone : des aimants qu'on empêche de finir leur phrase." },
    ],
  },

  // -------------------------------------------------------------------------------------
  aimant8: {
    accroche: [
      "Pas de pile cette fois : une bobine de fil, un aimant, et une petite lampe reliée à la bobine.",
      "L'aimant posé au creux de la bobine, la lampe reste éteinte.",
      "Que faut-il faire pour qu'elle brille ?",
    ],
    figure: tableDAimants({ aimant: { mode: "bobine" }, curseur: AIMANT_DROIT, alt: "Un aimant droit, nord rouge, posé au creux d'une bobine de fil de cuivre. La bobine est reliée à une lampe, en bas à droite, et à un cadran à aiguille, en haut à gauche." }),
    pari: {
      reponses: [
        { id: "a", texte: "Faire bouger l'aimant, vite" },
        { id: "b", texte: "Prendre un aimant plus fort, et l'y laisser" },
        { id: "c", texte: "Rien : sans pile, c'est impossible" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Un aimant qui bouge près d'une bobine y fait naître une tension. Immobile, il ne fait rien. Tire-le d'un coup hors de la bobine.",
        b: "L'aimant le plus fort du monde, immobile, ne fait rien. Ce qui compte, c'est qu'il bouge. Tire-le d'un coup hors de la bobine.",
        c: "Pas besoin de pile : un aimant qui bouge suffit à faire naître une tension dans la bobine. Tire-le d'un coup hors de la bobine.",
      },
    },
    gestes: [
      {
        bouton: "Bouger l'aimant",
        figure: tableDAimants({ aimant: { mode: "bobine" }, curseur: AIMANT_DROIT, alt: "L'aimant et la bobine. L'aiguille du cadran part d'un côté quand l'aimant entre, de l'autre quand il sort ; la lampe s'allume si le geste est vif." }),
        texte: "Tire l'aimant hors de la bobine, puis renfonce-le, vite : l'aiguille part d'un côté quand il entre, de l'autre quand il sort, et la lampe s'allume si tu vas assez vite. Un aimant qui bouge près d'une bobine y fait naître une tension : c'est l'induction.",
      },
      {
        bouton: "Changer de bobine",
        figure: tableDAimants({ aimant: { mode: "bobine" }, curseur: AIMANT_DROIT, reglages: [SPIRES], alt: "L'aimant et la bobine, avec un réglage : 100, 500 ou 1 000 spires. Plus il y a de spires, plus il y a de tours de fil dessinés." }),
        texte: "Avec 1 000 spires, un geste vif suffit ; avec 100, il faudrait aller dix fois plus vite. La tension grandit avec le nombre de spires et avec la vitesse de l'aimant : elle dit à quelle vitesse change ce qui traverse la bobine.",
      },
      {
        bouton: "Faire tourner l'aimant",
        figure: ALTERNATEUR,
        texte: "Au lieu de le pousser et de le tirer, on peut faire tourner l'aimant devant la bobine : c'est l'alternateur. La dynamo du vélo, l'éolienne, le barrage et la centrale font cela. Presque toute l'électricité du monde sort d'un aimant qu'on fait tourner.",
      },
    ],
    aRefaire: "Si tu as une lampe de poche à manivelle, ou une dynamo de vélo : tourne doucement, puis vite, et regarde la lumière. Avec la manivelle, sens-tu qu'elle résiste davantage quand la lampe brille ? C'est l'énergie de ton bras qui devient lumière.",
    defis: [
      {
        type: "atelier",
        consigne: "Allume la lampe.",
        figure: tableDAimants({
          aimant: { mode: "bobine" }, curseur: AIMANT_DROIT, reglages: [SPIRES],
          objectif: { corps: "a", mode: "passer", mesure: { cle: "lampe", min: 1 } },
          alt: "L'aimant, la bobine, la lampe et le réglage des spires.",
        }),
        reussi: "Oui : un geste vif, beaucoup de spires, et la tension dépasse ce que la lampe demande. Ton bras a fourni l'énergie ; l'aimant et la bobine l'ont changée en électricité.",
        rate: "Prends la bobine de 1 000 spires, puis fais entrer ou sortir l'aimant d'un geste vif.",
      },
      {
        type: "nombre",
        consigne: "Avec 500 spires, un aimant poussé à une certaine vitesse donne 0,8 V. Que donne-t-il avec 1 000 spires, poussé à la même vitesse ?",
        attendu: 1.6,
        unite: "V",
        reussi: "Oui : chaque spire ajoute sa petite tension, comme des piles bout à bout. Deux fois plus de spires, deux fois plus de tension : 1,6 V.",
        rate: "Chaque spire ajoute sa part de tension. Avec deux fois plus de spires, combien ?",
        indices: {
          "0.8": "C'est pour 500 spires. Il y en a deux fois plus : chacune ajoute sa part.",
          "0.4": "Tu as divisé. Plus de spires, c'est plus de tension.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un aimant très puissant est posé, immobile, au milieu d'une bobine de 10 000 spires reliée à une lampe. La lampe…",
        reponses: [
          { id: "a", texte: "brille fort : l'aimant est très puissant" },
          { id: "b", texte: "reste éteinte : rien ne bouge" },
          { id: "c", texte: "brille faiblement, mais longtemps" },
        ],
        bonne: "b",
        relectures: {
          a: "Puissant, mais immobile : rien ne change dans la bobine, donc aucune tension. C'est le mouvement qui fait l'électricité, pas la force de l'aimant.",
          b: "Oui. L'induction naît du changement : un aimant immobile, même énorme, ne fait rien. Bouge-le, et 10 000 spires feraient briller la lampe d'un geste.",
          c: "Même pas faiblement : sans mouvement, aucune tension. Sinon, on aurait de l'électricité gratuite, sans fin, avec un aimant posé dans une bobine.",
        },
      },
    ],
    mots: [
      { mot: "L'induction", texte: "Un aimant qui bouge près d'une bobine y fait naître une tension, et un courant si le circuit est fermé. Plus vite, et plus de spires : plus de tension." },
      { mot: "Le changement compte", texte: "Immobile, l'aimant le plus puissant ne fait rien. C'est la variation de ce qui traverse la bobine qui crée la tension." },
      { mot: "L'alternateur", texte: "Barrage, éolienne, centrale : au bout, un aimant qu'on fait tourner devant des bobines. Plus de neuf dixièmes de l'électricité du monde en sortent." },
    ],
  },
};
