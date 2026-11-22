/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE V5
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donnera le micro, chaque question a une seule
  bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { sommeDeDeuxFleches, battementsParSeconde } from "../../lib/interferences.js";
import {
  CELERITE, FREQUENCE, LAMBDA, ECART_DES_HAUT_PARLEURS, DISTANCE_DU_RAIL, DEMI_RAIL, PAS_DU_MICRO, TOLERANCE, PRESQUE,
  placeSurLeRail, trajetsDuMicro, differenceDuMicro, niveauDuMicro, jugerLEndroit, NUMEROS_A_TROUVER, CONSTATS,
  REPONSES_DE_L_ACCROCHE, QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, RAPPEL_DU_PARI,
  EXPRESSION_DE_LAMBDA, DIFFERENCE_MAX, SOMME_PRESQUE_NULLE, QUESTION_DU_DEMI_TOUR, expressionDuRapport, QUESTION_DE_LA_NOTE_AIGUE,
  NOTE_DU_DIAPASON, NOTE_DE_DEPART, NOTE_MIN, NOTE_MAX, QUESTION_DES_BATTEMENTS, REPONSES_DE_LA_PORTE, PLACES_DU_LIVRE,
  creerCelerite, creerNote, creerNiveau, creerTrajet, creerDifference, creerReleve, creerLongueurDOnde,
  creerDifferenceChoisie, creerRetard, creerSomme, creerRapport, creerNoteDuDiapason, creerNoteDeLaCorde, creerBattements
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE, YOUNG, BONUS } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("V5 : le son et la salle", () => {
  it("un son de 440 Hz à 340 m/s : une longueur d'onde de 0,773 m", () => {
    expect(CELERITE).toBe(340);
    expect(FREQUENCE).toBe(440);
    expect(LAMBDA).toBeCloseTo(0.773, 3);
    expect(EXPRESSION_DE_LAMBDA).toBe("(340_(m/s))/(440_Hz)");
  });
  it("la salle du scénario : 2 m entre les haut-parleurs, 4 m jusqu'au rail, un rail de 6 m", () => {
    expect(ECART_DES_HAUT_PARLEURS).toBe(2);
    expect(DISTANCE_DU_RAIL).toBe(4);
    expect(DEMI_RAIL).toBe(300);
  });
  it("le micro se place de 2 cm en 2 cm, sans sortir du rail", () => {
    expect(placeSurLeRail(81.3)).toBe(82);
    expect(placeSurLeRail(-0.4)).toBe(-0);
    expect(placeSurLeRail(999)).toBe(DEMI_RAIL);
    expect(placeSurLeRail(-999)).toBe(-DEMI_RAIL);
    expect(DEMI_RAIL % PAS_DU_MICRO).toBe(0);
  });
  it("au milieu, les deux trajets sont égaux : 4,123 m", () => {
    expect(trajetsDuMicro(0)).toEqual({ premier: 4.123, second: 4.123 });
    expect(differenceDuMicro(0)).toBe(0);
  });
  it("au milieu : 1 pour un haut-parleur seul, 2 pour les deux", () => {
    expect(niveauDuMicro(0, [true, false])).toBeCloseTo(1, 9);
    expect(niveauDuMicro(0, [false, true])).toBeCloseTo(1, 9);
    expect(niveauDuMicro(0)).toBeCloseTo(2, 9);
  });
});

