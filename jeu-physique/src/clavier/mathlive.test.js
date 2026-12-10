/*
  LES ESSAIS DU CHARGEMENT DE MATHLIVE (tranche E2 bis, 10 décembre 2026)
  =======================================================================
  MathLive vit dans le navigateur : ces essais ne le chargent pas. Ils donnent au chargeur un
  faux MathLive, et vérifient ce qui compte : il n'est chargé qu'une fois, il est réglé avant que
  le premier champ n'existe, et un chargement raté peut être retenté.
*/
import { describe, it, expect } from "vitest";
import { creerUnChargeur } from "./mathlive.js";

// Un faux module MathLive : la classe des champs, avec ses réglages communs.
function fauxModule() {
  class MathfieldElement {}
  MathfieldElement.fontsDirectory = "./fonts";
  MathfieldElement.soundsDirectory = "./sounds";
  MathfieldElement.decimalSeparator = ".";
  return { MathfieldElement };
}

describe("le chargement de MathLive", () => {
  it("charge MathLive une seule fois, même demandé deux fois de suite", async () => {
    let chargements = 0;
    const module = fauxModule();
    const charger = creerUnChargeur(async () => { chargements += 1; return module; });
    const [a, b] = await Promise.all([charger(), charger()]);
    await charger();
    expect(chargements).toBe(1);
    expect(a).toBe(module.MathfieldElement);
    expect(b).toBe(module.MathfieldElement);
  });

  it("règle MathLive : ni dossier de polices (celles de KaTeX), ni sons, la virgule décimale", async () => {
    const module = fauxModule();
    const MathfieldElement = await creerUnChargeur(async () => module)();
    expect(MathfieldElement.fontsDirectory).toBe(null);
    expect(MathfieldElement.soundsDirectory).toBe(null);
    expect(MathfieldElement.decimalSeparator).toBe(",");
  });

  it("un chargement raté se dit, et le suivant réessaie", async () => {
    let essais = 0;
    const module = fauxModule();
    const charger = creerUnChargeur(async () => {
      essais += 1;
      if (essais === 1) throw new Error("le morceau n'a pas pu être téléchargé");
      return module;
    });
    await expect(charger()).rejects.toThrow("téléchargé");
    expect(await charger()).toBe(module.MathfieldElement);
    expect(essais).toBe(2);
  });
});
