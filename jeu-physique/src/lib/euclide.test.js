/*
  TESTS DE LA FIGURE D'EUCLIDE
  ============================
  Chaque test pose une petite question au fichier euclide.js et vérifie sa réponse.
  Le plus important : à chaque instant des trois gestes, l'aire de la pièce ne change pas.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  figure, tourner, aire, carreDuCote, carreDeLHypotenuse, rectangleSousLHypotenuse, piece, poignee, avancementPour,
  cadre, versLeDessin, versLaFigure
} from "./euclide.js";

// Le triangle 3, 4, 5 : le petit côté de gauche mesure 3, celui de droite 4.
const F = figure(3, 4);

// Compare deux polygones sommet par sommet, à une poussière de calcul près.
function memesPoints(a, b) {
  expect(a.length).toBe(b.length);
  for (let i = 0; i < a.length; i++) {
    expect(a[i].x).toBeCloseTo(b[i].x, 9);
    expect(a[i].y).toBeCloseTo(b[i].y, 9);
  }
}

describe("la figure", () => {
  it("le triangle 3, 4, 5 a son angle droit en C, à 3 de A et à 4 de B", () => {
    expect(F.c).toBe(5);
    expect(Math.hypot(F.C.x - F.A.x, F.C.y - F.A.y)).toBeCloseTo(3, 9);
    expect(Math.hypot(F.C.x - F.B.x, F.C.y - F.B.y)).toBeCloseTo(4, 9);
    // Les côtés CA et CB sont perpendiculaires : leur « produit scalaire » est nul.
    expect((F.A.x - F.C.x) * (F.B.x - F.C.x) + (F.A.y - F.C.y) * (F.B.y - F.C.y)).toBeCloseTo(0, 9);
  });

  it("les trois carrés ont pour aires 9, 16 et 25", () => {
    expect(aire(carreDuCote(F, "gauche"))).toBeCloseTo(9, 9);
    expect(aire(carreDuCote(F, "droite"))).toBeCloseTo(16, 9);
    expect(aire(carreDeLHypotenuse(F))).toBeCloseTo(25, 9);
  });

  it("la hauteur prolongée coupe le grand carré en deux rectangles de 9 et 16", () => {
    expect(aire(rectangleSousLHypotenuse(F, "gauche"))).toBeCloseTo(9, 9);
    expect(aire(rectangleSousLHypotenuse(F, "droite"))).toBeCloseTo(16, 9);
  });

  it("les carrés sont bien à l'extérieur du triangle : celui de gauche part à gauche, celui de droite à droite", () => {
    expect(Math.min(...carreDuCote(F, "gauche").map((p) => p.x))).toBeLessThan(0);
    expect(Math.max(...carreDuCote(F, "droite").map((p) => p.x))).toBeGreaterThan(F.c);
  });

  it("un quart de tour dans le sens inverse des aiguilles envoie la droite vers le haut", () => {
    const tourne = tourner({ x: 1, y: 0 }, { x: 0, y: 0 }, 90);
    expect(tourne.x).toBeCloseTo(0, 9);
    expect(tourne.y).toBeCloseTo(1, 9);
  });
});

describe("les trois gestes", () => {
  for (const cote of ["gauche", "droite"]) {
    const attendue = cote === "gauche" ? 9 : 16;

    it("côté " + cote + " : la pièce part du carré et arrive au rectangle", () => {
      memesPoints(piece(F, cote, 1, 0), carreDuCote(F, cote));
      // À la fin, la pièce a les mêmes quatre sommets que le rectangle (dans un autre ordre) : même aire, mêmes bords.
      const fin = piece(F, cote, 3, 1);
      const rectangle = rectangleSousLHypotenuse(F, cote);
      for (const sommet of rectangle) {
        expect(fin.some((p) => Math.abs(p.x - sommet.x) < 1e-9 && Math.abs(p.y - sommet.y) < 1e-9)).toBe(true);
      }
    });

    it("côté " + cote + " : chaque geste commence là où le précédent finit", () => {
      memesPoints(piece(F, cote, 2, 0), piece(F, cote, 1, 1));
      memesPoints(piece(F, cote, 3, 0), piece(F, cote, 2, 1));
    });

    it("côté " + cote + " : l'aire reste " + attendue + " à chaque instant des trois gestes", () => {
      for (const geste of [1, 2, 3]) {
        for (let dixieme = 0; dixieme <= 10; dixieme++) {
          expect(aire(piece(F, cote, geste, dixieme / 10))).toBeCloseTo(attendue, 9);
        }
      }
    });

    it("côté " + cote + " : la poignée est un sommet de la pièce, et le doigt posé sur elle redonne l'avancement", () => {
      for (const geste of [1, 2, 3]) {
        for (const avancement of [0.2, 0.5, 0.8]) {
          const main = poignee(F, cote, geste, avancement);
          const sommets = piece(F, cote, geste, avancement);
          expect(sommets.some((p) => Math.abs(p.x - main.x) < 1e-9 && Math.abs(p.y - main.y) < 1e-9)).toBe(true);
          expect(avancementPour(F, cote, geste, main)).toBeCloseTo(avancement, 9);
        }
      }
    });
  }

  it("un doigt qui dépasse le bout du chemin ne fait pas dépasser le geste", () => {
    expect(avancementPour(F, "gauche", 1, { x: 50, y: -50 })).toBe(1);
    expect(avancementPour(F, "gauche", 3, { x: F.C.x, y: 99 })).toBe(0);
  });

  it("la preuve vaut pour un autre triangle : 5, 12, 13", () => {
    const G = figure(5, 12);
    expect(aire(piece(G, "gauche", 3, 1))).toBeCloseTo(25, 9);
    expect(aire(piece(G, "droite", 3, 1))).toBeCloseTo(144, 9);
    expect(aire(piece(G, "gauche", 2, 0.37))).toBeCloseTo(25, 9);
  });
});

describe("loger la figure dans un dessin", () => {
  // Trois triangles de formes différentes, dans un dessin de 340 sur 344 avec 14 de marge.
  for (const [gauche, droite] of [[3, 4], [2, 5], [4, 4]]) {
    it("le triangle " + gauche + ", " + droite + " tient dans le dessin, marge comprise", () => {
      const f = figure(gauche, droite);
      const c = cadre(f, 340, 344, 14);
      const coins = [...carreDuCote(f, "gauche"), ...carreDuCote(f, "droite"), ...carreDeLHypotenuse(f)];
      for (const coin of coins) {
        const p = versLeDessin(coin, c);
        expect(p.x).toBeGreaterThanOrEqual(14 - 1e-9);
        expect(p.x).toBeLessThanOrEqual(340 - 14 + 1e-9);
        expect(p.y).toBeGreaterThanOrEqual(14 - 1e-9);
        expect(p.y).toBeLessThanOrEqual(344 - 14 + 1e-9);
      }
    });
  }

  it("aller dans le dessin puis en revenir redonne le même point", () => {
    const c = cadre(F, 340, 344, 14);
    const retour = versLaFigure(versLeDessin({ x: 1.8, y: 2.4 }, c), c);
    expect(retour.x).toBeCloseTo(1.8, 9);
    expect(retour.y).toBeCloseTo(2.4, 9);
  });

  it("dans le dessin, ce qui est plus haut dans la figure a un y plus petit", () => {
    const c = cadre(F, 340, 344, 14);
    expect(versLeDessin(F.C, c).y).toBeLessThan(versLeDessin(F.A, c).y);
  });
});
