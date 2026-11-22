/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE V6
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donneront la règle et le calcul, chaque
  question a une seule bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { eclatDesFentes, longueurDOndeParLesFranges } from "../../lib/interferences.js";
import {
  ECART_DES_FENTES, LARGEUR_D_UNE_FENTE, DISTANCE_DE_L_ECRAN, LUMIERES, COULEURS_DU_BLANC, montagePour, pasDesFranges,
  LARGEUR_DE_L_ECRAN, CENTRE_DE_L_ECRAN, FRANGES_DE_CHAQUE_COTE, placeDeLaFrange, frangeLaPlusProche,
  REPONSES_DU_PARI, RAPPEL_DU_PARI, QUESTIONS_D_ECHAUFFEMENT, QUESTION_DES_TRIANGLES, expressionDeLambda,
  EXPRESSION_DU_PAS_VERT, QUESTION_DU_BLANC, REPONSES_SUR_POISSON, RAPPEL_SUR_POISSON, REPONSES_DE_LA_PORTE,
  creerEcartDesFentes, creerDistanceDeLEcran, creerPlace, creerIntervalles, creerPas, creerPasDuLivre,
  creerLongueurDOnde, creerLongueurDOndeDuVert, creerPasPrevu
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE, FRESNEL, BONUS } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("V6 : le montage", () => {
  it("les nombres du scénario : des fentes à 0,2 mm, un écran à 2 m", () => {
    expect(ECART_DES_FENTES).toBe(0.2);
    expect(DISTANCE_DE_L_ECRAN).toBe(2000);
    expect(LARGEUR_D_UNE_FENTE).toBeLessThan(ECART_DES_FENTES);
  });
  it("en lumière rouge de 650 nm, une frange tous les 6,5 mm", () => {
    expect(LUMIERES.rouge.nanometres).toBe(650);
    expect(pasDesFranges(LUMIERES.rouge)).toBeCloseTo(6.5, 9);
  });
  it("en lumière verte de 530 nm, une frange tous les 5,3 mm ; en bleu, 4,5 mm", () => {
    expect(pasDesFranges(LUMIERES.vert)).toBeCloseTo(5.3, 9);
    expect(pasDesFranges(LUMIERES.bleu)).toBeCloseTo(4.5, 9);
  });
  it("chaque lumière a sa longueur d'onde écrite deux fois, en millimètres et en nanomètres, et les deux s'accordent", () => {
    for (const lumiere of Object.values(LUMIERES)) {
      expect(lumiere.lambda * 1000000).toBeCloseTo(lumiere.nanometres, 6);
    }
    expect(COULEURS_DU_BLANC.length).toBe(3);
  });
  it("le pas des franges vaut dix mille fois la longueur d'onde (D ÷ a)", () => {
    expect(DISTANCE_DE_L_ECRAN / ECART_DES_FENTES).toBeCloseTo(10000, 6);
    expect(pasDesFranges(LUMIERES.rouge) / LUMIERES.rouge.lambda).toBeCloseTo(10000, 6);
  });
});

