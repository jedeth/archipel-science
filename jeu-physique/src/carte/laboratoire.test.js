// L'île du laboratoire : le lien entre ses étapes, les cartes du Chimiodex et les défis
// de l'atelier. Voir laboratoire.js.
import { describe, it, expect } from "vitest";
import { ETAPES_DU_LABO, etapesGagnees, traversesAvecLeLabo, defiDeLEtape, etapeDuDefi, effacerLeLaboratoire, accorderLeLaboratoire } from "./laboratoire.js";
import { LIGNES, EPISODE } from "./episodes.js";
import { ILE_DE } from "./monde.js";
import { SENTIER, CARTE_PAR_ID, moleculeDId, reactionDId } from "../lib/chimiodex.js";
import { CARTES_DE_DEPART, lireLaCollection, ecrireLaCollection } from "../lib/chimiodex-collection.js";
import { DEFIS, lireLeRang, ecrireLeRang } from "../episodes/labo/defis.js";

// Une fausse mémoire de navigateur : un simple dictionnaire.
function fausseMemoire() {
  const contenu = {};
  return { getItem: (cle) => contenu[cle] ?? null, setItem: (cle, valeur) => { contenu[cle] = String(valeur); } };
}

describe("les étapes de l'île", () => {
  it("il y en a une par carte du sentier, dans le même ordre", () => {
    expect(ETAPES_DU_LABO).toHaveLength(SENTIER.length);
    expect(ETAPES_DU_LABO.map((etape) => etape.carte)).toEqual(SENTIER);
    expect(ETAPES_DU_LABO.map((etape) => etape.id)).toEqual(SENTIER.map((carte, rang) => "x" + (rang + 1)));
  });

  it("chacune a une vraie carte et un vrai défi, qui donne cette carte", () => {
    for (const etape of ETAPES_DU_LABO) {
      expect(Object.hasOwn(CARTE_PAR_ID, etape.carte)).toBe(true);
      expect(DEFIS[etape.defi - 1].id).toBe(etape.carte);
    }
  });

  it("les numéros écrits sur la carte du jeu se suivent, de « Étape 1 » à « Étape 18 »", () => {
    const numeros = LIGNES.find((ligne) => ligne.cle === "labo").episodes.map((episode) => episode.numero);
    expect(numeros).toEqual(SENTIER.map((carte, rang) => "Étape " + (rang + 1)));
  });

  it("le piège décale les défis d'un cran à partir de la quatrième étape", () => {
    expect(defiDeLEtape("x1")).toBe(1);
    expect(defiDeLEtape("x3")).toBe(3);
    expect(defiDeLEtape("x4")).toBe(5);
    expect(defiDeLEtape("x18")).toBe(19);
    expect(defiDeLEtape("ep1")).toBe(null);
    expect(defiDeLEtape("labo")).toBe(null);
  });

  it("d'un défi, on retrouve son étape ; le piège n'en a pas", () => {
    expect(etapeDuDefi(0)).toBe("x1");
    expect(etapeDuDefi(3)).toBe(null);          // le piège « H + O »
    expect(etapeDuDefi(4)).toBe("x4");
    expect(etapeDuDefi(18)).toBe("x18");
    expect(etapeDuDefi(19)).toBe(null);         // après le dernier défi
    for (const etape of ETAPES_DU_LABO) expect(etapeDuDefi(etape.defi - 1)).toBe(etape.id);
  });
});

