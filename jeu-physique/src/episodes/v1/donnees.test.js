/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE V1
  =======================================
  Ces tests vérifient que les réglages du fichier donnees.js se tiennent entre eux : les
  nombres cités dans les textes sont ceux que donne le calcul, chaque question a une seule
  bonne réponse, chaque valeur a son origine.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import { ORIGINES } from "../../lib/valeurs.js";
import { forces, sorteDeLacher, periodeOpposee } from "../../lib/couplage.js";
import {
  MASSE, RAIDEUR, LIEN, MONTAGE, MONTAGE_SANS_LIEN, MONTAGE_DU_DEFI, LIEN_DU_DEFI,
  ECART_MAX, PAS_DE_L_ECART, ECART_DU_LACHER, calerLEcart, enMetres, situationALInstant,
  DUREE_DE_L_ACCROCHE, DUREE_DE_L_ECHANGE, DUREE_DU_PASSAGE, DUREE_DU_RETOUR, DUREE_DU_PASSAGE_DU_DEFI, DUREE_DE_L_ESSAI_DU_DEFI,
  ALLERS_RETOURS, PERIODE_ENSEMBLE, PERIODE_OPPOSEE, FREQUENCE_ENSEMBLE, FREQUENCE_OPPOSEE, FREQUENCE_OPPOSEE_DU_DEFI,
  QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, RAPPEL_DU_PARI, QUESTION_DU_PASSAGE, CONSTATS_DES_ESSAIS,
  QUESTIONS_DES_FLECHES, REMPLACEMENTS, BON_REMPLACEMENT, expressionDeLaPeriode,
  QUESTION_DU_RETOUR, REPONSES_DU_PARI_DU_DEFI, RAPPEL_DU_PARI_DU_DEFI, REPONSES_DE_LA_PORTE, REPONSES_DE_L_ACCROCHE,
  creerMasse, creerRaideur, creerLien, creerDureeDuPassage, creerDureeDeDix, creerPeriode, creerForce, creerRaideurSentie,
  creerEnergieTotale, creerPeriodeParFormule, creerFrequence, creerEcartDesFrequences, creerDureeDuVaEtVient
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE, HUYGENS, BONUS } from "./histoire.js";

// Une question a-t-elle exactement une bonne réponse parmi celles proposées ?
function uneSeuleBonne(question) {
  return question.reponses.filter((reponse) => reponse.id === question.bonne).length === 1;
}

describe("V1 : le montage", () => {
  it("les objets du scénario : 100 g, 4 N/m, un petit ressort de 0,5 N/m", () => {
    expect(MASSE).toBe(0.1);
    expect(RAIDEUR).toBe(4);
    expect(LIEN).toBe(0.5);
    expect(MONTAGE).toEqual({ masse: 0.1, raideur: 4, lien: 0.5 });
    expect(MONTAGE_SANS_LIEN.lien).toBe(0);
    expect(MONTAGE_DU_DEFI.lien).toBe(LIEN_DU_DEFI);
    expect(LIEN_DU_DEFI).toBe(2 * LIEN);           // « deux fois plus raide »
  });
  it("le petit ressort est huit fois plus souple que les grands (texte du dispositif)", () => {
    expect(RAIDEUR / LIEN).toBe(8);
  });
  it("les écarts se posent par demi-centimètres, entre −2 et +2 cm", () => {
    expect(calerLEcart(1.26)).toBe(1.5);
    expect(calerLEcart(1.24)).toBe(1);
    expect(calerLEcart(7)).toBe(ECART_MAX);
    expect(calerLEcart(-7)).toBe(-ECART_MAX);
    expect(Object.is(calerLEcart(-0.1), 0)).toBe(true);        // pas de « moins zéro »
    expect(ECART_DU_LACHER).toBe(2);
    expect(PAS_DE_L_ECART).toBe(0.5);
    expect(enMetres(2)).toBe(0.02);
  });
  it("la situation est rendue en centimètres et en millijoules", () => {
    const s = situationALInstant(0, { gauche: 2, droite: 0 }, MONTAGE);
    expect(s.gauche).toBeCloseTo(2, 10);
    expect(s.droite).toBe(0);
    expect(s.energies.total).toBeCloseTo(0.9, 10);
    expect(s.energies.lien).toBeCloseTo(0.1, 10);
  });
});

