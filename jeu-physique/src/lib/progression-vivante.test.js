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

  it("QUI JOUE : le compte connecté signe les faits, avant l'enfant de l'appareil", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const { progression, journal } = await ouvrirLeJeu(stockage);
    journal.direQuiJoue("saul");
    progression.marquerTraverse("air1");
    journal.direQuiJoue(null);                 // Saul se déconnecte : l'appareil reste à Lélio
    progression.marquerTraverse("air2");
    expect(faitsEcrits(stockage).map((f) => [f.sur, f.qui])).toEqual([["air1", "saul"], ["air2", "lelio"]]);
  });

  it("un rattachement fait pendant la visite compte pour les faits suivants", async () => {
    const stockage = fauxStockage();
    const { progression } = await ouvrirLeJeu(stockage);
    progression.marquerTraverse("air1");
    stockage.setItem(CLE_DU_JOUEUR, "lelio");
    progression.marquerTraverse("air2");
    expect(faitsEcrits(stockage).map((f) => f.qui)).toEqual([null, "lelio"]);
  });

  it("RECEVOIR : les faits d'un autre appareil entrent dans le journal, et la carte les montre", async () => {
    const stockage = fauxStockage();
    const { progression, journal } = await ouvrirLeJeu(stockage);
    progression.marquerTraverse("air1");
    const ailleurs = (id, quand, sorte, sur) => ({ id, quand, qui: "lelio", appareil: "appareil-2", fait: sorte, sur });
    const recus = [
      ailleurs("x1", "2026-12-06T10:00:00.000Z", ETAPE_TRAVERSEE, "ep1"),
      ailleurs("x2", "2026-12-06T10:05:00.000Z", CARTE_GAGNEE, "mol-h2"),
      { id: "abime" },
    ];
    expect(journal.recevoir(recus).map((f) => f.id)).toEqual(["x1", "x2"]);
    expect(journal.recevoir(recus)).toEqual([]);          // la deuxième fois, rien de neuf
    expect([...progression.traverses].sort()).toEqual(["air1", "ep1"]);
    expect(journal.cartes).toEqual(["mol-h2"]);
    // Rangés par date : ce qui vient d'ailleurs, noté la veille, passe devant.
    expect(faitsEcrits(stockage).map((f) => f.id).slice(0, 2)).toEqual(["x1", "x2"]);

    // Le carnet, tenu en double, s'accorde sur demande, sans perdre le dernier épisode ouvert.
    progression.noterLeDernier("air1");
    progression.accorder();
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET]).dernier).toBe("air1");
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET]).traverses.sort()).toEqual(["air1", "ep1"]);
  });

  it("un « Tout effacer » fait ailleurs, une fois reçu et accordé, ne revient pas par la reprise", async () => {
    const stockage = fauxStockage({ [CLE_DU_CARNET]: JSON.stringify({ traverses: ["ep1", "ep2"], dernier: "ep2" }) });
    const { progression, journal } = await ouvrirLeJeu(stockage);
    expect([...progression.traverses].sort()).toEqual(["ep1", "ep2"]);
    vi.setSystemTime(new Date("2026-12-07T17:00:00.000Z"));
    journal.recevoir([{ id: "efface", quand: "2026-12-07T16:30:00.000Z", qui: "lelio", appareil: "appareil-2", fait: PARCOURS_EFFACE, sur: null }]);
    expect(progression.traverses).toEqual([]);
    progression.accorder();
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET])).toEqual({ traverses: [], dernier: "ep2" });

    // Le lendemain : la carte est restée grise.
    vi.setSystemTime(new Date("2026-12-08T16:00:00.000Z"));
    const lendemain = await ouvrirLeJeu(stockage);
    expect(lendemain.progression.traverses).toEqual([]);
    expect(faitsEcrits(stockage)).toHaveLength(3);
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

  // Trouvé par la relecture du 4 décembre 2026. Avant, la reprise se refaisait à chaque
  // démarrage, et le carnet du second onglet y ramenait ce que le premier avait effacé.
  it("DEUX ONGLETS : « Tout effacer » dans l'un, et l'autre ne fait pas revenir ce qui est effacé", async () => {
    const stockage = fauxStockage({ [CLE_DU_CARNET]: JSON.stringify({ traverses: ["ep1"], dernier: "ep1" }) });
    const premier = await ouvrirLeJeu(stockage);     // la reprise : ep1 entre dans le journal
    const second = await ouvrirLeJeu(stockage);
    vi.setSystemTime(new Date("2026-12-07T16:05:00.000Z"));
    premier.progression.toutEffacer();
    // Le second onglet ne le sait pas encore. Le joueur y ouvre un épisode, et le traverse.
    vi.setSystemTime(new Date("2026-12-07T16:10:00.000Z"));
    second.progression.noterLeDernier("air1");
    second.progression.marquerTraverse("air1");
    expect(second.progression.traverses).toEqual(["air1"]);
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET])).toEqual({ traverses: ["air1"], dernier: "air1" });
    // Le lendemain : « ep1 » n'est revenue ni sur la carte, ni dans le journal.
    vi.setSystemTime(new Date("2026-12-08T09:00:00.000Z"));
    const lendemain = await ouvrirLeJeu(stockage);
    expect(lendemain.progression.traverses).toEqual(["air1"]);
    expect(faitsEcrits(stockage).filter((f) => f.sur === "ep1")).toHaveLength(1);
  });

  it("LA REPRISE N'A LIEU QU'UNE FOIS : dès que le journal a un fait, le carnet ne lui apprend plus rien", async () => {
    // Un appareil dont le journal sait déjà un effacement, et dont le carnet est resté en retard.
    const stockage = fauxStockage({ [CLE_DU_CARNET]: JSON.stringify({ traverses: ["ep1"], dernier: "ep1" }) });
    let jeu = await ouvrirLeJeu(stockage);
    jeu.journal.noterUnEffacement();                  // le journal efface, le carnet n'est pas touché
    stockage.pages[CLE_DU_CARNET] = JSON.stringify({ traverses: ["ep1"], dernier: "ep1" });
    vi.setSystemTime(new Date("2026-12-08T09:00:00.000Z"));
    jeu = await ouvrirLeJeu(stockage);
    expect(jeu.progression.traverses).toEqual([]);
    expect(faitsEcrits(stockage).filter((f) => f.sur === "ep1")).toHaveLength(1);
    // Et le carnet est remis d'accord avec le journal dès le démarrage.
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET])).toEqual({ traverses: [], dernier: "ep1" });
  });

  it("LE JOURNAL NE PEUT PAS ÊTRE ÉCRIT (stockage plein) : le carnet garde tout de même l'étape", async () => {
    const stockage = fauxStockage();
    stockage.setItem = (cle, valeur) => {
      if (cle === CLE_DU_JOURNAL) throw new Error("QuotaExceededError");
      stockage.pages[cle] = String(valeur);
    };
    const { progression, journal } = await ouvrirLeJeu(stockage);
    progression.marquerTraverse("ep1");
    expect(journal.garde).toBe(false);
    expect(progression.traverses).toEqual(["ep1"]);
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET]).traverses).toEqual(["ep1"]);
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
