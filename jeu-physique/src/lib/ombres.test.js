/*
  TESTS DU MONDE DES OMBRES
  =========================
  Chaque test pose une petite question au fichier ombres.js et vérifie sa réponse. Les
  nombres attendus sont ceux du scénario (LIGNE-MESURE.md, section 4), calculés à part.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  enRadians, enDegres, angleDuSoleil, longueurDeLOmbre, ombreHorsDeLaBase, penteDeLaFace,
  auCentimetre, droiteParLesPoints
} from "./ombres.js";

// Les nombres de la grande pyramide, pour les tests : hauteur d'origine et demi-base.
const HAUTEUR = 146.6;
const DEMI_BASE = 115.15;

describe("les angles", () => {
  it("180 degrés font π radians, et le chemin inverse rend 180", () => {
    expect(enRadians(180)).toBeCloseTo(Math.PI, 10);
    expect(enDegres(Math.PI)).toBeCloseTo(180, 10);
  });

  it("un bâton aussi long que son ombre : le Soleil est à 45°", () => {
    expect(angleDuSoleil(2, 2)).toBeCloseTo(45, 10);
  });

  it("un bâton de 2 m et une ombre de 2,40 m : le Soleil est à un peu moins de 40°", () => {
    expect(angleDuSoleil(2, 2.4)).toBeCloseTo(39.81, 2);
  });

  it("une ombre nulle : le Soleil est juste au-dessus, à 90°", () => {
    expect(angleDuSoleil(2, 0)).toBe(90);
  });
});

describe("la longueur d'une ombre", () => {
  it("à 45°, l'ombre est aussi longue que l'objet", () => {
    expect(longueurDeLOmbre(2, 45)).toBeCloseTo(2, 10);
    expect(longueurDeLOmbre(HAUTEUR, 45)).toBeCloseTo(146.6, 10);
  });

  it("quand le Soleil descend, l'ombre s'allonge", () => {
    expect(longueurDeLOmbre(2, 30)).toBeGreaterThan(longueurDeLOmbre(2, 60));
  });

  it("deux objets, au même instant : l'ombre double quand la hauteur double", () => {
    expect(longueurDeLOmbre(4, 37)).toBeCloseTo(2 * longueurDeLOmbre(2, 37), 10);
  });
});

describe("l'ombre de la pyramide", () => {
  it("à 45°, il ne dépasse de la base que 31,45 m d'ombre", () => {
    expect(auCentimetre(ombreHorsDeLaBase(HAUTEUR, DEMI_BASE, 45))).toBe(31.45);
  });

  it("quand l'ombre du bâton de 2 m mesure 2,40 m, il dépasse 60,77 m", () => {
    const angle = angleDuSoleil(2, 2.4);
    expect(auCentimetre(ombreHorsDeLaBase(HAUTEUR, DEMI_BASE, angle))).toBe(60.77);
  });

  it("la face monte à un peu moins de 52° ; au-dessus, la pyramide garde son ombre sous elle", () => {
    expect(penteDeLaFace(HAUTEUR, DEMI_BASE)).toBeCloseTo(51.85, 2);
    expect(ombreHorsDeLaBase(HAUTEUR, DEMI_BASE, 60)).toBe(0);
    expect(ombreHorsDeLaBase(HAUTEUR, DEMI_BASE, 50)).toBeGreaterThan(0);
  });
});

describe("arrondir au centimètre", () => {
  it("enlève la poussière des calculs de l'ordinateur", () => {
    expect(auCentimetre(60.770000000000004)).toBe(60.77);
    expect(auCentimetre(0.1 + 0.2)).toBe(0.3);
  });
});

describe("la droite qui passe par des points", () => {
  it("trois ombres comptées depuis le pied : la droite coupe l'axe à −115,15", () => {
    // Pour une ombre du bâton x, l'ombre visible vaut 73,3 × x − 115,15.
    const points = [1.6, 2, 2.4].map((x) => ({ x: x, y: 73.3 * x - 115.15 }));
    const droite = droiteParLesPoints(points);
    expect(droite.pente).toBeCloseTo(73.3, 6);
    expect(droite.ordonnee).toBeCloseTo(-115.15, 6);
  });

  it("trois ombres entières : la droite passe par zéro", () => {
    const points = [1.6, 2, 2.4].map((x) => ({ x: x, y: 73.3 * x }));
    const droite = droiteParLesPoints(points);
    expect(droite.pente).toBeCloseTo(73.3, 6);
    expect(droite.ordonnee).toBeCloseTo(0, 6);
  });

  it("un seul point, ou des points à la même abscisse, ne donnent pas de droite", () => {
    expect(droiteParLesPoints([{ x: 1, y: 2 }])).toBe(null);
    expect(droiteParLesPoints([{ x: 1, y: 2 }, { x: 1, y: 5 }])).toBe(null);
  });
});
