// Les essais de la logique de l'atelier (atelier.js) : les calculs, et le contrôle d'une fiche.
import { describe, it, expect } from "vitest";
import { couleur, estDansLaCible, sommeDesPoussees, elanDUnePoussee, chargeDesPoulies, vitesseDuLancer, controlerLAtelier, SOLS, PESANTEURS,
         echelleDeLaPesanteur, poseSurLaPlanche, intervalleDeLaTrace, ecartsDeLaTrace, vitessesDeLaTrace, pesanteurDeLAstre, vitesseDOrbite,
         nombre, pressionDeLAir, pressionSousLeLiquide, hauteurDeLaColonne, pressionDUnGaz, pressionSurLeSol, reglagesDeLaPression, mesuresDeLaPression,
         erfc, temperatureDeLaBarre, echauffement, kelvins, vitesseDesMolecules, etatDeLaMatiere, reglagesDeLaChaleur, departDuCurseur, plancherDuCurseur, duree, mesuresDeLaChaleur, ZERO_ABSOLU } from "./atelier.js";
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

// ---- Le monde vu de côté (7 décembre 2026, « La chute ») ------------------------------------
const PLANCHE = { id: "planche", forme: "boite", x: 160, y: 236, largeur: 300, hauteur: 10, angle: 5.7, fixe: true, classe: "jaune" };
const BILLE = { id: "bille", forme: "disque", x: 22, pose: "planche", r: 9, tenu: true, classe: "rouge", nom: "la bille" };
const PENTE = {
  type: "atelier", monde: "cote", vue: [320, 280], decor: "herbe",
  corps: [BILLE, PLANCHE],
  trace: { chaque: 500 }, compteur: "ecarts",
  reglages: [{ cle: "angle", corps: "planche", nom: "La pente", valeurs: [{ nom: "douce", valeur: 5.7 }, { nom: "raide", valeur: 18 }] }],
  alt: "Une planche penchée.",
};
const BATEAU = {
  type: "atelier", monde: "cote", vue: [320, 240], decor: "eau",
  corps: [
    { id: "bouteille", forme: "disque", x: 84, y: 76, r: 8, tenu: true, suit: "bateau", classe: "vert" },
    { id: "bateau", forme: "boite", x: 70, y: 217, largeur: 110, hauteur: 22, fixe: true, vitesse: 60 },
    { id: "mat", forme: "boite", x: 70, y: 146, largeur: 6, hauteur: 120, fixe: true, suit: "bateau" },
  ],
  cibles: [{ id: "pied", x: 84, y: 198, r: 14, suit: "bateau", nom: "le pied du mât" }],
  trace: { chaque: 100, repere: "bateau" },
  alt: "Un bateau.",
};

describe("les calculs du monde vu de côté", () => {
  it("donne au moteur l'échelle de pesanteur de la vraie vie, à 100 pixels par mètre", () => {
    // 9,8 m/s², soit 980 pixels par seconde carrée : 0,00098 pixel par milliseconde carrée.
    expect(echelleDeLaPesanteur(9.8)).toBeCloseTo(0.00098, 7);
    expect(echelleDeLaPesanteur(0)).toBe(0);
    expect(PESANTEURS.map((p) => p.nom)).toEqual(["Terre", "Lune"]);
  });

  it("pose un disque sur le dessus d'une planche penchée", () => {
    // À plat : le dessus est à y − 5, le centre du disque 9 plus haut.
    expect(poseSurLaPlanche({ x: 100, r: 9 }, { x: 160, y: 236, largeur: 300, hauteur: 10, angle: 0 })).toBeCloseTo(222, 5);
    // Penchée de 5,7° (le bout droit descend) : à gauche du centre, le dessus est plus haut.
    const y = poseSurLaPlanche({ x: 22, r: 9 }, PLANCHE);
    expect(y).toBeLessThan(222);
    expect(y).toBeCloseTo(236 - 138 * Math.tan((5.7 * Math.PI) / 180) - 5 / Math.cos((5.7 * Math.PI) / 180) - 9 / Math.cos((5.7 * Math.PI) / 180), 5);
    // À droite du centre, plus bas.
    expect(poseSurLaPlanche({ x: 300, r: 9 }, PLANCHE)).toBeGreaterThan(222);
  });

  it("lit l'intervalle de la trace, et les écarts et vitesses entre ses marques", () => {
    expect(intervalleDeLaTrace(true)).toBe(100);
    expect(intervalleDeLaTrace({ chaque: 500 })).toBe(500);
    expect(intervalleDeLaTrace({ repere: "bateau" })).toBe(100);
    const marques = [{ x: 0, y: 0 }, { x: 0, y: 5 }, { x: 0, y: 20 }, { x: 3, y: 24 }];
    expect(ecartsDeLaTrace(marques)).toEqual([5, 15, 5]);
    expect(ecartsDeLaTrace([])).toEqual([]);
    // 5 cm en 100 ms : 50 cm/s.
    expect(vitessesDeLaTrace(marques, 100)).toEqual([50, 150, 50]);
  });
});

