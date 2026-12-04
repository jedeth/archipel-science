/*
  ÎLE « LE CIEL » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ===================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    ciel1 « L'ombre du bâton »            : mesurer la Terre avec une ombre ;
    ciel2 « Le croissant »                : reconnaître les phases de la Lune ;
    ciel3 « La Terre penchée »            : expliquer les saisons ;
    ciel4 « Le petit pois et le ballon »  : se représenter les tailles et les distances.

  Le fil de l'île : le ciel se comprend avec des objets de tous les jours. Un bâton, une
  balle et une lampe de poche, un ballon et un petit pois. On regarde les ombres et la Lune,
  JAMAIS le Soleil.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// La Terre vue de loin : un morceau de sa surface ronde, les deux bâtons, les rayons du Soleil.
// Le bâton du nord est tourné de 7,2° par rapport à celui du sud (le dessin est juste).
//   angle : true pour colorier l'angle entre le bâton du nord et le rayon qui passe par sa pointe.
function terreDeLoin(angle, alt) {
  return {
    type: "dessin",
    vue: [320, 220],
    alt,
    svg: `
      <path class="q" d="M20 176.8A600 600 0 0 1 300 200.9L300 212L20 212Z"/>
      <line class="d" x1="40" y1="26" x2="40" y2="174"/>
      <line class="d" x1="110" y1="26" x2="110" y2="98"/>
      <line class="d" x1="194" y1="26" x2="194" y2="175"/>
      <line class="d" x1="270" y1="26" x2="270" y2="190"/>
      ${angle ? '<polygon class="rouge" opacity="0.7" points="194,105.3 185.2,174.7 194,175.9"/>' : ""}
      <line class="t epais" x1="110" y1="170" x2="110" y2="100"/>
      <line class="t epais" x1="185.2" y1="174.7" x2="194" y2="105.3"/>
      <line class="t t-rouge epais" x1="186" y1="176.4" x2="195" y2="177.6"/>
      <text class="petit doux" x="124" y="18">les rayons du Soleil</text>
      <text class="petit" x="100" y="198" text-anchor="middle">ville du sud</text>
      <text class="petit" x="208" y="202" text-anchor="middle">ville du nord</text>
      ${angle ? '<text class="gras rouge" x="202" y="146">7,2°</text>' : ""}`,
  };
}

// Une Lune : sa partie éclairée en jaune, le reste en gris.
//   k    : la part visible du côté éclairé. −0,75 : un fin croissant ; 0 : un demi-disque ;
//          1 : la pleine Lune ; null : rien d'éclairé (la nouvelle Lune).
//   cote : 1 si la lumière vient de la droite, −1 si elle vient de la gauche.
//   fond : false pour ne pas dessiner la partie sombre (sur un ciel de nuit, on ne la voit pas).
function lune(cx, cy, r, k, cote = 1, fond = true) {
  const sombre = fond ? `<circle class="gris" cx="${cx}" cy="${cy}" r="${r}"/>` : "";
  if (k === null) return sombre;
  if (k >= 1) return `<circle class="jaune" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const dehors = cote > 0 ? 1 : 0;
  const bord = `M${cx} ${cy - r}A${r} ${r} 0 0 ${dehors} ${cx} ${cy + r}`;
  if (k === 0) return sombre + `<path class="jaune" d="${bord}Z"/>`;
  const dedans = k > 0 ? dehors : 1 - dehors;
  const rx = Math.round(Math.abs(k) * r * 10) / 10;
  return sombre + `<path class="jaune" d="${bord}A${rx} ${r} 0 0 ${dedans} ${cx} ${cy - r}Z"/>`;
}

// La Terre penchée, vue de côté : son axe incliné de 23°, sa moitié dans la nuit, et « nous »
// (un point rouge dans la moitié nord, à midi).
//   cote : 1 si le Soleil est à droite de la Terre (juin), −1 s'il est à gauche (décembre).
function terrePenchee(cx, cy, cote) {
  const nuit = cote > 0 ? 0 : 1;
  const [nx, ny] = cote > 0 ? [cx + 27.4, cy - 12.2] : [cx - 10.3, cy - 28.2];
  return `
      <circle class="eau" cx="${cx}" cy="${cy}" r="30"/>
      <path class="e" opacity="0.3" d="M${cx} ${cy - 30}A30 30 0 0 ${nuit} ${cx} ${cy + 30}Z"/>
      <line class="t fin" x1="${cx - 27.6}" y1="${cy - 11.7}" x2="${cx + 27.6}" y2="${cy + 11.7}"/>
      <line class="t" x1="${cx - 16.4}" y1="${cy + 38.7}" x2="${cx + 16.4}" y2="${cy - 38.7}"/>
      <circle class="rouge" cx="${nx}" cy="${ny}" r="4"/>
      <text class="petit" x="${cx + 20}" y="${cy - 38}">Nord</text>`;
}

// Le Soleil au milieu, la Terre en juin à gauche et, si on le demande, en décembre à droite.
function saisons(decembre, alt) {
  return {
    type: "dessin",
    vue: [340, 180],
    alt,
    svg: `
      <circle class="jaune" cx="170" cy="88" r="18"/>
      <text class="petit" x="170" y="122" text-anchor="middle">Soleil</text>
      ${terrePenchee(58, 88, 1)}
      <text class="petit rouge" x="93" y="73">nous</text>
      <text class="gras" x="58" y="150" text-anchor="middle">juin</text>
      <text class="petit" x="58" y="166" text-anchor="middle">l'été chez nous</text>
      ${decembre ? terrePenchee(282, 88, -1) + `
      <text class="petit rouge" x="264" y="56" text-anchor="end">nous</text>
      <text class="gras" x="282" y="150" text-anchor="middle">décembre</text>
      <text class="petit" x="282" y="166" text-anchor="middle">l'hiver chez nous</text>` : ""}`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  ciel1: {
    accroche: [
      "Deux villes sont à 800 km l'une de l'autre, l'une au sud, l'autre au nord. Dans chacune, on plante un bâton bien droit.",
      "Un jour, à midi, le bâton du sud n'a aucune ombre : le Soleil est juste au-dessus de lui.",
      "Au même moment, le bâton du nord a une petite ombre.",
      "Pourquoi les deux bâtons n'ont-ils pas la même ombre ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 172],
      alt: "Deux bâtons plantés droit. À gauche, dans la ville du sud, les rayons du Soleil tombent tout droit : pas d'ombre. À droite, dans la ville du nord, ils arrivent un peu de biais : une petite ombre.",
      svg: `
        <text class="petit doux" x="160" y="14" text-anchor="middle">les rayons du Soleil</text>
        <line class="d" x1="48" y1="24" x2="48" y2="130"/>
        <line class="d" x1="80" y1="24" x2="80" y2="50"/>
        <line class="d" x1="112" y1="24" x2="112" y2="130"/>
        <line class="d" x1="204.6" y1="24" x2="218" y2="130"/>
        <line class="d" x1="236.7" y1="24" x2="250.1" y2="130"/>
        <line class="d" x1="268.6" y1="24" x2="282" y2="130"/>
        <line class="t epais" x1="20" y1="130" x2="140" y2="130"/>
        <line class="t epais" x1="180" y1="130" x2="300" y2="130"/>
        <rect class="p" x="77" y="50" width="6" height="80"/>
        <rect class="p" x="237" y="50" width="6" height="80"/>
        <line class="t t-rouge epais" x1="244" y1="130" x2="251" y2="130"/>
        <text class="gras" x="80" y="150" text-anchor="middle">ville du sud</text>
        <text class="petit doux" x="80" y="164" text-anchor="middle">pas d'ombre</text>
        <text class="gras" x="240" y="150" text-anchor="middle">ville du nord</text>
        <text class="petit rouge" x="240" y="164" text-anchor="middle">une petite ombre</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le Soleil est plus près de la ville du sud" },
        { id: "b", texte: "La Terre est ronde : les bâtons ne pointent pas pareil" },
        { id: "c", texte: "Le Soleil brille moins fort dans la ville du nord" },
      ],
      bonne: "b",
      relectures: {
        a: "Le Soleil est si loin que 800 km de plus ou de moins ne changent rien : ses rayons arrivent tous dans la même direction. C'est la Terre qui est ronde : les deux bâtons ne pointent pas du même côté.",
        b: "Gagné. La Terre est ronde : « bien droit » ne veut pas dire la même direction dans les deux villes. Le bâton du sud vise le Soleil, celui du nord est un peu tourné.",
        c: "La lumière est aussi vive dans les deux villes. Une ombre ne dépend pas de la force de la lumière, mais de la direction d'où elle arrive par rapport au bâton.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la Terre de loin",
        figure: terreDeLoin(false, "Un morceau de la Terre ronde. Les rayons du Soleil arrivent tous dans la même direction. Le bâton du sud est dans leur direction. Celui du nord est un peu tourné : il a une ombre."),
        texte: "Les rayons du Soleil arrivent tous dans la même direction. Mais la Terre est ronde : le bâton du sud pointe droit vers le Soleil, celui du nord est un peu tourné. C'est pour cela qu'il a une ombre.",
      },
      {
        bouton: "Mesurer l'angle",
        figure: terreDeLoin(true, "Le même dessin. L'angle entre le bâton du nord et le rayon qui passe par sa pointe est colorié en rouge : il mesure 7,2 degrés."),
        texte: "Entre le bâton du nord et les rayons, on mesure un angle de 7,2°. Un tour complet fait 360°, et 360 ÷ 7,2 = 50. Cet angle est donc un cinquantième de tour.",
      },
      {
        bouton: "Faire le tour de la Terre",
        figure: {
          type: "dessin",
          vue: [300, 226],
          alt: "La Terre entière, un disque. Depuis son centre, une part très fine, de 7,2 degrés, rejoint les deux villes, écartées de 800 km. Il faut 50 parts pareilles pour faire le tour.",
          svg: `
            <circle class="q" cx="150" cy="126" r="88"/>
            <polygon class="rouge" points="150,126 150,38 161,38.7"/>
            <circle class="e" cx="150" cy="126" r="2.5"/>
            <text class="gras rouge" x="156" y="26" text-anchor="middle">800 km</text>
            <text class="petit rouge" x="162" y="112">7,2°</text>
            <text class="gras" x="150" y="160" text-anchor="middle">50 parts pareilles</text>
            <text class="petit doux" x="150" y="178" text-anchor="middle">pour faire le tour</text>`,
        },
        texte: "Vu du centre de la Terre, les deux villes sont écartées du même angle : un cinquantième de tour. Or elles sont à 800 km l'une de l'autre. Le tour entier vaut donc 50 × 800 = 40 000 km.",
      },
    ],
    aRefaire: "Un jour de soleil, plante un crayon dans de la pâte à modeler, sur une feuille posée dehors. Trace son ombre toutes les heures : elle tourne et change de longueur. Regarde l'ombre, jamais le Soleil : il abîme les yeux.",
    defis: [
      {
        type: "choix",
        consigne: "Un tour complet fait 360°. Quelle part du tour représente un angle de 36° ?",
        reponses: [
          { id: "a", texte: "Un dixième de tour" },
          { id: "b", texte: "Un sixième de tour" },
          { id: "c", texte: "Un trente-sixième de tour" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : 36° tient 10 fois dans 360°. C'est un dixième de tour.",
          b: "Un sixième de tour, ce serait 60°, car 6 × 60 = 360. Cherche combien de fois 36 tient dans 360.",
          c: "36, c'est le nombre de degrés, pas le nombre de parts. Cherche combien de fois 36 tient dans 360.",
        },
      },
      {
        type: "nombre",
        consigne: "Sur une petite planète, on refait l'expérience. L'ombre fait un angle de 36°, soit un dixième de tour. Les deux bâtons sont à 300 km l'un de l'autre. Combien mesure le tour de cette planète ?",
        attendu: 3000,
        unite: "km",
        reussi: "Oui : les 300 km sont un dixième du tour. Le tour entier vaut 10 × 300 = 3 000 km.",
        rate: "Les 300 km entre les bâtons sont une part du tour. Combien de parts pareilles faut-il pour le tour entier ?",
        indices: {
          "30": "Tu as divisé par 10. Mais les 300 km ne sont qu'une part : le tour entier est 10 fois plus long.",
          "10800": "Tu as multiplié par 36, le nombre de degrés. Ce qui compte, c'est le nombre de parts dans un tour : 10.",
        },
      },
      {
        type: "choix",
        consigne: "Sur une autre planète, les deux bâtons sont aussi à 800 km l'un de l'autre. Mais l'angle de l'ombre est deux fois plus grand que sur la Terre : 14,4°. Comment est cette planète ?",
        reponses: [
          { id: "a", texte: "Deux fois plus grande que la Terre" },
          { id: "b", texte: "De la même taille que la Terre" },
          { id: "c", texte: "Deux fois plus petite : son tour vaut 20 000 km" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est le piège. Un angle plus grand veut dire que le sol se courbe plus vite sous tes pas : la planète est plus petite. 14,4° tient 25 fois dans 360°, et 25 × 800 = 20 000 km.",
          b: "L'angle a changé, donc la planète aussi. 14,4° tient 25 fois dans un tour : son tour vaut 25 × 800 = 20 000 km, la moitié de celui de la Terre.",
          c: "Oui. 14,4° tient 25 fois dans 360°, et 25 × 800 = 20 000 km. Plus l'angle est grand pour une même distance, plus la planète est petite.",
        },
      },
    ],
    mots: [
      { mot: "Un cinquantième de tour", texte: "7,2° tient 50 fois dans un tour complet de 360°. Les deux villes sont donc séparées par un cinquantième du tour de la Terre." },
      { mot: "Le tour de la Terre", texte: "Les deux villes sont à 800 km l'une de l'autre : le tour de la Terre vaut 50 × 800 = 40 000 km. Une ombre et une distance suffisent pour le mesurer." },
      { mot: "Des rayons parallèles", texte: "Le Soleil est si loin que ses rayons arrivent tous dans la même direction. Si deux bâtons bien droits n'ont pas la même ombre, c'est que le sol est courbe." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel2: {
    accroche: [
      "Ce soir, la Lune est un fin croissant.",
      "Quatre soirs plus tard, c'est un demi-disque. Encore une semaine, et la voilà toute ronde.",
      "Que lui arrive-t-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 140],
      alt: "Trois Lunes dans un ciel de nuit : un fin croissant ce soir, un demi-disque quatre soirs après, un disque tout rond sept soirs plus tard.",
      svg: `
        <rect class="e" x="10" y="8" width="300" height="100" rx="10"/>
        ${lune(65, 58, 30, -0.75, 1, false)}
        ${lune(160, 58, 30, 0, 1, false)}
        ${lune(255, 58, 30, 1, 1, false)}
        <text x="65" y="128" text-anchor="middle">ce soir</text>
        <text x="160" y="128" text-anchor="middle">4 soirs après</text>
        <text x="255" y="128" text-anchor="middle">7 soirs de plus</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Elle reste ronde : on voit plus ou moins son côté éclairé" },
        { id: "b", texte: "L'ombre de la Terre cache un morceau de la Lune" },
        { id: "c", texte: "La Lune grandit puis rapetisse, comme un ballon" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. La Lune reste une boule. Le Soleil en éclaire toujours une moitié, et nous voyons plus ou moins cette moitié selon les soirs.",
        b: "L'ombre de la Terre ne touche la Lune que rarement, pendant une éclipse. Les autres soirs, ce qui manque est simplement la partie de la Lune que le Soleil n'éclaire pas.",
        c: "On dirait bien qu'elle grandit. Mais la Lune est une boule de roche : elle garde toujours la même taille. Ce qui change, c'est la part éclairée que nous voyons.",
      },
    },
    gestes: [
      {
        bouton: "Éclairer une balle",
        figure: {
          type: "dessin",
          vue: [300, 140],
          alt: "Une lampe de poche éclaire une balle. La moitié de la balle tournée vers la lampe est éclairée, l'autre moitié est sombre.",
          svg: `
            <rect class="gris" x="20" y="58" width="50" height="24" rx="4"/>
            <polygon class="c" points="70,58 90,46 90,94 70,82"/>
            <line class="d" x1="98" y1="54" x2="172" y2="44"/>
            <line class="d" x1="98" y1="70" x2="172" y2="70"/>
            <line class="d" x1="98" y1="86" x2="172" y2="96"/>
            ${lune(218, 70, 34, 0, -1)}
            <text class="petit" x="212" y="126" text-anchor="end">côté éclairé</text>
            <text class="petit doux" x="224" y="126">côté sombre</text>`,
        },
        texte: "Dans une pièce sombre, une lampe de poche éclaire une balle. La moitié tournée vers la lampe est éclairée, l'autre reste dans le noir. Pour la Lune, c'est pareil : le Soleil en éclaire toujours une moitié.",
      },
      {
        bouton: "Faire tourner la Lune",
        figure: {
          type: "dessin",
          vue: [320, 236],
          alt: "Vue de dessus : la Lune à quatre endroits de son tour de la Terre, toujours à moitié éclairée, côté Soleil. En bas, ce qu'on voit de la Terre : rien, un demi-disque, un disque rond, un demi-disque.",
          svg: `
            <circle class="d" cx="140" cy="100" r="62"/>
            <circle class="jaune" cx="290" cy="100" r="18"/>
            <text class="petit" x="290" y="134" text-anchor="middle">Soleil</text>
            <circle class="bleu" cx="140" cy="100" r="13"/>
            <text class="petit" x="140" y="128" text-anchor="middle">Terre</text>
            ${lune(202, 100, 11, 0, 1)}
            ${lune(140, 38, 11, 0, 1)}
            ${lune(78, 100, 11, 0, 1)}
            ${lune(140, 162, 11, 0, 1)}
            <text class="gras" x="219" y="105">1</text>
            <text class="gras" x="157" y="36">2</text>
            <text class="gras" x="61" y="105" text-anchor="end">3</text>
            <text class="gras" x="157" y="174">4</text>
            <text class="petit doux" x="14" y="216">Vue de la Terre :</text>
            <text class="gras" x="116" y="217" text-anchor="end">1</text>
            ${lune(132, 212, 11, null)}
            <text class="gras" x="166" y="217" text-anchor="end">2</text>
            ${lune(182, 212, 11, 0, 1)}
            <text class="gras" x="216" y="217" text-anchor="end">3</text>
            ${lune(232, 212, 11, 1)}
            <text class="gras" x="266" y="217" text-anchor="end">4</text>
            ${lune(282, 212, 11, 0, -1)}`,
        },
        texte: "La Lune tourne autour de la Terre. En 1, sa moitié éclairée nous tourne le dos : on ne voit rien. En 2, on la voit de côté : un demi-disque. En 3, on la voit de face : la pleine Lune. Entre 1 et 2, on n'en voit qu'un croissant.",
      },
      {
        bouton: "Compter les jours",
        figure: {
          type: "tableau",
          entetes: ["Jour", "Ce qu'on voit"],
          lignes: [["0", "nouvelle Lune"], ["vers 7", "demi-disque"], ["vers 15", "pleine Lune"], ["vers 22", "demi-disque"], ["29 et demi", "nouvelle Lune"]],
          alt: "Un tableau : jour 0, nouvelle Lune ; vers le jour 7, demi-disque ; vers le jour 15, pleine Lune ; vers le jour 22, demi-disque ; au bout de 29 jours et demi, nouvelle Lune.",
        },
        texte: "D'une nouvelle Lune à la suivante, il s'écoule 29 jours et demi. La pleine Lune arrive au milieu, vers le quinzième jour. Puis la part éclairée diminue, et tout recommence.",
      },
    ],
    aRefaire: "Dans une pièce sombre, pose une lampe de poche allumée sur une table. Tiens une balle à bout de bras, un peu plus haut que ta tête, et tourne lentement sur toi-même. La balle passe du croissant au disque tout rond, comme la Lune.",
    defis: [
      {
        type: "ranger",
        consigne: "Range ces Lunes dans l'ordre où on les voit, en partant de la nouvelle Lune.",
        elements: [
          { id: "a", texte: "La pleine Lune, toute ronde" },
          { id: "b", texte: "Un fin croissant" },
          { id: "c", texte: "La nouvelle Lune, qu'on ne voit pas" },
          { id: "d", texte: "Un demi-disque" },
        ],
        ordre: ["c", "b", "d", "a"],
        reussi: "Oui : nouvelle Lune, croissant, demi-disque, pleine Lune. Ensuite la part éclairée diminue, jusqu'à la nouvelle Lune suivante.",
        rate: "Pas tout à fait. Pars de la Lune qu'on ne voit pas : chaque soir, la part éclairée grandit un peu, jusqu'à la Lune toute ronde.",
      },
      {
        type: "nombre",
        consigne: "Le cycle de la Lune dure 29 jours et demi. Combien de jours durent deux cycles, l'un après l'autre ?",
        attendu: 59,
        unite: "jours",
        reussi: "Oui : 29,5 + 29,5 = 59 jours. Les deux demi-journées font un jour entier.",
        rate: "Ajoute deux fois 29 jours et demi, sans oublier les deux demi-journées.",
        indices: {
          "58": "Tu as compté 29 jours par cycle. Il reste une demi-journée à chaque cycle : deux demi-journées en tout.",
          "60": "Tu as arrondi à 30 jours. Le cycle dure 29 jours et demi : un peu moins.",
        },
      },
      {
        type: "cocher",
        consigne: "Ce soir, tu vois un fin croissant de Lune. Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "La Lune est une boule, même quand on voit un croissant" },
          { id: "b", texte: "L'ombre de la Terre cache le reste de la Lune" },
          { id: "c", texte: "Le Soleil éclaire toujours une moitié de la Lune" },
          { id: "d", texte: "La Lune fabrique sa propre lumière" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. La Lune est toujours une boule à moitié éclairée par le Soleil. Elle ne fabrique pas de lumière, et l'ombre de la Terre n'y est pour rien.",
        rate: "Attention au piège. Repense à la balle et à la lampe : qui éclaire la balle, et quelle part de la balle est éclairée ?",
      },
    ],
    mots: [
      { mot: "Les phases de la Lune", texte: "Les formes que la Lune nous montre tour à tour : nouvelle Lune, croissant, demi-disque, pleine Lune. La Lune, elle, ne change pas de forme." },
      { mot: "La moitié éclairée", texte: "Le Soleil éclaire toujours une moitié de la Lune. De la Terre, on voit plus ou moins cette moitié, selon l'endroit où se trouve la Lune." },
      { mot: "Le cycle", texte: "D'une nouvelle Lune à la suivante, le cycle complet dure 29 jours et demi." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel3: {
    accroche: [
      "En juin, à midi, le Soleil monte haut dans le ciel et les journées sont longues.",
      "En décembre, il reste bas et la nuit tombe tôt.",
      "C'est pourtant le même Soleil.",
      "Pourquoi fait-il plus chaud en été qu'en hiver ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Une maison sur le sol. Dans le ciel, le Soleil de midi à deux hauteurs : très haut en juin, bas en décembre.",
      svg: `
        <line class="d" x1="150" y1="112" x2="188.6" y2="25.2"/>
        <line class="d" x1="150" y1="112" x2="239.3" y2="79.5"/>
        <line class="t epais" x1="16" y1="150" x2="304" y2="150"/>
        <rect class="c" x="132" y="126" width="36" height="24"/>
        <polygon class="p" points="126,126 150,108 174,126"/>
        <circle class="jaune" cx="188.6" cy="25.2" r="12"/>
        <circle class="jaune" cx="239.3" cy="79.5" r="12"/>
        <text class="gras" x="208" y="30">juin</text>
        <text class="gras" x="239" y="110" text-anchor="middle">décembre</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "La Terre est plus près du Soleil en été" },
        { id: "b", texte: "Le Soleil brille plus fort en été" },
        { id: "c", texte: "La Terre est penchée : en juin, le nord est mieux éclairé" },
      ],
      bonne: "c",
      relectures: {
        a: "Si c'était la distance, il ferait chaud partout sur la Terre en même temps. Or quand c'est l'été chez nous, c'est l'hiver dans la moitié sud. Ce qui compte, c'est de quel côté la Terre penche.",
        b: "Le Soleil brille de la même façon toute l'année. Ce qui change, c'est la façon dont la Terre se présente à lui : en juin, notre moitié penche vers le Soleil.",
        c: "Gagné. La Terre est penchée. En juin, la moitié nord penche vers le Soleil : il monte haut, les jours sont longs, il fait chaud.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la Terre en juin",
        figure: saisons(false, "Le Soleil, et la Terre à sa gauche. L'axe de la Terre est penché : le pôle Nord penche vers le Soleil. Un point rouge, nous, est dans la moitié nord, bien éclairée."),
        texte: "La Terre tourne sur elle-même autour d'un axe, qui va du pôle Sud au pôle Nord. Cet axe est penché de 23°. En juin, le nord penche vers le Soleil : chez nous, le Soleil monte haut et les journées sont longues. C'est l'été.",
      },
      {
        bouton: "Avancer de six mois",
        figure: saisons(true, "La Terre en juin à gauche du Soleil, et en décembre à droite. Son axe penche du même côté sur les deux dessins. En décembre, le pôle Nord penche à l'opposé du Soleil."),
        texte: "En décembre, la Terre est passée de l'autre côté du Soleil. Son axe garde la même direction toute l'année. Cette fois, le nord penche à l'opposé du Soleil : le Soleil reste bas, les jours sont courts. C'est l'hiver.",
      },
      {
        bouton: "Regarder la moitié sud",
        figure: {
          type: "tableau",
          entetes: ["Mois", "Moitié nord", "Moitié sud"],
          lignes: [["Juin", "été", "hiver"], ["Décembre", "hiver", "été"]],
          alt: "Un tableau : en juin, c'est l'été dans la moitié nord et l'hiver dans la moitié sud. En décembre, c'est l'inverse.",
        },
        texte: "Dans la moitié sud de la Terre, tout est inversé. Quand le nord penche vers le Soleil, le sud penche à l'opposé. Là-bas, décembre est un mois d'été.",
      },
    ],
    aRefaire: "Dans une pièce sombre, une lampe de poche posée sur une table joue le Soleil. Dessine un point sur une balle : c'est le pôle Nord. Penche la balle, puis fais-lui faire le tour de la lampe en gardant le point tourné vers le même mur.",
    defis: [
      {
        type: "choix",
        consigne: "L'Argentine est dans la moitié sud de la Terre. À quel moment y est-ce l'été ?",
        reponses: [
          { id: "a", texte: "En juillet, comme chez nous" },
          { id: "b", texte: "En janvier" },
          { id: "c", texte: "Jamais : il y fait toujours froid" },
        ],
        bonne: "b",
        relectures: {
          a: "En juillet, c'est le nord qui penche vers le Soleil. Le sud penche à l'opposé : en Argentine, c'est alors l'hiver.",
          b: "Oui. Autour de décembre et janvier, c'est la moitié sud qui penche vers le Soleil : c'est l'été en Argentine.",
          c: "Chaque moitié de la Terre a son été. Celui du sud arrive quand le sud penche vers le Soleil, six mois après le nôtre.",
        },
      },
      {
        type: "nombre",
        consigne: "En juin, le nord de la Terre penche vers le Soleil. Dans combien de mois penchera-t-il de nouveau vers le Soleil ?",
        attendu: 12,
        unite: "mois",
        reussi: "Oui : il faut que la Terre fasse un tour complet autour du Soleil. Cela prend un an, donc 12 mois.",
        rate: "Suis le voyage de la Terre : où est-elle six mois plus tard, et où doit-elle revenir ?",
        indices: {
          "6": "Dans six mois, la Terre sera de l'autre côté du Soleil : le nord penchera à l'opposé, ce sera décembre. Il faut finir le tour.",
          "365": "C'est le bon nombre de jours. Mais la question demande des mois.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tout ce qui est vrai chez nous, en juin.",
        elements: [
          { id: "a", texte: "À midi, le Soleil monte haut dans le ciel" },
          { id: "b", texte: "La Terre est au plus près du Soleil" },
          { id: "c", texte: "Les journées sont longues" },
          { id: "d", texte: "Le nord de la Terre penche vers le Soleil" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. L'été vient de la Terre penchée, pas de la distance : en juin, la Terre n'est pas plus près du Soleil.",
        rate: "Attention au piège. Si la distance faisait l'été, ce serait l'été partout sur la Terre en même temps. Est-ce le cas ?",
      },
    ],
    mots: [
      { mot: "L'axe de la Terre", texte: "La ligne qui traverse la Terre du pôle Sud au pôle Nord. La Terre tourne autour de lui comme une toupie. Il est penché de 23°." },
      { mot: "Les saisons", texte: "En juin, le nord penche vers le Soleil : c'est l'été chez nous. En décembre, c'est l'inverse : c'est l'hiver." },
      { mot: "La même direction", texte: "L'axe ne se redresse jamais : il garde la même direction toute l'année. C'est la Terre qui change de place autour du Soleil." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel4: {
    accroche: [
      "Dans les livres, le Soleil et les planètes tiennent sur une page, serrés les uns contre les autres.",
      "Fabriquons une vraie maquette. Dans la cour, un ballon d'un mètre de large joue le Soleil. À la même échelle, la Terre est un petit pois.",
      "À quelle distance du ballon faut-il poser le petit pois ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 200],
      alt: "Un très gros ballon jaune, le Soleil, et à côté un point minuscule, le petit pois, la Terre. Leurs tailles sont à la même échelle.",
      svg: `
        <circle class="jaune" cx="110" cy="100" r="90"/>
        <text class="gras" x="110" y="98" text-anchor="middle">le ballon</text>
        <text class="petit" x="110" y="114" text-anchor="middle">1 mètre de large</text>
        <circle class="e" cx="262" cy="100" r="1"/>
        <line class="t fin" x1="262" y1="105" x2="262" y2="114"/>
        <text class="gras" x="262" y="130" text-anchor="middle">le petit pois</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Tout près : à 1 mètre du ballon" },
        { id: "b", texte: "À un peu plus de 100 mètres" },
        { id: "c", texte: "À 10 mètres, de l'autre côté de la cour" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est ce que montrent les dessins des livres. Mais ils rapprochent tout pour tenir sur la page. À la vraie échelle, le petit pois est à 107 mètres du ballon.",
        b: "Gagné. Il faut marcher 107 mètres : à peu près la longueur d'un terrain de football.",
        c: "C'est déjà loin, mais il faut aller dix fois plus loin encore. Le petit pois se pose à 107 mètres du ballon.",
      },
    },
    gestes: [
      {
        bouton: "Poser le petit pois",
        figure: { type: "droite", de: 0, a: 120, pas: 10, etiquettes: 2, marques: [{ x: 0, texte: "ballon", classe: "jaune" }, { x: 107, texte: "petit pois", classe: "rouge" }], alt: "Une droite graduée en mètres, de 0 à 120. Le ballon est à 0, le petit pois à 107." },
        texte: "Il faut marcher 107 mètres, à peu près la longueur d'un terrain de football. Entre le ballon et le petit pois, il n'y a presque rien : du vide.",
      },
      {
        bouton: "Poser Jupiter",
        figure: { type: "droite", de: 0, a: 600, pas: 50, etiquettes: 2, marques: [{ x: 0, texte: "Soleil", classe: "jaune" }, { x: 107, texte: "Terre", classe: "rouge" }, { x: 560, texte: "Jupiter" }], alt: "Une droite graduée en mètres, de 0 à 600. Le Soleil est à 0, la Terre à 107, Jupiter à 560." },
        texte: "Jupiter, la plus grosse des planètes, est un pamplemousse. Il se pose à 560 mètres du ballon, plus de cinq fois plus loin que le petit pois. Et entre eux, toujours du vide.",
      },
    ],
    aRefaire: "Dehors, avec un adulte, compte 107 grands pas en ligne droite : ses grands pas font à peu près un mètre. Retourne-toi : c'est la distance entre le ballon d'un mètre et son petit pois.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche tout ce qui est vrai dans la maquette.",
        elements: [
          { id: "a", texte: "Le pamplemousse est plus loin du ballon que le petit pois" },
          { id: "b", texte: "Le petit pois touche presque le ballon" },
          { id: "c", texte: "Entre le ballon et le petit pois, il y a surtout du vide" },
          { id: "d", texte: "Le petit pois est plus gros que le pamplemousse" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Le petit pois est à 107 mètres du ballon, le pamplemousse à 560 mètres, et il n'y a presque rien entre eux.",
        rate: "Pas tout à fait. Rappelle-toi les deux distances : 107 mètres pour le petit pois, 560 mètres pour le pamplemousse.",
      },
      {
        type: "nombre",
        consigne: "On refait la maquette deux fois plus petite : le Soleil devient un ballon de 50 cm. À combien de mètres faut-il poser la Terre ?",
        attendu: 53.5,
        tolerance: 0.5,
        unite: "mètres",
        reussi: "Oui : 107 ÷ 2 = 53,5 mètres. Dans une maquette, les tailles et les distances rétrécissent ensemble.",
        rate: "Si le ballon est deux fois plus petit, que deviennent toutes les autres longueurs de la maquette ?",
        indices: {
          "214": "Tu as doublé la distance. La maquette est deux fois plus petite : toutes les longueurs sont divisées par 2.",
          "107": "Si le ballon rapetisse, toute la maquette rapetisse avec lui : les distances aussi.",
        },
      },
      {
        type: "choix",
        consigne: "Dans un livre, le Soleil est un disque d'un centimètre de large. Si le dessin gardait la bonne échelle, où serait la Terre ?",
        reponses: [
          { id: "a", texte: "À 2 centimètres du Soleil" },
          { id: "b", texte: "À une dizaine de centimètres" },
          { id: "c", texte: "À plus d'un mètre : en dehors du livre" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est ce que font les dessins, mais ce n'est pas la bonne échelle. La Terre est 107 fois plus loin que le Soleil n'est large : pour un Soleil de 1 cm, cela fait 107 cm.",
          b: "Encore trop près. La distance vaut 107 fois la largeur du Soleil : 107 × 1 cm = 107 cm, plus d'un mètre.",
          c: "Oui : 107 × 1 cm = 107 cm. La Terre tomberait en dehors du livre, et elle serait un point trop petit pour être vu.",
        },
      },
    ],
    mots: [
      { mot: "L'échelle", texte: "Dans une maquette, tout est réduit de la même façon : les tailles et les distances. Ici, un mètre de maquette vaut la largeur du Soleil." },
      { mot: "Le petit pois et le pamplemousse", texte: "Si le Soleil était un ballon d'un mètre, la Terre serait un petit pois à 107 mètres et Jupiter un pamplemousse à 560 mètres." },
      { mot: "Du vide", texte: "Entre le Soleil et les planètes, il n'y a presque rien. Le système solaire est surtout fait de vide." },
    ],
  },
};
