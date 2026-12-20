/*
  Les essais des gabarits du CE2 (la séance commune, 20 décembre 2026) : trois cents tirages de
  chacun des douze. Chaque énoncé se lit, sans formule ni prénom de la famille ; chaque réponse est un
  entier positif, écrit comme un résultat, et juste (vérifiée par le calcul) ; chaque erreur a son
  libellé et ne vaut jamais la réponse ; les nombres restent ceux d'un CE2.
*/
import { describe, it, expect } from "vitest";
import { GABARITS_CE2, GABARIT_CE2 } from "./ce2.js";
import { fabriquerItem, estUnResultat } from "./gabarits.js";

const TIRAGES = 300;
const items = (g) => Array.from({ length: TIRAGES }, (_, i) => fabriquerItem(g, (i + 1) * 7919, "saisie"));
const valeur = (item) => Number(item.attendu.valeur);
// Un nombre de l'énoncé écrit comme dans un cahier (« 4 523 ») se relit en nombre.
const nombresDe = (enonce) => (enonce.match(/\d[\d ]*/g) ?? []).map((n) => Number(n.replace(/ /g, "")));

describe("les douze gabarits du CE2", () => {
  it("ont des identifiants neufs, se tapent, aux cases seulement (ni tuiles ni chasse)", () => {
    expect(GABARITS_CE2.length).toBe(12);
    expect(new Set(GABARITS_CE2.map((g) => g.id)).size).toBe(12);
    for (const g of GABARITS_CE2) {
      expect(g.id).toMatch(/^ce2-[a-z0-9-]+$/);
      expect(g.modes, g.id).toEqual(["saisie"]);
      expect(g.facons, g.id).toEqual(["trous"]);
      expect(g.demarches, g.id).toBe(undefined);
      expect(GABARIT_CE2[g.id]).toBe(g);
    }
  });

  for (const g of GABARITS_CE2) {
    it(`${g.id} : un énoncé simple, un entier pour réponse, des erreurs nommées et libellées`, () => {
      for (const item of items(g)) {
        expect(item.enonce, g.id).not.toMatch(/\$|NaN|undefined|Côme|Saul|Lélio/);
        expect(item.figure).toBe(null);
        expect(item.attendu).toMatchObject({ sorte: "nombre", forme: "resultat" });
        expect(Number.isInteger(valeur(item)) && valeur(item) >= 0, `${g.id} ${item.attendu.valeur}`).toBe(true);
        expect(estUnResultat(item.attendu.valeur)).toBe(true);
        // Des nombres de CE2 : jusqu'à 9 999.
        for (const n of nombresDe(item.enonce)) expect(n, item.enonce).toBeLessThan(10000);
        expect(valeur(item)).toBeLessThan(10000);
        for (const e of item.erreurs) {
          expect(g.libelles[e.code], `${g.id} : libellé de ${e.code}`).toEqual(expect.any(String));
          expect(e.valeur.valeur).not.toBe(item.attendu.valeur);
          expect(estUnResultat(e.valeur.valeur), `${g.id} ${e.code} ${e.valeur.valeur}`).toBe(true);
          expect(e.message).toMatch(/\S/);
        }
      }
    });
  }

  it("chaque erreur connue arrive au moins une fois en trois cents tirages", () => {
    for (const g of GABARITS_CE2) {
      const vues = new Set(items(g).flatMap((item) => item.erreurs.map((e) => e.code)));
      expect([...vues].sort(), g.id).toEqual(Object.keys(g.libelles).sort());
    }
  });
});

describe("les réponses justes, vérifiées par le calcul", () => {
  const verifier = (id, test) => { for (const item of items(GABARIT_CE2[id])) expect(test(item.coefficients, valeur(item)), `${id} ${JSON.stringify(item.coefficients)}`).toBe(true); };

  it("les tables et le calcul mental", () => {
    verifier("ce2-table", ({ a, b }, r) => r === a * b && a <= 9 && b <= 9);
    verifier("ce2-double", ({ n }, r) => r === n + n);
    verifier("ce2-moitie", ({ m }, r) => r + r === 2 * m);
    verifier("ce2-complement-100", ({ n }, r) => n + r === 100);
  });

  it("les opérations : il y a bien une retenue à poser", () => {
    verifier("ce2-addition", ({ a, b }, r) => r === a + b && (a % 10) + (b % 10) >= 10 && r < 1000);
    verifier("ce2-soustraction", ({ a, b }, r) => r === a - b && a % 10 < b % 10 && r > 0);
    verifier("ce2-multiplication", ({ n, k }, r) => r === n * k && k >= 2 && k <= 5);
  });

  it("la numération", () => {
    verifier("ce2-ecrire-nombre", ({ c, d, u }, r) => r === 100 * c + 10 * d + u);
    verifier("ce2-dizaines", ({ rang, n }, r) => r === Math.floor(n / (rang === "dizaines" ? 10 : 100)));
  });

  it("les petits problèmes", () => {
    verifier("ce2-probleme-groupes", ({ k, n }, r) => r === k * n);
    verifier("ce2-probleme-partage", ({ k, q }, r) => r === q && r * k === k * q);
    verifier("ce2-probleme-ecart", ({ p1, p2, ecart }, r) => r === ecart && p1 !== p2);
  });
});

describe("quelques énoncés, tels que l'enfant les lit", () => {
  const enonce = (id, coefficients) => GABARIT_CE2[id].construire(coefficients).enonce;

  it("les pluriels et l'ordre de la phrase", () => {
    expect(enonce("ce2-ecrire-nombre", { c: 4, d: 2, u: 7, ordre: 1 })).toBe("Écris en chiffres le nombre qui a 4 centaines, 7 unités et 2 dizaines.");
    expect(enonce("ce2-ecrire-nombre", { c: 1, d: 0, u: 1, ordre: 3 })).toBe("Écris en chiffres le nombre qui a 1 centaine et 1 unité.");
    const ordre = GABARIT_CE2["ce2-ecrire-nombre"].construire({ c: 4, d: 2, u: 7, ordre: 1 }).erreurs[0];
    expect(ordre).toMatchObject({ code: "ORDRE", valeur: { valeur: "472" } });
  });

  it("les grands nombres s'écrivent avec une espace, qui ne se coupe pas", () => {
    expect(enonce("ce2-dizaines", { rang: "centaines", n: 4523 })).toBe("Combien y a-t-il de centaines dans 4 523 ?");
  });

  it("la soustraction : le petit chiffre ôté du grand, la dizaine pas rendue", () => {
    const { attendu, erreurs } = GABARIT_CE2["ce2-soustraction"].construire({ a: 742, b: 315 });
    expect(attendu.valeur).toBe("427");
    expect(erreurs.map((e) => [e.code, e.valeur.valeur])).toEqual([["PETIT_DU_GRAND", "433"], ["RETENUE", "437"]]);
  });
});
