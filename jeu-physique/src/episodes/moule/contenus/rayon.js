/*
  ÎLE « LE RAYON » — LES FICHES DES ÉTAPES DU PRIMAIRE, DU COLLÈGE ET DE LA SECONDE
  =================================================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    rayon1 « Le théâtre d'ombres »         : comprendre comment se forme une ombre ;
    rayon2 « Le billard »                  : prévoir où repart un rayon sur un miroir ;
    rayon3 « La paille cassée »            : voir un rayon changer de direction ;
    rayon4 « Sept couleurs dans le blanc » : décomposer la lumière blanche ;
    rayon5 « Rouge plus vert »             : mélanger des lumières colorées.
  Et trois étapes du collège (10 décembre 2026), jouées dans l'ATELIER DE L'OPTIQUE (ATELIER.md
  § 3 septies, src/ateliers/mondes/optique.js) :
    rayon6 « Le verre qui rassemble »      : la lentille convergente et son foyer (l'écran qu'on glisse) ;
    rayon7 « L'image à l'envers »          : construire une image avec deux rayons (la bougie qu'on glisse) ;
    rayon8 « Huit minutes de retard »      : la vitesse de la lumière (le voyage qu'on allonge).
  Et quatre étapes de la seconde (14 décembre 2026), dans le même atelier, avec quatre modes du
  lycée (src/ateliers/mondes/optique-lycee.js) :
    rayon9  « La loi du verre »             : la loi de Snell-Descartes (l'angle qu'on règle) ;
    rayon10 « Le rayon prisonnier »         : la réflexion totale, la fibre optique ;
    rayon14 « L'œil, un appareil photo »    : le cristallin qui accommode, la rétine à 17 mm ;
    rayon15 « Voir dans le noir »           : source primaire ou objet diffusant (la nuit du 14 décembre 2026, 5e) ;
    rayon11 « Le code-barres des étoiles »  : les raies d'une étoile et celles des lampes.
  rayon12 et rayon13, du lycée, n'ont pas de carte : pas de fiche.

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

// ---- L'atelier de l'optique (rayon6 à rayon8) -------------------------------------------
// Un curseur qu'on traîne (l'écran, la bougie, le voyage), un compteur qui écrit les mesures :
// voir ATELIER.md § 3 septies et src/ateliers/mondes/optique.js (« monde: "optique" »).
function banc({ optique, curseur, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "optique", vue: [320, 280], optique, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// L'écran de papier (rayon6) part à 11,5 cm de la lentille ; la bougie (rayon7) à 12 cm ; le voyage (rayon8) à 1 000 km.
const ECRAN = { id: "e", forme: "disque", x: 215, y: 236, r: 10, classe: "p", nom: "l'écran" };
const LENTILLES = { cle: "lentille", nom: "La lentille" };
const BOUGIE = { id: "b", forme: "disque", x: 50, y: 162, r: 10, classe: "p", nom: "la bougie" };
const VOYAGE = { id: "v", forme: "disque", x: 44, y: 194, r: 10, classe: "p", nom: "le voyage" };
const MESSAGERS = { cle: "messager", nom: "Qui voyage" };
// La seconde (rayon9, 10, 14, 11) : la glissière du bas, x = 40 + 240 × s.
const curseurDuLycee = (id, nom, x) => ({ id, forme: "disque", x, y: 256, r: 11, classe: "p", nom });
const MILIEU = { cle: "indice", nom: "Le milieu" };
const REGARD = { cle: "regard", nom: "Ce que tu regardes" };
const LAMPE = { cle: "element", nom: "La lampe" };
// Une fibre de verre courbée, et un rayon qui rebondit sur ses parois (rayon10).
const FIBRE = '<path class="eau" d="M20 60Q160 20 300 60V100Q160 60 20 100Z"/><path class="t" d="M20 60Q160 20 300 60M20 100Q160 60 300 100"/>'
  + '<path class="t t-accent epais" d="M20 80L90 85L160 40L230 85L300 80"/><circle class="jaune" cx="12" cy="80" r="7"/>';

// rayon15 « Voir dans le noir » (la nuit du 14 décembre 2026) : la pièce noire, la lampe qu'on
// allume, la feuille qui renvoie la lumière partout ; puis le Soleil, la Lune et toi.
const L_OEIL_QUI_REGARDE = `<path class="c" d="M262 80q22-18 44 0q-22 18-44 0Z"/><circle class="e" cx="284" cy="80" r="6"/>`;
const PIECE_NOIRE = `<rect class="e" x="0" y="0" width="320" height="170"/>
      <rect class="gris" x="110" y="110" width="80" height="10" opacity="0.12"/>
      <text class="gras blanc" x="150" y="80" text-anchor="middle">?</text>
      <text class="petit blanc" x="150" y="150" text-anchor="middle">une feuille blanche, quelque part</text>
      <path class="c" d="M262 80q22-18 44 0q-22 18-44 0Z" opacity="0.5"/>
      <text class="petit blanc" x="284" y="112" text-anchor="middle">ton œil</text>`;
function imageDeLaFeuille(k) {
  if (k === 0) return PIECE_NOIRE;
  const lampe = `<circle class="jaune" cx="40" cy="36" r="14"/><path class="t t-accent" d="M18 14l-6-6M40 12V4M62 14l6-6M14 36H6"/>`;
  const rayon = `<path class="t t-accent epais" d="M54 46L136 104M124 100l12 4-6-11"/>`;
  const partout = k >= 2 ? `<path class="t t-accent" d="M150 108L118 74M150 108L150 66M150 108L186 76M150 108L214 98M150 108L96 96"/>` : "";
  const versLOeil = k === 3 ? `<path class="t t-accent epais" d="M162 104L262 82M250 78l12 4-10 7"/>` : "";
  return `${lampe}${rayon}${partout}${versLOeil}
      <rect class="c" x="110" y="110" width="80" height="10"/>
      <path class="t" d="M90 120H230M100 120V160M220 120V160"/>
      ${L_OEIL_QUI_REGARDE}
      <text class="petit doux" x="40" y="70" text-anchor="middle">la lampe</text>
      <text class="petit doux" x="160" y="140" text-anchor="middle">la feuille</text>`;
}
const SOLEIL_LUNE_TOI = `<circle class="jaune" cx="48" cy="76" r="26"/>
      <path class="t t-accent epais" d="M76 66L154 40M142 37l12 3-9 9"/>
      <circle class="gris" cx="170" cy="36" r="12"/>
      <path class="t t-accent epais" d="M178 48L252 104M240 103l12 1-5-11"/>
      <circle class="eau" cx="272" cy="118" r="22"/>
      <text class="petit" x="48" y="124" text-anchor="middle">Soleil :</text>
      <text class="petit doux" x="48" y="138" text-anchor="middle">source primaire</text>
      <text class="petit" x="170" y="10" text-anchor="middle">Lune : objet diffusant</text>
      <text class="petit doux" x="236" y="152" text-anchor="middle">toi, la nuit</text>`;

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

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier de l'optique
  // =====================================================================================
  rayon6: {
    accroche: [
      "Des rayons de soleil bien parallèles traversent une loupe, un verre bombé au milieu.",
      "Derrière, sur une feuille, une tache de lumière change de taille quand on éloigne la feuille.",
      "Existe-t-il un endroit où toute la lumière se rassemble ?",
    ],
    figure: banc({ optique: { mode: "foyer" }, curseur: ECRAN, alt: "À gauche, le Soleil et cinq rayons parallèles ; au milieu, une lentille bombée ; à droite, un écran de papier qu'on glisse sur un rail gradué en centimètres." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : un point, toujours à la même distance" },
        { id: "b", texte: "Non : la tache rétrécit sans fin" },
        { id: "c", texte: "Oui, mais il dépend de la force du soleil" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les rayons parallèles se croisent tous en un même point, toujours au même endroit pour une lentille donnée. Glisse l'écran pour l'attraper.",
        b: "Elle rétrécit jusqu'à un point, puis grandit de nouveau : les rayons se croisent et se séparent. Glisse l'écran pour trouver ce point.",
        c: "Soleil fort ou pâle, les rayons se croisent au même endroit : c'est la forme du verre qui le décide. Glisse l'écran pour le trouver.",
      },
    },
    gestes: [
      {
        bouton: "Glisser l'écran",
        figure: banc({ optique: { mode: "foyer" }, curseur: ECRAN, alt: "Le banc. Quand l'écran s'approche de la lentille, la tache jaune rétrécit jusqu'à un point qui noircit le papier, puis grandit de nouveau." }),
        texte: "Approche l'écran : la tache rétrécit jusqu'à un point brûlant, à 5 cm de la lentille, où le papier noircit. C'est le foyer : les rayons arrivés parallèles s'y croisent tous. Sa distance à la lentille s'appelle la distance focale. Au-delà, ils se séparent.",
      },
      {
        bouton: "Changer de verre",
        figure: banc({ optique: { mode: "foyer" }, curseur: ECRAN, reglages: [LENTILLES], alt: "Le banc, avec un réglage : une lentille très bombée, peu bombée, ou une vitre plate qui laisse les rayons parallèles." }),
        texte: "Moins bombée, la lentille rassemble plus loin : son foyer est à 12,5 cm. Une vitre, plate, ne rassemble rien. Plus une lentille est bombée, plus son foyer est près. Sa puissance se compte en dioptries : 1 divisé par la distance focale en mètres, 20 pour 5 cm.",
      },
    ],
    aRefaire: "Dans une pièce, tiens une loupe entre la fenêtre et une feuille blanche, et éloigne-la peu à peu de la feuille : l'image de la fenêtre apparaît, nette et la tête en bas. Mesure la distance de la loupe à la feuille : c'est presque sa distance focale.",
    defis: [
      {
        type: "atelier",
        consigne: "Avec la lentille peu bombée, amène l'écran au foyer : le papier doit noircir.",
        figure: banc({
          optique: { mode: "foyer" }, curseur: ECRAN, reglages: [LENTILLES],
          objectif: { corps: "e", mode: "arreter", reglages: { lentille: 8 }, mesure: { cle: "tache", max: 0.25 } },
          alt: "Le banc, l'écran sur son rail et le réglage des lentilles.",
        }),
        reussi: "Oui : à 12,5 cm, toute la lumière passe par un point. Une lentille moins bombée rassemble aussi bien la lumière, mais plus loin.",
        rate: "Choisis « peu bombée », puis glisse l'écran jusqu'à ce que la tache devienne un point.",
      },
      {
        type: "nombre",
        consigne: "Une loupe a une puissance de 10 dioptries. À quelle distance d'elle est son foyer, en centimètres ?",
        attendu: 10,
        unite: "cm",
        reussi: "Oui : la distance focale, c'est 1 divisé par la puissance, en mètres : 1 ÷ 10 = 0,1 m, soit 10 cm.",
        rate: "La distance focale, en mètres, c'est 1 divisé par le nombre de dioptries. Puis passe aux centimètres.",
        indices: {
          "0.1": "C'est juste, en mètres. En centimètres : 0,1 m = 10 cm.",
          "100": "Tu as multiplié. La distance focale, c'est 1 divisé par la puissance : 1 ÷ 10.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On cache la moitié du haut d'une loupe avec un carton. Sur l'écran posé au foyer, que devient le point de lumière ?",
        reponses: [
          { id: "a", texte: "On n'en voit plus que la moitié" },
          { id: "b", texte: "C'est toujours un point, moins brillant" },
          { id: "c", texte: "Il disparaît" },
        ],
        bonne: "b",
        relectures: {
          a: "Chaque morceau de la lentille envoie ses rayons au même foyer. La moitié du bas suffit à faire le point entier ; il reçoit seulement deux fois moins de lumière.",
          b: "Oui. Tous les rayons parallèles, d'où qu'ils traversent la lentille, passent par le foyer. Avec la moitié cachée, le point est entier, simplement moins brillant.",
          c: "La moitié du bas laisse toujours passer ses rayons, et ils vont tous au foyer : le point reste là, moins brillant.",
        },
      },
    ],
    mots: [
      { mot: "La lentille convergente", texte: "Un verre plus épais au milieu qu'au bord : il fait tourner les rayons vers l'axe, et les rassemble." },
      { mot: "Le foyer", texte: "Le point où se croisent les rayons arrivés parallèles. Sa distance à la lentille est la distance focale : quelques centimètres pour une loupe." },
      { mot: "Jamais vers le Soleil", texte: "Au foyer, la lumière du Soleil enflamme un papier. L'œil a lui aussi une lentille : ne regarde jamais le Soleil à travers une loupe ou des jumelles." },
    ],
  },

  // -------------------------------------------------------------------------------------
  rayon7: {
    accroche: [
      "Une bougie, une loupe, un écran. Sur l'écran, la flamme apparaît, nette, mais la tête en bas.",
      "Approche la bougie de la loupe : l'image s'éloigne et grandit, puis disparaît.",
      "Peut-on prévoir où elle se forme, et quelle taille elle aura ?",
    ],
    figure: banc({ optique: { mode: "image" }, curseur: BOUGIE, alt: "Une bougie en forme de flèche orange, devant une lentille et ses deux foyers F et F′. Deux rayons partent de la flamme ; de l'autre côté, ils se croisent sur l'image renversée." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, avec deux rayons bien choisis" },
        { id: "b", texte: "Non : il faut chercher avec l'écran" },
        { id: "c", texte: "Oui : l'image est toujours au foyer" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Deux rayons suffisent, et on sait d'avance où ils vont. Leur croisement donne l'image. Regarde-les se croiser.",
        b: "On peut chercher, mais on peut aussi prévoir : deux rayons bien choisis, dont on connaît le trajet, se croisent sur l'image. Regarde-les.",
        c: "Le foyer, c'est pour un objet très lointain. Une bougie proche donne son image plus loin que le foyer, et elle bouge avec elle. Regarde les deux rayons.",
      },
    },
    gestes: [
      {
        bouton: "Tracer deux rayons",
        figure: banc({ optique: { mode: "image" }, curseur: BOUGIE, alt: "La bougie à 12 cm de la lentille. Un rayon traverse le centre sans dévier, l'autre arrive parallèle à l'axe et ressort par F′ ; ils se croisent sur une image renversée, plus petite." }),
        texte: "Celui qui passe par le centre de la lentille ne dévie pas. Celui qui arrive parallèle à l'axe ressort par le foyer F′. Là où ils se croisent, il y a l'image de la flamme : renversée, à 6 cm derrière la lentille, deux fois plus petite.",
      },
      {
        bouton: "Approcher la bougie",
        figure: banc({ optique: { mode: "image" }, curseur: BOUGIE, alt: "La même construction. Quand la bougie s'approche du foyer F, l'image s'éloigne et grandit, toujours renversée." }),
        texte: "Approche la bougie : l'image recule et grandit. À 8 cm, deux fois la distance focale, elle a la même taille que la bougie ; à 6 cm, elle est deux fois plus grande, à 12 cm. Au foyer, à 4 cm, les rayons ressortent parallèles : plus d'image du tout.",
      },
      {
        bouton: "Faire une loupe",
        figure: banc({ optique: { mode: "image" }, curseur: { ...BOUGIE, x: 150 }, alt: "La bougie plus près que le foyer. Les rayons s'écartent en sortant ; leurs prolongements, en pointillés, se croisent sur une image droite et agrandie, du côté de la bougie." }),
        texte: "Plus près que le foyer, les rayons s'écartent en sortant : ils ne se croisent plus. Mais l'œil les prolonge en arrière, et voit une image droite et agrandie, du côté de la bougie : c'est la loupe.",
      },
    ],
    aRefaire: "Regarde une phrase d'un journal à travers une loupe tenue tout près de la feuille, puis éloigne peu à peu la loupe de la feuille, ton œil restant à 30 cm : les lettres grandissent, deviennent floues, puis réapparaissent… la tête en bas.",
    defis: [
      {
        type: "atelier",
        consigne: "Place la bougie pour que son image soit renversée, et deux fois plus grande qu'elle. Lâche-la au bon endroit.",
        figure: banc({
          optique: { mode: "image" }, curseur: BOUGIE,
          objectif: { corps: "b", mode: "arreter", mesure: { cle: "grandissement", min: -2.05, max: -1.95 } },
          alt: "La lentille, ses foyers, la bougie qu'on glisse sur l'axe et les deux rayons.",
        }),
        reussi: "Oui : à 6 cm de la lentille, entre le foyer et deux fois la distance focale. L'image se forme à 12 cm, deux fois plus loin, deux fois plus grande : c'est le principe du projecteur.",
        rate: "L'image grandit quand la bougie s'approche du foyer F, sans le dépasser. Cherche entre 4 et 8 cm de la lentille.",
      },
      {
        type: "nombre",
        consigne: "Une lentille a une distance focale de 4 cm. À quelle distance d'elle faut-il poser la bougie pour que son image ait exactement sa taille ?",
        attendu: 8,
        unite: "cm",
        reussi: "Oui : à deux fois la distance focale, 8 cm, l'image se forme à 8 cm de l'autre côté, renversée, de la même taille.",
        rate: "L'image a la même taille que l'objet quand ils sont à la même distance de la lentille, chacun d'un côté : à deux fois la distance focale.",
        indices: {
          "4": "Au foyer, il n'y a pas d'image du tout : les rayons ressortent parallèles. L'image de même taille est à deux fois la distance focale.",
          "2": "Plus près que le foyer, c'est une loupe : l'image est droite et agrandie.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. L'image de la bougie est nette sur l'écran. On enlève l'écran. L'image…",
        reponses: [
          { id: "a", texte: "disparaît : elle était sur l'écran" },
          { id: "b", texte: "est toujours là, dans l'air" },
          { id: "c", texte: "se colle sur le mur du fond" },
        ],
        bonne: "b",
        relectures: {
          a: "Les rayons continuent de se croiser au même endroit, écran ou pas. L'écran ne fabriquait pas l'image : il la renvoyait vers nos yeux.",
          b: "Oui : les rayons se croisent toujours au même endroit. Un œil placé plus loin, dans leur direction, verrait l'image flotter dans l'air. L'écran ne servait qu'à la renvoyer partout.",
          c: "Sur le mur du fond, plus loin, les rayons se sont déjà séparés : ce serait flou. L'image nette reste dans l'air, là où ils se croisent.",
        },
      },
    ],
    mots: [
      { mot: "Construire une image", texte: "Deux rayons : celui qui passe par le centre ne dévie pas ; celui qui arrive parallèle à l'axe ressort par le foyer. L'image est là où ils se croisent." },
      { mot: "Renversée ou droite", texte: "Au-delà du foyer, l'image est renversée, et un écran peut la recueillir. En deçà, c'est la loupe : une image droite et agrandie, que seul l'œil voit." },
      { mot: "L'œil", texte: "Une lentille, le cristallin, et un écran, la rétine : l'image du monde s'y forme renversée. Le cerveau la redresse sans jamais s'en vanter." },
    ],
  },

  // -------------------------------------------------------------------------------------
  rayon8: {
    accroche: [
      "Tu allumes la lampe, et la pièce s'éclaire aussitôt, semble-t-il.",
      "Pourtant, la lumière du Soleil met environ huit minutes pour arriver jusqu'à nous.",
      "À quelle allure voyage-t-elle donc ?",
    ],
    figure: banc({ optique: { mode: "lumiere" }, curseur: VOYAGE, alt: "Dans le ciel noir, la Terre à gauche, puis la Lune, le Soleil et Jupiter le long d'une échelle de mille à un milliard de kilomètres. Un éclair part de la Terre jusqu'au curseur." }),
    pari: {
      reponses: [
        { id: "a", texte: "300 000 km par seconde" },
        { id: "b", texte: "300 000 km par heure" },
        { id: "c", texte: "Mille kilomètres par seconde" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 300 000 km par seconde, sept fois le tour de la Terre pendant que tu dis « un ». Et pourtant, il lui faut huit minutes pour venir du Soleil.",
        b: "À 300 000 km par heure, la lumière du Soleil mettrait trois semaines à nous arriver. C'est par seconde : 300 000 km chaque seconde.",
        c: "À mille kilomètres par seconde, la lumière du Soleil mettrait près de deux jours. Elle va trois cents fois plus vite : 300 000 km par seconde.",
      },
    },
    gestes: [
      {
        bouton: "Envoyer un éclair",
        figure: banc({ optique: { mode: "lumiere" }, curseur: VOYAGE, alt: "L'échelle des distances. On pose le curseur sur la Lune, puis sur le Soleil ; l'éclair part de la Terre, et le compteur dit le temps du voyage." }),
        texte: "Pose le voyage sur la Lune : l'éclair met 1,3 s. Sur le Soleil : 8 min 20 s. La lumière va à 300 000 km par seconde dans le vide, un peu moins dans l'eau ou le verre. Rien ne va plus vite qu'elle.",
      },
      {
        bouton: "Comparer les voyageurs",
        figure: banc({ optique: { mode: "lumiere" }, curseur: VOYAGE, reglages: [MESSAGERS], alt: "L'échelle des distances, avec un réglage : la lumière, une fusée ou un avion fait le voyage." }),
        texte: "Une fusée à 11 km par seconde mettrait près de dix heures pour aller sur la Lune en ligne droite ; un avion, 18 jours, s'il pouvait voler dans le vide. Jusqu'au Soleil, l'avion mettrait 19 ans. La lumière, 8 minutes.",
      },
      {
        bouton: "Regarder dans le passé",
        figure: banc({ optique: { mode: "lumiere" }, curseur: { ...VOYAGE, x: 291 }, alt: "L'échelle des distances, le curseur sur Jupiter : l'éclair met 35 minutes." }),
        texte: "Jupiter, au plus près : 35 minutes de voyage. L'étoile la plus proche après le Soleil : plus de 4 ans. Quand tu regardes le ciel, tu vois chaque astre tel qu'il était quand sa lumière est partie : regarder loin, c'est regarder dans le passé.",
      },
    ],
    aRefaire: "Pendant un orage, compte les secondes entre l'éclair et le tonnerre. La lumière arrive presque aussitôt ; le son, lui, fait à peu près un kilomètre toutes les trois secondes. Divise ton compte par trois : c'est la distance de l'orage, en kilomètres.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve un voyage que la lumière fait en moins d'une seconde, mais en plus d'un dixième de seconde. Lâche le curseur là.",
        figure: banc({
          optique: { mode: "lumiere" }, curseur: VOYAGE,
          objectif: { corps: "v", mode: "arreter", mesure: { cle: "temps", min: 0.1, max: 1 } },
          alt: "L'échelle des distances, de la Terre à Jupiter, et le curseur du voyage.",
        }),
        reussi: "Oui : entre 30 000 et 300 000 km, la lumière met moins d'une seconde. Un tour de Terre en fait partie, 0,13 s. La Lune, elle, est juste trop loin : 1,3 s.",
        rate: "En un dixième de seconde, la lumière fait 30 000 km ; en une seconde, 300 000. Cherche entre les deux, avant la Lune.",
      },
      {
        type: "nombre",
        consigne: "La lumière, à 300 000 km par seconde, met 500 secondes pour venir du Soleil. À combien de millions de kilomètres est le Soleil ?",
        attendu: 150,
        unite: "millions de km",
        reussi: "Oui : 300 000 × 500 = 150 000 000 km, cent cinquante millions de kilomètres. C'est ainsi qu'on mesure les distances dans l'espace : en temps de lumière.",
        rate: "La distance, c'est la vitesse multipliée par le temps : 300 000 km chaque seconde, pendant 500 secondes.",
        indices: {
          "150000000": "C'est juste, en kilomètres. La question demande des millions de kilomètres : 150.",
          "600": "Tu as divisé 300 000 par 500. La distance, c'est la vitesse multipliée par le temps.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une étoile est à 100 années-lumière : sa lumière a voyagé cent ans pour arriver ici. Ce soir, tu la vois briller. Existe-t-elle encore ?",
        reponses: [
          { id: "a", texte: "Oui, puisque je la vois" },
          { id: "b", texte: "On ne peut pas le savoir ce soir" },
          { id: "c", texte: "Non : une étoile qu'on voit est déjà éteinte" },
        ],
        bonne: "b",
        relectures: {
          a: "Tu vois la lumière qu'elle a envoyée il y a cent ans. Si elle s'était éteinte depuis, tu ne le saurais que dans des dizaines d'années.",
          b: "Oui. Ce soir, tu la vois telle qu'elle était il y a cent ans. Si elle a changé depuis, la nouvelle est encore en route, à 300 000 km par seconde.",
          c: "La plupart des étoiles vivent des milliards d'années : cent ans, ce n'est rien pour elles. Mais on ne peut pas le savoir ce soir : on la voit telle qu'elle était il y a cent ans.",
        },
      },
    ],
    mots: [
      { mot: "La vitesse de la lumière", texte: "300 000 km par seconde dans le vide, un peu moins dans l'eau ou le verre. Rien ne va plus vite." },
      { mot: "Regarder loin, c'est regarder avant", texte: "1,3 s pour la Lune, 8 min 20 s pour le Soleil, plus de 4 ans pour l'étoile la plus proche : on voit chaque astre tel qu'il était." },
      { mot: "Plus vite que son ombre", texte: "Lucky Luke tire plus vite que son ombre, qui file à 300 000 km/s. Pour la battre, sa balle devrait partir avant qu'il ait appuyé." },
    ],
  },

  // ---- Étape 9 (seconde) : la loi de Snell-Descartes -----------------------------------------
  rayon9: {
    accroche: [
      "Un rayon de lumière entre dans un bloc de verre, et se plie : il se rapproche de la normale, la droite perpendiculaire à la surface.",
      "Plus il arrive penché, plus il se plie.",
      "Si l'angle d'arrivée double, l'angle dans le verre double-t-il aussi ?",
    ],
    figure: banc({ optique: { mode: "refraction" }, curseur: curseurDuLycee("a", "l'angle", 100), alt: "Un rayon arrive de l'air sur un bloc de verre et se plie en entrant. Les angles i₁ et i₂ se mesurent depuis la normale, en pointillés ; en bas, la glissière de l'angle d'arrivée." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : l'angle dans le verre suit, en proportion" },
        { id: "b", texte: "Non : il grandit moins vite, de moins en moins" },
        { id: "c", texte: "Non : il ne bouge plus, quel que soit l'angle" },
      ],
      bonne: "b",
      relectures: {
        a: "Essaie : 20° dans l'air donnent 13,2° dans le verre, mais 40° n'en donnent que 25,4°, et 80° seulement 41°. Ce ne sont pas les angles qui sont proportionnels, ce sont leurs sinus : sin i₁ = 1,5 × sin i₂.",
        b: "Gagné. 20° donnent 13,2°, 40° donnent 25,4°, 80° seulement 41°. La règle cachée porte sur les sinus : sin i₁ = 1,5 × sin i₂, la loi de Snell-Descartes.",
        c: "Il bouge : 20° donnent 13,2°, 40° donnent 25,4°. Mais de moins en moins vite : même à 80° dans l'air, le rayon ne dépasse pas 41° dans le verre. La règle : sin i₁ = 1,5 × sin i₂.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer les deux angles",
        figure: banc({ optique: { mode: "refraction" }, curseur: curseurDuLycee("a", "l'angle", 100), alt: "Le rayon, le bloc de verre et la normale ; le compteur écrit l'angle dans l'air et l'angle dans le verre." }),
        texte: "Fais glisser l'angle d'arrivée. À 0°, le rayon entre tout droit ; à 20°, il fait 13,2° dans le verre ; à 50°, 30,7°. Il se rapproche toujours de la normale, et l'écart grandit avec l'angle.",
      },
      {
        bouton: "Remplir le tableau",
        figure: { type: "tableau", entetes: ["i₁, dans l'air", "i₂, dans le verre", "sin i₁ ÷ sin i₂"], lignes: [["20°", "13,2°", "1,50"], ["40°", "25,4°", "1,50"], ["60°", "35,3°", "1,50"], ["80°", "41,0°", "1,50"]], alt: "Un tableau. 20° donnent 13,2°, 40° donnent 25,4°, 60° donnent 35,3°, 80° donnent 41°. À chaque ligne, le sinus du premier divisé par le sinus du second vaut 1,50." },
        texte: "Les angles ne sont pas proportionnels : 40° ne donnent pas le double de 13,2°. Mais divise le sinus de l'un par le sinus de l'autre : 1,50 à chaque ligne. sin i₁ = 1,5 × sin i₂ : c'est la loi de Snell-Descartes.",
      },
      {
        bouton: "Changer de milieu",
        figure: banc({ optique: { mode: "refraction" }, curseur: curseurDuLycee("a", "l'angle", 190), reglages: [MILIEU], alt: "Le rayon arrive à 50°, et un réglage du milieu : du verre, de l'eau, du diamant." }),
        texte: "L'eau plie moins : n = 1,33, et 50° y donnent 35,2°. Le diamant plie bien plus : n = 2,42, 18,5°. En général, n₁ sin i₁ = n₂ sin i₂, avec n l'indice de chaque milieu : 1 pour l'air.",
      },
    ],
    aRefaire: "Dans le noir, remplis d'eau une boîte transparente à bords droits et ajoute trois gouttes de lait : le faisceau se verra. Éclaire la surface en biais avec une lampe de poche : le faisceau se plie en entrant. Penche la lampe de plus en plus : le faisceau dans l'eau se penche-t-il autant ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis l'eau, puis trouve l'angle d'arrivée qui donne un rayon à 30° dans l'eau, à un demi-degré près.",
        figure: banc({
          optique: { mode: "refraction" }, curseur: curseurDuLycee("a", "l'angle", 40), reglages: [MILIEU],
          objectif: { corps: "a", mode: "arreter", reglages: { indice: 1.33 }, mesure: { cle: "refraction", min: 29.5, max: 30.5 } },
          alt: "Le rayon, l'angle d'arrivée à 0° et le réglage du milieu ; l'atelier s'ouvre sur le verre.",
        }),
        reussi: "Oui : vers 42° dans l'air. sin 42° = 0,67, et 1,33 × sin 30° = 1,33 × 0,5 = 0,67 : la loi tombe juste.",
        rate: "Choisis « de l'eau », puis monte l'angle d'arrivée jusqu'à lire i₂ = 30° environ.",
      },
      {
        type: "nombre",
        consigne: "Un rayon entre dans le verre (n = 1,5) ; dans le verre, il fait 20° avec la normale, et sin 20° = 0,34. Combien vaut sin i₁, dans l'air ?",
        attendu: 0.51,
        reussi: "Oui : sin i₁ = 1,5 × sin i₂ = 1,5 × 0,34 = 0,51, soit i₁ ≈ 31°. Dans l'air, l'angle est plus grand que dans le verre.",
        rate: "La loi : sin i₁ = 1,5 × sin i₂, avec i₁ dans l'air et i₂ dans le verre.",
        indices: {
          "0.23": "Tu as divisé : 0,34 ÷ 1,5. Dans l'air, l'angle est plus grand : sin i₁ = 1,5 × sin i₂.",
          "30": "30°, c'est 1,5 × 20° : la loi porte sur les sinus, pas sur les angles. Et on demande sin i₁.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève écrit : « Dans le verre, l'angle est divisé par 1,5 : 60° dans l'air donnent 40° dans le verre. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : 60 ÷ 1,5 = 40" },
          { id: "b", texte: "Faux : c'est le sinus qui est divisé par 1,5 ; 35,3°" },
          { id: "c", texte: "Faux : l'angle est multiplié par 1,5 : 90°" },
        ],
        bonne: "b",
        relectures: {
          a: "La loi porte sur les sinus : sin i₂ = sin 60° ÷ 1,5 = 0,866 ÷ 1,5 = 0,577, soit 35,3°, pas 40°. Diviser l'angle marche à peu près pour de petits angles ; plus le rayon est penché, plus l'erreur grandit.",
          b: "Oui : sin i₂ = sin 60° ÷ 1,5 = 0,577, et i₂ = 35,3°. Diviser l'angle marche à peu près pour de petits angles, plus du tout pour un rayon très penché.",
          c: "En entrant dans le verre, le rayon se rapproche de la normale : son angle diminue. Et c'est le sinus qui est divisé par 1,5 : sin i₂ = 0,866 ÷ 1,5 = 0,577, soit 35,3°.",
        },
      },
    ],
    mots: [
      { mot: "La normale", texte: "La droite perpendiculaire à la surface, au point où arrive le rayon. Les angles se mesurent depuis elle." },
      { mot: "L'indice n", texte: "Il dit combien un milieu ralentit la lumière : 1 pour l'air, 1,33 pour l'eau, 1,5 pour le verre, 2,42 pour le diamant." },
      { mot: "La loi de Snell-Descartes", texte: "n₁ sin i₁ = n₂ sin i₂. De l'air vers le verre, le rayon se rapproche de la normale." },
    ],
  },

  // ---- Étape 10 (seconde) : la réflexion totale ----------------------------------------------
  rayon10: {
    accroche: [
      "Cette fois, le rayon voyage dans le verre et veut ressortir dans l'air. En sortant, il s'écarte de la normale.",
      "Tu l'inclines un peu plus, encore un peu, et soudain il ne sort plus du tout.",
      "Que lui est-il arrivé ?",
    ],
    figure: banc({ optique: { mode: "totale" }, curseur: curseurDuLycee("a", "l'angle", 130), alt: "Dans le verre, un rayon monte vers la surface et sort dans l'air en s'écartant de la normale ; une petite part se réfléchit. En bas, la glissière de l'angle." }),
    pari: {
      reponses: [
        { id: "a", texte: "Il a été absorbé par le verre" },
        { id: "b", texte: "Il est entièrement réfléchi : il repart dans le verre" },
        { id: "c", texte: "Il sort, mais collé à la surface, invisible" },
      ],
      bonne: "b",
      relectures: {
        a: "Le verre ne l'avale pas : regarde le rayon qui repart vers le bas. Au-delà de 42°, il ne peut plus sortir, et toute la lumière se réfléchit sur la surface, comme sur un miroir parfait : la réflexion totale.",
        b: "Gagné. En sortant, le rayon s'écarte de la normale ; au-delà d'un angle limite, 42° pour le verre, il devrait dépasser 90° : impossible. Il ne sort plus, tout est réfléchi : la réflexion totale.",
        c: "Juste avant, il sort presque à ras de la surface : à 41°, il sort à 79,8°. Un degré de plus, il devrait dépasser 90°, impossible : il ne sort plus du tout, et toute la lumière se réfléchit.",
      },
    },
    gestes: [
      {
        bouton: "Incliner le rayon",
        figure: banc({ optique: { mode: "totale" }, curseur: curseurDuLycee("a", "l'angle", 130), alt: "Le rayon dans le verre, l'angle qu'on règle ; le compteur écrit l'angle de sortie, ou la réflexion totale." }),
        texte: "À 20°, le rayon sort à 30,9°. À 40°, à 74,6° : il s'écarte de plus en plus. À 41°, il rase presque la surface. À 42°, plus rien ne sort : tout se réfléchit. L'angle limite vérifie sin i = 1 ÷ 1,5.",
      },
      {
        bouton: "Changer de milieu",
        figure: banc({ optique: { mode: "totale" }, curseur: curseurDuLycee("a", "l'angle", 130), reglages: [MILIEU], alt: "Le rayon qui veut sortir, et un réglage du milieu : du verre, de l'eau, du diamant." }),
        texte: "Dans l'eau, l'angle limite est plus grand : 48,8°, car sin i = 1 ÷ 1,33. Dans le diamant, bien plus petit : 24,4°. La lumière y reste souvent prisonnière et rebondit de face en face : c'est ce qui le fait scintiller.",
      },
      {
        bouton: "Suivre un fil de verre",
        figure: { type: "dessin", vue: [320, 130], svg: FIBRE, alt: "Une fibre de verre courbée. Un rayon y entre à gauche, rebondit sur la paroi du haut, puis sur celle du bas, et ressort à droite sans jamais s'échapper." },
        texte: "Une fibre optique est un fil de verre fin comme un cheveu. Le rayon y frappe la paroi toujours au-delà de l'angle limite : il rebondit sans jamais sortir et suit le fil, même courbé, sur des kilomètres. Internet passe par là.",
      },
    ],
    aRefaire: "Avec un adulte, perce un petit trou sur le côté d'une bouteille en plastique, près du bas. Dans le noir, au-dessus d'un évier, remplis-la et éclaire le trou à travers la bouteille, depuis le côté opposé. Le jet s'illumine : la lumière reste prisonnière de l'eau et suit sa courbe.",
    defis: [
      {
        type: "atelier",
        consigne: "Dans l'eau, trouve le plus petit angle, au degré près, pour lequel le rayon ne sort plus.",
        figure: banc({
          optique: { mode: "totale", indice: 1.33 }, curseur: curseurDuLycee("a", "l'angle", 130),
          objectif: { corps: "a", mode: "arreter", mesure: { cle: "incidence", min: 49, max: 49 } },
          alt: "Un rayon dans l'eau qui veut sortir dans l'air ; l'angle part de 30°.",
        }),
        reussi: "Oui : 49°. L'angle limite de l'eau vaut 48,8°, car sin i = 1 ÷ 1,33 = 0,75. À 48°, le rayon sortait encore, à 81,3°.",
        rate: "Monte l'angle degré par degré : le premier où « rien ne sort » est le bon.",
      },
      {
        type: "nombre",
        consigne: "Un verre spécial a pour indice 2. Quel est son angle limite ? (sin 30° = 0,5)",
        attendu: 30,
        unite: "°",
        reussi: "Oui : sin i = 1 ÷ 2 = 0,5, donc i = 30°. Plus l'indice est grand, plus l'angle limite est petit, et plus la lumière reste facilement prisonnière.",
        rate: "L'angle limite vérifie sin i = 1 ÷ n.",
        indices: {
          "0.5": "0,5, c'est sin i. L'angle dont le sinus vaut 0,5 est dans la consigne.",
          "60": "60°, c'est l'angle dont le cosinus vaut 0,5. Ici, sin i = 0,5.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève veut une réflexion totale en envoyant un rayon de l'air vers l'eau, très penché, à 85°. Est-ce possible ?",
        reponses: [
          { id: "a", texte: "Oui : assez penché, tout rayon est réfléchi" },
          { id: "b", texte: "Non : vers l'eau, il se rapproche de la normale et entre" },
          { id: "c", texte: "Oui : au-delà de 48,8°, l'angle limite de l'eau" },
        ],
        bonne: "b",
        relectures: {
          a: "La réflexion totale ne se fait que dans un sens : du milieu d'indice le plus grand vers le plus petit, de l'eau ou du verre vers l'air. De l'air vers l'eau, le rayon se rapproche de la normale : il trouve toujours un chemin.",
          b: "Oui. De l'air vers l'eau, le rayon se rapproche de la normale : même à 85°, il entre, à 48,5°. La réflexion totale ne se fait que dans l'autre sens, de l'eau ou du verre vers l'air.",
          c: "48,8°, c'est l'angle limite d'un rayon qui sort de l'eau. Dans l'autre sens, de l'air vers l'eau, le rayon se rapproche de la normale et entre toujours : à 85°, il entre à 48,5°.",
        },
      },
    ],
    mots: [
      { mot: "La réflexion totale", texte: "Du verre ou de l'eau vers l'air, au-delà de l'angle limite, rien ne sort : toute la lumière est réfléchie." },
      { mot: "L'angle limite", texte: "sin i = 1 ÷ n : 42° pour le verre, 49° pour l'eau, 24° pour le diamant, arrondis au degré." },
      { mot: "La fibre optique", texte: "Un fil de verre où la lumière rebondit sans fin par réflexion totale : elle suit le fil, même courbé, sur des kilomètres." },
    ],
  },

  // ---- Étape 14 (seconde) : l'œil -------------------------------------------------------------
  rayon14: {
    accroche: [
      "Dans l'œil, une lentille, le cristallin, et un écran, la rétine, environ 17 mm derrière.",
      "Un arbre au loin y dessine une petite image nette, à l'envers. Puis tu regardes ta main, toute proche.",
      "L'écran ne peut pas reculer. Que fait l'œil pour garder l'image nette ?",
    ],
    figure: banc({ optique: { mode: "oeil" }, curseur: curseurDuLycee("c", "le cristallin", 200), alt: "Un œil en coupe : la cornée, le cristallin, la rétine au fond. Les rayons venus d'un arbre se croisent sur la rétine ; en bas, la glissière règle la distance focale du cristallin." }),
    pari: {
      reponses: [
        { id: "a", texte: "La rétine recule, comme l'écran sur le banc" },
        { id: "b", texte: "Le cristallin se bombe : il fait converger plus fort" },
        { id: "c", texte: "La pupille se resserre, et l'image rapetisse" },
      ],
      bonne: "b",
      relectures: {
        a: "L'œil ne peut pas s'allonger : la rétine reste à 17 mm environ. C'est le cristallin qui change : il se bombe, sa distance focale raccourcit, et l'image d'un objet proche revient sur la rétine. On dit qu'il accommode.",
        b: "Gagné. Le cristallin est souple : de petits muscles le bombent, et sa distance focale raccourcit, de 17 mm environ pour un arbre au loin à 15,9 mm pour un livre à 25 cm. L'œil accommode.",
        c: "La pupille règle la quantité de lumière, comme le diaphragme d'un appareil photo. Pour la netteté, c'est le cristallin qui se bombe : sa distance focale raccourcit, et l'image proche revient sur la rétine.",
      },
    },
    gestes: [
      {
        bouton: "Regarder au loin",
        figure: banc({ optique: { mode: "oeil" }, curseur: curseurDuLycee("c", "le cristallin", 200), alt: "L'œil regarde un arbre au loin ; on règle la distance focale du cristallin et on voit où les rayons se croisent." }),
        texte: "Pour un arbre au loin, les rayons se croisent au foyer du cristallin : l'image est nette si la rétine est au foyer, à 17 mm environ. Fais varier le cristallin : trop bombé, l'image se forme devant la rétine ; trop plat, derrière. Floue dans les deux cas.",
      },
      {
        bouton: "Regarder de près",
        figure: banc({ optique: { mode: "oeil" }, curseur: curseurDuLycee("c", "le cristallin", 200), reglages: [REGARD], alt: "L'œil, le cristallin qu'on règle, et ce qu'on regarde : au loin, à 1 m, à 25 cm." }),
        texte: "À 1 m, il faut un cristallin de 16,7 mm ; à 25 cm, de 15,9 mm. Plus l'objet est proche, plus le cristallin doit se bomber : il accommode. Vers 45 ans, il durcit et n'y arrive plus : des lunettes pour lire font le reste.",
      },
      {
        bouton: "Comparer à un appareil photo",
        figure: { type: "tableau", entetes: ["l'œil", "l'appareil photo"], lignes: [["le cristallin", "l'objectif"], ["la pupille", "le diaphragme"], ["la rétine", "le capteur"]], alt: "Un tableau. Le cristallin fait l'objectif, la pupille le diaphragme, la rétine le capteur." },
        texte: "L'œil est un appareil photo : le cristallin fait l'objectif, la pupille le diaphragme qui dose la lumière, la rétine le capteur. L'image y est à l'envers, comme sur le banc d'optique ; le cerveau la remet à l'endroit, sans qu'on y pense.",
      },
    ],
    aRefaire: "Ferme un œil, tends le bras, pouce levé, et fixe ton ongle. Approche lentement le pouce en le gardant net, jusqu'à ce qu'il devienne flou. Mesure alors sa distance à ton œil avec une règle : c'est ton point le plus proche. Une personne de plus de 50 ans le trouve souvent bien plus loin.",
    defis: [
      {
        type: "atelier",
        consigne: "Tu lis un livre à 25 cm : règle le cristallin pour que l'image soit nette.",
        figure: banc({
          optique: { mode: "oeil", regard: 250 }, curseur: curseurDuLycee("c", "le cristallin", 200),
          objectif: { corps: "c", mode: "arreter", mesure: { cle: "nette", min: 1, max: 1 } },
          alt: "L'œil regarde un livre à 25 cm ; le cristallin part de 17 mm, réglé pour le lointain.",
        }),
        reussi: "Oui : 15,9 mm. Pour un objet à 25 cm, le cristallin se bombe bien plus que pour un arbre au loin, 17 mm : il accommode.",
        rate: "Regarde où se forme l'image : derrière la rétine, il faut bomber le cristallin, sa distance focale raccourcit.",
      },
      {
        type: "nombre",
        consigne: "Un arbre de 10 m de haut se dresse à 100 m. Son image se forme sur la rétine, 17 mm derrière le cristallin. Combien mesure-t-elle ?",
        attendu: 1.7,
        unite: "mm",
        reussi: "Oui : l'arbre est 100 000 mm plus loin, l'image 17 mm derrière : elle est 100 000 ÷ 17 fois plus petite. 10 000 × 17 ÷ 100 000 = 1,7 mm, à l'envers.",
        rate: "Même proportion des deux côtés : taille de l'image ÷ 17 mm = taille de l'arbre ÷ distance de l'arbre. Mets tout en millimètres.",
        indices: {
          "0.0017": "C'est la bonne taille, en mètres : 0,0017 m. En millimètres ?",
          "17": "Un facteur dix de trop : 10 m ÷ 100 m = 0,1, et 0,1 × 17 mm = 1,7 mm.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un myope voit flou au loin. Un élève explique : « Son œil est trop court : l'image se forme derrière la rétine. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "Il a raison : l'image tombe derrière la rétine" },
          { id: "b", texte: "Non : l'œil est trop long, l'image se forme devant" },
          { id: "c", texte: "Non : l'image est sur la rétine, mais à l'envers" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est l'hypermétrope dont l'œil est trop court. Chez le myope, l'œil est trop long : l'image d'un objet lointain se forme devant la rétine. Une lentille divergente la recule jusqu'à la rétine.",
          b: "Oui. L'œil du myope est trop long : l'image d'un objet lointain se forme devant la rétine, et elle arrive floue. Une lentille divergente, devant l'œil, la recule jusqu'à la rétine.",
          c: "L'image est toujours à l'envers sur la rétine, même pour un œil sans défaut : le cerveau la redresse. Le myope a un œil trop long : l'image lointaine se forme devant la rétine, et elle est floue.",
        },
      },
    ],
    mots: [
      { mot: "Le cristallin", texte: "La lentille souple de l'œil : elle se bombe pour voir de près." },
      { mot: "La rétine", texte: "L'écran au fond de l'œil, environ 17 mm derrière le cristallin. L'image s'y forme à l'envers ; le cerveau la redresse." },
      { mot: "Accommoder", texte: "Bomber le cristallin pour garder nette l'image d'un objet qui s'approche. Avec l'âge, il y arrive de moins en moins." },
    ],
  },

  // ---- Étape 11 (seconde) : les raies des étoiles ---------------------------------------------
  rayon11: {
    accroche: [
      "Un astronome étale la lumière du Soleil avec un spectroscope : un arc-en-ciel, strié de fines raies noires, toujours aux mêmes endroits.",
      "Une lampe à hydrogène, elle, ne donne que quelques raies colorées sur un fond noir.",
      "Que racontent les raies noires du Soleil ?",
    ],
    figure: banc({ optique: { mode: "raies" }, curseur: curseurDuLycee("r", "le repère", 120), alt: "En haut, le spectre du Soleil, un arc-en-ciel strié de raies noires ; en bas, celui d'une lampe à hydrogène, quelques raies colorées sur fond noir ; un repère qu'on promène de 400 à 700 nm." }),
    pari: {
      reponses: [
        { id: "a", texte: "Des taches sombres, à la surface du Soleil" },
        { id: "b", texte: "Des atomes qui avalent des couleurs précises" },
        { id: "c", texte: "Des trous : ces couleurs-là n'existent pas" },
      ],
      bonne: "b",
      relectures: {
        a: "Une tache sombre assombrirait tout l'arc-en-ciel, pas quelques couleurs précises. Les raies viennent des atomes de l'atmosphère du Soleil : chacun avale ses couleurs à lui, toujours les mêmes, et laisse passer les autres.",
        b: "Gagné. Les atomes de l'atmosphère du Soleil avalent chacun des couleurs précises, toujours les mêmes : là, il manque de la lumière. Chaque élément a son code-barres ; le lire, c'est savoir de quoi l'étoile est faite.",
        c: "Ces couleurs existent : la lampe à hydrogène en émet, aux mêmes places. Elles manquent dans la lumière du Soleil parce que des atomes de son atmosphère les ont avalées en chemin. Chaque élément avale ses couleurs à lui.",
      },
    },
    gestes: [
      {
        bouton: "Promener le repère",
        figure: banc({ optique: { mode: "raies" }, curseur: curseurDuLycee("r", "le repère", 120), alt: "Le spectre du Soleil et celui de la lampe à hydrogène ; le repère s'accroche aux raies et le compteur dit leur longueur d'onde." }),
        texte: "Place le repère sur les raies noires du Soleil : 410, 434, 486 et 656 nm. La lampe à hydrogène brille exactement là. Ces quatre raies sont la signature de l'hydrogène : il y en a dans l'atmosphère du Soleil.",
      },
      {
        bouton: "Changer de lampe",
        figure: banc({ optique: { mode: "raies" }, curseur: curseurDuLycee("r", "le repère", 186), reglages: [LAMPE], alt: "Le spectre du Soleil, et un réglage de la lampe du bas : l'hydrogène, le sodium, l'hélium." }),
        texte: "Le sodium : deux raies jaunes serrées, 589 et 590 nm, et le Soleil a deux raies noires juste là. L'hélium : aucune de ses raies ne tombe sur une raie noire. Le Soleil en contient pourtant ; sa surface est trop froide pour qu'il y avale de la lumière.",
      },
      {
        bouton: "Émettre et avaler",
        figure: null,
        texte: "Un gaz chaud émet des couleurs précises : les raies colorées de la lampe. Le même gaz, plus froid, devant une lumière blanche, avale exactement les mêmes couleurs : les raies noires. Mêmes places, même élément. Fraunhofer en avait compté 574 dans le Soleil, en 1814.",
      },
    ],
    aRefaire: "Penche un vieux CD sous une lampe de la maison, jamais face au Soleil : son reflet s'étale en arc-en-ciel. Compare une ampoule à LED et une ampoule « basse consommation » ou un tube fluorescent. Lequel donne des traits de couleur séparés, comme une lampe du laboratoire ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis la lampe à sodium, puis place le repère sur une raie qu'elle partage avec le Soleil.",
        figure: banc({
          optique: { mode: "raies" }, curseur: curseurDuLycee("r", "le repère", 120), reglages: [LAMPE],
          objectif: { corps: "r", mode: "arreter", reglages: { element: 2 }, mesure: { cle: "commune", min: 1, max: 1 } },
          alt: "Le spectre du Soleil et celui d'une lampe ; l'atelier s'ouvre sur la lampe à hydrogène.",
        }),
        reussi: "Oui : 589 ou 590 nm, les deux raies jaunes serrées du sodium, noires dans la lumière du Soleil. Il y a du sodium dans son atmosphère.",
        rate: "Choisis « le sodium », puis cherche une raie colorée, en bas, qui tombe sous une raie noire, en haut.",
      },
      {
        type: "cocher",
        consigne: "Une étoile lointaine montre des raies noires à 447, 486, 588, 656 et 668 nm. Les tables : hydrogène 410, 434, 486, 656 ; sodium 589, 590 ; hélium 447, 471, 492, 502, 588, 668. Coche ce que tu peux affirmer.",
        elements: [
          { id: "a", texte: "Elle contient de l'hydrogène" },
          { id: "b", texte: "Elle contient de l'hélium" },
          { id: "c", texte: "Son spectre montre les raies du sodium" },
          { id: "d", texte: "Elle n'est faite que d'hydrogène" },
        ],
        bonnes: ["a", "b"],
        reussi: "Oui : 486 et 656 nm sont des raies de l'hydrogène ; 447, 588 et 668 nm, de l'hélium. Aucune raie du sodium : 589 et 590 manquent.",
        rate: "Prends chaque raie de l'étoile et cherche à quel élément elle appartient. Puis regarde si un élément n'a aucune raie dans la liste.",
      },
      {
        type: "choix",
        consigne: "Le piège. La lampe à hydrogène donne des raies colorées sur du noir ; le Soleil, des raies noires sur un arc-en-ciel. Un élève en conclut : ce ne peut pas être le même élément.",
        reponses: [
          { id: "a", texte: "Il a raison : les raies ne se ressemblent pas" },
          { id: "b", texte: "Il a tort : les raies sont aux mêmes longueurs d'onde" },
          { id: "c", texte: "Il a tort : il y a quatre raies des deux côtés" },
        ],
        bonne: "b",
        relectures: {
          a: "Ce qui compte, c'est la place des raies, pas le fond. Un gaz chaud émet des couleurs précises ; le même gaz devant une lumière blanche avale les mêmes. 410, 434, 486, 656 nm des deux côtés : c'est l'hydrogène.",
          b: "Oui. Le gaz chaud émet, le gaz devant une lumière blanche avale, et ce sont les mêmes couleurs : 410, 434, 486 et 656 nm. Mêmes places, même élément, qu'on lise des raies colorées ou des raies noires.",
          c: "Le nombre ne suffit pas : un autre élément pourrait avoir quatre raies ailleurs. Ce qui signe l'élément, c'est la place exacte de chaque raie : 410, 434, 486, 656 nm pour l'hydrogène, dans la lampe comme dans le Soleil.",
        },
      },
    ],
    mots: [
      { mot: "Un spectre de raies", texte: "La lumière d'un gaz chaud, étalée : quelques raies colorées sur du noir, à des places précises." },
      { mot: "Les raies noires", texte: "Dans un arc-en-ciel, les couleurs avalées par un gaz plus froid, aux mêmes places que celles qu'il émet." },
      { mot: "La signature d'un élément", texte: "Ses raies, toujours aux mêmes longueurs d'onde : 410, 434, 486, 656 nm pour l'hydrogène. On lit ainsi la composition d'une étoile lointaine." },
    ],
  },
  rayon15: {
    accroche: [
      "Une pièce sans fenêtre, la porte fermée, toutes les lumières éteintes. Une feuille blanche est posée sur la table.",
      "Tu attends : on dit que les yeux s'habituent au noir.",
      "Finiras-tu par voir la feuille ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Une pièce toute noire. Quelque part, une feuille blanche sur une table, qu'on ne distingue pas ; à droite, un œil grand ouvert qui la cherche.",
      svg: PIECE_NOIRE,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui, les yeux finissent par voir dans le noir" },
        { id: "b", texte: "Non : sans lumière, rien n'entre dans l'œil" },
        { id: "c", texte: "Oui, le blanc brille un peu tout seul" },
      ],
      bonne: "b",
      relectures: {
        a: "Les yeux s'habituent à très peu de lumière, mais pas à aucune. Dans le noir complet, aucune lumière ne part de la feuille vers ton œil : tu ne la verras jamais, même au bout d'une heure.",
        b: "Gagné. Pour voir la feuille, il faut que de la lumière parte d'elle et entre dans ton œil. Or elle ne produit pas de lumière : elle renvoie celle qu'elle reçoit. Sans lampe, elle n'a rien à renvoyer.",
        c: "Le blanc ne produit aucune lumière : il renvoie bien celle qu'il reçoit, d'où son éclat au soleil. Dans le noir complet, la feuille ne reçoit rien et ne renvoie rien. Tu ne la vois pas.",
      },
    },
    gestes: [
      {
        bouton: "Allumer la lampe",
        figure: {
          type: "film",
          vue: [320, 170],
          duree: 6000,
          images: [0, 1, 2, 3].map(imageDeLaFeuille),
          legendes: ["Le noir : rien n'arrive à l'œil", "La lampe produit sa lumière", "La feuille la renvoie partout", "Un peu entre dans l'œil : tu vois"],
          alt: "D'abord le noir. Puis une lampe s'allume et envoie sa lumière sur la feuille. La feuille la renvoie dans toutes les directions ; un de ces rayons entre dans l'œil.",
        },
        texte: "La lampe produit sa lumière : c'est une source primaire. La feuille n'en produit pas ; elle renvoie dans toutes les directions celle qu'elle reçoit : c'est un objet diffusant. Un peu de cette lumière entre dans ton œil, et tu vois la feuille, d'où que tu la regardes.",
      },
      {
        bouton: "Trier sources et objets",
        figure: {
          type: "tableau",
          entetes: ["objet", "sa lumière", "c'est"],
          lignes: [["le Soleil", "il la produit", "source primaire"], ["une flamme", "elle la produit", "source primaire"], ["la lampe allumée", "elle la produit", "source primaire"], ["la Lune", "elle la renvoie", "objet diffusant"], ["la feuille", "elle la renvoie", "objet diffusant"], ["ta main", "elle la renvoie", "objet diffusant"]],
          alt: "Un tableau. Le Soleil, une flamme, la lampe allumée produisent leur lumière : sources primaires. La Lune, la feuille, ta main renvoient la lumière reçue : objets diffusants.",
        },
        texte: "Une source primaire produit sa lumière : le Soleil, les étoiles, une flamme, une lampe allumée. Tout le reste ne fait que renvoyer la lumière reçue : ce sont des objets diffusants. Presque tout ce que tu vois est diffusant : ce livre, ta main, la Lune.",
      },
      {
        bouton: "Suivre la lumière de la Lune",
        figure: {
          type: "dessin",
          vue: [320, 160],
          alt: "Le Soleil envoie sa lumière sur la Lune ; la Lune la renvoie vers la Terre, où tu la regardes la nuit. Deux flèches : du Soleil à la Lune, de la Lune à toi.",
          svg: SOLEIL_LUNE_TOI,
        },
        texte: "La Lune ne produit aucune lumière : elle renvoie celle du Soleil, comme ta feuille celle de la lampe. Pour que tu la voies, la lumière part du Soleil, rebondit sur la Lune, puis entre dans ton œil. L'œil n'envoie rien : il reçoit.",
      },
    ],
    aRefaire: "Dans une pièce sombre, éclaire avec une lampe de poche une feuille blanche posée près d'un mur clair, puis une feuille de papier de couleur. Regarde le mur : la feuille éclairée l'éclaire à son tour, et la couleur le teinte un peu. Puis éteins la lampe : que vois-tu encore ?",
    defis: [
      {
        type: "choix",
        consigne: "Lequel est une source primaire de lumière ?",
        reponses: [
          { id: "a", texte: "La Lune" },
          { id: "b", texte: "Un écran de téléphone allumé" },
          { id: "c", texte: "Un miroir au soleil" },
        ],
        bonne: "b",
        relectures: {
          a: "La Lune brille, mais elle ne produit pas sa lumière : elle renvoie celle du Soleil. C'est un objet diffusant. L'écran allumé, lui, produit sa lumière.",
          b: "Oui. L'écran allumé produit sa lumière : on le voit dans le noir. Éteint, il ne serait qu'un objet diffusant, comme la Lune ou le miroir.",
          c: "Le miroir éblouit, mais il ne fait que renvoyer la lumière du Soleil. Mets-le à l'ombre, il ne brille plus. L'écran allumé, lui, produit sa lumière.",
        },
      },
      {
        type: "nombre",
        consigne: "Compte les sources primaires : le Soleil, la Lune, une bougie allumée, un miroir, l'étoile Sirius, un écran allumé, la planète Vénus, une feuille blanche.",
        attendu: 4,
        tolerance: 0,
        unite: "sources",
        reussi: "Oui : le Soleil, la bougie allumée, Sirius et l'écran allumé produisent leur lumière. La Lune, le miroir, Vénus et la feuille ne font que renvoyer celle qu'ils reçoivent.",
        rate: "Pour chacun, demande-toi : le verrais-tu dans le noir complet, sans rien pour l'éclairer ? Seules les sources primaires restent visibles.",
        indices: {
          "5": "Une de trop. Vénus brille fort le soir, mais c'est une planète : elle renvoie la lumière du Soleil, comme la Lune.",
          "6": "Deux de trop. La Lune et Vénus brillent dans la nuit, mais elles renvoient la lumière du Soleil : objets diffusants.",
          "3": "Il en manque une. Sirius est une étoile : comme le Soleil, elle produit sa lumière.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On dit que les chats voient dans le noir. Dans une cave sans aucune lumière, le chat verra-t-il la souris ?",
        reponses: [
          { id: "a", texte: "Oui : ses yeux voient sans lumière" },
          { id: "b", texte: "Non : il lui faut un peu de lumière, même très peu" },
          { id: "c", texte: "Oui : ses yeux brillent et éclairent la souris" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Le chat voit avec bien moins de lumière que toi, mais pas sans lumière : il faut que la souris en renvoie un peu vers son œil. Dans le noir complet, il chasse à l'oreille et aux moustaches.",
          b: "Oui. L'œil du chat a un miroir au fond, qui lui fait profiter deux fois d'une lumière très faible. Mais sans aucune lumière, la souris n'a rien à renvoyer : il ne la voit pas.",
          c: "Les yeux du chat brillent dans les phares parce qu'ils renvoient la lumière de la voiture, comme un miroir. Ils ne produisent rien. Dans le noir complet, ils ne brillent pas et n'éclairent rien.",
        },
      },
    ],
    mots: [
      { mot: "Une source primaire", texte: "Un objet qui produit sa propre lumière : le Soleil et les étoiles, une flamme, une lampe ou un écran allumés. On le voit même dans le noir." },
      { mot: "Un objet diffusant", texte: "Un objet qui renvoie dans toutes les directions la lumière qu'il reçoit : la Lune, les planètes, un livre, ta main. Dans le noir complet, on ne le voit pas." },
      { mot: "Voir un objet", texte: "Il faut qu'une lumière partie de l'objet, produite ou renvoyée, entre dans l'œil. La lumière va de l'objet à l'œil, jamais de l'œil à l'objet." },
    ],
  },
};
