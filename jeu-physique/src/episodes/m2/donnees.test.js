/*
  TESTS DE L'ÉPISODE M2 : LES DONNÉES DU CONCEPTEUR
  =================================================
  Ces tests vérifient que les nombres choisis pour l'épisode disent bien ce que le
  scénario annonce (LIGNE-MESURE.md, section 4), et que chaque valeur porte la bonne origine.
*/
import { describe, it, expect } from "vitest";
import { ORIGINES, genealogie } from "../../lib/valeurs.js";
import { droiteParLesPoints } from "../../lib/ombres.js";
import {
  BATON, HAUTEUR, COTE_DE_LA_BASE, DEMI_BASE, OMBRE_MIN, OMBRE_MAX,
  reglerLOmbre, sautDuSoleil, ombreDeLaPyramide,
  TRAITS_DE_L_ACCROCHE, QUESTION_DU_ROBINET, QUESTION_DU_POTEAU, QUESTION_DU_TRIANGLE,
  REPONSES_DU_PARI, RAPPEL_DU_PARI, reponsesDeLaHauteur, reponsesDuDouble, BONNE_REPONSE_DU_DOUBLE,
  creerBaton, creerOmbreDuBaton, creerOmbreAuPied, creerCote, creerDemiBase, creerOmbreEntiere,
  creerHauteur, creerRapport
} from "./donnees.js";

describe("M2 : le monde", () => {
  it("la demi-base vaut 115,15 m", () => {
    expect(DEMI_BASE).toBe(115.15);
    expect(COTE_DE_LA_BASE / 2).toBe(DEMI_BASE);
  });

  it("le Soleil avance par sauts de 10 cm d'ombre, entre 0,8 m et 2,8 m", () => {
    expect(reglerLOmbre(2.37)).toBe(2.4);
    expect(reglerLOmbre(2.4000000000000004)).toBe(2.4);
    expect(reglerLOmbre(0.2)).toBe(OMBRE_MIN);
    expect(reglerLOmbre(5)).toBe(OMBRE_MAX);
  });

  it("les boutons font un saut de 20 cm d'ombre, et s'arrêtent sur un nombre pair de décimètres", () => {
    expect(sautDuSoleil(2.6, -1)).toBe(2.4);
    expect(sautDuSoleil(2.5, -1)).toBe(2.4);
    expect(sautDuSoleil(2.5, +1)).toBe(2.6);
    expect(sautDuSoleil(2.2, -1)).toBe(2);
    // Aux deux bouts de la course, le Soleil ne va pas plus loin.
    expect(sautDuSoleil(OMBRE_MAX, +1)).toBe(OMBRE_MAX);
    expect(sautDuSoleil(OMBRE_MIN, -1)).toBe(OMBRE_MIN);
  });

  it("quand l'ombre du bâton mesure 2 m, il dépasse 31,45 m d'ombre de la pyramide", () => {
    expect(ombreDeLaPyramide(2)).toBe(31.45);
  });

  it("quand l'ombre du bâton mesure 2,40 m, il en dépasse 60,77 m", () => {
    expect(ombreDeLaPyramide(2.4)).toBe(60.77);
  });

  it("l'ombre sort de la base à partir de 1,6 m d'ombre du bâton, pas avant", () => {
    expect(ombreDeLaPyramide(1.5)).toBe(0);
    expect(ombreDeLaPyramide(1.6)).toBe(2.13);
  });

  it("à chaque saut du Soleil, l'ombre entière vaut 73,3 fois celle du bâton, au centimètre", () => {
    // De 1,6 m à 2,8 m : toutes les positions où l'ombre sort de la base.
    for (let sauts = 16; sauts <= 28; sauts++) {
      const ombreDuBaton = sauts / 10;
      const entiere = ombreDeLaPyramide(ombreDuBaton) + DEMI_BASE;
      expect(entiere).toBeCloseTo((HAUTEUR / BATON) * ombreDuBaton, 6);
    }
  });
});

