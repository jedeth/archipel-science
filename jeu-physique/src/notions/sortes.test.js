/*
  LES ESSAIS DE LA SORTE DES BRIQUES
  ==================================
  Livrés par claude.ai le 10/12/2026 avec sortes.js, complétés le 11/12 par Claude Code.
  Ce qu'ils garantissent, pour que la table de sortes.js reste juste quand la carte grandit :
    1. chaque notion de la carte a une sorte (une notion ajoutée sans sorte fait échouer le
       premier essai : c'est voulu, on classe en même temps qu'on crée) ;
    2. la table ne parle d'aucune clé qui n'existe pas (une faute de frappe se verrait ici) ;
    3. la sorte est l'une des quatre permises ;
    4. une clé n'est rangée que dans une seule sorte ;
    5. la carte porte la sorte de chaque notion, et son contrôle voit une sorte qui manque.
*/
import { describe, it, expect } from "vitest";
import { LISTE, NOTIONS, notion, controler } from "./notions.js";
import { SORTES, PAR_SORTE, SORTE_DE, sorteDeLaNotion } from "./sortes.js";

describe("la sorte des briques", () => {
  it("chaque notion de la carte a une sorte", () => {
    const sans = LISTE.filter((n) => !SORTE_DE[n.cle]).map((n) => n.cle);
    expect(sans).toEqual([]);
  });

  it("la table ne nomme aucune clé inconnue", () => {
    const inconnues = Object.keys(SORTE_DE).filter((cle) => !NOTIONS[cle]);
    expect(inconnues).toEqual([]);
  });

  it("une sorte est l'une des quatre permises", () => {
    expect(SORTES).toEqual(["objet", "operation", "loi", "instrument"]);
    const fausses = Object.values(SORTE_DE).filter((s) => !SORTES.includes(s));
    expect(fausses).toEqual([]);
  });

  it("une clé n'est rangée que dans une seule sorte", () => {
    // SORTE_DE garderait la dernière sans rien dire : on compte dans les listes elles-mêmes.
    const toutes = Object.values(PAR_SORTE).flat();
    const vues = new Set();
    const doublees = toutes.filter((cle) => vues.has(cle) || !vues.add(cle));
    expect(doublees).toEqual([]);
    expect(Object.keys(PAR_SORTE)).toEqual(SORTES);
  });

  it("quelques exemples relisibles", () => {
    expect(sorteDeLaNotion("entiers")).toBe("objet");
    expect(sorteDeLaNotion("factoriser")).toBe("operation");
    expect(sorteDeLaNotion("loi-de-hooke")).toBe("loi");
    expect(sorteDeLaNotion("barometre")).toBe("instrument");
    // une expérience historique est rangée avec les instruments (décision du 11/12)
    expect(sorteDeLaNotion("hemispheres-de-magdebourg")).toBe("instrument");
    // les talons (talons.js) ont leur sorte aussi
    expect(sorteDeLaNotion("incertitude-type")).toBe("objet");
    expect(sorteDeLaNotion("age-de-la-terre")).toBe("instrument");
    expect(sorteDeLaNotion("clé-qui-n-existe-pas")).toBeUndefined();
  });

  it("la carte porte la sorte de chaque notion", () => {
    expect(notion("loi-de-hooke").sorte).toBe("loi");
    expect(notion("entiers").sorte).toBe("objet");
  });
});

describe("le contrôle de la carte et les sortes", () => {
  // On abîme la table le temps d'un essai, puis on la remet comme elle était.
  it("voit une notion sans sorte, une sorte inconnue et une clé inconnue", () => {
    const avant = SORTE_DE.entiers;
    const avantFactoriser = SORTE_DE.factoriser;
    try {
      delete SORTE_DE.entiers;
      SORTE_DE.factoriser = "brique";
      SORTE_DE["cle-fantome"] = "objet";
      const defauts = controler();
      expect(defauts).toContain("entiers : aucune sorte dans sortes.js");
      expect(defauts).toContain("factoriser : sorte inconnue « brique »");
      expect(defauts).toContain("sortes.js : clé inconnue « cle-fantome »");
    } finally {
      SORTE_DE.entiers = avant;
      SORTE_DE.factoriser = avantFactoriser;
      delete SORTE_DE["cle-fantome"];
    }
    expect(controler()).toEqual([]);
  });
});
