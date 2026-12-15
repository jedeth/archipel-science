// Les essais des quatre modes du collège du monde du repère (14 décembre 2026) : la somme
// (tresor4), le milieu (tresor5), la pente (tresor6) et le cercle (compas10).
// Les nombres que disent les fiches, le contrôle de leurs ateliers, et le dessin, qui ne doit
// rien écrire hors de la vue. Les essais des quatre premiers modes restent dans mondes.test.js.
import { describe, it, expect } from "vitest";
import { REPERE, sDeLaValeur, valeurDuCurseur, departDuCurseur, versLaVue, QUADRILLAGES, PREMIER_TRAJET, PONTS, LONGUEUR_DU_PONT, TOITS, hauteurDuToit, angleEnM } from "./repere.js";
import { pointDeLAxe, projeterSurLAxe } from "./index.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";

// Lire le compteur pour une donnée de fiche, le curseur posé sur la valeur v.
const lire = (donnee, v) => { const r = REPERE.regler(donnee); return REPERE.mesures(r, donnee.mode, sDeLaValeur(r, donnee.mode, v)); };
// Toutes les valeurs du curseur d'un mode, d'un bout à l'autre, cran par cran.
const lesValeurs = (de, a, pas) => Array.from({ length: Math.round((a - de) / pas) + 1 }, (_, k) => de + k * pas);
// Un atelier du repère, comme le fabriquent tresor.js et compas.js.
const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "repere", vue: [320, 280], repere: donnee, corps: [{ id: "x", forme: "disque", x: 160, y: 140, r: 11, nom: "le point M" }], alt: "Un atelier.", ...extra });

describe("la somme bout à bout (tresor4)", () => {
  it("ajoute case par case : (3 ; 2) + (1 ; 4) = (4 ; 6), et (3 ; 2) + (2 ; −3) = (5 ; −1), l'exemple de la carte", () => {
    expect(PREMIER_TRAJET).toEqual([3, 2]);
    expect(lire({ mode: "somme", trajet: 1 }, 4)).toMatchObject({ vx: 1, vy: 4, sx: 4, sy: 6, nul: 0, lignes: ["(3 ; 2) + (1 ; 4) = (4 ; 6)", "AB + BC = AC"] });
    expect(lire({ mode: "somme", trajet: 2 }, -3)).toMatchObject({ sx: 5, sy: -1, lignes: ["(3 ; 2) + (2 ; −3) = (5 ; −1)", "AB + BC = AC"] });
  });
  it("arrive au même point dans les deux ordres, pour chaque trajet et chaque cran", () => {
    for (const trajet of [1, 2, -3]) for (const y of lesValeurs(-4, 5, 1)) {
      const dAbord = lire({ mode: "somme", trajet }, y), ensuite = lire({ mode: "somme", trajet, ordre: 2 }, y);
      expect([ensuite.sx, ensuite.sy], trajet + " ; " + y).toEqual([dAbord.sx, dAbord.sy]);
    }
    expect(lire({ mode: "somme", trajet: 1, ordre: 2 }, 4).lignes).toEqual(["(1 ; 4) + (3 ; 2) = (4 ; 6)", "AD + DC = AC"]);
  });
  it("ne revient au départ qu'avec l'opposé, (−3 ; −2) : le vecteur nul (le défi 1)", () => {
    const retours = [];
    for (const trajet of [1, 2, -3]) for (const y of lesValeurs(-4, 5, 1)) if (lire({ mode: "somme", trajet }, y).nul) retours.push([trajet, y]);
    expect(retours).toEqual([[-3, -2]]);
    expect(lire({ mode: "somme", trajet: -3 }, -2).lignes).toEqual(["(3 ; 2) + (−3 ; −2) = (0 ; 0)", "AB + BA = AA : le vecteur nul", "on est revenu au départ"]);
  });
  it("tient l'arrivée C dans le quadrillage, à chaque cran", () => {
    const Q = QUADRILLAGES.somme;
    for (const trajet of [1, 2, -3]) for (const y of lesValeurs(-4, 5, 1)) {
      const { sx, sy } = lire({ mode: "somme", trajet }, y);
      expect(sx >= Q.xmin && sx <= Q.xmax && sy >= Q.ymin && sy <= Q.ymax, sx + " ; " + sy).toBe(true);
    }
  });
});

