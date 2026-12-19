// Les essais des sept modes de l'algèbre et du hasard de la première (19 décembre 2026, P3) : chaque calcul
// rejoint la règle (le point fixe, eˣ, Δ, xx′ + yy′, Pythagore, ⅓ et ⅔, l'espérance) ; les modes sont
// branchés sur les mondes de leurs îles sans rien changer aux modes d'avant ; ils se contrôlent dans une
// fiche ; et chacun se dessine sur un faux canevas sans erreur ni texte hors de la vue.
import { describe, it, expect } from "vitest";
import {
  RECETTES, POINT_FIXE, termes, pasAPas, COUPLES, deuxNombres, VECTEURS, produitScalaire, angle, carreDeLaDistance, RAYON,
  lesPortes, gagneesAuxPortes, lesLancers, gainDUnePartie, gainTotal, loiDuGain, crans, MODES_DE_LA_PREMIERE,
} from "./algebre-et-hasard.js";
import { MONDES_A_CURSEUR } from "./index.js";
import { HASARD } from "./hasard.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const MONDE_DU_MODE = { marches: "reels", propre: "pente", racines: "balance", scalaire: "repere", rond: "repere", portes: "hasard", gains: "hasard" };
const mesurer = (mode, k, choisis = {}) => {
  const W = MONDES_A_CURSEUR[MONDE_DU_MODE[mode]], r = W.regler({ mode }, choisis);
  return W.mesures(r, mode, W.ajuster(r, mode, k / crans(r, mode)), {});
};
const atelier = (mode, extra = {}) => {
  const monde = MONDE_DU_MODE[mode];
  return { type: "atelier", monde, vue: [320, 280], [monde]: { mode }, corps: [{ id: "c", forme: "disque", x: 40, y: 256, r: 11, nom: "le curseur" }], alt: "Un atelier de la première.", ...extra };
};

describe("la recette du suivant (escaliers9, monde des réels)", () => {
  it("les trois recettes gardent 6 pour point fixe", () => {
    for (const k of [1, 2, 3]) expect(RECETTES[k].f(POINT_FIXE)).toBe(POINT_FIXE);
  });
  it("u ÷ 2 + 3 mène à 6 de 100 comme de 0 ; l'écart est divisé par deux à chaque marche", () => {
    const de100 = termes(1, 100), de0 = termes(1, 0);
    expect(de100.slice(0, 4)).toEqual([100, 53, 29.5, 17.75]);
    for (let n = 0; n < 20; n++) expect(Math.abs(de100[n + 1] - 6)).toBeCloseTo(Math.abs(de100[n] - 6) / 2, 12);
    expect(Math.abs(de0[20] - 6)).toBeLessThan(1e-5);
  });
  it("2u − 6 s'éloigne de 6, et 9 − u ÷ 2 y va en sautant d'un côté à l'autre", () => {
    expect(termes(2, 0, 4)).toEqual([0, -6, -18, -42, -90]);
    const t = termes(3, 100, 6);
    expect(t).toEqual([100, -41, 29.5, -5.75, 11.875, 3.0625, 7.46875]);
    for (let n = 0; n < 6; n++) expect(Math.sign(t[n] - 6)).toBe(-Math.sign(t[n + 1] - 6));
  });
  it("le compteur : à moins de 0,01 de 6 à partir du rang 14, en partant de 100", () => {
    expect(mesurer("marches", 7).lignes).toEqual(["n = 7", "u₇ = 6,73", "écart à 6 : 0,73"]);
    expect(mesurer("marches", 13).ecart).toBeGreaterThan(0.01);
    expect(mesurer("marches", 14).ecart).toBeLessThan(0.01);
    expect(mesurer("marches", 20, { premier: 0 }).lignes[2]).toBe("écart à 6 : moins de 0,0001");
    expect(mesurer("marches", 5, { premier: 6, recette: 2 }).terme).toBe(6);
  });
});

