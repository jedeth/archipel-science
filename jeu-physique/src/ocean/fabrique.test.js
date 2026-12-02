// Les trois fichiers fabriqués sont-ils à jour ? On refait le travail de la fabrique en
// mémoire, et on compare avec ce qui est enregistré. Si ce test échoue : relancer
//     node outils/ocean/fabriquer.mjs
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fabriquer } from "../../outils/ocean/fabriquer.mjs";

describe("la fabrique de l'océan", () => {
  const fabriques = fabriquer();
  for (const nom of ["catalogue.js", "cartes.js", "figures.js"]) {
    it("a écrit " + nom + " tel qu'elle l'écrirait aujourd'hui", () => {
      const enregistre = readFileSync(new URL("./" + nom, import.meta.url), "utf8");
      // On compare l'égalité, sans demander à vitest d'afficher 240 000 caractères d'écart.
      expect(enregistre === fabriques[nom], nom + " n'est plus à jour").toBe(true);
    });
  }
});
