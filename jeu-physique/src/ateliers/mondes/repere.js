/*
  LE MONDE DU REPÈRE (9 décembre 2026, pour « La carte au trésor » et « Règle et compas », au lycée)
  =================================================================================================
  Le quatrième monde du lycée. Il porte quatre étapes de seconde : tresor7 (« Les rails »),
  tresor11 (« La flèche étirée »), tresor12 (« La droite en trois nombres ») et compas12
  (« L'ombre au pied du mur »). Un monde sans moteur, comme les autres mondes à curseur : le
  premier corps est un CURSEUR, le compteur écrit en haut à droite, le dessin montre. Ici, le
  curseur ne glisse pas sous le dessin : il est DANS le quadrillage, on le prend à la main.
  Quatre modes :

    rails   (tresor7)  : deux rails, chacun porté par un vecteur. Le premier, u, est fixe ; on
                 traîne la pointe du second, v = (6 ; y), vers le haut ou vers le bas. Le
                 compteur calcule le déterminant xy′ − x′y. Nul : les rails sont parallèles, v
                 est un multiple de u. Sinon, il dit où les rails se croisent, même très loin ;
    etirer  (tresor11) : le vecteur u = (3 ; 2) multiplié par k, de −2 à 3. On traîne la pointe
                 de la flèche ku, qui reste sur la droite de u. Ses coordonnées (3k ; 2k), sa
                 longueur par Pythagore, le petit escalier « 3k à droite, 2k en haut » ;
    droite  (tresor12) : une droite par son équation ax + by + c = 0, et son vecteur directeur
                 (−b ; a). On monte un point M sur la verticale x = 6 ; le compteur remplace x
                 et y dans l'équation : 0, M est sur la droite ; autre chose, il n'y est pas ;
    projete (compas12) : un sol (plat ou en pente), un poteau penché, son sommet A, le soleil
                 tout en haut. On promène M sur le sol : AM s'allonge ou raccourcit ; au plus
                 court, l'angle en M est droit, M est le projeté orthogonal H de A. Sur la pente,
                 le point juste en dessous de A n'est PAS le plus proche.

  Et quatre modes du collège (14 décembre 2026), pour les étapes qui manquaient au parcours de
  maths de seconde : tresor4 (« Bout à bout »), tresor5 (« Le milieu du pont »), tresor6
  (« La pente du toit ») et compas10 (« Le cercle voit tout ») :

    somme   (tresor4)  : le premier trajet u = (3 ; 2) part de A, l'origine ; le second, v, part
                 de son bout B. On traîne l'arrivée C vers le haut ou vers le bas (le y de v) ;
                 le réglage « trajet » choisit le x de v (1 ou 2 vers l'est, 3 vers l'ouest).
                 Le raccourci AC, en rouge, est la somme : on ajoute case par case, et
                 AB + BC = AC. Le réglage « ordre » fait passer v d'abord : l'arrivée ne bouge
                 pas, et l'autre chemin, en pointillés, ferme un parallélogramme. Avec
                 v = (−3 ; −2), on revient au départ : le vecteur nul ;
    milieu  (tresor5)  : un pont [AB], de (2 ; 1) à (8 ; 9), ou de (1 ; 1) à (7 ; 9) (réglage
                 « pont ») : 6 de large, 8 de haut, 10 de long. On glisse le pilier M sur le
                 pont, AM de 0 à 10. Au milieu, AM = MB = 5, et les coordonnées de M sont les
                 moyennes de celles des bouts. Le réglage « escalier » montre le triangle caché
                 sous le pont : 6² + 8² = 10² ;
    pente   (tresor6)  : un toit y = ax + b, appuyé au mur (l'axe vertical), avec ses marches
                 (3 vers la droite, 2 vers le haut, pour y = ⅔x + 1). On monte M sur une colonne
                 (réglage « colonne » : x = 9, 6, 3 ou 0) ; le compteur dit s'il est sur le toit,
                 au-dessus ou dessous. La donnée « formule » (0 ou 1) cache ou écrit l'équation
                 et le calcul : la scène la cache, pour qu'on cherche d'abord ;
    cercle  (compas10) : deux piquets A(−5 ; 0) et B(5 ; 0), et le cercle de diamètre [AB]. On
                 promène M sur le cercle, de 15° en 15°, sans jamais tomber sur un piquet :
                 l'angle AMB vaut toujours 90°, et OM = 5, la moitié de AB. Le réglage
                 « promenade » le fait marcher sur la droite y = 3 : l'angle n'y est droit qu'en
                 (4 ; 3) et (−4 ; 3), sur le cercle ; dedans, il est obtus ; dehors, aigu.

  Tous les nombres du quadrillage sont des « unités » (un carreau) ; versLaVue les change en
  pixels. Le curseur n'a pas d'état : tout se lit dans sa position (pas d'etatDeDepart).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, CUIVRE, auCran, texteAuHalo } from "./commun.js";
import { ecrire } from "./fonctions.js";
import { brancherLesModes } from "./commun.js";
import { PAQUET_DU_REPERE } from "./algebre-et-hasard.js";

// Les quatre modes de la seconde, puis les quatre du collège (14 décembre 2026).
const MODES = ["rails", "etirer", "droite", "projete", "somme", "milieu", "pente", "cercle"];
// Les clés de réglage sont propres à ce monde (VALEURS_PAR_DEFAUT met ensemble celles de tous les mondes).
const REGLAGES = {
  rails: ["rail"], etirer: [], droite: ["equation"], projete: ["terrain"],
  somme: ["trajet", "ordre"], milieu: ["pont", "escalier"], pente: ["toit", "colonne"], cercle: ["promenade"],
};
// « formule » n'est pas un réglage : une donnée de la fiche, qui écrit ou cache l'équation du toit.
const DEFAUTS = {
  rails: { rail: 1 }, etirer: {}, droite: { equation: 1 }, projete: { terrain: 1 },
  somme: { trajet: 1, ordre: 1 }, milieu: { pont: 1, escalier: 0 }, pente: { toit: 1, colonne: 9, formule: 1 }, cercle: { promenade: 1 },
};
const BORNES = {
  rail: [1, 3], equation: [1, 3], terrain: [1, 2],
  trajet: [-3, 2], ordre: [1, 2], pont: [1, 2], escalier: [0, 1], toit: [1, 3], colonne: [0, 9], formule: [0, 1], promenade: [1, 2],
};
// Les noms d'une valeur de réglage tiennent en 14 signes (le contrôleur de l'atelier le vérifie).
const VALEURS = {
  rail: [{ nom: "u (2 ; 3)", valeur: 1 }, { nom: "u (3 ; 1)", valeur: 2 }, { nom: "u (4 ; 3)", valeur: 3 }],
  equation: [{ nom: "2x − 3y + 3", valeur: 1 }, { nom: "4x − 6y + 6", valeur: 2 }, { nom: "x − 3", valeur: 3 }],
  terrain: [{ nom: "plat", valeur: 1 }, { nom: "en pente", valeur: 2 }],
  // Le collège : le x du second trajet, l'ordre des deux trajets, le pont, le triangle caché
  // sous le pont, le toit, la colonne où monte M, le chemin du promeneur.
  trajet: [{ nom: "1 à l'est", valeur: 1 }, { nom: "2 à l'est", valeur: 2 }, { nom: "3 à l'ouest", valeur: -3 }],
  ordre: [{ nom: "u puis v", valeur: 1 }, { nom: "v puis u", valeur: 2 }],
  pont: [{ nom: "de (2 ; 1)", valeur: 1 }, { nom: "de (1 ; 1)", valeur: 2 }],
  escalier: [{ nom: "caché", valeur: 0 }, { nom: "montré", valeur: 1 }],
  toit: [{ nom: "y = ⅔x + 1", valeur: 1 }, { nom: "y = ⅔x + 3", valeur: 2 }, { nom: "y = 0,5x + 1", valeur: 3 }],
  colonne: [{ nom: "x = 9", valeur: 9 }, { nom: "x = 6", valeur: 6 }, { nom: "x = 3", valeur: 3 }, { nom: "x = 0", valeur: 0 }],
  promenade: [{ nom: "le cercle", valeur: 1 }, { nom: "une droite", valeur: 2 }],
};
// Ce qu'un objectif de fiche peut exiger, mode par mode.
const MESURABLES = {
  rails: ["x", "det", "paralleles"], etirer: ["x", "vx", "vy", "longueur"], droite: ["x", "valeur", "dessus"], projete: ["x", "am", "angle", "pied"],
  somme: ["x", "vx", "sx", "sy", "nul"], milieu: ["x", "am", "mx", "my", "milieu"], pente: ["x", "dessus", "ecart"], cercle: ["x", "angle", "om", "droit"],
};

// Les couleurs du dessin qui ne sont pas celles de l'île.
const DOUX = "#e6e2d8";             // le quadrillage
const GRIS = "#a9a49a";             // les rails, les traits en pointillés
const TERRE = "#ece3d0";            // le sol, sous la ligne du sol
const BOIS = "#6e4b2a";             // le poteau penché : un brun sombre, pour ne pas le confondre avec le fil
const PLANCHE = "#d8c3a2";          // le pont de tresor5 : du bois clair, sous la partie AM

// ---- Le quadrillage de chaque mode ----------------------------------------------------------
// Les nombres qu'il montre (x de xmin à xmax, y de ymin à ymax), la taille d'un carreau en pixels
// (U), et la place, dans la vue, du coin en haut à gauche. Chaque quadrillage tient entre les
// lignes du compteur (en haut) et le bas de la vue, centré en largeur.
export const QUADRILLAGES = {
  rails: { xmin: 0, xmax: 13, ymin: 0, ymax: 10, U: 16, gauche: 56, haut: 70 },
  etirer: { xmin: -7, xmax: 10, ymin: -5, ymax: 7, U: 14, gauche: 41, haut: 66, auBord: true },   // auBord : les nombres au bord, pour laisser les axes à l'escalier
  droite: { xmin: -1, xmax: 9, ymin: -1, ymax: 8, U: 18, gauche: 70, haut: 68 },
  projete: { xmin: -1, xmax: 9, ymin: -1, ymax: 8, U: 18, gauche: 70, haut: 68 },
  // Le collège (14 décembre 2026). « tous » : un nombre à chaque carreau, et pas tous les deux
  // (le toit part de la hauteur 1, et ses marches tombent sur des nombres impairs).
  somme: { xmin: -4, xmax: 7, ymin: -5, ymax: 8, U: 15, gauche: 78, haut: 66, auBord: true },
  milieu: { xmin: -1, xmax: 9, ymin: -1, ymax: 10, U: 18, gauche: 70, haut: 64, auBord: true },
  pente: { xmin: -1, xmax: 10, ymin: -1, ymax: 10, U: 17, gauche: 66, haut: 64, auBord: true, tous: true },
  cercle: { xmin: -8, xmax: 8, ymin: -6, ymax: 6, U: 16, gauche: 32, haut: 72, auBord: true },
};
/**
 * La place dans la vue d'un point du quadrillage.
 * Reçoit : Q, un quadrillage ; x, y, en unités.  Renvoie : { x, y }, en pixels.
 */
