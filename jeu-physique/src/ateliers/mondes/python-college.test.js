// Les essais des deux modes du collège du monde du python (14 décembre 2026) : la condition
// (python3) et la tortue (python4). Les nombres attendus sont ceux que python3 (3.10) a affichés
// en lançant les programmes des fiches ; la tortue, elle, a été rejouée par une tortue d'essai
// (le module turtle demande une fenêtre) : départ en (0 ; 0), le nez vers l'est, y vers le haut.
import { describe, it, expect } from "vitest";
import { PYTHON, AIGUILLAGES, SORTIES, executerLaCondition, lignesDeLaCondition, cheminDeLaTortue, toursPourFermer, sDeLaValeur, valeurDuCurseur, departDuCurseur } from "./python.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";
import { ETAPES } from "../../episodes/moule/contenus/python.js";

const lire = (donnee, v) => { const r = PYTHON.regler(donnee); return PYTHON.mesures(r, donnee.mode, sDeLaValeur(r, donnee.mode, v)); };
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "python", vue: [320, 280], python: donnee, corps: [{ id: "x", forme: "disque", x: 40, y: 252, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });
const proche = (points) => points.map(({ x, y }) => [Math.round(x * 1000) / 1000 + 0, Math.round(y * 1000) / 1000 + 0]);

describe("la condition (python3)", () => {
  it("choisit comme Python : if vitesse > 50, Freiner ; else, Accélérer", () => {
    // python3, avec vitesse = 0, 30, 50, 55, 60, 100 : Accélérer, Accélérer, Accélérer, Freiner, Freiner, Freiner.
    const affiche = [0, 30, 50, 55, 60, 100].map((v) => executerLaCondition(1, v).affiche);
    expect(affiche).toEqual(["Accélérer", "Accélérer", "Accélérer", "Freiner", "Freiner", "Freiner"]);
  });
  it("avec elif, la première question vraie gagne, et les suivantes ne sont pas posées", () => {
    // python3, vitesse = 40 : Garder (le programme de la fiche, recopié ligne à ligne ci-dessous).
    expect(executerLaCondition(2, 40)).toEqual({ branche: 2, reponses: [false, true], questions: 2, affiche: "Garder" });
    expect(executerLaCondition(2, 60)).toEqual({ branche: 1, reponses: [true, null], questions: 1, affiche: "Freiner" });
    expect(executerLaCondition(2, 30)).toEqual({ branche: 3, reponses: [false, false], questions: 2, affiche: "Accélérer" });
    expect(executerLaCondition(2, 50).affiche).toBe("Garder");               // 50 ne dépasse pas 50
    expect(lignesDeLaCondition(2, 40).map(([texte]) => texte)).toEqual([
      "vitesse = 40", "if vitesse > 50:", '    print("Freiner")', "elif vitesse > 30:", '    print("Garder")', "else:", '    print("Accélérer")',
    ]);
    expect(Object.keys(AIGUILLAGES)).toEqual(["1", "2"]);
    expect(SORTIES).toEqual({ Freiner: 1, Garder: 2, "Accélérer": 3 });
  });
  it("le compteur dit la vitesse, les questions posées, et l'écran", () => {
    expect(lire({ mode: "condition", branches: 2 }, 55)).toMatchObject({ x: 55, sortie: 1, branche: 1, questions: 1, lignes: ["vitesse vaut 55", "1 question posée", "écran : Freiner"] });
    expect(lire({ mode: "condition", branches: 2 }, 35).lignes).toEqual(["vitesse vaut 35", "2 questions posées", "écran : Garder"]);
    expect(lire({ mode: "condition" }, 0).sortie).toBe(3);                   // le réglage par défaut : if, else
  });
  it("le défi de la fiche : 50 est un cran, c'est la plus grande vitesse qui accélère encore, et le départ ne la donne pas", () => {
    const r = PYTHON.regler({ mode: "condition", branches: 1 });
    expect(valeurDuCurseur(r, "condition", sDeLaValeur(r, "condition", 50))).toBe(50);
    const accelere = Array.from({ length: 21 }, (_, k) => 5 * k).filter((v) => executerLaCondition(1, v).affiche === "Accélérer");
    expect(Math.max(...accelere)).toBe(50);
    const defi = ETAPES.python3.defis[0].figure;
    expect(defi.objectif.mesure).toEqual({ cle: "x", min: 50, max: 50 });
    expect(lire(defi.python, 20).x).not.toBe(50);
    expect(departDuCurseur(defi.python, 20)).toEqual({ x: 88, y: 252 });
  });
});

