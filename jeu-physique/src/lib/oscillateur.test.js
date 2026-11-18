/*
  TESTS DU MONDE DE L'ÉPISODE 2
  =============================
  Ils vérifient l'oscillateur (oscillateur.js), le temps (temps.js) et le pendule
  (pendule.js). C'est ici qu'est gardée la promesse de l'épisode : la période du ressort
  ne dépend pas de l'amplitude, celle du pendule en dépend.
*/
import { describe, it, expect } from "vitest";
import {
  G_LUNE, creerOscillateur, positionDeRepos, pulsation, periode, amplitudeMaximale,
  ecartALInstant, positionALInstant, vitesseALInstant, forceDeRappel, echantillonner
} from "./oscillateur.js";
import { creerRessort, positionDuBout, sommeDesForces } from "./ressort.js";
import { PLAFOND_D_ECART, avancerLeTemps, allersRetoursFaits, lireChronometre } from "./temps.js";
import { creerPendule, periodeAuxPetitsAngles, tableDuPendule, angleALInstant } from "./pendule.js";

describe("l'oscillateur de l'épisode 2", () => {
  const osc = creerOscillateur();

  it("a sa position de repos à 30,5 cm et une période d'environ une seconde", () => {
    // 100 g sous 9,81 N/kg pèsent 0,981 N ; divisés par 4 N/m : 24,525 cm d'allongement.
    expect(positionDeRepos(osc)).toBeCloseTo(30.525, 9);
    expect(amplitudeMaximale(osc)).toBeCloseTo(24.525, 9);
    // 2π × √(0,1 / 4) = 0,9935 s.
    expect(periode(osc)).toBeCloseTo(0.99346, 4);
    // Dix allers-retours, lus au centième : 9,93 s.
    expect(lireChronometre(10 * periode(osc))).toBe(9.93);
  });

  it("retrouve le ressort de l'épisode 1 quand on lui donne ses réglages", () => {
    const comme1 = creerOscillateur({ raideur: 20, positionAVide: 12, masseEnGrammes: 200 });
    expect(positionDeRepos(comme1)).toBeCloseTo(positionDuBout(creerRessort(), 200), 9);
  });

  it("part de l'endroit du lâcher, sans vitesse, et y revient après une période", () => {
    expect(ecartALInstant(osc, 4, 0)).toBe(4);
    expect(vitesseALInstant(osc, 4, 0)).toBeCloseTo(0, 9);
    expect(ecartALInstant(osc, 4, periode(osc))).toBeCloseTo(4, 9);
    // Après une demi-période, la masse est à l'autre extrémité, au-dessus du repos.
    expect(ecartALInstant(osc, 4, periode(osc) / 2)).toBeCloseTo(-4, 9);
    expect(positionALInstant(osc, 4, 0)).toBeCloseTo(34.525, 9);
  });

  it("a la même période quelle que soit l'amplitude : c'est l'isochronisme", () => {
    // La période ne reçoit même pas l'amplitude. On le vérifie aussi sur le mouvement :
    // quelle que soit l'amplitude, la masse passe par le repos au quart de la période.
    const quart = periode(osc) / 4;
    for (const amplitude of [0.5, 2, 4, 6]) {
      expect(ecartALInstant(osc, amplitude, quart)).toBeCloseTo(0, 9);
    }
  });

  it("à amplitude double, l'écart et la vitesse sont doubles à chaque instant", () => {
    for (const t of [0.1, 0.27, 0.5, 0.83, 1.4]) {
      expect(ecartALInstant(osc, 4, t)).toBeCloseTo(2 * ecartALInstant(osc, 2, t), 9);
      expect(vitesseALInstant(osc, 4, t)).toBeCloseTo(2 * vitesseALInstant(osc, 2, t), 9);
    }
  });

  it("a une force de rappel qui est bien la somme du poids et de la force du ressort", () => {
    // On compare avec les forces de l'épisode 1, calculées par ressort.js.
    const ressort = creerRessort({ raideur: 4, positionAVide: 6 });
    for (const ecart of [-5, -1, 0, 2, 6]) {
      const position = positionDeRepos(osc) + ecart;
      expect(forceDeRappel(osc, ecart)).toBeCloseTo(sommeDesForces(ressort, 100, position), 9);
    }
    // Force double pour un écart double, et dirigée à l'opposé de l'écart.
    expect(forceDeRappel(osc, 4)).toBeCloseTo(2 * forceDeRappel(osc, 2), 9);
    expect(forceDeRappel(osc, 4)).toBeLessThan(0);
  });

  it("sur la Lune, garde sa période : seule la position de repos se déplace", () => {
    const surLaLune = creerOscillateur({ pesanteur: G_LUNE });
    expect(periode(surLaLune)).toBe(periode(osc));
    expect(pulsation(surLaLune)).toBe(pulsation(osc));
    // 0,162 N divisés par 4 N/m : 4,05 cm d'allongement au lieu de 24,5.
    expect(positionDeRepos(surLaLune)).toBeCloseTo(10.05, 9);
    // À écart égal, la force de rappel est la même sur la Terre et sur la Lune.
    expect(forceDeRappel(surLaLune, 3)).toBe(forceDeRappel(osc, 3));
  });

  it("relève des points réguliers pour tracer la courbe", () => {
    const points = echantillonner(osc, 3, 2, 100);
    expect(points.length).toBe(101);
    expect(points[0]).toEqual({ t: 0, x: 3 });
    expect(points[100].t).toBe(2);
  });
});

