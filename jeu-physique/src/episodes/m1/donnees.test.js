/*
  TESTS DE L'ÉPISODE M1 : LES DONNÉES DU CONCEPTEUR
  =================================================
  Ces tests vérifient que les nombres choisis pour l'épisode disent bien ce que le
  scénario annonce (LIGNE-MESURE.md, section 3), et que chaque valeur porte la bonne origine.
*/
import { describe, it, expect } from "vitest";
import { ORIGINES, genealogie } from "../../lib/valeurs.js";
import { enBaseSoixante } from "../../lib/geoplan.js";
import {
  COTE_A, COTE_B, LIGNES_LISIBLES, NOMBRE_DE_LIGNES, QUESTION_DU_CARRE, QUESTION_DU_COTE,
  REPONSES_DU_PARI, RAPPEL_DU_PARI,
  creerPetitCarre, creerCadre, creerCoin, creerGrandCarre, creerSomme, creerAngle, creerCotes, creerGrandCarreSousAngle
} from "./donnees.js";

describe("M1 : la tablette", () => {
  it("porte quinze lignes, dont trois sont traduites : la 1, la 5 et la 11", () => {
    expect(NOMBRE_DE_LIGNES).toBe(15);
    expect(LIGNES_LISIBLES.map((ligne) => ligne.numero)).toEqual([1, 5, 11]);
  });

  it("sur chaque ligne traduite, la longueur que le scribe n'a pas écrite est un nombre entier", () => {
    // La longueur manquante au carré vaut diagonale² − largeur² : 120, 72 et 60.
    const longueurs = LIGNES_LISIBLES.map((ligne) => Math.sqrt(ligne.diagonale ** 2 - ligne.largeur ** 2));
    expect(longueurs).toEqual([120, 72, 60]);
  });

  it("la ligne 1 s'écrit 1 ; 59 et 2 ; 49 en base soixante", () => {
    expect(enBaseSoixante(LIGNES_LISIBLES[0].largeur)).toEqual([1, 59]);
    expect(enBaseSoixante(LIGNES_LISIBLES[0].diagonale)).toEqual([2, 49]);
  });
});

describe("M1 : les questions", () => {
  it("chaque question à choix a exactement une bonne réponse, présente dans sa liste", () => {
    for (const question of [QUESTION_DU_CARRE, QUESTION_DU_COTE]) {
      expect(question.reponses.filter((reponse) => reponse.id === question.bonne).length).toBe(1);
    }
  });

  it("la première question pose 6, 9 ou 12 carreaux", () => {
    expect(QUESTION_DU_CARRE.reponses.map((reponse) => reponse.pose)).toEqual([6, 9, 12]);
  });

  it("chaque réponse du pari a sa phrase de rappel", () => {
    for (const reponse of REPONSES_DU_PARI) {
      expect(typeof RAPPEL_DU_PARI[reponse.id]).toBe("string");
    }
  });
});

describe("M1 : les valeurs et leur origine", () => {
  it("les deux petits carrés sont comptés : 9 et 16 carreaux", () => {
    const a = creerPetitCarre("a");
    const b = creerPetitCarre("b");
    expect([a.nombre, b.nombre]).toEqual([COTE_A * COTE_A, COTE_B * COTE_B]);
    expect(a.origine).toBe(ORIGINES.COMPTEE);
    expect(b.origine).toBe(ORIGINES.COMPTEE);
  });

  it("le grand carré vaut 25, calculé à partir de deux valeurs comptées", () => {
    const cadre = creerCadre();
    const coin = creerCoin();
    const grand = creerGrandCarre(cadre, coin);
    expect(grand.nombre).toBe(25);
    expect(grand.nombre).toBe(cadre.nombre - 4 * coin.nombre);
    expect(grand.origine).toBe(ORIGINES.CALCULEE);
    // La généalogie remonte jusqu'aux valeurs de départ : ici, deux valeurs comptées.
    expect(genealogie(grand).map((valeur) => valeur.origine)).toEqual([ORIGINES.COMPTEE, ORIGINES.COMPTEE]);
  });

  it("la somme des deux petits carrés égale le grand carré : 9 + 16 = 25", () => {
    const somme = creerSomme(creerPetitCarre("a"), creerPetitCarre("b"));
    expect(somme.nombre).toBe(creerGrandCarre(creerCadre(), creerCoin()).nombre);
  });

  it("quand l'angle n'est plus droit, le grand carré est calculé à partir de l'angle lu", () => {
    const ferme = creerGrandCarreSousAngle(creerAngle(80), creerCotes());
    const ouvert = creerGrandCarreSousAngle(creerAngle(100), creerCotes());
    expect(ferme.nombre).toBeCloseTo(20.8, 1);
    expect(ouvert.nombre).toBeCloseTo(29.2, 1);
    expect(ferme.origine).toBe(ORIGINES.CALCULEE);
    // Parmi ses ancêtres : les deux côtés admis, et l'angle lu.
    expect(genealogie(ferme).map((valeur) => valeur.origine).sort()).toEqual([ORIGINES.ADMISE, ORIGINES.ADMISE, ORIGINES.LUE]);
  });
});