export function versLaVue(Q, x, y) {
  return { x: Q.gauche + (x - Q.xmin) * Q.U, y: Q.haut + (Q.ymax - y) * Q.U };
}
// Un vecteur écrit avec ses coordonnées : « (4,5 ; 3) ».
export const coordonnees = (x, y) => "(" + ecrire(x) + " ; " + ecrire(y) + ")";
// Le produit en croix de deux vecteurs, xy′ − x′y : le déterminant.
export const determinant = ([x, y], [x2, y2]) => x * y2 - x2 * y;

// ---- Les rails (tresor7) --------------------------------------------------------------------
// Le premier rail part de A(0 ; 0), porté par u ; le second part de B(6 ; 0), porté par v = (6 ; y).
export const RAILS = { 1: [2, 3], 2: [3, 1], 3: [4, 3] };
const A_DU_RAIL = [0, 0], B_DU_RAIL = [6, 0];

// ---- La flèche étirée (tresor11) --------------------------------------------------------------
export const U_ETIRE = [3, 2];

// ---- Les droites (tresor12) -------------------------------------------------------------------
// Chaque équation : ses trois nombres a, b, c, son écriture, et le point d'où part la flèche de
// son vecteur directeur (−b ; a). Les deux premières décrivent la même droite.
export const EQUATIONS = {
  1: { a: 2, b: -3, c: 3, ecrit: "2x − 3y + 3 = 0", depart: [0, 1] },
  2: { a: 4, b: -6, c: 6, ecrit: "4x − 6y + 6 = 0", depart: [0, 1] },
  3: { a: 1, b: 0, c: -3, ecrit: "x − 3 = 0", depart: [3, 1] },
};
const X_DE_M = 6;                     // le point M monte sur la verticale x = 6
/**
 * Le calcul posé de ax + by + c pour le point (x ; y), sans les termes nuls : « 2 × 6 − 3 × 4 + 3 ».
 * Reçoit : E, une équation ; x, y.  Renvoie : le texte.
 */
export function calculPose(E, x, y) {
  const termes = [];
  if (E.a !== 0) termes.push([E.a, Math.abs(E.a) === 1 ? ecrire(x) : ecrire(Math.abs(E.a)) + " × " + ecrire(x)]);
  if (E.b !== 0) termes.push([E.b, Math.abs(E.b) === 1 ? ecrire(y) : ecrire(Math.abs(E.b)) + " × " + ecrire(y)]);
  if (E.c !== 0) termes.push([E.c, ecrire(Math.abs(E.c))]);
  return termes.map(([signe, texte], rang) => (rang === 0 ? (signe < 0 ? "−" : "") + texte : (signe < 0 ? " − " : " + ") + texte)).join("");
}

// ---- Le projeté orthogonal (compas12) -----------------------------------------------------
// Chaque sol : son origine O et sa direction d (une longueur de 1), le sommet A du poteau, la
// place du pied du poteau sur le sol (t, la distance à O), et les bornes du curseur. M = O + t d.
// Sur le sol plat, H = (3 ; 0) et AH = 4 ; le poteau mesure 5 (un triangle 3, 4, 5). Sur la
// pente (direction (4 ; 3) ÷ 5), H = (4 ; 3) et AH = 5 ; le point juste en dessous de A est (1 ; 0,75).
export const TERRAINS = {
  1: { O: [0, 0], d: [1, 0], A: [3, 4], pied: 6, de: 0, a: 9 },
  2: { O: [0, 0], d: [0.8, 0.6], A: [1, 7], pied: 8, de: 0, a: 10 },
};
/**
 * Le projeté orthogonal de A sur un sol : la place tH de H (sa distance à O), la distance AH,
 * et la place tV du point du sol juste en dessous de A (là où tombe l'ombre d'un soleil à la verticale).
 * Reçoit : T, un sol.  Renvoie : { tH, AH, tV }.
 */
