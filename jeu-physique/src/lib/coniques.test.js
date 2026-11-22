/*
  TESTS DU CÔNE COUPÉ
  ===================
  Chaque test pose une petite question au fichier coniques.js et vérifie sa réponse.
  Pour lancer les tests : npm test
*/
import { describe, it, expect } from "vitest";
import {
  enRadians, rayonDuBord, bordDeLaTache, natureDeLaTache, hautDeLaTache, basDeLaTache,
  hauteurDeLaCourbe, distanceALaPunaise, distanceALaDroite, distanceDeLaPunaise, rayonRenvoye, rayonsDuFaisceau
} from "./coniques.js";

// Le faisceau de l'épisode : il s'ouvre de 25° de chaque côté de son axe.
const OUVERTURE = 25;

describe("la lampe et le mur", () => {
  it("un demi-tour vaut π radians", () => {
    expect(enRadians(180)).toBeCloseTo(Math.PI, 12);
  });

  it("chaque rayon du bord fait bien l'angle de demi-ouverture avec l'axe du faisceau", () => {
    for (const inclinaison of [0, 30, 65]) {
      const t = enRadians(inclinaison);
      const axe = { x: 0, y: Math.sin(t), z: Math.cos(t) };
      for (const autour of [0, 90, 200, 270]) {
        const rayon = rayonDuBord(autour, inclinaison, OUVERTURE);
        // Le « produit scalaire » de deux flèches de longueur 1 est le cosinus de leur angle.
        const cosinus = rayon.x * axe.x + rayon.y * axe.y + rayon.z * axe.z;
        expect(cosinus).toBeCloseTo(Math.cos(enRadians(OUVERTURE)), 12);
      }
    }
  });

  it("lampe bien en face : la tache est un cercle, de rayon distance × tan(demi-ouverture)", () => {
    const attendu = 2 * Math.tan(enRadians(OUVERTURE));
    for (const point of bordDeLaTache(0, OUVERTURE, 2)) {
      expect(Math.hypot(point.x, point.y)).toBeCloseTo(attendu, 9);
    }
    expect(natureDeLaTache(0, OUVERTURE)).toBe("ronde");
  });

  it("lampe penchée de 40° : la tache se referme, plus haute que large", () => {
    const bord = bordDeLaTache(40, OUVERTURE, 1);
    expect(bord.length).toBe(120);                       // un point tous les 3°, sur tout le tour
    const hauteur = Math.max(...bord.map((p) => p.y)) - Math.min(...bord.map((p) => p.y));
    const largeur = Math.max(...bord.map((p) => p.x)) - Math.min(...bord.map((p) => p.x));
    expect(hauteur).toBeGreaterThan(largeur);
    expect(natureDeLaTache(40, OUVERTURE)).toBe("fermee");
  });

  it("le haut et le bas de la tache sont là où arrivent les deux bords du faisceau", () => {
    expect(hautDeLaTache(40, OUVERTURE, 1)).toBeCloseTo(Math.tan(enRadians(65)), 12);
    expect(basDeLaTache(40, OUVERTURE, 1)).toBeCloseTo(Math.tan(enRadians(15)), 12);
    const bord = bordDeLaTache(40, OUVERTURE, 1);
    expect(Math.max(...bord.map((p) => p.y))).toBeCloseTo(hautDeLaTache(40, OUVERTURE, 1), 9);
    expect(Math.min(...bord.map((p) => p.y))).toBeCloseTo(basDeLaTache(40, OUVERTURE, 1), 9);
  });

  it("le haut de la tache s'envole quand on approche de 65° : 11 m à 60°, 57 m à 64°", () => {
    expect(hautDeLaTache(60, OUVERTURE, 1)).toBeCloseTo(11.43, 2);
    expect(hautDeLaTache(64, OUVERTURE, 1)).toBeCloseTo(57.29, 2);
  });

  it("à 65° exactement, le bord du haut est parallèle au mur : la tache ne se referme plus", () => {
    expect(natureDeLaTache(65, OUVERTURE)).toBe("limite");
    expect(hautDeLaTache(65, OUVERTURE, 1)).toBe(null);
    expect(rayonDuBord(90, 65, OUVERTURE).z).toBeCloseTo(0, 12);     // ce rayon ne va plus vers le mur
  });

  it("au-delà de 65°, la tache est ouverte, et des rayons manquent sur le mur", () => {
    expect(natureDeLaTache(66, OUVERTURE)).toBe("ouverte");
    expect(natureDeLaTache(80, OUVERTURE)).toBe("ouverte");
    expect(hautDeLaTache(80, OUVERTURE, 1)).toBe(null);
    expect(bordDeLaTache(80, OUVERTURE, 1).length).toBeLessThan(120);
  });

  it("la tache est la même à gauche et à droite", () => {
    const bord = bordDeLaTache(50, OUVERTURE, 1);
    expect(Math.max(...bord.map((p) => p.x))).toBeCloseTo(-Math.min(...bord.map((p) => p.x)), 9);
  });

  it("le plafond écarte les points trop hauts", () => {
    for (const point of bordDeLaTache(64, OUVERTURE, 1, 3, 10)) {
      expect(point.y).toBeLessThanOrEqual(10);
    }
  });
});

