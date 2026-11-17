/*
  TESTS DE L'ARBRE D'EXPRESSION
  =============================
  On y rejoue, sans écran, le geste de la scène 3 : partir de F = k x et isoler k.
*/
import { describe, it, expect } from "vitest";
import {
  symbole, produit, quotient, egalite, versGiac, versLatex, trouver, contient,
  sontIdentiques, copier, estIsole, diviserLesDeuxMembres, multiplierLesDeuxMembres,
  echangerLesMembres, simplifierMembre, simplifierEquation
} from "./arbre.js";

// La formule de départ de la scène 3 : F = k × x.
function loiDeDepart() {
  return egalite(symbole("F"), produit(symbole("k"), symbole("x")));
}

describe("les deux écritures de l'arbre", () => {
  it("écrit la formule pour Giac, avec des parenthèses", () => {
    expect(versGiac(loiDeDepart())).toBe("F=(k)*(x)");
    expect(versGiac(quotient(symbole("F"), symbole("x")))).toBe("(F)/(x)");
  });

  it("écrit la formule pour KaTeX", () => {
    expect(versLatex(loiDeDepart())).toBe("F = k \\, x");
    expect(versLatex(quotient(symbole("F"), symbole("x")))).toBe("\\dfrac{F}{x}");
  });

  it("étiquette chaque lettre quand la formule est touchable", () => {
    const loi = loiDeDepart();
    const latex = versLatex(loi, { touchable: true });
    // Les trois lettres portent chacune le numéro de leur nœud.
    expect(latex).toContain("\\htmlData{noeud=" + loi.gauche.id + "}{F}");
    expect(latex).toContain("\\htmlData{noeud=" + loi.droite.droite.id + "}{x}");
  });

  it("met en valeur la lettre choisie", () => {
    const loi = loiDeDepart();
    const x = loi.droite.droite;
    expect(versLatex(loi, { choisi: x.id })).toBe("F = k \\, \\htmlClass{choisi}{x}");
  });
});

describe("explorer un arbre", () => {
  it("retrouve un nœud par son numéro", () => {
    const loi = loiDeDepart();
    expect(trouver(loi, loi.droite.gauche.id).nom).toBe("k");
    expect(trouver(loi, -1)).toBe(null);
  });

  it("sait si une lettre est présente", () => {
    const loi = loiDeDepart();
    expect(contient(loi.droite, "k")).toBe(true);
    expect(contient(loi.gauche, "k")).toBe(false);
  });

  it("une copie a la même écriture mais d'autres numéros", () => {
    const loi = loiDeDepart();
    const copie = copier(loi);
    expect(sontIdentiques(loi, copie)).toBe(true);
    expect(copie.id).not.toBe(loi.id);
  });
});

describe("isoler k dans F = k x", () => {
  it("diviser les deux membres par x, puis simplifier, puis échanger", () => {
    const loi = loiDeDepart();
    expect(estIsole(loi, "k")).toBe(false);

    // Geste 1 : diviser les deux membres par x.
    const divisee = diviserLesDeuxMembres(loi, symbole("x"));
    expect(versGiac(divisee)).toBe("(F)/(x)=((k)*(x))/(x)");
    // Le geste ne modifie pas l'équation de départ : on pourra l'annuler.
    expect(versGiac(loi)).toBe("F=(k)*(x)");

    // Geste 2 : simplifier. À droite, x multiplie et divise à la fois.
    const simplifiee = simplifierEquation(divisee);
    expect(versGiac(simplifiee)).toBe("(F)/(x)=k");
    expect(estIsole(simplifiee, "k")).toBe(true);

    // Geste 3 : échanger les membres, pour lire « k = … ».
    expect(versGiac(echangerLesMembres(simplifiee))).toBe("k=(F)/(x)");
  });

  it("diviser par k isole x, pas k", () => {
    const equation = simplifierEquation(diviserLesDeuxMembres(loiDeDepart(), symbole("k")));
    expect(versGiac(equation)).toBe("(F)/(k)=x");
    expect(estIsole(equation, "k")).toBe(false);
    expect(estIsole(equation, "x")).toBe(true);
  });

  it("multiplier par x n'isole rien, mais se défait en divisant par x", () => {
    const multipliee = multiplierLesDeuxMembres(loiDeDepart(), symbole("x"));
    expect(versGiac(multipliee)).toBe("(F)*(x)=((k)*(x))*(x)");
    expect(simplifierEquation(multipliee)).toBe(null);   // rien à simplifier
  });
});

describe("simplifier un membre", () => {
  it("retire ce qui multiplie et divise à la fois", () => {
    const k = symbole("k");
    const x = symbole("x");
    const F = symbole("F");
    expect(versGiac(simplifierMembre(quotient(produit(k, x), copier(x))))).toBe("k");
    expect(versGiac(simplifierMembre(quotient(produit(copier(x), copier(k)), copier(x))))).toBe("k");
    expect(versGiac(simplifierMembre(produit(quotient(F, copier(x)), copier(x))))).toBe("F");
    expect(versGiac(simplifierMembre(quotient(copier(x), copier(x))))).toBe("1");
  });

  it("rend null quand il n'y a rien à simplifier", () => {
    expect(simplifierMembre(quotient(symbole("F"), symbole("x")))).toBe(null);
    expect(simplifierMembre(symbole("k"))).toBe(null);
  });
});
