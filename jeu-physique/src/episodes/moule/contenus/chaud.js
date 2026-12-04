/*
  ÎLE « LE CHAUD ET LE FROID » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ================================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    chaud1 « Tiède, c'est combien ? »       : lire une température ;
    chaud2 « Le rail trop long »            : voir qu'un solide s'allonge en chauffant ;
    chaud3 « L'eau qui refuse de chauffer » : lire un palier de changement d'état ;
    chaud4 « Le mélange »                   : prévoir la température d'un mélange.

  Le fil de l'île : la main donne une impression, le thermomètre une mesure. Et la chaleur
  n'est pas la température : elle passe du chaud vers le froid, elle allonge les rails,
  elle fait fondre la glace sans faire monter le thermomètre.

  Sûreté : aucune flamme. L'eau chaude est celle du robinet, et toujours « avec un adulte ».

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Une flèche droite, du point (x1, y1) au point (x2, y2). La couleur vient de la classe.
function fleche(x1, y1, x2, y2, classe = "t-rouge") {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const aile = (ecart) => `${(x2 - 9 * Math.cos(angle + ecart)).toFixed(1)} ${(y2 - 9 * Math.sin(angle + ecart)).toFixed(1)}`;
  return `<path class="t ${classe} epais" d="M${x1} ${y1}L${x2} ${y2}M${aile(0.5)}L${x2} ${y2}L${aile(-0.5)}"/>`;
}

// Un thermomètre debout, de « de » à « a » degrés, avec ses marques.
function thermometre(de, a, pas, marques, alt, etiquettes) {
  return { type: "droite", verticale: true, de, a, pas, etiquettes, marques, alt };
}

// Deux rails vus de côté, posés bout à bout. « ecart » est la largeur de l'espace entre eux.
function rails(ecart, ete, alt) {
  const gauche = 160 - ecart / 2;
  const droite = 160 + ecart / 2;
  return {
    type: "dessin",
    vue: [320, 146],
    alt,
    svg: `<text class="gras" x="18" y="28">${ete ? "en été" : "en hiver"}</text>
      ${ete ? '<circle class="jaune" cx="284" cy="28" r="14"/>' : ""}
      <rect class="gris" x="40" y="98" width="24" height="10"/>
      <rect class="gris" x="104" y="98" width="24" height="10"/>
      <rect class="gris" x="192" y="98" width="24" height="10"/>
      <rect class="gris" x="256" y="98" width="24" height="10"/>
      <rect class="e" x="16" y="86" width="${gauche - 16}" height="12"/>
      <rect class="e" x="${droite}" y="86" width="${304 - droite}" height="12"/>
      <line class="t" x1="10" y1="109" x2="310" y2="109"/>
      <line class="t fin" x1="160" y1="62" x2="160" y2="80"/>
      <text class="petit doux" x="160" y="56" text-anchor="middle">l'espace</text>
      <text class="petit doux" x="84" y="132" text-anchor="middle">un rail</text>
      <text class="petit doux" x="236" y="132" text-anchor="middle">le rail suivant</text>`,
  };
}

// Le verre de glaçons et son thermomètre. « glacons » : une liste de [x, y, angle].
function verre(glacons, alt) {
  const cubes = glacons
    .map(([x, y, angle]) => `<rect class="c" x="-9" y="-9" width="18" height="18" rx="2" transform="translate(${x} ${y}) rotate(${angle})"/>`)
    .join("\n      ");
  return {
    type: "dessin",
    vue: [320, 186],
    alt,
    svg: `<path class="eau" d="M113 62H207L201 171H119Z"/>
      ${cubes}
      <path class="t epais" d="M112 44L119 172H201L208 44"/>
      <rect class="c" x="156" y="12" width="8" height="140" rx="4"/>
      <circle class="rouge" cx="160" cy="152" r="7"/>
      <text class="petit doux" x="56" y="84" text-anchor="middle">la cuisine :</text>
      <text class="petit doux" x="56" y="98" text-anchor="middle">20 °C</text>
      <text class="gras rouge" x="264" y="84" text-anchor="middle">0 °C</text>
      <text class="petit doux" x="264" y="100" text-anchor="middle">au thermomètre</text>`,
  };
}

// Le verre plein de glaçons, puis le même quand la moitié a fondu.
const HUIT_GLACONS = [[132, 70, 10], [186, 72, -15], [130, 96, -20], [190, 98, 12], [134, 122, 15], [186, 124, -8], [136, 148, -12], [184, 150, 20]];
const QUATRE_GLACONS = [[132, 70, 10], [186, 72, -15], [136, 94, -20], [184, 96, 12]];

// La température du verre au fil du temps : une ligne plate à 0 °C, puis une montée.
function courbe(ajouts, alt) {
  return {
    type: "dessin",
    vue: [320, 176],
    alt,
    svg: `<path class="t" d="M50 20V152H308"/>
      <text class="petit doux" x="8" y="13">température</text>
      <text class="petit doux" x="308" y="168" text-anchor="end">temps</text>
      <line class="d" x1="50" y1="44" x2="308" y2="44"/>
      <text class="petit" x="44" y="48" text-anchor="end">20 °C</text>
      <text class="petit" x="44" y="124" text-anchor="end">0 °C</text>
      <path class="t t-rouge epais" d="M50 120H190Q215 50 304 47"/>
      ${ajouts}`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  chaud1: {
    accroche: [
      "Un bol d'eau attend sur la table. Tu rentres d'une bataille de boules de neige et tu y trempes la main : « Elle est chaude ! »",
      "Ta sœur sort d'un bain bien chaud. Elle y trempe la main à son tour : « Elle est froide ! »",
      "Alors, l'eau du bol : chaude ou froide ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Un bol d'eau. À gauche, une main froide, en bleu, y trempe : « Chaude ! ». À droite, une main chaude, en rouge, y trempe aussi : « Froide ! ».",
      svg: `<ellipse class="eau" cx="160" cy="98" rx="52" ry="7"/>
      <rect class="bleu" x="-9" y="-32" width="18" height="64" rx="9" transform="translate(134 80) rotate(-25)"/>
      <rect class="rouge" x="-9" y="-32" width="18" height="64" rx="9" transform="translate(186 80) rotate(25)"/>
      <path class="c" d="M108 98Q160 110 212 98Q212 148 160 148Q108 148 108 98Z"/>
      <text class="petit bleu" x="52" y="62" text-anchor="middle">main froide</text>
      <text class="gras" x="52" y="82" text-anchor="middle">« Chaude ! »</text>
      <text class="petit rouge" x="268" y="62" text-anchor="middle">main chaude</text>
      <text class="gras" x="268" y="82" text-anchor="middle">« Froide ! »</text>
      <text class="petit doux" x="160" y="164" text-anchor="middle">le bol d'eau</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Chaude : c'est toi qui as raison" },
        { id: "b", texte: "Froide : c'est ta sœur qui a raison" },
        { id: "c", texte: "La main ne peut pas le dire" },
      ],
      bonne: "c",
      relectures: {
        a: "Pour ta main gelée, oui. Mais ta sœur sent le contraire, dans le même bol, au même moment. L'eau n'a pas changé entre vous deux. Il faut autre chose qu'une main pour trancher.",
        b: "Pour sa main sortie du bain, oui. Mais toi, tu sens le contraire, dans le même bol, au même moment. L'eau n'a pas changé entre vous deux. Il faut autre chose qu'une main pour trancher.",
        c: "Gagné. Chaque main compare l'eau à elle-même : la tienne sort de la neige, celle de ta sœur sort du bain. Pour trancher, il faut un instrument qui ne sort ni de l'une ni de l'autre.",
      },
    },
    gestes: [
      {
        bouton: "Plonger un thermomètre",
        figure: thermometre(0, 50, 5, [{ x: 30, texte: "l'eau du bol", classe: "rouge" }], "Un thermomètre debout, gradué de 0 à 50 degrés. L'eau du bol est à 30."),
        texte: "Le thermomètre indique 30 degrés, pour toi comme pour ta sœur. Chaud et froid sont des impressions : la main compare l'eau à elle-même. Le thermomètre, lui, mesure la température : un nombre, le même pour tout le monde.",
      },
      {
        bouton: "Voir les deux repères",
        figure: thermometre(
          0,
          100,
          5,
          [{ x: 0, texte: "la glace fond", classe: "bleu" }, { x: 30, texte: "l'eau du bol" }, { x: 100, texte: "l'eau bout", classe: "rouge" }],
          "Un thermomètre debout, gradué de 0 à 100 degrés. À 0, la glace fond. À 30, l'eau du bol. À 100, l'eau bout.",
          2,
        ),
        texte: "La température se mesure en degrés Celsius, qu'on écrit °C. Deux repères : 0 °C quand la glace fond, 100 °C quand l'eau bout. L'eau du bol, à 30 °C, est tiède : entre les deux, plus près de la glace qui fond que de l'eau qui bout.",
      },
    ],
    aRefaire: "Avec un thermomètre de cuisine ou de bain, mesure l'eau froide du robinet, puis l'air de ta chambre. Avant chaque mesure, trempe la main ou sens l'air, et parie sur le nombre.",
    defis: [
      {
        type: "nombre",
        consigne: "Ce thermomètre est accroché dans une chambre. Quelle température indique le point rouge ?",
        figure: thermometre(0, 40, 2, [{ x: 18, texte: "?", classe: "rouge" }], "Un thermomètre debout, de 0 à 40 degrés, avec un nombre écrit tous les 10 degrés et quatre graduations entre deux nombres. Un point rouge est posé une graduation sous le 20.", 5),
        attendu: 18,
        unite: "°C",
        reussi: "Oui. Entre 10 et 20, quatre graduations font cinq petits pas : chacun vaut 2 degrés. Une graduation sous le 20, c'est 18 °C.",
        rate: "Cherche d'abord combien de degrés vaut un petit pas : compte les pas entre 10 et 20.",
        indices: {
          "19": "Tu as compté 1 degré par graduation. Compte les petits pas entre 10 et 20 : il y en a cinq, donc chacun vaut 2 degrés.",
          "22": "Le bon écart, mais du mauvais côté : le point est sous le 20, pas au-dessus.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces quatre températures, de la plus froide à la plus chaude.",
        elements: [
          { id: "a", texte: "L'eau qui bout" },
          { id: "b", texte: "Un congélateur, à −18 °C" },
          { id: "c", texte: "La glace qui fond" },
          { id: "d", texte: "Une chambre, à 19 °C" },
        ],
        ordre: ["b", "c", "d", "a"],
        reussi: "Oui. −18 °C au congélateur, 0 °C pour la glace qui fond, 19 °C dans la chambre, 100 °C pour l'eau qui bout.",
        rate: "Sers-toi des deux repères : la glace fond à 0 °C, l'eau bout à 100 °C. Et sous zéro, il fait plus froid qu'à zéro.",
      },
      {
        type: "choix",
        consigne: "Le matin, pieds nus, tu marches sur le carrelage : il te semble froid. Puis sur le tapis : il te semble tiède. Les deux sont dans la même pièce depuis la veille. On pose un thermomètre sur chacun. Que lit-on ?",
        reponses: [
          { id: "a", texte: "Moins sur le carrelage que sur le tapis" },
          { id: "b", texte: "La même température sur les deux" },
          { id: "c", texte: "Plus sur le carrelage que sur le tapis" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est ce que disent tes pieds, mais ce n'est qu'une impression. Le carrelage et le tapis ont passé la nuit dans la même pièce. Que mesure le thermomètre ?",
          b: "Oui. Après une nuit dans la même pièce, ils sont à la même température. Le carrelage semble froid parce qu'il prend la chaleur de ton pied plus vite que le tapis. Le pied donne une impression, le thermomètre une mesure.",
          c: "Ni plus, ni moins. Le carrelage et le tapis ont passé la nuit dans la même pièce. Tes pieds donnent une impression : que mesure le thermomètre ?",
        },
      },
    ],
    mots: [
      { mot: "La température", texte: "Ce que mesure le thermomètre : un nombre, le même pour tout le monde." },
      { mot: "Le degré Celsius", texte: "L'unité de température, qu'on écrit °C. Deux repères : 0 °C quand la glace fond, 100 °C quand l'eau bout." },
      { mot: "Une impression", texte: "Ce que sent la peau. Chaud et froid sont des impressions : la même eau semble chaude à une main et froide à une autre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud2: {
    accroche: [
      "Une voie ferrée, en hiver. Les rails d'acier sont posés bout à bout.",
      "Entre deux rails, on a laissé un petit espace, large comme un doigt.",
      "En plein été, quand le soleil chauffe la voie, que devient cet espace ?",
    ],
    figure: rails(16, false, "Deux rails vus de côté, posés bout à bout sur leurs traverses, en hiver. Entre les deux, un petit espace."),
    pari: {
      reponses: [
        { id: "a", texte: "Il se referme presque" },
        { id: "b", texte: "Il ne change pas : l'acier est trop dur pour bouger" },
        { id: "c", texte: "Il s'agrandit : les rails rétrécissent au soleil" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. En été, l'espace se referme presque. Reste à voir ce qui a bougé.",
        b: "L'acier est dur, et pourtant il bouge : très peu, sans bruit, sans que personne le pousse. Regarde la même voie en été.",
        c: "C'est l'inverse : au soleil, l'espace devient plus petit. Regarde la même voie en été.",
      },
    },
    gestes: [
      {
        bouton: "Passer à l'été",
        figure: rails(3, true, "Les mêmes rails en été, sous le soleil. Chacun s'est allongé : l'espace entre les deux est presque refermé."),
        texte: "L'espace s'est presque refermé. Personne n'a poussé les rails : en chauffant, chacun s'est allongé un tout petit peu. L'hiver, ils raccourcissent et l'espace se rouvre. Presque tous les matériaux s'allongent quand ils chauffent.",
      },
      {
        bouton: "Mesurer l'allongement",
        figure: {
          type: "tableau",
          entetes: ["Longueur d'acier", "Elle s'allonge de"],
          lignes: [["1 mètre", "un demi-millimètre"], ["100 mètres", "5 centimètres"]],
          surligner: [[1, 1]],
          alt: "Un tableau : un mètre d'acier s'allonge d'un demi-millimètre ; cent mètres d'acier s'allongent de 5 centimètres.",
        },
        texte: "Entre un jour de gel, à 0 °C, et un jour de grand soleil où le rail monte à 40 °C, un mètre d'acier s'allonge d'un demi-millimètre environ. C'est peu. Mais 100 mètres s'allongent de 5 centimètres. Sans espace, les rails se pousseraient et la voie se tordrait.",
      },
    ],
    aRefaire: "En passant sur un pont, cherche une fente en travers de la chaussée, souvent bordée de dents de métal qui s'emboîtent : c'est un espace laissé exprès, pour que le pont puisse s'allonger.",
    defis: [
      {
        type: "choix",
        consigne: "Un pont en acier a un espace à chaque bout, pour pouvoir s'allonger. Quand cet espace est-il le plus large ?",
        reponses: [
          { id: "a", texte: "En été, en plein soleil" },
          { id: "b", texte: "En hiver, par grand froid" },
          { id: "c", texte: "Il a toujours la même largeur" },
        ],
        bonne: "b",
        relectures: {
          a: "En été, le pont est chaud : il est plus long, et il prend sur l'espace. Cherche le moment où le pont est le plus court.",
          b: "Oui. Par grand froid, le pont est le plus court : il laisse le plus de place à chaque bout.",
          c: "Le pont change de longueur avec la chaleur, donc l'espace change aussi. Quand le pont est-il le plus court ?",
        },
      },
      {
        type: "nombre",
        consigne: "Entre l'hiver et l'été, 100 mètres d'acier s'allongent de 5 centimètres. De combien de centimètres grandit une tour en acier haute de 300 mètres ?",
        attendu: 15,
        unite: "cm",
        reussi: "Oui. 300 mètres, c'est trois fois 100 mètres : 3 × 5 = 15 centimètres. Et personne ne la voit bouger.",
        rate: "300 mètres, c'est combien de fois 100 mètres ? Chaque morceau de 100 mètres s'allonge de 5 centimètres.",
        indices: {
          "5": "5 centimètres, c'est pour 100 mètres seulement. La tour en fait 300 : chaque morceau de 100 mètres s'allonge.",
          "300": "300, c'est la hauteur de la tour, en mètres. On cherche de combien elle s'allonge, en centimètres.",
        },
      },
      {
        type: "choix",
        consigne: "Le couvercle en métal d'un bocal en verre est coincé. Un adulte passe le couvercle sous l'eau chaude. Le métal s'allonge plus que le verre. Qu'arrive-t-il au couvercle ?",
        reponses: [
          { id: "a", texte: "Il serre le bocal encore plus fort" },
          { id: "b", texte: "Rien : un si petit allongement ne compte pas" },
          { id: "c", texte: "Il devient un peu plus large et se desserre" },
        ],
        bonne: "c",
        relectures: {
          a: "Un couvercle qui chauffe s'allonge dans tous les sens : son tour grandit, il ne rétrécit pas. Que fait un anneau qui grandit autour d'un bocal ?",
          b: "C'est peu, mais ici cela suffit : un couvercle tient à presque rien. Le métal chauffe et son tour grandit. Que se passe-t-il alors ?",
          c: "Oui. Le couvercle chauffe, son tour grandit un tout petit peu, plus que le verre : il ne serre plus. C'est peu, mais cela suffit.",
        },
      },
    ],
    mots: [
      { mot: "La dilatation", texte: "Un matériau qui chauffe prend un peu plus de place : il s'allonge. Quand il refroidit, il raccourcit." },
      { mot: "Le joint de dilatation", texte: "L'espace qu'on laisse exprès entre deux rails ou deux morceaux de pont, pour qu'ils puissent s'allonger sans se pousser." },
      { mot: "Peu, mais pas rien", texte: "Un mètre d'acier s'allonge d'une fraction de millimètre. Cent mètres s'allongent de plusieurs centimètres." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud3: {
    accroche: [
      "Un verre rempli de glaçons, avec un peu d'eau, dans une cuisine où il fait 20 °C. On remue : le thermomètre plongé dedans indique 0 °C.",
      "On attend, en remuant de temps en temps. La moitié des glaçons a fondu.",
      "Qu'indique alors le thermomètre ?",
    ],
    figure: verre(HUIT_GLACONS, "Un verre rempli de glaçons et d'eau, avec un thermomètre plongé dedans. La cuisine est à 20 °C. Le thermomètre indique 0 °C."),
    pari: {
      reponses: [
        { id: "a", texte: "Environ 10 °C : la moitié du chemin" },
        { id: "b", texte: "Toujours 0 °C" },
        { id: "c", texte: "Presque 20 °C, comme la cuisine" },
      ],
      bonne: "b",
      relectures: {
        a: "L'idée est naturelle : la moitié de la glace a fondu, donc la moitié du chemin serait faite. Et pourtant le thermomètre n'a pas bougé. Regarde.",
        b: "Gagné. Le thermomètre n'a pas bougé d'un degré. Reste à comprendre où est passée la chaleur de la cuisine.",
        c: "La cuisine réchauffe bien le verre, tu as raison. Et pourtant le thermomètre n'a pas bougé. Regarde.",
      },
    },
    gestes: [
      {
        bouton: "Lire le thermomètre",
        figure: verre(QUATRE_GLACONS, "Le même verre, plus tard : il reste la moitié des glaçons, qui flottent. Le thermomètre indique toujours 0 °C."),
        texte: "Toujours 0 °C. Pendant tout ce temps, la cuisine a pourtant donné de la chaleur au verre. Cette chaleur n'a pas fait monter la température : elle a fait fondre la glace.",
      },
      {
        bouton: "Attendre le dernier glaçon",
        figure: courbe(
          `<line class="d" x1="190" y1="120" x2="190" y2="152"/>
      <text class="petit" x="190" y="168" text-anchor="middle">dernier glaçon</text>
      <text class="petit doux" x="120" y="108" text-anchor="middle">il reste de la glace</text>
      <text class="petit doux" x="262" y="98" text-anchor="middle">tout a fondu</text>`,
          "La température du verre au fil du temps. La ligne reste plate, à 0 °C, tant qu'il reste de la glace. Après le dernier glaçon, elle monte vers 20 °C.",
        ),
        texte: "Tant qu'il reste de la glace, le mélange reste à 0 °C : la ligne est plate. Quand le dernier glaçon a disparu, la chaleur n'a plus rien à faire fondre. Alors seulement la température monte, jusqu'à celle de la cuisine.",
      },
    ],
    aRefaire: "Remplis un verre de glaçons, ajoute un peu d'eau froide et remue. Plonge un thermomètre de cuisine et note la température toutes les dix minutes, en remuant avant chaque mesure. Continue un peu après le dernier glaçon.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche tous les mélanges qui sont à 0 °C.",
        elements: [
          { id: "a", texte: "De la glace pilée et de l'eau, bien remuées" },
          { id: "b", texte: "De l'eau froide du robinet, sans glace" },
          { id: "c", texte: "De la neige qui fond dans un seau, avec son eau" },
          { id: "d", texte: "Un verre dont les glaçons ont fondu depuis une heure" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Glace pilée ou neige, c'est de la glace : tant qu'il en reste dans l'eau, le mélange est à 0 °C. Sans glace, l'eau prend peu à peu la température de la pièce.",
        rate: "Cherche les mélanges où il reste de la glace. La neige, c'est aussi de la glace.",
      },
      {
        type: "choix",
        consigne: "Un verre de glaçons et d'eau se réchauffe dans une cuisine. Voici sa température au fil du temps. À quel moment le dernier glaçon a-t-il fini de fondre ?",
        figure: courbe(
          `<circle class="e" cx="120" cy="120" r="5"/>
      <text class="gras" x="120" y="108" text-anchor="middle">A</text>
      <circle class="e" cx="190" cy="120" r="5"/>
      <text class="gras" x="200" y="140">B</text>
      <circle class="e" cx="231" cy="67" r="5"/>
      <text class="gras" x="244" y="86">C</text>`,
          "La température d'un verre au fil du temps : une ligne plate à 0 °C, puis une montée vers 20 °C. Le point A est sur la ligne plate, le point B au coin où la montée commence, le point C sur la montée.",
        ),
        reponses: [
          { id: "a", texte: "Au point A" },
          { id: "b", texte: "Au point B" },
          { id: "c", texte: "Au point C" },
        ],
        bonne: "b",
        relectures: {
          a: "En A, la ligne est encore plate : le mélange est à 0 °C, il reste de la glace. Cherche l'endroit où la ligne cesse d'être plate.",
          b: "Oui. Jusqu'en B, la ligne est plate : il reste de la glace. À partir de B, la température monte : il n'y a plus rien à faire fondre.",
          c: "En C, la température monte déjà depuis un moment : la glace a disparu avant. Cherche l'endroit où la ligne cesse d'être plate.",
        },
      },
      {
        type: "choix",
        consigne: "Deux verres d'eau et de glaçons, remués depuis un bon moment. Dans le premier, il reste 3 glaçons. Dans le second, il en reste 12. Lequel est le plus froid ?",
        reponses: [
          { id: "a", texte: "Celui aux 12 glaçons : plus de glace, plus de froid" },
          { id: "b", texte: "Celui aux 3 glaçons" },
          { id: "c", texte: "Aucun : ils sont tous les deux à 0 °C" },
        ],
        bonne: "c",
        relectures: {
          a: "Plus de glace, c'est du froid pour plus longtemps, pas une eau plus froide. Tant qu'il reste de la glace, à quelle température est le mélange ?",
          b: "Moins de glaçons ne rend pas l'eau plus froide. Tant qu'il reste de la glace, à quelle température est le mélange ?",
          c: "Oui. Tant qu'il reste de la glace, le mélange est à 0 °C, avec 3 glaçons comme avec 12. Le verre aux 12 glaçons restera seulement froid plus longtemps.",
        },
      },
    ],
    mots: [
      { mot: "La fusion", texte: "Le passage de la glace à l'eau liquide. La glace fond à 0 °C." },
      { mot: "Le palier", texte: "Le moment où la température ne bouge plus alors que la chaleur arrive toujours. Sur la courbe, c'est une ligne plate." },
      { mot: "Chaleur et température", texte: "Ce n'est pas la même chose. Le verre reçoit de la chaleur tout le temps, mais sa température ne monte pas tant que la glace fond." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud4: {
    accroche: [
      "Deux verres de la même taille, remplis pareil. Dans l'un, de l'eau à 20 °C. Dans l'autre, de l'eau à 40 °C.",
      "On verse les deux dans un saladier, et on remue.",
      "Quelle température indique le thermomètre plongé dans le saladier ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 160],
      alt: "Deux verres de la même taille : à gauche de l'eau à 20 °C, à droite de l'eau à 40 °C. Deux flèches les mènent vers un saladier, au milieu, marqué d'un point d'interrogation.",
      svg: `<rect class="bleu" x="41" y="50" width="48" height="59" opacity="0.5"/>
      <path class="t" d="M40 34V110H90V34"/>
      <text class="gras bleu" x="65" y="130" text-anchor="middle">20 °C</text>
      <text class="petit doux" x="65" y="146" text-anchor="middle">eau froide</text>
      <rect class="rouge" x="231" y="50" width="48" height="59" opacity="0.5"/>
      <path class="t" d="M230 34V110H280V34"/>
      <text class="gras rouge" x="255" y="130" text-anchor="middle">40 °C</text>
      <text class="petit doux" x="255" y="146" text-anchor="middle">eau chaude</text>
      <path class="c" d="M112 70H208Q208 114 160 114Q112 114 112 70Z"/>
      <text class="gras" x="160" y="98" text-anchor="middle">?</text>
      <text class="petit doux" x="160" y="146" text-anchor="middle">le saladier</text>
      ${fleche(96, 36, 124, 60, "t-bleu")}
      ${fleche(224, 36, 196, 60, "t-rouge")}`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "60 °C : les deux s'ajoutent" },
        { id: "b", texte: "40 °C : c'est le chaud qui gagne" },
        { id: "c", texte: "30 °C : entre les deux" },
      ],
      bonne: "c",
      relectures: {
        a: "Les litres s'ajoutent, pas les degrés : deux eaux tièdes ne font pas une eau brûlante. Regarde ce que devient chacune.",
        b: "L'eau chaude ne gagne pas : elle donne de sa chaleur à l'eau froide, et elle se refroidit en la donnant. Regarde.",
        c: "Gagné. 30 °C, juste entre 20 et 40. Regarde comment les deux eaux y arrivent.",
      },
    },
    gestes: [
      {
        bouton: "Verser et remuer",
        figure: {
          type: "droite",
          verticale: true,
          de: 10,
          a: 50,
          pas: 5,
          marques: [{ x: 20, texte: "eau froide", classe: "bleu" }, { x: 30, texte: "le mélange" }, { x: 40, texte: "eau chaude", classe: "rouge" }],
          sauts: [{ de: 20, a: 30, texte: "+10" }, { de: 40, a: 30, texte: "−10" }],
          alt: "Un thermomètre debout, de 10 à 50 degrés. L'eau froide part de 20 et monte de 10. L'eau chaude part de 40 et descend de 10. Le mélange est à 30.",
        },
        texte: "Le thermomètre indique 30 °C. L'eau chaude s'est refroidie de 10 degrés, l'eau froide s'est réchauffée de 10 degrés : elles finissent à la même température. Comme il y avait autant de l'une que de l'autre, c'est pile au milieu.",
      },
      {
        bouton: "Suivre la chaleur",
        figure: null,
        texte: "La chaleur est passée de l'eau chaude vers l'eau froide, jamais dans l'autre sens. L'échange s'arrête quand tout est à la même température : il n'y a plus ni plus chaud ni plus froid.",
      },
    ],
    aRefaire: "Avec un adulte : remplis un verre d'eau froide et un verre pareil d'eau chaude du robinet. Mesure chacun avec un thermomètre de cuisine, puis parie sur le mélange. Verse les deux dans un saladier, remue et mesure.",
    defis: [
      {
        type: "nombre",
        consigne: "On mélange un verre d'eau à 10 °C et un verre de la même taille à 40 °C. Quelle est la température du mélange ?",
        attendu: 25,
        unite: "°C",
        reussi: "Oui. À parts égales, c'est pile au milieu. Entre 10 et 40, il y a 30 degrés d'écart : 15 de chaque côté. 10 + 15 = 25 °C.",
        rate: "À parts égales, le mélange finit pile au milieu. Quel nombre est à la même distance de 10 et de 40 ?",
        indices: {
          "50": "Tu as ajouté les deux températures. Mais le mélange ne peut pas être plus chaud que l'eau la plus chaude : cherche le milieu.",
          "30": "30, c'est l'écart entre 10 et 40. Le milieu est à la moitié de cet écart au-dessus de 10.",
        },
      },
      {
        type: "choix",
        consigne: "Cette fois, on mélange deux verres d'eau à 20 °C et un seul verre d'eau à 50 °C, tous de la même taille. Où finit la température du mélange ?",
        reponses: [
          { id: "a", texte: "Pile au milieu : 35 °C" },
          { id: "b", texte: "Plus près de 20 °C que de 50 °C" },
          { id: "c", texte: "Plus près de 50 °C que de 20 °C" },
        ],
        bonne: "b",
        relectures: {
          a: "Pile au milieu, c'est quand il y a autant d'eau chaude que d'eau froide. Ici, il y a deux fois plus d'eau froide. De quel côté cela tire-t-il ?",
          b: "Oui. Il y a deux fois plus d'eau froide : elle tire le mélange de son côté. Il finit à 30 °C, plus près de 20 que de 50.",
          c: "L'eau chaude ne compte pas plus que l'autre. Et ici, il y a deux fois plus d'eau froide. De quel côté cela tire-t-il ?",
        },
      },
      {
        type: "nombre",
        consigne: "On mélange un verre d'eau à 18 °C et un autre verre d'eau à 18 °C. Quelle est la température du mélange ?",
        attendu: 18,
        unite: "°C",
        reussi: "Oui. Les deux eaux sont déjà à la même température : aucune n'a de chaleur à donner à l'autre. Le mélange reste à 18 °C.",
        rate: "Y a-t-il ici une eau plus chaude que l'autre ? Sans plus chaud ni plus froid, rien ne change.",
        indices: {
          "36": "Les degrés ne s'ajoutent pas : deux eaux fraîches ne font pas une eau chaude. Y a-t-il ici une eau plus chaude que l'autre ?",
          "9": "Rien ne se partage ici : les deux eaux sont déjà à la même température. Aucune ne réchauffe ni ne refroidit l'autre.",
        },
      },
    ],
    mots: [
      { mot: "L'équilibre thermique", texte: "Le moment où tout est à la même température. La chaleur n'a plus de raison de passer de l'un à l'autre." },
      { mot: "Du chaud vers le froid", texte: "La chaleur passe toujours de ce qui est plus chaud vers ce qui est plus froid, jusqu'à l'égalité des températures." },
      { mot: "Pile au milieu", texte: "Quand on mélange autant d'eau chaude que d'eau froide, la température finit juste entre les deux : 20 °C et 40 °C donnent 30 °C." },
    ],
  },
};
