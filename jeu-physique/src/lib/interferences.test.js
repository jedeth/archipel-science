/*
  TESTS DE « DEUX ONDES AU MÊME ENDROIT »
  =======================================
  Ces tests vérifient les calculs de interferences.js sur des cas dont on connaît la réponse.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  longueurDOnde, trajets, differenceDesTrajets, retardEnTours, sommeDeDeuxFleches, niveauAuMicro,
  numeroDeLEndroit, ecartAuNumero, hauteurDeLEau, battementsParSeconde, forceDesBattements,
  interfrange, longueurDOndeParLesFranges, eclatSurLEcran, etalementDUneFente, eclatDesFentes
} from "./interferences.js";

describe("la longueur d'onde", () => {
  it("un son de 440 Hz à 340 m/s : 0,773 m", () => {
    expect(longueurDOnde(340, 440)).toBeCloseTo(0.773, 3);
  });
  it("une onde qui avance de 2 m par aller-retour d'une demi-seconde va à 4 m/s", () => {
    // Fréquence : deux allers-retours par seconde. Célérité = longueur d'onde × fréquence.
    expect(longueurDOnde(4, 2)).toBe(2);
  });
});

describe("les deux trajets", () => {
  it("micro au milieu : les deux trajets sont égaux", () => {
    const chemins = trajets(0, 2, 4);
    expect(chemins.premier).toBeCloseTo(Math.sqrt(17), 9);
    expect(chemins.second).toBeCloseTo(Math.sqrt(17), 9);
    expect(differenceDesTrajets(0, 2, 4)).toBe(0);
  });
  it("micro juste en face de la source 2 : le second trajet est la distance du rail", () => {
    expect(trajets(1, 2, 4).second).toBe(4);
    expect(trajets(1, 2, 4).premier).toBeCloseTo(Math.sqrt(20), 9);
  });
  it("la différence est la même des deux côtés du milieu", () => {
    expect(differenceDesTrajets(-0.8, 2, 4)).toBeCloseTo(differenceDesTrajets(0.8, 2, 4), 9);
  });
  it("la différence grandit quand le micro s'éloigne du milieu, sans dépasser l'écart des sources", () => {
    expect(differenceDesTrajets(1, 2, 4)).toBeGreaterThan(differenceDesTrajets(0.5, 2, 4));
    expect(differenceDesTrajets(100, 2, 4)).toBeLessThan(2);
  });
});

describe("les flèches", () => {
  it("deux flèches alignées s'ajoutent : 1 + 1 = 2", () => {
    expect(sommeDeDeuxFleches(1, 1, 0)).toBeCloseTo(2, 9);
    expect(sommeDeDeuxFleches(1, 1, 1)).toBeCloseTo(2, 9);          // un tour entier de retard : pareil
  });
  it("deux flèches opposées se compensent : 1 − 1 = 0", () => {
    expect(sommeDeDeuxFleches(1, 1, 0.5)).toBeCloseTo(0, 6);
    expect(sommeDeDeuxFleches(1, 1, 1.5)).toBeCloseTo(0, 6);
  });
  it("à un quart de tour, la somme est la diagonale d'un carré", () => {
    expect(sommeDeDeuxFleches(1, 1, 0.25)).toBeCloseTo(Math.sqrt(2), 9);
  });
  it("deux flèches inégales et opposées laissent leur différence", () => {
    expect(sommeDeDeuxFleches(1, 0.9, 0.5)).toBeCloseTo(0.1, 9);
  });
  it("le retard en tours est la différence des trajets comptée en longueurs d'onde", () => {
    expect(retardEnTours(0.3864, 0.7727)).toBeCloseTo(0.5, 3);
  });
});

describe("le niveau au micro", () => {
  const salle = { ecart: 2, distance: 4, lambda: 340 / 440 };
  it("au milieu : 1 pour une source seule, 2 pour les deux", () => {
    expect(niveauAuMicro(0, salle, [true, false])).toBeCloseTo(1, 9);
    expect(niveauAuMicro(0, salle, [false, true])).toBeCloseTo(1, 9);
    expect(niveauAuMicro(0, salle, [true, true])).toBeCloseTo(2, 9);
    expect(niveauAuMicro(0, salle, [false, false])).toBe(0);
  });
  it("vers 0,81 m du milieu, le son est presque nul : c'est le premier calme", () => {
    expect(niveauAuMicro(0.81, salle)).toBeLessThan(0.15);
  });
  it("vers 1,72 m, le son est de nouveau fort", () => {
    expect(niveauAuMicro(1.72, salle)).toBeGreaterThan(1.7);
  });
  it("vers 2,90 m, second calme : moins net, car une source est nettement plus proche", () => {
    expect(niveauAuMicro(2.9, salle)).toBeLessThan(0.3);
    expect(niveauAuMicro(2.9, salle)).toBeGreaterThan(niveauAuMicro(0.81, salle));
  });
});

describe("le numéro d'un endroit", () => {
  const lambda = 340 / 440;
  it("0 : renfort du milieu ; 1 : premier calme ; 2 : renfort ; 3 : second calme", () => {
    expect(numeroDeLEndroit(0, lambda)).toBe(0);
    expect(numeroDeLEndroit(0.386, lambda)).toBe(1);
    expect(numeroDeLEndroit(0.773, lambda)).toBe(2);
    expect(numeroDeLEndroit(1.159, lambda)).toBe(3);
  });
  it("l'écart au numéro est nul juste sur un calme, et grand entre deux", () => {
    expect(ecartAuNumero(lambda / 2, lambda)).toBeCloseTo(0, 9);
    expect(ecartAuNumero(lambda / 4, lambda)).toBeCloseTo(lambda / 4, 9);
  });
});

describe("la cuve, les battements", () => {
  it("à une longueur d'onde de la source, l'eau fait comme la source (en plus faible)", () => {
    expect(hauteurDeLEau(0, 0, 12, 60)).toBeCloseTo(1, 9);
    expect(hauteurDeLEau(12, 0, 12, 60)).toBeCloseTo(1 / 1.2, 9);
    expect(hauteurDeLEau(6, 0, 12, 60)).toBeCloseTo(-1 / 1.1, 9);       // une demi-longueur : un creux
  });
  it("440 Hz et 444 Hz : 4 battements par seconde", () => {
    expect(battementsParSeconde(440, 444)).toBe(4);
    expect(battementsParSeconde(444, 440)).toBe(4);
    expect(battementsParSeconde(440, 440)).toBe(0);
  });
  it("le son est fort au départ, nul au huitième de seconde, de nouveau fort au quart", () => {
    expect(forceDesBattements(0, 440, 444)).toBeCloseTo(2, 9);
    expect(forceDesBattements(0.125, 440, 444)).toBeCloseTo(0, 6);
    expect(forceDesBattements(0.25, 440, 444)).toBeCloseTo(2, 9);
  });
  it("deux notes égales : pas de battement, le son reste fort", () => {
    expect(forceDesBattements(0.3, 440, 440)).toBeCloseTo(2, 9);
  });
});

describe("deux fentes et un écran", () => {
  it("650 nm, des fentes à 0,2 mm, un écran à 2 m : des franges tous les 6,5 mm", () => {
    // Tout en millimètres : 650 nm = 0,00065 mm ; 2 m = 2000 mm.
    expect(interfrange(0.00065, 0.2, 2000)).toBeCloseTo(6.5, 9);
  });
  it("la formule retournée rend la longueur d'onde", () => {
    expect(longueurDOndeParLesFranges(6.5, 0.2, 2000)).toBeCloseTo(0.00065, 12);
  });
  it("l'éclat vaut 1 au centre et sur chaque frange, 0 entre deux franges", () => {
    expect(eclatSurLEcran(0, 6.5)).toBeCloseTo(1, 9);
    expect(eclatSurLEcran(6.5, 6.5)).toBeCloseTo(1, 9);
    expect(eclatSurLEcran(3.25, 6.5)).toBeCloseTo(0, 9);
  });
});

describe("des fentes qui ont une largeur", () => {
  // Tout en millimètres : lumière rouge de 650 nm, fentes larges de 0,04 mm et écartées de
  // 0,2 mm, écran à 2 m.
  const montage = { lambda: 0.00065, ecart: 0.2, largeur: 0.04, distance: 2000 };
  it("une fente éclaire une bande : éclat 1 au centre, 0 à 32,5 mm", () => {
    expect(etalementDUneFente(0, 0.00065, 0.04, 2000)).toBe(1);
    expect(etalementDUneFente(32.5, 0.00065, 0.04, 2000)).toBeCloseTo(0, 9);
    expect(etalementDUneFente(10, 0.00065, 0.04, 2000)).toBeGreaterThan(0.5);
  });
  it("aucune fente ouverte : le noir", () => {
    expect(eclatDesFentes(0, montage, 0)).toBe(0);
  });
  it("une fente ouverte : une bande unie, sans frange, quatre fois moins brillante que le sommet des franges", () => {
    expect(eclatDesFentes(0, montage, 1)).toBeCloseTo(0.25, 9);
    // Là où deux fentes font du noir (à 3,25 mm), une seule fente éclaire.
    expect(eclatDesFentes(3.25, montage, 1)).toBeGreaterThan(0.2);
  });
  it("deux fentes ouvertes : des franges tous les 6,5 mm, noires entre deux", () => {
    expect(eclatDesFentes(0, montage, 2)).toBeCloseTo(1, 9);
    expect(eclatDesFentes(3.25, montage, 2)).toBeCloseTo(0, 9);
    expect(eclatDesFentes(6.5, montage, 2)).toBeGreaterThan(0.8);
    expect(eclatDesFentes(9.75, montage, 2)).toBeCloseTo(0, 9);
  });
  it("ouvrir la seconde fente ÉTEINT certains endroits : de la lumière plus de la lumière fait du noir", () => {
    expect(eclatDesFentes(3.25, montage, 2)).toBeLessThan(eclatDesFentes(3.25, montage, 1));
  });
  it("une lumière verte de 530 nm donne des franges plus serrées : 5,3 mm", () => {
    expect(interfrange(0.00053, 0.2, 2000)).toBeCloseTo(5.3, 9);
  });
});
