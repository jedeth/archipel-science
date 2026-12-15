// Les essais des modes de la seconde du monde du circuit (14 décembre 2026) : le carrefour et la
// maille de « Ce qui entre ressort » (circuit12). Les formules, sans écran ; ce que le compteur
// écrit ; ce qu'on garde au lâcher ; le contrôle d'une fiche ; et un dessin fait sur un faux
// canevas, pour vérifier qu'il ne casse pas et qu'aucun texte ne sort de la vue.
import { describe, it, expect } from "vitest";
import { CIRCUIT, CARREFOUR, cheminDuCarrefour, filDuCarrefour, intensiteDuFil, MAILLE, cheminDeLaMaille, dipoleDeLaMaille, tensionDeLaMaille, PARTS_DES_LAMPES, court } from "./circuit.js";
import { projeterSurLeChemin } from "./commun.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { fauxCanevas, outilsFactices } from "./canevas-factice.js";

const regle = (donnee, choisis = {}) => CIRCUIT.regler(donnee, choisis);
const mesurer = (donnee, s, choisis = {}, etat = {}) => CIRCUIT.mesures(regle(donnee, choisis), donnee.mode, s, etat);
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "circuit", vue: [320, 280], circuit: donnee, corps: [{ id: "a", forme: "disque", x: 70, y: 100, r: 13, nom: "l'ampèremètre" }], alt: "Un atelier.", ...extra });
// La fraction du chemin la plus proche d'un point (comme le doigt qui pose l'appareil).
const sDuCarrefour = (x, y) => projeterSurLeChemin(cheminDuCarrefour(), x, y);
const sDeLaMaille = (x, y) => projeterSurLeChemin(cheminDeLaMaille(), x, y);
// Le doigt prend l'appareil, le pose en s, le lâche : avancer garde la mesure.
function lacherEn(donnee, etat, s, choisis = {}) {
  const r = regle(donnee, choisis);
  CIRCUIT.avancer(etat, 16, { r, mode: donnee.mode, s, tenu: true, m: CIRCUIT.mesures(r, donnee.mode, s, etat) });
  CIRCUIT.avancer(etat, 16, { r, mode: donnee.mode, s, tenu: false, m: CIRCUIT.mesures(r, donnee.mode, s, etat) });
}

