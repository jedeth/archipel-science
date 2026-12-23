/*
  LES EXPRESSIONS EN x : LIRE CE QUE L'ÉLÈVE A TAPÉ, ET DIRE SA FORME
  ====================================================================
  23 décembre 2026 (le calcul littéral de seconde, PROCHAINE-TRANCHE.md partie A ;
  journal/2026-12-23-litteral-de-seconde.md). Jusqu'ici, une réponse du jeu était un nombre, ou deux
  cases. Ici, l'élève écrit une EXPRESSION ENTIÈRE : « 9x² + 24x + 16 », « (5x − 4)(5x + 4) ».

  QUI JUGE QUOI.
    · L'ÉGALITÉ est jugée par Giac (gabarits.js, jugerUneExpression) : la réponse vaut-elle l'attendu ?
    · LA FORME est jugée ici, sans Giac : une réponse égale doit encore être écrite comme on la
      demande, DÉVELOPPÉE (une somme réduite, sans parenthèse) ou FACTORISÉE (un produit de facteurs
      du premier degré au plus, sans facteur commun oublié). Égale mais pas dans la forme, elle est
      « juste, mais pas finie » : ce n'est pas une faute, l'élève continue sur le même exercice.
  L'ordre ne compte jamais : « 16 + 24x + 9x² », « (5x + 4)(5x − 4) », « (2x + 3)(2x + 3) » sont justes.

  D'OÙ VIENT CE MOTEUR. L'ancienne appli (olympiade/client/js/moteur.js) savait développer une forme
  et dire si elle était factorisée (analyserForme, estFactorisee : « 2(9x + 12) n'est pas fini ») ; mais
  elle faisait remplir des trous, elle n'a jamais lu une expression tapée. Ce fichier reprend ses
  règles (le « contenu » d'un facteur, le produit de facteurs non constants) et y ajoute un LECTEUR :
  il lit l'écriture pour Giac que rend le clavier (../clavier/latex-vers-giac.js, « 3*x*(2*x-3) »),
  en garde la place des parenthèses, et calcule le polynôme en fractions exactes. Il est écrit ici,
  dans le jeu, plutôt que déplacé dans commun/ : l'ancienne appli ne s'en sert pas, et son moteur à
  elle n'est pas touché (rien n'est retiré dans cette tranche).

  Logique pure, sans écran ni Giac. Vérifié par expressions.test.js.
*/

// ---- Les fractions exactes ----
const pgcd = (a, b) => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
// Une fraction réduite { n, d }, d > 0 (« + 0 » : jamais de −0).
function fr(n, d = 1) {
  if (d === 0) throw new Error("division par zéro");
  if (d < 0) { n = -n; d = -d; }
  const g = pgcd(n, d) || 1;
  return { n: n / g + 0, d: d / g };
}
const plusF = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
const foisF = (a, b) => fr(a.n * b.n, a.d * b.d);
const surF = (a, b) => fr(a.n * b.d, a.d * b.n);
const nulleF = (a) => a.n === 0;
const texteF = (a) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);

// ---- Les polynômes : une liste de coefficients, par degré (p[k] est le coefficient de x^k) ----
const DEGRE_MAX = 6;
function nettoyer(p) {
  const q = [...p];
  while (q.length > 1 && nulleF(q[q.length - 1])) q.pop();
  return q;
}
const constante = (c) => [c];
const plusP = (p, q) => nettoyer(Array.from({ length: Math.max(p.length, q.length) }, (_, k) => plusF(p[k] ?? fr(0), q[k] ?? fr(0))));
const negP = (p) => p.map((c) => fr(-c.n, c.d));
function foisP(p, q) {
  const r = Array.from({ length: p.length + q.length - 1 }, () => fr(0));
  p.forEach((a, i) => q.forEach((b, j) => { r[i + j] = plusF(r[i + j], foisF(a, b)); }));
  if (nettoyer(r).length - 1 > DEGRE_MAX) throw new Error("degré trop grand");
  return nettoyer(r);
}
const degreP = (p) => (p.length === 1 && nulleF(p[0]) ? 0 : p.length - 1);

