// Les tests du journal du joueur (src/lib/journal.js).
import { describe, it, expect } from "vitest";
import {
  CLE_DU_JOURNAL, CLE_DE_L_APPAREIL, CLE_DU_JOUEUR,
  ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE,
  estUnInstant, estUnFait, reunir, lireLeJournal, ecrireLeJournal,
  tirerUnIdentifiant, identifiantDeLAppareil, lireLeJoueur, nouveauFait,
  instantDUnNouveauFait, depuisLeDernierEffacement, etapesTraversees, cartesGagnees,
  faitsDUneTraversee, faitsDUneCarteGagnee, faitsDeLaReprise, faitsDUnEffacement,
  faitsARecevoir, faitsDUneSerie, SERIE_OLYMPIADE, faitsDUneEtapeEnConstruction, ETAPE_EN_CONSTRUCTION,
  CARTE_LUE, cartesLues, faitsDUneCarteLue,
} from "./journal.js";
import { CLE_DU_PROPRIETAIRE } from "../../../commun/appareil.js";

// Un faux stockage, pour essayer sans navigateur : il garde ses pages dans un dictionnaire.
function fauxStockage(pages = {}) {
  return {
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => { pages[cle] = String(valeur); },
    pages,
  };
}

// Un faux hasard : il rend "f1", "f2", "f3"… Les tests savent ainsi quel identifiant attendre.
function compteur(prefixe = "f") {
  let n = 0;
  return () => prefixe + (n += 1);
}

// Le contexte d'un fait : l'instant, l'enfant, l'appareil, le hasard.
function contexte(quand, tirer = compteur(), qui = null) {
  return { quand, qui, appareil: "appareil-1", tirer };
}

const LUNDI = "2026-12-07T16:00:00.000Z";
const LUNDI_SOIR = "2026-12-07T19:30:00.000Z";
const MARDI = "2026-12-08T16:00:00.000Z";

// Écrit un fait à la main, pour les tests de lecture.
function fait(id, quand, sorte, sur, plus = {}) {
  return { id, quand, qui: null, appareil: "appareil-1", fait: sorte, sur, ...plus };
}

describe("reconnaître un fait bien écrit", () => {
  it("accepte un instant écrit comme le jeu l'écrit, et rien d'autre", () => {
    expect(estUnInstant(LUNDI)).toBe(true);
    expect(estUnInstant(new Date(0).toISOString())).toBe(true);
    for (const faux of ["2026-12-07", "2026-12-07T16:00:00Z", "2026-12-07T17:00:00.000+01:00", "hier", "", null, 1765123200000]) {
      expect(estUnInstant(faux), String(faux)).toBe(false);
    }
  });

  it("accepte les faits que le jeu fabrique", () => {
    expect(estUnFait(nouveauFait(ETAPE_TRAVERSEE, "air1", contexte(LUNDI)))).toBe(true);
    expect(estUnFait(nouveauFait(CARTE_GAGNEE, "mol-h2o", contexte(LUNDI, compteur(), "lelio"), true))).toBe(true);
    expect(estUnFait(nouveauFait(PARCOURS_EFFACE, null, contexte(LUNDI)))).toBe(true);
    expect(estUnFait(nouveauFait(ETAPE_TRAVERSEE, "air1", { quand: LUNDI, appareil: tirerUnIdentifiant() }))).toBe(true);
  });

  it("accepte une sorte de fait qu'il ne connaît pas encore : une version plus récente l'a écrite", () => {
    expect(estUnFait(fait("x1", LUNDI, "quiz-reussi", "parts1", { score: 4 }))).toBe(true);
  });

  it("refuse ce qui est mal écrit", () => {
    const bon = fait("x1", LUNDI, ETAPE_TRAVERSEE, "air1");
    const mauvais = [
      null, "air1", [bon], {},
      { ...bon, id: "" }, { ...bon, id: 7 }, { ...bon, id: "avec espace" },
      { ...bon, quand: "2026-12-07" }, { ...bon, quand: undefined },
      { ...bon, qui: "" }, { ...bon, qui: 3 }, { ...bon, qui: undefined },
      { ...bon, appareil: null },
      { ...bon, fait: "Étape traversée" }, { ...bon, fait: "" },
      { ...bon, sur: "" }, { ...bon, sur: 4 }, { ...bon, sur: undefined },
      { ...bon, reprise: false }, { ...bon, reprise: "oui" },
    ];
    for (const valeur of mauvais) expect(estUnFait(valeur), JSON.stringify(valeur)).toBe(false);
  });
});

