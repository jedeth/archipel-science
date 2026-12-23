// Les essais de chez-l-hote.js (tranche E2, 10 décembre 2026) : la séance lit et écrit la
// progression de l'appli, comme l'appli elle-même, sans jamais rien perdre ni mêler deux comptes.
// Le faux hôte ci-dessous suit les règles de la route PUT /api/progression du vrai serveur
// (olympiade/serveur.js) : l'en-tête du compte, la base, le 409 qui rend la version du serveur.
import { describe, it, expect } from "vitest";
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { fabriquerItem } from "../olympiade/gabarits.js";
import { ENTETE_DU_COMPTE as ENTETE_DE_L_APPLI } from "../../../olympiade/client/js/compte-de-la-page.js";
// Les clés que l'ancienne page des exercices écrivait dans le carnet (olympiade/client/js/stockage.js, parti
// avec elle le 23/12/2026) : elles restent sur les appareils mis à jour, et le jeu les lit encore. Écrites ici
// en toutes lettres, comme elles l'étaient.
const cleLocale = (compte) => `algebre.progression.${compte}`;
const CLE_ATTENTE = "algebre.envoiEnAttente";
const cleDeLAttente = (compte) => `${CLE_ATTENTE}.${compte}`;
import { CLE_DU_JOUEUR } from "../lib/journal.js";
import { progressionNeuve, COMPETENCES_DE_LA_SEANCE } from "./seance.js";
import {
  creerLaSeanceChezLHote, cleDesReponses, messageDeLEtat, ETATS, ENTETE_DU_COMPTE, ENTETE_DE_LA_BASE,
  ESSAIS_SUR_UN_CONFLIT, REPONSES_GARDEES_AU_PLUS, cleDeLaCopieDesExercices, envoyerLesReponsesGardees, cleDesExercicesEnAttente,
} from "./chez-l-hote.js";

// Une copie profonde : le faux hôte ne doit jamais partager un objet avec la séance.
const copie = (valeur) => JSON.parse(JSON.stringify(valeur));

/*
  Le faux hôte. Ses réglages, modifiables pendant un essai :
    connecte     : { identifiant, role } du compte de la session, ou null (personne) ;
    fichiers     : les progressions rangées, par compte ;
    pannes       : les N prochains appels échouent (pas de réseau) ;
    accusePerdu  : les N prochaines écritures sont faites, mais la réponse se perd en route ;
    avantEcriture: appelée avant chaque écriture (l'appli qui écrit dans un autre onglet) ;
    lenteurMs    : le temps que met l'hôte à répondre.
  Il note chaque appel (appels) et le plus grand nombre d'appels en vol à la fois (enVolMax).
*/
function fauxHote({ connecte = { identifiant: "come", role: "eleve" }, fichiers = {} } = {}) {
  const hote = { connecte, fichiers, appels: [], enVol: 0, enVolMax: 0, pannes: 0, accusePerdu: 0, avantEcriture: null, lenteurMs: 0 };
  const repondre = (status, corps) => ({ status, ok: status >= 200 && status < 300, json: async () => copie(corps) });
  hote.chercher = async (adresse, options = {}) => {
    const methode = options.method ?? "GET";
    const entetes = options.headers ?? {};
    hote.appels.push({ methode, adresse, entetes, corps: options.body === undefined ? null : JSON.parse(options.body) });
    hote.enVol += 1;
    hote.enVolMax = Math.max(hote.enVolMax, hote.enVol);
    try {
      if (hote.lenteurMs > 0) await new Promise((tenir) => setTimeout(tenir, hote.lenteurMs));
      if (hote.pannes > 0) {
        hote.pannes -= 1;
        throw new TypeError("Failed to fetch");
      }
      if (adresse === "/api/compte") return hote.connecte ? repondre(200, hote.connecte) : repondre(401, { erreur: "Non connecté." });
      if (hote.connecte === null) return repondre(401, { erreur: "Non connecté." });
      const qui = hote.connecte.identifiant;
      if (adresse === "/api/progression" && methode === "GET") return repondre(200, hote.fichiers[qui] ?? {});
      if (adresse === "/api/progression" && methode === "PUT") {
        if (hote.avantEcriture) hote.avantEcriture(hote);
        const annonce = entetes["X-Progression-Compte"];
        if (annonce === undefined) return repondre(400, { erreur: "L'en-tête manque." });
        if (annonce !== qui) return repondre(403, { erreur: "autre-compte" });
        const actuel = hote.fichiers[qui];
        if (actuel !== undefined && (actuel.modifieLe ?? "") !== (entetes["X-Progression-Base"] ?? "")) return repondre(409, actuel);
        hote.fichiers[qui] = JSON.parse(options.body);
        if (hote.accusePerdu > 0) {
          hote.accusePerdu -= 1;
          throw new TypeError("Failed to fetch");
        }
        return repondre(200, { ok: true });
      }
      if (adresse === "/api/progression/copie-de-l-appli" && methode === "POST") {
        const annonce = entetes["X-Progression-Compte"];
        if (annonce !== qui) return repondre(403, { erreur: "autre-compte" });
        const locale = JSON.parse(options.body);
        const actuel = hote.fichiers[qui];
        let gardee = locale;
        if (actuel !== undefined) {
          const [gagne, perd] = (locale.modifieLe ?? "") > (actuel.modifieLe ?? "") ? [locale, actuel] : [actuel, locale];
          const dates = new Set(gagne.historique.map((t) => t.date));
          gardee = { ...gagne, historique: [...gagne.historique, ...perd.historique.filter((t) => !dates.has(t.date))].sort((x, y) => x.date.localeCompare(y.date)) };
        }
        gardee.modifieLe = "2026-12-23T23:00:00.000Z";
        hote.fichiers[qui] = gardee;
        return repondre(200, gardee);
      }
      return repondre(404, {});
    } finally {
      hote.enVol -= 1;
    }
  };
  return hote;
}

// Un faux carnet du navigateur (localStorage).
function fauxCarnet(depart = {}) {
  const donnees = { ...depart };
  return {
    donnees,
    getItem: (cle) => (cle in donnees ? donnees[cle] : null),
    setItem: (cle, valeur) => { donnees[cle] = String(valeur); },
    removeItem: (cle) => { delete donnees[cle]; },
  };
}