describe("le contrôle d'un atelier vu de côté", () => {
  it("accepte la planche de Galilée et le bateau", () => {
    expect(controlerLAtelier(PENTE)).toEqual([]);
    expect(controlerLaFigure(PENTE)).toEqual([]);
    expect(controlerLAtelier(BATEAU)).toEqual([]);
    expect(controlerLAtelier({ ...PENTE, pesanteur: 1.6, reglages: [{ cle: "pesanteur", nom: "Où ?" }] })).toEqual([]);
  });

  it("refuse ce qui n'a de sens que de côté quand on est vu de dessus", () => {
    expect(controlerLAtelier({ ...PATINOIRE, pesanteur: 9.8 })).toContainEqual(expect.stringContaining("pesanteur"));
    expect(controlerLAtelier({ ...PATINOIRE, decor: "eau" })).toContainEqual(expect.stringContaining("decor"));
    expect(controlerLAtelier({ ...PATINOIRE, monde: "profil" })).toContainEqual(expect.stringContaining("monde"));
    expect(controlerLAtelier({ ...PATINOIRE, corps: [{ ...PATINOIRE.corps[0], tenu: true }, PATINOIRE.corps[1]] })).toContainEqual(expect.stringContaining("tenu"));
    expect(controlerLAtelier({ ...PATINOIRE, reglages: [{ cle: "pesanteur", nom: "Où ?" }] })).toContainEqual(expect.stringContaining("vu de côté"));
  });

  it("refuse une planche, une pose, un bateau ou une trace mal écrits", () => {
    expect(controlerLAtelier({ ...PENTE, corps: [BILLE, { ...PLANCHE, angle: 80 }] })).toContainEqual(expect.stringContaining("angle"));
    expect(controlerLAtelier({ ...PENTE, corps: [{ ...BILLE, forme: "boite", largeur: 10, hauteur: 10 }, PLANCHE] })).toContainEqual(expect.stringContaining("pose"));
    expect(controlerLAtelier({ ...PENTE, corps: [{ ...BILLE, pose: "fantome" }, PLANCHE] })).toContainEqual(expect.stringContaining("pose"));
    expect(controlerLAtelier({ ...PENTE, corps: [{ ...BILLE, pose: undefined, y: 100, tenu: "oui" }, PLANCHE] })).toContainEqual(expect.stringContaining("tenu"));
    expect(controlerLAtelier({ ...PENTE, corps: [{ ...BILLE, pose: undefined, x: 500, y: 100 }, PLANCHE] })).toContainEqual(expect.stringContaining("hors de la vue"));
    // Une vitesse sur un corps libre, un corps qui suit un corps sans vitesse, une cible qui suit un inconnu.
    expect(controlerLAtelier({ ...BATEAU, corps: [{ ...BATEAU.corps[0], vitesse: 10 }, BATEAU.corps[1], BATEAU.corps[2]] })).toContainEqual(expect.stringContaining("vitesse"));
    expect(controlerLAtelier({ ...BATEAU, corps: [{ ...BATEAU.corps[0], suit: "mat" }, BATEAU.corps[1], BATEAU.corps[2]] })).toContainEqual(expect.stringContaining("suit"));
    expect(controlerLAtelier({ ...BATEAU, cibles: [{ ...BATEAU.cibles[0], suit: "mat" }] })).toContainEqual(expect.stringContaining("suit"));
    expect(controlerLAtelier({ ...BATEAU, trace: { chaque: 100, repere: "mat" } })).toContainEqual(expect.stringContaining("repere"));
    expect(controlerLAtelier({ ...PENTE, trace: { chaque: 5 } })).toContainEqual(expect.stringContaining("chaque"));
    expect(controlerLAtelier({ ...PENTE, trace: false, compteur: "ecarts" })).toContainEqual(expect.stringContaining("compteur"));
    expect(controlerLAtelier({ ...PENTE, compteur: "tout" })).toContainEqual(expect.stringContaining("compteur"));
  });

  it("refuse un réglage d'angle sans corps ni valeurs, et deux réglages de même clé", () => {
    expect(controlerLAtelier({ ...PENTE, reglages: [{ cle: "angle", nom: "La pente", valeurs: PENTE.reglages[0].valeurs }] })).toContainEqual(expect.stringContaining("corps"));
    expect(controlerLAtelier({ ...PENTE, reglages: [{ cle: "angle", corps: "planche", nom: "La pente" }] })).toContainEqual(expect.stringContaining("valeurs"));
    expect(controlerLAtelier({ ...PENTE, reglages: [{ cle: "pesanteur", nom: "A" }, { cle: "pesanteur", nom: "B" }] })).toContainEqual(expect.stringContaining("deux réglages"));
  });
});

