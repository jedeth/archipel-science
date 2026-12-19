/*
  L'ALGÈBRE ET LE HASARD DE LA PREMIÈRE (19 décembre 2026, tranche P3 de PREMIERE.md)
  ====================================================================================
  Sept modes de plus, sans monde neuf : chacun est branché sur le monde de son île par
  brancherLesModes (commun.js), en bas du fichier du monde. Comme tous les mondes à curseur, le
  premier corps est un CURSEUR sur une glissière, en bas ; le compteur écrit en haut à droite.

    Dans le monde des réels (reels.js) :
      marches  (escaliers9) : une suite définie par récurrence, uₙ₊₁ = f(uₙ). Le réglage « recette »
                     choisit f (u ÷ 2 + 3, 2u − 6 ou 9 − u ÷ 2 : les trois gardent 6 pour point fixe),
                     le réglage « premier » choisit u₀ (100, 0 ou 6). Le curseur est le rang n, de 0
                     à 20 ; l'escalier des termes se dessine marche après marche, et le compteur dit
                     l'écart à 6. La première recette y mène de partout, la deuxième s'en éloigne, la
                     troisième y mène en sautant d'un côté à l'autre.
    Dans le monde de la pente (pente.js) :
      propre   (boule5)     : la courbe dont la pente vaut la hauteur, partie de 1. On la trace pas à
                     pas (la méthode d'Euler) : à chaque pas h, on monte de h fois la hauteur. Le
                     réglage « finesse » choisit le pas (1, 0,5 ou 0,1). Le curseur est l'abscisse x,
                     de 0 à 2. Le compteur compare la hauteur tracée à eˣ, calculée : plus le pas est
                     fin, plus elles s'approchent ; en x = 1, 2 puis 2,25, 2,59, et e ≈ 2,72.
    Dans le monde de la balance (balance.js) :
      racines  (balance9)   : deux nombres dont on connaît la somme S et le produit P (réglage
                     « couple » : 10 et 21, 7 et 12, 6 et 10, 5 et 5). Le curseur choisit le premier,
                     x ; l'autre vaut S − x. Le rectangle de côtés x et S − x, et la courbe du produit
                     x (S − x), qui coupe la droite y = P aux deux nombres cherchés, ou jamais. Le
                     compteur écrit le discriminant de X² − SX + P.
    Dans le monde du repère (repere.js) :
      scalaire (tresor8)    : u fixe (réglage « vecteur » : (2 ; 1), (1 ; 1) ou (2 ; −1)), et
                     v = (x ; 2), dont le curseur promène la pointe de x = −4 à 4. Le compteur calcule
                     u · v = xx′ + yy′ et l'angle ; l'ombre de v sur la droite de u se dessine. Nul :
                     les flèches sont perpendiculaires.
      rond     (tresor9)    : le cercle de centre Ω (2 ; 1) et de rayon 5. Le point M glisse sur une
                     ligne horizontale (réglage « ligne » : y = 4, y = 1 ou y = 6), de x = −5 à 9. Le
                     compteur calcule (x − 2)² + (y − 1)², le carré de la distance ΩM par Pythagore :
                     25, M est sur le cercle ; moins, dedans ; plus, dehors.
    Dans le monde du hasard (hasard.js) :
      portes   (des7)       : le jeu des trois portes, joué de 0 à 300 fois (le curseur, par dix
                     parties). Le réglage « strategie » : je garde ma porte, ou je change. Les
                     parties sont tirées par suiteAuHasard : ce sont les mêmes pour les deux façons de
                     jouer, si bien que chaque partie perdue en gardant est gagnée en changeant. Le
                     compteur donne la fréquence des parties gagnées ; la courbe s'approche de ⅓ ou
                     de ⅔.
      gains    (des10)      : le jeu de la fête foraine : on paie 1 € pour lancer un dé, le 6 rapporte
                     le lot (réglage « lot » : 5, 6 ou 7 €). Le curseur est le nombre de parties, de 0
                     à 1 000. La courbe du gain total du joueur, et la droite de l'espérance, n fois
                     (lot − 6) ÷ 6 : elle descend, reste à plat ou monte. Le compteur écrit aussi
                     l'écart-type du gain d'une partie.

  L'ORIGINE DES VALEURS. Ce que le compteur lit sur le dessin (un terme de l'escalier, la hauteur tracée,
  une fréquence, un gain total) est toujours écrit à côté de ce que la règle CALCULE (le point fixe, eˣ,
  ⅔, l'espérance), comme la pente lue et la pente calculée du monde de la pente.
  ACCESSIBILITÉ : le curseur va par crans, au doigt et au clavier (Atelier.svelte) ; rien ne bouge seul.
  Les fonctions de calcul sont pures, essayées par algebre-et-hasard.test.js ; le dessin est en bas.
*/
import { ENCRE, ENCRE_DOUCE, nombre, auCran, texteAuHalo, suiteAuHasard } from "./commun.js";
import { glissiere } from "./son.js";

