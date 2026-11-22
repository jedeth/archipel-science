/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE V3
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donneront le compteur et le calcul, chaque
  question a une seule bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { celerite, frequenceDuMode, tensionPour, fuseauxLesPlusProches } from "../../lib/corde.js";
import { filePoussee } from "../../lib/file.js";
import { RAIDEUR, MASSE } from "../v2/donnees.js";
import {
  LONGUEUR, MASSE_PAR_METRE, TENSION, TENSIONS, LONGUEUR_COURTE, RALENTI, PINCEMENT_DOUX, PINCEMENT_FORT,
  CADENCE_MIN, CADENCE_MAX, CADENCE_DE_DEPART, CADENCE_DU_DEFI, CADENCE_VOULUE, FUSEAUX_A_TROUVER,
  reglagesDeLaCorde, frequenceDeLaCorde, ventreEnMillimetres, jugerLaCadence,
  REPONSES_DE_L_ACCROCHE, QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, RAPPEL_DU_PARI,
  MESURES_A_FAIRE, mesureCorrespondante, QUESTION_DU_CARRE,
  MASSES_JUSQU_AU_MUR, HAUTEUR_DE_LA_BOSSE, DUREE_DU_GESTE, DUREE_JUSQU_AU_RETOUR, REPONSES_DU_PARI_DU_MUR, RAPPEL_DU_PARI_DU_MUR,
  CONSTATS_DES_CADENCES, COMBINAISONS, BONNE_COMBINAISON, QUESTION_DE_L_ALLER_RETOUR, QUESTION_DU_PRODUIT, expressionDuProduit,
  QUESTION_DES_QUATRE_FUSEAUX, EXPRESSION_DE_LA_TENSION, REPONSES_DE_LA_PORTE,
  CADENCE_DE_LA_TROUVAILLE, NOEUDS_A_MONTRER, VENTRES_A_MONTRER,
  creerLongueur, creerMasseParMetre, creerTension, creerFrequence, creerFuseaux, creerCadence, creerVentre,
  creerLongueurDOnde, creerCelerite, creerTensionCalculee, creerProduit
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE, MERSENNE, BONUS } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("V3 : la corde", () => {
  it("les objets du scénario : un mètre, un gramme, 10 N", () => {
    expect(LONGUEUR).toBe(1);
    expect(MASSE_PAR_METRE).toBe(0.001);
    expect(TENSION).toBe(10);
    expect(TENSIONS).toEqual([10, 20, 40]);
    expect(LONGUEUR_COURTE).toBe(LONGUEUR / 2);
  });
  it("la corde de départ fait 50 allers-retours par seconde, et une secousse y court à 100 m/s", () => {
    expect(frequenceDeLaCorde(TENSION, LONGUEUR)).toBeCloseTo(50, 9);
    expect(celerite(TENSION, MASSE_PAR_METRE)).toBeCloseTo(100, 9);
  });
  it("le ralenti rend la corde lisible : un aller-retour par seconde d'écran au départ, trois au plus", () => {
    expect(frequenceDeLaCorde(TENSION, LONGUEUR) / RALENTI).toBeCloseTo(1, 9);
    expect(CADENCE_VOULUE / RALENTI).toBeLessThanOrEqual(3);
  });
  it("pincer fort écarte la corde trois fois plus que pincer doucement", () => {
    expect(PINCEMENT_FORT).toBe(3 * PINCEMENT_DOUX);
  });
});

