/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE 1
  ======================================
  Ils vérifient deux choses qui ne se voient pas à l'écran mais dont la scène 2 dépend.
*/
import { describe, it, expect } from "vitest";
import {
  MASSE_MARQUEE, NOMBRE_DE_MASSES, MASSES_SCENE_2, carnetSimule, pointsDuCarnet
} from "./donnees.js";
import { creerRessort, positionDuBout } from "../../lib/ressort.js";

describe("le carnet simulé, raccourci de développement", () => {
  it("rend les points que donne la scène 1 jouée sans erreur", () => {
    // Ce sont les quatre lignes du carnet de la scène 1 : masse en grammes, allongement en cm.
    expect(pointsDuCarnet(carnetSimule().mesures)).toEqual([
      { x: 100, y: 4.9 },
      { x: 200, y: 9.8 },
      { x: 300, y: 14.7 },
      { x: 400, y: 19.6 }
    ]);
  });

  it("donne les forces et le nombre k de la scène 3, avec g = 10 N/kg", () => {
    const carnet = carnetSimule();
    expect(carnet.forces.map((f) => f.nombre)).toEqual([1, 2, 3, 4]);
    // k est la pente de la droite, entre le premier et le dernier point :
    // (4 N − 1 N) divisé par (19,6 cm − 4,9 cm), soit 3 N pour 0,147 m : 20,4 N/m.
    expect(carnet.k.nombre).toBe(20.4);
    expect(carnet.k.unite).toBe("N/m");
    // k est une valeur calculée : ses parents sont les deux forces et les deux allongements.
    expect(carnet.k.origine).toBe("calculee");
    expect(carnet.k.parents.map((p) => p.symbole)).toEqual(["F_4", "F_1", "x_4", "x_1"]);
  });
});

describe("les réglages de la scène 2", () => {
  it("laissent autant de place pour tirer les masses que pour les soulever", () => {
    const ressort = creerRessort();
    const repos = positionDuBout(ressort, MASSES_SCENE_2 * MASSE_MARQUEE);
    // Vers le haut, on s'arrête à la position à vide ; vers le bas, à la position
    // mesurée dans la scène 1 avec toutes les masses.
    const placeVersLeHaut = repos - ressort.positionAVide;
    const placeVersLeBas = positionDuBout(ressort, NOMBRE_DE_MASSES * MASSE_MARQUEE) - repos;
    expect(placeVersLeBas).toBeCloseTo(placeVersLeHaut, 9);
  });
});
