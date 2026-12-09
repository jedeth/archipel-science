// Essais des fiches : chaque étape jouée par le moule a sa fiche, bien écrite.
import { describe, it, expect } from "vitest";
import { ETAPES_DU_MOULE, FICHES_DU_COLLEGE, FICHES_DU_LYCEE, ileDeLEtape, controlerLEtape, jugerLeDefi } from "./moule.js";
import { CARTES } from "../../ocean/cartes.js";
import { VALEURS_PAR_DEFAUT } from "../../ateliers/atelier.js";

// Tous les fichiers du dossier contenus/, chargés d'un coup (eager) : île -> ses fiches.
const MODULES = import.meta.glob("./contenus/*.js", { eager: true });
const FICHES = Object.fromEntries(Object.entries(MODULES).map(([chemin, module]) => [chemin.slice("./contenus/".length, -".js".length), module.ETAPES]));

describe("les fiches du moule", () => {
  it("chaque fichier porte le nom d'une île, et ne parle que de ses étapes jouées par le moule", () => {
    for (const [ile, etapes] of Object.entries(FICHES)) {
      expect(etapes, ile + ".js doit exporter ETAPES").toBeTypeOf("object");
      for (const nom of Object.keys(etapes)) {
        // Une fiche du collège écrite sans être inscrite dans FICHES_DU_COLLEGE tombe ici.
        expect(ETAPES_DU_MOULE, nom + " n'est pas une étape du moule (une fiche du collège s'inscrit dans FICHES_DU_COLLEGE, du lycée dans FICHES_DU_LYCEE)").toContain(nom);
        expect(ileDeLEtape(nom), nom + " n'est pas rangée dans le fichier de son île").toBe(ile);
      }
    }
  });

  it("chaque étape inscrite dans FICHES_DU_COLLEGE porte une carte du collège", () => {
    for (const nom of FICHES_DU_COLLEGE) {
      expect(CARTES.find((carte) => carte.etape === nom)?.niveau, nom).toBe("C");
    }
    expect(new Set(FICHES_DU_COLLEGE).size).toBe(FICHES_DU_COLLEGE.length);
  });

  it("chaque étape inscrite dans FICHES_DU_LYCEE porte une carte du lycée, et se joue à l'atelier", () => {
    for (const nom of FICHES_DU_LYCEE) {
      expect(CARTES.find((carte) => carte.etape === nom)?.niveau, nom).toBe("L");
      // Décision de Jérôme du 8 décembre 2026 : une étape du lycée se joue dans un atelier.
      const fiche = FICHES[ileDeLEtape(nom)]?.[nom];
      const figures = [fiche?.figure, ...(fiche?.gestes ?? []).map((g) => g.figure), ...(fiche?.defis ?? []).map((d) => d.figure)];
      expect(figures.some((f) => f?.type === "atelier"), nom + " : au moins un atelier").toBe(true);
      expect(fiche?.defis.some((d) => d.type === "atelier"), nom + " : au moins un défi à l'atelier").toBe(true);
    }
    expect(new Set(FICHES_DU_LYCEE).size).toBe(FICHES_DU_LYCEE.length);
  });

  it("dans une fiche du lycée, un réglage part de la valeur que dit la donnée de l'atelier", () => {
    // L'atelier ouvre chaque réglage sur sa PREMIÈRE valeur, et ce choix l'emporte sur la donnée
    // de la fiche. Une donnée qui dit autre chose ment : le 8 décembre 2026, le geste 2 de zero8
    // annonçait [−2 ; 3[ et montrait [18 ; 22]. On range donc les valeurs du réglage pour que la
    // première soit celle de la donnée (ou on ne donne pas la clé).
    for (const nom of FICHES_DU_LYCEE) {
      const fiche = FICHES[ileDeLEtape(nom)][nom];
      const figures = [["la scène", fiche.figure], ...fiche.gestes.map((g, i) => ["le geste " + (i + 1), g.figure]), ...fiche.defis.map((d, i) => ["le défi " + (i + 1), d.figure])];
      for (const [ou, figure] of figures) {
        if (figure?.type !== "atelier" || !figure.reglages) continue;
        const donnee = figure[figure.monde] ?? {};
        for (const reglage of figure.reglages) {
          const premiere = (reglage.valeurs ?? VALEURS_PAR_DEFAUT[reglage.cle])[0].valeur;
          if (donnee[reglage.cle] !== undefined) expect(donnee[reglage.cle], nom + ", " + ou + ", " + reglage.cle).toBe(premiere);
        }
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
          const bonne = { choix: defi.bonne, nombre: String(defi.attendu), ranger: defi.ordre, cocher: defi.bonnes, atelier: { atteint: true } }[defi.type];
          expect(jugerLeDefi(defi, bonne).juste, nom + ", défi " + (rang + 1)).toBe(true);
        });
      }
    }
  });
});