// ---- Deuxième partie de l'épisode (22 novembre 2026) ---------------------------------------
import { rencontreDesBaguettes, angleEntre, coinsDuCadre, deplacer, couverture } from "../../lib/geoplan.js";
import {
  JEUX_DE_BAGUETTES, GLISSEMENTS_DU_DECOUPAGE, MOTS_DE_LA_PHRASE, ORDRE_PROPOSE, TUILES_DE_LA_FORMULE,
  GESTES_POUR_ISOLER_C, GESTES_POUR_ISOLER_B, MORCEAUX_DE_LOGIQUE, PHRASES_A_TROUVER, jugerLaPhrase,
  LIGNE_DU_DEFI, LIGNES_AU_CHOIX, LIGNE_FAUTIVE, FORMULES_DU_CARNET, ECRAN_D_EXEMPLE, CM_PAR_POUCE,
  creerNombreDeLaTablette, creerLongueurManquante, creerCoteDEcran, creerDiagonaleDEcran, creerDiagonaleEnPouces,
  REPONSES_DE_LA_PORTE
} from "./donnees.js";
import { PASTILLES, VRAI_OU_LEGENDE, SOURCES_DE_LA_CARTE } from "./histoire.js";

describe("M1, seconde partie : les baguettes et le découpage", () => {
  it("les baguettes 5, 12, 13 se rejoignent à angle droit ; les baguettes 4, 5, 6 non", () => {
    const [premier, second] = JEUX_DE_BAGUETTES;
    expect(rencontreDesBaguettes(premier.gauche, premier.droite, premier.base)).not.toBe(null);
    expect(angleEntre(premier.gauche, premier.droite, premier.base)).toBeCloseTo(90, 9);
    expect(rencontreDesBaguettes(second.gauche, second.droite, second.base)).not.toBe(null);
    expect(Math.abs(angleEntre(second.gauche, second.droite, second.base) - 90)).toBeGreaterThan(5);
  });

  it("les deux glissements du découpage libèrent 16 + 9 carreaux, sans chevauchement", () => {
    const coins = coinsDuCadre(COTE_A, COTE_B);
    const pieces = coins.map((coin, numero) => {
      const cible = GLISSEMENTS_DU_DECOUPAGE[numero];
      return cible === null ? coin : deplacer(coin, cible.dx, cible.dy);
    });
    const cases = couverture(pieces, COTE_A + COTE_B);
    expect(cases.filter((c) => c.compte >= 2).length).toBe(0);
    expect(cases.filter((c) => c.compte === 0).length / 4).toBe(COTE_A * COTE_A + COTE_B * COTE_B);
    // Deux triangles glissent, deux restent en place.
    expect(GLISSEMENTS_DU_DECOUPAGE.filter((cible) => cible !== null).length).toBe(2);
  });
});

describe("M1, seconde partie : la formule", () => {
  it("les morceaux de la phrase sont tous proposés, dans un ordre mélangé", () => {
    // [...liste].sort() range une copie de la liste, sans toucher à l'original.
    expect([...ORDRE_PROPOSE].sort()).toEqual(MOTS_DE_LA_PHRASE.map((mot, numero) => numero));
    expect(ORDRE_PROPOSE).not.toEqual(MOTS_DE_LA_PHRASE.map((mot, numero) => numero));
  });

  it("les tuiles des carrés valent 9, 16 et 25 sur le triangle 3, 4, 5", () => {
    const valeurs = TUILES_DE_LA_FORMULE.filter((tuile) => tuile.valeur !== undefined).map((tuile) => tuile.valeur);
    expect(valeurs).toEqual([9, 16, 25]);
    expect(valeurs[0] + valeurs[1]).toBe(valeurs[2]);
  });

  it("à chaque étape des gestes, il y a exactement un bon geste, et il est vérifiable par Giac", () => {
    for (const etape of [...GESTES_POUR_ISOLER_C, ...GESTES_POUR_ISOLER_B]) {
      const bons = etape.gestes.filter((geste) => geste.bon);
      expect(bons.length).toBe(1);
      expect(bons[0].verifications.length).toBeGreaterThan(0);
      // Les autres gestes ont tous leur conséquence à montrer.
      for (const geste of etape.gestes.filter((g) => !g.bon)) {
        expect(typeof geste.consequence).toBe("string");
      }
    }
  });

  it("les formules obtenues donnent les bons côtés sur le triangle 3, 4, 5", () => {
    expect(Math.sqrt(3 * 3 + 4 * 4)).toBe(5);          // c = √(a² + b²)
    expect(Math.sqrt(5 * 5 - 3 * 3)).toBe(4);          // b = √(c² − a²)
  });
});

