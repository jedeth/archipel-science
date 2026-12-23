/*
  LE MONDE DES FONCTIONS (8 décembre 2026, pour « La boîte noire », au lycée)
  ===========================================================================
  Le premier monde du lycée. Jérôme a décidé le 8 décembre que toutes les étapes du lycée se
  jouent dans un atelier. Ce monde porte les neuf étapes de l'île « La boîte noire ».

  Un monde sans moteur, comme celui de la balance : le premier corps est un CURSEUR qu'on traîne
  sur une glissière, le compteur écrit en haut à droite, le dessin montre. Huit modes :

    machine    (étape 1) : la boîte noire. Le curseur choisit le nombre qu'on glisse dans la
                 fente ; la boîte rend sa sortie, son IMAGE. La boîte est fermée (on ne voit pas la
                 recette) ou ouverte. Chaque nombre LÂCHÉ s'inscrit au carnet, sous la boîte : c'est
                 un essai. Quand la fiche dit quelle sortie on cherche (« cherche »), le compteur
                 compte ses antécédents trouvés ;
    portrait   (étapes 2, 5 et 6) : le repère. Le curseur choisit x ; le point (x ; f(x)) s'allume,
                 avec ses deux lectures en pointillés. Chaque x lâché laisse son point. « courbe »
                 relie tout d'un trait ; « cherche » trace la droite horizontale d'une sortie ;
    croisement (étape 3) : deux courbes dans un même repère, f et g. Le compteur compare f(x) et
                 g(x) ; chaque x lâché où elles sont égales compte comme un croisement trouvé. Une
                 loupe resserre la fenêtre autour de la solution de x² = 2, qui ne tombe sur aucun cran ;
    variations (étape 4) : une courbe qui monte et descend (une balle lancée, une randonnée). Le
                 compteur dit si ça monte ou si ça descend ; le tableau de flèches peut s'afficher
                 sous la courbe, ses colonnes alignées sur elle ;
    course     (étape 6) : x², x³ et √x de 0 à 2, dans le même repère : laquelle est devant ?
    miroir     (étape 7) : une courbe, et son reflet quand on plie la feuille le long de l'axe
                 vertical, ou quand on la fait tourner d'un demi-tour autour de l'origine ;
    signes     (étape 8) : le tableau de signes de (x − 2)(x + 3) ou de (x − 2)/(x + 3), qui se
                 remplit à mesure qu'on lâche le curseur dans chaque morceau ;
    modele     (étape 9) : des relevés de freinage, et trois modèles à leur faire coller.

  Six machines pour la boîte et le portrait :
    1 : f(x) = 2x + 1, celle de la carte (3 donne 7, 5 donne 11, 10 donne 21, −½ donne 0) ;
    2 : f(x) = x², où une sortie a deux antécédents (3 et −3 donnent 9) ;
    3 : une machine SANS RECETTE, connue seulement par son tableau de valeurs, comme le veut la
        définition de Dirichlet (1837, la pastille de la carte) : « une sortie pour chaque entrée,
        peu importe la recette ». Entre deux entiers, sa courbe est lissée (voir valeurDuPortrait) ;
    4 : f(x) = 1/x, qui n'a pas d'image en 0 ; 5 : f(x) = x³ ; 6 : f(x) = √x, qui n'a pas d'image
        pour x négatif.

  LE TABLEAU DE VALEURS (23 décembre 2026, PROCHAINE-TRANCHE.md partie A). Dans le mode portrait, un
  tableau à deux colonnes, x et f(x), se tient à côté du repère (dessous sur un téléphone) : ses lignes
  sont les x lâchés, dans l'ordre. C'est un AFFICHAGE DE PLUS du portrait, pas un sous-mode : chaque
  étape portrait l'a, et rien d'autre ne change. Le double sens : lâcher le curseur sur un x allume sa
  ligne, et toucher une ligne y ramène le curseur, dont le point s'allume avec ses pointillés. Le point
  allumé et la ligne allumée sont toujours le même : celui du curseur. La colonne f(x) est EXACTE :
  Giac la calcule (« √2 », « 1/3 »), la courbe reste tracée en nombres à virgule. Une entrée sans image
  laisse « — ». Atelier.svelte dessine le tableau (avecTableau, tableau, garder : voir plus bas).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, CUIVRE, auCran, texteAuHalo } from "./commun.js";
import { relatif } from "./nombres.js";

const MODES = ["machine", "portrait", "croisement", "variations", "course", "miroir", "signes", "modele"];
// Les réglages que chaque mode permet (les boutons sous l'atelier).
const REGLAGES = {
  machine: ["machine", "boite"], portrait: ["machine", "courbe"], croisement: ["duo", "loupe"], variations: ["profil", "fleches"],
  course: [], miroir: ["reflet", "pli"], signes: ["ecriture"], modele: ["modele"],
};
// « cherche » vaut null quand la fiche ne cherche aucune sortie : le compteur compte alors les essais.
// « releves » n'est pas un réglage : la fiche dit combien de relevés de freinage elle montre.
const DEFAUTS = {
  machine: { machine: 1, boite: 0, cherche: null }, portrait: { machine: 1, courbe: 0, cherche: null },
  croisement: { duo: 1, loupe: 0 }, variations: { profil: 1, fleches: 0 }, course: {},
  miroir: { reflet: 1, pli: 0 }, signes: { ecriture: 1 }, modele: { modele: 1, releves: 4 },
};
const BORNES = {
  machine: [1, 6], boite: [0, 1], courbe: [0, 1], cherche: [-10, 100], duo: [1, 3], loupe: [0, 2], profil: [1, 2],
  fleches: [0, 1], reflet: [1, 5], pli: [0, 2], ecriture: [1, 2], modele: [1, 3], releves: [2, 4],
};
// Des noms neutres pour les machines : la boîte est noire, son nom ne doit rien trahir.
// Une fiche peut donner les siens (« x² », « 1/x ») dans son réglage.
const VALEURS = {
  machine: [{ nom: "la boîte A", valeur: 1 }, { nom: "la boîte B", valeur: 2 }, { nom: "la boîte C", valeur: 3 }],
  boite: [{ nom: "fermée", valeur: 0 }, { nom: "ouverte", valeur: 1 }],
  courbe: [{ nom: "les points", valeur: 0 }, { nom: "la courbe", valeur: 1 }],
  duo: [{ nom: "les forfaits", valeur: 1 }, { nom: "x² et x + 2", valeur: 2 }, { nom: "x² et 2", valeur: 3 }],
  loupe: [{ nom: "sans loupe", valeur: 0 }, { nom: "loupe × 10", valeur: 1 }, { nom: "loupe × 100", valeur: 2 }],
  profil: [{ nom: "la balle", valeur: 1 }, { nom: "la randonnée", valeur: 2 }],
  fleches: [{ nom: "sans flèches", valeur: 0 }, { nom: "avec flèches", valeur: 1 }],
  reflet: [{ nom: "x²", valeur: 1 }, { nom: "x³", valeur: 2 }, { nom: "1/x", valeur: 3 }, { nom: "x² + x", valeur: 4 }],
  pli: [{ nom: "rien", valeur: 0 }, { nom: "plier", valeur: 1 }, { nom: "demi-tour", valeur: 2 }],
  ecriture: [{ nom: "le produit", valeur: 1 }, { nom: "le quotient", valeur: 2 }],
  modele: [{ nom: "la droite", valeur: 1 }, { nom: "la proportion", valeur: 2 }, { nom: "le carré", valeur: 3 }],
};
// Ce qu'un objectif peut exiger, mode par mode.
const MESURABLES = {
  machine: ["x", "image", "trouves", "essais"], portrait: ["x", "image", "trouves", "points"],
  croisement: ["x", "ecart", "trouves", "points"], variations: ["x", "image", "sens"], course: ["x", "ecart", "devant"],
  miroir: ["x", "image", "coincide"], signes: ["x", "valeur", "signe", "cases"], modele: ["x", "distance", "colle", "dedans"],
};

// ---- Quelques outils de calcul ----------------------------------------------------------
const existe = Number.isFinite;                          // faux pour « pas d'image » (NaN)
const egaux = (a, b) => Math.abs(a - b) < 1e-9;
// Arrondit au milliardième : 0,1 + 0,2 vaut 0,3, pas 0,300 000 000 000 000 04.
const arrondi = (v) => Math.round(v * 1e9) / 1e9 + 0;    // « + 0 » change un −0 en 0
const inverse = (x) => (x === 0 ? NaN : 1 / x);          // on ne divise pas par 0
const racine = (x) => (x < 0 ? NaN : Math.sqrt(x));      // pas de racine d'un nombre négatif
const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");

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

// Chaque machine : sa recette (null : il n'y en a pas), sa formule, ce que parcourt le curseur
// dans chaque mode ([de, a, pas]), la hauteur du repère du portrait ([bas, haut]), et, pour celles
// qui ont des entrées sans image, la raison écrite au compteur.
export const MACHINES = {
  1: { recette: "2x + 1", f: (x) => 2 * x + 1, machine: [-2, 10, 0.5], portrait: [-2, 4, 0.5], hauteur: [-3, 9], giac: "2*x+1" },
  2: { recette: "x²", f: (x) => x * x, machine: [-4, 4, 1], portrait: [-3, 3, 0.5], hauteur: [-1, 9], giac: "x^2" },
  3: { recette: null, f: valeurDuPortrait, machine: [0, 8, 1], portrait: [0, 8, 1], hauteur: [-1, 5] },
  4: { recette: "1/x", f: inverse, machine: [-4, 4, 0.25], portrait: [-4, 4, 0.25], hauteur: [-4, 4], interdit: "on ne divise pas par 0", giac: "1/x" },
  5: { recette: "x³", f: (x) => x ** 3, machine: [-3, 3, 0.5], portrait: [-2, 2, 0.25], hauteur: [-8, 8], giac: "x^3" },
  6: { recette: "√x", f: racine, machine: [-4, 16, 1], portrait: [-1, 9, 0.25], hauteur: [-1, 3], interdit: "pas de racine d'un négatif", giac: "sqrt(x)" },
};
// « giac » (23/12/2026) : la recette écrite pour Giac, qui calcule les valeurs EXACTES du tableau de
// valeurs. La machine sans recette n'en a pas : son tableau est ses entiers, exacts par définition.

// ---- Les deux courbes du croisement (étape 3) -------------------------------------------
// Chaque duo : f et g, leurs recettes, et la fenêtre [de, a, pas, bas, haut]. Le duo 3 a deux
// loupes, de plus en plus serrées autour de √2 ≈ 1,414, la solution positive de x² = 2.
export const DUOS = {
  1: { f: (x) => 10 + 0.5 * x, g: (x) => 0.75 * x, noms: ["10 + 0,5x", "0,75x"], fenetre: [0, 80, 5, 0, 60], axes: ["minutes", "prix en €"] },
  2: { f: (x) => x * x, g: (x) => x + 2, noms: ["x²", "x + 2"], fenetre: [-3, 3, 0.5, -1, 9] },
  3: { f: (x) => x * x, g: () => 2, noms: ["x²", "2"], fenetre: [-2, 2, 0.1, -1, 4], loupes: [[1.4, 1.5, 0.01, 1.9, 2.3], [1.41, 1.42, 0.001, 1.98, 2.02]] },
};

// ---- Les courbes qui montent et descendent (étape 4) ------------------------------------
// La randonnée : l'altitude (en m) aux kilomètres 0, 3, 5 et 8. Entre deux points, la courbe
// monte ou descend en douceur, à plat aux deux bouts du morceau : ses sommets et ses creux sont
// exactement aux points donnés.
export const RANDONNEE = [[0, 900], [3, 1200], [5, 800], [8, 1100]];
/**
 * L'altitude de la randonnée au kilomètre x.
 * Reçoit : x, de 0 à 8.  Renvoie : l'altitude en mètres.
 */