// Le carnet sans la copie de la progression que la séance garde depuis le 23/12/2026 (le retrait de
// l'ancienne appli) : les essais d'avant regardaient s'il ne restait rien à envoyer.
const sansLaCopie = (donnees) => Object.fromEntries(Object.entries(donnees).filter(([cle]) => !cle.startsWith("algebre.progression.")));

// Une horloge qui avance d'une seconde à chaque lecture.
function fausseHorloge() {
  let secondes = 0;
  return () => new Date(Date.UTC(2026, 11, 10, 9, 0, secondes++)).toISOString();
}

// Une réponse de la séance, comme l'écran la donne.
let rang = 0;
function reponse(id = "vec-milieu", verdict = "juste", erreur = null) {
  rang += 1;
  const item = fabriquerItem(GABARIT_VECTEUR[id], 1000 + rang, "saisie");
  return { item, jugement: { verdict, erreur }, tempsMs: 7000, date: new Date(Date.UTC(2026, 11, 10, 8, 0, rang)).toISOString() };
}

// Une progression complète, comme l'appli en écrit.
function progressionDeLAppli() {
  return {
    version: 2, modifieLe: "2026-12-09T18:00:00.000Z", nomApp: null, serie: 3,
    competences: { DIST: { tentatives: [{ juste: true, code: null, temps: 5000, mode: "trous", date: "2026-12-09T17:59:00.000Z", forme: "nue" }] } },
    historique: [{ gabarit: "dist-1", coefficients: { a: 1 }, juste: true, code: null, temps: 5000, date: "2026-12-09T17:59:00.000Z", forme: "nue" }],
    sessions: [{ date: "2026-12-09" }], niveauxOuverts: [1, 2], creature: { nom: "Pif", stade: 2 },
    defis: { records: {}, parties: [] }, physique: {}, routage_en_cours: null, validees: { DIST: "2026-12-01T10:00:00.000Z" },
  };
}

// Ouvre une séance chez un faux hôte.
async function ouvrir(hote, { carnet = fauxCarnet(), retour = "/", horloge = fausseHorloge(), connu } = {}) {
  const seance = creerLaSeanceChezLHote({ chercher: hote.chercher, carnet, retour, horloge, connu });
  await seance.ouvrir();
  return seance;
}

const ecritures = (hote) => hote.appels.filter((a) => a.methode === "PUT");
const vecDe = (p) => Object.keys(p.competences).filter((c) => c.startsWith("vec-"));

describe("les en-têtes", () => {
  it("sont ceux de l'appli", () => {
    expect(ENTETE_DU_COMPTE).toBe(ENTETE_DE_L_APPLI);
    expect(ENTETE_DE_LA_BASE).toBe("X-Progression-Base");
  });
});

describe("quand rien ne s'enregistre", () => {
  it("sans hôte : aucun appel au réseau, la séance se joue en mémoire", async () => {
    const hote = fauxHote();
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { retour: null, carnet });
    expect(seance.etat).toBe(ETATS.SANS_HOTE);
    await seance.ranger(reponse());
    expect(hote.appels).toEqual([]);
    expect(sansLaCopie(carnet.donnees)).toEqual({});
    // La séance tient compte de la réponse pour choisir la suivante.
    expect(seance.vue().historique).toHaveLength(1);
  });

  it("personne de connecté : on ne lit ni n'écrit la progression", async () => {
    const hote = fauxHote({ connecte: null });
    const seance = await ouvrir(hote);
    expect(seance.etat).toBe(ETATS.PERSONNE);
    await seance.ranger(reponse());
    expect(hote.appels.map((a) => a.adresse)).toEqual(["/api/compte"]);
  });

  it("connecté en parent : on ne lit ni n'écrit sa progression", async () => {
    const hote = fauxHote({ connecte: { identifiant: "jerome", role: "parent" }, fichiers: { jerome: progressionDeLAppli() } });
    const avant = copie(hote.fichiers.jerome);
    const seance = await ouvrir(hote);
    expect(seance.etat).toBe(ETATS.PARENT);
    await seance.ranger(reponse());
    expect(hote.appels.map((a) => a.adresse)).toEqual(["/api/compte"]);
    expect(hote.fichiers.jerome).toEqual(avant);
  });

  it("l'hôte ne répond pas : on joue, et on lui redemande à chaque réponse ; s'il revient, les réponses partent (relecture de E2)", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 2; // l'ouverture, et le nouvel essai de la première réponse
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.INJOIGNABLE);
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.INJOIGNABLE);
    expect(ecritures(hote)).toEqual([]);
    expect(carnet.donnees).toEqual({}, "le compte n'est pas connu : rien dans le carnet");
    expect(seance.vue().competences["vec-milieu"].tentatives).toHaveLength(1);
    // L'hôte répond de nouveau : la réponse suivante emporte aussi la première.
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
  });

  it("l'hôte ne répond pas, puis « Encore une séance » : on lui redemande", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 1;
    const seance = await ouvrir(hote);
    expect(seance.etat).toBe(ETATS.INJOIGNABLE);
    await seance.relancer();
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(seance.compte).toBe("come");
  });

  it("les réponses jouées sans personne de connecté, ou par un parent, ne sont jamais données à un enfant ensuite", async () => {
    for (const connecte of [null, { identifiant: "jerome", role: "parent" }]) {
      const hote = fauxHote({ connecte, fichiers: { come: progressionDeLAppli() } });
      const seance = await ouvrir(hote);
      await seance.ranger(reponse("vec-milieu"));
      hote.connecte = { identifiant: "come", role: "eleve" };
      await seance.relancer();
      await seance.ranger(reponse("vec-somme"));
      expect(hote.fichiers.come.historique.map((t) => t.gabarit), JSON.stringify(connecte)).toEqual(connecte === null ? ["dist-1", "vec-somme"] : ["dist-1"]);
    }
  });

  it("une progression d'une forme inconnue n'est jamais écrite", async () => {
    const vieille = { ...progressionDeLAppli(), version: 1 };
    const hote = fauxHote({ fichiers: { come: vieille } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.ILLISIBLE);
    await seance.ranger(reponse());
    expect(ecritures(hote)).toEqual([]);
    expect(hote.fichiers.come).toEqual(vieille);
    expect(sansLaCopie(carnet.donnees)).toEqual({});
    expect(seance.vue().historique).toHaveLength(1);
  });
});

