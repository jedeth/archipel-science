// Les essais du monde de la mole (14 décembre 2026), pour l'île « La douzaine du chimiste » au
// lycée : les paquets (douzaine2), la masse molaire (douzaine3), la concentration (douzaine4),
// l'équation à ajuster (douzaine5), le réactif limitant (douzaine6), la gamme de teintes
// (douzaine9) ; le contrôle d'une fiche ; et un dessin fait sur un faux canevas, pour vérifier
// qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { MOLE, scientifique, masseDUneEntite, compter, ecrire, bilan, bienPlace, REACTIONS, GAMME } from "./mole.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => MOLE.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return MOLE.mesures(r, mode, MOLE.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "mole", vue: [320, 280], mole: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });

describe("les paquets et la masse molaire (paquets, molaire : douzaine2, douzaine3)", () => {
  it("écrit les grands et les petits nombres en écriture scientifique", () => {
    expect(scientifique(6.02e23)).toBe("6,02 × 10²³");
    expect(scientifique(1.204e24)).toBe("1,20 × 10²⁴");
    expect(scientifique(masseDUneEntite(1), 2)).toBe("3,0 × 10⁻²³");
    expect(scientifique(masseDUneEntite(2), 2)).toBe("7,3 × 10⁻²³");
  });
  it("18 g d'eau : 6,02 × 10²³ molécules, une mole", () => {
    expect(mesurer("paquets", 18 / 200).lignes).toEqual(["m = 18 g d'eau", "N = 6,02 × 10²³ molécules", "n = 1,00 mol"]);
    expect(mesurer("paquets", 36 / 200).lignes[1]).toBe("N = 1,20 × 10²⁴ molécules");
  });
  it("seul 36 g d'eau fait 2 mol, au gramme près", () => {
    const justes = Array.from({ length: 201 }, (_, g) => g).filter((g) => Math.abs(mesurer("paquets", g / 200).moles - 2) <= 0.01);
    expect(justes).toEqual([36]);
  });
  it("la masse molaire se calcule avec celles des atomes, et n = m ÷ M", () => {
    expect(mesurer("molaire", 88 / 200).lignes).toEqual(["M = 12 + 2 × 16 = 44 g/mol", "m = 88 g de CO₂", "n = m ÷ M = 2,00 mol"]);
    expect(mesurer("molaire", 0.5, { espece: 4 }).lignes[0]).toBe("M = 144 + 22 + 176 = 342 g/mol");
    expect(mesurer("molaire", 0.5, { espece: 3 }).lignes[0]).toBe("M = 55,8 g/mol");
  });
});

describe("la concentration (litre, douzaine4)", () => {
  it("C = n ÷ V : 5,85 g de sel dans 1 L, 0,10 mol/L", () => {
    expect(mesurer("litre", 8 / 18).lignes).toEqual(["sel : 5,85 g, soit 0,10 mol", "V = 1,0 L de solution", "C = n ÷ V = 0,10 mol/L", "en masse : 5,85 g/L"]);
  });
  it("le sérum physiologique : 9 g par litre, 0,15 mol/L", () => {
    expect(mesurer("litre", 8 / 18, { dissous: 9 }).lignes.slice(2)).toEqual(["C = n ÷ V = 0,15 mol/L", "en masse : 9 g/L"]);
  });
  it("le volume va de 0,2 à 2 L, par 0,1 L ; jamais plus de 360 g de sel par litre", () => {
    expect([0, 1].map((s) => mesurer("litre", s).volume)).toEqual([0.2, 2]);
    for (const v of VALEURS_PAR_DEFAUT.dissous) expect(v.valeur / mesurer("litre", 0, { dissous: v.valeur }).volume).toBeLessThan(360);
  });
});

