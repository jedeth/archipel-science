// Essais des fiches : chaque étape du primaire jouée par le moule a sa fiche, bien écrite.
import { describe, it, expect } from "vitest";
import { ETAPES_DU_MOULE, ileDeLEtape, controlerLEtape, jugerLeDefi } from "./moule.js";

// Tous les fichiers du dossier contenus/, chargés d'un coup (eager) : île -> ses fiches.
const MODULES = import.meta.glob("./contenus/*.js", { eager: true });
const FICHES = Object.fromEntries(Object.entries(MODULES).map(([chemin, module]) => [chemin.slice("./contenus/".length, -".js".length), module.ETAPES]));

describe("les fiches du moule", () => {
  it("chaque fichier porte le nom d'une île, et ne parle que de ses étapes du primaire", () => {
    for (const [ile, etapes] of Object.entries(FICHES)) {
      expect(etapes, ile + ".js doit exporter ETAPES").toBeTypeOf("object");
      for (const nom of Object.keys(etapes)) {
        expect(ETAPES_DU_MOULE, nom + " n'est pas une étape du moule").toContain(nom);
        expect(ileDeLEtape(nom), nom + " n'est pas rangée dans le fichier de son île").toBe(ile);
      }
    }
  });

  // Une ligne par étape : quand une fiche est fautive, l'essai dit laquelle, et pourquoi.
  it.each(ETAPES_DU_MOULE)("%s a sa fiche, bien écrite", (nom) => {
    const fiche = FICHES[ileDeLEtape(nom)]?.[nom];
    expect(fiche, "la fiche de " + nom + " manque").toBeDefined();
    expect(controlerLEtape(fiche)).toEqual([]);
  });

  it("dans chaque défi, la réponse annoncée comme bonne est jugée juste", () => {
    for (const etapes of Object.values(FICHES)) {
      for (const [nom, fiche] of Object.entries(etapes)) {
        fiche.defis.forEach((defi, rang) => {
          const bonne = { choix: defi.bonne, nombre: String(defi.attendu), ranger: defi.ordre, cocher: defi.bonnes }[defi.type];
          expect(jugerLeDefi(defi, bonne).juste, nom + ", défi " + (rang + 1)).toBe(true);
        });
      }
    }
  });
});
