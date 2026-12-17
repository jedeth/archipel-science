/*
  ÎLE « LA GRANDE ROUE » : LES FICHES DES ÉTAPES DU COLLÈGE
  =========================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) : la première de l'île,
  écrite le 14 décembre 2026 parce qu'elle manquait au parcours de maths de la seconde
  (chapitre « La géométrie plane ») :
    roue1 « La nacelle » : le sinus comme une hauteur.

  Le fil de l'île : une grande roue de rayon 1 tourne. La hauteur de la nacelle au-dessus de
  l'axe, au fil du tour, dessine une vague : c'est le sinus de l'angle parcouru. Dans un
  triangle rectangle, c'est aussi le côté opposé divisé par l'hypoténuse. Les étapes suivantes
  (le radian, le cercle de rayon un, les angles qu'on connaît par cœur…) sont du lycée.

  Le film du geste 1 est écrit par imageDeLaRoue(), sur le modèle d'imageDeChute() (chute.js) :
  une image tous les 15°, de 0° à 360°.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;
// Un angle en degrés, passé en radians : c'est ce qu'attendent Math.sin et Math.cos.
const enRadians = (degres) => (degres * Math.PI) / 180;

// ---- La roue et le graphique de la hauteur, côte à côte -----------------------------------
// La même échelle des deux côtés : 50 points de dessin pour 1, le rayon de la roue. L'axe de
// la roue et le zéro du graphique sont à la même hauteur (y = 100) : un pointillé horizontal
// reporte la hauteur de la nacelle sur la courbe.
const ROUE = { x: 66, y: 100, rayon: 50 };
const GRAPHE = { gauche: 140, droite: 280, haut: 40, bas: 160 };   // de 0° à 360° en largeur
const xAngle = (degres) => n(GRAPHE.gauche + (degres / 360) * (GRAPHE.droite - GRAPHE.gauche));
const yHauteur = (h) => n(ROUE.y - ROUE.rayon * h);
// Le point de la roue à l'angle « degres », compté depuis l'axe, à droite, en tournant vers le
// haut (le sens contraire des aiguilles d'une montre). « rayon » : pour un point plus loin.
const surLaRoue = (degres, rayon = ROUE.rayon) => ({ x: n(ROUE.x + rayon * Math.cos(enRadians(degres))), y: n(ROUE.y - rayon * Math.sin(enRadians(degres))) });

// Un pointillé horizontal à la hauteur « y », de « x » jusqu'à « xFin », sur le graphique. Il
// s'interrompt juste avant le cadre, là où sont écrits les nombres 1, 0 et −1, pour les laisser lire.
const pointille = (y, x, xFin) => `<path class="d" d="M${x} ${y}H${GRAPHE.gauche - 20}M${GRAPHE.gauche} ${y}H${xFin}"/>`;

// Ce qui ne bouge pas : le pied de la roue, l'axe prolongé jusqu'au graphique (en pointillés),
// le cadre du graphique, ses hauteurs 1, 0 et −1, et les angles d'un tour.
function decor() {
  let svg = `<path class="t" d="M${ROUE.x} ${ROUE.y}L40 178M${ROUE.x} ${ROUE.y}L92 178M24 178H108"/>`;
  svg += pointille(ROUE.y, 8, GRAPHE.droite);
  svg += `<path class="t fin" d="M${GRAPHE.gauche} ${GRAPHE.haut}V${GRAPHE.bas}H${GRAPHE.droite}"/>`;
  for (const h of [1, 0, -1]) svg += `<text class="petit" x="${GRAPHE.gauche - 6}" y="${yHauteur(h) + 4}" text-anchor="end">${h < 0 ? "−1" : h}</text>`;
  for (const a of [0, 90, 180, 270, 360]) svg += `<text class="petit" x="${xAngle(a)}" y="174" text-anchor="middle">${a}°</text>`;
  svg += `<text class="petit doux" x="${GRAPHE.gauche + 6}" y="${GRAPHE.haut - 4}">ta hauteur</text>`;
  return svg;
}

/**
 * Une image du film : la roue a tourné de « degres » depuis le départ. Les huit rayons et les
 * nacelles tournent avec elle ; ta nacelle est la rouge. Un trait rouge, de l'axe à ta nacelle,
 * montre ta hauteur ; un pointillé la reporte sur le graphique, où la courbe est tracée jusque-là.
 * Reçoit : degres, de 0 à 360. Renvoie : le texte SVG de l'image.
 */
function imageDeLaRoue(degres) {
  let svg = decor(), rayons = "";
  for (let k = 0; k < 8; k++) {
    const p = surLaRoue(degres + 45 * k);
    rayons += `M${ROUE.x} ${ROUE.y}L${p.x} ${p.y}`;
  }
  svg += `<circle class="t" cx="${ROUE.x}" cy="${ROUE.y}" r="${ROUE.rayon}"/><path class="t fin" d="${rayons}"/>`;
  for (let k = 1; k < 8; k++) {
    const p = surLaRoue(degres + 45 * k);
    svg += `<circle class="c" cx="${p.x}" cy="${p.y}" r="4"/>`;
  }
  svg += `<circle class="e" cx="${ROUE.x}" cy="${ROUE.y}" r="3"/>`;
  // La courbe de ta hauteur, de 0° jusqu'à l'angle parcouru : un point tous les 5°.
  const h = Math.sin(enRadians(degres)), p = surLaRoue(degres), q = { x: xAngle(degres), y: yHauteur(h) };
  if (degres > 0) {
    const points = [];
    for (let a = 0; a < degres; a += 5) points.push(xAngle(a) + " " + yHauteur(Math.sin(enRadians(a))));
    points.push(q.x + " " + q.y);
    svg += `<polyline class="t t-rouge epais" points="${points.join(" ")}"/>`;
  }
  // Ta hauteur : de l'axe jusqu'à ta nacelle, puis reportée sur le graphique.
  svg += `<path class="t t-rouge epais" d="M${p.x} ${ROUE.y}V${p.y}"/>` + pointille(p.y, p.x, q.x);
  svg += `<circle class="rouge" cx="${p.x}" cy="${p.y}" r="6"/><circle class="rouge" cx="${q.x}" cy="${q.y}" r="4"/>`;
  return svg;
}

