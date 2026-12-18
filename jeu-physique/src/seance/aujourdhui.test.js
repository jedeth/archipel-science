// Les essais du compositeur de la journée (« Aujourd'hui », V2-C, 18 décembre 2026) : la découverte est la
// prochaine étape non traversée, l'alternance maths / physique-chimie, au plus trois révisions, rien
// d'imposé, et jamais une étape cachée.
import { describe, it, expect, afterEach } from "vitest";
import {
  journeeDe, jourLocal, disciplineDuJour, competenceLaPlusFragile, parcoursDeLaClasse, prochaineEtape, seJoueIci, cycleDeLaClasse, REVISIONS_PAR_JOUR,
} from "./aujourdhui.js";
import { etapesDuParcours, PARCOURS_EN_PREPARATION } from "../parcours/parcours.js";
import { masquerLesEtapesEnPreparation, ETAPES_EN_PREPARATION } from "../carte/chantiers.js";
import { COMPETENCES_DE_LA_SEANCE } from "./seance.js";

const JEUDI = new Date(2026, 11, 18, 10);      // le 18 décembre 2026, à 10 h, à l'heure de l'appareil
const VENDREDI = new Date(2026, 11, 19, 10);
// Une étape traversée il y a longtemps : sa carte est due aujourd'hui (une carte gagnée revient le lendemain).
const traversee = (etape) => ({ fait: "etape-traversee", sur: etape, quand: "2026-12-01T10:00:00.000Z" });

afterEach(() => masquerLesEtapesEnPreparation(false));

describe("la découverte", () => {
  it("est la prochaine étape non traversée du parcours de la classe, dans l'ordre", () => {
    const [maths] = parcoursDeLaClasse("2nde");
    const ordre = etapesDuParcours(maths).filter(seJoueIci);
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI }).decouverte.etape).toBe(ordre[0]);
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: [ordre[0]] }).decouverte.etape).toBe(ordre[1]);
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: [ordre[0], ordre[1]] }).decouverte.etape).toBe(ordre[2]);
  });

  it("dit ce que l'écran montre : le titre, l'île, la nature", () => {
    const { decouverte } = journeeDe({ classe: "2nde" }, { maintenant: JEUDI });
    expect(decouverte).toMatchObject({ etape: "racine5", nomDeLIle: expect.any(String), titre: expect.any(String) });
    expect(decouverte.nature.nom).toMatch(/^un(e)? /);
  });

  it("saute une étape dont un prérequis de son cycle n'est pas traversé, mais pas pour un prérequis d'un cycle antérieur", () => {
    expect(cycleDeLaClasse("2nde")).toBe("2de");
    expect(cycleDeLaClasse("4e")).toBe("C4");
    // Un élève de 2nde connaît le collège : sa première découverte est la première étape du parcours.
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI }).decouverte.etape).toBe("racine5");
    // En 4e, zero5 réclame une notion du cycle 4 que zero1 à zero4 enseignent : tant qu'elles ne sont pas
    // traversées, on la saute ; une fois traversées, c'est elle.
    expect(etapesDuParcours(parcoursDeLaClasse("4e")[0])[0]).toBe("zero5");
    expect(prochaineEtape(["zero5", "zero6"], [], "C4")).toBe("zero6");
    expect(prochaineEtape(["zero5", "zero6"], ["zero1", "zero2", "zero3", "zero4"], "C4")).toBe("zero5");
  });

  it("alterne un jour sur deux entre les maths et la physique-chimie ; le même jour, la journée ne change pas", () => {
    const premier = journeeDe({ classe: "2nde" }, { maintenant: JEUDI });
    expect(premier.discipline).toBe("maths");
    const hier = { jour: jourLocal(JEUDI), discipline: premier.discipline };
    // Le même jour : la même discipline, la même découverte.
    expect(journeeDe({ classe: "2nde" }, { maintenant: new Date(2026, 11, 18, 21), hier }).decouverte.etape).toBe(premier.decouverte.etape);
    // Le lendemain : l'autre discipline.
    const lendemain = journeeDe({ classe: "2nde" }, { maintenant: VENDREDI, hier });
    expect(lendemain.discipline).toBe("physique-chimie");
    expect(etapesDuParcours(parcoursDeLaClasse("2nde")[1])).toContain(lendemain.decouverte.etape);
    // Et le surlendemain, de nouveau les maths.
    expect(journeeDe({ classe: "2nde" }, { maintenant: new Date(2026, 11, 20, 10), hier: { jour: jourLocal(VENDREDI), discipline: "physique-chimie" } }).discipline).toBe("maths");
  });

  it("disciplineDuJour : quand une discipline n'a plus rien à proposer, on reste sur l'autre", () => {
    expect(disciplineDuJour(["maths"], { jour: "2026-12-17", discipline: "maths" }, "2026-12-18")).toBe("maths");
    expect(disciplineDuJour([], null, "2026-12-18")).toBeNull();
  });

  it("ne propose jamais une étape cachée aux enfants", () => {
    masquerLesEtapesEnPreparation(true);
    expect(ETAPES_EN_PREPARATION.length).toBeGreaterThan(0);
    // Un élève de 1re : ses parcours sont en préparation, donc absents ; la suite de la carte ne passe pas
    // non plus par une étape cachée, même toutes les autres traversées.
    for (const p of PARCOURS_EN_PREPARATION) {
      const ordre = etapesDuParcours(p);
      const avantLesCachees = ordre.filter((e) => !ETAPES_EN_PREPARATION.includes(e));
      expect(ETAPES_EN_PREPARATION).not.toContain(prochaineEtape(ordre, avantLesCachees, "1re"));
    }
    expect(ETAPES_EN_PREPARATION).not.toContain(journeeDe({ classe: "1re" }, { maintenant: JEUDI })?.decouverte?.etape);
  });

  it("une classe sans parcours (le primaire) : la suite de la carte, à partir de la dernière île ouverte", () => {
    const journee = journeeDe({ classe: "CM2" }, { maintenant: JEUDI, dernier: "parts1", traverses: ["parts1"] });
    expect(journee.discipline).toBeNull();
    expect(journee.decouverte.ile).toBe("parts");
    expect(journee.decouverte.etape).not.toBe("parts1");
  });

  it("veut l'heure, et ne joue rien", () => {
    expect(() => journeeDe({ classe: "2nde" }, {})).toThrow();
  });
});

