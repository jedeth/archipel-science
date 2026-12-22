import { describe, it, expect } from "vitest";
import {
  COLONNES, LIGNES, PAR_FEUILLE, CARTE, FEUILLE, MARGE,
  jeuxAImprimer, enPaquets, placeDuVerso, feuillesDuJeu, positionDeLaCase, traitsDeCoupe, nomDuFichier
} from "./planches.js";
import { cartesDeLIle, NOMBRE_DE_CARTES } from "../ocean/ocean.js";

describe("le format du Chimiodex", () => {
  it("huit cartes de 70 × 98 mm sur une A4 en paysage, centrées", () => {
    expect(PAR_FEUILLE).toBe(8);
    expect(COLONNES * CARTE.largeur + 2 * MARGE.x).toBe(FEUILLE.largeur);
    expect(LIGNES * CARTE.hauteur + 2 * MARGE.y).toBe(FEUILLE.hauteur);
    expect(MARGE).toEqual({ x: 8.5, y: 7 });
  });

  it("la carte du jeu (800 × 1120) a la même forme que la carte imprimée", () => {
    expect(800 / 1120).toBeCloseTo(CARTE.largeur / CARTE.hauteur, 10);
  });
});

describe("les jeux à imprimer", () => {
  const jeux = jeuxAImprimer();
  const iles = jeux.flatMap((archipel) => archipel.iles);

  it("un jeu par île qui a des cartes : 48 îles, et toutes les cartes de l'océan", () => {
    expect(iles).toHaveLength(50);   // 50 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 49 avec « Les charges » (19 décembre 2026) ; 47, puis « La maquette », le 14 décembre 2026
    expect(iles.reduce((somme, ile) => somme + ile.cartes, 0)).toBe(NOMBRE_DE_CARTES);
    expect(new Set(iles.map((ile) => ile.cle)).size).toBe(50);   // 50 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 49 avec « Les charges » (19 décembre 2026)
  });

  it("aucun archipel vide, aucune île sans carte", () => {
    for (const archipel of jeux) expect(archipel.iles.length).toBeGreaterThan(0);
    for (const ile of iles) expect(ile.cartes).toBeGreaterThan(0);
  });

  it("chaque jeu tient sur une feuille, recto et verso, sauf les îles qui en prennent deux", () => {
    // Depuis le 5 décembre 2026 : « Règle et compas » et « Le poids de l'air » ont onze cartes, « Le plein et le creux » et « Le circuit » neuf ; « Le grand tri » onze depuis la Matière.
    // P4a (17 décembre 2026) : « Le grand tableau » passe à onze cartes avec tableau11 ; « Les chaînes de carbone », six, tient sur une feuille.
    const DEUX_FEUILLES = { compas: 16, tresor: 12, des: 10, plein: 9, circuit: 13, air: 11, tri: 15, boite: 9, rayon: 13, zero: 9, racine: 9, recette: 9, robot: 12, chaud: 13, tableau: 11, geants: 11, ciel: 11, balance: 12, sondage: 10, pousser: 9, parts: 10, briques: 9, chute: 9, douzaine: 10, chou: 9 };   // et La carte au trésor 12 avec tresor8 et tresor9, Les dés 10 avec des7 et des10, La balance 12 avec balance9 (P3, 19 décembre 2026)   // et La douzaine 10 avec douzaine7, douzaine8 et douzaine10, Le chou rouge 9 avec chou8 (P4b, 18 décembre 2026)   // et La chute 9 avec chute6, la dérivation de première (P1, 17 décembre 2026)   // et parts 10, briques 9, géants 11 avec les quatre étapes de 6e (15 décembre 2026)   // et ciel 10, rayon 13, pousser 9 avec ciel13, rayon15 et pousser12 (la nuit du 14 décembre 2026)   // et, le 14 décembre 2026, une carte de plus au trésor, au robot, aux géants et au sondage, deux à la balance   // La boîte noire : neuf cartes du lycée (12 décembre 2026) ; Règle et compas 12 et La carte au trésor 9 avec le lot 5 (9 décembre 2026) ; puis les seize des lots 4 et 6, le 14 décembre 2026 : Le circuit 11, Le chaud et le froid 9, Le grand tableau 10 ; puis Règle et compas 13 et Géants et minuscules 9 avec les étapes neuves de 4e, le même jour ; puis Le grand tri 12, Le ciel 9 et Le chaud et le froid 10 avec tri12, ciel12 et chaud14 ; puis Le circuit 12 et Le grand tri 13 avec circuit14 et tri13 (La chute en reste à huit, une feuille); « Le grand tri » 14 avec tri14 (14 décembre 2026)
    for (const ile of iles) {
      if (DEUX_FEUILLES[ile.cle]) expect(ile.cartes, ile.cle).toBe(DEUX_FEUILLES[ile.cle]);
      else expect(ile.cartes, ile.cle).toBeLessThanOrEqual(PAR_FEUILLE);
    }
  });

  it("le nom du fichier dit l'île", () => {
    expect(nomDuFichier("parts")).toBe("Cartes - Les parts du gâteau");
  });
});

