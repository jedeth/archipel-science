// Les essais de la logique de l'atelier (atelier.js) : les calculs, et le contrôle d'une fiche.
import { describe, it, expect } from "vitest";
import { couleur, estDansLaCible, sommeDesPoussees, elanDUnePoussee, chargeDesPoulies, vitesseDuLancer, controlerLAtelier, SOLS } from "./atelier.js";
import { controlerLaFigure, controlerLeDefi, jugerLeDefi } from "../episodes/moule/moule.js";

const PATINOIRE = {
  type: "atelier", vue: [320, 220], sol: { frottement: 0.002 },
  corps: [
    { id: "palet", forme: "disque", x: 60, y: 160, r: 16, masse: 1, classe: "p", nom: "le palet" },
    { id: "mur", forme: "boite", x: 165, y: 120, largeur: 12, hauteur: 110, fixe: true, classe: "gris" },
  ],
  cibles: [{ id: "but", x: 270, y: 55, r: 30, classe: "jaune", nom: "la cible" }],
  poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "Nour" }, { corps: "palet", dx: 3, dy: 0, nom: "Elias" }],
  reglages: [{ cle: "frottement", nom: "Le sol" }],
  trace: true,
  objectif: { corps: "palet", cible: "but", mode: "passer" },
  alt: "Une patinoire.",
};

describe("les calculs de l'atelier", () => {
  it("additionne les poussées", () => {
    expect(sommeDesPoussees([{ dx: 0, dy: -3 }, { dx: 3, dy: 0 }])).toEqual({ dx: 3, dy: -3 });
    expect(sommeDesPoussees([{ dx: 0, dy: -3 }, { dx: 0, dy: 3 }])).toEqual({ dx: 0, dy: 0 });
    expect(sommeDesPoussees([])).toEqual({ dx: 0, dy: 0 });
  });

  it("additionne les poussées d'un seul corps quand on le lui demande", () => {
    const paire = [{ corps: "nour", dx: 3, dy: 0 }, { corps: "toi", dx: -3, dy: 0 }];
    expect(sommeDesPoussees(paire)).toEqual({ dx: 0, dy: 0 });
    expect(sommeDesPoussees(paire, "nour")).toEqual({ dx: 3, dy: 0 });
    expect(sommeDesPoussees(paire, "toi")).toEqual({ dx: -3, dy: 0 });
  });

  it("donne moins d'élan à une masse plus grande", () => {
    expect(elanDUnePoussee({ dx: 3, dy: 0 })).toEqual({ vx: 3, vy: 0 });
    expect(elanDUnePoussee({ dx: 3, dy: -3 }, 3)).toEqual({ vx: 1, vy: -1 });
  });

  it("fait monter la charge quand on tire la main, de moitié avec une poulie mobile", () => {
    const simple = { mobile: false, course: 200 };
    expect(chargeDesPoulies(simple, 170, 70, 236)).toEqual({ yMain: 170, yCharge: 136, tiree: 1, montee: 1 });
    const mobile = { mobile: true, course: 200 };
    expect(chargeDesPoulies(mobile, 170, 70, 236)).toEqual({ yMain: 170, yCharge: 186, tiree: 1, montee: 0.5 });
    expect(chargeDesPoulies(mobile, 270, 70, 236)).toEqual({ yMain: 270, yCharge: 136, tiree: 2, montee: 1 });
    // La main ne remonte pas plus haut que son départ, et ne descend pas plus bas que sa course.
    expect(chargeDesPoulies(mobile, 10, 70, 236)).toEqual({ yMain: 70, yCharge: 236, tiree: 0, montee: 0 });
    expect(chargeDesPoulies(mobile, 500, 70, 236).yMain).toBe(270);
  });

  it("sait si un corps est dans sa cible", () => {
    const cible = { x: 100, y: 100, r: 30 };
    expect(estDansLaCible({ x: 110, y: 90 }, cible)).toBe(true);
    expect(estDansLaCible({ x: 100, y: 131 }, cible)).toBe(false);
  });

  it("lit la vitesse du lancer sur la fin du geste, et la plafonne", () => {
    expect(vitesseDuLancer([])).toEqual({ vx: 0, vy: 0 });
    expect(vitesseDuLancer([{ x: 0, y: 0, t: 0 }])).toEqual({ vx: 0, vy: 0 });
    // 100 pixels en 50 ms vers la droite : 2 px/ms, plafonné à 1,6.
    const rapide = vitesseDuLancer([{ x: 0, y: 0, t: 0 }, { x: 50, y: 0, t: 25 }, { x: 100, y: 0, t: 50 }]);
    expect(rapide.vx).toBeCloseTo(1.6);
    expect(rapide.vy).toBe(0);
    // Un geste lent, puis un arrêt de 200 ms avant de lâcher : seule la fin compte, vitesse nulle.
    const arrete = vitesseDuLancer([{ x: 0, y: 0, t: 0 }, { x: 40, y: 0, t: 100 }, { x: 40, y: 0, t: 300 }]);
    expect(arrete).toEqual({ vx: 0, vy: 0 });
    // 30 pixels vers le haut en 60 ms : 0,5 px/ms.
    const doux = vitesseDuLancer([{ x: 0, y: 100, t: 0 }, { x: 0, y: 85, t: 30 }, { x: 0, y: 70, t: 60 }]);
    expect(doux.vy).toBeCloseTo(-0.5);
  });

  it("donne une couleur à chaque classe, et celle de l'île à « p »", () => {
    expect(couleur("p", "#1f9d6b")).toBe("#1f9d6b");
    expect(couleur("rouge", "#1f9d6b")).toBe("#d1495b");
    expect(couleur("inconnue", "#1f9d6b")).toBe("#1f9d6b");
    expect(SOLS.map((s) => s.nom)).toEqual(["glace", "parquet", "moquette"]);
  });
});