/**
 * La hauteur à l'angle « degres », écrite comme dans la règle de la carte : 0, 0,5, 1, −0,5 et
 * −1 sont exacts ; les autres sont arrondies au centième, avec « ≈ ».
 * Reçoit : degres, un multiple de 15. Renvoie : le texte (« ≈ 0,71 »).
 */
function hauteurEcrite(degres) {
  const centiemes = Math.round(Math.sin(enRadians(degres)) * 100);
  const exacte = degres % 90 === 0 || degres % 180 === 30 || degres % 180 === 150;
  return (exacte ? "" : "≈ ") + (centiemes < 0 ? "−" : "") + String(Math.abs(centiemes) / 100).replace(".", ",");
}

// Le film d'un tour : une image tous les 15°, de 0° à 360° (25 images), lu en 7,5 secondes, en
// boucle : au tour suivant, la vague recommence.
const ANGLES_DU_FILM = Array.from({ length: 25 }, (_, rang) => 15 * rang);
const FILM_DE_LA_ROUE = {
  type: "film",
  vue: [300, 190],
  duree: 7500,
  boucle: true,
  images: ANGLES_DU_FILM.map(imageDeLaRoue),
  legendes: ANGLES_DU_FILM.map((degres) => degres + "° : hauteur " + hauteurEcrite(degres)),
  alt: "Le film d'un tour, de 15° en 15° : la roue tourne, un trait rouge montre ta hauteur au-dessus de l'axe, et sa courbe se trace à côté : 0, puis 1, 0, −1 et 0.",
};

// Une flèche courbe au-dessus de la roue : le sens du tour.
function sensDuTour() {
  const arc = [];
  for (let a = 18; a <= 58; a += 5) {
    const p = surLaRoue(a, 60);
    arc.push(p.x + " " + p.y);
  }
  const pointe = surLaRoue(70, 60), dedans = surLaRoue(58, 55), dehors = surLaRoue(58, 65);
  return `<polyline class="t" points="${arc.join(" ")}"/><polygon class="e" points="${pointe.x} ${pointe.y} ${dedans.x} ${dedans.y} ${dehors.x} ${dehors.y}"/>`;
}

// Le triangle rectangle caché dans la roue, à 30° : l'hypoténuse (le rayon, 1), le côté opposé
// à l'angle (la hauteur, 0,5) et le côté adjacent, couché sur l'axe. sin 30° = 0,5 exactement.
function triangleDansLaRoue() {
  const C = { x: 80, y: 100 }, R = 64, a = enRadians(30);
  const N = { x: n(C.x + R * Math.cos(a)), y: n(C.y - R * Math.sin(a)) }, H = { x: N.x, y: C.y };
  const arc = [];
  for (let d = 0; d <= 30; d += 5) arc.push(n(C.x + 22 * Math.cos(enRadians(d))) + " " + n(C.y - 22 * Math.sin(enRadians(d))));
  // Le « 1 » au milieu du rayon, un peu au-dessus de lui.
  const un = { x: n((C.x + N.x) / 2 - 10 * Math.sin(a)), y: n((C.y + N.y) / 2 - 10 * Math.cos(a) + 4) };
  let svg = `<circle class="t fin" cx="${C.x}" cy="${C.y}" r="${R}"/><path class="d" d="M8 ${C.y}H${C.x + R + 8}"/>`;
  svg += `<polyline class="t fin" points="${arc.join(" ")}"/><text class="petit" x="110" y="96">30°</text>`;
  svg += `<path class="t epais" d="M${C.x} ${C.y}L${N.x} ${N.y}"/><path class="t" d="M${C.x} ${C.y}H${H.x}"/>`;
  svg += `<path class="t t-rouge epais" d="M${H.x} ${H.y}V${N.y}"/><path class="t fin" d="M${n(H.x - 8)} ${H.y}V${H.y - 8}H${H.x}"/>`;
  svg += `<circle class="e" cx="${C.x}" cy="${C.y}" r="3"/><circle class="rouge" cx="${N.x}" cy="${N.y}" r="6"/>`;
  svg += `<text class="gras" x="${un.x}" y="${un.y}" text-anchor="middle">1</text>`;
  svg += `<text class="gras rouge" x="${n(H.x + 8)}" y="${n((N.y + H.y) / 2 + 5)}">0,5</text>`;
  svg += `<text class="petit rouge" x="176" y="40">côté opposé</text><text class="petit rouge" x="176" y="54">= ta hauteur = 0,5</text>`;
  svg += `<text class="petit" x="176" y="76">hypoténuse</text><text class="petit" x="176" y="90">= le rayon = 1</text>`;
  svg += `<text class="gras" x="176" y="116">0,5 ÷ 1 = 0,5</text><text class="gras rouge" x="176" y="136">c'est sin 30°</text>`;
  return {
    type: "dessin",
    vue: [300, 176],
    alt: "La roue, ta nacelle à 30° du départ, et le triangle rectangle : le rayon, qui vaut 1, est l'hypoténuse ; ta hauteur, 0,5, est le côté opposé. 0,5 ÷ 1 = 0,5 : c'est sin 30°.",
    svg,
  };
}

// Deux tours de suite : la même vague, deux fois. Le premier tour en rouge, le second en couleur.
function deuxTours() {
  const G = { gauche: 34, droite: 286, zero: 72, unite: 44 };   // 720° sur 252 points
  const x = (a) => n(G.gauche + (a / 720) * (G.droite - G.gauche)), y = (h) => n(G.zero - G.unite * h);
  const tour = (de, classe) => {
    const points = [];
    for (let a = de; a <= de + 360; a += 5) points.push(x(a) + " " + y(Math.sin(enRadians(a))));
    return `<polyline class="${classe}" points="${points.join(" ")}"/>`;
  };
  let svg = `<path class="t fin" d="M${G.gauche} ${y(1) - 10}V${y(-1) + 10}"/><path class="d" d="M${G.gauche} ${G.zero}H${G.droite}"/>`;
  svg += `<path class="d" d="M${x(360)} ${y(1) - 6}V${y(-1) + 6}"/>`;
  for (const h of [1, 0, -1]) svg += `<text class="petit" x="${G.gauche - 6}" y="${y(h) + 4}" text-anchor="end">${h < 0 ? "−1" : h}</text>`;
  svg += tour(0, "t t-rouge epais") + tour(360, "t t-accent epais");
  svg += `<text class="petit" x="${G.gauche}" y="${y(-1) + 22}" text-anchor="middle">0°</text><text class="petit" x="${x(360)}" y="${y(-1) + 22}" text-anchor="middle">360°</text><text class="petit" x="${G.droite}" y="${y(-1) + 22}" text-anchor="end">720°</text>`;
  svg += `<text class="petit gras" x="${x(180)}" y="${y(-1) + 22}" text-anchor="middle">1er tour</text><text class="petit gras" x="${x(540)}" y="${y(-1) + 22}" text-anchor="middle">2e tour</text>`;
  return {
    type: "dessin",
    vue: [300, 148],
    alt: "Ta hauteur sur deux tours : une vague qui monte à 1, redescend à −1 et revient à 0 ; au deuxième tour, de 360° à 720°, la même vague recommence.",
    svg,
  };
}

