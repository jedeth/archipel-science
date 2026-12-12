/*
  LE MONDE DU HASARD (9 décembre 2026, pour « Les dés » et « Le sondage », au lycée)
  ==================================================================================
  Le cinquième monde du lycée. Il porte deux étapes de seconde : des11 (« Ou bien, et aussi »)
  et sondage9 (« Cent pièces, cent résultats »). Un monde sans moteur, comme les autres mondes
  à curseur : le premier corps est un CURSEUR qu'on traîne sur une glissière, le compteur écrit
  en haut à droite, le dessin montre. Deux modes :

    evenements   (des11)    : les six faces d'un dé, et deux événements qui se chevauchent,
                   A « pair » et B « plus de 4 ». Le curseur choisit une face ; lâchée, elle est
                   RANGÉE dans sa zone du dessin. Le réglage colore un événement : A ∪ B, A ∩ B,
                   le contraire de A, ou ni A ni B. Toutes les faces rangées, le compteur donne
                   la probabilité : 4/6 pour A ∪ B, et pas 3/6 + 2/6 ;
    echantillons (sondage9) : quarante échantillons d'une pièce (ou d'un dé), tous de la même
                   taille n, choisie au curseur de 10 à 10 000. Chaque échantillon est un point,
                   à la place de sa fréquence de faces. La fourchette p ± 1/√n en contient
                   presque tous ; elle se resserre quand n grandit : cent fois plus de lancers,
                   dix fois moins d'écart.

  Les lancers sont tirés par suiteAuHasard (commun.js) : la même série redonne toujours les
  mêmes points, et le réglage « série » relance tout, comme un voisin qui refait l'expérience.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo, suiteAuHasard } from "./commun.js";
import { ecrire, glissiere } from "./fonctions.js";

const MODES = ["evenements", "echantillons"];
const REGLAGES = { evenements: ["evenement"], echantillons: ["proportion", "serie"] };
const DEFAUTS = { evenements: { evenement: 1 }, echantillons: { proportion: 1, serie: 1 } };
const BORNES = { evenement: [1, 4], proportion: [1, 2], serie: [1, 3] };
// Les noms d'une valeur de réglage tiennent en 14 signes (le contrôleur de l'atelier le vérifie).
const VALEURS = {
  evenement: [{ nom: "A ∪ B", valeur: 1 }, { nom: "A ∩ B", valeur: 2 }, { nom: "contraire de A", valeur: 3 }, { nom: "ni A ni B", valeur: 4 }],
  proportion: [{ nom: "pièce : face", valeur: 1 }, { nom: "dé : le six", valeur: 2 }],
  serie: [{ nom: "1re série", valeur: 1 }, { nom: "2e série", valeur: 2 }, { nom: "3e série", valeur: 3 }],
};
// Ce qu'un objectif de fiche peut exiger, mode par mode.
const MESURABLES = { evenements: ["x", "dans", "ranges", "trouves"], echantillons: ["x", "dedans", "demi"] };

// ---- Les faces et les événements (des11) ----------------------------------------------------
// A : la face est paire ; B : elle est plus grande que 4.
export const dansA = (face) => face % 2 === 0;
export const dansB = (face) => face > 4;
/**
 * La zone d'une face : 1 dans A seulement, 2 dans les deux, 3 dans B seulement, 4 dans aucun.
 * Reçoit : face, de 1 à 6.  Renvoie : 1, 2, 3 ou 4.
 */
export function zoneDeLaFace(face) {
  const a = dansA(face), b = dansB(face);
  return a && b ? 2 : a ? 1 : b ? 3 : 4;
}
/**
 * Dit si une face réalise l'événement choisi par le réglage.
 * Reçoit : choix, de 1 à 4 ; face.  Renvoie : true ou false.
 */
