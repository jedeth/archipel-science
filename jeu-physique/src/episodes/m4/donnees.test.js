/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE M4
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donne le calcul, chaque question a une seule
  bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import {
  natureDeLaTache, hautDeLaTache, hauteurDeLaCourbe, distanceALaPunaise, distanceALaDroite, distanceDeLaPunaise, rayonRenvoye
} from "../../lib/coniques.js";
import {
  DEMI_OUVERTURE, INCLINAISON_LIMITE, INCLINAISON_MAX, DISTANCES, DISTANCE_DE_DEPART,
  QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, RAPPEL_DU_PARI, QUESTION_DE_LA_LIMITE,
  PUNAISE, DEMI_LARGEUR, HAUT_DE_LA_REGLE, BORD_ATTEINT, ABSCISSES_RELEVEES, QUESTION_DE_L_ALIGNEMENT,
  PRISE_DE_LA_COURBE, ENDROITS_A_ESSAYER, ECART_ENTRE_ENDROITS, QUESTION_DES_DEUX_DISTANCES,
  FORMULES_PROPOSEES, BONNE_FORMULE, GESTES_POUR_ISOLER_X, GESTE_POUR_ISOLER_F,
  REFLECTEUR, ANTENNE, AMPOULE_MIN, AMPOULE_MAX, PAS_DE_L_AMPOULE, AMPOULE_DE_DEPART, RAYONS_DESSINES, QUESTION_DE_LA_LARGEUR,
  REPONSES_DE_LA_PORTE,
  creerInclinaison, creerDistanceAuMur, creerOuverture, creerDiametreDeLaTache, creerHautDeLaTache,
  creerPlaceDeLaPunaise, creerAbscisse, creerHauteurRelevee, creerCarre,
  creerDistanceALaPunaise, creerDistanceALaDroite,
  creerPlaceDeLAmpoule, creerLargeur, creerProfondeur, creerDemiLargeur, creerPlaceCalculee
} from "./donnees.js";
import { PASTILLES, VRAI_OU_FAUX, SOURCES, SOURCES_DE_LA_CARTE } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("M4 : la lampe et le mur", () => {
  it("la tache cesse de se refermer à 90° moins l'ouverture du faisceau : 65°", () => {
    expect(INCLINAISON_LIMITE).toBe(65);
    expect(natureDeLaTache(INCLINAISON_LIMITE - 1, DEMI_OUVERTURE)).toBe("fermee");
    expect(natureDeLaTache(INCLINAISON_LIMITE, DEMI_OUVERTURE)).toBe("limite");
    expect(natureDeLaTache(INCLINAISON_LIMITE + 1, DEMI_OUVERTURE)).toBe("ouverte");
  });

  it("la lampe peut se pencher au-delà de la limite, pour voir une tache grande ouverte", () => {
    expect(INCLINAISON_MAX).toBeGreaterThan(INCLINAISON_LIMITE + 5);
    expect(INCLINAISON_MAX).toBeLessThan(90);
  });

  it("la distance de départ est l'une des distances possibles, rangées de la plus courte à la plus longue", () => {
    expect(DISTANCES).toContain(DISTANCE_DE_DEPART);
    // "slice()" recopie la liste ; "sort" la range. Si elle ne change pas, elle était déjà rangée.
    expect(DISTANCES.slice().sort((a, b) => a - b)).toEqual(DISTANCES);
  });

  it("les nombres cités dans la question de la limite sont ceux du calcul", () => {
    const texteDe = (id) => QUESTION_DE_LA_LIMITE.reponses.find((reponse) => reponse.id === id).commentaire;
    // toFixed(2) écrit le nombre avec deux décimales ; on met ensuite une virgule à la française.
    const haut = (inclinaison) => hautDeLaTache(inclinaison, DEMI_OUVERTURE, DISTANCE_DE_DEPART).toFixed(2).replace(".", ",");
    expect(texteDe("60")).toContain(haut(60) + " m");                      // 11,43 m
    expect(texteDe("65")).toContain(haut(64) + " m");                      // 57,29 m
    expect(QUESTION_DE_LA_LIMITE.bonne).toBe(String(INCLINAISON_LIMITE));
    expect(uneSeuleBonne(QUESTION_DE_LA_LIMITE)).toBe(true);
  });

  it("chaque réponse du pari a sa phrase de rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });

  it("les valeurs de la lampe ont une origine", () => {
    const inclinaison = creerInclinaison(40);
    const distance = creerDistanceAuMur(1);
    expect(inclinaison.origine).toBe(ORIGINES.LUE);
    expect(distance.origine).toBe(ORIGINES.LUE);
    expect(creerOuverture().origine).toBe(ORIGINES.ADMISE);
    const haut = creerHautDeLaTache(inclinaison, distance);
    expect(haut.origine).toBe(ORIGINES.CALCULEE);
    expect(haut.nombre).toBeCloseTo(2.1445, 3);
    expect(haut.parents.length).toBe(3);
    // À 65° et au-delà, la tache ne finit nulle part : il n'y a pas de valeur.
    expect(creerHautDeLaTache(creerInclinaison(65), distance)).toBe(null);
    expect(creerHautDeLaTache(creerInclinaison(75), distance)).toBe(null);
  });

  it("le diamètre de la tache ronde grandit avec la distance", () => {
    const pres = creerDiametreDeLaTache(creerDistanceAuMur(0.6));
    const loin = creerDiametreDeLaTache(creerDistanceAuMur(1.2));
    expect(loin.nombre).toBeCloseTo(2 * pres.nombre, 9);
    expect(creerDiametreDeLaTache(creerDistanceAuMur(1)).nombre).toBeCloseTo(0.9326, 3);
  });
});

describe("M4 : l'échauffement", () => {
  it("trois questions, chacune avec une seule bonne réponse et un commentaire par réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT.length).toBe(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      for (const reponse of question.reponses) {
        expect(reponse.commentaire.length).toBeGreaterThan(10);
      }
    }
  });

  it("les bonnes réponses sont justes : 4 × 4 = 16 ; (2 × 3)² = 4 × 3² ; 6 ÷ 1,5 = 4", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT[0].bonne).toBe(String(4 * 4));
    expect(QUESTIONS_D_ECHAUFFEMENT[1].bonne).toBe(String((6 * 6) / (3 * 3)));
    expect(QUESTIONS_D_ECHAUFFEMENT[2].bonne).toBe(String((6 / 1.5) * 1));
  });
});

