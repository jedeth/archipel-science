/*
  Les essais des démarches des gabarits de vecteurs (tranche E3, 11 décembre 2026) : ce que la
  chasse à l'erreur de « Ma séance » montre. Chaque démarche doit valoir ce qu'elle prétend :
  la juste, la bonne réponse ; chaque fausse, la valeur de l'erreur qu'elle illustre. Vérifié sur
  cent exercices de chacun des neuf gabarits de la séance.
*/
import { describe, it, expect } from "vitest";
import { GABARIT_VECTEUR } from "./vecteurs.js";
import { fabriquerItem, texteDe } from "./gabarits.js";
import { latexDUneDemarche, valeurDUneDemarche } from "./demarches.js";
import { COMPETENCES_DE_LA_SEANCE } from "../seance/seance.js";

describe("les démarches des neuf gabarits de la séance", () => {
  for (const id of COMPETENCES_DE_LA_SEANCE) {
    it(`${id} : la juste vaut l'attendu, chaque fausse vaut son erreur, sur cent exercices`, () => {
      const g = GABARIT_VECTEUR[id];
      expect(typeof g.demarches).toBe("function");
      for (let i = 1; i <= 100; i++) {
        const item = fabriquerItem(g, i * 7919, "saisie");
        const d = g.demarches(item.coefficients);
        // La juste : sa valeur est l'attendu, et elle dit sa règle.
        expect(texteDe(valeurDUneDemarche(d.juste.expression)), `${id} ${i} juste`).toBe(texteDe(item.attendu));
        expect(d.juste.pourquoi).toMatch(/\S/);
        // Une démarche par erreur du gabarit, ni plus ni moins (même celles que fabriquerItem
        // retire d'un exercice où elles redonnent la bonne réponse), chacune à sa valeur.
        const erreurs = g.construire(item.coefficients).erreurs;
        expect(Object.keys(d).filter((k) => k !== "juste").sort()).toEqual(erreurs.map((e) => e.code).sort());
        for (const e of erreurs) {
          expect(texteDe(valeurDUneDemarche(d[e.code].expression)), `${id} ${i} ${e.code}`).toBe(texteDe(e.valeur));
          expect(d[e.code].nom).toMatch(/\S/);
        }
        // Chaque démarche s'écrit (aucune opération inconnue, aucun nombre à virgule).
        for (const demarche of Object.values(d)) expect(latexDUneDemarche(demarche.expression)).toMatch(/\S/);
      }
    });
  }

  it("les phrases sous les calculs écrivent un nombre négatif avec le signe moins (−2), jamais le trait d'union (-2)", () => {
    // Relecture d'E3 (M5) : le produit disait « -2 ajouté au lieu d'être multiplié. ».
    for (const id of COMPETENCES_DE_LA_SEANCE) {
      const g = GABARIT_VECTEUR[id];
      for (let i = 1; i <= 100; i++) {
        const d = g.demarches(fabriquerItem(g, i * 7919, "saisie").coefficients);
        for (const [code, demarche] of Object.entries(d)) {
          expect(demarche.pourquoi ?? demarche.nom, `${id} ${i} ${code}`).not.toMatch(/-\d/);
        }
      }
    }
  });

  it("l'exemple de la conception (§ 4) : AB avec A(5 ; 1) et B(2 ; −3)", () => {
    const d = GABARIT_VECTEUR["vec-coordonnees"].demarches({ A: { x: 5, y: 1 }, B: { x: 2, y: -3 } });
    expect(latexDUneDemarche(d.juste.expression)).toBe("\\left(2 - 5\\ ;\\ -3 - 1\\right)");
    expect(latexDUneDemarche(d.SIGNE.expression)).toBe("\\left(5 - 2\\ ;\\ 1 - (-3)\\right)");
    expect(latexDUneDemarche(d.ECHANGE.expression)).toBe("\\left(-3 - 1\\ ;\\ 2 - 5\\right)");
    expect(latexDUneDemarche(d.SOMME.expression)).toBe("\\left(5 + 2\\ ;\\ 1 + (-3)\\right)");
  });

  it("le milieu, le centre de gravité et la distance s'écrivent en fraction et en racine", () => {
    const A = { x: -1, y: 2 }, B = { x: 4, y: -3 }, C = { x: 0, y: 5 };
    expect(latexDUneDemarche(GABARIT_VECTEUR["vec-milieu"].demarches({ A, B }).juste.expression)).toBe("\\left(\\frac{-1 + 4}{2}\\ ;\\ \\frac{2 + (-3)}{2}\\right)");
    expect(latexDUneDemarche(GABARIT_VECTEUR["vec-gravite"].demarches({ A, B, C }).juste.expression)).toBe("\\left(\\frac{-1 + 4 + 0}{3}\\ ;\\ \\frac{2 + (-3) + 5}{3}\\right)");
    expect(latexDUneDemarche(GABARIT_VECTEUR["vec-distance"].demarches({ A, B }).juste.expression)).toBe("\\sqrt{(4 - (-1))^{2} + (-3 - 2)^{2}}");
  });

  it("les trois gabarits qui ne se répondent pas par des nombres n'en ont pas (hors de E3)", () => {
    for (const id of ["vec-egaux", "vec-colineaires", "vec-alignes"]) expect(GABARIT_VECTEUR[id].demarches).toBeUndefined();
  });
});
