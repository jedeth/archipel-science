// Les tests de la vue en volume de l'épisode M4 (src/episodes/m4/volume.js).
import { describe, it, expect } from "vitest";
import {
  MUR, VUES, AZIMUT_MIN, AZIMUT_MAX,
  versLaScene, borner, cibleDeLaCamera, placeDeLaCamera, rayonPourCadrer, approcher
} from "./volume.js";

describe("le repère de la scène", () => {
  it("ce qui va vers le mur devient X, la hauteur reste Y, la droite du mur devient Z", () => {
    expect(versLaScene({ x: 0.3, y: 1.2, z: 1 })).toEqual([1, 1.2, 0.3]);
  });

  it("la caméra regarde à mi-chemin de la lampe et du mur, à mi-hauteur du mur", () => {
    expect(cibleDeLaCamera(1)).toEqual([0.5, (MUR.bas + MUR.haut) / 2, 0]);
    expect(cibleDeLaCamera(1.2)[0]).toBeCloseTo(0.6, 9);
  });
});

describe("la place de la caméra", () => {
  const cible = [0.5, 1.6, 0];

  it("de profil : sur le côté, à la hauteur de la cible", () => {
    const [x, y, z] = placeDeLaCamera(VUES.profil.azimut, VUES.profil.elevation, 9, cible);
    expect(x).toBeCloseTo(0.5, 9);
    expect(y).toBeCloseTo(1.6, 9);
    expect(z).toBeCloseTo(9, 9);
  });

  it("de face : derrière la lampe, dans l'axe du mur", () => {
    const [x, y, z] = placeDeLaCamera(VUES.face.azimut, VUES.face.elevation, 9, cible);
    expect(x).toBeCloseTo(0.5 - 9, 9);      // du côté de la lampe, loin du mur
    expect(y).toBeCloseTo(1.6, 9);
    expect(z).toBeCloseTo(0, 9);
  });

  it("de trois quarts : du côté de la lampe, sur le côté, et au-dessus", () => {
    const [x, y, z] = placeDeLaCamera(VUES.troisQuarts.azimut, VUES.troisQuarts.elevation, 9, cible);
    expect(x).toBeLessThan(0.5);
    expect(z).toBeGreaterThan(0);
    expect(y).toBeGreaterThan(1.6);
  });

  it("elle reste toujours au bout de son bras", () => {
    for (const azimut of [-125, -90, -52, 0, 20]) {
      const [x, y, z] = placeDeLaCamera(azimut, 16, 9, cible);
      expect(Math.hypot(x - cible[0], y - cible[1], z - cible[2])).toBeCloseTo(9, 9);
    }
  });
});

describe("les limites", () => {
  it("l'azimut ne sort pas de ses bornes : la caméra ne passe pas derrière le mur", () => {
    expect(borner(-300)).toBe(AZIMUT_MIN);
    expect(borner(90)).toBe(AZIMUT_MAX);
    expect(borner(-52)).toBe(-52);
  });

  it("les trois vues toutes prêtes sont dans les bornes", () => {
    for (const vue of Object.values(VUES)) {
      expect(borner(vue.azimut)).toBe(vue.azimut);
    }
  });
});

describe("le cadrage", () => {
  it("la caméra recule assez pour voir toute la hauteur du mur", () => {
    const rayon = rayonPourCadrer(34, 340 / 300);
    const hauteurVue = 2 * rayon * Math.tan((34 / 2) * (Math.PI / 180));
    expect(hauteurVue).toBeGreaterThanOrEqual(MUR.haut - MUR.bas);
  });

  it("elle recule davantage quand l'image est étroite", () => {
    expect(rayonPourCadrer(34, 0.4)).toBeGreaterThan(rayonPourCadrer(34, 1.13));
  });
});

describe("approcher", () => {
  it("fait une part du chemin restant", () => {
    expect(approcher(0, 100, 0.18)).toBeCloseTo(18, 9);
    expect(approcher(-52, -52, 0.18)).toBe(-52);
    expect(approcher(10, 20, 1)).toBe(20);
  });
});
