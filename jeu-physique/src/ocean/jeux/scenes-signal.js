// Scènes du signal et des matériaux, communes à la carte fixe et à la carte jouée.
export function sceneImage(n) {
  const C = [[191, 224, 255], [242, 183, 5], [20, 18, 16], [198, 40, 40], [143, 199, 174]], c = 136 / n, rgb = (p) => "rgb(" + p.map(Math.round).join(",") + ")";
  const couleur = (x, y) => { const d = Math.hypot(x - .5, y - .48); if (y > .84 && d > .4) return 4; if (d > .4) return 0; if (Math.hypot(x - .36, y - .38) < .062 || Math.hypot(x - .64, y - .38) < .062) return 2; const b = Math.hypot(x - .5, y - .5); if (y > .56 && b > .2 && b < .27) return 3; return 1; };
  let s = "";
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const m = [0, 0, 0]; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const p = C[couleur((i + (a + .5) / 4) / n, (j + (b + .5) / 4) / n)]; for (let k = 0; k < 3; k++) m[k] += p[k] / 16; } s += '<rect x="' + (14 + i * c).toFixed(2) + '" y="' + (12 + j * c).toFixed(2) + '" width="' + (c + .3).toFixed(2) + '" height="' + (c + .3).toFixed(2) + '" fill="' + rgb(m) + '"/>'; }
  const t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:14px;' + (st || "") + '">' + m + "</text>";
  s += '<rect x="14" y="12" width="136" height="136" style="fill:none;stroke:#141210;stroke-width:3"/>';
  s += '<rect x="176" y="22" width="34" height="34" style="fill:rgb(242,183,5);stroke:#141210;stroke-width:2.5"/>' + t(262, 30, "rouge 242", "fill:#c62828") + t(262, 47, "vert 183", "fill:#0b6e4f") + t(262, 64, "bleu 5", "fill:#1d5fbf");
  return s + t(238, 98, n + " × " + n + " = " + String(n * n).replace(/(\d)(\d{3})$/, "$1 $2"), "font-size:16px") + t(238, 116, "pixels") + t(238, 142, "× 3 = " + String(3 * n * n).replace(/(\d)(\d{3})$/, "$1 $2") + " octets", "fill:#4b3f8f");
}
export function scenePorteuse(k) {
  const RO = "#c62828", BL = "#1d5fbf", t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:14px;' + (st || "") + '">' + m + "</text>", son = (x) => Math.sin((x - 20) * Math.PI / 70);
  const trace = (f, y0, c, w, n) => { let d = ""; for (let i = 0; i <= n; i++) { const x = 20 + 280 * i / n; d += (i ? "L" : "M") + x.toFixed(1) + " " + (y0 - f(x)).toFixed(1); } return '<path d="' + d + '" style="fill:none;stroke:' + c + ";stroke-width:" + w + ';stroke-linejoin:round"/>'; };
  let s = t(60, 18, "le son", "fill:" + BL) + trace((x) => 15 * son(x), 40, BL, 4, 120) + '<path d="M20 40H300" style="stroke:#8a7f69;stroke-width:1.2"/>';
  const am = (x) => (22 + 15 * son(x)) * Math.sin((x - 20) * 1.15), fm = (x) => 26 * Math.sin((x - 20) * 1.15 - 15 * Math.cos((x - 20) * Math.PI / 70) + 15), nue = (x) => 26 * Math.sin((x - 20) * 1.15);
  s += trace([nue, am, fm][k], 108, RO, 2, 900);
  if (k === 1) s += trace((x) => 22 + 15 * son(x), 108, BL, 2.5, 120) + trace((x) => -22 - 15 * son(x), 108, BL, 2.5, 120);
  return s + t(160, 152, ["la porteuse, toute seule", "sa hauteur suit le son", "son rythme suit le son"][k], "fill:" + RO);
}
export function scenePoutre(k) {
  const f = [33, 9, 3][k], RO = "#c62828", BL = "#1d5fbf", t = (x, y, m, st) => '<text class="s" x="' + x + '" y="' + y + '" style="font-size:14px;' + (st || "") + '">' + m + "</text>", h = [7, 17, 26][k], y0 = 58;
  // La poutre, vue de côté, et sa flèche (grossie pour les deux raides).
  const haut = "M16 " + y0 + "Q106 " + (y0 + f * 2) + " 196 " + y0, s0 = '<path d="' + haut + "V" + (y0 + h) + "Q106 " + (y0 + h + f * 2) + " 16 " + (y0 + h) + 'Z" style="fill:#d9b48f;stroke:#141210;stroke-width:2.5;stroke-linejoin:round"/>';
  let s = s0 + '<path d="M22 ' + (y0 + 3) + "Q106 " + (y0 + 3 + f * 2) + " 190 " + (y0 + 3) + '" style="fill:none;stroke:' + BL + ';stroke-width:3.5"/><path d="M22 ' + (y0 + h - 3) + "Q106 " + (y0 + h - 3 + f * 2) + " 190 " + (y0 + h - 3) + '" style="fill:none;stroke:' + RO + ';stroke-width:3.5"/>';
  s += '<path d="M16 ' + (y0 + h + 2) + "l-9 15h18ZM196 " + (y0 + h + 2) + 'l-9 15h18Z" style="fill:#8a7f69;stroke:#141210;stroke-width:2"/><path d="M106 ' + (y0 + f - 34) + "V" + (y0 + f - 12) + '" style="stroke:#141210;stroke-width:5"/><path d="M106 ' + (y0 + f - 2) + 'l-8 -13h16Z" fill="#141210"/>' + t(106, y0 + f - 40, "100 kg");
  s += t(48, 22, "serré", "font-size:13px;fill:" + BL) + t(106, y0 + h + f + 17, "tiré", "font-size:13px;fill:" + RO);
  const X = 262, Y = 74, pi = k === 0 ? "M232 66H292V86H232Z" : k === 1 ? "M252 46H272V106H252Z" : "M242 26H282V36H265V116H282V126H242V116H259V36H242Z";
  s += '<path d="' + pi + '" style="fill:#d9b48f;stroke:#141210;stroke-width:2.8;stroke-linejoin:round"/><path d="M224 76H300" style="stroke:#5c5340;stroke-width:1.6;stroke-dasharray:5 4"/>' + t(X, 14, "la coupe", "font-size:13px");
  return s + '<text x="262" y="149" style="font-size:19px;text-anchor:middle">' + ["33 mm", "3,6 mm", "0,7 mm"][k] + "</text>";
}
