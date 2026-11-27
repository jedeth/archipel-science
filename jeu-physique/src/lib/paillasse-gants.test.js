/*
  TESTS DE LA PAILLASSE DES GANTS
  Les règles d'abord (serrer, lâcher, faire le point), puis la disposition : chaque défi de
  l'atelier doit tenir dans le cadre, au début comme une fois la molécule construite.
*/
import { describe, it, expect } from "vitest";
import {
  LIAISON_LA_PLUS_FORTE, poserLesAtomes, gantsLibres, gantsEnLAir, liaisonEntre, serrer, lacher, toutLacher,
  resteUnGeste, faireLePoint, LARGEUR, HAUTEUR, LONGUEUR_DE_LIAISON, TIGE_DU_GANT, RAYON_DU_GANT,
  rayonDe, anglesDesBras, auBoutDuBras, disposer, dessinDeLaLiaison
} from "./paillasse-gants.js";
import { DEFIS, PIEGE } from "../episodes/labo/defis.js";

// Pose des atomes puis serre les mains demandées : [[1, 3], [2, 3]] = l'atome 1 avec le 3,
// puis le 2 avec le 3. Tout geste refusé fait échouer le test.
function construire(symboles, mains) {
  let etat = poserLesAtomes(symboles);
  for (const [a, b] of mains) {
    const essai = serrer(etat, a, b);
    expect(essai.refus, a + " avec " + b).toBeNull();
    etat = essai.etat;
  }
  return etat;
}

const EAU = () => construire(["H", "H", "O"], [[1, 3], [2, 3]]);
const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

/*
  Cherche UNE façon d'accrocher tous les atomes en une molécule, en essayant les gestes un
  par un et en revenant en arrière quand ça coince. Rend l'état final, ou null si aucune
  façon ne marche. C'est ce que ferait un joueur très patient.
*/
function trouverLaMolecule(etat, dejaVus = new Set()) {
  const verdict = faireLePoint(etat).verdict;
  if (verdict === "molecule") { return etat; }
  if (verdict !== "en-cours") { return null; }
  // La même situation atteinte par un autre chemin : inutile de la refouiller.
  const cle = etat.liaisons.map((l) => Math.min(l.a, l.b) + "-" + Math.max(l.a, l.b) + "x" + l.ordre).sort().join(" ");
  if (dejaVus.has(cle)) { return null; }
  dejaVus.add(cle);
  for (const a of etat.atomes) {
    for (const b of etat.atomes) {
      if (a.id >= b.id) { continue; }
      const essai = serrer(etat, a.id, b.id);
      if (essai.refus !== null) { continue; }
      const trouve = trouverLaMolecule(essai.etat, dejaVus);
      if (trouve !== null) { return trouve; }
    }
  }
  return null;
}

const ASSEMBLAGES = DEFIS.filter((defi) => defi.sorte === "assemblage");

describe("poser les atomes", () => {
  it("une boule par atome, numérotées, sans liaison", () => {
    const etat = poserLesAtomes(["H", "H", "O"]);
    expect(etat.atomes).toEqual([{ id: 1, element: "H" }, { id: 2, element: "H" }, { id: 3, element: "O" }]);
    expect(etat.liaisons).toEqual([]);
    expect(etat.prochainId).toBe(4);
  });
  it("chacun a ses gants : H 1, O 2, N 3, C 4", () => {
    const etat = poserLesAtomes(["H", "O", "N", "C"]);
    expect([1, 2, 3, 4].map((id) => gantsLibres(etat, id))).toEqual([1, 2, 3, 4]);
    expect(gantsEnLAir(etat)).toBe(10);
  });
});

