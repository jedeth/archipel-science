/*
  TESTS DES MOTS DE L'ATELIER
  Chaque verdict que la table peut rendre doit avoir ses mots, et les nombres cités dans une
  phrase doivent être ceux du verdict.
*/
import { describe, it, expect } from "vitest";
import {
  calculDesGants, retourDAssemblage, retourDuBilan, indiceDesProduits,
  gainDeMolecule, gainDeReaction, gainDuPiege,
  etiquetteDeLAtome, etiquetteDeLaLiaison, descriptionDeLaPaillasse, phraseDeLaPaillasse, refusDeLaPaillasse, retourDeLaPaillasse
} from "./phrases.js";
import { DEFIS, PIEGE } from "./defis.js";
import { jugerAssemblage, jugerBilan, compterLesGants, moleculeDId, reactionDId, CARTE_PAR_ID, MOLECULES } from "../../lib/chimiodex.js";
import { poserLesAtomes, serrer, faireLePoint } from "../../lib/paillasse-gants.js";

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
  it("l'eau : sa carte, et rien à ajouter", () => {
    const gain = gainDeMolecule(moleculeDId("mol-h2o"));
    expect(gain).toEqual({ sorte: "molecule", carte: "mol-h2o", nom: "EAU", lignes: [] });   // pas de condition
  });
  it("le dioxygène : sa condition est dite, pas demandée", () => {
    const gain = gainDeMolecule(moleculeDId("mol-o2"));
    expect(gain.carte).toBe("mol-o2");
    expect(gain.lignes[0]).toContain("Oxygène niveau 1 (Coup double)");
    expect(gain.lignes[0]).toContain("ne la demande pas");
  });
  it("le décollage : sa carte et le bilan des points", () => {
    const verdict = jugerBilan("2 H2O", DECOLLAGE);
    const gain = gainDeReaction(verdict.reaction, verdict.points);
    expect(gain).toMatchObject({ sorte: "reaction", carte: "reaction-combustion-h2" });
    expect(gain.lignes).toEqual(["Le bilan est juste : 4 points avant, 4 points après."]);
  });
  it("l'énergie n'est pas redite : elle est sur la carte", () => {
    const haber = reactionDId("reaction-haber");
    expect(gainDeReaction(haber, 6).lignes).toEqual(["Le bilan est juste : 6 points avant, 6 points après."]);
  });
  it("le piège : pas de carte, le calcul des gants et le mot « radical »", () => {
    const gain = gainDuPiege(jugerAssemblage("aucune", PIEGE.compte));
    expect(gain.carte).toBeNull();
    expect(gain.surnom).toBe("L'ÉLECTRON CÉLIBATAIRE");
    expect(gain.couleur).toMatch(/^#[0-9a-f]{6}$/);
    expect(gain.cases[0]).toEqual(["GANTS", "1 + 2 = 3"]);
    expect(gain.lignes.join(" ")).toContain("radical");
  });
  it("chaque défi gagne une vraie carte, sauf le piège", () => {
    for (const defi of DEFIS) {
      const gain = defi.sorte === "reaction" ? gainDeReaction(defi.reaction, 1)
        : defi.molecule ? gainDeMolecule(defi.molecule) : gainDuPiege(jugerAssemblage("aucune", defi.compte));
      expect(gain.nom, defi.id).toBeTruthy();
      expect(JSON.stringify(gain), defi.id).not.toContain("undefined");
      if (defi.id === PIEGE.id) { expect(gain.carte).toBeNull(); }
      else { expect(CARTE_PAR_ID[gain.carte]?.id, defi.id).toBe(defi.id); }
    }
  });
});

