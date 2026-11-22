/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE V2
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donnera le chronomètre, chaque question a une
  seule bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { chronometrer, celerite, dureeDUnIntervalle } from "../../lib/file.js";
import {
  MASSE, RAIDEUR, ECART, RAIDEUR_FORTE, MASSE_LEGERE, NOMBRE_DE_MASSES, NOMBRE_DE_MASSES_A_LA_MAIN, MASSES_VISIBLES,
  DUREE_DU_GESTE, HAUTEUR_DOUCE, HAUTEUR_FORTE, REPERES, REPERES_DU_DEFI, intervallesEntre, distanceEntre, tempsDuChronometre,
  QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, RAPPEL_DU_PARI, MESURES_A_FAIRE, mesureCorrespondante, QUESTION_DU_CARRE,
  INSTANT_DE_L_ARRET, bosseALArret, forceEnMillinewtons, phraseDeLaMasse, MASSES_A_TOUCHER, POINTS_PAR_MILLINEWTON, QUESTIONS_DES_FLECHES,
  COMBINAISONS, BONNE_COMBINAISON, EXPRESSION_D_UN_INTERVALLE, EXPRESSION_DE_LA_DUREE_DU_DEFI, QUESTION_DU_RESSORT, REPONSES_DE_LA_PORTE,
  creerMasse, creerRaideur, creerEcart, creerDistance, creerDuree, creerVitesse, creerVitesseParFormule, creerDureeDUnIntervalle, creerDureePrevue
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE, BERNOULLI, BONUS } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}
// Ce que le chronomètre de l'épisode lira pour une file et une poussée données.
function dureeLue(raideur, masse, hauteur, reperes = REPERES) {
  const mesure = chronometrer({ raideur: raideur, masse: masse, nombre: NOMBRE_DE_MASSES, dureeDuGeste: DUREE_DU_GESTE, hauteur: hauteur, reperes: reperes });
  return creerDuree(mesure.duree);
}

describe("V2 : la file", () => {
  it("les objets du scénario : 100 g, 4 N/m, 2 cm entre deux masses", () => {
    expect(MASSE).toBe(0.1);
    expect(RAIDEUR).toBe(4);
    expect(ECART).toBe(2);
    expect(RAIDEUR_FORTE).toBe(4 * RAIDEUR);            // « quatre fois plus raides »
    expect(MASSE_LEGERE).toBe(MASSE / 4);               // « quatre fois plus légères »
    expect(HAUTEUR_FORTE).toBe(2 * HAUTEUR_DOUCE);      // « deux fois plus fort »
  });
  it("les repères : dix intervalles, 20 cm ; ceux du défi : trente intervalles, 60 cm", () => {
    expect(intervallesEntre(REPERES)).toBe(10);
    expect(distanceEntre(REPERES)).toBe(20);
    expect(intervallesEntre(REPERES_DU_DEFI)).toBe(30);
    expect(distanceEntre(REPERES_DU_DEFI)).toBe(60);
  });
  it("tous les repères sont dans la partie visible de la file, qui est plus courte que la file calculée", () => {
    for (const repere of [...REPERES, ...REPERES_DU_DEFI]) { expect(repere).toBeLessThan(MASSES_VISIBLES - 1); }
    expect(MASSES_VISIBLES).toBeLessThan(NOMBRE_DE_MASSES);
    expect(NOMBRE_DE_MASSES_A_LA_MAIN).toBeGreaterThan(NOMBRE_DE_MASSES);
  });
  it("rien ne revient du bout avant la fin de la mesure la plus longue (celle du défi)", () => {
    // La bosse part vers t = 1 s ; son retour au second repère demande un aller jusqu'au mur
    // et un retour : (59 + 59 − 32) intervalles.
    const retourAuRepere = DUREE_DU_GESTE / 2 + (2 * (NOMBRE_DE_MASSES - 1) - REPERES_DU_DEFI[1]) * dureeDUnIntervalle(RAIDEUR, MASSE);
    const mesure = chronometrer({ raideur: RAIDEUR, masse: MASSE, nombre: NOMBRE_DE_MASSES, dureeDuGeste: DUREE_DU_GESTE, hauteur: 1, reperes: REPERES_DU_DEFI });
    expect(mesure.arrivee + 1).toBeLessThan(retourAuRepere - DUREE_DU_GESTE);
  });
});

describe("V2 : le chronomètre", () => {
  it("à zéro avant le premier repère, il court ensuite, et s'arrête au second", () => {
    expect(tempsDuChronometre({ temps: 1.2, sommets: {} }, REPERES)).toBe(0);
    expect(tempsDuChronometre({ temps: 2.5, sommets: { 5: 1.8 } }, REPERES)).toBeCloseTo(0.7, 10);
    expect(tempsDuChronometre({ temps: 4, sommets: { 5: 1.8, 15: 3.38 } }, REPERES)).toBeCloseTo(1.58, 10);
  });
});