describe("la courbe qui est sa propre pente (boule5, monde de la pente)", () => {
  it("pas à pas, la hauteur en 1 vaut (1 + h)^(1/h) : 2, 2,25, 2,59…, sous e", () => {
    expect(pasAPas(1, 1).hauteur).toBe(2);
    expect(pasAPas(1, 2).hauteur).toBe(2.25);
    expect(pasAPas(1, 10).hauteur).toBeCloseTo(1.1 ** 10, 12);
    for (const n of [1, 2, 10]) expect(pasAPas(1, n).hauteur).toBeLessThan(Math.E);
  });
  it("le pas le plus fin s'approche de eˣ partout, mieux que les autres", () => {
    for (let k = 1; k <= 20; k++) {
      const x = k / 10, e = [1, 2, 10].map((n) => Math.abs(Math.exp(x) - pasAPas(x, n).hauteur));
      expect(e[2]).toBeLessThanOrEqual(e[0] + 1e-12);
      expect(e[2] / Math.exp(x)).toBeLessThan(0.1);
    }
  });
  it("sur chaque pas, la pente vaut la hauteur du départ du pas", () => {
    const { hauteur, pente } = pasAPas(0.5, 2);
    expect(hauteur).toBe(1.5); expect(pente).toBe(1.5);
    expect(mesurer("propre", 10, { finesse: 10 }).lignes).toEqual(["x = 1,0", "hauteur tracée : 2,59", "eˣ calculé : 2,72"]);
  });
});

describe("la somme et le produit (balance9, monde de la balance)", () => {
  it("les racines de X² − SX + P ont pour somme S et pour produit P", () => {
    for (const [S, P] of Object.values(COUPLES)) {
      const { delta, nombres } = deuxNombres(S, P);
      expect(delta).toBe(S * S - 4 * P);
      if (delta >= 0) { expect(nombres[0] + nombres[1]).toBeCloseTo(S, 12); expect(nombres[0] * nombres[1]).toBeCloseTo(P, 12); }
      else expect(nombres).toEqual([]);
    }
    expect(deuxNombres(10, 21).nombres).toEqual([3, 7]);
  });
  it("le curseur trouve 3 et 7 ; pour S 6, P 10, le produit ne dépasse jamais 9", () => {
    expect(mesurer("racines", 60).lignes).toEqual(["3 et 7", "produit : 21 = 21", "Δ = 10² − 4 × 21 = 16"]);
    let max = 0;
    for (let k = 0; k <= 120; k++) max = Math.max(max, mesurer("racines", k, { couple: 3 }).produit);
    expect(max).toBe(9);
  });
});

describe("le produit scalaire (tresor8, monde du repère)", () => {
  it("xx′ + yy′ vaut ‖u‖ ‖v‖ cos θ", () => {
    for (const u of Object.values(VECTEURS)) for (let x = -4; x <= 4; x++) {
      const v = [x, 2], th = (angle(u, v) * Math.PI) / 180;
      expect(produitScalaire(u, v)).toBeCloseTo(Math.hypot(...u) * Math.hypot(...v) * Math.cos(th), 9);
    }
  });
  it("nul pour v = (−1 ; 2), (−2 ; 2) et (1 ; 2), selon u : l'angle est droit", () => {
    expect(mesurer("scalaire", 3).lignes).toEqual(["v = (−1 ; 2)", "u · v = 2 × (−1) + 1 × 2 = 0", "angle : 90°, droit"]);
    expect(mesurer("scalaire", 2, { vecteur: 2 }).scalaire).toBe(0);
    expect(mesurer("scalaire", 5, { vecteur: 3 }).scalaire).toBe(0);
    expect(mesurer("scalaire", 5).scalaire).toBeGreaterThan(0);
    expect(mesurer("scalaire", 0).scalaire).toBeLessThan(0);
  });
});

