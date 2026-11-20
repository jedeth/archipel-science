/*
  TESTS DE L'ÉPISODE 3b
  =====================
  On vérifie, sans écran ni Giac, que la déclaration du concepteur tient ses promesses :
    - les huit mesures refaites sont celles de l'épisode 3a ;
    - leur quotient par √(m/k) tombe toujours près de 2π, aux arrondis du chronomètre près ;
    - une seule combinaison de m et k est une durée ;
    - le défi donne les masses annoncées : 72 kg puis 70 kg.
*/
import { describe, it, expect } from "vitest";
import {
  mesuresDeLEpisode3a, quotientSansGiac, quotientEnGiac, COMBINAISONS, uniteMksaEnLatex,
  dureeDeLaChaise, RAIDEUR_DE_LA_CHAISE, MASSE_DE_LA_CHAISE, MASSE_DE_L_ASTRONAUTE,
  MASSE_AU_JOUR_28, carnetSimule, REPONSES_DU_NOMBRE, BONNE_REPONSE_DU_NOMBRE,
  COMMENTAIRES_DU_NOMBRE, REPONSES_DE_LA_CHAISE, COMMENTAIRES_DE_LA_CHAISE
} from "./donnees.js";
import { dureeLue } from "../ep3a/donnees.js";
import { pesanteurALaStation } from "./histoire.js";

describe("épisode 3b : les mesures de l'épisode 3a", () => {
  it("refait les huit mesures, avec les mêmes durées lues que l'épisode 3a", () => {
    const mesures = mesuresDeLEpisode3a();
    expect(mesures).toHaveLength(8);
    for (const m of mesures) {
      expect(m.duree.nombre).toBe(dureeLue(m.raideur, m.masse.nombre));
      expect(m.duree.origine).toBe("lue");
      expect(m.periode.origine).toBe("calculee");
      expect(m.k.origine).toBe("admise");
    }
  });

  it("donne toujours un quotient voisin de 2π, à quelques centièmes près", () => {
    for (const m of mesuresDeLEpisode3a()) {
      const c = quotientSansGiac(m);
      expect(Math.abs(c - 2 * Math.PI)).toBeLessThan(0.03);
    }
  });

  it("écrit le quotient pour Giac, avec les unités", () => {
    const m = mesuresDeLEpisode3a().find((x) => x.raideur === 4 && x.masse.nombre === 100);
    expect(quotientEnGiac(m)).toBe("mksa(0.994_s/sqrt(100_g/4_(N/m)))");
  });

  it("le carnet simulé porte un quotient par mesure", () => {
    const carnet = carnetSimule();
    expect(carnet.mesures.every((m) => m.quotient && m.quotient.origine === "calculee")).toBe(true);
  });
});

describe("épisode 3b : les unités", () => {
  it("une seule combinaison est une durée : la racine de m sur k", () => {
    const durees = COMBINAISONS.filter((c) => c.duree);
    expect(durees.map((c) => c.id)).toEqual(["racineQuotient"]);
    expect(durees[0].giac("100_g", "4_(N/m)")).toBe("sqrt(100_g/4_(N/m))");
  });

  it("chaque combinaison a un commentaire, et six combinaisons distinctes", () => {
    expect(new Set(COMBINAISONS.map((c) => c.id)).size).toBe(6);
    expect(COMBINAISONS.every((c) => c.commentaire.length > 20)).toBe(true);
  });

  it("écrit lisiblement une unité rendue par mksa", () => {
    expect(uniteMksaEnLatex("kg*s^-1.0")).toBe("\\mathrm{kg}\\cdot \\mathrm{s}^{-1}");
    expect(uniteMksaEnLatex("s^2.0")).toBe("\\mathrm{s}^{2}");
    expect(uniteMksaEnLatex("kg*m*s^-2.0")).toBe("\\mathrm{kg}\\cdot \\mathrm{m}\\cdot \\mathrm{s}^{-2}");
  });
});

