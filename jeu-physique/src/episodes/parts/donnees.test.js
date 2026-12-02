/*
  ÎLE « LES PARTS DU GÂTEAU » — LES TEXTES DISENT-ILS LA MÊME CHOSE QUE LES CALCULS ?
  ===================================================================================
  Les écrans affichent des phrases écrites à la main (« 3/4 = 6/8 », « 18 dossards »). Ces
  tests refont chaque calcul avec src/lib/parts.js : si un nombre change dans donnees.js sans
  que la phrase suive, un test tombe.
*/
import { describe, it, expect } from "vitest";
import {
  fraction, ecrire, sontEgales, comparer, recouper, ranger, partsDesCoupes, tailleDeLaPart,
  sontDesPartsEgales, fractionDUnNombre, fractionDUneQuantite, partager, jugerLaMarque
} from "../../lib/parts.js";
import { carteDeLEtape } from "../../ocean/ocean.js";
import { LIGNES_DES_NOMBRES } from "../../carte/lignes-des-nombres.js";
import {
  ACCROCHES, MOTS, INVITES, PARI_1, SERVICES, jugerLeService, PIEGE_1,
  MA_PART, SA_PART, PARI_2, JUMELLE, RECOUPE, PIEGE_2,
  LE_TIERS, LE_QUART, PARI_3, A_RANGER, DUEL, PIEGE_3,
  A_PLACER, RELECTURE_DE_LA_MARQUE, jugerLeTrait, POSES, PIEGE_4, PLIS_DE_LA_LOUPE,
  CLASSE, LES_JOUEURS, PARI_5, PRISES, jugerLaPrise, PIEGE_5
} from "./donnees.js";
import { PASTILLES, SOURCES } from "./histoire.js";

const ETAPES = ["parts1", "parts2", "parts3", "parts4", "parts5"];

describe("le moule des cinq étapes", () => {
  it("chaque étape a son accroche, ses mots et sa carte de l'océan", () => {
    for (const nom of ETAPES) {
      expect(ACCROCHES[nom].length, nom).toBeGreaterThanOrEqual(2);
      expect(MOTS[nom].length, nom).toBeGreaterThanOrEqual(2);
      expect(carteDeLEtape(nom), nom).not.toBeNull();
    }
  });

  it("les titres de l'île sont ceux de la carte du jeu", () => {
    const ile = LIGNES_DES_NOMBRES.find((ligne) => ligne.cle === "parts");
    for (const nom of ETAPES) {
      const etape = ile.episodes.find((episode) => episode.id === nom);
      expect(carteDeLEtape(nom).titre, nom).toBe(etape.titre);
    }
  });

  it("chaque pari a trois réponses, dont la bonne, et une relecture par réponse", () => {
    for (const pari of [PARI_1, PARI_2, PARI_3, PARI_5]) {
      expect(pari.reponses).toHaveLength(3);
      const noms = pari.reponses.map((reponse) => reponse.id);
      expect(noms).toContain(pari.bonne);
      expect(Object.keys(pari.relectures).sort()).toEqual([...noms].sort());
      expect(pari.relectures[pari.bonne].startsWith("Oui")).toBe(true);
    }
  });

  it("chaque piège a une relecture par réponse", () => {
    for (const piege of [PIEGE_1, PIEGE_2, PIEGE_5]) {
      const noms = piege.reponses.map((reponse) => reponse.id);
      expect(noms).toContain(piege.bonne);
      expect(Object.keys(piege.relectures).sort()).toEqual([...noms].sort());
    }
  });
});

describe("étape 1, la dernière part", () => {
  it("six invités : la part qui reste est un sixième", () => {
    expect(INVITES).toBe(6);
    expect(PARI_1.bonne).toBe("sixieme");
    expect(carteDeLEtape("parts1").regle).toContain("1/6");
  });

  it("un quart de tarte : 1 part sur 4 est juste, 2 sur 8 aussi, 1 sur 3 non", () => {
    const quart = SERVICES[0];
    expect(jugerLeService(1, 4, quart).juste).toBe(true);
    expect(jugerLeService(2, 8, quart).juste).toBe(true);
    expect(jugerLeService(2, 8, quart).texte).toContain("coup d'avance");
    expect(jugerLeService(3, 12, quart).juste).toBe(true);
    expect(jugerLeService(1, 3, quart).juste).toBe(false);
    expect(jugerLeService(4, 4, quart).juste).toBe(false);
    expect(jugerLeService(0, 4, quart).juste).toBe(false);
  });

  it("trois huitièmes de pizza : 3 parts sur 8, rien d'autre de 2 à 12 parts", () => {
    const defi = SERVICES[1];
    for (let parts = 2; parts <= 12; parts += 1) {
      for (let prises = 0; prises <= parts; prises += 1) {
        const attendu = parts === 8 && prises === 3;
        expect(jugerLeService(prises, parts, defi).juste, prises + "/" + parts).toBe(attendu);
      }
    }
  });

  it("le piège : quatre morceaux inégaux, et celui qu'on montre est plus petit qu'un quart", () => {
    const morceaux = partsDesCoupes(PIEGE_1.coupes);
    expect(morceaux).toHaveLength(4);
    expect(sontDesPartsEgales(morceaux)).toBe(false);
    expect(tailleDeLaPart(morceaux[PIEGE_1.rang])).toBeLessThan(0.25);
    expect(PIEGE_1.bonne).toBe("non");
    expect(PIEGE_1.relectures.non).toContain("plus petit qu'un quart");
  });
});