const VIOLET = "#4b3f8f";

// ---- Les calculs : la suite par récurrence (escaliers9) --------------------------------------
export const RECETTES = {
  1: { nom: "u ÷ 2 + 3", ecrite: "uₙ₊₁ = uₙ ÷ 2 + 3", f: (u) => u / 2 + 3 },
  2: { nom: "2u − 6", ecrite: "uₙ₊₁ = 2uₙ − 6", f: (u) => 2 * u - 6 },
  3: { nom: "9 − u ÷ 2", ecrite: "uₙ₊₁ = 9 − uₙ ÷ 2", f: (u) => 9 - u / 2 },
};
export const POINT_FIXE = 6;   // le même pour les trois recettes : f(6) = 6
export const RANGS = 20;
/** Les termes u₀ … uₙ de la recette k partie de u₀. */
export function termes(k, u0, n = RANGS) {
  const f = (RECETTES[k] ?? RECETTES[1]).f, liste = [u0];
  for (let i = 0; i < n; i++) liste.push(f(liste[i]));
  return liste;
}
// Les chiffres en indice, pour écrire u₁₄.
const INDICES = "₀₁₂₃₄₅₆₇₈₉";
export const enIndice = (n) => String(n).split("").map((c) => INDICES[Number(c)]).join("");

// ---- La courbe qui est sa propre pente (boule5) ----------------------------------------------
export const ETENDUE = 2;          // x va de 0 à 2
export const CRANS_DE_X = 20;      // par 0,1
/**
 * La hauteur tracée pas à pas en x, avec n pas par unité (pas h = 1 ÷ n) : à chaque pas, on avance de h
 * en montant de h fois la hauteur (la pente vaut la hauteur). Entre deux nœuds, on suit le segment.
 * Renvoie { hauteur, pente } : la pente est celle du segment où l'on est, la hauteur de son départ.
 */
export function pasAPas(x, n) {
  const h = 1 / n, k = Math.floor(x / h + 1e-9), depart = (1 + h) ** k;
  return { hauteur: depart + (x - k * h) * depart, pente: depart };
}

// ---- La somme et le produit (balance9) ---------------------------------------------------------
export const COUPLES = { 1: [10, 21], 2: [7, 12], 3: [6, 10], 4: [5, 5] };
const couple = (k) => COUPLES[k] ?? COUPLES[1];
/** Les deux nombres de somme S et de produit P : les racines de X² − SX + P, rangées, ou [] si Δ < 0. */
export function deuxNombres(S, P) {
  const delta = S * S - 4 * P;
  if (delta < 0) return { delta, nombres: [] };
  const r = Math.sqrt(delta);
  return { delta, nombres: [(S - r) / 2, (S + r) / 2] };
}
const CRANS_PAR_UNITE = 20;   // le curseur va de 0 à S par 0,05

// ---- Le produit scalaire (tresor8) --------------------------------------------------------------
export const VECTEURS = { 1: [2, 1], 2: [1, 1], 3: [2, -1] };
const vecteur = (k) => VECTEURS[k] ?? VECTEURS[1];
export const produitScalaire = ([a, b], [c, d]) => a * c + b * d;
/** L'angle entre deux vecteurs non nuls, en degrés, de 0 à 180. */
export function angle(u, v) {
  const c = produitScalaire(u, v) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.min(1, Math.max(-1, c))) * 180) / Math.PI;
}
export const HAUTEUR_DE_V = 2;   // v = (x ; 2), x de −4 à 4

// ---- L'équation du cercle (tresor9) ------------------------------------------------------------
export const CENTRE = [2, 1], RAYON = 5;
/** (x − a)² + (y − b)², le carré de la distance de M (x ; y) au centre. */
export const carreDeLaDistance = (x, y) => (x - CENTRE[0]) ** 2 + (y - CENTRE[1]) ** 2;
export const X_DU_ROND = [-5, 9];

// ---- Les trois portes (des7) --------------------------------------------------------------------
export const PARTIES_DES_PORTES = 300, CRANS_DES_PORTES = 30;
const GRAINE_DES_PORTES = 1990;
let partiesDesPortes = null;
/** Les 300 parties, toujours les mêmes : où est le trésor, quelle porte on choisit d'abord, laquelle on ouvre. */
export function lesPortes() {
  if (partiesDesPortes !== null) return partiesDesPortes;
  const hasard = suiteAuHasard(GRAINE_DES_PORTES);
  partiesDesPortes = [];
  for (let i = 0; i < PARTIES_DES_PORTES; i++) {
    const tresor = Math.floor(hasard() * 3), choix = Math.floor(hasard() * 3);
    // Le meneur ouvre une porte vide, qui n'est pas celle du joueur (au hasard s'il en a deux).
    const vides = [0, 1, 2].filter((p) => p !== tresor && p !== choix);
    const ouverte = vides[Math.floor(hasard() * vides.length)];
    partiesDesPortes.push({ tresor, choix, ouverte });
  }
  return partiesDesPortes;
}
/** Les parties gagnées sur les n premières, en gardant (strategie 0) ou en changeant (1). */
export function gagneesAuxPortes(n, strategie) {
  return lesPortes().slice(0, n).filter((p) => (strategie === 1 ? p.choix !== p.tresor : p.choix === p.tresor)).length;
}

