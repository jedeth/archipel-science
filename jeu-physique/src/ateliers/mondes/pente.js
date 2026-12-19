/*
  LE MONDE DE LA PENTE (17 décembre 2026, PROCHAINE-TRANCHE.md de 14 h 10, § 2.1, tranche P1 de la première)
  ===========================================================================================================
  « Une courbe et une loupe. On zoome jusqu'à ce que la courbe devienne droite, on lit sa pente, on la
  reporte. » Un monde sans moteur, comme le mouvement et l'ardoise : le premier corps est un CURSEUR (un
  disque) qu'on traîne sur une glissière, en bas ; le compteur écrit les mesures en haut à droite.
  Cinq modes, un par étape :

    loupe  (pente3) : la courbe de f, une loupe posée au point d'abscisse a (le curseur). Le réglage
                      « zoom » (× 1, × 4, × 16, × 64) resserre la loupe : le morceau de courbe qu'elle
                      contient, agrandi à droite, se redresse en droite. Le jeu LIT sa pente, le taux
                      (f(a + h) − f(a)) ÷ h, avec h = 1 ÷ zoom, et la COMPARE au nombre dérivé f′(a),
                      CALCULÉ par la règle : l'écart fond quand on zoome.
    pentes (pente4) : deux repères empilés. En haut f, la loupe en a ; en bas, chaque pente lue, de la
                      gauche jusqu'au curseur, pose son point (x ; f′(x)) : on construit la courbe des
                      pentes, la fonction dérivée.
    signes (pente5) : f en haut, f′ en bas ; là où f′ est au-dessus de zéro, la bande est à la couleur de
                      l'île et f monte ; au-dessous, grise, et f descend. Le compteur dit le signe.
    boite  (pente6) : une feuille carrée de côté L (réglage « feuille » : 12, 18 ou 30 cm), on découpe aux
                      coins des carrés de côté x (le curseur), on plie : V(x) = x (L − 2x)². La courbe de V,
                      son point, sa tangente ; au sommet, la pente s'annule (x = L ÷ 6).
    crans  (chute6) : la chute libre, en trois repères empilés : la position d = g t² ÷ 2, sa pente la
                      vitesse v = g t, la pente de la vitesse, l'accélération g, constante. Le curseur est
                      l'instant t ; le réglage « astre » change g (la Terre 9,8, Mars 3,7, la Lune 1,6 m/s²).

  L'ORIGINE DES VALEURS. La pente LUE (au zoom) n'est jamais la pente CALCULÉE (par la règle) : le
  compteur écrit les deux, comme la période lue et calculée du ressort.
  GIAC EST LA SOURCE DE VÉRITÉ DE LA RÈGLE (PROCHAINE-TRANCHE.md du 17/12, 16 h 30, correctif D). Au
  chargement de l'atelier, preparer() demande à Giac la dérivée de chaque courbe (diff(x^2,x) → 2*x), et
  celles de la chute (diff(g*t^2/2,t), puis encore diff) ; il les garde en mémoire, traduites en
  fonctions, pour que le curseur reste instantané. Le compteur écrit alors « f′(a) par Giac ». Tant que
  Giac n'a pas répondu (il se charge après la page, ou hors d'un navigateur), la règle écrite à la main
  sert de repli. pente.test.js charge le vrai Giac et vérifie que ses dérivées et la règle s'accordent.
  ACCESSIBILITÉ : le curseur se prend au clavier comme tous les curseurs de l'atelier (Atelier.svelte), et
  il s'arrête par crans ; le zoom est un réglage à quatre paliers, jamais un glissé continu : rien ne
  bouge tout seul, et rien à figer sous prefers-reduced-motion.
  Les fonctions de calcul sont pures, essayées par pente.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, texteAuHalo, auCran } from "./commun.js";
import { glissiere } from "./son.js";
import { brancherLesModes } from "./commun.js";
import { PAQUET_DE_LA_PENTE } from "./algebre-et-hasard.js";

const MODES = ["loupe", "pentes", "signes", "boite", "crans"];
const REGLAGES = { loupe: ["fx", "grossissement"], pentes: ["fx"], signes: ["fx"], boite: ["carton"], crans: ["planete"] };
const DEFAUTS = { loupe: { fx: 1, grossissement: 1 }, pentes: { fx: 1 }, signes: { fx: 2 }, boite: { carton: 12 }, crans: { planete: 1 } };
const BORNES = { fx: [1, 3], grossissement: [1, 64], carton: [12, 30], planete: [1, 3] };
const VALEURS = {
  fx: [{ nom: "x²", valeur: 1 }, { nom: "x³ − 3x", valeur: 2 }, { nom: "√x", valeur: 3 }],
  grossissement: [{ nom: "× 1", valeur: 1 }, { nom: "× 4", valeur: 4 }, { nom: "× 16", valeur: 16 }, { nom: "× 64", valeur: 64 }],
  carton: [{ nom: "12 cm", valeur: 12 }, { nom: "18 cm", valeur: 18 }, { nom: "30 cm", valeur: 30 }],
  planete: [{ nom: "la Terre", valeur: 1 }, { nom: "Mars", valeur: 2 }, { nom: "la Lune", valeur: 3 }],
};
const MESURABLES = { loupe: ["a", "pente", "derivee", "ecart", "zoom"], pentes: ["a", "pente", "points"], signes: ["a", "pente", "signe"],
  boite: ["x", "volume", "pente"], crans: ["t", "position", "vitesse", "acceleration"] };

// ---- Les calculs --------------------------------------------------------------------------
// Les trois courbes : f, sa dérivée calculée par la règle (xⁿ → n xⁿ⁻¹), et le domaine où le curseur va.
export const COURBES = {
  1: { nom: "x²", f: (x) => x * x, derivee: (x) => 2 * x, de: -3, a: 3 },
  2: { nom: "x³ − 3x", f: (x) => x ** 3 - 3 * x, derivee: (x) => 3 * x * x - 3, de: -2.4, a: 2.4 },   // −1 et 1 tombent sur un cran (tous les 0,2)
  3: { nom: "√x", f: (x) => Math.sqrt(x), derivee: (x) => 1 / (2 * Math.sqrt(x)), de: 0.25, a: 4 },
};
// Les mêmes courbes, écrites pour Giac.
export const TEXTES_POUR_GIAC = { 1: "x^2", 2: "x^3-3*x", 3: "sqrt(x)" };
// Ce que Giac a rendu, une fois preparer() passé : { texte, f } par courbe, et pour la chute.
const DE_GIAC = { courbes: {}, chute: null };
// La courbe k, avec la dérivée de Giac si on l'a déjà (sinon la règle écrite à la main).
const courbe = (k) => {
  const c = COURBES[k] ?? COURBES[1], g = DE_GIAC.courbes[k];
  return g ? { ...c, derivee: g.f, deGiac: true } : c;
};
/**
 * Traduit une expression rendue par Giac en fonction JavaScript d'une ou deux variables.
 * N'accepte que des nombres, les variables, + − * / ^ ( ) et sqrt, sin, cos, exp, ln : rien d'autre
 * ne peut être exécuté. Renvoie null si l'expression sort de cet alphabet.
 */