// Une petite tortue, pour rejouer ici les programmes des fiches qui ne sont pas des boucles
// « forward, left » (l'escalier, le piège) : mêmes règles que le module turtle.
function tortue(ordres) {
  let x = 0, y = 0, cap = 0;
  const traits = [];
  for (const [ordre, n] of ordres) {
    if (ordre === "forward") {
      const nx = x + n * Math.cos((cap * Math.PI) / 180), ny = y + n * Math.sin((cap * Math.PI) / 180);
      traits.push([x, y, nx, ny]); x = nx; y = ny;
    } else cap = (cap + (ordre === "left" ? n : -n) + 360) % 360;
  }
  return { traits, x: Math.round(x * 1000) / 1000 + 0, y: Math.round(y * 1000) / 1000 + 0, cap };
}
const fois = (n, bloc) => Array.from({ length: n }, () => bloc).flat();

describe("la tortue (python4, python5)", () => {
  it("for i in range(4): forward(100), left(90) ferme le carré, comme les huit lignes", () => {
    // La tortue d'essai : (0 ; 0), (100 ; 0), (100 ; 100), (0 ; 100), (0 ; 0), le nez revenu à l'est.
    const { points, cap } = cheminDeLaTortue(4, 90);
    expect(proche(points)).toEqual([[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]]);
    expect(cap).toBe(0);
    expect(tortue(fois(4, [["forward", 100], ["left", 90]])).traits).toHaveLength(4);
  });
  it("un virage par figure : le triangle en 3 tours, le pentagone en 5, l'hexagone en 6", () => {
    expect([90, 120, 72, 60].map(toursPourFermer)).toEqual([4, 3, 5, 6]);
    expect(toursPourFermer(33.3)).toBe(Infinity);                            // un virage qui ne ferme jamais : pas de boucle sans fin
    expect(lire({ mode: "tortue", virage: 33.3 }, 8).fermee).toBe(0);
    // La tortue d'essai, left(72) : (130,902 ; 95,106), puis (50 ; 153,884)… et retour en (0 ; 0).
    expect(proche(cheminDeLaTortue(5, 72).points).slice(1, 3)).toEqual([[100, 0], [130.902, 95.106]]);
    expect(proche(cheminDeLaTortue(5, 72).points).at(-1)).toEqual([0, 0]);
  });
  it("le compteur : pas encore fermée, revenue au départ, puis elle repasse sur ses traits", () => {
    expect(lire({ mode: "tortue", virage: 90 }, 0).lignes).toEqual(["range(0) : aucun tour", "rien n'est tracé"]);
    expect(lire({ mode: "tortue", virage: 90 }, 1).lignes).toEqual(["range(1) : 1 tour", "pas encore fermée"]);
    expect(lire({ mode: "tortue", virage: 90 }, 4)).toMatchObject({ fermee: 1, lignes: ["range(4) : 4 tours", "revenue au départ"] });
    expect(lire({ mode: "tortue", virage: 90 }, 5)).toMatchObject({ fermee: 0, lignes: [expect.anything(), "elle repasse sur ses traits"] });
    expect(lire({ mode: "tortue", virage: 90 }, 8)).toMatchObject({ fermee: 1, lignes: [expect.anything(), "fermée, et tracée deux fois"] });
    expect(lire({ mode: "tortue", virage: 120 }, 6).lignes[1]).toBe("fermée, et tracée deux fois");
  });
  it("le défi du pentagone : seul n = 5 ferme la figure, et le curseur ne part pas dessus", () => {
    const fermees = Array.from({ length: 9 }, (_, n) => n).filter((n) => lire({ mode: "tortue", virage: 72 }, n).fermee === 1);
    expect(fermees).toEqual([5]);
    const defi = ETAPES.python4.defis[1].figure;
    expect(defi.python).toEqual({ mode: "tortue", virage: 72 });
    expect(defi.objectif.mesure).toEqual({ cle: "fermee", min: 1 });
    expect(lire(defi.python, 1).fermee).toBe(0);
  });
  it("les nombres des fiches : l'escalier trace 200 traits, le piège un trait de 400, l'étoile se ferme", () => {
    // python3 et la tortue d'essai : 200 traits, la tortue finit en (500 ; 500).
    const escalier = tortue(fois(100, [["left", 90], ["forward", 5], ["right", 90], ["forward", 5]]));
    expect(escalier.traits).toHaveLength(200);
    expect([escalier.x, escalier.y]).toEqual([500, 500]);
    // Le piège : left(90) collée à gauche, hors de la boucle. Quatre traits bout à bout, de 0 à 400, puis un quart de tour.
    const piege = tortue([...fois(4, [["forward", 100]]), ["left", 90]]);
    expect([piege.x, piege.y, piege.cap]).toEqual([400, 0, 90]);
    // L'étoile de python5 : forward(40), right(144), cinq fois. La tortue d'essai : (40 ; 0), (7,639 ; −23,511), (20 ; 14,531)…
    expect(proche(cheminDeLaTortue(5, -144, 40).points)).toEqual([[0, 0], [40, 0], [7.639, -23.511], [20, 14.531], [32.361, -23.511], [0, 0]]);
  });
});

