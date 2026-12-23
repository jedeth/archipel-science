/*
  UNE CASE VIDE N'EST JAMAIS UNE FAUTE (23 décembre 2026, PROCHAINE-TRANCHE.md partie D), DANS LE JEU.
  L'ESSAI GÉNÉRAL, pour tous les gabarits à deux cases de la séance et de l'Olympiade, présents et à venir :
  vider l'une ou l'autre case donne « à compléter » (illisible, raison « case-vide », sans même demander à
  Giac), jamais une erreur ; et la séance dit pourquoi (rappelDeCaseVide), sans dire quelle case attend 1.
  Puis la remarque « 1 × x s'écrit simplement x » après une réponse juste.
*/
import { describe, it, expect } from "vitest";
import { TOUTES_LES_COMPETENCES, GABARIT_DE_LA_SEANCE } from "./programmes.js";
import { GABARITS_VECTEURS } from "../olympiade/vecteurs.js";
import { GABARITS_FONCTIONS } from "../olympiade/fonctions.js";
import { fabriquerItem, jugerDesChamps, latexDe, rappelDeCaseVide, remarqueDesUns, MESSAGE_CASE_VIDE, messageAReprendre } from "../olympiade/gabarits.js";
import { GABARIT_QUATRIEME } from "../olympiade/quatrieme.js";
import { GABARIT_LITTERAL_SECONDE } from "../olympiade/litteral-seconde.js";

// Le LaTeX d'une valeur de case, comme MathLive l'écrirait (« 7/2 » → « \frac{7}{2} »).
const enLatex = (v) => String(v).replace(/^(-?)(\d+)\/(\d+)$/, "$1\\frac{$2}{$3}").replace(/sqrt\((\d+)\)/g, "\\sqrt{$1}");
// Un Giac qui ne doit jamais être appelé : une case vide ne lui est pas envoyée.
const jamais = async () => { throw new Error("Giac interrogé pour une réponse incomplète"); };

const tous = [...new Map([...TOUTES_LES_COMPETENCES.map((id) => GABARIT_DE_LA_SEANCE[id]), ...GABARITS_VECTEURS, ...GABARITS_FONCTIONS].map((g) => [g.id, g])).values()]
  .filter((g) => g.modes.includes("saisie"));

describe("l'essai général : une case vidée n'est jamais une erreur", () => {
  it("le message est celui du brief, le même que dans l'ancienne appli", () => {
    expect(MESSAGE_CASE_VIDE).toBe("Il reste une case vide. Devant une lettre seule, écris 1. S'il n'y a pas de terme, écris 0.");
    expect(messageAReprendre({ verdict: "illisible", raison: "case-vide" })).toBe("Une case est restée vide.");
  });

  it("tous les gabarits à deux cases, 30 tirages chacun : l'une ou l'autre case vide → « case vide », sans Giac ; le rappel s'affiche", async () => {
    let vus = 0;
    for (const g of tous) {
      for (let i = 1; i <= 30; i++) {
        const item = fabriquerItem(g, i * 7919, "saisie");
        if (item.attendu.sorte !== "couple") continue;
        const x = enLatex(item.attendu.x), y = enLatex(item.attendu.y);
        for (const champs of [{ x, y: "" }, { x: "", y }, { x, y: " " }]) {
          expect(await jugerDesChamps(item, champs, jamais), `${g.id} ${JSON.stringify(champs)}`).toEqual({ verdict: "illisible", erreur: null, raison: "case-vide" });
          expect(rappelDeCaseVide(item.attendu.sorte, champs.x, champs.y), g.id).toBe(MESSAGE_CASE_VIDE);
          vus++;
        }
        expect(rappelDeCaseVide(item.attendu.sorte, x, y)).toBeNull();     // tout rempli : on peut valider
        expect(rappelDeCaseVide(item.attendu.sorte, "", "")).toBeNull();   // rien encore : rien à dire
      }
    }
    expect(vus).toBeGreaterThan(1000);
  });

  it("une réponse à une case (un nombre, une expression) n'a pas de rappel : vide, Valider reste grisé", () => {
    expect(rappelDeCaseVide("nombre", "", "")).toBeNull();
    expect(rappelDeCaseVide("expression", "", "")).toBeNull();
  });
});

describe("« 1 × x s'écrit simplement x »", () => {
  it("dans une expression, un 1 écrit devant x ; et pas pour 21x, 0,1x ni x tout court", () => {
    const item = { attendu: { sorte: "expression" } };
    expect(remarqueDesUns(item, { n: "1*x^(2)+14*x+49" })).toBe("1 × x s'écrit simplement x.");
    expect(remarqueDesUns(item, { n: "2*x^(2)-1*x" })).toBe("−1 × x s'écrit simplement −x.");
    expect(remarqueDesUns(item, { n: "(1*x+3)^(2)" })).toBe("1 × x s'écrit simplement x.");
    for (const n of ["x^(2)+14*x+49", "21*x+1", "0.1*x", "x+1"]) expect(remarqueDesUns(item, { n }), n).toBeNull();
  });

  it("dans « ☐ x + ☐ », la case devant x remplie de 1 ou de −1", () => {
    const item = { attendu: { sorte: "couple", ecriture: "affine" } };
    expect(remarqueDesUns(item, { x: "1", y: "4" })).toBe("1 × x s'écrit simplement x.");
    expect(remarqueDesUns(item, { x: "-1", y: "4" })).toBe("−1 × x s'écrit simplement −x.");
    expect(remarqueDesUns(item, { x: "2", y: "1" })).toBeNull();
    expect(remarqueDesUns({ attendu: { sorte: "couple" } }, { x: "1", y: "1" })).toBeNull();   // des coordonnées : pas de lettre
  });

  it("avec le vrai Giac : « 1x² + 14x + 49 » est juste, avec la remarque ; « x² + 14x + 49 » est juste, sans", async () => {
    const { giacPourLesEssais } = await import("../lib/giac-pour-les-essais.js");
    const interroger = await giacPourLesEssais();
    const item = fabriquerItem({ ...GABARIT_LITTERAL_SECONDE["lit2-carre-plus"], tirer: () => ({ a: 1, b: 7 }) }, 1, "saisie");
    expect(await jugerDesChamps(item, { n: "1x^2+14x+49" }, interroger)).toEqual({ verdict: "juste", erreur: null, remarque: "1 × x s'écrit simplement x." });
    expect(await jugerDesChamps(item, { n: latexDe(item.attendu) }, interroger)).toEqual({ verdict: "juste", erreur: null });
    // « ☐ x + ☐ » (réduire, en 4e) : 1 dans la case devant x.
    const reduire = fabriquerItem({ ...GABARIT_QUATRIEME["lit-reduire"], tirer: () => ({ p: 2, q: 3, r: -1, s: 4 }) }, 1, "saisie");
    expect(await jugerDesChamps(reduire, { x: "1", y: "7" }, interroger)).toEqual({ verdict: "juste", erreur: null, remarque: "1 × x s'écrit simplement x." });
  }, 60000);
});
