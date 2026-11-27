/*
  Vérifie les calculs de la molécule en 3D (molecule-3d.js) : recentrer, tourner, projeter,
  trier, et ne jamais sortir du cadre. Les formes viennent des vraies cartes : une géométrie
  mal écrite dans chimiodex/donnees/molecules.yaml fait échouer un test.
*/
import { describe, it, expect } from "vitest";
import { CARTES, CARTE_PAR_ID } from "./chimiodex.js";
import {
  LARGEUR, HAUTEUR, ANGLES_DE_DEPART, TANGAGE_MAX, RADIANS_PAR_PIXEL,
  rayonDe, preparerLeModele, tourner, dessinDuModele, apresGlissement, descriptionDuModele
} from "./molecule-3d.js";

const MOLECULES = CARTES.filter((carte) => carte.famille === "molecule");
const modeleDe = (id) => preparerLeModele(CARTE_PAR_ID[id].chimie.geometrie, CARTE_PAR_ID[id].chimie.liaisons);
const boules = (formes) => formes.filter((f) => f.sorte === "boule");
const batons = (formes) => formes.filter((f) => f.sorte === "baton");
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

// Des angles de vue pris un peu partout, pour les vérifications « quel que soit l'angle ».
const ANGLES = [];
for (let lacet = 0; lacet < 6.3; lacet += 0.37) {
  for (let tangage = -TANGAGE_MAX; tangage <= TANGAGE_MAX; tangage += 0.35) { ANGLES.push([lacet, tangage]); }
}

describe("les données des cartes", () => {
  it("les neuf cartes Molécule donnent la place de leurs atomes et leurs liaisons", () => {
    expect(MOLECULES).toHaveLength(9);
    for (const carte of MOLECULES) {
      const { geometrie, liaisons, atomes } = carte.chimie;
      const nombre = Object.values(atomes).reduce((somme, n) => somme + n, 0);
      expect(geometrie, carte.id).toHaveLength(nombre);
      // Une molécule de n atomes d'un seul tenant a au moins n - 1 liaisons.
      expect(liaisons.length, carte.id).toBeGreaterThanOrEqual(nombre - 1);
      for (const [a, b, ordre] of liaisons) {
        expect(geometrie[a], carte.id).toBeDefined();
        expect(geometrie[b], carte.id).toBeDefined();
        expect([1, 2, 3], carte.id).toContain(ordre);
      }
    }
  });

  it("la géométrie compte les mêmes atomes que la formule", () => {
    for (const carte of MOLECULES) {
      const comptes = {};
      for (const [symbole] of carte.chimie.geometrie) { comptes[symbole] = (comptes[symbole] ?? 0) + 1; }
      expect(comptes, carte.id).toEqual(carte.chimie.atomes);
    }
  });

  it("chaque atome a autant de liaisons que de gants : 1 pour H, 2 pour O, 3 pour N, 4 pour C", () => {
    const GANTS = { H: 1, O: 2, N: 3, C: 4 };
    for (const carte of MOLECULES) {
      const pris = carte.chimie.geometrie.map(() => 0);
      for (const [a, b, ordre] of carte.chimie.liaisons) { pris[a] += ordre; pris[b] += ordre; }
      carte.chimie.geometrie.forEach(([symbole], i) => expect(pris[i], carte.id + " atome " + i).toBe(GANTS[symbole]));
    }
  });
});

