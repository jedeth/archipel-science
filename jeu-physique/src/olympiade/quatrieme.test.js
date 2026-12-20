/*
  Les essais des gabarits de 4e (la séance commune, 20 décembre 2026) : trois cents tirages de chacun
  des quatorze. Chaque énoncé se lit, chaque réponse est juste (on la vérifie par le calcul), chaque
  erreur a son libellé et, si son message dit « tu », son message de chasse ; chaque démarche de la
  chasse vaut ce qu'elle prétend ; les décimaux et « ax + b » s'écrivent à la française.
*/
import { describe, it, expect } from "vitest";
import { GABARITS_QUATRIEME, GABARIT_QUATRIEME, decimalLatex, entierLatex } from "./quatrieme.js";
import { fabriquerItem, texteDe, latexDe, affine, nombre, estUnResultat } from "./gabarits.js";
import { valeurDUneDemarche, latexDUneDemarche } from "./demarches.js";

const DIT_TU = /(^|[^\p{L}])tu([^\p{L}]|$)/iu;
const TIRAGES = 300;
const items = (g) => Array.from({ length: TIRAGES }, (_, i) => fabriquerItem(g, (i + 1) * 7919, "saisie"));

describe("les quatorze gabarits de 4e", () => {
  it("ont des identifiants neufs, des noms, des notions, et se tapent (jamais en QCM)", () => {
    expect(GABARITS_QUATRIEME.length).toBe(14);
    expect(new Set(GABARITS_QUATRIEME.map((g) => g.id)).size).toBe(14);
    for (const g of GABARITS_QUATRIEME) {
      expect(g.id, g.id).toMatch(/^(pui|lit|eq|pyth|prop)-[a-z-]+$/);
      expect(g.modes, g.id).toEqual(["saisie"]);
      expect(typeof g.nom).toBe("string");
      expect(typeof g.notion).toBe("string");
      expect(GABARIT_QUATRIEME[g.id]).toBe(g);
    }
  });

  for (const g of GABARITS_QUATRIEME) {
    it(`${g.id} : énoncé lisible, réponse et erreurs bien formées, libellés et messages de chasse`, () => {
      for (const item of items(g)) {
        expect(item.mode).toBe("saisie");
        expect((item.enonce.match(/\$/g) ?? []).length % 2, item.enonce).toBe(0);
        expect(item.enonce).not.toMatch(/NaN|undefined|Infinity|\+ -|- -/);
        expect(["nombre", "couple"]).toContain(item.attendu.sorte);
        const attendu = texteDe(item.attendu);
        for (const e of item.erreurs) {
          expect(g.libelles[e.code], `${g.id} : libellé de ${e.code}`).toEqual(expect.any(String));
          expect(e.valeur.sorte).toBe(item.attendu.sorte);
          expect(texteDe(e.valeur), `${g.id} ${e.code} : une erreur ne vaut jamais la réponse`).not.toBe(attendu);
          expect(e.message).toEqual(expect.any(String));
          // Le message de chasse ne sert qu'aux gabarits qui se chassent (ceux qui ont des démarches).
          if (DIT_TU.test(e.message) && typeof g.demarches === "function") expect(e.chasse, `${g.id} ${e.code} : le message dit « tu »`).toEqual(expect.any(String));
          if (e.chasse) expect(DIT_TU.test(e.chasse), `${g.id} ${e.code} : la chasse ne dit pas « tu »`).toBe(false);
        }
      }
    });
  }

  it("les démarches de la chasse valent ce qu'elles prétendent, et chaque code a son libellé", () => {
    let verifiees = 0;
    for (const g of GABARITS_QUATRIEME.filter((g) => typeof g.demarches === "function")) {
      for (const item of items(g)) {
        const d = g.demarches(item.coefficients);
        expect(texteDe(valeurDUneDemarche(d.juste.expression)), `${g.id} : la démarche juste`).toBe(texteDe(item.attendu));
        expect(latexDUneDemarche(d.juste.expression)).toEqual(expect.any(String));
        for (const [code, demarche] of Object.entries(d)) {
          if (code === "juste") continue;
          expect(g.libelles[code], `${g.id} : libellé de ${code}`).toEqual(expect.any(String));
          const erreur = item.erreurs.find((e) => e.code === code);
          if (erreur) { expect(texteDe(valeurDUneDemarche(demarche.expression)), `${g.id} ${code}`).toBe(texteDe(erreur.valeur)); verifiees += 1; }
        }
      }
    }
    expect(verifiees).toBeGreaterThan(5000);
  });

  it("un résultat, pas un calcul : chaque réponse (sauf Pythagore, une racine) ; aucune bonne réponse ni erreur connue n'est refusée", () => {
    const valeurs = (r) => (r.sorte === "couple" ? [r.x, r.y] : [r.valeur]);
    for (const g of GABARITS_QUATRIEME) {
      for (const item of items(g)) {
        if (g.id.startsWith("pyth-")) { expect(item.attendu.forme, g.id).toBe(undefined); continue; }
        expect(item.attendu.forme, g.id).toBe("resultat");
        for (const r of [item.attendu, ...item.erreurs.map((e) => e.valeur)]) for (const v of valeurs(r)) expect(estUnResultat(v), `${g.id} ${v}`).toBe(true);
      }
    }
  });

  it("les gabarits sans démarches ne se chassent pas : aux cases seulement", () => {
    for (const g of GABARITS_QUATRIEME.filter((g) => typeof g.demarches !== "function")) expect(g.facons, g.id).toEqual(["trous"]);
  });
});

