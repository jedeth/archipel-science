// Les essais de l'Olympiade (13 décembre 2026) : le moule des gabarits, et les douze gabarits de vecteurs.
import { describe, it, expect } from "vitest";
import { creerHasard } from "./hasard.js";
import { fraction, couple, nombre, ouinon, texteDe, latexDe, ecart, exacte, enFractions, chiffresApresLaVirgule, ecartNul, lireUnEcart, enEcritureGiac, fabriquerItem, fabriquerLesChoix, jugerLeChoix, jugerOuiNon, jugerUneSaisie, jugerDesChamps, messageDIllisible, messageAReprendre, MESSAGE_PANNE, MESSAGE_APPROCHEE, estUneEcritureDeNombre, messageDe, fabriquerUneSerie, bilanDUneSerie, resultat, estUnResultat, affine } from "./gabarits.js";
import { GABARITS_VECTEURS, GABARIT_VECTEUR } from "./vecteurs.js";
import { GABARITS_FONCTIONS, GABARIT_FONCTION, latexDuTrinome } from "./fonctions.js";
import { NOTIONS } from "../notions/notions.js";

describe("le hasard à graine", () => {
  it("redonne la même suite pour la même graine, et des points entre −6 et 6", () => {
    const a = creerHasard(42), b = creerHasard(42);
    expect([a.entier(0, 100), a.entier(0, 100), a.entier(0, 100)]).toEqual([b.entier(0, 100), b.entier(0, 100), b.entier(0, 100)]);
    const h = creerHasard(7);
    for (let i = 0; i < 50; i++) { const p = h.point(); expect(Math.abs(p.x)).toBeLessThanOrEqual(6); expect(Math.abs(p.y)).toBeLessThanOrEqual(6); }
    expect(h.point([{ x: 0, y: 0 }])).not.toEqual({ x: 0, y: 0 });
    expect(h.entierSauf(0, 1, 0)).toBe(1);
    expect(h.melanger([1, 2, 3]).sort()).toEqual([1, 2, 3]);
  });
});

describe("les réponses", () => {
  it("écrit les fractions simplifiées, les couples et les nombres", () => {
    expect(fraction(7, 2)).toBe("7/2");
    expect(fraction(4, 2)).toBe("2");
    expect(fraction(-3, 3)).toBe("-1");
    expect(fraction(3, -2)).toBe("-3/2");
    expect(fraction(0, 3)).toBe("0");
    expect(texteDe(couple("7/2", "-1"))).toBe("(7/2 ; -1)");
    expect(latexDe(couple("7/2", "-1"))).toBe("\\left(\\frac{7}{2}\\ ;\\ -1\\right)");
    expect(latexDe(nombre("sqrt(18)"))).toBe("\\sqrt{18}");
    expect(texteDe(ouinon(true))).toBe("oui");
  });
  it("écrit la commande de l'écart et lit sa réponse", () => {
    expect(ecart("3*sqrt(2)", "sqrt(18)")).toBe("evalf((3*sqrt(2))-(sqrt(18)))");
    expect(ecartNul("0.0")).toBe(true);
    expect(ecartNul("1e-12")).toBe(true);
    expect(ecartNul("0.5")).toBe(false);
    expect(ecartNul("GIAC_ERROR")).toBe(false);
    expect(enEcritureGiac("3,5")).toBe("3.5");
    expect(enEcritureGiac("3√2")).toBe("3sqrt(2)");
  });
});