describe("M4 : la courbe à la ficelle", () => {
  it("la règle va assez loin pour que les deux bords soient atteints", () => {
    expect(BORD_ATTEINT).toBeLessThan(DEMI_LARGEUR);
    expect(BORD_ATTEINT).toBeGreaterThan(DEMI_LARGEUR - 0.5);
  });

  it("la règle est assez haute : au bord, le crayon reste sous son sommet", () => {
    expect(hauteurDeLaCourbe(DEMI_LARGEUR, PUNAISE)).toBeLessThanOrEqual(HAUT_DE_LA_REGLE);
  });

  it("les points relevés tombent sur des croisements du quadrillage", () => {
    for (const x of ABSCISSES_RELEVEES) {
      expect(Number.isInteger(x)).toBe(true);
      expect(Number.isInteger(hauteurDeLaCourbe(x, PUNAISE))).toBe(true);
      expect(x).toBeLessThanOrEqual(DEMI_LARGEUR);
    }
  });

  it("avec x × x en bas, les points relevés sont alignés avec zéro : y ÷ x² est toujours le même", () => {
    const rapports = ABSCISSES_RELEVEES.map((x) => hauteurDeLaCourbe(x, PUNAISE) / (x * x));
    for (const rapport of rapports) {
      expect(rapport).toBeCloseTo(1 / (4 * PUNAISE), 12);
    }
    // Avec x en bas, ils ne le sont pas : y ÷ x change d'un point à l'autre.
    const simples = ABSCISSES_RELEVEES.map((x) => hauteurDeLaCourbe(x, PUNAISE) / x);
    expect(simples[1]).not.toBeCloseTo(simples[0], 6);
    expect(uneSeuleBonne(QUESTION_DE_L_ALIGNEMENT)).toBe(true);
  });

  it("les valeurs relevées sont lues, leur carré est calculé", () => {
    const x = creerAbscisse(2, 4);
    const y = creerHauteurRelevee(2, 4);
    const carre = creerCarre(x);
    expect(x.origine).toBe(ORIGINES.LUE);
    expect(y.origine).toBe(ORIGINES.LUE);
    expect(carre.origine).toBe(ORIGINES.CALCULEE);
    expect(carre.nombre).toBe(16);
    expect(carre.parents).toEqual([x]);
    expect(creerPlaceDeLaPunaise().origine).toBe(ORIGINES.ADMISE);
  });
});

