/*
  TESTS DES ÉPISODES C1 ET C2 (ligne de l'eau)
*/
import { describe, it, expect } from "vitest";
import { paillasseVide, ajouterMolecules, ajouterMolecule, decrocher, accrocher, bilan, orphelins, compterCote } from "../../lib/paillasse.js";
import { MASSE_VOLUMIQUE_H2, MASSE_VOLUMIQUE_O2, ENTHALPIE_EAU, RELECTURE_DU_PARI, REPONSES_DU_PARI } from "./donnees.js";
import { LECTURES_H2, LECTURES_O2, DUREE, DEBIT_H2, DEBIT_O2 } from "../c1/donnees.js";

describe("C1 : les tubes", () => {
  it("les lectures suivent le modèle à 1 mL près, et le rapport final est presque 2", () => {
    for (let m = 0; m <= DUREE; m++) {
      expect(Math.abs(LECTURES_H2[m] - DEBIT_H2 * m)).toBeLessThanOrEqual(1);
      expect(Math.abs(LECTURES_O2[m] - DEBIT_O2 * m)).toBeLessThanOrEqual(1);
    }
    expect(LECTURES_H2[DUREE] / LECTURES_O2[DUREE]).toBeCloseTo(2.06, 2);
  });
});

describe("C2 : refaire l'eau", () => {
  it("2 H₂ et 1 O₂, défaits puis raccrochés, donnent 2 H₂O sans orphelin", () => {
    let e = ajouterMolecule(ajouterMolecules(paillasseVide(), "H2", 2), "O2");
    for (const l of [...e.liaisons]) { e = decrocher(e, l.id); }
    const H = e.atomes.filter((a) => a.element === "H").map((a) => a.id);
    const O = e.atomes.filter((a) => a.element === "O").map((a) => a.id);
    for (const [o, h] of [[O[0], H[0]], [O[0], H[1]], [O[1], H[2]], [O[1], H[3]]]) { e = accrocher(e, o, h).etat; }
    expect(bilan(e).parFormule).toEqual({ H2O: 2 });
    expect(orphelins(e)).toEqual([]);
  });
  it("la cuillère d'eau : 1,50 g ; l'énergie : 29 km pour 1 kg", () => {
    expect(2 * MASSE_VOLUMIQUE_H2 + MASSE_VOLUMIQUE_O2).toBeCloseTo(1.498, 3);
    expect((ENTHALPIE_EAU * 1000) / 9.81 / 1000).toBeCloseTo(29.1, 1);
  });
  it("le défi Apollo : 6 H₂ + 3 O₂ → 6 H₂O", () => {
    expect(compterCote([{ coef: 6, formule: "H2" }, { coef: 3, formule: "O2" }])).toEqual(compterCote([{ coef: 6, formule: "H2O" }]));
  });
  it("chaque pari est relu", () => {
    for (const r of REPONSES_DU_PARI) { expect(RELECTURE_DU_PARI[r.id]).toBeTruthy(); }
  });
});