describe("V1 : les nombres cités dans les textes", () => {
  it("le mouvement passe à droite en 4,2 s et revient en 8,4 s", () => {
    expect(DUREE_DU_PASSAGE).toBeCloseTo(4.2, 1);
    expect(DUREE_DU_RETOUR).toBeCloseTo(8.4, 1);
    expect(DUREE_DE_L_ECHANGE).toBeGreaterThan(DUREE_DU_RETOUR);       // l'animation montre le retour
    expect(DUREE_DE_L_ACCROCHE).toBeLessThan(DUREE_DU_PASSAGE / 2);    // l'accroche ne répond pas au pari
  });
  it("à 2,1 s, les deux masses ont à peu près la même énergie (commentaire de la question)", () => {
    const s = situationALInstant(DUREE_DU_PASSAGE / 2, { gauche: 2, droite: 0 }, MONTAGE);
    expect(Math.abs(s.energies.gauche - s.energies.droite)).toBeLessThan(0.1);
  });
  it("à 4,2 s, il reste à gauche 3 millièmes de l'énergie (« ce qu'on admet »)", () => {
    const s = situationALInstant(DUREE_DU_PASSAGE, { gauche: 2, droite: 0 }, MONTAGE);
    expect(s.energies.gauche / s.energies.total).toBeCloseTo(0.003, 3);
  });
  it("dix allers-retours : 9,93 s du même côté, 8,89 s en sens opposés", () => {
    expect(ALLERS_RETOURS).toBe(10);
    expect(creerDureeDeDix("ensemble", ALLERS_RETOURS * PERIODE_ENSEMBLE).nombre).toBe(9.93);
    expect(creerDureeDeDix("oppose", ALLERS_RETOURS * PERIODE_OPPOSEE).nombre).toBe(8.89);
  });
  it("un aller-retour : 0,993 s et 0,889 s", () => {
    const ensemble = creerPeriode("ensemble", creerDureeDeDix("ensemble", ALLERS_RETOURS * PERIODE_ENSEMBLE));
    const oppose = creerPeriode("oppose", creerDureeDeDix("oppose", ALLERS_RETOURS * PERIODE_OPPOSEE));
    expect(ensemble.nombre).toBe(0.993);
    expect(oppose.nombre).toBe(0.889);
  });
  it("les forces des flèches : 0,08 N, 0,02 N, 0,10 N, et 5 N/m", () => {
    const f = forces(enMetres(-2), enMetres(2), MONTAGE);
    expect(f.ressortGauche).toBeCloseTo(0.08, 10);
    expect(f.lienGauche).toBeCloseTo(0.02, 10);
    expect(f.ressortGauche + f.lienGauche).toBeCloseTo(0.10, 10);
    expect((f.ressortGauche + f.lienGauche) / enMetres(2)).toBeCloseTo(5, 10);
  });
  it("le défi : 1,0066 et 1,1254 allers-retours par seconde, écart 0,1188, va-et-vient en 8,42 s", () => {
    const lente = creerFrequence("f_1", FREQUENCE_ENSEMBLE, null);
    const rapide = creerFrequence("f_2", FREQUENCE_OPPOSEE, LIEN);
    const ecart = creerEcartDesFrequences(rapide, lente);
    expect(lente.nombre).toBe(1.0066);
    expect(rapide.nombre).toBe(1.1254);
    expect(ecart.nombre).toBe(0.1188);
    expect(creerDureeDuVaEtVient(ecart).nombre).toBe(8.42);
    // … et c'est bien la durée du retour lue sur le graphique.
    expect(creerDureeDuVaEtVient(ecart).nombre).toBeCloseTo(DUREE_DU_RETOUR, 1);
  });
  it("le défi, petit ressort de 1 N/m : 0,811 s, écart 0,2262, va-et-vient en 4,42 s, passage en 2,2 s", () => {
    expect(periodeOpposee(MONTAGE_DU_DEFI)).toBeCloseTo(0.811, 3);
    const lente = creerFrequence("f_1", FREQUENCE_ENSEMBLE, null);
    const rapide = creerFrequence("f_2", FREQUENCE_OPPOSEE_DU_DEFI, LIEN_DU_DEFI);
    const ecart = creerEcartDesFrequences(rapide, lente);
    expect(rapide.nombre).toBe(1.2328);
    expect(ecart.nombre).toBe(0.2262);
    expect(creerDureeDuVaEtVient(ecart).nombre).toBe(4.42);
    expect(DUREE_DU_PASSAGE_DU_DEFI).toBeCloseTo(2.2, 1);
    expect(DUREE_DE_L_ESSAI_DU_DEFI).toBeGreaterThan(2 * DUREE_DU_PASSAGE_DU_DEFI);
  });
});

