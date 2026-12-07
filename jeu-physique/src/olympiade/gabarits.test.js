// Les essais de l'Olympiade (13 décembre 2026) : le moule des gabarits, et les douze gabarits de vecteurs.
import { describe, it, expect } from "vitest";
import { creerHasard } from "./hasard.js";
import { fraction, couple, nombre, ouinon, texteDe, latexDe, ecart, ecartNul, enEcritureGiac, fabriquerItem, fabriquerLesChoix, jugerLeChoix, jugerOuiNon, messageDe, fabriquerUneSerie, bilanDUneSerie } from "./gabarits.js";
import { GABARITS_VECTEURS, GABARIT_VECTEUR } from "./vecteurs.js";
import { GABARITS_FONCTIONS, GABARIT_FONCTION, latexDuTrinome } from "./fonctions.js";
import { NOTIONS } from "../notions/notions.js";

describe("le hasard à graine", () => {
  it("redonne la même suite pour la même graine, et des points entre −6 et 6", () => {
    const a = creerHasard(42), b = creerHasard(42);
    expect([a.entier(0, 100), a.entier(0, 100), a.entier(0, 100)]).toEqual([b.entier(0, 100), b.entier(0, 100), b.entier(0, 100)]);
    const h = creerHasard(7);
    for (let i = 0; i < 50; i++) { const p = h.point(); expect(Math.abs(p.x)).toBeLessThanOrEqual(6); expect(Math.abs(p.y)).toBeLessThanOrEqual(6); }
    expect(h.point([{ x: 0, y: 0 }])).not.toEqual({ x: 0, y: 0 });
    expect(h.entierSauf(0, 1, 0)).toBe(1);
    expect(h.melanger([1, 2, 3]).sort()).toEqual([1, 2, 3]);
  });
});

describe("les réponses", () => {
  it("écrit les fractions simplifiées, les couples et les nombres", () => {
    expect(fraction(7, 2)).toBe("7/2");
    expect(fraction(4, 2)).toBe("2");
    expect(fraction(-3, 3)).toBe("-1");
    expect(fraction(3, -2)).toBe("-3/2");
    expect(fraction(0, 3)).toBe("0");
    expect(texteDe(couple("7/2", "-1"))).toBe("(7/2 ; -1)");
    expect(latexDe(couple("7/2", "-1"))).toBe("\\left(\\frac{7}{2}\\ ;\\ -1\\right)");
    expect(latexDe(nombre("sqrt(18)"))).toBe("\\sqrt{18}");
    expect(texteDe(ouinon(true))).toBe("oui");
  });
  it("écrit la commande de l'écart et lit sa réponse", () => {
    expect(ecart("3*sqrt(2)", "sqrt(18)")).toBe("evalf((3*sqrt(2))-(sqrt(18)))");
    expect(ecartNul("0.0")).toBe(true);
    expect(ecartNul("1e-12")).toBe(true);
    expect(ecartNul("0.5")).toBe(false);
    expect(ecartNul("GIAC_ERROR")).toBe(false);
    expect(enEcritureGiac("3,5")).toBe("3.5");
    expect(enEcritureGiac("3√2")).toBe("3sqrt(2)");
  });
});

