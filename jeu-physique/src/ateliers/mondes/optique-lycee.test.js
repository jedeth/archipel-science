// Les essais des quatre modes du lycée du monde de l'optique (14 décembre 2026), pour la fin de
// l'île « Le rayon » : la réfraction (rayon9), la réflexion totale (rayon10), l'œil (rayon14), les
// raies (rayon11) ; ce que le compteur écrit ; le contrôle d'une fiche ; et un dessin fait sur un faux
// canevas, pour vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { OPTIQUE } from "./optique.js";
import { angleRefracte, angleLimite, imageDansLOeil, RAIES, ETOILES, sDeLOnde, nomDeLaCouleur } from "./optique-lycee.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => OPTIQUE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return OPTIQUE.mesures(r, mode, OPTIQUE.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "optique", vue: [320, 280], optique: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });

describe("la loi de Snell-Descartes (refraction, rayon9)", () => {
  it("50° dans l'air, 30,7° dans le verre : sin 50° = 1,5 × sin 30,7°", () => {
    expect(angleRefracte(50, 1, 1.5)).toBeCloseTo(30.71, 2);
    expect(Math.sin((50 * Math.PI) / 180)).toBeCloseTo(1.5 * Math.sin((angleRefracte(50, 1, 1.5) * Math.PI) / 180), 12);
  });
  it("écrit les deux angles, pas leurs sinus", () => {
    expect(mesurer("refraction", 50 / 80).lignes).toEqual(["dans l'air : i₁ = 50°", "dans le verre : i₂ = 30,7°"]);
    expect(mesurer("refraction", 50 / 80, { indice: 1.33 }).lignes[1]).toBe("dans l'eau : i₂ = 35,2°");
    expect(mesurer("refraction", 0).refraction).toBe(0);
  });
  it("dans l'eau, un rayon réfracté à 30° à un demi-degré près : 41° ou 42° dans l'air", () => {
    const justes = [];
    for (let i = 0; i <= 80; i++) { const m = mesurer("refraction", i / 80, { indice: 1.33 }); if (m.refraction >= 29.5 && m.refraction <= 30.5) justes.push(i); }
    expect(justes).toEqual([41, 42]);
  });
});

describe("la réflexion totale (totale, rayon10)", () => {
  it("l'angle limite : 41,8° pour le verre, 48,8° pour l'eau, 24,4° pour le diamant", () => {
    expect(angleLimite(1.5)).toBeCloseTo(41.81, 2);
    expect(angleLimite(1.33)).toBeCloseTo(48.75, 2);
    expect(angleLimite(2.42)).toBeCloseTo(24.41, 2);
  });
  it("par degré, le premier angle sans sortie : 42° (verre), 49° (eau), 25° (diamant)", () => {
    const premier = (n) => { for (let i = 0; i <= 80; i++) if (mesurer("totale", i / 80, { indice: n }).totale) return i; return null; };
    expect([premier(1.5), premier(1.33), premier(2.42)]).toEqual([42, 49, 25]);
  });
  it("écrit l'angle dans le verre, puis la sortie ou la réflexion totale", () => {
    expect(mesurer("totale", 30 / 80).lignes).toEqual(["dans le verre : i = 30°", "dans l'air : r = 48,6°"]);
    expect(mesurer("totale", 42 / 80).lignes[1]).toBe("rien ne sort : réflexion totale");
  });
});

describe("l'œil (oeil, rayon14)", () => {
  it("l'image d'un objet à 25 cm, par un cristallin de 15,9 mm : 17,0 mm, sur la rétine", () => {
    expect(imageDansLOeil(15.9, 250)).toBeCloseTo(16.98, 2);
    expect(imageDansLOeil(17, 100000)).toBeCloseTo(17.003, 3);
  });
  it("un seul cristallin donne une image nette : 17,0 mm au loin, 16,7 mm à 1 m, 15,9 mm à 25 cm", () => {
    for (const [regard, focale] of [[100000, 17], [1000, 16.7], [250, 15.9]]) {
      const nets = [];
      for (let k = 0; k <= 30; k++) { const m = mesurer("oeil", k / 30, { regard }); if (m.nette) nets.push(m.focale); }
      expect(nets, "à " + regard + " mm").toEqual([focale]);
    }
  });
  it("écrit la focale, la place de l'image, et si elle est nette", () => {
    expect(mesurer("oeil", 2 / 3).lignes).toEqual(["le cristallin : f′ = 17,0 mm", "l'image se forme à 17,0 mm", "sur la rétine : nette"]);
    expect(mesurer("oeil", 2 / 3, { regard: 250 }).lignes[2]).toBe("derrière la rétine : floue");
    expect(mesurer("oeil", 0).lignes[2]).toBe("devant la rétine : floue");
  });
});

