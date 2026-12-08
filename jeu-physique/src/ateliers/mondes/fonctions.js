/*
  LE MONDE DES FONCTIONS (8 décembre 2026, pour « La boîte noire », au lycée)
  ===========================================================================
  Le premier monde du lycée. Jérôme a décidé le 8 décembre que toutes les étapes du lycée se
  jouent dans un atelier ; celui-ci commence avec les deux premières étapes de l'île.

  Un monde sans moteur, comme celui de la balance : le premier corps est un CURSEUR qu'on traîne
  sur une glissière, le compteur écrit en haut à droite, le dessin montre. Deux modes :

    machine  : la boîte noire. Le curseur choisit le nombre qu'on glisse dans la fente ; la
               boîte rend sa sortie, son IMAGE. La boîte est fermée (on ne voit pas la recette)
               ou ouverte. Chaque nombre LÂCHÉ s'inscrit au carnet, sous la boîte : c'est un
               essai. Quand la fiche dit quelle sortie on cherche (« cherche »), le compteur
               compte ses antécédents trouvés ;
    portrait : le repère. Le curseur choisit x ; le point (x ; f(x)) s'allume, avec ses deux
               lectures en pointillés. Chaque x lâché laisse son point : en les posant tous, on
               voit le portrait de la machine se dessiner. « courbe » relie tout d'un trait ;
               « cherche » trace la droite horizontale d'une sortie, pour lire ses antécédents.

  Trois machines, les mêmes dans les deux modes :
    1 : f(x) = 2x + 1, celle de la carte (3 donne 7, 5 donne 11, 10 donne 21, −½ donne 0) ;
    2 : f(x) = x², où une sortie a deux antécédents (3 et −3 donnent 9) ;
    3 : une machine SANS RECETTE, connue seulement par son tableau de valeurs, comme le veut la
        définition de Dirichlet (1837, la pastille de la carte) : « une sortie pour chaque entrée,
        peu importe la recette ». Entre deux entiers, sa courbe est lissée (voir valeurDuPortrait).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, auCran, texteAuHalo } from "./commun.js";
import { relatif } from "./nombres.js";

const MODES = ["machine", "portrait"];
const REGLAGES = { machine: ["machine", "boite"], portrait: ["machine", "courbe"] };
// « cherche » vaut null quand la fiche ne cherche aucune sortie : le compteur compte alors les essais.
const DEFAUTS = { machine: { machine: 1, boite: 0, cherche: null }, portrait: { machine: 1, courbe: 0, cherche: null } };
const BORNES = { machine: [1, 3], boite: [0, 1], courbe: [0, 1], cherche: [-10, 100] };
// Des noms neutres pour les machines : la boîte est noire, son nom ne doit rien trahir.
// Une fiche du mode « portrait » peut donner les siens (« 2x + 1 », « x² ») dans son réglage.
const VALEURS = {
  machine: [{ nom: "la boîte A", valeur: 1 }, { nom: "la boîte B", valeur: 2 }, { nom: "la boîte C", valeur: 3 }],
  boite: [{ nom: "fermée", valeur: 0 }, { nom: "ouverte", valeur: 1 }],
  courbe: [{ nom: "les points", valeur: 0 }, { nom: "la courbe", valeur: 1 }],
};
const MESURABLES = { machine: ["x", "image", "trouves", "essais"], portrait: ["x", "image", "trouves", "points"] };

// ---- Les machines ----------------------------------------------------------------------
// Le tableau de la machine sans recette : ses sorties pour x = 0, 1, 2… 8. La sortie 2 y a quatre
// antécédents entiers (1, 4, 6 et 8), et la courbe lissée ne repasse par 2 nulle part ailleurs.
export const TABLEAU_SANS_RECETTE = [4, 2, 0, 1, 2, 3, 2, 1, 2];

/**
 * La sortie de la machine sans recette, pour n'importe quel x de 0 à 8.
 * Aux entiers, c'est le tableau. Entre deux entiers, une courbe douce (une interpolation de
 * Hermite : la pente en chaque entier est celle qui joint ses deux voisins), pour que le portrait
 * ressemble à une courbe et pas à une ligne brisée.
 * Reçoit : x, un nombre de 0 à 8.
 * Renvoie : la sortie.
 */
