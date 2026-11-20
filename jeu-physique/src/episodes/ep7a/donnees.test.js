/*
  TESTS DE L'ÉPISODE 7a
*/
import { describe, it, expect } from "vitest";
import { carnetSimule } from "./carnet.js";
import { amplitudeRelative, LAMBDA_HCL } from "../../lib/liaison.js";
import { MOLETTE_MIN, MOLETTE_MAX, MOLETTE_DEPART, TOLERANCE, RELECTURE_DU_PARI, REPONSES_DU_PARI, COMMENTAIRES_DES_FORCES, REPONSES_DES_FORCES } from "./donnees.js";
import { enTexte } from "../../lib/valeurs.js";

describe("épisode 7a : la liaison-ressort", () => {
  it("le carnet simulé : f = 8,65 × 10¹³ Hz, T = 1,156 × 10⁻¹⁴ s, k = 495 N/m", () => {
    const c = carnetSimule();
    expect(enTexte(c.frequence)).toBe("8,65 × 10¹³ Hz");
    expect(enTexte(c.periode)).toBe("1,156 × 10⁻¹⁴ s");
    expect(enTexte(c.raideur)).toBe("495 N/m");
  });
  it("la molette part loin du creux, et la raie est dans sa course", () => {
    expect(amplitudeRelative(MOLETTE_DEPART)).toBeLessThan(0.1);
    expect(LAMBDA_HCL).toBeGreaterThan(MOLETTE_MIN);
    expect(LAMBDA_HCL).toBeLessThan(MOLETTE_MAX);
    expect(amplitudeRelative(LAMBDA_HCL + TOLERANCE)).toBeGreaterThan(0.5);
  });
  it("chaque pari et chaque réponse ont leur commentaire", () => {
    for (const r of REPONSES_DU_PARI) { expect(RELECTURE_DU_PARI[r.id]).toBeTruthy(); }
    for (const r of REPONSES_DES_FORCES) { expect(COMMENTAIRES_DES_FORCES[r.id]).toBeTruthy(); }
  });
});