describe("le milieu du pont (tresor5)", () => {
  it("mesure 10 de long, 6 de large et 8 de haut, sur les deux ponts", () => {
    for (const { A, B } of Object.values(PONTS)) {
      expect([B[0] - A[0], B[1] - A[1]]).toEqual([6, 8]);
      expect(Math.hypot(B[0] - A[0], B[1] - A[1])).toBe(LONGUEUR_DU_PONT);
    }
  });
  it("met le milieu à la moyenne des bouts : (5 ; 5) pour le pont du résumé, (4 ; 5) pour celui de la carte", () => {
    expect(lire({ mode: "milieu", pont: 1 }, 5)).toMatchObject({ mx: 5, my: 5, am: 5, mb: 5, milieu: 1, lignes: ["M(5 ; 5)   AM = 5   MB = 5", "milieu : ((2 + 8) ÷ 2 ; (1 + 9) ÷ 2)"] });
    expect(lire({ mode: "milieu", pont: 2 }, 5)).toMatchObject({ mx: 4, my: 5, milieu: 1 });
    expect(lire({ mode: "milieu", pont: 1, escalier: 1 }, 5).lignes).toEqual(["M(5 ; 5)   AM = 5   MB = 5", "AB² = 6² + 8² = 100 : AB = 10", "milieu : ((2 + 8) ÷ 2 ; (1 + 9) ÷ 2)"]);
  });
  it("garde AM + MB = 10 partout, et ne dit « milieu » qu'à AM = 5", () => {
    for (const pont of [1, 2]) for (const am of lesValeurs(0, 10, 1)) {
      const m = lire({ mode: "milieu", pont }, am);
      expect(m.am + m.mb).toBe(10);
      expect(m.milieu, pont + " : " + am).toBe(am === 5 ? 1 : 0);
    }
    // Le piège de la fiche : à AM = 2, le pilier n'est pas en (2 ; 1) + 2 sur chaque axe.
    expect(lire({ mode: "milieu", pont: 1 }, 2)).toMatchObject({ mx: 3.2, my: 2.6, lignes: ["M(3,2 ; 2,6)   AM = 2   MB = 8"] });
  });
});

describe("la pente du toit (tresor6)", () => {
  it("calcule la hauteur du toit sans erreur d'arrondi : ⅔ × 9 + 1 = 7", () => {
    expect(hauteurDuToit(TOITS[1], 9)).toBe(7);
    expect(hauteurDuToit(TOITS[1], 6)).toBe(5);
    expect(hauteurDuToit(TOITS[3], 9)).toBe(5.5);
    expect(hauteurDuToit(TOITS[2], 9)).toBe(9);
  });
  it("met (6 ; 5) sur le toit, (9 ; 8) au-dessus : le toit passe en (9 ; 7)", () => {
    expect(lire({ mode: "pente", toit: 1, colonne: 6 }, 5)).toMatchObject({ dessus: 1, lignes: ["y = ⅔x + 1", "M(6 ; 5) : ⅔ × 6 + 1 = 5", "M est sur le toit"] });
    expect(lire({ mode: "pente", toit: 1, colonne: 9 }, 8)).toMatchObject({ dessus: 0, ecart: 1, lignes: ["y = ⅔x + 1", "M(9 ; 8) : ⅔ × 9 + 1 = 7", "M est au-dessus du toit"] });
    expect(lire({ mode: "pente", toit: 1, colonne: 9 }, 7).dessus).toBe(1);
    expect(lire({ mode: "pente", toit: 1, colonne: 9 }, 2).lignes[2]).toBe("M est sous le toit");
  });
  it("cache l'équation quand la fiche le demande (formule 0)", () => {
    expect(lire({ mode: "pente", toit: 1, colonne: 9, formule: 0 }, 8).lignes).toEqual(["M(9 ; 8)", "M est au-dessus du toit"]);
  });
  it("trouve, sur chaque colonne de chaque toit, exactement un cran sur le toit (5,5 pour le défi 1)", () => {
    for (const toit of [1, 2, 3]) for (const colonne of [9, 6, 3, 0]) {
      const dessus = lesValeurs(0, 9, 0.5).filter((y) => lire({ mode: "pente", toit, colonne }, y).dessus);
      expect(dessus, toit + ", x = " + colonne).toEqual([hauteurDuToit(TOITS[toit], colonne)]);
    }
    expect(lire({ mode: "pente", toit: 3, colonne: 9, formule: 0 }, 5.5).dessus).toBe(1);
  });
});

