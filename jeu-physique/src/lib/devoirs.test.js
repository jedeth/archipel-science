/*
  LES DEVOIRS DANS LE JEU (23 décembre 2026, PROCHAINE-TRANCHE.md partie C) : lire ce que l'hôte envoie,
  le garder hors ligne, compter les réponses qui attendent, choisir le devoir à montrer, et en faire un
  programme de séance.
*/
import { describe, it, expect } from "vitest";
import { adresseDesDevoirs, lireLesDevoirs, demanderLesDevoirs, devoirsGardes, garderLesDevoirs, CLE_DES_DEVOIRS, CLE_DES_COMPTES, reponseDansLeDevoir, compterUneReponse, comptesGardes, ajouterLesComptes, devoirAMontrer, devoirDeLaCle } from "./devoirs.js";
import { programmeDuDevoir, GABARIT_DE_LA_SEANCE } from "../seance/programmes.js";
import { tirerUnItem, progressionNeuve } from "../seance/seance.js";
import { creerHasard } from "../olympiade/hasard.js";

// Un carnet en mémoire, comme localStorage.
function carnet() {
  const m = new Map();
  return { getItem: (c) => m.get(c) ?? null, setItem: (c, v) => m.set(c, String(v)), removeItem: (c) => m.delete(c), m };
}
const recu = (sur = {}) => ({
  id: "d1", niveaux: [4], competences: null, nombre: 5, creeLe: "2026-12-20T08:00:00.000Z", echeance: "2026-12-27", clos: false,
  libelle: "Niveau 4 · 5 exercices avant le dimanche 27 décembre", admises: ["IR_CARRE_PLUS", "IR_CARRE_MOINS", "IR_DIFF"],
  avancement: { fait: 2, justes: 2, erreurs: {}, etat: "en cours" }, luLe: "2026-12-23T08:00:00.000Z", ...sur,
});
const enAttente = (gabarit, coefficients, date) => ({ item: { gabarit, coefficients }, jugement: { verdict: "juste", erreur: null }, tempsMs: 1, date });

describe("lire et garder les devoirs", () => {
  it("l'adresse est à côté de celle de la progression ; pas d'hôte, pas d'adresse", () => {
    expect(adresseDesDevoirs("/")).toBe("/api/devoirs");
    expect(adresseDesDevoirs("/exercices")).toBe("/api/devoirs");
    expect(adresseDesDevoirs(null)).toBeNull();
  });

  it("lit avec méfiance : un devoir mal formé est écarté, le reste gardé", () => {
    expect(lireLesDevoirs("non")).toEqual([]);
    const lus = lireLesDevoirs([recu(), { ...recu(), id: "" }, { ...recu(), nombre: 0 }, { ...recu(), avancement: null }, { ...recu(), id: "d2", chapitres: ["4e-puissances", 3] }]);
    expect(lus.map((d) => d.id)).toEqual(["d1", "d2"]);
    expect(lus[1].chapitres).toEqual(["4e-puissances"]);
  });

  it("demanderLesDevoirs : lus (et gardés), refusés (et oubliés), injoignable (les gardés)", async () => {
    const c = carnet();
    const ok = await demanderLesDevoirs("/", c, async () => ({ ok: true, status: 200, json: async () => [recu()] }));
    expect(ok.etat).toBe("lus");
    expect(devoirsGardes(c).map((d) => d.id)).toEqual(["d1"]);
    expect(CLE_DES_DEVOIRS.startsWith("jeu-physique:hote:")).toBe(true); // effacé par l'appli à chaque connexion
    const panne = await demanderLesDevoirs("/", c, async () => { throw new Error("pas de réseau"); });
    expect(panne).toMatchObject({ etat: "injoignable" });
    expect(panne.devoirs.map((d) => d.id)).toEqual(["d1"]);
    const refus = await demanderLesDevoirs("/", c, async () => ({ ok: false, status: 401 }));
    expect(refus).toEqual({ etat: "refuses", devoirs: [] });
    expect(devoirsGardes(c)).toEqual([]);
    expect(await demanderLesDevoirs(null, c, async () => { throw new Error("jamais"); })).toEqual({ etat: "sans-hote", devoirs: [] });
    garderLesDevoirs(c, "abîmé");
    expect(devoirsGardes(c)).toEqual([]);
  });
});