export function versUneFonction(expression, variables = ["x"]) {
  const texte = String(expression).split("=")[0].trim();
  const reste = texte.replace(/sqrt|sin|cos|exp|ln/g, "").replace(new RegExp(variables.join("|"), "g"), "");
  if (!/^[0-9.+\-*/^() ]*$/.test(reste)) return null;
  const js = texte.replace(/\^/g, "**").replace(/sqrt/g, "Math.sqrt").replace(/\bsin\b/g, "Math.sin").replace(/\bcos\b/g, "Math.cos").replace(/\bexp\b/g, "Math.exp").replace(/\bln\b/g, "Math.log");
  // Une écriture que JavaScript refuse (−x**2, par exemple) : null, et la règle à la main reste.
  try { return new Function(...variables, "return " + js + ";"); } catch { return null; }
}
/**
 * Demande à Giac les dérivées du monde et les garde. « demander » : une fonction (commande) → promesse
 * de la réponse (demanderAGiac dans le jeu, le vrai Giac sous Node dans les essais). Sans erreur
 * même si Giac manque : la règle à la main reste.
 */
export async function preparer(demander) {
  for (const [k, texte] of Object.entries(TEXTES_POUR_GIAC)) {
    const reponse = await demander("simplify(diff(" + texte + ",x))"), f = versUneFonction(reponse);
    if (f) DE_GIAC.courbes[k] = { texte: reponse, f };
  }
  const vitesse = await demander("simplify(diff(g*t^2/2,t))"), acceleration = await demander("simplify(diff(" + vitesse + ",t))");
  const fv = versUneFonction(vitesse, ["g", "t"]), fa = versUneFonction(acceleration, ["g", "t"]);
  if (fv && fa) DE_GIAC.chute = { vitesse: fv, acceleration: fa, textes: [vitesse, acceleration] };
  return DE_GIAC;
}
/** Oublie ce que Giac a rendu (pour les essais). */
export function oublierGiac() { DE_GIAC.courbes = {}; DE_GIAC.chute = null; }
/** La pente LUE à la loupe : le taux (f(a + h) − f(a)) ÷ h, avec h = 1 ÷ zoom. */
export function penteLue(k, a, zoom = 1) {
  const c = courbe(k), h = 1 / zoom;
  return (c.f(a + h) - c.f(a)) / h;
}
/** La tangente en a : y = f′(a)(x − a) + f(a), rendue comme { pente, ordonnee } (y = pente x + ordonnee). */
export function tangente(k, a) {
  const c = courbe(k), p = c.derivee(a);
  return { pente: p, ordonnee: c.f(a) - p * a };
}
// Les crans du curseur : 24 sur le domaine (x² : de −3 à 3, tous les 0,25).
const CRANS = 24;
const aDuCurseur = (c, s) => c.de + Math.min(1, Math.max(0, s)) * (c.a - c.de);

