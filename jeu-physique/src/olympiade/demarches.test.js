/*
  Les essais des démarches (demarches.js, tranche E3 du 11 décembre 2026) : un petit arbre de
  calcul donne à la fois ce qu'on montre (le LaTeX) et ce que ça vaut (la valeur exacte).
*/
import { describe, it, expect } from "vitest";
import {
  nb, plus, moins, fois, sur, racine, carre, absolu,
  latexDUneExpression, valeurDUneExpression, latexDUneDemarche, valeurDUneDemarche,
} from "./demarches.js";
import { texteDe } from "./gabarits.js";

describe("l'écriture d'une expression (le LaTeX montré)", () => {
  it("écrit un nombre, négatif compris, sans parenthèses en tête", () => {
    expect(latexDUneExpression(nb(5))).toBe("5");
    expect(latexDUneExpression(nb(-3))).toBe("-3");
    expect(latexDUneExpression(nb(0))).toBe("0");
    expect(latexDUneExpression(moins(nb(-3), nb(1)))).toBe("-3 - 1");
  });

  it("met entre parenthèses un nombre négatif qui suit une opération", () => {
    expect(latexDUneExpression(moins(nb(1), nb(-3)))).toBe("1 - (-3)");
    expect(latexDUneExpression(plus(nb(1), nb(-3)))).toBe("1 + (-3)");
    expect(latexDUneExpression(fois(nb(-2), nb(-3)))).toBe("-2 \\times (-3)");
    expect(latexDUneExpression(plus(plus(nb(1), nb(-2)), nb(-3)))).toBe("1 + (-2) + (-3)");
  });

  it("met entre parenthèses une somme qu'on soustrait ou qu'on multiplie", () => {
    expect(latexDUneExpression(moins(nb(1), plus(nb(2), nb(3))))).toBe("1 - (2 + 3)");
    expect(latexDUneExpression(moins(nb(1), moins(nb(2), nb(3))))).toBe("1 - (2 - 3)");
    expect(latexDUneExpression(fois(nb(2), plus(nb(1), nb(3))))).toBe("2 \\times (1 + 3)");
    expect(latexDUneExpression(fois(moins(nb(1), nb(3)), nb(2)))).toBe("(1 - 3) \\times 2");
    // Une soustraction à gauche ne prend pas de parenthèses : on lit de gauche à droite.
    expect(latexDUneExpression(moins(plus(nb(5), nb(-1)), nb(2)))).toBe("5 + (-1) - 2");
  });

  it("écrit une fraction, une racine, un carré, une valeur absolue", () => {
    expect(latexDUneExpression(sur(plus(nb(5), nb(2)), nb(2)))).toBe("\\frac{5 + 2}{2}");
    expect(latexDUneExpression(sur(plus(nb(-1), nb(-4)), nb(2)))).toBe("\\frac{-1 + (-4)}{2}");
    expect(latexDUneExpression(carre(nb(3)))).toBe("3^{2}");
    expect(latexDUneExpression(carre(nb(-3)))).toBe("(-3)^{2}");
    expect(latexDUneExpression(carre(moins(nb(2), nb(5))))).toBe("(2 - 5)^{2}");
    expect(latexDUneExpression(racine(plus(carre(moins(nb(2), nb(5))), carre(moins(nb(-3), nb(1))))))).toBe("\\sqrt{(2 - 5)^{2} + (-3 - 1)^{2}}");
    expect(latexDUneExpression(plus(absolu(moins(nb(2), nb(5))), absolu(moins(nb(-3), nb(1)))))).toBe("\\left\\lvert 2 - 5 \\right\\rvert + \\left\\lvert -3 - 1 \\right\\rvert");
  });
});