describe("V3 : les mesures", () => {
  it("le tableau a quatre lignes ; chacune correspond à un réglage possible", () => {
    expect(MESURES_A_FAIRE.length).toBe(4);
    for (const mesure of MESURES_A_FAIRE) {
      expect(TENSIONS).toContain(mesure.tension);
      expect([LONGUEUR, LONGUEUR_COURTE]).toContain(mesure.longueur);
      expect(mesureCorrespondante(mesure.tension, mesure.longueur)).toBe(mesure);
    }
    // Un réglage qui n'est pas dans le tableau : 40 N avec le chevalet.
    expect(mesureCorrespondante(40, LONGUEUR_COURTE)).toBeNull();
  });
  it("les cadences du tableau sont celles des textes : 50 ; 70,7 ; 100 ; 100 Hz", () => {
    const lues = MESURES_A_FAIRE.map((mesure) => creerFrequence(frequenceDeLaCorde(mesure.tension, mesure.longueur)).nombre);
    expect(lues).toEqual([50, 70.7, 100, 100]);
  });
  it("le pari a trois réponses, chacune avec son rappel ; les rappels citent les bonnes cadences", () => {
    expect(REPONSES_DU_PARI.length).toBe(3);
    for (const reponse of REPONSES_DU_PARI) { expect(RAPPEL_DU_PARI[reponse.id]).toBeDefined(); }
    expect(RAPPEL_DU_PARI.doubler).toContain("70,7");
    expect(RAPPEL_DU_PARI.quadrupler).toContain("100 Hz sous 40 N");
  });
  it("la question du carré caché a une seule bonne réponse : 4", () => {
    expect(uneSeuleBonne(QUESTION_DU_CARRE)).toBe(true);
    expect(QUESTION_DU_CARRE.bonne).toBe("4");
    expect(frequenceDeLaCorde(4 * TENSION, LONGUEUR)).toBeCloseTo(2 * frequenceDeLaCorde(TENSION, LONGUEUR), 9);
  });
});

describe("V3 : le retour de la secousse", () => {
  // La file telle qu'elle est quand l'écran s'arrête.
  const file = filePoussee({ raideur: RAIDEUR, masse: MASSE, nombre: MASSES_JUSQU_AU_MUR, dureeDuGeste: DUREE_DU_GESTE, hauteur: HAUTEUR_DE_LA_BOSSE }, DUREE_JUSQU_AU_RETOUR);
  it("à l'arrêt, la bosse est revenue À L'ENVERS : un creux aussi profond que la bosse était haute", () => {
    const creux = Math.min(...file.positions);
    const sommet = Math.max(...file.positions);
    expect(creux).toBeLessThan(-0.95 * HAUTEUR_DE_LA_BOSSE);
    expect(sommet).toBeLessThan(0.15 * HAUTEUR_DE_LA_BOSSE);
  });
  it("à l'arrêt, le creux est revenu près du départ, sans l'avoir encore atteint", () => {
    const endroit = file.positions.indexOf(Math.min(...file.positions));
    expect(endroit).toBeGreaterThan(3);
    expect(endroit).toBeLessThan(MASSES_JUSQU_AU_MUR / 3);
  });
  it("la dernière masse, celle du mur, n'a pas bougé", () => {
    expect(file.positions[MASSES_JUSQU_AU_MUR - 1]).toBe(0);
  });
  it("le pari du mur a trois réponses, chacune avec son rappel", () => {
    expect(REPONSES_DU_PARI_DU_MUR.length).toBe(3);
    for (const reponse of REPONSES_DU_PARI_DU_MUR) { expect(RAPPEL_DU_PARI_DU_MUR[reponse.id]).toBeDefined(); }
  });
});

