/*
  TESTS DE L'ÉPISODE M3 : LES DONNÉES DU CONCEPTEUR
  =================================================
  Ces tests vérifient que les nombres choisis pour l'épisode disent bien ce que le
  scénario annonce (LIGNE-MESURE.md, section 5), et que chaque valeur porte la bonne origine.
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { toutesLesRegions, aire, regionsPrevues } from "../../lib/regions.js";
import {
  TRIANGLES_A_ESSAYER, ESSAIS_AVANT_LA_QUESTION, BASE_DU_TRIANGLE, HAUTEUR_DU_TRIANGLE,
  QUESTION_DU_TRIANGLE_QUI_GLISSE, QUESTION_DES_ANGLES, QUESTION_DE_L_ARBRE,
  CENTRE, RAYON, ANGLES_DES_POINTS, NOMBRE_DE_POINTS, EMPLACEMENTS, DISQUE, cordesPour,
  REPONSES_DU_PARI, RAPPEL_DU_PARI, CASES_ATTENDUES, creerRegions
} from "./donnees.js";

describe("M3 : l'accroche", () => {
  it("sur chaque triangle à essayer, les carrés des deux petits côtés font le carré du grand", () => {
    for (const { a, b, c } of TRIANGLES_A_ESSAYER) {
      expect(a * a + b * b).toBe(c * c);
    }
  });

  it("le premier triangle est celui de l'épisode M1, et il y en a assez pour poser la question", () => {
    expect(TRIANGLES_A_ESSAYER[0]).toEqual({ a: 3, b: 4, c: 5 });
    expect(TRIANGLES_A_ESSAYER.length).toBeGreaterThanOrEqual(ESSAIS_AVANT_LA_QUESTION);
  });
});

describe("M3 : l'échauffement", () => {
  it("chaque question a exactement une bonne réponse, présente dans sa liste", () => {
    for (const question of [QUESTION_DU_TRIANGLE_QUI_GLISSE, QUESTION_DES_ANGLES, QUESTION_DE_L_ARBRE]) {
      expect(question.reponses.filter((reponse) => reponse.id === question.bonne).length).toBe(1);
    }
  });

  it("le triangle qui glisse garde 12 carreaux d'aire, où que soit son sommet", () => {
    // La base va de 0 à 6 ; le sommet glisse à la hauteur 4. On essaie plusieurs positions.
    for (const sommet of [-5, 0, 3, 9.5]) {
      const triangle = [{ x: 0, y: 0 }, { x: BASE_DU_TRIANGLE, y: 0 }, { x: sommet, y: HAUTEUR_DU_TRIANGLE }];
      expect(aire(triangle)).toBeCloseTo(12, 9);
    }
  });

  it("les trois angles du triangle font 180°, et l'arbre mesure 8 m", () => {
    expect(90 + 35 + Number(QUESTION_DES_ANGLES.bonne)).toBe(180);
    // La hauteur est à l'ombre ce que 2 est à 3.
    expect((12 * 2) / 3).toBe(Number(QUESTION_DE_L_ARBRE.bonne));
  });
});

describe("M3 : le cercle", () => {
  it("six emplacements, tous sur le cercle", () => {
    expect(NOMBRE_DE_POINTS).toBe(6);
    expect(ANGLES_DES_POINTS.length).toBe(6);
    for (const point of EMPLACEMENTS) {
      expect(Math.hypot(point.x - CENTRE.x, point.y - CENTRE.y)).toBeCloseTo(RAYON, 9);
    }
  });

  it("deux emplacements voisins sont séparés d'au moins 40° : assez pour deux doigts", () => {
    for (let i = 0; i < ANGLES_DES_POINTS.length; i++) {
      const suivant = ANGLES_DES_POINTS[(i + 1) % ANGLES_DES_POINTS.length];
      // « % 360 » ramène l'écart entre 0 et 360, pour le tour qui repasse par zéro.
      const ecart = (suivant - ANGLES_DES_POINTS[i] + 360) % 360;
      expect(ecart).toBeGreaterThanOrEqual(40);
    }
  });

  it("à chaque point placé, le nombre de régions est celui du scénario : 1, 2, 4, 8, 16, 31", () => {
    const comptes = [1, 2, 3, 4, 5, 6].map((nombre) => toutesLesRegions(cordesPour(nombre), DISQUE).length);
    expect(comptes).toEqual([1, 2, 4, 8, 16, 31]);
    expect(comptes).toEqual([1, 2, 3, 4, 5, 6].map(regionsPrevues));
  });

  it("la plus petite des 31 régions reste touchable : au moins 150 unités d'aire", () => {
    const regions = toutesLesRegions(cordesPour(NOMBRE_DE_POINTS), DISQUE);
    const plusPetite = Math.min(...regions.map(aire));
    expect(plusPetite).toBeGreaterThan(150);
  });

  it("la rangée de cases en attend 32, une de plus que les régions", () => {
    expect(CASES_ATTENDUES).toBe(32);
    expect(CASES_ATTENDUES - toutesLesRegions(cordesPour(NOMBRE_DE_POINTS), DISQUE).length).toBe(1);
  });
});

describe("M3 : le pari et les valeurs", () => {
  it("chaque réponse du pari a sa phrase de rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });

  it("le nombre de régions est une valeur comptée, et sa fiche dit qui a compté", () => {
    const parLApplication = creerRegions(5, 16, false);
    const parLeJoueur = creerRegions(6, 31, true);
    const avecAide = creerRegions(6, 31, true, 4);
    expect(parLApplication.origine).toBe(ORIGINES.COMPTEE);
    expect(parLApplication.detail).toContain("pour toi par l'application");
    expect(parLeJoueur.detail).toContain("par toi");
    expect(avecAide.detail).toContain("27 par toi, 4 par l'application");
  });
});
