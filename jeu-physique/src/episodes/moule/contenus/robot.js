/*
  ÎLE « LE ROBOT » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ====================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    robot1 « La tartine »               : écrire des ordres sans trou ;
    robot2 « Encore, encore, encore »   : faire répéter le robot ;
    robot3 « Si le mur, alors tourne »  : faire choisir le robot ;
    robot4 « La boîte à étiquette »     : ranger une valeur dans une variable ;
    robot5 « Devine mon nombre »        : chercher en coupant en deux.

  Le fil de l'île : un robot fait exactement ce qui est écrit, rien de plus. On lui apprend
  donc, une idée à la fois, à suivre une liste, à recommencer, à choisir, à se souvenir, et
  enfin à chercher vite.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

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
};