// ---- Le monde d'un astre (7 décembre 2026, « Le ciel ») -----------------------------------
const TERRE = { x: 160, y: 150, r: 64, g: 99, nom: "la Terre" };
const CANON = {
  type: "atelier", monde: "astre", vue: [320, 280], astre: TERRE,
  corps: [{ id: "boulet", forme: "disque", x: 160, y: 70, r: 6, classe: "e", nom: "le boulet" }],
  cibles: [{ id: "arriere", x: 160, y: 230, r: 14, nom: "la cible" }],
  tir: { corps: "boulet", dx: 1, dy: 0 },
  reglages: [{ cle: "tir", nom: "Le tir", valeurs: [{ nom: "3 km/s", valeur: 27 }, { nom: "8 km/s", valeur: 72 }] }],
  trace: { chaque: 200 },
  objectif: { corps: "boulet", cible: "arriere", mode: "passer" },
  alt: "Le canon de Newton.",
};
const POMME = {
  type: "atelier", monde: "astre", vue: [320, 280], astre: { x: 160, y: 232, r: 40, g: 99 },
  corps: [{ id: "pomme", forme: "disque", x: 160, y: 186, r: 6, tenu: true, classe: "rouge" }],
  reglages: [{ cle: "distance", corps: "pomme", nom: "Distance", valeurs: [{ nom: "1 R", valeur: 1 }, { nom: "2 R", valeur: 2 }] }],
  compteur: "pesanteur",
  alt: "La pomme qu'on éloigne.",
};

describe("les calculs du monde d'un astre", () => {
  it("attire vers le centre en un sur d²", () => {
    const surface = pesanteurDeLAstre(TERRE, { x: 160, y: 150 - 64 });
    expect(surface.a).toBeCloseTo(99, 5);
    expect(surface.rapport).toBeCloseTo(1, 5);
    expect(surface.ux).toBeCloseTo(0, 5);
    expect(surface.uy).toBeCloseTo(1, 5);      // vers le bas, donc vers le centre
    const double = pesanteurDeLAstre(TERRE, { x: 160 + 128, y: 150 });
    expect(double.a).toBeCloseTo(99 / 4, 5);
    expect(double.rapport).toBeCloseTo(4, 5);
    expect(double.ux).toBeCloseTo(-1, 5);
    expect(pesanteurDeLAstre(TERRE, { x: 160, y: 150 }).a).toBeLessThan(Infinity);   // au centre même, rien n'explose
  });

  it("connaît la vitesse d'orbite : plus loin, plus lent", () => {
    // v² = g r² / d : à la surface, v = √(g r).
    expect(vitesseDOrbite(TERRE, 64)).toBeCloseTo(Math.sqrt(99 * 64), 5);
    expect(vitesseDOrbite(TERRE, 80)).toBeCloseTo(71.2, 1);
    expect(vitesseDOrbite(TERRE, 256)).toBeCloseTo(vitesseDOrbite(TERRE, 64) / 2, 5);
  });
});

describe("le contrôle d'un atelier autour d'un astre", () => {
  it("accepte le canon de Newton et la pomme qu'on éloigne", () => {
    expect(controlerLAtelier(CANON)).toEqual([]);
    expect(controlerLaFigure(CANON)).toEqual([]);
    expect(controlerLAtelier(POMME)).toEqual([]);
    expect(controlerLAtelier({ ...CANON, reglages: undefined, tir: { ...CANON.tir, vitesse: 54 } })).toEqual([]);
  });

  it("refuse un astre sans monde, un monde sans astre, un tir ou un compteur hors d'un astre", () => {
    expect(controlerLAtelier({ ...PATINOIRE, astre: TERRE })).toContainEqual(expect.stringContaining("astre"));
    expect(controlerLAtelier({ ...CANON, astre: undefined })).toContainEqual(expect.stringContaining("astre"));
    expect(controlerLAtelier({ ...CANON, astre: { ...TERRE, r: 500 } })).toContainEqual(expect.stringContaining("rayon"));
    expect(controlerLAtelier({ ...PATINOIRE, tir: { corps: "palet", dx: 1, dy: 0, vitesse: 10 } })).toContainEqual(expect.stringContaining("tir"));
    expect(controlerLAtelier({ ...PATINOIRE, compteur: "pesanteur" })).toContainEqual(expect.stringContaining("pesanteur"));
    expect(controlerLAtelier({ ...PATINOIRE, reglages: [{ cle: "tir", nom: "T", valeurs: [{ nom: "a", valeur: 1 }, { nom: "b", valeur: 2 }] }] })).toContainEqual(expect.stringContaining("astre"));
  });

  it("refuse un tir mal écrit et un réglage de distance sur un corps fixe", () => {
    expect(controlerLAtelier({ ...CANON, tir: { corps: "fantome", dx: 1, dy: 0 } })).toContainEqual(expect.stringContaining("tir.corps"));
    expect(controlerLAtelier({ ...CANON, tir: { corps: "boulet", dx: 0, dy: 0 } })).toContainEqual(expect.stringContaining("direction"));
    expect(controlerLAtelier({ ...CANON, reglages: undefined, tir: { corps: "boulet", dx: 1, dy: 0 } })).toContainEqual(expect.stringContaining("tir.vitesse"));
    expect(controlerLAtelier({ ...CANON, reglages: [{ cle: "tir", nom: "Le tir" }] })).toContainEqual(expect.stringContaining("valeurs"));
    expect(controlerLAtelier({ ...POMME, reglages: [{ ...POMME.reglages[0], corps: "nulle-part" }] })).toContainEqual(expect.stringContaining("distance"));
  });
});

