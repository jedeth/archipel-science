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
};
