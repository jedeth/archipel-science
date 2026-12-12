/*
  ÎLE « LE POIDS DE L'AIR » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ===========================================================================
  Quatre étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    air2 « Le bidon qui se froisse » : voir l'air écraser un bidon ;
    air3 « Seize chevaux »           : mesurer la force de l'air ;
    air4 « Eurêka »                  : comprendre pourquoi un objet flotte ;
    air5 « Flotte ou coule »         : prévoir si un objet flotte.
  Et six étapes du collège (8 décembre 2026), jouées dans l'ATELIER DE LA PRESSION : un
  curseur qu'on traîne, un manomètre qui mesure (ATELIER.md § 3 quinquies) :
    air6  « Le clou et la raquette »    : la pression, une force sur une surface (la neige) ;
    air7  « La colonne de dix mètres »  : le baromètre de Torricelli (le tube qu'on soulève) ;
    air8  « Plus profond, plus fort »   : la pression dans un liquide (la sonde) ;
    air9  « Le fond qui tombe »         : le principe de Pascal (le vérin) ;
    air10 « La seringue bouchée »       : pression et volume d'un gaz (le piston) ;
    air11 « La montagne et le ballon »  : la pression baisse avec l'altitude (le ballon).
  L'étape 12, « Le souffle qui aspire », est du lycée : pas de fiche.

  La première étape de l'île, air1 « Le verre retourné », a son épisode à elle, codé à la
  main : elle n'est pas ici.

  Le fil de l'île : l'air pousse sur tout, et on ne s'en aperçoit que le jour où plus rien
  ne lui répond de l'autre côté (le bidon, la boule vidée). L'eau pousse elle aussi, vers
  le haut : c'est elle qui porte ce qui flotte.

  L'expérience du bidon (air2) se raconte et se dessine. L'enfant ne la refait pas : elle
  demande de l'eau bouillante.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Une flèche droite, du point (x1, y1) au point (x2, y2). La couleur vient de la classe.
function fleche(x1, y1, x2, y2, classe = "t-rouge") {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const aile = (ecart) => `${(x2 - 9 * Math.cos(angle + ecart)).toFixed(1)} ${(y2 - 9 * Math.sin(angle + ecart)).toFixed(1)}`;
  return `<path class="t ${classe} epais" d="M${x1} ${y1}L${x2} ${y2}M${aile(0.5)}L${x2} ${y2}L${aile(-0.5)}"/>`;
}

// Le bidon de métal, debout : son corps et son goulot.
const BIDON = `<rect class="c" x="100" y="56" width="100" height="100" rx="6"/>
      <rect class="c" x="138" y="40" width="24" height="18"/>`;

// Un cheval vu de côté, le corps centré en (x, y). sens = 1 : il regarde à droite ; −1 : à gauche.
function cheval(x, y, sens) {
  return `<g transform="translate(${x} ${y}) scale(${sens} 1)">
      <path class="t epais" d="M-14 6V24M-6 8V24M8 8V24M15 6V24"/>
      <path class="t" d="M-19 -3Q-28 2 -26 14"/>
      <ellipse class="e" cx="0" cy="0" rx="20" ry="9"/>
      <path class="e" d="M12 -3L24 -22L34 -17L30 -11L22 2Z"/>
    </g>`;
}

// La boule des seize chevaux : deux demi-boules bord contre bord, centrées en (160, y).
function boule(y, rayon, classe) {
  return `<path class="${classe}" d="M158 ${y - rayon}A${rayon} ${rayon} 0 0 0 158 ${y + rayon}Z"/>
      <path class="${classe}" d="M162 ${y - rayon}A${rayon} ${rayon} 0 0 1 162 ${y + rayon}Z"/>
      <rect class="e" x="155" y="${y - rayon - 4}" width="4" height="${2 * rayon + 8}"/>
      <rect class="e" x="161" y="${y - rayon - 4}" width="4" height="${2 * rayon + 8}"/>`;
}

// L'attelage : la boule au milieu, un cheval et sa corde de chaque côté, et ce qu'on ajoute.
function attelage(ajouts, alt) {
  return {
    type: "dessin",
    vue: [320, 160],
    alt,
    svg: `${cheval(44, 80, -1)}${cheval(276, 80, 1)}
      <line class="t" x1="64" y1="80" x2="116" y2="80"/>
      <line class="t" x1="204" y1="80" x2="256" y2="80"/>
      ${boule(80, 42, "q")}
      <text class="petit doux" x="44" y="126" text-anchor="middle">8 chevaux</text>
      <text class="petit doux" x="276" y="126" text-anchor="middle">8 chevaux</text>
      ${ajouts}`,
  };
}

// La pesée du caillou : le peson et ce qu'il indique, le caillou pendu à la hauteur y, le
// bocal plein à ras bord et le petit verre. « debordee » : de l'eau a coulé dans le verre.
function pesee(lecture, y, debordee, ajouts, alt) {
  return {
    type: "dessin",
    vue: [300, 212],
    alt,
    svg: `<line class="t epais" x1="96" y1="8" x2="144" y2="8"/>
      <rect class="c" x="106" y="8" width="28" height="46" rx="5"/>
      <text class="petit doux" x="98" y="36" text-anchor="end">peson</text>
      <text class="gras rouge" x="144" y="36">${lecture}</text>
      <line class="t" x1="120" y1="54" x2="120" y2="${y - 12}"/>
      <rect class="eau" x="83" y="126" width="74" height="60"/>
      <path class="t" d="M82 122V187H158V122M158 132L174 140"/>
      <ellipse class="gris" cx="120" cy="${y}" rx="18" ry="13"/>
      ${debordee ? '<rect class="eau" x="171" y="172" width="28" height="14"/>' : ""}
      <path class="t" d="M170 156V187H200V156"/>
      ${ajouts}`,
  };
}

// L'étang, avec le tronc et le caillou : chacun a sa hauteur (yBuche, yCaillou) et son mot.
function etang(yBuche, yCaillou, motBuche, motCaillou, alt) {
  return {
    type: "dessin",
    vue: [300, 184],
    alt,
    svg: `<rect class="eau" x="10" y="112" width="280" height="62"/>
      <rect class="q" x="40" y="${yBuche}" width="112" height="28" rx="14"/>
      <ellipse class="c" cx="138" cy="${yBuche + 14}" rx="9" ry="12"/>
      <ellipse class="gris" cx="222" cy="${yCaillou}" rx="10" ry="7"/>
      <text class="gras" x="96" y="${yBuche - 12}" text-anchor="middle">${motBuche}</text>
      <text class="gras" x="222" y="${yCaillou - 16}" text-anchor="middle">${motCaillou}</text>`,
  };
}

// ---- L'atelier de la pression (air6 à air11) -------------------------------------------
// Un curseur qu'on traîne sur un axe, un manomètre qui écrit les mesures, six modes : voir
// ATELIER.md § 3 quinquies et src/ateliers/atelier.js (« monde: "pression" »).
function manometre({ vue = [320, 280], pression, corps, cibles = [], reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "pression", vue, pression, corps, cibles, alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// La neige (air6) : le marcheur traîné de gauche à droite ; la neige fraîche porte 8 000 Pa.
const APPUIS = { cle: "appui", nom: "Sous les pieds", valeurs: [{ nom: "bottes", valeur: 400 }, { nom: "raquettes", valeur: 2000 }, { nom: "talons", valeur: 20 }] };
const MASSES = { cle: "masse", nom: "Qui marche", valeurs: [{ nom: "enfant 40 kg", valeur: 40 }, { nom: "adulte 80 kg", valeur: 80 }] };
function neige({ masse, reglages = [APPUIS, MASSES], cibles, objectif, alt }) {
  const pression = { mode: "surface", seuil: 8000 };
  if (masse !== undefined) pression.masse = masse;
  return manometre({ pression, corps: [{ id: "marcheur", forme: "boite", x: 40, y: 238, largeur: 22, hauteur: 36, classe: "p", nom: "le marcheur" }], reglages, cibles, objectif, alt });
}
// Le baromètre (air7) : le tube de Torricelli dans sa cuve, qu'on soulève du doigt.
const LIQUIDES = { cle: "liquide", nom: "Le liquide" };
const TEMPS = { cle: "air", nom: "Le temps" };
function barometre({ reglages, alt }) {
  return manometre({ pression: { mode: "barometre" }, corps: [{ id: "tube", forme: "boite", x: 150, y: 186, largeur: 16, hauteur: 160, classe: "c", nom: "le tube" }], reglages, alt });
}
// La sonde (air8) : descendue dans l'eau (ou le mercure) jusqu'à 40 m.
function sonde({ reglages, alt }) {
  return manometre({ pression: { mode: "profondeur", profondeur: 40 }, corps: [{ id: "sonde", forme: "disque", x: 160, y: 28, r: 10, classe: "jaune", nom: "la sonde" }], reglages, alt });
}
// Le vérin (air9) : le petit piston qu'on pousse, le grand qui soulève la moto de 2 000 N ; on sait pousser 500 N.
const RAPPORTS = { cle: "rapport", nom: "Le grand piston", valeurs: [{ nom: "même taille", valeur: 1 }, { nom: "4 fois plus", valeur: 4 }, { nom: "10 fois plus", valeur: 10 }] };
function verin({ rapport = 4, reglages, cibles, objectif, alt }) {
  return manometre({
    pression: { mode: "verin", rapport, charge: 2000, bras: 500, course: 120 },
    corps: [
      { id: "petit", forme: "boite", x: 70, y: 60, largeur: 16, hauteur: 12, classe: "p", nom: "ton piston" },
      { id: "grand", forme: "boite", x: 210, y: 190, largeur: 60, hauteur: 12, classe: "gris" },
      { id: "moto", forme: "boite", x: 210, y: 164, largeur: 50, hauteur: 40, suit: "grand", classe: "rouge", nom: "la moto" },
    ],
    reglages, cibles, objectif, alt,
  });
}
// La seringue (air10) : 60 mL, le piston qu'on enfonce.
const CONTENUS = { cle: "contenu", nom: "Dedans" };
const BOUCHONS = { cle: "bouchon", nom: "Le bout" };
function seringue({ reglages, cibles, objectif, alt }) {
  return manometre({ pression: { mode: "seringue", volume: 60, rapport: 4, course: 160 }, corps: [{ id: "piston", forme: "boite", x: 160, y: 40, largeur: 20, hauteur: 12, classe: "p", nom: "le piston" }], reglages, cibles, objectif, alt });
}
// Le ballon (air11) : monté du doigt le long de la montagne, jusqu'à 10 000 m.
function ballon({ alt }) {
  return manometre({ pression: { mode: "altitude", sommet: 10000 }, corps: [{ id: "ballon", forme: "disque", x: 90, y: 256, r: 12, classe: "rouge", nom: "le ballon" }], alt });
}
// Le tonneau de Pascal (air8) : un tonneau plein, un tube très fin de dix mètres, un verre d'eau versé en haut.
const TONNEAU = {
  type: "dessin",
  vue: [300, 240],
  alt: "Un tonneau plein d'eau, et un tube très fin, haut de dix mètres, planté dessus. En haut, on verse un verre d'eau. Des flèches rouges poussent les parois du tonneau vers l'extérieur.",
  svg: `<rect class="eau" x="148" y="22" width="4" height="138"/>
      <line class="t" x1="146" y1="20" x2="146" y2="160"/><line class="t" x1="154" y1="20" x2="154" y2="160"/>
      <line class="t fin" x1="140" y1="22" x2="160" y2="22"/><text class="petit doux" x="166" y="26">haut : 10 m</text>
      <line class="t fin" x1="140" y1="160" x2="160" y2="160"/><text class="petit doux" x="166" y="164">bas : 0 m</text>
      <path class="c" d="M118 10h20l-3 12h-14Z"/><path class="t t-bleu" d="M136 16q8 4 12 8"/>
      <rect class="q" x="105" y="160" width="90" height="70" rx="12"/>
      <line class="t" x1="105" y1="178" x2="195" y2="178"/><line class="t" x1="105" y1="212" x2="195" y2="212"/>
      ${fleche(118, 195, 92, 195)}${fleche(182, 195, 208, 195)}${fleche(150, 215, 150, 238)}
      <text class="petit doux" x="150" y="150" text-anchor="middle">un tube fin</text>`,
};
// Le fond qui tombe (air9) : un tube ouvert plongé dans l'eau, son fond est un disque libre. « dedans » : la
// hauteur d'eau versée dans le tube, en pixels au-dessus du disque ; « tombe » : le disque est tombé.
function tubeAuFond({ dedans = 0, tombe = false, fleches = false, alt }) {
  const yDisque = tombe ? 172 : 150;
  return {
    type: "dessin",
    vue: [300, 200],
    alt,
    svg: `<rect class="eau" x="40" y="90" width="220" height="90"/>
      <path class="t" d="M40 86V181H260V86"/>
      <rect class="eau" x="132" y="${150 - dedans}" width="36" height="${dedans}"/>
      <line class="t" x1="130" y1="20" x2="130" y2="150"/><line class="t" x1="170" y1="20" x2="170" y2="150"/>
      <rect class="gris" x="126" y="${yDisque}" width="48" height="6" rx="2"/>
      ${tombe ? "" : '<line class="t fin" x1="150" y1="150" x2="150" y2="4"/>'}
      ${fleches ? fleche(150, 176, 150, 158, "t-bleu") + (dedans > 0 ? fleche(150, 150 - dedans + 4, 150, 146) : "") : ""}
      <text class="petit doux" x="48" y="104">l'eau du bassin</text>
      ${dedans > 0 ? '<text class="petit doux" x="176" y="' + (150 - dedans + 12) + '">eau versée</text>' : ""}
      ${tombe ? '<text class="gras rouge" x="200" y="176">il tombe !</text>' : ""}`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  air2: {
    accroche: [
      "Au laboratoire, une physicienne fait bouillir un fond d'eau dans un bidon en métal ouvert. De la vapeur sort par le goulot.",
      "Elle éteint la plaque, visse le bouchon bien serré, puis arrose le bidon d'eau froide.",
      "Que va faire le bidon ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 196],
      alt: "Un bidon en métal, ouvert, posé sur une plaque chauffante. Un fond d'eau bout dedans et de la vapeur sort par le goulot.",
      svg: `<rect class="gris" x="84" y="158" width="132" height="10" rx="3"/>
        ${BIDON}
        <rect class="eau" x="103" y="136" width="94" height="18"/>
        <path class="t fin" d="M144 34q-6 -7 0 -13q6 -6 0 -12M156 34q-6 -7 0 -13q6 -6 0 -12"/>
        <text class="petit doux" x="172" y="22">vapeur</text>
        <text class="petit doux" x="210" y="149">un fond d'eau</text>
        <text class="petit doux" x="150" y="186" text-anchor="middle">plaque chauffante</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Il gonfle : la vapeur pousse de l'intérieur" },
        { id: "b", texte: "Il se froisse, comme serré par une main géante" },
        { id: "c", texte: "Rien : un bidon en métal, c'est solide" },
      ],
      bonne: "b",
      relectures: {
        a: "Tant qu'elle est chaude, la vapeur pousse, c'est vrai. Mais sous l'eau froide, elle redevient quelques gouttes d'eau. Dedans, presque plus rien ne pousse, et c'est l'air du dehors qui écrase le bidon.",
        b: "Gagné. Le bidon se froisse tout seul, d'un coup. Ce qui le serre est tout autour de lui : c'est l'air.",
        c: "Le métal est solide, mais pas assez. Une fois le bidon vidé de son air, plus rien ne le soutient de l'intérieur, et l'air du dehors l'écrase.",
      },
    },
    gestes: [
      {
        bouton: "Faire bouillir l'eau",
        figure: {
          type: "dessin",
          vue: [300, 196],
          alt: "Le bidon sur la plaque. Il est rempli de vapeur, et une flèche sort du goulot : l'air est chassé dehors.",
          svg: `<rect class="gris" x="84" y="158" width="132" height="10" rx="3"/>
            ${BIDON}
            <rect class="eau" x="103" y="136" width="94" height="18"/>
            <text class="gras" x="150" y="102" text-anchor="middle">vapeur</text>
            ${fleche(150, 36, 150, 10, "t-accent")}
            <text class="petit" x="164" y="26">l'air est chassé</text>
            <text class="petit doux" x="150" y="186" text-anchor="middle">plaque chauffante</text>`,
        },
        texte: "L'eau bout et devient de la vapeur. La vapeur remplit le bidon et pousse l'air dehors, par le goulot. Bientôt, il n'y a plus que de la vapeur dans le bidon.",
      },
      {
        bouton: "Boucher, puis refroidir",
        figure: {
          type: "dessin",
          vue: [300, 196],
          alt: "Le bidon, bouché, reçoit des gouttes d'eau froide. Dedans, il n'y a presque plus rien : un peu d'eau au fond.",
          svg: `<line class="t" x1="60" y1="157" x2="240" y2="157"/>
            ${BIDON}
            <rect class="eau" x="103" y="146" width="94" height="8"/>
            <rect class="e" x="134" y="32" width="32" height="10" rx="2"/>
            <text class="petit doux" x="172" y="41">bouchon</text>
            <circle class="bleu" cx="84" cy="48" r="4"/>
            <circle class="bleu" cx="72" cy="78" r="4"/>
            <circle class="bleu" cx="86" cy="108" r="4"/>
            <circle class="bleu" cx="216" cy="66" r="4"/>
            <circle class="bleu" cx="228" cy="96" r="4"/>
            <circle class="bleu" cx="214" cy="126" r="4"/>
            <text class="gras bleu" x="52" y="24" text-anchor="middle">eau froide</text>
            <text class="doux" x="150" y="96" text-anchor="middle">presque</text>
            <text class="doux" x="150" y="112" text-anchor="middle">plus rien</text>`,
        },
        texte: "Le bouchon est vissé : plus rien n'entre ni ne sort. Sous l'eau froide, la vapeur refroidit et redevient quelques gouttes d'eau. Dans le bidon, il ne reste presque plus rien pour pousser sur les parois.",
      },
      {
        bouton: "Regarder le bidon",
        figure: {
          type: "dessin",
          vue: [300, 196],
          alt: "Le bidon est tout froissé, les côtés enfoncés. Des flèches rouges venues de l'extérieur appuient sur lui de tous les côtés : c'est l'air.",
          svg: `<line class="t" x1="60" y1="157" x2="240" y2="157"/>
            <polygon class="c" points="104,58 196,58 172,96 192,128 188,156 110,156 128,124 106,92"/>
            <path class="t fin" d="M172 96L142 108M128 124L158 134"/>
            <rect class="c" x="138" y="42" width="24" height="17"/>
            <rect class="e" x="134" y="34" width="32" height="10" rx="2"/>
            ${fleche(60, 106, 106, 106)}
            ${fleche(240, 106, 190, 106)}
            ${fleche(68, 40, 96, 60)}
            ${fleche(232, 40, 204, 60)}
            <text class="gras rouge" x="36" y="111" text-anchor="middle">l'air</text>
            <text class="gras rouge" x="264" y="111" text-anchor="middle">l'air</text>
            <text class="doux" x="150" y="182" text-anchor="middle">dedans : presque plus rien</text>`,
        },
        texte: "Dehors, l'air pousse toujours sur le bidon, de tous les côtés. Dedans, plus rien ne lui répond. Le métal cède : le bidon se froisse d'un coup.",
      },
    ],
    aRefaire: "L'expérience du bidon reste au laboratoire : l'eau bouillante et le métal chaud brûlent. Chez toi, prends une petite bouteille en plastique vide et aspire l'air par le goulot : elle se creuse. Laisse l'air rentrer : elle reprend sa forme.",
    defis: [
      {
        type: "choix",
        consigne: "Tu bois une brique de jus à la paille, sans laisser l'air rentrer. La brique se creuse. Qu'est-ce qui enfonce ses parois ?",
        reponses: [
          { id: "a", texte: "L'air du dehors, qui pousse dessus" },
          { id: "b", texte: "Ta bouche, qui tire les parois" },
          { id: "c", texte: "Le jus, qui se serre en partant" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Tu vides la brique : dedans, il reste de moins en moins de quoi pousser. Dehors, l'air pousse toujours autant, et il enfonce les parois.",
          b: "Ta bouche ne touche pas les parois : elle ne peut pas les tirer. Elle vide la brique, c'est tout. Cherche ce qui touche les parois de l'autre côté.",
          c: "Le jus ne fait que sortir par la paille. Une fois parti, il ne peut plus rien enfoncer. Cherche ce qui touche les parois de l'autre côté.",
        },
      },
      {
        type: "cocher",
        consigne: "Dans quels cas l'air du dehors pousse-t-il plus fort que ce qu'il y a dedans ? Coche-les.",
        elements: [
          { id: "a", texte: "Une bouteille en plastique dont on a aspiré l'air" },
          { id: "b", texte: "Un ballon de foot bien gonflé" },
          { id: "c", texte: "Une ventouse plaquée sur une vitre" },
          { id: "d", texte: "Une bouteille ouverte, posée sur la table" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Dans la bouteille aspirée et sous la ventouse, on a chassé de l'air : le dehors gagne. Dans le ballon gonflé, c'est le dedans qui pousse le plus. Dans la bouteille ouverte, c'est l'égalité.",
        rate: "Pas tout à fait. Pour chacun, demande-toi : a-t-on enlevé de l'air à l'intérieur, en a-t-on ajouté, ou ni l'un ni l'autre ?",
      },
      {
        type: "choix",
        consigne: "On refait l'expérience du bidon, mais on oublie de visser le bouchon avant de l'arroser d'eau froide. Que fait le bidon ?",
        reponses: [
          { id: "a", texte: "Il se froisse quand même : c'est le froid qui l'écrase" },
          { id: "b", texte: "Il garde sa forme" },
          { id: "c", texte: "Il se froisse encore plus fort" },
        ],
        bonne: "b",
        relectures: {
          a: "Le froid seul n'écrase rien : un bidon ouvert garde sa forme au réfrigérateur. Sans bouchon, quelque chose peut rentrer par le goulot quand la vapeur disparaît. Quoi donc ?",
          b: "Oui. La vapeur redevient de l'eau, mais l'air rentre aussitôt par le goulot. Dedans comme dehors, l'air pousse autant : le bidon garde sa forme. C'est le bouchon qui change tout.",
          c: "Sans bouchon, le bidon n'est plus fermé. Quand la vapeur disparaît, l'air du dehors a un chemin pour rentrer. Que devient alors la différence entre le dedans et le dehors ?",
        },
      },
    ],
    mots: [
      { mot: "La pression de l'air", texte: "L'air pousse sur tout ce qu'il touche, de tous les côtés. Cette poussée s'appelle la pression." },
      { mot: "La vapeur", texte: "L'eau devenue gaz en bouillant. Refroidie, elle redevient de l'eau liquide, qui prend beaucoup moins de place." },
      { mot: "Écrasé, pas aspiré", texte: "Le vide ne tire pas sur les parois. C'est l'air du dehors qui les pousse, quand presque plus rien ne pousse à l'intérieur." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air3: {
    accroche: [
      "Deux demi-boules creuses, en métal, sont posées bord contre bord. Rien ne les attache : ni colle, ni vis.",
      "Avec une pompe, on retire l'air enfermé dedans. Puis on attelle huit chevaux de chaque côté, et ils tirent.",
      "Les seize chevaux vont-ils séparer les deux moitiés ?",
    ],
    figure: attelage(
      `<text class="petit doux" x="160" y="148" text-anchor="middle">la boule, vidée de son air</text>`,
      "Une boule de métal faite de deux moitiés. De chaque côté, une corde et un attelage de huit chevaux qui tirent en sens opposés.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, tout de suite : rien ne les attache" },
        { id: "b", texte: "Oui, mais seulement après un long effort" },
        { id: "c", texte: "Non : les deux moitiés ne se séparent pas" },
      ],
      bonne: "c",
      relectures: {
        a: "Rien ne les attache, c'est vrai : ni colle, ni vis. Mais quelque chose les serre du dehors, très fort : l'air. Les chevaux n'arrivent pas à les séparer.",
        b: "Même en tirant longtemps, les chevaux perdent. L'air du dehors ne se fatigue pas : il appuie sans arrêt sur les deux moitiés, et presque plus rien ne pousse de l'intérieur pour lui tenir tête.",
        c: "Gagné. Les deux moitiés tiennent bon. Ce n'est pas une colle qui les retient : c'est l'air du dehors, qui les plaque l'une contre l'autre.",
      },
    },
    gestes: [
      {
        bouton: "Pomper l'air",
        figure: {
          type: "dessin",
          vue: [320, 192],
          alt: "La boule vue de près, vidée de son air. Six flèches rouges venues de l'extérieur appuient sur elle de tous les côtés.",
          svg: `${boule(105, 45, "c")}
            ${fleche(64, 105, 106, 105)}
            ${fleche(256, 105, 214, 105)}
            ${fleche(98, 43, 123, 68)}
            ${fleche(222, 43, 197, 68)}
            ${fleche(98, 167, 123, 142)}
            ${fleche(222, 167, 197, 142)}
            <text class="gras rouge" x="160" y="22" text-anchor="middle">l'air du dehors pousse</text>
            <text class="petit doux" x="160" y="182" text-anchor="middle">dedans : presque plus d'air</text>`,
        },
        texte: "Avant, l'air poussait autant dedans que dehors : la boule s'ouvrait à la main. La pompe retire l'air du dedans. Maintenant, dedans, presque plus rien ne pousse. Dehors, l'air pousse toujours.",
      },
      {
        bouton: "Faire tirer les chevaux",
        figure: attelage(
          `${fleche(116, 30, 136, 52)}${fleche(204, 30, 184, 52)}${fleche(116, 130, 136, 108)}${fleche(204, 130, 184, 108)}
          <text class="gras rouge" x="160" y="152" text-anchor="middle">l'air les plaque</text>`,
          "Les chevaux tirent de chaque côté, les cordes sont tendues. Des flèches rouges appuient sur la boule : elle reste fermée.",
        ),
        texte: "Les seize chevaux tirent de toutes leurs forces. Les deux moitiés ne se séparent pas. L'air du dehors les plaque l'une contre l'autre, plus fort que les chevaux ne tirent.",
      },
      {
        bouton: "Mesurer cette force",
        figure: {
          type: "dessin",
          vue: [320, 192],
          alt: "Une dalle carrée d'un mètre de côté, posée au sol. Dessus, un énorme poids marqué dix tonnes.",
          svg: `<polygon class="q" points="70,162 250,162 215,114 105,114"/>
            <path class="t epais" d="M148 58V44H172V58"/>
            <polygon class="e" points="112,134 208,134 194,58 126,58"/>
            <text class="gras blanc" x="160" y="106" text-anchor="middle">10 tonnes</text>
            <text class="petit" x="160" y="180" text-anchor="middle">1 m</text>
            <text class="petit" x="244" y="142">1 m</text>`,
        },
        texte: "Sur un carré d'un mètre de côté, l'air appuie comme un poids de dix tonnes : à peu près dix petites voitures empilées. On dit : dix tonnes par mètre carré.",
      },
    ],
    aRefaire: "Prends deux ventouses, mouille leurs bords et plaque-les l'une contre l'autre en chassant l'air. Essaie de les séparer en tirant bien droit. Puis cherche la façon la plus facile de les décoller.",
    defis: [
      {
        type: "choix",
        consigne: "Les chevaux sont dételés. On ouvre un petit robinet sur la boule : l'air rentre en sifflant. Que se passe-t-il ensuite ?",
        reponses: [
          { id: "a", texte: "Les deux moitiés se séparent à la main" },
          { id: "b", texte: "Elles restent plaquées : il faut encore des chevaux" },
          { id: "c", texte: "Elles se serrent encore plus fort" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. L'air est revenu dedans : il pousse autant que l'air du dehors. Plus rien ne plaque les deux moitiés, et une main suffit.",
          b: "Ce qui plaquait les deux moitiés, c'était la différence entre le dehors et le dedans. Maintenant que l'air est rentré, que reste-t-il de cette différence ?",
          c: "L'air qui rentre pousse de l'intérieur vers l'extérieur : il écarte, il ne serre pas. Compare maintenant le dedans et le dehors.",
        },
      },
      {
        type: "nombre",
        consigne: "L'air appuie de 10 tonnes sur chaque mètre carré. Le dessus d'une grande table mesure 2 mètres carrés. De combien de tonnes l'air appuie-t-il dessus ?",
        figure: {
          type: "tableau",
          entetes: ["Surface", "L'air appuie de"],
          lignes: [["1 mètre carré", "10 tonnes"], ["2 mètres carrés", "?"]],
          surligner: [[1, 1]],
          alt: "Un tableau : sur un mètre carré, l'air appuie de dix tonnes ; sur deux mètres carrés, la case est à trouver.",
        },
        attendu: 20,
        unite: "tonnes",
        reussi: "Oui : 10 tonnes sur le premier mètre carré, 10 tonnes sur le second. 20 tonnes en tout, sur une simple table.",
        rate: "Compte 10 tonnes pour chaque mètre carré de la table.",
        indices: {
          "10": "10 tonnes, c'est pour un seul mètre carré. La table en fait deux.",
          "5": "Tu as partagé. Mais plus la surface est grande, plus l'air appuie en tout : chaque mètre carré reçoit ses 10 tonnes.",
          "12": "Tu as ajouté 10 et 2. Chaque mètre carré reçoit 10 tonnes : il faut compter 10 tonnes deux fois.",
        },
      },
      {
        type: "choix",
        consigne: "Vingt tonnes appuient sur le dessus de la table, et elle ne s'écrase pas. Pourquoi ?",
        reponses: [
          { id: "a", texte: "Elle est assez solide pour porter vingt tonnes" },
          { id: "b", texte: "L'air ne pèse presque rien : il n'appuie pas vraiment" },
          { id: "c", texte: "L'air pousse aussi par-dessous, vers le haut" },
        ],
        bonne: "c",
        relectures: {
          a: "Aucune table ne porterait vingt tonnes posées dessus. Elle n'a pas à le faire : il y a aussi de l'air sous la table. Dans quel sens pousse-t-il ?",
          b: "L'air appuie vraiment : il a tenu tête à seize chevaux. Mais il y en a aussi sous la table. Dans quel sens pousse celui-là ?",
          c: "Oui. L'air pousse dans tous les sens : sous la table, il pousse vers le haut, autant que celui du dessus pousse vers le bas. Dans la boule vidée, au contraire, plus rien ne répondait à l'air du dehors.",
        },
      },
    ],
    mots: [
      { mot: "Le vide", texte: "Un endroit dont on a retiré l'air. Rien n'y pousse." },
      { mot: "Dix tonnes par mètre carré", texte: "La force de l'air sur un carré d'un mètre de côté. On ne la sent pas, parce que l'air pousse de tous les côtés à la fois." },
      { mot: "Les hémisphères de Magdebourg", texte: "Le nom de cette expérience célèbre. Un hémisphère est une demi-sphère, et Magdebourg est la ville où on l'a montrée." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air4: {
    accroche: [
      "Un caillou est pendu à un peson, une petite balance à ressort. Le peson indique 500 g.",
      "On descend le caillou dans un bocal plein d'eau à ras bord. Il est tout entier sous l'eau, sans toucher le fond.",
      "Qu'indique alors le peson ?",
    ],
    figure: pesee(
      "500 g",
      92,
      false,
      `<text class="petit doux" x="144" y="96">caillou</text>
      <text class="petit doux" x="74" y="150" text-anchor="end">plein à</text>
      <text class="petit doux" x="74" y="163" text-anchor="end">ras bord</text>
      <text class="petit doux" x="185" y="202" text-anchor="middle">verre vide</text>`,
      "Un caillou pendu à un peson qui indique 500 g, au-dessus d'un bocal plein d'eau à ras bord. Un petit verre vide attend sous le bec du bocal.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Moins de 500 g" },
        { id: "b", texte: "Toujours 500 g : le caillou n'a pas changé" },
        { id: "c", texte: "Plus de 500 g : l'eau appuie sur le caillou" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Dans l'eau, le peson indique moins. Le caillou n'a rien perdu : c'est l'eau qui en porte une partie.",
        b: "Le caillou n'a pas changé, tu as raison. Mais il n'est plus seul : l'eau le pousse vers le haut, et le peson a moins à porter.",
        c: "L'eau appuie sur le caillou de tous les côtés, et plus fort par-dessous que par-dessus. Au total, elle le pousse vers le haut : le peson indique moins.",
      },
    },
    gestes: [
      {
        bouton: "Plonger le caillou",
        figure: pesee(
          "300 g",
          158,
          true,
          `${fleche(94, 180, 94, 144)}
          <text class="petit rouge" x="74" y="156" text-anchor="end">l'eau</text>
          <text class="petit rouge" x="74" y="169" text-anchor="end">pousse</text>
          <text class="petit doux" x="185" y="202" text-anchor="middle">l'eau qui a débordé</text>`,
          "Le caillou est sous l'eau. Le peson n'indique plus que 300 g. Une flèche rouge pousse vers le haut. Un peu d'eau a débordé dans le petit verre.",
        ),
        texte: "Le peson n'indique plus que 300 g. Le caillou est pourtant le même. C'est l'eau qui le pousse vers le haut : le peson a moins à porter. Et un peu d'eau a débordé dans le verre.",
      },
      {
        bouton: "Peser l'eau qui a débordé",
        figure: {
          type: "tableau",
          entetes: ["Ce qu'on pèse", "Résultat"],
          lignes: [["Le caillou, dans l'air", "500 g"], ["Le caillou, dans l'eau", "300 g"], ["L'eau qui a débordé", "200 g"]],
          surligner: [[2, 1]],
          alt: "Un tableau : le caillou dans l'air, 500 g ; le caillou dans l'eau, 300 g ; l'eau qui a débordé, 200 g.",
        },
        texte: "Le caillou a pris la place d'un peu d'eau, qui a débordé. On la pèse : 200 g. C'est juste ce que le peson a perdu : 500 − 200 = 300. La poussée de l'eau est égale au poids de l'eau dont le caillou a pris la place.",
      },
    ],
    aRefaire: "Dans une bassine d'eau, enfonce une bouteille vide et bien fermée : tu sens l'eau la repousser vers le haut. Plus tu l'enfonces, plus elle prend la place de beaucoup d'eau, et plus la poussée est forte.",
    defis: [
      {
        type: "nombre",
        consigne: "Un objet pendu au peson pèse 800 g. Plongé tout entier dans l'eau, il prend la place de 300 g d'eau. Qu'indique alors le peson ?",
        attendu: 500,
        unite: "g",
        reussi: "Oui. L'eau porte 300 g, autant que pèse l'eau dont l'objet a pris la place. Il reste 800 − 300 = 500 g pour le peson.",
        rate: "L'eau porte une partie de l'objet : autant que pèse l'eau dont il prend la place. Que reste-t-il à porter pour le peson ?",
        indices: {
          "1100": "Tu as ajouté. Mais la poussée de l'eau va vers le haut : elle soulage le peson, elle ne le charge pas.",
          "300": "300 g, c'est la part que l'eau porte. Le peson, lui, porte le reste.",
        },
      },
      {
        type: "ranger",
        consigne: "Trois pierres sont plongées tout entières dans un lac. Range-les, de celle que l'eau pousse le moins fort à celle qu'elle pousse le plus fort.",
        elements: [
          { id: "a", texte: "Un rocher gros comme une valise" },
          { id: "b", texte: "Un gravier" },
          { id: "c", texte: "Une pierre grosse comme le poing" },
        ],
        ordre: ["b", "c", "a"],
        reussi: "Oui. Plus la pierre est grosse, plus elle prend la place de beaucoup d'eau, et plus la poussée est forte.",
        rate: "Pas tout à fait. La poussée vaut le poids de l'eau dont la pierre prend la place. Laquelle prend le moins de place ?",
      },
      {
        type: "choix",
        consigne: "Trois boules de la même taille sont tenues sous l'eau : une en bois, une en verre, une en acier. Laquelle reçoit la plus forte poussée de l'eau ?",
        reponses: [
          { id: "a", texte: "Celle en acier, la plus lourde" },
          { id: "b", texte: "Les trois reçoivent la même poussée" },
          { id: "c", texte: "Celle en bois, la plus légère" },
        ],
        bonne: "b",
        relectures: {
          a: "La poussée ne regarde pas le poids de l'objet. Elle vaut le poids de l'eau dont il prend la place. Compare la place que prennent les trois boules.",
          b: "Oui. Même taille, donc même place prise dans l'eau, donc même poussée. Si on les lâche, la boule d'acier coule et celle en bois remonte : cela dépend de leur poids à elles.",
          c: "Le bois remonte quand on le lâche, c'est vrai, mais pas parce qu'il est plus poussé. La poussée vaut le poids de l'eau dont l'objet prend la place. Compare la place que prennent les trois boules.",
        },
      },
    ],
    mots: [
      { mot: "La poussée d'Archimède", texte: "La poussée vers le haut que reçoit tout objet plongé dans l'eau. Elle est égale au poids de l'eau dont l'objet prend la place." },
      { mot: "L'eau déplacée", texte: "L'eau dont l'objet prend la place. Pour le caillou : 200 g d'eau déplacée, donc 200 g de moins au peson." },
      { mot: "Eurêka", texte: "Un mot grec qui veut dire « j'ai trouvé »." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air5: {
    accroche: [
      "Au bord d'un étang, il y a un tronc d'arbre de 200 kg. Dans ta poche, un caillou de 20 g.",
      "On fait rouler le tronc dans l'eau, et tu y lâches le caillou.",
      "Lequel reste à la surface ?",
    ],
    figure: etang(58, 84, "un tronc : 200 kg", "un caillou : 20 g", "Au-dessus de l'eau d'un étang, un gros tronc de 200 kg et un petit caillou de 20 g, prêts à être mis à l'eau."),
    pari: {
      reponses: [
        { id: "a", texte: "Le caillou : il est bien plus léger" },
        { id: "b", texte: "Le tronc" },
        { id: "c", texte: "Aucun : les deux finissent au fond" },
      ],
      bonne: "b",
      relectures: {
        a: "Le caillou est le plus léger des deux, et pourtant c'est lui qui coule. Le tronc de 200 kg, lui, flotte. Le poids ne suffit donc pas à prévoir.",
        b: "Gagné. Le tronc flotte, alors qu'il est bien plus lourd que le caillou. Reste à comprendre ce qui décide.",
        c: "Le caillou finit au fond, mais pas le tronc : il flotte, malgré ses 200 kg. Le poids ne suffit donc pas à prévoir.",
      },
    },
    gestes: [
      {
        bouton: "Les mettre à l'eau",
        figure: etang(100, 162, "il flotte", "il coule", "Le tronc flotte, à moitié enfoncé dans l'eau. Le caillou est tombé au fond de l'étang."),
        texte: "Le tronc flotte, le caillou coule. Pourtant le tronc est dix mille fois plus lourd que le caillou. Ce n'est donc pas le poids qui décide.",
      },
      {
        bouton: "Comparer à la même place d'eau",
        figure: {
          type: "tableau",
          entetes: ["Objet", "Son poids", "Même volume d'eau"],
          lignes: [["Le tronc", "200 kg", "400 kg"], ["Le caillou", "20 g", "8 g"]],
          alt: "Un tableau : le tronc pèse 200 kg, le même volume d'eau 400 kg ; le caillou pèse 20 g, le même volume d'eau 8 g.",
        },
        texte: "Imagine de l'eau qui prendrait juste la place de chaque objet. À la place du tronc : 400 kg d'eau. Le tronc, 200 kg, est plus léger : il flotte. À la place du caillou : 8 g d'eau. Le caillou, 20 g, est plus lourd : il coule.",
      },
    ],
    aRefaire: "Remplis une bassine d'eau. Avant chaque essai, parie : un bouchon, une pièce de monnaie, une pomme, une cuillère, un glaçon, une gomme. Lesquels flottent ? Note tes surprises.",
    defis: [
      {
        type: "choix",
        consigne: "Une boîte fermée pèse 300 g. De l'eau qui prendrait la même place pèserait 500 g. Que fait la boîte, posée sur l'eau ?",
        figure: {
          type: "tableau",
          entetes: ["La boîte", "Même volume d'eau"],
          lignes: [["300 g", "500 g"]],
          alt: "Un tableau : la boîte pèse 300 g, le même volume d'eau pèse 500 g.",
        },
        reponses: [
          { id: "a", texte: "Elle coule" },
          { id: "b", texte: "Elle flotte" },
        ],
        bonne: "b",
        relectures: {
          a: "Compare les deux poids : celui de la boîte, et celui de l'eau qui prendrait sa place. Lequel est le plus léger ?",
          b: "Oui. 300 g, c'est moins que 500 g : la boîte est plus légère que le même volume d'eau. Elle flotte.",
        },
      },
      {
        type: "cocher",
        consigne: "Chaque objet est donné avec le poids du même volume d'eau. Coche ceux qui flottent.",
        elements: [
          { id: "a", texte: "Un glaçon de 9 g (même volume d'eau : 10 g)" },
          { id: "b", texte: "Une bille de verre de 5 g (même volume d'eau : 2 g)" },
          { id: "c", texte: "Une pomme de 150 g (même volume d'eau : 180 g)" },
          { id: "d", texte: "Une cuillère en métal de 30 g (même volume d'eau : 4 g)" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Le glaçon et la pomme sont plus légers que le même volume d'eau : ils flottent. La cuillère de 30 g coule, la pomme de 150 g flotte : le poids seul ne dit rien.",
        rate: "Pas tout à fait. Pour chaque objet, compare les deux nombres. Il flotte seulement s'il est plus léger que le même volume d'eau.",
      },
      {
        type: "choix",
        consigne: "Une boule de pâte à modeler de 50 g coule. Avec la même pâte, tu modèles une barque creuse, aux bords hauts. Elle pèse toujours 50 g. Peut-elle flotter ?",
        reponses: [
          { id: "a", texte: "Non : même poids, donc elle coule pareil" },
          { id: "b", texte: "Oui : elle est devenue plus légère" },
          { id: "c", texte: "Oui : creuse, elle occupe bien plus de place dans l'eau" },
        ],
        bonne: "c",
        relectures: {
          a: "Le poids n'a pas changé, c'est vrai. Mais ce n'est pas lui qui décide. Qu'est-ce qui a changé entre la boule et la barque ?",
          b: "La barque pèse toujours 50 g : on n'a rien enlevé. Autre chose a changé entre la boule et la barque. Quoi donc ?",
          c: "Oui. Avec son creux, la barque occupe bien plus de place que la boule, pour le même poids. Elle est maintenant plus légère que le même volume d'eau : elle flotte.",
        },
      },
    ],
    mots: [
      { mot: "Le volume", texte: "La place qu'un objet occupe. Le tronc a un grand volume, le caillou un petit." },
      { mot: "Flotter ou couler", texte: "Un objet flotte s'il est plus léger que le même volume d'eau. Il coule s'il est plus lourd. Le poids seul ne décide pas." },
      { mot: "La masse volumique", texte: "Ce que pèse un volume donné d'une matière. Pour l'eau : 1 kg par litre. À volume égal, le bois du tronc pèse moins que l'eau, et la pierre du caillou pèse plus." },
    ],
  },
  // -------------------------------------------------------------------------------------
  air6: {
    accroche: [
      "Un adulte de 80 kg en raquettes. Un enfant de 40 kg en bottes. Les deux marchent sur la même neige fraîche, qui porte jusqu'à 8 000 pascals.",
      "Traîne le marcheur du doigt. Change qui il est et ce qu'il a sous les pieds : le manomètre dit la pression sous ses pieds.",
      "Lequel des deux s'enfonce ?",
    ],
    figure: neige({ alt: "Un champ de neige vu de côté. Un marcheur, à gauche, qu'on traîne du doigt vers la droite. Deux réglages : sous ses pieds, et qui il est. Le manomètre écrit poids, surface, pression." }),
    pari: {
      reponses: [
        { id: "a", texte: "L'adulte : il est deux fois plus lourd" },
        { id: "b", texte: "L'enfant : son poids appuie sur cinq fois moins de surface" },
        { id: "c", texte: "Aucun : l'enfant est léger, l'adulte a des raquettes" },
      ],
      bonne: "b",
      relectures: {
        a: "Deux fois plus lourd, mais sur cinq fois plus de surface : 784 N sur 2 000 cm², 3 920 Pa, et la neige porte. L'enfant en bottes : 392 N sur 400 cm², 9 800 Pa. C'est lui qui s'enfonce. Essaie les deux.",
        b: "Gagné. Ce qui compte, c'est la force divisée par la surface : 392 N ÷ 0,04 m² = 9 800 Pa pour l'enfant, 784 ÷ 0,2 = 3 920 Pa pour l'adulte. La neige porte 8 000 Pa : l'enfant s'enfonce, pas l'adulte.",
        c: "Essaie : enfant, bottes, et traîne-le. Il s'enfonce dès le premier pas. Son poids est petit, mais ses bottes le concentrent sur 400 cm² : 9 800 Pa, plus que ce que la neige porte.",
      },
    },
    gestes: [
      {
        bouton: "Lire le manomètre",
        figure: neige({ alt: "Le même champ de neige, le marcheur, les deux réglages et le manomètre." }),
        texte: "Le manomètre divise : poids en newtons ÷ surface en mètres carrés = pression en pascals. L'enfant en bottes : 392 ÷ 0,04 = 9 800 Pa, la neige cède. Mets-lui des raquettes : 392 ÷ 0,2 = 1 960 Pa, cinq fois moins, il passe. Même poids, plus de surface, moins de pression.",
      },
      {
        bouton: "Marcher sur des talons",
        figure: neige({ alt: "Le même atelier. Avec les talons, le marcheur s'enfonce profondément dès le départ." }),
        texte: "Talons aiguilles : 20 cm² pour toute la personne. 784 N ÷ 0,002 m² = 392 000 Pa, quarante fois plus qu'avec des bottes : jusqu'au genou, et sur un parquet, ils laissent des trous. Un éléphant n'abîme pas le parquet : 50 000 N sur 6 000 cm², 83 000 Pa.",
      },
      {
        bouton: "Compter l'air sur ta main",
        figure: null,
        texte: "L'air appuie à 100 000 Pa, soit 10 N sur chaque centimètre carré : le poids d'un kilo. Sur ta main, 100 cm², cela fait 1 000 N, cent kilos. Tu ne les sens pas : l'air pousse autant par-dessous, et ton sang pousse de l'intérieur. C'est le verre retourné de l'étape 1.",
      },
    ],
    aRefaire: "Pèse-toi. Pose un pied sur une feuille à carreaux, trace son contour et compte les carreaux pour avoir sa surface en cm². Ta masse × 10, c'est ton poids en newtons ; divise-le par la surface en m² (les cm² ÷ 10 000) : la pression sous un pied. Refais le calcul pour un talon de chaussure.",
    defis: [
      {
        type: "atelier",
        consigne: "Fais traverser l'adulte de 80 kg jusqu'au chalet, de l'autre côté de la neige. Choisis ce qu'il a sous les pieds, puis traîne-le du doigt.",
        figure: neige({
          masse: 80, reglages: [APPUIS],
          cibles: [{ id: "chalet", x: 290, y: 238, r: 16, nom: "le chalet" }],
          objectif: { corps: "marcheur", cible: "chalet", mode: "passer" },
          alt: "Le champ de neige, l'adulte à gauche, le chalet à droite. Un seul réglage : ce qu'il a sous les pieds.",
        }),
        reussi: "Oui. Avec les raquettes : 784 N sur 2 000 cm², 3 920 Pa, la neige porte. Même poids, cinq fois plus de surface, cinq fois moins de pression. C'est tout le secret des raquettes, et des chenilles des engins de chantier.",
        rate: "Bottes ou talons, il s'enfonce dès le premier pas : trop de pression. Pour la faire baisser sans changer le poids, il faut l'étaler sur plus de surface. Change ce qu'il a sous les pieds, et traîne-le.",
      },
      {
        type: "nombre",
        consigne: "Un carton pèse 600 N. Il est posé sur le sol par sa face du dessous, qui fait 0,3 m² (à peu près 55 cm sur 55). Quelle pression exerce-t-il sur le sol, en pascals ?",
        attendu: 2000,
        unite: "Pa",
        reussi: "Oui : 600 N ÷ 0,3 m² = 2 000 Pa. Pose-le sur la tranche, 0,1 m² : 6 000 Pa, trois fois plus, même carton.",
        rate: "La pression, c'est la force divisée par la surface : 600 N ÷ 0,3 m². Diviser par 0,3, c'est multiplier par 10 puis diviser par 3.",
        indices: {
          "180": "Tu as multiplié 600 par 0,3. La pression divise la force par la surface : 600 ÷ 0,3.",
          "200": "Presque : 600 ÷ 0,3, ce n'est pas 600 ÷ 3. Diviser par 0,3, c'est multiplier par 10 puis diviser par 3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un éléphant de 5 tonnes, 50 000 N, sur ses quatre pattes : 6 000 cm² en tout. Une personne de 60 kg, 600 N, en équilibre sur un seul talon aiguille de 1 cm². Qui exerce la plus forte pression sur le sol ?",
        reponses: [
          { id: "a", texte: "L'éléphant, bien sûr : il pèse quatre-vingts fois plus" },
          { id: "b", texte: "La personne sur son talon : 600 N sur 1 cm²" },
          { id: "c", texte: "La même : la pression ne dépend que du poids" },
        ],
        bonne: "b",
        relectures: {
          a: "Quatre-vingts fois plus lourd, mais sur six mille fois plus de surface. L'éléphant : 50 000 N ÷ 0,6 m² ≈ 83 000 Pa. Le talon : 600 N ÷ 0,0001 m² = 6 000 000 Pa, soixante-dix fois plus.",
          b: "Oui. 600 N ÷ 0,0001 m² = 6 millions de pascals, contre 83 000 pour l'éléphant. Les parquets des salles de bal sont marqués par les talons, jamais par les éléphants.",
          c: "La pression dépend du poids ET de la surface : c'est l'un divisé par l'autre. Refais les deux divisions : 50 000 ÷ 0,6 pour l'éléphant, 600 ÷ 0,0001 pour le talon.",
        },
      },
    ],
    mots: [
      { mot: "La pression", texte: "Une force répartie sur une surface : p = F ÷ S. F en newtons, S en mètres carrés, p en pascals (Pa). Même force sur dix fois moins de surface : dix fois plus de pression." },
      { mot: "Le pascal", texte: "1 Pa, c'est 1 N sur 1 m² : presque rien. L'air appuie à 100 000 Pa, soit 10 N par centimètre carré, le poids d'un kilo sur chaque centimètre carré de ta peau." },
      { mot: "Le clou et la raquette", texte: "Le clou concentre la force sur une pointe : pression énorme, ça perce. La raquette l'étale : petite pression, ça porte. Le fakir sur mille clous reçoit mille fois moins de pression que sur un seul." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air7: {
    accroche: [
      "Un tube de verre fermé en haut, rempli de mercure, puis retourné dans une cuve de mercure. Le mercure descend un peu et s'arrête : 76 cm au-dessus de la cuve.",
      "Au-dessus, dans le tube, il n'y a rien : du vide. Traîne le tube du doigt pour le soulever dans sa cuve.",
      "Si tu soulèves le tube de 20 cm, que fait la colonne de mercure ?",
    ],
    figure: barometre({ alt: "Une cuve de mercure, et un tube de verre debout dedans, fermé en haut. Le mercure monte dans le tube jusqu'à 76 cm au-dessus de la cuve ; au-dessus, le vide. Une règle graduée, un manomètre." }),
    pari: {
      reponses: [
        { id: "a", texte: "Elle monte avec le tube : le mercure reste collé en haut" },
        { id: "b", texte: "Elle reste à 76 cm : le vide au-dessus grandit" },
        { id: "c", texte: "Elle redescend : le tube la tire moins" },
      ],
      bonne: "b",
      relectures: {
        a: "Soulève le tube : le haut de la colonne ne bouge pas, et le vide au-dessus grandit. Rien ne retient le mercure en haut. C'est l'air qui appuie sur la cuve qui porte la colonne, et l'air n'a pas changé.",
        b: "Gagné. L'air appuie sur le mercure de la cuve : il porte 76 cm de mercure, ni plus ni moins. Le tube ne fait que contenir la colonne ; au-dessus, le vide s'agrandit.",
        c: "Un tube de verre ne tire pas sur du mercure. Soulève-le : la colonne reste exactement à 76 cm au-dessus de la cuve. C'est l'air qui appuie sur la cuve qui décide, pas le tube.",
      },
    },
    gestes: [
      {
        bouton: "Changer le temps qu'il fait",
        figure: barometre({ reglages: [TEMPS], alt: "Le même baromètre, avec un réglage du temps qu'il fait : beau temps, temps moyen, tempête. La colonne monte ou descend de quelques centimètres." }),
        texte: "Beau temps : l'air appuie plus fort, 1 040 hPa, la colonne monte à 78 cm. Tempête : 980 hPa, 73,5 cm. Un baromètre, c'est cela : la hauteur du mercure dit la pression de l'air, et quand elle baisse, le mauvais temps arrive. Torricelli l'a construit en 1643.",
      },
      {
        bouton: "Remplacer le mercure par de l'eau",
        figure: barometre({ reglages: [LIQUIDES, TEMPS], alt: "Le même baromètre, avec en plus le choix du liquide : mercure ou eau. Avec l'eau, la règle est graduée en mètres : la colonne monte à plus de dix mètres." }),
        texte: "L'eau est 13,6 fois plus légère que le mercure : l'air porte une colonne 13,6 fois plus haute, 10,3 m. Les fontainiers de Florence, vers 1640, le savaient sans le comprendre : aucune pompe n'aspire l'eau plus haut qu'une dizaine de mètres. Ce n'est pas la pompe qui tire, c'est l'air qui pousse.",
      },
      {
        bouton: "Lire 76 cm en pascals",
        figure: null,
        texte: "Une colonne de 76 cm de mercure appuie sur sa base de 101 300 Pa, 1 013 hPa : c'est la pression de l'air au niveau de la mer. La météo dit « 1 013 hectopascals », les vieux baromètres « 760 millimètres de mercure », les plongeurs « 1 bar ». Trois façons de dire : dix mètres d'eau.",
      },
    ],
    aRefaire: "Remplis une bouteille d'eau, bouche-la du pouce, retourne-la dans une bassine d'eau et enlève le pouce sous l'eau : l'eau reste dans la bouteille. Soulève-la : elle y reste, tant que le goulot est sous l'eau. L'air appuie sur la bassine et porte la colonne, comme le mercure du tube.",
    defis: [
      {
        type: "nombre",
        consigne: "Le mercure est 13,6 fois plus lourd que l'eau, à volume égal. L'air porte 10,3 m d'eau, soit 1 030 cm. Quelle hauteur de mercure porte-t-il, en centimètres ?",
        attendu: 76,
        tolerance: 1,
        unite: "cm",
        reussi: "Oui : 1 030 cm ÷ 13,6 ≈ 76 cm. Treize fois et demie plus lourd, treize fois et demie moins haut : la colonne pèse pareil sur sa base.",
        rate: "L'air porte le même poids de colonne. Le mercure est treize fois et demie plus lourd, donc la colonne est treize fois et demie moins haute : divise 1 030 cm par 13,6.",
        indices: {
          "14000": "Tu as multiplié. Plus lourd, c'est une colonne plus BASSE pour le même poids : divise 1 030 par 13,6.",
          "14008": "Tu as multiplié. Plus lourd, c'est une colonne plus BASSE pour le même poids : divise 1 030 par 13,6.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tout ce qui est vrai pour le baromètre à mercure.",
        elements: [
          { id: "a", texte: "Quand la pression de l'air baisse, la colonne descend" },
          { id: "b", texte: "Un tube deux fois plus large porte une colonne deux fois plus haute" },
          { id: "c", texte: "Au-dessus du mercure, dans le tube, il y a du vide" },
          { id: "d", texte: "C'est le tube qui retient le mercure" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. La hauteur ne dépend que de la pression de l'air et du liquide : ni du tube, ni de sa largeur. Au-dessus du mercure, le vide ; et c'est l'air sur la cuve qui porte tout.",
        rate: "Qui porte la colonne ? L'air qui appuie sur la cuve. Un tube plus large, ça change quoi à ce que l'air appuie sur chaque centimètre carré de la cuve ?",
      },
      {
        type: "choix",
        consigne: "Le piège. On emporte le baromètre au sommet du mont Blanc, à 4 808 m. Que fait la colonne de mercure ?",
        reponses: [
          { id: "a", texte: "Elle monte : en altitude, l'air est plus pur" },
          { id: "b", texte: "Elle descend à 42 cm : il y a moins d'air au-dessus" },
          { id: "c", texte: "Rien : le mercure ne sait pas où il est" },
        ],
        bonne: "b",
        relectures: {
          a: "L'air est peut-être plus pur, il est surtout plus rare : au-dessus du sommet, il reste moins d'air à peser sur la cuve. La colonne descend, à 42 cm.",
          b: "Oui. En 1648, Pascal fait monter un baromètre au puy de Dôme : la colonne baisse de 8 cm en 1 000 m. Au mont Blanc, 42 cm : presque la moitié de l'air est restée en dessous. C'est l'étape 11.",
          c: "Le mercure ne sait rien, mais l'air qui appuie sur la cuve, lui, change : en haut de la montagne, il en reste moins au-dessus. La colonne descend à 42 cm.",
        },
      },
    ],
    mots: [
      { mot: "Le baromètre", texte: "Un tube de mercure retourné dans une cuve : la hauteur de la colonne, 76 cm en moyenne, mesure la pression de l'air. Torricelli, 1643. Elle baisse quand le mauvais temps arrive." },
      { mot: "L'hectopascal", texte: "100 pascals. L'air appuie à 1 013 hPa au niveau de la mer : 101 300 N sur chaque mètre carré, dix tonnes. Les anciens disaient 1 013 millibars, ou 760 mm de mercure." },
      { mot: "Le vide de Torricelli", texte: "Ce qu'il y a au-dessus du mercure, dans le tube : rien, ou presque. Le premier vide fabriqué par l'homme. Soulève le tube : le vide grandit, le mercure reste à 76 cm." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air8: {
    accroche: [
      "Au fond de la piscine, à 2 m, tes oreilles le sentent déjà. Descends la sonde du doigt : le manomètre dit la pression, en bars. À la surface, 1 bar : c'est l'air.",
      "L'eau pèse sur l'eau : plus on descend, plus il y en a au-dessus.",
      "À 10 m sous la surface, que vaut la pression ?",
    ],
    figure: sonde({ alt: "De l'eau vue de côté, de plus en plus sombre vers le fond, à 40 m. Une sonde jaune pend à un câble depuis une bouée ; on la descend du doigt. Une règle des profondeurs à gauche, un manomètre en bars." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le double de la surface : 2 bars" },
        { id: "b", texte: "Dix fois la surface : 10 bars" },
        { id: "c", texte: "La même qu'en surface : l'eau ne pèse pas sur l'eau" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Dix mètres d'eau pèsent autant que toute l'atmosphère au-dessus : 1 bar. À 10 m, l'air plus l'eau, 2 bars. À 20 m, 3 bars. Un bar de plus tous les dix mètres.",
        b: "Descends la sonde à 10 m : 2 bars, pas 10. Dix mètres d'eau ajoutent 1 bar, autant que toute l'atmosphère. Pour 10 bars, il faudrait descendre à 90 m.",
        c: "L'eau pèse sur l'eau, comme l'air pèse sur l'air. Descends la sonde : à 10 m, 2 bars. C'est le poids de la colonne d'eau au-dessus de la sonde, plus celui de l'air.",
      },
    },
    gestes: [
      {
        bouton: "Descendre jusqu'à 40 m",
        figure: sonde({ alt: "La même eau, la même sonde et le manomètre." }),
        texte: "Le manomètre monte en ligne droite : 1 bar à la surface, 2 à 10 m, 3 à 20 m, 5 à 40 m. C'est p = p₀ + ρ × g × h : la pression de l'air, plus le poids de la colonne d'eau au-dessus de la sonde. ρ, 1 000 kg par m³ pour l'eau ; g, 9,8 ; h, la profondeur en mètres.",
      },
      {
        bouton: "Plonger dans du mercure",
        figure: sonde({ reglages: [LIQUIDES], alt: "La même sonde, avec le choix du liquide : eau ou mercure. Dans le mercure, gris, le manomètre grimpe treize fois plus vite." }),
        texte: "Dans le mercure, 13,6 fois plus lourd, la pression grimpe 13,6 fois plus vite : 2 bars dès 76 cm, 14 bars à 10 m. Seuls comptent le liquide et la hauteur au-dessus de la sonde. Ni la largeur du bassin, ni la quantité de liquide : une mare de 10 m ou l'océan, à 10 m c'est 2 bars.",
      },
      {
        bouton: "Faire craquer un tonneau",
        figure: TONNEAU,
        texte: "On raconte que Pascal, vers 1646, planta un tube très fin de 10 m sur un tonneau plein, et y versa quelques verres d'eau : le tonneau éclata. Quelques verres, mais 10 m de hauteur : 1 bar de plus sur chaque centimètre carré des parois, 10 N par cm², des tonnes sur le tonneau.",
      },
    ],
    aRefaire: "Avec un adulte, perce une bouteille en plastique de trois petits trous, l'un au-dessus de l'autre. Bouche-les du doigt, remplis-la d'eau au-dessus de l'évier, et lâche : le jet du bas part le plus loin. Plus il y a d'eau au-dessus du trou, plus la pression pousse fort.",
    defis: [
      {
        type: "nombre",
        consigne: "Dans l'eau, la pression gagne 1 bar tous les 10 m, en partant de 1 bar à la surface. À quelle profondeur, en mètres, vaut-elle 3 bars ?",
        attendu: 20,
        unite: "m",
        reussi: "Oui : 3 bars, c'est 1 bar d'air plus 2 bars d'eau, et 2 bars d'eau font 20 m. Les plongeurs retiennent : 2 bars à 10 m, 3 à 20 m, 4 à 30 m.",
        rate: "À la surface, 1 bar. Il manque 2 bars pour arriver à 3, et chaque bar d'eau fait 10 m de profondeur.",
        indices: {
          "30": "Tu as compté 3 bars d'eau. Mais 1 bar est déjà là en surface, c'est l'air : il ne manque que 2 bars d'eau.",
          "3": "3 bars n'est pas une profondeur : chaque bar en plus demande 10 m d'eau.",
        },
      },
      {
        type: "ranger",
        consigne: "Trois récipients pleins d'eau. Range-les de la plus faible à la plus forte pression au fond.",
        elements: [
          { id: "a", texte: "Une piscine olympique : 50 m de long, 2 m de profondeur" },
          { id: "b", texte: "Un tube fin et droit de 3 m de haut" },
          { id: "c", texte: "Un verre de 10 cm d'eau" },
        ],
        ordre: ["c", "a", "b"],
        reussi: "Oui. Seule compte la hauteur d'eau au-dessus du fond : 10 cm, 2 m, 3 m. La piscine contient mille fois plus d'eau que le tube, et son fond est pourtant moins poussé.",
        rate: "La quantité d'eau ne compte pas, ni la largeur : seulement la hauteur d'eau au-dessus du fond. Compare 10 cm, 2 m et 3 m.",
      },
      {
        type: "choix",
        consigne: "Le piège. Une piscine de 2 m de profondeur, 50 m de long. Une baignoire de 2 m de profondeur, remplie à ras bord. Où la pression au fond est-elle la plus forte ?",
        reponses: [
          { id: "a", texte: "Dans la piscine : il y a mille fois plus d'eau" },
          { id: "b", texte: "La même : 2 m d'eau au-dessus du fond, dans les deux" },
          { id: "c", texte: "Dans la baignoire : l'eau y est plus serrée" },
        ],
        bonne: "b",
        relectures: {
          a: "Mille fois plus d'eau, mais la même hauteur au-dessus du fond : 2 m. La pression, c'est le poids de la colonne d'eau au-dessus d'un point, pas le poids de tout le bassin. Même pression.",
          b: "Oui. p = p₀ + ρ g h ne parle que de la hauteur h. C'est ce qui a fait éclater le tonneau de Pascal avec quelques verres d'eau, et ce qui fait tomber le fond du tube de l'étape suivante.",
          c: "L'eau ne se serre pas, dans une baignoire pas plus qu'ailleurs. La pression au fond dépend de la hauteur d'eau au-dessus : 2 m dans les deux cas. Même pression.",
        },
      },
    ],
    mots: [
      { mot: "La pression dans un liquide", texte: "p = p₀ + ρ g h : la pression de l'air à la surface, plus le poids de la colonne de liquide au-dessus. Dans l'eau, 1 bar de plus tous les 10 m. Ni la largeur ni la quantité ne comptent." },
      { mot: "Le bar", texte: "100 000 pascals, à peu près la pression de l'air au niveau de la mer. Les plongeurs comptent en bars : 2 à 10 m, 3 à 20 m, 4 à 30 m, 11 à 100 m." },
      { mot: "L'île des Hommes-Poissons", texte: "Dans One Piece, elle est à 10 000 m sous la mer : 1 000 bars de plus, une tonne sur chaque centimètre carré. Les vrais sous-marins qui y vont ont des coques de titane épaisses. Pas de bulle de savon." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air9: {
    accroche: [
      "Un tube ouvert aux deux bouts, et un disque de métal qu'on tient sous son bout du bas avec un fil. On plonge le tout dans l'eau, puis on lâche le fil.",
      "Le disque ne tombe pas : l'eau du dessous le plaque contre le tube. Maintenant, on verse de l'eau dans le tube, doucement.",
      "À quel moment le fond tombe-t-il ?",
    ],
    figure: tubeAuFond({ alt: "Un bassin d'eau. Un tube ouvert y est plongé, fermé en bas par un disque gris qui tient tout seul. Un fil fin remonte du disque vers le haut." }),
    pari: {
      reponses: [
        { id: "a", texte: "Dès les premières gouttes : leur poids le pousse" },
        { id: "b", texte: "Quand l'eau dedans arrive au niveau de l'eau dehors" },
        { id: "c", texte: "Jamais : l'eau du dessous pousse plus fort" },
      ],
      bonne: "b",
      relectures: {
        a: "Quelques gouttes pèsent bien moins que l'eau du dessous ne pousse. Le disque tient tant que la colonne versée dedans est plus basse que l'eau dehors. À même hauteur, même pression des deux côtés : il tombe.",
        b: "Gagné. L'eau de dehors pousse le disque vers le haut, avec la pression de sa profondeur. L'eau versée dedans pousse vers le bas. Dès qu'elle atteint la même hauteur, les deux poussées sont égales, et le disque tombe.",
        c: "L'eau du dessous pousse vers le haut, c'est vrai : elle tient le disque. Mais la pression ne dépend que de la profondeur : l'eau versée dedans, arrivée à la même hauteur, pousse tout autant vers le bas. Égalité : le fond tombe.",
      },
    },
    gestes: [
      {
        bouton: "Voir les deux poussées",
        figure: tubeAuFond({ dedans: 60, fleches: true, tombe: true, alt: "Le même tube, où l'on a versé de l'eau jusqu'au niveau du bassin. Une flèche bleue pousse le disque vers le haut, une flèche rouge vers le bas. Le disque est tombé." }),
        texte: "À 20 cm sous la surface, l'eau du bassin pousse le disque vers le haut : 2 000 Pa de plus que l'air (1 000 × 9,8 × 0,2). L'eau pousse dans TOUTES les directions, pas seulement vers le bas. L'eau versée dedans pousse vers le bas : 2 000 Pa à 20 cm. Égalité : plus rien ne tient le disque.",
      },
      {
        bouton: "Pousser un piston",
        figure: verin({ alt: "Deux cylindres reliés par le bas, pleins d'huile. À gauche, un petit piston qu'on pousse du doigt. À droite, un piston quatre fois plus large porte une moto. Un manomètre écrit les forces." }),
        texte: "Blaise Pascal, vers 1650 : un liquide transmet la pression qu'on lui applique partout, sans la diminuer. Pousse le petit piston : la même pression arrive sous le grand, quatre fois plus large. Quatre fois plus de surface, quatre fois plus de force : tu pousses 500 N, la moto de 2 000 N monte.",
      },
      {
        bouton: "Changer le grand piston",
        figure: verin({ reglages: [RAPPORTS], alt: "Le même vérin, avec le choix du grand piston : même taille, quatre fois plus large, dix fois plus large." }),
        texte: "Même taille : il faut pousser 2 000 N, tu es bloqué. Dix fois plus large : 200 N suffisent, mais lis le manomètre : ton piston descend de 120 cm et la moto monte de 12 cm. Dix fois plus de force, dix fois moins de chemin. L'huile ne se serre pas : ce qui sort d'un côté entre de l'autre.",
      },
    ],
    aRefaire: "Prends deux seringues sans aiguille, une petite et une grosse, reliées par un petit tuyau plein d'eau, sans bulle. Pousse le piston de la petite : le gros se soulève sans effort, mais de peu. Pousse le gros : le petit part loin, et il faut appuyer fort.",
    defis: [
      {
        type: "atelier",
        consigne: "Soulève la moto jusqu'à la marque. Choisis le grand piston, puis pousse ton piston du doigt, à fond. Tu sais pousser 500 N, pas plus.",
        figure: verin({
          reglages: [RAPPORTS],
          cibles: [{ id: "marque", x: 210, y: 134, r: 10, nom: "la marque" }],
          objectif: { corps: "moto", cible: "marque", mode: "passer" },
          alt: "Le vérin et son réglage du grand piston. Une marque attend au-dessus de la moto, 30 cm plus haut.",
        }),
        reussi: "Oui. Quatre fois plus large : 500 N suffisent, et la moto monte de 30 cm pour tes 120 cm. Même taille, tu es bloqué ; dix fois plus large, elle ne monte que de 12 cm. Le cric du garage, c'est cela : on pompe vingt fois pour lever la voiture d'un demi-mètre.",
        rate: "Même taille : 2 000 N à pousser, bloqué. Dix fois plus large : facile, mais la moto ne monte que de 12 cm pour tes 120 cm. Il y a un réglage qui va juste bien : assez de force, et assez de chemin.",
      },
      {
        type: "nombre",
        consigne: "Dans un cric hydraulique, le grand piston a une surface 50 fois plus grande que le petit. Tu pousses le petit avec 100 N. Avec quelle force le grand piston soulève-t-il la voiture, en newtons ?",
        attendu: 5000,
        unite: "N",
        reussi: "Oui : même pression, 50 fois plus de surface, 50 fois plus de force. 5 000 N, une demi-tonne, avec la force d'une main.",
        rate: "La pression se transmet telle quelle dans l'huile. Sous le grand piston, elle s'exerce sur 50 fois plus de surface : la force est multipliée par 50.",
        indices: {
          "2": "Tu as divisé. Le grand piston reçoit la même pression sur 50 fois PLUS de surface : 50 fois plus de force.",
          "100": "100 N, c'est ce que tu pousses. Sous le grand piston, la même pression s'exerce sur 50 fois plus de surface.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Avec ce cric, dont le grand piston est 50 fois plus large, tu enfonces le petit piston de 1 m. De combien monte la voiture ?",
        reponses: [
          { id: "a", texte: "De 1 m aussi : l'huile transmet tout" },
          { id: "b", texte: "De 2 cm : cinquante fois moins" },
          { id: "c", texte: "De 50 m : cinquante fois plus" },
        ],
        bonne: "b",
        relectures: {
          a: "L'huile ne se serre pas : ce qui sort du petit cylindre, 1 m de haut sur une petite surface, entre dans le grand, 50 fois plus large. Il n'y monte que de 1 m ÷ 50 = 2 cm. Cinquante fois plus de force, cinquante fois moins de chemin.",
          b: "Oui. Pas de miracle : 100 N sur 1 m d'un côté, 5 000 N sur 2 cm de l'autre, c'est le même travail. Pour soulever une voiture de 40 cm, on pompe vingt fois.",
          c: "Cinquante fois plus de force, pas cinquante fois plus de chemin : ce serait un miracle. L'huile qui sort du petit cylindre remplit le grand, 50 fois plus large : il monte 50 fois moins, 2 cm.",
        },
      },
    ],
    mots: [
      { mot: "Le principe de Pascal", texte: "Un liquide transmet la pression qu'on lui applique, partout et dans toutes les directions, sans la diminuer. Blaise Pascal, vers 1650." },
      { mot: "Le vérin hydraulique", texte: "Deux pistons de tailles différentes reliés par un liquide. Petite force sur le petit, grande force sur le grand, dans le rapport des surfaces. Freins de voiture, cric, pelleteuse." },
      { mot: "Pas de miracle", texte: "Dix fois plus de force, dix fois moins de chemin : le petit piston descend de 1 m pour que le grand monte de 10 cm. La force se multiplie, pas le travail." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air10: {
    accroche: [
      "Une seringue de 60 mL pleine d'air, le bout bouché par ton doigt. Traîne le piston vers le bas : ça résiste, de plus en plus. Lâche : il revient.",
      "Le manomètre dit la pression de l'air enfermé. Au départ, 1 bar, comme dehors.",
      "Tu enfonces le piston jusqu'à 30 mL, la moitié. Que vaut la pression dedans ?",
    ],
    figure: seringue({ alt: "Une seringue debout, graduée de 0 à 60 mL, le bout en bas bouché par un doigt rouge. Dedans, de l'air en points. On traîne le piston vers le bas ; lâché, il revient. Un manomètre en bars." }),
    pari: {
      reponses: [
        { id: "a", texte: "2 bars : moitié de place, double de pression" },
        { id: "b", texte: "1 bar : c'est le même air, il n'y a rien de plus" },
        { id: "c", texte: "4 bars : la pression grimpe très vite" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Deux fois moins de place pour les mêmes molécules : elles cognent les parois deux fois plus souvent. p × V reste constant : 1 × 60 = 2 × 30. C'est la loi de Boyle et Mariotte.",
        b: "Pousse le piston et regarde le manomètre : à 30 mL, 2 bars. L'air est le même, mais serré dans deux fois moins de place, il appuie deux fois plus fort. C'est pour cela que tu sens la résistance.",
        c: "À 30 mL, le manomètre dit 2 bars, pas 4. Pour 4 bars il faut aller jusqu'à 15 mL, le quart. La pression grimpe exactement comme la place diminue : p × V reste constant.",
      },
    },
    gestes: [
      {
        bouton: "Lire p × V",
        figure: seringue({ alt: "La même seringue et son manomètre, qui écrit le volume, la pression et leur produit." }),
        texte: "Enfonce le piston et lis les trois lignes : 60 mL et 1 bar ; 40 mL et 1,5 bar ; 30 mL et 2 bars ; 15 mL et 4 bars. Multiplie : 60, 60, 60, 60. Quand on serre un gaz sans le chauffer, p × V ne change pas. Robert Boyle en 1662, Edme Mariotte en 1676 : la loi de Boyle-Mariotte.",
      },
      {
        bouton: "Remplir la seringue d'eau",
        figure: seringue({ reglages: [CONTENUS], alt: "La même seringue, avec le choix de ce qu'il y a dedans : de l'air ou de l'eau. Pleine d'eau, le piston ne bouge plus." }),
        texte: "Avec de l'eau, le piston ne bouge plus d'un millimètre. Un liquide ne se serre pas : ses molécules se touchent déjà. L'air, lui, est presque vide : ses molécules sont loin les unes des autres, il y a de la place pour les rapprocher. C'est pour cela que l'air se comprime, et pas l'eau.",
      },
      {
        bouton: "Enlever le doigt",
        figure: seringue({ reglages: [BOUCHONS], alt: "La même seringue, avec le choix du bout : bouché ou ouvert. Ouvert, le piston s'enfonce sans résister et ne revient pas." }),
        texte: "Bout ouvert : le piston s'enfonce sans résister, et ne revient pas. L'air s'échappe, la pression reste à 1 bar, celle de dehors. Bouchée, la seringue garde ses molécules : serrées, ce sont elles qui repoussent le piston quand tu lâches. Un ballon de foot, c'est de l'air serré à 1 bar de plus.",
      },
    ],
    aRefaire: "Une seringue sans aiguille : bouche le bout avec le doigt, pousse, lâche. Puis remplis-la d'eau, bouche, pousse. Puis sans boucher. Trois fois le même geste, trois résultats. Enfin, presse une bouteille en plastique vide et bouchée, puis la même pleine d'eau et bouchée.",
    defis: [
      {
        type: "atelier",
        consigne: "Le bout de la seringue est ouvert. Fais monter l'air à 3 bars : amène le piston jusqu'au cercle, avec le manomètre qui dit 3 bars.",
        figure: seringue({
          reglages: [{ cle: "bouchon", nom: "Le bout", valeurs: [{ nom: "ouverte", valeur: 0 }, { nom: "bouchée", valeur: 1 }] }],
          cibles: [{ id: "trois", x: 160, y: 147, r: 10, nom: "ici" }],
          objectif: { corps: "piston", cible: "trois", mode: "passer", reglages: { bouchon: 1 } },
          alt: "La seringue, le bout ouvert, avec le réglage du bout. Un cercle marque la place du piston à 20 mL.",
        }),
        reussi: "Oui. Bouchée, 20 mL : 60 ÷ 20 = 3 bars. Ouverte, le piston arrive au même endroit, mais l'air est parti par le bout : 1 bar, rien de serré.",
        rate: "Le piston arrive au cercle, mais le manomètre dit toujours 1 bar : l'air s'échappe par le bout ouvert. Pour serrer l'air, il faut d'abord l'enfermer. Bouche, puis pousse.",
      },
      {
        type: "nombre",
        consigne: "La seringue contient 60 mL d'air à 1 bar. Tu bouches et tu pousses. À quel volume, en mL, la pression vaut-elle 3 bars ?",
        attendu: 20,
        unite: "mL",
        reussi: "Oui : p × V = 60, et 3 × 20 = 60. Trois fois plus de pression, trois fois moins de place.",
        rate: "p × V ne change pas : 1 × 60 = 3 × V. Trois fois plus de pression, c'est trois fois moins de volume.",
        indices: {
          "180": "Tu as multiplié : trois fois plus de pression, c'est trois fois MOINS de place. 60 ÷ 3.",
          "30": "30 mL, c'est la moitié : 2 bars. Pour 3 bars, il faut le tiers de 60.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un plongeur à 20 m, où la pression vaut 3 bars, remplit ses poumons avec 6 L d'air de sa bouteille. Il remonte en bloquant sa respiration. Quelle place voudrait prendre cet air, arrivé à la surface ?",
        reponses: [
          { id: "a", texte: "6 L : c'est le même air" },
          { id: "b", texte: "18 L : trois fois plus, et des poumons ne tiennent pas" },
          { id: "c", texte: "2 L : l'air se dégonfle en remontant" },
        ],
        bonne: "b",
        relectures: {
          a: "Le même air, mais la pression autour passe de 3 bars à 1 bar : p × V constant, le volume triple. 18 L dans des poumons de 6 L : c'est pour cela qu'un plongeur souffle toujours en remontant.",
          b: "Oui. 3 × 6 = 1 × 18. La première règle de la plongée : ne jamais bloquer sa respiration en remontant. C'est la seringue à l'envers : on relâche le piston, l'air reprend sa place.",
          c: "C'est l'inverse : en remontant, la pression autour diminue, l'air enfermé se détend et prend PLUS de place. 3 × 6 = 1 × 18 : trois fois plus, et des poumons ne tiennent pas.",
        },
      },
    ],
    mots: [
      { mot: "La loi de Boyle-Mariotte", texte: "Quand on serre un gaz sans le chauffer, p × V ne change pas : moitié de volume, double de pression. Robert Boyle en 1662, Edme Mariotte en 1676." },
      { mot: "Compressible", texte: "Un gaz se serre : ses molécules sont loin les unes des autres. Un liquide, presque pas : les siennes se touchent. Seringue d'air, le piston s'enfonce ; seringue d'eau, rien." },
      { mot: "Le ballon de foot", texte: "Gonflé à 1 bar au-dessus de l'air : deux fois plus de molécules que le même ballon ouvert. Elles cognent la paroi deux fois plus souvent, le ballon est dur." },
    ],
  },

  // -------------------------------------------------------------------------------------
  air11: {
    accroche: [
      "Un ballon souple, gonflé à Paris. Monte-le du doigt le long de la montagne : le manomètre dit la pression de l'air, et le ballon grossit.",
      "Plus tu montes, moins il y a d'air au-dessus de toi : il pèse de moins en moins.",
      "Au sommet du mont Blanc, à 4 808 m, que reste-t-il de la pression de Paris ?",
    ],
    figure: ballon({ alt: "Un ballon rouge au sol, à gauche, qu'on monte du doigt. À droite, le mont Blanc, 4 808 m, et l'Everest, 8 849 m, devant une règle des altitudes jusqu'à 10 km. Un manomètre en hectopascals." }),
    pari: {
      reponses: [
        { id: "a", texte: "Un peu plus de la moitié : 554 hPa" },
        { id: "b", texte: "Presque tout : l'air est partout pareil" },
        { id: "c", texte: "Presque rien : là-haut, c'est le vide" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. 1 013 hPa à Paris, 554 au mont Blanc : un peu plus de la moitié. La moitié de tout l'air de l'atmosphère est au-dessous de 5 500 m. À l'Everest, 8 849 m, il n'en reste que le tiers.",
        b: "Monte le ballon : à 4 808 m, 554 hPa. L'air n'est pas partout pareil : près du sol, il est tassé par le poids de tout l'air au-dessus ; en montant, il se fait de plus en plus rare.",
        c: "Le vide, c'est bien plus haut : à 100 km, il ne reste presque rien. Au mont Blanc, il reste la moitié de l'air : de quoi respirer, en soufflant deux fois plus.",
      },
    },
    gestes: [
      {
        bouton: "Monter jusqu'à l'Everest",
        figure: ballon({ alt: "Le même ballon, les mêmes montagnes et le manomètre." }),
        texte: "Près du sol, la pression perd 1 hPa tous les 8 m : c'est l'altimètre des randonneurs, un baromètre gradué en mètres. À 5 500 m, 505 hPa, la moitié. Au sommet de l'Everest, 8 849 m, 314 hPa, le tiers : l'air y est trois fois plus rare, chaque inspiration apporte trois fois moins d'oxygène.",
      },
      {
        bouton: "Regarder le ballon gonfler",
        figure: ballon({ alt: "Le même atelier. En montant, le ballon grossit : son volume double à 5 500 m, triple à l'Everest." }),
        texte: "Le ballon garde ses molécules, mais dehors l'air appuie de moins en moins : elles prennent plus de place. Boyle-Mariotte, encore : p × V constant. À 5 500 m, pression divisée par 2, volume doublé. À l'Everest, volume triplé. Un paquet de chips gonfle en montagne pour la même raison.",
      },
      {
        bouton: "Peser l'air au-dessus de toi",
        figure: null,
        texte: "1 013 hPa, c'est 101 300 N par mètre carré : dix tonnes d'air posées sur chaque mètre carré de sol, en une pile de 100 km. En montant de 5 500 m, tu laisses la moitié de la pile sous tes pieds. Les avions volent à 10 000 m, à 260 hPa : la cabine est gonflée pour nous, comme une seringue bouchée.",
      },
    ],
    aRefaire: "Beaucoup de téléphones ont un baromètre : une application le lit. Prends l'ascenseur d'un grand immeuble, lis la pression en bas et en haut : environ 1 hPa de moins tous les 8 m. Ou bouche une bouteille en plastique vide en haut d'une montagne, et regarde-la en bas : écrasée.",
    defis: [
      {
        type: "nombre",
        consigne: "Près du sol, la pression de l'air perd 1 hPa tous les 8 m. Tu pars de 1 013 hPa et tu montes de 800 m. De combien d'hectopascals la pression baisse-t-elle, à peu près ?",
        attendu: 100,
        tolerance: 5,
        unite: "hPa",
        reussi: "Oui : 800 ÷ 8 = 100 hPa de moins, il en reste 913. Un altimètre fait ce calcul à l'envers : il lit la pression et dit l'altitude.",
        rate: "1 hPa tous les 8 m : combien de fois 8 m dans 800 m ? C'est le nombre d'hectopascals perdus.",
        indices: {
          "6400": "Tu as multiplié 800 par 8. La pression perd 1 hPa tous les 8 m : divise 800 par 8.",
          "913": "913 hPa, c'est ce qu'il reste. La question demande ce qui a été perdu : 1 013 − 913.",
        },
      },
      {
        type: "cocher",
        consigne: "Tu montes en montagne. Coche tout ce qui est vrai.",
        elements: [
          { id: "a", texte: "Il y a moins d'air au-dessus de toi" },
          { id: "b", texte: "L'air appuie moins fort sur toi" },
          { id: "c", texte: "Un ballon fermé se dégonfle" },
          { id: "d", texte: "Un baromètre peut servir d'altimètre" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. Moins d'air au-dessus, moins de pression, et le baromètre le lit : c'est un altimètre. Le ballon fermé, lui, gonfle : dehors, on le serre moins.",
        rate: "Pense au ballon de l'atelier : en montant, grossit-il ou rapetisse-t-il ? Et qu'est-ce qui le fait changer ?",
      },
      {
        type: "choix",
        consigne: "Le piège. En avion, à 10 000 m, la pression dehors vaut 260 hPa. Pourtant, ton paquet de chips n'a presque pas gonflé. Pourquoi ?",
        reponses: [
          { id: "a", texte: "Les chips sont emballées sous vide" },
          { id: "b", texte: "La cabine est gonflée d'air : dedans, environ 800 hPa" },
          { id: "c", texte: "À 10 000 m, l'air ne pèse plus rien sur le paquet" },
        ],
        bonne: "b",
        relectures: {
          a: "Un paquet de chips est gonflé, pas vidé : c'est l'inverse. S'il ne gonfle pas en avion, c'est que la pression autour de lui n'a pas beaucoup baissé. D'où vient cet air, à 10 000 m ?",
          b: "Oui. La cabine est une seringue bouchée géante : des compresseurs la gonflent, et dedans la pression reste celle d'une montagne de 2 000 m, autour de 800 hPa. Sans cela, nous aurions tous le mal des montagnes.",
          c: "À 10 000 m, l'air pèse encore 260 hPa, un quart de la surface. Si le paquet était dehors, il gonflerait quatre fois. S'il ne gonfle pas, c'est que la cabine n'est pas à 260 hPa.",
        },
      },
    ],
    mots: [
      { mot: "La pression baisse avec l'altitude", texte: "Moins d'air au-dessus, moins de poids : 1 hPa de moins tous les 8 m près du sol ; la moitié à 5 500 m, le tiers à l'Everest, un quart à 10 000 m." },
      { mot: "L'altimètre", texte: "Un baromètre dont le cadran est gradué en mètres. Il se dérègle quand le temps change : un randonneur le recale au départ, à une altitude connue." },
      { mot: "Inoxtag sur l'Everest", texte: "À 8 849 m, 314 hPa : chaque inspiration apporte le tiers de l'oxygène de Paris. Sans bouteille, le corps met des semaines à s'habituer, et certains n'y arrivent jamais. L'oxygène, c'est de la physique, pas de la triche." },
    ],
  },
};
