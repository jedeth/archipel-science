// Les essais du repère (13 décembre 2026) : les commandes qu'on écrit à Giac et la lecture de ses
// réponses, telles que relevées dans le jeu. Giac lui-même ne tourne pas ici.
import { describe, it, expect } from "vitest";
import {
  CADRE_DE_DEPART, LARGEUR, versEcran, versMaths, pasDesGraduations, graduations, zoomer, glisser, auPas,
  enEcritureGiac, COMMANDES, nettoyer, estUneErreur, lireListe, decouper, lireSolutions, lireTableau, lireCase, lireCouple, enFrancais,
} from "./repere.js";

describe("le cadre", () => {
  it("passe des mathématiques à l'écran et retour", () => {
    expect(versEcran(CADRE_DE_DEPART, 0, 0)).toEqual({ x: LARGEUR / 2, y: LARGEUR / 2 });
    expect(versEcran(CADRE_DE_DEPART, 6, 6)).toEqual({ x: LARGEUR, y: 0 });
    const p = versMaths(CADRE_DE_DEPART, 90, 270);
    expect(p.x).toBeCloseTo(-3); expect(p.y).toBeCloseTo(-3);
  });
  it("gradue par un pas rond, zoome et glisse sans sortir des bornes", () => {
    expect(pasDesGraduations(CADRE_DE_DEPART)).toBe(1);
    expect(pasDesGraduations({ xMin: -30, xMax: 30, yMin: -30, yMax: 30 })).toBe(5);
    expect(graduations(-2.5, 2.5, 1)).toEqual([-2, -1, 0, 1, 2]);
    expect(zoomer(CADRE_DE_DEPART, 0.5)).toEqual({ xMin: -3, xMax: 3, yMin: -3, yMax: 3 });
    expect(zoomer({ xMin: -0.6, xMax: 0.6, yMin: -0.6, yMax: 0.6 }, 0.5)).toEqual({ xMin: -0.6, xMax: 0.6, yMin: -0.6, yMax: 0.6 });   // on ne s'approche pas plus
    expect(glisser(CADRE_DE_DEPART, 1, -2)).toEqual({ xMin: -5, xMax: 7, yMin: -8, yMax: 4 });
    expect(auPas(2.37, 0.5)).toBe(2.5);
  });
});

describe("ce qu'on écrit à Giac", () => {
  it("nettoie ce que le joueur tape : virgules, ², √, ×", () => {
    expect(enEcritureGiac("x² − 3x + 1")).toBe("x^2-3x+1");
    expect(enEcritureGiac("0,5 × x³ + √2")).toBe("0.5*x^3+sqrt(2)");
    expect(enEcritureGiac("√(x+1)")).toBe("sqrt(x+1)");
  });
  it("fabrique les commandes des courbes", () => {
    expect(COMMANDES.pointsDeLaCourbe("x^2", -2, 4, 12)).toBe("seq(evalf(subst(x^2,x,t)),t,-2,4,0.5)");
    expect(COMMANDES.zeros("x^2-3*x+1")).toBe("solve(x^2-3*x+1=0,x)");
    expect(COMMANDES.extremums("x^2")).toBe("solve(diff(x^2,x)=0,x)");
    expect(COMMANDES.image("x^2", "3/2")).toBe("normal(subst(x^2,x,3/2))");
    expect(COMMANDES.antecedents("x^2", 2)).toBe("solve(x^2=2,x)");
    expect(COMMANDES.croisements("x^2", "1/x")).toBe("solve(x^2=1/x,x)");
    expect(COMMANDES.tableauDeVariations("x^2")).toBe("tabvar(x^2,x)");
    expect(COMMANDES.latex("sqrt(5)")).toBe("latex(sqrt(5))");
  });
  it("fabrique les commandes des vecteurs, avec des coordonnées exactes", () => {
    const A = { x: 2, y: 1 }, B = { x: 5, y: 4 }, C = { x: -1, y: 3 };
    expect(COMMANDES.vecteur(A, B)).toBe("normal([5,4]-[2,1])");
    expect(COMMANDES.milieu(A, B)).toBe("normal(([2,1]+[5,4])/2)");
    expect(COMMANDES.centreDeGravite(A, B, C)).toBe("normal(([2,1]+[5,4]+[-1,3])/3)");
    expect(COMMANDES.distance(A, B)).toBe("simplify(sqrt((5-(2))^2+(4-(1))^2))");
    expect(COMMANDES.determinant({ x: 3, y: 3 }, { x: -3, y: 2 })).toBe("normal((3)*(2)-(3)*(-3))");
    expect(COMMANDES.equationReduite(A, B)).toBe("solve((y-(1))*((5)-(2))-(x-(2))*((4)-(1))=0,y)");
  });
});

