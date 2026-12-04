/*
  ÎLE « LE POIDS DE L'AIR » — LES FICHES DES ÉTAPES DU PRIMAIRE
  =============================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    air2 « Le bidon qui se froisse » : voir l'air écraser un bidon ;
    air3 « Seize chevaux »           : mesurer la force de l'air ;
    air4 « Eurêka »                  : comprendre pourquoi un objet flotte ;
    air5 « Flotte ou coule »         : prévoir si un objet flotte.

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
};
