/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE 1
  ======================================
  Ils vérifient deux choses qui ne se voient pas à l'écran mais dont la scène 2 dépend.
*/
import { describe, it, expect } from "vitest";
import {
  MASSE_MARQUEE, NOMBRE_DE_MASSES, MASSES_SCENE_2, pointsSimulesDeLaScene1
} from "./donnees.js";
import { creerRessort, positionDuBout } from "../../lib/ressort.js";

describe("le raccourci de développement vers la scène 2", () => {
  it("rend les points que donne la scène 1 jouée sans erreur", () => {
    // Ce sont les quatre lignes du carnet de la scène 1 : masse en grammes, allongement en cm.
    expect(pointsSimulesDeLaScene1()).toEqual([
      { x: 100, y: 4.9 },
      { x: 200, y: 9.8 },
      { x: 300, y: 14.7 },
      { x: 400, y: 19.6 }
    ]);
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
