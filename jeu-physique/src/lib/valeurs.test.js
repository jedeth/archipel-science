/*
  TESTS DES VALEURS ET DE LEUR ORIGINE
  ====================================
  Un test est un petit programme qui vérifie qu'un autre programme fait ce qu'on attend.
  On les lance tous avec la commande "npm test".

    describe("…")  regroupe des tests qui portent sur le même sujet ;
    it("…")        décrit un comportement attendu, en une phrase ;
    expect(a).toBe(b)  vérifie que a vaut exactement b ; sinon le test échoue.
*/
import { describe, it, expect } from "vitest";
import {
  creerValeurLue, creerValeurAdmise, creerValeurCalculee,
  genealogie, formaterNombre, enTexte, enLatex
} from "./valeurs.js";

describe("l'origine d'une valeur", () => {
  it("une valeur lue porte l'origine « lue »", () => {
    const lecture = creerValeurLue({ symbole: "\\ell_0", nom: "position", nombre: 12, unite: "cm", decimales: 1 });
    expect(lecture.origine).toBe("lue");
    expect(lecture.parents.length).toBe(0);
  });

  it("une valeur admise porte l'origine « admise »", () => {
    const masse = creerValeurAdmise({ symbole: "m", nom: "masse marquée", nombre: 100, unite: "g" });
    expect(masse.origine).toBe("admise");
  });

  it("une valeur calculée garde ses parents", () => {
    const a = creerValeurLue({ symbole: "a", nom: "a", nombre: 16.9, unite: "cm", decimales: 1 });
    const b = creerValeurLue({ symbole: "b", nom: "b", nombre: 12, unite: "cm", decimales: 1 });
    const x = creerValeurCalculee({ symbole: "x", nom: "allongement", nombre: 4.9, unite: "cm", decimales: 1, parents: [a, b] });
    expect(x.origine).toBe("calculee");
    expect(x.parents).toEqual([a, b]);
  });

  it("on ne peut pas créer une valeur calculée sans parents", () => {
    expect(() => creerValeurCalculee({ symbole: "x", nom: "x", nombre: 1, unite: "cm" })).toThrow();
  });

  it("deux valeurs créées ont des numéros différents", () => {
    const a = creerValeurAdmise({ symbole: "m", nom: "m", nombre: 100, unite: "g" });
    const b = creerValeurAdmise({ symbole: "m", nom: "m", nombre: 100, unite: "g" });
    expect(a.id).not.toBe(b.id);
  });
});

describe("la généalogie d'une valeur", () => {
  it("remonte jusqu'aux valeurs lues, sans doublon", () => {
    const l0 = creerValeurLue({ symbole: "\\ell_0", nom: "à vide", nombre: 12, unite: "cm", decimales: 1 });
    const l1 = creerValeurLue({ symbole: "\\ell_1", nom: "chargé", nombre: 16.9, unite: "cm", decimales: 1 });
    const l2 = creerValeurLue({ symbole: "\\ell_2", nom: "chargé", nombre: 21.8, unite: "cm", decimales: 1 });
    const x1 = creerValeurCalculee({ symbole: "x_1", nom: "allongement", nombre: 4.9, unite: "cm", decimales: 1, parents: [l1, l0] });
    const x2 = creerValeurCalculee({ symbole: "x_2", nom: "allongement", nombre: 9.8, unite: "cm", decimales: 1, parents: [l2, l0] });
    // Une valeur imaginaire qui dépend des deux allongements : l0 est un ancêtre commun.
    const somme = creerValeurCalculee({ symbole: "s", nom: "somme", nombre: 14.7, unite: "cm", decimales: 1, parents: [x1, x2] });

    const ancetres = genealogie(somme);
    expect(ancetres.length).toBe(5);                       // x1, l1, l0, x2, l2
    expect(ancetres.filter((v) => v === l0).length).toBe(1); // l0 n'est compté qu'une fois
  });

  it("une valeur lue n'a pas d'ancêtre", () => {
    const l0 = creerValeurLue({ symbole: "\\ell_0", nom: "à vide", nombre: 12, unite: "cm" });
    expect(genealogie(l0)).toEqual([]);
  });
});

describe("l'écriture d'une valeur", () => {
  it("un nombre s'écrit avec une virgule", () => {
    expect(formaterNombre(16.9, 1)).toBe("16,9");
    expect(formaterNombre(12, 1)).toBe("12,0");
    expect(formaterNombre(100, 0)).toBe("100");
  });

  it("une valeur s'écrit en texte et en LaTeX", () => {
    const l1 = creerValeurLue({ symbole: "\\ell_1", nom: "position", nombre: 16.9, unite: "cm", decimales: 1 });
    expect(enTexte(l1)).toBe("16,9 cm");
    expect(enLatex(l1)).toBe("\\ell_1 = 16{,}9\\,\\mathrm{cm}");
  });
});

// Épisode 6a : une unité « % » doit être écrite \% pour KaTeX (sinon tout ce qui suit est un commentaire).
import { creerValeurAdmise as admise6a, nombreEnLatex as enLatex6a } from "./valeurs.js";
describe("une valeur en pourcentage", () => {
  it("écrit le signe % comme LaTeX l'attend", () => {
    const v = admise6a({ symbole: "a", nom: "part", nombre: 0.17, unite: "%", decimales: 2 });
    expect(enLatex6a(v)).toBe("0{,}17\\,\\mathrm{\\%}");
  });
});

// Épisode 7 : les puissances de 10.
import { creerValeurLue as lue7, nombreEnLatex as latex7, enTexte as texte7, formaterScientifique } from "./valeurs.js";
describe("une valeur en notation scientifique", () => {
  it("s'écrit avec une puissance de 10, en texte et en LaTeX", () => {
    const f = lue7({ symbole: "f", nom: "fréquence", nombre: 8.6522e13, unite: "Hz", decimales: 2, scientifique: true });
    expect(texte7(f)).toBe("8,65 × 10¹³ Hz");
    expect(latex7(f)).toBe("8{,}65\\times 10^{13}\\,\\mathrm{Hz}");
  });
  it("gère les exposants négatifs et l'arrondi de la mantisse", () => {
    expect(formaterScientifique(1.156e-14, 2)).toBe("1,16 × 10⁻¹⁴");
    expect(formaterScientifique(9.999e13, 2)).toBe("1,00 × 10¹⁴");
  });
});

describe("une unité en micromètres", () => {
  it("écrit µ avec \\mu, que KaTeX sait dessiner", () => {
    const v = lue7({ symbole: "\\lambda", nom: "longueur d'onde", nombre: 3.465, unite: "µm", decimales: 3 });
    expect(latex7(v)).toBe("3{,}465\\,\\mathrm{}\\mu\\mathrm{m}");
  });
});

// ---- Épisode V4 : les degrés Celsius --------------------------------------------------------
import { creerValeurAdmise as admiseV4, nombreEnLatex as latexV4, enTexte as texteV4 } from "./valeurs.js";

describe("les degrés Celsius (épisode V4)", () => {
  const temperature = admiseV4({ symbole: "\\theta", nom: "température de l'air", nombre: 15.9, unite: "°C", decimales: 1, detail: "relevée en 1822" });
  it("en texte simple, le signe ° reste tel quel", () => {
    expect(texteV4(temperature)).toBe("15,9 °C");
  });
  it("en LaTeX, le signe ° devient un petit rond en exposant", () => {
    expect(latexV4(temperature)).toBe("15{,}9\\,\\mathrm{}^{\\circ}\\mathrm{C}");
  });
});