describe("M2 : les questions", () => {
  it("l'accroche propose trois traits : la base, la face, la hauteur", () => {
    expect(TRAITS_DE_L_ACCROCHE.map((trait) => trait.id)).toEqual(["base", "pente", "hauteur"]);
  });

  it("chaque question de l'échauffement a exactement une bonne réponse, présente dans sa liste", () => {
    for (const question of [QUESTION_DU_ROBINET, QUESTION_DU_POTEAU, QUESTION_DU_TRIANGLE]) {
      expect(question.reponses.filter((reponse) => reponse.id === question.bonne).length).toBe(1);
    }
  });

  it("le robinet verse 3 litres par minute : 24 litres en 8 minutes", () => {
    const bonne = QUESTION_DU_ROBINET.reponses.find((reponse) => reponse.id === QUESTION_DU_ROBINET.bonne);
    expect(bonne.litres).toBe((6 / 2) * 8);
    expect(15 / 5).toBe(6 / 2);
  });

  it("le poteau de 2 m a une ombre de 3 m : deux fois celle du bâton de 1 m", () => {
    const bonne = QUESTION_DU_POTEAU.reponses.find((reponse) => reponse.id === QUESTION_DU_POTEAU.bonne);
    expect(bonne.ombre).toBe(2 * 1.5);
  });

  it("le troisième côté du triangle 6, 8 mesure 10", () => {
    expect(Math.hypot(6, 8)).toBe(Number(QUESTION_DU_TRIANGLE.bonne));
  });

  it("chaque réponse du pari a sa phrase de rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });

  it("la question de la hauteur reprend la longueur mesurée dans ses trois réponses", () => {
    const reponses = reponsesDeLaHauteur("31,45 m");
    expect(reponses.map((reponse) => reponse.id)).toEqual(["moins", "egal", "plus"]);
    expect(reponses[1].texte).toBe("31,45 m");
  });

  it("la question finale a sa bonne réponse dans la liste", () => {
    const reponses = reponsesDuDouble("73,30 m", "146,60 m");
    expect(reponses.filter((reponse) => reponse.id === BONNE_REPONSE_DU_DOUBLE).length).toBe(1);
  });
});

describe("M2 : les valeurs et leur origine", () => {
  it("le bâton est admis, les ombres et le côté sont lus", () => {
    expect(creerBaton().origine).toBe(ORIGINES.ADMISE);
    expect(creerOmbreDuBaton(2).origine).toBe(ORIGINES.LUE);
    expect(creerOmbreAuPied(2).origine).toBe(ORIGINES.LUE);
    expect(creerCote().origine).toBe(ORIGINES.LUE);
  });

  it("première méthode : 31,45 + 115,15 = 146,60 m, la hauteur de la pyramide", () => {
    const baton = creerBaton();
    const ombreDuBaton = creerOmbreDuBaton(2);
    const auPied = creerOmbreAuPied(2);
    const demiBase = creerDemiBase(creerCote());
    const entiere = creerOmbreEntiere(auPied, demiBase);
    const hauteur = creerHauteur(entiere, baton, ombreDuBaton);
    expect(auPied.nombre).toBe(31.45);
    expect(demiBase.nombre).toBe(115.15);
    expect(entiere.nombre).toBe(146.6);
    expect(hauteur.nombre).toBe(HAUTEUR);
    expect(hauteur.origine).toBe(ORIGINES.CALCULEE);
    // Sa généalogie remonte à trois lectures (les deux ombres, le côté) et une valeur admise (le bâton).
    const sources = genealogie(hauteur).filter((valeur) => valeur.origine !== ORIGINES.CALCULEE).map((valeur) => valeur.origine).sort();
    expect(sources).toEqual([ORIGINES.ADMISE, ORIGINES.LUE, ORIGINES.LUE, ORIGINES.LUE]);
  });

  it("seconde méthode : à trois heures différentes, le rapport des ombres est le même, 73,3", () => {
    const demiBase = creerDemiBase(creerCote());
    for (const longueur of [1.6, 2.4, 2.8]) {
      const ombreDuBaton = creerOmbreDuBaton(longueur);
      const entiere = creerOmbreEntiere(creerOmbreAuPied(longueur), demiBase);
      const rapport = creerRapport(entiere, ombreDuBaton);
      expect(rapport.nombre).toBeCloseTo(HAUTEUR / BATON, 6);
      expect(rapport.origine).toBe(ORIGINES.CALCULEE);
    }
  });

  it("sur le graphique : depuis le pied, la droite manque zéro de 115,15 m ; depuis le milieu, elle y passe", () => {
    const longueurs = [1.8, 2.2, 2.6];
    const depuisLePied = droiteParLesPoints(longueurs.map((x) => ({ x: x, y: ombreDeLaPyramide(x) })));
    const depuisLeMilieu = droiteParLesPoints(longueurs.map((x) => ({ x: x, y: ombreDeLaPyramide(x) + DEMI_BASE })));
    expect(depuisLePied.ordonnee).toBeCloseTo(-DEMI_BASE, 6);
    expect(depuisLeMilieu.ordonnee).toBeCloseTo(0, 6);
    expect(depuisLeMilieu.pente).toBeCloseTo(HAUTEUR / BATON, 6);
  });
});