export function valeurDuPortrait(x) {
  const T = TABLEAU_SANS_RECETTE, n = T.length - 1;
  const v = Math.min(n, Math.max(0, x));
  const k = Math.min(n - 1, Math.floor(v)), t = v - k;
  // La pente en un entier : celle de ses deux voisins (d'un seul côté aux deux bouts).
  const pente = (i) => (i === 0 ? T[1] - T[0] : i === n ? T[n] - T[n - 1] : (T[i + 1] - T[i - 1]) / 2);
  const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t, h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2;
  return h00 * T[k] + h10 * pente(k) + h01 * T[k + 1] + h11 * pente(k + 1);
}

// Chaque machine : sa recette (null : il n'y en a pas), sa formule, et ce que parcourt le curseur
// dans chaque mode ([de, a, pas]), avec la hauteur du repère du portrait ([bas, haut]).
export const MACHINES = {
  1: { recette: "2x + 1", f: (x) => 2 * x + 1, machine: [-2, 10, 0.5], portrait: [-2, 4, 0.5], hauteur: [-3, 9] },
  2: { recette: "x²", f: (x) => x * x, machine: [-4, 4, 1], portrait: [-3, 3, 0.5], hauteur: [-1, 9] },
  3: { recette: null, f: valeurDuPortrait, machine: [0, 8, 1], portrait: [0, 8, 1], hauteur: [-1, 5] },
};

// Écrit un nombre à la française, avec au plus deux décimales et sans zéro inutile : « 0,25 », « −3 ».
export function ecrire(v) {
  const r = Math.round(v * 100) / 100;
  const decimales = Number.isInteger(r) ? 0 : Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? 1 : 2;
  return relatif(r, decimales);
}
const egaux = (a, b) => Math.abs(a - b) < 1e-9;

function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
const etendue = (r, mode) => { const [de, a, pas] = MACHINES[r.machine][mode]; return { de, a, pas }; };
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
/**
 * Le nombre que montre le curseur, toujours sur un cran.
 * Reçoit : r, les réglages ; mode ; s, la position du curseur de 0 à 1.
 * Renvoie : x.
 */
export function valeurDuCurseur(r, mode, s) {
  const e = etendue(r, mode);
  return e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
}
// La position du curseur (de 0 à 1) qui montre la valeur v : pour poser le curseur dans un essai.
export const sDeLaValeur = (r, mode, v) => { const e = etendue(r, mode); return (v - e.de) / (e.a - e.de); };

// Les essais : les entrées lâchées et leurs sorties, gardées par l'état ({ x : sortie }).
const essaisDe = (etat) => Object.entries(etat?.vus ?? {}).map(([x, y]) => [Number(x), y]).sort((a, b) => a[0] - b[0]);

function mesures(r, mode, s, etat = {}) {
  const M = MACHINES[r.machine], x = valeurDuCurseur(r, mode, s), image = M.f(x);
  const essais = essaisDe(etat);
  const cherche = typeof r.cherche === "number" ? r.cherche : null;
  // Les antécédents trouvés : les entrées lâchées dont la sortie est celle qu'on cherche.
  const trouves = cherche === null ? 0 : essais.filter(([, y]) => egaux(y, cherche)).length;
  const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
  if (mode === "machine") {
    const premiere = r.boite === 1 ? (M.recette ? "f(x) = " + M.recette : "pas de recette : un tableau") : "la boîte est fermée";
    const troisieme = cherche === null ? pluriel(essais.length, "essai") : "antécédents de " + ecrire(cherche) + " : " + trouves;
    return { x, image, essais: essais.length, trouves, jauge: null, lignes: [premiere, "f(" + ecrire(x) + ") = " + ecrire(image), troisieme] };
  }
  const premiere = M.recette ? "f(x) = " + M.recette : "une machine sans recette";
  const troisieme = cherche === null ? pluriel(essais.length, "point") + " " + (essais.length > 1 ? "posés" : "posé") : "f(x) = " + ecrire(cherche) + " : " + pluriel(trouves, "trouvé");
  return { x, image, points: essais.length, trouves, jauge: null, lignes: [premiere, "x = " + ecrire(x) + " : f(x) = " + ecrire(image), troisieme] };
}

