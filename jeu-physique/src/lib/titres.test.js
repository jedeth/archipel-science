// Les essais des titres du jeu, tels que l'appli de la famille les lit (titres.js).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { titresDuJeu, texteDesTitres } from "./titres.js";
import { EPISODE } from "../carte/episodes.js";
import { CARTES } from "./chimiodex.js";
import { TITRES_DU_JEU } from "../../../commun/titres-du-jeu.js";

// Le fichier que l'outil écrit, à la racine du dépôt.
const FICHIER = fileURLToPath(new URL("../../../commun/titres-du-jeu.js", import.meta.url));

describe("les titres du jeu", () => {
  it("titresDuJeu : le titre de chaque étape et le nom de chaque carte, dans l'ordre du jeu", () => {
    const episodes = {
      ep1: { id: "ep1", titre: "Le message codé", resume: "Londres, 1676." },
      air1: { id: "air1", titre: "Le verre retourné", resume: "Un verre, une feuille." },
    };
    const cartes = [{ id: "mol-h2o", nom: "EAU", formule_affichee: "H₂O" }, { id: "mol-co2", nom: "DIOXYDE DE CARBONE" }];
    expect(titresDuJeu(episodes, cartes)).toEqual({
      etapes: { ep1: "Le message codé", air1: "Le verre retourné" },
      cartes: { "mol-h2o": "EAU", "mol-co2": "DIOXYDE DE CARBONE" },
    });
    // Rien d'autre ne sort du jeu : ni résumé, ni formule.
    expect(JSON.stringify(titresDuJeu(episodes, cartes))).not.toContain("Londres");
  });

  it("titresDuJeu : une étape ou une carte sans titre n'entre pas dans la liste", () => {
    const titres = titresDuJeu({ a: { titre: "Un titre" }, b: { titre: "" }, c: {} }, [{ id: "x" }, { id: "y", nom: "Y" }]);
    expect(titres).toEqual({ etapes: { a: "Un titre" }, cartes: { y: "Y" } });
  });

  it("texteDesTitres : un module JavaScript que l'on peut relire, toujours écrit de la même façon", () => {
    const titres = { etapes: { ep1: "Le message codé" }, cartes: { "mol-h2o": "EAU" } };
    const texte = texteDesTitres(titres);
    expect(texte).toContain("export const TITRES_DU_JEU = ");
    expect(texte).toContain("npm run titres");
    expect(texte.endsWith(";\n")).toBe(true);
    // Ce qui suit le signe égal se relit comme les titres donnés.
    const donnees = texte.slice(texte.indexOf("= ") + 2, -2);
    expect(JSON.parse(donnees)).toEqual(titres);
    expect(texteDesTitres(titres)).toBe(texte);
  });

  it("le jeu connaît le titre de ses étapes et le nom de ses cartes", () => {
    const titres = titresDuJeu(EPISODE, CARTES);
    expect(titres.etapes.ep1).toBe("Le message codé");
    expect(titres.etapes.air1).toBe(EPISODE.air1.titre);
    expect(titres.cartes["mol-h2o"]).toBe("EAU");
    expect(Object.keys(titres.etapes).length).toBe(Object.keys(EPISODE).length);
    expect(Object.keys(titres.cartes).length).toBe(CARTES.length);
  });

  // LE GARDE-FOU. L'appli de la famille ne lit pas le jeu : elle lit commun/titres-du-jeu.js,
  // un fichier écrit par « npm run titres ». Si une étape change de titre, ou qu'une île
  // arrive, ce test échoue tant que l'outil n'a pas été relancé.
  it("commun/titres-du-jeu.js est à jour (sinon : « npm run titres », depuis jeu-physique)", () => {
    const attendu = texteDesTitres(titresDuJeu(EPISODE, CARTES));
    expect(readFileSync(FICHIER, "utf8")).toBe(attendu);
    expect(TITRES_DU_JEU).toEqual(titresDuJeu(EPISODE, CARTES));
  });
});
