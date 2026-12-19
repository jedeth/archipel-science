/*
  LE MONDE DE LA BALANCE (11 décembre 2026, pour « La balance » au collège)
  ========================================================================
  Un monde sans moteur, comme celui des nombres : le premier corps est un CURSEUR qu'on traîne
  sur une glissière, le compteur écrit le calcul en haut à droite, le dessin le montre. Cinq
  modes, un par étape du collège :

    equation : des sacs et des billes sur les deux plateaux (3x + 2 = x + 10). Le curseur
               remplit chaque sac de 0 à 12 billes : la balance penche, ou se redresse. Le
               réglage « pesee » passe d'une ligne du calcul à la suivante (un sac de moins de
               chaque côté, deux billes de moins, partager en deux) : la balance se redresse
               toujours au même nombre, les étapes gardent la solution ;
    phrases  : une énigme « je pense à un nombre », en deux programmes de calcul, un par côté
               du signe = ; le curseur choisit le nombre, les deux résultats se comparent ;
    penchee  : une balance penchée (2x + 3 < 11). Chaque essai se marque sur la glissière, vert
               s'il convient, rouge sinon (l'état garde les essais). Avec −2x < 6, plus de
               sacs : deux barres comparent les deux côtés, et les solutions sont x > −3 ;
    systeme  : deux inconnues, deux indices. Le curseur remplit le sac bleu, le rouge prend le
               reste des dix billes : la première balance est droite partout, la seconde ne se
               redresse qu'une fois. Ou des poules et des lapins : les têtes, puis les pattes ;
    droites  : deux droites sur un quadrillage ; le curseur choisit x, un point monte sur
               chacune. Elles se croisent (une solution), sont parallèles (aucune), ou n'en
               font qu'une (une infinité).
  Et un sixième mode, pour l'étape du lycée (balance8, 8 décembre 2026) :
    carre    : x² = a. Sur un plateau, un carré de côté x, quadrillé : son aire est x² ; sur
               l'autre, un carré d'aire a. Le curseur choisit x, de −4 à 4 : le côté d'un carré
               se mesure sans signe, son aire est la même pour 3 et pour −3. Chaque x LÂCHÉ où la
               balance est droite est une solution trouvée. Pour a = −4, l'autre plateau attend un
               poids négatif, qui n'existe pas : la balance ne se redresse jamais.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, auCran, texteAuHalo } from "./commun.js";
import { relatif } from "./nombres.js";
import { brancherLesModes } from "./commun.js";
import { PAQUET_DE_LA_BALANCE } from "./algebre-et-hasard.js";

const MODES = ["equation", "phrases", "penchee", "systeme", "droites", "carre"];
const REGLAGES = { equation: ["pesee"], phrases: ["enigme"], penchee: ["inegalite"], systeme: ["enquete"], droites: ["croisement"], carre: ["carre"] };
const DEFAUTS = { equation: { pesee: 1 }, phrases: { enigme: 1 }, penchee: { inegalite: 1 }, systeme: { enquete: 1 }, droites: { croisement: 1 }, carre: { carre: 9 } };
const BORNES = { pesee: [1, 7], enigme: [1, 3], inegalite: [1, 3], enquete: [1, 3], croisement: [1, 5], carre: [-9, 16] };
const VALEURS = {
  pesee: [{ nom: "au départ", valeur: 1 }, { nom: "− 1 sac", valeur: 2 }, { nom: "− 2 billes", valeur: 3 }, { nom: "÷ 2", valeur: 4 }],
  enigme: [{ nom: "double + 7", valeur: 1 }, { nom: "triple + 5", valeur: 3 }, { nom: "dans dix ans", valeur: 2 }],
  inegalite: [{ nom: "2x + 3 < 11", valeur: 1 }, { nom: "3x + 1 < 14", valeur: 2 }, { nom: "−2x < 6", valeur: 3 }],
  enquete: [{ nom: "deux sacs", valeur: 1 }, { nom: "10 têtes", valeur: 2 }, { nom: "12 têtes", valeur: 3 }],
  croisement: [{ nom: "se croisent", valeur: 1 }, { nom: "parallèles", valeur: 2 }, { nom: "confondues", valeur: 3 }],
  carre: [{ nom: "x² = 9", valeur: 9 }, { nom: "x² = 0", valeur: 0 }, { nom: "x² = −4", valeur: -4 }, { nom: "x² = 2", valeur: 2 }],
};
const MESURABLES = { equation: ["x", "ecart", "equilibre"], phrases: ["x", "egal"], penchee: ["x", "vrai", "trouvees"], systeme: ["inconnue", "second"], droites: ["x", "ecart", "croise"], carre: ["x", "ecart", "equilibre", "trouvees"] };

// ---- Les données des modes ------------------------------------------------------------
// Les pesées : [sacs, billes] à gauche, [sacs, billes] à droite. 1 à 4 : les lignes du calcul
// de 3x + 2 = x + 10 ; 5 : 5x + 2 = 3x + 8 (la carte) ; 6 : 4x + 1 = x + 16 ; 7 : 2x + 9 = 5x + 3.
export const PESEES = { 1: [[3, 2], [1, 10]], 2: [[2, 2], [0, 10]], 3: [[2, 0], [0, 8]], 4: [[1, 0], [0, 4]], 5: [[5, 2], [3, 8]], 6: [[4, 1], [1, 16]], 7: [[2, 9], [5, 3]] };
// Un côté de l'équation : « 3x + 2 », « x + 10 », « 10 », « 2x ».
export function membre(sacs, billes) {
  const x = sacs === 0 ? "" : sacs === 1 ? "x" : sacs + "x";
  if (x === "") return String(billes);
  return billes > 0 ? x + " + " + billes : x;
}
// Les énigmes : chaque côté est un programme de calcul (des opérations, chacune avec sa phrase), ou un nombre.
export const ENIGMES = {
  1: { ecrit: "2x + 7 = 25", min: 0, max: 20, gauche: [["×", 2, "je le double"], ["+", 7, "j'ajoute 7"]], droite: 25 },
  2: { ecrit: "x + 10 = 2(x − 10)", min: 10, max: 50, gauche: [["+", 10, "dans dix ans"]], droite: [["−", 10, "il y a dix ans"], ["×", 2, "le double"]] },
  3: { ecrit: "3x + 5 = 2x + 12", min: 0, max: 20, gauche: [["×", 3, "le triple"], ["+", 5, "plus 5"]], droite: [["×", 2, "le double"], ["+", 12, "plus 12"]] },
};
export const appliquer = (operations, x) => operations.reduce((v, [op, n]) => (op === "×" ? v * n : op === "+" ? v + n : v - n), x);
// Les balances penchées : a x + b < c. Avec a < 0, plus de sacs : des nombres relatifs.
export const INEGALITES = {
  1: { a: 2, b: 3, c: 11, min: 0, max: 8, ecrit: "2x + 3 < 11" },
  2: { a: 3, b: 1, c: 14, min: 0, max: 8, ecrit: "3x + 1 < 14" },
  3: { a: -2, b: 0, c: 6, min: -6, max: 6, ecrit: "−2x < 6" },
};
// Les enquêtes à deux inconnues : deux sacs (r + b = total, r = b + écart), ou des têtes et des pattes.
export const ENQUETES = { 1: { sacs: true, total: 10, ecart: 2 }, 2: { tetes: 10, pattes: 28 }, 3: { tetes: 12, pattes: 34 } };
// Les couples de droites y = m x + p, et le quadrillage qui va de 0 à max.
export const CROISEMENTS = {
  1: { d: [[1, 1], [-1, 3]], ecrits: ["y = x + 1", "y = 3 − x"], max: 6 },
  2: { d: [[1, 1], [1, 3]], ecrits: ["y = x + 1", "y = x + 3"], max: 6 },
  3: { d: [[2, 2], [2, 2]], ecrits: ["y = 2x + 2", "y = 2(x + 1)"], max: 6 },
  4: { d: [[-1, 10], [1, 2]], ecrits: ["y = 10 − x", "y = x + 2"], max: 10 },
  5: { d: [[2, 0], [-1, 6]], ecrits: ["y = 2x", "y = 6 − x"], max: 6 },
};

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
// Ce que parcourt le curseur : [de, a] et le pas (des demis sur le quadrillage).
function etendue(r, mode) {
  if (mode === "equation") return { de: 0, a: 12, pas: 1 };
  if (mode === "phrases") return { de: ENIGMES[r.enigme].min, a: ENIGMES[r.enigme].max, pas: 1 };
  if (mode === "penchee") return { de: INEGALITES[r.inegalite].min, a: INEGALITES[r.inegalite].max, pas: 1 };
  if (mode === "systeme") { const E = ENQUETES[r.enquete]; return { de: 0, a: E.sacs ? E.total : E.tetes, pas: 1 }; }
  if (mode === "carre") return { de: -4, a: 4, pas: 0.5 };
  return { de: 0, a: CROISEMENTS[r.croisement].max, pas: 0.5 };
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
export function valeurDuCurseur(r, mode, s) {
  const e = etendue(r, mode);
  return e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
}
export const sDeLaValeur = (r, mode, v) => { const e = etendue(r, mode); return (v - e.de) / (e.a - e.de); };
const nb = (v) => relatif(v, Number.isInteger(v) ? 0 : 1);
// Un nombre avec ses décimales utiles, deux au plus : 6,25 reste 6,25.
const nb2 = (v) => relatif(v, Number.isInteger(v) ? 0 : Number.isInteger(Math.round(v * 1e6) / 1e5) ? 1 : 2);
const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
// L'inclinaison du fléau : positive quand la gauche est la plus lourde (elle descend).
export const inclinaison = (ecart) => Math.max(-0.2, Math.min(0.2, ecart * 0.05));

function mesures(r, mode, s, etat = {}) {
  const x = valeurDuCurseur(r, mode, s);
  if (mode === "equation") {
    const [[a, b], [c, d]] = PESEES[r.pesee], gauche = a * x + b, droite = c * x + d, ecart = gauche - droite;
    const verdict = ecart === 0 ? "la balance est droite" : ecart > 0 ? "la gauche descend" : "la droite descend";
    return { x, gauche, droite, ecart, equilibre: ecart === 0 ? 1 : 0, jauge: null, lignes: [membre(a, b) + " = " + membre(c, d), "x = " + x + " : " + gauche + " et " + droite, verdict] };
  }
  if (mode === "phrases") {
    const E = ENIGMES[r.enigme], gauche = appliquer(E.gauche, x), droite = typeof E.droite === "number" ? E.droite : appliquer(E.droite, x), egal = gauche === droite ? 1 : 0;
    return { x, gauche, droite, egal, jauge: null, lignes: [E.ecrit, "x = " + x + " : " + gauche + (egal ? " = " : gauche < droite ? " < " : " > ") + droite, egal ? "c'est la solution" : "pas encore"] };
  }
  if (mode === "penchee") {
    const I = INEGALITES[r.inegalite], gauche = I.a * x + I.b, vrai = gauche < I.c ? 1 : 0;
    const trouvees = Object.values(etat.vus ?? {}).filter(Boolean).length;
    let verdict = vrai ? "oui" : "non";
    if (I.a > 0) verdict = vrai ? "oui : penche côté billes" : gauche === I.c ? "non : la balance est droite" : "non : penche côté sacs";
    return { x, gauche, vrai, trouvees, jauge: null, lignes: [I.ecrit, "x = " + relatif(x) + " : " + relatif(gauche) + " < " + I.c + " ?", verdict] };
  }
  if (mode === "systeme") {
    const E = ENQUETES[r.enquete];
    if (E.sacs) {
      const bleu = x, rouge = E.total - bleu, second = rouge === bleu + E.ecart ? 1 : 0;
      return { inconnue: bleu, autre: rouge, second, jauge: null, lignes: ["r + b = " + E.total + " et r = b + " + E.ecart, "bleu " + bleu + ", rouge " + rouge, second ? "les deux balances sont droites" : "la seconde balance penche"] };
    }
    const lapins = x, poules = E.tetes - lapins, pattes = 2 * poules + 4 * lapins, second = pattes === E.pattes ? 1 : 0;
    return { inconnue: lapins, autre: poules, pattes, second, jauge: null,
      lignes: [E.tetes + " têtes, " + E.pattes + " pattes", pluriel(lapins, "lapin") + ", " + pluriel(poules, "poule"), pattes + " pattes" + (second ? " : c'est ça" : pattes < E.pattes ? " : pas assez" : " : trop")] };
  }
  if (mode === "carre") {
    // x² = a : la balance compare l'aire du carré de côté x et le nombre a.
    const a = r.carre, carre = x * x, ecart = carre - a, equilibre = ecart === 0 ? 1 : 0;
    const trouvees = Object.values(etat.vus ?? {}).filter(Boolean).length;
    const ecrit = (x < 0 ? "(" + nb2(x) + ")" : nb2(x)) + "² = " + nb2(carre);
    let verdict = equilibre ? "la balance est droite" : ecart > 0 ? "trop lourd : x² > " + nb2(a) : "trop léger : x² < " + nb2(a);
    if (a < 0) verdict = "x² ≥ 0 > " + nb2(a) + " : jamais droite";
    if (trouvees > 0) verdict += " · " + pluriel(trouvees, "trouvée");
    return { x, carre, ecart, equilibre, trouvees, jauge: null, lignes: ["x² = " + nb2(a), "x = " + nb2(x) + " : " + ecrit, verdict] };
  }
  // droites
  const C = CROISEMENTS[r.croisement], [[m1, p1], [m2, p2]] = C.d, y1 = m1 * x + p1, y2 = m2 * x + p2, ecart = Math.abs(y1 - y2), croise = ecart < 1e-9 ? 1 : 0;
  const memes = m1 === m2 && p1 === p2, paralleles = m1 === m2 && !memes;
  const verdict = memes ? "la même droite : une infinité" : paralleles ? "écart " + nb(ecart) + " partout : jamais" : croise ? "le point commun : (" + nb(x) + " ; " + nb(y1) + ")" : "écart " + nb(ecart);
  return { x, y1, y2, ecart, croise, jauge: null, lignes: [C.ecrits.join(" et "), "x = " + nb(x) + " : y = " + nb(y1) + " et " + nb(y2), verdict] };
}

// Le quadrillage des droites : l'origine, sa taille ; la glissière court sous l'axe des x.
const QUADRILLAGE = { x: 44, y: 226, taille: 168 };
function geometrie(r, mode) {
  if (mode === "droites") return { depart: { x: QUADRILLAGE.x, y: 252 }, fin: { x: QUADRILLAGE.x + QUADRILLAGE.taille, y: 252 } };
  return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
}
function ajuster(r, mode, s) { return auCran(s, crans(etendue(r, mode))); }

// ---- Ce qui vit entre deux images : les essais marqués, le fléau qui bascule doucement ----
function etatDeDepart() { return { vus: {}, angle: null, angle2: null, touche: false }; }
function ciblesDuFleau(r, mode, m) {
  if (mode === "equation" || mode === "carre") return [inclinaison(m.ecart), 0];
  if (mode === "penchee") return [inclinaison(m.gauche - INEGALITES[r.inegalite].c), 0];
  if (mode === "systeme" && ENQUETES[r.enquete].sacs) return [0, inclinaison(m.autre - m.inconnue - ENQUETES[r.enquete].ecart)];
  return [0, 0];
}
function avancer(etat, dt, { r, mode, m, tenu }) {
  if (mode === "penchee") etat.vus[m.x] = m.vrai === 1;
  // Le carré : une solution ne compte qu'au LÂCHER du curseur, après l'avoir touché une fois,
  // pour que traîner de −4 à 4 ne trouve pas tout d'un coup.
  if (mode === "carre") { if (tenu) etat.touche = true; else if (etat.touche) etat.vus[m.x] = m.equilibre === 1; }
  const [a, b] = ciblesDuFleau(r, mode, m), k = Math.min(1, dt / 120);
  etat.angle = etat.angle === null || etat.angle === undefined ? a : etat.angle + (a - etat.angle) * k;
  etat.angle2 = etat.angle2 === null || etat.angle2 === undefined ? b : etat.angle2 + (b - etat.angle2) * k;
}

// ---- Le dessin ------------------------------------------------------------------------
const BILLE = COULEURS.jaune;
const SECONDE = COULEURS.bleu;      // la seconde droite, pour qu'elle ne prenne jamais la couleur de l'île
// La glissière : un trait à crans, une étiquette par nombre (ou un sur deux), les essais marqués au-dessus.
function glissiere(ctx, g, s, accent, { de, a, pas = 1, etiquettes = true, marques = null }) {
  const { depart: p, fin: q } = g, n = Math.round((a - de) / pas), X = (v) => p.x + ((v - de) / (a - de)) * (q.x - p.x);
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  const saut = a - de > 12 ? Math.ceil((a - de) / 10) : 1;
  for (let k = 0; k <= n; k++) {
    const v = de + k * pas, x = X(v), entier = Number.isInteger(v);
    ctx.beginPath(); ctx.moveTo(x, p.y + 7); ctx.lineTo(x, p.y + (entier ? 12 : 10)); ctx.stroke();
    if (etiquettes && entier && (v - de) % saut === 0) ctx.fillText(relatif(v), x, p.y + 23);
  }
  for (const [v, bon] of Object.entries(marques ?? {})) {
    const x = X(Number(v)), y = p.y - 19;
    if (bon) { ctx.fillStyle = COULEURS.vert; ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * Math.PI); ctx.fill(); }
    else { ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke(); }
  }
  const x = p.x + s * (q.x - p.x);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, p.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// Un sac fermé, posé par son fond en (x, y), avec ce qu'il contient écrit dessus.
function sac(ctx, x, y, teinte, texte) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 9, y); ctx.quadraticCurveTo(x - 13, y - 15, x - 4, y - 20); ctx.lineTo(x - 6, y - 25); ctx.lineTo(x + 6, y - 25); ctx.lineTo(x + 4, y - 20); ctx.quadraticCurveTo(x + 13, y - 15, x + 9, y); ctx.closePath();
  ctx.fillStyle = teinte; ctx.fill(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 10px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(texte, x, y - 6);
  ctx.restore();
}
// Un carré posé sur un plateau (le mode carre) : « cote » en pixels, quadrillé d'un trait par
// unité (13 pixels), pour qu'on voie son aire ; ou, « negatif », une place vide en tirets rouges.
const UNITE = 13;
function tuile(ctx, cx, y, { cote = 0, teinte, texte = "", negatif = false }) {
  ctx.save();
  if (negatif) {
    ctx.setLineDash([4, 3]); ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 2; ctx.strokeRect(cx - 17, y - 34, 34, 34); ctx.setLineDash([]);
    ctx.fillStyle = COULEURS.rouge; ctx.font = "bold 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(texte, cx, y - 12);
  } else if (cote > 0) {
    ctx.fillStyle = teinte; ctx.fillRect(cx - cote / 2, y - cote, cote, cote);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)"; ctx.lineWidth = 1;
    for (let k = UNITE; k < cote - 0.5; k += UNITE) { ctx.beginPath(); ctx.moveTo(cx - cote / 2 + k, y - cote); ctx.lineTo(cx - cote / 2 + k, y); ctx.moveTo(cx - cote / 2, y - k); ctx.lineTo(cx + cote / 2, y - k); ctx.stroke(); }
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.6; ctx.strokeRect(cx - cote / 2, y - cote, cote, cote);
  }
  ctx.restore();
  if (!negatif && texte) texteAuHalo(ctx, texte, cx, y - cote - 6, { gras: true, taille: 11 });
}
// Ce qu'il y a sur un plateau : un carré (mode carre), ou les sacs d'abord, puis les billes en rangées égales.
function garnir(ctx, cx, y, largeur, { sacs = [], billes = 0, carre = null }) {
  if (carre) { tuile(ctx, cx, y, carre); return; }
  const place = 22, pas = 10.5, ecart = sacs.length > 0 && billes > 0 ? 4 : 0;
  const parRangeeMax = Math.max(1, Math.floor((largeur - 8 - sacs.length * place - ecart) / pas));
  const rangees = Math.max(1, Math.ceil(billes / parRangeeMax)), parRangee = billes > 0 ? Math.ceil(billes / rangees) : 0;
  let x = cx - (sacs.length * place + ecart + parRangee * pas) / 2;
  for (const s of sacs) { sac(ctx, x + place / 2, y - 2, s.teinte, s.texte); x += place; }
  x += ecart;
  ctx.save(); ctx.fillStyle = BILLE; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1;
  for (let k = 0; k < billes; k++) {
    const bx = x + pas / 2 + (k % parRangee) * pas, by = y - 7 - Math.floor(k / parRangee) * pas;
    ctx.beginPath(); ctx.arc(bx, by, 4.6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
// La balance : le pied, deux plateaux suspendus qui restent à plat, le fléau penché de « angle ».
// « suspente » : la hauteur des ficelles, du bout du fléau au plateau (plus longue pour les carrés).
function balance(ctx, cx, cy, demi, largeur, angle, gauche, droite, pied = 76, suspente = 30) {
  const dx = Math.cos(angle) * demi, dy = Math.sin(angle) * demi;
  const bouts = [[{ x: cx - dx, y: cy + dy }, gauche], [{ x: cx + dx, y: cy - dy }, droite]];
  ctx.save();
  ctx.strokeStyle = ENCRE; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + pied); ctx.stroke();
  ctx.fillStyle = "#d9d5cb"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 26, cy + pied + 8); ctx.lineTo(cx - 16, cy + pied); ctx.lineTo(cx + 16, cy + pied); ctx.lineTo(cx + 26, cy + pied + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const [bout, contenu] of bouts) {
    const py = bout.y + suspente;
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bout.x - largeur / 2 + 6, py); ctx.lineTo(bout.x, bout.y); ctx.lineTo(bout.x + largeur / 2 - 6, py); ctx.stroke();
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bout.x - largeur / 2, py); ctx.lineTo(bout.x + largeur / 2, py); ctx.stroke();
    garnir(ctx, bout.x, py - 2, largeur, contenu);
  }
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bouts[0][0].x, bouts[0][0].y); ctx.lineTo(bouts[1][0].x, bouts[1][0].y); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}
const sacs = (n, teinte, texte) => Array.from({ length: n }, () => ({ teinte, texte }));
// Une boîte de nombre (le résultat d'une étape), et une opération dans sa pastille.
function boite(ctx, x, y, texte, fond, encre) {
  ctx.save(); ctx.fillStyle = fond; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 19, y - 13, 38, 26, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = encre; ctx.font = "bold 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(texte, x, y + 4.5); ctx.restore();
}
function pastille(ctx, x, y, texte, phrase) {
  ctx.save(); ctx.fillStyle = "rgba(242, 193, 78, 0.55)"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x - 20, y - 11, 40, 22, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(texte, x, y + 4); ctx.restore();
  texteAuHalo(ctx, phrase, x, y + 25, { taille: 10, teinte: ENCRE_DOUCE });
}
function fleche(ctx, x1, x2, y) {
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.fillStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - 4, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - 6, y - 4); ctx.lineTo(x2 - 6, y + 4); ctx.closePath(); ctx.fill(); ctx.restore();
}
// Un programme de calcul, aligné à droite sur la colonne « fin » : x, puis chaque opération et son résultat.
function programme(ctx, y, x, operations, fin, accent) {
  if (typeof operations === "number") { boite(ctx, fin, y, String(operations), "#ffffff", ENCRE); return; }
  let cx = fin - 104 * operations.length, v = x;
  boite(ctx, cx, y, String(x), accent, "#ffffff");
  texteAuHalo(ctx, "x", cx, y - 19, { taille: 11, teinte: ENCRE_DOUCE, gras: true });
  for (const [op, n, phrase] of operations) {
    v = appliquer([[op, n]], v);
    fleche(ctx, cx + 20, cx + 31, y); pastille(ctx, cx + 52, y, op + " " + n, phrase); fleche(ctx, cx + 73, cx + 84, y);
    cx += 104; boite(ctx, cx, y, String(v), "#ffffff", ENCRE);
  }
}
// Une poule et un lapin, de face : la tête, et les pattes qu'on compte.
function lapin(ctx, x, y) {
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.6; ctx.fillStyle = "#ffffff";
  for (const dx of [-6, -2, 2, 6]) { ctx.beginPath(); ctx.moveTo(x + dx, y + 6); ctx.lineTo(x + dx, y + 17); ctx.stroke(); }
  for (const dx of [-3.5, 3.5]) { ctx.beginPath(); ctx.ellipse(x + dx, y - 13, 2.6, 7, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x, y, 8, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
}
function poule(ctx, x, y) {
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.6;
  for (const dx of [-3, 3]) { ctx.beginPath(); ctx.moveTo(x + dx, y + 6); ctx.lineTo(x + dx, y + 17); ctx.stroke(); }
  ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.moveTo(x + 7, y - 2); ctx.lineTo(x + 13, y + 1); ctx.lineTo(x + 7, y + 3); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 1, y - 9, 3, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = COULEURS.jaune; ctx.beginPath(); ctx.arc(x, y, 8, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
}

function dessiner(ctx, g, m, o) {
  const r = o.r, mode = o.mode, accent = o.accent, etat = o.etat ?? {}, e = etendue(r, mode);
  const [cibleA, cibleB] = ciblesDuFleau(r, mode, m);
  const angle = etat.angle ?? cibleA, angle2 = etat.angle2 ?? cibleB;
  if (mode === "equation") {
    const [[a, b], [c, d]] = PESEES[r.pesee];
    balance(ctx, 160, 112, 88, 130, angle, { sacs: sacs(a, accent, String(m.x)), billes: b }, { sacs: sacs(c, accent, String(m.x)), billes: d });
    glissiere(ctx, g, o.s, accent, e);
  } else if (mode === "phrases") {
    const E = ENIGMES[r.enigme];
    texteAuHalo(ctx, "d'un côté du =", 20, 64, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
    texteAuHalo(ctx, "de l'autre", 20, 134, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
    programme(ctx, 104, m.x, E.gauche, 266, accent);
    programme(ctx, 172, m.x, E.droite, 266, accent);
    texteAuHalo(ctx, m.egal ? "=" : m.gauche < m.droite ? "<" : ">", 266, 145, { gras: true, taille: 20, teinte: m.egal ? COULEURS.vert : COULEURS.rouge });
    glissiere(ctx, g, o.s, accent, e);
  } else if (mode === "penchee") {
    const I = INEGALITES[r.inegalite];
    if (I.a > 0) balance(ctx, 160, 108, 88, 130, angle, { sacs: sacs(I.a, accent, String(m.x)), billes: I.b }, { billes: I.c }, 70);
    else {
      // Pas de sacs avec des nombres négatifs : deux barres, posées sur le zéro.
      const base = 146, k = 5, barre = (x, v, teinte, nom) => {
        ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillRect(x - 18, Math.min(base, base - v * k), 36, Math.abs(v * k)); ctx.strokeRect(x - 18, Math.min(base, base - v * k), 36, Math.abs(v * k)); ctx.restore();
        texteAuHalo(ctx, relatif(v), x, v >= 0 ? base - v * k - 6 : base - v * k + 15, { gras: true });
        texteAuHalo(ctx, nom, x, 70, { taille: 11, teinte: ENCRE_DOUCE });
      };
      ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(70, base); ctx.lineTo(250, base); ctx.stroke(); ctx.restore();
      texteAuHalo(ctx, "0", 62, base + 4, { taille: 10, teinte: ENCRE_DOUCE, alignement: "right" });
      barre(116, m.gauche, accent, "−2x"); barre(204, I.c, BILLE, String(I.c));
      texteAuHalo(ctx, m.vrai ? "<" : m.gauche === I.c ? "=" : ">", 160, 112, { gras: true, taille: 20, teinte: m.vrai ? COULEURS.vert : COULEURS.rouge });
    }
    glissiere(ctx, g, o.s, accent, { ...e, marques: etat.vus });
  } else if (mode === "systeme") {
    const E = ENQUETES[r.enquete];
    if (E.sacs) {
      const rouge = { teinte: COULEURS.rouge, texte: String(m.autre) }, bleu = { teinte: COULEURS.bleu, texte: String(m.inconnue) };
      texteAuHalo(ctx, "1er indice", 80, 78, { taille: 11, teinte: ENCRE_DOUCE }); texteAuHalo(ctx, "2e indice", 240, 78, { taille: 11, teinte: ENCRE_DOUCE });
      balance(ctx, 80, 118, 44, 64, angle, { sacs: [rouge, bleu] }, { billes: E.total }, 66);
      balance(ctx, 240, 118, 44, 64, angle2, { sacs: [rouge] }, { sacs: [bleu], billes: E.ecart }, 66);
    } else {
      const pas = Math.min(24, 264 / E.tetes), x0 = 160 - (pas * (E.tetes - 1)) / 2;
      for (let k = 0; k < E.tetes; k++) (k < m.inconnue ? lapin : poule)(ctx, x0 + k * pas, 128);
      texteAuHalo(ctx, E.tetes + " têtes", 160, 92, { taille: 11, teinte: ENCRE_DOUCE });
      texteAuHalo(ctx, m.pattes + " pattes", 160, 190, { gras: true, taille: 16, teinte: m.second ? COULEURS.vert : ENCRE });
      texteAuHalo(ctx, "il en faut " + E.pattes, 160, 208, { taille: 11, teinte: ENCRE_DOUCE });
    }
    glissiere(ctx, g, o.s, accent, e);
  } else if (mode === "droites") {
    const C = CROISEMENTS[r.croisement], Q = QUADRILLAGE, n = C.max, c = Q.taille / n, X = (v) => Q.x + v * c, Y = (v) => Q.y - v * c;
    const [[m1, p1], [m2, p2]] = C.d, memes = m1 === m2 && p1 === p2;
    ctx.save();
    ctx.strokeStyle = "#e6e2d8"; ctx.lineWidth = 1;
    for (let k = 1; k <= n; k++) { ctx.beginPath(); ctx.moveTo(X(k), Y(0)); ctx.lineTo(X(k), Y(n)); ctx.moveTo(X(0), Y(k)); ctx.lineTo(X(n), Y(k)); ctx.stroke(); }
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(0), Y(n) - 6); ctx.lineTo(X(0), Y(0)); ctx.lineTo(X(n) + 6, Y(0)); ctx.stroke();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif";
    const saut = n > 6 ? 2 : 1;
    ctx.textAlign = "center"; for (let k = 0; k <= n; k += saut) ctx.fillText(String(k), X(k), Y(0) + 12);
    ctx.textAlign = "right"; for (let k = saut; k <= n; k += saut) ctx.fillText(String(k), X(0) - 9, Y(k) + 3.5);
    ctx.beginPath(); ctx.rect(X(0), Y(n), Q.taille, Q.taille); ctx.clip();
    const droite = (m0, p0, teinte, tirets) => { ctx.strokeStyle = teinte; ctx.lineWidth = 2.6; ctx.setLineDash(tirets ? [7, 6] : []); ctx.beginPath(); ctx.moveTo(X(0), Y(p0)); ctx.lineTo(X(n), Y(m0 * n + p0)); ctx.stroke(); ctx.setLineDash([]); };
    droite(m1, p1, accent, false); droite(m2, p2, SECONDE, memes);
    ctx.strokeStyle = "#a9a49a"; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(m.x), Y(0)); ctx.lineTo(X(m.x), Y(Math.min(n, Math.max(m.y1, m.y2, 0)))); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    // Les points, hors du découpage : posés sur un bord (x = 0, ou tout en haut), ils restent entiers.
    ctx.save();
    const point = (y, teinte) => { if (y < 0 || y > n) return; ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(m.x), Y(y), 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); };
    point(m.y2, SECONDE); point(m.y1, accent);
    if (m.croise && !memes) { ctx.strokeStyle = COULEURS.vert; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(m.x), Y(m.y1), 10, 0, 2 * Math.PI); ctx.stroke(); }
    ctx.restore();
    if (m.croise && !memes) texteAuHalo(ctx, "(" + nb(m.x) + " ; " + nb(m.y1) + ")", X(m.x) + 14, Y(m.y1) + 16, { gras: true, alignement: "left" });
    texteAuHalo(ctx, C.ecrits[0], Q.x + Q.taille + 8, 112, { gras: true, alignement: "left", teinte: accent });
    texteAuHalo(ctx, C.ecrits[1], Q.x + Q.taille + 8, 134, { gras: true, alignement: "left", teinte: SECONDE });
    glissiere(ctx, g, o.s, accent, { ...e, etiquettes: false });
  } else if (mode === "carre") {
    // À gauche, le carré de côté x (le côté se mesure sans signe) ; à droite, un carré d'aire a.
    // Les aires s'écrivent dans les légendes, pas au-dessus des carrés : elles s'y mêlaient aux ficelles.
    const a = r.carre, gauche = { carre: { cote: UNITE * Math.abs(m.x), teinte: accent } };
    const droite = { carre: a < 0 ? { negatif: true, texte: nb2(a) } : { cote: UNITE * Math.sqrt(a), teinte: BILLE } };
    // Des suspentes de 60 pixels : un carré de côté 4 en mesure 52, il ne doit pas toucher le fléau.
    balance(ctx, 160, 92, 88, 130, angle, gauche, droite, 94, 60);
    texteAuHalo(ctx, "côté " + nb2(Math.abs(m.x)) + " : aire " + nb2(m.carre), 72, 214, { taille: 10, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, a < 0 ? "un poids négatif ?" : "un carré d'aire " + nb2(a), 248, 214, { taille: 10, teinte: a < 0 ? COULEURS.rouge : ENCRE_DOUCE });
    glissiere(ctx, g, o.s, accent, { ...e, marques: etat.vus });
  }
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const BALANCE = {
  monde: "balance", nom: "le monde de la balance",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Changer d'inéquation ou de carré efface les essais marqués.
  regler: reglages, mesures, geometrie, ajuster, etatDeDepart, avancer, refaire: ["inegalite", "carre"], dessiner,
};

// 19 décembre 2026, la première, P3 : la somme et le produit (balance9), dans algebre-et-hasard.js.
brancherLesModes(BALANCE, PAQUET_DE_LA_BALANCE);
