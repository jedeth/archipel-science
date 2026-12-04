/*
  ÎLE « LA CHUTE » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ====================================================
  Trois étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    chute1 « Qui bouge, au juste ? »    : dire par rapport à quoi on bouge ;
    chute2 « Image par image »          : lire la vitesse sur une série d'images ;
    chute3 « Le marteau et la plume »   : comparer deux chutes sans air.

  Le fil de l'île : avant de parler de chute, on apprend à regarder un mouvement. D'abord
  depuis où on le regarde, ensuite image par image, enfin sans l'air qui brouille tout.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Un wagon vu de côté, posé à l'abscisse x : deux fenêtres, toi (en rouge) et ton voisin.
function wagon(x, opacite = 1) {
  return `<g transform="translate(${x} 0)" opacity="${opacite}">
      <rect class="q" x="0" y="52" width="130" height="56" rx="8"/>
      <rect class="c" x="14" y="62" width="44" height="26" rx="3"/>
      <rect class="c" x="72" y="62" width="44" height="26" rx="3"/>
      <circle class="rouge" cx="36" cy="78" r="8"/>
      <circle class="gris" cx="94" cy="78" r="8"/>
      <circle class="e" cx="28" cy="112" r="8"/>
      <circle class="e" cx="102" cy="112" r="8"/>
    </g>`;
}

// Le lampadaire du quai, planté à l'abscisse x, avec son nom au-dessus.
function lampadaire(x) {
  return `<line class="t" x1="${x}" y1="121" x2="${x}" y2="46"/>
      <circle class="jaune" cx="${x}" cy="40" r="6"/>
      <text class="petit doux" x="${x}" y="26" text-anchor="middle">lampadaire</text>`;
}

// Une rangée de positions successives : des points à la hauteur y, le dernier plus net.
function trace(xs, y, classe, rayon = 7) {
  return xs.map((x, rang) => `<circle class="${classe}" cx="${x}" cy="${y}" r="${rayon}"${rang < xs.length - 1 ? ' opacity="0.45"' : ""}/>`).join("");
}

// Un marteau et une plume, posés au point (x, y).
function marteau(x, y, opacite = 1) {
  return `<g transform="translate(${x} ${y})" opacity="${opacite}"><rect class="gris" x="-3" y="-6" width="6" height="24" rx="2"/><rect class="e" x="-12" y="-14" width="24" height="10" rx="2"/></g>`;
}
function plume(x, y, opacite = 1) {
  return `<g transform="translate(${x} ${y}) rotate(20)" opacity="${opacite}"><ellipse class="c" cx="0" cy="-2" rx="6" ry="14"/><line class="t fin" x1="0" y1="-16" x2="0" y2="18"/></g>`;
}

// Le décor d'une chute : un sol (gris pour la Lune, vert pour la Terre), une légende, et ce qui tombe.
function chute(sol, legende, corps, alt) {
  return {
    type: "dessin",
    vue: [300, 192],
    alt,
    svg: `<rect class="${sol}" x="10" y="150" width="280" height="12"/>
      ${corps}
      <text class="doux" x="150" y="182" text-anchor="middle">${legende}</text>`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  chute1: {
    accroche: [
      "Tu es assis dans un train qui roule. Sur le quai d'une gare, une dame te regarde passer.",
      "Ton voisin de siège dit : « Tu ne bouges pas. » La dame du quai dit : « Tu bouges ! »",
      "Qui a raison ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 150],
      alt: "Un wagon roule vers la droite. Derrière ses fenêtres, toi et ton voisin, assis. Sur le quai, un lampadaire et une dame debout qui regarde le train.",
      svg: `<line class="t" x1="8" y1="121" x2="312" y2="121"/>
        ${wagon(20)}
        <text class="gras rouge" x="56" y="44" text-anchor="middle">toi</text>
        <text class="gras" x="114" y="44" text-anchor="middle">ton voisin</text>
        <path class="t t-accent epais" d="M164 80h30M186 72l9 8-9 8"/>
        ${lampadaire(232)}
        <circle class="c" cx="282" cy="74" r="8"/>
        <path class="t" d="M282 82v22M282 104l-8 17M282 104l8 17M272 92h20"/>
        <text class="gras" x="282" y="141" text-anchor="middle">la dame</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Ton voisin : tu es assis, tu ne bouges pas" },
        { id: "b", texte: "La dame : le train t'emporte, donc tu bouges" },
        { id: "c", texte: "Les deux : tout dépend de qui regarde" },
      ],
      bonne: "c",
      relectures: {
        a: "Ton voisin a raison, mais la dame aussi. Vu du train, tu restes à ta place. Vu du quai, tu files avec le wagon. Il manquait un bout à la phrase : tu ne bouges pas par rapport à quoi ?",
        b: "La dame a raison, mais ton voisin aussi. Vu du quai, tu files avec le wagon. Vu du train, tu restes à ta place. Il manquait un bout à la phrase : tu bouges par rapport à quoi ?",
        c: "Gagné. Par rapport au train, tu es immobile. Par rapport au quai, tu es en mouvement. Les deux phrases sont vraies en même temps.",
      },
    },
    gestes: [
      {
        bouton: "Regarder depuis le wagon",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Le wagon seul. Toi et ton voisin êtes assis côte à côte : l'écart entre vous deux ne change pas.",
          svg: `<line class="t" x1="60" y1="121" x2="260" y2="121"/>
            ${wagon(95)}
            <text class="gras rouge" x="131" y="44" text-anchor="middle">toi</text>
            <text class="gras" x="189" y="44" text-anchor="middle">ton voisin</text>
            <line class="t t-rouge" x1="141" y1="78" x2="179" y2="78"/>
            <text class="doux" x="160" y="142" text-anchor="middle">toujours le même écart</text>`,
        },
        texte: "Vu du wagon, tu restes à la même place : toujours à côté de ton voisin, toujours devant la même fenêtre. Par rapport au train, tu es immobile.",
      },
      {
        bouton: "Regarder depuis le quai",
        figure: {
          type: "dessin",
          vue: [330, 150],
          alt: "Vu du quai : le wagon est dessiné deux fois, d'abord à gauche du lampadaire, puis à droite. Le lampadaire n'a pas bougé, le wagon et toi avez avancé.",
          svg: `<line class="t" x1="6" y1="121" x2="324" y2="121"/>
            ${wagon(8, 0.35)}
            ${lampadaire(164)}
            ${wagon(190)}
            <text class="gras rouge" x="226" y="44" text-anchor="middle">toi</text>
            <text class="doux" x="73" y="142" text-anchor="middle">avant</text>
            <text class="doux" x="255" y="142" text-anchor="middle">un instant après</text>`,
        },
        texte: "Vu du quai, le lampadaire ne bouge pas. Toi, tu passes devant lui, puis tu t'éloignes. Par rapport au quai, tu es en mouvement, à la vitesse du train.",
      },
      {
        bouton: "Mettre les deux ensemble",
        figure: null,
        texte: "Les deux ont raison. Dire « ça bouge » tout court ne suffit pas : il faut dire par rapport à quoi. Assis dans le train, tu es immobile par rapport au train, et en mouvement par rapport au quai.",
      },
    ],
    aRefaire: "En voiture ou en bus, regarde le siège devant toi, puis un arbre au bord de la route. Par rapport auquel des deux bouges-tu ? Par rapport auquel es-tu immobile ?",
    defis: [
      {
        type: "choix",
        consigne: "Tu es debout sur un escalier mécanique qui monte, sans marcher. Par rapport à quoi es-tu immobile ?",
        reponses: [
          { id: "a", texte: "Le mur du magasin" },
          { id: "b", texte: "La marche sous tes pieds" },
          { id: "c", texte: "Le sol du rez-de-chaussée" },
        ],
        bonne: "b",
        relectures: {
          a: "Le mur défile à côté de toi : par rapport à lui, tu montes. Cherche ce qui monte avec toi.",
          b: "Oui. La marche monte avec toi : tes pieds ne la quittent pas. Par rapport à elle, tu es immobile. Par rapport au mur, tu montes.",
          c: "Le rez-de-chaussée s'éloigne sous toi : par rapport à lui, tu montes. Cherche ce qui monte avec toi.",
        },
      },
      {
        type: "cocher",
        consigne: "Un bateau descend la rivière. Un marin dort dans sa cabine. Coche tout ce par rapport à quoi le marin est en mouvement.",
        elements: [
          { id: "a", texte: "Son lit" },
          { id: "b", texte: "Un arbre sur la berge" },
          { id: "c", texte: "Le mât du bateau" },
          { id: "d", texte: "Un pêcheur assis sur la berge" },
          { id: "e", texte: "Un pont au-dessus de la rivière" },
        ],
        bonnes: ["b", "d", "e"],
        reussi: "Oui. Le marin dort sans bouger par rapport au bateau, donc par rapport à son lit et au mât. Mais le bateau l'emporte : il bouge par rapport à l'arbre, au pêcheur et au pont.",
        rate: "Pas tout à fait. Sépare ce qui voyage avec le bateau de ce qui reste au bord de la rivière.",
      },
      {
        type: "choix",
        consigne: "Tu es dans un train, en gare. Par la fenêtre, tu ne vois que le train voisin, qui glisse doucement vers l'arrière. Sans regarder le quai, que peux-tu affirmer ?",
        reponses: [
          { id: "a", texte: "Mon train vient de partir" },
          { id: "b", texte: "L'un des trains bouge par rapport à l'autre, c'est tout" },
          { id: "c", texte: "C'est le train voisin qui part" },
        ],
        bonne: "b",
        relectures: {
          a: "Peut-être. Mais si c'était le train voisin qui partait dans l'autre sens, tu verrais exactement la même chose. Pour dire lequel roule, il faut un autre repère : le quai.",
          b: "Oui. Par cette fenêtre, on voit seulement qu'un train bouge par rapport à l'autre. Pour savoir lequel roule par rapport à la gare, il faut regarder le quai.",
          c: "Peut-être. Mais si c'était ton train qui partait vers l'avant, tu verrais exactement la même chose. Pour dire lequel roule, il faut un autre repère : le quai.",
        },
      },
    ],
    mots: [
      { mot: "Le mouvement est relatif", texte: "Un objet bouge toujours par rapport à un autre. Dire « il bouge » tout court n'a pas de sens." },
      { mot: "Le référentiel", texte: "L'objet qu'on choisit pour dire si ça bouge : le train, le quai, la Terre. C'est le nom que lui donnent les physiciens." },
      { mot: "Immobile et en mouvement", texte: "On peut être les deux à la fois. Le voyageur assis est immobile par rapport au train, et en mouvement par rapport au quai." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chute2: {
    accroche: [
      "Deux billes roulent sur une table, une rouge et une bleue. Un appareil garde une image tous les dixièmes de seconde.",
      "On réunit toutes les images sur une seule photo : chaque bille y apparaît plusieurs fois.",
      "Laquelle des deux roule le plus vite ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 124],
      alt: "Deux rangées de cinq points. Les points de la bille rouge sont serrés. Ceux de la bille bleue sont trois fois plus écartés.",
      svg: `<text class="gras rouge" x="22" y="24">bille rouge</text>
        ${trace([30, 50, 70, 90, 110], 44, "rouge")}
        <text class="gras bleu" x="22" y="78">bille bleue</text>
        ${trace([30, 90, 150, 210, 270], 98, "bleu")}`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "La rouge : ses images se suivent de près" },
        { id: "b", texte: "La bleue : ses images sont loin les unes des autres" },
        { id: "c", texte: "Impossible à dire sans chronomètre" },
      ],
      bonne: "b",
      relectures: {
        a: "Des images serrées donnent une impression de rafale. Mais le temps entre deux images est le même pour les deux billes : si la rouge a peu avancé, c'est qu'elle est lente. La plus rapide est la bleue.",
        b: "Gagné. Entre deux images, il s'écoule toujours le même temps. Celle qui avance le plus pendant ce temps est la plus rapide : la bleue.",
        c: "Le chronomètre est déjà dans la photo : entre deux images, il s'écoule toujours un dixième de seconde. Il reste à comparer les écarts. La plus rapide est la bleue.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer la rouge",
        figure: { type: "droite", de: 0, a: 24, pas: 2, marques: [0, 2, 4, 6, 8].map((x) => ({ x, classe: "rouge" })), alt: "Une règle graduée en centimètres, de 0 à 24. La bille rouge est en 0, 2, 4, 6 et 8." },
        texte: "On pose une règle le long de la photo. Entre deux images, la bille rouge avance de 2 cm, à chaque fois.",
      },
      {
        bouton: "Mesurer la bleue",
        figure: { type: "droite", de: 0, a: 24, pas: 2, marques: [0, 6, 12, 18, 24].map((x) => ({ x, classe: "bleu" })), alt: "La même règle. La bille bleue est en 0, 6, 12, 18 et 24." },
        texte: "Entre deux images, la bleue avance de 6 cm. Dans le même temps, elle fait trois fois plus de chemin que la rouge : elle va trois fois plus vite.",
      },
      {
        bouton: "Regarder une bille qui ralentit",
        figure: { type: "droite", de: 0, a: 24, pas: 2, marques: [0, 8, 14, 18, 20].map((x) => ({ x, classe: "vert" })), alt: "La même règle. Une bille verte est en 0, 8, 14, 18 et 20 : ses écarts rapetissent." },
        texte: "Cette bille verte ralentit : ses écarts valent 8 cm, puis 6, puis 4, puis 2. Des positions écartées : elle va vite. Des positions serrées : elle va lentement. L'écart mesure la vitesse.",
      },
    ],
    aRefaire: "Dehors, demande à quelqu'un de taper dans ses mains à un rythme bien régulier. À chaque tape, trace un trait de craie là où tu es. Fais-le en marchant, puis en courant, et compare les écarts.",
    defis: [
      {
        type: "choix",
        consigne: "Trois voitures-jouets, A, B et C, sont photographiées de la même façon, à intervalles réguliers. Laquelle roule le plus lentement ?",
        figure: {
          type: "dessin",
          vue: [300, 120],
          alt: "Trois rangées de cinq points. Rangée A : des écarts moyens. Rangée B : des points très serrés. Rangée C : des points très écartés.",
          svg: `<text class="gras" x="14" y="29">A</text>
            ${trace([44, 74, 104, 134, 164], 24, "p", 5)}
            <text class="gras" x="14" y="65">B</text>
            ${trace([44, 56, 68, 80, 92], 60, "p", 5)}
            <text class="gras" x="14" y="101">C</text>
            ${trace([44, 99, 154, 209, 264], 96, "p", 5)}`,
        },
        reponses: [{ id: "a", texte: "La voiture A" }, { id: "b", texte: "La voiture B" }, { id: "c", texte: "La voiture C" }],
        bonne: "b",
        relectures: {
          a: "A avance moins que C entre deux images, mais plus que B. La plus lente est celle dont les positions sont les plus serrées.",
          b: "Oui. Les positions de B sont les plus serrées : entre deux images, elle avance à peine. C'est la plus lente.",
          c: "C a les positions les plus écartées : entre deux images, c'est elle qui avance le plus. C'est la plus rapide, pas la plus lente.",
        },
      },
      {
        type: "nombre",
        consigne: "Sur une photo, une bille avance de 4 cm entre deux images. Une autre bille, filmée par le même appareil, va deux fois plus vite. De combien de centimètres avance-t-elle entre deux images ?",
        attendu: 8,
        unite: "cm",
        reussi: "Oui : deux fois plus vite, c'est deux fois plus de chemin dans le même temps. 2 × 4 = 8 cm.",
        rate: "Le temps entre deux images ne change pas. Une bille deux fois plus rapide fait, pendant ce temps, deux fois plus de chemin.",
        indices: {
          "2": "Tu as divisé par 2 : c'est l'écart d'une bille deux fois plus lente. Plus vite, c'est un écart plus grand.",
          "6": "Tu as ajouté 2. Deux fois plus vite, ce n'est pas 2 cm de plus : l'écart est multiplié par 2.",
        },
      },
      {
        type: "choix",
        consigne: "Le même appareil photographie deux billes. La verte laisse 9 points, écartés de 1 cm. La jaune laisse 3 points, écartés de 4 cm. Laquelle va le plus vite ?",
        figure: {
          type: "dessin",
          vue: [320, 112],
          alt: "Deux rangées de même longueur. La bille verte : neuf points serrés. La bille jaune : trois points très écartés, le premier et le dernier alignés avec ceux de la verte.",
          svg: `<text class="gras" x="32" y="20">bille verte : 9 points</text>
            ${trace([40, 70, 100, 130, 160, 190, 220, 250, 280], 38, "vert", 6)}
            <text class="gras" x="32" y="74">bille jaune : 3 points</text>
            ${trace([40, 160, 280], 92, "jaune", 6)}`,
        },
        reponses: [
          { id: "a", texte: "La verte : elle a laissé plus de points" },
          { id: "b", texte: "Aucune : les deux traces ont la même longueur" },
          { id: "c", texte: "La jaune : ses points sont plus écartés" },
        ],
        bonne: "c",
        relectures: {
          a: "Plus de points, cela veut seulement dire qu'on l'a photographiée plus longtemps. Regarde l'écart entre deux points voisins : 1 cm pour la verte, 4 cm pour la jaune.",
          b: "Même longueur, oui : 8 cm. Mais la jaune les parcourt en 2 intervalles, et la verte en 8. Ce n'est pas la longueur de la trace qui compte, c'est l'écart entre deux points.",
          c: "Oui. Entre deux images, la jaune avance de 4 cm et la verte de 1 cm seulement. Le nombre de points ne dit rien de la vitesse : c'est l'écart qui compte.",
        },
      },
    ],
    mots: [
      { mot: "La chronophotographie", texte: "Plusieurs images d'un même mouvement, prises à intervalles réguliers et réunies sur une seule photo." },
      { mot: "L'écart", texte: "Le chemin parcouru entre deux images. Un objet lent laisse des positions serrées, un objet rapide des positions écartées." },
      { mot: "La vitesse", texte: "Le chemin parcouru pendant un temps donné. Le temps entre deux images est toujours le même : l'écart mesure donc la vitesse." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chute3: {
    accroche: [
      "Sur Terre, quand on lâche ensemble un marteau et une plume, le marteau arrive le premier.",
      "Un astronaute refait l'expérience sur la Lune, où il n'y a pas d'air. Il lâche les deux en même temps, de la même hauteur.",
      "Qui touche le sol en premier ?",
    ],
    figure: chute(
      "gris",
      "sur la Lune, sans air",
      `${marteau(100, 40)}${plume(200, 40)}
      <line class="d" x1="50" y1="68" x2="250" y2="68"/>
      <text class="petit doux" x="150" y="84" text-anchor="middle">même hauteur</text>
      <text class="gras rouge" x="100" y="128" text-anchor="middle">?</text>
      <text class="gras rouge" x="200" y="128" text-anchor="middle">?</text>`,
      "Sur le sol gris de la Lune, un marteau et une plume sont tenus à la même hauteur, prêts à être lâchés.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Les deux en même temps" },
        { id: "b", texte: "Le marteau : il est plus lourd" },
        { id: "c", texte: "Aucun des deux : sur la Lune, tout flotte" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Sans air pour retenir la plume, le marteau et la plume tombent côte à côte et touchent le sol ensemble.",
        b: "Sur Terre, le marteau gagne, c'est vrai. Mais ce n'est pas son poids qui le fait gagner : c'est l'air, qui retient la plume. Sur la Lune, sans air, les deux arrivent ensemble.",
        c: "Sur la Lune, rien ne flotte : les objets tombent, plus doucement que sur Terre, mais ils tombent. Et sans air pour retenir la plume, elle arrive en même temps que le marteau.",
      },
    },
    gestes: [
      {
        bouton: "Lâcher sur Terre",
        figure: chute(
          "vert",
          "sur Terre, dans l'air",
          `${marteau(100, 22, 0.3)}${marteau(100, 71, 0.5)}${marteau(100, 132)}
          ${plume(200, 22, 0.3)}<path class="d" d="M200 42q12 8 0 16q-12 8 0 16"/>${plume(200, 94)}`,
          "Sur Terre : le marteau est déjà au sol. La plume, elle, est encore en l'air, à mi-hauteur.",
        ),
        texte: "Sur Terre, l'air freine tout ce qui tombe. Il gêne beaucoup la plume, légère et large, et presque pas le marteau. Quand le marteau touche le sol, la plume est encore en l'air.",
      },
      {
        bouton: "Lâcher sur la Lune",
        figure: chute(
          "gris",
          "sur la Lune, sans air",
          `${marteau(100, 22, 0.3)}${marteau(100, 71, 0.5)}${marteau(100, 132)}
          ${plume(200, 22, 0.3)}${plume(200, 71, 0.5)}${plume(200, 132)}`,
          "Sur la Lune : image après image, le marteau et la plume sont à la même hauteur. Ils sont posés sur le sol au même moment.",
        ),
        texte: "Sur la Lune, pas d'air pour retenir la plume. Image après image, le marteau et la plume restent à la même hauteur, et ils touchent le sol ensemble. L'expérience a été faite pour de vrai, sur la Lune, en 1971.",
      },
    ],
    aRefaire: "Pose une petite feuille de papier bien à plat sur un gros livre, sans qu'elle dépasse. Lâche le livre à plat au-dessus d'un lit. La feuille le suit sans traîner : le livre lui ouvre le chemin dans l'air.",
    defis: [
      {
        type: "choix",
        consigne: "Deux feuilles de papier identiques. Tu en froisses une en boule bien serrée. Lâchées ensemble de la même hauteur, dans ta chambre, la boule arrive la première. Pourquoi ?",
        reponses: [
          { id: "a", texte: "La boule est devenue plus lourde" },
          { id: "b", texte: "L'air freine moins la boule que la feuille à plat" },
          { id: "c", texte: "La boule est plus dure" },
        ],
        bonne: "b",
        relectures: {
          a: "Froisser une feuille ne lui ajoute rien : elle pèse exactement pareil. Ce qui a changé, c'est sa forme, donc la prise qu'elle offre à l'air.",
          b: "Oui. Les deux feuilles pèsent pareil. La feuille à plat offre une grande surface à l'air, qui la retient. La boule, toute ramassée, passe presque sans être freinée.",
          c: "Dure ou molle, cela ne change pas la chute. Ce qui a changé, c'est la forme : la boule offre beaucoup moins de prise à l'air que la feuille à plat.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "Sans air, une plume tombe comme une pierre" },
          { id: "b", texte: "Sur la Lune, un objet lâché reste en l'air" },
          { id: "c", texte: "Sur Terre, c'est l'air qui retient la plume" },
          { id: "d", texte: "Sans air, le plus lourd arrive toujours le premier" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Sans air, tout tombe à la même vitesse, lourd ou léger. Et sur la Lune, les objets tombent bel et bien : rien n'y reste en l'air.",
        rate: "Pas tout à fait. Repense au marteau et à la plume sur la Lune : ils tombent tous les deux, et aucun ne gagne.",
      },
      {
        type: "choix",
        consigne: "Dans le sable, tu lâches ensemble, de la hauteur de tes genoux, une boule de pétanque et une balle de tennis. La boule est plus de dix fois plus lourde. Qui arrive en premier ?",
        reponses: [
          { id: "a", texte: "La boule de pétanque, bien avant la balle" },
          { id: "b", texte: "La balle de tennis, plus légère" },
          { id: "c", texte: "Les deux ensemble, ou presque" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est ce que tout le monde attend, et ce n'est pas ce qu'on voit. Sur une si petite chute, l'air n'a pas le temps de freiner la balle : elles arrivent ensemble. Dix fois plus lourd ne veut pas dire dix fois plus vite.",
          b: "Plus léger ne veut pas dire plus rapide. Sur une si petite chute, l'air ne freine presque ni l'une ni l'autre : elles arrivent ensemble.",
          c: "Oui. Ce n'est pas le poids qui décide de la vitesse de chute. Sur une si petite hauteur, l'air ne freine presque ni la boule ni la balle : elles touchent le sable ensemble.",
        },
      },
    ],
    mots: [
      { mot: "La résistance de l'air", texte: "L'air freine tout ce qui le traverse. Il gêne beaucoup un objet léger et large, comme une plume, et très peu un objet lourd et ramassé." },
      { mot: "Le vide", texte: "Un endroit sans air. À la surface de la Lune, c'est le vide." },
      { mot: "La chute libre", texte: "Une chute que rien ne freine. Sans air, tout tombe à la même vitesse : sur la Lune, en 1971, un marteau et une plume lâchés ensemble touchent le sol ensemble." },
    ],
  },
};
