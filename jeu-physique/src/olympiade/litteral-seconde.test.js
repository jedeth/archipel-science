/*
  LE CALCUL LITTÉRAL DE SECONDE (23 décembre 2026, PROCHAINE-TRANCHE.md parties A et B)
  Ce que vérifie ce fichier :
    · 600 tirages de chacun des huit gabarits : l'attendu recalculé par un autre chemin (le polynôme évalué
      en plusieurs x, depuis les nombres tirés), écrit dans la forme qu'il exige, jamais dégénéré (« 1x »,
      « 0x », « + − ») ; aucune erreur connue de même valeur que la bonne réponse ; libellés et messages ;
    · les démarches de la chasse (les quatre développements) : leur LaTeX, relu par le clavier, et leur
      écriture pour Giac disent le même calcul, et chacune vaut ce qu'elle prétend ;
    · LA FORME, LE POINT DÉLICAT : un tableau de plus de trente écritures, tapées comme au pavé (du LaTeX),
      jugées par le VRAI Giac, avec le verdict attendu pour chacune : justes dans tous les ordres, justes
      mais pas finies, fausses connues (et nommées), fausses inconnues, illisibles ;
    · le produit nul : deux solutions dans n'importe quel ordre.
*/
import { describe, it, expect } from "vitest";
import { GABARITS_LITTERAL_SECONDE, GABARIT_LITTERAL_SECONDE } from "./litteral-seconde.js";
import { fabriquerItem, texteDe, latexDe, jugerDesChamps } from "./gabarits.js";
import { formeTenue, valeurDUneEcriture } from "./expressions.js";
import { latexDUneDemarche, valeurDUneDemarche } from "./demarches.js";
import { latexVersGiac } from "../clavier/latex-vers-giac.js";

const DIT_TU = /(^|[^\p{L}])tu([^\p{L}]|$)/iu;
const TIRAGES = 600;
const items = (g) => Array.from({ length: TIRAGES }, (_, i) => fabriquerItem(g, (i + 1) * 7919, "saisie"));
const G = (id) => GABARIT_LITTERAL_SECONDE[id];

// La valeur d'un polynôme écrit « 2*x^2-7*x-15 » en un x donné (un autre chemin que le gabarit).
const enX = (texte, x) => Function("x", `return ${texte.replace(/\^/g, "**")};`)(x);
const XS = [-3, -1, 0, 2, 5];

describe("les huit gabarits", () => {
  it("ont des identifiants neufs et leurs compétences de l'ancienne appli", () => {
    expect(GABARITS_LITTERAL_SECONDE.map((g) => g.id)).toEqual(["lit2-double", "lit2-carre-plus", "lit2-carre-moins", "lit2-difference", "lit2-facteur", "lit2-facteur-groupe", "lit2-factoriser-identite", "lit2-produit-nul"]);
    expect(GABARITS_LITTERAL_SECONDE.map((g) => g.gestesNus)).toEqual([["DOUBLE", "SIGNE"], ["IR_CARRE_PLUS"], ["IR_CARRE_MOINS"], ["IR_DIFF"], ["FACT_COMMUN"], ["COMPOSE"], ["IR_DIFF", "IR_CARRE_PLUS", "IR_CARRE_MOINS", "RECO"], ["PRODUIT_NUL"]]);
    for (const g of GABARITS_LITTERAL_SECONDE) {
      expect(g.modes).toEqual(["saisie"]);
      expect(g.gestes, `${g.id} : jamais « habillé »`).toBeUndefined();
      if (typeof g.demarches !== "function") expect(g.facons, g.id).toEqual(["trous"]);
    }
  });

  for (const g of GABARITS_LITTERAL_SECONDE) {
    it(`${g.id} : 600 tirages, la forme tenue, rien de dégénéré, des erreurs nommées et jamais justes`, () => {
      for (const item of items(g)) {
        const ecrit = item.enonce + " " + latexDe(item.attendu);
        expect(ecrit, item.enonce).not.toMatch(/(^|[^0-9])1x|[^0-9.]0x|\+ -|- -|\+ \+|NaN|undefined|\^\{1\}/);
        expect((item.enonce.match(/\$/g) ?? []).length % 2).toBe(0);
        if (item.attendu.sorte === "expression") {
          expect(formeTenue(item.attendu.valeur, item.attendu.forme), `${g.id} : l'attendu est dans sa forme`).toEqual({ ok: true });
          expect(latexDe(item.attendu)).not.toMatch(/\*/);
        }
        expect(item.erreurs.length).toBeGreaterThan(0);
        for (const e of g.construire(item.coefficients).erreurs) {
          expect(texteDe(e.valeur), `${g.id} ${e.code} ${JSON.stringify(item.coefficients)}`).not.toBe(texteDe(item.attendu));
          expect(g.libelles[e.code], `${g.id} : libellé de ${e.code}`).toEqual(expect.any(String));
          expect(e.message.length).toBeGreaterThan(20);
          if (DIT_TU.test(e.message) && typeof g.demarches === "function") expect(e.chasse, `${g.id} ${e.code}`).toEqual(expect.any(String));
          if (e.chasse) expect(DIT_TU.test(e.chasse)).toBe(false);
        }
      }
    });
  }
});