describe("un élève connecté", () => {
  it("sans progression : le jeu en écrit une neuve, avec sa réponse", async () => {
    const hote = fauxHote();
    const seance = await ouvrir(hote);
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(seance.compte).toBe("come");
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    const [envoi] = ecritures(hote);
    expect(envoi.entetes["X-Progression-Compte"]).toBe("come");
    expect(envoi.entetes["X-Progression-Base"]).toBe("");
    expect(envoi.entetes["Content-Type"]).toBe("application/json");
    const p = hote.fichiers.come;
    expect(Object.keys(p).sort()).toEqual(Object.keys(progressionNeuve()).sort());
    expect(p.version).toBe(2);
    expect(p.competences["vec-somme"].tentatives).toHaveLength(1);
    expect(p.serie).toBe(1);
    expect(typeof p.modifieLe).toBe("string");
  });

  it("avec la progression de l'appli : il n'en change que la fenêtre de ses compétences, l'historique, la série et la date", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const seance = await ouvrir(hote);
    await seance.ranger(reponse("vec-milieu"));
    await seance.ranger(reponse("vec-point", "faux", "SIGNE"));
    const avant = progressionDeLAppli();
    const apres = hote.fichiers.come;
    const sansCeQueLeJeuTouche = (p) => {
      const reste = copie(p);
      for (const cle of ["historique", "serie", "modifieLe"]) delete reste[cle];
      for (const code of COMPETENCES_DE_LA_SEANCE) delete reste.competences[code];
      return reste;
    };
    expect(sansCeQueLeJeuTouche(apres)).toEqual(sansCeQueLeJeuTouche(avant));
    expect(apres.historique[0]).toEqual(avant.historique[0]);
    expect(apres.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-point"]);
    expect(apres.competences["vec-point"].tentatives[0].code).toBe("SIGNE");
    expect(apres.serie).toBe(0);
    // Le second envoi part de la version que le premier a écrite.
    const [premier, second] = ecritures(hote);
    expect(premier.entetes["X-Progression-Base"]).toBe(avant.modifieLe);
    expect(second.entetes["X-Progression-Base"]).toBe(premier.corps.modifieLe);
  });

  it("tire la séance d'après la progression du serveur", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const seance = await ouvrir(hote);
    expect(seance.vue().historique[0].gabarit).toBe("dist-1");
    // La vue est une copie : la modifier ne touche à rien.
    seance.vue().historique.length = 0;
    expect(seance.vue().historique).toHaveLength(1);
  });
});

describe("la progression a changé ailleurs (409)", () => {
  it("le jeu reprend la version du serveur et y range de nouveau sa réponse : rien n'est perdu, ni d'un côté ni de l'autre", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const seance = await ouvrir(hote);
    // L'appli, dans un autre onglet, enregistre une réponse de DIST.
    const ailleurs = hote.fichiers.come;
    ailleurs.competences.DIST.tentatives.push({ juste: false, code: "SIGNE", temps: 4000, mode: "trous", date: "2026-12-10T07:00:00.000Z", forme: "nue" });
    ailleurs.historique.push({ gabarit: "dist-2", coefficients: { a: 2 }, juste: false, code: "SIGNE", temps: 4000, date: "2026-12-10T07:00:00.000Z", forme: "nue" });
    ailleurs.serie = 0;
    ailleurs.modifieLe = "2026-12-10T07:00:01.000Z";
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    const p = hote.fichiers.come;
    expect(p.competences.DIST.tentatives).toHaveLength(2);
    expect(p.historique.map((t) => t.gabarit)).toEqual(["dist-1", "dist-2", "vec-milieu"]);
    expect(p.serie).toBe(1);
    expect(ecritures(hote).map((e) => e.entetes["X-Progression-Base"])).toEqual(["2026-12-09T18:00:00.000Z", "2026-12-10T07:00:01.000Z"]);
  });

  it(`après ${ESSAIS_SUR_UN_CONFLIT} conflits de suite, les réponses attendent, et partent avec la suivante`, async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    let n = 0;
    hote.avantEcriture = (h) => { h.fichiers.come.modifieLe = `2026-12-10T07:00:0${n++}.000Z`; };
    await seance.ranger(reponse("vec-milieu"));
    expect(ecritures(hote)).toHaveLength(ESSAIS_SUR_UN_CONFLIT);
    expect(seance.etat).toBe(ETATS.EN_ATTENTE);
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(1);
    hote.avantEcriture = null;
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
    expect(sansLaCopie(carnet.donnees)).toEqual({});
  });

  it("une version du serveur illisible, rendue par un 409, arrête l'écriture sans rien perdre", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.fichiers.come = { ...progressionDeLAppli(), version: 3, modifieLe: "2026-12-10T07:00:00.000Z" };
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.ILLISIBLE);
    expect(hote.fichiers.come.version).toBe(3);
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(1);
    await seance.ranger(reponse("vec-somme"));
    expect(ecritures(hote)).toHaveLength(1);
  });
});

describe("le réseau tombe", () => {
  it("les réponses sont gardées sur l'appareil, au nom du compte, et partent à la séance suivante", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.pannes = 2;
    await seance.ranger(reponse("vec-milieu"));
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.EN_ATTENTE);
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(2);
    expect(hote.fichiers.come.historique).toHaveLength(1);
    // La séance suivante, plus tard, sur le même appareil.
    const suivante = await ouvrir(hote, { carnet });
    expect(suivante.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
    expect(sansLaCopie(carnet.donnees)).toEqual({});
  });

  it("la lecture de la progression a échoué : les réponses attendent, et partent dès que l'hôte répond", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    // api/compte répond ; la première lecture de api/progression échoue.
    const chercher = hote.chercher;
    let luUneFois = false;
    hote.chercher = async (adresse, options = {}) => {
      if (adresse === "/api/progression" && (options.method ?? "GET") === "GET" && !luUneFois) {
        luUneFois = true;
        throw new TypeError("Failed to fetch");
      }
      return chercher(adresse, options);
    };
    const seance = await ouvrir(hote);
    expect(seance.etat).toBe(ETATS.EN_ATTENTE);
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu"]);
  });

  it("une écriture faite dont l'accusé s'est perdu n'est pas rangée deux fois", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const seance = await ouvrir(hote);
    hote.accusePerdu = 1;
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.EN_ATTENTE);
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
    expect(hote.fichiers.come.competences["vec-milieu"].tentatives).toHaveLength(1);
  });

  it("une écriture faite dont l'accusé s'est perdu, retrouvée dans le carnet à la séance suivante, n'est pas rangée deux fois", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.accusePerdu = 1;
    await seance.ranger(reponse("vec-milieu"));
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(1);
    const suivante = await ouvrir(hote, { carnet });
    expect(suivante.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu"]);
    expect(sansLaCopie(carnet.donnees)).toEqual({});
  });

  it("deux réponses rapprochées, la seconde pendant l'envoi de la première : un seul envoi en vol à la fois, et les deux arrivent", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const seance = await ouvrir(hote);
    hote.lenteurMs = 30;
    const a = seance.ranger(reponse("vec-milieu"));
    // On attend que le premier envoi soit parti : la seconde réponse arrive pendant qu'il vole.
    await new Promise((tenir) => setTimeout(tenir, 10));
    expect(hote.enVol).toBe(1);
    const b = seance.ranger(reponse("vec-somme"));
    await Promise.all([a, b]);
    expect(hote.enVolMax).toBe(1);
    expect(ecritures(hote)[0].corps.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu"]);
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
  });

  it(`garde au plus ${REPONSES_GARDEES_AU_PLUS} réponses sur l'appareil`, async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.pannes = Infinity;
    for (let i = 0; i < REPONSES_GARDEES_AU_PLUS + 5; i++) await seance.ranger(reponse("vec-milieu"));
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(REPONSES_GARDEES_AU_PLUS);
  });
});

