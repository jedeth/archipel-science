/*
  LES EXPRESSIONS EN x (23 décembre 2026, le calcul littéral de seconde) : le lecteur, la valeur, la forme.
  (Le jugement complet, avec le vrai Giac, est dans litteral-seconde.test.js : un tableau d'écritures.)
*/
import { describe, it, expect } from "vitest";
import { lireUneExpression, valeurDUneEcriture, formeDeveloppee, formeFactorisee, formeTenue, textePolynome, polynomeDe } from "./expressions.js";

describe("le lecteur et la valeur", () => {
  it("lit ce que rend le clavier, et rend toujours le même texte pour deux polynômes égaux", () => {
    expect(valeurDUneEcriture("(2*x+3)*(x-5)")).toBe("2*x^2-7*x-15");
    expect(valeurDUneEcriture("2*x^(2)-7*x-15")).toBe("2*x^2-7*x-15");
    expect(valeurDUneEcriture("-15-7*x+2*x^2")).toBe("2*x^2-7*x-15");
    expect(valeurDUneEcriture("(3*x+4)^(2)")).toBe("9*x^2+24*x+16");
    expect(valeurDUneEcriture("4*(x+2)*(x+1)")).toBe("4*x^2+12*x+8");
    expect(valeurDUneEcriture("((1)/(2))*x")).toBe("1/2*x");
    expect(valeurDUneEcriture("x-x")).toBe("0");
    expect(valeurDUneEcriture("2*-3*x")).toBe("-6*x");
    expect(textePolynome(polynomeDe(lireUneExpression("x^2")))).toBe("x^2");
  });

  it("refuse ce qui n'est pas une expression en x", () => {
    for (const e of ["", "y+1", "x+", "(x+1", "x)+1", "sqrt(x)", "x/(x+1)", "x^(9)", "2x", "3,5*x"]) expect(() => valeurDUneEcriture(e), e).toThrow();
  });
});

describe("la forme développée", () => {
  const ok = (e) => expect(formeDeveloppee(e), e).toEqual({ ok: true });
  const non = (e, raison) => expect(formeDeveloppee(e), e).toEqual({ ok: false, raison });
  it("une somme réduite de monômes, dans n'importe quel ordre", () => {
    for (const e of ["9*x^(2)+24*x+16", "16+24*x+9*x^(2)", "24*x+16+9*x^(2)", "9*x^(2)-49", "-x^(2)+x", "x", "-3", "(9*x^(2)+24*x+16)", "((1)/(2))*x+3"]) ok(e);
  });
  it("il reste des parenthèses : pas fini", () => {
    for (const e of ["(3*x+4)^(2)", "(2*x+3)*(x-5)", "3*(2*x-1)", "9*x^(2)+(24*x+16)", "x*x+1", "2*3*x"]) non(e, "parentheses");
  });
  it("pas réduit : pas fini", () => {
    for (const e of ["2*x^(2)+3*x-10*x-15", "9*x^(2)+16+0", "4*x^(2)-20*x+25+0*x"]) non(e, "reduire");
  });
});

describe("la forme factorisée", () => {
  const ok = (e) => expect(formeFactorisee(e), e).toEqual({ ok: true });
  const non = (e, raison) => expect(formeFactorisee(e), e).toEqual({ ok: false, raison });
  it("un produit de facteurs du premier degré, dans n'importe quel ordre", () => {
    for (const e of ["(5*x-4)*(5*x+4)", "(5*x+4)*(5*x-4)", "(2*x+3)^(2)", "(2*x+3)*(2*x+3)", "3*x*(2*x-3)", "x*3*(2*x-3)", "(2*x-3)*3*x", "4*(x+2)*(x+1)", "(x+2)*4*(x+1)", "-3*x*(-2*x+3)", "(-4+5*x)*(4+5*x)"]) ok(e);
  });
  it("l'énoncé recopié, ou une somme : pas fini", () => {
    for (const e of ["25*x^(2)-16", "6*x^(2)-9*x", "(x+2)*(3*x-1)+(x+2)*(x+5)"]) non(e, "somme");
  });
  it("un facteur commun oublié : pas fini", () => {
    for (const e of ["(x+2)*(4*x+4)", "x*(6*x-9)", "2*(9*x+12)"]) non(e, "commun");
  });
  it("un facteur qui se factorise encore : pas fini", () => {
    for (const e of ["3*(2*x^(2)-3*x)", "3*x*(2*x-3+x-x)"]) expect(formeFactorisee(e).ok, e).toBe(false);
    non("3*(2*x^(2)-3*x)", "degre");
  });
  it("plusieurs nombres en facteur : pas fini", () => {
    non("2*2*(x+2)*(x+1)", "nombres");
  });
  it("formeTenue choisit la règle", () => {
    expect(formeTenue("9*x^(2)-49", "developpee").ok).toBe(true);
    expect(formeTenue("9*x^(2)-49", "factorisee").ok).toBe(false);
    expect(() => formeTenue("x", "canonique")).toThrow();
  });
});
