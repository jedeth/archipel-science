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

// ---- Deuxième partie de l'épisode M1 (22 novembre 2026) ------------------------------------
import { rencontreDesBaguettes, angleEntre, deplacer, couverture } from "./geoplan.js";

describe("les baguettes", () => {
  it("5 à gauche et 12 à droite se rejoignent au-dessus d'une base de 13", () => {
    const rencontre = rencontreDesBaguettes(5, 12, 13);
    expect(rencontre.x).toBeCloseTo(25 / 13, 9);
    expect(rencontre.y).toBeCloseTo(60 / 13, 9);
    // Le point est bien à 5 d'un bout et à 12 de l'autre.
    expect(Math.hypot(rencontre.x, rencontre.y)).toBeCloseTo(5, 9);
    expect(Math.hypot(13 - rencontre.x, rencontre.y)).toBeCloseTo(12, 9);
  });

  it("des baguettes trop courtes ne se rejoignent pas", () => {
    expect(rencontreDesBaguettes(1, 2, 13)).toBe(null);
  });

  it("5, 12, 13 fait un angle droit ; 4, 5, 6 non", () => {
    expect(angleEntre(5, 12, 13)).toBeCloseTo(90, 9);
    expect(angleEntre(3, 4, 5)).toBeCloseTo(90, 9);
    expect(angleEntre(4, 5, 6)).toBeCloseTo(82.82, 2);
  });
});

describe("le découpage", () => {
  // Le cadre de 7 sur 7 et ses quatre triangles de coin, pour le triangle 3, 4, 5.
  const COINS = coinsDuCadre(3, 4);

  it("déplacer une pièce ne change ni sa forme ni sa taille", () => {
    const deplacee = deplacer(COINS[0], 2, 3);
    expect(deplacee[0]).toEqual({ x: COINS[0][0].x + 2, y: COINS[0][0].y + 3 });
    expect(deplacee.length).toBe(3);
  });

  it("au départ, rien n'est recouvert deux fois, et il reste 25 carreaux libres", () => {
    const cases = couverture(COINS, 7);
    expect(cases.filter((c) => c.compte >= 2).length).toBe(0);
    // Chaque petit carreau d'essai vaut un quart de carreau.
    expect(cases.filter((c) => c.compte === 0).length / 4).toBeCloseTo(25, 0);
  });

  it("deux triangles glissés libèrent un carré de 4 et un carré de 3, sans chevauchement", () => {
    // Le triangle d'en bas à droite glisse de 4 vers la gauche et de 3 vers le haut ;
    // celui d'en haut à droite, de 3 vers la gauche et de 4 vers le bas.
    const pieces = [COINS[0], deplacer(COINS[1], -3, 4), deplacer(COINS[2], -4, -3), COINS[3]];
    const cases = couverture(pieces, 7);
    expect(cases.filter((c) => c.compte >= 2).length).toBe(0);
    const libres = cases.filter((c) => c.compte === 0);
    expect(libres.length / 4).toBe(25);                       // 16 + 9 carreaux, exactement
    // Tous les carreaux libres sont dans le carré de 4 (en haut à droite) ou dans celui de 3 (en bas à droite).
    for (const c of libres) {
      const dansLeGrand = c.x >= 3 && c.y < 4;
      const dansLePetit = c.x >= 4 && c.y >= 4;
      expect(dansLeGrand || dansLePetit).toBe(true);
    }
  });

  it("une pièce mal posée en recouvre une autre", () => {
    const pieces = [COINS[0], deplacer(COINS[1], -4, 0), COINS[2], COINS[3]];
    expect(couverture(pieces, 7).filter((c) => c.compte >= 2).length).toBeGreaterThan(0);
  });
});
