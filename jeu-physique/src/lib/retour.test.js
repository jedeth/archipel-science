// Les tests du retour vers l'appli qui a ouvert le jeu (src/lib/retour.js).
import { describe, it, expect } from "vitest";
import { adresseDeRetour } from "./retour.js";

describe("adresseDeRetour", () => {
  it("lit le chemin de retour donné par la page qui a ouvert le jeu", () => {
    expect(adresseDeRetour("?retour=/")).toBe("/");
    expect(adresseDeRetour("?retour=%2Fexercices")).toBe("/exercices");
  });

  it("sans retour dans l'adresse (l'APK, le jeu seul) : pas de bouton", () => {
    expect(adresseDeRetour("")).toBe(null);
    expect(adresseDeRetour("?autre=1")).toBe(null);
  });

  it("refuse une adresse qui mènerait hors du site", () => {
    expect(adresseDeRetour("?retour=https://exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=//exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=/\\exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=javascript:alert(1)")).toBe(null);
    expect(adresseDeRetour("?retour=")).toBe(null);
  });
});