// La boîte : V(x) = x (L − 2x)², sa dérivée V′(x) = (L − 2x)(L − 6x), son maximum en x = L ÷ 6.
export const volume = (L, x) => x * (L - 2 * x) ** 2;
export const penteDuVolume = (L, x) => (L - 2 * x) * (L - 6 * x);
const CRANS_DE_LA_BOITE = (L) => L * 2;   // le curseur va de 0 à L ÷ 2, tous les 0,25 cm

// La chute : trois astres, la pesanteur en m/s² ; l'instant de 0 à 2 s, tous les 0,1 s.
export const ASTRES = { 1: { nom: "la Terre", g: 9.8 }, 2: { nom: "Mars", g: 3.7 }, 3: { nom: "la Lune", g: 1.6 } };
const astre = (k) => ASTRES[k] ?? ASTRES[1];
export const DUREE = 2, CRANS_DU_TEMPS = 20;
export const chute = (g, t) => (DE_GIAC.chute
  ? { position: (g * t * t) / 2, vitesse: DE_GIAC.chute.vitesse(g, t), acceleration: DE_GIAC.chute.acceleration(g, t) }
  : { position: (g * t * t) / 2, vitesse: g * t, acceleration: g });

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
// Le curseur : une glissière, en bas, sous les dessins.
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) {
  if (mode === "boite") return auCran(s, CRANS_DE_LA_BOITE(r.carton));
  if (mode === "crans") return auCran(s, CRANS_DU_TEMPS);
  return auCran(s, CRANS);
}

const signe = (x) => (Math.abs(x) < 1e-9 ? 0 : x > 0 ? 1 : -1);
function mesures(r, mode, s) {
  if (mode === "boite") {
    const L = r.carton, x = Math.min(1, Math.max(0, s)) * (L / 2), V = volume(L, x), p = penteDuVolume(L, x);
    return { x, volume: V, pente: p, jauge: null,
      lignes: ["coins : x = " + nombre(x, 2) + " cm", "V(x) = " + nombre(V, 1) + " cm³", "V′(x) = " + nombre(p, 1) + (signe(p) === 0 ? " : le sommet" : "")] };
  }
  if (mode === "crans") {
    const A = astre(r.planete), t = Math.min(1, Math.max(0, s)) * DUREE, c = chute(A.g, t);
    return { t, ...c, jauge: null,
      lignes: ["t = " + nombre(t, 1) + " s", "d = " + nombre(c.position, 2) + " m", "v = " + nombre(c.vitesse, 2) + " m/s", "a = " + nombre(c.acceleration, 1) + " m/s²"] };
  }
  const c = courbe(r.fx), a = aDuCurseur(c, s), p = c.derivee(a);
  if (mode === "loupe") {
    const lue = penteLue(r.fx, a, r.grossissement), ecart = Math.abs(lue - p);
    return { a, pente: lue, derivee: p, ecart, zoom: r.grossissement, jauge: null,
      lignes: ["a = " + nombre(a, 2), "pente lue (× " + r.grossissement + ") : " + nombre(lue, 2), (c.deGiac ? "f′(a) par Giac : " : "f′(a) calculé : ") + nombre(p, 2)] };
  }
  const points = Math.round(Math.min(1, Math.max(0, s)) * CRANS) + 1;
  if (mode === "signes") {
    const sg = signe(p);
    return { a, pente: p, signe: sg, points, jauge: null,
      lignes: ["a = " + nombre(a, 2), "f′(a) = " + nombre(p, 2), sg > 0 ? "f′ > 0 : f monte" : sg < 0 ? "f′ < 0 : f descend" : "f′ = 0 : sommet ou creux"] };
  }
  return { a, pente: p, points, jauge: null, lignes: ["a = " + nombre(a, 2), "pente lue : " + nombre(p, 2), points + (points > 1 ? " pentes posées" : " pente posée")] };
}

