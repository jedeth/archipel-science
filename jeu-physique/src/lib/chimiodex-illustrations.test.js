/*
  Vérifie les 49 dessins des cartes (chimiodex-illustrations.js).
  Les dessins sont posés tels quels dans la page : ces tests garantissent qu'aucun ne
  contient autre chose qu'un dessin.
*/
import { describe, it, expect } from "vitest";
import { CARTES } from "./chimiodex.js";
import { CARTES_ILLUSTREES, preparerLeDessin, dessinDe } from "./chimiodex-illustrations.js";

describe("préparer un dessin", () => {
  const brut = '<!-- hydrogene-0 -->\n<svg viewBox="0 0 10 10"><defs><radialGradient id="g1"></radialGradient><path id="p"/></defs>'
    + '<circle fill="url(#g1)"/><use href="#p"/><use xlink:href="#p"/></svg>\n';
  const pret = preparerLeDessin(brut, "hydrogene-0");

  it("retire le commentaire d'en-tête", () => {
    expect(pret.startsWith("<svg")).toBe(true);
    expect(pret).not.toContain("<!--");
  });
  it("donne à chaque nom interne le préfixe de la carte, partout où il sert", () => {
    expect(pret).toContain('id="hydrogene-0-g1"');
    expect(pret).toContain("url(#hydrogene-0-g1)");
    expect(pret).toContain('<use href="#hydrogene-0-p"/>');
    expect(pret).toContain('xlink:href="#hydrogene-0-p"');
  });
  it("deux cartes ne partagent plus aucun nom", () => {
    expect(preparerLeDessin(brut, "oxygene-0")).not.toContain("hydrogene-0");
  });
});

describe("les 49 dessins", () => {
  it("chaque carte a son dessin, et aucun dessin n'est orphelin", () => {
    expect(CARTES_ILLUSTREES).toEqual(CARTES.map((carte) => carte.id).sort());
  });

  it("aucun ne contient autre chose qu'un dessin", async () => {
    for (const carte of CARTES) {
      const svg = await dessinDe(carte.id);
      expect(svg.startsWith("<svg"), carte.id).toBe(true);
      expect(svg.trimEnd().endsWith("</svg>"), carte.id).toBe(true);
      // Ni programme, ni page dans le dessin, ni feuille de style qui déborderait sur le jeu.
      expect(svg, carte.id).not.toMatch(/<\s*(script|foreignobject|iframe|object|embed|style|link|image|a)[\s>]/i);
      // Aucun geste branché sur un programme : onclick=, onload=…
      expect(svg, carte.id).not.toMatch(/\son[a-z]+\s*=/i);
      expect(svg, carte.id).not.toMatch(/javascript:/i);
      // Aucune adresse extérieure. La seule tolérée est le nom de la norme SVG elle-même.
      const adresses = (svg.match(/(https?:)?\/\/[^\s"')]+/g) ?? []).filter((a) => !a.startsWith("http://www.w3.org/"));
      expect(adresses, carte.id).toEqual([]);
      // Les renvois ne visent que des noms internes au dessin.
      for (const [, cible] of svg.matchAll(/href="([^"]*)"/g)) {
        expect(cible.startsWith("#" + carte.id + "-"), carte.id + " " + cible).toBe(true);
      }
    }
  });

  it("chaque renvoi interne trouve sa cible", async () => {
    for (const carte of CARTES) {
      const svg = await dessinDe(carte.id);
      const noms = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
      for (const [, nom] of svg.matchAll(/url\(#([^)]+)\)/g)) { expect(noms.has(nom), carte.id + " " + nom).toBe(true); }
      for (const [, nom] of svg.matchAll(/href="#([^"]+)"/g)) { expect(noms.has(nom), carte.id + " " + nom).toBe(true); }
    }
  });

  it("une carte inconnue rend un dessin vide, sans erreur", async () => {
    expect(await dessinDe("carte-inconnue")).toBe("");
  });
});
