/*
  TESTS DU MODÈLE DU RESSORT ET DE LA LECTURE DES RÉPONSES DE GIAC
  ================================================================
  toBeCloseTo(b, n) vérifie que deux nombres sont égaux à n chiffres après la virgule :
  on l'utilise pour les nombres à virgule, que l'ordinateur ne calcule jamais tout à fait
  exactement (0.1 + 0.2 ne vaut pas exactement 0.3).
*/
import { describe, it, expect } from "vitest";
import { creerRessort, allongement, positionDuBout, lireRegle, G_REEL } from "./ressort.js";
import { lireReponseAvecUnite, enEcritureGiac } from "./giac.js";

describe("le ressort de l'épisode 1", () => {
  const ressort = creerRessort();

  it("ne s'allonge pas quand il ne porte rien", () => {
    expect(allongement(ressort, 0)).toBe(0);
    expect(positionDuBout(ressort, 0)).toBe(12);
  });

  it("s'allonge de 4,905 cm sous 100 g (raideur 20 N/m, g = 9,81 N/kg)", () => {
    expect(G_REEL).toBe(9.81);
    expect(allongement(ressort, 100)).toBeCloseTo(4.905, 6);
  });

  it("masse double, allongement double", () => {
    expect(allongement(ressort, 200)).toBeCloseTo(2 * allongement(ressort, 100), 9);
    expect(allongement(ressort, 400)).toBeCloseTo(4 * allongement(ressort, 100), 9);
  });

  it("un ressort plus raide s'allonge moins", () => {
    const raide = creerRessort({ raideur: 40 });
    expect(allongement(raide, 100)).toBeCloseTo(allongement(ressort, 100) / 2, 9);
  });

  it("la règle se lit au millimètre", () => {
    // Les quatre lectures que le joueur fera dans la scène 1.
    expect(lireRegle(positionDuBout(ressort, 0))).toBe(12);
    expect(lireRegle(positionDuBout(ressort, 100))).toBe(16.9);
    expect(lireRegle(positionDuBout(ressort, 200))).toBe(21.8);
    expect(lireRegle(positionDuBout(ressort, 300))).toBe(26.7);
    expect(lireRegle(positionDuBout(ressort, 400))).toBe(31.6);
  });
});

describe("lire une réponse de Giac qui porte une unité", () => {
  it("avec l'unité entre parenthèses", () => {
    expect(lireReponseAvecUnite("4.2_(cm)")).toEqual({ nombre: 4.2, unite: "cm" });
  });

  it("avec l'unité sans parenthèses", () => {
    expect(lireReponseAvecUnite("42_mm")).toEqual({ nombre: 42, unite: "mm" });
  });

  it("avec un nombre négatif", () => {
    expect(lireReponseAvecUnite("-4.2_(cm)")).toEqual({ nombre: -4.2, unite: "cm" });
  });

  it("refuse un message d'erreur de Giac", () => {
    expect(() => lireReponseAvecUnite("GIAC_ERROR: Incompatible units Error: Bad Argument Value")).toThrow();
  });

  it("refuse une réponse sans unité", () => {
    expect(() => lireReponseAvecUnite("4.2")).toThrow();
  });
});

describe("écrire une valeur pour Giac", () => {
  it("fixe le nombre de décimales", () => {
    expect(enEcritureGiac({ nombre: 16.900000000000002, unite: "cm", decimales: 1 })).toBe("16.9_cm");
    expect(enEcritureGiac({ nombre: 100, unite: "g", decimales: 0 })).toBe("100_g");
  });
});
