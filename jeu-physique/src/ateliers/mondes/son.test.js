// Les essais du monde du son (14 décembre 2026), pour l'île « Le tambour » en seconde : la période
// sur l'écran (tambour2), le retard entre deux micros (tambour3), les décibels de n sources
// (tambour4), le spectre d'un instrument (tambour5), le domaine audible (tambour7) ; ce que le
// compteur écrit (les milliers séparés par une espace fine) ; le contrôle d'une fiche ; et un dessin
// fait sur un faux canevas, pour vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { SON, vitesseDuSon, niveauDeNSources, rangSousLeRepere, domaineDuSon, sDeLaFrequence, FREQUENCES, SOURCES } from "./son.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => SON.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return SON.mesures(r, mode, SON.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "son", vue: [320, 280], son: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });

describe("la période sur l'écran (periode, tambour2)", () => {
  it("place le marqueur par crans de 0,05 ms, sur 10 ms", () => {
    expect(mesurer("periode", 0.455).marqueur).toBe(4.55);
    expect(mesurer("periode", 0.4549).marqueur).toBe(4.55);
    expect(mesurer("periode", 1).lignes).toEqual(["marqueur : 10,00 ms", "un carreau : 1 ms"]);
  });
  it("garde la période et la fréquence pour les objectifs, sans les écrire", () => {
    const m = mesurer("periode", 0.5, { note: 880 });
    expect(m.periode).toBeCloseTo(1.13636, 4);
    expect(m.frequence).toBe(880);
    expect(m.lignes.join(" ")).not.toMatch(/Hz/);
  });
});

describe("le retard entre deux micros (retard, tambour3)", () => {
  it("le son va à 331 m/s à 0 °C, 343 m/s à 20 °C, 353 m/s à 35 °C", () => {
    expect(Math.round(vitesseDuSon(0))).toBe(331);
    expect(Math.round(vitesseDuSon(20))).toBe(343);
    expect(Math.round(vitesseDuSon(35))).toBe(353);
  });
  it("écrit la distance et le retard, au millième", () => {
    expect(mesurer("retard", 0.25).lignes).toEqual(["second micro : 100 m", "retard : 0,291 s", "air à 20 °C"]);
    expect(mesurer("retard", 0.25, { degres: 35 }).lignes[1]).toBe("retard : 0,284 s");
    expect(mesurer("retard", 0.25, { degres: 0 }).lignes[1]).toBe("retard : 0,302 s");
  });
  it("une seconde de retard, à 20 °C : le second micro entre 342 et 345 m", () => {
    const justes = [];
    for (let d = 0; d <= 400; d++) { const m = mesurer("retard", d / 400); if (m.retard >= 0.995 && m.retard <= 1.005) justes.push(d); }
    expect(justes).toEqual([342, 343, 344, 345]);
  });
});

describe("les décibels de n sources identiques (decibels, tambour4)", () => {
  it("deux sources, + 3 dB ; dix, + 10 dB ; un million, + 60 dB", () => {
    expect(niveauDeNSources(60, 2)).toBeCloseTo(63.01, 2);
    expect(niveauDeNSources(60, 10)).toBeCloseTo(70, 9);
    expect(niveauDeNSources(60, 1e6)).toBeCloseTo(120, 9);
  });
  it("écrit les sources, le niveau de chacune et celui de l'ensemble", () => {
    expect(mesurer("decibels", 1 / 9).lignes).toEqual(["sources identiques : 2", "chacune : 60 dB", "ensemble : 63 dB"]);
    expect(mesurer("decibels", 6 / 9).lignes).toEqual(["sources identiques : 1 000", "chacune : 60 dB", "ensemble : 90 dB"]);
    expect(mesurer("decibels", 1).lignes[2]).toBe("ensemble : 120 dB");
  });
  it("seules 1 000 conversations font 90 dB, à 0,1 dB près", () => {
    const justes = SOURCES.filter((n, k) => Math.abs(mesurer("decibels", k / 9).niveau - 90) <= 0.1);
    expect(justes).toEqual([1000]);
  });
});

describe("le spectre (spectre, tambour5)", () => {
  it("une barre sous le repère seulement sur un multiple de la fondamentale", () => {
    expect(rangSousLeRepere(1320, 440, 2)).toBe(3);
    expect(rangSousLeRepere(1300, 440, 2)).toBe(0);
    expect(rangSousLeRepere(1320, 440, 3)).toBe(0);      // le diapason n'a qu'une barre
    expect(rangSousLeRepere(330, 330, 4)).toBe(1);
  });
  it("écrit la fréquence du repère et la hauteur de la barre", () => {
    expect(mesurer("spectre", 1320 / 4000, { instrument: 2 }).lignes).toEqual(["repère : 1 320 Hz", "hauteur de la barre : 50 %"]);
    expect(mesurer("spectre", 1300 / 4000, { instrument: 2 }).lignes[1]).toBe("pas de barre ici");
    expect(mesurer("spectre", 2200 / 4000, { instrument: 2 }).rang).toBe(5);
  });
  it("une note de violon à 330 Hz : la fondamentale est la seule barre sous 600 Hz", () => {
    const barres = [];
    for (let f = 0; f <= 600; f += 10) if (mesurer("spectre", f / 4000, { instrument: 4, fondamentale: 330 }).rang) barres.push(f);
    expect(barres).toEqual([330]);
  });
});