describe("V6 : l'écran et la règle", () => {
  it("l'écran montre 6 cm, centrés sur la graduation 30", () => {
    expect(LARGEUR_DE_L_ECRAN).toBe(60);
    expect(CENTRE_DE_L_ECRAN).toBe(LARGEUR_DE_L_ECRAN / 2);
  });
  it("les franges rouges visibles tombent à 4 ; 10,5 ; 17 ; 23,5 ; 30 ; 36,5 ; 43 ; 49,5 ; 56 mm", () => {
    const places = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((numero) => placeDeLaFrange(numero, LUMIERES.rouge));
    expect(places).toEqual([4, 10.5, 17, 23.5, 30, 36.5, 43, 49.5, 56]);
  });
  it("toutes les franges que l'on peut viser sont sur l'écran, pour les trois couleurs", () => {
    for (const lumiere of Object.values(LUMIERES)) {
      expect(placeDeLaFrange(-FRANGES_DE_CHAQUE_COTE, lumiere)).toBeGreaterThanOrEqual(0);
      expect(placeDeLaFrange(FRANGES_DE_CHAQUE_COTE, lumiere)).toBeLessThanOrEqual(LARGEUR_DE_L_ECRAN);
    }
  });
  it("toutes les franges que l'on peut viser sont bien éclairées (dans la bande d'une fente)", () => {
    for (const lumiere of Object.values(LUMIERES)) {
      const y = FRANGES_DE_CHAQUE_COTE * pasDesFranges(lumiere);
      expect(eclatDesFentes(y, montagePour(lumiere), 2)).toBeGreaterThan(0.02);
    }
  });
  it("un toucher vise la frange brillante la plus proche, sans sortir des franges visibles", () => {
    expect(frangeLaPlusProche(31, LUMIERES.rouge)).toBe(0);
    expect(frangeLaPlusProche(35, LUMIERES.rouge)).toBe(1);
    expect(frangeLaPlusProche(5, LUMIERES.rouge)).toBe(-4);
    expect(frangeLaPlusProche(0, LUMIERES.rouge)).toBe(-4);
    expect(frangeLaPlusProche(60, LUMIERES.rouge)).toBe(4);
  });
  it("entre deux franges brillantes, l'écran est noir avec deux fentes, et éclairé avec une seule", () => {
    const montage = montagePour(LUMIERES.rouge);
    const entreDeux = pasDesFranges(LUMIERES.rouge) / 2;
    expect(eclatDesFentes(entreDeux, montage, 2)).toBeCloseTo(0, 9);
    expect(eclatDesFentes(entreDeux, montage, 1)).toBeGreaterThan(0.2);
  });
});

describe("V6 : la mesure et le calcul", () => {
  it("de la frange −4 à la frange +4 : 52 mm pour 8 intervalles, soit 6,5 mm", () => {
    const pas = creerPasDuLivre(LUMIERES.rouge);
    expect(pas.nombre).toBe(6.5);
    expect(pas.origine).toBe(ORIGINES.CALCULEE);
    expect(pas.parents.length).toBe(3);
    expect(pas.parents[2].nombre).toBe(8);
  });
  it("quelles que soient les deux franges visées, le pas mesuré est le bon", () => {
    for (const lumiere of [LUMIERES.rouge, LUMIERES.vert]) {
      for (let premiere = -4; premiere <= 0; premiere += 1) {
        for (let seconde = premiere + 4; seconde <= 4; seconde += 1) {
          const pas = creerPas(creerPlace(1, placeDeLaFrange(premiere, lumiere)), creerPlace(2, placeDeLaFrange(seconde, lumiere)), creerIntervalles(seconde - premiere));
          // Les places sont arrondies au dixième : le pas mesuré s'écarte au plus de 0,03 mm.
          expect(Math.abs(pas.nombre - pasDesFranges(lumiere))).toBeLessThan(0.03);
        }
      }
    }
  });
  it("l'expression envoyée à Giac pour la longueur d'onde", () => {
    expect(expressionDeLambda(6.5)).toBe("(0.2_mm)*(6.5_mm)/(2_m)");
    // Le même calcul, en millimètres : 0,00065 mm, soit 650 nm.
    expect(longueurDOndeParLesFranges(6.5, ECART_DES_FENTES, DISTANCE_DE_L_ECRAN)).toBeCloseTo(0.00065, 12);
  });
  it("la question des triangles a une seule bonne réponse : D", () => {
    expect(uneSeuleBonne(QUESTION_DES_TRIANGLES)).toBe(true);
    expect(QUESTION_DES_TRIANGLES.bonne).toBe("D");
  });
  it("le défi : 530 nm donnent 5,3 mm, et l'expression de Giac porte les bons nombres", () => {
    expect(EXPRESSION_DU_PAS_VERT).toBe("(530_nm)*(2_m)/(0.2_mm)");
    expect(creerPasPrevu(5.3).nombre).toBe(5.3);
    expect(creerPasDuLivre(LUMIERES.vert).nombre).toBe(5.3);
  });
  it("la question du centre blanc a une seule bonne réponse", () => {
    expect(uneSeuleBonne(QUESTION_DU_BLANC)).toBe(true);
    expect(QUESTION_DU_BLANC.bonne).toBe("egaux");
  });
  it("au centre de l'écran, les trois couleurs du blanc sont brillantes ensemble ; plus loin, non", () => {
    for (const couleur of COULEURS_DU_BLANC) { expect(eclatDesFentes(0, montagePour(couleur), 2)).toBeCloseTo(1, 9); }
    // À 6,5 mm, le rouge est sur une frange brillante, mais le bleu est presque sur une frange noire.
    expect(eclatDesFentes(6.5, montagePour(LUMIERES.rouge), 2)).toBeGreaterThan(0.8);
    expect(eclatDesFentes(6.5, montagePour(LUMIERES.bleu), 2)).toBeLessThan(0.1);
  });
});