// ---- Le jeu qui rapporte (des10) ----------------------------------------------------------------
export const MISE = 1, PARTIES_DU_JEU = 1000, CRANS_DU_JEU = 50;
// La graine est CHOISIE (19/12/2026) : parmi les vingt mille premières, une suite où le six sort à peu près
// une fois sur six tout du long (168 sur 1 000, jamais à plus de 0,7 écart-type de n ÷ 6 à partir de cent
// lancers). Une graine prise au hasard, 2026, en donnait 189 : le joueur au lot de 5 € n'y perdait que 55 €,
// et la courbe aurait contredit l'espérance sans rien apprendre. Les fiches le disent : un vrai dé fait parfois pire.
const GRAINE_DU_JEU = 169;
let facesDuJeu = null;
/** Les 1 000 lancers du dé, toujours les mêmes. */
export function lesLancers() {
  if (facesDuJeu === null) { const hasard = suiteAuHasard(GRAINE_DU_JEU); facesDuJeu = Array.from({ length: PARTIES_DU_JEU }, () => 1 + Math.floor(hasard() * 6)); }
  return facesDuJeu;
}
/** Le gain d'une partie : le lot moins la mise si le 6 sort, sinon la mise perdue. */
export const gainDUnePartie = (face, lot) => (face === 6 ? lot - MISE : -MISE);
/** Le gain total des n premières parties. */
export const gainTotal = (n, lot) => lesLancers().slice(0, n).reduce((s, face) => s + gainDUnePartie(face, lot), 0);
/** L'espérance et l'écart-type du gain d'une partie : X vaut lot − 1 avec ⅙, −1 avec ⅚. */
export function loiDuGain(lot) {
  const valeurs = [[lot - MISE, 1 / 6], [-MISE, 5 / 6]];
  const esperance = valeurs.reduce((s, [x, p]) => s + x * p, 0);
  const variance = valeurs.reduce((s, [x, p]) => s + p * (x - esperance) ** 2, 0);
  return { esperance, variance, ecartType: Math.sqrt(variance) };
}

// ---- Les modes, leurs réglages, leurs crans ---------------------------------------------------
const MODES = ["marches", "propre", "racines", "scalaire", "rond", "portes", "gains"];
const REGLAGES = { marches: ["recette", "premier"], propre: ["finesse"], racines: ["couple"], scalaire: ["vecteur"], rond: ["ligne"], portes: ["strategie"], gains: ["lot"] };
const DEFAUTS = {
  marches: { recette: 1, premier: 100 }, propre: { finesse: 1, vraie: 1 }, racines: { couple: 1 }, scalaire: { vecteur: 1 },
  rond: { ligne: 4 }, portes: { strategie: 0 }, gains: { lot: 5, prevue: 1 },
};
const BORNES = { recette: [1, 3], premier: [0, 100], finesse: [1, 10], vraie: [0, 1], couple: [1, 4], vecteur: [1, 3], ligne: [1, 6], strategie: [0, 1], lot: [5, 7], prevue: [0, 1] };
const VALEURS = {
  recette: [1, 2, 3].map((k) => ({ nom: RECETTES[k].nom, valeur: k })),
  premier: [{ nom: "u₀ = 100", valeur: 100 }, { nom: "u₀ = 0", valeur: 0 }, { nom: "u₀ = 6", valeur: 6 }],
  finesse: [{ nom: "pas de 1", valeur: 1 }, { nom: "pas de 0,5", valeur: 2 }, { nom: "pas de 0,1", valeur: 10 }],
  couple: [1, 2, 3, 4].map((k) => ({ nom: "S " + COUPLES[k][0] + ", P " + COUPLES[k][1], valeur: k })),
  vecteur: [1, 2, 3].map((k) => ({ nom: "u = (" + vecteur(k).map((c) => nombre(c)).join(" ; ") + ")", valeur: k })),
  ligne: [{ nom: "y = 4", valeur: 4 }, { nom: "y = 1", valeur: 1 }, { nom: "y = 6", valeur: 6 }],
  strategie: [{ nom: "je garde", valeur: 0 }, { nom: "je change", valeur: 1 }],
  lot: [{ nom: "lot de 5 €", valeur: 5 }, { nom: "lot de 6 €", valeur: 6 }, { nom: "lot de 7 €", valeur: 7 }],
};
const MESURABLES = {
  marches: ["n", "terme", "ecart"], propre: ["x", "hauteur", "exacte", "ecart"], racines: ["x", "autre", "produit", "ecart"],
  scalaire: ["x", "scalaire", "angle"], rond: ["x", "somme", "distance"], portes: ["parties", "gagnees", "frequence"],
  gains: ["parties", "total", "moyenne", "esperance"],
};

