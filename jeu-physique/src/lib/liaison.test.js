/*
  TESTS DU MONDE DE LA LIAISON (épisodes 7a et 7b)
*/
import { describe, it, expect } from "vitest";
import {
  amplitudeRelative, transmission, LAMBDA_HCL, VITESSE_DE_LA_LUMIERE, MASSE_H_KG,
  forceDeMorse, energieDeMorse, forceDuRessort, ETIREMENT_DU_PLAFOND, FORCE_PLAFOND, PROFONDEUR_J
} from "./liaison.js";

describe("la lumière qui pousse", () => {
  it("l'amplitude est la plus grande à 3,465 µm, et retombe loin de la raie", () => {
    expect(amplitudeRelative(LAMBDA_HCL)).toBeCloseTo(1, 6);
    for (const l of [3.3, 3.6, 2.5, 5]) { expect(amplitudeRelative(l)).toBeLessThan(amplitudeRelative(LAMBDA_HCL)); }
    expect(amplitudeRelative(2.5)).toBeLessThan(0.1);
  });
  it("la lumière passe partout, sauf au creux", () => {
    expect(transmission(LAMBDA_HCL)).toBeCloseTo(0.1, 6);
    expect(transmission(2.2)).toBeGreaterThan(0.95);
    expect(transmission(5.8)).toBeGreaterThan(0.95);
  });
});

describe("les nombres de H–Cl", () => {
  it("f = c/λ = 8,65 × 10¹³ Hz ; T = 11,6 fs ; k = 495 N/m (mur)", () => {
    const f = VITESSE_DE_LA_LUMIERE / (LAMBDA_HCL * 1e-6);
    expect(f / 1e13).toBeCloseTo(8.652, 3);
    expect((1 / f) * 1e15).toBeCloseTo(11.56, 2);
    expect(Math.round(4 * Math.PI * Math.PI * MASSE_H_KG * f * f)).toBe(495);
  });
});

describe("la liaison qui casse (Morse)", () => {
  it("près du repos, elle se comporte comme un ressort de 516 N/m", () => {
    const x = 1e-13;
    expect(forceDeMorse(x) / forceDuRessort(x)).toBeCloseTo(1, 2);
  });
  it("sa force plafonne vers 7 nN, pour un étirement de 0,037 nm", () => {
    expect(FORCE_PLAFOND * 1e9).toBeCloseTo(6.9, 1);
    expect(ETIREMENT_DU_PLAFOND * 1e9).toBeCloseTo(0.037, 3);
  });
  it("son énergie plafonne à la profondeur du puits", () => {
    expect(energieDeMorse(2e-9) / PROFONDEUR_J).toBeCloseTo(1, 6);
  });
});