// ---- Le monde de la pression (8 décembre 2026, « Le poids de l'air ») ---------------------
const SONDE = {
  type: "atelier", monde: "pression", vue: [320, 280], pression: { mode: "profondeur", profondeur: 40 },
  corps: [{ id: "sonde", forme: "disque", x: 160, y: 28, r: 10, classe: "jaune", nom: "la sonde" }],
  reglages: [{ cle: "liquide", nom: "Le liquide" }],
  alt: "La sonde dans l'eau.",
};
const VERIN = {
  type: "atelier", monde: "pression", vue: [320, 280], pression: { mode: "verin", rapport: 4, charge: 2000, bras: 500, course: 120 },
  corps: [
    { id: "petit", forme: "boite", x: 70, y: 60, largeur: 16, hauteur: 12, nom: "ton piston" },
    { id: "grand", forme: "boite", x: 210, y: 190, largeur: 60, hauteur: 12 },
    { id: "moto", forme: "boite", x: 210, y: 164, largeur: 50, hauteur: 40, suit: "grand", nom: "la moto" },
  ],
  reglages: [{ cle: "rapport", nom: "Le grand piston", valeurs: [{ nom: "même taille", valeur: 1 }, { nom: "4 fois plus", valeur: 4 }, { nom: "10 fois plus", valeur: 10 }] }],
  cibles: [{ id: "marque", x: 210, y: 134, r: 10 }],
  objectif: { corps: "moto", cible: "marque", mode: "passer" },
  alt: "Le vérin.",
};
const SERINGUE = {
  type: "atelier", monde: "pression", vue: [320, 280], pression: { mode: "seringue", volume: 60, rapport: 4, course: 160 },
  corps: [{ id: "piston", forme: "boite", x: 160, y: 40, largeur: 20, hauteur: 12, nom: "le piston" }],
  reglages: [{ cle: "bouchon", nom: "Le bout", valeurs: [{ nom: "ouverte", valeur: 0 }, { nom: "bouchée", valeur: 1 }] }],
  cibles: [{ id: "trois", x: 160, y: 147, r: 10 }],
  objectif: { corps: "piston", cible: "trois", mode: "passer", reglages: { bouchon: 1 } },
  alt: "La seringue.",
};

