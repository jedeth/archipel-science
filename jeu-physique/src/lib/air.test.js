/*
  TESTS DE L'AIR QUI PORTE LE SON
  ===============================
  Ces tests vérifient les calculs de air.js sur des cas dont on connaît la réponse.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO, GAMMA,
  celeriteDeNewton, celeriteDeLaplace, masseVolumiqueDeLAir, celeriteDuSon,
  pressionApresCompression, temperatureApresCompressionRapide, airRestant, dureeDuTrajet, distanceDeLEcho
} from "./air.js";

describe("la vitesse du son", () => {
  it("le calcul de Newton, pour de l'air à 0 °C : 280 m/s", () => {
    expect(celeriteDeNewton(PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO)).toBeCloseTo(279.9, 1);
  });
  it("le calcul réparé par Laplace, à 0 °C : 331,2 m/s", () => {
    expect(celeriteDeLaplace(PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO)).toBeCloseTo(331.2, 1);
  });
  it("Laplace, c'est Newton multiplié par la racine de 1,4", () => {
    const newton = celeriteDeNewton(PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO);
    expect(celeriteDeLaplace(PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO)).toBeCloseTo(newton * Math.sqrt(GAMMA), 9);
  });
  it("quatre fois plus de pression pour la même masse volumique : deux fois plus vite (la racine)", () => {
    expect(celeriteDeNewton(4 * PRESSION_NORMALE, 1.2)).toBeCloseTo(2 * celeriteDeNewton(PRESSION_NORMALE, 1.2), 9);
  });
});

describe("l'air et la température", () => {
  it("à 0 °C, un mètre cube d'air pèse 1,293 kg", () => {
    expect(masseVolumiqueDeLAir(0)).toBeCloseTo(1.293, 9);
  });
  it("à 15,9 °C, il pèse 1,222 kg : l'air chaud est plus léger", () => {
    expect(masseVolumiqueDeLAir(15.9)).toBeCloseTo(1.222, 3);
  });
  it("à 15,9 °C, le son va à 340,7 m/s", () => {
    expect(celeriteDuSon(15.9)).toBeCloseTo(340.7, 1);
  });
  it("le son va plus vite dans l'air chaud", () => {
    expect(celeriteDuSon(30)).toBeGreaterThan(celeriteDuSon(0));
  });
});

describe("le piston", () => {
  it("enfoncé lentement d'un dixième : la pression est multipliée par 1 ÷ 0,9", () => {
    expect(pressionApresCompression(0.1, false)).toBeCloseTo(1.1111, 4);
  });
  it("enfoncé vite d'un dixième : la pression monte davantage", () => {
    expect(pressionApresCompression(0.1, true)).toBeCloseTo(1.1589, 4);
  });
  it("pour un petit enfoncement, la hausse rapide vaut 1,4 fois la hausse lente", () => {
    const lente = pressionApresCompression(0.001, false) - 1;
    const rapide = pressionApresCompression(0.001, true) - 1;
    expect(rapide / lente).toBeCloseTo(GAMMA, 2);
  });
  it("comprimé vite d'un dixième, de l'air à 20 °C monte à 32,6 °C", () => {
    expect(temperatureApresCompressionRapide(20, 0.1)).toBeCloseTo(32.6, 1);
  });
  it("sans enfoncement, rien ne change", () => {
    expect(pressionApresCompression(0, true)).toBe(1);
    expect(temperatureApresCompressionRapide(20, 0)).toBeCloseTo(20, 9);
  });
});

describe("la pompe, les trajets", () => {
  it("la moitié de l'air à chaque coup : 1 ; 0,5 ; 0,25 ; 0,125 ; 0,0625", () => {
    expect([0, 1, 2, 3, 4].map((coups) => airRestant(coups, 0.5))).toEqual([1, 0.5, 0.25, 0.125, 0.0625]);
  });
  it("18 612 m à 340,9 m/s : 54,6 s", () => {
    expect(dureeDuTrajet(18612, 340.9)).toBeCloseTo(54.6, 1);
  });
  it("un écho qui revient après 2 s : l'obstacle est à 340 m, pas à 680", () => {
    expect(distanceDeLEcho(2, 340)).toBe(340);
  });
});
