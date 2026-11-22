/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE V4
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donnera le calcul, chaque question a une
  seule bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO, celeriteDeNewton, celeriteDeLaplace, celeriteDuSon, dureeDuTrajet, distanceDeLEcho } from "../../lib/air.js";
import {
  PART_RETIREE_PAR_COUP, COUPS_DE_POMPE, partDAir, forceDuTicTac,
  QUESTIONS_D_ECHAUFFEMENT, COMBINAISONS, BONNE_COMBINAISON, VITESSE_DE_1738, REPONSES_DU_PARI, RAPPEL_DU_PARI,
  PART_ENFONCEE, TEMPERATURE_DU_PISTON, pressionDuPiston, temperatureDuPiston, QUESTION_DU_SON_RAPIDE, EXPRESSION_DE_LAPLACE,
  DISTANCE_DE_1822, DUREE_DE_1822, TEMPERATURE_DE_1822, ACCELERATION, EXPRESSION_DE_LA_MESURE, EXPRESSION_A_15_9, QUESTION_DES_DEUX_SENS,
  VITESSE_DU_DEFI, RETARD_DU_TONNERRE, QUESTION_DE_L_ORAGE, EXPRESSION_DE_L_ORAGE, RETARD_DE_L_ECHO, QUESTION_DE_L_ECHO, REPONSES_DE_LA_PORTE,
  creerAirRestant, creerPression, creerMasseVolumique, creerGamma, creerVitesseDeNewton, creerVitesseDe1738, creerManque,
  creerPressionDuPiston, creerTemperatureDuPiston, creerHausse, creerVitesseDeLaplace,
  creerDistanceDe1822, creerTemperatureDe1822, creerDureeLue, creerVitesseMesuree, creerRetard, creerVitesseDuDefi, creerDistanceDeLaFoudre,
  CALCUL_DE_NEWTON
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE, NUITS_DE_1822, BONUS } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("V4 : la pompe à air", () => {
  it("chaque coup retire la moitié de l'air ; quatre coups laissent un seizième", () => {
    expect(PART_RETIREE_PAR_COUP).toBe(0.5);
    expect(partDAir(0)).toBe(1);
    expect(partDAir(COUPS_DE_POMPE)).toBe(1 / 16);
  });
  it("le tic-tac faiblit à chaque coup, sans jamais disparaître tout à fait", () => {
    for (let coups = 1; coups <= COUPS_DE_POMPE; coups += 1) {
      expect(forceDuTicTac(coups)).toBeLessThan(forceDuTicTac(coups - 1));
    }
    expect(forceDuTicTac(COUPS_DE_POMPE)).toBeGreaterThan(0);
  });
  it("l'air restant s'écrit sans arrondi : 100 ; 50 ; 25 ; 12,5 ; 6,25 %", () => {
    expect([0, 1, 2, 3, 4].map((coups) => creerAirRestant(coups).nombre)).toEqual([100, 50, 25, 12.5, 6.25]);
    expect([0, 1, 2, 3, 4].map((coups) => creerAirRestant(coups).decimales)).toEqual([0, 0, 0, 1, 2]);
  });
  it("l'air du départ est admis ; l'air restant est calculé à partir du coup d'avant", () => {
    expect(creerAirRestant(0).origine).toBe(ORIGINES.ADMISE);
    expect(creerAirRestant(3).origine).toBe(ORIGINES.CALCULEE);
    expect(creerAirRestant(3).parents[0].nombre).toBe(25);
  });
});

describe("V4 : le calcul de Newton et la mesure de 1738", () => {
  it("quatre combinaisons, une seule bonne ; les trois autres disent ce qu'elles donnent", () => {
    expect(COMBINAISONS.length).toBe(4);
    expect(COMBINAISONS.filter((combinaison) => combinaison.id === BONNE_COMBINAISON).length).toBe(1);
    for (const combinaison of COMBINAISONS) {
      if (combinaison.id !== BONNE_COMBINAISON) { expect(combinaison.refus.length).toBeGreaterThan(10); }
      // Chaque expression envoyée à Giac contient la pression et la masse volumique du jeu.
      expect(combinaison.giac).toContain(PRESSION_NORMALE + "_Pa");
      expect(combinaison.giac).toContain(MASSE_VOLUMIQUE_A_ZERO + "_(kg/m^3)");
    }
  });
  it("le calcul de Newton donne 280 m/s", () => {
    expect(CALCUL_DE_NEWTON).toBeCloseTo(279.9, 1);
    expect(Math.round(CALCUL_DE_NEWTON)).toBe(280);
  });
  it("il lui manque 16 % de la mesure de 1738", () => {
    const manque = creerManque(creerVitesseDeNewton(CALCUL_DE_NEWTON), creerVitesseDe1738());
    expect(Math.round(manque.nombre)).toBe(16);
    expect(VITESSE_DE_1738).toBe(333);
  });
  it("le pari a trois réponses, chacune avec son rappel", () => {
    expect(REPONSES_DU_PARI.length).toBe(3);
    for (const reponse of REPONSES_DU_PARI) { expect(RAPPEL_DU_PARI[reponse.id]).toContain("chaleur"); }
  });
});

