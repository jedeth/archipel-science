/*
  LES TESTS DU PETIT TABLEUR
  ==========================
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  ERREURS, nomDeCase, lireLeNom, estUneFormule,
  calculerLaCase, calculerLaFeuille, decalerLesLignes, recopierVersLeBas,
} from "./tableur.js";

// Le début de la feuille de la station A1 : les quatre premières images du film.
const FILM = { A2: "0", B2: "5", B3: "4,75", B4: "4,03", B5: "2,91" };

// Un raccourci : ce que vaut une formule écrite dans une case de passage.
function vaut(formule, feuille = FILM) {
  return calculerLaCase({ ...feuille, Z1: formule }, "Z1");
}

describe("les noms de cases", () => {
  it("se fabriquent et se défont", () => {
    expect(nomDeCase("B", 3)).toBe("B3");
    expect(lireLeNom("C12")).toEqual({ lettre: "C", ligne: 12 });
    expect(lireLeNom("3B")).toBe(null);
    expect(lireLeNom("b3")).toBe(null);
  });
});

describe("ce qui est écrit dans une case", () => {
  it("un nombre vaut ce nombre, avec une virgule ou un point", () => {
    expect(calculerLaCase(FILM, "B3")).toBe(4.75);
    expect(vaut("4.75")).toBe(4.75);
    expect(vaut("−5")).toBe(-5);
  });

  it("une case vide ne vaut rien", () => {
    expect(calculerLaCase(FILM, "C2")).toBe(null);
    expect(calculerLaCase({ C2: "  " }, "C2")).toBe(null);
  });

  it("un texte qui n'est ni un nombre ni une formule n'est pas compris", () => {
    expect(vaut("bonjour")).toBe(ERREURS.formule);
    expect(vaut("B3")).toBe(ERREURS.formule);        // un nom de case sans le signe égal
  });

  it("une formule commence par le signe égal", () => {
    expect(estUneFormule("=B3")).toBe(true);
    expect(estUneFormule(" =B3")).toBe(true);
    expect(estUneFormule("4,75")).toBe(false);
  });
});

describe("les formules", () => {
  it("la vitesse de la station A1 : =(B3-B2)/0,05 vaut −5", () => {
    expect(vaut("=(B3-B2)/0,05")).toBeCloseTo(-5, 12);
  });

  it("accepte les signes du clavier du jeu : − × ÷", () => {
    expect(vaut("=(B3−B2)÷0,05")).toBeCloseTo(-5, 12);
    expect(vaut("=1,9×B3−B2")).toBeCloseTo(4.025, 12);
  });

  it("accepte les espaces et les minuscules", () => {
    expect(vaut("= ( b3 - b2 ) / 0,05")).toBeCloseTo(-5, 12);
  });

  it("respecte les priorités : × avant +, parenthèses d'abord, puissance avant ×", () => {
    expect(vaut("=2+3*4")).toBe(14);
    expect(vaut("=(2+3)*4")).toBe(20);
    expect(vaut("=2-40*0,05^2")).toBeCloseTo(1.9, 12);
    expect(vaut("=-2^2")).toBe(-4);
    expect(vaut("=10-4-3")).toBe(3);                // de gauche à droite
    expect(vaut("=8/4/2")).toBe(1);
  });

  it("accepte un signe moins devant une case ou une parenthèse", () => {
    expect(vaut("=-40*B3")).toBeCloseTo(-190, 10);
    expect(vaut("=-(B3-B2)")).toBeCloseTo(0.25, 12);
  });

  it("une formule peut citer une case qui est elle-même une formule", () => {
    const feuille = { ...FILM, C2: "=(B3-B2)/0,05", C3: "=(B4-B3)/0,05", D2: "=(C3-C2)/0,05" };
    expect(calculerLaCase(feuille, "D2")).toBeCloseTo(-188, 8);
  });
});

describe("les erreurs", () => {
  it("une formule mal écrite affiche #?", () => {
    // (Les espaces sont ignorés : « =2 3 » se lit 23. On teste donc « =2(3) ».)
    for (const formule of ["=", "=2+", "=(2+3", "=2(3)", "=2**3", "=2$3", "=)"]) {
      expect(vaut(formule)).toBe(ERREURS.formule);
    }
  });

  it("une division par zéro affiche #DIV/0", () => {
    expect(vaut("=B3/0")).toBe(ERREURS.division);
    expect(vaut("=1/(B2-5)")).toBe(ERREURS.division);
  });

  it("citer une case vide affiche #VIDE", () => {
    expect(vaut("=B9+1")).toBe(ERREURS.vide);
  });

  it("une case qui se cite elle-même affiche #CYCLE", () => {
    expect(calculerLaCase({ A1: "=A1+1" }, "A1")).toBe(ERREURS.cycle);
    expect(calculerLaCase({ A1: "=B1", B1: "=A1" }, "A1")).toBe(ERREURS.cycle);
  });

  it("une erreur se transmet aux cases qui la citent", () => {
    expect(calculerLaCase({ A1: "=1/0", B1: "=A1+2" }, "B1")).toBe(ERREURS.division);
  });
});

describe("toute la feuille", () => {
  it("rend la valeur de chaque case écrite", () => {
    const valeurs = calculerLaFeuille({ ...FILM, C2: "=(B3-B2)/0,05", D2: "=C9" });
    expect(valeurs.B4).toBe(4.03);
    expect(valeurs.C2).toBeCloseTo(-5, 12);
    expect(valeurs.D2).toBe(ERREURS.vide);
    expect("C3" in valeurs).toBe(false);
  });
});

describe("recopier vers le bas", () => {
  it("décale les numéros de ligne des cases citées", () => {
    expect(decalerLesLignes("=(B3-B2)/0,05", 1)).toBe("=(B4-B3)/0,05");
    expect(decalerLesLignes("=1,9*E3-E2", 18)).toBe("=1,9*E21-E20");
    expect(decalerLesLignes("4,75", 3)).toBe("4,75");      // un nombre ne change pas
  });

  it("remplit les cases du dessous, sans toucher à l'ancienne feuille", () => {
    const avant = { ...FILM, C2: "=(B3-B2)/0,05" };
    const apres = recopierVersLeBas(avant, "C2", 4);
    expect(apres.C3).toBe("=(B4-B3)/0,05");
    expect(apres.C4).toBe("=(B5-B4)/0,05");
    expect("C5" in apres).toBe(false);
    expect("C3" in avant).toBe(false);
    expect(calculerLaCase(apres, "C3")).toBeCloseTo(-14.4, 10);
  });

  it("la règle de A1, recopiée, donne l'image suivante à chaque ligne", () => {
    // E2 et E3 : les deux premières images ; E4 : la règle ; puis on recopie jusqu'à E12.
    const feuille = recopierVersLeBas({ E2: "5", E3: "4,75", E4: "=1,9*E3-E2" }, "E4", 12);
    expect(calculerLaCase(feuille, "E4")).toBeCloseTo(4.025, 12);
    expect(calculerLaCase(feuille, "E5")).toBeCloseTo(2.8975, 10);
    expect(calculerLaCase(feuille, "E12")).toBeCloseTo(-4.997, 3);
  });

  it("ne fait rien si la case de départ est vide ou mal nommée", () => {
    expect(recopierVersLeBas(FILM, "C2", 5)).toBe(FILM);
    expect(recopierVersLeBas(FILM, "??", 5)).toBe(FILM);
  });
});
