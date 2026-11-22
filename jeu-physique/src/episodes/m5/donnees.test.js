/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE M5
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donne le calcul, chaque question a une seule
  bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { corde, rayonPourUnTour, hauteurAuDessusDesYeux, angleDeVisee, enBaseSoixante } from "../../lib/cordes.js";
import {
  RAYON, PAS_DE_LA_TABLE, LUNE_SELON_HIPPARQUE, LUNE_AUJOURD_HUI,
  QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, RAPPEL_DU_PARI, ANGLES_A_RELEVER,
  RAYONS_A_COMPARER, ANGLE_DE_DEPART, ANGLE_MIN, ANGLE_MAX, QUESTION_DU_RAPPORT,
  LIGNES_A_RECALCULER, GESTE_POUR_ISOLER_H,
  ARBRE, VISEE_MIN, VISEE_MAX, VISEE_DE_DEPART, VISEE_JUSTE, QUESTION_DES_YEUX, EXEMPLE_CHEZ_SOI, ECART_POUR_UN_DEGRE,
  REPONSES_DE_LA_PORTE,
  creerRayon, creerAngle, creerCorde, creerDemiCorde, creerDistanceAuCentre, creerRapport,
  creerDistanceDeLArbre, creerAngleDeVisee, creerHauteurDesYeux, creerHauteurVisee, creerHauteurEntiere
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, BONUS, SOURCES, SOURCES_DE_LA_CARTE } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("M5 : le cercle d'Hipparque", () => {
  it("le rayon est celui d'un cercle dont le tour compte 21 600 minutes, arrondi", () => {
    expect(RAYON).toBe(Math.round(rayonPourUnTour(360 * 60)));
  });

  it("le pas de la table est un quarante-huitième de tour", () => {
    expect(PAS_DE_LA_TABLE).toBe(360 / 48);
  });

  it("la Lune d'aujourd'hui est juste en dessous de ce qu'Hipparque trouvait", () => {
    expect(LUNE_SELON_HIPPARQUE.min).toBeLessThan(LUNE_SELON_HIPPARQUE.max);
    expect(LUNE_AUJOURD_HUI).toBeLessThan(LUNE_SELON_HIPPARQUE.min);
  });
});

describe("M5 : l'échauffement et le pari", () => {
  it("trois questions, chacune avec une seule bonne réponse et un commentaire par réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT.length).toBe(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      for (const reponse of question.reponses) {
        expect(reponse.commentaire.length).toBeGreaterThan(10);
      }
    }
  });

  it("les bonnes réponses sont justes : le tour de la roue, la corde de 60°, le triangle 3, 4, 5", () => {
    // 2 × π × 3 = 18,85 à un centième près.
    expect((2 * Math.PI * 3).toFixed(2).replace(".", ",")).toBe(QUESTIONS_D_ECHAUFFEMENT[0].bonne);
    expect(corde(60, 1)).toBeCloseTo(1, 12);                      // aussi longue que le rayon
    expect(QUESTIONS_D_ECHAUFFEMENT[1].bonne).toBe("egale");
    expect(String(Math.hypot(3, 4))).toBe(QUESTIONS_D_ECHAUFFEMENT[2].bonne);
  });

  it("chaque réponse du pari a sa phrase de rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });

  it("le rappel du pari cite les nombres du calcul : 5954,8 et 6876", () => {
    expect(RAPPEL_DU_PARI.double).toContain(corde(120, RAYON).toFixed(1).replace(".", ","));
    expect(RAPPEL_DU_PARI.double).toContain(String(Math.round(2 * corde(60, RAYON))));
  });
});

