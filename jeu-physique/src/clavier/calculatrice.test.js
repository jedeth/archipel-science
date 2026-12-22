// Les essais de la calculatrice adossée à Giac (17 décembre 2026, correctif B), avec le vrai Giac
// (giac-pour-les-essais.js) : exacte par défaut, décimale à la demande, absente quand le défi la retire.
import { describe, it, expect } from "vitest";
import { latexVersCalcul, calculer, pourLEcran, calculatriceProposee } from "./calculatrice.js";
import { giacPourLesEssais } from "../lib/giac-pour-les-essais.js";

describe("la calculatrice : le LaTeX traduit pour Giac", () => {
  it("fractions, racines, puissances, π, cos, la virgule, les produits sous-entendus", () => {
    expect(latexVersCalcul("\\frac{1}{3}+\\frac{1}{6}").ecriture).toBe("((1)/(3))+((1)/(6))");
    expect(latexVersCalcul("\\sqrt{2}\\times\\sqrt{2}").ecriture).toBe("sqrt(2)*sqrt(2)");
    expect(latexVersCalcul("\\cos\\left(\\frac{\\pi}{6}\\right)").ecriture).toBe("cos(((pi)/(6)))");
    expect(latexVersCalcul("2\\pi").ecriture).toBe("2*pi");
    expect(latexVersCalcul("1{,}5^{2}").ecriture).toBe("1.5^(2)");
    expect(latexVersCalcul("\\sqrt{\\frac{1}{4}}").ecriture).toBe("sqrt(((1)/(4)))");
    expect(latexVersCalcul("")).toEqual({ manque: "case-vide" });
  });

  // (22 décembre 2026) Ce que MathLive écrit vraiment quand on tape 1/3 au pavé : « \frac13 ».
  it("les arguments sans accolades, comme MathLive les écrit : \\frac13, \\sqrt2, \\frac{\\pi}6, x^2", () => {
    expect(latexVersCalcul("\\frac13+\\frac16").ecriture).toBe("((1)/(3))+((1)/(6))");
    expect(latexVersCalcul("\\sqrt2\\times\\sqrt2").ecriture).toBe("sqrt(2)*sqrt(2)");
    expect(latexVersCalcul("\\frac{\\pi}6").ecriture).toBe("((pi)/(6))");
    expect(latexVersCalcul("\\frac\\pi6").ecriture).toBe("((pi)/(6))");
    expect(latexVersCalcul("\\cos\\left(\\frac{\\pi}6\\right)").ecriture).toBe("cos(((pi)/(6)))");
    expect(latexVersCalcul("\\frac{12}5").ecriture).toBe("((12)/(5))");
    expect(latexVersCalcul("\\sqrt{\\frac14}").ecriture).toBe("sqrt(((1)/(4)))");
    expect(latexVersCalcul("2^3+1{,}5^{2}").ecriture).toBe("2^(3)+1.5^(2)");
    expect(latexVersCalcul("\\frac{1}{3}").ecriture).toBe("((1)/(3))");
  });
});

describe("la calculatrice : Giac calcule, exact puis décimal", () => {
  it("1/3 + 1/6 → 1/2 ; √2 × √2 → 2 ; cos(π/6) → √3/2", async () => {
    const demander = await giacPourLesEssais();
    expect(await calculer("1/3+1/6", demander)).toEqual({ exacte: "1/2", decimale: "0.5" });
    // Tapé au pavé, tel que MathLive l'écrit (22 décembre 2026).
    expect(await calculer(latexVersCalcul("\\frac13+\\frac16").ecriture, demander)).toEqual({ exacte: "1/2", decimale: "0.5" });
    expect((await calculer("sqrt(2)*sqrt(2)", demander)).exacte).toBe("2");
    const cos = await calculer(latexVersCalcul("\\cos\\left(\\frac{\\pi}{6}\\right)").ecriture, demander);
    expect(cos.exacte).toBe("sqrt(3)/2");
    expect(Number(cos.decimale)).toBeCloseTo(Math.sqrt(3) / 2, 10);
    expect(pourLEcran(cos.exacte)).toBe("√3/2");
    expect(pourLEcran(cos.decimale)).toMatch(/^0,866/);
  }, 60000);
});

describe("la calculatrice : proposée ou retirée par le défi", () => {
  it("un défi « nombre » la propose ; « calculatrice: false » la retire ; « true » la met ailleurs", () => {
    expect(calculatriceProposee({ type: "nombre" })).toBe(true);
    expect(calculatriceProposee({ type: "nombre", calculatrice: false })).toBe(false);
    expect(calculatriceProposee({ type: "choix" })).toBe(false);
    expect(calculatriceProposee({ type: "atelier", calculatrice: true })).toBe(true);
  });
});

import { PAVE_CALCULATRICE } from "./touches.js";
describe("le pavé de la calculatrice", () => {
  it("π, cos, sin, tan posent leur commande LaTeX, que la traduction comprend", () => {
    const latex = Object.fromEntries(PAVE_CALCULATRICE[0].map((t) => [t.id, t.action.latex]));
    expect(latex.pi).toBe("\\pi");
    expect(latex.cos).toBe("\\cos\\left(#0\\right)");
    expect(latexVersCalcul(latex.cos.replace("#0", "\\frac{\\pi}{6}")).ecriture).toBe("cos(((pi)/(6)))");
  });
});
