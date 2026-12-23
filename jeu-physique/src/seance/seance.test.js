// Les essais de « Ma séance » (tranche E2, 10 décembre 2026) : les neuf compétences, le tirage
// d'un exercice par l'engin commun, le rangement d'une réponse au format de l'appli, le bilan.
import { describe, it, expect } from "vitest";
import { creerHasard } from "../olympiade/hasard.js";
import { GABARITS_VECTEURS, GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { fabriquerItem } from "../olympiade/gabarits.js";
import { CONFIG, etatCompetence } from "../../../commun/adaptatif.js";
import {
  COMPETENCES_DE_LA_SEANCE, GABARITS_DE_LA_SEANCE, progressionNeuve, estLisible,
  tirerUnItem, itemNeuf, ranger, gesteARetravailler, seanceConvient,
} from "./seance.js";
import { QUATRIEME, VECTEURS, PHYSIQUE_SECONDE, GABARIT_DE_LA_SEANCE, melangeDesProgrammes } from "./programmes.js";
import { FACONS, preparerTuiles, preparerChasse, tuilesEligibles, chasseEligible } from "./modes.js";

// Un instant fixe, pour que les essais ne dépendent pas de l'horloge.
const MAINTENANT = Date.parse("2026-12-10T08:00:00.000Z");
const DATE = "2026-12-10T08:00:00.000Z";

// Une tentative comme l'appli en écrit, pour fabriquer des progressions à la main.
const tentative = (juste, date = DATE, code = null) => ({ juste, code: juste ? null : code ?? "CALCUL", temps: 9000, mode: "trous", date, forme: "nue" });

describe("les compétences de la séance", () => {
  it("sont les neuf gabarits de vecteurs qui admettent la saisie, au nom du gabarit", () => {
    expect(COMPETENCES_DE_LA_SEANCE).toEqual([
      "vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu",
      "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme",
    ]);
    expect(Object.isFrozen(COMPETENCES_DE_LA_SEANCE)).toBe(true);
    expect(GABARITS_DE_LA_SEANCE.map((g) => g.id)).toEqual([...COMPETENCES_DE_LA_SEANCE]);
    for (const g of GABARITS_DE_LA_SEANCE) expect(g.modes, g.id).toContain("saisie");
    // Les trois gabarits en QCM seul n'y sont pas (ils viendront avec la chasse à l'erreur, en E3).
    const qcmSeul = GABARITS_VECTEURS.filter((g) => !g.modes.includes("saisie")).map((g) => g.id);
    expect(qcmSeul.sort()).toEqual(["vec-alignes", "vec-colineaires", "vec-egaux"]);
    for (const id of qcmSeul) expect(COMPETENCES_DE_LA_SEANCE).not.toContain(id);
  });

  it("ne peuvent pas se confondre avec celles de l'appli, écrites en capitales", () => {
    for (const code of COMPETENCES_DE_LA_SEANCE) expect(code).toMatch(/^vec-[a-z]+$/);
  });
});

describe("la progression que la séance sait lire", () => {
  it("une progression neuve a la forme minimale de l'appli", () => {
    expect(progressionNeuve()).toEqual({ version: 2, modifieLe: null, serie: 0, competences: {}, historique: [] });
    expect(estLisible(progressionNeuve())).toBe(true);
  });

  it("lit une progression complète de l'appli, sans regarder ses autres champs", () => {
    const p = {
      ...progressionNeuve(), modifieLe: DATE, nomApp: "Côme", serie: 4,
      competences: { DIST: { tentatives: [tentative(true)] }, BIZARRE: "pas une compétence de la séance" },
      historique: [{ gabarit: "dist-simple", coefficients: { a: 2 }, juste: true }],
      creature: { nom: "Pif", stade: 2 }, validees: { DIST: "2026-12-01" }, niveauxOuverts: [1, 2],
    };
    expect(estLisible(p)).toBe(true);
  });

  it("refuse ce qu'elle ne saurait pas compléter sans l'abîmer", () => {
    const neuve = progressionNeuve;
    const abimees = [
      null, [], "texte", 3,
      { ...neuve(), version: 1 },
      { ...neuve(), version: "2" },
      { ...neuve(), version: undefined },
      { ...neuve(), competences: [] },
      { ...neuve(), competences: null },
      { ...neuve(), historique: {} },
      { ...neuve(), historique: [null] },
      { ...neuve(), historique: [3] },
      { ...neuve(), serie: "3" },
      { ...neuve(), serie: 1.5 },
      { ...neuve(), modifieLe: 1765353600000 },
      { ...neuve(), competences: { "vec-milieu": "abîmée" } },
      { ...neuve(), competences: { "vec-milieu": { tentatives: "abîmée" } } },
      { ...neuve(), competences: { "vec-milieu": { tentatives: [null] } } },
    ];
    for (const p of abimees) expect(estLisible(p), JSON.stringify(p)).toBe(false);
    // Une série absente se lit : ranger la posera à 0.
    const sansSerie = neuve();
    delete sansSerie.serie;
    expect(estLisible(sansSerie)).toBe(true);
  });
});

describe("le tirage d'un exercice", () => {
  it("donne toujours un exercice en saisie, d'un des neuf gabarits", () => {
    const h = creerHasard(1);
    for (let i = 0; i < 50; i++) {
      const item = tirerUnItem(progressionNeuve(), h, MAINTENANT);
      expect(COMPETENCES_DE_LA_SEANCE).toContain(item.gabarit);
      expect(item.mode).toBe("saisie");
      expect(item.coefficients).toBeTruthy();
      // Une progression neuve : on répond dans les cases (tranche E3).
      expect(item.facon).toBe("trous");
      expect(item.tuiles).toBeUndefined();
      expect(item.propositions).toBeUndefined();
    }
  });

  it("redonne la même séance pour la même graine et les mêmes réponses", () => {
    const jouer = (graine) => {
      const h = creerHasard(graine), p = progressionNeuve(), ids = [];
      for (let i = 0; i < CONFIG.ITEMS_PAR_SESSION; i++) {
        const item = tirerUnItem(p, h, MAINTENANT);
        ids.push(item.gabarit + JSON.stringify(item.coefficients));
        ranger(p, item, { verdict: i % 3 === 0 ? "faux" : "juste", erreur: null }, 8000, DATE);
      }
      return ids;
    };
    expect(jouer(42)).toEqual(jouer(42));
    expect(jouer(42)).not.toEqual(jouer(43));
  });

  it("mélange les gestes : pas deux fois le même dans cinq exercices de suite", () => {
    for (const graine of [1, 2, 3, 4, 5]) {
      const h = creerHasard(graine), p = progressionNeuve(), ids = [];
      for (let i = 0; i < 30; i++) {
        const item = tirerUnItem(p, h, MAINTENANT);
        ids.push(item.gabarit);
        ranger(p, item, { verdict: "juste", erreur: null }, 8000, DATE);
      }
      for (let i = 0; i < ids.length; i++) {
        const precedents = ids.slice(Math.max(0, i - CONFIG.ESPACEMENT_GABARIT), i);
        expect(precedents, `graine ${graine}, exercice ${i}`).not.toContain(ids[i]);
      }
    }
  });

  it("fait revenir plus souvent une compétence fragile qu'une compétence maîtrisée", () => {
    const p = progressionNeuve();
    for (const code of COMPETENCES_DE_LA_SEANCE) p.competences[code] = { tentatives: Array.from({ length: 10 }, () => tentative(true)) };
    p.competences["vec-milieu"] = { tentatives: Array.from({ length: 10 }, (_, i) => tentative(i < 3)) };
    expect(etatCompetence(p, "vec-milieu").maitrisee).toBe(false);
    expect(etatCompetence(p, "vec-somme").maitrisee).toBe(true);
    const h = creerHasard(7), comptes = {};
    for (let i = 0; i < 600; i++) {
      const id = tirerUnItem(p, h, MAINTENANT).gabarit;
      comptes[id] = (comptes[id] ?? 0) + 1;
    }
    const autres = COMPETENCES_DE_LA_SEANCE.filter((c) => c !== "vec-milieu").map((c) => comptes[c] ?? 0);
    expect(comptes["vec-milieu"]).toBeGreaterThan(3 * Math.max(...autres));
  });

  it("fait revenir une compétence maîtrisée qu'on n'a pas pratiquée depuis longtemps (le rappel espacé)", () => {
    const p = progressionNeuve();
    for (const code of COMPETENCES_DE_LA_SEANCE) p.competences[code] = { tentatives: Array.from({ length: 10 }, () => tentative(true)) };
    p.competences["vec-distance"] = { tentatives: Array.from({ length: 10 }, () => tentative(true, "2026-10-01T08:00:00.000Z")) };
    const h = creerHasard(9), comptes = {};
    for (let i = 0; i < 900; i++) {
      const id = tirerUnItem(p, h, MAINTENANT).gabarit;
      comptes[id] = (comptes[id] ?? 0) + 1;
    }
    const autres = COMPETENCES_DE_LA_SEANCE.filter((c) => c !== "vec-distance").map((c) => comptes[c] ?? 0);
    expect(comptes["vec-distance"]).toBeGreaterThan(2 * Math.max(...autres));
  });

  it("ne redonne pas un exercice aux mêmes nombres qu'un des vingt derniers", () => {
    const gabarit = GABARIT_VECTEUR["vec-milieu"];
    // Ce que la graine 5 donnerait d'abord, sans historique.
    const premier = itemNeuf(gabarit, progressionNeuve(), creerHasard(5));
    const p = progressionNeuve();
    p.historique.push({ gabarit: premier.gabarit, coefficients: JSON.parse(JSON.stringify(premier.coefficients)), juste: true });
    const second = itemNeuf(gabarit, p, creerHasard(5));
    expect(second.gabarit).toBe("vec-milieu");
    expect(second.coefficients).not.toEqual(premier.coefficients);
  });
});

describe("la façon de répondre (tranche E3)", () => {
  // Une progression où chacune des neuf compétences a ces réponses.
  const partout = (reponses) => {
    const p = progressionNeuve();
    for (const code of COMPETENCES_DE_LA_SEANCE) p.competences[code] = { tentatives: reponses.map((r) => tentative(r === true, DATE, r === true ? null : r)) };
    return p;
  };

  it("une compétence en progrès (60 %) : les tuiles, prêtes ; la distance, les trous", () => {
    const h = creerHasard(7), p = partout([true, true, true, "ERREUR", "ERREUR"]);
    const vues = new Set();
    for (let i = 0; i < 60; i++) {
      const item = tirerUnItem(p, h, MAINTENANT);
      const attendue = tuilesEligibles(item) ? "tuiles" : "trous";
      expect(item.facon, item.gabarit).toBe(attendue);
      if (attendue === "tuiles") expect(item.tuiles).toEqual(preparerTuiles(item));
      else expect(item.tuiles).toBeUndefined();
      expect(item.propositions).toBeUndefined();
      vues.add(item.facon);
    }
    expect([...vues].sort()).toEqual(["trous", "tuiles"]);
  });

  it("proche de la maîtrise (80 %) : la chasse, ses quatre démarches prêtes", () => {
    const h = creerHasard(8), p = partout([true, true, true, true, "ERREUR"]);
    let chasses = 0;
    for (let i = 0; i < 60; i++) {
      const item = tirerUnItem(p, h, MAINTENANT);
      if (chasseEligible(item)) {
        chasses++;
        expect(item.facon).toBe("chasse");
        expect(item.propositions).toEqual(preparerChasse(item).propositions);
        expect(item.tuiles).toBeUndefined();
      } else {
        expect(["tuiles", "trous"]).toContain(item.facon);
      }
    }
    expect(chasses).toBeGreaterThan(40);
  });

  it("maîtrisée : l'une des trois, au hasard de la séance, et la même séance pour la même graine", () => {
    const maitrisee = Array.from({ length: 10 }, () => true);
    const jouer = (graine) => { const h = creerHasard(graine), p = partout(maitrisee); return Array.from({ length: 30 }, () => tirerUnItem(p, h, MAINTENANT).facon); };
    expect(new Set(jouer(3))).toEqual(new Set(FACONS));
    expect(jouer(3)).toEqual(jouer(3));
  });
});

describe("le rangement d'une réponse", () => {
  const item = fabriquerItem(GABARIT_VECTEUR["vec-milieu"], 12, "saisie");

  it("écrit au format de l'appli : la fenêtre de la compétence, l'historique, la série", () => {
    const p = progressionNeuve();
    ranger(p, item, { verdict: "juste", erreur: null }, 8123.4, DATE);
    expect(p.competences["vec-milieu"].tentatives).toEqual([{ juste: true, code: null, temps: 8123, mode: "trous", date: DATE, forme: "nue" }]);
    // Depuis le 23/12/2026, la ligne d'historique garde aussi les compétences de la réponse (les devoirs dans le jeu).
    expect(p.historique).toEqual([{ gabarit: "vec-milieu", coefficients: item.coefficients, juste: true, code: null, temps: 8123, date: DATE, forme: "nue", competences: ["vec-milieu"] }]);
    expect(p.serie).toBe(1);
  });

  it("écrit la façon de répondre dans le mode de la réponse ; « trous » quand elle manque (tranche E3)", () => {
    const p = progressionNeuve();
    ranger(p, { ...item, facon: "tuiles" }, { verdict: "juste", erreur: null }, 5000, DATE);
    ranger(p, { ...item, facon: "chasse" }, { verdict: "faux", erreur: "DEMI-VECTEUR" }, 5000, DATE);
    ranger(p, { ...item, facon: "trous" }, { verdict: "juste", erreur: null }, 5000, DATE);
    ranger(p, item, { verdict: "juste", erreur: null }, 5000, DATE);
    expect(p.competences["vec-milieu"].tentatives.map((t) => t.mode)).toEqual(["tuiles", "chasse", "trous", "trous"]);
  });

  it("refuse une façon de répondre inconnue, sans rien écrire", () => {
    const p = progressionNeuve();
    expect(() => ranger(p, { ...item, facon: "qcm" }, { verdict: "juste", erreur: null }, 5000, DATE)).toThrow(TypeError);
    expect(p.historique).toEqual([]);
  });

  it("garde le nom d'une erreur connue, et écrit CALCUL pour une erreur inconnue", () => {
    const p = progressionNeuve();
    p.serie = 5;
    ranger(p, item, { verdict: "faux", erreur: "OUBLI_MOITIE" }, 5000, DATE);
    ranger(p, item, { verdict: "faux", erreur: null }, 5000, DATE);
    expect(p.competences["vec-milieu"].tentatives.map((t) => t.code)).toEqual(["OUBLI_MOITIE", "CALCUL"]);
    expect(p.serie).toBe(0);
  });

  it("ne garde que les dix dernières réponses d'une compétence", () => {
    const p = progressionNeuve();
    for (let i = 0; i < 14; i++) ranger(p, item, { verdict: i < 4 ? "faux" : "juste", erreur: null }, 5000, DATE);
    expect(p.competences["vec-milieu"].tentatives).toHaveLength(CONFIG.TAILLE_FENETRE);
    expect(etatCompetence(p, "vec-milieu").maitrisee).toBe(true);
  });

  it("pose la série à 0 quand elle manque, au lieu d'écrire NaN", () => {
    const p = progressionNeuve();
    delete p.serie;
    ranger(p, item, { verdict: "juste", erreur: null }, 5000, DATE);
    expect(p.serie).toBe(1);
  });

  it("refuse une réponse illisible, une panne de Giac, et un exercice hors de la séance", () => {
    const p = progressionNeuve();
    expect(() => ranger(p, item, { verdict: "illisible", erreur: null }, 5000, DATE)).toThrow(/illisible/);
    expect(() => ranger(p, item, { verdict: "panne", erreur: null }, 5000, DATE)).toThrow(/panne/);
    const qcm = fabriquerItem(GABARIT_VECTEUR["vec-egaux"], 3);
    expect(() => ranger(p, qcm, { verdict: "juste", erreur: null }, 5000, DATE)).toThrow(/vec-egaux/);
    expect(p).toEqual(progressionNeuve());
  });
});

describe("le geste à retravailler", () => {
  it("est, parmi les gestes ratés de la séance, celui que l'engin poussera le plus", () => {
    const p = progressionNeuve();
    p.competences["vec-somme"] = { tentatives: [tentative(true), tentative(true), tentative(false)] };
    p.competences["vec-milieu"] = { tentatives: [tentative(false), tentative(false), tentative(true)] };
    const resultats = [
      { gabarit: "vec-somme", nom: "La somme de deux vecteurs", juste: false, erreur: null },
      { gabarit: "vec-milieu", nom: "Le milieu d'un segment", juste: false, erreur: null },
      { gabarit: "vec-distance", nom: "La distance entre deux points", juste: true, erreur: null },
    ];
    expect(gesteARetravailler(resultats, p, MAINTENANT)).toEqual({ gabarit: "vec-milieu", nom: "Le milieu d'un segment" });
  });

  it("n'existe pas quand tout est juste", () => {
    expect(gesteARetravailler([{ gabarit: "vec-somme", nom: "x", juste: true, erreur: null }], progressionNeuve(), MAINTENANT)).toBe(null);
    expect(gesteARetravailler([], progressionNeuve(), MAINTENANT)).toBe(null);
  });
});

describe("à qui la séance s'ouvre (tranche E2, relecture)", () => {
  it("aux classes à partir de la 2nde, et quand la classe n'est pas connue ; pas avant", () => {
    for (const classe of [null, undefined, "2nde", "1re", "Tle", "BTS"]) expect(seanceConvient(classe), String(classe)).toBe(true);
    // Depuis la séance commune (20/12/2026), la 4e et la 3e ont leur programme : le calcul de 4e.
    for (const classe of ["4e", "3e", "CE2", "CM1", "CM2"]) expect(seanceConvient(classe), classe).toBe(true);
    for (const classe of ["CP", "CE1", "6e", "5e"]) expect(seanceConvient(classe), classe).toBe(false);
  });
});

describe("le tirage dans un programme (la séance commune, 20 décembre 2026)", () => {
  it("ne tire que les gabarits du programme qu'on lui donne ; les vecteurs s'il n'est pas dit", () => {
    const petit = { cle: "essai", nom: "un essai", classes: [], competences: ["vec-milieu", "vec-somme"] };
    const hasard = creerHasard(7);
    const p = progressionNeuve();
    for (let i = 0; i < 40; i += 1) expect(petit.competences).toContain(tirerUnItem(p, hasard, MAINTENANT, petit).gabarit);
    for (let i = 0; i < 20; i += 1) expect(COMPETENCES_DE_LA_SEANCE).toContain(tirerUnItem(p, hasard, MAINTENANT).gabarit);
  });

  it("le calcul de 4e : chaque exercice tiré est de 4e, se tape, et s'écrit « ax + b » quand il le faut", () => {
    const hasard = creerHasard(11);
    const p = progressionNeuve();
    const vus = new Set();
    for (let i = 0; i < 300; i += 1) {
      const item = tirerUnItem(p, hasard, MAINTENANT, QUATRIEME);
      expect(QUATRIEME.competences).toContain(item.gabarit);
      expect(item.mode).toBe("saisie");
      vus.add(item.gabarit);
      if (item.gabarit === "lit-reduire" || item.gabarit === "lit-developper") expect(item.attendu.ecriture).toBe("affine");
    }
    expect(vus.size).toBe(QUATRIEME.competences.length);
  });
});

describe("la physique de 2nde dans la séance (V2-E·a, 22 décembre 2026)", () => {
  it("tire seulement les gabarits entraînables qu'on lui donne ; tous s'il n'en reste aucun", () => {
    const h = creerHasard(5);
    const permis = new Set(["phy-poids", "phy-ohm"]);
    const tires = new Set();
    for (let i = 0; i < 40; i++) {
      const item = tirerUnItem(progressionNeuve(), h, MAINTENANT, PHYSIQUE_SECONDE, permis);
      tires.add(item.gabarit);
      expect(item.mode).toBe("saisie");
      expect(item.attendu.unite).toMatch(/\S/);
    }
    expect([...tires].sort()).toEqual(["phy-ohm", "phy-poids"]);
    // Un ensemble qui ne touche aucun gabarit du programme : le programme entier.
    const item = tirerUnItem(progressionNeuve(), creerHasard(6), MAINTENANT, PHYSIQUE_SECONDE, new Set(["vec-somme"]));
    expect(PHYSIQUE_SECONDE.competences).toContain(item.gabarit);
  });

  it("une séance mêlée tire dans les deux programmes", () => {
    const h = creerHasard(11);
    const m = melangeDesProgrammes([VECTEURS, PHYSIQUE_SECONDE]);
    const p = progressionNeuve();
    const programmes = new Set();
    for (let i = 0; i < 30; i++) {
      const item = tirerUnItem(p, h, MAINTENANT, m);
      programmes.add(item.gabarit.startsWith("vec-") ? "vecteurs" : "physique");
      ranger(p, item, { verdict: "juste", erreur: null }, 5000, DATE);
    }
    expect([...programmes].sort()).toEqual(["physique", "vecteurs"]);
  });

  it("la hauteur de chute est rangée aussi sous le geste G_CARRE de l'appli, en forme habillée ; les autres non", () => {
    const p = progressionNeuve();
    const chute = fabriquerItem(GABARIT_DE_LA_SEANCE["phy-chute-hauteur"], 7, "saisie");
    ranger(p, chute, { verdict: "faux", erreur: "DEMI_OUBLIE" }, 8000, DATE);
    expect(p.competences["phy-chute-hauteur"].tentatives).toHaveLength(1);
    expect(p.competences.G_CARRE.tentatives).toEqual([expect.objectContaining({ juste: false, code: "DEMI_OUBLIE", forme: "habillee" })]);
    const kmh = fabriquerItem(GABARIT_DE_LA_SEANCE["phy-kmh-ms"], 7, "saisie");
    ranger(p, kmh, { verdict: "juste", erreur: null }, 8000, DATE);
    expect(p.competences.G_UNITES.tentatives).toHaveLength(1);
    const poids = fabriquerItem(GABARIT_DE_LA_SEANCE["phy-poids"], 7, "saisie");
    ranger(p, poids, { verdict: "juste", erreur: null }, 8000, DATE);
    expect(Object.keys(p.competences).sort()).toEqual(["G_CARRE", "G_UNITES", "phy-chute-hauteur", "phy-kmh-ms", "phy-poids"]);
    expect(p.historique.at(-1)).toMatchObject({ gabarit: "phy-poids", forme: "nue" });
    expect(estLisible(p)).toBe(true);
  });

  it("refuse une progression où le geste G_CARRE de l'appli serait mal formé (on n'y rangerait rien sans l'abîmer)", () => {
    const p = progressionNeuve();
    p.competences.G_CARRE = { tentatives: "abîmé" };
    expect(estLisible(p)).toBe(false);
  });
});