export function altitude(x) {
  const N = RANDONNEE, v = Math.min(N[N.length - 1][0], Math.max(N[0][0], x));
  let k = 0;
  while (k < N.length - 2 && v > N[k + 1][0]) k++;
  const [x0, y0] = N[k], [x1, y1] = N[k + 1], t = (v - x0) / (x1 - x0);
  return y0 + (y1 - y0) * (3 * t * t - 2 * t ** 3);      // 0 en t = 0, 1 en t = 1, à plat aux deux bouts
}
// Chaque profil : sa formule, les abscisses où il change de sens (les bouts compris), la fenêtre,
// le nom de la variable et de la fonction, sa recette, ses unités et les décimales à écrire.
export const PROFILS = {
  1: { f: (t) => 2 + 15 * t - 5 * t * t, noeuds: [0, 1.5, 3], fenetre: [0, 3, 0.1, 0, 14], variable: "t", sortie: "h(t)", nom: "h", recette: "h(t) = 2 + 15t − 5t²", unites: ["s", "m"], decimales: 2, axes: ["t en s", "h en m"] },
  2: { f: altitude, noeuds: [0, 3, 5, 8], fenetre: [0, 8, 0.5, 700, 1300], variable: "x", sortie: "f(x)", nom: "f", recette: "l'altitude f(x) au km x", unites: ["km", "m"], decimales: 0, axes: ["x en km", "altitude en m"] },
};
/**
 * Le sens de variation en x : 1 si ça monte, −1 si ça descend, 0 en un sommet ou un creux.
 * Reçoit : P, un profil ; x.  Renvoie : 1, −1 ou 0.
 */
export function sensDeVariation(P, x) {
  const n = P.noeuds;
  for (let i = 1; i < n.length - 1; i++) if (egaux(x, n[i])) return 0;
  let k = 0;
  while (k < n.length - 2 && x > n[k + 1]) k++;
  return Math.sign(P.f(n[k + 1]) - P.f(n[k]));
}

// ---- La course de x², x³ et √x (étape 6) ------------------------------------------------
export const COURSE = {
  fenetre: [0, 2, 0.05, 0, 4],
  coureurs: [{ nom: "√x", f: Math.sqrt }, { nom: "x²", f: (x) => x * x }, { nom: "x³", f: (x) => x ** 3 }],
};

// ---- Les courbes du miroir (étape 7) ----------------------------------------------------
// « parite » : paire (le pli la remet en place), impaire (le demi-tour), ou ni l'une ni l'autre.
export const REFLETS = {
  1: { recette: "x²", f: (x) => x * x, parite: "paire" },
  2: { recette: "x³", f: (x) => x ** 3, parite: "impaire" },
  3: { recette: "1/x", f: inverse, parite: "impaire" },
  4: { recette: "x² + x", f: (x) => x * x + x, parite: null },
  5: { recette: "x³ − 4x", f: (x) => x ** 3 - 4 * x, parite: "impaire" },
};
const MIROIR = [-3, 3, 0.5, -4, 4];

// ---- Le tableau de signes (étape 8) -----------------------------------------------------
export const FACTEURS = [{ nom: "x − 2", f: (x) => x - 2, zero: 2 }, { nom: "x + 3", f: (x) => x + 3, zero: -3 }];
export const ECRITURES = { 1: { nom: "(x − 2)(x + 3)", quotient: false }, 2: { nom: "(x − 2)/(x + 3)", quotient: true } };
/**
 * La valeur du produit ou du quotient en x (pas de valeur en −3 pour le quotient).
 * Reçoit : E, une écriture ; x.  Renvoie : la valeur, ou NaN.
 */
export function valeurDeLEcriture(E, x) {
  const a = x - 2, b = x + 3;
  return E.quotient ? (b === 0 ? NaN : a / b) : a * b;
}
// Les cinq cases d'une ligne du tableau, de gauche à droite : trois morceaux et deux zéros.
// « milieu » : un nombre du morceau, pour y lire les signes.
export const CASES = [
  { de: -Infinity, a: -3, milieu: -4.5 }, { en: -3 }, { de: -3, a: 2, milieu: -0.5 }, { en: 2 }, { de: 2, a: Infinity, milieu: 4 },
];
const dansLaCase = (c, x) => (c.en !== undefined ? egaux(x, c.en) : x > c.de + 1e-9 && x < c.a - 1e-9);
const SIGNES = [-6, 6, 0.5];

// ---- Le freinage (étape 9) --------------------------------------------------------------
// Les relevés : [vitesse en km/h, distance de freinage sur route mouillée en m], dans l'ordre où la fiche les montre
// (« releves : 2 » montre les deux premiers). Ils suivent tous d = v² ÷ 100.
export const RELEVES = [[50, 25], [100, 100], [30, 9], [70, 49]];
export const MODELES = {
  1: { recette: "d = 1,5v − 50", f: (v) => 1.5 * v - 50 },     // la droite qui passe par les deux premiers
  2: { recette: "d = 0,5v", f: (v) => 0.5 * v },               // la proportion qui passe par le premier
  3: { recette: "d = v² ÷ 100", f: (v) => (v * v) / 100 },     // le carré, qui passe par tous
};
const MODELE = [0, 150, 5, -50, 250];

// ---- Écrire les nombres -----------------------------------------------------------------
/**
 * Écrit un nombre à la française, avec au plus « auPlus » décimales et sans zéro inutile :
 * « 0,25 », « −3 », « 1 200 ». Un nombre qui n'existe pas (pas d'image) s'écrit « rien ».
 * Reçoit : v ; auPlus, 2 si on ne dit rien.  Renvoie : le texte.
 */
export function ecrire(v, auPlus = 2) {
  if (!existe(v)) return "rien";
  const r = Math.round(v * 10 ** auPlus) / 10 ** auPlus;
  let decimales = 0;
  while (decimales < auPlus && Math.abs(r * 10 ** decimales - Math.round(r * 10 ** decimales)) > 1e-9) decimales++;
  return relatif(r, decimales);
}
// Le nombre de décimales d'un pas : 0,5 en a une, 0,001 en a trois.
function decimalesDu(pas) {
  let d = 0;
  while (d < 6 && Math.abs(pas * 10 ** d - Math.round(pas * 10 ** d)) > 1e-9) d++;
  return d;
}

