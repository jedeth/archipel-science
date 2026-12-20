/*
  Les essais des façons de répondre de « Ma séance » (modes.js, tranche E3 du 11 décembre 2026) :
  le choix par l'engin, les tuiles, la chasse à l'erreur.
*/
import { describe, it, expect } from "vitest";
import {
  FACONS, faconsAdmises, choisirLaFacon, chasseEligible, tuilesEligibles, oppose,
  preparerTuiles, jugerTuiles, preparerChasse, jugerChasse, MESSAGE_RECOPIE, NOTE_RECOPIE,
} from "./modes.js";
import { COMPETENCES_DE_LA_SEANCE, progressionNeuve } from "./seance.js";
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { fabriquerItem, texteDe, messageDe } from "../olympiade/gabarits.js";
import { latexDUneDemarche } from "../olympiade/demarches.js";
import { CONFIG } from "../../../commun/adaptatif.js";
import { QUATRIEME, GABARIT_DE_LA_SEANCE } from "./programmes.js";

// Un exercice d'un gabarit, aux nombres donnés (pour suivre les exemples de la conception).
function exercice(id, coefficients, graine = 12345) {
  const g = GABARIT_VECTEUR[id];
  const item = { gabarit: id, nom: g.nom, graine, coefficients, ...g.construire(coefficients) };
  const vues = new Set([texteDe(item.attendu)]);
  item.erreurs = item.erreurs.filter((e) => { const t = texteDe(e.valeur); if (vues.has(t)) return false; vues.add(t); return true; });
  return item;
}
// L'exemple de la conception : AB avec A(5 ; 1) et B(2 ; −3), attendu (−3 ; −4).
const AB = exercice("vec-coordonnees", { A: { x: 5, y: 1 }, B: { x: 2, y: -3 } });

// Une progression où une compétence a ces réponses (true : juste ; un code : fausse).
function avecDesReponses(code, reponses) {
  const p = progressionNeuve();
  p.competences[code] = { tentatives: reponses.map((r) => ({ juste: r === true, code: r === true ? null : r, temps: 5000, mode: "trous", date: "2026-12-10T08:00:00.000Z" })) };
  return p;
}
// Un hasard qui refuse d'être appelé : le choix ne doit tirer au sort que pour une compétence maîtrisée.
const sansHasard = { entier() { throw new Error("hasard appelé"); }, choisir() { throw new Error("hasard appelé"); } };

describe("les façons de répondre admises", () => {
  it("sont les trois de l'appli, sans les tuiles pour la distance (sa réponse est un seul nombre)", () => {
    expect(FACONS).toEqual(["trous", "tuiles", "chasse"]);
    for (const id of COMPETENCES_DE_LA_SEANCE) {
      expect(faconsAdmises(id)).toEqual(id === "vec-distance" ? ["trous", "chasse"] : ["trous", "tuiles", "chasse"]);
    }
  });
});

