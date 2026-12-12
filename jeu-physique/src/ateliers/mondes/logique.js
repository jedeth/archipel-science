/*
  LE MONDE DE LA LOGIQUE (8 décembre 2026, pour « Le robot », au lycée)
  =====================================================================
  Le troisième monde du lycée. Il porte deux étapes de seconde de l'île « Le robot » : robot11
  (les ensembles) et robot12 (« pour tout » et « il existe »). Un monde sans moteur : le premier
  corps est un CURSEUR qu'on traîne sur une glissière, le compteur écrit en haut à droite, le
  dessin montre. Deux modes :

    ensembles      (robot11) : une classe de vingt élèves (ou les nombres de 1 à 20) et deux
                     ensembles qui se chevauchent, A et B : le foot et la musique, ou les pairs et
                     les multiples de 3. Le curseur choisit un élève ; lâché, il est RANGÉ dans sa
                     zone du dessin (les ronds de Venn). Le réglage « zone » colore l'intersection,
                     la réunion, ce qui n'est ni dans A ni dans B, ou A privé de B ;
    quantificateurs (robot12) : une phrase sur les nombres, « pour tout » ou « il existe ». Le
                     curseur choisit un nombre ; lâché, il est ESSAYÉ : vert si la phrase marche pour
                     lui, rouge sinon. Un seul rouge démolit un « pour tout » ; un seul vert prouve
                     un « il existe ». Et quarante verts ne prouvent pas un « pour tout » :
                     n² + n + 41 est premier de 0 à 39, pas pour 40.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo } from "./commun.js";
import { glissiere } from "./fonctions.js";

const MODES = ["ensembles", "quantificateurs"];
const REGLAGES = { ensembles: ["univers", "zone"], quantificateurs: ["enonce"] };
const DEFAUTS = { ensembles: { univers: 1, zone: 0 }, quantificateurs: { enonce: 1 } };
const BORNES = { univers: [1, 2], zone: [0, 4], enonce: [1, 3] };
const VALEURS = {
  univers: [{ nom: "la classe", valeur: 1 }, { nom: "les nombres", valeur: 2 }],
  // La zone 0, « aucune », est celle du départ ; le réglage ne propose que les quatre zones à colorer
  // (un réglage a quatre valeurs au plus).
  zone: [{ nom: "A ∩ B", valeur: 1 }, { nom: "A ∪ B", valeur: 2 }, { nom: "ni A ni B", valeur: 3 }, { nom: "A privé de B", valeur: 4 }],
  enonce: [{ nom: "tous les pairs", valeur: 1 }, { nom: "un pair", valeur: 2 }, { nom: "n² + n + 41", valeur: 3 }],
};
const MESURABLES = { ensembles: ["x", "dans", "ranges", "trouves"], quantificateurs: ["x", "vrai", "essayes", "verdict"] };

// ---- Les deux univers (robot11) -----------------------------------------------------------
// La classe : vingt élèves, numérotés de 1 à 20. Douze font du foot, neuf de la musique, cinq
// les deux (2, 4, 9, 14, 19) : 12 + 9 − 5 = 16 font l'un ou l'autre, et quatre ni l'un ni l'autre.
const FOOT = [1, 2, 3, 4, 6, 7, 9, 11, 12, 14, 16, 19], MUSIQUE = [2, 4, 5, 9, 10, 13, 14, 18, 19];
export const UNIVERS = {
  1: { nom: "la classe", A: "le foot", B: "la musique", element: (n) => "élève " + n, dansA: (n) => FOOT.includes(n), dansB: (n) => MUSIQUE.includes(n), oui: ["foot", "musique"] },
  2: { nom: "de 1 à 20", A: "les pairs", B: "multiples de 3", element: (n) => String(n), dansA: (n) => n % 2 === 0, dansB: (n) => n % 3 === 0, oui: ["pair", "multiple de 3"] },
};
/**
 * La zone d'un élément : 1 dans A seulement, 2 dans les deux, 3 dans B seulement, 4 dans aucun.
 * Reçoit : U, un univers ; n.  Renvoie : 1, 2, 3 ou 4.
 */