describe("M1, seconde partie : les phrases « si…, alors… »", () => {
  const [droit, pasDroit, egal, pasEgal] = MORCEAUX_DE_LOGIQUE;

  it("quatre phrases sont vraies, quatre sont fausses", () => {
    expect(jugerLaPhrase(droit, egal).vraie).toBe(true);
    expect(jugerLaPhrase(egal, droit).vraie).toBe(true);
    expect(jugerLaPhrase(pasEgal, pasDroit).vraie).toBe(true);
    expect(jugerLaPhrase(pasDroit, pasEgal).vraie).toBe(true);
    expect(jugerLaPhrase(droit, pasEgal).vraie).toBe(false);
    expect(jugerLaPhrase(pasDroit, egal).vraie).toBe(false);
    expect(jugerLaPhrase(egal, pasDroit).vraie).toBe(false);
    expect(jugerLaPhrase(pasEgal, droit).vraie).toBe(false);
  });

  it("une phrase qui ne parle que de l'angle, ou que des carrés, n'est ni vraie ni fausse", () => {
    expect(jugerLaPhrase(droit, pasDroit).vraie).toBe(null);
    expect(jugerLaPhrase(egal, egal).vraie).toBe(null);
  });

  it("il y a assez de phrases vraies pour finir la scène", () => {
    expect(PHRASES_A_TROUVER).toBeLessThanOrEqual(4);
  });
});

describe("M1, seconde partie : le défi", () => {
  it("sur les lignes du défi, largeur² + longueur² = diagonale²", () => {
    for (const ligne of [LIGNE_DU_DEFI, ...LIGNES_AU_CHOIX]) {
      expect(ligne.largeur ** 2 + ligne.longueur ** 2).toBe(ligne.diagonale ** 2);
    }
  });

  it("ligne 9 : 541 ne donne pas un rectangle, 481 en donne un, et un seul clou les sépare", () => {
    const l = LIGNE_FAUTIVE;
    expect(l.largeurEcrite ** 2 + l.longueur ** 2).not.toBe(l.diagonale ** 2);
    expect(l.largeurCorrigee ** 2 + l.longueur ** 2).toBe(l.diagonale ** 2);
    expect(Number.isInteger(Math.sqrt(l.diagonale ** 2 - l.largeurEcrite ** 2))).toBe(false);
    // 541 = 9 × 60 + 1 et 481 = 8 × 60 + 1 : un clou de différence dans le premier chiffre.
    expect(enBaseSoixante(l.largeurEcrite)).toEqual([9, 1]);
    expect(enBaseSoixante(l.largeurCorrigee)).toEqual([8, 1]);
  });

  it("une seule formule du carnet est la bonne", () => {
    expect(FORMULES_DU_CARNET.filter((formule) => formule.bonne).length).toBe(1);
  });

  it("la longueur de la ligne 1 est calculée à partir de deux nombres admis", () => {
    const largeur = creerNombreDeLaTablette(119, 1, "largeur");
    const diagonale = creerNombreDeLaTablette(169, 1, "diagonale");
    const longueur = creerLongueurManquante(120, largeur, diagonale);
    expect(largeur.origine).toBe(ORIGINES.ADMISE);
    expect(longueur.origine).toBe(ORIGINES.CALCULEE);
    expect(longueur.decimales).toBe(0);
    expect(creerLongueurManquante(546.516, largeur, diagonale).decimales).toBe(3);
  });

  it("l'écran d'exemple mesure bien 6,1 pouces", () => {
    const largeur = creerCoteDEcran(ECRAN_D_EXEMPLE.largeur, "largeur", false);
    const hauteur = creerCoteDEcran(ECRAN_D_EXEMPLE.hauteur, "hauteur", false);
    const diagonale = creerDiagonaleDEcran(Math.hypot(largeur.nombre, hauteur.nombre), largeur, hauteur);
    const pouces = creerDiagonaleEnPouces(diagonale);
    expect(largeur.origine).toBe(ORIGINES.LUE);
    expect(diagonale.nombre).toBeCloseTo(15.49, 2);
    expect(pouces.nombre).toBeCloseTo(6.1, 2);
    expect(CM_PAR_POUCE).toBe(2.54);
  });
});

describe("M1, seconde partie : la trouvaille, la carte, la porte", () => {
  it("chaque pastille a un terme et une origine ; chaque carte « vrai ou légende ? » a son verdict", () => {
    for (const pastille of PASTILLES) {
      expect(pastille.terme.length).toBeGreaterThan(0);
      expect(pastille.origine.length).toBeGreaterThan(0);
    }
    for (const carte of VRAI_OU_LEGENDE) {
      expect(["vrai", "legende"]).toContain(carte.reponse);
      expect(carte.explication.length).toBeGreaterThan(0);
    }
  });

  it("chaque source dit ce qu'elle affirme, d'où elle vient et quand elle a été lue", () => {
    for (const source of SOURCES_DE_LA_CARTE) {
      expect(source.affirmation && source.source && source.consulteLe).toBeTruthy();
    }
  });

  it("la porte propose trois paris", () => {
    expect(REPONSES_DE_LA_PORTE.length).toBe(3);
  });
});
