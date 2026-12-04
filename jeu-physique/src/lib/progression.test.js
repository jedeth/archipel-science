// Les tests de la mémoire du parcours (src/lib/progression.js).
import { describe, it, expect } from "vitest";
import {
  CLE_DU_CARNET,
  parcoursVide,
  lireLeParcours,
  ecrireLeParcours,
  avecUnEpisodeTraverse,
  avecCeDernier,
  avecCesTraverses,
} from "./progression.js";

// Un faux carnet, pour essayer sans navigateur : il garde ses pages dans un dictionnaire.
// Il a les deux mêmes gestes que le vrai (window.localStorage) : getItem et setItem.
function fauxCarnet(pages = {}) {
  return {
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => {
      pages[cle] = String(valeur);
    },
    pages,
  };
}

describe("lireLeParcours", () => {
  it("rend un parcours vide quand le carnet est vide, ou absent", () => {
    expect(lireLeParcours(fauxCarnet())).toEqual({ traverses: [], dernier: null });
    expect(lireLeParcours(null)).toEqual({ traverses: [], dernier: null });
  });

  it("relit ce qui a été écrit", () => {
    const carnet = fauxCarnet();
    expect(ecrireLeParcours(carnet, { traverses: ["ep1", "m2"], dernier: "m2" })).toBe(true);
    expect(lireLeParcours(carnet)).toEqual({ traverses: ["ep1", "m2"], dernier: "m2" });
  });

  it("repart d'un parcours vide si la page du carnet est illisible", () => {
    expect(lireLeParcours(fauxCarnet({ [CLE_DU_CARNET]: "{ceci n'est pas du JSON" }))).toEqual(parcoursVide());
    expect(lireLeParcours(fauxCarnet({ [CLE_DU_CARNET]: "42" }))).toEqual(parcoursVide());
    expect(lireLeParcours(fauxCarnet({ [CLE_DU_CARNET]: '{"traverses":"ep1"}' }))).toEqual(parcoursVide());
  });

  it("écarte ce qui n'est pas un nom d'épisode, et les doublons", () => {
    const carnet = fauxCarnet({ [CLE_DU_CARNET]: '{"traverses":["ep1",3,null,"ep1","v2"],"dernier":7}' });
    expect(lireLeParcours(carnet)).toEqual({ traverses: ["ep1", "v2"], dernier: null });
  });

  it("ne plante pas si le carnet refuse qu'on le lise", () => {
    const carnetFerme = { getItem: () => { throw new Error("interdit"); } };
    expect(lireLeParcours(carnetFerme)).toEqual(parcoursVide());
  });
});

describe("ecrireLeParcours", () => {
  it("rend false, sans planter, si le carnet refuse l'écriture ou n'existe pas", () => {
    const carnetPlein = { setItem: () => { throw new Error("plein"); } };
    expect(ecrireLeParcours(carnetPlein, parcoursVide())).toBe(false);
    expect(ecrireLeParcours(null, parcoursVide())).toBe(false);
  });
});

describe("avecUnEpisodeTraverse", () => {
  it("ajoute l'épisode, sans toucher au parcours reçu", () => {
    const avant = { traverses: ["ep1"], dernier: "ep1" };
    const apres = avecUnEpisodeTraverse(avant, "ep2");
    expect(apres).toEqual({ traverses: ["ep1", "ep2"], dernier: "ep1" });
    expect(avant.traverses).toEqual(["ep1"]);
  });

  it("rend le même parcours si l'épisode est déjà traversé", () => {
    const avant = { traverses: ["ep1"], dernier: null };
    expect(avecUnEpisodeTraverse(avant, "ep1")).toBe(avant);
  });
});

describe("avecCeDernier", () => {
  it("retient le dernier épisode ouvert", () => {
    expect(avecCeDernier(parcoursVide(), "v3")).toEqual({ traverses: [], dernier: "v3" });
  });

  it("rend le même parcours si rien ne change", () => {
    const avant = { traverses: [], dernier: "v3" };
    expect(avecCeDernier(avant, "v3")).toBe(avant);
  });
});

describe("avecCesTraverses", () => {
  it("remplace la liste des épisodes traversés, et garde le dernier ouvert", () => {
    const parcours = { traverses: ["ep1", "ep2"], dernier: "ep2" };
    expect(avecCesTraverses(parcours, ["ep1", "air1", "air1"])).toEqual({ traverses: ["ep1", "air1"], dernier: "ep2" });
    expect(parcours.traverses).toEqual(["ep1", "ep2"]);     // le parcours reçu n'est pas modifié
  });

  it("vide la liste quand le journal dit que tout est effacé", () => {
    expect(avecCesTraverses({ traverses: ["ep1"], dernier: "ep1" }, [])).toEqual({ traverses: [], dernier: "ep1" });
  });

  it("rend le parcours tel quel quand rien ne change, même dans un autre ordre", () => {
    const parcours = { traverses: ["ep1", "ep2"], dernier: null };
    expect(avecCesTraverses(parcours, ["ep2", "ep1"])).toBe(parcours);
  });
});
