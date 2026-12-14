// Les essais des lanternes déduites (12 décembre 2026) : voir liens-de-l-ocean.js.
import { describe, it, expect } from "vitest";
import { deduireLesLiens, LANTERNES_PAR_ETAPE } from "./liens-de-l-ocean.js";
import { LIENS, LIENS_DEDUITS, TOUS_LES_LIENS, ILE_DE, liensDe } from "./monde.js";
import { LIGNES_DE_L_OCEAN } from "./lignes-de-l-ocean.js";
import { EPISODE } from "./episodes.js";
import { PARCOURS } from "../parcours/parcours.js";
import { PONTS } from "../notions/ponts.js";

describe("les lanternes des îles de l'océan", () => {
  it("chaque île de l'océan a au moins une lanterne", () => {
    const touchees = new Set(TOUS_LES_LIENS.flatMap((lien) => lien.entre.map((etape) => ILE_DE[etape].cle)));
    for (const ligne of LIGNES_DE_L_OCEAN) expect(touchees.has(ligne.cle), ligne.cle).toBe(true);
  });

  it("un lien relie deux étapes de la carte, sur deux îles différentes, jamais deux fois la même paire", () => {
    const paires = new Set();
    for (const lien of TOUS_LES_LIENS) {
      const [a, b] = lien.entre;
      expect(EPISODE[a], a).toBeDefined();
      expect(EPISODE[b], b).toBeDefined();
      expect(ILE_DE[a].cle, lien.entre.join(" – ")).not.toBe(ILE_DE[b].cle);
      const paire = [a, b].sort().join("-");
      expect(paires.has(paire), paire).toBe(false);
      paires.add(paire);
      expect(lien.phrase.length, paire).toBeGreaterThanOrEqual(20);
      expect(lien.phrase.length, paire).toBeLessThanOrEqual(220);
    }
  });

  it("jamais plus de quatre lanternes sous une pastille", () => {
    const compte = {};
    for (const lien of TOUS_LES_LIENS) for (const bout of lien.entre) compte[bout] = (compte[bout] ?? 0) + 1;
    for (const [etape, n] of Object.entries(compte)) expect(n, etape).toBeLessThanOrEqual(LANTERNES_PAR_ETAPE);
    expect(LANTERNES_PAR_ETAPE).toBe(4);
  });

  it("les routes des parcours passent en premier, avec leur phrase ; puis les ponts ; les voisines ne servent qu'aux îles oubliées", () => {
    const sources = LIENS_DEDUITS.map((lien) => lien.source);
    const premiereVoisine = sources.indexOf("voisine"), dernierPont = sources.lastIndexOf("pont"), derniereRoute = sources.lastIndexOf("route");
    expect(sources.indexOf("pont")).toBeGreaterThan(derniereRoute);
    if (premiereVoisine >= 0) expect(premiereVoisine).toBeGreaterThan(dernierPont);
    // Toutes les routes des huit parcours sont des lanternes : aucune n'a été refusée.
    const routes = PARCOURS.flatMap((p) => p.routes);
    expect(LIENS_DEDUITS.filter((lien) => lien.source === "route")).toHaveLength(routes.length);
    const route = routes.find((r) => r.entre[0] === "chute11");
    expect(liensDe("chute11", []).find((lien) => lien.autre === "tresor11").phrase).toBe(route.phrase);
    // Un pont : Thalès et Ératosthène, l'ombre de la pyramide et l'ombre du bâton.
    const pont = PONTS.find(([a, b]) => a === "theoreme-thales" && b === "tour-de-la-terre");
    const lien = LIENS_DEDUITS.find((lien) => lien.phrase === pont[2]);
    expect(lien.source).toBe("pont");
    expect(lien.entre.map((etape) => ILE_DE[etape].cle).sort()).toEqual(["ciel", "mesure"]);
    // Un pont dont les deux notions ne sont touchées que par la même étape (la demi-vie des dés
    // et celle des noyaux, toutes deux sur coeur2) ne fait pas de lanterne : c'est un lien d'île à elle-même.
    const meme = PONTS.find(([a, b]) => a === "demi-vie-hasard" && b === "demi-vie");
    expect(LIENS_DEDUITS.some((lien) => lien.phrase === meme[2])).toBe(false);
    // Les liens écrits à la main n'ont pas bougé, et aucun lien déduit ne les double.
    expect(TOUS_LES_LIENS.slice(0, LIENS.length)).toEqual(LIENS);
    expect(deduireLesLiens(LIENS)).toEqual(LIENS_DEDUITS);
  });

  it("compte les lanternes", () => {
    const parSource = { route: 0, pont: 0, voisine: 0 };
    for (const lien of LIENS_DEDUITS) parSource[lien.source]++;
    expect(parSource.route).toBe(57);   // 29 routes de seconde, 12 de 4e (14 décembre 2026), 8 de 3e et 4 de 5e (la nuit même), 2 + 2 de 6e (le 15 au matin)
    expect(parSource.pont).toBeGreaterThanOrEqual(50);   // 56 des 92 ponts ont deux étapes sur deux îles différentes et libres
    expect(parSource.voisine).toBeLessThanOrEqual(12);
    expect(TOUS_LES_LIENS.length).toBe(LIENS.length + LIENS_DEDUITS.length);
  });
});
