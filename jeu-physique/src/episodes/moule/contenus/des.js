/*
  ÎLE « LES DÉS » — LES FICHES DES ÉTAPES DU PRIMAIRE, DU COLLÈGE ET DE LA SECONDE
  ================================================================================
  Quatre étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    des1 « Possible, probable, certain » : dire si une chose peut arriver ;
    des2 « Le dé honnête »               : donner la chance de chaque face ;
    des3 « Mille lancers »               : voir le hasard se calmer ;
    des4 « Le sept gagne »               : compter les cas avec deux dés.
  Et deux étapes du collège (6 décembre 2026, le prototype des fiches du collège, MOULE.md § 8) :
    des5 « L'arbre des possibles »       : dessiner un arbre et multiplier le long des branches ;
    des6 « La pièce sans mémoire »       : reconnaître deux événements indépendants.

  Et une étape de la seconde (9 décembre 2026), jouée dans l'ATELIER DU HASARD (les six faces
  d'un dé rangées dans deux ronds, src/ateliers/mondes/hasard.js) :
    des11 « Ou bien, et aussi »          : la réunion, l'intersection, le contraire.

  Et une étape du collège ajoutée au bout de l'île (14 décembre 2026), pour la 4e :
    des12 « Gagner, c'est ne pas perdre » : la probabilité de l'événement contraire.

  Le fil de l'île : on parie d'abord, on regarde ensuite. Un sac de billes, un dé, puis
  deux dés : le hasard a des règles, et elles se trouvent en comptant les cas. Au collège,
  on compte les cas avec un arbre, et on apprend que la pièce ne se souvient de rien.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseurDeLAlgebre } from "../../../ateliers/mondes/algebre-et-hasard.js";
import { departDuCurseur as departDesFaces } from "../../../ateliers/mondes/hasard.js";

// L'ATELIER DU HASARD (la seconde) : les six faces et les deux événements, la glissière des faces.
// « depart » : la valeur où le curseur part ; departDesFaces (dans hasard.js) la place dans la vue.
function auxFaces(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departDesFaces(donnee, depart);
  const nom = { evenements: "la face" }[donnee.mode];
  const figure = { type: "atelier", monde: "hasard", vue: [320, 280], hasard: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const L_EVENEMENT = { cle: "evenement", nom: "L'événement" };

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;

// Une face de dé : un carré de côté « cote », posé en (x, y), avec ses points.
function faceDeDe(x, y, cote, valeur, classe = "c") {
  const quart = cote / 4;
  const places = {
    1: [[2, 2]],
    2: [[1, 1], [3, 3]],
    3: [[1, 1], [2, 2], [3, 3]],
    4: [[1, 1], [3, 1], [1, 3], [3, 3]],
    5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]],
    6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]],
  }[valeur];
  const points = places.map(([i, j]) => `<circle class="e" cx="${n(x + i * quart)}" cy="${n(y + j * quart)}" r="${n(cote / 10)}"/>`).join("");
  return `<rect class="${classe}" x="${x}" y="${y}" width="${cote}" height="${cote}" rx="${n(cote / 6)}"/>` + points;
}

// Une rangée de faces de dé, de gauche à droite.
function rangeeDeDes(valeurs, cote, ecart, x0, y0) {
  return valeurs.map((valeur, rang) => faceDeDe(x0 + rang * (cote + ecart), y0, cote, valeur)).join("");
}

// Une roue de loterie, partagée en parts égales : chaque part a sa classe, et parfois un texte.
// Une aiguille noire, en haut, montre la part gagnante.
function roue(parts, alt) {
  const cx = 120, cy = 100, r = 62;
  const pas = (2 * Math.PI) / parts.length;
  const point = (angle, rayon) => [n(cx + rayon * Math.cos(angle)), n(cy + rayon * Math.sin(angle))];
  let svg = "";
  parts.forEach((part, rang) => {
    const debut = -Math.PI / 2 - pas / 2 + rang * pas;
    const [x0, y0] = point(debut, r);
    const [x1, y1] = point(debut + pas, r);
    svg += `<path class="${part.classe}" d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z"/>`;
    if (part.texte) {
      const [tx, ty] = point(debut + pas / 2, r * 0.68);
      svg += `<text class="gras" x="${tx}" y="${n(ty + 4.5)}" text-anchor="middle">${part.texte}</text>`;
    }
  });
  svg += `<polygon class="e" points="${cx - 8},16 ${cx + 8},16 ${cx},40"/>`;
  return { type: "dessin", vue: [240, 172], alt, svg };
}

// Les barres d'un dé : combien de fois chaque face est sortie.
function barresDuDe(valeurs, alt, unite) {
  return { type: "barres", barres: valeurs.map((valeur, rang) => ({ nom: "le " + (rang + 1), valeur })), unite, alt };
}

// Le tableau des deux dés : le rouge en ligne, le bleu en colonne, le total dans chaque case.
// « couleur » dit la classe d'une case d'après son total.
function tableauDesTotaux(couleur = () => "c", alt = "Un tableau à double entrée : le dé rouge de 1 à 6 en ligne, le dé bleu de 1 à 6 en colonne, et dans chacune des 36 cases le total des deux dés.") {
  const zones = [{ x: 0, y: 6, largeur: 1, hauteur: 1, classe: "gris", texte: "+" }];
  for (let rouge = 1; rouge <= 6; rouge++) {
    zones.push({ x: rouge, y: 6, largeur: 1, hauteur: 1, classe: "bleu", texte: String(rouge) });
    zones.push({ x: 0, y: 6 - rouge, largeur: 1, hauteur: 1, classe: "rouge", texte: String(rouge) });
    for (let bleu = 1; bleu <= 6; bleu++) {
      zones.push({ x: bleu, y: 6 - rouge, largeur: 1, hauteur: 1, classe: couleur(rouge + bleu), texte: String(rouge + bleu) });
    }
  }
  return { type: "grille", colonnes: 7, lignes: 7, quadrillage: false, zones, alt };
}

// La colline des totaux : pour chaque total de 2 à 12, le nombre de cases qui le donnent.
function collineDesTotaux() {
  let svg = `<line class="t" x1="8" y1="130" x2="312" y2="130"/>`;
  for (let total = 2; total <= 12; total++) {
    const cases = 6 - Math.abs(total - 7);
    const x = 14 + (total - 2) * 27;
    const haut = 130 - cases * 16;
    svg += `<rect class="${total === 7 ? "p" : "q"}" x="${x}" y="${haut}" width="21" height="${cases * 16}"/>`;
    svg += `<text class="gras petit" x="${x + 10.5}" y="${haut - 5}" text-anchor="middle">${cases}</text>`;
    svg += `<text x="${x + 10.5}" y="146" text-anchor="middle">${total}</text>`;
  }
  svg += `<text class="petit doux" x="160" y="163" text-anchor="middle">le total des deux dés</text>`;
  return {
    type: "dessin",
    vue: [320, 172],
    alt: "Onze barres, pour les totaux de 2 à 12. Elles montent de 1 case pour le total 2 jusqu'à 6 cases pour le total 7, puis redescendent jusqu'à 1 case pour le total 12.",
    svg,
  };
}


// L'arbre des lancers d'une pièce : « niveaux » lancers, et à chaque nœud deux branches,
// P (pile) en haut, F (face) en bas. L'arbre se lit de gauche à droite.
//   chemin    : une suite de lettres ("PP") : les branches de ce chemin sont en rouge ;
//   surligner : les feuilles à marquer en jaune (["PPF", "PFP"]) ;
//   probas    : écrit ½ sur chaque branche ;
//   feuilles  : ce qui s'écrit à droite de chaque feuille, d'après son chemin, ou null.
function arbre(niveaux, { chemin = "", surligner = [], probas = false, feuilles = null, alt }) {
  const marge = 12, x0 = 16;
  const rang = niveaux === 3 ? 26 : 42;          // la hauteur d'une feuille
  const dx = niveaux === 3 ? 76 : 92;            // la largeur d'un lancer
  const nbFeuilles = 2 ** niveaux;
  const hauteur = nbFeuilles * rang + 2 * marge;
  const y = (k, i) => n(marge + (i + 0.5) * (nbFeuilles * rang) / 2 ** k);
  const lettres = (k, i) => (k === 0 ? "" : i.toString(2).padStart(k, "0").replace(/0/g, "P").replace(/1/g, "F"));
  let svg = `<circle class="e" cx="${x0}" cy="${y(0, 0)}" r="4"/>`;
  for (let k = 0; k < niveaux; k++) {
    for (let i = 0; i < 2 ** k; i++) {
      const xa = x0 + k * dx, ya = y(k, i), xb = xa + dx;
      for (const [b, lettre] of [[0, "P"], [1, "F"]]) {
        const yb = y(k + 1, 2 * i + b);
        const suite = lettres(k, i) + lettre;
        const dessus = chemin.startsWith(suite);
        svg += `<line class="${dessus ? "t t-rouge epais" : "t"}" x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}"/>`;
        // La lettre, près du départ de la branche, du côté extérieur ; ½, près de l'arrivée.
        const pente = (yb - ya) / dx;
        const haut = lettre === "P";
        svg += `<text class="${dessus ? "gras rouge" : "gras"}" x="${xa + 16}" y="${n(ya + pente * 16 + (haut ? -5 : 14))}" text-anchor="middle">${lettre}</text>`;
        if (probas) svg += `<text class="petit doux" x="${xb - 18}" y="${n(yb - pente * 18 + (haut ? -4 : 13))}" text-anchor="middle">½</text>`;
        svg += `<circle class="${dessus ? "rouge" : "e"}" cx="${xb}" cy="${yb}" r="3"/>`;
      }
    }
  }
  if (feuilles !== null) {
    const xf = x0 + niveaux * dx + 9;
    for (let i = 0; i < nbFeuilles; i++) {
      const mot = lettres(niveaux, i);
      const yf = y(niveaux, i);
      if (surligner.includes(mot)) svg += `<rect class="jaune" x="${xf - 4}" y="${yf - 10}" width="${niveaux === 3 ? 62 : 52}" height="20" rx="5"/>`;
      svg += `<text class="gras" x="${xf}" y="${yf + 4.5}">${feuilles(mot)}</text>`;
    }
  }
  return { type: "dessin", vue: [niveaux === 3 ? 320 : 300, hauteur], alt, svg };
}

// Une rangée de pièces : chaque lettre donne une face (P ou F), et « ? » une pièce à lancer.
function piecesLancees(lettres, legende) {
  const cote = 34, ecart = 10, x0 = 14;
  let svg = "";
  lettres.split("").forEach((lettre, rang) => {
    const cx = x0 + cote / 2 + rang * (cote + ecart);
    svg += `<circle class="${lettre === "?" ? "c" : "jaune"}" cx="${cx}" cy="30" r="${cote / 2}"/>`;
    svg += `<text class="${lettre === "?" ? "gras rouge" : "gras"}" x="${cx}" y="36" text-anchor="middle" font-size="17">${lettre}</text>`;
  });
  svg += `<text class="petit doux" x="150" y="76" text-anchor="middle">${legende}</text>`;
  return { type: "dessin", vue: [300, 86], svg, alt: "" };
}

// ---- La roue du jeu (des12, 14 décembre 2026) ------------------------------------------------
// Huit parts égales, la première en haut, sous l'aiguille, puis dans le sens des aiguilles d'une
// montre. Trois parts « perdu », d'un seul tenant, et cinq lots : deux « 1 point », un « 2 points »,
// un « 5 points », un « rejoue ». La légende, à droite, dit combien de parts a chaque sorte.
const PARTS_DE_LA_ROUE = ["jaune", "vert", "jaune", "gris", "gris", "gris", "bleu", "rouge"];
const LEGENDE_DE_LA_ROUE = [["gris", "perdu : 3 parts"], ["jaune", "1 point : 2 parts"], ["vert", "2 points : 1 part"], ["bleu", "5 points : 1 part"], ["rouge", "rejoue : 1 part"]];

// « eteindre » : "perdu" ou "lots", les parts à pâlir pour faire voir les autres (null : aucune).
function roueDuJeu(alt, eteindre = null) {
  const cx = 88, cy = 92, r = 68, pas = (2 * Math.PI) / 8;
  const point = (angle, rayon) => [n(cx + rayon * Math.cos(angle)), n(cy + rayon * Math.sin(angle))];
  let svg = "";
  PARTS_DE_LA_ROUE.forEach((classe, rang) => {
    const debut = -Math.PI / 2 - pas / 2 + rang * pas;
    const [x0, y0] = point(debut, r);
    const [x1, y1] = point(debut + pas, r);
    const pale = (eteindre === "perdu" && classe === "gris") || (eteindre === "lots" && classe !== "gris");
    svg += `<path class="${classe}"${pale ? ' opacity="0.25"' : ""} d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z"/>`;
  });
  svg += `<text class="gras" x="${cx}" y="${n(cy + r * 0.62 + 4.5)}" text-anchor="middle">perdu</text>`;
  svg += `<polygon class="e" points="${cx - 8},14 ${cx + 8},14 ${cx},34"/><circle class="c" cx="${cx}" cy="${cy}" r="6"/>`;
  LEGENDE_DE_LA_ROUE.forEach(([classe, texte], rang) => {
    const y = 30 + rang * 26;
    svg += `<rect class="${classe}" x="170" y="${y - 11}" width="14" height="14" rx="3"/><text x="190" y="${y}">${texte}</text>`;
  });
  return { type: "dessin", vue: [320, 172], alt, svg };
}

// Le sac du piège : cinq billes rouges, trois bleues, deux vertes.
function sacDeTroisCouleurs(alt) {
  const billes = [["rouge", 5], ["bleu", 3], ["vert", 2]].map(([classe, combien], rang) => {
    const y = 74 + rang * 26;
    return `<circle class="${classe}" cx="134" cy="${y}" r="9"/><text class="gras" x="150" y="${y + 5}">× ${combien}</text>`;
  }).join("");
  return {
    type: "dessin",
    vue: [300, 150],
    alt,
    svg: `<path class="q" d="M104 48L94 24Q150 38 206 24L196 48Z"/><path class="q" d="M104 48Q70 98 88 140Q150 154 212 140Q230 98 196 48Z"/><path class="t" d="M104 48Q150 58 196 48"/>` + billes,
  };
}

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
  des1: {
    accroche: [
      "Dans un sac, il y a 9 billes rouges et 1 seule bille bleue.",
      "Tu fermes les yeux et tu pioches une bille.",
      "Es-tu sûr de piocher une rouge ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "Un sac fermé, marqué d'un point d'interrogation. À gauche, une bille rouge et « × 9 ». À droite, une bille bleue et « × 1 ».",
      svg: `
        <path class="q" d="M104 58L94 34Q150 48 206 34L196 58Z"/>
        <path class="q" d="M104 58Q70 108 88 150Q150 164 212 150Q230 108 196 58Z"/>
        <path class="t" d="M104 58Q150 68 196 58"/>
        <text class="gras" x="150" y="122" text-anchor="middle" font-size="32">?</text>
        <circle class="rouge" cx="28" cy="100" r="10"/>
        <text class="gras" x="44" y="105">× 9</text>
        <circle class="bleu" cx="250" cy="100" r="10"/>
        <text class="gras" x="266" y="105">× 1</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui : il n'y a presque que des rouges" },
        { id: "b", texte: "Non : la bleue peut sortir, même si c'est rare" },
        { id: "c", texte: "Une chance sur deux : il y a deux couleurs" },
      ],
      bonne: "b",
      relectures: {
        a: "Presque que des rouges, c'est vrai : tu piocheras une rouge très souvent. Mais « très souvent » n'est pas « à tous les coups ». La bleue est dans le sac : elle peut sortir.",
        b: "Gagné. Tant que la bleue est dans le sac, elle peut sortir. La rouge est très attendue, mais elle n'est pas sûre.",
        c: "Deux couleurs, oui, mais pas autant de billes de chaque : neuf rouges contre une bleue. La rouge sort bien plus souvent que la bleue, sans être sûre pour autant.",
      },
    },
    gestes: [
      {
        bouton: "Vider le sac sur la table",
        figure: {
          type: "dessin",
          vue: [300, 84],
          alt: "Dix billes alignées : neuf rouges et une bleue, la septième.",
          svg:
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((rang) => `<circle class="${rang === 6 ? "bleu" : "rouge"}" cx="${24 + rang * 28}" cy="32" r="11"/>`).join("") +
            `<text x="150" y="70" text-anchor="middle">9 rouges, 1 bleue</text>`,
        },
        texte: "Dix billes en tout. Neuf sont rouges : en piochant, tu tomberas le plus souvent sur une rouge. Mais la bleue est bien là, au milieu des autres : elle peut sortir.",
      },
      {
        bouton: "Chercher une bille verte",
        figure: null,
        texte: "Pas une seule verte dans le sac : piocher une verte n'arrive jamais. Et piocher une bille, n'importe laquelle ? Ça arrive à tous les coups.",
      },
      {
        bouton: "Tout ranger sur une ligne",
        figure: {
          type: "dessin",
          vue: [320, 118],
          alt: "Une ligne qui va de « jamais » à « toujours ». La bille verte est tout à gauche, la bleue près de la gauche, la rouge près de la droite, et « une bille » tout à droite.",
          svg: `
            <text class="gras" x="14" y="24">jamais</text>
            <text class="doux" x="160" y="24" text-anchor="middle">parfois</text>
            <text class="gras" x="306" y="24" text-anchor="end">toujours</text>
            <line class="t epais" x1="30" y1="50" x2="290" y2="50"/>
            <circle class="vert" cx="30" cy="50" r="8"/>
            <circle class="bleu" cx="56" cy="50" r="8"/>
            <circle class="rouge" cx="264" cy="50" r="8"/>
            <circle class="e" cx="290" cy="50" r="8"/>
            <text class="petit" x="14" y="76">verte</text>
            <line class="t fin" x1="56" y1="60" x2="56" y2="84"/>
            <text class="petit" x="56" y="98" text-anchor="middle">bleue</text>
            <line class="t fin" x1="264" y1="60" x2="264" y2="84"/>
            <text class="petit" x="264" y="98" text-anchor="middle">rouge</text>
            <text class="petit" x="306" y="76" text-anchor="end">une bille</text>`,
        },
        texte: "À gauche, ce qui n'arrive jamais. À droite, ce qui arrive toujours. Entre les deux, ce qui peut arriver : la bleue rarement, la rouge souvent. Mais souvent, ce n'est pas toujours.",
      },
    ],
    aRefaire: "Mets dans un sac opaque neuf boutons d'une couleur et un seul d'une autre. Pioche sans regarder, note la couleur, remets le bouton, et recommence trente fois. Le bouton rare est-il sorti ?",
    defis: [
      {
        type: "choix",
        consigne: "Tu lances un dé ordinaire : ses six faces portent les nombres de 1 à 6. Peux-tu obtenir un 7 ?",
        reponses: [
          { id: "a", texte: "Oui, à tous les coups" },
          { id: "b", texte: "Oui, de temps en temps" },
          { id: "c", texte: "Non, jamais" },
        ],
        bonne: "c",
        relectures: {
          a: "Regarde les faces : 1, 2, 3, 4, 5, 6. Le 7 n'est écrit nulle part.",
          b: "Même en lançant mille fois, le 7 ne sortira pas : aucune face ne le porte.",
          c: "Oui. Aucune face ne porte de 7 : avec un seul dé, cela n'arrive jamais.",
        },
      },
      {
        type: "ranger",
        consigne: "Cette roue a 8 parts égales : 5 jaunes, 2 vertes, 1 rouge, et aucune bleue. Range ces résultats, de celui qui a le moins de chances d'arriver à celui qui en a le plus.",
        figure: roue(
          ["jaune", "vert", "jaune", "jaune", "rouge", "jaune", "vert", "jaune"].map((classe) => ({ classe })),
          "Une roue de loterie à huit parts égales : cinq jaunes, deux vertes, une rouge. Une aiguille noire, en haut, montre la part gagnante.",
        ),
        elements: [
          { id: "a", texte: "La roue s'arrête sur du jaune" },
          { id: "b", texte: "La roue s'arrête sur du bleu" },
          { id: "c", texte: "La roue s'arrête sur du vert" },
          { id: "d", texte: "La roue s'arrête sur du rouge" },
          { id: "e", texte: "La roue s'arrête sur une de ses 8 parts" },
        ],
        ordre: ["b", "d", "c", "a", "e"],
        reussi: "Oui. Le bleu n'arrive jamais. Le rouge arrive rarement (1 part sur 8), le vert un peu plus (2 parts), le jaune souvent (5 parts). Et la roue s'arrête toujours sur une de ses parts.",
        rate: "Compte les parts de chaque couleur : plus une couleur a de parts, plus elle a de chances. Cherche aussi ce qui n'arrive jamais, et ce qui arrive à tous les coups.",
      },
      {
        type: "cocher",
        consigne: "Le piège : coche seulement ce qui arrive à tous les coups, sans aucune exception.",
        elements: [
          { id: "a", texte: "Lancer un dé et obtenir un nombre plus petit que 7" },
          { id: "b", texte: "Piocher une rouge dans un sac de 99 rouges et 1 bleue" },
          { id: "c", texte: "Piocher une rouge dans un sac où toutes les billes sont rouges" },
          { id: "d", texte: "Obtenir au moins un 6 en lançant un dé vingt fois" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Avec 99 rouges sur 100, ou vingt lancers pour un seul 6, on a de très grandes chances… mais une exception reste possible. « Presque sûr » n'est pas « sûr ».",
        rate: "Pour chaque phrase, cherche une exception, même très rare. S'il en existe une seule, ce n'est pas « à tous les coups ».",
      },
    ],
    mots: [
      { mot: "Impossible", texte: "Un événement, c'est ce qui peut se passer quand on pioche ou qu'on lance. Il est impossible s'il n'arrive jamais : piocher une verte dans un sac sans verte." },
      { mot: "Certain", texte: "Un événement certain arrive toujours, sans aucune exception : piocher une bille dans un sac de billes." },
      { mot: "Possible, plus ou moins probable", texte: "Entre les deux, l'événement est possible. Il est très probable s'il arrive souvent (la rouge), peu probable s'il arrive rarement (la bleue)." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des2: {
    accroche: [
      "Aux petits chevaux, il faut un 6 pour sortir son pion.",
      "Tu as déjà lancé le dé huit fois : toujours pas de 6.",
      "Le 6 est-il plus difficile à obtenir que les autres faces ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 72],
      alt: "Huit faces de dé alignées, les huit lancers : 3, 1, 5, 2, 2, 4, 1, 5. Aucun 6.",
      svg: rangeeDeDes([3, 1, 5, 2, 2, 4, 1, 5], 30, 8, 12, 10) + `<text class="petit doux" x="160" y="60" text-anchor="middle">tes huit lancers</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui : le 6 sort moins souvent que les autres" },
        { id: "b", texte: "Ça dépend de la façon de lancer le dé" },
        { id: "c", texte: "Non : chaque face a la même chance" },
      ],
      bonne: "c",
      relectures: {
        a: "Beaucoup de joueurs le pensent, parce qu'ils attendent le 6 et pas les autres. Mais le dé ne fait aucune différence entre ses faces : le 6 a la même chance que le 1 ou le 4.",
        b: "Dès qu'un dé roule et rebondit, personne ne peut choisir la face qui s'arrêtera en haut. Quelle que soit la façon de lancer, les six faces gardent la même chance.",
        c: "Gagné. Les six faces ont la même chance. Huit lancers sans 6, cela n'a rien d'étrange : cela arrive presque une fois sur quatre.",
      },
    },
    gestes: [
      {
        bouton: "Regarder le dé de près",
        figure: {
          type: "dessin",
          vue: [320, 64],
          alt: "Les six faces d'un dé, de 1 à 6 points, toutes de la même taille.",
          svg: rangeeDeDes([1, 2, 3, 4, 5, 6], 40, 10, 15, 12),
        },
        texte: "Un dé bien fait est un cube : six faces de même forme et de même taille, sans côté plus lourd. Seuls les points changent. Rien ne pousse le dé à s'arrêter sur une face plutôt que sur une autre.",
      },
      {
        bouton: "Compter les chances",
        figure: barresDuDe([1, 1, 1, 1, 1, 1], "Six barres de la même hauteur, une par face du dé. Au-dessus de chacune : 1 sur 6.", "sur 6"),
        texte: "Six faces, toutes avec la même chance : une chance sur six pour chacune, à chaque lancer. Le 6 n'est pas plus rare que le 2. On le remarque plus, parce que c'est lui qu'on attend.",
      },
    ],
    aRefaire: "Lance un dé soixante fois et note chaque résultat par un bâton, dans un tableau à six colonnes. Le 6 est-il vraiment en retard sur les autres faces ?",
    defis: [
      {
        type: "nombre",
        consigne: "Cette roue est partagée en 8 parts égales, numérotées de 1 à 8. Tu as une chance sur combien de tomber sur le 5 ?",
        figure: roue(
          [1, 2, 3, 4, 5, 6, 7, 8].map((numero) => ({ classe: numero % 2 === 1 ? "q" : "c", texte: String(numero) })),
          "Une roue de loterie à huit parts égales, numérotées de 1 à 8. Une aiguille noire, en haut, montre la part gagnante.",
        ),
        attendu: 8,
        reussi: "Oui : huit parts égales, donc une chance sur huit pour chacune, le 5 comme les autres.",
        rate: "Compte les parts de la roue. Elles ont toutes la même taille : chacune a la même chance.",
        indices: {
          "5": "5, c'est le numéro que tu vises. La question est : une part parmi combien de parts égales ?",
          "6": "Une chance sur six, c'est pour un dé à six faces. Ici, compte les parts de la roue.",
          "1": "Une seule part te fait gagner, oui. Mais c'est une part parmi combien ?",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les objets dont tous les résultats ont la même chance de sortir.",
        elements: [
          { id: "a", texte: "Une pièce bien plate : pile ou face" },
          { id: "b", texte: "Une roue avec une grande part rouge et une petite part bleue" },
          { id: "c", texte: "Une roue coupée en 4 parts égales" },
          { id: "d", texte: "Un dé avec une boule de pâte à modeler collée sur une face" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Une grande part sort plus souvent qu'une petite, et un dé alourdi d'un côté ne roule plus comme les autres : leurs résultats n'ont pas tous la même chance.",
        rate: "Demande-toi, pour chaque objet : est-ce que quelque chose avantage un résultat ? Une part plus grande, un côté plus lourd…",
      },
      {
        type: "choix",
        consigne: "Lola lance un dé six fois : 2, 5, 5, 1, 3, 5. Trois fois le 5, et pas un seul 6. Son dé est-il truqué ?",
        reponses: [
          { id: "a", texte: "Oui : un dé honnête donne chaque face une fois en six lancers" },
          { id: "b", texte: "On ne peut pas le dire : six lancers, c'est trop peu" },
          { id: "c", texte: "Oui : il préfère le 5, cela se voit" },
        ],
        bonne: "b",
        relectures: {
          a: "« Une chance sur six » ne veut pas dire « une fois tous les six lancers ». En six lancers, il est même très rare de voir les six faces une fois chacune.",
          b: "Oui. Sur quelques lancers, le hasard fait des paquets et des trous, même avec un dé honnête. Pour juger un dé, il faut beaucoup de lancers.",
          c: "Trois 5 en six lancers, cela surprend, mais cela arrive avec un dé tout à fait honnête. Il faudrait lancer bien plus de fois pour savoir si le 5 sort vraiment trop.",
        },
      },
    ],
    mots: [
      { mot: "Dé équilibré", texte: "Un dé bien fait, ni déformé ni alourdi d'un côté. Aucune de ses six faces n'est avantagée." },
      { mot: "Une chance sur six", texte: "Six faces, toutes avec la même chance de sortir : chacune a une chance sur six, à chaque lancer." },
      { mot: "Équiprobables", texte: "Se dit de résultats qui ont tous la même chance. Les six faces d'un dé équilibré sont équiprobables." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des3: {
    accroche: [
      "Tu lances un dé 12 fois, et tu comptes combien de fois chaque face est sortie.",
      "Le 3 est sorti quatre fois, le 4 pas une seule fois : les barres sont très inégales.",
      "Si on lance ce dé 1 200 fois, les barres seront-elles encore aussi inégales ?",
    ],
    figure: barresDuDe([3, 1, 4, 0, 2, 2], "Six barres, une par face du dé, après 12 lancers : 3, 1, 4, 0, 2 et 2. La barre du 3 est la plus haute, celle du 4 est vide."),
    pari: {
      reponses: [
        { id: "a", texte: "Non : elles auront presque la même hauteur" },
        { id: "b", texte: "Non : exactement la même, 200 chacune" },
        { id: "c", texte: "Oui : avec le hasard, on ne peut rien prévoir" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Sur 1 200 lancers, chaque face sort environ 200 fois : les barres se ressemblent beaucoup, sans être tout à fait égales.",
        b: "Tu as la bonne idée : chaque face tourne autour de 200. Mais le hasard ne tombe presque jamais pile : il reste de petits écarts, quelques lancers de plus ici, quelques-uns de moins là.",
        c: "Sur un seul lancer, on ne peut rien prévoir, c'est vrai. Mais sur 1 200 lancers, le hasard se calme : chaque face sort environ une fois sur six.",
      },
    },
    gestes: [
      {
        bouton: "Lancer 120 fois",
        figure: barresDuDe([20, 18, 17, 26, 17, 22], "Six barres après 120 lancers : 20, 18, 17, 26, 17 et 22. Elles sont moins inégales qu'après 12 lancers."),
        texte: "Avec 120 lancers, on attend 20 pour chaque face. Les barres vont de 17 à 26 : elles se ressemblent déjà plus qu'avec 12 lancers, où une face n'était jamais sortie.",
      },
      {
        bouton: "Lancer 1 200 fois",
        figure: barresDuDe([190, 198, 204, 214, 183, 211], "Six barres après 1 200 lancers : 190, 198, 204, 214, 183 et 211. Elles ont presque la même hauteur."),
        texte: "Avec 1 200 lancers, chaque face sort environ 200 fois : un sixième des lancers. Les barres ont presque la même hauteur. Il reste de petits écarts, de 183 à 214 : le hasard se calme, il ne disparaît pas.",
      },
    ],
    aRefaire: "Lance un dé 12 fois et dessine tes six barres. Continue jusqu'à 120 lancers, en te faisant aider pour noter. Compare tes deux dessins.",
    defis: [
      {
        type: "nombre",
        consigne: "On lance 600 fois un dé équilibré. Autour de combien de fois le 4 devrait-il sortir ?",
        attendu: 100,
        unite: "fois",
        reussi: "Oui : un sixième de 600, c'est 100. Le 4 sortira environ 100 fois, peut-être 92, peut-être 108.",
        rate: "Chaque face prend environ un sixième des lancers. Partage 600 en six parts égales.",
        indices: {
          "600": "Le 4 ne sort pas à tous les coups : il partage les 600 lancers avec les cinq autres faces.",
          "150": "Tu as partagé en quatre. C'est le nombre de faces qui compte : il y en a six.",
        },
      },
      {
        type: "choix",
        consigne: "Une pièce équilibrée tombe sur pile une fois sur deux. Lequel de ces résultats serait vraiment étonnant ?",
        reponses: [
          { id: "a", texte: "7 fois pile sur 10 lancers" },
          { id: "b", texte: "498 fois pile sur 1 000 lancers" },
          { id: "c", texte: "700 fois pile sur 1 000 lancers" },
        ],
        bonne: "c",
        relectures: {
          a: "Sur 10 lancers, tout peut arriver : 7 fois pile n'a rien d'étonnant. Cherche plutôt un écart énorme sur beaucoup de lancers.",
          b: "498 sur 1 000, c'est presque la moitié : exactement ce qu'on attend d'une pièce équilibrée.",
          c: "Oui. Sur 1 000 lancers, la part de pile se rapproche de la moitié : environ 500. En trouver 700, ce serait le signe d'une pièce truquée.",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège : coche toutes les phrases vraies, pour un dé équilibré.",
        elements: [
          { id: "a", texte: "En 6 lancers, on voit forcément chaque face une fois" },
          { id: "b", texte: "En 6 000 lancers, chaque face sort à peu près 1 000 fois" },
          { id: "c", texte: "En 6 000 lancers, chaque face sort exactement 1 000 fois" },
          { id: "d", texte: "En 12 lancers, une face peut ne jamais sortir" },
        ],
        bonnes: ["b", "d"],
        reussi: "Oui. Sur peu de lancers, tout peut arriver. Sur beaucoup, la part de chaque face se rapproche d'un sixième : « à peu près », jamais « exactement » ni « forcément ».",
        rate: "Méfie-toi des mots « forcément » et « exactement » : le hasard ne promet rien d'aussi précis. Il promet seulement « à peu près », quand les lancers sont très nombreux.",
      },
    ],
    mots: [
      { mot: "La part d'une face", texte: "Le nombre de fois où elle est sortie, comparé au nombre de lancers. 200 fois sur 1 200, c'est un sixième. On l'appelle aussi sa fréquence." },
      { mot: "Peu de lancers", texte: "Sur quelques lancers, tout peut arriver : une face sort quatre fois, une autre jamais." },
      { mot: "Beaucoup de lancers", texte: "La part de chaque face se rapproche de sa chance : un sixième pour chaque face du dé. Elle s'en approche, sans tomber pile dessus." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des4: {
    accroche: [
      "On lance deux dés, un rouge et un bleu, et on additionne leurs points. Ici : 2 + 4 = 6.",
      "Avant chaque lancer, chaque joueur parie sur un total, de 2 à 12.",
      "Sur quel total vaut-il mieux parier ?",
    ],
    figure: {
      type: "dessin",
      vue: [280, 100],
      alt: "Un dé rouge qui montre 2, un signe plus, un dé bleu qui montre 4, et le total : 6.",
      svg:
        faceDeDe(24, 20, 60, 2, "rouge") +
        `<text class="gras" x="109" y="60" text-anchor="middle" font-size="26">+</text>` +
        faceDeDe(134, 20, 60, 4, "bleu") +
        `<text class="gras" x="208" y="60" font-size="26">= 6</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Peu importe : tous les totaux ont la même chance" },
        { id: "b", texte: "Sur le 7" },
        { id: "c", texte: "Sur le 12 : c'est le plus grand total" },
      ],
      bonne: "b",
      relectures: {
        a: "Chaque face d'un dé a la même chance, c'est vrai. Mais les totaux, non : certains peuvent se faire de plusieurs façons, d'autres d'une seule. Le 7 est celui qui en a le plus.",
        b: "Gagné. Le 7 peut se faire de six façons : c'est le total qui sort le plus souvent.",
        c: "Le 12 est le plus grand, mais aussi l'un des plus rares : il faut un 6 sur chaque dé, et rien d'autre. Le 7, lui, se fait de six façons.",
      },
    },
    gestes: [
      {
        bouton: "Écrire tous les résultats",
        figure: tableauDesTotaux(),
        texte: "Le dé rouge peut faire 6 nombres, le bleu aussi : 6 × 6 = 36 cases. Ce sont les 36 résultats possibles, et ils ont tous la même chance. Dans chaque case, on lit le total des deux dés.",
      },
      {
        bouton: "Colorier les 7",
        figure: tableauDesTotaux((total) => (total === 7 ? "jaune" : "c"), "Le tableau des deux dés. Les six cases qui valent 7 sont coloriées : elles forment une diagonale.",),
        texte: "Six cases donnent 7 : 1 + 6, 2 + 5, 3 + 4, 4 + 3, 5 + 2 et 6 + 1. Six cases sur 36, c'est une fois sur six.",
      },
      {
        bouton: "Compter les cases de chaque total",
        figure: collineDesTotaux(),
        texte: "Le 2 et le 12 n'ont qu'une case chacun : 1 + 1 et 6 + 6. Plus on va vers le milieu, plus il y a de façons. Le 7 est en haut de la colline : c'est le total le plus fréquent.",
      },
    ],
    aRefaire: "Lance deux dés cinquante fois et note chaque total par un bâton. Quel total a le plus de bâtons : le 7, ou l'un de ses voisins ?",
    defis: [
      {
        type: "nombre",
        consigne: "Regarde le tableau des deux dés. Combien de cases donnent un total de 4 ?",
        figure: tableauDesTotaux(),
        attendu: 3,
        unite: "cases",
        reussi: "Oui, trois cases : 1 + 3, 2 + 2 et 3 + 1. Le rouge fait 1 et le bleu 3, ou bien l'inverse : ce sont deux cases différentes.",
        rate: "Cherche tous les 4 écrits dans le tableau, ligne par ligne.",
        indices: {
          "2": "Tu as trouvé 1 + 3 et 2 + 2. Mais « rouge 3, bleu 1 » est une autre case que « rouge 1, bleu 3 ».",
          "4": "4 est le total cherché. On demande combien de cases le portent : compte-les dans le tableau.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces totaux, du plus rare au plus fréquent. Aide-toi du tableau.",
        figure: tableauDesTotaux(),
        elements: [
          { id: "a", texte: "Un total de 7" },
          { id: "b", texte: "Un total de 2" },
          { id: "c", texte: "Un total de 5" },
          { id: "d", texte: "Un total de 10" },
        ],
        ordre: ["b", "d", "c", "a"],
        reussi: "Oui : le 2 a une seule case, le 10 en a trois, le 5 quatre et le 7 six.",
        rate: "Compte dans le tableau les cases de chaque total. Plus un total a de cases, plus il est fréquent.",
      },
      {
        type: "choix",
        consigne: "Sans le tableau, cette fois. Lequel sort le plus souvent : un total de 11 ou un total de 12 ?",
        reponses: [
          { id: "a", texte: "Pareil : une seule façon chacun, 5 + 6 et 6 + 6" },
          { id: "b", texte: "Le 12 : un double 6, c'est plus fort" },
          { id: "c", texte: "Le 11 : il a deux cases, le 12 une seule" },
        ],
        bonne: "c",
        relectures: {
          a: "5 + 6 compte deux fois : le rouge fait 5 et le bleu 6, ou bien le rouge fait 6 et le bleu 5. Pour le 12, il n'y a que 6 et 6.",
          b: "Un double 6 fait plaisir, mais il n'a qu'une case sur 36. Le 11 en a deux : rouge 5 et bleu 6, ou rouge 6 et bleu 5.",
          c: "Oui. Le 11 a deux cases (5 et 6, ou 6 et 5), le 12 une seule : le 11 sort deux fois plus souvent.",
        },
      },
    ],
    mots: [
      { mot: "36 résultats", texte: "Avec deux dés, chaque face du premier peut tomber avec chaque face du second : 6 × 6 = 36 résultats possibles, tous avec la même chance." },
      { mot: "Compter les cas", texte: "Pour connaître la chance d'un total, on compte les cases qui le donnent. « 5 et 6 » et « 6 et 5 » sont deux cases." },
      { mot: "Le 7", texte: "Six cases sur 36 donnent 7 : c'est le total le plus fréquent. Il sort une fois sur six." },
    ],
  },

  // =====================================================================================
  // LE COLLÈGE
  // =====================================================================================
  des5: {
    accroche: [
      "Tu lances une pièce trois fois de suite, et tu notes à chaque lancer : P pour pile, F pour face.",
      "À chaque lancer, le chemin se sépare en deux branches. À la fin, il y a plusieurs chemins possibles, comme PFP ou FFF.",
      "Sur combien de ces chemins vois-tu exactement deux fois pile ?",
    ],
    figure: {
      ...piecesLancees("???", "trois lancers, trois lettres à noter"),
      alt: "Trois pièces à lancer, marquées d'un point d'interrogation.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Sur un seul : pile, pile, face" },
        { id: "b", texte: "Sur trois chemins" },
        { id: "c", texte: "Sur la moitié des chemins" },
      ],
      bonne: "b",
      relectures: {
        a: "PPF en est un. Mais le face peut tomber au premier lancer, ou au deuxième : FPP et PFP ont eux aussi exactement deux piles. Cela fait trois chemins.",
        b: "Gagné. Le face peut arriver au premier, au deuxième ou au troisième lancer : FPP, PFP et PPF. Trois chemins sur les huit possibles.",
        c: "Il y a huit chemins en tout, et trois seulement portent exactement deux piles. C'est moins de la moitié : un peu plus d'un tiers.",
      },
    },
    gestes: [
      {
        bouton: "Dessiner un lancer, puis deux",
        figure: arbre(2, { probas: true, feuilles: (mot) => mot, alt: "Un arbre lu de gauche à droite : un point, deux branches P et F, puis chacune se sépare encore en P et F. Au bout, quatre feuilles : PP, PF, FP, FF. Chaque branche porte ½." }),
        texte: "Un lancer : deux branches, pile ou face, une chance sur deux chacune. On écrit ½ sur chaque branche. Un deuxième lancer : chaque branche se sépare encore en deux. Quatre feuilles, PP, PF, FP et FF, qui ont toutes la même chance.",
      },
      {
        bouton: "Multiplier le long d'un chemin",
        figure: arbre(2, { chemin: "PP", surligner: ["PF", "FP"], feuilles: (mot) => mot + "  ¼", alt: "Le même arbre. Le chemin P puis P est tracé en rouge. Chaque feuille porte ¼. Les feuilles PF et FP sont surlignées en jaune." }),
        texte: "Pour arriver à PP, il faut pile au premier lancer, puis pile au deuxième : la moitié de la moitié, ½ × ½ = ¼. Le long d'un chemin, on multiplie. Et exactement un pile ? Deux feuilles conviennent, PF et FP : ¼ + ¼ = ½. Entre plusieurs chemins, on additionne.",
      },
      {
        bouton: "Ajouter le troisième lancer",
        figure: arbre(3, { surligner: ["PPF", "PFP", "FPP"], feuilles: (mot) => mot + "  ⅛", alt: "L'arbre à trois lancers : huit feuilles, de PPP à FFF, chacune avec ⅛. Les trois feuilles PPF, PFP et FPP sont surlignées en jaune." }),
        texte: "Huit feuilles, chacune à ½ × ½ × ½ = ⅛. Trois d'entre elles ont exactement deux piles : PPF, PFP et FPP. Leur chance en tout : ⅛ + ⅛ + ⅛ = ⅜. Et les huit feuilles ensemble : 8 × ⅛ = 1. L'arbre est complet, il n'oublie aucun cas.",
      },
    ],
    aRefaire: "Lance une pièce trois fois de suite et note le chemin, par exemple PFP. Recommence 40 fois. Compte les chemins qui ont exactement deux piles : trois huitièmes de 40, cela fait 15. Tu devrais en trouver autour de 15.",
    defis: [
      {
        type: "nombre",
        consigne: "Tu lances une pièce quatre fois de suite. Combien de feuilles a l'arbre, c'est-à-dire combien de chemins différents sont possibles ?",
        attendu: 16,
        unite: "chemins",
        reussi: "Oui : 2 × 2 × 2 × 2 = 16. Chaque lancer double le nombre de chemins : 2, puis 4, puis 8, puis 16.",
        rate: "Compte les feuilles lancer après lancer : 2 après un lancer, 4 après deux, 8 après trois…",
        indices: {
          "8": "C'est le nombre de chemins pour trois lancers. Le quatrième lancer sépare encore chacun d'eux en deux.",
          "12": "Tu as ajouté 4 à 8. Mais un lancer n'ajoute pas des chemins : il double leur nombre.",
          "4": "Quatre, c'est le nombre de lancers. Chaque lancer sépare chaque chemin en deux : 2, puis 4, puis 8, puis 16.",
        },
      },
      {
        type: "choix",
        consigne: "Tu lances une pièce deux fois. Quelle est la probabilité d'obtenir face aux deux lancers ?",
        figure: arbre(2, { feuilles: (mot) => mot, alt: "L'arbre à deux lancers, avec ses quatre feuilles : PP, PF, FP, FF." }),
        reponses: [{ id: "a", texte: "½" }, { id: "b", texte: "¼" }, { id: "c", texte: "⅓" }],
        bonne: "b",
        relectures: {
          a: "½, c'est la chance d'un seul face. Pour en avoir deux de suite, on multiplie le long du chemin : ½ × ½ = ¼.",
          b: "Oui : face au premier lancer, puis face au deuxième, ½ × ½ = ¼. Une feuille sur quatre.",
          c: "Il n'y a pas trois résultats à égalité. « Un de chaque » se fait de deux façons, PF et FP : il compte double. Les quatre feuilles sont PP, PF, FP et FF, et FF est une sur quatre.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Tu lances une pièce deux fois. Quelle est la probabilité d'obtenir exactement un pile, ni zéro, ni deux ?",
        reponses: [
          { id: "a", texte: "¼ : c'est une feuille, pile puis face" },
          { id: "b", texte: "½ : deux feuilles sur quatre" },
          { id: "c", texte: "¾ : tout sauf deux faces" },
        ],
        bonne: "b",
        relectures: {
          a: "Pile puis face est une feuille, mais face puis pile en est une autre, et elle aussi a exactement un pile. ¼ + ¼ = ½.",
          b: "Oui. PF et FP conviennent toutes les deux : ¼ + ¼ = ½. Entre plusieurs chemins qui conviennent, on additionne.",
          c: "« Tout sauf deux faces », c'est PP, PF et FP : trois feuilles. Mais PP a deux piles, pas exactement un. Il reste PF et FP : ½.",
        },
      },
    ],
    mots: [
      { mot: "L'arbre", texte: "Un dessin où chaque lancer sépare le chemin en branches, une par résultat. Au bout, les feuilles : tous les résultats possibles de l'expérience entière." },
      { mot: "Multiplier, additionner", texte: "Le long d'un chemin, on multiplie les probabilités des branches : ½ × ½ = ¼. Entre plusieurs chemins qui conviennent, on additionne : ¼ + ¼ = ½." },
      { mot: "Les feuilles font 1", texte: "Toutes les feuilles ensemble font 1 : c'est tous les cas réunis. Si ton total ne fait pas 1, l'arbre a une branche de trop ou de moins." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des6: {
    accroche: [
      "La pièce vient de tomber cinq fois de suite sur pile.",
      "Ton voisin jure que face « doit sortir » au prochain lancer : « Ça fait cinq fois, c'est son tour ! »",
      "Au sixième lancer, face a-t-il plus de chances que pile ?",
    ],
    figure: {
      ...piecesLancees("PPPPP?", "cinq piles, et le sixième lancer"),
      alt: "Cinq pièces marquées P, pour pile, et une sixième marquée d'un point d'interrogation.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui : face est en retard, il doit rattraper" },
        { id: "b", texte: "Non : c'est pile qui est lancé, il a plus de chances" },
        { id: "c", texte: "Non : une chance sur deux, comme à chaque lancer" },
      ],
      bonne: "c",
      relectures: {
        a: "La pièce ne sait pas qu'elle a fait cinq piles. Rien en elle n'a changé : deux faces, le même poids. Au sixième lancer, face a une chance sur deux, pas plus. Il n'a aucun retard à rattraper.",
        b: "Une pièce n'a pas de forme du jour. Cinq piles de suite, c'est rare mais ça arrive, et ça ne change rien à la suite : le sixième lancer est un lancer comme les autres, une chance sur deux.",
        c: "Gagné. La pièce n'a pas de mémoire : chaque lancer repart de zéro, une chance sur deux pour face, une sur deux pour pile, quoi qu'il se soit passé avant.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la pièce",
        figure: null,
        texte: "Retourne la pièce : deux faces, le même métal, le même poids qu'avant les cinq lancers. Rien n'y est écrit. Ce qui décide du sixième lancer, c'est la main, la hauteur, les rebonds : pas ce que la pièce a fait avant.",
      },
      {
        bouton: "Simuler mille sixièmes lancers",
        figure: { type: "barres", barres: [{ nom: "pile", valeur: 503, classe: "p" }, { nom: "face", valeur: 497 }], unite: "fois", alt: "Deux barres presque égales : pile 503 fois, face 497 fois, sur mille sixièmes lancers." },
        texte: "Un ordinateur a simulé mille séries qui commencent par cinq piles, et a noté leur sixième lancer : 503 piles, 497 faces. À peu près moitié-moitié. Les cinq piles n'ont ni freiné pile, ni poussé face.",
      },
      {
        bouton: "Calculer la chance d'une série",
        figure: { type: "tableau", entetes: ["Série de dix lancers", "Sa chance"], lignes: [["PPPPPPPPPP", "1 sur 1 024"], ["PFPPFFPFFP", "1 sur 1 024"]], alt: "Un tableau : la série de dix piles et la série PFPPFFPFFP ont toutes deux une chance sur 1 024." },
        texte: "Chaque lancer est indépendant des autres : la chance d'une série précise, c'est ½ multiplié à chaque lancer. Dix lancers : ½ × ½ × … × ½, dix fois, soit 1 sur 1 024. Dix piles de suite, ou un mélange précis comme PFPPFFPFFP : exactement la même chance.",
      },
    ],
    aRefaire: "Lance une pièce et note les résultats jusqu'à voir trois fois la même face de suite. Note bien le lancer d'après, puis recommence vingt fois. Combien de fois la série a-t-elle continué ? Autour d'une fois sur deux.",
    defis: [
      {
        type: "choix",
        consigne: "Un dé équilibré vient de donner trois 6 de suite. Quelle est la chance d'un 6 au quatrième lancer ?",
        reponses: [
          { id: "a", texte: "Une chance sur six, comme toujours" },
          { id: "b", texte: "Moins d'une chance sur six : trois 6, ça suffit" },
          { id: "c", texte: "Plus d'une chance sur six : le dé est lancé" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Le dé n'a pas de mémoire : ses six faces ont toujours la même chance, quoi qu'il ait donné avant.",
          b: "Le dé ne tient pas les comptes. Trois 6 de suite ne lui retirent rien : au quatrième lancer, le 6 a une chance sur six, comme chaque face.",
          c: "Un dé n'est pas « lancé » comme un joueur en forme. Rien ne pousse la face 6 : une chance sur six, comme les cinq autres.",
        },
      },
      {
        type: "nombre",
        consigne: "Tu lances une pièce trois fois. La série PPP, trois piles de suite, a une chance sur combien ?",
        attendu: 8,
        reussi: "Oui : ½ × ½ × ½ = ⅛, une chance sur huit. Comme n'importe quelle série précise de trois lancers, PFP ou FFP par exemple.",
        rate: "Chaque lancer a une chance sur deux, et les lancers sont indépendants : multiplie, 2 × 2 × 2 chemins possibles.",
        indices: {
          "2": "Une chance sur deux, c'est pour un seul lancer. Il y en a trois : multiplie.",
          "6": "Tu as additionné 2 + 2 + 2. Chaque lancer multiplie par deux : 2 × 2 × 2.",
          "3": "Trois lancers, oui, mais chacun a deux résultats : 2 × 2 × 2 chemins.",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège : coche seulement les situations où le deuxième résultat ne dépend pas du premier.",
        elements: [
          { id: "a", texte: "Lancer une pièce, puis la relancer" },
          { id: "b", texte: "Piocher une bille, la garder, puis en piocher une autre" },
          { id: "c", texte: "Lancer un dé, puis lancer une pièce" },
          { id: "d", texte: "Tirer une carte, la remettre, mélanger, puis en tirer une" },
          { id: "e", texte: "Il pleut aujourd'hui, et il pleuvra ou non demain" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. Une bille gardée manque dans le sac pour la suite, et le temps de demain dépend de celui d'aujourd'hui. La pièce, le dé, la carte remise : chacun repart de zéro.",
        rate: "Pour chaque situation, demande-toi : le premier résultat change-t-il ce qui peut arriver au second ? Une bille gardée manque dans le sac pour la suite.",
      },
    ],
    mots: [
      { mot: "Indépendants", texte: "Deux événements sont indépendants quand le premier ne change pas la probabilité du second. Lancer une pièce deux fois : le second lancer ne sait rien du premier." },
      { mot: "Pas de mémoire", texte: "Après dix piles de suite, le onzième lancer a toujours une chance sur deux de donner face. Rien n'est « en retard », rien n'est « en forme »." },
      { mot: "La chance d'une série", texte: "Pour des lancers indépendants, on multiplie : dix lancers, ½ dix fois, soit 1 sur 1 024, que la série soit PPPPPPPPPP ou PFPPFFPFFP. Dans Pokémon, la 4 097e rencontre a la même chance d'être chromatique que la première." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des11: {
    accroche: [
      "On lance un dé. A : « le nombre est pair ». B : « le nombre est plus grand que 4 ».",
      "A réussit avec 3 faces sur 6, B avec 2 faces sur 6.",
      "Quelle est la probabilité d'obtenir A ou B ?",
    ],
    figure: auxFaces({ mode: "evenements", evenement: 1 }, { depart: 1, alt: "Un cadre pour les six faces du dé et deux ronds qui se chevauchent, A pour pair, B pour plus de 4. Une glissière choisit une face ; lâchée, elle se range dans sa zone." }),
    pari: {
      reponses: [
        { id: "a", texte: "5/6 : 3/6 + 2/6" },
        { id: "b", texte: "4/6 : la face 6 est à la fois dans A et dans B" },
        { id: "c", texte: "1/6 : seule la face 6 réussit les deux" },
      ],
      bonne: "b",
      relectures: {
        a: "3/6 + 2/6 compte deux fois la face 6, paire ET plus grande que 4. Les faces qui réussissent A ou B sont 2, 4, 5 et 6 : quatre, pas cinq. P(A ∪ B) = 3/6 + 2/6 − 1/6 = 4/6.",
        b: "Oui. Les faces 2, 4, 5 et 6 réussissent A ou B. Le 6 a été compté deux fois : on le retire une fois. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = 3/6 + 2/6 − 1/6 = 4/6.",
        c: "1/6, c'est « A et B » : la seule face paire et plus grande que 4, le 6. « A ou B » réussit dès que l'un des deux réussit : 2, 4, 5 et 6, soit 4/6.",
      },
    },
    gestes: [
      {
        bouton: "Ranger les faces",
        figure: auxFaces({ mode: "evenements", evenement: 1 }, { depart: 2, alt: "Les deux ronds dans le cadre des six faces ; chaque face lâchée prend sa place." }),
        texte: "Choisis une face et lâche-la : elle se range dans sa zone. Le 6 est pair et plus grand que 4 : il va là où les ronds se chevauchent. Le 1 et le 3 ne réussissent ni A ni B : ils restent dehors.",
      },
      {
        bouton: "« Ou », « et »",
        figure: auxFaces({ mode: "evenements", evenement: 1 }, { depart: 6, reglages: [L_EVENEMENT], alt: "Les deux ronds, avec un réglage qui colore un événement : A ∪ B, A ∩ B, le contraire de A, ou ni A ni B." }),
        texte: "A ∪ B, « A ou B », réussit si l'un des deux au moins réussit : 4 faces. A ∩ B, « A et B », si les deux réussissent ensemble : 1 face. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) : on retire ce qu'on a compté deux fois.",
      },
      {
        bouton: "Le contraire",
        figure: auxFaces({ mode: "evenements", evenement: 3 }, { depart: 1, reglages: [{ ...L_EVENEMENT, valeurs: [{ nom: "contraire de A", valeur: 3 }, { nom: "ni A ni B", valeur: 4 }, { nom: "A ∪ B", valeur: 1 }] }], alt: "Les deux ronds, et tout ce qui est hors de A coloré : le contraire de A." }),
        texte: "Le contraire de A, noté Ā, réussit quand A rate : les faces 1, 3 et 5. P(Ā) = 1 − P(A) = 1 − 3/6 = 3/6. Et « ni A ni B » est le contraire de A ∪ B : 1 − 4/6 = 2/6, les faces 1 et 3.",
      },
    ],
    aRefaire: "Lance un dé trente fois et note chaque résultat. Compte les lancers pairs, puis ceux au-dessus de 4, puis ceux qui sont l'un ou l'autre. Pourquoi le troisième compte est-il plus petit que la somme des deux premiers ?",
    defis: [
      {
        type: "atelier",
        consigne: "Range toutes les faces qui réussissent A ∪ B, et lis leur nombre.",
        figure: auxFaces({ mode: "evenements", evenement: 1 }, { depart: 1, objectif: { corps: "x", mesure: { cle: "trouves", min: 4 } }, alt: "Les deux ronds, la réunion A ∪ B colorée, et la glissière des six faces." }),
        reussi: "Oui : 2, 4, 5 et 6. Quatre faces sur six : P(A ∪ B) = 4/6, et pas 5/6. Le 6 n'est compté qu'une fois.",
        rate: "Lâche le curseur sur chaque face, l'une après l'autre : celles qui tombent dans la zone colorée comptent.",
      },
      {
        type: "nombre",
        consigne: "On lance un dé quatre fois. La probabilité de n'avoir aucun six vaut (5/6)⁴ ≈ 0,48. Quelle est la probabilité d'avoir au moins un six, au centième près ?",
        attendu: 0.52,
        tolerance: 0.005,
        reussi: "Oui : « au moins un six » est le contraire de « aucun six ». 1 − 0,48 = 0,52 : un peu plus d'une chance sur deux. Le chevalier de Méré gagnait à ce pari.",
        rate: "« Au moins un six » est le contraire de « aucun six » : 1 − 0,48.",
        indices: {
          "0.48": "0,48, c'est « aucun six ». Le contraire, « au moins un six », vaut 1 − 0,48 = 0,52.",
          "0.67": "4 × 1/6 ≈ 0,67 compte plusieurs fois les parties à deux six ou plus. Passe par le contraire : 1 − (5/6)⁴ ≈ 0,52.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un joueur raisonne : un six en un lancer, c'est 1/6 ; en six lancers, c'est 6 × 1/6 = 1. Un six est donc certain en six lancers. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : 6 × 1/6 = 1, c'est certain" },
          { id: "b", texte: "Non : on peut lancer six fois sans aucun six" },
          { id: "c", texte: "Oui, mais seulement avec un dé bien équilibré" },
        ],
        bonne: "b",
        relectures: {
          a: "On peut lancer six fois sans voir de six : ce n'est donc pas certain. Additionner 1/6 six fois compte plusieurs fois les parties à plusieurs six. Le contraire donne la vraie réponse : 1 − (5/6)⁶ ≈ 0,67.",
          b: "Oui. Aucun six en six lancers arrive avec la probabilité (5/6)⁶ ≈ 0,33. Au moins un six : 1 − 0,33 ≈ 0,67, pas 1. Additionner les 1/6 compte deux fois les parties à plusieurs six.",
          c: "Même parfait, le dé peut donner six lancers sans six : (5/6)⁶ ≈ 0,33. La probabilité d'au moins un six vaut 1 − 0,33 ≈ 0,67. L'addition compte plusieurs fois les parties à plusieurs six.",
        },
      },
    ],
    mots: [
      { mot: "La réunion et l'intersection", texte: "A ∪ B, « A ou B » : l'un des deux au moins se produit. A ∩ B, « A et B » : les deux se produisent ensemble." },
      { mot: "Compter sans doublon", texte: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B) : on retire ce qu'on a compté deux fois. Si A et B ne peuvent pas arriver ensemble, on additionne simplement." },
      { mot: "Le contraire", texte: "Ā se produit quand A ne se produit pas : P(Ā) = 1 − P(A). « Au moins un six » est le contraire de « aucun six »." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Ajoutée le 14 décembre 2026, au bout de l'île : l'événement contraire (la 4e).
  des12: {
    accroche: [
      "La roue du jeu est partagée en huit parts égales. Trois disent « perdu ».",
      "Les cinq autres donnent un lot : 1 point, 2 points, 5 points, ou « rejoue ».",
      "Quelle est la probabilité de gagner quelque chose au prochain tour ?",
    ],
    figure: roueDuJeu("Une roue de huit parts égales, une aiguille en haut. Trois parts grises d'un seul tenant disent « perdu ». La légende : perdu 3 parts, 1 point 2 parts, 2 points, 5 points et rejoue 1 part chacun."),
    pari: {
      reponses: [
        { id: "a", texte: "⅝ : cinq parts sur huit donnent un lot" },
        { id: "b", texte: "½ : on gagne ou on perd, une chance sur deux" },
        { id: "c", texte: "⅘ : quatre sortes de lots, une seule de perte" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les huit parts sont égales, et cinq donnent un lot : ⅝. On peut aussi compter dans l'autre sens : trois parts perdent, ⅜, et il reste 1 − ⅜ = ⅝.",
        b: "Gagner ou perdre, ce sont bien deux issues, mais elles n'ont pas autant de parts : cinq parts gagnent, trois perdent. Sur huit parts égales, gagner vaut ⅝, et perdre ⅜.",
        c: "On compte des parts égales, pas des sortes de cases : « 1 point » occupe deux parts, et « perdu » en occupe trois. Cinq parts sur huit donnent un lot : ⅝.",
      },
    },
    gestes: [
      {
        bouton: "Compter les lots",
        figure: roueDuJeu("La roue, les trois parts « perdu » pâlies : les cinq parts qui donnent un lot ressortent.", "perdu"),
        texte: "Les lots, un par un : deux parts « 1 point », une « 2 points », une « 5 points », une « rejoue ». 2 + 1 + 1 + 1 = 5 parts sur 8 : ⅝. Ça marche, mais il a fallu passer chaque lot en revue.",
      },
      {
        bouton: "Compter ce qui perd",
        figure: roueDuJeu("La roue, les cinq lots pâlis : les trois parts « perdu » ressortent, d'un seul tenant.", "lots"),
        texte: "Plus court : gagner un lot, c'est exactement ne pas perdre. Perdre tient sur 3 parts sur 8 : ⅜. Gagner vaut donc 1 − ⅜ = ⅝. Ces deux événements sont contraires : à chaque tour, l'un des deux arrive, jamais les deux.",
      },
      {
        bouton: "Simuler mille tours",
        // Mille tours simulés avec suiteAuHasard(2026) (src/ateliers/mondes/commun.js), la part
        // tirée au hasard parmi les huit : 387 « perdu », 613 lots.
        figure: { type: "barres", barres: [{ nom: "perdu", valeur: 387, classe: "gris" }, { nom: "un lot", valeur: 613 }], unite: "tours", alt: "Deux barres : 387 tours « perdu » et 613 tours avec un lot, sur mille tours simulés." },
        texte: "Un ordinateur a simulé mille tours de roue : 387 « perdu », 613 lots. La fréquence des lots, 0,613, tombe près de ⅝ = 0,625. Et 0,387 + 0,613 = 1 : les fréquences de deux contraires font toujours 1, comme leurs probabilités.",
      },
    ],
    aRefaire: "Lance cinquante fois le bouchon d'une bouteille en plastique et note à chaque fois s'il retombe ouverture en l'air. Calcule la fréquence de « ouverture en l'air », puis celle du contraire : leur somme fait 1. Les deux côtés n'ont pas autant de chances : seul le comptage le dit.",
    defis: [
      {
        type: "nombre",
        consigne: "Un dé est truqué : il donne 6 avec une probabilité de 0,4. Quelle est la probabilité de ne pas obtenir 6 ?",
        attendu: 0.6,
        reussi: "Oui : « ne pas obtenir 6 » est le contraire de « obtenir 6 » : 1 − 0,4 = 0,6. Inutile de connaître les chances des cinq autres faces.",
        rate: "Ne pas obtenir 6, c'est le contraire d'obtenir 6 : les deux probabilités font 1 à elles deux.",
        indices: {
          "0.4": "0,4, c'est la probabilité d'obtenir 6. Son contraire vaut ce qui manque pour aller jusqu'à 1 : 1 − 0,4.",
          "0.83": "⅚ ≈ 0,83 vaudrait pour un dé honnête. Celui-ci est truqué : le 6 sort avec la probabilité 0,4, le reste avec 1 − 0,4.",
          "0.5": "Obtenir 6 ou non, ce sont deux issues, mais pas autant de chances : 0,4 pour le 6. Le contraire vaut 1 − 0,4.",
        },
      },
      {
        type: "cocher",
        consigne: "On lance un dé. Coche les paires d'événements contraires.",
        elements: [
          { id: "a", texte: "« pair » et « impair »" },
          { id: "b", texte: "« faire 6 » et « faire 1 »" },
          { id: "c", texte: "« moins de 3 » et « au moins 3 »" },
          { id: "d", texte: "« plus de 3 » et « moins de 3 »" },
          { id: "e", texte: "« pair » et « premier »" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Deux événements sont contraires quand chaque face réussit l'un ou l'autre, jamais les deux. Le 3 n'est ni « plus de 3 » ni « moins de 3 » ; le 2 est à la fois pair et premier ; un 4 ne fait ni 6 ni 1.",
        rate: "Passe les six faces en revue : pour deux événements contraires, chaque face en réussit un, exactement un. Ni zéro, ni deux.",
      },
      {
        type: "choix",
        consigne: "Le piège. Un sac contient 5 billes rouges, 3 bleues et 2 vertes : une rouge a une chance sur deux. Ton voisin dit : « Bleue, c'est le contraire de rouge, donc une chance sur deux aussi. » A-t-il raison ?",
        figure: sacDeTroisCouleurs("Un sac de billes : cinq rouges, trois bleues, deux vertes."),
        reponses: [
          { id: "a", texte: "Oui : bleue, c'est le contraire de rouge" },
          { id: "b", texte: "Non : le contraire de « rouge », c'est « bleue ou verte »" },
          { id: "c", texte: "Non : une chance sur trois, une couleur sur trois" },
        ],
        bonne: "b",
        relectures: {
          a: "Le contraire de « rouge », c'est tout ce qui n'est pas rouge : les bleues et les vertes, 5 billes sur 10, une chance sur deux. La bleue seule n'a que 3 chances sur 10.",
          b: "Oui. « Pas rouge » rassemble les 3 bleues et les 2 vertes : 5 billes sur 10, ½. La bleue seule : 3 chances sur 10. Le contraire contient tout le reste, pas seulement un voisin.",
          c: "Les couleurs n'ont pas autant de billes : 5, 3 et 2. La bleue a 3 chances sur 10, pas une sur trois. Et le contraire de « rouge », c'est « bleue ou verte » : 5 sur 10.",
        },
      },
    ],
    mots: [
      { mot: "L'événement contraire", texte: "Il se produit exactement quand l'événement ne se produit pas. Gagner un lot et perdre sont contraires : à chaque tour, l'un des deux, jamais les deux." },
      { mot: "1 moins", texte: "La probabilité du contraire vaut 1 moins celle de l'événement : perdre ⅜, gagner 1 − ⅜ = ⅝. Souvent, compter le contraire est plus court." },
      { mot: "Tout le reste", texte: "Le contraire de « rouge » n'est pas « bleue » : c'est tout ce qui n'est pas rouge, ici « bleue ou verte »." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 7 (première, P3, 19 décembre 2026) : les probabilités conditionnelles, mode « portes » du monde du hasard.
  des7: {
    accroche: [
      "Trois portes fermées : un trésor derrière l'une, rien derrière les deux autres. Tu en choisis une.",
      "Le meneur du jeu, qui sait tout, ouvre une des deux autres : vide. Il te propose de changer.",
      "Tu gardes ta porte ou tu changes ?",
    ],
    figure: dansLAlgebre("hasard", { mode: "portes" }, { nom: "les parties", alt: "Trois portes fermées, en haut à gauche. Dessous, un repère vide pour la fréquence des parties gagnées, avec deux lignes violettes à ⅓ et à ⅔." }),
    pari: {
      reponses: [
        { id: "a", texte: "Je change : je gagne alors deux fois sur trois" },
        { id: "b", texte: "C'est pareil : il reste deux portes, une chance sur deux" },
        { id: "c", texte: "Je garde : le meneur cherche à me piéger" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Ta première porte a une chance sur trois d'être la bonne, et l'ouverture n'y change rien. Dans les deux autres cas, le trésor est derrière la porte restante : changer gagne avec la probabilité ⅔.",
        b: "Deux portes, mais pas deux chances égales. Ta porte avait ⅓, et le meneur ouvre toujours une porte vide : il ne t'apprend rien sur la tienne. Les ⅔ des deux autres portes se reportent sur celle qui reste.",
        c: "Le meneur n'a pas le choix : il ouvre toujours une porte vide, qui n'est pas la tienne. Garder gagne une fois sur trois, quand ton premier choix était bon. Changer gagne les deux autres fois : ⅔.",
      },
    },
    gestes: [
      {
        bouton: "Jouer en gardant",
        figure: dansLAlgebre("hasard", { mode: "portes" }, { nom: "les parties", alt: "Les trois portes de la dernière partie jouée, et la courbe de la fréquence des parties gagnées en gardant sa porte, de 0 à 300 parties." }),
        texte: "Avance le nombre de parties : le jeu les joue toutes en gardant la première porte. La fréquence des parties gagnées se rapproche de ⅓ : 33 sur 100, 100 sur 300. Garder, c'est gagner seulement quand le premier choix était bon.",
      },
      {
        bouton: "Jouer en changeant",
        figure: dansLAlgebre("hasard", { mode: "portes", strategie: 1 }, { nom: "les parties", reglages: [{ cle: "strategie", nom: "Ma façon", valeurs: [{ nom: "je change", valeur: 1 }, { nom: "je garde", valeur: 0 }] }], alt: "Les mêmes parties, avec un réglage : je change ou je garde. La courbe de la fréquence des parties gagnées." }),
        texte: "Les mêmes parties, en changeant de porte : 67 sur 100, 200 sur 300. Chaque partie perdue en gardant est gagnée en changeant, et inversement. Les deux fréquences font 1 à elles deux.",
      },
      {
        bouton: "L'arbre",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Un arbre lu de gauche à droite. Premier choix bon, ⅓ : changer perd. Premier choix mauvais, ⅔ : changer gagne. Le chemin du mauvais choix est en rouge.",
          svg: '<path class="t" d="M40 95L130 45"/><path class="t t-rouge epais" d="M40 95L130 145"/><path class="t" d="M150 45H220"/><path class="t t-rouge epais" d="M150 145H220"/>'
            + '<circle class="e" cx="40" cy="95" r="5"/>'
            + '<text class="petit" x="70" y="58">⅓</text><text class="petit rouge gras" x="70" y="140">⅔</text>'
            + '<text class="petit gras" x="140" y="38" text-anchor="middle">bon</text><text class="petit gras rouge" x="140" y="168" text-anchor="middle">mauvais</text>'
            + '<text class="petit" x="230" y="50">changer : perdu</text><text class="petit rouge gras" x="230" y="150">changer : gagné</text>'
            + '<text class="petit doux" x="185" y="38" text-anchor="middle">1</text><text class="petit doux" x="185" y="138" text-anchor="middle">1</text>',
        },
        texte: "Sachant que ton premier choix est le bon (⅓), changer perd. Sachant qu'il est mauvais (⅔), le meneur ouvre la seule porte vide qui reste, et changer gagne. P(gagner en changeant) = ⅔ × 1 = ⅔.",
      },
    ],
    aRefaire: "Joue avec trois cartes, dont un as, et quelqu'un qui fait le meneur : il regarde les cartes et retourne toujours une carte perdante. Fais vingt parties en gardant, vingt en changeant, et compte les as gagnés.",
    defis: [
      {
        type: "atelier",
        consigne: "En changeant de porte, joue au moins 200 parties, et lis la fréquence des parties gagnées.",
        figure: dansLAlgebre("hasard", { mode: "portes" }, { nom: "les parties", reglages: [{ cle: "strategie", nom: "Ma façon" }], objectif: { corps: "c", reglages: { strategie: 1 }, mesure: { cle: "parties", min: 200 } }, alt: "Les portes et la courbe des fréquences, avec le réglage je garde ou je change ; il s'ouvre sur je garde." }),
        reussi: "Oui : environ 0,66. Sur un grand nombre de parties, la fréquence se rapproche de la probabilité, ⅔. Une seule partie, elle, se gagne ou se perd.",
        rate: "Choisis « je change » dans le réglage, puis avance le nombre de parties jusqu'à 200 au moins.",
      },
      {
        type: "nombre",
        consigne: "Un test repère une maladie chez 90 % des malades. Une personne sur 100 est malade. Sur 1 000 personnes, combien sont malades et testées positives ?",
        attendu: 9,
        reussi: "Oui : 1 000 × 0,01 = 10 malades, et 90 % d'entre eux, 9, sont positifs. P(malade et positif) = P(malade) × P(positif sachant malade) = 0,01 × 0,9.",
        rate: "Prends d'abord les malades parmi les 1 000, puis 90 % d'entre eux : on multiplie le long des branches de l'arbre.",
        indices: {
          "10": "10, ce sont tous les malades. Le test n'en repère que 90 % : 0,9 × 10.",
          "900": "900, c'est 90 % des 1 000 personnes. Il faut d'abord garder les malades, 10, puis 90 % d'entre eux.",
          "90": "Les malades sont 1 sur 100 parmi 1 000 : 10, pas 100. Et 90 % de 10 font 9.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Ce test est aussi positif chez 5 % des bien portants. Ton test est positif. Un ami dit : « Il repère 90 % des malades, donc tu es malade à 90 %. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : le test est fiable à 90 %" },
          { id: "b", texte: "Non : parmi les positifs, la plupart sont bien portants" },
          { id: "c", texte: "Non : c'est 5 %, la part des faux positifs" },
        ],
        bonne: "b",
        relectures: {
          a: "90 %, c'est P(positif sachant malade). La question est l'inverse : P(malade sachant positif). Sur 1 000 personnes : 9 malades positifs, mais près de 50 bien portants positifs aussi. Seuls 9 positifs sur 58 sont malades.",
          b: "Oui. Sur 1 000 personnes : 10 malades, dont 9 positifs ; 990 bien portants, dont 5 %, près de 50, positifs. Sur environ 58 positifs, 9 sont malades : P(malade sachant positif) ≈ 0,15.",
          c: "5 %, c'est P(positif sachant bien portant). On cherche P(malade sachant positif) : sur 1 000 personnes, environ 58 positifs, dont 9 malades. Un peu plus de 15 %.",
        },
      },
    ],
    mots: [
      { mot: "Sachant que", texte: "P(B sachant A), notée P_A(B) : on ne regarde plus que les cas où A est arrivé. Sachant que le premier choix était mauvais, changer gagne à coup sûr." },
      { mot: "Multiplier le long des branches", texte: "P(A et B) = P(A) × P(B sachant A). Mauvais premier choix, ⅔, puis gagner en changeant, 1 : ⅔." },
      { mot: "Ne pas retourner", texte: "P(positif sachant malade) n'est pas P(malade sachant positif). La seconde dépend aussi de la part des malades." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 10 (première, P3, 19 décembre 2026) : l'espérance et l'écart-type, mode « gains » du monde du hasard.
  des10: {
    accroche: [
      "À la fête foraine, tu paies 1 € pour lancer un dé. Si le 6 sort, on te donne 5 €. Sinon, rien.",
      "Une partie, c'est de la chance.",
      "Mais après mille parties, qui s'est enrichi : toi ou le forain ?",
    ],
    figure: dansLAlgebre("hasard", { mode: "gains" }, { nom: "les parties", alt: "Un repère : en bas, le nombre de parties jusqu'à 1 000 ; en hauteur, ton gain total, de −250 € à +250 €. Rien n'est encore joué." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le forain : tu perds en moyenne 17 centimes par partie" },
        { id: "b", texte: "Toi : un 6 rapporte 5 €, bien plus que la mise" },
        { id: "c", texte: "Personne : c'est le hasard, tout s'équilibre" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Ton gain d'une partie vaut +4 € avec ⅙ et −1 € avec ⅚. En moyenne : 4 × ⅙ − 1 × ⅚ = −⅙ € ≈ −0,17 €. C'est l'espérance de ton gain. Sur mille parties, environ 167 € pour le forain.",
        b: "Le 6 rapporte 5 €, mais tu as déjà payé 1 € : ton gain est de 4 €, une fois sur six seulement. Les cinq autres fois, tu perds 1 €. En moyenne : 4 × ⅙ − 1 × ⅚ ≈ −0,17 € par partie.",
        c: "Le hasard ne s'équilibre pas en ta faveur : il suit les probabilités. Gagner 4 € une fois sur six, perdre 1 € cinq fois sur six : −⅙ € par partie en moyenne. Sur mille parties, environ −167 €.",
      },
    },
    gestes: [
      {
        bouton: "Jouer mille parties",
        figure: dansLAlgebre("hasard", { mode: "gains" }, { nom: "les parties", alt: "La courbe du gain total, partie après partie, et la droite violette de l'espérance, n fois −⅙ €." }),
        texte: "Avance le nombre de parties. Au début, ton gain saute dans tous les sens : un 6, et il remonte. Puis il suit la droite violette, n fois l'espérance : après mille parties, −160 €, tout près des −167 € prévus.",
      },
      {
        bouton: "Changer le lot",
        figure: dansLAlgebre("hasard", { mode: "gains", lot: 5 }, { nom: "les parties", reglages: [{ cle: "lot", nom: "Le lot" }], alt: "La courbe du gain et la droite de l'espérance, avec un réglage du lot : 5, 6 ou 7 €." }),
        texte: "Avec un lot de 6 €, l'espérance vaut 5 × ⅙ − 1 × ⅚ = 0 : le jeu est équitable. Avec 7 €, elle devient +⅙ € : c'est toi qui gagnes à la longue. Le forain choisit le lot pour que l'espérance reste négative pour toi.",
      },
      {
        bouton: "L'écart-type",
        figure: dansLAlgebre("hasard", { mode: "gains" }, { cran: 50, nom: "les parties", alt: "Mille parties jouées avec le lot de 5 € : la courbe du gain a fini près de la droite de l'espérance." }),
        texte: "L'espérance dit la moyenne ; l'écart-type dit de combien chaque partie s'en écarte. Ici σ ≈ 1,86 €, bien plus que 0,17 €. Une partie ne dit presque rien ; mille parties disent tout.",
      },
    ],
    aRefaire: "Avec un dé et des haricots secs pour pièces : paie un haricot par lancer, reçois-en cinq quand le 6 sort. Joue cinquante parties et compte ce qui te reste. Recommence en recevant six haricots pour le 6.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve le lot qui rend le jeu équitable : une espérance de gain nulle.",
        figure: dansLAlgebre("hasard", { mode: "gains" }, { nom: "les parties", reglages: [{ cle: "lot", nom: "Le lot" }], objectif: { corps: "c", mesure: { cle: "esperance", min: -0.001, max: 0.001 } }, alt: "La courbe du gain et la droite de l'espérance, avec le réglage du lot ; il s'ouvre sur 5 €." }),
        reussi: "Oui : avec un lot de 6 €, 5 × ⅙ − 1 × ⅚ = 0. À la longue, ni toi ni le forain ne gagnez : la courbe hésite autour de zéro.",
        rate: "Essaie les trois lots et lis l'espérance du compteur : elle doit valoir 0.",
      },
      {
        type: "nombre",
        consigne: "À un jeu, tu gagnes 10 € avec la probabilité 0,2, et tu perds 2 € sinon. Calcule l'espérance de ton gain.",
        attendu: 0.4,
        unite: "€",
        reussi: "Oui : 10 × 0,2 + (−2) × 0,8 = 2 − 1,6 = 0,4 €. Jeu favorable : en moyenne, 40 centimes gagnés par partie.",
        rate: "Multiplie chaque gain par sa probabilité, la perte comptée en négatif, puis ajoute.",
        indices: {
          "2": "2, c'est 10 × 0,2 seulement : il faut retirer ce qu'on perd, 2 × 0,8 = 1,6.",
          "8": "10 − 2 = 8 oublie les probabilités : chaque gain se pèse par sa chance.",
          "3.6": "2 + 1,6 ajoute la perte au lieu de la retirer : 2 − 1,6.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Le jeu au lot de 5 € a une espérance de −0,17 €. Un joueur se dit : « Je ne joue qu'une partie, donc je perdrai 17 centimes. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : l'espérance dit ce qu'on perd" },
          { id: "b", texte: "Non : en une partie, il gagne 4 € ou perd 1 €" },
          { id: "c", texte: "Non : il perdra 1 €, puisque le 6 est rare" },
        ],
        bonne: "b",
        relectures: {
          a: "−0,17 € n'arrive jamais en une partie : le gain vaut +4 € ou −1 €. L'espérance est la moyenne sur un grand nombre de parties, pas le résultat d'une seule.",
          b: "Oui. Une partie donne +4 € ou −1 €, jamais −0,17 €. L'espérance est ce que le gain moyen devient sur un grand nombre de parties. L'écart-type, 1,86 €, dit qu'une partie s'en écarte beaucoup.",
          c: "Le plus probable, oui, c'est −1 € (⅚). Mais il peut aussi gagner 4 €. Ni l'un ni l'autre ne vaut −0,17 € : l'espérance est une moyenne sur beaucoup de parties.",
        },
      },
    ],
    mots: [
      { mot: "L'espérance", texte: "La moyenne des gains, chacun pesé par sa probabilité : E(X) = x₁p₁ + x₂p₂ + … Sur beaucoup de parties, le gain moyen s'en approche." },
      { mot: "Équitable", texte: "Un jeu est équitable quand l'espérance du gain vaut 0. Négative, il ruine le joueur à la longue ; positive, l'organisateur." },
      { mot: "La variance et l'écart-type", texte: "V(X) = E((X − E(X))²) mesure la dispersion ; l'écart-type est σ = √V. Ici 1,86 € : une partie s'écarte beaucoup de la moyenne." },
    ],
  },
};
