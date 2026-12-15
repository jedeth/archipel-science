// Les essais du mode « dilution » du monde de la mole (14 décembre 2026), pour « Allonger le sirop »
// (tri13, la dilution) : le facteur et la concentration fille ; ce que le compteur écrit ; le
// contrôle d'une fiche ; et un dessin fait sur un faux canevas, pour vérifier qu'il ne casse pas et
// qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { MOLE, diluer } from "./mole.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (choisis = {}) => MOLE.regler({ mode: "dilution" }, choisis);
// La fraction de la glissière pour un volume prélevé (5 à 50 mL, par 5 mL).
const sDe = (ml) => (ml - 5) / 45;
const mesurer = (ml, choisis = {}) => { const r = regle(choisis); return MOLE.mesures(r, "dilution", MOLE.ajuster(r, "dilution", sDe(ml)), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "mole", vue: [320, 280], mole: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "la pipette" }], alt: "Un atelier.", ...extra });

describe("la dilution (dilution, tri13)", () => {
  it("F = V fiole ÷ V prélevé, et C fille = C mère ÷ F", () => {
    expect(diluer(10, 20, 100)).toEqual({ facteur: 5, fille: 2 });
    expect(diluer(10, 20, 50)).toEqual({ facteur: 2.5, fille: 4 });
    expect(diluer(8, 10, 100)).toEqual({ facteur: 10, fille: 0.8 });
    // La masse de soluté ne change pas : C mère × V prélevé = C fille × V fiole.
    for (const fiole of [50, 100, 200]) for (let v = 5; v <= 50; v += 5) {
      const { fille } = diluer(10, v, fiole);
      expect(fille * fiole).toBeCloseTo(10 * v, 9);
    }
  });
  it("le curseur prélève de 5 à 50 mL, par 5 mL", () => {
    const r = regle();
    expect(MOLE.mesures(r, "dilution", 0, {}).prelevement).toBe(5);
    expect(MOLE.mesures(r, "dilution", 1, {}).prelevement).toBe(50);
    expect(MOLE.ajuster(r, "dilution", 0.36)).toBeCloseTo(3 / 9, 9);
    expect(mesurer(35).prelevement).toBe(35);
  });
  it("le compteur écrit le prélèvement, le facteur et la concentration fille", () => {
    expect(mesurer(20).lignes).toEqual(["pipette : 20 mL à 10 g/L", "fiole de 100 mL : diluée 5 fois", "C = 10 × 20 ÷ 100 = 2 g/L"]);
    expect(mesurer(20, { fiole: 50 }).lignes).toEqual(["pipette : 20 mL à 10 g/L", "fiole de 50 mL : diluée 2,5 fois", "C = 10 × 20 ÷ 50 = 4 g/L"]);
    expect(mesurer(15).lignes[1]).toBe("fiole de 100 mL : diluée 6,67 fois");
    expect(mesurer(50, { fiole: 50 }).lignes[1]).toBe("fiole de 50 mL : pas diluée");
    expect(mesurer(20, { fiole: 50 })).toMatchObject({ prelevement: 20, facteur: 2.5, fille: 4 });
  });
  it("se contrôle, avec ses réglages et son objectif", () => {
    expect(VALEURS_PAR_DEFAUT.fiole.map((v) => v.nom)).toEqual(["100 mL", "50 mL", "200 mL"]);
    expect(controlerLAtelier(atelier({ mode: "dilution", fiole: 50 }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "fille", min: 4, max: 4 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "dilution" }, { reglages: [{ cle: "fiole", nom: "La fiole" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "dilution", fiole: 5000 }))).toContainEqual(expect.stringContaining("mole.fiole"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    for (const fiole of [50, 100, 200]) {
      const r = regle({ fiole }), g = MOLE.geometrie(r, "dilution");
      for (let v = 5; v <= 50; v += 5) {
        const s = sDe(v), ctx = fauxCanevas(), m = MOLE.mesures(r, "dilution", s, {});
        MOLE.dessiner(ctx, g, m, { r, mode: "dilution", s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: "la pipette", outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), fiole + " " + v).toEqual([]);
      }
    }
  });
});
