/*
  TESTS DE L'ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR »
  ==================================================
  Giac ne tourne pas dans les tests (il vit dans le navigateur). On vérifie donc ici :
    - que les expressions envoyées à Giac contiennent bien les nombres du verre ;
    - que les mêmes calculs, refaits en JavaScript par lib/pression.js, donnent les nombres
      écrits dans les textes (38,5 cm², 39,8 kg, 385 g, cent fois) ;
    - que chaque pari a sa relecture, et chaque source sa date.
  Le script essais/jouer_air1.py vérifie, lui, la réponse de Giac dans un vrai navigateur.
*/
import { describe, it, expect } from "vitest";
import { aireDuDisque, pousseeDeLAirEnKilos, masseDEauDuVerreDroit } from "../../lib/pression.js";
import {
  DIAMETRE_DU_VERRE, HAUTEUR_DU_VERRE,
  EXPRESSION_DE_L_OUVERTURE, EXPRESSION_DE_LA_POUSSEE, EXPRESSION_DE_L_EAU, creerValeursDeLaPesee,
  REPONSES_DU_PARI, RELECTURE_DU_PARI, REPONSES_DU_TROU, RELECTURE_DU_TROU,
  REPONSES_DE_LA_PESEE, RELECTURE_DE_LA_PESEE, REPONSES_DE_LA_PORTE,
  ADMIS_DU_VERRE, ADMIS_DU_TROU, ADMIS_DE_LA_PESEE
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES } from "./histoire.js";

// Les trois nombres que Giac doit rendre, refaits ici en JavaScript.
const OUVERTURE = aireDuDisque(DIAMETRE_DU_VERRE);                          // cm²
const POUSSEE = pousseeDeLAirEnKilos(OUVERTURE);                            // kg
const EAU = masseDEauDuVerreDroit(DIAMETRE_DU_VERRE, HAUTEUR_DU_VERRE);     // g

describe("air1 : les nombres de la pesée", () => {
  it("les expressions de Giac portent les nombres du verre et leurs unités", () => {
    expect(EXPRESSION_DE_L_OUVERTURE).toBe("pi*(3.5_cm)^2");
    expect(EXPRESSION_DE_LA_POUSSEE).toBe("101325_Pa*pi*(3.5_cm)^2/(9.80665_(N/kg))");
    expect(EXPRESSION_DE_L_EAU).toBe("pi*(3.5_cm)^2*10_cm*1_(g/cm^3)");
  });
  it("l'ouverture couvre 38,5 cm², l'air pousse comme 39,8 kg, l'eau pèse 385 g", () => {
    expect(OUVERTURE).toBeCloseTo(38.48, 2);
    expect(POUSSEE).toBeCloseTo(39.76, 2);
    expect(EAU).toBeCloseTo(384.8, 1);
  });
  it("le pari « un enfant, 40 kg » est le plus proche de la poussée", () => {
    const masses = { pomme: 0.15, bouteille: 1.5, enfant: 40 };
    const ecarts = REPONSES_DE_LA_PESEE.map((r) => ({ id: r.id, ecart: Math.abs(masses[r.id] - POUSSEE) }));
    ecarts.sort((a, b) => a.ecart - b.ecart);
    expect(ecarts[0].id).toBe("enfant");
  });
  it("les valeurs de la pesée connaissent leurs parents, et le rapport vaut cent trois", () => {
    const v = creerValeursDeLaPesee({ ouverture: OUVERTURE, poussee: POUSSEE, eau: EAU });
    expect(v.ouverture.origine).toBe("calculee");
    expect(v.ouverture.parents.map((p) => p.symbole)).toEqual(["d"]);
    expect(v.poussee.parents.map((p) => p.symbole)).toEqual(["P", "S", "g"]);
    expect(v.eau.parents.map((p) => p.symbole)).toEqual(["S", "h", "\\rho"]);
    expect(v.rapport.nombre).toBeCloseTo(103.3, 1);
    expect(v.rapport.parents).toEqual([v.poussee, v.eau]);
  });
});

describe("air1 : les textes", () => {
  it("chaque pari est relu", () => {
    for (const r of REPONSES_DU_PARI) { expect(RELECTURE_DU_PARI[r.id]).toBeTruthy(); }
    for (const r of REPONSES_DU_TROU) { expect(RELECTURE_DU_TROU[r.id]).toBeTruthy(); }
    for (const r of REPONSES_DE_LA_PESEE) { expect(RELECTURE_DE_LA_PESEE[r.id]).toBeTruthy(); }
    expect(REPONSES_DE_LA_PORTE).toHaveLength(3);
  });
  it("chaque scène dit ce qu'elle admet", () => {
    for (const liste of [ADMIS_DU_VERRE, ADMIS_DU_TROU, ADMIS_DE_LA_PESEE]) {
      expect(liste.length).toBeGreaterThan(0);
    }
  });
  it("« dix tonnes sur un mètre carré » est vrai : 10 332 kg", () => {
    // Un mètre carré, c'est 10 000 cm².
    expect(pousseeDeLAirEnKilos(10000)).toBeCloseTo(10332.3, 1);
    expect(VRAI_OU_LEGENDE.explication).toContain("10 332 kg");
    for (const avis of ["vrai", "presque", "legende"]) { expect(VRAI_OU_LEGENDE.commentaires[avis]).toBeTruthy(); }
  });
  it("chaque mot a son origine, chaque source sa date", () => {
    expect(PASTILLES.map((p) => p.terme)).toEqual(["atmosphère", "pression"]);
    for (const s of SOURCES) {
      expect(s.affirmation).toBeTruthy();
      expect(s.source).toBeTruthy();
      expect(s.consulteLe).toBe("1er décembre 2026");
    }
  });
});
