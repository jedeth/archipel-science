// Scènes des ondes et de l'optique, communes à la carte fixe et à la carte jouée.
export function sceneMach(M) {
  const x0 = { 0: 160, 0.7: 204, 1: 232, 2: 262 }[M], y = 80, RO = "#c62828", BL = "#1d5fbf"; let s = "";
  const t = (x, yy, m, st) => '<text class="s" x="' + x + '" y="' + yy + '" style="font-size:14px;' + (st || "") + '">' + m + "</text>";
  if (M === 2) s += '<path d="M' + x0 + " " + y + "L" + (x0 - 121) + " 10M" + x0 + " " + y + "L" + (x0 - 121) + ' 150" style="fill:none;stroke:' + RO + ';stroke-width:5;stroke-linecap:round"/>';
  if (M === 1) s += '<path d="M' + (x0 + 1) + ' 12V148" style="fill:none;stroke:' + RO + ';stroke-width:5;stroke-linecap:round"/>';
  for (let i = 5; i > 0; i--) s += '<circle cx="' + (x0 - M * 14 * i).toFixed(1) + '" cy="' + y + '" r="' + 14 * i + '" style="fill:none;stroke:' + BL + ';stroke-width:2.2"/><circle cx="' + (x0 - M * 14 * i).toFixed(1) + '" cy="' + y + '" r="2" style="fill:' + BL + '"/>';
  s += '<path d="M' + (x0 + 9) + " " + y + "l-22 -5l-8 -9h-5l4 12l-4 4h35Z" + '" style="fill:#fffaf0;stroke:#141210;stroke-width:2;stroke-linejoin:round"/>';
  if (M === 0) s += t(280, 60, "autant") + t(280, 78, "partout");
  if (M === 0.7) s += t(284, 60, "serrés") + t(284, 78, "devant") + t(56, 84, "étirés");
  if (M === 1) s += t(280, 74, "un mur", "fill:" + RO) + t(280, 92, "de son", "fill:" + RO);
  if (M === 2) s += t(34, 30, "le bang", "fill:" + RO) + t(276, 40, "α = 30°", "font-size:17px;fill:" + RO);
  return s;
}
export function sceneFibre(a) {
  const R = Math.PI / 180, RO = "#c62828", x1 = 66, h = 44, pas = h * Math.tan(a * R), sort = a < 41.8; let s = "";
  const t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:14px;' + (st || "") + '">' + m + "</text>";
  s += '<rect x="4" y="62" width="312" height="44" style="fill:#d5e6f7"/><path d="M4 62H316M4 106H316" style="fill:none;stroke:#141210;stroke-width:3.5"/>';
  const recul = Math.min(pas, x1 - 8); s += '<path d="M' + (x1 - recul).toFixed(1) + " " + (62 + recul / Math.tan(a * R)).toFixed(1) + "L" + x1 + ' 62" style="fill:none;stroke:' + RO + ';stroke-width:4.5"/>';
  s += '<path d="M' + x1 + ' 34V98" style="fill:none;stroke:#5c5340;stroke-width:1.8;stroke-dasharray:5 4"/><path d="M' + x1 + " 88A26 26 0 0 1 " + (x1 - 26 * Math.sin(a * R)).toFixed(1) + " " + (62 + 26 * Math.cos(a * R)).toFixed(1) + '" style="fill:none;stroke:#4b3f8f;stroke-width:3"/>' + t(x1, 125, a + "°", "font-size:16px;fill:#4b3f8f");
  if (sort) { const r = Math.asin(1.5 * Math.sin(a * R)), l = 44, X = x1 + l * Math.sin(r) * (a > 38 ? 2 : 1), Y = 62 - l * Math.cos(r) * (a > 38 ? 2 : 1); s += '<path d="M' + x1 + " 62L" + X.toFixed(1) + " " + Y.toFixed(1) + '" style="fill:none;stroke:' + RO + ';stroke-width:4.5;stroke-linecap:round"/><circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="5" style="fill:' + RO + '"/>'; }
  let x = x1, haut = true, d = "M" + x1 + " 62"; while (x < 314) { const n = Math.min(314, x + pas), f = (n - x) / pas; d += "L" + n.toFixed(1) + " " + (haut ? 62 + h * f : 106 - h * f).toFixed(1); x = n; haut = !haut; if (sort && x > x1 + 3 * pas) break; }
  s += '<path d="' + d + '" style="fill:none;stroke:' + RO + ";stroke-width:" + (sort ? 1.4 : 4.5) + ";stroke-linejoin:round" + (sort ? ";stroke-dasharray:3 4" : "") + '"/>';
  s += t(214, 34, sort ? "elle s'échappe" : "réflexion totale", "font-size:17px;fill:" + (sort ? "#141210" : "#0b6e4f")) + t(34, 54, "air") + t(290, 124, "verre", "font-size:13px") + t(160, 146, "limite : 42° avec la perpendiculaire", "font-size:14px");
  return s;
}
export function sceneCristal(k) {
  const L = [1, 0.62, 0][k], V = ["0 V", "2 V", "5 V"][k], t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:13px;' + (st || "") + '">' + m + "</text>"; let s = "";
  const filtre = (x, vertical) => { let o = '<rect x="' + (x - 16) + '" y="58" width="32" height="48" rx="3" style="fill:#e5dcc8;stroke:#141210;stroke-width:2.5"/>'; for (let i = -2; i <= 2; i++) o += vertical ? '<path d="M' + (x + i * 6) + ' 62V102" style="stroke:#141210;stroke-width:1.8"/>' : '<path d="M' + (x - 13) + " " + (82 + i * 9) + "H" + (x + 13) + '" style="stroke:#141210;stroke-width:1.8"/>'; return o; };
  s += '<path d="M6 82H262" style="stroke:#f2b705;stroke-width:9"/>' + (k === 2 ? '<path d="M222 82H262" style="stroke:#6d624c;stroke-width:9"/>' : "");
  s += filtre(32, true);
  for (let i = 0; i < 5; i++) { const x = 70 + i * 31, l = [15, 9, 0][k], a = i * 22.5; s += '<circle cx="' + x + '" cy="82" r="15" style="fill:#eaf2fd;stroke:#141210;stroke-width:1.6"/>' + (l ? '<path d="M' + x + " " + (82 - l + 3) + "V" + (82 + l - 3) + '" transform="rotate(' + a + " " + x + ' 82)" style="stroke:#4b3f8f;stroke-width:7;stroke-linecap:round"/>' : '<circle cx="' + x + '" cy="82" r="4.500" style="fill:#4b3f8f"/>'); }
  s += filtre(228, false);
  const g = Math.round(40 + 215 * L); s += '<rect x="262" y="54" width="50" height="56" rx="4" style="fill:rgb(' + g + "," + Math.round(g * .96) + "," + Math.round(g * .82) + ');stroke:#141210;stroke-width:3"/>';
  s += t(32, 48, "filtre 1") + t(131, 48, "vus de face") + t(228, 48, "filtre 2") + t(287, 128, "le point") + t(132, 126, ["ils tournent d'un quart de tour", "ils commencent à se dresser", "ils se dressent, face à nous"][k]) + '<text x="160" y="26" style="font-size:19px;text-anchor:middle">' + V + "</text>";
  return s;
}
