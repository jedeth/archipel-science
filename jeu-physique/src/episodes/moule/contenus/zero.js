/*
  ÎLE « SOUS ZÉRO » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ===================================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    zero1 « Le parking du sous-sol » : lire un nombre plus petit que zéro ;
    zero2 « Plus froid que froid »   : comparer deux nombres négatifs ;
    zero3 « L'ascenseur »            : additionner deux nombres relatifs ;
    zero4 « La bataille navale »     : repérer un point avec deux nombres.
  Et trois étapes du collège (10 décembre 2026), jouées dans l'ATELIER DES NOMBRES (la droite
  des relatifs, src/ateliers/mondes/nombres.js) :
    zero5 « Rendre une dette »       : soustraire un nombre relatif ;
    zero6 « Le miroir du zéro »      : l'opposé d'un nombre ;
    zero7 « Moins par moins »        : multiplier deux nombres relatifs.
  Et deux étapes de la seconde (8 décembre 2026), jouées dans l'ATELIER DES RÉELS (la droite
  des nombres réels, src/ateliers/mondes/reels.js) :
    zero8 « Entre deux crochets »        : les intervalles, et le bord ouvert ;
    zero9 « La distance, sans le signe » : la valeur absolue, une distance entre deux nombres.

  Le fil de l'île : un nombre négatif, c'est un étage sous le rez-de-chaussée. Tout se lit
  sur une droite debout, celle de l'ascenseur ou du thermomètre.

  CE FICHIER SERT DE MODÈLE aux fiches des autres îles. Il ne contient que des données :
  des textes, des nombres, des listes. contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departSurLaDroite } from "../../../ateliers/mondes/reels.js";

// La droite de l'ascenseur, de l'étage « de » à l'étage « a », avec ce qu'on y montre.
function ascenseur(de, a, marques = [], sauts = [], alt = "Les étages d'un immeuble, sur une droite debout") {
  return { type: "droite", verticale: true, de, a, pas: 1, marques, sauts, alt };
}

// La grille de la bataille navale : quatre quadrants, de −4 à 4 et de −3 à 3.
function grille(points, segments = [], alt = "Une grille avec deux axes gradués qui se croisent en zéro") {
  return { type: "grille", de: [-4, -3], colonnes: 8, lignes: 6, graduations: true, points, segments, alt };
}

// ---- L'atelier des nombres (zero5 à zero7) ----------------------------------------------
// Un curseur qu'on traîne sur une glissière, un compteur qui écrit le calcul, la droite des
// relatifs : voir src/ateliers/mondes/nombres.js (« monde: "nombres" »).
function ardoise(nombres, { x = 40, nom = "le curseur", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "nombres", vue: [320, 280], nombres, corps: [{ id: "g", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const DEPARTS = { cle: "depart", nom: "On part de" };
const FACTEURS = { cle: "facteur", nom: "Les sauts" };

// ---- L'atelier des réels (zero8, zero9) ---------------------------------------------------
// Un curseur sur une glissière, sous la droite des nombres : le nombre qu'on pose. « depart » :
// la valeur où le curseur part. departSurLaDroite (dans reels.js) dit où cette valeur tombe sur
// la glissière du mode ; « nom » : le nom du curseur, t pour une température.
function surLaDroite(donnee, { depart = 0, nom = "x", reglages, objectif, alt }) {
  const { x, y } = departSurLaDroite(donnee, depart);
  const figure = { type: "atelier", monde: "reels", vue: [320, 280], reels: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// Un réglage s'ouvre sur sa première valeur : on range donc les valeurs pour que la première soit
// celle de la fiche ([−2 ; 3[ pour l'intervalle, −5 pour le centre).
const L_INTERVALLE = { cle: "intervalle", nom: "L'intervalle", valeurs: [["[−2 ; 3[", 2], ["]−∞ ; 1]", 3], ["[0 ; +∞[", 4], ["[18 ; 22]", 1]].map(([nom, valeur]) => ({ nom, valeur })) };
const LA_LOUPE_DU_BORD = { cle: "zoom", nom: "La loupe" };
const LA_BANDE = { cle: "bande", nom: "La bande" };
const LE_CENTRE = { cle: "centre", nom: "Le centre", valeurs: [["−5", -5], ["5", 5]].map(([nom, valeur]) => ({ nom, valeur })) };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  zero1: {
    accroche: [
      "Dans l'ascenseur d'un grand magasin, il y a les boutons 2, 1 et 0. Le 0, c'est le rez-de-chaussée.",
      "La voiture est garée au parking, deux étages sous le rez-de-chaussée.",
      "Sur quel bouton faut-il appuyer ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 190],
      alt: "Un immeuble en coupe : trois étages au-dessus du sol, numérotés 2, 1 et 0, et deux étages sous le sol, sans numéro. Une voiture est garée tout en bas.",
      svg: `
        <rect class="q" x="80" y="16" width="130" height="90"/>
        <rect class="gris" x="80" y="106" width="130" height="60"/>
        <line class="t fin" x1="80" y1="46" x2="210" y2="46"/>
        <line class="t fin" x1="80" y1="76" x2="210" y2="76"/>
        <line class="t fin" x1="80" y1="136" x2="210" y2="136"/>
        <line class="t epais" x1="14" y1="106" x2="286" y2="106"/>
        <text class="gras" x="66" y="36" text-anchor="end">2</text>
        <text class="gras" x="66" y="66" text-anchor="end">1</text>
        <text class="gras" x="66" y="98" text-anchor="end">0</text>
        <text class="gras rouge" x="66" y="127" text-anchor="end">?</text>
        <text class="gras rouge" x="66" y="157" text-anchor="end">?</text>
        <rect class="rouge" x="120" y="146" width="48" height="13" rx="5"/>
        <circle class="e" cx="131" cy="161" r="4.5"/>
        <circle class="e" cx="157" cy="161" r="4.5"/>
        <text class="petit doux" x="222" y="100">le sol</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Aucun : sous le 0, il n'y a plus de nombre" },
        { id: "b", texte: "Sur le bouton −2" },
        { id: "c", texte: "Sur le bouton 2" },
      ],
      bonne: "b",
      relectures: {
        a: "Sous le zéro, il y a encore des étages, donc encore des nombres. Le parking est à l'étage −2.",
        b: "Gagné. Deux étages sous le rez-de-chaussée, c'est l'étage −2.",
        c: "Le bouton 2 monte de deux étages. Pour aller deux étages sous le 0, il faut le bouton −2.",
      },
    },
    gestes: [
      {
        bouton: "Descendre d'un étage",
        figure: ascenseur(-3, 2, [{ x: -1, texte: "premier sous-sol" }], [{ de: 0, a: -1 }]),
        texte: "Un étage sous le 0, on continue de compter, mais de l'autre côté : c'est l'étage −1. Le petit trait devant le 1 se lit « moins ».",
      },
      {
        bouton: "Descendre encore",
        figure: ascenseur(-3, 2, [{ x: -2, texte: "la voiture", classe: "rouge" }], [{ de: 0, a: -1 }, { de: -1, a: -2 }]),
        texte: "Encore un étage : −2. La voiture est là. Le signe moins dit de quel côté du zéro on se trouve : dessous.",
      },
    ],
    aRefaire: "Cherche des nombres négatifs autour de toi : les boutons d'un ascenseur, le thermomètre du congélateur, la météo d'un matin d'hiver.",
    defis: [
      {
        type: "nombre",
        signe: true,
        consigne: "Tu es au rez-de-chaussée, l'étage 0. Tu descends de trois étages. À quel étage arrives-tu ?",
        figure: ascenseur(-4, 2, [{ x: 0, texte: "départ" }]),
        attendu: -3,
        reussi: "Oui : trois étages sous le zéro, c'est l'étage −3.",
        rate: "Pars du 0 et compte en descendant : −1, −2…",
        indices: { "3": "Tu as bien compté trois étages, mais vers le bas. Sous le zéro, le nombre porte un signe moins." },
      },
      {
        type: "nombre",
        signe: true,
        consigne: "Seules quelques graduations ont leur nombre. Quel nombre se cache sous le point rouge ?",
        figure: { type: "droite", de: -6, a: 3, pas: 1, etiquettes: 3, marques: [{ x: -4, texte: "?", classe: "rouge" }], alt: "Une droite graduée de −6 à 3. Un point rouge est posé une graduation à gauche de −3." },
        attendu: -4,
        reussi: "Oui : une graduation à gauche de −3, c'est −4. Plus on va à gauche, plus on s'éloigne sous le zéro.",
        rate: "Repère le −3, puis recule d'une graduation vers la gauche.",
        indices: {
          "-2": "Tu es parti du bon repère, −3, mais tu as avancé vers le zéro. Le point est de l'autre côté : plus loin du zéro.",
          "4": "La distance au zéro est bonne : 4. Mais le point est à gauche du zéro : il lui faut un signe moins.",
        },
      },
      {
        type: "nombre",
        consigne: "L'ascenseur part de l'étage −1 et monte jusqu'à l'étage 1. De combien d'étages est-il monté ?",
        figure: ascenseur(-2, 2, [{ x: -1, texte: "départ" }, { x: 1, texte: "arrivée" }]),
        attendu: 2,
        reussi: "Oui, deux étages : de −1 à 0, puis de 0 à 1. Le rez-de-chaussée compte comme les autres.",
        rate: "Suis l'ascenseur du doigt, un étage à la fois, et compte tes sauts.",
        indices: {
          "1": "Tu as oublié le rez-de-chaussée. De −1 à 0 : un étage. De 0 à 1 : encore un.",
          "0": "−1 et 1 ne sont pas le même étage : l'un est sous le sol, l'autre au-dessus.",
        },
      },
    ],
    mots: [
      { mot: "Nombre négatif", texte: "Un nombre plus petit que zéro. Il s'écrit avec un signe moins : −1, −2, −18." },
      { mot: "Le signe moins", texte: "Devant un nombre, il dit de quel côté du zéro on se trouve. −2 se lit « moins deux »." },
      { mot: "Le zéro", texte: "Il n'est ni positif ni négatif. C'est le point de départ : le rez-de-chaussée, la surface de la mer, la glace qui fond." },
    ],
  },

  // -------------------------------------------------------------------------------------
  zero2: {
    accroche: [
      "Un matin d'hiver, le thermomètre indique −2 °C dans une ville et −10 °C dans une autre.",
      "Dans laquelle fait-il le plus froid ?",
    ],
    figure: {
      type: "tableau",
      entetes: ["Ville", "Température"],
      lignes: [["Ville A", "−2 °C"], ["Ville B", "−10 °C"]],
      alt: "Un tableau : ville A, moins deux degrés ; ville B, moins dix degrés.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Dans la ville A, à −2 °C" },
        { id: "b", texte: "Dans la ville B, à −10 °C" },
        { id: "c", texte: "Pareil : les deux sont sous zéro" },
      ],
      bonne: "b",
      relectures: {
        a: "2 est plus petit que 10, c'est vrai. Mais ici les nombres sont sous le zéro : −10 est bien plus bas que −2. Il fait plus froid dans la ville B.",
        b: "Gagné. −10 est plus loin sous le zéro que −2 : il fait plus froid dans la ville B.",
        c: "Les deux sont sous le zéro, mais pas à la même distance. À −10, on est huit degrés plus bas qu'à −2.",
      },
    },
    gestes: [
      {
        bouton: "Regarder le thermomètre",
        figure: { type: "droite", verticale: true, de: -12, a: 4, pas: 2, marques: [{ x: -2, texte: "ville A" }, { x: -10, texte: "ville B", classe: "bleu" }], alt: "Un thermomètre debout, de −12 à 4 degrés. La ville A est à −2, la ville B est bien plus bas, à −10." },
        texte: "Sur le thermomètre, plus on descend, plus il fait froid. −10 est tout en bas, loin sous −2.",
      },
      {
        bouton: "L'écrire avec des signes",
        figure: null,
        texte: "On écrit −10 < −2, et on lit : « moins dix est plus petit que moins deux ». Chez les négatifs, le nombre le plus loin de zéro est le plus petit.",
      },
    ],
    aRefaire: "Regarde la météo d'un pays froid en hiver, et cherche la ville la plus froide du jour.",
    defis: [
      {
        type: "choix",
        consigne: "Lequel de ces deux nombres est le plus petit ?",
        reponses: [{ id: "a", texte: "−3" }, { id: "b", texte: "−7" }],
        bonne: "b",
        relectures: {
          a: "−3 est plus près du zéro que −7. Sur le thermomètre, −7 est plus bas : c'est lui le plus petit.",
          b: "Oui. −7 est plus loin sous le zéro que −3 : il est plus petit.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces températures, de la plus froide à la plus chaude.",
        elements: [
          { id: "a", texte: "3 °C" },
          { id: "b", texte: "−8 °C" },
          { id: "c", texte: "0 °C" },
          { id: "d", texte: "−1 °C" },
        ],
        ordre: ["b", "d", "c", "a"],
        reussi: "Oui : −8, puis −1, puis 0, puis 3. C'est l'ordre du thermomètre, de bas en haut.",
        rate: "Pas tout à fait. Imagine le thermomètre : la plus froide est la plus basse, et tous les nombres négatifs sont sous le 0.",
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "−5 est plus petit que −4" },
          { id: "b", texte: "−20 est plus grand que −3" },
          { id: "c", texte: "0 est plus grand que −50" },
          { id: "d", texte: "−100 est plus grand que −1" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. −20 et −100 ont de grands chiffres, mais ce sont de très petits nombres : ils sont très loin sous le zéro.",
        rate: "Attention au piège : chez les négatifs, un grand chiffre donne un petit nombre. −100 est tout en bas du thermomètre.",
      },
    ],
    mots: [
      { mot: "Comparer", texte: "Dire lequel de deux nombres est le plus petit. Sur une droite debout, le plus petit est le plus bas." },
      { mot: "Plus loin de zéro", texte: "Chez les négatifs, plus le chiffre est grand, plus le nombre est petit : −10 est sous −2." },
      { mot: "Le zéro au milieu", texte: "Tout nombre négatif est plus petit que zéro, et zéro est plus petit que tout nombre positif." },
    ],
  },

  // -------------------------------------------------------------------------------------
  zero3: {
    accroche: [
      "Tu es au 2e étage. L'ascenseur descend de 5 étages.",
      "On peut l'écrire comme une addition : 2 + (−5).",
      "À quel étage arrives-tu ?",
    ],
    figure: ascenseur(-4, 3, [{ x: 2, texte: "départ" }]),
    pari: {
      reponses: [
        { id: "a", texte: "À l'étage 7" },
        { id: "b", texte: "À l'étage 3" },
        { id: "c", texte: "À l'étage −3" },
      ],
      bonne: "c",
      relectures: {
        a: "7, c'est 2 + 5 : là, tu es monté. Ici on ajoute −5 : on descend de cinq étages, et on arrive à −3.",
        b: "L'écart avec le zéro est bon : 3 étages. Mais on est passé sous le rez-de-chaussée : c'est l'étage −3.",
        c: "Gagné. En partant du 2, cinq étages plus bas : 1, 0, −1, −2, −3.",
      },
    },
    gestes: [
      {
        bouton: "Descendre jusqu'au zéro",
        figure: ascenseur(-4, 3, [{ x: 0, texte: "rez-de-chaussée" }], [{ de: 2, a: 0, texte: "2" }]),
        texte: "Deux étages pour arriver au rez-de-chaussée. Il en reste trois à descendre.",
      },
      {
        bouton: "Descendre le reste",
        figure: ascenseur(-4, 3, [{ x: -3, texte: "arrivée" }], [{ de: 2, a: 0, texte: "2" }, { de: 0, a: -3, texte: "3" }]),
        texte: "Trois étages sous le zéro : −3. Donc 2 + (−5) = −3. Ajouter un nombre négatif, c'est descendre.",
      },
    ],
    defis: [
      {
        type: "nombre",
        signe: true,
        consigne: "Tu es à l'étage 4. L'ascenseur descend de 6 étages. Combien fait 4 + (−6) ?",
        figure: ascenseur(-4, 5, [{ x: 4, texte: "départ" }]),
        attendu: -2,
        reussi: "Oui : quatre étages jusqu'au zéro, puis encore deux dessous. 4 + (−6) = −2.",
        rate: "Pars de l'étage 4 et descends de six étages, un par un.",
        indices: {
          "10": "Tu as ajouté 6. Mais on ajoute −6 : on descend de six étages.",
          "2": "Le bon écart, du mauvais côté : en descendant de six étages, tu passes sous le zéro.",
        },
      },
      {
        type: "nombre",
        signe: true,
        consigne: "Tu pars du sous-sol −3 et tu montes de 5 étages. Combien fait −3 + 5 ?",
        figure: ascenseur(-4, 4, [{ x: -3, texte: "départ" }]),
        attendu: 2,
        reussi: "Oui : trois étages pour revenir au zéro, puis encore deux. −3 + 5 = 2.",
        rate: "Pars de −3 et monte de cinq étages, un par un.",
        indices: {
          "-8": "Tu es descendu. Ajouter 5, c'est monter de cinq étages.",
          "8": "Tu es parti de l'étage 3. Le départ est sous le sol, à −3.",
          "-2": "Le bon écart, du mauvais côté : en montant de cinq étages, tu repasses au-dessus du zéro.",
        },
      },
      {
        type: "nombre",
        signe: true,
        consigne: "Tu pars du sous-sol −2 et tu descends encore de 4 étages. Combien fait −2 + (−4) ?",
        figure: ascenseur(-7, 3, [{ x: -2, texte: "départ" }]),
        attendu: -6,
        reussi: "Oui : on part d'en bas et on descend encore. −2 + (−4) = −6.",
        rate: "Pars de −2 et descends de quatre étages, un par un.",
        indices: {
          "2": "Tu es monté. On ajoute −4 : on part de −2 et on descend, on ne peut pas arriver au-dessus du zéro.",
          "6": "La distance est bonne : 6 étages. Mais tu es sous le sol : il faut le signe moins.",
          "-2": "Tu n'as pas bougé. Ajouter −4, c'est descendre de quatre étages.",
        },
      },
    ],
    mots: [
      { mot: "Ajouter un nombre positif", texte: "C'est monter. −3 + 5 : on part de −3 et on monte de 5." },
      { mot: "Ajouter un nombre négatif", texte: "C'est descendre. 2 + (−5) : on part de 2 et on descend de 5." },
      { mot: "Les parenthèses", texte: "On écrit 2 + (−5) avec des parenthèses pour que les deux signes ne se touchent pas." },
    ],
  },

  // -------------------------------------------------------------------------------------
  zero4: {
    accroche: [
      "Bataille navale. Un bateau est caché sur la grille, et ton ami te souffle sa position : (3 ; 2).",
      "Deux points sont possibles, A et B.",
      "Où est le bateau ?",
    ],
    figure: grille([{ x: 3, y: 2, texte: "A" }, { x: 2, y: 3, texte: "B" }], [], "Une grille avec deux axes gradués. Le point A est 3 carreaux à droite et 2 en haut. Le point B est 2 carreaux à droite et 3 en haut."),
    pari: {
      reponses: [
        { id: "a", texte: "Au point A" },
        { id: "b", texte: "Au point B" },
        { id: "c", texte: "On ne peut pas savoir" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le premier nombre, 3, se lit sur l'axe horizontal. Le second, 2, sur l'axe vertical.",
        b: "Le point B est en (2 ; 3) : tu as lu les deux nombres dans l'autre ordre. Le premier va toujours sur l'axe horizontal.",
        c: "On peut savoir, parce que tout le monde suit la même règle : d'abord l'axe horizontal, ensuite l'axe vertical.",
      },
    },
    gestes: [
      {
        bouton: "Lire le premier nombre",
        figure: grille([{ x: 3, y: 2, texte: "A" }, { x: 2, y: 3, texte: "B" }], [{ de: [0, 0], a: [3, 0], classe: "t-rouge", fleche: true }]),
        texte: "Le premier nombre est 3. On part du croisement des axes et on avance de 3 carreaux sur l'axe horizontal, vers la droite.",
      },
      {
        bouton: "Lire le second nombre",
        figure: grille([{ x: 3, y: 2, texte: "A", classe: "rouge" }, { x: 2, y: 3, texte: "B" }], [{ de: [0, 0], a: [3, 0], classe: "t-rouge", fleche: true }, { de: [3, 0], a: [3, 2], classe: "t-rouge", fleche: true }]),
        texte: "Le second nombre est 2. On monte de 2 carreaux. On arrive au point A : le bateau est là.",
      },
      {
        bouton: "Passer sous le zéro",
        figure: grille([{ x: -3, y: 2, texte: "C", classe: "bleu" }, { x: 2, y: -3, texte: "D", classe: "vert" }]),
        texte: "Les axes continuent de l'autre côté du zéro. C est en (−3 ; 2) : 3 vers la gauche, 2 vers le haut. D est en (2 ; −3) : 2 vers la droite, 3 vers le bas.",
      },
    ],
    aRefaire: "Trace une grille sur une feuille à carreaux et joue à la bataille navale : chaque tir se dit avec deux nombres, toujours dans le même ordre.",
    defis: [
      {
        type: "choix",
        consigne: "Quel point est en (1 ; 2) ?",
        figure: grille([{ x: 2, y: 1, texte: "E" }, { x: 1, y: 2, texte: "F" }, { x: -1, y: 2, texte: "G" }]),
        reponses: [{ id: "e", texte: "Le point E" }, { id: "f", texte: "Le point F" }, { id: "g", texte: "Le point G" }],
        bonne: "f",
        relectures: {
          e: "E est en (2 ; 1) : 2 vers la droite, 1 vers le haut. Les deux nombres sont dans l'autre ordre.",
          f: "Oui : 1 vers la droite, puis 2 vers le haut.",
          g: "G est en (−1 ; 2) : il est à gauche du zéro. Pour (1 ; 2), on part vers la droite.",
        },
      },
      {
        type: "choix",
        consigne: "Quelle est la position du point P ?",
        figure: grille([{ x: -3, y: -2, texte: "P", classe: "rouge" }]),
        reponses: [{ id: "a", texte: "(−3 ; −2)" }, { id: "b", texte: "(−2 ; −3)" }, { id: "c", texte: "(3 ; 2)" }],
        bonne: "a",
        relectures: {
          a: "Oui : 3 vers la gauche, donc −3 ; puis 2 vers le bas, donc −2.",
          b: "Les bons nombres, dans le mauvais ordre. Lis d'abord l'axe horizontal : −3.",
          c: "Les distances sont bonnes, mais P est à gauche et en bas : les deux nombres sont négatifs.",
        },
      },
      {
        type: "choix",
        consigne: "Le bateau est en (−3 ; 2). Tu tires en (2 ; −3). Alors ?",
        figure: grille([{ x: -3, y: 2, texte: "bateau", classe: "bleu" }]),
        reponses: [
          { id: "a", texte: "Touché : ce sont les mêmes nombres" },
          { id: "b", texte: "À l'eau : ce n'est pas le même point" },
          { id: "c", texte: "Touché, si on retourne la grille" },
        ],
        bonne: "b",
        relectures: {
          a: "Les mêmes nombres, mais pas dans le même ordre. (2 ; −3) est à droite et en bas : très loin du bateau.",
          b: "Oui. (2 ; −3) est à droite et en bas, le bateau est à gauche et en haut. L'ordre des deux nombres compte.",
          c: "On ne retourne pas la grille : tout le monde lit d'abord l'axe horizontal. Ton tir tombe à droite et en bas, dans l'eau.",
        },
      },
    ],
    mots: [
      { mot: "Les coordonnées", texte: "Les deux nombres qui repèrent un point. On les écrit entre parenthèses, séparés par un point-virgule : (3 ; 2)." },
      { mot: "L'ordre compte", texte: "Le premier nombre se lit sur l'axe horizontal, le second sur l'axe vertical. (3 ; 2) et (2 ; 3) sont deux points différents." },
      { mot: "L'origine", texte: "Le point (0 ; 0), là où les deux axes se croisent. On part toujours de lui." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier des nombres, la droite des relatifs
  // =====================================================================================
  zero5: {
    accroche: [
      "Tu as 5 billes, mais tu en dois 3 à une amie : on peut écrire ton compte 5 et ta dette −3.",
      "Elle te dit : « Je t'enlève ta dette. » Tu n'as rien reçu, et pourtant te voilà plus riche.",
      "Enlever une dette, est-ce gagner ?",
    ],
    figure: ardoise({ mode: "soustraction" }, { x: 160, nom: "b, ce qu'on enlève", alt: "Une droite graduée de −10 à 10, un point de départ sur 5. Une glissière choisit le nombre b qu'on soustrait ; une flèche montre le saut." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : enlever −3, c'est ajouter 3" },
        { id: "b", texte: "Non : enlever, c'est toujours perdre" },
        { id: "c", texte: "Ça ne change rien" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 5 − (−3) = 5 + 3 = 8. Soustraire une dette, c'est gagner. Traîne b jusqu'à −3 pour voir le saut.",
        b: "Enlever un gain fait perdre ; enlever une dette fait gagner. 5 − (−3) = 8. Traîne b jusqu'à −3 pour le voir.",
        c: "Ça change tout : sans la dette, ton compte passe de 5 à 8. Traîne b jusqu'à −3 pour voir le saut.",
      },
    },
    gestes: [
      {
        bouton: "Enlever une dette",
        figure: ardoise({ mode: "soustraction" }, { x: 160, nom: "b, ce qu'on enlève", alt: "La droite. Avec b = −3, la flèche part de 5 et va de trois vers la droite, jusqu'à 8." }),
        texte: "Traîne b jusqu'à −3 : 5 − (−3), c'est 5 + 3 = 8. Sur la droite, soustraire −3 fait aller de trois vers la droite. Soustraire un nombre, c'est ajouter son opposé.",
      },
      {
        bouton: "Enlever un gain",
        figure: ardoise({ mode: "soustraction" }, { x: 160, nom: "b, ce qu'on enlève", alt: "La droite. Avec b = 3, la flèche va de trois vers la gauche, jusqu'à 2." }),
        texte: "Avec b = 3, on va de trois vers la gauche : 5 − 3 = 2, comme d'habitude. Avec b = −6 : 5 + 6 = 11. Le signe moins de la soustraction et celui du nombre se combinent : moins un moins, c'est un plus.",
      },
      {
        bouton: "Partir d'ailleurs",
        figure: ardoise({ mode: "soustraction" }, { x: 160, nom: "b, ce qu'on enlève", reglages: [DEPARTS], alt: "La droite, avec un réglage : partir de 5, de −2 ou de 0." }),
        texte: "Depuis −2 : −2 − (−5) = −2 + 5 = 3. Depuis 0 : 0 − 4 = −4. La règle ne dépend pas du départ : on remplace « − b » par « + l'opposé de b », puis on ajoute.",
      },
    ],
    aRefaire: "Mets un thermomètre de cuisine au congélateur, et note la température. Sors-le, et note-la dans la cuisine au bout de cinq minutes. De combien de degrés est-elle montée ? Calcule : arrivée moins départ.",
    defis: [
      {
        type: "atelier",
        consigne: "En partant de −2, trouve le nombre b à soustraire pour arriver à 3. Lâche le curseur au bon endroit.",
        figure: ardoise({ mode: "soustraction", depart: -2 }, { x: 160, nom: "b, ce qu'on enlève", objectif: { corps: "g", mode: "arreter", mesure: { cle: "resultat", min: 3, max: 3 } }, alt: "La droite des relatifs, le départ sur −2, et la glissière de b." }),
        reussi: "Oui : −2 − (−5) = −2 + 5 = 3. Soustraire −5, c'est monter de 5.",
        rate: "Pour aller de −2 à 3, il faut monter de 5. Quel nombre faut-il soustraire pour monter ?",
      },
      {
        type: "nombre",
        consigne: "Il fait −4 °C le matin, et 7 °C l'après-midi. De combien de degrés la température a-t-elle monté ?",
        attendu: 11,
        unite: "°C",
        reussi: "Oui : arrivée moins départ, 7 − (−4) = 7 + 4 = 11 degrés.",
        rate: "L'écart, c'est l'arrivée moins le départ : 7 − (−4). Soustraire −4, c'est ajouter 4.",
        indices: {
          "3": "Tu as fait 7 − 4. Mais le départ est −4 : 7 − (−4) = 7 + 4.",
          "-11": "C'est l'écart à l'envers. Arrivée moins départ : 7 − (−4).",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Combien font 0 − (−6) ?",
        reponses: [
          { id: "a", texte: "−6" },
          { id: "b", texte: "6" },
          { id: "c", texte: "0" },
        ],
        bonne: "b",
        relectures: {
          a: "Soustraire −6, c'est ajouter 6 : 0 + 6 = 6. Le moins de la soustraction et celui du nombre se combinent.",
          b: "Oui : 0 − (−6) = 0 + 6 = 6. Effacer une dette de 6 quand on n'a rien, c'est se retrouver avec 6.",
          c: "On enlève quelque chose : le résultat change. Soustraire −6, c'est ajouter 6.",
        },
      },
    ],
    mots: [
      { mot: "Soustraire un relatif", texte: "Soustraire un nombre, c'est ajouter son opposé : 5 − (−3) = 5 + 3 = 8." },
      { mot: "Un écart", texte: "Arrivée moins départ : de −4 °C à 7 °C, 7 − (−4) = 11 degrés de plus." },
      { mot: "Moins un moins", texte: "Le signe de la soustraction et celui du nombre se combinent : − (−3) devient + 3." },
    ],
  },

  // -------------------------------------------------------------------------------------
  zero6: {
    accroche: [
      "Un miroir est posé sur le zéro de la droite graduée.",
      "Le 4 y voit son reflet, de l'autre côté, aussi loin du zéro que lui.",
      "Que vaut un nombre ajouté à son reflet ?",
    ],
    figure: ardoise({ mode: "oppose" }, { x: 208, nom: "le nombre", alt: "Une droite graduée de −10 à 10, un miroir en pointillés sur le zéro. Un nombre, et son reflet de l'autre côté." }),
    pari: {
      reponses: [
        { id: "a", texte: "Zéro, toujours" },
        { id: "b", texte: "Le double du nombre" },
        { id: "c", texte: "Ça dépend du nombre" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 4 + (−4) = 0. Un pas à droite, puis le même pas à gauche : retour au zéro. Promène le nombre pour vérifier.",
        b: "Le reflet de 4 est −4, pas 4 : 4 + (−4) = 0. Promène le nombre pour vérifier sur d'autres.",
        c: "Ça marche pour tous : un nombre et son reflet font toujours 0. Promène le nombre pour vérifier.",
      },
    },
    gestes: [
      {
        bouton: "Promener le nombre",
        figure: ardoise({ mode: "oppose" }, { x: 208, nom: "le nombre", alt: "La droite et son miroir. Quand le nombre se déplace, son reflet se déplace à l'opposé." }),
        texte: "Traîne le nombre : son reflet, l'opposé, est de l'autre côté du zéro, à la même distance. L'opposé de 4 est −4, celui de −7 est 7. Et 4 + (−4) = 0 : un nombre plus son opposé fait toujours zéro.",
      },
      {
        bouton: "Aller au zéro",
        figure: ardoise({ mode: "oppose" }, { x: 160, nom: "le nombre", alt: "Le nombre posé sur le zéro : il se confond avec son reflet." }),
        texte: "Au zéro, le nombre et son reflet se confondent : l'opposé de 0, c'est 0, le seul nombre qui soit son propre opposé. La distance au zéro, sans le signe, s'appelle la distance à zéro : 4 pour 4 comme pour −4.",
      },
    ],
    aRefaire: "Sur une règle, pose un doigt sur la graduation 10 : c'est ton zéro. Pour chaque nombre de 1 à 5, montre de l'autre main son opposé, de l'autre côté du 10. Vérifie que tes deux doigts restent à la même distance du 10.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve le nombre dont l'opposé est 7. Lâche le curseur dessus.",
        figure: ardoise({ mode: "oppose" }, { x: 208, nom: "le nombre", objectif: { corps: "g", mode: "arreter", mesure: { cle: "nombre", min: -7, max: -7 } }, alt: "La droite des relatifs, le miroir sur le zéro et la glissière du nombre." }),
        reussi: "Oui : l'opposé de −7 est 7, et −7 + 7 = 0.",
        rate: "Son reflet doit tomber sur 7 : cherche-le de l'autre côté du zéro.",
      },
      {
        type: "nombre",
        consigne: "Quel nombre faut-il ajouter à −9 pour obtenir 0 ?",
        attendu: 9,
        reussi: "Oui : −9 + 9 = 0. On ajoute l'opposé.",
        rate: "Pour revenir au zéro, il faut ajouter l'opposé de −9 : son reflet de l'autre côté.",
        indices: {
          "-9": "−9 + (−9) = −18 : on s'éloigne encore. Il faut le reflet, de l'autre côté du zéro.",
          "0": "−9 + 0 = −9 : on n'a pas bougé. Il faut remonter jusqu'au zéro.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. L'opposé d'un nombre est-il toujours négatif ?",
        reponses: [
          { id: "a", texte: "Oui : opposé veut dire moins" },
          { id: "b", texte: "Non : l'opposé de −5 est 5" },
          { id: "c", texte: "Oui, sauf pour zéro" },
        ],
        bonne: "b",
        relectures: {
          a: "L'opposé est le reflet de l'autre côté du zéro : l'opposé d'un négatif est positif. Celui de −5 est 5.",
          b: "Oui. L'opposé change le côté, pas toujours vers le négatif : l'opposé de −5 est 5, positif.",
          c: "Pour les nombres négatifs, l'opposé est positif : celui de −5 est 5.",
        },
      },
    ],
    mots: [
      { mot: "L'opposé", texte: "Le reflet d'un nombre de l'autre côté du zéro, à la même distance : 4 et −4, −7 et 7." },
      { mot: "Un nombre et son opposé", texte: "Leur somme fait toujours zéro : 4 + (−4) = 0." },
      { mot: "La distance à zéro", texte: "Le nombre sans son signe : 4 pour 4 comme pour −4. Deux opposés ont la même." },
    ],
  },

  // -------------------------------------------------------------------------------------
  zero7: {
    accroche: [
      "Un film montre un ascenseur qui descend de 3 étages à chaque minute.",
      "On passe le film à l'envers, et on remonte 2 minutes dans le temps.",
      "À l'écran, l'ascenseur monte-t-il ou descend-il ?",
    ],
    figure: ardoise({ mode: "signes" }, { x: 160, nom: "b, le nombre de sauts", alt: "Une droite graduée de −15 à 15. Des sauts de −3 partent du zéro ; une glissière choisit leur nombre b, négatif pour les faire à reculons." }),
    pari: {
      reponses: [
        { id: "a", texte: "Il monte : moins par moins, ça fait plus" },
        { id: "b", texte: "Il descend, encore plus vite" },
        { id: "c", texte: "Il ne bouge pas" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Un ascenseur qui descend, filmé à l'envers, monte : (−3) × (−2) = 6. Fais les sauts pour le voir.",
        b: "Passer un film à l'envers renverse le mouvement : la descente devient une montée. (−3) × (−2) = 6. Fais les sauts.",
        c: "Il bouge, à l'envers : la descente de 6 étages devient une montée de 6. Fais les sauts pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Faire des sauts",
        figure: ardoise({ mode: "signes" }, { x: 160, nom: "b, le nombre de sauts", alt: "La droite. Deux sauts de −3 descendent à −6 ; deux sauts à reculons montent à 6." }),
        texte: "Le premier nombre est la taille du saut, le second le nombre de sauts. (−3) × 2 : deux sauts de 3 vers le bas, −6. (−3) × (−2) : deux sauts à reculons, donc vers le haut, 6. Deux signes pareils donnent plus, deux signes contraires donnent moins.",
      },
      {
        bouton: "Changer de saut",
        figure: ardoise({ mode: "signes" }, { x: 160, nom: "b, le nombre de sauts", reglages: [FACTEURS], alt: "La droite, avec un réglage : des sauts de −3, de 3 ou de −2." }),
        texte: "Avec des sauts de 3 vers le haut : 3 × (−2) = −6, à reculons, donc vers le bas. Avec −2 : (−2) × (−4) = 8. On calcule d'abord le produit sans les signes, puis on règle le signe.",
      },
    ],
    aRefaire: "Écris la table de −3 en descendant : (−3) × 3 = −9, (−3) × 2 = −6, (−3) × 1 = −3, (−3) × 0 = 0. De combien augmente le résultat à chaque ligne ? Continue la table : que vaut donc (−3) × (−1) ? Et (−3) × (−2) ?",
    defis: [
      {
        type: "atelier",
        consigne: "Avec des sauts de −3, arrive à 12. Lâche le curseur au bon endroit.",
        figure: ardoise({ mode: "signes" }, { x: 160, nom: "b, le nombre de sauts", objectif: { corps: "g", mode: "arreter", mesure: { cle: "resultat", min: 12, max: 12 } }, alt: "La droite des relatifs, les sauts de −3 et la glissière de b." }),
        reussi: "Oui : (−3) × (−4) = 12. Quatre sauts vers le bas, faits à reculons, montent de 12.",
        rate: "Pour monter avec des sauts vers le bas, il faut les faire à reculons : un nombre de sauts négatif.",
      },
      {
        type: "nombre",
        consigne: "Combien font (−5) × (−4) ?",
        attendu: 20,
        reussi: "Oui : 5 × 4 = 20, et deux signes pareils donnent plus.",
        rate: "Calcule 5 × 4 sans les signes, puis règle le signe : deux signes pareils donnent plus.",
        indices: {
          "-20": "Deux signes pareils donnent un produit positif.",
          "-9": "C'est une multiplication, pas une addition.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Combien font (−2) × (−2) × (−2) ?",
        reponses: [
          { id: "a", texte: "8 : moins par moins fait plus" },
          { id: "b", texte: "−8" },
          { id: "c", texte: "−6" },
        ],
        bonne: "b",
        relectures: {
          a: "(−2) × (−2) = 4, oui ; mais il reste un troisième −2 : 4 × (−2) = −8. Trois signes moins, un nombre impair : le produit est négatif.",
          b: "Oui : (−2) × (−2) = 4, puis 4 × (−2) = −8. Un nombre impair de facteurs négatifs donne un produit négatif.",
          c: "C'est une multiplication : 2 × 2 × 2 = 8, pas 6. Et trois signes moins donnent un produit négatif : −8.",
        },
      },
    ],
    mots: [
      { mot: "La règle des signes", texte: "Deux signes pareils donnent un produit positif, deux signes contraires un produit négatif : (−3) × (−2) = 6." },
      { mot: "Le film à l'envers", texte: "Un ascenseur qui descend, filmé puis passé à l'envers, monte : renverser deux fois, c'est remettre à l'endroit." },
      { mot: "Compter les moins", texte: "Un nombre pair de facteurs négatifs donne un produit positif ; un nombre impair, un produit négatif." },
    ],
  },

  // -------------------------------------------------------------------------------------
  zero8: {
    accroche: [
      "Le thermostat du salon accepte toutes les températures de 18 à 22 °C, bornes comprises : 18, 19,5, 21,75…",
      "Les écrire une à une ? Il y en a une infinité, avec toutes leurs décimales.",
      "Comment écrire d'un coup tous ces nombres, sans en oublier un ?",
    ],
    figure: surLaDroite({ mode: "intervalle", intervalle: 1 }, { depart: 20, nom: "t", alt: "La droite des températures, de 15 à 25 °C. Entre 18 et 22, un morceau épais fermé par deux crochets. Une glissière choisit une température." }),
    pari: {
      reponses: [
        { id: "a", texte: "18, 19, 20, 21, 22 : la liste des cinq" },
        { id: "b", texte: "[18 ; 22] : deux crochets et deux bornes" },
        { id: "c", texte: "]18 ; 22[ : les crochets vers l'extérieur" },
      ],
      bonne: "b",
      relectures: {
        a: "La liste oublie 19,5, 20,25 et une infinité d'autres, que le thermostat accepte aussi. Il faut écrire tout un morceau de la droite : [18 ; 22], de 18 à 22, bornes comprises.",
        b: "Oui. [18 ; 22] contient tous les nombres de 18 à 22, décimales comprises. Les crochets tournés vers l'intérieur prennent les bornes : 18 et 22 sont dedans.",
        c: "Les crochets tournés vers l'extérieur laissent les bornes dehors : ]18 ; 22[ refuserait 18 °C et 22 °C, que le thermostat accepte. Bornes comprises : [18 ; 22].",
      },
    },
    gestes: [
      {
        bouton: "Promener la température",
        figure: surLaDroite({ mode: "intervalle", intervalle: 1 }, { depart: 17, nom: "t", alt: "La droite des températures et l'intervalle [18 ; 22]. Chaque température lâchée laisse un point, vert dedans, rouge dehors." }),
        texte: "Lâche la glissière à 17,5 °C : rouge, hors de [18 ; 22]. À 18 : vert, le crochet tourné vers l'intérieur prend la borne. Tout ce qui est entre les deux crochets est dedans, 19,5 comme 21,75.",
      },
      {
        bouton: "Un bord pris, un bord laissé",
        figure: surLaDroite({ mode: "intervalle", intervalle: 2 }, { reglages: [L_INTERVALLE], alt: "La droite des nombres et un intervalle. Un réglage en choisit un autre : [18 ; 22], [−2 ; 3[, ]−∞ ; 1] ou [0 ; +∞[." }),
        texte: "[−2 ; 3[ : le crochet de −2 regarde vers l'intérieur, −2 est dedans ; celui de 3 regarde vers l'extérieur, 3 est dehors. C'est −2 ≤ x < 3. Change d'intervalle : ]−∞ ; 1] n'a pas de bord à gauche.",
      },
      {
        bouton: "Vers l'infini",
        figure: surLaDroite({ mode: "intervalle", intervalle: 4 }, { depart: 2, alt: "La droite de −5 à 5 : le morceau épais part de 0 et file vers la droite, jusqu'à une pointe marquée +∞." }),
        texte: "[0 ; +∞[ contient tous les nombres positifs ou nuls, sans fin vers la droite. L'infini n'est pas un nombre : son crochet est toujours tourné vers l'extérieur. Et x ≤ 1 s'écrit ]−∞ ; 1].",
      },
    ],
    aRefaire: "Avec un thermomètre de cuisine, mesure la température en haut, au milieu et en bas du réfrigérateur. Sa zone la plus froide doit rester dans [0 ; 4] °C. Lesquelles de tes mesures sont dans cet intervalle ? Écris-les sur la droite des nombres.",
    defis: [
      {
        type: "atelier",
        consigne: "Lâche la glissière sur le plus petit nombre de l'intervalle [−2 ; 3[.",
        figure: surLaDroite({ mode: "intervalle", intervalle: 2 }, { objectif: { corps: "x", mode: "arreter", mesure: [{ cle: "x", min: -2, max: -2 }, { cle: "dedans", min: 1 }] }, alt: "La droite de −5 à 5, l'intervalle [−2 ; 3[ et la glissière." }),
        reussi: "Oui : −2. Son crochet est tourné vers l'intérieur : −2 est compris, c'est le plus petit nombre de l'intervalle.",
        rate: "Va tout à gauche du morceau épais, sur son crochet. Le crochet de −2 regarde vers l'intérieur : le bord est pris.",
      },
      {
        type: "nombre",
        consigne: "Combien de nombres entiers l'intervalle [−2 ; 3[ contient-il ?",
        attendu: 5,
        reussi: "Oui : −2, −1, 0, 1 et 2. −2 est compris, 3 ne l'est pas.",
        rate: "Compte les entiers à partir de −2, en regardant le sens de chaque crochet.",
        indices: {
          "6": "Tu as compté 3, mais son crochet est tourné vers l'extérieur : 3 n'est pas dedans. Il reste −2, −1, 0, 1 et 2 : cinq.",
          "4": "Tu as oublié −2 : son crochet est tourné vers l'intérieur, il est compris. −2, −1, 0, 1 et 2 : cinq.",
          "3": "Les entiers négatifs comptent aussi : −2 et −1, puis 0, 1 et 2. Cinq en tout.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Quel est le plus grand nombre de l'intervalle [−2 ; 3[ ?",
        figure: surLaDroite({ mode: "intervalle", intervalle: 2 }, { depart: 2.5, reglages: [LA_LOUPE_DU_BORD], alt: "La droite et l'intervalle [−2 ; 3[, avec une loupe qui s'approche du bord 3." }),
        reponses: [
          { id: "a", texte: "3" },
          { id: "b", texte: "2,9" },
          { id: "c", texte: "Il n'y en a pas" },
        ],
        bonne: "c",
        relectures: {
          a: "3 n'est pas dedans : son crochet est tourné vers l'extérieur. Prends la loupe : 2,95 est dedans, puis 2,995. Juste sous 3, il y a toujours un nombre plus près.",
          b: "2,9 est dedans, mais 2,95 aussi, et il est plus grand. Puis 2,99, 2,999… Prends la loupe : entre un nombre et 3, il reste toujours de la place. Aucun n'est le plus grand.",
          c: "Oui. 3 est exclu, et pour tout nombre sous 3, il en existe un plus près : 2,9, 2,99, 2,999… L'intervalle n'a pas de plus grand nombre : il a seulement un bord.",
        },
      },
    ],
    mots: [
      { mot: "Un intervalle", texte: "Un morceau d'un seul tenant de la droite des nombres, écrit avec deux bornes et deux crochets : [−2 ; 3[ contient tous les nombres x tels que −2 ≤ x < 3." },
      { mot: "Un crochet fermé, un crochet ouvert", texte: "Tourné vers l'intérieur, le crochet prend la borne : [−2. Tourné vers l'extérieur, il la laisse : 3[." },
      { mot: "L'infini, +∞ et −∞", texte: "Pas un nombre : une direction. [0 ; +∞[ contient tous les nombres positifs ou nuls, sans fin vers la droite. Son crochet est toujours ouvert." },
    ],
  },

  // -------------------------------------------------------------------------------------
  zero9: {
    accroche: [
      "Sur la droite des nombres, −7 et 7 sont tous les deux à 7 pas du zéro : la distance ne connaît pas le signe.",
      "On l'écrit avec deux barres : |−7| = 7 et |7| = 7. La distance entre deux nombres a et b s'écrit |a − b|.",
      "Combien de nombres sont exactement à 2 pas de 5 ?",
    ],
    figure: surLaDroite({ mode: "distance", centre: 5 }, { depart: 8, alt: "La droite de −10 à 10, le nombre 5 marqué d'un losange, et un arc qui mesure la distance entre 5 et le nombre choisi sur la glissière." }),
    pari: {
      reponses: [
        { id: "a", texte: "Un seul : 7" },
        { id: "b", texte: "Deux : 3 et 7" },
        { id: "c", texte: "Une infinité" },
      ],
      bonne: "b",
      relectures: {
        a: "7 est bien à 2 pas de 5, mais on peut aussi aller vers la gauche : 3 est à 2 pas de 5, de l'autre côté. |3 − 5| = |−2| = 2. Deux nombres : 3 et 7.",
        b: "Oui. On part de 5 et on fait 2 pas, vers la droite (7) ou vers la gauche (3). |7 − 5| = 2 et |3 − 5| = |−2| = 2.",
        c: "À 2 pas ou moins, il y en a une infinité : tout l'intervalle [3 ; 7]. Mais exactement à 2 pas, seulement deux : 3 et 7.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer la distance à 5",
        figure: surLaDroite({ mode: "distance", centre: 5 }, { depart: 3, alt: "La droite, le centre 5, et l'arc qui va de 5 au nombre choisi, sa longueur écrite au sommet." }),
        texte: "L'arc va de 5 au nombre choisi, et sa longueur est |x − 5|. Pour x = 3 : |3 − 5| = |−2| = 2. Pour x = 7 : |7 − 5| = 2. Les barres effacent le signe : il ne reste que la distance.",
      },
      {
        bouton: "Tous ceux à 2 pas ou moins",
        figure: surLaDroite({ mode: "distance", centre: 5 }, { depart: 4, reglages: [LA_BANDE], alt: "La droite et le centre 5. Un réglage montre la bande des nombres à 2 pas de 5 ou moins, de 3 à 7." }),
        texte: "Montre la bande : tous les nombres à 2 pas de 5 ou moins forment l'intervalle [3 ; 7]. Dire |x − 5| ≤ 2, c'est dire 3 ≤ x ≤ 7 : une distance devient un intervalle.",
      },
      {
        bouton: "Et autour de −5 ?",
        figure: surLaDroite({ mode: "distance", centre: -5, bande: 1 }, { depart: -4, reglages: [LE_CENTRE], alt: "La droite, le centre −5 et sa bande, de −7 à −3. Un réglage change de centre." }),
        texte: "La distance de x à −5 s'écrit |x − (−5)|, c'est-à-dire |x + 5|. Le plus trompe : |x + 5| ≤ 2 décrit les nombres proches de −5, l'intervalle [−7 ; −3].",
      },
    ],
    aRefaire: "Sur une bande de papier, trace avec la règle une droite graduée de −10 à 10. Coupe une ficelle longue de 2 graduations, tiens un bout sur 5 et rabats l'autre à droite, puis à gauche : il tombe sur 7 et sur 3. Recommence autour de −5, et écris chaque fois l'intervalle des nombres que la ficelle peut atteindre.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve les deux nombres situés exactement à 2 pas de 5 : lâche la glissière sur chacun.",
        figure: surLaDroite({ mode: "distance", centre: 5 }, { depart: 0, objectif: { corps: "x", mesure: { cle: "trouves", min: 2 } }, alt: "La droite, le centre 5 et la glissière." }),
        reussi: "Oui : 3 et 7. |3 − 5| = |−2| = 2 et |7 − 5| = 2 : un de chaque côté de 5.",
        rate: "Pars de 5 et fais 2 pas vers la droite, puis 2 pas vers la gauche.",
      },
      {
        type: "nombre",
        consigne: "Combien vaut |−3 − 4| ? C'est la distance entre −3 et 4.",
        attendu: 7,
        signe: true,
        reussi: "Oui : −3 − 4 = −7, et |−7| = 7. Sur la droite, de −3 à 4, il y a bien 7 pas.",
        rate: "Calcule d'abord −3 − 4, puis efface le signe.",
        indices: {
          "-7": "Une distance n'est jamais négative : |−7| = 7. De −3 à 4, il y a 7 pas.",
          "1": "Tu as calculé −3 + 4. Ici on soustrait : −3 − 4 = −7, et |−7| = 7.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. L'inégalité |x + 5| ≤ 2 décrit les nombres à 2 pas ou moins de quel nombre ?",
        figure: surLaDroite({ mode: "distance", centre: -5 }, { depart: -6, reglages: [LA_BANDE], alt: "La droite et le centre −5, avec le réglage de la bande." }),
        reponses: [
          { id: "a", texte: "5" },
          { id: "b", texte: "−5" },
          { id: "c", texte: "2" },
        ],
        bonne: "b",
        relectures: {
          a: "Le plus trompe : |x + 5| = |x − (−5)|, c'est la distance de x à −5. Montre la bande : elle va de −7 à −3, autour de −5.",
          b: "Oui. x + 5 = x − (−5) : |x + 5| est la distance de x à −5. Les solutions forment l'intervalle [−7 ; −3].",
          c: "2 est la distance permise, pas le centre. |x + 5| = |x − (−5)| : le centre est −5, et la bande va de −7 à −3.",
        },
      },
    ],
    mots: [
      { mot: "La valeur absolue", texte: "|a| est la distance de a à zéro : |−7| = |7| = 7. Elle n'est jamais négative." },
      { mot: "La distance entre deux nombres", texte: "|a − b|, qui vaut aussi |b − a| : la distance entre 2 et 7 est |2 − 7| = 5." },
      { mot: "|x − a| ≤ r", texte: "Les nombres à r pas de a ou moins : l'intervalle [a − r ; a + r]. |x − 5| ≤ 2 donne [3 ; 7]." },
    ],
  },
};