export function realise(choix, face) {
  const zone = zoneDeLaFace(face);
  if (choix === 1) return zone !== 4;                  // A ∪ B : A, ou B, ou les deux
  if (choix === 2) return zone === 2;                  // A ∩ B : A et B à la fois
  if (choix === 3) return !dansA(face);                // le contraire de A : tout ce qui n'est pas A
  return zone === 4;                                   // ni A ni B : le contraire de A ∪ B
}
// Le nom court de chaque événement, pour écrire sa probabilité : P(A ∪ B), P(Ā)…
const NOMS = ["", "A ∪ B", "A ∩ B", "Ā", "ni A ni B"];

// ---- Les échantillons (sondage9) ------------------------------------------------------------
// Les tailles d'échantillon que propose le curseur, et les deux proportions : la pièce qui tombe
// sur face une fois sur deux, le dé qui donne six une fois sur six.
export const TAILLES = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
export const PROPORTIONS = { 1: { p: 1 / 2, nom: "0,5", quoi: "faces" }, 2: { p: 1 / 6, nom: "1/6", quoi: "six" } };
export const NOMBRE_D_ECHANTILLONS = 40;
// Les échantillons déjà tirés, gardés pour ne pas refaire 400 000 lancers à chaque image.
const DEJA_TIRES = new Map();
/**
 * Les fréquences des quarante échantillons de taille n : la part des lancers réussis dans chacun.
 * Reçoit : proportion (1 la pièce, 2 le dé) ; serie (1 à 3) ; n, une des TAILLES.
 * Renvoie : un tableau de quarante nombres entre 0 et 1.
 */
export function frequences(proportion, serie, n) {
  const cle = proportion + "/" + serie + "/" + n;
  if (!DEJA_TIRES.has(cle)) {
    // Une graine par série, par proportion et par taille : chaque réglage a ses propres lancers.
    const hasard = suiteAuHasard(1000 * serie + 100 * proportion + TAILLES.indexOf(n)), p = PROPORTIONS[proportion].p, liste = [];
    for (let e = 0; e < NOMBRE_D_ECHANTILLONS; e++) {
      let reussis = 0;
      for (let i = 0; i < n; i++) if (hasard() < p) reussis++;   // un lancer réussit une fois sur 1/p
      liste.push(reussis / n);
    }
    DEJA_TIRES.set(cle, liste);
  }
  return DEJA_TIRES.get(cle);
}