describe("le carrefour (noeuds, circuit12)", () => {
  const noeuds = { mode: "noeuds" };
  it("trouve le fil sous l'ampèremètre, partout sur le circuit", () => {
    expect(filDuCarrefour(sDuCarrefour(70, 100))).toBe("entree");
    expect(filDuCarrefour(sDuCarrefour(36, 120))).toBe("entree");
    expect(filDuCarrefour(sDuCarrefour(180, 100))).toBe("haut");
    expect(filDuCarrefour(sDuCarrefour(150, 172))).toBe("bas");
    expect(filDuCarrefour(sDuCarrefour(110, 140))).toBe("bas");
    expect(filDuCarrefour(sDuCarrefour(296, 180))).toBe("retour");
    expect(filDuCarrefour(sDuCarrefour(160, 250))).toBe("retour");
  });
  it("ce qui entre au carrefour en ressort : 3 A = 1 A + 2 A, puis 2 = 1 + 1, puis 1 = 1 + 0", () => {
    expect(mesurer(noeuds, sDuCarrefour(70, 100)).intensite).toBe(3);
    expect(mesurer(noeuds, sDuCarrefour(180, 100)).intensite).toBe(1);
    expect(mesurer(noeuds, sDuCarrefour(150, 172)).intensite).toBe(2);
    expect(mesurer(noeuds, sDuCarrefour(296, 180)).intensite).toBe(3);
    expect(mesurer(noeuds, sDuCarrefour(70, 100), { branche: 1 }).intensite).toBe(2);
    expect(mesurer(noeuds, sDuCarrefour(150, 172), { branche: 1 }).intensite).toBe(1);
    expect(mesurer(noeuds, sDuCarrefour(70, 100), { branche: 0 }).intensite).toBe(1);
    expect(mesurer(noeuds, sDuCarrefour(150, 172), { branche: 0 }).intensite).toBe(0);
    for (const branche of [2, 1, 0]) {
      const r = regle(noeuds, { branche });
      expect(intensiteDuFil("entree", r)).toBe(intensiteDuFil("haut", r) + intensiteDuFil("bas", r));
      expect(intensiteDuFil("retour", r)).toBe(intensiteDuFil("entree", r));
    }
  });
  it("écrit les mesures, et garde celle de chaque fil où l'ampèremètre est posé", () => {
    const etat = CIRCUIT.etatDeDepart(regle(noeuds), "noeuds");
    expect(mesurer(noeuds, sDuCarrefour(70, 100), {}, etat).lignes).toEqual(["l'ampèremètre : 3,00 A", "branché avant le carrefour", "arrivent : ? ; repartent : ? et ?"]);
    // Tenu, il ne garde rien : on ne note pas ce qu'il lit en passant.
    CIRCUIT.avancer(etat, 16, { r: regle(noeuds), mode: "noeuds", s: sDuCarrefour(180, 100), tenu: true, m: mesurer(noeuds, sDuCarrefour(180, 100), {}, etat) });
    expect(etat.lus).toEqual({});
    // Posé (au départ, ou lâché), il garde sa mesure.
    CIRCUIT.avancer(etat, 16, { r: regle(noeuds), mode: "noeuds", s: sDuCarrefour(70, 100), tenu: false, m: mesurer(noeuds, sDuCarrefour(70, 100), {}, etat) });
    expect(etat.lus).toEqual({ 2: { entree: 3 } });
    lacherEn(noeuds, etat, sDuCarrefour(180, 100));
    expect(mesurer(noeuds, sDuCarrefour(180, 100), {}, etat).lignes).toEqual(["l'ampèremètre : 1,00 A", "branché sur le fil de la lampe du haut", "arrivent : 3 A ; repartent : 1 A et ?"]);
    lacherEn(noeuds, etat, sDuCarrefour(150, 172));
    const m = mesurer(noeuds, sDuCarrefour(150, 172), {}, etat);
    expect(m.lignes).toEqual(["l'ampèremètre : 2,00 A", "branché sur le fil du moteur", "arrivent : 3 A ; repartent : 1 A et 2 A"]);
    expect(m.mesures).toBe(3);
    // Un autre branchement a ses mesures à lui.
    expect(mesurer(noeuds, sDuCarrefour(150, 172), { branche: 1 }, etat).mesures).toBe(0);
    expect(mesurer(noeuds, sDuCarrefour(150, 172), { branche: 1 }, etat).lignes[1]).toBe("branché sur le fil de la deuxième lampe");
    expect(mesurer(noeuds, sDuCarrefour(150, 172), { branche: 0 }, etat).lignes[1]).toBe("branché sur le fil coupé");
    expect(mesurer(noeuds, sDuCarrefour(296, 180), {}, etat).lignes[1]).toBe("branché après le second carrefour");
  });
  it("avec « connus: 1 », écrit déjà les deux mesures de l'énoncé : il ne manque que le fil du bas", () => {
    const donnee = { mode: "noeuds", connus: 1 }, etat = CIRCUIT.etatDeDepart(regle(donnee), "noeuds");
    expect(etat.lus).toEqual({ 2: { entree: 3, haut: 1 } });
    expect(mesurer(donnee, sDuCarrefour(70, 100), {}, etat).lignes[2]).toBe("arrivent : 3 A ; repartent : 1 A et ?");
    lacherEn(donnee, etat, sDuCarrefour(150, 172));
    expect(mesurer(donnee, sDuCarrefour(150, 172), {}, etat).lignes[2]).toBe("arrivent : 3 A ; repartent : 1 A et 2 A");
    expect(CIRCUIT.etatDeDepart(regle(noeuds), "noeuds").lus).toEqual({});
  });
  it("a un chemin fait de fils droits, sans saut, dans la vue", () => {
    const chemin = cheminDuCarrefour();
    for (let k = 1; k < chemin.length; k++) {
      expect(chemin[k].x === chemin[k - 1].x || chemin[k].y === chemin[k - 1].y, "segment " + k).toBe(true);
      expect(chemin[k].x !== chemin[k - 1].x || chemin[k].y !== chemin[k - 1].y, "segment " + k).toBe(true);
    }
    for (const p of chemin) { expect(p.x).toBeGreaterThanOrEqual(20); expect(p.x).toBeLessThanOrEqual(300); expect(p.y).toBeGreaterThanOrEqual(90); expect(p.y).toBeLessThanOrEqual(260); }
    expect(CARREFOUR.a).toBeLessThan(CARREFOUR.milieu);
  });
});