describe("le domaine audible (audible, tambour7)", () => {
  it("les fréquences du curseur : 1, 2, 3, 5 de chaque puissance de dix, jusqu'à 1 MHz", () => {
    expect(FREQUENCES.slice(0, 6)).toEqual([1, 2, 3, 5, 10, 20]);
    expect(FREQUENCES.at(-1)).toBe(1e6);
    expect(FREQUENCES).toHaveLength(25);
  });
  it("sous 20 Hz, un infrason ; au-dessus de 20 000 Hz, un ultrason", () => {
    expect([10, 20, 20000, 30000].map(domaineDuSon)).toEqual([-1, 0, 0, 1]);
  });
  it("écrit la fréquence, le domaine, et ce qu'entend l'oreille choisie", () => {
    expect(mesurer("audible", sDeLaFrequence(30000)).lignes).toEqual(["fréquence : 30 000 Hz", "un ultrason", "toi, à 15 ans : tu ne l'entends pas"]);
    expect(mesurer("audible", sDeLaFrequence(30000), { oreille: 3 }).lignes[2]).toBe("le chien : il l'entend");
    expect(mesurer("audible", sDeLaFrequence(10), { oreille: 4 }).lignes.slice(1)).toEqual(["un infrason", "l'éléphant : il ne l'entend pas"]);
    expect(mesurer("audible", sDeLaFrequence(20), { oreille: 4 }).entend).toBe(1);
  });
  it("le seul ultrason du curseur que le chien entend : 30 000 Hz", () => {
    const justes = FREQUENCES.filter((f) => { const m = mesurer("audible", sDeLaFrequence(f), { oreille: 3 }); return m.entend && m.domaine === 1; });
    expect(justes).toEqual([30000]);
  });
  it("entendu à 15 ans, plus à 60 : 20 000 Hz seulement, parmi les crans", () => {
    const justes = FREQUENCES.filter((f) => mesurer("audible", sDeLaFrequence(f)).entend && !mesurer("audible", sDeLaFrequence(f), { oreille: 2 }).entend);
    expect(justes).toEqual([20000]);
  });
});

describe("le monde du son, dans une fiche", () => {
  it("est branché, et ses valeurs de réglage sont celles par défaut", () => {
    expect(MONDES_A_CURSEUR.son).toBe(SON);
    expect(VALEURS_PAR_DEFAUT.note.map((v) => v.valeur)).toEqual([440, 220, 880]);
    expect(VALEURS_PAR_DEFAUT.oreille.map((v) => v.nom)).toEqual(["toi, à 15 ans", "à 60 ans", "le chien", "l'éléphant"]);
    for (const cle of ["note", "degres", "source", "instrument", "oreille"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôle, avec ses réglages et ses objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "periode" }, { reglages: [{ cle: "note", nom: "La note" }], objectif: { corps: "c", mode: "arreter", reglages: { note: 880 }, mesure: { cle: "marqueur", min: 4.5, max: 4.6 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "retard" }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "retard", min: 0.995, max: 1.005 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "spectre", instrument: 4, fondamentale: 330 }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "audible", oreille: 9 }))).toContainEqual(expect.stringContaining("son.oreille"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["periode", [{ note: 440 }, { note: 220 }, { note: 880 }]], ["retard", [{ degres: 20 }, { degres: 0 }, { degres: 35 }]], ["decibels", [{ source: 60 }, { source: 30 }, { source: 90 }]],
      ["spectre", [{ instrument: 1 }, { instrument: 2 }, { instrument: 3 }, { instrument: 4, fondamentale: 330 }]], ["audible", [{ oreille: 1 }, { oreille: 2 }, { oreille: 3 }, { oreille: 4 }]]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = SON.geometrie(r, mode);
      for (const s of [0, 0.03, 0.25, 0.5, 0.8, 1]) for (const temps of [0, 0.3, 1.2]) {
        const ctx = fauxCanevas(), m = SON.mesures(r, mode, SON.ajuster(r, mode, s), {});
        SON.dessiner(ctx, g, m, { r, mode, s: SON.ajuster(r, mode, s), etat: { temps }, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
