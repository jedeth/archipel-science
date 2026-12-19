/*
  LE MONDE DES RÉELS (8 décembre 2026, pour l'archipel « Les Nombres », au lycée)
  ===============================================================================
  Le deuxième monde du lycée, après celui des fonctions. Il porte quatre étapes de seconde :
  zero8 et zero9 (« Sous zéro »), racine9 (« Le côté du carré ») et recette9 (« La même
  recette »). Un monde sans moteur, comme les autres mondes à curseur : le premier corps est
  un CURSEUR qu'on traîne sur une glissière, le compteur écrit en haut à droite, le dessin
  montre. Six modes :

    intervalle (zero8)   : la droite des nombres et un intervalle, avec ses deux crochets. Le
                 curseur choisit un nombre : dedans (vert) ou dehors (rouge). Une loupe (« zoom »)
                 s'approche du bord 3 de [−2 ; 3[, pour chercher un plus grand nombre… qui
                 n'existe pas ;
    distance   (zero9)   : la droite des nombres, un centre (5 ou −5) et le nombre du curseur ;
                 un arc mesure |x − 5|, la distance, qui oublie le signe. La « bande » montre
                 tous les nombres à moins de 2 du centre : un intervalle ;
    decimal    (racine9) : la division de 1 par q, posée chiffre après chiffre, avec ses restes.
                 Un reste nul : la division s'arrête, 1/q est décimal. Un reste qui revient :
                 les chiffres recommencent, sans fin ;
    familles   (racine9) : douze nombres à ranger dans les familles emboîtées ℕ, ℤ, 𝔻, ℚ, ℝ ;
    evolution  (recette9): un prix, une hausse, puis une remise choisie au curseur : revient-on
                 au prix de départ ? Monter, c'est multiplier ; redescendre, diviser ;
    suite      (recette9): la même hausse, répétée n fois : les coefficients se multiplient.

  Comme dans le monde des fonctions, un essai ne compte qu'au LÂCHER du curseur (voir avancer).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, CUIVRE, nombre, auCran, texteAuHalo } from "./commun.js";
import { relatif } from "./nombres.js";
import { ecrire, glissiere, graduations, multiples } from "./fonctions.js";
import { brancherLesModes } from "./commun.js";
import { PAQUET_DES_REELS } from "./algebre-et-hasard.js";

const MODES = ["intervalle", "distance", "decimal", "familles", "evolution", "suite"];
const REGLAGES = { intervalle: ["intervalle", "zoom"], distance: ["centre", "bande"], decimal: [], familles: [], evolution: ["montee"], suite: ["taux"] };
const DEFAUTS = {
  intervalle: { intervalle: 1, zoom: 0 }, distance: { centre: 5, rayon: 2, bande: 0 }, decimal: {}, familles: {},
  evolution: { prix: 80, montee: 25 }, suite: { taux: 10 },
};
const BORNES = { intervalle: [1, 4], zoom: [0, 2], centre: [-5, 5], rayon: [1, 4], bande: [0, 1], prix: [10, 1000], montee: [10, 100], taux: [5, 50] };
// Les noms d'une valeur de réglage tiennent en 14 signes (le contrôleur de l'atelier le vérifie).
const VALEURS = {
  intervalle: [{ nom: "[18 ; 22]", valeur: 1 }, { nom: "[−2 ; 3[", valeur: 2 }, { nom: "]−∞ ; 1]", valeur: 3 }, { nom: "[0 ; +∞[", valeur: 4 }],
  zoom: [{ nom: "de loin", valeur: 0 }, { nom: "de près", valeur: 1 }, { nom: "de très près", valeur: 2 }],
  centre: [{ nom: "5", valeur: 5 }, { nom: "−5", valeur: -5 }],
  bande: [{ nom: "cachée", valeur: 0 }, { nom: "montrée", valeur: 1 }],
  montee: [{ nom: "+ 25 %", valeur: 25 }, { nom: "+ 100 %", valeur: 100 }, { nom: "+ 20 %", valeur: 20 }],
  taux: [{ nom: "+ 10 %", valeur: 10 }, { nom: "+ 20 %", valeur: 20 }],
};
// Ce qu'un objectif de fiche peut exiger, mode par mode.
const MESURABLES = {
  intervalle: ["x", "dedans"], distance: ["x", "ecart", "dedans", "trouves"], decimal: ["x", "decimal", "periode", "trouves"],
  familles: ["x", "famille", "ranges"], evolution: ["x", "final", "ecart"], suite: ["x", "coefficient", "double"],
};

// ---- Les intervalles (zero8) -------------------------------------------------------------
// Chaque intervalle : ses deux bords (« infini » quand il n'en a pas), ouvert ou fermé, son
// écriture, l'inégalité qu'il veut dire, et la fenêtre de la droite [de, a, pas]. Le deuxième a
// deux loupes, de plus en plus près de son bord 3, qui n'est pas dedans. La loupe garde la place du
// curseur sur la glissière, pas son nombre : les fenêtres sont choisies pour que le départ de la
// fiche (2,5, aux trois quarts) tombe juste sous le bord, sur 2,9 puis sur 2,999.
export const INTERVALLES = {
  1: { de: 18, a: 22, gauche: "ferme", droite: "ferme", ecrit: "[18 ; 22]", inegalite: "18 ≤ t ≤ 22", fenetre: [15, 25, 0.5], unite: " °C", variable: "t", axe: "t en °C" },
  2: { de: -2, a: 3, gauche: "ferme", droite: "ouvert", ecrit: "[−2 ; 3[", inegalite: "−2 ≤ x < 3", fenetre: [-5, 5, 0.5], zooms: [[2, 3.2, 0.05], [2.98, 3.005, 0.001]] },
  3: { de: -Infinity, a: 1, gauche: "infini", droite: "ferme", ecrit: "]−∞ ; 1]", inegalite: "x ≤ 1", fenetre: [-5, 5, 0.5] },
  4: { de: 0, a: Infinity, gauche: "ferme", droite: "infini", ecrit: "[0 ; +∞[", inegalite: "x ≥ 0", fenetre: [-5, 5, 0.5] },
};
/**
 * Dit si un nombre est dans un intervalle : un bord fermé est pris, un bord ouvert ne l'est pas.
 * Reçoit : I, un intervalle d'INTERVALLES ; x.  Renvoie : true ou false.
 */
