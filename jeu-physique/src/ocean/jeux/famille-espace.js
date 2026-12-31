/*
  LES FIGURES QU'ON TOURNE : une maille de cristal, un cube coupé par un plan, un globe et ses deux
  trajets, une scène de l'espace (repère, vecteurs, plan, sphère). Douze cartes, un seul jeu : « maille ».
  Les données de chaque figure sont dans mailles-de-notion.js (fabriqué), chargé avec cette famille.
  Le moule d'un jeu est dit dans outils.js.
*/
import { borne } from "./outils.js";
import { MAILLES_DE_NOTION } from "../mailles-de-notion.js";

export function dessinDeMaille(m, tour, penche, cx = 100, cy = 100, k = 17.5) {
  const ct = Math.cos(tour), st = Math.sin(tour), cp = Math.cos(penche), sp = Math.sin(penche), r1 = (n) => Math.round(n * 10) / 10;
  const vu = (p) => {
    const [x, y, z] = p.map((v, i) => (v - .5) * m.cotes[i]);
    const X = x * ct - y * st, P = x * st + y * ct, prof = P * cp - z * sp, g = k * 24 / (24 + prof);
    return { X: r1(cx + X * g), Y: r1(cy - (z * cp + P * sp) * g), prof, g };
  };
  const pieces = [];
  // Un trait part du bord d'un ion et s'arrête au bord de l'autre, en huit morceaux rangés chacun à sa profondeur.
  const trait = (a, b, ra, rb, style) => {
    const long = Math.hypot(...a.map((v, i) => (b[i] - v) * m.cotes[i])), de = ra * .85 / long, a2 = 1 - rb * .85 / long, au = (t) => vu(a.map((v, i) => v + (b[i] - v) * t));
    for (let n = 0; n < 8; n++) { const A = au(de + (a2 - de) * n / 8), B = au(de + (a2 - de) * (n + 1) / 8); pieces.push([(A.prof + B.prof) / 2, `<path style="${style}" d="M${A.X} ${A.Y}L${B.X} ${B.Y}"/>`]); }
  };
  if (!m.sansAretes) for (let axe = 0; axe < 3; axe++) for (const u of [0, 1]) for (const v of [0, 1]) {
    const a = [u, v], b = [u, v]; a.splice(axe, 0, 0); b.splice(axe, 0, 1);
    trait(a, b, .5, .5, "stroke:#141210;stroke-width:2;stroke-linecap:round");
  }
  const Ca = m.ions.filter((i) => i[0] === "o"), Cl = m.ions.filter((i) => i[0] === "b");
  for (const c of Ca) for (const l of Cl) if (Math.hypot(...[1, 2, 3].map((i) => (c[i] - l[i]) * m.cotes[i - 1])) < 3) trait(c.slice(1), l.slice(1), .5, .66, "stroke:#8a7f69;stroke-width:4;stroke-linecap:round");
  for (const [sorte, ...p] of m.ions) {
    const { X, Y, prof, g } = vu(p), r = r1((sorte === "o" ? .5 : .66) * g);
    pieces.push([prof, `<circle class="${sorte}" style="stroke-width:2" cx="${X}" cy="${Y}" r="${r}"/><circle cx="${X}" cy="${Y}" r="${r}" fill="url(#p-boule)"/>`]);
  }
  return pieces.sort((a, b) => b[0] - a[0]).map((p) => p[1]).join("");
}
// Une scène qu'on tourne : un cube coupé par un plan, ou un globe avec deux trajets. Ce qui est derrière est en pointillé, ou pâle.
export function dessinDeScene(m, tour, penche, cx = 100, cy = 100) {
  const ct = Math.cos(tour), st = Math.sin(tour), cp = Math.cos(penche), sp = Math.sin(penche), k = m.echelle, r1 = (n) => Math.round(n * 10) / 10;
  const vu = ([x, y, z]) => { const P = x * st + y * ct; return { X: r1(cx + k * (x * ct - y * st)), Y: r1(cy - k * (z * cp + P * sp)), prof: P * cp - z * sp }; };
  const ligne = (pts) => "M" + pts.map((p) => { const v = vu(p); return v.X + " " + v.Y; }).join("L");
  const trait = (pts, style) => `<path style="fill:none;stroke-linecap:round;stroke-linejoin:round;${style}" d="${ligne(pts)}"/>`;
  const rond = (p, coul, r = 5) => { const v = vu(p); return `<circle style="stroke:#141210;stroke-width:2.5" fill="${coul}" cx="${v.X}" cy="${v.Y}" r="${r}"/>`; };
  if (m.type === "cube") {
    const vue = (axe, s) => { const n = [0, 0, 0]; n[axe] = s; return vu(n).prof < 0; };
    let derriere = "", devant = "";
    for (let axe = 0; axe < 3; axe++) for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const [i, j] = [0, 1, 2].filter((n) => n !== axe), a = [0, 0, 0], b = [0, 0, 0]; a[axe] = -1; b[axe] = 1; a[i] = b[i] = u; a[j] = b[j] = v;
      if (vue(i, u) || vue(j, v)) devant += trait([a, b], "stroke:#141210;stroke-width:3.5"); else derriere += trait([a, b], "stroke:#141210;stroke-width:2;stroke-dasharray:5 6");
    }
    const S = m.section; let bord = "";
    S.forEach((p, n) => { const q = S[(n + 1) % S.length], axe = [0, 1, 2].find((i) => p[i] === q[i] && Math.abs(p[i]) === 1), v = vue(axe, p[axe]); bord += trait([p, q], `stroke:#c62828;stroke-width:${v ? 4 : 2.5}${v ? "" : ";stroke-dasharray:5 6"}`); });
    return derriere + `<path d="${ligne(S)}Z" fill="#f2b705" opacity=".6"/>` + bord + devant + S.map((p) => rond(p, "#fffaf0", 4)).join("");
  }
  const sur = (lat, lon) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return [Math.cos(a) * Math.sin(b), -Math.cos(a) * Math.cos(b), Math.sin(a)]; };
  let fond = "", face = "";
  // Un trajet se coupe en petits pas : devant, il est franc ; derrière, il est pâle.
  const trajet = (pts, coul, l) => { for (let n = 1; n < pts.length; n++) { const cache = vu(pts[n]).prof + vu(pts[n - 1]).prof > 0, t = trait([pts[n - 1], pts[n]], `stroke:${coul};stroke-width:${l};opacity:${cache ? .25 : 1}`); if (cache) fond += t; else face += t; } };
  const pas = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
  for (let lat = -60; lat <= 60; lat += 30) trajet(pas(-180, 180, 36, (l) => sur(lat, l)), "#e8f1fb", 1.2);
  for (let lon = 0; lon < 180; lon += 30) trajet(pas(-180, 180, 36, (l) => sur(l, lon)), "#e8f1fb", 1.2);
  const [la, lb] = m.longitudes, A = sur(m.latitude, la), B = sur(m.latitude, lb), w = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  trajet(pas(la, lb, 24, (l) => sur(m.latitude, l)), "#f2b705", 4.5);
  trajet(pas(0, 1, 24, (t) => A.map((a, i) => (Math.sin((1 - t) * w) * a + Math.sin(t * w) * B[i]) / Math.sin(w))), "#c62828", 5);
  const bouts = [["A", A], ["B", B]].map(([nom, p]) => { const v = vu(p), dehors = v.X < cx ? -1 : 1; return (v.prof > 0 ? "" : rond(p, "#fffaf0", 5) + `<text class="s" style="fill:#fff" x="${r1(v.X + dehors * -2)}" y="${r1(v.Y + 21)}">${nom}</text>`); }).join("");
  return `<circle cx="${cx}" cy="${cy}" r="${k}" fill="url(#p-terre)" stroke="#141210" stroke-width="3"/>` + fond + face + bouts;
}
// Une scène de l'espace : un repère, des traits, un plan, une sphère. Ce qui passe derrière le plan est caché par lui.
export function dessinDEspace(m, tour, penche, cx = 100, cy = 92) {
  const ct = Math.cos(tour), st = Math.sin(tour), cp = Math.cos(penche), sp = Math.sin(penche), k = m.echelle, C = m.centre, r1 = (n) => Math.round(n * 10) / 10;
  const vu = (q) => { const x = q[0] - C[0], y = q[1] - C[1], z = q[2] - C[2], P = x * st + y * ct; return { X: r1(cx + k * (x * ct - y * st)), Y: r1(cy - k * (z * cp + P * sp)), prof: P * cp - z * sp }; };
  const moins = (a, b) => a.map((v, i) => v - b[i]), scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const face = m.face, oeil = [-st * cp, -ct * cp, sp];
  const cote = (q) => { if (!face) return 1; const s = scal(moins(q, face.pts[0]), face.normale); return Math.abs(s) < .001 ? 1 : s * scal(oeil, face.normale); };
  let fond = "", devant = "";
  const poser = (q, t) => { if (cote(q) < 0) fond += t; else devant += t; };
  for (const [a, b, coul, ep, sorte] of m.traits) {
    const n = m.pas ?? 18, au = (t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let i = 0; i < n; i++) { if (sorte === "tirets" && i % 2) continue; const A = vu(au(i / n)), B = vu(au((i + 1) / n)); poser(au((i + .5) / n), `<path style="fill:none;stroke-linecap:round;stroke:${coul};stroke-width:${ep}" d="M${A.X} ${A.Y}L${B.X} ${B.Y}"/>`); }
    if (sorte === "fleche") { const A = vu(a), B = vu(b), l = Math.hypot(B.X - A.X, B.Y - A.Y); if (l > 9) { const u = (B.X - A.X) / l, v = (B.Y - A.Y) / l, t = 5 + ep; poser(b, `<path fill="${coul}" d="M${r1(B.X + u * 3)} ${r1(B.Y + v * 3)}L${r1(B.X - u * t - v * t * .6)} ${r1(B.Y - v * t + u * t * .6)}L${r1(B.X - u * t + v * t * .6)} ${r1(B.Y - v * t - u * t * .6)}Z"/>`); } }
  }
  for (const [q, coul, nom, dx, dy, r, taille] of m.points) { const v = vu(q); if (r !== 0) devant += `<circle style="stroke:#141210;stroke-width:2" fill="${coul}" cx="${v.X}" cy="${v.Y}" r="${r ?? 4.5}"/>`; if (nom) devant += `<text class="s" style="font-size:${taille ?? 14}px;fill:${coul === "#f2b705" || coul === "#fffaf0" ? "#141210" : coul}" x="${r1(v.X + dx)}" y="${r1(Math.max(v.Y + dy, hautDUneLettre(taille ?? 14)))}">${nom}</text>`; }
  let boule = "", tour2 = "";
  if (m.rayon) boule = `<circle cx="${cx}" cy="${cy}" r="${r1(k * m.rayon)}" fill="#cfe0f5" opacity=".75" stroke="#141210" stroke-width="3"/>`;
  if (m.cercle) for (let i = 0; i < 60; i++) { const q = (t) => { const a = t * Math.PI / 30; return [m.cercle.r * Math.cos(a), m.cercle.r * Math.sin(a), m.cercle.z]; }, A = vu(q(i)), B = vu(q(i + 1)), cache = A.prof + B.prof > 0; if (cache && i % 2) continue; tour2 += `<path style="fill:none;stroke-linecap:round;stroke:#c62828;stroke-width:${cache ? 2 : 4}" d="M${A.X} ${A.Y}L${B.X} ${B.Y}"/>`; }
  const plan = face ? `<path d="M${face.pts.map((q) => { const v = vu(q); return v.X + " " + v.Y; }).join("L")}Z" fill="#f2b705" opacity=".62"${face.bord === false ? "" : ' stroke="#141210" stroke-width="2.5" stroke-linejoin="round"'}/>` : "";
  return boule + fond + plan + tour2 + devant;
}

