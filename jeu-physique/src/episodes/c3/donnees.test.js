/*
  TESTS DE L'ÉPISODE C3
*/
import { describe, it, expect } from "vitest";
import { paillasseVide, ajouterMolecule, ajouterMolecules, decrocher, accrocher, bilan, orphelins, compterCote, trousLibres } from "../../lib/paillasse.js";
import { MASSE_D_UN_LITRE_DE_METHANE, RELECTURE_DU_PARI, REPONSES_DU_PARI } from "./donnees.js";

describe("C3 : la flamme qui fabrique de l'eau", () => {
  it("un méthane et deux dioxygènes, défaits puis raccrochés, donnent CO₂ + 2 H₂O sans orphelin", () => {
    let e = ajouterMolecules(ajouterMolecule(paillasseVide(), "CH4"), "O2", 2);
    for (const l of [...e.liaisons]) { e = decrocher(e, l.id); }
    const C = e.atomes.find((a) => a.element === "C").id;
    const H = e.atomes.filter((a) => a.element === "H").map((a) => a.id);
    const O = e.atomes.filter((a) => a.element === "O").map((a) => a.id);
    for (const [x, y] of [[C, O[0]], [C, O[0]], [C, O[1]], [C, O[1]], [O[2], H[0]], [O[2], H[1]], [O[3], H[2]], [O[3], H[3]]]) {
      const r = accrocher(e, x, y); expect(r.refus).toBeNull(); e = r.etat;
    }
    expect(bilan(e).parFormule).toEqual({ CO2: 1, H2O: 2 });
    expect(orphelins(e)).toEqual([]);
    expect(trousLibres(e, C)).toBe(0);
  });
  it("les équations tombent juste : la combustion, et la flamme qui manque d'air", () => {
    expect(compterCote([{ coef: 1, formule: "CH4" }, { coef: 2, formule: "O2" }])).toEqual(compterCote([{ coef: 1, formule: "CO2" }, { coef: 2, formule: "H2O" }]));
    expect(compterCote([{ coef: 2, formule: "CH4" }, { coef: 3, formule: "O2" }])).toEqual(compterCote([{ coef: 2, formule: "CO" }, { coef: 4, formule: "H2O" }]));
  });
  it("un litre de méthane brûlé donne 1,50 g d'eau", () => {
    expect(MASSE_D_UN_LITRE_DE_METHANE * 36 / 16).toBeCloseTo(1.50, 2);
  });
  it("chaque pari est relu", () => {
    for (const r of REPONSES_DU_PARI) { expect(RELECTURE_DU_PARI[r.id]).toBeTruthy(); }
  });
});

import { sceneBruleFinie } from "./donnees.js";
describe("C3 : la paillasse n'est pas finie avec des liaisons simples", () => {
  it("C–O une seule fois de chaque côté : formule CO₂, mais pas fini", () => {
    let e = ajouterMolecules(ajouterMolecule(paillasseVide(), "CH4"), "O2", 2);
    for (const l of [...e.liaisons]) { e = decrocher(e, l.id); }
    const C = e.atomes.find((a) => a.element === "C").id;
    const H = e.atomes.filter((a) => a.element === "H").map((a) => a.id);
    const O = e.atomes.filter((a) => a.element === "O").map((a) => a.id);
    for (const [x, y] of [[C, O[0]], [C, O[1]], [O[2], H[0]], [O[2], H[1]], [O[3], H[2]], [O[3], H[3]]]) { e = accrocher(e, x, y).etat; }
    expect(bilan(e).parFormule).toEqual({ CO2: 1, H2O: 2 });
    expect(sceneBruleFinie(e)).toBe(false);
    e = accrocher(e, C, O[0]).etat; e = accrocher(e, C, O[1]).etat;
    expect(sceneBruleFinie(e)).toBe(true);
  });
});