describe("V2 : les nombres cités dans les textes", () => {
  it("poussée douce ou forte : 1,58 s, soit 12,7 cm/s", () => {
    const douce = dureeLue(RAIDEUR, MASSE, HAUTEUR_DOUCE);
    const forte = dureeLue(RAIDEUR, MASSE, HAUTEUR_FORTE);
    expect(douce.nombre).toBe(1.58);
    expect(forte.nombre).toBe(1.58);
    expect(creerVitesse(creerDistance(), douce).nombre).toBe(12.7);
  });
  it("16 N/m : 0,80 s et 25 cm/s ; 25 g : pareil ; les deux : 0,40 s et 50 cm/s", () => {
    const raide = dureeLue(RAIDEUR_FORTE, MASSE, HAUTEUR_DOUCE);
    const legere = dureeLue(RAIDEUR, MASSE_LEGERE, HAUTEUR_DOUCE);
    const lesDeux = dureeLue(RAIDEUR_FORTE, MASSE_LEGERE, HAUTEUR_DOUCE);
    expect(raide.nombre).toBe(0.8);
    expect(legere.nombre).toBe(0.8);
    expect(lesDeux.nombre).toBe(0.4);
    expect(creerVitesse(creerDistance(), raide).nombre).toBe(25);
    expect(creerVitesse(creerDistance(), lesDeux).nombre).toBe(50);
  });
  it("la formule : 12,65 cm/s ; un intervalle en 0,158 s ; 0,993 ÷ 2π = 0,158", () => {
    expect(creerVitesseParFormule(celerite(ECART, RAIDEUR, MASSE)).nombre).toBe(12.65);
    expect(creerDureeDUnIntervalle(dureeDUnIntervalle(RAIDEUR, MASSE)).nombre).toBe(0.158);
    expect(0.993 / (2 * Math.PI)).toBeCloseTo(0.158, 3);
  });
  it("le défi : 4,74 s prévues, 4,80 s lues", () => {
    expect(creerDureePrevue(distanceEntre(REPERES_DU_DEFI) / celerite(ECART, RAIDEUR, MASSE)).nombre).toBe(4.74);
    expect(dureeLue(RAIDEUR, MASSE, HAUTEUR_DOUCE, REPERES_DU_DEFI).nombre).toBe(4.8);
  });
  it("le commentaire du défi : 8 N/m multiplie la vitesse par 1,4 ; 32 N/m par 2,8", () => {
    expect(Math.sqrt(2)).toBeCloseTo(1.4, 1);
    expect(Math.sqrt(8)).toBeCloseTo(2.8, 1);
  });
});

describe("V2 : le tableau des mesures", () => {
  it("cinq lignes, et chaque réglage de l'écran en remplit une", () => {
    expect(MESURES_A_FAIRE).toHaveLength(5);
    expect(mesureCorrespondante(RAIDEUR, MASSE, HAUTEUR_DOUCE).id).toBe("douce");
    expect(mesureCorrespondante(RAIDEUR, MASSE, HAUTEUR_FORTE).id).toBe("forte");
    // Pour les autres files, la poussée ne change pas la ligne.
    for (const hauteur of [HAUTEUR_DOUCE, HAUTEUR_FORTE]) {
      expect(mesureCorrespondante(RAIDEUR_FORTE, MASSE, hauteur).id).toBe("raide");
      expect(mesureCorrespondante(RAIDEUR, MASSE_LEGERE, hauteur).id).toBe("legere");
      expect(mesureCorrespondante(RAIDEUR_FORTE, MASSE_LEGERE, hauteur).id).toBe("les-deux");
    }
  });
});

describe("V2 : la bosse à l'arrêt (étape des flèches)", () => {
  const positions = bosseALArret();
  it("la bosse est au milieu de la partie visible, et la file est au repos devant elle", () => {
    expect(positions).toHaveLength(MASSES_VISIBLES);
    expect(INSTANT_DE_L_ARRET).toBe(3);
    const sommet = positions.indexOf(Math.max(...positions));
    expect(sommet).toBeGreaterThan(8);
    expect(sommet).toBeLessThan(18);
    expect(Math.abs(positions[30])).toBeLessThan(0.001);
  });
  it("au sommet, la flèche descend ; au pied de la bosse, devant et derrière, elle monte", () => {
    const sommet = positions.indexOf(Math.max(...positions));
    expect(forceEnMillinewtons(positions, sommet)).toBeLessThan(0);
    expect(forceEnMillinewtons(positions, sommet + 6)).toBeGreaterThan(0);
    expect(forceEnMillinewtons(positions, sommet - 6)).toBeGreaterThan(0);
  });
  it("les flèches tiennent dans le dessin : moins de 50 points de long", () => {
    for (let i = 1; i < positions.length - 1; i += 1) {
      expect(Math.abs(forceEnMillinewtons(positions, i)) * POINTS_PAR_MILLINEWTON).toBeLessThan(50);
    }
  });
  it("la phrase dit si la masse est sous, sur, ou au-dessus du milieu de ses voisines", () => {
    const sommet = positions.indexOf(Math.max(...positions));
    expect(phraseDeLaMasse(positions, sommet)).toContain("vers le bas");
    expect(phraseDeLaMasse(positions, sommet + 6)).toContain("vers le haut");
    expect(phraseDeLaMasse(positions, 30)).toContain("presque nulle");
    expect(MASSES_A_TOUCHER).toBe(3);
  });
});