describe("la maille (mailles, circuit12)", () => {
  const mailles = { mode: "mailles" };
  it("trouve ce qui est aux bornes du voltmètre", () => {
    expect(dipoleDeLaMaille(sDeLaMaille(80, 100))).toBe(0);
    expect(dipoleDeLaMaille(sDeLaMaille(160, 100))).toBe(1);
    expect(dipoleDeLaMaille(sDeLaMaille(240, 100))).toBe(2);
    expect(dipoleDeLaMaille(sDeLaMaille(160, 214))).toBe("pile");
    expect(dipoleDeLaMaille(sDeLaMaille(120, 100))).toBe("fil");
    expect(dipoleDeLaMaille(sDeLaMaille(290, 150))).toBe("fil");
  });
  it("partage la tension de la pile entre les lampes : 1,5 V chacune, ou 0,75, 1,5 et 2,25 V", () => {
    const r = regle(mailles);
    expect([0, 1, 2].map((k) => tensionDeLaMaille(k, r))).toEqual([1.5, 1.5, 1.5]);
    const d = regle(mailles, { trio: 2 });
    expect([0, 1, 2].map((k) => tensionDeLaMaille(k, d))).toEqual([0.75, 1.5, 2.25]);
    expect(tensionDeLaMaille("pile", r)).toBe(4.5);
    expect(tensionDeLaMaille("fil", r)).toBe(0);
    // La loi des mailles : la pile donne ce que les lampes prennent, quelles qu'elles soient.
    for (const trio of [1, 2]) expect(PARTS_DES_LAMPES[trio].reduce((a, b) => a + b, 0)).toBe(6);
  });
  it("écrit la somme des lampes quand les trois sont mesurées", () => {
    const etat = CIRCUIT.etatDeDepart(regle(mailles), "mailles");
    expect(mesurer(mailles, sDeLaMaille(80, 100), {}, etat).lignes).toEqual(["le voltmètre : 1,50 V", "aux bornes de la lampe de gauche", "lampes : ? + ? + ? V"]);
    for (const x of [80, 160, 240]) lacherEn(mailles, etat, sDeLaMaille(x, 100));
    lacherEn(mailles, etat, sDeLaMaille(160, 214));
    expect(mesurer(mailles, sDeLaMaille(160, 214), {}, etat).lignes).toEqual(["le voltmètre : 4,50 V", "aux bornes de la pile", "lampes : 1,5 + 1,5 + 1,5 = 4,5 V"]);
    expect(mesurer(mailles, sDeLaMaille(240, 100), { trio: 2 }, etat).lignes).toEqual(["le voltmètre : 2,25 V", "aux bornes de la lampe de droite", "lampes : ? + ? + ? V"]);
    for (const x of [80, 160, 240]) lacherEn(mailles, etat, sDeLaMaille(x, 100), { trio: 2 });
    expect(mesurer(mailles, sDeLaMaille(240, 100), { trio: 2 }, etat).lignes[2]).toBe("lampes : 0,75 + 1,5 + 2,25 = 4,5 V");
    expect(mesurer(mailles, sDeLaMaille(240, 100), { trio: 2 }, etat).mesures).toBe(3);
    expect(mesurer(mailles, sDeLaMaille(120, 100), {}, etat).lignes[1]).toBe("aux deux bouts d'un fil");
  });
  it("pend le voltmètre à l'intérieur de la boucle, sans saut aux coins", () => {
    const g = CIRCUIT.geometrie(regle(mailles), "mailles");
    expect(CIRCUIT.positionDuCurseur(g, sDeLaMaille(160, 100), "mailles")).toEqual({ x: 160, y: 138 });
    expect(CIRCUIT.positionDuCurseur(g, sDeLaMaille(160, 214), "mailles")).toEqual({ x: 160, y: 170 });
    expect(CIRCUIT.positionDuCurseur(g, sDeLaMaille(290, 150), "mailles")).toEqual({ x: 252, y: 150 });
    // Tout le tour, pas à pas : le voltmètre ne bondit jamais de plus que son pied.
    let avant = CIRCUIT.positionDuCurseur(g, 0, "mailles");
    for (let k = 1; k <= 400; k++) {
      const ici = CIRCUIT.positionDuCurseur(g, k / 400, "mailles");
      expect(Math.hypot(ici.x - avant.x, ici.y - avant.y)).toBeLessThan(2.5);
      avant = ici;
    }
    // Les autres modes ne disent rien : l'atelier prend le point de leur axe, comme avant.
    expect(CIRCUIT.positionDuCurseur(CIRCUIT.geometrie(regle({ mode: "ohm" }), "ohm"), 0.5, "ohm")).toBeUndefined();
    expect(CIRCUIT.etatDeDepart(regle({ mode: "ohm" }), "ohm")).toEqual({});
  });
});

