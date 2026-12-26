// Les essais de « Mon album » (album.js, 19 décembre 2026, V2-C) : l'album vide, une carte, deux îles dans
// l'ordre du catalogue, les rangées sans brique gagnée retirées, les anciennes cartes gagnées, les totaux.
import { describe, it, expect } from "vitest";
import { monAlbum, sectionDeLIle } from "./album.js";
import { ILES } from "../ocean/catalogue.js";
import { ILE, cartesDeLIle } from "../ocean/ocean.js";

// Les rangées d'une section, écrites « tête>ancêtre>… » : plus lisible dans un essai.
const lignees = (section) => section.rangees.map((rangee) => rangee.briques.map((brique) => brique.carte.etape).join(">"));

describe("l'album vide", () => {
  it("aucune carte gagnée : rien à montrer", () => {
    expect(monAlbum([])).toEqual({ gagnees: 0, ilesCommencees: 0, lues: 0, sections: [] });
    expect(monAlbum()).toEqual({ gagnees: 0, ilesCommencees: 0, lues: 0, sections: [] });
  });

  it("des étapes traversées qui n'ont pas de carte ne remplissent pas l'album", () => {
    // ep1 (le ressort) et x1 (le laboratoire) n'ont pas de carte de l'océan : leurs albums sont à part.
    expect(monAlbum(["ep1", "x1", "p3"]).sections).toEqual([]);
  });
});

describe("une seule carte gagnée", () => {
  it("boite1 : une section, une rangée, des totaux justes", () => {
    const album = monAlbum(["boite1"]);
    expect(album.gagnees).toBe(1);
    expect(album.ilesCommencees).toBe(1);
    expect(album.sections).toHaveLength(1);
    const [boite] = album.sections;
    expect(boite).toMatchObject({ cle: "boite", nom: ILE.boite.nom, couleur: ILE.boite.couleur, gagnees: 1, total: cartesDeLIle("boite").length, ileEnBriques: true });
    expect(lignees(boite)).toEqual(["boite1"]);
    expect(boite.grille).toEqual([]);
  });

  it("une ancienne carte (parts1) : dans la grille, sans rangée", () => {
    const [parts] = monAlbum(["parts1"]).sections;
    expect(parts).toMatchObject({ cle: "parts", gagnees: 1, total: cartesDeLIle("parts").length, ileEnBriques: false });
    expect(parts.grille.map((carte) => carte.etape)).toEqual(["parts1"]);
    expect(parts.rangees).toEqual([]);
  });
});

describe("des cartes sur deux îles", () => {
  it("deux sections, dans l'ordre du catalogue, quel que soit l'ordre des traversées", () => {
    const ordre = ILES.map((ile) => ile.cle);
    expect(ordre.indexOf("parts")).toBeLessThan(ordre.indexOf("boite"));
    for (const traverses of [["boite1", "parts1", "parts2"], ["parts2", "parts1", "boite1"]]) {
      const album = monAlbum(traverses);
      expect(album.sections.map((section) => section.cle)).toEqual(["parts", "boite"]);
      expect(album.gagnees).toBe(3);
      expect(album.ilesCommencees).toBe(2);
    }
  });

  it("toujours l'ordre du catalogue, sur beaucoup d'îles", () => {
    const traverses = ["ia1", "douzaine2", "parts1", "roue2", "zero1", "boite1"].filter((etape) => cartesDeLIle(etape.replace(/\d+$/, "")).some((carte) => carte.etape === etape));
    const cles = monAlbum(traverses).sections.map((section) => section.cle);
    const ordre = ILES.map((ile) => ile.cle).filter((cle) => cles.includes(cle));
    expect(cles).toEqual(ordre);
    expect(cles.length).toBeGreaterThanOrEqual(5);
  });
});

describe("un album-trophée : les rangées sans brique gagnée sont absentes", () => {
  it("boite6 gagnée : sa rangée est là, avec ses ancêtres pas encore gagnés ; les autres rangées n'y sont pas", () => {
    const [boite] = monAlbum(["boite6"]).sections;
    expect(lignees(boite)).toEqual(["boite6>boite5>boite2"]);
    const [rangee] = boite.rangees;
    expect(rangee.briques.map((brique) => brique.gagnee)).toEqual([true, false, false]);
    // Les ancêtres restent dans la rangée, pâles (« à gagner ») ou en silhouette : jamais retirés.
    expect(rangee.briques.slice(1).every((brique) => brique.etat === "a-gagner" || brique.etat === "silhouette")).toBe(true);
  });

  it("une île commencée : les rangées à brique gagnée y sont, les autres non", () => {
    const [boite] = monAlbum(["boite1", "boite6", "boite5"]).sections;
    expect(lignees(boite)).toEqual(["boite1", "boite6>boite5>boite2"]);
    expect(lignees(boite)).not.toContain("boite9");
    expect(lignees(boite)).not.toContain("boite3>boite2");
  });

  it("un ancêtre gagné garde toutes les rangées qu'il porte (sa lignée commune)", () => {
    // boite2 est sous boite3, boite4, boite6 et boite7, boite8 : chacune de ces rangées a une brique gagnée.
    const [boite] = monAlbum(["boite2"]).sections;
    expect(lignees(boite)).toEqual(["boite3>boite2", "boite4>boite2", "boite6>boite5>boite2", "boite7>boite2", "boite8>boite2"]);
  });

  it("le talon de bout de rangée reste là où brique.js le montre", () => {
    const [boite] = monAlbum(["boite1", "boite2", "boite5", "boite6"]).sections;
    for (const rangee of boite.rangees) expect("talon" in rangee).toBe(true);
  });
});

describe("les totaux", () => {
  it("par île et en tout, tous moules confondus", () => {
    // tableau : des briques et des anciennes cartes, sur la même île.
    const tableau = cartesDeLIle("tableau");
    const anciennes = tableau.filter((carte) => carte.moule !== "brique").map((carte) => carte.etape);
    const traverses = ["tableau7", "tableau8", anciennes[0], anciennes[1], "parts1", "parts2", "parts3", "boite1"];
    const album = monAlbum(traverses);
    const parCle = Object.fromEntries(album.sections.map((section) => [section.cle, section]));
    expect(parCle.tableau).toMatchObject({ gagnees: 4, total: tableau.length, ileEnBriques: false });
    expect(parCle.tableau.grille.map((carte) => carte.etape)).toEqual(anciennes.slice(0, 2));
    expect(parCle.parts).toMatchObject({ gagnees: 3, total: cartesDeLIle("parts").length });
    expect(parCle.boite).toMatchObject({ gagnees: 1, total: cartesDeLIle("boite").length });
    expect(album.gagnees).toBe(8);
    expect(album.ilesCommencees).toBe(3);
  });

  it("une étape traversée deux fois ne compte qu'une carte", () => {
    expect(monAlbum(["parts1", "parts1"]).gagnees).toBe(1);
  });

  it("sectionDeLIle rend null pour une île sans carte gagnée", () => {
    expect(sectionDeLIle("boite", ["parts1"])).toBeNull();
    expect(sectionDeLIle("boite", [])).toBeNull();
  });
});
