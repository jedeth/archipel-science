/*
  TESTS DE L'ÉPISODE 4
  ====================
  On vérifie, sans écran ni Giac, que la déclaration du concepteur tient ses promesses.
*/
import { describe, it, expect } from "vitest";
import {
  PERIODE, BONNE_VITESSE, INSTANT_DU_DEFI, ECART_DU_DEFI, ecartDeLaMasse, NUITS,
  REPONSES_DE_LA_VITESSE, COMMENTAIRES_DE_LA_VITESSE, BONNE_REPONSE_DE_LA_VITESSE,
  REPONSES_DE_L_ACCELERATION, COMMENTAIRES_DE_L_ACCELERATION, carnetSimule, POSITION_DE_REPOS,
  AMPLITUDE, VITESSE_DE_DEPART, RAYON, ECART_TOLERE, NOMBRE_DE_TOURS
} from "./donnees.js";
import { lireChronometre } from "../../lib/temps.js";
import { plusGrandEcart } from "../../lib/disque.js";

describe("épisode 4 : le monde", () => {
  it("un aller-retour dure 0,9935 s ; le bon réglage du disque est 1,0066 tour par seconde", () => {
    expect(PERIODE).toBeCloseTo(0.9935, 4);
    expect(BONNE_VITESSE).toBeCloseTo(1.0066, 4);
  });

  it("la masse reste sur la fenêtre de règle dessinée (repos ± 8 cm), sous les 38 cm de la règle", () => {
    expect(POSITION_DE_REPOS + AMPLITUDE).toBeLessThan(38);
  });

  it("la vitesse de départ de la molette ne convient pas, le réglage fin à 1,007 convient", () => {
    const duree = NOMBRE_DE_TOURS * PERIODE;
    expect(plusGrandEcart(ecartDeLaMasse, RAYON, VITESSE_DE_DEPART, duree)).toBeGreaterThan(ECART_TOLERE);
    expect(plusGrandEcart(ecartDeLaMasse, RAYON, 1.007, duree)).toBeLessThan(ECART_TOLERE);
    expect(plusGrandEcart(ecartDeLaMasse, RAYON, 1.0, duree)).toBeGreaterThan(ECART_TOLERE);
  });

  it("cinq tours à 1,007 et cinq allers-retours se lisent tous deux 4,97 s au chronomètre", () => {
    expect(lireChronometre(5 / 1.007)).toBe(4.97);
    expect(lireChronometre(5 * PERIODE)).toBe(4.97);
  });
});

describe("épisode 4 : le défi", () => {
  it("au sixième de l'aller-retour, la masse est à 2 cm sous sa position de repos", () => {
    expect(ecartDeLaMasse(INSTANT_DU_DEFI)).toBeCloseTo(ECART_DU_DEFI, 10);
    expect(ECART_DU_DEFI).toBe(2);
  });
});

describe("épisode 4 : les textes", () => {
  it("l'accroche suit le livre de 1610 : trois points le 7 janvier, quatre pour la première fois le 13", () => {
    expect(NUITS[0].date).toBe("7 janvier");
    expect(NUITS[0].points).toHaveLength(3);
    const premiereAQuatre = NUITS.find((n) => n.points.length === 4);
    expect(premiereAQuatre.date).toBe("13 janvier");
  });

  it("chaque réponse a son commentaire", () => {
    for (const r of REPONSES_DE_LA_VITESSE) { expect(COMMENTAIRES_DE_LA_VITESSE[r.id]).toBeTruthy(); }
    for (const r of REPONSES_DE_L_ACCELERATION) { expect(COMMENTAIRES_DE_L_ACCELERATION[r.id]).toBeTruthy(); }
    expect(REPONSES_DE_LA_VITESSE.map((r) => r.id)).toContain(BONNE_REPONSE_DE_LA_VITESSE);
  });

  it("le carnet simulé porte les mesures de la scène 1", () => {
    const c = carnetSimule();
    expect(c.mesuresDeLaScene1.allersRetours.nombre).toBe(4.97);
    expect(c.mesuresDeLaScene1.allersRetours.origine).toBe("lue");
  });
});
