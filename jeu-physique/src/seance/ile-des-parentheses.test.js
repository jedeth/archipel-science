/*
  L'ÎLE « LES PARENTHÈSES » SE JOUE DANS LE JEU (23 décembre 2026, PROCHAINE-TRANCHE.md partie B ;
  journal/2026-12-23-tout-dans-le-jeu.md). Chaque étape p1 à p11 ouvre « Ma séance » sur un programme à
  elle (programmes.js, ILE_DES_PARENTHESES) ; ses réponses avancent la compétence de l'ancienne appli que
  l'étape porte (carte/parentheses.js : DIST, SIGNE… : les noms ne changent pas). Et le gabarit neuf de
  l'étape p11, la forme canonique (lit1-canonique), sur 600 tirages.
*/
import { describe, it, expect } from "vitest";
import { ILE_DES_PARENTHESES, programmeDeLEtape, programmesDeLaClasse, programmeDuGabarit, GABARIT_DE_LA_SEANCE } from "./programmes.js";
import { tirerUnItem, progressionNeuve, ranger } from "./seance.js";
import { ETAPES_DES_PARENTHESES } from "../carte/parentheses.js";
import { creerHasard } from "../olympiade/hasard.js";
import { fabriquerItem, jugerDesChamps, latexDe, texteDe } from "../olympiade/gabarits.js";
import { GABARIT_LITTERAL_SECONDE } from "../olympiade/litteral-seconde.js";

const QUAND = "2026-12-23T10:00:00.000Z";

describe("les onze étapes de l'île, onze programmes de la séance", () => {
  it("une étape, un programme, « parentheses-p1 » à « parentheses-p11 », qui ne sert aucune classe", () => {
    expect(ETAPES_DES_PARENTHESES.map((e) => e.id)).toEqual(ILE_DES_PARENTHESES.map((p) => p.etapeDeLIle));
    for (const etape of ETAPES_DES_PARENTHESES) {
      const p = programmeDeLEtape(etape.id);
      expect(p?.cle).toBe(`parentheses-${etape.id}`);
      expect(p.classes).toEqual([]);
      for (const id of p.competences) expect(GABARIT_DE_LA_SEANCE[id], id).toBeDefined();
    }
    expect(programmeDeLEtape("ep1")).toBeNull();
    // Aucune classe ne les reçoit d'office ; les compétences gardent leur premier programme.
    for (const classe of ["2nde", "4e", "3e", "1re", "CE2", null]) {
      for (const p of programmesDeLaClasse(classe)) expect(p.etapeDeLIle, `${classe} : ${p.cle}`).toBeUndefined();
    }
    expect(programmeDuGabarit("lit-developper").cle).toBe("quatrieme");
    expect(programmeDuGabarit("lit2-double").cle).toBe("2nde-litteral");
  });

  it("chaque étape, 60 exercices de sa série : rangés, ils avancent la compétence de l'étape (et p2 n'a que des moins devant la parenthèse)", () => {
    for (const etape of ETAPES_DES_PARENTHESES) {
      const programme = programmeDeLEtape(etape.id);
      const p = progressionNeuve();
      const hasard = creerHasard(etape.id.length * 7919 + Number(etape.id.slice(1)));
      for (let i = 0; i < 60; i++) {
        const item = tirerUnItem(p, hasard, Date.parse(QUAND), programme, null, i % 10);
        expect(programme.competences, etape.id).toContain(item.gabarit);
        if (etape.id === "p2") expect(item.coefficients.k, "p2 : un moins devant la parenthèse").toBeLessThan(0);
        if (["p5", "p6", "p7"].includes(etape.id) && item.gabarit === "lit2-factoriser-identite") {
          expect(item.coefficients.sorte).toBe({ p5: "plus", p6: "moins", p7: "diff" }[etape.id]);
        }
        // La compétence de l'étape avance (une progression neuve : la fenêtre d'une compétence garde dix réponses).
        const seule = ranger(progressionNeuve(), item, { verdict: "juste", erreur: null }, 8000, QUAND);
        expect(seule.competences[etape.geste]?.tentatives.length, `${etape.id} : ${etape.geste} avance (${item.gabarit})`).toBe(1);
        ranger(p, item, { verdict: "juste", erreur: null }, 8000, QUAND);
      }
      // Soixante réponses justes : la compétence est maîtrisée, l'étape se dore.
      expect(p.validees?.[etape.geste], `${etape.id} : ${etape.geste} dans validees`).toBe(QUAND);
    }
  });

  it("lit-developper range DIST, et SIGNE quand un moins est devant la parenthèse", () => {
    const g = GABARIT_DE_LA_SEANCE["lit-developper"];
    expect(g.gestesNusDe({ k: 3, a: 2 })).toEqual(["DIST"]);
    expect(g.gestesNusDe({ k: -3, a: 2 })).toEqual(["DIST", "SIGNE"]);
  });
});