describe("le cercle qui voit tout (compas10)", () => {
  it("donne un angle droit à chaque cran du cercle, et OM = 5, la moitié de AB", () => {
    for (const angle of lesValeurs(15, 345, 15).filter((a) => a !== 180)) {
      const m = lire({ mode: "cercle" }, angle);
      expect(m.droit, angle + "°").toBe(1);
      expect(m.om).toBeCloseTo(5, 9);
      expect(m.lignes).toEqual(["angle AMB = 90°", "OM = 5, la moitié de AB", "M est sur le cercle"]);
    }
  });
  it("ne pose jamais M sur un piquet : 180° est sauté, vers 165° ou 195°", () => {
    const r = REPERE.regler({ mode: "cercle" });
    for (let k = 0; k <= 1000; k++) {
      const s = k / 1000, v = valeurDuCurseur(r, "cercle", s);
      expect(v === 0 || v === 180 || v === 360, String(s)).toBe(false);
      expect(valeurDuCurseur(r, "cercle", REPERE.ajuster(r, "cercle", s))).toBe(v);
    }
    expect(valeurDuCurseur(r, "cercle", 0.499)).toBe(165);
    expect(valeurDuCurseur(r, "cercle", 0.5)).toBe(195);
  });
  it("sur la droite y = 3 : droit seulement en (−4 ; 3) et (4 ; 3) ; obtus dedans, aigu dehors", () => {
    const droits = lesValeurs(-7, 7, 1).filter((x) => lire({ mode: "cercle", promenade: 2 }, x).droit);
    expect(droits).toEqual([-4, 4]);
    expect(lire({ mode: "cercle", promenade: 2 }, 0).lignes).toEqual(["angle AMB ≈ 118°", "OM = 3", "M est dans le cercle"]);
    expect(lire({ mode: "cercle", promenade: 2 }, 6).lignes).toEqual(["angle AMB ≈ 56°", "OM ≈ 6,71", "M est hors du cercle"]);
    expect(lire({ mode: "cercle", promenade: 2 }, 6).om).toBeCloseTo(Math.sqrt(45), 9);
    expect(angleEnM([0, 3]).angle).toBeCloseTo((2 * Math.atan(5 / 3) * 180) / Math.PI, 9);
    expect(lire({ mode: "cercle", promenade: 2 }, 4).lignes).toEqual(["angle AMB = 90°", "OM = 5, la moitié de AB", "M est sur le cercle"]);
  });
  it("fait suivre au curseur le cercle lui-même, et le pose où la fiche le demande", () => {
    const r = REPERE.regler({ mode: "cercle" }), g = REPERE.geometrie(r, "cercle"), Q = QUADRILLAGES.cercle;
    expect(g.chemin.length).toBe(331);
    for (const angle of [15, 90, 135, 270, 345]) {
      const p = pointDeLAxe(g, sDeLaValeur(r, "cercle", angle)), attendu = versLaVue(Q, 5 * Math.cos((angle * Math.PI) / 180), 5 * Math.sin((angle * Math.PI) / 180));
      expect(Math.hypot(p.x - attendu.x, p.y - attendu.y), angle + "°").toBeLessThan(0.01);
      const depart = departDuCurseur({ mode: "cercle" }, angle);
      expect(valeurDuCurseur(r, "cercle", REPERE.ajuster(r, "cercle", projeterSurLAxe(g, depart.x, depart.y)))).toBe(angle);
    }
    // Sur la droite, un segment ordinaire.
    expect(REPERE.geometrie(REPERE.regler({ mode: "cercle", promenade: 2 }), "cercle")).toEqual({ depart: versLaVue(Q, -7, 3), fin: versLaVue(Q, 7, 3) });
  });
});

describe("le contrôle des ateliers du collège", () => {
  it("accepte les ateliers des quatre fiches, leurs réglages et leurs objectifs", () => {
    const arreter = (mesure) => ({ objectif: { corps: "x", mode: "arreter", mesure } });
    expect(controlerLAtelier(atelier({ mode: "somme", trajet: 1 }, { reglages: [{ cle: "trajet", nom: "Le second trajet" }], ...arreter({ cle: "nul", min: 1 }) }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "somme", trajet: 1, ordre: 2 }, { reglages: [{ cle: "ordre", nom: "L'ordre" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "milieu", pont: 2 }, arreter({ cle: "milieu", min: 1 })))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "milieu", pont: 1, escalier: 1 }, { reglages: [{ cle: "escalier", nom: "Le triangle" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "pente", toit: 3, colonne: 9, formule: 0 }, arreter({ cle: "dessus", min: 1 })))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "pente", toit: 1, colonne: 9, formule: 1 }, { reglages: [{ cle: "colonne", nom: "La colonne" }, { cle: "toit", nom: "Le toit" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "cercle", promenade: 2 }, arreter({ cle: "droit", min: 1 })))).toEqual([]);
  });
  it("refuse une donnée hors de ses bornes, ou d'un autre mode", () => {
    expect(controlerLAtelier(atelier({ mode: "pente", formule: 2 }))).toContainEqual(expect.stringContaining("repere.formule"));
    expect(controlerLAtelier(atelier({ mode: "somme", pont: 1 }))).toContainEqual(expect.stringContaining("inconnu pour le mode"));
  });
  it("garde ses valeurs de réglage à lui : aucun autre monde ne les remplace", () => {
    for (const cle of ["trajet", "ordre", "pont", "escalier", "toit", "colonne", "promenade"]) expect(VALEURS_PAR_DEFAUT[cle], cle).toBe(REPERE.valeurs[cle]);
  });
});

