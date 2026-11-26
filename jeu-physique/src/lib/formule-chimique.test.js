/*
  TESTS DE L'ANALYSEUR DE FORMULES (zone Chimiodex)
  Chaque test est une phrase : ce que le joueur écrit, et ce que le jeu doit en comprendre.
*/
import { describe, it, expect } from "vitest";
import {
  AUCUNE, nettoyer, estAucune, lireFormule, lireTerme, lireCote, lireEquation, compterAtomes,
  cleDesAtomes, memesAtomes, comparerLesComptes, memesTermes, ecrireCote, decouper, appuyer, effacer
} from "./formule-chimique.js";

// Tape une suite de touches à partir d'un texte vide : taper("2", "H", "2") → "2 H2".
function taper(...touches) {
  return touches.reduce((texte, touche) => appuyer(texte, touche), "");
}

describe("lire une molécule", () => {
  it("compte les atomes de l'eau, du méthane, du dioxyde de carbone", () => {
    expect(lireFormule("H2O")).toEqual({ formule: "H2O", atomes: { H: 2, O: 1 } });
    expect(lireFormule("CH4").atomes).toEqual({ C: 1, H: 4 });
    expect(lireFormule("CO2").atomes).toEqual({ C: 1, O: 2 });
  });
  it("additionne un élément écrit deux fois : le méthanol CH3OH a quatre hydrogènes", () => {
    expect(lireFormule("CH3OH").atomes).toEqual({ C: 1, H: 4, O: 1 });
  });
  it("lit un indice à deux chiffres : le glucose", () => {
    expect(lireFormule("C6H12O6").atomes).toEqual({ C: 6, H: 12, O: 6 });
  });
  it("accepte les petits chiffres en bas et les espaces", () => {
    expect(lireFormule(" H₂O ").atomes).toEqual({ H: 2, O: 1 });
    expect(lireFormule("C H 4").formule).toBe("CH4");
  });
  it("explique une minuscule au lieu de planter", () => {
    expect(lireFormule("h2o").erreur).toBe("Un symbole s'écrit en majuscule : H, pas h.");
  });
  it("refuse un élément qui n'est pas dans le jeu", () => {
    expect(lireFormule("NaCl").erreur).toContain("n'est pas un élément du jeu (C, H, N, O)");
  });
  it("refuse un indice zéro, un chiffre en tête, un signe inconnu, un texte vide", () => {
    expect(lireFormule("H0").erreur).toContain("Un indice commence à 1");
    expect(lireFormule("2H").erreur).toContain("commence par un symbole");
    expect(lireFormule("H2(O)").erreur).toContain("Je ne sais pas lire");
    expect(lireFormule("").erreur).toBe("Il n'y a rien à lire.");
  });
  it("lit un autre jeu d'éléments si on le lui donne", () => {
    expect(lireFormule("NaCl", ["Na", "Cl"]).atomes).toEqual({ Na: 1, Cl: 1 });
  });
});

describe("lire un terme et un côté d'équation", () => {
  it("sépare le coefficient de la molécule", () => {
    expect(lireTerme("2 H2O")).toEqual({ coef: 2, formule: "H2O", atomes: { H: 2, O: 1 } });
    expect(lireTerme("O2").coef).toBe(1);
    expect(lireTerme("12CO2").coef).toBe(12);
  });
  it("refuse un coefficient nul ou tout seul", () => {
    expect(lireTerme("0 H2").erreur).toBe("Un coefficient commence à 1.");
    expect(lireTerme("3").erreur).toBe("Il manque la molécule après le coefficient 3.");
  });
  it("lit plusieurs termes séparés par +", () => {
    const { termes } = lireCote("CO2 + 2 H2O");
    expect(termes.map((t) => [t.coef, t.formule])).toEqual([[1, "CO2"], [2, "H2O"]]);
  });
  it("signale un + sans rien derrière, et une flèche égarée", () => {
    expect(lireCote("CO2 + ").erreur).toBe("Il manque une molécule à côté d'un +.");
    expect(lireCote("H2 -> H2O").erreur).toContain("Pas de flèche ici");
  });
});

