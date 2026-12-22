// Les essais du monde de la sinusoïde (22 décembre 2026, l'île « Le courant qui tourne », alternatif1 à 5) : la tension
// de la prise et sa période ; la valeur efficace (la moyenne du carré vaut la moitié) ; les trois puissances ; les deux
// flèches de Fresnel ; la somme de deux sinusoïdes, dont l'amplitude et l'identité sont confirmées par le VRAI Giac ;
// le contrôle d'une fiche ; et le dessin, sur un faux canevas, sans erreur et sans texte hors de la vue.
import { describe, it, expect } from "vitest";
import { SINUSOIDE, periode, tension, efficace, moyenneDuCarre, puissances, somme, amplitudeEtRetard, SOMMES, preparer, oublierGiac } from "./sinusoide.js";
import { CX, CY } from "./roue.js";
import { nombre } from "./commun.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => SINUSOIDE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return SINUSOIDE.mesures(r, mode, SINUSOIDE.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "sinusoide", vue: [320, 280], sinusoide: donnee, corps: [{ id: "f", forme: "disque", x: 142, y: 150, r: 11, nom: "la flèche" }], alt: "Un atelier de la sinusoïde.", ...extra });

describe("la prise : une tension qui tourne", () => {
  it("50 Hz font une période de 20 ms ; 60 Hz, 16,7 ms", () => {
    expect(periode(50)).toBe(20);
    expect(periode(60)).toBeCloseTo(16.667, 3);
    expect(mesurer("oscillo", 6 / 24).lignes).toEqual(["t = 5,00 ms", "u = 325 V", "T = 20,0 ms · f = 50 Hz"]);
    expect(mesurer("oscillo", 6 / 24, { frequence: 60 }).temps).toBeCloseTo(4.1667, 4);
  });
  it("la crête revient à chaque tour, et la tension s'annule deux fois par période", () => {
    expect(mesurer("oscillo", 0).tension).toBeCloseTo(0, 9);
    expect(mesurer("oscillo", 12 / 24).tension).toBeCloseTo(0, 9);
    expect(mesurer("oscillo", 18 / 24).tension).toBeCloseTo(-325, 9);
    expect(tension(17, Math.PI / 2)).toBe(17);
  });
});

describe("la valeur efficace : 325 V de crête, 230 V efficaces", () => {
  it("Û ÷ √2", () => {
    expect(efficace(325)).toBeCloseTo(229.81, 2);
    expect(Math.round(efficace(325))).toBe(230);
    expect(Math.round(efficace(17))).toBe(12);
    expect(mesurer("efficace", 0).lignes).toEqual(["u = 0 V", "crête : Û = 325 V", "efficace : Û ÷ √2 = 230 V"]);
  });
  it("la moyenne de sin² vaut un demi au bout d'une demi-période et d'une période", () => {
    expect(moyenneDuCarre(Math.PI)).toBeCloseTo(0.5, 12);
    expect(moyenneDuCarre(2 * Math.PI)).toBeCloseTo(0.5, 12);
    expect(moyenneDuCarre(0)).toBe(0);
  });
  it("à 45°, la tension vaut exactement sa valeur efficace", () => {
    expect(mesurer("efficace", 3 / 24).tension).toBeCloseTo(efficace(325), 9);
  });
});

describe("les trois puissances", () => {
  it("P = UI cos φ, Q = UI sin φ, S = UI", () => {
    const p = puissances(230, 10, Math.PI / 3);
    expect(p.apparente).toBe(2300);
    expect(p.active).toBeCloseTo(1150, 9);
    expect(p.reactive).toBeCloseTo(1991.86, 2);
    expect(p.active ** 2 + p.reactive ** 2).toBeCloseTo(p.apparente ** 2, 6);
    expect(mesurer("puissance", 4 / 24).lignes).toEqual(["φ = 60° · cos φ = 0,50", "P = " + nombre(1150) + " W · Q = " + nombre(1992) + " var", "S = U × I = " + nombre(2300) + " VA"]);
  });
  it("le déphasage ne dépasse pas un quart de tour", () => {
    expect(mesurer("puissance", 0.9).dephasage).toBe(90);
    expect(mesurer("puissance", 0).facteur).toBe(1);
  });
});

