// Les essais des programmes de « Ma séance » (la séance commune, 20 décembre 2026) : chaque classe
// a son programme d'exercices, ou n'en a pas ; une classe inconnue garde les vecteurs, comme avant.
import { describe, it, expect } from "vitest";
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { NOTIONS } from "../notions/notions.js";
import {
  PROGRAMMES, VECTEURS, QUATRIEME, CE2, GABARIT_DE_LA_SEANCE, TOUTES_LES_COMPETENCES,
  programmeDeLaClasse, gabaritsDuProgramme, programmeDuGabarit,
} from "./programmes.js";

describe("les programmes", () => {
  it("ont chacun une clé, un nom, des classes et des compétences, figés", () => {
    expect(PROGRAMMES.length).toBeGreaterThan(0);
    for (const p of PROGRAMMES) {
      expect(p.cle, "clé").toMatch(/^[a-z0-9-]+$/);
      expect(typeof p.nom).toBe("string");
      expect(p.classes.length, p.cle).toBeGreaterThan(0);
      expect(p.competences.length, p.cle).toBeGreaterThan(0);
      expect(Object.isFrozen(p) && Object.isFrozen(p.classes) && Object.isFrozen(p.competences), p.cle).toBe(true);
    }
    expect(Object.isFrozen(PROGRAMMES)).toBe(true);
  });

  it("ont des clés distinctes, et une classe n'est servie que par un programme", () => {
    expect(new Set(PROGRAMMES.map((p) => p.cle)).size).toBe(PROGRAMMES.length);
    const classes = PROGRAMMES.flatMap((p) => p.classes);
    expect(new Set(classes).size).toBe(classes.length);
  });

  it("n'ont jamais deux fois la même compétence, et chaque compétence a son gabarit, qui admet la saisie", () => {
    expect(new Set(TOUTES_LES_COMPETENCES).size).toBe(TOUTES_LES_COMPETENCES.length);
    for (const id of TOUTES_LES_COMPETENCES) {
      const g = GABARIT_DE_LA_SEANCE[id];
      expect(g?.id, id).toBe(id);
      expect(g.modes, id).toContain("saisie");
      expect(typeof g.tirer, id).toBe("function");
      expect(typeof g.construire, id).toBe("function");
      expect(typeof g.libelles, id).toBe("object");
    }
  });

  it("vecteurs : les neuf compétences d'avant, dans le même ordre, et les gabarits de vecteurs.js", () => {
    expect(VECTEURS.cle).toBe("vecteurs");
    expect(VECTEURS.competences).toEqual([
      "vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu",
      "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme",
    ]);
    expect(gabaritsDuProgramme(VECTEURS).map((g) => g.id)).toEqual([...VECTEURS.competences]);
    for (const id of VECTEURS.competences) expect(GABARIT_DE_LA_SEANCE[id]).toBe(GABARIT_VECTEUR[id]);
  });

  it("programmeDuGabarit : le programme d'une compétence, ou null", () => {
    expect(programmeDuGabarit("vec-milieu")).toBe(VECTEURS);
    expect(programmeDuGabarit("N1_DIST_DEV")).toBe(null);
  });
});

describe("le programme d'une classe", () => {
  it("4e et 3e : le calcul de 4e, quatorze gabarits (puissances ; calcul littéral et équations ; Pythagore et proportions)", () => {
    for (const classe of ["4e", "3e"]) expect(programmeDeLaClasse(classe), classe).toBe(QUATRIEME);
    expect(QUATRIEME.cle).toBe("quatrieme");
    expect(QUATRIEME.competences.length).toBe(14);
    expect(gabaritsDuProgramme(QUATRIEME).map((g) => g.id)).toEqual([...QUATRIEME.competences]);
  });

  it("CE2, CM1, CM2 : la course aux maths (la clé reste « ce2 »), douze gabarits, le pavé de chiffres ; les autres, le pavé des nombres exacts", () => {
    // Le CM1 et le CM2 l'ont reçu le 20/12/2026, à la demande de Jérôme ; le nom a suivi.
    for (const classe of ["CE2", "CM1", "CM2"]) expect(programmeDeLaClasse(classe), classe).toBe(CE2);
    expect(CE2.cle).toBe("ce2");
    // Le nom choisi par Jérôme le 20/12/2026 (« la course au math », écrit « aux maths »).
    expect(CE2.nom).toBe("la course aux maths");
    expect(CE2.competences.length).toBe(12);
    expect(CE2.pave).toBe("chiffres");
    expect(VECTEURS.pave).toBe("nombres-exacts");
    expect(QUATRIEME.pave).toBe("nombres-exacts");
  });

  it("chaque gabarit de chaque programme a une notion du catalogue (src/notions)", () => {
    for (const id of TOUTES_LES_COMPETENCES) expect(NOTIONS[GABARIT_DE_LA_SEANCE[id].notion], `${id} : ${GABARIT_DE_LA_SEANCE[id].notion}`).toBeDefined();
  });

  it("2nde, 1re, Tle : les vecteurs", () => {
    for (const classe of ["2nde", "1re", "Tle"]) expect(programmeDeLaClasse(classe), classe).toBe(VECTEURS);
  });

  it("une classe inconnue ou absente : les vecteurs, comme avant (on ne devine pas)", () => {
    for (const classe of [null, undefined, "BTS", ""]) expect(programmeDeLaClasse(classe), String(classe)).toBe(VECTEURS);
  });

  it("une classe connue sans programme : rien (CP, CE1, 6e, 5e)", () => {
    for (const classe of ["CP", "CE1", "6e", "5e"]) expect(programmeDeLaClasse(classe), classe).toBe(null);
  });

  it("jamais les vecteurs avant la 2nde", () => {
    for (const classe of ["CP", "CE1", "CE2", "CM1", "CM2", "6e", "5e", "4e", "3e"]) expect(programmeDeLaClasse(classe), classe).not.toBe(VECTEURS);
  });
});
