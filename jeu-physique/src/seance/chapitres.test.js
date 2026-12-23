/*
  LE CHAPITRE DU MOMENT (23 décembre 2026, l'entraînement de 4e, lot 1 : PROCHAINE-TRANCHE.md partie A)
  Ce que vérifie ce fichier :
    · les cinq chapitres de 4e (leurs clés viennent de commun/chapitres-du-moment.js), leurs compétences ;
      « quatrieme » garde ses quatorze, la 3e et la 2nde ne voient rien changer ;
    · une compétence dans deux programmes : TOUTES_LES_COMPETENCES sans doublon, programmeDuGabarit rend
      toujours le premier (celui d'avant), programmesDuGabarit les rend tous ;
    · SANS RÉGLAGE, RIEN NE CHANGE ; avec « les puissances en ce moment, Pythagore vu », une séance compte
      7 exercices du chapitre et 3 rappels, un rappel dans chaque tiers ; sans chapitre vu, dix du chapitre ;
    · la progression déjà gagnée sur les cinq pui-* existants est gardée : le chapitre range ses réponses
      sous les mêmes noms ;
    · « Aujourd'hui » : la séance du jour est celle du chapitre, la découverte du jour des maths vient de
      son chapitre du parcours.
*/
import { describe, it, expect } from "vitest";
import { CHAPITRES_DU_MOMENT } from "../../../commun/chapitres-du-moment.js";
import {
  CHAPITRES, QUATRIEME, VECTEURS, PHYSIQUE_SECONDE, TOUTES_LES_COMPETENCES, GABARIT_DE_LA_SEANCE,
  programmesDeLaClasse, programmeDuGabarit, programmesDuGabarit, seanceDuChapitre,
} from "./programmes.js";
import { tirerUnItem, progressionNeuve, ranger } from "./seance.js";
import { journeeDe } from "./aujourdhui.js";
import { creerHasard } from "../olympiade/hasard.js";
import { QUATRIEME_MATHS } from "../parcours/quatrieme-maths.js";

const PUISSANCES_ET_PYTHAGORE = { "4e-puissances": "en-ce-moment", "4e-triangles": "vu" };

describe("les chapitres de 4e", () => {
  it("cinq chapitres de 4e (puis trois de 2nde, le 23/12), aux clés de commun/chapitres-du-moment.js", () => {
    expect(CHAPITRES.map((c) => c.cle)).toEqual(CHAPITRES_DU_MOMENT.map((c) => c.cle));
    expect(CHAPITRES.filter((c) => c.chapitreDe === "4e")).toHaveLength(5);
    for (const c of CHAPITRES.filter((c) => c.chapitreDe === "4e")) {
      for (const id of c.competences) expect(GABARIT_DE_LA_SEANCE[id], `${c.cle} : ${id}`).toBeDefined();
      expect(QUATRIEME_MATHS.chapitres.map((ch) => ch.titre), c.cle).toContain(c.titreDuParcours);
    }
    expect(CHAPITRES[0].competences).toEqual(["pui-valeur", "pui-base-negative", "pui-petits-exposants", "pui-dix-negatif", "pui-produit", "pui-quotient", "pui-puissance", "pui-prefixe", "pui-scientifique", "pui-sci-ecrire"]);
    expect(CHAPITRES[4].competences).toEqual(["pyth-hypotenuse", "pyth-cote", "pyth-reciproque"]);
  });

  it("« quatrieme » garde sa clé et ses quatorze compétences ; la 4e, la 3e et la 2nde reçoivent ce qu'elles recevaient", () => {
    expect(QUATRIEME.competences).toHaveLength(14);
    expect(programmesDeLaClasse("4e")).toEqual([QUATRIEME]);
    expect(programmesDeLaClasse("3e")).toEqual([QUATRIEME]);
    expect(programmesDeLaClasse("2nde")).toEqual([VECTEURS, PHYSIQUE_SECONDE]);
  });

  it("une compétence dans deux programmes : listée une fois ; programmeDuGabarit rend le premier, programmesDuGabarit tous", () => {
    expect(new Set(TOUTES_LES_COMPETENCES).size).toBe(TOUTES_LES_COMPETENCES.length);
    for (const id of ["pui-base-negative", "pui-petits-exposants", "pui-puissance", "pui-prefixe", "pui-sci-ecrire", "pyth-reciproque"]) expect(TOUTES_LES_COMPETENCES).toContain(id);
    expect(programmeDuGabarit("pui-valeur")).toBe(QUATRIEME);
    expect(programmesDuGabarit("pui-valeur").map((p) => p.cle)).toEqual(["quatrieme", "4e-puissances"]);
    expect(programmeDuGabarit("pui-sci-ecrire").cle).toBe("4e-puissances");
    expect(programmeDuGabarit("pyth-reciproque").cle).toBe("4e-triangles");
  });
});

