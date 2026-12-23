/*
  LE SERVICE WORKER DE LA COPIE, assemblé comme au build, essayé dans un faux navigateur.
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.3, § 5.4, § 5.11.

  Le vrai sw.js est assemblé par fabriquer.mjs (la liste, les règles, ce corps), puis exécuté avec
  de faux « caches », « fetch », « BroadcastChannel » ; « crypto » est le vrai (SHA-256).
*/
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assembler, fabriquer, lireUnDossier } from "../../outils/hors-ligne/fabriquer.mjs";

const ORIGINE = "https://ici";
const empreinte = (texte) => createHash("sha256").update(texte).digest("hex").slice(0, 16);

// ---- Le faux navigateur ------------------------------------------------------------------------

// Une clé de la copie : l'adresse sans l'origine ("/exercices"), quelle que soit la forme reçue.
const cleDe = (x) => {
  const adresse = typeof x === "string" ? x : x.url;
  const u = new URL(adresse, ORIGINE);
  return u.pathname + u.search;
};

class FausseCopie {
  constructor() { this.entrees = new Map(); }
  async put(cle, reponse) {
    const octets = new Uint8Array(await reponse.arrayBuffer());
    this.entrees.set(cleDe(cle), { octets, entetes: [...reponse.headers], statut: reponse.status });
  }
  async match(cle) {
    const e = this.entrees.get(cleDe(cle));
    return e ? new Response(e.octets, { status: e.statut, headers: e.entetes }) : undefined;
  }
  async keys() { return [...this.entrees.keys()].map((cle) => ({ url: ORIGINE + cle })); }
}

class FauxCaches {
  constructor() { this.copies = new Map(); }
  async open(nom) {
    if (!this.copies.has(nom)) this.copies.set(nom, new FausseCopie());
    return this.copies.get(nom);
  }
  async keys() { return [...this.copies.keys()]; }
  async has(nom) { return this.copies.has(nom); }
  async delete(nom) { return this.copies.delete(nom); }
  async match(cle, { cacheName } = {}) {
    if (cacheName === undefined) throw new Error("le service worker doit toujours nommer sa copie");
    return this.copies.get(cacheName)?.match(cle);
  }
}

// Le faux serveur : une adresse → un contenu. « reseau » = false : plus de réseau du tout.
function fauxServeur() {
  const s = {
    reseau: true,
    fichiers: new Map(),
    redirections: new Map(),
    demandes: [],
    pendre: false,
    erreurs: new Map(),
    coupes: new Set(), // des pages dont le corps se coupe en route
    async fetch(requete, options = {}) {
      const cle = cleDe(requete);
      s.demandes.push({ cle, methode: requete.method ?? options.method ?? "GET", options });
      if (s.pendre) return new Promise(() => {});
      if (!s.reseau) throw new TypeError("Failed to fetch");
      if (s.erreurs.has(cle)) return new Response("panne", { status: s.erreurs.get(cle) });
      if (s.redirections.has(cle)) {
        // Ce que le navigateur rend pour une redirection quand on la lui demande « manual ».
        return { type: "opaqueredirect", status: 0, ok: false, headers: new Headers(), redirige: s.redirections.get(cle),
          arrayBuffer: async () => new ArrayBuffer(0), clone() { return this; } };
      }
      if (s.coupes.has(cle)) {
        const coupe = { status: 200, ok: true, type: "basic", headers: new Headers(), arrayBuffer: () => Promise.reject(new TypeError("corps coupé")) };
        return { ...coupe, clone: () => coupe };
      }
      const texte = s.fichiers.get(cle.split("?")[0]);
      if (texte === undefined) return new Response("introuvable", { status: 404 });
      return new Response(texte, { status: 200, headers: { "Content-Type": "text/javascript", "Content-Length": "999", "Content-Encoding": "gzip" } });
    },
  };
  return s;
}

function fauxCanal() {
  const messages = [];
  class Canal { constructor(nom) { this.nom = nom; } postMessage(m) { messages.push({ nom: this.nom, ...m }); } }
  return { Canal, messages };
}

