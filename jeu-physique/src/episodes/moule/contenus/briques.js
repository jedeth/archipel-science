/*
  ÎLE « LES BRIQUES » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  =====================================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    briques1 « Les tablettes de chocolat » : chercher les diviseurs d'un nombre ;
    briques2 « Les nombres têtus »         : reconnaître un nombre premier ;
    briques3 « La passoire »               : trouver les nombres premiers jusqu'à 100 ;
    briques4 « Coup d'œil »                : reconnaître un multiple sans calculer.
  Et quatre étapes du collège (10 décembre 2026), jouées dans l'ATELIER DES PUISSANCES
  (src/ateliers/mondes/puissances.js) :
    briques5 « Casser jusqu'au bout »      : la décomposition en facteurs premiers ;
    briques6 « Le plus grand carreau »     : le PGCD ;
    briques7 « Les deux phares »           : le PPCM ;
    briques8 « Jamais deux sans trois »    : démontrer avec pair et impair.
  Et une étape de la 6e (15 décembre 2026, au matin), en dessins :
    briques9 « Deux cents minutes »        : la division euclidienne, les heures et les minutes.

  Le fil de l'île : un nombre, c'est un tas de carrés de chocolat. Le ranger en rectangle,
  c'est l'écrire comme une multiplication. Certains nombres ne se rangent qu'en une ligne.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Des carrés de chocolat rangés en rectangle. (x, y) : le coin en haut à gauche ; une
// « rangée » est une ligne couchée. Rend le texte du dessin.
function carres(x, y, parRangee, rangees, classe = "p", cote = 20) {
  let svg = "";
  for (let r = 0; r < rangees; r += 1) {
    for (let c = 0; c < parRangee; c += 1) {
      svg += `<rect class="${classe}" x="${x + c * cote}" y="${y + r * cote}" width="${cote}" height="${cote}"/>`;
    }
  }
  return svg;
}

// Une petite légende sous un rectangle, centrée sur x.
function legende(x, y, texte, classe = "petit") {
  return `<text class="${classe}" x="${x}" y="${y}" text-anchor="middle">${texte}</text>`;
}

// Les douze carrés en vrac de la première scène : [x, y, angle].
const EN_VRAC = [[20, 14, -8], [62, 32, 6], [104, 10, 12], [146, 36, -5], [190, 12, 9], [236, 30, -12], [258, 76, 4], [34, 78, 10], [80, 84, -6], [126, 78, 14], [172, 86, -10], [214, 80, 7]];

// Une grille de nombres, dix par ligne, de 1 à « jusqua ». « classeDe » dit la couleur de
// chaque nombre ("p", "c", "gris", "rouge"), ou null pour laisser sa case vide.
function grilleDesNombres(jusqua, classeDe, alt) {
  const lignes = jusqua / 10;
  const zones = [];
  for (let n = 1; n <= jusqua; n += 1) {
    const classe = classeDe(n);
    if (classe === null) continue;
    zones.push({ x: (n - 1) % 10, y: lignes - 1 - Math.floor((n - 1) / 10), largeur: 1, hauteur: 1, classe, texte: String(n) });
  }
  return { type: "grille", colonnes: 10, lignes, quadrillage: false, zones, alt };
}

// Les dix nombres têtus de 2 à 30.
const TETUS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];

// La passoire de 1 à 100, après avoir barré les multiples des nombres de « faits ».
// En gris : les nombres barrés. En rouge : ceux que le dernier passage vient de barrer.
// En couleur : les nombres dont on a barré les multiples (et, à la fin, tous ceux qui restent).
function passoire(faits, alt, fini = false) {
  const dernier = faits.at(-1);
  const classeDe = (n) => {
    if (n === 1) return "gris";
    const barrePar = faits.find((k) => n % k === 0 && n !== k);
    if (barrePar !== undefined) return barrePar === dernier && faits.length > 2 ? "rouge" : "gris";
    return fini || faits.includes(n) ? "p" : "c";
  };
  return grilleDesNombres(100, classeDe, alt);
}

// ---- L'atelier des puissances (briques5 à briques8) --------------------------------------
// Un curseur qu'on traîne sur une glissière, un compteur qui écrit le calcul : voir
// src/ateliers/mondes/puissances.js (« monde: "puissances" »).
function ardoise(puissances, { x = 40, nom = "le curseur", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "puissances", vue: [320, 280], puissances, corps: [{ id: "g", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const PIECES = { cle: "piece", nom: "La pièce" };
const RYTHMES = { cle: "rythmes", nom: "Les phares" };
const SECONDS = { cle: "second", nom: "Le second" };

// ---- briques9 « Deux cents minutes » (15 décembre 2026, au matin : un manque du parcours de 6e) ----
// Une horloge à aiguilles qui marque h heures et m minutes.
function horloge(cx, cy, h, m, r = 46) {
  const aiguille = (angle, longueur, classe) => {
    const a = angle * Math.PI / 180;
    return `<path class="${classe}" d="M${cx} ${cy}L${(cx + longueur * Math.sin(a)).toFixed(1)} ${(cy - longueur * Math.cos(a)).toFixed(1)}"/>`;
  };
  let graduations = "";
  for (let k = 0; k < 12; k++) {
    const a = k * 30 * Math.PI / 180;
    graduations += `M${(cx + (r - 7) * Math.sin(a)).toFixed(1)} ${(cy - (r - 7) * Math.cos(a)).toFixed(1)}L${(cx + r * Math.sin(a)).toFixed(1)} ${(cy - r * Math.cos(a)).toFixed(1)}`;
  }
  return `<circle class="c" cx="${cx}" cy="${cy}" r="${r}"/><path class="t fin" d="${graduations}"/>` +
    aiguille(((h % 12) + m / 60) * 30, r * 0.5, "t epais") + aiguille(m * 6, r * 0.8, "t") + `<circle class="e" cx="${cx}" cy="${cy}" r="3.5"/>`;
}
const LE_BILLET = `<rect class="c" x="20" y="36" width="160" height="90" rx="8"/>
      <path class="d" d="M140 36V126"/>
      <text class="gras" x="80" y="68" text-anchor="middle">Le film</text>
      <text class="petit" x="80" y="92" text-anchor="middle">début 20 h 45</text>
      <text class="petit" x="80" y="112" text-anchor="middle">durée 200 min</text>
      ${horloge(246, 80, 20, 45)}
      <text class="petit doux" x="246" y="148" text-anchor="middle">au lit avant minuit</text>`;
// Les 200 minutes en paquets de 60 : trois heures pleines, et le reste.
const PAQUETS_DE_SOIXANTE = (() => {
  const echelle = 1.4, x0 = 16, y = 50;
  const paquets = [0, 1, 2].map((k) => `<rect class="${k % 2 ? "jaune" : "bleu"}" x="${x0 + 60 * echelle * k}" y="${y}" width="${60 * echelle}" height="40"/>` +
    `<text class="petit" x="${x0 + 60 * echelle * (k + 0.5)}" y="${y + 62}" text-anchor="middle">1 h</text>`).join("");
  const reste = `<rect class="rouge" x="${x0 + 180 * echelle}" y="${y}" width="${20 * echelle}" height="40"/>` +
    `<text class="petit rouge" x="${x0 + 190 * echelle}" y="${y + 62}" text-anchor="middle">20</text>`;
  return `${paquets}${reste}<text class="petit doux" x="${x0 + 100 * echelle}" y="${y - 14}" text-anchor="middle">200 minutes</text>
      <text class="petit" x="160" y="150" text-anchor="middle">200 = 60 × 3 + 20</text>`;
})();
const LA_DIVISION_DES_MINUTES = `<path class="t" d="M130 20V104M130 52H210"/>
      <text class="gras" x="90" y="44" text-anchor="middle">200</text>
      <text class="gras" x="170" y="44" text-anchor="middle">60</text>
      <text class="gras" x="170" y="82" text-anchor="middle">3</text>
      <text class="petit" x="90" y="78" text-anchor="middle">− 180</text>
      <path class="t fin" d="M64 88H116"/>
      <text class="gras rouge" x="90" y="114" text-anchor="middle">20</text>
      <text class="petit doux" x="90" y="138" text-anchor="middle">le reste : des minutes</text>
      <text class="petit doux" x="250" y="82" text-anchor="middle">le quotient :</text>
      <text class="petit doux" x="250" y="100" text-anchor="middle">des heures</text>`;
const HEURES_DU_FILM = [[20, 45], [23, 45], [0, 0], [0, 5]];
function imageDuFilm(k) {
  const [h, m] = HEURES_DU_FILM[k];
  return `${horloge(160, 80, h, m, 58)}<text class="gras" x="160" y="166" text-anchor="middle">${h} h ${String(m).padStart(2, "0")}</text>`;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  briques1: {
    accroche: [
      "Tu as 12 carrés de chocolat. Tu veux les ranger en tablette : un rectangle plein, sans trou, sans carré qui dépasse.",
      "Une tablette qu'on fait tourner reste la même tablette.",
      "Combien de tablettes différentes peux-tu former ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 124],
      alt: "Douze carrés de chocolat posés en vrac.",
      svg: EN_VRAC.map(([x, y, angle]) => `<rect class="p" x="${x}" y="${y}" width="22" height="22" transform="rotate(${angle} ${x + 11} ${y + 11})"/>`).join(""),
    },
    pari: {
      reponses: [
        { id: "a", texte: "2 tablettes" },
        { id: "b", texte: "6 tablettes" },
        { id: "c", texte: "3 tablettes" },
      ],
      bonne: "c",
      relectures: {
        a: "Tu as sans doute trouvé 2 rangées de 6 et 3 rangées de 4. Il en manque une, facile à oublier : la longue barre, une seule rangée de 12.",
        b: "Tu as sans doute compté 3 rangées de 4 et 4 rangées de 3 comme deux tablettes. C'est la même, tournée : il en reste trois. Mais ton 6 n'est pas perdu : il y a bien six nombres de rangées qui tombent juste.",
        c: "Gagné. Trois tablettes : 1 × 12, 2 × 6 et 3 × 4.",
      },
    },
    gestes: [
      {
        bouton: "Essayer 1, 2 et 3 rangées",
        figure: {
          type: "dessin",
          vue: [300, 152],
          alt: "Trois tablettes de douze carrés : une rangée de 12, deux rangées de 6, trois rangées de 4.",
          svg: carres(30, 10, 12, 1) + legende(150, 46, "1 rangée de 12") + carres(30, 62, 6, 2) + legende(90, 118, "2 rangées de 6") + carres(190, 62, 4, 3) + legende(230, 138, "3 rangées de 4"),
        },
        texte: "1 rangée de 12. 2 rangées de 6. 3 rangées de 4. Trois tablettes, et chacune s'écrit comme une multiplication : 1 × 12, 2 × 6, 3 × 4.",
      },
      {
        bouton: "Essayer 5 rangées",
        figure: {
          type: "dessin",
          vue: [300, 138],
          alt: "Cinq rangées de 2 carrés, et 2 carrés rouges qui restent à côté.",
          svg: carres(90, 10, 2, 5) + legende(110, 128, "5 rangées de 2") + carres(170, 36, 1, 1, "rouge") + carres(198, 62, 1, 1, "rouge") + legende(196, 104, "2 en trop", "petit rouge"),
        },
        texte: "4, 6 et 12 rangées redonnent les mêmes tablettes, tournées. Avec 5 rangées, ça ne tombe pas juste : il reste 2 carrés. Les nombres de rangées qui marchent sont 1, 2, 3, 4, 6 et 12.",
      },
      {
        bouton: "Recommencer avec 13 carrés",
        figure: {
          type: "dessin",
          vue: [300, 156],
          alt: "Treize carrés : une rangée de 13 ; deux rangées de 6 avec 1 carré rouge en trop ; trois rangées de 4 avec 1 carré rouge en trop.",
          svg: carres(20, 10, 13, 1) + legende(150, 46, "1 rangée de 13") + carres(20, 64, 6, 2, "q") + carres(146, 74, 1, 1, "rouge") + legende(86, 122, "2 rangées de 6 : 1 en trop")
            + carres(182, 64, 4, 3, "q") + carres(268, 84, 1, 1, "rouge") + legende(224, 144, "3 rangées de 4 : 1 en trop"),
        },
        texte: "Un carré de plus, et tout change. Avec 13 carrés, 2 rangées de 6 laissent 1 carré en trop. 3 rangées de 4 aussi. De 2 à 12 rangées, il reste toujours des carrés. Une seule tablette : la longue barre, 1 × 13.",
      },
    ],
    aRefaire: "Prends 24 jetons, des haricots secs ou des pièces. Cherche tous les rectangles pleins que tu peux former, et note chacun comme une multiplication.",
    defis: [
      {
        type: "choix",
        consigne: "Tu as 10 carrés. Laquelle de ces tablettes peux-tu former, sans carré en trop ?",
        reponses: [
          { id: "a", texte: "2 rangées de 5" },
          { id: "b", texte: "3 rangées de 3" },
          { id: "c", texte: "4 rangées de 2" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : 2 × 5 = 10. Les dix carrés y sont tous.",
          b: "3 rangées de 3, cela fait 9 carrés. Il en reste 1 sur les bras.",
          c: "4 rangées de 2, cela fait 8 carrés. Il en reste 2.",
        },
      },
      {
        type: "cocher",
        consigne: "Tu as 18 carrés. Coche tous les nombres de rangées qui donnent une tablette, sans carré en trop.",
        elements: [
          { id: "a", texte: "2 rangées" },
          { id: "b", texte: "3 rangées" },
          { id: "c", texte: "4 rangées" },
          { id: "d", texte: "5 rangées" },
          { id: "e", texte: "6 rangées" },
          { id: "f", texte: "9 rangées" },
        ],
        bonnes: ["a", "b", "e", "f"],
        reussi: "Oui : 2 × 9, 3 × 6, 6 × 3 et 9 × 2 font 18. Avec 4 rangées ou 5 rangées, il reste des carrés.",
        rate: "Pas tout à fait. Pour chaque nombre de rangées, demande-toi : 18 est-il dans sa table de multiplication ?",
      },
      {
        type: "nombre",
        consigne: "Tu as 20 carrés. Combien de tablettes différentes peux-tu former ? Une tablette tournée ne compte qu'une fois.",
        attendu: 3,
        unite: "tablettes",
        reussi: "Oui, trois : 1 × 20, 2 × 10 et 4 × 5. La longue barre compte, et 5 × 4 est la même tablette que 4 × 5.",
        rate: "Essaie 1 rangée, puis 2, puis 3, puis 4… et note chaque tablette une seule fois.",
        indices: {
          "2": "As-tu pensé à la longue barre, 1 rangée de 20 ? Elle compte aussi.",
          "6": "Tu as compté chaque tablette deux fois : 4 rangées de 5 et 5 rangées de 4, c'est la même, tournée.",
        },
      },
    ],
    mots: [
      { mot: "Diviseur", texte: "Un nombre de rangées qui tombe juste. Les diviseurs de 12 sont 1, 2, 3, 4, 6 et 12." },
      { mot: "Multiple", texte: "12 est dans la table de 3, car 3 × 4 = 12. On dit que 12 est un multiple de 3. C'est aussi un multiple de 4." },
      { mot: "Deux par deux", texte: "Les diviseurs vont par paires : 1 et 12, 2 et 6, 3 et 4. Chaque paire dessine une tablette." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques2: {
    accroche: [
      "Avec 7 carrés de chocolat, tu as beau chercher : une seule tablette possible, la longue barre.",
      "7 est un nombre têtu. Voici trois autres nombres de carrés : 9, 11 et 15.",
      "Lesquels sont têtus, eux aussi ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 66],
      alt: "Sept carrés de chocolat rangés en une seule ligne.",
      svg: carres(73, 12, 7, 1, "p", 22) + legende(150, 54, "7 carrés : une seule tablette"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Les trois : ils sont impairs, comme 7" },
        { id: "b", texte: "Seulement 11" },
        { id: "c", texte: "Aucun : 7 est le seul nombre têtu" },
      ],
      bonne: "b",
      relectures: {
        a: "Impair veut seulement dire : pas de tablette à 2 rangées. Il reste à essayer 3 rangées, et là, 9 et 15 se rangent : 3 × 3 et 3 × 5. Seul 11 résiste.",
        b: "Gagné. 9 se range en 3 × 3, 15 en 3 × 5. Seul 11 ne donne que la longue barre.",
        c: "7 n'est pas seul : 11 non plus ne se range qu'en longue barre. Et il y en a d'autres : de 2 à 30, on en trouve dix.",
      },
    },
    gestes: [
      {
        bouton: "Ranger 9 carrés, puis 15",
        figure: {
          type: "dessin",
          vue: [300, 100],
          alt: "Neuf carrés rangés en 3 rangées de 3, et quinze carrés rangés en 3 rangées de 5.",
          svg: carres(40, 10, 3, 3) + legende(70, 90, "9 = 3 × 3") + carres(160, 10, 5, 3) + legende(210, 90, "15 = 3 × 5"),
        },
        texte: "9 carrés se rangent en 3 rangées de 3. 15 carrés, en 3 rangées de 5. Ils sont impairs, mais pas têtus.",
      },
      {
        bouton: "Essayer avec 11 carrés",
        figure: {
          type: "dessin",
          vue: [300, 104],
          alt: "Onze carrés : deux rangées de 5 avec 1 carré rouge en trop ; trois rangées de 3 avec 2 carrés rouges en trop.",
          svg: carres(20, 12, 5, 2, "q") + carres(126, 22, 1, 1, "rouge") + legende(84, 94, "2 rangées : 1 en trop")
            + carres(176, 12, 3, 3, "q") + carres(242, 12, 1, 1, "rouge") + carres(242, 38, 1, 1, "rouge") + legende(220, 94, "3 rangées : 2 en trop"),
        },
        texte: "11 carrés. Avec 2 rangées, il en reste 1. Avec 3 rangées, il en reste 2. Avec 4 rangées, 3. Avec 5 rangées, 1. Rien ne tombe juste : 11 est têtu, comme 7.",
      },
      {
        bouton: "Chasser les têtus de 2 à 30",
        figure: grilleDesNombres(30, (n) => (n === 1 ? null : TETUS.includes(n) ? "p" : "c"), "Les nombres de 2 à 30. Dix sont en couleur : 2, 3, 5, 7, 11, 13, 17, 19, 23 et 29."),
        texte: "De 2 à 30, dix nombres ne donnent qu'une longue barre : 2, 3, 5, 7, 11, 13, 17, 19, 23 et 29. Chacun n'a que deux diviseurs : 1 et lui-même.",
      },
    ],
    aRefaire: "Avec des jetons ou des haricots secs, vérifie deux têtus de la liste : 13 et 17. Essaie 2 rangées, 3 rangées, 4 rangées, et regarde ce qui reste.",
    defis: [
      {
        type: "nombre",
        consigne: "Tu as 17 carrés. Combien de tablettes différentes peux-tu former ?",
        attendu: 1,
        reussi: "Oui, une seule : la longue barre, 1 × 17. Le nombre 17 est têtu.",
        rate: "Essaie 2 rangées, 3 rangées, 4 rangées… et regarde s'il reste des carrés.",
        indices: {
          "0": "Il y a toujours au moins une tablette : la longue barre, une seule rangée de 17.",
          "2": "La barre couchée et la barre debout, c'est la même tablette, tournée. Compte-la une seule fois.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tous les nombres têtus.",
        elements: [
          { id: "a", texte: "31" },
          { id: "b", texte: "33" },
          { id: "c", texte: "35" },
          { id: "d", texte: "37" },
          { id: "e", texte: "39" },
          { id: "f", texte: "41" },
        ],
        bonnes: ["a", "d", "f"],
        reussi: "Oui. 33 = 3 × 11, 35 = 5 × 7 et 39 = 3 × 13 : ils se rangent en tablette. 31, 37 et 41 ne donnent que la longue barre.",
        rate: "Pas tout à fait. Pour chaque nombre, essaie 3 rangées, puis 5 rangées. Un têtu ne tombe jamais juste.",
      },
      {
        type: "choix",
        consigne: "51 est impair, et il ne finit ni par 0 ni par 5. Est-il têtu ?",
        reponses: [
          { id: "a", texte: "Oui : un nombre impair est toujours têtu" },
          { id: "b", texte: "Oui : il n'est ni dans la table de 2 ni dans celle de 5" },
          { id: "c", texte: "Non : il se range en 3 rangées de 17" },
        ],
        bonne: "c",
        relectures: {
          a: "Impair veut seulement dire : pas de tablette à 2 rangées. Il faut essayer les autres nombres de rangées. Commence par 3.",
          b: "Ni la table de 2 ni celle de 5, c'est vrai. Mais il reste d'autres tables à essayer. Commence par celle de 3.",
          c: "Oui : 3 × 17 = 51. Il a l'air têtu, mais il se range en tablette.",
        },
      },
    ],
    mots: [
      { mot: "Nombre premier", texte: "C'est le vrai nom d'un nombre têtu. Un nombre premier n'a que deux diviseurs : 1 et lui-même. 7 ne se range qu'en une seule ligne." },
      { mot: "Impair ne suffit pas", texte: "9 et 15 sont impairs, mais 9 = 3 × 3 et 15 = 3 × 5. Et 2 est pair, pourtant il est premier : c'est le seul nombre pair qui le soit." },
      { mot: "Et le 1 ?", texte: "1 n'a qu'un seul diviseur : lui-même. Il lui en faudrait deux. 1 n'est pas un nombre premier." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques3: {
    accroche: [
      "Voici les nombres de 1 à 100. Pour y trouver les nombres premiers, on barre ceux qui ne le sont pas.",
      "On a déjà barré le 1, puis les multiples de 2, sauf 2, et les multiples de 3, sauf 3. Les nombres barrés sont en gris.",
      "De quel nombre faut-il maintenant barrer les multiples ?",
    ],
    figure: passoire([2, 3], "Les nombres de 1 à 100. Le 1, les multiples de 2 et les multiples de 3 sont en gris. Le 2 et le 3 sont en couleur."),
    pari: {
      reponses: [
        { id: "a", texte: "De 5" },
        { id: "b", texte: "De 4 : c'est le nombre qui suit 3" },
        { id: "c", texte: "D'aucun : ceux qui restent sont tous premiers" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. 4 est déjà barré, et tous ses multiples avec lui. Le premier nombre encore debout après 3, c'est 5.",
        b: "4 suit 3, c'est vrai. Mais 4 est déjà barré, et ses multiples aussi : 8, 12, 16 sont tous des multiples de 2. On passe au premier nombre encore debout : 5.",
        c: "Pas encore. 25 est toujours debout, et 25 = 5 × 5 : il n'est pas premier. Il reste à barrer les multiples de 5, puis ceux de 7.",
      },
    },
    gestes: [
      {
        bouton: "Chercher le 4 dans la grille",
        figure: null,
        texte: "4 est déjà en gris : c'est un multiple de 2. Ses multiples aussi : 8, 12, 16, 20 sont tous dans la table de 2. Les barrer une seconde fois ne changerait rien. Le premier nombre encore debout après 3, c'est 5.",
      },
      {
        bouton: "Barrer les multiples de 5",
        figure: passoire([2, 3, 5], "La même grille. Le 5 est en couleur. Six nombres viennent d'être barrés, en rouge : 25, 35, 55, 65, 85 et 95."),
        texte: "On garde 5 et on barre ses multiples. Beaucoup étaient déjà barrés : 10, 15, 20, 30. Il n'en reste que six à barrer, en rouge : 25, 35, 55, 65, 85 et 95.",
      },
      {
        bouton: "Continuer avec 7",
        figure: passoire([2, 3, 5, 7], "La grille finie. Trois nombres viennent d'être barrés, en rouge : 49, 77 et 91. Les 25 nombres qui restent sont en couleur.", true),
        texte: "Le suivant encore debout est 7. Il ne lui reste que trois multiples à barrer : 49, 77 et 91. Après lui, plus rien à barrer jusqu'à 100. Les 25 nombres qui ont traversé la passoire sont les nombres premiers.",
      },
    ],
    aRefaire: "Écris les nombres de 1 à 50 sur une feuille à carreaux, dix par ligne. Passe-les à la passoire avec un crayon. Tu dois en garder quinze.",
    defis: [
      {
        type: "choix",
        consigne: "Dans la passoire, faut-il aussi barrer les multiples de 6 ?",
        reponses: [
          { id: "a", texte: "Oui, sinon il restera des intrus" },
          { id: "b", texte: "Non : ils sont déjà barrés" },
          { id: "c", texte: "Oui, mais seulement après ceux de 7" },
        ],
        bonne: "b",
        relectures: {
          a: "Regarde les multiples de 6 : 12, 18, 24, 30. Ils sont tous pairs. Que leur est-il arrivé au tout premier passage ?",
          b: "Oui. 6, 12, 18, 24 sont tous des multiples de 2 : ils sont partis au premier passage.",
          c: "Avant ou après 7, cela ne change rien. Regarde les multiples de 6 : 12, 18, 24, 30. Ils sont tous pairs.",
        },
      },
      {
        type: "ranger",
        consigne: "La passoire barre d'abord les multiples de 2, puis ceux de 3, puis ceux de 5, puis ceux de 7. Range ces nombres, du premier barré au dernier barré.",
        elements: [
          { id: "a", texte: "27" },
          { id: "b", texte: "49" },
          { id: "c", texte: "50" },
          { id: "d", texte: "55" },
        ],
        ordre: ["c", "a", "d", "b"],
        reussi: "Oui. 50 est pair : il part avec les multiples de 2. Puis 27 = 3 × 9, puis 55 = 5 × 11, et enfin 49 = 7 × 7.",
        rate: "Pas tout à fait. Pour chaque nombre, cherche la plus petite table où il se trouve : celle de 2, de 3, de 5 ou de 7 ?",
      },
      {
        type: "choix",
        consigne: "On agrandit la grille jusqu'à 130. On barre les multiples de 2, de 3, de 5 et de 7, comme avant. Les nombres encore debout sont-ils tous premiers ?",
        reponses: [
          { id: "a", texte: "Oui : 2, 3, 5 et 7 suffisent toujours" },
          { id: "b", texte: "Non : 127 est encore debout, et il n'est pas premier" },
          { id: "c", texte: "Non : 121 est encore debout, et 121 = 11 × 11" },
        ],
        bonne: "c",
        relectures: {
          a: "Jusqu'à 100, cela suffisait. Mais plus la grille est grande, plus il faut de passages. Cherche un nombre plus grand que 100 qui soit dans la table de 11, et dans aucune des tables déjà passées.",
          b: "127 est bien debout, mais lui est premier : il ne se range qu'en longue barre. L'intrus est ailleurs, dans la table de 11.",
          c: "Oui. 121 = 11 × 11 n'est dans la table ni de 2, ni de 3, ni de 5, ni de 7. Sur une grille plus grande, il faut continuer avec 11.",
        },
      },
    ],
    mots: [
      { mot: "Le crible", texte: "C'est le nom savant de cette passoire. On barre les multiples de 2, puis de 3, puis de 5, et on continue. Ceux qui restent sont premiers." },
      { mot: "Le suivant encore debout", texte: "À chaque passage, on prend le premier nombre pas encore barré. Il est premier : on le garde, et on barre ses multiples." },
      { mot: "Déjà barrés", texte: "Inutile de passer les multiples de 4 ou de 6 : ce sont déjà des multiples de 2." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques4: {
    accroche: [
      "Une chocolaterie a 5 172 carrés de chocolat à partager entre 3 classes, sans en casser un seul.",
      "Poser la division, ce serait long.",
      "Est-ce que le partage tombe juste ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 112],
      alt: "Le nombre 5 172, relié à trois boîtes vides marquées d'un point d'interrogation.",
      svg: `
        <rect class="p" x="100" y="8" width="100" height="30" rx="5"/>
        <text class="gras" x="150" y="28" text-anchor="middle">5 172</text>
        <line class="d" x1="120" y1="38" x2="62" y2="64"/>
        <line class="d" x1="150" y1="38" x2="150" y2="64"/>
        <line class="d" x1="180" y1="38" x2="238" y2="64"/>
        <rect class="c" x="30" y="66" width="64" height="36" rx="4"/>
        <rect class="c" x="118" y="66" width="64" height="36" rx="4"/>
        <rect class="c" x="206" y="66" width="64" height="36" rx="4"/>
        <text class="gras rouge" x="62" y="89" text-anchor="middle">?</text>
        <text class="gras rouge" x="150" y="89" text-anchor="middle">?</text>
        <text class="gras rouge" x="238" y="89" text-anchor="middle">?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Non : il ne finit ni par 3, ni par 6, ni par 9" },
        { id: "b", texte: "Impossible à dire sans poser la division" },
        { id: "c", texte: "Oui, ça tombe juste" },
      ],
      bonne: "c",
      relectures: {
        a: "Le dernier chiffre marche pour 2 et pour 5, pas pour 3 : 12 finit par 2 et il est dans la table de 3. Pour 3, on additionne les chiffres : 5 + 1 + 7 + 2 = 15, et 15 est dans la table de 3.",
        b: "On peut le dire d'un coup d'œil. On additionne les chiffres : 5 + 1 + 7 + 2 = 15. Comme 15 est dans la table de 3, 5 172 y est aussi.",
        c: "Gagné. La somme des chiffres, 5 + 1 + 7 + 2 = 15, est dans la table de 3 : le partage tombe juste.",
      },
    },
    gestes: [
      {
        bouton: "Regarder le dernier chiffre",
        figure: {
          type: "tableau",
          entetes: ["Nombre", "Il finit par", "Par 2 ?", "Par 5 ?"],
          lignes: [["5 172", "2", "oui", "non"], ["85", "5", "non", "oui"], ["130", "0", "oui", "oui"]],
          alt: "Un tableau : 5 172 finit par 2, divisible par 2 mais pas par 5 ; 85 finit par 5, divisible par 5 mais pas par 2 ; 130 finit par 0, divisible par les deux.",
        },
        texte: "Pour 2 et pour 5, le dernier chiffre suffit. Un nombre est divisible par 2 s'il finit par 0, 2, 4, 6 ou 8. Par 5 s'il finit par 0 ou 5. Donc 5 172 se partage en 2, mais pas en 5.",
      },
      {
        bouton: "Essayer le dernier chiffre pour 3",
        figure: {
          type: "tableau",
          entetes: ["Nombre", "Il finit par", "Table de 3 ?"],
          lignes: [["12", "2", "oui : 3 × 4"], ["13", "3", "non"], ["33", "3", "oui : 3 × 11"]],
          alt: "Un tableau : 12 finit par 2 et il est dans la table de 3 ; 13 finit par 3 et il n'y est pas ; 33 finit par 3 et il y est.",
        },
        texte: "Pour 3, le dernier chiffre ne dit rien. 12 finit par 2 et il est dans la table de 3. 13 finit par 3 et il n'y est pas. Il faut un autre indice.",
      },
      {
        bouton: "Additionner les chiffres",
        figure: {
          type: "dessin",
          vue: [300, 66],
          alt: "Les quatre chiffres de 5 172, chacun dans une case, additionnés : 5 plus 1 plus 7 plus 2 égale 15.",
          svg: `
            <rect class="q" x="16" y="14" width="36" height="38" rx="4"/>
            <rect class="q" x="74" y="14" width="36" height="38" rx="4"/>
            <rect class="q" x="132" y="14" width="36" height="38" rx="4"/>
            <rect class="q" x="190" y="14" width="36" height="38" rx="4"/>
            <text class="gras" x="34" y="38" text-anchor="middle">5</text>
            <text class="gras" x="92" y="38" text-anchor="middle">1</text>
            <text class="gras" x="150" y="38" text-anchor="middle">7</text>
            <text class="gras" x="208" y="38" text-anchor="middle">2</text>
            <text class="gras" x="63" y="38" text-anchor="middle">+</text>
            <text class="gras" x="121" y="38" text-anchor="middle">+</text>
            <text class="gras" x="179" y="38" text-anchor="middle">+</text>
            <text class="gras rouge" x="260" y="38" text-anchor="middle">= 15</text>`,
        },
        texte: "L'indice pour 3 : la somme des chiffres. 5 + 1 + 7 + 2 = 15, et 15 est dans la table de 3. Alors 5 172 est divisible par 3. Le partage tombe juste : 1 724 carrés par classe.",
      },
    ],
    aRefaire: "Additionne les chiffres de ton année de naissance. D'après toi, est-elle divisible par 3 ? Vérifie ensuite en posant la division.",
    defis: [
      {
        type: "choix",
        consigne: "Lequel de ces nombres est divisible à la fois par 2 et par 5 ?",
        reponses: [
          { id: "a", texte: "452" },
          { id: "b", texte: "870" },
          { id: "c", texte: "635" },
        ],
        bonne: "b",
        relectures: {
          a: "452 finit par 2 : il est divisible par 2, mais pas par 5.",
          b: "Oui : 870 finit par 0. Il est divisible par 2 et par 5.",
          c: "635 finit par 5 : il est divisible par 5, mais il est impair.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tous les nombres divisibles par 3. Pas de division à poser : additionne leurs chiffres.",
        elements: [
          { id: "a", texte: "411" },
          { id: "b", texte: "1 234" },
          { id: "c", texte: "2 613" },
          { id: "d", texte: "5 003" },
          { id: "e", texte: "7 080" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Les sommes des chiffres : 6 pour 411, 12 pour 2 613, 15 pour 7 080. Toutes sont dans la table de 3. Pour 1 234 la somme est 10, pour 5 003 elle est 8.",
        rate: "Pas tout à fait. Pour chaque nombre, additionne tous ses chiffres. La somme est-elle dans la table de 3 ?",
      },
      {
        type: "nombre",
        consigne: "Une seule de ces trois quantités se partage en 3 sans reste : 1 213, 4 529 ou 2 001. Écris-la.",
        attendu: 2001,
        reussi: "Oui : 2 + 0 + 0 + 1 = 3. Pour 3, on regarde la somme des chiffres, jamais le dernier chiffre.",
        rate: "Additionne les chiffres de chacun des trois nombres. Une seule somme est dans la table de 3.",
        indices: {
          "1213": "1 213 finit par 3, mais pour 3 le dernier chiffre ne dit rien. Additionne ses chiffres : 1 + 2 + 1 + 3 = 7, et 7 n'est pas dans la table de 3.",
          "4529": "4 529 finit par 9, mais pour 3 le dernier chiffre ne dit rien. Additionne ses chiffres : 4 + 5 + 2 + 9 = 20, et 20 n'est pas dans la table de 3.",
        },
      },
    ],
    mots: [
      { mot: "Divisible", texte: "Un nombre est divisible par 3 quand le partage en 3 tombe juste, sans reste. Autrement dit : il est dans la table de 3." },
      { mot: "Le dernier chiffre", texte: "Il suffit pour 2 et pour 5. Divisible par 2 : le nombre finit par 0, 2, 4, 6 ou 8. Divisible par 5 : il finit par 0 ou 5." },
      { mot: "La somme des chiffres", texte: "Pour 3, on additionne tous les chiffres. Si la somme est divisible par 3, le nombre l'est aussi : 5 + 1 + 7 + 2 = 15." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier des puissances, les briques et les multiples
  // =====================================================================================
  briques5: {
    accroche: [
      "Casse 60 en deux nombres qui se multiplient : 6 × 10.",
      "Recasse chaque morceau, 6 = 2 × 3 et 10 = 2 × 5, et encore, jusqu'à ne plus pouvoir.",
      "Si tu commences par 4 × 15, trouves-tu d'autres briques à la fin ?",
    ],
    figure: ardoise({ mode: "facteurs" }, { x: 158, nom: "le nombre", alt: "Un arbre : le nombre en haut, cassé en une brique première et un reste, encore et encore. Une glissière choisit le nombre, de 2 à 120." }),
    pari: {
      reponses: [
        { id: "a", texte: "Les mêmes briques : 2, 2, 3 et 5" },
        { id: "b", texte: "D'autres briques" },
        { id: "c", texte: "Ça dépend du premier coup" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 4 × 15 donne 2 × 2 × 3 × 5, comme 6 × 10. Quel que soit le premier coup, on finit par les mêmes briques. Casse d'autres nombres pour le voir.",
        b: "Essaie : 4 = 2 × 2 et 15 = 3 × 5. Ce sont exactement les mêmes briques que par 6 × 10. Casse d'autres nombres pour vérifier.",
        c: "Le premier coup change le chemin, pas l'arrivée : 2 × 2 × 3 × 5 à tous les coups. Casse d'autres nombres pour vérifier.",
      },
    },
    gestes: [
      {
        bouton: "Casser un nombre",
        figure: ardoise({ mode: "facteurs" }, { x: 158, nom: "le nombre", alt: "L'arbre de 60 : 2, puis 30 ; 2, puis 15 ; 3, puis 5." }),
        texte: "Traîne le nombre : chacun se casse en briques qu'on ne peut plus casser, les nombres premiers. 60 = 2 × 2 × 3 × 5 = 2² × 3 × 5. Qu'on commence par 6 × 10 ou par 4 × 15, on trouve les mêmes briques : la décomposition est unique.",
      },
      {
        bouton: "Trouver les premiers",
        figure: ardoise({ mode: "facteurs" }, { x: 40 + (59 / 118) * 240, nom: "le nombre", alt: "Le nombre 61 : il ne se casse pas, c'est une brique première à lui tout seul." }),
        texte: "Certains nombres ne se cassent pas : 2, 3, 5, 7, 11, 13… et 61. Ce sont les nombres premiers, divisibles seulement par 1 et par eux-mêmes ; 1 n'en est pas un. Ils sont les briques de tous les autres, comme les atomes de la matière.",
      },
    ],
    aRefaire: "Décompose ton année de naissance en facteurs premiers : divise-la par 2 tant que tu peux, puis par 3, par 5, par 7… jusqu'à ce qu'il reste 1. Vérifie en remultipliant toutes les briques.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve le plus petit nombre fait de trois briques premières différentes. Lâche le curseur dessus.",
        figure: ardoise({ mode: "facteurs" }, { x: 158, nom: "le nombre", objectif: { corps: "g", mode: "arreter", mesure: [{ cle: "distincts", min: 3 }, { cle: "n", max: 30 }] }, alt: "L'arbre des briques et la glissière du nombre." }),
        reussi: "Oui : 30 = 2 × 3 × 5, le produit des trois plus petits nombres premiers. Le suivant est 42 = 2 × 3 × 7.",
        rate: "Multiplie les trois plus petits nombres premiers.",
      },
      {
        type: "nombre",
        consigne: "84 = 2² × 3 × ? Quelle est la brique manquante ?",
        attendu: 7,
        reussi: "Oui : 84 = 2 × 2 × 3 × 7. 4 × 3 = 12, et 12 × 7 = 84.",
        rate: "2² × 3 = 12. Combien de fois 12 dans 84 ? Et ce nombre est-il premier ?",
        indices: {
          "21": "21 se casse encore : 3 × 7. Le 3 est déjà là.",
          "14": "14 se casse encore : 2 × 7. Les deux 2 sont déjà là.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 91 est-il un nombre premier ?",
        reponses: [
          { id: "a", texte: "Oui : il n'est ni pair, ni dans la table de 3 ou de 5" },
          { id: "b", texte: "Non : 91 = 7 × 13" },
          { id: "c", texte: "Oui, comme beaucoup de nombres qui finissent par 1" },
        ],
        bonne: "b",
        relectures: {
          a: "Il faut essayer tous les premiers jusqu'à la racine de 91, environ 9,5 : 2, 3, 5, et 7. Et 91 = 7 × 13.",
          b: "Oui : 7 × 13 = 91. Il a l'air premier, mais il ne l'est pas : il fallait essayer 7.",
          c: "Le dernier chiffre ne dit rien, sauf pour 2 et 5. 91 = 7 × 13 : il n'est pas premier.",
        },
      },
    ],
    mots: [
      { mot: "Les nombres premiers", texte: "Divisibles seulement par 1 et par eux-mêmes : 2, 3, 5, 7, 11, 13… Le 1 n'en fait pas partie." },
      { mot: "La décomposition", texte: "Tout nombre entier se casse en un produit de nombres premiers : 60 = 2² × 3 × 5." },
      { mot: "Une seule façon", texte: "Quel que soit l'ordre des coups, on trouve toujours les mêmes briques." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques6: {
    accroche: [
      "Un sol de 240 cm sur 180 cm, à couvrir de carreaux carrés tous pareils.",
      "Interdiction d'en couper un seul.",
      "Quel est le plus grand carreau possible ?",
    ],
    figure: ardoise({ mode: "carreaux" }, { x: 58, nom: "le carreau", alt: "Le plan d'une pièce de 240 sur 180 centimètres, quadrillé par les carreaux. Une glissière choisit leur côté, de 1 à 120 cm." }),
    pari: {
      reponses: [
        { id: "a", texte: "60 cm" },
        { id: "b", texte: "180 cm : la largeur" },
        { id: "c", texte: "20 cm" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 60 cm, quatre carreaux sur trois. Essaie des carreaux plus grands : aucun ne tombe juste.",
        b: "180 tombe juste dans la largeur, pas dans la longueur : 240 ÷ 180 ne fait pas un entier. Essaie des carreaux.",
        c: "20 cm tombe juste, oui, mais il y a plus grand. Essaie des carreaux jusqu'à trouver le plus grand.",
      },
    },
    gestes: [
      {
        bouton: "Essayer des carreaux",
        figure: ardoise({ mode: "carreaux" }, { x: 58, nom: "le carreau", alt: "La pièce. Un carreau qui ne tombe pas juste laisse des bandes rouges à couper." }),
        texte: "Traîne la taille du carreau : 20 cm tombe juste, 50 cm non. Un carreau convient quand sa taille divise 240 et 180 : un diviseur commun. Le plus grand, 60 cm, donne 4 × 3 = 12 carreaux : c'est le PGCD de 240 et 180.",
      },
      {
        bouton: "Changer de pièce",
        figure: ardoise({ mode: "carreaux" }, { x: 58, nom: "le carreau", reglages: [PIECES], alt: "La pièce, avec un réglage : 240 × 180, 150 × 90 ou 84 × 60." }),
        texte: "150 × 90 : le plus grand carreau fait 30 cm. 84 × 60 : 12 cm. Les diviseurs communs de deux nombres sont exactement les diviseurs de leur PGCD : 1, 2, 3, 4, 6 et 12 pour 84 et 60.",
      },
    ],
    aRefaire: "Sur du papier à carreaux, découpe aux ciseaux un rectangle de 12 carreaux sur 18. Quels carrés tous pareils peuvent le paver sans être coupés ? Cherche le plus grand, puis vérifie qu'il divise 12 et 18.",
    defis: [
      {
        type: "atelier",
        consigne: "Pour la pièce de 84 × 60, pose le plus grand carreau possible. Lâche le curseur dessus.",
        figure: ardoise({ mode: "carreaux", piece: 3 }, { x: 58, nom: "le carreau", objectif: { corps: "g", mode: "arreter", mesure: [{ cle: "juste", min: 1 }, { cle: "cote", min: 12 }] }, alt: "La pièce de 84 sur 60 et la glissière du carreau." }),
        reussi: "Oui : 12 cm divise 84 (sept fois) et 60 (cinq fois) : 35 carreaux. Aucun plus grand ne tombe juste.",
        rate: "Cherche le plus grand nombre qui divise à la fois 84 et 60.",
      },
      {
        type: "nombre",
        consigne: "Quel est le PGCD de 24 et 36 ?",
        attendu: 12,
        reussi: "Oui : 12 divise 24 et 36, et aucun plus grand. 24 = 2 × 12, 36 = 3 × 12.",
        rate: "Écris les diviseurs de 24 et ceux de 36, et cherche le plus grand qu'ils ont en commun.",
        indices: {
          "6": "6 divise les deux, mais il y a plus grand.",
          "72": "72 est le plus petit multiple commun. On cherche le plus grand diviseur commun.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 14 et 15 ont-ils un diviseur commun ?",
        reponses: [
          { id: "a", texte: "Non, aucun" },
          { id: "b", texte: "Oui : 1, et seulement 1" },
          { id: "c", texte: "Oui : 7" },
        ],
        bonne: "b",
        relectures: {
          a: "1 divise tous les nombres : c'est toujours un diviseur commun. Ici, c'est le seul.",
          b: "Oui : 14 et 15 sont premiers entre eux. Pour les carreaux, il faudrait des carreaux d'un centimètre.",
          c: "7 divise 14, mais pas 15. Leur seul diviseur commun est 1.",
        },
      },
    ],
    mots: [
      { mot: "Un diviseur commun", texte: "Un nombre qui divise deux nombres à la fois : 20 divise 240 et 180." },
      { mot: "Le PGCD", texte: "Le plus grand diviseur commun : 60 pour 240 et 180. C'est le plus grand carreau qui pave sans couper." },
      { mot: "Premiers entre eux", texte: "Deux nombres dont le seul diviseur commun est 1 : 14 et 15." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques7: {
    accroche: [
      "Un phare clignote toutes les 6 secondes, un autre toutes les 8 secondes.",
      "Ils viennent de s'allumer ensemble.",
      "Dans combien de secondes cela se reproduira-t-il ?",
    ],
    figure: ardoise({ mode: "phares" }, { nom: "le temps", alt: "Deux lignes de temps, de 0 à 60 secondes : des points rouges toutes les 6 s, des points bleus toutes les 8 s, et un trait pour le temps qu'on fait passer." }),
    pari: {
      reponses: [
        { id: "a", texte: "24 secondes" },
        { id: "b", texte: "48 secondes : 6 × 8" },
        { id: "c", texte: "14 secondes : 6 + 8" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : à 24 s, ils clignotent ensemble. Fais passer le temps pour le voir.",
        b: "À 48 s, ils clignotent bien ensemble, mais ils l'ont déjà fait avant. Fais passer le temps pour trouver la première fois.",
        c: "14 n'est ni dans la table de 6, ni dans celle de 8. Fais passer le temps pour trouver la première fois où ils se retrouvent.",
      },
    },
    gestes: [
      {
        bouton: "Faire passer le temps",
        figure: ardoise({ mode: "phares" }, { nom: "le temps", alt: "Les deux lignes. À 24 secondes, les deux phares ont un point jaune : ensemble." }),
        texte: "Traîne le temps : le phare A clignote à 6, 12, 18, 24 s, le phare B à 8, 16, 24 s. À 24 s, ensemble ! 24 est le plus petit multiple commun de 6 et de 8, leur PPCM. 48 marche aussi, mais plus tard.",
      },
      {
        bouton: "Changer de phares",
        figure: ardoise({ mode: "phares" }, { nom: "le temps", reglages: [RYTHMES], alt: "Les lignes de temps, avec un réglage : 6 et 8 s, 4 et 6 s, 9 et 12 s." }),
        texte: "4 et 6 s : ensemble toutes les 12 s. 9 et 12 s : toutes les 36 s. Le PPCM, c'est le produit divisé par le PGCD : 6 × 8 = 48, divisé par 2, ce que 6 et 8 ont en commun, donne 24.",
      },
    ],
    aRefaire: "À deux : l'un tape dans ses mains tous les 3 temps, l'autre tous les 4, pendant que vous comptez les temps à voix haute. À quel temps tapez-vous ensemble pour la première fois ? Et la deuxième ?",
    defis: [
      {
        type: "atelier",
        consigne: "Avec des phares de 9 s et 12 s, trouve leur premier clignotement commun. Lâche le curseur dessus.",
        figure: ardoise({ mode: "phares", rythmes: 912 }, { nom: "le temps", objectif: { corps: "g", mode: "arreter", mesure: [{ cle: "ensemble", min: 1 }, { cle: "t", max: 36 }] }, alt: "Les lignes de temps des phares de 9 et 12 secondes, et la glissière du temps." }),
        reussi: "Oui : 36 s. Les multiples de 9, 9, 18, 27, 36, et ceux de 12, 12, 24, 36, se rencontrent d'abord à 36.",
        rate: "Écris les multiples de 9 et de 12, et cherche le premier qui est dans les deux listes.",
      },
      {
        type: "nombre",
        consigne: "Un bus passe toutes les 10 minutes, un tramway toutes les 15 minutes. Ils partent ensemble à 8 h. Dans combien de minutes repartiront-ils ensemble ?",
        attendu: 30,
        unite: "minutes",
        reussi: "Oui : 30 est le premier multiple commun de 10 et de 15. Ils repartent ensemble à 8 h 30.",
        rate: "Cherche le premier nombre qui est à la fois dans la table de 10 et dans celle de 15.",
        indices: {
          "150": "150 est un multiple commun, mais pas le premier.",
          "25": "On n'additionne pas : on cherche un multiple commun.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Le PPCM de 5 et de 10, c'est…",
        reponses: [
          { id: "a", texte: "50 : 5 × 10" },
          { id: "b", texte: "10" },
          { id: "c", texte: "5" },
        ],
        bonne: "b",
        relectures: {
          a: "50 est un multiple commun, mais 10 en est déjà un : 10 est dans la table de 5. Le PPCM est 10.",
          b: "Oui : 10 est lui-même un multiple de 5. Quand un nombre divise l'autre, le PPCM est le plus grand des deux.",
          c: "5 n'est pas un multiple de 10. Le plus petit multiple commun est 10.",
        },
      },
    ],
    mots: [
      { mot: "Un multiple commun", texte: "Un nombre qui est dans la table des deux : 24, 48, 72 pour 6 et 8." },
      { mot: "Le PPCM", texte: "Le plus petit multiple commun : 24 pour 6 et 8. C'est là que les phares se retrouvent." },
      { mot: "PGCD et PPCM", texte: "Leur produit est celui des deux nombres : 2 × 24 = 48 = 6 × 8." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques8: {
    accroche: [
      "7 + 5 = 12, 3 + 9 = 12, 11 + 1 = 12 : deux impairs ajoutés donnent un pair.",
      "Cent essais réussis ne prouvent pourtant rien : le cent-unième pourrait rater.",
      "Comment en être sûr, pour tous les nombres à la fois ?",
    ],
    figure: ardoise({ mode: "impairs" }, { x: 120, nom: "le premier nombre", alt: "Deux nombres dessinés en paires de points : 7 en bleu, 5 en jaune ; un point reste seul au bout de chaque nombre. Une glissière choisit le premier nombre impair." }),
    pari: {
      reponses: [
        { id: "a", texte: "Avec une raison qui marche pour tous" },
        { id: "b", texte: "En essayant jusqu'à mille" },
        { id: "c", texte: "On ne peut jamais en être sûr" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : une raison qui marche pour tous les nombres à la fois, c'est une démonstration. Range les nombres en paires pour la trouver.",
        b: "Mille essais, c'est mieux que cent, mais le mille-unième pourrait rater. Il faut une raison qui marche pour tous. Range les nombres en paires.",
        c: "On peut, avec une raison qui marche pour tous les nombres. Range-les en paires de points pour la trouver.",
      },
    },
    gestes: [
      {
        bouton: "Mettre en paires",
        figure: ardoise({ mode: "impairs" }, { x: 120, nom: "le premier nombre", alt: "Les deux nombres en paires de points ; les deux points seuls vont ensemble." }),
        texte: "Range chaque nombre en paires de points : un impair, ce sont des paires et un point seul. Deux impairs ensemble : les deux points seuls forment une paire, et tout est en paires. C'est vrai quels que soient les nombres.",
      },
      {
        bouton: "L'écrire avec des lettres",
        figure: ardoise({ mode: "impairs" }, { x: 120, nom: "le premier nombre", alt: "Les mêmes points ; chaque impair s'écrit 2 fois un nombre, plus 1." }),
        texte: "Un impair s'écrit 2k + 1, un autre 2m + 1. Leur somme : 2k + 2m + 2 = 2(k + m + 1), un multiple de 2, donc un pair, à tous les coups. Une écriture qui marche pour tous les nombres, c'est une démonstration.",
      },
      {
        bouton: "Ajouter un pair",
        figure: ardoise({ mode: "impairs" }, { x: 120, nom: "le premier nombre", reglages: [SECONDS], alt: "Les points, avec un réglage : le second nombre est 5, 9 ou 6." }),
        texte: "Un impair plus un pair : le point seul reste seul, la somme est impaire, 2k + 1 + 2m = 2(k + m) + 1. Et trois nombres qui se suivent, n, n + 1 et n + 2 : leur somme, 3n + 3, est toujours dans la table de 3.",
      },
    ],
    aRefaire: "Écris trois nombres entiers qui se suivent, et additionne-les. Recommence trois fois : que remarques-tu ? Écris-les ensuite n, n + 1 et n + 2, et additionne : pourquoi la somme est-elle toujours dans la table de 3 ?",
    defis: [
      {
        type: "atelier",
        consigne: "Ajoute 9 à un nombre impair pour obtenir 20. Lâche le curseur sur le bon nombre.",
        figure: ardoise({ mode: "impairs", second: 9 }, { x: 120, nom: "le premier nombre", objectif: { corps: "g", mode: "arreter", mesure: { cle: "somme", min: 20, max: 20 } }, alt: "Les paires de points du premier nombre et de 9, et la glissière." }),
        reussi: "Oui : 11 + 9 = 20. Deux impairs : les deux points seuls font une paire, la somme est paire.",
        rate: "20 − 9 = ? C'est le nombre impair cherché.",
      },
      {
        type: "nombre",
        consigne: "n, n + 1 et n + 2 sont trois nombres qui se suivent. Leur somme s'écrit 3n + ? Quel nombre ?",
        attendu: 3,
        reussi: "Oui : n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1). Toujours dans la table de 3.",
        rate: "Additionne les n entre eux, puis les nombres tout seuls : 1 et 2.",
        indices: {
          "2": "Il y a un 1 et un 2 : 1 + 2 = 3.",
          "0": "Les 1 et 2 ne disparaissent pas : ils s'ajoutent.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. n² + n + 41 est un nombre premier pour n = 0, 1, 2… et ainsi de suite jusqu'à 39. Est-ce vrai pour tous les nombres n ?",
        reponses: [
          { id: "a", texte: "Oui : quarante essais suffisent" },
          { id: "b", texte: "Non : pour n = 40, on trouve 41 × 41" },
          { id: "c", texte: "On ne pourra jamais le savoir" },
        ],
        bonne: "b",
        relectures: {
          a: "Quarante essais ne prouvent rien : pour n = 40, 1 600 + 40 + 41 = 1 681 = 41 × 41, pas premier.",
          b: "Oui : 40² + 40 + 41 = 1 681 = 41². Un seul contre-exemple suffit à montrer que la règle est fausse. Euler l'avait remarqué.",
          c: "On le sait : un seul contre-exemple suffit, et n = 40 en est un, 1 681 = 41 × 41.",
        },
      },
    ],
    mots: [
      { mot: "Pair et impair", texte: "Un pair s'écrit 2k, un impair 2k + 1 : des paires, et un point seul pour l'impair." },
      { mot: "Une démonstration", texte: "Un raisonnement qui marche pour tous les nombres à la fois, grâce aux lettres. Cent essais n'en sont pas une." },
      { mot: "Le contre-exemple", texte: "Un seul cas qui rate suffit à montrer qu'une règle est fausse : n² + n + 41 pour n = 40." },
    ],
  },
  briques9: {
    accroche: [
      "Le film dure 200 minutes. Il commence à 20 h 45.",
      "Tes parents ont dit : au lit avant minuit.",
      "Le film finira-t-il à temps ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 160],
      alt: "Un billet : le film, début 20 h 45, durée 200 minutes. À côté, une horloge à aiguilles qui marque neuf heures moins le quart.",
      svg: LE_BILLET,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui : 200 minutes, c'est 2 heures" },
        { id: "b", texte: "Non : il finit à 0 h 05" },
        { id: "c", texte: "Oui : il finit à 23 h 45" },
      ],
      bonne: "b",
      relectures: {
        a: "Une heure compte 60 minutes, pas 100. 200 minutes, ce sont 3 paquets de 60, et il reste 20 : 3 h 20 min. Le film finit à 0 h 05, cinq minutes après minuit.",
        b: "Gagné. 200 = 60 × 3 + 20 : le film dure 3 h 20 min. 20 h 45 + 3 h = 23 h 45, puis 20 minutes de plus : 0 h 05.",
        c: "Tu as compté 3 heures, mais oublié les 20 minutes du reste : 200 = 60 × 3 + 20. 23 h 45 + 20 min = 0 h 05. Raté de cinq minutes.",
      },
    },
    gestes: [
      {
        bouton: "Faire des paquets de 60",
        figure: {
          type: "dessin",
          vue: [320, 160],
          alt: "Une bande de 200 minutes, coupée en trois paquets d'une heure, bleu, jaune, bleu, et un petit morceau rouge de 20 minutes. Dessous : 200 = 60 × 3 + 20.",
          svg: PAQUETS_DE_SOIXANTE,
        },
        texte: "Une heure, ce sont 60 minutes. Dans 200 minutes, on fait des paquets de 60 : trois paquets, 180 minutes, et il reste 20 minutes. 200 = 60 × 3 + 20 : le film dure 3 h 20 min.",
      },
      {
        bouton: "Poser la division",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "La division posée de 200 par 60 : le quotient est 3, les heures ; 200 moins 180 laisse un reste de 20, les minutes.",
          svg: LA_DIVISION_DES_MINUTES,
        },
        texte: "C'est une division euclidienne : 200 = 60 × 3 + 20, avec un reste plus petit que le diviseur, 20 < 60. Le quotient compte les heures, le reste les minutes. Si le reste dépassait 60, on aurait pu faire une heure de plus.",
      },
      {
        bouton: "Avancer l'horloge",
        figure: {
          type: "film",
          vue: [320, 180],
          duree: 6000,
          images: [0, 1, 2, 3].map(imageDuFilm),
          legendes: ["Début : 20 h 45", "3 heures plus tard : 23 h 45", "15 minutes : minuit", "5 minutes de plus : 0 h 05"],
          alt: "Une horloge à aiguilles : 20 h 45, puis 23 h 45 trois heures plus tard, puis minuit, puis minuit cinq.",
        },
        texte: "On ajoute d'abord les 3 heures : 23 h 45. Puis les 20 minutes : 15 jusqu'à minuit, et encore 5. Le film finit à 0 h 05. Avec les minutes, on change d'heure à 60, pas à 100.",
      },
    ],
    aRefaire: "Prends un programme de télévision ou les horaires d'un train, une feuille et un crayon. Choisis un film ou un trajet : convertis sa durée en heures et minutes en divisant par 60, puis calcule l'heure de la fin. Vérifie le jour venu.",
    defis: [
      {
        type: "choix",
        consigne: "Dans la division euclidienne de 47 par 5, quel est le reste ?",
        reponses: [
          { id: "a", texte: "2" },
          { id: "b", texte: "9" },
          { id: "c", texte: "7, le chiffre des unités" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : 47 = 5 × 9 + 2. Le quotient est 9, le reste 2, plus petit que 5.",
          b: "9 est le quotient : 5 × 9 = 45. Ce qui reste, 47 − 45 = 2, c'est le reste.",
          c: "Le reste n'est pas un chiffre de 47 : c'est ce qui reste après les paquets de 5. 5 × 9 = 45, il reste 2.",
        },
      },
      {
        type: "nombre",
        consigne: "On range 150 œufs dans des boîtes de 12. Combien de boîtes faut-il pour ranger tous les œufs ?",
        attendu: 13,
        tolerance: 0,
        unite: "boîtes",
        reussi: "Oui : 150 = 12 × 12 + 6. Douze boîtes pleines, et une treizième pour les 6 œufs du reste : 13 boîtes.",
        rate: "Cherche combien de paquets de 12 il y a dans 150, puis regarde ce qui reste : il faut bien le ranger aussi.",
        indices: {
          "12": "Avec 12 boîtes, on range 144 œufs. Il en reste 6, qui veulent une boîte de plus.",
          "12.5": "Une demi-boîte ne se ferme pas : les 6 œufs du reste prennent une boîte entière.",
          "6": "6 est le reste : ce sont les œufs de la dernière boîte. Combien de boîtes en tout ?",
          "1800": "Tu as multiplié 150 par 12. On cherche combien de paquets de 12 il y a dans 150.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une séance de cinéma dure 1,5 h. Combien de minutes ?",
        reponses: [
          { id: "a", texte: "150 minutes" },
          { id: "b", texte: "105 minutes" },
          { id: "c", texte: "90 minutes" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est le piège : une heure n'a pas 100 minutes. 1,5 h, c'est une heure et une demi-heure : 60 + 30 = 90 minutes.",
          b: "Le 5 de 1,5 ne compte pas des minutes : ce sont 5 dixièmes d'heure, une demi-heure. 1,5 h = 60 + 30 = 90 minutes.",
          c: "Oui. 1,5 h, c'est une heure et demie : 60 minutes et 30 minutes, 90 minutes en tout. Et pas 1 h 50.",
        },
      },
    ],
    mots: [
      { mot: "La division euclidienne", texte: "Diviser a par b, c'est trouver q et r tels que a = b × q + r, avec un reste r plus petit que b. 200 = 60 × 3 + 20." },
      { mot: "Heures et minutes", texte: "Une heure compte 60 minutes, une minute 60 secondes : on change d'unité à 60, pas à 100. Pour convertir des minutes en heures, on divise par 60." },
      { mot: "Ce que dit le reste", texte: "Selon le problème, le reste se garde (les 20 minutes), demande une boîte de plus (les 6 œufs), ou se partage encore (en dixièmes, en tiers)." },
    ],
  },
};