describe("tirer un identifiant", () => {
  it("n'en tire jamais deux pareils, et ils sont bien formés", () => {
    const tires = Array.from({ length: 200 }, () => tirerUnIdentifiant());
    expect(new Set(tires).size).toBe(200);
    for (const id of tires) expect(id).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  });

  it("sait s'en passer quand le navigateur ne fournit pas le bon hasard", () => {
    const vrai = globalThis.crypto.randomUUID;
    try {
      // On retire l'outil du navigateur le temps du test.
      Object.defineProperty(globalThis.crypto, "randomUUID", { value: undefined, configurable: true, writable: true });
      const a = tirerUnIdentifiant();
      const b = tirerUnIdentifiant();
      expect(a).toMatch(/^h-[0-9a-f]+-[0-9a-f]{8}-[0-9a-f]{8}$/);
      expect(a).not.toBe(b);
    } finally {
      Object.defineProperty(globalThis.crypto, "randomUUID", { value: vrai, configurable: true, writable: true });
    }
  });
});

describe("réunir deux journaux", () => {
  const a = fait("a", LUNDI, ETAPE_TRAVERSEE, "air1");
  const b = fait("b", LUNDI_SOIR, ETAPE_TRAVERSEE, "ep1");
  const c = fait("c", MARDI, CARTE_GAGNEE, "mol-h2");

  it("garde chaque fait une seule fois, du plus ancien au plus récent", () => {
    expect(reunir([c, a], [b, a]).map((f) => f.id)).toEqual(["a", "b", "c"]);
  });

  it("donne le même résultat dans les deux sens, et quel que soit le découpage", () => {
    expect(reunir([a, b], [c])).toEqual(reunir([c], [a, b]));
    expect(reunir(reunir([a], [b]), [c])).toEqual(reunir([a], reunir([b], [c])));
    expect(reunir([a, b, c], [a, b, c])).toEqual([a, b, c]);
  });

  it("départage deux faits de la même milliseconde par leur identifiant", () => {
    const x = fait("x", LUNDI, ETAPE_TRAVERSEE, "v1");
    expect(reunir([x], [a]).map((f) => f.id)).toEqual(["a", "x"]);
    expect(reunir([a], [x]).map((f) => f.id)).toEqual(["a", "x"]);
  });

  it("ne modifie pas les listes reçues", () => {
    const une = [c, a];
    reunir(une, [b]);
    expect(une.map((f) => f.id)).toEqual(["c", "a"]);
  });
});

describe("lire le journal", () => {
  it("rend un journal vide et propre quand il n'y a rien, ou pas de stockage", () => {
    expect(lireLeJournal(fauxStockage())).toEqual({ faits: [], propre: true });
    expect(lireLeJournal(null)).toEqual({ faits: [], propre: true });
    expect(lireLeJournal({ getItem: () => { throw new Error("interdit"); } })).toEqual({ faits: [], propre: true });
  });

  it("relit ce qui a été écrit", () => {
    const stockage = fauxStockage();
    const faits = [fait("a", LUNDI, ETAPE_TRAVERSEE, "air1"), fait("b", MARDI, PARCOURS_EFFACE, null)];
    expect(ecrireLeJournal(stockage, faits, MARDI)).toEqual({ faits, ecrit: true });
    expect(lireLeJournal(stockage)).toEqual({ faits, propre: true });
    expect(JSON.parse(stockage.pages[CLE_DU_JOURNAL]).version).toBe(1);
  });

  it("dit qu'une page illisible n'est pas propre", () => {
    for (const texte of ["{ceci n'est pas du JSON", "42", '{"faits":"aucun"}', "null"]) {
      expect(lireLeJournal(fauxStockage({ [CLE_DU_JOURNAL]: texte })), texte).toEqual({ faits: [], propre: false });
    }
  });

  it("garde les bons faits d'une page où une ligne est abîmée, et le dit", () => {
    const bon = fait("a", LUNDI, ETAPE_TRAVERSEE, "air1");
    const texte = JSON.stringify({ version: 1, faits: [bon, { id: "b", quand: "hier" }, "n'importe quoi"] });
    expect(lireLeJournal(fauxStockage({ [CLE_DU_JOURNAL]: texte }))).toEqual({ faits: [bon], propre: false });
  });
});

