// Les cartes de notion (26 décembre 2026, V3) : les données, le droit de voir, les trois états d'une brique,
// le jour où l'étape arrive, l'album, « À lire », et la révision qui ne les prend jamais.
// Le 31 décembre 2026, tout le lycée : 23 lots, tous validés par Jérôme, et un dessin par carte ou presque.
// ON COMPTE PAR LOT, jamais sur le total : d'autres lots suivront (le collège, l'après-bac).
import { describe, it, expect } from "vitest";
import katex from "katex";
import { CARTES_DE_NOTION } from "./cartes-de-notion.js";
import { DESSINS_DE_NOTION, DEGRADES } from "./dessins-de-notion.js";
import { LOTS_DES_CARTES_DE_NOTION, cartesDeNotionDesSources, cartesDeNotionDuLot, dessinsDeNotionDesSources, fabriquerUneCarteDeNotion } from "../../outils/ocean/fabriquer.mjs";
import { dessinAutonome, defautsDUnDessin, degradesParNom, identifiantsAppeles, identifiantsPortes } from "./dessin-de-notion.js";
import { readFileSync, readdirSync } from "node:fs";
import {
  SANS_LECTURE, carteDeLaNotionALire, cartesDeNotionVisibles, defautsDesCartesDeNotion, enBrique, estVisible, etatDUneNotion, voitLesCartesEnRelecture,
} from "./carte-de-notion.js";
import { briqueDeLaCarte, briqueDeLaNotion, rangeesDeLIle, voisine } from "./brique.js";
import { ILE, cartesDeLIle, cartesGagnees } from "./ocean.js";
import { NOTIONS } from "../notions/notions.js";
import { monAlbum, aLire, plusLoinQueMaClasse } from "../album/album.js";
import { CLASSES } from "../seance/aujourdhui.js";
import { cartesDuJour } from "../revision/boite.js";
import { cartesLues } from "../lib/journal.js";

const formuleRefusee = (latex) => {
  try { katex.renderToString(latex, { displayMode: true, throwOnError: true, strict: false }); return null; } catch (erreur) { return erreur.message; }
};
const REGLES = {
  notionExiste: (cle) => cle in NOTIONS,
  aUneCarteDEtape: (cle) => briqueDeLaNotion(cle)?.sorte === "carte",
  ileExiste: (cle) => cle in ILE,
  formuleRefusee,
};
const PARENT = { lues: [], enRelecture: true };
// Une carte que Jérôme n'aurait pas encore relue. Aucune n'est dans ce cas aujourd'hui : elle est fictive,
// pour que la règle « en relecture » reste essayée le jour où un lot arrive sans être validé.
const EN_RELECTURE = { notion: "notion-fictive", ileProposee: "robot", titre: "Fictive", competence: "c", regle: "r", resume: "s", adresse: "a", formule: null, illustration: null, pastille: null, validee: false };
const cartesDe = (...lots) => lots.flatMap(cartesDeNotionDuLot).map((c) => c.notion);
const SECONDE = cartesDe("seconde-2026");
const PREMIERE = cartesDe(...LOTS_DES_CARTES_DE_NOTION.filter((lot) => lot.startsWith("premiere-")));
const TERMINALE = cartesDe(...LOTS_DES_CARTES_DE_NOTION.filter((lot) => lot.startsWith("terminale-") || lot.startsWith("maths-expertes-")));
const ayantLu = (...lues) => ({ lues, enRelecture: true });

