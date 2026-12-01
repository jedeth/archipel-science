// Les tests de la carte de l'accueil : sa géométrie (geometrie.js), son monde (monde.js),
// ses épisodes (episodes.js) et son dessin (dessin.js).
import { describe, it, expect } from "vitest";
import { ecran, cr, cle, creerHasard, lireLeChemin, fabriquerLIle, etatsDeLIle, etatDeLaCase } from "./geometrie.js";
import { ILES, ILE_DE, LIENS, DISPOSITIONS, liensDe, etatsDuJeu, placerLeMonde, placeDuPion } from "./monde.js";
import { LIGNES, EPISODE, accroche } from "./episodes.js";
import { PICTOS } from "./pictos.js";
import { dessinerLeMonde, arcEntre } from "./dessin.js";
import { LARGEUR_DU_NID_SUR_LA_CARTE } from "./dragon.js";

describe("la vue de trois quarts", () => {
  it("place une case : u descend vers la droite, v vers la gauche, z monte", () => {
    expect(ecran(0, 0)).toEqual([0, 0]);
    expect(ecran(1, 0)).toEqual([24, 12]);
    expect(ecran(0, 1)).toEqual([-24, 12]);
    expect(ecran(0, 0, 1)).toEqual([0, -12]);
  });

  it("cr() passe d'une colonne et d'une rangée de l'écran à une case", () => {
    const [u, v] = cr(3, -5);
    expect(ecran(u, v)).toEqual([3 * 24, -5 * 12]);
  });
});