// ---- Le dessin --------------------------------------------------------------------------
// Un repère dans le cadre { x, y, l, h } pour les x de xmin à xmax et les y de ymin à ymax.
function repere(cadre, xmin, xmax, ymin, ymax) {
  const X = (x) => cadre.x + ((x - xmin) / (xmax - xmin)) * cadre.l;
  const Y = (y) => cadre.y + cadre.h - ((y - ymin) / (ymax - ymin)) * cadre.h;
  return { X, Y, cadre, xmin, xmax, ymin, ymax };
}
function axes(ctx, R) {
  const { cadre } = R, y0 = Math.min(cadre.y + cadre.h, Math.max(cadre.y, R.Y(0))), x0 = Math.min(cadre.x + cadre.l, Math.max(cadre.x, R.X(0)));
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath();
  ctx.moveTo(cadre.x, y0); ctx.lineTo(cadre.x + cadre.l, y0); ctx.moveTo(x0, cadre.y); ctx.lineTo(x0, cadre.y + cadre.h); ctx.stroke(); ctx.restore();
}
// Trace y = f(x) de x0 à x1, sans sortir du cadre.
function tracer(ctx, R, f, x0, x1, teinte, epaisseur = 2.5) {
  const { cadre } = R;
  ctx.save(); ctx.beginPath(); ctx.rect(cadre.x, cadre.y, cadre.l, cadre.h); ctx.clip();
  ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineJoin = "round"; ctx.beginPath();
  for (let i = 0; i <= 80; i++) { const x = x0 + ((x1 - x0) * i) / 80, y = f(x); if (!Number.isFinite(y)) continue; const px = R.X(x), py = R.Y(y); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.stroke(); ctx.restore();
}
function point(ctx, x, y, teinte, plein = true, r = 4.5) {
  ctx.save(); ctx.fillStyle = plein ? teinte : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
}
// Les bornes en y d'une courbe sur son domaine, avec une marge.
function bornesEnY(f, de, a) {
  let min = Infinity, max = -Infinity;
  for (let i = 0; i <= 60; i++) { const y = f(de + ((a - de) * i) / 60); if (Number.isFinite(y)) { min = Math.min(min, y); max = Math.max(max, y); } }
  const marge = (max - min) * 0.08 || 1;
  return [Math.min(min, 0) - marge, Math.max(max, 0) + marge];
}

function dessinerLaLoupe(ctx, m, o) {
  const c = courbe(o.r.fx), [ymin, ymax] = bornesEnY(c.f, c.de, c.a);
  const R = repere({ x: 16, y: 72, l: 170, h: 150 }, c.de, c.a, ymin, ymax);
  axes(ctx, R); tracer(ctx, R, c.f, c.de, c.a, ENCRE);
  // La loupe : un carré autour du point, d'autant plus petit que le zoom est fort.
  const h = 1 / o.r.grossissement, cote = Math.max(6, Math.min(60, (h / (c.a - c.de)) * 170 * 2));
  const px = R.X(m.a), py = R.Y(c.f(m.a));
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 2; ctx.strokeRect(px - cote / 2, py - cote / 2, cote, cote); ctx.restore();
  point(ctx, px, py, o.accent);
  // Le morceau agrandi, à droite : la courbe de a − h à a + h, ramenée à la taille du cadre.
  const cadre = { x: 200, y: 92, l: 108, h: 108 };
  const f0 = c.f(m.a), haut = Math.max(Math.abs(c.f(m.a + h) - f0), Math.abs(c.f(Math.max(c.de, m.a - h)) - f0), h) * 1.15;
  const Z = repere(cadre, m.a - h, m.a + h, f0 - haut, f0 + haut);
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = o.accent; ctx.lineWidth = 2; ctx.fillRect(cadre.x, cadre.y, cadre.l, cadre.h); ctx.strokeRect(cadre.x, cadre.y, cadre.l, cadre.h); ctx.restore();
  tracer(ctx, Z, c.f, Math.max(c.de - 1, m.a - h), m.a + h, ENCRE);
  // La pente lue : le petit triangle de a à a + h.
  ctx.save(); ctx.strokeStyle = COULEURS.violet ?? "#4b3f8f"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath();
  ctx.moveTo(Z.X(m.a), Z.Y(f0)); ctx.lineTo(Z.X(m.a + h), Z.Y(f0)); ctx.lineTo(Z.X(m.a + h), Z.Y(c.f(m.a + h))); ctx.stroke(); ctx.restore();
  point(ctx, Z.X(m.a), Z.Y(f0), o.accent);
  texteAuHalo(ctx, "zoom × " + o.r.grossissement, cadre.x + cadre.l / 2, cadre.y + cadre.h + 14, { taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "f(x) = " + c.nom, 18, 66, { taille: 11, alignement: "left", gras: true });
}

// Deux repères empilés : f en haut, f′ en bas (pentes et signes).
function dessinerLesDeux(ctx, m, o, avecSignes) {
  const c = courbe(o.r.fx), [y1, y2] = bornesEnY(c.f, c.de, c.a), [d1, d2] = bornesEnY(c.derivee, c.de, c.a);
  const H = repere({ x: 30, y: 62, l: 260, h: 84 }, c.de, c.a, y1, y2), B = repere({ x: 30, y: 158, l: 260, h: 74 }, c.de, c.a, d1, d2);
  if (avecSignes) {
    // Les bandes : couleur de l'île où f′ > 0, gris où f′ < 0, sous toute la hauteur des deux repères.
    ctx.save();
    for (let i = 0; i < 52; i++) {
      const x = c.de + ((c.a - c.de) * (i + 0.5)) / 52, sg = signe(c.derivee(x));
      ctx.fillStyle = sg > 0 ? o.accent : "#b9b2a3"; ctx.globalAlpha = 0.12;
      ctx.fillRect(30 + (260 * i) / 52, 62, 260 / 52 + 0.5, 170);
    }
    ctx.restore();
  }
  axes(ctx, H); axes(ctx, B);
  tracer(ctx, H, c.f, c.de, c.a, ENCRE);
  if (avecSignes) tracer(ctx, B, c.derivee, c.de, c.a, o.accent, 2.5);
  else for (let k = 0; k < m.points; k++) { const x = c.de + ((c.a - c.de) * k) / CRANS; point(ctx, B.X(x), B.Y(c.derivee(x)), o.accent, true, 3.5); }
  // La loupe en a, sa tangente ; le point reporté en bas, et le pointillé qui les relie.
  const t = tangente(o.r.fx, m.a), ax = H.X(m.a), ay = H.Y(c.f(m.a)), dx = (c.a - c.de) * 0.12;
  tracer(ctx, H, (x) => t.pente * x + t.ordonnee, m.a - dx, m.a + dx, o.accent, 2);
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(B.X(m.a), B.Y(m.pente)); ctx.stroke(); ctx.restore();
  point(ctx, ax, ay, o.accent); point(ctx, B.X(m.a), B.Y(m.pente), o.accent);
  texteAuHalo(ctx, "f", 34, 72, { taille: 11, alignement: "left", gras: true });
  texteAuHalo(ctx, "f′", 34, 168, { taille: 11, alignement: "left", gras: true, teinte: o.accent });
}

function dessinerLaBoite(ctx, m, o) {
  const L = o.r.carton, x = m.x;
  // La feuille, les coins découpés (à l'échelle : la feuille fait 120 pixels).
  const k = 120 / L, c = x * k;
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillRect(16, 78, 120, 120); ctx.strokeRect(16, 78, 120, 120);
  ctx.fillStyle = "#d9d5cb";
  for (const [u, v] of [[16, 78], [136 - c, 78], [16, 198 - c], [136 - c, 198 - c]]) { ctx.fillRect(u, v, c, c); ctx.strokeRect(u, v, c, c); }
  ctx.restore();
  texteAuHalo(ctx, L + " cm", 76, 214, { taille: 10, teinte: ENCRE_DOUCE });
  // La courbe du volume, son point, sa tangente.
  const xmax = L / 2, vmax = volume(L, L / 6) * 1.15, R = repere({ x: 160, y: 78, l: 140, h: 140 }, 0, xmax, 0, vmax);
  axes(ctx, R); tracer(ctx, R, (u) => volume(L, u), 0, xmax, ENCRE);
  const dx = xmax * 0.14;
  tracer(ctx, R, (u) => m.volume + m.pente * (u - x), x - dx, x + dx, o.accent, 2);
  point(ctx, R.X(x), R.Y(m.volume), o.accent, signe(m.pente) === 0);
  texteAuHalo(ctx, "V(x)", 164, 74, { taille: 11, alignement: "left", gras: true });
}

function dessinerLesCrans(ctx, m, o) {
  const A = astre(o.r.planete), g = A.g, T = DUREE, max = chute(9.8, T);
  const P = repere({ x: 40, y: 72, l: 240, h: 50 }, 0, T, 0, max.position), V = repere({ x: 40, y: 134, l: 240, h: 46 }, 0, T, 0, max.vitesse), Ac = repere({ x: 40, y: 192, l: 240, h: 34 }, 0, T, 0, 12);
  for (const R of [P, V, Ac]) axes(ctx, R);
  tracer(ctx, P, (t) => chute(g, t).position, 0, T, ENCRE);
  tracer(ctx, V, (t) => chute(g, t).vitesse, 0, T, ENCRE);
  tracer(ctx, Ac, () => g, 0, T, o.accent);
  // L'instant t : un trait vertical à travers les trois repères, et les trois points.
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(P.X(m.t), 72); ctx.lineTo(P.X(m.t), 226); ctx.stroke(); ctx.restore();
  point(ctx, P.X(m.t), P.Y(m.position), o.accent); point(ctx, V.X(m.t), V.Y(m.vitesse), o.accent); point(ctx, Ac.X(m.t), Ac.Y(g), o.accent);
  // La tangente à la position : sa pente est la vitesse.
  tracer(ctx, P, (t) => m.position + m.vitesse * (t - m.t), m.t - 0.3, m.t + 0.3, o.accent, 2);
  texteAuHalo(ctx, "d", 30, 80, { taille: 11, alignement: "right", gras: true });
  texteAuHalo(ctx, "v", 30, 142, { taille: 11, alignement: "right", gras: true });
  texteAuHalo(ctx, "a", 30, 200, { taille: 11, alignement: "right", gras: true, teinte: o.accent });
  texteAuHalo(ctx, A.nom, 40, 64, { taille: 11, alignement: "left", gras: true });
}

function dessiner(ctx, g, m, o) {
  if (o.mode === "loupe") dessinerLaLoupe(ctx, m, o);
  else if (o.mode === "boite") dessinerLaBoite(ctx, m, o);
  else if (o.mode === "crans") dessinerLesCrans(ctx, m, o);
  else dessinerLesDeux(ctx, m, o, o.mode === "signes");
  glissiere(ctx, g, o.s, o.accent);
  const nom = o.nom ?? (o.mode === "boite" ? "le coin" : o.mode === "crans" ? "l'instant" : "la loupe");
  texteAuHalo(ctx, nom, 40, 240, { taille: 11, alignement: "left" });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const PENTE = {
  monde: "pente", nom: "le monde de la pente",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, dessiner,
  // Au chargement de l'atelier (Atelier.svelte) : les dérivées par Giac, une fois, en arrière-plan.
  preparer: () => import("../../lib/giac.js").then(({ demanderAGiac }) => preparer(demanderAGiac)),
};

// 19 décembre 2026, la première, P3 : la courbe qui est sa propre pente (boule5), dans algebre-et-hasard.js.
brancherLesModes(PENTE, PAQUET_DE_LA_PENTE);