describe("M4 : les deux distances", () => {
  it("il y a la place, sur la courbe, pour les endroits demandés", () => {
    expect((2 * DEMI_LARGEUR) / ECART_ENTRE_ENDROITS).toBeGreaterThan(2 * ENDROITS_A_ESSAYER);
  });

  it("la prise de la courbe est petite : au-dessus et en dessous restent faciles à atteindre", () => {
    expect(PRISE_DE_LA_COURBE).toBeGreaterThan(0.1);
    expect(PRISE_DE_LA_COURBE).toBeLessThan(0.5);
  });

  it("juste hors de la prise, les deux longueurs diffèrent encore à l'affichage (au centième)", () => {
    // Le cas le plus serré : tout au bord de la courbe, à peine au-dessus de la prise.
    const point = { x: DEMI_LARGEUR, y: hauteurDeLaCourbe(DEMI_LARGEUR, PUNAISE) + PRISE_DE_LA_COURBE + 0.02 };
    const ecart = Math.abs(distanceALaPunaise(point, PUNAISE) - distanceALaDroite(point, PUNAISE));
    expect(ecart).toBeGreaterThan(0.02);
  });

  it("la question a une seule bonne réponse, et les deux longueurs sont des valeurs lues", () => {
    expect(uneSeuleBonne(QUESTION_DES_DEUX_DISTANCES)).toBe(true);
    expect(creerDistanceALaPunaise(5).origine).toBe(ORIGINES.LUE);
    expect(creerDistanceALaDroite(5).decimales).toBe(2);
  });
});

describe("M4 : la formule", () => {
  it("trois formules proposées, dont la bonne", () => {
    expect(FORMULES_PROPOSEES.length).toBe(3);
    expect(FORMULES_PROPOSEES.filter((formule) => formule.id === BONNE_FORMULE).length).toBe(1);
  });

  it("sur les points relevés, seule la bonne formule redonne les hauteurs lues", () => {
    // On calcule chaque formule comme le fera Giac, mais avec les outils de JavaScript.
    const calculs = { "sans-quatre": (x, f) => (x * x) / f, juste: (x, f) => (x * x) / (4 * f), "sans-carre": (x, f) => x / (4 * f) };
    for (const formule of FORMULES_PROPOSEES) {
      const toutJuste = ABSCISSES_RELEVEES.every((x) => calculs[formule.id](x, PUNAISE) === hauteurDeLaCourbe(x, PUNAISE));
      expect(toutJuste).toBe(formule.id === BONNE_FORMULE);
    }
  });

  it("chaque étape des gestes propose trois gestes, dont un seul bon, vérifié par Giac", () => {
    for (const etape of [...GESTES_POUR_ISOLER_X, ...GESTE_POUR_ISOLER_F]) {
      expect(etape.gestes.length).toBe(3);
      const bons = etape.gestes.filter((geste) => geste.bon);
      expect(bons.length).toBe(1);
      expect(bons[0].verifications.length).toBeGreaterThan(0);
      for (const geste of etape.gestes.filter((g) => !g.bon)) {
        expect(geste.consequence.length).toBeGreaterThan(10);
      }
    }
  });

  it("les gestes mènent à x = √(4fy), puis à f = x² ÷ (4y)", () => {
    expect(GESTES_POUR_ISOLER_X[GESTES_POUR_ISOLER_X.length - 1].latex).toBe("x = \\sqrt{4fy}");
    expect(GESTE_POUR_ISOLER_F[0].latex).toBe("f = \\dfrac{x^{2}}{4y}");
    // Avec f = 1 et y = 9 : x = √36 = 6, le troisième point relevé (cité dans la scène).
    expect(Math.sqrt(4 * PUNAISE * 9)).toBe(ABSCISSES_RELEVEES[2]);
  });
});

