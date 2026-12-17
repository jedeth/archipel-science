/*
  ÎLE « LA CHUTE » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ==================================================================
  Trois étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    chute1 « Qui bouge, au juste ? »    : dire par rapport à quoi on bouge ;
    chute2 « Image par image »          : lire la vitesse sur une série d'images ;
    chute3 « Le marteau et la plume »   : comparer deux chutes sans air.
  Et trois étapes du collège. La première (6 décembre 2026, prototype des fiches du collège,
  MOULE.md § 8) essaie la première figure animée, le « film » ; les deux autres (7 décembre
  2026) se jouent dans un ATELIER vu de côté, avec la pesanteur (ATELIER.md § 3 ter) :
    chute4 « Un, trois, cinq, sept »          : lire la loi de la chute dans les écarts ;
    chute5 « La pente qui ralentit le temps » : retrouver la loi de la chute sur un plan incliné ;
    chute7 « Le boulet et le mât »            : voir qu'avancer n'empêche pas de tomber.
  L'étape 6 (« De plus en plus vite ») et les étapes 8 à 10 sont du lycée : pas de fiche.
  Et une étape de la seconde (14 décembre 2026), dans le MONDE DU MOUVEMENT (mondes/mouvement.js),
  une chronophotographie où l'on promène la flèche de la vitesse :
    chute11 « La flèche de la vitesse » : tracer le vecteur vitesse, lire sa variation.
  Et une autre le même jour, un talon de seconde qui reçoit son étape, dans le même monde (mode dix) :
    chute12 « Dix lâchers, dix temps »  : une série de mesures, son histogramme, sa moyenne,
                                          son écart-type ; au chronomètre, puis à la vidéo.

  Le fil de l'île : avant de parler de chute, on apprend à regarder un mouvement. D'abord
  depuis où on le regarde, ensuite image par image, enfin sans l'air qui brouille tout. Au
  collège, on mesure enfin la chute elle-même : les écarts font 1, 3, 5, 7 ; puis on la
  ralentit sur une planche, comme Galilée ; puis on la fait tomber d'un bateau qui avance.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Un wagon vu de côté, posé à l'abscisse x : deux fenêtres, toi (en rouge) et ton voisin.
function wagon(x, opacite = 1) {
  return `<g transform="translate(${x} 0)" opacity="${opacite}">
      <rect class="q" x="0" y="52" width="130" height="56" rx="8"/>
      <rect class="c" x="14" y="62" width="44" height="26" rx="3"/>
      <rect class="c" x="72" y="62" width="44" height="26" rx="3"/>
      <circle class="rouge" cx="36" cy="78" r="8"/>
      <circle class="gris" cx="94" cy="78" r="8"/>
      <circle class="e" cx="28" cy="112" r="8"/>
      <circle class="e" cx="102" cy="112" r="8"/>
    </g>`;
}

// Le lampadaire du quai, planté à l'abscisse x, avec son nom au-dessus.
function lampadaire(x) {
  return `<line class="t" x1="${x}" y1="121" x2="${x}" y2="46"/>
      <circle class="jaune" cx="${x}" cy="40" r="6"/>
      <text class="petit doux" x="${x}" y="26" text-anchor="middle">lampadaire</text>`;
}

// Une rangée de positions successives : des points à la hauteur y, le dernier plus net.
function trace(xs, y, classe, rayon = 7) {
  return xs.map((x, rang) => `<circle class="${classe}" cx="${x}" cy="${y}" r="${rayon}"${rang < xs.length - 1 ? ' opacity="0.45"' : ""}/>`).join("");
}

// Un marteau et une plume, posés au point (x, y).
function marteau(x, y, opacite = 1) {
  return `<g transform="translate(${x} ${y})" opacity="${opacite}"><rect class="gris" x="-3" y="-6" width="6" height="24" rx="2"/><rect class="e" x="-12" y="-14" width="24" height="10" rx="2"/></g>`;
}
function plume(x, y, opacite = 1) {
  return `<g transform="translate(${x} ${y}) rotate(20)" opacity="${opacite}"><ellipse class="c" cx="0" cy="-2" rx="6" ry="14"/><line class="t fin" x1="0" y1="-16" x2="0" y2="18"/></g>`;
}

// Le décor d'une chute : un sol (gris pour la Lune, vert pour la Terre), une légende, et ce qui tombe.
function chute(sol, legende, corps, alt) {
  return {
    type: "dessin",
    vue: [300, 192],
    alt,
    svg: `<rect class="${sol}" x="10" y="150" width="280" height="12"/>
      ${corps}
      <text class="doux" x="150" y="182" text-anchor="middle">${legende}</text>`,
  };
}


// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;
// Écrit un nombre à la française, avec « decimales » chiffres après la virgule.
const fr = (x, decimales = 2) => x.toFixed(decimales).replace(".", ",");

// La chronophotographie d'une bille qui tombe : une image tous les dixièmes de seconde,
// aux distances 0, 1, 4, 9, 16 (en « longueurs », la première valant 5 cm). « ecarts » :
// ce qui s'écrit à droite entre deux images ; « totaux » : ce qui s'écrit à gauche, en face
// de chaque image, sous son numéro.
function chrono(ecarts, totaux = null, alt) {
  const u = 12.5, x = 150, y0 = 20;
  const d = [0, 1, 4, 9, 16];
  let svg = `<line class="d" x1="${x}" y1="${y0}" x2="${x}" y2="${n(y0 + 16 * u + 10)}"/>`;
  d.forEach((dist, i) => {
    const y = n(y0 + dist * u);
    svg += `<circle class="${i === 4 ? "rouge" : "c"}" cx="${x}" cy="${y}" r="5.5"/>`;
    // Les deux premières images se touchent presque : leurs noms s'écartent un peu.
    svg += `<text class="petit doux" x="${x - 16}" y="${y + (i === 0 ? -1 : i === 1 ? 9 : 4)}" text-anchor="end">image ${i + 1}</text>`;
    if (totaux !== null && i > 0) svg += `<text class="gras" x="${x - 76}" y="${y + 4}" text-anchor="end">${totaux[i - 1]}</text>`;
    if (i < 4 && ecarts[i] !== undefined) {
      const ym = n(y0 + ((dist + d[i + 1]) / 2) * u);
      svg += `<line class="t fin" x1="${x + 14}" y1="${y + 8}" x2="${x + 14}" y2="${n(y0 + d[i + 1] * u - 8)}"/>`;
      svg += `<text class="${i === 3 && ecarts[i] === "?" ? "gras rouge" : "gras"}" x="${x + 22}" y="${ym + 4}">${ecarts[i]}</text>`;
    }
  });
  if (totaux !== null) svg += `<text class="petit doux" x="8" y="${y0 - 8}">depuis le départ</text>`;
  return { type: "dessin", vue: [300, 236], alt, svg };
}

// Une image du film de la chute, à l'instant t (en secondes) : une règle de 0 à 5 m, la bille,
// et la trace qu'elle a laissée tous les dixièmes de seconde.
const G = 9.8;
function imageDeChute(t) {
  const y = (m) => n(22 + m * 44);
  const d = 0.5 * G * t * t;
  let svg = `<line class="t" x1="70" y1="${y(0)}" x2="70" y2="${y(5)}"/>`;
  for (let m = 0; m <= 5; m++) svg += `<line class="t fin" x1="64" y1="${y(m)}" x2="76" y2="${y(m)}"/><text class="petit" x="56" y="${y(m) + 4}" text-anchor="end">${m} m</text>`;
  for (let k = 0; k * 0.1 <= t + 1e-9; k++) svg += `<circle class="gris" cx="180" cy="${y(0.5 * G * (k * 0.1) ** 2)}" r="4"/>`;
  svg += `<circle class="rouge" cx="180" cy="${y(d)}" r="9"/>`;
  svg += `<text class="gras" x="292" y="34" text-anchor="end">t = ${fr(t)} s</text><text x="292" y="54" text-anchor="end">${fr(d)} m</text>`;
  return svg;
}
const INSTANTS = Array.from({ length: 26 }, (_, i) => i * 0.04);
const FILM_DE_LA_CHUTE = {
  type: "film",
  vue: [300, 250],
  duree: 4000,
  images: INSTANTS.map(imageDeChute),
  legendes: INSTANTS.map((t) => "t = " + fr(t) + " s"),
  alt: "Une bille tombe le long d'une règle de 5 mètres pendant une seconde, lentement d'abord, puis de plus en plus vite. Ses marques, tous les dixièmes de seconde, sont de plus en plus écartées.",
};

// L'atelier vu de côté (chute5, chute7) : la pesanteur, un sol en bas. « corps » : le premier
// est celui qu'on suit (la trace, le compteur) ; « trace » : vrai, ou { chaque, repere } ;
// « compteur » : "ecarts" ou "vitesses" ; le reste : voir src/ateliers/atelier.js.
function deCote({ vue = [320, 280], decor = "herbe", corps, cibles = [], reglages, trace, compteur, objectif, alt }) {
  const figure = { type: "atelier", monde: "cote", vue, decor, corps, cibles, alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (trace !== undefined) figure.trace = trace;
  if (compteur !== undefined) figure.compteur = compteur;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// La bille de la chute : rouge, tenue en l'air jusqu'au bouton « Lâcher ». Posée sur une
// planche si « pose » (sa hauteur se calcule alors toute seule).
const bille = (x, y, pose) => ({ id: "bille", forme: "disque", x, ...(pose ? { pose } : { y }), r: 9, tenu: true, classe: "rouge", nom: "la bille" });
// La planche de Galilée : centrée en (x, y), longue de « largeur », penchée de « angle »
// degrés (le bout droit descend). Avec « reglable », le joueur choisit la pente.
const planche = (x, y, largeur, angle) => ({ id: "planche", forme: "boite", x, y, largeur, hauteur: 10, angle, fixe: true, classe: "jaune" });
const PENTES = [{ cle: "angle", corps: "planche", nom: "La pente", valeurs: [{ nom: "douce", valeur: 5.7 }, { nom: "moyenne", valeur: 11.3 }, { nom: "raide", valeur: 18 }] }];
// La planche à peine penchée (1 pour 10) sur toute la largeur, une marque toutes les demi-secondes.
function planchDouce({ compteur = "ecarts", alt }) {
  return deCote({ corps: [bille(22, null, "planche"), planche(160, 236, 300, 5.7)], trace: { chaque: 500 }, compteur, alt });
}
// Une planche plus courte dont on règle la pente.
function plancheReglable({ compteur = "ecarts", alt }) {
  return deCote({ corps: [bille(56, null, "planche"), planche(150, 232, 220, 5.7)], reglages: PENTES, trace: { chaque: 500 }, compteur, alt });
}

// Le bateau (chute7) : la coque avance toute seule, le mât la suit, et la bouteille, tenue en
// haut du mât (ou derrière la poupe si « poupe »), part avec la vitesse du bateau quand on la
// lâche. « vitesse » : en pixels par seconde (100 pixels font 1 m).
function bateau({ x = 70, vitesse = 60, poupe = false, cibles = [], reglages, trace, objectif, alt }) {
  const bouteille = { id: "bouteille", forme: "disque", x: poupe ? x - 66 : x + 14, y: poupe ? 110 : 76, r: 8, tenu: true, suit: "bateau", classe: "vert", nom: "la bouteille" };
  return deCote({
    vue: [320, 240], decor: "eau",
    corps: [
      bouteille,
      { id: "bateau", forme: "boite", x, y: 217, largeur: 110, hauteur: 22, fixe: true, vitesse, classe: "gris" },
      { id: "mat", forme: "boite", x, y: 146, largeur: 6, hauteur: 120, fixe: true, suit: "bateau", classe: "e" },
    ],
    cibles, reglages, trace, objectif, alt,
  });
}
// La cible au pied du mât, qui avance avec le bateau.
const PIED_DU_MAT = { id: "pied", x: 84, y: 198, r: 14, suit: "bateau", nom: "le pied du mât" };
const VITESSES_DU_BATEAU = [{ cle: "vitesse", corps: "bateau", nom: "Le bateau", valeurs: [{ nom: "arrêté", valeur: 0 }, { nom: "lent", valeur: 60 }, { nom: "rapide", valeur: 140 }] }];

// La chronophotographie de la seconde (chute11) : le monde du mouvement. Le curseur, la flèche de la
// vitesse, part de la deuxième image M₁ (70, 116 en cloche ; 70, 85 à l'horizontale), ou de
// l'image « depuis » qu'on lui donne (M₅, en cloche : 190, 116).
function chronophoto({ lancer, depuis, reglages, objectif, alt }) {
  const mouvement = lancer === undefined ? { mode: "chrono" } : { mode: "chrono", lancer };
  const [x, y] = depuis ?? [70, lancer === 2 ? 85 : 116];
  const figure = { type: "atelier", monde: "mouvement", vue: [320, 280], mouvement, corps: [{ id: "f", forme: "disque", x, y, r: 12, classe: "p", nom: "la flèche" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LANCER = { cle: "lancer", nom: "Le lancer" };
// Le même réglage, le lancer horizontal d'abord : l'atelier s'ouvre sur la première valeur.
const LANCER_HORIZONTAL_D_ABORD = { ...LANCER, valeurs: [{ nom: "horizontal", valeur: 2 }, { nom: "en cloche", valeur: 1 }, { nom: "sans élan", valeur: 3 }] };

// Dix lâchers, dix temps (chute12, 14 décembre 2026) : le monde du mouvement, mode « dix ». Le curseur prend les
// mesures une à une, de 1 à 20 : x = 40 + 240 × (n − 1) ÷ 19.
function dixLachers({ releve, x = 40, reglages, objectif, alt }) {
  const mouvement = releve === undefined ? { mode: "dix" } : { mode: "dix", releve };
  const figure = { type: "atelier", monde: "mouvement", vue: [320, 280], mouvement, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom: "les mesures" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const RELEVE = { cle: "releve", nom: "Le relevé" };

// De plus en plus vite (chute6, la première, P1, 17 décembre 2026) : le monde de la pente, mode « crans ». Le
// curseur est l'instant t, de 0 à 2 s, sur la glissière du bas : x = 40 + 240 × t ÷ 2.
function lesCrans({ t = 0, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "pente", vue: [320, 280], pente: { mode: "crans" }, corps: [{ id: "t", forme: "disque", x: Math.round(40 + 120 * t), y: 256, r: 11, classe: "p", nom: "l'instant" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const ASTRE = { cle: "planete", nom: "L'astre" };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  chute1: {
    accroche: [
      "Tu es assis dans un train qui roule. Sur le quai d'une gare, une dame te regarde passer.",
      "Ton voisin de siège dit : « Tu ne bouges pas. » La dame du quai dit : « Tu bouges ! »",
      "Qui a raison ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 150],
      alt: "Un wagon roule vers la droite. Derrière ses fenêtres, toi et ton voisin, assis. Sur le quai, un lampadaire et une dame debout qui regarde le train.",
      svg: `<line class="t" x1="8" y1="121" x2="312" y2="121"/>
        ${wagon(20)}
        <text class="gras rouge" x="56" y="44" text-anchor="middle">toi</text>
        <text class="gras" x="114" y="44" text-anchor="middle">ton voisin</text>
        <path class="t t-accent epais" d="M164 80h30M186 72l9 8-9 8"/>
        ${lampadaire(232)}
        <circle class="c" cx="282" cy="74" r="8"/>
        <path class="t" d="M282 82v22M282 104l-8 17M282 104l8 17M272 92h20"/>
        <text class="gras" x="282" y="141" text-anchor="middle">la dame</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Ton voisin : tu es assis, tu ne bouges pas" },
        { id: "b", texte: "La dame : le train t'emporte, donc tu bouges" },
        { id: "c", texte: "Les deux : tout dépend de qui regarde" },
      ],
      bonne: "c",
      relectures: {
        a: "Ton voisin a raison, mais la dame aussi. Vu du train, tu restes à ta place. Vu du quai, tu files avec le wagon. Il manquait un bout à la phrase : tu ne bouges pas par rapport à quoi ?",
        b: "La dame a raison, mais ton voisin aussi. Vu du quai, tu files avec le wagon. Vu du train, tu restes à ta place. Il manquait un bout à la phrase : tu bouges par rapport à quoi ?",
        c: "Gagné. Par rapport au train, tu es immobile. Par rapport au quai, tu es en mouvement. Les deux phrases sont vraies en même temps.",
      },
    },
    gestes: [
      {
        bouton: "Regarder depuis le wagon",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Le wagon seul. Toi et ton voisin êtes assis côte à côte : l'écart entre vous deux ne change pas.",
          svg: `<line class="t" x1="60" y1="121" x2="260" y2="121"/>
            ${wagon(95)}
            <text class="gras rouge" x="131" y="44" text-anchor="middle">toi</text>
            <text class="gras" x="189" y="44" text-anchor="middle">ton voisin</text>
            <line class="t t-rouge" x1="141" y1="78" x2="179" y2="78"/>
            <text class="doux" x="160" y="142" text-anchor="middle">toujours le même écart</text>`,
        },
        texte: "Vu du wagon, tu restes à la même place : toujours à côté de ton voisin, toujours devant la même fenêtre. Par rapport au train, tu es immobile.",
      },
      {
        bouton: "Regarder depuis le quai",
        figure: {
          type: "dessin",
          vue: [330, 150],
          alt: "Vu du quai : le wagon est dessiné deux fois, d'abord à gauche du lampadaire, puis à droite. Le lampadaire n'a pas bougé, le wagon et toi avez avancé.",
          svg: `<line class="t" x1="6" y1="121" x2="324" y2="121"/>
            ${wagon(8, 0.35)}
            ${lampadaire(164)}
            ${wagon(190)}
            <text class="gras rouge" x="226" y="44" text-anchor="middle">toi</text>
            <text class="doux" x="73" y="142" text-anchor="middle">avant</text>
            <text class="doux" x="255" y="142" text-anchor="middle">un instant après</text>`,
        },
        texte: "Vu du quai, le lampadaire ne bouge pas. Toi, tu passes devant lui, puis tu t'éloignes. Par rapport au quai, tu es en mouvement, à la vitesse du train.",
      },
      {
        bouton: "Mettre les deux ensemble",
        figure: null,
        texte: "Les deux ont raison. Dire « ça bouge » tout court ne suffit pas : il faut dire par rapport à quoi. Assis dans le train, tu es immobile par rapport au train, et en mouvement par rapport au quai.",
      },
    ],
    aRefaire: "En voiture ou en bus, regarde le siège devant toi, puis un arbre au bord de la route. Par rapport auquel des deux bouges-tu ? Par rapport auquel es-tu immobile ?",
    defis: [
      {
        type: "choix",
        consigne: "Tu es debout sur un escalier mécanique qui monte, sans marcher. Par rapport à quoi es-tu immobile ?",
        reponses: [
          { id: "a", texte: "Le mur du magasin" },
          { id: "b", texte: "La marche sous tes pieds" },
          { id: "c", texte: "Le sol du rez-de-chaussée" },
        ],
        bonne: "b",
        relectures: {
          a: "Le mur défile à côté de toi : par rapport à lui, tu montes. Cherche ce qui monte avec toi.",
          b: "Oui. La marche monte avec toi : tes pieds ne la quittent pas. Par rapport à elle, tu es immobile. Par rapport au mur, tu montes.",
          c: "Le rez-de-chaussée s'éloigne sous toi : par rapport à lui, tu montes. Cherche ce qui monte avec toi.",
        },
      },
      {
        type: "cocher",
        consigne: "Un bateau descend la rivière. Un marin dort dans sa cabine. Coche tout ce par rapport à quoi le marin est en mouvement.",
        elements: [
          { id: "a", texte: "Son lit" },
          { id: "b", texte: "Un arbre sur la berge" },
          { id: "c", texte: "Le mât du bateau" },
          { id: "d", texte: "Un pêcheur assis sur la berge" },
          { id: "e", texte: "Un pont au-dessus de la rivière" },
        ],
        bonnes: ["b", "d", "e"],
        reussi: "Oui. Le marin dort sans bouger par rapport au bateau, donc par rapport à son lit et au mât. Mais le bateau l'emporte : il bouge par rapport à l'arbre, au pêcheur et au pont.",
        rate: "Pas tout à fait. Sépare ce qui voyage avec le bateau de ce qui reste au bord de la rivière.",
      },
      {
        type: "choix",
        consigne: "Tu es dans un train, en gare. Par la fenêtre, tu ne vois que le train voisin, qui glisse doucement vers l'arrière. Sans regarder le quai, que peux-tu affirmer ?",
        reponses: [
          { id: "a", texte: "Mon train vient de partir" },
          { id: "b", texte: "L'un des trains bouge par rapport à l'autre, c'est tout" },
          { id: "c", texte: "C'est le train voisin qui part" },
        ],
        bonne: "b",
        relectures: {
          a: "Peut-être. Mais si c'était le train voisin qui partait dans l'autre sens, tu verrais exactement la même chose. Pour dire lequel roule, il faut un autre repère : le quai.",
          b: "Oui. Par cette fenêtre, on voit seulement qu'un train bouge par rapport à l'autre. Pour savoir lequel roule par rapport à la gare, il faut regarder le quai.",
          c: "Peut-être. Mais si c'était ton train qui partait vers l'avant, tu verrais exactement la même chose. Pour dire lequel roule, il faut un autre repère : le quai.",
        },
      },
    ],
    mots: [
      { mot: "Le mouvement est relatif", texte: "Un objet bouge toujours par rapport à un autre. Dire « il bouge » tout court n'a pas de sens." },
      { mot: "Le référentiel", texte: "L'objet qu'on choisit pour dire si ça bouge : le train, le quai, la Terre. C'est le nom que lui donnent les physiciens." },
      { mot: "Immobile et en mouvement", texte: "On peut être les deux à la fois. Le voyageur assis est immobile par rapport au train, et en mouvement par rapport au quai." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chute2: {
    accroche: [
      "Deux billes roulent sur une table, une rouge et une bleue. Un appareil garde une image tous les dixièmes de seconde.",
      "On réunit toutes les images sur une seule photo : chaque bille y apparaît plusieurs fois.",
      "Laquelle des deux roule le plus vite ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 124],
      alt: "Deux rangées de cinq points. Les points de la bille rouge sont serrés. Ceux de la bille bleue sont trois fois plus écartés.",
      svg: `<text class="gras rouge" x="22" y="24">bille rouge</text>
        ${trace([30, 50, 70, 90, 110], 44, "rouge")}
        <text class="gras bleu" x="22" y="78">bille bleue</text>
        ${trace([30, 90, 150, 210, 270], 98, "bleu")}`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "La rouge : ses images se suivent de près" },
        { id: "b", texte: "La bleue : ses images sont loin les unes des autres" },
        { id: "c", texte: "Impossible à dire sans chronomètre" },
      ],
      bonne: "b",
      relectures: {
        a: "Des images serrées donnent une impression de rafale. Mais le temps entre deux images est le même pour les deux billes : si la rouge a peu avancé, c'est qu'elle est lente. La plus rapide est la bleue.",
        b: "Gagné. Entre deux images, il s'écoule toujours le même temps. Celle qui avance le plus pendant ce temps est la plus rapide : la bleue.",
        c: "Le chronomètre est déjà dans la photo : entre deux images, il s'écoule toujours un dixième de seconde. Il reste à comparer les écarts. La plus rapide est la bleue.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer la rouge",
        figure: { type: "droite", de: 0, a: 24, pas: 2, marques: [0, 2, 4, 6, 8].map((x) => ({ x, classe: "rouge" })), alt: "Une règle graduée en centimètres, de 0 à 24. La bille rouge est en 0, 2, 4, 6 et 8." },
        texte: "On pose une règle le long de la photo. Entre deux images, la bille rouge avance de 2 cm, à chaque fois.",
      },
      {
        bouton: "Mesurer la bleue",
        figure: { type: "droite", de: 0, a: 24, pas: 2, marques: [0, 6, 12, 18, 24].map((x) => ({ x, classe: "bleu" })), alt: "La même règle. La bille bleue est en 0, 6, 12, 18 et 24." },
        texte: "Entre deux images, la bleue avance de 6 cm. Dans le même temps, elle fait trois fois plus de chemin que la rouge : elle va trois fois plus vite.",
      },
      {
        bouton: "Regarder une bille qui ralentit",
        figure: { type: "droite", de: 0, a: 24, pas: 2, marques: [0, 8, 14, 18, 20].map((x) => ({ x, classe: "vert" })), alt: "La même règle. Une bille verte est en 0, 8, 14, 18 et 20 : ses écarts rapetissent." },
        texte: "Cette bille verte ralentit : ses écarts valent 8 cm, puis 6, puis 4, puis 2. Des positions écartées : elle va vite. Des positions serrées : elle va lentement. L'écart mesure la vitesse.",
      },
    ],
    aRefaire: "Dehors, demande à quelqu'un de taper dans ses mains à un rythme bien régulier. À chaque tape, trace un trait de craie là où tu es. Fais-le en marchant, puis en courant, et compare les écarts.",
    defis: [
      {
        type: "choix",
        consigne: "Trois voitures-jouets, A, B et C, sont photographiées de la même façon, à intervalles réguliers. Laquelle roule le plus lentement ?",
        figure: {
          type: "dessin",
          vue: [300, 120],
          alt: "Trois rangées de cinq points. Rangée A : des écarts moyens. Rangée B : des points très serrés. Rangée C : des points très écartés.",
          svg: `<text class="gras" x="14" y="29">A</text>
            ${trace([44, 74, 104, 134, 164], 24, "p", 5)}
            <text class="gras" x="14" y="65">B</text>
            ${trace([44, 56, 68, 80, 92], 60, "p", 5)}
            <text class="gras" x="14" y="101">C</text>
            ${trace([44, 99, 154, 209, 264], 96, "p", 5)}`,
        },
        reponses: [{ id: "a", texte: "La voiture A" }, { id: "b", texte: "La voiture B" }, { id: "c", texte: "La voiture C" }],
        bonne: "b",
        relectures: {
          a: "A avance moins que C entre deux images, mais plus que B. La plus lente est celle dont les positions sont les plus serrées.",
          b: "Oui. Les positions de B sont les plus serrées : entre deux images, elle avance à peine. C'est la plus lente.",
          c: "C a les positions les plus écartées : entre deux images, c'est elle qui avance le plus. C'est la plus rapide, pas la plus lente.",
        },
      },
      {
        type: "nombre",
        consigne: "Sur une photo, une bille avance de 4 cm entre deux images. Une autre bille, filmée par le même appareil, va deux fois plus vite. De combien de centimètres avance-t-elle entre deux images ?",
        attendu: 8,
        unite: "cm",
        reussi: "Oui : deux fois plus vite, c'est deux fois plus de chemin dans le même temps. 2 × 4 = 8 cm.",
        rate: "Le temps entre deux images ne change pas. Une bille deux fois plus rapide fait, pendant ce temps, deux fois plus de chemin.",
        indices: {
          "2": "Tu as divisé par 2 : c'est l'écart d'une bille deux fois plus lente. Plus vite, c'est un écart plus grand.",
          "6": "Tu as ajouté 2. Deux fois plus vite, ce n'est pas 2 cm de plus : l'écart est multiplié par 2.",
        },
      },
      {
        type: "choix",
        consigne: "Le même appareil photographie deux billes. La verte laisse 9 points, écartés de 1 cm. La jaune laisse 3 points, écartés de 4 cm. Laquelle va le plus vite ?",
        figure: {
          type: "dessin",
          vue: [320, 112],
          alt: "Deux rangées de même longueur. La bille verte : neuf points serrés. La bille jaune : trois points très écartés, le premier et le dernier alignés avec ceux de la verte.",
          svg: `<text class="gras" x="32" y="20">bille verte : 9 points</text>
            ${trace([40, 70, 100, 130, 160, 190, 220, 250, 280], 38, "vert", 6)}
            <text class="gras" x="32" y="74">bille jaune : 3 points</text>
            ${trace([40, 160, 280], 92, "jaune", 6)}`,
        },
        reponses: [
          { id: "a", texte: "La verte : elle a laissé plus de points" },
          { id: "b", texte: "Aucune : les deux traces ont la même longueur" },
          { id: "c", texte: "La jaune : ses points sont plus écartés" },
        ],
        bonne: "c",
        relectures: {
          a: "Plus de points, cela veut seulement dire qu'on l'a photographiée plus longtemps. Regarde l'écart entre deux points voisins : 1 cm pour la verte, 4 cm pour la jaune.",
          b: "Même longueur, oui : 8 cm. Mais la jaune les parcourt en 2 intervalles, et la verte en 8. Ce n'est pas la longueur de la trace qui compte, c'est l'écart entre deux points.",
          c: "Oui. Entre deux images, la jaune avance de 4 cm et la verte de 1 cm seulement. Le nombre de points ne dit rien de la vitesse : c'est l'écart qui compte.",
        },
      },
    ],
    mots: [
      { mot: "La chronophotographie", texte: "Plusieurs images d'un même mouvement, prises à intervalles réguliers et réunies sur une seule photo." },
      { mot: "L'écart", texte: "Le chemin parcouru entre deux images. Un objet lent laisse des positions serrées, un objet rapide des positions écartées." },
      { mot: "La vitesse", texte: "Le chemin parcouru pendant un temps donné. Le temps entre deux images est toujours le même : l'écart mesure donc la vitesse." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chute3: {
    accroche: [
      "Sur Terre, quand on lâche ensemble un marteau et une plume, le marteau arrive le premier.",
      "Un astronaute refait l'expérience sur la Lune, où il n'y a pas d'air. Il lâche les deux en même temps, de la même hauteur.",
      "Qui touche le sol en premier ?",
    ],
    figure: chute(
      "gris",
      "sur la Lune, sans air",
      `${marteau(100, 40)}${plume(200, 40)}
      <line class="d" x1="50" y1="68" x2="250" y2="68"/>
      <text class="petit doux" x="150" y="84" text-anchor="middle">même hauteur</text>
      <text class="gras rouge" x="100" y="128" text-anchor="middle">?</text>
      <text class="gras rouge" x="200" y="128" text-anchor="middle">?</text>`,
      "Sur le sol gris de la Lune, un marteau et une plume sont tenus à la même hauteur, prêts à être lâchés.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Les deux en même temps" },
        { id: "b", texte: "Le marteau : il est plus lourd" },
        { id: "c", texte: "Aucun des deux : sur la Lune, tout flotte" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Sans air pour retenir la plume, le marteau et la plume tombent côte à côte et touchent le sol ensemble.",
        b: "Sur Terre, le marteau gagne, c'est vrai. Mais ce n'est pas son poids qui le fait gagner : c'est l'air, qui retient la plume. Sur la Lune, sans air, les deux arrivent ensemble.",
        c: "Sur la Lune, rien ne flotte : les objets tombent, plus doucement que sur Terre, mais ils tombent. Et sans air pour retenir la plume, elle arrive en même temps que le marteau.",
      },
    },
    gestes: [
      {
        bouton: "Lâcher sur Terre",
        figure: chute(
          "vert",
          "sur Terre, dans l'air",
          `${marteau(100, 22, 0.3)}${marteau(100, 71, 0.5)}${marteau(100, 132)}
          ${plume(200, 22, 0.3)}<path class="d" d="M200 42q12 8 0 16q-12 8 0 16"/>${plume(200, 94)}`,
          "Sur Terre : le marteau est déjà au sol. La plume, elle, est encore en l'air, à mi-hauteur.",
        ),
        texte: "Sur Terre, l'air freine tout ce qui tombe. Il gêne beaucoup la plume, légère et large, et presque pas le marteau. Quand le marteau touche le sol, la plume est encore en l'air.",
      },
      {
        bouton: "Lâcher sur la Lune",
        figure: chute(
          "gris",
          "sur la Lune, sans air",
          `${marteau(100, 22, 0.3)}${marteau(100, 71, 0.5)}${marteau(100, 132)}
          ${plume(200, 22, 0.3)}${plume(200, 71, 0.5)}${plume(200, 132)}`,
          "Sur la Lune : image après image, le marteau et la plume sont à la même hauteur. Ils sont posés sur le sol au même moment.",
        ),
        texte: "Sur la Lune, pas d'air pour retenir la plume. Image après image, le marteau et la plume restent à la même hauteur, et ils touchent le sol ensemble. L'expérience a été faite pour de vrai, sur la Lune, en 1971.",
      },
    ],
    aRefaire: "Pose une petite feuille de papier bien à plat sur un gros livre, sans qu'elle dépasse. Lâche le livre à plat au-dessus d'un lit. La feuille le suit sans traîner : le livre lui ouvre le chemin dans l'air.",
    defis: [
      {
        type: "choix",
        consigne: "Deux feuilles de papier identiques. Tu en froisses une en boule bien serrée. Lâchées ensemble de la même hauteur, dans ta chambre, la boule arrive la première. Pourquoi ?",
        reponses: [
          { id: "a", texte: "La boule est devenue plus lourde" },
          { id: "b", texte: "L'air freine moins la boule que la feuille à plat" },
          { id: "c", texte: "La boule est plus dure" },
        ],
        bonne: "b",
        relectures: {
          a: "Froisser une feuille ne lui ajoute rien : elle pèse exactement pareil. Ce qui a changé, c'est sa forme, donc la prise qu'elle offre à l'air.",
          b: "Oui. Les deux feuilles pèsent pareil. La feuille à plat offre une grande surface à l'air, qui la retient. La boule, toute ramassée, passe presque sans être freinée.",
          c: "Dure ou molle, cela ne change pas la chute. Ce qui a changé, c'est la forme : la boule offre beaucoup moins de prise à l'air que la feuille à plat.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "Sans air, une plume tombe comme une pierre" },
          { id: "b", texte: "Sur la Lune, un objet lâché reste en l'air" },
          { id: "c", texte: "Sur Terre, c'est l'air qui retient la plume" },
          { id: "d", texte: "Sans air, le plus lourd arrive toujours le premier" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Sans air, tout tombe à la même vitesse, lourd ou léger. Et sur la Lune, les objets tombent bel et bien : rien n'y reste en l'air.",
        rate: "Pas tout à fait. Repense au marteau et à la plume sur la Lune : ils tombent tous les deux, et aucun ne gagne.",
      },
      {
        type: "choix",
        consigne: "Dans le sable, tu lâches ensemble, de la hauteur de tes genoux, une boule de pétanque et une balle de tennis. La boule est plus de dix fois plus lourde. Qui arrive en premier ?",
        reponses: [
          { id: "a", texte: "La boule de pétanque, bien avant la balle" },
          { id: "b", texte: "La balle de tennis, plus légère" },
          { id: "c", texte: "Les deux ensemble, ou presque" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est ce que tout le monde attend, et ce n'est pas ce qu'on voit. Sur une si petite chute, l'air n'a pas le temps de freiner la balle : elles arrivent ensemble. Dix fois plus lourd ne veut pas dire dix fois plus vite.",
          b: "Plus léger ne veut pas dire plus rapide. Sur une si petite chute, l'air ne freine presque ni l'une ni l'autre : elles arrivent ensemble.",
          c: "Oui. Ce n'est pas le poids qui décide de la vitesse de chute. Sur une si petite hauteur, l'air ne freine presque ni la boule ni la balle : elles touchent le sable ensemble.",
        },
      },
    ],
    mots: [
      { mot: "La résistance de l'air", texte: "L'air freine tout ce qui le traverse. Il gêne beaucoup un objet léger et large, comme une plume, et très peu un objet lourd et ramassé." },
      { mot: "Le vide", texte: "Un endroit sans air. À la surface de la Lune, c'est le vide." },
      { mot: "La chute libre", texte: "Une chute que rien ne freine. Sans air, tout tombe à la même vitesse : sur la Lune, en 1971, un marteau et une plume lâchés ensemble touchent le sol ensemble." },
    ],
  },

  // =====================================================================================
  // LE COLLÈGE
  // =====================================================================================
  chute4: {
    accroche: [
      "Une bille est lâchée. L'écran garde une image tous les dixièmes de seconde, et on les réunit sur une seule photo.",
      "Entre la première image et la deuxième, la bille est descendue de 5 cm. Les écarts suivants grandissent.",
      "De combien descend-elle entre la quatrième image et la cinquième ?",
    ],
    figure: chrono(["5 cm", "", "", "?"], null, "Cinq positions d'une bille le long d'une ligne verticale, de plus en plus écartées. Entre la première et la deuxième : 5 cm. Entre la quatrième et la cinquième : un point d'interrogation."),
    pari: {
      reponses: [
        { id: "a", texte: "De 35 cm : chaque écart gagne 10 cm" },
        { id: "b", texte: "De 5 cm : elle tombe à vitesse constante" },
        { id: "c", texte: "De 20 cm : chaque écart gagne 5 cm" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les écarts font 5, 15, 25, 35 cm : chacun dépasse le précédent de 10 cm. En longueurs de 5 cm, cela donne 1, 3, 5, 7.",
        b: "Si la bille tombait à vitesse constante, les images seraient toutes à 5 cm les unes des autres. Mais elles s'écartent : la bille va de plus en plus vite. Le dernier écart fait 35 cm.",
        c: "Les écarts grandissent, c'est juste, mais pas de 5 cm à chaque fois : à la règle, on lit 5, 15, 25, 35 cm. Chaque écart gagne 10 cm.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer chaque écart",
        figure: chrono(["5 cm", "15 cm", "25 cm", "35 cm"], null, "La même chronophotographie, avec les quatre écarts mesurés : 5, 15, 25 et 35 cm."),
        texte: "À la règle : 5 cm, puis 15, puis 25, puis 35. Chaque écart dépasse le précédent de 10 cm. Si on prend le premier écart comme unité, les écarts font 1, 3, 5, 7 longueurs : les nombres impairs, dans l'ordre.",
      },
      {
        bouton: "Compter depuis le départ",
        figure: chrono(["1", "3", "5", "7"], ["1", "4", "9", "16"], "La chronophotographie, avec à droite les écarts 1, 3, 5, 7 et à gauche la distance depuis le départ : 1, 4, 9, 16."),
        texte: "Depuis le départ : 1, puis 1 + 3 = 4, puis 4 + 5 = 9, puis 9 + 7 = 16. Ce sont les carrés : 1 × 1, 2 × 2, 3 × 3, 4 × 4. En deux dixièmes de seconde, la bille a fait quatre fois le chemin d'un dixième. La distance depuis le lâcher grandit comme le carré du temps.",
      },
      {
        bouton: "Lancer le film",
        figure: FILM_DE_LA_CHUTE,
        texte: "Lis le film, puis fais-le défiler avec le curseur : au début la bille avance à peine, à la fin elle file. La distance depuis le lâcher s'écrit d = ½ × g × t², avec g ≈ 9,8 m/s² sur Terre. En 1 s : ½ × 9,8 × 1 = 4,9 m, à peu près 5 m. En 2 s : ½ × 9,8 × 4 = 19,6 m, à peu près 20 m.",
      },
    ],
    aRefaire: "Une règle graduée contre un mur, un téléphone qui filme au ralenti, et une bille lâchée en haut de la règle. Fais défiler la vidéo image par image et relève la hauteur de la bille tous les dixièmes de seconde : retrouves-tu à peu près 5, 20 et 45 cm ?",
    defis: [
      {
        type: "nombre",
        consigne: "Pendant le premier dixième de seconde, la bille fait 1 longueur. Combien de longueurs a-t-elle parcourues depuis le départ au bout de 5 dixièmes de seconde ?",
        attendu: 25,
        unite: "longueurs",
        reussi: "Oui : 5 × 5 = 25. Ou bien, en additionnant les écarts : 1 + 3 + 5 + 7 + 9 = 25. Les deux calculs disent la même chose.",
        rate: "La distance depuis le départ grandit comme le carré du temps : au bout de 2 dixièmes, 4 longueurs ; au bout de 3, 9 longueurs…",
        indices: {
          "5": "5, c'est le nombre de dixièmes de seconde. La distance grandit comme le carré du temps : 5 × 5.",
          "9": "9, c'est le chemin pendant le cinquième dixième seul, le cinquième écart. Depuis le départ, on additionne : 1 + 3 + 5 + 7 + 9.",
          "16": "16, c'est au bout de 4 dixièmes de seconde. Il reste un écart à ajouter, le cinquième : 9.",
          "10": "Tu as doublé 5. Le carré de 5, c'est 5 × 5.",
        },
      },
      {
        type: "nombre",
        consigne: "Près du sol, d = ½ × g × t², avec g ≈ 9,8 m/s². Une pierre tombe d'une falaise pendant 3 s avant de toucher l'eau. De quelle hauteur est-elle tombée ? Arrondis au mètre.",
        attendu: 44,
        tolerance: 1,
        unite: "m",
        reussi: "Oui : ½ × 9,8 × 3 × 3 = 44,1 m, environ 44 m. Trois secondes de chute, c'est déjà un immeuble de quinze étages.",
        rate: "Calcule d'abord t² = 3 × 3, puis multiplie par 9,8, puis prends la moitié.",
        indices: {
          "15": "Tu as fait 5 × 3, comme si la pierre tombait de 5 m à chaque seconde. Mais elle accélère : c'est t² dans la formule, 3 × 3 = 9.",
          "88": "Tu as oublié le ½ : 9,8 × 9 = 88,2. La hauteur est la moitié.",
          "29": "Tu as fait 9,8 × 3. Il manque le carré du temps, 3 × 3 = 9, et le ½.",
          "30": "Tu as fait 9,8 × 3. Il manque le carré du temps, 3 × 3 = 9, et le ½.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une bille tombe pendant 2 s, une autre pendant 4 s, deux fois plus longtemps. La deuxième est tombée de combien de fois plus haut ?",
        reponses: [
          { id: "a", texte: "Deux fois plus haut" },
          { id: "b", texte: "Quatre fois plus haut" },
          { id: "c", texte: "Huit fois plus haut" },
        ],
        bonne: "b",
        relectures: {
          a: "Deux fois plus de temps ne fait pas deux fois plus de chemin : la bille va de plus en plus vite. La distance grandit comme le carré du temps : 2 × 2 = 4 et 4 × 4 = 16, quatre fois plus. Environ 20 m, puis 78 m.",
          b: "Oui. Le carré du temps : 2 × 2 = 4 et 4 × 4 = 16, quatre fois plus de chemin. Environ 20 m en 2 s, 78 m en 4 s.",
          c: "Huit, ce serait le cube. La distance grandit comme le carré du temps : 4 × 4 divisé par 2 × 2, cela fait 16 ÷ 4 = 4. Quatre fois plus haut.",
        },
      },
    ],
    mots: [
      { mot: "Le carré du temps", texte: "Depuis le lâcher, la distance parcourue est proportionnelle à t² : 1, 4, 9, 16. Deux fois plus de temps, quatre fois plus de chemin." },
      { mot: "Les nombres impairs", texte: "D'une image à la suivante, la bille fait 1, puis 3, puis 5, puis 7 longueurs. C'est la trace que laisse le carré : 1, 1 + 3 = 4, 4 + 5 = 9, 9 + 7 = 16." },
      { mot: "d = ½ g t²", texte: "Près du sol, g ≈ 9,8 m/s². En 1 s, une bille tombe de 4,9 m, environ 5 m ; en 2 s, de 19,6 m, environ 20 m. Galilée a trouvé cette loi sans chronomètre, en pesant l'eau d'un seau percé." },
    ],
  },
  // -------------------------------------------------------------------------------------
  chute5: {
    accroche: [
      "Lâche la bille du doigt, ou avec le bouton : en moins d'une seconde, elle est au sol. L'écran garde une marque tous les dixièmes de seconde et mesure les écarts.",
      "Trop vite pour tes yeux, trop vite pour un chronomètre. Galilée, en 1600, n'avait qu'une horloge à eau. Il a fait rouler sa bille sur une longue planche à peine penchée.",
      "Sur la planche, la bille descend-elle encore avec la loi de la chute, les écarts 1, 3, 5, 7 ?",
    ],
    figure: deCote({
      corps: [bille(160, 36)],
      trace: { chaque: 100 }, compteur: "ecarts",
      alt: "Un monde vu de côté, un sol en bas. Une bille rouge est retenue en l'air. Lâchée, elle tombe en laissant une marque tous les dixièmes de seconde ; un compteur donne les écarts en centimètres.",
    }),
    pari: {
      reponses: [
        { id: "a", texte: "Non : sur la planche, elle roule à vitesse constante" },
        { id: "b", texte: "Oui : 1, 3, 5, 7, mais chaque écart est plus petit" },
        { id: "c", texte: "Non : sur la planche, les écarts font 1, 2, 3, 4" },
      ],
      bonne: "b",
      relectures: {
        a: "Fais-la rouler, au geste suivant : les marques s'écartent de plus en plus. Sur la planche aussi, la bille prend de la vitesse. Seulement moins vite : les écarts font 1, 3, 5, 7, chacun plus petit qu'en chute libre.",
        b: "Gagné. La planche ne change pas la loi, elle la ralentit : les écarts font encore 1, 3, 5, 7, mais en centimètres au lieu de dizaines de centimètres. Et on a le temps de les mesurer.",
        c: "Les écarts 1, 2, 3, 4 voudraient dire que la vitesse grandit par à-coups irréguliers. Fais rouler la bille, au geste suivant : d'une demi-seconde à la suivante, chaque écart gagne 2, comme en chute libre : 1, 3, 5, 7.",
      },
    },
    gestes: [
      {
        bouton: "Faire rouler la bille sur la planche",
        figure: planchDouce({ alt: "La même scène, avec une longue planche à peine penchée qui descend vers la droite. La bille est retenue en haut, à gauche. Le compteur donne les écarts entre deux marques, toutes les demi-secondes." }),
        texte: "Sur une planche penchée de 1 pour 10, tout se passe au ralenti : plus de deux secondes pour descendre. Une marque toutes les demi-secondes : 12 cm, puis 36, 61, 85. Trois fois, cinq fois, sept fois le premier écart, à un centimètre près. C'est la loi de la chute, seulement plus lente.",
      },
      {
        bouton: "Pencher plus la planche",
        figure: plancheReglable({ alt: "Une planche plus courte dont on règle la pente : douce, moyenne ou raide. La bille est retenue en haut. Le compteur donne les écarts." }),
        texte: "Pente moyenne : 24, 72, 120 cm. Pente raide : 38, 114 cm, et la bille est déjà en bas. Plus la planche est raide, plus les écarts grandissent vite, mais toujours 1, 3, 5. La pente ne change pas la loi d = ½ a t² : elle change le nombre a. Planche verticale : a = g, c'est la chute de l'étape 4.",
      },
      {
        bouton: "Comprendre l'astuce de Galilée",
        figure: null,
        texte: "En 1600, ni chronomètre ni caméra. Galilée pesait l'eau coulée d'un seau percé pendant la descente : impossible sur une chute d'une demi-seconde. Sur une planche de sept mètres à peine penchée, la bille met plusieurs secondes, et l'eau pesée donne le temps. Le temps ne ralentit pas. La bille, si.",
      },
    ],
    aRefaire: "Pose une planche ou une étagère sur un gros livre, pour une pente douce, et filme au ralenti une bille lâchée en haut, une règle posée le long de la planche. Relève où est la bille toutes les demi-secondes : les écarts font-ils 1, 3, 5, 7 ?",
    defis: [
      {
        type: "atelier",
        consigne: "Règle la pente, puis lâche la bille en haut de la planche : elle doit passer dans le cerceau. Plus la pente est raide, plus la bille arrive vite au bout de la planche, et plus elle va loin.",
        figure: deCote({
          corps: [bille(26, null, "planche"), planche(100, 160, 180, 5.7)],
          cibles: [{ id: "cerceau", x: 265, y: 202, r: 15, nom: "le cerceau" }],
          reglages: PENTES,
          objectif: { corps: "bille", cible: "cerceau", mode: "passer" },
          alt: "Une planche courte, posée en hauteur, dont on règle la pente. La bille est retenue en haut. Un cerceau attend en l'air, à droite, à mi-hauteur entre le bout de la planche et le sol.",
        }),
        reussi: "Oui. Lâchée du même endroit, la bille arrive au bout de la planche d'autant plus vite que la pente est raide : c'est la même loi, avec un a plus grand. Pente douce, elle tombe trop court ; pente raide, elle saute par-dessus.",
        rate: "Essaie les trois pentes, avec « Recommencer » entre deux. Sur une pente douce, la bille arrive lentement et tombe près du bout de la planche ; sur une pente raide, elle file trop loin. Il y en a une qui va juste bien.",
      },
      {
        type: "nombre",
        consigne: "Sur une planche à peine penchée, une bille lâchée fait 10 cm pendant la première seconde. Depuis le départ, combien de centimètres a-t-elle parcourus au bout de 3 secondes ?",
        attendu: 90,
        unite: "cm",
        reussi: "Oui : 3 × 3 = 9, neuf fois 10 cm. Ou bien 10 + 30 + 50 = 90, les écarts 1, 3, 5. Sur la planche comme en chute libre, la distance grandit comme le carré du temps.",
        rate: "La distance depuis le départ grandit comme le carré du temps : au bout de 2 s, 2 × 2 = 4 fois 10 cm ; au bout de 3 s, 3 × 3 fois 10 cm.",
        indices: {
          "30": "Tu as fait 3 × 10, comme si la bille gardait sa vitesse. Elle accélère : c'est le carré du temps, 3 × 3 = 9 fois 10 cm.",
          "50": "50 cm, c'est le chemin pendant la troisième seconde seule, le troisième écart. Depuis le départ, on additionne : 10 + 30 + 50.",
          "60": "Tu as ajouté 10, 20 et 30. Les écarts font 1, 3, 5 fois le premier : 10 + 30 + 50.",
          "40": "40 cm, c'est au bout de 2 s : 2 × 2 = 4 fois 10 cm. Il reste le troisième écart, 50 cm.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Galilée penche sa planche deux fois moins. Il relève, à intervalles réguliers, les écarts entre deux marques. Que deviennent-ils ?",
        reponses: [
          { id: "a", texte: "Toujours 1, 3, 5, 7 : chacun à peu près deux fois plus petit" },
          { id: "b", texte: "1, 2, 3, 4 : une pente douce adoucit la loi" },
          { id: "c", texte: "Tous égaux : sur une pente douce, la bille garde sa vitesse" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. La pente change le nombre a, pas la loi : les écarts restent 1, 3, 5, 7 fois le premier, et le premier est à peu près deux fois plus petit. Une pente deux fois plus douce, c'est une chute deux fois plus lente à mesurer.",
          b: "Tu as regardé le réglage de la pente, au deuxième geste : douce, moyenne ou raide, les écarts font toujours 1, 3, 5. Ce qui change, c'est leur taille. La loi reste celle de la chute.",
          c: "Une bille qui garde sa vitesse laisse des marques à égale distance : c'est le palet sur la glace, pas la bille sur la pente. Même à peine penchée, la planche fait accélérer la bille : les écarts grandissent, 1, 3, 5, 7.",
        },
      },
    ],
    mots: [
      { mot: "Le plan incliné", texte: "Une planche penchée. La bille y descend avec la même loi qu'en chute libre, au ralenti : la distance depuis le départ grandit comme le carré du temps, les écarts font 1, 3, 5, 7." },
      { mot: "d = ½ a t²", texte: "Le nombre a dit à quel point ça accélère. Pente douce : a petit, descente longue. Pente raide : a grand. Planche verticale : a = g ≈ 9,8 m/s², c'est la chute libre." },
      { mot: "L'astuce de Galilée", texte: "Ralentir la chute pour pouvoir la mesurer, avec une planche et une horloge à eau. Le temps ne ralentit pas. La bille, si. Ça suffit." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chute7: {
    accroche: [
      "Un bateau file sur l'eau, à vitesse constante. Un marin est monté en haut du mât, une bouteille à la main.",
      "Il la lâche. Pendant qu'elle tombe, le bateau continue d'avancer. Lâche-la toi-même, quand tu veux, avec le bouton.",
      "Où la bouteille touche-t-elle le pont ?",
    ],
    figure: bateau({
      cibles: [PIED_DU_MAT],
      trace: { chaque: 100 },
      alt: "Un bateau vu de côté avance vers la droite sur l'eau. Une bouteille verte est retenue en haut du mât. Lâchée, elle laisse une marque tous les dixièmes de seconde. Une cible marque le pied du mât.",
    }),
    pari: {
      reponses: [
        { id: "a", texte: "Au pied du mât" },
        { id: "b", texte: "En arrière du mât : le bateau a avancé pendant la chute" },
        { id: "c", texte: "En avant du mât : elle est lancée vers l'avant" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. La bouteille avait la vitesse du bateau quand le marin l'a lâchée, et elle la garde en tombant. Elle avance autant que le mât : elle arrive à son pied.",
        b: "C'est ce que tout le monde attend. Mais lâche-la et regarde : la bouteille n'est pas immobile quand le marin ouvre la main, elle avance déjà avec le bateau. Elle garde cette vitesse en tombant, et arrive au pied du mât.",
        c: "Personne ne la lance : le marin ouvre la main. La bouteille garde la vitesse qu'elle avait, celle du bateau, ni plus ni moins. Elle avance exactement comme le mât : elle arrive à son pied.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la chute depuis le quai",
        figure: bateau({
          cibles: [PIED_DU_MAT],
          trace: { chaque: 100 },
          alt: "Le même bateau. Les marques de la bouteille sont gardées à leur place sur l'écran : vues du quai, elles dessinent une courbe qui part vers l'avant.",
        }),
        texte: "Vu du quai, la bouteille ne tombe pas tout droit : elle avance en tombant, et ses marques dessinent une courbe. Entre deux marques, elle avance toujours autant (la vitesse du bateau), et descend de plus en plus (la chute, 1, 3, 5, 7). Les deux mouvements se font en même temps, sans se gêner.",
      },
      {
        bouton: "Regarder la chute depuis le bateau",
        figure: bateau({
          cibles: [PIED_DU_MAT],
          trace: { chaque: 100, repere: "bateau" },
          alt: "Le même bateau. Cette fois, les marques de la bouteille avancent avec lui : vues du bateau, elles s'alignent le long du mât, à la verticale.",
        }),
        texte: "Vu du bateau, les mêmes marques s'alignent le long du mât : la bouteille est tombée tout droit, comme si le bateau était à quai. Le marin du mât et la dame du quai (étape 1) ont tous les deux raison : une verticale pour l'un, une courbe pour l'autre, et le même point d'arrivée.",
      },
      {
        bouton: "Changer la vitesse du bateau",
        figure: bateau({
          cibles: [PIED_DU_MAT],
          reglages: VITESSES_DU_BATEAU,
          trace: { chaque: 100 },
          alt: "Le même bateau, dont on règle la vitesse : arrêté, lent ou rapide. La bouteille est retenue en haut du mât.",
        }),
        texte: "Arrêté, lent, rapide : la bouteille arrive toujours au pied du mât, et toujours après le même temps de chute. Avancer ne la fait pas tomber plus vite ni plus lentement. Avancer n'empêche pas de tomber, et tomber n'empêche pas d'avancer.",
      },
    ],
    aRefaire: "Dans un bus ou un train qui roule bien droit, lâche une pièce devant toi, à hauteur d'épaule : elle tombe à tes pieds, pas en arrière. Elle avance avec toi, comme la bouteille avec le bateau. Dehors, refais-le en marchant d'un bon pas.",
    defis: [
      {
        type: "atelier",
        consigne: "Le marin tient la bouteille au bout d'une perche, derrière le bateau. Lâche-la au bon moment pour qu'elle tombe dans la bouée. Attention : en tombant, elle continue d'avancer.",
        figure: bateau({
          x: 90, poupe: true,
          cibles: [{ id: "bouee", x: 150, y: 220, r: 14, classe: "rouge", nom: "la bouée" }],
          trace: { chaque: 100 },
          objectif: { corps: "bouteille", cible: "bouee", mode: "passer" },
          alt: "Le bateau avance vers la droite. La bouteille est retenue derrière sa poupe, au bout d'une perche. Une bouée rouge flotte sur l'eau, devant le bateau.",
        }),
        reussi: "Oui. Tu l'as lâchée avant d'arriver au-dessus de la bouée : pendant sa chute, la bouteille a continué d'avancer avec la vitesse du bateau, et c'est là qu'elle est tombée.",
        rate: "Si tu la lâches juste au-dessus de la bouée, elle tombe plus loin : elle garde la vitesse du bateau pendant sa chute. Lâche-la un peu avant, et recommence autant de fois qu'il faut.",
      },
      {
        type: "nombre",
        consigne: "Un grand voilier avance à 4 m/s. Du haut du mât, une bouteille met 1 s à tomber sur le pont. Vue du quai, de combien de mètres la bouteille a-t-elle avancé pendant sa chute ?",
        attendu: 4,
        unite: "m",
        reussi: "Oui : elle garde la vitesse du bateau, 4 m/s pendant 1 s, soit 4 m. Le mât aussi a avancé de 4 m : elle tombe à son pied. Vue du bateau, elle n'a pas avancé du tout.",
        rate: "Vue du quai, la bouteille avance pendant sa chute, à la vitesse du bateau : 4 m chaque seconde.",
        indices: {
          "0": "Vue du bateau, oui, zéro : elle tombe le long du mât. Mais vue du quai, elle garde la vitesse du bateau : 4 m en 1 s.",
          "5": "5 m, c'est à peu près la hauteur de chute en 1 s (½ × 9,8). On demande ce qu'elle a avancé : 4 m/s pendant 1 s.",
          "8": "Tu as compté 2 s, ou doublé la vitesse. La chute dure 1 s, à 4 m/s.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Juste après que le marin a lâché la bouteille, le bateau freine brusquement. Où tombe-t-elle ?",
        reponses: [
          { id: "a", texte: "Au pied du mât, comme toujours" },
          { id: "b", texte: "En avant du mât : elle garde sa vitesse, le bateau perd la sienne" },
          { id: "c", texte: "En arrière du mât : le bateau la dépasse" },
        ],
        bonne: "b",
        relectures: {
          a: "Au pied du mât, c'est quand le bateau garde sa vitesse. Ici il freine : le mât ralentit, pas la bouteille, qui est déjà en l'air et que rien ne retient. Elle le dépasse.",
          b: "Oui. En l'air, rien ne freine la bouteille : elle garde la vitesse qu'elle avait. Le bateau, lui, ralentit. Elle tombe en avant du mât. C'est aussi pour ça qu'on est projeté vers l'avant quand une voiture freine.",
          c: "Pour la dépasser, le bateau devrait aller plus vite qu'elle. Il freine : c'est elle qui va plus vite que lui, et elle tombe en avant du mât.",
        },
      },
    ],
    mots: [
      { mot: "Deux mouvements à la fois", texte: "Un objet lâché garde la vitesse qu'il avait. La chute s'ajoute à ce mouvement, elle ne le remplace pas : il avance et il tombe en même temps." },
      { mot: "Vu du quai, vu du bateau", texte: "Vue du bateau, la bouteille tombe tout droit. Vue du quai, elle suit une courbe. Les deux sont vraies : le mouvement dépend de celui qui regarde (étape 1), le point d'arrivée, non." },
      { mot: "Le pied du mât", texte: "Jack Sparrow lâche sa bouteille de rhum du haut du mât du Black Pearl, toutes voiles dehors : elle tombe au pied du mât, pas derrière. Il peut la rattraper sans bouger." },
    ],
  },

  // ---- Étape 6 (première, 17 décembre 2026, P1) : de plus en plus vite, dans le monde de la pente, mode « crans »
  chute6: {
    accroche: [
      "Une bille tombe, sans air. Sa position, en fonction du temps, dessine une courbe qui se creuse.",
      "La loupe lit la pente de cette courbe : c'est la vitesse. Puis on lit la pente de la vitesse.",
      "Que vaut cette pente de la pente ?",
    ],
    figure: lesCrans({ t: 0.5, alt: "Trois repères empilés : la position de la bille selon le temps, une courbe qui se creuse ; sa vitesse, une droite qui monte ; son accélération, une droite plate." }),
    pari: {
      reponses: [
        { id: "a", texte: "Elle grandit, comme la vitesse" },
        { id: "b", texte: "Elle reste la même : 9,8 m/s²" },
        { id: "c", texte: "Elle est nulle : la bille tombe régulièrement" },
      ],
      bonne: "b",
      relectures: {
        a: "La vitesse grandit, mais toujours du même pas : 9,8 m/s de plus chaque seconde. La pente de la vitesse ne change pas : c'est l'accélération, 9,8 m/s².",
        b: "Gagné. La vitesse est une droite qui monte : sa pente ne change pas. C'est l'accélération, la même à chaque instant : 9,8 m/s² sur la Terre.",
        c: "La bille ne tombe pas régulièrement : elle va de plus en plus vite. Sa vitesse change, de 9,8 m/s chaque seconde : l'accélération vaut 9,8 m/s², pas zéro.",
      },
    },
    gestes: [
      {
        bouton: "Avancer dans le temps",
        figure: lesCrans({ t: 0, alt: "Les trois repères et l'instant qu'on avance, de 0 à 2 s. Le compteur écrit la position, la vitesse et l'accélération." }),
        texte: "La position d = 4,9 t² se creuse ; sa pente, la vitesse v = 9,8 t, monte en droite ; la pente de cette droite, l'accélération, reste à 9,8 m/s². La loupe s'applique deux fois : la pente de la pente.",
      },
      {
        bouton: "Changer d'astre",
        figure: lesCrans({ t: 0, reglages: [ASTRE], alt: "Les trois repères, avec un réglage de l'astre : la Terre, Mars ou la Lune." }),
        texte: "Sur Mars, l'accélération vaut 3,7 m/s² ; sur la Lune, 1,6 m/s². La droite des vitesses y monte moins vite, mais elle reste une droite : l'accélération est constante, celle de l'astre.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Choisis Mars, et avance jusqu'à l'instant où la bille va à 3,7 m/s.",
        figure: lesCrans({
          t: 0, reglages: [ASTRE],
          objectif: { corps: "t", mode: "arreter", reglages: { planete: 2 }, mesure: { cle: "vitesse", min: 3.69, max: 3.71 } },
          alt: "Les trois repères de la chute, avec le réglage de l'astre ; ils s'ouvrent sur la Terre.",
        }),
        reussi: "Oui : à t = 1 s, v = 3,7 × 1 = 3,7 m/s. Sur Mars, la bille gagne 3,7 m/s chaque seconde.",
        rate: "Choisis Mars, puis avance l'instant : la vitesse grandit de 3,7 m/s à chaque seconde.",
      },
      {
        type: "nombre",
        consigne: "Sur la Terre, la position vaut d = 4,9 t². Quelle est la vitesse de la bille, en m/s, à t = 1,5 s ?",
        attendu: 14.7,
        unite: "m/s",
        reussi: "Oui : la vitesse est la dérivée de la position, v = 9,8 t, soit 9,8 × 1,5 = 14,7 m/s.",
        rate: "La vitesse est la pente de la position : la dérivée de 4,9 t² est 9,8 t.",
        indices: {
          "11.025": "11,025 m, c'est la position, 4,9 × 1,5². La vitesse en est la dérivée : 9,8 t.",
          "7.35": "Tu as calculé 4,9 × 1,5. La dérivée de 4,9 t² est 2 × 4,9 × t = 9,8 t.",
          "9.8": "9,8 m/s², c'est l'accélération. La vitesse, à 1,5 s, vaut 9,8 × 1,5.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une balle lancée vers le haut s'arrête un instant au sommet. Un élève dit : là, son accélération est nulle aussi. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : au sommet, plus rien ne bouge" },
          { id: "b", texte: "Non : la vitesse change toujours, 9,8 m/s² vers le bas" },
          { id: "c", texte: "Non : elle vaut le double au sommet" },
        ],
        bonne: "b",
        relectures: {
          a: "La vitesse est nulle un instant, mais elle change : positive avant, négative après. L'accélération dit ce changement, et il ne s'arrête jamais : 9,8 m/s² vers le bas.",
          b: "Oui. Une vitesse nulle n'est pas une vitesse qui ne change pas. Au sommet, la droite des vitesses passe par zéro, mais sa pente reste 9,8 m/s², vers le bas.",
          c: "L'accélération ne dépend pas de l'instant : la droite des vitesses a la même pente partout, 9,8 m/s², au sommet comme ailleurs.",
        },
      },
    ],
    mots: [
      { mot: "L'accélération", texte: "La pente de la vitesse, a = Δv ÷ Δt, en m/s² : la dérivée de la vitesse, donc la dérivée de la dérivée de la position. En chute libre sur la Terre : 9,8 m/s²." },
      { mot: "La chute libre", texte: "Une chute sans air : l'accélération est la même pour tous les corps, celle de l'astre. Galilée l'a montrée au plan incliné." },
    ],
  },
  // ---- Étape 11 (seconde) : la flèche de la vitesse ------------------------------------------
  chute11: {
    accroche: [
      "Une balle lancée en cloche, photographiée toutes les 0,1 s : sur la même photo, neuf images, de M₀ à M₈.",
      "Elle monte, cesse de monter au sommet, en M₃, puis redescend.",
      "Au sommet, quelle est sa vitesse ?",
    ],
    figure: chronophoto({ alt: "La chronophotographie d'une balle lancée en cloche : neuf points numérotés de M₀ à M₈, une image toutes les 0,1 s. Une flèche part de la balle, à l'image où l'on pose le curseur." }),
    pari: {
      reponses: [
        { id: "a", texte: "Nulle : au sommet, la balle s'arrête un instant" },
        { id: "b", texte: "Pas nulle : elle avance toujours vers l'avant" },
        { id: "c", texte: "Elle pointe vers le bas : la balle commence à tomber" },
      ],
      bonne: "b",
      relectures: {
        a: "Elle cesse de monter, pas d'avancer : de M₂ à M₄, elle parcourt 60 cm en 0,2 s, soit 3 m/s, à l'horizontale. Seule une balle lancée tout droit vers le haut s'arrête au sommet.",
        b: "Gagné. Au sommet, elle ne monte plus, mais elle avance encore : de M₂ à M₄, 60 cm en 0,2 s, soit 3 m/s, à l'horizontale. C'est sa vitesse la plus petite, jamais nulle.",
        c: "Au sommet, elle ne monte ni ne descend : sa vitesse est horizontale, 3 m/s vers l'avant. Ce qui pointe vers le bas, c'est ce qui change sa vitesse, le poids : la flèche va tourner, pas encore.",
      },
    },
    gestes: [
      {
        bouton: "Promener la flèche d'image en image",
        figure: chronophoto({ alt: "La même chronophotographie. En chaque image, la flèche de la vitesse suit le pointillé qui joint l'image d'avant à l'image d'après ; sa longueur dit la valeur." }),
        texte: "En chaque image, la flèche de la vitesse a la direction et le sens du mouvement : ceux du pointillé qui va de l'image d'avant à l'image d'après. Sa longueur dit la valeur : en M₂, M₁M₃ = 63 cm en 0,2 s, soit 3,16 m/s. Elle tourne, puis s'allonge.",
      },
      {
        bouton: "Comparer deux flèches qui se suivent",
        figure: chronophoto({ depuis: [190, 116], alt: "La même chronophotographie. À partir de M₂, la flèche de l'image d'avant est recopiée en gris au même point ; une petite flèche rouge, Δv, va de sa pointe à celle de la flèche." }),
        texte: "Dès M₂, la flèche de l'image d'avant est recopiée en gris au même point. Ce qui les sépare, la petite flèche rouge Δv, ne change jamais : 0,98 m/s, vers le bas. La vitesse change de 0,98 m/s toutes les 0,1 s, dans le sens du poids.",
      },
      {
        bouton: "Changer de lancer",
        figure: chronophoto({ lancer: 2, reglages: [LANCER_HORIZONTAL_D_ABORD], alt: "La chronophotographie, avec un réglage du lancer : à l'horizontale, en cloche, ou lâchée sans élan, tout droit vers le bas." }),
        texte: "Lancée à l'horizontale, ou lâchée sans élan, la balle n'a pas les mêmes flèches. Mais Δv, si : 0,98 m/s vers le bas, à chaque image. Le poids ne dépend pas de la façon dont on lance : il change la vitesse de la même façon.",
      },
    ],
    aRefaire: "Filme une balle qu'on lance en cloche devant un mur, téléphone posé, au ralenti. Image par image, marque la balle sur du papier calque posé sur l'écran : voilà ta chronophotographie. À la descente, les écarts entre deux points grandissent-ils ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis le lancer horizontal, et pose la flèche sur la première image où la vitesse dépasse 4 m/s.",
        figure: chronophoto({
          reglages: [LANCER],
          objectif: { corps: "f", mode: "arreter", reglages: { lancer: 2 }, mesure: { cle: "vitesse", min: 4, max: 4.5 } },
          alt: "La chronophotographie et son réglage du lancer ; elle s'ouvre sur le lancer en cloche.",
        }),
        reussi: "Oui : en M₃, 4,20 m/s. En M₂, 3,58 m/s seulement ; en M₄, déjà 4,94 m/s. Elle part à 3 m/s vers l'avant et gagne 0,98 m/s vers le bas à chaque image.",
        rate: "Choisis « horizontal », puis promène la flèche : le compteur écrit la vitesse à chaque image. Elle grandit d'image en image.",
      },
      {
        type: "nombre",
        consigne: "Sur une autre chronophotographie, une image toutes les 0,1 s, M₄M₆ mesure 1,2 m. Quelle est la vitesse en M₅, en m/s ?",
        attendu: 6,
        unite: "m/s",
        reussi: "Oui : 1,2 m ÷ 0,2 s = 6 m/s. De M₄ à M₆, il y a deux intervalles de 0,1 s : 0,2 s.",
        rate: "La vitesse en M₅ : la distance M₄M₆ divisée par la durée entre M₄ et M₆.",
        indices: {
          "12": "Tu as divisé par 0,1 s. Mais de M₄ à M₆, il y a deux intervalles : 0,2 s.",
          "0.24": "Tu as multiplié par 0,2. La vitesse, c'est la distance divisée par la durée.",
          "0.6": "Tu as divisé par 2. C'est par 0,2 s, la durée entre M₄ et M₆.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. En M₅, la flèche vaut 3,58 m/s ; en M₆, 4,20 m/s. Un élève dit : « elle a gagné 4,20 − 3,58 = 0,62 m/s, pas 0,98. » Qui a raison ?",
        reponses: [
          { id: "a", texte: "L'élève : elle a gagné 0,62 m/s" },
          { id: "b", texte: "Les deux : le gain dépend de l'image" },
          { id: "c", texte: "Les 0,98 m/s : on soustrait les flèches, pas leurs longueurs" },
        ],
        bonne: "c",
        relectures: {
          a: "4,20 − 3,58, c'est la différence des longueurs. Mais la flèche a aussi tourné : posées au même point, ses deux pointes sont à 0,98 m/s l'une de l'autre, vers le bas. Les longueurs ne se soustraient que pour deux flèches de même direction.",
          b: "Δv ne dépend pas de l'image : 0,98 m/s vers le bas, chaque fois. Ce qui dépend de l'image, c'est la différence des longueurs, 0,62 m/s ici, parce que la flèche tourne en même temps qu'elle s'allonge.",
          c: "Oui. La flèche a tourné : soustraire les longueurs oublie ce virage. Entre les pointes des deux flèches, posées au même point, il y a 0,98 m/s, vers le bas. La différence des longueurs ne vaut que pour une chute tout droit.",
        },
      },
    ],
    mots: [
      { mot: "Le vecteur vitesse", texte: "Une flèche : la direction et le sens du mouvement, et pour longueur la valeur de la vitesse. En M₂, elle suit M₁M₃, et vaut M₁M₃ ÷ 0,2 s." },
      { mot: "Une chronophotographie", texte: "Des images d'un même mouvement, prises à intervalles égaux (ici 0,1 s) et réunies sur une seule photo." },
      { mot: "La variation de la vitesse", texte: "Δv, la flèche qui va de la vitesse d'avant à celle d'après. Pour une balle lancée : 0,98 m/s vers le bas toutes les 0,1 s, dans le sens du poids." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 12 — « Dix lâchers, dix temps » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  chute12: {
    accroche: [
      "Une balle lâchée de 2 m tombe en 0,64 s : le calcul le dit.",
      "Vingt élèves la chronomètrent, chacun avec son téléphone : vingt temps, et pas deux pareils.",
      "Lequel est le bon ?",
    ],
    figure: dixLachers({ x: 154, alt: "Un chronomètre qui affiche la dixième mesure ; dessous, l'histogramme des dix premiers temps, des carrés empilés de 0,56 à 0,80 s, le trait de la moyenne et le pointillé de la vraie durée." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le temps qui revient le plus souvent" },
        { id: "b", texte: "Aucun seul : on prend la moyenne de tous" },
        { id: "c", texte: "Le plus petit : sur les autres, on a appuyé trop tard" },
      ],
      bonne: "b",
      relectures: {
        a: "Le plus fréquent n'est qu'un temps parmi les autres. Aucun n'est « le bon » : chacun a son petit retard du pouce. On les garde tous, et leur moyenne estime la durée : 0,66 s pour les dix premiers.",
        b: "Gagné. Chaque mesure se trompe un peu, dans un sens ou dans l'autre : la moyenne compense. Les dix premiers temps donnent 0,66 s ; l'écart-type, 0,06 s, dit de combien ils s'en écartent d'habitude.",
        c: "Le pouce est aussi en retard au départ : il se trompe dans les deux sens. Garder le plus petit temps, c'est garder le plus chanceux. On prend la moyenne de tous : 0,66 s pour les dix premiers.",
      },
    },
    gestes: [
      {
        bouton: "Prendre les mesures une à une",
        figure: dixLachers({ x: 154, reglages: [RELEVE], alt: "L'histogramme des mesures, avec un réglage du relevé : au chronomètre, ou en comptant les images d'une vidéo." }),
        texte: "Glisse le curseur : chaque mesure pose un carré dans l'histogramme. Les carrés s'entassent autour de 0,64 s, quelques-uns s'en écartent. La moyenne bouge beaucoup au début, puis presque plus. Passe à la vidéo : l'histogramme se resserre.",
      },
      {
        bouton: "Moyenne et écart-type",
        figure: { type: "tableau", entetes: ["vingt mesures", "au chronomètre", "à la vidéo"], lignes: [["la moyenne", "0,65 s", "0,64 s"], ["l'écart-type", "0,05 s", "0,01 s"], ["la vraie durée", "0,64 s", "0,64 s"]], alt: "Un tableau. Vingt mesures au chronomètre : moyenne 0,65 s, écart-type 0,05 s. À la vidéo : moyenne 0,64 s, écart-type 0,01 s. La vraie durée : 0,64 s." },
        texte: "La moyenne estime la durée ; l'écart-type mesure la dispersion : plus il est petit, plus les mesures sont serrées. À la main, l'écart-type est cinq fois plus grand qu'à la vidéo : l'instrument et la façon de mesurer décident.",
      },
    ],
    aRefaire: "Debout, lâche une balle à hauteur de tes yeux et chronomètre sa chute avec ton téléphone, dix fois. Note les dix temps : sont-ils pareils ? Calcule leur moyenne. Puis filme la chute au ralenti et compte les images : les temps sont-ils plus serrés ?",
    defis: [
      {
        type: "atelier",
        consigne: "Au chronomètre, parcours les mesures, et arrête-toi sur celle qui s'écarte le plus des autres.",
        figure: dixLachers({ objectif: { corps: "c", mode: "arreter", mesure: { cle: "valeur", min: 0.75, max: 0.8 } }, alt: "L'histogramme des mesures au chronomètre ; le curseur part de la première." }),
        reussi: "Oui : la septième, 0,78 s, quand les autres restent entre 0,58 et 0,71 s. Un pouce distrait, sans doute : l'histogramme la montre seule, à droite.",
        rate: "Regarde l'histogramme : un carré reste seul, loin à droite. Glisse jusqu'à ce qu'il s'allume.",
      },
      {
        type: "nombre",
        consigne: "Cinq élèves chronomètrent la même chute : 0,62 s, 0,66 s, 0,64 s, 0,70 s et 0,58 s. Quelle est la moyenne, en secondes ?",
        attendu: 0.64,
        unite: "s",
        reussi: "Oui : 0,62 + 0,66 + 0,64 + 0,70 + 0,58 = 3,20 s, et 3,20 ÷ 5 = 0,64 s.",
        rate: "Additionne les cinq temps, puis divise par le nombre de mesures.",
        indices: {
          "3.2": "C'est la somme des cinq temps : divise-la par 5.",
          "0.8": "Il y a cinq mesures, pas quatre : 3,20 ÷ 5.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dix mesures donnent 0,65 s de moyenne et 0,05 s d'écart-type. Une onzième donne 0,62 s. Faut-il la jeter ?",
        reponses: [
          { id: "a", texte: "Oui : elle n'est pas égale à la moyenne" },
          { id: "b", texte: "Non : elle s'écarte de moins d'un écart-type" },
          { id: "c", texte: "Oui : une seule mesure fausse gâche tout" },
        ],
        bonne: "b",
        relectures: {
          a: "Aucune mesure n'est égale à la moyenne, ou presque. 0,62 s est à 0,03 s de 0,65 s : moins d'un écart-type, 0,05 s. C'est la variabilité ordinaire : on la garde.",
          b: "Oui : 0,03 s d'écart, moins que l'écart-type. Les mesures s'écartent d'habitude d'environ 0,05 s : celle-ci est ordinaire. On ne jette une mesure que si l'on sait qu'elle est ratée.",
          c: "Elle n'est pas fausse : 0,03 s d'écart, moins que l'écart-type de 0,05 s. Et même une mesure ratée pèse peu dans une moyenne de onze : c'est l'intérêt d'en prendre beaucoup.",
        },
      },
    ],
    mots: [
      { mot: "La variabilité", texte: "Mesurer plusieurs fois la même grandeur donne des valeurs un peu différentes : ce n'est pas une faute, c'est la mesure." },
      { mot: "La moyenne", texte: "La somme des mesures divisée par leur nombre : la meilleure estimation de la valeur cherchée." },
      { mot: "L'écart-type", texte: "De combien les mesures s'écartent d'habitude de leur moyenne : petit, elles sont serrées ; grand, dispersées." },
    ],
  },
};
