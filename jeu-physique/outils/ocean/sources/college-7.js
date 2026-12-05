// Les cartes du collège, lot 7 : les archipels du Hasard et des Courbes (5 décembre 2026). Huit cartes, une par étape « C » des
// quatre îles déjà dans le jeu : « Les dés » 2, « Le sondage » 2, « Les escaliers » 1, « La boule de neige » 3. « La pente » et
// « La grande roue » n'ont pas de carte du primaire : elles restent dans la brume, leurs trois étapes du collège attendent.
// Une existait au cran 1 (iles-maths.js, « Les intérêts des intérêts ») : réécrite en entier, elle remplace l'ancienne.
// Kit de dessin du primaire (P). Deux refs (Pokémon, Astérix ; Thanos écarté par Jérôme, trop morbide), règle d'OCEAN.md § 5.
const COLLEGE_7 = {};
{
  // Une pièce de monnaie vue de face, sa lettre
  const piece = (cx, cy, r, lettre, cls = "o") => P.boule(cx, cy, r, cls) + T(cx, cy + 6, lettre, "s");
  // Un échiquier sans traits entre les cases
  const echiquier = (x, y, c) => Array.from({ length: 64 }, (_, k) => { const i = k % 8, j = (k - i) / 8; return `<rect x="${x + i * c}" y="${y + j * c}" width="${c}" height="${c}" fill="${(i + j) % 2 ? "#8b5a2b" : "#f3e6c8"}"/>`; }).join("") +
    `<rect class="w" style="fill:none" x="${x}" y="${y}" width="${8 * c}" height="${8 * c}"/>`;
  // Une courbe tracée dans une couleur libre, à partir d'un tracé du kit
  const courbe = (fn, n, couleur) => F.trace(fn, 0, 1, n).replace('class="a"', `style="fill:none;stroke:${couleur};stroke-width:7;stroke-linecap:round"`);

  Object.assign(COLLEGE_7, {
    des: [
      { t: "L'arbre des possibles", c: "Dessiner un arbre et multiplier le long des branches", v: "question",
        f: P.fond() + `<path class="t" d="M28 100L118 56M28 100L118 144M118 56L208 30M118 56L208 82M118 144L208 118M118 144L208 170"/>` + F.ronds([[28, 100]], 6, "n") +
          T(66, 70, "½", "s") + T(66, 138, "½", "s") + piece(118, 56, 14, "P") + piece(118, 144, 14, "F") + piece(208, 30, 12, "P") + piece(208, 82, 12, "F") + piece(208, 118, 12, "P") + piece(208, 170, 12, "F") +
          T(262, 36, "PP  ¼", "s") + T(262, 88, "PF  ¼", "s") + T(262, 124, "FP  ¼", "s") + T(262, 176, "FF  ¼", "s") + T(70, 188, "½ × ½ = ¼"),
        r: "Quand une expérience se fait en plusieurs temps, on dessine un arbre : une branche par résultat, sa probabilité écrite dessus. Le long d'un chemin, on multiplie ; entre plusieurs chemins qui conviennent, on additionne. Deux pièces : deux piles, c'est ½ × ½ = ¼ ; exactement un pile, c'est ¼ + ¼ = ½. Les feuilles de l'arbre font toujours 1 en tout.",
        p: "Trois pièces : parierais-tu sur trois fois la même face, ou sur un mélange ? Dessine l'arbre avant de répondre : huit feuilles, et deux seulement sont d'une seule couleur. Et avec quatre pièces, combien de feuilles ?" },
      { t: "La pièce sans mémoire", c: "Reconnaître deux événements indépendants", v: "voix", ref: "Pokémon",
        f: P.fond() + Array.from({ length: 10 }, (_, k) => piece(24 + 27 * k, 72, 12, "P")).join("") + T(160, 34, "dix piles de suite…", "s") +
          P.boule(160, 140, 24, "w") + T(160, 150, "?", "G") + T(90, 146, "pile : ½", "s") + T(232, 146, "face : ½", "s") + T(160, 190, "le onzième lancer ne le sait pas", "s"),
        r: "Deux événements sont indépendants quand le premier ne change pas la probabilité du second. Une pièce honnête n'a pas de mémoire : après dix piles de suite, le onzième lancer a toujours une chance sur deux de donner face. La série PPPPPPPPPP est aussi probable que PFPPFFPFFP : une sur 1 024, en multipliant dix fois ½.",
        p: "« Je suis la pièce. Je ne me souviens de rien, pas même du lancer d'avant. » Dans Pokémon, chaque rencontre a une chance sur 4 096 d'être chromatique, et la 4 097ᵉ a exactement la même chance que la première : le jeu ne tient pas les comptes. Toi, si." },
    ],
    sondage: [
      { t: "Serrés ou éparpillés", c: "Mesurer la dispersion d'une série", v: "annonce",
        f: P.fond() + `<path class="t" d="M30 88H290M30 160H290"/><path class="d" d="M186 44V166"/>` + T(186, 36, "moyenne 12", "s") +
          F.ronds([[160, 82], [173, 82], [173, 69], [186, 82], [186, 69], [186, 56], [199, 82], [199, 69], [212, 82]], 6, "f") + F.ronds([4, 6, 8, 10, 12, 14, 16, 18, 20].map((n) => [30 + 13 * n, 154]), 6, "f") +
          P.tg(30, 58, "classe A", "s") + P.tg(30, 78, "écart-type ≈ 1", "s") + P.tg(30, 118, "classe B", "s") + P.tg(30, 138, "écart-type ≈ 5", "s") + T(30, 184, "0", "s") + T(160, 184, "10", "s") + T(290, 184, "20", "s"),
        r: "Deux classes peuvent avoir la même moyenne, 12, l'une avec des notes entre 10 et 14, l'autre entre 4 et 20. L'étendue (la plus grande valeur moins la plus petite), les quartiles (les valeurs qui coupent la série en quatre paquets égaux) et l'écart-type mesurent cet éparpillement. Un petit écart-type : les valeurs sont serrées autour de la moyenne.",
        p: "Petite annonce. Classe de 4ᵉ, moyenne 12, cherche professeur de mathématiques patient. Précision utile : écart-type 7. Autrement dit, la moitié de la classe est au niveau de la 6ᵉ, l'autre à celui de la terminale, et personne n'est à 12." },
      { t: "Les deux courbes qui montent", c: "Ne pas confondre corrélation et cause", v: "histoire",
        f: P.fond("ciel") + `<circle cx="60" cy="44" r="40" fill="url(#p-halo)"/>` + P.boule(60, 44, 20, "o") + T(60, 82, "le soleil", "s") + `<path class="e" d="M40 170H300"/>` +
          courbe((t) => [60 + 220 * t, 166 - 70 * t * t], 24, "#1d5fbf") + F.trace((t) => [60 + 220 * t, 160 - 110 * t * t], 0, 1, 24) + T(236, 42, "glaces", "s") + T(236, 134, "noyades", "s") +
          T(170, 192, "l'été fait monter les deux", "s"),
        r: "Quand deux quantités montent ensemble, on dit qu'elles sont corrélées. Ça ne prouve pas que l'une cause l'autre : une troisième peut tirer les deux. Les ventes de glaces et les noyades montent ensemble chaque été ; c'est le soleil qui fait les deux. Pour prouver une cause, il faut une expérience où l'on ne change qu'une seule chose.",
        p: "Un maire lit que plus il y a de pompiers sur un incendie, plus les dégâts sont grands. Il décide d'en envoyer moins. Ce sont les gros incendies qui appellent beaucoup de pompiers, pas l'inverse : la ville s'en est aperçue un peu tard." },
    ],
    escaliers: [
      { t: "Toujours le même zoom", c: "Reconnaître une suite géométrique", v: "chiffre",
        f: P.fond() + [[24, 6, "1"], [44, 12, "2"], [70, 24, "4"], [108, 48, "8"], [170, 96, "16"]].map(([x, s, n]) => P.pave(x, 150 - s, s, s, "f", 2) + T(x + s / 2, 172, n, "s")).join("") +
          T(160, 30, "raison 2 : toujours × 2", "s") + T(100, 194, "u₀ × 2ⁿ", "s") + T(240, 194, "jamais + 2", "s"),
        r: "Une suite est géométrique quand on passe d'un terme au suivant en multipliant toujours par le même nombre, la raison. 3, 6, 12, 24 : raison 2. Le terme de rang n vaut le premier multiplié par la raison n fois : uₙ = u₀ × qⁿ. Dans la suite arithmétique on ajoute toujours la même marche ; ici on applique toujours le même zoom.",
        p: "Une feuille de papier fait 0,1 mm. Pliée en deux, 0,2 mm ; encore en deux, 0,4 mm. Pliée 42 fois, elle ferait 440 000 km d'épaisseur : au-delà de la Lune. Le record du monde est de douze plis, et il a fallu un rouleau de papier toilette de 1 200 m." },
    ],
    boule: [
      { t: "Les intérêts des intérêts", c: "Reconnaître une croissance exponentielle", v: "histoire",
        f: P.fond() + echiquier(24, 40, 14) + T(80, 32, "1, 2, 4, 8, 16, 32…", "s") + `<path class="e" d="M176 170H300M176 170V40"/>` +
          F.trace((t) => [176 + 120 * t, 170 - 120 * (1.1 ** (40 * t) - 1) / (1.1 ** 40 - 1)], 0, 1, 40) + T(232, 58, "× 1,1 par an", "s") +
          T(96, 192, "2⁶³ sur la dernière case", "s") + T(238, 192, "ça décolle", "s"),
        r: "Une grandeur croît exponentiellement quand elle est multipliée par le même nombre à chaque période : + 10 % par an, c'est × 1,1 chaque année. Les intérêts rapportent des intérêts : 100 € deviennent 110, puis 121, puis 133,10… et doublent en un peu plus de 7 ans, pas en 10. Sur un graphique, la courbe part doucement et finit par décoller.",
        p: "L'inventeur du jeu d'échecs demande au roi un grain de riz sur la première case, deux sur la deuxième, quatre sur la troisième, et ainsi jusqu'à la soixante-quatrième. Le roi rit de si peu. Il lui devait dix-huit milliards de milliards de grains : des siècles de récoltes du monde entier." },
      { t: "Le temps qui double", c: "Trouver le temps de doublement", v: "defi",
        f: P.fond() + F.barres([16, 32, 64, 128], 40, 64, 40, 164) + [[60, 140, "100"], [124, 124, "200"], [188, 92, "400"], [252, 28, "800"]].map(([x, y, n]) => T(x, y, n, "s")).join("") +
          [92, 156, 220].map((x) => T(x, 184, "10 ans", "s")).join("") + `<path class="e" d="M30 164H290"/>` + T(96, 36, "+ 7 % par an", "s") + T(100, 62, "70 ÷ 7 = 10", "s"),
        r: "Une croissance de p % par période double en 70 ÷ p périodes, à peu près : c'est la règle de 70, et elle marche parce que ln 2 ≈ 0,69. + 7 % par an : la somme double tous les 10 ans. + 2 % : tous les 35 ans. + 1 % par jour : en 70 jours. Le temps de doublement est le même à chaque étape : passer de 100 à 200 prend autant de temps que de 200 à 400.",
        p: "Des bactéries dans une boîte grossissent de 10 % toutes les dix minutes. Sans calculatrice, trouve en combien de temps elles seront mille fois plus nombreuses. Indices : 70 ÷ 10, puis mille, c'est à peu près dix doublements. Ensuite, compte les heures." },
      { t: "La moitié, toujours la moitié", c: "Reconnaître une décroissance exponentielle", v: "absurde", ref: "Astérix",
        f: P.fond() + F.barres([128, 64, 32, 16, 8, 4], 30, 46, 32, 164) + F.trace((t) => [46 + 230 * t, 164 - 128 * 0.5 ** (5 * t)], 0, 1, 30, "d") + `<path class="e" d="M20 164H300"/>` +
          [[46, "16 h"], [92, "21 h"], [138, "2 h"], [184, "7 h"], [230, "midi"], [276, "17 h"]].map(([x, s]) => T(x, 184, s, "s")).join("") + T(176, 30, "la moitié toutes les 5 heures", "s") + T(200, 60, "jamais zéro", "s"),
        r: "Une grandeur décroît exponentiellement quand elle est multipliée à chaque période par le même nombre plus petit que 1. Elle perd la moitié en un temps fixe, la demi-vie, et ne tombe jamais tout à fait à zéro. La caféine d'un café se divise par deux en cinq heures environ : un café à 16 h, la moitié reste à 21 h, le quart à 2 h du matin.",
        p: "Si la potion magique perdait la moitié de son effet toutes les cinq minutes, il resterait à Obélix, tombé dedans tout petit, un milliardième de milliardième de goutte. Il n'est jamais redescendu. Panoramix refuse de commenter." },
    ],
  });
}

rangerAuCollege(COLLEGE_7);
