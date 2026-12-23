/*
  LA SALLE D'ARCADE : LES ESSAIS DES RÈGLES (23 décembre 2026, V2-E·b·1)
  Ce que vérifie ce fichier, dans l'ordre du brief (PROCHAINE-TRANCHE.md, « La vérification ») :
    · un gabarit de développement NOURRIT l'arcade (le crochet « morceaux ») ;
    · les pièges viennent des ERREURS CONNUES du gabarit, et chacun nomme la sienne ;
    · toucher le bon remplit un trou DANS L'ORDRE ; un piège coûte une vie ; trois pièges finissent ;
    · ça accélère ; l'invitation tombe à 15, 30, 45 ;
    · le record est un fait du journal, et rien d'autre : LA PARTIE NE TOUCHE À AUCUNE FENÊTRE DE MAÎTRISE.
*/
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { creerHasard } from "../olympiade/hasard.js";
import { fabriquerItem } from "../olympiade/gabarits.js";
import { GABARIT_QUATRIEME, termesDUnAffine } from "../olympiade/quatrieme.js";
import { GABARIT_DE_LA_SEANCE, TOUTES_LES_COMPETENCES } from "../seance/programmes.js";
import {
  REGLAGES, GABARITS_DE_L_ARCADE, gabaritsDeLArcade, bonusPropose, texteDUnTerme, preparerManche, tirerUneManche,
  creerPartie, vitesse, modeDeJeu, attraper, tirTouche, atteignable, bornerVaisseau, HAUTEUR_CIEL,
  surDUnePartie, lireUnePartie, recordDansLeJournal, MESSAGE_DU_SIGNE, CODE_DU_CALCUL, enonceDuCiel,
} from "./arcade.js";
import { PARTIE_ARCADE, faitsDUnePartieDArcade } from "../lib/journal.js";

const DEVELOPPER = GABARIT_QUATRIEME["lit-developper"];
const REDUIRE = GABARIT_QUATRIEME["lit-reduire"];

// Une manche de « développer » aux coefficients choisis : k(x + a).
function mancheDeDevelopper(k, a, graine = 1) {
  const gabarit = { ...DEVELOPPER, tirer: () => ({ k, a }) };
  return preparerManche(DEVELOPPER, fabriquerItem(gabarit, graine, "saisie"), creerHasard(graine));
}

describe("les gabarits qui nourrissent l'arcade", () => {
  it("sont ceux qui ont le crochet « morceaux » : le calcul littéral de 4e, réduire et développer", () => {
    expect(GABARITS_DE_L_ARCADE.map((g) => g.id)).toEqual(["lit-reduire", "lit-developper"]);
  });

  it("aucun autre gabarit n'est forcé : les autres n'ont pas le crochet", () => {
    const avecCrochet = TOUTES_LES_COMPETENCES.filter((id) => typeof GABARIT_DE_LA_SEANCE[id].morceaux === "function");
    expect(avecCrochet).toEqual(["lit-reduire", "lit-developper"]);
  });

  it("se jouent en 4e et après (Côme en 2nde aussi), pas avant ; une classe inconnue les a tous", () => {
    for (const c of ["4e", "3e", "2nde", "1re", "Tle"]) expect(gabaritsDeLArcade(c).map((g) => g.id)).toEqual(["lit-reduire", "lit-developper"]);
    for (const c of ["CP", "CE2", "CM2", "6e", "5e"]) expect(gabaritsDeLArcade(c)).toEqual([]);
    expect(gabaritsDeLArcade(null)).toHaveLength(2);
    expect(gabaritsDeLArcade("classe-inconnue")).toHaveLength(2);
  });

  it("le crochet est un ajout : l'attendu et les erreurs ne changent pas, et les morceaux redonnent l'attendu", () => {
    for (const g of [DEVELOPPER, REDUIRE]) {
      for (let graine = 1; graine <= 300; graine++) {
        const item = fabriquerItem(g, graine, "saisie");
        const termes = g.morceaux(item.coefficients);
        expect(termes.length).toBeGreaterThan(0);
        const x = termes.find((t) => t.lettre === "x")?.coef ?? 0;
        const b = termes.find((t) => t.lettre === "")?.coef ?? 0;
        expect([String(x), String(b)]).toEqual([item.attendu.x, item.attendu.y]);
        // Chaque erreur connue se découpe aussi (c'est d'elle que viennent les pièges).
        for (const e of item.erreurs) expect(g.morceaux(item.coefficients, e.valeur).length).toBeGreaterThan(0);
      }
    }
  });

  it("termesDUnAffine écrit les termes dans l'ordre, sans terme nul", () => {
    expect(termesDUnAffine({ x: "6", y: "-15" })).toEqual([{ coef: 6, lettre: "x" }, { coef: -15, lettre: "" }]);
    expect(termesDUnAffine({ x: "5", y: "0" })).toEqual([{ coef: 5, lettre: "x" }]);
    expect(termesDUnAffine({ x: "0", y: "0" })).toEqual([{ coef: 0, lettre: "" }]);
    expect(termesDUnAffine({ x: "7/2", y: "1" })).toEqual([]);
  });
});