function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
// La glissière, en bas, sous le dessin, comme dans le monde de la pente.
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
/** Le nombre de crans du curseur, par mode. */
export function crans(r, mode) {
  if (mode === "marches") return RANGS;
  if (mode === "propre") return CRANS_DE_X;
  if (mode === "racines") return couple(r.couple)[0] * CRANS_PAR_UNITE;
  if (mode === "scalaire") return 8;
  if (mode === "rond") return X_DU_ROND[1] - X_DU_ROND[0];
  if (mode === "portes") return CRANS_DES_PORTES;
  return CRANS_DU_JEU;
}
function ajuster(r, mode, s) { return auCran(s, crans(r, mode)); }
// Le cran k où se tient le curseur.
const cranDe = (r, mode, s) => Math.round(Math.min(1, Math.max(0, s)) * crans(r, mode));
// Un nombre et son signe, entre parenthèses s'il est négatif : « (−1) ».
const facteur = (x) => (x < 0 ? "(" + nombre(x) + ")" : nombre(x));
// Un nombre décimal court : deux chiffres après la virgule, sans zéros inutiles pour un entier.
const court = (x, d = 2) => (Math.abs(x - Math.round(x)) < 1e-9 ? nombre(Math.round(x)) : nombre(x, d));
// Des euros, avec leur signe : « +12 € », « −83 € ».
const euros = (x, d = 0) => (x > 0 ? "+" : "") + nombre(x, d) + " €";

export function mesuresDeLAlgebre(r, mode, s) {
  const k = cranDe(r, mode, s);
  if (mode === "marches") {
    const u = termes(r.recette, r.premier, k), terme = u[k], ecart = Math.abs(terme - POINT_FIXE);
    return { n: k, terme, ecart, termes: u, jauge: null,
      lignes: ["n = " + k, "u" + enIndice(k) + " = " + court(terme), "écart à 6 : " + (ecart > 0 && ecart < 0.0001 ? "moins de 0,0001" : court(ecart, ecart < 0.01 && ecart > 0 ? 4 : 2))] };
  }
  if (mode === "propre") {
    const x = (k * ETENDUE) / CRANS_DE_X, { hauteur, pente } = pasAPas(x, r.finesse), exacte = Math.exp(x);
    return { x, hauteur, pente, exacte, ecart: Math.abs(exacte - hauteur), jauge: null,
      lignes: ["x = " + nombre(x, 1), "hauteur tracée : " + nombre(hauteur, 2), "eˣ calculé : " + nombre(exacte, 2)] };
  }
  if (mode === "racines") {
    const [S, P] = couple(r.couple), x = k / CRANS_PAR_UNITE, autre = S - x, produit = x * autre, { delta } = deuxNombres(S, P);
    return { x, autre, produit, ecart: Math.abs(produit - P), S, P, delta, jauge: null,
      lignes: [court(x) + " et " + court(autre), "produit : " + court(produit) + (Math.abs(produit - P) < 1e-9 ? " = " : " ≠ ") + P,
        "Δ = " + S + "² − 4 × " + P + " = " + nombre(delta)] };
  }
  if (mode === "scalaire") {
    const u = vecteur(r.vecteur), x = k - 4, v = [x, HAUTEUR_DE_V], scalaire = produitScalaire(u, v), a = angle(u, v);
    return { x, u, v, scalaire, angle: a, jauge: null,
      lignes: ["v = (" + nombre(x) + " ; " + HAUTEUR_DE_V + ")", "u · v = " + facteur(u[0]) + " × " + facteur(x) + " + " + facteur(u[1]) + " × " + HAUTEUR_DE_V + " = " + nombre(scalaire),
        "angle : " + nombre(a) + "°" + (scalaire === 0 ? ", droit" : "")] };
  }
  if (mode === "rond") {
    const x = X_DU_ROND[0] + k, y = r.ligne, somme = carreDeLaDistance(x, y), dx = x - CENTRE[0], dy = y - CENTRE[1];
    const ou = somme === RAYON * RAYON ? "= 25 : sur le cercle" : somme < RAYON * RAYON ? "< 25 : dedans" : "> 25 : dehors";
    return { x, y, somme, distance: Math.sqrt(somme), jauge: null,
      lignes: ["M (" + nombre(x) + " ; " + y + ")", facteur(dx) + "² + " + facteur(dy) + "² = " + nombre(somme), ou] };
  }
  if (mode === "portes") {
    const parties = k * (PARTIES_DES_PORTES / CRANS_DES_PORTES), gagnees = gagneesAuxPortes(parties, r.strategie), frequence = parties > 0 ? gagnees / parties : 0;
    return { parties, gagnees, frequence, jauge: null,
      lignes: [nombre(parties) + (parties > 1 ? " parties, " : " partie, ") + (r.strategie === 1 ? "je change" : "je garde"), "gagnées : " + nombre(gagnees),
        parties > 0 ? "fréquence : " + nombre(frequence, 2) : "fréquence : pas encore"] };
  }
  const parties = k * (PARTIES_DU_JEU / CRANS_DU_JEU), total = gainTotal(parties, r.lot), moyenne = parties > 0 ? total / parties : 0, loi = loiDuGain(r.lot);
  return { parties, total, moyenne, esperance: loi.esperance, ecartType: loi.ecartType, jauge: null,
    lignes: [nombre(parties) + (parties > 1 ? " parties, " : " partie, ") + "ton gain : " + euros(total),
      "par partie : " + (parties > 0 ? euros(moyenne, 2) : "pas encore"),
      ...(r.prevue === 0 ? [] : ["espérance : " + euros(loi.esperance, 2) + ", σ ≈ " + nombre(loi.ecartType, 2) + " €"])] };
}

