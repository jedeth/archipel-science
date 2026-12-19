// Les essais des deux modes du collège du monde du hasard (14 décembre 2026) : les notes de deux
// classes (sondage6) et la plage imaginaire (sondage7). Les nombres que citent les fiches, les
// lignes du compteur, le contrôle d'un atelier, et le dessin, qui ne doit jamais casser.
import { describe, it, expect } from "vitest";
import { HASARD, sDeLaValeur, departDuCurseur, resumerLaSerie, NOTES_DES_CLASSES, NOTE_DE_DEPART, placerLesNotes, xDeLaNote, SOLEIL_FIXE, glacesDuCran, coupsDeSoleil } from "./hasard.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT } from "../atelier.js";

// Lire le compteur quand le curseur montre la valeur v.
const lire = (donnee, v) => { const r = HASARD.regler(donnee); return HASARD.mesures(r, donnee.mode, sDeLaValeur(r, donnee.mode, v), HASARD.etatDeDepart(r, donnee.mode)); };
// Les douze notes d'une classe, la note cerclée comprise.
const classe = (c, v = NOTE_DE_DEPART) => [...NOTES_DES_CLASSES[c].notes, v];

describe("les notes de deux classes (sondage6)", () => {
  it("même moyenne, 12 ; la classe A de 10 à 14, la classe B de 4 à 20, comme dans la carte", () => {
    const A = resumerLaSerie(classe(1)), B = resumerLaSerie(classe(2));
    expect(A).toMatchObject({ n: 12, moyenne: 12, min: 10, max: 14, etendue: 4, q1: 11, mediane: 12, q3: 13 });
    expect(B).toMatchObject({ n: 12, moyenne: 12, min: 4, max: 20, etendue: 16, q1: 7, mediane: 12, q3: 15 });
    // Les écarts-types que cite la fiche : environ 1,1 et 5,0. Les sommes des carrés des écarts : 14 et 302.
    expect(A.ecart).toBeCloseTo(Math.sqrt(14 / 12), 12);
    expect(A.ecart).toBeCloseTo(1.08, 2);
    expect(B.ecart).toBeCloseTo(Math.sqrt(302 / 12), 12);
    expect(B.ecart).toBeCloseTo(5.02, 2);
  });

  it("les quartiles à la française : la plus petite valeur qui laisse au moins un quart (ou trois quarts) des valeurs en dessous ou à égalité", () => {
    // Le défi 2 : huit notes ; Q3 est la 6e, 14 (et pas 14,5, le milieu de la moitié haute).
    expect(resumerLaSerie([6, 8, 9, 11, 12, 14, 15, 19])).toMatchObject({ q1: 8, mediane: 11.5, q3: 14, etendue: 13 });
    // Neuf valeurs : un quart de 9, c'est 2,25 ; Q1 est la 3e. Les trois quarts, 6,75 : Q3 est la 7e.
    expect(resumerLaSerie([1, 2, 3, 4, 5, 6, 7, 8, 9])).toMatchObject({ q1: 3, mediane: 5, q3: 7 });
    // L'ordre donné n'y fait rien : la série est rangée d'abord.
    expect(resumerLaSerie([19, 6, 14, 8, 12, 9, 15, 11]).q3).toBe(14);
    // Le piège : six notes à 5 et six à 19. Moyenne 12, écart-type 7, et personne à 12.
    expect(resumerLaSerie([5, 5, 5, 5, 5, 5, 19, 19, 19, 19, 19, 19])).toMatchObject({ moyenne: 12, ecart: 7 });
  });

  it("une seule note déplacée : l'étendue bondit, Q1 et Q3 de la classe A ne bougent pas (le défi 1)", () => {
    const aHuit = [];
    for (let v = 0; v <= 20; v++) {
      const m = lire({ mode: "dispersion", classe: 1 }, v);
      expect([m.q1, m.q3], "note " + v).toEqual([11, 13]);
      if (m.etendue === 8) aHuit.push(v);
      // Une seule note ne rend jamais la classe A aussi éparpillée que la classe B.
      expect(m.ecart, "note " + v).toBeLessThan(resumerLaSerie(classe(2)).ecart);
    }
    expect(aHuit).toEqual([6, 18]);
    // Au départ, l'objectif du défi n'est pas déjà atteint.
    expect(lire({ mode: "dispersion", classe: 1 }, NOTE_DE_DEPART).etendue).toBe(4);
  });

  it("le compteur écrit la note, la moyenne, l'étendue, les quartiles et l'écart-type", () => {
    expect(lire({ mode: "dispersion", classe: 1 }, 12).lignes).toEqual(["la note cerclée : 12 sur 20", "moyenne 12, étendue 4", "Q1 = 11, Q3 = 13", "écart-type ≈ 1,1"]);
    expect(lire({ mode: "dispersion", classe: 2 }, 12).lignes).toEqual(["la note cerclée : 12 sur 20", "moyenne 12, étendue 16", "Q1 = 7, Q3 = 15", "écart-type ≈ 5,0"]);
    expect(lire({ mode: "dispersion", classe: 1 }, 20).lignes).toEqual(["la note cerclée : 20 sur 20", "moyenne ≈ 12,7, étendue 10", "Q1 = 11, Q3 = 13", "écart-type ≈ 2,5"]);
    expect(lire({ mode: "dispersion", classe: 1 }, 6).lignes[1]).toBe("moyenne 11,5, étendue 8");
  });

  it("la ligne des notes est alignée sur la glissière : le bouton est toujours sous la note cerclée", () => {
    for (const v of [0, 6, 12, 20]) expect(departDuCurseur({ mode: "dispersion", classe: 1 }, v).x).toBeCloseTo(xDeLaNote(v), 9);
    expect(departDuCurseur({ mode: "dispersion", classe: 1 }, 12)).toEqual({ x: 184, y: 252 });
  });

  it("quatre paquets de trois notes ; la note cerclée est en haut de sa pile", () => {
    const notes = placerLesNotes(1, 12);
    expect(notes.map((n) => n.paquet)).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3]);
    // Q1 est la dernière note du premier paquet, Q3 la dernière du troisième.
    expect(notes[2].v).toBe(11);
    expect(notes[8].v).toBe(13);
    expect(notes.find((n) => n.cerclee)).toMatchObject({ v: 12, etage: 3 });
    // Quatre étages au plus, dans l'une ou l'autre classe : les piles tiennent sous le compteur.
    for (const c of [1, 2]) for (let v = 0; v <= 20; v++) expect(Math.max(...placerLesNotes(c, v).map((n) => n.etage)), c + "/" + v).toBeLessThanOrEqual(3);
  });
});