describe("ce qu'on lit de Giac", () => {
  it("nettoie une réponse : « list », les guillemets du latex, la partie exacte d'un « exact=approché »", () => {
    expect(nettoyer("list[1/2*(-sqrt(5)+3),1/2*(sqrt(5)+3)]")).toBe("[1/2*(-sqrt(5)+3),1/2*(sqrt(5)+3)]");
    expect(nettoyer('"\\sqrt{5}"')).toBe("\\sqrt{5}");
    expect(nettoyer("-5/4=-1.25")).toBe("-5/4");
    expect(nettoyer("3*sqrt(2)=4.24264068712")).toBe("3*sqrt(2)");
    expect(nettoyer("list[x-1]")).toBe("[x-1]");
    expect(estUneErreur("GIAC_ERROR: Incompatible units")).toBe(true);
    expect(estUneErreur("[1,2]")).toBe(false);
  });
  it("lit les points d'une courbe, avec un trou à l'infini et rien pour un complexe", () => {
    expect(lireListe("[11.0,7.75,5.0]")).toEqual([11, 7.75, 5]);
    expect(lireListe("[-4.0,infinity,4.0]")).toEqual([-4, null, 4]);
    expect(lireListe("[i,0.707106781187*i,0.0,0.707106781187]")).toEqual([null, null, 0, 0.707106781187]);
    expect(lireListe("x^2")).toBeNull();
    expect(lireListe("[]")).toEqual([]);
  });
  it("découpe une liste au niveau le plus haut, sans casser les parenthèses ni les guillemets", () => {
    expect(decouper("1/2*(-sqrt(5)+3),1/2*(sqrt(5)+3)")).toEqual(["1/2*(-sqrt(5)+3)", "1/2*(sqrt(5)+3)"]);
    expect(decouper('[x,-infinity," ",3/2],[y,"↘",1]')).toEqual(['[x,-infinity," ",3/2]', '[y,"↘",1]']);
    expect(decouper('"a,b",c')).toEqual(['"a,b"', "c"]);
  });
  it("lit les solutions d'une équation, et une liste vide quand il n'y en a pas", () => {
    expect(lireSolutions("list[1/2*(-sqrt(5)+3),1/2*(sqrt(5)+3)]")).toEqual(["1/2*(-sqrt(5)+3)", "1/2*(sqrt(5)+3)"]);
    expect(lireSolutions("list[3/2]")).toEqual(["3/2"]);
    expect(lireSolutions("list[]")).toEqual([]);
    expect(lireSolutions("[]")).toEqual([]);
  });
  it("lit un tableau de variations et un tableau de signes", () => {
    const tabvar = lireTableau('[[x,-infinity," ",3/2," ",+infinity],[y\'=(2*x-3),-infinity,"-",0,"+",+infinity],[y=(x^2-3*x+1),+infinity,"↘",-5/4,"↗",+infinity],[(y\')\',2,"+ (∪)",2,"+ (∪)",2]]');
    expect(tabvar).toHaveLength(4);
    expect(tabvar[0]).toEqual({ tete: "x", cases: ["-infinity", " ", "3/2", " ", "+infinity"] });
    expect(tabvar[2].cases).toEqual(["+infinity", "↘", "-5/4", "↗", "+infinity"]);
    const tabsign = lireTableau('[[x,-infinity," ",-3," ",2," ",+infinity],[(x-2)*(x+3),+infinity,"+",0,"-",0,"+",+infinity]]');
    expect(tabsign[1].cases).toEqual(["+infinity", "+", "0", "-", "0", "+", "+infinity"]);
    expect(lireCase("-infinity")).toBe("−∞");
    expect(lireCase("-")).toBe("−");
    expect(lireTableau("x^2")).toBeNull();
  });
  it("lit un vecteur et écrit une valeur exacte en français", () => {
    expect(lireCouple("[3,2]")).toEqual({ x: "3", y: "2" });
    expect(lireCouple("[7/2,5/2]")).toEqual({ x: "7/2", y: "5/2" });
    expect(lireCouple("12")).toBeNull();
    expect(enFrancais("3*sqrt(2)=4.24264068712")).toBe("3√2");
    expect(enFrancais("1/2*(-sqrt(5)+3)")).toBe("1/2(−√5+3)");
    expect(enFrancais("+infinity")).toBe("+∞");
  });
});