describe("écrire un morceau", () => {
  it("avec son signe, le vrai moins, et sans « 1 » devant une lettre", () => {
    expect(texteDUnTerme({ coef: 6, lettre: "x" })).toBe("+6x");
    expect(texteDUnTerme({ coef: -15, lettre: "" })).toBe("−15");
    expect(texteDUnTerme({ coef: -1, lettre: "x" })).toBe("−x");
    expect(texteDUnTerme({ coef: 1, lettre: "x^2" })).toBe("+x²");
    expect(texteDUnTerme({ coef: 6, lettre: "x" }, true)).toBe("6x");
    expect(texteDUnTerme({ coef: -6, lettre: "x" }, true)).toBe("−6x");
  });
});

describe("une manche", () => {
  it("3(x − 5) : deux trous, 3x puis −15, dans l'ordre", () => {
    const m = mancheDeDevelopper(3, -5);
    expect(m.gabarit).toBe("lit-developper");
    expect(m.trous.map((t) => t.juste)).toEqual([{ coef: 3, lettre: "x" }, { coef: -15, lettre: "" }]);
    expect(m.enonce).toContain("3(x - 5)");
  });

  it("les pièges viennent d'abord des erreurs connues du gabarit, et chacun garde son code et son message", () => {
    const m = mancheDeDevelopper(3, -5);
    const constante = m.trous[1].choix;
    // OUBLI : 3x − 5 (seul x multiplié) ; SIGNE : 3x + 15 ; ADDITION : 3x − 2.
    const parCode = Object.fromEntries(constante.filter((c) => c.code).map((c) => [c.code, c]));
    expect(parCode.OUBLI.coef).toBe(-5);
    expect(parCode.SIGNE.coef).toBe(15);
    expect(parCode.ADDITION.coef).toBe(-2);
    expect(parCode.OUBLI.message).toMatch(/Tu n'as multiplié que x par 3/);
    expect(parCode.SIGNE.message).toMatch(/erreur de signe/);
    // Le trou en x : aucune erreur connue ne le touche ; ses pièges sont le signe puis le calcul.
    const enX = m.trous[0].choix.filter((c) => c.code);
    expect(enX[0]).toBeDefined();
    expect(enX.every((c) => c.code === CODE_DU_CALCUL)).toBe(true);
    expect(enX.find((c) => c.coef === -3).message).toBe(MESSAGE_DU_SIGNE);
  });

  it("chaque trou : au plus quatre choix, le bon une fois, jamais deux fois le même, jamais « 0x »", () => {
    const h = creerHasard(42);
    let manche = null;
    for (let i = 0; i < 400; i++) {
      manche = tirerUneManche(GABARITS_DE_L_ARCADE, h, manche);
      for (const t of manche.trous) {
        expect(t.choix.length).toBeGreaterThanOrEqual(2);
        expect(t.choix.length).toBeLessThanOrEqual(REGLAGES.PAR_TROU);
        expect(t.choix.filter((c) => c.coef === t.juste.coef)).toHaveLength(1);
        expect(new Set(t.choix.map((c) => c.coef)).size).toBe(t.choix.length);
        expect(t.choix.every((c) => c.lettre === t.juste.lettre)).toBe(true);
        expect(t.choix.some((c) => c.coef === 0 && c.lettre !== "")).toBe(false);
        // Un piège a toujours un message : l'erreur est nommée.
        expect(t.choix.filter((c) => c.coef !== t.juste.coef).every((c) => typeof c.message === "string" && c.message !== "")).toBe(true);
      }
    }
  });

  it("une réduction dont la constante s'annule n'a qu'un trou (pas de « +0 » à attraper)", () => {
    const gabarit = { ...REDUIRE, tirer: () => ({ p: 4, q: 3, r: 2, s: -3 }) };
    const m = preparerManche(REDUIRE, fabriquerItem(gabarit, 1, "saisie"), creerHasard(1));
    expect(m.trous.map((t) => t.juste)).toEqual([{ coef: 6, lettre: "x" }]);
  });

  it("l'énoncé du ciel perd la consigne de forme, et garde le nom de l'expression pour « A = □ □ »", () => {
    const m = mancheDeDevelopper(3, -5);
    expect(enonceDuCiel(m.enonce)).toEqual({ texte: "Développe et réduis $A = 3(x - 5)$.", nom: "A" });
    expect(enonceDuCiel("Calcule $2 + 2$.")).toEqual({ texte: "Calcule $2 + 2$.", nom: null });
  });

  it("deux manches de suite n'ont pas le même énoncé", () => {
    const h = creerHasard(7);
    let avant = tirerUneManche(GABARITS_DE_L_ARCADE, h);
    for (let i = 0; i < 100; i++) {
      const m = tirerUneManche(GABARITS_DE_L_ARCADE, h, avant);
      expect(m.enonce).not.toBe(avant.enonce);
      avant = m;
    }
  });
});

describe("la partie", () => {
  it("toucher le bon remplit le trou en cours ; le dernier finit la question", () => {
    const m = mancheDeDevelopper(3, -5);
    const p = creerPartie();
    expect(attraper(p, m, 0, 3)).toEqual({ juste: true, questionFinie: false });
    expect(p.score).toBe(10);
    expect(attraper(p, m, 1, -15)).toEqual({ juste: true, questionFinie: true });
    expect(p.score).toBe(10 + 10 + 20);
    expect(p.questions).toBe(1);
    expect(p.vies).toBe(REGLAGES.VIES);
  });

  it("dans l'ordre : le morceau du second trou, touché au premier, est un piège", () => {
    const m = mancheDeDevelopper(3, -5);
    const p = creerPartie();
    const r = attraper(p, m, 0, -15);
    expect(r.juste).toBe(false);
    expect(p.vies).toBe(REGLAGES.VIES - 1);
  });

  it("un piège coûte une vie et NOMME L'ERREUR ; trois pièges finissent la partie", () => {
    const m = mancheDeDevelopper(3, -5);
    const p = creerPartie();
    const oubli = attraper(p, m, 1, -5);
    expect(oubli).toMatchObject({ juste: false, code: "OUBLI" });
    expect(oubli.message).toMatch(/Tu n'as multiplié que x par 3/);
    expect(p.vies).toBe(2);
    expect(attraper(p, m, 1, 15)).toMatchObject({ code: "SIGNE" });
    expect(p.fini).toBe(false);
    expect(attraper(p, m, 1, -2)).toMatchObject({ code: "ADDITION" });
    expect(p.vies).toBe(0);
    expect(p.fini).toBe(true);
    expect(p.erreurs).toEqual({ OUBLI: 1, SIGNE: 1, ADDITION: 1 });
    expect(() => attraper(p, m, 1, -15)).toThrow();
  });

  it("ça accélère toutes les deux questions, et le vaisseau arrive après deux", () => {
    const p = creerPartie();
    const v1 = vitesse(p);
    expect(modeDeJeu(p)).toBe("bulles");
    for (let q = 0; q < 2; q++) {
      const m = mancheDeDevelopper(2, 3, q + 1);
      attraper(p, m, 0, 2);
      attraper(p, m, 1, 6);
    }
    expect(p.niveau).toBe(2);
    expect(vitesse(p)).toBeCloseTo(v1 * (1 + REGLAGES.ACCELERATION));
    expect(modeDeJeu(p)).toBe("vaisseau");
  });

  it("le vaisseau : un tir touche dans le rayon, un astéroïde caché ne se prend pas, le vaisseau reste dans le ciel", () => {
    expect(tirTouche({ x: 100, y: 126 }, { x: 100, y: 100 })).toBe(true);
    expect(tirTouche({ x: 160, y: 126 }, { x: 100, y: 100 })).toBe(false);
    expect(atteignable({ y: 50 })).toBe(true);
    expect(atteignable({ y: -80 })).toBe(false);
    expect(atteignable({ y: HAUTEUR_CIEL })).toBe(false);
    expect(bornerVaisseau(-10, 340)).toBe(24);
    expect(bornerVaisseau(500, 340)).toBe(316);
    expect(bornerVaisseau(170, 340)).toBe(170);
  });
});

describe("l'invitation après une série", () => {
  it("à 15, 30, 45 bonnes réponses d'affilée, pas entre", () => {
    expect(bonusPropose(14, 15)).toBe(true);
    expect(bonusPropose(29, 30)).toBe(true);
    expect(bonusPropose(44, 45)).toBe(true);
    expect(bonusPropose(13, 14)).toBe(false);
    expect(bonusPropose(15, 16)).toBe(false);
    expect(bonusPropose(15, 15)).toBe(false);
    expect(bonusPropose(15, 0)).toBe(false);
    expect(bonusPropose(0, 0)).toBe(false);
    expect(bonusPropose(undefined, 15)).toBe(false);
  });
});

describe("le record", () => {
  const contexte = (qui, quand) => ({ quand, qui, appareil: "appareil-essai", tirer: () => "f" + quand.slice(17, 23).replace(/\D/g, "") });

  it("une partie s'écrit « score:questions » et se relit", () => {
    expect(surDUnePartie({ score: 120, questions: 4 })).toBe("120:4");
    expect(lireUnePartie("120:4")).toEqual({ score: 120, questions: 4 });
    expect(lireUnePartie("abc")).toBeNull();
    expect(lireUnePartie(null)).toBeNull();
  });

  it("est un fait « partie-arcade » du journal, et le meilleur score du joueur", () => {
    const faits = [
      ...faitsDUnePartieDArcade([], "120:4", contexte("leo", "2026-12-23T10:00:01.000Z")),
      ...faitsDUnePartieDArcade([], "90:3", contexte("leo", "2026-12-23T10:00:02.000Z")),
      ...faitsDUnePartieDArcade([], "300:7", contexte("zoe", "2026-12-23T10:00:03.000Z")),
      { id: "x1", quand: "2026-12-23T10:00:04.000Z", qui: "leo", appareil: "a", fait: PARTIE_ARCADE, sur: "illisible" },
    ];
    expect(faits[0]).toMatchObject({ fait: "partie-arcade", sur: "120:4", qui: "leo" });
    expect(recordDansLeJournal(faits, "leo")).toBe(120);
    expect(recordDansLeJournal(faits, "zoe")).toBe(300);
    expect(recordDansLeJournal(faits, null)).toBe(0);
    expect(recordDansLeJournal([], "leo")).toBe(0);
  });
});

describe("la partie ne touche à aucune fenêtre de maîtrise", () => {
  it("une partie entière se joue sans progression : les règles ne la reçoivent jamais", () => {
    // Une progression gelée, avec ses fenêtres : si quoi que ce soit essayait de l'écrire, Node lèverait
    // une erreur (mode strict des modules). On la garde à côté, et on joue une partie entière.
    const fenetre = Object.freeze({ tentatives: Object.freeze([Object.freeze({ juste: true, code: null, temps: 9000, mode: "trous", date: "2026-12-20T10:00:00.000Z" })]) });
    const progression = Object.freeze({ version: 2, serie: 14, competences: Object.freeze({ "lit-developper": fenetre, "lit-reduire": fenetre }), historique: Object.freeze([]) });
    const avant = JSON.stringify(progression);
    const h = creerHasard(3);
    const p = creerPartie();
    let manche = null;
    while (!p.fini) {
      manche = tirerUneManche(GABARITS_DE_L_ARCADE, h, manche);
      for (let i = 0; i < manche.trous.length && !p.fini; i++) {
        const t = manche.trous[i];
        // Un piège sur deux questions, puis le bon morceau.
        if (p.questions % 2 === 1) { const piege = t.choix.find((c) => c.coef !== t.juste.coef); attraper(p, manche, i, piege.coef); }
        if (!p.fini) attraper(p, manche, i, t.juste.coef);
      }
    }
    expect(p.fini).toBe(true);
    expect(JSON.stringify(progression)).toBe(avant);
  });

  it("aucun fichier de la salle n'importe ce qui écrit la progression ni ne parle de fenêtres", () => {
    const fichiers = ["arcade.js", "Asteroides.svelte", "SalleDArcade.svelte"].map((f) => readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));
    for (const source of fichiers) {
      // Ce qui écrit la progression : l'engin commun, la séance chez l'hôte, son rangement.
      expect(source).not.toMatch(/commun\/adaptatif|chez-l-hote|seance\/seance\.js|progression\.svelte|enregistrerTentative|rangerDans|\.ranger\(/);
      // Ni les fenêtres elles-mêmes.
      expect(source).not.toMatch(/\.competences\b|tentatives/);
    }
  });
});
