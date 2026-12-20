/*
  LES ESSAIS DES TOUCHES DU CLAVIER MATHÉMATIQUE (tranche E2 bis, 10 décembre 2026)
  ================================================================================
  Ce que l'on vérifie ici, sur touches.js :
    1. le pavé « nombres exacts » a la disposition validée par Jérôme (conception, § 2) ;
    2. chaque touche fait ce qu'on attend : frapper un signe, poser une forme (une fraction,
       une racine…) avec une place pour le curseur, lancer une commande, valider ;
    3. les flèches passent d'une case à l'autre quand le curseur est au bout (ouVaLaFleche).
*/
import { describe, it, expect } from "vitest";
import { PAVE_NOMBRES_EXACTS, PAVE_CHIFFRES, ouVaLaFleche, effacementBloque } from "./touches.js";

// Toutes les touches du pavé, rangée après rangée.
const toutes = PAVE_NOMBRES_EXACTS.flat();
// La touche d'un identifiant donné.
const touche = (id) => toutes.find((t) => t.id === id);

describe("le pavé « nombres exacts »", () => {
  it("a les cinq rangées de la conception, de cinq colonnes chacune", () => {
    expect(PAVE_NOMBRES_EXACTS.map((rangee) => rangee.map((t) => t.etiquette))).toEqual([
      ["7", "8", "9", "÷", "a/b"],
      ["4", "5", "6", "×", "√"],
      ["1", "2", "3", "−", "aⁿ"],
      ["0", ",", "+", "( )"],
      ["←", "→", "⌫", "Valider"],
    ]);
    // Le 0 et Valider prennent deux colonnes : chaque rangée en fait cinq.
    for (const rangee of PAVE_NOMBRES_EXACTS) expect(rangee.reduce((somme, t) => somme + (t.largeur ?? 1), 0)).toBe(5);
    expect(toutes.filter((t) => t.largeur === 2).map((t) => t.id)).toEqual(["0", "valider"]);
  });

  it("compte 23 touches, chacune avec un identifiant à elle et un nom à lire", () => {
    expect(toutes).toHaveLength(23);
    expect(new Set(toutes.map((t) => t.id)).size).toBe(23);
    // Le nom est ce que dit un lecteur d'écran : « √ » seul ne lui dit rien.
    for (const t of toutes) expect(typeof t.nom === "string" && t.nom.length > 0, t.id).toBe(true);
    expect(touche("fraction").nom).toBe("fraction");
    expect(touche("racine").nom).toBe("racine carrée");
    expect(touche("valider").nom).toBe("valider");
  });

  it("n'a ni π ni puissance de 10 : elles viendront avec le premier exercice qui en a besoin", () => {
    for (const t of toutes) {
      expect(t.etiquette, t.id).not.toMatch(/π|10/);
      expect(t.action.latex ?? "", t.id).not.toMatch(/\\pi|10\^/);
    }
  });

  it("frappe les chiffres, la virgule, plus et moins comme le clavier de l'ordinateur", () => {
    for (let chiffre = 0; chiffre <= 9; chiffre++) {
      expect(touche(String(chiffre)).action).toEqual({ sorte: "taper", texte: String(chiffre) });
    }
    expect(touche("virgule").action).toEqual({ sorte: "taper", texte: "," });
    expect(touche("plus").action).toEqual({ sorte: "taper", texte: "+" });
    // Le signe du clavier, « - » : MathLive le lit comme un moins (« − », lui, n'est pas sur un clavier).
    expect(touche("moins").action).toEqual({ sorte: "taper", texte: "-" });
  });

  it("pose les signes × et ÷", () => {
    expect(touche("multiplier").action).toEqual({ sorte: "poser", latex: "\\times" });
    expect(touche("diviser").action).toEqual({ sorte: "poser", latex: "\\div" });
  });

  it("pose une fraction, une racine, une puissance, des parenthèses, avec une place pour le curseur", () => {
    // #@ : ce qui précède le curseur (le nombre déjà tapé) ; #? : une case vide où va le curseur ;
    // #0 : ce qui est sélectionné, ou une case vide où va le curseur.
    expect(touche("fraction").action).toEqual({ sorte: "poser", latex: "\\frac{#@}{#?}" });
    expect(touche("racine").action).toEqual({ sorte: "poser", latex: "\\sqrt{#0}" });
    expect(touche("puissance").action).toEqual({ sorte: "poser", latex: "#@^{#?}" });
    expect(touche("parentheses").action).toEqual({ sorte: "poser", latex: "\\left(#0\\right)" });
    for (const id of ["fraction", "racine", "puissance", "parentheses"]) expect(touche(id).action.latex, id).toMatch(/#0|#\?/);
  });

  it("recule, avance et efface par les commandes de MathLive ; Valider valide", () => {
    expect(touche("reculer").action).toEqual({ sorte: "commande", nom: "moveToPreviousChar" });
    expect(touche("avancer").action).toEqual({ sorte: "commande", nom: "moveToNextChar" });
    expect(touche("effacer").action).toEqual({ sorte: "commande", nom: "deleteBackward" });
    expect(touche("valider").action).toEqual({ sorte: "valider" });
  });

  it("ne se modifie pas par mégarde", () => {
    expect(Object.isFrozen(PAVE_NOMBRES_EXACTS)).toBe(true);
    for (const rangee of PAVE_NOMBRES_EXACTS) expect(Object.isFrozen(rangee)).toBe(true);
    for (const t of toutes) expect(Object.isFrozen(t) && Object.isFrozen(t.action), t.id).toBe(true);
  });
});

describe("les flèches, d'une case à l'autre (ouVaLaFleche)", () => {
  const avancer = touche("avancer").action;
  const reculer = touche("reculer").action;

  it("→ au bout de la case x passe au début de la case y", () => {
    expect(ouVaLaFleche(avancer, { position: 3, dernier: 3 }, 0, 2)).toEqual({ sorte: "champ", rang: 1, bout: "debut" });
  });
  it("→ ailleurs que tout au bout reste dans la case (MathLive avance, ou sort d'une fraction)", () => {
    expect(ouVaLaFleche(avancer, { position: 1, dernier: 3 }, 0, 2)).toEqual({ sorte: "dans-le-champ" });
  });
  it("→ au bout de la dernière case, ou d'une case seule, reste dans la case", () => {
    expect(ouVaLaFleche(avancer, { position: 3, dernier: 3 }, 1, 2)).toEqual({ sorte: "dans-le-champ" });
    expect(ouVaLaFleche(avancer, { position: 3, dernier: 3 }, 0, 1)).toEqual({ sorte: "dans-le-champ" });
  });
  it("← au début de la case y revient au bout de la case x", () => {
    expect(ouVaLaFleche(reculer, { position: 0, dernier: 3 }, 1, 2)).toEqual({ sorte: "champ", rang: 0, bout: "fin" });
  });
  it("← ailleurs qu'au début, ou au début de la première case, reste dans la case", () => {
    expect(ouVaLaFleche(reculer, { position: 2, dernier: 3 }, 1, 2)).toEqual({ sorte: "dans-le-champ" });
    expect(ouVaLaFleche(reculer, { position: 0, dernier: 3 }, 0, 2)).toEqual({ sorte: "dans-le-champ" });
  });
  it("dans une case vide, → passe à la suivante et ← revient à la précédente", () => {
    expect(ouVaLaFleche(avancer, { position: 0, dernier: 0 }, 0, 2)).toEqual({ sorte: "champ", rang: 1, bout: "debut" });
    expect(ouVaLaFleche(reculer, { position: 0, dernier: 0 }, 1, 2)).toEqual({ sorte: "champ", rang: 0, bout: "fin" });
  });
  it("les autres touches restent dans la case, même au bout", () => {
    for (const id of ["effacer", "7", "fraction", "valider"]) {
      expect(ouVaLaFleche(touche(id).action, { position: 0, dernier: 0 }, 1, 2), id).toEqual({ sorte: "dans-le-champ" });
      expect(ouVaLaFleche(touche(id).action, { position: 3, dernier: 3 }, 0, 2), id).toEqual({ sorte: "dans-le-champ" });
    }
  });
});

/*
  ⌫ BLOQUÉ (constat du banc, 10 décembre 2026). Après a/b, 7, ⌫, ⌫ dans une case vide (ou a/b,
  ←, ⌫) : MathLive sort le curseur devant la fraction, et ⌫ n'efface plus rien. Il reste une fraction vide, que
  l'élève ne peut plus retirer. La règle : quand ⌫ ne change plus rien et qu'il ne reste aucun
  chiffre, la case se vide.
*/
describe("⌫ qui ne peut plus rien effacer (effacementBloque)", () => {
  const effacer = touche("effacer").action;
  it("une fraction ou une racine vide, que ⌫ ne change plus : la case se vide", () => {
    expect(effacementBloque(effacer, "\\frac{}{\\placeholder{}}", "\\frac{}{\\placeholder{}}")).toBe(true);
    expect(effacementBloque(effacer, "\\frac{\\placeholder{}}{\\placeholder{}}", "\\frac{\\placeholder{}}{\\placeholder{}}")).toBe(true);
    expect(effacementBloque(effacer, "\\left(\\right)", "\\left(\\right)")).toBe(true);
  });
  it("⌫ qui a effacé quelque chose : rien de plus", () => {
    expect(effacementBloque(effacer, "\\frac{7}{\\placeholder{}}", "\\frac{}{\\placeholder{}}")).toBe(false);
    // Sans chiffre non plus : ⌫ a retiré le « + », la fraction vide reste à remplir.
    expect(effacementBloque(effacer, "\\frac{}{}+", "\\frac{}{}")).toBe(false);
  });
  it("un chiffre reste : on ne vide pas (⌫ a peut-être seulement déplacé le curseur)", () => {
    expect(effacementBloque(effacer, "\\frac{7}{}", "\\frac{7}{}")).toBe(false);
    expect(effacementBloque(effacer, "72", "72")).toBe(false);
  });
  it("une case déjà vide, ou une autre touche : rien", () => {
    expect(effacementBloque(effacer, "", "")).toBe(false);
    expect(effacementBloque(touche("avancer").action, "\\frac{}{}", "\\frac{}{}")).toBe(false);
    expect(effacementBloque(touche("7").action, "\\frac{}{}", "\\frac{}{}")).toBe(false);
  });
});

describe("le pavé « chiffres » du CE2 (la séance commune, 20 décembre 2026)", () => {
  it("dix chiffres, effacer, deux flèches, Valider ; aucun signe d'opération ; cinq colonnes par rangée", () => {
    expect(PAVE_CHIFFRES.map((rangee) => rangee.map((t) => t.etiquette))).toEqual([
      ["7", "8", "9", "⌫"], ["4", "5", "6", "←", "→"], ["1", "2", "3", "0"], ["Valider"],
    ]);
    for (const rangee of PAVE_CHIFFRES) expect(rangee.reduce((somme, t) => somme + (t.largeur ?? 1), 0)).toBe(5);
    const ids = PAVE_CHIFFRES.flat().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of PAVE_CHIFFRES.flat()) if (t.action.sorte === "taper") expect(t.action.texte).toMatch(/^[0-9]$/);
    expect(PAVE_CHIFFRES.flat().some((t) => t.action.sorte === "poser")).toBe(false);
    expect(Object.isFrozen(PAVE_CHIFFRES)).toBe(true);
  });
});
