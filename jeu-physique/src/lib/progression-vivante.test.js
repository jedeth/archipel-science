// La mémoire du parcours, essayée en vrai : on charge progression.svelte.js et
// journal.svelte.js comme le jeu les charge, devant un faux navigateur.
//
// Ce que ce test prouve : la REPRISE. Un enfant qui a déjà joué ouvre la nouvelle version ;
// sa carte est la même qu'avant, et son journal contient ce qu'il avait fait.
//
// Chaque essai recharge les deux fichiers de zéro (vi.resetModules) : c'est comme fermer
// le jeu et le rouvrir.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CLE_DU_CARNET } from "./progression.js";
import { CLE_DU_CHIMIODEX, CARTES_DE_DEPART } from "./chimiodex-collection.js";
import { CLE_DU_JOURNAL, CLE_DE_L_APPAREIL, CLE_DU_JOUEUR, ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE, lireLeJournal } from "./journal.js";

// Un faux stockage : il garde ses pages dans un dictionnaire.
function fauxStockage(pages = {}) {
  return {
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => { pages[cle] = String(valeur); },
    pages,
  };
}

// Ouvre le jeu devant ce stockage : rend les deux objets vivants.
async function ouvrirLeJeu(stockage) {
  vi.resetModules();
  globalThis.window = { localStorage: stockage };
  const { progression } = await import("./progression.svelte.js");
  const { journal } = await import("./journal.svelte.js");
  return { progression, journal };
}

// Les sortes de faits du journal écrit dans le stockage, dans l'ordre.
function faitsEcrits(stockage) {
  return lireLeJournal(stockage).faits;
}

