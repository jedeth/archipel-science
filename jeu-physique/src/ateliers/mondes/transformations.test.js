// Les essais des six modes de la chimie de première, mesurer et transformer (18 décembre 2026, P4b) :
// l'avancement et x max, le volume molaire, le titrage et son équivalence, le couple acide-base, les
// demi-équations, les carburants ; le contrôle d'une fiche ; le dessin, sans erreur.
import { describe, it, expect } from "vitest";
import { MOLE } from "./mole.js";
import {
  MODES_DES_TRANSFORMATIONS, VALEURS_DES_TRANSFORMATIONS, DEFAUTS_DES_TRANSFORMATIONS, MELANGES, avancer, volumeMolaire, GAZ,
  SOLUTIONS, volumeEquivalent, titrer, ECHANGES, multiplicateurs, equationComplete, CARBURANTS,
} from "./transformations.js";
import { controlerLAtelier } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => MOLE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return MOLE.mesures(r, mode, MOLE.ajuster(r, mode, s), {}); };
// Le curseur au cran k d'un mode qui en a n.
const auCran = (mode, k, n, choisis = {}) => mesurer(mode, k / n, choisis);
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "mole", vue: [320, 280], mole: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier de la mole.", ...extra });

describe("les réglages", () => {
  it("chaque réglage part de sa valeur par défaut (la première de sa liste)", () => {
    for (const defauts of Object.values(DEFAUTS_DES_TRANSFORMATIONS)) {
      for (const [cle, valeur] of Object.entries(defauts)) expect(VALEURS_DES_TRANSFORMATIONS[cle][0].valeur, cle).toBe(valeur);
    }
  });
});

describe("l'avancement (douzaine7)", () => {
  it("3 H₂ et 1 O₂ : x max = 1 mol, le dioxygène s'épuise, il reste 1 mol de dihydrogène", () => {
    expect(avancer(3, 1, 1)).toMatchObject({ dihydrogene: 1, dioxygene: 0, eau: 2, xmax: 1, atteint: 1, impossible: 0, limitant: 2 });
    expect(avancer(2, 2, 1)).toMatchObject({ dihydrogene: 0, dioxygene: 1, xmax: 1, limitant: 1 });
    expect(avancer(4, 2, 2)).toMatchObject({ dihydrogene: 0, dioxygene: 0, eau: 4, limitant: 0, atteint: 1 });
  });
  it("le curseur avance par 0,1 mol ; au-delà de x max, c'est impossible", () => {
    expect(auCran("avancement", 4, 20)).toMatchObject({ avancement: 0.4, atteint: 0, impossible: 0, lignes: ["x = 0,4 mol", "la réaction avance"] });
    expect(auCran("avancement", 10, 20).lignes).toEqual(["x = 1 mol", "x max : O₂ est épuisé"]);
    expect(auCran("avancement", 12, 20)).toMatchObject({ impossible: 1 });
    expect(auCran("avancement", 20, 20, { reactifs: 3 }).lignes[1]).toBe("x max : tout est épuisé");
    expect(Object.keys(MELANGES)).toHaveLength(3);
  });
});

describe("le volume molaire (douzaine10)", () => {
  it("22,4 L/mol à 0 °C, 24,0 à 20 °C, 30,6 à 100 °C", () => {
    expect([0, 20, 100].map(volumeMolaire)).toEqual([22.4, 24, 30.6]);
  });
  it("24 L à 20 °C : 1 mol, quel que soit le gaz ; mais pas la même masse", () => {
    for (const gaz of [1, 2, 3]) expect(auCran("volume", 24, 48, { gaz })).toMatchObject({ volume: 24, moles: 1, masse: GAZ[gaz].M });
    expect(auCran("volume", 12, 48, { gaz: 3 }).lignes).toEqual(["V = 12 L de CO₂", "n = V ÷ Vm = 0,50 mol", "m = n × M = 22 g", "Vm = 24,0 L/mol à 20 °C"]);
    // Le piège : à 0 °C, les mêmes 24 L contiennent plus de gaz.
    expect(auCran("volume", 24, 48, { temperature: 0 }).moles).toBeCloseTo(24 / 22.4, 6);
  });
});

describe("le titrage (douzaine8)", () => {
  it("C_A × V_A = C_B × V_B : 12, 8 et 15 mL pour les béchers A, B, C", () => {
    expect([1, 2, 3].map((k) => volumeEquivalent(SOLUTIONS[k]))).toEqual([12, 8, 15]);
  });
  it("jaune avant, vert pile à l'équivalence, bleu après ; l'acide et la soude en millimoles", () => {
    expect(titrer(0.12, 6)).toMatchObject({ teinte: "jaune", equivalence: 0, depasse: 0 });
    expect(titrer(0.12, 6).acide).toBeCloseTo(0.6, 9);
    expect(titrer(0.12, 12)).toMatchObject({ teinte: "vert", equivalence: 1, acide: 0, exces: 0 });
    expect(titrer(0.12, 12.5)).toMatchObject({ teinte: "bleu", depasse: 1 });
    expect(titrer(0.12, 12.5).exces).toBeCloseTo(0.05, 9);
    expect(auCran("titrage", 16, 40, { solution: 2 })).toMatchObject({ verse: 8, equivalence: 1 });
    expect(auCran("titrage", 16, 40, { solution: 2 }).lignes[3]).toBe("vert : l'équivalence !");
  });
});