// ---- La fenêtre, le curseur et ses crans ------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
/**
 * La fenêtre d'un mode : ce que parcourt le curseur (de, a, pas) et la hauteur du repère (bas, haut).
 * Reçoit : r, les réglages ; mode.  Renvoie : { de, a, pas, bas, haut }.
 */
export function fenetre(r, mode) {
  const en = ([de, a, pas, bas, haut]) => ({ de, a, pas, bas, haut });
  if (mode === "machine") return en(MACHINES[r.machine].machine);
  if (mode === "portrait") return en([...MACHINES[r.machine].portrait, ...MACHINES[r.machine].hauteur]);
  if (mode === "croisement") { const D = DUOS[r.duo]; return en(D.loupes && r.loupe > 0 ? D.loupes[r.loupe - 1] : D.fenetre); }
  if (mode === "variations") return en(PROFILS[r.profil].fenetre);
  if (mode === "course") return en(COURSE.fenetre);
  if (mode === "miroir") return en(MIROIR);
  if (mode === "signes") return en(SIGNES);
  return en(MODELE);
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
/**
 * Le nombre que montre le curseur, toujours sur un cran.
 * Reçoit : r, les réglages ; mode ; s, la position du curseur de 0 à 1.
 * Renvoie : x, arrondi au millionième (1,4 + 3 × 0,01 vaut 1,43, pas 1,430 000 000 000 000 2).
 */
export function valeurDuCurseur(r, mode, s) {
  const e = fenetre(r, mode);
  const v = e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
  return Number(v.toFixed(6)) + 0;
}
// La position du curseur (de 0 à 1) qui montre la valeur v : pour poser le curseur dans un essai.
export const sDeLaValeur = (r, mode, v) => { const e = fenetre(r, mode); return (v - e.de) / (e.a - e.de); };

// Les essais : les entrées lâchées et leurs sorties, gardées par l'état ({ x : sortie }), rangées par x.
const essaisDe = (etat) => Object.entries(etat?.vus ?? {}).map(([x, y]) => [Number(x), y]).sort((a, b) => a[0] - b[0]);

// ---- Les mesures, mode par mode ----------------------------------------------------------
// Chacune renvoie les nombres du dessin et les trois lignes du compteur. « image » est ce que
// l'état garde quand on lâche le curseur (voir avancer) : la sortie, l'écart, ou la valeur.

function mesuresDeLaMachine(r, s, etat) {
  const M = MACHINES[r.machine], x = valeurDuCurseur(r, "machine", s), image = M.f(x);
  const essais = essaisDe(etat), cherche = typeof r.cherche === "number" ? r.cherche : null;
  // Les antécédents trouvés : les entrées lâchées dont la sortie est celle qu'on cherche.
  const trouves = cherche === null ? 0 : essais.filter(([, y]) => egaux(y, cherche)).length;
  const premiere = r.boite === 1 ? (M.recette ? "f(x) = " + M.recette : "pas de recette : un tableau") : "la boîte est fermée";
  const deuxieme = existe(image) ? "f(" + ecrire(x) + ") = " + ecrire(image) : "f(" + ecrire(x) + ") : " + M.interdit;
  const troisieme = cherche === null ? pluriel(essais.length, "essai") : "antécédents de " + ecrire(cherche) + " : " + trouves;
  return { x, image, essais: essais.length, trouves, jauge: null, lignes: [premiere, deuxieme, troisieme] };
}

function mesuresDuPortrait(r, s, etat) {
  const M = MACHINES[r.machine], x = valeurDuCurseur(r, "portrait", s), image = M.f(x);
  // Seuls les essais qui ont une image laissent un point.
  const essais = essaisDe(etat).filter(([, y]) => existe(y)), cherche = typeof r.cherche === "number" ? r.cherche : null;
  const trouves = cherche === null ? 0 : essais.filter(([, y]) => egaux(y, cherche)).length;
  const premiere = M.recette ? "f(x) = " + M.recette : "une machine sans recette";
  const deuxieme = existe(image) ? "x = " + ecrire(x) + " : f(x) = " + ecrire(image) : "x = " + ecrire(x) + " : " + M.interdit;
  const troisieme = cherche === null ? pluriel(essais.length, "point") + " " + (essais.length > 1 ? "posés" : "posé") : "f(x) = " + ecrire(cherche) + " : " + pluriel(trouves, "trouvé");
  return { x, image, points: essais.length, trouves, jauge: null, lignes: [premiere, deuxieme, troisieme] };
}

function mesuresDuCroisement(r, s, etat) {
  const D = DUOS[r.duo], e = fenetre(r, "croisement"), x = valeurDuCurseur(r, "croisement", s);
  const f = D.f(x), g = D.g(x), ecart = arrondi(f - g);
  // Autant de décimales pour x que le pas en demande, deux fois plus pour f(x) (le carré de 1,414 en a six).
  const dx = decimalesDu(e.pas), dy = Math.max(2, 2 * dx);
  const essais = essaisDe(etat), trouves = essais.filter(([, d]) => egaux(d, 0)).length;
  const compare = egaux(ecart, 0) ? "f(x) = g(x)" : ecart < 0 ? "f(x) < g(x)" : "f(x) > g(x)";
  return {
    x, image: ecart, ecart, f, g, trouves, points: essais.length, jauge: null,
    lignes: ["f(x) = " + D.noms[0] + " · g(x) = " + D.noms[1], "x = " + ecrire(x, dx) + " : f(x) = " + ecrire(f, dy) + " · g(x) = " + ecrire(g, dy),
      compare + " · " + pluriel(trouves, "croisement") + " " + (trouves > 1 ? "trouvés" : "trouvé")],
  };
}

function mesuresDesVariations(r, s) {
  const P = PROFILS[r.profil], x = valeurDuCurseur(r, "variations", s), image = P.f(x), sens = sensDeVariation(P, x);
  // Là où la courbe change de sens, on dit si c'est un sommet (plus haut que le point d'avant)
  // ou un creux, pour que l'enfant voie où le tableau de flèches tourne.
  const rang = P.noeuds.findIndex((n) => egaux(n, x));
  const sommet = sens === 0 && rang > 0 && image > P.f(P.noeuds[rang - 1]);
  const dit = sens === 1 ? "ça monte" : sens === -1 ? "ça descend" : sommet ? "au sommet : ça cesse de monter" : "au plus bas : ça cesse de descendre";
  return {
    x, image, sens, jauge: null,
    lignes: [P.recette, P.variable + " = " + ecrire(x) + " " + P.unites[0] + " : " + P.sortie + " = " + ecrire(image, P.decimales) + " " + P.unites[1], dit],
  };
}

function mesuresDeLaCourse(r, s) {
  const x = valeurDuCurseur(r, "course", s), [a, b, c] = COURSE.coureurs.map((k) => k.f(x));
  const ecart = arrondi(Math.max(a, b, c) - Math.min(a, b, c));
  // 1 : √x est devant (entre 0 et 1) ; 3 : x³ est devant (après 1) ; 0 : les trois à égalité.
  const devant = egaux(ecart, 0) ? 0 : x < 1 ? 1 : 3;
  const dit = devant === 0 ? "les trois à égalité" : devant === 1 ? "devant : √x, derrière : x³" : "devant : x³, derrière : √x";
  return { x, image: b, ecart, devant, jauge: null, lignes: ["x = " + ecrire(x), "√x = " + ecrire(a, 4) + " · x² = " + ecrire(b, 4) + " · x³ = " + ecrire(c, 4), dit] };
}

function mesuresDuMiroir(r, s) {
  const R = REFLETS[r.reflet], x = valeurDuCurseur(r, "miroir", s), image = R.f(x), oppose = R.f(-x + 0);
  // La courbe entière se remet-elle en place ? Le pli pour une paire, le demi-tour pour une impaire.
  const coincide = (r.pli === 1 && R.parite === "paire") || (r.pli === 2 && R.parite === "impaire") ? 1 : 0;
  const deuxieme = existe(image) ? "f(" + ecrire(x) + ") = " + ecrire(image) + " · f(" + ecrire(-x + 0) + ") = " + ecrire(oppose) : "f(0) : on ne divise pas par 0";
  let troisieme;
  if (r.pli === 0) {
    const egal = existe(image) && egaux(oppose, image), contraire = existe(image) && egaux(oppose, -image);
    troisieme = !existe(image) ? "pas de point en x = 0" : egal && contraire ? "f(−x) = f(x) = −f(x) = 0" : egal ? "ici, f(−x) = f(x)" : contraire ? "ici, f(−x) = −f(x)" : "ici, f(−x) n'est ni f(x) ni −f(x)";
  } else troisieme = (r.pli === 1 ? "plié : " : "demi-tour : ") + (coincide ? "la courbe retombe sur elle-même" : "le reflet tombe à côté");
  return { x, image, coincide, jauge: null, lignes: ["f(x) = " + R.recette, deuxieme, troisieme] };
}

function mesuresDesSignes(r, s, etat) {
  const E = ECRITURES[r.ecriture], x = valeurDuCurseur(r, "signes", s), valeur = valeurDeLEcriture(E, x);
  const signe = existe(valeur) ? Math.sign(arrondi(valeur)) + 0 : NaN;
  // Les cases remplies : celles où l'on a lâché le curseur au moins une fois.
  const essais = essaisDe(etat), cases = CASES.filter((c) => essais.some(([v]) => dansLaCase(c, v))).length;
  const mot = signe > 0 ? "positif" : signe < 0 ? "négatif" : "nul";
  const troisieme = existe(valeur) ? E.nom + " = " + ecrire(valeur) + " : " + mot : E.nom + " : interdit en −3";
  return { x, image: valeur, valeur, signe, cases, jauge: null, lignes: ["x = " + ecrire(x), "x − 2 = " + ecrire(x - 2) + " · x + 3 = " + ecrire(x + 3), troisieme] };
}

function mesuresDuModele(r, s) {
  const M = MODELES[r.modele], v = valeurDuCurseur(r, "modele", s), distance = M.f(v), releves = RELEVES.slice(0, r.releves);
  // Un relevé est touché quand le modèle passe à moins d'un demi-mètre.
  const colle = releves.filter(([rv, rd]) => Math.abs(M.f(rv) - rd) <= 0.5).length;
  const vitesses = releves.map(([rv]) => rv);
  const dedans = v >= Math.min(...vitesses) - 1e-9 && v <= Math.max(...vitesses) + 1e-9 ? 1 : 0;
  return {
    x: v, image: distance, distance, colle, dedans, jauge: null,
    lignes: [M.recette, "v = " + ecrire(v) + " km/h : d = " + ecrire(distance) + " m" + (distance < 0 ? ", absurde" : ""), "colle à " + pluriel(colle, "relevé") + " sur " + releves.length],
  };
}

function mesures(r, mode, s, etat = {}) {
  if (mode === "machine") return mesuresDeLaMachine(r, s, etat);
  if (mode === "portrait") return mesuresDuPortrait(r, s, etat);
  if (mode === "croisement") return mesuresDuCroisement(r, s, etat);
  if (mode === "variations") return mesuresDesVariations(r, s);
  if (mode === "course") return mesuresDeLaCourse(r, s);
  if (mode === "miroir") return mesuresDuMiroir(r, s);
  if (mode === "signes") return mesuresDesSignes(r, s, etat);
  return mesuresDuModele(r, s);
}

// ---- La place des choses dans la vue (320 × 280) ----------------------------------------
// Le repère, sous le compteur. Avec le tableau de flèches, il laisse la place au tableau.
export const CADRE = { gauche: 40, droite: 300, haut: 66, bas: 226 };
const cadreDu = (r, mode) => (mode === "variations" && r.fleches === 1 ? { ...CADRE, bas: 172 } : CADRE);
// Le tableau de signes : une colonne de noms à gauche, puis les cases, alignées sur la glissière.
export const TABLEAU = { gauche: 108, droite: 306, haut: 70, lignes: [24, 32, 32, 40] };
/**
 * Les échelles du repère : X(v) et Y(v) donnent la place d'un nombre dans la vue.
 * Reçoit : r, les réglages ; mode, « portrait » si on ne dit rien.
 * Renvoie : { X, Y, de, a, bas, haut, C } (C : le cadre du repère).
 */
export function echelles(r, mode = "portrait") {
  const { de, a, bas, haut } = fenetre(r, mode), C = cadreDu(r, mode);
  return {
    X: (v) => C.gauche + ((v - de) / (a - de)) * (C.droite - C.gauche),
    Y: (v) => C.bas - ((v - bas) / (haut - bas)) * (C.bas - C.haut),
    de, a, bas, haut, C,
  };
}
function geometrie(r, mode) {
  if (mode === "machine") return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
  if (mode === "signes") return { depart: { x: TABLEAU.gauche, y: 232 }, fin: { x: TABLEAU.droite, y: 232 } };
  if (mode === "variations") return { depart: { x: CADRE.gauche, y: 261 }, fin: { x: CADRE.droite, y: 261 } };
  return { depart: { x: CADRE.gauche, y: 252 }, fin: { x: CADRE.droite, y: 252 } };
}
function ajuster(r, mode, s) { return auCran(s, crans(fenetre(r, mode))); }
/**
 * Où poser le curseur dans une fiche : le point de la glissière qui montre la valeur voulue.
 * Reçoit : donnee, la donnée de la fiche ({ mode, machine… }) ; valeur, le x de départ.
 * Renvoie : { x, y }, en pixels de la vue.
 */
export function departDuCurseur(donnee, valeur) {
  const r = regler(donnee), g = geometrie(r, donnee.mode);
  const s = Math.min(1, Math.max(0, sDeLaValeur(r, donnee.mode, valeur)));
  return { x: Math.round((g.depart.x + s * (g.fin.x - g.depart.x)) * 100) / 100, y: g.depart.y };
}

// ---- Ce qui vit entre deux images : les essais -----------------------------------------
// Un essai s'inscrit quand on LÂCHE le curseur, pas pendant qu'on le traîne : sans cela, glisser
// d'un bout à l'autre « trouverait » tous les antécédents d'un coup. La position de départ ne
// compte pas : il faut avoir touché le curseur une fois.
function etatDeDepart() { return { vus: {}, touche: false }; }
function avancer(etat, dt, { m, tenu }) {
  if (tenu) { etat.touche = true; return; }
  if (etat.touche) etat.vus[m.x] = m.image;
}

// ---- Le tableau de valeurs du portrait (23 décembre 2026, partie A) ---------------------
/** Le monde montre-t-il un tableau de valeurs à côté du dessin, dans ce mode ? Le portrait seul. */
export function avecTableau(mode) { return mode === "portrait"; }

// Les valeurs EXACTES rendues par Giac, gardées le temps de la page : « giac|x » → { texte, latex },
// ou ATTENTE (la question est partie), ou ECHEC (Giac n'a pas su : on écrit alors « ≈ » et la valeur
// à virgule, sans jamais la faire passer pour exacte).
const EXACTES = new Map();
const ATTENTE = "attente", ECHEC = "echec";
let demanderAGiac = null;      // (commande) → promesse de la réponse ; posé par preparer(), ou par les essais
const enCours = new Set();     // les promesses des questions parties (pour que les essais les attendent)

/** Branche Giac : une fonction (commande) → promesse de la réponse (le jeu, ou le vrai Giac des essais). */
export function brancherGiac(demander) { demanderAGiac = demander; }
/** Oublie Giac et ses réponses (pour les essais). */
export function oublierLesValeursExactes() { EXACTES.clear(); enCours.clear(); demanderAGiac = null; }
/** Attend que toutes les questions parties à Giac aient leur réponse (pour les essais). */
export async function valeursExactesPretes() { while (enCours.size > 0) await Promise.all([...enCours]); }

// Un x du curseur en fraction exacte pour Giac : 0,25 → « 1/4 », −2,5 → « -5/2 », 3 → « 3 ».
// (Le curseur est arrondi au millionième : valeurDuCurseur.)
export function fractionPourGiac(x) {
  let n = Math.round(x * 1e6), d = 1e6;
  const pgcd = (a, b) => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
  const g = pgcd(n, d) || 1;
  n /= g; d /= g;
  return d === 1 ? String(n) : n + "/" + d;
}

/** La commande Giac de la valeur exacte de la machine en x : « simplify(subst(sqrt(x),x=1/2)) » (simplify et non normal, qui laisse « 1/-4 »). */
export function commandeDeLaValeur(machine, x) {
  const M = MACHINES[machine];
  return M?.giac ? "simplify(subst(" + M.giac + ",x=" + fractionPourGiac(x) + "))" : null;
}

/*
  Met en forme une valeur exacte rendue par Giac, pour la colonne f(x).
  Reçoit : la réponse de Giac, telle quelle (« sqrt(2)/2=0.707106781187 » : Giac ajoute sa valeur à
           virgule après « = », qu'on laisse).
  Renvoie : { texte, latex } (« √2/2 » pour un lecteur d'écran, « \frac{\sqrt{2}}{2} » pour l'écran),
            ou null si la réponse n'est pas une valeur de la forme attendue : un entier, une fraction,
            une racine d'entier, éventuellement multipliée et divisée par des entiers.
  Une fraction qui tombe juste en quatre décimales au plus s'écrit en décimal (« 2,5 », « 0,0625 ») :
  c'est la même valeur exacte, comme le curseur l'écrit ; les autres restent des fractions (« 1/3 »).
*/
export function valeurExacteAffichee(reponse) {
  const texteGiac = String(reponse ?? "").split("=")[0].replace(/\s+/g, "");
  const m = texteGiac.match(/^(-)?(?:(\d+)\*)?(?:(\d+)|sqrt\((\d+)\))(?:\/(\d+))?$/);
  if (!m) return null;
  const [, moins, facteur, entier, sousRacine, diviseur] = m;
  const signe = moins ? "−" : "", signeLatex = moins ? "-" : "";
  if (sousRacine === undefined) {
    if (facteur !== undefined) return null;                    // « 2*3 » : Giac ne l'écrit pas ainsi
    const n = Number(entier), d = diviseur === undefined ? 1 : Number(diviseur);
    if (d === 1) return { texte: signe + entier, latex: signeLatex + entier };
    // Tombe juste en quatre décimales au plus ? Alors c'est un décimal, écrit à la française.
    if ((10 ** 4 * n) % d === 0) { const t = ecrire((moins ? -1 : 1) * n / d, 4); return { texte: t, latex: t.replace(",", "{,}").replace("−", "-") }; }
    return { texte: signe + n + "/" + d, latex: signeLatex + "\\frac{" + n + "}{" + d + "}" };
  }
  const devant = facteur ?? "";
  const racineTexte = devant + "√" + sousRacine, racineLatex = devant + "\\sqrt{" + sousRacine + "}";
  if (diviseur === undefined) return { texte: signe + racineTexte, latex: signeLatex + racineLatex };
  return { texte: signe + racineTexte + "/" + diviseur, latex: signeLatex + "\\frac{" + racineLatex + "}{" + diviseur + "}" };
}

// La valeur exacte de la machine en x, si Giac l'a déjà donnée ; sinon, la question part (une fois) et
// l'on rend ATTENTE. Sans Giac branché, ATTENTE aussi : la colonne écrit « … » en attendant.
function valeurExacte(machine, x) {
  const commande = commandeDeLaValeur(machine, x);
  if (commande === null) return ECHEC;
  if (EXACTES.has(commande)) return EXACTES.get(commande);
  if (demanderAGiac === null) return ATTENTE;
  EXACTES.set(commande, ATTENTE);
  const question = Promise.resolve()
    .then(() => demanderAGiac(commande))
    .then((reponse) => { EXACTES.set(commande, valeurExacteAffichee(reponse) ?? ECHEC); })
    .catch(() => { EXACTES.set(commande, ECHEC); })
    .finally(() => { enCours.delete(question); });
  enCours.add(question);
  return ATTENTE;
}

/*
  Le tableau de valeurs du portrait.
  Reçoit : r, les réglages ; mode ; s, la position du curseur ; etat, les essais (avancer).
  Renvoie : null hors du portrait ; sinon { lignes, recette } : une ligne par x lâché, dans l'ordre des x,
            { cle, x, fx, latex, exacte, allumee, s, lecture } :
              · fx : ce que la colonne écrit (« √2 », « 1/3 », « — » sans image, « … » en attendant Giac,
                « ≈ 1,41 » si Giac n'a pas su) ; latex : la même valeur pour l'écran, ou null ;
              · allumee : c'est le x du curseur (le point allumé du repère) ;
              · s : la position du curseur qui montre ce x (toucher la ligne l'y ramène) ;
              · lecture : la ligne lue à voix haute, « x = 3, f(x) = 9 ».
*/
export function tableauDeValeurs(r, mode, s, etat) {
  if (mode !== "portrait") return null;
  const M = MACHINES[r.machine], xCurseur = valeurDuCurseur(r, "portrait", s);
  const lignes = essaisDe(etat).map(([x, y]) => {
    const texteX = ecrire(x, 6);
    let fx, latex = null, exacte = true;
    if (!existe(y)) fx = "—";
    else if (!M.giac) { fx = ecrire(y, 6); latex = fx.replace(",", "{,}").replace("−", "-"); }   // la machine sans recette : ses entiers
    else {
      const v = valeurExacte(r.machine, x);
      if (v === ATTENTE) { fx = "…"; exacte = false; }
      else if (v === ECHEC) { fx = "≈ " + ecrire(y); exacte = false; }
      else { fx = v.texte; latex = v.latex; }
    }
    const lecture = existe(y) ? "x = " + texteX + ", f(x) = " + (fx === "…" ? "en calcul" : fx) : "x = " + texteX + ", pas d'image : " + M.interdit;
    return { cle: String(x), x: texteX, fx, latex, exacte, allumee: etat?.touche === true && egaux(x, xCurseur), s: sDeLaValeur(r, "portrait", x), lecture };
  });
  return { lignes, recette: M.recette };
}

/*
  Changer de machine dans le portrait : le tableau se RECALCULE. Les x lâchés qui tombent encore dans la
  fenêtre de la nouvelle machine, sur un de ses crans, restent, avec l'image de la nouvelle fonction ; les
  autres s'en vont. Hors du portrait, null : les essais s'effacent comme avant (refaire).
  Reçoit : l'état d'avant, les réglages d'après, le mode. Renvoie : le nouvel état, ou null.
*/
export function garder(etat, r, mode) {
  if (mode !== "portrait" || !etat) return null;
  const { de, a, pas } = fenetre(r, "portrait"), M = MACHINES[r.machine];
  const surUnCran = (x) => x >= de - 1e-9 && x <= a + 1e-9 && Math.abs((x - de) / pas - Math.round((x - de) / pas)) < 1e-6;
  const vus = {};
  for (const [x] of essaisDe(etat)) if (surUnCran(x)) vus[x] = M.f(x);
  // « touche » repart à faux : le curseur revient à son départ, et ce départ n'est pas un x lâché.
  return { vus, touche: false };
}


// ---- Le dessin : les outils communs ----------------------------------------------------
const SECONDE = COULEURS.bleu;      // la droite de la sortie cherchée, jamais de la couleur de l'île
// La seconde courbe (g, √x) et le reflet : du cuivre, bien loin de la couleur de l'île (un bleu
// violet), pour qu'on ne confonde jamais les deux courbes (photos du 8 décembre au soir).
const AUTRE = CUIVRE;
const DOUX = "#e6e2d8";             // le quadrillage
const GRIS = "#a9a49a";             // les lectures en pointillés

// La glissière : un trait à crans, les essais marqués d'un point au-dessus, le bouton.
// Exportée : les mondes du lycée qui suivent (reels.js, logique.js) s'en servent aussi.
export function glissiere(ctx, g, s, accent, { de, a, pas }, { etiquettes = true, essais = [] } = {}) {
  const { depart: p, fin: q } = g, n = Math.round((a - de) / pas), X = (v) => p.x + ((v - de) / (a - de)) * (q.x - p.x);
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  // Trop de crans pour les marquer tous (la loupe, la course) : on ne marque que les entiers.
  const tous = n <= 40, saut = a - de > 10 ? 2 : 1;
  // Une glissière longue, de plus de 40 crans sur plus de 20 unités (la remise, de 0 à 60 %) : un
  // nombre tous les 10 (ou 5, ou 20, selon graduations) et un trait tous les 5, sinon les nombres
  // se marchent dessus. Avec 40 crans ou moins, chaque cran garde son trait.
  const large = n > 40 && a - de > 20, g2 = graduations(de, a);
  const multipleDe = (v, m) => Math.abs(v / m - Math.round(v / m)) < 1e-9;
  for (let k = 0; k <= n; k++) {
    const v = Number((de + k * pas).toFixed(6)), x = X(v), entier = Number.isInteger(v);
    const trait = large ? multipleDe(v, g2.fin) : tous || entier;
    if (trait) { ctx.beginPath(); ctx.moveTo(x, p.y + 7); ctx.lineTo(x, p.y + (entier ? 12 : 10)); ctx.stroke(); }
    const nombre = large ? multipleDe(v, g2.etiquette) : entier && (v - de) % saut === 0;
    if (etiquettes && nombre) ctx.fillText(relatif(v), x, p.y + 23);
  }
  ctx.fillStyle = accent;
  for (const [v] of essais) { ctx.beginPath(); ctx.arc(X(v), p.y - 15, 3.5, 0, 2 * Math.PI); ctx.fill(); }
  const x = p.x + s * (q.x - p.x);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, p.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Les graduations d'un axe : des étiquettes tous les « etiquette » (8 au plus), le quadrillage
// deux fois plus serré s'il reste lisible (12 lignes au plus). Exportée, comme multiples, pour
// la droite graduée du monde des réels.
const PAS_POSSIBLES = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
export function graduations(de, a) {
  const etendue = a - de, etiquette = PAS_POSSIBLES.find((p) => etendue / p <= 8 + 1e-9) ?? 1000;
  return { etiquette, fin: etendue / (etiquette / 2) <= 12 + 1e-9 ? etiquette / 2 : etiquette };
}
// Les multiples de p entre de et a, sans erreur d'arrondi.
export function multiples(de, a, p) {
  const liste = [];
  for (let k = Math.ceil(de / p - 1e-9); k <= Math.floor(a / p + 1e-9); k++) liste.push(Number((k * p).toFixed(6)) + 0);
  return liste;
}
// Le repère : le quadrillage, les axes, leurs nombres, et leurs noms si on les donne.
function repere(ctx, E, noms = null) {
  const C = E.C, gx = graduations(E.de, E.a), gy = graduations(E.bas, E.haut);
  ctx.save();
  ctx.strokeStyle = DOUX; ctx.lineWidth = 1;
  for (const v of multiples(E.de, E.a, gx.fin)) { ctx.beginPath(); ctx.moveTo(E.X(v), C.haut); ctx.lineTo(E.X(v), C.bas); ctx.stroke(); }
  for (const v of multiples(E.bas, E.haut, gy.fin)) { ctx.beginPath(); ctx.moveTo(C.gauche, E.Y(v)); ctx.lineTo(C.droite, E.Y(v)); ctx.stroke(); }
  // Les axes passent par zéro quand zéro est dans le cadre, sinon le long du bord.
  const zeroX = E.de <= 0 && E.a >= 0, zeroY = E.bas <= 0 && E.haut >= 0;
  const x0 = zeroX ? E.X(0) : C.gauche, y0 = zeroY ? E.Y(0) : C.bas;
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(C.gauche, y0); ctx.lineTo(C.droite + 4, y0); ctx.moveTo(x0, C.bas); ctx.lineTo(x0, C.haut - 4); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif";
  const origine = zeroX && zeroY;                         // le « 0 » de l'origine s'écrit une seule fois
  ctx.textAlign = "center";
  for (const v of multiples(E.de, E.a, gx.etiquette)) if (!(origine && v === 0)) ctx.fillText(ecrire(v, 3), E.X(v), y0 + 12);
  ctx.textAlign = "right";
  for (const v of multiples(E.bas, E.haut, gy.etiquette)) if (!(origine && v === 0)) ctx.fillText(ecrire(v, 3), x0 - 4, E.Y(v) + 3.5);
  if (origine) ctx.fillText("0", x0 - 4, y0 + 12);
  ctx.restore();
  if (noms) {
    texteAuHalo(ctx, noms[0], C.droite, y0 - 6, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, noms[1], x0 + 6, C.haut + 4, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  }
}
// Une courbe, échantillonnée finement et coupée au cadre. Elle se lève là où il n'y a pas
// d'image (1/x en 0, √x avant 0) et quand elle saute d'un bord à l'autre.
function tracer(ctx, f, E, teinte, { epaisseur = 2.6, tirets = null } = {}) {
  const C = E.C, H = Math.abs(C.bas - C.haut);
  ctx.save();
  ctx.beginPath(); ctx.rect(C.gauche, C.haut - 6, C.droite - C.gauche, C.bas - C.haut + 12); ctx.clip();
  ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineJoin = "round"; if (tirets) ctx.setLineDash(tirets);
  ctx.beginPath();
  let leve = true, avant = 0;
  for (let k = 0; k <= 400; k++) {
    const v = E.de + ((E.a - E.de) * k) / 400, y = f(v);
    if (!existe(y)) { leve = true; continue; }
    const px = E.X(v), py = E.Y(y);
    if (leve || Math.abs(py - avant) > 3 * H) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    leve = false; avant = py;
  }
  ctx.stroke();
  ctx.restore();
}
// Un point du repère, plein ou creux, s'il est dans le cadre.
function point(ctx, E, x, y, teinte, { r = 6.5, creux = false } = {}) {
  if (!existe(y)) return;
  const px = E.X(x), py = E.Y(y);
  if (py < E.C.haut - 8 || py > E.C.bas + 8) return;
  ctx.save();
  ctx.fillStyle = creux ? "#ffffff" : teinte; ctx.strokeStyle = creux ? teinte : ENCRE; ctx.lineWidth = creux ? 2.5 : 2;
  ctx.beginPath(); ctx.arc(px, py, r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// Les deux lectures d'un point en pointillés : monter de x jusqu'au point, puis lire à gauche.
function lectures(ctx, E, x, y) {
  if (!existe(y)) return;
  const C = E.C, x0 = E.de <= 0 && E.a >= 0 ? E.X(0) : C.gauche, y0 = E.bas <= 0 && E.haut >= 0 ? E.Y(0) : C.bas;
  const py = Math.min(C.bas, Math.max(C.haut, E.Y(y)));
  ctx.save();
  ctx.strokeStyle = GRIS; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(E.X(x), y0); ctx.lineTo(E.X(x), py); if (py === E.Y(y)) ctx.lineTo(x0, py); ctx.stroke();
  ctx.restore();
}
// L'étiquette d'un point : à droite du point dans la moitié gauche du cadre, à gauche sinon ;
// de l'autre côté si elle passerait sur l'axe vertical et ses nombres ; au-dessus du point, sauf
// tout en haut du cadre, où elle passerait sur les lignes du compteur, et sauf si elle
// mordrait sur les nombres de l'axe horizontal : alors à la hauteur du point, ou dessous.
function etiquette(ctx, E, texte, x, y, teinte = ENCRE) {
  if (!existe(y)) return;
  const C = E.C, px = E.X(x), py = E.Y(y);
  if (py < C.haut - 8 || py > C.bas + 8) return;
  ctx.save(); ctx.font = "bold 12px system-ui, sans-serif"; const largeur = ctx.measureText(texte).width; ctx.restore();
  const x0 = E.de <= 0 && E.a >= 0 ? E.X(0) : C.gauche;
  // Les bords de l'étiquette d'un côté ou de l'autre, et si elle croise l'axe ou sort du cadre.
  const bords = (droite) => (droite ? [px + 12, px + 12 + largeur] : [px - 12 - largeur, px - 12]);
  const gene = ([g, d]) => (g < x0 + 4 && d > x0 - 22) || g < 2 || d > 318;
  let aDroite = px < (C.gauche + C.droite) / 2;
  if (gene(bords(aDroite)) && !gene(bords(!aDroite))) aDroite = !aDroite;
  // La hauteur du texte (sa ligne de base) : au-dessus du point, à sa hauteur ou dessous.
  // On prend la première qui ne mord pas sur les nombres de l'axe horizontal (écrits
  // de y0 + 2 à y0 + 14) et qui reste dans le cadre. Près du haut, on essaie d'abord dessous.
  const y0 = E.bas <= 0 && E.haut >= 0 ? E.Y(0) : C.bas;
  const libre = (b) => (b + 2 < y0 + 2 || b - 10 > y0 + 14) && b - 10 >= C.haut - 6 && b + 2 <= C.bas + 8;
  const essais = py < C.haut + 20 ? [py + 22, py + 4, py - 10] : [py - 10, py + 4, py + 22];
  const base = essais.find(libre) ?? essais[0];
  texteAuHalo(ctx, texte, px + (aDroite ? 12 : -12), base, { gras: true, alignement: aDroite ? "left" : "right", teinte });
}
const coordonnees = (x, y, dx = 2, dy = 2) => "(" + ecrire(x, dx) + " ; " + ecrire(y, dy) + ")";

// ---- Le dessin de la boîte (mode machine) -----------------------------------------------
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
function dessinerLaMachine(ctx, g, m, o) {
  const r = o.r, M = MACHINES[r.machine], essais = essaisDe(o.etat), cherche = typeof r.cherche === "number" ? r.cherche : null;
  caseDeNombre(ctx, 52, 112, ecrire(m.x), o.accent, "#ffffff", "entre");
  fleche(ctx, 80, 108, 112);
  boiteNoire(ctx, M, r.boite === 1);
  fleche(ctx, 212, 240, 112);
  caseDeNombre(ctx, 272, 112, ecrire(m.image), "#ffffff", ENCRE, "sort");
  carnet(ctx, essais, cherche);
  glissiere(ctx, g, o.s, o.accent, fenetre(r, "machine"), { essais });
}

// ---- Le portrait -----------------------------------------------------------------------
function dessinerLePortrait(ctx, g, m, o) {
  const r = o.r, accent = o.accent, M = MACHINES[r.machine], E = echelles(r, "portrait");
  const essais = essaisDe(o.etat).filter(([, y]) => existe(y)), cherche = typeof r.cherche === "number" ? r.cherche : null;
  repere(ctx, E);
  // Pour l'inverse : le rectangle de largeur x et de longueur 1/x, toujours d'aire 1.
  if (r.machine === 4 && existe(m.image)) {
    const C = E.C, x0 = E.X(0), y0 = E.Y(0), px = E.X(m.x), py = Math.min(C.bas, Math.max(C.haut, E.Y(m.image)));
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = accent; ctx.fillRect(Math.min(x0, px), Math.min(y0, py), Math.abs(px - x0), Math.abs(py - y0)); ctx.restore();
    if (Math.abs(px - x0) > 34 && Math.abs(py - y0) > 16) texteAuHalo(ctx, "aire 1", (x0 + px) / 2, (y0 + py) / 2 + 4, { taille: 11, teinte: ENCRE_DOUCE });
  }
  if (cherche !== null) {
    // La droite de la sortie cherchée, et son nom au bout.
    ctx.save(); ctx.strokeStyle = SECONDE; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(E.C.gauche, E.Y(cherche)); ctx.lineTo(E.C.droite, E.Y(cherche)); ctx.stroke(); ctx.restore();
  }
  if (r.courbe === 1) tracer(ctx, M.f, E, accent);
  // Les points posés : pleins ; ceux qui tombent sur la sortie cherchée, cerclés de vert.
  ctx.save();
  for (const [v, y] of essais) {
    if (E.Y(y) < E.C.haut - 8 || E.Y(y) > E.C.bas + 8) continue;
    ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(E.X(v), E.Y(y), 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    if (cherche !== null && egaux(y, cherche)) { ctx.strokeStyle = COULEURS.vert; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(E.X(v), E.Y(y), 9, 0, 2 * Math.PI); ctx.stroke(); }
  }
  ctx.restore();
  lectures(ctx, E, m.x, m.image);
  point(ctx, E, m.x, m.image, accent);
  etiquette(ctx, E, coordonnees(m.x, m.image), m.x, m.image);
  if (cherche !== null) texteAuHalo(ctx, "y = " + ecrire(cherche), E.C.droite, E.Y(cherche) - 6, { gras: true, taille: 11, alignement: "right", teinte: SECONDE });
  glissiere(ctx, g, o.s, accent, fenetre(r, "portrait"), { etiquettes: false, essais });
}

// ---- Le croisement ----------------------------------------------------------------------
function dessinerLeCroisement(ctx, g, m, o) {
  const r = o.r, accent = o.accent, D = DUOS[r.duo], E = echelles(r, "croisement"), e = fenetre(r, "croisement");
  const dx = decimalesDu(e.pas), dy = Math.max(2, 2 * dx);
  repere(ctx, E, D.axes ?? null);
  tracer(ctx, D.g, E, AUTRE);
  tracer(ctx, D.f, E, accent);
  // Le nom de chaque courbe, au bout droit du cadre (loin du point de départ) : celui de la courbe
  // la plus haute au-dessus d'elle, celui de l'autre en dessous, pour qu'ils ne se recouvrent pas.
  const fHaut = D.f(E.a) >= D.g(E.a);
  const nom = (texte, y, dessus, teinte) => texteAuHalo(ctx, texte, E.C.droite - 6, Math.min(E.C.bas - 6, Math.max(E.C.haut + 14, E.Y(y) + (dessus ? -9 : 18))), { gras: true, taille: 13, alignement: "right", teinte });
  nom("f", D.f(E.a), fHaut, accent); nom("g", D.g(E.a), !fHaut, AUTRE);
  // Les croisements trouvés : cerclés de vert.
  ctx.save();
  for (const [v, d] of essaisDe(o.etat)) if (egaux(d, 0)) { ctx.strokeStyle = COULEURS.vert; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(E.X(v), E.Y(D.f(v)), 10, 0, 2 * Math.PI); ctx.stroke(); }
  ctx.restore();
  // La verticale de x, qui touche les deux courbes.
  ctx.save(); ctx.strokeStyle = GRIS; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(E.X(m.x), E.C.bas); ctx.lineTo(E.X(m.x), E.C.haut); ctx.stroke(); ctx.restore();
  point(ctx, E, m.x, m.g, AUTRE, { r: 5.5 });
  point(ctx, E, m.x, m.f, accent);
  etiquette(ctx, E, coordonnees(m.x, m.f, dx, dy), m.x, m.f);
  glissiere(ctx, g, o.s, accent, e, { etiquettes: false, essais: essaisDe(o.etat).filter(([, d]) => egaux(d, 0)) });
}

// ---- Les variations ---------------------------------------------------------------------
// Le tableau de flèches, sous la courbe : ses colonnes tombent sous les sommets et les creux.
function tableauDeFleches(ctx, P, E, accent) {
  const haut = 190, bas = 242, milieu = haut + 16, gauche = 8, droite = 312;   // sous les nombres de l'axe des x
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2;
  ctx.fillRect(gauche, haut, droite - gauche, bas - haut); ctx.strokeRect(gauche, haut, droite - gauche, bas - haut);
  ctx.beginPath(); ctx.moveTo(gauche, milieu); ctx.lineTo(droite, milieu); ctx.moveTo(34, haut); ctx.lineTo(34, bas); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(P.variable, 21, haut + 12); ctx.fillText(P.nom, 21, milieu + 24);
  // En haut, une valeur la plus grande de ses voisines ; en bas, une valeur la plus petite.
  const n = P.noeuds, valeurs = n.map((x) => P.f(x));
  const enHaut = valeurs.map((y, i) => [valeurs[i - 1], valeurs[i + 1]].every((v) => v === undefined || y >= v));
  // Les colonnes tombent sous la courbe ; aux deux bouts, un peu en dedans, pour que « 1 100 » tienne dans le cadre.
  const place = n.map((x, i) => ({ x: Math.min(droite - 24, Math.max(60, E.X(x))), y: enHaut[i] ? milieu + 13 : bas - 5 }));
  ctx.fillStyle = ENCRE;
  n.forEach((x, i) => {
    ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillText(ecrire(x), place[i].x, haut + 12);
    ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillText(ecrire(valeurs[i], P.decimales), place[i].x, place[i].y);
  });
  // Les flèches, d'une valeur à la suivante.
  ctx.strokeStyle = accent; ctx.fillStyle = accent; ctx.lineWidth = 2;
  for (let i = 0; i < n.length - 1; i++) {
    const a = place[i], b = place[i + 1], ya = a.y - 4, yb = b.y - 4;
    const x1 = a.x + 20, x2 = b.x - 20, angle = Math.atan2(yb - ya, x2 - x1);
    ctx.beginPath(); ctx.moveTo(x1, ya); ctx.lineTo(x2, yb); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, yb); ctx.lineTo(x2 - 8 * Math.cos(angle - 0.45), yb - 8 * Math.sin(angle - 0.45)); ctx.lineTo(x2 - 8 * Math.cos(angle + 0.45), yb - 8 * Math.sin(angle + 0.45)); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function dessinerLesVariations(ctx, g, m, o) {
  const r = o.r, accent = o.accent, P = PROFILS[r.profil], E = echelles(r, "variations");
  repere(ctx, E, P.axes);
  tracer(ctx, P.f, E, accent);
  lectures(ctx, E, m.x, m.image);
  point(ctx, E, m.x, m.image, accent);
  etiquette(ctx, E, coordonnees(m.x, m.image, 2, P.decimales), m.x, m.image);
  if (r.fleches === 1) tableauDeFleches(ctx, P, E, accent);
  glissiere(ctx, g, o.s, accent, fenetre(r, "variations"), { etiquettes: false });
}

// ---- La course --------------------------------------------------------------------------
function dessinerLaCourse(ctx, g, m, o) {
  const r = o.r, accent = o.accent, E = echelles(r, "course"), teintes = [AUTRE, accent, ENCRE];
  repere(ctx, E);
  COURSE.coureurs.forEach((k, i) => tracer(ctx, k.f, E, teintes[i], { epaisseur: 2.4 }));
  // Le nom de chaque coureur, au bout de sa courbe (là où elle sort du cadre, pour x³).
  COURSE.coureurs.forEach((k, i) => {
    let fin = E.a;
    while (k.f(fin) > E.haut && fin > 0) fin -= 0.01;
    texteAuHalo(ctx, k.nom, E.X(fin) - 8, E.Y(k.f(fin)) + (i === 0 ? -8 : 14), { gras: true, alignement: "right", teinte: teintes[i] });
  });
  ctx.save(); ctx.strokeStyle = GRIS; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(E.X(m.x), E.C.bas); ctx.lineTo(E.X(m.x), E.C.haut); ctx.stroke(); ctx.restore();
  COURSE.coureurs.forEach((k, i) => point(ctx, E, m.x, k.f(m.x), teintes[i], { r: 5.5 }));
  glissiere(ctx, g, o.s, accent, fenetre(r, "course"), { etiquettes: false });
}

// ---- Le miroir --------------------------------------------------------------------------
function dessinerLeMiroir(ctx, g, m, o) {
  const r = o.r, accent = o.accent, R = REFLETS[r.reflet], E = echelles(r, "miroir");
  repere(ctx, E);
  // Le pli : l'axe vertical en bleu ; le demi-tour : un petit tour autour de l'origine.
  if (r.pli === 1) { ctx.save(); ctx.strokeStyle = AUTRE; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.beginPath(); ctx.moveTo(E.X(0), E.C.bas); ctx.lineTo(E.X(0), E.C.haut); ctx.stroke(); ctx.restore(); }
  if (r.pli === 2) { ctx.save(); ctx.strokeStyle = AUTRE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(E.X(0), E.Y(0), 13, -0.2, Math.PI + 0.2); ctx.stroke(); ctx.restore(); }
  tracer(ctx, R.f, E, accent);
  // Le reflet de la courbe, en tirets cuivre : ce que le pli ou le demi-tour en fait.
  if (r.pli === 1) tracer(ctx, (v) => R.f(-v), E, AUTRE, { epaisseur: 2.2, tirets: [6, 5] });
  if (r.pli === 2) tracer(ctx, (v) => -R.f(-v), E, AUTRE, { epaisseur: 2.2, tirets: [6, 5] });
  if (existe(m.image)) {
    if (r.pli === 0) {
      // Sans pli : le point de la courbe en −x, pour comparer les deux hauteurs.
      const y2 = R.f(-m.x + 0);
      point(ctx, E, -m.x + 0, y2, GRIS, { r: 5.5 });
      etiquette(ctx, E, coordonnees(-m.x + 0, y2), -m.x + 0, y2, ENCRE_DOUCE);
    } else {
      // Avec le pli ou le demi-tour : où va le point M. S'il tombe sur la courbe, la courbe se remet en place.
      const y2 = r.pli === 1 ? m.image : -m.image;
      point(ctx, E, -m.x + 0, y2, AUTRE, { r: 6.5, creux: true });
      etiquette(ctx, E, coordonnees(-m.x + 0, y2), -m.x + 0, y2, AUTRE);
    }
    point(ctx, E, m.x, m.image, accent);
    etiquette(ctx, E, coordonnees(m.x, m.image), m.x, m.image);
  }
  glissiere(ctx, g, o.s, accent, fenetre(r, "miroir"), { etiquettes: false });
}

// ---- Le tableau de signes ---------------------------------------------------------------
function dessinerLesSignes(ctx, g, m, o) {
  const r = o.r, accent = o.accent, Ec = ECRITURES[r.ecriture], T = TABLEAU, e = fenetre(r, "signes");
  const X = (v) => T.gauche + ((v - e.de) / (e.a - e.de)) * (T.droite - T.gauche);
  const tops = T.lignes.reduce((liste, h) => [...liste, liste[liste.length - 1] + h], [T.haut]), bas = tops[tops.length - 1];
  const essais = essaisDe(o.etat);
  // Une case est montrée quand on y a lâché le curseur, ou quand le curseur y est.
  const montree = (c) => dansLaCase(c, m.x) || essais.some(([v]) => dansLaCase(c, v));
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(6, T.haut, T.droite - 6, bas - T.haut);
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.strokeRect(6, T.haut, T.droite - 6, bas - T.haut);
  for (const y of tops.slice(1, -1)) { ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(T.droite, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(T.gauche - 4, T.haut); ctx.lineTo(T.gauche - 4, bas); ctx.stroke();
  // Les traits verticaux sous les deux valeurs où une parenthèse s'annule.
  ctx.strokeStyle = "#c9c4b8";
  for (const z of [-3, 2]) { ctx.beginPath(); ctx.moveTo(X(z), tops[1]); ctx.lineTo(X(z), bas); ctx.stroke(); }
  // La colonne du curseur.
  ctx.strokeStyle = accent; ctx.globalAlpha = 0.4; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(m.x), T.haut + 2); ctx.lineTo(X(m.x), bas - 2); ctx.stroke(); ctx.globalAlpha = 1;
  // Les noms des lignes.
  ctx.fillStyle = ENCRE; ctx.textAlign = "right";
  const noms = ["x", FACTEURS[0].nom, FACTEURS[1].nom, Ec.nom];
  noms.forEach((nom, i) => { ctx.font = (i === 3 ? "bold 11px" : "bold 12px") + " system-ui, sans-serif"; ctx.fillText(nom, T.gauche - 9, (tops[i] + tops[i + 1]) / 2 + 4); });
  // La ligne des x : les deux bouts de la droite, et les deux zéros.
  ctx.textAlign = "center"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillStyle = ENCRE_DOUCE;
  const yx = (tops[0] + tops[1]) / 2 + 4;
  ctx.fillText("−∞", T.gauche + 12, yx); ctx.fillText("+∞", T.droite - 12, yx);
  ctx.fillStyle = ENCRE; ctx.fillText("−3", X(-3), yx); ctx.fillText("2", X(2), yx);
  // Le contenu d'une case, dans une ligne : « + », « − », « 0 », la double barre, ou un « ? » tant qu'elle est cachée.
  const ecrireCase = (c, ligne, texte) => {
    const x = c.en !== undefined ? X(c.en) : X(c.milieu), y = (tops[ligne] + tops[ligne + 1]) / 2 + (ligne === 3 ? 6 : 5);
    if (!montree(c)) { ctx.fillStyle = "#c9c4b8"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillText("?", x, y); return; }
    if (texte === "‖") {
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 5, tops[ligne] + 1, 10, tops[ligne + 1] - tops[ligne] - 2);
      ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
      for (const d of [-2.5, 2.5]) { ctx.beginPath(); ctx.moveTo(x + d, tops[ligne] + 2); ctx.lineTo(x + d, tops[ligne + 1] - 2); ctx.stroke(); }
      return;
    }
    if (c.en !== undefined) { ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 7, y - 13, 14, 17); }
    ctx.fillStyle = ligne === 3 ? accent : ENCRE; ctx.font = "bold " + (ligne === 3 ? 18 : 15) + "px system-ui, sans-serif"; ctx.fillText(texte, x, y);
  };
  const signeDe = (v) => (v > 0 ? "+" : "−");
  for (const c of CASES) {
    FACTEURS.forEach((F, i) => {
      if (c.en === undefined) ecrireCase(c, i + 1, signeDe(F.f(c.milieu)));
      else if (egaux(c.en, F.zero)) ecrireCase(c, i + 1, "0");
    });
    if (c.en === undefined) ecrireCase(c, 3, signeDe(valeurDeLEcriture(Ec, c.milieu)));
    else ecrireCase(c, 3, Ec.quotient && c.en === -3 ? "‖" : "0");
  }
  ctx.restore();
  glissiere(ctx, g, o.s, accent, e, { essais });
}

// ---- Le modèle --------------------------------------------------------------------------
function dessinerLeModele(ctx, g, m, o) {
  const r = o.r, accent = o.accent, M = MODELES[r.modele], E = echelles(r, "modele"), C = E.C;
  const releves = RELEVES.slice(0, r.releves), vitesses = releves.map(([v]) => v);
  // Les zones où rien n'a été mesuré, grisées : le modèle y promet, il ne prouve pas.
  const debut = E.X(Math.min(...vitesses)), fin = E.X(Math.max(...vitesses));
  ctx.save(); ctx.fillStyle = "rgba(169, 164, 154, 0.2)"; ctx.fillRect(C.gauche, C.haut, debut - C.gauche, C.bas - C.haut); ctx.fillRect(fin, C.haut, C.droite - fin, C.bas - C.haut); ctx.restore();
  repere(ctx, E, ["v en km/h", "d en m"]);
  if (C.droite - fin > 54) texteAuHalo(ctx, "pas mesuré", (fin + C.droite) / 2, C.haut + 16, { taille: 10, teinte: ENCRE_DOUCE });
  tracer(ctx, M.f, E, accent);
  // Les relevés : des carrés, verts quand le modèle passe dessus.
  ctx.save();
  for (const [v, d] of releves) {
    const touche = Math.abs(M.f(v) - d) <= 0.5;
    ctx.fillStyle = touche ? COULEURS.vert : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.8;
    ctx.fillRect(E.X(v) - 5, E.Y(d) - 5, 10, 10); ctx.strokeRect(E.X(v) - 5, E.Y(d) - 5, 10, 10);
  }
  ctx.restore();
  lectures(ctx, E, m.x, m.distance);
  point(ctx, E, m.x, m.distance, accent);
  etiquette(ctx, E, coordonnees(m.x, m.distance, 0, 2), m.x, m.distance);
  glissiere(ctx, g, o.s, accent, fenetre(r, "modele"), { etiquettes: false });
}

function dessiner(ctx, g, m, o) {
  const dessins = {
    machine: dessinerLaMachine, portrait: dessinerLePortrait, croisement: dessinerLeCroisement, variations: dessinerLesVariations,
    course: dessinerLaCourse, miroir: dessinerLeMiroir, signes: dessinerLesSignes, modele: dessinerLeModele,
  };
  dessins[o.mode](ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const FONCTIONS = {
  monde: "fonctions", nom: "le monde des fonctions",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Changer de machine, de duo, de loupe ou d'écriture efface les essais : ils ne valent plus rien.
  regler, mesures, geometrie, ajuster, etatDeDepart, avancer, refaire: ["machine", "duo", "loupe", "ecriture"], dessiner,
  // Le tableau de valeurs du portrait (23/12/2026) : Atelier.svelte le dessine à côté du canevas.
  // « garder » : changer de machine RECALCULE le tableau au lieu de l'effacer (les x restent, les images
  // sont celles de la nouvelle fonction). « preparer » ne charge pas Giac : il se charge à la première
  // valeur exacte demandée, et les autres modes n'en ont jamais besoin.
  avecTableau, tableau: tableauDeValeurs, garder,
  preparer: async () => { brancherGiac((commande) => import("../../lib/giac.js").then(({ demanderAGiac }) => demanderAGiac(commande))); },
};