describe("M5 : la table", () => {
  it("les angles à relever sont des lignes de la table, et chacun est le double du précédent", () => {
    for (const angle of ANGLES_A_RELEVER) {
      expect(Number.isInteger(angle / PAS_DE_LA_TABLE)).toBe(true);
    }
    expect(ANGLES_A_RELEVER[1]).toBe(2 * ANGLES_A_RELEVER[0]);
    expect(ANGLES_A_RELEVER[2]).toBe(2 * ANGLES_A_RELEVER[1]);
  });

  it("à chaque doublement, la corde fait moins que doubler", () => {
    expect(corde(ANGLES_A_RELEVER[1], RAYON)).toBeLessThan(2 * corde(ANGLES_A_RELEVER[0], RAYON));
    expect(corde(ANGLES_A_RELEVER[2], RAYON)).toBeLessThan(2 * corde(ANGLES_A_RELEVER[1], RAYON));
  });

  it("les valeurs de la table ont une origine : rayon admis, angle lu, corde calculée", () => {
    const rayon = creerRayon();
    const angle = creerAngle(60);
    const laCorde = creerCorde(angle, rayon);
    expect(rayon.origine).toBe(ORIGINES.ADMISE);
    expect(angle.origine).toBe(ORIGINES.LUE);
    expect(laCorde.origine).toBe(ORIGINES.CALCULEE);
    expect(laCorde.nombre).toBeCloseTo(RAYON, 9);
    expect(laCorde.parents).toEqual([angle, rayon]);
    // 7,5° s'écrit avec un chiffre après la virgule ; 60° sans.
    expect(creerAngle(7.5).decimales).toBe(1);
    expect(angle.decimales).toBe(0);
  });
});

describe("M5 : la demi-corde", () => {
  it("deux cercles à comparer : celui d'Hipparque, et un autre", () => {
    expect(RAYONS_A_COMPARER[0]).toBe(RAYON);
    expect(RAYONS_A_COMPARER.length).toBe(2);
    expect(RAYONS_A_COMPARER[1]).not.toBe(RAYON);
  });

  it("l'angle de départ est entre les bornes, et les bornes sont des lignes de la table", () => {
    expect(ANGLE_DE_DEPART).toBeGreaterThan(ANGLE_MIN);
    expect(ANGLE_DE_DEPART).toBeLessThan(ANGLE_MAX);
    for (const angle of [ANGLE_MIN, ANGLE_DE_DEPART, ANGLE_MAX]) {
      expect(Number.isInteger(angle / PAS_DE_LA_TABLE)).toBe(true);
    }
  });

  it("le rapport demi-corde ÷ rayon est le même dans les deux cercles", () => {
    const angle = creerAngle(ANGLE_DE_DEPART);
    const rapports = RAYONS_A_COMPARER.map((nombre) => {
      const rayon = creerRayon(nombre);
      return creerRapport("r", "rapport", creerDemiCorde(angle, rayon), rayon).nombre;
    });
    expect(rapports[0]).toBeCloseTo(rapports[1], 12);
    expect(uneSeuleBonne(QUESTION_DU_RAPPORT)).toBe(true);
  });

  it("la demi-corde, la distance au centre et le rayon forment un triangle à angle droit", () => {
    const rayon = creerRayon(60);
    const angle = creerAngle(75);
    const m = creerDemiCorde(angle, rayon).nombre;
    const p = creerDistanceAuCentre(angle, rayon).nombre;
    expect(m * m + p * p).toBeCloseTo(60 * 60, 9);
  });
});

describe("M5 : la formule", () => {
  it("les lignes à recalculer sont des lignes de la table", () => {
    for (const angle of LIGNES_A_RECALCULER) {
      expect(Number.isInteger(angle / PAS_DE_LA_TABLE)).toBe(true);
    }
  });

  it("le geste propose trois choix, dont un seul bon, vérifié par Giac, et mène à h = d × tan(α)", () => {
    const etape = GESTE_POUR_ISOLER_H[0];
    expect(etape.gestes.length).toBe(3);
    const bons = etape.gestes.filter((geste) => geste.bon);
    expect(bons.length).toBe(1);
    expect(bons[0].verifications.length).toBeGreaterThan(0);
    expect(etape.latex).toBe("h = d \\times \\tan(\\alpha)");
  });
});

