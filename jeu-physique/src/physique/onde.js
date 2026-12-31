/*
  LE NOYAU DE L'ÉTABLI « DE L'OSCILLATEUR À L'ONDE » (prototype de claude.ai du 31 décembre 2026, deuxième
  version, entré tel quel dans le dépôt le même jour : seuls ont changé les « export » et le calcul pas à pas)
  ===================================================================================================
  Aucun écran ici : seulement des nombres. Aucun écran du jeu n'importe encore ce fichier.

  Le système : N masses égales, à égale distance sur une corde tendue entre deux murs. Chaque masse ne
  bouge que de haut en bas, de peu. La loi complète, avec ses trois ajouts :

      u_j″ = (k/m)·(u_{j+1} − 2·u_j + u_{j−1})  −  ω_c²·u_j  −  γ·u_j′

      ω_c : le rappel vers sa place (chaque masse retenue par un ressort, comme un pendule) ;
      γ   : l'amortissement (un frottement proportionnel à la vitesse) ;
      u_0 : le mur de gauche. Immobile, ou bien c'est le vibreur : u_0(t) = A·sin(2π·f·t).

  La corde continue correspondante :  ∂²u/∂t² + γ·∂u/∂t + ω_c²·u = c²·∂²u/∂x².

  Redemandé au vrai Giac par les essais (onde.test.js) : les pulsations des modes ; le passage au continu ;
  la relation de dispersion ω² = ω_c² + (4k/m)·sin²(ka/2) ; près de la coupure ω ≈ ω_c + c²k²/(2ω_c) ;
  la récurrence du régime établi, sinh(θ(n+1)) + sinh(θ(n−1)) = 2·cosh(θ)·sinh(θn).

  Le calcul pas à pas (pas-a-pas.js) est LE MÊME que celui du canon sur la montagne : seule la loi a
  changé. Unités : mètre, seconde, kilogramme.
*/
import { unPas } from "./pas-a-pas.js";

export const L = 1;            // longueur de la corde, en m
export const TENSION = 10;     // tension de la corde, en N
export const MU = 0.1;         // masse par mètre, en kg/m
export const C = Math.sqrt(TENSION / MU);   // célérité des ondes sur la corde continue libre : 10 m/s
export const HAUT = 0.02;      // hauteur du geste de départ, en m (petite devant la longueur)
export const VIBREUR = 0.005;  // le vibreur monte et descend de 5 mm
export const AMORTIS = { aucun: 0, faible: 4, fort: 16 };   // γ, en 1/s : l'amplitude est divisée par 2,7 toutes les 2/γ secondes
export const COUPURE = 8;      // fréquence de coupure quand les masses sont retenues, en Hz
export const LIMITE = 0.05;    // au-delà de 5 cm, « petits déplacements » n'est plus vrai

/** Fabrique une chaîne de N masses. reglages = { gamma (1/s), wc (rad/s) }. Renvoie ses grandeurs et les pulsations de ses modes (rad/s). */
export function chaine(N, reglages) {
  const gamma = (reglages && reglages.gamma) || 0, wc = (reglages && reglages.wc) || 0;
  const a = L / (N + 1), m = MU * a, k = TENSION / a, x = [], pulsations = [];
  for (let j = 1; j <= N; j++) x.push(j * a);
  for (let p = 1; p <= N; p++) pulsations.push(Math.hypot(wc, 2 * Math.sqrt(k / m) * Math.sin(p * Math.PI / (2 * (N + 1)))));
  return { N, a, m, k, x, pulsations, gamma, wc };
}
/** La pulsation du mode p de la corde continue, avec le même rappel. */
export const pulsationCorde = (p, wc) => Math.hypot(wc, p * Math.PI * C / L);

/** La forme de départ. Reçoit le geste ("pince", "bosse" ou "mode") et le numéro du mode. Renvoie une fonction x (m) → hauteur (m). */
export function forme(geste, p) {
  if (geste === "mode") return (x) => HAUT * Math.sin(p * Math.PI * x / L);
  if (geste === "bosse") { const centre = 0.3 * L, large = 0.4 * L; return (x) => Math.abs(x - centre) < large / 2 ? HAUT * Math.pow(Math.cos(Math.PI * (x - centre) / large), 2) : 0; }
  return (x) => HAUT * (x < L / 2 ? 2 * x / L : 2 * (L - x) / L);   // pincée au milieu : un triangle
}