describe("la séance d'un chapitre : 7 + 3", () => {
  it("sans réglage, ou sans chapitre « en ce moment », ou pour une autre classe : rien (la séance d'avant)", () => {
    for (const r of [null, undefined, {}, { "4e-triangles": "vu" }, { inconnu: "en-ce-moment" }]) expect(seanceDuChapitre("4e", r)).toBeNull();
    for (const classe of ["3e", "2nde", "CE2", null]) expect(seanceDuChapitre(classe, PUISSANCES_ET_PYTHAGORE)).toBeNull();
  });

  it("les puissances en ce moment, Pythagore vu : le plan a un rappel dans chaque tiers", () => {
    const s = seanceDuChapitre("4e", PUISSANCES_ET_PYTHAGORE);
    expect(s.cle).toBe("4e-puissances");
    expect(s.groupes.chapitre).toEqual(CHAPITRES[0].competences);
    expect(s.groupes.rappel).toEqual(CHAPITRES[4].competences);
    expect(s.plan).toEqual(["chapitre", "chapitre", "rappel", "chapitre", "chapitre", "rappel", "chapitre", "chapitre", "rappel", "chapitre"]);
    for (let graine = 1; graine <= 200; graine++) {
      const plan = seanceDuChapitre("4e", PUISSANCES_ET_PYTHAGORE, creerHasard(graine)).plan;
      const rappels = plan.flatMap((g, rang) => (g === "rappel" ? [rang] : []));
      expect(rappels).toHaveLength(3);
      expect([rappels[0] >= 1 && rappels[0] <= 3, rappels[1] >= 4 && rappels[1] <= 6, rappels[2] >= 7 && rappels[2] <= 9]).toEqual([true, true, true]);
    }
  });

  it("sans chapitre vu, dix exercices du chapitre ; un chapitre vu qui est aussi celui du moment ne compte pas en rappel", () => {
    expect(seanceDuChapitre("4e", { "4e-puissances": "en-ce-moment" }).plan.every((g) => g === "chapitre")).toBe(true);
    expect(seanceDuChapitre("4e", { "4e-puissances": "en-ce-moment" }).groupes.rappel).toEqual([]);
  });

  it("sur 100 séances jouées par l'engin : 7 exercices du chapitre, 3 rappels de Pythagore, aux places du plan", () => {
    for (let graine = 1; graine <= 100; graine++) {
      const hasard = creerHasard(graine);
      const s = seanceDuChapitre("4e", PUISSANCES_ET_PYTHAGORE, hasard);
      const p = progressionNeuve();
      const gabarits = [];
      for (let rang = 0; rang < 10; rang++) {
        const item = tirerUnItem(p, hasard, Date.parse("2026-12-23T10:00:00Z"), s, null, rang);
        gabarits.push(item.gabarit);
        ranger(p, item, { verdict: "juste", erreur: null }, 8000, new Date(Date.parse("2026-12-23T10:00:00Z") + rang * 60000).toISOString());
        expect(s.groupes[s.plan[rang]], `rang ${rang}`).toContain(item.gabarit);
      }
      expect(gabarits.filter((g) => CHAPITRES[0].competences.includes(g))).toHaveLength(7);
      expect(gabarits.filter((g) => g.startsWith("pyth-"))).toHaveLength(3);
    }
  });

  it("sans rang (un appel d'avant), tout le programme : l'engin tire comme avant", () => {
    const s = seanceDuChapitre("4e", PUISSANCES_ET_PYTHAGORE, creerHasard(1));
    const item = tirerUnItem(progressionNeuve(), creerHasard(2), Date.now(), s);
    expect(s.competences).toContain(item.gabarit);
  });

  it("la progression gagnée sur les pui-* d'avant est gardée : le chapitre range sous les mêmes noms", () => {
    const tentative = (i) => ({ juste: true, code: null, temps: 8000, mode: "trous", date: `2026-12-2${i % 2}T10:00:00.000Z` });
    const p = { ...progressionNeuve(), competences: { "pui-valeur": { tentatives: Array.from({ length: 10 }, (_, i) => tentative(i)) } } };
    const s = seanceDuChapitre("4e", { "4e-puissances": "en-ce-moment" }, creerHasard(3));
    let vu = false;
    for (let essai = 0; essai < 200 && !vu; essai++) {
      const item = tirerUnItem(p, creerHasard(100 + essai), Date.now(), s, null, 0);
      if (item.gabarit !== "pui-valeur") continue;
      ranger(p, item, { verdict: "juste", erreur: null }, 5000, "2026-12-23T11:00:00.000Z");
      vu = true;
    }
    expect(vu).toBe(true);
    // La fenêtre de l'engin garde les dix dernières : la nouvelle réponse rejoint les neuf d'avant.
    const t = p.competences["pui-valeur"].tentatives;
    expect(t).toHaveLength(10);
    expect(t.at(-1).date).toBe("2026-12-23T11:00:00.000Z");
    expect(t.slice(0, 9).every((x) => x.date.startsWith("2026-12-2") && x.date.endsWith("T10:00:00.000Z"))).toBe(true);
    expect(Object.keys(p.competences)).toEqual(["pui-valeur"]);
  });
});

