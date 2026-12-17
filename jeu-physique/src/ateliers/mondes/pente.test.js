// Les essais du monde de la pente (17 décembre 2026, la première, P1 : pente3 à pente6 et chute6) : la
// pente lue au zoom s'approche du nombre dérivé calculé ; la tangente ; le signe de f′ et les variations ;
// le maximum de la boîte ; la chute en trois crans ; le contrôle d'une fiche ; et un dessin fait sur un
// faux canevas, pour vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { PENTE, COURBES, penteLue, tangente, volume, penteDuVolume, ASTRES, chute } from "./pente.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => PENTE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return PENTE.mesures(r, mode, PENTE.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "pente", vue: [320, 280], pente: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "la loupe" }], alt: "Un atelier de la pente.", ...extra });

describe("la loupe (pente3) : la pente lue s'approche du nombre dérivé", () => {
  it("pour x² en 1 : 3, puis 2,25, 2,0625, 2,015625 ; f′(1) = 2", () => {
    expect([1, 4, 16, 64].map((z) => penteLue(1, 1, z))).toEqual([3, 2.25, 2.0625, 2.015625]);
    expect(COURBES[1].derivee(1)).toBe(2);
  });
  it("l'écart fond quand on zoome, pour les trois courbes et partout sur leur domaine", () => {
    for (const k of [1, 2, 3]) for (let i = 0; i <= 24; i++) {
      const s = i / 24, e = [1, 4, 16, 64].map((grossissement) => mesurer("loupe", s, { fx: k, grossissement }).ecart);
      expect(e[3], k + " en " + s).toBeLessThan(e[0] + 1e-12);
      expect(e[3], k + " en " + s).toBeLessThan(0.15);
    }
  });
  it("le compteur écrit a, la pente lue et le nombre dérivé calculé", () => {
    // x² de −3 à 3 en 24 crans : s = 16/24 donne a = 1.
    expect(mesurer("loupe", 16 / 24, { grossissement: 16 }).lignes).toEqual(["a = 1,00", "pente lue (× 16) : 2,06", "f′(a) calculé : 2,00"]);
  });
  it("la tangente en a : y = f′(a)(x − a) + f(a) ; pour x² en 1, y = 2x − 1", () => {
    expect(tangente(1, 1)).toEqual({ pente: 2, ordonnee: -1 });
    expect(tangente(2, 2)).toEqual({ pente: 9, ordonnee: -16 });   // x³ − 3x en 2 : f(2) = 2, f′(2) = 9
  });
  it("la règle (xⁿ)′ = n xⁿ⁻¹ des trois courbes, vérifiée au taux d'accroissement à 1e-6", () => {
    for (const c of Object.values(COURBES)) for (const x of [0.5, 1, 1.5, 2]) {
      const h = 1e-6, taux = (c.f(x + h) - c.f(x - h)) / (2 * h);
      expect(c.derivee(x), c.nom + " en " + x).toBeCloseTo(taux, 5);
    }
  });
});

describe("les pentes (pente4) et les signes (pente5)", () => {
  it("chaque cran pose un point de plus de la courbe des pentes", () => {
    expect(mesurer("pentes", 0).points).toBe(1);
    expect(mesurer("pentes", 1).points).toBe(25);
    expect(mesurer("pentes", 1).pente).toBe(6);   // x² en 3 : 2 × 3
  });
  it("x³ − 3x : f′ > 0, puis < 0 entre −1 et 1, puis > 0 ; nulle en −1 et en 1", () => {
    const signes = Array.from({ length: 25 }, (_, i) => mesurer("signes", i / 24).signe);
    const a = Array.from({ length: 25 }, (_, i) => mesurer("signes", i / 24).a);
    signes.forEach((sg, i) => {
      if (Math.abs(Math.abs(a[i]) - 1) < 1e-9) expect(sg, "a = " + a[i]).toBe(0);
      else expect(sg, "a = " + a[i]).toBe(Math.abs(a[i]) > 1 ? 1 : -1);
    });
  });
});

describe("la boîte (pente6) : le maximum est là où la pente s'annule", () => {
  it("V(x) = x (L − 2x)², maximal en L ÷ 6 : 128 cm³ pour 12 cm", () => {
    expect(volume(12, 2)).toBe(128);
    expect(penteDuVolume(12, 2)).toBe(0);
    for (const L of [12, 18, 30]) {
      const ici = volume(L, L / 6);
      for (let x = 0; x <= L / 2; x += 0.25) expect(volume(L, x), L + " en " + x).toBeLessThanOrEqual(ici + 1e-9);
    }
  });
  it("au cran du sommet, le compteur le dit", () => {
    expect(mesurer("boite", 2 / 6).lignes).toEqual(["coins : x = 2,00 cm", "V(x) = 128,0 cm³", "V′(x) = 0,0 : le sommet"]);
  });
});

