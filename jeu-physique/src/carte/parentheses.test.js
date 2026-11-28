// Les essais de parentheses.js : le lien entre l'île « Les parenthèses » et l'appli hôte.
import { describe, it, expect } from "vitest";
import { LIGNES } from "./episodes.js";
import { ILE_DE, LIENS, etatsDuJeu, liensDe } from "./monde.js";
import {
  ETAPES_DES_PARENTHESES,
  gesteDeLEtape,
  estUneEtapeDesParentheses,
  etapesDorees,
  traversesAvecLesParentheses,
  phraseDuCompte,
  compteDeLEtape,
} from "./parentheses.js";

describe("les onze étapes de l'île", () => {
  it("vont dans l'ordre de la ligne, une compétence chacune", () => {
    const ligne = LIGNES.find((l) => l.cle === "parentheses");
    expect(ETAPES_DES_PARENTHESES.map((etape) => etape.id)).toEqual(ligne.episodes.map((e) => e.id));
    expect(ETAPES_DES_PARENTHESES).toHaveLength(11);
    // Onze compétences différentes.
    expect(new Set(ETAPES_DES_PARENTHESES.map((etape) => etape.geste)).size).toBe(11);
  });

  it("portent les noms de compétence de l'appli de la famille", () => {
    // Cette table est le contrat avec l'hôte : c'est sa porte (« /?geste=DIST ») qui lit ces noms.
    expect(Object.fromEntries(ETAPES_DES_PARENTHESES.map((etape) => [etape.id, etape.geste]))).toEqual({
      p1: "DIST", p2: "SIGNE", p3: "DOUBLE", p4: "FACT_COMMUN", p5: "IR_CARRE_PLUS", p6: "IR_CARRE_MOINS",
      p7: "IR_DIFF", p8: "RECO", p9: "COMPOSE", p10: "PRODUIT_NUL", p11: "CANONIQUE",
    });
  });

  it("sont toutes sur l'île des parenthèses", () => {
    for (const etape of ETAPES_DES_PARENTHESES) expect(ILE_DE[etape.id].cle, etape.id).toBe("parentheses");
  });

  it("gesteDeLEtape : la compétence d'une étape, null pour tout le reste", () => {
    expect(gesteDeLEtape("p5")).toBe("IR_CARRE_PLUS");
    expect(gesteDeLEtape("p11")).toBe("CANONIQUE");
    for (const autre of ["ep1", "x6", "p12", "p0", "", null, undefined, "constructor"]) {
      expect(gesteDeLEtape(autre), String(autre)).toBe(null);
      expect(estUneEtapeDesParentheses(autre), String(autre)).toBe(false);
    }
    expect(estUneEtapeDesParentheses("p1")).toBe(true);
  });
});

describe("les étapes dorées : c'est l'hôte qui le dit", () => {
  const lecture = { validees: ["SIGNE", "DIST", "IR_CARRE_PLUS", "UN_GESTE_INCONNU"], comptes: {} };

  it("une étape est dorée quand sa compétence est validée chez l'hôte", () => {
    expect(etapesDorees(lecture)).toEqual(["p1", "p2", "p5"]);
  });

  it("sans lecture (pas d'hôte, pas de réseau, personne de connecté) : aucune", () => {
    expect(etapesDorees(null)).toEqual([]);
    expect(etapesDorees({ validees: [], comptes: {} })).toEqual([]);
  });

  it("s'ajoutent à ce qui est traversé, sans toucher au reste", () => {
    expect(traversesAvecLesParentheses(["ep1", "m2", "x3"], lecture)).toEqual(["ep1", "m2", "x3", "p1", "p2", "p5"]);
    expect(traversesAvecLesParentheses(["ep1"], null)).toEqual(["ep1"]);
  });

  it("la carte ne tient pas de second compte : une étape de l'île notée dans le carnet ne compte pas", () => {
    // Le carnet du jeu ne note jamais ces étapes. S'il en contenait une (carnet retouché,
    // version future), elle ne dorerait rien : seul l'hôte décide.
    expect(traversesAvecLesParentheses(["ep1", "p3", "p9"], lecture)).toEqual(["ep1", "p1", "p2", "p5"]);
    expect(traversesAvecLesParentheses(["p3"], null)).toEqual([]);
  });

  it("ne change pas la liste qu'on lui donne", () => {
    const traverses = ["ep1", "p3"];
    traversesAvecLesParentheses(traverses, lecture);
    expect(traverses).toEqual(["ep1", "p3"]);
  });

  it("le sentier s'ouvre au fil des étapes dorées, l'embranchement après la huitième", () => {
    const etats = etatsDuJeu(traversesAvecLesParentheses([], lecture));
    expect(etats.p1).toBe("traverse");
    expect(etats.p2).toBe("traverse");
    expect(etats.p3).toBe("ouvert");
    expect(etats.p4).toBe("envue");
    // Une étape dorée loin devant : l'hôte l'a validée, elle est dorée, et ouvre la suivante.
    expect(etats.p5).toBe("traverse");
    expect(etats.p6).toBe("ouvert");
    const tout = { validees: ETAPES_DES_PARENTHESES.slice(0, 8).map((etape) => etape.geste), comptes: {} };
    const apres = etatsDuJeu(traversesAvecLesParentheses([], tout));
    expect(apres.p9).toBe("ouvert");
    expect(apres.p11).toBe("ouvert");
    expect(apres.p10).toBe("envue");
  });
});

