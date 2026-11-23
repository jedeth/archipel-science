/*
  LES TESTS DU GRAPHIQUE
  ======================
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  bornesDesPoints, pasRond, graduations, decimalesDuPas, fabriquerLEchelle, pente, dansLeCadre,
} from "./graphique.js";

describe("les bornes d'un nuage de points", () => {
  it("donnent le plus petit et le plus grand x, et y", () => {
    const points = [{ x: 0, y: 5 }, { x: 0.05, y: 4.75 }, { x: 0.5, y: -5 }];
    expect(bornesDesPoints(points)).toEqual({ xMin: 0, xMax: 0.5, yMin: -5, yMax: 5 });
  });

  it("ignorent les points qui ne sont pas de vrais nombres", () => {
    const points = [{ x: 0, y: 1 }, { x: 1, y: Infinity }, { x: 2, y: NaN }, { x: 3, y: 2 }];
    expect(bornesDesPoints(points)).toEqual({ xMin: 0, xMax: 3, yMin: 1, yMax: 2 });
  });

  it("rendent null quand il n'y a aucun point", () => {
    expect(bornesDesPoints([])).toBe(null);
  });
});

describe("les graduations rondes", () => {
  it("le pas est 1, 2 ou 5 fois une puissance de dix", () => {
    expect(pasRond(1, 5)).toBeCloseTo(0.2, 12);
    expect(pasRond(12, 5)).toBe(2);
    expect(pasRond(2.1, 5)).toBeCloseTo(0.5, 12);
    expect(pasRond(80, 5)).toBe(20);
    expect(pasRond(0, 5)).toBe(1);
  });

  it("l'axe du temps de la station A1 : de 0 à 1 s, tous les 0,2 s", () => {
    expect(graduations(0, 1)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  it("l'axe des positions : de −6 à 6 cm, tous les 2 cm", () => {
    expect(graduations(-6, 6)).toEqual([-6, -4, -2, 0, 2, 4, 6]);
  });

  it("ne sortent pas des bornes", () => {
    const liste = graduations(-5.3, 4.9);
    expect(liste[0]).toBeGreaterThanOrEqual(-5.3);
    expect(liste[liste.length - 1]).toBeLessThanOrEqual(4.9);
  });

  it("un axe sans étendue n'a qu'une graduation", () => {
    expect(graduations(3, 3)).toEqual([3]);
  });

  it("le nombre de décimales suit le pas", () => {
    expect(decimalesDuPas(2)).toBe(0);
    expect(decimalesDuPas(0.2)).toBe(1);
    expect(decimalesDuPas(0.05)).toBe(2);
  });
});

describe("l'échelle", () => {
  it("place le minimum au début et le maximum à la fin", () => {
    const enX = fabriquerLEchelle(0, 1, 40, 340);
    expect(enX(0)).toBe(40);
    expect(enX(1)).toBe(340);
    expect(enX(0.5)).toBe(190);
  });

  it("sait monter : pour l'axe vertical, le début est en bas", () => {
    const enY = fabriquerLEchelle(-6, 6, 160, 10);
    expect(enY(-6)).toBe(160);
    expect(enY(6)).toBe(10);
    expect(enY(0)).toBe(85);
  });

  it("ne divise pas par zéro quand le minimum égale le maximum", () => {
    expect(Number.isFinite(fabriquerLEchelle(2, 2, 0, 100)(2))).toBe(true);
  });
});

describe("la pente d'un segment", () => {
  it("entre les images 0 et 1 du film, elle vaut la vitesse : −5 cm/s", () => {
    expect(pente({ x: 0, y: 5 }, { x: 0.05, y: 4.75 })).toBeCloseTo(-5, 10);
  });

  it("n'existe pas pour un segment vertical", () => {
    expect(pente({ x: 1, y: 0 }, { x: 1, y: 3 })).toBe(null);
  });
});

describe("le cadre", () => {
  const cadre = { xMin: 0, xMax: 1, yMin: -6, yMax: 6 };
  it("contient les points du film, pas ceux d'une règle qui s'emballe", () => {
    expect(dansLeCadre({ x: 0.5, y: -5 }, cadre)).toBe(true);
    expect(dansLeCadre({ x: 0.7, y: 16 }, cadre)).toBe(false);
    expect(dansLeCadre({ x: 0.5, y: NaN }, cadre)).toBe(false);
  });
});