describe("les crans (chute6) : la pente de la pente", () => {
  it("d = g t² ÷ 2, v = g t, a = g ; la vitesse est la pente de la position", () => {
    expect(chute(9.8, 1)).toEqual({ position: 4.9, vitesse: 9.8, acceleration: 9.8 });
    for (const t of [0.5, 1, 1.5]) {
      const h = 1e-6, pente = (chute(9.8, t + h).position - chute(9.8, t - h).position) / (2 * h);
      expect(pente).toBeCloseTo(chute(9.8, t).vitesse, 5);
    }
  });
  it("l'accélération ne change pas avec t ; elle change avec l'astre", () => {
    const a = Array.from({ length: 21 }, (_, i) => mesurer("crans", i / 20).acceleration);
    expect(new Set(a)).toEqual(new Set([9.8]));
    expect([1, 2, 3].map((planete) => mesurer("crans", 0.5, { planete }).acceleration)).toEqual([9.8, 3.7, 1.6]);
    expect(Object.keys(ASTRES)).toHaveLength(3);
  });
});

describe("le monde de la pente, dans une fiche", () => {
  it("est branché, et ses valeurs de réglage sont celles par défaut", () => {
    expect(MONDES_A_CURSEUR.pente).toBe(PENTE);
    expect(VALEURS_PAR_DEFAUT.grossissement.map((v) => v.valeur)).toEqual([1, 4, 16, 64]);
    for (const cle of ["fx", "grossissement", "carton", "planete"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôle, avec ses réglages et ses objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "loupe" }, { reglages: [{ cle: "grossissement", nom: "Le zoom" }], objectif: { corps: "c", mode: "arreter", reglages: { grossissement: 64 }, mesure: { cle: "ecart", min: 0, max: 0.05 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "boite" }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "pente", min: 0, max: 0 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "loupe", fx: 9 }))).toContainEqual(expect.stringContaining("pente.fx"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["loupe", [1, 2, 3].flatMap((fx) => [1, 4, 16, 64].map((grossissement) => ({ fx, grossissement })))], ["pentes", [1, 2, 3].map((fx) => ({ fx }))],
      ["signes", [1, 2, 3].map((fx) => ({ fx }))], ["boite", [12, 18, 30].map((carton) => ({ carton }))], ["crans", [1, 2, 3].map((planete) => ({ planete }))]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = PENTE.geometrie(r, mode);
      for (let k = 0; k <= 24; k++) {
        const s = PENTE.ajuster(r, mode, k / 24), ctx = fauxCanevas(), m = PENTE.mesures(r, mode, s, {});
        PENTE.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#5b6ee1", LARGEUR: 320, HAUTEUR: 280, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});

// Le correctif D (17 décembre 2026) : Giac est la source de vérité de la règle. On charge le vrai Giac
// (giac-pour-les-essais.js) et on compare ses dérivées à la règle écrite à la main.
describe("Giac, source de vérité de la règle (correctif D)", () => {
  it("diff de Giac et la règle à la main s'accordent, pour les trois courbes et la chute", async () => {
    const { giacPourLesEssais } = await import("../../lib/giac-pour-les-essais.js");
    const { preparer, oublierGiac, versUneFonction, TEXTES_POUR_GIAC } = await import("./pente.js");
    const demander = await giacPourLesEssais();
    expect(await demander("diff(x^2,x)")).toBe("2*x");
    expect(await demander("diff(x^3-3*x,x)")).toBe("3*x^2-3");
    const giac = await preparer(demander);
    expect(Object.keys(giac.courbes).sort()).toEqual(Object.keys(TEXTES_POUR_GIAC).sort());
    for (const [k, c] of Object.entries(COURBES)) for (const x of [0.5, 1, 1.5, 2]) expect(giac.courbes[k].f(x), c.nom + " en " + x).toBeCloseTo(c.derivee(x), 12);
    expect(giac.chute.textes).toEqual(["g*t", "g"]);
    // Une fois Giac passé, le compteur le dit, et les nombres ne changent pas.
    expect(mesurer("loupe", 16 / 24, { grossissement: 16 }).lignes).toEqual(["a = 1,00", "pente lue (× 16) : 2,06", "f′(a) par Giac : 2,00"]);
    expect(chute(9.8, 1)).toEqual({ position: 4.9, vitesse: 9.8, acceleration: 9.8 });
    // Une écriture hors de l'alphabet permis n'est jamais exécutée.
    expect(versUneFonction("alert(1)")).toBe(null);
    oublierGiac();
    expect(mesurer("loupe", 16 / 24, { grossissement: 16 }).lignes[2]).toBe("f′(a) calculé : 2,00");
  }, 60000);
});
