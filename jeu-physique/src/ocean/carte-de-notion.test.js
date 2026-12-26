// Les cartes de notion (26 décembre 2026, V3) : les données, le droit de voir, les trois états d'une brique,
// le jour où l'étape arrive, l'album, « À lire », et la révision qui ne les prend jamais.
import { describe, it, expect } from "vitest";
import katex from "katex";
import { CARTES_DE_NOTION } from "./cartes-de-notion.js";
import { cartesDeNotionDesSources, fabriquerUneCarteDeNotion } from "../../outils/ocean/fabriquer.mjs";
import {
  SANS_LECTURE, carteDeLaNotionALire, cartesDeNotionVisibles, defautsDesCartesDeNotion, enBrique, estVisible, etatDUneNotion, voitLesCartesEnRelecture,
} from "./carte-de-notion.js";
import { briqueDeLaCarte, briqueDeLaNotion, rangeesDeLIle, voisine } from "./brique.js";
import { ILE, cartesDeLIle, cartesGagnees } from "./ocean.js";
import { NOTIONS } from "../notions/notions.js";
import { monAlbum, aLire } from "../album/album.js";
import { cartesDuJour } from "../revision/boite.js";
import { cartesLues } from "../lib/journal.js";

const formuleRefusee = (latex) => {
  try { katex.renderToString(latex, { displayMode: true, throwOnError: true, strict: false }); return null; } catch (erreur) { return erreur.message; }
};
const REGLES = {
  notionExiste: (cle) => cle in NOTIONS,
  aUneCarteDEtape: (cle) => briqueDeLaNotion(cle)?.sorte === "carte",
  ileExiste: (cle) => cle in ILE,
  formuleRefusee,
};
const PARENT = { lues: [], enRelecture: true };
const ayantLu = (...lues) => ({ lues, enRelecture: true });

describe("les 26 cartes de seconde", () => {
  it("26 cartes, 26 notions de seconde (23 de maths, 3 de physique-chimie), aucun défaut", () => {
    expect(CARTES_DE_NOTION).toHaveLength(26);
    expect(new Set(CARTES_DE_NOTION.map((c) => c.notion)).size).toBe(26);
    expect(CARTES_DE_NOTION.every((c) => NOTIONS[c.notion].cycle === "2de" && NOTIONS[c.notion].talon)).toBe(true);
    expect(CARTES_DE_NOTION.filter((c) => NOTIONS[c.notion].discipline === "maths")).toHaveLength(23);
    expect(defautsDesCartesDeNotion(CARTES_DE_NOTION, REGLES)).toEqual([]);
  });

  it("aucune n'est validée, aucune n'a d'illustration, d'étape ni de numéro", () => {
    for (const carte of CARTES_DE_NOTION) {
      expect(Object.keys(carte)).toEqual(["notion", "ileProposee", "titre", "competence", "regle", "resume", "adresse", "formule", "illustration", "pastille", "validee"]);
      expect([carte.validee, carte.illustration]).toEqual([false, null]);
    }
  });

  it("sept pastilles écrites, quatre vérifiées : les trois autres n'entrent pas dans le jeu", () => {
    const ecrites = cartesDeNotionDesSources().filter((c) => c.pastille !== null);
    expect([ecrites.length, ecrites.filter((c) => c.pastille.verifiee).length]).toEqual([7, 4]);
    const dansLeJeu = CARTES_DE_NOTION.filter((c) => c.pastille !== null).map((c) => c.notion);
    expect(dansLeJeu).toEqual(ecrites.filter((c) => c.pastille.verifiee).map((c) => c.notion));
    expect(fabriquerUneCarteDeNotion({ ...ecrites[0], pastille: { texte: "x", source: "de mémoire", verifiee: false } }).pastille).toBe(null);
  });

  it("chaque faute est refusée", () => {
    const [bonne] = CARTES_DE_NOTION;
    const defauts = (...cartes) => defautsDesCartesDeNotion(cartes, REGLES).join("\n");
    expect(defauts(bonne)).toBe("");
    expect(defauts({ ...bonne, notion: "inconnue-au-bataillon" })).toContain("n'existe pas");
    expect(defauts(bonne, bonne)).toContain("deux cartes pour la même notion");
    expect(defauts({ ...bonne, notion: "image-antecedent" })).toContain("a déjà la carte d'une étape");
    expect(defauts({ ...bonne, titre: "x".repeat(33) })).toContain("plus de 32 signes");
    expect(defauts({ ...bonne, titre: "x".repeat(32) })).toBe("");
    expect(defauts({ ...bonne, formule: "\\frac{1}{" })).toContain("KaTeX refuse");
    expect(defauts({ ...bonne, ileProposee: "atlantide" })).toContain("atlantide");
    expect(defauts({ ...bonne, etape: "robot14" })).toContain("n'a pas de « etape »");
  });

  it("une brique s'en déduit : lycée, seconde, sa nature et ce qu'elle réclame", () => {
    const brique = briqueDeLaCarte(carteDeLaNotionALire("produit-cartesien", PARENT));
    expect(brique).toMatchObject({ niveau: "Lycée · seconde", etoiles: 3 });
    expect(brique.notion.cle).toBe("produit-cartesien");
    expect(brique.nature).not.toBe(null);
    expect(brique.reclame.length).toBeGreaterThan(0);
  });
});

