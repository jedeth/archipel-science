/*
  TESTS DES MODÈLES MOLÉCULAIRES
  ==============================
  On vérifie la géométrie : le nombre de trous, leur longueur, et les angles entre eux.
*/
import { describe, it, expect } from "vitest";
import { ELEMENTS, ANGLE_DE_L_EAU, directionsDesTrous, angleEntre, estComplete } from "./molecules.js";

describe("les trous des atomes", () => {
  it("chaque atome a autant de directions que de trous", () => {
    for (const element of ["H", "O", "C"]) {
      expect(directionsDesTrous(element).length).toBe(ELEMENTS[element].trous);
    }
  });

  it("chaque direction a pour longueur 1", () => {
    for (const element of ["H", "O", "C"]) {
      for (const d of directionsDesTrous(element)) {
        expect(Math.hypot(d[0], d[1], d[2])).toBeCloseTo(1, 9);
      }
    }
  });

  it("les deux trous de l'oxygène sont écartés de 104,5 degrés", () => {
    const trous = directionsDesTrous("O");
    expect(angleEntre(trous[0], trous[1])).toBeCloseTo(ANGLE_DE_L_EAU, 6);
  });

  it("les quatre trous du carbone forment un tétraèdre : 109,47 degrés entre deux trous", () => {
    const trous = directionsDesTrous("C");
    for (let i = 0; i < trous.length; i = i + 1) {
      for (let j = i + 1; j < trous.length; j = j + 1) {
        expect(angleEntre(trous[i], trous[j])).toBeCloseTo(109.47, 2);
      }
    }
  });
});

describe("une molécule en construction", () => {
  it("est complète quand tous les trous sont occupés", () => {
    expect(estComplete([true, true])).toBe(true);
    expect(estComplete([true, false])).toBe(false);
    expect(estComplete([false, false, false, false])).toBe(false);
  });
});
