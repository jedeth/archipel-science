// Les essais du monde de la roue (17 décembre 2026, la première, P2 : roue2 à roue7) : la hauteur de la
// nacelle est le sinus de l'angle ; la conversion degrés-radians ; les valeurs exactes et l'identité,
// confirmées par le VRAI Giac (giac-pour-les-essais.js) ; la vague réglée ; le contrôle d'une fiche ;
// et le dessin, sur un faux canevas, sans erreur et sans texte hors de la vue.
import { describe, it, expect } from "vitest";
import { ROUE, angleDe, radiansEnTexte, exactesALaMain, preparer, oublierGiac, vague, CRANS } from "./roue.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => ROUE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return ROUE.mesures(r, mode, ROUE.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "roue", vue: [320, 280], roue: donnee, corps: [{ id: "n", forme: "disque", x: 142, y: 150, r: 11, nom: "la nacelle" }], alt: "Un atelier de la roue.", ...extra });

describe("la roue : l'angle, les radians", () => {
  it("24 crans par tour, 15° chacun ; un tour vaut 2π", () => {
    expect(CRANS).toBe(24);
    expect(angleDe(6 / 24)).toBeCloseTo(Math.PI / 2, 12);
    expect(angleDe(1)).toBeCloseTo(2 * Math.PI, 12);
    expect([0, 2, 3, 4, 6, 8, 12, 18, 24].map(radiansEnTexte)).toEqual(["0", "π/6", "π/4", "π/3", "π/2", "2π/3", "π", "3π/2", "2π"]);
  });
  it("l'arc parcouru, en rayons, est l'angle en radians : un tour, 6,28 rayons", () => {
    expect(mesurer("radian", 1).lignes).toEqual(["angle : 360°", "= 2π rad", "arc : 6,28 rayons"]);
    expect(mesurer("radian", 6 / 24, { unite: 2 }).lignes).toEqual(["angle : π/2 rad", "= 90°", "arc : 1,57 rayons"]);
  });
  it("la hauteur de la nacelle est le sinus de l'angle, son abscisse le cosinus", () => {
    for (let i = 0; i <= 24; i++) {
      const m = mesurer("cercle", i / 24), x = (i * Math.PI) / 12;
      expect(m.sin).toBeCloseTo(Math.sin(x), 12);
      expect(m.cos).toBeCloseTo(Math.cos(x), 12);
      expect(mesurer("vague", i / 24, { taille: 2 }).hauteur).toBeCloseTo(2 * Math.sin(x), 12);
    }
  });
});

describe("Giac, source de vérité des valeurs exactes et de l'identité", () => {
  it("la table écrite à la main dit ce que dit Giac, à chaque angle remarquable ; l'identité vaut 0", async () => {
    const { giacPourLesEssais } = await import("../../lib/giac-pour-les-essais.js");
    const demander = await giacPourLesEssais();
    expect(await demander("simplify(cos(pi/6))")).toMatch(/^sqrt\(3\)\/2/);
    const giac = await preparer(demander);
    let compte = 0;
    for (let kk = 0; kk < 24; kk++) {
      const main = exactesALaMain(kk);
      if (main === null) { expect(giac.exactes[kk], "k = " + kk).toBeUndefined(); continue; }
      expect(giac.exactes[kk], "k = " + kk).toEqual(main);
      compte += 1;
    }
    expect(compte).toBe(16);   // les multiples de π/6 et de π/4
    expect(giac.identite).toBe("0");
    expect(mesurer("valeurs", 2 / 24).lignes).toEqual(["x = π/6 (30°)", "cos x = √3/2 (Giac)", "sin x = 1/2 (Giac)"]);
    expect(mesurer("identite", 5 / 24).lignes[2]).toBe("somme = 1,00 (Giac : toujours)");
    oublierGiac();
    expect(mesurer("valeurs", 2 / 24).lignes[1]).toBe("cos x = √3/2");
    expect(mesurer("valeurs", 1 / 24).exacte).toBe(0);   // 15° n'est pas un angle remarquable
  }, 60000);
});

describe("la vague réglée : a·sin(bx + c)", () => {
  it("l'amplitude monte les sommets, la pulsation resserre (période 2π/b), la phase décale", () => {
    expect(vague(2, 1, 0, Math.PI / 2)).toBeCloseTo(2, 12);
    for (const b of [1, 2, 3]) for (const x of [0.3, 1, 2]) expect(vague(1, b, 0, x + (2 * Math.PI) / b)).toBeCloseTo(vague(1, b, 0, x), 9);
    expect(vague(1, 1, 1, 0)).toBeCloseTo(1, 12);   // c = π/2 : sin(x + π/2) = cos x, qui vaut 1 en 0
    expect(mesurer("reglages", 3 / 24, { amplitude: 2, pulsation: 2 }).lignes).toEqual(["f(x) = 2 sin(2x)", "x = π/4", "f(x) = 2,00"]);
  });
  it("doubler la taille de la roue ne change pas la période", () => {
    for (const taille of [1, 2]) expect(Math.abs(mesurer("vague", 1, { taille }).hauteur)).toBeLessThan(1e-9);
  });
});

describe("le monde de la roue, dans une fiche", () => {
  it("est branché, et ses valeurs de réglage sont celles par défaut", () => {
    expect(MONDES_A_CURSEUR.roue).toBe(ROUE);
    for (const cle of ["unite", "taille", "amplitude", "pulsation", "phase"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôle, avec ses réglages et ses objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "reglages" }, { reglages: [{ cle: "amplitude", nom: "a" }, { cle: "pulsation", nom: "b" }], objectif: { corps: "n", mode: "arreter", reglages: { amplitude: 2, pulsation: 2 }, mesure: { cle: "valeur", min: 1.99, max: 2.01 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "valeurs" }, { objectif: { corps: "n", mode: "arreter", mesure: { cle: "degres", min: 30, max: 30 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "vague", taille: 9 }))).toContainEqual(expect.stringContaining("roue.taille"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["radian", [{ unite: 1 }, { unite: 2 }]], ["cercle", [{ unite: 1 }, { unite: 2 }]], ["valeurs", [{}]], ["identite", [{}]], ["vague", [{ taille: 1 }, { taille: 2 }]],
      ["reglages", [1, 2].flatMap((amplitude) => [1, 2, 3].flatMap((pulsation) => [0, 1, 2].map((phase) => ({ amplitude, pulsation, phase }))))]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = ROUE.geometrie(r, mode);
      for (let i = 0; i <= 24; i++) {
        const s = ROUE.ajuster(r, mode, i / 24), ctx = fauxCanevas(), m = ROUE.mesures(r, mode, s, {});
        ROUE.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#5b6ee1", LARGEUR: 320, HAUTEUR: 280, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
