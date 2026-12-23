/*
  ISOLER UNE GRANDEUR, ET LES LOIS AFFINES (23 décembre 2026, PROCHAINE-TRANCHE.md partie A).
  1. Des écritures tapées au pavé, jugées par le vrai Giac, avec leur verdict attendu : justes dans tous
     les ordres, fausses connues, fausses inconnues, illisibles.
  2. Chaque gabarit sur 600 tirages : l'attendu recalculé par un autre chemin, aucune erreur égale à la
     bonne réponse.
  3. Le pavé d'une formule, et le choix de la nature dans la séance.
*/
import { describe, it, expect, beforeAll } from "vitest";
import { GABARIT_ISOLER_ET_AFFINES, LOIS_PRODUIT, LOIS_CARRE } from "./isoler-et-affines.js";
import { fabriquerItem, jugerDesChamps, MESSAGES_ILLISIBLE, messageAReprendre, texteDe, lettresDe, remplacerLesLettres } from "./gabarits.js";
import { paveDeFormule } from "../clavier/touches.js";
import { tirerUnItem, progressionNeuve, ranger } from "../seance/seance.js";
import { jugerChasse } from "../seance/modes.js";
import { creerHasard } from "./hasard.js";
import { giacPourLesEssais } from "../lib/giac-pour-les-essais.js";

let giac;
beforeAll(async () => { giac = await giacPourLesEssais(); }, 60000);

// Un item d'isolation sur la loi de rang « loi ».
const iso = (id, loi) => fabriquerItem({ ...GABARIT_ISOLER_ET_AFFINES[id], tirer: () => ({ loi }) }, 1, "saisie");

describe("isoler : des écritures tapées, jugées par le vrai Giac", () => {
  // [gabarit, loi, ce que l'élève tape (LaTeX de MathLive), le verdict attendu, le code ou la raison]
  const CAS = [
    // z = ½·g·t², isoler g → 2z/t² : justes dans tous les ordres
    ["iso-produit", 5, "\\frac{2z}{t^{2}}", "juste"],
    ["iso-produit", 5, "2\\frac{z}{t^2}", "juste"],
    ["iso-produit", 5, "\\frac{z\\times2}{t^2}", "juste"],
    ["iso-produit", 5, "2z\\div t^{2}", "juste"],
    ["iso-produit", 5, "\\frac{4z}{2t^2}", "juste"],
    // fausses connues
    ["iso-produit", 5, "\\frac{z}{t^2}", "faux", "FACTEUR_2_OUBLIE"],
    ["iso-produit", 5, "\\frac{z}{2t^2}", "faux", "DEMI_MAL_PASSE"],
    ["iso-produit", 5, "2zt^2", "faux", "PRODUIT_AU_LIEU_QUOTIENT"],
    ["iso-produit", 5, "\\frac{t^2}{2z}", "faux", "QUOTIENT_INVERSE"],
    // P = m·g, isoler m
    ["iso-produit", 0, "\\frac{P}{g}", "juste"],
    ["iso-produit", 0, "P\\div g", "juste"],
    ["iso-produit", 0, "Pg", "faux", "PRODUIT_AU_LIEU_QUOTIENT"],
    ["iso-produit", 0, "\\frac{g}{P}", "faux", "QUOTIENT_INVERSE"],
    // v = d/t, isoler d
    ["iso-produit", 4, "vt", "juste"],
    ["iso-produit", 4, "t\\times v", "juste"],
    ["iso-produit", 4, "\\frac{v}{t}", "faux", "QUOTIENT_AU_LIEU_PRODUIT"],
    // z = ½·g·t², isoler t → √(2z/g)
    ["iso-carre", 0, "\\sqrt{\\frac{2z}{g}}", "juste"],
    ["iso-carre", 0, "\\frac{\\sqrt{2z}}{\\sqrt{g}}", "juste"],
    ["iso-carre", 0, "\\sqrt{\\frac{4z}{2g}}", "juste"],
    ["iso-carre", 0, "\\sqrt{2z\\div g}", "juste"],
    ["iso-carre", 0, "\\frac{2z}{g}", "faux", "RACINE_OUBLIEE"],
    ["iso-carre", 0, "\\frac{z}{2g}", "faux", "DEMI_MAL_PASSE"],
    ["iso-carre", 0, "\\sqrt{\\frac{z}{2g}}", "faux", "DEMI_MAL_PASSE"],
    ["iso-carre", 0, "\\frac{\\sqrt{2z}}{g}", "faux", "RACINE_PARTIELLE"],
    ["iso-carre", 0, "\\sqrt{\\frac{g}{2z}}", "faux", "QUOTIENT_INVERSE"],
    ["iso-carre", 0, "\\sqrt{\\frac{z}{g}}", "faux", "FACTEUR_2_OUBLIE"],
    // v² = 2·g·z, isoler v → √(2gz), dans tous les ordres
    ["iso-carre", 1, "\\sqrt{2gz}", "juste"],
    ["iso-carre", 1, "\\sqrt{2zg}", "juste"],
    ["iso-carre", 1, "\\sqrt{2}\\sqrt{gz}", "juste"],
    ["iso-carre", 1, "2gz", "faux", "RACINE_OUBLIEE"],
    // fausses inconnues
    ["iso-carre", 0, "\\frac{2z}{g^2}", "faux", null],
    ["iso-produit", 0, "P-g", "faux", null],
    // illisibles
    ["iso-carre", 0, "\\sqrt{\\frac{2x}{g}}", "illisible", "lettre-formule"],
    ["iso-carre", 0, "\\sqrt{\\frac{2z}{g}}+t", "illisible", "inconnue"],
    ["iso-produit", 0, "", "illisible", "case-vide"],
  ];

  it(`${CAS.length} écritures, chacune avec son verdict`, async () => {
    expect(CAS.length).toBeGreaterThanOrEqual(30);
    for (const [id, loi, latex, verdict, quoi] of CAS) {
      const item = iso(id, loi);
      const j = await jugerDesChamps(item, { n: latex }, giac);
      const attendu = verdict === "illisible" ? { verdict, erreur: null, raison: quoi } : { verdict, erreur: verdict === "juste" ? null : quoi };
      expect(j, `${id} (loi ${loi}) : « ${latex} »`).toEqual(attendu);
    }
  }, 120000);

  it("les raisons d'une réponse illisible ont leur message", () => {
    for (const raison of ["lettre-formule", "inconnue"]) expect(MESSAGES_ILLISIBLE[raison]).toBeTruthy();
    expect(messageAReprendre({ verdict: "illisible", raison: "inconnue" })).toBe(MESSAGES_ILLISIBLE.inconnue);
  });

  it("les lettres d'une écriture, et leur remplacement : « sqrt » n'est pas une lettre", () => {
    expect(lettresDe("sqrt(((2*z)/(g)))")).toEqual(["z", "g"]);
    expect(remplacerLesLettres("sqrt(2*z/g)", { z: 3, g: 7 })).toBe("sqrt(2*(3)/(7))");
  });
});

