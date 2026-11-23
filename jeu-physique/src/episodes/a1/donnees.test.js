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
  PAS_DE_L_EPREUVE, ESSAIS_DEMANDES, TEXTES,
  // Pour le graphique :
  CADRE_DES_POSITIONS, CADRE_DES_VITESSES, CADRE_DE_L_EPREUVE,
  pointsDeLaColonne, segmentDeLaVitesse, segmentDuChangement, POINTS_DE_LA_MASSE, pointsDeLaRegle,
  TEXTES_DU_GRAPHIQUE
} from "./donnees.js";
import { periodeDeLaRegle, laRegleSEmballe, imagesParLaRegle } from "../../lib/film.js";
import { calculerLaCase, calculerLaFeuille, recopierVersLeBas } from "../../lib/tableur.js";
import { dansLeCadre, pente } from "../../lib/graphique.js";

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
      REPONSES_DU_PARI, RAPPEL_DU_PARI,
      // Les textes du graphique, et les étiquettes de ses deux segments.
      TEXTES_DU_GRAPHIQUE,
      segmentDeLaVitesse({ B2: 5, B3: 4.75, C2: -5 }, 2), segmentDuChangement({ C2: -5, C3: -14.4, D2: -188 }, 2)
    ]).toLowerCase();
    for (const mot of ["dérivée", "différentielle", "accélération"]) {
      expect(avant).not.toContain(mot);
    }
    expect(JSON.stringify(TEXTES.trouvaille).toLowerCase()).toContain("dérivée");
  });
});

