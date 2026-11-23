/*
  LES TESTS DES DONNÉES DE LA STATION B3
  ======================================
  Les textes de la station citent des nombres (« 6,29 rad/s », « 6,3 cm », « 0,894 kg/s »…).
  Ces tests vérifient que les nombres cités sont bien ceux que donne le calcul, et que les
  diagnostics du tableur disent juste ce qu'il faut pour une bonne et pour une mauvaise règle.
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  CADENCE_PROPRE, QUALITE, CADENCE_DE_LA_FEUILLE, CADENCES_A_MESURER, amplitudeParLaFormule, amplitudeParLeTableur,
  COLONNES, NOMBRE_D_IMAGES, DERNIERE_LIGNE, DUREE_DE_LA_FEUILLE, COLONNE_ATTENDUE, COEFFICIENTS, CIBLES, CONSIGNES, FONCTIONS,
  feuilleDeDepart, ligneDeLImage, instantDeLaLigne, colonne, diagnosticDuSupport, diagnosticDeLaMasse, amplitudeDeLaFeuille, EXTINCTION,
  CADENCES_A_ESSAYER, POINTS_DEMANDES, CADRE_DE_LA_COURBE, CADRE_DE_LA_FEUILLE, CADRE_DU_FROTTEMENT, courbeDeLaFormule,
  FROTTEMENTS, SANS_BOSSE, bossePour, qualitePour, lectureDeLaBosse, ANNONCE_BOSSE,
  FROTTEMENT_DU_DEFI, DEFI_DE_LA_BOSSE, BILAN_DE_LA_BOSSE, DEFI_DU_FROTTEMENT, BILAN_DU_FROTTEMENT,
  SANS_BOSSE_DU_DEFI, courbeDeLaMasseLourde,
  TEXTES, RAPPEL_DU_PARI, TEXTES_DU_GRAPHIQUE, support, masseInstallee, masseDepuisLeRepos
} from "./donnees.js";
import { calculerLaFeuille, recopierVersLeBas } from "../../lib/tableur.js";

// Les deux formules que le joueur doit écrire, telles que la consigne les donne.
const FORMULE_DU_SUPPORT = "=cos(6,29×A2)";
const REGLE_DE_LA_MASSE = "=(2×C3−0,975×C2−0,1×(C3−B3))÷1,025";

// Une feuille où le joueur a écrit et recopié ces deux formules (ou d'autres, pour les erreurs).
function feuilleFinie(regle = REGLE_DE_LA_MASSE, formuleDuSupport = FORMULE_DU_SUPPORT) {
  let feuille = { ...feuilleDeDepart(), B2: formuleDuSupport, C4: regle };
  feuille = recopierVersLeBas(feuille, "B2", CIBLES.support.finDeRecopie);
  feuille = recopierVersLeBas(feuille, "C4", CIBLES.masse.finDeRecopie);
  return feuille;
}

describe("le montage et la mesure", () => {
  it("le ressort du jeu : 6,32 rad/s, et un facteur de qualité de 6,3 avec 0,1 kg/s", () => {
    expect(CADENCE_PROPRE).toBeCloseTo(6.325, 3);
    expect(QUALITE).toBeCloseTo(6.32, 2);
    expect(TEXTES.carnet.paragraphes.join(" ")).toContain("6,32 rad/s");
    expect(TEXTES.carnet.paragraphes.join(" ")).toContain("6,3");
  });

  it("les trois cadences de la mesure donnent 1,1 cm, 6,3 cm et 0,7 cm", () => {
    expect(CADENCES_A_MESURER).toEqual([2, 6.29, 10]);
    expect(amplitudeParLaFormule(2)).toBeCloseTo(1.1, 1);
    expect(amplitudeParLaFormule(6.29)).toBeCloseTo(6.3, 1);
    expect(amplitudeParLaFormule(10)).toBeCloseTo(0.7, 1);
    expect(RAPPEL_DU_PARI.toujours).toContain("0,7 cm");
  });

  it("le mouvement installé reste entre les deux butées", () => {
    const amplitude = amplitudeParLaFormule(6.29);
    for (let t = 0; t < 2; t = t + 0.01) {
      expect(Math.abs(masseInstallee(6.29, t))).toBeLessThanOrEqual(amplitude + 1e-9);
      expect(Math.abs(support(6.29, t))).toBeLessThanOrEqual(1);
    }
  });
});

describe("le tableur de la station", () => {
  it("a trois colonnes et deux cents lignes : dix secondes", () => {
    expect(COLONNES.map((c) => c.lettre)).toEqual(["A", "B", "C"]);
    expect(NOMBRE_D_IMAGES).toBe(200);
    expect(DERNIERE_LIGNE).toBe(201);
    expect(DUREE_DE_LA_FEUILLE).toBeCloseTo(10, 12);
    expect(ligneDeLImage(199)).toBe(201);
    expect(instantDeLaLigne(201)).toBeCloseTo(9.95, 12);
    expect(FONCTIONS).toEqual(["cos"]);
  });

  it("la feuille de départ donne les instants et les deux premières images de la masse", () => {
    const feuille = feuilleDeDepart();
    expect(feuille.A2).toBe("0,00");
    expect(feuille.A201).toBe("9,95");
    expect(feuille.C2).toBe("0,00");
    expect(feuille.C3).toBe("0,05");
    expect("B2" in feuille).toBe(false);
    expect("C4" in feuille).toBe(false);
  });

  it("la règle écrite dans la consigne a les bons coefficients", () => {
    expect(COEFFICIENTS.a).toBeCloseTo(0.1, 12);
    expect(COEFFICIENTS.moins).toBeCloseTo(0.975, 12);
    expect(COEFFICIENTS.plus).toBeCloseTo(1.025, 12);
    expect(CONSIGNES.regle).toContain("0,975");
    expect(CONSIGNES.regle).toContain("0,1 × (C3 − B3)");
    expect(CONSIGNES.regle).toContain("1,025");
    expect(CONSIGNES.support).toContain("cos(6,29 × A2)");
  });

  it("les deux formules de la consigne, recopiées, donnent la colonne attendue", () => {
    const valeurs = calculerLaFeuille(feuilleFinie());
    expect(valeurs.B2).toBe(1);
    expect(valeurs.C4).toBeCloseTo(COLONNE_ATTENDUE[2], 6);
    const masse = colonne(valeurs, "C");
    for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) expect(masse[n]).toBeCloseTo(COLONNE_ATTENDUE[n], 6);
    expect(diagnosticDuSupport(valeurs)).toMatchObject({ juste: true, complete: true });
    expect(diagnosticDeLaMasse(valeurs)).toMatchObject({ juste: true, complete: true });
  });

  it("sur les cinquante dernières lignes, la masse va à 6,3 cm, comme sur le montage", () => {
    const masse = colonne(calculerLaFeuille(feuilleFinie()), "C");
    expect(amplitudeDeLaFeuille(masse)).toBeCloseTo(6.32, 2);
    expect(EXTINCTION).toBeCloseTo(2, 12);
  });

  it("la colonne reste près de la vraie masse : le témoin ne s'en écarte pas de plus de 4 mm", () => {
    let plusGrandEcart = 0;
    for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) {
      plusGrandEcart = Math.max(plusGrandEcart, Math.abs(COLONNE_ATTENDUE[n] - masseDepuisLeRepos(CADENCE_DE_LA_FEUILLE, n * 0.05)));
    }
    expect(plusGrandEcart).toBeLessThan(0.4);
  });
});

describe("les diagnostics", () => {
  it("suit la colonne du support : vide, juste mais pas recopiée, recopiée", () => {
    expect(diagnosticDuSupport(calculerLaFeuille(feuilleDeDepart())).juste).toBe(false);
    const seule = calculerLaFeuille({ ...feuilleDeDepart(), B2: FORMULE_DU_SUPPORT });
    expect(diagnosticDuSupport(seule)).toMatchObject({ juste: true, complete: false });
    // Une cadence fausse donne bien 1 à l'instant 0, mais se voit dès la ligne suivante.
    const fausse = calculerLaFeuille(recopierVersLeBas({ ...feuilleDeDepart(), B2: "=cos(6×A2)" }, "B2", 201));
    const diagnostic = diagnosticDuSupport(fausse);
    expect(diagnostic).toMatchObject({ juste: false, complete: true });
    expect(diagnostic.texte).toContain("À la ligne 3");
  });

  it("reconnaît la bonne règle dès la case C4, avant la recopie", () => {
    const valeurs = calculerLaFeuille({ ...recopierVersLeBas({ ...feuilleDeDepart(), B2: FORMULE_DU_SUPPORT }, "B2", 201), C4: REGLE_DE_LA_MASSE });
    expect(diagnosticDeLaMasse(valeurs)).toMatchObject({ juste: true, complete: false });
    expect(diagnosticDeLaMasse(valeurs).texte).toContain("0,185");
  });

  it("une règle sans frottement donne presque le même C4, mais quitte la règle plus bas", () => {
    // Sans l'huile : la colonne ne se calme jamais.
    const sansHuile = calculerLaFeuille(feuilleFinie("=2×C3−C2−0,1×(C3−B3)"));
    const diagnostic = diagnosticDeLaMasse(sansHuile);
    expect(diagnostic).toMatchObject({ juste: false, complete: true });
    expect(diagnostic.texte).toContain("quitte la règle à la ligne");
    // Et sa masse va bien plus loin que 6,3 cm.
    expect(amplitudeDeLaFeuille(colonne(sansHuile, "C"))).toBeGreaterThan(10);
  });
});

describe("la courbe et le frottement", () => {
  it("les cadences à essayer entourent la bosse, et il en faut cinq", () => {
    expect(CADENCES_A_ESSAYER.some((c) => c < 6.29)).toBe(true);
    expect(CADENCES_A_ESSAYER.some((c) => c > 6.29)).toBe(true);
    expect(POINTS_DEMANDES).toBeLessThanOrEqual(CADENCES_A_ESSAYER.length);
  });

  it("le tableur prolongé donne 6,4 cm à 6,29 rad/s, et tous ses points tiennent dans le cadre", () => {
    expect(amplitudeParLeTableur(6.29)).toBeCloseTo(6.42, 2);
    for (const cadence of [CADENCE_DE_LA_FEUILLE, ...CADENCES_A_ESSAYER]) {
      const amplitude = amplitudeParLeTableur(cadence);
      expect(amplitude).toBeLessThan(CADRE_DE_LA_COURBE.yMax);
      expect(cadence).toBeLessThan(CADRE_DE_LA_COURBE.xMax);
    }
    expect(CADRE_DE_LA_FEUILLE.xMax).toBe(10);
  });

  it("la courbe de la formule a son sommet à 6,28 rad/s, haut de 6,3 cm", () => {
    const courbe = courbeDeLaFormule();
    const sommet = courbe.reduce((meilleur, point) => (point.y > meilleur.y ? point : meilleur));
    expect(sommet.x).toBeCloseTo(6.3, 1);
    expect(sommet.y).toBeCloseTo(6.34, 1);
    expect(bossePour(0.1).cadence).toBeCloseTo(6.285, 3);
  });

  it("le curseur du frottement va de 0,063 à 1,265 kg/s, et la bosse disparaît à 0,894", () => {
    expect(FROTTEMENTS[0]).toBe(0.0632);
    expect(lectureDeLaBosse(0.0632)).toContain("Frottement 0,063 kg/s, facteur de qualité 10,0");
    expect(lectureDeLaBosse(0.0632)).toContain("haute de 10,0 cm");
    expect(FROTTEMENTS.at(-1)).toBe(1.265);
    expect(SANS_BOSSE).toBeCloseTo(0.894, 3);
    expect(qualitePour(0.063)).toBeCloseTo(10, 0);
    expect(lectureDeLaBosse(0.1)).toContain("Bosse à 6,28 rad/s, haute de 6,3 cm");
    expect(lectureDeLaBosse(0.632)).toContain("Bosse à 4,48 rad/s, haute de 1,16 cm");
    expect(lectureDeLaBosse(0.894)).toContain("Pas de bosse");
    expect(lectureDeLaBosse(1.265)).toContain("Pas de bosse");
    // Toutes les courbes tiennent dans le cadre.
    for (const frottement of FROTTEMENTS) {
      expect(Math.max(...courbeDeLaFormule(frottement).map((point) => point.y))).toBeLessThan(CADRE_DU_FROTTEMENT.yMax);
    }
  });
});

describe("l'épreuve", () => {
  it("avec 0,316 kg/s, la bosse est à 5,92 rad/s et haute de 2,1 cm", () => {
    const b = bossePour(FROTTEMENT_DU_DEFI);
    expect(b.cadence).toBeCloseTo(5.92, 2);
    expect(b.hauteur).toBeCloseTo(2.07, 2);
    const juste = DEFI_DE_LA_BOSSE.reponses.find((r) => r.id === "juste");
    expect(juste.texte).toBe("À 5,92 rad/s, haute de 2,1 cm");
    // Le tableur, refait à cette cadence, tombe sur la prévision à 0,1 cm près.
    expect(amplitudeParLeTableur(juste.cadence, FROTTEMENT_DU_DEFI)).toBeCloseTo(juste.hauteur, 1);
    expect(Object.keys(BILAN_DE_LA_BOSSE)).toEqual(DEFI_DE_LA_BOSSE.reponses.map((r) => r.id));
  });

  it("avec 0,632 kg/s la courbe dépasse encore le support (1,16 cm) ; avec 0,894, plus jamais", () => {
    expect(Math.max(...courbeDeLaFormule(0.632).map((point) => point.y))).toBeCloseTo(1.16, 2);
    expect(Math.max(...courbeDeLaFormule(0.894).map((point) => point.y))).toBeLessThanOrEqual(1.0001);
  });

  it("pour 400 g, il faut 1,79 kg/s : deux fois plus, pas quatre", () => {
    expect(SANS_BOSSE_DU_DEFI).toBeCloseTo(1.789, 3);
    expect(SANS_BOSSE_DU_DEFI / SANS_BOSSE).toBeCloseTo(2, 12);
    const [comme, juste, quatre] = DEFI_DU_FROTTEMENT.reponses;
    // Le frottement de 100 g ne suffit plus : la masse lourde monte à 1,51 cm vers 2,7 rad/s.
    const courbe = courbeDeLaMasseLourde(comme.frottement);
    const sommet = courbe.reduce((a, b) => (b.y > a.y ? b : a));
    expect(sommet.y).toBeCloseTo(1.51, 2);
    expect(sommet.x).toBeCloseTo(2.7, 1);
    expect(BILAN_DU_FROTTEMENT.comme).toContain("1,51 cm");
    expect(BILAN_DU_FROTTEMENT.comme).toContain("2,7 rad/s");
    // La bonne réponse et la trop forte ne dépassent jamais le support.
    for (const reponse of [juste, quatre]) {
      expect(Math.max(...courbeDeLaMasseLourde(reponse.frottement).map((point) => point.y))).toBeLessThanOrEqual(1.0000001);
    }
    expect(juste.texte).toContain("1,79");
    expect(quatre.texte).toContain("3,58");
    for (const texte of Object.values(BILAN_DU_FROTTEMENT)) expect(texte).toContain("1,79 kg/s");
    expect(Object.keys(BILAN_DU_FROTTEMENT)).toEqual(DEFI_DU_FROTTEMENT.reponses.map((r) => r.id));
  });
});

describe("Giac et les textes", () => {
  it("l'annonce a trois réponses, une commande et une clé de ligne", () => {
    expect(ANNONCE_BOSSE.reponses.length).toBe(3);
    expect(ANNONCE_BOSSE.commande).toBe("solve(diff((w0^2-W^2)^2+4*la^2*W^2,W)=0,W)");
    expect(TEXTES.carte.cles).toContain(ANNONCE_BOSSE.cle);
  });

  it("le pari a trois réponses, et un rappel pour chacune", () => {
    expect(TEXTES.pari.reponses.map((r) => r.id)).toEqual(Object.keys(RAPPEL_DU_PARI));
  });

  it("la carte souvenir dit vrai : 6,28 pour 6,32, et 4,48 avec 0,632 kg/s", () => {
    expect(TEXTES.carte.reponse).toContain("6,28 rad/s");
    expect(TEXTES.carte.reponse).toContain("4,48");
    expect(bossePour(0.1).cadence.toFixed(2)).toBe("6.28");
    expect(bossePour(0.632).cadence.toFixed(2)).toBe("4.48");
    expect(CADENCE_PROPRE.toFixed(2)).toBe("6.32");
  });

  it("les noms nouveaux n'apparaissent qu'à la trouvaille", () => {
    const avant = JSON.stringify([
      TEXTES.accroche, TEXTES.montage, TEXTES.carnet, TEXTES.pari, CONSIGNES, RAPPEL_DU_PARI, TEXTES_DU_GRAPHIQUE,
      ANNONCE_BOSSE, DEFI_DE_LA_BOSSE, BILAN_DE_LA_BOSSE, DEFI_DU_FROTTEMENT, BILAN_DU_FROTTEMENT,
      lectureDeLaBosse(0.1), lectureDeLaBosse(1.265),
      diagnosticDuSupport(calculerLaFeuille(feuilleFinie())), diagnosticDeLaMasse(calculerLaFeuille(feuilleFinie()))
    ]).toLowerCase();
    for (const mot of ["résonance", "transitoire", "permanent"]) {
      expect(avant).not.toContain(mot);
    }
    const trouvaille = JSON.stringify(TEXTES.trouvaille).toLowerCase();
    for (const mot of ["résonance", "régime transitoire", "régime permanent"]) {
      expect(trouvaille).toContain(mot);
    }
  });
});
