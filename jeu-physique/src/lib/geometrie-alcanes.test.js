/*
  Vérifie la forme en volume des alcanes et des molécules à groupe (geometrie-alcanes.js) : le compte des
  atomes (CₙH₂ₙ₊₂), les longueurs de liaison, et l'angle du tétraèdre, 109,5°, autour de chaque carbone à
  quatre liaisons simples. Et que molecule-3d.js sait les dessiner.
*/
import { describe, it, expect } from "vitest";
import {
  ANGLE_DU_TETRAEDRE, LONGUEURS, placesLibres,
  geometrieAlcane, geometrieDuSquelette, geometrieAvecGroupe, geometrieDuVolume,
} from "./geometrie-alcanes.js";
import { preparerLeModele, dessinDuModele } from "./molecule-3d.js";

const DEGRES = 180 / Math.PI;
const place = (g, i) => g.geometrie[i].slice(1);
const distance = (g, i, j) => Math.hypot(...place(g, i).map((v, k) => v - place(g, j)[k]));
const voisins = (g, i) => g.liaisons.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a));
const angle = (g, centre, a, b) => {
  const u = place(g, a).map((v, k) => v - place(g, centre)[k]);
  const v = place(g, b).map((w, k) => w - place(g, centre)[k]);
  const cos = u.reduce((s, x, k) => s + x * v[k], 0) / (Math.hypot(...u) * Math.hypot(...v));
  return Math.acos(Math.max(-1, Math.min(1, cos))) * DEGRES;
};
const compte = (g) => {
  const n = {};
  for (const [s] of g.geometrie) n[s] = (n[s] ?? 0) + 1;
  return n;
};
// Tous les angles entre deux liaisons d'un même atome.
const anglesAutour = (g, i) => {
  const v = voisins(g, i), angles = [];
  for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) angles.push(angle(g, i, v[a], v[b]));
  return angles;
};
const carbonesA4Voisins = (g) => g.geometrie.map((a, i) => i).filter((i) => g.geometrie[i][0] === "C" && voisins(g, i).length === 4);

// Aucune paire d'atomes non liés n'est plus proche que deux atomes liés : rien ne se chevauche.
function sansChevauchement(g) {
  const lies = new Set(g.liaisons.map(([a, b]) => a + "-" + b).concat(g.liaisons.map(([a, b]) => b + "-" + a)));
  for (let i = 0; i < g.geometrie.length; i++) {
    for (let j = i + 1; j < g.geometrie.length; j++) {
      if (!lies.has(i + "-" + j)) expect(distance(g, i, j), i + " et " + j).toBeGreaterThan(1.5);
    }
  }
}

describe("les places libres autour d'un carbone", () => {
  it("sans voisin, quatre places à 109,5° deux à deux", () => {
    const p = placesLibres([]);
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
      expect(Math.acos(p[a].reduce((s, x, k) => s + x * p[b][k], 0)) * DEGRES).toBeCloseTo(109.47, 1);
    }
  });
  it("l'angle du tétraèdre vaut 109,47°", () => {
    expect(ANGLE_DU_TETRAEDRE * DEGRES).toBeCloseTo(109.47, 2);
  });
});

describe("les alcanes", () => {
  it("le méthane : un carbone, quatre hydrogènes, quatre liaisons à 109,5°", () => {
    const g = geometrieAlcane(1);
    expect(compte(g)).toEqual({ C: 1, H: 4 });
    expect(g.liaisons).toHaveLength(4);
    for (const a of anglesAutour(g, 0)) expect(a).toBeCloseTo(109.47, 1);
    for (const h of voisins(g, 0)) expect(distance(g, 0, h)).toBeCloseTo(LONGUEURS.CH, 3);
  });

  it("de un à huit carbones, CₙH₂ₙ₊₂, tous les angles du carbone à 109,5°", () => {
    for (let n = 1; n <= 8; n++) {
      const g = geometrieAlcane(n);
      expect(compte(g), "n = " + n).toEqual({ C: n, H: 2 * n + 2 });
      // Une molécule d'un seul tenant, sans cycle : autant de liaisons que d'atomes, moins un.
      expect(g.liaisons).toHaveLength(3 * n + 1);
      expect(carbonesA4Voisins(g)).toHaveLength(n);
      for (const c of carbonesA4Voisins(g)) for (const a of anglesAutour(g, c)) expect(a, "n = " + n).toBeCloseTo(109.47, 1);
      for (const [a, b] of g.liaisons) {
        const cc = g.geometrie[a][0] === "C" && g.geometrie[b][0] === "C";
        expect(distance(g, a, b)).toBeCloseTo(cc ? LONGUEURS.CC : LONGUEURS.CH, 3);
      }
      sansChevauchement(g);
    }
  });

  it("le butane et l'isobutane : la même formule, C₄H₁₀, deux enchaînements", () => {
    const butane = geometrieAlcane(4);
    const isobutane = geometrieAlcane(4, { ramifie: true });
    expect(compte(isobutane)).toEqual({ C: 4, H: 10 });
    expect(compte(butane)).toEqual(compte(isobutane));
    // Le carbone central de l'isobutane est lié à trois carbones ; aucun carbone du butane ne l'est.
    const voisinsCarbones = (g, i) => voisins(g, i).filter((j) => g.geometrie[j][0] === "C").length;
    expect(g4(isobutane).map((i) => voisinsCarbones(isobutane, i)).sort()).toEqual([1, 1, 1, 3]);
    expect(g4(butane).map((i) => voisinsCarbones(butane, i)).sort()).toEqual([1, 1, 2, 2]);
    for (const c of carbonesA4Voisins(isobutane)) for (const a of anglesAutour(isobutane, c)) expect(a).toBeCloseTo(109.47, 1);
    sansChevauchement(isobutane);
    function g4(g) { return g.carbones; }
  });

  it("les trois isomères de C₅H₁₂, du squelette", () => {
    for (const squelette of [{ chaine: 5 }, { chaine: 4, methyles: [1] }, { chaine: 3, methyles: [1, 1] }]) {
      const g = geometrieDuSquelette(squelette);
      expect(compte(g), JSON.stringify(squelette)).toEqual({ C: 5, H: 12 });
      for (const c of carbonesA4Voisins(g)) for (const a of anglesAutour(g, c)) expect(a).toBeCloseTo(109.47, 1);
      sansChevauchement(g);
    }
  });

  it("refuse ce qui n'existe pas", () => {
    expect(() => geometrieAlcane(0)).toThrow();
    expect(() => geometrieAlcane(3, { ramifie: true })).toThrow();
    expect(() => geometrieDuSquelette({ chaine: 4, methyles: [0] })).toThrow();
  });
});

