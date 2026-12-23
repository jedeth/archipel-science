/*
  L'ÉTAPE SE DORE TOUT DE SUITE (23 décembre 2026, PROCHAINE-TRANCHE.md § 2) : les compétences validées par la
  séance sont gardées dans le carnet et ajoutées à la lecture de l'hôte, même hors ligne ; l'hôte confirme
  au retour du réseau ; une étape dorée ne se dédore pas.
*/
import { describe, it, expect } from "vitest";
import { CLE_DES_VALIDEES_LOCALES, valideesLocales, garderDesValidees, avecLesValideesLocales } from "./hote.js";
import { etapesDorees } from "../carte/parentheses.js";

function carnet() {
  const m = new Map();
  return { getItem: (c) => m.get(c) ?? null, setItem: (c, v) => m.set(c, String(v)), removeItem: (c) => m.delete(c), m };
}
const lecture = (validees) => ({ validees, comptes: {}, creature: { stade: 0, nom: null } });

describe("les étapes dorées tout de suite", () => {
  it("une compétence validée hors ligne dore son étape aussitôt ; l'hôte la confirme, elle sort du carnet ; elle reste dorée", () => {
    const c = carnet();
    const avant = lecture(["DIST"]);
    expect(etapesDorees(avant)).toEqual(["p1"]);
    // La séance valide IR_CARRE_PLUS (p5), sans réseau.
    const locales = garderDesValidees(c, ["DIST", "IR_CARRE_PLUS"], avant);
    expect(locales).toEqual(["IR_CARRE_PLUS"]); // DIST, l'hôte l'a déjà
    expect(etapesDorees(avecLesValideesLocales(avant, locales))).toEqual(["p1", "p5"]);
    // Le réseau revient : l'hôte a IR_CARRE_PLUS ; le carnet se vide, l'étape reste dorée.
    const apres = lecture(["DIST", "IR_CARRE_PLUS"]);
    expect(garderDesValidees(c, [], apres)).toEqual([]);
    expect(c.m.has(CLE_DES_VALIDEES_LOCALES)).toBe(false);
    expect(etapesDorees(avecLesValideesLocales(apres, valideesLocales(c)))).toEqual(["p1", "p5"]);
  });

  it("l'hôte relu avant d'avoir reçu la réponse (encore hors ligne) : l'étape ne se dédore pas", () => {
    const c = carnet();
    garderDesValidees(c, ["DOUBLE"], lecture([]));
    // Une lecture gardée, plus ancienne, qui ne l'a pas : l'étape reste dorée.
    expect(etapesDorees(avecLesValideesLocales(lecture([]), garderDesValidees(c, [], lecture([]))))).toEqual(["p3"]);
  });

  it("le carnet se lit avec méfiance ; sans lecture de l'hôte, rien ne change", () => {
    const c = carnet();
    c.setItem(CLE_DES_VALIDEES_LOCALES, "abîmé");
    expect(valideesLocales(c)).toEqual([]);
    c.setItem(CLE_DES_VALIDEES_LOCALES, JSON.stringify(["DIST", "pas un nom", 3]));
    expect(valideesLocales(c)).toEqual(["DIST"]);
    expect(avecLesValideesLocales(null, ["DIST"])).toBeNull();
    const l = lecture(["SIGNE"]);
    expect(avecLesValideesLocales(l, [])).toBe(l);
    expect(CLE_DES_VALIDEES_LOCALES.startsWith("jeu-physique:hote:")).toBe(true); // effacé à chaque connexion
  });
});
