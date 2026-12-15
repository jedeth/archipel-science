// Les essais du mode « caracteristique » du monde du circuit (14 décembre 2026), pour « La carte
// d'identité du dipôle » (circuit13). Les formules, sans écran ; ce que le compteur écrit ; les
// points posés au lâcher ; le contrôle d'une fiche ; et un dessin fait sur un faux canevas, pour
// vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { CIRCUIT, intensiteDuDipole, courbeDuDipole, resistanceDeLaThermistance, B_DE_LA_THERMISTANCE } from "./circuit.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const DONNEE = { mode: "caracteristique" };
const regle = (choisis = {}) => CIRCUIT.regler(DONNEE, choisis);
const mesurer = (s, choisis = {}, etat = {}) => CIRCUIT.mesures(regle(choisis), "caracteristique", s, etat);
// La fraction de la glissière pour une tension (0 à 6 V).
const sDe = (U) => U / 6;
// Le doigt prend le bouton, le pose en s, le lâche : avancer pose le point.
function lacherEn(etat, s, choisis = {}) {
  const r = regle(choisis);
  for (const tenu of [true, false]) CIRCUIT.avancer(etat, 16, { r, mode: "caracteristique", s, tenu, m: CIRCUIT.mesures(r, "caracteristique", s, etat) });
}
const atelier = (extra = {}) => ({ type: "atelier", monde: "circuit", vue: [320, 280], circuit: DONNEE, corps: [{ id: "b", forme: "disque", x: 40, y: 246, r: 11, nom: "le bouton" }], alt: "Un atelier.", ...extra });

