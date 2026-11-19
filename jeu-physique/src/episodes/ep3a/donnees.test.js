/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE 3a
  =======================================
  Ils vérifient ce qui ne se voit pas à l'écran mais dont les scènes dépendent : chaque
  masse tient-elle dans le montage, sur chaque ressort ? Les mesures donnent-elles bien
  la règle que le joueur doit trouver ?
*/
import { describe, it, expect } from "vitest";
import {
  RAIDEURS, RAIDEUR_SOUPLE, RAIDEUR_RAIDE, MASSES, NOMBRE_D_ALLERS_RETOURS,
  REPONSES_DU_PARI, BONNE_REPONSE_DU_PARI,
  creerOscillateurPour, amplitudeMaxPour, dureeLue, carnetSimule, mesuresDuRessort
} from "./donnees.js";
import { positionDeRepos, amplitudeMaximale, periode } from "../../lib/oscillateur.js";
import { ORIGINES } from "../../lib/valeurs.js";

describe("les réglages du montage de l'épisode 3a", () => {
  it("gardent chaque masse dans la règle, qui s'arrête à 38 cm", () => {
    for (const raideur of RAIDEURS) {
      for (const masse of MASSES) {
        const repos = positionDeRepos(creerOscillateurPour(raideur, masse));
        expect(repos + amplitudeMaxPour(raideur, masse)).toBeLessThan(38);
      }
    }
  });

  it("gardent le ressort étiré pendant toute l'oscillation", () => {
    for (const raideur of RAIDEURS) {
      for (const masse of MASSES) {
        const maximum = amplitudeMaxPour(raideur, masse);
        expect(maximum).toBeLessThan(amplitudeMaximale(creerOscillateurPour(raideur, masse)));
        // Il reste toujours au moins un demi-centimètre à tirer.
        expect(maximum).toBeGreaterThanOrEqual(0.5);
      }
    }
  });

  it("donnent les écarts maximaux annoncés", () => {
    expect(MASSES.map((m) => amplitudeMaxPour(RAIDEUR_SOUPLE, m))).toEqual([4, 4, 4, 4]);
    expect(MASSES.map((m) => amplitudeMaxPour(RAIDEUR_RAIDE, m))).toEqual([1, 2.5, 4, 4]);
  });
});

describe("le monde de l'épisode 3a", () => {
  it("donne les périodes attendues sur le ressort souple", () => {
    const periodes = MASSES.map((m) => periode(creerOscillateurPour(RAIDEUR_SOUPLE, m)));
    expect(periodes[0]).toBeCloseTo(0.497, 3);
    expect(periodes[1]).toBeCloseTo(0.702, 3);
    expect(periodes[2]).toBeCloseTo(0.860, 3);
    expect(periodes[3]).toBeCloseTo(0.993, 3);
  });

  it("divise la période par deux avec un ressort quatre fois plus raide", () => {
    for (const masse of MASSES) {
      const souple = periode(creerOscillateurPour(RAIDEUR_SOUPLE, masse));
      const raide = periode(creerOscillateurPour(RAIDEUR_RAIDE, masse));
      expect(souple / raide).toBeCloseTo(2, 10);
    }
  });

  it("double la période quand la masse est quadruplée : c'est la réponse du pari", () => {
    const legere = periode(creerOscillateurPour(RAIDEUR_SOUPLE, 25));
    const lourde = periode(creerOscillateurPour(RAIDEUR_SOUPLE, 100));
    expect(lourde / legere).toBeCloseTo(2, 10);
    expect(REPONSES_DU_PARI.some((r) => r.id === BONNE_REPONSE_DU_PARI)).toBe(true);
  });
});

describe("le carnet simulé de l'épisode 3a", () => {
  const carnet = carnetSimule();

  it("contient huit mesures : quatre masses sur chaque ressort", () => {
    expect(carnet.mesures).toHaveLength(8);
    expect(mesuresDuRessort(carnet.mesures, RAIDEUR_SOUPLE).map((m) => m.masse.nombre)).toEqual(MASSES);
    expect(mesuresDuRessort(carnet.mesures, RAIDEUR_RAIDE).map((m) => m.masse.nombre)).toEqual(MASSES);
  });

  it("lit les durées de cinq allers-retours au centième de seconde", () => {
    expect(NOMBRE_D_ALLERS_RETOURS).toBe(5);
    expect(MASSES.map((m) => dureeLue(RAIDEUR_SOUPLE, m))).toEqual([2.48, 3.51, 4.3, 4.97]);
    expect(MASSES.map((m) => dureeLue(RAIDEUR_RAIDE, m))).toEqual([1.24, 1.76, 2.15, 2.48]);
  });

  it("déclare l'origine de chaque valeur : masse admise, durée lue, période calculée", () => {
    for (const mesure of carnet.mesures) {
      expect(mesure.masse.origine).toBe(ORIGINES.ADMISE);
      expect(mesure.duree.origine).toBe(ORIGINES.LUE);
      expect(mesure.periode.origine).toBe(ORIGINES.CALCULEE);
      expect(mesure.periode.parents).toEqual([mesure.duree]);
    }
  });

  it("donne des périodes dont le carré est proportionnel à la masse, à 1 % près", () => {
    for (const raideur of RAIDEURS) {
      const rapports = mesuresDuRessort(carnet.mesures, raideur)
        .map((m) => (m.periode.nombre * m.periode.nombre) / m.masse.nombre);
      for (const rapport of rapports) {
        expect(Math.abs(rapport / rapports[0] - 1)).toBeLessThan(0.01);
      }
    }
  });

  it("donne au ressort raide une droite de pente quatre fois plus faible, à 1 % près", () => {
    const pente = (raideur) => {
      const m = mesuresDuRessort(carnet.mesures, raideur)[3];   // la mesure à 100 g
      return (m.periode.nombre * m.periode.nombre) / m.masse.nombre;
    };
    expect(Math.abs(pente(RAIDEUR_SOUPLE) / pente(RAIDEUR_RAIDE) / 4 - 1)).toBeLessThan(0.01);
  });
});