describe("V6 : les questions et les textes", () => {
  it("l'échauffement a trois questions, chacune avec sa situation et une seule bonne réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT.length).toBe(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      expect(question.situation.length).toBeGreaterThan(20);
    }
  });
  it("chaque réponse de chaque question a son commentaire", () => {
    const questions = [...QUESTIONS_D_ECHAUFFEMENT, QUESTION_DES_TRIANGLES, QUESTION_DU_BLANC];
    for (const question of questions) {
      for (const reponse of question.reponses) { expect(reponse.commentaire.length).toBeGreaterThan(10); }
    }
  });
  it("les paris ont chacun leur rappel ; la porte propose trois réponses", () => {
    expect(REPONSES_DU_PARI.length).toBe(3);
    for (const reponse of REPONSES_DU_PARI) { expect(RAPPEL_DU_PARI[reponse.id]).toBeDefined(); }
    expect(REPONSES_SUR_POISSON.length).toBe(2);
    for (const reponse of REPONSES_SUR_POISSON) { expect(RAPPEL_SUR_POISSON[reponse.id]).toBeDefined(); }
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });
});

describe("V6 : les valeurs ont une origine", () => {
  it("l'écart des fentes, la distance de l'écran et la longueur d'onde du vert sont admis", () => {
    expect(creerEcartDesFentes().origine).toBe(ORIGINES.ADMISE);
    expect(creerEcartDesFentes().nombre).toBe(0.2);
    expect(creerDistanceDeLEcran().origine).toBe(ORIGINES.ADMISE);
    expect(creerDistanceDeLEcran().nombre).toBe(2);
    expect(creerLongueurDOndeDuVert().origine).toBe(ORIGINES.ADMISE);
  });
  it("les places des franges sont lues ; les intervalles sont comptés", () => {
    expect(creerPlace(1, 4).origine).toBe(ORIGINES.LUE);
    expect(creerIntervalles(8).origine).toBe(ORIGINES.COMPTEE);
    expect(creerIntervalles(1).unite).toBe("intervalle");
    expect(creerIntervalles(8).unite).toBe("intervalles");
  });
  it("la longueur d'onde et le pas prévu sont calculés, avec leurs parents", () => {
    const lambda = creerLongueurDOnde(650.0000001, creerPasDuLivre(LUMIERES.rouge));
    expect(lambda.origine).toBe(ORIGINES.CALCULEE);
    expect(lambda.nombre).toBe(650);
    expect(lambda.unite).toBe("nm");
    expect(lambda.parents.length).toBe(3);
    expect(creerPasPrevu(5.3).origine).toBe(ORIGINES.CALCULEE);
    expect(creerPasPrevu(5.3).parents.length).toBe(3);
  });
});

describe("V6 : l'histoire", () => {
  it("chaque fait a sa source et son jour de lecture", () => {
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.affirmation.length).toBeGreaterThan(10);
      expect(source.source.length).toBeGreaterThan(5);
      expect(source.consulteLe).toBe("22 novembre 2026");
    }
  });
  it("la carte de Fresnel, la carte « vrai ou légende ? » et le bonus sont complets", () => {
    expect(FRESNEL.titre).toContain("1819");
    expect(VRAI_OU_LEGENDE.length).toBe(1);
    expect(VRAI_OU_LEGENDE[0].reponse).toBe("legende");
    expect(BONUS.suite).toContain("0,71");
  });
  it("les nombres du bonus se tiennent : un 36 000e et un 60 000e de pouce", () => {
    // Un pouce vaut 25,4 mm. Le résultat est donné en millièmes de millimètre.
    expect(25.4 / 36000 * 1000).toBeCloseTo(0.71, 2);
    expect(25.4 / 60000 * 1000).toBeCloseTo(0.42, 2);
  });
  it("une pastille : frange", () => {
    expect(PASTILLES.map((pastille) => pastille.terme)).toEqual(["Frange"]);
  });
});