describe("M4 : le défi", () => {
  it("le réflecteur du scénario : 20 cm de large, 5 cm de profondeur, ampoule à 5 cm", () => {
    expect(distanceDeLaPunaise(REFLECTEUR.largeur, REFLECTEUR.profondeur)).toBe(5);
  });

  it("l'antenne du scénario : 60 cm de large, 6 cm de creux, 37,5 cm", () => {
    expect(distanceDeLaPunaise(ANTENNE.largeur, ANTENNE.profondeur)).toBe(37.5);
  });

  it("le bon endroit est l'une des places possibles de l'ampoule, et pas celle du départ", () => {
    const bon = distanceDeLaPunaise(REFLECTEUR.largeur, REFLECTEUR.profondeur);
    expect(bon).toBeGreaterThan(AMPOULE_MIN);
    expect(bon).toBeLessThan(AMPOULE_MAX);
    expect(Number.isInteger((bon - AMPOULE_MIN) / PAS_DE_L_AMPOULE)).toBe(true);
    expect(AMPOULE_DE_DEPART).not.toBe(bon);
  });

  it("les rayons dessinés touchent tous le miroir, et repartent parallèles au bon endroit seulement", () => {
    const bon = distanceDeLaPunaise(REFLECTEUR.largeur, REFLECTEUR.profondeur);
    for (const x of RAYONS_DESSINES) {
      expect(Math.abs(x)).toBeLessThan(REFLECTEUR.largeur / 2);
      expect(rayonRenvoye(x, bon, bon).direction.x).toBeCloseTo(0, 12);
      expect(Math.abs(rayonRenvoye(x, bon, AMPOULE_DE_DEPART).direction.x)).toBeGreaterThan(0.05);
    }
  });

  it("la question de la largeur a une seule bonne réponse : la moitié de la largeur", () => {
    expect(uneSeuleBonne(QUESTION_DE_LA_LARGEUR)).toBe(true);
    expect(QUESTION_DE_LA_LARGEUR.bonne).toBe(String(REFLECTEUR.largeur / 2));
  });

  it("les valeurs du défi ont une origine : énoncé admis, moitié et résultat calculés", () => {
    const largeur = creerLargeur("réflecteur", 20);
    const profondeur = creerProfondeur("réflecteur", 5);
    const demi = creerDemiLargeur(largeur);
    const resultat = creerPlaceCalculee(5, demi, profondeur);
    expect(largeur.origine).toBe(ORIGINES.ADMISE);
    expect(demi.origine).toBe(ORIGINES.CALCULEE);
    expect(demi.nombre).toBe(10);
    expect(resultat.parents).toEqual([demi, profondeur]);
    expect(creerPlaceDeLAmpoule(2).origine).toBe(ORIGINES.LUE);
  });
});

describe("M4 : la fin de l'épisode", () => {
  it("la porte propose trois paris", () => {
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });

  it("les trois pastilles du scénario sont là", () => {
    expect(PASTILLES.map((pastille) => pastille.terme)).toEqual(["Parabole", "Ellipse", "Hyperbole"]);
  });

  it("chaque carte « vrai ou faux ? » a un verdict, et chaque source dit quand elle a été lue", () => {
    for (const carte of VRAI_OU_FAUX) {
      expect(["vrai", "faux"]).toContain(carte.reponse);
      expect(carte.verdict.length).toBeGreaterThan(5);
    }
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.consulteLe).toMatch(/novembre 2026$/);
      expect(source.source.length).toBeGreaterThan(10);
    }
  });
});
