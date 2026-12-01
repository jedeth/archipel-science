// Les cartes « dès le primaire », lot 2 : l'archipel des formes. Les constructions sont calculées, pas dessinées à l'œil.
{
  const rad = Math.PI / 180;
  // L'angle d'un point vu d'un autre, dans la convention de P.pt : 0° vers le haut, sens des aiguilles
  const vers = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]) / rad;

  // La rosace : six pétales, chacun entre deux arcs du même rayon que le cercle
  const rosace = (cx, cy, r) => [0, 60, 120, 180, 240, 300].map((a) => { const [x, y] = P.pt(cx, cy, r, a);
    return `<path class="f" d="M${cx} ${cy}A${r} ${r} 0 0 1 ${x} ${y}A${r} ${r} 0 0 1 ${cx} ${cy}Z"/>`; }).join("");

  // La bissectrice d'un angle de 50° au compas : un arc sur les deux côtés, puis deux arcs qui se croisent
  const O = [50, 164], R = 100, r = 70, c25 = Math.cos(25 * rad);
  const p1 = [O[0] + R, O[1]], p2 = P.pt(O[0], O[1], R, 40), dI = R * c25 + Math.sqrt(r * r - R * R * (1 - c25 * c25)), I = P.pt(O[0], O[1], dI, 65);
  const a1 = vers(p1, I), a2 = vers(p2, I), fin = P.pt(O[0], O[1], 236, 65), cote = P.pt(O[0], O[1], 190, 40);

  // Les huit parts de pizza rangées tête-bêche
  const dc = r1(50 * Math.sin(22.5 * rad)), hc = r1(50 * Math.cos(22.5 * rad));
  const bande = (ax, yb) => Array.from({ length: 8 }, (_, i) => { const x = r1(ax + dc * i), cls = i % 2 ? "o" : "f";
    return i % 2 ? `<path class="${cls}" d="M${x} ${r1(yb - hc)}L${r1(x + dc)} ${yb}A50 50 0 0 1 ${r1(x - dc)} ${yb}Z"/>` : `<path class="${cls}" d="M${x} ${yb}L${r1(x - dc)} ${r1(yb - hc)}A50 50 0 0 1 ${r1(x + dc)} ${r1(yb - hc)}Z"/>`; }).join("");

  // Un pavé de cubes en perspective cavalière : l cubes de large, p de profondeur, h de haut
  const pave3 = (x0, y0, u, l, p, h, dx, dy) => {
    const poly = (pts, fill) => `<path d="M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z" style="fill:${fill}" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/>`;
    let s = "";
    for (let i = 0; i < l; i++) for (let j = 0; j < h; j++) s += poly([[x0 + u * i, y0 + u * j], [x0 + u * (i + 1), y0 + u * j], [x0 + u * (i + 1), y0 + u * (j + 1)], [x0 + u * i, y0 + u * (j + 1)]], "var(--k)");
    for (let i = 0; i < l; i++) for (let k = 0; k < p; k++) s += poly([[x0 + u * i + dx * k, y0 - dy * k], [x0 + u * (i + 1) + dx * k, y0 - dy * k], [x0 + u * (i + 1) + dx * (k + 1), y0 - dy * (k + 1)], [x0 + u * i + dx * (k + 1), y0 - dy * (k + 1)]], "color-mix(in srgb, var(--k) 50%, #fff)");
    const x1 = x0 + u * l;
    for (let k = 0; k < p; k++) for (let j = 0; j < h; j++) s += poly([[x1 + dx * k, y0 + u * j - dy * k], [x1 + dx * (k + 1), y0 + u * j - dy * (k + 1)], [x1 + dx * (k + 1), y0 + u * (j + 1) - dy * (k + 1)], [x1 + dx * k, y0 + u * (j + 1) - dy * k]], "color-mix(in srgb, var(--k) 72%, #000)");
    return s;
  };
  const aile = `<path class="f" d="M160 74C128 22 62 26 70 78C74 100 122 106 160 100Z"/><path class="f" d="M160 100C122 106 86 120 98 152C108 174 148 160 160 126Z"/><circle class="w" cx="100" cy="64" r="11"/><circle class="o" cx="122" cy="134" r="8"/>`;

  Object.assign(PRIMAIRE, {
    compas: [
      { t: "La fleur à six pétales", c: "Reporter une longueur au compas", v: "defi",
        f: P.fond() + P.ombre(162, 172, 58, 8) + `<circle class="w" cx="160" cy="104" r="58"/>` + rosace(160, 104, 58) + P.reflet(160, 104, 58) + `<circle class="e" cx="160" cy="104" r="58"/>` +
          P.arcde(160, 46, 58, 84, 276, "d") + `<circle class="n" cx="160" cy="46" r="5"/><path class="t" d="M160 46L160 104"/>` +
          T(262, 62, "le même", "s") + T(262, 84, "écartement", "s") + T(262, 106, "six fois", "s") + T(52, 156, "6 pétales", "s"),
        r: "Sans changer l'écartement du compas, on reporte le rayon sur le cercle. Il y tient exactement six fois.",
        p: "Trace un cercle. Garde l'écartement, pique sur le cercle et trace un arc. Recommence à chaque croisement. Au sixième, la fleur se referme toute seule." },
      { t: "Le milieu sans mesurer", c: "Tracer la médiatrice d'un segment", v: "pince",
        f: P.fond() + P.arcde(60, 104, 120, 44, 136, "a").replace('class="a"', 'class="a" style="stroke-width:4"') + P.arcde(260, 104, 120, 224, 316, "a").replace('class="a"', 'class="a" style="stroke-width:4"') +
          `<path class="d" d="M160 14V194"/><path class="e" d="M60 104H260"/><path class="t" d="M160 92H172V104"/><path class="t" d="M106 96V112M112 96V112M206 96V112M212 96V112"/>` +
          `<circle class="n" cx="60" cy="104" r="6"/><circle class="n" cx="260" cy="104" r="6"/>` + P.boule(160, 104, 8) + T(46, 132, "A") + T(274, 132, "B"),
        r: "Deux arcs de même rayon, un depuis chaque bout du segment. La droite qui passe par leurs deux croisements coupe le segment en son milieu, à angle droit.",
        p: "Pour s'en souvenir : la règle graduée donne le milieu à un millimètre près. Le compas le donne exactement, sans lire un seul chiffre." },
      { t: "Le pliage", c: "Reconnaître un axe de symétrie", v: "question",
        f: P.fond() + aile + `<g transform="translate(320 0) scale(-1 1)">${aile}</g>` + `<path class="e" d="M160 70C154 50 146 42 138 36M160 70C166 50 174 42 182 36"/><ellipse class="n" cx="160" cy="104" rx="5" ry="36"/>` +
          `<path class="d" d="M160 8V192"/><path class="t" d="M100 64H220M128 58V70M132 58V70M188 58V70M192 58V70"/>` + P.arc(118, 22, 202, 22, -26, true) + T(40, 184, "l'axe", "s") + `<path class="t" d="M64 178L154 166"/>`,
        r: "Une figure a un axe de symétrie si, en pliant le long de cette droite, les deux moitiés se recouvrent. Un point et son image sont à la même distance de l'axe.",
        p: "Le papillon a un axe de symétrie. Et ton visage ? Regarde bien une photo : les deux moitiés sont-elles vraiment pareilles ?" },
      { t: "Le coin partagé", c: "Couper un angle en deux angles égaux", v: "absurde",
        f: P.fond() + P.sect(O[0], O[1], 54, 40, 65, "f") + P.sect(O[0], O[1], 54, 65, 90, "o") + `<path class="e" d="M${cote[0]} ${cote[1]}L${O[0]} ${O[1]}H292"/>` +
          P.arcde(O[0], O[1], R, 30, 100, "t") + P.arcde(p1[0], p1[1], r, a1 - 20, a1 + 20, "t") + P.arcde(p2[0], p2[1], r, a2 - 20, a2 + 20, "t") +
          `<path class="a" d="M${O[0]} ${O[1]}L${fin[0]} ${fin[1]}"/><circle class="n" cx="${p1[0]}" cy="${p1[1]}" r="4"/><circle class="n" cx="${p2[0]}" cy="${p2[1]}" r="4"/><circle class="n" cx="${I[0]}" cy="${I[1]}" r="4"/>` +
          T(114, 121, "25°", "s") + T(130, 153, "25°", "s") + T(246, 34, "50° en deux", "s"),
        r: "La bissectrice partage un angle en deux angles égaux. Trois coups de compas suffisent, sans rapporteur.",
        p: "La bissectrice est le plus vieux traité de paix du monde : une part de tarte, deux gourmands, un compas. Personne ne peut crier à l'injustice." },
      { t: "Trois baguettes", c: "Savoir si trois longueurs font un triangle", v: "annonce",
        f: P.fond() + P.ombre(160, 164, 124, 6) + P.baton(40, 150, 280, 150) + P.baton(40, 150, 113.7, 98.4, "#e8707f") + P.baton(280, 150, 176.1, 90, "#5aa9dc") +
          T(54, 112, "3 cm", "s") + T(252, 106, "4 cm", "s") + T(160, 186, "8 cm", "s") + T(145, 104, "?", "G") + T(160, 42, "3 + 4 &lt; 8", "G"),
        r: "Un triangle ne se ferme que si le plus long côté est plus court que les deux autres mis bout à bout. Avec 3, 4 et 8, c'est raté.",
        p: "Baguette de 8 cm cherche deux partenaires pour former un triangle. Baguettes de 3 et 4 cm s'abstenir : même en se donnant la main, elles n'y arrivent pas." },
    ],
    plein: [
      { t: "La clôture et le gazon", c: "Distinguer le tour et la surface", v: "pique",
        f: P.fond() + P.car(24, 24, 4, 4, 22, "#7cc36a") + P.car(136, 56, 7, 1, 22, "#7cc36a") + T(67, 18, "4", "s") + T(12, 73, "4", "s") + T(212, 50, "7", "s") + T(300, 72, "1", "s") +
          T(67, 138, "clôture : 16", "s") + T(67, 160, "gazon : 16", "s") + T(212, 104, "clôture : 16", "s") + T(212, 126, "gazon : 7", "s") + T(212, 188, "même tour, pas même aire", "s"),
        r: "Le périmètre mesure le tour, l'aire mesure la surface. Deux terrains peuvent avoir la même clôture et pas du tout le même gazon.",
        p: "Seize mètres de clôture dans les deux cas. L'un y gagne 16 m² de gazon, l'autre 7. Celui qui confond périmètre et aire tond moins, c'est vrai." },
      { t: "Le triangle est un demi-rectangle", c: "Calculer l'aire d'un triangle", v: "absurde",
        f: P.fond() + `<rect class="w" x="76" y="14" width="168" height="112"/><path class="f" d="M76 126L132 14L244 126Z"/>` + P.lum("M76 126L132 14L244 126Z") +
          [1, 2, 3, 4, 5].map((i) => `<path d="M${76 + 28 * i} 14V126" stroke="#141210" stroke-width="1.5" opacity=".28"/>`).join("") + [1, 2, 3].map((j) => `<path d="M76 ${14 + 28 * j}H244" stroke="#141210" stroke-width="1.5" opacity=".28"/>`).join("") +
          `<path class="d" d="M132 14V126"/><path class="t" d="M132 114H144V126"/><rect class="e" x="76" y="14" width="168" height="112"/>` + T(160, 148, "base 6", "s") + T(280, 76, "hauteur 4", "s").replace("<text ", `<text transform="rotate(90 262 70)" `).replace('x="280" y="76"', 'x="262" y="70"') +
          T(160, 186, "6 × 4 ÷ 2 = 12", "G"),
        r: "Un triangle occupe la moitié du rectangle qui l'entoure. Son aire : base × hauteur ÷ 2.",
        p: "Le triangle habite un rectangle dont il n'occupe que la moitié. Il trouve donc normal de ne payer que la moitié du loyer." },
      { t: "La pizza en bandes", c: "Comprendre l'aire d'un disque", v: "question",
        f: P.fond() + P.ombre(64, 140, 46, 6) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => P.sect(62, 84, 50, 45 * i, 45 * i + 45, i % 2 ? "o" : "f")).join("") + P.reflet(62, 84, 50) +
          bande(142, 106) + `<path class="t" d="M306 ${r1(106 - hc)}V106M300 ${r1(106 - hc)}H312M300 106H312"/>` + T(306, 50, "r", "s") + `<path class="t" d="M${r1(142 - dc)} 124H${r1(142 + dc * 8)}M${r1(142 - dc)} 118V130M${r1(142 + dc * 8)} 118V130"/>` +
          T(218, 146, "demi-tour : π × r", "s") + T(62, 30, "8 parts", "s") + T(160, 188, "aire = π × r × r", "G"),
        r: "On découpe le disque en parts et on les range tête-bêche. On obtient presque un rectangle de longueur π × r et de hauteur r. D'où l'aire : π × r × r.",
        p: "Avec 8 parts, le bord ondule. Avec 100 parts, presque plus. Combien de parts faudrait-il pour qu'il soit parfaitement droit ?" },
      { t: "Empiler les étages", c: "Calculer le volume d'un pavé", v: "chiffre",
        f: P.fond() + P.ombre(96, 158, 78, 8) + pave3(26, 72, 26, 4, 2, 3, 12, 9) + T(78, 172, "4", "s") + T(14, 116, "3", "s") + T(150, 164, "2", "s") +
          P.tg(172, 52, "un étage :", "s") + P.tg(172, 76, "4 × 2 = 8 cubes", "s") + P.tg(172, 112, "trois étages :", "s") + P.tg(172, 140, "3 × 8 = 24") + P.tg(172, 164, "cubes"),
        r: "Le volume d'un pavé : on compte les cubes d'un étage, puis on multiplie par le nombre d'étages. Longueur × largeur × hauteur.",
        p: "Un mètre cube, c'est mille litres. Rempli d'eau, il pèse une tonne : le poids d'une petite voiture." },
      { t: "Changer de bouteille", c: "Relier les litres et les cubes", v: "voix",
        f: P.fond() + P.ombre(84, 132, 60, 7) + P.ombre(258, 136, 34, 6) + `<path class="b" d="M30 52H104V126H30Z"/><path class="b" style="fill:#c4e4f6" d="M30 52L56 34H130L104 52Z"/><path class="b" style="fill:#6fb4dc" d="M104 52L130 34V108L104 126Z"/>` + P.lum("M30 52H104V126H30Z") +
          T(67, 148, "10 cm", "s") + P.tg(136, 80, "10 cm", "s") + T(94, 26, "10 cm", "s") + T(200, 96, "=", "G") +
          `<path class="w" d="M230 62H286V132H230Z"/><path class="w" d="M230 62L240 42H276L286 62Z"/><path class="w" d="M240 42V34H276V42"/><rect class="f" x="230" y="84" width="56" height="26"/>` + P.lum("M230 62H286V132H230Z") + T(258, 104, "1 L", "s W") +
          T(160, 184, "1 dm³ = 1 litre", "G"),
        r: "Un cube de 10 cm de côté contient exactement 1 litre : 1 dm³ = 1 L. Il faut 1 000 de ces cubes pour remplir 1 m³.",
        p: "Moi, la brique de lait, je contiens un litre. Si j'étais un cube, je mesurerais 10 cm de côté. Je préfère ma forme : elle tient dans la porte du frigo." },
    ],
    tresor: [
      { t: "Touché, coulé", c: "Repérer une case par une lettre et un nombre", v: "histoire",
        f: P.fond() + P.car(70, 36, 5, 4, 34, (i, j) => i === 3 && j === 1 ? "var(--k)" : "#9bd0ee") + ["A", "B", "C", "D", "E"].map((t, i) => T(86 + 34 * i, 28, t, "s")).join("") + [1, 2, 3, 4].map((n, j) => T(54, 58 + 34 * j, n, "s")).join("") +
          `<path class="e" d="M178 76L196 94M196 76L178 94" style="stroke:#fff"/>` + T(280, 96, "D2", "X") + T(280, 122, "touché", "s"),
        r: "Une case se repère par une lettre et un nombre : la colonne, puis la ligne. D2, c'est la colonne D et la ligne 2.",
        p: "On raconte que Descartes, couché dans son lit, regardait une mouche au plafond. Il eut l'idée de dire où elle était avec deux nombres. Le repère était né." },
    ],
  });
}