describe("l'équation à ajuster (equation, douzaine5)", () => {
  it("compte les atomes de chaque côté", () => {
    expect(compter(REACTIONS[1].avant, 2, 2)).toEqual({ C: 1, H: 4, O: 4 });
    expect(compter(REACTIONS[1].apres, 2, 2)).toEqual({ C: 1, H: 4, O: 4 });
    expect(ecrire(1, 2, 2)).toBe("CH₄ + 2 O₂ donne CO₂ + 2 H₂O");
    expect(ecrire(3, 3, 2)).toBe("4 Fe + 3 O₂ donne 2 Fe₂O₃");
  });
  it("chaque réaction a une seule combinaison ajustée parmi les douze", () => {
    for (const [r, juste] of [[1, [2, 2]], [2, [1, 2]], [3, [3, 2]]]) {
      const ajustees = Array.from({ length: 12 }, (_, k) => mesurer("equation", k / 11, { reaction: r })).filter((m) => m.ajustee).map((m) => [m.oxygene, m.produit]);
      expect(ajustees, "réaction " + r).toEqual([juste]);
    }
  });
  it("écrit le compte de chaque élément, et si c'est ajusté", () => {
    expect(mesurer("equation", 0).lignes).toEqual(["C : 1 avant, 1 après", "H : 4 avant, 2 après", "O : 2 avant, 3 après", "pas ajustée"]);
  });
});

describe("le réactif limitant (limitant, douzaine6)", () => {
  it("3 mol de H₂ et 2 mol de O₂ : 3 mol d'eau, 0,5 mol de O₂ en trop", () => {
    expect(bilan(3, 2)).toEqual({ eau: 3, resteH: 0, resteO: 0.5, limitant: 1 });
    expect(mesurer("limitant", 4 / 6).lignes).toEqual(["départ : 3 mol de H₂, 2 mol de O₂", "il se forme 3 mol d'eau", "reste : 0,5 mol de O₂"]);
  });
  it("rien ne reste à une seule place : la moitié de H₂ en O₂", () => {
    for (const h of [2, 3, 4]) {
      const justes = [0, 1, 2, 3, 4, 5, 6].map((k) => mesurer("limitant", k / 6, { dihydrogene: h })).filter((m) => m.limitant === 0).map((m) => m.dioxygene);
      expect(justes).toEqual([h / 2]);
    }
  });
});

describe("la gamme de teintes (gamme, douzaine9)", () => {
  it("chaque verre inconnu n'a qu'une bonne place", () => {
    for (const c of [5, 3, 9, 14]) expect([1, 2, 3, 4, 5, 6].filter((k) => bienPlace(c, k)), "c = " + c).toHaveLength(1);
    expect(mesurer("gamme", 0.4).lignes).toEqual(["le verre inconnu", "placé entre 4 et 6 g/L"]);
    expect(mesurer("gamme", 1, { inconnu: 14 }).encadre).toBe(1);
    expect(GAMME).toEqual([0, 2, 4, 6, 8, 10]);
  });
});

describe("le monde de la mole, dans une fiche", () => {
  it("est branché, et ses valeurs de réglage sont celles par défaut", () => {
    expect(MONDES_A_CURSEUR.mole).toBe(MOLE);
    expect(VALEURS_PAR_DEFAUT.dissous.map((v) => v.valeur)).toEqual([5.85, 11.7, 58.5, 9]);
    for (const cle of ["espece", "dissous", "reaction", "dihydrogene", "inconnu"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôle, avec ses réglages et ses objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "equation" }, { reglages: [{ cle: "reaction", nom: "La réaction" }], objectif: { corps: "c", mode: "arreter", reglages: { reaction: 3 }, mesure: { cle: "ajustee", min: 1, max: 1 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "litre" }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "concentration", min: 0.099, max: 0.101 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "gamme", inconnu: 40 }))).toContainEqual(expect.stringContaining("mole.inconnu"));
  });
  it("se dessine sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["paquets", [1, 2, 3, 4].map((espece) => ({ espece }))], ["molaire", [1, 2, 3, 4].map((espece) => ({ espece }))], ["litre", [5.85, 11.7, 58.5, 9].map((dissous) => ({ dissous }))],
      ["equation", [1, 2, 3].map((reaction) => ({ reaction }))], ["limitant", [3, 2, 4].map((dihydrogene) => ({ dihydrogene }))], ["gamme", [5, 3, 9, 14].map((inconnu) => ({ inconnu }))]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = MOLE.geometrie(r, mode);
      for (let k = 0; k <= 24; k++) {
        const s = MOLE.ajuster(r, mode, k / 24), ctx = fauxCanevas(), m = MOLE.mesures(r, mode, s, {});
        MOLE.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});
