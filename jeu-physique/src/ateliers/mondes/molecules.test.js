// Les essais des cinq modes du « bloc structure » (17 décembre 2026, la première, P4a) : la polarité d'une
// liaison, les alcanes et leur formule comptée sur le dessin, les isomères (même compte, autre squelette),
// les trois écritures, les groupes caractéristiques ; le contrôle d'une fiche ; le dessin, sans erreur.
import { describe, it, expect } from "vitest";
import { ATOME } from "./atome.js";
import { liaison, chaineDroite, nomDeLAlcane, ISOMERES, compterLeSquelette, semiDeveloppee, GROUPES, MODES_DES_MOLECULES, carbonesDessines, squeletteDesParents } from "./molecules.js";
import { geometrieDuVolume } from "../../lib/geometrie-alcanes.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (mode, choisis = {}) => ATOME.regler({ mode }, choisis);
const mesurer = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return ATOME.mesures(r, mode, ATOME.ajuster(r, mode, s), {}); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "atome", vue: [320, 280], atome: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier de l'atome.", ...extra });

describe("la polarité d'une liaison (tableau11)", () => {
  it("H–H n'a pas de pôle ; C–H, 0,35, n'est pas polarisée ; H–Cl l'est, δ− sur le chlore ; H–F, le plus", () => {
    expect(liaison("H", "H")).toEqual({ ecart: 0, negatif: null, polarisee: false });
    expect(liaison("C", "H")).toEqual({ ecart: 0.35, negatif: "C", polarisee: false });
    expect(liaison("H", "Cl")).toEqual({ ecart: 0.96, negatif: "Cl", polarisee: true });
    const ecarts = ["H", "C", "N", "O", "Cl", "F"].map((b) => liaison("H", b).ecart);
    expect(Math.max(...ecarts)).toBe(liaison("H", "F").ecart);
    expect(mesurer("polarite", 1).lignes).toEqual(["H–F", "écart d'électronégativité : 1,78", "polarisée : δ− sur F"]);
  });
});

describe("les alcanes (carbone2) : CₙH₂ₙ₊₂, compté sur le dessin", () => {
  it("chaque carbone a quatre liaisons ; les H comptés rejoignent 2n + 2, de 1 à 8 carbones", () => {
    for (let n = 1; n <= 8; n++) expect(chaineDroite(n).hydrogenes.length, "n = " + n).toBe(2 * n + 2);
    expect([1, 2, 3, 4].map(nomDeLAlcane)).toEqual(["méthane", "éthane", "propane", "butane"]);
    expect(mesurer("alcanes", 3 / 7).lignes).toEqual(["C₄H₁₀ : le butane", "4 carbones, 10 hydrogènes", "chaque C : 4 liaisons"]);
  });
});

describe("les isomères (carbone3) : même compte, autre squelette", () => {
  it("tous les isomères d'une formule ont les mêmes C et H ; un seul est droit", () => {
    for (const [n, isos] of Object.entries(ISOMERES)) {
      const comptes = isos.map((i) => compterLeSquelette(i.parents));
      for (const c of comptes) expect(c).toMatchObject({ carbones: Number(n), hydrogenes: 2 * Number(n) + 2 });
      expect(comptes.filter((c) => c.ramifications === 0)).toHaveLength(1);
      for (const i of isos) expect(i.places).toHaveLength(i.parents.length);
    }
    expect(mesurer("isomeres", 1, { brute: 5 })).toMatchObject({ ramifications: 2 });
    expect(mesurer("isomeres", 1).lignes[0]).toBe("C₄H₁₀ : le 2-méthylpropane");
  });
});

describe("les écritures (carbone4) et les groupes (carbone5)", () => {
  it("la semi-développée groupe les H par carbone", () => {
    expect(semiDeveloppee(1)).toBe("CH₄");
    expect(semiDeveloppee(3)).toBe("CH₃–CH₂–CH₃");
    expect(mesurer("ecritures", 2 / 6, { notation: 2 }).lignes).toEqual(["3 carbones : le propane", "semi-développée", "CH₃–CH₂–CH₃"]);
  });
  it("le groupe greffé décide de la famille et du nom", () => {
    expect(GROUPES.map((g) => g.famille)).toEqual(["un alcane", "un alcool", "un acide carboxylique", "une amine"]);
    expect(mesurer("groupes", 1 / 4, { groupe: 2 }).lignes).toEqual(["l'acide éthanoïque", "un acide carboxylique", "groupe : –COOH"]);
    expect(mesurer("groupes", 1 / 4, { groupe: 1 }).lignes[0]).toBe("l'éthanol");
    // Le carbone du –COOH compte : l'acide éthanoïque, CH₃–COOH, ne dessine qu'un carbone hydrogéné ; les autres groupes, tous.
    expect([0, 1, 2, 3].map((groupe) => carbonesDessines(2, groupe))).toEqual([2, 2, 1, 2]);
  });
});

