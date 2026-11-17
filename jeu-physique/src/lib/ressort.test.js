/*
  TESTS DU MODÈLE DU RESSORT ET DE LA LECTURE DES RÉPONSES DE GIAC
  ================================================================
  toBeCloseTo(b, n) vérifie que deux nombres sont égaux à n chiffres après la virgule :
  on l'utilise pour les nombres à virgule, que l'ordinateur ne calcule jamais tout à fait
  exactement (0.1 + 0.2 ne vaut pas exactement 0.3).
*/
import { describe, it, expect } from "vitest";
import {
  creerRessort, allongement, positionDuBout, lireRegle, G_REEL,
  poids, forceDuRessort, sommeDesForces, masseEquivalente,
  allongementEnSurcharge, LIMITE_ELASTIQUE
} from "./ressort.js";
import { lireReponseAvecUnite, enEcritureGiac, uniteEnEcritureGiac } from "./giac.js";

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

// Rappel de la convention de signe (voir ressort.js) : positif = vers le bas, négatif = vers le haut.
describe("les forces sur les masses suspendues (scène 2)", () => {
  const ressort = creerRessort();
  // La position de repos avec deux masses de 100 g : là où les masses pendent immobiles.
  const repos = positionDuBout(ressort, 200);

  it("le poids tire vers le bas : 100 g pèsent 0,981 N", () => {
    expect(poids(100)).toBeCloseTo(0.981, 9);
    expect(poids(200)).toBeCloseTo(2 * poids(100), 9);
  });

  it("à vide, le ressort n'exerce aucune force", () => {
    expect(forceDuRessort(ressort, ressort.positionAVide)).toBeCloseTo(0, 9);
  });

  it("à la position de repos, les deux forces se compensent : leur somme est nulle", () => {
    for (const masse of [100, 200, 300, 400]) {
      const positionDeRepos = positionDuBout(ressort, masse);
      expect(sommeDesForces(ressort, masse, positionDeRepos)).toBeCloseTo(0, 9);
      // Le ressort tire vers le haut (négatif) autant que le poids tire vers le bas (positif).
      expect(forceDuRessort(ressort, positionDeRepos)).toBeCloseTo(-poids(masse), 9);
    }
  });

  it("masses tirées vers le bas : le ressort tire plus fort, la somme pointe vers le haut", () => {
    const plusBas = repos + 3;   // 3 cm sous la position de repos
    // Plus fort : la force du ressort est plus grande, en valeur, que le poids.
    expect(Math.abs(forceDuRessort(ressort, plusBas))).toBeGreaterThan(poids(200));
    // 20 N/m × 0,03 m = 0,6 N, vers le haut donc négatif.
    expect(sommeDesForces(ressort, 200, plusBas)).toBeCloseTo(-0.6, 9);
  });

  it("masses soulevées : le ressort tire TOUJOURS vers le haut, c'est la somme qui se retourne", () => {
    const plusHaut = repos - 3;  // 3 cm au-dessus de la position de repos
    // Le ressort est encore étiré : sa force reste négative (vers le haut), mais plus petite que le poids.
    expect(forceDuRessort(ressort, plusHaut)).toBeLessThan(0);
    expect(Math.abs(forceDuRessort(ressort, plusHaut))).toBeLessThan(poids(200));
    // La somme, elle, a changé de sens : 0,6 N vers le bas, donc positif.
    expect(sommeDesForces(ressort, 200, plusHaut)).toBeCloseTo(0.6, 9);
  });

  it("la somme ne dépend que de l'écart à la position de repos, pas de la masse suspendue", () => {
    const avecUneMasse = sommeDesForces(ressort, 100, positionDuBout(ressort, 100) + 2);
    const avecTroisMasses = sommeDesForces(ressort, 300, positionDuBout(ressort, 300) + 2);
    expect(avecUneMasse).toBeCloseTo(avecTroisMasses, 9);
    expect(avecUneMasse).toBeCloseTo(-0.4, 9);
  });

  it("la masse équivalente retrouve la masse qui donne cette position", () => {
    expect(masseEquivalente(ressort, positionDuBout(ressort, 300))).toBeCloseTo(300, 9);
    expect(masseEquivalente(ressort, ressort.positionAVide)).toBeCloseTo(0, 9);
  });
});

describe("la surcharge du ressort (scène 4)", () => {
  const ressort = creerRessort();

  it("ne change rien aux mesures de la scène 1", () => {
    for (const masse of [0, 100, 200, 300, 400]) {
      expect(allongementEnSurcharge(ressort, masse)).toBe(allongement(ressort, masse));
    }
    expect(LIMITE_ELASTIQUE).toBeGreaterThan(400);
  });

  it("au-delà de la limite, le ressort s'allonge plus que la loi ne le prévoit", () => {
    for (const masse of [500, 600, 700]) {
      expect(allongementEnSurcharge(ressort, masse)).toBeGreaterThan(allongement(ressort, masse));
    }
  });

  it("l'écart à la loi grandit avec la charge", () => {
    const ecart = (masse) => allongementEnSurcharge(ressort, masse) - allongement(ressort, masse);
    expect(ecart(600)).toBeGreaterThan(ecart(500));
    expect(ecart(700)).toBeGreaterThan(ecart(600));
    // Avec 500 g : 80 g de dépassement, soit 0,00025 × 80 × 80 = 1,6 cm de supplément.
    expect(ecart(500)).toBeCloseTo(1.6, 9);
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

  it("met une unité composée entre parenthèses", () => {
    expect(uniteEnEcritureGiac("cm")).toBe("_cm");
    expect(uniteEnEcritureGiac("N/kg")).toBe("_(N/kg)");
    expect(enEcritureGiac({ nombre: 10, unite: "N/kg", decimales: 0 })).toBe("10_(N/kg)");
    expect(enEcritureGiac({ nombre: 9.81, unite: "N/kg", decimales: 2 })).toBe("9.81_(N/kg)");
  });

  it("lit une réponse dont l'unité est composée", () => {
    expect(lireReponseAvecUnite("20.4081632653_(N/m)")).toEqual({ nombre: 20.4081632653, unite: "N/m" });
    expect(lireReponseAvecUnite("1.0_N")).toEqual({ nombre: 1, unite: "N" });
  });
});
