/*
  TESTS DU MONDE DES FRACTIONS (lib/parts.js)
  ===========================================
  Tout ce que l'île « Les parts du gâteau » affirme sur les nombres est vérifié ici, avec des
  entiers : les égalités et les comparaisons du scénario (LIGNE-PARTS.md), la géométrie des
  parts, la bande, et les fractions d'un nombre.
*/
import { describe, it, expect } from "vitest";
import {
  pgcd, fraction, ecrire, sontEgales, comparer, recouper, simplifier, ranger, nomDUnePart,
  partsEgales, partsDesCoupes, tailleDeLaPart, rangDeLaPlusPetite, rangDeLaPlusGrosse,
  sontDesPartsEgales, ecartEnTours, pointDuBord, tourDuPoint, cheminDeLaPart,
  traitsDeLaBande, placeSurLaBande, pasApresLesPlis, jugerLaMarque,
  partager, fractionDUnNombre, fractionDUneQuantite, equipeLaMoinsNombreuse,
} from "./parts.js";

const f = fraction;

describe("parts : les fractions", () => {
  it("pgcd : le plus grand diviseur commun", () => {
    expect(pgcd(4, 8)).toBe(4);
    expect(pgcd(3, 8)).toBe(1);
    expect(pgcd(0, 5)).toBe(5);
  });
  it("une fraction a un haut et un bas entiers, et un bas qui n'est pas zéro", () => {
    expect(f(3, 4)).toEqual({ haut: 3, bas: 4 });
    expect(() => f(1, 0)).toThrow();
    expect(() => f(1.5, 2)).toThrow();
    expect(() => f(-1, 2)).toThrow();
    expect(ecrire(f(3, 8))).toBe("3/8");
  });
  it("étape 2 : 1/2 = 2/4 = 4/8, recouper double le haut et le bas", () => {
    expect(recouper(f(1, 2))).toEqual(f(2, 4));
    expect(recouper(recouper(f(1, 2)))).toEqual(f(4, 8));
    expect(sontEgales(f(1, 2), f(2, 4))).toBe(true);
    expect(sontEgales(f(2, 4), f(4, 8))).toBe(true);
    expect(sontEgales(f(1, 2), f(4, 8))).toBe(true);
    // les deux pizzas de la question : 2 parts sur 4, 4 parts sur 8
    expect(comparer(f(2, 4), f(4, 8))).toBe(0);
  });
  it("étape 2, les défis : 1/3 = 2/6, 3/4 = 6/8, et 2/4 n'est pas 3/8", () => {
    expect(sontEgales(f(1, 3), f(2, 6))).toBe(true);
    expect(sontEgales(f(1, 3), f(2, 5))).toBe(false);
    expect(sontEgales(f(1, 3), f(3, 6))).toBe(false);
    expect(comparer(f(2, 5), f(1, 3))).toBe(1);    // 2/5 est un peu plus grand que 1/3
    expect(sontEgales(f(3, 6), f(1, 2))).toBe(true);
    expect(recouper(f(3, 4))).toEqual(f(6, 8));
    expect(sontEgales(f(2, 4), f(3, 8))).toBe(false);
    // 2/4 vaut 4/8 : il manque exactement un huitième à 3/8
    expect(recouper(f(2, 4)).haut - f(3, 8).haut).toBe(1);
  });
  it("étape 3 : 1/3 est plus grand que 1/4, et plus on coupe, plus la part est petite", () => {
    expect(comparer(f(1, 3), f(1, 4))).toBe(1);
    for (let parts = 2; parts < 12; parts++) {
      expect(comparer(f(1, parts + 1), f(1, parts))).toBe(-1);
    }
  });
  it("étape 3, les défis : 1/8 < 1/4 < 1/2, 2/6 < 5/6, 3/8 < 1/2", () => {
    expect(ranger([f(1, 8), f(1, 2), f(1, 4)])).toEqual([f(1, 8), f(1, 4), f(1, 2)]);
    expect(comparer(f(2, 6), f(5, 6))).toBe(-1);
    expect(comparer(f(3, 8), f(1, 2))).toBe(-1);
    expect(sontEgales(f(1, 2), f(4, 8))).toBe(true);
  });
  it("simplifier écrit la même quantité avec les plus petits nombres", () => {
    expect(simplifier(f(4, 8))).toEqual(f(1, 2));
    expect(simplifier(f(6, 8))).toEqual(f(3, 4));
    expect(simplifier(f(0, 4))).toEqual(f(0, 1));
    expect(simplifier(f(3, 8))).toEqual(f(3, 8));
  });
  it("ranger ne touche pas à la liste reçue", () => {
    const liste = [f(1, 2), f(1, 8)];
    ranger(liste);
    expect(liste).toEqual([f(1, 2), f(1, 8)]);
  });
  it("le nom d'une part, de la moitié au douzième", () => {
    expect(nomDUnePart(6)).toBe("un sixième");
    expect(nomDUnePart(3)).toBe("un tiers");
    expect(nomDUnePart(4)).toBe("un quart");
    expect(nomDUnePart(13)).toBe(null);
    for (let parts = 2; parts <= 12; parts++) expect(nomDUnePart(parts)).toMatch(/^un /);
  });
});

