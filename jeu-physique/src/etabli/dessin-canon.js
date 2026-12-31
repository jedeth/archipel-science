/*
  L'ÉTABLI « LE CANON SUR LA MONTAGNE » : LE DESSIN
  =================================================
  Dessine la scène dans un canevas : la Terre, la montagne à l'échelle, la trajectoire du modèle
  choisi et, en pointillé, celle du fantôme. C'est le dessin de la page prototype de claude.ai
  (31/12/2026), sorti de la page.

  AUCUNE PHYSIQUE ICI : tout ce qui est tracé a été calculé par la lecture (lecture-canon.js).
  Ce module place des points et écrit une échelle, avec son unité. Il n'importe que les formats.
*/
import { fr } from "./ecrire.js";

/**
  Dessine la scène du canon.
  Reçoit : g       : le contexte du canevas, déjà à la bonne échelle ;
           L, H    : la largeur et la hauteur du canevas, en pixels d'écran ;
           C       : les couleurs du jeu ({ encre, douce, action, fantome, terre }) ;
           police  : la police des textes du dessin ;
           dessin  : ce que la lecture a rendu (« dessin » de lireLeCanon), en mètres ;
           instant : l'instant du film (s), ou null quand rien ne se joue ;
           mots    : { solPlat } le texte écrit sous le sol plat du modèle.
  Renvoie : rien.
*/
export function dessinerLeCanon(g, L, H, C, police, dessin, instant, mots) {
  const R = dessin.rayon, h = dessin.hauteur, trajets = dessin.trajets;
  // Le cadre : tout ce qu'on montre doit tenir, à la même échelle en largeur et en hauteur.
  let x0 = 0, x1 = 0, y0 = R, y1 = R + h;
  for (const t of trajets) for (const p of t.points) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const marge = 0.12 * Math.max(x1 - x0, y1 - y0); x0 -= marge; x1 += marge; y0 -= marge; y1 += marge;
  const ech = Math.min(L / (x1 - x0), H / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const X = (x) => L / 2 + (x - cx) * ech, Y = (y) => H / 2 - (y - cy) * ech;
  const gauche = cx - L / 2 / ech, droite = cx + L / 2 / ech, bas = cy - H / 2 / ech;
  // La Terre : un polygone calculé point par point (un arc de 6 371 km de rayon se dessine mal autrement).
  g.fillStyle = C.terre; g.strokeStyle = C.douce; g.lineWidth = 1.5; g.beginPath();
  if (gauche > -R && droite < R && bas > 0) {
    for (let i = 0; i <= 200; i++) { const x = gauche + (droite - gauche) * i / 200, y = Math.sqrt(R * R - x * x); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
    g.stroke(); g.lineTo(L, H + 2); g.lineTo(0, H + 2); g.closePath(); g.fill();
  } else {
    for (let i = 0; i <= 360; i++) { const a = i * Math.PI / 180, x = R * Math.sin(a), y = R * Math.cos(a); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
    g.closePath(); g.fill(); g.stroke();
  }
  // Le sol plat du modèle, s'il en a un : la droite tangente au pied de la montagne.
  g.font = police; g.textBaseline = "alphabetic";
  if (dessin.solPlat) {
    g.strokeStyle = C.action; g.lineWidth = 1; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(0, Y(R)); g.lineTo(L, Y(R)); g.stroke(); g.setLineDash([]);
    g.fillStyle = C.action; g.textAlign = "right"; g.fillText(mots.solPlat, L - 6, Y(R) + 15);
  }
  // La montagne, à l'échelle, et le canon à son sommet.
  g.strokeStyle = C.encre; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), Y(R)); g.lineTo(X(0), Y(R + h)); g.stroke();
  // Les trajectoires : le fantôme d'abord, le modèle choisi par-dessus.
  const couleurDe = (t) => t.fantome ? C.fantome : C.action;
  for (const t of trajets) {
    const pas = Math.max(1, Math.floor(t.points.length / 900)), couleur = couleurDe(t);
    g.strokeStyle = couleur; g.lineWidth = 2.5; g.setLineDash(t.fantome ? [7, 5] : []); g.beginPath();
    t.points.forEach((p, i) => { if (i % pas && i !== t.points.length - 1) return; i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])); });
    g.stroke(); g.setLineDash([]);
    if (t.fin === "sol") { const p = t.points[t.points.length - 1]; g.fillStyle = couleur; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 4, 0, 7); g.fill(); }
  }
  g.fillStyle = C.encre; g.beginPath(); g.arc(X(0), Y(R + h), 4, 0, 7); g.fill();
  // Le boulet en vol, pendant un tir.
  if (instant !== null) {
    for (const t of trajets) {
      const P = t.points; let i = 0; while (i < P.length - 1 && P[i + 1][2] < instant) i++;
      const p = P[Math.min(i + 1, P.length - 1)];
      g.fillStyle = couleurDe(t); g.strokeStyle = C.encre; g.lineWidth = 1.5; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 6, 0, 7); g.fill(); g.stroke();
    }
  }
  // L'échelle : un trait d'une longueur ronde, avec son unité.
  const cible = (droite - gauche) / 4, p10 = Math.pow(10, Math.floor(Math.log10(cible))), long = [5, 2, 1].map((k) => k * p10).find((v) => v <= cible);
  g.strokeStyle = C.encre; g.lineWidth = 2; g.beginPath(); g.moveTo(10, H - 12); g.lineTo(10 + long * ech, H - 12); g.stroke();
  g.fillStyle = C.encre; g.textAlign = "left"; g.fillText(long >= 1000 ? fr(long / 1000) + " km" : fr(long) + " m", 10, H - 18);
}