describe("lire une équation entière", () => {
  it("lit les deux côtés, avec l'une ou l'autre flèche", () => {
    for (const texte of ["CH4 + 2 O2 -> CO2 + 2 H2O", "CH4 + 2 O2 → CO2 + 2 H2O", "CH4+2O2=CO2+2H2O"]) {
      const eq = lireEquation(texte);
      expect(ecrireCote(eq.reactifs)).toBe("CH4 + 2 O2");
      expect(ecrireCote(eq.produits)).toBe("CO2 + 2 H2O");
    }
  });
  it("dit ce qui manque", () => {
    expect(lireEquation("2 H2 + O2").erreur).toContain("Il manque la flèche");
    expect(lireEquation("2 H2 + O2 ->").erreur).toBe("Il n'y a rien après la flèche.");
    expect(lireEquation("-> H2O").erreur).toBe("Il n'y a rien avant la flèche.");
    expect(lireEquation("H2 -> O2 -> H2O").erreur).toBe("Une seule flèche par équation.");
  });
});

describe("compter et comparer : la règle de Lavoisier", () => {
  it("le coefficient multiplie les indices", () => {
    expect(compterAtomes(lireCote("2 H2O").termes)).toEqual({ H: 4, O: 2 });
    expect(compterAtomes(lireCote("2 CH3OH + 3 O2").termes)).toEqual({ C: 2, H: 8, O: 8 });
  });
  it("une équation juste a les mêmes atomes des deux côtés", () => {
    const eq = lireEquation("2 C2H6 + 7 O2 -> 4 CO2 + 6 H2O");
    expect(memesAtomes(compterAtomes(eq.reactifs), compterAtomes(eq.produits))).toBe(true);
  });
  it("la clé ne dépend pas de l'ordre d'écriture : CH3OH et CH4O sont la même molécule", () => {
    expect(cleDesAtomes(lireFormule("CH3OH").atomes)).toBe("C1H4O1");
    expect(memesAtomes(lireFormule("CH3OH").atomes, lireFormule("OCH4").atomes)).toBe(true);
    expect(memesAtomes({ H: 2, O: 0 }, { H: 2 })).toBe(true);
  });
  it("le tableau avant / après montre l'élément qui ne tombe pas juste", () => {
    const avant = compterAtomes(lireCote("2 H2 + O2").termes);
    const apres = compterAtomes(lireCote("H2O").termes);
    expect(comparerLesComptes(avant, apres)).toEqual([
      { element: "H", avant: 4, apres: 2, egal: false },
      { element: "O", avant: 2, apres: 1, egal: false }
    ]);
  });
  it("le tableau range le carbone d'abord, et garde un élément apparu d'un seul côté", () => {
    const lignes = comparerLesComptes({ O: 2, C: 1 }, { N: 1, C: 1 });
    expect(lignes.map((l) => l.element)).toEqual(["C", "N", "O"]);
    expect(lignes.map((l) => l.egal)).toEqual([true, false, false]);
  });
  it("les mêmes termes dans un autre ordre sont la même réponse", () => {
    const a = lireCote("CO2 + 2 H2O").termes;
    expect(memesTermes(a, lireCote("2 H2O + CO2").termes)).toBe(true);
    expect(memesTermes(a, lireCote("H2O + CO2 + H2O").termes)).toBe(true);
    expect(memesTermes(a, lireCote("CO2 + H2O").termes)).toBe(false);
    expect(memesTermes(a, lireCote("2 CO2 + 4 H2O").termes)).toBe(false);
  });
});