describe("le monde de la pression : les formules", () => {
  it("écrit les nombres à la française", () => {
    expect(nombre(9800)).toBe("9 800");
    expect(nombre(1013.25, 1)).toBe("1 013,3");
    expect(nombre(76)).toBe("76");
    expect(nombre(-3.5, 1)).toBe("−3,5");
  });

  it("connaît l'atmosphère standard : 1 013 hPa en bas, la moitié à 5 500 m, le tiers à l'Everest", () => {
    expect(pressionDeLAir(0)).toBeCloseTo(1013.25, 1);
    expect(pressionDeLAir(5500)).toBeCloseTo(505, 0);
    expect(pressionDeLAir(8849)).toBeCloseTo(314, 0);
    expect(pressionDeLAir(4808)).toBeCloseTo(554, 0);
    expect(1013.25 - pressionDeLAir(8)).toBeCloseTo(1, 0);     // 1 hPa tous les 8 m près du sol
  });

  it("ajoute un bar tous les dix mètres d'eau, et porte 76 cm de mercure ou 10,3 m d'eau", () => {
    expect(pressionSousLeLiquide(10) / 1e5).toBeCloseTo(2.0, 1);
    expect(pressionSousLeLiquide(40) / 1e5).toBeCloseTo(4.9, 1);
    expect(pressionSousLeLiquide(10, 13600) / 1e5).toBeCloseTo(14.3, 1);
    expect(hauteurDeLaColonne(1013, 13600)).toBeCloseTo(0.76, 2);
    expect(hauteurDeLaColonne(1013, 1000)).toBeCloseTo(10.3, 1);
    expect(hauteurDeLaColonne(980, 13600) * 100).toBeCloseTo(73.5, 1);
  });

  it("garde p × V, et divise la force par la surface", () => {
    expect(pressionDUnGaz(60, 30)).toBe(2);
    expect(pressionDUnGaz(60, 15)).toBe(4);
    expect(pressionSurLeSol(40, 400)).toBeCloseTo(9800, 0);
    expect(pressionSurLeSol(80, 2000)).toBeCloseTo(3920, 0);
    expect(pressionSurLeSol(60, 1)).toBeCloseTo(5.88e6, -4);
  });

  it("mesure chaque mode : les défauts, la fiche, puis les réglages", () => {
    expect(reglagesDeLaPression({ mode: "verin", charge: 2000 }, { rapport: 10 })).toMatchObject({ rapport: 10, charge: 2000, bras: 500, course: 120 });
    const neige = mesuresDeLaPression({ mode: "surface", seuil: 8000 }, 0.5, { appui: 400, masse: 40 });
    expect(neige).toMatchObject({ poids: 392, surface: 400, enfonce: true, jauge: null });
    expect(neige.lignes).toEqual(["poids : 392 N", "surface : 400 cm²", "pression : 9 800 Pa", "la neige cède (jusqu'à 8 000 Pa)"]);
    expect(mesuresDeLaPression({ mode: "surface", seuil: 8000 }, 0.5, { appui: 2000, masse: 80 }).enfonce).toBe(false);
    const baro = mesuresDeLaPression({ mode: "barometre" }, 0, { air: 1040 });
    expect(baro.mercure).toBe(true);
    expect(baro.lignes).toEqual(["air : 1 040 hPa", "colonne : 78,0 cm"]);
    expect(mesuresDeLaPression({ mode: "barometre" }, 0, { liquide: 1000 }).lignes[1]).toBe("colonne : 10,3 m");
    const sonde = mesuresDeLaPression({ mode: "profondeur", profondeur: 40 }, 0.25);
    expect(sonde.profondeur).toBe(10);
    expect(sonde.lignes).toEqual(["profondeur : 10,0 m", "pression : 2,0 bar"]);
    expect(sonde.jauge).toMatchObject({ min: 0, max: 5, unite: "bar" });
    const verin = mesuresDeLaPression(VERIN.pression, 1, { rapport: 10 });
    expect(verin).toMatchObject({ pousse: 200, bloque: false, descente: 1.2, montee: 0.12 });
    expect(verin.lignes[3]).toBe("la charge : + 12 cm");
    expect(mesuresDeLaPression(VERIN.pression, 1, { rapport: 1 })).toMatchObject({ pousse: 2000, bloque: true, descente: 0, montee: 0 });
    expect(mesuresDeLaPression(VERIN.pression, 1, { rapport: 4 }).lignes[3]).toBe("la charge : + 30 cm");
    const seringue = mesuresDeLaPression(SERINGUE.pression, 1, { bouchon: 1 });
    expect(seringue).toMatchObject({ volume: 15, bar: 4 });
    expect(seringue.lignes).toEqual(["volume : 15 mL", "pression : 4,0 bar", "p × V = 60"]);
    expect(mesuresDeLaPression(SERINGUE.pression, 1, { bouchon: 0 }).lignes).toEqual(["volume : 15 mL", "pression : 1,0 bar", "l'air s'échappe"]);
    expect(mesuresDeLaPression(SERINGUE.pression, 1, { contenu: 0 }).lignes).toEqual(["volume : 60 mL", "pression : 1,0 bar", "l'eau ne se serre pas"]);
    const ballon = mesuresDeLaPression({ mode: "altitude", sommet: 10000 }, 0.55);
    expect(ballon.altitude).toBe(5500);
    expect(ballon.gonfle).toBeCloseTo(2.0, 1);
    expect(ballon.lignes[0]).toBe("altitude : 5 500 m");
  });
});