describe("l'équation du cercle (tresor9, monde du repère)", () => {
  it("(x − 2)² + (y − 1)² = 25 : deux points sur y = 4 et sur y = 1, un seul sur y = 6, la tangente", () => {
    const sur = [];
    for (const y of [4, 1, 6]) for (let x = -5; x <= 9; x++) if (carreDeLaDistance(x, y) === RAYON * RAYON) sur.push([x, y]);
    expect(sur).toEqual([[-2, 4], [6, 4], [-3, 1], [7, 1], [2, 6]]);
  });
  it("le compteur dit dedans, dehors ou sur le cercle", () => {
    expect(mesurer("rond", 11).lignes).toEqual(["M (6 ; 4)", "4² + 3² = 25", "= 25 : sur le cercle"]);
    expect(mesurer("rond", 7).lignes[2]).toBe("< 25 : dedans");
    expect(mesurer("rond", 0).lignes[2]).toBe("> 25 : dehors");
  });
});

describe("les trois portes (des7, monde du hasard)", () => {
  it("le meneur ouvre toujours une porte vide qui n'est pas celle du joueur", () => {
    for (const p of lesPortes()) { expect(p.ouverte).not.toBe(p.tresor); expect(p.ouverte).not.toBe(p.choix); }
  });
  it("garder et changer se partagent les mêmes parties : chacune est gagnée d'une façon, perdue de l'autre", () => {
    for (const n of [10, 100, 300]) expect(gagneesAuxPortes(n, 0) + gagneesAuxPortes(n, 1)).toBe(n);
  });
  it("sur 300 parties, garder gagne près d'une fois sur trois, changer près de deux fois sur trois", () => {
    expect(mesurer("portes", 30).frequence).toBeCloseTo(1 / 3, 1);
    expect(mesurer("portes", 30, { strategie: 1 }).frequence).toBeCloseTo(2 / 3, 1);
    expect(mesurer("portes", 0).lignes).toEqual(["0 partie, je garde", "gagnées : 0", "fréquence : pas encore"]);
  });
});

describe("le jeu qui rapporte (des10, monde du hasard)", () => {
  it("l'espérance vaut (lot − 6) ÷ 6 ; la variance, E(X²) − E(X)²", () => {
    for (const lot of [5, 6, 7]) {
      const { esperance, variance } = loiDuGain(lot);
      expect(esperance).toBeCloseTo((lot - 6) / 6, 12);
      expect(variance).toBeCloseTo(((lot - 1) ** 2 + 5) / 6 - esperance ** 2, 12);
    }
    expect(loiDuGain(5).ecartType).toBeCloseTo(1.8634, 4);
  });
  it("le gain total est la somme des gains ; 1 000 lancers, à peu près un six sur six", () => {
    const six = lesLancers().filter((f) => f === 6).length;
    expect(six).toBe(168);
    for (const lot of [5, 6, 7]) expect(gainTotal(1000, lot)).toBe(six * lot - 1000);
    expect(gainDUnePartie(6, 5)).toBe(4); expect(gainDUnePartie(3, 5)).toBe(-1);
  });
  it("après 1 000 parties à 5 €, le joueur a perdu près de n ÷ 6 euros, et le compteur le dit", () => {
    const m = mesurer("gains", 50);
    expect(m.total).toBe(-160);
    expect(m.lignes).toEqual(["1 000 parties, ton gain : −160 €", "par partie : −0,16 €", "espérance : −0,17 €, σ ≈ 1,86 €"]);
    // À l'ouverture (« prevue: 0 »), l'espérance ne s'écrit pas : elle répondrait au pari.
    expect(mesurer("gains", 0, { prevue: 0 }).lignes).toHaveLength(2);
  });
});

