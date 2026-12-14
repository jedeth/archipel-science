// Les essais du mode « dix » du monde du mouvement (14 décembre 2026), pour « Dix lâchers, dix temps »
// (chute12, la variabilité de la mesure) : les deux relevés, la moyenne, l'écart-type, les classes de
// l'histogramme ; ce que le compteur écrit ; le contrôle d'une fiche ; et un dessin fait sur un faux
// canevas, pour vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { MOUVEMENT, RELEVES, DUREE_VRAIE, moyenne, ecartType, classeDe, sDeLImage } from "./mouvement.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (choisis = {}) => MOUVEMENT.regler({ mode: "dix" }, choisis);
// La n-ième mesure : le curseur au cran n − 1 sur 19.
const mesurer = (n, choisis = {}) => { const r = regle(choisis); return MOUVEMENT.mesures(r, "dix", MOUVEMENT.ajuster(r, "dix", (n - 1) / 19)); };
const atelier = (extra = {}) => ({ type: "atelier", monde: "mouvement", vue: [320, 280], mouvement: { mode: "dix" }, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "les mesures" }], alt: "Un histogramme de mesures.", ...extra });

describe("dix lâchers, dix temps (dix, chute12)", () => {
  it("la balle lâchée de 2 m tombe en 0,64 s ; chaque relevé a vingt temps", () => {
    expect(DUREE_VRAIE).toBeCloseTo(0.639, 3);
    expect(RELEVES[1].temps).toHaveLength(20);
    expect(RELEVES[2].temps).toHaveLength(20);
    // À la vidéo, 50 images par seconde : des temps ronds au cinquantième.
    for (const t of RELEVES[2].temps) expect(Math.abs(t * 50 - Math.round(t * 50))).toBeLessThan(1e-9);
  });
  it("au chronomètre, la moyenne vaut 0,65 s et l'écart-type 0,05 s ; à la vidéo, 0,64 s et 0,01 s", () => {
    expect(moyenne(RELEVES[1].temps)).toBeCloseTo(0.65, 2);
    expect(ecartType(RELEVES[1].temps)).toBeCloseTo(0.047, 3);
    expect(moyenne(RELEVES[2].temps)).toBeCloseTo(0.641, 3);
    expect(ecartType(RELEVES[2].temps)).toBeCloseTo(0.014, 3);
    expect(ecartType([0.66])).toBeNull();
    expect(ecartType([0.6, 0.7])).toBeCloseTo(Math.sqrt(0.005), 9);   // on divise par n − 1
  });
  it("une seule mesure s'écarte franchement des autres : la septième, au chronomètre", () => {
    const loin = RELEVES[1].temps.map((t, i) => [t, i + 1]).filter(([t]) => t >= 0.75);
    expect(loin).toEqual([[0.78, 7]]);
    expect(RELEVES[2].temps.every((t) => t < 0.75)).toBe(true);
  });
  it("range chaque temps dans sa classe de 0,02 s, de 0,56 à 0,80 s", () => {
    expect(classeDe(0.56)).toBe(0);
    expect(classeDe(0.64)).toBe(4);
    expect(classeDe(0.65)).toBe(4);
    expect(classeDe(0.78)).toBe(11);
    for (const k of [1, 2]) for (const t of RELEVES[k].temps) expect(classeDe(t)).toBeLessThan(12);
  });
  it("le compteur écrit la mesure, la moyenne et l'écart-type de celles déjà prises", () => {
    expect(mesurer(1).lignes).toEqual(["mesure n° 1 : 0,66 s", "moyenne des 1 : 0,66 s", "une mesure : pas d'écart-type"]);
    expect(mesurer(7).lignes).toEqual(["mesure n° 7 : 0,78 s", "moyenne des 7 : 0,67 s", "écart-type : 0,06 s"]);
    expect(mesurer(20, { releve: 2 }).lignes).toEqual(["mesure n° 20 : 0,64 s", "moyenne des 20 : 0,64 s", "écart-type : 0,01 s"]);
    expect(mesurer(7)).toMatchObject({ mesures: 7, valeur: 0.78 });
  });
  it("le curseur s'arrête sur chaque mesure, de 1 à 20", () => {
    const r = regle();
    expect(MOUVEMENT.ajuster(r, "dix", 0.51)).toBeCloseTo(10 / 19, 9);
    expect(MOUVEMENT.mesures(r, "dix", 0).mesures).toBe(1);
    expect(MOUVEMENT.mesures(r, "dix", 1).mesures).toBe(20);
  });
  it("le mode chrono ne change pas", () => {
    const r = MOUVEMENT.regler({ mode: "chrono" });
    expect(MOUVEMENT.mesures(r, "chrono", sDeLImage(r, 3)).lignes[2]).toBe("v = 3,00 m/s");
  });
  it("se contrôle, avec ses réglages et son objectif", () => {
    expect(VALEURS_PAR_DEFAUT.releve.map((v) => v.nom)).toEqual(["chronomètre", "vidéo"]);
    expect(controlerLAtelier(atelier({ reglages: [{ cle: "releve", nom: "Le relevé" }], objectif: { corps: "c", mode: "arreter", mesure: { cle: "valeur", min: 0.75, max: 0.8 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mouvement: { mode: "dix", releve: 5 } }))).toContainEqual(expect.stringContaining("mouvement.releve"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    for (const releve of [1, 2]) {
      const r = regle({ releve }), g = MOUVEMENT.geometrie(r, "dix");
      for (let n = 1; n <= 20; n++) {
        const s = (n - 1) / 19, ctx = fauxCanevas(), m = MOUVEMENT.mesures(r, "dix", s);
        MOUVEMENT.dessiner(ctx, g, m, { r, mode: "dix", s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: "les mesures", outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), releve + " " + n).toEqual([]);
      }
    }
  });
});
