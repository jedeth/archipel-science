// Les essais du monde de l'ardoise (14 décembre 2026), pour six étapes neuves de seconde en
// maths : isoler une lettre (balance10), multiplier une inégalité (balance11), les chiffres
// significatifs (geants10), la moyenne pondérée (sondage10), la disjonction des cas (robot13), le
// déterminant (tresor13) ; le contrôle d'une fiche ; et un dessin fait sur un faux canevas, pour
// vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { ARDOISE, FORMULES, pas, signe, ecrireAvec, arrondir, ponderee, BULLETINS, PROPRIETES, determinant } from "./ardoise.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => ARDOISE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return ARDOISE.mesures(r, mode, ARDOISE.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "ardoise", vue: [320, 280], ardoise: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier de l'ardoise.", ...extra });

describe("isoler une lettre (vedette, balance10)", () => {
  it("divise les deux côtés, simplifie, lit à l'envers : I = U ÷ R", () => {
    expect([0, 1, 2, 3].map((k) => { const p = pas(k, FORMULES[1]); return p.gauche + " = " + p.droite; })).toEqual(["U = R × I", "U ÷ R = R × I ÷ R", "U ÷ R = I", "I = U ÷ R"]);
    expect(mesurer("vedette", 1).lignes).toEqual(["I est seul : isolé", "I = U ÷ R", "avec U = 12, R = 4 : 3 = 3"]);
    expect(mesurer("vedette", 1 / 3, { formule: 2 }).lignes).toEqual(["÷ v des deux côtés", "d ÷ v = v × t ÷ v", "avec d = 150, v = 100 : 1,5 = 1,5"]);
  });
  it("garde la balance droite : à chaque cran, les deux côtés valent autant", () => {
    for (const f of Object.values(FORMULES)) for (let k = 0; k <= 3; k++) {
      const [g, d] = pas(k, f).valeurs;
      expect(Math.abs(g - d), f.A + " " + k).toBeLessThan(1e-9);
    }
    expect(pas(3, FORMULES[3]).valeurs[0]).toBe(4);
    expect(pas(3, FORMULES[4]).valeurs[0]).toBeCloseTo(10, 9);
  });
  it("n'est isolée qu'au dernier cran", () => {
    expect([0, 1 / 3, 2 / 3, 1].map((s) => mesurer("vedette", s).isolee)).toEqual([0, 0, 0, 1]);
  });
});

describe("multiplier une inégalité (retourne, balance11)", () => {
  it("garde le sens pour un nombre positif, le retourne pour un négatif", () => {
    expect(mesurer("retourne", 10 / 12).lignes).toEqual(["2 < 5, fois 2 :", "4 < 10", "le sens est gardé"]);
    expect(mesurer("retourne", 3 / 12).lignes).toEqual(["2 < 5, fois −1,5 :", "−3 > −7,5", "le sens se retourne"]);
    expect(mesurer("retourne", 6 / 12).lignes).toEqual(["2 < 5, fois 0 :", "0 = 0", "plus d'inégalité : 0 = 0"]);
    expect(mesurer("retourne", 4 / 12, { inegalite: 3 }).lignes.slice(1)).toEqual(["4 > 2", "le sens se retourne"]);
  });
  it("le sens ne dépend que du signe du facteur, quelle que soit l'inégalité", () => {
    for (const inegalite of [1, 2, 3]) for (let k = 0; k <= 12; k++) {
      const m = mesurer("retourne", k / 12, { inegalite });
      expect(m.sens, inegalite + " " + m.facteur).toBe(Math.sign(m.facteur));
    }
    expect(signe(-3, -7.5)).toBe(">");
  });
});

describe("les chiffres significatifs (chiffres, geants10)", () => {
  it("écrit un arrondi avec ses chiffres, en décimal ou en écriture scientifique", () => {
    expect(ecrireAvec(3.14, 3)).toBe("3,14");
    expect(ecrireAvec(3, 1)).toBe("3");
    expect(ecrireAvec(0.333, 3)).toBe("0,333");
    expect(ecrireAvec(3e8, 3)).toBe("3,00 × 10⁸");
    expect(ecrireAvec(7.3e-5, 2)).toBe("7,3 × 10⁻⁵");
  });
  it("arrondit au plus près, et encadre au même pas", () => {
    expect(arrondir(Math.PI, 3).arrondi).toBeCloseTo(3.14, 9);
    expect(arrondir(Math.PI, 5).arrondi).toBeCloseTo(3.1416, 9);
    expect(arrondir(Math.PI, 4).lo).toBeCloseTo(3.141, 9);
    expect(arrondir(Math.PI, 4).hi).toBeCloseTo(3.142, 9);
    expect(arrondir(299792458, 3).arrondi).toBeCloseTo(3.0e8, 0);
  });
  it("dit π à 1 à 6 chiffres, et ne dit rien du cheveu au-delà de trois", () => {
    expect(mesurer("chiffres", 2 / 5).lignes).toEqual(["π ≈ 3,14 (3 chiffres)", "3,14 ≤ π < 3,15"]);
    expect(mesurer("chiffres", 0).lignes).toEqual(["π ≈ 3 (1 chiffre)", "3 ≤ π < 4"]);
    expect(mesurer("chiffres", 2 / 5, { lecture: 2 }).lignes[0]).toBe("c ≈ 3,00 × 10⁸ m/s (3 chiffres)");
    expect(mesurer("chiffres", 1 / 5, { lecture: 3 }).lignes[0]).toBe("d ≈ 7,3 × 10⁻⁵ m (2 chiffres)");
    expect(mesurer("chiffres", 3 / 5, { lecture: 3 }).lignes).toEqual(["d = 7,34 × 10⁻⁵ m", "à 4 chiffres : on n'en sait rien", "seuls 3 chiffres sont mesurés"]);
    expect(mesurer("chiffres", 1, { lecture: 4 }).lignes).toEqual(["1 ÷ 3 ≈ 0,333333 (6 chiffres)", "0,333333 ≤ 1 ÷ 3 < 0,333334"]);
  });
});

