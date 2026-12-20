// La sonde du serveur : les règles, une à une (la synchro pour un serveur intermittent, 20/12/2026).
// Le scénario entier, branché sur le jeu, est dans sonde-vivante.test.js.
import { describe, it, expect } from "vitest";
import {
  CLE_DE_LA_SYNCHRO, ENTRE_DEUX_SONDES_MS, RECUL_MS, carnetVide, dateDeLaSynchro, delaiAvantLaSonde, ecrireLeCarnetDeSynchro,
  estUneVersion, laSynchroEstAFaire, laVersionDiffere, lireLEtat, lireLeCarnetDeSynchro, noterLeContact, phraseDeLaSynchro, sonder,
} from "./sonde.js";

const MINUTE = 60 * 1000;

// Une fausse réponse du réseau.
function reponse(statut, corps) {
  return { status: statut, ok: statut >= 200 && statut < 300, json: async () => corps };
}

// Une date à l'heure de l'appareil (le texte dit l'heure locale : l'essai ne dépend pas du fuseau).
const le = (jour, heure, minute) => new Date(2026, 11, jour, heure, minute).toISOString();

describe("la cadence de la sonde", () => {
  it("toutes les quatre minutes quand le serveur répond", () => {
    expect(ENTRE_DEUX_SONDES_MS).toBe(4 * MINUTE);
    expect(delaiAvantLaSonde(0)).toBe(4 * MINUTE);
  });

  it("quand il ne répond pas, elle recule : 1, 2, 5, puis 10 minutes au plus", () => {
    expect(RECUL_MS).toEqual([1 * MINUTE, 2 * MINUTE, 5 * MINUTE, 10 * MINUTE]);
    expect([1, 2, 3, 4, 5, 50].map(delaiAvantLaSonde)).toEqual([1, 2, 5, 10, 10, 10].map((n) => n * MINUTE));
  });

  it("un compte d'échecs abîmé vaut zéro : la cadence ordinaire", () => {
    for (const abime of [-1, 1.5, NaN, null, undefined, "2"]) expect(delaiAvantLaSonde(abime)).toBe(4 * MINUTE);
  });
});

describe("la réponse de /api/etat", () => {
  it("le serveur est là, et dit sa version", () => {
    expect(lireLEtat({ enLigne: true, version: { date: "20/12", commit: "e314020" } })).toEqual({ version: { date: "20/12", commit: "e314020" } });
  });

  it("le serveur est là, sans version (un jeu assemblé avant cette tranche, ou pas de jeu)", () => {
    expect(lireLEtat({ enLigne: true, version: null })).toEqual({ version: null });
    expect(lireLEtat({ enLigne: true, version: { date: "", commit: "e314020" } })).toEqual({ version: null });
  });

  it("une réponse qui n'est pas la sienne compte pour une absence", () => {
    for (const abime of [null, "oui", [], {}, { enLigne: "true" }, { enLigne: 1 }, { erreur: "Non connecté." }]) expect(lireLEtat(abime)).toBeNull();
  });

  it("sonder : la réponse du serveur, demandée sans copie gardée", async () => {
    const appels = [];
    const chercher = async (adresse, options) => {
      appels.push([adresse, options.cache]);
      return reponse(200, { enLigne: true, version: { date: "20/12", commit: "e314020" } });
    };
    expect(await sonder({ retour: "/exercices", chercher })).toEqual({ version: { date: "20/12", commit: "e314020" } });
    expect(appels).toEqual([["/api/etat", "no-store"]]);
  });

  it("sonder : sans hôte, aucun appel ; pas de réseau, une erreur du relais, une page HTML : null", async () => {
    let appels = 0;
    expect(await sonder({ retour: null, chercher: async () => { appels += 1; } })).toBeNull();
    expect(appels).toBe(0);
    expect(await sonder({ retour: "/", chercher: async () => { throw new TypeError("Failed to fetch"); } })).toBeNull();
    expect(await sonder({ retour: "/", chercher: async () => reponse(502, null) })).toBeNull();
    expect(await sonder({ retour: "/", chercher: async () => ({ status: 200, ok: true, json: async () => { throw new SyntaxError("<html>"); } }) })).toBeNull();
  });

  it("sonder : un serveur qui ne répond jamais échoue au bout du délai, sans bloquer", async () => {
    const debut = Date.now();
    expect(await sonder({ retour: "/", chercher: () => new Promise(() => {}), delaiMs: 20 })).toBeNull();
    expect(Date.now() - debut).toBeLessThan(2000);
  });
});