describe("découper pour afficher", () => {
  it("distingue le coefficient de l'indice", () => {
    expect(decouper("2 H2 + O2 -> 2 H2O").map((m) => m.sorte + ":" + m.texte)).toEqual([
      "coefficient:2", "symbole:H", "indice:2", "plus:+", "symbole:O", "indice:2",
      "fleche:→", "coefficient:2", "symbole:H", "indice:2", "symbole:O"
    ]);
  });
  it("supporte un texte en cours d'écriture", () => {
    expect(decouper("CH4 + ").map((m) => m.sorte)).toEqual(["symbole", "symbole", "indice", "plus"]);
    expect(decouper("2 ")).toEqual([{ sorte: "coefficient", texte: "2" }]);
    expect(decouper("")).toEqual([]);
  });
  it("rend tel quel ce qu'il ne connaît pas", () => {
    expect(decouper("aucune")).toEqual([{ sorte: "autre", texte: "aucune" }]);
  });
});

describe("écrire au fil des touches", () => {
  it("un chiffre en début de terme est un coefficient, après un symbole c'est un indice", () => {
    expect(taper("2", "H", "2")).toBe("2 H2");
    expect(taper("C", "H", "4", "+", "2", "O", "2")).toBe("CH4 + 2 O2");
  });
  it("écrit l'équation entière dans le texte convenu", () => {
    const texte = taper("C", "H", "4", "+", "2", "O", "2", "→", "C", "O", "2", "+", "2", "H", "2", "O");
    expect(texte).toBe("CH4 + 2 O2 -> CO2 + 2 H2O");
    expect(lireEquation(texte).erreur).toBeUndefined();
  });
  it("écrit un coefficient et un indice à deux chiffres", () => {
    expect(taper("1", "2", "H", "2")).toBe("12 H2");
    expect(taper("C", "6", "H", "1", "2", "O", "6")).toBe("C6H12O6");
  });
  it("met en majuscule une lettre tapée au clavier, ignore une lettre hors du jeu", () => {
    expect(taper("h", "2", "o")).toBe("H2O");
    expect(taper("H", "x", "z")).toBe("H");
  });
  it("ne commence pas par zéro, mais l'accepte dans un nombre", () => {
    expect(taper("0")).toBe("");
    expect(taper("H", "0")).toBe("H");
    expect(taper("1", "0", "H", "1", "0")).toBe("10 H10");
  });
  it("ne pose un + ou une flèche qu'après une molécule, et une seule flèche", () => {
    expect(taper("+")).toBe("");
    expect(taper("H", "2", "+", "+")).toBe("H2 + ");
    expect(taper("2", "+")).toBe("2 ");
    expect(taper("H", "2", "→", "→")).toBe("H2 -> ");
    expect(taper("H", "2", "→", "H", "→")).toBe("H2 -> H");
  });
  it("« aucune » remplace tout, et s'efface dès qu'on écrit autre chose", () => {
    expect(taper("H", "O", AUCUNE)).toBe(AUCUNE);
    expect(appuyer(AUCUNE, "H")).toBe("H");
    expect(estAucune(" Aucune ")).toBe(true);
    expect(estAucune("H2")).toBe(false);
  });
});

describe("effacer", () => {
  it("retire ce que la dernière touche avait posé", () => {
    expect(effacer("H2")).toBe("H");
    expect(effacer("H2 + ")).toBe("H2");
    expect(effacer("H2 -> ")).toBe("H2");
    expect(effacer("H2 + 2 ")).toBe("H2 + ");
    expect(effacer("12 ")).toBe("1 ");
    expect(effacer(AUCUNE)).toBe("");
    expect(effacer("")).toBe("");
  });
  it("défait une saisie entière, touche après touche", () => {
    const touches = ["2", "C", "2", "H", "6", "+", "7", "O", "2", "→", "4", "C", "O", "2"];
    let texte = "";
    const etats = [texte];
    for (const t of touches) { texte = appuyer(texte, t); etats.push(texte); }
    while (etats.length > 1) {
      const attendu = etats[etats.length - 2];
      expect(effacer(etats.pop())).toBe(attendu);
    }
  });
});

describe("nettoyer", () => {
  it("remet le texte au propre", () => {
    expect(nettoyer("  2 H₂  +  O₂ → 2 H₂O ")).toBe("2 H2 + O2 -> 2 H2O");
    expect(nettoyer(null)).toBe("");
  });
});