describe("les versos en miroir", () => {
  it("retournée comme un livre : la colonne change, la ligne reste", () => {
    expect(placeDuVerso(0, 0, "colonnes")).toEqual({ colonne: 3, ligne: 0, tournee: false });
    expect(placeDuVerso(2, 1, "colonnes")).toEqual({ colonne: 1, ligne: 1, tournee: false });
  });

  it("retournée comme un bloc-notes : la ligne change et le verso fait un demi-tour", () => {
    expect(placeDuVerso(0, 0, "lignes")).toEqual({ colonne: 0, ligne: 1, tournee: true });
    expect(placeDuVerso(3, 1, "lignes")).toEqual({ colonne: 3, ligne: 0, tournee: true });
  });

  it("retourner deux fois ramène à la place de départ", () => {
    for (const sens of ["colonnes", "lignes"]) {
      for (let c = 0; c < COLONNES; c++) for (let l = 0; l < LIGNES; l++) {
        const une = placeDuVerso(c, l, sens);
        const deux = placeDuVerso(une.colonne, une.ligne, sens);
        expect([deux.colonne, deux.ligne]).toEqual([c, l]);
      }
    }
  });
});

describe("les feuilles d'un jeu", () => {
  it("les huit premières cartes des parts : une feuille de rectos puis celle des versos", () => {
    // Cinq cartes du primaire et, depuis le 4 décembre 2026, trois du collège : une feuille pleine. Depuis le
    // 15 décembre 2026, les parts en ont dix (parts9, parts10) : l'essai garde ses huit premières.
    const feuilles = feuillesDuJeu(cartesDeLIle("parts").slice(0, 8));
    expect(feuilles.map((f) => [f.face, f.numero])).toEqual([["recto", 1], ["verso", 1]]);
    expect(feuilles[0].cases.map((c) => c.carte.etape)).toEqual(["parts1", "parts2", "parts3", "parts4", "parts5", "parts6", "parts7", "parts8"]);
    // parts5 est la cinquième : première colonne de la seconde ligne ; son verso, la dernière.
    expect(feuilles[0].cases[4]).toMatchObject({ colonne: 0, ligne: 1 });
    expect(feuilles[1].cases[4]).toMatchObject({ carte: { etape: "parts5" }, colonne: 3, ligne: 1 });
  });

  it("sur une feuille, deux cartes n'ont jamais la même place", () => {
    const neuf = Array.from({ length: 11 }, (_, i) => ({ etape: "x" + i }));
    for (const sens of ["colonnes", "lignes"]) {
      for (const feuille of feuillesDuJeu(neuf, sens)) {
        const places = feuille.cases.map((c) => c.colonne + "," + c.ligne);
        expect(new Set(places).size).toBe(places.length);
      }
    }
  });

  it("onze cartes : deux feuilles de papier, huit puis trois", () => {
    const onze = Array.from({ length: 11 }, (_, i) => ({ etape: "x" + i }));
    const feuilles = feuillesDuJeu(onze);
    expect(feuilles.map((f) => f.face + f.numero + ":" + f.cases.length)).toEqual(["recto1:8", "verso1:8", "recto2:3", "verso2:3"]);
  });

  it("un jeu vide ne donne aucune feuille", () => {
    expect(feuillesDuJeu([])).toEqual([]);
    expect(enPaquets([1, 2, 3], 2)).toEqual([[1, 2], [3]]);
  });
});

describe("les mesures sur la feuille", () => {
  it("la case en haut à gauche commence aux marges, celle en bas à droite finit aux marges", () => {
    expect(positionDeLaCase({ colonne: 0, ligne: 0 })).toEqual({ x: 8.5, y: 7 });
    const fin = positionDeLaCase({ colonne: 3, ligne: 1 });
    expect(fin.x + CARTE.largeur).toBe(FEUILLE.largeur - MARGE.x);
    expect(fin.y + CARTE.hauteur).toBe(FEUILLE.hauteur - MARGE.y);
  });

  it("les traits de coupe restent dans les marges, sans toucher les cartes", () => {
    const traits = traitsDeCoupe();
    expect(traits).toHaveLength(2 * (COLONNES + 1) + 2 * (LIGNES + 1));
    for (const t of traits) {
      for (const x of [t.x1, t.x2]) expect(x).toBeGreaterThanOrEqual(0);
      for (const y of [t.y1, t.y2]) expect(y).toBeGreaterThanOrEqual(0);
      const dansLesCartes = (x, y) => x > MARGE.x && x < FEUILLE.largeur - MARGE.x && y > MARGE.y && y < FEUILLE.hauteur - MARGE.y;
      expect(dansLesCartes(t.x1, t.y1) || dansLesCartes(t.x2, t.y2)).toBe(false);
    }
  });
});
