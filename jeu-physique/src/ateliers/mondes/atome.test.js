// Les essais du monde de l'atome (14 décembre 2026), pour l'île « Le grand tableau » en seconde :
// les couches et la configuration (tableau7), l'ion de chaque atome (tableau8), le cristal neutre et
// sa formule (tableau9), les isotopes (tableau10) ; le contrôle d'une fiche ; et un dessin fait sur
// un faux canevas, pour vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { ATOME, couchesDe, configuration, ionDe, formule, ISOTOPES } from "./atome.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => ATOME.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return ATOME.mesures(r, mode, ATOME.ajuster(r, mode, s), {}); };
const enZ = (z) => (z - 1) / 17;
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "atome", vue: [320, 280], atome: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });

describe("les couches et la configuration (couches, tableau7)", () => {
  it("range 2, puis 8, puis 8 électrons", () => {
    expect([1, 2, 3, 10, 11, 17, 18].map(couchesDe)).toEqual([[1], [2], [2, 1], [2, 8], [2, 8, 1], [2, 8, 7], [2, 8, 8]]);
  });
  it("écrit la configuration en sous-couches", () => {
    expect(configuration(11)).toBe("1s² 2s² 2p⁶ 3s¹");
    expect(configuration(17)).toBe("1s² 2s² 2p⁶ 3s² 3p⁵");
    expect(configuration(6)).toBe("1s² 2s² 2p²");
  });
  it("le curseur va de Z = 1 à Z = 18, et le compteur écrit l'élément, ses couches, sa configuration", () => {
    expect(mesurer("couches", 0).z).toBe(1);
    expect(mesurer("couches", 1).z).toBe(18);
    expect(mesurer("couches", enZ(11)).lignes).toEqual(["Z = 11 : le sodium", "par couche : 2, 8, 1", "1s² 2s² 2p⁶ 3s¹"]);
    const m = mesurer("couches", enZ(16));
    expect([m.couches, m.valence]).toEqual([3, 6]);
  });
  it("un seul atome a 7 électrons sur sa troisième couche : le chlore", () => {
    const justes = Array.from({ length: 18 }, (_, k) => k + 1).filter((z) => { const m = mesurer("couches", enZ(z)); return m.couches === 3 && m.valence === 7; });
    expect(justes).toEqual([17]);
  });
});

describe("l'ion de chaque atome (ion, tableau8)", () => {
  it("perd 1, 2 ou 3 électrons, ou en gagne 3, 2 ou 1, comme le gaz noble le plus proche", () => {
    expect(ionDe(11)).toEqual({ charge: 1, modele: 10 });
    expect(ionDe(17)).toEqual({ charge: -1, modele: 18 });
    expect(ionDe(12)).toEqual({ charge: 2, modele: 10 });
    expect(ionDe(8)).toEqual({ charge: -2, modele: 10 });
    expect(ionDe(3)).toEqual({ charge: 1, modele: 2 });
  });
  it("les gaz nobles, le bore, le carbone et le silicium ne forment pas d'ion simple", () => {
    for (const z of [2, 10, 18, 5, 6, 14]) expect(ionDe(z), "Z = " + z).toBeNull();
  });
  it("écrit l'atome, l'ion, et son modèle", () => {
    expect(mesurer("ion", enZ(11)).lignes).toEqual(["le sodium : 2, 8, 1", "perd 1 électron : Na⁺", "comme le néon : 2, 8"]);
    expect(mesurer("ion", enZ(16)).lignes).toEqual(["le soufre : 2, 8, 6", "gagne 2 électrons : S²⁻", "comme l'argon : 2, 8, 8"]);
    expect(mesurer("ion", enZ(1)).lignes.slice(1)).toEqual(["perd 1 électron : H⁺", "un proton seul"]);
    expect(mesurer("ion", enZ(10)).lignes.slice(1)).toEqual(["couche pleine : stable", "pas d'ion"]);
  });
  it("deux atomes forment un ion 2− : l'oxygène et le soufre", () => {
    const justes = Array.from({ length: 18 }, (_, k) => k + 1).filter((z) => mesurer("ion", enZ(z)).charge === -2);
    expect(justes).toEqual([8, 16]);
  });
});