describe("la plage imaginaire (sondage7)", () => {
  it("la manette des glaces ne change pas les coups de soleil ; celle du soleil fait monter les deux", () => {
    for (let cran = 0; cran <= 12; cran++) {
      expect(lire({ mode: "correlation", manette: 1 }, cran), "glaces " + cran).toMatchObject({ soleil: SOLEIL_FIXE, glaces: 20 + 25 * cran, coups: 8 });
      expect(lire({ mode: "correlation", manette: 2 }, cran), "soleil " + cran).toMatchObject({ soleil: cran, glaces: 20 + 25 * cran, coups: 2 * cran });
    }
    // Le défi 1 : 20 coups de soleil ou plus, seulement avec la manette du soleil, à 10 h ou plus.
    const atteint = [];
    for (const manette of [1, 2]) for (let cran = 0; cran <= 12; cran++) if (lire({ mode: "correlation", manette }, cran).coups >= 20) atteint.push([manette, cran]);
    expect(atteint).toEqual([[2, 10], [2, 11], [2, 12]]);
    // Le défi 3 : de 4 h à 10 h de soleil, 150 glaces et 12 coups de soleil de plus ;
    // 150 glaces de plus sans toucher au soleil : aucun coup de soleil de plus.
    expect(glacesDuCran(10) - glacesDuCran(4)).toBe(150);
    expect(coupsDeSoleil(10) - coupsDeSoleil(4)).toBe(12);
    expect(lire({ mode: "correlation", manette: 1 }, 10).coups - lire({ mode: "correlation", manette: 1 }, 4).coups).toBe(0);
  });

  it("le compteur dit ce qu'on change", () => {
    expect(lire({ mode: "correlation", manette: 1 }, 4).lignes).toEqual(["on ne change que les glaces", "4 h de soleil, 120 glaces vendues", "coups de soleil : 8"]);
    expect(lire({ mode: "correlation", manette: 2 }, 10).lignes).toEqual(["on ne change que le soleil", "10 h de soleil, 270 glaces vendues", "coups de soleil : 20"]);
  });
});