describe("V5 : les quatre endroits à relever", () => {
  it("le premier calme, vers 0,39 m de différence : à 82 cm du milieu, il est « juste »", () => {
    expect(differenceDuMicro(82)).toBeCloseTo(0.39, 2);
    expect(jugerLEndroit(82)).toEqual({ numero: 1, sorte: "calme", justesse: "juste" });
    expect(niveauDuMicro(82)).toBeLessThan(0.15);
  });
  it("les quatre endroits du livre sont justes : fort, calme, fort, calme", () => {
    const jugements = PLACES_DU_LIVRE.map((place) => jugerLEndroit(place));
    expect(jugements.map((j) => j.numero)).toEqual(NUMEROS_A_TROUVER);
    expect(jugements.map((j) => j.sorte)).toEqual(["fort", "calme", "fort", "calme"]);
    for (const jugement of jugements) { expect(jugement.justesse).toBe("juste"); }
  });
  it("leurs différences sont celles des textes : 0 ; 0,39 ; 0,77 ; 1,16 m", () => {
    const differences = PLACES_DU_LIVRE.map((place) => Math.round(differenceDuMicro(place) * 100) / 100);
    expect(differences).toEqual([0, 0.39, 0.77, 1.16]);
  });
  it("les quatre endroits tiennent sur le rail, des deux côtés du milieu", () => {
    for (const place of PLACES_DU_LIVRE) {
      expect(place).toBeLessThanOrEqual(DEMI_RAIL);
      // De l'autre côté du milieu, le jugement est le même.
      expect(jugerLEndroit(-place)).toEqual(jugerLEndroit(place));
    }
  });
  it("chaque endroit juste peut être atteint au pas du micro : la zone « juste » fait plus de 2 cm de large", () => {
    for (const numero of NUMEROS_A_TROUVER) {
      // On compte les places du rail (côté droit) jugées « juste » pour ce numéro.
      let nombre = 0;
      for (let place = 0; place <= DEMI_RAIL; place += PAS_DU_MICRO) {
        const jugement = jugerLEndroit(place);
        if (jugement.numero === numero && jugement.justesse === "juste") { nombre += 1; }
      }
      expect(nombre).toBeGreaterThanOrEqual(2);
    }
  });
  it("entre deux endroits, le jeu dit « presque », puis « non »", () => {
    expect(TOLERANCE).toBeLessThan(PRESQUE);
    expect(jugerLEndroit(40).justesse).toBe("non");          // à mi-chemin du milieu et du premier calme
    expect(jugerLEndroit(72).justesse).toBe("presque");
    for (const cle of ["juste-fort", "juste-calme", "presque-fort", "presque-calme", "non"]) { expect(CONSTATS[cle]).toBeDefined(); }
  });
  it("le rail ne contient pas d'autre endroit que ces quatre-là", () => {
    for (let place = 0; place <= DEMI_RAIL; place += PAS_DU_MICRO) {
      expect(NUMEROS_A_TROUVER).toContain(jugerLEndroit(place).numero);
    }
  });
  it("un relevé garde les deux trajets, mesurés, et leur différence, calculée", () => {
    const releve = creerReleve(82);
    expect(releve.numero).toBe(1);
    expect(releve.sorte).toBe("calme");
    expect(releve.premier.origine).toBe(ORIGINES.LUE);
    expect(releve.second.origine).toBe(ORIGINES.LUE);
    expect(releve.difference.origine).toBe(ORIGINES.CALCULEE);
    expect(releve.difference.parents).toEqual([releve.premier, releve.second]);
    expect(releve.difference.nombre).toBeCloseTo(releve.premier.nombre - releve.second.nombre, 9);
  });
});

describe("V5 : les flèches et la formule", () => {
  it("le curseur va de 0 à 1,20 m : il contient les quatre différences relevées", () => {
    expect(DIFFERENCE_MAX).toBe(120);
    for (const place of PLACES_DU_LIVRE) { expect(differenceDuMicro(place) * 100).toBeLessThanOrEqual(DIFFERENCE_MAX); }
  });
  it("aux quatre relevés du livre, les flèches sont bien alignées ou opposées", () => {
    const lambda = Math.round(LAMBDA * 1000) / 1000;
    // Les différences arrondies au centimètre, comme le curseur.
    const sommes = PLACES_DU_LIVRE.map((place) => sommeDeDeuxFleches(1, 1, Math.round(differenceDuMicro(place) * 100) / 100 / lambda));
    expect(sommes[0]).toBeGreaterThan(1.95);
    expect(sommes[1]).toBeLessThan(SOMME_PRESQUE_NULLE);
    expect(sommes[2]).toBeGreaterThan(1.95);
    expect(sommes[3]).toBeLessThan(SOMME_PRESQUE_NULLE);
  });
  it("même au bord de la tolérance, un calme noté donne une somme que l'écran dit « presque nulle »", () => {
    // Un relevé juste s'écarte au plus de 2 cm (la tolérance) plus 1 cm (les arrondis).
    const retard = (LAMBDA / 2 + TOLERANCE + 0.005) / LAMBDA;
    expect(sommeDeDeuxFleches(1, 1, retard)).toBeLessThan(SOMME_PRESQUE_NULLE);
  });
  it("les commentaires de la question citent des différences qui font bien un quart de tour et un tour", () => {
    expect(0.19 / LAMBDA).toBeCloseTo(0.25, 1);
    expect(0.77 / LAMBDA).toBeCloseTo(1, 1);
    expect(uneSeuleBonne(QUESTION_DU_DEMI_TOUR)).toBe(true);
    expect(QUESTION_DU_DEMI_TOUR.bonne).toBe("demi");
  });
  it("l'expression envoyée à Giac pour un rapport", () => {
    expect(expressionDuRapport(0.391, 0.773)).toBe("mksa((0.391_m)/(0.773_m))");
  });
  it("les rapports attendus : 0 ; 0,5 ; 1 ; 1,5, à deux centièmes près", () => {
    const lambda = Math.round(LAMBDA * 1000) / 1000;
    const rapports = PLACES_DU_LIVRE.map((place) => differenceDuMicro(place) / lambda);
    [0, 0.5, 1, 1.5].forEach((attendu, rang) => { expect(Math.abs(rapports[rang] - attendu)).toBeLessThan(0.02); });
  });
  it("la question de la note aiguë a une seule bonne réponse : les calmes se resserrent", () => {
    expect(uneSeuleBonne(QUESTION_DE_LA_NOTE_AIGUE)).toBe(true);
    expect(QUESTION_DE_LA_NOTE_AIGUE.bonne).toBe("serres");
  });
});

