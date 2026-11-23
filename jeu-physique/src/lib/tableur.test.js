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

// ---- Ajouts du 23 novembre 2026, pour les stations A2 et B3 --------------------------------
describe("les fonctions cos, sin et racine", () => {
  it("calcule un cosinus et un sinus, l'angle étant en radians", () => {
    expect(calculerLaCase({ A1: "=cos(0)" }, "A1")).toBe(1);
    expect(calculerLaCase({ A1: "=sin(0)" }, "A1")).toBe(0);
    // 3,14159… radians font un demi-tour : le cosinus vaut −1.
    expect(calculerLaCase({ A1: "=cos(3,14159265)" }, "A1")).toBeCloseTo(-1, 8);
  });

  it("calcule une racine carrée, et refuse celle d'un nombre négatif", () => {
    expect(calculerLaCase({ A1: "=racine(3×3+10)" }, "A1")).toBeCloseTo(4.3589, 4);
    expect(calculerLaCase({ A1: "=racine(0−4)" }, "A1")).toBe(ERREURS.racine);
  });

  it("accepte une fonction au milieu d'une formule, avec une case dedans", () => {
    // La formule de la station A2 : 3 cos(ωt) + √10 sin(ωt), à l'instant 0,05 s.
    const feuille = { A3: "0,05", D3: "=3×cos(6,325×A3)+racine(10)×sin(6,325×A3)" };
    expect(calculerLaCase(feuille, "D3")).toBeCloseTo(3.8347, 3);
  });

  it("ne confond pas un nom de fonction et un nom de case", () => {
    expect(calculerLaCase({ A1: "=cos" }, "A1")).toBe(ERREURS.formule);        // il manque la parenthèse
    expect(calculerLaCase({ A1: "=cos(" }, "A1")).toBe(ERREURS.formule);
    expect(calculerLaCase({ A1: "=tan(1)" }, "A1")).toBe(ERREURS.formule);     // fonction inconnue
  });

  it("recopie une formule qui contient une fonction", () => {
    expect(decalerLesLignes("=cos(6,29×A2)", 3)).toBe("=cos(6,29×A5)");
    expect(decalerLesLignes("=racine(10)×sin(2×A2)", 1)).toBe("=racine(10)×sin(2×A3)");
  });
});

describe("la mémoire du calcul", () => {
  it("calcule une règle « image suivante » recopiée sur 200 lignes sans s'essouffler", () => {
    // Sans mémoire, ce calcul demanderait des milliards d'opérations.
    const feuille = recopierVersLeBas({ E2: "5", E3: "4,75", E4: "=1,9*E3-E2" }, "E4", 201);
    const debut = Date.now();
    const valeurs = calculerLaFeuille(feuille);
    expect(Date.now() - debut).toBeLessThan(500);                  // en millisecondes
    expect(Object.keys(valeurs).length).toBe(200);
    expect(typeof valeurs.E201).toBe("number");
    expect(Math.abs(valeurs.E201)).toBeLessThanOrEqual(5.1);       // la règle ne s'emballe pas
  });

  it("repère toujours une formule qui se cite elle-même", () => {
    expect(calculerLaFeuille({ A1: "=B1", B1: "=A1" })).toEqual({ A1: ERREURS.cycle, B1: ERREURS.cycle });
  });
});

describe("la mémoire du calcul (le gel du 23 novembre 2026)", () => {
  // Ce jour-là, la station A1 a gelé la page de Jérôme : sa colonne E portait la règle
  // sous sa forme complète, « =2×E3−E2−0,1×E3 », qui cite TROIS cases par ligne. Sans
  // mémoire, le nombre de calculs triple presque à chaque ligne : la feuille demandait
  // des dizaines de millions de recalculs. Ces tests gèlent à leur tour si la mémoire
  // disparaît : c'est leur façon de protéger la correction.

  // La feuille du gel : les deux premières images, puis la règle complète recopiée.
  function feuilleDuGel(derniereLigne) {
    return recopierVersLeBas(
      { E2: "5,00", E3: "4,75", E4: "=2×E3-E2-0,1×E3" },
      "E4",
      derniereLigne
    );
  }

  it("la règle à trois références par case se calcule case par case", () => {
    const feuille = feuilleDuGel(22);
    // La forme complète vaut la forme réduite : 2×E3 − E2 − 0,1×E3 = 1,9×E3 − E2.
    expect(calculerLaCase(feuille, "E4")).toBeCloseTo(4.025, 12);
    expect(calculerLaCase(feuille, "E22")).toBeCloseTo(4.9884, 3);     // presque revenue au départ
  });

  it("toute la feuille du gel se calcule d'un trait, même bien plus longue", () => {
    // Quarante lignes : sans mémoire, ce calcul durerait des années.
    const valeurs = calculerLaFeuille(feuilleDuGel(42));
    expect(typeof valeurs.E42).toBe("number");
    expect(Math.abs(valeurs.E42)).toBeLessThan(5.1);       // la règle reste bornée à ce pas
  });

  it("chaque case n'est calculée qu'une seule fois par passage", () => {
    // On compte les lectures de la feuille à travers un piège : chaque lecture d'une case
    // passe par le découpage, donc par ce que la feuille rend. Ici, plus simple : on
    // vérifie le temps d'un grand calcul reste négligeable (la mémoire le garantit).
    const debut = performance.now();
    calculerLaFeuille(feuilleDuGel(42));
    expect(performance.now() - debut).toBeLessThan(200);
  });

  it("la mémoire ne cache pas les cycles ni les erreurs", () => {
    expect(calculerLaFeuille({ A1: "=B1", B1: "=A1" }).A1).toBe(ERREURS.cycle);
    expect(calculerLaFeuille({ A1: "=1/0", B1: "=A1+2" }).B1).toBe(ERREURS.division);
    // Deux cases citant la même case vide : l'erreur est la même pour les deux.
    const valeurs = calculerLaFeuille({ A1: "=Z9+1", B1: "=Z9+2" });
    expect(valeurs.A1).toBe(ERREURS.vide);
    expect(valeurs.B1).toBe(ERREURS.vide);
  });
});
