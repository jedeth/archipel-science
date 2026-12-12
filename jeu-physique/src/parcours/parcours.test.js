import { describe, it, expect } from "vitest";
import { PARCOURS, SECONDE_MATHS, SECONDE_PHYSIQUE_CHIMIE, etapesDuParcours, chapitreDeLEtape, classeDeLEtape, ileDeLEtape, disciplinesDuParcours, notionsNonCouvertes, trousDuParcours, controlerLesParcours } from "./index.js";
import { ILE_DE } from "../carte/monde.js";
import { LIENS } from "../carte/monde.js";

describe("les parcours", () => {
  it("n'ont aucun défaut", () => {
    expect(controlerLesParcours()).toEqual([]);
  });

  it("la seconde en maths : onze chapitres, soixante-quinze étapes sur seize îles, toutes les notions de seconde", () => {
    expect(PARCOURS).toHaveLength(2);
    expect(SECONDE_MATHS.chapitres).toHaveLength(11);
    const etapes = etapesDuParcours(SECONDE_MATHS);
    expect(etapes).toHaveLength(75);
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(16);
    expect(notionsNonCouvertes(SECONDE_MATHS)).toEqual([]);
    // Les neuf étapes de « La boîte noire » y sont, dans l'ordre du sentier.
    expect(chapitreDeLEtape(SECONDE_MATHS, "boite5").etapes).toEqual(["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9"]);
    expect(chapitreDeLEtape(SECONDE_MATHS, "ep1")).toBeNull();
  });

  it("l'île d'une étape se lit dans son nom, même pour les premières îles", () => {
    expect(ileDeLEtape("tresor11")).toBe("tresor");
    expect(ileDeLEtape("m3")).toBe("mesure");
    expect(ileDeLEtape("p10")).toBe("parentheses");
    expect(ileDeLEtape("ep1")).toBe("ressort");
    for (const etape of etapesDuParcours(SECONDE_MATHS)) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
  });

  it("la classe d'une étape est le cycle de sa notion principale", () => {
    expect(classeDeLEtape("boite4")).toBe("2de");
    expect(classeDeLEtape("balance8")).toBe("2de");    // x² = a en seconde, le trinôme en première
    expect(classeDeLEtape("racine5")).toBe("C4");      // une étape du collège que la seconde reprend
    expect(classeDeLEtape("pente3")).toBe("1re");
    expect(classeDeLEtape("inconnue")).toBeNull();
    // Sur ce parcours, les étapes visent la seconde ou le collège, jamais plus haut.
    for (const etape of etapesDuParcours(SECONDE_MATHS)) expect(["C3", "C4", "2de"], etape).toContain(classeDeLEtape(etape));
  });

  it("la seconde en physique-chimie : treize chapitres, 84 étapes sur dix-sept îles, toutes les notions de seconde des deux disciplines", () => {
    expect(disciplinesDuParcours(SECONDE_PHYSIQUE_CHIMIE)).toEqual(["physique", "chimie"]);
    expect(disciplinesDuParcours(SECONDE_MATHS)).toEqual(["maths"]);
    expect(SECONDE_PHYSIQUE_CHIMIE.chapitres).toHaveLength(13);
    const etapes = etapesDuParcours(SECONDE_PHYSIQUE_CHIMIE);
    expect(etapes).toHaveLength(84);
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(17);
    expect(notionsNonCouvertes(SECONDE_PHYSIQUE_CHIMIE)).toEqual([]);
    // Les deux îles de la seconde : le son en entier, et les fonctions pour la caractéristique d'un dipôle (une route).
    expect(chapitreDeLEtape(SECONDE_PHYSIQUE_CHIMIE, "tambour4").titre).toBe("Le son");
    for (let n = 1; n <= 7; n++) expect(etapes, "tambour" + n).toContain("tambour" + n);
    // Les cinq étapes du lycée ajoutées le 12 décembre 2026 y sont, et chacune vise la seconde.
    for (const etape of ["chute11", "chaud13", "circuit12", "circuit13", "rayon14"]) {
      expect(etapes, etape).toContain(etape);
      expect(classeDeLEtape(etape), etape).toBe("2de");
    }
    // Une île des premières lignes : le lustre de Pise ouvre le chapitre du son, après le tambour.
    expect(ileDeLEtape("ep2")).toBe("ressort");
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    // Sur ce parcours aussi, les étapes visent la seconde ou le collège, jamais plus haut.
    for (const etape of etapes) expect(["C3", "C4", "2de"], etape).toContain(classeDeLEtape(etape));
  });

  it("chaque chapitre porte une anecdote d'histoire des sciences datée et ses refs, hors des univers écartés", () => {
    for (const parcours of PARCOURS) for (const chapitre of parcours.chapitres) {
      expect(chapitre.histoire, chapitre.titre).toMatch(/\d/);
      expect(chapitre.refs.length, chapitre.titre).toBeGreaterThanOrEqual(1);
      for (const ref of chapitre.refs) expect(ref, chapitre.titre).not.toMatch(/hunger games|gravity falls|phinéas|tour de france|panini/i);
    }
    // Deux parcours, vingt-quatre chapitres, chacun avec son anecdote : rien n'est vide.
    expect(PARCOURS.flatMap((p) => p.chapitres)).toHaveLength(24);
  });

  it("les routes ne doublent aucun lien déjà dessiné sur la carte, et jamais deux parcours ne tirent la même", () => {
    const paires = new Set(LIENS.map((lien) => [...lien.entre].sort().join("-")));
    const vues = new Set();
    for (const parcours of PARCOURS) for (const route of parcours.routes) {
      const paire = [...route.entre].sort().join("-");
      expect(paires.has(paire), route.entre.join(" – ")).toBe(false);
      expect(vues.has(paire), route.entre.join(" – ")).toBe(false);
      vues.add(paire);
    }
    expect(SECONDE_MATHS.routes).toHaveLength(13);
    expect(SECONDE_PHYSIQUE_CHIMIE.routes).toHaveLength(16);
  });

  it("les nombres des routes tombent juste", () => {
    expect(Math.sqrt(2 * 44 / 9.8)).toBeCloseTo(3, 1);   // une chute de 44 m dure 3 s
    expect(1 / 2).toBe(2 / 4);                           // deux pizzas, la même faim
    expect(0.5).toBe(1 / 2);                             // un demi s'écrit avec une virgule
    expect((1 / 3).toFixed(20)).not.toMatch(/0+$/);      // un tiers, jamais : ses décimales ne s'arrêtent pas
    // La physique-chimie : les résumés et les routes du 12 décembre 2026.
    expect(100 / 0.29).toBeCloseTo(345, 0);              // le coup de pistolet : 100 m en 0,29 s, environ 340 m/s
    expect(0.020 * 334000).toBeCloseTo(6680, 0);         // un glaçon de 20 g : 6 700 J pour fondre (334 kJ par kg)
    expect(334000 / 2000).toBe(167);                     // un kilogramme de glace, une bouilloire de 2 000 W : 167 s
    expect(334 / 4.18).toBeCloseTo(80, 0);               // Joseph Black : 80 fois la chaleur d'un degré
    expect(10 ** ((60 - 30) / 10)).toBe(1000);           // de 30 à 60 dB : mille fois plus de puissance
    expect(10 * Math.log10(2)).toBeCloseTo(3, 0);        // deux haut-parleurs identiques : 3 dB de plus, pas le double
    expect(1 / 440).toBeCloseTo(0.00227, 5);             // le la du diapason : une période de 2,27 ms
    expect(2 ** 64 / 6.02e23).toBeLessThan(1 / 30000);   // No Man's Sky : trente mille fois moins qu'une mole
    expect(6 / 36).toBeCloseTo(1 / 6, 10);               // Catan : le 7, 6 chances sur 36
    expect(2 * 170 / 340).toBe(1);                       // l'écho de la falaise : 170 m aller, 170 m retour, une seconde
  });
});