describe("le couple acide-base (chou8)", () => {
  it("chaque dose de soude change un acide en sa base ; à 5 doses, autant de l'un que de l'autre", () => {
    expect(auCran("couple", 3, 10)).toMatchObject({ doses: 3, acide: 7, base: 3, moitie: 0 });
    expect(auCran("couple", 5, 10)).toMatchObject({ acide: 5, base: 5, moitie: 1 });
    expect(auCran("couple", 0, 10, { acide: 2 }).lignes).toEqual(["NH₄⁺ : 10", "NH₃ : 0", "couple NH₄⁺ / NH₃"]);
  });
});

describe("les demi-équations (rouille7)", () => {
  it("les neuf essais de multiplicateurs, de 1 × 1 à 3 × 3", () => {
    expect([0, 1, 2, 3, 8].map(multiplicateurs)).toEqual([{ a: 1, b: 1 }, { a: 1, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 1 }, { a: 3, b: 3 }]);
  });
  it("Zn et Cu²⁺ s'équilibrent tels quels ; Cu et Ag⁺ avec 2 Ag⁺ ; Al et Cu²⁺ avec 2 Al et 3 Cu²⁺, seulement", () => {
    const justes = (echange) => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((k) => auCran("demi", k, 8, { echange }).equilibre === 1).map(multiplicateurs);
    expect(justes(1)).toEqual([{ a: 1, b: 1 }, { a: 2, b: 2 }, { a: 3, b: 3 }]);
    expect(justes(2)[0]).toEqual({ a: 1, b: 2 });
    expect(justes(3)).toEqual([{ a: 2, b: 3 }]);
    expect(equationComplete(ECHANGES[3], 2, 3)).toBe("2 Al + 3 Cu²⁺ → 2 Al³⁺ + 3 Cu");
    expect(auCran("demi", 5, 8, { echange: 3 }).lignes).toEqual(["cédés : 6 e⁻", "captés : 6 e⁻", "ils s'annulent"]);
  });
});

describe("le carburant (vite7)", () => {
  it("par kilogramme, l'hydrogène donne le plus ; par litre, le moins", () => {
    const parKg = Object.values(CARBURANTS).map((c) => c.parKg), parL = Object.values(CARBURANTS).map((c) => c.parL);
    expect(Math.max(...parKg)).toBe(CARBURANTS[3].parKg);
    expect(Math.min(...parL)).toBe(CARBURANTS[3].parL);
  });
  it("E = m × Pc ; 360 MJ : 3 kg d'hydrogène, 8 kg d'essence", () => {
    expect(auCran("carburant", 8, 20)).toMatchObject({ quantite: 4, energie: 180 });
    expect(auCran("carburant", 6, 20, { carburant: 3 })).toMatchObject({ quantite: 3, energie: 360 });
    expect(auCran("carburant", 16, 20)).toMatchObject({ quantite: 8, energie: 360 });
    expect(auCran("carburant", 8, 20, { par: 2 }).lignes).toEqual(["essence : 34 MJ par litre", "V = 4 L", "E = V × 34 = 136 MJ"]);
  });
});

describe("les ateliers des fiches", () => {
  it("passent le contrôle, avec leurs objectifs", () => {
    const objectif = (mesure, reglages) => ({ corps: "c", mode: "arreter", ...(reglages ? { reglages } : {}), mesure });
    expect(controlerLAtelier(atelier({ mode: "avancement" }, { objectif: objectif({ cle: "atteint", min: 1, max: 1 }) }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "volume", gaz: 3 }, { reglages: [{ cle: "temperature", nom: "La température" }], objectif: objectif({ cle: "moles", min: 0.5, max: 0.5 }) }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "titrage" }, { reglages: [{ cle: "solution", nom: "Le bécher" }], objectif: objectif({ cle: "equivalence", min: 1, max: 1 }, { solution: 2 }) }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "couple" }, { objectif: objectif({ cle: "moitie", min: 1, max: 1 }) }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "demi", echange: 3 }, { objectif: objectif({ cle: "equilibre", min: 1, max: 1 }) }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "carburant" }, { reglages: [{ cle: "carburant", nom: "Le carburant" }], objectif: objectif([{ cle: "energie", min: 360, max: 360 }, { cle: "quantite", min: 0, max: 3 }]) }))).toEqual([]);
  });
  it("se dessinent sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = {
      avancement: [1, 2, 3].map((reactifs) => ({ reactifs })), volume: [{ gaz: 1 }, { gaz: 3, temperature: 0 }, { gaz: 2, temperature: 100 }],
      titrage: [1, 2, 3].map((solution) => ({ solution })), couple: [{ acide: 1 }, { acide: 2 }], demi: [1, 2, 3].map((echange) => ({ echange })),
      carburant: [{ carburant: 1 }, { carburant: 3 }, { carburant: 2, par: 2 }],
    };
    expect(Object.keys(cas)).toEqual(MODES_DES_TRANSFORMATIONS);
    for (const [mode, choix] of Object.entries(cas)) for (const choisis of choix) {
      const r = regle(mode, choisis), g = MOLE.geometrie(r, mode);
      for (let k = 0; k <= 20; k++) {
        const s = MOLE.ajuster(r, mode, k / 20), ctx = fauxCanevas(), m = MOLE.mesures(r, mode, s, {});
        MOLE.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#0e9aa7", LARGEUR: 320, HAUTEUR: 280, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