describe("la date et les effacements (relecture de E2)", () => {
  it("la date envoyée ne recule jamais derrière celle de la version lue, même avec une horloge en retard", async () => {
    const enAvance = { ...progressionDeLAppli(), modifieLe: "2099-01-01T00:00:00.000Z" };
    const hote = fauxHote({ fichiers: { come: enAvance } });
    const seance = await ouvrir(hote);
    await seance.ranger(reponse("vec-milieu"));
    await seance.ranger(reponse("vec-somme"));
    const dates = ecritures(hote).map((e) => e.corps.modifieLe);
    expect(dates[0] > "2099-01-01T00:00:00.000Z").toBe(true);
    expect(dates[1] > dates[0]).toBe(true);
  });

  it("une réponse gardée, plus ancienne qu'une réinitialisation du parent, ne repart pas", async () => {
    const carnet = fauxCarnet();
    const vieilles = [reponse("vec-milieu"), reponse("vec-somme")].map(({ item, ...reste }) => ({ item: { gabarit: item.gabarit, coefficients: item.coefficients }, ...reste }));
    carnet.setItem(cleDesReponses("come"), JSON.stringify(vieilles));
    // Le parent a tout réinitialisé après ces réponses (le serveur laisse une marque datée).
    const reinitialisee = { ...progressionDeLAppli(), competences: {}, historique: [], serie: 0, effacements: { tout: "2026-12-10T08:30:00.000Z" } };
    const hote = fauxHote({ fichiers: { come: reinitialisee } });
    const seance = await ouvrir(hote, { carnet });
    expect(ecritures(hote)).toEqual([]);
    expect(cleDesReponses("come") in carnet.donnees).toBe(false);
    // Une réponse d'après la réinitialisation part, elle.
    const neuve = { ...reponse("vec-point"), date: "2026-12-10T09:00:00.000Z" };
    await seance.ranger(neuve);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["vec-point"]);
    expect(hote.fichiers.come.effacements).toEqual({ tout: "2026-12-10T08:30:00.000Z" });
  });

  it("une compétence réinitialisée par le parent, ou une remise à neuf, écarte aussi ses vieilles réponses", async () => {
    const vieilles = [reponse("vec-milieu"), reponse("vec-somme")].map(({ item, ...reste }) => ({ item: { gabarit: item.gabarit, coefficients: item.coefficients }, ...reste }));
    for (const [marque, restent] of [[{ effacements: { competences: { "vec-milieu": "2026-12-10T08:30:00.000Z" } } }, ["dist-1", "vec-somme"]], [{ neuveDepuis: "2026-12-10T08:30:00.000Z" }, ["dist-1"]]]) {
      const carnet = fauxCarnet({ [cleDesReponses("come")]: JSON.stringify(vieilles) });
      const hote = fauxHote({ fichiers: { come: { ...progressionDeLAppli(), ...marque } } });
      await ouvrir(hote, { carnet });
      expect(hote.fichiers.come.historique.map((t) => t.gabarit), JSON.stringify(marque)).toEqual(restent);
    }
  });
});

describe("deux séances ouvertes sur le même appareil (relecture de E2)", () => {
  it("l'une n'efface pas du carnet les réponses que l'autre n'a pas encore envoyées", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const premiere = await ouvrir(hote, { carnet });
    const seconde = await ouvrir(hote, { carnet });
    hote.pannes = 1;
    await premiere.ranger(reponse("vec-milieu")); // pas de réseau : elle attend dans le carnet
    expect(premiere.etat).toBe(ETATS.EN_ATTENTE);
    await seconde.ranger(reponse("vec-somme")); // en ligne : elle part, et la seconde écrit le carnet
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")]).map((r) => r.item.gabarit)).toEqual(["vec-milieu"]);
    // La première séance est fermée sans avoir renvoyé. La suivante emporte sa réponse.
    await ouvrir(hote, { carnet });
    expect(hote.fichiers.come.historique.map((t) => t.gabarit).sort()).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
    expect(cleDesReponses("come") in carnet.donnees).toBe(false);
  });
});

describe("la session change en cours de séance", () => {
  it("un autre enfant s'est connecté (403) : rien n'est écrit chez lui, les réponses restent gardées au nom du premier", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli(), saul: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.connecte = { identifiant: "saul", role: "eleve" };
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.AUTRE_COMPTE);
    await seance.ranger(reponse("vec-somme"));
    expect(ecritures(hote)).toHaveLength(1);
    expect(hote.fichiers.saul).toEqual(progressionDeLAppli());
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(2);
    expect(cleDesReponses("saul") in carnet.donnees).toBe(false);
    // Côme se reconnecte : ses réponses partent, chez lui.
    hote.connecte = { identifiant: "come", role: "eleve" };
    await ouvrir(hote, { carnet });
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
  });

  it("la session a expiré (401) : on n'écrit plus, les réponses restent gardées", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.connecte = null;
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.DECONNECTE);
    await seance.ranger(reponse("vec-somme"));
    expect(ecritures(hote)).toHaveLength(1);
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(2);
  });

  it("les réponses gardées pour un autre compte ne partent pas sous celui-ci", async () => {
    const carnet = fauxCarnet();
    const gardees = [reponse("vec-milieu")].map(({ item, ...reste }) => ({ item: { gabarit: item.gabarit, coefficients: item.coefficients }, ...reste }));
    carnet.setItem(cleDesReponses("saul"), JSON.stringify(gardees));
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    await ouvrir(hote, { carnet });
    expect(ecritures(hote)).toEqual([]);
    expect(JSON.parse(carnet.donnees[cleDesReponses("saul")])).toHaveLength(1);
  });
});

