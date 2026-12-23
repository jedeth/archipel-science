/*
  LES ESSAIS DE LA TRADUCTION LATEX → GIAC (tranche E2 bis, 10 décembre 2026)
  ===========================================================================
  Ce que l'on vérifie ici, sur latexVersGiac (latex-vers-giac.js) :
    1. une table de cas : chaque LaTeX que MathLive peut écrire avec nos touches, et la valeur
       que doit avoir sa traduction ;
    2. les refus : une case vide, une lettre, et tout ce qui n'est pas sur nos touches ;
    3. toute écriture rendue passe la garde d'E2 (estUneEcritureDeNombre) : elle pourra être
       envoyée à Giac ;
    4. les exercices de « Ma séance » (tous programmes, depuis la séance commune du 20/12), et les
       exercices tapés des fonctions de l'Olympiade,
       cent tirages chacun : chaque réponse attendue, et chaque erreur nommée, écrite en LaTeX
       comme MathLive l'écrirait, se traduit en une écriture de même valeur. Sans cela, une
       bonne réponse pourrait être jugée fausse.

  Il n'y a pas de Giac dans les essais (il vit dans le navigateur). Les valeurs sont donc
  calculées ici par un petit évaluateur, qui ne lit que les écritures déjà passées par la garde :
  des nombres, + − * /, ^, sqrt( ) et des parenthèses. Le vrai Giac juge au banc (tâche 7).
*/
import { describe, it, expect } from "vitest";
import { latexVersGiac } from "./latex-vers-giac.js";
import { estUneEcritureDeNombre, fabriquerItem, latexDe, texteDe } from "../olympiade/gabarits.js";
import { valeurDUneEcriture } from "../olympiade/expressions.js";
import { GABARIT_DE_LA_SEANCE, TOUTES_LES_COMPETENCES } from "../seance/programmes.js";
import { GABARITS_FONCTIONS } from "../olympiade/fonctions.js";

/*
  Calcule la valeur d'une écriture pour Giac, comme Giac le ferait.
  Reçoit : une écriture qui a passé la garde (« ((7)/(2)) », « 3*sqrt(2) », « -2^(2) »).
  Renvoie : le nombre qu'elle vaut. Lève une erreur si elle est mal formée.
  Les règles de priorité sont celles des maths (et de Giac) : la puissance d'abord (−2² vaut −4),
  puis le signe moins devant un nombre, puis × et ÷, puis + et −.
*/
function evaluer(ecriture) {
  let i = 0; // la position de lecture
  const ici = () => ecriture[i];
  // Une somme : des produits séparés par + ou −.
  function somme() {
    let v = produit();
    while (ici() === "+" || ici() === "-") {
      const signe = ecriture[i++];
      const w = produit();
      v = signe === "+" ? v + w : v - w;
    }
    return v;
  }
  // Un produit : des facteurs (avec leur signe) séparés par * ou /.
  function produit() {
    let v = signe();
    while (ici() === "*" || ici() === "/") {
      const operation = ecriture[i++];
      const w = signe();
      v = operation === "*" ? v * w : v / w;
    }
    return v;
  }
  // Un signe devant (« -3 », « +3 »), puis une puissance.
  function signe() {
    if (ici() === "-") { i++; return -signe(); }
    if (ici() === "+") { i++; return signe(); }
    return puissance();
  }
  // Une base, et peut-être « ^ » suivi de l'exposant (qui peut lui-même avoir un signe).
  function puissance() {
    const base = atome();
    if (ici() === "^") { i++; return base ** signe(); }
    return base;
  }
  // Un nombre, une racine « sqrt(…) » ou une parenthèse « (…) ».
  function atome() {
    if (ecriture.startsWith("sqrt(", i)) { i += 5; const v = somme(); fermer(); return Math.sqrt(v); }
    if (ici() === "(") { i++; const v = somme(); fermer(); return v; }
    const m = /^[0-9]+(\.[0-9]+)?/.exec(ecriture.slice(i));
    if (!m) throw new Error(`l'évaluateur ne sait pas lire « ${ecriture} »`);
    i += m[0].length;
    return Number(m[0]);
  }
  function fermer() {
    if (ici() !== ")") throw new Error(`parenthèse fermante attendue dans « ${ecriture} »`);
    i++;
  }
  const v = somme();
  if (i !== ecriture.length) throw new Error(`« ${ecriture} » n'est pas lu jusqu'au bout`);
  return v;
}

// Deux valeurs égales, à l'arrondi des nombres à virgule près.
const egales = (a, b) => Math.abs(a - b) < 1e-9;

/*
  Traduit et calcule : la traduction doit être une écriture (pas un refus) qui passe la garde.
  Reçoit : le LaTeX. Renvoie : la valeur de sa traduction.
*/
function valeurDe(latex) {
  const r = latexVersGiac(latex);
  expect(r, latex).toHaveProperty("ecriture");
  expect(estUneEcritureDeNombre(r.ecriture), `${latex} → ${r.ecriture}`).toBe(true);
  return evaluer(r.ecriture);
}