describe("le monde de la pression : le contrôle", () => {
  it("accepte la sonde, le vérin et la seringue de « Le poids de l'air »", () => {
    expect(controlerLAtelier(SONDE)).toEqual([]);
    expect(controlerLAtelier(VERIN)).toEqual([]);
    expect(controlerLAtelier(SERINGUE)).toEqual([]);
    expect(controlerLaFigure(SONDE)).toEqual([]);
  });

  it("exige un mode connu, des nombres dans leurs bornes, et rien du moteur physique", () => {
    expect(controlerLAtelier({ ...SONDE, pression: { mode: "vapeur" } })).toContainEqual(expect.stringContaining("pression.mode"));
    expect(controlerLAtelier({ ...SONDE, pression: { mode: "profondeur", profondeur: 1000 } })).toContainEqual(expect.stringContaining("pression.profondeur"));
    expect(controlerLAtelier({ ...SONDE, pression: { mode: "profondeur", bidule: 3 } })).toContainEqual(expect.stringContaining("inconnu pour le mode"));
    expect(controlerLAtelier({ ...SONDE, pression: undefined })).toContainEqual(expect.stringContaining("monde: \"pression\""));
    expect(controlerLAtelier({ ...SONDE, monde: undefined })).toContainEqual(expect.stringContaining("monde: \"pression\""));
    expect(controlerLAtelier({ ...SONDE, trace: true })).toContainEqual(expect.stringContaining("trace"));
    expect(controlerLAtelier({ ...SONDE, decor: "eau" })).toContainEqual(expect.stringContaining("decor"));
  });

  it("veut le curseur de la forme du mode, et le grand piston du vérin", () => {
    expect(controlerLAtelier({ ...SONDE, corps: [{ id: "s", forme: "boite", x: 160, y: 28, largeur: 10, hauteur: 10 }] })).toContainEqual(expect.stringContaining("un disque"));
    expect(controlerLAtelier({ ...VERIN, corps: [VERIN.corps[0]] })).toContainEqual(expect.stringContaining("grand piston"));
    expect(controlerLAtelier({ ...VERIN, corps: [VERIN.corps[0], VERIN.corps[1], { ...VERIN.corps[2], suit: "petit" }] })).toContainEqual(expect.stringContaining("suit"));
    expect(controlerLAtelier({ ...SERINGUE, corps: [{ ...SERINGUE.corps[0], angle: 10 }] })).toContainEqual(expect.stringContaining("angle"));
  });

  it("n'accepte que les réglages du mode, avec leurs valeurs dans les bornes", () => {
    expect(controlerLAtelier({ ...SONDE, reglages: [{ cle: "bouchon", nom: "Le bout" }] })).toContainEqual(expect.stringContaining("mode seringue"));
    expect(controlerLAtelier({ ...SONDE, reglages: [{ cle: "frottement", nom: "Le sol" }] })).toContainEqual(expect.stringContaining("pas dans le monde de la pression"));
    expect(controlerLAtelier({ ...VERIN, reglages: [{ cle: "rapport", nom: "R" }] })).toContainEqual(expect.stringContaining("valeurs"));
    expect(controlerLAtelier({ ...VERIN, reglages: [{ cle: "rapport", nom: "R", valeurs: [{ nom: "a", valeur: 1 }, { nom: "b", valeur: 500 }] }] })).toContainEqual(expect.stringContaining("bornes"));
    expect(controlerLAtelier({ ...PATINOIRE, reglages: [{ cle: "liquide", nom: "L" }] })).toContainEqual(expect.stringContaining("monde de la pression"));
  });

  it("vérifie les réglages qu'un objectif exige", () => {
    expect(controlerLAtelier({ ...SERINGUE, objectif: { ...SERINGUE.objectif, reglages: { contenu: 1 } } })).toContainEqual(expect.stringContaining("n'est pas un réglage"));
    expect(controlerLAtelier({ ...SERINGUE, objectif: { ...SERINGUE.objectif, reglages: { bouchon: 2 } } })).toContainEqual(expect.stringContaining("ne prend pas la valeur"));
  });
});

// ---- Le monde de la chaleur (9 décembre 2026, pour « Le chaud et le froid ») -------------
const BARRE = {
  type: "atelier", monde: "chaleur", vue: [320, 280], chaleur: { mode: "barre" },
  corps: [{ id: "sonde", forme: "disque", x: 80, y: 131, r: 8, classe: "jaune", nom: "la sonde" }],
  reglages: [{ cle: "matiere", nom: "La matière" }],
  cibles: [{ id: "bout", x: 290, y: 131, r: 12 }],
  objectif: { corps: "sonde", cible: "bout", mode: "passer", reglages: { matiere: 0.15 } },
  alt: "La barre chauffée.",
};
const SOLEIL = {
  type: "atelier", monde: "chaleur", vue: [320, 280], chaleur: { mode: "soleil", chaleur: 24 },
  corps: [{ id: "soleil", forme: "disque", x: 40, y: 76, r: 14, classe: "jaune", nom: "le soleil" }],
  reglages: [{ cle: "bac", nom: "Dans le bac" }, { cle: "masse", nom: "Combien", valeurs: [{ nom: "1 kg", valeur: 1 }, { nom: "100 kg", valeur: 100 }] }],
  alt: "Le sable et l'eau sous le soleil.",
};
const GRAINS = {
  type: "atelier", monde: "chaleur", vue: [320, 280], chaleur: { mode: "grains", molecules: 29, min: -300, max: 100, depart: 20, kelvin: 1 },
  corps: [{ id: "molette", forme: "disque", x: 40, y: 74, r: 9, classe: "p", nom: "la molette" }],
  alt: "La boîte de molécules.",
};

