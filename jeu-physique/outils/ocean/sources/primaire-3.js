// Les cartes « dès le primaire », lot 3 : la physique. Mouvement, ciel, air, chaleur, électricité, aimants, lumière.
{
  const rad = Math.PI / 180;
  const etoiles = (pts) => pts.map(([x, y, r], i) => `<circle class="an-bat" style="--t:${1.6 + (i % 4) * .5}s" cx="${x}" cy="${y}" r="${r || 1.5}" fill="#fff"/>`).join("");
  // Une phase de la Lune : la part éclairée f, de 0 à 1, côté droit comme on la voit le soir depuis la France
  const lune = (cx, cy, r, f) => { const rx = r1(r * Math.abs(1 - 2 * f));
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2b3558" stroke="#8ea0d0" stroke-width="1.5"/>` +
      (f > 0 ? `<path fill="#f6eecb" d="M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}A${rx} ${r} 0 0 ${f > .5 ? 1 : 0} ${cx} ${cy - r}Z"/>` : ""); };
  // La Terre et son axe penché de 23°, la moitié à l'ombre du côté opposé au Soleil
  const terre = (cx, cy, r, ombreADroite) => { const [ax, ay] = P.pt(cx, cy, r + 14, 23), [bx, by] = P.pt(cx, cy, r + 14, 203), [ex, ey] = P.pt(cx, cy, r, 113), [fx, fy] = P.pt(cx, cy, r, 293);
    return `<path d="M${ax} ${ay}L${bx} ${by}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#p-terre)" stroke="#141210" stroke-width="3"/>` +
      `<path d="M${ex} ${ey}L${fx} ${fy}" stroke="#fff" stroke-width="1.5" opacity=".8"/>` +
      `<path d="M${cx} ${cy - r}A${r} ${r} 0 0 ${ombreADroite ? 1 : 0} ${cx} ${cy + r}Z" fill="#000" opacity=".5"/>` + T(ax + 8, ay - 2, "N", "s W"); };
  const palet = (x, y) => `<rect class="n" x="${x}" y="${y}" width="30" height="12" rx="4"/><rect x="${x + 3}" y="${y + 2}" width="24" height="3" rx="1.5" fill="#fff" opacity=".35"/>`;
  // Un petit circuit : fil en boucle, lampe en haut, pile en bas à gauche, objet testé en bas à droite
  const montage = (x, on, objet) => `<rect class="e" x="${x}" y="52" width="130" height="92" rx="6"/>` + P.ampoule(x + 65, 46, 17, on) + P.pile(x + 10, 133, 46, 22) + objet;
  // Les lignes de champ d'un aimant droit, dessinées en grains
  const grains = (cx, cy, d) => [[18, 26], [44, 56], [74, 92]].map(([a, b]) => [-1, 1].map((s) =>
    `<path d="M${cx - d} ${cy + 14 * s}C${cx - d - a} ${cy + s * (14 + b)} ${cx + d + a} ${cy + s * (14 + b)} ${cx + d} ${cy + 14 * s}" fill="none" stroke="#3a3632" stroke-width="3.5" stroke-dasharray="2 6" stroke-linecap="round"/>`).join("")).join("") +
    [-1, 1].map((s) => `<path d="M${cx + s * (d + 6)} ${cy}H${cx + s * (d + 96)}" fill="none" stroke="#3a3632" stroke-width="3.5" stroke-dasharray="2 6" stroke-linecap="round"/>`).join("");
  const trombone = (x, y, a) => `<path transform="rotate(${a} ${x} ${y})" d="M${x} ${y}v22a5 5 0 0 0 10 0v-16a3.500 3.500 0 0 0 -7 0v14" fill="none" stroke="#6f7884" stroke-width="2.5" stroke-linecap="round"/>`;

  Object.assign(PRIMAIRE, {
    chute: [
      { t: "Qui bouge, au juste ?", c: "Dire par rapport à quoi on bouge", v: "chiffre",
        f: P.fond("ciel") + `<rect x="0" y="150" width="320" height="50" fill="#9ccf7a"/><path class="e" d="M0 150H320"/>` +
          `<rect x="34" y="112" width="10" height="38" fill="url(#p-bois)" stroke="#141210" stroke-width="3"/><circle cx="39" cy="96" r="22" fill="#4f9a55" stroke="#141210" stroke-width="3"/>` + P.reflet(39, 96, 22) + P.bonhomme(288, 150, 44, "o") +
          P.an("va", "--dx:36px;--t:3.5s", P.pave(84, 84, 150, 54, "f", 10) + `<rect class="b" x="98" y="94" width="34" height="24" rx="4"/><rect class="b" x="142" y="94" width="34" height="24" rx="4"/><rect class="b" x="186" y="94" width="34" height="24" rx="4"/>` +
            `<circle class="o" style="stroke-width:3" cx="159" cy="108" r="8"/><circle class="n" cx="112" cy="142" r="9"/><circle class="n" cx="206" cy="142" r="9"/>`) + F.fl(120, 68, 208, 68, true) +
          T(160, 30, "Vu du quai, le voyageur file.", "s") + T(160, 184, "Vu de son siège, il ne bouge pas.", "s"),
        r: "Dire qu'un objet bouge n'a de sens que par rapport à un autre. Le voyageur assis est immobile par rapport au train, et en mouvement par rapport au quai.",
        p: "Assis sur ta chaise, tu files à environ 107 000 km/h : c'est la vitesse de la Terre autour du Soleil. Trente kilomètres à chaque seconde." },
      { t: "Image par image", c: "Lire la vitesse sur une série d'images", v: "defi",
        f: P.fond() + [56, 122].map((y) => P.pave(70, y - 16, 236, 32, "g", 6)).join("") +
          Array.from({ length: 8 }, (_, i) => `<g opacity="${r1(.3 + .1 * i)}">${P.boule(92 + 27 * i, 56, 10)}</g>`).join("") + Array.from({ length: 4 }, (_, i) => `<g opacity="${r1(.4 + .2 * i)}">${P.boule(92 + 63 * i, 122, 10)}</g>`).join("") +
          T(36, 62, "lente", "s") + T(36, 128, "rapide", "s") + T(160, 178, "Même durée entre deux images", "s"),
        r: "Sur des images prises à intervalles réguliers, un objet lent laisse des positions serrées, un objet rapide des positions écartées. L'écart mesure la vitesse.",
        p: "Filme une bille qui roule sur une table, puis fais défiler la vidéo image par image. À quel moment les images sont-elles le plus écartées ?" },
    ],
    pousser: [
      { t: "La patinoire", c: "Comprendre ce qui arrête un objet", v: "chiffre",
        f: P.fond() + P.pave(20, 70, 280, 16, "b", 4) + `<path d="M40 76H120M150 80H250" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>` + F.fl(78, 60, 286, 60) + P.an("va", "--dx:150px;--t:3s", palet(40, 58)) + P.tg(20, 40, "sur la glace : ça glisse loin", "s") +
          `<rect class="w" style="fill:#c0584a" x="20" y="150" width="280" height="16" rx="4"/><path d="M${Array.from({ length: 28 }, (_, i) => `${26 + 10 * i} 150v-5`).join("M")}" stroke="#8f3b30" stroke-width="2.5" stroke-linecap="round"/>` + F.fl(78, 140, 128, 140) + palet(40, 138) + P.tg(20, 120, "sur le tapis : ça frotte, ça s'arrête", "s"),
        r: "Un objet lancé ne s'arrête pas tout seul : c'est le frottement qui le freine. Moins ça frotte, plus il va loin.",
        p: "Les sondes Voyager sont parties en 1977. Leurs moteurs sont éteints depuis longtemps et elles filent toujours à plus de 55 000 km/h. Dans le vide, rien ne frotte." },
    ],
    ciel: [
      { t: "Le croissant", c: "Reconnaître les phases de la Lune", v: "defi",
        f: P.fond("nuit") + etoiles([[20, 20], [70, 34, 1], [130, 16], [200, 30, 1], [250, 14], [300, 40], [14, 150, 1], [306, 150], [150, 190, 1]]) +
          [0, .2, .5, .8, 1].map((f, i) => lune(40 + 60 * i, 92, 24, f)).join("") + [0, 1, 2, 3].map((i) => `<path d="M${68 + 60 * i} 92h4" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`).join("") +
          T(40, 142, "nouvelle", "s W") + T(100, 52, "croissant", "s W") + T(160, 142, "quartier", "s W") + T(220, 52, "gibbeuse", "s W") + T(280, 142, "pleine", "s W") + T(160, 180, "Un cycle : 29 jours et demi", "s W"),
        r: "La Lune ne change pas de forme : on voit plus ou moins sa moitié éclairée par le Soleil. Le cycle complet dure 29 jours et demi.",
        p: "Regarde la Lune ce soir, dessine-la, et recommence dans trois jours. Le côté éclairé a-t-il grossi ou maigri ? Tu sauras où elle en est de son tour." },
      { t: "La Terre penchée", c: "Expliquer les saisons", v: "pique",
        f: P.fond("nuit") + etoiles([[24, 24], [110, 16, 1], [214, 22], [296, 30, 1], [140, 184], [20, 176, 1]]) + `<ellipse cx="160" cy="92" rx="100" ry="22" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 6" opacity=".6"/>` +
          P.an("bat", "--o:.6;--t:2.5s", `<circle cx="160" cy="92" r="44" fill="url(#p-halo)"/>`) + `<circle cx="160" cy="92" r="24" fill="url(#p-soleil)" stroke="#141210" stroke-width="3"/>` +
          terre(60, 92, 20, false) + terre(260, 92, 20, true) + T(60, 150, "juin", "W") + T(60, 174, "été au nord", "s W") + T(256, 150, "décembre", "W") + T(256, 174, "hiver au nord", "s W"),
        r: "L'axe de la Terre est penché de 23° et garde la même direction toute l'année. En juin, le nord penche vers le Soleil : c'est l'été chez nous. En décembre, c'est l'inverse.",
        p: "Ceux qui croient qu'il fait chaud l'été parce que la Terre s'approche du Soleil auront une surprise : début janvier, elle en est au plus près. Cinq millions de kilomètres de moins qu'en juillet." },
      { t: "Le petit pois et le ballon", c: "Se représenter les tailles et les distances", v: "pince",
        f: P.fond() + P.ombre(52, 122, 30, 5) + `<circle cx="48" cy="84" r="34" fill="url(#p-soleil)" stroke="#141210" stroke-width="4"/>` + T(50, 22, "Soleil :", "s") + T(50, 42, "un ballon", "s") +
          `<circle class="t" cx="150" cy="84" r="9"/><circle cx="150" cy="84" r="1.4" fill="#1d5fa8"/>` + T(150, 60, "Terre", "s") + T(150, 114, "petit pois", "s") +
          `<circle class="t" cx="260" cy="84" r="12"/><circle cx="260" cy="84" r="3.4" fill="#c98f4e" stroke="#141210" stroke-width="1"/>` + T(260, 60, "Jupiter", "s") + T(260, 114, "pamplemousse", "s") +
          `<path class="t" d="M48 146H84M92 146H150M48 140V152M150 140V152M84 152L90 140M90 152L96 140M48 176H140M148 176H260M48 170V182M260 170V182M140 182L146 170M146 182L152 170"/>` + P.tg(158, 152, "107 m", "s") + P.tg(268, 182, "560 m", "s"),
        r: "Si le Soleil était un ballon d'un mètre, la Terre serait un petit pois à 107 mètres et Jupiter un pamplemousse à 560 mètres. Entre eux : du vide.",
        p: "Pour s'en souvenir : aucun livre ne dessine le système solaire à la bonne échelle. Avec ce Soleil-là, la page devrait mesurer plus de trois kilomètres pour loger Neptune." },
    ],
    air: [
      { t: "Le verre retourné", c: "Sentir que l'air appuie", v: "chiffre",
        f: P.fond() + `<path style="fill:#9bd0ee" d="M112 46H208V140H112Z"/><rect x="112" y="46" width="96" height="94" fill="url(#p-lum)"/><path class="e" d="M110 140V50Q110 40 120 40H200Q210 40 210 50V140"/>` +
          `<path d="M120 56V128" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>` + P.pave(92, 140, 136, 7, "w", 2) + F.fl(160, 66, 160, 122, true) +
          [126, 160, 194].map((x) => P.an("va", "--dy:-5px;--t:1.2s", F.fl(x, 194, x, 156))).join("") + P.tg(222, 98, "l'eau pèse", "s") + P.tg(214, 180, "l'air pousse", "s") + T(52, 150, "la carte", "s"),
        r: "L'air appuie sur tout, dans tous les sens, même vers le haut. Il pousse la carte plus fort que l'eau du verre ne pèse dessus. À essayer au-dessus de l'évier.",
        p: "L'air appuie d'environ un kilo sur chaque centimètre carré. Sur la paume de ta main, cela fait plus de cent kilos. Tu ne sens rien : il pousse autant de l'autre côté." },
      { t: "Flotte ou coule", c: "Prévoir si un objet flotte", v: "question",
        f: P.fond("ciel") + P.an("va", "--dy:3px;--t:2.2s", `<rect x="50" y="46" width="150" height="32" rx="14" fill="url(#p-bois)" stroke="#141210" stroke-width="4"/><ellipse cx="62" cy="62" rx="6" ry="11" fill="#e2b87c" stroke="#141210" stroke-width="2"/>`) + T(125, 32, "un tronc de 200 kg", "s") +
          `<rect x="0" y="66" width="320" height="134" fill="url(#p-eau)" opacity=".82"/><path d="M0 66H320" stroke="#fff" stroke-width="3" opacity=".8"/><path class="g" style="fill:#d8c49a" d="M0 186Q80 176 160 184T320 180V200H0Z"/>` +
          `<path class="g" style="fill:#8d8d8d" d="M236 180q2 -14 14 -14q14 0 14 14z"/>` + T(250, 132, "un caillou", "s") + T(250, 152, "de 20 g", "s") + T(125, 112, "il flotte", "s") + T(184, 172, "il coule", "s"),
        r: "Ce n'est pas le poids qui décide. Un objet flotte s'il est plus léger que le même volume d'eau. Il coule s'il est plus lourd.",
        p: "Une bille d'acier coule. Un porte-conteneurs en acier de 200 000 tonnes flotte. Qu'y a-t-il dans le bateau qui n'est pas dans la bille ?" },
    ],
    chaud: [
      { t: "Tiède, c'est combien ?", c: "Lire une température", v: "defi",
        f: P.fond() + Array.from({ length: 11 }, (_, i) => `<path class="t" d="M92 ${30 + 11 * i}H${i % 5 ? 99 : 104}"/>`).join("") + P.thermo(78, 14, 150, 99.3, "#d1495b") +
          P.tg(112, 36, "100 °C : l'eau bout", "s") + P.tg(112, 105, "37 °C : ton corps", "s") + P.tg(112, 124, "20 °C : ta chambre", "s") + P.tg(112, 146, "0 °C : la glace fond", "s") +
          `<path class="t" d="M92 99.300H108M92 118H108"/>`,
        r: "Chaud et froid sont des impressions. La température, elle, se mesure en degrés Celsius : 0 °C quand la glace fond, 100 °C quand l'eau bout.",
        p: "Trois bols : eau froide, eau tiède, eau chaude du robinet. Une main dans le froid, l'autre dans le chaud, une minute. Puis les deux dans le tiède. Tes mains ne sont pas d'accord." },
      { t: "Le rail trop long", c: "Voir qu'un solide s'allonge en chauffant", v: "voix",
        f: P.fond() + [[58, 214, 226], [128, 220, 220]].map(([y, fin, debut]) => [34, 80, 126, 172, 250, 286].map((x) => `<rect x="${x - 7}" y="${y - 8}" width="14" height="30" rx="2" fill="url(#p-bois)" stroke="#141210" stroke-width="2.5"/>`).join("") +
            `<rect x="22" y="${y}" width="${fin - 22}" height="14" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/><rect x="${debut}" y="${y}" width="${298 - debut}" height="14" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/>`).join("") +
          F.fl(220, 22, 220, 54, true) + P.tg(22, 38, "en hiver : un espace", "s") + P.tg(22, 110, "en été : les rails se touchent", "s") + T(160, 184, "+ 40 °C : 5 cm de plus pour 100 m", "s"),
        r: "Presque tous les matériaux s'allongent quand ils chauffent. C'est peu, mais sur 100 mètres d'acier cela fait des centimètres. On laisse donc un espace entre deux rails ou deux morceaux de pont.",
        p: "Je suis la tour Eiffel. L'été, au soleil, je grandis d'une quinzaine de centimètres. L'hiver, je les rends. Personne ne m'a jamais vue bouger." },
      { t: "Le mélange", c: "Prévoir la température d'un mélange", v: "annonce",
        f: P.fond() + P.ombre(48, 144, 28, 5) + P.ombre(120, 144, 28, 5) + P.ombre(222, 144, 50, 6) + P.verre(28, 50, 40, 90, 60, "#7fc4ee") + T(84, 112, "+", "G") + P.verre(100, 50, 40, 90, 60, "#f08a6b") + T(162, 112, "=", "G") + P.verre(182, 50, 80, 90, 60, "#b9a3d6") +
          [108, 120, 132].map((x, i) => `<path class="an-bat" style="--t:${1.4 + .4 * i}s" d="M${x} 44q-5 -7 0 -14t0 -14" fill="none" stroke="#f08a6b" stroke-width="3" stroke-linecap="round"/>`).join("") +
          T(48, 172, "20 °C") + T(120, 172, "60 °C") + T(222, 172, "40 °C"),
        r: "Quand on mélange de l'eau chaude et de l'eau froide, la chaude se refroidit, la froide se réchauffe, et tout finit à la même température. À parts égales : pile au milieu.",
        p: "Glaçon cherche boisson chaude pour échange de chaleur. Durée du contrat : jusqu'à égalité des températures. Le glaçon n'y survivra pas." },
    ],
    circuit: [
      { t: "La boucle", c: "Fermer un circuit pour allumer une lampe", v: "pique",
        f: P.fond() + `<rect class="e" x="50" y="46" width="220" height="104" rx="8"/><path class="a an-coule" style="stroke-width:4;stroke:#f2b705" d="M196 150H262Q270 150 270 142V54Q270 46 262 46H58Q50 46 50 54V142Q50 150 58 150H124"/>` +
          P.ampoule(160, 40, 20, true) + P.pile(124, 137, 72, 26) + `<circle class="w" cx="50" cy="82" r="6"/><circle class="w" cx="50" cy="116" r="6"/><path class="a" style="stroke-width:6" d="M50 82V116"/>` +
          F.fl(246, 30, 204, 30, true) + T(170, 84, "boucle fermée :", "s") + T(170, 104, "la lampe brille", "s") + P.tg(64, 128, "interrupteur", "s"),
        r: "Le courant ne circule que si le circuit forme une boucle fermée, de la pile à la lampe et retour à la pile. Un seul trou, et tout s'éteint.",
        p: "L'interrupteur ne « donne » pas le courant. Il bouche un trou dans la boucle, rien de plus. C'est un travail de pont-levis." },
      { t: "Ça passe ou ça ne passe pas", c: "Trier conducteurs et isolants", v: "question",
        f: P.fond() + montage(18, true, `<circle class="o" cx="96" cy="144" r="11"/><circle cx="94" cy="144" r="4" fill="#fffaf0" stroke="#141210" stroke-width="2"/><path class="o" d="M106 141H142V147H136V152H130V147H124V152H118V147H106Z"/>`) +
          montage(172, false, `<path class="e" style="stroke:#f6efdd;stroke-width:8" d="M238 144H294"/><rect class="w" style="fill:#e8707f" x="240" y="133" width="52" height="22" rx="5"/><rect x="240" y="133" width="52" height="22" rx="5" fill="url(#p-lum)"/><path class="t" d="M258 133V155"/>`) +
          T(83, 182, "clé : la lampe brille", "s") + T(237, 182, "gomme : rien", "s"),
        r: "Les métaux laissent passer le courant : ce sont des conducteurs. Le plastique, le bois sec, le verre, la gomme l'arrêtent : ce sont des isolants.",
        p: "La mine de ton crayon n'est pas en métal. Pourtant, glissée dans le circuit, elle allume la lampe. De quoi est-elle faite ?" },
    ],
    aimant: [
      { t: "Le ballon et les cheveux", c: "Charger un objet en le frottant", v: "histoire",
        f: P.fond() + `<path class="e" style="stroke-width:2.500" d="M226 128q-10 26 6 60"/><path class="f" style="fill:#d1495b" d="M220 122l6 6l6 -6z"/><ellipse class="f" style="fill:#d1495b" cx="226" cy="70" rx="46" ry="54"/><ellipse cx="226" cy="70" rx="46" ry="54" fill="url(#p-boule)"/>` +
          [[190, 50], [184, 76], [192, 100], [212, 34]].map(([x, y]) => T(x, y + 7, "−", "W")).join("") +
          `<circle class="w" style="fill:#f3c9a0" cx="84" cy="150" r="40"/><circle class="n" cx="72" cy="150" r="4"/><circle class="n" cx="100" cy="146" r="4"/><path class="e" style="stroke-width:3" d="M76 168q12 8 24 -2"/>` +
          P.an("penche", "--a:3deg;--t:1.8s", [[52, 126, 96, 60], [62, 118, 112, 50], [74, 112, 128, 48], [88, 110, 142, 54], [100, 112, 152, 66], [112, 118, 158, 82], [120, 128, 162, 100]].map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1}Q${r1((x1 + x2) / 2 - 12)} ${r1((y1 + y2) / 2 - 16)} ${x2} ${y2}" fill="none" stroke="#6b4423" stroke-width="3.5" stroke-linecap="round"/>`).join("")) +
          [[92, 44], [128, 34], [158, 50]].map(([x, y]) => T(x, y, "+", "s")).join("") + T(276, 150, "ballon", "s") + T(276, 170, "frotté", "s"),
        r: "En frottant un ballon sur ses cheveux, on le charge d'électricité statique. Deux objets chargés de façon opposée s'attirent : les cheveux se dressent vers le ballon.",
        p: "Les Grecs anciens frottaient de l'ambre, une résine dorée, pour attirer des brins de paille. Ambre se disait « êlektron ». Le mot électricité vient de là." },
      { t: "Le dessin de la limaille", c: "Rendre visible le champ d'un aimant", v: "voix",
        f: P.fond() + grains(160, 100, 50) + P.ombre(164, 120, 56, 6) + `<rect class="w" style="fill:#d1495b" x="108" y="84" width="52" height="32" rx="3"/><rect class="w" style="fill:#2b78c5" x="160" y="84" width="52" height="32" rx="3"/><rect x="108" y="84" width="104" height="32" rx="3" fill="url(#p-lum)"/>` +
          T(134, 108, "N", "W") + T(186, 108, "S", "W"),
        r: "Autour d'un aimant, il y a un champ magnétique. On ne le voit pas, mais la limaille de fer s'aligne dessus et en dessine les lignes, d'un pôle à l'autre.",
        p: "Nous sommes dix mille grains de limaille. Personne ne nous a dit où nous mettre. On a senti l'aimant, et on s'est alignés. Le dessin, c'est lui, pas nous." },
      { t: "La Terre est un aimant", c: "Comprendre pourquoi la boussole indique le nord", v: "absurde",
        f: P.fond("nuit") + [[-1, 0], [1, 1]].map(([s, sw]) => [30, 56].map((a) => `<path d="M120 42C${120 + s * (40 + a)} ${-a * .6} ${120 + s * (40 + a)} ${200 + a * .6} 120 158" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 5" opacity=".7"/>`).join("")).join("") +
          `<circle cx="120" cy="100" r="58" fill="url(#p-terre)" stroke="#141210" stroke-width="4"/><path d="M92 70q14 -12 30 -4q10 10 -2 22q-18 8 -28 -18zM126 112q20 -6 26 12q-6 22 -22 16q-10 -12 -4 -28z" fill="#6fbf73" opacity=".85"/>` +
          `<rect class="w" style="fill:#2b78c5" x="108" y="62" width="24" height="38"/><rect class="w" style="fill:#d1495b" x="108" y="100" width="24" height="38"/>` + T(120, 88, "S", "s W") + T(120, 126, "N", "s W") +
          T(120, 28, "pôle Nord", "s W") + T(120, 188, "pôle Sud", "s W") + `<circle class="w" cx="258" cy="100" r="30"/>` + P.reflet(258, 100, 30) + P.an("penche", "--a:4deg;--t:1.4s", `<path d="M258 76L266 100H250Z" fill="#d1495b" stroke="#141210" stroke-width="2" stroke-linejoin="round"/>`) + `<path d="M258 124L266 100H250Z" fill="#fffaf0" stroke="#141210" stroke-width="2" stroke-linejoin="round"/><circle class="n" cx="258" cy="100" r="3"/>` + T(258, 156, "boussole", "s W"),
        r: "La Terre se comporte comme un énorme aimant. L'aiguille d'une boussole est un petit aimant qui s'aligne dessus : son pôle nord pointe vers le nord.",
        p: "Deux pôles nord se repoussent. Si le nord de la boussole est attiré là-haut, c'est qu'il s'y trouve un pôle sud d'aimant. Le pôle Nord est un pôle sud. Personne n'a osé refaire les cartes." },
      { t: "Le clou qui attrape", c: "Fabriquer un aimant avec du courant", v: "defi",
        f: P.fond() + `<path class="e" style="stroke:#c8733a;stroke-width:3.500" d="M96 96V150H112M208 96V172H190V150H182"/>` + `<rect x="60" y="70" width="190" height="12" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/><path d="M250 70L268 76L250 82Z" fill="#b5b5b5" stroke="#141210" stroke-width="3" stroke-linejoin="round"/><rect x="50" y="62" width="10" height="28" rx="2" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/>` +
          Array.from({ length: 12 }, (_, i) => `<path d="M${94 + 10 * i} 96L${100 + 10 * i} 56" fill="none" stroke="#141210" stroke-width="8" stroke-linecap="round"/><path d="M${94 + 10 * i} 96L${100 + 10 * i} 56" fill="none" stroke="#c8733a" stroke-width="4.5" stroke-linecap="round"/>`).join("") +
          P.pile(112, 138, 70, 26) + trombone(266, 80, -12) + trombone(274, 104, 14) + trombone(258, 82, 34) + T(160, 36, "fil de cuivre enroulé", "s") + P.tg(222, 160, "pile 1,5 V", "s") + T(40, 118, "clou", "s"),
        r: "Un fil parcouru par un courant devient un aimant. Enroulé autour d'un clou en fer, il l'aimante tant que le courant passe. On coupe : le clou lâche tout.",
        p: "Avec un adulte : enroule trente tours de fil isolé autour d'un grand clou, relie les bouts à une pile de 1,5 V, approche des trombones. Débranche vite, le fil chauffe." },
    ],
    rayon: [
      { t: "Le théâtre d'ombres", c: "Comprendre comment se forme une ombre", v: "defi",
        f: P.fond("nuit") + `<path d="M34 100L280 14V33.300L120 76Z" fill="#ffe66b" opacity=".55"/><path d="M34 100L120 124L280 166.700V186Z" fill="#ffe66b" opacity=".55"/><path d="M34 100L120 76V124Z" fill="#ffe66b" opacity=".55"/>` +
          `<path d="M34 100L280 33.300M34 100L280 166.700" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5"/>` + P.ampoule(30, 100, 14, true).replace(/<rect class="g"[^>]*>/, "") +
          `<rect class="w" x="280" y="10" width="12" height="180"/><rect class="n" x="280" y="33.300" width="12" height="133.400"/><path class="e" style="stroke:#c98f4e" d="M120 124V176"/><rect class="n" x="116" y="76" width="8" height="48" rx="2" stroke="#fff" stroke-width="1.500"/>` +
          T(34, 140, "lampe", "s W") + T(148, 190, "objet", "s W") + T(246, 104, "ombre", "s W") + T(250, 194, "écran", "s W"),
        r: "La lumière avance en ligne droite. Un objet qui lui barre la route laisse derrière lui une ombre. Plus l'objet est près de la lampe, plus l'ombre est grande.",
        p: "Ce soir, une lampe, un mur, tes deux mains. Fais un loup. Approche les mains de la lampe : le loup grandit. Jusqu'où, avant qu'il devienne flou ?" },
      { t: "Le billard", c: "Prévoir où repart un rayon sur un miroir", v: "question",
        f: P.fond() + P.sect(160, 150, 44, 317.7, 360, "o") + P.sect(160, 150, 44, 0, 42.3, "o") + `<rect x="30" y="150" width="260" height="12" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/><path class="t" d="M${Array.from({ length: 13 }, (_, i) => `${40 + 20 * i} 162l-8 10`).join("M")}"/>` +
          `<path class="d" d="M160 150V30"/>` + F.fl(60, 40, 114, 99.4) + `<path class="a" d="M114 99.400L160 150L206 99.400"/>` + F.fl(206, 99.4, 260, 40) + T(137, 96, "42°", "s") + T(184, 96, "42°", "s") + T(262, 190, "miroir", "s") + T(40, 28, "arrivée", "s") + T(280, 28, "départ", "s"),
        r: "Sur un miroir, la lumière rebondit comme une boule de billard sur la bande : elle repart avec le même angle qu'à l'arrivée.",
        p: "Le miroir échange ta gauche et ta droite. Alors pourquoi n'échange-t-il pas le haut et le bas ?" },
      { t: "Rouge plus vert", c: "Mélanger des lumières colorées", v: "absurde",
        f: `<g style="isolation:isolate"><rect width="320" height="200" fill="#0b0b10"/><circle style="mix-blend-mode:screen" cx="126" cy="84" r="48" fill="#ff0000"/><circle style="mix-blend-mode:screen" cx="194" cy="84" r="48" fill="#00ff00"/><circle style="mix-blend-mode:screen" cx="160" cy="140" r="48" fill="#0000ff"/></g>` +
          `<path d="M160 30V58" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` + T(160, 24, "jaune", "s W") + T(42, 90, "rouge", "s W") + T(280, 90, "vert", "s W") + T(84, 184, "bleu", "s W") + T(160, 112, "blanc", "s"),
        r: "Les écrans fabriquent toutes les couleurs avec trois lumières : rouge, verte et bleue. Rouge et vert ensemble donnent du jaune. Les trois ensemble donnent du blanc.",
        p: "Regarde un écran à la loupe : il n'y a pas un seul point jaune dedans. Le jaune que tu vois n'existe que dans ta tête, qui additionne sans te demander ton avis." },
    ],
  });
}
