/*
  LES GABARITS DE 4e DU LOT 1 (23 décembre 2026, PROCHAINE-TRANCHE.md parties B et C)
  Cinq gabarits de puissances (pui-base-negative, pui-petits-exposants, pui-puissance, pui-prefixe,
  pui-sci-ecrire) et la réciproque de Pythagore (pyth-reciproque). Ce que vérifie ce fichier :
    · 600 tirages de chacun : l'énoncé se lit, l'attendu est RECALCULÉ par un autre chemin (depuis les
      nombres tirés, sans passer par le gabarit), aucune erreur connue ne vaut la bonne réponse, chaque
      erreur a son message, son libellé et, si elle dit « tu » dans un gabarit qui se chasse, son message
      de chasse ; les démarches valent ce qu'elles prétendent ;
    · les choix du brief et de Jérôme : jamais (10²)² ; « la virgule compensée à l'envers » seulement
      pour un nombre déjà écrit avec une puissance de 10 ; « deux rangs au lieu d'un » seulement entre
      préfixes voisins de mille ; de giga à nano ; un triangle sur deux à peu près rectangle ;
    · avec le VRAI Giac, sur des tirages : la bonne réponse tapée est jugée juste, chaque erreur connue
      tapée est reconnue et nommée par son code ;
    · le texte de pui-valeur : « un produit de n facteurs égaux à a » (seul le texte a changé).
*/
import { describe, it, expect } from "vitest";
import { GABARITS_QUATRIEME, GABARITS_QUATRIEME_LOT_1, GABARIT_QUATRIEME, PREFIXES } from "./quatrieme.js";
import { fabriquerItem, texteDe, latexDe, estUnResultat, jugerUneSaisie, decimalDuTexte } from "./gabarits.js";
import { valeurDUneDemarche, latexDUneDemarche } from "./demarches.js";

const DIT_TU = /(^|[^\p{L}])tu([^\p{L}]|$)/iu;
const TIRAGES = 600;
const items = (g) => Array.from({ length: TIRAGES }, (_, i) => fabriquerItem(g, (i + 1) * 7919, "saisie"));
const G = (id) => GABARIT_QUATRIEME[id];

// La valeur d'un nombre écrit comme les gabarits l'écrivent (« -16 », « 1/500 », « 4.5 »).
const val = (t) => { const m = /^(-?\d+)\/(\d+)$/.exec(String(t)); return m ? Number(m[1]) / Number(m[2]) : Number(t); };
const valeursDe = (r) => (r.sorte === "couple" ? [val(r.x), val(r.y)] : [val(r.valeur)]);
const memeValeur = (a, b) => valeursDe(a).every((v, i) => Math.abs(v - valeursDe(b)[i]) < 1e-12);

describe("les six gabarits du lot 1", () => {
  it("ont des identifiants neufs, hors des quatorze, et se tapent", () => {
    const ids = GABARITS_QUATRIEME_LOT_1.map((g) => g.id);
    expect(ids).toEqual(["pui-base-negative", "pui-petits-exposants", "pui-puissance", "pui-prefixe", "pui-sci-ecrire", "pyth-reciproque"]);
    expect(GABARITS_QUATRIEME).toHaveLength(14);
    for (const g of GABARITS_QUATRIEME_LOT_1) {
      expect(GABARITS_QUATRIEME.map((q) => q.id)).not.toContain(g.id);
      expect(g.modes).toEqual(["saisie"]);
      expect(G(g.id)).toBe(g);
      if (typeof g.demarches !== "function") expect(g.facons, g.id).toEqual(["trous"]);
    }
  });

  for (const g of GABARITS_QUATRIEME_LOT_1) {
    it(`${g.id} : 600 tirages, énoncé lisible, erreurs nommées et jamais égales à la bonne réponse`, () => {
      for (const item of items(g)) {
        expect((item.enonce.match(/\$/g) ?? []).length % 2, item.enonce).toBe(0);
        expect(item.enonce + JSON.stringify(item.erreurs), item.enonce).not.toMatch(/NaN|undefined|Infinity|\+ -|- -/);
        expect(item.attendu.forme, g.id).toBe("resultat");
        for (const v of item.attendu.sorte === "couple" ? [item.attendu.x, item.attendu.y] : [item.attendu.valeur]) expect(estUnResultat(v), `${g.id} ${v}`).toBe(true);
        expect(item.erreurs.length, `${g.id} : au moins une erreur nommée`).toBeGreaterThan(0);
        // Les erreurs que le gabarit écrit (avant le tri de fabriquerItem) : aucune ne vaut la bonne réponse.
        for (const e of g.construire(item.coefficients).erreurs) {
          expect(memeValeur(e.valeur, item.attendu), `${g.id} ${e.code} ${JSON.stringify(item.coefficients)}`).toBe(false);
          expect(g.libelles[e.code], `${g.id} : libellé de ${e.code}`).toEqual(expect.any(String));
          expect(e.valeur.sorte).toBe(item.attendu.sorte);
          expect(e.message.length).toBeGreaterThan(20);
          if (DIT_TU.test(e.message) && typeof g.demarches === "function") expect(e.chasse, `${g.id} ${e.code} : le message dit « tu »`).toEqual(expect.any(String));
          if (e.chasse) expect(DIT_TU.test(e.chasse)).toBe(false);
        }
        expect(latexDe(item.attendu)).not.toMatch(/undefined|null/);
      }
    });
  }

  it("les démarches de la chasse valent ce qu'elles prétendent", () => {
    let verifiees = 0;
    for (const g of GABARITS_QUATRIEME_LOT_1.filter((g) => typeof g.demarches === "function")) {
      for (const item of items(g)) {
        const d = g.demarches(item.coefficients);
        expect(texteDe(valeurDUneDemarche(d.juste.expression)), `${g.id} juste ${JSON.stringify(item.coefficients)}`).toBe(texteDe(item.attendu));
        expect(latexDUneDemarche(d.juste.expression)).toEqual(expect.any(String));
        for (const [code, demarche] of Object.entries(d)) {
          if (code === "juste") continue;
          expect(g.libelles[code], `${g.id} : libellé de ${code}`).toEqual(expect.any(String));
          const erreur = g.construire(item.coefficients).erreurs.find((e) => e.code === code);
          expect(erreur, `${g.id} : la démarche ${code} a son erreur`).toBeDefined();
          expect(texteDe(valeurDUneDemarche(demarche.expression)), `${g.id} ${code}`).toBe(texteDe(erreur.valeur));
          verifiees += 1;
        }
      }
    }
    expect(verifiees).toBeGreaterThan(3000);
  });
});