// ---- Le monde de la roue (la première, P2, 17 décembre 2026) ----------------------------------
// Un atelier du monde de la roue (src/ateliers/mondes/roue.js). La nacelle, le curseur, se pose sur la
// roue à l'angle « deg » (en degrés, dans le sens direct depuis la droite) : centre (84 ; 150), rayon 58
// (40 pour la petite roue du mode « vague », celle par défaut).
function laRoue({ mode, deg = 0, reglages, objectif, alt }) {
  const R = mode === "vague" ? 40 : 58, a = (deg * Math.PI) / 180;
  const x = Math.round((84 + R * Math.cos(a)) * 10) / 10, y = Math.round((150 - R * Math.sin(a)) * 10) / 10;
  const figure = { type: "atelier", monde: "roue", vue: [320, 280], roue: { mode }, corps: [{ id: "n", forme: "disque", x, y, r: 11, classe: "p", nom: "la nacelle" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const UNITE = { cle: "unite", nom: "L'unité" };
const TAILLE = { cle: "taille", nom: "La roue" };
const AMPLITUDE = { cle: "amplitude", nom: "Le bouton a" };
const PULSATION = { cle: "pulsation", nom: "Le bouton b" };
const PHASE = { cle: "phase", nom: "Le bouton c" };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  // Le collège (14 décembre 2026). Les hauteurs que cite la fiche : sin 30° = 0,5 ; sin 90° = 1 ;
  // sin 180° = 0 ; sin 270° = −1 ; sur une roue de 20 m de rayon, à 30° : 20 × 0,5 = 10 m.
  roue1: {
    accroche: [
      "Une grande roue tourne lentement, toujours dans le même sens. Son rayon sert d'unité : il mesure 1.",
      "On trace ta hauteur au-dessus de l'axe de la roue, au fil du tour, à partir du moment où ta nacelle passe à la hauteur de l'axe, en montant.",
      "Quelle forme a la courbe ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 190],
      alt: "Une grande roue et, à côté, un graphique encore vide : la hauteur de 1 à −1, l'angle de 0° à 360°. Ta nacelle, en rouge, est à la hauteur de l'axe ; une flèche montre le sens du tour.",
      svg: imageDeLaRoue(0) + sensDuTour(),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un rond, comme le chemin de la nacelle" },
        { id: "b", texte: "Une vague arrondie, qui recommence à chaque tour" },
        { id: "c", texte: "Des lignes droites : la hauteur monte au rythme de l'angle" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est le piège du dessin : la courbe ne recopie pas le chemin de la nacelle. Elle avance vers la droite à mesure que l'angle grandit, sans jamais revenir en arrière. Ta hauteur monte, redescend sous l'axe, puis remonte : une vague.",
        b: "Gagné. Ta hauteur part de 0, monte à 1 tout en haut, revient à 0 en face, descend à −1 tout en bas, puis revient à 0. Au tour suivant, tout recommence : une vague arrondie.",
        c: "Tu montes vite au départ, puis de moins en moins : tout en haut, la nacelle avance presque à l'horizontale, et ta hauteur ne change presque plus. La courbe n'a donc pas de pointe : elle s'arrondit en haut et en bas.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner la roue",
        figure: FILM_DE_LA_ROUE,
        texte: "Fais avancer la roue. Ta hauteur part de 0, monte jusqu'à 1 tout en haut, redescend à 0 en face, puis à −1 tout en bas, et revient à 0. Elle change le plus vite quand la nacelle passe à la hauteur de l'axe ; tout en haut et tout en bas, elle ne bouge presque plus.",
      },
      {
        bouton: "Le triangle dans la roue",
        figure: triangleDansLaRoue(),
        texte: "À 30°, trace le rayon jusqu'à ta nacelle, puis descends tout droit jusqu'à l'axe : voilà un triangle rectangle. Son hypoténuse est le rayon, 1. Le côté opposé à l'angle est ta hauteur, 0,5. Opposé divisé par hypoténuse : 0,5 ÷ 1 = 0,5. C'est le sinus de 30°.",
      },
      {
        bouton: "Faire un deuxième tour",
        figure: deuxTours(),
        texte: "Au deuxième tour, la nacelle repasse par les mêmes hauteurs : la même vague recommence, tous les 360°. Sur une roue de rayon 1, ta hauteur au-dessus de l'axe est le sinus de l'angle parcouru : sin 90° = 1, sin 180° = 0, sin 270° = −1.",
      },
    ],
    aRefaire: "Au compas, trace un cercle de 5 cm de rayon et un diamètre. Sans changer l'ouverture, reporte le rayon six fois sur le cercle, depuis un bout du diamètre : un point tous les 60°. Mesure la hauteur des deux points du haut au-dessus du diamètre, divise par 5, et compare avec sin 60° à la calculatrice, réglée en degrés.",
    defis: [
      {
        type: "nombre",
        consigne: "Sur la roue de rayon 1, à 30°, ta nacelle est à 0,5 au-dessus de l'axe. Une vraie grande roue a un rayon de 20 m. À 30° du départ, à quelle hauteur au-dessus de l'axe est ta nacelle ?",
        attendu: 10,
        unite: "m",
        reussi: "Oui : le triangle est le même, 20 fois plus grand. Hauteur = rayon × sinus = 20 × 0,5 = 10 m. Et opposé divisé par hypoténuse : 10 ÷ 20 = 0,5, le sinus de 30°.",
        rate: "Le triangle de la roue de rayon 1 grandit 20 fois : tous ses côtés aussi, ta hauteur comprise.",
        indices: {
          "0.5": "0,5, c'est la hauteur sur une roue de rayon 1. Ici, le rayon mesure 20 m : tout le triangle est 20 fois plus grand, ta hauteur aussi.",
          "6.67": "6,67, c'est le tiers de 20 : comme si la hauteur montait au rythme de l'angle (30°, le tiers de 90°). Mais elle monte vite au départ : à 30°, elle atteint déjà la moitié du rayon.",
          "6.7": "6,7, c'est à peu près le tiers de 20 : comme si la hauteur montait au rythme de l'angle (30°, le tiers de 90°). Mais elle monte vite au départ : à 30°, elle atteint déjà la moitié du rayon.",
          "20": "20 m, c'est le rayon : ta nacelle n'est à 20 m au-dessus de l'axe que tout en haut, à 90°. À 30°, elle n'est qu'à la moitié.",
          "600": "Tu as multiplié le rayon par l'angle. On multiplie le rayon par la hauteur sur la roue de rayon 1 : 20 × 0,5.",
        },
      },
      {
        type: "choix",
        consigne: "Pendant un tour, à quel moment ta hauteur change-t-elle le plus vite ?",
        reponses: [
          { id: "a", texte: "Partout pareil : la roue tourne régulièrement" },
          { id: "b", texte: "Tout en haut, quand on est le plus haut" },
          { id: "c", texte: "Quand la nacelle passe à la hauteur de l'axe" },
        ],
        bonne: "c",
        relectures: {
          a: "La roue tourne régulièrement, mais ta hauteur, non. À la hauteur de l'axe, la nacelle file tout droit vers le haut ou vers le bas ; tout en haut, elle avance à l'horizontale, et ta hauteur ne bouge presque plus.",
          b: "Tout en haut, la nacelle avance à l'horizontale : ta hauteur ne bouge presque plus, et la courbe y est plate. C'est en passant à la hauteur de l'axe qu'elle change le plus vite.",
          c: "Oui. À la hauteur de l'axe, la nacelle file à la verticale : la courbe y est la plus pentue. Tout en haut et tout en bas, la nacelle avance à l'horizontale, et la courbe est plate.",
        },
      },
      {
        type: "nombre",
        consigne: "Le piège. Sur la roue de rayon 1, tu as fait les trois quarts d'un tour : 270°. Ta nacelle est tout en bas. Quelle est sa hauteur au-dessus de l'axe ?",
        attendu: -1,
        signe: true,
        reussi: "Oui : −1. Tout en bas, ta nacelle est un rayon sous l'axe : sa hauteur au-dessus de l'axe est négative. sin 270° = −1.",
        rate: "Mesure à partir de l'axe de la roue, pas à partir du sol : sous l'axe, la hauteur est négative.",
        indices: {
          "1": "1, c'est la distance entre ta nacelle et l'axe. Mais elle est en dessous de l'axe : sa hauteur au-dessus de l'axe est négative. Le bouton ± pose le signe.",
          "0": "0, c'est ta hauteur au départ et en face, à la hauteur de l'axe. Tout en bas, tu es un rayon plus bas que l'axe.",
          "270": "270, c'est l'angle parcouru, en degrés. On demande ta hauteur au-dessus de l'axe, sur une roue de rayon 1.",
        },
      },
    ],
    mots: [
      { mot: "Le sinus", texte: "Sur une grande roue de rayon 1, la hauteur de la nacelle au-dessus de l'axe est le sinus de l'angle parcouru : 0 au départ, 1 tout en haut, 0 en face, −1 tout en bas." },
      { mot: "La vague", texte: "Un tour complet dessine une vague qui recommence : au tour suivant, la nacelle repasse par les mêmes hauteurs." },
      { mot: "Opposé sur hypoténuse", texte: "Dans un triangle rectangle, c'est la même chose : le sinus d'un angle est le côté opposé divisé par l'hypoténuse. Dans la roue, l'hypoténuse est le rayon, 1." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 2 (première, 17 décembre 2026, P2) : le tour en rayons, dans le monde de la roue, mode « radian ».
  roue2: {
    accroche: [
      "Une grande roue de rayon 1. Pose sur son bord une ficelle longue comme le rayon.",
      "Puis une autre, et encore une autre, tout autour de la roue.",
      "Combien de ficelles faut-il pour faire le tour complet ?",
    ],
    figure: laRoue({ mode: "radian", deg: 60, alt: "Une roue, un rayon, et l'arc parcouru par la nacelle, à la couleur de l'île. À droite, la même longueur déroulée, comptée en rayons." }),
    pari: {
      reponses: [
        { id: "a", texte: "Exactement 6" },
        { id: "b", texte: "Un peu plus de 6" },
        { id: "c", texte: "360, comme les degrés" },
      ],
      bonne: "b",
      relectures: {
        a: "Six ficelles ne ferment pas le tour : il reste un petit bout, 0,28 rayon. Le tour fait 6,28 rayons, soit 2π.",
        b: "Gagné. Le tour fait 6,28 rayons : 2π. Mesurer un angle en rayons posés sur l'arc, c'est le mesurer en radians.",
        c: "360, c'est le tour compté en degrés, une division choisie par les hommes. En rayons posés sur l'arc, le tour en vaut 6,28 : 2π.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner la nacelle",
        figure: laRoue({ mode: "radian", deg: 0, alt: "La nacelle qu'on fait tourner : l'arc parcouru grandit, et sa longueur déroulée à droite se compte en rayons, de 0 à 6,28." }),
        texte: "L'arc parcouru se déroule à droite, compté en rayons. Un quart de tour : 1,57 rayon, π/2. Un demi-tour : 3,14, π. Un tour : 6,28, 2π. Cette longueur d'arc, sur un cercle de rayon 1, est l'angle en radians.",
      },
      {
        bouton: "Passer en radians",
        figure: laRoue({ mode: "radian", deg: 90, reglages: [UNITE], alt: "La même roue, avec un réglage de l'unité : les degrés ou les radians." }),
        texte: "180° valent π radians : pour passer des degrés aux radians, on multiplie par π/180. 90° deviennent π/2, 60° deviennent π/3, 360° deviennent 2π.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Fais tourner la nacelle jusqu'à un angle de π/2 radians.",
        figure: laRoue({
          mode: "radian", deg: 0, reglages: [UNITE],
          objectif: { corps: "n", mode: "arreter", mesure: { cle: "degres", min: 90, max: 90 } },
          alt: "La roue et son réglage de l'unité, la nacelle au départ.",
        }),
        reussi: "Oui : π/2 radians, un quart de tour, 90°. L'arc fait 1,57 rayon.",
        rate: "π/2, c'est la moitié de π, un demi-tour : un quart de tour, donc.",
      },
      {
        type: "nombre",
        consigne: "Combien de radians vaut un angle de 60° ? Donne une valeur décimale, à 0,01 près.",
        attendu: 1.047,
        tolerance: 0.01,
        unite: "rad",
        reussi: "Oui : 60 × π/180 = π/3 ≈ 1,05 rad. Un peu plus d'un rayon posé sur l'arc.",
        rate: "Multiplie 60 par π/180 : c'est π/3.",
        indices: {
          "60": "60, c'est en degrés. En radians, on multiplie par π/180.",
          "3": "3, c'est le dénominateur de π/3. Calcule π ÷ 3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : 2 radians, c'est moins que 90°, puisque 2 est plus petit que 90. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : 2 est plus petit que 90" },
          { id: "b", texte: "Non : 2 rad font environ 115°" },
          { id: "c", texte: "Non : 2 rad font 360°" },
        ],
        bonne: "b",
        relectures: {
          a: "On ne compare pas des nombres d'unités différentes. Un radian fait environ 57° : 2 radians, environ 115°, plus que 90°.",
          b: "Oui. 2 × 180/π ≈ 115°. Deux rayons posés sur l'arc dépassent le quart de tour, qui n'en fait que 1,57.",
          c: "360° font 2π radians, soit 6,28. 2 radians n'en font qu'un tiers environ : 115°.",
        },
      },
    ],
    mots: [
      { mot: "Le radian", texte: "Un angle mesuré par l'arc qu'il découpe sur un cercle de rayon 1. Un radian : un rayon posé sur l'arc, environ 57°." },
      { mot: "Un tour, 2π", texte: "Le tour complet vaut 2π radians, 6,28 rayons ; 180° valent π. Pour passer des degrés aux radians, on multiplie par π/180." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 3 (première) : le cercle de rayon un, mode « cercle ».
  roue3: {
    accroche: [
      "La nacelle tourne sur une roue de rayon 1, au milieu d'un repère.",
      "À chaque angle, elle a une abscisse et une hauteur.",
      "Comment s'appellent-elles ?",
    ],
    figure: laRoue({ mode: "cercle", deg: 50, alt: "Le cercle de rayon 1 dans un repère, la nacelle à un angle ; son abscisse et sa hauteur tracées à la couleur de l'île." }),
    pari: {
      reponses: [
        { id: "a", texte: "La longueur et la largeur" },
        { id: "b", texte: "Le cosinus et le sinus de l'angle" },
        { id: "c", texte: "Le rayon et l'angle" },
      ],
      bonne: "b",
      relectures: {
        a: "Ce sont des coordonnées : l'abscisse est le cosinus de l'angle, la hauteur son sinus. Le point est (cos x ; sin x).",
        b: "Gagné. Sur le cercle de rayon 1, le point à l'angle x a pour coordonnées (cos x ; sin x) : l'abscisse est le cosinus, la hauteur le sinus.",
        c: "Le rayon vaut toujours 1, et l'angle est ce qu'on choisit. Ce qui change, ce sont les coordonnées du point : (cos x ; sin x).",
      },
    },
    gestes: [
      {
        bouton: "Poser la nacelle à 60°",
        figure: laRoue({ mode: "cercle", deg: 60, alt: "La nacelle à 60° : son abscisse, 0,5, et sa hauteur, 0,87." }),
        texte: "À 60°, l'abscisse vaut 0,5 et la hauteur 0,87 : cos 60° = 0,5 et sin 60° ≈ 0,87. Ni l'un ni l'autre ne dépasse 1 : le point reste sur le cercle de rayon 1.",
      },
      {
        bouton: "Faire un tour complet",
        figure: laRoue({ mode: "cercle", deg: 0, reglages: [UNITE], alt: "La nacelle qu'on promène tout autour du cercle ; le compteur écrit son cosinus et son sinus, en degrés ou en radians." }),
        texte: "Au-delà de 90°, le point passe à gauche : son cosinus devient négatif. Au-delà de 180°, il passe en dessous : son sinus aussi. Tous deux vont de −1 à 1.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Pose la nacelle là où le cosinus vaut −1.",
        figure: laRoue({
          mode: "cercle", deg: 0,
          objectif: { corps: "n", mode: "arreter", mesure: { cle: "cos", min: -1.001, max: -0.999 } },
          alt: "Le cercle de rayon 1, la nacelle au départ, à droite.",
        }),
        reussi: "Oui : à 180°, π radians, le point est tout à gauche : cos π = −1, et sin π = 0.",
        rate: "Le cosinus est l'abscisse : cherche le point le plus à gauche du cercle.",
      },
      {
        type: "nombre",
        consigne: "Sur le cercle de rayon 1, quelle est la hauteur du point à 90° ?",
        attendu: 1,
        calculatrice: false,
        reussi: "Oui : à 90°, le point est tout en haut : sin 90° = 1, et cos 90° = 0.",
        rate: "La hauteur, c'est le sinus. À 90°, le point est tout en haut du cercle.",
        indices: {
          "0": "0, c'est son abscisse, le cosinus. Sa hauteur est le sinus.",
          "90": "90, c'est l'angle. La hauteur ne dépasse jamais le rayon, 1.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. À 120°, le cosinus est-il positif, comme à 60° ?",
        reponses: [
          { id: "a", texte: "Oui, comme à 60°" },
          { id: "b", texte: "Non : le point est à gauche, cos 120° = −0,5" },
          { id: "c", texte: "Il n'existe pas au-delà de 90°" },
        ],
        bonne: "b",
        relectures: {
          a: "À 120°, le point a dépassé le haut du cercle : il est à gauche de l'axe vertical. Son abscisse, le cosinus, vaut −0,5.",
          b: "Oui. Le cosinus est l'abscisse : à gauche, il est négatif. cos 120° = −0,5, et sin 120° ≈ 0,87, comme à 60°.",
          c: "Le cosinus existe pour tout angle : c'est l'abscisse d'un point du cercle. Au-delà de 90°, il devient négatif.",
        },
      },
    ],
    mots: [
      { mot: "Le cercle trigonométrique", texte: "Le cercle de centre O et de rayon 1. L'angle se compte depuis l'axe des abscisses, dans le sens inverse des aiguilles d'une montre." },
      { mot: "Le cosinus et le sinus", texte: "Les coordonnées du point du cercle à l'angle x : (cos x ; sin x). Tous deux restent entre −1 et 1." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 4 (première) : les angles qu'on connaît par cœur, mode « valeurs ».
  roue4: {
    accroche: [
      "Aux angles 30°, 45° et 60°, la hauteur de la nacelle n'est pas un nombre quelconque.",
      "Giac la donne exactement, sans arrondi.",
      "Que vaut sin(π/6) ?",
    ],
    figure: laRoue({ mode: "valeurs", deg: 30, alt: "Le cercle de rayon 1, la nacelle à 30°. Le compteur écrit la valeur exacte de son cosinus et de son sinus, donnée par Giac." }),
    pari: {
      reponses: [
        { id: "a", texte: "0,5 environ" },
        { id: "b", texte: "Exactement 1/2" },
        { id: "c", texte: "π/6" },
      ],
      bonne: "b",
      relectures: {
        a: "Pas environ : exactement. À 30°, la hauteur vaut 1/2, sans arrondi, et Giac le confirme.",
        b: "Gagné. sin(π/6) = 1/2, exactement. Et cos(π/6) = √3/2, que la calculatrice arrondit à 0,866.",
        c: "π/6 est l'angle. Sa hauteur, le sinus, vaut 1/2.",
      },
    },
    gestes: [
      {
        bouton: "S'arrêter aux angles ronds",
        figure: laRoue({ mode: "valeurs", deg: 0, alt: "La nacelle qu'on promène ; aux angles ronds, le compteur écrit la valeur exacte, ailleurs une valeur arrondie." }),
        texte: "À 30°, (√3/2 ; 1/2). À 45°, (√2/2 ; √2/2). À 60°, (1/2 ; √3/2). À 90°, (0 ; 1). Ailleurs, le compteur n'écrit qu'un arrondi : ces angles-là n'ont pas de valeur aussi simple.",
      },
      {
        bouton: "Retrouver √2/2 par Pythagore",
        figure: laRoue({ mode: "valeurs", deg: 45, alt: "La nacelle à 45° : son abscisse et sa hauteur sont égales." }),
        texte: "À 45°, l'abscisse et la hauteur sont égales, et le rayon vaut 1. Pythagore donne c² + c² = 1, donc c² = 1/2 et c = √2/2, environ 0,707.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Dans le premier quart de tour, pose la nacelle à l'angle où le cosinus et le sinus sont égaux.",
        figure: laRoue({
          mode: "valeurs", deg: 0,
          objectif: { corps: "n", mode: "arreter", mesure: { cle: "degres", min: 45, max: 45 } },
          alt: "Le cercle de rayon 1 et ses valeurs exactes, la nacelle au départ.",
        }),
        reussi: "Oui : à 45°, π/4, cos = sin = √2/2.",
        rate: "Cherche le point qui est aussi loin à droite qu'en haut : la diagonale du premier quart.",
      },
      {
        type: "nombre",
        consigne: "Combien vaut cos(π/3) ? Écris-le en décimal. La calculatrice, si tu l'ouvres, donne la valeur exacte.",
        attendu: 0.5,
        reussi: "Oui : cos(π/3) = 1/2, exactement 0,5. À 60°, le point est à mi-chemin du centre et du bord.",
        rate: "π/3, c'est 60°. Lis l'abscisse du point à 60°.",
        indices: {
          "0.866": "0,866 ≈ √3/2, c'est sin(π/3). Le cosinus est l'abscisse.",
          "60": "60, c'est l'angle en degrés. Son cosinus est une abscisse, entre −1 et 1.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. La calculatrice affiche cos(π/6) ≈ 0,866. Un élève écrit cos(π/6) = 0,866. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : la calculatrice l'a dit" },
          { id: "b", texte: "Non : 0,866 est arrondi ; c'est √3/2" },
          { id: "c", texte: "Non : cos(π/6) = 1/2" },
        ],
        bonne: "b",
        relectures: {
          a: "La calculatrice arrondit : √3/2 a une infinité de décimales. L'égalité exacte est cos(π/6) = √3/2 ; 0,866 n'en est qu'une approche.",
          b: "Oui. √3/2 = 0,8660254… : 0,866 n'est qu'un arrondi. Une égalité s'écrit avec la valeur exacte, celle que Giac donne.",
          c: "1/2 est le sinus de π/6, ou le cosinus de π/3. cos(π/6) vaut √3/2.",
        },
      },
    ],
    mots: [
      { mot: "Les valeurs remarquables", texte: "Aux angles 0, π/6, π/4, π/3 et π/2, cosinus et sinus valent 0, 1/2, √2/2, √3/2 ou 1, exactement." },
      { mot: "La valeur exacte", texte: "√3/2, et pas 0,866 : la valeur sans arrondi. C'est celle qu'on écrit dans une égalité, et celle que Giac calcule." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 5 (première) : toujours un, mode « identite ».
  roue5: {
    accroche: [
      "Sur le cercle de rayon 1, la nacelle, son abscisse et sa hauteur forment un triangle rectangle.",
      "Son grand côté est le rayon : il vaut 1.",
      "Que vaut cos² x + sin² x ?",
    ],
    figure: laRoue({ mode: "identite", deg: 40, alt: "Le cercle de rayon 1, la nacelle, et le triangle rectangle de côtés le cosinus et le sinus, d'hypoténuse le rayon." }),
    pari: {
      reponses: [
        { id: "a", texte: "Ça dépend de l'angle" },
        { id: "b", texte: "Toujours 1" },
        { id: "c", texte: "Toujours 2" },
      ],
      bonne: "b",
      relectures: {
        a: "Le cosinus et le sinus changent avec l'angle, mais pas la somme de leurs carrés : le triangle a toujours le rayon, 1, pour grand côté.",
        b: "Gagné. Pythagore, dans le triangle de côtés cos x et sin x et d'hypoténuse 1 : cos² x + sin² x = 1, pour tout angle.",
        c: "2, ce serait le carré d'un rayon de √2. Le rayon vaut 1 : la somme des carrés aussi.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner et additionner",
        figure: laRoue({ mode: "identite", deg: 0, alt: "La nacelle qu'on promène ; le compteur écrit cos² x, sin² x et leur somme, qui reste 1." }),
        texte: "À 30°, 0,75 + 0,25. À 45°, 0,5 + 0,5. À 60°, 0,25 + 0,75. Le compteur écrit 1 à chaque angle, et Giac le confirme pour tous : cos² x + sin² x − 1 se simplifie en 0.",
      },
      {
        bouton: "Voir le triangle",
        figure: laRoue({ mode: "identite", deg: 60, alt: "Le triangle rectangle à 60° : son petit côté horizontal, 0,5, son côté vertical, 0,87, son grand côté, 1." }),
        texte: "Le triangle a pour côtés l'abscisse et la hauteur, pour grand côté le rayon. C'est Pythagore, sur un cercle de rayon 1 : on l'admet ici, le rayon vaut 1.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Dans le premier quart de tour, pose la nacelle là où cos² x vaut 0,25.",
        figure: laRoue({
          mode: "identite", deg: 0,
          objectif: { corps: "n", mode: "arreter", mesure: { cle: "degres", min: 60, max: 60 } },
          alt: "Le cercle de rayon 1 et son triangle, la nacelle au départ.",
        }),
        reussi: "Oui : à 60°, cos = 0,5, cos² = 0,25, et sin² = 0,75. Ensemble : 1.",
        rate: "cos² x = 0,25, c'est cos x = 0,5 : l'abscisse à mi-chemin.",
      },
      {
        type: "nombre",
        consigne: "Dans le premier quart de tour, un angle a pour sinus 0,6. Que vaut son cosinus ?",
        attendu: 0.8,
        reussi: "Oui : cos² x = 1 − 0,36 = 0,64, donc cos x = 0,8 (positif dans le premier quart).",
        rate: "cos² x = 1 − sin² x. Calcule 1 − 0,6², puis la racine.",
        indices: {
          "0.4": "1 − 0,6 = 0,4 : il faut les carrés. cos² x = 1 − 0,36.",
          "0.64": "0,64, c'est cos² x. Il reste à prendre la racine.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève écrit cos x + sin x = 1, pour tout angle. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui, c'est l'identité" },
          { id: "b", texte: "Non : ce sont les carrés qui font 1" },
          { id: "c", texte: "Oui, mais seulement à 45°" },
        ],
        bonne: "b",
        relectures: {
          a: "L'identité porte sur les carrés : cos² x + sin² x = 1. À 45°, cos x + sin x ≈ 0,707 + 0,707 = 1,41.",
          b: "Oui. Pythagore additionne les carrés des côtés. cos x + sin x vaut 1 seulement à 0° et à 90°.",
          c: "À 45°, cos x + sin x ≈ 1,41. Ce sont les carrés qui font 1, à tout angle.",
        },
      },
    ],
    mots: [
      { mot: "L'identité cos² + sin² = 1", texte: "Pour tout angle x, cos² x + sin² x = 1 : le théorème de Pythagore dans le cercle de rayon 1. Connaître l'un donne l'autre, au signe près." },
      { mot: "Une identité", texte: "Une égalité vraie pour toutes les valeurs de la lettre. Giac le vérifie en simplifiant cos² x + sin² x − 1 : il trouve 0." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 6 (première) : la vague qui revient, mode « vague ».
  roue6: {
    accroche: [
      "La roue tourne : la nacelle monte, descend, remonte.",
      "À droite, sa hauteur se trace en fonction de l'angle.",
      "Après combien de tours la vague recommence-t-elle ?",
    ],
    figure: laRoue({ mode: "vague", deg: 120, alt: "La roue à gauche, la nacelle ; à droite, la hauteur de la nacelle tracée en fonction de l'angle, une vague." }),
    pari: {
      reponses: [
        { id: "a", texte: "Après un demi-tour" },
        { id: "b", texte: "Après un tour, 2π" },
        { id: "c", texte: "Jamais : elle monte toujours" },
      ],
      bonne: "b",
      relectures: {
        a: "Après un demi-tour, la nacelle est à la même hauteur, mais elle descend au lieu de monter. Tout recommence à l'identique après un tour entier.",
        b: "Gagné. La roue revient à sa place après un tour, la hauteur aussi : la vague recommence tous les 2π. C'est sa période.",
        c: "La nacelle redescend après le sommet : la hauteur ne fait que monter et descendre, et recommence après chaque tour.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner la roue",
        figure: laRoue({ mode: "vague", deg: 0, alt: "La roue qu'on fait tourner ; à droite, la vague de la hauteur se trace au fur et à mesure." }),
        texte: "La hauteur se trace : elle monte jusqu'à 1 au quart de tour, redescend à −1 aux trois quarts, revient à 0 au tour. Puis tout recommence : la vague est périodique, de période 2π.",
      },
      {
        bouton: "Changer de roue",
        figure: laRoue({ mode: "vague", deg: 0, reglages: [TAILLE], alt: "La même roue, avec un réglage de sa taille : petite ou grande." }),
        texte: "La grande roue a un rayon double : la vague monte deux fois plus haut. Mais elle revient au même moment, après un tour : la taille change la hauteur, jamais la période.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Choisis la grande roue, et pose la nacelle au plus haut de la vague.",
        figure: laRoue({
          mode: "vague", deg: 0, reglages: [TAILLE],
          objectif: { corps: "n", mode: "arreter", reglages: { taille: 2 }, mesure: { cle: "hauteur", min: 1.99, max: 2.01 } },
          alt: "La roue et sa vague, avec le réglage de la taille ; elle s'ouvre sur la petite roue.",
        }),
        reussi: "Oui : au quart de tour, la nacelle de la grande roue est à 2, le sommet de sa vague.",
        rate: "Choisis la grande roue, puis fais un quart de tour : c'est le plus haut.",
      },
      {
        type: "nombre",
        consigne: "La tension d'une prise décrit 50 vagues par seconde. Quelle est sa période, en millisecondes ?",
        attendu: 20,
        unite: "ms",
        reussi: "Oui : 1 s ÷ 50 = 0,02 s, soit 20 ms. Toutes les 20 ms, la tension reprend la même valeur.",
        rate: "La période est la durée d'une vague : une seconde divisée en 50.",
        indices: {
          "50": "50, c'est le nombre de vagues par seconde, la fréquence. La période est la durée d'une seule.",
          "0.02": "0,02 s, c'est juste, mais la réponse est en millisecondes : 1 s = 1 000 ms.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On double le rayon de la roue. Un élève dit : la vague revient deux fois moins souvent. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : la roue est plus grande" },
          { id: "b", texte: "Non : la vague est plus haute, la période reste un tour" },
          { id: "c", texte: "Non : elle revient deux fois plus souvent" },
        ],
        bonne: "b",
        relectures: {
          a: "Une roue plus grande monte plus haut, mais elle fait toujours un tour pour revenir : la période ne change pas.",
          b: "Oui. Le rayon règle la hauteur de la vague, l'amplitude. La période, elle, reste le temps d'un tour.",
          c: "Le rayon ne change pas le rythme de la roue : un tour, une vague, quelle que soit sa taille.",
        },
      },
    ],
    mots: [
      { mot: "Une fonction périodique", texte: "Une fonction qui reprend les mêmes valeurs tous les T : f(x + T) = f(x). Le sinus et le cosinus le sont, de période 2π." },
      { mot: "La période", texte: "Le plus petit T qui fait recommencer la vague : un tour de roue, 2π ; 20 ms pour la prise de courant." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 7 (première) : plus haut, plus vite, plus tôt, mode « reglages ».
  roue7: {
    accroche: [
      "Une vague de sinus a trois boutons : sa hauteur, son rythme, son départ.",
      "On les écrit a, b et c dans a·sin(bx + c).",
      "Avec ces trois boutons, que peut-on fabriquer ?",
    ],
    figure: laRoue({ mode: "reglages", deg: 45, alt: "La roue, et à droite la vague réglée, avec sin x en pointillé derrière pour comparer." }),
    pari: {
      reponses: [
        { id: "a", texte: "Seulement des vagues plus hautes" },
        { id: "b", texte: "Des vagues plus hautes, plus serrées ou décalées" },
        { id: "c", texte: "N'importe quelle courbe" },
      ],
      bonne: "b",
      relectures: {
        a: "a règle la hauteur, mais b et c règlent autre chose : le rythme et le départ. Trois boutons, trois façons de changer la vague.",
        b: "Gagné. a change la hauteur (l'amplitude), b le rythme (la période vaut 2π/b), c le départ (la phase). Mais c'est toujours une vague de sinus.",
        c: "Les trois boutons ne font que des vagues de sinus : plus hautes, plus serrées, décalées. Une droite ou une parabole restent hors de portée.",
      },
    },
    gestes: [
      {
        bouton: "Tourner le bouton a",
        figure: laRoue({ mode: "reglages", deg: 90, reglages: [AMPLITUDE], alt: "La vague réglée, avec le réglage de l'amplitude a : 1 ou 2." }),
        texte: "Avec a = 2, les sommets montent à 2 et les creux descendent à −2. La vague revient au même rythme : a ne change que la hauteur, l'amplitude.",
      },
      {
        bouton: "Tourner le bouton b",
        figure: laRoue({ mode: "reglages", deg: 45, reglages: [PULSATION], alt: "La vague réglée, avec le réglage de la pulsation b : 1, 2 ou 3." }),
        texte: "Avec b = 2, deux vagues tiennent dans un tour : la période vaut 2π/2 = π. Avec b = 3, trois vagues, période 2π/3. Plus b est grand, plus la vague est serrée.",
      },
      {
        bouton: "Tourner le bouton c",
        figure: laRoue({ mode: "reglages", deg: 0, reglages: [PHASE], alt: "La vague réglée, avec le réglage de la phase c : 0, π/2 ou π." }),
        texte: "Avec c = π/2, la vague part de son sommet au lieu de zéro : elle est décalée vers la gauche, en avance. sin(x + π/2) n'est autre que cos x.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Règle a = 2 et b = 2, puis pose la nacelle là où la vague atteint son sommet, 2.",
        figure: laRoue({
          mode: "reglages", deg: 0, reglages: [AMPLITUDE, PULSATION],
          objectif: { corps: "n", mode: "arreter", reglages: { amplitude: 2, pulsation: 2 }, mesure: { cle: "valeur", min: 1.99, max: 2.01 } },
          alt: "La vague réglée, avec les réglages de a et de b ; elle s'ouvre sur sin x.",
        }),
        reussi: "Oui : avec 2·sin(2x), le premier sommet est en x = π/4 : 2x = π/2, et la vague vaut 2.",
        rate: "Avec b = 2, la vague va deux fois plus vite : son premier sommet arrive à un huitième de tour.",
      },
      {
        type: "nombre",
        consigne: "La vague 3·sin(2x) a pour période 2π/2. Combien vaut sa période, en décimal, à 0,01 près ?",
        attendu: 3.14,
        tolerance: 0.01,
        reussi: "Oui : 2π/2 = π ≈ 3,14. Le 3 devant ne change rien au rythme : c'est l'amplitude.",
        rate: "Calcule 2π ÷ 2 : c'est π.",
        indices: {
          "6.28": "2π, c'est la période de sin x. Ici, b = 2 la divise par 2.",
          "3": "3, c'est l'amplitude, la hauteur des sommets. La période vaut 2π/b.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : dans 2·sin(x), la vague revient deux fois plus vite. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : il y a un 2" },
          { id: "b", texte: "Non : ce 2 change la hauteur, pas le rythme" },
          { id: "c", texte: "Non : elle revient deux fois moins vite" },
        ],
        bonne: "b",
        relectures: {
          a: "Le 2 est devant le sinus : c'est a, l'amplitude. Il double la hauteur. Pour changer le rythme, il faut un 2 devant x, dans sin(2x).",
          b: "Oui. 2·sin(x) monte deux fois plus haut, au même rythme, période 2π. C'est sin(2x) qui revient deux fois plus vite.",
          c: "Le rythme ne change pas : la période reste 2π. Seule la hauteur double.",
        },
      },
    ],
    mots: [
      { mot: "L'amplitude, la période, la phase", texte: "Dans a·sin(bx + c) : a est la hauteur des sommets, 2π/b la période, c le décalage de départ. Trois boutons pour toutes les vagues de sinus." },
      { mot: "La pulsation b", texte: "Le nombre de vagues dans un tour : plus b est grand, plus la vague est serrée. La période vaut 2π/b." },
    ],
  },
};