describe("les molécules à groupe caractéristique", () => {
  it("l'éthanol, l'acide éthanoïque, l'éthanamine : les bons comptes", () => {
    expect(compte(geometrieAvecGroupe(2, "OH"))).toEqual({ C: 2, H: 6, O: 1 });
    expect(compte(geometrieAvecGroupe(2, "COOH"))).toEqual({ C: 2, H: 4, O: 2 });
    expect(compte(geometrieAvecGroupe(2, "NH2"))).toEqual({ C: 2, H: 7, N: 1 });
    expect(compte(geometrieAvecGroupe(1, "COOH"))).toEqual({ C: 1, H: 2, O: 2 });
    expect(compte(geometrieAvecGroupe(3, null))).toEqual({ C: 3, H: 8 });
  });

  it("de un à cinq carbones, chaque carbone à quatre liaisons garde ses 109,5°, rien ne se chevauche", () => {
    for (const groupe of ["OH", "COOH", "NH2"]) {
      for (let n = 1; n <= 5; n++) {
        const g = geometrieAvecGroupe(n, groupe);
        for (const c of carbonesA4Voisins(g)) for (const a of anglesAutour(g, c)) expect(a, groupe + " " + n).toBeCloseTo(109.47, 1);
        sansChevauchement(g);
      }
    }
  });

  it("le –COOH : un carbone à trois voisins à 120°, une liaison double vers l'un des oxygènes", () => {
    const g = geometrieAvecGroupe(2, "COOH");
    const c = g.groupe[0];
    expect(g.geometrie[c][0]).toBe("C");
    expect(voisins(g, c)).toHaveLength(3);
    for (const a of anglesAutour(g, c)) expect(a).toBeCloseTo(120, 1);
    const doubles = g.liaisons.filter(([, , ordre]) => ordre === 2);
    expect(doubles).toHaveLength(1);
    expect(g.geometrie[doubles[0][1]][0]).toBe("O");
    // Le groupe : le carbone, ses deux oxygènes et l'hydrogène de l'acide.
    expect(g.groupe.map((i) => g.geometrie[i][0]).sort()).toEqual(["C", "H", "O", "O"]);
  });

  it("l'azote de l'amine : ses trois liaisons à 109,5°, le doublet prend la quatrième place", () => {
    const g = geometrieAvecGroupe(2, "NH2");
    const n = g.groupe[0];
    expect(voisins(g, n)).toHaveLength(3);
    for (const a of anglesAutour(g, n)) expect(a).toBeCloseTo(109.47, 1);
  });

  it("refuse un groupe inconnu", () => {
    expect(() => geometrieAvecGroupe(2, "SH")).toThrow();
  });
});

describe("les volumes des cartes, dessinés par molecule-3d.js", () => {
  it("geometrieDuVolume lit les deux sortes de description", () => {
    expect(compte(geometrieDuVolume({ alcane: 1 }))).toEqual({ C: 1, H: 4 });
    expect(compte(geometrieDuVolume({ alcane: 4, ramifie: true }))).toEqual({ C: 4, H: 10 });
    expect(compte(geometrieDuVolume({ groupe: "COOH", carbones: 2 }))).toEqual({ C: 2, H: 4, O: 2 });
    expect(() => geometrieDuVolume({ cycle: 6 })).toThrow();
  });

  it("le modèle se prépare et se dessine : une boule par atome, un bâton par liaison", () => {
    for (const g of [geometrieAlcane(1), geometrieAlcane(4), geometrieAlcane(4, { ramifie: true }), geometrieAvecGroupe(2, "COOH")]) {
      const modele = preparerLeModele(g.geometrie, g.liaisons);
      const formes = dessinDuModele(modele, 0.4, 0.3);
      expect(formes.filter((f) => f.sorte === "boule")).toHaveLength(g.geometrie.length);
      // Une liaison double fait deux bâtons.
      const batons = g.liaisons.reduce((s, [, , ordre]) => s + ordre, 0);
      expect(formes.filter((f) => f.sorte === "baton")).toHaveLength(batons);
    }
  });
});