describe("les gabarits de vecteurs", () => {
  it("sont douze, avec un nom, une notion connue de la carte des notions, et un ou deux modes", () => {
    expect(GABARITS_VECTEURS).toHaveLength(12);
    for (const g of GABARITS_VECTEURS) {
      expect(g.id).toMatch(/^vec-[a-z-]+$/);
      expect(g.nom.length).toBeGreaterThan(8);
      expect(NOTIONS[g.notion], g.id).toBeDefined();
      // Un gabarit joue sa notion : elle ne peut pas être un talon (src/notions/talons.js). Si
      // c'en est un, sa ligne doit passer de talons.js dans le fichier de sa discipline.
      expect(NOTIONS[g.notion].talon, `${g.id} vise un talon`).toBe(false);
      expect(g.modes.length).toBeGreaterThanOrEqual(1);
    }
    expect(new Set(GABARITS_VECTEURS.map((g) => g.id)).size).toBe(12);
  });

  it("fabriquent, pour cent graines, des items bien formés dont les erreurs connues diffèrent de l'attendu", () => {
    for (const g of GABARITS_VECTEURS) {
      for (let graine = 1; graine <= 100; graine++) {
        const item = fabriquerItem(g, graine);
        expect(item.gabarit).toBe(g.id);
        expect(item.enonce, g.id).toMatch(/\?/);
        expect(item.figure.points.length, g.id).toBeGreaterThanOrEqual(1);
        expect(["couple", "nombre", "ouinon", "choix"], g.id).toContain(item.attendu.sorte);
        for (const e of item.erreurs) {
          expect(texteDe(e.valeur), g.id + " " + e.code).not.toBe(texteDe(item.attendu));
          expect(e.message.length, g.id + " " + e.code).toBeGreaterThan(20);
        }
        if (item.mode === "qcm") {
          expect(item.choix.length, g.id).toBeGreaterThanOrEqual(2);
          expect(item.choix.filter((c) => c.juste), g.id).toHaveLength(1);
          expect(new Set(item.choix.map((c) => texteDe(c.reponse))).size, g.id).toBe(item.choix.length);
          if (item.attendu.sorte === "couple" || item.attendu.sorte === "nombre") expect(item.choix, g.id).toHaveLength(4);
        }
      }
    }
  });

  it("redonnent le même item pour la même graine", () => {
    const a = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 123), b = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 123);
    expect(a).toEqual(b);
  });

  it("gardent les nombres tirés (coefficients), pour que l'engin ne redonne pas le même exercice", () => {
    const a = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 123);
    expect(Object.keys(a.coefficients).sort()).toEqual(["A", "B"]);
    // Les coefficients s'écrivent en JSON et se relisent pareils : c'est ainsi que l'engin les compare.
    expect(JSON.parse(JSON.stringify(a.coefficients))).toEqual(a.coefficients);
    expect(fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 124).coefficients).not.toEqual(a.coefficients);
  });

  it("les coordonnées d'un vecteur : B − A, et les trois erreurs nommées", () => {
    const item = GABARIT_VECTEUR["vec-coordonnees"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } });
    expect(item.attendu).toEqual(couple(3, 3));
    expect(item.erreurs.map((e) => e.code)).toEqual(["SIGNE", "ECHANGE", "SOMME"]);
    expect(texteDe(item.erreurs[0].valeur)).toBe("(-3 ; -3)");
    expect(texteDe(item.erreurs[2].valeur)).toBe("(7 ; 5)");
  });

  it("le milieu, le centre de gravité et la distance sont exacts", () => {
    expect(GABARIT_VECTEUR["vec-milieu"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } }).attendu).toEqual(couple("7/2", "5/2"));
    expect(GABARIT_VECTEUR["vec-gravite"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 }, C: { x: -1, y: 3 } }).attendu).toEqual(couple("2", "8/3"));
    expect(GABARIT_VECTEUR["vec-distance"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } }).attendu).toEqual(nombre("sqrt(18)"));
    expect(GABARIT_VECTEUR["vec-distance"].construire({ A: { x: 0, y: 0 }, B: { x: 3, y: 4 } }).attendu).toEqual(nombre("5"));
    const d = GABARIT_VECTEUR["vec-distance"].construire({ A: { x: 2, y: 1 }, B: { x: 5, y: 4 } });
    expect(messageDe(d, "SANS-RACINE")).toContain("√18");
  });

  it("la colinéarité et l'alignement répondent par oui ou non, avec le déterminant expliqué", () => {
    const col = GABARIT_VECTEUR["vec-colineaires"].construire({ u: { x: 2, y: 1 }, v: { x: -4, y: -2 } });
    expect(col.attendu).toEqual(ouinon(true));
    expect(col.explication).toContain("= 0");
    const pas = GABARIT_VECTEUR["vec-alignes"].construire({ A: { x: 0, y: 0 }, B: { x: 2, y: 1 }, C: { x: 1, y: 3 } });
    expect(pas.attendu).toEqual(ouinon(false));
    expect(jugerOuiNon(pas, false).juste).toBe(true);
    // Le QCM d'un oui/non n'a que deux choix.
    const item = fabriquerItem(GABARIT_VECTEUR["vec-alignes"], 5);
    expect(item.choix).toHaveLength(2);
  });

  it("le parallélogramme ABCD : D = A + C − B", () => {
    const item = GABARIT_VECTEUR["vec-parallelogramme"].construire({ A: { x: 0, y: 0 }, B: { x: 3, y: 1 }, C: { x: 4, y: 4 } });
    expect(item.attendu).toEqual(couple(1, 3));
  });

  it("un QCM se juge sans Giac, et nomme l'erreur choisie", () => {
    const item = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], 9, "qcm");
    const juste = item.choix.findIndex((c) => c.juste);
    expect(jugerLeChoix(item, juste)).toEqual({ juste: true, erreur: null });
    const faux = item.choix.findIndex((c) => c.erreur === "SIGNE");
    if (faux >= 0) expect(jugerLeChoix(item, faux)).toEqual({ juste: false, erreur: "SIGNE" });
    expect(jugerLeChoix(item, 99).juste).toBe(false);
  });
});

describe("une série", () => {
  it("fait dix items, chaque gabarit au plus une fois, les modes en alternance, la même série pour la même graine", () => {
    const serie = fabriquerUneSerie(GABARITS_VECTEURS, 2026);
    expect(serie).toHaveLength(10);
    expect(new Set(serie.map((i) => i.gabarit)).size).toBe(10);
    expect(serie.every((i) => ["qcm", "saisie"].includes(i.mode))).toBe(true);
    expect(fabriquerUneSerie(GABARITS_VECTEURS, 2026).map((i) => i.graine)).toEqual(serie.map((i) => i.graine));
    expect(fabriquerUneSerie(GABARITS_VECTEURS, 2027).map((i) => i.gabarit)).not.toEqual(serie.map((i) => i.gabarit));
  });
  it("fait son bilan", () => {
    const bilan = bilanDUneSerie([{ gabarit: "a", nom: "A", juste: true }, { gabarit: "a", nom: "A", juste: false }, { gabarit: "b", nom: "B", juste: true }]);
    expect(bilan).toEqual({ justes: 2, total: 3, passees: 0, parGabarit: { a: { nom: "A", justes: 1, total: 2 }, b: { nom: "B", justes: 1, total: 1 } } });
  });
  it("une question passée (Giac en panne) ne compte pas dans le bilan, mais se compte à part", () => {
    const bilan = bilanDUneSerie([
      { gabarit: "a", nom: "A", juste: true },
      { gabarit: "a", nom: "A", passee: true },
      { gabarit: "b", nom: "B", passee: true },
      { gabarit: "c", nom: "C", juste: false },
    ]);
    expect(bilan).toEqual({ justes: 1, total: 2, passees: 2, parGabarit: { a: { nom: "A", justes: 1, total: 1 }, c: { nom: "C", justes: 0, total: 1 } } });
    expect(bilanDUneSerie([{ gabarit: "a", nom: "A", passee: true }])).toEqual({ justes: 0, total: 0, passees: 1, parGabarit: {} });
  });
});