export function dansLIntervalle(I, x) {
  const aGauche = I.gauche === "infini" || (I.gauche === "ferme" ? x >= I.de : x > I.de);
  const aDroite = I.droite === "infini" || (I.droite === "ferme" ? x <= I.a : x < I.a);
  return aGauche && aDroite;
}

// ---- La division posée (racine9) ---------------------------------------------------------
/**
 * Pose la division de 1 par q, comme à la main : à chaque chiffre, on multiplie le reste par
 * 10, on divise par q, on garde le nouveau reste. Les restes possibles sont 0, 1, …, q − 1 :
 * au bout de q chiffres au plus, soit un reste est nul (la division s'arrête), soit un reste
 * déjà vu revient, et les mêmes chiffres recommencent.
 * Reçoit : q, de 1 à 12.
 * Renvoie : { entier, chiffres, restes, arret, debut } : « restes[k] » est le reste après le
 *           chiffre k ; « debut » est le rang du premier chiffre qui se répète (−1 si arrêt).
 */
export function divisionPosee(q) {
  const chiffres = [], restes = [], vus = new Map();
  let reste = 1 % q;
  while (reste !== 0 && !vus.has(reste) && chiffres.length < 24) {
    vus.set(reste, chiffres.length);            // ce reste donne le chiffre de ce rang
    chiffres.push(Math.floor((reste * 10) / q));
    reste = (reste * 10) % q;
    restes.push(reste);
  }
  return { entier: Math.floor(1 / q), chiffres, restes, arret: reste === 0, debut: reste === 0 ? -1 : vus.get(reste), revient: reste };
}
/**
 * L'écriture à virgule de 1/q : « 0,125 », ou « 0,1666… » quand elle ne s'arrête pas (la
 * partie qui se répète est écrite jusqu'à six chiffres au moins).
 * Reçoit : q.  Renvoie : le texte.
 */
export function ecritureDecimale(q) {
  const D = divisionPosee(q);
  if (D.chiffres.length === 0) return String(D.entier);
  if (D.arret) return D.entier + "," + D.chiffres.join("");
  const periode = D.chiffres.slice(D.debut);
  const suite = [...D.chiffres];
  while (suite.length < 6) suite.push(...periode);
  return D.entier + "," + suite.join("") + "…";
}

// ---- Les familles de nombres (racine9) ---------------------------------------------------
// Les cinq familles, de la plus petite à la plus grande : chacune contient la précédente.
export const FAMILLES = [null,
  { lettre: "ℕ", nom: "un entier naturel" }, { lettre: "ℤ", nom: "un entier relatif" }, { lettre: "𝔻", nom: "un décimal" },
  { lettre: "ℚ", nom: "un rationnel" }, { lettre: "ℝ", nom: "un réel" }];
// Les douze nombres à ranger : leur écriture, ce qu'ils valent quand ça aide, leur plus petite famille.
export const A_RANGER = [
  { ecrit: "7", famille: 1 }, { ecrit: "−3", famille: 2 }, { ecrit: "0,5", famille: 3 }, { ecrit: "1/3", vaut: "0,333…", famille: 4 },
  { ecrit: "√2", vaut: "1,414…", famille: 5 }, { ecrit: "−12/4", vaut: "−3", famille: 2 }, { ecrit: "2,75", famille: 3 }, { ecrit: "π", vaut: "3,14159…", famille: 5 },
  { ecrit: "√9", vaut: "3", famille: 1 }, { ecrit: "22/7", vaut: "3,142857…", famille: 4 }, { ecrit: "−1/4", vaut: "−0,25", famille: 3 }, { ecrit: "0", famille: 1 },
];

