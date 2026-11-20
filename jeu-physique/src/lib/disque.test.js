/*
  TESTS DU DISQUE ET DE SON OMBRE (épisode 4)
  ===========================================
  Ce que ces tests protègent : l'ombre du plot fait exactement ce que fait la masse au bout
  du ressort, à condition que le disque fasse un tour par aller-retour.
*/
import { describe, it, expect } from "vitest";
import {
  positionDuPlot, hauteurDeLOmbre, vitesseDuPlot, accelerationDuPlot, ombreDUneFleche,
  tournerLaMolette, reglerFinement, reglageFinPossible, plusGrandEcart, toursParcourus
} from "./disque.js";
import { creerOscillateur, periode, ecartALInstant } from "./oscillateur.js";

const R = 4;   // le rayon du disque, en cm : égal à l'amplitude de la masse

describe("le plot et son ombre", () => {
  it("part tout en bas du disque, comme la masse lâchée sous sa position de repos", () => {
    const p = positionDuPlot(R, 1, 0);
    expect(p.x).toBeCloseTo(0, 10);
    expect(p.y).toBeCloseTo(R, 10);
  });

  it("au quart de tour, l'ombre est à la hauteur de l'axe ; au demi-tour, tout en haut", () => {
    expect(hauteurDeLOmbre(R, 1, 0.25)).toBeCloseTo(0, 10);
    expect(hauteurDeLOmbre(R, 1, 0.5)).toBeCloseTo(-R, 10);
  });

  it("au sixième de tour, l'ombre est à mi-hauteur : le triangle équilatéral du défi", () => {
    expect(hauteurDeLOmbre(R, 1, 1 / 6)).toBeCloseTo(R / 2, 10);
  });

  it("la flèche vitesse est toujours tangente et de même longueur ; l'accélération vise l'axe", () => {
    for (const t of [0, 0.1, 0.37, 0.8]) {
      const p = positionDuPlot(R, 1, t);
      const v = vitesseDuPlot(R, 1, t);
      const a = accelerationDuPlot(R, 1, t);
      expect(p.x * v.x + p.y * v.y).toBeCloseTo(0, 8);                 // perpendiculaire au rayon
      expect(Math.hypot(v.x, v.y)).toBeCloseTo(2 * Math.PI * R, 8);      // un tour par seconde
      expect(a.x * p.y - a.y * p.x).toBeCloseTo(0, 6);                   // sur la droite plot-axe
      expect(a.x * p.x + a.y * p.y).toBeLessThan(0);                     // vers l'axe
    }
  });

  it("tout en haut, la flèche vitesse est couchée : son ombre est nulle", () => {
    expect(ombreDUneFleche(vitesseDuPlot(R, 1, 0.5))).toBeCloseTo(0, 8);
  });

  it("l'ombre de l'accélération est opposée à l'écart et proportionnelle à lui", () => {
    const k = Math.pow(2 * Math.PI, 2);
    for (const t of [0, 0.1, 0.2, 0.3]) {
      expect(ombreDUneFleche(accelerationDuPlot(R, 1, t))).toBeCloseTo(-k * hauteurDeLOmbre(R, 1, t), 6);
    }
  });
});

describe("l'ombre et la masse du ressort", () => {
  const masse = creerOscillateur({ raideur: 4, masseEnGrammes: 100 });
  const bonne = 1 / periode(masse);
  const ecartDeLaMasse = (t) => ecartALInstant(masse, R, t);

  it("la bonne vitesse est d'un peu plus d'un tour par seconde : 1,0066", () => {
    expect(bonne).toBeCloseTo(1.0066, 4);
  });

  it("à la bonne vitesse, l'ombre et la masse restent ensemble, cinq tours durant", () => {
    expect(plusGrandEcart(ecartDeLaMasse, R, bonne, 5)).toBeLessThan(1e-9);
  });

  it("à 1,00 tour par seconde, elles se séparent de quelques millimètres en cinq tours", () => {
    const ecart = plusGrandEcart(ecartDeLaMasse, R, 1.0, 5);
    expect(ecart).toBeGreaterThan(0.5);
    expect(ecart).toBeLessThan(1.5);
  });

  it("à 1,007, réglage fin, l'écart reste sous le millimètre en cinq tours", () => {
    expect(plusGrandEcart(ecartDeLaMasse, R, 1.007, 5)).toBeLessThan(0.1);
  });

  it("le disque fait cinq tours pendant que la masse fait cinq allers-retours", () => {
    expect(toursParcourus(bonne, 5 * periode(masse))).toBeCloseTo(5, 10);
  });
});

describe("la molette", () => {
  it("avance par crans de 0,05, bornés entre 0,50 et 1,50", () => {
    expect(tournerLaMolette(0.8, 1)).toBe(0.85);
    expect(tournerLaMolette(0.5, -1)).toBe(0.5);
    expect(tournerLaMolette(1.5, 1)).toBe(1.5);
    expect(tournerLaMolette(1.007, 1)).toBe(1.05);   // depuis un réglage fin : le cran voisin au-dessus
    expect(tournerLaMolette(1.007, -1)).toBe(1.0);   // et le cran voisin au-dessous
    expect(tournerLaMolette(1.0, -1)).toBe(0.95);
  });

  it("propose un réglage fin au millième, de 0,95 à 1,05 seulement", () => {
    expect(reglageFinPossible(1.0)).toBe(true);
    expect(reglageFinPossible(0.9)).toBe(false);
    expect(reglerFinement(1.0, 1)).toBe(1.001);
    expect(reglerFinement(1.05, 1)).toBe(1.05);
  });
});