describe("l'attendu, recalculé par un autre chemin", () => {
  const verifier = (id, polynomeAttendu) => {
    for (const item of items(G(id))) {
      const p = polynomeAttendu(item.coefficients);
      for (const x of XS) expect(enX(texteDe(item.attendu), x) + 0, `${id} ${JSON.stringify(item.coefficients)} en ${x}`).toBe(p(x) + 0);
    }
  };
  it("les quatre développements", () => {
    verifier("lit2-double", ({ a, b, c, d }) => (x) => (a * x + b) * (c * x + d));
    verifier("lit2-carre-plus", ({ a, b }) => (x) => (a * x + b) ** 2);
    verifier("lit2-carre-moins", ({ a, b }) => (x) => (a * x - b) ** 2);
    verifier("lit2-difference", ({ a, b }) => (x) => (a * x - b) * (a * x + b));
  });
  it("les trois factorisations : la factorisée vaut l'énoncé", () => {
    verifier("lit2-facteur", ({ k, p, q }) => (x) => k * p * x * x + k * q * x);
    verifier("lit2-facteur-groupe", ({ a, b, c, d, e, moins }) => (x) => (x + a) * (b * x + c) + (moins ? -1 : 1) * (x + a) * (d * x + e));
    verifier("lit2-factoriser-identite", ({ sorte, a, b }) => (x) => (sorte === "diff" ? a * a * x * x - b * b : (a * x + (sorte === "plus" ? b : -b)) ** 2));
  });
  it("le produit nul : les deux solutions annulent le produit, dans n'importe quel ordre", () => {
    for (const item of items(G("lit2-produit-nul"))) {
      const { a1, r1, a2, r2 } = item.coefficients;
      for (const r of [Number(item.attendu.x), Number(item.attendu.y)]) expect((a1 * r - a1 * r1) * (a2 * r - a2 * r2) + 0).toBe(0);
      expect(item.attendu.ordreLibre).toBe(true);
      expect(item.attendu.x).not.toBe(item.attendu.y);
    }
  });
  it("les exemples du brief", () => {
    const avec = (id, c) => fabriquerItem({ ...G(id), tirer: () => c }, 1, "saisie");
    const double = avec("lit2-double", { a: 2, b: 3, c: 1, d: -5 });
    expect([double.enonce, latexDe(double.attendu)]).toEqual(["Développe et réduis $A = (2x + 3)(x - 5)$.", "2x^{2} - 7x - 15"]);
    expect(texteDe(double.erreurs.find((e) => e.code === "DOUBLE_PARTIELLE").valeur)).toBe("2*x^2-15");
    expect(latexDe(avec("lit2-carre-plus", { a: 3, b: 4 }).attendu)).toBe("9x^{2} + 24x + 16");
    expect(avec("lit2-carre-plus", { a: 3, b: 4 }).erreurs.map((e) => texteDe(e.valeur))).toEqual(["9*x^2+16", "9*x^2+12*x+16", "3*x^2+24*x+16"]);
    expect(avec("lit2-carre-moins", { a: 2, b: 5 }).erreurs.map((e) => texteDe(e.valeur)).slice(0, 2)).toEqual(["4*x^2-25", "4*x^2+25"]);
    expect(texteDe(avec("lit2-difference", { a: 3, b: 7, moinsDAbord: true }).erreurs[0].valeur)).toBe("9*x^2+49");
    const facteur = avec("lit2-facteur", { k: 3, p: 2, q: -3 });
    expect([facteur.enonce, latexDe(facteur.attendu), latexDe(facteur.erreurs[0].valeur)]).toEqual(["Factorise $B = 6x^{2} - 9x$ le plus possible.", "3x(2x - 3)", "3x(2x - 9)"]);
    const groupe = avec("lit2-facteur-groupe", { a: 2, b: 3, c: -1, d: 1, e: 5, moins: false });
    expect([groupe.enonce, latexDe(groupe.attendu)]).toEqual(["Factorise $C = (x + 2)(3x - 1) + (x + 2)(x + 5)$ le plus possible.", "4(x + 2)(x + 1)"]);
    expect(latexDe(avec("lit2-factoriser-identite", { sorte: "diff", a: 5, b: 4 }).attendu)).toBe("(5x - 4)(5x + 4)");
    expect(latexDe(avec("lit2-factoriser-identite", { sorte: "diff", a: 5, b: 4 }).erreurs[0].valeur)).toBe("(5x - 4)^{2}");
    const identite = avec("lit2-factoriser-identite", { sorte: "plus", a: 2, b: 3 });
    expect([latexDe(identite.attendu), latexDe(identite.erreurs[0].valeur)]).toEqual(["(2x + 3)^{2}", "(4x + 3)^{2}"]);
    const nul = avec("lit2-produit-nul", { a1: 2, r1: 3, a2: 1, r2: -5 });
    expect([nul.enonce, nul.attendu.x, nul.attendu.y]).toEqual(["Résous l'équation $(2x - 6)(x + 5) = 0$.", "3", "-5"]);
    expect(nul.erreurs.map((e) => [e.code, e.valeur.x, e.valeur.y])).toEqual([["PRODUIT_NUL_SIGNE", "-3", "5"], ["PRODUIT_NUL_COEF", "6", "-5"]]);
  });
});

