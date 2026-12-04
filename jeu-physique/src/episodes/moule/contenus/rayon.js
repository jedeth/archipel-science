/*
  ÎLE « LE RAYON » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ====================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    rayon1 « Le théâtre d'ombres »         : comprendre comment se forme une ombre ;
    rayon2 « Le billard »                  : prévoir où repart un rayon sur un miroir ;
    rayon3 « La paille cassée »            : voir un rayon changer de direction ;
    rayon4 « Sept couleurs dans le blanc » : décomposer la lumière blanche ;
    rayon5 « Rouge plus vert »             : mélanger des lumières colorées.

  Le fil de l'île : la lumière va tout droit, et on la suit en traçant un trait, le rayon.
  Elle ne quitte la ligne droite que pour rebondir (le miroir), tourner (l'eau) ou
  s'étaler en couleurs (le prisme).

  Sûreté : une lampe de poche, jamais de laser, et on ne regarde jamais le Soleil.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// ---- Les dessins du théâtre d'ombres (rayon1) -------------------------------------------
// La lampe est à gauche, le mur à droite, la main entre les deux, à l'abscisse « x ».
// La lumière part du point (36 ; 100) ; la main va de 80 à 120 ; le mur est en x = 270.
// Les deux rayons du bord sont de vraies droites : on calcule où ils touchent le mur.
function ombre(x, { rayons = true, fleche = false, alt }) {
  const demi = (20 * (270 - 36)) / (x - 36);          // la demi-hauteur de l'ombre sur le mur
  const haut = (100 - demi).toFixed(1);
  const bas = (100 + demi).toFixed(1);
  return {
    type: "dessin",
    vue: [300, 200],
    alt,
    svg: `
      <rect class="gris" x="270" y="20" width="12" height="172"/>
      ${rayons ? `<polygon class="gris" opacity="0.45" points="${x},80 270,${haut} 270,${bas} ${x},120"/>` : ""}
      <rect class="e" x="264" y="${haut}" width="6" height="${(2 * demi).toFixed(1)}"/>
      ${rayons ? `<line class="t t-rouge" x1="36" y1="100" x2="270" y2="${haut}"/><line class="t t-rouge" x1="36" y1="100" x2="270" y2="${bas}"/>` : ""}
      <rect class="e" x="8" y="93" width="20" height="14" rx="3"/>
      <circle class="jaune" cx="33" cy="100" r="7"/>
      <rect class="p" x="${x - 4}" y="80" width="8" height="40" rx="4"/>
      ${fleche ? `<path class="t t-rouge" d="M${x - 14} 62H${x - 52}M${x - 52} 62l9 -5M${x - 52} 62l9 5"/>` : ""}
      <text class="petit" x="20" y="128" text-anchor="middle">lampe</text>
      <text class="petit" x="${x}" y="138" text-anchor="middle">main</text>
      <text class="petit" x="274" y="13" text-anchor="middle">mur</text>`,
  };
}

// ---- Les dessins du billard (rayon2, rayon3 n'en a pas besoin) --------------------------
// Une vue de côté sur un quadrillage : le miroir est la barre du bas, de 0 à 8.
function billard(points, segments, alt, lignes = 4) {
  return {
    type: "grille", de: [0, 0], colonnes: 8, lignes, alt,
    polygones: [{ points: [[0, 0], [8, 0], [8, 0.2], [0, 0.2]], classe: "bleu" }],
    points, segments,
  };
}

// ---- Les dessins de la paille (rayon3) --------------------------------------------------
// Un récipient d'eau vu en coupe. Le vrai bout de la paille est en (120 ; 160). Le rayon
// monte jusqu'à la surface en (180 ; 70), puis se couche dans l'air, vers l'œil.
// Les pentes suivent la vraie loi (indice de l'eau : 1,33) : 60 pour 90 dans l'eau,
// 60 pour 55 dans l'air.
const RECIPIENT = `
  <rect class="eau" x="40" y="70" width="220" height="110"/>
  <path class="t" d="M40 40V180H260V40"/>
  <text class="petit doux" x="50" y="60">air</text>
  <text class="petit doux" x="50" y="90">eau</text>`;
const PAILLE_VRAIE = `<path class="t epais" d="M158 20L120 160"/>`;
const OEIL = `
  <ellipse class="c" cx="252" cy="11" rx="10" ry="6"/>
  <circle class="e" cx="250" cy="12" r="3"/>
  <text class="petit" x="266" y="24">œil</text>`;

// ---- Les dessins du prisme (rayon4) -----------------------------------------------------
// Le rayon blanc arrive par la gauche, traverse le prisme, et ressort en éventail vers le
// mur. Le rouge est le moins dévié (en haut), le violet le plus dévié (en bas).
// Il n'y a pas de classe « orange » ni « violet » : on pose un voile rouge sur du jaune,
// et un voile rouge sur du bleu.
const BANDE = `
  <rect class="rouge" x="262" y="104" width="16" height="9"/>
  <rect class="jaune" x="262" y="113" width="16" height="9"/>
  <rect class="rouge" opacity="0.5" x="262" y="113" width="16" height="9"/>
  <rect class="jaune" x="262" y="122" width="16" height="9"/>
  <rect class="vert" x="262" y="131" width="16" height="9"/>
  <rect class="bleu" x="262" y="140" width="16" height="9"/>
  <rect class="bleu" x="262" y="149" width="16" height="9"/>
  <rect class="rouge" opacity="0.4" x="262" y="149" width="16" height="9"/>`;
function prisme({ couleurs = true, pointilles = false, alt }) {
  return {
    type: "dessin",
    vue: [300, 190],
    alt,
    svg: `
      <rect class="gris" x="280" y="14" width="10" height="166"/>
      ${pointilles ? `<line class="d" x1="102" y1="86" x2="262" y2="30"/><text class="petit doux" x="176" y="38" text-anchor="middle">sans prisme</text>` : ""}
      <polygon class="c" points="8,115 100,83 104,89 12,121"/>
      <polygon class="q" points="80,130 160,130 120,50"/>
      ${couleurs ? `
      <line class="t fin" x1="103" y1="86" x2="138" y2="86"/>
      <line class="t t-rouge" x1="138" y1="86" x2="262" y2="108"/>
      <line class="t t-vert" x1="138" y1="86" x2="262" y2="135"/>
      <line class="t t-bleu" x1="138" y1="86" x2="262" y2="153"/>
      ${BANDE}
      <text class="petit rouge" x="270" y="98" text-anchor="middle">rouge</text>
      <text class="petit" x="268" y="173" text-anchor="middle">violet</text>` : `<text class="gras rouge" x="250" y="110" text-anchor="middle">?</text>`}
      <text class="petit" x="120" y="122" text-anchor="middle">prisme</text>
      <text class="petit" x="10" y="150">lumière blanche</text>`,
  };
}

// ---- Les dessins des lampes de couleur (rayon5) -----------------------------------------
// Des taches rondes sur un mur noir. Les zones où deux taches se recouvrent sont tracées
// à part (deux arcs de cercle), pour leur donner leur couleur à elles.
const MUR_NOIR = `<rect class="e" x="20" y="10" width="260" height="160" rx="10"/>`;
function deuxTaches(milieu, alt) {
  return {
    type: "dessin",
    vue: [300, 180],
    alt,
    svg: `
      ${MUR_NOIR}
      <circle class="rouge" cx="125" cy="90" r="48"/>
      <circle class="vert" cx="175" cy="90" r="48"/>
      <path class="${milieu}" d="M150 49A48 48 0 0 1 150 131A48 48 0 0 1 150 49Z"/>
      ${milieu === "c" ? `<text class="gras" x="150" y="95" text-anchor="middle">?</text>` : ""}`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  rayon1: {
    accroche: [
      "Le soir, une lampe de poche posée sur la table éclaire le mur.",
      "Tu mets ta main entre la lampe et le mur : son ombre apparaît sur le mur.",
      "Tu approches ta main de la lampe, sans rien bouger d'autre.",
      "Que fait l'ombre sur le mur ?",
    ],
    figure: ombre(150, { rayons: false, fleche: true, alt: "Une lampe de poche à gauche, un mur à droite, une main entre les deux. L'ombre de la main est sur le mur. Une flèche pousse la main vers la lampe." }),
    pari: {
      reponses: [
        { id: "a", texte: "Elle rapetisse : ta main s'éloigne du mur" },
        { id: "b", texte: "Elle garde la taille de ta main" },
        { id: "c", texte: "Elle grandit" },
      ],
      bonne: "c",
      relectures: {
        a: "On pourrait le croire : ce qui s'éloigne paraît plus petit. Mais une ombre n'est pas une photo de ta main. Près de la lampe, ta main arrête plus de lumière, et l'ombre grandit.",
        b: "L'ombre n'a la taille de ta main que si ta main touche presque le mur. Dès qu'elle s'en écarte, l'ombre est plus grande qu'elle, et elle grandit encore près de la lampe.",
        c: "Gagné. Plus ta main est près de la lampe, plus son ombre est grande.",
      },
    },
    gestes: [
      {
        bouton: "Tracer les rayons",
        figure: ombre(150, { alt: "Deux traits rouges partent de la lampe, frôlent le haut et le bas de la main et continuent tout droit jusqu'au mur. Entre les deux, derrière la main, c'est l'ombre." }),
        texte: "La lumière part de la lampe en ligne droite. La main arrête celle qui la touche. Les deux rayons rouges passent juste au bord de la main et continuent tout droit. Entre eux, derrière la main, aucune lumière n'arrive : c'est l'ombre.",
      },
      {
        bouton: "Approcher la main de la lampe",
        figure: ombre(100, { alt: "La main est près de la lampe. Les deux rayons du bord s'écartent beaucoup : l'ombre couvre presque tout le mur." }),
        texte: "Près de la lampe, la main barre la route à un éventail de lumière bien plus large. Les deux rayons du bord s'écartent davantage, et l'ombre couvre presque tout le mur.",
      },
      {
        bouton: "Reculer la main vers le mur",
        figure: ombre(215, { alt: "La main est près du mur. Les deux rayons du bord s'écartent peu : l'ombre est à peine plus grande que la main." }),
        texte: "Près du mur, c'est le contraire : les deux rayons n'ont presque plus le temps de s'écarter. L'ombre est à peine plus grande que la main.",
      },
    ],
    aRefaire: "Dans une pièce sombre, pose une lampe de poche sur une table, face à un mur. Fais une ombre avec tes mains. Approche-les de la lampe, puis recule-les vers le mur, et regarde l'ombre changer de taille.",
    defis: [
      {
        type: "cocher",
        consigne: "Une lampe éclaire ces objets, l'un après l'autre. Coche ceux qui laissent une ombre bien sombre sur le mur.",
        elements: [
          { id: "a", texte: "Un livre fermé" },
          { id: "b", texte: "Une vitre bien propre" },
          { id: "c", texte: "Ta main" },
          { id: "d", texte: "Une cuillère en bois" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. Le livre, la main et la cuillère barrent la route à la lumière. La vitre la laisse passer : derrière elle, presque pas d'ombre.",
        rate: "Pas tout à fait. Pour chaque objet, demande-toi : la lumière peut-elle passer à travers ?",
      },
      {
        type: "nombre",
        consigne: "La lampe est le point jaune, posée par terre. Le rayon rouge frôle le haut du pion et continue tout droit jusqu'au mur, à droite. Le pion mesure 1 carreau. Combien de carreaux mesure son ombre sur le mur ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 8, lignes: 5, graduations: true,
          polygones: [
            { points: [[1.9, 0], [2.1, 0], [2.1, 1], [1.9, 1]], classe: "p" },
            { points: [[7.8, 0], [8, 0], [8, 5], [7.8, 5]], classe: "gris" },
          ],
          segments: [{ de: [0, 0], a: [4, 2], classe: "t-rouge", fleche: true }],
          points: [{ x: 0, y: 0, classe: "jaune" }],
          alt: "Un quadrillage. La lampe est en bas à gauche. Un pion d'un carreau de haut est posé 2 carreaux plus loin. Un rayon rouge frôle son sommet. Le mur est à 8 carreaux de la lampe.",
        },
        attendu: 4,
        unite: "carreaux",
        reussi: "Oui. Le rayon monte de 1 carreau chaque fois qu'il avance de 2. Au mur, 8 carreaux plus loin, il est monté de 4 carreaux. En dessous, tout est dans l'ombre.",
        rate: "Prolonge le rayon rouge du doigt, bien droit, jusqu'au mur. À quelle hauteur arrive-t-il ?",
        indices: {
          "1": "L'ombre n'a pas la taille du pion : après lui, le rayon continue de monter. Prolonge-le jusqu'au mur.",
          "2": "2 carreaux, c'est la hauteur du rayon là où la flèche s'arrête. Le mur est plus loin : continue tout droit.",
        },
      },
      {
        type: "choix",
        consigne: "Tu fais un lapin en ombre, mais il est trop grand : ses oreilles dépassent du mur. Tu ne peux déplacer ni la lampe ni le mur. Que fais-tu ?",
        reponses: [
          { id: "a", texte: "J'approche mes mains de la lampe" },
          { id: "b", texte: "J'approche mes mains du mur" },
          { id: "c", texte: "Rien à faire : une ombre a sa taille" },
        ],
        bonne: "b",
        relectures: {
          a: "Près de la lampe, tes mains arrêtent encore plus de lumière : le lapin grandit. Il faut faire le contraire.",
          b: "Oui. Plus tes mains sont loin de la lampe, donc près du mur, plus l'ombre est petite. Le lapin rentre dans le mur.",
          c: "La taille d'une ombre peut changer : elle dépend de la place de l'objet entre la lampe et le mur. Il suffit de déplacer tes mains.",
        },
      },
    ],
    mots: [
      { mot: "Le rayon de lumière", texte: "Le chemin que suit la lumière. C'est une ligne droite : la lumière ne contourne pas les objets." },
      { mot: "L'ombre", texte: "La zone sans lumière, derrière un objet qui barre la route à la lumière." },
      { mot: "Près de la lampe, grande ombre", texte: "Plus l'objet est près de la lampe, plus son ombre est grande. Plus il est près du mur, plus elle est petite." },
    ],
  },

  // -------------------------------------------------------------------------------------
  rayon2: {
    accroche: [
      "Dans une pièce sombre, une lampe de poche éclaire un miroir de biais.",
      "Sur le dessin, le miroir est la barre bleue, en bas. Le rayon part de la lampe et descend vers lui.",
      "Où va la lumière après avoir touché le miroir ?",
    ],
    figure: billard(
      [{ x: 0, y: 3, texte: "lampe", classe: "jaune" }, { x: 4, y: 3, texte: "A" }, { x: 8, y: 3, texte: "B" }],
      [{ de: [0, 3], a: [4, 0], classe: "t-rouge", fleche: true }],
      "Un quadrillage vu de côté. Le miroir est en bas. Un rayon part de la lampe, en haut à gauche, et descend vers le milieu du miroir. Le point A est au-dessus du milieu, le point B en haut à droite.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Vers B, de l'autre côté" },
        { id: "b", texte: "Vers A, droit au-dessus du miroir" },
        { id: "c", texte: "Vers la lampe : elle revient en arrière" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le rayon repart de l'autre côté, aussi penché qu'à l'arrivée.",
        b: "Le rayon arrive penché : il repart penché lui aussi, pas tout droit. Il file de l'autre côté, vers B.",
        c: "Une balle lancée de biais contre un mur ne te revient pas dans la main : elle repart de l'autre côté. La lumière fait pareil sur le miroir, et file vers B.",
      },
    },
    gestes: [
      {
        bouton: "Suivre le rayon",
        figure: billard(
          [{ x: 0, y: 3, texte: "lampe", classe: "jaune" }, { x: 4, y: 3, texte: "A" }, { x: 8, y: 3, texte: "B", classe: "rouge" }],
          [{ de: [0, 3], a: [4, 0], classe: "t-rouge", fleche: true }, { de: [4, 0], a: [8, 3], classe: "t-rouge", fleche: true }],
          "Le rayon descend de la lampe jusqu'au milieu du miroir, puis remonte de l'autre côté jusqu'au point B.",
        ),
        texte: "Le rayon touche le miroir et rebondit. Il ne revient pas vers la lampe, il ne remonte pas tout droit : il repart de l'autre côté, vers B.",
      },
      {
        bouton: "Compter les carreaux",
        figure: billard(
          [{ x: 0, y: 3, texte: "lampe", classe: "jaune" }, { x: 8, y: 3, texte: "B", classe: "rouge" }],
          [{ de: [4, 0], a: [4, 4], classe: "d" }, { de: [0, 3], a: [4, 0], classe: "t-rouge", fleche: true }, { de: [4, 0], a: [8, 3], classe: "t-rouge", fleche: true }],
          "Le même dessin, avec un trait pointillé dressé au point de rebond. Le rayon qui arrive et le rayon qui repart sont penchés pareil, de chaque côté du pointillé.",
        ),
        texte: "À l'arrivée, le rayon descend de 3 carreaux en avançant de 4. Au départ, il monte de 3 carreaux en avançant de 4. Il est penché pareil des deux côtés : il repart avec le même angle qu'à l'arrivée.",
      },
      {
        bouton: "Redresser la lampe",
        figure: billard(
          [{ x: 3, y: 3, texte: "lampe", classe: "jaune" }],
          [{ de: [4, 0], a: [4, 4], classe: "d" }, { de: [3, 3], a: [4, 0], classe: "t-bleu", fleche: true }, { de: [4, 0], a: [5, 3], classe: "t-bleu", fleche: true }],
          "La lampe est presque au-dessus du point de rebond. Le rayon arrive presque droit, et repart presque droit, de l'autre côté du pointillé.",
        ),
        texte: "Si le rayon arrive presque droit, il repart presque droit. S'il arrive très penché, il repart très penché. C'est comme une boule de billard qui rebondit sur la bande.",
      },
    ],
    aRefaire: "Dans une pièce sombre, pose un petit miroir à plat sur une table et éclaire-le de biais avec une lampe de poche. Cherche la tache de lumière au mur ou au plafond, puis penche la lampe autrement. N'envoie la lumière dans les yeux de personne.",
    defis: [
      {
        type: "choix",
        consigne: "Le rayon part de la lampe et touche le miroir. Vers quel point repart-il ?",
        figure: billard(
          [{ x: 1, y: 4, classe: "jaune" }, { x: 3, y: 4, texte: "P" }, { x: 5, y: 4, texte: "Q" }, { x: 7, y: 4, texte: "R" }],
          [{ de: [1, 4], a: [3, 0], classe: "t-rouge", fleche: true }],
          "La lampe est en haut à gauche. Le rayon descend de 4 carreaux en avançant de 2 et touche le miroir. Sur la ligne de la lampe : P au-dessus du rebond, Q 2 carreaux plus loin, R 4 carreaux plus loin.",
        ),
        reponses: [{ id: "p", texte: "Vers P" }, { id: "q", texte: "Vers Q" }, { id: "r", texte: "Vers R" }],
        bonne: "q",
        relectures: {
          p: "P est juste au-dessus du point de rebond. Or le rayon arrive penché : il repart penché aussi.",
          q: "Oui. Il est descendu de 4 carreaux en avançant de 2 : il remonte de 4 carreaux en avançant de 2.",
          r: "Trop loin : pour aller vers R, le rayon devrait repartir bien plus couché qu'il n'est arrivé.",
        },
      },
      {
        type: "nombre",
        consigne: "Le rayon part de la lampe, touche le miroir au point rouge, puis repart. Quand il est remonté à la hauteur de la lampe, à combien de carreaux de la lampe se trouve-t-il ?",
        figure: billard(
          [{ x: 1, y: 3, classe: "jaune" }, { x: 4, y: 0, classe: "rouge" }],
          [{ de: [1, 3], a: [4, 0], classe: "t-rouge", fleche: true }],
          "La lampe est à 3 carreaux au-dessus du miroir. Le rayon descend en biais et touche le miroir 3 carreaux plus à droite, au point rouge.",
        ),
        attendu: 6,
        unite: "carreaux",
        reussi: "Oui. 3 carreaux pour aller jusqu'au point rouge, et encore 3 de l'autre côté pour remonter aussi haut : 6 carreaux.",
        rate: "Trace le rayon qui repart : il remonte d'un carreau chaque fois qu'il avance d'un carreau.",
        indices: {
          "3": "3 carreaux, c'est le chemin de la lampe au point rouge. Après le rebond, le rayon avance encore autant de l'autre côté.",
          "0": "Le rayon ne revient pas sur la lampe : il repart de l'autre côté du point rouge.",
        },
      },
      {
        type: "choix",
        consigne: "Cette fois le miroir est debout, à droite. Le rayon part de la lampe, en bas, et monte vers lui. Où repart-il ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 8, lignes: 6,
          polygones: [{ points: [[7.8, 0], [8, 0], [8, 6], [7.8, 6]], classe: "bleu" }],
          segments: [{ de: [2, 0], a: [8, 3], classe: "t-rouge", fleche: true }],
          points: [{ x: 2, y: 0, classe: "jaune" }, { x: 2, y: 6, texte: "A" }, { x: 2, y: 3, texte: "C" }],
          alt: "Le miroir est debout, à droite. La lampe est en bas. Le rayon monte en biais et touche le miroir à mi-hauteur. Le point A est en haut à gauche, le point C à gauche, à mi-hauteur.",
        },
        reponses: [
          { id: "a", texte: "Il redescend vers la lampe" },
          { id: "b", texte: "Il part vers C, tout droit vers la gauche" },
          { id: "c", texte: "Il continue de monter, vers A" },
        ],
        bonne: "c",
        relectures: {
          a: "Le rayon ne rebrousse pas chemin. Il montait en arrivant : il monte encore en repartant, mais vers la gauche.",
          b: "Pour repartir bien en face du miroir, il aurait fallu arriver bien en face. Ce rayon arrive penché : il repart penché.",
          c: "Oui. Le miroir a tourné, la règle n'a pas changé : le rayon repart de l'autre côté, avec le même angle. Il monte encore de 3 carreaux en reculant de 6.",
        },
      },
    ],
    mots: [
      { mot: "La réflexion", texte: "Quand la lumière rebondit sur un miroir, on dit qu'elle se réfléchit." },
      { mot: "Le même angle", texte: "Le rayon repart du miroir avec le même angle qu'à l'arrivée, de l'autre côté." },
      { mot: "Comme au billard", texte: "Une boule de billard qui touche la bande repart penchée pareil. La lumière fait la même chose sur un miroir." },
    ],
  },

  // -------------------------------------------------------------------------------------
  rayon3: {
    accroche: [
      "Une paille trempe dans un récipient plein d'eau.",
      "Regarde-la d'en haut, un peu de côté : à la surface de l'eau, elle a l'air cassée en deux.",
      "Que lui est-il arrivé ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 200],
      alt: "Un récipient d'eau vu de côté. Une paille y trempe. À la surface de l'eau, elle semble faire un coude.",
      svg: `${RECIPIENT}
        <path class="t epais" d="M158 20L144.4 70L120 125"/>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "L'eau a plié la paille pour de vrai" },
        { id: "b", texte: "La paille est droite : c'est la lumière qui a tourné" },
        { id: "c", texte: "C'est le récipient qui déforme, pas l'eau" },
      ],
      bonne: "b",
      relectures: {
        a: "On le jurerait, tant le coude est net. Mais sors la paille : elle n'a pas un pli. Ce n'est pas elle qui a changé de direction, c'est la lumière, en sortant de l'eau.",
        b: "Gagné. La paille n'a rien. C'est la lumière venue d'elle qui change de direction en sortant de l'eau.",
        c: "Ici, tu regardes par-dessus : la lumière ne traverse pas la paroi du récipient. Elle sort par la surface de l'eau, et c'est là qu'elle tourne.",
      },
    },
    gestes: [
      {
        bouton: "Sortir la paille de l'eau",
        figure: null,
        texte: "Hors de l'eau, la paille est toute droite, sans un pli. L'eau ne l'a pas abîmée. Ce qui a changé, ce n'est donc pas la paille.",
      },
      {
        bouton: "Suivre un rayon de lumière",
        figure: {
          type: "dessin",
          vue: [300, 200],
          alt: "La paille, bien droite, plonge jusqu'au fond. Un rayon rouge part de son bout, monte dans l'eau, puis à la surface se couche vers la droite, jusqu'à l'œil.",
          svg: `${RECIPIENT}${PAILLE_VRAIE}${OEIL}
            <path class="t t-rouge" d="M120 160L180 70L236 19"/>
            <circle class="rouge" cx="120" cy="160" r="4"/>
            <text class="petit" x="112" y="172" text-anchor="end">vrai bout</text>`,
        },
        texte: "La lumière part du bout de la paille, monte tout droit dans l'eau, puis sort dans l'air. À la surface, elle change de direction : elle se couche un peu plus. Ensuite, elle file de nouveau tout droit jusqu'à ton œil.",
      },
      {
        bouton: "Chercher d'où elle semble venir",
        figure: {
          type: "dessin",
          vue: [300, 200],
          alt: "Le même dessin. Un trait pointillé prolonge en arrière le rayon reçu par l'œil : il arrive plus haut que le vrai bout de la paille. La paille vue fait un coude à la surface.",
          svg: `${RECIPIENT}${PAILLE_VRAIE}${OEIL}
            <path class="t t-rouge" d="M120 160L180 70L236 19"/>
            <line class="d" x1="180" y1="70" x2="120" y2="125"/>
            <path class="t t-bleu" d="M144.4 70L120 125"/>
            <circle class="rouge" cx="120" cy="160" r="4"/>
            <circle class="bleu" cx="120" cy="125" r="4"/>
            <text class="petit" x="112" y="172" text-anchor="end">vrai bout</text>
            <text class="petit bleu" x="112" y="124" text-anchor="end">bout vu</text>`,
        },
        texte: "Ton œil ne sait pas que la lumière a tourné. Il croit qu'elle est venue tout droit, et voit le bout de la paille plus haut qu'il n'est. Tout le bas de la paille semble relevé : elle a l'air cassée à la surface.",
      },
    ],
    aRefaire: "Pose une pièce au fond d'un bol vide. Recule jusqu'à ce que le bord du bol te cache tout juste la pièce, et ne bouge plus la tête. Demande à quelqu'un de verser de l'eau doucement : la pièce réapparaît.",
    defis: [
      {
        type: "choix",
        consigne: "Une pièce est au fond d'un bol plein d'eau. Tu la regardes par-dessus, un peu de côté. Où la vois-tu ?",
        reponses: [
          { id: "a", texte: "Plus haut qu'elle n'est, plus près de la surface" },
          { id: "b", texte: "Plus bas qu'elle n'est" },
          { id: "c", texte: "Exactement à sa place" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Comme le bout de la paille : la lumière se couche en sortant de l'eau, et ton œil place la pièce plus haut qu'elle n'est.",
          b: "C'est l'inverse. En sortant de l'eau, la lumière se couche : en la prolongeant tout droit, ton œil place la pièce plus haut.",
          c: "Elle serait à sa place si la lumière venait tout droit. Mais elle tourne en sortant de l'eau, et ton œil ne le sait pas.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les trajets où la lumière change de direction en chemin.",
        elements: [
          { id: "a", texte: "D'un poisson dans la mare à l'œil du pêcheur, sur la berge" },
          { id: "b", texte: "D'une lampe au mur, à travers la chambre" },
          { id: "c", texte: "D'un caillou au fond d'un seau d'eau à ton œil, de biais" },
          { id: "d", texte: "D'un livre à tes yeux, dans la même pièce" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Du poisson et du caillou, la lumière sort de l'eau pour entrer dans l'air : elle tourne à la surface. Dans l'air seul, elle va tout droit.",
        rate: "Pas tout à fait. Cherche les trajets où la lumière passe de l'eau à l'air.",
      },
      {
        type: "choix",
        consigne: "Tu plonges une règle en plastique bien droite dans une bassine d'eau, de biais. Elle a l'air pliée à la surface. Tu passes le doigt le long de la règle, jusque sous l'eau. Que sens-tu ?",
        reponses: [
          { id: "a", texte: "Un pli, là où la règle entre dans l'eau" },
          { id: "b", texte: "Un petit pli, moins fort que celui qu'on voit" },
          { id: "c", texte: "Une règle toute droite" },
        ],
        bonne: "c",
        relectures: {
          a: "Ton doigt ne trouve aucun pli. La règle est droite : c'est la lumière qui a tourné, pas le plastique.",
          b: "Pas même un petit pli. L'eau ne tord rien du tout : seule la lumière change de direction, à la surface.",
          c: "Oui. Ton doigt, lui, ne se laisse pas tromper : la règle est droite. C'est la lumière qui tourne en sortant de l'eau.",
        },
      },
    ],
    mots: [
      { mot: "La réfraction", texte: "Le changement de direction de la lumière quand elle passe de l'eau à l'air." },
      { mot: "À la surface", texte: "Dans l'eau, la lumière va tout droit. Dans l'air aussi. Elle ne tourne qu'au passage de l'une à l'autre." },
      { mot: "L'œil croit au tout droit", texte: "L'œil croit que la lumière est venue en ligne droite. Il voit donc la paille ailleurs que là où elle est." },
    ],
  },

  // -------------------------------------------------------------------------------------
  rayon4: {
    accroche: [
      "Dans une pièce sombre, un fin rayon de lumière blanche traverse un prisme : un bloc de verre taillé en triangle.",
      "De l'autre côté, il y a un mur blanc.",
      "Que voit-on sur le mur ?",
    ],
    figure: prisme({ couleurs: false, alt: "Un rayon de lumière blanche arrive par la gauche sur un prisme, un triangle de verre. À droite, le mur, avec un point d'interrogation." }),
    pari: {
      reponses: [
        { id: "a", texte: "Une bande de couleurs, du rouge au violet" },
        { id: "b", texte: "Une tache blanche, un peu déplacée" },
        { id: "c", texte: "Une tache grise : le verre retient de la lumière" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. La lumière blanche ressort étalée en une bande de couleurs.",
        b: "Le prisme dévie bien la lumière. Mais il ne dévie pas toutes les couleurs autant : la tache s'étale en une bande, du rouge au violet.",
        c: "Le verre est transparent : presque toute la lumière le traverse. Elle ressort étalée en une bande de couleurs, du rouge au violet.",
      },
    },
    gestes: [
      {
        bouton: "Regarder le mur",
        figure: prisme({ alt: "La lumière ressort du prisme en éventail. Sur le mur, une bande de couleurs : rouge en haut, puis orange, jaune, vert, bleu, et violet en bas." }),
        texte: "Sur le mur, plus de tache blanche : une bande de couleurs. Rouge, orange, jaune, vert, bleu, violet, toujours dans cet ordre.",
      },
      {
        bouton: "Comparer avec le chemin tout droit",
        figure: prisme({ pointilles: true, alt: "Le même dessin, avec en pointillé le chemin que le rayon aurait suivi sans prisme. Le rouge est la couleur la plus proche de ce chemin, le violet la plus éloignée." }),
        texte: "Sans prisme, le rayon aurait suivi le pointillé. Le prisme dévie toutes les couleurs, mais chacune un peu différemment : le rouge le moins, le violet le plus. Elles n'arrivent donc plus au même endroit.",
      },
      {
        bouton: "Rassembler les couleurs",
        figure: null,
        texte: "Si on rassemble de nouveau toutes ces couleurs au même endroit, on retrouve du blanc. Le prisme n'a rien ajouté : les couleurs étaient déjà dans la lumière blanche, toutes mélangées.",
      },
    ],
    aRefaire: "Un jour de soleil, mets-toi dos au Soleil et fais une pluie très fine devant toi, avec un brumisateur ou un vaporisateur d'eau. Cherche les couleurs dans les gouttes. Ne regarde jamais le Soleil lui-même.",
    defis: [
      {
        type: "choix",
        consigne: "Après la pluie, dos au Soleil, tu vois un arc-en-ciel : la lumière blanche du Soleil s'est séparée en couleurs. Qu'est-ce qui joue le rôle du prisme ?",
        reponses: [
          { id: "a", texte: "Les nuages" },
          { id: "b", texte: "Les gouttes d'eau" },
          { id: "c", texte: "Le vent" },
        ],
        bonne: "b",
        relectures: {
          a: "Un nuage paraît blanc ou gris : il ne sépare pas les couleurs. Cherche ce qui est transparent, comme le verre du prisme.",
          b: "Oui. Chaque goutte est transparente, comme le verre : la lumière la traverse et en ressort déviée, chaque couleur un peu différemment.",
          c: "Le vent ne change rien à la lumière. Cherche ce qui est transparent, comme le verre du prisme.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces couleurs, de la moins déviée par le prisme à la plus déviée.",
        elements: [
          { id: "a", texte: "Vert" },
          { id: "b", texte: "Violet" },
          { id: "c", texte: "Rouge" },
          { id: "d", texte: "Jaune" },
        ],
        ordre: ["c", "d", "a", "b"],
        reussi: "Oui : rouge, jaune, vert, violet. C'est l'ordre de la bande sur le mur.",
        rate: "Pas tout à fait. Revois la bande de couleurs : le rouge est à un bout, le violet à l'autre.",
      },
      {
        type: "choix",
        consigne: "Avec un carton fendu, on ne laisse passer que le rouge de la bande. Ce rouge traverse un deuxième prisme. Que voit-on sur le mur, derrière ?",
        reponses: [
          { id: "a", texte: "De nouveau toutes les couleurs" },
          { id: "b", texte: "Du blanc : le prisme défait son travail" },
          { id: "c", texte: "Du rouge, et rien d'autre" },
        ],
        bonne: "c",
        relectures: {
          a: "Un prisme ne fabrique pas de couleurs : il sépare celles qui sont mélangées. Dans ce rouge, il n'y a plus rien à séparer.",
          b: "Pour refaire du blanc, il faudrait rassembler toutes les couleurs. Ici, il ne reste que le rouge.",
          c: "Oui. Le deuxième prisme dévie le rouge, mais il ne lui ajoute aucune couleur. Un prisme sépare, il ne colore pas.",
        },
      },
    ],
    mots: [
      { mot: "La lumière blanche", texte: "Un mélange de toutes les couleurs. Séparées, on les voit. Rassemblées, elles redonnent du blanc." },
      { mot: "Le prisme", texte: "Un bloc de verre qui dévie chaque couleur un peu différemment : le violet plus que le rouge." },
      { mot: "Le spectre", texte: "La bande de couleurs obtenue. On en nomme souvent sept, du rouge au violet, mais elles se fondent l'une dans l'autre sans frontière." },
    ],
  },

  // -------------------------------------------------------------------------------------
  rayon5: {
    accroche: [
      "Dans le noir, deux lampes de poche éclairent un mur blanc.",
      "L'une a un filtre rouge : sa tache est rouge. L'autre a un filtre vert : sa tache est verte.",
      "De quelle couleur est le mur, là où les deux taches se recouvrent ?",
    ],
    figure: deuxTaches("c", "Sur un mur dans le noir, une tache de lumière rouge et une tache de lumière verte se recouvrent en partie. La zone commune porte un point d'interrogation."),
    pari: {
      reponses: [
        { id: "a", texte: "Marron foncé, comme en peinture" },
        { id: "b", texte: "Noir : chaque filtre arrête l'autre couleur" },
        { id: "c", texte: "Jaune" },
      ],
      bonne: "c",
      relectures: {
        a: "En peinture, oui : rouge et vert donnent un marron sombre. Mais ici, on ne mélange pas des peintures, on ajoute des lumières. Rouge et vert ensemble donnent du jaune.",
        b: "Ce serait vrai si on posait les deux filtres sur la même lampe. Ici, chaque lampe a le sien, et les deux lumières arrivent ensemble sur le mur : elles s'ajoutent, et donnent du jaune.",
        c: "Gagné. Lumière rouge et lumière verte ensemble donnent du jaune.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la zone commune",
        figure: deuxTaches("jaune", "La tache rouge et la tache verte se recouvrent. La zone commune est jaune."),
        texte: "Là où la lumière rouge et la lumière verte arrivent ensemble, le mur est jaune, et plus clair que chaque tache seule. On n'a rien retiré : on a ajouté de la lumière.",
      },
      {
        bouton: "Ajouter une lampe bleue",
        figure: {
          type: "dessin",
          vue: [300, 185],
          alt: "Trois taches de lumière se recouvrent : rouge, verte et bleue. Rouge et vert donnent du jaune. Au centre, là où les trois se recouvrent, le mur est blanc.",
          svg: `
            <rect class="e" x="20" y="8" width="260" height="170" rx="10"/>
            <circle class="rouge" cx="125" cy="72" r="48"/>
            <circle class="vert" cx="175" cy="72" r="48"/>
            <circle class="bleu" cx="150" cy="115.3" r="48"/>
            <path class="jaune" d="M150 31A48 48 0 0 1 150 113A48 48 0 0 1 150 31Z"/>
            <path class="rouge" d="M173 73.2A48 48 0 0 1 102 114.1A48 48 0 0 1 173 73.2Z"/>
            <path class="bleu" opacity="0.45" d="M173 73.2A48 48 0 0 1 102 114.1A48 48 0 0 1 173 73.2Z"/>
            <path class="eau" d="M198 114.1A48 48 0 0 1 127 73.2A48 48 0 0 1 198 114.1Z"/>
            <path class="c" d="M127 73.2A48 48 0 0 1 173 73.2A48 48 0 0 1 150 113A48 48 0 0 1 127 73.2Z"/>`,
        },
        texte: "Une troisième lampe, avec un filtre bleu. Au centre, là où les trois lumières se recouvrent, le mur est blanc. Rouge, vert et bleu ensemble donnent du blanc.",
      },
      {
        bouton: "Regarder un écran de tout près",
        figure: {
          type: "dessin",
          vue: [300, 120],
          alt: "Un écran vu de très près, fait de petites barres. À gauche, les barres rouges et vertes sont allumées, les bleues éteintes : c'est du jaune. À droite, les trois sont allumées : c'est du blanc.",
          svg: `
            <rect class="e" x="12" y="14" width="128" height="70" rx="6"/>
            <rect class="e" x="160" y="14" width="128" height="70" rx="6"/>
            ${[0, 1, 2].map((i) => `
            <rect class="rouge" x="${22 + i * 38}" y="24" width="10" height="50"/>
            <rect class="vert" x="${34 + i * 38}" y="24" width="10" height="50"/>
            <rect class="rouge" x="${170 + i * 38}" y="24" width="10" height="50"/>
            <rect class="vert" x="${182 + i * 38}" y="24" width="10" height="50"/>
            <rect class="bleu" x="${194 + i * 38}" y="24" width="10" height="50"/>`).join("")}
            <text class="petit" x="76" y="104" text-anchor="middle">de loin : du jaune</text>
            <text class="petit" x="224" y="104" text-anchor="middle">de loin : du blanc</text>`,
        },
        texte: "Un écran fait la même chose. De tout près, il est couvert de minuscules lumières rouges, vertes et bleues. Pour du jaune, il allume les rouges et les vertes. Pour du blanc, les trois. De loin, ton œil ne voit que le mélange.",
      },
    ],
    aRefaire: "Avec une loupe, regarde de très près une zone blanche sur un écran de télévision ou d'ordinateur. Cherche les petites lumières rouges, vertes et bleues. Regarde ensuite une zone jaune.",
    defis: [
      {
        type: "cocher",
        consigne: "Un écran doit afficher un point jaune. Coche les petites lumières qu'il allume à cet endroit.",
        elements: [
          { id: "a", texte: "La rouge" },
          { id: "b", texte: "La verte" },
          { id: "c", texte: "La bleue" },
        ],
        bonnes: ["a", "b"],
        reussi: "Oui. Rouge et vert ensemble donnent du jaune. La bleue reste éteinte.",
        rate: "Pas tout à fait. Souviens-toi des deux lampes sur le mur : quelles couleurs se recouvraient dans la zone jaune ?",
      },
      {
        type: "choix",
        consigne: "Un point de l'écran a ses trois petites lumières allumées. Il éteint la bleue, et garde les deux autres. Que voit-on de loin ?",
        reponses: [
          { id: "a", texte: "Le point passe du blanc au jaune" },
          { id: "b", texte: "Le point passe du blanc au bleu" },
          { id: "c", texte: "Le point passe du blanc au noir" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Les trois ensemble donnent du blanc. Sans la bleue, il reste rouge et vert : du jaune.",
          b: "La bleue est justement celle qui s'éteint. Il reste la rouge et la verte : que donnent-elles ensemble ?",
          c: "Pour du noir, il faudrait tout éteindre. Ici, la rouge et la verte brillent encore : que donnent-elles ensemble ?",
        },
      },
      {
        type: "choix",
        consigne: "En peinture, plus on mélange de couleurs, plus c'est sombre. Dans le noir, tu éclaires le même endroit du mur avec une lampe rouge, puis tu ajoutes une verte, puis une bleue. Que devient la tache ?",
        reponses: [
          { id: "a", texte: "De plus en plus sombre, presque noire" },
          { id: "b", texte: "De plus en plus claire, jusqu'au blanc" },
          { id: "c", texte: "Marron, comme les peintures mélangées" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est la règle des peintures, pas celle des lumières. Chaque lampe ajoute de la lumière sur le mur : la tache s'éclaircit, jusqu'au blanc.",
          b: "Oui. Chaque lampe ajoute de la lumière. Rouge, puis jaune avec la verte, puis blanc avec la bleue.",
          c: "Le marron, c'est pour les peintures. Des lumières qui s'ajoutent éclaircissent le mur : rouge, vert et bleu ensemble donnent du blanc.",
        },
      },
    ],
    mots: [
      { mot: "Rouge, vert, bleu", texte: "Les trois lumières avec lesquelles un écran fabrique toutes les couleurs." },
      { mot: "Ajouter des lumières", texte: "Rouge et vert ensemble donnent du jaune. Rouge, vert et bleu ensemble donnent du blanc." },
      { mot: "Lumière n'est pas peinture", texte: "Des peintures mélangées donnent une couleur plus sombre. Des lumières ajoutées donnent une couleur plus claire." },
    ],
  },
};