describe("« Aujourd'hui » suit le chapitre du moment", () => {
  const maintenant = new Date("2026-12-23T10:00:00");
  const hier = { jour: "2026-12-22", discipline: "physique-chimie" };   // hier la physique : aujourd'hui les maths

  it("sans réglage, la séance du jour reste celle du calcul de 4e", () => {
    expect(journeeDe({ classe: "4e" }, { maintenant, hier }).entrainement.programme).toBe("quatrieme");
    expect(journeeDe({ classe: "4e", chapitres: {} }, { maintenant, hier }).entrainement.programme).toBe("quatrieme");
  });

  it("avec un chapitre du moment : la séance du chapitre, et la découverte des maths dans son chapitre du parcours", () => {
    const j = journeeDe({ classe: "4e", chapitres: PUISSANCES_ET_PYTHAGORE }, { maintenant, hier });
    expect(j.entrainement).toMatchObject({ programme: "4e-puissances", nomDuProgramme: "les puissances" });
    expect(j.discipline).toBe("maths");
    const etapes = QUATRIEME_MATHS.chapitres.find((c) => c.titre === "Les puissances").etapes;
    expect(etapes).toContain(j.decouverte.etape);
  });

  it("un élève de 3e ou de 2nde ne voit aucun changement, même avec un réglage", () => {
    for (const classe of ["3e", "2nde"]) {
      const avec = journeeDe({ classe, chapitres: PUISSANCES_ET_PYTHAGORE }, { maintenant, hier });
      const sans = journeeDe({ classe }, { maintenant, hier });
      expect(avec).toEqual(sans);
    }
  });
});

// La seconde (23 décembre 2026, le calcul littéral de seconde) : la même mécanique, trois chapitres.
describe("le chapitre du moment de la 2nde", () => {
  const LITTERAL_ET_VECTEURS = { "2nde-litteral": "en-ce-moment", "2nde-vecteurs": "vu" };

  it("sans réglage, la 2nde garde exactement sa séance : les vecteurs et la physique, sans le calcul littéral", () => {
    expect(programmesDeLaClasse("2nde")).toEqual([VECTEURS, PHYSIQUE_SECONDE]);
    expect(seanceDuChapitre("2nde", null)).toBeNull();
    expect(seanceDuChapitre("2nde", { "2nde-vecteurs": "vu" })).toBeNull();
    const maintenant = new Date("2026-12-23T10:00:00");
    expect(["vecteurs", "physique-2nde"]).toContain(journeeDe({ classe: "2nde" }, { maintenant }).entrainement.programme);
  });

  it("le calcul littéral en ce moment, les vecteurs vus : 7 et 3 sur 100 séances jouées par l'engin", () => {
    for (let graine = 1; graine <= 100; graine++) {
      const hasard = creerHasard(graine);
      const s = seanceDuChapitre("2nde", LITTERAL_ET_VECTEURS, hasard);
      const p = progressionNeuve();
      const joues = [];
      for (let rang = 0; rang < 10; rang++) {
        const item = tirerUnItem(p, hasard, Date.parse("2026-12-23T10:00:00Z"), s, null, rang);
        joues.push(item.gabarit);
        ranger(p, item, { verdict: "juste", erreur: null }, 8000, new Date(Date.parse("2026-12-23T10:00:00Z") + rang * 60000).toISOString());
      }
      expect(joues.filter((g) => g.startsWith("lit2-"))).toHaveLength(7);
      expect(joues.filter((g) => g.startsWith("vec-"))).toHaveLength(3);
    }
  });

  it("la physique peut servir de rappel, et le chapitre « la physique » est ouvert en entier (sans pont découverte)", () => {
    const s = seanceDuChapitre("2nde", { "2nde-physique": "en-ce-moment", "2nde-litteral": "vu" });
    expect(s.chapitre.selonLesDecouvertes).toBe(false);
    // Le chapitre « la physique » ajoute, depuis le 23/12/2026, isoler une grandeur (absent du programme servi sans réglage).
    expect(s.groupes.chapitre).toEqual([...PHYSIQUE_SECONDE.competences, "iso-produit", "iso-carre"]);
    expect(s.groupes.rappel.every((id) => id.startsWith("lit2-"))).toBe(true);
  });

  it("« Aujourd'hui » propose la séance du chapitre", () => {
    expect(journeeDe({ classe: "2nde", chapitres: LITTERAL_ET_VECTEURS }, { maintenant: new Date("2026-12-23T10:00:00") }).entrainement).toMatchObject({ programme: "2nde-litteral", nomDuProgramme: "le calcul littéral" });
  });
});

