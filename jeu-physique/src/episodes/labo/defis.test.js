/*
  TESTS DE L'ATELIER DES FORMULES
  Chaque défi fabriqué à partir des cartes doit pouvoir être gagné, et le piège aussi.
*/
import { describe, it, expect } from "vitest";
import {
  DEFIS, PIEGE, CLE_DE_MEMOIRE, atomesEnLettres, questionDe, produitsSansCarte, nomsDesProduits,
  lireLeRang, ecrireLeRang, rangDemande
} from "./defis.js";
import { jugerAssemblage, jugerBilan, reactionDId } from "../../lib/chimiodex.js";
import { ecrireCote } from "../../lib/formule-chimique.js";

// Un faux localStorage, qui range dans un simple objet.
function fauxStockage(contenu = {}) {
  return {
    getItem: (cle) => contenu[cle] ?? null,
    setItem: (cle, valeur) => { contenu[cle] = valeur; }
  };
}
// Un stockage en panne, comme en navigation privée.
const stockageEnPanne = {
  getItem: () => { throw new Error("interdit"); },
  setItem: () => { throw new Error("interdit"); }
};

describe("la liste des défis", () => {
  it("dix-neuf défis : neuf molécules, le piège, neuf réactions", () => {
    expect(DEFIS).toHaveLength(19);
    expect(DEFIS.filter((d) => d.sorte === "assemblage")).toHaveLength(10);
    expect(DEFIS.filter((d) => d.sorte === "reaction")).toHaveLength(9);
    expect(new Set(DEFIS.map((d) => d.id)).size).toBe(19);
  });
  it("commence par le dihydrogène et finit par la photosynthèse", () => {
    expect(DEFIS[0].molecule.formule).toBe("H2");
    expect(DEFIS[0].atomes).toEqual(["H", "H"]);
    expect(DEFIS[18].reaction.id).toBe("reaction-photosynthese");
  });
  it("le piège arrive juste après l'ammoniac", () => {
    expect(DEFIS[2].id).toBe("mol-nh3");
    expect(DEFIS[3]).toBe(PIEGE);
  });
  it("les atomes posés sont ceux du compte", () => {
    for (const d of DEFIS.filter((x) => x.sorte === "assemblage")) {
      const compte = {};
      for (const a of d.atomes) { compte[a] = (compte[a] ?? 0) + 1; }
      expect(compte, d.id).toEqual(d.compte);
    }
  });
});

describe("chaque défi peut être gagné", () => {
  for (const d of DEFIS) {
    if (d.sorte === "assemblage" && d.molecule !== null) {
      it(d.id + " : écrire " + d.molecule.formule, () => {
        expect(jugerAssemblage(d.molecule.formule, d.compte)).toEqual({ verdict: "gagne", molecule: d.molecule });
        // « aucune » n'est jamais la bonne réponse quand une carte attend.
        expect(jugerAssemblage("aucune", d.compte).verdict).toBe("faux");
      });
    } else if (d.sorte === "reaction") {
      it(d.id + " : écrire " + ecrireCote(d.reaction.produits), () => {
        expect(jugerBilan(ecrireCote(d.reaction.produits), d.reaction).verdict).toBe("gagne");
      });
    }
  }
  it("le piège : « aucune » gagne, « HO » laisse un électron célibataire", () => {
    expect(jugerAssemblage("aucune", PIEGE.compte)).toMatchObject({ verdict: "gagne", aucune: true, pourquoi: "celibataire" });
    expect(jugerAssemblage("HO", PIEGE.compte)).toMatchObject({ verdict: "faux", motif: "celibataire" });
  });
});

describe("les phrases", () => {
  it("dit ce qu'il y a sur la table en toutes lettres", () => {
    expect(atomesEnLettres({ H: 2 })).toBe("Deux hydrogènes");
    expect(atomesEnLettres({ H: 2, O: 1 })).toBe("Deux hydrogènes et un oxygène");
    expect(atomesEnLettres({ C: 1, H: 4, O: 1 })).toBe("Un carbone, quatre hydrogènes et un oxygène");
  });
  it("pose la question de chaque sorte de défi", () => {
    expect(questionDe(DEFIS[1])).toBe("Deux hydrogènes et un oxygène. Quelle molécule forment-ils ?");
    expect(questionDe(PIEGE)).toBe("Un hydrogène et un oxygène. Quelle molécule forment-ils ?");
    expect(questionDe(DEFIS[18])).toContain("Écris ce qui sort");
  });
  it("la question du piège ne le trahit pas : elle a la forme des autres", () => {
    expect(questionDe(PIEGE).replace(/^.*?\. /, "")).toBe(questionDe(DEFIS[0]).replace(/^.*?\. /, ""));
  });
  it("seule la photosynthèse sort une molécule sans carte : le glucose", () => {
    const avec = DEFIS.filter((d) => d.sorte === "reaction" && produitsSansCarte(d.reaction).length > 0);
    expect(avec.map((d) => d.id)).toEqual(["reaction-photosynthese"]);
    expect(produitsSansCarte(avec[0].reaction)).toEqual([{ formule: "C6H12O6", nom: "glucose" }]);
  });
  it("l'indice nomme les produits, sans leurs coefficients", () => {
    expect(nomsDesProduits(reactionDId("reaction-combustion-ch4"))).toEqual(["dioxyde de carbone", "eau"]);
    expect(nomsDesProduits(reactionDId("reaction-photosynthese"))).toEqual(["glucose", "dioxygène"]);
  });
});

describe("reprendre où on s'était arrêté", () => {
  it("retient le rang, et le relit", () => {
    const stockage = fauxStockage();
    expect(lireLeRang(stockage)).toBe(0);
    expect(ecrireLeRang(stockage, 7)).toBe(true);
    expect(lireLeRang(stockage)).toBe(7);
  });
  it("accepte le rang « tout est fini », refuse le reste", () => {
    expect(lireLeRang(fauxStockage({ [CLE_DE_MEMOIRE]: '{"rang":19}' }))).toBe(19);
    for (const mauvais of ['{"rang":20}', '{"rang":-1}', '{"rang":"3"}', '{"rang":2.5}', "pas du JSON", "null", "{}"]) {
      expect(lireLeRang(fauxStockage({ [CLE_DE_MEMOIRE]: mauvais })), mauvais).toBe(0);
    }
  });
  it("ne plante pas si le navigateur refuse la mémoire", () => {
    expect(lireLeRang(stockageEnPanne)).toBe(0);
    expect(ecrireLeRang(stockageEnPanne, 3)).toBe(false);
    expect(lireLeRang(undefined)).toBe(0);
  });
  it("lit le raccourci #labo-12", () => {
    expect(rangDemande("12")).toBe(11);
    expect(rangDemande("1")).toBe(0);
    expect(rangDemande("19")).toBe(18);
    for (const mauvais of ["0", "20", "abc", "", null, undefined, "3x"]) { expect(rangDemande(mauvais), String(mauvais)).toBeNull(); }
  });
});