// ---- La fenêtre, le curseur et ses crans --------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
// Le curseur parcourt des RANGS : les faces 1 à 6, ou le rang d'une taille dans TAILLES (0 à 9).
export function fenetre(r, mode) {
  return mode === "evenements" ? { de: 1, a: 6, pas: 1 } : { de: 0, a: TAILLES.length - 1, pas: 1 };
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
// La valeur du curseur : la face, ou la taille d'échantillon n (pas son rang).
export function valeurDuCurseur(r, mode, s) {
  const e = fenetre(r, mode), rang = e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
  return mode === "evenements" ? rang : TAILLES[rang];
}
export const sDeLaValeur = (r, mode, v) => {
  const e = fenetre(r, mode), rang = mode === "evenements" ? v : TAILLES.indexOf(v);
  return (rang - e.de) / (e.a - e.de);
};
function geometrie() { return { depart: { x: 40, y: 252 }, fin: { x: 280, y: 252 } }; }
function ajuster(r, mode, s) { return auCran(s, crans(fenetre(r, mode))); }
/**
 * Où poser le curseur dans une fiche : le point de la glissière qui montre la valeur voulue.
 * Reçoit : donnee ({ mode, … }) ; valeur (une face, ou une taille d'échantillon).  Renvoie : { x, y }.
 */
export function departDuCurseur(donnee, valeur) {
  const r = regler(donnee), g = geometrie(), s = Math.min(1, Math.max(0, sDeLaValeur(r, donnee.mode, valeur)));
  return { x: Math.round((g.depart.x + s * (g.fin.x - g.depart.x)) * 100) / 100, y: g.depart.y };
}

// Les faces lâchées, gardées par l'état ({ face : sa zone }), rangées.
const rangeesDe = (etat) => Object.entries(etat?.vus ?? {}).map(([f, z]) => [Number(f), z]).sort((a, b) => a[0] - b[0]);
const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");

// ---- Les mesures ------------------------------------------------------------------------
function mesures(r, mode, s, etat = {}) {
  const v = valeurDuCurseur(r, mode, s);
  if (mode === "evenements") {
    const zone = zoneDeLaFace(v), dans = realise(r.evenement, v) ? 1 : 0, rangees = rangeesDe(etat);
    const trouves = rangees.filter(([f]) => realise(r.evenement, f)).length, oui = (x) => (x ? "oui" : "non");
    const nom = NOMS[r.evenement];
    const bilan = rangees.length === 6 ? pluriel(trouves, "face") + " sur 6 : P(" + nom + ") = " + trouves + "/6" : pluriel(rangees.length, "face") + " rangée" + (rangees.length > 1 ? "s" : "") + ", " + trouves + " dans " + nom;
    return { x: v, zone, dans, ranges: rangees.length, trouves, garde: zone, lignes: ["face " + v + " : pair " + oui(dansA(v)) + ", plus de 4 " + oui(dansB(v)), (dans ? "dans " : "hors de ") + nom, bilan] };
  }
  const P = PROPORTIONS[r.proportion], liste = frequences(r.proportion, r.serie, v), demi = 1 / Math.sqrt(v);
  // Dans la fourchette : à 1/√n de p au plus (un millionième de marge pour les arrondis).
  const dedans = liste.filter((f) => Math.abs(f - P.p) <= demi + 1e-9).length;
  // 1/√n à trois décimales : à deux, 1/√2 000 ≈ 0,022 s'écrirait 0,02, et l'enfant croirait
  // la fourchette assez serrée pour le défi « à 0,02 près au plus », qui la refuse.
  return { x: v, dedans, demi, lignes: [NOMBRE_D_ECHANTILLONS + " échantillons de " + nombre(v) + " lancers", "fourchette " + P.nom + " ± " + ecrire(demi, 3), dedans + " sur " + NOMBRE_D_ECHANTILLONS + " dans la fourchette"] };
}

// ---- Ce qui vit entre deux images : les faces rangées -------------------------------------
// Une face n'est rangée qu'au LÂCHER du curseur, après l'avoir touché (comme dans la logique).
function etatDeDepart() { return { vus: {}, touche: false }; }
function avancer(etat, dt, { m, mode, tenu }) {
  if (mode !== "evenements") return;
  if (tenu) { etat.touche = true; return; }
  if (etat.touche) etat.vus[m.x] = m.garde;
}

// ---- Une glissière à crans nommés -------------------------------------------------------
/**
 * Dessine une glissière de « nombre » crans réguliers, avec un nom sous quelques-uns d'entre eux
 * (les tailles d'échantillon : 10, 100, 1 000, 10 000), et le bouton du curseur.
 * Reçoit : ctx ; g ({ depart, fin }) ; s, la place du curseur (0 à 1) ; accent ; nombre, les crans ;
 *          noms, une liste de [rang, texte].
 */
export function glissiereNommee(ctx, g, s, accent, nombreDeCrans, noms) {
  const { depart: p, fin: q } = g, X = (rang) => p.x + (rang / nombreDeCrans) * (q.x - p.x);
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (let k = 0; k <= nombreDeCrans; k++) { ctx.beginPath(); ctx.moveTo(X(k), p.y + 7); ctx.lineTo(X(k), p.y + 12); ctx.stroke(); }
  for (const [rang, texte] of noms) ctx.fillText(texte, X(rang), p.y + 23);
  const x = p.x + s * (q.x - p.x);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, p.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---- Le dessin des événements -------------------------------------------------------------
// Le cadre de l'univers (les six faces) et les deux ronds, A à gauche, B à droite (comme les
// ensembles du monde de la logique), et la place de chaque face dans sa zone.
export const VENN = { gauche: 12, droite: 308, haut: 66, bas: 228, A: { x: 122, y: 148 }, B: { x: 198, y: 148 }, rayon: 66 };
export const PLACES = { 1: { x: 36, y: 104 }, 3: { x: 36, y: 196 }, 2: { x: 96, y: 124 }, 4: { x: 96, y: 172 }, 6: { x: 160, y: 148 }, 5: { x: 228, y: 148 } };
// Les points d'une face de dé, sur une grille de 3 × 3 (0, 1, 2 en largeur et en hauteur).
const POINTS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
function de(ctx, face, { x, y }, fond, encre, epais) {
  ctx.save();
  ctx.fillStyle = fond; ctx.strokeStyle = ENCRE; ctx.lineWidth = epais ? 2.5 : 1.3;
  ctx.beginPath(); ctx.roundRect(x - 12, y - 12, 24, 24, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = encre;
  for (const [i, j] of POINTS[face]) { ctx.beginPath(); ctx.arc(x - 6.5 + 6.5 * i, y - 6.5 + 6.5 * j, 2.2, 0, 2 * Math.PI); ctx.fill(); }
  ctx.restore();
}
// Colore l'événement choisi, d'un voile de la couleur de l'île ; ce qui n'en fait pas partie est
// repeint en blanc (A, pour le contraire de A ; les deux ronds, pour ni A ni B).
function colorer(ctx, choix, teinte) {
  const V = VENN, rond = (c) => ctx.arc(c.x, c.y, V.rayon, 0, 2 * Math.PI);
  ctx.save(); ctx.fillStyle = teinte; ctx.globalAlpha = 0.22;
  if (choix === 1) { ctx.beginPath(); rond(V.A); ctx.moveTo(V.B.x + V.rayon, V.B.y); rond(V.B); ctx.fill(); }
  else if (choix === 2) { ctx.beginPath(); rond(V.A); ctx.clip(); ctx.beginPath(); rond(V.B); ctx.fill(); }
  else {
    ctx.beginPath(); ctx.roundRect(V.gauche, V.haut, V.droite - V.gauche, V.bas - V.haut, 8); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff"; ctx.beginPath(); rond(V.A);
    if (choix === 4) { ctx.moveTo(V.B.x + V.rayon, V.B.y); rond(V.B); }
    ctx.fill();
  }
  ctx.restore();
}
function dessinerLesEvenements(ctx, g, m, o) {
  const V = VENN;
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(V.gauche, V.haut, V.droite - V.gauche, V.bas - V.haut, 8); ctx.fill(); ctx.stroke(); ctx.restore();
  colorer(ctx, o.r.evenement, o.accent);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  for (const c of [V.A, V.B]) { ctx.beginPath(); ctx.arc(c.x, c.y, V.rayon, 0, 2 * Math.PI); ctx.stroke(); }
  ctx.restore();
  texteAuHalo(ctx, "A : pair", V.A.x - 40, V.haut + 14, { gras: true, taille: 11 });
  texteAuHalo(ctx, "B : plus de 4", V.B.x + 40, V.haut + 14, { gras: true, taille: 11 });
  texteAuHalo(ctx, "les six faces", V.gauche + 6, V.bas - 6, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  // Les faces rangées, puis celle du curseur, de la couleur de l'île.
  for (const [face] of rangeesDe(o.etat)) if (face !== m.x) de(ctx, face, PLACES[face], realise(o.r.evenement, face) ? "#ffffff" : "#f6f3ec", ENCRE, false);
  de(ctx, m.x, PLACES[m.x], o.accent, "#ffffff", true);
  glissiere(ctx, g, o.s, o.accent, fenetre(o.r, "evenements"), { etiquettes: true });
}

// ---- Le dessin des échantillons -----------------------------------------------------------
const AXE = { gauche: 30, droite: 290, y: 200, haut: 78 };
const xDeLaFrequence = (f) => AXE.gauche + f * (AXE.droite - AXE.gauche);
function dessinerLesEchantillons(ctx, g, m, o) {
  const P = PROPORTIONS[o.r.proportion], liste = frequences(o.r.proportion, o.r.serie, m.x);
  // La fourchette p ± 1/√n, coupée à [0 ; 1], et ses deux bords écrits en haut.
  const bas = Math.max(0, P.p - m.demi), haut = Math.min(1, P.p + m.demi);
  ctx.save(); ctx.fillStyle = o.accent; ctx.globalAlpha = 0.18;
  ctx.fillRect(xDeLaFrequence(bas), AXE.haut, xDeLaFrequence(haut) - xDeLaFrequence(bas), AXE.y - AXE.haut); ctx.restore();
  for (const [bord, alignement] of [[P.p - m.demi, "right"], [P.p + m.demi, "left"]]) {
    if (bord <= 0 || bord >= 1) continue;
    texteAuHalo(ctx, ecrire(bord, 3), xDeLaFrequence(bord) + (alignement === "left" ? 2 : -2), AXE.haut + 10, { taille: 10, alignement, teinte: ENCRE_DOUCE });
  }
  // L'axe des fréquences, de 0 à 1, un trait tous les dixièmes.
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(AXE.gauche, AXE.y); ctx.lineTo(AXE.droite, AXE.y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (let k = 0; k <= 10; k++) { ctx.beginPath(); ctx.moveTo(xDeLaFrequence(k / 10), AXE.y); ctx.lineTo(xDeLaFrequence(k / 10), AXE.y + 5); ctx.stroke(); }
  for (const [f, texte] of [[0, "0"], [0.5, "0,5"], [1, "1"]]) ctx.fillText(texte, xDeLaFrequence(f), AXE.y + 16);
  // La proportion p, en pointillés.
  ctx.setLineDash([4, 3]); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(xDeLaFrequence(P.p), AXE.haut); ctx.lineTo(xDeLaFrequence(P.p), AXE.y); ctx.stroke();
  ctx.restore();
  // Les quarante échantillons, un point chacun, empilés quand ils tombent au même endroit (par
  // tranches de 5 pixels) : dans la fourchette, de la couleur de l'île ; dehors, en rouge.
  const tranches = liste.map((f) => Math.round(xDeLaFrequence(f) / 5));
  // La plus haute pile doit tenir sous les bords de la fourchette écrits en haut : quand les
  // lancers sont nombreux, presque tous les points tombent dans une ou deux tranches. On serre
  // alors les points (le pas entre deux étages, et leur taille) : le nuage devient un trait.
  const plusHaute = Math.max(...tranches.map((t) => tranches.filter((u) => u === t).length));
  const pas = Math.min(7, (AXE.y - 6 - (AXE.haut + 20)) / Math.max(1, plusHaute - 1)), rayon = Math.min(3, pas * 0.45);
  const piles = new Map();
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = rayon < 2.5 ? 0.5 : 1;
  for (const f of [...liste].sort((a, b) => a - b)) {
    const tranche = Math.round(xDeLaFrequence(f) / 5), hauteur = piles.get(tranche) ?? 0;
    piles.set(tranche, hauteur + 1);
    ctx.fillStyle = Math.abs(f - P.p) <= m.demi + 1e-9 ? o.accent : COULEURS.rouge;
    ctx.beginPath(); ctx.arc(tranche * 5, AXE.y - 6 - pas * hauteur, rayon, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  texteAuHalo(ctx, "fréquence des " + P.quoi + " dans chaque échantillon", 160, AXE.y + 29, { taille: 10, teinte: ENCRE_DOUCE });
  glissiereNommee(ctx, g, o.s, o.accent, TAILLES.length - 1, [[0, "10"], [3, "100"], [6, "1 000"], [9, "10 000"]]);
}

function dessiner(ctx, g, m, o) {
  if (o.mode === "evenements") dessinerLesEvenements(ctx, g, m, o);
  else dessinerLesEchantillons(ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const HASARD = {
  monde: "hasard", nom: "le monde du hasard",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Changer d'événement garde les faces rangées : on range tout une fois, puis on regarde chaque événement.
  regler, mesures, geometrie, ajuster, etatDeDepart, avancer, dessiner,
};
