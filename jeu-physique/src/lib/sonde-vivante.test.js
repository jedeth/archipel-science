// La synchro pour un serveur intermittent, essayée en vrai (PROCHAINE-TRANCHE.md du 20/12/2026) : on
// charge depot.svelte.js et hors-ligne.svelte.js comme le jeu les charge, devant un faux navigateur et
// un faux serveur qu'on éteint et qu'on rallume. Le temps est simulé (vi.useFakeTimers).
//
// Le scénario : serveur éteint, l'enfant joue, les sondes échouent en reculant, le bas de l'accueil
// dit « Hors ligne depuis… » ; serveur rallumé, la sonde réussit, la synchronisation part, ce qu'il a
// fait monte, ce qu'il a fait ailleurs descend, la version plus neuve est vue et la copie neuve se
// prépare (« Une nouvelle version du jeu est prête »). Puis la cadence revient aux quatre minutes.
//
// Les règles une à une : sonde.test.js. Les branchements du dépôt : depot-vivant.test.js.
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { CLE_DU_JOUEUR, ETAPE_TRAVERSEE, lireLeJournal } from "./journal.js";
import { DELAI_DU_RESEAU_MS, ENTETE_DU_JOURNAL } from "./depot.js";
import { CLE_DE_LA_SYNCHRO } from "./sonde.js";

const MINUTE = 60 * 1000;

// La version de cette appli, gravée par vite.config.js (la même que dans le jeu assemblé).
// eslint-disable-next-line no-undef
const VERSION_DE_L_APPLI = typeof __VERSION_DU_JEU__ === "undefined" ? null : __VERSION_DU_JEU__;
// Une version que le serveur sert la semaine suivante : forcément une autre.
const VERSION_SUIVANTE = { date: "27/12", commit: "fffffff" };

// Un faux stockage : il garde ses pages dans un dictionnaire.
function fauxStockage(pages = {}) {
  return {
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => { pages[cle] = String(valeur); },
    removeItem: (cle) => { delete pages[cle]; },
    pages,
  };
}

// Une fausse cible d'évènements (le document, ou la fenêtre) : on y écoute, on y parle.
function fausseCible(plus = {}) {
  const ecouteurs = {};
  return {
    ...plus,
    addEventListener: (nom, fonction) => { (ecouteurs[nom] ??= []).push(fonction); },
    removeEventListener: (nom, fonction) => {
      ecouteurs[nom] = (ecouteurs[nom] ?? []).filter((autre) => autre !== fonction);
    },
    dire: (nom, evenement = {}) => { for (const fonction of ecouteurs[nom] ?? []) fonction(evenement); },
  };
}

// Une fausse réponse du réseau.
function reponse(statut, corps) {
  return { status: statut, ok: statut >= 200 && statut < 300, json: async () => corps };
}

/*
  Un faux serveur, qu'on éteint et qu'on rallume.
    allume   : false, le serveur dort (« refus » : la connexion échoue tout de suite ; « silence » :
               rien ne répond, la demande attend jusqu'à son délai) ;
    connecte : la session du moment, { identifiant, role }, ou null (éteinte) ;
    journaux : un journal par compte ; version : la version du jeu qu'il sert ;
    appels   : [{ adresse, quand }], dans l'ordre ; porte : une fonction appelée avant de répondre,
               qui peut rendre une promesse pour tenir une demande en route.
*/
function fauxServeur({ connecte = null, journaux = {}, version = null } = {}) {
  const serveur = { allume: false, eteint: "refus", connecte, journaux, version, appels: [], porte: null };
  serveur.chercher = async (adresse, options = {}) => {
    serveur.appels.push({ adresse, quand: Date.now() });
    if (!serveur.allume) {
      if (serveur.eteint === "silence") return new Promise(() => {});
      throw new TypeError("Failed to fetch");
    }
    if (serveur.porte !== null) await serveur.porte(adresse);
    if (adresse === "/api/etat") return reponse(200, { enLigne: true, version: serveur.version });
    if (serveur.connecte === null) return reponse(401, { erreur: "Non connecté." });
    if (adresse === "/api/compte") return reponse(200, { ...serveur.connecte });
    const compte = serveur.connecte.identifiant;
    if (options.headers?.[ENTETE_DU_JOURNAL] !== compte) return reponse(403, { erreur: "autre-compte" });
    const lignes = (serveur.journaux[compte] ??= []);
    const { faits, depuis } = JSON.parse(options.body);
    const connus = new Set(lignes.map((fait) => fait.id));
    const envoyes = new Set(faits.map((fait) => fait.id));
    for (const fait of faits) if (!connus.has(fait.id)) lignes.push({ ...fait, qui: compte });
    if (depuis === null) return reponse(200, { curseur: null, faits: [], encore: false, reparti: false, lignes: lignes.length });
    return reponse(200, {
      curseur: lignes.length, faits: lignes.slice(depuis).filter((fait) => !envoyes.has(fait.id)), encore: false, reparti: false, lignes: lignes.length,
    });
  };
  // Les demandes faites à une adresse : leurs minutes, depuis « debut ».
  serveur.minutes = (adresse, debut) => serveur.appels.filter((appel) => appel.adresse === adresse).map((appel) => (appel.quand - debut) / MINUTE);
  serveur.combien = (adresse) => serveur.appels.filter((appel) => appel.adresse === adresse).length;
  return serveur;
}

