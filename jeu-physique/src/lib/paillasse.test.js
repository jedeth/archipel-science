/*
  TESTS DE LA PAILLASSE (ligne de l'eau)
*/
import { describe, it, expect } from "vitest";
import {
  paillasseVide, ajouterMolecule, ajouterMolecules, decrocher, accrocher, trousLibres, morceaux, bilan,
  orphelins, formuleEnLatex, formuleEnTexte, effortPourDecrocher, positionsDuMorceau
} from "./paillasse.js";

describe("la paillasse : ajouter des molécules entières", () => {
  it("une eau : un oxygène et deux hydrogènes, complète", () => {
    const e = ajouterMolecule(paillasseVide(), "H2O");
    expect(morceaux(e).map((m) => [m.formule, m.complet])).toEqual([["H2O", true]]);
    expect(bilan(e).parElement).toEqual({ C: 0, H: 2, O: 1 });
  });
  it("le dioxygène tient par une liaison double", () => {
    const e = ajouterMolecule(paillasseVide(), "O2");
    expect(e.liaisons[0].ordre).toBe(2);
    expect(orphelins(e)).toEqual([]);
  });
});

describe("C1 : défaire l'eau", () => {
  it("une seule eau défaite laisse un oxygène orphelin", () => {
    let e = ajouterMolecule(paillasseVide(), "H2O");
    for (const l of [...e.liaisons]) { e = decrocher(e, l.id); }
    const [h1, h2] = e.atomes.filter((a) => a.element === "H").map((a) => a.id);
    e = accrocher(e, h1, h2).etat;
    const ms = morceaux(e).map((m) => m.formule).sort();
    expect(ms).toEqual(["H2", "O"]);
    expect(orphelins(e).map((a) => a.element)).toEqual(["O"]);
  });
  it("deux eaux défaites donnent deux dihydrogènes et un dioxygène, sans orphelin", () => {
    let e = ajouterMolecules(paillasseVide(), "H2O", 2);
    for (const l of [...e.liaisons]) { e = decrocher(e, l.id); }
    const H = e.atomes.filter((a) => a.element === "H").map((a) => a.id);
    const O = e.atomes.filter((a) => a.element === "O").map((a) => a.id);
    e = accrocher(e, H[0], H[1]).etat;
    e = accrocher(e, H[2], H[3]).etat;
    e = accrocher(e, O[0], O[1]).etat;
    e = accrocher(e, O[0], O[1]).etat;          // le second trou : la liaison devient double
    expect(bilan(e).parFormule).toEqual({ H2: 2, O2: 1 });
    expect(orphelins(e)).toEqual([]);
    expect(bilan(e).parElement).toEqual({ C: 0, H: 4, O: 2 });
  });
  it("on ne peut pas accrocher une boule qui n'a plus de trou libre", () => {
    const e = ajouterMolecules(paillasseVide(), "H2O", 1);
    const h = e.atomes.find((a) => a.element === "H").id;
    const o = e.atomes.find((a) => a.element === "O").id;
    expect(accrocher(e, h, o).refus).toBeTruthy();
    expect(trousLibres(e, o)).toBe(0);
  });
});

describe("l'écriture et la forme", () => {
  it("écrit les formules", () => {
    expect(formuleEnLatex("H2O")).toBe("\\mathrm{H_{2}O}");
    expect(formuleEnTexte("CO2")).toBe("CO₂");
  });
  it("une liaison double résiste deux fois plus longtemps", () => {
    expect(effortPourDecrocher({ ordre: 2 })).toBeCloseTo(2 * effortPourDecrocher({ ordre: 1 }), 6);
  });
  it("l'eau est coudée, l'oxygène au sommet", () => {
    const e = ajouterMolecule(paillasseVide(), "H2O");
    const m = morceaux(e)[0];
    const p = positionsDuMorceau(e, m);
    const o = e.atomes.find((a) => a.element === "O").id;
    const [h1, h2] = e.atomes.filter((a) => a.element === "H").map((a) => a.id);
    const v1 = p[h1].map((x, i) => x - p[o][i]);
    const v2 = p[h2].map((x, i) => x - p[o][i]);
    const cos = (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (Math.hypot(...v1) * Math.hypot(...v2));
    expect((Math.acos(cos) * 180) / Math.PI).toBeCloseTo(104.5, 1);
  });
});

import { equationEnLatex, compterCote } from "./paillasse.js";
describe("l'équation de réaction", () => {
  it("s'écrit et se compte", () => {
    const r = [{ coef: 2, formule: "H2O" }], p = [{ coef: 2, formule: "H2" }, { coef: 1, formule: "O2" }];
    expect(equationEnLatex(r, p)).toBe("2\\,\\mathrm{H_{2}O} \\longrightarrow 2\\,\\mathrm{H_{2}} + \\mathrm{O_{2}}");
    expect(compterCote(r)).toEqual(compterCote(p));
    expect(compterCote([{ coef: 1, formule: "CH4" }, { coef: 2, formule: "O2" }])).toEqual({ C: 1, H: 4, O: 4 });
  });
});

describe("C4 : la boîte de Dalton et l'azote", () => {
  it("dans la boîte de Dalton, l'eau HO est complète", () => {
    const e = ajouterMolecule(paillasseVide(), "HO_DALTON");
    expect(morceaux(e).map((m) => [m.formule, m.complet])).toEqual([["HO", true]]);
  });
  it("l'ammoniac se compte avec l'azote", () => {
    expect(compterCote([{ coef: 1, formule: "N2" }, { coef: 3, formule: "H2" }])).toEqual(compterCote([{ coef: 2, formule: "NH3" }]));
    expect(compterCote([{ coef: 1, formule: "N2" }])).toEqual({ C: 0, H: 0, O: 0, N: 2 });
  });
});