// Lance un sw.js dans un faux navigateur. Renvoie de quoi lui envoyer des événements.
function lancer(texte, { caches = new FauxCaches(), serveur = fauxServeur() } = {}) {
  const ecouteurs = {};
  const canal = fauxCanal();
  const etat = { reclame: 0, desinscrit: 0, sauteLAttente: 0 };
  // Les pages ouvertes : leur identifiant → { url }.
  const clientsConnus = new Map();
  const self = {
    location: new URL(ORIGINE + "/jeu-physique/sw.js"),
    addEventListener: (type, f) => { ecouteurs[type] = f; },
    clients: { claim: async () => { etat.reclame += 1; }, get: async (id) => clientsConnus.get(id) },
    registration: { installing: null, waiting: null, unregister: async () => { etat.desinscrit += 1; return true; } },
    skipWaiting: async () => { etat.sauteLAttente += 1; },
  };
  const ResponseIci = class extends Response {
    static redirect(adresse, statut) { return { type: "default", status: statut, redirige: new URL(adresse, self.location).href }; }
  };
  new Function("self", "caches", "fetch", "BroadcastChannel", "crypto", "Response", texte)(
    self, caches, serveur.fetch, canal.Canal, globalThis.crypto, ResponseIci,
  );
  const attendre = async (type, evenement) => {
    let promesse = Promise.resolve();
    ecouteurs[type]({ ...evenement, waitUntil: (p) => { promesse = p; } });
    return promesse;
  };
  // Une requête : { url, method, mode }, et la page qui la fait (clientId). Renvoie la réponse du
  // service worker, ou « passe ».
  const requete = async (chemin, { method = "GET", mode = "cors", clientId = "" } = {}) => {
    let reponse = "passe";
    ecouteurs.fetch({ request: { url: ORIGINE + chemin, method, mode, headers: new Headers() }, clientId, respondWith: (p) => { reponse = p; } });
    return reponse === "passe" ? reponse : await reponse;
  };
  // Un message de la page, avec un port pour la réponse. Renvoie les réponses, une fois tout fini.
  const message = async (data) => {
    const reponses = [];
    let promesse = Promise.resolve();
    ecouteurs.message?.({ data, ports: [{ postMessage: (m) => reponses.push(m) }], waitUntil: (p) => { promesse = p; } });
    await promesse;
    return reponses;
  };
  return { ecouteurs, caches, serveur, canal, etat, clientsConnus, registration: self.registration, installer: () => attendre("install", {}), activer: () => attendre("activate", {}), requete, message };
}

// ---- Une version du site, et son sw.js ---------------------------------------------------------

const FICHIERS = {
  "/jeu-physique/index.html": "<html>le jeu v1</html>",
  "/jeu-physique/assets/jeu-A1.js": "console.log('jeu v1')",
  "/exercices": "<html>exercices v1</html>",
  "/js/interface.js": "export const v = 1;",
  "/commun/journal.js": "export const j = 1;",
};
const REGLES = readFileSync(new URL("./regles.js", import.meta.url), "utf8");
const CORPS = readFileSync(new URL("../../hors-ligne/sw.js", import.meta.url), "utf8");
const ARRET = readFileSync(new URL("../../hors-ligne/sw-arret.js", import.meta.url), "utf8");
const versionDe = (fichiers) => Object.entries(fichiers).map(([chemin, texte]) => ({ chemin, empreinte: empreinte(texte) }));
const swDe = (fichiers, version = "v" + empreinte(JSON.stringify(fichiers))) => ({ texte: assembler({ liste: versionDe(fichiers), version, regles: REGLES, corps: CORPS }), nom: "archipel-copie-" + version });

function siteAvec(fichiers) {
  const serveur = fauxServeur();
  for (const [chemin, texte] of Object.entries(fichiers)) serveur.fichiers.set(chemin, texte);
  return serveur;
}

const texteDe = async (reponse) => new TextDecoder().decode(await reponse.arrayBuffer());

