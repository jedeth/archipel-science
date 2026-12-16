// Le dépôt du journal, essayé en vrai : on charge depot.svelte.js comme le jeu le charge,
// devant un faux navigateur et un faux hôte.
//
// Ce que ce test prouve : les branchements. Les règles, elles, sont vérifiées une à une
// dans depot.test.js. Ici on regarde ce que voit le joueur : la question posée, la carte
// qui se remplit de ce qu'il a fait ailleurs, le laboratoire qui s'accorde.
//
// Chaque essai recharge les fichiers de zéro (vi.resetModules) : c'est comme fermer le
// jeu et le rouvrir.
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { CLE_DU_CARNET } from "./progression.js";
import { CARTES_DE_DEPART, lireLaCollection } from "./chimiodex-collection.js";
import {
  CLE_DU_JOUEUR, CLE_DU_JOURNAL, ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE, lireLeJournal,
} from "./journal.js";
import { ENTETE_DU_JOURNAL, DELAI_DU_RESEAU_MS, lireLaPage } from "./depot.js";
import { lireLeRang, ecrireLeRang } from "../episodes/labo/defis.js";

// Un faux stockage : il garde ses pages dans un dictionnaire.
// « refuse » est une fonction que l'essai peut remplacer : elle reçoit une clé, et rend
// true pour que l'écriture de cette page échoue (un stockage plein, ou interdit).
function fauxStockage(pages = {}) {
  const stockage = {
    refuse: () => false,
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => {
      if (stockage.refuse(cle)) throw new Error("QuotaExceededError");
      pages[cle] = String(valeur);
    },
    removeItem: (cle) => { delete pages[cle]; },
    pages,
  };
  return stockage;
}

// Une fausse cible d'événements (le document, ou la fenêtre) : on y écoute, on y parle.
function fausseCible(plus = {}) {
  const ecouteurs = {};
  return {
    ...plus,
    addEventListener: (nom, fonction) => { (ecouteurs[nom] ??= []).push(fonction); },
    removeEventListener: (nom, fonction) => {
      ecouteurs[nom] = (ecouteurs[nom] ?? []).filter((autre) => autre !== fonction);
    },
    dire: (nom, evenement = {}) => { for (const fonction of ecouteurs[nom] ?? []) fonction(evenement); },
    ecoutes: () => Object.values(ecouteurs).flat().length,
  };
}

// Une fausse réponse du réseau.
function reponse(statut, corps) {
  return { status: statut, ok: statut >= 200 && statut < 300, json: async () => corps };
}

/*
  Un faux hôte : un journal par compte, comme l'appli de la famille, en bien plus simple.
    connecte    : qui a ouvert une session, { identifiant, role }, ou null ;
    journaux    : { lelio: [faits…], saul: [faits…] } ;
    appels      : les adresses demandées, dans l'ordre ;
    avantDepot  : une fonction appelée juste avant de traiter un dépôt (pour faire changer
                  le compte au pire moment), ou null ;
    porte       : une fonction qui reçoit l'adresse demandée, ou null. Si elle rend une
                  promesse, l'hôte attend qu'elle soit tenue avant de répondre : l'essai
                  tient ainsi une requête en route aussi longtemps qu'il veut ;
    parTour     : combien de lignes l'hôte rend au plus dans une réponse (500 chez le
                  vrai). Au-delà, il dit « encore », et le jeu fait un tour de plus.
*/
function fauxHote({ connecte = null, journaux = {}, parTour = Infinity, progressions = {} } = {}) {
  const hote = { connecte, journaux, appels: [], avantDepot: null, porte: null, parTour, progressions, depots: [] };
  hote.chercher = async (adresse, options = {}) => {
    hote.appels.push(adresse);
    if (hote.porte !== null) await hote.porte(adresse);
    // La progression de l'appli (« Ma séance », route A, H3) : sans les précautions du vrai.
    if (adresse === "/api/progression" && hote.connecte?.role === "eleve") {
      const qui = hote.connecte.identifiant;
      if ((options.method ?? "GET") === "GET") return reponse(200, hote.progressions[qui] ?? {});
      hote.progressions[qui] = JSON.parse(options.body);
      return reponse(200, { ok: true });
    }
    if (adresse === "/api/journal" && hote.avantDepot !== null) {
      const geste = hote.avantDepot;
      hote.avantDepot = null;
      geste();
    }
    if (hote.connecte === null) return reponse(401, { erreur: "Non connecté." });
    if (adresse === "/api/compte") return reponse(200, { ...hote.connecte });
    if (hote.connecte.role !== "eleve") return reponse(403, { erreur: "Seul un élève dépose son journal." });
    const compte = hote.connecte.identifiant;
    if (options.headers[ENTETE_DU_JOURNAL] !== compte) return reponse(403, { erreur: "autre-compte" });
    const lignes = (hote.journaux[compte] ??= []);
    const { faits, depuis } = JSON.parse(options.body);
    hote.depots.push({ faits: faits.map((f) => f.sur), depuis });
    const connus = new Set(lignes.map((f) => f.id));
    const envoyes = new Set(faits.map((f) => f.id));
    for (const f of faits) if (!connus.has(f.id)) lignes.push({ ...f, qui: compte });
    if (depuis === null) return reponse(200, { curseur: null, faits: [], encore: false, reparti: false, lignes: lignes.length });
    const fin = Math.min(lignes.length, depuis + hote.parTour);
    return reponse(200, {
      curseur: fin,
      faits: lignes.slice(depuis, fin).filter((f) => !envoyes.has(f.id)),
      encore: fin < lignes.length,
      reparti: false,
      lignes: lignes.length,
    });
  };
  return hote;
}

