/*
  TESTS DE couplage.js
  ====================
  On vérifie les nombres de l'épisode V1 (LIGNES-VAGUE-FEU-SCENARIOS.md, section 1.2), et
  deux propriétés qui doivent tenir à tout instant : l'énergie totale ne change pas, et le
  calcul direct donne le même résultat qu'un calcul par tout petits pas.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  raideurSentie, pulsationEnsemble, pulsationOpposee, periodeEnsemble, periodeOpposee, frequence,
  etatALInstant, energies, forces, dureeDuPassage, sorteDeLacher
} from "./couplage.js";

// Le montage de l'épisode : deux masses de 100 g, deux ressorts de 4 N/m, un lien de 0,5 N/m.
const MONTAGE = { masse: 0.1, raideur: 4, lien: 0.5 };
// Le lâcher du pari : la masse de gauche écartée de 2 cm, celle de droite au repos.
const LACHER = { gauche: 0.02, droite: 0 };

describe("couplage : les deux façons d'osciller ensemble", () => {
  it("du même côté : 0,993 s, comme une masse seule", () => {
    expect(periodeEnsemble(MONTAGE)).toBeCloseTo(0.9935, 3);
    expect(periodeEnsemble(MONTAGE)).toBeCloseTo(2 * Math.PI * Math.sqrt(0.1 / 4), 10);
  });
  it("en sens opposés : la raideur sentie est 5 N/m, la période 0,889 s", () => {
    expect(raideurSentie(4, 0.5)).toBe(5);
    expect(periodeOpposee(MONTAGE)).toBeCloseTo(0.8886, 3);
  });
  it("les fréquences : 1,007 Hz et 1,125 Hz, écart 0,119 Hz", () => {
    const ensemble = frequence(periodeEnsemble(MONTAGE));
    const opposee = frequence(periodeOpposee(MONTAGE));
    expect(ensemble).toBeCloseTo(1.0066, 3);
    expect(opposee).toBeCloseTo(1.1254, 3);
    expect(opposee - ensemble).toBeCloseTo(0.1188, 3);
  });
  it("les pulsations sont celles des périodes", () => {
    expect(pulsationEnsemble(MONTAGE) * periodeEnsemble(MONTAGE)).toBeCloseTo(2 * Math.PI, 10);
    expect(pulsationOpposee(MONTAGE) * periodeOpposee(MONTAGE)).toBeCloseTo(2 * Math.PI, 10);
  });
});

describe("couplage : le mouvement qui passe d'une masse à l'autre", () => {
  it("tout est passé à droite en 4,2 s, et revenu en 8,4 s", () => {
    const passage = dureeDuPassage(MONTAGE);
    expect(passage).toBeCloseTo(4.208, 2);
    expect(2 * passage).toBeCloseTo(1 / 0.1188, 1);
  });
  it("au moment du passage, la masse de gauche passe par son repos et n'a presque plus d'énergie", () => {
    const etat = etatALInstant(dureeDuPassage(MONTAGE), LACHER, MONTAGE);
    const parts = energies(etat, MONTAGE);
    expect(etat.gauche).toBeCloseTo(0, 10);
    expect(parts.gauche / parts.total).toBeLessThan(0.01);      // il en reste 0,3 %
  });
  it("au retour, tout est revenu à gauche : la masse de droite est au repos, presque sans énergie", () => {
    const etat = etatALInstant(2 * dureeDuPassage(MONTAGE), LACHER, MONTAGE);
    const parts = energies(etat, MONTAGE);
    expect(etat.droite).toBeCloseTo(0, 10);
    expect(parts.droite / parts.total).toBeLessThan(0.01);
  });
  it("sans lien, rien ne passe : la masse de droite ne bouge jamais", () => {
    const sansLien = { masse: 0.1, raideur: 4, lien: 0 };
    expect(dureeDuPassage(sansLien)).toBe(Infinity);
    for (const temps of [0.3, 1.7, 4.2, 9]) {
      expect(etatALInstant(temps, LACHER, sansLien).droite).toBeCloseTo(0, 12);
    }
  });
  it("avec un lien de 1 N/m : 0,811 s en opposition, passage en 2,2 s", () => {
    const plusRaide = { masse: 0.1, raideur: 4, lien: 1 };
    expect(periodeOpposee(plusRaide)).toBeCloseTo(0.8112, 3);
    expect(dureeDuPassage(plusRaide)).toBeCloseTo(2.210, 2);
  });
});

describe("couplage : l'énergie", () => {
  it("au lâcher : 0,90 mJ, dont 0,80 dans le ressort de gauche et 0,10 dans le lien", () => {
    const parts = energies(etatALInstant(0, LACHER, MONTAGE), MONTAGE);
    expect(parts.gauche * 1000).toBeCloseTo(0.8, 10);
    expect(parts.lien * 1000).toBeCloseTo(0.1, 10);
    expect(parts.droite).toBe(0);
    expect(parts.total * 1000).toBeCloseTo(0.9, 10);
  });
  it("le total ne change jamais", () => {
    for (let temps = 0; temps <= 10; temps += 0.137) {
      expect(energies(etatALInstant(temps, LACHER, MONTAGE), MONTAGE).total * 1000).toBeCloseTo(0.9, 9);
    }
  });
  it("dans les deux mouvements simples, les deux masses ont toujours la même énergie", () => {
    for (const depart of [{ gauche: 0.02, droite: 0.02 }, { gauche: -0.02, droite: 0.02 }]) {
      for (let temps = 0; temps <= 5; temps += 0.31) {
        const parts = energies(etatALInstant(temps, depart, MONTAGE), MONTAGE);
        expect(parts.gauche).toBeCloseTo(parts.droite, 12);
      }
    }
  });
});

describe("couplage : le calcul direct contre le calcul pas à pas", () => {
  it("donne les mêmes positions qu'un calcul par pas d'un dix-millième de seconde", () => {
    // Le calcul pas à pas : à chaque pas, la force donne l'accélération, qui change la
    // vitesse, qui change la position.
    let gauche = LACHER.gauche, droite = LACHER.droite, vitesseGauche = 0, vitesseDroite = 0;
    const pas = 0.0001;
    for (let numero = 0; numero < 30000; numero += 1) {              // 3 secondes
      const f = forces(gauche, droite, MONTAGE);
      vitesseGauche += (f.ressortGauche + f.lienGauche) / MONTAGE.masse * pas;
      vitesseDroite += (f.ressortDroite + f.lienDroite) / MONTAGE.masse * pas;
      gauche += vitesseGauche * pas;
      droite += vitesseDroite * pas;
    }
    const direct = etatALInstant(3, LACHER, MONTAGE);
    expect(gauche).toBeCloseTo(direct.gauche, 4);
    expect(droite).toBeCloseTo(direct.droite, 4);
  });
});

describe("couplage : les forces", () => {
  it("du même côté, à 2 cm : chaque ressort tire de 0,08 N vers la gauche, le lien ne tire pas", () => {
    const f = forces(0.02, 0.02, MONTAGE);
    expect(f.ressortGauche).toBeCloseTo(-0.08, 10);
    expect(f.ressortDroite).toBeCloseTo(-0.08, 10);
    expect(f.lienGauche).toBe(0);
    expect(f.lienDroite).toBe(0);
  });
  it("écartées l'une de l'autre de 2 cm chacune : 0,08 N du ressort et 0,02 N du lien, vers le milieu", () => {
    const f = forces(-0.02, 0.02, MONTAGE);
    expect(f.ressortGauche).toBeCloseTo(0.08, 10);
    expect(f.lienGauche).toBeCloseTo(0.02, 10);
    expect(f.ressortDroite).toBeCloseTo(-0.08, 10);
    expect(f.lienDroite).toBeCloseTo(-0.02, 10);
    // 0,10 N pour 2 cm : c'est un ressort de 5 N/m.
    expect((f.ressortGauche + f.lienGauche) / 0.02).toBeCloseTo(5, 10);
  });
});

describe("couplage : la sorte d'un lâcher", () => {
  it("reconnaît le repos, les deux mouvements simples, et le mélange", () => {
    expect(sorteDeLacher(0, 0)).toBe("repos");
    expect(sorteDeLacher(0.02, 0.02)).toBe("ensemble");
    expect(sorteDeLacher(-0.015, -0.015)).toBe("ensemble");
    expect(sorteDeLacher(0.02, -0.02)).toBe("oppose");
    expect(sorteDeLacher(-0.01, 0.01)).toBe("oppose");
    expect(sorteDeLacher(0.02, 0)).toBe("melange");
    expect(sorteDeLacher(0.02, 0.01)).toBe("melange");
  });
});
