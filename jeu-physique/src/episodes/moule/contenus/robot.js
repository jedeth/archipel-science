/*
  ÎLE « LE ROBOT » — LES FICHES DES ÉTAPES DU PRIMAIRE, DU COLLÈGE ET DE LA SECONDE
  ==================================================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    robot1 « La tartine »               : écrire des ordres sans trou ;
    robot2 « Encore, encore, encore »   : faire répéter le robot ;
    robot3 « Si le mur, alors tourne »  : faire choisir le robot ;
    robot4 « La boîte à étiquette »     : ranger une valeur dans une variable ;
    robot5 « Devine mon nombre »        : chercher en coupant en deux.
  Trois étapes du collège (14 décembre 2026), jouées par le moule avec des dessins seulement :
    robot6  « Ranger les cartes »          : le tri par insertion, le tri fusion ;
    robot7  « Zéro et un »                 : compter avec des lampes, l'octet ;
    robot8  « Si… alors… »                 : l'implication, sa réciproque, le contre-exemple.
  Et deux étapes de la seconde (8 décembre 2026), jouées dans l'ATELIER DE LA LOGIQUE
  (src/ateliers/mondes/logique.js) :
    robot11 « Dedans ou dehors »           : les ensembles, « et », « ou », le complémentaire ;
    robot12 « Pour tous, ou pour un seul » : « pour tout », « il existe », le contre-exemple.

  Et une étape de la seconde (14 décembre 2026), au bout de l'île, pour une notion qui n'avait pas
  d'étape, jouée dans le MONDE DE L'ARDOISE (src/ateliers/mondes/ardoise.js) :
    robot13 « Un cas, puis l'autre » : le raisonnement par disjonction des cas.

  Le fil de l'île : un robot fait exactement ce qui est écrit, rien de plus. On lui apprend
  donc, une idée à la fois, à suivre une liste, à recommencer, à choisir, à se souvenir, et
  enfin à chercher vite.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur } from "../../../ateliers/mondes/logique.js";

// La table de la cuisine (robot1) : le pain, le pot, le couteau, et la liste d'ordres dessous.
//   ouvert  : le couvercle est-il enlevé (posé sur la table) ?
//   couteau : "table" (posé à droite), "pot" (il bute sur le couvercle), "pain" (sur la tranche)
//   tartine : y a-t-il de la confiture sur le pain ?
//   ordres  : les lignes de la liste ; neuf : le rang de la ligne ajoutée, écrite en rouge
function cuisine({ ouvert = false, couteau = "table", tartine = false, ordres, neuf = -1 }, alt) {
  const couvercle = ouvert
    ? `<rect class="e" x="212" y="93" width="56" height="11" rx="3"/>`
    : `<rect class="e" x="145" y="46" width="56" height="11" rx="3"/>`;
  const lame = {
    table: `<rect class="gris" x="214" y="96" width="34" height="6" rx="3"/><rect class="e" x="246" y="95" width="24" height="8" rx="3"/>`,
    pot: `<rect class="gris" x="170" y="18" width="6" height="28" rx="3"/><rect class="e" x="169" y="4" width="8" height="16" rx="3"/>
      <path class="t t-rouge" d="M186 38l9-5M186 45h10"/><text class="gras rouge" x="204" y="38">Toc !</text>`,
    pain: `<rect class="gris" x="44" y="71" width="36" height="6" rx="3"/><rect class="e" x="78" y="70" width="24" height="8" rx="3"/>`,
  }[couteau];
  const lignes = ordres.map((ordre, rang) => `<text${rang === neuf ? ' class="gras rouge"' : ""} x="60" y="${142 + 18 * rang}">${rang + 1}. ${ordre}</text>`).join("");
  return {
    type: "dessin",
    vue: [300, 154 + 18 * ordres.length],
    alt,
    svg: `<line class="t epais" x1="20" y1="104" x2="280" y2="104"/>
      <rect class="q" x="36" y="88" width="70" height="16" rx="7"/>
      ${tartine ? '<rect class="rouge" x="40" y="82" width="62" height="7" rx="3"/>' : ""}
      <rect class="c" x="150" y="56" width="46" height="48" rx="5"/>
      <rect class="p" x="150" y="72" width="46" height="18"/>
      ${couvercle}
      ${lame}
      <text class="petit doux" x="71" y="120" text-anchor="middle">le pain</text>
      <text class="petit doux" x="173" y="120" text-anchor="middle">le pot</text>
      ${lignes}`,
  };
}
const TROIS_ORDRES = ["Prends le couteau.", "Plonge-le dans le pot.", "Étale sur le pain."];
const QUATRE_ORDRES = ["Prends le couteau.", "Ouvre le pot.", "Plonge le couteau dans le pot.", "Étale sur le pain."];

// Le quadrillage du robot traceur (robot2). Le carré a quatre côtés ; « faits » dit combien
// sont déjà tracés (les autres restent en pointillé). Le robot est en « ou », il regarde vers « cap ».
function piste(faits, ou, cap, alt, nom = false) {
  const cotes = [[[1, 4], [4, 4]], [[4, 4], [4, 1]], [[4, 1], [1, 1]], [[1, 1], [1, 4]]];
  const [x, y] = ou;
  return {
    type: "grille",
    colonnes: 6,
    lignes: 5,
    segments: [
      ...cotes.slice(faits).map(([de, a]) => ({ de, a, classe: "d" })),
      ...cotes.slice(0, faits).map(([de, a]) => ({ de, a, classe: "epais" })),
      { de: [x, y], a: [x + 0.8 * cap[0], y + 0.8 * cap[1]], classe: "t-bleu", fleche: true },
    ],
    points: [nom ? { x, y, classe: "rouge", texte: "robot" } : { x, y, classe: "rouge" }],
    alt,
  };
}

// La pièce du robot qui teste (robot3) : quatre cases libres de large, puis un mur épais de deux cases.
// Le robot est en « ou », il regarde vers « cap » ; « chemin » est la suite des points déjà parcourus.
function piece(ou, cap, chemin, alt) {
  const [x, y] = ou;
  const pas = chemin.slice(1).map((point, rang) => ({ de: chemin[rang], a: point, classe: "t-bleu" }));
  return {
    type: "grille",
    colonnes: 6,
    lignes: 3,
    zones: [{ x: 4, y: 0, largeur: 2, hauteur: 3, classe: "gris", texte: "mur" }],
    segments: [...pas, { de: [x, y], a: [x + 0.5 * cap[0], y + 0.5 * cap[1]], classe: "t-rouge", fleche: true }],
    points: [{ x, y, classe: "rouge" }],
    alt,
  };
}

// La boîte à étiquette (robot4) : un papier dépasse, avec la valeur. « autour » ajoute ce qui se passe à côté.
function boite(etiquette, valeur, alt, autour = "") {
  return {
    type: "dessin",
    vue: [280, 146],
    alt,
    svg: `<rect class="c" x="118" y="22" width="44" height="46"/>
      <text class="gras" x="140" y="42" text-anchor="middle">${valeur}</text>
      <rect class="q" x="90" y="50" width="100" height="82" rx="6"/>
      <rect class="c" x="100" y="88" width="80" height="26" rx="4"/>
      <text class="gras" x="140" y="106" text-anchor="middle">${etiquette}</text>
      ${autour}`,
  };
}
// Un papier jeté à droite de la boîte, barré d'un trait rouge.
function jete(valeur) {
  return `<rect class="c" x="216" y="92" width="36" height="34" transform="rotate(12 234 109)"/>
      <text class="gras doux" x="234" y="114" text-anchor="middle">${valeur}</text>
      <line class="t t-rouge" x1="214" y1="128" x2="254" y2="90"/>`;
}

// Les nombres de 1 à 100 en bandes (robot5). Une bande par proposition : la partie colorée est
// ce qui reste possible (de « de » à « a »), le trait rouge est le nombre proposé (« dit »).
function bandes(rangs, alt) {
  const X = (v) => 84 + v * 2.2;
  const lignes = rangs.map(({ dit, de, a }, rang) => {
    const y = 26 + 30 * rang;
    return `<rect class="gris" x="84" y="${y}" width="220" height="16"/>
      <rect class="p" x="${X(de - 1)}" y="${y}" width="${Number(((a - de + 1) * 2.2).toFixed(1))}" height="16"/>
      ${dit === null ? "" : `<line class="t t-rouge epais" x1="${X(dit - 0.5)}" y1="${y - 4}" x2="${X(dit - 0.5)}" y2="${y + 20}"/>`}
      <text class="gras" x="74" y="${y + 13}" text-anchor="end">${dit === null ? "au départ" : "tu dis " + dit}</text>`;
  }).join("");
  return {
    type: "dessin",
    vue: [320, 32 + 30 * rangs.length],
    alt,
    svg: `<text class="petit doux" x="84" y="16">1</text>
      <text class="petit doux" x="304" y="16" text-anchor="end">100</text>
      ${lignes}`,
  };
}

// ---- L'atelier de la logique (robot11, robot12) ---------------------------------------------
// Un curseur sur une glissière : l'élève (ou le nombre) à ranger dans les ronds (mode
// « ensembles »), ou le nombre qu'on essaie dans la phrase (mode « quantificateurs »).
// « depart » : la valeur où le curseur part ; departDuCurseur (dans logique.js) la place.
function ensembles(donnee, { depart = 1, reglages, objectif, alt }) {
  const { x, y } = departDuCurseur(donnee, depart);
  const nom = donnee.mode === "ensembles" && (donnee.univers ?? 1) === 1 ? "l'élève" : "n";
  const figure = { type: "atelier", monde: "logique", vue: [320, 280], logique: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LA_ZONE = { cle: "zone", nom: "La zone" };
// La même, ouverte sur « ni A ni B » (un réglage s'ouvre sur sa première valeur).
const LA_ZONE_DEHORS = { cle: "zone", nom: "La zone", valeurs: [["ni A ni B", 3], ["A privé de B", 4], ["A ∩ B", 1], ["A ∪ B", 2]].map(([nom, valeur]) => ({ nom, valeur })) };

// ---- Si… alors… (robot8, au collège, 14 décembre 2026) --------------------------------------
// Des dessins seulement : le monde de la logique (robot11, robot12) est gelé.
// Le jardin, ce matin : l'herbe, des flaques, et un nuage en pointillés, avec son point
// d'interrogation (un texte ne grandit que par « transform » : la page fixe sa taille).
const JARDIN = {
  type: "dessin",
  vue: [320, 184],
  alt: "Un jardin, ce matin : l'herbe est trempée, avec des flaques. Au-dessus, un nuage dessiné en pointillés, et un grand point d'interrogation : a-t-il plu ?",
  svg: `<path class="d" d="M112 78a16 16 0 0 1 14-24a24 24 0 0 1 44-8a20 20 0 0 1 34 16a14 14 0 0 1-2 28H116a12 12 0 0 1-4-12z"/>
      <g transform="translate(160 80) scale(2)"><text class="gras" x="0" y="0" text-anchor="middle">?</text></g>
      <rect class="vert" x="10" y="124" width="300" height="34" rx="4"/>
      <ellipse class="eau" cx="104" cy="140" rx="48" ry="8"/>
      <ellipse class="eau" cx="232" cy="144" rx="32" ry="6"/>
      <circle class="eau" cx="40" cy="134" r="3"/><circle class="eau" cx="170" cy="150" r="3"/><circle class="eau" cx="284" cy="132" r="3"/>
      <text class="gras" x="160" y="178" text-anchor="middle">ce matin, le sol est mouillé</text>`,
};
// Les deux ronds : « il pleut » tout entier dans « le sol est mouillé ». « arrose » : on dessine
// aussi le jour où l'on arrose, dans le grand rond mais hors du petit (le contre-exemple).
function pluieEtSol(arrose, alt) {
  const arrosoir = arrose
    ? `<rect class="gris" x="236" y="108" width="28" height="22" rx="4"/>
      <path class="t" d="M264 114l16-12M242 108a9 9 0 0 1 16 0"/>
      <path class="t t-bleu" d="M283 106l4 8M287 102l6 6"/>
      <text class="petit gras" x="250" y="146" text-anchor="middle">on arrose</text>
      <text class="petit gras rouge" x="250" y="160" text-anchor="middle">pas de pluie !</text>`
    : "";
  return {
    type: "dessin",
    vue: [320, 212],
    alt,
    svg: `<ellipse class="eau" cx="160" cy="110" rx="152" ry="96"/>
      <text class="gras" x="160" y="36" text-anchor="middle">le sol est mouillé</text>
      <ellipse class="c" cx="118" cy="124" rx="76" ry="54"/>
      <text class="gras" x="118" y="108" text-anchor="middle">il pleut</text>
      <path class="gris" d="M92 136a10 10 0 0 1 10-12a14 14 0 0 1 26-2a10 10 0 0 1 14 14z"/>
      <path class="t t-bleu" d="M100 144l-3 7M114 144l-3 7M128 144l-3 7"/>
      ${arrosoir}`,
  };
}
// Les nombres pairs et les multiples de 6 (le raisonnement de robot8) : 6, 12, 18 dans le petit
// rond, 2, 4, 8, 10 dans le grand seulement ; 4 en rouge, il fait tomber la réciproque. (Les
// pairs et les multiples de 4, avec leur contre-exemple 6, sont à robot12 : on ne les reprend pas.)
const PAIRS = {
  type: "dessin",
  vue: [320, 196],
  alt: "Un grand rond, les nombres pairs, et dedans un petit rond, les multiples de 6 : 6, 12 et 18. Dans le grand rond mais hors du petit : 2, 4, 8 et 10. Le 4 est entouré de rouge.",
  svg: `<ellipse class="q" cx="160" cy="102" rx="152" ry="88"/>
      <text class="gras" x="160" y="34" text-anchor="middle">les nombres pairs</text>
      <ellipse class="c" cx="122" cy="114" rx="78" ry="50"/>
      <text class="gras" x="122" y="94" text-anchor="middle">multiples de 6</text>
      <text class="gras" x="88" y="128" text-anchor="middle">6</text>
      <text class="gras" x="122" y="140" text-anchor="middle">12</text>
      <text class="gras" x="156" y="128" text-anchor="middle">18</text>
      <text class="gras" x="234" y="74" text-anchor="middle">2</text>
      <circle class="t t-rouge" cx="264" cy="104" r="13"/>
      <text class="gras rouge" x="264" y="109" text-anchor="middle">4</text>
      <text class="gras" x="230" y="134" text-anchor="middle">8</text>
      <text class="gras" x="256" y="160" text-anchor="middle">10</text>`,
};

// ---- L'atelier de l'ardoise (14 décembre 2026, les étapes neuves de seconde) ----------------
// Un curseur sur la glissière du bas, x = 40 + 240 × s ; le monde de l'ardoise (src/ateliers/mondes/ardoise.js).
function surLArdoise(donnee, { x = 40, nom, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "ardoise", vue: [320, 280], ardoise: donnee, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// ---- Les cartes à trier (robot6) ----------------------------------------------------------
// Une rangée de huit cartes : les « rangees » premières sont déjà rangées (fond clair), la carte
// « posee » vient de glisser à sa place (cadre rouge).
function rangDeCartes(cartes, rangees, posee) {
  return cartes.map((valeur, k) => {
    const x = 11 + k * 38;
    const cadre = k === posee ? `<rect class="t t-rouge epais" x="${x - 3}" y="15" width="38" height="58" rx="6"/>` : "";
    return `<rect class="${k < rangees ? "q" : "c"}" x="${x}" y="18" width="32" height="52" rx="4"/><text class="gras" x="${x + 16}" y="50" text-anchor="middle">${valeur}</text>` + cadre;
  }).join("");
}
// Le tri par insertion, image par image : la rangée, combien de cartes sont rangées, où la
// dernière s'est posée. Calculé ici : 14 échanges en tout.
const TRI_PAR_INSERTION = (() => {
  const cartes = [5, 2, 8, 1, 7, 3, 6, 4];
  const images = [[[...cartes], 1, -1]];
  for (let k = 1; k < cartes.length; k += 1) {
    let j = k;
    while (j > 0 && cartes[j - 1] > cartes[j]) {
      [cartes[j - 1], cartes[j]] = [cartes[j], cartes[j - 1]];
      j -= 1;
    }
    images.push([[...cartes], k + 1, j]);
  }
  return images;
})();
// Le tri fusion en trois rangs : le paquet coupé en deux, chaque moitié rangée, la fusion.
function petitesCartes(valeurs, x0, y) {
  return valeurs.map((valeur, k) => `<rect class="c" x="${x0 + k * 30}" y="${y}" width="26" height="32" rx="3"/><text class="gras petit" x="${x0 + k * 30 + 13}" y="${y + 21}" text-anchor="middle">${valeur}</text>`).join("");
}
const LE_TRI_FUSION = {
  type: "dessin",
  vue: [320, 180],
  alt: "Le paquet 5, 2, 8, 1, 7, 3, 6, 4, coupé en deux moitiés. Chaque moitié est rangée : 1, 2, 5, 8 et 3, 4, 6, 7. Puis les deux moitiés sont fusionnées : 1, 2, 3, 4, 5, 6, 7, 8.",
  svg: petitesCartes([5, 2, 8, 1], 18, 6) + petitesCartes([7, 3, 6, 4], 186, 6)
    + '<path class="t" d="M76 42V64M71 59l5 5 5-5M244 42V64M239 59l5 5 5-5"/><text class="petit doux" x="160" y="58" text-anchor="middle">ranger chaque moitié</text>'
    + petitesCartes([1, 2, 5, 8], 18, 70) + petitesCartes([3, 4, 6, 7], 186, 70)
    + '<path class="t" d="M76 106 126 134M244 106 194 134"/><text class="petit doux" x="160" y="122" text-anchor="middle">fusionner</text>'
    + petitesCartes([1, 2, 3, 4, 5, 6, 7, 8], 42, 140),
};

// ---- Les lampes du binaire (robot7) --------------------------------------------------------
// Quatre lampes, allumées (1) ou éteintes (0). Avec « poids », chaque lampe porte son chiffre et,
// dessous, ce qu'elle vaut : 8, 4, 2, 1.
function lampes(etats, poids) {
  return etats.map((allumee, k) => {
    const x = 60 + k * 60;
    return `<rect class="gris" x="${x - 8}" y="62" width="16" height="9" rx="2"/><circle class="${allumee ? "jaune" : "c"}" cx="${x}" cy="40" r="21"/>`
      + (poids ? `<text class="gras" x="${x}" y="46" text-anchor="middle">${allumee}</text><text class="petit doux" x="${x}" y="86" text-anchor="middle">vaut ${[8, 4, 2, 1][k]}</text>` : "");
  }).join("");
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  robot1: {
    accroche: [
      "Tu écris trois ordres pour un robot de cuisine. Un : prends le couteau. Deux : plonge-le dans le pot. Trois : étale sur le pain.",
      "Sur la table : une tranche de pain, un couteau, et un pot de confiture encore fermé.",
      "Que va faire le robot ?",
    ],
    figure: cuisine({ ordres: TROIS_ORDRES }, "Une table avec une tranche de pain, un pot de confiture fermé par son couvercle et un couteau. Dessous, la liste des trois ordres."),
    pari: {
      reponses: [
        { id: "a", texte: "Il ouvre d'abord le pot : c'est évident" },
        { id: "b", texte: "Le couteau bute sur le couvercle, et le pain reste sec" },
        { id: "c", texte: "Il s'arrête et demande ce qu'il doit faire" },
      ],
      bonne: "b",
      relectures: {
        a: "Évident pour toi, pas pour lui. Aucun des trois ordres ne dit d'ouvrir le pot. Le robot ne devine rien : ce qui n'est pas écrit n'est pas fait.",
        b: "Gagné. Le robot fait les trois ordres, dans l'ordre, et rien d'autre. Personne n'a écrit « ouvre le pot » : le pot reste fermé.",
        c: "Ce serait pratique, mais ce robot-là ne sait que suivre des ordres. Il fait les trois, l'un après l'autre, même si le résultat ne sert à rien.",
      },
    },
    gestes: [
      {
        bouton: "Lancer les ordres 1 et 2",
        figure: cuisine({ couteau: "pot", ordres: TROIS_ORDRES }, "Le robot tient le couteau au-dessus du pot. La lame bute sur le couvercle, resté en place : toc."),
        texte: "Ordre 1 : le robot prend le couteau. Ordre 2 : il le plonge vers le pot. Toc ! Le couteau bute sur le couvercle. Aucun ordre ne disait d'ouvrir le pot.",
      },
      {
        bouton: "Lancer l'ordre 3",
        figure: cuisine({ couteau: "pain", ordres: TROIS_ORDRES }, "Le couteau, tout propre, est posé sur la tranche de pain. Le pot est toujours fermé. Il n'y a rien sur le pain."),
        texte: "Ordre 3 : le robot frotte un couteau tout propre sur le pain. Le pain reste sec. Le robot ne s'est pas trompé : il a fait exactement ce qui était écrit.",
      },
      {
        bouton: "Ajouter l'ordre qui manquait",
        figure: cuisine({ ouvert: true, couteau: "pain", tartine: true, ordres: QUATRE_ORDRES, neuf: 1 }, "Le couvercle est posé sur la table, le pot est ouvert, le pain est couvert de confiture. La liste a maintenant quatre ordres : le deuxième, en rouge, dit d'ouvrir le pot."),
        texte: "On glisse « Ouvre le pot » à la bonne place, avant de plonger le couteau. Cette fois, la suite d'ordres n'a plus de trou, et la tartine est prête.",
      },
    ],
    aRefaire: "Écris sur une feuille les ordres pour dessiner une maison, sans jamais écrire le mot « maison ». Donne la feuille à quelqu'un : il doit faire seulement ce qui est écrit. Compare son dessin avec celui que tu avais en tête.",
    defis: [
      {
        type: "choix",
        consigne: "Un robot jardinier reçoit trois ordres : « Creuse un trou. Rebouche le trou. Arrose. » À côté de lui, un sachet de graines. Que se passe-t-il ?",
        reponses: [
          { id: "a", texte: "Rien ne pousse : aucune graine n'a été mise dans le trou" },
          { id: "b", texte: "Une plante pousse : le robot a tout fait" },
          { id: "c", texte: "Le robot sème une graine, puisqu'il y a un sachet" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Il manquait un ordre entre « creuse » et « rebouche » : « pose une graine dans le trou ». Le robot a arrosé de la terre vide.",
          b: "Il a fait tout ce qui était écrit, c'est vrai. Mais relis les trois ordres : lequel met une graine dans le trou ?",
          c: "Le sachet est là, mais aucun ordre n'en parle. Le robot ne se demande pas à quoi il sert.",
        },
      },
      {
        type: "ranger",
        consigne: "Quatre ordres pour se brosser les dents sont tombés dans le désordre. Range-les, du premier au dernier.",
        elements: [
          { id: "a", texte: "Frotte les dents avec la brosse" },
          { id: "b", texte: "Rince la bouche" },
          { id: "c", texte: "Ouvre le tube de dentifrice" },
          { id: "d", texte: "Pose du dentifrice sur la brosse" },
        ],
        ordre: ["c", "d", "a", "b"],
        reussi: "Oui. Chaque ordre prépare le suivant : on ne pose pas de dentifrice avec un tube fermé, et on ne rince pas avant d'avoir frotté.",
        rate: "Pas encore. Joue le robot dans ta tête, un ordre à la fois : à chaque ordre, a-t-il déjà ce qu'il lui faut ?",
      },
      {
        type: "cocher",
        consigne: "Un robot reçoit : « Prends l'arrosoir. Va jusqu'à la plante. Penche l'arrosoir. » L'arrosoir est vide. Coche tout ce qui est vrai.",
        elements: [
          { id: "a", texte: "Le robot penche un arrosoir vide au-dessus de la plante" },
          { id: "b", texte: "Le robot va d'abord remplir l'arrosoir au robinet" },
          { id: "c", texte: "La plante ne reçoit pas une goutte d'eau" },
          { id: "d", texte: "Il manque un ordre dans la liste" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. Le robot a suivi les trois ordres sans faute, et la plante a soif. L'erreur n'est pas dans le robot : elle est dans la liste, où il manque « remplis l'arrosoir ».",
        rate: "Attention au piège. Pour chaque phrase, demande-toi si l'un des trois ordres le dit. Le robot ne fait rien de plus que ce qui est écrit.",
      },
    ],
    mots: [
      { mot: "Algorithme", texte: "Une suite d'ordres, dans l'ordre, sans trou. En la suivant pas à pas, on arrive au résultat." },
      { mot: "Sans trou", texte: "Le robot ne devine rien : ce qui n'est pas écrit n'est pas fait. Un seul ordre oublié, même évident, et tout déraille." },
      { mot: "Dans l'ordre", texte: "Le robot fait le premier ordre, puis le deuxième, puis le troisième. Changer la place d'une ligne change le résultat." },
    ],
  },

  // -------------------------------------------------------------------------------------
  robot2: {
    accroche: [
      "Un robot roule sur un quadrillage, un crayon sous le ventre. Tu veux qu'il trace un carré de 3 cases de côté.",
      "Tu écris : avance de 3 cases, tourne à droite, avance de 3 cases, tourne à droite… Huit lignes en tout. Chaque « tourne à droite » est un quart de tour.",
      "Une amie parie qu'elle trace le même carré en écrivant seulement deux ordres. Est-ce possible ?",
    ],
    figure: piste(0, [1, 4], [1, 0], "Un quadrillage. Un carré de 3 cases de côté est dessiné en pointillé. Le robot, un point rouge, est posé sur le coin en haut à gauche et regarde vers la droite.", true),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : elle écrit les deux ordres une fois, et dit de recommencer" },
        { id: "b", texte: "Non : quatre côtés et quatre virages, il faut les huit lignes" },
        { id: "c", texte: "Oui : après deux ordres, le robot comprend et finit seul" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les huit lignes disent quatre fois la même chose : « avance, tourne ». Il suffit de l'écrire une fois et de demander au robot de le refaire quatre fois.",
        b: "Il faut bien huit gestes, c'est vrai. Mais ces huit gestes sont quatre fois les deux mêmes. On peut les écrire une seule fois et demander au robot de les refaire.",
        c: "Le robot ne comprend rien et ne finit rien tout seul. Mais on peut lui écrire de recommencer, et combien de fois : « répète 4 fois ». Ça, il sait le suivre à la lettre.",
      },
    },
    gestes: [
      {
        bouton: "Faire « avance, tourne » une fois",
        figure: piste(1, [4, 4], [0, -1], "Le côté du haut est tracé d'un trait épais. Le robot est arrivé au coin en haut à droite et regarde maintenant vers le bas."),
        texte: "Le robot avance de 3 cases, puis tourne d'un quart de tour à droite. Un côté est tracé, et le robot regarde déjà le long du côté suivant.",
      },
      {
        bouton: "Refaire la même chose trois fois",
        figure: piste(4, [1, 4], [1, 0], "Les quatre côtés du carré sont tracés. Le robot est revenu au coin en haut à gauche et regarde de nouveau vers la droite."),
        texte: "Les deux mêmes ordres, encore, encore, encore. Quatre fois en tout : le carré est fermé, et le robot est revenu à son point de départ.",
      },
      {
        bouton: "L'écrire en plus court",
        figure: {
          type: "dessin",
          vue: [260, 112],
          alt: "Un grand cadre marqué « Répète 4 fois ». À l'intérieur, deux ordres seulement : avance de 3 cases, tourne à droite.",
          svg: `<rect class="q" x="20" y="8" width="220" height="96" rx="8"/>
            <text class="gras" x="34" y="30">Répète 4 fois :</text>
            <rect class="c" x="44" y="40" width="180" height="24" rx="5"/>
            <text x="56" y="57">avance de 3 cases</text>
            <rect class="c" x="44" y="70" width="180" height="24" rx="5"/>
            <text x="56" y="87">tourne à droite</text>`,
        },
        texte: "On écrit : « Répète 4 fois : avance de 3 cases, tourne à droite. » Deux ordres au lieu de huit. Et pour un carré plus grand, il n'y a qu'un nombre à changer.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, joue le robot avec ton crayon : « avance de 4 carreaux, tourne à droite », quatre fois. Puis essaie : « répète 2 fois : avance de 4, tourne à droite, avance de 2, tourne à droite ». Quelle forme obtiens-tu ?",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les listes d'ordres où le robot refait plusieurs fois de suite la même chose, et qu'on pourrait donc écrire plus court.",
        elements: [
          { id: "a", texte: "avance, avance, avance, avance, avance" },
          { id: "b", texte: "avance, tourne, recule, bipe" },
          { id: "c", texte: "bipe, avance, bipe, avance, bipe, avance" },
          { id: "d", texte: "tourne à droite, avance, tourne à gauche" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. « Avance » cinq fois de suite, et la paire « bipe, avance » trois fois de suite : ces deux listes se répètent.",
        rate: "Cherche un ordre, ou un petit groupe d'ordres, qui revient plusieurs fois de suite, toujours pareil.",
      },
      {
        type: "nombre",
        consigne: "Le robot part de la case 0 et suit : « Répète 4 fois : avance de 3 cases. » Sur quelle case s'arrête-t-il ?",
        figure: { type: "droite", de: 0, a: 14, pas: 1, marques: [{ x: 0, classe: "rouge" }], alt: "Une droite graduée de 0 à 14. Un point rouge sur le 0 : le robot." },
        attendu: 12,
        reussi: "Oui : quatre sauts de 3 cases, 4 × 3 = 12.",
        rate: "Fais les sauts un par un sur la droite : un saut de 3 cases, puis encore un, et ainsi de suite.",
        indices: {
          "7": "Tu as ajouté 4 et 3. La boucle ne fait pas ça : elle refait 4 fois le saut de 3 cases.",
          "3": "Ça, c'est un seul saut. Le robot doit le refaire 4 fois.",
        },
      },
      {
        type: "choix",
        consigne: "Liste A : « Répète 4 fois : avance de 2 cases, tourne à droite. » Liste B : « Répète 4 fois : avance de 2 cases. » puis « Répète 4 fois : tourne à droite. » Tracent-elles le même dessin ?",
        reponses: [
          { id: "a", texte: "Oui : quatre « avance » et quatre « tourne » des deux côtés" },
          { id: "b", texte: "Non : A trace un carré, B trace un long trait droit" },
          { id: "c", texte: "Non : B trace un carré deux fois plus grand" },
        ],
        bonne: "b",
        relectures: {
          a: "Les mêmes ordres, le même nombre de fois, mais pas rangés pareil. Dans A, le robot tourne après chaque côté. Dans B, il avance quatre fois d'affilée, et tourne seulement après.",
          b: "Oui. Dans A, « avance » et « tourne » sont répétés ensemble : un côté, un virage, quatre fois. Dans B, le robot file tout droit sur 8 cases, puis fait quatre quarts de tour sur place.",
          c: "B ne trace aucun carré : le robot ne tourne jamais entre deux « avance ». Il file tout droit sur 8 cases, puis tourne quatre fois sur place.",
        },
      },
    ],
    mots: [
      { mot: "Boucle", texte: "Elle fait répéter les mêmes ordres. On les écrit une seule fois, et on dit combien de fois les refaire." },
      { mot: "Répète 4 fois", texte: "Quatre fois « avance, tourne » : le robot trace un carré avec deux ordres au lieu de huit." },
      { mot: "Dans la boucle", texte: "Les ordres rangés dans la boucle sont refaits ensemble, dans l'ordre, à chaque tour. Ce qui est écrit après attend que la boucle soit finie." },
    ],
  },

  // -------------------------------------------------------------------------------------
  robot3: {
    accroche: [
      "Un petit robot roule dans une pièce. Il ne voit rien de loin : il sent seulement s'il y a un mur dans la case juste devant lui.",
      "À chaque pas, il relit sa consigne : « Si un mur est juste devant toi, tourne à droite. Sinon, avance d'une case. »",
      "Devant lui : trois cases libres, puis un mur. Que fait le robot à son premier pas ?",
    ],
    figure: piece([0.5, 2.5], [1, 0], [], "Une pièce quadrillée, vue de dessus. Le robot, un point rouge, est dans la case en haut à gauche et regarde vers la droite. Trois cases libres plus loin, un mur gris."),
    pari: {
      reponses: [
        { id: "a", texte: "Il tourne à droite : la consigne parle d'un mur, et il y en a un" },
        { id: "b", texte: "Il tourne, puis il avance : il fait toute la consigne" },
        { id: "c", texte: "Il avance d'une case : pas de mur juste devant lui" },
      ],
      bonne: "c",
      relectures: {
        a: "Il y a bien un mur, mais plus loin, après trois cases libres. Le robot ne teste que la case juste devant lui, et elle est libre. Il prend donc le chemin du « sinon » : il avance.",
        b: "La consigne a deux chemins, et le robot n'en prend qu'un à chaque pas. Ici, pas de mur juste devant : il laisse « tourne » de côté et fait seulement « avance ».",
        c: "Gagné. Le robot teste d'abord : un mur juste devant ? Non. Alors il fait ce qui suit le « sinon » : il avance d'une case.",
      },
    },
    gestes: [
      {
        bouton: "Faire trois pas",
        figure: piece([3.5, 2.5], [1, 0], [[0.5, 2.5], [3.5, 2.5]], "Le robot a avancé de trois cases en ligne droite, un trait bleu marque son chemin. Il est maintenant dans la case qui touche le mur, face à lui."),
        texte: "Premier pas : un mur juste devant ? Non, alors il avance. Deuxième pas : même question, même réponse. Troisième pas : pareil. Le voilà au pied du mur.",
      },
      {
        bouton: "Faire le quatrième pas",
        figure: piece([3.5, 2.5], [0, -1], [[0.5, 2.5], [3.5, 2.5]], "Le robot est resté dans la même case, au pied du mur. Il a tourné : il regarde maintenant vers le bas."),
        texte: "Quatrième pas : un mur juste devant ? Oui. Cette fois, il fait ce qui suit le « si » : il tourne à droite. Et il n'avance pas : à chaque pas, un seul des deux chemins.",
      },
      {
        bouton: "Faire le cinquième pas",
        figure: piece([3.5, 1.5], [0, -1], [[0.5, 2.5], [3.5, 2.5], [3.5, 1.5]], "Le robot a avancé d'une case vers le bas, le long du mur. Son chemin fait un angle droit."),
        texte: "Cinquième pas : maintenant qu'il a tourné, la case devant lui est libre. Il avance. Le robot ne prévoit rien : il teste d'abord, il agit ensuite, et il recommence à chaque pas.",
      },
    ],
    aRefaire: "Joue au robot avec quelqu'un. Il te donne une consigne, par exemple : « Si je lève la main, fais un pas. Sinon, ne bouge pas. » Avant chaque geste, regarde sa main : c'est ton test.",
    defis: [
      {
        type: "choix",
        consigne: "La lampe d'un jardin suit cette consigne : « S'il fait nuit, allume-toi. Sinon, reste éteinte. » Il est midi, en plein soleil. Que fait la lampe ?",
        reponses: [
          { id: "a", texte: "Elle s'allume" },
          { id: "b", texte: "Elle reste éteinte" },
          { id: "c", texte: "Elle clignote : elle fait les deux" },
        ],
        bonne: "b",
        relectures: {
          a: "Regarde d'abord le test : fait-il nuit ? À midi, non. La lampe prend donc le chemin du « sinon ».",
          b: "Oui. Fait-il nuit ? Non. La lampe prend le chemin du « sinon » : elle reste éteinte.",
          c: "Une consigne « si…, sinon… » ne fait jamais les deux. Le test répond oui ou non, et un seul chemin est pris.",
        },
      },
      {
        type: "cocher",
        consigne: "Un robot trie des billes : « Si la bille est rouge, pose-la dans la boîte A. Sinon, pose-la dans la boîte B. » Coche les billes qui finissent dans la boîte B.",
        elements: [
          { id: "a", texte: "une bille rouge" },
          { id: "b", texte: "une bille bleue" },
          { id: "c", texte: "une bille verte" },
          { id: "d", texte: "une bille jaune" },
        ],
        bonnes: ["b", "c", "d"],
        reussi: "Oui. Le « sinon » ramasse tout le reste : toutes les billes qui ne sont pas rouges, quelle que soit leur couleur.",
        rate: "Pour chaque bille, pose la question du robot : est-elle rouge ? Oui : boîte A. Non : boîte B.",
      },
      {
        type: "nombre",
        consigne: "Un robot est au milieu d'un gymnase vide. Le mur le plus proche est à 30 cases. Il fait 10 pas avec la consigne : « Si un mur est juste devant toi, tourne à droite. Sinon, avance d'une case. » Combien de fois tourne-t-il ?",
        attendu: 0,
        unite: "fois",
        reussi: "Oui, zéro fois. À chacun des dix pas, il teste : pas de mur juste devant. Il avance donc dix fois. Un ordre écrit après un « si » n'est fait que si le test répond oui.",
        rate: "Joue les premiers pas dans ta tête. À chaque pas, pose d'abord la question : y a-t-il un mur dans la case juste devant ?",
        indices: {
          "10": "Il ne tourne pas à chaque pas : « tourne » n'est fait que si un mur est juste devant lui. Le mur est à 30 cases, et le robot ne fait que 10 pas.",
          "1": "Pour tourner, même une seule fois, il faudrait qu'il arrive au pied d'un mur. Après 10 pas, il en est encore à 20 cases.",
        },
      },
    ],
    mots: [
      { mot: "Condition", texte: "Elle fait choisir le robot : si quelque chose est vrai, il fait ceci, sinon il fait cela." },
      { mot: "Tester d'abord", texte: "Le robot teste d'abord, il agit ensuite. Le test répond par oui ou par non." },
      { mot: "Un seul chemin", texte: "À chaque passage, le robot prend soit le chemin du « si », soit celui du « sinon ». Jamais les deux." },
    ],
  },

  // -------------------------------------------------------------------------------------
  robot4: {
    accroche: [
      "Le robot ramasse des pommes. Pour s'en souvenir, il a une boîte avec une étiquette : « pommes ». Dedans, un papier où est écrit 5.",
      "Tu lui donnes cet ordre : « Range 2 dans la boîte pommes. »",
      "Que contient la boîte maintenant ?",
    ],
    figure: boite("pommes", "5", "Une boîte avec l'étiquette « pommes ». Un papier en dépasse, il porte le nombre 5. À gauche, un autre papier, avec le nombre 2, attend d'être rangé.",
      `<rect class="c" x="24" y="30" width="36" height="34"/>
      <text class="gras rouge" x="42" y="52" text-anchor="middle">2</text>
      <path class="t t-rouge" d="M66 47H108M100 41l8 6-8 6"/>`),
    pari: {
      reponses: [
        { id: "a", texte: "7 : le robot ajoute 2 aux 5 qui y étaient" },
        { id: "b", texte: "2 : le nouveau papier a pris la place de l'ancien" },
        { id: "c", texte: "5 et 2 : les deux papiers sont dans la boîte" },
      ],
      bonne: "b",
      relectures: {
        a: "L'ordre disait « range 2 », pas « ajoute 2 ». Le robot ne fait aucun calcul qu'on ne lui a pas demandé : il enlève le 5 et met le 2 à la place.",
        b: "Gagné. La boîte ne garde qu'une valeur à la fois. Le 2 entre, le 5 sort : il est remplacé.",
        c: "Cette boîte-là n'a de la place que pour un seul papier. Quand le 2 entre, le 5 sort : il est remplacé, et le robot l'a oublié.",
      },
    },
    gestes: [
      {
        bouton: "Ranger 2 dans la boîte",
        figure: boite("pommes", "2", "La boîte « pommes » contient maintenant le papier 2. Le papier 5 est jeté à côté, barré d'un trait rouge.", jete("5")),
        texte: "Le robot retire le papier 5 et glisse le papier 2 à sa place. La boîte « pommes » ne garde qu'une valeur à la fois : la dernière qu'on y a rangée. Le 5 est perdu.",
      },
      {
        bouton: "Relire la boîte, deux fois",
        figure: null,
        texte: "Le robot regarde dans la boîte : 2. Il regarde encore : toujours 2. Lire ne vide pas la boîte et ne change rien. On peut la relire autant de fois qu'on veut.",
      },
      {
        bouton: "Compter une pomme de plus",
        figure: boite("pommes", "3", "À gauche, le calcul 2 + 1 = 3. La boîte « pommes » contient maintenant le papier 3. Le papier 2 est jeté à côté, barré.",
          `<text class="gras" x="48" y="50" text-anchor="middle">2 + 1 = 3</text>${jete("2")}`),
        texte: "Pour compter une pomme de plus, il faut le dire en entier : « Lis la boîte, ajoute 1, range le résultat dans la boîte. » Le robot lit 2, ajoute 1, et range 3 à la place du 2.",
      },
    ],
    aRefaire: "Prends une boîte et écris « points » dessus. Pendant un jeu de société, garde ton total sur un seul papier dans la boîte. À chaque tour : lis le papier, calcule, et remplace-le par un papier neuf.",
    defis: [
      {
        type: "choix",
        consigne: "La boîte « rouge » contient 4. La boîte « bleu » contient 9. Le robot reçoit : « Range 6 dans la boîte rouge. » Que contiennent les boîtes après ?",
        figure: { type: "tableau", entetes: ["Boîte", "Contient"], lignes: [["rouge", "4"], ["bleu", "9"]], alt: "Un tableau : la boîte rouge contient 4, la boîte bleu contient 9." },
        reponses: [
          { id: "a", texte: "rouge : 6, bleu : 9" },
          { id: "b", texte: "rouge : 10, bleu : 9" },
          { id: "c", texte: "rouge : 6, bleu : 6" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Le 6 remplace le 4 dans la boîte « rouge ». L'ordre ne parle pas de la boîte « bleu » : elle garde son 9.",
          b: "10, c'est 4 + 6. Mais « range » ne veut pas dire « ajoute » : le 6 prend la place du 4.",
          c: "L'ordre nomme une seule boîte, par son étiquette : « rouge ». La boîte « bleu » n'est pas touchée.",
        },
      },
      {
        type: "cocher",
        consigne: "La boîte « billes » contient 4. Coche les ordres qui changent ce qu'il y a dans la boîte.",
        elements: [
          { id: "a", texte: "Lis la boîte et dis le nombre à voix haute" },
          { id: "b", texte: "Range 7 dans la boîte" },
          { id: "c", texte: "Lis la boîte, ajoute 1, range le résultat dans la boîte" },
          { id: "d", texte: "Lis la boîte, ajoute 1, dis le résultat à voix haute" },
        ],
        bonnes: ["b", "c"],
        reussi: "Oui. Seul « range » change le contenu d'une boîte. Lire, calculer, dire à voix haute : tout cela la laisse comme elle était.",
        rate: "Pour chaque ordre, cherche le mot « range ». Sans lui, rien de nouveau n'entre dans la boîte.",
      },
      {
        type: "nombre",
        consigne: "La boîte « a » contient 3, la boîte « b » contient 8. Le robot fait deux ordres : « Range dans a ce que contient b. » Puis : « Range dans b ce que contient a. » Que contient la boîte b à la fin ?",
        figure: { type: "tableau", entetes: ["Moment", "a", "b"], lignes: [["au départ", "3", "8"], ["après l'ordre 1", "?", "8"], ["après l'ordre 2", "?", "?"]], alt: "Un tableau à remplir : au départ a contient 3 et b contient 8. Après l'ordre 1, le contenu de a est à trouver. Après l'ordre 2, les deux sont à trouver." },
        attendu: 8,
        reussi: "Oui, 8. Après le premier ordre, les deux boîtes contiennent 8 : le 3 a été remplacé, il n'est plus nulle part. Le second ordre range donc 8 dans b.",
        rate: "Fais les ordres un par un, et note ce que contient chaque boîte après le premier. Souviens-toi : une boîte ne garde qu'une valeur à la fois.",
        indices: {
          "3": "Tu penses que les boîtes ont échangé leurs valeurs. Mais après le premier ordre, que contient a ? Le 3 y est-il encore ?",
          "11": "Rien n'est ajouté : « range » remplace. Regarde ce que contient a après le premier ordre.",
        },
      },
    ],
    mots: [
      { mot: "Variable", texte: "Une boîte avec une étiquette. On y range une valeur, on la relit, on la remplace." },
      { mot: "Une valeur à la fois", texte: "La boîte n'en garde qu'une. Ranger une nouvelle valeur efface l'ancienne, pour de bon." },
      { mot: "L'étiquette", texte: "Le nom de la boîte. C'est grâce à lui que le robot sait dans quelle boîte lire ou ranger." },
    ],
  },

  // -------------------------------------------------------------------------------------
  robot5: {
    accroche: [
      "Une amie pense à un nombre entre 1 et 100. Tu dois le deviner.",
      "À chaque nombre que tu proposes, elle répond seulement : « plus grand », « plus petit » ou « gagné ».",
      "En jouant le mieux possible, et même sans aucune chance, combien de propositions te faut-il au plus ?",
    ],
    figure: bandes([{ dit: null, de: 1, a: 100 }], "Une longue bande colorée qui va de 1 à 100 : au départ, tous les nombres sont possibles."),
    pari: {
      reponses: [
        { id: "a", texte: "7 au plus" },
        { id: "b", texte: "Environ 50 : la moitié des nombres" },
        { id: "c", texte: "Jusqu'à 100 : il faut parfois tous les essayer" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Chaque proposition bien placée élimine la moitié des nombres qui restent. De moitié en moitié, sept propositions suffisent.",
        b: "Tu sens qu'on n'a pas besoin de tout essayer, et c'est vrai. Mais on fait bien mieux que 50 : une seule proposition bien placée élimine d'un coup la moitié des nombres.",
        c: "En proposant 1, puis 2, puis 3, oui, il en faudrait parfois 100. Mais les réponses « plus grand » et « plus petit » permettent d'éliminer beaucoup de nombres d'un seul coup.",
      },
    },
    gestes: [
      {
        bouton: "Proposer 50",
        figure: bandes([{ dit: 50, de: 1, a: 49 }], "La bande de 1 à 100, coupée au milieu par un trait rouge sur le 50. Seule la moitié gauche, de 1 à 49, reste colorée."),
        texte: "Tu dis 50, le milieu. Elle répond : « plus petit ». D'un seul coup, le 50 et tous les nombres au-dessus sont éliminés. Il reste les nombres de 1 à 49.",
      },
      {
        bouton: "Proposer encore le milieu",
        figure: bandes([{ dit: 50, de: 1, a: 49 }, { dit: 25, de: 26, a: 49 }, { dit: 37, de: 38, a: 49 }], "Trois bandes l'une sous l'autre. Après 50, il reste 1 à 49. Après 25, il reste 26 à 49. Après 37, il reste 38 à 49 : la partie colorée rétrécit de moitié à chaque fois."),
        texte: "Tu dis 25, le milieu de ce qui reste : « plus grand ». Il reste 26 à 49. Tu dis 37 : « plus grand ». Il reste 38 à 49. Trois propositions, et il n'y a plus que 12 nombres possibles.",
      },
      {
        bouton: "Compter les propositions",
        figure: {
          type: "tableau",
          entetes: ["Proposition", "Il reste au plus"],
          lignes: [["1re", "50 nombres"], ["2e", "25"], ["3e", "12"], ["4e", "6"], ["5e", "3"], ["6e", "1"], ["7e", "gagné"]],
          alt: "Un tableau : après la première proposition il reste au plus 50 nombres, puis 25, 12, 6, 3, 1. La septième proposition gagne.",
        },
        texte: "Dans le pire des cas, il reste 50 nombres après la première proposition, puis 25, 12, 6, 3, et enfin 1 seul : la septième proposition est la bonne. Entre 1 et 100, sept suffisent toujours.",
      },
    ],
    aRefaire: "Joue avec quelqu'un : il pense à un nombre entre 1 et 100 et répond « plus grand », « plus petit » ou « gagné ». Propose toujours le milieu de ce qui reste, et compte tes propositions : jamais plus de sept.",
    defis: [
      {
        type: "cocher",
        consigne: "Le nombre secret est entre 1 et 100. Tu proposes 50. Réponse : « plus grand ». Coche tous les nombres qui sont encore possibles.",
        elements: [
          { id: "a", texte: "12" },
          { id: "b", texte: "50" },
          { id: "c", texte: "51" },
          { id: "d", texte: "77" },
          { id: "e", texte: "100" },
        ],
        bonnes: ["c", "d", "e"],
        reussi: "Oui. Il reste les nombres de 51 à 100. Le 50 lui-même est éliminé : si c'était lui, la réponse aurait été « gagné ».",
        rate: "« Plus grand » : le nombre secret est au-dessus de 50. Et le 50 lui-même, peut-il encore être le bon ?",
      },
      {
        type: "nombre",
        consigne: "Le nombre secret est entre 1 et 15. En proposant toujours le milieu de ce qui reste, combien de propositions te faut-il au plus pour gagner ?",
        figure: { type: "droite", de: 1, a: 15, pas: 1, etiquettes: 1, marques: [{ x: 8, texte: "le milieu", classe: "rouge" }], alt: "Une droite graduée de 1 à 15. Un point rouge marque le milieu, 8." },
        attendu: 4,
        reussi: "Oui, 4. Tu dis 8 : il reste au plus 7 nombres. Tu dis le milieu de ces 7 : il en reste 3. Le milieu de ces 3 : il en reste 1. La quatrième proposition gagne.",
        rate: "Commence par proposer 8. Combien de nombres reste-t-il d'un côté ? Recommence avec le milieu de ceux-là, et compte tes propositions.",
        indices: {
          "15": "Ça, c'est en les essayant un par un. En proposant le milieu, chaque réponse élimine la moitié des nombres qui restent.",
          "3": "Presque. Après trois propositions, il peut rester encore un nombre possible : il faut une proposition de plus pour le dire.",
          "7": "7, c'est ce qui reste après ta première proposition, le 8. Continue : propose le milieu de ces 7 nombres, et compte.",
        },
      },
      {
        type: "choix",
        consigne: "Entre 1 et 100, sept propositions suffisent. On double le jeu : le nombre secret est maintenant entre 1 et 200. Combien de propositions faut-il au plus ?",
        reponses: [
          { id: "a", texte: "14 : deux fois plus de nombres, deux fois plus de propositions" },
          { id: "b", texte: "8 : une seule de plus" },
          { id: "c", texte: "107 : cent nombres de plus à essayer" },
        ],
        bonne: "b",
        relectures: {
          a: "Ce serait vrai en essayant les nombres un par un. Mais ici chaque proposition coupe en deux : la toute première, 100, ramène déjà le jeu à 100 nombres au plus.",
          b: "Oui. Tu proposes 100 : il reste au plus 100 nombres, et ceux-là, tu sais les trouver en sept propositions. Doubler les nombres ne coûte qu'une proposition de plus.",
          c: "Tu n'essaies pas les nombres un par un. Ta première proposition, 100, élimine d'un coup la moitié du jeu. Combien de propositions pour les 100 nombres qui restent ?",
        },
      },
    ],
    mots: [
      { mot: "Couper en deux", texte: "Proposer le milieu, garder la bonne moitié, recommencer." },
      { mot: "Sept questions", texte: "Sept questions suffisent pour un nombre entre 1 et 100. Après chacune, il reste au plus 50 nombres, puis 25, 12, 6, 3, 1." },
      { mot: "Dichotomie", texte: "Le nom savant de cette façon de chercher : on coupe en deux, encore et encore." },
    ],
  },

  // ---- Étape 6 (collège, 14 décembre 2026) : trier ----------------------------------------------
  // Les nombres, recalculés : ranger 5, 2, 8, 1, 7, 3, 6, 4 par insertion demande 14 échanges de
  // voisines (les 14 paires mal rangées). Les comparaisons, comptées par Claude Code sur des paquets
  // mélangés au hasard (14 décembre 2026) : 8 cartes, 19 par insertion et 16 par fusion en moyenne ;
  // 52 cartes, 703 et 233 ; 1 000 cartes, 250 218 et 8 703. La carte dit « vingt-cinq fois plus
  // rapide » : c'est même un peu plus (28 fois).
  robot6: {
    accroche: [
      "Huit cartes en désordre sur la table : 5, 2, 8, 1, 7, 3, 6, 4.",
      "Ton robot ne sait faire qu'une chose : regarder deux cartes voisines et, si la plus grande est à gauche, les échanger.",
      "Peut-il ranger les huit cartes à coup sûr, avec ce seul geste ?",
    ],
    figure: { type: "dessin", vue: [320, 96], alt: "Huit cartes en rang, en désordre : 5, 2, 8, 1, 7, 3, 6, 4.", svg: rangDeCartes([5, 2, 8, 1, 7, 3, 6, 4], 0, -1) },
    pari: {
      reponses: [
        { id: "a", texte: "Non : il faut savoir d'avance où va chaque carte" },
        { id: "b", texte: "Oui, s'il répète son geste dans un ordre bien choisi" },
        { id: "c", texte: "Seulement si les cartes sont presque rangées au départ" },
      ],
      bonne: "b",
      relectures: {
        a: "Il n'a pas besoin de savoir où va chaque carte : en échangeant les voisines mal placées, encore et encore, il les range toutes. Il lui faut une méthode, pas une vue d'ensemble.",
        b: "Gagné. Une méthode sûre suffit : prendre les cartes une à une, et faire glisser chacune vers la gauche, échange après échange, tant que sa voisine est plus grande.",
        c: "Le désordre du départ ne change que le nombre d'échanges, pas le résultat : avec une méthode sûre, même un paquet à l'envers finit rangé.",
      },
    },
    gestes: [
      {
        bouton: "Ranger carte après carte",
        figure: {
          type: "film",
          vue: [320, 96],
          duree: 5600,
          images: TRI_PAR_INSERTION.map(([cartes, rangees, posee]) => rangDeCartes(cartes, rangees, posee)),
          legendes: ["au départ", "le 2 passe devant le 5", "le 8 reste à sa place", "le 1 file tout devant", "le 7 passe devant le 8", "le 3 se glisse après le 2", "le 6 se glisse après le 5", "le 4 se glisse après le 3 : rangé"],
          alt: "Les cartes, rangées une à une : chaque nouvelle carte glisse vers la gauche jusqu'à sa place, et le paquet rangé grandit, jusqu'à 1, 2, 3, 4, 5, 6, 7, 8.",
        },
        texte: "Le robot prend les cartes une à une et fait glisser chacune vers la gauche, échange après échange, tant que sa voisine est plus grande. Ici, 14 échanges. Cette méthode marche à tous les coups : c'est le tri par insertion.",
      },
      {
        bouton: "Couper le paquet en deux",
        figure: LE_TRI_FUSION,
        texte: "Autre méthode : couper le paquet en deux, ranger chaque moitié, puis fusionner les deux moitiés rangées en regardant toujours leurs deux premières cartes et en prenant la plus petite. C'est le tri fusion.",
      },
      {
        bouton: "Compter les comparaisons",
        figure: {
          type: "tableau",
          entetes: ["les cartes", "par insertion", "par fusion"],
          lignes: [["8", "environ 19", "environ 16"], ["52", "environ 700", "environ 230"], ["1 000", "environ 250 000", "environ 8 700"]],
          surligner: [[2, 2]],
          alt: "Les comparaisons, en moyenne. 8 cartes : environ 19 par insertion, 16 par fusion. 52 cartes : 700 et 230. 1 000 cartes : 250 000 et 8 700.",
        },
        texte: "Un ordinateur a compté les comparaisons sur des paquets mélangés. Pour 8 cartes, les deux méthodes se valent. Pour 1 000, la fusion en fait environ 8 700, l'insertion 250 000 : vingt-cinq fois plus, et même un peu plus.",
      },
    ],
    aRefaire: "Prends les treize cartes d'une même couleur d'un jeu de cartes et mélange-les. Range-les par insertion, en comptant les comparaisons. Mélange encore, coupe en deux, range chaque moitié, puis fusionne les deux paquets en regardant toujours les deux cartes du dessus. Laquelle a demandé le moins de comparaisons ?",
    defis: [
      {
        type: "ranger",
        consigne: "Le tri fusion, dans l'ordre : range ces trois étapes.",
        elements: [
          { id: "a", texte: "Fusionner les deux moitiés rangées" },
          { id: "b", texte: "Couper le paquet en deux" },
          { id: "c", texte: "Ranger chaque moitié" },
        ],
        ordre: ["b", "c", "a"],
        reussi: "Oui : couper, ranger chaque moitié, puis fusionner. Et pour ranger chaque moitié, on recommence : on la coupe, à son tour, en deux.",
        rate: "On ne peut fusionner que deux paquets déjà rangés. Et pour avoir deux paquets, il faut d'abord couper.",
      },
      {
        type: "nombre",
        consigne: "Fusionne les paquets rangés 2, 5, 9 et 1, 4, 7, en prenant toujours la plus petite des deux cartes du dessus. Quelle est la quatrième carte posée ?",
        attendu: 5,
        reussi: "Oui : 1, puis 2, puis 4, puis 5, puis 7, puis 9. À chaque fois, une seule comparaison entre les deux cartes du dessus.",
        rate: "Pose les cartes une à une : compare 2 et 1, pose la plus petite, puis compare les deux nouvelles cartes du dessus, et ainsi de suite.",
        indices: {
          "4": "La carte 4 est la troisième posée : 1, 2, 4. Encore une.",
          "7": "Compare 5 et 7 : lequel des deux part en premier ?",
          "9": "Le 9 est la plus grande carte : elle part la dernière.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Ton ami range 8 cartes par insertion en 30 secondes. Combien de temps lui faut-il pour 80 cartes, à peu près ?",
        reponses: [
          { id: "a", texte: "300 secondes : dix fois plus de cartes, dix fois plus de temps" },
          { id: "b", texte: "Bien plus : chaque carte doit glisser plus loin" },
          { id: "c", texte: "Moins de 300 secondes : il prend le rythme" },
        ],
        bonne: "b",
        relectures: {
          a: "Il y a dix fois plus de cartes, et chacune doit en moyenne glisser dix fois plus loin : c'est environ cent fois plus de travail, pas dix.",
          b: "Oui : dix fois plus de cartes, et chacune glisse en moyenne dix fois plus loin. Environ cent fois plus de comparaisons, près d'une heure. La fusion s'en sort bien mieux.",
          c: "L'habitude aide un peu, mais le travail grandit plus vite que le paquet : chaque carte doit glisser plus loin. Environ cent fois plus de comparaisons.",
        },
      },
    ],
    mots: [
      { mot: "Un algorithme de tri", texte: "Une méthode qui range une liste du plus petit au plus grand, et qui marche à tous les coups, quel que soit le désordre du départ." },
      { mot: "Le tri par insertion", texte: "On prend les éléments un à un, et on glisse chacun à sa place parmi ceux déjà rangés. Simple, mais lent pour un gros paquet." },
      { mot: "Le tri fusion", texte: "On coupe en deux, on range chaque moitié, puis on fusionne. Pour mille cartes, il fait vingt-cinq fois moins de comparaisons." },
    ],
  },

  // ---- Étape 7 (collège, 14 décembre 2026) : le binaire ------------------------------------------
  robot7: {
    accroche: [
      "Ton robot n'a que des lampes : chacune est allumée ou éteinte, rien d'autre.",
      "Avec une seule lampe, il sait dire 0 ou 1. On lui en donne quatre.",
      "Jusqu'à quel nombre peut-il compter, en partant de 0 ?",
    ],
    figure: { type: "dessin", vue: [300, 110], alt: "Quatre lampes en rang, toutes éteintes.", svg: lampes([0, 0, 0, 0], false) },
    pari: {
      reponses: [
        { id: "a", texte: "Jusqu'à 4 : une lampe par nombre" },
        { id: "b", texte: "Jusqu'à 8 : deux états fois quatre lampes" },
        { id: "c", texte: "Jusqu'à 15 : il y a seize façons d'allumer quatre lampes" },
      ],
      bonne: "c",
      relectures: {
        a: "Une lampe par nombre, c'est compter sur ses doigts. Mais les lampes peuvent s'allumer ensemble, de seize façons différentes : de 0 à 15.",
        b: "Les deux états ne s'ajoutent pas, ils se multiplient : 2 façons pour la première lampe, fois 2 pour la deuxième, et ainsi de suite. 2 × 2 × 2 × 2 = 16 façons : de 0 à 15.",
        c: "Gagné. 2 × 2 × 2 × 2 = 16 façons d'allumer quatre lampes, et donc seize nombres : de 0 à 15.",
      },
    },
    gestes: [
      {
        bouton: "Donner un poids à chaque lampe",
        figure: { type: "dessin", vue: [300, 110], alt: "Quatre lampes, qui valent 8, 4, 2 et 1. Celles de 8, 4 et 1 sont allumées, celle de 2 éteinte : 1101, c'est 13.", svg: lampes([1, 1, 0, 1], true) + '<text class="gras" x="150" y="104" text-anchor="middle">8 + 4 + 1 = 13</text>' },
        texte: "Chaque lampe vaut une puissance de deux : 8, 4, 2, 1. Allumée, elle compte ; éteinte, non. 13 = 8 + 4 + 1 : allumée, allumée, éteinte, allumée. On écrit 1101 : c'est 13 en binaire.",
      },
      {
        bouton: "Compter de 0 à 15",
        figure: {
          type: "film",
          vue: [300, 110],
          duree: 6400,
          images: Array.from({ length: 16 }, (_, k) => lampes([8, 4, 2, 1].map((poids) => (k & poids ? 1 : 0)), true)),
          legendes: Array.from({ length: 16 }, (_, k) => k + " s'écrit " + k.toString(2).padStart(4, "0")),
          alt: "Les quatre lampes comptent de 0 à 15 : 0000, 0001, 0010, 0011, et ainsi de suite jusqu'à 1111, toutes allumées.",
        },
        texte: "Comme un compteur qui n'aurait que deux chiffres, 0 et 1 : 0, 1, 10, 11, 100… La lampe de droite change à chaque nombre, la suivante tous les deux, puis tous les quatre. Quatre lampes, seize façons : de 0 à 15.",
      },
      {
        bouton: "Ajouter des lampes",
        figure: {
          type: "tableau",
          entetes: ["les lampes", "les façons", "jusqu'à"],
          lignes: [["1", "2", "1"], ["4", "16", "15"], ["8", "256", "255"], ["10", "1 024", "1 023"], ["16", "65 536", "65 535"]],
          surligner: [[2, 2]],
          alt: "Un tableau. 1 lampe : 2 façons, jusqu'à 1. 4 lampes : 16, jusqu'à 15. 8 lampes : 256, jusqu'à 255. 10 : 1 024, jusqu'à 1 023. 16 : 65 536, jusqu'à 65 535.",
        },
        texte: "Chaque lampe de plus double le nombre de façons. Huit chiffres binaires font un octet : de 0 à 255. C'est pour ça que les ordinateurs aiment 256, 1 024 et 65 536. Sur tes dix doigts, levés ou baissés, tu comptes jusqu'à 1 023.",
      },
    ],
    aRefaire: "Compte en binaire sur une main : le pouce vaut 1, l'index 2, le majeur 4, l'annulaire 8, l'auriculaire 16. Un doigt levé compte, un doigt baissé non. Montre 3, puis 13, puis 31. Jusqu'où va une main ? Et les deux ?",
    defis: [
      {
        type: "nombre",
        consigne: "Quel nombre s'écrit 1010 en binaire ?",
        attendu: 10,
        reussi: "Oui : 1010, c'est la lampe de 8 et celle de 2 allumées : 8 + 2 = 10.",
        rate: "Donne à chaque chiffre son poids, de droite à gauche : 1, 2, 4, 8. Additionne les poids des chiffres 1.",
        indices: {
          "1010": "En binaire, chaque chiffre vaut une puissance de deux : de gauche à droite, 8, 4, 2, 1.",
          "5": "Tu as lu à l'envers : le chiffre de gauche vaut 8, celui de droite 1.",
          "2": "Compte toutes les lampes allumées : celle de 8 et celle de 2.",
          "8": "Il y a une autre lampe allumée : celle qui vaut 2.",
        },
      },
      {
        type: "choix",
        consigne: "Comment s'écrit 6 en binaire ?",
        reponses: [
          { id: "a", texte: "110" },
          { id: "b", texte: "011" },
          { id: "c", texte: "1100" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : 6 = 4 + 2. Lampe de 4 allumée, lampe de 2 allumée, lampe de 1 éteinte : 110.",
          b: "011, c'est 2 + 1 = 3 : tu as lu les poids à l'envers. Le chiffre de droite vaut 1. 6 = 4 + 2 s'écrit 110.",
          c: "1100, c'est 8 + 4 = 12, le double de 6. 6 = 4 + 2 s'écrit 110.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un compteur de huit chiffres binaires affiche 11111111, c'est-à-dire 255. On ajoute 1. Qu'affiche-t-il ?",
        reponses: [
          { id: "a", texte: "11111112" },
          { id: "b", texte: "100000000 : il ajoute un neuvième chiffre" },
          { id: "c", texte: "00000000 : il n'a pas de neuvième chiffre, il repart à zéro" },
        ],
        bonne: "c",
        relectures: {
          a: "Le chiffre 2 n'existe pas en binaire : 1 + 1 fait 10, on pose 0 et on retient 1. La retenue court jusqu'au bout, et il faudrait un neuvième chiffre.",
          b: "Sur le papier, oui : 256 s'écrit 100000000. Mais le compteur n'a que huit chiffres : le 1 de tête n'a pas de place, il reste 00000000.",
          c: "Oui. 256 demande neuf chiffres ; le compteur n'en a que huit, il affiche donc 0. Le compteur a fait le tour.",
        },
      },
    ],
    mots: [
      { mot: "Le binaire", texte: "Écrire les nombres avec deux chiffres seulement, 0 et 1. Chaque chiffre vaut une puissance de deux : 13 s'écrit 1101." },
      { mot: "Un bit", texte: "Un seul chiffre binaire : une lampe, allumée ou éteinte. C'est la plus petite information possible." },
      { mot: "Un octet", texte: "Huit bits : de 0 à 255. Pac-Man compte ses niveaux sur un octet : au niveau 256, le compteur fait le tour, et la moitié de l'écran se remplit de signes." },
    ],
  },

  // -------------------------------------------------------------------------------------
  robot8: {
    accroche: [
      "« S'il pleut, alors le sol est mouillé. » C'est vrai : la pluie mouille tout ce qu'elle touche.",
      "Ce matin, le sol du jardin est mouillé.",
      "Peux-tu en conclure qu'il a plu ?",
    ],
    figure: JARDIN,
    pari: {
      reponses: [
        { id: "a", texte: "Oui : la phrase dit que pluie et sol mouillé vont ensemble" },
        { id: "b", texte: "Non : le sol peut être mouillé sans pluie, par un arrosoir" },
        { id: "c", texte: "Non : la phrase « s'il pleut, le sol est mouillé » est fausse" },
      ],
      bonne: "b",
      relectures: {
        a: "La phrase va dans un seul sens : de la pluie vers le sol mouillé. Elle ne dit rien du chemin inverse. Un arrosoir, la rosée ou un tuyau mouillent le sol sans pluie : le sol mouillé ne prouve pas qu'il a plu.",
        b: "Gagné. « S'il pleut, alors le sol est mouillé » est vraie. Mais la phrase retournée, « si le sol est mouillé, alors il a plu », est fausse : un arrosoir suffit. Un seul exemple comme celui-là, et elle tombe.",
        c: "La phrase est vraie : quand il pleut, le sol est mouillé. C'est la phrase retournée, « si le sol est mouillé, alors il a plu », qui est fausse : un arrosoir mouille le sol sans pluie.",
      },
    },
    gestes: [
      {
        bouton: "Dessiner la phrase",
        figure: pluieEtSol(false, "Un grand rond, le sol est mouillé, et tout entier dedans, un petit rond, il pleut, avec un nuage et des gouttes."),
        texte: "Chaque jour de pluie est un jour où le sol est mouillé : le rond « il pleut » est tout entier dans le rond « le sol est mouillé ». « Si A, alors B » veut dire : tout ce qui est dans A est aussi dans B. Mais le grand rond déborde du petit.",
      },
      {
        bouton: "Le contre-exemple",
        figure: pluieEtSol(true, "Les mêmes ronds. Dans le grand, hors du petit : un arrosoir, on arrose, et il n'a pas plu."),
        texte: "Dans le grand rond, hors du petit : le jour où l'on arrose. Le sol est mouillé, et il n'a pas plu. Ce seul cas fait tomber la réciproque, « si le sol est mouillé, alors il a plu » : c'est un contre-exemple. Un seul suffit.",
      },
      {
        bouton: "Prouver que c'est vrai",
        figure: PAIRS,
        texte: "« Si un nombre est multiple de 6, alors il est pair. » Mille exemples ne le prouvent pas ; un raisonnement, si : 6 × k = 2 × (3 × k), c'est toujours un nombre pair. Sa réciproque, elle, tombe : 4 est pair, et pas multiple de 6.",
      },
    ],
    aRefaire: "À table, chacun dit à son tour une phrase « si…, alors… » vraie. Les autres la retournent et cherchent un contre-exemple à la réciproque. Une phrase vraie dans les deux sens rapporte un point.",
    defis: [
      {
        type: "cocher",
        consigne: "Ces cinq phrases sont vraies. Coche celles dont la réciproque est vraie aussi.",
        elements: [
          { id: "a", texte: "Si un nombre entier finit par 0, alors il est multiple de 10." },
          { id: "b", texte: "S'il pleut, alors le sol est mouillé." },
          { id: "c", texte: "Si un triangle a un angle droit, alors il est rectangle." },
          { id: "d", texte: "Si j'ai 15 ans, alors j'ai plus de 10 ans." },
          { id: "e", texte: "Si un animal est un chat, alors c'est un mammifère." },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Finir par 0 et être multiple de 10, c'est la même chose ; avoir un angle droit et être rectangle aussi. Les autres réciproques tombent : un arrosoir, quelqu'un de 12 ans, un chien.",
        rate: "Retourne chaque phrase : « si B, alors A ». Puis cherche un contre-exemple : un cas où B est vrai et A est faux.",
      },
      {
        type: "nombre",
        consigne: "La réciproque du dernier geste : « si un nombre est pair, alors il est multiple de 6 ». Combien de contre-exemples trouves-tu parmi les nombres entiers de 1 à 20 ?",
        attendu: 7,
        reussi: "Oui, 7 : 2, 4, 8, 10, 14, 16 et 20. Chacun est pair sans être multiple de 6. Un seul suffisait à faire tomber la phrase.",
        rate: "Un contre-exemple doit être pair, la condition du « si », sans être multiple de 6, la conclusion.",
        indices: {
          "10": "Tu as compté tous les nombres pairs. Mais pour 6, 12 et 18, multiples de 6, la phrase marche : ce ne sont pas des contre-exemples.",
          "17": "Tu as compté tous ceux qui ne sont pas multiples de 6, impairs compris. Un nombre impair ne contredit rien : la phrase ne parle que des nombres pairs.",
          "3": "6, 12 et 18 sont ceux pour qui la phrase marche. Les contre-exemples sont les autres nombres pairs.",
          "1": "Un seul suffit à faire tomber la phrase, c'est vrai. Mais combien y en a-t-il de 1 à 20 ?",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. « Si un nombre se termine par 5, alors il est impair. » Pour la démolir, quelqu'un propose 8 : il ne se termine pas par 5, et il n'est pas impair. Est-ce un contre-exemple ?",
        reponses: [
          { id: "a", texte: "Oui : pour 8, les deux morceaux de la phrase sont faux" },
          { id: "b", texte: "Non : la phrase ne parle que des nombres qui finissent par 5" },
          { id: "c", texte: "Oui, et un seul suffit : la phrase tombe" },
        ],
        bonne: "b",
        relectures: {
          a: "Un contre-exemple doit vérifier le « si » et contredire le « alors ». 8 ne se termine pas par 5 : la phrase ne dit rien sur lui. Et elle est vraie : un nombre qui finit par 5 est toujours impair.",
          b: "Oui. Un contre-exemple devrait se terminer par 5 et être pair. Il n'en existe aucun : un nombre qui finit par 5 est impair. La phrase est vraie, et 8 ne la touche pas.",
          c: "Un seul contre-exemple suffit, encore faut-il que c'en soit un : il doit se terminer par 5 et être pair. 8 ne se termine pas par 5 : la phrase ne parle pas de lui, et elle reste vraie.",
        },
      },
    ],
    mots: [
      { mot: "La réciproque", texte: "La phrase retournée : « si B, alors A » est la réciproque de « si A, alors B ». Elle peut être fausse quand la phrase est vraie : il faut la vérifier à part." },
      { mot: "Un contre-exemple", texte: "Un cas où A est vrai et B est faux. Un seul suffit à montrer que « si A, alors B » est fausse." },
      { mot: "Démontrer", texte: "Montrer par un raisonnement qu'une phrase est vraie dans tous les cas. Des exemples, même nombreux, ne suffisent pas." },
    ],
  },

  // -------------------------------------------------------------------------------------
  robot11: {
    accroche: [
      "Une classe de vingt élèves. Douze font du foot, neuf jouent de la musique.",
      "On dessine deux sacs dans la classe : celui du foot, celui de la musique. Certains élèves sont dans les deux.",
      "Combien d'élèves ne font ni foot ni musique ?",
    ],
    figure: ensembles({ mode: "ensembles", univers: 1 }, { depart: 1, alt: "Un cadre pour la classe et deux ronds qui se chevauchent, A pour le foot, B pour la musique. Une glissière choisit un élève, de 1 à 20 ; lâché, il est rangé dans sa zone." }),
    pari: {
      reponses: [
        { id: "a", texte: "Aucun : 12 + 9 = 21, c'est plus que 20" },
        { id: "b", texte: "On ne peut pas le dire sans savoir combien font les deux" },
        { id: "c", texte: "Huit : 20 − 12" },
      ],
      bonne: "b",
      relectures: {
        a: "12 + 9 compte deux fois ceux qui font les deux. Ici, ils sont cinq : 12 + 9 − 5 = 16 font l'un ou l'autre, et 4 ne font ni l'un ni l'autre. Il fallait savoir combien font les deux.",
        b: "Oui. Ceux qui font les deux sont dans les deux sacs : il ne faut pas les compter deux fois. Ici, cinq font les deux : 12 + 9 − 5 = 16, et 20 − 16 = 4 ne font ni l'un ni l'autre.",
        c: "20 − 12 = 8 ne font pas de foot, mais certains d'entre eux font de la musique. Range les élèves : cinq font les deux, et seulement quatre ne font ni foot ni musique.",
      },
    },
    gestes: [
      {
        bouton: "Ranger les élèves",
        figure: ensembles({ mode: "ensembles", univers: 1 }, { depart: 2, alt: "Les deux ronds dans la classe ; chaque élève lâché prend sa place." }),
        texte: "Chaque élève lâché est rangé dans sa zone : dans le rond du foot (A), dans celui de la musique (B), dans les deux à la fois, ou dehors. Celui qui fait les deux va là où les ronds se chevauchent.",
      },
      {
        bouton: "« Et », « ou »",
        figure: ensembles({ mode: "ensembles", univers: 1, zone: 1 }, { depart: 4, reglages: [LA_ZONE], alt: "Les deux ronds, avec un réglage qui colore une zone : A ∩ B, A ∪ B, ni A ni B, ou A privé de B." }),
        texte: "A ∩ B, l'intersection : les élèves dans A et dans B, la zone commune. A ∪ B, la réunion : ceux qui sont dans A ou dans B, ou dans les deux. En maths, « ou » n'exclut jamais « les deux ».",
      },
      {
        bouton: "Ni l'un ni l'autre",
        figure: ensembles({ mode: "ensembles", univers: 2, zone: 3 }, { depart: 1, reglages: [LA_ZONE_DEHORS], alt: "Les nombres de 1 à 20, A pour les pairs, B pour les multiples de 3 ; tout ce qui est hors des deux ronds est coloré." }),
        texte: "De 1 à 20, A : les pairs, B : les multiples de 3. Ce qui n'est ni dans A ni dans B est le complémentaire de A ∪ B : 1, 5, 7, 11, 13, 17 et 19. Et A privé de B : les pairs qui ne sont pas des multiples de 3.",
      },
    ],
    aRefaire: "Pose deux questions à quelqu'un de ta famille, puis à d'autres : « Aimes-tu le chocolat ? », « Aimes-tu la vanille ? ». Sur une feuille, dessine deux ronds qui se chevauchent et écris chaque prénom dans sa zone. Vérifie : chocolat, plus vanille, moins les deux, donne ceux qui aiment au moins l'un.",
    defis: [
      {
        type: "atelier",
        consigne: "Range tous les élèves qui font à la fois du foot et de la musique. Ils sont cinq.",
        figure: ensembles({ mode: "ensembles", univers: 1, zone: 1 }, { depart: 1, objectif: { corps: "x", mesure: { cle: "trouves", min: 5 } }, alt: "Les deux ronds, la zone commune colorée, et la glissière des élèves." }),
        reussi: "Oui : les élèves 2, 4, 9, 14 et 19, dans la zone commune, A ∩ B. Ils sont à la fois dans A et dans B.",
        rate: "Lâche la glissière sur un élève après l'autre : ceux qui tombent dans la zone commune comptent.",
      },
      {
        type: "nombre",
        consigne: "Dans une autre classe de 25 élèves, 15 font du foot, 11 de la musique, et 6 les deux. Combien ne font ni l'un ni l'autre ?",
        attendu: 5,
        signe: true,
        reussi: "Oui : 15 + 11 − 6 = 20 font du foot ou de la musique, et 25 − 20 = 5 ne font ni l'un ni l'autre.",
        rate: "Compte d'abord ceux qui font l'un ou l'autre, sans compter deux fois ceux qui font les deux.",
        indices: {
          "-1": "Tu as compté deux fois les six qui font les deux. 15 + 11 − 6 = 20 font au moins l'un des deux, et 25 − 20 = 5.",
          "20": "20 font au moins l'un des deux. La question demande ceux qui ne font ni l'un ni l'autre : 25 − 20 = 5.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On cherche les élèves qui font « du foot ou de la musique ». Un élève qui fait les deux en fait-il partie ?",
        figure: ensembles({ mode: "ensembles", univers: 1, zone: 2 }, { depart: 2, alt: "Les deux ronds, la réunion A ∪ B colorée, et l'élève 2, qui fait les deux." }),
        reponses: [
          { id: "a", texte: "Non : « ou », c'est l'un ou l'autre, pas les deux" },
          { id: "b", texte: "Oui : en maths, « ou » compte aussi les deux" },
          { id: "c", texte: "Seulement s'il préfère le foot" },
        ],
        bonne: "b",
        relectures: {
          a: "Au restaurant, « fromage ou dessert » interdit souvent les deux. En maths, non : A ∪ B, « A ou B », contient la zone commune. Regarde l'élève 2, dans les deux ronds : il est coloré.",
          b: "Oui. Le « ou » des maths est inclusif : A ∪ B contient ceux qui sont dans A, ceux qui sont dans B, et ceux qui sont dans les deux. Seize élèves en tout.",
          c: "Les ensembles ne demandent pas de préférence : l'élève 2 est dans A et dans B. Le « ou » des maths compte aussi les deux : il fait partie de A ∪ B.",
        },
      },
    ],
    mots: [
      { mot: "Un ensemble", texte: "Une collection d'éléments. x ∈ A se lit « x appartient à A ». A ⊂ B, « A est inclus dans B » : tout élément de A est dans B." },
      { mot: "L'intersection et la réunion", texte: "A ∩ B : les éléments qui sont dans A et dans B. A ∪ B : ceux qui sont dans A ou dans B, les deux compris." },
      { mot: "Le complémentaire", texte: "Ce qui est dans l'univers sans être dans A. Sur vingt élèves, si seize sont dans A ∪ B, le complémentaire de A ∪ B en compte quatre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  robot12: {
    accroche: [
      "« Tous les nombres pairs sont divisibles par 4. » On essaie 4, 8, 12 et 16 : ça marche à chaque fois.",
      "« Il existe un nombre pair divisible par 4. » On essaie 8 : ça marche.",
      "Combien d'exemples faut-il pour démolir la première phrase ?",
    ],
    figure: ensembles({ mode: "quantificateurs", enonce: 1 }, { depart: 4, alt: "Une phrase sur les nombres pairs, et des cases pour les pairs de 2 à 40. Une glissière choisit un nombre ; lâché, sa case devient verte si la phrase marche pour lui, rouge sinon." }),
    pari: {
      reponses: [
        { id: "a", texte: "Un seul, s'il ne marche pas" },
        { id: "b", texte: "Autant que d'exemples qui marchent" },
        { id: "c", texte: "Une infinité : il faut tout vérifier" },
      ],
      bonne: "a",
      relectures: {
        a: "Oui. « Tous » ne supporte aucune exception : un seul pair qui n'est pas divisible par 4 suffit. 6 = 4 × 1 + 2 : la phrase est fausse. 6 est un contre-exemple.",
        b: "Il n'y a pas de match nul : « tous » tombe dès la première exception. 6 n'est pas divisible par 4 : un seul contre-exemple démolit la phrase.",
        c: "Pour prouver un « tous », il faudrait un raisonnement, car on ne peut pas tout essayer. Mais pour le démolir, un seul contre-exemple suffit : 6.",
      },
    },
    gestes: [
      {
        bouton: "Un seul 6 démolit",
        figure: ensembles({ mode: "quantificateurs", enonce: 1 }, { depart: 2, alt: "La phrase « tous les pairs sont divisibles par 4 » et ses cases, vertes ou rouges." }),
        texte: "Essaie les pairs : 4, 8 et 12 marchent, mais 2, 6 et 10 non. Le premier rouge suffit : « tous les pairs sont divisibles par 4 » est faux. 6 est un contre-exemple.",
      },
      {
        bouton: "Un seul 8 suffit",
        figure: ensembles({ mode: "quantificateurs", enonce: 2 }, { depart: 2, alt: "La phrase « il existe un pair divisible par 4 » et ses cases." }),
        texte: "« Il existe un pair divisible par 4 » ne demande qu'un exemple : 8 = 4 × 2, et la phrase est prouvée. Les rouges ne la démolissent pas : il fallait seulement trouver un vert.",
      },
      {
        bouton: "Quarante essais réussis",
        figure: ensembles({ mode: "quantificateurs", enonce: 3 }, { depart: 0, alt: "La phrase « n² + n + 41 est premier » et les cases des entiers de 0 à 45." }),
        texte: "n² + n + 41 donne 41, 43, 47, 53… tous premiers. Essaie jusqu'à 39 : toujours premier. Puis essaie 40 : 1 681 = 41 × 41. Quarante essais réussis ne prouvaient rien.",
      },
    ],
    aRefaire: "Avec deux dés, quelqu'un affirme : « On fait toujours au moins 4. » Lance jusqu'à trouver le lancer qui démolit la phrase. Puis : « Il existe un lancer qui fait 11. » Lance jusqu'à le prouver. Note sur une feuille, pour chaque phrase, combien de lancers il t'a fallu.",
    defis: [
      {
        type: "atelier",
        consigne: "Démolis la phrase « tous les pairs sont divisibles par 4 » : lâche la glissière sur un contre-exemple.",
        figure: ensembles({ mode: "quantificateurs", enonce: 1 }, { depart: 4, objectif: { corps: "x", mesure: { cle: "verdict", min: -1, max: -1 } }, alt: "La phrase et les cases des pairs de 2 à 40, et la glissière." }),
        reussi: "Oui : un pair qui n'est pas divisible par 4, comme 2, 6 ou 10, suffit. Un seul contre-exemple démolit un « pour tout ».",
        rate: "Cherche un nombre pair qui, divisé par 4, laisse un reste.",
      },
      {
        type: "nombre",
        consigne: "Pour prouver « il existe un multiple de 7 entre 50 et 60 », donne cet exemple.",
        attendu: 56,
        reussi: "Oui : 56 = 7 × 8. Un seul exemple prouve un « il existe ».",
        rate: "Récite la table de 7 jusqu'à dépasser 50.",
        indices: {
          "49": "49 = 7 × 7, mais il est sous 50. Le suivant, 7 × 8 = 56, est entre 50 et 60.",
          "63": "63 = 7 × 9 dépasse 60. Juste avant : 7 × 8 = 56.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. n² + n + 41 est premier pour n = 0, 1, 2… jusqu'à 39. Est-il premier pour tout entier n ?",
        figure: ensembles({ mode: "quantificateurs", enonce: 3 }, { depart: 0, alt: "La phrase « n² + n + 41 est premier » et les cases des entiers de 0 à 45." }),
        reponses: [
          { id: "a", texte: "Oui : quarante essais réussis, c'est une preuve" },
          { id: "b", texte: "Non : pour n = 40, il vaut 41 × 41" },
          { id: "c", texte: "On ne pourra jamais le savoir" },
        ],
        bonne: "b",
        relectures: {
          a: "Des essais ne prouvent pas un « pour tout ». Pour n = 40 : 40² + 40 + 41 = 1 681 = 41 × 41, qui n'est pas premier. Un seul contre-exemple, et la phrase tombe.",
          b: "Oui. 40² + 40 + 41 = 1 681 = 41 × 41. Euler connaissait ce nombre en 1772 : quarante nombres premiers d'affilée, puis plus. Quarante essais ne prouvent rien.",
          c: "On le sait : il suffit d'essayer n = 40. 40² + 40 + 41 = 1 681 = 41 × 41, qui n'est pas premier. Un contre-exemple tranche pour de bon.",
        },
      },
    ],
    mots: [
      { mot: "Pour tout, ∀", texte: "Une phrase sur chaque élément. Un seul contre-exemple suffit à la démolir ; pour la prouver, il faut un raisonnement." },
      { mot: "Il existe, ∃", texte: "Une phrase qui dit qu'au moins un élément convient. Un seul exemple suffit à la prouver." },
      { mot: "Un contre-exemple", texte: "Un cas qui ne vérifie pas une phrase « pour tout » : 6, pour « tous les pairs sont divisibles par 4 »." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 13 — « Un cas, puis l'autre » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  robot13: {
    accroche: [
      "n × (n + 1) : 3 × 4 = 12, 6 × 7 = 42, 11 × 12 = 132. Toujours pair, jusqu'ici.",
      "Mais des exemples, même mille, ne prouvent rien pour le mille et unième.",
      "Comment être sûr que c'est vrai pour tous les entiers ?",
    ],
    figure: surLArdoise({ mode: "cas" }, { x: 124, nom: "l'entier n", alt: "Deux cases, « n pair » et « n impair », chacune avec sa raison ; dessous, les entiers de 0 à 20. Le compteur écrit n, son cas, et le calcul." }),
    pari: {
      reponses: [
        { id: "a", texte: "Essayer tous les entiers jusqu'à un million" },
        { id: "b", texte: "Les ranger en pairs et impairs, et prouver chaque cas" },
        { id: "c", texte: "On ne peut pas : il y en a une infinité" },
      ],
      bonne: "b",
      relectures: {
        a: "Un million d'exemples ne disent rien du million et un. Mais deux cas suffisent : tout entier est pair ou impair. S'il est pair, n × (n + 1) l'est ; sinon, n + 1 est pair, et le produit aussi.",
        b: "Gagné. Tout entier est pair ou impair, sans exception. Si n est pair, n × (n + 1) l'est ; si n est impair, n + 1 est pair, et le produit aussi. Deux cas, et l'infinité des entiers est couverte.",
        c: "Une infinité d'entiers, mais deux sortes seulement : pairs et impairs. On prouve la propriété dans chaque cas, et elle vaut pour tous : c'est la disjonction des cas.",
      },
    },
    gestes: [
      {
        bouton: "Parcourir les entiers",
        figure: surLArdoise({ mode: "cas" }, { x: 124, nom: "l'entier n", reglages: [{ cle: "propriete", nom: "La propriété" }], alt: "Les cases des cas et les entiers de 0 à 20, avec un réglage pour choisir la propriété." }),
        texte: "Glisse n de 0 à 20 : chaque entier tombe dans un cas, et un seul. Change de propriété : le dernier chiffre d'un carré se prouve en dix cas, de 0 à 9 ; le reste de n² dans la division par 4, en deux.",
      },
      {
        bouton: "Des cas sans trou",
        figure: { type: "tableau", entetes: ["la propriété", "les cas"], lignes: [["n(n + 1) est pair", "n pair, n impair"], ["|x| ≥ 0", "x ≥ 0, x < 0"], ["n² finit par 0, 1, 4…", "dix derniers chiffres"]], alt: "Un tableau. n(n + 1) est pair : deux cas, n pair, n impair. La valeur absolue de x est positive : deux cas, x positif, x négatif. Le dernier chiffre de n² : dix cas, un par dernier chiffre." },
        texte: "Les cas doivent couvrir tous les nombres, sans trou : pair ou impair, positif ou négatif, un dernier chiffre de 0 à 9. S'il en manque un, la preuve a un trou.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Propriété : le carré d'un entier finit par 0, 1, 4, 5, 6 ou 9. Arrête le curseur sur un entier du cas « finit par 7 ».",
        figure: surLArdoise({ mode: "cas", propriete: 2 }, { nom: "l'entier n", objectif: { corps: "c", mode: "arreter", mesure: { cle: "cas", min: 8, max: 8 } }, alt: "Les dix cases des derniers chiffres et les entiers de 0 à 20 ; n part de 0." }),
        reussi: "Oui : 7² = 49 et 17² = 289 finissent par 9, comme 7 × 7 = 49. Le dernier chiffre d'un carré ne dépend que de celui du nombre.",
        rate: "Le cas « finit par 7 », ce sont les entiers dont le dernier chiffre est 7 : 7 ou 17.",
      },
      {
        type: "choix",
        consigne: "Pour prouver que n² + n est toujours pair, Tom écrit : « 2² + 2 = 6, 3² + 3 = 12, 4² + 4 = 20 : c'est pair. » Est-ce une preuve ?",
        reponses: [
          { id: "a", texte: "Oui : trois exemples, c'est assez" },
          { id: "b", texte: "Non : il faut les deux cas, n pair et n impair" },
          { id: "c", texte: "Non : il faudrait les vérifier tous, un par un" },
        ],
        bonne: "b",
        relectures: {
          a: "Trois exemples, ou mille, ne prouvent rien pour les autres. n² + n = n × (n + 1) : si n est pair, c'est pair ; si n est impair, n + 1 est pair. Deux cas, et c'est prouvé.",
          b: "Oui : n² + n = n × (n + 1), et deux cas couvrent tous les entiers. n pair : le produit est pair ; n impair : n + 1 est pair, le produit aussi.",
          c: "Impossible, il y en a une infinité. Mais deux cas suffisent, pair et impair : dans chacun, n × (n + 1) est pair.",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège. Coche les découpages en cas qui n'oublient aucun nombre réel x.",
        elements: [
          { id: "a", texte: "x < 0, x = 0, x > 0" },
          { id: "b", texte: "x < 0, x > 0" },
          { id: "c", texte: "x ≤ 1, x ≥ 1" },
          { id: "d", texte: "x entier, x pas entier" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. b oublie x = 0 : une preuve faite sur ces deux cas laisserait 0 de côté. c compte 1 deux fois, ce n'est pas grave : rien n'est oublié.",
        rate: "Cherche le nombre oublié : dans b, que devient x = 0 ? Un cas compté deux fois ne gêne pas ; un cas oublié, si.",
      },
    ],
    mots: [
      { mot: "La disjonction des cas", texte: "Ranger tous les nombres en cas, sans en oublier un, et prouver la propriété dans chaque cas." },
      { mot: "Pair ou impair", texte: "Tout entier s'écrit 2k ou 2k + 1 : deux cas qui couvrent tout." },
      { mot: "Un exemple ne prouve pas", texte: "Mille exemples ne disent rien du suivant. Un seul contre-exemple, lui, suffit à démolir." },
    ],
  },
};
