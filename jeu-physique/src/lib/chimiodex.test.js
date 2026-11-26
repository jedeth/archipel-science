/*
  TESTS DU CHIMIODEX : LES DONNÉES ET LES DEUX JUGEMENTS DE LA TABLE
  La première moitié relit les quatre fichiers YAML avec les yeux du jeu : si une carte est
  mal écrite dans chimiodex/donnees, c'est ici que ça se voit, avant d'arriver à l'écran.
*/
import { describe, it, expect } from "vitest";
import {
  CARTES, CARTE_PAR_ID, ELEMENTS_DU_CHIMIODEX, MOLECULES, REACTIONS, SENTIER,
  moleculeDesAtomes, moleculeDeFormule, moleculeDId, reactionDId,
  compterLesGants, doublets, pourquoiImpossible, moleculePossible, jugerAssemblage, jugerBilan
} from "./chimiodex.js";
import { ELEMENTS } from "./paillasse.js";
import { lireFormule, lireEquation, compterAtomes, memesAtomes, memesTermes, ecrireCote } from "./formule-chimique.js";

describe("les données lues par le jeu", () => {
  it("49 cartes, chacune avec un identifiant unique, un nom et un surnom", () => {
    expect(CARTES).toHaveLength(49);
    expect(Object.keys(CARTE_PAR_ID)).toHaveLength(49);
    for (const carte of CARTES) {
      expect(carte.nom, carte.id).toBeTruthy();
      expect(carte.sous_titre, carte.id).toBeTruthy();
    }
  });
  it("quatre éléments, avec les gants des cartes", () => {
    expect(Object.fromEntries(Object.values(ELEMENTS_DU_CHIMIODEX).map((e) => [e.symbole, e.gants])))
      .toEqual({ H: 1, O: 2, C: 4, N: 3 });
  });
  it("les gants des cartes sont les trous des boules de la paillasse", () => {
    for (const e of Object.values(ELEMENTS_DU_CHIMIODEX)) {
      expect(e.gants, e.symbole).toBe(ELEMENTS[e.symbole].trous);
      expect(e.nom).toBe(ELEMENTS[e.symbole].nom);
    }
  });
  it("les quatre niveaux d'une lignée annoncent les mêmes gants", () => {
    for (const carte of CARTES.filter((c) => c.famille === "lignee")) {
      expect(carte.chimie.gants, carte.id).toBe(ELEMENTS_DU_CHIMIODEX[carte.chimie.symbole].gants);
    }
  });
  it("neuf molécules et neuf réactions", () => {
    expect(MOLECULES.map((m) => m.formule).sort()).toEqual(["C2H6", "CH3OH", "CH4", "CO2", "H2", "H2O", "N2", "NH3", "O2"]);
    expect(REACTIONS).toHaveLength(9);
  });
});

describe("chaque molécule des données tient debout", () => {
  for (const m of MOLECULES) {
    it(m.formule + " : formule, atomes, recette et points disent la même chose", () => {
      const lue = lireFormule(m.formule);
      expect(lue.erreur).toBeUndefined();
      expect(memesAtomes(lue.atomes, m.atomes)).toBe(true);
      expect(memesAtomes(Object.fromEntries(m.recette), m.atomes)).toBe(true);
      expect(m.points).toBe(doublets(m.atomes));
      expect(m.carte.chimie.doublets).toBe(m.points);
      expect(moleculePossible(m.atomes)).toBe(true);
    });
    it(m.formule + " : la géométrie a un atome par atome, et des liaisons qui occupent tous les gants", () => {
      const { geometrie, liaisons } = m.carte.chimie;
      const compte = {};
      for (const [element] of geometrie) { compte[element] = (compte[element] ?? 0) + 1; }
      expect(memesAtomes(compte, m.atomes)).toBe(true);
      const gantsPris = geometrie.map(() => 0);
      for (const [a, b, ordre] of liaisons) { gantsPris[a] += ordre; gantsPris[b] += ordre; }
      geometrie.forEach(([element], i) => {
        expect(gantsPris[i], m.formule + " atome " + i).toBe(ELEMENTS_DU_CHIMIODEX[element].gants);
      });
    });
  }
  it("les cartes d'évolution portent la formule d'une molécule de départ", () => {
    for (const carte of CARTES.filter((c) => c.famille === "molecule-evolution")) {
      expect(moleculeDeFormule(carte.chimie.formule), carte.id).not.toBeNull();
    }
  });
});