/*
  Le texte d'un polynôme, toujours le même pour deux polynômes égaux : « 2*x^2-7*x-15 », « 9*x^2-49 »,
  « 0 ». C'est la VALEUR d'une expression (texteDe, dans gabarits.js : deux erreurs de même valeur ne
  font qu'une, et une erreur n'a jamais la valeur de la bonne réponse) ; Giac le lit aussi.
*/
export function textePolynome(p) {
  const morceaux = [];
  for (let k = p.length - 1; k >= 0; k--) {
    const c = p[k];
    if (nulleF(c)) continue;
    const lettre = k === 0 ? "" : k === 1 ? "x" : `x^${k}`;
    const valeur = texteF(fr(Math.abs(c.n), c.d));
    const corps = lettre === "" ? valeur : valeur === "1" ? lettre : `${valeur}*${lettre}`;
    morceaux.push((c.n < 0 ? "-" : morceaux.length > 0 ? "+" : "") + corps);
  }
  return morceaux.length === 0 ? "0" : morceaux.join("");
}

// ---- Le lecteur ----
/*
  Lit une écriture pour Giac, telle que la rend le clavier (« 3*x*(2*x-3) », « ((7)/(2))*x^(2) »).
  Renvoie : l'arbre de l'expression. Chaque nœud : { t: "nb", v } un nombre (une fraction) ; { t: "x" } ;
            { t: "neg", a } ; { t: "plus" | "moins" | "fois" | "sur", a, b } ; { t: "puiss", a, k } (k
            entier de 0 à 6) ; { t: "par", a } une parenthèse que l'élève a écrite (ou qu'une fraction
            a mise). Lève une erreur pour tout autre caractère, ou une écriture mal faite.
*/
export function lireUneExpression(ecriture) {
  const s = String(ecriture ?? "").replace(/\s+/g, "");
  if (s === "") throw new Error("vide");
  let i = 0;
  const voir = () => s[i];
  function somme() {
    let a;
    if (voir() === "-") { i++; a = { t: "neg", a: produit() }; }
    else if (voir() === "+") { i++; a = produit(); }
    else a = produit();
    while (voir() === "+" || voir() === "-") {
      const op = s[i++];
      a = { t: op === "+" ? "plus" : "moins", a, b: produit() };
    }
    return a;
  }
  function produit() {
    let a = puissance();
    while (voir() === "*" || voir() === "/") {
      const op = s[i++];
      // Un signe juste après × : « 2*-3 » (le clavier l'écrit pour 2 × (−3)).
      const b = voir() === "-" ? (i++, { t: "neg", a: puissance() }) : puissance();
      a = { t: op === "*" ? "fois" : "sur", a, b };
    }
    return a;
  }
  function puissance() {
    const a = base();
    if (voir() !== "^") return a;
    i++;
    let texte;
    if (voir() === "(") { i++; const m = /^\d+/.exec(s.slice(i)); if (!m) throw new Error("exposant"); texte = m[0]; i += texte.length; if (voir() !== ")") throw new Error("exposant"); i++; }
    else { const m = /^\d+/.exec(s.slice(i)); if (!m) throw new Error("exposant"); texte = m[0]; i += texte.length; }
    const k = Number(texte);
    if (k > DEGRE_MAX) throw new Error("exposant trop grand");
    return { t: "puiss", a, k };
  }
  function base() {
    const c = voir();
    if (c === "(") {
      i++;
      const a = somme();
      if (voir() !== ")") throw new Error("parenthèse");
      i++;
      return { t: "par", a };
    }
    if (c === "x") { i++; return { t: "x" }; }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error(`morceau inconnu : ${s.slice(i, i + 6)}`);
    i += m[0].length;
    const [ent, dec = ""] = m[0].split(".");
    return { t: "nb", v: fr(Number(ent + dec), 10 ** dec.length) };
  }
  const arbre = somme();
  if (i !== s.length) throw new Error(`reste : ${s.slice(i, i + 6)}`);
  return arbre;
}

