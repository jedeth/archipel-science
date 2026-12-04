/*
  ÎLE « SOUS ZÉRO » — LES FICHES DES ÉTAPES DU PRIMAIRE
  =====================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    zero1 « Le parking du sous-sol » : lire un nombre plus petit que zéro ;
    zero2 « Plus froid que froid »   : comparer deux nombres négatifs ;
    zero3 « L'ascenseur »            : additionner deux nombres relatifs ;
    zero4 « La bataille navale »     : repérer un point avec deux nombres.

  Le fil de l'île : un nombre négatif, c'est un étage sous le rez-de-chaussée. Tout se lit
  sur une droite debout, celle de l'ascenseur ou du thermomètre.

  CE FICHIER SERT DE MODÈLE aux fiches des autres îles. Il ne contient que des données :
  des textes, des nombres, des listes. contenus.test.js relit chaque fiche.
*/

// La droite de l'ascenseur, de l'étage « de » à l'étage « a », avec ce qu'on y montre.
function ascenseur(de, a, marques = [], sauts = [], alt = "Les étages d'un immeuble, sur une droite debout") {
  return { type: "droite", verticale: true, de, a, pas: 1, marques, sauts, alt };
}

// La grille de la bataille navale : quatre quadrants, de −4 à 4 et de −3 à 3.
function grille(points, segments = [], alt = "Une grille avec deux axes gradués qui se croisent en zéro") {
  return { type: "grille", de: [-4, -3], colonnes: 8, lignes: 6, graduations: true, points, segments, alt };
}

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
};