// ---- Les évolutions (recette9) -----------------------------------------------------------
const centimes = (v) => Math.round(v * 100) / 100;
// Un coefficient multiplicateur écrit sans zéro inutile : « 1,25 », « 0,8 », « 2 ».
const coef = (c) => ecrire(c, 4);
// Les chiffres en exposant : 1,1⁷.
const EXPOSANTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const enExposant = (n) => String(n).split("").map((c) => EXPOSANTS[Number(c)]).join("");

// ---- La fenêtre, le curseur et ses crans --------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
/**
 * Ce que parcourt le curseur d'un mode : { de, a, pas }.
 * Reçoit : r, les réglages ; mode.
 */
export function fenetre(r, mode) {
  const en = ([de, a, pas]) => ({ de, a, pas });
  if (mode === "intervalle") { const I = INTERVALLES[r.intervalle]; return en(I.zooms && r.zoom > 0 ? I.zooms[r.zoom - 1] : I.fenetre); }
  if (mode === "distance") return en([-10, 10, 0.5]);
  if (mode === "decimal") return en([1, 12, 1]);
  if (mode === "familles") return en([0, A_RANGER.length - 1, 1]);
  if (mode === "evolution") return en([0, 60, 1]);
  return en([0, 12, 1]);
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
/**
 * Le nombre que montre le curseur, toujours sur un cran, arrondi au millionième.
 * Reçoit : r ; mode ; s, la position du curseur de 0 à 1.  Renvoie : x.
 */
export function valeurDuCurseur(r, mode, s) {
  const e = fenetre(r, mode);
  return Number((e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas).toFixed(6)) + 0;
}
export const sDeLaValeur = (r, mode, v) => { const e = fenetre(r, mode); return (v - e.de) / (e.a - e.de); };
// La droite des nombres et la glissière sont alignées : un nombre est au même x sur les deux.
export const DROITE = { gauche: 30, droite: 290, y: 140 };
function geometrie(r, mode) {
  if (mode === "intervalle" || mode === "distance") return { depart: { x: DROITE.gauche, y: 252 }, fin: { x: DROITE.droite, y: 252 } };
  return { depart: { x: 40, y: 252 }, fin: { x: 280, y: 252 } };
}
function ajuster(r, mode, s) { return auCran(s, crans(fenetre(r, mode))); }
/**
 * Où poser le curseur dans une fiche : le point de la glissière qui montre la valeur voulue.
 * Reçoit : donnee, la donnée de la fiche ({ mode, … }) ; valeur.  Renvoie : { x, y }, en pixels.
 */
export function departDuCurseur(donnee, valeur) {
  const r = regler(donnee), g = geometrie(r, donnee.mode);
  const s = Math.min(1, Math.max(0, sDeLaValeur(r, donnee.mode, valeur)));
  return { x: Math.round((g.depart.x + s * (g.fin.x - g.depart.x)) * 100) / 100, y: g.depart.y };
}

// Les essais : les nombres lâchés, gardés par l'état ({ x : ce qu'on en garde }), rangés par x.
const essaisDe = (etat) => Object.entries(etat?.vus ?? {}).map(([x, v]) => [Number(x), v]).sort((a, b) => a[0] - b[0]);
const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
// Le nombre de décimales d'un pas : 0,5 en a une, 0,005 en a trois.
function decimalesDe(pas) {
  let d = 0;
  while (d < 6 && Math.abs(pas * 10 ** d - Math.round(pas * 10 ** d)) > 1e-9) d++;
  return d;
}

// ---- Les mesures, mode par mode ----------------------------------------------------------
// Chacune renvoie les nombres du dessin, « garde » (ce que l'état note au lâcher) et les trois
// lignes du compteur.
function mesuresDeLIntervalle(r, s) {
  const I = INTERVALLES[r.intervalle], e = fenetre(r, "intervalle"), x = valeurDuCurseur(r, "intervalle", s);
  const decimales = decimalesDe(e.pas), dedans = dansLIntervalle(I, x) ? 1 : 0;
  const v = I.variable ?? "x", unite = I.unite ?? "", ecrit = ecrire(x, decimales) + unite;
  // Le verdict, et la raison quand on est pile sur un bord.
  let verdict = dedans ? "dans " + I.ecrit : "hors de " + I.ecrit;
  if (x === I.de || x === I.a) verdict += dedans ? " : le bord est compris" : " : le bord est exclu";
  return { x, dedans, garde: dedans, jauge: null, lignes: [I.ecrit + " : " + I.inegalite, v + " = " + ecrit, verdict] };
}
function mesuresDeLaDistance(r, s, etat) {
  const c = r.centre, d = r.rayon, x = valeurDuCurseur(r, "distance", s), ecart = Math.abs(x - c), dedans = ecart <= d ? 1 : 0;
  const trouves = essaisDe(etat).filter(([, e]) => e === d).length;
  // |x − 5| ou |x + 5| : la distance entre x et le centre.
  const nb = (v) => relatif(v, Number.isInteger(v) ? 0 : 1), ecriture = (v) => "|" + v + (c >= 0 ? " − " + c : " + " + -c) + "|";
  const difference = x - c;
  const calcul = ecriture(nb(x)) + (difference < 0 ? " = |" + nb(difference) + "|" : "") + " = " + nb(ecart);
  const ou = ecart === d ? "pile à " + d + " de " + nb(c) : ecart < d ? "à moins de " + d + " de " + nb(c) : "à plus de " + d + " de " + nb(c);
  return { x, ecart, dedans, trouves, garde: ecart, jauge: null, lignes: ["la distance de x à " + nb(c) + " : " + ecriture("x"), calcul, ou + (trouves > 0 ? " · " + pluriel(trouves, "trouvé") : "")] };
}
function mesuresDuDecimal(r, s, etat) {
  const q = valeurDuCurseur(r, "decimal", s), D = divisionPosee(q), decimal = D.arret ? 1 : 0;
  const periode = D.arret ? 0 : D.chiffres.length - D.debut;
  const trouves = essaisDe(etat).filter(([, v]) => v === 1).length;
  const famille = q === 1 ? "un entier : dans ℕ" : decimal ? "un décimal : dans 𝔻" : "pas décimal : dans ℚ, pas dans 𝔻";
  const comment = q === 1 ? "1/1 = 1 : rien après la virgule" : decimal ? "reste 0 : la division s'arrête" : "le reste " + D.revient + " revient : ça recommence";
  return { x: q, decimal, periode, trouves, garde: decimal, jauge: null, lignes: ["1/" + q + " = " + ecritureDecimale(q), comment, famille] };
}
function mesuresDesFamilles(r, s, etat) {
  const k = valeurDuCurseur(r, "familles", s), N = A_RANGER[k], F = FAMILLES[N.famille];
  const ranges = essaisDe(etat).length;
  const autres = FAMILLES.slice(N.famille + 1).map((f) => f.lettre);
  const suite = autres.length === 0 ? "dans ℝ seulement : ni fraction ni décimal" : "et donc aussi dans " + autres.join(", ").replace(/, ([^,]*)$/, " et $1");
  return { x: k, famille: N.famille, ranges, garde: N.famille, jauge: null, lignes: [N.vaut ? N.ecrit + " = " + N.vaut : N.ecrit, F.nom + " : dans " + F.lettre, suite] };
}
function mesuresDeLEvolution(r, s) {
  const t = valeurDuCurseur(r, "evolution", s), P = r.prix, h = r.montee;
  const monte = centimes(P * (1 + h / 100)), final = centimes(monte * (1 - t / 100)), ecart = centimes(final - P);
  const euros = (v) => nombre(v, Number.isInteger(v) ? 0 : 2) + " €";
  const verdict = ecart === 0 ? "retour au prix de départ" : ecart < 0 ? "trop bas de " + euros(-ecart) : "il manque " + euros(ecart) + " de remise";
  return {
    x: t, final, ecart, monte, coefficient: (1 + h / 100) * (1 - t / 100), garde: final, jauge: null,
    lignes: ["+ " + h + " % puis − " + t + " %", euros(P) + " × " + coef(1 + h / 100) + " × " + coef(1 - t / 100) + " = " + euros(final), verdict],
  };
}
function mesuresDeLaSuite(r, s) {
  const n = valeurDuCurseur(r, "suite", s), c1 = 1 + r.taux / 100, coefficient = c1 ** n, valeur = centimes(100 * coefficient);
  const double = coefficient >= 2 ? 1 : 0, gain = centimes((coefficient - 1) * 100);
  return {
    x: n, coefficient, valeur, double, garde: valeur, jauge: null,
    lignes: ["+ " + r.taux + " %, " + n + " fois de suite", "100 × " + coef(c1) + enExposant(n) + " = " + nombre(valeur, Number.isInteger(valeur) ? 0 : 2), "+ " + nombre(gain, Number.isInteger(gain) ? 0 : 2) + " % : " + (double ? "plus du double" : "pas encore le double")],
  };
}
function mesures(r, mode, s, etat = {}) {
  if (mode === "intervalle") return mesuresDeLIntervalle(r, s);
  if (mode === "distance") return mesuresDeLaDistance(r, s, etat);
  if (mode === "decimal") return mesuresDuDecimal(r, s, etat);
  if (mode === "familles") return mesuresDesFamilles(r, s, etat);
  if (mode === "evolution") return mesuresDeLEvolution(r, s);
  return mesuresDeLaSuite(r, s);
}

// ---- Ce qui vit entre deux images : les essais -------------------------------------------
// Un essai s'inscrit quand on LÂCHE le curseur, après l'avoir touché une fois (comme dans le
// monde des fonctions) : traîner d'un bout à l'autre ne range pas tout d'un coup.
function etatDeDepart() { return { vus: {}, touche: false }; }
function avancer(etat, dt, { m, tenu }) {
  if (tenu) { etat.touche = true; return; }
  if (etat.touche) etat.vus[m.x] = m.garde;
}

// ---- Le dessin -------------------------------------------------------------------------------
const VERT = COULEURS.vert, ROUGE = COULEURS.rouge, GRIS = "#a9a49a";
// La droite des nombres, de « de » à « a » : un trait, des graduations, leurs nombres.
// Renvoie : X(v), la place d'un nombre sur la droite.
// « pas » : { etiquette, fin } pour imposer les graduations, sinon elles se calculent.
function droiteGraduee(ctx, de, a, y = DROITE.y, nom = null, pas = null) {
  const X = (v) => DROITE.gauche + ((v - de) / (a - de)) * (DROITE.droite - DROITE.gauche), g = pas ?? graduations(de, a);
  ctx.save();
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(DROITE.gauche - 12, y); ctx.lineTo(DROITE.droite + 12, y); ctx.stroke();
  ctx.lineWidth = 1; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  const decimales = decimalesDe(g.etiquette);
  for (const v of multiples(de, a, g.fin)) { ctx.beginPath(); ctx.moveTo(X(v), y - 4); ctx.lineTo(X(v), y + 4); ctx.stroke(); }
  for (const v of multiples(de, a, g.etiquette)) { ctx.lineWidth = v === 0 ? 2.5 : 1.4; ctx.beginPath(); ctx.moveTo(X(v), y - 6); ctx.lineTo(X(v), y + 6); ctx.stroke(); ctx.fillText(relatif(v, decimales), X(v), y + 20); }
  ctx.restore();
  if (nom) texteAuHalo(ctx, nom, DROITE.droite + 10, y - 12, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  return X;
}
// Un crochet sur la droite, en x : ses deux becs vers l'intérieur de l'intervalle s'il est
// fermé (le bord est pris), vers l'extérieur s'il est ouvert. « versLaDroite » : où regardent les becs.
// Il descend moins qu'il ne monte : sous la droite, à 12 pixels, commencent les nombres.
function crochet(ctx, x, y, versLaDroite, teinte) {
  const b = versLaDroite ? 7 : -7;
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = 3; ctx.lineJoin = "miter";
  ctx.beginPath(); ctx.moveTo(x + b, y - 15); ctx.lineTo(x, y - 15); ctx.lineTo(x, y + 9); ctx.lineTo(x + b, y + 9); ctx.stroke(); ctx.restore();
}
// Un point de la droite : un disque, vert dedans, rouge dehors.
function pointDeLaDroite(ctx, x, y, teinte, rayon = 6) {
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rayon, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
}
// Une flèche de x1 à x2 (horizontale), sa pointe en x2.
function pointe(ctx, x1, x2, y, teinte) {
  const d = Math.sign(x2 - x1);
  ctx.save(); ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - d * 6, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - d * 8, y - 5); ctx.lineTo(x2 - d * 8, y + 5); ctx.closePath(); ctx.fill(); ctx.restore();
}

// L'intervalle : la droite, le morceau épais entre ses crochets, le point du curseur, les essais.
function dessinerLIntervalle(ctx, g, m, o) {
  const r = o.r, I = INTERVALLES[r.intervalle], e = fenetre(r, "intervalle"), y = DROITE.y;
  // Sans loupe, un nombre par cran entier ; avec la loupe, les graduations se calculent.
  const X = droiteGraduee(ctx, e.de, e.a, y, I.axe ?? null, r.zoom > 0 && I.zooms ? null : { etiquette: 1, fin: 0.5 });
  // Le morceau de droite qui est dans l'intervalle, coupé aux bords de la fenêtre.
  const de = Math.max(e.de, I.de), a = Math.min(e.a, I.a);
  if (de < a) {
    ctx.save(); ctx.strokeStyle = o.accent; ctx.globalAlpha = 0.45; ctx.lineWidth = 9; ctx.lineCap = "butt";
    ctx.beginPath(); ctx.moveTo(X(de), y); ctx.lineTo(X(a), y); ctx.stroke(); ctx.restore();
  }
  // Les bords visibles : un crochet sur la graduation du bord.
  const bord = (v, cote) => {
    if (v < e.de || v > e.a) return;
    const ferme = (cote === "gauche" ? I.gauche : I.droite) === "ferme";
    crochet(ctx, X(v), y, cote === "gauche" ? ferme : !ferme, ENCRE);
  };
  if (I.gauche !== "infini") bord(I.de, "gauche");
  if (I.droite !== "infini") bord(I.a, "droite");
  // Le côté infini : le morceau file jusqu'au bout de la droite, une pointe, et l'infini écrit
  // au-dessus de la pointe (dessous, il tomberait sur le dernier nombre de la droite).
  if (I.droite === "infini" && I.de < e.a) { pointe(ctx, DROITE.droite, DROITE.droite + 16, y, o.accent); texteAuHalo(ctx, "+∞", DROITE.droite + 16, y - 12, { gras: true, alignement: "right", teinte: o.accent }); }
  if (I.gauche === "infini" && I.a > e.de) { pointe(ctx, DROITE.gauche, DROITE.gauche - 16, y, o.accent); texteAuHalo(ctx, "−∞", DROITE.gauche - 16, y - 12, { gras: true, alignement: "left", teinte: o.accent }); }
  // L'inégalité, sous la droite.
  texteAuHalo(ctx, I.ecrit + " veut dire " + I.inegalite, 160, y + 50, { gras: true, taille: 13 });
  // Les essais : un petit point au-dessus de la droite, vert dedans, rouge dehors.
  for (const [v, dedans] of essaisDe(o.etat)) if (v >= e.de && v <= e.a) pointDeLaDroite(ctx, X(v), y - 28, dedans ? VERT : ROUGE, 4);
  // Le nombre du curseur, sur la droite.
  pointDeLaDroite(ctx, X(m.x), y, m.dedans ? VERT : ROUGE, 7);
  glissiere(ctx, g, o.s, o.accent, e, { etiquettes: false });
}

// La distance : la droite, le centre (cuivre), l'arc de x au centre et sa longueur, la bande.
function dessinerLaDistance(ctx, g, m, o) {
  const r = o.r, e = fenetre(r, "distance"), y = DROITE.y, c = r.centre, d = r.rayon;
  const X = droiteGraduee(ctx, e.de, e.a, y, null, { etiquette: 5, fin: 1 });
  const nb = (v) => relatif(v, Number.isInteger(v) ? 0 : 1);
  if (r.bande === 1) {
    ctx.save(); ctx.strokeStyle = o.accent; ctx.globalAlpha = 0.45; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(X(c - d), y); ctx.lineTo(X(c + d), y); ctx.stroke(); ctx.restore();
    crochet(ctx, X(c - d), y, true, ENCRE); crochet(ctx, X(c + d), y, false, ENCRE);
    const ecriture = c >= 0 ? "|x − " + c + "|" : "|x + " + -c + "|";
    texteAuHalo(ctx, ecriture + " ≤ " + d + " : x dans [" + nb(c - d) + " ; " + nb(c + d) + "]", 160, y + 50, { gras: true, taille: 13 });
  }
  // Le centre : un losange cuivre, et son nombre au-dessus.
  ctx.save(); ctx.fillStyle = CUIVRE; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(X(c), y - 8); ctx.lineTo(X(c) + 7, y); ctx.lineTo(X(c), y + 8); ctx.lineTo(X(c) - 7, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  // L'arc qui va du centre au nombre, et sa longueur écrite au sommet.
  if (m.x !== c) {
    const x1 = X(c), x2 = X(m.x), h = Math.min(46, 14 + Math.abs(x2 - x1) * 0.35);
    ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1, y - 2); ctx.quadraticCurveTo((x1 + x2) / 2, y - 2 * h, x2, y - 2); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, nb(m.ecart), (x1 + x2) / 2, y - h - 6, { gras: true, taille: 13, teinte: o.accent });
  }
  // Les essais : vert à la distance cherchée ou moins, rouge plus loin.
  for (const [v, ecart] of essaisDe(o.etat)) pointDeLaDroite(ctx, X(v), y + 30, ecart <= d ? VERT : ROUGE, 4);
  pointDeLaDroite(ctx, X(m.x), y, m.dedans ? VERT : ROUGE, 7);
  glissiere(ctx, g, o.s, o.accent, e, { etiquettes: false });
}

