// Les essais des titres du jeu, tels que l'appli de la famille les lit (titres.js).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { titresDuJeu, texteDesTitres, seanceDuJeu } from "./titres.js";
import { COMPETENCES_DE_LA_SEANCE } from "../seance/seance.js";
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { TOUTES_LES_COMPETENCES, GABARIT_DE_LA_SEANCE, programmeDuGabarit } from "../seance/programmes.js";
import { faconsAdmises } from "../seance/modes.js";
import { fabriquerItem } from "../olympiade/gabarits.js";
import { EPISODE, LIGNES } from "../carte/episodes.js";
import { CARTES } from "./chimiodex.js";
import { CARTES as CARTES_DE_L_OCEAN } from "../ocean/cartes.js";
import { ETAPES_DES_PARENTHESES } from "../carte/parentheses.js";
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
      seance: {},
      revisables: [],
      parentheses: [],
      iles: {},
    });
    // Rien d'autre ne sort du jeu : ni résumé, ni formule.
    expect(JSON.stringify(titresDuJeu(episodes, cartes))).not.toContain("Londres");
  });

  it("titresDuJeu : une étape ou une carte sans titre n'entre pas dans la liste", () => {
    const titres = titresDuJeu({ a: { titre: "Un titre" }, b: { titre: "" }, c: {} }, [{ id: "x" }, { id: "y", nom: "Y" }]);
    expect(titres).toEqual({ etapes: { a: "Un titre" }, cartes: { y: "Y" }, seance: {}, revisables: [], parentheses: [], iles: {} });
  });

  it("titresDuJeu : « revisables », les étapes qui ont une carte de l'océan, et rien d'autre de la carte (A3)", () => {
    const titres = titresDuJeu({}, [], {}, [{ etape: "boite1", titre: "La machine à nombres", regle: "secret" }, { etape: "boite2" }, { titre: "sans étape" }]);
    expect(titres.revisables).toEqual(["boite1", "boite2"]);
    expect(JSON.stringify(titres)).not.toContain("secret");
    // Dans le jeu : une entrée par carte de l'océan, et chacune est une étape connue.
    const duJeu = titresDuJeu(EPISODE, CARTES, {}, CARTES_DE_L_OCEAN);
    expect(duJeu.revisables.length).toBe(CARTES_DE_L_OCEAN.length);
    expect(duJeu.revisables).toContain("boite1");
    for (const etape of duJeu.revisables) expect(duJeu.etapes[etape], etape).toMatch(/\S/);
  });

  it("titresDuJeu : « parentheses », les onze compétences de l'île, une par carte (16/12/2026)", () => {
    expect(titresDuJeu({}, [], {}, [], [{ id: "p1", geste: "DIST" }, { id: "p2", geste: "SIGNE" }, { id: "p3" }]).parentheses).toEqual(["DIST", "SIGNE"]);
    const duJeu = titresDuJeu(EPISODE, CARTES, {}, [], ETAPES_DES_PARENTHESES);
    expect(duJeu.parentheses.length).toBe(11);
    expect(duJeu.parentheses).toContain("IR_CARRE_PLUS");
  });

  it("titresDuJeu : « iles », le nom de chaque île et ses étapes dans l'ordre du sentier (19/12/2026, V2-F)", () => {
    const lignes = [{ cle: "parts", nom: "Les parts", couleur: "#fff", episodes: [{ id: "parts1", titre: "A", resume: "secret" }, { id: "parts2" }] }, { cle: "", nom: "sans clé", episodes: [] }];
    const titres = titresDuJeu({}, [], {}, [], [], lignes);
    expect(titres.iles).toEqual({ parts: { nom: "Les parts", etapes: ["parts1", "parts2"] } });
    expect(JSON.stringify(titres)).not.toContain("secret");
    // Dans le jeu : chaque île de la carte, et chacune de ses étapes a un titre.
    const duJeu = titresDuJeu(EPISODE, CARTES, {}, [], [], LIGNES);
    expect(Object.keys(duJeu.iles)).toEqual(LIGNES.map((ligne) => ligne.cle));
    for (const ile of Object.values(duJeu.iles)) for (const etape of ile.etapes) expect(duJeu.etapes[etape], etape).toMatch(/\S/);
  });

  it("seanceDuJeu : pour chaque compétence, dans l'ordre donné, son nom, ses façons et ses libellés (E4)", () => {
    const gabarits = {
      b: { nom: "Le B", libelles: { SIGNE: "le signe" }, construire() { return { enonce: "secret" }; } },
      a: { nom: "Le A", libelles: {} },
    };
    const seance = seanceDuJeu(["b", "a"], gabarits, (id) => (id === "a" ? ["trous", "chasse"] : ["trous", "tuiles", "chasse"]));
    expect(seance).toEqual({
      b: { nom: "Le B", facons: ["trous", "tuiles", "chasse"], erreurs: { SIGNE: "le signe" } },
      a: { nom: "Le A", facons: ["trous", "chasse"], erreurs: {} },
    });
    expect(Object.keys(seance)).toEqual(["b", "a"]);
    // Rien d'autre ne sort du gabarit : ni énoncé, ni fonction.
    expect(JSON.stringify(seance)).not.toContain("secret");
    // Une compétence inconnue, ou sans libellés, arrête l'outil : mieux vaut que de laisser un trou.
    expect(() => seanceDuJeu(["z"], gabarits, () => [])).toThrow(/z/);
    expect(() => seanceDuJeu(["c"], { c: { nom: "Le C" } }, () => [])).toThrow(/c/);
  });

  it("la séance du jeu : neuf compétences dans l'ordre du chapitre, la distance sans tuiles, chaque erreur nommée (E4)", () => {
    const seance = seanceDuJeu(COMPETENCES_DE_LA_SEANCE, GABARIT_VECTEUR, faconsAdmises);
    expect(Object.keys(seance)).toEqual([...COMPETENCES_DE_LA_SEANCE]);
    expect(seance["vec-coordonnees"].nom).toBe("Les coordonnées d'un vecteur");
    expect(seance["vec-distance"].facons).toEqual(["trous", "chasse"]);
    expect(seance["vec-milieu"].facons).toEqual(["trous", "tuiles", "chasse"]);
    expect(seance["vec-coordonnees"].erreurs.ECHANGE).toBe("x et y échangés");
    for (const id of COMPETENCES_DE_LA_SEANCE) {
      for (let i = 1; i <= 50; i++) {
        for (const e of fabriquerItem(GABARIT_VECTEUR[id], i * 7919, "saisie").erreurs) {
          expect(seance[id].erreurs[e.code], `${id} ${e.code}`).toMatch(/\S/);
        }
      }
    }
  });

  it("la séance de tous les programmes (la séance commune) : chaque compétence dit son programme, dans l'ordre", () => {
    const seance = seanceDuJeu(TOUTES_LES_COMPETENCES, GABARIT_DE_LA_SEANCE, faconsAdmises, programmeDuGabarit);
    expect(Object.keys(seance)).toEqual([...TOUTES_LES_COMPETENCES]);
    expect(seance["vec-somme"].programme).toEqual({ cle: "vecteurs", nom: "les vecteurs" });
    expect(seance["pui-produit"].programme).toEqual({ cle: "quatrieme", nom: "le calcul de 4e" });
    expect(seance["lit-reduire"].facons).toEqual(["trous"]);
    expect(seance["ce2-table"]).toMatchObject({ nom: "Les tables de multiplication", facons: ["trous"], programme: { cle: "ce2", nom: "le calcul du primaire" } });
    // Sans la fonction des programmes, rien de plus qu'avant.
    expect(seanceDuJeu(["vec-somme"], GABARIT_DE_LA_SEANCE, faconsAdmises)["vec-somme"].programme).toBe(undefined);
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
    const seance = seanceDuJeu(TOUTES_LES_COMPETENCES, GABARIT_DE_LA_SEANCE, faconsAdmises, programmeDuGabarit);
    const attendu = texteDesTitres(titresDuJeu(EPISODE, CARTES, seance, CARTES_DE_L_OCEAN, ETAPES_DES_PARENTHESES, LIGNES));
    expect(readFileSync(FICHIER, "utf8")).toBe(attendu);
    expect(TITRES_DU_JEU).toEqual(titresDuJeu(EPISODE, CARTES, seance, CARTES_DE_L_OCEAN, ETAPES_DES_PARENTHESES, LIGNES));
  });
});
