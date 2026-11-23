/*
  LES TESTS DE LA RÉSONANCE
  =========================
  Les nombres attendus viennent du document de conception
  (PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5), où ils ont été calculés avec python3.
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  cadencePropre, facteurDeQualite, reponse, amplitudeInstallee, retardDeLaMasse,
  positionInstallee, positionDuSupport, positionDepuisLeRepos, dureeDExtinction,
  bosse, frottementSansBosse, coefficientsDeLaRegle, colonneParPetitsPas, amplitudeParPetitsPas,
  avancerLaMasse
} from "./resonance.js";

// Le ressort du jeu : 4 N/m, 100 g. Le support est secoué de 1 cm.
const K = 4;
const M = 0.1;
const S0 = 1;

describe("les grandeurs du montage", () => {
  it("la cadence propre du ressort du jeu vaut 6,32 rad/s", () => {
    expect(cadencePropre(K, M)).toBeCloseTo(6.3246, 4);
  });

  it("avec 0,1 kg/s, le facteur de qualité vaut 6,3", () => {
    expect(facteurDeQualite(K, M, 0.1)).toBeCloseTo(6.3246, 4);
    expect(facteurDeQualite(K, M, 0.632)).toBeCloseTo(1, 2);
  });

  it("le mouvement de départ est divisé par e toutes les 2 secondes", () => {
    expect(dureeDExtinction(M, 0.1)).toBeCloseTo(2, 12);
  });
});

describe("la formule : l'amplitude installée", () => {
  it("à très basse cadence, la masse suit le support", () => {
    expect(reponse(0.001, 6.32)).toBeCloseTo(1, 4);
    expect(retardDeLaMasse(K, M, 0.1, 0.01)).toBeCloseTo(0, 2);
  });

  it("donne les trois mesures de la station : 1,1 cm, 6,3 cm, 0,7 cm", () => {
    expect(amplitudeInstallee(K, M, 0.1, 2, S0)).toBeCloseTo(1.11, 2);
    expect(amplitudeInstallee(K, M, 0.1, 6.29, S0)).toBeCloseTo(6.34, 2);
    expect(amplitudeInstallee(K, M, 0.1, 10, S0)).toBeCloseTo(0.66, 2);
  });

  it("à la cadence propre, la réponse vaut exactement le facteur de qualité", () => {
    expect(reponse(1, 5)).toBeCloseTo(5, 12);
    // Et la masse est en retard d'un quart de tour sur le support.
    expect(retardDeLaMasse(K, M, 0.1, cadencePropre(K, M))).toBeCloseTo(Math.PI / 2, 10);
  });

  it("le mouvement installé a bien cette amplitude, et le rythme du support", () => {
    const cadence = 6.29;
    const periode = (2 * Math.PI) / cadence;
    let plusGrand = 0;
    for (let t = 0; t < periode; t = t + periode / 400) {
      plusGrand = Math.max(plusGrand, Math.abs(positionInstallee(K, M, 0.1, cadence, S0, t)));
    }
    expect(plusGrand).toBeCloseTo(6.34, 2);
    // Un tour du support plus tard, la masse est au même endroit.
    expect(positionInstallee(K, M, 0.1, cadence, S0, 0.3 + periode))
      .toBeCloseTo(positionInstallee(K, M, 0.1, cadence, S0, 0.3), 10);
    expect(positionDuSupport(cadence, S0, 0)).toBe(1);
  });
});

describe("la bosse", () => {
  it("avec 0,1 kg/s : à 6,28 rad/s, haute de 6,3 fois le secouage", () => {
    const b = bosse(K, M, 0.1);
    expect(b.cadence).toBeCloseTo(6.285, 3);
    expect(b.hauteur).toBeCloseTo(6.34, 2);
  });

  it("s'abaisse et glisse vers les cadences lentes quand le frottement grandit", () => {
    expect(bosse(K, M, 0.2).cadence).toBeCloseTo(6.16, 2);
    expect(bosse(K, M, 0.2).hauteur).toBeCloseTo(3.2, 1);
    expect(bosse(K, M, 0.316).cadence).toBeCloseTo(5.92, 2);
    expect(bosse(K, M, 0.316).hauteur).toBeCloseTo(2.07, 2);
    expect(bosse(K, M, 0.632).cadence).toBeCloseTo(4.475, 2);
    expect(bosse(K, M, 0.632).hauteur).toBeCloseTo(1.16, 2);
  });

  it("disparaît à 0,894 kg/s", () => {
    expect(frottementSansBosse(K, M)).toBeCloseTo(0.894, 3);
    expect(bosse(K, M, 0.89)).not.toBe(null);
    expect(bosse(K, M, 0.9)).toBe(null);
    expect(bosse(K, M, 1.265)).toBe(null);
    // Sans bosse, la masse ne bouge jamais plus que le support, à aucune cadence.
    for (let cadence = 0.5; cadence <= 15; cadence = cadence + 0.5) {
      expect(amplitudeInstallee(K, M, 0.9, cadence, S0)).toBeLessThanOrEqual(1);
    }
  });

  it("la bosse est bien le sommet de la courbe", () => {
    const b = bosse(K, M, 0.2);
    const auSommet = amplitudeInstallee(K, M, 0.2, b.cadence, S0);
    expect(auSommet).toBeCloseTo(b.hauteur, 10);
    expect(amplitudeInstallee(K, M, 0.2, b.cadence - 0.05, S0)).toBeLessThan(auSommet);
    expect(amplitudeInstallee(K, M, 0.2, b.cadence + 0.05, S0)).toBeLessThan(auSommet);
  });
});

describe("la masse qui part du repos", () => {
  it("est immobile à sa place à l'instant 0", () => {
    expect(positionDepuisLeRepos(K, M, 0.1, 6.29, S0, 0)).toBeCloseTo(0, 10);
    // Sa vitesse est nulle : un millième de seconde plus tard, elle n'a presque pas bougé.
    expect(Math.abs(positionDepuisLeRepos(K, M, 0.1, 6.29, S0, 0.001))).toBeLessThan(0.0001);
  });

  it("rejoint le mouvement installé : moins de 1 % d'écart après 9,2 s", () => {
    for (const t of [9.3, 9.6, 9.9]) {
      const ecart = positionDepuisLeRepos(K, M, 0.1, 6.29, S0, t) - positionInstallee(K, M, 0.1, 6.29, S0, t);
      expect(Math.abs(ecart)).toBeLessThan(0.0634);          // 1 % de 6,34 cm
    }
  });
});

describe("le calcul par petits pas", () => {
  const REGLAGES = { raideur: K, masseEnKg: M, frottement: 0.1, secouage: S0, pas: 0.05 };

  it("pour le montage de la station, les coefficients de la règle sont 0,1 et 0,025", () => {
    const { a, c } = coefficientsDeLaRegle(K, M, 0.1, 0.05);
    expect(a).toBeCloseTo(0.1, 12);
    expect(c).toBeCloseTo(0.025, 12);
  });

  it("la colonne commence au repos, et suit la règle écrite dans le scénario", () => {
    const colonne = colonneParPetitsPas({ ...REGLAGES, cadence: 6.29, nombre: 200 });
    expect(colonne.length).toBe(200);
    expect(colonne[0]).toBe(0);
    expect(colonne[1]).toBeCloseTo(0.05, 12);
    // La règle du scénario, pour l'image 2 : (2 × x1 − 0,975 × x0 − 0,1 × (x1 − s1)) ÷ 1,025.
    const s1 = Math.cos(6.29 * 0.05);
    expect(colonne[2]).toBeCloseTo((2 * 0.05 - 0.975 * 0 - 0.1 * (0.05 - s1)) / 1.025, 12);
  });

  it("donne la courbe point par point du scénario", () => {
    const attendus = [[2, 1.11], [4, 1.64], [5.5, 3.53], [6, 5.49], [6.29, 6.42], [6.6, 5.55], [7.5, 2.32], [10, 0.68]];
    for (const [cadence, amplitude] of attendus) {
      expect(amplitudeParPetitsPas({ ...REGLAGES, cadence })).toBeCloseTo(amplitude, 1);
    }
  });

  it("s'accorde avec la formule à moins de 5 % près, sur toute la courbe", () => {
    for (const cadence of [2, 4, 5.5, 6, 6.29, 6.6, 7.5, 10]) {
      const tableur = amplitudeParPetitsPas({ ...REGLAGES, cadence });
      const formule = amplitudeInstallee(K, M, 0.1, cadence, S0);
      expect(Math.abs(tableur / formule - 1)).toBeLessThan(0.05);
    }
  });

  it("la colonne reste près de la vraie masse pendant tout le film de dix secondes", () => {
    // Le témoin (la colonne) et la masse (la formule) ne s'écartent jamais de plus de 5 mm.
    const colonne = colonneParPetitsPas({ ...REGLAGES, cadence: 6.29, nombre: 200 });
    let plusGrandEcart = 0;
    for (let n = 0; n < 200; n = n + 1) {
      const vraie = positionDepuisLeRepos(K, M, 0.1, 6.29, S0, n * 0.05);
      plusGrandEcart = Math.max(plusGrandEcart, Math.abs(colonne[n] - vraie));
    }
    expect(plusGrandEcart).toBeLessThan(0.5);
  });
});

describe("le support tenu à la main", () => {
  it("une masse immobile, support immobile, ne bouge pas", () => {
    const etat = avancerLaMasse({ position: 0, vitesse: 0 }, 0, 1, K, M, 0.1);
    expect(etat.position).toBe(0);
    expect(etat.vitesse).toBe(0);
  });

  it("si l'on déplace le support et qu'on attend, la masse vient se placer en face", () => {
    let etat = { position: 0, vitesse: 0 };
    for (let i = 0; i < 600; i = i + 1) {
      etat = avancerLaMasse(etat, 1, 0.05, K, M, 0.1);          // trente secondes en tout
    }
    expect(etat.position).toBeCloseTo(1, 3);
    expect(etat.vitesse).toBeCloseTo(0, 2);
  });

  it("secoué au bon rythme, le support fait bouger la masse bien plus que lui", () => {
    let etat = { position: 0, vitesse: 0 };
    let plusLoin = 0;
    for (let i = 0; i < 1800; i = i + 1) {                       // trente secondes, par soixantièmes
      const t = i / 60;
      etat = avancerLaMasse(etat, Math.cos(6.29 * t), 1 / 60, K, M, 0.1);
      plusLoin = Math.max(plusLoin, Math.abs(etat.position));
    }
    expect(plusLoin).toBeGreaterThan(6);
    expect(plusLoin).toBeLessThan(6.8);
  });
});
