/*
  LE REPÈRE : LES CALCULS
  =======================
  Le « mini GeoGebra maison » demandé par Jérôme (2 décembre 2026, validé le 13 dans le plan de
  l'Olympiade de seconde) : un repère où l'on trace des courbes et pose des points et des
  vecteurs, et qui demande ses calculs à Giac pour répondre EXACTEMENT (√5, 3/2, pas 2,236).

  Ce fichier ne touche pas à l'écran et ne parle pas lui-même à Giac : il FABRIQUE les commandes
  à envoyer (COMMANDES) et LIT les réponses (lireListe, lireTableau, nettoyer). Le composant
  Repere.svelte envoie et reçoit. Tout est testé dans repere.test.js, sans Giac.

  CE QUE GIAC RÉPOND (relevé le 13 décembre 2026 dans le jeu, giac 1.9.0)
    seq(evalf(subst(x^2-3*x+1,x,t)),t,-2,4,0.5)   → [11.0,7.75,…]          les points d'une courbe
    solve(x^2-3*x+1=0,x)                           → list[1/2*(-sqrt(5)+3),…] les zéros, exacts
    simplify(subst(f,x,3/2))                       → -5/4=-1.25             la valeur exacte, PUIS « = » et l'approché
    latex(sqrt(5))                                 → "\sqrt{5}"             pour KaTeX
    tabvar(f,x)                                    → [[x,-infinity," ",3/2," ",+infinity],[y'=…],[y=…,+infinity,"↘",-5/4,"↗",+infinity],…]
    tabsign((x-2)*(x+3),x)                         → [[x,-infinity," ",-3," ",2," ",+infinity],[(x-2)*(x+3),+infinity,"+",0,"-",0,"+",+infinity]]
    seq(evalf(subst(1/x,x,t)),…)                   → […,-4.0,infinity,4.0,…] un trou dans la courbe
    seq(evalf(subst(sqrt(x),x,t)),…)               → [i,0.707…*i,0.0,…]     des complexes : pas de point
    [2,3]+[1,-1]                                   → [3,2]
*/

// ---- Le cadre : ce qu'on voit, et le passage des mathématiques à l'écran -------------------
export const CADRE_DE_DEPART = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
export const LARGEUR = 360;   // le dessin, en unités SVG (carré)

// Le passage d'un point mathématique (x ; y) au dessin, et retour.
export function versEcran(cadre, x, y) {
  return {
    x: ((x - cadre.xMin) / (cadre.xMax - cadre.xMin)) * LARGEUR,
    y: LARGEUR - ((y - cadre.yMin) / (cadre.yMax - cadre.yMin)) * LARGEUR,
  };
}
export function versMaths(cadre, px, py) {
  return {
    x: cadre.xMin + (px / LARGEUR) * (cadre.xMax - cadre.xMin),
    y: cadre.yMin + ((LARGEUR - py) / LARGEUR) * (cadre.yMax - cadre.yMin),
  };
}

// Le pas des graduations : 1, 2, 5 ou 10 selon la largeur du cadre, pour 6 à 12 graduations.
export function pasDesGraduations(cadre) {
  const etendue = cadre.xMax - cadre.xMin;
  for (const pas of [0.5, 1, 2, 5, 10, 20, 50]) if (etendue / pas <= 14) return pas;
  return 100;
}

// Les graduations d'un axe entre deux bornes, multiples du pas.
export function graduations(min, max, pas) {
  const liste = [];
  for (let v = Math.ceil(min / pas) * pas; v <= max + 1e-9; v += pas) liste.push(Math.round(v * 1000) / 1000);
  return liste;
}

// Zoomer (facteur < 1 : on se rapproche) autour du centre du cadre ; glisser d'un décalage.
export function zoomer(cadre, facteur) {
  const cx = (cadre.xMin + cadre.xMax) / 2, cy = (cadre.yMin + cadre.yMax) / 2;
  const dx = ((cadre.xMax - cadre.xMin) / 2) * facteur, dy = ((cadre.yMax - cadre.yMin) / 2) * facteur;
  if (dx < 0.5 || dx > 500) return cadre;
  return { xMin: cx - dx, xMax: cx + dx, yMin: cy - dy, yMax: cy + dy };
}
export function glisser(cadre, dx, dy) {
  return { xMin: cadre.xMin + dx, xMax: cadre.xMax + dx, yMin: cadre.yMin + dy, yMax: cadre.yMax + dy };
}