describe("épisode 3b : le défi de Skylab", () => {
  // Le calcul du joueur : diviser par trois, appliquer m = (T / 2π)² k, retirer la chaise.
  function peser(duree) {
    const T = duree / 3;
    return Math.pow(T / (2 * Math.PI), 2) * RAIDEUR_DE_LA_CHAISE - MASSE_DE_LA_CHAISE;
  }

  it("le chronomètre affiche 5,69 s le premier jour et 5,62 s le vingt-huitième", () => {
    expect(dureeDeLaChaise(MASSE_DE_L_ASTRONAUTE)).toBe(5.69);
    expect(dureeDeLaChaise(MASSE_AU_JOUR_28)).toBe(5.62);
  });

  it("le calcul du joueur retrouve 72 kg puis 70 kg, au dixième près", () => {
    expect(peser(dureeDeLaChaise(MASSE_DE_L_ASTRONAUTE))).toBeCloseTo(72, 1);
    expect(peser(dureeDeLaChaise(MASSE_AU_JOUR_28))).toBeCloseTo(70, 1);
  });

  it("la période de la chaise est voisine de 2 s, comme sur Skylab", () => {
    expect(dureeDeLaChaise(MASSE_DE_L_ASTRONAUTE) / 3).toBeGreaterThan(1.8);
    expect(dureeDeLaChaise(MASSE_DE_L_ASTRONAUTE) / 3).toBeLessThan(2.1);
  });

  it("chaque réponse à une question a son commentaire", () => {
    for (const r of REPONSES_DU_NOMBRE) { expect(COMMENTAIRES_DU_NOMBRE[r.id]).toBeTruthy(); }
    for (const r of REPONSES_DE_LA_CHAISE) { expect(COMMENTAIRES_DE_LA_CHAISE[r.id]).toBeTruthy(); }
    expect(REPONSES_DU_NOMBRE.map((r) => r.id)).toContain(BONNE_REPONSE_DU_NOMBRE);
  });
});

describe("épisode 3b : la carte souvenir", () => {
  it("la pesanteur à l'altitude de Skylab vaut environ 8,6 N/kg, 88 % de celle du sol", () => {
    expect(pesanteurALaStation()).toBeCloseTo(8.6, 1);
    expect(Math.round((100 * pesanteurALaStation()) / 9.81)).toBe(88);
  });
});

// ---- Suites de la relecture du 19 novembre 2026 ----------------------------------
import { creerPerte, creerPeriodePrevue, creerMasseDeLAstronaute, creerMasseTotale,
  creerPeriodeDeLaChaise, creerDureeDeLaChaise, creerRaideurDeLaChaise, creerMasseDeLaChaise } from "./donnees.js";

describe("épisode 3b : toute valeur affichée a une origine (relecture)", () => {
  it("la période prévue est calculée à partir de la masse et de la raideur", () => {
    const m = mesuresDeLEpisode3a()[3];
    const prevue = creerPeriodePrevue(m, 0.9935);
    expect(prevue.origine).toBe("calculee");
    expect(prevue.parents).toEqual([m.masse, m.k]);
  });

  it("la masse perdue est calculée à partir des deux pesées, et l'opération de la masse totale montre ses nombres", () => {
    const k = creerRaideurDeLaChaise();
    const periode = creerPeriodeDeLaChaise(1, creerDureeDeLaChaise(1, 5.69), 1.897);
    const totale = creerMasseTotale(1, periode, k, 82.0);
    expect(totale.operation).toContain("900");
    expect(totale.operation).toContain("82{,}0");
    const a1 = creerMasseDeLAstronaute(1, totale, creerMasseDeLaChaise(), 72.0);
    const a28 = creerMasseDeLAstronaute(28, totale, creerMasseDeLaChaise(), 70.0);
    const perte = creerPerte(a1, a28, 2.0);
    expect(perte.origine).toBe("calculee");
    expect(perte.parents).toEqual([a1, a28]);
  });
});