describe("les cinq modes, dans une fiche", () => {
  it("sont branchés, et leurs valeurs de réglage sont courtes", () => {
    for (const mode of MODES_DES_MOLECULES) expect(ATOME.modes).toContain(mode);
    for (const cle of ["partenaire", "brute", "notation", "groupe"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("se contrôlent, avec leurs réglages et leurs objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "polarite" }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "ecart", min: 1.7, max: 1.8 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "groupes" }, { reglages: [{ cle: "groupe", nom: "Le groupe" }], objectif: { corps: "c", mode: "arreter", reglages: { groupe: 2 }, mesure: { cle: "carbones", min: 2, max: 2 } } }))).toEqual([]);
  });
  it("se dessinent sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = [["polarite", [{ partenaire: 1 }, { partenaire: 2 }]], ["alcanes", [{}]], ["isomeres", [{ brute: 4 }, { brute: 5 }]],
      ["ecritures", [1, 2, 3].map((notation) => ({ notation }))], ["groupes", [0, 1, 2, 3].map((groupe) => ({ groupe }))]];
    for (const [mode, choix] of cas) for (const choisis of choix) {
      const r = regle(mode, choisis), g = ATOME.geometrie(r, mode);
      for (let k = 0; k <= 12; k++) {
        const s = ATOME.ajuster(r, mode, k / 12), ctx = fauxCanevas(), m = ATOME.mesures(r, mode, s, {});
        ATOME.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#0e9aa7", LARGEUR: 320, HAUTEUR: 280, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + s).toEqual([]);
      }
    }
  });
});

// La molécule en volume (18 décembre 2026, la chimie au propre) : ce que le bouton « Voir en 3D » montre a
// le même compte d'atomes que ce que le dessin plat compte.
describe("la molécule en volume de l'atelier", () => {
  const volume = (mode, s, choisis = {}) => { const r = regle(mode, choisis); return ATOME.volume(r, mode, ATOME.ajuster(r, mode, s)); };
  const compte = (g) => g.geometrie.reduce((n, [symbole]) => ({ ...n, [symbole]: (n[symbole] ?? 0) + 1 }), {});

  it("trois modes ont le bouton : alcanes, isomères, groupes", () => {
    expect(MODES_DES_MOLECULES.filter((mode) => ATOME.avecVolume(mode))).toEqual(["alcanes", "isomeres", "groupes"]);
    expect(ATOME.avecVolume("lewis")).toBe(false);
    expect(volume("polarite", 0.5)).toBeNull();
  });

  it("les squelettes des cinq isomères de l'atelier", () => {
    expect(ISOMERES[4].map((iso) => squeletteDesParents(iso.parents))).toEqual([{ chaine: 4, methyles: [] }, { chaine: 3, methyles: [1] }]);
    expect(ISOMERES[5].map((iso) => squeletteDesParents(iso.parents))).toEqual([{ chaine: 5, methyles: [] }, { chaine: 4, methyles: [1] }, { chaine: 3, methyles: [1, 1] }]);
  });

  it("le volume a autant de carbones et d'hydrogènes que le dessin plat en compte", () => {
    for (const s of [0, 0.3, 0.6, 1]) {
      const m = mesurer("alcanes", s);
      expect(compte(geometrieDuVolume(volume("alcanes", s)))).toEqual({ C: m.carbones, H: m.hydrogenes });
      for (const brute of [4, 5]) {
        const i = mesurer("isomeres", s, { brute });
        expect(compte(geometrieDuVolume(volume("isomeres", s, { brute })))).toEqual({ C: i.carbones, H: i.hydrogenes });
      }
    }
  });

  it("les groupes : l'acide éthanoïque a deux carbones en tout, comme dans le dessin plat", () => {
    const r = regle("groupes", { groupe: 2 });
    const s = [0, 0.25, 0.5, 0.75, 1].find((x) => ATOME.mesures(r, "groupes", ATOME.ajuster(r, "groupes", x), {}).carbones === 2);
    expect(volume("groupes", s, { groupe: 2 })).toEqual({ groupe: "COOH", carbones: 2 });
    expect(compte(geometrieDuVolume(volume("groupes", s, { groupe: 2 })))).toEqual({ C: 2, H: 4, O: 2 });
    expect(volume("groupes", s, { groupe: 0 })).toEqual({ groupe: null, carbones: 2 });
    expect(compte(geometrieDuVolume(volume("groupes", s, { groupe: 3 })))).toEqual({ C: 2, H: 7, N: 1 });
  });
});
