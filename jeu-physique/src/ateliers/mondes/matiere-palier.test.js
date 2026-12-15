// Les essais du mode « palier » du monde de la matière (14 décembre 2026), pour « Le prix du
// glaçon » (chaud13) : Q = m × L, la température qui ne bouge pas pendant le changement d'état ; ce
// que le compteur écrit ; le contrôle d'une fiche ; et un dessin fait sur un faux canevas, pour
// vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { MATIERE, etatDuPalier, CHANGEMENTS } from "./matiere.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (choisis = {}) => MATIERE.regler({ mode: "palier" }, choisis);
// La position de la glissière pour une énergie donnée.
const sDe = (energie, choisis = {}) => energie / CHANGEMENTS[regle(choisis).changement].max;
const mesurer = (energie, choisis = {}) => { const r = regle(choisis); return MATIERE.mesures(r, "palier", MATIERE.ajuster(r, "palier", sDe(energie, choisis))); };
const atelier = (extra = {}) => ({ type: "atelier", monde: "matiere", vue: [320, 280], matiere: { mode: "palier" }, corps: [{ id: "e", forme: "disque", x: 40, y: 256, r: 11, nom: "l'énergie" }], alt: "Un atelier.", ...extra });

describe("le palier (palier, chaud13)", () => {
  it("Q = m × L : un glaçon de 20 g demande 6 680 J, deux glaçons le double", () => {
    expect(etatDuPalier(6680, 20, 1)).toEqual({ change: 20, temperature: 0, fini: 1 });
    expect(etatDuPalier(6679, 20, 1).fini).toBe(0);
    expect(etatDuPalier(13360, 40, 1).fini).toBe(1);
    expect(etatDuPalier(6680, 40, 1).change).toBeCloseTo(20, 9);
    // Vaporiser : 2 260 J par gramme, près de sept fois plus.
    expect(etatDuPalier(45200, 20, 2).fini).toBe(1);
    expect(CHANGEMENTS[2].L / CHANGEMENTS[1].L).toBeCloseTo(6.77, 2);
  });
  it("la température ne bouge pas pendant le changement d'état, puis l'eau se réchauffe", () => {
    for (const e of [0, 1000, 5000, 6600]) expect(etatDuPalier(e, 20, 1).temperature).toBe(0);
    for (const e of [0, 20000, 45000]) expect(etatDuPalier(e, 20, 2).temperature).toBe(100);
    expect(etatDuPalier(10000, 20, 1).temperature).toBeCloseTo(3320 / (20 * 4.185), 9);
    expect(etatDuPalier(1e6, 20, 1).temperature).toBe(100);
  });
  it("écrit l'énergie, ce qui a changé d'état, la température, et le prix d'un gramme", () => {
    expect(mesurer(3300).lignes).toEqual(["énergie fournie : 3 300 J", "fondu : 9,9 g sur 20", "température : 0,0 °C", "soit 334 J par gramme fondu"]);
    expect(mesurer(6700).lignes).toEqual(["énergie fournie : 6 700 J", "fondu : 20 g sur 20", "température : 0,2 °C", "tout a fondu"]);
    expect(mesurer(10000, { grammes: 40 }).lignes[1]).toBe("fondu : 29,9 g sur 40");
    expect(mesurer(45500, { changement: 2 }).lignes).toEqual(["énergie fournie : 45 500 J", "vaporisé : 20 g sur 20", "température : 100 °C", "tout est parti en vapeur"]);
    expect(mesurer(22600, { changement: 2 }).lignes[3]).toBe("soit 2 260 J par gramme vaporisé");
  });
  it("va par crans de 100 J (fondre) ou de 500 J (vaporiser)", () => {
    expect(mesurer(6680).energie).toBe(6700);
    expect(mesurer(6640).energie).toBe(6600);
    expect(mesurer(45300, { changement: 2 }).energie).toBe(45500);
  });
  it("se contrôle dans une fiche, avec ses réglages et son objectif", () => {
    expect(controlerLAtelier(atelier({ reglages: [{ cle: "changement", nom: "Le changement" }, { cle: "grammes", nom: "La masse" }], objectif: { corps: "e", mode: "arreter", mesure: { cle: "temperature", min: 0.01, max: 5 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ matiere: { mode: "palier", changement: 3 } }))).toContainEqual(expect.stringContaining("matiere.changement"));
    expect(VALEURS_PAR_DEFAUT.changement.map((v) => v.nom)).toEqual(["fondre", "vaporiser"]);
    expect(VALEURS_PAR_DEFAUT.grammes.map((v) => v.valeur)).toEqual([20, 40]);
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    for (const choisis of [{}, { grammes: 40 }, { changement: 2 }, { changement: 2, grammes: 40 }]) {
      const r = regle(choisis), g = MATIERE.geometrie(r, "palier");
      for (const s of [0, 0.3, 0.67, 1]) {
        const ctx = fauxCanevas(), m = MATIERE.mesures(r, "palier", s);
        MATIERE.dessiner(ctx, g, m, { r, mode: "palier", s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
