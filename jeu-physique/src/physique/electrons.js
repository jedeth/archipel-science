/*
  LE NOYAU DE L'ÉTABLI « DES ÉLECTRONS À SCHRÖDINGER » (prototype de claude.ai du 31 décembre 2026, entré tel
  quel dans le dépôt le même jour : seuls ont changé les « export » et le calcul pas à pas, mis en commun)
  ===================================================================================
  Aucun écran ici : seulement des nombres. Aucun écran du jeu n'importe encore ce fichier.

  Trois scènes :
    1. les électrons un par un, derrière deux fentes ;
    2. le cristal de nickel : on règle la tension, on tourne le détecteur, on relève l'angle du maximum ;
    3. l'onde de matière sur une chaîne de N cases : c'est l'équation de Schrödinger, résolue pas à pas.

  La loi de la scène 3 est la chaîne de l'établi de l'onde, avec un « i » :
      i·ħ·ψ_j′ = −J·(ψ_{j+1} − 2·ψ_j + ψ_{j−1}) + V_j·ψ_j        avec J = ħ²/(2·m·a²)
  Le calcul pas à pas (pas-a-pas.js) est le même que pour le canon et pour la corde.

  Redemandé au vrai Giac par les essais (electrons.test.js) : λ = h/√(2·m·e·V) = 1,2264 nm/√V ; l'onde
  exp(i(kx − ωt)) vérifie l'équation si et seulement si ω = ħk²/2m ; la vitesse de groupe vaut ħk/m ;
  le premier niveau d'un puits de 1 nm vaut 0,376 eV.

  Unités de la scène 3 : nanomètre, femtoseconde, électron-volt.
*/
import { unPas } from "./pas-a-pas.js";

export const H = 6.62607015e-34;       // constante de Planck, en J·s
export const M = 9.1093837015e-31;     // masse de l'électron, en kg
export const E = 1.602176634e-19;      // charge élémentaire, en C
export const D = 0.215;                // écart entre deux rangées d'atomes, en nm : celui de la face (111) du cristal de nickel (arXiv 1307.6049)
export const HBAR = 0.6582119569;      // ħ, en eV·fs
export const HB2M = 0.0380998;         // ħ²/(2m) pour l'électron, en eV·nm²

// ---------- Scène 1 : deux fentes, un électron à la fois ----------
const enveloppe = (x) => Math.exp(-x * x / 0.18);
/** Ce que prévoit le modèle « onde » sur l'écran (x de −1 à 1) : des franges sous une enveloppe. */
export const loiOnde = (x) => enveloppe(x) * (1 + Math.cos(2 * Math.PI * x / 0.22)) / 2;
/** Ce que prévoit le modèle « bille » : la même enveloppe, sans franges. */
export const loiBille = (x) => enveloppe(x) / 2;
/** Tire n impacts selon la loi de l'onde. alea() rend un nombre entre 0 et 1. Renvoie leurs positions [x, y]. */
export function tirer(n, alea) {
  const impacts = [];
  while (impacts.length < n) { const x = 2 * alea() - 1; if (alea() < loiOnde(x)) impacts.push([x, alea()]); }
  return impacts;
}