describe("préparer le modèle", () => {
  it("recentre la molécule : son milieu est au point (0, 0, 0)", () => {
    for (const carte of MOLECULES) {
      const { atomes } = modeleDe(carte.id);
      for (const axe of ["x", "y", "z"]) {
        const valeurs = atomes.map((a) => a[axe]);
        expect(Math.min(...valeurs) + Math.max(...valeurs), carte.id + " " + axe).toBeCloseTo(0, 6);
      }
    }
  });

  it("ne déforme rien : les distances entre atomes sont celles de la carte", () => {
    for (const carte of MOLECULES) {
      const { atomes } = modeleDe(carte.id);
      const g = carte.chimie.geometrie;
      for (const [a, b] of carte.chimie.liaisons) {
        const attendue = Math.hypot(g[a][1] - g[b][1], g[a][2] - g[b][2], g[a][3] - g[b][3]);
        expect(distance(atomes[a], atomes[b]), carte.id).toBeCloseTo(attendue, 6);
      }
    }
  });

  it("couche le long de l'écran une molécule écrite en profondeur", () => {
    // Le dihydrogène est écrit le long de z, vers l'œil : de face, un atome cacherait l'autre.
    const { atomes } = modeleDe("mol-h2");
    expect(Math.abs(atomes[0].x)).toBeCloseTo(0.37, 6);
    expect(atomes[0].z).toBeCloseTo(0, 6);
    expect(atomes[0].x).toBeCloseTo(-atomes[1].x, 6);
  });

  it("garde l'eau coudée : 104 degrés entre ses deux liaisons", () => {
    const { atomes } = modeleDe("mol-h2o");
    const [o, h1, h2] = atomes;
    const u = [h1.x - o.x, h1.y - o.y, h1.z - o.z], v = [h2.x - o.x, h2.y - o.y, h2.z - o.z];
    const cosinus = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(...u) * Math.hypot(...v));
    expect(Math.acos(cosinus) * 180 / Math.PI).toBeGreaterThan(103);
    expect(Math.acos(cosinus) * 180 / Math.PI).toBeLessThan(106);
  });

  it("une boule a le rayon de son élément : l'hydrogène est le plus petit", () => {
    expect(rayonDe("H")).toBeLessThan(rayonDe("N"));
    expect(rayonDe("N")).toBeLessThan(rayonDe("O"));
    expect(modeleDe("mol-h2o").atomes.map((a) => a.rayon)).toEqual([rayonDe("O"), rayonDe("H"), rayonDe("H")]);
  });

  it("deux atomes liés ne se recouvrent jamais : il reste un bâton à voir", () => {
    for (const carte of MOLECULES) {
      const { atomes, liaisons } = modeleDe(carte.id);
      for (const { a, b } of liaisons) {
        expect(distance(atomes[a], atomes[b]) - atomes[a].rayon - atomes[b].rayon, carte.id).toBeGreaterThan(0.1);
      }
    }
  });
});

describe("tourner", () => {
  it("sans angle, ne change rien", () => {
    expect(tourner([1, 2, 3], 0, 0)).toEqual([1, 2, 3]);
  });
  it("un quart de tour de lacet amène vers l'œil ce qui était à gauche", () => {
    const [x, y, z] = tourner([-1, 0, 0], Math.PI / 2, 0);
    expect(x).toBeCloseTo(0, 9);
    expect(y).toBeCloseTo(0, 9);
    expect(z).toBeCloseTo(1, 9);
  });
  it("un quart de tour de tangage amène vers l'œil ce qui était en haut", () => {
    const [x, y, z] = tourner([0, 1, 0], 0, Math.PI / 2);
    expect(x).toBeCloseTo(0, 9);
    expect(y).toBeCloseTo(0, 9);
    expect(z).toBeCloseTo(1, 9);
  });
  it("garde les longueurs, quel que soit l'angle", () => {
    for (const [lacet, tangage] of ANGLES) {
      expect(Math.hypot(...tourner([0.6, -1.1, 0.4], lacet, tangage))).toBeCloseTo(Math.hypot(0.6, -1.1, 0.4), 9);
    }
  });
});