describe("écrire le journal", () => {
  it("ajoute aux faits déjà écrits, au lieu de les remplacer : deux onglets ne se marchent pas dessus", () => {
    const stockage = fauxStockage();
    const a = fait("a", LUNDI, ETAPE_TRAVERSEE, "air1");
    const b = fait("b", LUNDI_SOIR, ETAPE_TRAVERSEE, "ep1");
    // Le premier onglet connaît « a », le second ne connaît que « b ».
    ecrireLeJournal(stockage, [a], LUNDI);
    const resultat = ecrireLeJournal(stockage, [b], LUNDI_SOIR);
    expect(resultat.faits).toEqual([a, b]);
    expect(lireLeJournal(stockage).faits).toEqual([a, b]);
  });

  it("met de côté une page abîmée avant d'écrire, sans rien en jeter", () => {
    const abime = '{"version":1,"faits":[{"id":"vieux","quand":"hier"}';
    const stockage = fauxStockage({ [CLE_DU_JOURNAL]: abime });
    const a = fait("a", LUNDI, ETAPE_TRAVERSEE, "air1");
    expect(ecrireLeJournal(stockage, [a], LUNDI).ecrit).toBe(true);
    expect(stockage.pages[CLE_DU_JOURNAL + ":abime:" + LUNDI]).toBe(abime);
    expect(lireLeJournal(stockage)).toEqual({ faits: [a], propre: true });
    // La fois suivante, la page est propre : pas de nouvelle copie.
    ecrireLeJournal(stockage, [a], MARDI);
    expect(Object.keys(stockage.pages).filter((cle) => cle.includes(":abime:"))).toHaveLength(1);
  });

  it("n'écrit pas si la copie de secours échoue", () => {
    const abime = "{abîmé";
    const pages = { [CLE_DU_JOURNAL]: abime };
    const stockage = {
      getItem: (cle) => pages[cle] ?? null,
      setItem: (cle, valeur) => { if (cle.includes(":abime:")) throw new Error("plein"); pages[cle] = valeur; },
    };
    const a = fait("a", LUNDI, ETAPE_TRAVERSEE, "air1");
    expect(ecrireLeJournal(stockage, [a], LUNDI)).toEqual({ faits: [a], ecrit: false });
    expect(pages[CLE_DU_JOURNAL]).toBe(abime);
  });

  it("rend la liste et « ecrit: false » si le stockage refuse ou n'existe pas", () => {
    const a = fait("a", LUNDI, ETAPE_TRAVERSEE, "air1");
    const plein = { getItem: () => null, setItem: () => { throw new Error("plein"); } };
    expect(ecrireLeJournal(plein, [a], LUNDI)).toEqual({ faits: [a], ecrit: false });
    expect(ecrireLeJournal(null, [a], LUNDI)).toEqual({ faits: [a], ecrit: false });
  });
});