describe("la façon de répondre (tranche E3)", () => {
  it("est gardée avec la réponse sur l'appareil, et rangée dans le mode de la réponse", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.pannes = 1;
    const chasse = reponse("vec-milieu", "faux", "DEMI-VECTEUR");
    chasse.item.facon = "chasse";
    await seance.ranger(chasse);
    const [gardee] = JSON.parse(carnet.donnees[cleDesReponses("come")]);
    expect(gardee.item).toEqual({ gabarit: "vec-milieu", coefficients: chasse.item.coefficients, facon: "chasse" });
    const tuiles = reponse("vec-somme");
    tuiles.item.facon = "tuiles";
    await seance.ranger(tuiles);
    expect(hote.fichiers.come.competences["vec-milieu"].tentatives.map((t) => t.mode)).toEqual(["chasse"]);
    expect(hote.fichiers.come.competences["vec-somme"].tentatives.map((t) => t.mode)).toEqual(["tuiles"]);
  });

  it("une réponse gardée par E2, sans façon, se range dans les trous : rien ne se perd au passage", async () => {
    const ancienne = reponse("vec-milieu");
    const gardees = [{ item: { gabarit: "vec-milieu", coefficients: ancienne.item.coefficients }, jugement: ancienne.jugement, tempsMs: 7000, date: ancienne.date }];
    const carnet = fauxCarnet({ [cleDesReponses("come")]: JSON.stringify(gardees) });
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    await ouvrir(hote, { carnet });
    expect(hote.fichiers.come.competences["vec-milieu"].tentatives.map((t) => t.mode)).toEqual(["trous"]);
    expect(sansLaCopie(carnet.donnees)).toEqual({});
  });

  it("une réponse gardée avec une façon inconnue est laissée de côté", async () => {
    const abimee = reponse("vec-milieu");
    const gardees = [{ item: { gabarit: "vec-milieu", coefficients: abimee.item.coefficients, facon: "qcm" }, jugement: abimee.jugement, tempsMs: 7000, date: abimee.date }];
    const carnet = fauxCarnet({ [cleDesReponses("come")]: JSON.stringify(gardees) });
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    await ouvrir(hote, { carnet });
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1"]);
  });
});

describe("le carnet", () => {
  it("laisse de côté les réponses gardées abîmées, et envoie les bonnes", async () => {
    const bonne = reponse("vec-milieu");
    const gardees = [
      { item: { gabarit: bonne.item.gabarit, coefficients: bonne.item.coefficients }, jugement: bonne.jugement, tempsMs: 7000, date: bonne.date },
      null, 3, "texte",
      { item: { gabarit: "vec-egaux", coefficients: {} }, jugement: { verdict: "juste", erreur: null }, tempsMs: 1, date: bonne.date },
      { item: { gabarit: "vec-milieu", coefficients: {} }, jugement: { verdict: "illisible", erreur: null }, tempsMs: 1, date: bonne.date },
      { item: { gabarit: "vec-milieu", coefficients: {} }, jugement: { verdict: "juste", erreur: null }, tempsMs: 1, date: "2026-02-30T08:00:00.000Z" },
      { item: { gabarit: "vec-milieu", coefficients: {} }, jugement: { verdict: "juste", erreur: null }, tempsMs: "vite", date: bonne.date },
    ];
    const carnet = fauxCarnet({ [cleDesReponses("come")]: JSON.stringify(gardees) });
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    await ouvrir(hote, { carnet });
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu"]);
    expect(sansLaCopie(carnet.donnees)).toEqual({});
  });

  it("un carnet qui n'est pas du JSON, ou qui refuse d'écrire, ne casse rien", async () => {
    const carnet = fauxCarnet({ [cleDesReponses("come")]: "{pas du json" });
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    const plein = { getItem: () => null, setItem: () => { throw new Error("plein"); }, removeItem: () => { throw new Error("plein"); } };
    const autre = await ouvrir(fauxHote({ fichiers: { come: progressionDeLAppli() } }), { carnet: plein });
    await autre.ranger(reponse("vec-milieu"));
    expect(autre.etat).toBe(ETATS.ENREGISTRE);
  });
});

