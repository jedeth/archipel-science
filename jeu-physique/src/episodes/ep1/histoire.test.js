/*
  TESTS DE L'HISTOIRE DE L'ÉPISODE 1
  ==================================
  On vérifie ce qui peut l'être par un calcul : la solution est-elle bien faite des
  mêmes lettres que l'anagramme ?
*/
import { describe, it, expect } from "vitest";
import { ANAGRAMME, SOLUTION, PASTILLES, SOURCES, lettresRangees } from "./histoire.js";

describe("le message codé de 1676", () => {
  it("compte quatorze lettres, rangées par ordre alphabétique", () => {
    expect(ANAGRAMME.length).toBe(14);
    expect(lettresRangees(ANAGRAMME)).toBe(ANAGRAMME);
  });

  it("la solution est faite exactement des lettres de l'anagramme", () => {
    expect(lettresRangees(SOLUTION)).toBe(ANAGRAMME);
  });
});

describe("les pastilles et les sources", () => {
  it("chaque pastille a un terme, un type et une origine", () => {
    for (const pastille of PASTILLES) {
      expect(pastille.terme.length).toBeGreaterThan(0);
      expect([1, 2]).toContain(pastille.type);
      expect(pastille.origine.length).toBeGreaterThan(20);
    }
  });

  it("chaque source dit quand elle a été consultée", () => {
    for (const source of SOURCES) {
      expect(source.consulteLe.length).toBeGreaterThan(0);
    }
  });
});
