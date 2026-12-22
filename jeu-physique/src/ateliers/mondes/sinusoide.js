/*
  LE MONDE DE LA SINUSOÏDE ET DE FRESNEL (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md, île « Le courant qui tourne »)
  ================================================================================================================
  Le premier monde de l'océan des notions appliquées. Il DÉRIVE du monde de la roue (roue.js) : la même roue,
  le même curseur qu'on fait tourner au doigt AUTOUR d'elle (24 crans, un tous les 15°), les mêmes outils de
  dessin et le même repère à droite. Ce qui change, c'est ce que la roue veut dire : la nacelle devient la pointe
  d'une FLÈCHE QUI TOURNE (le vecteur de Fresnel), et sa hauteur est la tension de la prise. Un tour de roue,
  c'est une période : 20 ms à 50 Hz. La roue de la prise fait cinquante tours par seconde.

  Cinq modes, un par étape de l'île :

    oscillo   (alternatif1) : l'oscilloscope. u(t) = Û sin ωt ; le réglage « prise » donne la crête (325 V pour
                              la prise, 17 V pour un transformateur de 12 V), « frequence » 50 Hz (l'Europe) ou
                              60 Hz (l'Amérique). Le compteur écrit l'instant t en ms, la tension, la période.
    efficace  (alternatif2) : la valeur efficace. La tension u et, en couleur, son carré u² (ce qui chauffe une
                              résistance). La moyenne de u² sur une période vaut Û²/2 : la tension continue qui
                              chaufferait autant vaut Û ÷ √2. 325 V de crête, 230 V efficaces.
    puissance (alternatif3) : les trois puissances. Le courant I (10 A) est fixe, à plat ; le curseur tourne la
                              tension U (230 V) : le déphasage φ, de 0 à 90° (u en avance sur i, comme dans un
                              moteur). À droite, le triangle des puissances : P = UI cos φ (W), Q = UI sin φ (var),
                              S = UI (VA).
    fresnel   (alternatif4) : le vecteur de Fresnel. Deux flèches de même longueur tournent ensemble : u₁ (le
                              curseur) et u₂, en avance de φ (réglage « avance » : 0, 60° ou 90°). Leurs hauteurs
                              tracent deux sinusoïdes décalées de φ.
    somme     (alternatif5) : deux sinusoïdes font une sinusoïde. u = a cos ωt + b sin ωt (réglage « coefs » :
                              a = 3 et b = 4, a = 1 et b = 1, a = 1 et b = √3). Les deux flèches, à angle droit,
                              s'ajoutent en une seule, de longueur A = √(a² + b²) : u = A cos(ωt − θ), tan θ = b/a.

  GIAC (comme la roue : toute vérité algébrique passe par Giac). Au chargement de l'atelier, preparer() demande à
  Giac l'amplitude EXACTE de chaque somme (simplify(sqrt(a^2+b^2))) et vérifie l'identité
  a cos t + b sin t − A cos(t − atan(b/a)) = 0. Tant que Giac n'a pas répondu, une table écrite à la main sert de
  repli, et sinusoide.test.js vérifie qu'elle dit la même chose que le vrai Giac.

  L'ORIGINE DES VALEURS : 230 V efficaces et 50 Hz (le réseau français), d'où 230 × √2 ≈ 325 V de crête ; un
  courant de 10 A pour les puissances (S = 2 300 VA). Les fonctions de calcul sont pures, essayées par sinusoide.test.js.
*/
import { ENCRE, ENCRE_DOUCE, nombre, texteAuHalo, auCran } from "./commun.js";
import { CRANS, CX, CY, GY, gx, trait, rond, courbe } from "./roue.js";