describe("le choix de la façon de répondre, par l'engin (conception § 2)", () => {
  it("les trous tant qu'il y a moins de trois réponses, ou moins d'une juste sur deux", () => {
    expect(choisirLaFacon(progressionNeuve(), AB, sansHasard)).toBe("trous");
    expect(choisirLaFacon(avecDesReponses("vec-coordonnees", [true, true]), AB, sansHasard)).toBe("trous");
    expect(choisirLaFacon(avecDesReponses("vec-coordonnees", [true, "SIGNE", "SIGNE", "SIGNE"]), AB, sansHasard)).toBe("trous");
  });

  it("les tuiles de 50 % à moins de 80 %, la chasse à 80 % et plus tant qu'elle n'est pas maîtrisée", () => {
    expect(choisirLaFacon(avecDesReponses("vec-coordonnees", [true, "SIGNE", true, "SIGNE"]), AB, sansHasard)).toBe("tuiles");
    expect(choisirLaFacon(avecDesReponses("vec-coordonnees", [true, true, true, "SIGNE", "SIGNE"]), AB, sansHasard)).toBe("tuiles");
    // 8 sur 10, mais une erreur nommée parmi les cinq dernières : pas maîtrisée.
    const presque = avecDesReponses("vec-coordonnees", [true, true, true, true, true, "SIGNE", true, true, "ECHANGE", true]);
    expect(choisirLaFacon(presque, AB, sansHasard)).toBe("chasse");
    expect(choisirLaFacon(avecDesReponses("vec-coordonnees", [true, true, true, true, "SIGNE"]), AB, sansHasard)).toBe("chasse");
  });

  it("une compétence maîtrisée : l'une des trois au hasard (et seulement là, le hasard est appelé)", () => {
    const maitrisee = avecDesReponses("vec-coordonnees", [true, "SIGNE", true, true, true, true, true, true, true, true]);
    for (const f of FACONS) expect(choisirLaFacon(maitrisee, AB, { choisir: (liste) => liste.find((m) => m === f), entier: () => 0 })).toBe(f);
  });

  it("descend l'échelle quand la façon n'est pas admise : la distance passe des tuiles aux trous", () => {
    const distance = exercice("vec-distance", { A: { x: 5, y: 1 }, B: { x: 2, y: -3 } });
    expect(choisirLaFacon(avecDesReponses("vec-distance", [true, "SANS-RACINE", true, "SANS-RACINE"]), distance, sansHasard)).toBe("trous");
    expect(choisirLaFacon(avecDesReponses("vec-distance", [true, true, true, true, "SANS-RACINE"]), distance, sansHasard)).toBe("chasse");
  });

  it("refuse la chasse sans deux erreurs nommées pour CET exercice : les tuiles, ou les trous", () => {
    // A(1 ; 2) et u(3 ; 3) : les coordonnées de u échangées redonnent D, il ne reste que A − u.
    const point = exercice("vec-point", { A: { x: 1, y: 2 }, u: { x: 3, y: 3 } });
    expect(point.erreurs.map((e) => e.code)).toEqual(["SOUSTRAIT"]);
    expect(chasseEligible(point)).toBe(false);
    expect(tuilesEligibles(point)).toBe(true);
    expect(choisirLaFacon(avecDesReponses("vec-point", [true, true, true, true, "SOUSTRAIT"]), point, sansHasard)).toBe("tuiles");
    // A(0 ; 0), B(2 ; 2) : x et y échangés et la somme redonnent (2 ; 2), il ne reste que A − B,
    // et les tuiles n'auraient qu'un nombre faux (−2) : les trous.
    const pauvre = exercice("vec-coordonnees", { A: { x: 0, y: 0 }, B: { x: 2, y: 2 } });
    expect(pauvre.erreurs.map((e) => e.code)).toEqual(["SIGNE"]);
    expect(chasseEligible(pauvre)).toBe(false);
    expect(tuilesEligibles(pauvre)).toBe(false);
    expect(choisirLaFacon(avecDesReponses("vec-coordonnees", [true, true, true, true, "SIGNE"]), pauvre, sansHasard)).toBe("trous");
    expect(choisirLaFacon(avecDesReponses("vec-coordonnees", [true, "SIGNE", true, "SIGNE"]), pauvre, sansHasard)).toBe("trous");
    // A(0 ; 0), B(1 ; 0) : AB = 1, sans racine et somme des écarts redonnent 1.
    const courte = exercice("vec-distance", { A: { x: 0, y: 0 }, B: { x: 1, y: 0 } });
    expect(chasseEligible(courte)).toBe(false);
    expect(choisirLaFacon(avecDesReponses("vec-distance", [true, true, true, true, "SANS-RACINE"]), courte, sansHasard)).toBe("trous");
    expect(CONFIG.CHASSE_MIN_ERREURS_NOMMEES).toBe(2);
  });
});