/*
  Un faux service worker : l'appareil a déjà une copie en service, celle de l'appli. « surLeServeur »
  dit le sw.js que le serveur sert. Comme dans un navigateur (le banc serveur_intermittent.py l'a
  montré) : « register() » d'une inscription qui existe déjà la rend sans rien retélécharger ; c'est
  « update() » qui redemande sw.js et, s'il a changé, installe le neuf, qui attend ensuite la
  fermeture des pages (« waiting »). « joignable » : le serveur répond-il à la demande de sw.js ?
*/
function fauxServiceWorker() {
  const parler = () => {
    const ecouteurs = {};
    return {
      addEventListener: (nom, fonction) => { (ecouteurs[nom] ??= []).push(fonction); },
      dire: (nom) => { for (const fonction of ecouteurs[nom] ?? []) fonction(); },
    };
  };
  const actif = { state: "activated", postMessage: (message, [port]) => { if (message?.sorte === "etat?") port.postMessage({ sorte: "prete" }); } };
  const inscription = { ...parler(), active: actif, installing: null, waiting: null };
  const sw = {
    joignable: false,
    surLeServeur: "sw-de-l-appli",
    enService: "sw-de-l-appli",
    inscriptions: 0,
    misesAJour: 0,
    conteneur: {
      controller: actif,
      ready: Promise.resolve(inscription),
      getRegistration: async () => inscription,
      // L'inscription existe déjà (la copie de l'appli) : rendue telle quelle, sans retélécharger
      // sw.js. Sans serveur, la demande échoue.
      register: async () => {
        sw.inscriptions += 1;
        if (!sw.joignable) throw new TypeError("Failed to fetch");
        return inscription;
      },
    },
  };
  inscription.update = async () => {
    sw.misesAJour += 1;
    if (!sw.joignable) throw new TypeError("Failed to fetch");
    const dernier = inscription.waiting ?? inscription.installing;
    const connu = dernier?.version ?? sw.enService;
    if (sw.surLeServeur !== connu) {
      // Un sw.js neuf : il s'installe (la copie se prépare), puis attend.
      const neuf = { ...parler(), state: "installing", version: sw.surLeServeur };
      inscription.installing = neuf;
      inscription.dire("updatefound");
      setTimeout(() => {
        inscription.installing = null;
        inscription.waiting = neuf;
        neuf.state = "installed";
        neuf.dire("statechange");
      }, 30 * 1000);
    }
    return inscription;
  };
  return sw;
}

// Un canal de messages simulé : ce qui part du port 2 arrive au port 1.
class FauxCanal {
  constructor() {
    const port1 = { onmessage: null };
    this.port1 = port1;
    this.port2 = { postMessage: (data) => port1.onmessage?.({ data }) };
  }
}

const LELIO = { identifiant: "lelio", role: "eleve" };

