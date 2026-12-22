/*
  Les essais des gabarits de physique de seconde (V2-E·a, 22 décembre 2026) : le programme
  « physique-2nde » de « Ma séance ». Le vrai Giac les juge avec les autres programmes
  (../seance/programmes-giac.test.js) ; ici, ce qui leur est propre :
    - chaque gabarit s'accroche à une notion touchée par une étape du parcours de physique-chimie de 2de ;
    - chaque réponse est un résultat, avec sa grandeur et (sauf un sinus) son unité ;
    - chaque démarche de la chasse vaut ce qu'elle prétend, sur deux cents exercices ;
    - les erreurs connues restent distinctes de la bonne réponse, et la chasse est souvent possible ;
    - les gestes de l'appli et les codes d'erreur repris existent bien dans l'ancienne appli.
*/
import { describe, it, expect } from "vitest";
import { GABARITS_PHYSIQUE_SECONDE, GABARIT_PHYSIQUE_SECONDE } from "./physique-seconde.js";
import { fabriquerItem, texteDe, latexDe } from "./gabarits.js";
import { latexDUneDemarche, valeurDUneDemarche, dec, sur, nb, latexDUneExpression, valeurDUneExpression } from "./demarches.js";
import { ETAPES } from "../notions/etapes.js";
import { NOTIONS } from "../notions/notions.js";
import { SECONDE_PHYSIQUE_CHIMIE } from "../parcours/seconde-physique-chimie.js";
import { etapesDuParcours } from "../parcours/parcours.js";
import { GESTES } from "../../../olympiade/client/donnees/gestes.js";

const graines = (n) => Array.from({ length: n }, (_, i) => (i + 1) * 7919);

