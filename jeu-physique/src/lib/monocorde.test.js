/*
  TESTS DU MONOCORDE
  ==================
  Chaque test pose une petite question au fichier monocorde.js et vérifie sa réponse.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  frequence, longueurPour, vitesseDeLaCorde, tensionPour,
  formePincee, formeSimple, partDeLaForme, sommeDesFormes, courbe, ecartAuTriangle
} from "./monocorde.js";

// La corde de l'épisode : 65 cm à vide, 110 Hz. Une secousse y court donc à 143 m/s.
const VITESSE = 143;

describe("la loi des cordes", () => {
  it("la corde de 65 cm sonne à 110 Hz quand la secousse court à 143 m/s", () => {
    expect(frequence(0.65, VITESSE)).toBeCloseTo(110, 9);
    expect(vitesseDeLaCorde(0.65, 110)).toBeCloseTo(VITESSE, 9);
  });

  it("moitié de corde : la fréquence double (l'octave)", () => {
    expect(frequence(0.325, VITESSE)).toBeCloseTo(220, 9);
  });

  it("deux tiers de corde : la fréquence est multipliée par 3/2 (la quinte) ; trois quarts : par 4/3 (la quarte)", () => {
    expect(frequence((0.65 * 2) / 3, VITESSE)).toBeCloseTo(165, 9);
    expect(frequence(0.65 * 0.75, VITESSE)).toBeCloseTo(146.667, 3);
  });

  it("la fréquence multipliée par la longueur est toujours la même : la moitié de la vitesse", () => {
    for (const longueur of [0.65, 0.5, 0.4, 0.2]) {
      expect(frequence(longueur, VITESSE) * longueur).toBeCloseTo(VITESSE / 2, 9);
    }
  });

  it("la formule se lit dans l'autre sens : pour 165 Hz, il faut 43,3 cm", () => {
    expect(longueurPour(165, VITESSE)).toBeCloseTo(0.4333, 4);
    expect(longueurPour(220, VITESSE)).toBeCloseTo(0.325, 9);
    expect(frequence(longueurPour(187, VITESSE), VITESSE)).toBeCloseTo(187, 9);
  });

  it("la tension : (2 × L × f)² × la masse par mètre", () => {
    // 143 × 143 × 0,005 = 102,245 newtons.
    expect(tensionPour(110, 0.65, 0.005)).toBeCloseTo(102.245, 3);
    // Pour monter d'une octave sans raccourcir la corde, il faut quatre fois plus de tension.
    expect(tensionPour(220, 0.65, 0.005)).toBeCloseTo(4 * 102.245, 3);
  });
});

describe("la corde pincée", () => {
  it("le triangle vaut 0 aux deux bouts et 1 à l'endroit pincé", () => {
    expect(formePincee(0, 1 / 3)).toBe(0);
    expect(formePincee(1, 1 / 3)).toBe(0);
    expect(formePincee(1 / 3, 1 / 3)).toBeCloseTo(1, 12);
    expect(formePincee(2 / 3, 1 / 3)).toBeCloseTo(0.5, 12);
  });

  it("une forme simple est fixée aux deux bouts", () => {
    for (const numero of [1, 2, 5]) {
      expect(formeSimple(numero, 0)).toBeCloseTo(0, 12);
      expect(formeSimple(numero, 1)).toBeCloseTo(0, 12);
    }
    expect(formeSimple(1, 0.5)).toBeCloseTo(1, 12);          // un seul ventre, au milieu
    expect(formeSimple(2, 0.5)).toBeCloseTo(0, 12);          // deux ventres : le milieu ne bouge pas
  });

  it("corde pincée au tiers : les formes numéro 3, 6, 9 n'y sont pas", () => {
    for (const numero of [3, 6, 9]) {
      expect(partDeLaForme(numero, 1 / 3)).toBeCloseTo(0, 12);
    }
    expect(partDeLaForme(1, 1 / 3)).toBeGreaterThan(0.7);
  });

  it("les parts diminuent vite : la forme numéro 1 pèse bien plus que la numéro 5", () => {
    expect(Math.abs(partDeLaForme(5, 1 / 3))).toBeLessThan(Math.abs(partDeLaForme(1, 1 / 3)) / 10);
  });

  it("plus on ajoute de formes simples, plus la somme ressemble au triangle", () => {
    const une = ecartAuTriangle([1], 1 / 3);
    const quatre = ecartAuTriangle([1, 2, 4, 5], 1 / 3);
    const beaucoup = ecartAuTriangle(Array.from({ length: 60 }, (_, rang) => rang + 1), 1 / 3);
    expect(quatre).toBeLessThan(une);
    expect(beaucoup).toBeLessThan(quatre);
    expect(beaucoup).toBeLessThan(0.02);
  });

  it("la somme reste fixée aux deux bouts", () => {
    expect(sommeDesFormes([1, 2, 4, 5, 7], 0, 1 / 3)).toBeCloseTo(0, 12);
    expect(sommeDesFormes([1, 2, 4, 5, 7], 1, 1 / 3)).toBeCloseTo(0, 12);
  });

  it("une courbe va de 0 à 1, par pas réguliers", () => {
    const points = courbe((x) => 2 * x, 0.25);
    expect(points.map((point) => point.x)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(points[4].y).toBe(2);
  });
});