describe("la courbe à la ficelle", () => {
  it("avec f = 1 : la courbe passe par (2, 1), (4, 4), (6, 9)", () => {
    expect(hauteurDeLaCourbe(2, 1)).toBe(1);
    expect(hauteurDeLaCourbe(4, 1)).toBe(4);
    expect(hauteurDeLaCourbe(6, 1)).toBe(9);
    expect(hauteurDeLaCourbe(-4, 1)).toBe(4);            // la courbe est la même des deux côtés
  });

  it("sur la courbe, la punaise et la droite sont à la même distance", () => {
    for (const f of [1, 2.5]) {
      for (const x of [-6, -1.3, 0, 2, 4.7]) {
        const point = { x: x, y: hauteurDeLaCourbe(x, f) };
        expect(distanceALaPunaise(point, f)).toBeCloseTo(distanceALaDroite(point, f), 12);
      }
    }
  });

  it("au-dessus de la courbe, la punaise est plus près ; en dessous, c'est la droite", () => {
    const dedans = { x: 2, y: 3 };                        // la courbe est à la hauteur 1 pour x = 2
    const dehors = { x: 2, y: 0.2 };
    expect(distanceALaPunaise(dedans, 1)).toBeLessThan(distanceALaDroite(dedans, 1));
    expect(distanceALaPunaise(dehors, 1)).toBeGreaterThan(distanceALaDroite(dehors, 1));
  });

  it("un réflecteur de 20 cm de large et 5 cm de creux a sa punaise à 5 cm du fond", () => {
    expect(distanceDeLaPunaise(20, 5)).toBe(5);
  });

  it("une antenne de 60 cm de large et 6 cm de creux : 37,5 cm", () => {
    expect(distanceDeLaPunaise(60, 6)).toBe(37.5);
  });
});

describe("la lumière qui rebondit", () => {
  it("le rayon renvoyé part bien de la courbe, et sa flèche a pour longueur 1", () => {
    const rayon = rayonRenvoye(3, 5, 2);
    expect(rayon.depart.y).toBeCloseTo(hauteurDeLaCourbe(3, 5), 12);
    expect(Math.hypot(rayon.direction.x, rayon.direction.y)).toBeCloseTo(1, 12);
  });

  it("ampoule à la place de la punaise : tous les rayons repartent droit, parallèles à l'axe", () => {
    for (const x of [-9, -4, 1, 6, 10]) {
      const rayon = rayonRenvoye(x, 5, 5);
      expect(rayon.direction.x).toBeCloseTo(0, 12);
      expect(rayon.direction.y).toBeCloseTo(1, 12);
    }
  });

  it("ampoule trop près du fond : les rayons s'écartent de l'axe", () => {
    expect(rayonRenvoye(6, 5, 2).direction.x).toBeGreaterThan(0.05);      // à droite, il part vers la droite
    expect(rayonRenvoye(-6, 5, 2).direction.x).toBeLessThan(-0.05);
  });

  it("ampoule trop loin du fond : les rayons se croisent devant", () => {
    expect(rayonRenvoye(6, 5, 9).direction.x).toBeLessThan(-0.05);        // à droite, il revient vers l'axe
  });
});

describe("le faisceau entier (vue en volume)", () => {
  it("lampe bien en face : soixante rayons, tous sur le mur, en rond", () => {
    const rayons = rayonsDuFaisceau(0, 25, 1);
    expect(rayons).toHaveLength(60);
    for (const rayon of rayons) {
      expect(rayon.touche).toBe(true);
      expect(rayon.bout.z).toBeCloseTo(1, 9);                                   // sur le mur, à 1 m
      expect(Math.hypot(rayon.bout.x, rayon.bout.y)).toBeCloseTo(Math.tan(enRadians(25)), 9);
    }
  });

  it("le premier rayon est celui du haut, celui du milieu de la liste est celui du bas", () => {
    const rayons = rayonsDuFaisceau(40, 25, 1);
    expect(rayons[0].autour).toBe(90);
    expect(rayons[0].bout.x).toBeCloseTo(0, 9);
    expect(rayons[0].bout.y).toBeCloseTo(hautDeLaTache(40, 25, 1), 9);
    expect(rayons[30].autour).toBe(270);
    expect(rayons[30].bout.y).toBeCloseTo(basDeLaTache(40, 25, 1), 9);
  });

  it("à 65°, le rayon du haut est parallèle au mur : il ne le touche pas", () => {
    const rayons = rayonsDuFaisceau(65, 25, 1, 6, 8);
    expect(rayons[0].touche).toBe(false);
    expect(rayons[0].bout.z).toBeCloseTo(0, 9);        // il n'avance pas vers le mur
    expect(rayons[0].bout.y).toBeCloseTo(8, 9);        // il monte, sur toute sa portée
    expect(rayons[30].touche).toBe(true);              // celui du bas touche toujours
  });

  it("un rayon qui ne touche pas s'arrête au bout de sa portée", () => {
    for (const rayon of rayonsDuFaisceau(80, 25, 1, 6, 5)) {
      const longueur = Math.hypot(rayon.bout.x, rayon.bout.y, rayon.bout.z);
      if (rayon.touche) {
        expect(rayon.bout.z).toBeCloseTo(1, 9);
        expect(longueur).toBeLessThanOrEqual(5 + 1e-9);
      } else {
        expect(longueur).toBeCloseTo(5, 9);
      }
    }
  });
});
