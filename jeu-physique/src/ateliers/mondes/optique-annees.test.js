// Les essais du mode « annees » du monde de l'optique (14 décembre 2026, pour « Le ciel » 12,
// « Une année de chemin ») : la règle de 10⁵ à 10²⁰ km, ses repères, le trait doré d'une
// année-lumière, ce que le compteur écrit, et un dessin qui se fait sans erreur.
import { describe, it, expect } from "vitest";
import { OPTIQUE, sDesAnnees, ANNEE, ANNEE_LUMIERE, ANNEES, REPERES_DU_CIEL, compte, dureeLongue, enLumiere, ecritureScientifique } from "./optique.js";
import { controlerLAtelier } from "../atelier.js";
import { controlerLaFigure } from "../../episodes/moule/moule.js";

const annees = { mode: "annees" };
const mesurer = (s, choisis = {}) => OPTIQUE.mesures(OPTIQUE.regler(annees, choisis), "annees", s, {});
const sur = (nom) => sDesAnnees(REPERES_DU_CIEL.find((p) => p.nom === nom).d);
const atelier = (extra = {}) => ({ type: "atelier", monde: "optique", vue: [320, 280], optique: annees, corps: [{ id: "v", forme: "disque", x: 44, y: 194, r: 10, classe: "p", nom: "le voyage" }], alt: "La règle des distances du ciel.", ...extra });

describe("le mode « annees » : ses nombres", () => {
  it("une année-lumière, c'est 299 792,458 km/s pendant 365,25 jours", () => {
    expect(ANNEE_LUMIERE / (299792.458 * ANNEE)).toBeCloseTo(1, 4);
    // À 300 000 km/s, l'arrondi du compteur, la lumière la parcourt en 365 jours.
    expect(ANNEE_LUMIERE / 300000 / 86400).toBeCloseTo(365, 0);
  });
  it("écrit les distances en écriture scientifique, avec trois chiffres", () => {
    expect(ecritureScientifique(ANNEE_LUMIERE)).toBe("9,46 × 10¹² km");
    expect(ecritureScientifique(384000)).toBe("3,84 × 10⁵ km");
    expect(ecritureScientifique(9.996e12)).toBe("1,00 × 10¹³ km");
  });
  it("compte les unités comme on les dit, au singulier au-dessous de 2", () => {
    expect(compte(1, "an", "ans")).toBe("1 an");
    expect(compte(1.96, "an", "ans")).toBe("2 ans");
    expect(compte(4.2465, "année-lumière", "années-lumière")).toBe("4,2 années-lumière");
    expect(compte(27253.9, "an", "ans", "années")).toBe("27 300 ans");
    expect(compte(1.2e6, "an", "ans", "années")).toBe("1,2 million d'années");
    expect(compte(2.5e6, "année-lumière", "années-lumière")).toBe("2,5 millions d'années-lumière");
    expect(compte(6.81e10, "an", "ans", "années")).toBe("68 milliards d'années");
    expect(compte(0.334, "seconde-lumière", "secondes-lumière")).toBe("0,33 seconde-lumière");
  });
  it("change d'unité de lumière avec la distance", () => {
    expect(enLumiere(384000)).toBe("1,3 seconde-lumière");
    expect(enLumiere(1.5e8)).toBe("8,3 minutes-lumière");
    expect(enLumiere(4.5e9)).toBe("4,2 heures-lumière");
    expect(enLumiere(ANNEE_LUMIERE)).toBe("1 année-lumière");
    expect(dureeLongue(500)).toBe("8 min 20 s");
    expect(dureeLongue(4.2 * ANNEE)).toBe("4,2 ans");
  });
});

