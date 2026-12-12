/*
  Vérifie la collection du joueur (chimiodex-collection.js), avec une fausse mémoire.
*/
import { describe, it, expect } from "vitest";
import { CARTE_PAR_ID } from "./chimiodex.js";
import { CLE_DU_CHIMIODEX, CARTES_DE_DEPART, lireLaCollection, ecrireLaCollection, ajouterLaCarte, collectionAvec } from "./chimiodex-collection.js";

// Une fausse mémoire, qui se comporte comme celle du navigateur.
function fausseMemoire(contenu = {}) {
  const cases = { ...contenu };
  return { getItem: (cle) => cases[cle] ?? null, setItem: (cle, valeur) => { cases[cle] = String(valeur); }, cases };
}
const memoireEnPanne = { getItem() { throw new Error("interdit"); }, setItem() { throw new Error("pleine"); } };

describe("les cartes de départ", () => {
  it("sont de vraies cartes : les quatre éléments de base et la Chaleur", () => {
    expect(CARTES_DE_DEPART).toHaveLength(5);
    for (const id of CARTES_DE_DEPART) { expect(CARTE_PAR_ID[id], id).toBeDefined(); }
    expect(CARTES_DE_DEPART.map((id) => CARTE_PAR_ID[id].nom)).toEqual(["HYDROPIOU", "OXYLOU", "DON CARBONIO", "PYJAMAX", "CHALEUR"]);
  });
});

describe("lire la collection", () => {
  it("un nouveau joueur a les cartes de départ", () => {
    expect(lireLaCollection(fausseMemoire())).toEqual(CARTES_DE_DEPART);
  });
  it("retrouve les cartes gagnées, dans l'ordre", () => {
    const memoire = fausseMemoire({ [CLE_DU_CHIMIODEX]: JSON.stringify({ cartes: [...CARTES_DE_DEPART, "mol-h2", "mol-h2o"] }) });
    expect(lireLaCollection(memoire)).toEqual([...CARTES_DE_DEPART, "mol-h2", "mol-h2o"]);
  });
  it("écarte les cartes inconnues et les doublons, et rend toujours les cartes de départ", () => {
    const memoire = fausseMemoire({ [CLE_DU_CHIMIODEX]: JSON.stringify({ cartes: ["mol-h2", "mol-h2", "carte-inventee", 12, null, "constructor"] }) });
    expect(lireLaCollection(memoire)).toEqual([...CARTES_DE_DEPART, "mol-h2"]);
  });
  it("une mémoire abîmée, absente ou en panne rend les cartes de départ", () => {
    expect(lireLaCollection(fausseMemoire({ [CLE_DU_CHIMIODEX]: "{pas du JSON" }))).toEqual(CARTES_DE_DEPART);
    expect(lireLaCollection(fausseMemoire({ [CLE_DU_CHIMIODEX]: JSON.stringify({ cartes: "mol-h2" }) }))).toEqual(CARTES_DE_DEPART);
    expect(lireLaCollection(undefined)).toEqual(CARTES_DE_DEPART);
    expect(lireLaCollection(memoireEnPanne)).toEqual(CARTES_DE_DEPART);
  });
});

describe("écrire la collection", () => {
  it("ce qui est écrit se relit", () => {
    const memoire = fausseMemoire();
    expect(ecrireLaCollection(memoire, [...CARTES_DE_DEPART, "reaction-sabatier"])).toBe(true);
    expect(lireLaCollection(memoire)).toEqual([...CARTES_DE_DEPART, "reaction-sabatier"]);
  });
  it("une mémoire en panne rend false, sans erreur", () => {
    expect(ecrireLaCollection(memoireEnPanne, CARTES_DE_DEPART)).toBe(false);
    expect(ecrireLaCollection(undefined, CARTES_DE_DEPART)).toBe(false);
  });
});

describe("ajouter une carte", () => {
  it("une carte nouvelle s'ajoute à la fin, sans toucher à la liste d'origine", () => {
    const avant = [...CARTES_DE_DEPART];
    const { ids, nouvelle } = ajouterLaCarte(avant, "mol-h2");
    expect(nouvelle).toBe(true);
    expect(ids).toEqual([...CARTES_DE_DEPART, "mol-h2"]);
    expect(avant).toEqual(CARTES_DE_DEPART);
  });
  it("une carte déjà gagnée ne s'ajoute pas deux fois", () => {
    const avant = [...CARTES_DE_DEPART, "mol-h2"];
    expect(ajouterLaCarte(avant, "mol-h2")).toEqual({ ids: avant, nouvelle: false });
  });
  it("une carte inconnue ne s'ajoute pas", () => {
    expect(ajouterLaCarte(CARTES_DE_DEPART, "piege-ho")).toEqual({ ids: CARTES_DE_DEPART, nouvelle: false });
  });
});

describe("la collection d'après le journal", () => {
  it("met les cartes de départ en tête, puis les cartes gagnées", () => {
    expect(collectionAvec(["mol-h2", "mol-h2o"])).toEqual([...CARTES_DE_DEPART, "mol-h2", "mol-h2o"]);
    expect(collectionAvec([])).toEqual(CARTES_DE_DEPART);
  });

  it("écarte les cartes inconnues et les doublons", () => {
    expect(collectionAvec(["mol-h2", "pas-une-carte", "mol-h2", "hydrogene-0", 7])).toEqual([...CARTES_DE_DEPART, "mol-h2"]);
    expect(collectionAvec(null)).toEqual(CARTES_DE_DEPART);
  });
});