// ---- Le dessin --------------------------------------------------------------------------------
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
// Une ligne brisée par ses points [[x, y], …], dans le cadre du repère.
function ligne(ctx, R, points, teinte, epaisseur = 2.5, pointilles = null) {
  if (points.length < 2) return;
  const { cadre } = R;
  ctx.save(); ctx.beginPath(); ctx.rect(cadre.x, cadre.y, cadre.l, cadre.h); ctx.clip();
  ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineJoin = "round"; if (pointilles) ctx.setLineDash(pointilles);
  ctx.beginPath(); points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(R.X(x), R.Y(y)) : ctx.lineTo(R.X(x), R.Y(y)))); ctx.stroke(); ctx.restore();
}
function point(ctx, x, y, teinte, plein = true, r = 4.5) {
  ctx.save(); ctx.fillStyle = plein ? teinte : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
}
const dansLeCadre = (R, x, y) => R.X(x) >= R.cadre.x - 0.5 && R.X(x) <= R.cadre.x + R.cadre.l + 0.5 && R.Y(y) >= R.cadre.y - 0.5 && R.Y(y) <= R.cadre.y + R.cadre.h + 0.5;
// Une flèche de (x1, y1) à (x2, y2), en pixels.
function fleche(ctx, x1, y1, x2, y2, teinte, epaisseur = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), t = 10, l = 5.5;
  ctx.save(); ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - t * Math.cos(a), y2 - t * Math.sin(a)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - t * Math.cos(a) - l * Math.sin(a), y2 - t * Math.sin(a) + l * Math.cos(a));
  ctx.lineTo(x2 - t * Math.cos(a) + l * Math.sin(a), y2 - t * Math.sin(a) - l * Math.cos(a)); ctx.closePath(); ctx.fill(); ctx.restore();
}
// Un quadrillage léger, carreau par carreau, de (x0 ; y0) à (x1 ; y1) dans le repère R.
function quadrillage(ctx, R, x0, x1, y0, y1) {
  ctx.save(); ctx.strokeStyle = "#e4e0d6"; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = x0; x <= x1; x++) { ctx.moveTo(R.X(x), R.Y(y0)); ctx.lineTo(R.X(x), R.Y(y1)); }
  for (let y = y0; y <= y1; y++) { ctx.moveTo(R.X(x0), R.Y(y)); ctx.lineTo(R.X(x1), R.Y(y)); }
  ctx.stroke(); ctx.restore();
}
// Une ligne horizontale en pointillés violets, la valeur de la règle, et son étiquette à gauche.
function repereViolet(ctx, R, y, texte) {
  ligne(ctx, R, [[R.xmin, y], [R.xmax, y]], VIOLET, 1.5, [5, 4]);
  if (texte) texteAuHalo(ctx, texte, R.cadre.x - 4, R.Y(y) + 4, { taille: 10, alignement: "right", teinte: VIOLET, gras: true });
}

