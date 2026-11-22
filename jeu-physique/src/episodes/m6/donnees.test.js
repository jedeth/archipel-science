/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE M6
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donne le calcul, chaque question a une seule
  bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { corde } from "../../lib/cordes.js";
import { frequence, longueurPour, tensionPour, partDeLaForme } from "../../lib/monocorde.js";
import {
  LONGUEUR_A_VIDE, FREQUENCE_A_VIDE, VITESSE, LONGUEUR_MIN, PAS_DU_CHEVALET, REPERES, AIMANT,
  mesurerLaFrequence, placerLeChevalet, repereDe,
  QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, RAPPEL_DU_PARI, MESURES_DEMANDEES, QUESTION_DE_LA_DROITE,
  ENDROIT_PINCE, FORMES_PROPOSEES, FORMES_DEMANDEES,
  LONGUEURS_A_PREVOIR, MASSE_PAR_METRE, GESTES_POUR_ISOLER_T, NOTES_DU_DEFI, GESTES_POUR_ISOLER_L, REPONSES_DE_LA_PORTE,
  creerLongueur, creerFrequence, creerInverse, creerVitesse, creerFrequencePrevue, creerMasseParMetre, creerTension,
  creerFrequenceVoulue, creerLongueurCalculee, creerEndroitPince, creerPart
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("M6 : le monocorde", () => {
  it("la corde du scénario : 65 cm, 110 Hz, une secousse à 143 m/s", () => {
    expect(LONGUEUR_A_VIDE).toBe(65);
    expect(FREQUENCE_A_VIDE).toBe(110);
    expect(VITESSE).toBeCloseTo(143, 9);
  });

  it("la mesure de la corde entière redonne 110 Hz, celle de la moitié 220 Hz", () => {
    expect(mesurerLaFrequence(LONGUEUR_A_VIDE)).toBe(110);
    expect(mesurerLaFrequence(LONGUEUR_A_VIDE / 2)).toBe(220);
  });

  it("les mesures sont arrondies au dixième de hertz", () => {
    expect(mesurerLaFrequence(40)).toBe(178.8);                  // 178,75 arrondi
    expect(mesurerLaFrequence(20)).toBe(357.5);
  });

  it("les trois repères sont la moitié, les deux tiers et les trois quarts : octave, quinte, quarte", () => {
    const rapports = REPERES.map((repere) => mesurerLaFrequence(repere.part * LONGUEUR_A_VIDE) / FREQUENCE_A_VIDE);
    expect(rapports[0]).toBeCloseTo(2, 2);
    expect(rapports[1]).toBeCloseTo(3 / 2, 2);
    expect(rapports[2]).toBeCloseTo(4 / 3, 2);
  });

  it("le chevalet se pose sur un repère quand il en est tout près, et au demi-centimètre ailleurs", () => {
    expect(placerLeChevalet(32.2)).toBe(32.5);                                   // la moitié
    expect(placerLeChevalet(43.6)).toBeCloseTo((2 / 3) * LONGUEUR_A_VIDE, 9);    // les deux tiers
    expect(placerLeChevalet(40.2)).toBe(40);
    expect(placerLeChevalet(40.3)).toBe(40.5);
    expect(repereDe(32.5).id).toBe("moitie");
    expect(repereDe(40)).toBe(null);
  });

  it("le chevalet ne sort pas de la corde", () => {
    expect(placerLeChevalet(2)).toBe(LONGUEUR_MIN);
    expect(placerLeChevalet(90)).toBe(LONGUEUR_A_VIDE);
    expect(AIMANT).toBeGreaterThan(PAS_DU_CHEVALET);
  });
});

describe("M6 : l'échauffement et le pari", () => {
  it("trois questions, chacune avec une seule bonne réponse et un commentaire par réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT.length).toBe(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      for (const reponse of question.reponses) {
        expect(reponse.commentaire.length).toBeGreaterThan(10);
      }
    }
  });

  it("les bonnes réponses sont justes : 2 × 3 + 1 = 7 ; 1 ÷ 0,5 = 2", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT[0].bonne).toBe(String(2 * 3 + 1));
    expect(QUESTIONS_D_ECHAUFFEMENT[2].bonne).toBe(String(1 / 0.5));
  });

  it("la question de la table cite les cordes de l'épisode M5 : 2631,3 et 3041,2", () => {
    const situation = QUESTIONS_D_ECHAUFFEMENT[1].situation;
    expect(situation).toContain(corde(45, 3438).toFixed(1).replace(".", ","));
    expect(situation).toContain(corde(52.5, 3438).toFixed(1).replace(".", ","));
  });

  it("chaque réponse du pari a sa phrase de rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });
});