describe("le monde de la chaleur : les formules", () => {
  it("connaît erfc, et la conduction le long d'une barre", () => {
    expect(erfc(0)).toBeCloseTo(1, 6);
    expect(erfc(1)).toBeCloseTo(0.1573, 4);
    expect(erfc(-1)).toBeCloseTo(1.8427, 4);
    expect(erfc(4)).toBeCloseTo(0, 6);
    // Au bout chaud, 80 °C ; loin, 20 °C ; l'inox à 5 cm après 5 min : 38 °C ; le cuivre y est presque chaud ; le bois, froid.
    expect(temperatureDeLaBarre(0, 300, 4)).toBeCloseTo(80, 6);
    expect(temperatureDeLaBarre(20, 0, 4)).toBe(20);
    expect(temperatureDeLaBarre(5, 300, 4)).toBeCloseTo(38.4, 0);
    expect(temperatureDeLaBarre(5, 300, 111)).toBeGreaterThan(65);
    expect(temperatureDeLaBarre(5, 300, 0.15)).toBeLessThan(20.01);
    expect(temperatureDeLaBarre(2, 300, 0.15)).toBeLessThan(23);
  });

  it("chauffe le sable cinq fois plus que l'eau, et compte depuis le fond", () => {
    expect(echauffement(24000, 1, 800)).toBeCloseTo(30, 6);
    expect(echauffement(24000, 1, 4185)).toBeCloseTo(5.73, 2);
    expect(echauffement(24000, 100, 4185)).toBeCloseTo(0.057, 3);
    expect(kelvins(0)).toBeCloseTo(273.15, 6);
    expect(kelvins(ZERO_ABSOLU)).toBe(0);
    expect(vitesseDesMolecules(20, 29)).toBeCloseTo(502, 0);
    expect(vitesseDesMolecules(ZERO_ABSOLU, 29)).toBe(0);
    expect(vitesseDesMolecules(-300, 18)).toBe(0);
    expect(etatDeLaMatiere(-5, 18)).toBe("solide");
    expect(etatDeLaMatiere(20, 18)).toBe("liquide");
    expect(etatDeLaMatiere(120, 18)).toBe("gaz");
    expect(etatDeLaMatiere(-200, 29)).toBe("liquide");
    expect(etatDeLaMatiere(20, 44)).toBe("gaz");
    expect(duree(42)).toBe("42 s");
    expect(duree(300)).toBe("5 min 00 s");
    expect(duree(1805.4)).toBe("30 min 05 s");
  });

  it("fait partir la molette à la température de départ, et la bloque au zéro absolu", () => {
    expect(departDuCurseur(BARRE.chaleur)).toBe(0);
    expect(departDuCurseur(GRAINS.chaleur)).toBeCloseTo(0.8, 6);
    expect(plancherDuCurseur(GRAINS.chaleur)).toBeCloseTo(26.85 / 400, 6);
    expect(plancherDuCurseur({ mode: "grains", min: -50, max: 150 })).toBe(0);
    expect(reglagesDeLaChaleur(BARRE.chaleur, { matiere: 111 })).toMatchObject({ matiere: 111, chaud: 80, froid: 20, longueur: 20, vitesse: 10 });
  });

  it("mesure chaque mode : la barre, le soleil, les grains", () => {
    const b = mesuresDeLaChaleur(BARRE.chaleur, 0.25, {}, 300);
    expect(b.x).toBe(5);
    expect(b.temperature).toBeCloseTo(38.4, 0);
    expect(b.lignes).toEqual(["temps : 5 min 00 s", "à 5,0 cm du bout chaud", "ici : 38 °C"]);
    expect(b.jauge).toEqual({ valeur: b.temperature, min: 20, max: 80, unite: "°C" });
    expect(mesuresDeLaChaleur(BARRE.chaleur, 0.25, { matiere: 0.15 }, 300).temperature).toBeCloseTo(20, 1);
    expect(mesuresDeLaChaleur(BARRE.chaleur, 0.25, {}, 1e6).temps).toBe(1800);   // le temps s'arrête à « duree »
    const s = mesuresDeLaChaleur(SOLEIL.chaleur, 1, { bac: 4185, masse: 1 });
    expect(s.chaleur).toBe(24);
    expect(s.sable).toBeCloseTo(50, 6);
    expect(s.bac).toBeCloseTo(25.73, 2);
    expect(s.lignes).toEqual(["chaleur reçue : 24 kJ par bac", "le sable, 1 kg : 50,0 °C", "l'eau, 1 kg : 25,7 °C"]);
    expect(mesuresDeLaChaleur(SOLEIL.chaleur, 1, { bac: 450, masse: 1 }).lignes[2]).toBe("le fer, 1 kg : 73,3 °C");
    expect(mesuresDeLaChaleur(SOLEIL.chaleur, 1, { bac: 4185, masse: 100 }).lignes[2]).toBe("l'eau, 100 kg : 20,1 °C");
    expect(mesuresDeLaChaleur(SOLEIL.chaleur, 0, {}).lignes[1]).toBe("le sable, 1 kg : 20,0 °C");
    const g = mesuresDeLaChaleur(GRAINS.chaleur, 0.8);
    expect(g.celsius).toBeCloseTo(20, 6);
    expect(g.lignes).toEqual(["température : 20 °C", "agitation : 502 m/s", "l'air : gaz", "en kelvins : 293 K"]);
    const fond = mesuresDeLaChaleur(GRAINS.chaleur, 0);
    expect(fond.celsius).toBe(ZERO_ABSOLU);
    expect(fond.auFond).toBe(true);
    expect(fond.lignes).toEqual(["température : −273,15 °C", "agitation : 0 m/s", "l'air : solide", "en kelvins : 0 K", "le fond : plus rien ne bouge"]);
    const eau = mesuresDeLaChaleur({ mode: "grains" }, 0.65);   // −50 à 150 : 80 °C
    expect(eau.celsius).toBeCloseTo(80, 6);
    expect(eau.lignes).toEqual(["température : 80 °C", "agitation : 700 m/s", "l'eau : liquide"]);
  });
});

