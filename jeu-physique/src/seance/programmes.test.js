// Les essais des programmes de « Ma séance » (la séance commune, 20 décembre 2026) : chaque classe
// a son programme d'exercices, ou n'en a pas ; une classe inconnue garde les vecteurs, comme avant.
import { describe, it, expect } from "vitest";
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { NOTIONS } from "../notions/notions.js";
import {
  PROGRAMMES, VECTEURS, QUATRIEME, CE2, PHYSIQUE_SECONDE, GABARIT_DE_LA_SEANCE, TOUTES_LES_COMPETENCES, GESTES_DE_L_APPLI,
  programmeDeLaClasse, programmesDeLaClasse, programmeParCle, melangeDesProgrammes, programmesDuFait,
  gabaritsDuProgramme, programmeDuGabarit, nomDeLaSeance,
} from "./programmes.js";
import { GABARIT_PHYSIQUE_SECONDE } from "../olympiade/physique-seconde.js";

// La carte « Ma séance » des portes dit le programme de la classe (25/12/2026, réponse de Jérôme).
describe("nomDeLaSeance", () => {
  it("le chapitre du moment d'abord, sinon les programmes de la classe, mêlés ; null sans séance", () => {
    expect(nomDeLaSeance("4e", { "4e-puissances": "en-ce-moment" })).toBe("les puissances");
    expect(nomDeLaSeance("4e")).toBe(QUATRIEME.nom);
    expect(nomDeLaSeance("4e", { "4e-puissances": "vu" })).toBe(QUATRIEME.nom);
    expect(nomDeLaSeance("CE2")).toBe(CE2.nom);
    expect(nomDeLaSeance("2nde")).toBe(melangeDesProgrammes(programmesDeLaClasse("2nde")).nom);
    expect(nomDeLaSeance("2nde")).toContain(VECTEURS.nom);
    expect(nomDeLaSeance(null)).toBe(VECTEURS.nom);
    expect(nomDeLaSeance("6e")).toBe(null);
    // Un chapitre d'une autre classe ne compte pas.
    expect(nomDeLaSeance("2nde", { "4e-puissances": "en-ce-moment" })).toBe(nomDeLaSeance("2nde"));
  });
});