// Arrondit une valeur au pas de la grille (pour qu'un point posé au doigt tombe sur un nombre simple).
export function auPas(valeur, pas) {
  return Math.round(valeur / pas) * pas;
}

// ---- Ce qu'on écrit à Giac ----------------------------------------------------------------
// Une expression tapée par le joueur, nettoyée : les virgules deviennent des points, « × » un
// « * », « ² » et « ³ » des puissances, « √ » la racine. Rien d'autre : c'est Giac qui lit.
export function enEcritureGiac(expression) {
  return String(expression ?? "")
    .replace(/,/g, ".").replace(/[×·]/g, "*").replace(/÷/g, "/")
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/√\s*\(/g, "sqrt(").replace(/√\s*([a-z0-9.]+)/gi, "sqrt($1)")
    .replace(/−/g, "-").replace(/\s+/g, "");
}

// Un point ou un vecteur (x ; y) écrit pour Giac : [x,y].
const pt = (p) => `[${p.x},${p.y}]`;

export const COMMANDES = {
  // Les points d'une courbe : n + 1 valeurs de f entre xMin et xMax.
  pointsDeLaCourbe: (f, xMin, xMax, n = 240) => `seq(evalf(subst(${f},x,t)),t,${xMin},${xMax},${(xMax - xMin) / n})`,
  zeros: (f) => `solve(${f}=0,x)`,
  extremums: (f) => `solve(diff(${f},x)=0,x)`,
  image: (f, a) => `normal(subst(${f},x,${a}))`,
  antecedents: (f, k) => `solve(${f}=${k},x)`,
  croisements: (f, g) => `solve(${f}=${g},x)`,
  tableauDeVariations: (f) => `tabvar(${f},x)`,
  tableauDeSignes: (f) => `tabsign(${f},x)`,
  latex: (expression) => `latex(${expression})`,
  approche: (expression) => `evalf(${expression},6)`,
  // Les vecteurs et les points, avec des coordonnées exactes.
  vecteur: (A, B) => `normal(${pt(B)}-${pt(A)})`,
  somme: (u, v) => `normal(${pt(u)}+${pt(v)})`,
  produit: (k, u) => `normal(${k}*${pt(u)})`,
  milieu: (A, B) => `normal((${pt(A)}+${pt(B)})/2)`,
  centreDeGravite: (A, B, C) => `normal((${pt(A)}+${pt(B)}+${pt(C)})/3)`,
  distance: (A, B) => `simplify(sqrt((${B.x}-(${A.x}))^2+(${B.y}-(${A.y}))^2))`,
  determinant: (u, v) => `normal((${u.x})*(${v.y})-(${u.y})*(${v.x}))`,
  equationCartesienne: (A, B) => `normal((y-(${A.y}))*((${B.x})-(${A.x}))-(x-(${A.x}))*((${B.y})-(${A.y})))`,
  equationReduite: (A, B) => `solve((y-(${A.y}))*((${B.x})-(${A.x}))-(x-(${A.x}))*((${B.y})-(${A.y}))=0,y)`,
};

// ---- Ce qu'on lit de Giac -------------------------------------------------------------------
// Une réponse brute, propre : sans « list », sans les guillemets du latex, et pour une valeur
// « exacte=approchée » (-5/4=-1.25), la partie exacte seulement.
export function nettoyer(reponse) {
  let texte = String(reponse ?? "").trim();
  if (texte.startsWith("list")) texte = texte.slice(4);
  if (texte.startsWith('"') && texte.endsWith('"')) texte = texte.slice(1, -1);
  if (/^[^<>=]*=[^<>=]*$/.test(texte) && !texte.startsWith("[")) texte = texte.split("=")[0];
  return texte.trim();
}