describe("sans réseau, sur un appareil rattaché (route A, H3, § 5.7)", () => {
  // Un appareil rattaché à Côme : le jeu l'a écrit dans le carnet (« Oui, c'est le mien »).
  const rattache = (plus = {}) => fauxCarnet({ [CLE_DU_JOUEUR]: "come", ...plus });
  const gardees = (carnet, qui = "come") => JSON.parse(carnet.donnees[cleDesReponses(qui)] ?? "[]").map((r) => r.item.gabarit);

  it("la clé de la copie locale des exercices est celle de la page des exercices", () => {
    expect(cleDeLaCopieDesExercices("come")).toBe(cleLocale("come"));
  });

  // Relecture de H3 : la règle du journal, « une panne ne dit pas que le joueur est parti ».
  it("Saül était connecté pendant la visite (le dépôt le sait), l'hôte ne répond plus : la séance reste la sienne", async () => {
    const hote = fauxHote({ connecte: { identifiant: "saul", role: "eleve" }, fichiers: { come: progressionDeLAppli(), saul: progressionDeLAppli() } });
    hote.pannes = 99;
    const carnet = rattache({ [cleLocale("saul")]: JSON.stringify(progressionDeLAppli()) });
    const seance = await ouvrir(hote, { carnet, connu: () => ({ compte: "saul", role: "eleve" }) });
    expect(seance.etat).toBe(ETATS.SANS_RESEAU);
    expect(seance.compte).toBe("saul");
    expect(messageDeLEtat(seance.etat, seance.compte)).toContain("au nom de saul");
    await seance.ranger(reponse("vec-milieu"));
    expect(gardees(carnet, "saul")).toEqual(["vec-milieu"]);
    expect(gardees(carnet, "come")).toEqual([]);
    hote.pannes = 0;
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.saul.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1"]);
  });

  it("un parent était connecté pendant la visite, l'hôte ne répond plus : rien n'est gardé, au nom de personne", async () => {
    const hote = fauxHote({ connecte: { identifiant: "jerome", role: "parent" }, fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 99;
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet, connu: () => ({ compte: "jerome", role: "parent" }) });
    expect(seance.etat).toBe(ETATS.PARENT);
    await seance.ranger(reponse("vec-milieu"));
    expect(gardees(carnet, "come")).toEqual([]);
    expect(gardees(carnet, "jerome")).toEqual([]);
  });

  it("l'hôte dit que personne n'est connecté (401) : le propriétaire, même si le dépôt connaissait Saül", async () => {
    const hote = fauxHote({ connecte: null, fichiers: { come: progressionDeLAppli() } });
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet, connu: () => ({ compte: "saul", role: "eleve" }) });
    expect(seance.etat).toBe(ETATS.AU_PROPRIETAIRE);
    expect(seance.compte).toBe("come");
  });

  it("l'hôte ne répond pas à l'ouverture : la séance est celle du propriétaire, ses réponses vont dans son carnet", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 99;
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.SANS_RESEAU);
    expect(seance.compte).toBe("come");
    await seance.ranger(reponse("vec-milieu"));
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.SANS_RESEAU);
    expect(gardees(carnet)).toEqual(["vec-milieu", "vec-somme"]);
    expect(ecritures(hote)).toEqual([]);
  });

  it("on redemande à l'hôte à chaque réponse : dès qu'il nomme le propriétaire, tout part", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 2; // l'ouverture, et la redemande de la première réponse
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet });
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.SANS_RESEAU);
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
    expect(carnet.donnees[cleDesReponses("come")]).toBeUndefined();
  });

  it("le réseau revient, mais c'est un autre enfant qui est connecté : les réponses du propriétaire attendent", async () => {
    const hote = fauxHote({ connecte: { identifiant: "saul", role: "eleve" }, fichiers: { come: progressionDeLAppli(), saul: progressionDeLAppli() } });
    hote.pannes = 2;
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet });
    await seance.ranger(reponse("vec-milieu"));
    // Jouée avant que l'hôte réponde : elle est au propriétaire (la règle du journal du jeu).
    await seance.ranger(reponse("vec-somme"));
    expect(seance.compte).toBe("saul");
    // La suivante est jouée sous le compte de Saul : elle est à lui.
    await seance.ranger(reponse("vec-point"));
    expect(gardees(carnet, "come")).toEqual(["vec-milieu", "vec-somme"]);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1"]);
    expect(hote.fichiers.saul.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-point"]);
  });

  it("personne n'est connecté (la session s'est éteinte) : les réponses vont au carnet du propriétaire, et partent à sa connexion", async () => {
    const hote = fauxHote({ connecte: null, fichiers: { come: progressionDeLAppli() } });
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.AU_PROPRIETAIRE);
    expect(seance.compte).toBe("come");
    await seance.ranger(reponse("vec-milieu"));
    expect(gardees(carnet)).toEqual(["vec-milieu"]);
    hote.connecte = { identifiant: "come", role: "eleve" }; // Côme s'est connecté dans un autre onglet
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
  });

  it("un appareil non rattaché ne change pas : en mémoire seulement, et personne n'est connecté, rien n'est gardé", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 99;
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.INJOIGNABLE);
    await seance.ranger(reponse());
    expect(sansLaCopie(carnet.donnees)).toEqual({});
    const sansPersonne = await ouvrir(fauxHote({ connecte: null }), { carnet });
    expect(sansPersonne.etat).toBe(ETATS.PERSONNE);
  });

  it("les questions se choisissent sur la copie des exercices du propriétaire, si la séance sait la lire", async () => {
    const hote = fauxHote();
    hote.pannes = 99;
    const locale = progressionDeLAppli();
    const seance = await ouvrir(hote, { carnet: rattache({ [cleLocale("come")]: JSON.stringify(locale) }) });
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.vue().historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu"]);
    expect(seance.vue().serie).toBe(locale.serie + 1);
    // Une copie illisible (une version ancienne) : une progression neuve.
    const vieille = await ouvrir(hote, { carnet: rattache({ [cleLocale("come")]: JSON.stringify({ ...locale, version: 1 }) }) });
    expect(vieille.vue().historique).toEqual([]);
    const abimee = await ouvrir(hote, { carnet: rattache({ [cleLocale("come")]: "{pas du json" }) });
    expect(abimee.vue().historique).toEqual([]);
  });

  it("la copie des exercices ne sert qu'au tirage : ce qui part repart de la version de l'hôte", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 2;
    const locale = { ...progressionDeLAppli(), serie: 40, historique: [{ gabarit: "local-seulement", coefficients: {}, juste: true, code: null, temps: 1, date: "2026-12-09T17:00:00.000Z" }] };
    const seance = await ouvrir(hote, { carnet: rattache({ [cleLocale("come")]: JSON.stringify(locale) }) });
    await seance.ranger(reponse("vec-milieu"));
    await seance.ranger(reponse("vec-somme"));
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
  });

  it("une réponse gardée, effacée depuis par le parent, ne part pas (la règle ne change pas)", async () => {
    const effacee = { ...progressionDeLAppli(), effacements: { tout: "2026-12-10T09:00:00.000Z" } };
    const hote = fauxHote({ fichiers: { come: effacee } });
    hote.pannes = 2;
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet });
    await seance.ranger(reponse("vec-milieu")); // datée du 10/12 à 8 h : avant l'effacement
    hote.fichiers.come = effacee;
    await seance.relancer();
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1"]);
  });

  it("le carnet refuse d'écrire : les réponses restent en mémoire, et partent quand même au retour de l'hôte", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    hote.pannes = 3;
    const carnet = rattache();
    const seance = await ouvrir(hote, { carnet });
    carnet.setItem = () => { throw new Error("QuotaExceededError"); };
    await seance.ranger(reponse("vec-milieu"));
    await seance.ranger(reponse("vec-somme"));
    await seance.ranger(reponse("vec-point"));
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme", "vec-point"]);
  });

  it("les phrases nomment le propriétaire", () => {
    expect(messageDeLEtat(ETATS.SANS_RESEAU, "come")).toBe("Pas de réseau : tes réponses sont gardées sur cet appareil, au nom de come. Elles partiront au retour du réseau.");
    expect(messageDeLEtat(ETATS.AU_PROPRIETAIRE, "come")).toBe("Personne n'est connecté. Cet appareil est celui de come : tes réponses sont gardées ici, et partiront à sa prochaine connexion.");
  });
});