describe("la caractéristique d'un dipôle (caracteristique, circuit13)", () => {
  it("la résistance : U = R × I, 100 Ω sous 5 V laissent passer 0,05 A", () => {
    expect(intensiteDuDipole(1, 5)).toBeCloseTo(0.05, 12);
    expect(intensiteDuDipole(1, 6)).toBeCloseTo(0.06, 12);
    expect(intensiteDuDipole(1, 0)).toBe(0);
    // Deux fois plus de tension, deux fois plus d'intensité.
    expect(intensiteDuDipole(1, 4) / intensiteDuDipole(1, 2)).toBeCloseTo(2, 12);
  });
  it("la lampe : une courbe qui se couche, 0,066 A sous 3 V, 0,1 A sous 6 V ; elle freine de plus en plus", () => {
    expect(intensiteDuDipole(2, 6)).toBeCloseTo(0.1, 12);
    expect(intensiteDuDipole(2, 3)).toBeCloseTo(0.066, 3);
    expect(intensiteDuDipole(2, 6) / intensiteDuDipole(2, 3)).toBeLessThan(2);
    expect(1 / intensiteDuDipole(2, 1)).toBeCloseTo(29.3, 1);
    expect(3 / intensiteDuDipole(2, 3)).toBeCloseTo(45.5, 1);
    expect(6 / intensiteDuDipole(2, 6)).toBeCloseTo(60, 9);
  });
  it("la thermistance : 150 Ω dans l'air à 20 °C, 99 Ω dans la main, 50 Ω dans l'eau à 60 °C", () => {
    expect(intensiteDuDipole(3, 6, 20)).toBeCloseTo(0.04, 12);
    expect(intensiteDuDipole(3, 6, 60)).toBeCloseTo(0.12, 12);
    expect(resistanceDeLaThermistance(34)).toBeCloseTo(98.8, 1);
    expect(B_DE_LA_THERMISTANCE).toBeCloseTo(2682, 0);
    expect(intensiteDuDipole(3, 6, 34)).toBeCloseTo(0.0607, 4);
    expect(intensiteDuDipole(3, 3, 60) / intensiteDuDipole(3, 3, 20)).toBeCloseTo(3, 12);
    // La résistance ne bouge pas avec l'eau.
    expect(intensiteDuDipole(1, 3, 60)).toBe(intensiteDuDipole(1, 3, 20));
  });
  it("écrit la tension, l'intensité, et ce que vaut U ÷ I", () => {
    expect(mesurer(sDe(5)).lignes).toEqual(["tension : 5,0 V", "intensité : 0,050 A", "U ÷ I = 100 Ω"]);
    expect(mesurer(sDe(6), { dipole: 2 }).lignes).toEqual(["tension : 6,0 V", "intensité : 0,100 A", "U ÷ I = 60 Ω"]);
    expect(mesurer(sDe(3), { dipole: 2 }).lignes[2]).toBe("U ÷ I = 45,5 Ω");
    expect(mesurer(0, { dipole: 3, bain: 60 }).lignes[2]).toBe("la thermistance, à 60 °C");
    expect(mesurer(sDe(5)).intensite).toBeCloseTo(0.05, 12);
  });
  it("règle la tension par demi-volts", () => {
    const r = regle();
    expect(mesurer(CIRCUIT.ajuster(r, "caracteristique", 0.43)).tension).toBe(2.5);
    expect(mesurer(0.43).tension).toBe(2.5);
    expect(mesurer(1).tension).toBe(6);
  });
  it("pose un point à chaque lâcher, gardé par dipôle (et par eau, pour la thermistance)", () => {
    const etat = CIRCUIT.etatDeDepart(regle(), "caracteristique");
    for (const U of [1, 2, 3, 3]) lacherEn(etat, sDe(U));
    expect(mesurer(sDe(3), {}, etat).points).toBe(3);
    lacherEn(etat, sDe(4), { dipole: 2 });
    expect(mesurer(sDe(3), { dipole: 2 }, etat).points).toBe(1);
    lacherEn(etat, sDe(4), { dipole: 3, bain: 60 });
    expect(Object.keys(etat.lus)).toEqual(["résistance", "lampe", "thermistance 60"]);
    expect(etat.lus.lampe[4]).toBeCloseTo(intensiteDuDipole(2, 4), 12);
    expect(courbeDuDipole(regle({ dipole: 3 }))).toBe("thermistance 20");
  });
  it("se contrôle dans une fiche, avec ses réglages et son objectif", () => {
    expect(controlerLAtelier(atelier({ reglages: [{ cle: "dipole", nom: "Le dipôle" }, { cle: "bain", nom: "L'eau" }], objectif: { corps: "b", mode: "arreter", reglages: { dipole: 1 }, mesure: { cle: "intensite", min: 0.0499, max: 0.0501 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ objectif: { corps: "b", mode: "arreter", mesure: { cle: "points", min: 5 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ circuit: { mode: "caracteristique", dipole: 7 } }))).toContainEqual(expect.stringContaining("circuit.dipole"));
    expect(VALEURS_PAR_DEFAUT.dipole.map((v) => v.valeur)).toEqual([1, 2, 3]);
    expect(VALEURS_PAR_DEFAUT.bain.map((v) => v.nom)).toEqual(["air, 20 °C", "main, 34 °C", "eau, 60 °C"]);
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    for (const choisis of [{ dipole: 1 }, { dipole: 2 }, { dipole: 3, bain: 20 }, { dipole: 3, bain: 34 }, { dipole: 3, bain: 60 }]) {
      const r = regle(choisis), g = CIRCUIT.geometrie(r, "caracteristique"), etat = CIRCUIT.etatDeDepart(r, "caracteristique");
      for (const U of [0, 0.5, 3, 6]) {
        lacherEn(etat, sDe(U), choisis);
        const ctx = fauxCanevas(), m = CIRCUIT.mesures(r, "caracteristique", sDe(U), etat);
        CIRCUIT.dessiner(ctx, g, m, { r, mode: "caracteristique", s: sDe(U), etat, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), JSON.stringify(choisis) + " à " + U + " V").toEqual([]);
      }
    }
  });
});
