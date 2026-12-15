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

  Et, le 14 décembre 2026, deux modes pour les étapes du collège de l'île (essais dans
  python-college.test.js) :

    condition (python3) : un programme qui choisit selon la vitesse, avec if, elif et else. Le
                curseur règle la vitesse, de 0 à 100 ; Python pose les questions dans l'ordre,
                écrit True ou False à côté de chacune, et seule la branche de la première
                question vraie s'allume. Les autres restent écrites, éteintes. Le réglage
                « branches » choisit le programme : deux branches (if, else) ou trois (if, elif,
                else). Les questions dans l'ordre inverse, le piège de la fiche, restent sur une
                feuille : l'atelier donnerait la réponse ;
    tortue    (python4) : for i in range(n): forward(100), puis left(virage). Le curseur règle
                n, le nombre de tours, de 0 à 8 ; la tortue trace un trait par tour, et le
                compteur dit quand elle est revenue à son point de départ. Le réglage « virage »
                change l'angle : un quart de tour fait un carré, un tiers de tour un triangle.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo, suiteAuHasard } from "./commun.js";
import { ecrire, glissiere } from "./fonctions.js";
import { glissiereNommee } from "./hasard.js";

const MODES = ["liste", "boucle", "de", "condition", "tortue"];
const REGLAGES = { liste: ["liste"], boucle: ["liste"], de: ["execution"], condition: ["branches"], tortue: ["virage"] };
const DEFAUTS = { liste: { liste: 1 }, boucle: { liste: 1 }, de: { execution: 1 }, condition: { branches: 1 }, tortue: { virage: 90 } };
const BORNES = { liste: [1, 2], execution: [1, 3], branches: [1, 2], virage: [30, 180] };
// Les noms d'une valeur de réglage tiennent en 14 signes (le contrôleur de l'atelier le vérifie).
const VALEURS = {
  liste: [{ nom: "la classe", valeur: 1 }, { nom: "après append", valeur: 2 }],
  execution: [{ nom: "1re exécution", valeur: 1 }, { nom: "2e exécution", valeur: 2 }, { nom: "3e exécution", valeur: 3 }],
  branches: [{ nom: "if, else", valeur: 1 }, { nom: "if, elif, else", valeur: 2 }],
  virage: [{ nom: "left(90)", valeur: 90 }, { nom: "left(120)", valeur: 120 }, { nom: "left(72)", valeur: 72 }, { nom: "left(60)", valeur: 60 }],
};
// Ce qu'un objectif de fiche peut exiger, mode par mode.
const MESURABLES = { liste: ["x", "existe"], boucle: ["x", "ecrits", "fini"], de: ["x", "six", "ecart"], condition: ["x", "sortie", "branche", "questions"], tortue: ["x", "fermee"] };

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

// ---- La condition (python3, au collège) ----------------------------------------------------
// Les deux programmes du réglage « branches ». Une branche : la vitesse qu'il faut dépasser
// (« seuil » : sa question est « vitesse > seuil ») et ce qu'elle affiche. La dernière, le else,
// n'a pas de question : elle prend tout ce que les autres ont laissé.
export const AIGUILLAGES = {
  1: [{ seuil: 50, affiche: "Freiner" }, { affiche: "Accélérer" }],
  2: [{ seuil: 50, affiche: "Freiner" }, { seuil: 30, affiche: "Garder" }, { affiche: "Accélérer" }],
};
// Ce qui s'affiche, numéroté pour un objectif de fiche.
export const SORTIES = { Freiner: 1, Garder: 2, "Accélérer": 3 };
/**
 * Exécute un des deux programmes, comme Python : il pose les questions dans l'ordre, et la
 * première qui répond True choisit la branche ; les questions suivantes ne sont même pas posées.
 * Reçoit : branches (1 ou 2), le programme ; vitesse, un nombre.
 * Renvoie : { branche (le rang de la branche exécutée, 1 pour le if), reponses (une par question :
 *           true, false, ou null quand elle n'a pas été posée), questions (combien ont été posées),
 *           affiche (le mot écrit à l'écran) }.
 */
