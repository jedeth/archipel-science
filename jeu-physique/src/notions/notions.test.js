/*
  LES ESSAIS DE LA CARTE DES NOTIONS
  ==================================
  Ce que ces essais garantissent :
    - la carte n'a aucun défaut (controler() rend une liste vide) ;
    - toutes les étapes dessinées sur la carte du jeu déclarent leurs notions, et rien
      d'autre : pas d'étape fantôme dans etapes.js ;
    - les fonctions de lecture font ce qu'elles disent, sur des exemples qu'on peut relire.
*/
import { describe, it, expect } from "vitest";
import { LIGNES } from "../carte/episodes.js";
import { etapesDeLEbauche } from "../../outils/ocean/fabriquer.mjs";
import { ETAPES } from "./etapes.js";
import { ETAPES_EN_BRUME } from "./etapes-en-brume.js";
import { PONTS } from "./ponts.js";
import {
  LISTE, NOTIONS, notion, notionsDeLEtape, etapesDeLaNotion, voisinesDeLEtape, avantTout,
  pontsDeLaNotion, controler,
} from "./notions.js";

const etapesDuJeu = LIGNES.flatMap((l) => l.episodes.map((e) => e.id));

describe("la carte des notions", () => {
  it("n'a aucun défaut", () => {
    expect(controler()).toEqual([]);
  });

  it("compte au moins 700 notions, dans quatre disciplines", () => {
    expect(LISTE.length).toBeGreaterThanOrEqual(700);
    expect(new Set(LISTE.map((n) => n.discipline))).toEqual(new Set(["maths", "physique", "chimie", "info"]));
  });

  it("déclare les notions de chaque étape dessinée sur la carte du jeu, et d'aucune autre", () => {
    const manquantes = etapesDuJeu.filter((e) => !ETAPES[e]);
    const fantomes = Object.keys(ETAPES).filter((e) => !etapesDuJeu.includes(e));
    expect(manquantes).toEqual([]);
    expect(fantomes).toEqual([]);
    expect(etapesDuJeu.length).toBe(540);   // 374 le 4 décembre 2026, treize îles de plus le 6, les 21 étapes de la seconde en maths le 11, les 12 de la physique-chimie le 12
  });

  it("déclare les notions de chaque étape de l'ébauche encore dans la brume, et d'aucune autre", () => {
    const brume = Object.keys(etapesDeLEbauche()).filter((e) => !etapesDuJeu.includes(e));
    expect(brume.length).toBe(297);
    expect(brume.filter((e) => !ETAPES_EN_BRUME[e])).toEqual([]);
    expect(Object.keys(ETAPES_EN_BRUME).filter((e) => !brume.includes(e))).toEqual([]);
  });

  it("a au moins soixante ponts, tous entre deux disciplines ou deux domaines", () => {
    expect(PONTS.length).toBeGreaterThanOrEqual(60);
    for (const [a, b] of PONTS) {
      const na = NOTIONS[a], nb = NOTIONS[b];
      expect(na.discipline !== nb.discipline || na.domaine !== nb.domaine).toBe(true);
    }
  });
});

describe("lire la carte", () => {
  it("retrouve une notion par sa clé, avec son anneau", () => {
    expect(notion("fraction-part")).toMatchObject({ nom: expect.stringContaining("part"), discipline: "maths", cycle: "C3", anneau: 1 });
    expect(notion("gradient").anneau).toBe(3);
    expect(notion("inconnue")).toBeUndefined();
  });

  it("donne les notions d'une étape, et les étapes d'une notion", () => {
    expect(notionsDeLEtape("parts1").map((n) => n.cle)).toEqual(["partage-egal", "fraction-part"]);
    expect(notionsDeLEtape("inconnue")).toEqual([]);
    expect(etapesDeLaNotion("equilibrer-une-equation")).toContain("x8");
    expect(etapesDeLaNotion("equilibrer-une-equation")).toContain("x18");
    // La mole a son étape sur la carte depuis le 6 décembre 2026 (« La douzaine du chimiste » est sortie de la brume) ;
    // l'intégrale, elle, n'a d'étape que sur « La pente », arrivée le même jour.
    expect(etapesDeLaNotion("mole")).toEqual(["douzaine2"]);
    expect(etapesDeLaNotion("mole", { brume: true })).toEqual(["douzaine2"]);
    // Une notion encore dans la brume : le gradient, sur « La carte en relief ».
    expect(etapesDeLaNotion("gradient")).toEqual([]);
    expect(etapesDeLaNotion("gradient", { brume: true })).toContain("relief3");
  });

  it("déduit les voisines d'une étape de la carte, avec la raison de chaque lien", () => {
    // ep1 (la loi de Hooke) et recette1 touchent toutes deux la proportionnalité.
    const deEp1 = voisinesDeLEtape("ep1");
    expect(deEp1.find((v) => v.etape === "recette1").liens).toContainEqual({ type: "meme", notion: "proportionnalite", autre: "proportionnalite" });
    // x8, x12 et x15 (trois combustions du Chimiodex) partagent deux notions : elles passent devant.
    const premiere = voisinesDeLEtape("x8")[0];
    expect(premiere.etape).toBe("x12");
    expect(premiere.liens.filter((l) => l.type === "meme").map((l) => l.notion)).toEqual(["combustion-equation", "equilibrer-une-equation"]);
    // air1 n'a sa notion qu'à elle, mais air2 et air7 s'appuient dessus : ce sont des suites.
    const deAir1 = voisinesDeLEtape("air1");
    expect(deAir1.find((v) => v.etape === "air2").liens).toEqual([{ type: "apres", notion: "pression-de-l-air", autre: "pression-ecrase" }]);
    expect(deAir1.map((v) => v.etape)).toContain("air7");
    // Et dans l'autre sens, air2 voit air1 comme ce qui la prépare.
    expect(voisinesDeLEtape("air2").find((v) => v.etape === "air1").liens[0].type).toBe("avant");
    // Un pont relie la demi-vie des noyaux (coeur2) au condensateur qui se vide (circuit10).
    expect(voisinesDeLEtape("coeur2").find((v) => v.etape === "circuit10").liens[0].type).toBe("pont");
    expect(voisinesDeLEtape("inconnue")).toEqual([]);
  });

  it("remonte tous les « avant » d'une notion, sans doublon", () => {
    const avant = avantTout("division-fractions");
    expect(avant[0]).toBe("multiplication-fractions");
    expect(avant).toContain("partage-egal");
    expect(new Set(avant).size).toBe(avant.length);
    expect(avantTout("entiers")).toEqual([]);
  });

  it("donne les ponts d'une notion, avec l'autre rive et la phrase", () => {
    const ponts = pontsDeLaNotion("loi-de-hooke");
    expect(ponts.map((p) => p.autre)).toContain("proportionnalite");
    expect(ponts[0].phrase.length).toBeGreaterThan(20);
  });
});
