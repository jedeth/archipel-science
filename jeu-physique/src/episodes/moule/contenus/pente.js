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
};