const VIOLET = "#4b3f8f";
const MODES = ["oscillo", "efficace", "puissance", "fresnel", "somme"];
const REGLAGES = { oscillo: ["prise", "frequence"], efficace: ["prise"], puissance: [], fresnel: ["avance"], somme: ["coefs"] };
const DEFAUTS = { oscillo: { prise: 325, frequence: 50 }, efficace: { prise: 325 }, puissance: {}, fresnel: { avance: 90 }, somme: { coefs: 1 } };
const BORNES = { prise: [17, 325], frequence: [50, 60], avance: [0, 90], coefs: [1, 3] };
const VALEURS = {
  prise: [{ nom: "la prise", valeur: 325 }, { nom: "transfo 12 V", valeur: 17 }],
  frequence: [{ nom: "50 Hz", valeur: 50 }, { nom: "60 Hz", valeur: 60 }],
  avance: [{ nom: "en phase", valeur: 0 }, { nom: "60° d'avance", valeur: 60 }, { nom: "90° d'avance", valeur: 90 }],
  coefs: [{ nom: "a = 3, b = 4", valeur: 1 }, { nom: "a = 1, b = 1", valeur: 2 }, { nom: "a = 1, b = √3", valeur: 3 }],
};
const MESURABLES = {
  oscillo: ["temps", "tension", "periode"], efficace: ["temps", "tension", "efficace"],
  puissance: ["dephasage", "active", "reactive", "apparente", "facteur"],
  fresnel: ["angle", "valeur1", "valeur2"], somme: ["angle", "somme", "amplitude"],
};

// ---- Les calculs ----------------------------------------------------------------------------
export const U_EFFICACE = 230, INTENSITE = 10;          // V, A : le réseau français, et un courant de 10 A
const k = (s) => Math.round(Math.min(1, Math.max(0, s)) * CRANS);   // 0 à 24 : le tour complet compte
const n2 = (v) => nombre(Math.abs(v) < 1e-9 ? 0 : v, 2);
/** La période en millisecondes, à la fréquence f (en Hz) : T = 1 ÷ f. */
export const periode = (f) => 1000 / f;
/** La tension à l'angle θ (en radians, θ = ωt), de crête Û : Û sin θ. */
export const tension = (crete, theta) => crete * Math.sin(theta);
/** La valeur efficace d'une tension sinusoïdale de crête Û : Û ÷ √2. */
export const efficace = (crete) => crete / Math.SQRT2;
/** La moyenne de sin² de 0 à θ (θ > 0) : (θ/2 − sin 2θ / 4) ÷ θ. Un demi au bout d'une demi-période. */
export const moyenneDuCarre = (theta) => (theta <= 0 ? 0 : (theta / 2 - Math.sin(2 * theta) / 4) / theta);
/** Les trois puissances, pour U et I efficaces et un déphasage φ (en radians). */
export function puissances(U, I, phi) {
  return { active: U * I * Math.cos(phi), reactive: U * I * Math.sin(phi), apparente: U * I, facteur: Math.cos(phi) };
}
// Les trois sommes : les coefficients a et b, et l'amplitude écrite à la main (le repli de Giac).
export const SOMMES = { 1: { a: 3, b: 4, ecrit: "5" }, 2: { a: 1, b: 1, ecrit: "√2" }, 3: { a: 1, b: Math.sqrt(3), ecrit: "2", giacB: "sqrt(3)" } };
/** a cos θ + b sin θ. */
export const somme = (a, b, theta) => a * Math.cos(theta) + b * Math.sin(theta);
/** L'amplitude et le retard de la somme : a cos θ + b sin θ = A cos(θ − θ₀), A = √(a² + b²), θ₀ = atan(b/a). */
export const amplitudeEtRetard = (a, b) => ({ A: Math.hypot(a, b), retard: Math.atan2(b, a) });

// Ce que Giac a rendu (preparer) : l'amplitude exacte de chaque somme, et l'identité.
const DE_GIAC = { amplitudes: {}, identite: {} };
/** Oublie ce que Giac a rendu (pour les essais). */
export function oublierGiac() { DE_GIAC.amplitudes = {}; DE_GIAC.identite = {}; }
const lisible = (t) => String(t).split("=")[0].trim().replace(/sqrt\((\d+)\)/g, "√$1");
/**
 * Demande à Giac l'amplitude exacte de chaque somme, et vérifie l'identité de la linéarisation.
 * « demander » : une fonction (commande) → promesse de la réponse (demanderAGiac dans le jeu, le vrai Giac sous Node).
 */
export async function preparer(demander) {
  for (const [cle, { a, b, giacB }] of Object.entries(SOMMES)) {
    const B = giacB ?? String(b);
    DE_GIAC.amplitudes[cle] = lisible(await demander("simplify(sqrt(" + a + "^2+(" + B + ")^2))"));
    DE_GIAC.identite[cle] = lisible(await demander("simplify(texpand(" + a + "*cos(t)+(" + B + ")*sin(t)-sqrt(" + a + "^2+(" + B + ")^2)*cos(t-atan((" + B + ")/" + a + "))))"));
  }
  return DE_GIAC;
}
const amplitudeEcrite = (cle) => DE_GIAC.amplitudes[cle] ?? SOMMES[cle].ecrit;

