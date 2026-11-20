/*
  TESTS DE L'ÉPISODE 7b
*/
import { describe, it, expect } from "vitest";
import { LAMBDA_HCL, LAMBDA_DCL, MASSE_H_U, MASSE_D_U, MASSE_CL_U, forceDeMorse, ETIREMENT_DU_PLAFOND } from "../../lib/liaison.js";
import { ETIREMENT_DE_RUPTURE_PM, ETIREMENT_MAX_PM, REPONSES_DU_PARI, COMMENTAIRES_DU_PARI, REPONSES_DU_RAPPORT, COMMENTAIRES_DU_RAPPORT } from "./donnees.js";

const mu = (a, b) => (a * b) / (a + b);

describe("épisode 7b : l'hydrogène lourd", () => {
  it("trois nombres : 4,90 (mur), 4,83 (masse réduite), 4,78 (mesure)", () => {
    expect(LAMBDA_HCL * Math.sqrt(MASSE_D_U / MASSE_H_U)).toBeCloseTo(4.90, 2);
    expect(LAMBDA_HCL * Math.sqrt(mu(MASSE_D_U, MASSE_CL_U) / mu(MASSE_H_U, MASSE_CL_U))).toBeCloseTo(4.83, 2);
    expect(LAMBDA_DCL).toBeCloseTo(4.78, 2);
  });
  it("les écarts : 2,4 % puis 1,0 %", () => {
    const mur = LAMBDA_HCL * Math.sqrt(MASSE_D_U / MASSE_H_U);
    const red = LAMBDA_HCL * Math.sqrt(mu(MASSE_D_U, MASSE_CL_U) / mu(MASSE_H_U, MASSE_CL_U));
    expect(((mur - LAMBDA_DCL) / LAMBDA_DCL) * 100).toBeCloseTo(2.4, 1);
    expect(((red - LAMBDA_DCL) / LAMBDA_DCL) * 100).toBeCloseTo(1.0, 1);
  });
  it("la liaison lâche bien après le plafond, quand l'effort est retombé, et avant le bout de la course", () => {
    expect(ETIREMENT_DE_RUPTURE_PM).toBeGreaterThan(ETIREMENT_DU_PLAFOND * 1e12 * 2);
    expect(ETIREMENT_DE_RUPTURE_PM).toBeLessThan(ETIREMENT_MAX_PM);
    expect(forceDeMorse(ETIREMENT_DE_RUPTURE_PM * 1e-12)).toBeLessThan(forceDeMorse(ETIREMENT_DU_PLAFOND) * 0.6);
  });
  it("la carte de la porte : 16 et pas 8 (d'après les tables)", () => {
    const R = 3737.76 / 2720.24;
    expect((2 - 2 * R * R) / (R * R - 2)).toBeCloseTo(15.86, 1);
    expect(Math.sqrt((2 * 9) / 10)).toBeCloseTo(1.342, 3);
    expect(Math.sqrt((2 * 17) / 18)).toBeCloseTo(1.374, 3);
  });
  it("chaque réponse a son commentaire", () => {
    for (const r of REPONSES_DU_PARI) { expect(COMMENTAIRES_DU_PARI[r.id]).toBeTruthy(); }
    for (const r of REPONSES_DU_RAPPORT) { expect(COMMENTAIRES_DU_RAPPORT[r.id]).toBeTruthy(); }
  });
});

import { transmission, energieDeMorse, PROFONDEUR_J } from "../../lib/liaison.js";
describe("épisode 7b : après la relecture", () => {
  it("au moment où elle lâche, la liaison a reçu presque toute son énergie", () => {
    expect(energieDeMorse(ETIREMENT_DE_RUPTURE_PM * 1e-12) / PROFONDEUR_J).toBeGreaterThan(0.97);
  });
  it("le spectre de l'eau montre deux raies O–H séparées vers 2,7 µm", () => {
    const EAU = [{ lambda0: 2.66, profondeur: 0.6, qualite: 70 }, { lambda0: 2.73, profondeur: 0.6, qualite: 70 }];
    const milieu = transmission(2.695, EAU);
    expect(milieu).toBeGreaterThan(transmission(2.66, EAU) + 0.1);
    expect(milieu).toBeGreaterThan(transmission(2.73, EAU) + 0.1);
  });
});
