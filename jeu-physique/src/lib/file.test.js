/*
  TESTS DE file.js
  ================
  On vérifie la règle des voisins, et les durées que le chronomètre de l'épisode V2 doit
  afficher (LIGNES-VAGUE-FEU-SCENARIOS.md, section 1.1). Ces durées sortent du même calcul
  pas à pas que celui de l'application : si un test passe ici, l'écran affichera ce nombre.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  PAS_DE_CALCUL, creerFile, milieuDesVoisines, forceSurLaMasse, celerite, dureeDUnIntervalle, bosse, unPas, chronometrer, filePoussee
} from "./file.js";

// La file de l'épisode : masses de 100 g, ressorts de 4 N/m, 2 cm entre deux masses.
const RAIDEUR = 4;
const MASSE = 0.1;
const ECART = 2;                 // en centimètres
// Les réglages du poussoir de l'épisode : un geste de 2 s, sur une file de 60 masses.
function poussoir(changements = {}) {
  return { raideur: RAIDEUR, masse: MASSE, nombre: 60, dureeDuGeste: 2, hauteur: 1, reperes: [5, 15], ...changements };
}
// Ce que lit le chronomètre : la durée arrondie au centième de seconde.
function lue(mesure) { return Math.round(mesure.duree * 100) / 100; }

describe("file : la règle des voisins", () => {
  it("le milieu des voisines", () => {
    expect(milieuDesVoisines([0, 5, 2], 1)).toBe(1);
    expect(milieuDesVoisines([1, 0, 3, 9], 2)).toBe(4.5);
  });
  it("une masse au milieu de ses voisines n'est tirée par rien, même sur une pente", () => {
    expect(forceSurLaMasse([0, 1, 2], 1, RAIDEUR)).toBe(0);
    expect(forceSurLaMasse([3, 5, 7], 1, RAIDEUR)).toBe(0);
  });
  it("une masse sous le milieu de ses voisines est tirée vers le haut, et inversement", () => {
    expect(forceSurLaMasse([1, 0, 1], 1, RAIDEUR)).toBeGreaterThan(0);
    expect(forceSurLaMasse([0, 1, 0], 1, RAIDEUR)).toBeLessThan(0);
  });
  it("la force vaut deux ressorts : raideur × (gauche − moi) + raideur × (droite − moi)", () => {
    const positions = [0.01, 0.004, 0.002];             // en mètres
    const unParUn = RAIDEUR * (positions[0] - positions[1]) + RAIDEUR * (positions[2] - positions[1]);
    expect(forceSurLaMasse(positions, 1, RAIDEUR)).toBeCloseTo(unParUn, 12);
  });
});

describe("file : la formule", () => {
  it("la célérité : 12,65 cm/s ; quatre fois plus raide, deux fois plus vite", () => {
    expect(celerite(ECART, RAIDEUR, MASSE)).toBeCloseTo(12.649, 3);
    expect(celerite(ECART, 4 * RAIDEUR, MASSE)).toBeCloseTo(2 * celerite(ECART, RAIDEUR, MASSE), 10);
    expect(celerite(ECART, RAIDEUR, MASSE / 4)).toBeCloseTo(2 * celerite(ECART, RAIDEUR, MASSE), 10);
  });
  it("un intervalle est franchi en racine(m ÷ k) : 0,158 s, la période divisée par 2π", () => {
    expect(dureeDUnIntervalle(RAIDEUR, MASSE)).toBeCloseTo(0.1581, 4);
    const periode = 2 * Math.PI * Math.sqrt(MASSE / RAIDEUR);
    expect(dureeDUnIntervalle(RAIDEUR, MASSE)).toBeCloseTo(periode / (2 * Math.PI), 12);
    expect(ECART / dureeDUnIntervalle(RAIDEUR, MASSE)).toBeCloseTo(celerite(ECART, RAIDEUR, MASSE), 10);
  });
});

describe("file : le geste du poussoir", () => {
  it("part de zéro, monte à 1 au milieu du geste, revient à zéro", () => {
    expect(bosse(0, 2)).toBe(0);
    expect(bosse(1, 2)).toBeCloseTo(1, 12);
    expect(bosse(2, 2)).toBe(0);
    expect(bosse(-1, 2)).toBe(0);
    expect(bosse(5, 2)).toBe(0);
    expect(bosse(0.5, 2)).toBeCloseTo(0.5, 12);
  });
});

describe("file : un pas de calcul", () => {
  it("au repos, rien ne bouge", () => {
    const file = creerFile(10);
    for (let n = 0; n < 100; n += 1) { unPas(file, { raideur: RAIDEUR, masse: MASSE }, 0); }
    expect(file.positions.every((p) => p === 0)).toBe(true);
    expect(file.temps).toBeCloseTo(100 * PAS_DE_CALCUL, 10);
  });
  it("la main déplace la première masse, et la dernière reste au mur", () => {
    const file = creerFile(10);
    for (let n = 0; n < 2000; n += 1) { unPas(file, { raideur: RAIDEUR, masse: MASSE }, 1); }
    expect(file.positions[0]).toBe(1);
    expect(file.positions[9]).toBe(0);
    expect(file.positions[1]).not.toBe(0);                 // la voisine a été entraînée
  });
});

describe("file : ce que lit le chronomètre", () => {
  it("dix intervalles en 1,58 s, soit 12,7 cm/s", () => {
    const mesure = chronometrer(poussoir());
    expect(lue(mesure)).toBe(1.58);
    expect(10 * ECART / lue(mesure)).toBeCloseTo(12.7, 1);
    // À 0,1 % de la formule.
    expect(mesure.duree).toBeCloseTo(10 * dureeDUnIntervalle(RAIDEUR, MASSE), 2);
  });
  it("poussée deux fois plus fort : exactement la même durée", () => {
    const douce = chronometrer(poussoir());
    const forte = chronometrer(poussoir({ hauteur: 2 }));
    expect(forte.duree).toBeCloseTo(douce.duree, 10);
    expect(forte.depart).toBeCloseTo(douce.depart, 10);
  });
  it("ressorts de 16 N/m : 0,80 s ; masses de 25 g : 0,80 s ; les deux : 0,40 s", () => {
    expect(lue(chronometrer(poussoir({ raideur: 16 })))).toBe(0.8);
    expect(lue(chronometrer(poussoir({ masse: 0.025 })))).toBe(0.8);
    expect(lue(chronometrer(poussoir({ raideur: 16, masse: 0.025 })))).toBe(0.4);
  });
  it("le défi : trente intervalles en 4,80 s, pour 4,74 s prévues (1,3 % de plus)", () => {
    const mesure = chronometrer(poussoir({ reperes: [2, 32] }));
    expect(lue(mesure)).toBe(4.8);
    const prevue = 30 * dureeDUnIntervalle(RAIDEUR, MASSE);
    expect(prevue).toBeCloseTo(4.74, 2);
    expect(mesure.duree / prevue - 1).toBeCloseTo(0.012, 2);
  });
  it("la longueur de la file ne change rien, tant que rien ne revient du bout", () => {
    const courte = chronometrer(poussoir({ nombre: 60 }));
    const longue = chronometrer(poussoir({ nombre: 90 }));
    expect(longue.duree).toBeCloseTo(courte.duree, 6);
  });
  it("un geste bref (une demi-seconde) donne un sommet en retard : 1,65 s (« ce qu'on admet »)", () => {
    expect(lue(chronometrer(poussoir({ dureeDuGeste: 0.5 })))).toBe(1.65);
  });
  it("une bosse qui n'atteint pas les repères n'est pas chronométrée", () => {
    expect(chronometrer(poussoir({ nombre: 12 }))).toBe(null);
  });
});

describe("file : une bosse à l'arrêt", () => {
  it("3 secondes après le départ, le sommet est près de la masse 13, et rien n'a atteint la masse 30", () => {
    const file = filePoussee({ raideur: RAIDEUR, masse: MASSE, nombre: 60, dureeDuGeste: 2, hauteur: 1 }, 3);
    expect(file.temps).toBeCloseTo(3, 6);
    // indexOf(Math.max(...)) : le numéro de la masse la plus haute.
    const sommet = file.positions.indexOf(Math.max(...file.positions));
    expect(sommet).toBeGreaterThanOrEqual(12);
    expect(sommet).toBeLessThanOrEqual(13);
    expect(Math.abs(file.positions[30])).toBeLessThan(0.001);
  });
});