describe("les gabarits de fonctions", () => {
  it("écrivent un trinôme en LaTeX sans 1x ni + −3", () => {
    expect(latexDuTrinome(1, -3, 1)).toBe("x^2-3x+1");
    expect(latexDuTrinome(-2, 0, 5)).toBe("-2x^2+5");
    expect(latexDuTrinome(0, 1, -4)).toBe("x-4");
    expect(latexDuTrinome(0, -1, 0)).toBe("-x");
    expect(latexDuTrinome(0, 0, 0)).toBe("0");
  });

  it("sont douze, avec une notion connue, et fabriquent cent items bien formés chacun, avec une courbe à dessiner", () => {
    expect(GABARITS_FONCTIONS).toHaveLength(12);
    expect(new Set(GABARITS_FONCTIONS.map((g) => g.id)).size).toBe(12);
    for (const g of GABARITS_FONCTIONS) {
      expect(NOTIONS[g.notion], g.id).toBeDefined();
      // Un gabarit joue sa notion : elle ne peut pas être un talon (src/notions/talons.js). Si
      // c'en est un, sa ligne doit passer de talons.js dans le fichier de sa discipline.
      expect(NOTIONS[g.notion].talon, `${g.id} vise un talon`).toBe(false);
      for (let graine = 1; graine <= 100; graine++) {
        const item = fabriquerItem(g, graine);
        expect(item.enonce, g.id).toMatch(/[?.]$/);   // une question, ou une consigne (« Calcule f(3). »)
        expect(item.figure.courbes.length, g.id).toBeGreaterThanOrEqual(1);
        expect(typeof item.figure.courbes[0].f, g.id).toBe("function");
        expect(Number.isFinite(item.figure.courbes[0].f(2)), g.id).toBe(true);
        for (const e of item.erreurs) expect(texteDe(e.valeur), g.id + " " + e.code).not.toBe(texteDe(item.attendu));
        if (item.mode === "qcm") {
          expect(item.choix.filter((c) => c.juste), g.id).toHaveLength(1);
          expect(new Set(item.choix.map((c) => texteDe(c.reponse))).size, g.id).toBe(item.choix.length);
        }
      }
    }
  });

  it("calculent juste : image, antécédent, sommet, signe, modèle", () => {
    const image = GABARIT_FONCTION["fct-image"].construire({ a: 2, b: -3, c: 1, x0: -3 });
    expect(image.attendu).toEqual(nombre(28));
    expect(texteDe(image.erreurs[0].valeur)).toBe("-8");          // (−3)² pris pour −9
    const ant = GABARIT_FONCTION["fct-antecedent"].construire({ a: 2, b: 1, k: 6 });
    expect(ant.attendu).toEqual(nombre("5/2"));
    expect(GABARIT_FONCTION["fct-extremum"].construire({ a: 1, s: 2, v: -3 }).attendu).toEqual(couple(2, -3));
    const signe = GABARIT_FONCTION["fct-signe-affine"].construire({ a: -2, b: 3 });
    expect(signe.attendu.texte).toBe("]−∞ ; 3/2]");
    const produit = GABARIT_FONCTION["fct-tableau-signes"].construire({ p: -3, q: 2 });
    expect(produit.attendu.texte).toBe("[-3 ; 2]");
    expect(produit.enonce).toContain("(x + 3)(x - 2)");
    expect(GABARIT_FONCTION["fct-modele"].construire({ v: 130 }).attendu).toEqual(nombre(169));
    expect(GABARIT_FONCTION["fct-nombre-de-solutions"].construire({ s: 0, v: 1, k: -1 }).attendu).toEqual(nombre(0));
    const lecture = GABARIT_FONCTION["fct-lecture-antecedents"].construire({ s: 1, d: 2, v: -1 });
    expect(lecture.attendu.texte).toBe("-1 et 3");
  });

  it("une série de fonctions se fabrique comme une série de vecteurs", () => {
    const serie = fabriquerUneSerie(GABARITS_FONCTIONS, 31);
    expect(serie).toHaveLength(10);
    expect(new Set(serie.map((i) => i.gabarit)).size).toBe(10);
  });
});

