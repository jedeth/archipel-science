/*
  LE MONDE DU PYTHON (9 décembre 2026, pour « Le python », au lycée)
  ==================================================================
  Le sixième monde du lycée. Il porte deux étapes de seconde de l'île « Le python » : python7
  (« La liste ») et python12 (« Le dé dans la machine »). Un monde sans moteur, comme les autres
  mondes à curseur : le premier corps est un CURSEUR qu'on traîne sur une glissière, le compteur
  écrit en haut à droite, le dessin montre ; ici, en plus, une CONSOLE noire écrit ce que Python
  répondrait. Trois modes :

    liste  (python7)  : la liste classe = ['Ana', 'Bilal', 'Chloé', 'Dina', 'Eli'], une case par
                prénom, numérotée à partir de 0. Le curseur choisit l'indice i ; la console tape
                classe[i] et répond le prénom, ou IndexError quand i dépasse le dernier indice.
                Le réglage « liste » ajoute 'Farid' au bout (classe.append('Farid')) ;
    boucle (python7)  : for prenom in classe: print(prenom). Le curseur compte les tours faits ;
                la boucle passe sur chaque case, une fois chacune, puis s'arrête toute seule ;
    de     (python12) : le programme qui lance n dés avec randint(1, 6) et compte chaque face
                dans une liste. Le curseur choisit n, de 10 à 10 000 ; six barres montrent les
                comptes, le pointillé la valeur attendue n ÷ 6. Le réglage « exécution » relance
                le programme : les comptes changent, ils fluctuent autour de n ÷ 6, et de moins
                en moins, en proportion, quand n grandit.

  Les lancers sont tirés par suiteAuHasard (commun.js) : une même exécution redonne toujours les
  mêmes dés, comme un programme qu'on aurait lancé avec random.seed.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo, suiteAuHasard } from "./commun.js";
import { ecrire, glissiere } from "./fonctions.js";
import { glissiereNommee } from "./hasard.js";

const MODES = ["liste", "boucle", "de"];
const REGLAGES = { liste: ["liste"], boucle: ["liste"], de: ["execution"] };
const DEFAUTS = { liste: { liste: 1 }, boucle: { liste: 1 }, de: { execution: 1 } };
const BORNES = { liste: [1, 2], execution: [1, 3] };
// Les noms d'une valeur de réglage tiennent en 14 signes (le contrôleur de l'atelier le vérifie).
const VALEURS = {
  liste: [{ nom: "la classe", valeur: 1 }, { nom: "après append", valeur: 2 }],
  execution: [{ nom: "1re exécution", valeur: 1 }, { nom: "2e exécution", valeur: 2 }, { nom: "3e exécution", valeur: 3 }],
};
// Ce qu'un objectif de fiche peut exiger, mode par mode.
const MESURABLES = { liste: ["x", "existe"], boucle: ["x", "ecrits", "fini"], de: ["x", "six", "ecart"] };

// Les couleurs de la console : un fond d'encre, le code en gris clair, les réponses en jaune.
const CODE = "#cfd3da", REPONSE = COULEURS.jaune, ERREUR = "#ff9b9b";
const MACHINE = "12px ui-monospace, Menlo, Consolas, monospace";

// ---- La liste (python7) -------------------------------------------------------------------
// La classe, et la même après classe.append('Farid') : un prénom de plus, au bout.
export const LISTES = { 1: ["Ana", "Bilal", "Chloé", "Dina", "Eli"], 2: ["Ana", "Bilal", "Chloé", "Dina", "Eli", "Farid"] };
// Le rang d'un élément dit comme on le dit : 1er, 2e, 3e…
const rang = (n) => (n === 1 ? "1er" : n + "e");

// ---- Le dé dans la machine (python12) -------------------------------------------------------
export const LANCERS = [10, 50, 100, 500, 1000, 5000, 10000];
const DEJA_LANCES = new Map();
/**
 * Ce que compte le programme après n lancers : combien de 1, de 2… de 6.
 * Reçoit : execution (1 à 3) ; n, un des LANCERS.
 * Renvoie : un tableau de six entiers, dont la somme fait n.
 */
export function comptes(execution, n) {
  const cle = execution + "/" + n;
  if (!DEJA_LANCES.has(cle)) {
    const hasard = suiteAuHasard(7000 + 100 * execution + LANCERS.indexOf(n)), compte = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const face = 1 + Math.floor(hasard() * 6);       // randint(1, 6) : un entier de 1 à 6
      compte[face - 1] += 1;                            // la face 1 va dans la case 0 : les indices partent de 0
    }
    DEJA_LANCES.set(cle, compte);
  }
  return DEJA_LANCES.get(cle);
}

