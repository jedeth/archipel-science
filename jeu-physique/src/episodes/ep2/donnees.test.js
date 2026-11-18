/*
  TESTS DE LA DÉCLARATION DE L'ÉPISODE 2
  ======================================
  Ils vérifient ce qui ne se voit pas à l'écran mais dont les scènes dépendent : les
  réglages tiennent-ils dans le montage ? Les valeurs ont-elles la bonne origine ?
  Et l'histoire (histoire.js) : les dates se tiennent-elles ?
*/
import { describe, it, expect } from "vitest";
import {
  AMPLITUDE_MAX, AMPLITUDE_MAX_SUR_LA_LUNE, PETITE_AMPLITUDE, GRANDE_AMPLITUDE,
  PETIT_ANGLE, GRAND_ANGLE, FACTEURS_DE_VITESSE,
  calerLAmplitude, carnetSimule, pointsDesMesures, dureeLueDuPendule,
  creerOscillateurDeLEpisode, creerOscillateurSurLaLune, creerLectureDuRepos
} from "./donnees.js";
import {
  SAVANT, ANNEE_DU_LUSTRE, AGE_AU_LUSTRE, PASTILLES, SOURCES, VRAI_OU_LEGENDE
} from "./histoire.js";
import { positionDeRepos, amplitudeMaximale, periode } from "../../lib/oscillateur.js";
import { lireRegle } from "../../lib/ressort.js";

describe("les réglages du montage de l'épisode 2", () => {
  const osc = creerOscillateurDeLEpisode();
  const repos = positionDeRepos(osc);

  it("gardent la masse dans la règle, qui s'arrête à 38 cm", () => {
    // Lâchée le plus loin possible, la masse est au plus bas à l'instant du lâcher.
    expect(repos + AMPLITUDE_MAX).toBeLessThan(38);
  });

  it("gardent le ressort étiré pendant toute l'oscillation, sur la Terre et sur la Lune", () => {
    expect(AMPLITUDE_MAX).toBeLessThan(amplitudeMaximale(osc));
    expect(AMPLITUDE_MAX_SUR_LA_LUNE).toBeLessThan(amplitudeMaximale(creerOscillateurSurLaLune()));
    expect(GRANDE_AMPLITUDE).toBeLessThanOrEqual(AMPLITUDE_MAX);
  });

  it("calent l'écart voulu au demi-centimètre, entre zéro et le maximum", () => {
    expect(calerLAmplitude(3.26)).toBe(3.5);
    expect(calerLAmplitude(3.2)).toBe(3);
    expect(calerLAmplitude(-1)).toBe(0);
    expect(calerLAmplitude(9)).toBe(AMPLITUDE_MAX);
    expect(calerLAmplitude(9, AMPLITUDE_MAX_SUR_LA_LUNE)).toBe(AMPLITUDE_MAX_SUR_LA_LUNE);
  });

  it("donnent, par deux lectures et une soustraction, exactement l'écart choisi", () => {
    // Le repos réel est à 30,525 cm : lu 30,5. Un lâcher calé à 2,5 cm plus bas est lu
    // 33,0. La différence des deux lectures redonne bien 2,5.
    const lectureDuRepos = lireRegle(repos);
    expect(lectureDuRepos).toBe(30.5);
    for (const ecart of [0.5, 2, 2.5, 4, 6]) {
      const lectureDuLacher = lireRegle(repos + ecart);
      expect(Number((lectureDuLacher - lectureDuRepos).toFixed(1))).toBe(ecart);
    }
  });

  it("comparent, dans la scène des flèches, une amplitude et son double", () => {
    expect(GRANDE_AMPLITUDE).toBe(2 * PETITE_AMPLITUDE);
    // Le bon réglage de vitesse, « deux fois plus vite », est bien proposé.
    expect(FACTEURS_DE_VITESSE).toContain(2);
  });
});

describe("le carnet simulé, raccourci de développement", () => {
  const carnet = carnetSimule();

  it("contient trois mesures de même période, pour trois amplitudes", () => {
    expect(pointsDesMesures(carnet.mesures)).toEqual([
      { x: 2, y: 0.993 },
      { x: 4, y: 0.993 },
      { x: 6, y: 0.993 }
    ]);
    expect(carnet.mesures[0].duree.nombre).toBe(9.93);
  });

  it("donne à chaque valeur son origine et ses parents", () => {
    const mesure = carnet.mesures[1];
    expect(carnet.lectureDuRepos.origine).toBe("lue");
    expect(mesure.lectureDuLacher.origine).toBe("lue");
    expect(mesure.duree.origine).toBe("lue");
    expect(mesure.duree.unite).toBe("s");
    // L'amplitude vient de deux lectures ; la période, de la durée.
    expect(mesure.amplitude.origine).toBe("calculee");
    expect(mesure.amplitude.parents.map((p) => p.symbole)).toEqual(["\\ell_2", "\\ell_0"]);
    expect(mesure.periode.origine).toBe("calculee");
    expect(mesure.periode.parents.map((p) => p.symbole)).toEqual(["t_{2}"]);
  });

  it("est cohérent avec le monde : dix périodes lues au centième", () => {
    const osc = creerOscillateurDeLEpisode();
    expect(Math.round(1000 * periode(osc)) / 1000).toBe(0.993);
    expect(creerLectureDuRepos(30.5).unite).toBe("cm");
  });
});

describe("le pendule de la scène 4", () => {
  it("donne au chronomètre deux durées différentes, à environ 7 % d'écart", () => {
    const petite = dureeLueDuPendule(PETIT_ANGLE);
    const grande = dureeLueDuPendule(GRAND_ANGLE);
    expect(petite).toBe(10.05);
    expect(grande).toBe(10.76);
    // Ce que le joueur calculera à partir de ses deux périodes, 1,005 s et 1,076 s.
    const pourCent = ((1.076 - 1.005) / 1.005) * 100;
    expect(Math.round(pourCent)).toBe(7);
  });
});

describe("l'histoire de l'épisode 2", () => {
  it("l'étudiant de Pise a bien dix-neuf ans en 1583", () => {
    expect(ANNEE_DU_LUSTRE - SAVANT.naissance).toBe(19);
    expect(AGE_AU_LUSTRE).toBe(19);
  });

  it("le récit de Viviani (1654) est postérieur à la mort de Galilée", () => {
    expect(1654 - SAVANT.mort).toBe(12);
    expect(1654 - ANNEE_DU_LUSTRE).toBe(71);
    expect(VRAI_OU_LEGENDE.reponse).toBe("legende");
  });

  it("chaque pastille a un terme, un type et une origine", () => {
    expect(PASTILLES.map((p) => p.terme)).toEqual(["oscillation", "période", "amplitude", "isochrone"]);
    for (const pastille of PASTILLES) {
      expect([1, 2]).toContain(pastille.type);
      expect(pastille.origine.length).toBeGreaterThan(20);
    }
  });

  it("chaque source dit quand elle a été consultée", () => {
    for (const source of SOURCES) {
      expect(source.source.length).toBeGreaterThan(0);
      expect(source.consulteLe.length).toBeGreaterThan(0);
    }
  });
});