// Le repère du portrait : la place qu'il prend dans la vue (sous le compteur), et ses échelles.
export const CADRE = { gauche: 40, droite: 300, haut: 66, bas: 226 };
export function echelles(r) {
  const [de, a] = MACHINES[r.machine].portrait, [bas, haut] = MACHINES[r.machine].hauteur, C = CADRE;
  return {
    X: (v) => C.gauche + ((v - de) / (a - de)) * (C.droite - C.gauche),
    Y: (v) => C.bas - ((v - bas) / (haut - bas)) * (C.bas - C.haut),
    de, a, bas, haut,
  };
}
function geometrie(r, mode) {
  if (mode === "portrait") return { depart: { x: CADRE.gauche, y: 252 }, fin: { x: CADRE.droite, y: 252 } };
  return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
}
function ajuster(r, mode, s) { return auCran(s, crans(etendue(r, mode))); }

// ---- Ce qui vit entre deux images : les essais -----------------------------------------
// Un essai s'inscrit quand on LÂCHE le curseur, pas pendant qu'on le traîne : sans cela, glisser
// d'un bout à l'autre « trouverait » tous les antécédents d'un coup. La position de départ ne
// compte pas : il faut avoir touché le curseur une fois.
function etatDeDepart() { return { vus: {}, touche: false }; }
function avancer(etat, dt, { m, tenu }) {
  if (tenu) { etat.touche = true; return; }
  if (etat.touche) etat.vus[m.x] = m.image;
}

// ---- Le dessin ------------------------------------------------------------------------
const SECONDE = COULEURS.bleu;      // la droite de la sortie cherchée, jamais de la couleur de l'île
const DOUX = "#e6e2d8";             // le quadrillage