describe("les modes de la seconde, dans une fiche", () => {
  it("se contrôlent, avec leurs réglages et leurs objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "noeuds" }, { reglages: [{ cle: "branche", nom: "En bas" }], objectif: { corps: "a", mode: "arreter", reglages: { branche: 1 }, mesure: { cle: "intensite", min: 1.99, max: 2.01 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "mailles" }, { reglages: [{ cle: "trio", nom: "Les lampes" }], objectif: { corps: "a", mode: "arreter", reglages: { trio: 2 }, mesure: { cle: "tension", min: 2.2, max: 2.3 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "noeuds" }, { reglages: [{ cle: "trio", nom: "Les lampes" }] }))).toContainEqual(expect.stringContaining("mode mailles"));
    expect(controlerLAtelier(atelier({ mode: "noeuds", branche: 9 }))).toContainEqual(expect.stringContaining("circuit.branche"));
    expect(VALEURS_PAR_DEFAUT.branche.map((v) => v.valeur)).toEqual([2, 1, 0]);
    expect(VALEURS_PAR_DEFAUT.trio.map((v) => v.nom)).toEqual(["pareilles", "différentes"]);
    expect(court(0.75)).toBe("0,75");
    expect(court(3)).toBe("3");
  });
  it("se dessinent sans erreur, et aucun texte ne sort de la vue", () => {
    for (const [mode, choix, points] of [["noeuds", [{ branche: 2 }, { branche: 1 }, { branche: 0 }], [[70, 100], [180, 100], [150, 172], [296, 200], [100, 250]]],
      ["mailles", [{ trio: 1 }, { trio: 2 }], [[80, 100], [160, 100], [240, 100], [160, 214], [290, 150], [30, 150], [110, 214]]]]) {
      for (const choisis of choix) {
        const donnee = { mode }, r = regle(donnee, choisis), g = CIRCUIT.geometrie(r, mode), etat = CIRCUIT.etatDeDepart(r, mode);
        for (const [x, y] of points) {
          const s = projeterSurLeChemin(g.chemin, x, y);
          lacherEn(donnee, etat, s, choisis);
          const ctx = fauxCanevas(), m = CIRCUIT.mesures(r, mode, s, etat);
          CIRCUIT.dessiner(ctx, g, m, { r, mode, s, etat, accent: "#2b78c5", LARGEUR: 320, HAUTEUR: 280, nom: undefined, outils: outilsFactices(320, 280) });
          expect(ctx.erreurs(320, 280), mode + " " + JSON.stringify(choisis) + " en " + x + ", " + y).toEqual([]);
        }
      }
    }
  });
});