function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

// La roue : le centre et le rayon de la roue d'origine (roue.js), le même chemin pour le curseur.
const R = 58;
function geometrie() {
  const chemin = [];
  for (let i = 0; i <= 96; i++) { const t = (i / 96) * 2 * Math.PI; chemin.push({ x: CX + R * Math.cos(t), y: CY - R * Math.sin(t) }); }
  return { chemin, R };
}
// Les puissances : le déphasage va de 0 à un quart de tour, pas plus (au-delà, le récepteur rendrait de l'énergie).
function ajuster(r, mode, s) { const cran = auCran(s, CRANS); return mode === "puissance" ? Math.min(cran, 6 / CRANS) : cran; }

export function mesures(r, mode, s) {
  const kk = k(s), theta = (kk * Math.PI) / 12, degres = kk * 15;
  const base = { k: kk, degres, jauge: null };
  if (mode === "oscillo") {
    const T = periode(r.frequence), t = (kk / CRANS) * T, u = tension(r.prise, theta);
    return { ...base, temps: t, tension: u, periode: T, lignes: ["t = " + nombre(t, 2) + " ms", "u = " + nombre(u) + " V", "T = " + nombre(T, 1) + " ms · f = " + r.frequence + " Hz"] };
  }
  if (mode === "efficace") {
    const T = periode(50), t = (kk / CRANS) * T, u = tension(r.prise, theta), U = efficace(r.prise);
    return { ...base, temps: t, tension: u, efficace: U, moyenne: moyenneDuCarre(theta), lignes: ["u = " + nombre(u) + " V", "crête : Û = " + nombre(r.prise) + " V", "efficace : Û ÷ √2 = " + nombre(U) + " V"] };
  }
  if (mode === "puissance") {
    const p = puissances(U_EFFICACE, INTENSITE, theta);
    return { ...base, dephasage: degres, ...p,
      lignes: ["φ = " + degres + "° · cos φ = " + n2(p.facteur), "P = " + nombre(p.active) + " W · Q = " + nombre(p.reactive) + " var", "S = U × I = " + nombre(p.apparente) + " VA"] };
  }
  if (mode === "fresnel") {
    const crete = 325, phi = (r.avance * Math.PI) / 180;
    const u1 = tension(crete, theta), u2 = tension(crete, theta + phi);
    return { ...base, angle: degres, valeur1: u1, valeur2: u2, lignes: ["ωt = " + degres + "° · φ = " + r.avance + "°", "u₁ = " + nombre(u1) + " V", "u₂ = " + nombre(u2) + " V"] };
  }
  const { a, b } = SOMMES[r.coefs], { A, retard } = amplitudeEtRetard(a, b), u = somme(a, b, theta);
  return { ...base, angle: degres, somme: u, amplitude: A, retard,
    lignes: ["ωt = " + degres + "° · u = " + n2(u) + " V", "A = √(a² + b²) = " + amplitudeEcrite(r.coefs) + (DE_GIAC.amplitudes[r.coefs] !== undefined ? " (Giac)" : ""), "retard θ ≈ " + nombre((retard * 180) / Math.PI) + "°"] };
}

// ---- Le dessin ------------------------------------------------------------------------------
const H = 60;   // la hauteur, à l'écran, d'une crête sur le repère de droite
// Le repère de droite (celui de la roue), gradué en temps : la moitié et la fin d'une période.
function axesDuTemps(ctx, etiquettes) {
  trait(ctx, [[gx(0), GY], [gx(2 * Math.PI) + 4, GY]], ENCRE_DOUCE, 1.2); trait(ctx, [[gx(0), GY - 76], [gx(0), GY + 76]], ENCRE_DOUCE, 1.2);
  // La fin de la période s'écrit à gauche de son trait, pour ne pas sortir de la vue.
  [[Math.PI, etiquettes[0], "center", 0], [2 * Math.PI, etiquettes[1], "right", 6]].forEach(([x, t, alignement, decalage]) => { trait(ctx, [[gx(x), GY - 3], [gx(x), GY + 3]], ENCRE_DOUCE, 1.2); texteAuHalo(ctx, t, gx(x) + decalage, GY + 16, { taille: 10, teinte: ENCRE_DOUCE, alignement }); });
}
// Une flèche du centre de la roue jusqu'à (x, y).
function fleche(ctx, x, y, teinte, epaisseur = 3) {
  trait(ctx, [[CX, CY], [x, y]], teinte, epaisseur);
  const a = Math.atan2(y - CY, x - CX), l = 9;
  ctx.save(); ctx.fillStyle = teinte; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x - l * Math.cos(a - 0.4), y - l * Math.sin(a - 0.4)); ctx.lineTo(x - l * Math.cos(a + 0.4), y - l * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill(); ctx.restore();
}
const surLaRoue = (theta, rayon = R) => [CX + rayon * Math.cos(theta), CY - rayon * Math.sin(theta)];