describe("les gabarits de physique de seconde", () => {
  it("sont onze, aux identifiants « phy-… » distincts", () => {
    const ids = GABARITS_PHYSIQUE_SECONDE.map((g) => g.id);
    expect(ids.length).toBe(11);
    expect(new Set(ids).size).toBe(11);
    for (const id of ids) expect(id).toMatch(/^phy-[a-z-]+$/);
    expect(Object.keys(GABARIT_PHYSIQUE_SECONDE)).toEqual(ids);
  });

  it("s'accrochent chacun à une notion de physique touchée par une étape du parcours de 2de", () => {
    const touchees = new Set(etapesDuParcours(SECONDE_PHYSIQUE_CHIMIE).flatMap((e) => ETAPES[e] ?? []));
    for (const g of GABARITS_PHYSIQUE_SECONDE) {
      expect(NOTIONS[g.notion], `${g.id} : ${g.notion}`).toBeDefined();
      expect(touchees.has(g.notion), `${g.id} : ${g.notion} n'est touchée par aucune étape du parcours`).toBe(true);
    }
  });

  it("se répondent aux cases ou par la chasse, jamais aux tuiles (une réponse d'un seul nombre)", () => {
    for (const g of GABARITS_PHYSIQUE_SECONDE) {
      expect(g.modes, g.id).toEqual(["saisie"]);
      expect(g.facons, g.id).toEqual(["trous", "chasse"]);
      expect(typeof g.demarches, g.id).toBe("function");
    }
  });

  it("rendent un résultat avec sa grandeur et son unité (le sinus seul n'en a pas), écrit avec l'unité à la correction", () => {
    for (const g of GABARITS_PHYSIQUE_SECONDE) {
      for (const graine of graines(40)) {
        const item = fabriquerItem(g, graine, "saisie");
        const a = item.attendu;
        expect(a.sorte, g.id).toBe("nombre");
        expect(a.forme, g.id).toBe("resultat");
        expect(a.grandeur, g.id).toMatch(/\S/);
        if (g.id === "phy-snell") expect(a.unite).toBe(null);
        else {
          expect(a.unite, g.id).toMatch(/\S/);
          expect(latexDe(a), g.id).toContain(`\\mathrm{${a.unite}}`);
          // L'énoncé dit l'unité attendue.
          expect(item.enonce, `${g.id} : ${item.enonce}`).toContain(a.unite.replace("m/s", "m/s"));
        }
      }
    }
  });

  it("la juste vaut l'attendu, chaque fausse vaut son erreur, sur deux cents exercices de chaque gabarit", () => {
    for (const g of GABARITS_PHYSIQUE_SECONDE) {
      for (const graine of graines(200)) {
        const item = fabriquerItem(g, graine, "saisie");
        const d = g.demarches(item.coefficients);
        const quoi = `${g.id}, graine ${graine}`;
        expect(texteDe(valeurDUneDemarche(d.juste.expression)), `${quoi} juste`).toBe(texteDe(item.attendu));
        expect(d.juste.pourquoi).toMatch(/\S/);
        // Chaque démarche fausse illustre une erreur connue du gabarit, à sa valeur.
        const erreurs = g.construire(item.coefficients).erreurs;
        for (const code of Object.keys(d).filter((k) => k !== "juste")) {
          const e = erreurs.find((x) => x.code === code);
          expect(e, `${quoi} : ${code} sans erreur connue`).toBeDefined();
          expect(texteDe(valeurDUneDemarche(d[code].expression)), `${quoi} ${code}`).toBe(texteDe(e.valeur));
          expect(d[code].nom).toMatch(/\S/);
        }
        for (const demarche of Object.values(d)) expect(latexDUneDemarche(demarche.expression)).toMatch(/\S/);
        // Chaque erreur a un message, et un libellé pour le parent.
        for (const e of erreurs) {
          expect(e.message, `${quoi} ${e.code}`).toMatch(/\S/);
          expect(g.libelles[e.code], `${g.id} : pas de libellé pour ${e.code}`).toMatch(/\S/);
        }
      }
    }
  });

  it("gardent au moins une erreur connue par exercice, et deux le plus souvent (la chasse a de quoi se faire)", () => {
    for (const g of GABARITS_PHYSIQUE_SECONDE) {
      let avecDeux = 0;
      for (const graine of graines(200)) {
        const item = fabriquerItem(g, graine, "saisie");
        expect(item.erreurs.length, `${g.id}, graine ${graine}`).toBeGreaterThanOrEqual(1);
        // Aucune erreur ne redonne la bonne réponse (fabriquerItem les retire ; il en reste).
        for (const e of item.erreurs) expect(texteDe(e.valeur)).not.toBe(texteDe(item.attendu));
        if (item.erreurs.length >= 2) avecDeux++;
      }
      expect(avecDeux, g.id).toBeGreaterThan(180);
    }
  });

  it("tirent des coefficients entiers (la recopie de la chasse décale un entier de 1)", () => {
    for (const g of GABARITS_PHYSIQUE_SECONDE) {
      for (const graine of graines(50)) {
        const c = fabriquerItem(g, graine, "saisie").coefficients;
        for (const v of Object.values(c)) if (typeof v === "number") expect(Number.isInteger(v), `${g.id} ${JSON.stringify(c)}`).toBe(true);
      }
    }
  });

  it("les gestes de l'appli : G_CARRE pour la hauteur de chute, G_UNITES pour les km/h, des gestes du registre de l'appli", () => {
    expect(GABARIT_PHYSIQUE_SECONDE["phy-chute-hauteur"].gestes).toEqual(["G_CARRE"]);
    expect(GABARIT_PHYSIQUE_SECONDE["phy-kmh-ms"].gestes).toEqual(["G_UNITES"]);
    for (const g of GABARITS_PHYSIQUE_SECONDE) for (const geste of g.gestes ?? []) expect(GESTES[geste], `${g.id} : ${geste}`).toBeDefined();
  });

  it("les codes repris de l'ancienne appli sont ceux de ses gestes (la chute : le carré et le demi ; les km/h)", () => {
    const codes = (id) => Object.keys(GABARIT_PHYSIQUE_SECONDE[id].libelles);
    for (const code of codes("phy-chute-hauteur")) expect(GESTES.G_CARRE.erreurs[code], code).toBeDefined();
    for (const code of codes("phy-kmh-ms")) expect(GESTES.G_UNITES.erreurs[code], code).toBeDefined();
  });
});

describe("la brique décimale des démarches", () => {
  it("s'écrit à la française, sans zéro inutile, et vaut sa fraction exacte", () => {
    expect(latexDUneExpression(dec(98, 1))).toBe("9{,}8");
    expect(latexDUneExpression(dec(4, 2))).toBe("0{,}04");
    expect(latexDUneExpression(dec(500, 3))).toBe("0{,}5");
    expect(latexDUneExpression(dec(1000, 3))).toBe("1");
    expect(valeurDUneExpression(dec(98, 1))).toBe("49/5");
    expect(valeurDUneExpression(sur(dec(12, 2), dec(4, 2)))).toBe("3");
    expect(latexDUneExpression(sur(nb(1), dec(2, 3)))).toBe("\\frac{1}{0{,}002}");
  });

  it("refuse un nombre qui n'est pas écrit avec des entiers", () => {
    expect(() => valeurDUneExpression(dec(9.8, 1))).toThrow(TypeError);
  });
});