// La fausse fenêtre du dernier jeu ouvert : un deuxième onglet la reprend.
let fenetre = null;

// Ouvre le jeu devant ce stockage et cet hôte. « recherche » est la fin de l'adresse de
// la page : avec « ?retour=/ », le jeu a un hôte ; sans, il est seul.
// « memeFenetre: true » ouvre un DEUXIÈME ONGLET du même navigateur : les fichiers du jeu
// sont rechargés (une mémoire vive neuve), devant le même stockage et le même hôte. Les
// objets rendus par l'appel précédent restent vivants : ce sont ceux du premier onglet.
// Renvoie : les trois objets vivants, et la fausse fenêtre.
async function ouvrirLeJeu(stockage, hote, recherche = "?retour=/", { memeFenetre = false } = {}) {
  vi.resetModules();
  if (!memeFenetre) {
    fenetre = fausseCible({
      localStorage: stockage,
      location: { search: recherche },
      fetch: hote.chercher,
      document: fausseCible({ visibilityState: "visible" }),
    });
    globalThis.window = fenetre;
  }
  const { progression } = await import("./progression.svelte.js");
  const { journal } = await import("./journal.svelte.js");
  const { depot } = await import("./depot.svelte.js");
  return { progression, journal, depot, fenetre };
}

// Un fait noté sur un autre appareil, comme l'hôte le garde.
function ailleurs(id, quand, sorte, sur, qui = "lelio") {
  return { id, quand, qui, appareil: "appareil-2", fait: sorte, sur };
}

const LELIO = { identifiant: "lelio", role: "eleve" };
const SAUL = { identifiant: "saul", role: "eleve" };
const PAPA = { identifiant: "papa", role: "parent" };