describe("le monde du python au collège, dans l'atelier", () => {
  it("le contrôle accepte les deux modes, leurs réglages et leurs objectifs", () => {
    expect(controlerLAtelier(atelier({ mode: "condition" }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "tortue" }, { reglages: [{ cle: "virage", nom: "Le virage" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "condition", branches: 2 }, { reglages: [{ cle: "branches", nom: "Le programme" }], objectif: { corps: "x", mesure: { cle: "sortie", min: 2, max: 2 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "tortue", virage: 200 }))).toContainEqual(expect.stringContaining("python.virage"));
    expect(controlerLAtelier(atelier({ mode: "condition", branches: 3 }))).toContainEqual(expect.stringContaining("python.branches"));
    expect(VALEURS_PAR_DEFAUT.virage.map((v) => v.valeur)).toEqual([90, 120, 72, 60]);
    expect(VALEURS_PAR_DEFAUT.branches.map((v) => v.valeur)).toEqual([1, 2]);
  });
  it("chaque mode se dessine, à chaque cran et pour chaque réglage, sans erreur", () => {
    // Un faux pinceau : il accepte tous les ordres de dessin, et mesure un texte à 6 pixels par signe.
    const ordres = [];
    const ctx = new Proxy({}, {
      get: (cible, nom) => (nom === "measureText" ? (t) => ({ width: 6 * t.length }) : nom in cible ? cible[nom] : (...args) => ordres.push(nom, args)),
      set: (cible, nom, valeur) => { cible[nom] = valeur; return true; },
    });
    const outils = { ecrireLesLignes: () => {}, ecrireLeNom: () => {}, fleche: () => {}, jauge: () => {} };
    for (const [donnee, crans] of [[{ mode: "condition", branches: 1 }, 20], [{ mode: "condition", branches: 2 }, 20], ...[90, 120, 72, 60].map((virage) => [{ mode: "tortue", virage }, 8])]) {
      const r = PYTHON.regler(donnee), g = PYTHON.geometrie(r, donnee.mode);
      for (let k = 0; k <= crans; k++) {
        const s = k / crans, m = PYTHON.mesures(r, donnee.mode, s);
        expect(() => PYTHON.dessiner(ctx, g, m, { r, mode: donnee.mode, s, etat: {}, accent: "#2fa46a", LARGEUR: 320, HAUTEUR: 280, outils })).not.toThrow();
      }
    }
    expect(ordres.length).toBeGreaterThan(0);
  });
});