/** Le polynôme d'un arbre (lève une erreur pour une division par une expression en x). */
export function polynomeDe(n) {
  switch (n.t) {
    case "nb": return constante(n.v);
    case "x": return [fr(0), fr(1)];
    case "neg": return negP(polynomeDe(n.a));
    case "par": return polynomeDe(n.a);
    case "plus": return plusP(polynomeDe(n.a), polynomeDe(n.b));
    case "moins": return plusP(polynomeDe(n.a), negP(polynomeDe(n.b)));
    case "fois": return foisP(polynomeDe(n.a), polynomeDe(n.b));
    case "sur": {
      const b = polynomeDe(n.b);
      if (degreP(b) !== 0 || nulleF(b[0])) throw new Error("division par une expression en x, ou par 0");
      return polynomeDe(n.a).map((c) => surF(c, b[0]));
    }
    case "puiss": { let p = constante(fr(1)); for (let k = 0; k < n.k; k++) p = foisP(p, polynomeDe(n.a)); return p; }
    default: throw new Error("nœud inconnu");
  }
}

/** La valeur d'une écriture : le texte de son polynôme (« 2*x^2-7*x-15 »). */
export function valeurDUneEcriture(ecriture) {
  return textePolynome(polynomeDe(lireUneExpression(ecriture)));
}

// ---- La forme ----
const sansParentheses = (n) => (n.t === "par" ? sansParentheses(n.a) : n);
const estConstant = (n) => !contientX(n);
function contientX(n) {
  if (n.t === "x") return true;
  return ["a", "b"].some((c) => n[c] && contientX(n[c]));
}
// Les termes d'une somme, avec leur signe : [{ signe: 1 | -1, n }].
function termes(n, signe = 1) {
  n = sansParentheses(n);
  if (n.t === "plus") return [...termes(n.a, signe), ...termesSansDeballer(n.b, signe)];
  if (n.t === "moins") return [...termes(n.a, signe), ...termesSansDeballer(n.b, -signe)];
  if (n.t === "neg") return termesSansDeballer(n.a, -signe);
  return [{ signe, n }];
}
// Un terme à droite d'un + ou d'un − : une parenthèse y reste une parenthèse (« 3x − (2x + 1) »).
function termesSansDeballer(n, signe) {
  if (n.t === "neg") return termesSansDeballer(n.a, -signe);
  return [{ signe, n }];
}
// Les facteurs d'un produit : [n] (une division par une constante compte comme un facteur constant).
function facteurs(n) {
  if (n.t === "fois" || n.t === "sur") return [...facteurs(n.a), ...facteurs(n.b)];
  return [n];
}

/*
  Un MONÔME écrit : au plus un nombre (ou une fraction), et au plus une puissance de x, sans parenthèse
  autour d'une somme. « 9*x^2 », « x », « -3 », « (7/2)*x ».
  Renvoie : son degré, ou null si ce n'est pas un monôme écrit.
*/
function degreDUnMonome(n) {
  let nombres = 0, lettres = 0, degre = 0;
  for (const f of facteurs(n)) {
    const g = sansParentheses(f);
    if (estConstant(g)) {
      // Une constante entre parenthèses ne doit pas cacher une somme (« (3+4)x » n'est pas réduit).
      if (["plus", "moins"].includes(g.t)) return null;
      nombres++;
    } else if (g.t === "x") { lettres++; degre = 1; }
    else if (g.t === "puiss" && sansParentheses(g.a).t === "x") { lettres++; degre = g.k; }
    else return null;
  }
  return nombres <= 1 && lettres <= 1 ? degre : null;
}

/*
  La forme DÉVELOPPÉE : une somme de monômes, sans parenthèse autour d'une somme, réduite (un seul terme
  par degré, aucun terme nul).
  Reçoit : une écriture pour Giac. Renvoie : { ok: true } ou { ok: false, raison } avec raison
           « parentheses » (il reste un produit à développer) ou « reduire » (deux termes de même degré,
           ou un terme nul).
*/
export function formeDeveloppee(ecriture) {
  const arbre = lireUneExpression(ecriture);
  const degres = [];
  for (const { n } of termes(arbre)) {
    const d = degreDUnMonome(n);
    if (d === null) return { ok: false, raison: "parentheses" };
    if (degreP(polynomeDe(n)) === 0 && nulleF(polynomeDe(n)[0]) && termes(arbre).length > 1) return { ok: false, raison: "reduire" };
    degres.push(d);
  }
  if (new Set(degres).size !== degres.length) return { ok: false, raison: "reduire" };
  return { ok: true };
}