describe("V5 : le défi", () => {
  it("440 Hz et 444 Hz : 4 battements par seconde", () => {
    expect(battementsParSeconde(NOTE_DU_DIAPASON, NOTE_DE_DEPART)).toBe(4);
    expect(uneSeuleBonne(QUESTION_DES_BATTEMENTS)).toBe(true);
    expect(QUESTION_DES_BATTEMENTS.bonne).toBe("4");
  });
  it("la clé permet d'atteindre la note du diapason", () => {
    expect(NOTE_MIN).toBeLessThan(NOTE_DU_DIAPASON);
    expect(NOTE_MAX).toBeGreaterThan(NOTE_DE_DEPART);
  });
  it("le nombre de battements est calculé à partir des deux fréquences", () => {
    const battements = creerBattements(creerNoteDuDiapason(), creerNoteDeLaCorde(442));
    expect(battements.nombre).toBe(2);
    expect(battements.origine).toBe(ORIGINES.CALCULEE);
    expect(battements.parents.length).toBe(2);
    expect(creerBattements(creerNoteDuDiapason(), creerNoteDeLaCorde(440)).nombre).toBe(0);
  });
});

describe("V5 : les questions et les textes", () => {
  it("l'échauffement a trois questions, chacune avec sa situation et une seule bonne réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT.length).toBe(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      expect(question.situation.length).toBeGreaterThan(20);
    }
  });
  it("chaque réponse de chaque question a son commentaire", () => {
    const questions = [...QUESTIONS_D_ECHAUFFEMENT, QUESTION_DU_DEMI_TOUR, QUESTION_DE_LA_NOTE_AIGUE, QUESTION_DES_BATTEMENTS];
    for (const question of questions) {
      for (const reponse of question.reponses) { expect(reponse.commentaire.length).toBeGreaterThan(10); }
    }
  });
  it("le pari a trois réponses, chacune avec son rappel ; l'accroche et la porte en proposent trois", () => {
    expect(REPONSES_DU_PARI.length).toBe(3);
    for (const reponse of REPONSES_DU_PARI) { expect(RAPPEL_DU_PARI[reponse.id]).toBeDefined(); }
    expect(REPONSES_DE_L_ACCROCHE.length).toBe(3);
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });
});

describe("V5 : les valeurs ont une origine", () => {
  it("la célérité et les notes données sont admises", () => {
    expect(creerCelerite().origine).toBe(ORIGINES.ADMISE);
    expect(creerNote().origine).toBe(ORIGINES.ADMISE);
    expect(creerNoteDuDiapason().origine).toBe(ORIGINES.ADMISE);
  });
  it("le niveau, les trajets, la différence choisie, la somme et la corde accordée sont lus", () => {
    expect(creerNiveau(1.8749).origine).toBe(ORIGINES.LUE);
    expect(creerNiveau(1.8749).nombre).toBe(1.87);
    expect(creerTrajet(1, 4.395).origine).toBe(ORIGINES.LUE);
    expect(creerDifferenceChoisie(0.39).origine).toBe(ORIGINES.LUE);
    expect(creerSomme(0.03).origine).toBe(ORIGINES.LUE);
    expect(creerNoteDeLaCorde(444).origine).toBe(ORIGINES.LUE);
  });
  it("la différence, la longueur d'onde, le retard et les rapports sont calculés, avec leurs parents", () => {
    const difference = creerDifference(creerTrajet(1, 4.395), creerTrajet(2, 4.004));
    expect(difference.nombre).toBe(0.391);
    const lambda = creerLongueurDOnde(0.7727);
    expect(lambda.origine).toBe(ORIGINES.CALCULEE);
    expect(lambda.nombre).toBe(0.773);
    expect(lambda.parents.length).toBe(2);
    const retard = creerRetard(creerDifferenceChoisie(0.39), lambda);
    expect(retard.nombre).toBe(0.5);
    expect(retard.parents.length).toBe(2);
    const rapport = creerRapport(0.5058, difference, lambda);
    expect(rapport.nombre).toBe(0.51);
    expect(rapport.parents).toEqual([difference, lambda]);
  });
});

describe("V5 : l'histoire", () => {
  it("chaque fait a sa source et son jour de lecture", () => {
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.affirmation.length).toBeGreaterThan(10);
      expect(source.source.length).toBeGreaterThan(5);
      expect(source.consulteLe).toBe("22 novembre 2026");
    }
  });
  it("la carte de Young, la carte « vrai ou légende ? » et le bonus sont complets", () => {
    expect(YOUNG.titre).toContain("1802");
    expect(VRAI_OU_LEGENDE.length).toBe(1);
    expect(VRAI_OU_LEGENDE[0].reponse).toBe("vrai");
    expect(BONUS.suite).toContain("hyperbole");
  });
  it("deux pastilles : interférence, phase", () => {
    expect(PASTILLES.map((pastille) => pastille.terme)).toEqual(["Interférence", "Phase"]);
  });
});