describe("l'attendu, recalculé par un autre chemin", () => {
  const verifier = (id, test) => { for (const item of items(G(id))) expect(test(item.coefficients, item), `${id} ${JSON.stringify(item.coefficients)}`).toBe(true); };

  it("pui-base-negative : (−a)^n et −a^n, les deux écritures", () => {
    let sans = 0;
    verifier("pui-base-negative", ({ a, n, parentheses }, item) => {
      if (!parentheses) { sans += 1; if (n % 2 !== 0) return false; }
      let p = 1; for (let i = 0; i < n; i++) p *= parentheses ? -a : a;
      return val(item.attendu.valeur) === (parentheses ? p : -p) && item.enonce.includes(parentheses ? `(-${a})^{${n}}` : `$-${a}^{${n}}$`);
    });
    expect(sans).toBeGreaterThan(100);
  });

  it("pui-petits-exposants : a⁰ = 1, a¹ = a, a⁻ⁿ = 1/aⁿ", () => {
    const vues = new Set();
    verifier("pui-petits-exposants", ({ sorte, a, n }, item) => {
      vues.add(sorte);
      const v = val(item.attendu.valeur);
      return sorte === "zero" ? v === 1 : sorte === "un" ? v === a : Math.abs(v * a ** n - 1) < 1e-12;
    });
    expect([...vues].sort()).toEqual(["negatif", "un", "zero"]);
  });

  it("pui-puissance : (10ⁿ)ᵖ = 10^(n·p), jamais n = p = 2", () => {
    verifier("pui-puissance", ({ n, p }, item) => !(n === 2 && p === 2) && Math.abs(Math.log10((10 ** n) ** p) - val(item.attendu.valeur)) < 1e-9);
  });

  it("pui-prefixe : de giga à nano ; les conversions entre voisins de mille", () => {
    expect(PREFIXES.map((p) => p.nom)).toEqual(["giga", "méga", "kilo", "hecto", "déca", "déci", "centi", "milli", "micro", "nano"]);
    const exposants = { G: 9, M: 6, k: 3, "": 0, m: -3 };
    let conversions = 0, exposantsVus = new Set();
    verifier("pui-prefixe", (c, item) => {
      if (c.sorte === "exposant") { exposantsVus.add(PREFIXES[c.i].e); return val(item.attendu.valeur) === PREFIXES[c.i].e; }
      conversions += 1;
      // « q Xu = … Yu » relu dans l'énoncé.
      const m = /^Complète : (\d) (G|M|k|m|)(\w+) = … (G|M|k|m|)(\w+)\.$/.exec(item.enonce);
      if (!m || m[3] !== m[5]) return false;
      const ecart = exposants[m[2]] - exposants[m[4]];
      const deuxRangs = item.erreurs.find((e) => e.code === "DEUX-RANGS");
      return Math.abs(ecart) === 3 && Math.abs(val(item.attendu.valeur) - Number(m[1]) * 10 ** ecart) < 1e-12
        && Math.abs(val(deuxRangs.valeur.valeur) - Number(m[1]) * 10 ** (2 * ecart)) < 1e-12 && item.attendu.unite === m[4] + m[5];
    });
    expect(conversions).toBeGreaterThan(200);
    expect([...exposantsVus].sort((a, b) => a - b)).toEqual([-9, -6, -3, -2, -1, 1, 2, 3, 6, 9]);
  });

  it("pui-sci-ecrire : m × 10^e vaut le nombre de l'énoncé, 1 ≤ m < 10 ; « à l'envers » seulement depuis une puissance de 10", () => {
    // Le nombre de l'énoncé, relu dans son LaTeX : « 45\,000 », « 0{,}0032 », « 0{,}45 \times 10^{3} ».
    const lire = (enonce) => {
      const t = /^Écris \$(.*)\$ en écriture scientifique\.$/.exec(enonce)[1].replace(/\\,/g, "").replace("{,}", ".");
      const p = /^(.*) \\times 10\^\{(-?\d+)\}$/.exec(t);
      return p ? { valeur: Number(p[1]) * 10 ** Number(p[2]), puissance: true, k: Number(p[2]) } : { valeur: Number(t), puissance: false };
    };
    let depuisUnePuissance = 0;
    verifier("pui-sci-ecrire", (c, item) => {
      const { valeur, puissance, k } = lire(item.enonce);
      const m = val(item.attendu.x), e = val(item.attendu.y);
      const envers = item.erreurs.some((x) => x.code === "ENVERS");
      if (puissance) { depuisUnePuissance += 1; if (k === 0) return false; }
      // La virgule qui glisse porte le nombre à réécrire (sans la puissance de 10), en chiffres : sa valeur
      // fois 10^k est le nombre de l'énoncé.
      const surLaFigure = Number(item.figure.ecrit.replace(",", ".")) * 10 ** (puissance ? k : 0);
      if (item.figure.sorte !== "virgule" || !/^\d+(,\d+)?$/.test(item.figure.ecrit) || Math.abs(surLaFigure - valeur) / valeur > 1e-12) return false;
      return m >= 1 && m < 10 && Math.abs(m * 10 ** e - valeur) / valeur < 1e-12 && envers === puissance && decimalDuTexte(item.attendu.x) !== null && !latexDe(item.attendu).includes("frac");
    });
    expect(depuisUnePuissance).toBeGreaterThan(100);
  });

  it("pyth-reciproque : le carré du plus grand côté, la somme des deux autres ; la conclusion ; à peu près moitié de rectangles", () => {
    let rectangles = 0;
    verifier("pyth-reciproque", ({ AB, AC, BC }, item) => {
      const [a, b, c] = [AB, AC, BC].sort((x, y) => x - y);
      const droit = a * a + b * b === c * c;
      if (droit) rectangles += 1;
      return a + b > c && b < c && val(item.attendu.x) === c * c && val(item.attendu.y) === a * a + b * b
        && item.explication.includes(droit ? "égaux, donc le triangle est rectangle" : "différents, donc le triangle n'est pas rectangle");
    });
    expect(rectangles / TIRAGES).toBeGreaterThan(0.4);
    expect(rectangles / TIRAGES).toBeLessThan(0.6);
  });

  it("l'exemple du brief : 6, 8 et 11 donnent 121 et 100, et les deux erreurs nommées", () => {
    const item = fabriquerItem({ ...G("pyth-reciproque"), tirer: () => ({ AB: 6, AC: 8, BC: 11 }) }, 1, "saisie");
    expect([item.attendu.x, item.attendu.y]).toEqual(["121", "100"]);
    expect(item.explication).toBe("$BC^2 = 121$ et $AB^2 + AC^2 = 100$ : différents, donc le triangle n'est pas rectangle.");
    expect(item.erreurs.map((e) => [e.code, e.valeur.x, e.valeur.y])).toEqual([["SOMME", "11", "14"], ["GRAND-DANS-LA-SOMME", "36", "185"]]);
  });

  it("les exemples du brief, puissances", () => {
    const avec = (id, c) => fabriquerItem({ ...G(id), tirer: () => c }, 1, "saisie");
    const neg = avec("pui-base-negative", { a: 2, n: 5, parentheses: true });
    expect([neg.attendu.valeur, ...neg.erreurs.map((e) => `${e.code}=${e.valeur.valeur}`)]).toEqual(["-32", "SIGNE=32", "PRODUIT=-10"]);
    const moins = avec("pui-base-negative", { a: 3, n: 4, parentheses: false });
    expect([moins.attendu.valeur, moins.erreurs[0].code, moins.erreurs[0].valeur.valeur]).toEqual(["-81", "SANS-PARENTHESES", "81"]);
    expect(avec("pui-petits-exposants", { sorte: "negatif", a: 2, n: 3 }).erreurs.map((e) => e.valeur.valeur)).toEqual(["-8", "-6"]);
    expect(avec("pui-petits-exposants", { sorte: "zero", a: 7, n: 0 }).erreurs.map((e) => e.valeur.valeur)).toEqual(["0", "7"]);
    expect(avec("pui-puissance", { n: 2, p: 3 }).erreurs.map((e) => e.valeur.valeur)).toEqual(["5", "8"]);
    const micro = avec("pui-prefixe", { sorte: "exposant", i: 8, unite: "g" });
    expect([micro.enonce, micro.attendu.valeur, ...micro.erreurs.map((e) => e.valeur.valeur)]).toEqual(["Complète : 1 µg = $10^{\\ldots}$ g. Quel est l'exposant ?", "-6", "6", "-3"]);
    const go = avec("pui-prefixe", { sorte: "conversion", k: 0, unite: "o", quantite: 2, versLePetit: true });
    expect([go.enonce, go.attendu.valeur, go.attendu.unite]).toEqual(["Complète : 2 Go = … Mo.", "2000", "Mo"]);
    expect(go.erreurs.find((e) => e.code === "DEUX-RANGS").valeur.valeur).toBe("2000000");
    const sci = avec("pui-sci-ecrire", { mantisse: 45, e: 4, puissance: false, d: 1 });
    expect([sci.enonce, latexDe(sci.attendu)]).toEqual(["Écris $45\\,000$ en écriture scientifique.", "4{,}5 \\times 10^{4}"]);
    expect(sci.erreurs.find((e) => e.code === "TROP-GRAND").message).toContain("C'est bien égal, mais le premier nombre doit être entre 1 et 10, 10 exclu.");
    expect(sci.erreurs.map((e) => e.code)).not.toContain("ENVERS");
    const depuis = avec("pui-sci-ecrire", { mantisse: 45, e: 2, puissance: true, d: -1 });
    expect([depuis.enonce, latexDe(depuis.attendu)]).toEqual(["Écris $0{,}45 \\times 10^{3}$ en écriture scientifique.", "4{,}5 \\times 10^{2}"]);
    expect(depuis.erreurs.find((e) => e.code === "ENVERS").valeur).toMatchObject({ x: "9/2", y: "4" });
  });

  it("pui-valeur dit « un produit de n facteurs égaux à a » ; ni son code ni sa valeur ne changent", () => {
    const item = fabriquerItem({ ...G("pui-valeur"), tirer: () => ({ a: 2, n: 5 }) }, 1, "saisie");
    const e = item.erreurs.find((x) => x.code === "PRODUIT");
    expect(e.message).toBe("Tu as multiplié 2 par 5. $2^{5}$, c'est un produit de 5 facteurs égaux à 2.");
    expect(e.valeur.valeur).toBe("10");
    expect(item.attendu.valeur).toBe("32");
  });
});

