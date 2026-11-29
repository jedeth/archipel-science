// Les essais de dragon.js : le nid de l'île « Les parenthèses » et ses six stades.
import { describe, it, expect } from "vitest";
import { NOMS_DES_STADES, dessinerLeNid, dessinerLeNidSurLaCarte, decrireLeDragon, LARGEUR_DU_NID_SUR_LA_CARTE } from "./dragon.js";
import { DERNIER_STADE } from "../lib/hote.js";

describe("les six stades du dragon", () => {
  it("il y a autant de noms que de stades lus chez l'hôte", () => {
    expect(NOMS_DES_STADES.length).toBe(DERNIER_STADE + 1);
    expect(NOMS_DES_STADES[0]).toBe("œuf");
    expect(NOMS_DES_STADES[5]).toBe("dragon accompli");
  });

  it("chaque stade a son dessin, différent des autres", () => {
    const dessins = NOMS_DES_STADES.map((_, stade) => dessinerLeNid(stade));
    expect(new Set(dessins).size).toBe(6);
  });

  it("aucun dessin ne contient de valeur manquante, de classe ni de balise ouverte", () => {
    for (let stade = 0; stade <= DERNIER_STADE; stade++) {
      for (const dessin of [dessinerLeNid(stade), dessinerLeNidSurLaCarte(stade)]) {
        expect(dessin, "stade " + stade).not.toMatch(/NaN|undefined|null|class=/);
        // Autant de groupes ouverts que de groupes fermés.
        expect(dessin.split("<g ").length, "stade " + stade).toBe(dessin.split("</g>").length);
        // Le texte ne contient que des formes : ni script, ni lien, ni texte.
        expect(dessin).not.toMatch(/<(script|a|text|foreignObject|image|use)\b/i);
      }
    }
  });

  it("le nid est toujours là, et son bord avant passe devant le dragon", () => {
    for (let stade = 0; stade <= DERNIER_STADE; stade++) {
      const dessin = dessinerLeNid(stade);
      const fond = dessin.indexOf('fill="#5e3d22"');
      const bord = dessin.indexOf('fill="#a5713d"');
      const corps = dessin.indexOf('fill="#3aa36b"');
      expect(fond, "stade " + stade).toBeGreaterThan(-1);
      expect(corps).toBeGreaterThan(fond);
      expect(bord).toBeGreaterThan(corps);
    }
  });

  it("le dragon gagne ses ailes au stade 3, sa flamme et sa lueur au stade 5", () => {
    const aile = "M46 62 Q22 40 26 72";
    expect(dessinerLeNid(2)).not.toContain(aile);
    expect(dessinerLeNid(3)).toContain(aile);
    expect(dessinerLeNid(4)).not.toContain('opacity=".45"');
    expect(dessinerLeNid(5)).toContain('opacity=".45"');
    // La lueur est la première forme : elle passe derrière le nid.
    expect(dessinerLeNid(5).startsWith('<ellipse cx="60" cy="70" rx="46" ry="40"')).toBe(true);
  });

  it("un stade qui n'en est pas un est ramené entre l'œuf et le dragon accompli", () => {
    expect(dessinerLeNid(-3)).toBe(dessinerLeNid(0));
    expect(dessinerLeNid(99)).toBe(dessinerLeNid(5));
    expect(dessinerLeNid("trois")).toBe(dessinerLeNid(0));
    expect(dessinerLeNid(undefined)).toBe(dessinerLeNid(0));
    expect(dessinerLeNid(2.9)).toBe(dessinerLeNid(2));
  });

  it("sur la carte, le nid est le même dessin, ramené à sa petite taille", () => {
    const petit = dessinerLeNidSurLaCarte(3);
    expect(petit.startsWith(`<g transform="scale(${Math.round(LARGEUR_DU_NID_SUR_LA_CARTE / 120 * 1000) / 1000}) translate(-60 -104)">`)).toBe(true);
    expect(petit).toContain("M46 62 Q22 40 26 72");
    // Les contours y sont plus épais, pour rester visibles une fois réduits.
    expect(petit).not.toContain('stroke-width="2"');
  });
});

describe("la description du dragon", () => {
  it("dit le nom et le stade", () => {
    expect(decrireLeDragon(3, "Braise")).toBe("Braise, jeune dragon");
  });

  it("sans nom, parle de « ton dragon »", () => {
    expect(decrireLeDragon(0, null)).toBe("Ton dragon, œuf");
    expect(decrireLeDragon(77, null)).toBe("Ton dragon, dragon accompli");
  });
});
