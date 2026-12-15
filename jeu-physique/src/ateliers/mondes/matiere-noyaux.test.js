// Les essais des modes « fission » et « fusion » du monde de la matière (14 décembre 2026), pour
// « Casser les gros » (coeur9) et « Coller les petits » (coeur10) : la réaction en chaîne, génération
// par génération ; le seuil de la fusion ; ce que le compteur écrit (les milliers séparés par une
// espace fine) ; le contrôle d'une fiche ; et un dessin fait sur un faux canevas, pour vérifier qu'il
// ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { MATIERE, fissionsDeLaGeneration, fissionsEnTout, ilsSeCollent, temperatureDeLaFusion } from "./matiere.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => MATIERE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return MATIERE.mesures(r, mode, MATIERE.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "matiere", vue: [320, 280], matiere: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });

describe("la réaction en chaîne (fission, coeur9)", () => {
  it("1 000 fissions au départ, puis 1 000 × relance à chaque génération", () => {
    expect(fissionsDeLaGeneration(8, 1)).toBe(1000);
    expect(fissionsDeLaGeneration(8, 2)).toBe(256000);
    expect(fissionsDeLaGeneration(8, 0.5)).toBeCloseTo(3.90625, 9);
    expect(fissionsEnTout(8, 1)).toBe(9000);
    expect(fissionsEnTout(3, 2)).toBe(15000);
  });
  it("écrit la génération, les fissions, le total, et ce que fait la réaction", () => {
    expect(mesurer("fission", 1).lignes).toEqual(["génération : 8", "fissions : 1 000", "en tout : 9 000", "stable : une relance une"]);
    expect(mesurer("fission", 1, { relance: 2 }).lignes).toEqual(["génération : 8", "fissions : 256 000", "en tout : 511 000", "ça s'emballe"]);
    expect(mesurer("fission", 1, { relance: 0.5 }).lignes).toEqual(["génération : 8", "fissions : 4", "en tout : 1 996", "ça s'éteint"]);
    expect(mesurer("fission", 0.4).generation).toBe(3);
  });
  it("seule la relance « une » fait 9 000 fissions en tout à la huitième génération", () => {
    const trouves = [];
    for (const relance of [1, 2, 0.5]) for (let g = 0; g <= 8; g++) if (mesurer("fission", g / 8, { relance }).total === 9000) trouves.push([relance, g]);
    expect(trouves).toEqual([[1, 8]]);
  });
});

describe("la fusion (fusion, coeur10)", () => {
  it("se fait à 15 millions de degrés, sous une pression énorme, pas avant", () => {
    expect(ilsSeCollent(14, 1)).toBe(false);
    expect(ilsSeCollent(15, 1)).toBe(true);
    expect(ilsSeCollent(30, 0)).toBe(false);
  });
  it("va de 1 à 30 millions de degrés, par million", () => {
    const r = regle("fusion");
    expect(temperatureDeLaFusion(r, 0)).toBe(1);
    expect(temperatureDeLaFusion(r, 1)).toBe(30);
    expect(mesurer("fusion", 14 / 29).temperature).toBe(15);
    expect(mesurer("fusion", 13 / 29).temperature).toBe(14);
  });
  it("écrit la température, la pression, et ce que font les noyaux", () => {
    expect(mesurer("fusion", 0).lignes).toEqual(["au cœur : 1 million de °C", "pression : énorme", "ils se repoussent"]);
    expect(mesurer("fusion", 14 / 29).lignes).toEqual(["au cœur : 15 millions de °C", "pression : énorme", "ils se collent : fusion !"]);
    expect(mesurer("fusion", 1, { serre: 0 }).lignes[2]).toBe("trop peu serrés : ils se ratent");
    expect(mesurer("fusion", 14 / 29).fusion).toBe(1);
  });
});

describe("les deux modes, dans une fiche", () => {
  it("se contrôlent, avec leurs réglages et leurs objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "fission" }, { reglages: [{ cle: "relance", nom: "Chaque fission relance" }], objectif: { corps: "c", mode: "arreter", reglages: { relance: 1 }, mesure: { cle: "total", min: 9000, max: 9000 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "fusion" }, { reglages: [{ cle: "serre", nom: "La pression" }], objectif: { corps: "c", mode: "arreter", mesure: { cle: "temperature", min: 15, max: 15 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "fusion", serre: 4 }))).toContainEqual(expect.stringContaining("matiere.serre"));
    expect(VALEURS_PAR_DEFAUT.relance.map((v) => v.valeur)).toEqual([1, 2, 0.5]);
    expect(VALEURS_PAR_DEFAUT.serre.map((v) => v.nom)).toEqual(["énorme", "faible"]);
  });
  it("se dessinent sans erreur, et aucun texte ne sort de la vue", () => {
    for (const [mode, choix] of [["fission", [{ relance: 1 }, { relance: 2 }, { relance: 0.5 }]], ["fusion", [{ serre: 1 }, { serre: 0 }]]]) {
      for (const choisis of choix) {
        const r = regle(mode, choisis), g = MATIERE.geometrie(r, mode);
        for (const s of [0, 0.25, 14 / 29, 1]) for (const phase of [0, 0.25, 0.5]) {
          const ctx = fauxCanevas(), m = MATIERE.mesures(r, mode, MATIERE.ajuster(r, mode, s), {});
          MATIERE.dessiner(ctx, g, m, { r, mode, s, etat: { phase }, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
          expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
        }
      }
    }
  });
});