describe("les programmes", () => {
  it("ont chacun une clé, un nom, des classes et des compétences, figés", () => {
    expect(PROGRAMMES.length).toBeGreaterThan(0);
    for (const p of PROGRAMMES) {
      expect(p.cle, "clé").toMatch(/^[a-z0-9-]+$/);
      expect(typeof p.nom).toBe("string");
      // Un programme d'étape de l'île « Les parenthèses » (23/12/2026) ne sert aucune classe : il s'ouvre depuis l'île.
      if (p.etapeDeLIle === undefined) expect(p.classes.length, p.cle).toBeGreaterThan(0);
      else expect(p.classes, p.cle).toEqual([]);
      expect(p.competences.length, p.cle).toBeGreaterThan(0);
      expect(Object.isFrozen(p) && Object.isFrozen(p.classes) && Object.isFrozen(p.competences), p.cle).toBe(true);
    }
    expect(Object.isFrozen(PROGRAMMES)).toBe(true);
  });

  it("ont des clés distinctes, sans « + » ni « : » (le journal les joint par « + » et les sépare du score par « : »)", () => {
    expect(new Set(PROGRAMMES.map((p) => p.cle)).size).toBe(PROGRAMMES.length);
    for (const p of PROGRAMMES) expect(p.cle).not.toMatch(/[+:]/);
  });

  it("une classe peut être servie par plusieurs programmes (V2-E·a, 22/12/2026) : seule la 2nde l'est, par les vecteurs puis la physique", () => {
    // (Les chapitres de 4e, du 23/12/2026, ne servent leur classe que choisis par le parent : à part.)
    const classes = PROGRAMMES.filter((p) => p.chapitreDe === undefined).flatMap((p) => p.classes);
    const enDouble = [...new Set(classes.filter((c, i) => classes.indexOf(c) !== i))];
    expect(enDouble).toEqual(["2nde"]);
    expect(programmesDeLaClasse("2nde")).toEqual([VECTEURS, PHYSIQUE_SECONDE]);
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

  it("2nde, 1re, Tle : les vecteurs (le premier programme ; la 2nde a aussi la physique)", () => {
    for (const classe of ["2nde", "1re", "Tle"]) expect(programmeDeLaClasse(classe), classe).toBe(VECTEURS);
    expect(programmesDeLaClasse("1re")).toEqual([VECTEURS]);
    expect(programmesDeLaClasse("Tle")).toEqual([VECTEURS]);
  });

  it("programmesDeLaClasse : [] avant la 2nde sans programme, [les vecteurs] pour une classe inconnue, un programme pour la 4e", () => {
    for (const classe of ["CP", "CE1", "6e", "5e"]) expect(programmesDeLaClasse(classe), classe).toEqual([]);
    for (const classe of [null, undefined, "BTS", ""]) expect(programmesDeLaClasse(classe), String(classe)).toEqual([VECTEURS]);
    expect(programmesDeLaClasse("4e")).toEqual([QUATRIEME]);
    expect(programmesDeLaClasse("CM2")).toEqual([CE2]);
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

describe("la physique de 2nde (V2-E·a, 22 décembre 2026)", () => {
  it("onze gabarits de physique-seconde.js, pour la 2nde seulement, au pavé des nombres exacts, selon les découvertes", () => {
    expect(PHYSIQUE_SECONDE.cle).toBe("physique-2nde");
    expect(PHYSIQUE_SECONDE.nom).toBe("la physique de 2nde");
    expect(PHYSIQUE_SECONDE.classes).toEqual(["2nde"]);
    expect(PHYSIQUE_SECONDE.pave).toBe("nombres-exacts");
    expect(PHYSIQUE_SECONDE.selonLesDecouvertes).toBe(true);
    expect(PHYSIQUE_SECONDE.competences.length).toBe(11);
    for (const id of PHYSIQUE_SECONDE.competences) {
      expect(GABARIT_DE_LA_SEANCE[id]).toBe(GABARIT_PHYSIQUE_SECONDE[id]);
      expect(programmeDuGabarit(id)).toBe(PHYSIQUE_SECONDE);
    }
    // Les programmes d'avant ne sont pas filtrés par les découvertes : ce qu'ils proposent ne change pas.
    for (const p of [VECTEURS, QUATRIEME, CE2]) expect(p.selonLesDecouvertes, p.cle).toBe(false);
  });

  it("les gestes de l'appli rangés en plus : G_CARRE et G_UNITES, puis (23/12/2026) les compétences du calcul littéral", () => {
    // Puis (23/12/2026, l'île « Les parenthèses » dans le jeu) DIST, RECO et CANONIQUE : les onze compétences de l'île.
    // Puis (23/12/2026, isoler une grandeur et les lois affines) G_PROD_QUOT, G_ISOLER_CARRE et G_AFFINE.
    // Puis (23/12/2026, PROCHAINE-TRANCHE.md § 3) les trois gestes de Pythagore ; G_CARRES, aucun gabarit du jeu ne le fait.
    expect([...GESTES_DE_L_APPLI].sort()).toEqual(["CANONIQUE", "COMPOSE", "DIST", "DOUBLE", "FACT_COMMUN", "G_AFFINE", "G_CARRE", "G_ISOLER_CARRE", "G_PROD_QUOT", "G_PYTHA_COTE", "G_PYTHA_HYPOTENUSE", "G_PYTHA_RECIPROQUE", "G_UNITES", "IR_CARRE_MOINS", "IR_CARRE_PLUS", "IR_DIFF", "PRODUIT_NUL", "RECO", "SIGNE"]);
  });

  it("programmeParCle : un programme par sa clé, ou null", () => {
    expect(programmeParCle("physique-2nde")).toBe(PHYSIQUE_SECONDE);
    expect(programmeParCle("vecteurs")).toBe(VECTEURS);
    expect(programmeParCle("rien")).toBe(null);
    expect(programmeParCle(null)).toBe(null);
  });

  it("melangeDesProgrammes : seul, le programme même ; à plusieurs, une séance qui les mêle", () => {
    expect(melangeDesProgrammes([VECTEURS])).toBe(VECTEURS);
    const m = melangeDesProgrammes([VECTEURS, PHYSIQUE_SECONDE]);
    expect(m.cle).toBe("vecteurs+physique-2nde");
    expect(m.nom).toBe("les vecteurs et la physique de 2nde");
    expect(m.competences).toEqual([...VECTEURS.competences, ...PHYSIQUE_SECONDE.competences]);
    expect(m.pave).toBe("nombres-exacts");
    expect(m.programmes).toEqual([VECTEURS, PHYSIQUE_SECONDE]);
    expect(gabaritsDuProgramme(m).length).toBe(20);
    expect(Object.isFrozen(m)).toBe(true);
    // Il n'entre pas dans la liste des programmes.
    expect(PROGRAMMES).not.toContain(m);
  });

  it("programmesDuFait : les clés d'une séance finie, lues dans le journal", () => {
    expect(programmesDuFait("vecteurs:7/10")).toEqual(["vecteurs"]);
    expect(programmesDuFait("vecteurs+physique-2nde:9/10")).toEqual(["vecteurs", "physique-2nde"]);
    expect(programmesDuFait("physique-2nde:10/10")).toEqual(["physique-2nde"]);
    for (const illisible of [undefined, null, 3, "", "vecteurs"]) expect(programmesDuFait(illisible), String(illisible)).toEqual([]);
  });
});