// ---- Les essais --------------------------------------------------------------------------------

describe("l'assemblage", () => {
  it("donne un script classique : ni import, ni export", () => {
    const { texte } = swDe(FICHIERS);
    expect(texte).not.toMatch(/^\s*(import|export)\s/m);
    expect(() => new Function(texte)).not.toThrow();
  });
});

describe("la préparation (install)", () => {
  it("garde chaque fichier de la liste, vérifié, et annonce l'avancement puis « prête »", async () => {
    const { texte, nom } = swDe(FICHIERS);
    const sw = lancer(texte, { serveur: siteAvec(FICHIERS) });
    await sw.installer();
    const copie = sw.caches.copies.get(nom);
    expect([...copie.entrees.keys()].sort()).toEqual(Object.keys(FICHIERS).sort());
    expect(await texteDe(await copie.match("/exercices"))).toBe("<html>exercices v1</html>");
    const annonces = sw.canal.messages.filter((m) => m.nom === "archipel-hors-ligne");
    expect(annonces[0]).toMatchObject({ sorte: "avance", fait: 0, total: 5 });
    expect(annonces.at(-2)).toMatchObject({ sorte: "avance", fait: 5, total: 5 });
    expect(annonces.at(-1)).toMatchObject({ sorte: "prete" });
  });

  it("télécharge sans suivre les redirections, sans le cache HTTP, avec la session", async () => {
    const { texte } = swDe(FICHIERS);
    const sw = lancer(texte, { serveur: siteAvec(FICHIERS) });
    await sw.installer();
    for (const d of sw.serveur.demandes) expect(d.options).toMatchObject({ redirect: "manual", cache: "no-cache", credentials: "same-origin" });
  });

  it("ne garde que le type du contenu et l'empreinte, pas la longueur ni l'encodage du serveur", async () => {
    const { texte, nom } = swDe(FICHIERS);
    const sw = lancer(texte, { serveur: siteAvec(FICHIERS) });
    await sw.installer();
    const gardee = await sw.caches.copies.get(nom).match("/js/interface.js");
    expect(gardee.headers.get("Content-Type")).toBe("text/javascript");
    expect(gardee.headers.get("Content-Length")).toBe(null);
    expect(gardee.headers.get("Content-Encoding")).toBe(null);
    expect(gardee.headers.get("X-Archipel-Empreinte")).toBe(empreinte(FICHIERS["/js/interface.js"]));
  });

  it("abandonne si un fichier reçu n'a pas son empreinte (raison « empreinte »)", async () => {
    const { texte } = swDe(FICHIERS);
    const serveur = siteAvec({ ...FICHIERS, "/js/interface.js": "export const v = 2; // une autre version" });
    const sw = lancer(texte, { serveur });
    await expect(sw.installer()).rejects.toMatchObject({ raison: "empreinte" });
    expect(sw.canal.messages.at(-1)).toMatchObject({ sorte: "echec", raison: "empreinte" });
  });

  it("abandonne si le serveur renvoie vers la connexion (raison « session ») : la page de connexion n'entre jamais", async () => {
    const { texte, nom } = swDe(FICHIERS);
    const serveur = siteAvec(FICHIERS);
    serveur.redirections.set("/commun/journal.js", "/connexion");
    const sw = lancer(texte, { serveur });
    await expect(sw.installer()).rejects.toMatchObject({ raison: "session" });
    expect(sw.canal.messages.at(-1)).toMatchObject({ sorte: "echec", raison: "session" });
    expect(sw.caches.copies.get(nom)?.entrees.has("/commun/journal.js")).not.toBe(true);
  });

  it("abandonne sur un fichier absent du serveur (raison « empreinte » : le serveur a une autre version)", async () => {
    const { texte } = swDe(FICHIERS);
    const { "/js/interface.js": _, ...sansUn } = FICHIERS;
    const sw = lancer(texte, { serveur: siteAvec(sansUn) });
    await expect(sw.installer()).rejects.toMatchObject({ raison: "empreinte" });
  });

  it("abandonne sans réseau (raison « reseau »), et garde ce qui est vérifié pour la fois suivante", async () => {
    const { texte, nom } = swDe(FICHIERS);
    const serveur = siteAvec(FICHIERS);
    serveur.erreurs.set("/exercices", 502);
    const caches = new FauxCaches();
    const sw = lancer(texte, { serveur, caches });
    await expect(sw.installer()).rejects.toBeTruthy();
    expect(sw.canal.messages.at(-1)).toMatchObject({ sorte: "echec", raison: "reseau" });
    // La fois suivante, le réseau revient : seuls les fichiers qui manquaient sont demandés.
    const dejaLa = [...caches.copies.get(nom).entrees.keys()];
    expect(dejaLa.length).toBeGreaterThan(0);
    serveur.erreurs.clear();
    serveur.demandes.length = 0;
    const encore = lancer(texte, { serveur, caches });
    await encore.installer();
    const demandees = serveur.demandes.map((d) => d.cle);
    for (const cle of dejaLa) expect(demandees).not.toContain(cle);
    expect(caches.copies.get(nom).entrees.size).toBe(5);
  });

  it("une nouvelle version reprend de l'ancienne copie les fichiers inchangés", async () => {
    const v1 = swDe(FICHIERS);
    const caches = new FauxCaches();
    const serveur = siteAvec(FICHIERS);
    await lancer(v1.texte, { caches, serveur }).installer();
    const FICHIERS_V2 = { ...FICHIERS, "/jeu-physique/index.html": "<html>le jeu v2</html>", "/jeu-physique/assets/jeu-B2.js": "console.log('jeu v2')" };
    delete FICHIERS_V2["/jeu-physique/assets/jeu-A1.js"];
    for (const [c, t] of Object.entries(FICHIERS_V2)) serveur.fichiers.set(c, t);
    serveur.demandes.length = 0;
    const v2 = swDe(FICHIERS_V2);
    await lancer(v2.texte, { caches, serveur }).installer();
    expect(serveur.demandes.map((d) => d.cle).sort()).toEqual(["/jeu-physique/assets/jeu-B2.js", "/jeu-physique/index.html"]);
    expect(await texteDe(await caches.copies.get(v2.nom).match("/exercices"))).toBe("<html>exercices v1</html>");
  });

  it("ne passe jamais l'attente : une nouvelle version attend le lancement suivant (D4)", async () => {
    const { texte } = swDe(FICHIERS);
    const sw = lancer(texte, { serveur: siteAvec(FICHIERS) });
    await sw.installer();
    await sw.activer();
    expect(sw.etat.sauteLAttente).toBe(0);
  });
});