/*
  Évalue en JavaScript une écriture pour Giac (« sqrt(2*z/g) ») en des valeurs données : un autre chemin
  que Giac, pour recalculer l'attendu.
*/
function evaluer(ecriture, valeurs) {
  const js = remplacerLesLettres(ecriture, valeurs).replace(/sqrt/g, "Math.sqrt").replace(/\^/g, "**");
  return Function(`"use strict"; return (${js});`)();
}

// Chaque loi, écrite en JavaScript : la grandeur isolée, remise dans la loi, doit la vérifier.
const VERIFIER_PRODUIT = [
  ({ P, g }, m) => P - m * g, ({ v, g }, t) => v - g * t, ({ U, R }, I) => U - R * I,
  ({ d, v }, t) => v - d / t, ({ v, t }, d) => v - d / t, ({ z, t }, g) => z - 0.5 * g * t * t,
];
const VERIFIER_CARRE = [({ z, g }, t) => z - 0.5 * g * t * t, ({ g, z }, v) => v * v - 2 * g * z, ({ d, a }, t) => d - 0.5 * a * t * t];

describe("600 tirages par gabarit : l'attendu recalculé par un autre chemin, aucune erreur égale à la réponse", () => {
  for (const [id, lois, verifier] of [["iso-produit", LOIS_PRODUIT, VERIFIER_PRODUIT], ["iso-carre", LOIS_CARRE, VERIFIER_CARRE]]) {
    it(`${id} : la grandeur isolée vérifie la loi ; chaque erreur donne une autre valeur`, () => {
      const vues = new Set();
      for (let graine = 1; graine <= 600; graine++) {
        const item = fabriquerItem(GABARIT_ISOLER_ET_AFFINES[id], graine * 7919, "saisie");
        const loi = item.coefficients.loi;
        vues.add(loi);
        const valeurs = Object.fromEntries(item.attendu.lettres.map((l, rang) => [l, [3, 7, 11][rang]]));
        const x = evaluer(item.attendu.valeur, valeurs);
        expect(Math.abs(verifier[loi](valeurs, x)), `${id}, loi ${loi}`).toBeLessThan(1e-9);
        expect(item.attendu.lettres).not.toContain(item.attendu.inconnue);
        for (const e of item.erreurs) expect(Math.abs(evaluer(e.valeur.valeur, valeurs) - x), `${id}, loi ${loi}, ${e.code}`).toBeGreaterThan(1e-6);
        expect(item.erreurs.length).toBe(lois[loi].erreurs.length);
      }
      expect(vues.size).toBe(lois.length);
    });
  }

  it("aff-tableau : a et b recalculés depuis deux lignes du tableau ; aucune erreur égale à la réponse", () => {
    for (let graine = 1; graine <= 600; graine++) {
      const item = fabriquerItem(GABARIT_ISOLER_ET_AFFINES["aff-tableau"], graine * 7919, "saisie");
      const ys = item.enonce.match(/y & ([^\\]+) \\end/)[1].split(" & ").map(Number);
      const a = ys[1] - ys[0], b = ys[0] - a;
      expect([Number(item.attendu.x), Number(item.attendu.y)]).toEqual([a, b]);
      expect(a).not.toBe(0);
      for (const e of item.erreurs) expect(texteDe(e.valeur)).not.toBe(texteDe(item.attendu));
    }
  });

  it("aff-graphe : a et b recalculés depuis deux points ; tous les points dans le repère (entre −7 et 7)", () => {
    for (let graine = 1; graine <= 600; graine++) {
      const item = fabriquerItem(GABARIT_ISOLER_ET_AFFINES["aff-graphe"], graine * 7919, "saisie");
      const [p1, p2] = item.figure.points;
      const a = (p2.y - p1.y) / (p2.x - p1.x), b = p1.y - a * p1.x;
      expect([Number(item.attendu.x), Number(item.attendu.y)]).toEqual([a, b]);
      for (const p of item.figure.points) expect(Math.abs(p.y)).toBeLessThanOrEqual(7);
      expect(Math.abs(b)).toBeLessThanOrEqual(7);
      expect(item.figure.courbes[0].f(5)).toBe(5 * a + b);
      for (const e of item.erreurs) expect(texteDe(e.valeur)).not.toBe(texteDe(item.attendu));
    }
  });

  it("aff-nature : la nature recalculée depuis le tableau ; une seule proposition juste, celle de l'attendu, avec sa preuve", () => {
    const g = GABARIT_ISOLER_ET_AFFINES["aff-nature"];
    const natures = new Set();
    for (let graine = 1; graine <= 600; graine++) {
      const item = fabriquerItem(g, graine * 7919, "saisie");
      const ys = item.enonce.match(/y & ([^\\]+) \\end/)[1].split(" & ").map(Number);
      const accroissements = ys.slice(1).map((y, i) => y - ys[i]);
      const affine = accroissements.every((d) => d === accroissements[0]);
      const nature = !affine ? "ni" : ys[0] - accroissements[0] === 0 ? "prop" : "affine";
      expect(item.coefficients.nature, `graine ${graine}`).toBe(nature);
      natures.add(nature);
      const propositions = g.propositions(item.coefficients);
      expect(propositions.length).toBe(3);
      expect(propositions.filter((p) => p.juste).length).toBe(1);
      expect(propositions.find((p) => p.juste).latex).toBe(item.attendu.latex);
      expect(propositions.find((p) => p.juste).note).toMatch(/quand x augmente de 1, y augmente/i);
      for (const p of propositions.filter((q) => !q.juste)) expect(item.erreurs.map((e) => e.code)).toContain(p.code);
    }
    expect([...natures].sort()).toEqual(["affine", "ni", "prop"]);
  });
});