// La division posée : les chiffres après la virgule, les restes dessous, puis tous les restes possibles.
function dessinerLeDecimal(ctx, g, m, o) {
  const q = m.x, D = divisionPosee(q), accent = o.accent;
  // Douze chiffres au plus : ceux de la division, puis la période recopiée, plus pâle.
  const montres = [...D.chiffres];
  if (!D.arret) { const p = D.chiffres.slice(D.debut); while (montres.length < 12) montres.push(...p); }
  const affiches = montres.slice(0, 11), largeur = 18, x0 = 88, y = 96;
  // Une virgule seulement s'il y a des chiffres après elle (1/1 = 1, sans virgule).
  texteAuHalo(ctx, "1/" + q + " = " + D.entier + (D.chiffres.length > 0 ? "," : ""), x0 - 6, y + 6, { gras: true, taille: 16, alignement: "right" });
  ctx.save();
  affiches.forEach((chiffre, k) => {
    const x = x0 + k * largeur, premier = k < D.chiffres.length, dansLaPeriode = !D.arret && k >= D.debut;
    // La période : un fond de la couleur de l'île, plus pâle quand elle est recopiée.
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y - 13, largeur - 2, 26);
    if (dansLaPeriode) { ctx.fillStyle = accent; ctx.globalAlpha = premier ? 0.2 : 0.08; ctx.fillRect(x, y - 13, largeur - 2, 26); ctx.globalAlpha = 1; }
    if (dansLaPeriode && premier) { ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.strokeRect(x, y - 13, largeur - 2, 26); }
    ctx.fillStyle = premier ? ENCRE : GRIS; ctx.font = "bold 16px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(chiffre), x + (largeur - 2) / 2, y + 6);
  });
  ctx.restore();
  if (!D.arret) texteAuHalo(ctx, "…", x0 + affiches.length * largeur + 4, y + 6, { gras: true, taille: 16, alignement: "left" });
  // Sous chaque chiffre de la division, le reste qui suit.
  texteAuHalo(ctx, "restes", x0 - 6, y + 32, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  D.restes.forEach((reste, k) => { if (k < 11) texteAuHalo(ctx, String(reste), x0 + k * largeur + (largeur - 2) / 2, y + 32, { taille: 11, teinte: reste === 0 ? VERT : ENCRE_DOUCE, gras: reste === 0 }); });
  // Tous les restes possibles, de 0 à q − 1 : ceux qu'on a rencontrés sont allumés.
  const rencontres = new Set([1 % q, ...D.restes]), pas = Math.min(24, 260 / q), xr = 160 - (pas * (q - 1)) / 2, yr = 196;
  texteAuHalo(ctx, "les restes possibles, de 0 à " + (q - 1), 160, yr - 22, { taille: 11, teinte: ENCRE_DOUCE });
  ctx.save();
  for (let k = 0; k < q; k++) {
    const allume = rencontres.has(k), x = xr + k * pas;
    ctx.fillStyle = allume ? (k === 0 ? VERT : accent) : "#ffffff"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, yr, 9, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = allume ? "#ffffff" : ENCRE_DOUCE; ctx.font = "bold 10px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(k), x, yr + 3.5);
  }
  ctx.restore();
  // Les q déjà essayés, au-dessus de la glissière : vert si 1/q est décimal.
  const e = fenetre(o.r, "decimal");
  for (const [v, decimal] of essaisDe(o.etat)) pointDeLaDroite(ctx, g.depart.x + ((v - e.de) / (e.a - e.de)) * (g.fin.x - g.depart.x), g.depart.y - 18, decimal ? VERT : ROUGE, 4);
  glissiere(ctx, g, o.s, accent, e);
}