describe("le dessin", () => {
  it("une boule par atome", () => {
    for (const carte of MOLECULES) {
      const formes = dessinDuModele(modeleDe(carte.id), ANGLES_DE_DEPART.lacet, ANGLES_DE_DEPART.tangage);
      expect(boules(formes).map((b) => b.symbole).sort(), carte.id).toEqual(carte.chimie.geometrie.map(([s]) => s).sort());
    }
  });

  it("un bâton par liaison simple, deux par double, trois par triple", () => {
    const nombre = (id) => batons(dessinDuModele(modeleDe(id), ANGLES_DE_DEPART.lacet, ANGLES_DE_DEPART.tangage)).length;
    expect(nombre("mol-h2")).toBe(1);
    expect(nombre("mol-h2o")).toBe(2);
    expect(nombre("mol-nh3")).toBe(3);
    expect(nombre("mol-ch4")).toBe(4);
    expect(nombre("mol-o2")).toBe(2);       // une liaison double
    expect(nombre("mol-co2")).toBe(4);      // deux liaisons doubles
    expect(nombre("mol-n2")).toBe(3);       // une liaison triple
    expect(nombre("mol-ch3oh")).toBe(5);
    expect(nombre("mol-c2h6")).toBe(7);
  });

  it("le nombre de bâtons ne dépend pas de l'angle de vue", () => {
    for (const carte of MOLECULES) {
      const attendu = carte.chimie.liaisons.reduce((somme, [, , ordre]) => somme + ordre, 0);
      for (const [lacet, tangage] of ANGLES) {
        expect(batons(dessinDuModele(modeleDe(carte.id), lacet, tangage)), carte.id).toHaveLength(attendu);
      }
    }
  });

  it("rien ne sort du cadre, quel que soit l'angle", () => {
    for (const carte of MOLECULES) {
      const modele = modeleDe(carte.id);
      for (const [lacet, tangage] of ANGLES) {
        for (const b of boules(dessinDuModele(modele, lacet, tangage))) {
          // + 2 : la moitié du trait noir qui borde la boule.
          expect(Math.abs(b.x) + b.r + 2, carte.id).toBeLessThanOrEqual(LARGEUR / 2);
          expect(Math.abs(b.y) + b.r + 2, carte.id).toBeLessThanOrEqual(HAUTEUR / 2);
        }
      }
    }
  });

  it("remplit le cadre : la molécule occupe au moins le tiers de sa hauteur", () => {
    for (const carte of MOLECULES) {
      const formes = boules(dessinDuModele(modeleDe(carte.id), ANGLES_DE_DEPART.lacet, ANGLES_DE_DEPART.tangage));
      const large = Math.max(...formes.map((b) => b.x + b.r)) - Math.min(...formes.map((b) => b.x - b.r));
      const haut = Math.max(...formes.map((b) => b.y + b.r)) - Math.min(...formes.map((b) => b.y - b.r));
      expect(Math.max(large, haut), carte.id).toBeGreaterThan(HAUTEUR / 3);
    }
  });

  it("ce qui est devant est dessiné après ce qui est derrière", () => {
    // Le dioxyde de carbone vu presque en enfilade : O, C, O l'un derrière l'autre.
    const formes = boules(dessinDuModele(modeleDe("mol-co2"), 1.3, 0));
    expect(formes.map((b) => b.symbole)).toEqual(["O", "C", "O"]);
    // La perspective : la boule de devant est dessinée plus grosse que sa jumelle du fond.
    expect(formes[2].r).toBeGreaterThan(formes[0].r);
  });

  it("un bâton est dessiné entre ses deux boules : après celle du fond, avant celle de devant", () => {
    const formes = dessinDuModele(modeleDe("mol-h2"), 1.0, 0);
    expect(formes.map((f) => f.sorte)).toEqual(["boule", "baton", "boule"]);
  });

  it("de face, un bâton part du bord des boules et pas de leur centre", () => {
    // L'eau est écrite à plat dans le plan de l'écran : sans tourner, on la voit de face.
    const modele = modeleDe("mol-h2o");
    const formes = dessinDuModele(modele, 0, 0);
    const oxygene = boules(formes).find((b) => b.symbole === "O");
    for (const baton of batons(formes)) {
      const depuisLeCentre = Math.hypot(baton.x1 - oxygene.x, baton.y1 - oxygene.y);
      expect(depuisLeCentre).toBeCloseTo(oxygene.r, 3);
    }
  });

  it("les bâtons d'une liaison triple sont parallèles et écartés", () => {
    const [a, b, c] = batons(dessinDuModele(modeleDe("mol-n2"), 0, 0));
    for (const baton of [a, b, c]) { expect(baton.y1).toBeCloseTo(baton.y2, 6); }     // tous horizontaux
    const hauteurs = [a.y1, b.y1, c.y1].sort((u, v) => u - v);
    expect(hauteurs[1]).toBeCloseTo(0, 6);                        // celui du milieu passe par le centre
    expect(hauteurs[1] - hauteurs[0]).toBeCloseTo(hauteurs[2] - hauteurs[1], 6);
    expect(hauteurs[2] - hauteurs[1]).toBeGreaterThan(8);
  });

  it("ne rend que ce qu'il faut pour dessiner : des nombres, pas de « NaN »", () => {
    for (const carte of MOLECULES) {
      for (const [lacet, tangage] of ANGLES) {
        for (const forme of dessinDuModele(modeleDe(carte.id), lacet, tangage)) {
          expect(forme).not.toHaveProperty("profondeur");
          for (const [cle, valeur] of Object.entries(forme)) {
            if (cle !== "sorte" && cle !== "symbole") { expect(Number.isFinite(valeur), carte.id + " " + cle).toBe(true); }
          }
        }
      }
    }
  });
});