describe("les cartes, lot par lot", () => {
  // Le lot, ses cartes, celles que Jérôme a validées, ses pastilles écrites, ses pastilles vérifiées
  // (TRANCHE-CARTES-DE-NOTION-COMPLETE.md § 2, 31 décembre 2026).
  const LOTS = [
    ["seconde-2026", 26, 26, 7, 4],
    ["premiere-maths-1", 19, 19, 6, 6], ["premiere-maths-2", 12, 12, 5, 5],
    ["premiere-physique-1", 16, 16, 6, 6], ["premiere-physique-2", 16, 16, 6, 6], ["premiere-chimie-1", 15, 15, 3, 3],
    ["premiere-metiers-1", 14, 14, 5, 5], ["premiere-metiers-2", 12, 12, 5, 5], ["premiere-metiers-3", 8, 8, 6, 6], ["premiere-metiers-4", 15, 15, 8, 8],
    ["terminale-maths-1", 14, 14, 7, 7], ["terminale-maths-2", 19, 19, 5, 5], ["terminale-maths-3", 14, 14, 7, 7], ["maths-expertes-1", 6, 6, 5, 5],
    ["terminale-physique-1", 14, 14, 7, 7], ["terminale-physique-2", 17, 17, 9, 9], ["terminale-physique-3", 17, 17, 9, 9],
    ["terminale-physique-4", 11, 11, 10, 10], ["terminale-physique-5", 9, 9, 9, 9], ["terminale-physique-6", 12, 12, 12, 12],
    ["terminale-chimie-1", 12, 12, 11, 11], ["terminale-chimie-2", 12, 12, 12, 12], ["terminale-chimie-3", 12, 12, 12, 12],
  ];

  it("les lots sont déclarés dans l'ordre du brief, et chacun a ses deux fichiers", () => {
    expect(LOTS_DES_CARTES_DE_NOTION).toEqual(LOTS.map(([lot]) => lot));
    const sources = readdirSync(new URL("../../outils/ocean/sources/", import.meta.url)).filter((f) => /^(cartes|dessins)-de-notion-/.test(f)).sort();
    expect(sources).toEqual(LOTS.flatMap(([lot]) => [`cartes-de-notion-${lot}.json`, `dessins-de-notion-${lot}.json`]).sort());
  });

  it.each(LOTS)("%s : %i cartes, %i validées, %i pastilles écrites, %i vérifiées", (lot, cartes, validees, ecrites, verifiees) => {
    const duLot = cartesDeNotionDuLot(lot);
    expect(duLot).toHaveLength(cartes);
    expect(duLot.filter((c) => c.validee === true)).toHaveLength(validees);
    const avecPastille = duLot.filter((c) => c.pastille);
    expect([avecPastille.length, avecPastille.filter((c) => c.pastille.verifiee === true).length]).toEqual([ecrites, verifiees]);
  });

  it("le jeu reçoit toutes les cartes des lots, dans l'ordre, sans défaut", () => {
    expect(CARTES_DE_NOTION.map((c) => c.notion)).toEqual(cartesDeNotionDesSources().map((c) => c.notion));
    expect(new Set(CARTES_DE_NOTION.map((c) => c.notion)).size).toBe(CARTES_DE_NOTION.length);
    expect(defautsDesCartesDeNotion(CARTES_DE_NOTION, REGLES)).toEqual([]);
    // Toutes sont des notions du lycée qui n'ont pas d'étape.
    for (const carte of CARTES_DE_NOTION) expect([NOTIONS[carte.notion].talon, ["2de", "1re", "Tle", "TleX"].includes(NOTIONS[carte.notion].cycle)], carte.notion).toEqual([true, true]);
  });

  it("le lot de seconde : 26 notions de seconde, 23 de maths et 3 de physique-chimie", () => {
    expect(SECONDE.every((cle) => NOTIONS[cle].cycle === "2de")).toBe(true);
    expect(SECONDE.filter((cle) => NOTIONS[cle].discipline === "maths")).toHaveLength(23);
  });

  it("le cycle de la notion dit la classe du lot : première, terminale (et maths expertes)", () => {
    expect(PREMIERE.every((cle) => NOTIONS[cle].cycle === "1re")).toBe(true);
    expect(TERMINALE.every((cle) => ["Tle", "TleX"].includes(NOTIONS[cle].cycle))).toBe(true);
    expect(cartesDe("maths-expertes-1").every((cle) => NOTIONS[cle].cycle === "TleX")).toBe(true);
  });

  it("la forme d'une carte : ses onze clés, « validee » en booléen, ni étape ni numéro", () => {
    for (const carte of CARTES_DE_NOTION) {
      expect(Object.keys(carte), carte.notion).toEqual(["notion", "ileProposee", "titre", "competence", "regle", "resume", "adresse", "formule", "illustration", "pastille", "validee"]);
      expect(typeof carte.validee, carte.notion).toBe("boolean");
    }
    // La fabrique ne valide rien d'elle-même : seul « true » dans la source fait une carte validée.
    expect(fabriquerUneCarteDeNotion({ ...EN_RELECTURE, validee: "oui" }).validee).toBe(false);
    expect(fabriquerUneCarteDeNotion({ ...EN_RELECTURE, validee: undefined }).validee).toBe(false);
  });

  it("une pastille qui n'est pas vérifiée n'entre pas dans le jeu", () => {
    const ecrites = cartesDeNotionDesSources().filter((c) => c.pastille);
    const dansLeJeu = CARTES_DE_NOTION.filter((c) => c.pastille !== null).map((c) => c.notion);
    expect(dansLeJeu).toEqual(ecrites.filter((c) => c.pastille.verifiee === true).map((c) => c.notion));
    expect(dansLeJeu.length).toBeLessThan(ecrites.length);   // la seconde en garde trois hors du jeu
    expect(fabriquerUneCarteDeNotion({ ...ecrites[0], pastille: { texte: "x", source: "de mémoire", verifiee: false } }).pastille).toBe(null);
  });

  it("chaque faute est refusée", () => {
    const [bonne] = CARTES_DE_NOTION;
    const defauts = (...cartes) => defautsDesCartesDeNotion(cartes, REGLES).join("\n");
    expect(defauts(bonne)).toBe("");
    expect(defauts({ ...bonne, notion: "inconnue-au-bataillon" })).toContain("n'existe pas");
    expect(defauts(bonne, bonne)).toContain("deux cartes pour la même notion");
    expect(defauts({ ...bonne, notion: "image-antecedent" })).toContain("a déjà la carte d'une étape");
    expect(defauts({ ...bonne, titre: "x".repeat(33) })).toContain("plus de 32 signes");
    expect(defauts({ ...bonne, titre: "x".repeat(32) })).toBe("");
    expect(defauts({ ...bonne, formule: "\\frac{1}{" })).toContain("KaTeX refuse");
    expect(defauts({ ...bonne, ileProposee: "atlantide" })).toContain("atlantide");
    expect(defauts({ ...bonne, etape: "robot14" })).toContain("n'a pas de « etape »");
  });

  it("une brique s'en déduit : lycée, seconde, sa nature et ce qu'elle réclame", () => {
    const brique = briqueDeLaCarte(carteDeLaNotionALire("produit-cartesien", PARENT));
    expect(brique).toMatchObject({ niveau: "Lycée · seconde", etoiles: 3 });
    expect(brique.notion.cle).toBe("produit-cartesien");
    expect(brique.nature).not.toBe(null);
    expect(brique.reclame.length).toBeGreaterThan(0);
  });
});