describe("V4 : le piston et la formule réparée", () => {
  it("le piston est enfoncé d'un dixième, à partir de 20 °C", () => {
    expect(PART_ENFONCEE).toBe(0.1);
    expect(TEMPERATURE_DU_PISTON).toBe(20);
  });
  it("les hausses citées dans le texte : 113 hPa lentement, 161 hPa vite", () => {
    expect(creerHausse(false).nombre).toBe(113);
    expect(creerHausse(true).nombre).toBe(161);
    // « environ 1,4 fois plus »
    expect(creerHausse(true).nombre / creerHausse(false).nombre).toBeCloseTo(1.4, 1);
  });
  it("enfoncé lentement, l'air reste à 20 °C ; enfoncé vite, il monte à 32,6 °C", () => {
    expect(temperatureDuPiston(false)).toBe(20);
    expect(creerTemperatureDuPiston(true).nombre).toBe(32.6);
    expect(pressionDuPiston(true)).toBeGreaterThan(pressionDuPiston(false));
  });
  it("la formule réparée donne 331,2 m/s à 0 °C : un demi pour cent sous la mesure de 1738", () => {
    const vitesse = celeriteDeLaplace(PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO);
    expect(vitesse).toBeCloseTo(331.2, 1);
    expect((VITESSE_DE_1738 - vitesse) / VITESSE_DE_1738).toBeCloseTo(0.005, 3);
    expect(EXPRESSION_DE_LAPLACE).toContain("1.4*");
  });
  it("la question « lentement ou vite ? » a une seule bonne réponse : vite", () => {
    expect(uneSeuleBonne(QUESTION_DU_SON_RAPIDE)).toBe(true);
    expect(QUESTION_DU_SON_RAPIDE.bonne).toBe("vite");
  });
});

describe("V4 : la mesure de 1822", () => {
  it("18,612 km en 54,6 s : 340,9 m/s", () => {
    expect(1000 * DISTANCE_DE_1822 / DUREE_DE_1822).toBeCloseTo(340.9, 1);
    expect(EXPRESSION_DE_LA_MESURE).toBe("(18.612_km)/(54.6_s)");
  });
  it("la formule, pour de l'air à 15,9 °C : 340,7 m/s", () => {
    expect(celeriteDuSon(TEMPERATURE_DE_1822)).toBeCloseTo(340.7, 1);
    // L'expression envoyée à Giac porte la masse volumique arrondie affichée au joueur.
    expect(creerMasseVolumique(TEMPERATURE_DE_1822).nombre).toBe(1.222);
    expect(EXPRESSION_A_15_9).toContain("1.222_(kg/m^3)");
    expect(celeriteDeLaplace(PRESSION_NORMALE, 1.222)).toBeCloseTo(340.7, 1);
  });
  it("mesure et calcul s'accordent à moins d'un millième près", () => {
    const mesure = 1000 * DISTANCE_DE_1822 / DUREE_DE_1822;
    const calcul = celeriteDeLaplace(PRESSION_NORMALE, 1.222);
    expect(Math.abs(mesure - calcul) / mesure).toBeLessThan(0.001);
  });
  it("le trajet est montré dix fois accéléré : moins de six secondes d'écran", () => {
    expect(ACCELERATION).toBe(10);
    expect(DUREE_DE_1822 / ACCELERATION).toBeLessThan(6);
    expect(dureeDuTrajet(1000 * DISTANCE_DE_1822, 340.9)).toBeCloseTo(DUREE_DE_1822, 1);
  });
  it("la question des deux sens a une seule bonne réponse : le vent", () => {
    expect(uneSeuleBonne(QUESTION_DES_DEUX_SENS)).toBe(true);
    expect(QUESTION_DES_DEUX_SENS.bonne).toBe("vent");
  });
});

describe("V4 : le défi", () => {
  it("trois secondes à 340 m/s : 1,02 km, « un kilomètre environ »", () => {
    expect(VITESSE_DU_DEFI * RETARD_DU_TONNERRE).toBe(1020);
    expect(uneSeuleBonne(QUESTION_DE_L_ORAGE)).toBe(true);
    expect(QUESTION_DE_L_ORAGE.bonne).toBe("1km");
    expect(EXPRESSION_DE_L_ORAGE).toBe("(340_(m/s))*(3_s)");
  });
  it("l'écho qui revient après 2 s : la falaise est à 340 m", () => {
    expect(distanceDeLEcho(RETARD_DE_L_ECHO, VITESSE_DU_DEFI)).toBe(340);
    expect(uneSeuleBonne(QUESTION_DE_L_ECHO)).toBe(true);
    expect(QUESTION_DE_L_ECHO.bonne).toBe("340");
  });
});