describe("M5 : le défi", () => {
  it("l'arbre du scénario : à 20 m, vu sous 35°, 14,0 m au-dessus des yeux", () => {
    expect(ARBRE.distance).toBe(20);
    expect(VISEE_JUSTE).toBe(35);
    expect(hauteurAuDessusDesYeux(ARBRE.distance, VISEE_JUSTE)).toBeCloseTo(ARBRE.cime, 1);
    // L'angle exact de la cime est à moins d'un demi-degré de 35° : l'arrondi au degré est juste.
    expect(Math.abs(angleDeVisee(ARBRE.distance, ARBRE.cime) - VISEE_JUSTE)).toBeLessThan(0.5);
  });

  it("l'angle juste est entre les bornes du viseur, et n'est pas l'angle de départ", () => {
    expect(VISEE_JUSTE).toBeGreaterThan(VISEE_MIN);
    expect(VISEE_JUSTE).toBeLessThan(VISEE_MAX);
    expect(VISEE_DE_DEPART).not.toBe(VISEE_JUSTE);
  });

  it("un degré d'erreur change la hauteur de 0,53 m", () => {
    expect(ECART_POUR_UN_DEGRE).toBeCloseTo(0.53, 2);
  });

  it("l'exemple « chez soi » : 30 m, 40°, yeux à 1,60 m, soit 26,77 m", () => {
    const hauteur = hauteurAuDessusDesYeux(EXEMPLE_CHEZ_SOI.distance, EXEMPLE_CHEZ_SOI.angle) + EXEMPLE_CHEZ_SOI.yeux;
    expect(hauteur).toBeCloseTo(26.77, 2);
  });

  it("la question des yeux a une seule bonne réponse", () => {
    expect(uneSeuleBonne(QUESTION_DES_YEUX)).toBe(true);
  });

  it("les valeurs du défi ont une origine, qui change quand c'est le joueur qui les tape", () => {
    const distance = creerDistanceDeLArbre(20);
    const angle = creerAngleDeVisee(35);
    const yeux = creerHauteurDesYeux(1.5);
    expect(distance.origine).toBe(ORIGINES.ADMISE);
    expect(angle.origine).toBe(ORIGINES.LUE);
    expect(yeux.origine).toBe(ORIGINES.ADMISE);
    expect(creerDistanceDeLArbre(30, true).origine).toBe(ORIGINES.LUE);
    expect(creerHauteurDesYeux(1.6, true).origine).toBe(ORIGINES.LUE);
    const visee = creerHauteurVisee(14.0042, distance, angle);
    const entiere = creerHauteurEntiere(visee, yeux);
    expect(visee.origine).toBe(ORIGINES.CALCULEE);
    expect(entiere.nombre).toBeCloseTo(15.5042, 4);
    expect(entiere.parents).toEqual([visee, yeux]);
  });
});

describe("M5 : la fin de l'épisode", () => {
  it("la porte propose trois paris", () => {
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });

  it("les pastilles nomment la trigonométrie, le sinus, le cosinus et la tangente", () => {
    const termes = PASTILLES.map((pastille) => pastille.terme).join(" ");
    for (const mot of ["Trigonométrie", "Sinus", "Cosinus", "tangente"]) {
      expect(termes).toContain(mot);
    }
  });

  it("le bonus cite les chiffres que donne le calcul : 60 × √2 = 84 ; 51 ; 10", () => {
    expect(BONUS.texte).toContain(enBaseSoixante(60 * Math.sqrt(2)).join(" ; "));
  });

  it("chaque carte « vrai ou légende ? » a un verdict, et chaque source dit quand elle a été lue", () => {
    for (const carte of VRAI_OU_LEGENDE) {
      expect(["vrai", "legende"]).toContain(carte.reponse);
      expect(carte.verdict.length).toBeGreaterThan(5);
    }
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.consulteLe).toMatch(/novembre 2026$/);
      expect(source.source.length).toBeGreaterThan(10);
    }
  });
});