describe("les dessins", () => {
  const connus = Object.keys(degradesParNom(DEGRADES));

  it("la carte nomme son dessin : « illustration » vaut null, ou une clé qui a son dessin ; aucun dessin sans carte", () => {
    for (const carte of CARTES_DE_NOTION) {
      if (carte.illustration === null) continue;
      expect(typeof DESSINS_DE_NOTION[carte.illustration], carte.notion).toBe("string");
    }
    const nommes = new Set(CARTES_DE_NOTION.map((c) => c.illustration).filter((cle) => cle !== null));
    expect(Object.keys(DESSINS_DE_NOTION).filter((cle) => !nommes.has(cle))).toEqual([]);
    expect(Object.keys(DESSINS_DE_NOTION)).toEqual(Object.keys(dessinsDeNotionDesSources()));
    // Une carte n'a pas de dessin, et c'est voulu (brief du 31/12) : son recto garde la formule.
    expect(CARTES_DE_NOTION.find((c) => c.notion === "comparaison-additive-multiplicative").illustration).toBe(null);
  });

  it("aucun dessin ne peut rien exécuter ni aller chercher : ni script, ni adresse, ni image extérieure", () => {
    expect(Object.entries(DESSINS_DE_NOTION).flatMap(([cle, dessin]) => defautsDUnDessin(cle, dessin, connus))).toEqual([]);
    const defauts = (dessin) => defautsDUnDessin("x", dessin, connus).join("\n");
    expect(defauts('<rect width="320" height="200" fill="url(#p-papier)"/>')).toBe("");
    expect(defauts('<script>alert(1)</script>')).toContain("balise interdite");
    expect(defauts('<image href="https://exemple.fr/a.png"/>')).toContain("balise interdite");
    expect(defauts('<a href="#x"><rect/></a>')).toContain("adresse");
    expect(defauts('<rect onclick="x()"/>')).toContain("gestionnaire");
    expect(defauts('<rect style="fill:url(https://exemple.fr/a.svg#g)"/>')).toContain("extérieure");
    expect(defauts('<rect fill="url(#inconnu)"/>')).toContain("« inconnu » est inconnu");
    expect(defauts('<g><rect/>')).toContain("balises ouvertes");
    expect(defauts('<svg viewBox="0 0 1 1"></svg>')).toContain("<svg> est de trop");
    expect(defauts("")).toContain("pas de dessin");
  });

  it("les textes ne portent aucun dessin, et rien ne charge les dessins avec les textes", () => {
    expect(JSON.stringify(CARTES_DE_NOTION)).not.toMatch(/<path|<rect|<svg/);
    // Un seul fichier du jeu a le droit de nommer dessins-de-notion.js, et il le demande (import(…)), jamais d'office.
    const fichiers = (dossier) => readdirSync(dossier, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? fichiers(new URL(e.name + "/", dossier)) : [new URL(e.name, dossier)]);
    const quiLeNomme = fichiers(new URL("../", import.meta.url))
      .filter((f) => /\.(js|svelte)$/.test(f.pathname) && !/\.test\.js$/.test(f.pathname) && !f.pathname.endsWith("/ocean/dessins-de-notion.js"))
      .filter((f) => /["'][^"']*\/dessins-de-notion\.js["']/.test(readFileSync(f, "utf8")))
      .map((f) => f.pathname.split("/src/")[1]);
    expect(quiLeNomme).toEqual(["ocean/dessins-de-notion.svelte.js"]);
    const chargeur = readFileSync(new URL("./dessins-de-notion.svelte.js", import.meta.url), "utf8");
    expect(chargeur).toMatch(/import\("\.\/dessins-de-notion\.js"\)/);
    expect(chargeur).not.toMatch(/^import .*dessins-de-notion\.js/m);
  });

  it("un dessin posé ne dépend de rien d'autre sur la page : ses identifiants sont à lui, ses dégradés aussi", () => {
    for (const [cle, contenu] of Object.entries(DESSINS_DE_NOTION)) {
      const pose = dessinAutonome(contenu, DEGRADES, "b1");
      expect(pose.startsWith('<svg viewBox="0 0 320 200">') && pose.endsWith("</svg>"), cle).toBe(true);
      const portes = identifiantsPortes(pose);
      expect(portes.every((id) => id.startsWith("b1-")), cle).toBe(true);
      expect(new Set(portes).size, cle).toBe(portes.length);
      // Tout ce que le dessin appelle est dans le dessin.
      for (const id of identifiantsAppeles(pose)) expect(portes, `${cle} appelle ${id}`).toContain(id);
    }
  });

  it("deux poses du même dessin ne partagent aucun identifiant", () => {
    // Les trois dessins qui portent les leurs : un dégradé chacun, et des clipPath.
    for (const cle of ["detendeur", "temperature-de-couleur", "synthese-soustractive"]) {
      expect(identifiantsPortes(DESSINS_DE_NOTION[cle]).length, cle).toBeGreaterThan(0);
      const a = identifiantsPortes(dessinAutonome(DESSINS_DE_NOTION[cle], DEGRADES, "b1"));
      const b = identifiantsPortes(dessinAutonome(DESSINS_DE_NOTION[cle], DEGRADES, "b2"));
      expect(a.filter((id) => b.includes(id)), cle).toEqual([]);
    }
    expect(dessinAutonome(DESSINS_DE_NOTION["detendeur"], DEGRADES, "b1")).toContain('id="b1-detente-g"');
    expect(dessinAutonome(DESSINS_DE_NOTION["detendeur"], DEGRADES, "b1")).toContain("url(#b1-detente-g)");
    expect(dessinAutonome(DESSINS_DE_NOTION["synthese-soustractive"], DEGRADES, "b1")).toContain('clip-path="url(#b1-sous-c)"');
    // Il n'emporte que les dégradés dont il se sert.
    const simple = dessinAutonome('<rect fill="url(#p-papier)"/>', DEGRADES, "b1");
    expect(identifiantsPortes(simple)).toEqual(["b1-p-papier"]);
  });

  it("les boutons et les attributs « data-… » sont gardés pour la tranche des dessins qui se jouent", () => {
    const avecBoutons = Object.entries(DESSINS_DE_NOTION).filter(([, d]) => d.includes("data-choix="));
    expect(avecBoutons.length).toBeGreaterThan(0);
    for (const [cle, contenu] of avecBoutons) {
      const compter = (texte) => (texte.match(/\sdata-[a-z-]+=/g) ?? []).length;
      expect(compter(dessinAutonome(contenu, DEGRADES, "b1")), cle).toBe(compter(contenu));
    }
    // C'est la feuille de style de la brique qui les cache, tant qu'ils ne répondent pas.
    expect(readFileSync(new URL("../composants/Brique.svelte", import.meta.url), "utf8")).toMatch(/\.dessin-de-notion :global\(\[data-choix\]\) \{ display: none; \}/);
  });

  it("les animations restent, sauf si l'appareil en demande moins", () => {
    const animes = Object.entries(DESSINS_DE_NOTION).filter(([, d]) => d.includes("<animate"));
    expect(animes.map(([cle]) => cle).sort()).toEqual(["compresseur-et-condenseur", "detendeur", "evaporateur"]);
    for (const [cle, contenu] of animes) {
      expect(dessinAutonome(contenu, DEGRADES, "b1"), cle).toContain("<animate");
      const arrete = dessinAutonome(contenu, DEGRADES, "b1", { sansAnimation: true });
      expect(arrete, cle).not.toContain("<animate");
      expect(defautsDUnDessin(cle, arrete.replace(/^<svg[^>]*>|<\/svg>$/g, ""), [])).toEqual([]);   // il reste un dessin entier
    }
  });
});

