/*
  TESTS DE L'ÉPISODE 6b
  =====================
  La bille remonte jusqu'à la ligne CD quel que soit le clou ; le clou trop bas est reconnu ;
  les nombres du défi.
*/
import { describe, it, expect } from "vitest";
import { preparerMouvement, clouTropBas, angleDuLacher, hauteurPour, LONGUEUR, HAUTEUR_CD, CLOUS, CLOU_TROP_BAS, HAUTEUR_TROP_BAS, PESANTEUR } from "./donnees.js";

describe("épisode 6b : le clou de Galilée", () => {
  it("lâchée de la ligne CD, la bille y remonte de l'autre côté, avec ou sans clou", () => {
    for (const clou of [null, ...CLOUS]) {
      const m = preparerMouvement(LONGUEUR, clou, HAUTEUR_CD);
      let plusHaut = 0;
      for (let t = 0; t < m.cycle; t += m.cycle / 2000) {
        const a = m.a(t);
        if (a < 0) { plusHaut = Math.max(plusHaut, m.hauteur(a)); }
      }
      expect(plusHaut).toBeCloseTo(HAUTEUR_CD, 0);
    }
  });

  it("le mouvement est continu au passage du point bas et au retour", () => {
    const m = preparerMouvement(LONGUEUR, 20, HAUTEUR_CD);
    let precedent = m.a(0);
    for (let t = 0; t < 2 * m.cycle; t += 0.001) {
      const a = m.a(t);
      expect(Math.abs(a - precedent)).toBeLessThan(1);
      precedent = a;
    }
  });

  it("l'angle de lâcher redonne la hauteur", () => {
    expect(hauteurPour(LONGUEUR, angleDuLacher(LONGUEUR, HAUTEUR_CD))).toBeCloseTo(HAUTEUR_CD, 6);
  });

  it("le clou trop bas : à 40 cm avec la ligne à 27 cm, oui ; les clous de la scène, non, et leur fil reste tendu", () => {
    for (const c of CLOUS) { expect(HAUTEUR_CD).toBeLessThanOrEqual(LONGUEUR - c); }
    expect(clouTropBas(LONGUEUR, CLOU_TROP_BAS, HAUTEUR_TROP_BAS)).toBe(true);
    for (const c of CLOUS) { expect(clouTropBas(LONGUEUR, c, HAUTEUR_CD)).toBe(false); }
  });

  it("le défi : 20 cm donnent 1,98 m/s ; la balançoire de 2,5 m à 45°, 3,8 m/s", () => {
    expect(Math.sqrt(2 * PESANTEUR * 0.2)).toBeCloseTo(1.98, 2);
    expect(Math.sqrt(2 * PESANTEUR * 2.5 * (1 - Math.cos(Math.PI / 4)))).toBeCloseTo(3.79, 2);
  });
});
