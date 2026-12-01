/*
  TESTS DE « L'AIR QUI APPUIE » (pression.js)
  Les nombres attendus sont refaits à la main dans les commentaires.
*/
import { describe, it, expect } from "vitest";
import {
  PRESSION_NORMALE, PESANTEUR_NORMALE, aireDuDisque, forceDePression, masseQuiPeseAutant,
  pousseeDeLAirEnKilos, masseDEauDuVerreDroit, pressionEnHautDuVerreRetourne, hauteurDEauRetenue
} from "./pression.js";
import { PRESSION_NORMALE as PRESSION_DE_LA_VAGUE } from "./air.js";

describe("l'air qui appuie", () => {
  it("la pression normale est la même que dans la ligne de la vague", () => {
    expect(PRESSION_NORMALE).toBe(PRESSION_DE_LA_VAGUE);
    expect(PRESSION_NORMALE).toBe(101325);
  });
  it("l'aire d'un disque de 7 cm de diamètre : 38,48 cm²", () => {
    // π × 3,5 × 3,5 = 38,4845…
    expect(aireDuDisque(7)).toBeCloseTo(38.48, 2);
  });
  it("sur un centimètre carré, l'air appuie comme le poids d'un objet de 1,03 kg", () => {
    // 101 325 ÷ 10 000 = 10,1325 N ; ÷ 9,80665 = 1,0332 kg
    expect(pousseeDeLAirEnKilos(1)).toBeCloseTo(1.0332, 4);
  });
  it("sur un mètre carré : un peu plus de dix tonnes", () => {
    // 101 325 ÷ 9,80665 = 10 332,3 kg
    expect(masseQuiPeseAutant(forceDePression(PRESSION_NORMALE, 1))).toBeCloseTo(10332.3, 1);
  });
  it("sous l'ouverture du verre : comme le poids d'un objet de 39,8 kg", () => {
    // 38,4845 × 1,0332 = 39,76
    expect(pousseeDeLAirEnKilos(aireDuDisque(7))).toBeCloseTo(39.76, 2);
  });
  it("l'eau d'un verre droit de 7 cm de large et 10 cm de haut : 385 g", () => {
    expect(masseDEauDuVerreDroit(7, 10)).toBeCloseTo(384.8, 1);
  });
  it("l'air pousse cent fois plus fort que l'eau ne pèse, quel que soit le diamètre", () => {
    // Le rapport ne dépend que de la hauteur du verre : 10,33 m ÷ 0,10 m = 103,3.
    for (const diametre of [5, 7, 9]) {
      const rapport = (pousseeDeLAirEnKilos(aireDuDisque(diametre)) * 1000) / masseDEauDuVerreDroit(diametre, 10);
      expect(rapport).toBeCloseTo(103.3, 1);
    }
  });
  it("en haut du verre retourné de 10 cm, l'eau est encore pressée : l'air la retient", () => {
    // 101 325 − 1000 × 9,80665 × 0,10 = 100 344 Pa
    expect(pressionEnHautDuVerreRetourne(0.10)).toBeCloseTo(100344.3, 1);
    expect(pressionEnHautDuVerreRetourne(1)).toBeGreaterThan(0);
    expect(pressionEnHautDuVerreRetourne(10)).toBeGreaterThan(0);
    expect(pressionEnHautDuVerreRetourne(11)).toBeLessThan(0);
  });
  it("la plus haute colonne d'eau retenue : 10,33 m", () => {
    expect(hauteurDEauRetenue()).toBeCloseTo(10.33, 2);
    expect(pressionEnHautDuVerreRetourne(hauteurDEauRetenue())).toBeCloseTo(0, 6);
  });
  it("la pesanteur normale vaut 9,80665", () => {
    expect(PESANTEUR_NORMALE).toBe(9.80665);
  });
});