describe("étape 2, deux pizzas", () => {
  it("2 parts sur 4 et 4 parts sur 8 : pareil", () => {
    expect(sontEgales(MA_PART, SA_PART)).toBe(true);
    expect(PARI_2.bonne).toBe("pareil");
    expect(ecrire(recouper(fraction(1, 2)))).toBe("2/4");
    expect(ecrire(recouper(recouper(fraction(1, 2))))).toBe("4/8");
  });

  it("la jumelle de 1/3 : une seule candidate, celle que la relecture approuve", () => {
    const jumelles = JUMELLE.candidates.filter((candidate) => sontEgales(candidate, JUMELLE.modele));
    expect(jumelles.map(ecrire)).toEqual(["2/6"]);
    expect(JUMELLE.relectures["2/6"].startsWith("Oui")).toBe(true);
    for (const candidate of JUMELLE.candidates) {
      expect(JUMELLE.relectures[ecrire(candidate)], ecrire(candidate)).toBeDefined();
      // Les deux fausses jumelles sont plus grandes que 1/3, comme le disent leurs relectures.
      if (!sontEgales(candidate, JUMELLE.modele)) expect(comparer(candidate, JUMELLE.modele)).toBe(1);
    }
  });

  it("3/4 recoupé en deux : 6/8", () => {
    const juste = ecrire(recouper(RECOUPE.depart, RECOUPE.fois));
    expect(juste).toBe("6/8");
    expect(RECOUPE.reponses.map(ecrire)).toContain(juste);
    expect(RECOUPE.relectures[juste].startsWith("Oui")).toBe(true);
    for (const reponse of RECOUPE.reponses) expect(RECOUPE.relectures[ecrire(reponse)]).toBeDefined();
  });

  it("le piège : 2/4 et 3/8 ne sont pas égales, il manque un huitième", () => {
    expect(sontEgales(PIEGE_2.a, PIEGE_2.b)).toBe(false);
    expect(ecrire(recouper(PIEGE_2.a))).toBe("4/8");
    expect(PIEGE_2.bonne).toBe("non");
  });
});

describe("étape 3, le plus gros morceau", () => {
  it("le tiers est plus gros que le quart", () => {
    expect(comparer(LE_TIERS, LE_QUART)).toBe(1);
    expect(PARI_3.bonne).toBe("tiers");
  });

  it("à ranger : 1/8, 1/4, 1/2, et l'écran ne les montre pas déjà rangées", () => {
    const rangees = ranger(A_RANGER.fractions).map(ecrire);
    expect(rangees).toEqual(["1/8", "1/4", "1/2"]);
    expect(A_RANGER.fractions.map(ecrire)).not.toEqual(rangees);
  });

  it("le duel : 5/6 gagne", () => {
    expect(comparer(DUEL.b, DUEL.a)).toBe(1);
    expect(DUEL.relectures[ecrire(DUEL.b)].startsWith("Oui")).toBe(true);
    expect(DUEL.relectures[ecrire(DUEL.a)]).toBeDefined();
  });

  it("le piège : 1/2 bat 3/8, parce qu'il vaut 4/8", () => {
    expect(comparer(PIEGE_3.b, PIEGE_3.a)).toBe(1);
    expect(ecrire(recouper(PIEGE_3.b, 4))).toBe("4/8");
    expect(PIEGE_3.relectures[ecrire(PIEGE_3.b)].startsWith("Oui")).toBe(true);
  });
});

