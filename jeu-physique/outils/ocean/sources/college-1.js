// Les cartes du collège, lot 1 : l'archipel des Nombres (4 décembre 2026). Vingt-trois cartes, une par étape « C »
// des six îles. Cinq d'entre elles existaient déjà au cran 1 (iles-maths.js) : elles sont réécrites ici en entier,
// au cran 2, et remplacent l'ancienne ; le dessin à plat reste dans « plat ». Le kit de dessin est celui du primaire (P).
// Les formes d'humour : jamais deux fois la même sur une île, cartes du primaire comprises (un essai le vérifie).
const COLLEGE = {};
{
  const fill = (k) => ` style="fill:${k}"`;
  const rayons = (cx, cy, r, n, cls = "e") => Array.from({ length: n }, (_, i) => { const [x, y] = P.pt(cx, cy, r, 360 * i / n); return `<path class="${cls}" d="M${cx} ${cy}L${x} ${y}"/>`; }).join("");
  // Une pizza : la croûte, la pâte, k parts coloriées sur n, les rayons, le reflet.
  const pizza = (cx, cy, r, n, k, cls = "f") =>
    P.ombre(cx + 3, cy + r + 8, r, 5) + `<circle class="w"${fill("#d9a866")} cx="${cx}" cy="${cy}" r="${r}"/><circle cx="${cx}" cy="${cy}" r="${r - 7}" fill="#fff0c9"/>` +
    (k > 0 ? P.sect(cx, cy, r - 7, 0, 360 * k / n, cls, ` style="stroke-width:0"`) : "") +
    [[.4, -.45], [.55, .25], [.25, .6], [-.3, .35], [-.5, -.2]].map(([dx, dy]) => `<circle cx="${r1(cx + dx * r)}" cy="${r1(cy + dy * r)}" r="${r1(r * .11)}" fill="#141210" opacity=".28"/>`).join("") +
    rayons(cx, cy, r - 7, n) + P.reflet(cx, cy, r);
  // Une boule qui porte un nombre.
  const bille = (x, y, t, cls = "w", r = 19) => P.boule(x, y, r, cls, ` style="stroke-width:3"`) + T(x, y + 7, t);
  // Une étiquette de prix : un carton percé d'un trou, avec sa ficelle.
  const etiquette = (x, y, t, cls = "w") => P.ombre(x + 36, y + 58, 30, 4) + `<path class="t" d="M${x + 12} ${y + 10}q-8 -16 4 -22"/>` + P.pave(x, y, 70, 52, cls, 8) +
    `<circle class="w" style="stroke-width:3" cx="${x + 12}" cy="${y + 11}" r="4"/>` + T(x + 38, y + 38, t, "G");
  // Un phare : la tour rayée, la lanterne, son halo qui bat.
  const phare = (x, base, h, t) =>
    P.ombre(x, base + 4, 30, 4) + `<path class="w" d="M${x - 18} ${base}L${x - 11} ${base - h}H${x + 11}L${x + 18} ${base}Z"/>` +
    [.2, .5, .8].map((p) => { const y = r1(base - h * p), w = r1(11 + 7 * p); return `<path class="f" style="stroke-width:2" d="M${r1(x - w)} ${y}H${r1(x + w)}V${y + 10}H${r1(x - w - 1)}Z"/>`; }).join("") +
    P.lum(`M${x - 18} ${base}L${x - 11} ${base - h}H${x + 11}L${x + 18} ${base}Z`) +
    P.an("bat", `--o:.1;--t:${t}`, `<circle cx="${x}" cy="${base - h - 12}" r="30" fill="url(#p-halo)"/>`) +
    `<rect class="g" x="${x - 13}" y="${base - h - 4}" width="26" height="6" rx="2"/>` + P.boule(x, base - h - 12, 10, "o", ` style="stroke-width:3"`);
  // La spirale de Théodore : des triangles rectangles collés, de côté 1, dont les hypoténuses valent √2, √3, √4…
  const escargot = (ox, oy, u, n) => {
    const pts = [[ox + u, oy]];
    for (let k = 1; k < n; k++) {
      const [px, py] = pts[k - 1], vx = px - ox, vy = py - oy, l = Math.hypot(vx, vy);
      pts.push([r1(px + u * vy / l), r1(py - u * vx / l)]);
    }
    let s = "";
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1];
      s += `<path class="${k % 2 ? "w" : "f"}" style="stroke-width:3" d="M${ox} ${oy}L${ax} ${ay}L${bx} ${by}Z"/>`;
    }
    // Le « 1 » des deux premiers côtés neufs, posé un peu à l'extérieur, dans le prolongement du centre.
    for (let k = 0; k < 2; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1], mx = (ax + bx) / 2, my = (ay + by) / 2, d = Math.hypot(mx - ox, my - oy);
      s += `<text x="${r1(mx + 11 * (mx - ox) / d)}" y="${r1(my + 11 * (my - oy) / d + 5)}" class="s">1</text>`;
    }
    // Une racine au bout de certains sommets, à l'extérieur de la coquille.
    const bout = (k, t) => { const [x, y] = pts[k], d = Math.hypot(x - ox, y - oy); return T(r1(x + 16 * (x - ox) / d), r1(y + 16 * (y - oy) / d + 6), t, "s"); };
    return { s, pts, bout };
  };
  const sup = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻" };
  const puiss = (n) => String(n).split("").map((c) => sup[c]).join("");

  Object.assign(COLLEGE, {
    parts: [
      { t: "Les restes du frigo", c: "Additionner deux fractions", v: "absurde",
        f: P.fond() + pizza(56, 76, 38, 2, 1) + T(108, 84, "+") + pizza(160, 76, 38, 3, 1, "o") + T(212, 84, "=") +
          pizza(264, 76, 38, 6, 5, "f") + P.sect(264, 76, 31, 180, 300, "o", ` style="stroke-width:0"`) + rayons(264, 76, 31, 6) + P.reflet(264, 76, 38) +
          P.frac(56, 146, "1", "2") + P.frac(160, 146, "1", "3") + P.frac(264, 146, "5", "6") + T(160, 192, "3/6 + 2/6 = 5/6", "s"),
        r: "1/2 + 1/3 = 3/6 + 2/6 = 5/6. On recoupe tout en parts de même taille, puis on compte les parts.",
        p: "Une demi-tarte plus un tiers de tarte : il manque un sixième pour refaire une tarte entière. Quelqu'un s'est servi." },
      { t: "La moitié du tiers", c: "Multiplier deux fractions", v: "chiffre",
        f: P.fond() + P.ombre(112, 140, 92, 6) + P.pave(20, 44, 180, 90, "w", 6) + `<rect class="f" style="stroke-width:0" x="22" y="46" width="56" height="86" rx="4"/>` +
          `<rect class="o" style="stroke-width:0" x="22" y="46" width="56" height="43" rx="4"/>` + `<path class="e" d="M80 44V134M140 44V134"/><path class="d" d="M20 89H200"/>` +
          P.lum("M20 44h180v90h-180Z") + P.frac(50, 160, "1", "3") + P.tg(70, 158, "du gâteau", "s") +
          P.arc(118, 36, 48, 56, -24) + T(150, 28, "la moitié", "s") +
          T(262, 70, "1/2 × 1/3") + T(262, 118, "= 1/6", "G") + T(262, 150, "une part", "s") + T(262, 170, "sur six", "s"),
        r: "1/2 × 1/3 = 1/6. La moitié d'un tiers est un sixième : on multiplie les numérateurs entre eux, et les dénominateurs entre eux.",
        p: "La moitié du gâteau, puis la moitié de ce qui reste, et ainsi de suite dix fois : il reste 1/1024 du gâteau. Pour un gâteau d'un kilo, une miette d'un gramme." },
      { t: "Combien de verres dans la bouteille ?", c: "Diviser par une fraction", v: "annonce",
        f: P.fond() + P.ombre(58, 176, 30, 4) + `<rect class="w" x="46" y="18" width="24" height="26" rx="4"/>` + P.verre(32, 44, 52, 128, 112, "#9bd0ee") + T(58, 110, "2 L", "G") +
          F.fl(96, 110, 124, 110) + [0, 1].map((j) => [0, 1, 2, 3].map((i) => P.ombre(154 + 40 * i, 94 + 66 * j, 14, 2) + P.verre(140 + 40 * i, 50 + 66 * j, 28, 42, 22, "#9bd0ee")).join("")).join("") +
          T(220, 32, "huit quarts de litre", "s") + T(220, 188, "2 ÷ 1/4 = 2 × 4 = 8", "s"),
        r: "2 ÷ 1/4 = 2 × 4 = 8. Diviser par un quart, c'est compter les quarts : il y en a quatre par litre. Diviser par une fraction, c'est multiplier par la fraction retournée.",
        p: "Bouteille de deux litres cherche verres d'un quart de litre pour soirée. Huit places disponibles. Verres d'un demi-litre s'abstenir : il n'y aurait que quatre invités." },
    ],
    zero: [
      { t: "Rendre une dette", c: "Soustraire un nombre relatif", v: "voix",
        f: P.fond() + `<path class="e" d="M24 112H296"/>` + Array.from({ length: 12 }, (_, i) => `<path class="${i === 3 ? "e" : "t"}" d="M${36 + 22 * i} ${i === 3 ? 100 : 104}V${i === 3 ? 124 : 120}"/>`).join("") +
          [[-3, 0], [0, 3], [5, 8], [8, 11]].map(([n, i]) => T(36 + 22 * i, 146, String(n).replace("-", "−"), "s")).join("") +
          P.arc(216, 100, 276, 100, -34) + P.boule(212, 112, 10) + P.boule(278, 112, 10, "o") + T(246, 48, "− (−3)", "G") + T(246, 70, "c'est + 3", "s") +
          P.ombre(74, 60, 36, 4) + P.pave(40, 24, 68, 32, "w", 6) + T(74, 47, "dette 3", "s") + `<path class="e" style="stroke:#d1495b" d="M44 28L104 52M104 28L44 52"/>` +
          T(160, 184, "5 − (−3) = 5 + 3 = 8"),
        r: "5 − (−3) = 5 + 3 = 8. Enlever une dette de 3, c'est gagner 3. Soustraire un nombre, c'est ajouter son opposé.",
        p: "« Je suis −3, une dette de trois billes. On vient de me retirer du compte, et le compte a grossi. Je ne sers qu'à être enlevé : c'est là que je suis utile. »" },
      { t: "Le miroir du zéro", c: "Trouver l'opposé d'un nombre", v: "defi",
        f: P.fond() + `<path class="e" d="M24 124H296"/>` + Array.from({ length: 11 }, (_, i) => `<path class="t" d="M${30 + 26 * i} 116V132"/>`).join("") +
          T(56, 156, "−4", "s") + T(160, 156, "0", "s") + T(264, 156, "4", "s") +
          `<rect x="154" y="34" width="12" height="100" rx="3" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/>` +
          P.boule(264, 124, 11) + `<circle class="w" cx="56" cy="124" r="11"/><circle class="d" cx="56" cy="124" r="11"/>` +
          F.fl(166, 78, 258, 78, true) + F.fl(154, 78, 62, 78, true) + T(212, 70, "4", "s") + T(108, 70, "4", "s") +
          T(264, 40, "4") + T(56, 40, "−4") + T(160, 186, "4 + (−4) = 0"),
        r: "L'opposé de 4 est −4 ; l'opposé de −4 est 4 : le reflet de l'autre côté du zéro, à la même distance. Un nombre plus son opposé fait toujours 0.",
        p: "Pose un petit miroir debout sur le zéro d'une règle graduée et lis ce que le 4 devient. Puis pose-le sur le 3 : qui est le reflet du 5 ?" },
      { t: "Moins par moins", c: "Multiplier deux nombres relatifs", v: "histoire",
        f: P.fond() + P.ombre(110, 184, 82, 5) + [["×", 0, 0, "g"], ["+", 1, 0, "g"], ["−", 2, 0, "g"], ["+", 0, 1, "g"], ["−", 0, 2, "g"], ["+", 1, 1, "w"], ["−", 2, 1, "w"], ["−", 1, 2, "w"], ["+", 2, 2, "o"]]
          .map(([s, i, j, cls]) => P.pave(28 + 54 * i, 16 + 54 * j, 50, 50, cls, 6) + T(53 + 54 * i, 51 + 54 * j, s, "X")).join("") +
          T(252, 58, "(−3) × (−2)") + T(252, 98, "= +6", "G") + T(252, 140, "deux moins", "s") + T(252, 160, "font un plus", "s"),
        r: "(−3) × (−2) = +6. Deux signes pareils donnent plus. Deux signes contraires donnent moins.",
        p: "En 628, le mathématicien indien Brahmagupta écrit la règle avec des mots d'argent : le produit de deux dettes est une fortune. Personne n'a fait plus court depuis." },
    ],
    recette: [
      { t: "La quatrième case", c: "Trouver la quatrième proportionnelle", v: "question",
        f: P.fond() + [["3 kg", 0, 0, "w"], ["5 kg", 1, 0, "w"], ["7,20 €", 0, 1, "w"], ["?", 1, 1, "o"]].map(([s, i, j, cls]) => P.pave(14 + 70 * i, 40 + 56 * j, 66, 52, cls, 6) + T(47 + 70 * i, 74 + 56 * j, s)).join("") +
          `<path class="a" style="stroke-width:5;opacity:.85" d="M47 66L117 122M117 66L47 122"/>` +
          T(236, 60, "3 × ? = 5 × 7,20", "s") + T(236, 94, "? = 36 ÷ 3", "s") + T(236, 134, "= 12 €", "G") + T(160, 184, "les produits en croix sont égaux", "s"),
        r: "Si 3 kg coûtent 7,20 €, alors 5 kg coûtent 5 × 7,20 ÷ 3 = 12 €. Dans un tableau de proportionnalité, les produits en croix sont égaux : 3 × 12 = 5 × 7,20.",
        p: "Le produit en croix marche à tous les coups pour un prix au kilo. Et pour la taille : à 10 ans tu mesures 1,40 m, mesureras-tu 2,80 m à 20 ans ?" },
      { t: "Vingt pour cent de plus", c: "Appliquer un pourcentage", v: "chiffre",
        f: P.fond() + P.ombre(76, 176, 40, 5) + P.pave(42, 76, 68, 96, "f", 6) + T(76, 130, "500 g", "W") +
          P.ombre(236, 176, 40, 5) + P.pave(202, 76, 68, 96, "f", 6) + P.pave(202, 50, 68, 26, "o", 6) + T(236, 69, "+ 20 %", "s") + T(236, 130, "600 g", "W") +
          F.fl(122, 124, 190, 124) + T(156, 110, "× 1,2", "s") + T(160, 30, "20 % de 500 g = 100 g") + T(160, 194, "500 + 100 = 600", "s"),
        r: "20 % de 500 g, c'est 20/100 × 500 = 100 g. Le nouveau paquet pèse 600 g. Multiplier par 1,2 donne le résultat d'un coup : 500 × 1,2 = 600.",
        p: "Un paquet « 20 % de plus » quatre fois de suite : 500 g, 600 g, 720 g, 864 g, puis 1 036,8 g. En quatre offres, le paquet a plus que doublé." },
      { t: "Les soldes qui mentent", c: "Enchaîner deux pourcentages", v: "pique",
        f: P.fond() + etiquette(14, 64, "100") + etiquette(125, 64, "120") + etiquette(236, 64, "96", "o") +
          F.fl(90, 90, 120, 90) + F.fl(201, 90, 231, 90) + T(105, 48, "+ 20 %", "s") + T(216, 48, "− 20 %", "s") + T(160, 160, "100 × 1,2 × 0,8 = 96") + T(160, 186, "pas 100", "s"),
        r: "100 × 1,2 × 0,8 = 96. Monter de 20 % puis baisser de 20 % ne ramène pas au prix de départ : les 20 % de la baisse se prennent sur 120, pas sur 100.",
        p: "Le magasin a monté le prix avant les soldes. Il appelle ça une affaire. Pour lui, c'en est une." },
      { t: "Le lièvre et le chronomètre", c: "Calculer une vitesse moyenne", v: "defi",
        f: P.fond() + P.ombre(66, 142, 36, 4) + `<rect class="g" x="60" y="48" width="12" height="10" rx="2"/><path class="e" d="M66 48V40"/>` + `<circle class="w" cx="66" cy="96" r="38"/>` +
          [0, 90, 180, 270].map((a) => { const [x, y] = P.pt(66, 96, 31, a), [x2, y2] = P.pt(66, 96, 36, a); return `<path class="t" d="M${x} ${y}L${x2} ${y2}"/>`; }).join("") +
          `<path class="e" style="stroke:#d1495b" d="M66 96L66 66"/><circle class="n" cx="66" cy="96" r="4"/>` + P.reflet(66, 96, 38) + T(66, 160, "10 s", "s") +
          `<path class="d" d="M118 60H288"/>` + F.fl(118, 60, 300, 60) + T(210, 44, "100 m", "s") +
          T(210, 102, "100 ÷ 10", "s") + T(210, 136, "= 10 m/s", "G") + T(210, 164, "soit 36 km/h", "s") + T(210, 190, "la tortue : 0,3 km/h", "s"),
        r: "Vitesse moyenne = distance ÷ durée. Le lièvre : 100 m en 10 s, soit 10 m/s. La tortue : 300 m en 1 h, soit 0,3 km/h. Pour comparer, une seule unité : 10 m/s font 36 km/h.",
        p: "Chronomètre-toi sur 20 m dans le couloir, trois fois : en marchant, en marchant vite, en courant. Divise 20 m par chaque temps : voilà tes trois vitesses en m/s. Multiplie par 3,6 pour les km/h." },
      { t: "La droite qui passe par zéro", c: "Reconnaître une fonction linéaire", v: "voix",
        f: P.fond() + [1, 2, 3, 4, 5, 6].map((k) => `<path class="q" d="M${40 + 40 * k} 20V170"/>`).join("") + [25, 50, 75, 100, 125].map((p) => `<path class="q" d="M40 ${170 - p}H300"/>`).join("") +
          `<path class="e" d="M40 20V170H300"/>` + `<path class="a" d="M40 170L256 35"/>` +
          [1, 2, 3, 5].map((k) => P.boule(40 + 40 * k, 170 - 25 * k, 7, "o", ` style="stroke-width:3"`)).join("") +
          T(40, 190, "0", "s") + T(80, 190, "1", "s") + T(120, 190, "2", "s") + T(160, 190, "3", "s") + T(240, 190, "5 kg", "s") +
          P.tg(28, 14, "€", "s") + P.tg(20, 150, "2,5", "s") + P.tg(20, 50, "12,5", "s") + T(230, 150, "prix = 2,5 × masse", "s"),
        r: "Prix = 2,5 × masse. À 2,50 € le kilo, le prix est proportionnel à la masse : c'est une fonction linéaire, f(x) = 2,5x. Sa courbe est une droite qui passe par l'origine, car 0 kg coûte 0 €.",
        p: "« Je suis la droite. Je passe par zéro, c'est mon signe de reconnaissance. Mes cousines qui démarrent plus haut, les fonctions affines, prennent des frais de dossier. »" },
    ],
    briques: [
      { t: "Casser jusqu'au bout", c: "Décomposer un nombre en facteurs premiers", v: "absurde",
        f: P.fond() + `<path class="e" d="M160 44L100 92M160 44L220 92M100 92L64 148M100 92L136 148M220 92L184 148M220 92L256 148"/>` +
          bille(160, 44, "60", "w", 22) + bille(100, 92, "6") + bille(220, 92, "10") + bille(64, 148, "2", "o") + bille(136, 148, "3", "o") + bille(184, 148, "2", "o") + bille(256, 148, "5", "o") +
          T(160, 192, "60 = 2² × 3 × 5"),
        r: "60 = 2 × 2 × 3 × 5 = 2² × 3 × 5. Qu'on casse 60 en 6 × 10 ou en 4 × 15, les briques finales sont les mêmes : chaque nombre a une seule décomposition en facteurs premiers.",
        p: "Un nombre cassé jusqu'au bout donne toujours les mêmes morceaux, quel que soit l'ordre des coups de marteau. N'essayez pas ça avec une assiette." },
      { t: "Le plus grand carreau", c: "Trouver le plus grand diviseur commun", v: "pince",
        f: P.fond() + P.ombre(98, 156, 80, 5) + P.car(16, 30, 4, 3, 40, (i, j) => (i + j) % 2 ? "#fff3d6" : "var(--k)", 3) + `<rect class="e" x="16" y="30" width="157" height="117"/>` +
          T(36, 56, "60", "s W") + T(94, 172, "240 cm × 180 cm", "s") +
          T(250, 52, "PGCD = 60") + T(250, 90, "4 × 3 carreaux", "s") + T(250, 112, "de 60 cm", "s") + T(250, 150, "rien à couper", "s"),
        r: "PGCD(240 ; 180) = 60. C'est le plus grand carreau carré qui pave la pièce sans rien couper : 4 carreaux sur 3. Les diviseurs communs de 240 et 180 sont exactement les diviseurs de 60.",
        p: "Douze grands carreaux à poser, au lieu de 432 petits de 10 cm. Le carreleur vous remercie." },
      { t: "Les deux phares", c: "Trouver le plus petit multiple commun", v: "question",
        f: P.fond() + phare(70, 142, 86, "1.5s") + phare(200, 142, 70, "2s") + T(70, 164, "6 s", "s") + T(200, 164, "8 s", "s") +
          `<path class="e" d="M40 184H300"/>` + [6, 12, 18].map((s) => `<path class="a" style="stroke-width:4" d="M${40 + 10 * s} 176V184"/>`).join("") +
          [8, 16].map((s) => `<path class="e" style="stroke:#f2b705;stroke-width:4" d="M${40 + 10 * s} 184V192"/>`).join("") + P.boule(280, 184, 8, "o", ` style="stroke-width:3"`) +
          T(282, 172, "24 s", "s") + T(272, 40, "ensemble") + T(272, 64, "toutes les", "s") + T(272, 100, "24 s", "G"),
        r: "PPCM(6 ; 8) = 24. Les multiples de 6 : 6, 12, 18, 24… Ceux de 8 : 8, 16, 24… Le premier commun est 24 : les deux phares clignotent ensemble toutes les 24 secondes.",
        p: "Deux phares de 6 et 8 secondes se retrouvent toutes les 24 secondes. Avec un troisième, à 10 secondes, combien faudra-t-il attendre ? Et si l'un d'eux clignotait toutes les 7 secondes ?" },
      { t: "Jamais deux sans trois", c: "Démontrer avec pair et impair", v: "chiffre",
        f: P.fond() + P.car(20, 56, 3, 2, 22, "var(--k)") + P.car(86, 56, 1, 1, 22, "var(--k)") + P.car(86, 78, 1, 1, 22, "#f2b705") + P.car(108, 56, 2, 2, 22, "#f2b705") +
          `<rect class="d" x="84" y="54" width="24" height="46" rx="3"/>` +
          T(52, 128, "7", "G") + T(97, 128, "+", "s") + T(128, 128, "5", "G") + T(90, 158, "= 12, un nombre pair", "s") +
          T(240, 52, "impair + impair") + T(240, 84, "= pair", "G") + T(240, 122, "(2k + 1) + (2m + 1)", "s") + T(240, 146, "= 2(k + m + 1)", "s") + T(240, 176, "toujours", "s"),
        r: "Un nombre pair s'écrit 2k, un impair 2k + 1. La somme de deux impairs : (2k + 1) + (2m + 1) = 2(k + m + 1), un nombre pair, à tous les coups. Cent essais ne prouvent rien ; une écriture prouve tout.",
        p: "« Tout nombre pair au-delà de 2 est la somme de deux nombres premiers » : vérifié par ordinateur jusqu'à 4 × 10¹⁸. Ce n'est toujours pas une preuve. Il reste une infinité de nombres." },
    ],
    geants: [
      { t: "Les minuscules", c: "Lire un exposant négatif", v: "defi",
        f: P.fond() + P.ombre(160, 184, 140, 5) + [["10⁰", "1"], ["10⁻¹", "0,1"], ["10⁻²", "0,01"], ["10⁻³", "0,001"]].map(([h, v], i) => { const x = 20 + 70 * i, y = 48 + 26 * i, cls = i % 2 ? "o" : "f";
            return P.pave(x, y, 70, 130 - 26 * i, cls, 0) + T(x + 35, y + 28, h, cls === "f" ? "W" : "") + T(x + 35, y + 50, v, "s" + (cls === "f" ? " W" : "")); }).join("") +
          [0, 1, 2].map((i) => P.arc(76 + 70 * i, 40 + 26 * i, 112 + 70 * i, 66 + 26 * i, -8, true)).join("") +
          T(160, 26, "÷ 10 à chaque marche"),
        r: "10⁻³ = 1/10³ = 0,001. Un exposant négatif dit « divisé par » : un millimètre vaut 10⁻³ m, une bactérie mesure environ 2 × 10⁻⁶ m. À chaque cran vers le petit, l'exposant baisse de un.",
        p: "Mesure l'épaisseur d'une feuille de papier : empiles-en 100, mesure la pile à la règle, divise par 100. Tu devrais trouver autour de 10⁻⁴ m. Pour un cheveu, la pile est impossible : trouve une autre ruse." },
      { t: "Empiler les exposants", c: "Calculer avec les puissances", v: "voix",
        f: P.fond() + [0, 1, 2].map((i) => P.pave(20 + 34 * i, 30, 30, 36, "o", 5) + T(35 + 34 * i, 56, "10", "s")).join("") + T(134, 56, "×") +
          [0, 1, 2, 3].map((i) => P.pave(150 + 34 * i, 30, 30, 36, "f", 5) + T(165 + 34 * i, 56, "10", "s W")).join("") +
          `<path class="t" d="M20 74Q20 82 30 82H110Q120 82 120 88Q120 82 130 82H270Q282 82 282 74"/>` + T(70, 100, "10³", "s") + T(216, 100, "10⁴", "s") + T(150, 98, "×", "s") +
          T(160, 136, "= 10⁷", "G") + T(160, 160, "3 + 4 = 7 facteurs", "s") + T(160, 188, "10⁷ ÷ 10² = 10⁵   (10²)³ = 10⁶", "s"),
        r: "10³ × 10⁴ = 10⁷ : on additionne les exposants. 10⁷ ÷ 10² = 10⁵ : on les soustrait. (10²)³ = 10⁶ : on les multiplie. Même règle pour 2ⁿ ou aⁿ : c'est le nombre de facteurs qu'on compte.",
        p: "« Je suis l'exposant. On me croit minuscule, mais multiplier deux puissances, c'est m'additionner, et les diviser, c'est me soustraire. Le gros chiffre en bas regarde. »" },
      { t: "Le nombre en valise", c: "Écrire un nombre en écriture scientifique", v: "absurde",
        f: P.fond() + T(160, 34, "150 000 000 km") + [0, 1, 2, 3, 4].map((i) => P.an("va", `--dy:38px;--t:${2.2 + .3 * i}s`, bille(100 + 30 * i, 58, "0", "w", 9).replace("<text ", `<text class="s" `))).join("") +
          P.ombre(160, 182, 104, 5) + `<path class="e" style="stroke-width:7" d="M124 98V86q0 -10 10 -10h52q10 0 10 10v12"/>` + P.pave(56, 96, 208, 82, "f", 14) +
          `<rect class="o" style="stroke-width:3" x="92" y="96" width="14" height="12" rx="2"/><rect class="o" style="stroke-width:3" x="214" y="96" width="14" height="12" rx="2"/>` +
          T(160, 148, "1,5 × 10⁸", "X W"),
        r: "150 000 000 km = 1,5 × 10⁸ km. Un nombre entre 1 et 10, et une puissance de dix qui dit sa taille.",
        p: "La distance de la Terre au Soleil tient dans une valise. Les zéros voyagent en soute." },
      { t: "À la louche", c: "Estimer un ordre de grandeur", v: "annonce",
        f: P.fond() + P.an("bat", "--o:.55;--t:.8s", `<path class="w" style="fill:#d1495b" d="M72 128C42 102 30 86 30 70C30 54 44 44 56 50C64 54 70 60 72 66C74 60 80 54 88 50C100 44 114 54 114 70C114 86 102 102 72 128Z"/>` + P.lum("M72 128C42 102 30 86 30 70C30 54 44 44 56 50C64 54 70 60 72 66C74 60 80 54 88 50C100 44 114 54 114 70C114 86 102 102 72 128Z")) +
          T(72, 152, "70 par minute", "s") + T(72, 172, "× 60 × 24 × 365", "s") +
          P.baton(236, 96, 296, 26) + P.ombre(226, 148, 50, 5) + `<ellipse class="g" cx="222" cy="120" rx="52" ry="28"/><ellipse cx="222" cy="120" rx="52" ry="28" fill="url(#p-lum)"/>` +
          T(222, 128, "≈ 4 × 10⁷", "W") + T(222, 170, "battements par an", "s") + T(200, 40, "à peu près", "s"),
        r: "Un cœur bat environ 70 fois par minute, soit 70 × 60 × 24 × 365 ≈ 4 × 10⁷ fois par an : quarante millions. Pour estimer, on arrondit chaque nombre, on compte les puissances de dix, et on ne garde qu'un chiffre.",
        p: "Calculatrice, peu servie, cherche nouveau propriétaire. L'ancien lui préfère des nombres ronds et des puissances de dix. Vendue avec ses piles, qu'elle n'a jamais usées." },
    ],
    racine: [
      { t: "Le nombre qui ne finit pas", c: "Comprendre pourquoi √2 n'est pas une fraction", v: "absurde",
        f: P.fond() + P.ombre(160, 186, 130, 5) + `<rect x="18" y="14" width="284" height="166" rx="8" fill="url(#p-bois)" stroke="#141210" stroke-width="4"/><rect x="30" y="26" width="260" height="142" rx="4" fill="#2f4f3f" stroke="#141210" stroke-width="2"/>` +
          T(160, 60, "√2 = p/q ?", "G W") + T(160, 92, "alors p² = 2q²", "W") + T(160, 120, "p pair, donc q pair", "W") + T(160, 152, "la fraction n'était pas simplifiée", "s W") +
          `<path d="M60 44L260 140" stroke="#f2b705" stroke-width="5" stroke-linecap="round" opacity=".9"/>`,
        r: "Supposons √2 = p/q, fraction simplifiée. Alors p² = 2q² : p est pair, p = 2n, donc q² = 2n² et q est pair aussi. Les deux pairs : la fraction n'était pas simplifiée. Impossible : √2 n'est pas une fraction.",
        p: "Un nombre qu'aucune fraction n'atteint, et qui est pourtant, exactement, la diagonale de chaque carreau de la salle de bains. Les carreleurs ne s'en plaignent jamais." },
      { t: "Sortir du carré", c: "Simplifier une racine carrée", v: "pique",
        f: P.fond() + Array.from({ length: 11 }, (_, k) => `<path class="q" d="M${20 + 14 * k} 30V170"/><path class="q" d="M20 ${30 + 14 * k}H160"/>`).join("") +
          `<path class="w" style="fill:#fff3d6" d="M90 30L160 100L90 170L20 100Z"/>` + `<path class="f" style="stroke-width:2" d="M90 30L104 44L90 58L76 44Z"/>` +
          [1, 2, 3, 4].map((k) => `<path class="t" d="M${20 + 14 * (5 - k)} ${30 + 14 * k}L${20 + 14 * (10 - k)} ${30 + 14 * (5 + k)}"/><path class="t" d="M${20 + 14 * (5 + k)} ${30 + 14 * k}L${20 + 14 * k} ${30 + 14 * (5 + k)}"/>`).join("") +
          `<path class="e" d="M90 30L160 100L90 170L20 100Z"/>` + P.tg(110, 40, "aire 2", "s") +
          T(240, 56, "aire 50") + T(240, 84, "25 carrés", "s") + T(240, 104, "d'aire 2", "s") + T(240, 148, "√50 = 5√2", "G") + T(240, 176, "côté 5 × √2", "s"),
        r: "√50 = √(25 × 2) = √25 × √2 = 5√2. On cherche le plus grand carré parfait caché dans le nombre, et on le sort de la racine. De même √12 = 2√3 et √18 = 3√2.",
        p: "Écrire √50 à la place de 5√2, c'est rendre la monnaie en pièces de un centime. Le compte y est. Personne ne vous remercie." },
      { t: "Le piège de l'addition", c: "Ne pas additionner sous la racine", v: "question",
        f: P.fond() + T(160, 30, "√9 + √16 = 3 + 4 = 7", "s") + `<path d="M96 36L224 22" stroke="#d1495b" stroke-width="4" stroke-linecap="round"/>` +
          P.car(14, 96, 3, 3, 14, "var(--k)") + T(68, 128, "+") + P.car(84, 82, 4, 4, 14, "#f2b705") + T(154, 128, "=") + P.car(172, 68, 5, 5, 14, (i, j) => 5 * j + i < 9 ? "var(--k)" : "#f2b705") +
          T(34, 168, "√9 = 3", "s") + T(111, 168, "√16 = 4", "s") + T(206, 168, "√25 = 5", "s") + T(160, 192, "√(9 + 16) = 5, pas 7", "s"),
        r: "√9 + √16 = 3 + 4 = 7, mais √(9 + 16) = √25 = 5. La racine d'une somme n'est pas la somme des racines. Seuls le produit et le quotient passent sous la racine : √(a × b) = √a × √b.",
        p: "Pour quels nombres a-t-on quand même √(a + b) = √a + √b ? Il y en a, mais peu : cherche-les, puis cherche pourquoi il n'y en a pas d'autres." },
      { t: "L'escargot", c: "Construire √2, √3, √5 à la règle et à l'équerre", v: "chiffre",
        f: (() => { const { s, bout } = escargot(150, 118, 44, 9);
          return P.fond() + s + `<path class="t" d="M186 118V110H194"/>` + T(172, 112, "1", "s") + bout(1, "√2") + bout(2, "√3") + bout(3, "√4") + bout(4, "√5") + bout(6, "√7") +
            T(248, 158, "chaque tour", "s") + T(248, 178, "ajoute 1 sous √", "s"); })(),
        r: "Un triangle rectangle de côtés 1 et 1 a une hypoténuse √2. Pose dessus un côté 1 à angle droit : la nouvelle hypoténuse vaut √(2 + 1) = √3. Puis √4 = 2, √5… Chaque tour ajoute 1 sous la racine : c'est la spirale de Théodore.",
        p: "Seize triangles collés l'un à l'autre, et la spirale a tourné de 351°, presque un tour. Le dix-septième passerait par-dessus le premier. Théodore de Cyrène s'est arrêté là, il y a 2 400 ans." },
    ],
  });
}