describe("serrer la main", () => {
  it("prend un gant à chacun, et ne touche pas à l'état d'avant", () => {
    const avant = poserLesAtomes(["H", "H", "O"]);
    const { etat, refus } = serrer(avant, 1, 3);
    expect(refus).toBeNull();
    expect(gantsLibres(etat, 1)).toBe(0);
    expect(gantsLibres(etat, 3)).toBe(1);
    expect(liaisonEntre(etat, 3, 1)).toMatchObject({ a: 1, b: 3, ordre: 1 });
    expect(avant.liaisons).toEqual([]);
  });
  it("deux fois, trois fois : liaison double, puis triple", () => {
    let etat = poserLesAtomes(["N", "N"]);
    for (const ordre of [1, 2, 3]) {
      etat = serrer(etat, 1, 2).etat;
      expect(liaisonEntre(etat, 1, 2).ordre).toBe(ordre);
    }
    expect(etat.liaisons.length).toBe(1);
    expect(gantsEnLAir(etat)).toBe(0);
  });
  it("refuse le même atome des deux côtés", () => {
    const avant = poserLesAtomes(["O", "O"]);
    const essai = serrer(avant, 1, 1);
    expect(essai.refus).toBe("meme");
    expect(essai.etat).toBe(avant);
  });
  it("refuse quand un atome n'a plus de gant, et dit lequel", () => {
    const avant = construire(["H", "H", "O"], [[1, 3]]);
    const essai = serrer(avant, 2, 1);
    expect(essai).toMatchObject({ refus: "plus-de-gant", atome: 1 });
    expect(essai.etat).toBe(avant);
  });
  it("refuse une quatrième poignée de main entre les deux mêmes", () => {
    const avant = construire(["C", "C"], [[1, 2], [1, 2], [1, 2]]);
    expect(liaisonEntre(avant, 1, 2).ordre).toBe(LIAISON_LA_PLUS_FORTE);
    expect(gantsLibres(avant, 1)).toBe(1);
    expect(serrer(avant, 1, 2).refus).toBe("triple");
  });
});

describe("lâcher", () => {
  it("une liaison double redevient simple, une simple disparaît", () => {
    const double = construire(["O", "O"], [[1, 2], [1, 2]]);
    const id = liaisonEntre(double, 1, 2).id;
    const simple = lacher(double, id);
    expect(liaisonEntre(simple, 1, 2).ordre).toBe(1);
    expect(gantsEnLAir(simple)).toBe(2);
    const rien = lacher(simple, id);
    expect(rien.liaisons).toEqual([]);
    expect(gantsEnLAir(rien)).toBe(4);
  });
  it("une liaison inconnue : rien ne change", () => {
    const etat = EAU();
    expect(lacher(etat, 99)).toBe(etat);
  });
  it("tout lâcher garde les atomes", () => {
    const etat = toutLacher(EAU());
    expect(etat.liaisons).toEqual([]);
    expect(etat.atomes.length).toBe(3);
    expect(gantsEnLAir(etat)).toBe(4);
  });
});

describe("faire le point", () => {
  it("au début : en cours, tous les gants libres", () => {
    expect(faireLePoint(poserLesAtomes(["H", "H", "O"]))).toEqual({ verdict: "en-cours", libres: 4, groupes: 3, mains: 0 });
  });
  it("l'eau : plus de gant libre, un seul morceau", () => {
    expect(faireLePoint(EAU())).toEqual({ verdict: "molecule", libres: 0, groupes: 1, mains: 2 });
  });
  it("une liaison double compte deux poignées de main", () => {
    expect(faireLePoint(construire(["C", "O", "O"], [[1, 2], [1, 2], [1, 3], [1, 3]]))).toMatchObject({ verdict: "molecule", mains: 4 });
  });
  it("H–H avec l'oxygène tout seul : coincé, deux gants en l'air", () => {
    const etat = construire(["H", "H", "O"], [[1, 2]]);
    expect(resteUnGeste(etat)).toBe(false);
    expect(faireLePoint(etat)).toMatchObject({ verdict: "coince", libres: 2, groupes: 2 });
  });
  it("le piège H + O : une main, et un gant qui reste en l'air", () => {
    const etat = construire(PIEGE.atomes, [[1, 2]]);
    expect(faireLePoint(etat)).toEqual({ verdict: "coince", libres: 1, groupes: 1, mains: 1 });
  });
  it("plus de gant libre mais plusieurs morceaux : ce n'est pas UNE molécule", () => {
    // Deux carbones liés trois fois, un hydrogène chacun, et les quatre autres par paires.
    const etat = construire(["C", "C", "H", "H", "H", "H", "H", "H"], [[1, 2], [1, 2], [1, 2], [1, 3], [2, 4], [5, 6], [7, 8]]);
    expect(faireLePoint(etat)).toMatchObject({ verdict: "morceaux", libres: 0, groupes: 3 });
  });
  it("tant qu'un geste reste possible, rien n'est conclu", () => {
    const etat = construire(["H", "H", "O"], [[1, 3]]);
    expect(resteUnGeste(etat)).toBe(true);
    expect(faireLePoint(etat).verdict).toBe("en-cours");
  });
});