describe("la valeur d'une expression (calculée exactement)", () => {
  it("calcule en fractions d'entiers et écrit comme les gabarits", () => {
    expect(valeurDUneExpression(moins(nb(2), nb(5)))).toBe("-3");
    expect(valeurDUneExpression(sur(plus(nb(5), nb(2)), nb(2)))).toBe("7/2");
    expect(valeurDUneExpression(sur(nb(4), nb(2)))).toBe("2");
    expect(valeurDUneExpression(sur(nb(-3), nb(6)))).toBe("-1/2");
    expect(valeurDUneExpression(sur(nb(3), nb(-6)))).toBe("-1/2");
    expect(valeurDUneExpression(sur(nb(0), nb(3)))).toBe("0");
    expect(valeurDUneExpression(fois(nb(-2), nb(-3)))).toBe("6");
    expect(valeurDUneExpression(absolu(nb(-4)))).toBe("4");
    expect(valeurDUneExpression(carre(nb(-3)))).toBe("9");
    // Un dénominateur négatif passe en haut avant tout calcul : |1 / (−2)| = 1/2, √(−4 / −1) = 2.
    expect(valeurDUneExpression(absolu(sur(nb(1), nb(-2))))).toBe("1/2");
    expect(valeurDUneExpression(racine(sur(nb(-4), nb(-1))))).toBe("2");
    // Un tiers plus un tiers : 2/3, pas 0,6666… (aucun nombre à virgule en route).
    expect(valeurDUneExpression(plus(sur(nb(1), nb(3)), sur(nb(1), nb(3))))).toBe("2/3");
  });

  it("écrit une racine qui ne tombe pas juste comme le gabarit de la distance : sqrt(n)", () => {
    expect(valeurDUneExpression(racine(nb(18)))).toBe("sqrt(18)");
    expect(valeurDUneExpression(racine(nb(25)))).toBe("5");
    expect(valeurDUneExpression(racine(nb(0)))).toBe("0");
    expect(valeurDUneExpression(racine(plus(carre(moins(nb(2), nb(5))), carre(moins(nb(-3), nb(1))))))).toBe("5");
  });

  it("refuse ce qu'elle ne sait pas calculer exactement", () => {
    expect(() => valeurDUneExpression(racine(nb(-1)))).toThrow(TypeError);
    expect(() => valeurDUneExpression(racine(sur(nb(1), nb(2))))).toThrow(TypeError);
    expect(() => valeurDUneExpression(sur(nb(1), nb(0)))).toThrow(TypeError);
    expect(() => valeurDUneExpression(plus(racine(nb(2)), nb(1)))).toThrow(TypeError);
    expect(() => valeurDUneExpression(nb(1.5))).toThrow(TypeError);
    expect(() => valeurDUneExpression({ op: "puissance" })).toThrow(TypeError);
  });
});

describe("une démarche entière (un couple ou un nombre)", () => {
  // L'exemple de la conception (§ 4) : AB avec A(5 ; 1) et B(2 ; −3).
  const A = { x: 5, y: 1 }, B = { x: 2, y: -3 };
  const juste = { sorte: "couple", x: moins(nb(B.x), nb(A.x)), y: moins(nb(B.y), nb(A.y)) };
  const signe = { sorte: "couple", x: moins(nb(A.x), nb(B.x)), y: moins(nb(A.y), nb(B.y)) };

  it("s'écrit entre parenthèses, séparée par un point-virgule", () => {
    expect(latexDUneDemarche(juste)).toBe("\\left(2 - 5\\ ;\\ -3 - 1\\right)");
    expect(latexDUneDemarche(signe)).toBe("\\left(5 - 2\\ ;\\ 1 - (-3)\\right)");
    expect(latexDUneDemarche({ sorte: "nombre", valeur: racine(nb(18)) })).toBe("\\sqrt{18}");
  });

  it("vaut une réponse de la même forme que celles des gabarits", () => {
    expect(texteDe(valeurDUneDemarche(juste))).toBe("(-3 ; -4)");
    expect(texteDe(valeurDUneDemarche(signe))).toBe("(3 ; 4)");
    expect(valeurDUneDemarche({ sorte: "nombre", valeur: racine(nb(18)) })).toEqual({ sorte: "nombre", valeur: "sqrt(18)" });
  });
});