describe("qui voit quoi", () => {
  it("un enfant voit les cartes validées, donc toutes ; une carte en relecture, seuls le parent et l'enfant à qui on l'a ouverte", () => {
    expect(cartesDeNotionVisibles()).toHaveLength(CARTES_DE_NOTION.filter((c) => c.validee).length);
    expect(cartesDeNotionVisibles()).toHaveLength(CARTES_DE_NOTION.length);
    expect(cartesDeNotionVisibles(PARENT)).toHaveLength(CARTES_DE_NOTION.length);
    expect(estVisible({ validee: true })).toBe(true);
    expect(estVisible(EN_RELECTURE)).toBe(false);
    expect(estVisible(EN_RELECTURE, PARENT)).toBe(true);
    expect(estVisible({ validee: false })).toBe(false);
    expect(estVisible(undefined, PARENT)).toBe(false);
  });

  it("le droit : le rôle, le réglage, l'aperçu", () => {
    const droit = (contexte) => voitLesCartesEnRelecture({ present: true, reglages: {}, ...contexte });
    expect(droit({ role: "eleve" })).toBe(false);
    expect(droit({ role: "eleve", reglages: { montrerEnPreparation: true } })).toBe(true);
    expect(droit({ role: "parent" })).toBe(true);
    expect(droit({ role: null })).toBe(false);                      // on ne sait pas encore qui joue
    expect(droit({ role: "parent", apercu: true })).toBe(false);    // l'aperçu montre l'écran de l'enfant
    expect(droit({ role: "parent", apercu: true, reglages: { montrerEnPreparation: true } })).toBe(true);
    expect(droit({ present: false })).toBe(true);                   // le jeu ouvert seul
  });
});