describe("les raies (raies, rayon11)", () => {
  it("les raies des tables, à 1 nm près, et les deux étoiles", () => {
    expect(RAIES[1]).toEqual([410, 434, 486, 656]);
    expect(RAIES[2]).toEqual([589, 590]);
    expect(ETOILES[1].raies).toEqual([410, 434, 486, 656, 589, 590]);
    expect(ETOILES[2].raies).toContain(447);
    expect([410, 471, 486, 589, 656].map(nomDeLaCouleur)).toEqual(["du violet", "du bleu", "du bleu-vert", "du jaune", "du rouge"]);
  });
  it("le repère s'accroche à une raie à 3 nm près, sinon va au nanomètre", () => {
    expect(mesurer("raies", sDeLOnde(654)).onde).toBe(656);
    expect(mesurer("raies", sDeLOnde(620.4)).onde).toBe(620);
  });
  it("écrit la longueur d'onde, et la raie de l'étoile et de la lampe", () => {
    expect(mesurer("raies", sDeLOnde(656)).lignes).toEqual(["λ = 656 nm, du rouge", "le Soleil : une raie noire", "l'hydrogène : une raie"]);
    expect(mesurer("raies", sDeLOnde(588), { element: 3 }).lignes.slice(1)).toEqual(["le Soleil : pas de raie", "l'hélium : une raie"]);
  });
  it("le Soleil et la lampe à sodium partagent 589 et 590 nm, et rien d'autre", () => {
    const communes = [];
    for (let l = 400; l <= 700; l++) { const m = mesurer("raies", sDeLOnde(l), { element: 2 }); if (m.commune) communes.push(m.onde); }
    expect([...new Set(communes)]).toEqual([589, 590]);
  });
});

describe("les quatre modes, dans une fiche", () => {
  it("se contrôlent, avec leurs réglages et leurs objectifs", () => {
    expect(VALEURS_PAR_DEFAUT.indice.map((v) => v.valeur)).toEqual([1.5, 1.33, 2.42]);
    expect(VALEURS_PAR_DEFAUT.regard.map((v) => v.nom)).toEqual(["au loin", "à 1 m", "à 25 cm"]);
    expect(controlerLAtelier(atelier({ mode: "refraction" }, { reglages: [{ cle: "indice", nom: "Le milieu" }], objectif: { corps: "c", mode: "arreter", reglages: { indice: 1.33 }, mesure: { cle: "refraction", min: 29.5, max: 30.5 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "totale" }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "incidence", min: 42, max: 42 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "oeil", regard: 250 }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "nette", min: 1, max: 1 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "raies", element: 4 }))).toContainEqual(expect.stringContaining("optique.element"));
  });
  it("se dessinent sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["refraction", [{ indice: 1.5 }, { indice: 1.33 }, { indice: 2.42 }]], ["totale", [{ indice: 1.5 }, { indice: 1.33 }, { indice: 2.42 }]],
      ["oeil", [{ regard: 100000 }, { regard: 1000 }, { regard: 250 }]], ["raies", [{ element: 1 }, { element: 2 }, { element: 3 }, { element: 3, etoile: 2 }]]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = OPTIQUE.geometrie(r, mode);
      for (const s of [0, 0.1, 0.25, 0.5, 2 / 3, 0.9, 1]) {
        const ctx = fauxCanevas(), sa = OPTIQUE.ajuster(r, mode, s), m = OPTIQUE.mesures(r, mode, sa, {});
        OPTIQUE.dessiner(ctx, g, m, { r, mode, s: sa, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