describe("les trous des parcours (les talons, 11/12/2026)", () => {
  // Un talon est une notion des programmes qui n'a pas encore d'étape (src/notions/talons.js).
  // Décision de Jérôme : la promesse « toute notion de seconde est jouée » excepte les talons,
  // qui sont listés à part comme trous à combler.
  it("la seconde en maths : six trous, dans l'ordre de la carte", () => {
    expect(trousDuParcours(SECONDE_MATHS)).toEqual([
      "operations-sur-inegalites", "arrondir-chiffres-significatifs", "moyenne-ponderee",
      "isoler-une-variable", "disjonction-des-cas", "determinant-deux-vecteurs",
    ]);
  });

  it("la seconde en physique-chimie : quatre trous, deux de physique, deux de chimie", () => {
    expect(trousDuParcours(SECONDE_PHYSIQUE_CHIMIE)).toEqual(["variabilite-mesure", "capteur-etalonnage", "dilution", "schema-de-lewis"]);
  });

  it("un trou n'est jamais compté parmi les notions non couvertes", () => {
    for (const parcours of PARCOURS) {
      const nonCouvertes = new Set(notionsNonCouvertes(parcours));
      for (const trou of trousDuParcours(parcours)) expect(nonCouvertes.has(trou), trou).toBe(false);
    }
  });
});