describe("les états d'une brique", () => {
  it("silhouette, à lire, lue", () => {
    // Une notion qui n'a ni étape ni carte reste une silhouette ; une carte validée se lit, pour un enfant aussi.
    const sansCarte = Object.values(NOTIONS).find((n) => n.talon && !CARTES_DE_NOTION.some((c) => c.notion === n.cle));
    expect(briqueDeLaNotion(sansCarte.cle).sorte).toBe("talon");
    expect(briqueDeLaNotion(sansCarte.cle, [], PARENT).sorte).toBe("talon");
    expect(briqueDeLaNotion("produit-cartesien")).toMatchObject({ sorte: "notion", etat: "a-lire" });
    expect(briqueDeLaNotion("produit-cartesien", [], { lues: ["produit-cartesien"], enRelecture: false })).toMatchObject({ sorte: "notion", etat: "lue" });
    expect(briqueDeLaNotion("produit-cartesien", [], PARENT)).toMatchObject({ sorte: "notion", etat: "a-lire" });
    expect(briqueDeLaNotion("produit-cartesien", [], ayantLu("produit-cartesien"))).toMatchObject({ sorte: "notion", etat: "lue" });
    expect(voisine("bas", "produit-cartesien", [], PARENT).sorte).toBe("notion");
  });

  it("le jour où l'étape arrive : lue, puis à gagner, puis gagnée (une notion fictive)", () => {
    const cle = "notion-fictive";
    const faits = [{ id: "1", quand: "2026-12-26T10:00:00.000Z", qui: "zoe", appareil: "a", fait: "carte-lue", sur: cle }];
    const lues = cartesLues(faits);
    const carteDeNotion = enBrique({ notion: cle, ileProposee: "robot", titre: "Fictive", validee: true });
    const carteDEtape = { etape: "robot99", ile: "robot", titre: "Fictive" };
    expect(etatDUneNotion({ cle })).toBe("talon");
    expect(etatDUneNotion({ cle, carteDeNotion })).toBe("a-lire");
    expect(etatDUneNotion({ cle, carteDeNotion, lues })).toBe("lue");
    // L'étape est construite, la carte de notion retirée des sources. Le fait « carte-lue » est toujours là.
    expect(etatDUneNotion({ cle, carteDEtape, lues })).toBe("a-gagner");
    expect(etatDUneNotion({ cle, carteDEtape, lues, traversees: ["robot99"] })).toBe("gagnee");
    // Même si on a oublié de la retirer, l'étape l'emporte ; et l'essai des défauts le signale.
    expect(etatDUneNotion({ cle, carteDEtape, carteDeNotion, lues })).toBe("a-gagner");
  });
});