export function executerLaCondition(branches, vitesse) {
  const B = AIGUILLAGES[branches], reponses = B.filter((b) => b.seuil !== undefined).map(() => null);
  let branche = B.length;                                  // le else, si aucune question ne répond True
  for (let k = 0; k < reponses.length; k++) {
    reponses[k] = vitesse > B[k].seuil;
    if (reponses[k]) { branche = k + 1; break; }           // la première vraie gagne : Python s'arrête là
  }
  return { branche, reponses, questions: reponses.filter((r) => r !== null).length, affiche: B[branche - 1].affiche };
}
// Les lignes du programme, telles qu'on les écrit en Python : la vitesse, puis chaque question et
// sa ligne décalée. Chaque ligne : [texte, rang de la branche, est-ce une question ?].
export function lignesDeLaCondition(branches, vitesse) {
  const lignes = [["vitesse = " + vitesse, 0, false]];
  AIGUILLAGES[branches].forEach((b, k) => {
    const question = b.seuil === undefined ? "else:" : (k === 0 ? "if" : "elif") + " vitesse > " + b.seuil + ":";
    lignes.push([question, k + 1, b.seuil !== undefined], ['    print("' + b.affiche + '")', k + 1, false]);
  });
  return lignes;
}

// ---- La tortue (python4, au collège) -------------------------------------------------------
/**
 * Le chemin de la tortue après n tours de « for i in range(n): forward(pas), left(virage) ».
 * Comme le module turtle de Python : départ en (0 ; 0), le nez vers l'est, y vers le haut, et
 * left tourne dans le sens inverse des aiguilles d'une montre.
 * Reçoit : n, le nombre de tours ; virage, l'angle de left, en degrés ; pas, la longueur d'un trait.
 * Renvoie : { points (n + 1 points : le départ, puis la tortue à la fin de chaque trait), cap
 *           (la direction de son nez à la fin, en degrés) }.
 */
export function cheminDeLaTortue(n, virage, pas = 100) {
  let x = 0, y = 0, cap = 0;
  const points = [{ x, y }];
  for (let i = 0; i < n; i++) {
    x += pas * Math.cos((cap * Math.PI) / 180);
    y += pas * Math.sin((cap * Math.PI) / 180);
    points.push({ x, y });
    cap = (cap + virage) % 360;
  }
  return { points, cap };
}
// Combien de tours il faut pour que la tortue revienne à son départ, le nez dans le même sens :
// le plus petit n tel que n × virage soit un nombre entier de tours complets (360°). Un virage
// qui ne ferme rien en 360 tours (33,3°, écrit à la main dans une fiche) : Infinity.
export function toursPourFermer(virage) {
  for (let n = 1; n <= 360; n++) {
    const reste = (n * virage) % 360;
    if (Math.min(reste, 360 - reste) < 1e-9) return n;
  }
  return Infinity;
}