export function projete(T) {
  const OA = [T.A[0] - T.O[0], T.A[1] - T.O[1]];
  const tH = OA[0] * T.d[0] + OA[1] * T.d[1];          // le produit scalaire OA · d
  const AH = Math.abs(determinant(T.d, OA));             // la distance de A à la droite
  const tV = (T.A[0] - T.O[0]) / T.d[0];                 // le point du sol de même abscisse que A
  return { tH, AH, tV };
}
const pointDuSol = (T, t) => [T.O[0] + t * T.d[0], T.O[1] + t * T.d[1]];

// ---- Le collège (14 décembre 2026) : la somme, le milieu, la pente, le cercle ---------------
// La somme (tresor4) : le premier trajet u part de A, l'origine, et arrive en B. Le second,
// v = (trajet ; y), part de B ; il arrive en C, l'arrivée qu'on traîne.
export const PREMIER_TRAJET = [3, 2];

// Le milieu (tresor5) : deux ponts de même longueur, décalés d'un carreau. Chacun va de A à B,
// 6 carreaux vers la droite et 8 vers le haut : il mesure 10 (6² + 8² = 100 = 10²).
export const PONTS = {
  1: { A: [2, 1], B: [8, 9] },     // celui du résumé de la carte du jeu
  2: { A: [1, 1], B: [7, 9] },     // celui de la carte de l'océan
};
export const LONGUEUR_DU_PONT = 10;

// La pente (tresor6) : chaque toit monte de « monte » carreaux quand on avance de « avance ».
// Sa pente est monte ÷ avance (écrite dans « pente »), et il part de la hauteur b, contre le mur.
export const TOITS = {
  1: { avance: 3, monte: 2, b: 1, pente: "⅔", ecrit: "y = ⅔x + 1" },
  2: { avance: 3, monte: 2, b: 3, pente: "⅔", ecrit: "y = ⅔x + 3" },
  3: { avance: 2, monte: 1, b: 1, pente: "0,5", ecrit: "y = 0,5x + 1" },
};
/**
 * La hauteur d'un toit au-dessus de l'abscisse x : monte × x ÷ avance + b. On multiplie avant de
 * diviser, pour que 2 × 9 ÷ 3 tombe sur 6 tout juste (⅔ s'écrit mal en décimal).
 * Reçoit : T, un toit ; x.  Renvoie : la hauteur.
 */
export const hauteurDuToit = (T, x) => (T.monte * x) / T.avance + T.b;

// Le cercle (compas10) : les deux piquets, le centre O à l'origine, le rayon, et la droite
// y = 3 où l'on peut aussi se promener (réglage « promenade »).
export const A_DU_CERCLE = [-5, 0], B_DU_CERCLE = [5, 0];
export const RAYON_DU_CERCLE = 5;
const Y_DE_LA_PROMENADE = 3;
/**
 * L'angle AMB sous lequel on voit les deux piquets depuis M, en degrés, de 0 à 180.
 * Reçoit : M, un point [x, y] du quadrillage.
 * Renvoie : { angle, produit } ; « produit » vaut MA × MB en x plus MA × MB en y : il est nul
 * exactement quand l'angle est droit (c'est lui qu'on regarde, sans craindre l'arrondi).
 */
export function angleEnM(M) {
  const MA = [A_DU_CERCLE[0] - M[0], A_DU_CERCLE[1] - M[1]], MB = [B_DU_CERCLE[0] - M[0], B_DU_CERCLE[1] - M[1]];
  const produit = MA[0] * MB[0] + MA[1] * MB[1];
  return { angle: (Math.atan2(Math.abs(determinant(MA, MB)), produit) * 180) / Math.PI, produit };
}

// ---- La fenêtre, le curseur et ses crans --------------------------------------------------
function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
/**
 * Ce que parcourt le curseur : la valeur au début, à la fin, et le pas d'un cran.
 * Reçoit : r, les réglages ; mode.  Renvoie : { de, a, pas }.
 */
export function fenetre(r, mode) {
  if (mode === "rails") return { de: 0, a: 10, pas: 0.5 };        // le y de v
  if (mode === "etirer") return { de: -2, a: 3, pas: 0.5 };       // le nombre k
  if (mode === "droite") return { de: 0, a: 8, pas: 0.5 };        // le y de M
  if (mode === "somme") return { de: -4, a: 5, pas: 1 };          // le y du second trajet v
  if (mode === "milieu") return { de: 0, a: LONGUEUR_DU_PONT, pas: 1 };   // AM, la distance du bout A au pilier M
  if (mode === "pente") return { de: 0, a: 9, pas: 0.5 };         // le y de M
  // Sur le cercle : l'angle de M, en degrés, de 15° à 345° (0° est le piquet B, 180° le piquet A).
  // Sur la droite y = 3 : l'abscisse de M.
  if (mode === "cercle") return r.promenade === 1 ? { de: 15, a: 345, pas: 15 } : { de: -7, a: 7, pas: 1 };
  const T = TERRAINS[r.terrain];
  return { de: T.de, a: T.a, pas: 0.5 };                          // la place de M sur le sol
}
const crans = ({ de, a, pas }) => Math.round((a - de) / pas);
export function valeurDuCurseur(r, mode, s) {
  const e = fenetre(r, mode);
  const v = e.de + Math.round(Math.min(1, Math.max(0, s)) * crans(e)) * e.pas;
  // Sur le cercle, 180° tombe sur le piquet A : il n'y a plus de triangle. Le curseur saute
  // par-dessus, vers 165° ou vers 195°, du côté où se trouve le doigt.
  if (mode === "cercle" && r.promenade === 1 && v === 180) return s < 0.5 ? 165 : 195;
  return v;
}
export const sDeLaValeur = (r, mode, v) => { const e = fenetre(r, mode); return (v - e.de) / (e.a - e.de); };
// Le point du quadrillage que montre une valeur du curseur : la pointe de v, de ku, le point M ;
// au collège, l'arrivée C, le pilier M, le point M de la colonne, le promeneur M.
function pointDuCurseur(r, mode, v) {
  if (mode === "rails") return [B_DU_RAIL[0] + 6, v];
  if (mode === "etirer") return [v * U_ETIRE[0], v * U_ETIRE[1]];
  if (mode === "droite") return [X_DE_M, v];
  if (mode === "somme") return [PREMIER_TRAJET[0] + r.trajet, PREMIER_TRAJET[1] + v];
  if (mode === "milieu") {
    const { A, B } = PONTS[r.pont];
    return [A[0] + (v * (B[0] - A[0])) / LONGUEUR_DU_PONT, A[1] + (v * (B[1] - A[1])) / LONGUEUR_DU_PONT];
  }
  if (mode === "pente") return [r.colonne, v];
  if (mode === "cercle") {
    if (r.promenade !== 1) return [v, Y_DE_LA_PROMENADE];
    const angle = (v * Math.PI) / 180;
    return [RAYON_DU_CERCLE * Math.cos(angle), RAYON_DU_CERCLE * Math.sin(angle)];
  }
  return pointDuSol(TERRAINS[r.terrain], v);
}
// Le chemin du promeneur sur le cercle, en pixels, de 15° à 345°, un point par degré : calculé
// une seule fois, le cercle ne bouge jamais.
let cheminDuCercle = null;
// L'axe du curseur : un segment du quadrillage, de la première valeur à la dernière. Le point
// dépend de la valeur de façon affine : la place sur le segment suit la valeur, cran par cran.
// Seule exception, le cercle de compas10 : un chemin (« chemin », voir index.js), où la place
// suit l'angle, cran par cran aussi.
function geometrie(r, mode) {
  const Q = QUADRILLAGES[mode], e = fenetre(r, mode);
  if (mode === "cercle" && r.promenade === 1) {
    if (cheminDuCercle === null) {
      cheminDuCercle = [];
      for (let degres = e.de; degres <= e.a; degres += 1) cheminDuCercle.push(versLaVue(Q, ...pointDuCurseur(r, mode, degres)));
    }
    return { chemin: cheminDuCercle };
  }
  return { depart: versLaVue(Q, ...pointDuCurseur(r, mode, e.de)), fin: versLaVue(Q, ...pointDuCurseur(r, mode, e.a)) };
}
function ajuster(r, mode, s) {
  // Sur le cercle, les crans sautent le piquet A (voir valeurDuCurseur) : on repasse par la valeur.
  if (mode === "cercle") return sDeLaValeur(r, mode, valeurDuCurseur(r, mode, s));
  return auCran(s, crans(fenetre(r, mode)));
}
/**
 * Où poser le curseur dans une fiche : le point du quadrillage qui montre la valeur voulue.
 * Reçoit : donnee ({ mode, … }) ; valeur.  Renvoie : { x, y }, en pixels.
 */
