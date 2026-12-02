// Les essais de chantiers.js : les étapes dessinées sur la carte mais pas encore codées.
import { describe, it, expect } from "vitest";
import { LIGNES, EPISODE } from "./episodes.js";
import { ETAPES_CONSTRUITES, estEnConstruction, etapesJouables, sansLesChantiers } from "./chantiers.js";
import { etatsDuJeu } from "./monde.js";

describe("les étapes en construction", () => {
  it("chaque île en chantier existe, et ses étapes construites sont bien les siennes", () => {
    for (const [cle, construites] of Object.entries(ETAPES_CONSTRUITES)) {
      const ligne = LIGNES.find((l) => l.cle === cle);
      expect(ligne, cle).toBeDefined();
      for (const id of construites) expect(EPISODE[id].ligne, id).toBe(cle);
    }
  });

  it("sur l'île de l'air, seule la première étape se joue", () => {
    expect(estEnConstruction("air1")).toBe(false);
    for (let numero = 2; numero <= 12; numero++) {
      expect(estEnConstruction("air" + numero), "air" + numero).toBe(true);
    }
  });

  it("les six îles des Nombres sont dessinées, mais aucune de leurs étapes ne se joue", () => {
    for (const cle of ["parts", "zero", "recette", "briques", "geants", "racine"]) {
      const ligne = LIGNES.find((l) => l.cle === cle);
      expect(ETAPES_CONSTRUITES[cle], cle).toEqual([]);
      expect(etapesJouables(ligne), cle).toEqual([]);
      for (const episode of ligne.episodes) expect(estEnConstruction(episode.id), episode.id).toBe(true);
    }
  });

  it("les trois îles des Formes sont dessinées, mais aucune de leurs étapes ne se joue", () => {
    for (const cle of ["compas", "plein", "tresor"]) {
      const ligne = LIGNES.find((l) => l.cle === cle);
      expect(ETAPES_CONSTRUITES[cle], cle).toEqual([]);
      expect(etapesJouables(ligne), cle).toEqual([]);
      for (const episode of ligne.episodes) expect(estEnConstruction(episode.id), episode.id).toBe(true);
    }
  });

  it("le jeu compte 57 étapes à jouer sur 145 dessinées", () => {
    expect(LIGNES.flatMap((ligne) => ligne.episodes)).toHaveLength(145);
    expect(LIGNES.flatMap((ligne) => etapesJouables(ligne))).toHaveLength(57);
  });

  it("les étapes des autres îles ne sont pas en construction", () => {
    for (const id of ["ep1", "c3", "v4", "m6", "x18", "p11"]) expect(estEnConstruction(id), id).toBe(false);
    expect(estEnConstruction("inconnue")).toBe(false);
  });

  it("etapesJouables : une île finie garde tout, l'île de l'air ne garde que ses étapes construites", () => {
    const ressort = LIGNES.find((l) => l.cle === "ressort");
    expect(etapesJouables(ressort)).toHaveLength(ressort.episodes.length);
    const air = LIGNES.find((l) => l.cle === "air");
    expect(air.episodes).toHaveLength(12);
    expect(etapesJouables(air).map((e) => e.id)).toEqual(ETAPES_CONSTRUITES.air);
  });

  it("sansLesChantiers : une étape en construction n'est jamais ouverte", () => {
    const corriges = sansLesChantiers({ air1: "traverse", air2: "ouvert", air3: "envue", ep1: "ouvert" });
    expect(corriges).toEqual({ air1: "traverse", air2: "envue", air3: "envue", ep1: "ouvert" });
  });

  it("sur la carte, traverser la première étape n'ouvre pas la deuxième", () => {
    expect(etatsDuJeu([]).air1).toBe("ouvert");
    const etats = etatsDuJeu(["air1"]);
    expect(etats.air1).toBe("traverse");
    expect(etats.air2).toBe("envue");
  });
});