describe("le dépôt du journal, branché sur le jeu", () => {
  // Le premier chargement transforme tous les fichiers du jeu : près de quatre secondes, plus de
  // cinq quand toute la suite tourne en même temps. On le fait une fois ici, avec un délai large,
  // pour que le premier essai ne paie pas ce prix sur ses cinq secondes (il échouait parfois,
  // 8 décembre 2026). Les essais rechargent ensuite les fichiers, déjà transformés.
  beforeAll(async () => { await ouvrirLeJeu(fauxStockage(), fauxHote({ connecte: LELIO }), ""); delete globalThis.window; }, 30000);
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-07T16:00:00.000Z")); });
  afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

  it("sans hôte (l'APK, le jeu ouvert seul) : aucun appel au réseau, rien à dire", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const { depot, fenetre } = await ouvrirLeJeu(fauxStockage(), hote, "");
    expect(depot.present).toBe(false);
    await depot.synchroniser();
    await depot.verifierQuiJoue();
    expect(hote.appels).toEqual([]);
    expect(depot.vue.etat).toBe("sans-hote");
    expect(depot.phrase).toEqual({ texte: null, bouton: null });
    depot.surveiller(() => true);
    expect(fenetre.ecoutes() + fenetre.document.ecoutes()).toBe(0);
  });

  it("avant la première réponse de l'hôte, le jeu attend sans rien affirmer", async () => {
    const { depot } = await ouvrirLeJeu(fauxStockage(), fauxHote({ connecte: LELIO }));
    expect(depot.present).toBe(true);
    expect(depot.vue.etat).toBe("attente");
    expect(depot.question).toBe(false);
    expect(depot.phrase.texte).toBeNull();
  });

  it("un élève connecté sur un appareil sans nom : ses faits sont déposés, et la question est posée", async () => {
    const stockage = fauxStockage();
    const hote = fauxHote({ connecte: LELIO });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    progression.marquerTraverse("air1");                 // avant la réponse de l'hôte : sans nom
    await depot.synchroniser();
    expect(depot.vue).toEqual({ etat: "depose", compte: "lelio", role: "eleve", classe: null, joueur: null, question: true });
    expect(depot.phrase.bouton).toBe("rattacher");
    // Le fait sans nom reste sur l'appareil : on ne sait pas encore à qui il est.
    expect(hote.journaux.lelio ?? []).toEqual([]);

    progression.marquerTraverse("air2");                 // maintenant, on sait qui joue
    await depot.synchroniser();
    expect(hote.journaux.lelio.map((f) => [f.sur, f.qui])).toEqual([["air2", "lelio"]]);
  });

  it("OUI : l'appareil devient le sien, ses faits sans nom partent, et ce qu'il a fait ailleurs arrive", async () => {
    const stockage = fauxStockage();
    const hote = fauxHote({ connecte: LELIO, journaux: { lelio: [
      ailleurs("x1", "2026-12-06T10:00:00.000Z", ETAPE_TRAVERSEE, "ep1"),
      ailleurs("x2", "2026-12-06T10:05:00.000Z", CARTE_GAGNEE, "mol-h2"),
    ] } });
    const { progression, journal, depot } = await ouvrirLeJeu(stockage, hote);
    progression.marquerTraverse("air1");
    progression.noterLeDernier("air1");
    await depot.synchroniser();
    expect(depot.question).toBe(true);
    expect(progression.traverses).toEqual(["air1"]);     // rien n'est reçu avant le « oui »

    await depot.rattacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBe("lelio");
    expect(depot.vue).toEqual({ etat: "depose", compte: "lelio", role: "eleve", classe: null, joueur: "lelio", question: false });
    expect(depot.phrase.bouton).toBe("detacher");
    // Chez l'hôte : ses deux faits d'avant, plus celui de cet appareil, à son nom.
    expect(hote.journaux.lelio.map((f) => [f.sur, f.qui])).toEqual([["ep1", "lelio"], ["mol-h2", "lelio"], ["air1", "lelio"]]);
    // Sur l'appareil : la carte montre les deux parcours réunis.
    expect([...progression.traverses].sort()).toEqual(["air1", "ep1"]);
    expect(journal.cartes).toEqual(["mol-h2"]);
    // Les deux doubles sont accordés : le carnet (sans perdre le dernier épisode ouvert)
    // et la collection du laboratoire.
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET]).traverses.sort()).toEqual(["air1", "ep1"]);
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET]).dernier).toBe("air1");
    expect(lireLaCollection(stockage)).toEqual([...CARTES_DE_DEPART, "mol-h2"]);
    // Une synchronisation de plus n'envoie ni ne reçoit plus rien.
    await depot.synchroniser();
    expect(hote.journaux.lelio).toHaveLength(3);
    expect(lireLeJournal(stockage).faits).toHaveLength(3);
  });

  it("OUI, mais le compte a changé depuis que la question est affichée : l'appareil n'est rattaché à personne", async () => {
    const stockage = fauxStockage();
    const hote = fauxHote({ connecte: LELIO });
    const { depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    expect(depot.question).toBe(true);
    hote.connecte = SAUL;                                // Saul se connecte dans un autre onglet
    await depot.rattacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBeUndefined();
    expect(depot.vue.compte).toBe("saul");
    expect(depot.vue.joueur).toBeNull();
    expect(depot.question).toBe(true);                   // la question est maintenant pour Saul
  });

  it("NON : la réponse est retenue, la question ne revient pas, et rien n'est reçu", async () => {
    const stockage = fauxStockage();
    const hote = fauxHote({ connecte: LELIO, journaux: { lelio: [ailleurs("x1", "2026-12-06T10:00:00.000Z", ETAPE_TRAVERSEE, "ep1")] } });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    depot.refuser();
    expect(depot.question).toBe(false);
    expect(lireLaPage(stockage).refus).toEqual(["lelio"]);
    await depot.synchroniser();
    expect(depot.question).toBe(false);
    expect(progression.traverses).toEqual([]);
    // Le lendemain, même réponse : on ne redemande pas.
    const lendemain = await ouvrirLeJeu(stockage, hote);
    await lendemain.depot.synchroniser();
    expect(lendemain.depot.question).toBe(false);
    // Mais il peut changer d'avis par le bouton « C'est mon appareil ».
    expect(lendemain.depot.phrase.bouton).toBe("rattacher");
    await lendemain.depot.rattacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBe("lelio");
    expect(lendemain.progression.traverses).toEqual(["ep1"]);
  });

  it("« Ce n'est pas mon appareil » : l'appareil n'a plus de nom, et la question ne revient pas", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const { depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    expect(depot.phrase.bouton).toBe("detacher");
    depot.detacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBeUndefined();
    expect(depot.vue.joueur).toBeNull();
    await depot.synchroniser();
    expect(depot.question).toBe(false);
    expect(depot.phrase.bouton).toBe("rattacher");
  });

  it("un autre enfant sur l'appareil de Lélio : ses faits vont dans SON compte, pas de question, rien de reçu", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: SAUL, journaux: { saul: [ailleurs("s1", "2026-12-06T10:00:00.000Z", ETAPE_TRAVERSEE, "ep1", "saul")] } });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    progression.marquerTraverse("air1");
    await depot.synchroniser();
    expect(depot.vue).toEqual({ etat: "depose", compte: "saul", role: "eleve", classe: null, joueur: "lelio", question: false });
    expect(depot.phrase.bouton).toBeNull();
    expect(hote.journaux.saul.map((f) => f.sur)).toEqual(["ep1", "air1"]);
    expect(hote.journaux.lelio ?? []).toEqual([]);
    expect(progression.traverses).toEqual(["air1"]);
    // Il ne peut pas non plus détacher l'appareil d'un autre.
    depot.detacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBe("lelio");
  });

  it("un parent connecté : rien n'est déposé, et ce qu'il fait ne porte pas le nom d'un enfant", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: PAPA });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    progression.marquerTraverse("air1");
    await depot.synchroniser();
    expect(depot.vue.etat).toBe("parent");
    expect(hote.appels).toEqual(["/api/compte", "/api/compte"]);
    expect(lireLeJournal(stockage).faits.map((f) => f.qui)).toEqual(["papa"]);
  });

  it("personne n'est connecté : rien ne part ; sur l'appareil d'un enfant, les faits gardent son nom", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote();
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    progression.marquerTraverse("air1");
    expect(depot.vue.etat).toBe("personne");
    expect(depot.phrase.texte).toContain("celui de lelio");
    expect(lireLeJournal(stockage).faits.map((f) => f.qui)).toEqual(["lelio"]);
    // Il se connecte plus tard : ce qu'il avait fait entre dans son compte.
    hote.connecte = LELIO;
    await depot.synchroniser();
    expect(hote.journaux.lelio.map((f) => f.sur)).toEqual(["air1"]);
  });

  it("un « Tout effacer » fait ailleurs : la carte redevient grise, l'album et l'atelier repartent", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const { progression, journal, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    progression.marquerTraverse("ep1");
    journal.noterUneCarteGagnee("mol-h2");
    ecrireLeRang(stockage, 4);
    await depot.synchroniser();
    expect(hote.journaux.lelio).toHaveLength(2);

    // Sur son autre appareil, il efface tout, une heure plus tard.
    hote.journaux.lelio.push(ailleurs("efface", "2026-12-07T17:00:00.000Z", PARCOURS_EFFACE, null));
    vi.setSystemTime(new Date("2026-12-07T18:00:00.000Z"));
    await depot.synchroniser();
    expect(progression.traverses).toEqual([]);
    expect(journal.cartes).toEqual([]);
    expect(JSON.parse(stockage.pages[CLE_DU_CARNET]).traverses).toEqual([]);
    expect(lireLaCollection(stockage)).toEqual(CARTES_DE_DEPART);
    expect(lireLeRang(stockage)).toBe(0);
    // Le journal, lui, a tout gardé.
    expect(lireLeJournal(stockage).faits).toHaveLength(3);
  });

  it("le compte change entre « qui joue ? » et le dépôt : l'hôte refuse, et le jeu repose la question", async () => {
    const stockage = fauxStockage();
    const hote = fauxHote({ connecte: LELIO });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    progression.marquerTraverse("air1");                 // au nom de lelio
    hote.avantDepot = () => { hote.connecte = SAUL; };   // Saul se connecte au pire moment
    await depot.synchroniser();
    expect(depot.vue.compte).toBe("saul");
    expect(depot.vue.etat).toBe("depose");
    // Rien de Lélio n'est entré chez Saul ; son fait attend sa prochaine connexion.
    expect(hote.journaux.saul ?? []).toEqual([]);
    expect(hote.journaux.lelio ?? []).toEqual([]);
    hote.connecte = LELIO;
    await depot.synchroniser();
    expect(hote.journaux.lelio.map((f) => f.sur)).toEqual(["air1"]);
  });

  it("UNE À LA FOIS : des demandes qui se bousculent font la queue, sans s'empiler", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const { progression, depot, fenetre } = await ouvrirLeJeu(stockage, hote);
    progression.marquerTraverse("air1");
    // Trois demandes au même instant n'en font qu'une.
    await Promise.all([depot.verifierQuiJoue(), depot.synchroniser(), depot.verifierQuiJoue()]);
    expect(hote.appels).toEqual(["/api/compte", "/api/journal"]);
    // Une synchronisation est en route (elle attend l'hôte) : les quatre demandes qui
    // arrivent pendant ce temps n'en font qu'une de plus, qui passera après elle.
    hote.appels.length = 0;
    // Une porte devant l'hôte : tant qu'elle est fermée, aucune réponse n'arrive.
    let ouvrirLaPorte;
    const porte = new Promise((tenir) => { ouvrirLaPorte = tenir; });
    fenetre.fetch = async (adresse, options) => { await porte; return hote.chercher(adresse, options); };
    const premiere = depot.synchroniser();
    await Promise.resolve();
    await Promise.resolve();                              // elle est partie, et attend l'hôte
    const suivantes = [depot.verifierQuiJoue(), depot.synchroniser(), depot.verifierQuiJoue(), depot.synchroniser()];
    ouvrirLaPorte();
    await Promise.all([premiere, ...suivantes]);
    expect(hote.appels.filter((adresse) => adresse === "/api/compte")).toHaveLength(2);
    expect(hote.journaux.lelio).toHaveLength(1);
    expect(depot.vue.etat).toBe("depose");
  });

  it("une panne du réseau ne casse rien, et la synchronisation suivante reprend", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const { progression, depot, fenetre } = await ouvrirLeJeu(stockage, hote);
    progression.marquerTraverse("air1");
    fenetre.fetch = async () => { throw new Error("plus de réseau"); };
    await depot.synchroniser();
    expect(depot.vue.etat).toBe("injoignable");
    expect(depot.phrase.texte).toContain("Pas de réseau");
    fenetre.fetch = hote.chercher;
    await depot.synchroniser();
    expect(depot.vue.etat).toBe("depose");
    expect(hote.journaux.lelio).toHaveLength(1);
  });

  it("LA SURVEILLANCE : au retour sur l'onglet, tout sur la carte, seulement « qui joue ? » dans un épisode", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const { depot, fenetre } = await ouvrirLeJeu(stockage, hote);
    let surLaCarte = true;
    const arreter = depot.surveiller(() => surLaCarte);

    fenetre.document.dire("visibilitychange");
    await depot.verifierQuiJoue();                       // attend la fin de la file
    expect(hote.appels.slice(0, 2)).toEqual(["/api/compte", "/api/journal"]);

    hote.appels.length = 0;
    surLaCarte = false;
    fenetre.dire("pageshow", { persisted: true });
    await vi.waitFor(() => expect(hote.appels).toEqual(["/api/compte"]));
    expect(depot.vue.etat).toBe("eleve");

    arreter();
    hote.appels.length = 0;
    fenetre.document.dire("visibilitychange");
    fenetre.dire("storage", { key: null });
    await Promise.resolve();
    expect(hote.appels).toEqual([]);
  });
});