describe("la traduction LaTeX → Giac : ce que nos touches écrivent", () => {
  // [le LaTeX du champ, la valeur attendue]
  const CAS = [
    // Les fractions, sous la forme courte de MathLive (un chiffre par argument) et la longue.
    ["\\frac72", 3.5],
    ["\\frac{7}{2}", 3.5],
    ["\\dfrac{7}{2}", 3.5],
    ["-\\frac32", -1.5],
    ["\\frac{12}{5}", 2.4],
    ["\\frac7{12}", 7 / 12],
    ["\\frac{-7}{2}", -3.5],
    ["\\frac{1}{2}+\\frac{1}{3}", 5 / 6],
    // Les racines, et la multiplication que l'écriture sous-entend (3√2).
    ["3\\sqrt2", 3 * Math.SQRT2],
    ["3\\sqrt{2}", 3 * Math.SQRT2],
    ["3 \\sqrt{2}", 3 * Math.SQRT2],
    ["\\sqrt{34}", Math.sqrt(34)],
    ["\\sqrt{\\frac12}", Math.sqrt(0.5)],
    ["\\frac{\\sqrt2}{2}", Math.SQRT2 / 2],
    ["\\frac{\\frac12}{3}", 1 / 6],
    ["\\sqrt2^2", 2],
    // Les puissances : la fraction entière est mise à la puissance (1/2)² = 1/4.
    ["2^3+1", 9],
    ["2^{10}", 1024],
    ["\\frac12^2", 0.25],
    ["-2^2", -4],
    // Les parenthèses : celles de MathLive (\left( … \right), \mleft( … \mright)) et les simples.
    ["\\left(1+2\\right)\\times5", 15],
    ["\\mleft(1+2\\mright)\\times5", 15],
    ["(1+2)\\cdot4", 12],
    ["\\left(-3\\right)", -3],
    ["2\\left(3\\right)", 6],
    ["{2+3}\\times2", 10],
    // La virgule décimale : MathLive l'écrit « {,} ».
    ["1{,}5", 1.5],
    ["12{,}25", 12.25],
    ["1,5", 1.5],
    ["1.5", 1.5],
    // Les quatre opérations, un nombre négatif, les petits espaces de LaTeX.
    ["-3", -3],
    ["+3", 3],
    ["7\\div2", 3.5],
    ["7/2", 3.5],
    ["2\\times-3", -6],
    ["\\frac{7}{2}\\,", 3.5],
  ];
  for (const [latex, valeur] of CAS) {
    it(`« ${latex} » vaut ${valeur}`, () => {
      expect(egales(valeurDe(latex), valeur), latex).toBe(true);
    });
  }

  it("écrit la fraction entre parenthèses, et la multiplication sous-entendue", () => {
    expect(latexVersGiac("\\frac72")).toEqual({ ecriture: "((7)/(2))" });
    expect(latexVersGiac("3\\sqrt2")).toEqual({ ecriture: "3*sqrt(2)" });
    expect(latexVersGiac("1{,}5")).toEqual({ ecriture: "1.5" });
    expect(latexVersGiac("2^{10}")).toEqual({ ecriture: "2^(10)" });
  });
});

describe("la traduction LaTeX → Giac : les refus", () => {
  it("une case vide : un champ vide, une case laissée vide (\\placeholder), un groupe ou des parenthèses vides", () => {
    for (const latex of ["", "   ", null, undefined, "\\placeholder{}", "\\placeholder", "\\frac{7}{\\placeholder{}}", "\\frac{}{2}", "\\sqrt{}", "2^{}", "\\left(\\right)", "3()"]) {
      expect(latexVersGiac(latex), String(latex)).toEqual({ manque: "case-vide" });
    }
  });
  it("une lettre", () => {
    for (const latex of ["x", "3a", "2x+1", "\\sqrt{x}", "\\frac{a}{2}", "é"]) {
      expect(latexVersGiac(latex), latex).toEqual({ manque: "lettre" });
    }
  });
  it("une case vide passe avant une lettre : c'est le message le plus utile", () => {
    expect(latexVersGiac("x+\\frac{\\placeholder{}}{2}")).toEqual({ manque: "case-vide" });
  });
  it("tout ce qui n'est pas sur nos touches, ou mal formé", () => {
    for (const latex of [
      "\\sqrt[3]{8}", // une racine cubique
      "\\pi", "2\\pi", "\\infty", "\\alpha", // π viendra avec sa touche
      "2+", "-", "\\times3", "2\\times/3", // une opération sans nombre d'un côté
      ")", "(2", "2)", "\\left(1+2\\right.", "\\left(1)", "(1\\right)", // des parenthèses qui ne vont pas ensemble
      "1{,}", ",5", "{,}", // une virgule sans chiffres autour
      "\\frac7", "2^", "^{2}+1", // une fraction ou une puissance incomplète, une puissance sans base
      "{2", "\\sqrt{2", "2^{3", // une accolade jamais fermée
      "2 3", // deux nombres côte à côte : 2 × 3, ou 23 ?
      "2÷3", "2−3", // des signes que MathLive n'écrit pas
      "\\cdots", "\\{2\\}",
    ]) {
      expect(latexVersGiac(latex), latex).toEqual({ manque: "illisible" });
    }
  });
});