describe("le monde de la chaleur : le contrôle", () => {
  it("accepte la barre, le soleil et les grains de « Le chaud et le froid »", () => {
    expect(controlerLAtelier(BARRE)).toEqual([]);
    expect(controlerLAtelier(SOLEIL)).toEqual([]);
    expect(controlerLAtelier(GRAINS)).toEqual([]);
    expect(controlerLaFigure(GRAINS)).toEqual([]);
  });

  it("exige un mode connu, des nombres dans leurs bornes, un curseur rond, et rien du moteur physique", () => {
    expect(controlerLAtelier({ ...BARRE, chaleur: { mode: "four" } })).toContainEqual(expect.stringContaining("chaleur.mode"));
    expect(controlerLAtelier({ ...BARRE, chaleur: { mode: "barre", matiere: 1000 } })).toContainEqual(expect.stringContaining("chaleur.matiere"));
    expect(controlerLAtelier({ ...BARRE, chaleur: { mode: "barre", bidule: 3 } })).toContainEqual(expect.stringContaining("inconnu pour le mode"));
    expect(controlerLAtelier({ ...BARRE, chaleur: { mode: "barre", chaud: 30, froid: 40 } })).toContainEqual(expect.stringContaining("plus chaud"));
    expect(controlerLAtelier({ ...GRAINS, chaleur: { mode: "grains", min: 0, max: 100, depart: 200 } })).toContainEqual(expect.stringContaining("le départ"));
    expect(controlerLAtelier({ ...BARRE, chaleur: undefined })).toContainEqual(expect.stringContaining("monde: \"chaleur\""));
    expect(controlerLAtelier({ ...BARRE, monde: undefined })).toContainEqual(expect.stringContaining("monde: \"chaleur\""));
    expect(controlerLAtelier({ ...BARRE, trace: true })).toContainEqual(expect.stringContaining("trace"));
    expect(controlerLAtelier({ ...BARRE, corps: [{ id: "s", forme: "boite", x: 80, y: 131, largeur: 10, hauteur: 10 }] })).toContainEqual(expect.stringContaining("un disque"));
  });

  it("n'accepte que les réglages du mode, avec leurs valeurs dans les bornes, et vérifie ceux que l'objectif exige", () => {
    expect(controlerLAtelier({ ...BARRE, reglages: [{ cle: "bac", nom: "Le bac" }] })).toContainEqual(expect.stringContaining("mode soleil"));
    expect(controlerLAtelier({ ...BARRE, reglages: [{ cle: "liquide", nom: "Le liquide" }] })).toContainEqual(expect.stringContaining("monde de la pression, mode barometre ou profondeur"));
    expect(controlerLAtelier({ ...BARRE, reglages: [{ cle: "frottement", nom: "Le sol" }] })).toContainEqual(expect.stringContaining("pas dans le monde de la chaleur"));
    expect(controlerLAtelier({ ...SOLEIL, reglages: [{ cle: "masse", nom: "M" }] })).toContainEqual(expect.stringContaining("valeurs"));
    expect(controlerLAtelier({ ...SOLEIL, reglages: [{ cle: "masse", nom: "M", valeurs: [{ nom: "a", valeur: 1 }, { nom: "b", valeur: 1e7 }] }] })).toContainEqual(expect.stringContaining("bornes"));
    expect(controlerLAtelier({ ...PATINOIRE, reglages: [{ cle: "matiere", nom: "M" }] })).toContainEqual(expect.stringContaining("monde de la chaleur"));
    expect(controlerLAtelier({ ...BARRE, objectif: { ...BARRE.objectif, reglages: { matiere: 3 } } })).toContainEqual(expect.stringContaining("ne prend pas la valeur"));
    // « masse » vit dans les deux mondes : sur la neige de la pression, dans le bac de la chaleur.
    expect(controlerLAtelier({ ...SOLEIL, reglages: [SOLEIL.reglages[1]] })).toEqual([]);
  });
});
