import { describe, it, expect } from "vitest";
import { PARCOURS, SECONDE_MATHS, etapesDuParcours, chapitreDeLEtape, classeDeLEtape, ileDeLEtape, notionsNonCouvertes, controlerLesParcours } from "./index.js";
import { ILE_DE } from "../carte/monde.js";
import { LIENS } from "../carte/monde.js";

describe("les parcours", () => {
  it("n'ont aucun défaut", () => {
    expect(controlerLesParcours()).toEqual([]);
  });

  it("la seconde en maths : onze chapitres, soixante-quinze étapes sur seize îles, toutes les notions de seconde", () => {
    expect(PARCOURS).toHaveLength(1);
    expect(SECONDE_MATHS.chapitres).toHaveLength(11);
    const etapes = etapesDuParcours(SECONDE_MATHS);
    expect(etapes).toHaveLength(75);
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(16);
    expect(notionsNonCouvertes(SECONDE_MATHS)).toEqual([]);
    // Les neuf étapes de « La boîte noire » y sont, dans l'ordre du sentier.
    expect(chapitreDeLEtape(SECONDE_MATHS, "boite5").etapes).toEqual(["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9"]);
    expect(chapitreDeLEtape(SECONDE_MATHS, "ep1")).toBeNull();
  });

  it("l'île d'une étape se lit dans son nom, même pour les premières îles", () => {
    expect(ileDeLEtape("tresor11")).toBe("tresor");
    expect(ileDeLEtape("m3")).toBe("mesure");
    expect(ileDeLEtape("p10")).toBe("parentheses");
    expect(ileDeLEtape("ep1")).toBe("ressort");
    for (const etape of etapesDuParcours(SECONDE_MATHS)) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
  });

  it("la classe d'une étape est le cycle de sa notion principale", () => {
    expect(classeDeLEtape("boite4")).toBe("2de");
    expect(classeDeLEtape("balance8")).toBe("2de");    // x² = a en seconde, le trinôme en première
    expect(classeDeLEtape("racine5")).toBe("C4");      // une étape du collège que la seconde reprend
    expect(classeDeLEtape("pente3")).toBe("1re");
    expect(classeDeLEtape("inconnue")).toBeNull();
    // Sur ce parcours, les étapes visent la seconde ou le collège, jamais plus haut.
    for (const etape of etapesDuParcours(SECONDE_MATHS)) expect(["C3", "C4", "2de"], etape).toContain(classeDeLEtape(etape));
  });

  it("les routes ne doublent aucun lien déjà dessiné sur la carte", () => {
    const paires = new Set(LIENS.map((lien) => [...lien.entre].sort().join("-")));
    for (const route of SECONDE_MATHS.routes) expect(paires.has([...route.entre].sort().join("-")), route.entre.join(" – ")).toBe(false);
  });

  it("les nombres des routes tombent juste", () => {
    expect(Math.sqrt(2 * 44 / 9.8)).toBeCloseTo(3, 1);   // une chute de 44 m dure 3 s
    expect(1 / 2).toBe(2 / 4);                           // deux pizzas, la même faim
    expect(0.5).toBe(1 / 2);                             // un demi s'écrit avec une virgule
    expect((1 / 3).toFixed(20)).not.toMatch(/0+$/);      // un tiers, jamais : ses décimales ne s'arrêtent pas
  });
});