describe("l'appareil et le joueur", () => {
  it("tire l'identifiant de l'appareil une fois, puis le relit", () => {
    const stockage = fauxStockage();
    const tirer = compteur("appareil-");
    expect(identifiantDeLAppareil(stockage, tirer)).toBe("appareil-1");
    expect(identifiantDeLAppareil(stockage, tirer)).toBe("appareil-1");
    expect(stockage.pages[CLE_DE_L_APPAREIL]).toBe("appareil-1");
  });

  it("en tire un nouveau si celui du stockage est abîmé, et un pour la visite si le stockage est fermé", () => {
    const stockage = fauxStockage({ [CLE_DE_L_APPAREIL]: "pas un identifiant !" });
    expect(identifiantDeLAppareil(stockage, compteur("neuf-"))).toBe("neuf-1");
    expect(stockage.pages[CLE_DE_L_APPAREIL]).toBe("neuf-1");
    const ferme = { getItem: () => { throw new Error("interdit"); }, setItem: () => { throw new Error("interdit"); } };
    expect(identifiantDeLAppareil(ferme, compteur("visite-"))).toBe("visite-1");
    expect(identifiantDeLAppareil(null, compteur("visite-"))).toBe("visite-1");
  });

  it("ne connaît pas le joueur tant que l'appareil n'est pas rattaché", () => {
    expect(lireLeJoueur(fauxStockage())).toBeNull();
    expect(lireLeJoueur(null)).toBeNull();
    expect(lireLeJoueur(fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }))).toBe("lelio");
    expect(lireLeJoueur(fauxStockage({ [CLE_DU_JOUEUR]: "un nom avec des espaces" }))).toBeNull();
  });

  it("écrit le joueur et l'appareil dans chaque fait", () => {
    expect(nouveauFait(ETAPE_TRAVERSEE, "parts1", contexte(LUNDI, compteur(), "lelio"))).toEqual(
      { id: "f1", quand: LUNDI, qui: "lelio", appareil: "appareil-1", fait: ETAPE_TRAVERSEE, sur: "parts1" },
    );
    expect(nouveauFait(ETAPE_TRAVERSEE, "parts1", contexte(LUNDI)).qui).toBeNull();
  });
});

describe("l'instant d'un fait nouveau", () => {
  const a = fait("a", LUNDI, ETAPE_TRAVERSEE, "air1");

  it("est l'heure de l'appareil, quand elle suit le dernier fait", () => {
    expect(instantDUnNouveauFait([], new Date(LUNDI))).toBe(LUNDI);
    expect(instantDUnNouveauFait([a], new Date(MARDI))).toBe(MARDI);
  });

  it("suit toujours le dernier fait, même dans la même milliseconde", () => {
    expect(instantDUnNouveauFait([a], new Date(LUNDI))).toBe("2026-12-07T16:00:00.001Z");
  });

  it("suit toujours le dernier fait, même si l'horloge a été remise en arrière", () => {
    const b = fait("b", MARDI, ETAPE_TRAVERSEE, "ep1");
    expect(instantDUnNouveauFait([a, b], new Date(LUNDI))).toBe("2026-12-08T16:00:00.001Z");
  });

  it("un « Tout effacer » tapé dans la même milliseconde qu'une traversée l'efface bien", () => {
    // Avec des identifiants au hasard, l'ordre à la même milliseconde serait un coup de dés.
    for (let essai = 0; essai < 50; essai += 1) {
      const faits = faitsDUneTraversee([], "air1", { quand: LUNDI, qui: null, appareil: "appareil-1" });
      const quand = instantDUnNouveauFait(faits, new Date(LUNDI));
      const efface = reunir(faits, faitsDUnEffacement({ quand, qui: null, appareil: "appareil-1" }));
      expect(etapesTraversees(efface)).toEqual([]);
    }
  });
});