describe("la moyenne pondérée (coefficients, sondage10)", () => {
  it("compte les maths autant de fois que leur coefficient", () => {
    expect([1, 2, 3, 4, 5].map((c) => ponderee(BULLETINS[1].notes, c))).toEqual([11, 12.25, 13, 13.5, 97 / 7]);
    expect([1, 3].map((c) => ponderee(BULLETINS[2].notes, c))).toEqual([11, 9]);
    expect(mesurer("coefficients", 1 / 4).lignes).toEqual(["notes : 16, 10, 7", "coefficient des maths : 2", "moyenne pondérée : 12,25", "sans coefficient : 11"]);
  });
  it("ne bouge pas quand toutes les notes sont égales", () => {
    for (let k = 0; k <= 4; k++) expect(mesurer("coefficients", k / 4, { bulletin: 3 }).ponderee).toBe(12);
  });
});

describe("la disjonction des cas (cas, robot13)", () => {
  it("range chaque entier dans un cas, et la propriété y est vraie", () => {
    for (let n = 0; n <= 20; n++) {
      expect((n * (n + 1)) % 2, "n(n + 1) " + n).toBe(0);
      expect([0, 1, 4, 5, 6, 9], "n² " + n).toContain((n * n) % 10);
      expect([0, 1], "n² et 4 " + n).toContain((n * n) % 4);
      expect(PROPRIETES[2].cas(n)).toBe((n % 10) + 1);
    }
    expect(mesurer("cas", 7 / 20).lignes).toEqual(["n = 7, cas « n impair »", "7 × 8 = 56, pair"]);
    expect(mesurer("cas", 17 / 20, { propriete: 2 }).lignes).toEqual(["n = 17, cas « finit par 7 »", "17² = 289 finit par 9"]);
    expect(mesurer("cas", 7 / 20, { propriete: 3 }).lignes).toEqual(["n = 7, cas « n impair »", "49 = 4 × 12 + 1"]);
  });
});

describe("le déterminant (determinant, tresor13)", () => {
  it("vaut ad − bc ; l'aire du parallélogramme est sa valeur absolue", () => {
    expect(determinant([3, 1], [5, 2])).toBe(1);
    expect(mesurer("determinant", 0).lignes).toEqual(["u (3 ; 1), v (−4 ; 2)", "det = 3 × 2 − 1 × (−4) = 10", "aire : 10 carreaux"]);
    expect(mesurer("determinant", 9 / 12).lignes).toEqual(["u (3 ; 1), v (5 ; 2)", "det = 3 × 2 − 1 × 5 = 1", "aire : 1 carreau"]);
  });
  it("s'annule seulement quand u et v sont colinéaires : v = 2u, v = u, v = 2u", () => {
    for (const [fleche, x] of [[1, 6], [2, 2], [3, -4]]) {
      const nuls = Array.from({ length: 13 }, (_, k) => k).filter((k) => mesurer("determinant", k / 12, { fleche }).det === 0).map((k) => k - 4);
      expect(nuls, "u " + fleche).toEqual([x]);
    }
    expect(mesurer("determinant", 10 / 12).lignes[2]).toBe("aire nulle : colinéaires");
  });
});

describe("le monde de l'ardoise, dans une fiche", () => {
  it("est branché, et ses valeurs de réglage sont celles par défaut", () => {
    expect(MONDES_A_CURSEUR.ardoise).toBe(ARDOISE);
    expect(VALEURS_PAR_DEFAUT.formule.map((v) => v.valeur)).toEqual([1, 2, 3, 4]);
    for (const cle of ["formule", "inegalite", "lecture", "bulletin", "propriete", "fleche"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôle, avec ses réglages et ses objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "vedette" }, { reglages: [{ cle: "formule", nom: "La formule" }], objectif: { corps: "c", mode: "arreter", reglages: { formule: 2 }, mesure: { cle: "isolee", min: 1, max: 1 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "determinant" }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "det", min: 0, max: 0 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "cas", propriete: 9 }))).toContainEqual(expect.stringContaining("ardoise.propriete"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["vedette", [1, 2, 3, 4].map((formule) => ({ formule }))], ["retourne", [1, 2, 3].map((inegalite) => ({ inegalite }))], ["chiffres", [1, 2, 3, 4].map((lecture) => ({ lecture }))],
      ["coefficients", [1, 2, 3].map((bulletin) => ({ bulletin }))], ["cas", [1, 2, 3].map((propriete) => ({ propriete }))], ["determinant", [1, 2, 3].map((fleche) => ({ fleche }))]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = ARDOISE.geometrie(r, mode);
      for (let k = 0; k <= 24; k++) {
        const s = ARDOISE.ajuster(r, mode, k / 24), ctx = fauxCanevas(), m = ARDOISE.mesures(r, mode, s, {});
        ARDOISE.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: "le curseur", outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
