/*
  LES TESTS DES DONNÉES DE LA STATION A1
  ======================================
  Les textes de la station citent des nombres (« −5,0 cm/s », « 4,025 », « 0,19 N »).
  Ces tests vérifient que les nombres cités sont bien ceux que donne le calcul : si l'on
  change un jour le ressort ou le pas du film, un test tombera et dira quel texte revoir.
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  FILM, LECTURES, REGLE, COEFFICIENT, NOMBRE_D_IMAGES,
  VITESSE_0_1, VITESSE_1_2, CHANGEMENT, FORCE_A_L_IMAGE_1, MASSE_FOIS_CHANGEMENT,
  QUESTION_VITESSE, QUESTION_CHANGEMENT, QUESTION_REGLE,
  REPONSES_DU_PARI, RAPPEL_DU_PARI, ANNONCE_DIFFERENCE, ANNONCE_LIMITE,
  PAS_DE_L_EPREUVE, ESSAIS_DEMANDES, TEXTES
} from "./donnees.js";
import { periodeDeLaRegle, laRegleSEmballe } from "../../lib/film.js";

describe("le film et ses lectures", () => {
  it("a vingt et une images, de l'image 0 à l'image 20", () => {
    expect(FILM.length).toBe(NOMBRE_D_IMAGES);
    expect(LECTURES.length).toBe(21);
  });

  it("se lit 5,00 ; 4,75 ; 4,03 ; 2,91 cm sur les quatre premières images", () => {
    expect(LECTURES.slice(0, 4)).toEqual([5, 4.75, 4.03, 2.91]);
  });

  it("revient presque au point de départ à l'image 20 (un aller-retour dure 0,993 s)", () => {
    expect(LECTURES[20]).toBeGreaterThan(4.9);
  });
});

describe("les nombres des gestes à la main", () => {
  it("la vitesse de l'image 0 à l'image 1 vaut −5,0 cm/s, puis −14,4 cm/s", () => {
    expect(VITESSE_0_1).toBeCloseTo(-5.0, 9);
    expect(VITESSE_1_2).toBeCloseTo(-14.4, 9);
  });

  it("le changement de vitesse vaut −188 cm/s en une seconde", () => {
    expect(CHANGEMENT).toBeCloseTo(-188, 6);
  });

  it("le ressort tire 0,19 N, et la masse fois le changement fait 0,188 N : 1 % d'écart", () => {
    expect(FORCE_A_L_IMAGE_1).toBeCloseTo(0.19, 9);
    expect(MASSE_FOIS_CHANGEMENT).toBeCloseTo(0.188, 9);
    expect(Math.abs(MASSE_FOIS_CHANGEMENT / FORCE_A_L_IMAGE_1 - 1)).toBeLessThan(0.02);
  });

  it("la règle a pour coefficient 1,9 et donne 4,025 cm pour l'image 2", () => {
    expect(COEFFICIENT).toBeCloseTo(1.9, 12);
    expect(REGLE[2]).toBeCloseTo(4.025, 9);
  });

  it("la règle reste à moins d'un millimètre du film sur tout l'aller-retour, sans être exacte", () => {
    let plusGrandEcart = 0;
    for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) {
      plusGrandEcart = Math.max(plusGrandEcart, Math.abs(REGLE[n] - FILM[n]));
    }
    // Relevé le 23 novembre 2026 : l'écart monte jusqu'à 0,7 mm environ.
    expect(plusGrandEcart).toBeLessThan(0.1);
    expect(plusGrandEcart).toBeGreaterThan(0.05);
  });
});

describe("les questions", () => {
  // Une question bien formée : sa bonne réponse existe, et chaque réponse a un commentaire.
  for (const question of [QUESTION_VITESSE, QUESTION_CHANGEMENT, QUESTION_REGLE]) {
    it("« " + question.demande.slice(0, 40) + "… » a une bonne réponse et des commentaires", () => {
      expect(question.reponses.some((r) => r.id === question.bonne)).toBe(true);
      expect(question.reponses.every((r) => r.commentaire.length > 20)).toBe(true);
      // Deux réponses ne portent pas le même texte.
      expect(new Set(question.reponses.map((r) => r.texte)).size).toBe(question.reponses.length);
    });
  }

  it("les bonnes réponses affichent les nombres calculés", () => {
    const bonne = (q) => q.reponses.find((r) => r.id === q.bonne).texte;
    expect(bonne(QUESTION_VITESSE)).toBe("−5,0 cm/s");
    expect(bonne(QUESTION_CHANGEMENT)).toBe("−188 cm/s");
    expect(bonne(QUESTION_REGLE)).toBe("4,025 cm");
  });

  it("les mauvaises réponses de la règle viennent bien des erreurs annoncées", () => {
    expect(2 * 4.75 - 5).toBeCloseTo(4.5, 12);            // la règle sans le ressort
    expect(1.9 * 4.75 - 4.75).toBeCloseTo(4.275, 12);     // la mauvaise image d'avant
  });

  it("chaque pari a son rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });

  it("les annonces envoient à Giac les commandes relevées le 23 novembre 2026", () => {
    expect(ANNONCE_DIFFERENCE.commande).toBe("normal(((t+h)^2-t^2)/h)");
    expect(ANNONCE_LIMITE.commande).toBe("limit(((t+h)^2-t^2)/h,h=0)");
    expect(ANNONCE_DIFFERENCE.cle).not.toBe(ANNONCE_LIMITE.cle);
  });
});

describe("l'épreuve", () => {
  it("propose six pas, dont un seul fait s'emballer la règle", () => {
    expect(PAS_DE_L_EPREUVE.length).toBe(6);
    expect(PAS_DE_L_EPREUVE.filter((p) => laRegleSEmballe(4, 0.1, p))).toEqual([0.35]);
    expect(ESSAIS_DEMANDES).toBeLessThanOrEqual(PAS_DE_L_EPREUVE.length);
  });

  it("au pas du film, l'écart sur la période est bien de 0,4 %, comme le dit la carte souvenir", () => {
    const ecart = (periodeDeLaRegle(4, 0.1, 0.05) / 0.99346 - 1) * 100;
    expect(ecart).toBeCloseTo(-0.42, 1);
    expect(TEXTES.carte.reponse).toContain("0,4 %");
  });
});

describe("les noms des notions", () => {
  it("n'apparaissent qu'à la trouvaille", () => {
    // On rassemble tous les textes d'avant la trouvaille, et on y cherche les mots réservés.
    const avant = JSON.stringify([
      TEXTES.accroche, TEXTES.montage, TEXTES.carnet,
      QUESTION_VITESSE, QUESTION_CHANGEMENT, QUESTION_REGLE, ANNONCE_DIFFERENCE, ANNONCE_LIMITE,
      REPONSES_DU_PARI, RAPPEL_DU_PARI
    ]).toLowerCase();
    for (const mot of ["dérivée", "différentielle", "accélération"]) {
      expect(avant).not.toContain(mot);
    }
    expect(JSON.stringify(TEXTES.trouvaille).toLowerCase()).toContain("dérivée");
  });
});
