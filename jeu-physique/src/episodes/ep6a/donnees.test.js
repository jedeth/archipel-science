/*
  TESTS DE L'ÉPISODE 6a
  =====================
  Le monde donne les durées annoncées ; la masse et un petit écart ne changent rien ;
  T² est proportionnel à L ; g mesurée retrouve 9,81 ; le défi de Richer.
*/
import { describe, it, expect } from "vitest";
import { dureeLue, LONGUEURS, ECART_DE_BASE, ECART_REFAIT, SECONDES_PAR_JOUR, RETARD, COMMENTAIRES_DE_LA_CAUSE, REPONSES_DE_LA_CAUSE } from "./donnees.js";
import { carnetSimule } from "./carnet.js";

describe("épisode 6a : le monde du pendule", () => {
  it("cinq allers-retours : 5,02 ; 7,09 ; 8,69 ; 10,03 s pour 25, 50, 75 cm et 1 m", () => {
    expect(LONGUEURS.map((L) => dureeLue(L, ECART_DE_BASE))).toEqual([5.02, 7.09, 8.69, 10.03]);
  });

  it("un écart de 8° au lieu de 5° ne change pas la lecture sur le fil de 25 cm", () => {
    expect(dureeLue(25, ECART_REFAIT)).toBe(dureeLue(25, ECART_DE_BASE));
  });

  it("T² est proportionnel à L : T²/L vaut 4π²/g à un centième près", () => {
    for (const L of LONGUEURS) {
      const T = dureeLue(L, ECART_DE_BASE) / 5;
      expect((T * T) / (L / 100)).toBeCloseTo((4 * Math.PI * Math.PI) / 9.81, 1);
    }
  });

  it("g mesurée avec le fil de 1 m : 9,81 N/kg", () => {
    const T = dureeLue(100, ECART_DE_BASE) / 5;
    expect((4 * Math.PI * Math.PI * 1) / (T * T)).toBeCloseTo(9.81, 2);
  });

  it("le défi de Richer : 0,17 % de période en plus, 0,34 % de pesanteur en moins", () => {
    expect((RETARD / SECONDES_PAR_JOUR) * 100).toBeCloseTo(0.171, 3);
    expect((1 - Math.pow((SECONDES_PAR_JOUR - RETARD) / SECONDES_PAR_JOUR, 2)) * 100).toBeCloseTo(0.342, 2);
  });

  it("chaque cause a son commentaire ; le carnet simulé a les quatre longueurs", () => {
    for (const r of REPONSES_DE_LA_CAUSE) { expect(COMMENTAIRES_DE_LA_CAUSE[r.id]).toBeTruthy(); }
    expect(carnetSimule().mesures.map((m) => m.longueur.nombre)).toEqual([25, 50, 75, 100]);
  });
});