describe("lit1-canonique : x² + bx + c = (x + p)² + q", () => {
  const g = GABARIT_LITTERAL_SECONDE["lit1-canonique"];

  it("600 tirages : l'attendu, recalculé en développant (x + p)² + q, redonne le trinôme ; aucune erreur égale à la réponse, ni deux erreurs égales", () => {
    for (let graine = 1; graine <= 600; graine++) {
      const item = fabriquerItem(g, graine * 104729, "saisie");
      const { b, c } = item.coefficients;
      const p = Number(item.attendu.x), q = Number(item.attendu.y);
      // (x + p)² + q = x² + 2p·x + p² + q.
      expect(2 * p, `graine ${graine}`).toBe(b);
      expect(p * p + q).toBe(c);
      expect(Number.isInteger(p) && p !== 0).toBe(true);
      const cles = item.erreurs.map((e) => texteDe(e.valeur));
      expect(cles, `graine ${graine}`).not.toContain(texteDe(item.attendu));
      expect(new Set(cles).size).toBe(cles.length);
      for (const e of item.erreurs) expect(["CANO_MOITIE", "CANO_CARRE", "CANO_SIGNE"]).toContain(e.code);
    }
  });

  it("l'écriture : « (x − 3)² − 4 », « (x + 2)² », jamais « + (−3) »", () => {
    expect(latexDe({ sorte: "couple", x: "-3", y: "-4", ecriture: "canonique" })).toBe("\\left(x - 3\\right)^{2} - 4");
    expect(latexDe({ sorte: "couple", x: "2", y: "0", ecriture: "canonique" })).toBe("\\left(x + 2\\right)^{2}");
    expect(latexDe({ sorte: "couple", x: "1", y: "5", ecriture: "canonique" })).toBe("\\left(x + 1\\right)^{2} + 5");
  });

  it("jugée par le vrai Giac : la bonne réponse, le signe inversé (CANO_SIGNE), le carré oublié (CANO_CARRE), une case vide", async () => {
    const { giacPourLesEssais } = await import("../lib/giac-pour-les-essais.js");
    const interroger = await giacPourLesEssais();
    const item = fabriquerItem({ ...g, tirer: () => ({ b: -6, c: 5 }) }, 1, "saisie");
    expect(item.attendu).toMatchObject({ x: "-3", y: "-4", ecriture: "canonique" });
    expect(await jugerDesChamps(item, { x: "-3", y: "-4" }, interroger)).toEqual({ verdict: "juste", erreur: null });
    expect((await jugerDesChamps(item, { x: "3", y: "-4" }, interroger)).erreur).toBe("CANO_SIGNE");
    expect((await jugerDesChamps(item, { x: "-3", y: "5" }, interroger)).erreur).toBe("CANO_CARRE");
    expect((await jugerDesChamps(item, { x: "-6", y: "5" }, interroger)).erreur).toBe("CANO_MOITIE");
    expect(await jugerDesChamps(item, { x: "-3", y: "" }, interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "case-vide" });
  }, 60000);
});