describe("les sept modes, branchés sur les mondes de leurs îles", () => {
  it("chaque monde garde ses modes d'avant et gagne les siens", () => {
    expect(HASARD.modes).toEqual(["evenements", "echantillons", "dispersion", "correlation", "portes", "gains"]);
    for (const [mode, monde] of Object.entries(MONDE_DU_MODE)) expect(MONDES_A_CURSEUR[monde].modes, monde).toContain(mode);
    expect(MODES_DE_LA_PREMIERE).toEqual(Object.keys(MONDE_DU_MODE));
  });
  it("leurs valeurs de réglage sont celles par défaut, et aucun nom ne dépasse 14 signes", () => {
    expect(VALEURS_PAR_DEFAUT.lot.map((v) => v.valeur)).toEqual([5, 6, 7]);
    for (const cle of ["recette", "premier", "finesse", "couple", "vecteur", "ligne", "strategie", "lot"]) for (const v of VALEURS_PAR_DEFAUT[cle]) expect(v.nom.length, v.nom).toBeLessThanOrEqual(14);
  });
  it("les modes d'avant mesurent comme avant", () => {
    const r = HASARD.regler({ mode: "evenements" }, {});
    expect(HASARD.mesures(r, "evenements", 0, HASARD.etatDeDepart(r, "evenements")).lignes.length).toBeGreaterThan(0);
  });
  it("se contrôlent dans une fiche, avec leurs réglages et leurs objectifs", () => {
    expect(controlerLAtelier(atelier("marches", { reglages: [{ cle: "premier", nom: "Le départ" }], objectif: { corps: "c", mode: "arreter", mesure: { cle: "ecart", max: 0.01 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("propre", { reglages: [{ cle: "finesse", nom: "Le pas" }], objectif: { corps: "c", mode: "arreter", reglages: { finesse: 10 }, mesure: { cle: "x", min: 0.99, max: 1.01 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("racines", { objectif: { corps: "c", mode: "arreter", mesure: { cle: "ecart", max: 0.001 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("scalaire", { reglages: [{ cle: "vecteur", nom: "La flèche u" }], objectif: { corps: "c", mode: "arreter", reglages: { vecteur: 2 }, mesure: { cle: "scalaire", min: 0, max: 0 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("rond", { objectif: { corps: "c", mode: "arreter", mesure: { cle: "somme", min: 25, max: 25 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("portes", { reglages: [{ cle: "strategie", nom: "Ma façon" }], objectif: { corps: "c", reglages: { strategie: 1 }, mesure: { cle: "parties", min: 200 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("gains", { reglages: [{ cle: "lot", nom: "Le lot" }], objectif: { corps: "c", mesure: { cle: "esperance", min: 0, max: 0 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("gains", { reglages: [{ cle: "recette", nom: "La recette" }] }))).toContainEqual(expect.stringContaining("recette"));
  });
  it("se dessinent sans erreur, et aucun texte ne sort de la vue", () => {
    const cas = {
      marches: [1, 2, 3].flatMap((recette) => [100, 0, 6].map((premier) => ({ recette, premier }))),
      propre: [1, 2, 10].flatMap((finesse) => [0, 1].map((vraie) => ({ finesse, vraie }))),
      racines: [1, 2, 3, 4].map((couple) => ({ couple })),
      scalaire: [1, 2, 3].map((vecteur) => ({ vecteur })),
      rond: [4, 1, 6].map((ligne) => ({ ligne })),
      portes: [0, 1].map((strategie) => ({ strategie })),
      gains: [5, 6, 7].flatMap((lot) => [0, 1].map((prevue) => ({ lot, prevue }))),
    };
    for (const [mode, choix] of Object.entries(cas)) for (const choisis of choix) {
      const W = MONDES_A_CURSEUR[MONDE_DU_MODE[mode]], r = W.regler({ mode }, choisis), g = W.geometrie(r, mode), n = crans(r, mode);
      for (let k = 0; k <= n; k += Math.max(1, Math.floor(n / 25))) {
        const s = W.ajuster(r, mode, k / n), ctx = fauxCanevas(), m = W.mesures(r, mode, s, {});
        W.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#c2408c", LARGEUR: 320, HAUTEUR: 280, outils: outilsFactices(320, 280) });
        expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " au cran " + k).toEqual([]);
      }
    }
  });
});