// La glissière : un trait à crans, les essais marqués d'un point au-dessus, le bouton.
function glissiere(ctx, g, s, accent, { de, a, pas }, { etiquettes = true, essais = [] } = {}) {
  const { depart: p, fin: q } = g, n = Math.round((a - de) / pas), X = (v) => p.x + ((v - de) / (a - de)) * (q.x - p.x);
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  const saut = a - de > 10 ? 2 : 1;
  for (let k = 0; k <= n; k++) {
    const v = de + k * pas, x = X(v), entier = Number.isInteger(v);
    ctx.beginPath(); ctx.moveTo(x, p.y + 7); ctx.lineTo(x, p.y + (entier ? 12 : 10)); ctx.stroke();
    if (etiquettes && entier && (v - de) % saut === 0) ctx.fillText(relatif(v), x, p.y + 23);
  }
  ctx.fillStyle = accent;
  for (const [v] of essais) { ctx.beginPath(); ctx.arc(X(v), p.y - 15, 3.5, 0, 2 * Math.PI); ctx.fill(); }
  const x = p.x + s * (q.x - p.x);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, p.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// Une case de nombre : l'entrée (pleine, à la couleur de l'île) ou la sortie (blanche).
function caseDeNombre(ctx, x, y, texte, fond, encre, legende) {
  ctx.save();
  ctx.font = "bold 16px system-ui, sans-serif";
  const largeur = Math.max(48, ctx.measureText(texte).width + 18);
  ctx.fillStyle = fond; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - largeur / 2, y - 17, largeur, 34, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = encre; ctx.textAlign = "center"; ctx.fillText(texte, x, y + 6);
  ctx.restore();
  texteAuHalo(ctx, legende, x, y - 25, { taille: 11, teinte: ENCRE_DOUCE });
}
function fleche(ctx, x1, x2, y) {
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.fillStyle = ENCRE_DOUCE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - 6, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - 8, y - 5); ctx.lineTo(x2 - 8, y + 5); ctx.closePath(); ctx.fill(); ctx.restore();
}
// La boîte noire : fermée, un grand « f » ; ouverte, sa recette (ou l'aveu qu'elle n'en a pas).
function boiteNoire(ctx, M, ouverte) {
  const x = 112, y = 76, l = 96, h = 72;
  ctx.save();
  ctx.fillStyle = "rgba(31, 36, 48, 0.18)"; ctx.beginPath(); ctx.ellipse(x + l / 2, y + h + 8, l / 2, 5, 0, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.roundRect(x, y, l, h, 10); ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 8, y + 3); ctx.lineTo(x + l - 8, y + 3); ctx.stroke();
  // Les deux fentes.
  ctx.fillStyle = "#5c6370"; ctx.fillRect(x - 3, y + h / 2 - 9, 6, 18); ctx.fillRect(x + l - 3, y + h / 2 - 9, 6, 18);
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  if (!ouverte) { ctx.font = "italic bold 34px Georgia, serif"; ctx.fillText("f", x + l / 2, y + h / 2 + 12); }
  else if (M.recette) { ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillText("f(x) =", x + l / 2, y + h / 2 - 4); ctx.font = "bold 17px system-ui, sans-serif"; ctx.fillText(M.recette, x + l / 2, y + h / 2 + 17); }
  else { ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillText("pas de recette :", x + l / 2, y + h / 2 - 2); ctx.fillText("un tableau", x + l / 2, y + h / 2 + 14); }
  ctx.restore();
}
// Le carnet : les essais en deux lignes, x et f(x), les sept derniers au plus, rangés par x.
// La colonne d'une sortie cherchée est verte.
function carnet(ctx, essais, cherche) {
  const montres = essais.slice(-7), y = 186, colonne = 34, x0 = 160 - ((montres.length + 1) * colonne) / 2;
  if (montres.length === 0) { texteAuHalo(ctx, "lâche le curseur : l'essai s'inscrit ici", 160, y + 6, { taille: 11, teinte: ENCRE_DOUCE }); return; }
  ctx.save();
  ctx.lineWidth = 1.2; ctx.strokeStyle = ENCRE_DOUCE; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center";
  const cases = [["x", "f(x)", false], ...montres.map(([x, v]) => [ecrire(x), ecrire(v), cherche !== null && egaux(v, cherche)])];
  cases.forEach(([haut, bas, vert], k) => {
    const cx = x0 + k * colonne;
    if (vert) { ctx.fillStyle = "rgba(63, 174, 124, 0.25)"; ctx.fillRect(cx, y - 16, colonne, 40); }
    ctx.strokeRect(cx, y - 16, colonne, 20); ctx.strokeRect(cx, y + 4, colonne, 20);
    ctx.fillStyle = k === 0 ? ENCRE_DOUCE : ENCRE; ctx.fillText(haut, cx + colonne / 2, y - 2); ctx.fillText(bas, cx + colonne / 2, y + 18);
  });
  ctx.restore();
}