describe("V3 : les fuseaux", () => {
  it("le curseur va de 20 à 170 Hz : il contient 50, 100 et 150, mais pas 200", () => {
    for (const nombre of FUSEAUX_A_TROUVER) {
      const cadence = nombre * frequenceDeLaCorde(TENSION, LONGUEUR);
      expect(cadence).toBeGreaterThan(CADENCE_MIN);
      expect(cadence).toBeLessThan(CADENCE_MAX);
    }
    expect(CADENCE_DU_DEFI).toBeGreaterThan(CADENCE_MAX);
    expect(CADENCE_DU_DEFI).toBe(4 * frequenceDeLaCorde(TENSION, LONGUEUR));
  });
  it("au départ, la corde ne s'emballe pas", () => {
    expect(jugerLaCadence(CADENCE_DE_DEPART)).toBe("non");
    expect(ventreEnMillimetres(CADENCE_DE_DEPART)).toBeLessThan(2);
  });
  it("à 50, 100 et 150 Hz, la corde s'emballe : le jugement est « juste », avec un, deux, trois fuseaux", () => {
    expect(jugerLaCadence(50)).toBe("juste");
    expect(jugerLaCadence(100)).toBe("juste");
    expect(jugerLaCadence(150)).toBe("juste");
    expect(fuseauxLesPlusProches(50, reglagesDeLaCorde())).toBe(1);
    expect(fuseauxLesPlusProches(100, reglagesDeLaCorde())).toBe(2);
    expect(fuseauxLesPlusProches(150, reglagesDeLaCorde())).toBe(3);
  });
  it("à 3 Hz près, le jeu dit « presque » ; plus loin, « non »", () => {
    expect(jugerLaCadence(52)).toBe("presque");
    expect(jugerLaCadence(97)).toBe("presque");
    expect(jugerLaCadence(54)).toBe("non");
    expect(jugerLaCadence(75)).toBe("non");
    for (const jugement of ["juste", "presque", "non"]) { expect(CONSTATS_DES_CADENCES[jugement]).toBeDefined(); }
  });
  it("les ventres cités dans les textes : 25 mm avec un fuseau ; moins haut avec quatre", () => {
    expect(Math.round(ventreEnMillimetres(50))).toBe(25);                 // « le ventre monte à 25 »
    expect(ventreEnMillimetres(100)).toBeLessThan(ventreEnMillimetres(50));
    expect(ventreEnMillimetres(150)).toBeLessThan(ventreEnMillimetres(100));
    expect(ventreEnMillimetres(CADENCE_DU_DEFI)).toBeLessThan(ventreEnMillimetres(150));
    expect(ventreEnMillimetres(CADENCE_DU_DEFI)).toBeGreaterThan(4);      // quatre fuseaux encore bien visibles
  });
  it("« presque » veut bien dire que le ventre peut monter encore", () => {
    expect(ventreEnMillimetres(52)).toBeLessThan(ventreEnMillimetres(50));
    expect(ventreEnMillimetres(52)).toBeGreaterThan(ventreEnMillimetres(60));
  });
});

describe("V3 : la formule et le défi", () => {
  it("quatre combinaisons, une seule bonne ; les trois autres disent ce qu'elles donnent", () => {
    expect(COMBINAISONS.length).toBe(4);
    expect(COMBINAISONS.filter((combinaison) => combinaison.id === BONNE_COMBINAISON).length).toBe(1);
    for (const combinaison of COMBINAISONS) {
      if (combinaison.id !== BONNE_COMBINAISON) { expect(combinaison.refus.length).toBeGreaterThan(10); }
    }
  });
  it("les questions de la formule ont une seule bonne réponse, et la bonne est le bon nombre", () => {
    expect(uneSeuleBonne(QUESTION_DE_L_ALLER_RETOUR)).toBe(true);
    // Une secousse à 100 m/s fait 50 allers-retours de 2 m par seconde.
    expect(Number(QUESTION_DE_L_ALLER_RETOUR.bonne)).toBeCloseTo(celerite(TENSION, MASSE_PAR_METRE) / (2 * LONGUEUR), 9);
    expect(uneSeuleBonne(QUESTION_DU_PRODUIT)).toBe(true);
    expect(Number(QUESTION_DU_PRODUIT.bonne)).toBeCloseTo(celerite(TENSION, MASSE_PAR_METRE), 9);
  });
  it("l'expression envoyée à Giac pour le produit contient la bonne vague et la bonne cadence", () => {
    expect(expressionDuProduit(3, 150)).toBe("((2*(1_m))/3)*(150_Hz)");
    // Le produit attendu, pour chaque ligne : la célérité.
    for (const nombre of FUSEAUX_A_TROUVER) {
      expect((2 * LONGUEUR / nombre) * frequenceDuMode(nombre, LONGUEUR, TENSION, MASSE_PAR_METRE)).toBeCloseTo(100, 9);
    }
  });
  it("la question des quatre fuseaux a une seule bonne réponse : la cadence du défi", () => {
    expect(uneSeuleBonne(QUESTION_DES_QUATRE_FUSEAUX)).toBe(true);
    expect(Number(QUESTION_DES_QUATRE_FUSEAUX.bonne)).toBe(CADENCE_DU_DEFI);
  });
  it("le poids du défi vaut 90 N : jamais essayé, et il donne bien 150 Hz", () => {
    const poids = tensionPour(CADENCE_VOULUE, 1, LONGUEUR, MASSE_PAR_METRE);
    expect(poids).toBeCloseTo(90, 9);
    expect(TENSIONS).not.toContain(Math.round(poids));
    expect(frequenceDeLaCorde(poids, LONGUEUR)).toBeCloseTo(CADENCE_VOULUE, 9);
    expect(EXPRESSION_DE_LA_TENSION).toContain(CADENCE_VOULUE + "_Hz");
  });
  it("la trouvaille montre trois fuseaux : trois ventres, et des nœuds entre eux", () => {
    expect(fuseauxLesPlusProches(CADENCE_DE_LA_TROUVAILLE, reglagesDeLaCorde())).toBe(3);
    expect(VENTRES_A_MONTRER.length).toBe(3);
    expect(NOEUDS_A_MONTRER).toContain(1 / 3);
    expect(NOEUDS_A_MONTRER).toContain(2 / 3);
  });
});

