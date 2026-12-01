// Le kit du cran 2 pour les cartes « dès le primaire » : des matières, des reflets, des ombres, un peu de mouvement.
// Les dégradés p-… sont définis une seule fois en tête de page. Une carte ne porte pas de curseur : on la retourne.
const PRIMAIRE = {};
const P = {
  // Le fond de la vignette : papier, ciel, nuit
  fond(nom = "papier") { return `<rect width="320" height="200" fill="url(#p-${nom})"/>`; },
  // L'ombre portée d'un objet posé
  ombre(cx, cy, rx, ry = rx / 4) { return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${r1(ry)}" fill="#141210" opacity=".16"/>`; },
  // Un point à la distance r du centre : 0° pointe vers le haut, on tourne comme une horloge
  pt(cx, cy, r, deg) { const a = (deg - 90) * Math.PI / 180; return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))]; },
  // Le reflet d'une boule, à poser par-dessus un disque
  reflet(cx, cy, r) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#p-boule)"/>`; },
  boule(cx, cy, r, cls = "f", plus = "") { return `<circle class="${cls}"${plus} cx="${cx}" cy="${cy}" r="${r}"/>` + P.reflet(cx, cy, r); },
  // Un pavé arrondi avec son voile de lumière
  pave(x, y, w, h, cls = "f", rx = 4, plus = "") {
    return `<rect class="${cls}"${plus} x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#p-lum)"/>`;
  },
  // Le même voile sur une forme quelconque
  lum(d) { return `<path d="${d}" fill="url(#p-lum)"/>`; },
  // Une part de disque, de a0 à a1 degrés
  sect(cx, cy, r, a0, a1, cls = "f", plus = "") {
    const [x0, y0] = P.pt(cx, cy, r, a0), [x1, y1] = P.pt(cx, cy, r, a1);
    return `<path class="${cls}"${plus} d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z"/>`;
  },
  // Un arc de cercle seul, de a0 à a1 degrés
  arcde(cx, cy, r, a0, a1, cls = "t") {
    const [x0, y0] = P.pt(cx, cy, r, a0), [x1, y1] = P.pt(cx, cy, r, a1);
    return `<path class="${cls}" d="M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}"/>`;
  },
  // Une flèche courbe : h négatif la fait passer par le haut
  arc(x1, y1, x2, y2, h, noir) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + h, a = Math.atan2(y2 - my, x2 - mx), t = 13, l = 7;
    const bx = x2 - t * Math.cos(a), by = y2 - t * Math.sin(a), px = -Math.sin(a) * l, py = Math.cos(a) * l;
    return `<path class="${noir ? "e" : "a"}" style="stroke-width:5" d="M${x1} ${y1}Q${mx} ${r1(my)} ${r1(bx)} ${r1(by)}"/>` +
      `<path class="${noir ? "n" : "h"}" d="M${x2} ${y2}L${r1(bx + px)} ${r1(by + py)}L${r1(bx - px)} ${r1(by - py)}Z"/>`;
  },
  // Un verre : le liquide, la paroi, le reflet
  verre(x, y, w, h, niveau, k = "#9bd0ee") {
    const b = y + h;
    return (niveau ? `<path style="fill:${k}" d="M${x} ${b - niveau}H${x + w}V${b - 6}Q${x + w} ${b} ${x + w - 6} ${b}H${x + 6}Q${x} ${b} ${x} ${b - 6}Z"/><rect x="${x}" y="${b - niveau}" width="${w}" height="${niveau}" fill="url(#p-lum)"/>` : "") +
      `<path class="e" d="M${x} ${y}V${b - 6}Q${x} ${b} ${x + 6} ${b}H${x + w - 6}Q${x + w} ${b} ${x + w} ${b - 6}V${y}"/>` +
      `<path d="M${x + 8} ${y + 8}V${b - 14}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  },
  // Un groupe animé : va (va-et-vient), tourne, bat, penche
  an(cls, style, html) { return `<g class="an-${cls}"${style ? ` style="${style}"` : ""}>${html}</g>`; },
  // Un texte aligné à gauche
  tg(x, y, t, cls) { return `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ""} style="text-anchor:start">${t}</text>`; },
  // Une fraction posée : y est la hauteur de la barre
  frac(x, y, a, b, grand) {
    return grand ? T(x, y - 8, a, "X") + `<path class="e" d="M${x - 16} ${y}H${x + 16}"/>` + T(x, y + 34, b, "X")
      : T(x, y - 7, a) + `<path class="e" d="M${x - 11} ${y}H${x + 11}"/>` + T(x, y + 23, b);
  },
  // Un quadrillage de cases d'une couleur libre
  car(x, y, cols, rows, c, k, jeu = 2) {
    let s = "";
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) s += `<rect class="w" style="fill:${typeof k === "function" ? k(i, j) : k}" x="${x + i * c}" y="${y + j * c}" width="${c - jeu}" height="${c - jeu}" rx="3"/>`;
    return s + `<rect x="${x}" y="${y}" width="${cols * c - jeu}" height="${rows * c - jeu}" fill="url(#p-lum)"/>`;
  },
  // Un thermomètre : le tube de y0 à y1, le liquide monté jusqu'à yN
  thermo(x, y0, y1, yN, k) {
    return `<rect class="w" x="${x - 9}" y="${y0}" width="18" height="${y1 - y0 + 10}" rx="9"/><circle class="w" style="fill:${k}" cx="${x}" cy="${y1 + 8}" r="14"/>` +
      `<rect x="${x - 4}" y="${yN}" width="8" height="${r1(y1 + 2 - yN)}" rx="3" fill="${k}"/>` + P.reflet(x, y1 + 8, 14);
  },
  // Un bonhomme debout, de hauteur h
  bonhomme(cx, base, h, cls = "w") {
    const r = r1(h * .17), l = r1(h * .2), t = r1(base - h + 2 * r + 2);
    return `<path class="${cls}" d="M${r1(cx - l)} ${base}V${r1(t + l)}Q${r1(cx - l)} ${t} ${cx} ${t}Q${r1(cx + l)} ${t} ${r1(cx + l)} ${r1(t + l)}V${base}Z"/><circle class="${cls}" cx="${cx}" cy="${r1(base - h + r)}" r="${r}"/>`;
  },
  // Une pile couchée, le plus à droite
  pile(x, y, w, h) {
    const c = r1(w * .68);
    return `<rect class="n" x="${x + w - 1}" y="${r1(y + h * .3)}" width="6" height="${r1(h * .4)}" rx="1"/><rect class="g" style="fill:#34343a" x="${x}" y="${y}" width="${c}" height="${h}" rx="3"/>` +
      `<rect class="g" style="fill:#d9a441" x="${r1(x + c)}" y="${y}" width="${r1(w - c)}" height="${h}" rx="3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#p-lum)"/>` +
      T(r1(x + c / 2), r1(y + h / 2 + 6), "−", "s W") + T(r1(x + c + (w - c) / 2), r1(y + h / 2 + 6), "+", "s");
  },
  // Une ampoule, allumée ou non
  ampoule(cx, cy, r, on) {
    return (on ? P.an("bat", "--o:.45", `<circle cx="${cx}" cy="${cy}" r="${r1(r * 2.1)}" fill="url(#p-halo)"/>`) : "") +
      `<rect class="g" x="${cx - 7}" y="${cy + r - 3}" width="14" height="11" rx="2"/><circle class="w" style="fill:${on ? "#ffe66b" : "#e6e1d3"}" cx="${cx}" cy="${cy}" r="${r}"/>` +
      `<path class="t" d="M${cx - 5} ${cy + r - 4}L${cx - 3} ${cy}L${cx} ${cy + 4}L${cx + 3} ${cy}L${cx + 5} ${cy + r - 4}"/>` + P.reflet(cx, cy, r);
  },
  // Une face de dé de côté s, avec n points
  de(x, y, s, n) {
    const g = [.26, .5, .74].map((f) => r1(f * s));
    const ou = [[], [[1, 1]], [[0, 0], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]][n];
    return P.pave(x, y, s, s, "w", r1(s * .18)) + ou.map(([i, j]) => `<circle class="n" cx="${r1(x + g[i])}" cy="${r1(y + g[j])}" r="${r1(s * .09)}"/>`).join("");
  },
  // Une baguette de bois
  baton(x1, y1, x2, y2, k = "#c98f4e") {
    const d = `M${x1} ${y1}L${x2} ${y2}`;
    return `<path d="${d}" fill="none" stroke="#141210" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${k}" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".45" transform="translate(-1.5 -2)"/>`;
  },
};