function dessinerLesMarches(ctx, m, o) {
  // Les termes de −50 à 110 : ceux qui sortent sont coupés au bord, et le dessin le dit.
  const R = repere({ x: 34, y: 66, l: 266, h: 158 }, 0, RANGS, -50, 110);
  axes(ctx, R); repereViolet(ctx, R, POINT_FIXE, "6");
  const u = m.termes, marches = [];
  for (let i = 0; i < u.length; i++) { marches.push([i, u[i]]); if (i < u.length - 1) marches.push([i + 1, u[i]]); }
  ligne(ctx, R, marches, ENCRE_DOUCE, 1.5);
  let dehors = false;
  u.forEach((t, i) => { if (dansLeCadre(R, i, t)) point(ctx, R.X(i), R.Y(t), i === m.n ? o.accent : "#ffffff", true, i === m.n ? 5 : 3.5); else dehors = true; });
  texteAuHalo(ctx, (RECETTES[o.r.recette] ?? RECETTES[1]).ecrite, 12, 18, { taille: 12, alignement: "left", gras: true });
  if (dehors) texteAuHalo(ctx, "des marches sortent du cadre", 168, 236, { taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "100", 30, R.Y(100) + 4, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
}

function dessinerLaCourbePropre(ctx, m, o) {
  const R = repere({ x: 40, y: 66, l: 250, h: 160 }, 0, ETENDUE, 0, 8);
  axes(ctx, R);
  if (o.r.vraie === 1) ligne(ctx, R, Array.from({ length: 41 }, (_, i) => { const x = (ETENDUE * i) / 40; return [x, Math.exp(x)]; }), "#b9b2a3", 2, [4, 4]);
  // Le tracé pas à pas, de 0 jusqu'au curseur, et ses nœuds.
  const n = o.r.finesse, h = 1 / n, trace = [[0, 1]];
  for (let k = 1; k * h <= m.x + 1e-9; k++) trace.push([k * h, (1 + h) ** k]);
  if (trace.at(-1)[0] < m.x - 1e-9) trace.push([m.x, m.hauteur]);
  ligne(ctx, R, trace, o.accent, 3);
  if (n <= 2) trace.forEach(([x, y]) => { if (Math.abs(x - m.x) > 1e-9) point(ctx, R.X(x), R.Y(y), "#ffffff", true, 3); });
  // La pente au curseur : le segment de pente « hauteur », un peu devant.
  const dx = 0.25;
  ligne(ctx, R, [[m.x, m.hauteur], [m.x + dx, m.hauteur + dx * m.pente]], VIOLET, 1.8, [4, 3]);
  point(ctx, R.X(m.x), R.Y(m.hauteur), o.accent);
  texteAuHalo(ctx, "pente = hauteur", 12, 18, { taille: 12, alignement: "left", gras: true });
  texteAuHalo(ctx, "départ : 1", 12, 35, { taille: 11, alignement: "left" });
  texteAuHalo(ctx, "1", 36, R.Y(1) + 4, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "1", R.X(1), R.cadre.y + R.cadre.h + 13, { taille: 10, teinte: ENCRE_DOUCE });
}

function dessinerLesRacines(ctx, m, o) {
  const { S, P } = m, k = 116 / S;
  // Le rectangle de côtés x et S − x : son aire est le produit.
  const l = m.x * k, h = m.autre * k, x0 = 16, y0 = 70 + (116 - h);
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillRect(x0, y0, l, h); ctx.strokeRect(x0, y0, l, h);
  ctx.fillStyle = o.accent; ctx.globalAlpha = 0.18; ctx.fillRect(x0, y0, l, h); ctx.restore();
  if (l > 24) texteAuHalo(ctx, court(m.x), x0 + l / 2, 202, { taille: 10, teinte: ENCRE_DOUCE });
  if (h > 16) texteAuHalo(ctx, court(m.autre), x0 + l + 4, y0 + h / 2 + 4, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  // La courbe du produit x (S − x), la droite y = P.
  const max = Math.max((S * S) / 4, P) * 1.15, R = repere({ x: 176, y: 70, l: 128, h: 140 }, 0, S, 0, max);
  axes(ctx, R);
  ligne(ctx, R, Array.from({ length: 41 }, (_, i) => { const x = (S * i) / 40; return [x, x * (S - x)]; }), ENCRE, 2.2);
  repereViolet(ctx, R, P, String(P));
  point(ctx, R.X(m.x), R.Y(m.produit), o.accent, m.ecart < 1e-9);
  texteAuHalo(ctx, "somme " + S + ", produit " + P, 12, 18, { taille: 12, alignement: "left", gras: true });
  texteAuHalo(ctx, "x (S − x)", R.cadre.x + 4, 64, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
}

// Le quadrillage du produit scalaire : x de −5 à 5, y de −3 à 4, 20 pixels le carreau.
const GRILLE_SCALAIRE = repere({ x: 60, y: 68, l: 200, h: 140 }, -5, 5, -3, 4);
function dessinerLeScalaire(ctx, m, o) {
  const R = GRILLE_SCALAIRE, [a, b] = m.u, [x, y] = m.v;
  quadrillage(ctx, R, -5, 5, -3, 4); axes(ctx, R);
  // L'ombre de v sur la droite de u : le projeté de la pointe de v, et le pointillé qui y descend.
  const t = m.scalaire / (a * a + b * b), px = t * a, py = t * b;
  ligne(ctx, R, [[-5 * a, -5 * b], [5 * a, 5 * b]], "#cfc9bc", 1.2, [3, 4]);
  ligne(ctx, R, [[x, y], [px, py]], VIOLET, 1.5, [4, 3]);
  ligne(ctx, R, [[0, 0], [px, py]], m.scalaire >= 0 ? o.accent : "#b9b2a3", 6);
  fleche(ctx, R.X(0), R.Y(0), R.X(a), R.Y(b), o.accent);
  fleche(ctx, R.X(0), R.Y(0), R.X(x), R.Y(y), ENCRE);
  if (m.scalaire === 0) {
    // L'équerre : le petit carré de l'angle droit.
    const e = 0.35, ua = [a / Math.hypot(a, b), b / Math.hypot(a, b)], va = [x / Math.hypot(x, y), y / Math.hypot(x, y)];
    ligne(ctx, R, [[e * ua[0], e * ua[1]], [e * (ua[0] + va[0]), e * (ua[1] + va[1])], [e * va[0], e * va[1]]], ENCRE, 1.5);
  }
  texteAuHalo(ctx, "u", R.X(a) + 8, R.Y(b) + 4, { taille: 12, alignement: "left", gras: true, teinte: o.accent });
  texteAuHalo(ctx, "v", R.X(x) + (x < 0 ? -8 : 8), R.Y(y) - 4, { taille: 12, alignement: x < 0 ? "right" : "left", gras: true });
}

// Le quadrillage du cercle : x de −5 à 9, y de −4 à 7, 14 pixels le carreau.
const GRILLE_DU_ROND = repere({ x: 62, y: 66, l: 196, h: 154 }, -5, 9, -4, 7);
function dessinerLeRond(ctx, m, o) {
  const R = GRILLE_DU_ROND, [a, b] = CENTRE, px = R.X(1) - R.X(0);
  quadrillage(ctx, R, -5, 9, -4, 7); axes(ctx, R);
  ligne(ctx, R, [[-5, m.y], [9, m.y]], "#cfc9bc", 1.5, [3, 4]);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(R.X(a), R.Y(b), RAYON * px, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
  // Le triangle de Pythagore : de Ω, x − 2 à l'horizontale, y − 1 à la verticale, puis ΩM.
  ligne(ctx, R, [[a, b], [m.x, b], [m.x, m.y]], VIOLET, 1.5, [4, 3]);
  ligne(ctx, R, [[a, b], [m.x, m.y]], o.accent, 2.5);
  point(ctx, R.X(a), R.Y(b), ENCRE, true, 3.5);
  point(ctx, R.X(m.x), R.Y(m.y), o.accent, m.somme === RAYON * RAYON);
  texteAuHalo(ctx, "Ω", R.X(a) - 6, R.Y(b) + 14, { taille: 11, gras: true });
  texteAuHalo(ctx, "M", R.X(m.x) + (m.x < a ? -8 : 8), R.Y(m.y) - 7, { taille: 11, gras: true, alignement: m.x < a ? "right" : "left" });
  texteAuHalo(ctx, "centre (2 ; 1), rayon 5", 12, 18, { taille: 12, alignement: "left", gras: true });
}

function dessinerLesPortes(ctx, m, o) {
  // La dernière partie jouée : les trois portes, la porte choisie, celle que le meneur ouvre.
  // Partie finie, tout est ouvert : le trésor en jaune, les portes vides en gris ; la porte que le joueur
  // garde à la fin est entourée, la porte vide que le meneur a ouverte est barrée.
  const derniere = m.parties > 0 ? lesPortes()[m.parties - 1] : null;
  const finale = derniere === null ? null : o.r.strategie === 1 ? [0, 1, 2].find((q) => q !== derniere.choix && q !== derniere.ouverte) : derniere.choix;
  for (let p = 0; p < 3; p++) {
    const x = 14 + p * 34, y = 66;
    ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = ENCRE;
    ctx.fillStyle = derniere === null ? "#ffffff" : p === derniere.tresor ? "#f2c14e" : "#e4e0d6";
    ctx.fillRect(x, y, 26, 40); ctx.strokeRect(x, y, 26, 40);
    if (derniere !== null && p === derniere.ouverte) { ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 6, y + 12); ctx.lineTo(x + 20, y + 28); ctx.moveTo(x + 20, y + 12); ctx.lineTo(x + 6, y + 28); ctx.stroke(); }
    ctx.restore();
    if (p === finale) { ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 3; ctx.strokeRect(x - 3, y - 3, 32, 46); ctx.restore(); }
  }
  texteAuHalo(ctx, derniere === null ? "trois portes fermées" : "dernière partie", 12, 122, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  // La fréquence des parties gagnées, partie après partie, et les deux repères ⅓ et ⅔.
  const R = repere({ x: 36, y: 134, l: 262, h: 92 }, 0, PARTIES_DES_PORTES, 0, 1);
  // Les repères ⅓ et ⅔ seulement une fois la première partie jouée : à l'ouverture, ils souffleraient le pari.
  axes(ctx, R); if (m.parties > 0) { repereViolet(ctx, R, 1 / 3, "⅓"); repereViolet(ctx, R, 2 / 3, "⅔"); }
  const courbe = [];
  for (let n = 5; n <= m.parties; n += 5) courbe.push([n, gagneesAuxPortes(n, o.r.strategie) / n]);
  ligne(ctx, R, courbe, o.accent, 2.5);
  if (m.parties > 0) point(ctx, R.X(m.parties), R.Y(m.frequence), o.accent);
  texteAuHalo(ctx, "fréquence des parties gagnées", 168, 146, { taille: 10, teinte: ENCRE_DOUCE });
}

function dessinerLesGains(ctx, m, o) {
  const R = repere({ x: 44, y: 66, l: 256, h: 160 }, 0, PARTIES_DU_JEU, -260, 260);
  axes(ctx, R);
  // La droite de l'espérance : n parties, n fois l'espérance.
  // (Pas à l'ouverture, « prevue: 0 » : la droite répondrait au pari.)
  if (o.r.prevue !== 0) ligne(ctx, R, [[0, 0], [PARTIES_DU_JEU, PARTIES_DU_JEU * m.esperance]], VIOLET, 1.8, [5, 4]);
  const courbe = [[0, 0]];
  let total = 0;
  const lancers = lesLancers();
  for (let n = 1; n <= m.parties; n++) { total += gainDUnePartie(lancers[n - 1], o.r.lot); if (n % 5 === 0 || n === m.parties) courbe.push([n, total]); }
  ligne(ctx, R, courbe, o.accent, 2.2);
  if (m.parties > 0) point(ctx, R.X(m.parties), R.Y(m.total), o.accent);
  texteAuHalo(ctx, "+250 €", 40, R.Y(250) + 4, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "0", 40, R.Y(0) + 4, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "−250 €", 40, R.Y(-250) + 4, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "mise 1 €, lot " + o.r.lot + " € si 6", 12, 18, { taille: 11, alignement: "left", gras: true });
}

const NOMS_DU_CURSEUR = { marches: "le rang n", propre: "l'abscisse x", racines: "le premier nombre", scalaire: "la pointe de v", rond: "le point M", portes: "les parties", gains: "les parties" };
export function dessinerLAlgebre(ctx, g, m, o) {
  ({ marches: dessinerLesMarches, propre: dessinerLaCourbePropre, racines: dessinerLesRacines, scalaire: dessinerLeScalaire, rond: dessinerLeRond, portes: dessinerLesPortes, gains: dessinerLesGains })[o.mode](ctx, m, o);
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? NOMS_DU_CURSEUR[o.mode], 40, 240, { taille: 11, alignement: "left" });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

// Les paquets, un par monde qui les reçoit (brancherLesModes, commun.js).
const paquet = (modes) => ({
  modes,
  reglages: Object.fromEntries(modes.map((mode) => [mode, REGLAGES[mode]])),
  defauts: Object.fromEntries(modes.map((mode) => [mode, DEFAUTS[mode]])),
  bornes: Object.fromEntries(Object.entries(BORNES).filter(([cle]) => modes.some((mode) => REGLAGES[mode].includes(cle) || cle in DEFAUTS[mode]))),
  valeurs: Object.fromEntries(Object.entries(VALEURS).filter(([cle]) => modes.some((mode) => REGLAGES[mode].includes(cle)))),
  mesurables: Object.fromEntries(modes.map((mode) => [mode, MESURABLES[mode]])),
  regler, mesures: mesuresDeLAlgebre, geometrie, ajuster, dessiner: dessinerLAlgebre,
});
export const MODES_DE_LA_PREMIERE = MODES;
export const PAQUET_DES_REELS = paquet(["marches"]);
export const PAQUET_DE_LA_PENTE = paquet(["propre"]);
export const PAQUET_DE_LA_BALANCE = paquet(["racines"]);
export const PAQUET_DU_REPERE = paquet(["scalaire", "rond"]);
export const PAQUET_DU_HASARD = paquet(["portes", "gains"]);

/** Où poser le curseur d'une fiche pour qu'il parte au cran « cran » : { x, y } dans la vue (les fiches, contenus/*.js). */
export function departDuCurseurDeLAlgebre(donnee, cran = 0) {
  const r = regler(donnee), n = crans(r, donnee.mode);
  return { x: Math.round(40 + (240 * Math.min(n, Math.max(0, cran))) / n), y: 256 };
}
