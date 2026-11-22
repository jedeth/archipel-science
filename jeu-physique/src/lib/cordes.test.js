/*
  TESTS DE LA TABLE DES CORDES
  ============================
  Chaque test pose une petite question au fichier cordes.js et vérifie sa réponse.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  enRadians, sinus, cosinus, tangente, demiCorde, corde, distanceAuCentre, tableDesCordes, rayonPourUnTour,
  pointDuCercle, angleDuDoigt, auPas, hauteurAuDessusDesYeux, angleDeVisee, enBaseSoixante
} from "./cordes.js";

// Le rayon de la table reconstituée d'Hipparque.
const R = 3438;

describe("les trois rapports", () => {
  it("un demi-tour vaut π radians", () => {
    expect(enRadians(180)).toBeCloseTo(Math.PI, 12);
  });

  it("à 30°, le côté d'en face vaut la moitié du grand côté", () => {
    expect(sinus(30)).toBeCloseTo(0.5, 12);
  });

  it("dans le triangle 3, 4, 5, les trois rapports sont 3/5, 4/5 et 3/4", () => {
    const angle = angleDeVisee(4, 3);           // l'angle en face du côté 3
    expect(sinus(angle)).toBeCloseTo(3 / 5, 12);
    expect(cosinus(angle)).toBeCloseTo(4 / 5, 12);
    expect(tangente(angle)).toBeCloseTo(3 / 4, 12);
  });

  it("le carré du premier rapport plus le carré du deuxième fait toujours 1 (le théorème de M1)", () => {
    for (const angle of [10, 35, 60, 82.5]) {
      expect(sinus(angle) ** 2 + cosinus(angle) ** 2).toBeCloseTo(1, 12);
    }
  });
});

describe("la corde", () => {
  it("la corde de 60° est égale au rayon : le triangle a trois côtés égaux", () => {
    expect(corde(60, R)).toBeCloseTo(R, 9);
  });

  it("la corde de 180° est le diamètre", () => {
    expect(corde(180, R)).toBeCloseTo(2 * R, 9);
  });

  it("les nombres du scénario : 449,7 ; 897,5 ; 1779,6 ; 2631,3 ; 4862,1 ; 5954,8", () => {
    expect(corde(7.5, R)).toBeCloseTo(449.7, 1);
    expect(corde(15, R)).toBeCloseTo(897.5, 1);
    expect(corde(30, R)).toBeCloseTo(1779.6, 1);
    expect(corde(45, R)).toBeCloseTo(2631.3, 1);
    expect(corde(90, R)).toBeCloseTo(4862.1, 1);
    expect(corde(120, R)).toBeCloseTo(5954.8, 1);
  });

  it("quand l'angle double, la corde ne double pas : elle fait moins", () => {
    expect(corde(60, R)).toBeLessThan(2 * corde(30, R));
    expect(corde(120, R)).toBeLessThan(2 * corde(60, R));
    expect(2 * corde(60, R)).toBeCloseTo(6876, 6);       // le double de la corde de 60°
  });

  it("la demi-corde, la distance au centre et le rayon forment un triangle à angle droit", () => {
    for (const angle of [30, 75, 120, 165]) {
      expect(demiCorde(angle, R) ** 2 + distanceAuCentre(angle, R) ** 2).toBeCloseTo(R * R, 6);
    }
  });

  it("la corde d'un angle et celle de son supplément forment un angle droit dans le demi-cercle", () => {
    for (const angle of [30, 67.5, 120]) {
      expect(corde(angle, R) ** 2 + corde(180 - angle, R) ** 2).toBeCloseTo((2 * R) ** 2, 4);
    }
  });

  it("le rapport demi-corde ÷ rayon ne dépend pas de la taille du cercle", () => {
    expect(demiCorde(70, 3438) / 3438).toBeCloseTo(demiCorde(70, 60) / 60, 12);
  });
});

describe("la table", () => {
  it("tous les 7,5°, la table a 24 lignes, de 7,5° à 180°", () => {
    const table = tableDesCordes(R, 7.5);
    expect(table.length).toBe(24);
    expect(table[0].angle).toBe(7.5);
    expect(table[23].angle).toBe(180);
    expect(table[7].angle).toBe(60);
    expect(table[7].corde).toBeCloseTo(R, 9);
  });

  it("les cordes de la table grandissent avec l'angle, de moins en moins vite", () => {
    const table = tableDesCordes(R, 7.5);
    for (let rang = 2; rang < table.length; rang++) {
      const pasPrecedent = table[rang - 1].corde - table[rang - 2].corde;
      const pas = table[rang].corde - table[rang - 1].corde;
      expect(pas).toBeGreaterThan(0);
      expect(pas).toBeLessThan(pasPrecedent);
    }
  });

  it("un cercle dont le tour mesure 21 600 minutes a un rayon de 3438 minutes, à très peu près", () => {
    expect(rayonPourUnTour(360 * 60)).toBeCloseTo(3437.75, 2);
    expect(Math.round(rayonPourUnTour(360 * 60))).toBe(3438);
  });
});

describe("le dessin du cercle", () => {
  const centre = { x: 170, y: 150 };

  it("à 0°, le point est à droite ; à 90°, en haut ; à 180°, à gauche", () => {
    expect(pointDuCercle(0, centre, 120)).toEqual({ x: 290, y: 150 });
    expect(pointDuCercle(90, centre, 120).y).toBeCloseTo(30, 9);
    expect(pointDuCercle(180, centre, 120).x).toBeCloseTo(50, 9);
  });

  it("le doigt posé sur un point du cercle redonne son angle", () => {
    for (const angle of [15, 60, 127.5]) {
      expect(angleDuDoigt(pointDuCercle(angle, centre, 120), centre)).toBeCloseTo(angle, 9);
    }
  });

  it("sous le diamètre, l'angle reste à 0° ou à 180°", () => {
    expect(angleDuDoigt({ x: 250, y: 200 }, centre)).toBe(0);
    expect(angleDuDoigt({ x: 90, y: 200 }, centre)).toBe(180);
  });

  it("l'angle s'arrondit au pas de la table", () => {
    expect(auPas(31, 7.5)).toBe(30);
    expect(auPas(34, 7.5)).toBe(37.5);
    expect(auPas(63.2, 1)).toBe(63);
  });
});

describe("viser un arbre", () => {
  it("le défi du scénario : à 20 m, vu sous 35°, la cime est à 14,0 m au-dessus des yeux", () => {
    expect(hauteurAuDessusDesYeux(20, 35)).toBeCloseTo(14.0042, 4);
  });

  it("un degré de plus sur l'angle ajoute 0,53 m à la hauteur", () => {
    expect(hauteurAuDessusDesYeux(20, 36) - hauteurAuDessusDesYeux(20, 35)).toBeCloseTo(0.53, 2);
  });

  it("viser puis calculer redonne la hauteur de départ", () => {
    expect(hauteurAuDessusDesYeux(20, angleDeVisee(20, 14))).toBeCloseTo(14, 9);
    expect(angleDeVisee(20, 14)).toBeCloseTo(34.99, 2);
  });
});

describe("la base soixante", () => {
  it("60 × √2 s'écrit 84 ; 51 ; 10 : les chiffres de la tablette de l'épisode M1", () => {
    expect(enBaseSoixante(60 * Math.sqrt(2))).toEqual([84, 51, 10]);
    // La tablette YBC 7289 porte 1 ; 24 ; 51 ; 10 : soixante fois ce nombre, c'est 84 ; 51 ; 10.
    expect(enBaseSoixante(60 * (1 + 24 / 60 + 51 / 3600 + 10 / 216000))).toEqual([84, 51, 10]);
  });

  it("un nombre entier n'a ni soixantièmes ni secondes", () => {
    expect(enBaseSoixante(60)).toEqual([60, 0, 0]);
  });
});
