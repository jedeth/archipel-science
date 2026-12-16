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

  // Le dessin de la carte « Le tableau des signes » (boite8). Le 16 décembre 2026, le
  // testeur-élève y a vu une faute : la ligne « produit » n'avait pas son zéro sous 2, et les
  // signes étaient posés sous les nombres. On relit donc le dessin fabriqué, texte par texte.
  it("boite8 : dans le tableau des signes, les zéros sont sous −3 et sous 2, les signes entre les nombres", async () => {
    const { FIGURES } = await import("./figures.js");
    const textes = [...FIGURES.boite8.matchAll(/<text x="(\d+)" y="(\d+)"[^>]*>([^<]*)<\/text>/g)].map(([, x, y, mot]) => ({ x: Number(x), y: Number(y), mot }));
    // Une ligne du tableau : ce qui est écrit à cette hauteur, de gauche à droite, sans l'étiquette.
    const ligne = (y) => textes.filter((t) => t.y === y && t.x > 100).sort((a, b) => a.x - b.x);
    const nombres = ligne(66);
    expect(nombres.map((t) => t.mot)).toEqual(["−∞", "−3", "2", "+∞"]);
    const [, moinsTrois, deux] = nombres.map((t) => t.x);
    // La ligne « produit » : + 0 − 0 +, les deux zéros exactement sous −3 et sous 2.
    const produit = ligne(162);
    expect(produit.map((t) => t.mot)).toEqual(["+", "0", "−", "0", "+"]);
    expect(produit.filter((t) => t.mot === "0").map((t) => t.x)).toEqual([moinsTrois, deux]);
    // Chaque facteur : un seul zéro, sous sa valeur ; et aucun signe sous un nombre.
    expect(ligne(98).filter((t) => t.mot === "0").map((t) => t.x)).toEqual([moinsTrois]);
    expect(ligne(130).filter((t) => t.mot === "0").map((t) => t.x)).toEqual([deux]);
    for (const y of [98, 130, 162]) {
      for (const t of ligne(y)) expect(nombres.some((n) => n.x === t.x), `« ${t.mot} » en x = ${t.x}`).toBe(t.mot === "0");
    }
    // La règle des signes, colonne par colonne : le produit a le signe du produit des facteurs.
    const signe = (y, x) => ligne(y).find((t) => t.x === x)?.mot;
    for (const t of produit.filter((p) => p.mot !== "0")) {
      const attendu = signe(98, t.x) === signe(130, t.x) ? "+" : "−";
      expect(t.mot, `colonne x = ${t.x}`).toBe(attendu);
    }
  });
});