describe("chaque réaction des données respecte Lavoisier", () => {
  for (const r of REACTIONS) {
    it(r.equation, () => {
      const eq = lireEquation(r.equation);
      expect(eq.erreur).toBeUndefined();
      // L'équation écrite en toutes lettres et les deux listes disent la même chose.
      expect(memesTermes(eq.reactifs, r.reactifs)).toBe(true);
      expect(memesTermes(eq.produits, r.produits)).toBe(true);
      expect(ecrireCote(r.reactifs) + " -> " + ecrireCote(r.produits)).toBe(r.equation);
      // Les atomes, et donc les points, sont conservés.
      expect(memesAtomes(compterAtomes(r.reactifs), compterAtomes(r.produits))).toBe(true);
      // Tout ce qui réagit a une carte ; tout ce qui sort aussi, sauf le glucose (décision en attente).
      for (const t of r.reactifs) { expect(moleculeDesAtomes(t.atomes), t.formule).not.toBeNull(); }
      for (const t of r.produits) {
        if (t.formule !== "C6H12O6") { expect(moleculeDesAtomes(t.atomes), t.formule).not.toBeNull(); }
      }
    });
  }
  it("les trois catalyseurs rendent possible une réaction du jeu", () => {
    for (const carte of CARTES.filter((c) => c.famille === "catalyseur")) {
      expect(REACTIONS.map((r) => r.equation), carte.id).toContain(carte.chimie.rend_possible);
    }
  });
});

describe("le sentier de l'île", () => {
  it("dix-huit étapes : les neuf molécules et les neuf réactions, une fois chacune", () => {
    expect(SENTIER).toHaveLength(18);
    expect([...SENTIER].sort()).toEqual([...MOLECULES, ...REACTIONS].map((x) => x.id).sort());
  });
  it("une réaction n'arrive qu'après les molécules qu'elle consomme et qu'elle produit", () => {
    SENTIER.forEach((id, rang) => {
      const r = reactionDId(id);
      if (r === null) { return; }
      for (const t of [...r.reactifs, ...r.produits]) {
        const m = moleculeDesAtomes(t.atomes);
        if (m !== null) { expect(SENTIER.indexOf(m.id), r.id + " avant " + m.id).toBeLessThan(rang); }
      }
    });
  });
  it("moleculeDId et reactionDId ne se mélangent pas", () => {
    expect(moleculeDId("mol-h2o").formule).toBe("H2O");
    expect(moleculeDId("reaction-haber")).toBeNull();
    expect(reactionDId("reaction-haber").equation).toBe("N2 + 3 H2 -> 2 NH3");
    expect(reactionDId("mol-h2o")).toBeNull();
  });
});

describe("les gants", () => {
  it("compte les gants et les doublets de l'eau", () => {
    expect(compterLesGants({ H: 2, O: 1 })).toEqual({
      parElement: [{ element: "H", nombre: 2, gants: 1 }, { element: "O", nombre: 1, gants: 2 }], total: 4
    });
    expect(doublets({ H: 2, O: 1 })).toBe(2);
    expect(doublets({ C: 6, H: 12, O: 6 })).toBe(24);
  });
  it("H + O laisse un électron célibataire", () => {
    expect(pourquoiImpossible({ H: 1, O: 1 })).toBe("celibataire");
    expect(pourquoiImpossible({ H: 3, O: 1 })).toBe("celibataire");
  });
  it("un carbone et deux hydrogènes : il reste des gants au carbone", () => {
    expect(pourquoiImpossible({ C: 1, H: 2 })).toBe("gants-libres");
    expect(pourquoiImpossible({ O: 1 })).toBe("gants-libres");
  });
  it("quatre hydrogènes font deux molécules, pas une", () => {
    expect(pourquoiImpossible({ H: 4 })).toBe("morceaux");
  });
  it("deux carbones seuls demanderaient une liaison quadruple", () => {
    expect(pourquoiImpossible({ C: 2 })).toBe("quadruple");
    expect(pourquoiImpossible({ N: 2 })).toBeNull();
  });
});