export function departDuCurseur(donnee, valeur) {
  const r = regler(donnee), p = versLaVue(QUADRILLAGES[donnee.mode], ...pointDuCurseur(r, donnee.mode, valeur));
  return { x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 };
}

// ---- Les mesures ------------------------------------------------------------------------
// Un nombre « à peu près » : « = 5 » s'il tombe juste au centième, « ≈ 4,47 » sinon.
const egalOuEnviron = (v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? "= " : "≈ ") + ecrire(v);
function mesures(r, mode, s) {
  const v = valeurDuCurseur(r, mode, s);
  if (mode === "rails") {
    const u = RAILS[r.rail], w = [6, v], det = determinant(u, w), paralleles = Math.abs(det) < 1e-9 ? 1 : 0;
    // Où les rails se croisent : A + s u = B + t w ; le produit en croix donne s = (AB × w) ÷ (u × w).
    let troisieme;
    if (paralleles) troisieme = "parallèles : v = " + ecrire(6 / u[0]) + " u";
    else {
      const AB = [B_DU_RAIL[0] - A_DU_RAIL[0], B_DU_RAIL[1] - A_DU_RAIL[1]], k = determinant(AB, w) / det;
      troisieme = "ils se croisent en " + coordonnees(A_DU_RAIL[0] + k * u[0], A_DU_RAIL[1] + k * u[1]);
    }
    return { x: v, det, paralleles, lignes: ["u " + coordonnees(...u) + "   v " + coordonnees(...w), ecrire(u[0]) + " × " + ecrire(v) + " − 6 × " + ecrire(u[1]) + " = " + ecrire(det), troisieme] };
  }
  if (mode === "etirer") {
    const vx = v * U_ETIRE[0], vy = v * U_ETIRE[1], longueur = Math.hypot(vx, vy);
    const troisieme = v === 0 ? "longueur 0 : la flèche nulle" : "longueur √(" + ecrire(Math.abs(vx)) + "² + " + ecrire(Math.abs(vy)) + "²) " + egalOuEnviron(longueur);
    return { x: v, vx, vy, longueur, lignes: ["k = " + ecrire(v), ecrire(v) + " × (3 ; 2) = " + coordonnees(vx, vy), troisieme] };
  }
  if (mode === "droite") {
    const E = EQUATIONS[r.equation], valeur = E.a * X_DE_M + E.b * v + E.c, dessus = Math.abs(valeur) < 1e-9 ? 1 : 0;
    return { x: v, valeur, dessus, lignes: [E.ecrit, "M" + coordonnees(X_DE_M, v) + " : " + calculPose(E, X_DE_M, v) + " = " + ecrire(valeur), dessus ? "M est sur la droite" : "M n'est pas sur la droite"] };
  }
  if (mode === "somme") {
    // Case par case : sx = 3 + x de v, sy = 2 + y de v. Le compteur écrit la somme dans l'ordre
    // des trajets, et la relation de Chasles avec le point du milieu du chemin (B, ou D si v passe d'abord).
    const u = PREMIER_TRAJET, w = [r.trajet, v], sx = u[0] + w[0], sy = u[1] + w[1], nul = sx === 0 && sy === 0 ? 1 : 0;
    const [premier, second] = r.ordre === 2 ? [w, u] : [u, w], P = r.ordre === 2 ? "D" : "B";
    const lignes = [coordonnees(...premier) + " + " + coordonnees(...second) + " = " + coordonnees(sx, sy)];
    if (nul) lignes.push("A" + P + " + " + P + "A = AA : le vecteur nul", "on est revenu au départ");
    else lignes.push("A" + P + " + " + P + "C = AC");
    return { x: v, vx: w[0], vy: v, sx, sy, nul, lignes };
  }
  if (mode === "milieu") {
    // M est à AM = v du bout A, sur un pont de 10 : ses coordonnées avancent de v dixièmes du chemin.
    const { A, B } = PONTS[r.pont], [mx, my] = pointDuCurseur(r, mode, v), milieu = Math.abs(2 * v - LONGUEUR_DU_PONT) < 1e-9 ? 1 : 0;
    const lignes = ["M" + coordonnees(mx, my) + "   AM = " + ecrire(v) + "   MB = " + ecrire(LONGUEUR_DU_PONT - v)];
    if (r.escalier) lignes.push("AB² = " + ecrire(B[0] - A[0]) + "² + " + ecrire(B[1] - A[1]) + "² = " + ecrire(LONGUEUR_DU_PONT ** 2) + " : AB = " + ecrire(LONGUEUR_DU_PONT));
    if (milieu) lignes.push("milieu : ((" + ecrire(A[0]) + " + " + ecrire(B[0]) + ") ÷ 2 ; (" + ecrire(A[1]) + " + " + ecrire(B[1]) + ") ÷ 2)");
    return { x: v, am: v, mb: LONGUEUR_DU_PONT - v, mx, my, milieu, lignes };
  }
  if (mode === "pente") {
    // M(colonne ; v) comparé à la hauteur du toit au-dessus de sa colonne.
    const T = TOITS[r.toit], X = r.colonne, h = hauteurDuToit(T, X), dessus = Math.abs(v - h) < 1e-9 ? 1 : 0;
    const verdict = dessus ? "M est sur le toit" : v > h ? "M est au-dessus du toit" : "M est sous le toit";
    const lignes = r.formule
      ? [T.ecrit, "M" + coordonnees(X, v) + " : " + T.pente + " × " + ecrire(X) + " + " + ecrire(T.b) + " = " + ecrire(h), verdict]
      : ["M" + coordonnees(X, v), verdict];
    return { x: v, toit: h, dessus, ecart: v - h, lignes };
  }
  if (mode === "cercle") {
    // L'angle AMB, la distance OM (O, le milieu de [AB], est l'origine), et où est M.
    const M = pointDuCurseur(r, mode, v), { angle, produit } = angleEnM(M), om = Math.hypot(M[0], M[1]);
    const droit = Math.abs(produit) < 1e-9 ? 1 : 0;
    const ou = Math.abs(om - RAYON_DU_CERCLE) < 1e-9 ? "sur le" : om < RAYON_DU_CERCLE ? "dans le" : "hors du";
    const degres = droit ? "= 90" : (Math.abs(angle - Math.round(angle)) < 1e-6 ? "= " : "≈ ") + Math.round(angle);
    const lignes = ["angle AMB " + degres + "°", "OM " + egalOuEnviron(om) + (ou === "sur le" ? ", la moitié de AB" : ""), "M est " + ou + " cercle"];
    return { x: v, angle, om, droit, lignes };
  }
  // Le projeté : AM par Pythagore dans le triangle AHM, rectangle en H ; l'angle en M, entre MA et le sol.
  const { tH, AH } = projete(TERRAINS[r.terrain]), HM = Math.abs(v - tH), am = Math.hypot(AH, HM);
  const angle = Math.round((Math.atan2(AH, HM) * 180) / Math.PI), pied = HM < 1e-9 ? 1 : 0;
  const lignes = ["AM " + egalOuEnviron(am), "angle en M : " + angle + "°"];
  if (pied) lignes.push("M est en H : le plus court");
  return { x: v, am, angle, pied, lignes };
}

