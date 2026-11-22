/*
  TESTS DE corde.js
  =================
  On vérifie les nombres de l'épisode V3 (LIGNE-ONDES.md, section 6) : la corde d'un mètre
  qui pèse un gramme, tendue par 10 N, donne 50 Hz ; sous 40 N, 100 Hz ; secouée à un bout,
  elle s'emballe à 50, 100 et 150 Hz.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  celerite, frequenceDuMode, longueurDOnde, tensionPour, cordePincee,
  ampleurDuPoint, cordeSecouee, hauteurDuVentre, fuseauxLesPlusProches
} from "./corde.js";

// La corde de l'épisode : 1 m, 1 g (soit 0,001 kg par mètre), tendue par 10 N.
const CORDE = { longueur: 1, tension: 10, masseParMetre: 0.001, qualite: 40 };

describe("corde : la célérité et les fréquences", () => {
  it("sous 10 N, une secousse va à 100 m/s ; sous 40 N, à 200 m/s", () => {
    expect(celerite(10, 0.001)).toBeCloseTo(100, 10);
    expect(celerite(40, 0.001)).toBeCloseTo(200, 10);
  });
  it("un fuseau : 50 Hz sous 10 N, 70,7 Hz sous 20 N, 100 Hz sous 40 N", () => {
    expect(frequenceDuMode(1, 1, 10, 0.001)).toBeCloseTo(50, 10);
    expect(frequenceDuMode(1, 1, 20, 0.001)).toBeCloseTo(70.71, 2);
    expect(frequenceDuMode(1, 1, 40, 0.001)).toBeCloseTo(100, 10);
  });
  it("la corde réduite de moitié sonne une octave plus haut : 100 Hz", () => {
    expect(frequenceDuMode(1, 0.5, 10, 0.001)).toBeCloseTo(100, 10);
  });
  it("deux, trois, quatre fuseaux : 100, 150, 200 Hz", () => {
    expect(frequenceDuMode(2, 1, 10, 0.001)).toBeCloseTo(100, 10);
    expect(frequenceDuMode(3, 1, 10, 0.001)).toBeCloseTo(150, 10);
    expect(frequenceDuMode(4, 1, 10, 0.001)).toBeCloseTo(200, 10);
  });
  it("la longueur d'onde vaut deux fuseaux, et longueur d'onde × fréquence = célérité", () => {
    expect(longueurDOnde(1, 1)).toBe(2);
    expect(longueurDOnde(2, 1)).toBe(1);
    expect(longueurDOnde(3, 1)).toBeCloseTo(0.667, 3);
    for (const numero of [1, 2, 3, 4]) {
      expect(longueurDOnde(numero, 1) * frequenceDuMode(numero, 1, 10, 0.001)).toBeCloseTo(100, 10);
    }
  });
  it("pour 100 Hz avec un seul fuseau, il faut 40 N : quatre fois la tension", () => {
    expect(tensionPour(100, 1, 1, 0.001)).toBeCloseTo(40, 10);
    expect(tensionPour(50, 1, 1, 0.001)).toBeCloseTo(10, 10);
  });
  it("la célérité de la corde est celle de la file de V2, les masses serrées", () => {
    // Une file : masses m tous les a, ressorts k tendus de a. Sa tension est k × a, sa masse
    // par mètre m ÷ a. Alors racine(F ÷ μ) = a × racine(k ÷ m).
    const a = 0.02, k = 4, m = 0.1;
    expect(celerite(k * a, m / a)).toBeCloseTo(a * Math.sqrt(k / m), 12);
  });
});

describe("corde : la corde pincée", () => {
  it("au lâcher, elle a la forme d'un triangle, de hauteur 1 à l'endroit pincé", () => {
    expect(cordePincee(0.5, 0, 0.5, 50, 60)).toBeCloseTo(1, 1);
    expect(cordePincee(0.25, 0, 0.5, 50, 60)).toBeCloseTo(0.5, 1);
    expect(cordePincee(0, 0, 0.5, 50)).toBeCloseTo(0, 10);
    expect(cordePincee(1, 0, 0.5, 50)).toBeCloseTo(0, 10);
  });
  it("elle retrouve sa forme après un cinquantième de seconde (50 Hz), et est à l'envers à mi-chemin", () => {
    const depart = cordePincee(0.3, 0, 0.5, 50);
    expect(cordePincee(0.3, 1 / 50, 0.5, 50)).toBeCloseTo(depart, 8);
    // Une corde pincée au milieu : une demi-période plus tard, la même forme, retournée.
    expect(cordePincee(0.3, 1 / 100, 0.5, 50)).toBeCloseTo(-depart, 8);
  });
});

describe("corde : la corde secouée à un bout", () => {
  it("le bout tenu par la main bouge comme la main ; le bout fixe ne bouge pas", () => {
    for (const cadence of [30, 50, 75, 100]) {
      expect(ampleurDuPoint(0, cadence, CORDE)).toBeCloseTo(1, 10);
      expect(ampleurDuPoint(1, cadence, CORDE)).toBeCloseTo(0, 10);
      // La main est à la hauteur sinus(phase).
      expect(cordeSecouee(0, 0.7, cadence, CORDE)).toBeCloseTo(Math.sin(0.7), 10);
    }
  });
  it("elle s'emballe à 50, 100 et 150 Hz : le ventre vaut 25, 13 et 8 fois le geste de la main", () => {
    expect(hauteurDuVentre(50, CORDE)).toBeCloseTo(25.5, 0);
    expect(hauteurDuVentre(100, CORDE)).toBeCloseTo(12.7, 0);
    expect(hauteurDuVentre(150, CORDE)).toBeCloseTo(8.5, 0);
    expect(hauteurDuVentre(200, CORDE)).toBeCloseTo(6.4, 0);
  });
  it("entre ces cadences, presque rien : le ventre dépasse à peine le geste de la main", () => {
    for (const cadence of [25, 75, 125, 175]) {
      expect(hauteurDuVentre(cadence, CORDE)).toBeLessThan(1.5);
    }
  });
  it("à 1 Hz de la bonne cadence, la corde répond encore, mais deux fois moins", () => {
    const juste = hauteurDuVentre(50, CORDE);
    const aCote = hauteurDuVentre(51, CORDE);
    expect(aCote).toBeGreaterThan(8);
    expect(aCote).toBeLessThan(juste / 1.5);
  });
  it("à 100 Hz, le milieu de la corde est un nœud : il ne bouge presque pas", () => {
    expect(ampleurDuPoint(0.5, 100, CORDE)).toBeLessThan(0.6);
    expect(ampleurDuPoint(0.25, 100, CORDE)).toBeGreaterThan(10);
    expect(ampleurDuPoint(0.75, 100, CORDE)).toBeGreaterThan(10);
  });
  it("le nombre de fuseaux : 1 à 50 Hz, 2 à 100 Hz, 3 à 150 Hz", () => {
    expect(fuseauxLesPlusProches(50, CORDE)).toBe(1);
    expect(fuseauxLesPlusProches(100, CORDE)).toBe(2);
    expect(fuseauxLesPlusProches(152, CORDE)).toBe(3);
    expect(fuseauxLesPlusProches(10, CORDE)).toBe(0);
  });
});