describe("le temps", () => {
  it("s'arrête exactement à la limite, quelle que soit la cadence des images", () => {
    const limite = 9.9346;
    // Trois cadences très différentes : 60 images par seconde, 20, et une cadence irrégulière.
    for (const ecarts of [[1 / 60], [0.05], [0.016, 0.034, 0.09, 0.011]]) {
      let temps = 0;
      let fini = false;
      let numero = 0;
      while (!fini) {
        const etape = avancerLeTemps(temps, ecarts[numero % ecarts.length], limite);
        temps = etape.temps;
        fini = etape.fini;
        numero = numero + 1;
      }
      expect(temps).toBe(limite);
      expect(lireChronometre(temps)).toBe(9.93);
    }
  });

  it("n'ajoute pas un écart énorme en entier (application passée en arrière-plan)", () => {
    expect(avancerLeTemps(2, 30).temps).toBeCloseTo(2 + PLAFOND_D_ECART, 9);
    // Un écart négatif (horloge du téléphone corrigée) ne fait pas reculer le temps.
    expect(avancerLeTemps(2, -1).temps).toBe(2);
  });

  it("compte les allers-retours complets", () => {
    expect(allersRetoursFaits(0, 1)).toBe(0);
    expect(allersRetoursFaits(2.7, 1)).toBe(2);
    // Un aller-retour tout juste terminé est compté, malgré les miettes de calcul.
    expect(allersRetoursFaits(10 * 0.99346, 0.99346)).toBe(10);
  });

  it("lit le chronomètre au centième de seconde", () => {
    expect(lireChronometre(9.9346)).toBe(9.93);
    expect(lireChronometre(0.016)).toBe(0.02);
  });
});

describe("le pendule, contre-exemple de l'épisode 2", () => {
  const pendule = creerPendule();

  // Un calcul indépendant de la période exacte, pour recouper le calcul pas à pas :
  // la « moyenne arithmético-géométrique » de 1 et cos(angle / 2). On fait la moyenne
  // ordinaire et la moyenne géométrique de deux nombres, on recommence avec les deux
  // résultats, et ils se rejoignent très vite. La période exacte vaut la période des
  // petits angles divisée par ce nombre. (Ce calcul ne sert qu'ici, dans le test.)
  function rapportExact(angleEnDegres) {
    let a = 1;
    let b = Math.cos((angleEnDegres * Math.PI) / 360);
    for (let i = 0; i < 12; i = i + 1) {
      const moyenne = (a + b) / 2;
      b = Math.sqrt(a * b);
      a = moyenne;
    }
    return 1 / a;
  }

  it("a une période d'environ une seconde aux petits angles", () => {
    // 2π × √(0,25 / 9,81) = 1,003 s.
    expect(periodeAuxPetitsAngles(pendule)).toBeCloseTo(1.00303, 4);
    const table = tableDuPendule(pendule, 1);
    expect(table.periode / periodeAuxPetitsAngles(pendule)).toBeCloseTo(1, 3);
  });

  it("lâché à 60°, met environ 7,3 % de plus", () => {
    const table = tableDuPendule(pendule, 60);
    const rapport = table.periode / periodeAuxPetitsAngles(pendule);
    expect(rapport).toBeGreaterThan(1.072);
    expect(rapport).toBeLessThan(1.074);
    // Recoupement avec le calcul indépendant.
    expect(rapport).toBeCloseTo(rapportExact(60), 3);
  });

  it("a une période qui grandit avec l'angle de lâcher", () => {
    const periodes = [10, 30, 60, 90].map((angle) => tableDuPendule(pendule, angle).periode);
    expect(periodes[1]).toBeGreaterThan(periodes[0]);
    expect(periodes[2]).toBeGreaterThan(periodes[1]);
    expect(periodes[3]).toBeGreaterThan(periodes[2]);
  });

  it("donne ce que lira le joueur : 10,05 s à 10° et 10,76 s à 60°", () => {
    expect(lireChronometre(10 * tableDuPendule(pendule, 10).periode)).toBe(10.05);
    expect(lireChronometre(10 * tableDuPendule(pendule, 60).periode)).toBe(10.76);
  });

  it("part de l'angle de lâcher, passe par la verticale et va de l'autre côté", () => {
    const table = tableDuPendule(pendule, 60);
    const T = table.periode;
    expect(angleALInstant(table, 0)).toBe(60);
    expect(angleALInstant(table, T / 4)).toBeCloseTo(0, 1);
    expect(angleALInstant(table, T / 2)).toBeCloseTo(-60, 1);
    expect(angleALInstant(table, T)).toBeCloseTo(60, 1);
    // Le mouvement se répète : dix périodes plus tard, la bille est au même endroit.
    expect(angleALInstant(table, 0.3 + 10 * T)).toBeCloseTo(angleALInstant(table, 0.3), 6);
  });
});
