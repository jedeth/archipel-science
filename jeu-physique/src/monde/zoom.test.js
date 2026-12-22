/*
  ESSAIS DU ZOOM ENTRE LA CARTE ET L'OCÉAN (22 décembre 2026, V2-D, premier pas ; voir zoom.js)
*/
import { describe, it, expect } from "vitest";
import { lieuDuRecul, peutEntrer, ouvertureDeLaCarte, zoomDeDepart } from "./zoom.js";
import { ILES, ILE_DE } from "../carte/monde.js";
import { ILE, ARCHIPEL, L_OCEAN, etatDeLIle } from "../ocean/ocean.js";

describe("reculer : de la carte vers l'océan", () => {
  it("se pose sur l'archipel de l'île de l'étape regardée", () => {
    expect(lieuDuRecul("parts3")).toEqual({ niveau: "archipel", cle: "nombres" });
    expect(lieuDuRecul("ep4")).toEqual({ niveau: "archipel", cle: "mouvement" });
  });

  it("chaque étape de chaque île de la carte mène à un archipel connu de l'océan", () => {
    for (const ile of ILES) {
      for (const etape of ile.episodes) {
        const lieu = lieuDuRecul(etape);
        expect(lieu.niveau, etape).toBe("archipel");
        expect(ARCHIPEL[lieu.cle], etape).toBeDefined();
        expect(ARCHIPEL[lieu.cle].iles, etape).toContain(ile.cle);
      }
    }
  });

  it("une étape inconnue mène à l'océan entier", () => {
    expect(lieuDuRecul("pas-une-etape")).toEqual(L_OCEAN);
    expect(lieuDuRecul(null)).toEqual(L_OCEAN);
  });
});

describe("entrer : de l'océan vers la carte", () => {
  it("une île où l'on joue s'ouvre sur la carte", () => {
    expect(peutEntrer("parts")).toBe(true);
    expect(peutEntrer("ressort")).toBe(true);
  });

  it("une île dessinée mais en construction, ou en préparation, garde l'océan", () => {
    const dessinee = ILES.find((ile) => ILE[ile.cle] && etatDeLIle(ile.cle) === "dessinee");
    if (dessinee) expect(peutEntrer(dessinee.cle)).toBe(false);
    // (Le 22/12, toutes les îles du catalogue sont sur la carte : l'essai vaut pour la suivante.)
    const enPreparation = Object.keys(ILE).find((cle) => etatDeLIle(cle) === "preparation");
    if (enPreparation) expect(peutEntrer(enPreparation)).toBe(false);
    expect(peutEntrer("pas-une-ile")).toBe(false);
    expect(peutEntrer(null)).toBe(false);
  });

  it("toute île où l'on entre a ses étapes sur la carte", () => {
    for (const cle of Object.keys(ILE).filter(peutEntrer)) {
      expect(ILES.some((ile) => ile.cle === cle && ile.episodes.length > 0), cle).toBe(true);
    }
  });
});

describe("l'ouverture de la carte : la place gardée", () => {
  it("sans rien retenu, la carte s'ouvre sur le pion", () => {
    expect(ouvertureDeLaCarte({ dernier: "ep2" })).toEqual({ ileDeDepart: null, etapeAMontrer: null });
    expect(ouvertureDeLaCarte()).toEqual({ ileDeDepart: null, etapeAMontrer: null });
  });

  it("en revenant, elle retrouve l'étape qu'on y regardait", () => {
    const souvenir = { etape: "parts3", dernier: "ep2" };
    expect(ouvertureDeLaCarte({ souvenir, dernier: "ep2" })).toEqual({ ileDeDepart: null, etapeAMontrer: "parts3" });
  });

  it("si un épisode a été ouvert entre-temps, elle suit le pion", () => {
    const souvenir = { etape: "parts3", dernier: "ep2" };
    expect(ouvertureDeLaCarte({ souvenir, dernier: "ep4" })).toEqual({ ileDeDepart: null, etapeAMontrer: null });
  });

  it("en entrant dans une île, elle s'ouvre sur cette île", () => {
    expect(ouvertureDeLaCarte({ ile: "compas", dernier: "ep2" })).toEqual({ ileDeDepart: "compas", etapeAMontrer: null });
  });

  it("en entrant dans l'île qu'on regardait, elle retrouve l'étape", () => {
    const souvenir = { etape: "parts3", dernier: "ep2" };
    expect(ouvertureDeLaCarte({ ile: "parts", souvenir, dernier: "ep2" })).toEqual({ ileDeDepart: null, etapeAMontrer: "parts3" });
    // Une autre île : le souvenir ne compte pas.
    expect(ouvertureDeLaCarte({ ile: "zero", souvenir, dernier: "ep2" })).toEqual({ ileDeDepart: "zero", etapeAMontrer: null });
  });

  it("une étape demandée (une recherche faite dans l'océan) passe avant tout", () => {
    const souvenir = { etape: "parts3", dernier: "ep2" };
    expect(ouvertureDeLaCarte({ ile: "parts", etape: "circuit6", souvenir, dernier: "ep2" })).toEqual({ ileDeDepart: null, etapeAMontrer: "circuit6" });
    expect(ILE_DE.circuit6).toBeDefined();
  });

  it("un souvenir ou une étape qui ne sont plus sur la carte ne comptent pas", () => {
    expect(ouvertureDeLaCarte({ souvenir: { etape: "disparue", dernier: "ep2" }, dernier: "ep2" })).toEqual({ ileDeDepart: null, etapeAMontrer: null });
    expect(ouvertureDeLaCarte({ etape: "disparue", dernier: "ep2" })).toEqual({ ileDeDepart: null, etapeAMontrer: null });
  });
});

describe("l'adresse de la page", () => {
  it("« #ocean » ouvre le monde de loin, « #carte » et « #chercher » de près", () => {
    expect(zoomDeDepart("ocean")).toBe("loin");
    expect(zoomDeDepart("carte")).toBe("pres");
    expect(zoomDeDepart("chercher")).toBe("pres");
    expect(zoomDeDepart("portes")).toBe(null);
    expect(zoomDeDepart(undefined)).toBe(null);
  });
});