describe("le dépôt du journal, sans réseau puis au retour du réseau (route A, H3)", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-15T16:00:00.000Z")); });
  afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

  it("LE RETOUR DU RÉSEAU (« online ») : sur la carte, tout ; au milieu d'une étape, déposer sans rien recevoir", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO, journaux: { lelio: [ailleurs("x1", "2026-12-06T10:00:00.000Z", ETAPE_TRAVERSEE, "ep1")] } });
    const { progression, depot, fenetre } = await ouvrirLeJeu(stockage, hote);
    let surLaCarte = false;
    depot.surveiller(() => surLaCarte);
    progression.marquerTraverse("air1");
    fenetre.dire("online");
    await vi.waitFor(() => expect(hote.depots).toEqual([{ faits: ["air1"], depuis: null }]));
    await depot.verifierQuiJoue();
    expect(progression.traverses).toEqual(["air1"]); // rien de reçu : la carte ne change pas dans le dos du joueur

    surLaCarte = true;
    fenetre.dire("online");
    await vi.waitFor(() => expect(hote.depots.at(-1)).toEqual({ faits: [], depuis: 0 }));
    await depot.verifierQuiJoue();
    expect(progression.traverses.sort()).toEqual(["air1", "ep1"]);
  });

  it("après un dépôt d'élève, les réponses de « Ma séance » qui attendent dans son carnet partent ; sinon, pas un appel de plus", async () => {
    const { cleDesReponses } = await import("../seance/chez-l-hote.js");
    const { fabriquerItem } = await import("../olympiade/gabarits.js");
    const { GABARIT_VECTEUR } = await import("../olympiade/vecteurs.js");
    const item = fabriquerItem(GABARIT_VECTEUR["vec-milieu"], 7, "saisie");
    const gardee = { item: { gabarit: item.gabarit, coefficients: item.coefficients, facon: item.facon }, jugement: { verdict: "juste", erreur: null }, tempsMs: 5000, date: "2026-12-15T15:00:00.000Z" };
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio", [cleDesReponses("lelio")]: JSON.stringify([gardee]) });
    const hote = fauxHote({ connecte: LELIO });
    const { depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    await vi.waitFor(() => expect(hote.progressions.lelio?.historique?.map((t) => t.gabarit)).toEqual(["vec-milieu"]));
    await vi.waitFor(() => expect(stockage.pages[cleDesReponses("lelio")]).toBeUndefined());

    hote.appels.length = 0;
    await depot.synchroniser();
    await Promise.resolve();
    expect(hote.appels.filter((a) => a === "/api/progression")).toEqual([]);
  });

  it("LA CLASSE : retenue quand l'hôte la dit ; sans réseau, celle du propriétaire (sinon « Ma séance » s'ouvrirait en 4e)", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "saul" });
    const hote = fauxHote({ connecte: { ...SAUL, classe: "4e" } });
    const { depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    expect(depot.vue.classe).toBe("4e");
    expect(stockage.pages["algebre.classe.saul"]).toBe("4e");

    hote.porte = () => { throw new TypeError("Failed to fetch"); };
    const hors = await ouvrirLeJeu(stockage, hote);
    await hors.depot.synchroniser();
    expect(hors.depot.vue.etat).toBe("injoignable");
    expect(hors.depot.vue.classe).toBe("4e");
  });
});

