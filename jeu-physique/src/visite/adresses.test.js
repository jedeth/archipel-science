/*
  LES ADRESSES QU'UNE VISITE PEUT VISER (tranche T1 de la visite guidée, 30/12/2026).

  Pourquoi ce fichier d'essais existe, et pourquoi le second bloc compte autant que le premier :
  jusqu'ici, une adresse inconnue retombait EN SILENCE sur l'océan entier (lieuDeDepart). Un arrêt
  cassé par un remaniement d'écran ne se serait donc jamais vu — c'est l'anti-but de la conception,
  « un arrêt qui casse en silence », et ce serait pire qu'une PR, puisqu'on croirait avoir regardé.
  Le reconnaisseur dit oui ou non ; c'est lui que l'essai des arrêts interroge. Sans l'essai de ce
  qu'il REFUSE, celui de ce qu'il accepte ne vérifie rien du tout.
*/
import { describe, it, expect } from "vitest";
import { estUneAdresseDeVisite, etatDeLAdresse } from "./adresses.js";
import { L_OCEAN } from "../ocean/ocean.js";

describe("estUneAdresseDeVisite : ce qu'une visite a le droit de viser", () => {
  it("accepte les dix formes de navigation", () => {
    for (const adresse of [
      "#portes", "#carte", "#chapitres", "#reviser",
      "#chapitre-seconde-maths/les-vecteurs",
      "#ocean", "#ocean-cartes", "#ocean-mer-ecole",
      "#ocean-archipel-nombres", "#ocean-ile-parts",
    ]) {
      expect(estUneAdresseDeVisite(adresse), adresse).toBe(true);
    }
  });

  it("refuse une clé qui n'existe pas, au lieu de retomber en silence sur l'océan", () => {
    // C'EST L'ESSAI QUI PORTE TOUT : avant lui, chacune de ces adresses ouvrait l'océan entier
    // sans rien dire, et un arrêt mort passait pour un arrêt qui marche.
    expect(estUneAdresseDeVisite("#ocean-ile-pas-une-ile")).toBe(false);
    expect(estUneAdresseDeVisite("#ocean-archipel-inconnu")).toBe(false);
    expect(estUneAdresseDeVisite("#ocean-mer-inconnue")).toBe(false);
    expect(estUneAdresseDeVisite("#chapitre-un-chapitre-qui-n-existe-pas")).toBe(false);
  });

  it("refuse « #ocean-notions », l'adresse des maquettes qui n'a jamais existé", () => {
    // Elle est citée dans la conversation du 27/12 et dans les maquettes. Le vocabulaire des
    // adresses de l'océan s'arrête à l'île : une notion se montre dans un panneau.
    expect(estUneAdresseDeVisite("#ocean-notions")).toBe(false);
  });

  it("refuse ce que la conception laisse DEHORS, et pas par oubli", () => {
    // Les épisodes, les séances, les étapes du moule : le démarrage y pose des champs qui ne sont
    // pas tous des $state, et « vue » y vaut souvent « auto », qui se déduit de l'hôte.
    for (const dehors of ["#ep2", "#ep2-scene2", "#seance-physique-2nde", "#brique-boite1", "#x6",
      // #film lance le conférencier, qui montre des copies : la visite conduit le vrai écran.
      "#film-seconde-maths/les-fonctions",
      // Décidées dehors en commençant : #chercher n'ouvre son panneau qu'au démarrage, #liste est
      // une adresse de mise au point.
      "#chercher", "#liste",
    ]) {
      expect(estUneAdresseDeVisite(dehors), dehors).toBe(false);
    }
  });

  it("refuse ce qui n'est pas une adresse du tout", () => {
    for (const rien of ["", "#", "portes", null, undefined, 12, {}, "#ocean-ile-"]) {
      expect(estUneAdresseDeVisite(rien), String(rien)).toBe(false);
    }
  });
});

describe("etatDeLAdresse : le même état qu'au démarrage", () => {
  // C'est ce qui empêche la visite de dériver du jeu : conduire le jeu en cours de route doit
  // poser exactement l'état que poserait une page ouverte directement sur cette adresse.
  it("les portes", () => {
    expect(etatDeLAdresse("#portes")).toEqual({
      vue: "portes", lieuDeLOcean: L_OCEAN, zoomDuMonde: "pres", chapitreOuvert: null, porte: "entrainer",
    });
  });

  it("le monde, de près et de loin", () => {
    expect(etatDeLAdresse("#carte").vue).toBe("monde");
    expect(etatDeLAdresse("#carte").zoomDuMonde).toBe("pres");
    expect(etatDeLAdresse("#ocean").vue).toBe("monde");
    expect(etatDeLAdresse("#ocean").zoomDuMonde).toBe("loin");
  });

  it("un lieu de l'océan, jusqu'à l'île", () => {
    expect(etatDeLAdresse("#ocean-ile-parts").lieuDeLOcean).toEqual({ niveau: "ile", cle: "parts" });
    expect(etatDeLAdresse("#ocean-archipel-nombres").lieuDeLOcean).toEqual({ niveau: "archipel", cle: "nombres" });
    expect(etatDeLAdresse("#ocean-mer-ecole").lieuDeLOcean).toEqual({ niveau: "mer", cle: "ecole" });
    expect(etatDeLAdresse("#ocean-cartes").lieuDeLOcean).toEqual({ niveau: "cartes" });
  });

  it("un chapitre, et la porte par laquelle on y vient", () => {
    expect(etatDeLAdresse("#chapitre-seconde-maths/les-vecteurs")).toMatchObject({
      vue: "chapitres", chapitreOuvert: "seconde-maths/les-vecteurs", porte: "entrainer",
    });
    expect(etatDeLAdresse("#reviser")).toMatchObject({ vue: "chapitres", chapitreOuvert: null, porte: "reviser" });
    expect(etatDeLAdresse("#chapitres")).toMatchObject({ vue: "chapitres", chapitreOuvert: null });
  });

  it("rend null pour une adresse hors portée : il n'y a pas d'état à poser", () => {
    // allerALAdresse s'appuie là-dessus : ce qu'il ne sait pas poser, il n'y touche pas.
    expect(etatDeLAdresse("#ep2")).toBe(null);
    expect(etatDeLAdresse("#ocean-ile-pas-une-ile")).toBe(null);
  });
});