describe("la mise en service (activate)", () => {
  it("efface les autres copies, garde la sienne et ce qui n'est pas à elle, et prend la main", async () => {
    const { texte, nom } = swDe(FICHIERS);
    const caches = new FauxCaches();
    await caches.open("archipel-copie-ancienne");
    await caches.open("autre-chose");
    const sw = lancer(texte, { caches, serveur: siteAvec(FICHIERS) });
    await sw.installer();
    await sw.activer();
    expect((await caches.keys()).sort()).toEqual([nom, "autre-chose"].sort());
    expect(sw.etat.reclame).toBe(1);
  });
});

describe("les requêtes (fetch)", () => {
  let sw;
  beforeEach(async () => {
    const { texte } = swDe(FICHIERS);
    sw = lancer(texte, { serveur: siteAvec(FICHIERS) });
    await sw.installer();
    await sw.activer();
    sw.serveur.demandes.length = 0;
  });
  afterEach(() => vi.useRealTimers());

  it("un fichier de la liste vient de la copie, sans réseau", async () => {
    sw.serveur.reseau = false;
    expect(await texteDe(await sw.requete("/js/interface.js"))).toBe("export const v = 1;");
    expect(await texteDe(await sw.requete("/jeu-physique/assets/jeu-A1.js"))).toBe("console.log('jeu v1')");
  });

  it("un fichier de la liste qui manque à la copie est demandé au réseau", async () => {
    await sw.caches.delete([...sw.caches.copies.keys()][0]);
    expect(await texteDe(await sw.requete("/js/interface.js"))).toBe("export const v = 1;");
    expect(sw.caches.copies.size).toBe(0); // et la copie effacée n'est pas recréée
  });

  it("l'API, la connexion, la page du parent, l'aperçu : le service worker n'intervient pas", async () => {
    for (const chemin of ["/api/compte", "/api/journal", "/connexion", "/parent", "/apercu/come/"]) {
      expect(await sw.requete(chemin, { mode: "navigate" }), chemin).toBe("passe");
      expect(await sw.requete(chemin), chemin).toBe("passe");
    }
    expect(await sw.requete("/api/progression", { method: "PUT" })).toBe("passe");
    expect(sw.serveur.demandes).toEqual([]);
  });

  it("un autre site : le service worker n'intervient pas", async () => {
    let reponse = "passe";
    sw.ecouteurs.fetch({ request: { url: "https://ailleurs.fr/js/interface.js", method: "GET", mode: "cors" }, respondWith: (p) => { reponse = p; } });
    expect(reponse).toBe("passe");
  });

  // (Jusqu'au 23/12/2026, ces essais prenaient la page des exercices pour exemple de page : partie avec
  // l'ancienne appli, elle est remplacée par une page du jeu de la copie.)
  it("une page, en ligne : celle du réseau", async () => {
    const r = await sw.requete("/jeu-physique/index.html?x=1", { mode: "navigate" });
    expect(await texteDe(r)).toBe("<html>le jeu v1</html>");
    expect(sw.serveur.demandes.map((d) => d.cle)).toEqual(["/jeu-physique/index.html?x=1"]);
  });

  it("une page, en ligne, session éteinte : la redirection du serveur, telle quelle (D3)", async () => {
    sw.serveur.redirections.set("/jeu-physique/?retour=/", "/connexion");
    const r = await sw.requete("/jeu-physique/?retour=/", { mode: "navigate" });
    expect(r.type).toBe("opaqueredirect");
  });

  it("une page, en ligne, d'une version plus neuve que la copie : celle de la copie (D4)", async () => {
    sw.serveur.fichiers.set("/jeu-physique/index.html", "<html>le jeu v2</html>");
    const r = await sw.requete("/jeu-physique/index.html", { mode: "navigate" });
    expect(await texteDe(r)).toBe("<html>le jeu v1</html>");
  });

  it("une page, sans réseau : celle de la copie", async () => {
    sw.serveur.reseau = false;
    expect(await texteDe(await sw.requete("/jeu-physique/?retour=/", { mode: "navigate" }))).toBe("<html>le jeu v1</html>");
    // « /exercices » (l'ancienne page, partie le 23/12/2026) : vers le jeu, « ?geste=… » compris.
    expect(await sw.requete("/exercices?geste=DIST&retour=x", { mode: "navigate" })).toMatchObject({ status: 302, redirige: ORIGINE + "/jeu-physique/?retour=/&geste=DIST" });
  });

  it("une page, quand le serveur est en panne (502) : celle de la copie", async () => {
    sw.serveur.erreurs.set("/jeu-physique/index.html", 502);
    expect(await texteDe(await sw.requete("/jeu-physique/index.html", { mode: "navigate" }))).toBe("<html>le jeu v1</html>");
  });

  it("une page qui ne répond pas en 4 secondes : celle de la copie", async () => {
    vi.useFakeTimers();
    sw.serveur.pendre = true;
    const promesse = sw.requete("/jeu-physique/index.html", { mode: "navigate" });
    await vi.advanceTimersByTimeAsync(4100);
    expect(await texteDe(await promesse)).toBe("<html>le jeu v1</html>");
  });

  it("l'accueil, sans réseau : vers le jeu de l'élève, « ?geste=… » compris (depuis le retrait de l'ancienne appli)", async () => {
    sw.serveur.reseau = false;
    expect(await sw.requete("/", { mode: "navigate" })).toMatchObject({ status: 302, redirige: ORIGINE + "/jeu-physique/?retour=/" });
    expect(await sw.requete("/?geste=DIST&retour=x", { mode: "navigate" })).toMatchObject({ status: 302, redirige: ORIGINE + "/jeu-physique/?retour=/&geste=DIST" });
    expect(await sw.requete("/jeu-physique/", { mode: "navigate" })).toMatchObject({ status: 302, redirige: ORIGINE + "/jeu-physique/?retour=/" });
  });

  it("« le jeu est-il là ? » : le serveur en ligne, « oui » sans réseau", async () => {
    sw.serveur.fichiers.set("/jeu-physique/", "<html>le jeu v1</html>");
    expect((await sw.requete("/jeu-physique/", { method: "HEAD" })).status).toBe(200);
    sw.serveur.reseau = false;
    expect((await sw.requete("/jeu-physique/", { method: "HEAD" })).status).toBe(200);
  });
});