// CE QUE LA RELECTURE DU 4 DÉCEMBRE 2026 A TROUVÉ. Chaque essai rejoue un enchaînement
// qui cassait quelque chose, et dit ce que le jeu doit faire à la place.
describe("le dépôt du journal : les cas tordus", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-07T16:00:00.000Z")); });
  afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

  // Lit le carnet du parcours tel qu'il est écrit dans le stockage.
  const carnetEcrit = (stockage) => JSON.parse(stockage.pages[CLE_DU_CARNET]);
  // Les faits déposés chez l'hôte pour une étape.
  const chezLHote = (hote, compte, etape) => (hote.journaux[compte] ?? []).filter((f) => f.sur === etape);

  it("UNE LONGUE RÉCEPTION, onglet fermé au milieu : l'effacement déjà reçu n'est pas défait au démarrage suivant", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO, parTour: 2 });
    let jeu = await ouvrirLeJeu(stockage, hote);
    jeu.progression.marquerTraverse("ep1");
    await jeu.depot.synchroniser();
    expect(chezLHote(hote, "lelio", "ep1")).toHaveLength(1);

    // Ailleurs : il efface tout une heure plus tard, puis traverse trois étapes.
    hote.journaux.lelio.push(
      ailleurs("efface", "2026-12-07T17:00:00.000Z", PARCOURS_EFFACE, null),
      ailleurs("s1", "2026-12-08T10:00:00.000Z", ETAPE_TRAVERSEE, "air1"),
      ailleurs("s2", "2026-12-08T10:10:00.000Z", ETAPE_TRAVERSEE, "air2"),
      ailleurs("s3", "2026-12-08T10:20:00.000Z", ETAPE_TRAVERSEE, "air3"),
    );
    vi.setSystemTime(new Date("2026-12-09T16:00:00.000Z"));
    // L'hôte rend deux lignes par réponse. La deuxième réponse n'arrive jamais : l'onglet
    // est fermé à ce moment-là.
    let depots = 0;
    hote.porte = (adresse) => {
      if (adresse !== "/api/journal") return undefined;
      depots += 1;
      return depots === 2 ? new Promise(() => {}) : undefined;
    };
    jeu.depot.synchroniser();
    await vi.waitFor(() => expect(depots).toBe(2));
    // Ce qui reste sur l'appareil : le journal sait l'effacement, ET le carnet aussi.
    expect(carnetEcrit(stockage).traverses).toEqual(["air1"]);

    // Il rouvre le jeu : « ep1 » n'est pas revenue, ni sur la carte, ni chez l'hôte.
    hote.porte = null;
    jeu = await ouvrirLeJeu(stockage, hote);
    expect(jeu.progression.traverses).toEqual(["air1"]);
    await jeu.depot.synchroniser();
    expect([...jeu.progression.traverses].sort()).toEqual(["air1", "air2", "air3"]);
    expect(chezLHote(hote, "lelio", "ep1")).toHaveLength(1);
  });

  it("DEUX ONGLETS : un « Tout effacer » reçu par l'un n'est pas défait par l'autre", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const premier = await ouvrirLeJeu(stockage, hote);
    premier.progression.marquerTraverse("ep1");
    await premier.depot.synchroniser();
    const second = await ouvrirLeJeu(stockage, hote, "?retour=/", { memeFenetre: true });
    await second.depot.synchroniser();
    expect(second.progression.traverses).toEqual(["ep1"]);

    // Sur son autre appareil, il efface tout. Le premier onglet le reçoit, et accorde.
    hote.journaux.lelio.push(ailleurs("efface", "2026-12-07T17:00:00.000Z", PARCOURS_EFFACE, null));
    vi.setSystemTime(new Date("2026-12-07T18:00:00.000Z"));
    await premier.depot.synchroniser();
    expect(carnetEcrit(stockage).traverses).toEqual([]);

    // Le second onglet revient devant. L'hôte n'a rien de neuf pour lui (le curseur est
    // partagé), mais il relit le journal de l'appareil : sa carte redevient grise.
    await second.depot.synchroniser();
    expect(second.progression.traverses).toEqual([]);
    // Il joue dans le second onglet : le carnet ne fait pas revenir « ep1 ».
    second.progression.marquerTraverse("air2");
    expect(carnetEcrit(stockage).traverses).toEqual(["air2"]);

    // Le lendemain.
    vi.setSystemTime(new Date("2026-12-08T09:00:00.000Z"));
    const lendemain = await ouvrirLeJeu(stockage, hote);
    expect(lendemain.progression.traverses).toEqual(["air2"]);
    await lendemain.depot.synchroniser();
    expect(chezLHote(hote, "lelio", "ep1")).toHaveLength(1);
  });

  it("LE JOURNAL NE PEUT PAS ÊTRE ÉCRIT (stockage plein) : rien n'avance sans lui, et rien n'est perdu ni doublé ensuite", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({
      connecte: LELIO,
      journaux: { lelio: [ailleurs("x1", "2026-12-06T10:00:00.000Z", ETAPE_TRAVERSEE, "ep1")] },
    });
    let jeu = await ouvrirLeJeu(stockage, hote);
    stockage.refuse = (cle) => cle === CLE_DU_JOURNAL;
    await jeu.depot.synchroniser();
    // Le temps de la visite, la carte montre ce qui est arrivé.
    expect(jeu.progression.traverses).toEqual(["ep1"]);
    // Mais le curseur n'a pas avancé, et le carnet n'a pas pris d'avance sur le journal.
    expect(lireLaPage(stockage).curseur).toBe(0);
    expect(stockage.pages[CLE_DU_CARNET]).toBeUndefined();

    // La place revient. À la visite suivante, le fait arrive pour de bon, une seule fois.
    stockage.refuse = () => false;
    jeu = await ouvrirLeJeu(stockage, hote);
    await jeu.depot.synchroniser();
    expect(lireLeJournal(stockage).faits.map((f) => f.id)).toEqual(["x1"]);
    expect(lireLaPage(stockage).curseur).toBe(1);
    expect(hote.journaux.lelio).toHaveLength(1);
  });

  it("UNE REQUÊTE QUI NE RÉPOND JAMAIS est abandonnée après un délai : la file repart", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    // Une connexion à moitié morte : la demande part, rien ne revient.
    const signaux = [];
    fenetre.fetch = (adresse, options) => { signaux.push(options.signal); return new Promise(() => {}); };
    const premiere = depot.synchroniser();
    await Promise.resolve();
    fenetre.fetch = hote.chercher;                         // le réseau revient
    progression.marquerTraverse("air1");
    const suivante = depot.synchroniser();
    await vi.advanceTimersByTimeAsync(DELAI_DU_RESEAU_MS + 1000);
    await Promise.all([premiere, suivante]);
    // La demande perdue a été coupée pour de bon, et la suivante a tout déposé.
    expect(signaux).toHaveLength(1);
    expect(signaux[0].aborted).toBe(true);
    expect(depot.vue.etat).toBe("depose");
    expect(hote.journaux.lelio.map((f) => f.sur)).toEqual(["air1"]);
  });

  it("OUI SANS RÉSEAU : la question reste, avec un mot ; elle marche quand le réseau revient", async () => {
    const stockage = fauxStockage();
    const hote = fauxHote({ connecte: LELIO });
    const { depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    expect(depot.question).toBe(true);
    expect(depot.avis).toBeNull();

    fenetre.fetch = async () => { throw new Error("plus de réseau"); };
    await depot.rattacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBeUndefined();
    expect(depot.question).toBe(true);
    expect(depot.avis).toContain("Pas de réseau");

    fenetre.fetch = hote.chercher;
    await depot.rattacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBe("lelio");
    expect(depot.question).toBe(false);
    expect(depot.avis).toBeNull();
  });

  it("NON, touché pendant qu'une synchronisation est en route : la réponse tient", async () => {
    const stockage = fauxStockage();
    const hote = fauxHote({ connecte: LELIO });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    expect(depot.question).toBe(true);
    progression.marquerTraverse("air1");                  // un fait à son nom, à déposer
    // Une porte devant le dépôt : la synchronisation part, et attend l'hôte.
    let ouvrirLaPorte;
    const porte = new Promise((tenir) => { ouvrirLaPorte = tenir; });
    hote.porte = (adresse) => (adresse === "/api/journal" ? porte : undefined);
    const enRoute = depot.synchroniser();
    await vi.waitFor(() => expect(hote.appels.filter((a) => a === "/api/journal")).toHaveLength(1));
    depot.refuser();                                      // il touche « Non » à ce moment
    expect(lireLaPage(stockage).refus).toEqual(["lelio"]);
    ouvrirLaPorte();
    await enRoute;
    // La synchronisation a fini d'écrire sa page : le refus y est toujours.
    expect(lireLaPage(stockage).refus).toEqual(["lelio"]);
    expect(lireLaPage(stockage).deposes).toHaveLength(1);
    expect(depot.question).toBe(false);
    // Et la question ne revient pas le lendemain.
    hote.porte = null;
    const lendemain = await ouvrirLeJeu(stockage, hote);
    await lendemain.depot.synchroniser();
    expect(lendemain.depot.question).toBe(false);
  });

  it("« CE N'EST PAS MON APPAREIL », touché pendant une synchronisation : l'écran ne redit pas « c'est le tien »", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: LELIO });
    const { depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    let ouvrirLaPorte;
    const porte = new Promise((tenir) => { ouvrirLaPorte = tenir; });
    hote.porte = (adresse) => (adresse === "/api/journal" ? porte : undefined);
    const enRoute = depot.synchroniser();
    await vi.waitFor(() => expect(hote.appels.filter((a) => a === "/api/journal")).toHaveLength(2));
    depot.detacher();
    expect(stockage.pages[CLE_DU_JOUEUR]).toBeUndefined();
    ouvrirLaPorte();
    await enRoute;
    expect(depot.vue.joueur).toBeNull();
    expect(depot.question).toBe(false);
    expect(depot.phrase.bouton).toBe("rattacher");
    expect(lireLaPage(stockage).refus).toEqual(["lelio"]);
  });

  it("UN STOCKAGE QUI REFUSE D'ÉCRIRE : « Non » vaut pour la visite, et « Oui » dit pourquoi il ne peut pas", async () => {
    const stockage = fauxStockage();
    stockage.refuse = () => true;
    const hote = fauxHote({ connecte: LELIO });
    const { depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    expect(depot.question).toBe(true);
    // « Oui » : l'appareil ne peut pas le retenir. Le jeu le dit, au lieu de se taire.
    await depot.rattacher();
    expect(depot.vue.joueur).toBeNull();
    expect(depot.question).toBe(true);
    expect(depot.avis).toContain("ne peut pas retenir");
    // « Non » : retenu en mémoire vive, la question ne revient pas de toute la visite.
    depot.refuser();
    expect(depot.question).toBe(false);
    await depot.synchroniser();
    expect(depot.question).toBe(false);
  });

  it("PAS DE STOCKAGE DU TOUT : « Non » vaut tout de même pour la visite", async () => {
    const hote = fauxHote({ connecte: LELIO });
    vi.resetModules();
    fenetre = fausseCible({
      location: { search: "?retour=/" },
      fetch: hote.chercher,
      document: fausseCible({ visibilityState: "visible" }),
    });
    // Lire window.localStorage lève une erreur : certains réglages du navigateur font cela.
    Object.defineProperty(fenetre, "localStorage", { get() { throw new Error("SecurityError"); } });
    globalThis.window = fenetre;
    const { depot } = await import("./depot.svelte.js");
    await depot.synchroniser();
    expect(depot.question).toBe(true);
    depot.refuser();
    await depot.synchroniser();
    expect(depot.question).toBe(false);
  });

  // LA LIMITE ASSUMÉE. Tant que l'hôte n'a pas dit qui est connecté (la toute première
  // seconde, ou une panne du réseau dès l'ouverture), l'appareil compte pour son
  // propriétaire. Ces deux essais fixent la règle, pour qu'elle ne change pas sans qu'on
  // le décide.
  it("AVANT LA PREMIÈRE RÉPONSE DE L'HÔTE, l'appareil compte pour son propriétaire ; ensuite, pour le compte connecté", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: SAUL });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    progression.marquerTraverse("air1");                  // l'hôte n'a encore rien dit
    await depot.synchroniser();
    progression.marquerTraverse("air2");                  // l'hôte a dit : c'est Saul
    expect(lireLeJournal(stockage).faits.map((f) => [f.sur, f.qui])).toEqual([["air1", "lelio"], ["air2", "saul"]]);
    await depot.synchroniser();
    expect(hote.journaux.saul.map((f) => f.sur)).toEqual(["air2"]);
    expect(hote.journaux.lelio).toBeUndefined();
  });

  it("LA SESSION S'ÉTEINT pendant que le jeu est ouvert : l'appareil compte de nouveau pour son propriétaire", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const hote = fauxHote({ connecte: SAUL });
    const { progression, depot } = await ouvrirLeJeu(stockage, hote);
    await depot.synchroniser();
    progression.marquerTraverse("air1");
    hote.connecte = null;                                 // une heure sans rien demander
    await depot.verifierQuiJoue();
    expect(depot.vue.etat).toBe("personne");
    expect(depot.phrase.texte).toContain("celui de lelio");
    progression.marquerTraverse("air2");
    expect(lireLeJournal(stockage).faits.map((f) => [f.sur, f.qui])).toEqual([["air1", "saul"], ["air2", "lelio"]]);
  });
});