describe("les gabarits de vecteurs", () => {
  it("sont douze, avec un nom, une notion connue de la carte des notions, et un ou deux modes", () => {
    expect(GABARITS_VECTEURS).toHaveLength(12);
    for (const g of GABARITS_VECTEURS) {
      expect(g.id).toMatch(/^vec-[a-z-]+$/);
      expect(g.nom.length).toBeGreaterThan(8);
      expect(NOTIONS[g.notion], g.id).toBeDefined();
      expect(g.modes.length).toBeGreaterThanOrEqual(1);
    }
    expect(new Set(GABARITS_VECTEURS.map((g) => g.id)).size).toBe(12);
  });

  it("fabriquent, pour cent graines, des items bien formés dont les erreurs connues diffèrent de l'attendu", () => {
    for (const g of GABARITS_VECTEURS) {
      for (let graine = 1; graine <= 100; graine++) {
        const item = fabriquerItem(g, graine);
        expect(item.gabarit).toBe(g.id);
        expect(item.enonce, g.id).toMatch(/\?/);
        expect(item.figure.points.length, g.id).toBeGreaterThanOrEqual(1);
        expect(["couple", "nombre", "ouinon", "choix"], g.id).toContain(item.attendu.sorte);
        for (const e of item.erreurs) {
          expect(texteDe(e.valeur), g.id + " " + e.code).not.toBe(texteDe(item.attendu));
          expect(e.message.length, g.id + " " + e.code).toBeGreaterThan(20);
        }
        if (item.mode === "qcm") {
          expect(item.choix.length, g.id).toBeGreaterThanOrEqual(2);
          expect(item.choix.filter((c) => c.juste), g.id).toHaveLength(1);
          expect(new Set(item.choix.map((c) => texteDe(c.reponse))).size, g.id).toBe(item.choix.length);
          if (item.attendu.sorte === "couple" || item.attendu.sorte === "nombre") expect(item.choix, g.id).toHaveLength(4);
        }
      }
    }
  });

  it("redonnent le même item pour la même graine", () => {
    const a = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 123), b = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 123);
    expect(a).toEqual(b);
  });

  it("les coordonnées d'un vecteur : B − A, et les trois erreurs nommées", () => {
    const item = GABARIT_VECTEUR["vec-coordonnees"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } });
    expect(item.attendu).toEqual(couple(3, 3));
    expect(item.erreurs.map((e) => e.code)).toEqual(["SIGNE", "ECHANGE", "SOMME"]);
    expect(texteDe(item.erreurs[0].valeur)).toBe("(-3 ; -3)");
    expect(texteDe(item.erreurs[2].valeur)).toBe("(7 ; 5)");
  });

  it("le milieu, le centre de gravité et la distance sont exacts", () => {
    expect(GABARIT_VECTEUR["vec-milieu"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } }).attendu).toEqual(couple("7/2", "5/2"));
    expect(GABARIT_VECTEUR["vec-gravite"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 }, C: { x: -1, y: 3 } }).attendu).toEqual(couple("2", "8/3"));
    expect(GABARIT_VECTEUR["vec-distance"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } }).attendu).toEqual(nombre("sqrt(18)"));
    expect(GABARIT_VECTEUR["vec-distance"].construire({ A: { x: 0, y: 0 }, B: { x: 3, y: 4 } }).attendu).toEqual(nombre("5"));
    const d = GABARIT_VECTEUR["vec-distance"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } });
    expect(messageDe(d, "SANS-RACINE")).toContain("√18");
  });

  it("la colinéarité et l'alignement répondent par oui ou non, avec le déterminant expliqué", () => {
    const col = GABARIT_VECTEUR["vec-colineaires"].construire({ u: { x: 2, y: 1 }, v: { x: -4, y: -2 } });
    expect(col.attendu).toEqual(ouinon(true));
    expect(col.explication).toContain("= 0");
    const pas = GABARIT_VECTEUR["vec-alignes"].construire({ A: { x: 0, y: 0 }, B: { x: 2, y: 1 }, C: { x: 1, y: 3 } });
    expect(pas.attendu).toEqual(ouinon(false));
    expect(jugerOuiNon(pas, false).juste).toBe(true);
    // Le QCM d'un oui/non n'a que deux choix.
    const item = fabriquerItem(GABARIT_VECTEUR["vec-alignes"], 5);
    expect(item.choix).toHaveLength(2);
  });

  it("le parallélogramme ABCD : D = A + C − B", () => {
    const item = GABARIT_VECTEUR["vec-parallelogramme"].construire({ A: { x: 0, y: 0 }, B: { x: 3, y: 1 }, C: { x: 4, y: 4 } });
    expect(item.attendu).toEqual(couple(1, 3));
  });

  it("un QCM se juge sans Giac, et nomme l'erreur choisie", () => {
    const item = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 9, "qcm");
    const juste = item.choix.findIndex((c) => c.juste);
    expect(jugerLeChoix(item, juste)).toEqual({ juste: true, erreur: null });
    const faux = item.choix.findIndex((c) => c.erreur === "SIGNE");
    if (faux >= 0) expect(jugerLeChoix(item, faux)).toEqual({ juste: false, erreur: "SIGNE" });
    expect(jugerLeChoix(item, 99).juste).toBe(false);
  });
});