describe("le dessin des modes du collège", () => {
  // Un faux canevas : il note chaque texte écrit, avec sa police et son alignement.
  function fauxCanevas() {
    const textes = [];
    let etat = { font: "10px sans-serif", textAlign: "start" };
    const pile = [];
    const rien = () => {};
    const ctx = {
      save: () => pile.push({ ...etat }), restore: () => { etat = pile.pop(); },
      beginPath: rien, moveTo: rien, lineTo: rien, closePath: rien, arc: rien, rect: rien, clip: rien,
      stroke: rien, fill: rien, fillRect: rien, strokeText: rien, setLineDash: rien,
      fillText: (texte, x, y) => textes.push({ texte, x, y, font: etat.font, textAlign: etat.textAlign }),
      measureText: (texte) => ({ width: texte.length * 7 }),
    };
    for (const cle of ["font", "textAlign"]) Object.defineProperty(ctx, cle, { get: () => etat[cle], set: (v) => { etat[cle] = v; } });
    for (const cle of ["strokeStyle", "fillStyle", "lineWidth", "lineCap", "lineJoin", "globalAlpha"]) ctx[cle] = null;
    return { ctx, textes };
  }
  // Les outils d'Atelier.svelte, réduits à ce qui écrit : les lignes du compteur, à droite.
  const outils = {
    fleche: () => {},
    ecrireLesLignes: (ctx, lignes) => { ctx.save(); ctx.textAlign = "right"; ctx.font = "bold 12px system-ui, sans-serif"; lignes.forEach((ligne, rang) => ctx.fillText(ligne, 310, 18 + 17 * rang)); ctx.restore(); },
  };
  // La place d'un texte : sa largeur estimée à 0,62 fois la taille de la police par signe.
  const boite = ({ texte, x, y, font, textAlign }) => {
    const taille = Number(font.match(/(\d+(?:\.\d+)?)px/)[1]), largeur = 0.62 * taille * texte.length;
    const gauche = textAlign === "right" || textAlign === "end" ? x - largeur : textAlign === "center" ? x - largeur / 2 : x;
    return { gauche, droite: gauche + largeur, haut: y - taille, bas: y + 3 };
  };
  const CAS = [
    ...[1, 2, -3].flatMap((trajet) => [1, 2].flatMap((ordre) => lesValeurs(-4, 5, 1).map((y) => [{ mode: "somme", trajet, ordre }, y]))),
    ...[1, 2].flatMap((pont) => [0, 1].flatMap((escalier) => lesValeurs(0, 10, 1).map((am) => [{ mode: "milieu", pont, escalier }, am]))),
    ...[1, 2, 3].flatMap((toit) => [9, 6, 3, 0].flatMap((colonne) => [0, 1].flatMap((formule) => lesValeurs(0, 9, 0.5).map((y) => [{ mode: "pente", toit, colonne, formule }, y])))),
    ...lesValeurs(15, 345, 15).filter((a) => a !== 180).map((angle) => [{ mode: "cercle" }, angle]),
    ...lesValeurs(-7, 7, 1).map((x) => [{ mode: "cercle", promenade: 2 }, x]),
  ];
  it("dessine chaque cran de chaque réglage sans erreur, et n'écrit rien hors de la vue de 320 sur 280", () => {
    for (const [donnee, v] of CAS) {
      const r = REPERE.regler(donnee), s = sDeLaValeur(r, donnee.mode, v), { ctx, textes } = fauxCanevas();
      const m = REPERE.mesures(r, donnee.mode, s);
      expect(m.lignes.length, JSON.stringify(donnee)).toBeLessThanOrEqual(3);
      REPERE.dessiner(ctx, REPERE.geometrie(r, donnee.mode), m, { r, mode: donnee.mode, s, accent: "#a9522a", LARGEUR: 320, HAUTEUR: 280, outils });
      expect(textes.length).toBeGreaterThan(0);
      for (const t of textes) {
        const b = boite(t), ou = JSON.stringify(donnee) + " à " + v + " : « " + t.texte + " »";
        expect(b.gauche >= 0 && b.droite <= 320 && b.haut >= 0 && b.bas <= 280, ou).toBe(true);
      }
    }
  });
});
