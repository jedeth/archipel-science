/*
  LES TESTS DES DONNÉES DE LA STATION A1
  ======================================
  Les textes de la station citent des nombres (« −5,0 cm/s », « 4,025 », « 0,19 N »).
  Ces tests vérifient que les nombres cités sont bien ceux que donne le calcul : si l'on
  change un jour le ressort ou le pas du film, un test tombera et dira quel texte revoir.
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  FILM, LECTURES, REGLE, COEFFICIENT, NOMBRE_D_IMAGES,
  VITESSE_0_1, VITESSE_1_2, CHANGEMENT, FORCE_A_L_IMAGE_1, MASSE_FOIS_CHANGEMENT,
  COLONNES, DERNIERE_LIGNE, CIBLES, CONSIGNES_DU_TABLEUR, feuilleDeDepart, ligneDeLImage,
  diagnosticDeLaVitesse, diagnosticDuChangement, diagnosticDeLaRegle, premiereImageEcartee,
  REPONSES_DU_PARI, RAPPEL_DU_PARI, ANNONCE_DIFFERENCE, ANNONCE_LIMITE,
  PAS_DE_L_EPREUVE, ESSAIS_DEMANDES, TEXTES
} from "./donnees.js";
import { periodeDeLaRegle, laRegleSEmballe } from "../../lib/film.js";
import { calculerLaCase, recopierVersLeBas } from "../../lib/tableur.js";

describe("le film et ses lectures", () => {
  it("a vingt et une images, de l'image 0 à l'image 20", () => {
    expect(FILM.length).toBe(NOMBRE_D_IMAGES);
    expect(LECTURES.length).toBe(21);
  });

  it("se lit 5,00 ; 4,75 ; 4,03 ; 2,91 cm sur les quatre premières images", () => {
    expect(LECTURES.slice(0, 4)).toEqual([5, 4.75, 4.03, 2.91]);
  });

  it("revient presque au point de départ à l'image 20 (un aller-retour dure 0,993 s)", () => {
    expect(LECTURES[20]).toBeGreaterThan(4.9);
  });
});

describe("les nombres des gestes à la main", () => {
  it("la vitesse de l'image 0 à l'image 1 vaut −5,0 cm/s, puis −14,4 cm/s", () => {
    expect(VITESSE_0_1).toBeCloseTo(-5.0, 9);
    expect(VITESSE_1_2).toBeCloseTo(-14.4, 9);
  });

  it("le changement de vitesse vaut −188 cm/s en une seconde", () => {
    expect(CHANGEMENT).toBeCloseTo(-188, 6);
  });

  it("le ressort tire 0,19 N, et la masse fois le changement fait 0,188 N : 1 % d'écart", () => {
    expect(FORCE_A_L_IMAGE_1).toBeCloseTo(0.19, 9);
    expect(MASSE_FOIS_CHANGEMENT).toBeCloseTo(0.188, 9);
    expect(Math.abs(MASSE_FOIS_CHANGEMENT / FORCE_A_L_IMAGE_1 - 1)).toBeLessThan(0.02);
  });

  it("la règle a pour coefficient 1,9 et donne 4,025 cm pour l'image 2", () => {
    expect(COEFFICIENT).toBeCloseTo(1.9, 12);
    expect(REGLE[2]).toBeCloseTo(4.025, 9);
  });

  it("la règle reste à moins d'un millimètre du film sur tout l'aller-retour, sans être exacte", () => {
    let plusGrandEcart = 0;
    for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) {
      plusGrandEcart = Math.max(plusGrandEcart, Math.abs(REGLE[n] - FILM[n]));
    }
    // Relevé le 23 novembre 2026 : l'écart monte jusqu'à 0,7 mm environ.
    expect(plusGrandEcart).toBeLessThan(0.1);
    expect(plusGrandEcart).toBeGreaterThan(0.05);
  });
});

describe("le tableur de la station", () => {
  it("a cinq colonnes et une ligne par image, de la ligne 2 à la ligne 22", () => {
    expect(COLONNES.map((c) => c.lettre)).toEqual(["A", "B", "C", "D", "E"]);
    expect(ligneDeLImage(0)).toBe(2);
    expect(DERNIERE_LIGNE).toBe(22);
  });

  it("part des images, des positions lues et des deux premières images de la règle", () => {
    const feuille = feuilleDeDepart();
    expect(feuille.A2).toBe("0");
    expect(feuille.A22).toBe("20");
    expect(feuille.B3).toBe("4,75");
    expect(feuille.E2).toBe("5,00");
    expect(feuille.E3).toBe("4,75");
    expect("C2" in feuille).toBe(false);
    // Une position négative est écrite avec le vrai signe moins, et le tableur la comprend.
    expect(feuille.B12).toBe("−5,00");
    expect(calculerLaCase(feuille, "B12")).toBe(-5);
  });

  it("les bonnes formules donnent les valeurs attendues", () => {
    let feuille = { ...feuilleDeDepart(), C2: "=(B3−B2)÷0,05" };
    expect(diagnosticDeLaVitesse(calculerLaCase(feuille, "C2")).juste).toBe(true);
    feuille = recopierVersLeBas(feuille, "C2", CIBLES.vitesse.finDeRecopie);
    feuille.D2 = "=(C3−C2)÷0,05";
    expect(diagnosticDuChangement(calculerLaCase(feuille, "D2")).juste).toBe(true);
    feuille.E4 = "=1,9×E3−E2";
    expect(diagnosticDeLaRegle(calculerLaCase(feuille, "E4")).juste).toBe(true);
    expect(CIBLES.regle.attendue).toBeCloseTo(4.025, 9);
  });

  it("la recopie va jusqu'à la dernière ligne utile, sans citer de case vide", () => {
    let feuille = { ...feuilleDeDepart(), C2: "=(B3-B2)/0,05" };
    feuille = recopierVersLeBas(feuille, "C2", CIBLES.vitesse.finDeRecopie);
    feuille.D2 = "=(C3-C2)/0,05";
    feuille = recopierVersLeBas(feuille, "D2", CIBLES.changement.finDeRecopie);
    feuille.E4 = "=1,9*E3-E2";
    feuille = recopierVersLeBas(feuille, "E4", CIBLES.regle.finDeRecopie);
    for (const nom of ["C21", "D20", "E22"]) {
      expect(typeof calculerLaCase(feuille, nom)).toBe("number");
    }
    expect(calculerLaCase(feuille, "C22")).toBe(null);
  });

  it("une formule fausse est expliquée par ce qu'elle voudrait dire", () => {
    expect(diagnosticDeLaVitesse(-0.25).texte).toContain("vingt secondes");
    expect(diagnosticDeLaVitesse(5).texte).toContain("s'éloignerait");
    expect(diagnosticDeLaVitesse(12).texte).toContain("Ta case vaut 12,000");
    expect(diagnosticDuChangement(-9.4).texte).toContain("vingt fois");
    expect(diagnosticDuChangement(-388).texte).toContain("addition");
    expect(diagnosticDeLaRegle(4.5).texte).toContain("sans le ressort");
    expect(diagnosticDeLaRegle(4.275).texte).toContain("E2");
    for (const d of [diagnosticDeLaVitesse(-0.25), diagnosticDuChangement(-9.4), diagnosticDeLaRegle(4.5)]) {
      expect(d.juste).toBe(false);
    }
  });

  it("une case vide ou en erreur a son message", () => {
    expect(diagnosticDeLaVitesse(null).texte).toContain("vide");
    expect(diagnosticDeLaVitesse("#?").texte).toContain("parenthèse");
    expect(diagnosticDuChangement("#VIDE").texte).toContain("rien n'est écrit");
    expect(diagnosticDeLaRegle("#CYCLE").texte).toContain("sa propre case");
  });

  it("la règle suit le film ; la règle sans le ressort s'en écarte dès l'image 2", () => {
    expect(premiereImageEcartee(REGLE)).toBe(null);
    // Sans le ressort : image suivante = 2 × image − image d'avant (une vitesse constante).
    const sansRessort = [5, 4.75];
    while (sansRessort.length < NOMBRE_D_IMAGES) {
      sansRessort.push(2 * sansRessort[sansRessort.length - 1] - sansRessort[sansRessort.length - 2]);
    }
    expect(premiereImageEcartee(sansRessort)).toBe(2);
  });

  it("chaque pari a son rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });

  it("les annonces envoient à Giac les commandes relevées le 23 novembre 2026", () => {
    expect(ANNONCE_DIFFERENCE.commande).toBe("normal(((t+h)^2-t^2)/h)");
    expect(ANNONCE_LIMITE.commande).toBe("limit(((t+h)^2-t^2)/h,h=0)");
    expect(ANNONCE_DIFFERENCE.cle).not.toBe(ANNONCE_LIMITE.cle);
  });
});

describe("l'épreuve", () => {
  it("propose six pas, dont un seul fait s'emballer la règle", () => {
    expect(PAS_DE_L_EPREUVE.length).toBe(6);
    expect(PAS_DE_L_EPREUVE.filter((p) => laRegleSEmballe(4, 0.1, p))).toEqual([0.35]);
    expect(ESSAIS_DEMANDES).toBeLessThanOrEqual(PAS_DE_L_EPREUVE.length);
  });

  it("au pas du film, l'écart sur la période est bien de 0,4 %, comme le dit la carte souvenir", () => {
    const ecart = (periodeDeLaRegle(4, 0.1, 0.05) / 0.99346 - 1) * 100;
    expect(ecart).toBeCloseTo(-0.42, 1);
    expect(TEXTES.carte.reponse).toContain("0,4 %");
  });
});

describe("les noms des notions", () => {
  it("n'apparaissent qu'à la trouvaille", () => {
    // On rassemble tous les textes d'avant la trouvaille, et on y cherche les mots réservés.
    const avant = JSON.stringify([
      TEXTES.accroche, TEXTES.montage, TEXTES.carnet,
      CONSIGNES_DU_TABLEUR, diagnosticDeLaVitesse(-0.25), diagnosticDuChangement(-388), diagnosticDeLaRegle(4.5),
      ANNONCE_DIFFERENCE, ANNONCE_LIMITE,
      REPONSES_DU_PARI, RAPPEL_DU_PARI
    ]).toLowerCase();
    for (const mot of ["dérivée", "différentielle", "accélération"]) {
      expect(avant).not.toContain(mot);
    }
    expect(JSON.stringify(TEXTES.trouvaille).toLowerCase()).toContain("dérivée");
  });
});
