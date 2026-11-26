/*
  TESTS DES MOTS DE L'ATELIER
  Chaque verdict que la table peut rendre doit avoir ses mots, et les nombres cités dans une
  phrase doivent être ceux du verdict.
*/
import { describe, it, expect } from "vitest";
import {
  calculDesGants, retourDAssemblage, retourDuBilan, indiceDesProduits,
  gainDeMolecule, gainDeReaction, gainDuPiege
} from "./phrases.js";
import { DEFIS, PIEGE } from "./defis.js";
import { jugerAssemblage, jugerBilan, compterLesGants, moleculeDId, reactionDId } from "../../lib/chimiodex.js";

const EAU = { H: 2, O: 1 };
const DECOLLAGE = reactionDId("reaction-combustion-h2");
const GAZ = reactionDId("reaction-combustion-ch4");
const tout = (retour) => retour.lignes.join(" ");

describe("le calcul des gants", () => {
  it("s'écrit comme on le poserait", () => {
    expect(calculDesGants(compterLesGants({ H: 1, O: 1 }))).toBe("1 + 2 = 3");
    expect(calculDesGants(compterLesGants(EAU))).toBe("2 × 1 + 2 = 4");
    expect(calculDesGants(compterLesGants({ C: 2, H: 6 }))).toBe("2 × 4 + 6 × 1 = 14");
  });
});

describe("les retours d'un assemblage", () => {
  it("rien d'écrit, ou illisible : un indice, pas une faute", () => {
    expect(retourDAssemblage(jugerAssemblage("", EAU)).ton).toBe("indice");
    const illisible = retourDAssemblage(jugerAssemblage("2", EAU));
    expect(illisible.ton).toBe("indice");
    expect(illisible.lignes[0]).toBe(jugerAssemblage("2", EAU).message);
  });
  it("un +, un coefficient : un indice", () => {
    expect(tout(retourDAssemblage(jugerAssemblage("H2 + O", EAU)))).toContain("pas de +");
    expect(tout(retourDAssemblage(jugerAssemblage("2 H2O", EAU)))).toContain("Pas de coefficient");
  });
  it("pas les mêmes atomes : le tableau des deux comptes", () => {
    const retour = retourDAssemblage(jugerAssemblage("HO2", EAU));
    expect(retour.ton).toBe("faux");
    expect(retour.tableau.entetes).toEqual(["Sur la table", "Dans ta formule"]);
    expect(retour.tableau.lignes).toEqual([
      { element: "H", avant: 2, apres: 1, egal: false },
      { element: "O", avant: 1, apres: 2, egal: false }
    ]);
  });
  it("« aucune » à tort : montre que les gants tombent juste", () => {
    const retour = retourDAssemblage(jugerAssemblage("aucune", EAU));
    expect(retour.ton).toBe("faux");
    expect(tout(retour)).toContain("2 × 1 + 2 = 4 gants");
  });
  it("HO : parle de l'électron célibataire et propose « aucune »", () => {
    const retour = retourDAssemblage(jugerAssemblage("HO", PIEGE.compte));
    expect(tout(retour)).toContain("1 + 2 = 3, un nombre impair");
    expect(tout(retour)).toContain("électron célibataire");
    expect(tout(retour)).toContain("« aucune »");
  });
  it("chaque motif a ses mots", () => {
    const gants = compterLesGants(EAU);
    for (const motif of ["vide", "plusieurs", "coefficient", "inconnue", "aucune-a-tort", "celibataire", "gants-libres", "morceaux", "quadruple"]) {
      const retour = retourDAssemblage({ verdict: "faux", motif, gants });
      expect(retour.lignes.length, motif).toBeGreaterThan(0);
      expect(tout(retour), motif).not.toContain("Je n'ai pas su juger");
      expect(tout(retour), motif).not.toContain("undefined");
    }
  });
});

