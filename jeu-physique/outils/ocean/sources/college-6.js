// Les cartes du collège, lot 6 : l'archipel du Mouvement (5 décembre 2026). Treize cartes, une par étape « C » des trois îles
// (l'île du ressort a ses épisodes à elle, hors océan). Quatre existaient au cran 1 (iles-physique.js) : réécrites en entier, elles
// remplacent l'ancienne. Kit de dessin du primaire (P). Quatre refs (Pirates des Caraïbes, Dragon Ball, Wall-E, Star Wars), règle d'OCEAN.md § 5.
const COLLEGE_6 = {};
{
  const fill = (k) => ` style="fill:${k}"`;
  // Les positions successives d'une bille qui tombe : une par battement, la distance grandit comme le carré du temps
  const strobo = (x, y0, u, n, cls = "f", dx = 0, r = 9) => Array.from({ length: n }, (_, k) => P.boule(r1(x + dx * k), r1(y0 + u * k * k), r, cls, k === n - 1 ? "" : ` style="opacity:${.45 + .55 * k / (n - 1)}"`)).join("");
  // La Terre vue de loin : un disque bleu, son reflet
  const terre = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#p-terre)" stroke="#141210" stroke-width="3"/>` + P.reflet(cx, cy, r);
  const lune = (cx, cy, r) => P.boule(cx, cy, r, "g") + `<circle cx="${cx - r * .3}" cy="${cy - r * .2}" r="${r1(r * .18)}" fill="#141210" opacity=".15"/><circle cx="${cx + r * .35}" cy="${cy + r * .3}" r="${r1(r * .12)}" fill="#141210" opacity=".15"/>`;
  // Une poulie : la roue, son axe
  const poulie = (cx, cy, r) => `<circle class="g" style="stroke-width:3" cx="${cx}" cy="${cy}" r="${r}"/><circle class="n" cx="${cx}" cy="${cy}" r="3"/>`;
  // Un sac de courses
  const sac = (x, y, w, h) => P.pave(x, y, w, h, "o", 5) + `<path class="e" style="stroke-width:3" d="M${x + w * .3} ${y}q${w * .2} -14 ${w * .4} 0"/>`;
  // Un bateau vu de côté, sa coque et son mât
  const bateau = (x, y, l) => `<path class="w"${fill("#c98f4e")} d="M${x} ${y}L${x + l * .12} ${y + 24}H${x + l * .88}L${x + l} ${y}Z"/>` + P.lum(`M${x} ${y}L${x + l * .12} ${y + 24}H${x + l * .88}L${x + l} ${y}Z`) +
    `<path class="e" style="stroke-width:4" d="M${x + l / 2} ${y}V${y - 96}"/><path class="w" d="M${x + l / 2 + 2} ${y - 92}L${x + l / 2 + 44} ${y - 40}H${x + l / 2 + 2}Z"/>`;
  // Une flèche noire dessinée en blanc ou en jaune, pour les fonds de nuit
  const flB = (x1, y1, x2, y2) => F.fl(x1, y1, x2, y2, true).replaceAll('class="e"', 'class="e" style="stroke:#fff"').replaceAll('class="n"', 'class="n" style="fill:#fff"');
  const flJ = (x1, y1, x2, y2) => F.fl(x1, y1, x2, y2).replaceAll('class="a"', 'class="a" style="stroke:#f2b705"').replaceAll('class="h"', 'class="h" style="fill:#f2b705;stroke:#f2b705"');
  // Un patin de frottement : un bloc tiré sur une surface
  const bloc = (x, y, w, h, cls = "f") => P.ombre(x + w / 2, y + h + 4, w / 2, 3) + P.pave(x, y, w, h, cls, 5);

  Object.assign(COLLEGE_6, {
    chute: [
      { t: "Un, trois, cinq, sept", c: "Lire la loi de la chute dans les écarts", v: "histoire",
        f: P.fond() + `<path class="e" d="M60 24V184"/>` + [0, 1, 4, 9, 16].map((d) => `<path class="t" d="M52 ${24 + 9 * d}H68"/>`).join("") + strobo(100, 24, 9, 5, "f", 0, 6) +
          [[1, 0, 1], [3, 1, 4], [5, 4, 9], [7, 9, 16]].map(([n, a, b]) => `<path class="d" d="M136 ${26 + 9 * a}V${22 + 9 * b}"/>` + T(154, (24 + 9 * a + 24 + 9 * b) / 2 + 6, n, "s")).join("") +
          T(246, 50, "1, 4, 9, 16") + T(246, 76, "depuis le départ", "s") + T(246, 112, "d = ½ g t²") + T(246, 140, "le carré", "s") + T(246, 160, "du temps", "s") + T(40, 36, "0", "s") + T(40, 176, "16", "s"),
        r: "En chute libre, la distance parcourue depuis le départ grandit comme le carré du temps : 1, 4, 9, 16… Entre deux battements, la bille fait donc 1, puis 3, puis 5, puis 7 longueurs : les nombres impairs. Près du sol, d = ½ g t² avec g ≈ 9,8 m/s² : 5 m la première seconde, 20 m au bout de deux.",
        p: "Galilée n'avait pas de chronomètre. Il pesait l'eau qui s'écoulait d'un seau percé pendant la descente. La loi de la chute a été trouvée avec un seau." },
      { t: "La pente qui ralentit le temps", c: "Retrouver la loi de la chute sur un plan incliné", v: "pince",
        f: P.fond() + P.ombre(150, 176, 120, 5) + `<path class="w"${fill("#c98f4e")} d="M24 164L256 64L256 78L24 178Z"/>` + P.lum("M24 164L256 64L256 78L24 178Z") + `<path class="g" d="M256 64V170H248"/>` +
          [0, 1, 4, 9].map((d, k) => { const f = d / 9; return P.boule(r1(246 - 222 * f), r1(52 + 100 * f), 9, "f", k === 3 ? "" : ` style="opacity:${.45 + .18 * k}"`); }).join("") +
          T(140, 36, "1, 4, 9 : même loi, au ralenti", "s") + T(80, 194, "une pente douce,", "s") + T(232, 194, "un bon chronomètre", "s"),
        r: "Sur un plan incliné, une bille roule avec la même loi que la chute, au ralenti : d = ½ a t², la distance grandit comme le carré du temps. Plus la pente est douce, plus a est petit, et plus on a le temps de mesurer. Galilée a trouvé la loi de la chute sans jamais voir un objet tomber vite.",
        p: "Galilée fait rouler une bille sur une pente douce pour que la chute soit assez lente à mesurer. Le temps ne ralentit pas. La bille, si. Ça suffit." },
      { t: "Le boulet et le mât", c: "Voir qu'avancer n'empêche pas de tomber", v: "question", ref: "Pirates des Caraïbes",
        f: P.fond("ciel") + `<rect x="0" y="150" width="320" height="50" fill="url(#p-eau)"/>` + bateau(40, 146, 140) + strobo(110, 54, 7, 4, "o", 22) + `<path class="d" d="M110 54Q140 62 176 117"/>` +
          F.fl(196, 170, 236, 170) + T(216, 190, "le bateau avance", "s W") + T(246, 60, "lâchée du mât", "s") + T(246, 80, "elle avance aussi", "s") + T(246, 118, "au pied", "s") + T(246, 138, "du mât", "s"),
        r: "Un objet lâché garde la vitesse horizontale qu'il avait : la chute s'ajoute au mouvement, elle ne le remplace pas. Du haut d'un mât qui avance, la balle tombe au pied du mât. Vue du quai, elle a suivi une courbe ; vue du bateau, une verticale. Les deux ont raison.",
        p: "Jack Sparrow lâche sa bouteille de rhum du haut du mât du Black Pearl, toutes voiles dehors : elle tombe au pied du mât, pas derrière. Et si le bateau freine brusquement pendant la chute, où tombe-t-elle ?" },
    ],
    pousser: [
      { t: "Les flèches", c: "Représenter une force et en additionner deux", v: "voix",
        f: P.fond() + P.ombre(100, 150, 44, 5) + P.pave(64, 96, 72, 50, "g", 6) + F.fl(136, 121, 206, 121) + F.fl(206, 121, 236, 76, true) + `<path class="d" d="M136 121L236 76"/>` +
          T(170, 142, "F₁", "s") + T(234, 100, "F₂", "s") + T(176, 86, "F₁ + F₂", "s") + T(60, 48, "1 N ≈", "s") + P.boule(96, 42, 10, "w", fill("#d1495b")) + `<path class="t" d="M96 32V24"/>` +
          T(246, 160, "bout à bout", "s") + T(246, 180, "comme des vecteurs", "s"),
        r: "Une force se dessine par une flèche : sa direction, son sens, et sa longueur pour l'intensité, en newtons (1 N, c'est à peu près le poids d'une pomme). Deux forces s'ajoutent bout à bout, comme des vecteurs. Deux forces égales et opposées s'annulent : l'objet est en équilibre.",
        p: "« Je suis une flèche. Ma longueur dit combien je pousse, ma direction dit où. Mets-en une autre à ma pointe : notre somme va de mon pied à sa pointe. Deux flèches opposées de même longueur : rien ne bouge, et pourtant ça tire. »" },
      { t: "Poids n'est pas masse", c: "Distinguer le poids et la masse", v: "pince", ref: "Dragon Ball",
        f: P.fond("nuit") + terre(80, 150, 70) + lune(240, 160, 34) + P.pave(56, 54, 50, 26, "o", 4) + T(81, 72, "60 kg", "s") + flB(116, 54, 116, 94) +
          P.tg(122, 80, "590 N", "s W") + P.pave(216, 104, 50, 26, "o", 4) + T(241, 122, "60 kg", "s") + flB(276, 104, 276, 120) + T(292, 136, "96 N", "s W") +
          T(160, 30, "même masse, pas le même poids", "s W") + T(70, 188, "g = 9,8 N/kg", "s W") + T(240, 194, "g = 1,6 N/kg", "s W"),
        r: "La masse, en kilogrammes, dit la quantité de matière : elle ne change pas d'un lieu à l'autre. Le poids, en newtons, est la force avec laquelle la planète attire cette masse : P = m × g, avec g ≈ 9,8 N/kg sur Terre et 1,6 N/kg sur la Lune. Une masse de 60 kg pèse 590 N ici, 96 N là-haut.",
        p: "Dans Dragon Ball, Goku s'entraîne sous cent fois la gravité : sa masse n'a pas bougé d'un gramme, son poids est devenu celui d'un camion. C'est toute la différence entre les deux, et c'est pour ça qu'il transpire." },
      { t: "Le skate et le mur", c: "Reconnaître l'action et la réaction", v: "absurde", ref: "Wall-E",
        f: P.fond() + `<rect class="g" x="262" y="24" width="40" height="150"/><path class="e" d="M16 174H262"/>` + `<path class="e" style="stroke-width:3" d="M166 154H246"/>` + F.ronds([[180, 164], [232, 164]], 7, "n") +
          P.bonhomme(206, 152, 86, "f") + `<path class="e" style="stroke-width:4" d="M224 100L262 92"/>` +
          F.fl(210, 46, 258, 46) + F.fl(200, 46, 152, 46, true) + T(96, 42, "le mur sur moi", "s") + T(96, 92, "moi sur le mur", "s") + T(96, 120, "deux forces", "s") + T(90, 140, "égales, opposées", "s"),
        r: "Quand un corps pousse sur un autre, l'autre le pousse autant, en sens inverse : les forces vont toujours par deux, c'est la troisième loi de Newton. Le mur pousse le skateur qui le pousse ; la fusée pousse ses gaz vers le bas, et les gaz la poussent vers le haut.",
        p: "Wall-E traverse le vide avec un extincteur : il pousse la mousse d'un côté, la mousse le pousse de l'autre. L'extincteur avait été conçu pour les incendies. C'est la plus belle carrière jamais faite par un extincteur." },
      { t: "Ça frotte", c: "Reconnaître les frottements", v: "pique",
        f: P.fond() + `<path class="e" d="M20 110H150"/>` + bloc(50, 70, 60, 40) + F.fl(110, 90, 150, 90) + F.fl(50, 90, 26, 90, true) + T(85, 40, "glace", "s") + T(130, 76, "F", "s") + T(30, 76, "f", "s") +
          `<path class="e" d="M170 110${Array.from({ length: 13 }, (_, i) => `l5 ${i % 2 ? 4 : -4}`).join("")}H300"/>` + bloc(200, 70, 60, 40) + F.fl(260, 90, 300, 90) + F.fl(200, 90, 162, 90, true) + T(230, 40, "sable", "s") + T(284, 76, "F", "s") + T(172, 76, "f", "s") +
          T(160, 150, "le frottement s'oppose au glissement", "s") + T(160, 176, "sans lui : ni marche, ni frein, ni nœud", "s"),
        r: "Les frottements sont une force qui s'oppose au glissement entre deux surfaces. Ils freinent le palet et usent les semelles, mais sans eux rien ne tient : ni la marche, ni les freins, ni un nœud. On les réduit avec de l'huile, des roulements, un coussin d'air ; on les augmente avec du caoutchouc et du sable.",
        p: "Celui qui voit les frottements comme l'ennemi n'a jamais essayé de marcher sur une patinoire en chaussettes. Sans eux, pas un pas, pas un frein, pas un lacet qui tienne." },
      { t: "La corde et les poulies", c: "Comprendre ce qu'une machine échange", v: "defi",
        f: P.fond() + `<path class="e" d="M20 24H300"/>` + poulie(80, 40, 14) + `<path class="e" style="stroke-width:3" d="M66 40V120M94 40V140"/>` + sac(48, 120, 36, 40) + F.fl(94, 140, 94, 176) + T(112, 166, "F", "s") + T(66, 190, "1 corde", "s") +
          poulie(210, 40, 14) + poulie(238, 96, 14) + `<path class="e" style="stroke-width:3" d="M196 40V130M224 40V96M252 96V40M252 40H270V24M224 96V40"/>` + sac(220, 110, 36, 40) + F.fl(270, 50, 270, 86) + `<path class="e" style="stroke-width:3" d="M270 24V50"/>` +
          T(290, 72, "F/2", "s") + T(238, 190, "2 × plus de corde", "s") + T(160, 150, "même", "s") + T(160, 170, "travail", "s"),
        r: "Une poulie fixe change le sens de la force ; avec une poulie mobile en plus, la force est divisée par deux, mais il faut tirer deux fois plus de corde. Ce qui se conserve, c'est le travail : force × distance, en joules. Aucune machine ne donne d'énergie gratuitement, elle échange de la force contre de la distance.",
        p: "Prends une corde, deux mousquetons ou deux poulies de bricolage, et un sac de courses. Soulève-le à la main, puis par les poulies : moitié moins dur. Mesure alors la corde tirée : deux fois plus longue. Rien n'est perdu, rien n'est gagné." },
      { t: "La petite balle qui s'envole", c: "Suivre l'énergie dans un choc", v: "annonce",
        f: P.fond() + `<path class="e" d="M20 176H300"/>` + P.boule(80, 130, 34, "f", fill("#e07a2a")) + P.boule(80, 84, 12, "o") + F.fl(80, 40, 80, 60, true) + T(80, 30, "lâchées ensemble", "s") +
          `<path class="d" d="M160 24V176"/>` + P.boule(216, 150, 34, "f", fill("#e07a2a")) + P.an("va", "--dy:-70px;--t:.9s", P.boule(216, 100, 12, "o")) + F.fl(252, 110, 252, 34) + T(284, 50, "3 ×", "s") + T(284, 70, "plus", "s") + T(284, 90, "haut", "s") +
          T(196, 194, "l'énergie passe à la plus légère", "s"),
        r: "Dans un choc, l'énergie passe d'un corps à l'autre. Une balle de tennis posée sur un ballon de basket, lâchés ensemble : le ballon rebondit et transmet son énergie à la petite balle, qui s'envole à plusieurs fois sa hauteur de départ. L'énergie cinétique, ½ m v², se partage, et la plus légère repart le plus vite.",
        p: "Balle de tennis cherche ballon de basket pour voyage en hauteur. Posée dessus, lâchées ensemble : rebond à trois fois la hauteur de départ. Le ballon, lui, ne monte presque plus. Il ne se plaint pas." },
    ],
    ciel: [
      { t: "Le canon sur la montagne", c: "Comprendre une orbite comme une chute", v: "absurde",
        f: P.fond("nuit") + `<circle cx="160" cy="112" r="74" fill="none" stroke="#f2b705" stroke-width="3" stroke-dasharray="6 6"/>` + terre(160, 112, 56) + `<path class="g" d="M148 58L160 34L172 58Z"/>` +
          `<path class="w" style="fill:none;stroke:#fff" d="M160 36Q184 38 190 62"/><path class="w" style="fill:none;stroke:#fff" d="M160 36Q230 44 212 120"/>` + P.an("tourne", "--t:6s", `<circle cx="160" cy="112" r="74" fill="none"/><circle cx="234" cy="112" r="6" fill="#f2b705" stroke="#141210" stroke-width="2"/>`) +
          T(262, 40, "8 km/s", "W") + T(262, 62, "il ne retombe", "s W") + T(262, 82, "plus", "s W") + T(50, 150, "trop lent :", "s W") + T(50, 170, "il retombe", "s W"),
        r: "Lancé assez vite à l'horizontale, à 8 km/s, un boulet tombe sans jamais toucher le sol : la Terre s'arrondit sous lui aussi vite qu'il tombe. C'est une orbite. Les satellites, la Lune, la Station spatiale tombent en permanence ; ils vont juste assez vite pour rater le sol.",
        p: "La Lune tombe depuis quatre milliards d'années. Elle rate la Terre à chaque fois." },
      { t: "La pomme et la Lune", c: "Comprendre la gravitation universelle", v: "annonce",
        f: P.fond("nuit") + terre(70, 150, 60) + P.boule(70, 60, 9, "w", fill("#d1495b")) + `<path class="t" style="stroke:#fff" d="M70 51V44"/>` + flB(70, 74, 70, 88) +
          lune(272, 60, 22) + flB(248, 68, 216, 80) + `<path class="d" style="stroke:#fff;opacity:.5" d="M126 128L254 72"/>` +
          T(186, 128, "même force", "s W") + T(186, 150, "60 × plus loin,", "s W") + T(186, 170, "3 600 × plus faible", "s W") + T(240, 30, "F = G m₁ m₂ / d²", "s W"),
        r: "Tous les corps s'attirent : F = G × m₁ × m₂ ÷ d². La force qui fait tomber la pomme est celle qui retient la Lune, 60 fois plus loin du centre de la Terre, donc 3 600 fois plus faible : Newton l'a vérifié en 1687. Doublez la distance, la force est divisée par quatre.",
        p: "Pomme cherche Lune pour chute en commun. Même loi, même force en un sur d². Newton reçoit les candidatures depuis 1687 ; les planètes ont déjà répondu." },
      { t: "La mer qui monte", c: "Expliquer les marées", v: "voix",
        f: P.fond("nuit") + `<ellipse cx="120" cy="110" rx="88" ry="58" fill="#3f95cf" stroke="#fff" stroke-width="2" opacity=".85"/>` + terre(120, 110, 52) + lune(286, 110, 20) +
          flJ(232, 110, 258, 110) + T(70, 50, "deux bosses", "s W") + T(160, 190, "deux marées par jour", "s W"),
        r: "La Lune attire l'eau des océans un peu plus du côté qui lui fait face, et la Terre un peu plus que l'eau du côté opposé : deux bosses d'eau, et la Terre tourne dessous. D'où deux marées hautes par jour, toutes les 12 h 25. Le Soleil ajoute sa part : grandes marées quand il est aligné avec la Lune.",
        p: "« Je suis la mer. La Lune me tire, je gonfle vers elle ; de l'autre côté, c'est la Terre qui est tirée plus que moi, et je gonfle aussi. Deux bosses, et la Terre tourne dessous. Je monte deux fois par jour, et personne ne me remercie. »" },
      { t: "Les lunes en retard", c: "Savoir que la lumière met du temps à venir", v: "chiffre", ref: "Star Wars",
        f: P.fond("nuit") + `<circle cx="30" cy="100" r="40" fill="url(#p-halo)"/>` + P.boule(30, 100, 22, "o") + terre(130, 100, 14) + lune(160, 86, 5) + P.boule(290, 100, 4, "w") + `<path class="t" style="stroke:#fff" d="M290 90V110M280 100H300"/>` +
          `<path class="d" style="stroke:#f2b705" d="M54 100H114M146 100H282"/>` + T(84, 88, "8 min", "s W") + T(145, 70, "1,3 s", "s W") + T(214, 88, "4 ans", "s W") + T(290, 128, "l'étoile", "s W") +
          T(160, 160, "300 000 km/s", "W") + T(160, 186, "regarder loin, c'est regarder le passé", "s W"),
        r: "La lumière va à 300 000 km/s : vite, mais pas instantanément. Elle met 1,3 s de la Lune, 8 min du Soleil, 4 ans de l'étoile la plus proche. Regarder loin, c'est regarder dans le passé. Rømer l'a compris en 1676 en voyant les lunes de Jupiter en retard quand la Terre s'en éloigne.",
        p: "« Il y a bien longtemps, dans une galaxie lointaine, très lointaine » : le générique est de la physique. Andromède est à 2,5 millions d'années-lumière ; sa lumière est partie quand nos ancêtres taillaient leurs premiers cailloux. Ce qu'on y verrait ce soir est forcément d'il y a bien longtemps." },
    ],
  });
}

rangerAuCollege(COLLEGE_6);