describe("la relecture de H1 : la copie se vérifie, et se refait si elle manque", () => {
  async function enService() {
    const { texte, nom } = swDe(FICHIERS);
    const sw = lancer(texte, { serveur: siteAvec(FICHIERS) });
    await sw.installer();
    await sw.activer();
    sw.serveur.demandes.length = 0;
    return { sw, nom };
  }

  it("« état ? » : une copie complète répond « prete »", async () => {
    const { sw } = await enService();
    expect(await sw.message({ sorte: "etat?" })).toEqual([expect.objectContaining({ sorte: "prete" })]);
    expect(sw.serveur.demandes).toEqual([]);
  });

  it("« état ? » : une copie effacée (« Ce n'est pas mon appareil » puis « C'est mon appareil ») répond « incomplete » et se refait", async () => {
    const { sw, nom } = await enService();
    await sw.caches.delete(nom);
    expect(await sw.message({ sorte: "etat?" })).toEqual([expect.objectContaining({ sorte: "incomplete" })]);
    expect(sw.caches.copies.get(nom).entrees.size).toBe(5);
    expect(sw.canal.messages.at(-1)).toMatchObject({ sorte: "prete" });
    expect(await sw.message({ sorte: "etat?" })).toEqual([expect.objectContaining({ sorte: "prete" })]);
  });

  it("« état ? » : une copie à moitié vide se complète", async () => {
    const { sw, nom } = await enService();
    sw.caches.copies.get(nom).entrees.delete("/js/interface.js");
    expect(await sw.message({ sorte: "etat?" })).toEqual([expect.objectContaining({ sorte: "incomplete" })]);
    expect(sw.serveur.demandes.map((d) => d.cle)).toEqual(["/js/interface.js"]);
  });

  it("deux « état ? » à la fois : une seule préparation", async () => {
    const { sw, nom } = await enService();
    await sw.caches.delete(nom);
    await Promise.all([sw.message({ sorte: "etat?" }), sw.message({ sorte: "etat?" })]);
    expect(sw.serveur.demandes.length).toBe(5);
  });

  it("un autre message est ignoré", async () => {
    const { sw } = await enService();
    expect(await sw.message({ sorte: "autre" })).toEqual([]);
    expect(await sw.message(null)).toEqual([]);
  });

  it("la mise en service n'efface pas les autres copies pendant qu'une autre version s'installe ou attend", async () => {
    const { texte, nom } = swDe(FICHIERS);
    const caches = new FauxCaches();
    await caches.open("archipel-copie-suivante");
    const sw = lancer(texte, { caches, serveur: siteAvec(FICHIERS) });
    await sw.installer();
    sw.registration.installing = { state: "installing" };
    await sw.activer();
    expect((await caches.keys()).sort()).toEqual(["archipel-copie-suivante", nom].sort());
    sw.registration.installing = null;
    sw.registration.waiting = { state: "installed" };
    await sw.activer();
    expect((await caches.keys()).sort()).toEqual(["archipel-copie-suivante", nom].sort());
    sw.registration.waiting = null;
    await sw.activer();
    expect(await caches.keys()).toEqual([nom]);
  });

  it("une reprise recalcule l'empreinte : une entrée retouchée dans l'ancienne copie est retéléchargée", async () => {
    const v1 = swDe(FICHIERS);
    const caches = new FauxCaches();
    const serveur = siteAvec(FICHIERS);
    await lancer(v1.texte, { caches, serveur }).installer();
    // Un script de la page réécrit une entrée de la copie, en gardant son en-tête d'empreinte.
    const entree = caches.copies.get(v1.nom).entrees.get("/js/interface.js");
    entree.octets = new TextEncoder().encode("alert('retouché')");
    const FICHIERS_V2 = { ...FICHIERS, "/jeu-physique/index.html": "<html>le jeu v2</html>" };
    serveur.fichiers.set("/jeu-physique/index.html", FICHIERS_V2["/jeu-physique/index.html"]);
    serveur.demandes.length = 0;
    const v2 = swDe(FICHIERS_V2);
    await lancer(v2.texte, { caches, serveur }).installer();
    expect(serveur.demandes.map((d) => d.cle).sort()).toEqual(["/jeu-physique/index.html", "/js/interface.js"]);
    expect(await texteDe(await caches.copies.get(v2.nom).match("/js/interface.js"))).toBe("export const v = 1;");
  });
});