// Les familles : cinq cadres emboîtés, du plus grand (ℝ) au plus petit (ℕ). Chaque nombre rangé
// s'écrit dans la bande de sa famille ; celui du curseur est en couleur.
const CADRES = [0, 1, 2, 3, 4].map((k) => ({ gauche: 8 + 26 * k, droite: 312 - 26 * k, haut: 68 + 16 * k, bas: 234 - 16 * k }));
export function placeDansLaFamille(k) {
  const N = A_RANGER[k], rang = 5 - N.famille, C = CADRES[rang];
  const voisins = A_RANGER.map((n, i) => [n, i]).filter(([n]) => n.famille === N.famille).map(([, i]) => i), j = voisins.indexOf(k);
  // ℕ, le plus petit cadre : les nombres au milieu ; les autres, dans la bande du haut.
  if (rang === 4) return { x: 160 + (j - (voisins.length - 1) / 2) * 30, y: C.haut + 26 };
  return { x: C.gauche + 44 + j * 40, y: C.haut + 10 };
}
function dessinerLesFamilles(ctx, g, m, o) {
  ctx.save();
  CADRES.forEach((C, rang) => {
    ctx.fillStyle = rang % 2 === 0 ? "#ffffff" : "#f6f3ec"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(C.gauche, C.haut, C.droite - C.gauche, C.bas - C.haut, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ENCRE; ctx.font = "bold 14px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(FAMILLES[5 - rang].lettre, C.gauche + 8, C.haut + 14);
  });
  ctx.restore();
  const etiquette = (k, enCouleur) => {
    const { x, y } = placeDansLaFamille(k), texte = A_RANGER[k].ecrit;
    ctx.save(); ctx.font = "bold 11px system-ui, sans-serif"; const l = ctx.measureText(texte).width + 10;
    ctx.fillStyle = enCouleur ? o.accent : "#ffffff"; ctx.strokeStyle = enCouleur ? ENCRE : ENCRE_DOUCE; ctx.lineWidth = enCouleur ? 2 : 1;
    ctx.beginPath(); ctx.roundRect(x - l / 2, y - 8, l, 13, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = enCouleur ? "#ffffff" : ENCRE; ctx.textAlign = "center"; ctx.fillText(texte, x, y + 2.5); ctx.restore();
  };
  for (const [k] of essaisDe(o.etat)) if (k !== m.x) etiquette(k, false);
  etiquette(m.x, true);
  glissiere(ctx, g, o.s, o.accent, fenetre(o.r, "familles"), { etiquettes: false });
}

// Une barre de prix, posée sur la ligne de base, avec sa valeur au-dessus et son nom dessous.
function barre(ctx, x, base, hauteur, largeur, teinte, valeur, nom) {
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.fillRect(x - largeur / 2, base - hauteur, largeur, hauteur); ctx.strokeRect(x - largeur / 2, base - hauteur, largeur, hauteur); ctx.restore();
  if (valeur) texteAuHalo(ctx, valeur, x, base - hauteur - 7, { gras: true });
  if (nom) texteAuHalo(ctx, nom, x, base + 14, { taille: 10, teinte: ENCRE_DOUCE });
}
// La pastille d'un coefficient, sur une flèche entre deux barres.
function coefficientEntre(ctx, x1, x2, y, texte) {
  pointe(ctx, x1, x2, y, ENCRE_DOUCE);
  ctx.save(); ctx.font = "bold 12px system-ui, sans-serif"; const l = ctx.measureText(texte).width + 12;
  ctx.fillStyle = "rgba(242, 193, 78, 0.85)"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect((x1 + x2) / 2 - l / 2, y - 22, l, 18, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.textAlign = "center"; ctx.fillText(texte, (x1 + x2) / 2, y - 9); ctx.restore();
}
function dessinerLEvolution(ctx, g, m, o) {
  const r = o.r, P = r.prix, base = 214, plusHaut = P * 2, k = 120 / plusHaut;
  const euros = (v) => nombre(v, Number.isInteger(v) ? 0 : 2) + " €";
  // Le prix de départ, en pointillés sur toute la largeur : la ligne à retrouver.
  ctx.save(); ctx.strokeStyle = GRIS; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(24, base - P * k); ctx.lineTo(300, base - P * k); ctx.stroke(); ctx.restore();
  // Trois barres de 36 pixels, assez écartées pour que la pastille d'un coefficient tienne entre deux.
  barre(ctx, 56, base, P * k, 36, "#d9d5cb", euros(P), "au départ");
  barre(ctx, 160, base, m.monte * k, 36, COULEURS.jaune, euros(m.monte), "après la hausse");
  barre(ctx, 264, base, m.final * k, 36, m.ecart === 0 ? VERT : o.accent, euros(m.final), "après la remise");
  coefficientEntre(ctx, 78, 138, base - 44, "× " + coef(1 + r.montee / 100));
  coefficientEntre(ctx, 182, 242, base - 44, "× " + coef(1 - m.x / 100));
  glissiere(ctx, g, o.s, o.accent, fenetre(r, "evolution"));
}
function dessinerLaSuite(ctx, g, m, o) {
  const r = o.r, base = 214, max = 100 * (1 + r.taux / 100) ** 12, k = 140 / max, n = 12, pas = 240 / (n + 1);
  // Le double, en pointillés.
  ctx.save(); ctx.strokeStyle = VERT; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(24, base - 200 * k); ctx.lineTo(300, base - 200 * k); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, "le double : 200", 26, base - 200 * k - 6, { taille: 10, alignement: "left", teinte: VERT });
  for (let j = 0; j <= n; j++) {
    const v = 100 * (1 + r.taux / 100) ** j, x = 40 + pas / 2 + j * pas;
    ctx.save();
    if (j <= m.x) { ctx.fillStyle = o.accent; ctx.globalAlpha = j === m.x ? 1 : 0.35; ctx.fillRect(x - pas * 0.35, base - v * k, pas * 0.7, v * k); ctx.globalAlpha = 1; }
    ctx.strokeStyle = j <= m.x ? ENCRE : "#d9d5cb"; ctx.lineWidth = 1.2; ctx.strokeRect(x - pas * 0.35, base - v * k, pas * 0.7, v * k);
    ctx.restore();
  }
  const x = 40 + pas / 2 + m.x * pas;
  texteAuHalo(ctx, nombre(m.valeur, Number.isInteger(m.valeur) ? 0 : 1), x, base - m.valeur * k - 7, { gras: true });
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(24, base); ctx.lineTo(300, base); ctx.stroke(); ctx.restore();
  glissiere(ctx, g, o.s, o.accent, fenetre(r, "suite"));
}

function dessiner(ctx, g, m, o) {
  const dessins = { intervalle: dessinerLIntervalle, distance: dessinerLaDistance, decimal: dessinerLeDecimal, familles: dessinerLesFamilles, evolution: dessinerLEvolution, suite: dessinerLaSuite };
  dessins[o.mode](ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const REELS = {
  monde: "reels", nom: "le monde des réels",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Changer d'intervalle, de centre, de hausse ou de taux efface les essais : ils ne valent plus rien.
  regler, mesures, geometrie, ajuster, etatDeDepart, avancer, refaire: ["intervalle", "centre", "montee", "taux"], dessiner,
};

// 19 décembre 2026, la première, P3 : la suite définie par récurrence (escaliers9), dans algebre-et-hasard.js.
brancherLesModes(REELS, PAQUET_DES_REELS);