// ---------- Scène 2 : le cristal ----------
/** La longueur d'onde de de Broglie d'un électron accéléré sous V volts, en nm. */
export const longueurDOnde = (V) => H / Math.sqrt(2 * M * E * V) * 1e9;
/** L'angle du maximum (en degrés) : d·sin θ = λ. Rien si la longueur d'onde dépasse l'écart d. */
export const angleDuPic = (V) => { const s = longueurDOnde(V) / D; return s < 1 ? Math.asin(s) * 180 / Math.PI : null; };
/** Le fond du détecteur, que le modèle « bille » prévoit : il baisse quand l'angle grandit. En graduations. */
export const fond = (theta) => 14 + 22 * Math.exp(-theta * theta / 1800);
/** Ce que lit le détecteur à l'angle theta (degrés) sous V volts : le fond, la bosse, et un peu de bruit (toujours le même pour un même réglage). */
export function courant(V, theta) {
  const pic = angleDuPic(V), bosse = pic === null ? 0 : 34 * Math.exp(-Math.pow((theta - pic) / 5, 2));
  const graine = Math.sin(V * 12.9898 + theta * 78.233) * 43758.5453, bruit = (graine - Math.floor(graine) - 0.5) * 3;
  return fond(theta) + bosse + bruit;
}
/** Reçoit des relevés [{ V, theta }]. Renvoie { pente (nm·√V), h (J·s) } : la droite λ = pente/√V passant au mieux par les points. */
export function ajuster(releves) {
  let sxy = 0, sxx = 0;
  for (const r of releves) { const x = 1 / Math.sqrt(r.V), y = D * Math.sin(r.theta * Math.PI / 180); sxy += x * y; sxx += x * x; }
  const pente = sxy / sxx;
  return { pente, h: pente * 1e-9 * Math.sqrt(2 * M * E) };
}

// ---------- Scène 3 : l'onde de matière sur une chaîne ----------
/** Fabrique la chaîne : N cases écartées de a (nm), potentiel(x) en eV. Les deux bouts sont des murs. */
export function chaine(N, a, potentiel) {
  const x = new Float64Array(N), V = new Float64Array(N);
  for (let j = 0; j < N; j++) { x[j] = (j + 1) * a; V[j] = potentiel ? potentiel(x[j]) : 0; }
  return { N, a, x, V, J: HB2M / (a * a) };
}
/** L'onde est rangée dans un seul tableau : les N parties réelles, puis les N parties imaginaires. */
export function normaliser(ch, y) { const n = Math.sqrt(norme(ch, y)); for (let i = 0; i < y.length; i++) y[i] /= n; return y; }
/** Une bosse qui avance : centre x0 (nm), largeur sigma (nm), nombre d'onde k (1/nm). */
export function paquet(ch, x0, sigma, k) {
  const y = new Float64Array(2 * ch.N);
  for (let j = 0; j < ch.N; j++) { const g = Math.exp(-Math.pow((ch.x[j] - x0) / (2 * sigma), 2)); y[j] = g * Math.cos(k * ch.x[j]); y[ch.N + j] = g * Math.sin(k * ch.x[j]); }
  return normaliser(ch, y);
}
/** L'état propre n° n de la chaîne sans potentiel : une arche de sinus, comme un mode de la corde. poids et n2 permettent d'en mêler deux. */
export function etatPropre(ch, n, n2) {
  const y = new Float64Array(2 * ch.N);
  for (let j = 0; j < ch.N; j++) y[j] = Math.sin(n * Math.PI * (j + 1) / (ch.N + 1)) + (n2 ? Math.sin(n2 * Math.PI * (j + 1) / (ch.N + 1)) : 0);
  return normaliser(ch, y);
}
/** H appliqué à un champ réel f (longueur N, à partir de l'indice d) : range le résultat dans s. */
function appliquerH(ch, y, d, s) {
  const N = ch.N, J = ch.J, V = ch.V;
  for (let j = 0; j < N; j++) s[j] = -J * ((j + 1 < N ? y[d + j + 1] : 0) - 2 * y[d + j] + (j > 0 ? y[d + j - 1] : 0)) + V[j] * y[d + j];
}
/** La loi : ψ′ = −(i/ħ)·H·ψ. Reçoit l'état, renvoie sa dérivée (en 1/fs). */
export function loi(ch) {
  const N = ch.N, hr = new Float64Array(N), hi = new Float64Array(N);
  return (y) => { const d = new Float64Array(2 * N); appliquerH(ch, y, 0, hr); appliquerH(ch, y, N, hi); for (let j = 0; j < N; j++) { d[j] = hi[j] / HBAR; d[N + j] = -hr[j] / HBAR; } return d; };
}
/** Fait avancer l'onde d'une durée (fs), à petits pas. */
export function avancer(ch, y, duree) {
  let vmax = 0; for (let j = 0; j < ch.N; j++) vmax = Math.max(vmax, Math.abs(ch.V[j]));
  const pasMax = 1.2 * HBAR / (4 * ch.J + vmax), n = Math.max(1, Math.ceil(duree / pasMax)), h = duree / n, f = loi(ch);
  for (let i = 0; i < n; i++) y = unPas(f, y, h);
  return y;
}
/** La densité |ψ|² dans la case j, en 1/nm. */
export const densite = (ch, y, j) => (y[j] * y[j] + y[ch.N + j] * y[ch.N + j]);
/** La somme de |ψ|² sur toute la chaîne : elle doit rester égale à 1. */
export function norme(ch, y) { let s = 0; for (let j = 0; j < ch.N; j++) s += densite(ch, y, j); return s * ch.a; }
/** L'énergie moyenne, en eV. */
export function energie(ch, y) {
  const N = ch.N, hr = new Float64Array(N), hi = new Float64Array(N); appliquerH(ch, y, 0, hr); appliquerH(ch, y, N, hi);
  let s = 0; for (let j = 0; j < N; j++) s += y[j] * hr[j] + y[N + j] * hi[j]; return s * ch.a;
}
/** Le centre de la bosse (nm) et sa largeur (écart-type, nm). */
export function centreEtLargeur(ch, y) {
  let m = 0, m2 = 0; for (let j = 0; j < ch.N; j++) { const p = densite(ch, y, j) * ch.a; m += p * ch.x[j]; m2 += p * ch.x[j] * ch.x[j]; }
  return { centre: m, largeur: Math.sqrt(Math.max(m2 - m * m, 0)) };
}
/** La part de l'onde à droite de l'abscisse x (nm). */
export function partADroite(ch, y, x) { let s = 0; for (let j = 0; j < ch.N; j++) if (ch.x[j] > x) s += densite(ch, y, j); return s * ch.a; }