describe("les flèches de Fresnel", () => {
  it("u₂, en avance de 90°, est à sa crête quand u₁ part de zéro", () => {
    const m = mesurer("fresnel", 0, { avance: 90 });
    expect(m.valeur1).toBeCloseTo(0, 9);
    expect(m.valeur2).toBeCloseTo(325, 9);
    expect(mesurer("fresnel", 5 / 24, { avance: 0 }).valeur2).toBeCloseTo(mesurer("fresnel", 5 / 24, { avance: 0 }).valeur1, 9);
  });
});

describe("deux sinusoïdes font une sinusoïde", () => {
  it("a cos ωt + b sin ωt = A cos(ωt − θ), A = √(a² + b²)", () => {
    for (const { a, b } of Object.values(SOMMES)) {
      const { A, retard } = amplitudeEtRetard(a, b);
      for (const t of [0, 0.4, 1.7, 3, 5.5]) expect(somme(a, b, t)).toBeCloseTo(A * Math.cos(t - retard), 12);
    }
    expect(amplitudeEtRetard(3, 4).A).toBe(5);
    // a = 1, b = √3 : A = 2, retard 60° ; la crête tombe sur un cran du curseur.
    expect(mesurer("somme", 4 / 24, { coefs: 3 }).somme).toBeCloseTo(2, 12);
  });
  it("Giac donne l'amplitude exacte et confirme l'identité ; la table à la main dit la même chose", async () => {
    const { giacPourLesEssais } = await import("../../lib/giac-pour-les-essais.js");
    const demander = await giacPourLesEssais();
    const giac = await preparer(demander);
    for (const [cle, { ecrit }] of Object.entries(SOMMES)) {
      expect(giac.amplitudes[cle], "coefs " + cle).toBe(ecrit);
      expect(giac.identite[cle], "coefs " + cle).toBe("0");
    }
    expect(mesurer("somme", 0, { coefs: 2 }).lignes[1]).toBe("A = √(a² + b²) = √2 (Giac)");
    oublierGiac();
    expect(mesurer("somme", 0, { coefs: 2 }).lignes[1]).toBe("A = √(a² + b²) = √2");
  }, 60000);
});

describe("le monde de la sinusoïde, dans une fiche", () => {
  it("est branché, dérive de la roue, et ses valeurs de réglage tiennent en 14 signes", () => {
    expect(MONDES_A_CURSEUR.sinusoide).toBe(SINUSOIDE);
    const g = SINUSOIDE.geometrie(regle("oscillo"), "oscillo");
    expect(g.chemin[0]).toEqual({ x: CX + 58, y: CY });
    for (const cle of ["prise", "frequence", "avance", "coefs"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôle, avec ses réglages et ses objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "oscillo" }, { reglages: [{ cle: "frequence", nom: "Le réseau" }], objectif: { corps: "f", mode: "arreter", reglages: { frequence: 60 }, mesure: { cle: "temps", min: 4.1, max: 4.2 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "somme" }, { reglages: [{ cle: "coefs", nom: "Les coefficients" }], objectif: { corps: "f", mode: "arreter", reglages: { coefs: 3 }, mesure: { cle: "somme", min: 1.99, max: 2.01 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "fresnel", avance: 120 }))).toContainEqual(expect.stringContaining("sinusoide.avance"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["oscillo", [{ prise: 325, frequence: 50 }, { prise: 17, frequence: 60 }]], ["efficace", [{ prise: 325 }, { prise: 17 }]], ["puissance", [{}]],
      ["fresnel", [{ avance: 0 }, { avance: 60 }, { avance: 90 }]], ["somme", [{ coefs: 1 }, { coefs: 2 }, { coefs: 3 }]]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = SINUSOIDE.geometrie(r, mode);
      for (let i = 0; i <= 24; i++) {
        const s = SINUSOIDE.ajuster(r, mode, i / 24), ctx = fauxCanevas(), m = SINUSOIDE.mesures(r, mode, s, {});
        SINUSOIDE.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#d4622a", LARGEUR: 320, HAUTEUR: 280, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