// ---- La fenêtre, le curseur et ses crans --------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
// Le curseur parcourt l'indice i (de 0 au premier indice qui n'existe pas), les tours de la
// boucle (de 0 à un par prénom), ou le rang d'un nombre de lancers dans LANCERS. Au collège : la
// vitesse, de 0 à 100 de 5 en 5 (30 et 50, les bords des questions, sont des crans), ou les tours
// de la tortue, de 0 à 8 (assez pour fermer l'hexagone, ou faire deux fois le carré).
export function fenetre(r, mode) {
  if (mode === "de") return { de: 0, a: LANCERS.length - 1, pas: 1 };
  if (mode === "condition") return { de: 0, a: 100, pas: 5 };
  if (mode === "tortue") return { de: 0, a: 8, pas: 1 };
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
  if (mode === "condition") return mesuresDeLaCondition(r, v);
  if (mode === "tortue") return mesuresDeLaTortue(r, v);
  const c = comptes(r.execution, v), six = c[5];
  // L'écart : la plus grande distance entre la fréquence d'une face et 1/6, en points de pourcentage.
  const ecart = Math.max(...c.map((k) => Math.abs(k / v - 1 / 6))) * 100;
  return { x: v, six, ecart, lignes: [nombre(v) + " lancers", "six : " + nombre(six) + " fois, " + ecrire((100 * six) / v, 1) + " %", "écart à 1/6 : " + ecrire(ecart, 1) + " point" + (ecart >= 2 ? "s" : "") + " au plus"] };
}
// La condition : la vitesse, le nombre de questions que Python a dû poser, et ce qu'il affiche.
function mesuresDeLaCondition(r, v) {
  const e = executerLaCondition(r.branches, v);
  return {
    x: v, sortie: SORTIES[e.affiche], branche: e.branche, questions: e.questions,
    lignes: ["vitesse vaut " + v, e.questions + (e.questions > 1 ? " questions posées" : " question posée"), "écran : " + e.affiche],
  };
}
// La tortue : les tours faits, et si elle est revenue à son départ (le nez dans le même sens).
function mesuresDeLaTortue(r, n) {
  const fermer = toursPourFermer(r.virage), fermee = n > 0 && n % fermer === 0 ? 1 : 0;
  let etat;
  if (n === 0) etat = "rien n'est tracé";
  else if (n < fermer) etat = "pas encore fermée";
  else if (n === fermer) etat = "revenue au départ";
  else etat = fermee ? "fermée, et tracée " + (n / fermer === 2 ? "deux" : n / fermer) + " fois" : "elle repasse sur ses traits";
  return { x: n, fermee, lignes: ["range(" + n + ") : " + (n === 0 ? "aucun tour" : n + (n > 1 ? " tours" : " tour")), etat] };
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
// Depuis le 14 décembre 2026, elle peut ne prendre que la gauche de la vue (« gauche », « largeur ») :
// la tortue dessine à droite. Sans ces deux nombres, elle est comme avant, sur toute la largeur.
function console(ctx, haut, bas, lignes, { pas = 18, gauche = 16, largeur = 288 } = {}) {
  ctx.save();
  ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.roundRect(gauche, haut, largeur, bas - haut, 6); ctx.fill();
  ctx.font = MACHINE; ctx.textAlign = "left";
  lignes.forEach(([texte, couleur], k) => { ctx.fillStyle = couleur; ctx.fillText(texte, gauche + 12, haut + 20 + pas * k); });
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

// ---- Le dessin de la condition (python3) ---------------------------------------------------
// Le programme dans la console : la ligne exécutée en jaune, avec un petit repère ; les autres
// branches éteintes, mais toujours écrites. À droite de chaque question, la réponse de Python :
// True, False, ou « pas posée » quand une question plus haut a déjà répondu True.
const ETEINT = "#7d8594", VRAI = "#8fe3b0";
function dessinerLaCondition(ctx, g, m, o) {
  const e = executerLaCondition(o.r.branches, m.x), lignes = lignesDeLaCondition(o.r.branches, m.x);
  const haut = 66, pas = 18, bas = haut + 20 + pas * (lignes.length - 1) + 12;
  // La couleur d'une ligne : la question et la vitesse en gris clair ; la branche choisie en jaune ;
  // les lignes des autres branches éteintes (le else aussi, quand il n'est pas pris).
  const teinte = ([, branche, question]) => (branche === 0 || question ? CODE : branche === e.branche ? REPONSE : ETEINT);
  console(ctx, haut, bas, lignes.map((l) => [l[0], teinte(l)]), { pas });
  ctx.save();
  ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "right";
  let question = 0;
  lignes.forEach(([texte, branche, estUneQuestion], k) => {
    const y = haut + 20 + pas * k;
    if (estUneQuestion) {
      const r = e.reponses[question++];
      ctx.fillStyle = r === null ? ETEINT : r ? VRAI : ERREUR;
      ctx.fillText(r === null ? "pas posée" : r ? "True" : "False", 292, y);
    }
    // Le repère de la ligne exécutée : un petit triangle jaune dans la marge de la console.
    if (branche === e.branche && !estUneQuestion && texte.startsWith("    ")) {
      ctx.fillStyle = REPONSE; ctx.beginPath(); ctx.moveTo(19, y - 9); ctx.lineTo(25, y - 4.5); ctx.lineTo(19, y); ctx.closePath(); ctx.fill();
    }
  });
  ctx.restore();
  glissiere(ctx, g, o.s, o.accent, fenetre(o.r, "condition"), { etiquettes: true });
}

// ---- Le dessin de la tortue (python4) --------------------------------------------------------
// À gauche, la boucle dans la console, et les valeurs que i a prises, une case par tour. À droite,
// la fenêtre de la tortue : un trait par tour ; un trait refait (la tortue repasse) en tirets de
// la couleur de l'île ; la tortue elle-même, un triangle qui montre où pointe son nez.
const FENETRE_DE_LA_TORTUE = { gauche: 192, haut: 66, largeur: 112, hauteur: 160 };
function dessinerLaTortue(ctx, g, m, o) {
  const n = m.x, virage = o.r.virage, fermer = toursPourFermer(virage);
  // Le programme entier, qui tourne tel quel en Python : la tortue d'abord (from turtle import *).
  const lignes = ["from turtle import *", "for i in range(" + n + "):", "    forward(100)", "    left(" + virage + ")"];
  console(ctx, 66, 146, lignes.map((texte) => [texte, CODE]), { pas: 16, gauche: 16, largeur: 166 });
  // Les valeurs de i : 0, 1, 2… une case par tour fait.
  ctx.save();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.fillText(n === 0 ? "i n'a pris aucune valeur" : "i a pris les valeurs :", 16, 168);
  for (let k = 0; k < n; k++) {
    const x = 16 + 18 * k;
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.rect(x, 176, 15, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ENCRE; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(String(k), x + 7.5, 189);
  }
  ctx.restore();
  // La fenêtre : la figure fermée tient dedans, quel que soit le virage (l'échelle en dépend).
  const F = FENETRE_DE_LA_TORTUE, tour = cheminDeLaTortue(Math.min(fermer, 360), virage).points;
  const xs = tour.map((p) => p.x), ys = tour.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = 0.82 * Math.min(F.largeur / (x1 - x0), F.hauteur / (y1 - y0));
  const X = (x) => F.gauche + F.largeur / 2 + k * (x - (x0 + x1) / 2), Y = (y) => F.haut + F.hauteur / 2 - k * (y - (y0 + y1) / 2);
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(F.gauche - 4, F.haut - 4, F.largeur + 8, F.hauteur + 8, 6); ctx.fill(); ctx.stroke();
  const { points, cap } = cheminDeLaTortue(n, virage);
  ctx.fillStyle = COULEURS.gris; ctx.beginPath(); ctx.arc(X(0), Y(0), 4.5, 0, 2 * Math.PI); ctx.fill();
  ctx.lineCap = "round"; ctx.lineWidth = 3;
  for (let t = 0; t < n; t++) {
    const refait = t >= fermer;
    ctx.strokeStyle = refait ? o.accent : ENCRE; ctx.setLineDash(refait ? [7, 5] : []);
    ctx.beginPath(); ctx.moveTo(X(points[t].x), Y(points[t].y)); ctx.lineTo(X(points[t + 1].x), Y(points[t + 1].y)); ctx.stroke();
  }
  ctx.setLineDash([]);
  // La tortue : un triangle pointé dans la direction de son nez (le cap, compté vers le haut).
  const ici = points[n], a = (-cap * Math.PI) / 180, bout = (angle, r) => [X(ici.x) + r * Math.cos(a + angle), Y(ici.y) + r * Math.sin(a + angle)];
  ctx.fillStyle = o.accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(...bout(0, 11)); ctx.lineTo(...bout(2.5, 8)); ctx.lineTo(...bout(-2.5, 8)); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  glissiere(ctx, g, o.s, o.accent, fenetre(o.r, "tortue"), { etiquettes: true });
}

function dessiner(ctx, g, m, o) {
  if (o.mode === "liste") dessinerLaListe(ctx, g, m, o);
  else if (o.mode === "boucle") dessinerLaBoucle(ctx, g, m, o);
  else if (o.mode === "condition") dessinerLaCondition(ctx, g, m, o);
  else if (o.mode === "tortue") dessinerLaTortue(ctx, g, m, o);
  else dessinerLeDe(ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const PYTHON = {
  monde: "python", nom: "le monde du python",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Ajouter un prénom change le nombre de crans : le curseur repart de neuf.
  regler, mesures, geometrie, ajuster, refaire: ["liste"], dessiner,
};
