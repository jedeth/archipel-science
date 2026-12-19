// Les essais de P5 (19 décembre 2026) : le monde du champ (charges1) et les deux modes en paquets, le travail qui chauffe
// (chaud9, monde de la matière) et le pont diviseur (circuit11, monde du circuit). Chaque calcul rejoint sa loi (Coulomb,
// E = U ÷ d, W = m g h et ΔT = W ÷ (m c), U₂ = U R₂ ÷ (R₁ + R₂)) ; les modes se contrôlent dans une fiche ; chacun se dessine
// sur un faux canevas sans erreur ni texte hors de la vue.
import { describe, it, expect } from "vitest";
import { CHAMP, champEn, POSES, champDesPlaques, ligneDeChamp, K, CHARGE } from "./champ.js";
import { travail, echauffement, pontDiviseur, photoresistance, thermistance } from "./travail-et-capteur.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { MATIERE } from "./matiere.js";
import { CIRCUIT } from "./circuit.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const MONDE = { lignes: "champ", plaques: "champ", travail: "matiere", pont: "circuit" };
const mesurer = (mode, s, choisis = {}) => {
  const W = MONDES_A_CURSEUR[MONDE[mode]], r = W.regler({ mode }, choisis);
  return W.mesures(r, mode, W.ajuster(r, mode, s), {});
};
const atelier = (mode, extra = {}) => {
  const monde = MONDE[mode];
  return { type: "atelier", monde, vue: [320, 280], [monde]: { mode }, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier de P5.", ...extra };
};

describe("le monde du champ (charges1)", () => {
  it("le champ d'une charge suit Coulomb : k Q ÷ r², quatre fois moins à deux fois la distance", () => {
    const [ex] = champEn(16, 0, POSES[1]);   // à 4 cm à droite de la charge +
    expect(ex).toBeCloseTo((K * CHARGE) / 0.04 ** 2, 6);
    expect(champEn(20, 0, POSES[1])[0]).toBeCloseTo(ex / 4, 6);
    expect(champEn(16, 0, POSES[2])[0]).toBeCloseTo(-ex, 6);   // une charge − : le champ rentre
  });
  it("sur la ligne de la charge d'essai : 5 625 V/m juste au-dessus de la charge +, et 5,6 µN", () => {
    const m = mesurer("lignes", 12 / 24);
    expect(Math.round(m.champ)).toBe(5625);
    expect(m.lignes).toEqual(["x = 12 cm", "E = 5 625 V/m", "F = qE = 5,63 µN"]);
  });
  it("avec une + et une −, la force n'est parallèle aux charges qu'au milieu, du + vers le −", () => {
    const horizontales = [];
    for (let x = 0; x <= 24; x++) if (Math.abs(mesurer("lignes", x / 24, { pose: 3 }).angle) < 1) horizontales.push(x);
    expect(horizontales).toEqual([16]);
    expect(mesurer("lignes", 16 / 24, { pose: 3 }).ex).toBeGreaterThan(0);
  });
  it("les lignes partent du + et finissent sur le −", () => {
    const points = ligneDeChamp(11.8, 0, POSES[3]);
    const [px] = points.at(-1);
    expect(px).toBeGreaterThan(40 + 10 * 20);   // arrivée près de la charge −, en x = 21 cm
  });
  it("entre les plaques, le champ est uniforme, U ÷ d ; dehors, presque nul", () => {
    expect(champDesPlaques(100, 12)).toBe(2500);
    expect(champDesPlaques(400, 6)).toBe(10000);
    expect(champDesPlaques(100, 2)).toBe(0);
    expect(mesurer("plaques", 12 / 24).lignes).toEqual(["x = 12 cm", "E = 2 500 V/m, vers le bas", "F = qE = 2,50 µN"]);
    expect(mesurer("plaques", 0).lignes[1]).toBe("E presque nul : hors des plaques");
  });
});

describe("le travail qui chauffe (chaud9) et le pont diviseur (circuit11)", () => {
  it("vingt chutes de 10 kg sur 2 m : 3 920 J, et 500 g d'eau gagnent 1,88 °C", () => {
    expect(travail(20, 10)).toBeCloseTo(3920, 9);
    expect(echauffement(3920, 500)).toBeCloseTo(3920 / 2090, 9);
    expect(mesurer("travail", 1).lignes).toEqual(["20 chutes de 2 m", "travail fourni : W = 3 920 J", "eau : 21,88 °C (+ 1,88 °C)"]);
    expect(echauffement(travail(16, 10), 250)).toBeGreaterThan(3);
    expect(echauffement(travail(15, 10), 250)).toBeLessThan(3);
  });
  it("U₂ = U R₂ ÷ (R₁ + R₂) ; à R₂ = R₁, la moitié", () => {
    expect(pontDiviseur(5, 10, 10)).toBe(2.5);
    expect(pontDiviseur(6, 2, 4)).toBe(4);
  });
  it("la photorésistance : 100 kΩ la nuit, 10 kΩ à mi-chemin, 1 kΩ en plein jour ; la lampe s'allume au-dessus de 2,5 V", () => {
    expect([0, 0.5, 1].map(photoresistance).map((r) => Math.round(r * 1000) / 1000)).toEqual([100, 10, 1]);
    expect(mesurer("pont", 0).allumee).toBe(1);
    expect(mesurer("pont", 0.5).tension).toBeCloseTo(2.5, 9);
    expect(mesurer("pont", 0.5).allumee).toBe(0);
    expect(mesurer("pont", 1).lignes).toEqual(["lumière : 10 sur 10", "R₂ = 1,00 kΩ", "U₂ = 0,45 V"]);
  });
  it("la thermistance CTN : 10 kΩ à 25 °C, moins quand elle chauffe", () => {
    expect(thermistance(25)).toBeCloseTo(10, 9);
    expect(thermistance(100)).toBeCloseTo(0.698, 3);
    expect(thermistance(0)).toBeGreaterThan(30);
    expect(mesurer("pont", 1, { sonde: 2 }).lignes).toEqual(["thermistance à 100 °C", "R₂ = 0,70 kΩ", "U₂ = 0,33 V"]);
  });
});

describe("branchés, contrôlés, dessinés", () => {
  it("le monde du champ est branché ; la matière et le circuit gardent leurs modes et gagnent le leur", () => {
    expect(MONDES_A_CURSEUR.champ).toBe(CHAMP);
    expect(MATIERE.modes.at(-1)).toBe("travail");
    expect(CIRCUIT.modes.at(-1)).toBe("pont");
    for (const cle of ["pose", "generateur", "poids", "bol", "sonde"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôlent dans une fiche", () => {
    expect(controlerLAtelier(atelier("lignes", { reglages: [{ cle: "pose", nom: "Les charges" }], objectif: { corps: "c", mode: "arreter", reglages: { pose: 3 }, mesure: { cle: "angle", min: -0.5, max: 0.5 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("plaques", { reglages: [{ cle: "generateur", nom: "La tension" }], objectif: { corps: "c", mesure: { cle: "champ", min: 10000 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("travail", { reglages: [{ cle: "bol", nom: "Le bol" }], objectif: { corps: "c", reglages: { bol: 250 }, mesure: { cle: "echauffement", min: 3 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("pont", { objectif: { corps: "c", mode: "arreter", mesure: { cle: "tension", min: 2.49, max: 2.51 } } }))).toEqual([]);
  });
  it("se dessinent sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = {
      lignes: [1, 2, 3, 4].flatMap((pose) => [0, 1].map((poudre) => ({ pose, poudre }))),
      plaques: [100, 200, 400].map((generateur) => ({ generateur })),
      travail: [5, 10, 20].flatMap((poids) => [250, 500, 1000].map((bol) => ({ poids, bol }))),
      pont: [1, 2].map((sonde) => ({ sonde })),
    };
    for (const [mode, choix] of Object.entries(cas)) for (const choisis of choix) {
      const W = MONDES_A_CURSEUR[MONDE[mode]], r = W.regler({ mode }, choisis), g = W.geometrie(r, mode);
      for (let k = 0; k <= 24; k++) {
        const s = W.ajuster(r, mode, k / 24), ctx = fauxCanevas(), m = W.mesures(r, mode, s, {});
        W.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#a87c00", LARGEUR: 320, HAUTEUR: 280, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + k).toEqual([]);
      }
    }
  });
});
