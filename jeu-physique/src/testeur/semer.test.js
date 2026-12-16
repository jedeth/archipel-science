// Les essais de l'outil qui sème des cartes dans le compte d'essai d'un serveur local
// (essais/testeur/semer_des_cartes.mjs, REVISION.md, tranche A4).
import { describe, it, expect } from "vitest";
import { faitsASemer } from "../../essais/testeur/semer_des_cartes.mjs";
import { aLaFormeDUnFait, jourLocal } from "../../../commun/journal.js";
import { cartesDuJour } from "../revision/boite.js";

describe("semer des cartes pour la révision du testeur", () => {
  const maintenant = new Date(2026, 11, 16, 15, 30);
  const faits = faitsASemer(["tri1", "boite8"], maintenant);

  it("une étape traversée par carte, hier, au nom du compte test, dans l'ordre donné", () => {
    expect(faits.map((f) => [f.fait, f.sur, f.qui, jourLocal(f.quand)])).toEqual([
      ["etape-traversee", "tri1", "test", "2026-12-15"],
      ["etape-traversee", "boite8", "test", "2026-12-15"],
    ]);
    expect(faits[0].quand < faits[1].quand).toBe(true);
    for (const fait of faits) expect(aLaFormeDUnFait(fait)).toBe(true);
  });

  it("semées deux fois le même jour, ce sont les mêmes faits (le serveur ne les range qu'une fois)", () => {
    expect(faitsASemer(["tri1", "boite8"], new Date(2026, 11, 16, 18)).map((f) => f.id)).toEqual(faits.map((f) => f.id));
  });

  it("le lendemain, la boîte les propose toutes", () => {
    expect(cartesDuJour(faits, ["tri1", "boite8"], maintenant)).toEqual(["tri1", "boite8"]);
  });
});