// ---- La fenêtre, le curseur et ses crans --------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
// Le curseur parcourt l'indice i (de 0 au premier indice qui n'existe pas), les tours de la
// boucle (de 0 à un par prénom), ou le rang d'un nombre de lancers dans LANCERS.
export function fenetre(r, mode) {
  if (mode === "de") return { de: 0, a: LANCERS.length - 1, pas: 1 };
  return { de: 0, a: LISTES[r.liste].length, pas: 1 };
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
export function valeurDuCurseur(r, mode, s) {
  const e = fenetre(r, mode), cran = e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
  return mode === "de" ? LANCERS[cran] : cran;
}
export const sDeLaValeur = (r, mode, v) => {
  const e = fenetre(r, mode), cran = mode === "de" ? LANCERS.indexOf(v) : v;
  return (cran - e.de) / (e.a - e.de);
};
function geometrie() { return { depart: { x: 40, y: 252 }, fin: { x: 280, y: 252 } }; }
function ajuster(r, mode, s) { return auCran(s, crans(fenetre(r, mode))); }
/**
 * Où poser le curseur dans une fiche : le point de la glissière qui montre la valeur voulue.
 * Reçoit : donnee ({ mode, … }) ; valeur (un indice, un nombre de tours, ou de lancers).  Renvoie : { x, y }.
 */
export function departDuCurseur(donnee, valeur) {
  const r = regler(donnee), g = geometrie(), s = Math.min(1, Math.max(0, sDeLaValeur(r, donnee.mode, valeur)));
  return { x: Math.round((g.depart.x + s * (g.fin.x - g.depart.x)) * 100) / 100, y: g.depart.y };
}

// ---- Les mesures ------------------------------------------------------------------------
function mesures(r, mode, s) {
  const v = valeurDuCurseur(r, mode, s);
  if (mode === "liste") {
    const L = LISTES[r.liste], existe = v < L.length ? 1 : 0;
    return { x: v, existe, lignes: ["len(classe) vaut " + L.length, "indices de 0 à " + (L.length - 1), existe ? "classe[" + v + "] : le " + rang(v + 1) + " prénom" : "classe[" + v + "] : il n'existe pas"] };
  }
  if (mode === "boucle") {
    const L = LISTES[r.liste], fini = v === L.length ? 1 : 0;
    const tour = v === 0 ? "avant le premier tour" : "tour " + v + " : prenom vaut '" + L[v - 1] + "'";
    return { x: v, ecrits: v, fini, lignes: ["for prenom in classe:", tour, fini ? "fin : " + L.length + " tours, un par prénom" : L.length - v + " prénom" + (L.length - v > 1 ? "s" : "") + " à venir"] };
  }
  const c = comptes(r.execution, v), six = c[5];
  // L'écart : la plus grande distance entre la fréquence d'une face et 1/6, en points de pourcentage.
  const ecart = Math.max(...c.map((k) => Math.abs(k / v - 1 / 6))) * 100;
  return { x: v, six, ecart, lignes: [nombre(v) + " lancers", "six : " + nombre(six) + " fois, " + ecrire((100 * six) / v, 1) + " %", "écart à 1/6 : " + ecrire(ecart, 1) + " point" + (ecart >= 2 ? "s" : "") + " au plus"] };
}

// ---- Le dessin : la liste en cases, la console ---------------------------------------------
// Les cases de la liste, côte à côte, numérotées au-dessus ; une case fantôme, en pointillés,
// pour le premier indice qui n'existe pas. « choisie » : la case désignée (de la couleur de l'île) ;
// « passees » : combien de cases la boucle a déjà visitées (voilées) ; « y » : le haut des cases.
function cases(ctx, L, o, { choisie = null, passees = 0, y = 96 } = {}) {
  const largeur = 40, depart = (320 - (L.length + 1) * largeur) / 2;
  texteAuHalo(ctx, "classe =", depart, y - 18, { gras: true, taille: 11, alignement: "left", teinte: ENCRE_DOUCE });
  ctx.save(); ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "center";
  for (let i = 0; i <= L.length; i++) {
    const x = depart + i * largeur, fantome = i === L.length, actif = i === choisie, passe = i < passees;
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "bold 10px system-ui, sans-serif"; ctx.fillText(String(i), x + largeur / 2, y - 5);
    ctx.font = "11px system-ui, sans-serif";
    ctx.lineWidth = actif ? 2.5 : 1.3; ctx.strokeStyle = actif ? ENCRE : ENCRE_DOUCE;
    if (fantome) ctx.setLineDash([3, 3]);
    ctx.fillStyle = actif ? o.accent : "#ffffff";
    ctx.beginPath(); ctx.rect(x, y, largeur, 32); if (!fantome) ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    if (passe && !actif) { ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = o.accent; ctx.fillRect(x + 1, y + 1, largeur - 2, 30); ctx.restore(); }
    ctx.fillStyle = actif ? "#ffffff" : fantome ? ENCRE_DOUCE : ENCRE;
    ctx.fillText(fantome ? "?" : L[i], x + largeur / 2, y + 20);
  }
  ctx.restore();
  // Une petite flèche sous la case choisie.
  if (choisie !== null) {
    const x = depart + choisie * largeur + largeur / 2;
    ctx.save(); ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.moveTo(x, y + 36); ctx.lineTo(x - 6, y + 45); ctx.lineTo(x + 6, y + 45); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
// La console : un rectangle d'encre, et des lignes [texte, couleur] écrites à la machine, une
// tous les « pas » pixels.
function console(ctx, haut, bas, lignes, { pas = 18 } = {}) {
  ctx.save();
  ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.roundRect(16, haut, 288, bas - haut, 6); ctx.fill();
  ctx.font = MACHINE; ctx.textAlign = "left";
  lignes.forEach(([texte, couleur], k) => { ctx.fillStyle = couleur; ctx.fillText(texte, 28, haut + 20 + pas * k); });
  ctx.restore();
}

function dessinerLaListe(ctx, g, m, o) {
  const L = LISTES[o.r.liste];
  cases(ctx, L, o, { choisie: m.x });
  console(ctx, 156, 222, [[">>> classe[" + m.x + "]", CODE], m.existe ? ["'" + L[m.x] + "'", REPONSE] : ["IndexError: list index out of range", ERREUR]], { pas: 22 });
  glissiere(ctx, g, o.s, o.accent, fenetre(o.r, "liste"), { etiquettes: true });
}

function dessinerLaBoucle(ctx, g, m, o) {
  const L = LISTES[o.r.liste];
  cases(ctx, L, o, { choisie: m.x > 0 ? m.x - 1 : null, passees: m.x });
  // Le code, puis ce que la boucle a écrit : trois prénoms par colonne, sous le code.
  const ecrits = L.slice(0, m.x).map((p) => [p, REPONSE]);
  console(ctx, 150, 234, [["for prenom in classe:", CODE], ["    print(prenom)", CODE]], { pas: 16 });
  ctx.save(); ctx.font = MACHINE; ctx.textAlign = "left"; ctx.fillStyle = REPONSE;
  ecrits.forEach(([p], k) => ctx.fillText(p, k < 3 ? 28 : 150, 150 + 56 + 16 * (k % 3) - 2));
  ctx.restore();
  glissiere(ctx, g, o.s, o.accent, fenetre(o.r, "boucle"), { etiquettes: true });
}

function dessinerLeDe(ctx, g, m, o) {
  const c = comptes(o.r.execution, m.x), attendu = m.x / 6;
  console(ctx, 62, 132, [["compte = [0, 0, 0, 0, 0, 0]", CODE], ["for i in range(" + m.x + "):", CODE], ["    face = randint(1, 6)", CODE], ["    compte[face - 1] += 1", CODE]], { pas: 15 });
  // Six barres, à la même échelle : la plus haute (ou une fois et demie l'attendu) prend 70 pixels.
  const base = 222, H = 70 / Math.max(...c, 1.5 * attendu), X = (k) => 70 + 36 * k;
  ctx.save();
  for (let k = 0; k < 6; k++) {
    const h = c[k] * H;
    ctx.fillStyle = k === 5 ? o.accent : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(X(k) - 12, base - h, 24, h); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ENCRE; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(k + 1), X(k), base + 13);
  }
  // Ce qu'on attend : n ÷ 6 lancers par face, en pointillés.
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(48, base - attendu * H); ctx.lineTo(272, base - attendu * H); ctx.stroke();
  ctx.restore();
  // Le compte de chaque face, au-dessus de sa barre : écrit après le pointillé, sur un halo
  // blanc, pour que le pointillé ne le barre pas quand la barre arrive à sa hauteur.
  for (let k = 0; k < 6; k++) texteAuHalo(ctx, nombre(c[k]), X(k), base - c[k] * H - 4, { taille: 9, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "n ÷ 6", 275, base - attendu * H + 4, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  glissiereNommee(ctx, g, o.s, o.accent, LANCERS.length - 1, [[0, "10"], [2, "100"], [4, "1 000"], [6, "10 000"]]);
}

function dessiner(ctx, g, m, o) {
  if (o.mode === "liste") dessinerLaListe(ctx, g, m, o);
  else if (o.mode === "boucle") dessinerLaBoucle(ctx, g, m, o);
  else dessinerLeDe(ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const PYTHON = {
  monde: "python", nom: "le monde du python",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Ajouter un prénom change le nombre de crans : le curseur repart de neuf.
  regler, mesures, geometrie, ajuster, refaire: ["liste"], dessiner,
};
