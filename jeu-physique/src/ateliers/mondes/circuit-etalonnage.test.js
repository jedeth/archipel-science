// Les essais du mode « etalonnage » du monde du circuit (14 décembre 2026), pour « La courbe qui donne
// la température » (circuit14, le capteur et son étalonnage). La résistance lue ; ce que le compteur
// écrit ; les points posés au lâcher ; les milieux inconnus ; le contrôle d'une fiche ; et un dessin
// fait sur un faux canevas, pour vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { CIRCUIT, resistanceLue, resistanceDeLaThermistance } from "./circuit.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const DONNEE = { mode: "etalonnage" };
const regle = (choisis = {}) => CIRCUIT.regler(DONNEE, choisis);
// La fraction de la glissière pour une température (0 à 100 °C).
const sDe = (celsius) => celsius / 100;
const mesurer = (celsius, choisis = {}, etat = {}) => CIRCUIT.mesures(regle(choisis), "etalonnage", sDe(celsius), etat);
// Le doigt prend le curseur, le pose, le lâche : avancer pose le point.
function lacherEn(etat, celsius, choisis = {}) {
  const r = regle(choisis), s = sDe(celsius);
  for (const tenu of [true, false]) CIRCUIT.avancer(etat, 16, { r, mode: "etalonnage", s, tenu, m: CIRCUIT.mesures(r, "etalonnage", s, etat) });
}
const atelier = (extra = {}) => ({ type: "atelier", monde: "circuit", vue: [320, 280], circuit: DONNEE, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "l'eau" }], alt: "Un atelier.", ...extra });

describe("l'étalonnage d'une thermistance (etalonnage, circuit14)", () => {
  it("lit la thermistance de circuit13 : 293 Ω à 0 °C, 150 Ω à 20 °C, 50 Ω à 60 °C, 21 Ω à 100 °C", () => {
    expect([0, 20, 60, 100].map(resistanceLue)).toEqual([293, 150, 50, 21]);
    expect(resistanceLue(40)).toBe(Math.round(resistanceDeLaThermistance(40)));
    // Plus elle chauffe, moins elle résiste : la courbe descend toujours.
    for (let c = 5; c <= 100; c += 5) expect(resistanceLue(c), c + " °C").toBeLessThan(resistanceLue(c - 5));
  });
  it("les milieux inconnus : le frigo, 246 Ω ; la douche, 84 Ω ; le thé, 40 Ω", () => {
    expect([5, 40, 70].map(resistanceLue)).toEqual([246, 84, 40]);
    expect(VALEURS_PAR_DEFAUT.milieu.map((v) => v.nom)).toEqual(["aucun", "le frigo", "la douche", "le thé"]);
    for (const v of VALEURS_PAR_DEFAUT.milieu) expect(v.nom.length).toBeLessThanOrEqual(14);
  });
  it("le curseur va de 0 à 100 °C, par 5 °C", () => {
    const r = regle();
    expect(CIRCUIT.ajuster(r, "etalonnage", 0.41)).toBeCloseTo(0.4, 9);
    expect(mesurer(40).temperature).toBe(40);
    expect(CIRCUIT.mesures(r, "etalonnage", 0.43, {}).temperature).toBe(45);
  });
  it("le compteur écrit la température, la résistance et les points posés", () => {
    expect(mesurer(40).lignes).toEqual(["l'eau : 40 °C", "la thermistance : 84 Ω", "points posés : 0"]);
    expect(mesurer(70, { milieu: 70 })).toMatchObject({ temperature: 70, resistance: 40 });
  });
  it("pose un point à chaque lâcher, un seul par température", () => {
    const etat = CIRCUIT.etatDeDepart(regle(), "etalonnage");
    expect(etat).toEqual({ lus: {}, horloge: 0 });
    for (const c of [0, 20, 40, 40, 60]) lacherEn(etat, c);
    expect(etat.lus.etalonnage).toEqual({ 0: 293, 20: 150, 40: 84, 60: 50 });
    expect(mesurer(60, {}, etat).points).toBe(4);
  });
  it("le mode caracteristique ne change pas", () => {
    const r = CIRCUIT.regler({ mode: "caracteristique" });
    expect(CIRCUIT.mesures(r, "caracteristique", 0.5, {}).lignes[0]).toBe("tension : 3,0 V");
  });
  it("se contrôle, avec ses réglages et son objectif", () => {
    expect(controlerLAtelier(atelier({ reglages: [{ cle: "milieu", nom: "Le milieu" }], objectif: { corps: "c", mode: "arreter", reglages: { milieu: 70 }, mesure: { cle: "temperature", min: 70, max: 70 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ circuit: { mode: "etalonnage", milieu: 300 } }))).toContainEqual(expect.stringContaining("circuit.milieu"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    for (const milieu of [0, 5, 40, 70]) {
      const r = regle({ milieu }), g = CIRCUIT.geometrie(r, "etalonnage"), etat = CIRCUIT.etatDeDepart(r, "etalonnage");
      for (let c = 0; c <= 100; c += 5) {
        lacherEn(etat, c, { milieu });
        const ctx = fauxCanevas(), m = CIRCUIT.mesures(r, "etalonnage", sDe(c), etat);
        CIRCUIT.dessiner(ctx, g, m, { r, mode: "etalonnage", s: sDe(c), etat, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: "l'eau", outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), milieu + " " + c).toEqual([]);
      }
    }
  });
});
