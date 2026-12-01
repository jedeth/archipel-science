// Les cartes « dès le primaire », lot 1 : l'archipel des nombres.
{
  const chiffre = (x, y, t) => `<circle class="o" cx="${x}" cy="${y}" r="12"/>` + P.reflet(x, y, 12) + T(x, y + 7, t);
  const premiers = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
  const rayons = (cx, cy, r, angles, cls = "e") => angles.map((a) => { const [x, y] = P.pt(cx, cy, r, a); return `<path class="${cls}" d="M${cx} ${cy}L${x} ${y}"/>`; }).join("");

  Object.assign(PRIMAIRE, {
    parts: [
      { t: "La dernière part", c: "Nommer une part d'un tout", v: "voix",
        f: P.fond() + `<circle cx="125" cy="108" r="80" fill="#141210" opacity=".16"/><circle class="w" cx="120" cy="102" r="80"/><circle class="t" cx="120" cy="102" r="64"/>` +
          rayons(120, 102, 58, [0, 60, 120, 180, 240, 300], "d") + P.sect(120, 102, 58, 300, 360) + P.reflet(120, 102, 58) +
          [[96, 124], [142, 132], [150, 84], [128, 150], [84, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#b8612a"/>`).join("") + P.frac(254, 98, "1", "6", true),
        r: "Un gâteau coupé en 6 parts égales : chaque part est un sixième, 1/6. Le nombre du bas dit en combien on coupe, celui du haut combien on en prend.",
        p: "Je suis la dernière part. Tout le monde me regarde, personne n'ose. On m'appelle un sixième. Dans cinq minutes, on m'appellera zéro." },
      { t: "Le plus gros morceau", c: "Comparer deux fractions d'un même tout", v: "pique",
        f: P.fond() + P.ombre(84, 140, 50, 8) + P.ombre(236, 140, 50, 8) +
          `<circle class="w" cx="84" cy="80" r="54"/>` + P.sect(84, 80, 54, 0, 120) + rayons(84, 80, 54, [0, 120, 240]) + P.reflet(84, 80, 54) +
          `<circle class="w" cx="236" cy="80" r="54"/>` + P.sect(236, 80, 54, 0, 90) + rayons(236, 80, 54, [0, 90, 180, 270]) + P.reflet(236, 80, 54) +
          T(160, 92, "&gt;", "G") + P.frac(84, 166, "1", "3") + P.frac(236, 166, "1", "4"),
        r: "1/3 est plus grand que 1/4. Plus on coupe en parts nombreuses, plus chaque part est petite.",
        p: "Celui qui choisit 1/8 du gâteau plutôt que 1/4, parce que 8 est plus grand que 4, fait le bonheur de tous les autres." },
      { t: "Entre zéro et un", c: "Placer une fraction sur une droite", v: "question",
        f: P.fond() + `<path class="e" d="M28 112H292"/>` + [0, 1, 2, 3, 4].map((i) => `<path class="e" d="M${40 + 60 * i} 100V124"/>`).join("") +
          [0, 1, 2].map((i) => P.arc(44 + 60 * i, 94, 96 + 60 * i, 94, -40)).join("") + P.boule(220, 112, 11) +
          T(40, 156, "0") + P.frac(100, 148, "1", "4") + P.frac(160, 148, "2", "4") + P.frac(220, 148, "3", "4") + T(280, 156, "1") + T(130, 38, "3 pas sur 4", "s"),
        r: "Pour placer 3/4, on partage l'unité en 4 pas égaux et on avance de 3. Une fraction est un nombre : elle a sa place sur la droite.",
        p: "Entre 0 et 1 il y a 1/2. Entre 0 et 1/2 il y a 1/4. Et après ? Combien de nombres tiennent entre 0 et 1 ?" },
      { t: "Trois quarts de la classe", c: "Prendre une fraction d'un nombre", v: "defi",
        f: P.fond() + [0, 1, 2, 3].map((g) => { const x = 17 + 74 * g;
          return `<rect class="t" style="fill:#fffaf0" x="${x}" y="16" width="64" height="104" rx="12"/>` + [0, 1, 2].map((j) => [0, 1].map((i) => P.boule(x + 20 + 24 * i, 38 + 30 * j, 10, g < 3 ? "f" : "w")).join("")).join(""); }).join("") +
          P.frac(74, 160, "3", "4") + P.tg(94, 168, "de 24 = 18", "G"),
        r: "Les 3/4 de 24 : on partage 24 en 4 groupes de 6, puis on prend 3 groupes. Cela fait 18.",
        p: "Compte tes pas de ta chambre à la cuisine. Refais le trajet et arrête-toi aux trois quarts. Où es-tu ?" },
    ],
    zero: [
      { t: "Le parking du sous-sol", c: "Lire un nombre plus petit que zéro", v: "pince",
        f: P.fond("ciel") + `<rect x="0" y="104" width="320" height="96" fill="#b89a6a"/><rect x="0" y="104" width="320" height="96" fill="url(#p-lum)"/><path class="e" d="M0 104H320"/>` +
          `<rect class="w" x="70" y="14" width="120" height="90"/><rect class="g" x="70" y="104" width="120" height="60"/>` +
          [44, 74, 134].map((y) => `<path class="t" d="M70 ${y}H190"/>`).join("") +
          [0, 1, 2].map((j) => [0, 1, 2].map((i) => `<rect class="b" style="stroke-width:2" x="${84 + 36 * i}" y="${22 + 30 * j}" width="18" height="14" rx="2"/>`).join("")).join("") +
          `<rect class="o" x="92" y="146" width="44" height="12" rx="4"/><path class="o" d="M100 146L106 137H124L130 146Z"/><circle class="n" cx="102" cy="159" r="5"/><circle class="n" cx="126" cy="159" r="5"/>` +
          `<rect class="w" x="190" y="14" width="34" height="150"/>` + P.an("va", "--dy:-120px;--t:5s", P.pave(194, 138, 26, 23, "f", 3)) +
          [["2", 35], ["1", 65], ["0", 95], ["−1", 125], ["−2", 155]].map(([t, y]) => T(256, y, t)).join(""),
        r: "Sous le zéro, on continue de compter : −1, puis −2. Le signe moins dit de quel côté du zéro on se trouve.",
        p: "Pour s'en souvenir : personne n'a peur du bouton −2 de l'ascenseur. Un nombre négatif, c'est un étage sous le rez-de-chaussée." },
      { t: "Plus froid que froid", c: "Comparer deux nombres négatifs", v: "chiffre",
        f: P.fond() + `<path class="d" d="M52 68H276"/>` + [90, 230].map((x) => [24, 46, 68, 90, 112, 134].map((y) => `<path class="t" d="M${x + 13} ${y}H${x + 22}"/>`).join("") + P.tg(x + 27, 60, "0", "s")).join("") +
          P.thermo(90, 14, 136, 76.8, "#2b78c5") + P.thermo(230, 14, 136, 112, "#2b78c5") +
          T(90, 186, "−2 °C") + T(230, 186, "−10 °C") + T(160, 122, "−10 &lt; −2"),
        r: "−10 est plus petit que −2 : il est plus loin sous le zéro. Chez les négatifs, le plus grand chiffre donne le plus petit nombre.",
        p: "−89,2 °C : la température la plus basse jamais mesurée à la surface de la Terre, à la base Vostok, en Antarctique, le 21 juillet 1983." },
      { t: "La bataille navale", c: "Repérer un point avec deux nombres", v: "pique",
        f: P.fond("eau") + [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((i) => `<path d="M${160 + 24 * i} 22V178" stroke="#fff" stroke-width="1.5" opacity=".55"/>`).join("") +
          [-3, -2, -1, 1, 2, 3].map((j) => `<path d="M34 ${100 + 24 * j}H286" stroke="#fff" stroke-width="1.5" opacity=".55"/>`).join("") +
          `<path class="e" d="M30 100H290M160 16V184"/><path class="d" d="M88 62V100M88 52H160M208 100V172H160"/>` +
          `<path class="f" d="M68 52H108L100 64H76Z"/><path class="e" d="M88 52V32"/><path class="w" d="M88 34L102 46H88Z"/>` +
          `<circle class="t" style="stroke:#fff;stroke-width:3" cx="208" cy="172" r="12"/><circle class="t" style="stroke:#fff;stroke-width:3" cx="208" cy="172" r="6"/>` +
          T(88, 120, "−3", "s") + P.tg(166, 70, "2", "s") + T(208, 92, "2", "s") + T(144, 178, "−3", "s") + `<text x="82" y="46" class="s" style="text-anchor:end">(−3 ; 2)</text>` + P.tg(226, 164, "(2 ; −3)", "s"),
        r: "Un point se repère par deux nombres. Le premier se lit sur l'axe horizontal, le second sur l'axe vertical.",
        p: "Tirer en (2 ; −3) quand le bateau est en (−3 ; 2), c'est arroser les poissons. L'ordre des deux nombres compte." },
    ],
    recette: [
      { t: "Des crêpes pour douze", c: "Adapter une recette au nombre d'invités", v: "pince",
        f: P.fond() + P.tg(18, 80, "personnes", "s") + P.tg(18, 120, "œufs", "s") + `<ellipse class="w" cx="78" cy="114" rx="9" ry="12"/>` +
          [[4, 2], [8, 4], [12, 6]].map(([a, b], i) => { const x = 128 + 62 * i, cls = i === 2 ? "f" : "w";
            return P.pave(x, 56, 54, 36, cls) + T(x + 27, 82, a) + P.pave(x, 96, 54, 36, cls) + T(x + 27, 122, b); }).join("") +
          P.arc(155, 50, 279, 50, -40, true) + T(217, 24, "× 3") + P.arc(155, 138, 279, 138, 40, true) + T(217, 186, "× 3"),
        r: "Trois fois plus d'invités, trois fois plus de chaque ingrédient. Les quantités restent proportionnelles.",
        p: "Pour s'en souvenir : on triple les œufs, la farine et le lait. Pas le temps de cuisson. Une crêpe pour douze cuit comme une crêpe pour quatre." },
      { t: "La carte au 1/25 000", c: "Lire une échelle", v: "histoire",
        f: P.fond() + `<rect class="w" style="fill:#dcebc4" x="30" y="12" width="260" height="106" rx="4"/>` +
          `<path d="M30 40C80 24 110 70 160 52S250 20 290 44" fill="none" stroke="#5aa9dc" stroke-width="7"/>` +
          [[58, 76], [72, 66], [86, 78], [226, 74], [242, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#4f9a55" stroke="#141210" stroke-width="2"/>`).join("") +
          `<path class="g" style="stroke-width:3" d="M132 84L152 60L172 84Z"/><path class="d" d="M60 104H260"/><circle class="n" cx="60" cy="104" r="6"/><circle class="n" cx="260" cy="104" r="6"/>` + T(160, 98, "1 km", "s") +
          P.pave(48, 128, 224, 36, "o", 3) + [0, 1, 2, 3, 4].map((i) => `<path class="t" d="M${60 + 50 * i} 128V138"/>` + T(60 + 50 * i, 158, i, "s")).join("") +
          [0, 1, 2, 3].map((i) => `<path class="t" d="M${85 + 50 * i} 128V134"/>`).join("") + T(160, 188, "4 cm sur la carte = 1 km en vrai", "s"),
        r: "Au 1/25 000, 1 cm sur la carte vaut 25 000 cm sur le terrain, soit 250 m. Il faut 4 cm pour faire 1 km.",
        p: "En 1893, Lewis Carroll imagine une carte à l'échelle 1 : un kilomètre de carte par kilomètre de pays. Les fermiers refusent qu'on la déplie. Elle cacherait le soleil." },
    ],
    briques: [
      { t: "Les tablettes de chocolat", c: "Chercher les diviseurs d'un nombre", v: "defi",
        f: P.fond() + P.ombre(76, 108, 48, 6) + P.ombre(226, 96, 70, 6) + P.car(30, 34, 4, 3, 23, "#8a5530") + P.car(156, 46, 6, 2, 23, "#8a5530") +
          T(75, 130, "3 × 4") + T(224, 130, "2 × 6") + T(160, 178, "12 = 3 × 4 = 2 × 6", "G"),
        r: "12 carrés se rangent en rectangle de plusieurs façons : 1 × 12, 2 × 6, 3 × 4. Les diviseurs de 12 sont 1, 2, 3, 4, 6 et 12.",
        p: "Prends 13 jetons et cherche tous les rectangles possibles. Tu vas vite comprendre pourquoi personne ne vend de tablette de 13 carrés." },
      { t: "La passoire", c: "Trouver les nombres premiers", v: "histoire",
        f: P.fond() + Array.from({ length: 30 }, (_, k) => { const n = k + 2, x = 34 + 28 * (k % 10), y = 38 + 46 * Math.floor(k / 10);
          return premiers.includes(n) ? chiffre(x, y, n).replace("<text ", `<text class="s" `) : `<text x="${x}" y="${y + 6}" class="s" style="fill:#8a8272">${n}</text><path class="t" style="stroke:#8a8272" d="M${x - 10} ${y + 10}L${x + 10} ${y - 10}"/>`; }).join("") +
          T(160, 182, "Restent les nombres premiers", "s"),
        r: "Un nombre premier n'a que deux diviseurs : 1 et lui-même. On barre les multiples de 2, puis de 3, puis de 5. Ceux qui restent sont premiers.",
        p: "Cette passoire s'appelle le crible d'Ératosthène. Il y a 2 200 ans, à Alexandrie, ce savant a aussi mesuré le tour de la Terre avec l'ombre d'un bâton." },
      { t: "Coup d'œil", c: "Reconnaître un multiple sans calculer", v: "pique",
        f: P.fond() + [["1", 62], ["1", 132], ["4", 202]].map(([t, x]) => P.ombre(x + 30, 82, 28, 5) + P.pave(x, 14, 56, 62, "w", 8) + `<text x="${x + 28}" y="62" class="X" style="font-size:48px">${t}</text>`).join("") +
          T(160, 120, "1 + 1 + 4 = 6", "G") + T(160, 154, "6 est dans la table de 3,", "s") + T(160, 178, "donc 114 aussi", "s"),
        r: "Un nombre est divisible par 2 s'il finit par 0, 2, 4, 6 ou 8. Par 5 s'il finit par 0 ou 5. Par 3 si la somme de ses chiffres l'est.",
        p: "111 111 est-il divisible par 3 ? Ceux qui posent la division en ont pour une minute. Les autres comptent six fois 1." },
    ],
    geants: [
      { t: "Le petit chiffre en l'air", c: "Lire une puissance", v: "pince",
        f: P.fond() + `<text x="84" y="104" class="X" style="font-size:100px">2</text><text x="130" y="48" class="X" style="font-size:50px;fill:var(--k);stroke:#141210;stroke-width:1.5">5</text><text x="222" y="96" class="G" style="font-size:54px">= 32</text>` +
          T(160, 146, "2 × 2 × 2 × 2 × 2", "G") + `<path class="t" d="M40 154Q40 162 50 162H150Q160 162 160 168Q160 162 170 162H270Q280 162 280 154"/>` + T(160, 188, "cinq fois", "s"),
        r: "2 puissance 5, c'est 2 × 2 × 2 × 2 × 2, soit 32. Le petit chiffre dit combien de fois le 2 est écrit dans le produit.",
        p: "Pour s'en souvenir : 2 puissance 5 n'est pas 2 × 5. Le petit chiffre est petit, mais c'est lui qui commande." },
      { t: "Compter les zéros", c: "Écrire un grand nombre avec une puissance de 10", v: "histoire",
        f: P.fond() + `<text x="132" y="66" class="G" style="text-anchor:end">10<tspan dy="-14" style="font-size:19px">3</tspan><tspan dy="14"> =</tspan></text>` + T(152, 66, "1", "G") + [182, 208, 234].map((x) => chiffre(x, 56, "0")).join("") + T(208, 92, "3 zéros", "s") +
          `<text x="96" y="138" class="G" style="text-anchor:end">10<tspan dy="-14" style="font-size:19px">6</tspan><tspan dy="14"> =</tspan></text>` + T(116, 138, "1", "G") + [146, 172, 198, 232, 258, 284].map((x) => chiffre(x, 128, "0")).join("") + T(215, 164, "6 zéros", "s"),
        r: "10³ vaut 1 000 : trois zéros. Un million, c'est 10 puissance 6 : six zéros. L'exposant de 10 compte les zéros.",
        p: "Vers 1920, le mathématicien Edward Kasner cherche un nom pour un 1 suivi de cent zéros. Son neveu de neuf ans propose « googol ». Le nom est resté." },
      { t: "Le voyage du zoom", c: "Changer d'ordre de grandeur", v: "chiffre",
        f: P.fond() + ["1 mm", "1 m", "1 km", "1 000 km"].map((t, i) => P.pave(20 + 70 * i, 152 - 30 * i, 70, 34 + 30 * i, "f", 0) + T(55 + 70 * i, 144 - 30 * i, t, "s")).join("") +
          [0, 1, 2].map((i) => P.arc(40 + 70 * i, 118 - 30 * i, 78 + 70 * i, 100 - 30 * i, -22, true)).join("") + P.tg(18, 34, "× 1 000", "G") + P.tg(18, 56, "à chaque marche", "s"),
        r: "Du millimètre au mètre, du mètre au kilomètre : chaque marche multiplie par 1 000. Trois marches, c'est un milliard.",
        p: "Mille secondes : 17 minutes. Un million de secondes : 11 jours et demi. Un milliard de secondes : presque 32 ans." },
    ],
    racine: [
      { t: "Le chemin à l'envers", c: "Retrouver le côté d'un carré", v: "annonce",
        f: P.fond() + P.car(20, 36, 5, 5, 24, "var(--k)") + T(79, 180, "côté 5, 25 cases", "s") + T(230, 46, "5", "X") + T(230, 176, "25", "X") +
          F.fl(204, 60, 204, 138, true) + F.fl(256, 140, 256, 62) + T(170, 104, "carré", "s") + T(291, 104, "racine", "s"),
        r: "5 au carré donne 25. La racine carrée fait le chemin à l'envers : la racine de 25 est 5.",
        p: "Carré de 25 cases cherche son côté. Indice : il est entier. Les candidats 4 et 6 ont été recalés, trop petit et trop grand." },
      { t: "Entre 1,4 et 1,5", c: "Encadrer un nombre qui ne tombe pas juste", v: "histoire",
        f: P.fond() + `<path class="e" d="M34 118H286M50 104V132M270 104V132"/>` + Array.from({ length: 9 }, (_, i) => `<path class="t" d="M${72 + 22 * i} 110V126"/>`).join("") +
          T(72, 40, "1,4 × 1,4 = 1,96", "s") + T(72, 62, "trop petit", "s") + T(248, 40, "1,5 × 1,5 = 2,25", "s") + T(248, 62, "trop grand", "s") +
          P.boule(81, 118, 9) + T(84, 98, "√2", "s") + T(50, 156, "1,4") + T(270, 156, "1,5") + T(160, 190, "1,41 &lt; √2 &lt; 1,42", "G"),
        r: "Aucun nombre à virgule ne donne exactement 2 quand on le met au carré. On encadre : 1,4 est trop petit, 1,5 trop grand. Puis on resserre.",
        p: "Une tablette d'argile de Babylone, vieille de plus de 3 600 ans, donne déjà cette racine avec cinq chiffres justes après la virgule." },
    ],
  });
}