export function zoneDe(U, n) {
  const a = U.dansA(n), b = U.dansB(n);
  return a && b ? 2 : a ? 1 : b ? 3 : 4;
}
/**
 * Dit si une zone (1 à 4, celle d'un élément) fait partie de l'ensemble choisi par le réglage.
 * Reçoit : choix, de 0 (aucun) à 4 ; zone.  Renvoie : true ou false.
 */
export function dansLEnsemble(choix, zone) {
  if (choix === 1) return zone === 2;                  // A ∩ B : dans les deux
  if (choix === 2) return zone !== 4;                  // A ∪ B : dans l'un, l'autre, ou les deux
  if (choix === 3) return zone === 4;                  // ni A ni B
  if (choix === 4) return zone === 1;                  // A privé de B
  return false;
}
const NOMS_DES_ENSEMBLES = ["", "A ∩ B", "A ∪ B", "ni A ni B", "A privé de B"];

// ---- Les phrases à prouver ou à démolir (robot12) -------------------------------------------
/**
 * Dit si un entier est premier : il a exactement deux diviseurs, 1 et lui-même.
 * Reçoit : n.  Renvoie : true ou false.
 */
export function estPremier(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
// Le plus petit diviseur d'un entier qui n'est pas premier (pour écrire 1 681 = 41 × 41).
const plusPetitDiviseur = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
// Chaque phrase : « tous » ou « existe », son écriture, les nombres qu'elle parcourt [de, a, pas],
// le test d'un nombre, et ce qu'on écrit du nombre essayé.
export const ENONCES = {
  1: {
    quant: "tous", ecrit: "Tous les pairs sont divisibles par 4.", court: "∀ n pair, 4 divise n", fenetre: [2, 40, 2],
    teste: (n) => n % 4 === 0, dit: (n) => (n % 4 === 0 ? n + " = 4 × " + n / 4 : n + " = 4 × " + Math.floor(n / 4) + " + 2 : non"),
  },
  2: {
    quant: "existe", ecrit: "Il existe un pair divisible par 4.", court: "∃ n pair, 4 divise n", fenetre: [2, 40, 2],
    teste: (n) => n % 4 === 0, dit: (n) => (n % 4 === 0 ? n + " = 4 × " + n / 4 : n + " = 4 × " + Math.floor(n / 4) + " + 2 : non"),
  },
  3: {
    quant: "tous", ecrit: "Pour tout entier n, n² + n + 41 est premier.", court: "∀ n, n² + n + 41 premier", fenetre: [0, 45, 1],
    teste: (n) => estPremier(n * n + n + 41),
    dit: (n) => { const v = n * n + n + 41; return n + "² + " + n + " + 41 = " + nombre(v) + (estPremier(v) ? " : premier" : " = " + plusPetitDiviseur(v) + " × " + nombre(v / plusPetitDiviseur(v))); },
  },
};

// ---- La fenêtre, le curseur et ses crans --------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
export function fenetre(r, mode) {
  if (mode === "ensembles") return { de: 1, a: 20, pas: 1 };
  const [de, a, pas] = ENONCES[r.enonce].fenetre;
  return { de, a, pas };
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
export function valeurDuCurseur(r, mode, s) {
  const e = fenetre(r, mode);
  return e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
}
export const sDeLaValeur = (r, mode, v) => { const e = fenetre(r, mode); return (v - e.de) / (e.a - e.de); };
function geometrie() { return { depart: { x: 40, y: 252 }, fin: { x: 280, y: 252 } }; }
function ajuster(r, mode, s) { return auCran(s, crans(fenetre(r, mode))); }
/**
 * Où poser le curseur dans une fiche : le point de la glissière qui montre la valeur voulue.
 * Reçoit : donnee ({ mode, … }) ; valeur.  Renvoie : { x, y }, en pixels.
 */
export function departDuCurseur(donnee, valeur) {
  const r = regler(donnee), g = geometrie();
  const s = Math.min(1, Math.max(0, sDeLaValeur(r, donnee.mode, valeur)));
  return { x: Math.round((g.depart.x + s * (g.fin.x - g.depart.x)) * 100) / 100, y: g.depart.y };
}

// Les essais : les nombres lâchés, gardés par l'état ({ n : ce qu'on en garde }), rangés.
const essaisDe = (etat) => Object.entries(etat?.vus ?? {}).map(([x, v]) => [Number(x), v]).sort((a, b) => a[0] - b[0]);
const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");

// ---- Les mesures ------------------------------------------------------------------------
function mesures(r, mode, s, etat = {}) {
  const n = valeurDuCurseur(r, mode, s);
  if (mode === "ensembles") {
    const U = UNIVERS[r.univers], zone = zoneDe(U, n), dans = dansLEnsemble(r.zone, zone) ? 1 : 0;
    const ranges = essaisDe(etat), trouves = ranges.filter(([, z]) => dansLEnsemble(r.zone, z)).length;
    const [a, b] = U.oui, oui = (x) => (x ? "oui" : "non");
    const ensemble = r.zone === 0 ? (ranges.length === 0 ? "aucun rangé" : pluriel(ranges.length, "rangé")) : NOMS_DES_ENSEMBLES[r.zone] + " : " + (dans ? "dedans" : "dehors") + " · " + trouves + " rangé" + (trouves > 1 ? "s" : "") + " dedans";
    return { x: n, zone, dans, ranges: ranges.length, trouves, garde: zone, jauge: null, lignes: [U.element(n) + " : " + a + " " + oui(U.dansA(n)) + ", " + b + " " + oui(U.dansB(n)), ["", "dans A seulement", "dans A et dans B", "dans B seulement", "ni dans A ni dans B"][zone], ensemble] };
  }
  const E = ENONCES[r.enonce], vrai = E.teste(n) ? 1 : 0, essais = essaisDe(etat);
  const rouges = essais.filter(([, v]) => v === 0).length, verts = essais.length - rouges;
  // Le verdict : −1 démolie, 1 prouvée, 0 pas encore tranchée.
  let verdict = 0, dit;
  // Le premier contre-exemple (ou le premier exemple) trouvé, pour le nommer dans la phrase.
  const premierRouge = essais.find(([, v]) => v === 0)?.[0], premierVert = essais.find(([, v]) => v === 1)?.[0];
  if (E.quant === "tous") { verdict = rouges > 0 ? -1 : 0; dit = rouges > 0 ? "contre-exemple " + premierRouge + " : la phrase est fausse" : verts > 0 ? "vraie pour " + pluriel(verts, "essai") + " : pas une preuve" : "à essayer"; }
  else { verdict = verts > 0 ? 1 : 0; dit = verts > 0 ? "exemple " + premierVert + " : la phrase est vraie" : rouges > 0 ? pluriel(rouges, "essai") + " sans exemple : continue" : "à essayer"; }
  return { x: n, vrai, essayes: essais.length, verdict, garde: vrai, jauge: null, lignes: [E.court, E.dit(n), dit] };
}

// ---- Ce qui vit entre deux images : les essais -------------------------------------------
// Un élève n'est rangé, un nombre n'est essayé, qu'au LÂCHER du curseur, après l'avoir touché.
function etatDeDepart() { return { vus: {}, touche: false }; }
function avancer(etat, dt, { m, tenu }) {
  if (tenu) { etat.touche = true; return; }
  if (etat.touche) etat.vus[m.x] = m.garde;
}

// ---- Le dessin des ensembles ----------------------------------------------------------------
// Le cadre de l'univers et les deux ronds, A à gauche, B à droite.
export const VENN = { gauche: 12, droite: 308, haut: 66, bas: 228, A: { x: 122, y: 148 }, B: { x: 198, y: 148 }, rayon: 66 };
const JETON = 9;
// Les places possibles d'un jeton : un quadrillage de 22 en 22, chaque place rangée dans sa zone
// si le jeton y tient tout entier (assez loin des bords des ronds et du cadre).
function placesDesZones() {
  const V = VENN, places = { 1: [], 2: [], 3: [], 4: [] }, dedans = JETON + 2, dehors = JETON + 2;
  for (let y = 82; y <= 214; y += 22) {
    for (let x = 17; x <= 303; x += 22) {
      if (x - JETON < V.gauche + 3 || x + JETON > V.droite - 3) continue;
      const dA = Math.hypot(x - V.A.x, y - V.A.y), dB = Math.hypot(x - V.B.x, y - V.B.y);
      const inA = dA <= V.rayon - dedans, outA = dA >= V.rayon + dehors, inB = dB <= V.rayon - dedans, outB = dB >= V.rayon + dehors;
      if (inA && inB) places[2].push({ x, y });
      else if (inA && outB) places[1].push({ x, y });
      else if (inB && outA) places[3].push({ x, y });
      // Dehors, pas sous les noms des ronds (en haut) ni sur celui de l'univers (en bas à gauche).
      else if (outA && outB && y > 100 && !(y > 205 && x < 80)) places[4].push({ x, y });
    }
  }
  // Dans chaque zone, les places les plus près du centre de la zone d'abord : les jetons se serrent au milieu.
  const centres = { 1: { x: 92, y: 148 }, 2: { x: 160, y: 148 }, 3: { x: 228, y: 148 }, 4: { x: 30, y: 148 } };
  for (const z of [1, 2, 3]) places[z].sort((p, q) => Math.hypot(p.x - centres[z].x, p.y - centres[z].y) - Math.hypot(q.x - centres[z].x, q.y - centres[z].y));
  places[4].sort((p, q) => Math.min(Math.abs(p.x - 30), Math.abs(p.x - 290)) - Math.min(Math.abs(q.x - 30), Math.abs(q.x - 290)) || p.y - q.y || p.x - q.x);
  return places;
}
const PLACES = placesDesZones();
/**
 * La place d'un élément dans le dessin : sa zone, et son rang parmi les éléments de cette zone.
 * Reçoit : U, un univers ; n.  Renvoie : { x, y }.
 */
export function placeDe(U, n) {
  const zone = zoneDe(U, n), rang = Array.from({ length: 20 }, (_, i) => i + 1).filter((k) => zoneDe(U, k) === zone).indexOf(n);
  return PLACES[zone][rang];
}
// Colore l'ensemble choisi, d'un voile de la couleur de l'île. Deux ronds dans un même chemin
// se remplissent une seule fois (la réunion) ; ce qui n'est pas dans l'ensemble est ensuite
// repeint en blanc (les ronds, pour « ni A ni B » ; le morceau de B dans A, pour « A privé de B »).
function colorer(ctx, choix, teinte) {
  if (choix === 0) return;
  const V = VENN, rond = (c) => ctx.arc(c.x, c.y, V.rayon, 0, 2 * Math.PI);
  ctx.save(); ctx.fillStyle = teinte; ctx.globalAlpha = 0.22;
  if (choix === 1) { ctx.beginPath(); rond(V.A); ctx.clip(); ctx.beginPath(); rond(V.B); ctx.fill(); }
  else if (choix === 2) { ctx.beginPath(); rond(V.A); ctx.moveTo(V.B.x + V.rayon, V.B.y); rond(V.B); ctx.fill(); }
  else if (choix === 3) {
    ctx.beginPath(); ctx.roundRect(V.gauche, V.haut, V.droite - V.gauche, V.bas - V.haut, 8); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff"; ctx.beginPath(); rond(V.A); ctx.moveTo(V.B.x + V.rayon, V.B.y); rond(V.B); ctx.fill();
  } else if (choix === 4) {
    ctx.beginPath(); rond(V.A); ctx.clip(); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff"; ctx.beginPath(); rond(V.B); ctx.fill();
  }
  ctx.restore();
}
function dessinerLesEnsembles(ctx, g, m, o) {
  const r = o.r, U = UNIVERS[r.univers], V = VENN;
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(V.gauche, V.haut, V.droite - V.gauche, V.bas - V.haut, 8); ctx.fill(); ctx.stroke(); ctx.restore();
  colorer(ctx, r.zone, o.accent);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  for (const c of [V.A, V.B]) { ctx.beginPath(); ctx.arc(c.x, c.y, V.rayon, 0, 2 * Math.PI); ctx.stroke(); }
  ctx.restore();
  texteAuHalo(ctx, "A : " + U.A, V.A.x - 40, V.haut + 14, { gras: true, taille: 11 });
  texteAuHalo(ctx, "B : " + U.B, V.B.x + 40, V.haut + 14, { gras: true, taille: 11 });
  texteAuHalo(ctx, U.nom, V.gauche + 6, V.bas - 6, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  // Les jetons rangés, puis celui du curseur, cerclé de la couleur de l'île.
  const jeton = (n, actif) => {
    const p = placeDe(U, n), dans = dansLEnsemble(r.zone, zoneDe(U, n));
    ctx.save(); ctx.fillStyle = actif ? o.accent : dans ? "#ffffff" : "#f6f3ec"; ctx.strokeStyle = actif ? ENCRE : ENCRE_DOUCE; ctx.lineWidth = actif ? 2.5 : 1.2;
    ctx.beginPath(); ctx.arc(p.x, p.y, actif ? JETON + 1 : JETON, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = actif ? "#ffffff" : ENCRE; ctx.font = "bold 10px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(n), p.x, p.y + 3.5); ctx.restore();
  };
  for (const [n] of essaisDe(o.etat)) if (n !== m.x) jeton(n, false);
  jeton(m.x, true);
  glissiere(ctx, g, o.s, o.accent, fenetre(r, "ensembles"), { etiquettes: true });
}

// ---- Le dessin des phrases ----------------------------------------------------------------
function dessinerLesQuantificateurs(ctx, g, m, o) {
  const r = o.r, E = ENONCES[r.enonce], e = fenetre(r, "quantificateurs"), vus = Object.fromEntries(essaisDe(o.etat));
  texteAuHalo(ctx, E.ecrit, 160, 80, { gras: true, taille: 12 });
  // Tous les nombres que la phrase parcourt, en cases : blanches tant qu'on ne les a pas
  // essayés, vertes ou rouges ensuite. Douze par rangée, la case du curseur cerclée.
  const nombres = [];
  for (let v = e.de; v <= e.a; v += e.pas) nombres.push(v);
  const parRangee = nombres.length > 20 ? 12 : 10, cote = 21, pas = 24, x0 = 160 - (pas * parRangee - 3) / 2, y0 = 98;
  ctx.save(); ctx.font = "bold 10px system-ui, sans-serif"; ctx.textAlign = "center";
  nombres.forEach((v, k) => {
    const x = x0 + (k % parRangee) * pas, y = y0 + Math.floor(k / parRangee) * pas, essaye = vus[v] !== undefined;
    ctx.fillStyle = !essaye ? "#ffffff" : vus[v] ? COULEURS.vert : COULEURS.rouge;
    ctx.strokeStyle = v === m.x ? ENCRE : ENCRE_DOUCE; ctx.lineWidth = v === m.x ? 2.5 : 1;
    ctx.beginPath(); ctx.roundRect(x, y, cote, cote, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = essaye ? "#ffffff" : ENCRE; ctx.fillText(String(v), x + cote / 2, y + cote / 2 + 3.5);
  });
  ctx.restore();
  // Le verdict en grand, sous les cases, quand la phrase est tranchée.
  const bas = y0 + Math.ceil(nombres.length / parRangee) * pas + 18;
  if (m.verdict === -1) texteAuHalo(ctx, "démolie par un seul contre-exemple", 160, bas, { gras: true, taille: 13, teinte: COULEURS.rouge });
  else if (m.verdict === 1) texteAuHalo(ctx, "prouvée par un seul exemple", 160, bas, { gras: true, taille: 13, teinte: COULEURS.vert });
  else if (m.essayes > 0 && E.quant === "tous") texteAuHalo(ctx, "pas encore démolie… ni prouvée", 160, bas, { taille: 12, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, e, { etiquettes: false });
}

function dessiner(ctx, g, m, o) {
  if (o.mode === "ensembles") dessinerLesEnsembles(ctx, g, m, o);
  else dessinerLesQuantificateurs(ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const LOGIQUE = {
  monde: "logique", nom: "le monde de la logique",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Changer d'univers ou de phrase efface les essais ; changer de zone les garde : on range tout
  // une fois, puis on regarde chaque ensemble.
  regler, mesures, geometrie, ajuster, etatDeDepart, avancer, refaire: ["univers", "enonce"], dessiner,
};
