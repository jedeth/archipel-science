/*
  TESTS DU RESSORT COUCHÉ ET DE SES DEUX ÉNERGIES (épisodes 5a et 5b)
  ===================================================================
  Ce que ces tests protègent : les deux jauges s'échangent et leur somme ne bouge pas ;
  amplitude double, total quadruple ; les nombres annoncés dans le scénario.
*/
import { describe, it, expect } from "vitest";
import {
  periode, ecartALInstant, vitesseALInstant, energieDuRessort, energieDuMouvement,
  jaugesALInstant, forceDuRessort, calerAuDemiCentimetre
} from "./energie.js";

describe("le ressort couché", () => {
  it("le même aller-retour qu'aux épisodes 2 à 4 : 0,9935 s", () => {
    expect(periode()).toBeCloseTo(0.9935, 4);
  });

  it("lâchée à 4 cm, la masse passe à la position de repos à 25,30 cm/s", () => {
    const quart = periode() / 4;
    expect(ecartALInstant(4, quart)).toBeCloseTo(0, 10);
    expect(Math.abs(vitesseALInstant(4, quart))).toBeCloseTo(25.30, 2);
  });
});

describe("les énergies", () => {
  it("à 4 cm, le ressort contient 3,2 mJ ; à 8 cm, 12,8 mJ", () => {
    expect(energieDuRessort(4)).toBeCloseTo(3.2, 10);
    expect(energieDuRessort(8)).toBeCloseTo(12.8, 10);
  });

  it("au passage, l'énergie du mouvement vaut celle du ressort à l'extrémité", () => {
    expect(energieDuMouvement(vitesseALInstant(4, periode() / 4))).toBeCloseTo(3.2, 8);
  });

  it("les deux jauges s'échangent, leur somme reste 16 carreaux à 4 cm, 64 à 8 cm", () => {
    for (const t of [0, 0.1, 0.2, 0.37, 0.5, 0.81]) {
      expect(jaugesALInstant(4, t).total).toBeCloseTo(16, 8);
      expect(jaugesALInstant(8, t).total).toBeCloseTo(64, 8);
    }
    expect(jaugesALInstant(4, 0).mouvement).toBeCloseTo(0, 8);
    expect(jaugesALInstant(4, periode() / 4).ressort).toBeCloseTo(0, 8);
  });

  it("à mi-chemin (2 cm), le ressort n'a qu'un quart du total", () => {
    expect(energieDuRessort(2) / energieDuRessort(4)).toBeCloseTo(0.25, 10);
  });

  it("la force sur le doigt à 4 cm : 0,16 N ; le triangle sous la droite vaut ½ × x × k x", () => {
    expect(forceDuRessort(4)).toBeCloseTo(0.16, 10);
    expect(0.5 * 0.04 * forceDuRessort(4) * 1000).toBeCloseTo(energieDuRessort(4), 10);
  });

  it("cale le geste du doigt au demi-centimètre", () => {
    expect(calerAuDemiCentimetre(3.8, 0, 8)).toBe(4);
    expect(calerAuDemiCentimetre(9.2, 0, 8)).toBe(8);
  });
});