describe("la copie que l'ancienne page des exercices a laissée en attente : le jeu la dépose (23/12/2026, le retrait)", () => {
  // La page des exercices n'existe plus. Sur un appareil mis à jour, sa copie de Côme, faite sans réseau,
  // attend encore (sa marque est posée). Avant le retrait, la séance attendait que la page l'envoie ; elle
  // la dépose maintenant elle-même, et le serveur la réunit avec la sienne : rien ne se perd, ni ses réponses,
  // ni ce qui n'est pas une réponse (le nom de l'application, celui de la créature, les défis).
  const copieHorsLigne = () => ({
    ...progressionDeLAppli(), modifieLe: "2026-12-11T18:00:00.000Z", nomApp: "Mon appli", creature: { nom: "Pif", stade: 3 },
    historique: [...progressionDeLAppli().historique, { gabarit: "dist-2", coefficients: { a: 2 }, juste: true, code: null, temps: 4000, date: "2026-12-11T17:59:00.000Z", forme: "nue" }],
  });
  const exercicesEnAttente = (plus = {}) => fauxCarnet({ [cleDesExercicesEnAttente("come")]: "1", [cleLocale("come")]: JSON.stringify(copieHorsLigne()), ...plus });
  const depots = (hote) => hote.appels.filter((a) => a.adresse === "/api/progression/copie-de-l-appli");

  it("la clé de l'attente est celle de l'ancienne page", () => {
    expect(cleDesExercicesEnAttente("come")).toBe(cleDeLAttente("come"));
  });

  it("l'élève est connecté : la copie part d'abord, la marque s'efface, puis la séance écrit par-dessus la progression réunie", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = exercicesEnAttente();
    const seance = await ouvrir(hote, { carnet });
    expect(depots(hote).length).toBe(1);
    expect(carnet.donnees[cleDesExercicesEnAttente("come")]).toBeUndefined();
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    await seance.ranger(reponse("vec-milieu"));
    const fichier = hote.fichiers.come;
    expect(fichier.historique.map((t) => t.gabarit)).toEqual(["dist-1", "dist-2", "vec-milieu"]);
    expect([fichier.nomApp, fichier.creature]).toEqual(["Mon appli", { nom: "Pif", stade: 3 }]);
  });

  it("pas de réseau pour le dépôt : la copie et sa marque restent, la séance garde ses réponses sans rien écrire ; elle repart à l'ouverture suivante", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = exercicesEnAttente();
    // L'hôte répond qui est connecté, puis le dépôt échoue.
    hote.avantEcriture = null;
    const chercher = hote.chercher;
    let sansReseauPourLeDepot = true;
    hote.chercher = async (adresse, options) => {
      if (adresse === "/api/progression/copie-de-l-appli" && sansReseauPourLeDepot) throw new TypeError("Failed to fetch");
      return chercher(adresse, options);
    };
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.EN_ATTENTE);
    expect(carnet.donnees[cleDesExercicesEnAttente("come")]).toBe("1");
    await seance.ranger(reponse("vec-milieu"));
    expect(ecritures(hote)).toEqual([]);
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")]).map((r) => r.item.gabarit)).toEqual(["vec-milieu"]);
    // À l'ouverture suivante (le réseau est revenu), tout part : la copie, puis la réponse.
    sansReseauPourLeDepot = false;
    const ensuite = await ouvrir(hote, { carnet });
    expect(ensuite.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "dist-2", "vec-milieu"]);
  });

  it("sans aucune réponse de séance, le jeu dépose quand même la copie au dépôt suivant (envoyerLesReponsesGardees)", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = exercicesEnAttente();
    expect(await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet, retour: "/", compte: "come" })).toBe(ETATS.ENREGISTRE);
    expect(depots(hote).length).toBe(1);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "dist-2"]);
    expect(await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet, retour: "/", compte: "come" }), "plus rien n'attend").toBeNull();
  });

  it("l'attente d'un autre compte, ou une marque sans copie de ce compte, n'arrête rien (relecture de H3)", async () => {
    const copieDeCome = { [cleLocale("come")]: JSON.stringify(progressionDeLAppli()) };
    for (const carnet of [fauxCarnet({ [cleDesExercicesEnAttente("saul")]: "1", [cleLocale("saul")]: "{}", ...copieDeCome }), fauxCarnet(copieDeCome), fauxCarnet({ [cleDesExercicesEnAttente("come")]: "1" })]) {
      const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
      const seance = await ouvrir(hote, { carnet });
      await seance.ranger(reponse("vec-milieu"));
      expect(seance.etat).toBe(ETATS.ENREGISTRE);
      expect(depots(hote).length).toBe(0);
    }
  });

  it("la marque d'avant H3, commune à l'appareil, avec une copie de ce compte : la copie part aussi, et les deux marques s'effacent", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet({ [CLE_ATTENTE]: "1", [cleLocale("come")]: JSON.stringify(copieHorsLigne()) });
    const seance = await ouvrir(hote, { carnet });
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(depots(hote).length).toBe(1);
    expect(carnet.donnees[CLE_ATTENTE]).toBeUndefined();
  });

  it("la séance garde sa copie de la progression : ouverte ensuite sans réseau, elle repart des réponses d'avant", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    await ouvrir(hote, { carnet });
    expect(JSON.parse(carnet.donnees[cleLocale("come")]).competences.DIST.tentatives.length).toBe(1);
    // Plus de réseau, mais le jeu sait qui joue.
    hote.pannes = 10;
    const horsLigne = await ouvrir(hote, { carnet, connu: () => ({ compte: "come", role: "eleve" }) });
    expect(horsLigne.etat).toBe(ETATS.SANS_RESEAU);
    expect(horsLigne.vue().competences.DIST.tentatives.length).toBe(1);
    expect(horsLigne.vue().validees).toEqual({ DIST: "2026-12-01T10:00:00.000Z" });
  });
});