describe("avec le vrai Giac : la bonne réponse est juste, chaque erreur connue est nommée", () => {
  // Ce que l'enfant taperait : « 4,5 » plutôt que « 9/2 » pour un premier nombre décimal.
  const tape = (v, decimal) => (decimal ? (decimalDuTexte(v) ?? v).replace("{,}", ",") : String(v));
  const saisieDe = (r) => (r.sorte === "couple" ? { x: tape(r.x, r.ecriture === "scientifique"), y: tape(r.y, false) } : { n: tape(r.valeur, false) });

  it("40 tirages de chacun", async () => {
    const { giacPourLesEssais } = await import("../lib/giac-pour-les-essais.js");
    const interroger = await giacPourLesEssais();
    let erreursVues = 0;
    for (const g of GABARITS_QUATRIEME_LOT_1) {
      for (let i = 1; i <= 40; i++) {
        const item = fabriquerItem(g, i * 104729, "saisie");
        expect(await jugerUneSaisie(item, saisieDe(item.attendu), interroger), `${g.id} ${JSON.stringify(item.coefficients)}`).toMatchObject({ verdict: "juste" });
        for (const e of item.erreurs) {
          expect(await jugerUneSaisie(item, saisieDe(e.valeur), interroger), `${g.id} ${e.code} ${JSON.stringify(item.coefficients)}`).toEqual({ verdict: "faux", erreur: e.code });
          erreursVues += 1;
        }
      }
    }
    expect(erreursVues).toBeGreaterThan(300);
  }, 60000);
});