describe("le hasard à graine", () => {
  it("redonne la même suite pour la même graine, entre 0 et 1", () => {
    const a = creerHasard(7);
    const b = creerHasard(7);
    for (let i = 0; i < 50; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
    expect(creerHasard(8)()).not.toBe(creerHasard(7)());
  });
});

describe("lireLeChemin", () => {
  it("pose les étapes et retrouve l'étape d'avant", () => {
    const chemin = lireLeChemin("*DD*GG*", ["a", "b", "c"]);
    expect(chemin.stations).toEqual({ a: [0, 0], b: [2, 0], c: [2, 2] });
    expect(chemin.precedente).toEqual({ a: null, b: "a", c: "b" });
    expect(chemin.parent.size).toBe(5);
  });

  it("un embranchement repart de l'endroit retenu", () => {
    const chemin = lireLeChemin("*DD*(GG*)DD*", ["a", "b", "suite", "c"]);
    expect(chemin.stations.suite).toEqual([2, 2]);
    expect(chemin.stations.c).toEqual([4, 0]);
    expect(chemin.precedente.suite).toBe("b");
    expect(chemin.precedente.c).toBe("b");
  });

  it("chaque case du sentier sait à quelle étape elle mène", () => {
    const chemin = lireLeChemin("*DD*", ["a", "b"]);
    expect(chemin.troncon.get(cle(1, 0))).toEqual({ mene: "b" });
    expect(chemin.troncon.get(cle(0, 0))).toEqual({ mene: "a" });
  });

  it("un chemin de traverse ne change pas l'ordre des étapes, même s'il fait une boucle", () => {
    // La boucle part de « a » et rejoint le sentier juste avant « b », par un autre côté.
    const chemin = lireLeChemin("*DDD*", ["a", "b"], [{ depuis: "a", pas: "GDDd" }]);
    expect(chemin.precedente.b).toBe("a");
    expect(chemin.troncon.get(cle(0, 1))).toEqual({ depuis: "a" });
    expect(chemin.troncon.get(cle(2, 0))).toEqual({ mene: "b" });   // case du sentier : inchangée
  });
});

describe("les états d'une île", () => {
  const ile = fabriquerLIle({ cle: "essai", episodes: ["a", "b", "c"], chemin: "*DD*DD*", traverses: [{ depuis: "a", pas: "GG" }] });

  it("au début : le premier épisode est ouvert, les autres en vue", () => {
    expect(etatsDeLIle(ile, [])).toEqual({ a: "ouvert", b: "envue", c: "envue" });
  });

  it("traverser un épisode ouvre le suivant", () => {
    expect(etatsDeLIle(ile, ["a"])).toEqual({ a: "traverse", b: "ouvert", c: "envue" });
  });

  it("un épisode traversé le reste, même si celui d'avant ne l'est pas", () => {
    expect(etatsDeLIle(ile, ["c"])).toEqual({ a: "ouvert", b: "envue", c: "traverse" });
  });

  it("un chemin de traverse s'éclaire quand l'étape d'où il part est traversée", () => {
    expect(etatDeLaCase(ile, cle(0, 1), etatsDeLIle(ile, []))).toBe("envue");
    expect(etatDeLaCase(ile, cle(0, 1), etatsDeLIle(ile, ["a"]))).toBe("traverse");
    expect(etatDeLaCase(ile, cle(1, 0), etatsDeLIle(ile, ["a"]))).toBe("ouvert");   // mène à « b »
  });

  it("la même description redonne la même île", () => {
    const autre = fabriquerLIle({ cle: "essai", episodes: ["a", "b", "c"], chemin: "*DD*DD*", traverses: [{ depuis: "a", pas: "GG" }] });
    expect([...autre.haut]).toEqual([...ile.haut]);
    expect([...autre.decor]).toEqual([...ile.decor]);
  });

  it("le sentier reste au niveau du sol : aucune colline dessus", () => {
    for (const k of ile.parent.keys()) expect(ile.haut.get(k)).toBe(1);
  });
});

describe("le monde du jeu", () => {
  const tous = LIGNES.flatMap((ligne) => ligne.episodes.map((e) => e.id));

  it("chaque épisode du jeu a une étape, une seule, et un pictogramme", () => {
    // 27 épisodes, les 18 étapes de l'île du laboratoire (laboratoire.test.js), les 11
    // de l'île des parenthèses (parentheses.test.js) et les 12 de l'île « Le poids de
    // l'air », dont onze en construction (chantiers.test.js).
    expect(tous).toHaveLength(68);
    expect(Object.keys(ILE_DE).sort()).toEqual([...tous].sort());
    expect(Object.keys(PICTOS).sort()).toEqual([...tous].sort());
  });

  it("sur chaque île, les étapes suivent l'ordre de la ligne", () => {
    for (const ligne of LIGNES) {
      const ile = ILES.find((i) => i.cle === ligne.cle);
      expect(Object.keys(ile.stations)).toEqual(ligne.episodes.map((e) => e.id));
    }
  });

  it("les « suites » du ressort sont des embranchements : la suite ne bloque pas l'épisode d'après", () => {
    const ressort = ILES.find((i) => i.cle === "ressort");
    expect(ressort.precedente.ep3b).toBe("ep3a");
    expect(ressort.precedente.ep4).toBe("ep3a");
    expect(ressort.precedente.ep7b).toBe("ep7a");
  });

  it("au tout début : sept étapes ouvertes, une par île", () => {
    const etats = etatsDuJeu([]);
    expect(Object.keys(etats).filter((nom) => etats[nom] === "ouvert").sort()).toEqual(["air1", "c1", "ep1", "m1", "p1", "v1", "x1"]);
  });

  it("sur l'île des parenthèses, la forme canonique est un embranchement après la huitième étape", () => {
    const parentheses = ILES.find((i) => i.cle === "parentheses");
    expect(parentheses.precedente.p9).toBe("p8");
    expect(parentheses.precedente.p11).toBe("p8");
    expect(parentheses.precedente.p10).toBe("p9");
  });

  it("vingt-huit liens, tous entre deux épisodes de lignes différentes", () => {
    // Vingt entre les quatre premières îles, trois qui partent du laboratoire, trois des
    // parenthèses, deux de l'île de l'air.
    expect(LIENS).toHaveLength(28);
    for (const lien of LIENS) {
      const [a, b] = lien.entre;
      expect(EPISODE[a], a).toBeDefined();
      expect(EPISODE[b], b).toBeDefined();
      expect(EPISODE[a].ligne).not.toBe(EPISODE[b].ligne);
      expect(lien.phrase.length).toBeGreaterThan(10);
    }
    // Pas deux fois le même lien.
    const paires = LIENS.map((lien) => [...lien.entre].sort().join("-"));
    expect(new Set(paires).size).toBe(LIENS.length);
  });

  it("un lien ne s'allume que si ses deux épisodes sont traversés", () => {
    expect(liensDe("m2", ["m2"]).every((lien) => !lien.allume)).toBe(true);
    const liens = liensDe("m2", ["m2", "ep1"]);
    expect(liens.map((lien) => lien.autre).sort()).toEqual(["c1", "ep1", "v6"]);
    expect(liens.find((lien) => lien.autre === "ep1").allume).toBe(true);
    expect(liens.find((lien) => lien.autre === "c1").allume).toBe(false);
    // Vu de l'autre bout, c'est le même lien.
    expect(liensDe("ep1", ["m2", "ep1"]).find((lien) => lien.autre === "m2").allume).toBe(true);
  });
});

describe("les deux dispositions", () => {
  for (const nom of Object.keys(DISPOSITIONS)) {
    const monde = placerLeMonde(nom);

    it(nom + " : toutes les îles tiennent dans l'image", () => {
      for (const ile of ILES) {
        const [gauche, haut, droite, bas] = monde.cadres[ile.cle];
        expect(gauche, ile.cle).toBeGreaterThanOrEqual(0);
        expect(haut, ile.cle).toBeGreaterThanOrEqual(0);
        expect(droite, ile.cle).toBeLessThanOrEqual(monde.largeur);
        expect(bas, ile.cle).toBeLessThanOrEqual(monde.hauteur);
      }
    });

    it(nom + " : deux pictogrammes ne se chevauchent pas (au moins 40 points d'écart)", () => {
      const noms = Object.keys(monde.stations);
      for (let i = 0; i < noms.length; i++) {
        for (let j = i + 1; j < noms.length; j++) {
          const p = monde.stations[noms[i]];
          const q = monde.stations[noms[j]];
          expect(Math.hypot(p.x - q.x, p.y - q.y), noms[i] + " et " + noms[j]).toBeGreaterThanOrEqual(40);
        }
      }
    });

    it(nom + " : chaque pictogramme est entier dans l'image", () => {
      for (const [ep, p] of Object.entries(monde.stations)) {
        expect(p.x, ep).toBeGreaterThan(24);
        expect(p.x, ep).toBeLessThan(monde.largeur - 24);
        expect(p.y, ep).toBeGreaterThan(24);
      }
    });

    it(nom + " : le dessin contient un pictogramme par étape et pas de valeur manquante", () => {
      const dessin = dessinerLeMonde(monde, etatsDuJeu(["ep1", "m2"]), ["ep1", "m2"]);
      expect(dessin.startsWith("<svg")).toBe(true);
      expect(dessin.endsWith("</svg>")).toBe(true);
      expect(dessin).not.toContain("NaN");
      expect(dessin).not.toContain("undefined");
      // Une pastille par épisode : un cercle de rayon 15,5.
      expect(dessin.split('r="15.5"').length - 1).toBe(68);
    });

    it(nom + " : le nid a sa place sur l'île des parenthèses, à l'écart des pictogrammes", () => {
      const [gauche, haut, droite, bas] = monde.cadres.parentheses;
      expect(monde.nid.x).toBeGreaterThan(gauche);
      expect(monde.nid.x).toBeLessThan(droite);
      expect(monde.nid.y).toBeGreaterThan(haut);
      expect(monde.nid.y).toBeLessThan(bas);
      // Le dessin du nid est large de LARGEUR_DU_NID_SUR_LA_CARTE et à peine plus haut ; son
      // milieu est 18 points au-dessus de la case. Aucun pictogramme (un rond de 15,5 de
      // rayon) ne doit le toucher : on demande la demi-diagonale du dessin, plus ce rayon.
      const demiDiagonale = Math.hypot(LARGEUR_DU_NID_SUR_LA_CARTE / 2, (LARGEUR_DU_NID_SUR_LA_CARTE * 124) / 120 / 2);
      for (const [ep, p] of Object.entries(monde.stations)) {
        expect(Math.hypot(p.x - monde.nid.x, p.y - (monde.nid.y - 18)), ep).toBeGreaterThanOrEqual(demiDiagonale + 15.5);
      }
    });

    it(nom + " : le bouton des cartes est dans l'image, à l'écart des pictogrammes et des banderoles", () => {
      const [x, y] = monde.cartes;
      expect(x).toBeGreaterThan(70);
      expect(x).toBeLessThan(monde.largeur - 70);
      expect(y).toBeGreaterThan(20);
      expect(y).toBeLessThan(monde.hauteur - 20);
      for (const [ep, p] of Object.entries(monde.stations)) {
        expect(Math.abs(p.x - x) > 86 || Math.abs(p.y - y) > 36, ep).toBe(true);
      }
      // La banderole du nom de l'île : même hauteur ou non, les deux ne se touchent pas.
      const [ex, ey] = monde.etiquettes.parentheses;
      const demiBanderole = ("Les parenthèses".length * 8.6 + 26) / 2;
      expect(Math.abs(ex - x) >= demiBanderole + 66 || Math.abs(ey - y) >= 34).toBe(true);
      // Ni le bouton du Chimiodex.
      expect(Math.hypot(monde.chimiodex[0] - x, monde.chimiodex[1] - y)).toBeGreaterThan(200);
    });

    it(nom + " : le nid est dessiné au stade du dragon, un œuf si l'on ne dit rien", () => {
      const etats = etatsDuJeu([]);
      const aile = "M46 62 Q22 40 26 72";
      const oeuf = 'rx="24" ry="30"';
      const sansRien = dessinerLeMonde(monde, etats, []);
      expect(sansRien).toContain(oeuf);
      expect(sansRien).not.toContain(aile);
      expect(dessinerLeMonde(monde, etats, [], 0)).toBe(sansRien);
      const jeune = dessinerLeMonde(monde, etats, [], 3);
      expect(jeune).toContain(aile);
      expect(jeune).not.toContain(oeuf);
      expect(jeune).not.toContain("NaN");
      expect(jeune).not.toContain("undefined");
      // Le reste de la carte ne change pas : une pastille par épisode.
      expect(jeune.split('r="15.5"').length - 1).toBe(68);
    });

    it(nom + " : le pion se tient sur le sentier, juste avant l'étape", () => {
      const pion = placeDuPion("ep4", monde);
      const etape = monde.stations.ep4;
      expect(Math.hypot(pion.x - etape.x, pion.y - 25 - etape.y)).toBeCloseTo(Math.hypot(24, 12), 5);
      // Pour la première étape d'une île, il se tient sur l'étape elle-même.
      const depart = placeDuPion("ep1", monde);
      expect(depart).toEqual({ x: monde.stations.ep1.x, y: monde.stations.ep1.y + 25 });
    });
  }
});

describe("accroche", () => {
  it("garde les premières phrases tant qu'elles tiennent", () => {
    expect(accroche("Une. Deux. Trois.", 10)).toBe("Une. Deux.");
    expect(accroche("Une. Deux. Trois.", 100)).toBe("Une. Deux. Trois.");
  });

  it("garde toujours la première phrase, même trop longue", () => {
    expect(accroche("Une phrase vraiment longue. Courte.", 5)).toBe("Une phrase vraiment longue.");
  });

  it("coupe aussi après un point d'interrogation", () => {
    expect(accroche("Pourquoi ? Parce que. Voilà tout.", 22)).toBe("Pourquoi ? Parce que.");
  });
});

describe("arcEntre", () => {
  it("part du premier point et arrive au second", () => {
    const trace = arcEntre({ x: 10, y: 20 }, { x: 110, y: 20 });
    expect(trace.startsWith("M10 20Q")).toBe(true);
    expect(trace.endsWith(" 110 20")).toBe(true);
  });
});