/*
  UN FAUX GIAC, pour les essais de la correction. Il reçoit la commande « evalf((a)-(b)) » et
  calcule l'écart comme le ferait Giac pour des nombres, des fractions et des racines. Une
  lettre dans la réponse donne un résultat qui n'est pas un nombre (Giac garde le symbole) ;
  une parenthèse qui manque donne un message d'erreur (comme Giac).
  Depuis la tranche E2 ter (11 décembre 2026), il reçoit aussi « simplify((a)-(b)), la
  comparaison exacte : il rend « 0 » quand l'écart calculé ici est nul (à 10⁻¹⁵ près, l'erreur
  d'arrondi de JavaScript), et sinon l'écart écrit comme le vrai Giac l'écrit, « expression=valeur ».
  Le vrai Giac calcule exactement ; il a été essayé à part, sur les mêmes commandes (registre).
  Limite : ce faux Giac calcule en nombres à virgule ; un nombre de seize chiffres après la
  virgule (3,3333333333333333 pour 10/3) lui paraîtrait exact, pas au vrai. Aucun essai n'en a.
*/
function fauxGiac() {
  const commandes = [];
  const interroger = async (commande) => {
    commandes.push(commande);
    const morceaux = /^(evalf|simplify)\(\((.*)\)-\((.*)\)\)$/.exec(commande);
    if (morceaux === null) throw new Error("commande inattendue : " + commande);
    const [, sorte, a, b] = morceaux;
    if (/[a-rt-z]/i.test(a.replace(/sqrt/g, ""))) return `${a}-${b}`;
    const enJs = (texte) => texte.replace(/(\d)sqrt/g, "$1*sqrt").replace(/sqrt\(/g, "Math.sqrt(");
    try {
      // Les textes viennent des essais eux-mêmes : les évaluer ainsi est sans danger ici.
      const valeur = Function(`"use strict"; return (${enJs(a)}) - (${enJs(b)});`)();
      if (sorte === "simplify") return Math.abs(valeur) < 1e-15 ? "0" : `(${a})-(${b})=${valeur}`;
      // Le vrai Giac écrit un nombre à virgule avec douze chiffres significatifs : 3,6 − 3,5 lui
      // donne « 0.1 » tout rond, quand JavaScript calcule 0.10000000000000009 (relecture d'E2 ter).
      return String(Number(valeur.toPrecision(12)));
    } catch {
      return "GIAC_ERROR: syntax error";
    }
  };
  return { interroger, commandes };
}

describe("la correction d'une réponse tapée", () => {
  // Un item fait à la main : un couple, une erreur connue de la même sorte, une d'une autre sorte.
  const itemCouple = {
    attendu: couple("7/2", "-1"),
    erreurs: [
      { code: "SIGNE", valeur: couple("-7/2", "1"), message: "Le signe." },
      { code: "AUTRE", valeur: nombre("5"), message: "Une autre sorte." },
    ],
  };
  const itemNombre = { attendu: nombre("sqrt(18)"), erreurs: [{ code: "RACINE", valeur: nombre("18"), message: "La racine oubliée." }] };

  it("lit l'écart que Giac rend, ou rien s'il n'a pas rendu un nombre", () => {
    expect(lireUnEcart("0.0")).toBe(0);
    expect(lireUnEcart(" 1e-12 ")).toBe(1e-12);
    expect(lireUnEcart("-0.5")).toBe(-0.5);
    expect(lireUnEcart("")).toBe(null);
    expect(lireUnEcart("abc-3.0")).toBe(null);
    expect(lireUnEcart("undef")).toBe(null);
    expect(lireUnEcart("infinity")).toBe(null);
    expect(lireUnEcart("GIAC_ERROR: syntax error")).toBe(null);
    // Un texte vide n'est plus un écart nul (Number("") vaut 0).
    expect(ecartNul("")).toBe(false);
  });

  it("juste : la réponse vaut l'attendu, écrite autrement", async () => {
    expect(await jugerUneSaisie(itemCouple, { x: "3,5", y: "−1" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie(itemNombre, { n: "3√2" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
  });

  it("faux, et l'erreur nommée quand elle est connue", async () => {
    expect(await jugerUneSaisie(itemCouple, { x: "-7/2", y: "1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: "SIGNE" });
    expect(await jugerUneSaisie(itemNombre, { n: "18" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: "RACINE" });
  });

  it("faux sans erreur nommée, et une erreur d'une autre sorte n'est pas essayée", async () => {
    const giac = fauxGiac();
    expect(await jugerUneSaisie(itemCouple, { x: "1", y: "1" }, giac.interroger)).toEqual({ verdict: "faux", erreur: null });
    expect(giac.commandes.some((c) => c.includes("(5)"))).toBe(false);
    // Une valeur approchée n'est pas la valeur exacte : depuis E2 ter, elle a son propre verdict
    // (essais plus bas) ; 4,5 est trop loin de √18 pour en être une, elle est fausse.
    expect(await jugerUneSaisie(itemNombre, { n: "4,5" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: null });
  });

  it("illisible : une lettre, une parenthèse qui manque, une case vide, même si l'autre case est juste", async () => {
    expect(await jugerUneSaisie(itemCouple, { x: "abc", y: "-1" }, fauxGiac().interroger)).toEqual({ verdict: "illisible", erreur: null });
    expect(await jugerUneSaisie(itemCouple, { x: "7/2", y: "(1" }, fauxGiac().interroger)).toEqual({ verdict: "illisible", erreur: null });
    expect(await jugerUneSaisie(itemNombre, { n: "" }, fauxGiac().interroger)).toEqual({ verdict: "illisible", erreur: null });
  });

  it("illisible sans demander à Giac : ce qui n'est pas l'écriture d'un nombre ne lui est jamais envoyé (relecture de E2)", async () => {
    // Le vrai Giac est indulgent : il ferme une parenthèse oubliée (« (1 » vaut 1), s'arrête à
    // une parenthèse en trop (« 1)+(2 » vaut 3), connaît e et pi, et GARDE une affectation
    // (« x:=3 », puis « x » vaut 3 pour toutes les questions suivantes). Le faux Giac de ces
    // essais ne fait rien de tout cela : on vérifie donc que ces textes ne lui arrivent pas.
    for (const tape of ["x:=3", "x", "1)+(2", "3/2)", "((3/2", "(1", ")1(", "e", "pi", "1e3", "3x", "2√", "√", "3;4", "i", "abc", "sqrt2", "sqrt", "  "]) {
      const giac = fauxGiac();
      expect(await jugerUneSaisie(itemNombre, { n: tape }, giac.interroger), tape).toEqual({ verdict: "illisible", erreur: null });
      expect(giac.commandes, tape).toEqual([]);
    }
    // Dans un couple, une case mal écrite suffit, même si l'autre est juste.
    const giac = fauxGiac();
    expect(await jugerUneSaisie(itemCouple, { x: "7/2", y: "x:=-1" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null });
    expect(giac.commandes).toEqual([]);
  });

  it("une écriture de nombre passe, avec les signes du clavier d'un téléphone", async () => {
    expect(await jugerUneSaisie(itemCouple, { x: "7÷2", y: "−1" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie(itemCouple, { x: "(7)/(2)", y: "-(1)" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie(itemCouple, { x: "3 , 5", y: "+(-1)" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie(itemNombre, { n: "√(18)" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie(itemNombre, { n: "sqrt(18)" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie(itemNombre, { n: "3 × √2" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
  });

  /*
    LA VALEUR EXACTE (tranche E2 ter, 11 décembre 2026, décidée par Jérôme). Une case écrite avec
    une virgule n'est juste que si elle vaut l'attendu EXACTEMENT (1,25 pour 5/4) ; tout près sans
    l'égaler, c'est une valeur approchée (4,24 pour √18) : verdict « approchee », à réécrire.
  */
  it("réécrit chaque nombre à virgule en fraction, pour que Giac calcule exactement", () => {
    expect(enFractions("4.24")).toBe("(424/100)");
    expect(enFractions("0.05")).toBe("(5/100)");
    expect(enFractions("-3.5")).toBe("-(35/10)");
    expect(enFractions("1.5*sqrt(2)+2.125")).toBe("(15/10)*sqrt(2)+(2125/1000)");
    expect(enFractions("10.0")).toBe("(100/10)");
    expect(enFractions("0.0")).toBe("(0/10)");
    // Sans virgule, rien ne change.
    expect(enFractions("7/2")).toBe("7/2");
    expect(enFractions("3*sqrt(18)")).toBe("3*sqrt(18)");
  });

  it("compte les chiffres après la virgule : le plus grand nombre dans l'écriture, 0 sans virgule", () => {
    expect(chiffresApresLaVirgule("4.24")).toBe(2);
    expect(chiffresApresLaVirgule("4.242640687")).toBe(9);
    expect(chiffresApresLaVirgule("1.5+2.125")).toBe(3);
    expect(chiffresApresLaVirgule("7/2")).toBe(0);
    expect(chiffresApresLaVirgule("sqrt(18)")).toBe(0);
  });

  it("écrit la commande de la comparaison exacte", () => {
    expect(exacte("(424/100)", "sqrt(18)")).toBe("simplify(((424/100))-(sqrt(18)))");
  });

  const itemCinqQuarts = { attendu: nombre("5/4"), erreurs: [{ code: "SIGNE", valeur: nombre("-5/4"), message: "Le signe." }] };
  const itemTiers = { attendu: couple("10/3", "-1"), erreurs: [] };

  it("une décimale exacte est juste : 1,25 pour 5/4, 3,5 et −3,5 pour ±7/2, 9,0 pour 9", async () => {
    expect(await jugerUneSaisie(itemCinqQuarts, { n: "1,25" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie(itemCouple, { x: "3,5", y: "-1,0" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie({ attendu: nombre("9"), erreurs: [] }, { n: "9,0" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerUneSaisie({ attendu: couple("-7/2", "1"), erreurs: [] }, { x: "−3,5", y: "1" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
  });

  it("une erreur connue tapée en décimale exacte reste nommée", async () => {
    expect(await jugerUneSaisie(itemCouple, { x: "-3,5", y: "1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: "SIGNE" });
    expect(await jugerUneSaisie(itemCinqQuarts, { n: "-1,25" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: "SIGNE" });
  });

  it("une valeur approchée de la bonne réponse, à une unité du dernier chiffre près : « approchee »", async () => {
    for (const n of ["4,24", "4,25", "4,2", "4,3", "4,2426", "4,242640687"]) {
      expect(await jugerUneSaisie(itemNombre, { n }, fauxGiac().interroger), n).toEqual({ verdict: "approchee", erreur: null });
    }
    for (const n of ["1,2", "1,3"]) {
      expect(await jugerUneSaisie(itemCinqQuarts, { n }, fauxGiac().interroger), n).toEqual({ verdict: "approchee", erreur: null });
    }
    // 3,333333333 est à moins de 10⁻⁹ de 10/3 : l'ancienne règle la jugeait juste.
    for (const x of ["3,333333333", "3,33", "3,3", "3,4"]) {
      expect(await jugerUneSaisie(itemTiers, { x, y: "-1" }, fauxGiac().interroger), x).toEqual({ verdict: "approchee", erreur: null });
    }
  });

  it("trop loin pour être une valeur approchée : fausse (4,5, 4,1 et 4,23 pour √18, 1,5 pour 5/4, 3,2 pour 10/3)", async () => {
    for (const n of ["4,5", "4,1", "4,23"]) expect(await jugerUneSaisie(itemNombre, { n }, fauxGiac().interroger), n).toEqual({ verdict: "faux", erreur: null });
    expect(await jugerUneSaisie(itemCinqQuarts, { n: "1,5" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: null });
    expect(await jugerUneSaisie(itemTiers, { x: "3,2", y: "-1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: null });
  });

  /*
    RELECTURE D'E2 TER (Important) : un nombre décimal faux d'une unité sur son dernier chiffre
    n'est pas une valeur approchée, c'est un autre nombre. 3,6 pour 3,5 : la valeur exacte
    s'écrivait avec autant de chiffres. Le vrai Giac rend « 0.1 » tout rond pour 3,6 − 3,5, et
    « 0.000999999999998 » pour 1,251 − 1,25 : jugés « approchee » au hasard des arrondis.
  */
  it("un décimal faux d'une unité sur le dernier chiffre est faux, dans les deux sens (relecture d'E2 ter)", async () => {
    for (const [x, y] of [["3,6", "-1"], ["3,4", "-1"], ["3,51", "-1"], ["3,49", "-1"], ["7/2", "-0,9"], ["7/2", "-1,1"]]) {
      expect(await jugerUneSaisie(itemCouple, { x, y }, fauxGiac().interroger), `${x} ; ${y}`).toEqual({ verdict: "faux", erreur: null });
    }
    for (const n of ["3,1", "2,9", "3,0001", "2,9999", "3,00001", "2,99999"]) {
      expect(await jugerUneSaisie({ attendu: nombre("3"), erreurs: [] }, { n }, fauxGiac().interroger), n).toEqual({ verdict: "faux", erreur: null });
    }
    expect(await jugerUneSaisie({ attendu: nombre("0"), erreurs: [] }, { n: "0,1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: null });
    for (const n of ["1,251", "1,249", "1,24999", "1,25001"]) {
      expect(await jugerUneSaisie(itemCinqQuarts, { n }, fauxGiac().interroger), n).toEqual({ verdict: "faux", erreur: null });
    }
  });

  it("la marge protège de l'arrondi du vrai Giac : 1,251 − 1,25 lui donne 0.000999999999998", async () => {
    // Ce que le vrai Giac rend vraiment pour cette commande (essayé le 11 décembre 2026).
    const commeLeVrai = async (commande) => (commande.startsWith("evalf") ? "0.000999999999998" : "(1251/1000)-(5/4)=0.001");
    expect(await jugerUneSaisie(itemCinqQuarts, { n: "1,251" }, commeLeVrai)).toEqual({ verdict: "faux", erreur: null });
  });

  it("dans un couple : une case approchée et l'autre juste, approchée ; l'autre fausse, faux", async () => {
    expect(await jugerUneSaisie(itemTiers, { x: "3,33", y: "-1,0" }, fauxGiac().interroger)).toEqual({ verdict: "approchee", erreur: null });
    expect(await jugerUneSaisie(itemTiers, { x: "3,33", y: "1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: null });
    expect(await jugerUneSaisie(itemTiers, { x: "10/3", y: "1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: null });
  });

  it("la comparaison exacte n'est demandée que pour une case à virgule, tout près de l'attendu", async () => {
    let giac = fauxGiac();
    await jugerUneSaisie(itemNombre, { n: "3√2" }, giac.interroger);
    await jugerUneSaisie(itemCouple, { x: "7/2", y: "-1" }, giac.interroger);
    await jugerUneSaisie(itemNombre, { n: "4,24" }, giac.interroger);
    expect(giac.commandes.filter((c) => c.startsWith("simplify"))).toEqual([]);
    giac = fauxGiac();
    await jugerUneSaisie(itemCouple, { x: "3,5", y: "-1" }, giac.interroger);
    expect(giac.commandes.filter((c) => c.startsWith("simplify"))).toEqual(["simplify(((35/10))-(7/2))"]);
  });

  it("un attendu écrit avec une virgule passe lui aussi en fractions : 2,5 juste pour « 2.5 » (relecture d'E2 ter)", async () => {
    const giac = fauxGiac();
    expect(await jugerUneSaisie({ attendu: nombre("2.5"), erreurs: [] }, { n: "2,5" }, giac.interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(giac.commandes.filter((c) => c.startsWith("simplify"))).toEqual(["simplify(((25/10))-((25/10)))"]);
  });

  it("panne pendant la comparaison exacte : panne", async () => {
    const giac = fauxGiac();
    const casseALaComparaison = async (commande) => { if (commande.startsWith("simplify")) throw new Error("Giac s'est arrêté"); return giac.interroger(commande); };
    expect(await jugerUneSaisie(itemCinqQuarts, { n: "1,25" }, casseALaComparaison)).toEqual({ verdict: "panne", erreur: null });
  });

  it("la garde laisse toujours passer la bonne réponse, écrite comme le jeu l'écrit (cent graines, tous les gabarits tapés)", () => {
    for (const gabarit of [...GABARITS_VECTEURS, ...GABARITS_FONCTIONS].filter((g) => g.modes.includes("saisie"))) {
      for (let graine = 1; graine <= 100; graine++) {
        const { attendu } = fabriquerItem(gabarit, graine, "saisie");
        const valeurs = attendu.sorte === "couple" ? [attendu.x, attendu.y] : attendu.sorte === "nombre" ? [attendu.valeur] : [];
        for (const v of valeurs) expect(estUneEcritureDeNombre(enEcritureGiac(v)), `${gabarit.id} ${graine} ${v}`).toBe(true);
      }
    }
  });

  it("panne : Giac ne répond pas", async () => {
    const enPanne = async () => { throw new Error("Giac n'a pas pu se charger"); };
    expect(await jugerUneSaisie(itemCouple, { x: "7/2", y: "-1" }, enPanne)).toEqual({ verdict: "panne", erreur: null });
  });

  it("corrige les neuf gabarits de la séance avec leur propre attendu", async () => {
    for (const id of ["vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu", "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme"]) {
      const item = fabriquerItem(GABARIT_VECTEUR[id], 77, "saisie");
      const saisie = item.attendu.sorte === "couple" ? { x: item.attendu.x, y: item.attendu.y } : { n: item.attendu.valeur };
      expect((await jugerUneSaisie(item, saisie, fauxGiac().interroger)).verdict, id).toBe("juste");
    }
  });
});

/*
  LA CORRECTION DES CHAMPS DU CLAVIER MATHÉMATIQUE (tranche E2 bis, 10 décembre 2026).
  Les cases sont des champs MathLive : ce qu'elles donnent est du LaTeX (« \frac72 »). Il est
  traduit (../clavier/latex-vers-giac.js), puis corrigé par jugerUneSaisie, inchangée. Une case
  vide, une lettre ou une écriture que la traduction refuse ne vont jamais jusqu'à Giac, et le
  verdict dit pourquoi (raison), pour que l'écran le dise à l'élève.
*/
describe("la correction des champs du clavier mathématique", () => {
  const itemCouple = {
    attendu: couple("7/2", "-1"),
    erreurs: [{ code: "SIGNE", valeur: couple("-7/2", "1"), message: "Le signe." }],
  };
  const itemNombre = { attendu: nombre("sqrt(18)"), erreurs: [{ code: "RACINE", valeur: nombre("18"), message: "La racine oubliée." }] };

  it("juste : le LaTeX de MathLive, sous sa forme courte ou longue", async () => {
    expect(await jugerDesChamps(itemCouple, { x: "\\frac72", y: "-1" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerDesChamps(itemCouple, { x: "3{,}5", y: "\\left(-1\\right)" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerDesChamps(itemNombre, { n: "3\\sqrt2" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerDesChamps(itemNombre, { n: "\\sqrt{18}" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
  });

  it("faux, avec l'erreur nommée quand elle est connue, ou sans", async () => {
    expect(await jugerDesChamps(itemCouple, { x: "-\\frac72", y: "1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: "SIGNE" });
    expect(await jugerDesChamps(itemNombre, { n: "18" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: "RACINE" });
    expect(await jugerDesChamps(itemCouple, { x: "1", y: "1" }, fauxGiac().interroger)).toEqual({ verdict: "faux", erreur: null });
  });

  // La séance commune (20/12/2026) : Giac calcule ce qu'on tape ; un exercice qui demande un
  // résultat (resultat(…)) refuse un calcul, sans le compter ni le juger.
  it("un résultat demandé : « 42 », « -12 », « 0,001 », une fraction passent ; « 6 × 7 », « 2⁵ », une racine non", async () => {
    for (const e of ["42", "-12", "0.001", "((14)/(3))", "-((14)/(3))", "((-14)/(3))", "(-3)"]) expect(estUnResultat(e), e).toBe(true);
    for (const e of ["6*7", "2^(5)", "sqrt(13)", "3+4", "10-2", "", "-", "1.", "((1)/(2))*3"]) expect(estUnResultat(e), e).toBe(false);
    const table = { attendu: resultat(nombre(42)), erreurs: [{ code: "ADDITION", valeur: nombre(13), message: "Tu as ajouté." }] };
    expect(table.attendu).toEqual({ sorte: "nombre", valeur: "42", forme: "resultat" });
    const giac = fauxGiac();
    expect(await jugerDesChamps(table, { n: "6\\times7" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "calcul" });
    expect(await jugerDesChamps(table, { n: "2^{5}" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "calcul" });
    expect(giac.commandes).toEqual([]);
    expect(messageAReprendre({ verdict: "illisible", erreur: null, raison: "calcul" })).toBe("Écris seulement le résultat : un nombre, sans opération.");
    expect(await jugerDesChamps(table, { n: "42" }, giac.interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerDesChamps(table, { n: "13" }, giac.interroger)).toEqual({ verdict: "faux", erreur: "ADDITION" });
    // Deux cases (« ☐ x + ☐ ») : chacune doit être un résultat.
    const reduire = { attendu: resultat(affine(3, -12)), erreurs: [] };
    expect(await jugerDesChamps(reduire, { x: "3", y: "-4\\times3" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "calcul" });
    expect(await jugerDesChamps(reduire, { x: "3", y: "-12" }, giac.interroger)).toEqual({ verdict: "juste", erreur: null });
    // Sans « resultat », rien ne change : 3√2 vaut √18.
    expect(await jugerDesChamps(itemNombre, { n: "3\\sqrt2" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
  });

  it("une case vide : illisible, raison « case-vide », sans rien demander à Giac", async () => {
    const giac = fauxGiac();
    expect(await jugerDesChamps(itemCouple, { x: "\\frac{7}{\\placeholder{}}", y: "-1" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "case-vide" });
    expect(await jugerDesChamps(itemNombre, { n: "" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "case-vide" });
    expect(giac.commandes).toEqual([]);
  });

  it("une lettre : illisible, raison « lettre », sans rien demander à Giac, même si l'autre case est juste", async () => {
    const giac = fauxGiac();
    expect(await jugerDesChamps(itemCouple, { x: "\\frac72", y: "x" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "lettre" });
    expect(giac.commandes).toEqual([]);
  });

  it("d'une case à l'autre aussi, une case vide passe avant une lettre, et une lettre avant le reste", async () => {
    expect(await jugerDesChamps(itemCouple, { x: "x", y: "\\placeholder{}" }, fauxGiac().interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "case-vide" });
    expect(await jugerDesChamps(itemCouple, { x: "\\pi", y: "3a" }, fauxGiac().interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "lettre" });
  });

  it("une écriture que la traduction refuse (π, racine cubique) : raison « illisible », sans Giac", async () => {
    const giac = fauxGiac();
    expect(await jugerDesChamps(itemNombre, { n: "\\pi" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "illisible" });
    expect(await jugerDesChamps(itemNombre, { n: "\\sqrt[3]{8}" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "illisible" });
    expect(giac.commandes).toEqual([]);
  });

  it("une écriture que Giac ne sait pas calculer (une division par zéro) : raison « illisible »", async () => {
    const giac = fauxGiac();
    expect(await jugerDesChamps(itemNombre, { n: "\\frac{7}{0}" }, giac.interroger)).toEqual({ verdict: "illisible", erreur: null, raison: "illisible" });
    expect(giac.commandes.length).toBeGreaterThan(0);
  });

  it("panne : Giac ne répond pas", async () => {
    const enPanne = async () => { throw new Error("Giac n'a pas pu se charger"); };
    expect(await jugerDesChamps(itemCouple, { x: "\\frac72", y: "-1" }, enPanne)).toEqual({ verdict: "panne", erreur: null });
  });

  it("ne lit que les cases de la réponse : la case y d'un nombre est ignorée", async () => {
    expect(await jugerDesChamps(itemNombre, { n: "3\\sqrt2", x: "x", y: "" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
  });

  it("corrige les neuf gabarits de la séance, chaque valeur écrite en LaTeX comme l'écran l'écrit (latexDe)", async () => {
    for (const id of ["vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu", "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme"]) {
      for (let graine = 1; graine <= 20; graine++) {
        const item = fabriquerItem(GABARIT_VECTEUR[id], graine, "saisie");
        const enLatex = (v) => latexDe(nombre(v));
        const champs = item.attendu.sorte === "couple" ? { x: enLatex(item.attendu.x), y: enLatex(item.attendu.y) } : { n: enLatex(item.attendu.valeur) };
        expect((await jugerDesChamps(item, champs, fauxGiac().interroger)).verdict, `${id}, graine ${graine}`).toBe("juste");
      }
    }
  });

  it("une valeur approchée : verdict « approchee », raison « approchee » ; une décimale exacte, juste", async () => {
    expect(await jugerDesChamps(itemNombre, { n: "4{,}24" }, fauxGiac().interroger)).toEqual({ verdict: "approchee", erreur: null, raison: "approchee" });
    expect(await jugerDesChamps(itemNombre, { n: "4{,}242640687" }, fauxGiac().interroger)).toEqual({ verdict: "approchee", erreur: null, raison: "approchee" });
    expect(await jugerDesChamps({ attendu: nombre("5/4"), erreurs: [] }, { n: "1{,}25" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
    expect(await jugerDesChamps(itemCouple, { x: "3{,}5", y: "-1" }, fauxGiac().interroger)).toEqual({ verdict: "juste", erreur: null });
  });

  it("dit pourquoi une réponse est illisible, en mots d'élève", () => {
    expect(messageDIllisible("case-vide")).toBe("Une case est restée vide.");
    expect(messageDIllisible("lettre")).toBe("Écris un nombre : pas de lettre ici.");
    expect(messageDIllisible("illisible")).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
    // Une raison inconnue (ou absente) : le message général.
    expect(messageDIllisible(undefined)).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
    expect(messageDIllisible("toString")).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
    // Une valeur approchée n'est pas une raison d'illisible : elle a son message à elle.
    expect(messageDIllisible("approchee")).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
    expect(MESSAGE_APPROCHEE).toBe("C'est une valeur approchée. Écris la valeur exacte, avec une fraction ou une racine.");
  });

  /*
    CE QUI EST À REPRENDRE (tranche E2 bis puis E2 ter, 11 décembre 2026). Une réponse juste ou
    fausse se compte ; toute autre (illisible, approchée, panne de Giac) ne compte pas : l'écran
    montre la phrase, et la question reste ouverte. « Ma séance » et l'Olympiade s'en servent.
  */
  it("une réponse juste ou fausse se compte : rien à reprendre", () => {
    expect(messageAReprendre({ verdict: "juste", erreur: null })).toBe(null);
    expect(messageAReprendre({ verdict: "faux", erreur: "SIGNE" })).toBe(null);
    expect(messageAReprendre({ verdict: "faux", erreur: null })).toBe(null);
  });

  it("une réponse illisible, approchée, ou une panne : la phrase à montrer", () => {
    expect(messageAReprendre({ verdict: "illisible", erreur: null, raison: "case-vide" })).toBe("Une case est restée vide.");
    expect(messageAReprendre({ verdict: "illisible", erreur: null, raison: "lettre" })).toBe("Écris un nombre : pas de lettre ici.");
    expect(messageAReprendre({ verdict: "illisible", erreur: null, raison: "illisible" })).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
    expect(messageAReprendre({ verdict: "illisible", erreur: null })).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
    expect(messageAReprendre({ verdict: "approchee", erreur: null, raison: "approchee" })).toBe("C'est une valeur approchée. Écris la valeur exacte, avec une fraction ou une racine.");
    // Venue de jugerUneSaisie, sans raison : la même phrase.
    expect(messageAReprendre({ verdict: "approchee", erreur: null })).toBe("C'est une valeur approchée. Écris la valeur exacte, avec une fraction ou une racine.");
    expect(messageAReprendre({ verdict: "panne", erreur: null })).toBe(MESSAGE_PANNE);
    expect(MESSAGE_PANNE).toBe("Je n'arrive pas à corriger pour l'instant. Réessaie dans un moment.");
  });

  it("un verdict inconnu ne se compte pas non plus : le message général", () => {
    expect(messageAReprendre({ verdict: "bizarre", erreur: null })).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
    expect(messageAReprendre({ verdict: "toString", erreur: null })).toBe("Je n'ai pas su lire ta réponse. Écris-la autrement.");
  });
});
