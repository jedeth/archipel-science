/*
  TESTS DE L'ÉPISODE 5a
  =====================
  La déclaration du concepteur tient ses promesses : l'amplitude se lit sur la règle,
  chaque réponse a sa conséquence, les nombres de la scène de l'effort sont justes.
*/
import { describe, it, expect } from "vitest";
import {
  creerAmplitude, POSITION_DE_REPOS_SUR_LA_REGLE, PREMIERE_AMPLITUDE, SECONDE_AMPLITUDE,
  REPONSES_DU_PARI, RETOURS_DU_PARI, FORMULES_DE_L_AIRE, MILLIJOULES_PAR_CARREAU, ECART_MAX
} from "./donnees.js";
import { energieDuRessort } from "../../lib/energie.js";

describe("épisode 5a", () => {
  it("l'amplitude est calculée à partir de deux lectures sur la règle", () => {
    const A = creerAmplitude(POSITION_DE_REPOS_SUR_LA_REGLE + 4);
    expect(A.nombre).toBe(4);
    expect(A.origine).toBe("calculee");
    expect(A.parents.map((p) => p.origine)).toEqual(["lue", "lue"]);
  });

  it("les deux amplitudes tiennent sur la règle dessinée", () => {
    expect(SECONDE_AMPLITUDE).toBeLessThanOrEqual(ECART_MAX);
    expect(SECONDE_AMPLITUDE).toBe(2 * PREMIERE_AMPLITUDE);
  });

  it("16 carreaux à 4 cm, 64 à 8 cm : un carreau vaut 0,2 mJ", () => {
    expect(energieDuRessort(4) / MILLIJOULES_PAR_CARREAU).toBeCloseTo(16, 10);
    expect(energieDuRessort(8) / MILLIJOULES_PAR_CARREAU).toBeCloseTo(64, 10);
  });

  it("chaque pari a sa conséquence, et une seule formule de l'aire est la bonne", () => {
    for (const r of REPONSES_DU_PARI) { expect(RETOURS_DU_PARI[r.id]).toBeTruthy(); }
    expect(FORMULES_DE_L_AIRE.filter((f) => f.bonne).map((f) => f.id)).toEqual(["triangle"]);
  });
});
