/*
  TESTS DE L'ÉPISODE M1 : LES DONNÉES DU CONCEPTEUR
  =================================================
  Ces tests vérifient que les nombres choisis pour l'épisode disent bien ce que le
  scénario annonce (LIGNE-MESURE.md, section 3), et que chaque valeur porte la bonne origine.
*/
import { describe, it, expect } from "vitest";
import { ORIGINES, genealogie } from "../../lib/valeurs.js";
import { enBaseSoixante } from "../../lib/geoplan.js";
import {
  COTE_A, COTE_B, LIGNES_LISIBLES, NOMBRE_DE_LIGNES, QUESTION_DU_CARRE, QUESTION_DU_COTE,
  REPONSES_DU_PARI, RAPPEL_DU_PARI,
  creerPetitCarre, creerCadre, creerCoin, creerGrandCarre, creerSomme, creerAngle, creerCotes, creerGrandCarreSousAngle
} from "./donnees.js";

describe("M1 : la tablette", () => {
  it("porte quinze lignes, dont trois sont traduites : la 1, la 5 et la 11", () => {
    expect(NOMBRE_DE_LIGNES).toBe(15);
    expect(LIGNES_LISIBLES.map((ligne) => ligne.numero)).toEqual([1, 5, 11]);
  });

  it("sur chaque ligne traduite, la longueur que le scribe n'a pas écrite est un nombre entier", () => {
    // La longueur manquante au carré vaut diagonale² − largeur² : 120, 72 et 60.
    const longueurs = LIGNES_LISIBLES.map((ligne) => Math.sqrt(ligne.diagonale ** 2 - ligne.largeur ** 2));
    expect(longueurs).toEqual([120, 72, 60]);
  });

  it("la ligne 1 s'écrit 1 ; 59 et 2 ; 49 en base soixante", () => {
    expect(enBaseSoixante(LIGNES_LISIBLES[0].largeur)).toEqual([1, 59]);
    expect(enBaseSoixante(LIGNES_LISIBLES[0].diagonale)).toEqual([2, 49]);
  });
});

describe("M1 : les questions", () => {
  it("chaque question à choix a exactement une bonne réponse, présente dans sa liste", () => {
    for (const question of [QUESTION_DU_CARRE, QUESTION_DU_COTE]) {
      expect(question.reponses.filter((reponse) => reponse.id === question.bonne).length).toBe(1);
    }
  });

  it("la première question pose 6, 9 ou 12 carreaux", () => {
    expect(QUESTION_DU_CARRE.reponses.map((reponse) => reponse.pose)).toEqual([6, 9, 12]);
  });

  it("chaque réponse du pari a sa phrase de rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });
});

describe("M1 : les valeurs et leur origine", () => {
  it("les deux petits carrés sont comptés : 9 et 16 carreaux", () => {
    const a = creerPetitCarre("a");
    const b = creerPetitCarre("b");
    expect([a.nombre, b.nombre]).toEqual([COTE_A * COTE_A, COTE_B * COTE_B]);
    expect(a.origine).toBe(ORIGINES.COMPTEE);
    expect(b.origine).toBe(ORIGINES.COMPTEE);
  });

  it("le grand carré vaut 25, calculé à partir de deux valeurs comptées", () => {
    const cadre = creerCadre();
    const coin = creerCoin();
    const grand = creerGrandCarre(cadre, coin);
    expect(grand.nombre).toBe(25);
    expect(grand.nombre).toBe(cadre.nombre - 4 * coin.nombre);
    expect(grand.origine).toBe(ORIGINES.CALCULEE);
    // La généalogie remonte jusqu'aux valeurs de départ : ici, deux valeurs comptées.
    expect(genealogie(grand).map((valeur) => valeur.origine)).toEqual([ORIGINES.COMPTEE, ORIGINES.COMPTEE]);
  });

  it("la somme des deux petits carrés égale le grand carré : 9 + 16 = 25", () => {
    const somme = creerSomme(creerPetitCarre("a"), creerPetitCarre("b"));
    expect(somme.nombre).toBe(creerGrandCarre(creerCadre(), creerCoin()).nombre);
  });

  it("quand l'angle n'est plus droit, le grand carré est calculé à partir de l'angle lu", () => {
    const ferme = creerGrandCarreSousAngle(creerAngle(80), creerCotes());
    const ouvert = creerGrandCarreSousAngle(creerAngle(100), creerCotes());
    expect(ferme.nombre).toBeCloseTo(20.8, 1);
    expect(ouvert.nombre).toBeCloseTo(29.2, 1);
    expect(ferme.origine).toBe(ORIGINES.CALCULEE);
    // Parmi ses ancêtres : les deux côtés admis, et l'angle lu.
    expect(genealogie(ferme).map((valeur) => valeur.origine).sort()).toEqual([ORIGINES.ADMISE, ORIGINES.ADMISE, ORIGINES.LUE]);
  });
});