describe("traverser une étape", () => {
  it("note le fait la première fois", () => {
    const ajout = faitsDUneTraversee([], "air1", contexte(LUNDI));
    expect(ajout).toEqual([{ id: "f1", quand: LUNDI, qui: null, appareil: "appareil-1", fait: ETAPE_TRAVERSEE, sur: "air1" }]);
    expect(etapesTraversees(ajout)).toEqual(["air1"]);
  });

  it("ne le note pas deux fois le même jour : un écran qui se redessine n'est pas une traversée", () => {
    const faits = faitsDUneTraversee([], "air1", contexte(LUNDI));
    expect(faitsDUneTraversee(faits, "air1", contexte(LUNDI_SOIR))).toEqual([]);
  });

  it("le note de nouveau un autre jour : rejouer une étape est une révision", () => {
    const tirer = compteur();
    let faits = faitsDUneTraversee([], "air1", contexte(LUNDI, tirer));
    faits = reunir(faits, faitsDUneTraversee(faits, "air1", contexte(MARDI, tirer)));
    expect(faits.map((f) => f.quand)).toEqual([LUNDI, MARDI]);
    expect(etapesTraversees(faits)).toEqual(["air1"]);   // la carte, elle, ne la compte qu'une fois
  });

  it("compte par joueur : l'étape qu'un autre a traversée aujourd'hui reste à noter pour soi", () => {
    const tirer = compteur();
    const faits = faitsDUneTraversee([], "air1", contexte(LUNDI, tirer, "lelio"));
    const pourSaul = faitsDUneTraversee(faits, "air1", contexte(LUNDI_SOIR, tirer, "saul"));
    expect(pourSaul.map((f) => f.qui)).toEqual(["saul"]);
    // Et celui qui jouait sans nom ce matin, connecté ce soir, a son fait à son nom.
    const sansNom = faitsDUneTraversee([], "air1", contexte(LUNDI, tirer));
    expect(faitsDUneTraversee(sansNom, "air1", contexte(LUNDI_SOIR, tirer, "lelio"))).toHaveLength(1);
    // Le même joueur, le même jour : toujours une seule fois.
    expect(faitsDUneTraversee(reunir(faits, pourSaul), "air1", contexte(LUNDI_SOIR, tirer, "saul"))).toEqual([]);
  });

  it("note chaque étape pour elle-même", () => {
    const tirer = compteur();
    let faits = faitsDUneTraversee([], "air1", contexte(LUNDI, tirer));
    faits = reunir(faits, faitsDUneTraversee(faits, "ep1", contexte(LUNDI_SOIR, tirer)));
    expect(etapesTraversees(faits)).toEqual(["air1", "ep1"]);
  });
});

describe("gagner une carte", () => {
  it("la note une fois, quel que soit le jour", () => {
    const tirer = compteur();
    const faits = faitsDUneCarteGagnee([], "mol-h2o", contexte(LUNDI, tirer));
    expect(faits).toHaveLength(1);
    expect(cartesGagnees(faits)).toEqual(["mol-h2o"]);
    expect(faitsDUneCarteGagnee(faits, "mol-h2o", contexte(MARDI, tirer))).toEqual([]);
    expect(etapesTraversees(faits)).toEqual([]);   // une carte n'est pas une étape
  });
});

describe("tout effacer", () => {
  const tirer = compteur();
  let faits = faitsDUneTraversee([], "air1", contexte(LUNDI, tirer));
  faits = reunir(faits, faitsDUneCarteGagnee(faits, "mol-h2", contexte(LUNDI, tirer)));
  const efface = reunir(faits, faitsDUnEffacement(contexte(LUNDI_SOIR, tirer)));

  it("rend la carte grise sans rien enlever du journal", () => {
    expect(efface).toHaveLength(3);
    expect(efface[2]).toMatchObject({ fait: PARCOURS_EFFACE, sur: null, quand: LUNDI_SOIR });
    expect(depuisLeDernierEffacement(efface)).toEqual([]);
    expect(etapesTraversees(efface)).toEqual([]);
    expect(cartesGagnees(efface)).toEqual([]);
    // Ce qui précède est toujours là, pour qui relit le journal.
    expect(efface.filter((f) => f.fait === ETAPE_TRAVERSEE)).toHaveLength(1);
  });

  it("laisse retraverser l'étape le jour même : c'est un nouveau départ", () => {
    const ajout = faitsDUneTraversee(efface, "air1", contexte(LUNDI_SOIR.replace("19:30", "19:45"), tirer));
    expect(ajout).toHaveLength(1);
    expect(etapesTraversees(reunir(efface, ajout))).toEqual(["air1"]);
  });

  it("sans effacement, tout le journal compte", () => {
    expect(depuisLeDernierEffacement(faits)).toEqual(faits);
    expect(depuisLeDernierEffacement([])).toEqual([]);
  });
});