describe("V2 : les questions", () => {
  it("trois questions d'échauffement, chacune avec sa situation, une seule bonne réponse et des commentaires", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT).toHaveLength(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      expect(question.situation.length).toBeGreaterThan(20);
      for (const reponse of question.reponses) { expect(reponse.commentaire.length).toBeGreaterThan(20); }
    }
  });
  it("les questions des scènes ont une seule bonne réponse", () => {
    expect(uneSeuleBonne(QUESTION_DU_CARRE)).toBe(true);
    expect(uneSeuleBonne(QUESTION_DU_RESSORT)).toBe(true);
    expect(QUESTIONS_DES_FLECHES).toHaveLength(3);
    for (const question of QUESTIONS_DES_FLECHES) { expect(uneSeuleBonne(question)).toBe(true); }
  });
  it("chaque pari a son rappel ; la porte propose trois réponses", () => {
    for (const reponse of REPONSES_DU_PARI) { expect(RAPPEL_DU_PARI[reponse.id]).toBeTruthy(); }
    expect(REPONSES_DE_LA_PORTE).toHaveLength(3);
  });
  it("une seule des quatre combinaisons est la bonne ; les autres disent pourquoi Giac les refuse", () => {
    expect(COMBINAISONS).toHaveLength(4);
    expect(COMBINAISONS.filter((c) => c.id === BONNE_COMBINAISON)).toHaveLength(1);
    for (const combinaison of COMBINAISONS) {
      if (combinaison.id !== BONNE_COMBINAISON) { expect(combinaison.refus.length).toBeGreaterThan(10); }
      // Les valeurs envoyées à Giac sont bien celles de la file.
      expect(combinaison.giac).toContain("4_(N/m)");
      expect(combinaison.giac).toContain("100_g");
    }
    expect(EXPRESSION_D_UN_INTERVALLE).toBe("sqrt((100_g)/(4_(N/m)))");
    expect(EXPRESSION_DE_LA_DUREE_DU_DEFI).toContain("60_cm");
  });
});

describe("V2 : l'origine des valeurs", () => {
  it("les objets du jeu sont admis, la distance est comptée, la durée est lue", () => {
    expect(creerMasse().origine).toBe(ORIGINES.ADMISE);
    expect(creerMasse().nombre).toBe(100);
    expect(creerMasse(MASSE_LEGERE).nombre).toBe(25);
    expect(creerRaideur().origine).toBe(ORIGINES.ADMISE);
    expect(creerRaideur(RAIDEUR_FORTE).nombre).toBe(16);
    expect(creerEcart().origine).toBe(ORIGINES.ADMISE);
    expect(creerDistance().origine).toBe(ORIGINES.COMPTEE);
    expect(creerDistance().nombre).toBe(20);
    expect(creerDistance(REPERES_DU_DEFI).nombre).toBe(60);
    expect(creerDuree(1.5806).origine).toBe(ORIGINES.LUE);
  });
  it("les vitesses et les durées tirées de la formule sont calculées, et disent à partir de quoi", () => {
    const calculees = [
      creerVitesse(creerDistance(), creerDuree(1.58)), creerVitesseParFormule(12.649),
      creerDureeDUnIntervalle(0.1581), creerDureePrevue(4.743)
    ];
    for (const valeur of calculees) {
      expect(valeur.origine).toBe(ORIGINES.CALCULEE);
      expect(valeur.parents.length).toBeGreaterThan(0);
      expect(valeur.operation).toBeTruthy();
    }
  });
});

describe("V2 : l'histoire", () => {
  it("chaque fait a sa source et sa date de lecture", () => {
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.affirmation).toBeTruthy();
      expect(source.source).toBeTruthy();
      expect(source.consulteLe).toBe("22 novembre 2026");
    }
  });
  it("la carte « vrai ou légende ? » : Lagrange avait bien vingt-trois ans en 1759", () => {
    expect(VRAI_OU_LEGENDE[0].reponse).toBe("vrai");
    expect(1759 - 1736).toBe(23);                // né en janvier 1736
    expect(VRAI_OU_LEGENDE[0].explication.length).toBeGreaterThan(40);
  });
  it("les pastilles, la carte de Bernoulli et le bonus sont remplis", () => {
    expect(PASTILLES.map((p) => p.terme)).toEqual(["Onde", "Célérité"]);
    expect(BERNOULLI.titre).toContain("1727");
    expect(BONUS.texte).toContain("12 mètres par seconde");
    expect(BONUS.suite).toBeTruthy();
  });
});
