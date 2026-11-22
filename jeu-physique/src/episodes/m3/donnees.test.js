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

// ============================================================================================
// SECONDE PARTIE : la preuve, ses pas, la formule, le défi
// ============================================================================================
import { figure, piece, aire as aireDeLaFigure } from "../../lib/euclide.js";
import {
  TRIANGLE_DE_LA_PREUVE, AUTRES_TRIANGLES, GESTES_D_EUCLIDE, GESTE_PRESQUE_FINI,
  TUILES_DE_RAISON, PAS_DE_LA_PREUVE, ADMIS_DE_LA_PREUVE,
  CADRE, QUESTION_DU_TRIANGLE_DU_CADRE, GESTES_DU_CADRE,
  SEGMENT_DU_DEFI, MILIEU_DU_DEFI, RAYON_DU_DEFI, ENDROITS_A_TROUVER, ECART_ENTRE_ENDROITS, QUESTION_DU_DEMI_CERCLE,
  REPONSES_DE_LA_PORTE,
  creerPetitCote, creerAireDuCarre, creerAireDeLaPiece, creerSommeDesCarres, creerAngleDuDefi
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES_DE_LA_CARTE } from "./histoire.js";

describe("M3 : les trois gestes d'Euclide", () => {
  it("il y a trois gestes, numérotés 1, 2, 3, chacun avec sa consigne et son constat", () => {
    expect(GESTES_D_EUCLIDE.map((geste) => geste.numero)).toEqual([1, 2, 3]);
    for (const geste of GESTES_D_EUCLIDE) {
      expect(geste.consigne.length).toBeGreaterThan(10);
      expect(geste.constat.length).toBeGreaterThan(10);
    }
  });

  it("un geste est tenu pour fini un peu avant le bout, mais pas trop tôt", () => {
    expect(GESTE_PRESQUE_FINI).toBeGreaterThan(0.9);
    expect(GESTE_PRESQUE_FINI).toBeLessThan(1);
  });

  it("sur chaque triangle proposé, chaque pièce garde l'aire de son carré jusqu'au bout", () => {
    for (const triangle of [TRIANGLE_DE_LA_PREUVE, ...AUTRES_TRIANGLES]) {
      const f = figure(triangle.gauche, triangle.droite);
      expect(aireDeLaFigure(piece(f, "gauche", 3, 1))).toBeCloseTo(triangle.gauche * triangle.gauche, 9);
      expect(aireDeLaFigure(piece(f, "droite", 3, 1))).toBeCloseTo(triangle.droite * triangle.droite, 9);
    }
  });

  it("les autres triangles ne sont pas celui de la preuve, et l'un d'eux n'a pas un grand côté entier", () => {
    for (const triangle of AUTRES_TRIANGLES) {
      expect(triangle).not.toEqual(TRIANGLE_DE_LA_PREUVE);
    }
    const grandsCotes = AUTRES_TRIANGLES.map((triangle) => Math.hypot(triangle.gauche, triangle.droite));
    expect(grandsCotes.some((cote) => !Number.isInteger(cote))).toBe(true);
  });

  it("les valeurs de la figure ont une origine : côtés admis, aires calculées", () => {
    const a = creerPetitCote("gauche", 3);
    const b = creerPetitCote("droite", 4);
    const aireA = creerAireDuCarre(a);
    const aireB = creerAireDuCarre(b);
    const somme = creerSommeDesCarres(aireA, aireB);
    expect(a.origine).toBe(ORIGINES.ADMISE);
    expect([a.symbole, b.symbole]).toEqual(["a", "b"]);
    expect(aireA.origine).toBe(ORIGINES.CALCULEE);
    expect(aireA.nombre).toBe(9);
    expect(aireB.nombre).toBe(16);
    expect(somme.nombre).toBe(25);
    expect(somme.parents).toEqual([aireA, aireB]);
    expect(creerAireDeLaPiece(9, [a, b]).origine).toBe(ORIGINES.CALCULEE);
  });
});

describe("M3 : les pas de la preuve", () => {
  it("chaque pas justifie un geste, et sa raison est l'une des tuiles", () => {
    expect(PAS_DE_LA_PREUVE.map((pas) => pas.geste)).toEqual([1, 2, 3]);
    const tuiles = TUILES_DE_RAISON.map((tuile) => tuile.id);
    for (const pas of PAS_DE_LA_PREUVE) {
      expect(tuiles).toContain(pas.raison);
    }
  });

  it("« ça se voit » est proposé, mais n'est la raison d'aucun pas", () => {
    expect(TUILES_DE_RAISON.some((tuile) => tuile.id === "vu")).toBe(true);
    expect(PAS_DE_LA_PREUVE.some((pas) => pas.raison === "vu")).toBe(false);
  });

  it("les deux glissements ont la même raison ; le quart de tour en a une autre", () => {
    expect(PAS_DE_LA_PREUVE[0].raison).toBe(PAS_DE_LA_PREUVE[2].raison);
    expect(PAS_DE_LA_PREUVE[1].raison).not.toBe(PAS_DE_LA_PREUVE[0].raison);
  });

  it("ce que la preuve admet : les cinq demandes, et les deux raisons non prouvées ici", () => {
    expect(ADMIS_DE_LA_PREUVE.length).toBe(6);
    expect(ADMIS_DE_LA_PREUVE[5]).toContain("ne sont pas prouvées");
  });
});