/*
  La forme FACTORISÉE (les règles de l'ancien moteur, estFactorisee) : un produit, au plus un nombre en
  facteur, chaque autre facteur du premier degré (x, ou une parenthèse « ax + b » écrite développée),
  éventuellement au carré ; aucun de ces facteurs avec un diviseur commun à sortir (« 4x + 4 ») ; et
  un vrai produit : deux facteurs en x au moins, ou un facteur en x et un nombre autre que 1 et −1.
  Reçoit : une écriture pour Giac. Renvoie : { ok: true } ou { ok: false, raison } avec raison
           « somme » (ce n'est pas un produit), « degre » (un facteur se factorise encore),
           « commun » (un facteur commun reste dans une parenthèse), « nombres » (plusieurs nombres en
           facteur, à multiplier).
*/
export function formeFactorisee(ecriture) {
  let arbre = sansParentheses(lireUneExpression(ecriture));
  let signe = 1;
  while (arbre.t === "neg") { signe = -signe; arbre = sansParentheses(arbre.a); }
  if (["plus", "moins"].includes(arbre.t)) return { ok: false, raison: "somme" };
  let nombres = 0, nombre = fr(signe), enX = 0;
  const lineaire = (n) => {
    // Une parenthèse du premier degré, écrite développée, sans facteur commun.
    const p = polynomeDe(n);
    if (degreP(p) > 1) return "degre";
    if (!formeDeveloppee(ecrire(n)).ok) return "degre";
    const entiers = p.every((c) => c.d === 1);
    if (entiers && pgcd(p[0].n, p[1].n) > 1) return "commun";
    return null;
  };
  for (const f of facteurs(arbre)) {
    let g = sansParentheses(f), fois = 1;
    if (g.t === "puiss") { fois = g.k; g = g.a; }
    const coeur = sansParentheses(g);
    if (estConstant(coeur)) {
      if (["plus", "moins"].includes(coeur.t)) return { ok: false, raison: "nombres" };
      nombres++; nombre = foisF(nombre, polynomeDe(coeur)[0]);
      continue;
    }
    if (coeur.t === "x") { enX += fois; continue; }
    const souci = lineaire(coeur);
    if (souci) return { ok: false, raison: souci };
    enX += fois;
  }
  if (nombres > 1) return { ok: false, raison: "nombres" };
  if (enX >= 2 || (enX === 1 && !(nombre.d === 1 && Math.abs(nombre.n) === 1))) return { ok: true };
  return { ok: false, raison: enX === 0 ? "somme" : "degre" };
}

// Réécrit un arbre en écriture pour Giac (pour relire une parenthèse seule).
function ecrire(n) {
  switch (n.t) {
    case "nb": return n.v.d === 1 ? String(n.v.n) : `(${n.v.n}/${n.v.d})`;
    case "x": return "x";
    case "neg": return `-${ecrire(n.a)}`;
    case "par": return `(${ecrire(n.a)})`;
    case "plus": return `${ecrire(n.a)}+${ecrire(n.b)}`;
    case "moins": return `${ecrire(n.a)}-${ecrire(n.b)}`;
    case "fois": return `${ecrire(n.a)}*${ecrire(n.b)}`;
    case "sur": return `${ecrire(n.a)}/${ecrire(n.b)}`;
    case "puiss": return `${ecrire(n.a)}^(${n.k})`;
    default: throw new Error("nœud inconnu");
  }
}

/** La forme demandée (« developpee » ou « factorisee ») est-elle tenue ? Rend { ok, raison? }. */
export function formeTenue(ecriture, forme) {
  if (forme === "developpee") return formeDeveloppee(ecriture);
  if (forme === "factorisee") return formeFactorisee(ecriture);
  throw new TypeError(`forme inconnue : ${forme}`);
}

// Ce qu'on dit à l'élève quand sa réponse est égale mais pas finie, selon la raison.
export const PAS_FINI = Object.freeze({
  parentheses: "C'est bien égal, mais ce n'est pas fini : il reste des parenthèses à développer.",
  reduire: "C'est bien égal, mais ce n'est pas fini : réduis, un seul terme par puissance de x.",
  somme: "C'est bien égal, mais ce n'est pas fini : on attend un produit de facteurs.",
  degre: "C'est bien égal, mais ce n'est pas fini : un des facteurs se factorise encore.",
  commun: "C'est bien égal, mais ce n'est pas fini : il reste un facteur commun dans une parenthèse.",
  nombres: "C'est bien égal, mais ce n'est pas fini : multiplie les nombres en facteur.",
});