describe("V4 : les questions et les textes", () => {
  it("l'échauffement a trois questions, chacune avec sa situation et une seule bonne réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT.length).toBe(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      expect(question.situation.length).toBeGreaterThan(20);
    }
  });
  it("chaque réponse de chaque question a son commentaire", () => {
    const questions = [...QUESTIONS_D_ECHAUFFEMENT, QUESTION_DU_SON_RAPIDE, QUESTION_DES_DEUX_SENS, QUESTION_DE_L_ORAGE, QUESTION_DE_L_ECHO];
    for (const question of questions) {
      for (const reponse of question.reponses) { expect(reponse.commentaire.length).toBeGreaterThan(10); }
    }
  });
  it("la porte propose trois réponses, sans bonne ni mauvaise", () => {
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });
});

describe("V4 : les valeurs ont une origine", () => {
  it("la pression, la masse volumique, le nombre 1,4 et les résultats historiques sont admis", () => {
    expect(creerPression().origine).toBe(ORIGINES.ADMISE);
    expect(creerPression().nombre).toBe(1013);
    expect(creerMasseVolumique(0).origine).toBe(ORIGINES.ADMISE);
    expect(creerMasseVolumique(0).nombre).toBe(1.293);
    expect(creerGamma().origine).toBe(ORIGINES.ADMISE);
    expect(creerVitesseDe1738().origine).toBe(ORIGINES.ADMISE);
    expect(creerDistanceDe1822().origine).toBe(ORIGINES.ADMISE);
    expect(creerTemperatureDe1822().origine).toBe(ORIGINES.ADMISE);
    expect(creerVitesseDuDefi().origine).toBe(ORIGINES.ADMISE);
  });
  it("les durées sont lues", () => {
    expect(creerDureeLue(54.6).origine).toBe(ORIGINES.LUE);
    expect(creerRetard(3).origine).toBe(ORIGINES.LUE);
  });
  it("les vitesses, les pressions du piston et la distance de la foudre sont calculées, avec leurs parents", () => {
    expect(creerVitesseDeNewton(279.94).origine).toBe(ORIGINES.CALCULEE);
    expect(creerVitesseDeNewton(279.94).parents.length).toBe(2);
    expect(creerVitesseDeLaplace(331.23, 0).nombre).toBe(331.2);
    expect(creerVitesseDeLaplace(331.23, 0).parents.length).toBe(3);
    expect(creerPressionDuPiston(true).origine).toBe(ORIGINES.CALCULEE);
    expect(creerTemperatureDuPiston(false).origine).toBe(ORIGINES.ADMISE);
    expect(creerTemperatureDuPiston(true).origine).toBe(ORIGINES.CALCULEE);
    const mesuree = creerVitesseMesuree(340.879, creerDistanceDe1822(), creerDureeLue(54.6));
    expect(mesuree.nombre).toBe(340.9);
    expect(mesuree.parents.length).toBe(2);
    const foudre = creerDistanceDeLaFoudre(1.02, creerRetard(3));
    expect(foudre.origine).toBe(ORIGINES.CALCULEE);
    expect(foudre.nombre).toBe(1.02);
  });
  it("le calcul de Newton du jeu est bien racine(P ÷ ρ)", () => {
    expect(CALCUL_DE_NEWTON).toBe(celeriteDeNewton(PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO));
  });
});

describe("V4 : l'histoire", () => {
  it("chaque fait a sa source et son jour de lecture", () => {
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.affirmation.length).toBeGreaterThan(10);
      expect(source.source.length).toBeGreaterThan(5);
      expect(source.consulteLe).toBe("22 novembre 2026");
    }
  });
  it("la carte de 1822, la carte « vrai ou légende ? » et le bonus sont complets", () => {
    expect(NUITS_DE_1822.titre).toContain("1822");
    expect(VRAI_OU_LEGENDE.length).toBe(1);
    expect(VRAI_OU_LEGENDE[0].reponse).toBe("vrai");
    expect(BONUS.texte).toContain("1826");
    // Les nombres du bonus se tiennent : 13 487 m en 9,4 s font 1 435 m/s.
    expect(Math.round(13487 / 9.4)).toBe(1435);
  });
  it("une pastille : écho", () => {
    expect(PASTILLES.map((pastille) => pastille.terme)).toEqual(["Écho"]);
  });
});