describe("M6 : les mesures et la droite", () => {
  it("il faut au moins quatre mesures", () => {
    expect(MESURES_DEMANDEES).toBeGreaterThanOrEqual(4);
  });

  it("la fréquence multipliée par la longueur ne change pas : les points sont alignés avec zéro", () => {
    for (const centimetres of [65, 48.75, 40, 32.5, 20]) {
      expect(frequence(centimetres / 100, VITESSE) * (centimetres / 100)).toBeCloseTo(VITESSE / 2, 9);
    }
    expect(uneSeuleBonne(QUESTION_DE_LA_DROITE)).toBe(true);
  });

  it("les valeurs des mesures ont une origine : longueur et fréquence lues, 1 ÷ L calculé", () => {
    const longueur = creerLongueur(32.5);
    const inverse = creerInverse(longueur);
    expect(longueur.origine).toBe(ORIGINES.LUE);
    expect(creerFrequence(220).origine).toBe(ORIGINES.LUE);
    expect(inverse.origine).toBe(ORIGINES.CALCULEE);
    expect(inverse.nombre).toBeCloseTo(1 / 0.325, 9);
    expect(inverse.parents).toEqual([longueur]);
  });
});

describe("M6 : les formes superposées", () => {
  it("la corde est pincée au tiers, et huit formes sont proposées, dans l'ordre", () => {
    expect(ENDROIT_PINCE).toBeCloseTo(1 / 3, 12);
    expect(FORMES_PROPOSEES).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(FORMES_DEMANDEES).toBeLessThanOrEqual(FORMES_PROPOSEES.length);
  });

  it("les formes numéro 3 et 6 ont une part nulle ; la surprise arrive avant la fin de la scène", () => {
    expect(partDeLaForme(3, ENDROIT_PINCE)).toBeCloseTo(0, 12);
    expect(partDeLaForme(6, ENDROIT_PINCE)).toBeCloseTo(0, 12);
    expect(FORMES_DEMANDEES).toBeGreaterThanOrEqual(3);
  });

  it("la part d'une forme est une valeur calculée, à partir de l'endroit pincé", () => {
    const endroit = creerEndroitPince();
    const part = creerPart(1, partDeLaForme(1, ENDROIT_PINCE), endroit);
    expect(endroit.origine).toBe(ORIGINES.ADMISE);
    expect(part.origine).toBe(ORIGINES.CALCULEE);
    expect(part.nombre).toBeCloseTo(0.79, 2);
    expect(part.parents).toEqual([endroit]);
  });
});

