/*
  LES ESSAIS DES FILIÈRES : la carte reste unique, la filière n'est qu'une information
  (décision de Jérôme du 15 décembre 2026). Trois choses à garantir : toute notion citée existe,
  toute filière citée est déclarée, et les deux fonctions répondent dans les deux sens.
*/
import { describe, it, expect } from "vitest";
import { NOTIONS } from "./notions.js";
import { FILIERES, OU_SE_RETROUVE, filieresDeLaNotion, notionsDeLaFiliere } from "./filieres.js";

describe("les filières", () => {
  it("ne citent que des notions de la carte", () => {
    expect(Object.keys(OU_SE_RETROUVE).filter((cle) => !NOTIONS[cle])).toEqual([]);
  });
  it("ne citent que des filières déclarées", () => {
    const connues = new Set(Object.keys(FILIERES));
    expect([...new Set(Object.values(OU_SE_RETROUVE).flat())].filter((f) => !connues.has(f))).toEqual([]);
  });
  it("répondent dans les deux sens", () => {
    expect(filieresDeLaNotion("grafcet")).toContain("bts-cira");
    expect(notionsDeLaFiliere("bts-cira")).toContain("grafcet");
    expect(filieresDeLaNotion("entiers")).toEqual([]);
    expect(Object.keys(FILIERES)).toHaveLength(34);   // 34 depuis le catalogue de la V3 (24 décembre 2026) : STL, ST2S, STD2A, STHR, STAV, CAP, groupements 4 et 5, treize familles de métiers ; 13 avant
  });
});