/**
 * Le plus haut qu'une lettre peut être posée (sa ligne de pied) sans toucher le bord du cadre : sa hauteur
 * de capitale, et 4 unités de marge (31 décembre 2026 : le « z » d'intersections-dans-l-espace touchait le
 * bord à l'ouverture). Une lettre retenue ainsi s'écarte un peu de son point ; elle reste lisible.
 */
export const MARGE_DES_LETTRES = 4;
export function hautDUneLettre(taille) {
  return Math.round((taille * 0.73 + MARGE_DES_LETTRES) * 10) / 10;
}

/** La figure d'une notion, vue sous un angle : l'intérieur de [data-maille]. */
export function dessinDeLaFigure(m, tour, penche) {
  return (m.type === "espace" ? dessinDEspace : m.type ? dessinDeScene : dessinDeMaille)(m, tour, penche);
}

// Ce que la page dit sous une maille de cristal, et ce qu'elle en dit à un lecteur d'écran.
const AIDE = "Glisse sur le dessin pour tourner la maille. Les ions sont dessinés plus petits que nature, pour qu'on voie au travers.";
const DIT = "La maille de CaCl₂ : un ion calcium à chaque coin et un au centre, deux ions chlorure dedans et quatre sur les faces.";

const maille = {
  titre: (notion) => MAILLES_DE_NOTION[notion]?.dit ?? DIT,
  degrades: ["p-boule", "p-terre"],
  pixels: 110,
  depart(notion) {
    const [tour, penche] = MAILLES_DE_NOTION[notion].vue;
    return { notion, tour, penche };
  },
  // Le doigt qui va à droite amène vers soi le côté droit de la figure.
  glisser: (etat, dTour, dPenche) => ({ ...etat, tour: etat.tour - dTour, penche: borne(etat.penche + dPenche, -0.2, 1.5) }),
  voir: ({ notion, tour, penche }) => ({
    phrase: MAILLES_DE_NOTION[notion].aide ?? AIDE,
    presses: {},
    poses: [["[data-maille]", { html: dessinDeLaFigure(MAILLES_DE_NOTION[notion], tour, penche) }]],
  }),
};

export const JEUX = { maille };
export { MAILLES_DE_NOTION };
