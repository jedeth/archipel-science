/*
  ÎLE « LA CARTE AU TRÉSOR » — LES FICHES DES ÉTAPES DU PRIMAIRE, DU COLLÈGE ET DE LA SECONDE
  ===========================================================================================
  Deux étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    tresor1 « Touché, coulé »                        : repérer une case par une lettre et un nombre ;
    tresor2 « Trois pas à l'est, deux au nord »      : lire et tracer un vecteur.

  Une étape du collège (14 décembre 2026), jouée par le moule avec des dessins seulement :
    tresor3 « Le tour du monde »     : la latitude et la longitude.

  Trois étapes du collège (14 décembre 2026), qui manquaient au parcours de maths de seconde :
    tresor4 « Bout à bout »          : la somme de deux vecteurs, la relation de Chasles ;
    tresor5 « Le milieu du pont »    : le milieu et la distance dans un repère ;
    tresor6 « La pente du toit »     : l'équation d'une droite, y = ax + b.
  Elles se jouent dans l'atelier du repère, comme celles de la seconde (sauf la scène de tresor4).

  Et trois étapes de la seconde (9 décembre 2026), jouées dans l'ATELIER DU REPÈRE (un
  quadrillage où l'on prend la pointe d'une flèche, src/ateliers/mondes/repere.js) :
    tresor7  « Les rails »                  : deux vecteurs colinéaires, le déterminant ;
    tresor11 « La flèche étirée »           : multiplier un vecteur par un nombre, sa norme ;
    tresor12 « La droite en trois nombres » : l'équation cartésienne, le vecteur directeur.

  Et une étape de la seconde (14 décembre 2026), au bout de l'île, pour une notion qui n'avait pas
  d'étape, jouée dans le MONDE DE L'ARDOISE (src/ateliers/mondes/ardoise.js) :
    tresor13 « Le parallélogramme écrasé » : le déterminant de deux vecteurs, l'aire, la colinéarité.

  Le fil de l'île : d'abord dire OÙ l'on est (une case, par sa colonne et sa ligne), ensuite
  dire COMMENT on se déplace (tant de pas vers l'est, tant vers le nord), d'où qu'on parte.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseurDeLAlgebre } from "../../../ateliers/mondes/algebre-et-hasard.js";
import { departDuCurseur as departDansLeRepere } from "../../../ateliers/mondes/repere.js";

// L'ATELIER DU REPÈRE (la seconde, et le collège depuis le 14 décembre 2026) : une figure « atelier »
// du monde du repère, son curseur (la pointe d'une flèche, le point M, l'arrivée C, le pilier M) posé
// dans le quadrillage, ses réglages et son objectif.
// « depart » : la valeur où le curseur part ; departDansLeRepere (dans repere.js) la place dans la vue.
function auRepere(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departDansLeRepere(donnee, depart);
  const nom = { rails: "la pointe de v", etirer: "la pointe de ku", droite: "le point M", somme: "l'arrivée C", milieu: "le pilier M", pente: "le point M" }[donnee.mode];
  const figure = { type: "atelier", monde: "repere", vue: [320, 280], repere: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LE_RAIL = { cle: "rail", nom: "Le premier rail" };
const L_EQUATION = { cle: "equation", nom: "L'équation" };
// Les réglages des étapes du collège (14 décembre 2026).
const LE_SECOND_TRAJET = { cle: "trajet", nom: "Le second trajet" };
const L_ORDRE = { cle: "ordre", nom: "L'ordre" };
const LE_PONT = { cle: "pont", nom: "Le pont" };
const LA_COLONNE = { cle: "colonne", nom: "La colonne" };
const LE_TOIT = { cle: "toit", nom: "Le toit" };

const arrondi = (n) => Math.round(n * 10) / 10;

// Le quadrillage de la bataille navale : colonnes A à F, lignes 1 à 5 (la ligne 1 en haut).
//   colonne, ligne : une bande claire sur cette colonne, sur cette ligne ;
//   bateaux        : [{ ou: "D2", classe: "rouge" }] ;
//   coffre         : la case du coffre ("E3").
function bataille({ colonne = null, ligne = null, bateaux = [], coffre = null }, alt) {
  const X = (lettre) => 40 + 30 * "ABCDEF".indexOf(lettre);
  const Y = (nombre) => 28 + 30 * (nombre - 1);
  let svg = `<rect class="eau" x="40" y="28" width="180" height="150" opacity="0.45"/>`;
  if (colonne !== null) svg += `<rect class="q" x="${X(colonne)}" y="28" width="30" height="150"/>`;
  if (ligne !== null) svg += `<rect class="q" x="40" y="${Y(ligne)}" width="180" height="30"/>`;
  svg += `<path class="t fin" d="M40 28h180v150h-180ZM70 28v150M100 28v150M130 28v150M160 28v150M190 28v150M40 58h180M40 88h180M40 118h180M40 148h180"/>`;
  for (const lettre of "ABCDEF") svg += `<text class="gras${lettre === colonne ? " rouge" : ""}" x="${X(lettre) + 15}" y="20" text-anchor="middle">${lettre}</text>`;
  for (let nombre = 1; nombre <= 5; nombre += 1) svg += `<text class="gras${nombre === ligne ? " rouge" : ""}" x="26" y="${Y(nombre) + 19.5}" text-anchor="middle">${nombre}</text>`;
  for (const bateau of bateaux) {
    const x = X(bateau.ou[0]);
    const y = Y(Number(bateau.ou[1]));
    svg += `<path class="${bateau.classe}" d="M${x + 4} ${y + 18}h22l-5 8h-12Z"/><path class="${bateau.classe}" d="M${x + 16} ${y + 4}v12h-10Z"/>`;
  }
  if (coffre !== null) {
    const x = X(coffre[0]);
    const y = Y(Number(coffre[1]));
    svg += `<rect class="jaune" x="${x + 6}" y="${y + 9}" width="18" height="14" rx="2"/><path class="t" d="M${x + 6} ${y + 14}h18"/><circle class="e" cx="${x + 15}" cy="${y + 15.5}" r="1.8"/>`;
  }
  return { type: "dessin", vue: [236, 190], alt, svg };
}

// La carte quadrillée de l'île : l'est à droite, le nord en haut, un carreau pour un pas.
//   lieux   : [{ x, y, nom, arrivee, classe }] : un point plein (un départ, le nom dessous) ou un
//             simple nom (une arrivée, écrit au-dessus de la pointe qui y mène) ;
//   trajets : [{ points: [[x, y], …], couleur }] : un chemin pas à pas, une pointe au bout ;
//   fleches : [{ de, a, couleur, lettre }] : une flèche droite, avec sa lettre si on la donne ;
//   rose    : dessiner « nord » et « est » dans le coin en haut à gauche.
function carte({ colonnes, lignes, lieux = [], trajets = [], fleches = [], rose = false }, alt) {
  const pas = 30;
  const X = (x) => 22 + x * pas;
  const Y = (y) => 20 + (lignes - y) * pas;
  const TEINTES = { rouge: ["t t-rouge epais", "rouge", " rouge"], bleu: ["t t-bleu epais", "bleu", " bleu"], vert: ["t t-vert epais", "vert", " vert"], noir: ["t epais", "e", ""] };
  // Un trait qui finit en pointe : la pointe touche (x2, y2).
  const trait = (x1, y1, x2, y2, couleur, pointe = true) => {
    const [classeDuTrait, classeDeLaPointe] = TEINTES[couleur];
    const longueur = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / longueur;
    const uy = (y2 - y1) / longueur;
    if (!pointe) return `<line class="${classeDuTrait}" x1="${arrondi(x1)}" y1="${arrondi(y1)}" x2="${arrondi(x2)}" y2="${arrondi(y2)}"/>`;
    const bx = x2 - 10 * ux;
    const by = y2 - 10 * uy;
    return `<line class="${classeDuTrait}" x1="${arrondi(x1)}" y1="${arrondi(y1)}" x2="${arrondi(bx)}" y2="${arrondi(by)}"/>`
      + `<polygon class="${classeDeLaPointe}" points="${arrondi(x2)},${arrondi(y2)} ${arrondi(bx - 5 * uy)},${arrondi(by + 5 * ux)} ${arrondi(bx + 5 * uy)},${arrondi(by - 5 * ux)}"/>`;
  };
  let grille = "";
  for (let x = 0; x <= colonnes; x += 1) grille += `M${X(x)} ${Y(lignes)}V${Y(0)}`;
  for (let y = 0; y <= lignes; y += 1) grille += `M${X(0)} ${Y(y)}H${X(colonnes)}`;
  let svg = `<path class="t fin" opacity="0.3" d="${grille}"/>`;
  if (rose) {
    svg += trait(36, 62, 36, 38, "noir") + trait(36, 62, 60, 62, "noir")
      + `<text class="petit" x="36" y="33" text-anchor="middle">nord</text><text class="petit" x="64" y="65.5">est</text>`;
  }
  for (const trajet of trajets) {
    for (let rang = 1; rang < trajet.points.length; rang += 1) {
      const [x1, y1] = trajet.points[rang - 1];
      const [x2, y2] = trajet.points[rang];
      svg += trait(X(x1), Y(y1), X(x2), Y(y2), trajet.couleur, rang === trajet.points.length - 1);
    }
  }
  for (const fleche of fleches) {
    const [x1, y1] = [X(fleche.de[0]), Y(fleche.de[1])];
    const [x2, y2] = [X(fleche.a[0]), Y(fleche.a[1])];
    svg += trait(x1, y1, x2, y2, fleche.couleur);
    if (fleche.lettre) {
      // La lettre, posée à côté du milieu de la flèche, du côté gauche de sa marche.
      const longueur = Math.hypot(x2 - x1, y2 - y1);
      const mx = (x1 + x2) / 2 + (13 * (y2 - y1)) / longueur;
      const my = (y1 + y2) / 2 - (13 * (x2 - x1)) / longueur;
      svg += `<text class="gras${TEINTES[fleche.couleur][2]}" x="${arrondi(mx)}" y="${arrondi(my + 4.5)}" text-anchor="middle">${fleche.lettre}</text>`;
    }
  }
  for (const lieu of lieux) {
    svg += lieu.arrivee
      ? `<text class="gras${lieu.classe ? " " + lieu.classe : ""}" x="${X(lieu.x)}" y="${Y(lieu.y) - 9}" text-anchor="middle">${lieu.nom}</text>`
      : `<circle class="e" cx="${X(lieu.x)}" cy="${Y(lieu.y)}" r="4.5"/><text class="gras" x="${X(lieu.x)}" y="${Y(lieu.y) + 17}" text-anchor="middle">${lieu.nom}</text>`;
  }
  return { type: "dessin", vue: [44 + colonnes * pas, 46 + lignes * pas], alt, svg };
}

const PALMIER = { x: 1, y: 2, nom: "palmier" };
const ROCHER = { x: 3, y: 0, nom: "rocher" };
const TOI = { x: 4, y: 4, nom: "toi", arrivee: true, classe: "rouge" };
const AMIE = { x: 6, y: 2, nom: "ton amie", arrivee: true, classe: "bleu" };

// ---- L'atelier de l'ardoise (14 décembre 2026, les étapes neuves de seconde) ----------------
// Un curseur sur la glissière du bas, x = 40 + 240 × s ; le monde de l'ardoise (src/ateliers/mondes/ardoise.js).
function surLArdoise(donnee, { x = 40, nom, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "ardoise", vue: [320, 280], ardoise: donnee, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// ---- Le globe (tresor3, 14 décembre 2026) ------------------------------------------------------
// Les coordonnées des villes (arrondies au dixième, sauf Paris, au centième en longitude, comme sur
// sa carte) : Paris 48,9° N et 2,35° E ; New York 40,7° N et 74,0° O ; Tokyo 35,7° N et 139,7° E ;
// Sydney 33,9° S et 151,2° E. Le méridien de Greenwich est le méridien d'origine depuis 1884.
const RAD = Math.PI / 180;
// Le globe vu de face, centré sur le méridien de Greenwich : centre (160 ; 100), rayon 80. Les
// parallèles tous les 30°, les méridiens tous les 30° (des demi-ellipses), l'équateur en rouge,
// Greenwich en bleu. Un point de latitude « lat » et de longitude « lon » (l'est positif) se
// dessine en surLeGlobe(lat, lon).
const surLeGlobe = (lat, lon) => [arrondi(160 + 80 * Math.cos(lat * RAD) * Math.sin(lon * RAD)), arrondi(100 - 80 * Math.sin(lat * RAD))];
const LE_GLOBE = (() => {
  let svg = '<circle class="eau" cx="160" cy="100" r="80"/>';
  for (const lat of [-60, -30, 30, 60]) {
    const demi = arrondi(80 * Math.cos(lat * RAD)), y = arrondi(100 - 80 * Math.sin(lat * RAD));
    svg += `<path class="t fin" d="M${arrondi(160 - demi)} ${y}H${arrondi(160 + demi)}"/>`;
  }
  for (const lon of [-60, -30, 30, 60]) svg += `<path class="t fin" d="M160 20A${arrondi(80 * Math.abs(Math.sin(lon * RAD)))} 80 0 0 ${lon > 0 ? 1 : 0} 160 180"/>`;
  const [x, y] = surLeGlobe(25, -40);
  return svg + '<path class="t t-rouge epais" d="M80 100H240"/><path class="t t-bleu epais" d="M160 20V180"/>'
    + `<circle class="jaune" cx="${x}" cy="${y}" r="5.5"/><path class="t fin" d="M${x - 6} ${y - 3}L76 50"/><text class="petit gras" x="72" y="48" text-anchor="end">le bateau</text>`
    + '<text class="petit rouge gras" x="246" y="104">équateur</text><text class="petit bleu gras" x="166" y="194">Greenwich</text>';
})();
// La Terre coupée en deux, de pôle à pôle : la latitude de Paris est l'angle vu du centre.
const LA_LATITUDE = (() => {
  const px = arrondi(130 + 75 * Math.cos(48.9 * RAD)), py = arrondi(100 - 75 * Math.sin(48.9 * RAD));
  const ax = arrondi(130 + 30 * Math.cos(48.9 * RAD)), ay = arrondi(100 - 30 * Math.sin(48.9 * RAD));
  return {
    type: "dessin",
    vue: [320, 200],
    alt: "La Terre coupée de pôle à pôle. Depuis le centre, un trait va vers Paris, et fait un angle de 48,9° avec l'équateur. Au pôle Nord, l'angle serait de 90°.",
    svg: '<circle class="eau" cx="130" cy="100" r="75"/><path class="t fin" d="M130 25V175"/><path class="t t-rouge epais" d="M55 100H205"/>'
      + `<path class="t epais" d="M130 100L${px} ${py}"/><path class="t" d="M160 100A30 30 0 0 0 ${ax} ${ay}"/><circle class="e" cx="130" cy="100" r="3"/>`
      + `<circle class="jaune" cx="${px}" cy="${py}" r="5.5"/><text class="gras" x="${px + 9}" y="${py - 4}">Paris</text>`
      + '<text class="gras" x="176" y="80" text-anchor="middle">48,9°</text><text class="petit rouge gras" x="212" y="104">équateur, 0°</text><text class="petit gras" x="138" y="20">pôle Nord, 90°</text><text class="petit doux" x="118" y="116" text-anchor="end">centre</text>',
  };
})();
// La Terre vue d'au-dessus du pôle Nord : les méridiens partent du pôle comme des rayons. Greenwich
// vers le bas ; l'est tourne vers la droite. Un point est à 80 × (90 − lat) ÷ 90 du pôle.
const vuDuPole = (lat, lon) => [arrondi(160 + ((80 * (90 - lat)) / 90) * Math.sin(lon * RAD)), arrondi(100 + ((80 * (90 - lat)) / 90) * Math.cos(lon * RAD))];
const LA_LONGITUDE = (() => {
  let svg = '<circle class="eau" cx="160" cy="100" r="80"/>';
  for (let lon = 30; lon < 360; lon += 30) svg += `<path class="t fin" d="M160 100L${arrondi(160 + 80 * Math.sin(lon * RAD))} ${arrondi(100 + 80 * Math.cos(lon * RAD))}"/>`;
  svg += '<path class="t t-bleu epais" d="M160 100V180"/><circle class="e" cx="160" cy="100" r="3"/><text class="petit gras" x="166" y="96">pôle</text>';
  // Chaque ville, et son nom hors du disque, relié par un trait fin.
  for (const [lat, lon, nom, angle, ex, ey, ancre] of [[48.9, 2.35, "Paris", "2,35° E", 246, 152, "start"], [40.7, -74, "New York", "74° O", 74, 128, "end"], [35.7, 139.7, "Tokyo", "139,7° E", 246, 46, "start"]]) {
    const [x, y] = vuDuPole(lat, lon);
    svg += `<path class="t fin" d="M${x} ${y}L${ex + (ancre === "start" ? -3 : 3)} ${ey - 4}"/><circle class="jaune" cx="${x}" cy="${y}" r="5"/>`
      + `<text class="petit gras" x="${ex}" y="${ey}" text-anchor="${ancre}">${nom}</text><text class="petit" x="${ex}" y="${ey + 13}" text-anchor="${ancre}">${angle}</text>`;
  }
  return {
    type: "dessin",
    vue: [320, 200],
    alt: "La Terre vue d'au-dessus du pôle Nord : les méridiens en partent comme des rayons. Greenwich, en bleu, est à 0°. Paris est tout près, à 2,35° E ; Tokyo à 139,7° E ; New York à 74° O.",
    svg: svg + '<text class="petit bleu gras" x="166" y="194">Greenwich, 0°</text><text class="petit doux" x="246" y="104">est</text><text class="petit doux" x="74" y="104" text-anchor="end">ouest</text>',
  };
})();

// ---- L'atelier de la première (P3, 19 décembre 2026) ---------------------------------------------
// Un mode d'algebre-et-hasard.js, branché sur le monde de l'île (src/ateliers/mondes/) ; le curseur part au
// cran « cran » de la glissière du bas (departDuCurseurDeLAlgebre le place).
function dansLAlgebre(monde, donnee, { cran = 0, nom, reglages, objectif, alt }) {
  const { x, y } = departDuCurseurDeLAlgebre(donnee, cran);
  const figure = { type: "atelier", monde, vue: [320, 280], [monde]: donnee, corps: [{ id: "c", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  tresor1: {
    accroche: [
      "Bataille navale ! Deux bateaux flottent sur le quadrillage : un rouge et un bleu.",
      "Ton adversaire annonce son tir : « D2 ! »",
      "Lequel des deux bateaux est touché ?",
    ],
    figure: bataille(
      { bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
      "Un quadrillage de bataille navale : six colonnes marquées A à F, cinq lignes numérotées 1 à 5 de haut en bas. Un bateau rouge et un bateau bleu occupent chacun une case.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Le bateau rouge" },
        { id: "b", texte: "Le bateau bleu" },
        { id: "c", texte: "Aucun : le tir tombe à l'eau" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On suit la colonne D, on s'arrête à la ligne 2 : c'est la case du bateau rouge. Touché !",
        b: "Le bateau bleu est sous la lettre B, en face du nombre 4 : sa case, c'est B4. Le tir D2 part de la lettre D et s'arrête à la ligne 2 : il touche le bateau rouge.",
        c: "Pars de la lettre D, tout en haut, et descends jusqu'en face du nombre 2. Il y a bien un bateau dans cette case : le rouge.",
      },
    },
    gestes: [
      {
        bouton: "Suivre la colonne D",
        figure: bataille(
          { colonne: "D", bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
          "Le même quadrillage. La colonne D est colorée de haut en bas : le bateau rouge est dedans, le bateau bleu est ailleurs.",
        ),
        texte: "La lettre désigne une colonne. D, c'est toute la bande qui descend sous la lettre D : cinq cases. La lettre seule ne suffit donc pas pour savoir où tombe le tir.",
      },
      {
        bouton: "Suivre la ligne 2",
        figure: bataille(
          { colonne: "D", ligne: 2, bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
          "Le même quadrillage. La colonne D et la ligne 2 sont colorées. Elles se croisent sur une seule case, celle du bateau rouge.",
        ),
        texte: "Le nombre désigne une ligne. La ligne 2 traverse tout le quadrillage, et elle ne croise la colonne D que sur une case. C'est la case D2 : le bateau rouge y est. Touché !",
      },
      {
        bouton: "Nommer la case du bateau bleu",
        figure: bataille(
          { colonne: "B", ligne: 4, bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
          "Le même quadrillage. La colonne B et la ligne 4 sont colorées. Elles se croisent sur la case du bateau bleu.",
        ),
        texte: "Dans l'autre sens, maintenant. Le bateau bleu est sous la lettre B, en face du nombre 4. On dit la colonne, puis la ligne : il est en B4.",
      },
    ],
    aRefaire: "Sur une feuille, trace un quadrillage : des lettres en haut, des nombres sur le côté. Caches-y trois bateaux. Un ami fait pareil de son côté. Annoncez vos tirs chacun votre tour : « C4 ! »",
    defis: [
      {
        type: "choix",
        consigne: "Un coffre est caché dans une case du quadrillage. Comment s'appelle cette case ?",
        figure: bataille({ coffre: "E3" }, "Le quadrillage, colonnes A à F et lignes 1 à 5. Un coffre occupe une case : cinquième colonne, troisième ligne."),
        reponses: [
          { id: "a", texte: "C5" },
          { id: "b", texte: "E3" },
          { id: "c", texte: "F3" },
        ],
        bonne: "b",
        relectures: {
          a: "C5, c'est la colonne C et la ligne 5 : une case vide. Regarde la lettre tout en haut de la colonne du coffre, puis le nombre au bout de sa ligne.",
          b: "Oui : le coffre est sous la lettre E, en face du nombre 3. La colonne, puis la ligne : E3.",
          c: "La ligne est la bonne : 3. Mais remonte la colonne du coffre jusqu'à sa lettre : ce n'est pas F.",
        },
      },
      {
        type: "cocher",
        consigne: "Un bateau se cache quelque part dans la colonne B. Coche tous les tirs qui peuvent le toucher.",
        elements: [
          { id: "a", texte: "B1" },
          { id: "b", texte: "A2" },
          { id: "c", texte: "D2" },
          { id: "d", texte: "B5" },
          { id: "e", texte: "C3" },
        ],
        bonnes: ["a", "d"],
        reussi: "Oui : B1 et B5 tombent dans la colonne B. La lettre dit la colonne ; le nombre, lui, dit seulement à quelle hauteur.",
        rate: "Dans le nom d'une case, qu'est-ce qui désigne la colonne : la lettre ou le nombre ?",
      },
      {
        type: "nombre",
        consigne: "Un long bateau occupe, sur la ligne 3, toutes les cases de la colonne B à la colonne E. Combien de cases occupe-t-il ?",
        figure: bataille({}, "Le quadrillage vide : six colonnes marquées A à F, cinq lignes numérotées 1 à 5 de haut en bas."),
        attendu: 4,
        unite: "cases",
        reussi: "Oui : B3, C3, D3 et E3. Quatre cases, toutes sur la ligne 3.",
        rate: "Nomme une à une les cases du bateau, en avançant sur la ligne 3 : la première est B3. Combien de noms as-tu dits ?",
        indices: {
          "3": "3, c'est le numéro de la ligne, pas le nombre de cases. Nomme les cases une à une, de B3 jusqu'à E3, sans oublier la première.",
          "5": "Le bateau commence à la colonne B, pas à la colonne A : la case A3 reste vide.",
          "6": "Le bateau ne traverse pas tout le quadrillage : il va de la colonne B à la colonne E. Les cases A3 et F3 restent vides.",
        },
      },
    ],
    mots: [
      { mot: "Repérer une case", texte: "Une case se repère par une lettre et un nombre : la colonne, puis la ligne." },
      { mot: "D2", texte: "C'est la colonne D et la ligne 2. La lettre d'abord, le nombre ensuite." },
      { mot: "Le croisement", texte: "Une colonne et une ligne ne se croisent que sur une case. Voilà pourquoi il faut deux renseignements, et pas un seul." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tresor2: {
    accroche: [
      "Sur le parchemin du trésor, une seule consigne : « 3 pas vers l'est, 2 pas vers le nord. »",
      "Sur la carte, l'est est à droite et le nord en haut. Tu pars du palmier. Ton amie, elle, part du rocher.",
      "Arrivez-vous au même endroit ?",
    ],
    figure: carte(
      { colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER] },
      "Une carte quadrillée. Dans un coin, deux petites flèches : le nord vers le haut, l'est vers la droite. Un point marque le palmier, un autre le rocher, plus bas et plus à droite.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : même consigne, même arrivée" },
        { id: "b", texte: "Non, et son trajet est plus long que le mien" },
        { id: "c", texte: "Non, mais nos deux trajets sont pareils" },
      ],
      bonne: "c",
      relectures: {
        a: "La consigne dit comment se déplacer, pas d'où partir. Deux départs différents donnent deux arrivées différentes. Les deux trajets, eux, sont pareils.",
        b: "Deux arrivées, oui. Mais ton amie fait comme toi 3 pas vers l'est et 2 pas vers le nord : son trajet n'est ni plus long ni plus court que le tien.",
        c: "Gagné. Deux départs, donc deux arrivées. Mais le déplacement est le même : 3 pas vers l'est, 2 pas vers le nord.",
      },
    },
    gestes: [
      {
        bouton: "Partir du palmier",
        figure: carte(
          { colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER, TOI], trajets: [{ points: [[1, 2], [4, 2], [4, 4]], couleur: "rouge" }] },
          "La carte. Un chemin rouge part du palmier : 3 carreaux vers la droite, puis 2 carreaux vers le haut. Au bout, le mot « toi ».",
        ),
        texte: "Un pas, c'est un carreau. Du palmier, tu avances de 3 carreaux vers l'est, puis de 2 carreaux vers le nord. Te voilà arrivé.",
      },
      {
        bouton: "Partir du rocher",
        figure: carte(
          {
            colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER, TOI, AMIE],
            trajets: [{ points: [[1, 2], [4, 2], [4, 4]], couleur: "rouge" }, { points: [[3, 0], [6, 0], [6, 2]], couleur: "bleu" }],
          },
          "La carte. Le chemin rouge va du palmier au mot « toi ». Un chemin bleu part du rocher : 3 carreaux vers la droite, 2 vers le haut, jusqu'aux mots « ton amie ». Les deux chemins ont la même forme.",
        ),
        texte: "Ton amie suit la même consigne depuis le rocher : 3 carreaux vers l'est, 2 vers le nord. Elle arrive ailleurs. Pourtant, les deux chemins ont exactement la même forme.",
      },
      {
        bouton: "Tracer les flèches",
        figure: carte(
          {
            colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER, TOI, AMIE],
            fleches: [{ de: [1, 2], a: [4, 4], couleur: "rouge" }, { de: [3, 0], a: [6, 2], couleur: "bleu" }],
          },
          "La carte. Une flèche rouge va tout droit du palmier au mot « toi », une flèche bleue du rocher aux mots « ton amie ». Les deux flèches ont la même direction et la même longueur.",
        ),
        texte: "On relie chaque départ à son arrivée. Les deux flèches sont pareilles : même direction, même longueur. Ce déplacement est un vecteur. On le note (3 ; 2) : 3 vers l'est, 2 vers le nord, d'où qu'on parte.",
      },
    ],
    aRefaire: "Dans une pièce carrelée ou dans la cour, choisis une consigne : 3 pas vers la fenêtre, puis 2 pas vers la porte. Suivez-la à deux, depuis deux endroits différents. Vos deux chemins se ressemblent-ils ?",
    defis: [
      {
        type: "choix",
        consigne: "Quel déplacement cette flèche montre-t-elle ? Un carreau compte pour un pas ; l'est est à droite, le nord en haut.",
        figure: carte(
          { colonnes: 7, lignes: 3, fleches: [{ de: [1, 1], a: [5, 2], couleur: "rouge" }] },
          "Une carte quadrillée. Une flèche rouge part d'un point et se termine 4 carreaux plus à droite et 1 carreau plus haut.",
        ),
        reponses: [
          { id: "a", texte: "(4 ; 1)" },
          { id: "b", texte: "(1 ; 4)" },
          { id: "c", texte: "(5 ; 2)" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : du départ de la flèche à sa pointe, 4 carreaux vers l'est et 1 carreau vers le nord. On note (4 ; 1).",
          b: "Les deux nombres sont les bons, mais dans le mauvais ordre : on écrit d'abord les pas vers l'est, ensuite les pas vers le nord.",
          c: "(5 ; 2), c'est la place de la pointe, comptée depuis le coin de la carte. Un déplacement se compte du départ de la flèche à sa pointe : 4 vers l'est, 1 vers le nord.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les flèches qui montrent le déplacement (2 ; 1) : 2 pas vers l'est, 1 pas vers le nord.",
        figure: carte(
          {
            colonnes: 7, lignes: 4,
            fleches: [
              { de: [0, 0], a: [2, 1], couleur: "rouge", lettre: "A" },
              { de: [3, 0], a: [4, 2], couleur: "bleu", lettre: "B" },
              { de: [5, 2], a: [7, 3], couleur: "vert", lettre: "C" },
              { de: [0, 2], a: [4, 4], couleur: "noir", lettre: "D" },
            ],
          },
          "Une carte quadrillée et quatre flèches. A : 2 carreaux à droite, 1 en haut. B : 1 à droite, 2 en haut. C : 2 à droite, 1 en haut, ailleurs sur la carte. D : 4 à droite, 2 en haut.",
        ),
        elements: [
          { id: "a", texte: "La flèche A" },
          { id: "b", texte: "La flèche B" },
          { id: "c", texte: "La flèche C" },
          { id: "d", texte: "La flèche D" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui : A et C avancent de 2 vers l'est et de 1 vers le nord. Elles ne partent pas du même point, mais c'est le même vecteur. B fait (1 ; 2), et D fait (4 ; 2).",
        rate: "Pour chaque flèche, compte les carreaux du départ à la pointe : d'abord vers l'est, ensuite vers le nord. L'endroit d'où part la flèche ne compte pas.",
      },
      {
        type: "nombre",
        consigne: "La cabane est à 5 pas à l'est du puits. Deux amis partent, l'un du puits, l'autre de la cabane, avec la même consigne : (3 ; 2). À l'arrivée, combien de pas les séparent ?",
        figure: carte(
          { colonnes: 9, lignes: 3, lieux: [{ x: 1, y: 0, nom: "puits" }, { x: 6, y: 0, nom: "cabane" }] },
          "Une carte quadrillée. En bas, vers la gauche, le puits. Sur la même ligne, 5 carreaux plus à droite, la cabane.",
        ),
        attendu: 5,
        unite: "pas",
        reussi: "Oui : 5 pas, comme au départ. Les deux amis font le même déplacement, alors l'écart entre eux ne change pas.",
        rate: "Suis les deux trajets du doigt sur le quadrillage : 3 vers l'est, 2 vers le nord, depuis le puits, puis depuis la cabane. Compte ensuite les carreaux entre les deux arrivées.",
        indices: {
          "0": "0 pas, ce serait arriver au même endroit. Mais les deux amis ne partent pas du même point : même déplacement, deux arrivées.",
          "8": "8, c'est 5 + 3. Mais les deux amis avancent tous les deux de 3 pas vers l'est : l'écart entre eux ne grandit pas.",
          "3": "3, c'est le nombre de pas que chacun fait vers l'est. La question porte sur l'écart entre les deux amis, une fois arrivés.",
        },
      },
    ],
    mots: [
      { mot: "Vecteur", texte: "Un vecteur est un déplacement. Il dit de combien on avance et dans quelle direction. Il ne dit pas d'où l'on part." },
      { mot: "(3 ; 2)", texte: "3 vers l'est, 2 vers le nord. On écrit d'abord les pas vers l'est, ensuite les pas vers le nord." },
      { mot: "D'où qu'on parte", texte: "Le même vecteur peut se tracer partout sur la carte : la flèche change de place, mais elle garde sa direction et sa longueur." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // -------------------------------------------------------------------------------------
  // L'étape du collège qui manquait entre les deux du primaire et celles de l'atelier du repère
  // (14 décembre 2026), jouée avec des dessins : la latitude et la longitude.
  tresor3: {
    accroche: [
      "Un bateau seul au milieu de l'océan, sans aucune côte en vue.",
      "Sur un globe, le quadrillage de la bataille navale ne tient plus à plat : pas de colonne A, pas de ligne 1.",
      "Comment le bateau peut-il dire où il est, avec deux nombres seulement ?",
    ],
    figure: { type: "dessin", vue: [320, 200], alt: "Un globe quadrillé : des cercles parallèles à l'équateur, en rouge, et des demi-cercles d'un pôle à l'autre, dont celui de Greenwich, en bleu. Un bateau, un point jaune, au milieu de l'océan.", svg: LE_GLOBE },
    pari: {
      reponses: [
        { id: "a", texte: "Deux distances en kilomètres, comme sur un quadrillage" },
        { id: "b", texte: "Deux angles, mesurés depuis le centre de la Terre" },
        { id: "c", texte: "Impossible : une sphère n'a ni bord ni coin d'où partir" },
      ],
      bonne: "b",
      relectures: {
        a: "Sur un globe, les kilomètres trompent : un tour vers l'est fait 40 000 km à l'équateur, et presque rien près du pôle. On mesure donc des angles, qui ne dépendent pas de l'endroit.",
        b: "Gagné. Un angle vers le nord ou le sud, un angle vers l'est ou l'ouest, tous deux vus du centre de la Terre : la latitude et la longitude.",
        c: "Une sphère n'a ni bord ni coin, mais on y choisit deux repères : l'équateur, et un demi-cercle d'un pôle à l'autre. Il suffit ensuite de deux angles.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer vers le nord",
        figure: LA_LATITUDE,
        texte: "La latitude, c'est l'angle entre l'équateur et le point, vu du centre de la Terre : 0° sur l'équateur, 90° au pôle, vers le nord ou vers le sud. Paris est à 48,9° N, un peu plus de la moitié du chemin vers le pôle.",
      },
      {
        bouton: "Mesurer vers l'est",
        figure: LA_LONGITUDE,
        texte: "La longitude se mesure depuis un demi-cercle choisi en 1884, le méridien de Greenwich, près de Londres : de 0° à 180°, vers l'est ou vers l'ouest. Paris est à 2,35° E, tout près de lui ; Tokyo à 139,7° E ; New York à 74° O.",
      },
      {
        bouton: "Donner leur adresse à quatre villes",
        figure: {
          type: "tableau",
          entetes: ["la ville", "latitude", "longitude"],
          lignes: [["Paris", "48,9° N", "2,35° E"], ["New York", "40,7° N", "74,0° O"], ["Tokyo", "35,7° N", "139,7° E"], ["Sydney", "33,9° S", "151,2° E"]],
          surligner: [[3, 1]],
          alt: "Un tableau. Paris : 48,9° N, 2,35° E. New York : 40,7° N, 74,0° O. Tokyo : 35,7° N, 139,7° E. Sydney : 33,9° S, 151,2° E.",
        },
        texte: "Deux nombres, et chaque point de la Terre a son adresse. Sydney a un S : elle est au sud de l'équateur. New York et Tokyo ont des latitudes voisines, mais 146° de longitude les séparent, par le Pacifique.",
      },
    ],
    aRefaire: "Sur une orange, trace au feutre l'équateur, puis quelques méridiens d'un pôle à l'autre, comme les quartiers. Plante un cure-dent où tu veux, et estime sa latitude et sa longitude. Puis cherche sur une carte celles de ta ville.",
    defis: [
      {
        type: "choix",
        consigne: "Un point de la Terre a pour latitude 0°. Où est-il ?",
        reponses: [
          { id: "a", texte: "Au pôle Nord" },
          { id: "b", texte: "Sur l'équateur" },
          { id: "c", texte: "Sur le méridien de Greenwich" },
        ],
        bonne: "b",
        relectures: {
          a: "Au pôle Nord, l'angle avec l'équateur est le plus grand possible : 90°. Une latitude de 0°, c'est sur l'équateur.",
          b: "Oui : la latitude se mesure depuis l'équateur. Tout point de l'équateur a pour latitude 0°, quelle que soit sa longitude.",
          c: "Le méridien de Greenwich, c'est la longitude 0°. La latitude se mesure depuis l'équateur : 0°, c'est sur l'équateur.",
        },
      },
      {
        type: "nombre",
        consigne: "La Terre fait un tour sur elle-même, 360° de longitude, en 24 heures. De combien de degrés tourne-t-elle en une heure ?",
        attendu: 15,
        unite: "°",
        reussi: "Oui : 360 ÷ 24 = 15°. C'est pour ça qu'un fuseau horaire fait à peu près 15° de large : 15° plus à l'est, le soleil se lève une heure plus tôt.",
        rate: "Un tour entier, 360°, en 24 heures : partage les 360° en 24 parts égales.",
        indices: {
          "24": "24, c'est le nombre d'heures. Partage les 360° en 24 parts.",
          "360": "360°, c'est le tour entier, en 24 heures. En une heure, elle n'en fait qu'une part : divise par 24.",
          "0.07": "Tu as divisé 24 par 360 : c'est l'inverse. Divise les 360° par les 24 heures.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Tu es au pôle Nord, à 90° N. Quelle est ta longitude ?",
        reponses: [
          { id: "a", texte: "0°, comme Greenwich" },
          { id: "b", texte: "180°, à l'opposé de Greenwich" },
          { id: "c", texte: "Aucune en particulier : tous les méridiens s'y croisent" },
        ],
        bonne: "c",
        relectures: {
          a: "Le méridien de Greenwich passe bien par le pôle Nord, mais tous les autres aussi. Au pôle, la longitude ne dit plus rien : la latitude, 90° N, suffit.",
          b: "Le méridien de 180° passe par le pôle, comme celui de Greenwich, comme tous les autres. Au pôle, la longitude ne dit plus rien : 90° N suffit.",
          c: "Oui. Tous les méridiens se rejoignent au pôle : n'importe quelle longitude convient. Au pôle, une seule coordonnée suffit, 90° N.",
        },
      },
    ],
    mots: [
      { mot: "La latitude", texte: "L'angle entre l'équateur et le point, vu du centre de la Terre : de 0° à 90°, vers le nord ou vers le sud. Paris : 48,9° N." },
      { mot: "La longitude", texte: "L'angle entre le méridien de Greenwich et celui du point : de 0° à 180°, vers l'est ou vers l'ouest. Paris : 2,35° E." },
      { mot: "Un méridien", texte: "Un demi-cercle d'un pôle à l'autre. Tous ses points ont la même longitude, et le soleil y est au plus haut au même instant." },
    ],
  },

  // Les trois étapes du collège (14 décembre 2026), pour le parcours de maths de seconde :
  // tresor4 est la somme de deux vecteurs, tresor5 le milieu et la distance, tresor6
  // l'équation réduite d'une droite. Elles se jouent dans l'atelier du repère (les modes
  // « somme », « milieu » et « pente », voir repere.js), sauf la scène de tresor4 : à
  // l'atelier, le compteur écrirait la réponse du pari avant qu'on la cherche.
  tresor4: {
    accroche: [
      "Un pirate fait trois pas à l'est et deux au nord, puis un pas à l'est et quatre au nord.",
      "Pressé, il voudrait arriver au même endroit d'un seul trait, tout droit.",
      "Quel déplacement unique remplace les deux ?",
    ],
    figure: carte(
      {
        colonnes: 6, lignes: 7, rose: true,
        lieux: [{ x: 1, y: 0, nom: "départ" }, { x: 5, y: 6, nom: "?", arrivee: true, classe: "rouge" }],
        trajets: [{ points: [[1, 0], [4, 0], [4, 2]], couleur: "rouge" }, { points: [[4, 2], [5, 2], [5, 6]], couleur: "bleu" }],
      },
      "Une carte quadrillée, le nord en haut. Du départ, un chemin rouge : 3 carreaux à droite, 2 en haut. Puis un chemin bleu : 1 à droite, 4 en haut, jusqu'à un point d'interrogation.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "10 pas tout droit : 3 + 2 + 1 + 4" },
        { id: "b", texte: "Impossible : un seul trait ne fait pas de virage" },
        { id: "c", texte: "(4 ; 6) : on ajoute les pas, case par case" },
      ],
      bonne: "c",
      relectures: {
        a: "10, c'est la longueur du chemin à pied. Le raccourci, lui, coupe tout droit : 3 + 1 = 4 vers l'est et 2 + 4 = 6 vers le nord, le vecteur (4 ; 6). Il est plus court que les 10 pas du chemin.",
        b: "Le trait droit ne suit pas le chemin : il relie le départ à l'arrivée. C'est un déplacement comme un autre : 3 + 1 = 4 vers l'est, 2 + 4 = 6 vers le nord, le vecteur (4 ; 6).",
        c: "Gagné. Vers l'est, 3 puis 1 : 4 en tout. Vers le nord, 2 puis 4 : 6 en tout. Le raccourci est le vecteur (4 ; 6) : on additionne case par case.",
      },
    },
    gestes: [
      {
        bouton: "Tracer le raccourci",
        figure: auRepere({ mode: "somme", trajet: 1 }, { depart: 4, alt: "Un quadrillage. La flèche u(3 ; 2) va de A à B ; la flèche v part de B et arrive en C, qu'on monte ou descend. Une flèche rouge va de A à C." }),
        texte: "Le premier trajet, u = (3 ; 2), va de A à B. Le second, v = (1 ; 4), part de B et arrive en C. La flèche rouge AC est leur somme : u + v = (4 ; 6). Monte ou descends C : la somme suit, case par case. En vecteurs, AB + BC = AC : c'est la relation de Chasles.",
      },
      {
        bouton: "Changer l'ordre",
        figure: auRepere({ mode: "somme", trajet: 1, ordre: 2 }, { depart: 4, reglages: [{ ...L_ORDRE, valeurs: [{ nom: "v puis u", valeur: 2 }, { nom: "u puis v", valeur: 1 }] }], alt: "Le même quadrillage : v part d'abord de A et arrive en D, puis u va de D à C. L'autre chemin, par B, reste en pointillés." }),
        texte: "Fais d'abord v, puis u : le chemin passe par D au lieu de B, mais il arrive au même point C. Les deux chemins font le tour d'un parallélogramme, et la flèche rouge en est la diagonale. L'ordre ne compte pas : u + v = v + u.",
      },
      {
        bouton: "Vers le sud, vers l'ouest",
        figure: auRepere({ mode: "somme", trajet: 2 }, { depart: -3, reglages: [{ ...LE_SECOND_TRAJET, valeurs: [{ nom: "2 à l'est", valeur: 2 }, { nom: "1 à l'est", valeur: 1 }, { nom: "3 à l'ouest", valeur: -3 }] }], alt: "Le quadrillage, avec un réglage qui change le second trajet : 2 à l'est, 1 à l'est ou 3 à l'ouest. L'arrivée C se règle vers le haut ou vers le bas." }),
        texte: "Un pas vers le sud compte pour −1 vers le nord, un pas vers l'ouest pour −1 vers l'est. Avec v = (2 ; −3) : (3 ; 2) + (2 ; −3) = (3 + 2 ; 2 − 3) = (5 ; −1). Change de second trajet et promène C : on additionne toujours case par case, avec les signes.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, trace au feutre u = (3 ; 2), puis v = (1 ; 4) au bout de u. Depuis le même départ, d'une autre couleur, trace v puis u. Les deux chemins arrivent-ils au même point ? Trace ensuite le code Konami, un carreau par flèche : haut, haut, bas, bas, gauche, droite, gauche, droite. Où finis-tu ?",
    defis: [
      {
        type: "atelier",
        consigne: "Le pirate a fait u = (3 ; 2). Choisis son second trajet, puis règle C pour qu'il revienne exactement à son point de départ.",
        figure: auRepere({ mode: "somme", trajet: 1 }, { depart: 4, reglages: [LE_SECOND_TRAJET], objectif: { corps: "x", mode: "arreter", mesure: { cle: "nul", min: 1 } }, alt: "La flèche u(3 ; 2) de A à B, puis le second trajet v, de B à C : un réglage choisit ses pas vers l'est ou l'ouest, C se règle vers le haut ou le bas." }),
        reussi: "Oui : v = (−3 ; −2), l'opposé de u. (3 ; 2) + (−3 ; −2) = (0 ; 0) : la somme est le vecteur nul, on est revenu au départ.",
        rate: "Pour revenir, il faut défaire u : 3 pas vers l'ouest et 2 vers le sud. Choisis « 3 à l'ouest », puis descends C jusqu'à A.",
      },
      {
        type: "nombre",
        consigne: "On additionne les vecteurs (4 ; −1) et (−6 ; 3). Quelle est la première coordonnée de la somme ?",
        attendu: -2,
        signe: true,
        reussi: "Oui : 4 + (−6) = −2. Et la seconde : −1 + 3 = 2. La somme vaut (−2 ; 2).",
        rate: "Additionne les deux premières coordonnées, chacune avec son signe : 4 et −6.",
        indices: {
          "10": "10, c'est 4 + 6 : le signe de −6 a disparu. Six pas vers l'ouest défont les quatre pas vers l'est, et en font deux de plus vers l'ouest.",
          "2": "Le bon écart, mais pas le bon sens : 6 pas vers l'ouest contre 4 vers l'est, il reste 2 pas vers l'ouest. Vers l'ouest, c'est négatif.",
          "-24": "−24, c'est 4 × (−6). Les vecteurs ne se multiplient pas case par case : ils s'additionnent, 4 + (−6).",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. A(0 ; 0), B(3 ; 2) et C(1 ; 4). Que vaut la somme des vecteurs AB et AC ?",
        reponses: [
          { id: "a", texte: "(4 ; 6), en traçant AC au bout de AB" },
          { id: "b", texte: "Le vecteur BC, d'après la relation de Chasles" },
          { id: "c", texte: "Rien : AB et AC partent du même point A" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. AB = (3 ; 2) et AC = (1 ; 4). On place AC au bout de AB, en B : (3 + 1 ; 2 + 4) = (4 ; 6). Case par case, deux vecteurs s'additionnent toujours, d'où qu'ils partent.",
          b: "Chasles enchaîne des vecteurs bout à bout : AB + BC, le second part de B. Ici, AC part de A. Case par case, AB + AC = (3 + 1 ; 2 + 4) = (4 ; 6), et pas BC = (−2 ; 2).",
          c: "Ils s'additionnent quand même : un vecteur se trace d'où l'on veut. On fait partir AC du bout de AB, et la somme vaut (3 + 1 ; 2 + 4) = (4 ; 6).",
        },
      },
    ],
    mots: [
      { mot: "Bout à bout", texte: "Pour additionner deux vecteurs, on place le second au bout du premier : la somme va du départ du premier à l'arrivée du second. AB + BC = AC : c'est la relation de Chasles." },
      { mot: "Case par case", texte: "En coordonnées, on additionne case par case : (3 ; 2) + (2 ; −3) = (5 ; −1). L'ordre ne compte pas : u + v = v + u." },
      { mot: "Le vecteur nul", texte: "Un vecteur plus son opposé donne le vecteur nul, (0 ; 0) : on est revenu au départ. (3 ; 2) + (−3 ; −2) = (0 ; 0)." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tresor5: {
    accroche: [
      "Un pont relie le point A(2 ; 1) au point B(8 ; 9) du quadrillage.",
      "Il faut planter un pilier juste au milieu, et tendre une corde d'un bout à l'autre.",
      "Où planter le pilier ?",
    ],
    figure: auRepere({ mode: "milieu", pont: 1 }, { depart: 2, alt: "Un quadrillage et un pont, de A(2 ; 1) à B(8 ; 9). Un pilier M glisse le long du pont ; le compteur donne ses coordonnées, AM et MB." }),
    pari: {
      reponses: [
        { id: "a", texte: "En (5 ; 5) : la moyenne des x, et celle des y" },
        { id: "b", texte: "En (3 ; 4) : la moitié de 6 et la moitié de 8" },
        { id: "c", texte: "En (10 ; 10) : 2 + 8 et 1 + 9" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le milieu est à mi-chemin sur chaque axe : (2 + 8) ÷ 2 = 5 et (1 + 9) ÷ 2 = 5. Glisse le pilier jusqu'à AM = 5 : le compteur écrit M(5 ; 5), et MB = 5.",
        b: "3 et 4 sont les moitiés du trajet : 6 vers la droite, 8 vers le haut. Mais ce trajet part de A(2 ; 1) : 2 + 3 = 5 et 1 + 4 = 5. Le pilier est en (5 ; 5).",
        c: "(10 ; 10) n'est même pas sur le pont : on a additionné les deux bouts sans partager. La moyenne divise par 2 : (2 + 8) ÷ 2 = 5 et (1 + 9) ÷ 2 = 5.",
      },
    },
    gestes: [
      {
        bouton: "Glisser le pilier",
        figure: auRepere({ mode: "milieu", pont: 1 }, { depart: 2, alt: "Le pont de A(2 ; 1) à B(8 ; 9) et le pilier M ; le compteur donne M, AM et MB." }),
        texte: "Glisse le pilier M sur le pont. AM grandit, MB rapetisse : AM + MB fait toujours 10. À AM = 5, M est au milieu, en (5 ; 5). Chaque coordonnée du milieu est la moyenne de celles des bouts : (2 + 8) ÷ 2 = 5 et (1 + 9) ÷ 2 = 5.",
      },
      {
        bouton: "Le triangle caché",
        figure: auRepere({ mode: "milieu", pont: 1, escalier: 1 }, { depart: 2, alt: "Le pont et, dessous, un triangle rectangle en pointillés : 6 carreaux vers la droite, 8 vers le haut." }),
        texte: "Sous le pont se cache un triangle rectangle : 8 − 2 = 6 carreaux vers la droite, 9 − 1 = 8 vers le haut. Le pont en est l'hypoténuse. Pythagore : AB² = 6² + 8² = 36 + 64 = 100, donc AB = 10. Il faut 10 carreaux de corde.",
      },
      {
        bouton: "Un autre pont",
        figure: auRepere({ mode: "milieu", pont: 1, escalier: 1 }, { depart: 5, reglages: [LE_PONT], alt: "Le pont, son triangle, et le pilier au milieu, avec un petit triangle de 3 sur 4 sous AM. Un réglage change le pont." }),
        texte: "Au milieu, le petit triangle sous AM fait 3 de large et 4 de haut, la moitié de 6 et de 8 : M = (2 + 3 ; 1 + 4) = (5 ; 5). Change de pont : de A(1 ; 1) à B(7 ; 9), le milieu est en (4 ; 5), et la distance vaut encore √(36 + 64) = 10.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, place A(1 ; 1) et B(7 ; 9), puis relie-les au crayon. Calcule le milieu, (4 ; 5), et marque-le. Tends une ficelle de A à B, puis plie-la en deux : le pli tombe-t-il sur ta marque ? Couche ensuite la ficelle le long d'une ligne du quadrillage : mesure-t-elle 10 carreaux ?",
    defis: [
      {
        type: "atelier",
        consigne: "Le pont va maintenant de A(1 ; 1) à B(7 ; 9). Plante le pilier juste au milieu.",
        figure: auRepere({ mode: "milieu", pont: 2 }, { depart: 2, objectif: { corps: "x", mode: "arreter", mesure: { cle: "milieu", min: 1 } }, alt: "Le pont de A(1 ; 1) à B(7 ; 9), et le pilier M qu'on glisse dessus." }),
        reussi: "Oui : M(4 ; 5). (1 + 7) ÷ 2 = 4 et (1 + 9) ÷ 2 = 5 : chaque coordonnée est la moyenne de celles des bouts.",
        rate: "Le milieu est à égale distance des deux bouts : arrête M quand AM = MB.",
      },
      {
        type: "nombre",
        consigne: "A(1 ; 2) et B(6 ; 14), dans un repère orthonormé. Quelle est la distance AB ?",
        attendu: 13,
        reussi: "Oui : 6 − 1 = 5 et 14 − 2 = 12. AB² = 5² + 12² = 25 + 144 = 169, et AB = √169 = 13.",
        rate: "Calcule l'écart en x et l'écart en y, puis Pythagore : AB² = (xB − xA)² + (yB − yA)².",
        indices: {
          "17": "17, c'est 5 + 12 : le chemin en escalier, pas le trait droit. Pythagore élève au carré : 5² + 12² = 169, puis on prend la racine carrée.",
          "169": "169, c'est AB², le carré de la distance. Il reste à prendre la racine carrée : √169 = 13.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. A(0 ; 2) et B(6 ; 10), et AB = 10. Le milieu M est donc à 5 de A. Ses coordonnées sont-elles (5 ; 5) ?",
        reponses: [
          { id: "a", texte: "Oui : AM = 5, donc M(5 ; 5)" },
          { id: "b", texte: "Non : M(3 ; 5), la moitié de B(6 ; 10)" },
          { id: "c", texte: "Non : M(3 ; 6), la moyenne des coordonnées" },
        ],
        bonne: "c",
        relectures: {
          a: "AM = 5 est une distance, pas une place. Le milieu se calcule avec les coordonnées : ((0 + 6) ÷ 2 ; (2 + 10) ÷ 2) = (3 ; 6). Vérifie : de A à M, 3 vers la droite et 4 vers le haut, et 3² + 4² = 25.",
          b: "Diviser B par 2 ne marche que si A est à l'origine. Ici A(0 ; 2) : la moyenne des y vaut (2 + 10) ÷ 2 = 6, pas 10 ÷ 2 = 5. Le milieu est (3 ; 6).",
          c: "Oui : (0 + 6) ÷ 2 = 3 et (2 + 10) ÷ 2 = 6. De A à M : 3 vers la droite, 4 vers le haut, et 3² + 4² = 25, donc AM = 5. Une distance et des coordonnées, ce sont deux choses.",
        },
      },
    ],
    mots: [
      { mot: "Le milieu", texte: "Le milieu de [AB] a pour coordonnées la moyenne des coordonnées : ((xA + xB) ÷ 2 ; (yA + yB) ÷ 2). Entre A(1 ; 1) et B(7 ; 9) : (4 ; 5)." },
      { mot: "La distance", texte: "Dans un repère orthonormé, la distance AB vient de Pythagore : AB² = (xB − xA)² + (yB − yA)². Entre A(1 ; 1) et B(7 ; 9) : √(36 + 64) = 10." },
      { mot: "Le repère orthonormé", texte: "Deux axes perpendiculaires, et la même unité sur les deux : un carreau vers la droite vaut un carreau vers le haut. Sans cela, Pythagore ne donnerait pas la distance." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tresor6: {
    accroche: [
      "Un toit monte de 2 carreaux chaque fois qu'on avance de 3. Contre le mur, il part de la hauteur 1.",
      "Le point (6 ; 5) est sur le toit : deux marches depuis le mur, 1 + 2 + 2 = 5.",
      "Et le point (9 ; 8), est-il sur le toit ?",
    ],
    figure: auRepere({ mode: "pente", toit: 1, colonne: 9, formule: 0 }, { depart: 2, alt: "Un quadrillage, un toit appuyé au mur et ses marches en pointillés : 3 vers la droite, 2 vers le haut. Un point M monte sur la colonne x = 9." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : y vaut toujours x − 1" },
        { id: "b", texte: "Non : au-dessus de 9, le toit est à 7" },
        { id: "c", texte: "Non : au-dessus de 9, le toit est à 6" },
      ],
      bonne: "b",
      relectures: {
        a: "x − 1 marche pour (6 ; 5), mais un seul point ne fait pas une règle. Le toit monte de 2 pour 3, pas de 1 pour 1 : une marche de plus après (6 ; 5), et 5 + 2 = 7. Le point (9 ; 8) est au-dessus du toit.",
        b: "Gagné. Trois marches depuis le mur : 1 + 2 + 2 + 2 = 7. Le toit passe en (9 ; 7) : le point (9 ; 8) est un carreau au-dessus.",
        c: "6, ce sont les trois marches de 2. Mais le toit ne part pas du sol : il part de la hauteur 1. Au-dessus de 9 : 1 + 6 = 7, et le point (9 ; 8) est au-dessus du toit.",
      },
    },
    gestes: [
      {
        bouton: "Monter sur la colonne",
        figure: auRepere({ mode: "pente", toit: 1, colonne: 9, formule: 0 }, { depart: 4, alt: "Le toit, ses marches, et le point M sur la colonne x = 9 ; le compteur dit s'il est sur le toit, au-dessus ou dessous." }),
        texte: "Monte M sur la colonne x = 9. Il ne touche le toit qu'en (9 ; 7) : trois marches depuis (0 ; 1), chacune de 3 vers la droite et 2 vers le haut. Plus haut, M est au-dessus du toit ; plus bas, dessous.",
      },
      {
        bouton: "Un pas de 1",
        figure: auRepere({ mode: "pente", toit: 1, colonne: 9, formule: 1 }, { depart: 7, reglages: [LA_COLONNE], alt: "Le toit, et son équation au compteur. Un réglage change la colonne de M : x = 9, 6, 3 ou 0." }),
        texte: "Pour un pas de 1 vers la droite, le toit monte de 2 ÷ 3 = ⅔ : c'est sa pente, a = ⅔. Il coupe l'axe vertical à la hauteur 1 : b = 1. Son équation : y = ⅔x + 1. Change de colonne : M est sur le toit quand son y vaut ⅔x + 1.",
      },
      {
        bouton: "Un autre toit",
        figure: auRepere({ mode: "pente", toit: 1, colonne: 9, formule: 1 }, { depart: 7, reglages: [LE_TOIT], alt: "Le toit, avec un réglage qui change son équation : y = ⅔x + 1, y = ⅔x + 3 ou y = 0,5x + 1." }),
        texte: "Change de toit. y = ⅔x + 3 a la même pente et part plus haut : les deux toits sont parallèles. y = 0,5x + 1 monte de 0,5 par pas : il est moins raide. Une pente de 0,1, ce serait 10 cm de montée par mètre : 10 %.",
      },
    ],
    aRefaire: "Pose une planche sur un livre, en pente. Avec une règle, mesure sa montée, du sol au haut de la planche, et son avancée, à plat sur le sol, en centimètres. Divise la montée par l'avancée : c'est la pente. Multiplie-la par 100 : c'est le pourcentage des panneaux de route.",
    defis: [
      {
        type: "atelier",
        consigne: "Ce toit-ci monte de 1 chaque fois qu'on avance de 2, et part de la hauteur 1. Pose M sur le toit, au-dessus de x = 9.",
        figure: auRepere({ mode: "pente", toit: 3, colonne: 9, formule: 0 }, { depart: 2, objectif: { corps: "x", mode: "arreter", mesure: { cle: "dessus", min: 1 } }, alt: "Un autre toit, moins raide, avec ses marches ; le point M monte sur la colonne x = 9." }),
        reussi: "Oui : M(9 ; 5,5). La pente vaut 1 ÷ 2 = 0,5, et 0,5 × 9 + 1 = 5,5 : ce toit a pour équation y = 0,5x + 1.",
        rate: "Chaque pas de 1 vers la droite monte de 0,5. Neuf pas depuis le mur, en partant de la hauteur 1 : combien ?",
      },
      {
        type: "nombre",
        consigne: "Le toit y = ⅔x + 1 continue au-delà du quadrillage. À quelle hauteur passe-t-il au-dessus de x = 12 ?",
        attendu: 9,
        reussi: "Oui : ⅔ × 12 = 8, et 8 + 1 = 9. Quatre marches de 3 depuis le mur, chacune monte de 2 : 1 + 8 = 9.",
        rate: "Remplace x par 12 dans y = ⅔x + 1. Les deux tiers de 12 : 12 ÷ 3 × 2.",
        indices: {
          "8": "8, c'est ⅔ × 12 : les quatre marches. Mais le toit part de la hauteur 1, pas du sol : il reste à ajouter b = 1.",
          "25": "25, c'est 2 × 12 + 1 : la pente n'est pas 2. Le toit monte de 2 pour 3 pas, soit ⅔ par pas : ⅔ × 12 + 1.",
          "19": "19, c'est la pente à l'envers : 12 × 3 ÷ 2 + 1. Le toit monte de 2 quand on avance de 3, pas de 3 pour 2 : ⅔ × 12 = 8, puis 8 + 1 = 9.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un panneau de route annonce une pente de 100 %. La route monte-t-elle à la verticale ?",
        reponses: [
          { id: "a", texte: "Oui : 100 %, c'est le maximum, un vrai mur" },
          { id: "b", texte: "On ne peut pas savoir sans sa longueur" },
          { id: "c", texte: "Non : elle monte de 1 m par mètre, à 45°" },
        ],
        bonne: "c",
        relectures: {
          a: "100 %, c'est 100 m de montée pour 100 m d'avancée : la pente vaut 1, comme pour y = x. La route monte à 45°, très raide, mais pas à la verticale. Une droite verticale n'a pas de pente : pas d'équation y = ax + b.",
          b: "La pente ne dépend pas de la longueur : c'est la montée pour 1 d'avancée, la même tout le long d'une droite. 100 % = 1 m par mètre, à 45°, que la route soit longue ou courte.",
          c: "Oui. 100 % = 100 ÷ 100 = 1 : 1 m de montée pour 1 m d'avancée, comme la droite y = x, à 45°. Une droite verticale, elle, n'a pas d'équation y = ax + b : sa pente n'existe pas.",
        },
      },
    ],
    mots: [
      { mot: "L'équation y = ax + b", texte: "Une droite non verticale a une équation y = ax + b. Le toit qui monte de 2 pour 3 et part de la hauteur 1 a pour équation y = ⅔x + 1." },
      { mot: "La pente a", texte: "Le coefficient a est la pente : de combien y monte quand x avance de 1. Pente 0,1 : 10 cm de montée par mètre, soit 10 %." },
      { mot: "L'ordonnée à l'origine b", texte: "Le nombre b est l'ordonnée à l'origine : la hauteur où la droite coupe l'axe vertical. Pour y = ⅔x + 1, c'est 1 : le toit part de la hauteur 1." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tresor7: {
    accroche: [
      "Un rail avance de 2 et monte de 3 à chaque traverse : son vecteur est u(2 ; 3).",
      "Son voisin part un peu plus loin, avec le vecteur v(6 ; y) : tu règles sa pente en montant sa pointe.",
      "Avec v(6 ; 9), les deux rails se croiseront-ils un jour ?",
    ],
    figure: auRepere({ mode: "rails", rail: 1 }, { depart: 6, alt: "Un quadrillage, deux rails en pointillés : le premier porté par u(2 ; 3), le second par v(6 ; y), dont on monte ou descend la pointe." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, très loin : deux droites finissent toujours par se croiser" },
        { id: "b", texte: "Non : (6 ; 9) vaut trois fois (2 ; 3)" },
        { id: "c", texte: "On ne peut pas savoir sans les prolonger jusqu'au bout" },
      ],
      bonne: "b",
      relectures: {
        a: "Pas toujours : deux droites parallèles ne se croisent jamais. Ici, 6 = 3 × 2 et 9 = 3 × 3 : v = 3u, les deux rails ont la même direction. Monte la pointe de v jusqu'à 9 : le compteur écrit « parallèles ».",
        b: "Oui. v = 3u : les deux vecteurs sont colinéaires, les rails parallèles. Un calcul le dit sans rien dessiner, le déterminant : 2 × 9 − 6 × 3 = 18 − 18 = 0.",
        c: "Un calcul suffit, sans rien prolonger : le déterminant xy′ − x′y. Ici, 2 × 9 − 6 × 3 = 0 : les rails sont parallèles, ils ne se croiseront jamais.",
      },
    },
    gestes: [
      {
        bouton: "Monter la pointe de v",
        figure: auRepere({ mode: "rails", rail: 1 }, { depart: 7, alt: "Les deux rails ; la pointe de v monte et descend, le compteur dit où les rails se croisent." }),
        texte: "Traîne la pointe de v vers le haut ou vers le bas. Tant que les rails penchent différemment, ils se croisent, parfois très loin : le compteur dit où. À v(6 ; 9) seulement, ils restent côte à côte pour toujours.",
      },
      {
        bouton: "Le déterminant",
        figure: auRepere({ mode: "rails", rail: 1 }, { depart: 9, alt: "Les deux rails parallèles, v(6 ; 9) = 3u, et le déterminant nul au compteur." }),
        texte: "Le compteur calcule 2 × y′ − 6 × 3 : le déterminant de u et v, xy′ − x′y. Nul, les vecteurs sont colinéaires, l'un est un multiple de l'autre. Pas nul, les rails finissent par se croiser.",
      },
      {
        bouton: "D'autres rails",
        figure: auRepere({ mode: "rails", rail: 1 }, { depart: 4, reglages: [LE_RAIL], alt: "Les deux rails, avec un réglage qui change le premier vecteur u : (2 ; 3), (3 ; 1) ou (4 ; 3)." }),
        texte: "Change le premier rail. Avec u(3 ; 1), v doit monter de 2 : (6 ; 2) = 2 × (3 ; 1). Avec u(4 ; 3), de 4,5 : (6 ; 4,5) = 1,5 × (4 ; 3). Chaque fois, le déterminant s'annule pile là.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, trace deux droites : l'une avance de 2 carreaux et monte de 3, l'autre avance de 4 et monte de 6. Prolonge-les à la règle. Se croisent-elles ? Calcule ensuite 2 × 6 − 4 × 3 : que dit ce nombre ?",
    defis: [
      {
        type: "atelier",
        consigne: "Le premier rail est maintenant u(3 ; 1). Règle la pointe de v pour que les deux rails ne se croisent jamais.",
        figure: auRepere({ mode: "rails", rail: 2 }, { depart: 5, objectif: { corps: "x", mode: "arreter", mesure: { cle: "det", min: 0, max: 0 } }, alt: "Les deux rails, u(3 ; 1) et v(6 ; y) dont on règle la pointe." }),
        reussi: "Oui : v(6 ; 2) = 2 × (3 ; 1). Le déterminant 3 × 2 − 6 × 1 = 0 : les rails sont parallèles.",
        rate: "Cherche le y de v qui fait 3 × y − 6 × 1 = 0, puis lâche la pointe dessus.",
      },
      {
        type: "nombre",
        consigne: "u(4 ; 6) et v(6 ; y). Quelle valeur de y rend les deux vecteurs colinéaires ?",
        attendu: 9,
        signe: true,
        reussi: "Oui : 4 × 9 − 6 × 6 = 36 − 36 = 0. Et v(6 ; 9) = 1,5 × (4 ; 6).",
        rate: "Écris le déterminant 4 × y − 6 × 6, et cherche le y qui l'annule.",
        indices: {
          "6": "Avec y = 6 : 4 × 6 − 6 × 6 = −12, pas 0. v(6 ; 6) monte autant qu'il avance, u monte plus qu'il n'avance. Il faut 4 × y = 36.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Trois points : A(1 ; 2), B(3 ; 5) et C(7 ; 11). AB(2 ; 3) et AC(6 ; 9) sont colinéaires. Les trois points sont-ils alignés ?",
        reponses: [
          { id: "a", texte: "Non : (AB) et (AC) sont parallèles, donc pas confondues" },
          { id: "b", texte: "Oui : les deux droites parallèles passent par A" },
          { id: "c", texte: "Impossible à dire sans tracer la figure" },
        ],
        bonne: "b",
        relectures: {
          a: "Des vecteurs colinéaires donnent des droites parallèles… ou confondues. Ici, (AB) et (AC) passent toutes deux par A : parallèles avec un point commun, elles sont la même droite. A, B et C sont alignés.",
          b: "Oui. 2 × 9 − 6 × 3 = 0 : AB et AC sont colinéaires. Deux droites parallèles qui ont le point A en commun n'en font qu'une. A, B et C sont alignés.",
          c: "Le calcul suffit : AB(2 ; 3), AC(6 ; 9), le déterminant 2 × 9 − 6 × 3 = 0. Colinéaires, avec le point A en commun : A, B et C sont alignés.",
        },
      },
    ],
    mots: [
      { mot: "Des vecteurs colinéaires", texte: "u et v sont colinéaires quand l'un est un multiple de l'autre : v = ku. Les droites qu'ils dirigent sont parallèles, ou confondues." },
      { mot: "Le déterminant", texte: "Pour u(x ; y) et v(x′ ; y′), le nombre xy′ − x′y. Il vaut 0 exactement quand u et v sont colinéaires." },
      { mot: "Trois points alignés", texte: "A, B et C sont alignés quand AB et AC sont colinéaires : les deux droites passent par A, elles n'en font qu'une." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tresor11: {
    accroche: [
      "Le vecteur u(3 ; 2) emmène trois pas à l'est et deux au nord.",
      "Fais-le deux fois de suite, puis une fois et demie.",
      "Quel vecteur unique remplace une fois et demie le trajet u ?",
    ],
    figure: auRepere({ mode: "etirer" }, { depart: 1, alt: "Un quadrillage, la flèche u(3 ; 2) en noir, et la flèche ku, de la couleur de l'île, dont on traîne la pointe le long de la droite de u." }),
    pari: {
      reponses: [
        { id: "a", texte: "(4,5 ; 3) : chaque coordonnée est multipliée par 1,5" },
        { id: "b", texte: "(4,5 ; 2) : on étire seulement vers l'est" },
        { id: "c", texte: "(4,5 ; 3,5) : on ajoute 1,5 à chaque coordonnée" },
      ],
      bonne: "a",
      relectures: {
        a: "Oui. 1,5 × (3 ; 2) = (1,5 × 3 ; 1,5 × 2) = (4,5 ; 3). Une fois et demie le trajet, c'est une fois et demie chaque pas : vers l'est, et vers le nord.",
        b: "Une fois et demie le trajet, c'est aussi une fois et demie la montée : 1,5 × 2 = 3. La flèche (4,5 ; 2) n'a plus la même direction. 1,5 × (3 ; 2) = (4,5 ; 3).",
        c: "Multiplier n'est pas ajouter : 1,5 × (3 ; 2) = (4,5 ; 3). La flèche (4,5 ; 3,5) n'est plus sur la droite de u, elle penche autrement.",
      },
    },
    gestes: [
      {
        bouton: "Étirer la flèche",
        figure: auRepere({ mode: "etirer" }, { depart: 2, alt: "La flèche ku sur la droite de u, avec son petit escalier : 3k à droite, 2k en haut." }),
        texte: "Traîne la pointe de la flèche : elle glisse sur la droite de u, sans jamais la quitter. Pour k = 2, ku = (6 ; 4) : deux fois trois pas, deux fois deux pas. Les deux coordonnées sont multipliées par le même nombre.",
      },
      {
        bouton: "La longueur",
        figure: auRepere({ mode: "etirer" }, { depart: 1, alt: "La flèche u(3 ; 2) et le triangle rectangle caché dessous : 3 de large, 2 de haut." }),
        texte: "Sous la flèche se cache un triangle rectangle, 3 de large et 2 de haut. Pythagore donne sa longueur, la norme : √(3² + 2²) = √13 ≈ 3,61. Double la flèche : la norme double aussi, 2√13 ≈ 7,21.",
      },
      {
        bouton: "Un nombre négatif",
        figure: auRepere({ mode: "etirer" }, { depart: -1, alt: "La flèche −u = (−3 ; −2), retournée, de l'autre côté de l'origine." }),
        texte: "Avec k = −1, la flèche se retourne : (−3 ; −2), même longueur, sens contraire. Avec k = 0, elle disparaît : c'est le vecteur nul. ku a toujours la direction de u, pas forcément son sens.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, trace la flèche (3 ; 2) depuis un coin de carreau, et mesure-la à la règle, en carreaux. Trace (6 ; 4) depuis le même point : est-elle deux fois plus longue ? Compare tes mesures avec √13 ≈ 3,6.",
    defis: [
      {
        type: "atelier",
        consigne: "Étire ou retourne la flèche jusqu'au vecteur (−6 ; −4).",
        figure: auRepere({ mode: "etirer" }, { depart: 1, objectif: { corps: "x", mode: "arreter", mesure: { cle: "vx", min: -6, max: -6 } }, alt: "La flèche ku, dont on traîne la pointe sur la droite de u." }),
        reussi: "Oui : k = −2. −2 × (3 ; 2) = (−6 ; −4) : deux fois plus long que u, et dans l'autre sens.",
        rate: "Quel nombre k donne 3k = −6 ? Pose la pointe là, de l'autre côté de l'origine.",
      },
      {
        type: "nombre",
        consigne: "La flèche (6 ; 4), c'est 2u. Quelle est sa longueur, au dixième près ?",
        attendu: 7.2,
        tolerance: 0.05,
        reussi: "Oui : √(6² + 4²) = √52 ≈ 7,2. C'est le double de √13 ≈ 3,6 : doubler la flèche double sa longueur.",
        rate: "Pythagore, dans le triangle de 6 de large et 4 de haut : √(6² + 4²).",
        indices: {
          "10": "6 + 4 = 10 mesure le chemin en escalier, pas la flèche, qui coupe tout droit. √(6² + 4²) = √52 ≈ 7,2.",
          "52": "52 est le carré de la longueur. Il reste à prendre la racine : √52 ≈ 7,2.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. La flèche −2u a pour coordonnées (−6 ; −4). Quelle est sa longueur ?",
        reponses: [
          { id: "a", texte: "−2√13 ≈ −7,2 : k est négatif, la longueur aussi" },
          { id: "b", texte: "2√13 ≈ 7,2 : une longueur n'est jamais négative" },
          { id: "c", texte: "√13 ≈ 3,6 : la flèche est juste retournée" },
        ],
        bonne: "b",
        relectures: {
          a: "Une longueur se mesure à la règle : elle n'est jamais négative. √((−6)² + (−4)²) = √(36 + 16) = √52 ≈ 7,2. Le signe de k change le sens de la flèche, pas sa longueur.",
          b: "Oui. √((−6)² + (−4)²) = √52 = 2√13 ≈ 7,2. La longueur de ku, c'est celle de u multipliée par k sans son signe : 2 × √13.",
          c: "Elle est retournée ET deux fois plus longue : (−6 ; −4) fait deux fois le trajet de u, à l'envers. √52 ≈ 7,2, le double de √13.",
        },
      },
    ],
    mots: [
      { mot: "Multiplier un vecteur", texte: "k × (x ; y) = (kx ; ky). La flèche garde sa direction ; un k négatif la retourne, k = 0 donne le vecteur nul." },
      { mot: "La norme", texte: "La longueur du vecteur (x ; y) : √(x² + y²), par Pythagore. La norme de (3 ; 2) vaut √13 ≈ 3,6 ; celle de 2u, le double." },
      { mot: "Le vecteur nul", texte: "0 × u = (0 ; 0) : une flèche sans longueur, qui n'emmène nulle part." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tresor12: {
    accroche: [
      "Tous les points du rail vérifient 2x − 3y + 3 = 0, et aucun autre point.",
      "Pour (3 ; 3) : 2 × 3 − 3 × 3 + 3 = 0. Le point est sur le rail.",
      "Et le point (6 ; 4), est-il sur le rail ?",
    ],
    figure: auRepere({ mode: "droite", equation: 1 }, { depart: 2, alt: "Un quadrillage, la droite 2x − 3y + 3 = 0, son vecteur directeur, et un point M qu'on monte sur la verticale x = 6." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : il est tout près de la droite" },
        { id: "b", texte: "Non : 2 × 6 − 3 × 4 + 3 = 3, et pas 0" },
        { id: "c", texte: "Oui : 2 × 6 − 3 × 4 = 0" },
      ],
      bonne: "b",
      relectures: {
        a: "Tout près ne suffit pas : on remplace x par 6 et y par 4. 12 − 12 + 3 = 3, pas 0. Le point est juste à côté du rail. Monte M sur la verticale x = 6 : il touche le rail en (6 ; 5).",
        b: "Oui. Un point est sur la droite quand ses coordonnées rendent l'équation vraie. Ici, 12 − 12 + 3 = 3 : (6 ; 4) n'y est pas. Le point du rail d'abscisse 6 est (6 ; 5) : 12 − 15 + 3 = 0.",
        c: "Il ne faut pas oublier le troisième nombre : 2 × 6 − 3 × 4 + 3 = 3. Le « + 3 » compte. Le point (6 ; 4) n'est pas sur le rail.",
      },
    },
    gestes: [
      {
        bouton: "Monter M",
        figure: auRepere({ mode: "droite", equation: 1 }, { depart: 4, alt: "La droite 2x − 3y + 3 = 0 et le point M(6 ; y) ; le compteur remplace x et y dans l'équation." }),
        texte: "M monte sur la verticale x = 6. Le compteur remplace x et y dans 2x − 3y + 3. Le résultat ne vaut 0 qu'en (6 ; 5) : M est alors sur la droite. Partout ailleurs, il est au-dessus ou en dessous.",
      },
      {
        bouton: "La direction cachée",
        figure: auRepere({ mode: "droite", equation: 1 }, { depart: 5, alt: "La droite 2x − 3y + 3 = 0 et la flèche (3 ; 2), qui part de (0 ; 1) et arrive en (3 ; 3), sur la droite." }),
        texte: "Dans ax + by + c = 0, le vecteur (−b ; a) dirige la droite. Ici, a = 2 et b = −3 : (3 ; 2). Pars de (0 ; 1), sur le rail, avance de 3 et monte de 2 : tu arrives en (3 ; 3), encore sur le rail.",
      },
      {
        bouton: "Une autre équation",
        figure: auRepere({ mode: "droite", equation: 1 }, { depart: 5, reglages: [L_EQUATION], alt: "La droite, avec un réglage qui change son équation : 2x − 3y + 3, 4x − 6y + 6, ou x − 3." }),
        texte: "Multiplie tout par 2 : 4x − 6y + 6 = 0 décrit le même rail, avec le vecteur (6 ; 4). Et la verticale x = 3 s'écrit x − 3 = 0 : a = 1, b = 0, c = −3, vecteur (0 ; 1). Elle n'a pas d'équation y = mx + p.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, place les points (0 ; 1) et (3 ; 3), et trace la droite qui les relie. Lis les coordonnées de trois autres points de cette droite. Pour chacun, calcule 2x − 3y + 3 : que trouves-tu ?",
    defis: [
      {
        type: "atelier",
        consigne: "Le rail a maintenant l'équation 4x − 6y + 6 = 0. Pose M sur le rail.",
        figure: auRepere({ mode: "droite", equation: 2 }, { depart: 0, objectif: { corps: "x", mode: "arreter", mesure: { cle: "dessus", min: 1 } }, alt: "La droite 4x − 6y + 6 = 0 et le point M(6 ; y), qu'on monte sur la verticale x = 6." }),
        reussi: "Oui : 4 × 6 − 6 × 5 + 6 = 24 − 30 + 6 = 0. Le même point (6 ; 5) qu'avec 2x − 3y + 3 = 0 : les deux équations décrivent le même rail.",
        rate: "Cherche le y qui fait 24 − 6y + 6 = 0, puis lâche M dessus.",
      },
      {
        type: "nombre",
        consigne: "La droite 2x − 3y + 3 = 0 passe par un point d'abscisse 9. Quelle est son ordonnée ?",
        attendu: 7,
        signe: true,
        reussi: "Oui : 2 × 9 − 3 × 7 + 3 = 18 − 21 + 3 = 0. Le point (9 ; 7) est sur le rail : c'est (3 ; 3) plus deux fois le vecteur (3 ; 2).",
        rate: "Remplace x par 9 : 18 − 3y + 3 = 0, donc 3y = 21.",
        indices: {
          "6": "Avec y = 6 : 18 − 18 + 3 = 3, pas 0. Le « + 3 » compte : 3y = 21.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une droite verticale passe par (3 ; 0) et (3 ; 5). Quelle est son équation ?",
        reponses: [
          { id: "a", texte: "Elle n'en a pas : une verticale n'a pas de pente" },
          { id: "b", texte: "x − 3 = 0 : a = 1, b = 0 et c = −3" },
          { id: "c", texte: "y = 3" },
        ],
        bonne: "b",
        relectures: {
          a: "Elle n'a pas d'équation y = mx + p, faute de pente. Mais l'équation cartésienne l'accueille : x − 3 = 0, avec a = 1, b = 0 et c = −3. Tous ses points ont 3 pour abscisse.",
          b: "Oui. Tous ses points ont x = 3 : 1x + 0y − 3 = 0. Son vecteur directeur (−b ; a) vaut (0 ; 1) : il monte tout droit. Aucune droite n'est laissée dehors.",
          c: "y = 3 est la droite horizontale qui passe par (0 ; 3). La verticale, c'est x = 3 : tous ses points ont 3 pour abscisse, x − 3 = 0.",
        },
      },
    ],
    mots: [
      { mot: "L'équation cartésienne", texte: "Toute droite a une équation ax + by + c = 0, avec a et b qui ne sont pas nuls tous les deux. Un point est sur la droite quand ses coordonnées la rendent vraie." },
      { mot: "Le vecteur directeur", texte: "Pour ax + by + c = 0, le vecteur (−b ; a) dirige la droite. Pour 2x − 3y + 3 = 0 : (3 ; 2)." },
      { mot: "Plusieurs équations", texte: "Multiplier a, b et c par un même nombre non nul donne la même droite : 4x − 6y + 6 = 0 et 2x − 3y + 3 = 0." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 13 — « Le parallélogramme écrasé » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  tresor13: {
    accroche: [
      "Deux flèches partent du même point : u (3 ; 1) et v (5 ; 2).",
      "Elles tendent un parallélogramme : quatre sommets, des côtés parallèles deux à deux.",
      "Quelle est son aire, en carreaux du repère ?",
    ],
    figure: surLArdoise({ mode: "determinant" }, { x: 220, nom: "la flèche v", alt: "Un quadrillage, deux flèches u (3 ; 1) et v (5 ; 2) d'un même point, et le parallélogramme qu'elles tendent, colorié. Le compteur écrit u, v, le déterminant et l'aire." }),
    pari: {
      reponses: [
        { id: "a", texte: "1 carreau" },
        { id: "b", texte: "11 carreaux" },
        { id: "c", texte: "6 carreaux" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le déterminant vaut 3 × 2 − 1 × 5 = 1 : un carreau. Les deux flèches sont presque alignées : le parallélogramme est long, très mince, et il a l'aire d'un seul carreau.",
        b: "11, c'est 3 × 2 + 1 × 5 : on soustrait, on n'ajoute pas. Le déterminant vaut 3 × 2 − 1 × 5 = 1 : un seul carreau. Le parallélogramme est long, mais très mince.",
        c: "6, c'est 3 × 2, la moitié du calcul. Il faut retirer 1 × 5 : 6 − 5 = 1. Un carreau.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner v",
        figure: surLArdoise({ mode: "determinant" }, { x: 220, nom: "la flèche v", reglages: [{ cle: "fleche", nom: "La flèche u" }], alt: "Le parallélogramme de u et v, et un réglage pour choisir u : (3 ; 1), (2 ; 2) ou (−2 ; 1)." }),
        texte: "Glisse la flèche v (x ; 2) : l'aire diminue, s'annule, puis regrandit. Elle vaut zéro pour x = 6, quand v = 2u : les deux flèches sont alignées, le parallélogramme s'écrase. Le signe du déterminant dit de quel côté de u se trouve v.",
      },
      {
        bouton: "La formule",
        figure: { type: "tableau", entetes: ["u", "v", "ad − bc", "aire"], lignes: [["(3 ; 1)", "(5 ; 2)", "6 − 5 = 1", "1"], ["(3 ; 1)", "(−4 ; 2)", "6 + 4 = 10", "10"], ["(3 ; 1)", "(6 ; 2)", "6 − 6 = 0", "0, colinéaires"]], alt: "Un tableau. u (3 ; 1) et v (5 ; 2) : 6 − 5 = 1, aire 1. u (3 ; 1) et v (−4 ; 2) : 6 + 4 = 10, aire 10. u (3 ; 1) et v (6 ; 2) : 6 − 6 = 0, aire nulle, colinéaires." },
        texte: "Pour u (a ; b) et v (c ; d), det(u, v) = ad − bc. Sa valeur absolue est l'aire du parallélogramme. S'il vaut 0, les flèches sont colinéaires ; sinon, elles ne le sont pas.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Avec u (2 ; 2), trouve la flèche v (x ; 2) colinéaire à u.",
        figure: surLArdoise({ mode: "determinant", fleche: 2 }, { nom: "la flèche v", objectif: { corps: "c", mode: "arreter", mesure: { cle: "det", min: 0, max: 0 } }, alt: "Le quadrillage, u (2 ; 2), et v qui part de (−4 ; 2)." }),
        reussi: "Oui : v (2 ; 2) = u, et le déterminant vaut 2 × 2 − 2 × 2 = 0. Le parallélogramme s'écrase.",
        rate: "Cherche x pour que 2 × 2 − 2 × x = 0 : x = 2.",
      },
      {
        type: "nombre",
        consigne: "Quelle est l'aire du parallélogramme tendu par u (4 ; 1) et v (2 ; 3), en carreaux ?",
        attendu: 10,
        reussi: "Oui : det = 4 × 3 − 1 × 2 = 12 − 2 = 10.",
        rate: "Calcule ad − bc, avec u (a ; b) et v (c ; d).",
        indices: {
          "14": "Tu as ajouté, 12 + 2 : il faut soustraire, 12 − 2.",
          "12": "Il manque − b × c : 12 − 1 × 2 = 10.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. u (6 ; 4) et v (9 ; 6) : colinéaires ou pas ?",
        reponses: [
          { id: "a", texte: "Non : 6 et 9, 4 et 6, ça ne se ressemble pas" },
          { id: "b", texte: "Oui : 6 × 6 − 4 × 9 = 0" },
          { id: "c", texte: "Non : 6 × 9 − 4 × 6 = 30" },
        ],
        bonne: "b",
        relectures: {
          a: "Ils se ressemblent plus qu'il n'y paraît : v = 1,5 × u. Le calcul tranche : 6 × 6 − 4 × 9 = 36 − 36 = 0. Colinéaires.",
          b: "Oui : 36 − 36 = 0, et en effet v = 1,5 × u. Le déterminant tranche sans qu'on cherche le nombre.",
          c: "Les produits se croisent : a × d − b × c, soit 6 × 6 − 4 × 9 = 0, et non 6 × 9 − 4 × 6. Colinéaires.",
        },
      },
    ],
    mots: [
      { mot: "Le déterminant", texte: "Pour u (a ; b) et v (c ; d), le nombre ad − bc. On le note det(u, v)." },
      { mot: "L'aire du parallélogramme", texte: "La valeur absolue du déterminant, en carreaux d'un repère orthonormé." },
      { mot: "Le test de colinéarité", texte: "u et v sont colinéaires exactement quand det(u, v) = 0 : le parallélogramme s'écrase." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 8 (première, P3, 19 décembre 2026) : le produit scalaire, mode « scalaire » du monde du repère.
  tresor8: {
    accroche: [
      "Deux flèches partent du même point : u = (2 ; 1) et v = (−1 ; 2).",
      "Tu n'as ni équerre ni rapporteur, seulement leurs coordonnées.",
      "Comment savoir si elles font un angle droit ?",
    ],
    figure: dansLAlgebre("repere", { mode: "scalaire" }, { nom: "la pointe de v", alt: "Un quadrillage. La flèche u = (2 ; 1) part de l'origine, à la couleur de l'île ; la flèche v, noire, part du même point vers (−4 ; 2)." }),
    pari: {
      reponses: [
        { id: "a", texte: "On calcule 2 × (−1) + 1 × 2 : zéro, l'angle est droit" },
        { id: "b", texte: "On ne peut pas : il faut mesurer l'angle" },
        { id: "c", texte: "On regarde si les deux flèches ont la même longueur" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. xx′ + yy′ = 2 × (−1) + 1 × 2 = 0 : c'est le produit scalaire u · v, et il est nul exactement quand les flèches sont perpendiculaires. Un calcul remplace l'équerre.",
        b: "Les coordonnées suffisent. Le produit scalaire u · v = xx′ + yy′ vaut ici 2 × (−1) + 1 × 2 = 0 : nul, l'angle est droit. C'est l'équerre invisible.",
        c: "Ici les deux longueurs valent √5, mais c'est un hasard : deux flèches de même longueur peuvent faire n'importe quel angle. Le test est xx′ + yy′ = 0 : 2 × (−1) + 1 × 2 = 0, droit.",
      },
    },
    gestes: [
      {
        bouton: "Promener v",
        figure: dansLAlgebre("repere", { mode: "scalaire" }, { nom: "la pointe de v", alt: "Le quadrillage, u fixe, et la pointe de v = (x ; 2) qu'on promène de x = −4 à 4. Le compteur écrit u · v et l'angle." }),
        texte: "Promène la pointe de v = (x ; 2). Le compteur calcule u · v = 2 × x + 1 × 2. Positif, l'angle est aigu ; négatif, il est obtus ; nul, en v = (−1 ; 2), il est droit, et l'équerre apparaît.",
      },
      {
        bouton: "L'ombre de v",
        figure: dansLAlgebre("repere", { mode: "scalaire" }, { cran: 5, nom: "la pointe de v", alt: "v = (1 ; 2) : un pointillé violet descend de sa pointe sur la droite de u, et l'ombre de v sur cette droite est surlignée." }),
        texte: "Le produit scalaire mesure l'ombre de v sur la droite de u, multipliée par la longueur de u : u · v = ‖u‖ × ‖v‖ × cos θ. Ombre dans le sens de u, positif ; à l'envers, négatif ; pas d'ombre, zéro.",
      },
      {
        bouton: "Changer de flèche",
        figure: dansLAlgebre("repere", { mode: "scalaire", vecteur: 1 }, { nom: "la pointe de v", reglages: [{ cle: "vecteur", nom: "La flèche u" }], alt: "Le quadrillage, avec un réglage de la flèche u : (2 ; 1), (1 ; 1) ou (2 ; −1)." }),
        texte: "Avec u = (1 ; 1), l'angle droit est en v = (−2 ; 2) ; avec u = (2 ; −1), en v = (1 ; 2). Chaque fois, xx′ + yy′ = 0. Le calcul ne dépend ni du dessin ni de l'échelle.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Choisis u = (1 ; 1), et trouve la flèche v qui lui est perpendiculaire.",
        figure: dansLAlgebre("repere", { mode: "scalaire", vecteur: 1 }, { nom: "la pointe de v", reglages: [{ cle: "vecteur", nom: "La flèche u" }], objectif: { corps: "c", mode: "arreter", reglages: { vecteur: 2 }, mesure: { cle: "scalaire", min: 0, max: 0 } }, alt: "Le quadrillage et les deux flèches, avec le réglage de u ; il s'ouvre sur u = (2 ; 1)." }),
        reussi: "Oui : v = (−2 ; 2), et 1 × (−2) + 1 × 2 = 0. L'angle est droit sans qu'on l'ait mesuré.",
        rate: "Choisis u = (1 ; 1) dans le réglage, puis promène v jusqu'à ce que le compteur écrive u · v = 0.",
      },
      {
        type: "nombre",
        consigne: "Calcule le produit scalaire de u = (3 ; −2) et v = (4 ; 5).",
        attendu: 2,
        reussi: "Oui : 3 × 4 + (−2) × 5 = 12 − 10 = 2. Pas nul : ces deux flèches ne sont pas perpendiculaires ; positif, l'angle est aigu.",
        rate: "Multiplie les abscisses entre elles, les ordonnées entre elles, puis ajoute : xx′ + yy′.",
        indices: {
          "22": "3 × 4 + 2 × 5 oublie le signe : (−2) × 5 = −10. Donc 12 − 10 = 2.",
          "12": "12, c'est 3 × 4 seul. Il faut ajouter (−2) × 5 = −10.",
          "-2": "Le signe s'est inversé : 3 × 4 = 12, (−2) × 5 = −10, et 12 − 10 = 2.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour u = (2 ; 1) et v = (−1 ; 2), un élève multiplie en croix : 2 × 2 − 1 × (−1) = 5. Il dit que le produit scalaire vaut 5. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : on multiplie en croix" },
          { id: "b", texte: "Non : ça, c'est le déterminant ; le produit scalaire vaut 0" },
          { id: "c", texte: "Non : le produit scalaire est le vecteur (−2 ; 2)" },
        ],
        bonne: "b",
        relectures: {
          a: "En croix, xy′ − x′y, c'est le déterminant, qui teste si deux flèches sont parallèles. Le produit scalaire multiplie les abscisses entre elles et les ordonnées entre elles : 2 × (−1) + 1 × 2 = 0.",
          b: "Oui. Le déterminant xy′ − x′y vaut 5 : pas nul, les flèches ne sont pas parallèles. Le produit scalaire xx′ + yy′ vaut 0 : elles sont perpendiculaires. Deux calculs, deux questions.",
          c: "Le produit scalaire est un nombre, pas un vecteur : on ajoute les deux produits. 2 × (−1) + 1 × 2 = 0. D'où son nom : scalaire veut dire « nombre ».",
        },
      },
    ],
    mots: [
      { mot: "Le produit scalaire", texte: "u · v = xx′ + yy′ dans un repère orthonormé. C'est un nombre, pas une flèche." },
      { mot: "Nul, c'est droit", texte: "u · v = 0 exactement quand u et v sont perpendiculaires (ou que l'un est nul). Un calcul remplace l'équerre." },
      { mot: "L'ombre et le cosinus", texte: "u · v = ‖u‖ × ‖v‖ × cos θ. Angle aigu, positif ; obtus, négatif ; droit, zéro." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 9 (première, P3, 19 décembre 2026) : l'équation d'un cercle, mode « rond » du monde du repère.
  tresor9: {
    accroche: [
      "Sur la carte, le trésor est enterré à 5 pas exactement du vieux puits, qui est en (2 ; 1).",
      "Un point M a pour coordonnées (x ; y).",
      "Quelle relation entre x et y dit que M est à 5 pas du puits ?",
    ],
    figure: dansLAlgebre("repere", { mode: "rond" }, { nom: "le point M", alt: "Un quadrillage, le cercle de centre Ω (2 ; 1) et de rayon 5, une ligne horizontale en pointillés à la hauteur 4, et le point M posé dessus, à gauche, en (−5 ; 4)." }),
    pari: {
      reponses: [
        { id: "a", texte: "(x − 2)² + (y − 1)² = 25" },
        { id: "b", texte: "x + y = 5" },
        { id: "c", texte: "(x − 2) + (y − 1) = 5" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. La distance de M au puits se calcule par Pythagore : √((x − 2)² + (y − 1)²). Elle vaut 5 quand (x − 2)² + (y − 1)² = 25. C'est l'équation du cercle.",
        b: "x + y = 5 est l'équation d'une droite, et elle oublie le puits. La distance de M à (2 ; 1) se calcule par Pythagore : (x − 2)² + (y − 1)² = 5² = 25.",
        c: "Ajouter les écarts ne donne pas la distance : de (2 ; 1) à (6 ; 4), 4 + 3 = 7, mais la distance vaut 5. Par Pythagore : (x − 2)² + (y − 1)² = 25.",
      },
    },
    gestes: [
      {
        bouton: "Promener M",
        figure: dansLAlgebre("repere", { mode: "rond" }, { nom: "le point M", alt: "Le cercle, et M qu'on promène sur la ligne y = 4, de x = −5 à 9. Un triangle violet relie le centre à M : un côté horizontal, un vertical." }),
        texte: "M glisse sur la ligne y = 4. Le compteur calcule (x − 2)² + (y − 1)², le carré de la distance au puits, avec le triangle de Pythagore. 25 en (−2 ; 4) et (6 ; 4) : M est sur le cercle. Moins : dedans ; plus : dehors.",
      },
      {
        bouton: "Trois lignes",
        figure: dansLAlgebre("repere", { mode: "rond", ligne: 4 }, { nom: "le point M", reglages: [{ cle: "ligne", nom: "La ligne" }], alt: "Le cercle et M, avec un réglage de la ligne où M glisse : y = 4, y = 1 ou y = 6." }),
        texte: "Sur y = 4, deux points du cercle. Sur y = 1, qui passe par le centre, aussi : (−3 ; 1) et (7 ; 1). Sur y = 6, un seul : (2 ; 6). Cette ligne touche le cercle sans le traverser : elle lui est tangente.",
      },
      {
        bouton: "L'équation",
        figure: dansLAlgebre("repere", { mode: "rond" }, { cran: 11, nom: "le point M", alt: "M en (6 ; 4), sur le cercle : le triangle violet a pour côtés 4 et 3, et ΩM vaut 5." }),
        texte: "Le cercle de centre Ω(a ; b) et de rayon r est l'ensemble des points M tels que ΩM = r, soit (x − a)² + (y − b)² = r². Une équation à deux inconnues, une infinité de points : un dans chaque direction.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Sur la ligne y = 4, pose M sur le cercle.",
        figure: dansLAlgebre("repere", { mode: "rond" }, { nom: "le point M", objectif: { corps: "c", mode: "arreter", mesure: { cle: "somme", min: 25, max: 25 } }, alt: "Le cercle de centre (2 ; 1) et de rayon 5, et M sur la ligne y = 4, à gauche." }),
        reussi: "Oui : (x − 2)² + 3² = 25 donne (x − 2)² = 16, donc x = 6 ou x = −2. Deux cachettes possibles sur cette ligne.",
        rate: "Promène M jusqu'à ce que le compteur écrive 25 : ni plus, ni moins.",
      },
      {
        type: "nombre",
        consigne: "Le cercle de centre (0 ; 0) passe par le point (3 ; 4). Quel est son rayon ?",
        attendu: 5,
        reussi: "Oui : r² = 3² + 4² = 25, donc r = 5. Son équation : x² + y² = 25.",
        rate: "Par Pythagore, le carré du rayon vaut 3² + 4².",
        indices: {
          "7": "3 + 4 = 7 ajoute les écarts. Par Pythagore, r² = 3² + 4² = 25.",
          "25": "25, c'est r². Le rayon est sa racine carrée.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève lit l'équation (x + 3)² + (y − 1)² = 16 et dit : « Centre (3 ; 1), rayon 16. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : on lit les nombres de l'équation" },
          { id: "b", texte: "Non : centre (−3 ; 1), rayon 4" },
          { id: "c", texte: "Non : centre (3 ; 1), rayon 4" },
        ],
        bonne: "b",
        relectures: {
          a: "Deux erreurs. (x + 3)² s'écrit (x − (−3))² : le centre a pour abscisse −3. Et 16 est le carré du rayon : r = 4. Centre (−3 ; 1), rayon 4.",
          b: "Oui. (x + 3)² = (x − (−3))² : l'abscisse du centre est −3. Le second membre est r² = 16 : le rayon vaut 4.",
          c: "Le rayon est juste, 4, mais le signe trompe : (x + 3)² = (x − (−3))², l'abscisse du centre vaut −3, pas 3.",
        },
      },
    ],
    mots: [
      { mot: "L'équation du cercle", texte: "(x − a)² + (y − b)² = r² : tous les points M à la distance r du centre Ω(a ; b). C'est Pythagore, écrit une fois pour toutes." },
      { mot: "Dedans, dehors", texte: "Si (x − a)² + (y − b)² est plus petit que r², M est dans le disque ; plus grand, il est dehors." },
      { mot: "Lire le centre", texte: "(x + 3)² = (x − (−3))² : le signe change. Et le second membre est r², pas r." },
    ],
  },
};