describe("les mots de la paillasse", () => {
  // Pose des atomes et serre les mains demandées, puis fait le point.
  const pointDe = (symboles, mains) =>
    faireLePoint(mains.reduce((etat, [a, b]) => serrer(etat, a, b).etat, poserLesAtomes(symboles)));
  const DEBUT = pointDe(["H", "H", "O"], []);
  const EN_COURS = pointDe(["H", "H", "O"], [[1, 3]]);
  const EAU_FAITE = pointDe(["H", "H", "O"], [[1, 3], [2, 3]]);
  const COINCE = pointDe(["H", "H", "O"], [[1, 2]]);
  const PIEGE_SERRE = pointDe(PIEGE.atomes, [[1, 2]]);
  const MORCEAUX = pointDe(["H", "H", "H", "H"], [[1, 2], [3, 4]]);
  const TOUS = [DEBUT, EN_COURS, EAU_FAITE, COINCE, PIEGE_SERRE, MORCEAUX];

  it("chaque situation a ses mots et son ton", () => {
    expect(TOUS.map((point) => point.verdict)).toEqual(["en-cours", "en-cours", "molecule", "coince", "coince", "morceaux"]);
    expect(TOUS.map((point) => phraseDeLaPaillasse(point).ton)).toEqual(["calme", "calme", "gagne", "bloque", "bloque", "bloque"]);
    for (const point of TOUS) {
      const phrase = phraseDeLaPaillasse(point);
      expect(phrase.lignes.length).toBeGreaterThan(0);
      expect(phrase.lignes.join(" ")).not.toContain("undefined");
    }
  });
  it("les nombres cités sont ceux de la paillasse", () => {
    expect(phraseDeLaPaillasse(DEBUT).lignes[0]).toContain("il y en a 4");
    expect(phraseDeLaPaillasse(EN_COURS).lignes[0]).toBe("Encore 2 gants libres.");
    expect(phraseDeLaPaillasse(COINCE).lignes[0]).toContain("2 gants en l'air");
    expect(phraseDeLaPaillasse(PIEGE_SERRE).lignes[0]).toContain("un gant en l'air");
    expect(phraseDeLaPaillasse(MORCEAUX).lignes[0]).toContain("deux groupes");
  });
  it("gagné : le mot « molécule », et l'invitation à écrire la formule", () => {
    const lignes = phraseDeLaPaillasse(EAU_FAITE).lignes.join(" ");
    expect(lignes).toContain("c'est une molécule");
    expect(lignes).toContain("formule");
  });
  it("coincé : le joueur apprend qu'« aucune molécule » est une conclusion possible", () => {
    expect(phraseDeLaPaillasse(PIEGE_SERRE).lignes.join(" ")).toContain("ne forment pas une molécule");
    expect(retourDeLaPaillasse(PIEGE_SERRE).lignes.join(" ")).toContain("« aucune »");
  });
  it("la découverte avant le nom : jamais le nom ni la formule d'une molécule", () => {
    const phrases = TOUS.flatMap((point) => [...phraseDeLaPaillasse(point).lignes, ...(retourDeLaPaillasse(point)?.lignes ?? [])]).join(" ");
    for (const molecule of MOLECULES) {
      expect(phrases, molecule.id).not.toContain(molecule.formule);
      expect(phrases.toLocaleLowerCase("fr"), molecule.id).not.toMatch(new RegExp("(^|[^a-zà-ÿ])" + molecule.nomCourant + "([^a-zà-ÿ]|$)"));
    }
  });
  it("au retour vers la formule : un indice quand la paillasse a conclu, rien sinon", () => {
    expect(retourDeLaPaillasse(EAU_FAITE)).toMatchObject({ ton: "indice", tableau: null });
    expect(retourDeLaPaillasse(COINCE).lignes[0]).toContain("2 gants en l'air");
    expect(retourDeLaPaillasse(DEBUT)).toBeNull();
    expect(retourDeLaPaillasse(EN_COURS)).toBeNull();
    expect(retourDeLaPaillasse(MORCEAUX)).toBeNull();
  });
  it("chaque refus a sa phrase, avec le bon petit mot devant l'élément", () => {
    expect(refusDeLaPaillasse("plus-de-gant", "hydrogène")).toContain("Cet atome d'hydrogène n'a plus de gant libre");
    expect(refusDeLaPaillasse("plus-de-gant", "carbone")).toContain("Cet atome de carbone");
    expect(refusDeLaPaillasse("plus-de-gant", "oxygène")).toContain("d'oxygène");
    expect(refusDeLaPaillasse("plus-de-gant", "azote")).toContain("d'azote");
    expect(refusDeLaPaillasse("triple", "")).toContain("trois fois");
    expect(refusDeLaPaillasse("meme", "")).toContain("deux atomes différents");
  });
  it("les étiquettes lues par un lecteur d'écran", () => {
    expect(etiquetteDeLAtome("oxygène", 2)).toBe("oxygène, 2 gants libres");
    expect(etiquetteDeLAtome("hydrogène", 1)).toBe("hydrogène, 1 gant libre");
    expect(etiquetteDeLAtome("hydrogène", 0)).toBe("hydrogène, aucun gant libre");
    expect(etiquetteDeLaLiaison("carbone", "oxygène", 2)).toBe("Liaison double entre carbone et oxygène. Appuyer pour lâcher une main.");
    expect(etiquetteDeLaLiaison("azote", "azote", 3)).toContain("Liaison triple");
    expect(descriptionDeLaPaillasse(3, DEBUT)).toBe("La paillasse : 3 atomes, aucune poignée de main, 4 gants libres.");
    expect(descriptionDeLaPaillasse(3, EAU_FAITE)).toBe("La paillasse : 3 atomes, 2 poignées de main, aucun gant libre.");
    expect(descriptionDeLaPaillasse(2, PIEGE_SERRE)).toBe("La paillasse : 2 atomes, 1 poignée de main, 1 gant libre.");
  });
});
