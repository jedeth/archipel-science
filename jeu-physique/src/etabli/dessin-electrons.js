/*
  L'ÉTABLI « DES ÉLECTRONS À SCHRÖDINGER » : LE DESSIN
  ====================================================
  Dessine les trois scènes dans leurs canevas : les impacts et leurs bandes, le montage du cristal
  et la courbe des relevés, l'onde de matière. C'est le dessin de la page prototype de claude.ai
  (31/12/2026), sorti de la page.

  AUCUNE PHYSIQUE ICI : tout ce qui est tracé a été calculé par la lecture (lecture-electrons.js).
  Ce module place des points et écrit des repères, avec leur unité. Il n'importe rien.
*/

/**
  Scène 1 : les impacts sur l'écran, comptés par bandes, et ce que le modèle prévoit.
  Reçoit : g, L, H, C ; dessin : « dessin » de lireLaScene1.
  Renvoie : rien.
*/
export function dessinerLesImpacts(g, L, H, C, dessin) {
  const hautEcran = 120, X = (x) => 10 + (x + 1) / 2 * (L - 20), cases = dessin.bandes.length;
  g.fillStyle = C.encre; dessin.impacts.forEach(([x, y]) => g.fillRect(X(x) - 1, 6 + y * (hautEcran - 12) - 1, 2, 2));
  g.strokeStyle = C.trait; g.lineWidth = 1; g.beginPath(); g.moveTo(0, hautEcran); g.lineTo(L, hautEcran); g.stroke();
  const bas = H - 8, Y = (v) => bas - v / dessin.sommet * (bas - hautEcran - 12), large = (L - 20) / cases;
  g.fillStyle = C.action; dessin.bandes.forEach((v, i) => g.fillRect(10 + i * large + 1, Y(v), large - 2, bas - Y(v)));
  if (dessin.prevu.length) { g.strokeStyle = C.fantome; g.lineWidth = 2.5; g.setLineDash([7, 5]); g.beginPath(); dessin.prevu.forEach(([x, v], i) => { i ? g.lineTo(X(x), Y(v)) : g.moveTo(X(x), Y(v)); }); g.stroke(); g.setLineDash([]); }
}

/**
  Scène 2, en haut : le montage vu de dessus (le faisceau arrive d'en haut, le cristal est en bas,
  le détecteur tourne), et les lectures déjà faites à cette tension, selon l'angle.
  Reçoit : g, L, H, C, police ; montage : « dessin.montage » de lireLaScene2 ; mots : { nickel, electrons }.
  Renvoie : rien.
*/
export function dessinerLeMontage(g, L, H, C, police, montage, mots) {
  g.font = police; g.textBaseline = "alphabetic";
  const cx = L / 2, cy = H - 30, R = Math.min(H - 150, L / 2 - 30), a = montage.theta * Math.PI / 180;
  g.strokeStyle = C.douce; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.arc(cx, cy, R, -Math.PI, 0); g.stroke(); g.setLineDash([]);
  g.strokeStyle = C.encre; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - R - 4); g.lineTo(cx, cy - 6); g.stroke();
  g.fillStyle = C.douce; g.fillRect(cx - 34, cy, 68, 16); g.fillStyle = C.encre; g.textAlign = "center"; g.fillText(mots.nickel, cx, H - 4); g.textAlign = "right"; g.fillText(mots.electrons, cx - 8, cy - R + 10);
  const dx = cx + R * Math.sin(a), dy = cy - R * Math.cos(a); g.strokeStyle = C.action; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(dx, dy); g.stroke();
  g.fillStyle = C.action; g.beginPath(); g.arc(dx, dy, 9, 0, 7); g.fill(); g.fillStyle = C.encre; g.textAlign = dx > L - 90 ? "right" : "left"; g.fillText(montage.detecteur, dx + (dx > L - 90 ? -14 : 14), dy + 4);
  const x0 = 34, T = (t) => x0 + (t - montage.min) / (montage.max - montage.min) * (L - x0 - 10), haut = 26, I = (v) => haut + 78 - v / montage.plafond * 78;
  g.strokeStyle = C.trait; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, haut); g.lineTo(x0, haut + 78); g.lineTo(L - 10, haut + 78); g.stroke();
  g.strokeStyle = C.fantome; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); montage.fond.forEach(([t, v], i) => { i ? g.lineTo(T(t), I(v)) : g.moveTo(T(t), I(v)); }); g.stroke(); g.setLineDash([]);
  g.fillStyle = C.action; montage.lus.forEach(([t, v]) => { g.beginPath(); g.arc(T(t), I(v), 3, 0, 7); g.fill(); });
  if (montage.mesure1927 !== null) { g.strokeStyle = C.mesure; g.lineWidth = 2; g.beginPath(); g.moveTo(T(montage.mesure1927), haut); g.lineTo(T(montage.mesure1927), haut + 78); g.stroke(); }
  g.strokeStyle = C.encre; g.lineWidth = 1; g.beginPath(); g.moveTo(T(montage.theta), haut + 78); g.lineTo(T(montage.theta), haut + 84); g.stroke();
  g.fillStyle = C.encre; g.textAlign = "left"; g.fillText(montage.titre, x0, 16);
}