describe("les trois ponts de l'île", () => {
  it("relient le calcul aux sciences", () => {
    const ponts = LIENS.filter((lien) => lien.entre.some((nom) => estUneEtapeDesParentheses(nom)));
    expect(ponts.map((lien) => lien.entre.join("-")).sort()).toEqual(["p1-ep1", "p11-m4", "p5-m1"]);
  });

  it("un pont s'allume quand l'hôte a validé la compétence et que l'épisode est traversé", () => {
    const lecture = { validees: ["DIST"], comptes: {} };
    const sans = liensDe("p1", traversesAvecLesParentheses([], lecture));
    expect(sans.find((lien) => lien.autre === "ep1").allume).toBe(false);
    const avec = liensDe("p1", traversesAvecLesParentheses(["ep1"], lecture));
    expect(avec.find((lien) => lien.autre === "ep1").allume).toBe(true);
    // Vu de l'épisode du ressort, c'est le même pont.
    expect(liensDe("ep1", traversesAvecLesParentheses(["ep1"], lecture)).find((lien) => lien.autre === "p1").allume).toBe(true);
  });
});

describe("le compte des dernières réponses", () => {
  it("s'écrit en une phrase", () => {
    expect(phraseDuCompte({ justes: 7, sur: 10 })).toBe("7 réussites sur tes 10 dernières réponses");
    expect(phraseDuCompte({ justes: 1, sur: 4 })).toBe("1 réussite sur tes 4 dernières réponses");
    expect(phraseDuCompte({ justes: 0, sur: 3 })).toBe("Pas encore de réussite sur tes 3 dernières réponses");
    expect(phraseDuCompte({ justes: 1, sur: 1 })).toBe("1 réussite sur ta première réponse");
    expect(phraseDuCompte({ justes: 0, sur: 1 })).toBe("Pas encore de réussite sur ta première réponse");
  });

  it("est donné pour une étape pas encore dorée qui a des réponses", () => {
    const lecture = { validees: ["DIST"], comptes: { DIST: { justes: 9, sur: 10 }, DOUBLE: { justes: 7, sur: 10 } } };
    expect(compteDeLEtape("p3", lecture)).toBe("7 réussites sur tes 10 dernières réponses");
  });

  it("n'est pas donné pour une étape dorée, sans réponse, hors de l'île ou sans lecture", () => {
    const lecture = { validees: ["DIST"], comptes: { DIST: { justes: 2, sur: 10 }, DOUBLE: { justes: 7, sur: 10 } } };
    expect(compteDeLEtape("p1", lecture)).toBe(null);    // dorée pour toujours, même si le compte a baissé
    expect(compteDeLEtape("p2", lecture)).toBe(null);    // jamais jouée
    expect(compteDeLEtape("ep1", lecture)).toBe(null);
    expect(compteDeLEtape("p3", null)).toBe(null);
  });
});