describe("compter hors ligne, et choisir le devoir à montrer", () => {
  const devoir = lireLesDevoirs([recu()])[0];

  it("une réponse du jeu est dans le périmètre si elle est faite depuis la création du devoir, et travaille une compétence admise", () => {
    expect(reponseDansLeDevoir(devoir, { gabarit: "lit2-carre-plus", coefficients: { a: 1, b: 2 } }, "2026-12-23T09:00:00.000Z")).toBe(true);
    expect(reponseDansLeDevoir(devoir, { gabarit: "lit2-carre-plus", coefficients: { a: 1, b: 2 } }, "2026-12-19T09:00:00.000Z"), "avant le devoir").toBe(false);
    expect(reponseDansLeDevoir(devoir, { gabarit: "lit2-double", coefficients: { a: 1, b: 2, c: 1, d: 3 } }, "2026-12-23T09:00:00.000Z"), "DOUBLE : hors du niveau 4").toBe(false);
    expect(reponseDansLeDevoir(devoir, { gabarit: "lit2-factoriser-identite", coefficients: { sorte: "diff", a: 1, b: 2 } }, "2026-12-23T09:00:00.000Z")).toBe(true);
    expect(reponseDansLeDevoir(devoir, { gabarit: "inconnu", coefficients: {} }, "2026-12-23T09:00:00.000Z")).toBe(false);
    expect(reponseDansLeDevoir(devoir, null, "2026-12-23T09:00:00.000Z")).toBe(false);
  });

  it("le compte du jeu : chaque réponse du périmètre avance le devoir, à partir du plus grand de son compte et de celui de l'hôte", () => {
    const c = carnet();
    const item = { gabarit: "lit2-carre-plus", coefficients: { a: 1, b: 2 } };
    expect(compterUneReponse(c, [devoir], item, "2026-12-23T09:00:00.000Z")).toEqual({ d1: 3 }); // l'hôte en a 2
    expect(compterUneReponse(c, [devoir], item, "2026-12-23T09:01:00.000Z")).toEqual({ d1: 4 });
    expect(compterUneReponse(c, [devoir], { gabarit: "vec-somme", coefficients: {} }, "2026-12-23T09:02:00.000Z")).toEqual({ d1: 4 }); // hors périmètre
    expect(comptesGardes(c)).toEqual({ d1: 4 });
    // L'hôte relu en a compté plus (une autre page) : on repart du sien.
    expect(compterUneReponse(c, [{ ...devoir, avancement: { fait: 7, etat: "en cours" } }], item, "2026-12-23T09:03:00.000Z")).toEqual({ d1: 8 });
    expect(CLE_DES_COMPTES.startsWith("jeu-physique:hote:")).toBe(true);
    c.setItem(CLE_DES_COMPTES, "abîmé");
    expect(comptesGardes(c)).toEqual({});
  });

  it("250 réponses hors ligne : le compte les a toutes, même si l'historique et la file n'en gardent que 200 ; il part avec la progression", () => {
    const c = carnet();
    const grand = { ...devoir, nombre: 300, avancement: { fait: 0, etat: "en cours" } };
    for (let i = 0; i < 250; i++) compterUneReponse(c, [grand], { gabarit: "lit2-difference", coefficients: { a: 1, b: 2 } }, new Date(Date.parse("2026-12-23T09:00:00Z") + i * 1000).toISOString());
    expect(comptesGardes(c)).toEqual({ d1: 250 });
    const p = ajouterLesComptes({ historique: [], comptesDesDevoirs: { d1: 12, autre: 3 } }, comptesGardes(c));
    expect(p.comptesDesDevoirs).toEqual({ d1: 250, autre: 3 });
    expect(ajouterLesComptes({ historique: [] }, {})).toEqual({ historique: [] });
  });

  it("devoirAMontrer : le plus grand des deux comptes ; ni clos ni fini (faitLe gardé par le serveur) ; l'échéance la plus proche d'abord ; en retard, il se fait encore", () => {
    expect(devoirAMontrer([devoir], { d1: 3 }, Date.parse("2026-12-23T10:00:00"))).toEqual({ id: "d1", titre: devoir.libelle, fait: 3, nombre: 5, reste: 2, echeance: "2026-12-27", enRetard: false });
    expect(devoirAMontrer([devoir], {}, Date.parse("2026-12-23T10:00:00")).fait).toBe(2);
    expect(devoirAMontrer([devoir], { d1: 3 }, Date.parse("2026-12-30T10:00:00")).enRetard).toBe(true);
    expect(devoirAMontrer([{ ...devoir, clos: true }], {}, 0)).toBeNull();
    expect(devoirAMontrer([{ ...devoir, avancement: { fait: 5, etat: "fait" } }], {}, 0)).toBeNull();
    expect(devoirAMontrer([devoir], { d1: 5 }, 0), "fini dans le jeu, hors ligne").toBeNull();
    // Un devoir fini le reste : le serveur garde sa date de fin, même si son compte d'historique est retombé.
    expect(devoirAMontrer([{ ...devoir, avancement: { fait: 1, etat: "en cours" }, faitLe: "2026-12-22T10:00:00.000Z" }], {}, 0)).toBeNull();
    expect(lireLesDevoirs([recu({ faitLe: "2026-12-22T10:00:00.000Z" })])[0].faitLe).toBe("2026-12-22T10:00:00.000Z");
    expect(devoirAMontrer([], {}, 0)).toBeNull();
    const plusTot = { ...devoir, id: "d0", echeance: "2026-12-24" };
    expect(devoirAMontrer([devoir, plusTot], {}, 0).id).toBe("d0");
  });

  it("devoirDeLaCle : « devoir-<id> » parmi les devoirs gardés", () => {
    expect(devoirDeLaCle("devoir-d1", [devoir])).toBe(devoir);
    expect(devoirDeLaCle("devoir-zz", [devoir])).toBeNull();
    expect(devoirDeLaCle("parentheses-p1", [devoir])).toBeNull();
    expect(devoirDeLaCle(null, [devoir])).toBeNull();
  });
});