/**
  Scène 2, en bas : la longueur d'onde de chaque relevé, selon 1/√V.
  Reçoit : g, L, H, C, police ; courbe : « dessin.courbe » de lireLaScene2 ;
           mots : { lambda, graduations, abscisse, an }. Les graduations portent leur unité.
  Renvoie : rien.
*/
export function dessinerLesReleves(g, L, H, C, police, courbe, mots) {
  g.font = police; g.textBaseline = "alphabetic";
  const gauche = 52, [u0, u1] = courbe.abscisses, [w0, w1] = courbe.ordonnees;
  const U = (u) => gauche + (u - u0) / (u1 - u0) * (L - gauche - 12), W = (w) => H - 22 - (w - w0) / (w1 - w0) * (H - 34);
  g.strokeStyle = C.trait; g.lineWidth = 1; g.beginPath(); g.moveTo(gauche, 8); g.lineTo(gauche, H - 22); g.lineTo(L - 8, H - 22); g.stroke();
  g.fillStyle = C.encre; g.textAlign = "left"; g.fillText(mots.lambda, 2, 14); g.fillText(mots.graduations[0], 2, W(0.10) + 4); g.fillText(mots.graduations[1], 2, W(0.20) + 4); g.textAlign = "right"; g.fillText(mots.abscisse, L - 8, H - 6);
  if (courbe.pente !== null) { g.strokeStyle = C.action; g.lineWidth = 2; g.beginPath(); g.moveTo(U(u0), W(courbe.pente * u0)); g.lineTo(U(u1), W(courbe.pente * u1)); g.stroke(); }
  g.fillStyle = C.action; courbe.points.forEach(([u, w]) => { g.beginPath(); g.arc(U(u), W(w), 5, 0, 7); g.fill(); });
  g.fillStyle = C.mesure; const [u27, w27] = [U(courbe.point1927[0]), W(courbe.point1927[1])]; g.fillRect(u27 - 5, w27 - 5, 10, 10); g.textAlign = "left"; g.fillText(mots.an, u27 + 9, w27 + 14);
}

/**
  Scène 3 : l'onde de matière sur sa ligne de cases, la barrière, la bille en fantôme.
  Reçoit : g, L, H, C, police ; dessin : ce que rend dessinDeLaScene3 ; mots : { zero }.
  Renvoie : rien.
*/
export function dessinerLOndeDeMatiere(g, L, H, C, police, dessin, mots) {
  g.font = police; g.textBaseline = "alphabetic";
  const long = dessin.longueur, N = dessin.x.length, X = (x) => 10 + x / long * (L - 20), bas = H - 30, echelle = dessin.echelle;
  const P = (v) => bas - Math.min(v / echelle, 1.05) * (bas - 30);
  if (dessin.barriere) { const [a, b] = dessin.barriere.bords; g.fillStyle = C.fantome; g.globalAlpha = 0.25; g.fillRect(X(a), 12, X(b) - X(a), bas - 12); g.globalAlpha = 1; g.fillStyle = C.encre; g.textAlign = "center"; g.fillText(dessin.barriere.titre, X((a + b) / 2), 10); }
  g.fillStyle = C.action; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(X(0), bas); for (let j = 0; j < N; j++) g.lineTo(X(dessin.x[j]), P(dessin.densite[j])); g.lineTo(X(long), bas); g.closePath(); g.fill(); g.globalAlpha = 1;
  const milieu = bas - (bas - 30) * 0.5, ampl = (bas - 30) * 0.42 / Math.sqrt(echelle); g.strokeStyle = C.douce; g.lineWidth = 1.2; g.beginPath(); for (let j = 0; j < N; j++) { const v = milieu - dessin.reelle[j] * ampl; j ? g.lineTo(X(dessin.x[j]), v) : g.moveTo(X(dessin.x[j]), v); } g.stroke();
  g.strokeStyle = C.encre; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0), 12); g.lineTo(X(0), bas); g.moveTo(X(long), 12); g.lineTo(X(long), bas); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(X(0), bas); g.lineTo(X(long), bas); g.stroke();
  if (dessin.bille !== null) { g.strokeStyle = C.fantome; g.lineWidth = 2.5; g.setLineDash([4, 3]); g.beginPath(); g.arc(X(dessin.bille), bas - 9, 8, 0, 7); g.stroke(); g.setLineDash([]); }
  g.fillStyle = C.encre; g.textAlign = "left"; g.fillText(mots.zero, X(0) + 4, H - 8); g.textAlign = "right"; g.fillText(dessin.longueurDite, X(long) - 4, H - 8); g.textAlign = "center"; g.fillText(dessin.note, L / 2, H - 8);
}