describe("étape 4, entre zéro et un", () => {
  it("3/4 : sur quatre pas, le troisième trait", () => {
    expect(ecrire(A_PLACER)).toBe("3/4");
    expect(jugerLeTrait(3, 4, A_PLACER).juste).toBe(true);
    for (const rang of [0, 1, 2, 4]) expect(jugerLeTrait(rang, 4, A_PLACER).juste, "trait " + rang).toBe(false);
    expect(jugerLeTrait(2, 4, A_PLACER).texte).toContain("2/4");
  });

  it("la marque du pari a une relecture dans les trois cas", () => {
    for (const marque of [0.1, 0.75, 0.99]) {
      expect(RELECTURE_DE_LA_MARQUE[jugerLaMarque(marque, 0.75)]).toBeDefined();
    }
    expect(jugerLaMarque(0.1, 0.75)).toBe("gauche");
    expect(jugerLaMarque(0.99, 0.75)).toBe("droite");
  });

  it("chaque étiquette à poser a un trait, et un seul, sur sa bande", () => {
    for (const pose of POSES) {
      for (const etiquette of pose.a_poser) {
        const justes = [];
        for (let rang = 0; rang <= pose.pas; rang += 1) {
          if (jugerLeTrait(rang, pose.pas, etiquette).juste) justes.push(rang);
        }
        expect(justes, ecrire(etiquette)).toHaveLength(1);
      }
    }
  });

  it("le piège : la place de 2/4 est celle de 1/2, déjà posée", () => {
    const dejaLa = PIEGE_4.deja_posees.filter((posee) => sontEgales(posee, PIEGE_4.a_poser));
    expect(dejaLa.map(ecrire)).toEqual(["1/2"]);
    expect(jugerLeTrait(2, PIEGE_4.pas, PIEGE_4.a_poser).juste).toBe(true);
  });

  it("la loupe s'arrête à 1/1024", () => {
    expect(2 ** PLIS_DE_LA_LOUPE).toBe(1024);
  });
});

describe("étape 5, trois quarts de la classe", () => {
  it("les 3/4 de 24 élèves : 4 équipes de 6, 18 dossards", () => {
    expect(partager(CLASSE, LES_JOUEURS.bas)).toEqual({ parGroupe: 6, reste: 0 });
    expect(String(fractionDUnNombre(LES_JOUEURS, CLASSE))).toBe(PARI_5.bonne);
    expect(carteDeLEtape("parts5").regle).toContain("18");
    // Les deux autres réponses du pari ont une raison d'être : une équipe, et 24 moins 3.
    expect(fractionDUnNombre(fraction(1, 4), CLASSE)).toBe(6);
    expect(CLASSE - 3).toBe(21);
  });

  it("les 2/3 de 12 œufs : 8 ; les 3/5 de 20 billes : 12", () => {
    const [oeufs, billes] = PRISES;
    expect(fractionDUnNombre(oeufs.cible, oeufs.total)).toBe(8);
    expect(jugerLaPrise(2, 3, oeufs).juste).toBe(true);
    expect(jugerLaPrise(2, 3, oeufs).texte).toContain("8 œufs");
    expect(jugerLaPrise(4, 6, oeufs).juste).toBe(true);
    expect(jugerLaPrise(4, 6, oeufs).texte).toContain("8 œufs");
    expect(jugerLaPrise(1, 3, oeufs).juste).toBe(false);
    expect(jugerLaPrise(3, 5, oeufs).juste).toBe(false);          // 12 œufs en 5 : il en reste 2
    expect(jugerLaPrise(3, 5, oeufs).texte).toContain("il en reste 2");
    expect(fractionDUnNombre(billes.cible, billes.total)).toBe(12);
    expect(jugerLaPrise(3, 5, billes).juste).toBe(true);
    expect(jugerLaPrise(3, 5, billes).texte).toContain("12 billes");
    expect(jugerLaPrise(0, 5, billes).juste).toBe(false);
  });

  it("le piège : 10 élèves en 4 équipes, il en reste 2 ; 10 pizzas, 7 et demie", () => {
    expect(fractionDUnNombre(PIEGE_5.cible, PIEGE_5.total)).toBeNull();
    expect(partager(PIEGE_5.total, PIEGE_5.cible.bas)).toEqual({ parGroupe: 2, reste: 2 });
    expect(PIEGE_5.bonne).toBe("impossible");
    const tout = fractionDUneQuantite(PIEGE_5.cible, PIEGE_5.total);
    expect(tout.entiers).toBe(7);
    expect(ecrire(tout.morceau)).toBe("1/2");
    const unGroupe = fractionDUneQuantite(fraction(1, 4), PIEGE_5.total);
    expect(unGroupe.entiers).toBe(2);
    expect(ecrire(unGroupe.morceau)).toBe("1/2");
    expect(PIEGE_5.pizzas).toContain("7 pizzas et demie");
  });
});

describe("l'histoire des mots", () => {
  it("chaque pastille a un terme et une origine, chaque source a sa date", () => {
    expect(PASTILLES.length).toBeGreaterThanOrEqual(3);
    for (const pastille of PASTILLES) {
      expect(pastille.terme.length).toBeGreaterThan(0);
      expect(pastille.origine.length).toBeGreaterThan(20);
    }
    expect(SOURCES).toHaveLength(3);
    for (const source of SOURCES) {
      expect(source.source).toContain("Trésor de la langue française");
      expect(source.consulteLe).toBe("2 décembre 2026");
    }
  });
});
