/*
  L'ÉTABLI « DE L'OSCILLATEUR À L'ONDE » : LE DESSIN
  ==================================================
  Dessine deux canevas : la scène (les murs, la chaîne, le fantôme) et la courbe du bas (la masse
  entourée au cours du temps, ou la courbe de résonance quand le vibreur est branché). C'est le
  dessin de la page prototype de claude.ai (31/12/2026), sorti de la page.

  AUCUNE PHYSIQUE ICI : tout ce qui est tracé a été calculé par la lecture (lecture-onde.js).
  Ce module place des points et écrit des repères, avec leur unité. Il n'importe rien.
*/

/** Les hauteurs sont grossies 10 fois sur la scène : la page le dit sous le dessin. */
const GROSSI = 10;

/**
  Dessine la scène : les murs, le fantôme, la chaîne, la masse entourée.
  Reçoit : g, L, H, C, police : comme pour les autres dessins de l'établi ;
           scene : « scene » de dessinDeLOnde, en mètres ;
           N     : le nombre de masses (il règle la taille des ronds) ;
           mots  : { vibreur }.
  Renvoie : rien.
*/
export function dessinerLaChaine(g, L, H, C, police, scene, mots) {
  const N = scene.x.length, marge = 18, ex = (L - 2 * marge) / scene.longueur, ez = GROSSI * ex;
  const X = (x) => marge + x * ex, Z = (u) => Math.max(4, Math.min(H - 4, H / 2 - u * ez)), vib = scene.vibreur, mur = scene.mur;
  g.strokeStyle = C.trait; g.lineWidth = 1; g.beginPath(); g.moveTo(X(0), Z(0)); g.lineTo(X(scene.longueur), Z(0)); g.stroke();
  g.strokeStyle = C.encre; g.lineWidth = 4; g.beginPath(); g.moveTo(X(scene.longueur), 14); g.lineTo(X(scene.longueur), H - 14);
  if (!vib) { g.moveTo(X(0), 14); g.lineTo(X(0), H - 14); } g.stroke();
  if (scene.fantome) { g.strokeStyle = C.fantome; g.lineWidth = 2.5; g.setLineDash([7, 5]); g.beginPath();
    scene.fantome.forEach(([x, u], i) => { i ? g.lineTo(X(x), Z(u)) : g.moveTo(X(x), Z(u)); });
    g.stroke(); g.setLineDash([]); }
  g.strokeStyle = C.action; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), Z(mur));
  for (let j = 0; j < N; j++) g.lineTo(X(scene.x[j]), Z(scene.u[j]));
  g.lineTo(X(scene.longueur), Z(0)); g.stroke();
  const rayon = N <= 8 ? 7 : N <= 20 ? 4.5 : 3;
  g.fillStyle = C.action; for (let j = 0; j < N; j++) { g.beginPath(); g.arc(X(scene.x[j]), Z(scene.u[j]), rayon, 0, 7); g.fill(); }
  g.strokeStyle = C.encre; g.lineWidth = 2; g.beginPath(); g.arc(X(scene.x[scene.suivie]), Z(scene.u[scene.suivie]), rayon + 4, 0, 7); g.stroke();
  if (vib) { g.fillStyle = C.encre; g.fillRect(X(0) - 9, Z(mur) - 9, 18, 18); g.font = police; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(mots.vibreur, X(0) + 14, H - 8); }
}

/**
  Dessine la courbe de résonance : le gain selon la fréquence.
  Reçoit : g, L, H, C, police ; resonance : « resonance » de dessinDeLOnde (fréquences en Hz, gains en « fois le vibreur »).
  Renvoie : rien.
*/
export function dessinerLaResonance(g, L, H, C, police, resonance) {
  const marge = 34, { min, max } = resonance;
  g.font = police; g.textBaseline = "alphabetic"; g.fillStyle = C.encre;
  const sommet = Math.min(12, Math.max(2, Math.ceil(Math.max(...resonance.chaine)))), F = (f) => marge + (f - min) / (max - min) * (L - marge - 8), G = (v) => H - 20 - Math.min(v, sommet) / sommet * (H - 30);
  g.strokeStyle = C.trait; g.lineWidth = 1; g.beginPath(); g.moveTo(marge, G(0)); g.lineTo(L - 8, G(0)); g.moveTo(marge, 6); g.lineTo(marge, G(0)); g.moveTo(marge, G(1)); g.lineTo(L - 8, G(1)); g.stroke();
  const tracer = (valeurs, couleur, tirets) => { g.strokeStyle = couleur; g.lineWidth = 2; g.setLineDash(tirets); g.beginPath(); valeurs.forEach((v, i) => { const f = min + i / 10; i ? g.lineTo(F(f), G(v)) : g.moveTo(F(f), G(v)); }); g.stroke(); g.setLineDash([]); };
  if (resonance.corde) tracer(resonance.corde, C.fantome, [6, 4]);
  tracer(resonance.chaine, C.action, []);
  g.strokeStyle = C.encre; g.lineWidth = 1.5; g.beginPath(); g.moveTo(F(resonance.f), 6); g.lineTo(F(resonance.f), G(0)); g.stroke();
  g.textAlign = "left"; g.fillText(min + " Hz", marge, H - 4); g.textAlign = "right"; g.fillText(max + " Hz", L - 8, H - 4);
  g.textAlign = "left"; g.fillText("× " + sommet, 2, G(sommet) + 10); g.fillText("× 1", 2, G(1) + 4);
}

/**
  Dessine la masse entourée au cours du temps.
  Reçoit : g, L, H, C, police ; trace : « trace » de dessinDeLOnde (instants en s, hauteurs en m) ;
           mots : { hauteur, zero } les repères de l'axe, avec leur unité.
  Renvoie : rien.
*/
export function dessinerLaTrace(g, L, H, C, police, trace, mots) {
  const marge = 34, duree = trace.fin - trace.debut;
  g.font = police; g.textBaseline = "alphabetic"; g.fillStyle = C.encre;
  const T = (s) => marge + (s - trace.debut) / duree * (L - marge - 8), U = (u) => H / 2 - u / trace.haut * (H / 2 - 22);
  g.strokeStyle = C.trait; g.lineWidth = 1; g.beginPath(); g.moveTo(marge, U(0)); g.lineTo(L - 8, U(0)); g.moveTo(marge, 6); g.lineTo(marge, H - 18); g.stroke();
  const courbe = (points, couleur, tirets) => { g.strokeStyle = couleur; g.lineWidth = 2; g.setLineDash(tirets); g.beginPath(); points.forEach(([s, u], i) => { i ? g.lineTo(T(s), U(u)) : g.moveTo(T(s), U(u)); }); g.stroke(); g.setLineDash([]); };
  if (trace.corde) courbe(trace.corde, C.fantome, [6, 4]);
  courbe(trace.chaine, C.action, []);
  g.strokeStyle = C.encre; g.lineWidth = 1.5; g.beginPath(); g.moveTo(T(trace.t), 6); g.lineTo(T(trace.t), H - 18); g.stroke();
  g.textAlign = "left"; g.fillText(trace.debutDit, marge, H - 4); g.textAlign = "right"; g.fillText(trace.finDite, L - 8, H - 4);
  g.textAlign = "left"; g.fillText(mots.hauteur, 2, U(trace.haut) + 4); g.fillText(mots.zero, 2, U(0) + 4);
}
