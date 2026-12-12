// Les cartes du collège, lot 3 : l'archipel de L'Étincelle (5 décembre 2026). Neuf cartes, une par étape « C » des deux îles.
// Deux d'entre elles existaient au cran 1 (iles-physique.js) : réécrites en entier, elles remplacent l'ancienne. Le kit de dessin est
// celui du primaire (P). Trois refs (Retour vers le futur, Jurassic Park, Minecraft), dans la règle d'OCEAN.md § 5.
const COLLEGE_3 = {};
{
  const fill = (k) => ` style="fill:${k}"`;
  // Un fil de circuit, sur lequel courent des tirets jaunes (le courant)
  const fil = (d) => `<path class="e" d="${d}"/><path class="a an-coule" style="stroke-width:4;stroke:#f2b705" d="${d}"/>`;
  // Un appareil de mesure rond : A ou V
  const appareil = (cx, cy, lettre) => P.boule(cx, cy, 16, "w", ` style="stroke-width:3"`) + T(cx, cy + 6, lettre, "s");
  // Une résistance : un pavé rayé sur le fil
  const resistance = (x, y, w, h) => P.pave(x, y, w, h, "w", 4, fill("#e6d6b4")) + [.25, .5, .75].map((p) => `<path class="t" d="M${r1(x + w * p)} ${y}V${y + h}"/>`).join("");
  // Un aimant droit couché : le nord en couleur, le sud en clair
  const aimant = (x, y, w, h) => P.pave(x, y, w / 2, h, "f", 3) + P.pave(x + w / 2, y, w / 2, h, "w", 3) + T(x + w / 4, y + h / 2 + 6, "N", "s W") + T(x + 3 * w / 4, y + h / 2 + 6, "S", "s");
  // Une bobine vue de côté : n spires
  const bobine = (x, cy, n, pas, ry) => Array.from({ length: n }, (_, i) => `<ellipse class="e" style="stroke-width:3" cx="${x + i * pas}" cy="${cy}" rx="${r1(pas * .55)}" ry="${ry}"/>`).join("");
  // Une boussole : le boîtier, l'aiguille rouge et blanche tournée de a degrés
  const boussole = (cx, cy, r, a) => P.boule(cx, cy, r, "w", ` style="stroke-width:3"`) +
    `<g transform="rotate(${a} ${cx} ${cy})"><path d="M${cx} ${cy - r + 6}L${cx + 5} ${cy}L${cx - 5} ${cy}Z" fill="#d1495b"/><path d="M${cx} ${cy + r - 6}L${cx + 5} ${cy}L${cx - 5} ${cy}Z" fill="#fffaf0" stroke="#141210" stroke-width="1.5"/></g><circle class="n" cx="${cx}" cy="${cy}" r="3"/>`;
  // Un citron : la peau, le reflet, le bout
  const citron = (cx, cy) => P.ombre(cx + 2, cy + 34, 44, 6) + `<ellipse class="w"${fill("#f2d93b")} cx="${cx}" cy="${cy}" rx="46" ry="30"/><circle class="w"${fill("#e4c62a")} cx="${cx + 46}" cy="${cy}" r="6"/>` + P.reflet(cx, cy, 30);

  Object.assign(COLLEGE_3, {
    circuit: [
      { t: "Le débit", c: "Mesurer l'intensité d'un courant", v: "voix",
        f: P.fond() + fil("M190 150H262Q270 150 270 142V54Q270 46 262 46H58Q50 46 50 54V142Q50 150 58 150H118") + P.ampoule(160, 40, 20, true) + P.pile(118, 137, 72, 26) +
          appareil(50, 98, "A") + T(84, 104, "2 A", "s") + appareil(270, 98, "A") + T(236, 104, "2 A", "s") +
          T(160, 92, "la même", "s") + T(160, 112, "partout", "s") + T(160, 184, "l'ampèremètre, en série", "s"),
        r: "L'intensité I mesure le débit de charges dans le fil, en ampères : 1 A, c'est un coulomb par seconde, six milliards de milliards d'électrons. On la mesure avec un ampèremètre branché en série. Dans une boucle sans embranchement, elle est la même partout : rien ne se perd en route.",
        p: "« Je suis l'ampère. On me prend pour une vitesse : je suis un débit. Six milliards de milliards d'électrons par seconde devant l'ampèremètre, et chacun avance moins vite qu'un escargot. Ce qui va vite, c'est la poussée, pas les électrons. »" },
      { t: "La hauteur de chute", c: "Mesurer une tension", v: "annonce", ref: "Jurassic Park",
        f: P.fond("ciel") + `<rect class="b" x="16" y="30" width="70" height="30" rx="4"/><rect x="16" y="30" width="70" height="30" rx="4" fill="url(#p-lum)"/>` +
          `<rect x="74" y="60" width="14" height="96" fill="url(#p-eau)" stroke="#141210" stroke-width="2"/>` + P.ombre(100, 170, 50, 5) + `<rect class="b" x="16" y="156" width="110" height="14" rx="4"/>` +
          F.fl(106, 150, 106, 66, true) + F.fl(106, 66, 106, 150, true) + P.tg(116, 112, "hauteur", "s") + P.tg(116, 132, "= tension", "s") +
          P.pile(196, 40, 60, 24) + T(226, 84, "4,5 V", "s") + `<rect class="g" x="206" y="104" width="40" height="40" rx="4"/><rect class="n" x="214" y="112" width="24" height="24" rx="2"/><circle cx="220" cy="118" r="3" fill="#fff"/><circle cx="232" cy="130" r="3" fill="#fff"/>` +
          T(226, 164, "230 V", "s") + P.tg(262, 50, "ligne :", "s") + P.tg(262, 70, "400 kV", "s") + appareil(284, 118, "V"),
        r: "La tension U, en volts, est la différence de niveau électrique entre deux points : comme la hauteur d'une chute d'eau, elle pousse le courant. On la mesure avec un voltmètre branché en dérivation, aux bornes de l'appareil. Une pile plate : 4,5 V ; une prise : 230 V ; une ligne à haute tension : 400 000 V.",
        p: "Clôture de 10 000 volts cherche dinosaures à contenir. Dix mille volts, c'est une grande hauteur de chute ; avec peu de courant derrière, ça pique sans tuer. Ne fonctionne plus quand l'informaticien coupe tout pour aller voler des embryons." },
      { t: "Le frein", c: "Utiliser la loi d'Ohm", v: "pince", ref: "Minecraft",
        f: P.fond() + fil("M190 150H262Q270 150 270 142V54Q270 46 262 46H58Q50 46 50 54V142Q50 150 58 150H118") + resistance(124, 32, 72, 28) + P.pile(118, 137, 72, 26) +
          T(160, 52, "3 Ω", "s") + T(160, 104, "U = R × I", "X") + T(160, 128, "6 V = 3 Ω × 2 A", "s") + T(30, 100, "6 V", "s") + T(292, 100, "2 A", "s") + F.fl(214, 172, 150, 172, true) + T(160, 194, "le courant", "s"),
        r: "U = R × I. La résistance R, en ohms, freine le courant : pour une même tension, plus elle est grande, moins il passe d'intensité. Avec 6 V et 3 Ω, il passe 2 A ; avec 6 Ω, 1 A. Un fil long et fin résiste plus qu'un fil court et gros.",
        p: "Dans Minecraft, un signal de redstone part à 15 et perd 1 à chaque bloc de poussière : au seizième bloc, plus rien, il faut un répéteur. Un vrai fil fait pareil, en plus discret. Chaque mètre a sa résistance, et la ligne à haute tension est une longue suite de répéteurs." },
      { t: "La facture", c: "Calculer une puissance et une énergie", v: "chiffre", ref: "Retour vers le futur",
        f: P.fond() + P.ombre(70, 168, 40, 5) + `<path class="w" d="M34 160V76Q34 60 50 60H90Q106 60 106 76V160Z"/><path class="w" d="M106 90Q130 96 118 128L106 124"/><rect class="g" x="52" y="46" width="36" height="14" rx="4"/>` + P.lum("M34 160V76Q34 60 50 60H90Q106 60 106 76V160Z") +
          P.an("bat", "--o:.3;--t:1.1s", `<ellipse cx="70" cy="56" rx="30" ry="10" fill="url(#p-halo)"/>`) + T(70, 182, "2 000 W", "s") +
          P.ombre(236, 170, 44, 5) + P.pave(196, 50, 80, 110, "g", 6) + `<rect class="n" x="206" y="62" width="60" height="30" rx="3"/>` + T(236, 84, "0,1", "s W") + T(236, 116, "kWh", "s") + `<circle class="w" cx="236" cy="140" r="8"/>` +
          T(160, 36, "P = U × I") + T(160, 110, "3 min", "s") + F.fl(118, 120, 186, 120) + T(160, 150, "E = P × t", "s"),
        r: "La puissance P = U × I, en watts, dit à quelle vitesse l'énergie est consommée. L'énergie E = P × t se compte en joules, ou en kilowattheures sur la facture : 1 kWh, c'est 1 000 W pendant 1 h, soit 3,6 millions de joules. Une bouilloire de 2 000 W pendant 3 minutes : 0,1 kWh.",
        p: "Doc Brown a besoin de 1,21 gigawatt, 1,21 milliard de watts : six cent mille bouilloires. Mais une puissance n'est pas une énergie : tenue une seconde, ça fait 336 kWh, une soixantaine d'euros sur la facture. Le voyage dans le temps est bon marché ; c'est la foudre qui est dure à commander." },
      { t: "Le fil qui chauffe", c: "Reconnaître l'effet Joule", v: "defi",
        f: P.fond() + fil("M60 150H40Q30 150 30 140V50Q30 40 40 40H270Q280 40 280 50V140Q280 150 270 150H140") + P.pile(60, 137, 80, 26) +
          P.an("bat", "--o:.35;--t:.9s", `<path d="M96 40H224" fill="none" stroke="#ff6a2a" stroke-width="16" stroke-linecap="round" opacity=".55"/>`) + `<path d="M96 40H224" fill="none" stroke="#d1495b" stroke-width="5" stroke-linecap="round"/>` +
          P.thermo(244, 62, 112, 76, "#d1495b") + T(120, 80, "P = R × I²") + T(120, 104, "courant × 2", "s") + T(120, 124, "chaleur × 4", "s"),
        r: "Un courant qui traverse une résistance la chauffe : c'est l'effet Joule, et la puissance perdue en chaleur vaut P = R × I². Doubler le courant, c'est quadrupler la chaleur. Le grille-pain, la bouilloire et le radiateur sont des résistances qui ne font que ça ; dans un fil ordinaire, c'est une perte, et c'est pour ça que les lignes sont à haute tension.",
        p: "Pose la main sur le chargeur du téléphone au bout d'une heure, puis sur le câble d'une lampe LED : le premier est tiède, le second froid. Puis cherche tout ce qui chauffe dans la maison sans flamme : grille-pain, sèche-cheveux, bouilloire. Rien que des fils qui freinent." },
      { t: "Le citron", c: "Comprendre comment une pile pousse le courant", v: "histoire",
        f: P.fond() + citron(90, 120) + `<path d="M62 100L58 70" stroke="#8d8d8d" stroke-width="6" stroke-linecap="round"/><path d="M62 100L58 70" stroke="#d9d9d9" stroke-width="2" stroke-linecap="round" transform="translate(-1 0)"/>` + T(34, 86, "zinc", "s") +
          `<rect x="112" y="78" width="10" height="34" rx="2" fill="#c8793a" stroke="#141210" stroke-width="2" transform="rotate(-10 117 95)"/>` + T(146, 70, "cuivre", "s") +
          `<path class="e" style="stroke-width:3" d="M58 70V36H230V60M117 78V36"/>` + `<path class="e" style="stroke-width:3" d="M230 60H240"/>` + P.ampoule(230, 84, 14, true) + T(230, 128, "0,9 V", "s") +
          T(240, 160, "quatre citrons", "s") + T(240, 180, "pour une LED", "s") + T(80, 182, "deux métaux", "s"),
        r: "Une pile, c'est deux métaux différents et un liquide qui conduit, l'électrolyte : la réaction chimique entre eux pousse les électrons d'un métal vers l'autre. Un clou en zinc et une pièce en cuivre plantés dans un citron donnent 0,9 V ; quatre citrons en série font luire une LED.",
        p: "En 1780, Luigi Galvani fait bouger des cuisses de grenouille mortes en les touchant avec deux métaux. Il croit à une électricité animale. Volta comprend que ce sont les métaux : la grenouille n'était que le citron." },
    ],
    aimant: [
      { t: "L'aiguille qui sursaute", c: "Montrer qu'un courant crée un champ magnétique", v: "question",
        f: P.fond() + fil("M110 160H40Q30 160 30 150V50Q30 40 40 40H270Q280 40 280 50V150Q280 160 270 160H190") + P.pile(110, 147, 80, 26) +
          `<path class="e" style="stroke-width:6" d="M80 40H240"/>` + P.ombre(160, 118, 34, 5) + P.an("penche", "--a:16deg;--t:1.4s", boussole(160, 86, 30, -70)) +
          P.tg(206, 96, "courant :", "s") + P.tg(206, 116, "l'aiguille", "s") + P.tg(206, 136, "tourne", "s") + T(160, 56, "fil", "s"),
        r: "Un courant électrique crée un champ magnétique autour du fil qui le porte : une boussole posée près du fil se met en travers dès que le courant passe, et se retourne si on inverse le courant. Ørsted l'observe en 1820, en plein cours : pour la première fois, électricité et magnétisme se touchent.",
        p: "Pose une boussole sous un fil, ferme le circuit : l'aiguille sursaute et se couche en travers du fil. Retourne la pile : elle se couche de l'autre côté. Et si tu poses la boussole au-dessus du fil, de quel côté va-t-elle ?" },
      { t: "Ça tourne", c: "Expliquer le moteur électrique", v: "pince",
        f: P.fond() + P.pave(20, 70, 50, 60, "f", 4) + T(45, 106, "N", "W") + P.pave(250, 70, 50, 60, "w", 4) + T(275, 106, "S") +
          P.an("tourne", "--t:2.4s", `<rect class="o" x="110" y="86" width="100" height="28" rx="4"/><rect x="110" y="86" width="100" height="28" rx="4" fill="url(#p-lum)"/><path class="t" d="M130 86V114M150 86V114M170 86V114M190 86V114"/>`) +
          `<circle class="n" cx="160" cy="100" r="5"/>` + `<path class="e" d="M160 114V150"/>` + P.pile(130, 150, 60, 22) +
          T(160, 40, "une bobine, un aimant", "s") + T(160, 184, "on inverse le courant à chaque demi-tour", "s"),
        r: "Dans un moteur, une bobine parcourue par un courant devient un aimant et se tourne pour s'aligner avec l'aimant fixe. Juste avant qu'elle y arrive, on inverse le courant : elle repart pour un demi-tour. Et ainsi de suite, des milliers de fois par minute.",
        p: "Un moteur électrique, c'est un aimant qui essaie de se mettre d'accord avec une bobine, et qu'on empêche de finir sa phrase : à chaque demi-tour, on lui change le courant. Il tourne de rage. Les voitures électriques en ont fait un métier." },
      { t: "Bouger pour allumer", c: "Fabriquer du courant avec un aimant", v: "chiffre",
        f: P.fond() + P.an("va", "--dx:46px;--t:1.1s", P.ombre(54, 128, 36, 5) + aimant(20, 84, 70, 34)) + F.fl(60, 60, 120, 60) +
          bobine(146, 101, 5, 16, 34) + `<path class="e" d="M146 135V168H272V124M210 67V34H272V80"/>` + P.ampoule(272, 102, 20, true) +
          T(216, 184, "ça bouge : ça s'allume", "s") + T(200, 26, "immobile : rien", "s"),
        r: "Un aimant qui bouge près d'une bobine y fait naître une tension, donc un courant si le circuit est fermé : c'est l'induction. Plus l'aimant va vite et plus la bobine a de spires, plus la tension est grande. Un aimant immobile ne fait rien : c'est le changement qui compte. La dynamo du vélo et l'alternateur d'une centrale font la même chose.",
        p: "Barrage, éolienne, centrale nucléaire ou à gaz : au bout, c'est toujours un aimant qu'on fait tourner devant une bobine. Plus de neuf dixièmes de l'électricité du monde sortent de là. Le panneau solaire est le seul à tricher." },
    ],
  });
}

rangerAuCollege(COLLEGE_3);
