/*
  LES TESTS DU FILM IMAGE PAR IMAGE
  =================================
  Chaque « it » vérifie une valeur du scénario (PARCOURS-ANALYTIQUE-A1-C1.md, section 1).
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  cadence,
  periodeVraie,
  coefficientDeLaRegle,
  imagesDuFilm,
  imagesParLaRegle,
  vitesseEntre,
  laRegleSEmballe,
  pasLimite,
  periodeDeLaRegle,
  positionVraie,
  positionDuTemoin,
  positionLancee, amplitudeDuLancer, imagesDuLancer
} from "./film.js";

// Le ressort et la masse du jeu, et le film à vingt images par seconde.
const JEU = { raideur: 4, masseEnKg: 0.1 };
const FILM = { ...JEU, pas: 0.05, depart: 5 };

describe("le ressort du jeu", () => {
  it("bat à 6,32 radians par seconde, un aller-retour en 0,993 s", () => {
    expect(cadence(4, 0.1)).toBeCloseTo(6.325, 3);
    expect(periodeVraie(4, 0.1)).toBeCloseTo(0.9935, 4);
  });
});

describe("le film", () => {
  it("montre la vraie masse : 5,00 ; 4,75 ; 4,03 ; 2,91 cm", () => {
    const film = imagesDuFilm({ ...FILM, nombre: 4 });
    expect(film[0]).toBe(5);
    expect(film[1]).toBeCloseTo(4.752, 3);
    expect(film[2]).toBeCloseTo(4.033, 3);
    expect(film[3]).toBeCloseTo(2.914, 3);
  });

  it("donne la même chose que positionVraie à l'instant de chaque image", () => {
    const film = imagesDuFilm({ ...FILM, nombre: 6 });
    expect(positionVraie(4, 0.1, 5, 5 * 0.05)).toBeCloseTo(film[5], 12);
  });
});

describe("la règle", () => {
  it("a pour coefficient 1,9 au pas de 0,05 s", () => {
    expect(coefficientDeLaRegle(4, 0.1, 0.05)).toBeCloseTo(1.9, 12);
  });

  it("donne 5 ; 4,75 ; 4,025 ; 2,897 puis −4,997 à l'image 10", () => {
    const regle = imagesParLaRegle({ ...FILM, nombre: 11 });
    expect(regle[1]).toBeCloseTo(4.75, 12);
    expect(regle[2]).toBeCloseTo(4.025, 12);
    expect(regle[3]).toBeCloseTo(2.8975, 4);
    expect(regle[10]).toBeCloseTo(-4.997, 3);
  });

  it("peut partir d'une image 1 lue sur le film", () => {
    const regle = imagesParLaRegle({ ...FILM, nombre: 3, premiere: 4.75 });
    expect(regle[2]).toBeCloseTo(1.9 * 4.75 - 5, 12);
  });

  it("rend le nombre d'images demandé, même une seule", () => {
    expect(imagesParLaRegle({ ...FILM, nombre: 1 })).toEqual([5]);
    expect(imagesParLaRegle({ ...FILM, nombre: 7 }).length).toBe(7);
  });

  it("se trompe de 0,4 % sur la période à vingt images par seconde", () => {
    const regle = periodeDeLaRegle(4, 0.1, 0.05);
    expect(regle).toBeCloseTo(0.9893, 4);
    expect((regle / periodeVraie(4, 0.1) - 1) * 100).toBeCloseTo(-0.42, 2);
  });

  it("se dégrade quand le pas grandit : 0,976 s ; 0,918 s ; 0,755 s", () => {
    expect(periodeDeLaRegle(4, 0.1, 0.1)).toBeCloseTo(0.976, 3);
    expect(periodeDeLaRegle(4, 0.1, 0.2)).toBeCloseTo(0.918, 3);
    expect(periodeDeLaRegle(4, 0.1, 0.3)).toBeCloseTo(0.755, 3);
  });

  it("s'emballe au-delà de 0,316 s", () => {
    expect(pasLimite(4, 0.1)).toBeCloseTo(0.316, 3);
    expect(laRegleSEmballe(4, 0.1, 0.3)).toBe(false);
    expect(laRegleSEmballe(4, 0.1, 0.35)).toBe(true);
    expect(periodeDeLaRegle(4, 0.1, 0.35)).toBe(null);
    const images = imagesParLaRegle({ ...JEU, pas: 0.35, depart: 5, nombre: 5 });
    // 5 ; −7,25 ; 16,0 ; −39,2 ; 97,7 : chaque image dépasse la précédente.
    expect(images[1]).toBeCloseTo(-7.25, 6);
    expect(images[2]).toBeCloseTo(16.025, 6);
    expect(images[4]).toBeCloseTo(97.72, 2);
    for (let n = 1; n < images.length; n = n + 1) {
      expect(Math.abs(images[n])).toBeGreaterThan(Math.abs(images[n - 1]));
    }
  });
});

describe("les vitesses", () => {
  it("une vitesse est une différence divisée par une durée", () => {
    expect(vitesseEntre(5.0, 4.75, 0.05)).toBeCloseTo(-5.0, 12);
    expect(vitesseEntre(4.75, 4.03, 0.05)).toBeCloseTo(-14.4, 10);
  });
});

describe("le témoin", () => {
  const images = [5, 4.75, 4.025];

  it("est sur ses images aux instants des images", () => {
    expect(positionDuTemoin(images, 0.05, 0)).toBe(5);
    expect(positionDuTemoin(images, 0.05, 0.05)).toBeCloseTo(4.75, 12);
  });

  it("glisse en ligne droite entre deux images", () => {
    expect(positionDuTemoin(images, 0.05, 0.025)).toBeCloseTo(4.875, 12);
  });

  it("reste sur la dernière image quand le temps la dépasse", () => {
    expect(positionDuTemoin(images, 0.05, 10)).toBe(4.025);
    expect(positionDuTemoin(images, 0.05, -1)).toBe(5);
  });
});

// ---- La masse lancée (station A2) ----------------------------------------------------------
describe("la masse lancée avec un élan", () => {
  it("part de la position et avec la vitesse demandées", () => {
    expect(positionLancee(4, 0.1, 3, 20, 0)).toBe(3);
    // Un millième de seconde plus tard, elle a avancé de 20 cm/s × 0,001 s = 0,02 cm.
    expect(positionLancee(4, 0.1, 3, 20, 0.001) - 3).toBeCloseTo(0.02, 3);
  });

  it("va jusqu'à 4,36 cm quand elle part de 3 cm à 20 cm/s", () => {
    expect(amplitudeDuLancer(4, 0.1, 3, 20)).toBeCloseTo(4.359, 3);
    // Le film ne dépasse jamais l'amplitude.
    const film = imagesDuLancer({ raideur: 4, masseEnKg: 0.1, pas: 0.001, depart: 3, vitesse: 20, nombre: 1000 });
    expect(Math.max(...film)).toBeCloseTo(4.359, 3);
  });

  it("sans élan, redonne la masse lâchée de A1", () => {
    expect(positionLancee(4, 0.1, 5, 0, 0.3)).toBeCloseTo(positionVraie(4, 0.1, 5, 0.3), 12);
    expect(amplitudeDuLancer(4, 0.1, 5, 0)).toBe(5);
  });

  it("lancée de la position de repos à 30 cm/s, elle va jusqu'à 4,74 cm", () => {
    expect(amplitudeDuLancer(4, 0.1, 0, 30)).toBeCloseTo(4.743, 3);
  });
});