describe("le doigt", () => {
  it("glisser vers la droite fait tourner autour de l'axe vertical", () => {
    const apres = apresGlissement({ lacet: 0, tangage: 0 }, 100, 0);
    expect(apres.lacet).toBeCloseTo(100 * RADIANS_PAR_PIXEL, 9);
    expect(apres.tangage).toBe(0);
  });
  it("glisser vers le bas fait basculer la molécule vers soi", () => {
    const apres = apresGlissement({ lacet: 0.4, tangage: 0 }, 0, 50);
    expect(apres.lacet).toBe(0.4);
    expect(apres.tangage).toBeCloseTo(50 * RADIANS_PAR_PIXEL, 9);
  });
  it("le tangage s'arrête avant de mettre la molécule tête en bas", () => {
    expect(apresGlissement({ lacet: 0, tangage: 1 }, 0, 5000).tangage).toBe(TANGAGE_MAX);
    expect(apresGlissement({ lacet: 0, tangage: -1 }, 0, -5000).tangage).toBe(-TANGAGE_MAX);
  });
  it("le lacet, lui, tourne sans fin", () => {
    expect(apresGlissement({ lacet: 0, tangage: 0 }, 5000, 0).lacet).toBeGreaterThan(2 * Math.PI);
  });
  it("ne modifie pas les angles qu'on lui donne", () => {
    const angles = { lacet: 0.1, tangage: 0.2 };
    apresGlissement(angles, 30, 30);
    expect(angles).toEqual({ lacet: 0.1, tangage: 0.2 });
  });
});

describe("la description pour un lecteur d'écran", () => {
  it("compte les atomes et les liaisons", () => {
    expect(descriptionDuModele(modeleDe("mol-h2o"))).toBe("1 atome d'oxygène et 2 atomes d'hydrogène, 2 liaisons simples");
    expect(descriptionDuModele(modeleDe("mol-n2"))).toBe("2 atomes d'azote, 1 liaison triple");
    expect(descriptionDuModele(modeleDe("mol-co2"))).toBe("1 atome de carbone et 2 atomes d'oxygène, 2 liaisons doubles");
    expect(descriptionDuModele(modeleDe("mol-ch3oh"))).toBe("1 atome de carbone, 1 atome d'oxygène et 4 atomes d'hydrogène, 5 liaisons simples");
  });
  it("ne donne pas le nom de la molécule", () => {
    for (const carte of MOLECULES) {
      expect(descriptionDuModele(modeleDe(carte.id)).toLowerCase(), carte.id).not.toContain(carte.nom.toLowerCase());
    }
  });
});
