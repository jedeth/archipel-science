// Les cartes du collège, lot 5 : l'archipel du Souffle et de la Braise (5 décembre 2026). Dix cartes, une par étape « C » des deux îles.
// « Le froid a un fond » existait au cran 1 (iles-physique.js) : réécrite en entier, elle remplace l'ancienne. Kit de dessin du primaire (P).
// Trois refs (One Piece, Inoxtag, La Reine des neiges), règle d'OCEAN.md § 5. Sur « Le poids de l'air », onze cartes pour neuf formes :
// deux formes du primaire reviennent au collège (le défi, le chiffre fou), comme la règle assouplie le permet.
const COLLEGE_5 = {};
{
  const fill = (k) => ` style="fill:${k}"`;
  // Une flèche de pression : courte, noire, qui pousse vers (x2, y2)
  const pousse = (x1, y1, x2, y2) => F.fl(x1, y1, x2, y2, true);
  // Un tube de verre debout, de x - w/2 à x + w/2, de y0 (haut) à y1 (bas), ouvert en bas
  const tube = (x, y0, y1, w) => `<path class="e" style="stroke-width:3" d="M${x - w / 2} ${y1}V${y0}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y1}"/>`;
  // Un cylindre à piston couché : le corps de x à x + l, le piston à la position p (0 à 1), le gaz derrière
  const seringue = (x, y, l, h, p, k = "#dceefb") => {
    const xp = r1(x + l * p);
    return `<rect x="${x}" y="${y}" width="${r1(l - l * p)}" height="${h}" fill="${k}" transform="translate(${r1(l * p)} 0)"/>` +
      `<path class="e" style="stroke-width:3" d="M${x} ${y}H${x + l}V${y + h}H${x}"/><rect class="g" x="${xp - 6}" y="${y - 2}" width="10" height="${h + 4}" rx="2"/><path class="e" style="stroke-width:5" d="M${xp - 6} ${y + h / 2}H${x - 40}"/>` +
      `<rect class="g" x="${x - 52}" y="${y + h / 2 - 10}" width="12" height="20" rx="3"/><path class="e" style="stroke-width:3" d="M${x + l} ${y + h / 2 - 5}h14v10h-14"/>`;
  };
  // Les grains d'une matière : n points qui s'agitent, d'autant plus que « amp » est grand
  const grains = (x, y, w, h, n, amp, t, k) => Array.from({ length: n }, (_, i) => {
    const gx = r1(x + w * ((i * 7) % 11 + .5) / 11), gy = r1(y + h * ((i * 5) % 7 + .5) / 7), dx = r1(amp * ((i % 3) - 1)), dy = r1(amp * (((i * 2) % 3) - 1) || amp);
    return P.an("va", `--dx:${dx}px;--dy:${dy}px;--t:${t}s`, `<circle cx="${gx}" cy="${gy}" r="5" fill="${k}" stroke="#141210" stroke-width="2"/>`);
  }).join("");
  // Un soleil : le disque, le halo
  const soleil = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r * 2}" fill="url(#p-halo)"/><circle class="o" style="stroke-width:3" cx="${cx}" cy="${cy}" r="${r}"/>` + P.reflet(cx, cy, r);
  // Une flamme
  const flamme = (cx, base, h) => P.an("bat", "--o:.6;--t:.5s", `<path d="M${cx} ${base}c-${h * .4} -${h * .3} -${h * .3} -${h * .7} 0 -${h}c${h * .3} ${h * .3} ${h * .4} ${h * .7} 0 ${h}Z" fill="#f2b705" stroke="#141210" stroke-width="2.5"/><path d="M${cx} ${base}c-${h * .18} -${h * .2} -${h * .14} -${h * .4} 0 -${h * .55}c${h * .14} ${h * .15} ${h * .18} ${h * .35} 0 ${h * .55}Z" fill="#ff6a2a"/>`);

  Object.assign(COLLEGE_5, {
    air: [
      { t: "Le clou et la raquette", c: "Calculer une pression : une force sur une surface", v: "pique",
        f: P.fond("ciel") + `<rect x="0" y="130" width="320" height="70" fill="#fff"/><path class="t" d="M0 130H320"/>` +
          `<ellipse class="w" style="stroke-width:3" cx="78" cy="128" rx="50" ry="12"/><path class="t" d="M40 128H116M78 118V138M58 121V135M98 121V135"/>` + P.bonhomme(78, 118, 70, "f") + pousse(78, 28, 78, 44) + T(78, 160, "même poids,", "s") + T(78, 180, "grande surface", "s") +
          P.bonhomme(232, 96, 70, "f") + `<path class="g" d="M226 96H238L232 134Z"/><path class="e" style="stroke-width:3" d="M232 134V150"/><path class="t" style="stroke:#9a8c6e" d="M232 150l-8 10M232 150l9 12M232 150l-2 14"/>` + pousse(232, 6, 232, 22) +
          T(232, 170, "même poids,", "s") + T(232, 190, "un clou", "s") + T(158, 110, "p = F ÷ S", "s"),
        r: "La pression, c'est la force répartie sur une surface : p = F ÷ S, en pascals (1 Pa = 1 N/m²). Le même poids sur des raquettes, grande surface, petite pression : on ne s'enfonce pas. Sur un clou, surface minuscule, pression énorme : ça perce. L'air appuie à 100 000 Pa, un kilo sur chaque centimètre carré.",
        p: "Le fakir se couche sur mille clous et s'en vante. Sur un seul clou, il ne se vanterait pas longtemps : même poids, mille fois moins de surface, mille fois plus de pression." },
      { t: "La colonne de dix mètres", c: "Comprendre un baromètre", v: "voix",
        f: P.fond() + P.ombre(110, 176, 60, 6) + `<path class="w" d="M56 136h108v34H56Z"/>` + `<rect x="60" y="150" width="100" height="18" fill="#b5b5b5"/>` + P.lum("M56 136h108v34H56Z") +
          `<rect x="100" y="40" width="20" height="114" fill="url(#p-metal)"/><rect x="100" y="24" width="20" height="18" fill="#fff" opacity=".5"/>` + tube(110, 24, 154, 20) +
          [[40, 140], [180, 140], [70, 110], [150, 110]].map(([x, y]) => pousse(x < 110 ? x - 16 : x + 16, y, x, y)).join("") + T(40, 104, "l'air", "s") + T(180, 104, "l'air", "s") +
          `<path class="t" d="M126 40h10M126 150h10"/>` + P.tg(140, 50, "76 cm", "s") +
          T(252, 54, "101 300 Pa") + T(252, 80, "au niveau", "s") + T(252, 100, "de la mer", "s") + T(252, 140, "en eau :", "s") + T(252, 160, "10 m", "G"),
        r: "L'air pèse sur tout : 101 300 Pa au niveau de la mer. Ça porte une colonne de mercure de 76 cm, ou une colonne d'eau de 10 m : c'est le baromètre de Torricelli, en 1643. Quand la pression baisse, la colonne descend, et le temps se gâte.",
        p: "« Je suis la colonne de mercure de Torricelli : 76 centimètres. L'air qui appuie sur la cuve me porte. Quand je baisse, il va pleuvoir. Avec de l'eau, il m'aurait fallu dix mètres : le mercure, c'est pour tenir sur une table. »" },
      { t: "Plus profond, plus fort", c: "Calculer la pression dans un liquide", v: "absurde", ref: "One Piece",
        f: P.fond("ciel") + `<rect x="0" y="56" width="200" height="144" fill="url(#p-eau)"/><path class="e" d="M0 56H200"/>` + [[56, "0 m", "1 bar"], [104, "10 m", "2 bar"], [152, "20 m", "3 bar"]].map(([y, d, p]) => `<path class="d" style="stroke:#fff" d="M60 ${y}H200"/>` + P.tg(8, y + (y === 56 ? 20 : 6), d, "s W") + T(170, y + (y === 56 ? 20 : -6), p, "s W")).join("") +
          P.bonhomme(96, 150, 50, "w") + `<path class="t" style="stroke:#fff" d="M96 100V60"/>` + [1, 2, 3].map((i) => P.an("va", `--dy:-30px;--t:${1 + .3 * i}s`, `<circle cx="${84 + 12 * i}" cy="${120 - 10 * i}" r="3" fill="#fff" opacity=".8"/>`)).join("") +
          T(258, 60, "+ 1 bar", "G") + T(258, 86, "tous les 10 m", "s") + T(258, 130, "p = p₀ + ρ g h", "s") + T(258, 166, "le poids de l'eau", "s") + T(258, 186, "au-dessus", "s"),
        r: "Dans un liquide, la pression augmente avec la profondeur : p = p₀ + ρ × g × h, le poids de la colonne de liquide au-dessus. Dans l'eau, un bar de plus tous les dix mètres. À 10 m, le double de la surface ; à 100 m, onze fois. Les oreilles le sentent dès le fond de la piscine.",
        p: "Dans One Piece, l'île des Hommes-Poissons est à dix mille mètres sous la mer : mille fois la pression de la surface, une tonne sur chaque centimètre carré. Le bateau y descend enrobé d'une bulle de savon. Le savon n'a pas été consulté." },
      { t: "Le fond qui tombe", c: "Utiliser le principe de Pascal", v: "annonce",
        f: P.fond() + `<path class="w" d="M30 70V150H90V120H190V150H290V70H250V110H70V70Z"/>` + `<path style="fill:#9bd0ee" d="M30 100V150H90V120H190V150H290V100H250V110H70V100Z"/>` + P.lum("M30 100V150H90V120H190V150H290V100H250V110H70V100Z") +
          `<path class="e" style="stroke-width:3" d="M30 70V150H90V120H190V150H290V70"/>` + `<rect class="g" x="34" y="92" width="52" height="10" rx="2"/><rect class="g" x="214" y="92" width="72" height="10" rx="2"/>` +
          pousse(60, 44, 60, 86) + T(44, 70, "F", "s") + T(60, 170, "S", "s") + P.ombre(250, 92, 36, 4) + P.pave(222, 48, 56, 34, "f", 6) + `<circle class="n" cx="234" cy="84" r="6"/><circle class="n" cx="266" cy="84" r="6"/>` +
          F.fl(300, 110, 300, 60) + T(250, 170, "10 S", "s") + T(160, 184, "10 S, donc 10 F", "s") + T(160, 36, "la pression passe partout", "s"),
        r: "Un liquide transmet la pression qu'on lui applique dans toutes les directions, sans la diminuer : c'est le principe de Pascal. Une petite force sur un petit piston fait une grande force sur un grand piston, dans le rapport des surfaces. Frein de voiture, cric, pelleteuse : partout des liquides qui poussent.",
        p: "Vérin hydraulique cherche petit effort pour soulever une voiture. Principe : la pression se transmet partout dans le liquide ; dix fois plus de surface, dix fois plus de force. Pas de miracle, le petit piston descend dix fois plus loin." },
      { t: "La seringue bouchée", c: "Relier la pression et le volume d'un gaz", v: "defi",
        f: P.fond() + seringue(70, 40, 180, 36, 0) + T(160, 98, "V, p", "s") + seringue(70, 126, 180, 36, .5) + T(205, 184, "V ÷ 2, p × 2", "s") +
          T(36, 118, "on pousse", "s") + F.fl(10, 144, 26, 144) + T(284, 100, "bouché", "s"),
        r: "À température constante, quand on comprime un gaz, sa pression monte en proportion : p × V reste constant, c'est la loi de Boyle-Mariotte. Moitié de volume, double de pression. L'air se comprime ; l'eau, presque pas : une seringue d'eau bouchée ne s'enfonce pas.",
        p: "Bouche une seringue sans aiguille avec le doigt et pousse : ça résiste de plus en plus, et le piston revient quand tu lâches. Remplis-la d'eau, bouche, pousse : rien ne bouge. Devine maintenant ce qu'il y a dans un ballon de foot pour qu'il soit si dur." },
      { t: "La montagne et le ballon", c: "Savoir que la pression baisse avec l'altitude", v: "chiffre", ref: "Inoxtag",
        f: P.fond("ciel") + `<path d="M0 190L70 70L110 110L150 30L210 120L240 90L320 190Z" fill="#7d8f9c" stroke="#141210" stroke-width="3" stroke-linejoin="round"/><path d="M150 30L136 56L150 50L164 62L176 56Z" fill="#fff" stroke="#141210" stroke-width="2"/>` +
          P.boule(40, 166, 10, "f") + `<path class="t" d="M40 176V190"/>` + P.an("va", "--dy:-6px;--t:1.2s", P.boule(236, 54, 20, "f") + `<path class="t" d="M236 74V92"/>`) +
          P.tg(52, 190, "1 000 hPa", "s W") + T(150, 76, "⅓", "G W") + P.tg(164, 36, "8 849 m", "s") + T(276, 100, "le ballon", "s") + T(276, 120, "gonfle", "s"),
        r: "La pression de l'air diminue avec l'altitude : il y a moins d'air au-dessus. Près du sol, elle perd environ 1 hPa tous les 8 m ; au sommet du mont Blanc il en reste la moitié, au sommet de l'Everest le tiers. Un ballon qui monte gonfle, un paquet de chips aussi.",
        p: "Au sommet de l'Everest, à 8 849 m, Inoxtag respirait un air au tiers de la pression de Paris : trois inspirations pour en valoir une. Les bouteilles d'oxygène, ce n'est pas de la triche, c'est de la physique." },
    ],
    chaud: [
      { t: "La cuillère brûlante", c: "Distinguer conduction, convection et rayonnement", v: "question",
        f: P.fond() + P.ombre(120, 176, 60, 6) + `<path class="g" d="M60 90V160q0 10 10 10h100q10 0 10 -10V90Z"/><rect x="60" y="100" width="120" height="60" fill="#e8a060"/>` + `<path class="e" style="stroke-width:3" d="M60 86V160q0 10 10 10h100q10 0 10 -10V86M54 88H186"/>` +
          [0, 1, 2].map((i) => P.an("va", `--dy:-18px;--t:${1.2 + .3 * i}s`, F.fl(84 + 36 * i, 150, 84 + 36 * i, 118))).join("") + flamme(100, 196, 26) + flamme(140, 196, 26) +
          `<path d="M164 100L190 36" stroke="#141210" stroke-width="9" stroke-linecap="round"/><path d="M164 100L190 36" stroke="#b5b5b5" stroke-width="5" stroke-linecap="round"/>` + P.an("bat", "--o:.2;--t:1s", `<circle cx="188" cy="40" r="14" fill="url(#p-halo)"/>`) +
          P.tg(206, 50, "conduction", "s") + P.tg(206, 70, "la cuillère", "s") + P.tg(206, 110, "convection", "s") + P.tg(206, 130, "l'eau monte", "s") + P.tg(206, 160, "rayonnement", "s") + P.tg(206, 180, "la flamme", "s"),
        r: "La chaleur passe de trois façons : par conduction dans la matière, de proche en proche (le manche en métal) ; par convection quand un fluide chaud monte et circule (l'eau de la casserole, l'air du radiateur) ; par rayonnement, sans aucun contact (le soleil, la braise). Les métaux conduisent bien ; le bois, la laine, l'air immobile conduisent mal : ce sont des isolants.",
        p: "Dans le tiroir, la cuillère en inox et la cuillère en bois sont à la même température. Pourquoi l'une paraît-elle froide et l'autre pas ? Pose-les sur ta joue, et cherche ce que ta joue mesure vraiment." },
      { t: "Le sable et la mer", c: "Comprendre la capacité thermique", v: "chiffre",
        f: P.fond("ciel") + soleil(298, 36, 18) + `<path d="M0 120Q60 100 120 118T240 118T320 116V200H0Z" fill="#f2d98a" stroke="#141210" stroke-width="3"/><path d="M160 130Q220 120 320 126V200H160Z" fill="url(#p-eau)" stroke="#141210" stroke-width="3"/>` +
          P.thermo(60, 60, 150, 76, "#d1495b") + T(60, 44, "50 °C", "s") + P.thermo(240, 80, 160, 148, "#2457a6") + T(240, 64, "20 °C", "s") + T(60, 190, "le sable", "s W") + T(246, 190, "la mer", "s W"),
        r: "Pour élever 1 kg d'eau de 1 °C, il faut 4 185 J ; pour 1 kg de sable, environ 800 J, cinq fois moins. C'est la capacité thermique. Le sable brûle à midi et refroidit la nuit ; la mer change à peine : elle met des mois à se réchauffer et des mois à se refroidir.",
        p: "Entre midi et minuit, le sable passe de 50 °C à 15 °C ; l'eau, à côté, bouge d'un demi-degré. Il faut cinq fois plus de chaleur par kilo d'eau que par kilo de sable, et la mer pèse mille milliards de milliards de kilos." },
      { t: "Les grains qui gigotent", c: "Relier la température à l'agitation des molécules", v: "histoire",
        f: P.fond() + P.pave(20, 50, 120, 110, "w", 6, fill("#dceefb")) + grains(20, 50, 120, 110, 12, 3, 1.6, "#9bd0ee") + T(80, 36, "froid", "s") +
          P.pave(180, 50, 120, 110, "w", 6, fill("#ffe3d2")) + grains(180, 50, 120, 110, 12, 9, .5, "#ff6a2a") + T(240, 36, "chaud", "s") +
          T(80, 184, "elles traînent", "s") + T(240, 184, "elles filent", "s"),
        r: "La température mesure l'agitation des molécules : plus elles bougent vite, plus c'est chaud. Chauffer, c'est les secouer davantage ; refroidir, c'est les calmer. Dans l'air de la pièce, les molécules filent à 500 m/s et se cognent des milliards de fois par seconde.",
        p: "En 1827, le botaniste Robert Brown regarde au microscope des grains de pollen dans l'eau : ils dansent sans raison. En 1905, Einstein explique la danse : des molécules d'eau, invisibles, les bousculent de tous côtés. Personne ne les avait jamais vues ; on venait de les compter." },
      { t: "Le froid a un fond", c: "Situer le zéro absolu", v: "pince", ref: "La Reine des neiges",
        f: P.fond() + P.thermo(60, 20, 150, 60, "#2457a6") + [[30, "100 °C", "l'eau bout"], [60, "0 °C", "la glace fond"], [120, "−196 °C", "l'azote liquide"], [160, "−273,15 °C", "le fond"]].map(([y, t, q]) => `<path class="t" d="M72 ${y}h12"/>` + P.tg(92, y + 6, t, "s") + P.tg(186, y + 6, q, "s")).join("") +
          `<path class="e" d="M40 172H110"/>` + P.tg(92, 190, "0 K : rien en dessous", "s"),
        r: "Refroidir, c'est ralentir les molécules. À −273,15 °C, le zéro absolu, elles ont perdu toute leur agitation : on ne peut pas descendre plus bas. C'est le zéro de l'échelle kelvin : 0 K = −273,15 °C, et l'eau gèle à 273,15 K.",
        p: "Elsa gèle Arendelle d'un geste, mais même elle s'arrête à −273,15 °C : en dessous, il n'y a plus rien à ralentir. Libérée, délivrée, pas en dessous du plancher." },
    ],
  });
}

rangerAuCollege(COLLEGE_5);