/*
  Écrit une valeur des gabarits (« 7 », « -7/2 », « sqrt(34) ») en LaTeX, comme MathLive l'écrit
  quand on la tape sur nos touches.
  Reçoit : texte : la valeur ; courte : vrai pour la forme courte de MathLive (\frac72, \sqrt5),
           qu'il emploie quand un argument n'a qu'un chiffre.
  Renvoie : le LaTeX. Le signe moins reste devant la fraction : −, 7, a/b, 2 donne -\frac72.
  Une valeur d'une autre forme fait échouer l'essai : il faudrait alors apprendre à l'écrire.
*/
function enLatexMathLive(texte, courte) {
  const signe = texte.startsWith("-") ? "-" : "";
  const corps = signe ? texte.slice(1) : texte;
  const argument = (a) => (courte && /^[0-9]$/.test(a) ? a : `{${a}}`);
  let m;
  if ((m = /^(\d+)\/(\d+)$/.exec(corps))) return `${signe}\\frac${argument(m[1])}${argument(m[2])}`;
  if ((m = /^sqrt\((\d+)\)$/.exec(corps))) return `${signe}\\sqrt${argument(m[1])}`;
  if (/^\d+$/.test(corps)) return signe + corps;
  throw new Error(`une valeur que l'essai ne sait pas écrire en LaTeX : ${texte}`);
}

// Les valeurs d'une réponse : deux pour un couple, une pour un nombre.
const valeursDe = (reponse) => (reponse.sorte === "couple" ? [reponse.x, reponse.y] : [reponse.valeur]);

/*
  Cent tirages d'un gabarit tapé : chaque réponse attendue, et chaque erreur nommée de la même
  sorte (un couple, un nombre), écrite sous les deux formes de MathLive, se traduit en une
  valeur égale.
*/
function centTirages(gabarit) {
  let essais = 0;
  for (let graine = 1; graine <= 100; graine++) {
    const item = fabriquerItem(gabarit, graine, "saisie");
    // Une expression en x (le calcul littéral de seconde, 23/12/2026) : son LaTeX, relu avec la lettre x
    // permise, redonne le même polynôme.
    // Une formule (isoler une grandeur, 23/12/2026) : son LaTeX, relu avec les lettres de la loi, se
    // traduit sans lettre de trop (l'égalité, c'est Giac qui la juge : programmes-giac.test.js).
    if (item.attendu.sorte === "formule") {
      for (const r of [item.attendu, ...item.erreurs.map((e) => e.valeur)]) {
        const t = latexVersGiac(r.latex, { lettres: r.lettres });
        expect("ecriture" in t, `${gabarit.id}, graine ${graine} : ${r.latex}`).toBe(true);
        essais += 2;
      }
      continue;
    }
    // Un choix (« aff-nature », 23/12/2026) : rien à taper.
    if (item.attendu.sorte === "choix") { essais += 2; continue; }
    if (item.attendu.sorte === "expression") {
      for (const r of [item.attendu, ...item.erreurs.map((e) => e.valeur)]) {
        const t = latexVersGiac(latexDe(r), { lettres: ["x"] });
        expect(t.ecriture && valeurDUneEcriture(t.ecriture), `${gabarit.id}, graine ${graine} : ${latexDe(r)}`).toBe(texteDe(r));
        essais += 2;
      }
      continue;
    }
    const valeurs = [item.attendu, ...(item.erreurs ?? []).map((e) => e.valeur)]
      .filter((reponse) => reponse.sorte === "couple" || reponse.sorte === "nombre")
      .flatMap(valeursDe);
    for (const texte of valeurs) {
      for (const courte of [true, false]) {
        const latex = enLatexMathLive(texte, courte);
        expect(egales(valeurDe(latex), evaluer(texte)), `${gabarit.id}, graine ${graine} : ${texte} écrit ${latex}`).toBe(true);
        essais += 1;
      }
    }
  }
  // Au moins une réponse par tirage, sous ses deux formes.
  expect(essais).toBeGreaterThanOrEqual(200);
}

// Depuis la séance commune (20 décembre 2026) : les exercices de tous les programmes (les vecteurs, le
// calcul de 4e…), pas seulement les neuf de vecteurs.
describe("les exercices de « Ma séance », tous programmes, cent tirages chacun", () => {
  for (const gabarit of TOUTES_LES_COMPETENCES.map((id) => GABARIT_DE_LA_SEANCE[id])) {
    it(`${gabarit.id} : chaque réponse attendue, et chaque erreur nommée, se traduit en une valeur égale`, () => centTirages(gabarit));
  }
});

describe("les exercices tapés des fonctions, dans l'Olympiade, cent tirages chacun", () => {
  const tapes = GABARITS_FONCTIONS.filter((g) => g.modes.includes("saisie"));
  it("il y en a", () => expect(tapes.length).toBeGreaterThan(0));
  for (const gabarit of tapes) {
    it(`${gabarit.id} : chaque réponse attendue, et chaque erreur nommée, se traduit en une valeur égale`, () => centTirages(gabarit));
  }
});