// Ouvre le jeu, comme App.svelte : la copie s'accorde à l'appareil, la carte se synchronise, la veille
// et la sonde commencent. Renvoie les objets vivants, la fenêtre, et les gestes du test.
async function ouvrirLeJeu({ stockage, serveur, sw = fauxServiceWorker(), surLaCarte = () => true }) {
  vi.resetModules();
  const fenetre = fausseCible({
    localStorage: stockage,
    location: { search: "?retour=/exercices", pathname: "/jeu-physique/" },
    fetch: serveur.chercher,
    document: fausseCible({ visibilityState: "visible" }),
  });
  globalThis.window = fenetre;
  vi.stubGlobal("navigator", { serviceWorker: sw.conteneur });
  vi.stubGlobal("caches", { keys: async () => [], delete: async () => true });
  vi.stubGlobal("MessageChannel", FauxCanal);
  vi.stubGlobal("BroadcastChannel", undefined);
  const { progression } = await import("./progression.svelte.js");
  const { depot } = await import("./depot.svelte.js");
  const { horsLigne } = await import("../hors-ligne/hors-ligne.svelte.js");
  const versions = [];
  horsLigne.accorder();
  depot.synchroniser();
  const arreterLaSonde = depot.sonderLeServeur({
    surLaCarte,
    auServeur: (version) => { versions.push(version); horsLigne.voirLaVersionDuServeur(version); },
  });
  await vi.advanceTimersByTimeAsync(0);
  return { progression, depot, horsLigne, fenetre, versions, arreterLaSonde, sw };
}

// L'onglet passe derrière, ou devant.
function cacher(fenetre) {
  fenetre.document.visibilityState = "hidden";
  fenetre.document.dire("visibilitychange");
}
function montrer(fenetre) {
  fenetre.document.visibilityState = "visible";
  fenetre.document.dire("visibilitychange");
}