// Giac a-t-il refusé ? (« GIAC_ERROR », « Error », « undef »)
export function estUneErreur(reponse) {
  return /GIAC_ERROR|^Error|Unable|undef/i.test(String(reponse ?? ""));
}

// Une liste de nombres « [11.0,7.75,infinity,i,…] » : les nombres, et null là où il n'y a pas
// de point (infini, complexe, indéfini). Rend null si ce n'est pas une liste.
export function lireListe(reponse) {
  const texte = nettoyer(reponse);
  if (!texte.startsWith("[") || !texte.endsWith("]")) return null;
  const corps = texte.slice(1, -1).trim();
  if (corps === "") return [];
  return decouper(corps).map((morceau) => {
    const nombre = Number(morceau);
    return Number.isFinite(nombre) ? nombre : null;
  });
}

// Découpe une liste Giac au niveau le plus haut : les virgules entre crochets ou parenthèses
// ne comptent pas, ni celles entre guillemets.
export function decouper(corps) {
  const morceaux = [];
  let niveau = 0, guillemets = false, courant = "";
  for (const c of corps) {
    if (c === '"') guillemets = !guillemets;
    if (!guillemets) {
      if (c === "[" || c === "(" || c === "{") niveau++;
      if (c === "]" || c === ")" || c === "}") niveau--;
      if (c === "," && niveau === 0) { morceaux.push(courant.trim()); courant = ""; continue; }
    }
    courant += c;
  }
  if (courant.trim() !== "" || morceaux.length > 0) morceaux.push(courant.trim());
  return morceaux;
}

// Les solutions d'un solve : une liste de textes exacts (« 1/2*(-sqrt(5)+3) »), vide si aucune.
export function lireSolutions(reponse) {
  const texte = nettoyer(reponse);
  if (!texte.startsWith("[")) return texte === "" ? [] : [texte];
  const corps = texte.slice(1, -1).trim();
  return corps === "" ? [] : decouper(corps);
}

// Un tableau de Giac (tabvar, tabsign) : des lignes de cases, les guillemets retirés.
//   [[x,-infinity," ",3/2," ",+infinity],[y=(x^2-3*x+1),+infinity,"↘",-5/4,"↗",+infinity]]
// Rend [{ tete: "x", cases: ["-infinity", " ", "3/2", " ", "+infinity"] }, …].
export function lireTableau(reponse) {
  const texte = nettoyer(reponse);
  if (!texte.startsWith("[[")) return null;
  return decouper(texte.slice(1, -1)).map((ligne) => {
    const cases = decouper(ligne.slice(1, -1)).map((c) => c.replace(/^"|"$/g, ""));
    return { tete: cases[0], cases: cases.slice(1) };
  });
}

// Ce qu'une case d'un tableau de Giac veut dire à l'écran.
export function lireCase(texte) {
  const t = String(texte).trim();
  if (t === "-infinity") return "−∞";
  if (t === "+infinity" || t === "infinity") return "+∞";
  if (t === "↗" || t === "↘" || t === "+" || t === "-" || t === "") return t === "-" ? "−" : t;
  return t;
}

// Un vecteur ou un point lu dans une réponse « [3,2] » : { x: "3", y: "2" }, en texte exact.
export function lireCouple(reponse) {
  const texte = nettoyer(reponse);
  if (!texte.startsWith("[")) return null;
  const [x, y] = decouper(texte.slice(1, -1));
  return x === undefined || y === undefined ? null : { x, y };
}

// Une écriture exacte de Giac rendue lisible sans KaTeX : sqrt(5) → √5, 3/2 reste, * disparaît.
export function enFrancais(texte) {
  return nettoyer(texte)
    .replace(/sqrt\(([^()]+)\)/g, "√($1)").replace(/√\(([a-z0-9]+)\)/gi, "√$1")
    .replace(/\*/g, "").replace(/-/g, "−").replace(/infinity/g, "∞").replace(/\.(\d)/g, ",$1");
}