describe("les défis de l'atelier sur la paillasse", () => {
  it("chaque molécule du sentier peut être construite", () => {
    for (const defi of ASSEMBLAGES.filter((d) => d.molecule !== null)) {
      expect(trouverLaMolecule(poserLesAtomes(defi.atomes)), defi.id).not.toBeNull();
    }
  });
  it("le piège ne peut pas l'être, de quelque façon qu'on s'y prenne", () => {
    expect(trouverLaMolecule(poserLesAtomes(PIEGE.atomes))).toBeNull();
  });
});

describe("la disposition", () => {
  // Rien ne dépasse du cadre : ni une boule, ni un gant libre au bout de son bras.
  // « sansGrandir » : le cadre doit en plus avoir gardé sa taille ordinaire.
  function verifierLeCadre(etat, nom, sansGrandir = true) {
    const { places, gants, cadre } = disposer(etat);
    if (sansGrandir) { expect(cadre, nom).toEqual({ largeur: LARGEUR, hauteur: HAUTEUR }); }
    for (const atome of etat.atomes) {
      const p = places[atome.id];
      const rayon = rayonDe(atome.element);
      expect(p.x - rayon, nom).toBeGreaterThanOrEqual(0);
      expect(p.x + rayon, nom).toBeLessThanOrEqual(cadre.largeur);
      expect(p.y - rayon, nom).toBeGreaterThanOrEqual(0);
      expect(p.y + rayon, nom).toBeLessThanOrEqual(cadre.hauteur);
    }
    for (const gant of gants) {
      const element = etat.atomes.find((atome) => atome.id === gant.atome).element;
      const bout = auBoutDuBras(places[gant.atome], gant.angle, rayonDe(element) + TIGE_DU_GANT);
      expect(bout.x - RAYON_DU_GANT, nom).toBeGreaterThanOrEqual(0);
      expect(bout.x + RAYON_DU_GANT, nom).toBeLessThanOrEqual(cadre.largeur);
      expect(bout.y - RAYON_DU_GANT, nom).toBeGreaterThanOrEqual(0);
      expect(bout.y + RAYON_DU_GANT, nom).toBeLessThanOrEqual(cadre.hauteur);
    }
  }
  // Deux boules ne se recouvrent jamais.
  function verifierLesBoules(etat, nom) {
    const { places } = disposer(etat);
    for (const a of etat.atomes) {
      for (const b of etat.atomes) {
        if (a.id >= b.id) { continue; }
        expect(distance(places[a.id], places[b.id]), nom + " " + a.id + "/" + b.id)
          .toBeGreaterThanOrEqual(rayonDe(a.element) + rayonDe(b.element));
      }
    }
  }

  it("au début, chaque défi tient dans le cadre, sans boules qui se recouvrent", () => {
    for (const defi of ASSEMBLAGES) {
      const etat = poserLesAtomes(defi.atomes);
      verifierLeCadre(etat, defi.id);
      verifierLesBoules(etat, defi.id);
    }
  });
  it("une fois la molécule construite aussi", () => {
    for (const defi of ASSEMBLAGES.filter((d) => d.molecule !== null)) {
      const etat = trouverLaMolecule(poserLesAtomes(defi.atomes));
      verifierLeCadre(etat, defi.id);
      verifierLesBoules(etat, defi.id);
      expect(disposer(etat).gants, defi.id).toEqual([]);
    }
  });
  it("en chemin aussi, pour la plus grosse : chaque étape de la construction de l'éthane", () => {
    // Deux chemins : les deux carbones d'abord, ou chaque carbone avec ses hydrogènes
    // d'abord. En chemin, le cadre a le droit de grandir un peu ; rien ne doit en sortir.
    const chemins = [
      [[1, 2], [1, 3], [1, 4], [1, 5], [2, 6], [2, 7], [2, 8]],
      [[1, 3], [1, 4], [1, 5], [2, 6], [2, 7], [2, 8], [1, 2]]
    ];
    for (const mains of chemins) {
      for (let n = 0; n <= mains.length; n += 1) {
        const etat = construire(["C", "C", "H", "H", "H", "H", "H", "H"], mains.slice(0, n));
        verifierLeCadre(etat, "éthane, " + n + " mains", false);
        verifierLesBoules(etat, "éthane, " + n + " mains");
        expect(disposer(etat).cadre.largeur).toBe(LARGEUR);
        expect(disposer(etat).cadre.hauteur).toBeLessThanOrEqual(HAUTEUR * 1.25);
      }
    }
  });
  it("un bras par gant libre", () => {
    const etat = construire(["H", "H", "O"], [[1, 3]]);
    const { gants } = disposer(etat);
    expect(gants.length).toBe(gantsEnLAir(etat));
    expect(gants.filter((g) => g.atome === 3).length).toBe(1);
    expect(gants.filter((g) => g.atome === 1).length).toBe(0);
  });
  it("deux atomes qui se tiennent sont à une longueur de liaison", () => {
    const etat = EAU();
    const { places } = disposer(etat);
    expect(distance(places[1], places[3])).toBeCloseTo(LONGUEUR_DE_LIAISON, 0);
    expect(distance(places[2], places[3])).toBeCloseTo(LONGUEUR_DE_LIAISON, 0);
  });
  it("l'eau est coudée : 104,5° entre ses deux liaisons, les hydrogènes en bas", () => {
    const { places } = disposer(EAU());
    const versH1 = Math.atan2(places[1].y - places[3].y, places[1].x - places[3].x);
    const versH2 = Math.atan2(places[2].y - places[3].y, places[2].x - places[3].x);
    expect(Math.abs(versH1 - versH2) * 180 / Math.PI).toBeCloseTo(104.5, 0);
    expect(places[1].y).toBeGreaterThan(places[3].y);
    expect(places[2].y).toBeGreaterThan(places[3].y);
  });
  it("le dioxyde de carbone est droit : le carbone au milieu des deux oxygènes", () => {
    const { places } = disposer(construire(["C", "O", "O"], [[1, 2], [1, 2], [1, 3], [1, 3]]));
    expect((places[2].x + places[3].x) / 2).toBeCloseTo(places[1].x, 0);
    expect(places[2].y).toBeCloseTo(places[1].y, 0);
    expect(places[3].y).toBeCloseTo(places[1].y, 0);
  });
  it("un carbone seul tend ses quatre bras en croix", () => {
    const angles = anglesDesBras("C", 4);
    expect(angles.length).toBe(4);
    expect(angles[1] - angles[0]).toBeCloseTo(Math.PI / 2);
  });
  it("une très grosse molécule agrandit le cadre au lieu de dépasser", () => {
    const etat = poserLesAtomes(Array(30).fill("C"));
    const { places, cadre } = disposer(etat);
    expect(cadre.hauteur).toBeGreaterThan(HAUTEUR);
    for (const atome of etat.atomes) {
      expect(places[atome.id].y + rayonDe("C")).toBeLessThanOrEqual(cadre.hauteur);
      expect(places[atome.id].x + rayonDe("C")).toBeLessThanOrEqual(cadre.largeur);
    }
  });
});

describe("le dessin d'une liaison", () => {
  const A = { x: 100, y: 100 };
  const B = { x: 176, y: 100 };
  it("un trait et deux gants serrés par poignée de main", () => {
    for (const ordre of [1, 2, 3]) {
      const dessin = dessinDeLaLiaison(A, B, ordre);
      expect(dessin.traits.length).toBe(ordre);
      expect(dessin.gants.length).toBe(2 * ordre);
    }
  });
  it("les gants sont au milieu, les traits côte à côte", () => {
    const simple = dessinDeLaLiaison(A, B, 1);
    expect((simple.gants[0].x + simple.gants[1].x) / 2).toBeCloseTo(138);
    expect(simple.gants[0].y).toBeCloseTo(100);
    const double = dessinDeLaLiaison(A, B, 2);
    expect(double.traits[0].y1).not.toBeCloseTo(double.traits[1].y1);
    expect((double.traits[0].y1 + double.traits[1].y1) / 2).toBeCloseTo(100);
  });
  it("deux boules au même endroit ne font pas planter le dessin", () => {
    const dessin = dessinDeLaLiaison(A, A, 1);
    expect(Number.isFinite(dessin.traits[0].x2)).toBe(true);
  });
});