describe("la relecture de H1 : la copie ne sert que les pages de jeu, et en ligne la session décide", () => {
  let sw;
  beforeEach(async () => {
    const { texte } = swDe(FICHIERS);
    sw = lancer(texte, { serveur: siteAvec(FICHIERS) });
    await sw.installer();
    await sw.activer();
    sw.serveur.fichiers.set("/js/interface.js", "export const v = 2; // le serveur est plus neuf");
    sw.serveur.demandes.length = 0;
    sw.clientsConnus.set("jeu", { url: ORIGINE + "/jeu-physique/?retour=/" });
    sw.clientsConnus.set("exercices", { url: ORIGINE + "/exercices?geste=DIST" });
    sw.clientsConnus.set("parent", { url: ORIGINE + "/parent" });
    sw.clientsConnus.set("connexion", { url: ORIGINE + "/connexion" });
    sw.clientsConnus.set("barre", { url: ORIGINE + "/exercices/" });
  });

  it("un fichier demandé par le jeu vient de la copie", async () => {
    expect(await texteDe(await sw.requete("/js/interface.js", { clientId: "jeu" }))).toBe("export const v = 1;");
    expect(sw.serveur.demandes).toEqual([]);
  });

  it("un fichier demandé par la page du parent, la connexion, /exercices (l'ancienne page, partie le 23/12/2026) ou /exercices/ vient du réseau, comme sa page", async () => {
    for (const clientId of ["parent", "connexion", "exercices", "barre"]) {
      expect(await texteDe(await sw.requete("/js/interface.js", { clientId })), clientId).toBe("export const v = 2; // le serveur est plus neuf");
    }
  });

  it("sans page connue (pas d'identifiant, page fermée), la copie", async () => {
    expect(await texteDe(await sw.requete("/js/interface.js"))).toBe("export const v = 1;");
    expect(await texteDe(await sw.requete("/js/interface.js", { clientId: "fermee" }))).toBe("export const v = 1;");
  });

  it("une page de la copie ouverte directement, en ligne, sans session : la connexion (D3)", async () => {
    sw.serveur.redirections.set("/jeu-physique/index.html", "/connexion");
    sw.serveur.redirections.set("/jeu-physique/assets/jeu-A1.js", "/connexion");
    expect((await sw.requete("/jeu-physique/index.html", { mode: "navigate" })).type).toBe("opaqueredirect");
    expect((await sw.requete("/jeu-physique/assets/jeu-A1.js", { mode: "navigate" })).type).toBe("opaqueredirect");
  });

  it("une page de la copie ouverte directement, sans réseau : la copie", async () => {
    sw.serveur.reseau = false;
    expect(await texteDe(await sw.requete("/jeu-physique/index.html", { mode: "navigate" }))).toBe("<html>le jeu v1</html>");
  });

  it("une page dont le corps se coupe en route : celle de la copie", async () => {
    sw.serveur.coupes.add("/jeu-physique/index.html");
    expect(await texteDe(await sw.requete("/jeu-physique/index.html", { mode: "navigate" }))).toBe("<html>le jeu v1</html>");
  });
});