describe("la synchro pour un serveur intermittent", () => {
  // Le premier chargement transforme les fichiers du jeu : plusieurs secondes. Une fois ici.
  beforeAll(async () => {
    vi.useFakeTimers();
    const { arreterLaSonde } = await ouvrirLeJeu({ stockage: fauxStockage(), serveur: fauxServeur() });
    arreterLaSonde();
    vi.useRealTimers();
    delete globalThis.window;
    vi.unstubAllGlobals();
  }, 30000);
  beforeEach(() => {
    vi.stubEnv("DEV", false);          // la copie ne se prépare pas « en développement »
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 13, 19, 5));   // le 13/12 à 19 h 05, à l'heure de l'appareil
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    delete globalThis.window;
  });

  it("le scénario : serveur éteint, puis rallumé une semaine plus tard", async () => {
    expect(VERSION_DE_L_APPLI, "la version de l'appli est gravée par vite.config.js").not.toBeNull();
    // L'appareil de Lélio, rattaché ; sa session sera ouverte le jour où le serveur est là.
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const serveur = fauxServeur({ connecte: LELIO, version: VERSION_DE_L_APPLI });
    const debut = Date.now();
    const { progression, depot, horsLigne, versions, sw } = await ouvrirLeJeu({ stockage, serveur });

    // SERVEUR ÉTEINT. L'enfant joue : ses parties s'accumulent sur l'appareil.
    progression.marquerTraverse("air1");
    progression.marquerTraverse("air2");
    expect(lireLeJournal(stockage).faits.map((fait) => fait.sur)).toEqual(["air1", "air2"]);
    // Les sondes échouent, en reculant : 1 min, 2, 5, puis 10 au plus.
    await vi.advanceTimersByTimeAsync(28 * MINUTE);
    expect(serveur.minutes("/api/etat", debut)).toEqual([0, 1, 3, 8, 18, 28]);
    // L'appli tourne hors ligne, et le bas de l'accueil le dit, discrètement.
    expect(depot.vue.etat).toBe("injoignable");
    expect(depot.synchro).toBe("Hors ligne depuis le 13/12 à 19 h 05.");
    expect(JSON.parse(stockage.pages[CLE_DE_LA_SYNCHRO]).horsLigne).toBe(new Date(2026, 11, 13, 19, 5).toISOString());
    expect(serveur.journaux.lelio).toBeUndefined();
    expect(horsLigne.nouvelle).toBeNull();

    // SERVEUR ALLUMÉ (le même soir, pour l'essai) : il sert une version plus neuve, et le journal de
    // Lélio porte ce qu'il a fait sur un autre appareil.
    serveur.allume = true;
    sw.joignable = true;
    serveur.version = VERSION_SUIVANTE;
    sw.surLeServeur = "sw-de-la-semaine-suivante";
    serveur.journaux.lelio = [{ id: "x1", quand: "2026-12-12T10:00:00.000Z", qui: "lelio", appareil: "appareil-2", fait: ETAPE_TRAVERSEE, sur: "ep1" }];
    await vi.advanceTimersByTimeAsync(10 * MINUTE);
    expect(serveur.minutes("/api/etat", debut)).toEqual([0, 1, 3, 8, 18, 28, 38]);
    // La sonde réussit : la synchronisation complète part. Ce qu'il a joué monte…
    expect(serveur.journaux.lelio.map((fait) => fait.sur).sort()).toEqual(["air1", "air2", "ep1"]);
    // … ce qu'il a fait ailleurs descend.
    expect([...progression.traverses].sort()).toEqual(["air1", "air2", "ep1"]);
    expect(depot.vue.etat).toBe("depose");
    expect(depot.synchro).toBe("Synchronisé le 13/12 à 19 h 43.");
    // La version plus neuve est vue : la copie neuve se prépare, puis attend le prochain lancement.
    expect(versions).toEqual([VERSION_SUIVANTE]);
    await vi.advanceTimersByTimeAsync(30 * 1000);
    expect(horsLigne.nouvelle).toBe("Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement.");

    // La cadence revient aux quatre minutes. Le serveur reste allumé : rien de neuf, aucune
    // synchronisation de plus (la session n'est pas prolongée sans fin), et la copie neuve n'est
    // pas redemandée : elle attend déjà.
    expect(sw.misesAJour).toBe(1);
    const journaux = serveur.combien("/api/journal");
    await vi.advanceTimersByTimeAsync(9 * MINUTE + 30 * 1000);
    expect(serveur.minutes("/api/etat", debut)).toEqual([0, 1, 3, 8, 18, 28, 38, 42, 46]);
    expect(serveur.combien("/api/journal")).toBe(journaux);
    expect(sw.misesAJour).toBe(1);

    // LE SERVEUR S'ÉTEINT DE NOUVEAU : une minute après, on revérifie ; le bas de l'accueil garde
    // la dernière synchronisation.
    serveur.allume = false;
    await vi.advanceTimersByTimeAsync(3 * MINUTE);         // de 48 à 51 : la sonde de 50, puis celle de 51
    expect(serveur.minutes("/api/etat", debut).slice(-2)).toEqual([50, 51]);
    expect(depot.synchro).toBe("Hors ligne depuis le 13/12 à 19 h 55. Dernière synchronisation le 13/12 à 19 h 43.");
  });

  it("la version neuve, mais la session éteinte : sw.js ne vient pas ; la sonde suivante réessaie", async () => {
    const serveur = fauxServeur({ connecte: null, version: VERSION_SUIVANTE });
    serveur.allume = true;
    const sw = fauxServiceWorker();
    sw.surLeServeur = "sw-de-la-semaine-suivante";       // derrière la garde : pas de session, pas de sw.js
    const { horsLigne } = await ouvrirLeJeu({ stockage: fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }), serveur, sw });
    expect(sw.misesAJour).toBe(1);
    expect(horsLigne.nouvelle).toBeNull();
    sw.joignable = true;                                 // Lélio s'est connecté
    await vi.advanceTimersByTimeAsync(4 * MINUTE + 30 * 1000);
    expect(sw.misesAJour).toBe(2);
    expect(horsLigne.nouvelle).toBe("Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement.");
  });

  it("la même version sur le serveur : rien à préparer", async () => {
    const serveur = fauxServeur({ connecte: LELIO, version: VERSION_DE_L_APPLI });
    serveur.allume = true;
    const sw = fauxServiceWorker();
    sw.joignable = true;
    const { horsLigne, versions } = await ouvrirLeJeu({ stockage: fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }), serveur, sw });
    await vi.advanceTimersByTimeAsync(9 * MINUTE);
    expect(versions).toHaveLength(3);
    expect(sw.misesAJour).toBe(0);
    expect(horsLigne.nouvelle).toBeNull();
  });

  it("en arrière-plan, la sonde se met en pause ; au retour, elle sonde tout de suite et reprend", async () => {
    const serveur = fauxServeur({ connecte: LELIO });
    const debut = Date.now();
    const { fenetre } = await ouvrirLeJeu({ stockage: fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }), serveur });
    expect(serveur.minutes("/api/etat", debut)).toEqual([0]);
    cacher(fenetre);
    await vi.advanceTimersByTimeAsync(60 * MINUTE);
    expect(serveur.minutes("/api/etat", debut)).toEqual([0]);     // rien pendant une heure
    montrer(fenetre);
    await vi.advanceTimersByTimeAsync(0);
    // Tout de suite au retour ; puis la cadence reprend (le recul compté : 2 échecs, 2 minutes).
    await vi.advanceTimersByTimeAsync(2 * MINUTE);
    expect(serveur.minutes("/api/etat", debut)).toEqual([0, 60, 62]);
  });

  it("au retour du réseau de l'appareil, une sonde tout de suite", async () => {
    const serveur = fauxServeur({ connecte: LELIO });
    const debut = Date.now();
    const { fenetre } = await ouvrirLeJeu({ stockage: fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }), serveur });
    await vi.advanceTimersByTimeAsync(30 * 1000);
    fenetre.dire("online");
    await vi.advanceTimersByTimeAsync(0);
    expect(serveur.minutes("/api/etat", debut)).toEqual([0, 0.5]);
  });

  it("un serveur qui se tait (rien ne répond) : la sonde abandonne au bout du délai, sans rien bloquer", async () => {
    const serveur = fauxServeur({ connecte: LELIO });
    serveur.eteint = "silence";
    const debut = Date.now();
    const { depot } = await ouvrirLeJeu({ stockage: fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }), serveur });
    await vi.advanceTimersByTimeAsync(DELAI_DU_RESEAU_MS);
    expect(depot.synchro).toBe("Hors ligne depuis le 13/12 à 19 h 05.");
    // La suivante, une minute après l'abandon de la première.
    await vi.advanceTimersByTimeAsync(1 * MINUTE);
    expect(serveur.minutes("/api/etat", debut)).toEqual([0, 1 + DELAI_DU_RESEAU_MS / MINUTE]);
    // Pendant ce temps, le jeu n'est pas bloqué : une synchronisation demandée se termine.
    let finie = false;
    depot.synchroniser().then(() => { finie = true; });
    await vi.advanceTimersByTimeAsync(DELAI_DU_RESEAU_MS);
    expect(finie).toBe(true);
  });

  it("une synchronisation à la fois : la sonde n'en ajoute pas une quand la file travaille", async () => {
    const serveur = fauxServeur({ connecte: LELIO });
    serveur.allume = true;
    // La synchronisation du lancement est tenue en route, le temps que la sonde réponde.
    let lacher;
    serveur.porte = (adresse) => (adresse === "/api/compte" ? new Promise((tenir) => { lacher = tenir; }) : undefined);
    const { depot } = await ouvrirLeJeu({ stockage: fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }), serveur });
    expect(serveur.combien("/api/etat")).toBe(1);
    serveur.porte = null;
    lacher();
    await vi.advanceTimersByTimeAsync(0);
    expect(depot.vue.etat).toBe("depose");
    expect(serveur.combien("/api/compte")).toBe(1);
  });

  it("le serveur répond, mais la session est éteinte : la synchronisation attend une connexion", async () => {
    const serveur = fauxServeur({ connecte: null });
    serveur.allume = true;
    const { depot, progression } = await ouvrirLeJeu({ stockage: fauxStockage({ [CLE_DU_JOUEUR]: "lelio" }), serveur });
    progression.marquerTraverse("air1");
    await vi.advanceTimersByTimeAsync(4 * MINUTE);
    expect(depot.vue.etat).toBe("personne");
    expect(depot.synchro).toBe("Le serveur répond, mais personne n'est connecté : la synchronisation attend une connexion.");
    // Rien n'est perdu : le fait attend sur l'appareil, au nom de Lélio.
    expect(serveur.journaux.lelio).toBeUndefined();
    // Lélio se connecte (dans la page de connexion) : la sonde suivante relance la synchronisation.
    serveur.connecte = LELIO;
    await vi.advanceTimersByTimeAsync(4 * MINUTE);
    expect(serveur.journaux.lelio.map((fait) => [fait.sur, fait.qui])).toEqual([["air1", "lelio"]]);
    expect(depot.synchro).toBe("Synchronisé le 13/12 à 19 h 13.");
  });

  it("sans hôte (le jeu ouvert seul) : aucune sonde", async () => {
    vi.resetModules();
    const serveur = fauxServeur();
    globalThis.window = fausseCible({ localStorage: fauxStockage(), location: { search: "" }, fetch: serveur.chercher, document: fausseCible({ visibilityState: "visible" }) });
    const { depot } = await import("./depot.svelte.js");
    depot.sonderLeServeur({ surLaCarte: () => true });
    await vi.advanceTimersByTimeAsync(60 * MINUTE);
    expect(serveur.appels).toEqual([]);
    expect(depot.synchro).toBeNull();
  });
});