describe("V3 : les questions et les textes", () => {
  it("l'échauffement a trois questions, chacune avec une seule bonne réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT.length).toBe(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      expect(question.situation.length).toBeGreaterThan(20);     // la situation physique est dite d'abord
    }
  });
  it("chaque réponse de chaque question a son commentaire", () => {
    const questions = [...QUESTIONS_D_ECHAUFFEMENT, QUESTION_DU_CARRE, QUESTION_DE_L_ALLER_RETOUR, QUESTION_DU_PRODUIT, QUESTION_DES_QUATRE_FUSEAUX];
    for (const question of questions) {
      for (const reponse of question.reponses) { expect(reponse.commentaire.length).toBeGreaterThan(10); }
    }
  });
  it("l'accroche et la porte proposent trois réponses, sans bonne ni mauvaise", () => {
    expect(REPONSES_DE_L_ACCROCHE.length).toBe(3);
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });
});

describe("V3 : les valeurs ont une origine", () => {
  it("la longueur, la masse par mètre et le poids sont admis", () => {
    expect(creerLongueur().origine).toBe(ORIGINES.ADMISE);
    expect(creerMasseParMetre().origine).toBe(ORIGINES.ADMISE);
    expect(creerTension().origine).toBe(ORIGINES.ADMISE);
    expect(creerLongueur(LONGUEUR_COURTE).nombre).toBe(0.5);
  });
  it("les cadences et les ventres sont lus ; les fuseaux sont comptés", () => {
    expect(creerFrequence(70.71).origine).toBe(ORIGINES.LUE);
    expect(creerFrequence(70.71).nombre).toBe(70.7);
    expect(creerCadence(100).origine).toBe(ORIGINES.LUE);
    expect(creerVentre(25.46).origine).toBe(ORIGINES.LUE);
    expect(creerFuseaux(2).origine).toBe(ORIGINES.COMPTEE);
    expect(creerFuseaux(1).unite).toBe("fuseau");
    expect(creerFuseaux(2).unite).toBe("fuseaux");
  });
  it("la longueur de la vague, la célérité, le produit et le poids du défi sont calculés, avec leurs parents", () => {
    const vague = creerLongueurDOnde(creerFuseaux(3));
    expect(vague.origine).toBe(ORIGINES.CALCULEE);
    expect(vague.nombre).toBeCloseTo(0.667, 3);
    expect(vague.parents.length).toBe(2);
    expect(creerCelerite(100).origine).toBe(ORIGINES.CALCULEE);
    expect(creerTensionCalculee(90).origine).toBe(ORIGINES.CALCULEE);
    const produit = creerProduit(vague, creerCadence(150), 100);
    expect(produit.origine).toBe(ORIGINES.CALCULEE);
    expect(produit.parents.length).toBe(2);
  });
});

describe("V3 : l'histoire", () => {
  it("chaque fait a sa source et son jour de lecture", () => {
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.affirmation.length).toBeGreaterThan(10);
      expect(source.source.length).toBeGreaterThan(5);
      expect(source.consulteLe).toBe("22 novembre 2026");
    }
  });
  it("la carte de Mersenne, la carte « vrai ou légende ? » et le bonus sont complets", () => {
    expect(MERSENNE.titre).toContain("1636");
    expect(VRAI_OU_LEGENDE.length).toBe(1);
    expect(VRAI_OU_LEGENDE[0].reponse).toBe("legende");
    expect(BONUS.texte).toContain("1859");
  });
  it("quatre pastilles : hertz, harmonique, nœud, onde stationnaire", () => {
    expect(PASTILLES.map((pastille) => pastille.terme)).toEqual(["Hertz", "Harmonique", "Nœud", "Onde stationnaire"]);
  });
});