describe("les tuiles (conception § 3)", () => {
  it("l'exemple : les deux bonnes, puis les coordonnées des erreurs, quatre au plus", () => {
    const tuiles = preparerTuiles(AB);
    expect([...tuiles].sort()).toEqual(["-2", "-3", "-4", "3", "4", "7"]);
  });

  it("le même exercice donne toujours les mêmes tuiles, dans le même ordre", () => {
    expect(preparerTuiles(AB)).toEqual(preparerTuiles({ ...AB }));
    expect(preparerTuiles(exercice("vec-coordonnees", AB.coefficients, 999))).not.toEqual(undefined);
  });

  it("complète par les opposées des bonnes quand les erreurs ne suffisent pas", () => {
    // A(1 ; 2) et u(3 ; 3) : bonnes 4 et 5 ; A − u donne −2 et −1 ; puis −4 et −5.
    const tuiles = preparerTuiles(exercice("vec-point", { A: { x: 1, y: 2 }, u: { x: 3, y: 3 } }));
    expect([...tuiles].sort()).toEqual(["-1", "-2", "-4", "-5", "4", "5"]);
    // A(0 ; 0), B(2 ; 2) : bonnes 2 et 2 ; A − B donne −2 et −2 ; l'opposée de 2 aussi : une seule −2.
    expect([...preparerTuiles(exercice("vec-coordonnees", { A: { x: 0, y: 0 }, B: { x: 2, y: 2 } }))].sort()).toEqual(["-2", "2", "2"]);
  });

  it("ne valent que s'il y a au moins deux nombres faux parmi elles (sinon la réponse se devine)", () => {
    expect(tuilesEligibles(AB)).toBe(true);
    expect(tuilesEligibles(exercice("vec-coordonnees", { A: { x: 0, y: 0 }, B: { x: 2, y: 2 } }))).toBe(false);
    expect(tuilesEligibles(exercice("vec-distance", { A: { x: 5, y: 1 }, B: { x: 2, y: -3 } }))).toBe(false);
  });

  it("écrit l'opposée d'une valeur comme les gabarits", () => {
    expect(oppose("7/2")).toBe("-7/2");
    expect(oppose("-7/2")).toBe("7/2");
    expect(oppose("3")).toBe("-3");
    expect(oppose("0")).toBe("0");
  });

  it("sur cent exercices des huit gabarits à couple : les deux bonnes, six tuiles au plus, pas de doublon", () => {
    for (const id of COMPETENCES_DE_LA_SEANCE.filter((c) => c !== "vec-distance")) {
      for (let i = 1; i <= 100; i++) {
        const item = fabriquerItem(GABARIT_VECTEUR[id], i * 104729, "saisie");
        const tuiles = preparerTuiles(item);
        expect(tuiles.length).toBeLessThanOrEqual(6);
        const reste = [...tuiles];
        for (const bonne of [item.attendu.x, item.attendu.y]) {
          expect(reste, `${id} ${i}`).toContain(bonne);
          reste.splice(reste.indexOf(bonne), 1);
        }
        // Les distracteurs : aucun ne vaut une bonne, aucun deux fois.
        expect(new Set(reste).size).toBe(reste.length);
        for (const d of reste) expect([item.attendu.x, item.attendu.y]).not.toContain(d);
      }
    }
  });

  it("ne se prépare pas pour une réponse qui n'est pas un couple", () => {
    expect(() => preparerTuiles(exercice("vec-distance", { A: { x: 5, y: 1 }, B: { x: 2, y: -3 } }))).toThrow(TypeError);
  });

  it("juge sans Giac : juste, l'erreur connue, ou faux sans nom", () => {
    expect(jugerTuiles(AB, ["-3", "-4"])).toEqual({ verdict: "juste", erreur: null });
    expect(jugerTuiles(AB, ["3", "4"])).toEqual({ verdict: "faux", erreur: "SIGNE" });
    expect(jugerTuiles(AB, ["-4", "-3"])).toEqual({ verdict: "faux", erreur: "ECHANGE" });
    expect(jugerTuiles(AB, ["3", "-4"])).toEqual({ verdict: "faux", erreur: null });
  });
});