describe("dans l'album", () => {
  const zero = cartesDeLIle("zero");
  const rangee = (lecture) => rangeesDeLIle(zero, ["zero8"], null, lecture).rangees.find((r) => r.briques[0].carte.etape === "zero8");

  it("la silhouette de bout de rangée : à toucher, puis remplacée par la carte grise", () => {
    // Sa carte est validée : la silhouette se touche, pour un enfant comme pour le parent.
    expect(rangee(SANS_LECTURE)).toMatchObject({ talon: { cle: "ensemble-de-definition", aLire: true }, lues: [] });
    expect(rangee(PARENT)).toMatchObject({ talon: { cle: "ensemble-de-definition", aLire: true }, lues: [] });
    const lue = rangee(ayantLu("ensemble-de-definition"));
    expect(lue.talon).toBe(null);
    expect(lue.lues.map((l) => l.cle)).toEqual(["ensemble-de-definition"]);
  });

  it("chaque carte lue est dans l'album, une seule fois, et ne compte pas parmi les gagnées", () => {
    const toutes = ayantLu(...CARTES_DE_NOTION.map((c) => c.notion));
    for (const traverses of [[], ["zero8", "zero9", "sondage10", "tresor11", "robot12", "boite1"]]) {
      const album = monAlbum(traverses, toutes);
      const posees = album.sections.flatMap((s) => [...s.lues, ...s.rangees.flatMap((r) => r.lues)]).map((l) => l.cle);
      expect(posees.slice().sort()).toEqual(toutes.lues.slice().sort());
      expect(album.lues).toBe(CARTES_DE_NOTION.length);
      expect(album.gagnees).toBe(monAlbum(traverses).gagnees);
      expect(album.ilesCommencees).toBe(monAlbum(traverses).ilesCommencees);
    }
  });

  it("une île où l'enfant n'a que lu entre dans l'album, sans compter parmi les îles commencées", () => {
    for (const lecture of [ayantLu("grandissement"), { lues: ["grandissement"], enRelecture: false }]) {
      const album = monAlbum([], lecture);
      expect(album.sections).toHaveLength(1);
      expect(album.sections[0]).toMatchObject({ cle: "rayon", gagnees: 0, rangees: [], grille: [] });
      expect(album.ilesCommencees).toBe(0);
    }
    // Une notion lue dont la carte n'est pas (ou plus) visible n'ouvre aucune section.
    expect(monAlbum([], { lues: ["notion-fictive"], enRelecture: false }).sections).toEqual([]);
  });

  const combien = (iles) => iles.reduce((n, ile) => n + ile.cartes.length, 0);
  const notionsDe = (iles) => iles.flatMap((ile) => ile.cartes.map((c) => c.notion)).sort();

  it("« À lire » : les cartes de la classe, par île, sans celles qu'on a lues", () => {
    // La seconde a ses parcours : les notions qu'ils laissent sans étape. Un enfant les voit, elles sont validées.
    expect(notionsDe(aLire("2nde"))).toEqual(SECONDE.slice().sort());
    expect(combien(aLire("2nde", ayantLu("grandissement", "barycentre")))).toBe(SECONDE.length - 2);
    // La première et la terminale n'ont pas de parcours : le cycle de la notion décide (31 décembre 2026).
    expect(notionsDe(aLire("1re"))).toEqual(PREMIERE.slice().sort());
    expect(notionsDe(aLire("Tle"))).toEqual(TERMINALE.slice().sort());
    // Avant le lycée, rien n'est « de la classe » ; sans classe (un parent), tout ce qu'il peut voir.
    for (const classe of ["CE2", "6e", "4e", "3e"]) expect(combien(aLire(classe)), classe).toBe(0);
    expect(combien(aLire(null, PARENT))).toBe(CARTES_DE_NOTION.length);
  });

  it("la terminale : ses cartes par discipline, maths expertes comprises", () => {
    const parDiscipline = (cycle, discipline) => aLire("Tle").flatMap((ile) => ile.cartes).filter((c) => NOTIONS[c.notion].cycle === cycle && NOTIONS[c.notion].discipline === discipline).length;
    expect([parDiscipline("Tle", "maths"), parDiscipline("TleX", "maths"), parDiscipline("Tle", "physique"), parDiscipline("Tle", "chimie")])
      .toEqual([cartesDe("terminale-maths-1", "terminale-maths-2", "terminale-maths-3").length, cartesDe("maths-expertes-1").length,
        cartesDe(...LOTS_DES_CARTES_DE_NOTION.filter((lot) => lot.startsWith("terminale-physique-"))).length,
        cartesDe(...LOTS_DES_CARTES_DE_NOTION.filter((lot) => lot.startsWith("terminale-chimie-"))).length]);
  });

  it("« Plus loin que ma classe » ne s'ouvre qu'à partir de la 4e (31 décembre 2026)", () => {
    // Le primaire, la 6e et la 5e : rien, donc la partie est cachée. La 5e et la 4e sont dans le même cycle :
    // la règle porte sur la classe.
    for (const classe of ["CP", "CE1", "CE2", "CM1", "CM2", "6e", "5e"]) expect(plusLoinQueMaClasse(classe), classe).toEqual([]);
    expect(plusLoinQueMaClasse("classe inconnue")).toEqual([]);
    expect(plusLoinQueMaClasse("4e")).toHaveLength(3);
    // « À lire » ne change pas : avant le lycée, la classe n'a pas de carte de notion à elle.
    for (const classe of ["CE2", "5e", "4e"]) expect(aLire(classe), classe).toEqual([]);
    // La liste des classes est celle de la séance, dans l'ordre.
    expect(CLASSES.indexOf("5e")).toBeLessThan(CLASSES.indexOf("4e"));
    expect(CLASSES.slice(0, 5)).toEqual(["CP", "CE1", "CE2", "CM1", "CM2"]);
  });

  it("« Plus loin que ma classe » : les classes d'après, par classe puis par île, jamais celles de la classe", () => {
    const classes = (classe, lecture) => plusLoinQueMaClasse(classe, lecture).map((c) => [c.nom, combien(c.iles)]);
    expect(classes("2nde")).toEqual([["Première", PREMIERE.length], ["Terminale", TERMINALE.length]]);
    expect(classes("1re")).toEqual([["Terminale", TERMINALE.length]]);
    expect(classes("Tle")).toEqual([]);
    // En 4e et en 3e, tout le lycée est plus loin.
    for (const classe of ["4e", "3e"]) expect(classes(classe), classe).toEqual([["Seconde", 26], ["Première", 127], ["Terminale", 169]]);
    expect([SECONDE.length, PREMIERE.length, TERMINALE.length]).toEqual([26, 127, 169]);
    expect(classes("2nde")).toEqual([["Première", 127], ["Terminale", 169]]);
    // Sans classe, « À lire » montre déjà tout.
    expect(classes(null, PARENT)).toEqual([]);
    // Une carte n'est jamais aux deux endroits, et une carte lue n'est à aucun.
    for (const classe of ["4e", "2nde", "1re", "Tle"]) {
      const laClasse = notionsDe(aLire(classe));
      const plusLoin = plusLoinQueMaClasse(classe).flatMap((c) => notionsDe(c.iles));
      expect(plusLoin.filter((cle) => laClasse.includes(cle)), classe).toEqual([]);
    }
    expect(classes("2nde", ayantLu(PREMIERE[0]))).toEqual([["Première", PREMIERE.length - 1], ["Terminale", TERMINALE.length]]);
    // Chaque île d'accueil existe, et ses cartes sont rangées sous elle.
    for (const c of plusLoinQueMaClasse("4e")) for (const ile of c.iles) expect(ile.cartes.every((carte) => carte.ileProposee === ile.cle && ile.cle in ILE)).toBe(true);
  });
});

describe("la révision", () => {
  it("une carte lue n'entre jamais dans les cartes du jour, même des mois après", () => {
    const faits = CARTES_DE_NOTION.map((c, i) => ({ id: "f" + i, quand: "2026-12-01T10:00:00.000Z", qui: "zoe", appareil: "a", fait: "carte-lue", sur: c.notion }));
    const plusTard = new Date("2027-06-01T10:00:00.000Z");
    expect(cartesDuJour(faits, cartesGagnees([]), plusTard)).toEqual([]);
    // Même si un écran, par erreur, la donnait pour gagnée : il faut un gain au journal.
    expect(cartesDuJour(faits, CARTES_DE_NOTION.map((c) => c.notion), plusTard)).toEqual([]);
  });
});
