// Les essais du mode « lewis » du monde de l'atome (14 décembre 2026), pour « Des points et des
// traits » (carbone12, le schéma de Lewis) : les électrons de valence, les liaisons formées une à
// une, l'octet et le duet, les doublets non liants ; ce que le compteur écrit ; le contrôle d'une
// fiche ; et un dessin fait sur un faux canevas, pour vérifier qu'il ne casse pas et qu'aucun texte
// ne sort de la vue.
import { describe, it, expect } from "vitest";
import { ATOME, MOLECULES, schema, couchesDe } from "./atome.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (choisis = {}) => ATOME.regler({ mode: "lewis" }, choisis);
// Après k liaisons, pour la molécule choisie.
const mesurer = (k, molecule = 1) => { const r = regle({ molecule }), total = MOLECULES[molecule].liaisons.length; return ATOME.mesures(r, "lewis", ATOME.ajuster(r, "lewis", k / total)); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "atome", vue: [320, 280], atome: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "les liaisons" }], alt: "Un atelier.", ...extra });
const Z = { H: 1, C: 6, N: 7, O: 8 };

describe("le schéma de Lewis (lewis, carbone12)", () => {
  it("chaque atome a autant d'électrons de valence que sur sa dernière couche", () => {
    for (const mol of Object.values(MOLECULES)) for (const a of mol.atomes) {
      const valence = Object.values(a.e).reduce((n, v) => n + (v === "p" ? 2 : v), 0);
      expect(valence, mol.formule + " " + a.s).toBe(couchesDe(Z[a.s]).at(-1));
    }
  });
  it("toutes les liaisons faites : chaque atome a son octet, ou son duet, et plus d'électron célibataire", () => {
    for (const mol of Object.values(MOLECULES)) {
      const s = schema(mol, mol.liaisons.length);
      for (const a of s.atomes) expect(a.comble, mol.formule + " " + a.s).toBe(true);
      expect(s.celibataires, mol.formule).toBe(0);
      // Pas plus tôt : avant la dernière liaison, au moins un atome n'est pas comblé.
      expect(schema(mol, mol.liaisons.length - 1).atomes.every((a) => a.comble), mol.formule).toBe(false);
    }
  });
  it("les doublets non liants : 2 pour l'eau, 1 pour l'ammoniac, 0 pour le méthane, 4 pour le CO₂", () => {
    expect([1, 2, 3, 4].map((k) => schema(MOLECULES[k], MOLECULES[k].liaisons.length).nonLiants)).toEqual([2, 1, 0, 4]);
  });
  it("le dioxyde de carbone a deux liaisons doubles", () => {
    const s = schema(MOLECULES[4], 4);
    expect(s.faites.filter(([i, j]) => i === 1 && j === 0)).toHaveLength(2);
    expect(s.atomes[1].liaisons).toBe(4);
  });
  it("le compteur suit les liaisons, une à une", () => {
    expect(mesurer(0).lignes).toEqual(["H₂O : 0 liaison sur 2", "O : 6 électrons autour", "électrons célibataires : 4"]);
    expect(mesurer(1).lignes).toEqual(["H₂O : 1 liaison sur 2", "O : 7 électrons autour", "électrons célibataires : 2"]);
    expect(mesurer(2).lignes).toEqual(["H₂O : 2 liaisons sur 2", "O : 8 électrons, l'octet", "doublets non liants : 2"]);
    expect(mesurer(4, 4).lignes).toEqual(["CO₂ : 4 liaisons sur 4", "C : 8 électrons, l'octet", "doublets non liants : 4"]);
    expect(mesurer(3, 2)).toMatchObject({ liaisons: 3, complete: 1, combles: 4 });
    expect(mesurer(2, 4)).toMatchObject({ liaisons: 2, complete: 0 });
  });
  it("le curseur a autant de crans que la molécule a de liaisons", () => {
    expect(ATOME.ajuster(regle({ molecule: 1 }), "lewis", 0.4)).toBeCloseTo(0.5, 9);
    expect(ATOME.ajuster(regle({ molecule: 2 }), "lewis", 0.4)).toBeCloseTo(1 / 3, 9);
    expect(ATOME.ajuster(regle({ molecule: 3 }), "lewis", 0.4)).toBeCloseTo(0.5, 9);
  });
  it("se contrôle, avec ses réglages et son objectif", () => {
    expect(VALEURS_PAR_DEFAUT.molecule.map((v) => v.nom)).toEqual(["l'eau", "l'ammoniac", "le méthane", "le CO₂"]);
    expect(controlerLAtelier(atelier({ mode: "lewis", molecule: 4 }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "complete", min: 1, max: 1 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "lewis" }, { reglages: [{ cle: "molecule", nom: "La molécule" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "lewis", molecule: 9 }))).toContainEqual(expect.stringContaining("atome.molecule"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    for (const molecule of [1, 2, 3, 4]) {
      const r = regle({ molecule }), g = ATOME.geometrie(r, "lewis"), total = MOLECULES[molecule].liaisons.length;
      for (let k = 0; k <= total; k++) {
        const s = k / total, ctx = fauxCanevas(), m = ATOME.mesures(r, "lewis", s);
        ATOME.dessiner(ctx, g, m, { r, mode: "lewis", s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: "les liaisons", outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), molecule + " " + k).toEqual([]);
      }
    }
  });
});
