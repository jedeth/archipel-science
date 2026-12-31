// Scènes du froid et du piston : la même fonction dessine la carte fixe et la carte qui se joue.
export const NIVEAUX = [[0.7, -20], [1.6, 0], [3, 20], [5.3, 40]];
export function sceneTube(k, cote) {
  const N = [["0,7", -20], ["1,6", 0], ["3", 20], ["5,3", 40]][k], frigo = cote === "frigo", air = frigo ? 5 : 25, ecart = air - N[1], prend = ecart > 0, Y = (t) => 122 - (t + 20) * 1.45;
  const t = (x, y, s, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:13px;' + (st || "") + '">' + s + "</text>", RO = "#c62828", BL = "#1d5fbf";
  const fl = (x, bas, sens) => { const y1 = bas ? (sens ? 142 : 116) : (sens ? 30 : 56), y2 = bas ? (sens ? 118 : 140) : (sens ? 54 : 32), d = y2 > y1 ? -1 : 1; return '<path d="M' + x + " " + y1 + "V" + (y2 + 6 * d) + '" style="fill:none;stroke:' + RO + ";stroke-width:" + (Math.abs(ecart) > 10 ? 5 : 2.5) + '"/><path d="M' + x + " " + y2 + "l-6 " + 10 * d + "h12Z" + '" fill="' + RO + '"/>'; };
  let s = '<rect x="8" y="24" width="190" height="124" rx="8" style="fill:' + (frigo ? "#dbe7f5" : "#fbeccb") + ';stroke:#141210;stroke-width:2.5"/>';
  const bout = frigo && prend, condense = !frigo && !prend, li = frigo ? !bout ? 190 : ecart > 10 ? 118 : 172 : 0;
  // Le tube : le liquide en couleur, la vapeur en pâle.
  const cl = N[1] >= 20 ? "#e58b80" : "#6f9fe0", cv = N[1] >= 20 ? "#fbe3df" : "#eaf2fd";
  s += '<rect x="8" y="62" width="190" height="48" style="fill:' + cv + '"/>';
  if (frigo) s += '<path d="M8 62H' + li + (li < 190 ? "Q" + (li - 26) + " 88 " + li + " 110H8Z" : "H198V110H8Z") + '" style="fill:' + cl + '"/>';
  else if (condense) s += '<path d="M198 110H40Q130 104 146 62H198Z" style="fill:' + cl + '"/>';
  const bu = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" style="fill:' + cv + ';stroke:#141210;stroke-width:1.3"/>', go = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" style="fill:' + cl + ';stroke:#141210;stroke-width:1.3"/>';
  if (bout) for (const [x, y, r] of ecart > 10 ? [[22, 73, 2.5], [38, 72, 3], [50, 95, 4], [60, 84, 4.5], [72, 70, 4], [78, 98, 5.5], [92, 82, 6]] : [[60, 98, 2.5], [104, 96, 3], [140, 84, 3.5]]) s += bu(x, y, r);
  if (condense) for (const [x, y, r] of [[66, 74, 2.5], [72, 90, 3], [86, 73, 3.5], [100, 88, 4], [116, 72, 4]]) s += go(x, y, r);
  s += '<path d="M8 62H198M8 110H198" style="fill:none;stroke:#141210;stroke-width:4"/>';
  for (const x of [46, 100, 154]) s += fl(x, 0, prend) + fl(x, 1, prend);
  const fleche = (x1, x2) => '<path d="M' + x1 + " 86H" + (x2 - 8) + '" style="stroke:#141210;stroke-width:5"/><path d="M' + x2 + ' 86l-13 -8v16Z" fill="#141210"/>';
  s += '<path d="M10 104H196" style="fill:none;stroke:#141210;stroke-width:2.5;stroke-dasharray:9 14;opacity:.55"><animate attributeName="stroke-dashoffset" from="23" to="0" dur="1.1s" repeatCount="indefinite"/></path>' + fleche(12, 40) + fleche(166, 196);
  s += '<text class="s" x="8" y="17" style="font-size:12.500px;text-anchor:start">' + (frigo ? "arrive du détendeur" : "arrive du compresseur") + '</text><text class="s" x="312" y="17" style="font-size:12.500px;text-anchor:end">' + (frigo ? "part au compresseur" : "part au détendeur") + "</text>" + (frigo ? (bout && ecart > 10 ? t(140, 80, "vapeur") : "") : t(condense ? 38 : 103, condense ? 76 : 91, "vapeur") + (condense ? t(168, 76, "liquide") : ""));
  // Le thermomètre : l'air et le fluide sur la même échelle.
  s += '<path d="M218 28V130" style="fill:none;stroke:#141210;stroke-width:3"/>';
  const ma = (v, c, m, dy) => '<circle cx="218" cy="' + Y(v).toFixed(1) + '" r="6" style="fill:' + c + ';stroke:#141210;stroke-width:2"/>' + '<text class="s" x="229" y="' + (Y(v) + 5 + dy).toFixed(1) + '" style="font-size:13px;text-anchor:start;fill:' + c + '">' + m + " " + String(v).replace("-", "−") + "°</text>";
  const pres = Math.abs(ecart) < 8, h = pres ? (ecart > 0 ? -5 : 5) : 0;
  s += ma(air, RO, frigo ? "frigo" : "cuisine", h) + ma(N[1], BL, "fluide", -h);
  s += '<text class="s" x="160" y="181" style="font-size:15px">' + N[0] + " bar</text>";
  return s;
}
export function sceneDetente(k) {
  const E = [["5,3 bar", "40 °C", "tout est liquide", 0, "#c62828", 44], ["3 bar", "20 °C", "15 % a bouilli", 1, "#a8483f", 118], ["1,5 bar", "−1 °C", "28 % a bouilli", 2, "#3f78c4", 196], ["0,7 bar", "−20 °C", "38 % a bouilli", 3, "#1d5fbf", 268]][k], t = (x, y, s, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:14px;' + (st || "") + '">' + s + "</text>";
  let s = '<defs><linearGradient id="detente-g"><stop offset="0" stop-color="#e58b80"/><stop offset=".28" stop-color="#e58b80"/><stop offset=".72" stop-color="#6f9fe0"/><stop offset="1" stop-color="#6f9fe0"/></linearGradient></defs>';
  s += '<path d="M4 30H70L84 45H234L248 30H316V74H248L234 59H84L70 74H4Z" style="fill:url(#detente-g);stroke:#141210;stroke-width:3;stroke-linejoin:round"/>';
  for (const [x, y, r] of [[128, 52, 2], [150, 51, 2.5], [170, 53, 3], [192, 51, 3.5], [212, 52, 4], [230, 52, 4.5], [250, 40, 4.5], [252, 64, 5], [282, 38, 5], [284, 66, 4.5]]) s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" style="fill:#fffaf0;stroke:#141210;stroke-width:1.2"/>';
  s += '<path d="M' + E[5] + ' 76V88" style="stroke:#141210;stroke-width:2.5"/><circle cx="' + E[5] + '" cy="52" r="8" style="fill:none;stroke:#f2b705;stroke-width:4"/><path d="M' + E[5] + ' 88L58 96" style="fill:none;stroke:#141210;stroke-width:2;stroke-dasharray:4 4"/>';
  // La goutte agrandie : huit parts, dont certaines sont devenues vapeur en prenant leur chaleur aux autres.
  s += '<circle cx="58" cy="122" r="30" style="fill:#fffaf0;stroke:#141210;stroke-width:2.5"/>';
  const P = [[58, 122], [42, 113], [74, 112], [58, 104], [44, 131], [72, 131], [58, 141], [58, 122]];
  [[58, 105], [73, 112], [77, 127], [67, 140], [50, 140], [39, 127], [43, 112], [58, 123]].forEach(([x, y], i) => { const v = i < E[3]; s += '<circle cx="' + x + '" cy="' + y + '" r="6.500" style="fill:' + (v ? "#fffaf0" : E[4]) + ';stroke:#141210;stroke-width:1.4' + (v ? ";stroke-dasharray:2.500 2" : "") + '"/>'; });
  s += '<text class="s" x="6" y="19" style="font-size:12.500px;text-anchor:start">du condenseur</text><text class="s" x="314" y="19" style="font-size:12.500px;text-anchor:end">à l’évaporateur</text><path d="M8 66H28" style="stroke:#141210;stroke-width:5"/><path d="M36 66l-13 -8v16Z" fill="#141210"/><path d="M288 52H304" style="stroke:#141210;stroke-width:5"/><path d="M313 52l-13 -8v16Z" fill="#141210"/><path d="M86 52H234" style="fill:none;stroke:#141210;stroke-width:2;stroke-dasharray:6 10;opacity:.6"><animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.5s" repeatCount="indefinite"/></path>' + t(159, 36, "passage très étroit", "font-size:12.500px") + '<text x="150" y="122" style="font-size:22px;text-anchor:middle;fill:' + E[4] + '">' + E[1] + "</text>" + t(150, 142, E[0]) + t(250, 116, E[2], "font-size:13px") + t(250, 134, k ? "aux frais du reste" : "aucune bulle", "font-size:13px;fill:" + (k ? "#c62828" : "#141210"));
  return s;
}
export function cylindre(mode, T, H) {
  const y = 124 - H, VI = "#4b3f8f", RO = "#c62828", chaud = Math.max(0, Math.min(1, (T - 20) / 180)), mel = (a, b) => Math.round(a + (b - a) * chaud);
  const t = (x, yy, s, c) => '<text class="s" x="' + x + '" y="' + yy + '" style="font-size:17px;fill:' + c + '">' + s + "</text>";
  let s = '<rect x="38" y="' + y.toFixed(1) + '" width="76" height="' + H.toFixed(1) + '" style="fill:rgb(' + mel(219, 247) + "," + mel(231, 195) + "," + mel(245, 187) + ')"/><g data-grains=""></g>';
  s += '<path d="M36 26V126H116V26" style="fill:none;stroke:#141210;stroke-width:5;stroke-linejoin:round"/><rect x="39" y="' + (y - 12).toFixed(1) + '" width="74" height="12" style="fill:#8a7f69;stroke:#141210;stroke-width:2"/><path d="M76 ' + (y - 12).toFixed(1) + "V" + (y - 32).toFixed(1) + "M60 " + (y - 32).toFixed(1) + 'H92" style="fill:none;stroke:#141210;stroke-width:5;stroke-linecap:round"/>';
  if (mode === "travail") s += '<path d="M20 26V54" style="fill:none;stroke:' + VI + ';stroke-width:7"/><path d="M20 68L10 51H30Z" fill="' + VI + '"/>' + t(20, 88, "W", VI);
  if (mode === "chaleur") s += '<path d="M60 153Q53 141 62 131Q65 139 68 140Q68 131 77 125Q78 135 84 139Q87 137 87 131Q98 143 90 153Z" style="fill:#f2b705;stroke:' + RO + ';stroke-width:2.5;stroke-linejoin:round"/>' + t(112, 150, "Q", RO);
  // Le brûleur, éteint tant qu'on ne chauffe pas.
  return s + '<path d="M56 154H96" style="stroke:#141210;stroke-width:4;stroke-linecap:round"/>';
}
export function scenePiston(q, w, T, H, mode) {
  const t = (x, y, s, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:15px;' + (st || "") + '">' + s + "</text>", VI = "#4b3f8f", RO = "#c62828";
  const x = 146, u = 155 / 150; let s = cylindre(mode, T, H) + t(228, 28, "énergie gagnée", "font-size:14px") + '<rect x="' + x + '" y="38" width="155" height="26" style="fill:#fffaf0"/><rect x="' + x + '" y="38" width="' + (q * u).toFixed(1) + '" height="26" style="fill:' + RO + '"/><rect x="' + (x + q * u).toFixed(1) + '" y="38" width="' + (w * u).toFixed(1) + '" height="26" style="fill:' + VI + '"/><rect x="' + x + '" y="38" width="155" height="26" style="fill:none;stroke:#141210;stroke-width:2.5"/>';
  s += '<text x="224" y="92" style="font-size:18px;text-anchor:middle">ΔU = <tspan fill="' + VI + '">W</tspan> + <tspan fill="' + RO + '">Q</tspan></text>' + t(224, 114, Math.round(w + q) + " = " + Math.round(w) + " + " + Math.round(q) + " J") + t(224, 140, "l'air est à " + Math.round(T) + " °C");
  return s;
}
export const grainsPiston = (H, n = 14) => Array.from({ length: n }, (_, i) => [46 + (i * 37) % 60, (i * 61 + 9) % 100 / 100]);