describe("les deux modes à l'atelier", () => {
  const atelier = (donnee, extra = {}) => ({ type: "atelier", monde: "hasard", vue: [320, 280], hasard: donnee, corps: [{ id: "x", forme: "disque", x: 184, y: 252, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });

  it("le contrôle accepte les réglages et les objectifs des fiches, et refuse le reste", () => {
    expect(controlerLAtelier(atelier({ mode: "dispersion", classe: 1 }, { reglages: [{ cle: "classe", nom: "La classe" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "dispersion", classe: 1 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "etendue", min: 8, max: 8 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "correlation", manette: 1 }, { reglages: [{ cle: "manette", nom: "On change" }], objectif: { corps: "x", mode: "arreter", mesure: { cle: "coups", min: 20 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier({ mode: "dispersion", classe: 3 }))).toContainEqual(expect.stringContaining("hasard.classe"));
    expect(controlerLAtelier(atelier({ mode: "correlation", classe: 1 }))).toContainEqual(expect.stringContaining("inconnu pour le mode"));
    // La première valeur d'un réglage est celle où l'atelier s'ouvre : la classe A, la manette des glaces.
    expect(VALEURS_PAR_DEFAUT.classe.map((v) => v.nom)).toEqual(["classe A", "classe B"]);
    expect(VALEURS_PAR_DEFAUT.manette.map((v) => v.nom)).toEqual(["les glaces", "le soleil"]);
  });

  it("les modes d'avant n'ont pas bougé", () => {
    // Le 19/12/2026, la première (P3) branche deux modes de plus au bout : portes et gains (algebre-et-hasard.js).
    expect(HASARD.modes.slice(0, 4)).toEqual(["evenements", "echantillons", "dispersion", "correlation"]);
    expect(lire({ mode: "echantillons" }, 100).lignes[1]).toBe("fourchette 0,5 ± 0,1");
    expect(departDuCurseur({ mode: "echantillons" }, 10000)).toEqual({ x: 280, y: 252 });
    expect(lire({ mode: "evenements", evenement: 1 }, 5).lignes[0]).toBe("face 5 : pair non, plus de 4 oui");
  });

  it("le dessin se fait sans erreur, à chaque cran et pour chaque réglage", () => {
    // Un faux contexte de dessin : il accepte tout, et retient les textes écrits.
    const textes = [];
    const ctx = new Proxy({}, {
      get: (_, nom) => (nom === "measureText" ? (t) => ({ width: t.length * 6 }) : nom === "fillText" ? (t) => textes.push(t) : () => {}),
      set: () => true,
    });
    const outils = { ecrireLesLignes: () => {} };
    for (const [mode, cle, nombreDeCrans] of [["dispersion", "classe", 20], ["correlation", "manette", 12]]) {
      for (const valeur of [1, 2]) {
        const r = HASARD.regler({ mode, [cle]: valeur }), g = HASARD.geometrie(r, mode);
        for (let k = 0; k <= nombreDeCrans; k++) {
          const s = k / nombreDeCrans, m = HASARD.mesures(r, mode, s, HASARD.etatDeDepart(r, mode));
          expect(() => HASARD.dessiner(ctx, g, m, { r, mode, s, etat: {}, accent: "#c2408c", LARGEUR: 320, HAUTEUR: 280, nom: "", outils }), mode + " " + valeur + " " + k).not.toThrow();
        }
      }
    }
    expect(textes).toContain("étendue 16");
    expect(textes).toContain("Q1");
    expect(textes).toContain("coups de soleil");
    expect(textes).toContain("12 h");
  });
});