describe("le service worker d'arrêt", () => {
  it("prend la main sans attendre, efface les copies, se désinscrit, et n'intervient sur rien", async () => {
    const caches = new FauxCaches();
    await caches.open("archipel-copie-v1");
    await caches.open("autre-chose");
    const sw = lancer(ARRET, { caches });
    await sw.installer();
    expect(sw.etat.sauteLAttente).toBe(1);
    await sw.activer();
    expect(await caches.keys()).toEqual(["autre-chose"]);
    expect(sw.etat.desinscrit).toBe(1);
    expect(sw.ecouteurs.fetch).toBeUndefined();
  });

  it("à « état ? », répond « arret », efface de nouveau et se désinscrit de nouveau (la page l'a réinscrit)", async () => {
    const caches = new FauxCaches();
    const sw = lancer(ARRET, { caches });
    await sw.installer();
    await sw.activer();
    await caches.open("archipel-copie-revenue");
    expect(await sw.message({ sorte: "etat?" })).toEqual([{ sorte: "arret" }]);
    expect(await caches.keys()).toEqual([]);
    expect(sw.etat.desinscrit).toBe(2);
  });
});

describe("fabriquer", () => {
  let dossier;
  beforeEach(() => { dossier = mkdtempSync(join(tmpdir(), "hors-ligne-")); });
  afterEach(() => rmSync(dossier, { recursive: true, force: true }));
  const ecrire = (chemin, texte) => { mkdirSync(join(dossier, chemin, ".."), { recursive: true }); writeFileSync(join(dossier, chemin), texte); };

  it("lit un dossier : chaque fichier avec l'empreinte de son contenu", () => {
    ecrire("dist/index.html", "a");
    ecrire("dist/assets/x.js", "b");
    expect(lireUnDossier(join(dossier, "dist"))).toEqual([
      { chemin: "assets/x.js", empreinte: empreinte("b") },
      { chemin: "index.html", empreinte: empreinte("a") },
    ]);
  });

  it("écrit dist/sw.js : la liste du jeu et des modules communs (plus rien de l'ancienne appli, depuis le 23/12/2026)", () => {
    ecrire("dist/index.html", "<html>jeu</html>");
    ecrire("dist/sw.js", "l'ancien");
    ecrire("client/index.html", "<html>ex</html>");
    ecrire("client/connexion.html", "non");
    ecrire("client/js/interface.js", "export {}");
    ecrire("commun/journal.js", "export {}");
    const { version, nombre } = fabriquer({ dist: join(dossier, "dist"), appli: join(dossier, "client"), commun: join(dossier, "commun") });
    expect(nombre).toBe(2);
    const texte = readFileSync(join(dossier, "dist", "sw.js"), "utf8");
    expect(texte).toContain(`"archipel-copie-" + VERSION`);
    expect(texte).toContain(JSON.stringify(version));
    for (const chemin of ["/jeu-physique/index.html", "/commun/journal.js"]) expect(texte).toContain(`"${chemin}"`);
    // (« /exercices » reste écrit dans les règles recopiées : elles renvoient cette adresse au jeu.)
    expect(texte).not.toContain(`"/js/interface.js"`);
    expect(texte).not.toContain("connexion.html");
    expect(() => new Function(texte)).not.toThrow();
  });

  it("avec « arret », écrit le service worker d'arrêt", () => {
    ecrire("dist/index.html", "x");
    fabriquer({ dist: join(dossier, "dist"), appli: join(dossier, "client"), commun: join(dossier, "commun"), arret: true });
    expect(readFileSync(join(dossier, "dist", "sw.js"), "utf8")).toBe(ARRET);
  });
});