describe("les compétences de l'ancienne appli, rangées en double (le calcul littéral de seconde)", () => {
  const item = (id, coefficients) => ({ gabarit: id, coefficients, facon: "trous" });
  const quand = (i) => new Date(Date.parse("2026-12-23T10:00:00Z") + i * 60000).toISOString();

  it("une réponse à lit2-carre-plus est rangée sous IR_CARRE_PLUS, en forme nue (jamais « habillée »)", () => {
    const p = progressionNeuve();
    ranger(p, item("lit2-carre-plus", { a: 3, b: 4 }), { verdict: "faux", erreur: "DP_OUBLIE" }, 9000, quand(0));
    expect(Object.keys(p.competences).sort()).toEqual(["IR_CARRE_PLUS", "lit2-carre-plus"]);
    expect(p.competences.IR_CARRE_PLUS.tentatives[0]).toMatchObject({ juste: false, code: "DP_OUBLIE", forme: "nue" });
    expect(p.historique.at(-1).forme).toBe("nue");
  });

  it("l'identité factorisée range sous la compétence de l'identité tirée ; la double distributivité sous DOUBLE et SIGNE", () => {
    const p = progressionNeuve();
    ranger(p, item("lit2-factoriser-identite", { sorte: "moins", a: 2, b: 3 }), { verdict: "juste", erreur: null }, 9000, quand(0));
    ranger(p, item("lit2-double", { a: 2, b: 3, c: 1, d: -5 }), { verdict: "juste", erreur: null }, 9000, quand(1));
    // Et RECO (23/12/2026, l'étape p8 de l'île) : factoriser avec une identité, c'est l'avoir reconnue.
    expect(Object.keys(p.competences).sort()).toEqual(["DOUBLE", "IR_CARRE_MOINS", "RECO", "SIGNE", "lit2-double", "lit2-factoriser-identite"]);
  });

  it("quand IR_CARRE_PLUS devient maîtrisée, le jeu note « validees » (l'île « Les parenthèses » se dore), une seule fois", () => {
    const p = progressionNeuve();
    for (let i = 0; i < 9; i++) ranger(p, item("lit2-carre-plus", { a: 3, b: i + 1 }), { verdict: "juste", erreur: null }, 9000, quand(i));
    expect(p.validees ?? {}).not.toHaveProperty("IR_CARRE_PLUS");
    ranger(p, item("lit2-carre-plus", { a: 2, b: 5 }), { verdict: "juste", erreur: null }, 9000, quand(9));
    expect(p.validees.IR_CARRE_PLUS).toBe(quand(9));
    ranger(p, item("lit2-carre-plus", { a: 2, b: 7 }), { verdict: "juste", erreur: null }, 9000, quand(10));
    expect(p.validees.IR_CARRE_PLUS).toBe(quand(9));   // la première date reste
  });

  it("une progression dont « validees » est abîmé n'est pas touchée", () => {
    const p = { ...progressionNeuve(), validees: "abîmé" };
    for (let i = 0; i < 10; i++) ranger(p, item("lit2-carre-plus", { a: 3, b: i + 1 }), { verdict: "juste", erreur: null }, 9000, quand(i));
    expect(p.validees).toBe("abîmé");
  });
});