describe("une série", () => {
  it("fait dix items, chaque gabarit au plus une fois, les modes en alternance, la même série pour la même graine", () => {
    const serie = fabriquerUneSerie(GABARITS_VECTEURS, 2026);
    expect(serie).toHaveLength(10);
    expect(new Set(serie.map((i) => i.gabarit)).size).toBe(10);
    expect(serie.every((i) => ["qcm", "saisie"].includes(i.mode))).toBe(true);
    expect(fabriquerUneSerie(GABARITS_VECTEURS, 2026).map((i) => i.graine)).toEqual(serie.map((i) => i.graine));
    expect(fabriquerUneSerie(GABARITS_VECTEURS, 2027).map((i) => i.gabarit)).not.toEqual(serie.map((i) => i.gabarit));
  });
  it("fait son bilan", () => {
    const bilan = bilanDUneSerie([{ gabarit: "a", nom: "A", juste: true }, { gabarit: "a", nom: "A", juste: false }, { gabarit: "b", nom: "B", juste: true }]);
    expect(bilan).toEqual({ justes: 2, total: 3, parGabarit: { a: { nom: "A", justes: 1, total: 2 }, b: { nom: "B", justes: 1, total: 1 } } });
  });
});

describe("les gabarits de fonctions", () => {
  it("écrivent un trinôme en LaTeX sans 1x ni + −3", () => {
    expect(latexDuTrinome(1, -3, 1)).toBe("x^2-3x+1");
    expect(latexDuTrinome(-2, 0, 5)).toBe("-2x^2+5");
    expect(latexDuTrinome(0, 1, -4)).toBe("x-4");
    expect(latexDuTrinome(0, -1, 0)).toBe("-x");
    expect(latexDuTrinome(0, 0, 0)).toBe("0");
  });

  it("sont douze, avec une notion connue, et fabriquent cent items bien formés chacun, avec une courbe à dessiner", () => {
    expect(GABARITS_FONCTIONS).toHaveLength(12);
    expect(new Set(GABARITS_FONCTIONS.map((g) => g.id)).size).toBe(12);
    for (const g of GABARITS_FONCTIONS) {
      expect(NOTIONS[g.notion], g.id).toBeDefined();
      for (let graine = 1; graine <= 100; graine++) {
        const item = fabriquerItem(g, graine);
        expect(item.enonce, g.id).toMatch(/[?.]$/);   // une question, ou une consigne (« Calcule f(3). »)
        expect(item.figure.courbes.length, g.id).toBeGreaterThanOrEqual(1);
        expect(typeof item.figure.courbes[0].f, g.id).toBe("function");
        expect(Number.isFinite(item.figure.courbes[0].f(2)), g.id).toBe(true);
        for (const e of item.erreurs) expect(texteDe(e.valeur), g.id + " " + e.code).not.toBe(texteDe(item.attendu));
        if (item.mode === "qcm") {
          expect(item.choix.filter((c) => c.juste), g.id).toHaveLength(1);
          expect(new Set(item.choix.map((c) => texteDe(c.reponse))).size, g.id).toBe(item.choix.length);
        }
      }
    }
  });

  it("calculent juste : image, antécédent, sommet, signe, modèle", () => {
    const image = GABARIT_FONCTION["fct-image"].construire({ a: 2, b: -3, c: 1, x0: -3 });
    expect(image.attendu).toEqual(nombre(28));
    expect(texteDe(image.erreurs[0].valeur)).toBe("-8");          // (−3)² pris pour −9
    const ant = GABARIT_FONCTION["fct-antecedent"].construire({ a: 2, b: 1, k: 6 });
    expect(ant.attendu).toEqual(nombre("5/2"));
    expect(GABARIT_FONCTION["fct-extremum"].construire({ a: 1, s: 2, v: -3 }).attendu).toEqual(couple(2, -3));
    const signe = GABARIT_FONCTION["fct-signe-affine"].construire({ a: -2, b: 3 });
    expect(signe.attendu.texte).toBe("]−∞ ; 3/2]");
    const produit = GABARIT_FONCTION["fct-tableau-signes"].construire({ p: -3, q: 2 });
    expect(produit.attendu.texte).toBe("[-3 ; 2]");
    expect(produit.enonce).toContain("(x + 3)(x - 2)");
    expect(GABARIT_FONCTION["fct-modele"].construire({ v: 130 }).attendu).toEqual(nombre(169));
    expect(GABARIT_FONCTION["fct-nombre-de-solutions"].construire({ s: 0, v: 1, k: -1 }).attendu).toEqual(nombre(0));
    const lecture = GABARIT_FONCTION["fct-lecture-antecedents"].construire({ s: 1, d: 2, v: -1 });
    expect(lecture.attendu.texte).toBe("-1 et 3");
  });

  it("une série de fonctions se fabrique comme une série de vecteurs", () => {
    const serie = fabriquerUneSerie(GABARITS_FONCTIONS, 31);
    expect(serie).toHaveLength(10);
    expect(new Set(serie.map((i) => i.gabarit)).size).toBe(10);
  });
});
