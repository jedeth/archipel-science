/*
  TESTS DE L'ÉPISODE C4 : les quatre comptages
*/
import { describe, it, expect } from "vitest";
import { HYPOTHESES, HYPOTHESE_PAR_QUATRE, ajuster, colleAuxVolumes } from "./donnees.js";

describe("C4 : les volumes prévus par chaque hypothèse", () => {
  it("les quatre comptages du scénario", () => {
    const v = Object.fromEntries(HYPOTHESES.map((h) => [h.id, ajuster(h).join(",")]));
    expect(v).toEqual({ "seuls-HO": "1,1,1", "seuls-H2O": "2,1,1", "paires-HO": "1,1,2", "paires-H2O": "2,1,2" });
  });
  it("seule l'hypothèse « par paires, H₂O » colle aux volumes observés", () => {
    expect(HYPOTHESES.filter(colleAuxVolumes).map((h) => h.id)).toEqual(["paires-H2O"]);
  });
  it("mais des gaz par quatre, avec une eau H₄O₂, colleraient aussi", () => {
    expect(ajuster(HYPOTHESE_PAR_QUATRE).join(",")).toBe("2,1,2");
  });
});

import { HYPOTHESE_MIXTE } from "./donnees.js";
describe("C4 : l'hypothèse mixte, que l'ammoniac écarte", () => {
  it("un hydrogène seul et un oxygène par paires colleraient aux volumes de l'eau", () => {
    expect(ajuster(HYPOTHESE_MIXTE).join(",")).toBe("2,1,2");
  });
});