// ---------- Les formules exactes, pour comparer ----------
/** Nombre d'onde (1/nm) et vitesse (nm/fs) d'un électron d'énergie E (eV). */
export const nombreDOnde = (En) => Math.sqrt(En / HB2M);
export const vitesse = (En) => 2 * HB2M * nombreDOnde(En) / HBAR;
/** Largeur d'une bosse libre après un temps t (fs), partie de la largeur s0 (nm). */
export const largeurExacte = (s0, t) => s0 * Math.sqrt(1 + Math.pow(HB2M * t / (HBAR * s0 * s0), 2));
/** Énergie du niveau n d'un puits de largeur L (nm), en eV. */
export const niveau = (n, L) => n * n * HB2M * Math.PI * Math.PI / (L * L);
/** Part transmise par une barrière de hauteur V0 (eV) et de largeur w (nm), pour une onde pure d'énergie En. */
export function transmission(En, V0, w) {
  if (En === V0) En += 1e-9;
  if (En < V0) { const q = Math.sqrt((V0 - En) / HB2M), s = Math.sinh(q * w); return 1 / (1 + V0 * V0 * s * s / (4 * En * (V0 - En))); }
  const q = Math.sqrt((En - V0) / HB2M), s = Math.sin(q * w); return 1 / (1 + V0 * V0 * s * s / (4 * En * (En - V0)));
}

/** Part transmise pour une bosse : la même formule, moyennée sur toutes les énergies que la bosse contient (centre k, largeur sigma). */
export function transmissionBosse(k, sigma, V0, w) {
  let somme = 0, poids = 0;
  for (let i = -300; i <= 300; i++) { const q = k + i * 3 / (300 * sigma); if (q <= 0) continue; const g = Math.exp(-2 * sigma * sigma * (q - k) * (q - k)); somme += g * transmission(HB2M * q * q, V0, w); poids += g; }
  return somme / poids;
}
