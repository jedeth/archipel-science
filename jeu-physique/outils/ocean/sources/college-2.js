// Les cartes du collège, lot 2 : l'archipel des Formes (5 décembre 2026). Douze cartes, une par étape « C » des trois îles.
// Deux d'entre elles existaient au cran 1 (iles-maths.js) : réécrites en entier, elles remplacent l'ancienne. Le kit de dessin est celui du primaire (P).
// Premières cartes qui portent une « ref » (clé « ref ») : une référence de culture populaire glissée dans la phrase, au plus une carte sur trois
// par archipel, jamais deux fois le même univers sur un archipel, et la phrase doit faire rire même sans connaître la source. Voir OCEAN.md, § 5.
const COLLEGE_2 = {};
{
  // Un polygone fermé, de points [x, y]
  const poly = (pts, cls, plus = "") => `<path class="${cls}"${plus} d="M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z"/>`;
  // Le symétrique de [x, y] par rapport au centre [ox, oy], et son image par un quart de tour autour de ce centre
  const sym = ([x, y], [ox, oy]) => [2 * ox - x, 2 * oy - y];
  const tourne = ([x, y], [ox, oy]) => [ox - (y - oy), oy + (x - ox)];
  const ROT = [[196, 74], [232, 62], [218, 104]];
  // Un cœur de carte à jouer, centré en (cx, cy), de demi-largeur w
  const coeur = (cx, cy, w) => `<path d="M${cx} ${cy + w * 1.1}C${cx - w * .9} ${cy + w * .3} ${cx - w * 1.2} ${cy - w * .3} ${cx - w * .75} ${cy - w * .7}C${cx - w * .4} ${cy - w} ${cx} ${cy - w * .7} ${cx} ${cy - w * .3}C${cx} ${cy - w * .7} ${cx + w * .4} ${cy - w} ${cx + w * .75} ${cy - w * .7}C${cx + w * 1.2} ${cy - w * .3} ${cx + w * .9} ${cy + w * .3} ${cx} ${cy + w * 1.1}Z" fill="#d1495b"/>`;
  // Le mur de Tetris : dix pièces de quatre carrés, quatre lignes pleines ; « . » est une case vide
  const MUR = ["OOIIIIOOLL", "OOTTTaOObL", "ccdTaaeebL", "ccdddaeebb"];
  const TEINTE = { O: "#f2b705", I: "#9bd0ee", L: "var(--k)", T: "#b58fd6", a: "#7cc36a", c: "#cfc6b4", d: "var(--k)", e: "#9bd0ee", b: "#fff3d6", S: "#e8707f" };
  const briques = (x0, y0, lignes, c, jeu = 2) => {
    let s = "";
    lignes.forEach((ligne, j) => [...ligne].forEach((k, i) => { if (k !== ".") s += `<rect class="w" style="fill:${TEINTE[k]}" x="${x0 + i * c}" y="${y0 + j * c}" width="${c - jeu}" height="${c - jeu}" rx="3"/>`; }));
    return s;
  };
  // Un cylindre debout : la paroi, le fond, le dessus ; w la largeur, ry l'aplatissement des ellipses
  const cylindre = (x, y0, y1, w, ry, cls = "w") => {
    const cx = x + w / 2, rx = w / 2;
    return `<path class="${cls}" d="M${x} ${y0}V${y1}A${rx} ${ry} 0 0 0 ${x + w} ${y1}V${y0}"/><ellipse class="${cls}" cx="${cx}" cy="${y0}" rx="${rx}" ry="${ry}"/>`;
  };
  // Le liquide dans ce cylindre, du niveau y jusqu'au fond y1
  const liquide = (x, y, y1, w, ry, k = "#9bd0ee") => {
    const rx = w / 2;
    return `<path style="fill:${k}" d="M${x} ${y}V${y1}A${rx} ${ry} 0 0 0 ${x + w} ${y1}V${y}A${rx} ${ry} 0 0 1 ${x} ${y}Z"/><rect x="${x}" y="${y}" width="${w}" height="${y1 - y}" fill="url(#p-lum)"/>`;
  };
  // Le repère cartésien d'une île au trésor : des points gris, deux axes
  const quadrille = (x0, y0, cols, rows, c) => F.ronds(Array.from({ length: cols + 1 }, (_, i) => Array.from({ length: rows + 1 }, (_, j) => [x0 + c * i, y0 - c * j])).flat(), 2.5, "n").replaceAll('class="n"', 'class="n" opacity=".28"');
  // La fusée du code Konami : le petit bonhomme du jeu, une flèche par pas
  const FLECHES = { "↑": [0, -1], "↓": [0, 1], "←": [-1, 0], "→": [1, 0] };
  const chemin = (x0, y0, code, pas) => {
    let x = x0, y = y0, s = "";
    for (const f of code) { const [dx, dy] = FLECHES[f]; const x2 = x + dx * pas, y2 = y + dy * pas; s += F.fl(x, y, x2, y2); x = x2; y = y2; }
    return s;
  };

  // La symétrie centrale : un triangle, son image par le demi-tour autour de O, et la dame de cœur
  const O = [100, 100], TRI = [[42, 56], [84, 48], [62, 92]], TRI2 = TRI.map((p) => sym(p, O));
  // L'homothétie de centre O et de rapport 2,2
  const H = [24, 164], PETIT = [[40, -10], [72, -40], [46, -60]].map(([dx, dy]) => [H[0] + dx, H[1] + dy]), GRAND = PETIT.map(([x, y]) => [H[0] + 2.2 * (x - H[0]), H[1] + 2.2 * (y - H[1])]);
  // Le triangle rectangle dans le demi-cercle, deux positions du sommet
  const C = [104, 104], R = 78, S1 = P.pt(C[0], C[1], R, 40), S2 = P.pt(C[0], C[1], R, 300);
  const equerre = ([sx, sy], [ax, ay], [bx, by], l = 12) => { const ux = ax - sx, uy = ay - sy, lu = Math.hypot(ux, uy), vx = bx - sx, vy = by - sy, lv = Math.hypot(vx, vy);
    return `<path class="t" d="M${r1(sx + l * ux / lu)} ${r1(sy + l * uy / lu)}L${r1(sx + l * (ux / lu + vx / lv))} ${r1(sy + l * (uy / lu + vy / lv))}L${r1(sx + l * vx / lv)} ${r1(sy + l * vy / lv)}"/>`; };

  Object.assign(COLLEGE_2, {
    compas: [
      { t: "Demi-tour", c: "Construire le symétrique d'un point par rapport à un centre", v: "voix",
        f: P.fond() + TRI.map((p, i) => `<path class="d" d="M${p[0]} ${p[1]}L${TRI2[i][0]} ${TRI2[i][1]}"/>`).join("") + poly(TRI, "f") + P.lum(`M${TRI.map(([x, y]) => `${x} ${y}`).join("L")}Z`) + poly(TRI2, "o") +
          P.boule(O[0], O[1], 7, "w", ` style="stroke-width:3"`) + T(100, 128, "O", "s") + T(40, 46, "A", "s") + T(160, 162, "A′", "s") +
          P.ombre(258, 160, 40, 5) + P.pave(214, 28, 86, 126, "w", 8) + coeur(257, 86, 16) + T(228, 52, "D", "s") + `<text x="286" y="130" class="s" transform="rotate(180 286 125)">D</text>` +
          T(160, 190, "O est le milieu de [AA′]", "s"),
        r: "Le symétrique de A par rapport au point O est le point A′ tel que O soit le milieu de [AA′] : à la même distance, de l'autre côté. Une figure et sa symétrique se superposent après un demi-tour autour de O ; longueurs et angles sont conservés.",
        p: "« Je suis la dame de cœur. Retournez-moi tête en bas : je suis encore la dame de cœur, à l'endroit. J'ai un centre de symétrie. Pliez-moi en deux : mes moitiés ne se recouvrent pas. Je n'ai pas d'axe. »" },
      { t: "Glisser, tourner", c: "Distinguer une translation d'une rotation", v: "chiffre",
        f: P.fond() + poly([[30, 70], [74, 82], [48, 110]], "w", ` style="stroke-dasharray:6 5;stroke-width:3"`) + poly([[86, 118], [130, 130], [104, 158]], "f") + F.fl(48, 98, 100, 142) +
          T(78, 60, "glisser", "s") + `<path class="t" d="M30 70L86 118M74 82L130 130M48 110L104 158"/>` +
          poly(ROT, "w", ` style="stroke-dasharray:6 5;stroke-width:3"`) + poly(ROT.map((p) => tourne(p, [230, 128])), "f") +
          P.boule(230, 128, 6, "w", ` style="stroke-width:3"`) + P.arc(242, 54, 302, 108, -34) + T(214, 150, "90°", "s") + T(236, 186, "tourner", "s") + T(160, 26, "mêmes longueurs, mêmes angles", "s"),
        r: "Une translation glisse toute la figure d'un même vecteur : chaque point bouge pareil, rien ne tourne. Une rotation fait tourner la figure d'un angle autour d'un centre, qui ne bouge pas. Dans les deux cas, la figure garde ses longueurs et ses angles.",
        p: "La Terre tourne de 15° par heure sur elle-même et glisse de 30 km chaque seconde autour du Soleil. Depuis que tu as commencé cette carte, tu as parcouru 300 km sans quitter ta chaise." },
      { t: "Le sol sans trou", c: "Reconnaître un pavage et la figure qui le fait", v: "pince", ref: "Tetris",
        f: P.fond() + `<path class="e" d="M18 28V168H186V28"/>` + briques(22, 100, MUR, 16) + `<rect x="22" y="100" width="158" height="62" fill="url(#p-lum)"/>` +
          P.an("va", "--dy:40px;--t:1.6s", briques(70, 36, ["SS", ".S", ".S"], 16)) +
          T(254, 62, "7 pièces", "s") + T(254, 84, "de 4 carrés", "s") + T(254, 124, "zéro trou") + T(254, 152, "en théorie", "s"),
        r: "Un pavage recouvre tout le plan avec des copies d'une même figure, sans trou ni chevauchement, par translations, rotations ou symétries. N'importe quel triangle ou quadrilatère pave le plan ; l'hexagone régulier aussi, le pentagone régulier non : ses angles de 108° ne font pas un tour complet.",
        p: "Les sept pièces de Tetris sont faites de quatre carrés chacune : elles pavent le plan sans laisser le moindre trou, c'est démontré. En pratique, il y a un joueur." },
      { t: "Le cercle voit tout", c: "Reconnaître un triangle rectangle dans un demi-cercle", v: "histoire",
        f: P.fond() + P.ombre(C[0] + 2, C[1] + R + 6, R, 6) + `<circle class="w" cx="${C[0]}" cy="${C[1]}" r="${R}"/>` + poly([[C[0] - R, C[1]], [C[0] + R, C[1]], S1], "f") + P.lum(`M${C[0] - R} ${C[1]}H${C[0] + R}L${S1[0]} ${S1[1]}Z`) +
          poly([[C[0] - R, C[1]], [C[0] + R, C[1]], S2], "d") + equerre(S1, [C[0] - R, C[1]], [C[0] + R, C[1]]) + equerre(S2, [C[0] - R, C[1]], [C[0] + R, C[1]]) +
          P.reflet(C[0], C[1], R) + `<circle class="n" cx="${C[0]}" cy="${C[1]}" r="4"/>` + T(C[0], C[1] + 20, "diamètre", "s") + `<circle class="e" cx="${C[0]}" cy="${C[1]}" r="${R}"/>` +
          T(252, 60, "un côté", "s") + T(252, 82, "= un diamètre", "s") + T(252, 118, "angle droit") + T(252, 144, "au sommet", "s") + T(252, 166, "où qu'il soit", "s"),
        r: "Si un côté d'un triangle est un diamètre de son cercle circonscrit, le triangle est rectangle au troisième sommet. Réciproquement, le cercle de diamètre l'hypoténuse d'un triangle rectangle passe par le sommet de l'angle droit : la médiane issue de cet angle vaut la moitié de l'hypoténuse.",
        p: "On attribue la découverte à Thalès, il y a vingt-six siècles. La légende dit qu'il a offert un bœuf aux dieux pour fêter ça. Le bœuf n'a pas donné son avis." },
      { t: "La photocopieuse", c: "Agrandir ou réduire une figure en gardant ses angles", v: "question",
        f: P.fond() + GRAND.map((g) => `<path class="t" d="M${H[0]} ${H[1]}L${r1(g[0])} ${r1(g[1])}"/>`).join("") + poly(GRAND, "f") + P.lum(`M${GRAND.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`) + poly(PETIT, "o") +
          `<circle class="n" cx="${H[0]}" cy="${H[1]}" r="4"/>` + T(H[0] + 2, H[1] + 24, "O", "s") + T(104, 182, "× 2,2", "s") +
          T(258, 60, "mêmes angles", "s") + T(258, 82, "côtés × 2,2", "s") + T(258, 122, "semblables") + T(258, 150, "même forme,", "s") + T(258, 170, "autre taille", "s"),
        r: "Une homothétie de rapport k multiplie toutes les longueurs par k et ne change aucun angle : la figure obtenue est semblable à la première. Deux triangles sont semblables dès qu'ils ont deux angles égaux ; leurs côtés sont alors proportionnels, et c'est le théorème de Thalès qui le dit.",
        p: "Deux triangles qui ont les mêmes angles sont toujours semblables : même forme, autre taille. Deux rectangles ont toujours les mêmes angles, quatre angles droits. Sont-ils toujours semblables ?" },
    ],
    plein: [
      { t: "Trois pour remplir", c: "Calculer le volume d'un cône ou d'une pyramide", v: "annonce",
        f: P.fond() + P.ombre(72, 166, 44, 5) + `<path class="b" d="M30 52L70 160L110 52Z"/>` + P.lum("M30 52L70 160L110 52Z") + `<ellipse class="w" cx="70" cy="52" rx="40" ry="12"/>` +
          F.fl(122, 104, 176, 104) + T(149, 90, "× 3", "s") +
          P.ombre(232, 168, 46, 5) + liquide(190, 124, 160, 80, 12) + cylindre(190, 52, 160, 80, 12) + `<ellipse cx="230" cy="52" rx="40" ry="12" fill="url(#p-lum)"/>` +
          `<path class="d" d="M190 88H270M190 124H270"/>` + T(290, 130, "⅓", "s") + T(290, 94, "⅔", "s") +
          T(160, 190, "V = aire de la base × hauteur ÷ 3", "s"),
        r: "Volume du cône ou de la pyramide : aire de la base × hauteur ÷ 3. Un cône se verse trois fois exactement dans le cylindre de même base et de même hauteur ; une pyramide, trois fois dans le pavé droit. Le tiers vaut pour toutes les pointes.",
        p: "Cône cherche deux frères jumeaux pour remplir un cylindre de même base et de même hauteur. Trois places exactement. Boule s'abstenir : elle en prend deux à elle seule." },
      { t: "La boule dans la boîte", c: "Calculer le volume et l'aire d'une sphère", v: "pince", ref: "Indiana Jones",
        f: P.fond() + P.ombre(112, 170, 64, 6) + cylindre(50, 40, 160, 120, 14) + P.boule(110, 100, 58, "f") + `<ellipse class="t" cx="110" cy="40" rx="60" ry="14"/>` +
          `<path class="e" style="stroke:#fff;stroke-width:3" d="M110 100H166"/><circle cx="110" cy="100" r="4" fill="#fff"/>` + T(140, 92, "r", "s W") +
          T(252, 64, "4/3 π r³") + T(252, 88, "le volume", "s") + T(252, 136, "4 π r²") + T(252, 160, "l'aire", "s") + T(110, 190, "⅔ du cylindre", "s"),
        r: "Volume d'une boule de rayon r : 4/3 × π × r³. Aire de la sphère : 4 × π × r². La boule remplit les deux tiers du cylindre où elle tient tout juste, et sa surface vaut celle de quatre disques de même rayon.",
        p: "Le rocher qui poursuit Indiana Jones fait 2 m de diamètre : 4/3 × π × 1³ ≈ 4,2 m³ de granit, onze tonnes. Il court. C'est la bonne décision." },
      { t: "Le géant ne tient pas debout", c: "Agrandir : longueurs, aires et volumes", v: "histoire",
        f: P.fond() + P.ombre(66, 172, 22, 4) + P.bonhomme(66, 170, 60, "w") + P.ombre(166, 174, 44, 6) + P.bonhomme(166, 170, 120, "f") +
          T(66, 190, "taille 1", "s") + T(166, 190, "taille 2", "s") + T(268, 58, "côté × 2", "s") + T(268, 80, "peau × 4", "s") + T(268, 102, "poids × 8", "s") + T(268, 140, "os × 4", "s") + T(268, 162, "seulement", "s"),
        r: "Quand on multiplie les longueurs par k, les aires sont multipliées par k² et les volumes par k³. Deux fois plus grand : quatre fois plus de peau, huit fois plus de poids. La solidité d'un os suit sa section, donc k² : le poids grandit plus vite que ce qui le porte.",
        p: "Galilée l'écrit en 1638 : un géant aurait besoin d'os si épais qu'il ne ressemblerait plus à un homme. Les contes n'ont jamais corrigé." },
    ],
    tresor: [
      { t: "Le tour du monde", c: "Se repérer sur la Terre avec la latitude et la longitude", v: "question", ref: "Jules Verne",
        f: P.fond("ciel") + P.ombre(112, 190, 70, 6) + `<circle cx="110" cy="104" r="76" fill="url(#p-terre)" stroke="#141210" stroke-width="4"/>` +
          `<ellipse class="t" cx="110" cy="104" rx="28" ry="76"/><ellipse class="t" cx="110" cy="104" rx="56" ry="76"/><path class="t" d="M44 66H176M44 142H176"/><path class="e" d="M34 104H186"/>` +
          P.reflet(110, 104, 76) + `<circle cx="122" cy="68" r="6" fill="#d1495b" stroke="#fff" stroke-width="2"/>` + `<path class="t" d="M122 68L192 44"/>` +
          P.tg(196, 40, "Paris", "s") + P.tg(196, 62, "48,9° N", "s") + P.tg(196, 82, "2,35° E", "s") + T(56, 100, "équateur", "s") +
          T(254, 128, "latitude", "s") + T(254, 148, "puis longitude", "s") + T(254, 178, "deux nombres", "s"),
        r: "La latitude dit à combien de degrés on est au nord ou au sud de l'équateur, de 0° à 90°. La longitude dit à combien de degrés on est à l'est ou à l'ouest du méridien de Greenwich, de 0° à 180°. Paris : 48,9° N, 2,35° E. Deux nombres suffisent pour tout point de la Terre.",
        p: "Phileas Fogg croit avoir perdu son pari d'un jour, et l'a gagné : en faisant le tour du monde vers l'est, il a vu un lever de soleil de plus que Londres. S'il était parti vers l'ouest, qu'aurait-il perdu ?" },
      { t: "Bout à bout", c: "Additionner deux vecteurs", v: "absurde", ref: "Code Konami",
        f: P.fond() + quadrille(36, 186, 6, 5, 28) + F.fl(36, 130, 120, 74) + F.fl(120, 74, 176, 158, true) + `<path class="d" d="M36 130L176 158"/>` + `<path class="h" d="M176 158L160 150L162 164Z"/>` +
          T(66, 94, "u", "s") + T(160, 108, "v", "s") + T(98, 160, "u + v", "s") +
          T(256, 54, "(3 ; 2)", "s") + T(256, 76, "+ (2 ; −3)", "s") + T(256, 108, "= (5 ; −1)") + T(256, 150, "l'un au bout", "s") + T(256, 170, "de l'autre", "s"),
        r: "Pour additionner deux vecteurs, on place le second au bout du premier : la somme va du départ du premier à l'arrivée du second. En coordonnées, on additionne case par case : (3 ; 2) + (2 ; −3) = (5 ; −1). Un vecteur plus son opposé donne le vecteur nul : on est revenu au départ.",
        p: "Le code Konami, ↑↑↓↓←→←→, lu comme une somme de vecteurs, vaut zéro : huit pas, et on est exactement revenu au point de départ. Dans Contra, ça donne trente vies." },
      { t: "Le milieu du pont", c: "Calculer un milieu et une distance dans un repère", v: "defi",
        f: P.fond() + [1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<path class="q" d="M40 ${170 - 16 * k}H180"/>`).join("") + [1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<path class="q" d="M${40 + 16 * k} 26V170"/>`).join("") +
          `<path class="e" d="M40 22V170H188"/>` + `<path class="d" d="M56 154H152V26"/>` + `<path class="a" style="stroke-width:5" d="M56 154L152 26"/>` +
          P.boule(104, 90, 8, "o", ` style="stroke-width:3"`) + `<circle class="n" cx="56" cy="154" r="6"/><circle class="n" cx="152" cy="26" r="6"/>` +
          T(44, 148, "A", "s") + T(166, 22, "B", "s") + T(104, 178, "6", "s") + T(166, 96, "8", "s") + T(76, 106, "10", "s") + T(122, 90, "M", "s") +
          T(254, 60, "A(1 ; 1), B(7 ; 9)", "s") + T(254, 92, "M(4 ; 5)") + T(254, 122, "la moyenne", "s") + T(254, 156, "AB = 10") + T(254, 180, "Pythagore", "s"),
        r: "Le milieu de [AB] a pour coordonnées la moyenne des coordonnées : ((xA + xB) ÷ 2 ; (yA + yB) ÷ 2). La distance AB, dans un repère orthonormé, vient de Pythagore : AB² = (xB − xA)² + (yB − yA)². Entre A(1 ; 1) et B(7 ; 9) : milieu (4 ; 5), distance √(36 + 64) = 10.",
        p: "Prends un coin de ta chambre comme origine et compte en lames de parquet ou en pas. Note les coordonnées de ton lit et de la porte. Le milieu, c'est la moyenne ; la distance, c'est Pythagore. Vérifie avec une ficelle tendue." },
      { t: "La pente du toit", c: "Lire l'équation d'une droite", v: "chiffre",
        f: P.fond() + [1, 2, 3, 4, 5, 6].map((k) => `<path class="q" d="M40 ${170 - 24 * k}H190M${40 + 24 * k} 26V170"/>`).join("") + `<path class="e" d="M40 22V170H196"/>` +
          `<path class="a" d="M40 146L184 74"/>` + P.boule(40, 146, 7, "o", ` style="stroke-width:3"`) + `<path class="d" d="M88 122H136V98"/>` + T(112, 140, "+ 2", "s") + T(154, 114, "+ 1", "s") + T(22, 150, "1", "s") +
          T(244, 58, "y = 0,5x + 1") + T(248, 92, "pente 0,5", "s") + T(248, 112, "part de 1", "s") +
          `<path class="w" style="stroke:#d1495b;stroke-width:5" d="M250 128L280 180H220Z"/>` + T(250, 172, "10 %", "s"),
        r: "Une droite non verticale a une équation y = ax + b. Le coefficient a est la pente : de combien y monte quand x avance de 1. Le nombre b est l'ordonnée à l'origine : la hauteur où la droite coupe l'axe vertical. Pente 0,1 : 10 cm de montée par mètre, soit 10 %.",
        p: "Le panneau « 10 % » annonce 10 m de montée pour 100 m de route. Baldwin Street, à Dunedin en Nouvelle-Zélande, est la rue la plus raide du monde : 35 % sur son tronçon le plus pentu, 35 cm de montée par mètre, y = 0,35x. On y a longtemps fait dévaler des milliers de bonbons ronds pour une course." },
    ],
  });
}

rangerAuCollege(COLLEGE_2);