describe("les versions", () => {
  const appli = { date: "20/12", commit: "e314020" };
  it("une version : { date, commit }, deux textes non vides", () => {
    expect(estUneVersion(appli)).toBe(true);
    for (const abime of [null, {}, { date: "20/12" }, { date: "20/12", commit: "" }, { date: 20, commit: "e314020" }]) expect(estUneVersion(abime)).toBe(false);
  });

  it("le serveur sert une autre version : le commit ou la date diffère", () => {
    expect(laVersionDiffere({ date: "27/12", commit: "abc1234" }, appli)).toBe(true);
    expect(laVersionDiffere({ date: "20/12", commit: "abc1234" }, appli)).toBe(true);
    expect(laVersionDiffere({ ...appli }, appli)).toBe(false);
  });

  it("une version inconnue, d'un côté ou de l'autre : on ne conclut rien", () => {
    expect(laVersionDiffere(null, appli)).toBe(false);
    expect(laVersionDiffere(appli, null)).toBe(false);
  });
});

describe("faut-il synchroniser quand la sonde trouve le serveur ?", () => {
  it("oui si la dernière synchronisation n'a pas abouti", () => {
    for (const etat of ["attente", "injoignable", "personne", "eleve", "autre-compte"]) expect(laSynchroEstAFaire(etat), etat).toBe(true);
  });
  it("non si elle a abouti, ou s'il n'y a rien à synchroniser (la session ne glisse pas sans fin)", () => {
    for (const etat of ["depose", "parent", "sans-hote"]) expect(laSynchroEstAFaire(etat), etat).toBe(false);
  });
});

describe("le carnet de la synchro", () => {
  it("noterLeContact : l'absence garde la date du PREMIER échec ; une réponse l'efface", () => {
    let carnet = carnetVide();
    carnet = noterLeContact(carnet, { joint: true, synchronise: true }, le(13, 18, 40));
    expect(carnet).toEqual({ reussie: le(13, 18, 40), horsLigne: null });
    carnet = noterLeContact(carnet, { joint: false }, le(13, 19, 5));
    carnet = noterLeContact(carnet, { joint: false }, le(14, 9, 0));
    expect(carnet).toEqual({ reussie: le(13, 18, 40), horsLigne: le(13, 19, 5) });
    // Le serveur répond, mais la synchronisation n'a pas (encore) abouti : seule l'absence s'efface.
    carnet = noterLeContact(carnet, { joint: true }, le(20, 9, 0));
    expect(carnet).toEqual({ reussie: le(13, 18, 40), horsLigne: null });
    carnet = noterLeContact(carnet, { joint: true, synchronise: true }, le(20, 9, 1));
    expect(carnet).toEqual({ reussie: le(20, 9, 1), horsLigne: null });
  });

  it("lire et écrire : une page du stockage ; abîmée ou absente, un carnet vide", () => {
    const pages = {};
    const stockage = { getItem: (cle) => pages[cle] ?? null, setItem: (cle, valeur) => { pages[cle] = valeur; } };
    expect(lireLeCarnetDeSynchro(stockage)).toEqual(carnetVide());
    expect(ecrireLeCarnetDeSynchro(stockage, { reussie: le(20, 9, 1), horsLigne: null })).toBe(true);
    expect(JSON.parse(pages[CLE_DE_LA_SYNCHRO])).toEqual({ reussie: le(20, 9, 1), horsLigne: null });
    expect(lireLeCarnetDeSynchro(stockage)).toEqual({ reussie: le(20, 9, 1), horsLigne: null });
    pages[CLE_DE_LA_SYNCHRO] = "{abîmé";
    expect(lireLeCarnetDeSynchro(stockage)).toEqual(carnetVide());
    pages[CLE_DE_LA_SYNCHRO] = JSON.stringify({ reussie: "hier", horsLigne: 12 });
    expect(lireLeCarnetDeSynchro(stockage)).toEqual(carnetVide());
    expect(lireLeCarnetDeSynchro(null)).toEqual(carnetVide());
    expect(ecrireLeCarnetDeSynchro(null, carnetVide())).toBe(false);
    expect(ecrireLeCarnetDeSynchro({ setItem: () => { throw new Error("QuotaExceededError"); } }, carnetVide())).toBe(false);
  });
});