describe("l'entraînement", () => {
  it("désigne « Ma séance » sur la compétence la plus fragile ; jamais pratiquée compte pour zéro", () => {
    expect(competenceLaPlusFragile({}).competence).toBe(COMPETENCES_DE_LA_SEANCE[0]);
    const comptes = Object.fromEntries(COMPETENCES_DE_LA_SEANCE.map((id) => [id, { justes: 9, sur: 10 }]));
    comptes["vec-milieu"] = { justes: 3, sur: 10 };
    expect(competenceLaPlusFragile(comptes)).toEqual({ competence: "vec-milieu", nom: expect.any(String) });
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, comptes }).entrainement).toMatchObject({ sorte: "seance", competence: "vec-milieu" });
  });

  it("avant la 2nde, où la séance ne s'ouvre pas, l'entraînement est la porte « S'entraîner »", () => {
    expect(journeeDe({ classe: "4e" }, { maintenant: JEUDI }).entrainement).toEqual({ sorte: "chapitres" });
  });
});

describe("les révisions et le devoir", () => {
  it("au plus trois cartes dues, dans l'ordre de la boîte", () => {
    const etapes = ["boite1", "boite2", "boite3", "boite4", "boite5"];
    const { revisions } = journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: etapes, faits: etapes.map(traversee) });
    expect(REVISIONS_PAR_JOUR).toBe(3);
    expect(revisions).toEqual(["boite1", "boite2", "boite3"]);
  });

  it("moins de trois dues : moins de trois ; aucune : une liste vide, et la journée reste valide", () => {
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: ["boite1"], faits: [traversee("boite1")] }).revisions).toEqual(["boite1"]);
    const sansRien = journeeDe({ classe: "2nde" }, { maintenant: JEUDI });
    expect(sansRien.revisions).toEqual([]);
    expect(sansRien.decouverte).not.toBeNull();
    expect(sansRien.entrainement).not.toBeNull();
  });

  it("le devoir passe tel quel ; pour ce premier pas, il vaut null", () => {
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI }).devoir).toBeNull();
    const devoir = { titre: "Les vecteurs", series: 1 };
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, devoir }).devoir).toBe(devoir);
  });
});