describe("la chasse à l'erreur : quatre démarches (conception § 4)", () => {
  it("l'exemple : la juste et les trois erreurs nommées, chacune avec ce qu'on en dira", () => {
    const { propositions, nbNommees } = preparerChasse(AB);
    expect(nbNommees).toBe(3);
    expect(propositions).toHaveLength(4);
    const parCode = Object.fromEntries(propositions.map((p) => [p.juste ? "juste" : p.code, p]));
    expect(parCode.juste.latex).toBe("\\left(2 - 5\\ ;\\ -3 - 1\\right)");
    expect(parCode.SIGNE.latex).toBe("\\left(5 - 2\\ ;\\ 1 - (-3)\\right)");
    expect(parCode.ECHANGE.latex).toBe("\\left(-3 - 1\\ ;\\ 2 - 5\\right)");
    expect(parCode.SOMME.latex).toBe("\\left(5 + 2\\ ;\\ 1 + (-3)\\right)");
    expect(parCode.juste.note).toBe("arrivée moins départ, B − A.");
    expect(parCode.ECHANGE.note).toBe("x et y échangés.");
    expect(propositions.some((p) => p.recopie)).toBe(false);
  });

  it("deux erreurs nommées : la quatrième est la bonne démarche avec un nombre mal recopié", () => {
    const somme = exercice("vec-somme", { u: { x: 3, y: -1 }, v: { x: 2, y: 4 } });
    const { propositions, nbNommees } = preparerChasse(somme);
    expect(nbNommees).toBe(2);
    expect(propositions).toHaveLength(4);
    const recopie = propositions.find((p) => p.recopie);
    expect(recopie).toMatchObject({ juste: false, code: null, note: NOTE_RECOPIE });
    // La même forme que la juste (une somme), un nombre de l'énoncé décalé de 1.
    expect(recopie.latex).toMatch(/^\\left\(-?\d+ \+ \(?-?\d+\)?\\ ;\\ -?\d+ \+ \(?-?\d+\)?\\right\)$/);
    expect(recopie.latex).not.toBe(propositions.find((p) => p.juste).latex);
  });

  it("sur cent exercices des neuf gabarits : quatre démarches différentes, une seule juste, des valeurs toutes différentes", () => {
    let eligibles = 0;
    for (const id of COMPETENCES_DE_LA_SEANCE) {
      for (let i = 1; i <= 100; i++) {
        const item = fabriquerItem(GABARIT_VECTEUR[id], i * 104729, "saisie");
        if (!chasseEligible(item)) continue;
        eligibles++;
        const { propositions } = preparerChasse(item);
        expect(propositions, `${id} ${i}`).toHaveLength(4);
        expect(propositions.filter((p) => p.juste)).toHaveLength(1);
        expect(new Set(propositions.map((p) => p.latex)).size).toBe(4);
        expect(new Set(propositions.map((p) => p.valeur)).size).toBe(4);
        expect(propositions.find((p) => p.juste).valeur).toBe(texteDe(item.attendu));
        for (const p of propositions.filter((q) => q.code)) expect(p.valeur).toBe(texteDe(item.erreurs.find((e) => e.code === p.code).valeur));
        for (const p of propositions) expect(p.note).toMatch(/\S/);
      }
    }
    // Presque tous les exercices s'y prêtent (la garde n'écarte que les tirages pauvres).
    expect(eligibles).toBeGreaterThan(850);
  });

  it("le calcul de 4e (la séance commune) : la chasse se prépare sur chaque tirage, sans jamais casser", () => {
    // Une recopie décale un nombre de l'énoncé : dans ax + b = cx + d, a − c peut alors valoir 0, et
    // la démarche juste devient une division par zéro. Ce n'est pas une recopie : on en cherche une autre.
    let eligibles = 0, essais = 0;
    for (const id of QUATRIEME.competences.filter((c) => typeof GABARIT_DE_LA_SEANCE[c].demarches === "function")) {
      for (let i = 1; i <= 200; i++) {
        const item = fabriquerItem(GABARIT_DE_LA_SEANCE[id], i * 104729, "saisie");
        essais++;
        expect(() => chasseEligible(item), `${id} ${JSON.stringify(item.coefficients)}`).not.toThrow();
        if (!chasseEligible(item)) continue;
        eligibles++;
        const { propositions } = preparerChasse(item);
        expect(propositions.filter((p) => p.juste)).toHaveLength(1);
        expect(new Set(propositions.map((p) => p.valeur)).size).toBe(4);
        expect(propositions.find((p) => p.juste).valeur).toBe(texteDe(item.attendu));
        for (const p of propositions.filter((q) => q.code)) expect(p.valeur).toBe(texteDe(item.erreurs.find((e) => e.code === p.code).valeur));
      }
    }
    expect(eligibles).toBeGreaterThan(essais * 0.8);
  });

  it("une recopie qui rendrait le calcul impossible (une division par zéro) est écartée", () => {
    // a − c = 1 : décaler a de −1, ou c de +1, rendrait a − c nul.
    const item = fabriquerItem(GABARIT_DE_LA_SEANCE["eq-deux-membres"], 1, "saisie");
    item.coefficients = { a: 3, b: 2, c: 2, d: 7 };
    Object.assign(item, GABARIT_DE_LA_SEANCE["eq-deux-membres"].construire(item.coefficients));
    for (let graine = 1; graine <= 30; graine++) expect(() => preparerChasse({ ...item, graine }), `graine ${graine}`).not.toThrow();
  });

  it("mélange les démarches et les tuiles : la juste n'est pas toujours à la même place", () => {
    const placesDeLaJuste = new Set(), placesDeLaPremiereBonne = new Set();
    for (let i = 1; i <= 40; i++) {
      const item = fabriquerItem(GABARIT_VECTEUR["vec-coordonnees"], i * 104729, "saisie");
      placesDeLaJuste.add(preparerChasse(item).propositions.findIndex((p) => p.juste));
      placesDeLaPremiereBonne.add(preparerTuiles(item).indexOf(item.attendu.x));
    }
    expect(placesDeLaJuste.size).toBe(4);
    expect(placesDeLaPremiereBonne.size).toBeGreaterThanOrEqual(4);
  });

  it("le même exercice donne toujours les mêmes démarches, dans le même ordre", () => {
    const item = fabriquerItem(GABARIT_VECTEUR["vec-milieu"], 4242, "saisie");
    expect(preparerChasse(item)).toEqual(preparerChasse({ ...item }));
    expect(latexDUneDemarche(GABARIT_VECTEUR["vec-milieu"].demarches(item.coefficients).juste.expression)).toBe(preparerChasse(item).propositions.find((p) => p.juste).latex);
  });

  it("juge le choix : juste, l'erreur nommée, ou la recopie (faux, sans nom, avec son message)", () => {
    const somme = exercice("vec-somme", { u: { x: 3, y: -1 }, v: { x: 2, y: 4 } });
    somme.propositions = preparerChasse(somme).propositions;
    const rang = (f) => somme.propositions.findIndex(f);
    expect(jugerChasse(somme, rang((p) => p.juste))).toEqual({ verdict: "juste", erreur: null });
    // Une erreur nommée : son message de chasse (E4), qui ne dit pas « tu » : l'élève a choisi ce calcul.
    expect(jugerChasse(somme, rang((p) => p.code === "DIFFERENCE"))).toEqual({ verdict: "faux", erreur: "DIFFERENCE", message: "Ce calcul soustrait. La somme ajoute les coordonnées une à une : x + x′, y + y′." });
    // Une erreur dont le message ne dit pas « tu » n'a pas de message de chasse : on garde le sien.
    expect(jugerChasse(somme, rang((p) => p.code === "PRODUIT"))).toEqual({ verdict: "faux", erreur: "PRODUIT", message: "Multiplier les coordonnées ne donne pas la somme : on ajoute x + x′ et y + y′." });
    expect(jugerChasse(somme, rang((p) => p.recopie))).toEqual({ verdict: "faux", erreur: null, message: MESSAGE_RECOPIE });
    expect(MESSAGE_RECOPIE).toBe("Un nombre a été mal recopié : compare chaque nombre avec l'énoncé.");
  });

  it("dans la chasse, aucun verdict ne dit « tu » ; dans les cases, le message reste celui de l'erreur (E4, M4)", () => {
    // Le mot « tu », seul : ni lettre avant, ni lettre après (\p{L} : une lettre, accentuée ou non).
    const ditTu = /(^|[^\p{L}])tu([^\p{L}]|$)/iu;
    let fauxNommes = 0;
    for (const id of COMPETENCES_DE_LA_SEANCE) {
      for (let i = 1; i <= 60; i++) {
        const item = fabriquerItem(GABARIT_VECTEUR[id], i * 7919, "saisie");
        item.propositions = preparerChasse(item).propositions;
        item.propositions.forEach((p, rang) => {
          const jugement = jugerChasse(item, rang);
          if (p.juste || p.recopie) return;
          fauxNommes++;
          const erreur = item.erreurs.find((e) => e.code === p.code);
          expect(jugement.message, `${id} ${i} ${p.code}`).toBe(erreur.chasse ?? erreur.message);
          expect(jugement.message, `${id} ${i} ${p.code}`).not.toMatch(ditTu);
          // Les cases (et les tuiles) passent par messageDe : le message d'avant, inchangé.
          expect(messageDe(item, p.code)).toBe(erreur.message);
        });
      }
    }
    expect(fauxNommes).toBeGreaterThan(9 * 60);
  });
});
