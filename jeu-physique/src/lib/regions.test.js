/*
  TESTS DES RÉGIONS D'UN DISQUE
  =============================
  Chaque test pose une petite question au fichier regions.js et vérifie sa réponse.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  pointsSurLeCercle, toutesLesCordes, coteDe, signature, polygoneDuDisque, couper, aire, milieuDe,
  regionDe, toutesLesRegions, combinaisons, regionsPrevues
} from "./regions.js";

const CENTRE = { x: 0, y: 0 };
const RAYON = 150;
// Les six emplacements de l'épisode (donnees.js) : aucun groupe de trois cordes ne s'y croise au même endroit.
const ANGLES = [47, 93, 152, 209, 269, 322];

// Compte les régions quand on relie les « nombre » premiers points.
function compter(angles, nombre) {
  const points = pointsSurLeCercle(angles.slice(0, nombre), CENTRE, RAYON);
  return toutesLesRegions(toutesLesCordes(points), polygoneDuDisque(CENTRE, RAYON)).length;
}

describe("les points et les cordes", () => {
  it("un point à 0° est à droite du centre ; à 90°, il est au-dessus (y diminue)", () => {
    const [droite, haut] = pointsSurLeCercle([0, 90], CENTRE, RAYON);
    expect(droite.x).toBeCloseTo(150, 6);
    expect(haut.y).toBeCloseTo(-150, 6);
  });

  it("6 points donnent 15 cordes, 3 points en donnent 3", () => {
    expect(toutesLesCordes(pointsSurLeCercle(ANGLES, CENTRE, RAYON)).length).toBe(15);
    expect(toutesLesCordes(pointsSurLeCercle([0, 120, 240], CENTRE, RAYON)).length).toBe(3);
  });

  it("deux points de part et d'autre d'une corde ont des côtés de signes opposés", () => {
    const corde = { a: { x: -10, y: 0 }, b: { x: 10, y: 0 } };
    expect(coteDe({ x: 0, y: 5 }, corde) * coteDe({ x: 0, y: -5 }, corde)).toBeLessThan(0);
    expect(coteDe({ x: 3, y: 0 }, corde)).toBe(0);
  });
});

describe("rogner et mesurer", () => {
  it("un carré coupé en deux par son milieu garde la moitié de son aire", () => {
    const carre = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
    const corde = { a: { x: 5, y: -5 }, b: { x: 5, y: 15 } };
    expect(aire(carre)).toBe(100);
    expect(aire(couper(carre, corde, +1))).toBeCloseTo(50, 6);
    expect(aire(couper(carre, corde, -1))).toBeCloseTo(50, 6);
  });

  it("le polygone à 120 côtés a presque l'aire du disque", () => {
    const disque = polygoneDuDisque(CENTRE, RAYON);
    expect(aire(disque) / (Math.PI * RAYON * RAYON)).toBeGreaterThan(0.999);
  });

  it("le milieu d'un carré est son centre", () => {
    expect(milieuDe([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }])).toEqual({ x: 5, y: 5 });
  });
});

describe("compter les régions", () => {
  it("de 1 à 5 points, le nombre de régions double : 1, 2, 4, 8, 16", () => {
    expect([1, 2, 3, 4, 5].map((nombre) => compter(ANGLES, nombre))).toEqual([1, 2, 4, 8, 16]);
  });

  it("avec 6 points, il y a 31 régions, et non 32", () => {
    expect(compter(ANGLES, 6)).toBe(31);
  });

  it("la formule de la preuve donne les mêmes nombres, et 57 pour 7 points", () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(regionsPrevues)).toEqual([1, 2, 4, 8, 16, 31, 57]);
    expect(combinaisons(6, 2)).toBe(15);
    expect(combinaisons(6, 4)).toBe(15);
    expect(combinaisons(3, 4)).toBe(0);
  });

  it("six points placés régulièrement n'en donnent que 30 : trois cordes se croisent au centre", () => {
    expect(compter([0, 60, 120, 180, 240, 300], 6)).toBe(30);
  });

  it("les aires des 31 régions refont l'aire du disque", () => {
    const disque = polygoneDuDisque(CENTRE, RAYON);
    const regions = toutesLesRegions(toutesLesCordes(pointsSurLeCercle(ANGLES, CENTRE, RAYON)), disque);
    const somme = regions.reduce((total, region) => total + aire(region), 0);
    expect(somme).toBeCloseTo(aire(disque), 3);
  });

  it("la région trouvée à partir d'un point est bien celle qui le contient", () => {
    const disque = polygoneDuDisque(CENTRE, RAYON);
    const cordes = toutesLesCordes(pointsSurLeCercle(ANGLES, CENTRE, RAYON));
    const regions = toutesLesRegions(cordes, disque);
    // Les 31 régions ont 31 signatures différentes.
    const signatures = new Set(regions.map((region) => signature(milieuDe(region), cordes)));
    expect(signatures.size).toBe(31);
    // Et la région retrouvée depuis le milieu de chacune a la même aire qu'elle.
    for (const region of regions) {
      expect(aire(regionDe(milieuDe(region), cordes, disque))).toBeCloseTo(aire(region), 6);
    }
  });
});