// ---- Le dessin : le quadrillage, les droites, le curseur ------------------------------------
function quadrillage(ctx, Q) {
  const P = (x, y) => versLaVue(Q, x, y), coin = P(Q.xmin, Q.ymax), autre = P(Q.xmax, Q.ymin);
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(coin.x, coin.y, autre.x - coin.x, autre.y - coin.y);
  ctx.strokeStyle = DOUX; ctx.lineWidth = 1;
  for (let x = Q.xmin; x <= Q.xmax; x++) { ctx.beginPath(); ctx.moveTo(P(x, 0).x, coin.y); ctx.lineTo(P(x, 0).x, autre.y); ctx.stroke(); }
  for (let y = Q.ymin; y <= Q.ymax; y++) { ctx.beginPath(); ctx.moveTo(coin.x, P(0, y).y); ctx.lineTo(autre.x, P(0, y).y); ctx.stroke(); }
  // Les deux axes, et un nombre tous les deux carreaux.
  const o = P(0, 0);
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(coin.x, o.y); ctx.lineTo(autre.x, o.y); ctx.moveTo(o.x, coin.y); ctx.lineTo(o.x, autre.y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "9px system-ui, sans-serif";
  // Les nombres longent les axes ; ou, si le quadrillage le demande (auBord), son bord du bas et
  // son bord de gauche : le long des axes, ils gêneraient les nombres de la figure (l'escalier de ku).
  const ligneDesX = Q.auBord ? autre.y : o.y, colonneDesY = Q.auBord ? coin.x : o.x;
  // Un nombre tous les deux carreaux ; à chaque carreau si le quadrillage le demande (tous).
  const ecrit = (n) => Q.tous || n % 2 === 0;
  ctx.textAlign = "center";
  for (let x = Q.xmin; x <= Q.xmax; x++) if ((Q.auBord || x !== 0) && ecrit(x)) ctx.fillText(ecrire(x), P(x, 0).x, ligneDesX + 11);
  ctx.textAlign = "right";
  for (let y = Q.ymin; y <= Q.ymax; y++) if ((Q.auBord || y !== 0) && ecrit(y)) ctx.fillText(ecrire(y), colonneDesY - 3, P(0, y).y + 3);
  if (!Q.auBord) ctx.fillText("0", o.x - 3, o.y + 11);
  ctx.restore();
}
// Une droite entière, par un point et une direction, coupée aux bords du quadrillage.
function droiteEntiere(ctx, Q, [x, y], [dx, dy], teinte, { epaisseur = 2, tirets = null } = {}) {
  const coin = versLaVue(Q, Q.xmin, Q.ymax), autre = versLaVue(Q, Q.xmax, Q.ymin);
  const a = versLaVue(Q, x - 100 * dx, y - 100 * dy), b = versLaVue(Q, x + 100 * dx, y + 100 * dy);
  ctx.save();
  ctx.beginPath(); ctx.rect(coin.x, coin.y, autre.x - coin.x, autre.y - coin.y); ctx.clip();
  ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; if (tirets) ctx.setLineDash(tirets);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.restore();
}
// Un vecteur : une flèche d'un point du quadrillage à un autre (rien s'il est nul).
function vecteur(ctx, Q, o, [x1, y1], [x2, y2], teinte, epaisseur = 3) {
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-9) return;
  const a = versLaVue(Q, x1, y1), b = versLaVue(Q, x2, y2);
  o.outils.fleche(ctx, a.x, a.y, b.x, b.y, teinte, epaisseur);
}
// Un point du quadrillage : un rond plein, et son nom à côté.
function pointNomme(ctx, Q, [x, y], nom, teinte, { dx = 8, dy = -8, alignement = "left" } = {}) {
  const p = versLaVue(Q, x, y);
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
  if (nom) texteAuHalo(ctx, nom, p.x + dx, p.y + dy, { gras: true, taille: 11, alignement });
}
// Le curseur : un anneau de la couleur de l'île, assez transparent pour laisser voir la pointe
// de la flèche qu'il tient.
function anneau(ctx, p, accent) {
  ctx.save();
  ctx.globalAlpha = 0.3; ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 2 * Math.PI); ctx.fill();
  ctx.globalAlpha = 1; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
// Le petit carré de l'angle droit, au point p, entre les directions d1 et d2 (des longueurs de 1).
// « teinte » : l'encre, sauf si on en donne une autre (le rouge de l'angle trouvé, dans compas10) ;
// « c » : le côté du carré, en carreaux (plus grand dans compas10, pour dépasser de l'anneau).
function angleDroit(ctx, Q, [x, y], d1, d2, teinte = ENCRE, c = 0.45) {
  const pts = [[x + c * d1[0], y + c * d1[1]], [x + c * (d1[0] + d2[0]), y + c * (d1[1] + d2[1])], [x + c * d2[0], y + c * d2[1]]].map((p) => versLaVue(Q, ...p));
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y); ctx.stroke(); ctx.restore();
}

function dessinerLesRails(ctx, Q, m, o) {
  const u = RAILS[o.r.rail], w = [6, m.x], A = A_DU_RAIL, B = B_DU_RAIL;
  // Les deux rails, en pointillés, et leurs traverses : un rond à chaque pas du vecteur.
  droiteEntiere(ctx, Q, A, u, GRIS, { epaisseur: 2, tirets: [6, 4] });
  droiteEntiere(ctx, Q, B, w, GRIS, { epaisseur: 2, tirets: [6, 4] });
  ctx.save(); ctx.fillStyle = GRIS;
  for (const [depart, pas] of [[A, u], [B, w]]) {
    for (let k = -6; k <= 6; k++) {
      const p = versLaVue(Q, depart[0] + k * pas[0], depart[1] + k * pas[1]);
      if (p.x < Q.gauche - 1 || p.x > Q.gauche + (Q.xmax - Q.xmin) * Q.U + 1 || p.y < Q.haut - 1 || p.y > Q.haut + (Q.ymax - Q.ymin) * Q.U + 1) continue;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 2 * Math.PI); ctx.fill();
    }
  }
  ctx.restore();
  // Le point de rencontre, s'il tombe dans le quadrillage (et pas au départ des rails).
  if (!m.paralleles) {
    const AB = [B[0] - A[0], B[1] - A[1]], k = determinant(AB, w) / m.det, I = [A[0] + k * u[0], A[1] + k * u[1]];
    if (I[0] >= Q.xmin && I[0] <= Q.xmax && I[1] >= Q.ymin && I[1] <= Q.ymax) pointNomme(ctx, Q, I, "ils se croisent", COULEURS.rouge, { dx: 0, dy: -10, alignement: "center" });
  }
  vecteur(ctx, Q, o, A, [A[0] + u[0], A[1] + u[1]], ENCRE, 3);
  vecteur(ctx, Q, o, B, [B[0] + w[0], B[1] + w[1]], o.accent, 3);
  const pu = versLaVue(Q, A[0] + u[0] / 2, A[1] + u[1] / 2);
  texteAuHalo(ctx, "u", pu.x - 9, pu.y, { gras: true, taille: 12 });
  const pv = versLaVue(Q, B[0] + w[0] / 2, B[1] + w[1] / 2);
  texteAuHalo(ctx, "v", pv.x + 10, pv.y + 12, { gras: true, taille: 12 });
  if (m.paralleles) texteAuHalo(ctx, "les rails ne se croisent jamais", 160, Q.haut + (Q.ymax - Q.ymin) * Q.U + 32, { gras: true, taille: 12, teinte: COULEURS.vert });
  anneau(ctx, versLaVue(Q, B[0] + w[0], B[1] + w[1]), o.accent);
}

