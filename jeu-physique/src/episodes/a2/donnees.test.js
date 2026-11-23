/*
  LES TESTS DES DONNÉES DE LA STATION A2
  ======================================
  Les textes de la station citent des nombres (« 3,83 », « 4,32 », « 4,74 cm »…). Ces
  tests vérifient que les nombres cités sont bien ceux que donne le calcul, et que les
  diagnostics disent juste ce qu'il faut pour une bonne et pour une mauvaise formule.
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  LECTURES, FILM, NOMBRE_D_IMAGES, IMAGE_LA_PLUS_LOINTAINE, IMAGES_A_NOTER, COEFFICIENT, CADENCE, AMPLITUDE,
  COLONNES, DERNIERE_LIGNE, CIBLES, CONSIGNES, FONCTIONS, feuilleDeDepart, ligneDeLImage, instantDeLaLigne,
  diagnosticDeLaRegle, diagnosticDeLaFormule, diagnosticDuSommet, colonne, premiereImageEcartee,
  ANNONCE_VITESSE, ANNONCE_CHANGEMENT, ANNONCE_CADENCE, ANNONCE_FORMULE,
  DEFI_DU_LANCER, BILAN_DU_LANCER, AMPLITUDE_DE_L_EPREUVE, positionDuLancer,
  DEFI_DE_LA_MASSE, BILAN_DE_LA_MASSE, PERIODE_LOURDE, PERIODE_LOURDE_DU_TABLEUR, COEFFICIENT_LOURD, positionDeLaMasseLourde,
  TEXTES, RAPPEL_DU_PARI, TEXTES_DU_GRAPHIQUE, CADRE
} from "./donnees.js";
import { calculerLaFeuille, recopierVersLeBas } from "../../lib/tableur.js";

// Une feuille où le joueur a écrit la règle et la formule attendues, et les a recopiées.
function feuilleFinie(formule = "=3×cos(6,325×A2)+racine(10)×sin(6,325×A2)") {
  let feuille = { ...feuilleDeDepart(), C4: "=1,9×C3−C2", D2: formule, E2: "=racine(3×3+10)" };
  feuille = recopierVersLeBas(feuille, "C4", CIBLES.regle.finDeRecopie);
  feuille = recopierVersLeBas(feuille, "D2", CIBLES.formule.finDeRecopie);
  return feuille;
}

describe("le film de la masse lancée", () => {
  it("a vingt et une images, et commence par 3,00 puis 3,83 cm", () => {
    expect(FILM.length).toBe(NOMBRE_D_IMAGES);
    expect(LECTURES.slice(0, 5)).toEqual([3, 3.83, 4.29, 4.32, 3.92]);
    expect(CONSIGNES.regle).toContain("3,00 et 3,83");
  });

  it("montre la masse au plus loin à l'image 3 : 4,32 cm, parmi les images à noter", () => {
    expect(IMAGE_LA_PLUS_LOINTAINE).toBe(3);
    expect(LECTURES[3]).toBe(4.32);
    expect(IMAGE_LA_PLUS_LOINTAINE).toBeLessThan(IMAGES_A_NOTER);
  });

  it("ne montre pas le vrai sommet, 4,36 cm, qui tombe entre deux images", () => {
    expect(AMPLITUDE).toBeCloseTo(4.359, 3);
    expect(Math.max(...LECTURES)).toBeLessThan(AMPLITUDE);
  });
});

describe("le tableur de la station", () => {
  it("a cinq colonnes et une feuille de départ où seules A, B, C2 et C3 sont remplies", () => {
    expect(COLONNES.map((c) => c.lettre)).toEqual(["A", "B", "C", "D", "E"]);
    const feuille = feuilleDeDepart();
    expect(feuille.A2).toBe("0,00");
    expect(feuille.A22).toBe("1,00");
    expect(feuille.B3).toBe("3,83");
    expect(feuille.C2).toBe("3,00");
    expect(feuille.C3).toBe("3,83");
    expect("C4" in feuille).toBe(false);
    expect("D2" in feuille).toBe(false);
    expect(DERNIERE_LIGNE).toBe(22);
    expect(ligneDeLImage(20)).toBe(22);
    expect(instantDeLaLigne(22)).toBeCloseTo(1, 12);
  });

  it("propose au clavier les trois fonctions dont la formule a besoin", () => {
    expect(FONCTIONS).toEqual(["cos", "sin", "racine"]);
  });

  it("la règle de A1 donne 4,277 à l'image 2, et monte jusqu'à 4,30 cm à l'image 3", () => {
    expect(COEFFICIENT).toBeCloseTo(1.9, 12);
    const valeurs = calculerLaFeuille(feuilleFinie());
    expect(valeurs.C4).toBeCloseTo(4.277, 6);
    const regle = colonne(valeurs, "C");
    expect(Math.max(...regle)).toBeCloseTo(4.296, 3);
    expect(regle.indexOf(Math.max(...regle))).toBe(3);
    // Elle suit le film à 1,2 mm près sur toute la seconde, mais pas à un demi-millimètre :
    // c'est la formule qui fera mieux.
    expect(premiereImageEcartee(regle, 0.12)).toBe(null);
    expect(premiereImageEcartee(regle, 0.05)).toBe(6);
  });

  it("la formule de Giac, écrite dans le tableur, passe par toutes les images du film", () => {
    const valeurs = calculerLaFeuille(feuilleFinie());
    expect(valeurs.D2).toBeCloseTo(3, 12);
    expect(valeurs.D3).toBeCloseTo(3.8347, 3);
    expect(premiereImageEcartee(colonne(valeurs, "D"))).toBe(null);
    expect(valeurs.E2).toBeCloseTo(AMPLITUDE, 10);
  });
});

describe("les diagnostics", () => {
  it("reconnaît la bonne règle, et la règle sans le ressort", () => {
    expect(diagnosticDeLaRegle(4.277).juste).toBe(true);
    expect(diagnosticDeLaRegle(4.277).texte).toContain("4,277");
    const sansRessort = diagnosticDeLaRegle(2 * 3.83 - 3);
    expect(sansRessort.juste).toBe(false);
    expect(sansRessort.texte).toContain("sans le ressort");
    expect(diagnosticDeLaRegle(null).texte).toContain("vide");
    expect(diagnosticDeLaRegle("#?").juste).toBe(false);
  });

  it("suit la formule en trois temps : la case D2, la recopie, puis le film", () => {
    // 1. Rien d'écrit.
    expect(diagnosticDeLaFormule(calculerLaFeuille(feuilleDeDepart())).juste).toBe(false);
    // 2. D2 juste, mais pas encore recopiée.
    const seule = calculerLaFeuille({ ...feuilleDeDepart(), D2: "=3×cos(6,325×A2)+racine(10)×sin(6,325×A2)" });
    expect(diagnosticDeLaFormule(seule)).toMatchObject({ juste: true, complete: false });
    // 3. Recopiée : elle suit le film.
    expect(diagnosticDeLaFormule(calculerLaFeuille(feuilleFinie()))).toMatchObject({ juste: true, complete: true });
  });

  it("montre où une formule fausse quitte le film", () => {
    // La racine oubliée : 10 × sin au lieu de racine(10) × sin. D2 vaut bien 3, mais la suite s'écarte.
    const fausse = calculerLaFeuille(feuilleFinie("=3×cos(6,325×A2)+10×sin(6,325×A2)"));
    const diagnostic = diagnosticDeLaFormule(fausse);
    expect(diagnostic).toMatchObject({ juste: false, complete: true });
    expect(diagnostic.texte).toContain("quitte le film à l'image 1");
    // Un départ faux se voit dès la première case.
    const mauvaisDepart = calculerLaFeuille({ ...feuilleDeDepart(), D2: "=4×cos(6,325×A2)" });
    expect(diagnosticDeLaFormule(mauvaisDepart).texte).toContain("Le film dit 3,00 cm");
  });

  it("une cadence un peu arrondie (6,32) suit encore le film ; trop arrondie (6), non", () => {
    const arrondie = calculerLaFeuille(feuilleFinie("=3×cos(6,32×A2)+racine(10)×sin(6,32×A2)"));
    expect(diagnosticDeLaFormule(arrondie).juste).toBe(true);
    const tropArrondie = calculerLaFeuille(feuilleFinie("=3×cos(6×A2)+racine(10)×sin(6×A2)"));
    expect(diagnosticDeLaFormule(tropArrondie).juste).toBe(false);
  });

  it("reconnaît le sommet, 4,359 cm", () => {
    expect(diagnosticDuSommet(Math.sqrt(19)).juste).toBe(true);
    expect(diagnosticDuSommet(Math.sqrt(19)).texte).toContain("4,359");
    expect(diagnosticDuSommet(Math.sqrt(19)).texte).toContain("4,32");
    expect(diagnosticDuSommet(19).juste).toBe(false);
  });
});

describe("l'épreuve", () => {
  it("lancée à 30 cm/s depuis le repos, la masse va jusqu'à 4,74 cm", () => {
    expect(AMPLITUDE_DE_L_EPREUVE).toBeCloseTo(4.743, 3);
    expect(DEFI_DU_LANCER.reponses.find((r) => r.id === "juste").texte).toBe("4,74 cm");
    for (const texte of Object.values(BILAN_DU_LANCER)) expect(texte).toContain("4,74 cm");
    // Pendant l'essai d'une seconde, la masse ne dépasse jamais cette distance.
    let plusLoin = 0;
    for (let t = 0; t <= DEFI_DU_LANCER.duree; t = t + 0.001) plusLoin = Math.max(plusLoin, positionDuLancer(t));
    expect(plusLoin).toBeCloseTo(4.743, 2);
    expect(positionDuLancer(0)).toBe(0);
  });

  it("une masse quatre fois plus lourde met deux fois plus de temps : 1,99 s", () => {
    expect(PERIODE_LOURDE).toBeCloseTo(1.987, 3);
    expect(PERIODE_LOURDE_DU_TABLEUR).toBeCloseTo(1.985, 3);
    expect(COEFFICIENT_LOURD).toBeCloseTo(1.975, 12);
    const [meme, double, quadruple] = DEFI_DE_LA_MASSE.reponses;
    // Ce que disent les bilans : après 0,99 s elle est de l'autre côté ; après 1,99 s et 3,97 s, revenue.
    expect(positionDeLaMasseLourde(meme.valeur)).toBeCloseTo(-5, 3);
    expect(positionDeLaMasseLourde(double.valeur)).toBeCloseTo(5, 3);
    expect(positionDeLaMasseLourde(quadruple.valeur)).toBeCloseTo(5, 3);
    expect(Object.keys(BILAN_DE_LA_MASSE)).toEqual(["meme", "double", "quadruple"]);
  });
});

describe("Giac et les textes", () => {
  it("chaque annonce a trois réponses, une commande et une clé de ligne", () => {
    for (const annonce of [ANNONCE_VITESSE, ANNONCE_CHANGEMENT, ANNONCE_CADENCE, ANNONCE_FORMULE]) {
      expect(annonce.reponses.length).toBe(3);
      expect(annonce.commande.length).toBeGreaterThan(5);
      expect(annonce.cle.startsWith("giac-")).toBe(true);
    }
  });

  it("la cadence citée dans les textes est la bonne : 6,32 rad/s", () => {
    expect(CADENCE).toBeCloseTo(6.325, 3);
    expect(CONSIGNES.formule).toContain("6,325");
  });

  it("la carte souvenir sait quelles lignes de la page montrer", () => {
    expect(TEXTES.carte.cles).toContain("regle");
    expect(TEXTES.carte.cles).toContain(ANNONCE_FORMULE.cle);
  });

  it("le pari a trois réponses, et un rappel pour chacune", () => {
    expect(TEXTES.pari.reponses.map((r) => r.id)).toEqual(Object.keys(RAPPEL_DU_PARI));
  });

  it("le cadre du graphique contient tout le film", () => {
    expect(CADRE.xMax).toBeCloseTo(1, 12);
    expect(LECTURES.every((x) => x >= CADRE.yMin && x <= CADRE.yMax)).toBe(true);
    expect(TEXTES_DU_GRAPHIQUE.film).toContain("colonne B");
  });

  it("les noms nouveaux n'apparaissent qu'à la trouvaille", () => {
    const avant = JSON.stringify([
      TEXTES.accroche, TEXTES.montage, TEXTES.carnet, TEXTES.pari, CONSIGNES, RAPPEL_DU_PARI, TEXTES_DU_GRAPHIQUE,
      ANNONCE_VITESSE, ANNONCE_CHANGEMENT, ANNONCE_CADENCE, ANNONCE_FORMULE,
      DEFI_DU_LANCER, BILAN_DU_LANCER, DEFI_DE_LA_MASSE, BILAN_DE_LA_MASSE,
      diagnosticDeLaRegle(4.277), diagnosticDuSommet(4.359), diagnosticDeLaFormule(calculerLaFeuille(feuilleFinie()))
    ]).toLowerCase();
    for (const mot of ["amplitude", "pulsation", "phase", "solution", "conditions initiales"]) {
      expect(avant).not.toContain(mot);
    }
    const trouvaille = JSON.stringify(TEXTES.trouvaille).toLowerCase();
    for (const mot of ["amplitude", "pulsation propre", "phase", "solution", "conditions initiales"]) {
      expect(trouvaille).toContain(mot);
    }
  });
});
