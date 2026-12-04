// Le dépôt du journal, essayé en vrai : on charge depot.svelte.js comme le jeu le charge,
// devant un faux navigateur et un faux hôte.
//
// Ce que ce test prouve : les branchements. Les règles, elles, sont vérifiées une à une
// dans depot.test.js. Ici on regarde ce que voit le joueur : la question posée, la carte
// qui se remplit de ce qu'il a fait ailleurs, le laboratoire qui s'accorde.
//
// Chaque essai recharge les fichiers de zéro (vi.resetModules) : c'est comme fermer le
// jeu et le rouvrir.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CLE_DU_CARNET } from "./progression.js";
import { CARTES_DE_DEPART, lireLaCollection } from "./chimiodex-collection.js";
import { CLE_DU_JOUEUR, ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE, lireLeJournal } from "./journal.js";
import { ENTETE_DU_JOURNAL, lireLaPage } from "./depot.js";
import { lireLeRang, ecrireLeRang } from "../episodes/labo/defis.js";

// Un faux stockage : il garde ses pages dans un dictionnaire.
function fauxStockage(pages = {}) {
  return {
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => { pages[cle] = String(valeur); },
    removeItem: (cle) => { delete pages[cle]; },
    pages,
  };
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
                  le compte au pire moment), ou null.
*/
function fauxHote({ connecte = null, journaux = {} } = {}) {
  const hote = { connecte, journaux, appels: [], avantDepot: null };
  hote.chercher = async (adresse, options = {}) => {
    hote.appels.push(adresse);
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
    const connus = new Set(lignes.map((f) => f.id));
    const envoyes = new Set(faits.map((f) => f.id));
    for (const f of faits) if (!connus.has(f.id)) lignes.push({ ...f, qui: compte });
    if (depuis === null) return reponse(200, { curseur: null, faits: [], encore: false, reparti: false, lignes: lignes.length });
    return reponse(200, {
      curseur: lignes.length,
      faits: lignes.slice(depuis).filter((f) => !envoyes.has(f.id)),
      encore: false,
      reparti: false,
      lignes: lignes.length,
    });
  };
  return hote;
}

// Ouvre le jeu devant ce stockage et cet hôte. « recherche » est la fin de l'adresse de
// la page : avec « ?retour=/ », le jeu a un hôte ; sans, il est seul.
// Renvoie : les trois objets vivants, et la fausse fenêtre.
async function ouvrirLeJeu(stockage, hote, recherche = "?retour=/") {
  vi.resetModules();
  const fenetre = fausseCible({
    localStorage: stockage,
    location: { search: recherche },
    fetch: hote.chercher,
    document: fausseCible({ visibilityState: "visible" }),
  });
  globalThis.window = fenetre;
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
    expect(depot.vue).toEqual({ etat: "depose", compte: "lelio", role: "eleve", joueur: null, question: true });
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
    expect(depot.vue).toEqual({ etat: "depose", compte: "lelio", role: "eleve", joueur: "lelio", question: false });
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
    expect(depot.vue).toEqual({ etat: "depose", compte: "saul", role: "eleve", joueur: "lelio", question: false });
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
