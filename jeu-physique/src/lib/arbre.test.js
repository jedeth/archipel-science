/*
  TESTS DE L'ARBRE D'EXPRESSION
  =============================
  On y rejoue, sans écran, le geste de la scène 3 : partir de F = k x et isoler k.
*/
import { describe, it, expect } from "vitest";
import {
  symbole, produit, quotient, egalite, versGiac, versLatex, trouver, contient,
  sontIdentiques, copier, estIsole, diviserLesDeuxMembres, multiplierLesDeuxMembres,
  echangerLesMembres, simplifierMembre, simplifierEquation,
  nombre, oppose, remplacer, sortirLeNombre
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

// ---- Épisode 2 : le signe moins, et le geste « remplacer x par 2x » ----------------

// La formule de départ de l'épisode 2 : F = −k x.
function forceDeRappel() {
  return egalite(symbole("F"), oppose(produit(symbole("k"), symbole("x"))));
}

describe("le signe moins (épisode 2)", () => {
  it("s'écrit pour Giac et pour KaTeX", () => {
    expect(versGiac(forceDeRappel())).toBe("F=-((k)*(x))");
    expect(versLatex(forceDeRappel())).toBe("F = -k \\, x");
  });

  it("se copie et se compare comme les autres nœuds", () => {
    const loi = forceDeRappel();
    const copie = copier(loi);
    expect(sontIdentiques(loi, copie)).toBe(true);
    expect(copie.droite.id).not.toBe(loi.droite.id);
    expect(contient(loi.droite, "x")).toBe(true);
    expect(sontIdentiques(loi.droite, produit(symbole("k"), symbole("x")))).toBe(false);
  });

  it("met des parenthèses là où un produit serait mal lu", () => {
    // k (2 x), et non k 2 x.
    const emboite = produit(symbole("k"), produit(nombre(2), symbole("x")));
    expect(versLatex(emboite)).toBe("k \\, (2 \\, x)");
    // 2 (−k x), et non 2 −k x.
    const avecMoins = produit(nombre(2), oppose(produit(symbole("k"), symbole("x"))));
    expect(versLatex(avecMoins)).toBe("2 \\, (-k \\, x)");
    // L'épisode 1 n'emboîte qu'à gauche : son écriture ne change pas.
    expect(versLatex(produit(produit(symbole("k"), symbole("x")), symbole("x")))).toBe("k \\, x \\, x");
  });

  it("rend les nombres et les signes moins touchables seulement si on le demande", () => {
    const deux = nombre(2);
    expect(versLatex(deux, { touchable: true })).toBe("2");
    expect(versLatex(deux, { touchable: true, nombresTouchables: true }))
      .toBe("\\htmlData{noeud=" + deux.id + "}{2}");
  });
});

describe("le geste de l'épisode 2 : remplacer x par 2x", () => {
  it("remplace x par 2x sans toucher à l'arbre de départ", () => {
    const loi = forceDeRappel();
    const doublee = remplacer(loi.droite, symbole("x"), produit(nombre(2), symbole("x")));
    expect(versLatex(doublee)).toBe("-k \\, (2 \\, x)");
    expect(versGiac(doublee)).toBe("-((k)*((2)*(x)))");
    // L'arbre de départ est intact.
    expect(versLatex(loi)).toBe("F = -k \\, x");
  });

  it("sort le 2 du produit", () => {
    const doublee = oppose(produit(symbole("k"), produit(nombre(2), symbole("x"))));
    const sortie = sortirLeNombre(doublee);
    expect(versLatex(sortie)).toBe("2 \\, (-k \\, x)");
    expect(versGiac(sortie)).toBe("(2)*(-((k)*(x)))");
    // Rien à sortir s'il n'y a pas de nombre.
    expect(sortirLeNombre(forceDeRappel().droite)).toBe(null);
    expect(sortirLeNombre(symbole("k"))).toBe(null);
  });

  it("reconnaît F dans la parenthèse : la force a doublé", () => {
    const loi = forceDeRappel();
    const sortie = produit(nombre(2), oppose(produit(symbole("k"), symbole("x"))));
    const reconnue = remplacer(sortie, loi.droite, symbole("F"));
    expect(versLatex(reconnue)).toBe("2 \\, F");
    expect(versGiac(reconnue)).toBe("(2)*(F)");
  });
});
