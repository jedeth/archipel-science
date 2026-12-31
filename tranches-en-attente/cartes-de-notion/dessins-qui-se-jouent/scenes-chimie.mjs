// Scènes de chimie et du microscope à force atomique, communes à la carte fixe et à la carte jouée.
export function sceneAfm(u, vu) {
  // 31 points de dessin = un atome = 0,3 nm. La pointe reste fixe ; l'échantillon glisse, monte et descend.
  const RO = "#c62828", BL = "#1d5fbf", VI = "#4b3f8f", X = 150, dx = 31 - u, relief = (v) => { const d = ((v + 15.5) % 31 + 31) % 31 - 15.5; return Math.sqrt(441 - d * d) - 6; }, h = relief(u), yc = 98 + h, f = (n) => n.toFixed(1);
  const t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>";
  let s = '<path d="M118 154L' + f(118 + dx * .7) + " " + f(yc + 17) + "H" + f(182 + dx * .7) + 'L182 154Z" style="fill:#d9c7f2;stroke:#141210;stroke-width:2.5;stroke-linejoin:round"/>' + t(f(150 + dx * .35), 149, "piézo", "font-size:12px");
  s += '<rect x="' + f(41 + dx) + '" y="' + f(yc + 11) + '" width="218" height="7" style="fill:#8a7f69;stroke:#141210;stroke-width:1.5"/>';
  for (let i = -3; i <= 3; i++) s += '<circle cx="' + f(X + dx + i * 31) + '" cy="' + f(yc) + '" r="15" style="fill:' + (i % 2 ? "#a9c5ee" : "#efb0a8") + ';stroke:#141210;stroke-width:1.8"/>';
  s += '<rect x="14" y="50" width="34" height="34" style="fill:#f8dd86;stroke:#141210;stroke-width:2.5"/><path d="M48 60L156 72L158 80L48 74Z" style="fill:#8a7f69;stroke:#141210;stroke-width:2.2;stroke-linejoin:round"/><path d="M143 78H157L150 98Z" fill="#141210"/>';
  s += '<path d="M86 8L146 72L178 16" style="fill:none;stroke:' + RO + ';stroke-width:3"/><rect x="164" y="4" width="34" height="13" style="fill:#dfeaf4;stroke:#141210;stroke-width:2"/>' + t(62, 18, "laser", "fill:" + RO);
  s += '<path d="M212 48H314M212 48V10" style="stroke:#141210;stroke-width:2"/>'; let d = ""; for (let v = 0; v <= vu; v += 1.55) d += (d ? "L" : "M") + f(216 + v * 1.5) + " " + f(44 - (relief(v) - 8.1) * 4); if (d) s += '<path d="' + d + '" style="fill:none;stroke:' + VI + ';stroke-width:3.5"/>';
  s += '<circle cx="' + f(216 + u * 1.5) + '" cy="' + f(44 - (h - 8.1) * 4) + '" r="4.500" style="fill:#f2b705;stroke:#141210;stroke-width:1.5"/>' + t(262, 64, "le relief lu", "font-size:12px;fill:" + VI);
  const vx = (u - 31) / 31 * .3, vz = Math.round((h - 8.1) / 31 * 300);
  return s + t(54, 148, "x : " + (vx < -.004 ? "− " : "+ ") + Math.abs(vx).toFixed(2).replace(".", ",") + " V", "fill:" + BL) + t(262, 148, "z : " + vz + " mV", "fill:" + VI);
}
export function sceneIndicateur(k) {
  const I = [["hélianthine", 3.1, 4.4, "#d8432b", "#f0b91c"], ["BBT", 6, 7.6, "#efc930", "#2f6fc4"], ["phénolphtaléine", 8.2, 10, "#f4efe4", "#d3378f"]][k], K = 10 ** -4.76, X = (v) => 44 + v * 5.2, Y = (p) => 148 - p * 9.6;
  const pH = (v) => { const V = 20 + v, a = 2 / V, b = .1 * v / V; let lo = 0, hi = 14; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, h = 10 ** -m; if (h + b - 1e-14 / h - a * K / (K + h) > 0) lo = m; else hi = m; } return lo; };
  const vol = (p) => { let lo = 0, hi = 40; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (pH(m) < p) lo = m; else hi = m; } return lo; }, f = (n) => n.toFixed(1), t = (x, y, m, st) => '<text class="s" x="' + f(x) + '" y="' + f(y) + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>";
  let d = ""; for (let v = 0; v <= 36; v += (v > 18 && v < 22 ? .1 : .5)) d += (d ? "L" : "M") + f(X(v)) + " " + f(Y(pH(v)));
  const v1 = vol(I[1]), v2 = vol(I[2]);
  let s = '<rect x="44" y="' + f(Y(14)) + '" width="194" height="' + f(Y(I[2]) - Y(14)) + '" style="fill:' + I[4] + ';opacity:.55"/><rect x="44" y="' + f(Y(I[1])) + '" width="194" height="' + f(148 - Y(I[1])) + '" style="fill:' + I[3] + ';opacity:.55"/><rect x="44" y="' + f(Y(I[2])) + '" width="194" height="' + f(Y(I[1]) - Y(I[2])) + '" style="fill:#fffaf0;stroke:#141210;stroke-width:1.5;stroke-dasharray:5 4"/>';
  s += '<path d="M44 148H242M44 148V12" style="stroke:#141210;stroke-width:3"/><path d="' + d + '" style="fill:none;stroke:#141210;stroke-width:4"/><path d="M' + f(X(20)) + " " + f(Y(8.73)) + 'V148" style="stroke:#5c5340;stroke-width:1.8;stroke-dasharray:5 4"/><circle cx="' + f(X(20)) + '" cy="' + f(Y(8.73)) + '" r="5.500" style="fill:#f2b705;stroke:#141210;stroke-width:2"/>';
  s += t(28, 18, "pH") + t(30, Y(8.73) + 5, "8,7") + t(281, 26, "il vire de") + t(281, 46, String(I[1]).replace(".", ",") + " à " + String(I[2]).replace(".", ","), "font-size:14px") + t(X(20) + 26, 143, "20 mL") + t(281, 76, v2 - v1 < .1 ? "soit à" : "soit de") + (v2 - v1 < .1 ? "" : t(281, 94, v1.toFixed(1).replace(".", ",") + " à", "font-size:15px")) + t(281, v2 - v1 < .1 ? 94 : 112, v2.toFixed(1).replace(".", ",") + " mL", "font-size:15px");
  return s + t(281, 138, k === 2 ? "juste !" : k ? "un peu tôt" : "trop tôt", "font-size:13px;fill:" + (k === 2 ? "#0b6e4f" : "#c62828"));
}
export function sceneTampon(p) {
  const r = 10 ** (p - 4.76), b = r / (1 + r), n = Math.round(b * 24), RO = "#d8574a", BL = "#3f78c4", t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:14px;' + (st || "") + '">' + m + "</text>";
  let s = '<path d="M22 22V138Q22 148 32 148H128Q138 148 138 138V22" style="fill:#eef4fb;stroke:#141210;stroke-width:3"/>';
  for (let i = 0; i < 24; i++) { const q = (i * 7) % 24, x = 40 + (i % 6) * 16, y = 40 + Math.floor(i / 6) * 28; s += '<circle cx="' + (x + (Math.floor(i / 6) % 2) * 6) + '" cy="' + y + '" r="6.500" style="fill:' + (q < n ? BL : RO) + ';stroke:#141210;stroke-width:1.3"/>'; }
  const w = 130; s += '<rect x="168" y="84" width="' + w + '" height="24" style="fill:' + BL + ';stroke:#141210;stroke-width:2.5"/><rect x="168" y="84" width="' + (w * (1 - b)).toFixed(1) + '" height="24" style="fill:' + RO + ';stroke:#141210;stroke-width:1.5"/>';
  s += '<text x="233" y="38" style="font-size:24px;text-anchor:middle">pH ' + p.toFixed(1).replace(".", ",") + "</text>" + t(233, 60, "pKa = 4,8") + t(196, 78, "acide", "fill:#b23a2e") + t(272, 78, "base", "fill:" + BL);
  const q = r >= 1 ? r : 1 / r, e = q < 1.15 ? "moitié, moitié" : (r > 1 ? "base" : "acide") + " : " + (q < 10 ? q.toFixed(1).replace(".", ",") : Math.round(q)) + " fois plus";
  return s + t(233, 132, e, "font-size:12.500px");
}
export function sceneNoyaux(vivants, histoire) {
  const n = vivants.filter(Boolean).length, X = (k) => 190 + k * 19, Y = (v) => 134 - v * 1.08, t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>"; let s = "";
  for (let i = 0; i < 100; i++) s += '<circle cx="' + (20 + (i % 10) * 14) + '" cy="' + (18 + Math.floor(i / 10) * 13.5) + '" r="5.500" style="fill:' + (vivants[i] ? "#c62828" : "#d8cdb2") + ';stroke:#141210;stroke-width:1.1"/>';
  let d = ""; for (let k = 0; k <= 6; k += .2) d += (d ? "L" : "M") + X(k).toFixed(1) + " " + Y(100 * 2 ** -k).toFixed(1);
  s += '<path d="M184 134H314M190 140V18" style="stroke:#141210;stroke-width:3"/><path d="' + d + '" style="fill:none;stroke:#1d5fbf;stroke-width:3;stroke-dasharray:7 4"/>';
  histoire.forEach((v, k) => { s += '<circle cx="' + X(k) + '" cy="' + Y(v).toFixed(1) + '" r="5.500" style="fill:#f2b705;stroke:#141210;stroke-width:1.8"/>'; });
  return s + '<text x="270" y="42" style="font-size:26px;text-anchor:middle;fill:#c62828">' + n + "</text>" + t(270, 60, "encore là") + t(250, 151, "demi-vies");
}
export function sceneRendement(n) {
  const K = 4, X = (v) => 52 + v * 17, Y = (v) => 136 - v * 1.12, f = (v) => { const b = K * (1 + v); return 100 * (b - Math.sqrt(b * b - 4 * (K - 1) * K * v)) / (2 * (K - 1)); }, t = (x, y, m, st) => '<text class="s" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>";
  let d = ""; for (let v = 0; v <= 11; v += .1) d += (d ? "L" : "M") + X(v).toFixed(1) + " " + Y(f(v)).toFixed(1);
  let s = '<path d="M46 136H262M52 142V14" style="stroke:#141210;stroke-width:3"/><path d="M52 ' + Y(100) + 'H250" style="stroke:#0b6e4f;stroke-width:2;stroke-dasharray:3 4"/><path d="' + d + '" style="fill:none;stroke:#1d5fbf;stroke-width:4"/>';
  s += '<path d="M' + X(n) + " 136V" + Y(f(n)).toFixed(1) + 'H52" style="fill:none;stroke:#5c5340;stroke-width:1.8;stroke-dasharray:5 4"/><circle cx="' + X(n) + '" cy="' + Y(f(n)).toFixed(1) + '" r="6" style="fill:#f2b705;stroke:#141210;stroke-width:2"/>';
  s += t(24, Y(f(n)) + 5, Math.round(f(n)) + " %", "fill:#1d5fbf") + t(X(n), 152, String(n));
  return s + t(286, 141, "mol") + t(276, Y(100) + 5, "100 %", "fill:#0b6e4f") + t(180, 76, "rendement en ester", "paint-order:stroke;stroke:#f8efda;stroke-width:6;stroke-linejoin:round;") + t(180, 94, "1 mol d’acide,", "paint-order:stroke;stroke:#f8efda;stroke-width:6;stroke-linejoin:round;") + t(180, 111, n + " mol d’alcool", "paint-order:stroke;stroke:#f8efda;stroke-width:6;stroke-linejoin:round;fill:#1d5fbf");
}
export function sceneFlotteur(sel) {
  const d = sel ? 1.15 : 1, t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>";
  let s = '<rect x="14" y="52" width="196" height="98" style="fill:' + (sel ? "#a9cfe0" : "#d5e7f5") + '"/><path d="M12 22V142Q12 152 22 152H202Q212 152 212 142V22" style="fill:none;stroke:#141210;stroke-width:3"/><path d="M14 52H210" style="stroke:#1d5fbf;stroke-width:2.5"/>';
  [["PP", .9, "#f8dd86"], ["PEHD", .95, "#b9dcc0"], ["PS", 1.05, "#efb0a8"], ["PET", 1.38, "#d9c7f2"]].forEach(([n, v, c], i) => { const h = 24, y = v < d ? 52 - h * (1 - v / d) : 126; s += '<rect x="' + (20 + i * 47) + '" y="' + y.toFixed(1) + '" width="42" height="' + h + '" rx="4" style="fill:' + c + ';stroke:#141210;stroke-width:2"/>' + t(41 + i * 47, (y + 16.5).toFixed(1), n, "font-size:12px") + t(268, 72 + i * 20, n + " " + String(v.toFixed(2)).replace(".", ","), "fill:" + (v < d ? "#0b6e4f" : "#c62828")); });
  return s + t(268, 20, sel ? "eau très salée" : "eau pure") + t(268, 38, sel ? "1,15 g/cm³" : "1,00 g/cm³", "fill:#1d5fbf") + t(268, 56, "en g/cm³ :", "font-size:12px") + t(268, 150, "vert : flotte", "font-size:12px;fill:#0b6e4f");
}
export function sceneCheveu(q) {
  const t = (x, y, m, st) => '<text class="s" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>", b = q ? 26 : 0, xg = (y) => 46 + b * Math.sin((y - 10) / 42), xd = (y) => 142 + b * Math.sin((y - 10) / 42);
  let s = ""; for (const x of [xg, xd]) { let d = ""; for (let y = 8; y <= 152; y += 3) d += (d ? "L" : "M") + x(y).toFixed(1) + " " + y; s += '<path d="' + d + '" style="fill:none;stroke:#141210;stroke-width:13;stroke-linecap:round"/><path d="' + d + '" style="fill:none;stroke:#c99a5b;stroke-width:8;stroke-linecap:round"/>'; }
  const S = (x, y, m) => '<circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="9" style="fill:#f2b705;stroke:#141210;stroke-width:1.8"/>' + t(x, y + 4.5, "S") + (m ? t(x + m * 16, y + 4.5, "H", "fill:#1d5fbf") : "");
  [26, 62, 98, 134].forEach((y, i) => { const z = q === 2 ? [26, 62, 98, 134][i + 1] : y, g = xg(y) + 16; if (z === undefined) { s += S(g, y, 1) ; return; } const r = xd(z) - 16; if (q !== 1) s += '<path d="M' + g.toFixed(1) + " " + y + "L" + r.toFixed(1) + " " + z + '" style="stroke:#c62828;stroke-width:4"/>'; s += S(g, y, q === 1 ? 1 : 0) + S(r, z, q === 1 ? -1 : 0); });
  if (q === 2) s += S(xd(26) - 16, 26, -1);
  const M = [["cheveu raide", "des ponts S–S", "tiennent", "les chaînes"], ["enroulé, réduit", "les ponts", "s’ouvrent :", "S–H et H–S"], ["oxydé, fixé", "de nouveaux", "ponts S–S,", "décalés"]][q];
  return s + M.map((m, i) => t(250, 50 + i * 24, m, i ? "" : "font-size:15px;fill:#c62828")).join("");
}
export function sceneMolecules(tour, penche) {
  // Trois modèles éclatés, à 19 points de dessin par ångström. Longueurs et angles usuels : C–C 1,52 ; C–N 1,47 ; C=O 1,23 ; C–Cl 1,79 ; C–H 1,09 ; N–H 1,01.
  const q = .8165, h = .5774, u = .9428, R = Math.PI / 180, ech = 19, K = { C: ["#5c5340", 7.5], H: ["#fffaf0", 4.6], N: ["#1d5fbf", 7.5], O: ["#c62828", 7.5], Cl: ["#0b6e4f", 9.5] };
  const H3 = (P, sens, r, angles) => angles.map((p) => ["H", P[0] + sens * r / 3, P[1] + r * u * Math.cos(p * R), P[2] + r * u * Math.sin(p * R)]);
  const M = [
    { x: 50, nom: "amine", a: "CH₃", g: "NH₂", c: "#a9c5ee", k: "#1d5fbf", dit: "le poisson", gr: [1],
      at: [["C", -.735, 0, 0], ["N", .735, 0, 0], ...H3([-.735, 0, 0], -1, 1.09, [90, 210, 330]), ...H3([.735, 0, 0], 1, 1.01, [30, 150])], li: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6]] },
    { x: 154, nom: "amide", a: "CH₃", g: "CO–NH₂", c: "#b9dcc0", k: "#0b6e4f", dit: "nylon, protéines", gr: [0, 1, 2],
      at: [["C", 0, 0, 0], ["O", .615, 1.065, 0], ["N", .68, -1.178, 0], ["C", -1.51, 0, 0], ["H", 1.69, -1.178, 0], ["H", .175, -2.053, 0], ...H3([-1.51, 0, 0], -1, 1.09, [90, 210, 330])], li: [[0, 1, 2], [0, 2], [0, 3], [2, 4], [2, 5], [3, 6], [3, 7], [3, 8]] },
    { x: 266, nom: "halogénoalcane", a: "CH₃–CH₂", g: "Cl", c: "#efb0a8", k: "#c62828", dit: "solvants", gr: [2],
      at: [["C", 0, 0, 0], ["C", -1.52 * q, -1.52 * h, 0], ["Cl", 1.79 * q, -1.79 * h, 0], ["H", 0, 1.09 * h, 1.09 * q], ["H", 0, 1.09 * h, -1.09 * q], ["H", -1.52 * q - 1.09 * q, -1.52 * h + 1.09 * h, 0], ["H", -1.52 * q, -1.52 * h - 1.09 * h, 1.09 * q], ["H", -1.52 * q, -1.52 * h - 1.09 * h, -1.09 * q]], li: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7]] },
  ];
  const f = (n) => n.toFixed(1), t = (x, y, m, st) => '<text class="s" x="' + f(x) + '" y="' + y + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>", ct = Math.cos(tour), st = Math.sin(tour), cp = Math.cos(penche), sp = Math.sin(penche);
  let s = "";
  for (const m of M) {
    const n = m.at.length, g = [1, 2, 3].map((i) => m.at.reduce((a, p) => a + p[i], 0) / n);
    const P = m.at.map(([el, x, y, z]) => { x -= g[0]; y -= g[1]; z -= g[2]; const x1 = x * ct + z * st, z1 = -x * st + z * ct; return { el, x: x1, y: y * cp - z1 * sp, z: y * sp + z1 * cp, r: K[el][1] }; });
    const X = (v) => m.x + ech * v, Y = (v) => 58 - ech * v, dans = (i) => m.gr.includes(i);
    for (const [i, j] of m.li) if (dans(i) && dans(j)) s += '<path d="M' + f(X(P[i].x)) + " " + f(Y(P[i].y)) + "L" + f(X(P[j].x)) + " " + f(Y(P[j].y)) + '" style="stroke:' + m.c + ';stroke-width:17;stroke-linecap:round"/>';
    for (const i of m.gr) s += '<circle cx="' + f(X(P[i].x)) + '" cy="' + f(Y(P[i].y)) + '" r="' + (P[i].r + 6) + '" style="fill:' + m.c + '"/>';
    const O = P.map((p) => ({ z: p.z, d: '<circle cx="' + f(X(p.x)) + '" cy="' + f(Y(p.y)) + '" r="' + p.r + '" style="fill:' + K[p.el][0] + ';stroke:#141210;stroke-width:1.8"/>' }));
    for (const [i, j, double] of m.li) {
      const a = P[i], b = P[j], d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), e = [(b.x - a.x) / d, (b.y - a.y) / d, (b.z - a.z) / d], ra = a.r * .8 / ech, rb = b.r * .8 / ech;
      const x1 = X(a.x + e[0] * ra), y1 = Y(a.y + e[1] * ra), x2 = X(b.x - e[0] * rb), y2 = Y(b.y - e[1] * rb), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l * 2.6, ny = (x2 - x1) / l * 2.6;
      const trait = (dx, dy, w) => '<path d="M' + f(x1 + dx) + " " + f(y1 + dy) + "L" + f(x2 + dx) + " " + f(y2 + dy) + '" style="stroke:#141210;stroke-width:' + w + ';stroke-linecap:round"/>';
      O.push({ z: (a.z + b.z) / 2, d: double ? trait(nx, ny, 2.6) + trait(-nx, -ny, 2.6) : trait(0, 0, 4) });
    }
    s += O.sort((a, b) => a.z - b.z).map((o) => o.d).join("");
    const wa = m.a.length * 8.3, wb = 12 + m.g.length * 8.3, x0 = m.x - (wa + 10 + wb) / 2;
    s += '<text class="s" x="' + f(x0 + wa) + '" y="128" style="font-size:13px;text-anchor:end">' + m.a + '</text><path d="M' + f(x0 + wa + 2) + " 123H" + f(x0 + wa + 10) + '" style="stroke:#141210;stroke-width:2.5"/><rect x="' + f(x0 + wa + 10) + '" y="110" width="' + f(wb) + '" height="26" rx="4" style="fill:' + m.c + ';stroke:#141210;stroke-width:2.2"/>' + t(x0 + wa + 10 + wb / 2, 128, m.g, "font-size:13px");
    s += t(m.x, 153, m.nom, "font-size:11.500px;fill:" + m.k) + t(m.x, 168, m.dit, "font-size:11.500px");
  }
  ["C", "H", "N", "O", "Cl"].forEach((el, i) => { const x = 62 + i * 46; s += '<circle cx="' + x + '" cy="186" r="5.500" style="fill:' + K[el][0] + ';stroke:#141210;stroke-width:1.5"/>' + t(x + 9, 191, el, "text-anchor:start"); });
  return s;
}
export function sceneLambda(k) {
  // Ce qui sort du pot selon λ : une allure, pas des mesures.
  const L = [.9, .97, 1, 1.03, 1.1][k], V = [[95, 80, 3], [40, 35, 3], [3, 3, 3], [2, 3, 60], [2, 6, 95]][k], X = (l) => 30 + (l - .88) / .24 * 260, f = (n) => n.toFixed(1), t = (x, y, m, st) => '<text class="s" x="' + f(x) + '" y="' + y + '" style="font-size:12px;' + (st || "") + '">' + m + "</text>";
  let s = '<rect x="' + f(X(.99)) + '" y="22" width="' + f(X(1.01) - X(.99)) + '" height="20" style="fill:#b9dcc0;stroke:#0b6e4f;stroke-width:1.5"/><path d="M30 32H290" style="stroke:#141210;stroke-width:3"/>';
  for (const l of [.9, 1, 1.1]) s += '<path d="M' + f(X(l)) + ' 27V37" style="stroke:#141210;stroke-width:2"/>' + t(X(l), 54, l.toFixed(2).replace(".", ","));
  s += '<path d="M' + f(X(L)) + ' 30l-7 -13h14Z" style="fill:#f2b705;stroke:#141210;stroke-width:2"/>' + t(84, 13, "riche : trop d’essence", "fill:#c62828") + t(246, 13, "pauvre : trop d’air", "fill:#1d5fbf") + t(16, 37, "λ", "font-size:15px");
  [["monoxyde de carbone", "#5c5340"], ["essence imbrûlée", "#d2691e"], ["oxydes d’azote", "#4b3f8f"]].forEach(([n, c], i) => { const y = 66 + i * 25, w = Math.max(3, V[i] * 1.3); s += t(156, y + 14, n, "text-anchor:end") + '<rect x="162" y="' + y + '" width="' + f(w) + '" height="18" style="fill:' + c + ';stroke:#141210;stroke-width:2"/>'; });
  return s + t(160, 152, k === 2 ? "à la sortie du pot : presque plus rien" : "ce qui reste à la sortie du pot", "fill:" + (k === 2 ? "#0b6e4f" : "#141210"));
}
export function sceneAnode(q) {
  const t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:12px;' + (st || "") + '">' + m + "</text>", ion = (x, y, m, c) => '<circle cx="' + x + '" cy="' + y + '" r="12" style="fill:' + c + ';stroke:#141210;stroke-width:1.5"/>' + t(x, y + 4, m, "font-size:10px");
  const fl = (x1, y, x2, c) => '<path d="M' + x1 + " " + y + "H" + x2 + '" style="stroke:' + c + ';stroke-width:3"/><path d="M' + x2 + " " + y + "l" + (x2 > x1 ? -8 : 8) + ' -5v10Z" style="fill:' + c + '"/>';
  const rouille = q === "rien" ? [[96, 62], [102, 98], [97, 130]] : q === "cuivre" ? [[96, 46], [102, 64], [97, 82], [103, 118], [96, 132], [101, 146]] : [];
  let s = '<rect x="8" y="34" width="204" height="120" style="fill:#d5e7f5"/><path d="M8 34H212" style="stroke:#1d5fbf;stroke-width:2.5"/>' + t(46, 50, "eau de mer", "fill:#1d5fbf") + '<rect x="92" y="14" width="18" height="140" style="fill:#8a7f69;stroke:#141210;stroke-width:2.5"/>' + t(72, 26, "acier");
  for (const [x, y] of rouille) s += '<circle cx="' + x + '" cy="' + y + '" r="7" style="fill:#b5541c;stroke:#141210;stroke-width:1.2"/>';
  if (q === "zinc") s += '<path d="M110 62H146V74L138 80L146 88V104L134 110H110Z" style="fill:#a9c5ee;stroke:#141210;stroke-width:2.5;stroke-linejoin:round"/>' + t(126, 91, "zinc") + ion(182, 72, "Zn²⁺", "#a9c5ee") + ion(190, 108, "Zn²⁺", "#a9c5ee") + fl(150, 86, 168, "#141210") + fl(140, 130, 114, "#c62828") + t(152, 134, "e⁻", "fill:#c62828");
  if (q === "cuivre") s += '<rect x="110" y="62" width="38" height="48" style="fill:#d2691e;stroke:#141210;stroke-width:2.5"/>' + t(129, 90, "cuivre", "font-size:11px;fill:#fff") + fl(114, 130, 140, "#c62828") + t(154, 134, "e⁻", "fill:#c62828");
  if (q !== "zinc") s += ion(58, 78, "Fe²⁺", "#efb0a8") + (q === "cuivre" ? ion(42, 112, "Fe²⁺", "#efb0a8") + ion(66, 138, "Fe²⁺", "#efb0a8") : "") + fl(88, 78, 74, "#141210");
  s += t(116, 27, q === "zinc" ? "acier protégé" : q === "rien" ? "l’acier rouille" : "rouille plus vite", "text-anchor:start;font-size:12.500px;fill:" + (q === "zinc" ? "#0b6e4f" : "#c62828"));
  s += '<path d="M236 32V146" style="stroke:#141210;stroke-width:2.5"/>';
  [["cuivre", "+ 0,34 V", .34, "cuivre"], ["fer", "− 0,44 V", -.44, ""], ["zinc", "− 0,76 V", -.76, "zinc"]].forEach(([n, v, e, qui]) => { const y = 72 - 84 * e, vif = qui === "" || qui === q; s += '<g style="opacity:' + (vif ? 1 : .35) + '"><circle cx="236" cy="' + y.toFixed(1) + '" r="5.500" style="fill:#f2b705;stroke:#141210;stroke-width:1.8"/>' + t(246, (y + 1).toFixed(1), n, "text-anchor:start") + t(246, (y + 14).toFixed(1), v, "text-anchor:start;font-size:11px") + "</g>"; });
  return s;
}
export function sceneTrempe(q) {
  const t = (x, y, m, st) => '<text class="s" x="' + x.toFixed(1) + '" y="' + y + '" style="font-size:12px;' + (st || "") + '">' + m + "</text>", X = (c) => 20 + c / 4.5 * 280, Y = (T) => 148 - T / 850 * 84;
  let s = '<rect x="20" y="8" width="' + (X(2.1) - 20).toFixed(1) + '" height="18" style="fill:#a9c5ee;stroke:#141210;stroke-width:2"/><rect x="' + X(2.1).toFixed(1) + '" y="8" width="' + (300 - X(2.1)).toFixed(1) + '" height="18" style="fill:#b9ae96;stroke:#141210;stroke-width:2"/>' + t(112, 22, "acier") + t(226, 22, "fonte") + '<circle cx="' + X(.8).toFixed(1) + '" cy="17" r="5.500" style="fill:#f2b705;stroke:#141210;stroke-width:1.8"/>';
  s += t(20, 39, "0", "font-size:11px") + t(X(.8), 39, "0,8 %", "font-size:11px") + t(X(2.1), 39, "2,1 %", "font-size:11px") + t(256, 39, "4,5 % de carbone", "font-size:11px");
  const c = q === "lent" ? [[78, 850], [168, 60]] : q === "trempe" ? [[78, 850], [82, 20], [168, 20]] : [[78, 850], [82, 20], [98, 20], [108, 300], [140, 300], [158, 20], [168, 20]];
  s += '<path d="M30 54V148H174" style="fill:none;stroke:#141210;stroke-width:2.5"/><path d="M30 ' + Y(20).toFixed(1) + "L58 " + Y(850) + c.map(([x, T]) => "L" + x + " " + Y(T).toFixed(1)).join("") + '" style="fill:none;stroke:#c62828;stroke-width:4;stroke-linejoin:round"/>' + t(70, 55, "850 °C", "fill:#c62828") + t(142, 62, "temps →", "font-size:11px");
  if (q === "revenu") s += t(124, Y(300) - 6, "300 °C", "fill:#c62828");
  const hv = { lent: 200, trempe: 800, revenu: 600 }[q], choc = { lent: 118, trempe: 18, revenu: 74 }[q];
  s += t(249, 62, "dureté : " + hv + " HV") + '<rect x="190" y="68" width="118" height="14" style="fill:#fffaf0;stroke:#141210;stroke-width:1.5"/><rect x="190" y="68" width="' + (hv / 800 * 118).toFixed(1) + '" height="14" style="fill:#4b3f8f;stroke:#141210;stroke-width:1.5"/>';
  s += t(249, 102, "tient aux chocs") + '<rect x="190" y="108" width="118" height="14" style="fill:#fffaf0;stroke:#141210;stroke-width:1.5"/><rect x="190" y="108" width="' + choc + '" height="14" style="fill:#0b6e4f;stroke:#141210;stroke-width:1.5"/>';
  return s + t(249, 145, { lent: "tendre, il plie", trempe: "très dur, cassant", revenu: "dur et tenace" }[q], "font-size:13.500px;fill:" + { lent: "#1d5fbf", trempe: "#c62828", revenu: "#0b6e4f" }[q]);
}