describe("parts : le disque", () => {
  it("six parts égales font un tour, chacune d'un sixième", () => {
    const parts = partsEgales(6);
    expect(parts).toHaveLength(6);
    expect(parts[0].debut).toBe(0);
    expect(parts[5].fin).toBe(1);
    for (const part of parts) expect(tailleDeLaPart(part)).toBeCloseTo(1 / 6, 12);
    expect(sontDesPartsEgales(parts)).toBe(true);
  });
  it("des coups de couteau donnés à la main dessinent des parts qui font un tour à elles toutes", () => {
    const parts = partsDesCoupes([0.6, 0.1, 0.35]);
    expect(parts.map((p) => p.debut)).toEqual([0.1, 0.35, 0.6]);
    expect(parts[2].fin).toBeCloseTo(1.1, 12);      // la dernière part passe par le haut
    const somme = parts.reduce((s, p) => s + tailleDeLaPart(p), 0);
    expect(somme).toBeCloseTo(1, 12);
    expect(sontDesPartsEgales(parts)).toBe(false);
    expect(rangDeLaPlusPetite(parts)).toBe(0);      // 0,25 tour
    expect(rangDeLaPlusGrosse(parts)).toBe(2);      // 0,5 tour
  });
  it("sans coup de couteau, ou avec un seul, le gâteau est d'un seul morceau", () => {
    expect(partsDesCoupes([])).toEqual([{ debut: 0, fin: 1 }]);
    const parts = partsDesCoupes([0.3]);
    expect(parts).toHaveLength(1);
    expect(tailleDeLaPart(parts[0])).toBe(1);
  });
  it("à l'œil, moins d'un centième de tour d'écart passe ; trois centièmes se voient", () => {
    const presque = partsDesCoupes([0, 0.254, 0.5, 0.75]);
    expect(sontDesPartsEgales(presque)).toBe(true);
    const rate = partsDesCoupes([0, 0.28, 0.5, 0.75]);
    expect(sontDesPartsEgales(rate)).toBe(false);
  });
  it("l'écart entre deux directions se compte par le plus court chemin", () => {
    expect(ecartEnTours(0.95, 0.05)).toBeCloseTo(0.1, 12);
    expect(ecartEnTours(0.2, 0.5)).toBeCloseTo(0.3, 12);
    expect(ecartEnTours(0.3, 0.3)).toBe(0);
  });
  it("0 tour est en haut, un quart de tour à droite, un demi-tour en bas", () => {
    const haut = pointDuBord(100, 100, 80, 0);
    expect(haut.x).toBeCloseTo(100, 9); expect(haut.y).toBeCloseTo(20, 9);
    const droite = pointDuBord(100, 100, 80, 0.25);
    expect(droite.x).toBeCloseTo(180, 9); expect(droite.y).toBeCloseTo(100, 9);
    const bas = pointDuBord(100, 100, 80, 0.5);
    expect(bas.x).toBeCloseTo(100, 9); expect(bas.y).toBeCloseTo(180, 9);
  });
  it("tourDuPoint retrouve la direction d'un point du bord", () => {
    for (const tour of [0, 0.1, 0.25, 0.4, 0.5, 0.75, 0.99]) {
      const p = pointDuBord(100, 100, 80, tour);
      expect(ecartEnTours(tourDuPoint(100, 100, p.x, p.y), tour)).toBeCloseTo(0, 9);
    }
    expect(tourDuPoint(100, 100, 100, 20)).toBe(0);
  });
  it("le tracé d'une part part du centre ; le tracé d'un tour entier est un disque", () => {
    expect(cheminDeLaPart(100, 100, 80, 0, 0.25)).toBe("M100 100L100 20A80 80 0 0 1 180 100Z");
    expect(cheminDeLaPart(100, 100, 80, 0, 0.75)).toContain(" 0 1 1 ");   // le grand arc
    expect(cheminDeLaPart(100, 100, 80, 0, 1)).not.toContain("L");
    expect(cheminDeLaPart(100, 100, 80, 0.3, 1.3)).not.toContain("L");
  });
});