/** Comment un mode de pulsation w, lâché sans vitesse, évolue avec l'amortissement gamma : un cosinus qui s'éteint. */
export function rythme(w, gamma, t) {
  if (gamma === 0) return Math.cos(w * t);
  const W = Math.sqrt(Math.max(w * w - gamma * gamma / 4, 1e-12));
  return Math.exp(-gamma * t / 2) * (Math.cos(W * t) + gamma / (2 * W) * Math.sin(W * t));
}

/** Les amplitudes des modes de la chaîne pour un départ u0 (au repos) : la série de Fourier de la chaîne. */
export function amplitudes(ch, u0) {
  const A = [];
  for (let p = 1; p <= ch.N; p++) { let s = 0; for (let j = 1; j <= ch.N; j++) s += u0[j - 1] * Math.sin(j * p * Math.PI / (ch.N + 1)); A.push(2 * s / (ch.N + 1)); }
  return A;
}
/** La formule exacte du mouvement libre de la chaîne : la somme de ses modes. Hauteur de la masse j (1 à N) à l'instant t. */
export function exacte(ch, A, j, t) {
  let s = 0;
  for (let p = 1; p <= ch.N; p++) s += A[p - 1] * Math.sin(j * p * Math.PI / (ch.N + 1)) * rythme(ch.pulsations[p - 1], ch.gamma, t);
  return s;
}

/** La corde continue libre, par la formule de d'Alembert : deux moitiés de la forme de départ partent chacune de son côté. */
export function corde(f, x, t) {
  const F = (s) => { s = ((s + L) % (2 * L) + 2 * L) % (2 * L) - L; return s >= 0 ? f(s) : -f(-s); };   // prolongement impair, de période 2L
  return (F(x - C * t) + F(x + C * t)) / 2;
}
/** Les coefficients de Fourier de la forme de départ sur la corde continue (150 modes, calculés par une somme fine). */
export function fourier(f) {
  const b = [], n = 2000;
  for (let p = 1; p <= 150; p++) { let s = 0; for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n; s += f(x) * Math.sin(p * Math.PI * x / L); } b.push(2 * s / n); }
  return b;
}
/** La corde continue avec amortissement et rappel : la somme de ses modes. Reçoit les coefficients b, renvoie la hauteur en x à l'instant t. */
export function cordeGenerale(b, x, t, gamma, wc) {
  let s = 0;
  for (let p = 1; p <= b.length; p++) s += b[p - 1] * Math.sin(p * Math.PI * x / L) * rythme(pulsationCorde(p, wc), gamma, t);
  return s;
}

/** La loi de la chaîne. mur(t) donne la hauteur du mur de gauche (le vibreur), ou rien s'il est immobile. État : [u_1…u_N, v_1…v_N]. */
export function loi(ch, mur) {
  const N = ch.N, q = ch.k / ch.m, w2 = ch.wc * ch.wc, g = ch.gamma;
  return (y, t) => { const d = new Array(2 * N), u0 = mur ? mur(t) : 0;
    for (let j = 0; j < N; j++) { d[j] = y[N + j]; d[N + j] = q * ((j + 1 < N ? y[j + 1] : 0) - 2 * y[j] + (j > 0 ? y[j - 1] : u0)) - w2 * y[j] - g * y[N + j]; }
    return d; };
}
/** Fait avancer la chaîne d'une durée donnée (s) à partir de l'instant t, à petits pas. Renvoie le nouvel état. */
export function avancer(ch, y, t, duree, mur) {
  const pasMax = 0.03 / ch.pulsations[ch.N - 1], n = Math.max(1, Math.ceil(duree / pasMax)), h = duree / n, f = loi(ch, mur);
  for (let i = 0; i < n; i++) y = unPas(f, y, h, t + i * h);
  return y;
}
/** L'énergie de la chaîne, en joules : le mouvement, les ressorts entre voisines, les ressorts de rappel. */
export function energie(ch, y) {
  const N = ch.N; let e = 0;
  for (let j = 0; j < N; j++) e += ch.m * y[N + j] * y[N + j] / 2 + ch.m * ch.wc * ch.wc * y[j] * y[j] / 2;
  for (let j = 0; j <= N; j++) { const d = (j < N ? y[j] : 0) - (j > 0 ? y[j - 1] : 0); e += ch.k * d * d / 2; }
  return e;
}