describe("les réponses justes, vérifiées par le calcul", () => {
  const valeur = (reponse) => {
    const t = reponse.valeur;
    const m = /^(-?\d+)\/(\d+)$/.exec(t);
    if (m) return Number(m[1]) / Number(m[2]);
    const r = /^sqrt\((\d+)\)$/.exec(t);
    return r ? Math.sqrt(Number(r[1])) : Number(t);
  };
  const proche = (a, b) => Math.abs(a - b) < 1e-9;
  const verifier = (id, test) => { for (const item of items(GABARIT_QUATRIEME[id])) expect(test(item.coefficients, item), `${id} ${JSON.stringify(item.coefficients)}`).toBe(true); };

  it("puissances", () => {
    verifier("pui-valeur", ({ a, n }, item) => valeur(item.attendu) === a ** n);
    verifier("pui-dix-negatif", ({ n }, item) => proche(valeur(item.attendu), 10 ** -n));
    verifier("pui-produit", ({ m, n }, item) => proche(10 ** m * 10 ** n, 10 ** valeur(item.attendu)));
    verifier("pui-quotient", ({ m, n }, item) => proche(10 ** m / 10 ** n, 10 ** valeur(item.attendu)));
    verifier("pui-scientifique", ({ mantisse, e }, item) => proche(mantisse * 10 ** (e - 1), (mantisse / 10) * 10 ** valeur(item.attendu)));
  });

  it("calcul littéral et équations", () => {
    verifier("lit-valeur", ({ a, b, c, x }, item) => valeur(item.attendu) === a * x * x + b * x + c);
    verifier("lit-reduire", ({ p, q, r, s }, item) => [0, 1, -3, 7].every((x) => p * x + q + r * x + s === Number(item.attendu.x) * x + Number(item.attendu.y)));
    verifier("lit-developper", ({ k, a }, item) => [0, 1, -3, 7].every((x) => k * (x + a) === Number(item.attendu.x) * x + Number(item.attendu.y)));
    verifier("eq-premier-degre", ({ a, b, c }, item) => proche(a * valeur(item.attendu) + b, c));
    verifier("eq-deux-membres", ({ a, b, c, d }, item) => proche(a * valeur(item.attendu) + b, c * valeur(item.attendu) + d));
  });

  it("Pythagore et proportions", () => {
    verifier("pyth-hypotenuse", ({ a, b }, item) => proche(valeur(item.attendu) ** 2, a * a + b * b));
    verifier("pyth-cote", ({ a, c }, item) => proche(valeur(item.attendu) ** 2 + a * a, c * c));
    verifier("prop-quatrieme", ({ n1, p1, n2 }, item) => proche(valeur(item.attendu) / n2, p1 / n1));
    verifier("prop-pourcentage", ({ t, n }, item) => proche(valeur(item.attendu), (t * n) / 100));
  });
});

describe("l'écriture à la française", () => {
  it("les décimaux : la virgule, et une espace fine tous les trois chiffres", () => {
    expect(decimalLatex(1, 1000)).toBe("0{,}001");
    expect(decimalLatex(125, 10)).toBe("12{,}5");
    expect(decimalLatex(45, 10000)).toBe("0{,}0045");
    expect(decimalLatex(45000, 1)).toBe("45\\,000");
    expect(decimalLatex(-3, 4)).toBe("-0{,}75");
    expect(entierLatex(1234567)).toBe("1\\,234\\,567");
    // La fraction est simplifiée d'abord : 75 % de 400 se lit 300, pas « 300,00 » (vu au banc).
    expect(decimalLatex(30000, 100)).toBe("300");
    expect(decimalLatex(250, 100)).toBe("2{,}5");
    expect(decimalLatex(-60, 4)).toBe("-15");
  });

  it("la réponse montrée : le décimal tel qu'on l'écrit, « ax + b » comme dans un cahier", () => {
    expect(latexDe(nombre("1/1000", "0{,}001"))).toBe("0{,}001");
    expect(texteDe(nombre("1/1000", "0{,}001"))).toBe("1/1000");
    expect(latexDe(affine(3, -12))).toBe("3x - 12");
    expect(latexDe(affine(1, 4))).toBe("x + 4");
    expect(latexDe(affine(-1, 0))).toBe("-x");
    expect(latexDe(affine(0, 7))).toBe("7");
    expect(texteDe(affine(3, -12))).toBe("(3 ; -12)");
  });
});