// ---- Le graphique (ajout du 23 novembre 2026) ---------------------------------
describe("le graphique nourri par le tableur", () => {
  // Une feuille où le joueur a fini les trois colonnes : les vitesses, les changements, la règle.
  function feuilleFinie() {
    let feuille = { ...feuilleDeDepart(), C2: "=(B3-B2)/0,05", D2: "=(C3-C2)/0,05", E4: "=1,9×E3−E2" };
    feuille = recopierVersLeBas(feuille, "C2", CIBLES.vitesse.finDeRecopie);
    feuille = recopierVersLeBas(feuille, "D2", CIBLES.changement.finDeRecopie);
    feuille = recopierVersLeBas(feuille, "E4", CIBLES.regle.finDeRecopie);
    return feuille;
  }

  it("place les positions du film à l'instant de leur image, toutes dans le cadre", () => {
    const points = pointsDeLaColonne(calculerLaFeuille(feuilleDeDepart()), "B");
    expect(points.length).toBe(21);
    expect(points[0]).toEqual({ x: 0, y: 5 });
    expect(points[1].x).toBeCloseTo(0.05, 9);
    expect(points[1].y).toBeCloseTo(4.75, 9);
    expect(points[20].x).toBeCloseTo(1, 9);
    expect(points.every((point) => dansLeCadre(point, CADRE_DES_POSITIONS))).toBe(true);
  });

  it("ne dessine rien pour une colonne encore vide, et un point par case remplie", () => {
    const depart = calculerLaFeuille(feuilleDeDepart());
    expect(pointsDeLaColonne(depart, "C")).toEqual([]);
    expect(pointsDeLaColonne(depart, "E").length).toBe(2);        // les deux premières images, données
  });

  it("place chaque vitesse au milieu de son intervalle, et toutes dans le cadre", () => {
    const points = pointsDeLaColonne(calculerLaFeuille(feuilleFinie()), "C", 0.5);
    expect(points.length).toBe(20);                                // vingt intervalles entre vingt et une images
    expect(points[0].x).toBeCloseTo(0.025, 9);
    expect(points[0].y).toBeCloseTo(-5, 9);
    expect(points.every((point) => dansLeCadre(point, CADRE_DES_VITESSES))).toBe(true);
  });

  it("trace la colonne de la règle sur le film : aucun point hors du cadre", () => {
    const points = pointsDeLaColonne(calculerLaFeuille(feuilleFinie()), "E");
    expect(points.length).toBe(21);
    expect(points.every((point) => dansLeCadre(point, CADRE_DES_POSITIONS))).toBe(true);
  });

  it("le segment de la vitesse relie l'image de la ligne choisie à la suivante", () => {
    const segment = segmentDeLaVitesse(calculerLaFeuille(feuilleDeDepart()), 2);
    expect(segment.de).toEqual({ x: 0, y: 5 });
    expect(segment.a.x).toBeCloseTo(0.05, 9);
    expect(pente(segment.de, segment.a)).toBeCloseTo(VITESSE_0_1, 9);
    expect(segment.etiquette).toContain("de l'image 0 à l'image 1");
    expect(segment.etiquette).toContain("−0,25 cm en 0,05 s");
  });

  it("n'écrit la pente qu'une fois la case de la vitesse remplie", () => {
    const avant = segmentDeLaVitesse(calculerLaFeuille(feuilleDeDepart()), 2);
    expect(avant.etiquette).not.toContain("pente");
    const apres = segmentDeLaVitesse(calculerLaFeuille(feuilleFinie()), 3);
    expect(apres.etiquette).toContain("pente du segment : −14,40 cm/s");
  });

  it("ramène une ligne trop basse (ou aucune case choisie) à un segment qui existe", () => {
    const valeurs = calculerLaFeuille(feuilleDeDepart());
    expect(segmentDeLaVitesse(valeurs, null).etiquette).toContain("de l'image 0 à l'image 1");
    expect(segmentDeLaVitesse(valeurs, DERNIERE_LIGNE).etiquette).toContain("de l'image 19 à l'image 20");
  });

  it("le segment du changement relie deux vitesses voisines ; sa pente est le changement", () => {
    const valeurs = calculerLaFeuille(feuilleFinie());
    const segment = segmentDuChangement(valeurs, 2);
    expect(segment.de.x).toBeCloseTo(0.025, 9);
    expect(segment.a.x).toBeCloseTo(0.075, 9);
    expect(pente(segment.de, segment.a)).toBeCloseTo(CHANGEMENT, 6);
    expect(segment.etiquette).toContain("pente du segment : −188,0 cm/s²");
    // Tant que les vitesses ne sont pas calculées, il n'y a pas de segment.
    expect(segmentDuChangement(calculerLaFeuille(feuilleDeDepart()), 2)).toBe(null);
  });

  it("pour l'épreuve : les points de la masse couvrent tout l'essai, dans le cadre", () => {
    expect(POINTS_DE_LA_MASSE.length).toBe(43);                    // de 0 à 2,1 s, toutes les 0,05 s
    expect(POINTS_DE_LA_MASSE.every((point) => dansLeCadre(point, CADRE_DE_L_EPREUVE))).toBe(true);
  });

  it("pour l'épreuve : les points de la règle n'apparaissent qu'au fil du temps", () => {
    const images = imagesParLaRegle({ raideur: 4, masseEnKg: 0.1, pas: 0.1, depart: 5, nombre: 23 });
    expect(pointsDeLaRegle(images, 0.1, 0).length).toBe(1);        // au départ : le seul point de l'instant 0
    expect(pointsDeLaRegle(images, 0.1, 0.35).length).toBe(4);     // 0 ; 0,1 ; 0,2 ; 0,3
    expect(pointsDeLaRegle(images, 0.1, 2.1).length).toBe(22);     // 0 ; 0,1 ; … ; 2,1
  });

  it("pour l'épreuve : au pas de 0,35 s, des points sortent du cadre ; au pas du film, aucun", () => {
    const emballes = imagesParLaRegle({ raideur: 4, masseEnKg: 0.1, pas: 0.35, depart: 5, nombre: 8 });
    const dehors = pointsDeLaRegle(emballes, 0.35, 2.1).filter((point) => !dansLeCadre(point, CADRE_DE_L_EPREUVE));
    expect(dehors.length).toBeGreaterThan(0);
    const sages = imagesParLaRegle({ raideur: 4, masseEnKg: 0.1, pas: 0.05, depart: 5, nombre: 44 });
    expect(pointsDeLaRegle(sages, 0.05, 2.1).every((point) => dansLeCadre(point, CADRE_DE_L_EPREUVE))).toBe(true);
  });
});
