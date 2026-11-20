/*
  TESTS DE L'ÉPISODE 5b
  =====================
  Chaque suite de gestes a exactement un bon geste par étape, avec des vérifications ; les
  nombres du défi et de la barrière sont ceux annoncés.
*/
import { describe, it, expect } from "vitest";
import { GESTES_DE_LA_FORMULE, GESTES_DU_RETRANCHER, GESTES_DU_DEFI, MASSE_DE_LA_BILLE } from "./donnees.js";
import { periode } from "../../lib/energie.js";

describe("épisode 5b : les gestes guidés", () => {
  for (const [nom, etapes] of [["formule", GESTES_DE_LA_FORMULE], ["retrancher", GESTES_DU_RETRANCHER], ["défi", GESTES_DU_DEFI]]) {
    it("« " + nom + " » : un seul bon geste par étape, vérifié ; les autres ont leur conséquence", () => {
      for (const e of etapes) {
        const bons = e.gestes.filter((g) => g.bon);
        expect(bons).toHaveLength(1);
        expect(bons[0].verifications.length).toBeGreaterThan(0);
        for (const g of e.gestes.filter((x) => !x.bon)) { expect(g.consequence.length).toBeGreaterThan(10); }
      }
    });
  }
});

describe("épisode 5b : les nombres", () => {
  it("le lanceur : 7,9 cm donnent 1,00 m/s ; 4 cm, la moitié, donnent 0,51 m/s", () => {
    const sortie = (cm) => Math.round((cm / 100) * Math.sqrt(4 / (MASSE_DE_LA_BILLE / 1000)) * 100) / 100;
    expect(sortie(7.9)).toBe(1.0);
    expect(sortie(4)).toBe(0.51);
  });

  it("la barrière lit 25,3 cm/s au passage, sur 2 mm", () => {
    const w = (2 * Math.PI) / periode();
    const v = 0.2 / ((2 * Math.asin(0.1 / 4)) / w);
    expect(Math.round(v * 10) / 10).toBe(25.3);
  });
});