describe("M3 : la formule", () => {
  it("le cadre est celui de l'épisode M1 : petits côtés 3 et 4", () => {
    expect(CADRE).toEqual({ a: 3, b: 4 });
  });

  it("la question du triangle a une seule bonne réponse, et elle est proposée", () => {
    const bonnes = QUESTION_DU_TRIANGLE_DU_CADRE.reponses.filter((reponse) => reponse.id === QUESTION_DU_TRIANGLE_DU_CADRE.bonne);
    expect(bonnes.length).toBe(1);
  });

  it("chaque étape propose trois gestes, dont un seul bon, vérifié par Giac", () => {
    for (const etape of GESTES_DU_CADRE) {
      expect(etape.gestes.length).toBe(3);
      const bons = etape.gestes.filter((geste) => geste.bon);
      expect(bons.length).toBe(1);
      expect(bons[0].verifications.length).toBeGreaterThan(0);
      // Les autres gestes sont montrés par leur conséquence.
      for (const geste of etape.gestes.filter((g) => !g.bon)) {
        expect(geste.consequence.length).toBeGreaterThan(10);
      }
    }
  });

  it("le dernier geste mène au résultat de l'épisode", () => {
    expect(GESTES_DU_CADRE[GESTES_DU_CADRE.length - 1].latex).toBe("a^{2} + b^{2} = c^{2}");
  });

  it("le contre-exemple du mauvais développement est juste : 49 n'est pas 25", () => {
    expect((3 + 4) ** 2).toBe(49);
    expect(3 ** 2 + 4 ** 2).toBe(25);
    expect(49 - 25).toBe(2 * 3 * 4);       // ce qui manque : les deux rectangles de 3 sur 4
  });
});

describe("M3 : le défi", () => {
  it("le demi-cercle a pour diamètre le segment : son centre est le milieu, son rayon la moitié", () => {
    const { P, Q } = SEGMENT_DU_DEFI;
    expect(MILIEU_DU_DEFI).toEqual({ x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 });
    expect(RAYON_DU_DEFI).toBe(Math.hypot(Q.x - P.x, Q.y - P.y) / 2);
  });

  it("partout sur le demi-cercle, l'angle est droit", () => {
    const { P, Q } = SEGMENT_DU_DEFI;
    for (const degres of [20, 55, 90, 130, 165]) {
      const radians = (degres * Math.PI) / 180;
      const m = { x: MILIEU_DU_DEFI.x + RAYON_DU_DEFI * Math.cos(radians), y: MILIEU_DU_DEFI.y - RAYON_DU_DEFI * Math.sin(radians) };
      // Deux traits perpendiculaires ont un « produit scalaire » nul.
      expect((P.x - m.x) * (Q.x - m.x) + (P.y - m.y) * (Q.y - m.y)).toBeCloseTo(0, 6);
    }
  });

  it("il y a la place, sur le demi-cercle, pour les endroits demandés", () => {
    // La longueur du demi-cercle, divisée par l'écart exigé entre deux marques.
    expect((Math.PI * RAYON_DU_DEFI) / ECART_ENTRE_ENDROITS).toBeGreaterThan(2 * ENDROITS_A_TROUVER);
  });

  it("la question de la ligne a une seule bonne réponse", () => {
    expect(QUESTION_DU_DEMI_CERCLE.reponses.filter((reponse) => reponse.id === QUESTION_DU_DEMI_CERCLE.bonne).length).toBe(1);
  });

  it("l'angle affiché est une valeur lue, en degrés", () => {
    const angle = creerAngleDuDefi(90, true);
    expect(angle.origine).toBe(ORIGINES.LUE);
    expect(angle.unite).toBe("°");
    expect(angle.detail).toContain("posé sur le demi-cercle");
  });
});

describe("M3 : la fin de l'épisode", () => {
  it("la porte propose trois paris", () => {
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });

  it("les trois pastilles du scénario sont là", () => {
    expect(PASTILLES.map((pastille) => pastille.terme)).toEqual(["Théorème", "Démonstration", "Axiome"]);
  });

  it("chaque carte « vrai ou légende ? » a un verdict, et chaque source dit quand elle a été lue", () => {
    for (const carte of VRAI_OU_LEGENDE) {
      expect(["vrai", "legende"]).toContain(carte.reponse);
      expect(carte.verdict.length).toBeGreaterThan(5);
    }
    for (const source of SOURCES_DE_LA_CARTE) {
      expect(source.consulteLe).toMatch(/novembre 2026$/);
      expect(source.source.length).toBeGreaterThan(10);
    }
  });
});
