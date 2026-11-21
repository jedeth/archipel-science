/*
  TESTS DU GÉOPLAN (épisode M1)
  =============================
  Un test est une petite vérification automatique : « avec telle entrée, la fonction doit
  rendre telle sortie ». On les lance avec la commande « npm test ».
    describe : un groupe de tests ;   it : un test ;   expect(...) : ce qu'on vérifie.
*/
import { describe, it, expect } from "vitest";
import {
  aireDuCarre, carrePenche, coinsDuCadre, compterParLesCoins, estDedans, carreauxEntiers,
  carreSurLeTroisiemeCote, boutDuCote, angleVers, enBaseSoixante, clousDuChiffre
} from "./geoplan.js";

describe("les carrés sur le géoplan", () => {
  it("un carré de côté 3 contient 9 carreaux, un carré de côté 4 en contient 16", () => {
    expect(aireDuCarre(3)).toBe(9);
    expect(aireDuCarre(4)).toBe(16);
  });

  it("le carré penché de 3 et 4 a ses sommets sur les bords d'un cadre de 7", () => {
    expect(carrePenche(3, 4)).toEqual([{ x: 3, y: 0 }, { x: 7, y: 3 }, { x: 4, y: 7 }, { x: 0, y: 4 }]);
  });

  it("ses quatre côtés mesurent tous 5", () => {
    const sommets = carrePenche(3, 4);
    for (let i = 0; i < 4; i++) {
      const p = sommets[i];
      const q = sommets[(i + 1) % 4];
      // Math.hypot calcule la distance entre deux points à partir des deux écarts.
      expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeCloseTo(5, 10);
    }
  });

  it("le cadre moins les quatre coins : 49 − 4 × 6 = 25", () => {
    expect(compterParLesCoins(3, 4)).toEqual({ cadre: 49, coin: 6, carre: 25 });
  });

  it("le même décompte donne toujours a² + b², pour d'autres triangles", () => {
    expect(compterParLesCoins(5, 12).carre).toBe(169);
    expect(compterParLesCoins(1, 1).carre).toBe(2);
  });

  it("les quatre coins du cadre sont des triangles de petits côtés 3 et 4", () => {
    for (const [coin, p, q] of coinsDuCadre(3, 4)) {
      const cotes = [Math.hypot(p.x - coin.x, p.y - coin.y), Math.hypot(q.x - coin.x, q.y - coin.y)];
      // On range les deux longueurs par ordre croissant avant de comparer.
      expect(cotes.sort((u, v) => u - v)).toEqual([3, 4]);
    }
  });
});

describe("dedans ou dehors", () => {
  const carre = carrePenche(3, 4);

  it("le centre du cadre est dans le carré penché, un coin du cadre n'y est pas", () => {
    expect(estDedans(carre, { x: 3.5, y: 3.5 })).toBe(true);
    expect(estDedans(carre, { x: 0, y: 0 })).toBe(false);
  });

  it("un sommet du carré compte comme dedans", () => {
    expect(estDedans(carre, { x: 3, y: 0 })).toBe(true);
  });

  it("le carré penché ne contient que 13 carreaux entiers, loin de 25", () => {
    expect(carreauxEntiers(carre, 7).length).toBe(13);
  });
});

describe("quand l'angle n'est plus droit", () => {
  it("à 90°, on retrouve 25 ; à 80°, 20,8 ; à 100°, 29,2", () => {
    expect(carreSurLeTroisiemeCote(3, 4, 90)).toBeCloseTo(25, 10);
    expect(carreSurLeTroisiemeCote(3, 4, 80)).toBeCloseTo(20.8, 1);
    expect(carreSurLeTroisiemeCote(3, 4, 100)).toBeCloseTo(29.2, 1);
  });

  it("angle plus fermé : carré plus petit ; angle plus ouvert : carré plus grand", () => {
    expect(carreSurLeTroisiemeCote(3, 4, 60)).toBeLessThan(25);
    expect(carreSurLeTroisiemeCote(3, 4, 120)).toBeGreaterThan(25);
  });

  it("le bout du côté et l'angle se répondent", () => {
    const bout = boutDuCote(4, 90);
    expect(bout.x).toBeCloseTo(0, 10);
    expect(bout.y).toBeCloseTo(-4, 10);        // debout : vers le haut de l'écran
    expect(angleVers(boutDuCote(4, 75))).toBeCloseTo(75, 10);
    expect(angleVers(boutDuCote(4, 120))).toBeCloseTo(120, 10);
  });
});

describe("la base soixante", () => {
  it("169 s'écrit 2 ; 49, et 119 s'écrit 1 ; 59", () => {
    expect(enBaseSoixante(169)).toEqual([2, 49]);
    expect(enBaseSoixante(119)).toEqual([1, 59]);
  });

  it("un nombre plus petit que 60 tient en un seul chiffre", () => {
    expect(enBaseSoixante(45)).toEqual([45]);
  });

  it("120 s'écrit 2 ; 0 : un nombre rond pour un scribe", () => {
    expect(enBaseSoixante(120)).toEqual([2, 0]);
  });

  it("49 se grave avec quatre chevrons et neuf clous", () => {
    expect(clousDuChiffre(49)).toEqual({ chevrons: 4, clous: 9 });
  });
});