describe("V1 : les questions", () => {
  it("trois questions d'échauffement, chacune avec une seule bonne réponse et un commentaire par réponse", () => {
    expect(QUESTIONS_D_ECHAUFFEMENT).toHaveLength(3);
    for (const question of QUESTIONS_D_ECHAUFFEMENT) {
      expect(uneSeuleBonne(question)).toBe(true);
      // Règle du projet : la situation physique est dite avant la question.
      expect(question.situation.length).toBeGreaterThan(20);
      for (const reponse of question.reponses) { expect(reponse.commentaire.length).toBeGreaterThan(20); }
    }
  });
  it("les questions des scènes ont une seule bonne réponse", () => {
    expect(uneSeuleBonne(QUESTION_DU_PASSAGE)).toBe(true);
    expect(uneSeuleBonne(QUESTION_DU_RETOUR)).toBe(true);
    for (const question of QUESTIONS_DES_FLECHES) {
      expect(uneSeuleBonne(question)).toBe(true);
      expect(question.situation.length).toBeGreaterThan(20);
    }
  });
  it("les situations des flèches sont les deux lâchers trouvés par le joueur", () => {
    expect(sorteDeLacher(QUESTIONS_DES_FLECHES[0].depart.gauche, QUESTIONS_DES_FLECHES[0].depart.droite)).toBe("ensemble");
    expect(sorteDeLacher(QUESTIONS_DES_FLECHES[1].depart.gauche, QUESTIONS_DES_FLECHES[1].depart.droite)).toBe("oppose");
    expect(sorteDeLacher(QUESTIONS_DES_FLECHES[2].depart.gauche, QUESTIONS_DES_FLECHES[2].depart.droite)).toBe("oppose");
  });
  it("chaque pari a son rappel, et chaque sorte d'essai son constat", () => {
    for (const reponse of REPONSES_DU_PARI) { expect(RAPPEL_DU_PARI[reponse.id]).toBeTruthy(); }
    for (const reponse of REPONSES_DU_PARI_DU_DEFI) { expect(RAPPEL_DU_PARI_DU_DEFI[reponse.id]).toBeTruthy(); }
    for (const sorte of ["melange", "ensemble", "oppose"]) { expect(CONSTATS_DES_ESSAIS[sorte]).toBeTruthy(); }
    expect(REPONSES_DE_LA_PORTE).toHaveLength(3);
    expect(REPONSES_DE_L_ACCROCHE).toHaveLength(3);
  });
  it("un seul des trois remplacements de k est le bon, et c'est k + 2k'", () => {
    expect(REMPLACEMENTS.filter((r) => r.id === BON_REMPLACEMENT)).toHaveLength(1);
    expect(BON_REMPLACEMENT).toBe("k+2k'");
    // La commande envoyée à Giac porte bien les unités.
    expect(expressionDeLaPeriode("4_(N/m)")).toBe("2*pi*sqrt((100_g)/(4_(N/m)))");
  });
});

describe("V1 : l'origine des valeurs", () => {
  it("les objets du jeu sont admis", () => {
    expect(creerMasse().origine).toBe(ORIGINES.ADMISE);
    expect(creerRaideur().origine).toBe(ORIGINES.ADMISE);
    expect(creerLien().origine).toBe(ORIGINES.ADMISE);
    expect(creerLien().nombre).toBe(0.5);
    expect(creerLien(1).nombre).toBe(1);
  });
  it("les durées sont lues", () => {
    expect(creerDureeDuPassage(DUREE_DU_PASSAGE).origine).toBe(ORIGINES.LUE);
    expect(creerDureeDuPassage(DUREE_DU_PASSAGE).nombre).toBe(4.2);
    expect(creerDureeDeDix("ensemble", 9.9346).origine).toBe(ORIGINES.LUE);
  });
  it("tout le reste est calculé, et dit à partir de quoi", () => {
    const duree = creerDureeDeDix("oppose", 8.8858);
    const force = creerForce("F", "force", 0.08, "k × écart", [creerRaideur()]);
    const lente = creerFrequence("f_1", FREQUENCE_ENSEMBLE, null);
    const rapide = creerFrequence("f_2", FREQUENCE_OPPOSEE, LIEN);
    const calculees = [
      creerPeriode("oppose", duree), force, creerRaideurSentie(force), creerEnergieTotale(0.9),
      creerPeriodeParFormule(0.8886, "k + 2k'", LIEN), creerPeriodeParFormule(0.9935, "k", null),
      lente, rapide, creerEcartDesFrequences(rapide, lente)
    ];
    for (const valeur of calculees) {
      expect(valeur.origine).toBe(ORIGINES.CALCULEE);
      expect(valeur.parents.length).toBeGreaterThan(0);
      expect(valeur.operation).toBeTruthy();
    }
    // Du même côté, le petit ressort n'entre pas dans le calcul : deux parents seulement.
    expect(creerPeriodeParFormule(0.9935, "k", null).parents).toHaveLength(2);
    expect(creerPeriodeParFormule(0.8886, "k + 2k'", LIEN).parents).toHaveLength(3);
  });
});

describe("V1 : l'histoire", () => {
  it("chaque fait a sa source et sa date de lecture", () => {
    for (const source of [...SOURCES, ...SOURCES_DE_LA_CARTE]) {
      expect(source.affirmation).toBeTruthy();
      expect(source.source).toBeTruthy();
      expect(source.consulteLe).toBe("22 novembre 2026");
    }
  });
  it("la carte « vrai ou légende ? » a un verdict et une explication", () => {
    expect(VRAI_OU_LEGENDE.length).toBeGreaterThan(0);
    for (const carte of VRAI_OU_LEGENDE) {
      expect(["vrai", "legende"]).toContain(carte.reponse);
      expect(carte.verdict).toBeTruthy();
      expect(carte.explication.length).toBeGreaterThan(40);
    }
  });
  it("la pastille, la carte de Huygens et le bonus sont remplis", () => {
    expect(PASTILLES[0].terme).toBe("Sympathie");
    expect(HUYGENS.titre).toContain("1665");
    expect(BONUS.texte).toBeTruthy();
    expect(BONUS.suite).toBeTruthy();
  });
});