describe("parts : la bande de 0 à 1", () => {
  it("une bande pliée deux fois a quatre pas et cinq traits", () => {
    expect(pasApresLesPlis(1)).toBe(2);
    expect(pasApresLesPlis(2)).toBe(4);
    expect(pasApresLesPlis(4)).toBe(16);
    const traits = traitsDeLaBande(4);
    expect(traits.map(ecrire)).toEqual(["0/4", "1/4", "2/4", "3/4", "4/4"]);
    expect(placeSurLaBande(traits[3])).toBe(0.75);
  });
  it("étape 4 : 2/4 et 1/2 habitent au même endroit", () => {
    expect(placeSurLaBande(f(2, 4))).toBe(placeSurLaBande(f(1, 2)));
    expect(sontEgales(f(2, 4), f(1, 2))).toBe(true);
    expect(placeSurLaBande(f(2, 3))).toBeCloseTo(0.6667, 4);
  });
  it("étape 4, la loupe : chaque pli donne un nombre plus près de 0, jamais 0", () => {
    let precedent = 1;
    for (let plis = 1; plis <= 10; plis++) {
      const place = placeSurLaBande(f(1, pasApresLesPlis(plis)));
      expect(place).toBeLessThan(precedent);
      expect(place).toBeGreaterThan(0);
      precedent = place;
    }
    expect(pasApresLesPlis(10)).toBe(1024);
  });
  it("une marque posée au doigt est jugée à quatre centièmes près", () => {
    expect(jugerLaMarque(0.75, 0.75)).toBe("juste");
    expect(jugerLaMarque(0.72, 0.75)).toBe("juste");
    expect(jugerLaMarque(0.6, 0.75)).toBe("gauche");
    expect(jugerLaMarque(0.9, 0.75)).toBe("droite");
  });
});

describe("parts : la fraction d'un nombre", () => {
  it("étape 5 : les 3/4 de 24 élèves, 4 équipes de 6, 3 équipes, 18 dossards", () => {
    expect(partager(24, 4)).toEqual({ parGroupe: 6, reste: 0 });
    expect(fractionDUnNombre(f(3, 4), 24)).toBe(18);
    expect(fractionDUnNombre(f(1, 4), 24)).toBe(6);    // le pari « 6 » : une seule équipe
    expect(24 - 3).toBe(21);                           // le pari « 21 » : « enlever trois »
  });
  it("étape 5, les défis : les 2/3 de 12 œufs, les 3/5 de 20 billes", () => {
    expect(fractionDUnNombre(f(2, 3), 12)).toBe(8);
    expect(fractionDUnNombre(f(3, 5), 20)).toBe(12);
    // partager autrement donne le même nombre : 4/6 de 12, c'est encore 8
    expect(fractionDUnNombre(f(4, 6), 12)).toBe(8);
  });
  it("étape 5, le piège : dix élèves ne se rangent pas en quatre équipes égales", () => {
    expect(partager(10, 4)).toEqual({ parGroupe: 2, reste: 2 });
    expect(fractionDUnNombre(f(3, 4), 10)).toBe(null);
    // avec dix pizzas, on coupe : sept pizzas et demie
    expect(fractionDUneQuantite(f(3, 4), 10)).toEqual({ entiers: 7, morceau: f(1, 2) });
    // une équipe reçoit deux pizzas et demie
    expect(fractionDUneQuantite(f(1, 4), 10)).toEqual({ entiers: 2, morceau: f(1, 2) });
  });
  it("une fraction d'une quantité qui tombe juste n'a pas de morceau en plus", () => {
    expect(fractionDUneQuantite(f(3, 4), 24)).toEqual({ entiers: 18, morceau: f(0, 1) });
  });
  it("distribuer un par un : le prochain élève va à l'équipe la moins nombreuse", () => {
    expect(equipeLaMoinsNombreuse([0, 0, 0, 0])).toBe(0);
    expect(equipeLaMoinsNombreuse([1, 0, 0, 0])).toBe(1);
    expect(equipeLaMoinsNombreuse([6, 6, 5, 6])).toBe(2);
    // vingt-quatre élèves distribués un par un : quatre équipes de six
    const equipes = [0, 0, 0, 0];
    for (let i = 0; i < 24; i++) equipes[equipeLaMoinsNombreuse(equipes)] += 1;
    expect(equipes).toEqual([6, 6, 6, 6]);
  });
});