describe("le mode « annees » : la règle et le compteur", () => {
  it("pose les repères dans l'ordre, sur la règle, assez loin les uns des autres pour s'y accrocher", () => {
    const crans = [ANNEE_LUMIERE, ...REPERES_DU_CIEL.map((p) => p.d)].map(sDesAnnees).sort((a, b) => a - b);
    for (const s of crans) { expect(s).toBeGreaterThan(0); expect(s).toBeLessThan(1); }
    for (let k = 1; k < crans.length; k++) expect(crans[k] - crans[k - 1]).toBeGreaterThan(0.016);   // deux zones de deux pixels
    expect(REPERES_DU_CIEL.map((p) => p.nom)).toEqual(["la Lune", "le Soleil", "Neptune", "l'étoile voisine", "Sirius", "Andromède"]);
  });
  it("écrit la distance, la même distance en temps de lumière, et le temps du voyage", () => {
    expect(mesurer(sur("la Lune")).lignes).toEqual(["3,84 × 10⁵ km, la Lune", "soit 1,3 seconde-lumière", "la lumière met 1,3 s"]);
    expect(mesurer(sur("le Soleil")).lignes).toEqual(["1,50 × 10⁸ km, le Soleil", "soit 8,3 minutes-lumière", "la lumière met 8 min 20 s"]);
    expect(mesurer(sur("Neptune")).lignes).toEqual(["4,50 × 10⁹ km, Neptune", "soit 4,2 heures-lumière", "la lumière met 4 h 10 min"]);
    expect(mesurer(sur("l'étoile voisine")).lignes).toEqual(["4,02 × 10¹³ km, l'étoile voisine", "soit 4,2 années-lumière", "la lumière met 4,2 ans"]);
    expect(mesurer(sur("Sirius")).lignes).toEqual(["8,14 × 10¹³ km, Sirius", "soit 8,6 années-lumière", "la lumière met 8,6 ans"]);
    expect(mesurer(sur("Andromède")).lignes).toEqual(["2,37 × 10¹⁹ km, Andromède", "soit 2,5 millions d'années-lumière", "la lumière met 2,5 millions d'années"]);
  });
  it("sur le trait doré : une année-lumière, que la lumière parcourt en un an", () => {
    const m = mesurer(sDesAnnees(ANNEE_LUMIERE));
    expect(m.lignes).toEqual(["9,46 × 10¹² km", "soit 1 année-lumière", "la lumière met 365 jours"]);
    expect(m.annees).toBeCloseTo(1, 9);
    expect(m.repere).toBeNull();
  });
  it("la distance ne dépend pas du voyageur, le temps si : une fusée met 27 300 ans", () => {
    const s = sDesAnnees(ANNEE_LUMIERE);
    expect(mesurer(s, { messager: 11 }).lignes).toEqual(["9,46 × 10¹² km", "soit 1 année-lumière", "la fusée met 27 300 ans"]);
    expect(mesurer(s, { messager: 0.25 }).lignes[2]).toBe("l'avion met 1,2 million d'années");
    expect(mesurer(sur("Sirius"), { messager: 11 }).lignes[2]).toBe("la fusée met 234 000 ans");
    expect(mesurer(sur("l'étoile voisine"), { messager: 11 }).lignes[2]).toBe("la fusée met 116 000 ans");
  });
  it("s'accroche au trait doré et aux repères à deux pixels près, pas plus loin", () => {
    const r = OPTIQUE.regler(annees), s = sDesAnnees(ANNEE_LUMIERE);
    expect(OPTIQUE.ajuster(r, "annees", s + 0.007)).toBe(s);
    expect(OPTIQUE.ajuster(r, "annees", s - 0.007)).toBe(s);
    expect(OPTIQUE.ajuster(r, "annees", sur("Sirius") + 0.006)).toBe(sur("Sirius"));
    expect(OPTIQUE.ajuster(r, "annees", s + 0.01)).toBe(s + 0.01);
    // Un pixel à côté du trait doré, le voyage n'est plus d'un an : l'objectif de la fiche le demande au plus juste.
    expect(mesurer(s + 1 / (ANNEES.x1 - ANNEES.x0)).annees).toBeGreaterThan(1.05);
    expect(mesurer(s - 1 / (ANNEES.x1 - ANNEES.x0)).annees).toBeLessThan(0.95);
  });
  it("fait partir l'éclair, et prend le curseur sur la règle, comme dans le mode « lumiere »", () => {
    const etat = OPTIQUE.etatDeDepart();
    OPTIQUE.avancer(etat, 100, { mode: "annees", m: mesurer(0.5), tenu: false });
    expect(etat.voyage).toBeGreaterThan(0);
    const g = OPTIQUE.geometrie(OPTIQUE.regler(annees), "annees");
    expect(OPTIQUE.positionDuCurseur(g, 0, "annees")).toEqual({ x: ANNEES.x0, y: ANNEES.axe + 44 });
  });
});

describe("le mode « annees » : la fiche et le dessin", () => {
  it("accepte un atelier bien écrit, avec le réglage du voyageur et un objectif sur les années-lumière", () => {
    expect(controlerLaFigure(atelier({ reglages: [{ cle: "messager", nom: "Qui voyage" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ objectif: { corps: "v", mode: "arreter", mesure: { cle: "annees", min: 0.95, max: 1.05 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ objectif: { corps: "v", mode: "arreter", mesure: { cle: "tache", min: 1 } } }))).toContainEqual(expect.stringContaining("objectif.mesure.cle"));
  });
  it("se dessine sans erreur, l'éclair en route, et écrit les noms des astres", () => {
    const ecrits = [];
    const pinceau = new Proxy({}, {
      get: (t, k) => (k in t ? t[k] : k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "fillText" || k === "strokeText" ? (texte) => ecrits.push(texte) : () => {}),
      set: (t, k, v) => { t[k] = v; return true; },
    });
    const r = OPTIQUE.regler(annees), g = OPTIQUE.geometrie(r, "annees"), s = sur("Sirius"), m = mesurer(s);
    const lignes = [];
    OPTIQUE.dessiner(pinceau, g, m, { mode: "annees", r, s, etat: { voyage: 0.5, pause: 0 }, LARGEUR: 320, accent: "#1f9d6b", nom: "le voyage", outils: { ecrireLesLignes: (ctx, l) => lignes.push(...l), ecrireLeNom() {} } });
    for (const nom of ["la Terre", "la Lune", "le Soleil", "Neptune", "l'étoile voisine", "Sirius", "Andromède", "1 année-lumière", "le voyage"]) expect(ecrits, nom).toContain(nom);
    expect(ecrits).toContain("4,3 ans");   // l'éclair à mi-chemin de Sirius
    expect(lignes).toEqual(m.lignes);
  });
});