describe("assembler une molécule", () => {
  it("gagne la carte quand la formule est la bonne, quelle que soit l'écriture", () => {
    expect(jugerAssemblage("H2O", { H: 2, O: 1 }).molecule.id).toBe("mol-h2o");
    expect(jugerAssemblage("OH2", { H: 2, O: 1 }).molecule.id).toBe("mol-h2o");
    expect(jugerAssemblage("CH4O", { C: 1, H: 4, O: 1 }).molecule.id).toBe("mol-ch3oh");
    expect(jugerAssemblage("CH3OH", { C: 1, H: 4, O: 1 }).verdict).toBe("gagne");
  });
  it("chaque molécule du jeu se gagne avec sa recette", () => {
    for (const m of MOLECULES) {
      expect(jugerAssemblage(m.formule, Object.fromEntries(m.recette)), m.formule).toEqual({ verdict: "gagne", molecule: m });
    }
  });
  it("montre le tableau quand les comptes ne sont pas ceux de la table", () => {
    const v = jugerAssemblage("HO", { H: 2, O: 1 });
    expect(v.verdict).toBe("faux");
    expect(v.motif).toBe("comptes");
    expect(v.lignes).toEqual([
      { element: "H", avant: 2, apres: 1, egal: false },
      { element: "O", avant: 1, apres: 1, egal: true }
    ]);
  });
  it("le piège H + O : « HO » laisse un électron célibataire, « aucune » gagne", () => {
    const faux = jugerAssemblage("HO", { H: 1, O: 1 });
    expect([faux.verdict, faux.motif, faux.gants.total]).toEqual(["faux", "celibataire", 3]);
    const juste = jugerAssemblage("aucune", { H: 1, O: 1 });
    expect([juste.verdict, juste.aucune, juste.pourquoi]).toEqual(["gagne", true, "celibataire"]);
  });
  it("« aucune » est faux quand une molécule tient", () => {
    const v = jugerAssemblage("Aucune", { H: 2, O: 1 });
    expect([v.verdict, v.motif]).toEqual(["faux", "aucune-a-tort"]);
  });
  it("donne un indice, sans compter de faute, pour une saisie maladroite", () => {
    expect(jugerAssemblage("  ", { H: 2 })).toEqual({ verdict: "indice", motif: "vide" });
    expect(jugerAssemblage("H2 + O", { H: 2, O: 1 }).motif).toBe("plusieurs");
    expect(jugerAssemblage("2 H", { H: 2 }).motif).toBe("coefficient");
    expect(jugerAssemblage("H2 +", { H: 2 })).toMatchObject({ verdict: "indice", motif: "illisible" });
    expect(jugerAssemblage("h2", { H: 2 }).message).toContain("majuscule");
  });
  it("une molécule qui tient mais qui n'a pas de carte n'est pas une faute", () => {
    // Le peroxyde d'hydrogène, H2O2 : les gants tombent juste, mais il n'est pas dans le jeu.
    expect(jugerAssemblage("H2O2", { H: 2, O: 2 })).toMatchObject({ verdict: "indice", motif: "inconnue" });
  });
});

describe("faire le bilan d'une réaction", () => {
  const feuH2 = reactionDId("reaction-combustion-h2");
  const feuCH4 = reactionDId("reaction-combustion-ch4");
  it("chaque réaction du jeu se gagne avec ses produits", () => {
    for (const r of REACTIONS) {
      expect(jugerBilan(ecrireCote(r.produits), r).verdict, r.equation).toBe("gagne");
      expect(jugerBilan(r.equation, r).verdict, r.equation).toBe("gagne");
    }
  });
  it("accepte les produits dans un autre ordre", () => {
    const v = jugerBilan("2 H2O + CO2", feuCH4);
    expect(v.verdict).toBe("gagne");
    expect(v.points).toBe(8);
    expect(v.lignes.every((l) => l.egal)).toBe(true);
  });
  it("oublier le coefficient : Lavoisier refuse, et le tableau dit où", () => {
    const v = jugerBilan("H2O", feuH2);
    expect([v.verdict, v.motif, v.pointsAvant, v.pointsApres]).toEqual(["faux", "lavoisier", 4, 2]);
    expect(v.lignes).toEqual([
      { element: "H", avant: 4, apres: 2, egal: false },
      { element: "O", avant: 2, apres: 1, egal: false }
    ]);
  });
  it("des atomes conservés mais d'autres molécules : faux, sans tableau", () => {
    // CH4 + 2 O2 a les atomes de CO2 + 2 H2O, mais aussi ceux de… CH4 + 2 O2.
    const v = jugerBilan("CH4 + 2 O2", feuCH4);
    expect([v.verdict, v.motif, v.inconnues]).toEqual(["faux", "autres-produits", []]);
    // 2 H2 + O2 → H4O2 : les comptes sont bons, la molécule n'existe pas dans le jeu.
    expect(jugerBilan("H4O2", feuH2).inconnues).toEqual(["H4O2"]);
  });
  it("le glucose est attendu par la photosynthèse, bien qu'il n'ait pas de carte", () => {
    const photo = reactionDId("reaction-photosynthese");
    expect(jugerBilan("C6H12O6 + 6 O2", photo).verdict).toBe("gagne");
    expect(jugerBilan("C6H12O6 + 6 O2", photo).points).toBe(36);
  });
  it("« aucune » est faux, une saisie maladroite est un indice", () => {
    expect(jugerBilan("aucune", feuH2)).toEqual({ verdict: "faux", motif: "aucune" });
    expect(jugerBilan("", feuH2)).toEqual({ verdict: "indice", motif: "vide" });
    expect(jugerBilan("2 H2O +", feuH2).motif).toBe("illisible");
  });
  it("l'équation entière est acceptée si les réactifs sont ceux de la table", () => {
    expect(jugerBilan("O2 + 2 H2 -> 2 H2O", feuH2).verdict).toBe("gagne");
    expect(jugerBilan("H2 + O2 -> H2O2", feuH2)).toEqual({ verdict: "indice", motif: "reactifs-changes" });
  });
});