/** Mouvement libre : de combien la chaîne ralentit-elle les ondes, par rapport à la corde continue ? Moyenne pondérée par l'énergie de chaque mode. */
export function ralentissement(ch, A) {
  let somme = 0, poids = 0;
  for (let p = 1; p <= ch.N; p++) { const w = ch.pulsations[p - 1], e = A[p - 1] * A[p - 1] * w * w; somme += e * (1 - w / pulsationCorde(p, ch.wc)); poids += e; }
  return poids > 0 ? somme / poids : 0;
}
/**
  Avec le vibreur, à la fréquence f (Hz) : la chaîne et la corde continue portent-elles l'onde de la même façon ?
  Renvoie { sorte, ecart }. "avance" : l'onde avance, ecart = part dont la chaîne la ralentit. "eteint" : on est sous la
  coupure, ecart = écart relatif des distances d'extinction. "bloque" : la chaîne ne laisse plus passer, la corde si.
*/
export function ecartVibreur(ch, f) {
  const w = 2 * Math.PI * f, s2 = w * w - ch.wc * ch.wc, r = ch.a * Math.sqrt(Math.abs(s2)) / (2 * C);
  if (s2 <= 0) return { sorte: "eteint", ecart: r === 0 ? 0 : Math.abs(r / Math.asinh(r) - 1) };
  if (r >= 1) return { sorte: "bloque", ecart: Infinity };
  return { sorte: "avance", ecart: 1 - r / Math.asin(r) };
}

// ----- Le régime établi sous le vibreur : il se calcule exactement, avec des nombres complexes [réel, imaginaire] -----
const fois = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const sur = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const racine2 = (a) => { const r = Math.hypot(a[0], a[1]), x = Math.sqrt((r + a[0]) / 2), y = Math.sqrt(Math.max(r - a[0], 0) / 2); return [x, a[1] < 0 ? -y : y]; };
const sinh = (a) => [Math.sinh(a[0]) * Math.cos(a[1]), Math.cosh(a[0]) * Math.sin(a[1])];
const acosh = (z) => { const s = fois(racine2([z[0] - 1, z[1]]), racine2([z[0] + 1, z[1]])), v = [z[0] + s[0], z[1] + s[1]]; return [Math.log(Math.hypot(v[0], v[1])), Math.atan2(v[1], v[0])]; };
/** q² = (ω_c² − ω² + i·γ·ω)/c² : ce que la corde continue fait d'une onde de pulsation ω. */
const q2 = (w, gamma, wc) => [(wc * wc - w * w) / (C * C), gamma * w / (C * C)];
/** Régime établi de la chaîne à la fréquence f. Renvoie, pour chaque masse, le nombre complexe U_j/A (son module : l'amplitude ; son argument : le retard). */
export function regimeChaine(ch, f, gamma) {
  const w = 2 * Math.PI * f, Q = q2(w, gamma === undefined ? ch.gamma : gamma, ch.wc), th = acosh([1 + ch.a * ch.a * Q[0] / 2, ch.a * ch.a * Q[1] / 2]);
  const bas = sinh([th[0] * (ch.N + 1), th[1] * (ch.N + 1)]), U = [];
  for (let j = 1; j <= ch.N; j++) U.push(sur(sinh([th[0] * (ch.N + 1 - j), th[1] * (ch.N + 1 - j)]), bas));
  return U;
}
/** Régime établi de la corde continue : U(x)/A = sinh(q(L − x))/sinh(qL). Renvoie une fonction x → nombre complexe. */
export function regimeCorde(f, gamma, wc) {
  const q = racine2(q2(2 * Math.PI * f, gamma, wc)), bas = sinh([q[0] * L, q[1] * L]);
  return (x) => sur(sinh([q[0] * (L - x), q[1] * (L - x)]), bas);
}
export const grandeur = (z) => Math.hypot(z[0], z[1]);   // le module d'un nombre complexe
/** La plus grande amplitude de la chaîne, comparée à celle du vibreur, à la fréquence f. */
export function gainChaine(ch, f, gamma) { return Math.max(...regimeChaine(ch, f, gamma).map(grandeur)); }
/** La même chose pour la corde continue (lue en 80 points). */
export function gainCorde(f, gamma, wc) { const U = regimeCorde(f, gamma, wc); let g = 0; for (let i = 1; i < 80; i++) g = Math.max(g, grandeur(U(i * L / 80))); return g; }

/** Au-delà de 1 % d'écart avec la corde continue, la chaîne de masses n'est plus une corde. */
export const SEUIL = 0.01;
