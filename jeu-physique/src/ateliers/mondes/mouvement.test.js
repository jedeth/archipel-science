// Les essais du monde du mouvement (14 décembre 2026), pour « La flèche de la vitesse » (chute11) :
// les images de la chronophotographie, la vitesse par la corde Mₖ₋₁Mₖ₊₁, Δv d'une image à l'autre ;
// ce que le compteur écrit ; le contrôle d'une fiche ; et un dessin fait sur un faux canevas, pour
// vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { MOUVEMENT, imagesDuLancer, vitesseALImage, sDeLImage, enIndice, SOL } from "./mouvement.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (choisis = {}) => MOUVEMENT.regler({ mode: "chrono" }, choisis);
const mesurer = (k, choisis = {}) => { const r = regle(choisis); return MOUVEMENT.mesures(r, "chrono", sDeLImage(r, k)); };
const atelier = (extra = {}) => ({ type: "atelier", monde: "mouvement", vue: [320, 280], mouvement: { mode: "chrono" }, corps: [{ id: "f", forme: "disque", x: 70, y: 116, r: 12, nom: "la flèche" }], alt: "Un atelier.", ...extra });

describe("la chronophotographie (chrono, chute11)", () => {
  it("est branchée parmi les mondes à curseur", () => {
    expect(MONDES_A_CURSEUR.mouvement).toBe(MOUVEMENT);
  });
  it("prend une image toutes les 0,1 s, au-dessus du sol : neuf en cloche, six à l'horizontale, sept lâchée", () => {
    expect(imagesDuLancer(1)).toHaveLength(9);
    expect(imagesDuLancer(2)).toHaveLength(6);
    expect(imagesDuLancer(3)).toHaveLength(7);
    for (const lancer of [1, 2, 3]) for (const p of imagesDuLancer(lancer)) expect(p.y).toBeLessThan(SOL - 12);
    // En cloche : la balle est au plus haut à la troisième image.
    const cloche = imagesDuLancer(1), plusHaute = cloche.reduce((a, b) => (b.y < a.y ? b : a));
    expect(cloche.indexOf(plusHaute)).toBe(3);
  });
  it("la vitesse en Mₖ vaut Mₖ₋₁Mₖ₊₁ ÷ 0,2 s ; au sommet, 3 m/s à l'horizontale", () => {
    const im = imagesDuLancer(1);
    expect(vitesseALImage(im, 3).v).toBeCloseTo(3, 9);
    expect(vitesseALImage(im, 3).angle).toBeCloseTo(0, 9);
    expect(vitesseALImage(im, 3).corde).toBeCloseTo(0.6, 9);
    expect(vitesseALImage(im, 1).angle).toBeGreaterThan(0);
    expect(vitesseALImage(im, 5).angle).toBeLessThan(0);
    // La chute libre : 0,98 m/s, puis 1,96, 2,94…
    const chute = imagesDuLancer(3);
    expect([1, 2, 3, 4, 5].map((k) => vitesseALImage(chute, k).v)).toEqual([0.98, 1.96, 2.94, 3.92, 4.9].map((v) => expect.closeTo(v, 9)));
  });
  it("d'une image à l'autre, la flèche gagne 0,98 m/s vers le bas, quel que soit le lancer", () => {
    for (const lancer of [1, 2, 3]) {
      const n = imagesDuLancer(lancer).length;
      for (let k = 2; k < n - 1; k++) {
        const m = mesurer(k, { lancer });
        expect(m.dv.x).toBeCloseTo(0, 9);
        expect(m.dv.y).toBeCloseTo(-0.98, 9);
        expect(m.lignes[3]).toBe("Δv = 0,98 m/s, vers le bas");
      }
    }
  });
  it("écrit l'image, la corde, la vitesse", () => {
    expect(mesurer(3).lignes.slice(0, 3)).toEqual(["M₃ : t = 0,3 s", "M₂M₄ = 60 cm en 0,2 s", "v = 3,00 m/s"]);
    expect(mesurer(1).lignes).toEqual(["M₁ : t = 0,1 s", "M₀M₂ = 72 cm en 0,2 s", "v = 3,58 m/s"]);
    expect(mesurer(3).image).toBe(3);
    expect(enIndice(12)).toBe("₁₂");
  });
  it("le curseur s'arrête sur une image, jamais sur la première ni la dernière", () => {
    const r = regle(), vus = new Set();
    for (let i = 0; i <= 200; i++) vus.add(MOUVEMENT.mesures(r, "chrono", MOUVEMENT.ajuster(r, "chrono", i / 200)).image);
    expect([...vus].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(MOUVEMENT.ajuster(r, "chrono", 0.0001)).toBe(0);
  });
  it("se contrôle dans une fiche, avec son réglage et son objectif", () => {
    expect(controlerLAtelier(atelier({ reglages: [{ cle: "lancer", nom: "Le lancer" }], objectif: { corps: "f", mode: "arreter", reglages: { lancer: 1 }, mesure: { cle: "image", min: 3, max: 3 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mouvement: { mode: "chrono", lancer: 9 } }))).toContainEqual(expect.stringContaining("mouvement.lancer"));
    expect(VALEURS_PAR_DEFAUT.lancer.map((v) => v.valeur)).toEqual([1, 2, 3]);
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    for (const lancer of [1, 2, 3]) {
      const r = regle({ lancer }), g = MOUVEMENT.geometrie(r, "chrono"), n = g.images.length;
      for (let k = 1; k < n - 1; k++) {
        const s = sDeLImage(r, k), ctx = fauxCanevas(), m = MOUVEMENT.mesures(r, "chrono", s);
        MOUVEMENT.dessiner(ctx, g, m, { r, mode: "chrono", s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), "lancer " + lancer + ", image " + k).toEqual([]);
      }
    }
  });
});
