// Les essais du mode « prefixes » du monde des puissances (14 décembre 2026, pour geants9,
// « Du nano au giga ») : une puissance de dix de mètres, de 10⁻⁹ à 10⁹, écrite avec son préfixe.
// Les autres modes du monde sont essayés dans mondes.test.js : ce mode-ci n'en change aucun.
import { describe, it, expect } from "vitest";
import { PUISSANCES, PREFIXES, avecUnPrefixe } from "./puissances.js";
import { nombre } from "./commun.js";
import { controlerLAtelier } from "../atelier.js";
import { ETAPES as GEANTS } from "../../episodes/moule/contenus/geants.js";

const mesurer = (mode, s) => PUISSANCES.mesures(PUISSANCES.regler({ mode }), mode, s, {});
// Le cran de l'exposant e, de −9 (tout à gauche) à 9 (tout à droite).
const cran = (e) => (e + 9) / 18;

describe("le mode « prefixes » du monde des puissances", () => {
  it("écrit chaque puissance de dix de mètres avec son préfixe", () => {
    expect(avecUnPrefixe(-9)).toEqual({ devant: 1, symbole: "nm", unite: "1 nm", nom: "un nanomètre" });
    expect(avecUnPrefixe(-7)).toEqual({ devant: 100, symbole: "nm", unite: "100 nm", nom: "cent nanomètres" });
    expect(avecUnPrefixe(-6).unite).toBe("1 µm");
    expect(avecUnPrefixe(-2).nom).toBe("un centimètre");
    expect(avecUnPrefixe(0).unite).toBe("1 m");
    expect(avecUnPrefixe(1).unite).toBe("1 dam");
    expect(avecUnPrefixe(4)).toEqual({ devant: 10, symbole: "km", unite: "10 km", nom: "dix kilomètres" });
    expect(avecUnPrefixe(6).nom).toBe("un mégamètre");
    expect(avecUnPrefixe(9).unite).toBe("1 Gm");
  });

  it("range les préfixes de nano à giga, mille fois plus de l'un au suivant loin de l'unité", () => {
    const loin = PREFIXES.filter((p) => Math.abs(p.e) >= 3).map((p) => p.e);
    expect(loin).toEqual([-9, -6, -3, 3, 6, 9]);
    expect(PREFIXES.map((p) => p.symbole).join(" ")).toBe("n µ m c d  da h k M G");
  });

  it("donne au compteur la puissance, son écriture avec un préfixe, et ce qui a cette taille", () => {
    expect(mesurer("prefixes", cran(-7)).lignes).toEqual(["10⁻⁷ m", "= 100 nm : cent nanomètres", "un virus"]);
    expect(mesurer("prefixes", cran(-6)).lignes).toEqual(["10⁻⁶ m", "= 1 µm : un micromètre", "une bactérie"]);
    expect(mesurer("prefixes", cran(3)).lignes).toEqual(["10³ m", "= 1 km : un kilomètre", "un quart d'heure de marche"]);
    expect(mesurer("prefixes", cran(6)).lignes).toEqual(["10⁶ m", "= 1 Mm : un mégamètre", "la France, d'un bout à l'autre"]);
    expect(mesurer("prefixes", cran(9)).lignes[2]).toBe("le Soleil, d'un bord à l'autre");
    expect(mesurer("prefixes", cran(6)).exposant).toBe(6);
    expect(mesurer("prefixes", cran(6)).jauge).toBe(null);
  });

  it("écrit une unité à préfixe à chacun des dix-neuf crans, et s'arrête aux bords", () => {
    for (let e = -9; e <= 9; e += 1) {
      const { lignes } = mesurer("prefixes", cran(e));
      expect(lignes[1], "10^" + e).toMatch(/^= (1|10|100) (n|µ|m|c|d|da|h|k|M|G)?m : /);
    }
    expect(mesurer("prefixes", -1).exposant).toBe(-9);
    expect(mesurer("prefixes", 2).exposant).toBe(9);
    expect(PUISSANCES.ajuster(PUISSANCES.regler({ mode: "prefixes" }), "prefixes", 0.52)).toBe(0.5);
  });

  it("ne change pas l'échelle de geants5", () => {
    expect(mesurer("echelle", (-3 + 10) / 13).lignes).toEqual(["10⁻³ m", "= 0,001 m", "une fourmi, un millimètre"]);
    expect(mesurer("echelle", 1).lignes).toEqual(["10³ m", "= " + nombre(1000) + " m", "un kilomètre"]);
  });

  it("sert à geants9 : un mode et des objectifs que l'atelier accepte", () => {
    expect(PUISSANCES.modes.at(-1)).toBe("prefixes");
    expect(PUISSANCES.mesurables.prefixes).toEqual(["exposant"]);
    const figures = [GEANTS.geants9.gestes[0].figure, GEANTS.geants9.defis[0].figure];
    for (const figure of figures) expect(controlerLAtelier(figure)).toEqual([]);
    expect(GEANTS.geants9.defis[0].figure.objectif.mesure).toEqual({ cle: "exposant", min: 6, max: 6 });
    // Le curseur part au milieu de la glissière, sur 10⁰ m.
    expect((GEANTS.geants9.gestes[0].figure.corps[0].x - 40) / 240).toBe(cran(0));
  });
});