function dessiner(ctx, g, m, o) {
  const { r, mode, accent } = o, theta = (m.k * Math.PI) / 12;
  // La roue, ses axes : celle du monde de la roue.
  ctx.save(); ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
  trait(ctx, [[CX - R - 10, CY], [CX + R + 10, CY]], ENCRE_DOUCE, 1.2); trait(ctx, [[CX, CY + R + 10], [CX, CY - R - 10]], ENCRE_DOUCE, 1.2);
  const [px, py] = surLaRoue(theta);
  if (mode === "oscillo" || mode === "efficace") {
    const T = periode(mode === "oscillo" ? r.frequence : 50);
    axesDuTemps(ctx, [nombre(T / 2, T / 2 < 10 ? 1 : 0) + " ms", nombre(T, T < 20 ? 1 : 0) + " ms"]);
    texteAuHalo(ctx, nombre(r.prise) + " V", gx(0) - 4, GY - H, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
    if (mode === "oscillo") {
      courbe(ctx, (t) => Math.sin(t), 0, 2 * Math.PI, H, "#d9d5cb", 2);
      courbe(ctx, (t) => Math.sin(t), 0, theta, H, accent, 3);
    } else {
      // La tension en gris ; son carré (ce qui chauffe) en couleur ; la moyenne du carré, la moitié de la crête au carré.
      courbe(ctx, (t) => Math.sin(t), 0, 2 * Math.PI, H, "#d9d5cb", 1.5);
      courbe(ctx, (t) => Math.sin(t) ** 2, 0, 2 * Math.PI, H, accent, 1.2, true);
      courbe(ctx, (t) => Math.sin(t) ** 2, 0, theta, H, accent, 3);
      trait(ctx, [[gx(0), GY - H / 2], [gx(2 * Math.PI), GY - H / 2]], VIOLET, 2, true);
      // La légende sous l'axe, là où rien d'autre n'est écrit : en haut, la crête et le pointillé de la flèche la gêneraient.
      texteAuHalo(ctx, "moyenne de u² : Û²/2", gx(2 * Math.PI) + 6, GY + 72, { taille: 10, teinte: VIOLET, gras: true, alignement: "right" });
    }
    rond(ctx, gx(theta), GY - H * Math.sin(theta), 4.5, accent);
    trait(ctx, [[px, py], [gx(theta), GY - H * Math.sin(theta)]], ENCRE_DOUCE, 1, true);
    fleche(ctx, px, py, accent);
  } else if (mode === "puissance") {
    // Le courant, à plat ; la tension, en avance de φ ; l'arc du déphasage.
    fleche(ctx, CX + R * 0.8, CY, ENCRE, 2.5);
    texteAuHalo(ctx, "I", CX + R * 0.8, CY + 14, { taille: 11, gras: true });
    fleche(ctx, px, py, accent);
    texteAuHalo(ctx, "U", px + 12 * Math.cos(theta), py - 12 * Math.sin(theta), { taille: 11, gras: true, teinte: accent });
    if (m.k > 0) { ctx.save(); ctx.strokeStyle = VIOLET; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(CX, CY, 24, 0, -theta, true); ctx.stroke(); ctx.restore(); texteAuHalo(ctx, "φ", CX + 32 * Math.cos(theta / 2), CY - 32 * Math.sin(theta / 2) + 4, { taille: 11, teinte: VIOLET, gras: true }); }
    // Le triangle des puissances : S (la longueur fixe), P à plat, Q debout.
    const L = 110, x0 = 172, y0 = 214, xP = x0 + L * Math.cos(theta), yQ = y0 - L * Math.sin(theta);
    trait(ctx, [[x0, y0], [xP, y0]], ENCRE, 4);
    trait(ctx, [[xP, y0], [xP, yQ]], VIOLET, 4);
    trait(ctx, [[x0, y0], [xP, yQ]], accent, 3);
    texteAuHalo(ctx, "P", (x0 + xP) / 2, y0 + 16, { taille: 10, gras: true });
    if (m.k > 0) texteAuHalo(ctx, "Q", xP + 6, (y0 + yQ) / 2, { taille: 10, gras: true, teinte: VIOLET, alignement: "left" });
    texteAuHalo(ctx, "S", (x0 + xP) / 2 - 14, (y0 + yQ) / 2 - 10, { taille: 10, gras: true, teinte: accent });
  } else if (mode === "fresnel") {
    const phi = (r.avance * Math.PI) / 180, [qx, qy] = surLaRoue(theta + phi);
    axesDuTemps(ctx, ["T/2", "T"]);
    courbe(ctx, (t) => Math.sin(t), 0, 2 * Math.PI, H, ENCRE_DOUCE, 1.5, true);
    courbe(ctx, (t) => Math.sin(t + phi), 0, 2 * Math.PI, H, accent, 3);
    rond(ctx, gx(theta), GY - H * Math.sin(theta), 4, ENCRE_DOUCE);
    rond(ctx, gx(theta), GY - H * Math.sin(theta + phi), 4.5, accent);
    trait(ctx, [[qx, qy], [gx(theta), GY - H * Math.sin(theta + phi)]], ENCRE_DOUCE, 1, true);
    fleche(ctx, px, py, ENCRE_DOUCE, 2.5);
    fleche(ctx, qx, qy, accent);
    texteAuHalo(ctx, "u₁", px + 14 * Math.cos(theta), py - 14 * Math.sin(theta), { taille: 10, gras: true, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, "u₂", qx + 14 * Math.cos(theta + phi), qy - 14 * Math.sin(theta + phi), { taille: 10, gras: true, teinte: accent });
  } else {
    // Les deux flèches à angle droit (b sin ωt le long du curseur, a cos ωt un quart de tour devant), et leur somme.
    const { a, b } = SOMMES[r.coefs], { A } = amplitudeEtRetard(a, b), e = (0.95 * R) / A;
    const [bx, by] = [CX + e * b * Math.cos(theta), CY - e * b * Math.sin(theta)];
    const [ax, ay] = [CX + e * a * Math.cos(theta + Math.PI / 2), CY - e * a * Math.sin(theta + Math.PI / 2)];
    const sx = bx + ax - CX, sy = by + ay - CY;
    trait(ctx, [[bx, by], [sx, sy]], ENCRE_DOUCE, 1, true); trait(ctx, [[ax, ay], [sx, sy]], ENCRE_DOUCE, 1, true);
    fleche(ctx, bx, by, ENCRE, 2.5); fleche(ctx, ax, ay, ENCRE_DOUCE, 2.5); fleche(ctx, sx, sy, accent);
    axesDuTemps(ctx, ["T/2", "T"]);
    const v = H / A;
    courbe(ctx, (t) => a * Math.cos(t), 0, 2 * Math.PI, v, ENCRE_DOUCE, 1.2, true);
    courbe(ctx, (t) => b * Math.sin(t), 0, 2 * Math.PI, v, ENCRE, 1.2, true);
    courbe(ctx, (t) => somme(a, b, t), 0, 2 * Math.PI, v, accent, 3);
    rond(ctx, gx(theta), GY - v * m.somme, 4.5, accent);
    trait(ctx, [[sx, sy], [gx(theta), GY - v * m.somme]], ENCRE_DOUCE, 1, true);
  }
  // Le curseur : la pointe de la flèche qu'on fait tourner.
  rond(ctx, px, py, 8, accent);
  texteAuHalo(ctx, o.nom ?? "la flèche", 10, 262, { taille: 11, alignement: "left", teinte: ENCRE_DOUCE });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const SINUSOIDE = {
  monde: "sinusoide", nom: "le monde de la sinusoïde",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler, mesures, geometrie, ajuster, dessiner,
  // Au chargement de l'atelier (Atelier.svelte) : les amplitudes exactes et l'identité par Giac, une fois.
  preparer: () => import("../../lib/giac.js").then(({ demanderAGiac }) => preparer(demanderAGiac)),
};