describe("envoyerLesReponsesGardees : le jeu envoie ce qui attend, sans ouvrir la séance (route A, H3)", () => {
  const avecDesReponses = () => {
    const carnet = fauxCarnet();
    carnet.setItem(cleDesReponses("come"), JSON.stringify([reponse("vec-milieu"), reponse("vec-somme")].map((r) => ({ ...r, item: { gabarit: r.item.gabarit, coefficients: r.item.coefficients, facon: r.item.facon } }))));
    return carnet;
  };

  it("l'élève est connecté : ses réponses partent, le carnet se vide", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const carnet = avecDesReponses();
    expect(await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet, retour: "/", compte: "come", horloge: fausseHorloge() })).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu", "vec-somme"]);
    expect(carnet.donnees[cleDesReponses("come")]).toBeUndefined();
  });

  it("rien n'attend : pas un appel au réseau", async () => {
    const hote = fauxHote();
    expect(await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet: fauxCarnet(), retour: "/", compte: "come" })).toBe(null);
    expect(await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet: fauxCarnet({ [cleDesReponses("come")]: "[]" }), retour: "/", compte: "come" })).toBe(null);
    expect(await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet: fauxCarnet({ [cleDesReponses("come")]: "{abîmé" }), retour: "/", compte: "come" })).toBe(null);
    expect(await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet: avecDesReponses(), retour: "/", compte: null })).toBe(null);
    expect(hote.appels).toEqual([]);
  });

  it("un autre compte est connecté : rien ne part chez lui, les réponses attendent", async () => {
    const hote = fauxHote({ connecte: { identifiant: "saul", role: "eleve" }, fichiers: { saul: progressionDeLAppli() } });
    const carnet = avecDesReponses();
    await envoyerLesReponsesGardees({ chercher: hote.chercher, carnet, retour: "/", compte: "come" });
    expect(hote.fichiers.saul.historique.map((t) => t.gabarit)).toEqual(["dist-1"]);
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")])).toHaveLength(2);
  });
});

describe("ce que l'écran dit", () => {
  it("chaque état a sa phrase, sauf quand tout va bien", () => {
    for (const etat of Object.values(ETATS)) {
      const message = messageDeLEtat(etat);
      if (etat === ETATS.ENREGISTRE || etat === ETATS.OUVERTURE) expect(message, etat).toBe(null);
      else expect(message, etat).toMatch(/\.$/);
    }
    expect(messageDeLEtat(ETATS.SANS_HOTE)).toBe("Hors de l'appli de la famille, la séance se joue, mais rien n'est enregistré.");
    expect(messageDeLEtat(ETATS.PARENT)).toBe("Tu es connecté en parent : la séance se joue, rien n'est enregistré.");
    // Relecture de E2 : chaque phrase dit vrai. Une réponse qui attend ne part pas « quand tu te
    // reconnecteras », mais quand « Ma séance » s'ouvre de nouveau ; une attente n'est pas
    // toujours un manque de réseau (un conflit, une panne de l'appli).
    expect(messageDeLEtat(ETATS.EN_ATTENTE)).not.toMatch(/réseau/);
    for (const etat of [ETATS.AUTRE_COMPTE, ETATS.DECONNECTE]) expect(messageDeLEtat(etat), etat).toMatch(/Ma séance/);
    expect(messageDeLEtat(ETATS.INJOIGNABLE)).not.toMatch(/rien n'est enregistré/);
  });

  it("« Encore une séance » après une session expirée ou un autre compte : on redemande qui est connecté", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli(), saul: progressionDeLAppli() } });
    const carnet = fauxCarnet();
    const seance = await ouvrir(hote, { carnet });
    hote.connecte = null;
    await seance.ranger(reponse("vec-milieu"));
    expect(seance.etat).toBe(ETATS.DECONNECTE);
    hote.connecte = { identifiant: "come", role: "eleve" }; // Côme s'est reconnecté
    await seance.relancer();
    expect(seance.etat).toBe(ETATS.ENREGISTRE);
    expect(hote.fichiers.come.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-milieu"]);
    // Puis c'est Saul qui se connecte : la séance devient la sienne, celles de Côme restent à Côme.
    hote.connecte = { identifiant: "saul", role: "eleve" };
    await seance.ranger(reponse("vec-somme"));
    expect(seance.etat).toBe(ETATS.AUTRE_COMPTE);
    await seance.relancer();
    expect(seance.compte).toBe("saul");
    expect(seance.vue().historique.map((t) => t.gabarit)).toEqual(["dist-1"]);
    await seance.ranger(reponse("vec-point"));
    expect(hote.fichiers.saul.historique.map((t) => t.gabarit)).toEqual(["dist-1", "vec-point"]);
    expect(JSON.parse(carnet.donnees[cleDesReponses("come")]).map((r) => r.item.gabarit)).toEqual(["vec-somme"]);
  });

  it("prévient l'écran à chaque changement d'état", async () => {
    const hote = fauxHote({ fichiers: { come: progressionDeLAppli() } });
    const vus = [];
    const seance = creerLaSeanceChezLHote({ chercher: hote.chercher, carnet: fauxCarnet(), retour: "/", horloge: fausseHorloge(), surChangement: (etat) => vus.push(etat) });
    await seance.ouvrir();
    hote.pannes = 1;
    await seance.ranger(reponse());
    await seance.ranger(reponse());
    expect(vus).toEqual([ETATS.ENREGISTRE, ETATS.EN_ATTENTE, ETATS.ENREGISTRE]);
  });
});

// LA SÉANCE COMMUNE (20 décembre 2026) : la séance tire dans le programme de la classe de l'élève ; elle
// l'apprend de l'hôte, avec le compte.
describe("la classe de l'élève", () => {
  it("vient de l'hôte avec le compte ; null quand il ne la donne pas ou ne répond pas", async () => {
    const avecClasse = await ouvrir(fauxHote({ connecte: { identifiant: "lelio", role: "eleve", classe: "CE2" }, fichiers: { lelio: progressionDeLAppli() } }));
    expect(avecClasse.compte).toBe("lelio");
    expect(avecClasse.classe).toBe("CE2");
    const sansClasse = await ouvrir(fauxHote({ fichiers: { come: progressionDeLAppli() } }));
    expect(sansClasse.classe).toBe(null);
    const hote = fauxHote({ connecte: { identifiant: "saul", role: "eleve", classe: "4e" }, fichiers: { saul: progressionDeLAppli() } });
    hote.pannes = 99;
    const enPanne = await ouvrir(hote, { carnet: fauxCarnet({ [CLE_DU_JOUEUR]: "come" }), connu: () => ({ compte: "saul", role: "eleve" }) });
    expect(enPanne.classe).toBe(null);
  });
});
