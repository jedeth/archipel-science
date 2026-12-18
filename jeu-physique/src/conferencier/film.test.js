// Les essais du conférencier (14 décembre 2026) : voir film.js.
import { describe, it, expect } from "vitest";
import { filmDuChapitre, dureeDuPlan, dureeDuFilm, estAVerifier, PARCOURS_DU_CONFERENCIER, DUREE_MINIMALE } from "./film.js";
import { PARCOURS_ET_CHAPITRES } from "../portes/chapitres.js";
import { SECONDE_MATHS } from "../parcours/index.js";
import { CARTES } from "../ocean/cartes.js";

const CHAPITRES = PARCOURS_ET_CHAPITRES.find((p) => p.cle === "seconde-maths").chapitres;
const FILMS = CHAPITRES.map((c) => filmDuChapitre(c.cle));
const PLANS = FILMS.flatMap((f) => f.plans);

// Tout ce que le conférencier a le droit de lire : les anecdotes des chapitres, les pastilles
// des cartes, les phrases des routes. Rien d'autre.
const DONNEES = new Set([
  ...SECONDE_MATHS.chapitres.map((c) => c.histoire),
  ...CARTES.map((c) => c.pastille).filter(Boolean),
  ...SECONDE_MATHS.routes.map((r) => r.phrase),
]);
// Ses seuls mots à lui : les intitulés.
const INTITULES = [/^Chapitre \d+ sur \d+$/, /^Escale( \d+ sur \d+)?$/, /^Aparté$/, /^.+ · étape \d+$/];

describe("le film d'un chapitre", () => {
  it("existe pour chaque chapitre de la seconde en maths, et pour aucun autre parcours", () => {
    expect(PARCOURS_DU_CONFERENCIER).toEqual(["seconde-maths"]);
    expect(FILMS.every((f) => f !== null)).toBe(true);
    expect(filmDuChapitre("seconde-physique-chimie/le-son")).toBeNull();
    expect(filmDuChapitre("rien")).toBeNull();
  });

  it("ne lit que des textes du dépôt, à la lettre", () => {
    for (const plan of PLANS) {
      if (plan.texte !== null && plan.texte !== undefined) expect(DONNEES.has(plan.texte)).toBe(true);
      expect(INTITULES.some((motif) => motif.test(plan.intitule))).toBe(true);
    }
  });

  it("ne dit jamais un texte marqué « à vérifier », mais garde son plan", () => {
    expect(PLANS.some((p) => estAVerifier(p.texte))).toBe(false);
    // L'arithmétique : le plus grand nombre premier connu est encore à vérifier.
    const arithmetique = filmDuChapitre("seconde-maths/l-arithmetique");
    expect(arithmetique.plans[0]).toMatchObject({ genre: "ouverture", titre: "L'arithmétique", texte: null });
    expect(estAVerifier("La mouche au plafond (à vérifier).")).toBe(true);
  });

  it("ne montre ni la règle ni la phrase des cartes", () => {
    const regles = new Set(CARTES.map((c) => c.regle));
    const phrases = new Set(CARTES.map((c) => c.phrase));
    for (const plan of PLANS) expect(regles.has(plan.texte) || phrases.has(plan.texte)).toBe(false);
  });

  it("suit les étapes dans l'ordre du parcours, escale par escale", () => {
    for (const [i, film] of FILMS.entries()) {
      const chapitre = CHAPITRES[i];
      expect(film.plans[0]).toMatchObject({ genre: "ouverture", intitule: `Chapitre ${i + 1} sur 11`, titre: chapitre.titre });
      // Les escales, mises bout à bout, redonnent les étapes du chapitre dans l'ordre.
      const lues = film.plans.filter((p) => p.genre === "escale").flatMap((p) => p.etapes);
      expect(lues).toEqual(chapitre.etapes.map((e) => e.titre));
      // Une histoire vient après l'escale de son île, dans l'ordre des étapes.
      const histoires = film.plans.filter((p) => p.genre === "histoire").map((p) => p.etape);
      expect(histoires).toEqual(chapitre.etapes.filter((e) => e.carte?.pastille).map((e) => e.nom));
    }
    const reels = filmDuChapitre("seconde-maths/les-nombres-reels");
    expect(reels.escales.map((e) => e.nom)).toEqual(["Le côté du carré", "Sous zéro", "Le côté du carré", "Géants et minuscules"]);
  });

  it("raconte Les fonctions en seize plans : une escale, neuf pastilles, cinq apartés", () => {
    const film = filmDuChapitre("seconde-maths/les-fonctions");
    expect(film.plans.map((p) => p.genre)).toEqual([
      "ouverture", "escale",
      "histoire", "histoire", "histoire", "aparte", "histoire", "aparte", "histoire", "aparte", "aparte",
      "histoire", "histoire", "histoire", "histoire", "aparte",
    ]);
    const leibniz = film.plans.find((p) => p.etape === "boite4");
    expect(leibniz).toMatchObject({ intitule: "La boîte noire · étape 4", titre: "Ça monte, ça descend" });
    expect(leibniz.texte).toMatch(/^1684 : Leibniz/);   // l'espace fine insécable de la fabrique (18/12)
    const sable = film.plans.find((p) => p.genre === "aparte" && p.depuis === "boite4");
    expect(sable).toMatchObject({ vers: "chaud6", versIle: { ile: "chaud", nom: "Le chaud et le froid" } });
    expect(film.suivant).toEqual({ cle: "seconde-maths/les-statistiques", titre: "Les statistiques" });
  });

  it("dit un aparté à la première des deux étapes que le parcours rencontre", () => {
    // La route python12 – des3 : « Mille lancers » vient avant « Le dé dans la machine ».
    const probabilites = filmDuChapitre("seconde-maths/les-probabilites-et-l-echantillonnage");
    const aparte = probabilites.plans.find((p) => p.genre === "aparte" && p.vers === "python12");
    expect(aparte.depuis).toBe("des3");
    // Chaque route du parcours se dit une fois, et une seule.
    expect(PLANS.filter((p) => p.genre === "aparte")).toHaveLength(SECONDE_MATHS.routes.length);
  });

  it("s'arrête au dernier chapitre", () => {
    expect(FILMS[FILMS.length - 1].suivant).toBeNull();
  });
});

describe("le temps du film", () => {
  it("laisse lire chaque plan, cinq secondes au moins", () => {
    expect(dureeDuPlan({ intitule: "Escale", titre: "Les dés", etapes: [] })).toBe(DUREE_MINIMALE);
    const long = { intitule: "Chapitre 7 sur 11", titre: "Les fonctions", texte: "x".repeat(280) };
    expect(dureeDuPlan(long)).toBe(Math.ceil((17 + 1 + 13 + 1 + 280) / 14));
  });

  it("tient le parcours entier en un quart d'heure environ", () => {
    const total = FILMS.reduce((s, f) => s + dureeDuFilm(f), 0);
    expect(total).toBeGreaterThan(10 * 60);
    expect(total).toBeLessThan(20 * 60);
  });
});