describe("le jeu rouvert après la mise à jour", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-07T16:00:00.000Z")); });
  afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

  it("un joueur tout neuf a une carte grise et un journal vide", async () => {
    const stockage = fauxStockage();
    const { progression, journal } = await ouvrirLeJeu(stockage);
    expect(progression.traverses).toEqual([]);
    expect(progression.dernier).toBeNull();
    expect(journal.faits).toEqual([]);
    // Rien à noter : le journal n'est pas encore écrit. L'appareil, lui, a reçu son identifiant.
    expect(stockage.pages[CLE_DU_JOURNAL]).toBeUndefined();
    expect(stockage.pages[CLE_DE_L_APPAREIL]).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  });

  it("LA REPRISE : celui qui avait déjà joué retrouve sa carte, et son journal le sait", async () => {
    const stockage = fauxStockage({
      [CLE_DU_CARNET]: JSON.stringify({ traverses: ["ep1", "ep2", "air1"], dernier: "air1" }),
      [CLE_DU_CHIMIODEX]: JSON.stringify({ cartes: [...CARTES_DE_DEPART, "mol-h2", "mol-h2o"] }),
    });
    const { progression } = await ouvrirLeJeu(stockage);
    expect([...progression.traverses].sort()).toEqual(["air1", "ep1", "ep2"]);
    expect(progression.dernier).toBe("air1");

    const faits = faitsEcrits(stockage);
    expect(faits).toHaveLength(5);
    expect(faits.filter((f) => f.fait === ETAPE_TRAVERSEE).map((f) => f.sur).sort()).toEqual(["air1", "ep1", "ep2"]);
    expect(faits.filter((f) => f.fait === CARTE_GAGNEE).map((f) => f.sur).sort()).toEqual(["mol-h2", "mol-h2o"]);
    for (const f of faits) {
      expect(f).toMatchObject({ reprise: true, qui: null, quand: "2026-12-07T16:00:00.000Z", appareil: stockage.pages[CLE_DE_L_APPAREIL] });
    }
    // L'ancien carnet et la collection n'ont pas été touchés.
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET])).toEqual({ traverses: ["ep1", "ep2", "air1"], dernier: "air1" });
    expect(JSON.parse(stockage.pages[CLE_DU_CHIMIODEX]).cartes).toContain("mol-h2o");
  });

  it("rouvrir le jeu dix fois ne reprend qu'une fois", async () => {
    const stockage = fauxStockage({ [CLE_DU_CARNET]: JSON.stringify({ traverses: ["ep1", "ep2"], dernier: null }) });
    await ouvrirLeJeu(stockage);
    const apresUneFois = stockage.pages[CLE_DU_JOURNAL];
    for (let i = 0; i < 9; i += 1) {
      vi.setSystemTime(new Date(Date.UTC(2026, 11, 8 + i, 16)));
      await ouvrirLeJeu(stockage);
    }
    expect(stockage.pages[CLE_DU_JOURNAL]).toBe(apresUneFois);
    expect(faitsEcrits(stockage)).toHaveLength(2);
  });

  it("traverser une étape l'écrit dans le journal ET dans l'ancien carnet", async () => {
    const stockage = fauxStockage();
    const { progression } = await ouvrirLeJeu(stockage);
    progression.noterLeDernier("air1");
    progression.marquerTraverse("air1");
    progression.marquerTraverse("air1");      // l'écran se redessine : pas de second fait
    expect(progression.traverses).toEqual(["air1"]);
    expect(faitsEcrits(stockage)).toHaveLength(1);
    expect(faitsEcrits(stockage)[0]).toMatchObject({ fait: ETAPE_TRAVERSEE, sur: "air1", quand: "2026-12-07T16:00:00.000Z" });
    expect(faitsEcrits(stockage)[0].reprise).toBeUndefined();
    // L'ancien carnet, tenu en double : une version précédente du jeu s'y retrouverait.
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET])).toEqual({ traverses: ["air1"], dernier: "air1" });

    // Le lendemain, le jeu rouvert : la carte est là, et rien n'est repris en double.
    vi.setSystemTime(new Date("2026-12-08T16:00:00.000Z"));
    const lendemain = await ouvrirLeJeu(stockage);
    expect(lendemain.progression.traverses).toEqual(["air1"]);
    expect(faitsEcrits(stockage)).toHaveLength(1);
    // Rejouer l'étape ce jour-là : un fait de plus, la carte ne change pas.
    lendemain.progression.marquerTraverse("air1");
    expect(lendemain.progression.traverses).toEqual(["air1"]);
    expect(faitsEcrits(stockage).map((f) => f.quand.slice(0, 10))).toEqual(["2026-12-07", "2026-12-08"]);
  });

  it("« Tout effacer » rend la carte grise, et le journal garde tout", async () => {
    const stockage = fauxStockage({ [CLE_DU_CARNET]: JSON.stringify({ traverses: ["ep1"], dernier: "ep1" }) });
    const { progression } = await ouvrirLeJeu(stockage);
    vi.setSystemTime(new Date("2026-12-07T16:05:00.000Z"));
    progression.marquerTraverse("ep2");
    vi.setSystemTime(new Date("2026-12-07T16:10:00.000Z"));
    progression.toutEffacer();
    expect(progression.traverses).toEqual([]);
    expect(progression.dernier).toBeNull();
    expect(faitsEcrits(stockage).map((f) => f.fait)).toEqual([ETAPE_TRAVERSEE, ETAPE_TRAVERSEE, PARCOURS_EFFACE]);
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET])).toEqual({ traverses: [], dernier: null });

    // Rouvert : la carte reste grise, rien ne revient par la reprise.
    vi.setSystemTime(new Date("2026-12-08T16:00:00.000Z"));
    const lendemain = await ouvrirLeJeu(stockage);
    expect(lendemain.progression.traverses).toEqual([]);
    expect(faitsEcrits(stockage)).toHaveLength(3);
  });

  it("une carte gagnée au laboratoire est notée une fois", async () => {
    const stockage = fauxStockage();
    const { journal } = await ouvrirLeJeu(stockage);
    journal.noterUneCarteGagnee("mol-h2");
    journal.noterUneCarteGagnee("mol-h2");
    expect(faitsEcrits(stockage).map((f) => [f.fait, f.sur])).toEqual([[CARTE_GAGNEE, "mol-h2"]]);
  });

  it("un appareil rattaché à un enfant signe ses faits", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const { progression } = await ouvrirLeJeu(stockage);
    progression.marquerTraverse("air1");
    expect(faitsEcrits(stockage)[0].qui).toBe("lelio");
  });

  it("deux onglets ouverts ne s'effacent pas l'un l'autre", async () => {
    const stockage = fauxStockage();
    const premier = await ouvrirLeJeu(stockage);
    const second = await ouvrirLeJeu(stockage);
    premier.progression.marquerTraverse("ep1");
    second.progression.marquerTraverse("ep2");      // il ne sait pas encore pour ep1
    expect(faitsEcrits(stockage).map((f) => f.sur).sort()).toEqual(["ep1", "ep2"]);
    expect([...second.progression.traverses].sort()).toEqual(["ep1", "ep2"]);
  });

  it("sans stockage du tout, le jeu tourne quand même, le temps de la visite", async () => {
    vi.resetModules();
    globalThis.window = { get localStorage() { throw new Error("interdit"); } };
    const { progression } = await import("./progression.svelte.js");
    progression.marquerTraverse("air1");
    expect(progression.traverses).toEqual(["air1"]);
    progression.toutEffacer();
    expect(progression.traverses).toEqual([]);
  });
});