// Le repère du portrait : le quadrillage, les axes et leurs nombres.
function repere(ctx, E) {
  const C = CADRE;
  ctx.save();
  ctx.strokeStyle = DOUX; ctx.lineWidth = 1;
  for (let v = Math.ceil(E.de); v <= E.a; v++) { ctx.beginPath(); ctx.moveTo(E.X(v), C.haut); ctx.lineTo(E.X(v), C.bas); ctx.stroke(); }
  for (let v = Math.ceil(E.bas); v <= E.haut; v++) { ctx.beginPath(); ctx.moveTo(C.gauche, E.Y(v)); ctx.lineTo(C.droite, E.Y(v)); ctx.stroke(); }
  // Les axes passent par zéro quand zéro est dans le cadre, sinon le long du bord.
  const x0 = E.de <= 0 && E.a >= 0 ? E.X(0) : C.gauche, y0 = E.bas <= 0 && E.haut >= 0 ? E.Y(0) : C.bas;
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(C.gauche, y0); ctx.lineTo(C.droite + 4, y0); ctx.moveTo(x0, C.bas); ctx.lineTo(x0, C.haut - 4); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif";
  const sautY = E.haut - E.bas > 8 ? 2 : 1;
  ctx.textAlign = "center";
  for (let v = Math.ceil(E.de); v <= E.a; v++) if (v !== 0) ctx.fillText(relatif(v), E.X(v), y0 + 12);
  ctx.textAlign = "right";
  for (let v = Math.ceil(E.bas); v <= E.haut; v++) if (v !== 0 && v % sautY === 0) ctx.fillText(relatif(v), x0 - 4, E.Y(v) + 3.5);
  ctx.textAlign = "right"; ctx.fillText("0", x0 - 4, y0 + 12);
  ctx.restore();
}
// La courbe entière, échantillonnée finement et coupée au cadre.
function courbe(ctx, M, E, teinte) {
  const C = CADRE;
  ctx.save();
  ctx.beginPath(); ctx.rect(C.gauche, C.haut - 6, C.droite - C.gauche, C.bas - C.haut + 12); ctx.clip();
  ctx.strokeStyle = teinte; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.beginPath();
  for (let k = 0; k <= 240; k++) { const v = E.de + ((E.a - E.de) * k) / 240, px = E.X(v), py = E.Y(M.f(v)); if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.stroke();
  ctx.restore();
}

function dessiner(ctx, g, m, o) {
  const r = o.r, mode = o.mode, accent = o.accent, M = MACHINES[r.machine], essais = essaisDe(o.etat);
  const cherche = typeof r.cherche === "number" ? r.cherche : null;
  if (mode === "machine") {
    caseDeNombre(ctx, 52, 112, ecrire(m.x), accent, "#ffffff", "entre");
    fleche(ctx, 80, 108, 112);
    boiteNoire(ctx, M, r.boite === 1);
    fleche(ctx, 212, 240, 112);
    caseDeNombre(ctx, 272, 112, ecrire(m.image), "#ffffff", ENCRE, "sort");
    carnet(ctx, essais, cherche);
    glissiere(ctx, g, o.s, accent, etendue(r, mode), { essais });
  } else {
    const E = echelles(r);
    repere(ctx, E);
    if (cherche !== null) {
      // La droite de la sortie cherchée, et son nom au bout.
      ctx.save(); ctx.strokeStyle = SECONDE; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(CADRE.gauche, E.Y(cherche)); ctx.lineTo(CADRE.droite, E.Y(cherche)); ctx.stroke(); ctx.restore();
    }
    if (r.courbe === 1) courbe(ctx, M, E, accent);
    // Les points posés : pleins ; ceux qui tombent sur la sortie cherchée, cerclés de vert.
    ctx.save();
    for (const [v, y] of essais) {
      ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(E.X(v), E.Y(y), 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      if (cherche !== null && egaux(y, cherche)) { ctx.strokeStyle = COULEURS.vert; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(E.X(v), E.Y(y), 9, 0, 2 * Math.PI); ctx.stroke(); }
    }
    ctx.restore();
    // Le point du curseur et ses deux lectures : monter de x jusqu'au point, puis lire à gauche.
    const px = E.X(m.x), py = E.Y(m.image), x0 = E.de <= 0 && E.a >= 0 ? E.X(0) : CADRE.gauche, y0 = E.bas <= 0 && E.haut >= 0 ? E.Y(0) : CADRE.bas;
    ctx.save();
    ctx.strokeStyle = "#a9a49a"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(px, y0); ctx.lineTo(px, py); ctx.lineTo(x0, py); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 6.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
    // L'étiquette du point : à droite du point dans la moitié gauche du cadre, à gauche sinon ;
    // au-dessus du point, sauf tout en haut du cadre, où elle passerait sur les lignes du compteur.
    const aDroite = px < (CADRE.gauche + CADRE.droite) / 2, enDessous = py < CADRE.haut + 20;
    texteAuHalo(ctx, "(" + ecrire(m.x) + " ; " + ecrire(m.image) + ")", px + (aDroite ? 12 : -12), enDessous ? py + 22 : py - 10, { gras: true, alignement: aDroite ? "left" : "right" });
    if (cherche !== null) texteAuHalo(ctx, "y = " + ecrire(cherche), CADRE.droite, E.Y(cherche) - 6, { gras: true, taille: 11, alignement: "right", teinte: SECONDE });
    glissiere(ctx, g, o.s, accent, etendue(r, mode), { etiquettes: false, essais });
  }
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const FONCTIONS = {
  monde: "fonctions", nom: "le monde des fonctions",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler, mesures, geometrie, ajuster, etatDeDepart, avancer, refaire: ["machine"], dessiner,
};
