// Les tests du retour vers l'appli qui a ouvert le jeu (src/lib/retour.js).
import { describe, it, expect } from "vitest";
import { adresseDeRetour, estUnCheminDuSite, estUnApercu, lienPourQuitterLeJeu } from "./retour.js";

// L'aperçu du parent (25/12/2026) : il ouvre « Aujourd'hui », comme l'enfant, et garde « ← Ma page ».
describe("estUnApercu", () => {
  it("reconnaît « /apercu/come/ », et rien d'autre", () => {
    expect(estUnApercu("/apercu/come/")).toBe(true);
    expect(estUnApercu("/apercu/eleve_2/")).toBe(true);
    for (const autre of [null, undefined, "", "/", "/parent", "/apercu/", "/apercu/come", "/apercu/Come/", "/apercu/come/x", "/apercu/../parent/"]) {
      expect(estUnApercu(autre)).toBe(false);
    }
  });
  it("lienPourQuitterLeJeu suit la même règle", () => {
    expect(lienPourQuitterLeJeu("/apercu/come/")).toEqual({ texte: "← Ma page", adresse: "/parent" });
    expect(lienPourQuitterLeJeu("/")).toBe(null);
  });
});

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

  it("refuse un caractère invisible : le navigateur l'efface avant de lire l'adresse", () => {
    // « /<tabulation>/exemple.fr » devient « //exemple.fr » une fois la tabulation effacée :
    // une adresse d'un autre site. Même tour avec un saut de ligne.
    expect(adresseDeRetour("?retour=/%09/exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=/%0A/exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=/%0D%0A/exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=/%00/exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=/%7F/exemple.fr")).toBe(null);
    expect(adresseDeRetour("?retour=/mes%20exercices")).toBe(null);
    // Celle-ci fait même échouer le lecteur d'adresses du langage : refusée sans casser.
    expect(adresseDeRetour("?retour=/%09/[")).toBe(null);
  });

  it("refuse un chemin qui, une fois ses « . » et « .. » résolus, commence par deux barres", () => {
    // « /.//exemple.fr/ » se lit « //exemple.fr/ » : pris comme une adresse relative, ce
    // chemin mènerait sur un autre site.
    expect(adresseDeRetour("?retour=/.//exemple.fr/")).toBe(null);
    expect(adresseDeRetour("?retour=/a/..//exemple.fr/")).toBe(null);
    expect(adresseDeRetour("?retour=/%2e//exemple.fr/")).toBe(null);
    expect(adresseDeRetour("?retour=/%252e//exemple.fr/")).toBe(null);
    expect(adresseDeRetour("?retour=/./%2Fexemple.fr/")).toBe(null);
  });

  it("garde les chemins ordinaires du site, avec leur « ? » et leurs sous-dossiers", () => {
    expect(adresseDeRetour("?retour=/famille/")).toBe("/famille/");
    expect(adresseDeRetour("?retour=%2F%3Fgeste%3DDIST")).toBe("/?geste=DIST");
    expect(adresseDeRetour("?retour=/a//b")).toBe("/a//b");
    expect(adresseDeRetour("?retour=/a/../b")).toBe("/a/../b");
  });
});

describe("estUnCheminDuSite", () => {
  it("dit oui à un chemin du site, non à tout le reste", () => {
    expect(estUnCheminDuSite("/")).toBe(true);
    expect(estUnCheminDuSite("/exercices?x=1")).toBe(true);
    for (const autre of [null, undefined, 3, {}, "", "exercices", "https://exemple.fr/", "//exemple.fr", "/\\exemple.fr", "/\t/exemple.fr", "/.//exemple.fr/", "/\t/["]) {
      expect(estUnCheminDuSite(autre)).toBe(false);
    }
  });
});