// Les cartes du collège rejoignent leur île, rangées dans l'ordre des étapes. Une carte qui porte le titre d'une
// carte déjà écrite au cran 1 la remplace ; son ancien dessin à plat reste dans « plat ». « n » dit le niveau de
// la carte : la fabrique ne garde une carte d'étape « C » que si elle porte n = "C". Les lots suivants (college-2.js…)
// passent par la même fonction.
function rangerAuCollege(COLLEGE) {
for (const [id, cartes] of Object.entries(COLLEGE)) {
  const ile = [MATHS, PHYSIQUE, CHIMIE, MACHINES].map((s) => s[id]).find(Boolean);
  const rang = (c) => ile.etapes.findIndex((e) => e[0] === c.t);
  for (const c of cartes) {
    if (rang(c) < 0) throw new Error("carte du collège sans étape : " + id + " · " + c.t);
    if (ile.etapes[rang(c)][2] !== "C") throw new Error("pas une étape du collège : " + id + " · " + c.t);
    c.n = "C"; c.neuf = true;
    const ancienne = ile.cartes.find((x) => x.t === c.t);
    if (ancienne) { c.plat = ancienne.f; ile.cartes = ile.cartes.filter((x) => x !== ancienne); }
  }
  ile.cartes = [...ile.cartes, ...cartes].sort((a, b) => rang(a) - rang(b));
}
}

rangerAuCollege(COLLEGE);