describe("la reprise de l'ancienne mémoire", () => {
  const ancien = { etapes: ["ep1", "v2", "air1"], cartes: ["mol-h2", "mol-h2o"] };

  it("fait entrer au journal les étapes et les cartes d'avant, marquées « reprise »", () => {
    const ajout = faitsDeLaReprise([], ancien, contexte(LUNDI));
    expect(ajout).toHaveLength(5);
    for (const f of ajout) {
      expect(estUnFait(f)).toBe(true);
      expect(f.reprise).toBe(true);
      expect(f.quand).toBe(LUNDI);
    }
    expect(etapesTraversees(ajout).sort()).toEqual(["air1", "ep1", "v2"]);
    expect(cartesGagnees(ajout).sort()).toEqual(["mol-h2", "mol-h2o"]);
    expect(new Set(ajout.map((f) => f.id)).size).toBe(5);
  });

  it("ne reprend rien la deuxième fois", () => {
    const journal = faitsDeLaReprise([], ancien, contexte(LUNDI));
    expect(faitsDeLaReprise(journal, ancien, contexte(MARDI))).toEqual([]);
  });

  it("ne reprend que ce que le journal ne sait pas déjà", () => {
    const tirer = compteur();
    const journal = faitsDUneTraversee([], "ep1", contexte(LUNDI, tirer));
    const ajout = faitsDeLaReprise(journal, ancien, contexte(MARDI, tirer));
    expect(ajout.map((f) => f.sur).sort()).toEqual(["air1", "mol-h2", "mol-h2o", "v2"]);
    expect(journal[0].reprise).toBeUndefined();   // un fait vécu n'est pas une reprise
  });

  it("ne note rien quand l'ancienne mémoire est vide, ni deux fois une étape écrite en double", () => {
    expect(faitsDeLaReprise([], { etapes: [], cartes: [] }, contexte(LUNDI))).toEqual([]);
    expect(faitsDeLaReprise([], { etapes: ["ep1", "ep1"], cartes: [] }, contexte(LUNDI))).toHaveLength(1);
  });
});

describe("recevoir des faits venus d'ailleurs", () => {
  const ici = [fait("a", LUNDI, ETAPE_TRAVERSEE, "ep1")];

  it("garde ceux que l'appareil n'a pas", () => {
    const b = fait("b", MARDI, ETAPE_TRAVERSEE, "ep2", { qui: "lelio", appareil: "appareil-2" });
    expect(faitsARecevoir(ici, [b])).toEqual([b]);
  });

  it("laisse ceux qu'il a déjà, même réécrits autrement", () => {
    expect(faitsARecevoir(ici, [{ ...ici[0], qui: "lelio" }])).toEqual([]);
  });

  it("écarte ce qui n'est pas un fait, et ne garde qu'une fois un fait reçu en double", () => {
    const b = fait("b", MARDI, CARTE_GAGNEE, "mol-h2");
    const recus = [null, "texte", { id: "x" }, { ...b, quand: "hier" }, b, b];
    expect(faitsARecevoir(ici, recus)).toEqual([b]);
  });

  it("rend une liste vide pour autre chose qu'une liste", () => {
    expect(faitsARecevoir(ici, null)).toEqual([]);
    expect(faitsARecevoir(ici, { faits: [] })).toEqual([]);
  });
});

describe("une série de l'Olympiade (14 décembre 2026)", () => {
  it("fabrique un fait bien formé qui porte le domaine et le score, à chaque série", () => {
    const contexte = { quand: "2026-12-14T10:00:00.000Z", qui: "come", appareil: "appareil-1", tirer: () => "fait-1" };
    const faits = faitsDUneSerie([], "vecteurs", 7, 10, contexte);
    expect(faits).toHaveLength(1);
    expect(faits[0]).toMatchObject({ fait: SERIE_OLYMPIADE, sur: "vecteurs:7/10", qui: "come", quand: contexte.quand });
    expect(estUnFait(faits[0])).toBe(true);
    expect(faitsDUneSerie(faits, "vecteurs", 7, 10, { ...contexte, tirer: () => "fait-2" })).toHaveLength(1);
  });
});

describe("la clé du propriétaire, commune au jeu et à la page des exercices (route A, H3)", () => {
  it("commun/appareil.js lit la même clé que celle où le jeu écrit le joueur", () => {
    expect(CLE_DU_PROPRIETAIRE).toBe(CLE_DU_JOUEUR);
  });
});