function dessinerLaFlecheEtiree(ctx, Q, m, o) {
  // Le petit escalier de la flèche ku : 3k à droite, puis 2k en haut (les deux côtés de l'angle droit).
  if (m.x !== 0) {
    const a = versLaVue(Q, 0, 0), b = versLaVue(Q, m.vx, 0), c = versLaVue(Q, m.vx, m.vy);
    ctx.save(); ctx.strokeStyle = GRIS; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, ecrire(Math.abs(m.vx)), (a.x + b.x) / 2, a.y + (m.vy > 0 ? 13 : -6), { taille: 10, teinte: ENCRE_DOUCE });
    // Le côté vertical est nommé à sa droite : dehors quand k > 0, dans le triangle quand k < 0 (à
    // sa gauche, il touchait les nombres du bord). Les nombres des axes sont au bord du quadrillage
    // (QUADRILLAGES.etirer.auBord) : ces deux-là ne les touchent pas.
    texteAuHalo(ctx, ecrire(Math.abs(m.vy)), b.x + 6, (b.y + c.y) / 2 + 3, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  }
  // La droite qui porte u : la flèche ku ne la quitte jamais.
  droiteEntiere(ctx, Q, [0, 0], U_ETIRE, GRIS, { epaisseur: 1.2, tirets: [6, 4] });
  vecteur(ctx, Q, o, [0, 0], [m.vx, m.vy], o.accent, 4);
  vecteur(ctx, Q, o, [0, 0], U_ETIRE, ENCRE, 2);
  const pu = versLaVue(Q, 1.5, 1);
  texteAuHalo(ctx, "u", pu.x - 6, pu.y - 6, { gras: true, taille: 12 });
  if (m.x === 0) pointNomme(ctx, Q, [0, 0], "", o.accent);
  anneau(ctx, versLaVue(Q, m.vx, m.vy), o.accent);
}

function dessinerLaDroite(ctx, Q, m, o) {
  const E = EQUATIONS[o.r.equation], directeur = [-E.b, E.a];
  droiteEntiere(ctx, Q, E.depart, directeur, ENCRE, { epaisseur: 2.5 });
  // Le vecteur directeur (−b ; a), posé sur la droite, et son nom.
  const fin = [E.depart[0] + directeur[0], E.depart[1] + directeur[1]];
  vecteur(ctx, Q, o, E.depart, fin, o.accent, 3.5);
  const milieu = versLaVue(Q, (E.depart[0] + fin[0]) / 2, (E.depart[1] + fin[1]) / 2);
  // Son nom va sous la droite, à droite du milieu : au-dessus à gauche, il tombait sur l'axe des y.
  texteAuHalo(ctx, coordonnees(...directeur), milieu.x + (E.b === 0 ? 8 : 2), milieu.y + (E.b === 0 ? 0 : 15), { gras: true, taille: 11, alignement: "left", teinte: ENCRE });
  // La verticale où monte M, en pointillés.
  droiteEntiere(ctx, Q, [X_DE_M, 0], [0, 1], GRIS, { epaisseur: 1.2, tirets: [4, 4] });
  pointNomme(ctx, Q, [X_DE_M, m.x], "M", m.dessus ? COULEURS.vert : COULEURS.rouge, { dx: 14, dy: 4 });
  anneau(ctx, versLaVue(Q, X_DE_M, m.x), o.accent);
}

function dessinerLeProjete(ctx, Q, m, o) {
  const T = TERRAINS[o.r.terrain], { tH, tV } = projete(T), A = T.A, H = pointDuSol(T, tH), V = pointDuSol(T, tV), P = pointDuSol(T, T.pied), M = pointDuSol(T, m.x);
  // La terre sous le sol : tout ce qui est sous la ligne, coupé au quadrillage.
  const coin = versLaVue(Q, Q.xmin, Q.ymax), autre = versLaVue(Q, Q.xmax, Q.ymin);
  const loin = (t) => versLaVue(Q, ...pointDuSol(T, t));
  ctx.save(); ctx.beginPath(); ctx.rect(coin.x, coin.y, autre.x - coin.x, autre.y - coin.y); ctx.clip();
  const g = loin(-40), d = loin(40);
  ctx.fillStyle = TERRE; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(d.x, d.y); ctx.lineTo(d.x, d.y + 2000); ctx.lineTo(g.x, g.y + 2000); ctx.closePath(); ctx.fill();
  ctx.restore();
  droiteEntiere(ctx, Q, T.O, T.d, ENCRE, { epaisseur: 2.5 });
  // Le soleil tout en haut, au-dessus de A, et son rayon jusqu'au sol : l'ombre du sommet tombe en V.
  const soleil = versLaVue(Q, A[0], Q.ymax - 0.1), pA = versLaVue(Q, ...A), pV = versLaVue(Q, ...V), pP = versLaVue(Q, ...P);
  ctx.save();
  ctx.strokeStyle = COULEURS.jaune; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(soleil.x, soleil.y); ctx.lineTo(pV.x, pV.y); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = COULEURS.jaune; ctx.strokeStyle = CUIVRE;
  ctx.beginPath(); ctx.arc(soleil.x, soleil.y, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  // L'ombre du poteau, du pied P à V, posée sur le sol.
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.globalAlpha = 0.4;
  ctx.beginPath(); ctx.moveTo(pP.x, pP.y); ctx.lineTo(pV.x, pV.y); ctx.stroke();
  // Le poteau penché, du pied au sommet.
  ctx.globalAlpha = 1; ctx.strokeStyle = BOIS; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(pP.x, pP.y); ctx.lineTo(pA.x, pA.y); ctx.stroke();
  ctx.restore();
  // Le fil de A à M, de la couleur de l'île, plus fin que le poteau, et l'angle droit quand M est au pied H.
  const pM = versLaVue(Q, ...M);
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pM.x, pM.y); ctx.stroke(); ctx.restore();
  if (m.pied) {
    const n = [A[0] - H[0], A[1] - H[1]], L = Math.hypot(...n);
    angleDroit(ctx, Q, H, T.d, [n[0] / L, n[1] / L]);
  }
  // Le nom de A, à sa gauche ; mais tout près de l'axe des y (la pente), à sa droite, au-dessus du poteau.
  const pres = A[0] < 2;
  pointNomme(ctx, Q, A, "A", ENCRE, { dx: pres ? 9 : -8, dy: pres ? -8 : -6, alignement: pres ? "left" : "right" });
  if (Math.abs(tV - tH) > 1e-9) pointNomme(ctx, Q, V, "", GRIS);
  if (m.pied) texteAuHalo(ctx, "H", pM.x + 4, pM.y + 16, { gras: true, taille: 11, alignement: "left" });
  anneau(ctx, pM, o.accent);
}