describe("les démarches de la chasse (les quatre développements)", () => {
  it("le LaTeX montré, relu par le clavier, et l'écriture pour Giac disent le même calcul ; chacune vaut ce qu'elle prétend", () => {
    let vues = 0;
    for (const g of GABARITS_LITTERAL_SECONDE.filter((g) => typeof g.demarches === "function")) {
      for (const item of items(g).slice(0, 200)) {
        const d = g.demarches(item.coefficients);
        expect(texteDe(valeurDUneDemarche(d.juste.expression))).toBe(texteDe(item.attendu));
        for (const [code, dem] of Object.entries(d)) {
          const relu = latexVersGiac(latexDUneDemarche(dem.expression), { lettres: ["x"] });
          expect(relu.ecriture, `${g.id} ${code} : ${latexDUneDemarche(dem.expression)}`).toBeDefined();
          expect(valeurDUneEcriture(relu.ecriture), `${g.id} ${code}`).toBe(valeurDUneEcriture(dem.expression.ecriture));
          if (code === "juste") continue;
          expect(g.libelles[code]).toEqual(expect.any(String));
          const erreur = g.construire(item.coefficients).erreurs.find((e) => e.code === code);
          expect(erreur, `${g.id} : la démarche ${code} a son erreur`).toBeDefined();
          expect(texteDe(valeurDUneDemarche(dem.expression))).toBe(texteDe(erreur.valeur));
          vues++;
        }
      }
    }
    expect(vues).toBeGreaterThan(1500);
  });
});