describe("une étape en construction touchée sur la carte (19 décembre 2026, V2-F)", () => {
  it("écrit un fait bien formé, de la sorte « etape-en-construction »", () => {
    const [nouveau] = faitsDUneEtapeEnConstruction([], "air5", contexte(LUNDI));
    expect(nouveau).toMatchObject({ fait: ETAPE_EN_CONSTRUCTION, sur: "air5", quand: LUNDI });
    expect(ETAPE_EN_CONSTRUCTION).toBe("etape-en-construction");
    expect(estUnFait(nouveau)).toBe(true);
  });

  it("un fait au plus par étape, par jour et par joueur", () => {
    const deja = [fait("a", LUNDI, ETAPE_EN_CONSTRUCTION, "air5")];
    expect(faitsDUneEtapeEnConstruction(deja, "air5", contexte(LUNDI_SOIR))).toEqual([]);
    // Le lendemain, une autre étape, ou un autre enfant : un fait de plus.
    expect(faitsDUneEtapeEnConstruction(deja, "air5", contexte(MARDI))).toHaveLength(1);
    expect(faitsDUneEtapeEnConstruction(deja, "air6", contexte(LUNDI_SOIR))).toHaveLength(1);
    expect(faitsDUneEtapeEnConstruction(deja, "air5", contexte(LUNDI_SOIR, compteur(), "lelio"))).toHaveLength(1);
  });

  it("n'écrit rien sans nom d'étape", () => {
    expect(faitsDUneEtapeEnConstruction([], "", contexte(LUNDI))).toEqual([]);
    expect(faitsDUneEtapeEnConstruction([], null, contexte(LUNDI))).toEqual([]);
  });

  it("après « Tout effacer », le même jour, la même étape se note à nouveau", () => {
    const deja = [fait("a", LUNDI, ETAPE_EN_CONSTRUCTION, "air5"), fait("b", LUNDI, PARCOURS_EFFACE, null)];
    expect(faitsDUneEtapeEnConstruction(deja, "air5", contexte(LUNDI_SOIR))).toHaveLength(1);
  });
});

describe("la carte d'une notion, lue (26 décembre 2026, V3)", () => {
  it("écrit un fait bien formé, de la sorte « carte-lue », sur la clé de la notion", () => {
    const [nouveau] = faitsDUneCarteLue([], "produit-cartesien", contexte(LUNDI));
    expect(nouveau).toMatchObject({ fait: "carte-lue", sur: "produit-cartesien", quand: LUNDI });
    expect(estUnFait(nouveau)).toBe(true);
    expect(estUnFait({ ...nouveau, sur: null })).toBe(false);
  });

  it("un seul fait par notion et par joueur, même des jours après", () => {
    const deja = [fait("a", LUNDI, CARTE_LUE, "barycentre")];
    expect(faitsDUneCarteLue(deja, "barycentre", contexte(MARDI))).toEqual([]);
    expect(faitsDUneCarteLue(deja, "grandissement", contexte(MARDI))).toHaveLength(1);
    expect(faitsDUneCarteLue(deja, "barycentre", contexte(MARDI, compteur(), "lelio"))).toHaveLength(1);
    expect(faitsDUneCarteLue([], null, contexte(LUNDI))).toEqual([]);
  });

  it("« Tout effacer » efface les cartes lues, qui peuvent se relire", () => {
    const faits = [fait("a", LUNDI, CARTE_LUE, "barycentre")];
    expect(cartesLues(faits)).toEqual(["barycentre"]);
    const effaces = [...faits, fait("b", LUNDI_SOIR, PARCOURS_EFFACE, null)];
    expect(cartesLues(effaces)).toEqual([]);
    expect(faitsDUneCarteLue(effaces, "barycentre", contexte(MARDI))).toHaveLength(1);
  });

  it("elle ne compte ni comme une étape traversée, ni comme une carte gagnée", () => {
    const faits = [fait("a", LUNDI, CARTE_LUE, "barycentre")];
    expect([etapesTraversees(faits), cartesGagnees(faits)]).toEqual([[], []]);
  });
});
