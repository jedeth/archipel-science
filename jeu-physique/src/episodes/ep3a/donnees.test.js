/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE 3a
  =======================================
  Ils vérifient ce qui ne se voit pas à l'écran mais dont les scènes dépendent : chaque
  masse tient-elle dans le montage, sur chaque ressort ? Les mesures donnent-elles bien
  la règle que le joueur doit trouver ?
*/
import { describe, it, expect } from "vitest";
import {
  RAIDEURS, RAIDEUR_SOUPLE, RAIDEUR_RAIDE, MASSES, NOMBRE_D_ALLERS_RETOURS,
  REPONSES_DU_PARI, BONNE_REPONSE_DU_PARI,
  REDRESSEMENTS, REDRESSEMENT_DROIT, AXE_DE_LA_PERIODE, AXE_DE_LA_MASSE,
  ECART_DES_FLECHES, DUO_DES_MASSES, DUO_DES_RESSORTS, ECHELLE_DES_FORCES, ECHELLE_DES_VITESSES,
  REPONSES_DES_MASSES, BONNE_REPONSE_DES_MASSES,
  creerOscillateurPour, amplitudeMaxPour, dureeLue, carnetSimule, mesuresDuRessort, redresserSansGiac
} from "./donnees.js";
import {
  positionDeRepos, amplitudeMaximale, periode, pulsation, forceDeRappel
} from "../../lib/oscillateur.js";
import { PASTILLES, SOURCES } from "./histoire.js";
import { ORIGINES } from "../../lib/valeurs.js";

describe("les réglages du montage de l'épisode 3a", () => {
  it("gardent chaque masse dans la règle, qui s'arrête à 38 cm", () => {
    for (const raideur of RAIDEURS) {
      for (const masse of MASSES) {
        const repos = positionDeRepos(creerOscillateurPour(raideur, masse));
        expect(repos + amplitudeMaxPour(raideur, masse)).toBeLessThan(38);
      }
    }
  });

  it("gardent le ressort étiré pendant toute l'oscillation", () => {
    for (const raideur of RAIDEURS) {
      for (const masse of MASSES) {
        const maximum = amplitudeMaxPour(raideur, masse);
        expect(maximum).toBeLessThan(amplitudeMaximale(creerOscillateurPour(raideur, masse)));
        // Il reste toujours au moins un demi-centimètre à tirer.
        expect(maximum).toBeGreaterThanOrEqual(0.5);
      }
    }
  });

  it("donnent les écarts maximaux annoncés", () => {
    expect(MASSES.map((m) => amplitudeMaxPour(RAIDEUR_SOUPLE, m))).toEqual([4, 4, 4, 4]);
    expect(MASSES.map((m) => amplitudeMaxPour(RAIDEUR_RAIDE, m))).toEqual([1, 2.5, 4, 4]);
  });
});

describe("le monde de l'épisode 3a", () => {
  it("donne les périodes attendues sur le ressort souple", () => {
    const periodes = MASSES.map((m) => periode(creerOscillateurPour(RAIDEUR_SOUPLE, m)));
    expect(periodes[0]).toBeCloseTo(0.497, 3);
    expect(periodes[1]).toBeCloseTo(0.702, 3);
    expect(periodes[2]).toBeCloseTo(0.860, 3);
    expect(periodes[3]).toBeCloseTo(0.993, 3);
  });

  it("divise la période par deux avec un ressort quatre fois plus raide", () => {
    for (const masse of MASSES) {
      const souple = periode(creerOscillateurPour(RAIDEUR_SOUPLE, masse));
      const raide = periode(creerOscillateurPour(RAIDEUR_RAIDE, masse));
      expect(souple / raide).toBeCloseTo(2, 10);
    }
  });

  it("double la période quand la masse est quadruplée : c'est la réponse du pari", () => {
    const legere = periode(creerOscillateurPour(RAIDEUR_SOUPLE, 25));
    const lourde = periode(creerOscillateurPour(RAIDEUR_SOUPLE, 100));
    expect(lourde / legere).toBeCloseTo(2, 10);
    expect(REPONSES_DU_PARI.some((r) => r.id === BONNE_REPONSE_DU_PARI)).toBe(true);
  });
});

describe("le carnet simulé de l'épisode 3a", () => {
  const carnet = carnetSimule();

  it("contient huit mesures : quatre masses sur chaque ressort", () => {
    expect(carnet.mesures).toHaveLength(8);
    expect(mesuresDuRessort(carnet.mesures, RAIDEUR_SOUPLE).map((m) => m.masse.nombre)).toEqual(MASSES);
    expect(mesuresDuRessort(carnet.mesures, RAIDEUR_RAIDE).map((m) => m.masse.nombre)).toEqual(MASSES);
  });

  it("lit les durées de cinq allers-retours au centième de seconde", () => {
    expect(NOMBRE_D_ALLERS_RETOURS).toBe(5);
    expect(MASSES.map((m) => dureeLue(RAIDEUR_SOUPLE, m))).toEqual([2.48, 3.51, 4.3, 4.97]);
    expect(MASSES.map((m) => dureeLue(RAIDEUR_RAIDE, m))).toEqual([1.24, 1.76, 2.15, 2.48]);
  });

  it("déclare l'origine de chaque valeur : masse admise, durée lue, période calculée", () => {
    for (const mesure of carnet.mesures) {
      expect(mesure.masse.origine).toBe(ORIGINES.ADMISE);
      expect(mesure.duree.origine).toBe(ORIGINES.LUE);
      expect(mesure.periode.origine).toBe(ORIGINES.CALCULEE);
      expect(mesure.periode.parents).toEqual([mesure.duree]);
    }
  });

  it("donne des périodes dont le carré est proportionnel à la masse, à 1 % près", () => {
    for (const raideur of RAIDEURS) {
      const rapports = mesuresDuRessort(carnet.mesures, raideur)
        .map((m) => (m.periode.nombre * m.periode.nombre) / m.masse.nombre);
      for (const rapport of rapports) {
        expect(Math.abs(rapport / rapports[0] - 1)).toBeLessThan(0.01);
      }
    }
  });

  it("donne au ressort raide une droite de pente quatre fois plus faible, à 1 % près", () => {
    const pente = (raideur) => {
      const m = mesuresDuRessort(carnet.mesures, raideur)[3];   // la mesure à 100 g
      return (m.periode.nombre * m.periode.nombre) / m.masse.nombre;
    };
    expect(Math.abs(pente(RAIDEUR_SOUPLE) / pente(RAIDEUR_RAIDE) / 4 - 1)).toBeLessThan(0.01);
  });
});