// ---- Le dessin des modes du collège (14 décembre 2026) ------------------------------------
// Un trait du quadrillage, en pixels : plein, ou en pointillés.
function segment(ctx, Q, de, a, teinte, { epaisseur = 2, tirets = null } = {}) {
  const p = versLaVue(Q, ...de), q = versLaVue(Q, ...a);
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round"; if (tirets) ctx.setLineDash(tirets);
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.restore();
}
// Le nom d'un côté du triangle (de, a, loin), posé près de son milieu, du côté opposé au troisième
// sommet « loin » : les noms des trois côtés restent hors du triangle, sans se toucher.
function nomDuCote(ctx, Q, de, a, loin, texte, teinte = ENCRE) {
  const p = versLaVue(Q, ...de), q = versLaVue(Q, ...a), t = versLaVue(Q, ...loin), L = Math.hypot(q.x - p.x, q.y - p.y);
  if (L < 1e-9) return;
  const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
  let nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L;                  // une perpendiculaire au côté
  if (nx * (t.x - mx) + ny * (t.y - my) > 0) { nx = -nx; ny = -ny; }   // tournée vers l'extérieur
  const alignement = nx > 0.35 ? "left" : nx < -0.35 ? "right" : "center";
  texteAuHalo(ctx, texte, mx + 9 * nx, my + 10 * ny + 4, { gras: true, taille: 12, alignement, teinte });
}
// Le nom d'un sommet, poussé loin du centre « centre » (du triangle, du cercle) : hors du dessin.
// « distance » : à combien de pixels du point ; plus loin pour le curseur, que l'anneau entoure.
function nomDuSommet(ctx, Q, p, centre, nom, teinte = ENCRE, distance = 13) {
  const a = versLaVue(Q, ...p), c = versLaVue(Q, ...centre), L = Math.hypot(a.x - c.x, a.y - c.y);
  const [dx, dy] = L < 1e-9 ? [0, -1] : [(a.x - c.x) / L, (a.y - c.y) / L];
  // Un nom qui part sur le côté s'écrit en s'éloignant du point (« A = C » ne recouvre pas A).
  const alignement = dx > 0.35 ? "left" : dx < -0.35 ? "right" : "center";
  texteAuHalo(ctx, nom, a.x + distance * dx, a.y + distance * dy + 4, { gras: true, taille: 11, alignement });
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(a.x, a.y, 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
}

function dessinerLaSomme(ctx, Q, m, o) {
  const A = [0, 0], u = PREMIER_TRAJET, v = [m.vx, m.vy], C = [m.sx, m.sy];
  const B = [A[0] + u[0], A[1] + u[1]], D = [A[0] + v[0], A[1] + v[1]];
  const vDabord = o.r.ordre === 2, milieu = vDabord ? D : B;
  // Quand v passe d'abord, l'autre chemin (u puis v) reste là, en pointillés : les deux chemins
  // ferment un parallélogramme, et arrivent au même point C.
  if (vDabord && !m.nul) {
    for (const [de, a] of [[A, B], [B, C]]) {
      const p = versLaVue(Q, ...de), q = versLaVue(Q, ...a);
      o.outils.fleche(ctx, p.x, p.y, q.x, q.y, GRIS, 2, true);
    }
  }
  // Le raccourci, la somme, en rouge : du départ A à l'arrivée C.
  if (!m.nul) vecteur(ctx, Q, o, A, C, COULEURS.rouge, 4);
  // Le chemin, bout à bout : u en noir, v de la couleur de l'île.
  const [teinte1, teinte2] = vDabord ? [o.accent, ENCRE] : [ENCRE, o.accent];
  vecteur(ctx, Q, o, A, milieu, teinte1, 3);
  vecteur(ctx, Q, o, milieu, C, teinte2, 3);
  nomDuCote(ctx, Q, A, milieu, C, vDabord ? "v" : "u", teinte1);
  nomDuCote(ctx, Q, milieu, C, A, vDabord ? "u" : "v", teinte2);
  if (!m.nul) nomDuCote(ctx, Q, A, C, milieu, "u + v", COULEURS.rouge);
  // Les sommets : A le départ, B (ou D) le bout du premier trajet, C l'arrivée. Revenu au
  // départ, C est en A : on n'écrit que A.
  const centre = [(A[0] + milieu[0] + C[0]) / 3, (A[1] + milieu[1] + C[1]) / 3];
  nomDuSommet(ctx, Q, A, m.nul ? milieu : centre, m.nul ? "A = C" : "A", ENCRE, m.nul ? 17 : 13);
  nomDuSommet(ctx, Q, milieu, m.nul ? A : centre, vDabord ? "D" : "B");
  if (!m.nul) nomDuSommet(ctx, Q, C, centre, "C", COULEURS.rouge, 20);
  anneau(ctx, versLaVue(Q, ...C), o.accent);
}

function dessinerLeMilieu(ctx, Q, m, o) {
  const { A, B } = PONTS[o.r.pont], M = [m.mx, m.my], coin = [B[0], A[1]];
  // Les coordonnées de M : deux pointillés, jusqu'à l'axe des x et jusqu'à l'axe des y.
  segment(ctx, Q, M, [M[0], 0], GRIS, { epaisseur: 1, tirets: [3, 3] });
  segment(ctx, Q, M, [0, M[1]], GRIS, { epaisseur: 1, tirets: [3, 3] });
  // Le triangle caché sous le pont (réglage « escalier ») : 6 vers la droite, puis 8 vers le haut.
  if (o.r.escalier) {
    segment(ctx, Q, A, coin, ENCRE_DOUCE, { epaisseur: 1.5, tirets: [5, 4] });
    segment(ctx, Q, coin, B, ENCRE_DOUCE, { epaisseur: 1.5, tirets: [5, 4] });
    angleDroit(ctx, Q, coin, [-1, 0], [0, 1]);
    const bas = versLaVue(Q, (A[0] + coin[0]) / 2, A[1]), droite = versLaVue(Q, coin[0], (coin[1] + B[1]) / 2);
    texteAuHalo(ctx, ecrire(coin[0] - A[0]), bas.x, bas.y + 14, { gras: true, taille: 11, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, ecrire(B[1] - coin[1]), droite.x + 7, droite.y + 4, { gras: true, taille: 11, teinte: ENCRE_DOUCE, alignement: "left" });
    // Au milieu, le petit triangle sous AM : la moitié de chaque côté, 3 et 4.
    if (m.milieu) {
      const pied = [M[0], A[1]];
      segment(ctx, Q, pied, M, o.accent, { epaisseur: 1.5, tirets: [5, 4] });
      const p = versLaVue(Q, (A[0] + pied[0]) / 2, A[1]), q = versLaVue(Q, pied[0], (pied[1] + M[1]) / 2);
      texteAuHalo(ctx, ecrire(pied[0] - A[0]), p.x, p.y - 6, { gras: true, taille: 11, teinte: o.accent });
      texteAuHalo(ctx, ecrire(M[1] - pied[1]), q.x - 6, q.y + 4, { gras: true, taille: 11, teinte: o.accent, alignement: "right" });
    }
  }
  // Le pont : une planche de bois clair, et la partie AM de la couleur de l'île.
  segment(ctx, Q, A, B, PLANCHE, { epaisseur: 9 });
  if (m.am > 0) segment(ctx, Q, A, M, o.accent, { epaisseur: 3.5 });
  // Au milieu, le codage des deux moitiés égales : un petit trait rouge en travers de chacune.
  if (m.milieu) {
    const L = LONGUEUR_DU_PONT, d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    for (const t of [L / 4, (3 * L) / 4]) {
      const c = [A[0] + t * d[0], A[1] + t * d[1]], n = [-d[1] * 0.4, d[0] * 0.4];
      segment(ctx, Q, [c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], COULEURS.rouge, { epaisseur: 2.5 });
    }
  }
  pointNomme(ctx, Q, A, "A" + coordonnees(...A), ENCRE, { dx: -9, dy: 4, alignement: "right" });
  pointNomme(ctx, Q, B, "B" + coordonnees(...B), ENCRE, { dx: 9, dy: 4 });
  pointNomme(ctx, Q, M, "M", m.milieu ? COULEURS.vert : COULEURS.rouge, { dx: -14, dy: -9, alignement: "right" });
  anneau(ctx, versLaVue(Q, ...M), o.accent);
}

function dessinerLaPente(ctx, Q, m, o) {
  const T = TOITS[o.r.toit], X = o.r.colonne, P = (x, y) => versLaVue(Q, x, y);
  // Sous le toit, une teinte douce : du sol (y = 0) au toit, du mur (x = 0) au bord du quadrillage.
  const coins = [P(0, 0), P(0, T.b), P(Q.xmax, hauteurDuToit(T, Q.xmax)), P(Q.xmax, 0)];
  ctx.save(); ctx.fillStyle = TERRE; ctx.globalAlpha = 0.7;
  ctx.beginPath(); coins.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Les marches du toit, en pointillés : « avance » vers la droite, puis « monte » vers le haut.
  ctx.save(); ctx.strokeStyle = GRIS; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath();
  for (let x = 0; x + T.avance <= Q.xmax; x += T.avance) {
    const a = P(x, hauteurDuToit(T, x)), b = P(x + T.avance, hauteurDuToit(T, x)), c = P(x + T.avance, hauteurDuToit(T, x + T.avance));
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y);
  }
  ctx.stroke(); ctx.restore();
  // Les nombres de la première marche.
  const debut = P(0, T.b), palier = P(T.avance, T.b), haut = P(T.avance, T.b + T.monte);
  texteAuHalo(ctx, "+ " + T.avance, (debut.x + palier.x) / 2, debut.y + 13, { gras: true, taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "+ " + T.monte, palier.x + 5, (palier.y + haut.y) / 2 + 4, { gras: true, taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  // Le mur, du sol au toit, et le toit lui-même, jusqu'au bord.
  segment(ctx, Q, [0, 0], [0, T.b], ENCRE_DOUCE, { epaisseur: 4 });
  segment(ctx, Q, [0, T.b], [Q.xmax, hauteurDuToit(T, Q.xmax)], BOIS, { epaisseur: 4 });
  pointNomme(ctx, Q, [0, T.b], "", ENCRE);
  // La colonne où monte M, en pointillés, et M : vert sur le toit, rouge ailleurs.
  droiteEntiere(ctx, Q, [X, 0], [0, 1], GRIS, { epaisseur: 1.2, tirets: [4, 4] });
  pointNomme(ctx, Q, [X, m.x], "M", m.dessus ? COULEURS.vert : COULEURS.rouge, { dx: 14, dy: 4 });
  anneau(ctx, P(X, m.x), o.accent);
}

function dessinerLeCercle(ctx, Q, m, o) {
  const A = A_DU_CERCLE, B = B_DU_CERCLE, O = [0, 0], M = pointDuCurseur(o.r, "cercle", m.x);
  const pA = versLaVue(Q, ...A), pB = versLaVue(Q, ...B), pO = versLaVue(Q, ...O), pM = versLaVue(Q, ...M);
  // La droite où l'on se promène, quand on quitte le cercle (réglage « promenade »).
  if (o.r.promenade === 2) droiteEntiere(ctx, Q, [0, Y_DE_LA_PROMENADE], [1, 0], GRIS, { epaisseur: 1.2, tirets: [4, 4] });
  // Le cercle de diamètre [AB], de la couleur de l'île (les arcs de compas le sont).
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(pO.x, pO.y, RAYON_DU_CERCLE * Q.U, 0, 2 * Math.PI); ctx.stroke();
  // Le triangle AMB, à peine teinté.
  ctx.fillStyle = o.accent; ctx.globalAlpha = 0.12;
  ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pM.x, pM.y); ctx.lineTo(pB.x, pB.y); ctx.closePath(); ctx.fill();
  ctx.restore();
  // La médiane [OM], en pointillés : un rayon, quand M est sur le cercle.
  segment(ctx, Q, O, M, ENCRE_DOUCE, { epaisseur: 1.5, tirets: [5, 4] });
  // Les côtés [MA] et [MB], puis le fil tendu entre les piquets, [AB].
  segment(ctx, Q, M, A, ENCRE, { epaisseur: 2 });
  segment(ctx, Q, M, B, ENCRE, { epaisseur: 2 });
  segment(ctx, Q, A, B, ENCRE, { epaisseur: 3 });
  // Les piquets et le centre O, puis l'anneau du curseur.
  nomDuSommet(ctx, Q, A, [0, 1], "A");
  nomDuSommet(ctx, Q, B, [0, 1], "B");
  nomDuSommet(ctx, Q, O, [0, 1], "O", ENCRE_DOUCE);
  anneau(ctx, pM, o.accent);
  // L'angle en M, en rouge, par-dessus l'anneau (sinon l'anneau le cacherait) : le carré quand
  // il est droit, un arc sinon. Près d'un piquet, le carré rapetisse pour ne pas le dépasser.
  const vers = (P) => { const d = [P[0] - M[0], P[1] - M[1]], L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
  if (m.droit) {
    const cote = Math.min(1.1, 0.5 * Math.min(Math.hypot(A[0] - M[0], A[1] - M[1]), Math.hypot(B[0] - M[0], B[1] - M[1])));
    angleDroit(ctx, Q, M, vers(A), vers(B), COULEURS.rouge, cote);
  } else {
    const a1 = Math.atan2(pA.y - pM.y, pA.x - pM.x), a2 = Math.atan2(pB.y - pM.y, pB.x - pM.x);
    let ecart = a2 - a1;
    if (ecart > Math.PI) ecart -= 2 * Math.PI;
    if (ecart < -Math.PI) ecart += 2 * Math.PI;
    ctx.save(); ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(pM.x, pM.y, 18, a1, a1 + ecart, ecart < 0); ctx.stroke(); ctx.restore();
  }
  // Le promeneur M, nommé vers l'extérieur du cercle : vert quand l'angle est droit.
  nomDuSommet(ctx, Q, M, O, "M", m.droit ? COULEURS.vert : COULEURS.rouge, 22);
}

function dessiner(ctx, g, m, o) {
  const Q = QUADRILLAGES[o.mode];
  quadrillage(ctx, Q);
  if (o.mode === "rails") dessinerLesRails(ctx, Q, m, o);
  else if (o.mode === "etirer") dessinerLaFlecheEtiree(ctx, Q, m, o);
  else if (o.mode === "droite") dessinerLaDroite(ctx, Q, m, o);
  else if (o.mode === "somme") dessinerLaSomme(ctx, Q, m, o);
  else if (o.mode === "milieu") dessinerLeMilieu(ctx, Q, m, o);
  else if (o.mode === "pente") dessinerLaPente(ctx, Q, m, o);
  else if (o.mode === "cercle") dessinerLeCercle(ctx, Q, m, o);
  else dessinerLeProjete(ctx, Q, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const REPERE = {
  monde: "repere", nom: "le monde du repère",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  // Changer de sol déplace l'axe du curseur : tout repart de neuf. De même, passer du cercle à la
  // droite (compas10) : le point M retourne alors à l'endroit du chemin le plus proche de son départ.
  regler, mesures, geometrie, ajuster, refaire: ["terrain", "promenade"], dessiner,
};

// 19 décembre 2026, la première, P3 : le produit scalaire (tresor8) et l'équation du cercle (tresor9), dans algebre-et-hasard.js.
brancherLesModes(REPERE, PAQUET_DU_REPERE);