describe("les retours d'un bilan", () => {
  it("Lavoisier : le tableau avant, après, et les points", () => {
    const retour = retourDuBilan(jugerBilan("H2O", DECOLLAGE), DECOLLAGE);
    expect(retour.ton).toBe("faux");
    expect(retour.tableau.entetes).toEqual(["Avant", "Après"]);
    expect(retour.tableau.lignes).toEqual([
      { element: "H", avant: 4, apres: 2, egal: false },
      { element: "O", avant: 2, apres: 1, egal: false }
    ]);
    expect(tout(retour)).toContain("Points : 4 avant, 2 après.");
  });
  it("atomes conservés mais autre chose : le dit, sans tableau", () => {
    // CH4 + 2 O2 : rendre les réactifs tels quels conserve tout, mais ce n'est pas la réaction.
    const retour = retourDuBilan(jugerBilan("CH4 + 2 O2", GAZ), GAZ);
    expect(retour.tableau).toBeNull();
    expect(tout(retour)).toContain("8 points avant comme après");
    expect(tout(retour)).toContain("déjà gagnées");
  });
  it("une molécule sans carte est nommée", () => {
    // 2 H2 + O2 → H4O2 : les comptes y sont, la carte non.
    const retour = retourDuBilan(jugerBilan("H4O2", DECOLLAGE), DECOLLAGE);
    expect(tout(retour)).toContain("n'a pas de carte");
    expect(retour.formules).toEqual(["H4O2"]);
    // Dans une phrase, la formule s'écrirait sans ses indices : elle n'y est pas.
    expect(tout(retour)).not.toContain("H4O2");
  });
  it("le coup de pouce n'arrive qu'à la deuxième erreur", () => {
    const verdict = jugerBilan("H2O", DECOLLAGE);
    expect(tout(retourDuBilan(verdict, DECOLLAGE, 1))).not.toContain("Indice");
    expect(tout(retourDuBilan(verdict, DECOLLAGE, 2))).toContain("Indice : une seule sorte de molécule sort. Son nom : eau.");
  });
  it("l'indice nomme les produits sans jamais donner une formule", () => {
    expect(indiceDesProduits(GAZ)).toBe("Indice : deux sortes de molécules sortent. Leurs noms : dioxyde de carbone et eau.");
    for (const defi of DEFIS.filter((d) => d.sorte === "reaction")) {
      const indice = indiceDesProduits(defi.reaction);
      for (const terme of defi.reaction.produits) { expect(indice, defi.id).not.toContain(terme.formule); }
    }
  });
  it("chaque motif a ses mots", () => {
    for (const texte of ["", "2", "H2 -> H2O", "aucune", "H2O", "CH4 + 2 O2"]) {
      const retour = retourDuBilan(jugerBilan(texte, GAZ), GAZ, 3);
      expect(retour.lignes.length, texte).toBeGreaterThan(0);
      expect(tout(retour), texte).not.toContain("Je n'ai pas su juger");
      expect(tout(retour), texte).not.toContain("undefined");
    }
  });
});

describe("les gains", () => {
  it("l'eau : son nom, sa formule, ses points et ses trois cases", () => {
    const gain = gainDeMolecule(moleculeDId("mol-h2o"));
    expect(gain).toMatchObject({ sorte: "molecule", nom: "EAU", surnom: "LA BRAQUEUSE ET SES DEUX BOXEURS", formule: "H2O" });
    expect(gain.cases).toHaveLength(4);
    expect(gain.cases[0]).toEqual(["POINTS", "2"]);
    expect(gain.citation).toContain("71 %");
    expect(gain.lignes).toEqual([]);          // pas de condition : rien à ajouter
  });
  it("le dioxygène : sa condition est dite, pas demandée", () => {
    const gain = gainDeMolecule(moleculeDId("mol-o2"));
    expect(gain.lignes[0]).toContain("Oxygène niveau 1 (Coup double)");
    expect(gain.lignes[0]).toContain("ne la demande pas");
  });
  it("le décollage : l'équation, l'énergie, la vraie vie", () => {
    const verdict = jugerBilan("2 H2O", DECOLLAGE);
    const gain = gainDeReaction(verdict.reaction, verdict.points);
    expect(gain).toMatchObject({ sorte: "reaction", surnom: "LE DÉCOLLAGE", formule: "2 H2 + O2 -> 2 H2O" });
    expect(gain.lignes[0]).toBe("Le bilan est juste : 4 points avant, 4 points après. Elle rapporte 2 cartes Énergie.");
    expect(gain.lignes[1]).toContain("fusée");
  });
  it("une réaction qui coûte le dit, au singulier quand il faut", () => {
    const haber = reactionDId("reaction-haber");
    expect(gainDeReaction(haber, 6).lignes[0]).toContain("Elle coûte 1 carte Énergie.");
  });
  it("le piège : le calcul des gants et le mot « radical »", () => {
    const gain = gainDuPiege(jugerAssemblage("aucune", PIEGE.compte));
    expect(gain.surnom).toBe("L'ÉLECTRON CÉLIBATAIRE");
    expect(gain.cases[0]).toEqual(["GANTS", "1 + 2 = 3"]);
    expect(gain.lignes.join(" ")).toContain("radical");
  });
  it("chaque défi a un gain complet", () => {
    for (const defi of DEFIS) {
      const gain = defi.sorte === "reaction" ? gainDeReaction(defi.reaction, 1)
        : defi.molecule ? gainDeMolecule(defi.molecule) : gainDuPiege(jugerAssemblage("aucune", defi.compte));
      expect(gain.nom, defi.id).toBeTruthy();
      expect(gain.couleur, defi.id).toMatch(/^#[0-9a-f]{6}$/);
      expect(JSON.stringify(gain), defi.id).not.toContain("undefined");
      for (const c of gain.cases) { expect(c, defi.id).toHaveLength(2); }
    }
  });
});