describe("le pavé d'une formule, et le choix de la nature dans la séance", () => {
  it("le pavé : cinq colonnes par rangée, les lettres de la loi seulement, la fraction et la racine", () => {
    for (const lettres of [["z", "g"], ["P", "g"], ["v", "t"], ["d"], ["a", "b", "c"]]) {
      const pave = paveDeFormule(lettres);
      for (const rangee of pave) expect(rangee.reduce((s, t) => s + t.largeur, 0), lettres.join()).toBe(5);
      const ids = pave.flat().map((t) => t.id);
      for (const l of lettres) expect(ids).toContain(`lettre-${l}`);
      expect(ids.filter((id) => id.startsWith("lettre-")).length).toBe(lettres.length);
      expect(ids).toEqual(expect.arrayContaining(["fraction", "racine", "carre", "valider"]));
    }
  });

  it("aff-nature dans la séance : toujours un choix, trois propositions mélangées ; juger le choix, le ranger sous G_AFFINE", () => {
    const programme = { cle: "essai", competences: ["aff-nature"] };
    const hasard = creerHasard(11);
    for (let i = 0; i < 20; i++) {
      const p = progressionNeuve();
      const item = tirerUnItem(p, hasard, Date.parse("2026-12-23T10:00:00Z"), programme);
      expect(item.facon).toBe("chasse");
      expect(item.consigne).toBe("Une seule de ces réponses est juste. Laquelle ?");
      expect(item.propositions.length).toBe(3);
      const juste = item.propositions.findIndex((q) => q.juste);
      expect(jugerChasse(item, juste)).toEqual({ verdict: "juste", erreur: null });
      const fausse = item.propositions.findIndex((q) => !q.juste);
      const j = jugerChasse(item, fausse);
      expect(j.verdict).toBe("faux");
      expect(j.message).toBeTruthy();
      ranger(p, item, j, 5000, "2026-12-23T10:00:00.000Z");
      expect(p.competences.G_AFFINE.tentatives.at(-1)).toMatchObject({ juste: false, code: j.erreur, mode: "chasse", forme: "nue" });
    }
  });

  it("iso-carre rangé sous G_ISOLER_CARRE, en forme habillée", () => {
    const p = progressionNeuve();
    ranger(p, { ...iso("iso-carre", 0), facon: "trous" }, { verdict: "juste", erreur: null }, 5000, "2026-12-23T10:00:00.000Z");
    expect(p.competences.G_ISOLER_CARRE.tentatives[0]).toMatchObject({ juste: true, forme: "habillee" });
  });
});