describe("la phrase de la synchro (le bas de l'accueil)", () => {
  it("la date, à l'heure de l'appareil : « 20/12 à 15 h 42 »", () => {
    expect(dateDeLaSynchro(le(20, 15, 42))).toBe("20/12 à 15 h 42");
    expect(dateDeLaSynchro(le(3, 9, 5))).toBe("03/12 à 9 h 05");
    expect(dateDeLaSynchro("pas une date")).toBeNull();
  });

  it("synchronisé : la date de la dernière synchronisation réussie", () => {
    expect(phraseDeLaSynchro({ carnet: { reussie: le(20, 15, 42), horsLigne: null }, etat: "depose" })).toBe("Synchronisé le 20/12 à 15 h 42.");
  });

  it("hors ligne : depuis quand, et la dernière synchronisation s'il y en a eu une", () => {
    expect(phraseDeLaSynchro({ carnet: { reussie: le(13, 18, 40), horsLigne: le(13, 19, 5) }, etat: "injoignable" }))
      .toBe("Hors ligne depuis le 13/12 à 19 h 05. Dernière synchronisation le 13/12 à 18 h 40.");
    expect(phraseDeLaSynchro({ carnet: { reussie: null, horsLigne: le(13, 19, 5) }, etat: "attente" })).toBe("Hors ligne depuis le 13/12 à 19 h 05.");
  });

  it("le serveur répond, mais personne n'est connecté : la synchronisation attend une connexion", () => {
    expect(phraseDeLaSynchro({ carnet: { reussie: le(13, 18, 40), horsLigne: null }, etat: "personne" }))
      .toBe("Le serveur répond, mais personne n'est connecté : la synchronisation attend une connexion. Dernière synchronisation le 13/12 à 18 h 40.");
  });

  it("rien à dire : rien encore, pas d'hôte, un compte parent", () => {
    expect(phraseDeLaSynchro({ carnet: carnetVide(), etat: "attente" })).toBeNull();
    expect(phraseDeLaSynchro({ carnet: { reussie: le(20, 15, 42), horsLigne: null }, etat: "sans-hote" })).toBeNull();
    expect(phraseDeLaSynchro({ carnet: { reussie: le(20, 15, 42), horsLigne: null }, etat: "parent" })).toBeNull();
  });

  it("ni score, ni chrono : pas de chiffre qui compte, pas de « il y a … »", () => {
    const phrases = [
      phraseDeLaSynchro({ carnet: { reussie: le(20, 15, 42), horsLigne: null }, etat: "depose" }),
      phraseDeLaSynchro({ carnet: { reussie: le(13, 18, 40), horsLigne: le(13, 19, 5) }, etat: "injoignable" }),
    ];
    for (const phrase of phrases) expect(phrase).not.toMatch(/il y a|minutes?\b|points?|%/);
  });
});