describe("LA FORME, avec le vrai Giac : un tableau d'écritures tapées au pavé", () => {
  // Des exercices fixés, et pour chacun des écritures en LaTeX (comme MathLive les rend) et leur verdict.
  const B = "\\";
  const par = (s) => `${B}left(${s}${B}right)`;
  const avec = (id, c) => fabriquerItem({ ...G(id), tirer: () => c }, 1, "saisie");
  const cas = [
    // (3x + 4)², développée : 9x² + 24x + 16.
    ["lit2-carre-plus", { a: 3, b: 4 }, [
      ["9x^2+24x+16", "juste"], ["16+24x+9x^2", "juste"], ["24x+9x^2+16", "juste"],
      [`${par("3x+4")}^2`, "pas-fini"], [`${par("3x+4")}${par("3x+4")}`, "pas-fini"], ["9x^2+12x+12x+16", "pas-fini"],
      ["9x^2+16", "faux:DP_OUBLIE"], ["9x^2+12x+16", "faux:DP_MOITIE"], ["3x^2+24x+16", "faux:CARRE_COEF"],
      ["9x^2+24x+17", "faux"], ["9x^2+24y+16", "illisible"], ["9x^2+", "illisible"],
    ]],
    // (2x + 3)(x − 5), développée : 2x² − 7x − 15.
    ["lit2-double", { a: 2, b: 3, c: 1, d: -5 }, [
      ["2x^2-7x-15", "juste"], ["-15-7x+2x^2", "juste"], ["2x^2-10x+3x-15", "pas-fini"],
      ["2x^2-15", "faux:DOUBLE_PARTIELLE"], ["2x^2+13x-15", "faux:CROISE_SIGNE"], ["2x^2-7x+15", "faux"],
    ]],
    // 25x² − 16, factorisée : (5x − 4)(5x + 4).
    ["lit2-factoriser-identite", { sorte: "diff", a: 5, b: 4 }, [
      [`${par("5x-4")}${par("5x+4")}`, "juste"], [`${par("5x+4")}${par("5x-4")}`, "juste"], [`${par("-4+5x")}${par("4+5x")}`, "juste"],
      ["25x^2-16", "pas-fini"], [`${par("5x-4")}^2`, "faux:IR_CONFONDUES"], [`${par("25x-4")}${par("25x+4")}`, "faux:CARRE_COEF"],
      [`${par("5x-4")}${par("5x+3")}`, "faux"],
    ]],
    // 4x² + 12x + 9, factorisée : (2x + 3)².
    ["lit2-factoriser-identite", { sorte: "plus", a: 2, b: 3 }, [
      [`${par("2x+3")}^2`, "juste"], [`${par("2x+3")}${par("2x+3")}`, "juste"], [`${par("3+2x")}^2`, "juste"],
      [`${par("4x+3")}^2`, "faux:CARRE_COEF"], [`${par("2x-3")}^2`, "faux:SIGNE_CARRE"],
    ]],
    // 6x² − 9x, factorisée : 3x(2x − 3).
    ["lit2-facteur", { k: 3, p: 2, q: -3 }, [
      [`3x${par("2x-3")}`, "juste"], [`${par("2x-3")}${B}times3x`, "juste"], [`x${B}times3${par("2x-3")}`, "juste"],
      [`3${par("2x^2-3x")}`, "pas-fini"], [`x${par("6x-9")}`, "pas-fini"], ["6x^2-9x", "pas-fini"],
      [`3x${par("2x-9")}`, "faux:FACT_RESTE_FAUX"], [`3x${par("2x+3")}`, "faux:FACT_SIGNE"],
    ]],
    // (x + 2)(3x − 1) + (x + 2)(x + 5), factorisée : 4(x + 2)(x + 1).
    ["lit2-facteur-groupe", { a: 2, b: 3, c: -1, d: 1, e: 5, moins: false }, [
      [`4${par("x+2")}${par("x+1")}`, "juste"], [`${par("x+1")}${B}times4${par("x+2")}`, "juste"],
      [`${par("x+2")}${par("4x+4")}`, "pas-fini"], [`${par("x+2")}${par("3x-1")}${par("x+5")}`, "faux:COMPOSE_PRODUIT"],
    ]],
  ];
  it(`${cas.reduce((n, [, , l]) => n + l.length, 0)} écritures, chacune avec son verdict`, async () => {
    const { giacPourLesEssais } = await import("../lib/giac-pour-les-essais.js");
    const interroger = await giacPourLesEssais();
    for (const [id, c, ecritures] of cas) {
      const item = avec(id, c);
      for (const [latex, attendu] of ecritures) {
        const j = await jugerDesChamps(item, { n: latex }, interroger);
        const obtenu = j.verdict === "faux" && j.erreur ? `faux:${j.erreur}` : j.verdict;
        expect(obtenu, `${id} : « ${latex} »`).toBe(attendu);
        if (j.verdict === "pas-fini") expect(j.message).toMatch(/^C'est bien égal, mais ce n'est pas fini/);
      }
    }
  }, 60000);

  it("le produit nul : les solutions dans les deux ordres sont justes, une erreur est nommée dans les deux ordres", async () => {
    const { giacPourLesEssais } = await import("../lib/giac-pour-les-essais.js");
    const interroger = await giacPourLesEssais();
    const item = avec("lit2-produit-nul", { a1: 2, r1: 3, a2: 1, r2: -5 });
    const juger = (x, y) => jugerDesChamps(item, { x, y }, interroger);
    expect(await juger("3", "-5")).toMatchObject({ verdict: "juste" });
    expect(await juger("-5", "3")).toMatchObject({ verdict: "juste" });
    expect(await juger("-3", "5")).toEqual({ verdict: "faux", erreur: "PRODUIT_NUL_SIGNE" });
    expect(await juger("5", "-3")).toEqual({ verdict: "faux", erreur: "PRODUIT_NUL_SIGNE" });
    expect(await juger("-5", "6")).toEqual({ verdict: "faux", erreur: "PRODUIT_NUL_COEF" });
    expect(await juger("3", "4")).toEqual({ verdict: "faux", erreur: null });
  }, 60000);

  it("600 tirages de chaque gabarit d'expression : la bonne réponse, tapée en LaTeX, est jugée juste par Giac (échantillon de 25)", async () => {
    const { giacPourLesEssais } = await import("../lib/giac-pour-les-essais.js");
    const interroger = await giacPourLesEssais();
    for (const g of GABARITS_LITTERAL_SECONDE.filter((g) => g.id !== "lit2-produit-nul")) {
      for (const item of items(g).slice(0, 25)) {
        expect(await jugerDesChamps(item, { n: latexDe(item.attendu) }, interroger), `${g.id} : ${latexDe(item.attendu)}`).toMatchObject({ verdict: "juste" });
        for (const e of item.erreurs) expect(await jugerDesChamps(item, { n: latexDe(e.valeur) }, interroger), `${g.id} ${e.code}`).toEqual({ verdict: "faux", erreur: e.code });
      }
    }
  }, 120000);
});