describe("le dessin de l'île suit l'ordre des cartes", () => {
  const ile = ILE_DE["x1"];

  it("les embranchements sont des réactions : ils ne mènent à aucune autre étape", () => {
    // Une étape « au bout d'un embranchement » : aucune autre étape ne l'a pour précédente.
    const precedentes = new Set(Object.values(ile.precedente));
    const bouts = ETAPES_DU_LABO.filter((etape) => !precedentes.has(etape.id) && etape.id !== "x18");
    expect(bouts.map((etape) => etape.id)).toEqual(["x6", "x9", "x12", "x15"]);
    for (const etape of bouts) expect(reactionDId(etape.carte)).not.toBe(null);
  });

  it("une molécule est toujours sur le sentier principal, avant la réaction qui s'en sert", () => {
    for (const etape of ETAPES_DU_LABO) {
      const reaction = reactionDId(etape.carte);
      if (reaction === null) continue;
      // Les étapes par lesquelles on passe pour arriver à cette réaction.
      const avant = [];
      for (let nom = ile.precedente[etape.id]; nom !== null && nom !== undefined; nom = ile.precedente[nom]) avant.push(nom);
      const cartesAvant = avant.map((nom) => ETAPES_DU_LABO.find((e) => e.id === nom).carte);
      for (const terme of reaction.reactifs) {
        const molecule = ETAPES_DU_LABO.find((e) => moleculeDId(e.carte)?.formule === terme.formule);
        if (molecule !== undefined) expect(cartesAvant, etape.id + " a besoin de " + terme.formule).toContain(molecule.carte);
      }
    }
  });

  it("chaque étape a un titre et un résumé, qui ne donne pas la formule à trouver", () => {
    for (const etape of ETAPES_DU_LABO) {
      const episode = EPISODE[etape.id];
      expect(episode.titre.length).toBeGreaterThan(3);
      expect(episode.resume.length).toBeGreaterThan(20);
      // Ni indice ni chiffre collé à une lettre : « H₂O », « CO2 », « CH₄ ».
      expect(episode.resume).not.toMatch(/[A-Z][₀-₉0-9]|[₀-₉]/);
    }
  });
});

describe("les étapes traversées", () => {
  it("au départ, aucune : les cartes de départ ne sont pas des étapes", () => {
    expect(etapesGagnees(CARTES_DE_DEPART)).toEqual([]);
  });

  it("une étape est traversée quand le joueur possède sa carte", () => {
    expect(etapesGagnees([...CARTES_DE_DEPART, "mol-h2o", "mol-h2"])).toEqual(["x1", "x2"]);
    expect(etapesGagnees([...CARTES_DE_DEPART, "reaction-photosynthese"])).toEqual(["x18"]);
  });

  it("elles s'ajoutent aux épisodes traversés", () => {
    expect(traversesAvecLeLabo(["ep1", "c1"], [...CARTES_DE_DEPART, "mol-h2"])).toEqual(["ep1", "c1", "x1"]);
  });
});

describe("tout effacer", () => {
  it("rend les cartes de départ et remet l'atelier au premier défi", () => {
    const memoire = fausseMemoire();
    ecrireLaCollection(memoire, [...CARTES_DE_DEPART, "mol-h2", "mol-h2o"]);
    ecrireLeRang(memoire, 7);
    effacerLeLaboratoire(memoire);
    expect(lireLaCollection(memoire)).toEqual(CARTES_DE_DEPART);
    expect(lireLeRang(memoire)).toBe(0);
  });

  it("ne casse rien quand la mémoire manque", () => {
    expect(() => effacerLeLaboratoire(undefined)).not.toThrow();
  });
});

describe("accorder le laboratoire au journal", () => {
  it("récrit la collection : les cartes de départ, puis celles que dit le journal", () => {
    const memoire = fausseMemoire();
    ecrireLaCollection(memoire, [...CARTES_DE_DEPART, "mol-h2"]);
    ecrireLeRang(memoire, 1);
    accorderLeLaboratoire(memoire, ["mol-h2", "mol-h2o"], false);
    expect(lireLaCollection(memoire)).toEqual([...CARTES_DE_DEPART, "mol-h2", "mol-h2o"]);
    // Le rang ne bouge pas : l'atelier reprend où cet appareil s'était arrêté.
    expect(lireLeRang(memoire)).toBe(1);
  });

  it("un « Tout effacer » venu d'ailleurs remet aussi l'atelier au premier défi", () => {
    const memoire = fausseMemoire();
    ecrireLaCollection(memoire, [...CARTES_DE_DEPART, "mol-h2", "mol-h2o"]);
    ecrireLeRang(memoire, 7);
    accorderLeLaboratoire(memoire, [], true);
    expect(lireLaCollection(memoire)).toEqual(CARTES_DE_DEPART);
    expect(lireLeRang(memoire)).toBe(0);
  });

  it("ne casse rien quand la mémoire manque", () => {
    expect(() => accorderLeLaboratoire(undefined, ["mol-h2"], true)).not.toThrow();
  });
});
