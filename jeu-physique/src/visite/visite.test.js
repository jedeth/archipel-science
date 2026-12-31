/*
  LA MÉCANIQUE DU BANDEAU (tranche T3 de la visite guidée, 30/12/2026).

  Le bandeau lui-même est du Svelte ; ce qui se décide — où l'on en est, où l'on va, quand les
  flèches ont le droit d'agir — est ici, en fonctions pures. C'est ce qui permet de l'éprouver
  sans navigateur, et au banc Playwright de ne vérifier que ce qu'un essai ne peut pas voir.
*/
import { describe, it, expect } from "vitest";
import { laVisiteCommence, arretCourant, auSuivant, auPrecedent, leNumero, cEstLeDernier, lesFlechesAgissent } from "./visite.js";

const ARRETS = [
  { adresse: "#portes", phrase: "Les trois portes.", cible: null, lien: null },
  { adresse: "#carte", phrase: "La carte.", cible: null, lien: null },
  { adresse: null, phrase: "La page du parent.", cible: null, lien: "/parent" },
];

describe("où l'on en est dans une visite", () => {
  it("commence au premier arrêt", () => {
    const visite = laVisiteCommence(ARRETS);
    expect(visite.rang).toBe(0);
    expect(arretCourant(visite).adresse).toBe("#portes");
    expect(leNumero(visite)).toBe("1 / 3");
  });

  it("avance, recule, et ne sort jamais par les bords", () => {
    let visite = laVisiteCommence(ARRETS);
    visite = auPrecedent(visite);
    expect(visite.rang).toBe(0, "on ne recule pas avant le premier");
    visite = auSuivant(auSuivant(auSuivant(auSuivant(visite))));
    expect(visite.rang).toBe(2, "on ne dépasse pas le dernier");
    expect(leNumero(visite)).toBe("3 / 3");
    expect(cEstLeDernier(visite)).toBe(true);
  });

  it("une visite sans arrêt n'existe pas", () => {
    // La porte « nouveautés » n'apparaît pas quand le filtre ne donne rien : si malgré tout une
    // visite vide arrivait ici, elle ne doit pas faire tomber le jeu.
    const vide = laVisiteCommence([]);
    expect(vide).toBe(null);
    expect(arretCourant(null)).toBe(null);
    expect(leNumero(null)).toBe("");
    expect(cEstLeDernier(null)).toBe(true);
  });
});

describe("les flèches se taisent quand on écrit", () => {
  // LA RAISON : la visite conduit LE VRAI ÉCRAN, pas une copie — c'est tout ce qui la distingue du
  // conférencier. Jérôme peut donc taper une réponse devant son visiteur, et « → » doit alors
  // déplacer le curseur, pas la visite.
  const champ = (balise, type = null) => ({ tagName: balise, type, isContentEditable: false });

  it("elles agissent quand le curseur n'est nulle part en particulier", () => {
    expect(lesFlechesAgissent(null)).toBe(true);
    expect(lesFlechesAgissent({ tagName: "BODY", isContentEditable: false })).toBe(true);
    expect(lesFlechesAgissent({ tagName: "BUTTON", isContentEditable: false })).toBe(true);
  });

  it("elles se taisent dans une case de saisie", () => {
    expect(lesFlechesAgissent(champ("INPUT", "text"))).toBe(false);
    expect(lesFlechesAgissent(champ("TEXTAREA"))).toBe(false);
    expect(lesFlechesAgissent(champ("SELECT"))).toBe(false);
    expect(lesFlechesAgissent({ tagName: "DIV", isContentEditable: true })).toBe(false);
    // Le clavier mathématique (MathLive) est un élément à lui : lui aussi reçoit des flèches.
    expect(lesFlechesAgissent({ tagName: "MATH-FIELD", isContentEditable: false })).toBe(false);
  });

  it("une case à cocher n'est pas une case où l'on écrit", () => {
    // Elle ne consomme pas les flèches : la visite peut avancer.
    expect(lesFlechesAgissent(champ("INPUT", "checkbox"))).toBe(true);
    expect(lesFlechesAgissent(champ("INPUT", "radio"))).toBe(true);
  });
});
