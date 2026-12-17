/*
  ÎLE « LA PENTE » : LES FICHES DES ÉTAPES DU COLLÈGE
  ===================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt), écrites le 14 décembre
  2026 : ce sont les deux étapes du collège de l'île, et ses premières à se jouer.
    pente1 « Le compteur de vitesse » : la vitesse moyenne et la vitesse à un instant ;
    pente2 « Le zoom qui redresse »    : la tangente, vue en zoomant sur une courbe.

  Le fil de l'île : une courbe a une pente en chacun de ses points. Sur le graphique d'un trajet,
  c'est la vitesse ; en zoomant, c'est la pente de la droite que devient la courbe. Les étapes
  suivantes (le nombre dérivé calculé, la fonction dérivée, l'aire sous la courbe) sont du lycée.

  LES NOMBRES DU TRAJET (pente1), écrits à la main : 120 km en 2 h. Une demi-heure à 40 km/h
  (20 km), trois quarts d'heure sur l'autoroute à 120 km/h (90 km), un quart d'heure de pause,
  une demi-heure à 20 km/h (10 km). La moyenne, 60 km/h, n'est la vitesse d'aucun des quatre
  morceaux. Le compteur passe par 60 en accélérant : la fiche ne dit donc pas qu'il ne l'affiche
  « jamais », mais qu'il ne s'y arrête pas.
  LA COURBE DE PENTE2 : y = x², au point (1 ; 1). Sa tangente y = 2x − 1 a pour pente 2. Au zoom
  × 100 (une fenêtre de 0,02 de large), la courbe s'écarte de sa tangente de 0,0001 : un point
  d'écran, à peine. La pointe est celle de la valeur absolue, en 0.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;

// ---- Le trajet de 120 km (pente1) ---------------------------------------------------------
// La distance parcourue en fonction du temps : 0 h à gauche (x = 50), 2 h à droite (x = 290) ;
// 0 km en bas (y = 170), 120 km en haut (y = 30).
const TRAJET = [[0, 0], [0.5, 20], [1.25, 110], [1.5, 110], [2, 120]];
const xH = (t) => n(50 + t * 120);
const yKm = (d) => n(170 - (d * 140) / 120);
function grapheDuTrajet(alt, dessus = "") {
  return {
    type: "dessin",
    vue: [320, 200],
    alt,
    svg: '<path class="t" d="M50 18V170H302"/>'
      + `<polyline class="t t-bleu epais" points="${TRAJET.map(([t, d]) => xH(t) + "," + yKm(d)).join(" ")}"/>`
      + `<text class="petit" x="44" y="${yKm(120) + 4}" text-anchor="end">120</text><text class="petit" x="44" y="${yKm(60) + 4}" text-anchor="end">60</text><text class="petit" x="44" y="174" text-anchor="end">0</text>`
      + '<text class="petit doux" x="56" y="16">km</text>'
      + `<text class="petit" x="${xH(1)}" y="186" text-anchor="middle">1 h</text><text class="petit" x="${xH(2)}" y="186" text-anchor="middle">2 h</text>`
      + dessus,
  };
}
const LA_CORDE = `<path class="t t-rouge epais" d="M${xH(0)} ${yKm(0)}L${xH(2)} ${yKm(120)}"/><text class="rouge gras" x="160" y="150">moyenne : 60 km/h</text>`;
// Les quatre instants où l'on lit le compteur : la pente du morceau de courbe, et ce qu'il affiche.
const LES_INSTANTS = [[0.25, 10, "40 km/h", 98, 166, "start"], [0.875, 65, "120 km/h", 158, 84, "end"], [1.375, 110, "0 km/h", 215, 32, "middle"], [1.75, 115, "20 km/h", 262, 62, "middle"]]
  .map(([t, d, texte, x, y, ancre]) => `<circle class="rouge" cx="${xH(t)}" cy="${yKm(d)}" r="4.5"/><text class="rouge gras petit" x="${x}" y="${y}" text-anchor="${ancre}">${texte}</text>`).join("");

// ---- La courbe et sa loupe (pente2) ---------------------------------------------------------
// La courbe y = x², de −2 à 2 : 60 points de dessin pour 1 en largeur, 35 en hauteur.
const xC = (x) => n(160 + x * 60);
const yC = (y) => n(170 - y * 35);
const PARABOLE = `<polyline class="t t-bleu epais" points="${Array.from({ length: 41 }, (_, k) => -2 + k * 0.1).map((x) => xC(x) + "," + yC(x * x)).join(" ")}"/>`;
const AXES = '<path class="t fin" d="M30 170H290M160 176V22"/>';
const LE_BOL = {
  type: "dessin",
  vue: [320, 190],
  alt: "Une courbe en forme de bol. Un point est marqué sur sa branche de droite, entouré d'un petit cadre, comme sous une loupe.",
  svg: AXES + PARABOLE + `<circle class="rouge" cx="${xC(1)}" cy="${yC(1)}" r="4.5"/><rect class="d" x="${xC(1) - 18}" y="${yC(1) - 18}" width="36" height="36"/><path class="t epais" d="M${xC(1) + 18} ${yC(1) + 18}l16 16"/>`,
};
// Une image du zoom : la fenêtre de demi-largeur « w » autour du point (1 ; 1), agrandie pour
// remplir le cadre. Même échelle en largeur et en hauteur : on ne garde que les points du cadre.
function imageDuZoom(w) {
  const echelle = 120 / w;
  const points = [];
  for (let k = 0; k <= 240; k += 1) {
    const x = 1 - w + (k * w) / 120;
    const X = 160 + (x - 1) * echelle, Y = 95 - (x * x - 1) * echelle;
    if (Y >= 20 && Y <= 170 && X >= 40 && X <= 280) points.push(n(X) + "," + n(Y));
  }
  return '<rect class="t" x="40" y="20" width="240" height="150"/>' + `<polyline class="t t-bleu epais" points="${points.join(" ")}"/>` + '<circle class="rouge" cx="160" cy="95" r="4.5"/>';
}
const ZOOMS = [[1, "× 1"], [0.5, "× 2"], [0.2, "× 5"], [0.1, "× 10"], [0.02, "× 50"], [0.01, "× 100"]];
// La tangente en (1 ; 1) : y = 2x − 1, tracée de x = 0,5 à x = 2,1 ; le petit escalier de pente 2.
const LA_TANGENTE = {
  type: "dessin",
  vue: [320, 190],
  alt: "La courbe en bol et, au point marqué, une droite rouge qui la frôle : la tangente. Un petit escalier montre qu'elle monte de 2 quand on avance de 1.",
  svg: AXES + PARABOLE + `<path class="t t-rouge epais" d="M${xC(0.5)} ${yC(0)}L${xC(2.1)} ${yC(3.2)}"/>`
    + `<path class="t fin" d="M${xC(1)} ${yC(1)}H${xC(2)}V${yC(3)}"/><circle class="rouge" cx="${xC(1)}" cy="${yC(1)}" r="4.5"/>`
    + `<text class="petit gras" x="${n((xC(1) + xC(2)) / 2)}" y="${yC(1) + 16}" text-anchor="middle">+ 1</text><text class="petit gras" x="${xC(2) + 6}" y="${yC(2) + 4}">+ 2</text>`
    + '<text class="rouge gras" x="172" y="50">pente 2</text>',
};
// La pointe du V (la valeur absolue, en 0) : la même à tous les zooms.
const IMAGE_DE_LA_POINTE = '<rect class="t" x="40" y="20" width="240" height="150"/><polyline class="t t-bleu epais" points="85,20 160,95 235,20"/><circle class="rouge" cx="160" cy="95" r="4.5"/>';

// ---- Le monde de la pente (la première, P1, 17 décembre 2026) -----------------------------------
// Un atelier du monde de la pente (src/ateliers/mondes/pente.js). Le curseur, la loupe (ou le coin
// de la boîte), est sur la glissière du bas : x = 40 + 240 s. Pour les courbes, s se déduit de a
// et du domaine ; pour la boîte, de x et de la moitié du côté de la feuille (12 cm par défaut).
const DOMAINES = { 1: [-3, 3], 2: [-2.4, 2.4], 3: [0.25, 4] };
function laPente({ mode, a = 0, x, fx, reglages, objectif, alt }) {
  const donnee = { mode };
  if (fx !== undefined) donnee.fx = fx;
  const [de, jusqua] = DOMAINES[fx ?? (mode === "signes" ? 2 : 1)];
  const s = mode === "boite" ? (x ?? 0) / 6 : (a - de) / (jusqua - de);
  const nom = mode === "boite" ? "le coin" : "la loupe";
  const figure = { type: "atelier", monde: "pente", vue: [320, 280], pente: donnee, corps: [{ id: "l", forme: "disque", x: Math.round(40 + 240 * s), y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const ZOOM = { cle: "grossissement", nom: "Le zoom" };
const COURBE = { cle: "fx", nom: "La courbe" };
const CARTON = { cle: "carton", nom: "La feuille" };

export const ETAPES = {
  // ---- Étape 1 (collège) : la vitesse moyenne et la vitesse à un instant ----------------------
  pente1: {
    accroche: [
      "Un trajet de 120 km en deux heures : 60 km/h de moyenne.",
      "Pourtant, le compteur de la voiture ne s'est jamais arrêté sur 60 : 40 dans le village, 120 sur l'autoroute, 0 pendant la pause, 20 à l'arrivée.",
      "Que mesure-t-il, lui ?",
    ],
    figure: grapheDuTrajet("Le graphique du trajet : la distance parcourue, de 0 à 120 km, en fonction du temps, de 0 à 2 h. La courbe monte doucement, puis très vite, reste à plat un moment, puis remonte doucement."),
    pari: {
      reponses: [
        { id: "a", texte: "La moyenne depuis le départ, mise à jour" },
        { id: "b", texte: "La distance que tu feras dans l'heure qui vient" },
        { id: "c", texte: "La vitesse de l'instant, sur un temps très court" },
      ],
      bonne: "c",
      relectures: {
        a: "Si c'était la moyenne depuis le départ, il n'afficherait pas 0 pendant la pause : la moyenne, elle, ne tombe pas à zéro. Il donne la vitesse de l'instant.",
        b: "120 km/h ne promet pas 120 km dans l'heure : c'est le rythme de maintenant, et tu ralentiras peut-être dans une minute. Le compteur donne la vitesse de l'instant.",
        c: "Gagné. Le compteur mesure une moyenne, mais sur une durée si courte qu'elle ne change plus : c'est la vitesse à cet instant.",
      },
    },
    gestes: [
      {
        bouton: "Tracer la moyenne",
        figure: grapheDuTrajet("Le graphique du trajet, et un segment rouge qui joint le départ, 0 km à 0 h, à l'arrivée, 120 km à 2 h : moyenne, 60 km/h.", LA_CORDE),
        texte: "La vitesse moyenne, c'est la distance divisée par la durée : 120 km ÷ 2 h = 60 km/h. Sur le graphique, c'est la pente du segment qui joint le départ à l'arrivée : il monte de 60 km par heure.",
      },
      {
        bouton: "Lire le compteur",
        figure: grapheDuTrajet("Le graphique du trajet, avec quatre points rouges : 40 km/h là où la courbe monte doucement, 120 km/h là où elle est raide, 0 là où elle est plate, 20 km/h à la fin.", LES_INSTANTS),
        texte: "Le compteur donne la pente de la courbe à l'instant où on le lit : raide sur l'autoroute, 120 km/h ; plate pendant la pause, 0. Aucun de ces morceaux n'a la pente de la moyenne, 60.",
      },
    ],
    aRefaire: "Pendant un trajet en voiture, demande le kilométrage et l'heure au départ et à l'arrivée, puis calcule ta vitesse moyenne. Pendant le trajet, regarde de temps en temps la vitesse affichée : est-ce souvent ta moyenne ?",
    defis: [
      {
        type: "choix",
        consigne: "Sur le graphique de la distance en fonction du temps, un morceau de courbe est tout plat. Que fait la voiture à ce moment-là ?",
        reponses: [
          { id: "a", texte: "Elle roule très vite" },
          { id: "b", texte: "Elle est arrêtée" },
          { id: "c", texte: "Elle recule" },
        ],
        bonne: "b",
        relectures: {
          a: "Très vite, la distance grimperait vite : la courbe serait raide. Plate, la distance ne change pas : la voiture est arrêtée.",
          b: "Oui : le temps passe, la distance ne bouge pas. La pente est nulle, le compteur affiche 0.",
          c: "Si elle reculait vers le départ, la distance au départ baisserait : la courbe descendrait. Plate, la distance ne change pas.",
        },
      },
      {
        type: "nombre",
        consigne: "Un train fait 150 km en 1 h 30 min. Quelle est sa vitesse moyenne, en km/h ?",
        attendu: 100,
        unite: "km/h",
        reussi: "Oui : 1 h 30 min, c'est 1,5 h, et 150 ÷ 1,5 = 100 km/h. Le train a sûrement roulé plus vite par moments, et moins vite à d'autres.",
        rate: "La vitesse moyenne, c'est la distance divisée par la durée. Écris d'abord 1 h 30 min en heures.",
        indices: {
          "115.4": "1 h 30 min, ce n'est pas 1,30 h : une demi-heure, c'est 0,5 h. Divise par 1,5.",
          "115": "1 h 30 min, ce n'est pas 1,30 h : une demi-heure, c'est 0,5 h. Divise par 1,5.",
          "150": "En une heure et demie, il ne fait pas 150 km par heure : divise 150 par 1,5.",
          "225": "Tu as multiplié. La vitesse, c'est la distance divisée par la durée.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sur un trajet, ta vitesse moyenne est de 60 km/h. À mi-chemin, le compteur affichait-il 60 ?",
        reponses: [
          { id: "a", texte: "Oui : la moyenne, c'est la vitesse du milieu" },
          { id: "b", texte: "Oui, si le trajet a duré deux heures" },
          { id: "c", texte: "Pas forcément : la moyenne ne dit rien d'un instant" },
        ],
        bonne: "c",
        relectures: {
          a: "La moyenne ne dit pas ce qui se passe au milieu : dans notre trajet, à mi-chemin, on était sur l'autoroute, à 120 km/h.",
          b: "La durée n'y change rien : la moyenne mélange tous les instants. À mi-chemin, on pouvait être sur l'autoroute, à 120, ou à l'arrêt.",
          c: "Oui. La moyenne mélange tous les instants du trajet. Le compteur, lui, ne parle que de l'instant présent.",
        },
      },
    ],
    mots: [
      { mot: "La vitesse moyenne", texte: "La distance divisée par la durée : 120 km en 2 h, 60 km/h. Sur le graphique, la pente du segment qui joint le départ à l'arrivée." },
      { mot: "La vitesse instantanée", texte: "La vitesse à un instant, celle du compteur : une moyenne sur une durée si courte qu'elle ne change plus." },
      { mot: "La tangente", texte: "La droite qui suit la courbe en un point, dans sa direction. Sa pente, sur le graphique du trajet, est la vitesse à cet instant." },
    ],
  },

  // ---- Étape 2 (collège) : la tangente, vue au zoom -------------------------------------------
  pente2: {
    accroche: [
      "Une courbe bien ronde sur l'écran, en forme de bol. Un point est marqué sur l'un de ses bords.",
      "Tu zoomes sur ce point : × 2, × 10, puis × 100.",
      "Que devient la courbe sous la loupe ?",
    ],
    figure: LE_BOL,
    pari: {
      reponses: [
        { id: "a", texte: "Elle reste aussi ronde : un zoom ne change pas la forme" },
        { id: "b", texte: "Elle devient de plus en plus pointue" },
        { id: "c", texte: "Elle ressemble de plus en plus à une droite" },
      ],
      bonne: "c",
      relectures: {
        a: "Un zoom garde la forme d'une figure entière. Mais ici, on ne garde qu'un morceau de plus en plus petit de la courbe, et un tout petit morceau de bol est presque droit.",
        b: "Plus on zoome, moins on voit de courbe, et ce petit morceau est presque droit. Une pointe, s'il y en avait une, resterait pointue ; mais ce bol n'en a pas.",
        c: "Gagné. Un tout petit morceau d'une courbe bien ronde est presque droit. Au × 100, on ne la distingue plus d'une droite.",
      },
    },
    gestes: [
      {
        bouton: "Zoomer de plus en plus",
        figure: {
          type: "film",
          vue: [320, 190],
          duree: 4800,
          images: ZOOMS.map(([w]) => imageDuZoom(w)),
          legendes: ZOOMS.map(([, texte]) => texte),
          alt: "Le point de la courbe, de plus en plus agrandi. Au zoom × 1, la courbe est bien courbée dans le cadre ; au × 10, à peine ; au × 100, elle traverse le cadre comme une droite.",
        },
        texte: "À chaque zoom, la courbe se redresse. Au × 100, on ne la distingue plus d'une droite. Cette droite s'appelle la tangente à la courbe en ce point : elle suit la courbe exactement dans sa direction.",
      },
      {
        bouton: "Tracer la tangente",
        figure: LA_TANGENTE,
        texte: "En ce point, la tangente monte de 2 quand on avance de 1 : sa pente est 2. On l'appelle le nombre dérivé en ce point. Plus haut sur le bord, la tangente est plus raide ; tout au fond du bol, elle est plate.",
      },
      {
        bouton: "Zoomer sur une pointe",
        figure: {
          type: "film",
          vue: [320, 190],
          duree: 3000,
          images: [IMAGE_DE_LA_POINTE, IMAGE_DE_LA_POINTE, IMAGE_DE_LA_POINTE],
          legendes: ["× 1", "× 10", "× 100"],
          alt: "La pointe d'une courbe en forme de V, agrandie dix fois, puis cent fois : c'est toujours la même pointe.",
        },
        texte: "Sur la pointe d'un V, le zoom ne redresse rien : à toute échelle, la même pointe. Aucune droite ne la suit : pas de tangente ici. Une courbe lisse en a une partout ; un angle, une pointe, jamais.",
      },
    ],
    aRefaire: "Trace au compas un cercle de 10 cm de rayon. Découpe aux ciseaux, dans une feuille, une petite fenêtre carrée de 1 cm, et pose-la sur le cercle : le morceau d'arc qu'on y voit a-t-il l'air courbé ? Pose ta règle dessus pour comparer.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les courbes qui ont une tangente en chacun de leurs points.",
        elements: [
          { id: "a", texte: "Un cercle" },
          { id: "b", texte: "Un V, avec sa pointe" },
          { id: "c", texte: "Une courbe en forme de bol" },
          { id: "d", texte: "Une ligne en zigzag" },
          { id: "e", texte: "Une droite" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : le cercle, le bol et la droite sont lisses. La tangente d'une droite, c'est elle-même. Le V et le zigzag ont des pointes, où le zoom ne redresse rien.",
        rate: "Cherche les courbes sans angle ni pointe : ce sont elles qu'un zoom redresse partout. Et une droite est déjà droite.",
      },
      {
        type: "nombre",
        consigne: "La tangente à une courbe passe par les points (1 ; 1) et (3 ; 5). Quelle est sa pente ?",
        attendu: 2,
        reussi: "Oui : de (1 ; 1) à (3 ; 5), on avance de 2 et on monte de 4. La pente, c'est 4 ÷ 2 = 2.",
        rate: "La pente, c'est la montée divisée par l'avancée : de combien monte-t-on, et de combien avance-t-on, d'un point à l'autre ?",
        indices: {
          "4": "4, c'est la montée. La pente, c'est la montée divisée par l'avancée : 4 ÷ 2.",
          "0.5": "Tu as divisé l'avancée par la montée. C'est l'inverse : la montée divisée par l'avancée.",
          "5": "5 est une coordonnée. Calcule la montée, 5 − 1, et l'avancée, 3 − 1.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On zoome cent fois sur la pointe d'un V. Que voit-on ?",
        reponses: [
          { id: "a", texte: "Une droite : le zoom redresse tout" },
          { id: "b", texte: "Un petit arrondi : de près, toute pointe s'arrondit" },
          { id: "c", texte: "La même pointe : le zoom ne la redresse jamais" },
        ],
        bonne: "c",
        relectures: {
          a: "Le zoom ne redresse que les courbes lisses. Les deux côtés du V sont déjà droits, et ils se coupent en faisant un angle : à toute échelle, le même angle.",
          b: "Une pointe de crayon s'arrondit au microscope, mais le V d'une courbe, lui, est fait de deux droites exactes : à toute échelle, la même pointe.",
          c: "Oui. Les deux côtés du V gardent leur angle à toute échelle : aucun zoom ne le redresse, et il n'y a pas de tangente à la pointe.",
        },
      },
    ],
    mots: [
      { mot: "La tangente", texte: "La droite que devient une courbe lisse quand on zoome très fort sur un de ses points. Elle suit la courbe dans sa direction." },
      { mot: "Le nombre dérivé", texte: "La pente de la tangente en un point : 2 pour le bol au point marqué. Il dit à quelle vitesse la courbe monte à cet endroit." },
      { mot: "Une courbe lisse", texte: "Une courbe sans angle ni pointe : elle a une tangente partout. La Terre aussi a l'air plate de près, pour la même raison." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 3 (première) : le nombre de la pente, dans le monde de la pente, mode « loupe ».
  pente3: {
    accroche: [
      "Sur la courbe de x², pose une loupe au point d'abscisse 1, et zoome.",
      "Le morceau de courbe sous la loupe se redresse : à fort zoom, c'est une droite.",
      "Cette droite a une pente. Quel nombre, exactement ?",
    ],
    figure: laPente({ mode: "loupe", a: 1, alt: "La courbe de x², une loupe carrée au point d'abscisse 1. À droite, le morceau sous la loupe, agrandi, et le petit triangle qui mesure sa pente." }),
    pari: {
      reponses: [
        { id: "a", texte: "1, la hauteur du point" },
        { id: "b", texte: "2, et pas un autre" },
        { id: "c", texte: "Aucun : ça dépend du zoom" },
      ],
      bonne: "b",
      relectures: {
        a: "1, c'est f(1), la hauteur du point. La pente dit autre chose : de combien la courbe monte quand on avance d'un pas. Zoome : la pente lue s'approche de 2.",
        b: "Gagné. Au zoom × 1, on lit 3 ; au × 4, 2,25 ; au × 16, 2,06 ; au × 64, 2,02. Le zoom change la lecture, mais tous ces nombres s'approchent d'un seul : 2, le nombre dérivé.",
        c: "La lecture dépend du zoom : 3, puis 2,25, 2,06, 2,02. Mais ces nombres ne vont pas n'importe où : ils s'approchent tous de 2. C'est ce nombre-là, unique, qu'on appelle le nombre dérivé.",
      },
    },
    gestes: [
      {
        bouton: "Zoomer sur la loupe",
        figure: laPente({ mode: "loupe", a: 1, reglages: [ZOOM], alt: "La loupe au point d'abscisse 1, avec un réglage du zoom : × 1, × 4, × 16, × 64. Le compteur écrit la pente lue et le nombre dérivé calculé." }),
        texte: "Le jeu lit la pente sur le petit morceau : (f(1 + h) − f(1)) ÷ h, avec h = 1 ÷ zoom. Au × 1, 3 ; au × 64, 2,02. La règle, elle, calcule 2 directement : c'est le nombre dérivé f′(1).",
      },
      {
        bouton: "Promener la loupe",
        figure: laPente({ mode: "loupe", a: -2, reglages: [ZOOM], alt: "La loupe sur la courbe de x², qu'on promène de −3 à 3. Le compteur écrit, en chaque point, la pente lue et le nombre dérivé." }),
        texte: "Le nombre change d'un point à l'autre : −4 en −2, 0 au fond du bol, 4 en 2. Négatif, la courbe descend ; nul, elle est plate ; positif, elle monte. On le note f′(a), le nombre dérivé en a.",
      },
      {
        bouton: "Changer de courbe",
        figure: laPente({ mode: "loupe", a: 1, reglages: [COURBE, ZOOM], alt: "La loupe, avec un réglage de la courbe : x², x³ − 3x ou racine de x, et celui du zoom." }),
        texte: "Sur x³ − 3x ou sur √x, même chose : au fort zoom, la courbe se redresse et sa pente se lit. Toute courbe lisse a un nombre dérivé en chacun de ses points.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Règle le zoom sur × 64, et pose la loupe là où la pente lue vaut à peu près −4.",
        figure: laPente({
          mode: "loupe", a: 1, reglages: [ZOOM],
          objectif: { corps: "l", mode: "arreter", reglages: { grossissement: 64 }, mesure: { cle: "pente", min: -4.1, max: -3.9 } },
          alt: "La loupe sur la courbe de x², avec le réglage du zoom ; elle s'ouvre sur le zoom × 1.",
        }),
        reussi: "Oui : en a = −2, la pente lue vaut −3,98, et le nombre dérivé, −4. La dérivée de x² est 2x : 2 × (−2) = −4.",
        rate: "Choisis × 64, puis promène la loupe vers la gauche : la pente devient négative, et grandit quand on s'éloigne du fond du bol.",
      },
      {
        type: "nombre",
        consigne: "Pour f(x) = x², calcule le taux (f(1 + h) − f(1)) ÷ h avec h = 0,1.",
        attendu: 2.1,
        reussi: "Oui : f(1,1) = 1,21, donc (1,21 − 1) ÷ 0,1 = 2,1. Avec h = 0,01, on trouverait 2,01 : le taux s'approche de 2.",
        rate: "Calcule f(1,1) = 1,1², retire f(1) = 1, puis divise par 0,1.",
        indices: {
          "0.21": "Tu as oublié de diviser par h = 0,1.",
          "1.21": "1,21, c'est f(1,1). Il faut retirer f(1), puis diviser par h.",
          "2": "2, c'est le nombre dérivé, la limite. Avec h = 0,1, le taux vaut un peu plus.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève zoome à × 64 en a = 1, lit 2,02, et écrit : f′(1) = 2,02. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : c'est ce que le zoom donne" },
          { id: "b", texte: "Non : 2,02 approche f′(1), qui vaut 2" },
          { id: "c", texte: "Non : il fallait rester au zoom × 1" },
        ],
        bonne: "b",
        relectures: {
          a: "Le zoom donne une lecture, 2,02, toujours un peu à côté. Le nombre dérivé est la valeur dont ces lectures s'approchent sans fin : 2, que la règle donne exactement.",
          b: "Oui. Plus on zoome, plus la lecture s'approche de 2, sans jamais l'atteindre tout à fait. Le nombre dérivé est cette limite : f′(1) = 2.",
          c: "Au zoom × 1, on lit 3 : plus loin encore. C'est en zoomant qu'on s'approche ; mais le nombre dérivé reste la limite, 2, pas une lecture.",
        },
      },
    ],
    mots: [
      { mot: "Le nombre dérivé f′(a)", texte: "La pente de la tangente au point d'abscisse a, la valeur dont le taux (f(a + h) − f(a)) ÷ h s'approche quand h devient petit. Pour x² en 1 : 2." },
      { mot: "Le taux d'accroissement", texte: "La pente lue sur un petit morceau de courbe, de a à a + h. Ce n'est qu'une approche : le nombre dérivé en est la limite." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 4 (première) : la courbe des pentes, mode « pentes ».
  pente4: {
    accroche: [
      "En chaque point de la parabole, la loupe lit une pente.",
      "Pose chacune de ces pentes dans un second repère, sous le premier, à la même abscisse.",
      "Quelle courbe dessinent-elles ?",
    ],
    figure: laPente({ mode: "pentes", a: -3, alt: "Deux repères empilés : la courbe de x² en haut, avec la loupe ; en bas, les pentes lues, posées point par point à mesure qu'on avance la loupe." }),
    pari: {
      reponses: [
        { id: "a", texte: "Une parabole, comme la courbe" },
        { id: "b", texte: "Une droite qui passe par zéro" },
        { id: "c", texte: "Des points sans ordre" },
      ],
      bonne: "b",
      relectures: {
        a: "Les pentes de x² vont de −6 à 6, régulièrement : −4 en −2, 0 en 0, 4 en 2. Elles s'alignent : c'est une droite, celle de 2x.",
        b: "Gagné. Les pentes s'alignent sur la droite y = 2x : −4 en −2, 0 en 0, 4 en 2. C'est la courbe des pentes de x², sa fonction dérivée.",
        c: "Chaque pente dépend de son point, et d'une façon très régulière : −4 en −2, 0 en 0, 4 en 2. Les points s'alignent sur la droite y = 2x.",
      },
    },
    gestes: [
      {
        bouton: "Glisser la loupe tout du long",
        figure: laPente({ mode: "pentes", a: -3, alt: "La loupe glisse sur x² ; à chaque cran, la pente lue tombe dans le repère du bas, à la même abscisse, et la courbe des pentes se construit." }),
        texte: "À chaque cran, la pente lue en haut tombe en bas, à la même abscisse. Les points s'alignent sur y = 2x. Cette courbe des pentes s'appelle la fonction dérivée de f, notée f′.",
      },
      {
        bouton: "Changer de courbe",
        figure: laPente({ mode: "pentes", a: -3, reglages: [COURBE], alt: "Les deux repères, avec un réglage de la courbe du haut : x², x³ − 3x ou racine de x." }),
        texte: "Pour x³ − 3x, les pentes dessinent une parabole : 3x² − 3. Pour √x, une courbe qui descend : 1 ÷ (2√x). La règle le dit sans loupe : la dérivée de xⁿ est n xⁿ⁻¹.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Sur la courbe de x², avance la loupe jusqu'au point où la pente vaut 4.",
        figure: laPente({
          mode: "pentes", a: -3,
          objectif: { corps: "l", mode: "arreter", mesure: { cle: "pente", min: 3.99, max: 4.01 } },
          alt: "Les deux repères, x² en haut, la loupe au bord gauche.",
        }),
        reussi: "Oui : en a = 2, la pente vaut 4. La courbe des pentes, y = 2x, passe par le point (2 ; 4).",
        rate: "La pente grandit vers la droite : 0 au fond du bol, 2 en 1, 4 un peu plus loin.",
      },
      {
        type: "nombre",
        consigne: "La règle dit : la dérivée de x³ est 3x². Combien vaut-elle en x = 2 ?",
        attendu: 12,
        reussi: "Oui : 3 × 2² = 12. En 2, la courbe de x³ monte douze fois plus vite qu'elle n'avance.",
        rate: "Remplace x par 2 dans 3x² : d'abord le carré, puis le produit par 3.",
        indices: {
          "6": "Tu as calculé 3 × 2. C'est 3 × 2², le carré d'abord.",
          "8": "8, c'est 2³, la valeur de x³ en 2, pas sa pente.",
          "36": "Tu as calculé (3 × 2)². C'est 3 × 2² : le carré ne porte que sur x.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Quelle est la courbe des pentes de x² + 5 ?",
        reponses: [
          { id: "a", texte: "y = 2x + 5" },
          { id: "b", texte: "y = 2x" },
          { id: "c", texte: "y = x² + 5" },
        ],
        bonne: "b",
        relectures: {
          a: "Ajouter 5 monte toute la courbe de 5, sans la pencher : les pentes ne changent pas. La dérivée d'une constante est nulle : il reste 2x.",
          b: "Oui. La courbe de x² + 5 est celle de x², montée de 5 : mêmes pentes partout. La dérivée d'une constante est nulle.",
          c: "C'est la courbe elle-même. Sa courbe des pentes est celle de x², car monter une courbe ne change aucune de ses pentes : y = 2x.",
        },
      },
    ],
    mots: [
      { mot: "La fonction dérivée f′", texte: "La fonction qui, à chaque x, associe le nombre dérivé f′(x) : la courbe des pentes de f. Pour x², c'est 2x." },
      { mot: "La règle des puissances", texte: "La dérivée de xⁿ est n xⁿ⁻¹ : celle de x² est 2x, celle de x³ est 3x². Celle d'une constante est nulle." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 5 (première) : monter, descendre, mode « signes ».
  pente5: {
    accroche: [
      "La courbe de x³ − 3x monte, redescend, puis remonte.",
      "Sous elle, sa courbe des pentes : f′(x) = 3x² − 3.",
      "Comment lire, sur f′ seule, où f monte ?",
    ],
    figure: laPente({ mode: "signes", a: -2.4, alt: "Deux repères empilés : x³ − 3x en haut, sa dérivée 3x² − 3 en bas. Des bandes colorées là où la dérivée est au-dessus de zéro, grises là où elle est au-dessous." }),
    pari: {
      reponses: [
        { id: "a", texte: "Là où f′ monte" },
        { id: "b", texte: "Là où f′ est au-dessus de zéro" },
        { id: "c", texte: "Là où f′ est la plus grande" },
      ],
      bonne: "b",
      relectures: {
        a: "Entre −1 et 0, f′ monte, mais elle est négative : f descend. Ce qui compte, c'est le signe de f′, pas son sens.",
        b: "Gagné. Une pente positive fait monter : où f′ > 0, f croît ; où f′ < 0, f décroît. Les bandes colorées sont les morceaux où f monte.",
        c: "Une grande pente fait monter vite, mais une petite pente positive fait monter aussi. Il suffit que f′ soit au-dessus de zéro.",
      },
    },
    gestes: [
      {
        bouton: "Promener la loupe",
        figure: laPente({ mode: "signes", a: -2.4, alt: "La loupe sur x³ − 3x ; en bas, le point de la dérivée. Le compteur dit le signe de f′ et si f monte ou descend." }),
        texte: "Avant −1, f′ est positive : f monte. Entre −1 et 1, f′ est négative : f descend. Après 1, elle remonte. En −1 et en 1, f′ s'annule : un sommet, puis un creux.",
      },
      {
        bouton: "Changer de courbe",
        figure: laPente({ mode: "signes", a: -2.4, reglages: [COURBE], alt: "Les deux repères et leurs bandes, avec un réglage de la courbe : x², x³ − 3x ou racine de x." }),
        texte: "Pour x², f′ = 2x change de signe en 0 : un seul creux. Pour √x, f′ reste positive : la courbe monte toujours. Le tableau des signes de la seconde sert ici, appliqué à f′.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Pose la loupe sur le sommet de la courbe : là où f′ s'annule, entre une montée et une descente.",
        figure: laPente({
          mode: "signes", a: -2.4,
          objectif: { corps: "l", mode: "arreter", mesure: { cle: "a", min: -1.05, max: -0.95 } },
          alt: "Les deux repères de x³ − 3x et de sa dérivée, la loupe au bord gauche.",
        }),
        reussi: "Oui : en −1, f′(−1) = 3 − 3 = 0, et f passe de la montée à la descente. C'est un sommet : f(−1) = 2.",
        rate: "Cherche où la bande colorée s'arrête et où la grise commence : f′ y vaut zéro.",
      },
      {
        type: "nombre",
        consigne: "f(x) = x² − 4x a pour dérivée 2x − 4. Pour quelle valeur de x cette dérivée s'annule-t-elle ?",
        attendu: 2,
        reussi: "Oui : 2 × 2 − 4 = 0. Avant 2, f′ < 0 et f descend ; après, elle monte : en 2, un creux.",
        rate: "Résous 2x − 4 = 0 : ajoute 4, puis divise par 2.",
        indices: {
          "4": "4 annule x² − 4x, pas sa dérivée. Résous 2x − 4 = 0.",
          "-2": "Attention au signe : 2x = 4, donc x = 2.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. f′(x) = 3x² − 3 s'annule en x = 1. Un élève conclut : f a un sommet en 1. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : f′ s'annule, c'est un sommet" },
          { id: "b", texte: "Non : f′ passe de − à +, c'est un creux" },
          { id: "c", texte: "Non : un sommet demande f′ négative" },
        ],
        bonne: "b",
        relectures: {
          a: "Une pente nulle marque un sommet ou un creux. En 1, f′ passe de négative à positive : f descendait, puis remonte. C'est un creux.",
          b: "Oui. Le zéro de f′ ne suffit pas : il faut son changement de signe. De − à + en 1, f descend puis monte : un creux, f(1) = −2.",
          c: "Au sommet, f′ vaut zéro, entre une partie positive et une partie négative. En 1, c'est l'inverse, de − à + : un creux.",
        },
      },
    ],
    mots: [
      { mot: "Le signe de la dérivée", texte: "Où f′ > 0, f croît ; où f′ < 0, f décroît. Le tableau de signes de f′ donne le tableau de variations de f." },
      { mot: "Un extremum", texte: "Un sommet (un maximum) ou un creux (un minimum) : là où f′ s'annule en changeant de signe." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 6 (première) : la plus grande boîte, mode « boite ».
  pente6: {
    accroche: [
      "Une feuille carrée de 12 cm. Aux quatre coins, on découpe des carrés de côté x, puis on plie les bords.",
      "De petits coins font une boîte plate ; de grands coins, une boîte étroite.",
      "Quels coins donnent la plus grande boîte ?",
    ],
    figure: laPente({ mode: "boite", x: 1, alt: "Une feuille carrée de 12 cm, ses quatre coins découpés. À droite, la courbe du volume de la boîte selon le côté des coins, son point et sa tangente." }),
    pari: {
      reponses: [
        { id: "a", texte: "x = 3 cm, au milieu des possibles" },
        { id: "b", texte: "x = 2 cm" },
        { id: "c", texte: "x = 1 cm, pour garder un grand fond" },
      ],
      bonne: "b",
      relectures: {
        a: "Avec x = 3, la boîte fait 3 × 6 × 6 = 108 cm³. Avec x = 2 : 2 × 8 × 8 = 128 cm³. Le meilleur n'est pas au milieu : il est là où la pente du volume s'annule.",
        b: "Gagné. V(2) = 2 × 8 × 8 = 128 cm³, plus que V(1) = 100 et V(3) = 108. En 2, la tangente est horizontale : V′(2) = 0.",
        c: "Avec x = 1, le fond est grand mais la boîte basse : 1 × 10 × 10 = 100 cm³. Avec x = 2, 128 cm³.",
      },
    },
    gestes: [
      {
        bouton: "Agrandir les coins",
        figure: laPente({ mode: "boite", x: 0, alt: "La feuille et ses coins, qu'on agrandit de 0 à 6 cm ; la courbe du volume, son point et sa tangente, qui se couche au sommet." }),
        texte: "Le volume vaut V(x) = x (12 − 2x)². Il monte, puis redescend. Au sommet, en x = 2, la tangente est horizontale : la pente s'annule, V′(2) = 0. C'est là le maximum : 128 cm³.",
      },
      {
        bouton: "Changer de feuille",
        figure: laPente({ mode: "boite", x: 0, reglages: [CARTON], alt: "La boîte, avec un réglage du côté de la feuille : 12, 18 ou 30 cm." }),
        texte: "Pour une feuille de 18 cm, le meilleur coin vaut 3 cm ; pour 30 cm, 5 cm : toujours le sixième du côté. On le trouve en résolvant V′(x) = 0, sans essayer tous les coins.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Choisis la feuille de 18 cm, et pose le coin là où la pente du volume s'annule.",
        figure: laPente({
          mode: "boite", x: 0, reglages: [CARTON],
          objectif: { corps: "l", mode: "arreter", reglages: { carton: 18 }, mesure: { cle: "pente", min: 0, max: 0 } },
          alt: "La boîte et la courbe de son volume, avec le réglage de la feuille ; elle s'ouvre sur la feuille de 12 cm.",
        }),
        reussi: "Oui : en x = 3, V′(3) = 0, et V(3) = 3 × 12 × 12 = 432 cm³, le plus grand volume possible avec 18 cm.",
        rate: "Choisis 18 cm, puis avance le coin : quand la tangente devient horizontale, la pente du volume vaut zéro.",
      },
      {
        type: "nombre",
        consigne: "Pour une feuille de 30 cm, V′(x) = (30 − 2x)(30 − 6x). Quelle valeur de x, entre 0 et 15 cm, l'annule ?",
        attendu: 5,
        unite: "cm",
        reussi: "Oui : 30 − 6 × 5 = 0. Des coins de 5 cm donnent la plus grande boîte : 5 × 20 × 20 = 2 000 cm³.",
        rate: "Un produit est nul quand l'un de ses facteurs l'est : résous 30 − 6x = 0.",
        indices: {
          "15": "15 annule 30 − 2x, mais la boîte n'a plus de fond : son volume est nul. Résous 30 − 6x = 0.",
          "6": "Tu as divisé 30 par 5. Résous 30 − 6x = 0 : x = 30 ÷ 6.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour la feuille de 12 cm, V′(x) s'annule en x = 2 et en x = 6. Deux maximums ?",
        reponses: [
          { id: "a", texte: "Oui : deux zéros, deux sommets" },
          { id: "b", texte: "Non : en 6, la boîte est vide ; le maximum est en 2" },
          { id: "c", texte: "Non : aucun des deux n'est un maximum" },
        ],
        bonne: "b",
        relectures: {
          a: "Une pente nulle ne fait pas toujours un sommet. En 6, les coins mangent toute la feuille : le volume vaut 0, le plus petit possible. Seul x = 2 est un maximum.",
          b: "Oui. En 2, V passe de la montée à la descente : un maximum, 128 cm³. En 6, le volume est nul : c'est un creux, au bout du domaine.",
          c: "En 2, V monte puis descend : c'est bien un maximum, 128 cm³. C'est en 6 que la pente nulle trompe : la boîte y est vide.",
        },
      },
    ],
    mots: [
      { mot: "Optimiser", texte: "Chercher le maximum ou le minimum d'une grandeur : on l'écrit comme une fonction, on la dérive, on résout f′(x) = 0, et le tableau de variations dit ce qu'on a trouvé." },
      { mot: "Le domaine", texte: "Les valeurs que x peut prendre : ici de 0 à 6 cm. Un zéro de la dérivée au bord du domaine n'est pas toujours un sommet." },
    ],
  },
};