describe("qui voit quoi", () => {
  it("un enfant ne voit aucune des 26 ; le parent et l'enfant à qui on les a ouvertes les voient", () => {
    expect(cartesDeNotionVisibles()).toEqual([]);
    expect(cartesDeNotionVisibles(PARENT)).toHaveLength(26);
    expect(estVisible({ validee: true })).toBe(true);
    expect(estVisible({ validee: false })).toBe(false);
    expect(estVisible(undefined, PARENT)).toBe(false);
  });

  it("le droit : le rôle, le réglage, l'aperçu", () => {
    const droit = (contexte) => voitLesCartesEnRelecture({ present: true, reglages: {}, ...contexte });
    expect(droit({ role: "eleve" })).toBe(false);
    expect(droit({ role: "eleve", reglages: { montrerEnPreparation: true } })).toBe(true);
    expect(droit({ role: "parent" })).toBe(true);
    expect(droit({ role: null })).toBe(false);                      // on ne sait pas encore qui joue
    expect(droit({ role: "parent", apercu: true })).toBe(false);    // l'aperçu montre l'écran de l'enfant
    expect(droit({ role: "parent", apercu: true, reglages: { montrerEnPreparation: true } })).toBe(true);
    expect(droit({ present: false })).toBe(true);                   // le jeu ouvert seul
  });
});

describe("les états d'une brique", () => {
  it("silhouette, à lire, lue", () => {
    expect(briqueDeLaNotion("produit-cartesien").sorte).toBe("talon");
    expect(briqueDeLaNotion("produit-cartesien", [], { lues: ["produit-cartesien"], enRelecture: false }).sorte).toBe("talon");
    expect(briqueDeLaNotion("produit-cartesien", [], PARENT)).toMatchObject({ sorte: "notion", etat: "a-lire" });
    expect(briqueDeLaNotion("produit-cartesien", [], ayantLu("produit-cartesien"))).toMatchObject({ sorte: "notion", etat: "lue" });
    expect(voisine("bas", "produit-cartesien", [], PARENT).sorte).toBe("notion");
  });

  it("le jour où l'étape arrive : lue, puis à gagner, puis gagnée (une notion fictive)", () => {
    const cle = "notion-fictive";
    const faits = [{ id: "1", quand: "2026-12-26T10:00:00.000Z", qui: "zoe", appareil: "a", fait: "carte-lue", sur: cle }];
    const lues = cartesLues(faits);
    const carteDeNotion = enBrique({ notion: cle, ileProposee: "robot", titre: "Fictive", validee: true });
    const carteDEtape = { etape: "robot99", ile: "robot", titre: "Fictive" };
    expect(etatDUneNotion({ cle })).toBe("talon");
    expect(etatDUneNotion({ cle, carteDeNotion })).toBe("a-lire");
    expect(etatDUneNotion({ cle, carteDeNotion, lues })).toBe("lue");
    // L'étape est construite, la carte de notion retirée des sources. Le fait « carte-lue » est toujours là.
    expect(etatDUneNotion({ cle, carteDEtape, lues })).toBe("a-gagner");
    expect(etatDUneNotion({ cle, carteDEtape, lues, traversees: ["robot99"] })).toBe("gagnee");
    // Même si on a oublié de la retirer, l'étape l'emporte ; et l'essai des défauts le signale.
    expect(etatDUneNotion({ cle, carteDEtape, carteDeNotion, lues })).toBe("a-gagner");
  });
});

