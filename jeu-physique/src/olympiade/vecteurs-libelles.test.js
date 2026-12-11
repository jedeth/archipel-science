/*
  Les essais des libellés et des messages de la chasse des gabarits de vecteurs (tranche E4,
  11 décembre 2026, conception olympiade/docs/superpowers/specs/2026-12-11-e4-page-parent-design.md,
  § 3).
  · Les LIBELLÉS sont pour le parent : la page du parent écrit « x et y échangés × 2 » là où la
    progression dit « ECHANGE ». Un même code n'a pas le même sens d'un gabarit à l'autre
    (SOMME, dans les coordonnées, n'est pas SOMME dans le parallélogramme) : chaque gabarit
    nomme donc ses propres erreurs.
  · Les messages de la CHASSE sont pour l'élève qui a CHOISI un calcul faux : il ne l'a pas
    fait lui-même, on ne lui dit donc pas « Tu as calculé », mais « Ce calcul fait… ».
  Vérifié sur deux cents exercices de chacun des douze gabarits.
*/
import { describe, it, expect } from "vitest";
import { GABARITS_VECTEURS } from "./vecteurs.js";
import { creerHasard } from "./hasard.js";

// Le mot « tu », seul (pas « statut », pas « étudie ») : ni lettre avant, ni lettre après.
// \p{L} veut dire « une lettre, accentuée ou non » ; le drapeau u l'autorise.
const DIT_TU = /(^|[^\p{L}])tu([^\p{L}]|$)/iu;

// Les erreurs que fabrique un gabarit, sur deux cents tirages : [{ code, message, chasse }, …].
function erreursTirees(g) {
  const erreurs = [];
  for (let i = 1; i <= 200; i++) {
    const coefficients = g.tirer(creerHasard(i * 7919));
    erreurs.push(...g.construire(coefficients).erreurs);
    if (typeof g.demarches === "function") {
      // Les démarches de la chasse portent aussi des codes : chacun doit avoir son libellé.
      for (const code of Object.keys(g.demarches(coefficients))) if (code !== "juste") erreurs.push({ code });
    }
  }
  return erreurs;
}

describe("les libellés des erreurs, pour le parent", () => {
  for (const g of GABARITS_VECTEURS) {
    it(`${g.id} : chaque erreur possible a un libellé court, sans « tu » ni point final`, () => {
      expect(g.libelles, `${g.id} n'a pas de libellés`).toBeTypeOf("object");
      for (const e of erreursTirees(g)) {
        expect(g.libelles[e.code], `${g.id} : pas de libellé pour ${e.code}`).toMatch(/\S/);
      }
      for (const [code, libelle] of Object.entries(g.libelles)) {
        expect(libelle, `${g.id} ${code}`).not.toMatch(DIT_TU);
        expect(libelle, `${g.id} ${code}`).not.toMatch(/\.$/);
      }
    });
  }

  it("un libellé de trop (un code qu'aucun tirage ne fabrique) se voit", () => {
    for (const g of GABARITS_VECTEURS) {
      const codes = new Set(erreursTirees(g).map((e) => e.code));
      for (const code of Object.keys(g.libelles ?? {})) expect(codes.has(code), `${g.id} : ${code} ne sert à rien`).toBe(true);
    }
  });
});

describe("les messages de la chasse", () => {
  it("une erreur dont le message dit « tu » a un message pour la chasse, qui ne le dit pas", () => {
    const vues = new Set(); // les erreurs à message de chasse rencontrées, « gabarit code »
    for (const g of GABARITS_VECTEURS) {
      for (const e of erreursTirees(g)) {
        if (e.message === undefined) continue; // un code de démarche seul : pas de message
        if (DIT_TU.test(e.message)) {
          expect(e.chasse, `${g.id} ${e.code} : « ${e.message} » sans message de chasse`).toMatch(/\S/);
        }
        if (e.chasse !== undefined) {
          vues.add(`${g.id} ${e.code}`);
          expect(e.chasse, `${g.id} ${e.code}`).not.toMatch(DIT_TU);
        }
      }
    }
    // Les treize de la conception, chacune rencontrée au moins une fois dans les tirages : l'essai a
    // bien regardé chacune d'elles (une boucle qui ne verrait rien passerait sans rien vérifier).
    expect(vues.size).toBe(13);
  });

  it("les treize messages de la conception", () => {
    const chasse = {};
    for (const g of GABARITS_VECTEURS) {
      for (const e of g.construire(g.tirer(creerHasard(7))).erreurs) if (e.chasse) chasse[`${g.id} ${e.code}`] = e.chasse;
    }
    expect(Object.keys(chasse).sort()).toEqual([
      "vec-coordonnees ECHANGE", "vec-coordonnees SIGNE", "vec-coordonnees SOMME",
      "vec-difference INVERSE", "vec-difference SOMME", "vec-distance SANS-RACINE",
      "vec-gravite DIVISE-PAR-2", "vec-milieu DEMI-VECTEUR", "vec-milieu SANS-DIVISION",
      "vec-parallelogramme SOMMET-OPPOSE", "vec-point ECHANGE", "vec-produit AJOUT", "vec-somme DIFFERENCE",
    ]);
    expect(chasse["vec-coordonnees SIGNE"]).toBe("Ce calcul fait A − B. Les coordonnées de AB sont celles de l'arrivée moins celles du départ : B − A.");
    expect(chasse["vec-parallelogramme SOMMET-OPPOSE"]).toBe("Dans ABCD, on a AB = DC, donc D = A + C − B. Ce calcul donne le point qui ferait ACBD.");
  });

  it("un nombre négatif s'écrit avec le signe moins (−3), jamais le trait d'union (-3), dans les messages", () => {
    for (const g of GABARITS_VECTEURS) {
      for (const e of erreursTirees(g)) {
        if (e.message !== undefined) expect(e.message, `${g.id} ${e.code}`).not.toMatch(/-\d/);
        if (e.chasse !== undefined) expect(e.chasse, `${g.id} ${e.code}`).not.toMatch(/-\d/);
      }
    }
  });
});