describe("le programme d'un devoir", () => {
  it("un devoir de niveaux : les gabarits du jeu qui rangent ses compétences, et seulement leurs tirages", () => {
    const p = programmeDuDevoir({ id: "d1", admises: ["IR_DIFF"], chapitres: [] });
    expect(p.cle).toBe("devoir-d1");
    expect([...p.competences].sort()).toEqual(["lit2-difference", "lit2-factoriser-identite"]);
    const progression = progressionNeuve();
    const hasard = creerHasard(5);
    for (let i = 0; i < 40; i++) {
      const item = tirerUnItem(progression, hasard, Date.parse("2026-12-23T10:00:00Z"), p);
      if (item.gabarit === "lit2-factoriser-identite") expect(item.coefficients.sorte).toBe("diff");
    }
  });

  it("chaque niveau de l'ancienne appli a ses gabarits dans le jeu (l'île se joue dans le jeu)", () => {
    const niveaux = [["DIST", "SIGNE"], ["DOUBLE", "SIGNE"], ["FACT_COMMUN"], ["IR_CARRE_PLUS", "IR_CARRE_MOINS", "IR_DIFF"], ["RECO"], ["COMPOSE", "PRODUIT_NUL"], ["CANONIQUE"]];
    for (const admises of niveaux) expect(programmeDuDevoir({ id: "x", admises, chapitres: [] }), admises.join()).not.toBeNull();
  });

  it("un devoir de chapitres : les compétences des chapitres, tirées en entier ; rien à jouer : null", () => {
    const p = programmeDuDevoir({ id: "d2", admises: [], chapitres: ["4e-puissances"] });
    expect(p.competences).toContain("pui-valeur");
    for (const id of p.competences) expect(GABARIT_DE_LA_SEANCE[id], id).toBeDefined();
    expect(programmeDuDevoir({ id: "d3", admises: ["INCONNU"], chapitres: [] })).toBeNull();
    expect(programmeDuDevoir({ id: "d4", admises: [], chapitres: [] })).toBeNull();
  });
});
