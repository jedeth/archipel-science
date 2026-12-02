// Les anciennes cartes du primaire, redessinées au cran 2. Lot 6 : les maths. Seule la figure change : titre, règle, phrase et forme restent ceux de la carte.
const REMONTE = {};
{
  const fill = (k) => ` style="fill:${k}"`;
  const rayons = (cx, cy, r, n, cls = "t") => Array.from({ length: n }, (_, i) => { const [x, y] = P.pt(cx, cy, r, 360 * i / n); return `<path class="${cls}" d="M${cx} ${cy}L${x} ${y}"/>`; }).join("");
  const corde = (d) => `<path d="${d}" fill="none" stroke="#141210" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c98f4e" stroke-width="5" stroke-linejoin="round"/>`;
  const roue = (cx, cy, r, plus = "") => `<g${plus}><circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="#fffaf0" stroke="#141210" stroke-width="7"/>` + rayons(cx, cy, r - 6, 8) +
    `<circle class="g" style="stroke-width:2" cx="${cx}" cy="${cy}" r="5"/><circle class="o" style="stroke-width:2.5" cx="${cx}" cy="${cy + r - 3}" r="6"/></g>`;
  const pad = (cx, cy, r, rot = 0, k = "#4fa860") => P.sect(cx, cy, r, rot + 22, rot + 338, "w", ` style="fill:${k};stroke-width:2"`);
  const etang = (cx, moitie) => { const pos = [[-24, -28, 13, 40], [-38, 2, 12, 200], [-20, 28, 13, 120], [-14, -2, 10, 300]];
    return P.ombre(cx + 4, 136, 56, 7) + `<circle cx="${cx}" cy="78" r="54" fill="url(#p-eau)" stroke="#141210" stroke-width="4"/>` +
      (moitie ? P.sect(cx, 78, 52, 180, 360, "w", fill("#3f8f52") + ` stroke-width="0"`) + `<path d="M${cx + 14} 60q8 -5 16 0M${cx + 20} 96q8 -5 16 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`
        : `<circle cx="${cx}" cy="78" r="52" fill="#3f8f52"/>`) +
      pos.map(([dx, dy, r, a]) => pad(cx + dx, 78 + dy, r, a)).join("") + (moitie ? "" : pos.map(([dx, dy, r, a]) => pad(cx - dx, 78 + dy, r, a + 150)).join("") +
        `<circle cx="${cx + 24}" cy="50" r="5" fill="#f6b6cf" stroke="#141210" stroke-width="2"/>`) +
      `<circle cx="${cx - 24}" cy="50" r="5" fill="#f6b6cf" stroke="#141210" stroke-width="2"/><circle class="e" cx="${cx}" cy="78" r="54"/>`; };

  Object.assign(REMONTE, {
    parts: { "Deux pizzas, la même faim":
      P.fond() + [[56, 2], [160, 4], [264, 8]].map(([cx, n]) => P.ombre(cx + 3, 120, 42, 6) + `<circle class="w"${fill("#d9a866")} cx="${cx}" cy="72" r="40"/><circle cx="${cx}" cy="72" r="33" fill="#fff0c9"/>` +
        P.sect(cx, 72, 33, 0, 180, "f", ` style="stroke-width:0"`) + [[14, -16], [20, 8], [10, 22]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${72 + dy}" r="4.500" fill="#141210" opacity=".28"/>`).join("") +
        rayons(cx, 72, 33, n, "e") + P.reflet(cx, 72, 40) + P.frac(cx, 160, n / 2, n)).join("") + T(108, 79, "=") + T(212, 79, "=") },
    zero: { "L'ascenseur":
      P.fond() + P.ombre(70, 192, 44, 5) + `<rect x="34" y="8" width="70" height="180" rx="10" fill="url(#p-metal)" stroke="#141210" stroke-width="4"/>` +
        [["2", "o"], ["1", "w"], ["0", "w"], ["−1", "w"], ["−2", "w"], ["−3", "f"]].map(([t, cls], i) => P.boule(69, 28 + 28 * i, 12, cls, ` style="stroke-width:3"`) + `<text x="69" y="${33 + 28 * i}" style="font-size:14px${cls === "f" ? ";fill:#fff" : ""}">${t}</text>`).join("") +
        F.fl(128, 28, 128, 172) + [56, 84, 112, 140].map((y) => `<path class="t" d="M120 ${y}H136"/>`).join("") +
        T(232, 70, "2 + (−5)", "G") + T(232, 112, "= −3", "G") + T(232, 156, "5 étages vers le bas", "s") },
    recette: { "Le nombre caché":
      P.fond() + P.bonhomme(40, 78, 44, "w") + P.ombre(40, 142, 16, 3) + `<ellipse class="w" cx="40" cy="124" rx="13" ry="17"/><ellipse cx="40" cy="124" rx="13" ry="17" fill="url(#p-boule)"/>` +
        [["4", "2"], ["6", "3"], ["12", "6"]].map(([a, b], i) => { const x = 80 + 78 * i;
          return P.pave(x, 30, 66, 48, "w", 8) + T(x + 33, 67, a, "X") + P.pave(x, 106, 66, 48, "o", 8) + T(x + 33, 143, b, "X") + F.fl(x + 33, 81, x + 33, 103); }).join("") +
        T(194, 190, "× 0,5", "G") },
    briques: { "Les nombres têtus":
      P.fond() + P.ombre(74, 106, 60, 6) + P.car(20, 16, 4, 3, 28, "var(--k)") + P.ombre(112, 164, 96, 6) + P.car(20, 132, 7, 1, 26, "#f2b705") +
        Array.from({ length: 12 }, (_, k) => `<circle cx="${33 + 28 * (k % 4)}" cy="${29 + 28 * Math.floor(k / 4)}" r="6" fill="#fff" opacity=".4"/>`).join("") +
        Array.from({ length: 7 }, (_, k) => `<circle cx="${32 + 26 * k}" cy="144" r="5.500" fill="#fff" opacity=".45"/>`).join("") +
        T(224, 54, "12 = 3 × 4", "G") + T(224, 80, "ou 2 × 6", "s") + T(264, 142, "7 = 1 × 7") + T(264, 164, "et c'est tout", "s") },
    geants: { "L'échiquier du roi":
      P.fond() + P.ombre(96, 188, 84, 5) + P.car(14, 20, 8, 8, 20, (i, j) => i === 0 && j === 0 ? "#f2b705" : i === 7 && j === 7 ? "var(--k)" : (i + j) % 2 ? "#b98b5a" : "#fff3d6", 0) +
        `<rect class="e" x="14" y="20" width="160" height="160"/>` +
        [1, 2, 4, 8].map((n, c) => Array.from({ length: n }, (_, g) => `<circle cx="${r1(14 + 20 * c + (n === 1 ? 10 : 4 + 4 * (g % 4)))}" cy="${n === 1 ? 30 : n <= 4 ? 30 : 26 + 8 * Math.floor(g / 4)}" r="1.800" fill="#141210"/>`).join("")).join("") +
        T(250, 44, "1 grain,") + T(250, 70, "puis 2, 4, 8…", "s") + T(250, 112, "case 64 :") + T(250, 150, "2⁶³", "G") + F.fl(214, 164, 180, 170) },
    racine: {
      "La corde à treize nœuds":
        P.fond() + `<path d="M76 166L76 64L212 166Z" fill="#141210" opacity=".1"/>` + `<path class="t" d="M70 144H86V160"/>` + corde("M70 160V58L206 160Z") +
          [[70, 58], [70, 92], [70, 126], [104, 160], [138, 160], [172, 160], [206, 160], [178.800, 139.600], [151.600, 119.200], [124.400, 98.800], [97.200, 78.400]].map(([x, y]) => P.boule(x, y, 7, "o", ` style="stroke-width:3"`)).join("") +
          P.boule(66, 164, 7, "o", ` style="stroke-width:3"`) + P.boule(75, 157, 7, "f", ` style="stroke-width:3"`) +
          T(46, 116, "3") + T(138, 190, "4") + T(160, 98, "5") + T(240, 44, "3² + 4² = 5²") + T(240, 70, "9 + 16 = 25", "s"),
      "Le carré penché":
        P.fond() + `<rect x="30" y="36" width="140" height="140" fill="#141210" opacity=".14"/><rect class="w" x="24" y="30" width="140" height="140"/>` +
          `<path class="f" d="M94 30L164 100L94 170L24 100Z"/>` + P.lum("M94 30L164 100L94 170L24 100Z") + `<path class="t" d="M94 30V170M24 100H164"/>` +
          T(59, 22, "1") + T(129, 22, "1") + T(94, 96, "aire 2", "W") + T(142, 58, "√2", "s") +
          T(244, 62, "aire = 2") + T(244, 96, "côté = √2") + T(244, 130, "√2 ≈ 1,414") + T(244, 164, "4 demi-carreaux", "s") },
    compas: { "Les trois coins déchirés":
      P.fond() + `<path d="M35 156L145 156L105 46Z" fill="#141210" opacity=".14"/><path class="w" d="M30 150L140 150L100 40Z"/>` +
        P.sect(30, 150, 28, 32.5, 90, "w", fill("#c0622d")) + P.sect(140, 150, 28, 270, 340, "o") + P.sect(100, 40, 28, 160, 212.5, "b") + `<path class="e" d="M30 150L140 150L100 40Z"/>` +
        F.fl(150, 108, 188, 108) + P.ombre(244, 156, 54, 5) +
        P.sect(240, 150, 46, 270, 327.5, "w", fill("#c0622d")) + P.sect(240, 150, 46, 327.5, 380, "b") + P.sect(240, 150, 46, 20, 90, "o") + P.lum("M194 150A46 46 0 0 1 286 150Z") +
        `<path class="e" d="M180 150H300"/>` + T(240, 184, "180°", "G") + T(240, 40, "bout à bout :", "s") + T(240, 62, "un angle plat", "s") },
    plein: { "Le tour de la roue":
      P.fond() + `<path class="e" d="M8 128H312"/><path class="a" d="M44 128H270.200"/>` + [44, 116, 188, 260].map((x) => `<path class="e" d="M${x} 118V138"/>`).join("") + `<path class="e" d="M270.200 118V138"/>` +
        roue(270.200, 92, 36, ` opacity=".4"`) + roue(44, 92, 36) + P.arc(88, 58, 228, 58, -40) + T(158, 26, "un tour") +
        T(80, 158, "1") + T(152, 158, "2") + T(224, 158, "3") + `<path d="M260 128H270.200" fill="none" stroke="#d1495b" stroke-width="7"/><path class="t" d="M265 136V160"/>` + T(252, 178, "le petit bout", "s") + T(100, 188, "π ≈ 3,14") },
    tresor: { "Trois pas à l'est, deux au nord":
      P.fond("eau") + `<path d="M22 22Q110 4 204 20Q214 100 206 184Q110 196 20 182Q10 100 22 22Z" fill="#141210" opacity=".2" transform="translate(4 5)"/>` +
        `<path class="w"${fill("#f0dba8")} d="M22 22Q110 4 204 20Q214 100 206 184Q110 196 20 182Q10 100 22 22Z"/>` +
        Array.from({ length: 20 }, (_, k) => `<circle cx="${38 + 36 * (k % 5)}" cy="${164 - 36 * Math.floor(k / 5)}" r="2.500" fill="#141210" opacity=".5"/>`).join("") +
        `<path class="d" d="M38 164H146V98"/>` + F.fl(38, 164, 140, 96) + P.boule(38, 164, 8, "o", ` style="stroke-width:3"`) +
        `<path d="M136 82L156 102M156 82L136 102" fill="none" stroke="#d1495b" stroke-width="6" stroke-linecap="round"/>` +
        T(92, 184, "3", "s") + T(160, 136, "2", "s") + F.fl(186, 66, 186, 36, true) + T(186, 86, "N", "s") +
        T(264, 80, "(3 ; 2)", "W") + T(264, 116, "3 à l'est", "s W") + T(264, 138, "2 au nord", "s W") },
    balance: { "La même chose des deux côtés":
      P.fond() + T(160, 38, "3x + 2 = 14", "G") + P.ombre(160, 182, 50, 5) + `<path d="M160 134L136 180H184Z" fill="url(#p-metal)" stroke="#141210" stroke-width="4" stroke-linejoin="round"/>` + P.baton(28, 128, 292, 128) +
        [42, 76, 110].map((x) => `<path class="f" d="M${x - 15} 120V98Q${x - 15} 84 ${x - 5} 82H${x + 5}Q${x + 15} 84 ${x + 15} 98V120Z"/><path class="e" d="M${x - 6} 80L${x} 72L${x + 6} 80"/>` + T(x, 112, "x", "s W")).join("") +
        P.boule(134, 111, 9, "o", ` style="stroke-width:3"`) + P.boule(152, 111, 9, "o", ` style="stroke-width:3"`) + P.pave(204, 80, 72, 40, "o", 6) + T(240, 108, "14") },
    robot: { "Devine mon nombre":
      P.fond() + `<path class="d" d="M160 54H300V84H160M90 94H160V124H90M56 134H90V164H56"/>` +
        P.pave(20, 14, 280, 30, "f", 6) + T(160, 36, "100 nombres", "W") + P.pave(20, 54, 140, 30, "f", 6) + T(90, 76, "50", "W") + P.pave(20, 94, 70, 30, "f", 6) + T(55, 116, "25", "W") +
        P.pave(20, 134, 36, 30, "f", 6) + T(38, 155, "13", "s W") + T(242, 114, "puis 7, 4, 2, 1", "s") + T(206, 166, "7 questions", "G") },
    des: { "Le sept gagne":
      P.fond() + Array.from({ length: 6 }, (_, i) => P.de(110 + 25 * i, 8, 21, i + 1) + P.de(82, 36 + 25 * i, 21, i + 1)).join("") +
        P.car(108, 34, 6, 6, 25, (i, j) => i + j === 5 ? "#f2b705" : "#fffaf0", 4) + T(40, 70, "total", "s") + T(40, 108, "7", "X") + T(40, 142, "6 cas", "s") + T(40, 162, "sur 36", "s") + T(290, 110, "1/6", "s") },
    sondage: {
      "Le milliardaire entre dans le café":
        P.fond() + `<rect x="262" y="-6" width="34" height="158" fill="#f2b705" stroke="#141210" stroke-width="4"/><rect x="262" y="-6" width="34" height="158" fill="url(#p-lum)"/>` +
          Array.from({ length: 9 }, (_, i) => `<rect class="o" style="stroke-width:3" x="${18 + 26 * i}" y="138" width="16" height="12" rx="2"/>` + P.bonhomme(26 + 26 * i, 192, 30, "w")).join("") +
          P.bonhomme(279, 192, 30, "f") +
          `<path class="e" d="M8 150H312"/><path class="d" d="M8 132H312M8 44H312"/>` + T(124, 122, "médiane : 2 000 €", "s") + T(124, 34, "moyenne : 100 millions", "s"),
      "Le graphique menteur":
        P.fond() + `<path class="e" d="M34 26V150H132"/>` + [[150, "46"], [114, "48"], [78, "50"], [42, "52"]].map(([y, t]) => `<path class="t" d="M28 ${y}H34"/>` + T(16, y + 5, t, "s")).join("") +
          P.pave(50, 114, 30, 36, "f", 3) + P.pave(92, 42, 30, 108, "f", 3) + T(65, 106, "48", "s") + T(107, 34, "52", "s") +
          `<path class="e" d="M198 26V150H296"/>` + [[150, "0"], [98, "25"], [46, "50"]].map(([y, t]) => `<path class="t" d="M192 ${y}H198"/>` + T(180, y + 5, t, "s")).join("") +
          P.pave(214, 50.300, 30, 99.700, "g", 3) + P.pave(256, 42, 30, 108, "g", 3) + T(229, 42, "48", "s") + T(271, 34, "52", "s") +
          T(82, 180, "l'axe part de 46", "s") + T(246, 180, "l'axe part de 0", "s") },
    escaliers: {
      "L'écolier qui additionnait vite":
        `<rect width="320" height="200" fill="#8a5a2b"/><rect x="8" y="8" width="304" height="184" rx="4" fill="#2f5d50" stroke="#141210" stroke-width="4"/><rect x="8" y="8" width="304" height="184" rx="4" fill="url(#p-lum)" opacity=".5"/>` +
          [[34, 286, -14, "#fff"], [70, 244, 16, "#ffe66b"], [106, 204, 46, "#f6b6cf"]].map(([a, b, h, k]) => `<path d="M${a} 92Q160 ${h} ${b} 92" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round" opacity=".9"/>`).join("") +
          [[34, "1"], [70, "2"], [106, "3"], [155, "…"], [204, "98"], [244, "99"], [286, "100"]].map(([x, t]) => T(x, 116, t, "W")).join("") +
          T(160, 148, "50 paires qui valent 101", "s W") + T(160, 180, "50 × 101 = 5 050", "G W"),
      "Le nénuphar":
        P.fond() + etang(80, true) + etang(240, false) + F.fl(142, 86, 178, 86) + T(160, 70, "× 2") + T(80, 162, "jour 29") + T(240, 162, "jour 30") + T(80, 184, "la moitié", "s") + T(240, 184, "tout l'étang", "s") },
  });
}