describe("le contrôle d'un atelier", () => {
  it("accepte la patinoire", () => {
    expect(controlerLAtelier(PATINOIRE)).toEqual([]);
    expect(controlerLaFigure(PATINOIRE)).toEqual([]);
  });

  it("refuse ce qui est mal écrit", () => {
    expect(controlerLAtelier({ ...PATINOIRE, vue: [100, 50] })).toContainEqual(expect.stringContaining("vue"));
    expect(controlerLAtelier({ ...PATINOIRE, alt: "" })).toContainEqual(expect.stringContaining("alt"));
    expect(controlerLAtelier({ ...PATINOIRE, corps: [] })).toContainEqual(expect.stringContaining("corps"));
    expect(controlerLAtelier({ ...PATINOIRE, corps: [PATINOIRE.corps[0], PATINOIRE.corps[0]] })).toContainEqual(expect.stringContaining("deux corps"));
    expect(controlerLAtelier({ ...PATINOIRE, corps: [{ ...PATINOIRE.corps[0], x: 900 }] })).toContainEqual(expect.stringContaining("hors de la vue"));
    expect(controlerLAtelier({ ...PATINOIRE, corps: [{ ...PATINOIRE.corps[0], classe: "fuchsia" }] })).toContainEqual(expect.stringContaining("classe"));
    expect(controlerLAtelier({ ...PATINOIRE, poussees: [{ corps: "fantome", dx: 1, dy: 0 }] })).toContainEqual(expect.stringContaining("corps inconnu"));
    expect(controlerLAtelier({ ...PATINOIRE, poussees: [{ corps: "palet", dx: 40, dy: 0 }] })).toContainEqual(expect.stringContaining("−12 à 12"));
    expect(controlerLAtelier({ ...PATINOIRE, objectif: { corps: "palet", cible: "nulle-part" } })).toContainEqual(expect.stringContaining("cible inconnue"));
    expect(controlerLAtelier({ ...PATINOIRE, reglages: [{ cle: "gravite", nom: "G" }] })).toContainEqual(expect.stringContaining("inconnu"));
    expect(controlerLAtelier({ ...PATINOIRE, sol: { frottement: 2 } })).toContainEqual(expect.stringContaining("frottement"));
    expect(controlerLAtelier({ ...PATINOIRE, corps: [{ ...PATINOIRE.corps[0], attrapable: "non" }] })).toContainEqual(expect.stringContaining("attrapable"));
  });

  it("accepte des poulies bien accrochées, et refuse les autres", () => {
    const POULIES = {
      type: "atelier", vue: [320, 280], alt: "Un seau et sa corde.",
      corps: [
        { id: "seau", forme: "boite", x: 110, y: 236, largeur: 40, hauteur: 44, masse: 10, classe: "jaune" },
        { id: "main", forme: "disque", x: 158, y: 70, r: 13, classe: "rouge" },
      ],
      poulies: { main: "main", charge: "seau", mobile: true, course: 200, plafond: 20 },
    };
    expect(controlerLAtelier(POULIES)).toEqual([]);
    expect(controlerLAtelier({ ...POULIES, poulies: { ...POULIES.poulies, main: "pied" } })).toContainEqual(expect.stringContaining("deux corps"));
    expect(controlerLAtelier({ ...POULIES, poulies: { ...POULIES.poulies, mobile: "oui" } })).toContainEqual(expect.stringContaining("mobile"));
    expect(controlerLAtelier({ ...POULIES, poulies: { ...POULIES.poulies, course: 240 } })).toContainEqual(expect.stringContaining("sortirait"));
    expect(controlerLAtelier({ ...POULIES, poulies: { ...POULIES.poulies, course: 20 } })).toContainEqual(expect.stringContaining("course"));
    expect(controlerLAtelier({ ...POULIES, corps: [{ ...POULIES.corps[0], y: 60 }, POULIES.corps[1]] })).toContainEqual(expect.stringContaining("plus haut"));
  });
});

describe("un défi d'atelier", () => {
  const defi = { type: "atelier", consigne: "Lance le palet dans la cible.", figure: PATINOIRE, reussi: "Oui.", rate: "Vise." };

  it("est bien écrit quand sa figure est un atelier avec un objectif", () => {
    expect(controlerLeDefi(defi, 0)).toEqual([]);
    expect(controlerLeDefi({ ...defi, figure: { ...PATINOIRE, objectif: undefined } }, 0)).toContainEqual(expect.stringContaining("objectif"));
    expect(controlerLeDefi({ ...defi, figure: { type: "dessin", vue: [300, 100], alt: "x", svg: "<rect/>" } }, 0)).toContainEqual(expect.stringContaining("atelier"));
  });

  it("est réussi quand l'atelier dit que l'objectif est atteint, et donne le coup de pouce sinon", () => {
    expect(jugerLeDefi(defi, { atteint: true })).toEqual({ juste: true, texte: "Oui." });
    expect(jugerLeDefi(defi, { atteint: false })).toEqual({ juste: false, texte: "Vise." });
    expect(jugerLeDefi(defi, undefined).juste).toBe(false);
  });
});