describe("M6 : la formule", () => {
  it("les longueurs à prévoir ne sont ni la corde entière ni un repère : elles n'ont jamais été mesurées d'office", () => {
    for (const centimetres of LONGUEURS_A_PREVOIR) {
      expect(centimetres).toBeGreaterThan(LONGUEUR_MIN);
      expect(centimetres).toBeLessThan(LONGUEUR_A_VIDE);
      expect(repereDe(centimetres)).toBe(null);
    }
  });

  it("la machine prévoit ce que le monocorde mesure, à l'arrondi de l'appareil près", () => {
    for (const centimetres of LONGUEURS_A_PREVOIR) {
      const prevue = frequence(centimetres / 100, VITESSE);
      expect(Math.abs(prevue - mesurerLaFrequence(centimetres))).toBeLessThanOrEqual(0.05 + 1e-9);
    }
  });

  it("la tension de la corde : une centaine de newtons", () => {
    const newtons = tensionPour(FREQUENCE_A_VIDE, LONGUEUR_A_VIDE / 100, MASSE_PAR_METRE / 1000);
    expect(newtons).toBeCloseTo(102.245, 3);
  });

  it("chaque étape des gestes propose trois gestes, dont un seul bon, vérifié par Giac", () => {
    for (const etape of [...GESTES_POUR_ISOLER_T, ...GESTES_POUR_ISOLER_L]) {
      expect(etape.gestes.length).toBe(3);
      const bons = etape.gestes.filter((geste) => geste.bon);
      expect(bons.length).toBe(1);
      expect(bons[0].verifications.length).toBeGreaterThan(0);
      for (const geste of etape.gestes.filter((g) => !g.bon)) {
        expect(geste.consequence.length).toBeGreaterThan(10);
      }
    }
  });

  it("les gestes mènent à T = (2Lf)² × μ, puis à L = v ÷ (2f)", () => {
    expect(GESTES_POUR_ISOLER_T[GESTES_POUR_ISOLER_T.length - 1].latex).toBe("T = (2Lf)^{2} \\times \\mu");
    expect(GESTES_POUR_ISOLER_L[GESTES_POUR_ISOLER_L.length - 1].latex).toBe("L = \\dfrac{v}{2f}");
  });

  it("les valeurs de la formule ont une origine", () => {
    const longueur = creerLongueur(65);
    const mesuree = creerFrequence(110);
    const vitesse = creerVitesse(143, longueur, mesuree);
    const masse = creerMasseParMetre();
    expect(vitesse.origine).toBe(ORIGINES.CALCULEE);
    expect(vitesse.parents).toEqual([longueur, mesuree]);
    expect(masse.origine).toBe(ORIGINES.ADMISE);
    expect(creerFrequencePrevue(178.75, vitesse, creerLongueur(40)).symbole).toBe("f(L)");
    expect(creerTension(102.245, longueur, mesuree, masse).parents.length).toBe(3);
  });
});

describe("M6 : le défi", () => {
  it("les deux notes du scénario : 220 Hz au milieu de la corde, 165 Hz à 43,3 cm", () => {
    expect(NOTES_DU_DEFI.map((note) => note.frequence)).toEqual([220, 165]);
    expect(longueurPour(220, VITESSE) * 100).toBeCloseTo(32.5, 9);
    expect(longueurPour(165, VITESSE) * 100).toBeCloseTo(43.33, 2);
  });

  it("chaque note peut être trouvée : le chevalet se pose juste dessus, et la mesure tombe juste", () => {
    for (const note of NOTES_DU_DEFI) {
      const endroit = placerLeChevalet(longueurPour(note.frequence, VITESSE) * 100);
      expect(mesurerLaFrequence(endroit)).toBe(note.frequence);
    }
  });

  it("les valeurs du défi ont une origine : note demandée admise, longueur calculée", () => {
    const voulue = creerFrequenceVoulue(165);
    const vitesse = creerVitesse(143, creerLongueur(65), creerFrequence(110));
    const calculee = creerLongueurCalculee(43.33, vitesse, voulue);
    expect(voulue.origine).toBe(ORIGINES.ADMISE);
    expect(calculee.origine).toBe(ORIGINES.CALCULEE);
    expect(calculee.parents).toEqual([vitesse, voulue]);
  });
});

describe("M6 : la fin de l'épisode", () => {
  it("la porte propose trois paris", () => {
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });

  it("les deux pastilles du scénario sont là", () => {
    expect(PASTILLES.map((pastille) => pastille.terme)).toEqual(["Fonction", "Algèbre"]);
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