describe("le cristal neutre et sa formule (cristal, tableau9)", () => {
  it("réduit la formule au plus petit nombre d'ions", () => {
    expect(formule(1, 2, 1, 2)).toBe("NaCl");
    expect(formule(2, 2, 1, 4)).toBe("MgCl₂");
    expect(formule(3, 2, 2, 3)).toBe("Al₂O₃");
    expect(formule(1, 2, 2, 1)).toBe("Na₂O");
  });
  it("fait les comptes des charges, et dit quand le cristal est neutre", () => {
    expect(mesurer("cristal", 0.6, { cation: 2 }).lignes).toEqual(["2 Mg²⁺ : + 4", "4 Cl⁻ : − 4", "en tout : 0, neutre"]);
    expect(mesurer("cristal", 0.4, { cation: 2 }).lignes[2]).toBe("en tout : + 1");
    expect(mesurer("cristal", 1, { cation: 2 }).lignes[2]).toBe("en tout : − 2");
  });
  it("chaque paire d'ions a une seule place neutre sur le curseur", () => {
    for (const cation of [1, 2, 3]) for (const anion of [1, 2]) {
      const neutres = [0, 0.2, 0.4, 0.6, 0.8, 1].filter((s) => mesurer("cristal", s, { cation, anion }).neutre);
      expect(neutres, cation + " " + anion).toHaveLength(1);
    }
    expect(mesurer("cristal", 0.4, { cation: 3, anion: 2 }).formule).toBe("Al₂O₃");
  });
});

describe("les isotopes (isotopes, tableau10)", () => {
  it("le carbone 12 et le carbone 14 : 6 protons, 6 ou 8 neutrons", () => {
    expect(mesurer("isotopes", 2 / 6).lignes).toEqual(["le carbone 12 : A = 12", "6 protons, 6 neutrons", "stable : 98,9 % du carbone"]);
    expect(mesurer("isotopes", 4 / 6).lignes).toEqual(["le carbone 14 : A = 14", "6 protons, 8 neutrons", "radioactif : demi-vie 5 730 ans"]);
  });
  it("l'hydrogène a ses noms : le deutérium, le tritium", () => {
    expect(mesurer("isotopes", 0.25, { protons: 1 }).lignes[0]).toBe("le deutérium : A = 2");
    expect(mesurer("isotopes", 0.5, { protons: 1 }).lignes).toEqual(["le tritium : A = 3", "1 proton, 2 neutrons", "radioactif : demi-vie 12 ans"]);
  });
  it("trois isotopes stables pour l'oxygène, le plus lourd à A = 18", () => {
    const stables = [0, 1, 2, 3, 4, 5, 6].map((k) => mesurer("isotopes", k / 6, { protons: 8 })).filter((m) => m.stable === 1).map((m) => m.masse);
    expect(stables).toEqual([16, 17, 18]);
  });
  it("les parts des isotopes stables du chlore font 35,5 en moyenne", () => {
    const parts = ISOTOPES[17].liste.map(([statut, dit], k) => [statut, 33 + k, Number(/^([\d,]+) %/.exec(dit)?.[1].replace(",", "."))]).filter(([statut]) => statut === 1);
    const moyenne = parts.reduce((t, [, a, p]) => t + a * p, 0) / parts.reduce((t, [, , p]) => t + p, 0);
    expect(moyenne).toBeCloseTo(35.5, 1);
  });
});

describe("le monde de l'atome, dans une fiche", () => {
  it("est branché, et ses valeurs de réglage sont celles par défaut", () => {
    expect(MONDES_A_CURSEUR.atome).toBe(ATOME);
    expect(VALEURS_PAR_DEFAUT.protons.map((v) => v.valeur)).toEqual([6, 1, 8, 17]);
    for (const cle of ["cation", "anion", "protons"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôle, avec ses réglages et ses objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "couches" }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "z", min: 17, max: 17 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "cristal" }, { reglages: [{ cle: "cation", nom: "L'ion positif" }, { cle: "anion", nom: "L'ion négatif" }], objectif: { corps: "c", mode: "arreter", reglages: { cation: 3, anion: 2 }, mesure: { cle: "neutre", min: 1, max: 1 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "isotopes", protons: 40 }))).toContainEqual(expect.stringContaining("atome.protons"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["couches", [{}]], ["ion", [{}]], ["cristal", [{ cation: 1, anion: 1 }, { cation: 2, anion: 1 }, { cation: 3, anion: 2 }, { cation: 1, anion: 2 }]], ["isotopes", [{ protons: 6 }, { protons: 1 }, { protons: 8 }, { protons: 17 }]]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = ATOME.geometrie(r, mode);
      for (let k = 0; k <= 17; k++) {
        const s = ATOME.ajuster(r, mode, k / 17), ctx = fauxCanevas(), m = ATOME.mesures(r, mode, s, {});
        ATOME.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