describe("les redressements de la scène 2", () => {
  const souple = mesuresDuRessort(carnetSimule().mesures, RAIDEUR_SOUPLE);

  // Les points sont-ils alignés avec l'origine ? On compare le rapport y/x de chaque point
  // à celui du premier : alignés s'ils sont tous égaux à 1 % près.
  function alignesAvecLOrigine(redressement) {
    const rapports = souple.map((m) => redresserSansGiac(redressement, m.periode).nombre / m.masse.nombre);
    return rapports.every((r) => Math.abs(r / rapports[0] - 1) < 0.01);
  }

  it("sont trois, et un seul aligne les points : T au carré", () => {
    expect(REDRESSEMENTS.map((r) => r.id)).toEqual(["racine", "inverse", "carre"]);
    expect(REDRESSEMENT_DROIT.id).toBe("carre");
    for (const redressement of REDRESSEMENTS) {
      expect(alignesAvecLOrigine(redressement)).toBe(redressement.droite);
    }
  });

  it("sont utiles : la période elle-même n'est pas proportionnelle à la masse", () => {
    const rapports = souple.map((m) => m.periode.nombre / m.masse.nombre);
    expect(rapports[3] / rapports[0]).toBeLessThan(0.6);
  });

  it("tiennent dans les axes du graphique", () => {
    for (const m of souple) {
      expect(m.masse.nombre).toBeLessThan(AXE_DE_LA_MASSE.xMax);
      expect(m.periode.nombre).toBeLessThan(AXE_DE_LA_PERIODE.yMax);
      for (const redressement of REDRESSEMENTS) {
        expect(redresserSansGiac(redressement, m.periode).nombre).toBeLessThan(redressement.yMax);
      }
    }
  });

  it("donnent des valeurs calculées, dont le parent est la période", () => {
    const valeur = redresserSansGiac(REDRESSEMENT_DROIT, souple[3].periode);
    expect(valeur.origine).toBe(ORIGINES.CALCULEE);
    expect(valeur.parents).toEqual([souple[3].periode]);
    expect(valeur.nombre).toBeCloseTo(0.988, 3);
    expect(valeur.unite).toBe("s^2");
  });
});

describe("les flèches de la scène 3", () => {
  const monde = (cote) => creerOscillateurPour(cote.raideur, cote.masse);
  const force = (cote) => Math.abs(forceDeRappel(monde(cote), ECART_DES_FLECHES));
  const vitesseMax = (cote) => ECART_DES_FLECHES * pulsation(monde(cote));

  it("comparent deux masses à force égale : la légère va deux fois plus vite", () => {
    expect(force(DUO_DES_MASSES.gauche)).toBeCloseTo(force(DUO_DES_MASSES.droite), 10);
    expect(vitesseMax(DUO_DES_MASSES.gauche) / vitesseMax(DUO_DES_MASSES.droite)).toBeCloseTo(2, 10);
    expect(REPONSES_DES_MASSES.some((r) => r.id === BONNE_REPONSE_DES_MASSES)).toBe(true);
  });

  it("comparent deux ressorts à masse égale : le raide tire quatre fois plus fort", () => {
    expect(DUO_DES_RESSORTS.gauche.masse).toBe(DUO_DES_RESSORTS.droite.masse);
    expect(force(DUO_DES_RESSORTS.droite) / force(DUO_DES_RESSORTS.gauche)).toBeCloseTo(4, 10);
  });

  it("gardent chaque ressort étiré, et des flèches qui tiennent dans le dessin", () => {
    for (const duo of [DUO_DES_MASSES, DUO_DES_RESSORTS]) {
      for (const cote of [duo.gauche, duo.droite]) {
        expect(ECART_DES_FLECHES).toBeLessThanOrEqual(amplitudeMaxPour(cote.raideur, cote.masse));
        // La flèche de force part du milieu de la masse et monte : elle ne doit pas
        // dépasser le haut de la règle. Celle de la vitesse fait moins de 5 cm.
        expect(force(cote) * ECHELLE_DES_FORCES).toBeLessThan(positionDeRepos(monde(cote)));
        expect(vitesseMax(cote) * ECHELLE_DES_VITESSES).toBeLessThan(5);
      }
    }
  });
});

describe("les mots de l'épisode 3a", () => {
  it("donnent une pastille à « inertie », avec sa source datée", () => {
    expect(PASTILLES.map((p) => p.terme)).toEqual(["inertie"]);
    for (const pastille of PASTILLES) {
      expect(pastille.origine.length).toBeGreaterThan(20);
    }
    for (const source of SOURCES) {
      expect(source.source.length).toBeGreaterThan(10);
      expect(source.consulteLe).toMatch(/2026/);
    }
  });

  it("donnent, dans le carnet simulé, le carré de chaque période", () => {
    for (const mesure of carnetSimule().mesures) {
      expect(mesure.carre.parents).toEqual([mesure.periode]);
    }
  });
});