describe("dans l'album", () => {
  const zero = cartesDeLIle("zero");
  const rangee = (lecture) => rangeesDeLIle(zero, ["zero8"], null, lecture).rangees.find((r) => r.briques[0].carte.etape === "zero8");

  it("la silhouette de bout de rangée : muette pour un enfant, à toucher, puis remplacée par la carte grise", () => {
    expect(rangee(SANS_LECTURE)).toMatchObject({ talon: { cle: "ensemble-de-definition" }, lues: [] });
    expect(rangee(SANS_LECTURE).talon.aLire).toBeUndefined();
    expect(rangee(PARENT)).toMatchObject({ talon: { cle: "ensemble-de-definition", aLire: true }, lues: [] });
    const lue = rangee(ayantLu("ensemble-de-definition"));
    expect(lue.talon).toBe(null);
    expect(lue.lues.map((l) => l.cle)).toEqual(["ensemble-de-definition"]);
  });

  it("chaque carte lue est dans l'album, une seule fois, et ne compte pas parmi les gagnées", () => {
    const toutes = ayantLu(...CARTES_DE_NOTION.map((c) => c.notion));
    for (const traverses of [[], ["zero8", "zero9", "sondage10", "tresor11", "robot12", "boite1"]]) {
      const album = monAlbum(traverses, toutes);
      const posees = album.sections.flatMap((s) => [...s.lues, ...s.rangees.flatMap((r) => r.lues)]).map((l) => l.cle);
      expect(posees.slice().sort()).toEqual(toutes.lues.slice().sort());
      expect(album.lues).toBe(26);
      expect(album.gagnees).toBe(monAlbum(traverses).gagnees);
      expect(album.ilesCommencees).toBe(monAlbum(traverses).ilesCommencees);
    }
  });

  it("une île où l'enfant n'a que lu entre dans l'album ; sans le droit de voir, elle n'y est plus", () => {
    const album = monAlbum([], ayantLu("grandissement"));
    expect(album.sections).toHaveLength(1);
    expect(album.sections[0]).toMatchObject({ cle: "rayon", gagnees: 0, rangees: [], grille: [] });
    expect(monAlbum([], { lues: ["grandissement"], enRelecture: false }).sections).toEqual([]);
  });

  it("« À lire » : les cartes de la classe, par île, sans celles qu'on a lues", () => {
    const combien = (classe, lecture) => aLire(classe, lecture).reduce((n, ile) => n + ile.cartes.length, 0);
    expect(combien("2nde", SANS_LECTURE)).toBe(0);      // un enfant, tant que rien n'est validé
    expect(combien("2nde", PARENT)).toBe(26);
    expect(combien(null, PARENT)).toBe(26);
    expect(combien("4e", PARENT)).toBe(0);
    expect(combien("2nde", ayantLu("grandissement", "barycentre"))).toBe(24);
  });
});

describe("la révision", () => {
  it("une carte lue n'entre jamais dans les cartes du jour, même des mois après", () => {
    const faits = CARTES_DE_NOTION.map((c, i) => ({ id: "f" + i, quand: "2026-12-01T10:00:00.000Z", qui: "zoe", appareil: "a", fait: "carte-lue", sur: c.notion }));
    const plusTard = new Date("2027-06-01T10:00:00.000Z");
    expect(cartesDuJour(faits, cartesGagnees([]), plusTard)).toEqual([]);
    // Même si un écran, par erreur, la donnait pour gagnée : il faut un gain au journal.
    expect(cartesDuJour(faits, CARTES_DE_NOTION.map((c) => c.notion), plusTard)).toEqual([]);
  });
});
