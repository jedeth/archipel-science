// Les essais de depot.js : ce que le jeu dépose chez l'appli de la famille, et ce qu'il en reçoit.
import { describe, it, expect, vi } from "vitest";
import {
  CLE_DU_DEPOT, FAITS_PAR_ENVOI, ENTETE_DU_JOURNAL, TOURS_AU_PLUS, DELAI_DU_RESEAU_MS, demander,
  adresseDuCompte, adresseDuJournal, pageNeuve, lireLaPage, ecrireLaPage, pagePour,
  aDeposer, lireLeCompte, lireLaReponse, leLaboRepart, synchroniser,
  retenirLeRefus, oublierLeRefus, rattacher, detacher, surveillerLeRetour, phraseDuDepot,
} from "./depot.js";
import { CLE_DU_JOUEUR, reunir, estUnFait } from "./journal.js";

// Un faux stockage : les trois gestes de localStorage, rien de plus.
function fauxStockage(depart = {}) {
  const contenu = { ...depart };
  return {
    contenu,
    getItem: (cle) => (cle in contenu ? contenu[cle] : null),
    setItem: (cle, valeur) => { contenu[cle] = String(valeur); },
    removeItem: (cle) => { delete contenu[cle]; },
  };
}

// Un stockage qui refuse tout, comme en navigation privée stricte.
const STOCKAGE_FERME = {
  getItem: () => { throw new Error("fermé"); },
  setItem: () => { throw new Error("fermé"); },
  removeItem: () => { throw new Error("fermé"); },
};

// Une fausse réponse du réseau : un statut, et un corps que json() rend (ou qui casse).
function reponse(statut, corps) {
  return {
    status: statut,
    ok: statut >= 200 && statut < 300,
    json: async () => {
      if (corps instanceof Error) throw corps;
      return corps;
    },
  };
}

// Écrit un fait à la main. Les minutes servent d'horloge : fait("a", 5) est noté à 16 h 05.
function fait(id, minute, plus = {}) {
  const quand = `2026-12-07T16:${String(minute).padStart(2, "0")}:00.000Z`;
  return { id, quand, qui: null, appareil: "appareil-1", fait: "etape-traversee", sur: id, ...plus };
}

// Un faux journal d'appareil : une liste de faits, et les trois gestes que le dépôt attend.
function fauxJournal(depart = []) {
  const etat = { faits: [...depart], quiJoue: "jamais-dit" };
  return {
    etat,
    faits: () => etat.faits,
    recevoir: (recus) => {
      const connus = new Set(etat.faits.map((f) => f.id));
      const neufs = recus.filter((f) => estUnFait(f) && !connus.has(f.id));
      etat.faits = reunir(etat.faits, neufs);
      return neufs;
    },
    direQuiJoue: (nom) => { etat.quiJoue = nom; },
  };
}

/*
  Un faux hôte : il tient un journal par compte, comme l'appli de la famille, en bien plus
  simple. « connecte » dit qui a ouvert une session ; « appels » garde tout ce qu'on lui a
  demandé. « parReponse » limite le nombre de lignes rendues d'un coup (500 chez le vrai).
*/
function fauxHote({ connecte = null, lignes = [], parReponse = 500 } = {}) {
  const hote = { connecte, lignes: [...lignes], appels: [], parReponse, panneDuJournal: false };
  hote.chercher = async (adresse, options = {}) => {
    hote.appels.push({ adresse, options });
    if (hote.connecte === null) return reponse(401, { erreur: "Non connecté." });
    if (adresse === "/api/compte") return reponse(200, { ...hote.connecte, nomAppProvisoire: "Essai" });
    if (adresse !== "/api/journal") return reponse(404, {});
    if (hote.panneDuJournal) throw new Error("plus de réseau");
    if (hote.connecte.role !== "eleve") return reponse(403, { erreur: "Seul un élève dépose son journal." });
    const compte = hote.connecte.identifiant;
    if (options.headers[ENTETE_DU_JOURNAL] !== compte) return reponse(403, { erreur: "autre-compte" });
    const { faits, depuis } = JSON.parse(options.body);
    const connus = new Set(hote.lignes.map((f) => f.id));
    const envoyes = new Set(faits.map((f) => f.id));
    for (const f of faits) if (!connus.has(f.id)) hote.lignes.push({ ...f, qui: compte });
    if (depuis === null) {
      return reponse(200, { curseur: null, faits: [], encore: false, reparti: false, lignes: hote.lignes.length });
    }
    const reparti = depuis > hote.lignes.length;
    const debut = reparti ? 0 : depuis;
    const curseur = Math.min(hote.lignes.length, debut + hote.parReponse);
    return reponse(200, {
      curseur,
      faits: hote.lignes.slice(debut, curseur).filter((f) => !envoyes.has(f.id)),
      encore: curseur < hote.lignes.length,
      reparti,
      lignes: hote.lignes.length,
    });
  };
  // Les seuls appels au dépôt, avec leur corps déplié : plus commode à vérifier.
  hote.depots = () => hote.appels
    .filter((appel) => appel.adresse === "/api/journal")
    .map((appel) => JSON.parse(appel.options.body));
  return hote;
}

const LELIO = { identifiant: "lelio", role: "eleve" };
const SAUL = { identifiant: "saul", role: "eleve" };
const PAPA = { identifiant: "papa", role: "parent" };

describe("les adresses de l'hôte", () => {
  it("se lisent à côté de l'adresse de retour", () => {
    expect(adresseDuCompte("/")).toBe("/api/compte");
    expect(adresseDuJournal("/")).toBe("/api/journal");
    expect(adresseDuJournal("/famille/index.html?x=1")).toBe("/famille/api/journal");
  });

  it("n'existent pas sans hôte, ni pour une adresse qui mènerait ailleurs", () => {
    expect(adresseDuCompte(null)).toBeNull();
    expect(adresseDuJournal(null)).toBeNull();
    expect(adresseDuJournal("https://ailleurs.example/")).toBeNull();
    expect(adresseDuCompte("//ailleurs.example/")).toBeNull();
  });
});

describe("la page du dépôt", () => {
  it("est neuve quand le stockage est vide, fermé ou abîmé", () => {
    expect(lireLaPage(fauxStockage())).toEqual(pageNeuve());
    expect(lireLaPage(null)).toEqual(pageNeuve());
    expect(lireLaPage(STOCKAGE_FERME)).toEqual(pageNeuve());
    expect(lireLaPage(fauxStockage({ [CLE_DU_DEPOT]: "{pas du json" }))).toEqual(pageNeuve());
    expect(lireLaPage(fauxStockage({ [CLE_DU_DEPOT]: JSON.stringify({ version: 99, pour: "lelio" }) }))).toEqual(pageNeuve());
  });

  it("se relit comme elle a été écrite", () => {
    const stockage = fauxStockage();
    const page = { pour: "lelio", curseur: 12, lignes: 14, deposes: ["a", "b"], refus: ["saul"] };
    expect(ecrireLaPage(stockage, page)).toBe(true);
    expect(lireLaPage(stockage)).toEqual(page);
  });

  it("écarte ce qui est abîmé, champ par champ", () => {
    const stockage = fauxStockage({ [CLE_DU_DEPOT]: JSON.stringify({
      version: 1, pour: "Pas Un Compte", curseur: -3, lignes: "douze",
      deposes: ["a", 7, "a", "", null, "b"], refus: ["saul", "PAS UN COMPTE", "saul"],
    }) });
    expect(lireLaPage(stockage)).toEqual({ pour: null, curseur: 0, lignes: 0, deposes: ["a", "b"], refus: ["saul"] });
  });

  it("dit false quand le stockage refuse d'écrire", () => {
    expect(ecrireLaPage(STOCKAGE_FERME, pageNeuve())).toBe(false);
    expect(ecrireLaPage(null, pageNeuve())).toBe(false);
  });

  it("ne suit qu'un compte à la fois, mais garde les refus de tous", () => {
    const page = { pour: "lelio", curseur: 12, lignes: 14, deposes: ["a"], refus: ["saul"] };
    expect(pagePour(page, "lelio")).toBe(page);
    expect(pagePour(page, "saul")).toEqual({ pour: "saul", curseur: 0, lignes: 0, deposes: [], refus: ["saul"] });
  });
});

describe("les faits à déposer", () => {
  const faits = [
    fait("sans-nom", 1),
    fait("a-lelio", 2, { qui: "lelio" }),
    fait("a-saul", 3, { qui: "saul" }),
    fait("deja", 4, { qui: "lelio" }),
  ];

  it("sont ceux du compte connecté, pas encore déposés", () => {
    expect(aDeposer(faits, "lelio", null, ["deja"]).map((f) => f.id)).toEqual(["a-lelio"]);
  });

  it("comptent aussi les faits sans nom, si l'appareil est rattaché à ce compte", () => {
    expect(aDeposer(faits, "lelio", "lelio", ["deja"]).map((f) => f.id)).toEqual(["sans-nom", "a-lelio"]);
  });

  it("laissent les faits sans nom à l'enfant de l'appareil, quand un autre est connecté", () => {
    expect(aDeposer(faits, "saul", "lelio", []).map((f) => f.id)).toEqual(["a-saul"]);
  });
});

describe("la lecture prudente des réponses", () => {
  it("reconnaît un compte", () => {
    expect(lireLeCompte({ identifiant: "lelio", role: "eleve" })).toEqual(LELIO);
    expect(lireLeCompte({ identifiant: "papa", role: "parent" })).toEqual(PAPA);
  });

  it("garde la classe d'un élève quand l'hôte la donne, et seulement si elle a une forme sage (tranche E2)", () => {
    // « Ma séance » (des vecteurs de 2nde) ne s'ouvre pas aux classes d'avant : voir seance.js.
    expect(lireLeCompte({ identifiant: "lelio", role: "eleve", classe: "CM2" })).toEqual({ ...LELIO, classe: "CM2" });
    expect(lireLeCompte({ identifiant: "come", role: "eleve", classe: "2nde" })).toEqual({ identifiant: "come", role: "eleve", classe: "2nde" });
    for (const classe of [3, null, "", "une classe beaucoup trop longue", "<b>", ["4e"]]) {
      expect(lireLeCompte({ identifiant: "lelio", role: "eleve", classe }), JSON.stringify(classe)).toEqual(LELIO);
    }
  });

  it("écarte ce qui n'est pas un compte", () => {
    for (const corps of [null, [], "lelio", {}, { identifiant: "lelio" }, { identifiant: "Lélio", role: "eleve" },
      { identifiant: "lelio", role: "chef" }, { identifiant: 7, role: "eleve" }]) {
      expect(lireLeCompte(corps)).toBeNull();
    }
  });

  it("reconnaît une réponse du dépôt", () => {
    const corps = { curseur: 3, faits: [fait("a", 1)], encore: false, reparti: false, lignes: 3, recus: 1, connus: 0, refuses: 0 };
    expect(lireLaReponse(corps)).toEqual({ curseur: 3, faits: [fait("a", 1)], encore: false, reparti: false, lignes: 3 });
    expect(lireLaReponse({ ...corps, curseur: null })?.curseur).toBeNull();
  });

  it("écarte une réponse du dépôt abîmée", () => {
    const juste = { curseur: 3, faits: [], encore: false, reparti: false, lignes: 3 };
    for (const corps of [null, [], {}, { ...juste, curseur: -1 }, { ...juste, curseur: "3" }, { ...juste, faits: null },
      { ...juste, encore: "non" }, { ...juste, reparti: 0 }, { ...juste, lignes: undefined }, { ...juste, lignes: 1.5 }]) {
      expect(lireLaReponse(corps)).toBeNull();
    }
  });
});

describe("le laboratoire, après une réception", () => {
  const efface = fait("efface", 10, { fait: "parcours-efface", sur: null });
  const carte = (id, minute) => fait(id, minute, { fait: "carte-gagnee", sur: "mol-h2" });

  it("repart quand le dernier effacement vient d'arriver, sans carte gagnée depuis", () => {
    const faits = [carte("c1", 5), efface, fait("e1", 12)];
    expect(leLaboRepart(faits, [efface])).toBe(true);
  });

  it("ne repart pas si une carte a été gagnée depuis cet effacement", () => {
    const faits = [efface, carte("c2", 12)];
    expect(leLaboRepart(faits, [efface, carte("c2", 12)])).toBe(false);
  });

  it("ne repart pas pour un effacement que l'appareil avait déjà", () => {
    expect(leLaboRepart([efface, fait("e1", 12)], [fait("e1", 12)])).toBe(false);
  });

  it("ne repart pas pour un vieil effacement reçu, quand un plus récent est déjà là", () => {
    const recent = fait("recent", 30, { fait: "parcours-efface", sur: null });
    expect(leLaboRepart([efface, recent], [efface])).toBe(false);
  });

  it("ne repart pas sans effacement", () => {
    expect(leLaboRepart([fait("e1", 1)], [fait("e1", 1)])).toBe(false);
    expect(leLaboRepart([], [])).toBe(false);
  });
});

describe("la synchronisation : qui joue", () => {
  it("ne tente rien sans hôte", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal();
    const resultat = await synchroniser({ retour: null, stockage: fauxStockage(), chercher: hote.chercher, journal });
    expect(resultat.etat).toBe("sans-hote");
    expect(hote.appels).toEqual([]);
    expect(journal.etat.quiJoue).toBe("jamais-dit");
  });

  it("dit « personne » quand personne n'est connecté, et le journal l'apprend", async () => {
    const hote = fauxHote();
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" })]);
    const resultat = await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal });
    expect(resultat).toMatchObject({ etat: "personne", compte: null, question: false });
    expect(journal.etat.quiJoue).toBeNull();
    expect(hote.depots()).toEqual([]);
  });

  it("demande la réponse du moment, pas une copie gardée", async () => {
    const hote = fauxHote({ connecte: LELIO });
    await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal: fauxJournal() });
    expect(hote.appels[0].adresse).toBe("/api/compte");
    expect(hote.appels[0].options.cache).toBe("no-store");
  });

  it("dit « injoignable » sans réseau, et ne touche pas au nom retenu", async () => {
    const journal = fauxJournal();
    const chercher = async () => { throw new Error("pas de réseau"); };
    const resultat = await synchroniser({ retour: "/", stockage: fauxStockage(), chercher, journal });
    expect(resultat.etat).toBe("injoignable");
    expect(journal.etat.quiJoue).toBe("jamais-dit");
  });

  it("dit « injoignable » pour une réponse illisible ou un compte abîmé", async () => {
    for (const corps of [new Error("pas du JSON"), { identifiant: "lelio", role: "chef" }]) {
      const resultat = await synchroniser({
        retour: "/", stockage: fauxStockage(), chercher: async () => reponse(200, corps), journal: fauxJournal(),
      });
      expect(resultat.etat).toBe("injoignable");
    }
    const panne = await synchroniser({
      retour: "/", stockage: fauxStockage(), chercher: async () => reponse(500, {}), journal: fauxJournal(),
    });
    expect(panne.etat).toBe("injoignable");
  });

  it("retient le nom d'un parent, mais ne dépose rien pour lui", async () => {
    const hote = fauxHote({ connecte: PAPA });
    const journal = fauxJournal([fait("a", 1, { qui: "papa" }), fait("b", 2)]);
    const resultat = await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal });
    expect(resultat).toMatchObject({ etat: "parent", compte: "papa", role: "parent", question: false });
    expect(journal.etat.quiJoue).toBe("papa");
    expect(hote.depots()).toEqual([]);
  });

  it("dit la classe de l'élève connecté, ou null (tranche E2)", async () => {
    const hote = fauxHote({ connecte: { ...LELIO, classe: "4e" } });
    const journal = fauxJournal([]);
    expect(await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal, complet: false })).toMatchObject({ etat: "eleve", classe: "4e" });
    expect(await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal, complet: true })).toMatchObject({ compte: "lelio", classe: "4e" });
    hote.connecte = LELIO;
    expect(await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal, complet: false })).toMatchObject({ etat: "eleve", classe: null });
    hote.connecte = null;
    expect(await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal, complet: false })).toMatchObject({ etat: "personne", classe: null });
  });

  it("s'arrête après « qui joue » quand on ne lui demande pas tout", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" })]);
    const resultat = await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal, complet: false });
    expect(resultat).toMatchObject({ etat: "eleve", compte: "lelio", question: true });
    expect(journal.etat.quiJoue).toBe("lelio");
    expect(hote.depots()).toEqual([]);
  });
});

describe("la synchronisation : le dépôt", () => {
  it("dépose les faits du compte connecté, sans rien demander à lire sur un appareil non rattaché", async () => {
    const hote = fauxHote({ connecte: LELIO, lignes: [fait("ailleurs", 0, { qui: "lelio" })] });
    const journal = fauxJournal([fait("sans-nom", 1), fait("a", 2, { qui: "lelio" }), fait("s", 3, { qui: "saul" })]);
    const stockage = fauxStockage();
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });

    expect(resultat).toMatchObject({ etat: "depose", compte: "lelio", role: "eleve", joueur: null, question: true, recus: [] });
    expect(hote.depots()).toEqual([{ faits: [fait("a", 2, { qui: "lelio" })], depuis: null }]);
    expect(hote.lignes.map((f) => f.id)).toEqual(["ailleurs", "a"]);
    // L'appareil n'a rien reçu : le fait déposé ailleurs n'y est pas arrivé.
    expect(journal.etat.faits.map((f) => f.id)).toEqual(["sans-nom", "a", "s"]);
    expect(lireLaPage(stockage)).toMatchObject({ pour: "lelio", curseur: 0, lignes: 2, deposes: ["a"] });
  });

  it("annonce le compte dans l'en-tête de chaque envoi", async () => {
    const hote = fauxHote({ connecte: LELIO });
    await synchroniser({ retour: "/", stockage: fauxStockage(), chercher: hote.chercher, journal: fauxJournal([fait("a", 1, { qui: "lelio" })]) });
    const envoi = hote.appels.find((appel) => appel.adresse === "/api/journal");
    expect(envoi.options.method).toBe("POST");
    expect(envoi.options.headers[ENTETE_DU_JOURNAL]).toBe("lelio");
    expect(envoi.options.headers["Content-Type"]).toBe("application/json");
  });

  it("ne renvoie pas ce qui est déjà déposé, et n'appelle pas le dépôt s'il n'y a rien à faire", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" })]);
    const stockage = fauxStockage();
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(hote.depots().length).toBe(1);
  });

  it("ne pose plus la question à un compte qui a dit non", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const stockage = fauxStockage();
    retenirLeRefus(stockage, "lelio");
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal: fauxJournal() });
    expect(resultat).toMatchObject({ etat: "depose", question: false });
  });

  it("sur un appareil rattaché : dépose aussi les faits sans nom, et reçoit ce qui a été fait ailleurs", async () => {
    const ailleurs = fait("ailleurs", 0, { qui: "lelio", appareil: "appareil-2" });
    const hote = fauxHote({ connecte: LELIO, lignes: [ailleurs] });
    const journal = fauxJournal([fait("sans-nom", 1), fait("a", 2, { qui: "lelio" })]);
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });

    expect(resultat).toMatchObject({ etat: "depose", joueur: "lelio", question: false, recus: [ailleurs] });
    expect(hote.depots()).toEqual([{ faits: [fait("sans-nom", 1), fait("a", 2, { qui: "lelio" })], depuis: 0 }]);
    // Chez l'hôte, le fait sans nom porte désormais le nom du compte.
    expect(hote.lignes.map((f) => [f.id, f.qui])).toEqual([["ailleurs", "lelio"], ["sans-nom", "lelio"], ["a", "lelio"]]);
    expect(journal.etat.faits.map((f) => f.id)).toEqual(["ailleurs", "sans-nom", "a"]);
    expect(lireLaPage(stockage)).toMatchObject({ pour: "lelio", curseur: 3, lignes: 3 });
    expect(lireLaPage(stockage).deposes.sort()).toEqual(["a", "ailleurs", "sans-nom"]);
  });

  it("recevoir: false (le retour du réseau au milieu d'une étape) : dépose, mais ne reçoit rien et le curseur ne bouge pas (route A, H3)", async () => {
    const ailleurs = fait("ailleurs", 0, { qui: "lelio", appareil: "appareil-2" });
    const hote = fauxHote({ connecte: LELIO, lignes: [ailleurs] });
    const journal = fauxJournal([fait("sans-nom", 1), fait("a", 2, { qui: "lelio" })]);
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal, recevoir: false });

    expect(resultat).toMatchObject({ etat: "depose", recus: [] });
    expect(hote.depots()).toEqual([{ faits: [fait("sans-nom", 1), fait("a", 2, { qui: "lelio" })], depuis: null }]);
    expect(journal.etat.faits.map((f) => f.id)).toEqual(["sans-nom", "a"]);
    expect(lireLaPage(stockage)).toMatchObject({ pour: "lelio", curseur: 0 });
    // Rien à déposer : pas un appel au dépôt (seulement « qui joue ? »).
    const avant = hote.depots().length;
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal, recevoir: false });
    expect(hote.depots().length).toBe(avant);
    // La synchronisation suivante, entière, reçoit ce qui a été fait ailleurs.
    const entiere = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(entiere.recus.map((f) => f.id)).toEqual(["ailleurs"]);
  });

  it("sur un appareil rattaché : demande à lire même sans rien à déposer, puis reprend au curseur", async () => {
    const hote = fauxHote({ connecte: LELIO, lignes: [fait("x1", 0, { qui: "lelio" })] });
    const journal = fauxJournal();
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    hote.lignes.push(fait("x2", 5, { qui: "lelio" }));
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });

    expect(hote.depots()).toEqual([{ faits: [], depuis: 0 }, { faits: [], depuis: 1 }]);
    expect(resultat.recus.map((f) => f.id)).toEqual(["x2"]);
    expect(journal.etat.faits.map((f) => f.id)).toEqual(["x1", "x2"]);
  });

  it("sur l'appareil d'un autre enfant : dépose ses faits à lui, sans question et sans rien recevoir", async () => {
    const hote = fauxHote({ connecte: SAUL, lignes: [fait("ailleurs", 0, { qui: "saul" })] });
    const journal = fauxJournal([fait("sans-nom", 1), fait("s", 2, { qui: "saul" })]);
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });

    expect(resultat).toMatchObject({ etat: "depose", compte: "saul", joueur: "lelio", question: false, recus: [] });
    expect(hote.depots()).toEqual([{ faits: [fait("s", 2, { qui: "saul" })], depuis: null }]);
  });

  it("envoie un gros journal par lots, sans jamais dépasser la limite de l'hôte", async () => {
    const beaucoup = Array.from({ length: FAITS_PAR_ENVOI * 2 + 30 }, (_, n) => fait(`f${n}`, n % 60, { qui: "lelio" }));
    const hote = fauxHote({ connecte: LELIO });
    const stockage = fauxStockage();
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal: fauxJournal(beaucoup) });

    expect(resultat.etat).toBe("depose");
    expect(hote.depots().map((envoi) => envoi.faits.length)).toEqual([FAITS_PAR_ENVOI, FAITS_PAR_ENVOI, 30]);
    expect(hote.lignes.length).toBe(beaucoup.length);
    expect(lireLaPage(stockage).deposes.length).toBe(beaucoup.length);
  });

  it("continue de lire tant que l'hôte dit « encore »", async () => {
    const lignes = Array.from({ length: 7 }, (_, n) => fait(`x${n}`, n, { qui: "lelio" }));
    const hote = fauxHote({ connecte: LELIO, lignes, parReponse: 3 });
    const journal = fauxJournal();
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });

    expect(hote.depots().map((envoi) => envoi.depuis)).toEqual([0, 3, 6]);
    expect(resultat.recus.length).toBe(7);
    expect(journal.etat.faits.length).toBe(7);
    expect(lireLaPage(stockage).curseur).toBe(7);
  });

  it("s'arrête au plafond de tours si l'hôte dit « encore » sans fin", async () => {
    let depots = 0;
    const chercher = async (adresse) => {
      if (adresse === "/api/compte") return reponse(200, LELIO);
      depots += 1;
      return reponse(200, { curseur: 1, faits: [], encore: true, reparti: false, lignes: 5 });
    };
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const resultat = await synchroniser({ retour: "/", stockage, chercher, journal: fauxJournal() });
    expect(resultat.etat).toBe("depose");
    expect(depots).toBe(TOURS_AU_PLUS);
  });

  it("marque déposé tout le lot, même un fait que l'hôte aurait refusé", async () => {
    // Cet hôte-là ne range rien : il répond seulement que le lot est traité.
    const chercher = async (adresse) => (adresse === "/api/compte"
      ? reponse(200, LELIO)
      : reponse(200, { curseur: null, faits: [], encore: false, reparti: false, lignes: 0, recus: 0, connus: 0, refuses: 1 }));
    const stockage = fauxStockage();
    await synchroniser({ retour: "/", stockage, chercher, journal: fauxJournal([fait("a", 1, { qui: "lelio" })]) });
    expect(lireLaPage(stockage).deposes).toEqual(["a"]);
  });

  it("ne retient pas dans sa page les faits reçus que le journal a écartés", async () => {
    const abime = { id: "abime", quand: "hier", qui: "lelio", appareil: "appareil-2", fait: "etape-traversee", sur: "x" };
    const hote = fauxHote({ connecte: LELIO, lignes: [abime, fait("bon", 1, { qui: "lelio" })] });
    const journal = fauxJournal();
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(resultat.recus.map((f) => f.id)).toEqual(["bon"]);
    expect(lireLaPage(stockage).deposes).toEqual(["bon"]);
  });
});

describe("la synchronisation : quand ça se passe mal", () => {
  it("une panne pendant le dépôt ne marque rien : tout repart la fois suivante", async () => {
    const hote = fauxHote({ connecte: LELIO });
    hote.panneDuJournal = true;
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" })]);
    const stockage = fauxStockage();
    const rate = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(rate).toMatchObject({ etat: "injoignable", compte: "lelio", question: true });
    expect(lireLaPage(stockage).deposes).toEqual([]);

    hote.panneDuJournal = false;
    const reussi = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(reussi.etat).toBe("depose");
    expect(hote.lignes.map((f) => f.id)).toEqual(["a"]);
  });

  it("une réponse abîmée du dépôt compte pour une panne", async () => {
    const chercher = async (adresse) => (adresse === "/api/compte" ? reponse(200, LELIO) : reponse(200, { curseur: "trois" }));
    const stockage = fauxStockage();
    const resultat = await synchroniser({ retour: "/", stockage, chercher, journal: fauxJournal([fait("a", 1, { qui: "lelio" })]) });
    expect(resultat.etat).toBe("injoignable");
    expect(lireLaPage(stockage).deposes).toEqual([]);
  });

  it("s'arrête si l'hôte dit qu'un autre compte est connecté maintenant", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" })]);
    // Entre « qui joue » et le dépôt, Saul se connecte dans un autre onglet.
    const chercher = async (adresse, options) => {
      const rendu = await hote.chercher(adresse, options);
      if (adresse === "/api/compte") hote.connecte = SAUL;
      return rendu;
    };
    const stockage = fauxStockage();
    const resultat = await synchroniser({ retour: "/", stockage, chercher, journal });
    expect(resultat).toMatchObject({ etat: "autre-compte", compte: "lelio" });
    expect(hote.lignes).toEqual([]);
    expect(lireLaPage(stockage).deposes).toEqual([]);
  });

  it("dit « personne » si la session s'est fermée entre les deux appels", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" })]);
    const chercher = async (adresse, options) => {
      const rendu = await hote.chercher(adresse, options);
      if (adresse === "/api/compte") hote.connecte = null;
      return rendu;
    };
    const resultat = await synchroniser({ retour: "/", stockage: fauxStockage(), chercher, journal });
    expect(resultat.etat).toBe("personne");
    expect(journal.etat.quiJoue).toBeNull();
  });

  it("un autre refus de l'hôte compte pour une panne", async () => {
    const chercher = async (adresse) => (adresse === "/api/compte" ? reponse(200, LELIO) : reponse(403, { erreur: "Compte invalide." }));
    const resultat = await synchroniser({ retour: "/", stockage: fauxStockage(), chercher, journal: fauxJournal([fait("a", 1, { qui: "lelio" })]) });
    expect(resultat.etat).toBe("injoignable");
  });

  it("marche sans stockage : rien n'est retenu, rien ne casse", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const resultat = await synchroniser({ retour: "/", stockage: STOCKAGE_FERME, chercher: hote.chercher, journal: fauxJournal([fait("a", 1, { qui: "lelio" })]) });
    expect(resultat.etat).toBe("depose");
    expect(hote.lignes.map((f) => f.id)).toEqual(["a"]);
  });

  it("garde les faits reçus avant une panne", async () => {
    const lignes = Array.from({ length: 4 }, (_, n) => fait(`x${n}`, n, { qui: "lelio" }));
    const hote = fauxHote({ connecte: LELIO, lignes, parReponse: 2 });
    let depots = 0;
    const chercher = async (adresse, options) => {
      if (adresse === "/api/journal" && (depots += 1) === 2) throw new Error("coupure");
      return hote.chercher(adresse, options);
    };
    const journal = fauxJournal();
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const resultat = await synchroniser({ retour: "/", stockage, chercher, journal });
    expect(resultat.etat).toBe("injoignable");
    expect(resultat.recus.map((f) => f.id)).toEqual(["x0", "x1"]);
    expect(lireLaPage(stockage).curseur).toBe(2);
  });
});

describe("la synchronisation : l'hôte a perdu des lignes", () => {
  it("renvoie tout quand l'hôte dit « reparti »", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" }), fait("b", 2, { qui: "lelio" })]);
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(lireLaPage(stockage).curseur).toBe(2);

    // Le fichier est remis d'une sauvegarde plus ancienne : il ne reste que « a ».
    hote.lignes = hote.lignes.slice(0, 1);
    const resultat = await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(resultat.etat).toBe("depose");
    expect(hote.lignes.map((f) => f.id).sort()).toEqual(["a", "b"]);
    expect(lireLaPage(stockage).deposes.sort()).toEqual(["a", "b"]);
    expect(lireLaPage(stockage).curseur).toBe(2);
  });

  it("renvoie tout aussi sur un appareil non rattaché, en voyant le nombre de lignes baisser", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal([fait("a", 1, { qui: "lelio" }), fait("b", 2, { qui: "lelio" })]);
    const stockage = fauxStockage();
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });

    hote.lignes = [];
    journal.etat.faits = [...journal.etat.faits, fait("c", 3, { qui: "lelio" })];
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(hote.lignes.map((f) => f.id).sort()).toEqual(["a", "b", "c"]);
    expect(lireLaPage(stockage)).toMatchObject({ lignes: 3 });
  });
});

describe("la synchronisation : changer de compte sur le même appareil", () => {
  it("repart d'une page neuve pour le nouveau compte, sans mélanger les journaux", async () => {
    const hote = fauxHote({ connecte: LELIO });
    const journal = fauxJournal([fait("l", 1, { qui: "lelio" }), fait("s", 2, { qui: "saul" })]);
    const stockage = fauxStockage();
    await synchroniser({ retour: "/", stockage, chercher: hote.chercher, journal });
    expect(hote.lignes.map((f) => f.id)).toEqual(["l"]);

    const chezSaul = fauxHote({ connecte: SAUL });
    await synchroniser({ retour: "/", stockage, chercher: chezSaul.chercher, journal });
    expect(chezSaul.lignes.map((f) => [f.id, f.qui])).toEqual([["s", "saul"]]);
    expect(lireLaPage(stockage)).toMatchObject({ pour: "saul", deposes: ["s"] });
  });
});

describe("le rattachement", () => {
  it("écrit le nom de l'enfant sur l'appareil, et oublie son refus", () => {
    const stockage = fauxStockage();
    retenirLeRefus(stockage, "lelio");
    retenirLeRefus(stockage, "saul");
    expect(rattacher(stockage, "lelio")).toBe(true);
    expect(stockage.contenu[CLE_DU_JOUEUR]).toBe("lelio");
    expect(lireLaPage(stockage).refus).toEqual(["saul"]);
  });

  it("refuse un nom qui n'est pas un compte, et dit false si le stockage est fermé", () => {
    const stockage = fauxStockage();
    expect(rattacher(stockage, "Pas Un Compte")).toBe(false);
    expect(stockage.contenu[CLE_DU_JOUEUR]).toBeUndefined();
    expect(rattacher(STOCKAGE_FERME, "lelio")).toBe(false);
  });

  it("se défait : l'appareil n'a plus de nom, et la question ne revient pas", () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    expect(detacher(stockage, "lelio")).toBe(true);
    expect(stockage.contenu[CLE_DU_JOUEUR]).toBeUndefined();
    expect(lireLaPage(stockage).refus).toEqual(["lelio"]);
  });

  it("ne détache pas l'appareil d'un autre enfant", () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    expect(detacher(stockage, "saul")).toBe(false);
    expect(stockage.contenu[CLE_DU_JOUEUR]).toBe("lelio");
  });

  it("retenir et oublier un refus ne touchent pas au reste de la page", () => {
    const stockage = fauxStockage();
    ecrireLaPage(stockage, { pour: "lelio", curseur: 4, lignes: 4, deposes: ["a"], refus: [] });
    retenirLeRefus(stockage, "saul");
    retenirLeRefus(stockage, "saul");
    expect(lireLaPage(stockage)).toEqual({ pour: "lelio", curseur: 4, lignes: 4, deposes: ["a"], refus: ["saul"] });
    oublierLeRefus(stockage, "saul");
    expect(lireLaPage(stockage).refus).toEqual([]);
  });
});

// Une fausse cible d'événements (un document ou une fenêtre) : on y écoute, on y parle.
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

describe("surveiller le retour du joueur", () => {
  // Monte une surveillance sur un faux navigateur, et compte les retours signalés.
  function monter(visibilite = "visible") {
    const compte = { retours: 0 };
    const document = fausseCible({ visibilityState: visibilite });
    const fenetre = fausseCible();
    const arreter = surveillerLeRetour({ document, fenetre, auRetour: () => { compte.retours += 1; } });
    return { compte, document, fenetre, arreter };
  }

  it("tant que rien ne se passe, ne signale rien", () => {
    expect(monter().compte.retours).toBe(0);
  });

  it("le joueur revient sur l'onglet : un retour", () => {
    const { compte, document } = monter();
    document.dire("visibilitychange");
    expect(compte.retours).toBe(1);
  });

  it("l'onglet passe derrière : rien", () => {
    const { compte, document } = monter("hidden");
    document.dire("visibilitychange");
    expect(compte.retours).toBe(0);
  });

  it("la page ressort de la réserve du navigateur : un retour ; un premier affichage : rien", () => {
    const { compte, fenetre } = monter();
    fenetre.dire("pageshow", { persisted: false });
    expect(compte.retours).toBe(0);
    fenetre.dire("pageshow", { persisted: true });
    expect(compte.retours).toBe(1);
  });

  it("un autre onglet rattache l'appareil, ou vide le stockage : un retour chaque fois", () => {
    const { compte, fenetre } = monter();
    fenetre.dire("storage", { key: CLE_DU_JOUEUR });
    fenetre.dire("storage", { key: null });
    expect(compte.retours).toBe(2);
  });

  it("un autre onglet écrit sa page de dépôt, ou autre chose : rien, sinon deux onglets se réveilleraient sans fin", () => {
    const { compte, fenetre } = monter();
    fenetre.dire("storage", { key: CLE_DU_DEPOT });
    fenetre.dire("storage", { key: "jeu-physique:journal:v1" });
    expect(compte.retours).toBe(0);
  });

  it("une fois arrêtée, n'écoute plus rien", () => {
    const { compte, document, fenetre, arreter } = monter();
    arreter();
    document.dire("visibilitychange");
    fenetre.dire("pageshow", { persisted: true });
    fenetre.dire("storage", { key: null });
    expect(compte.retours).toBe(0);
  });
});

describe("la phrase qui dit où va le parcours", () => {
  it("ne dit rien sans hôte, ni avant la première réponse", () => {
    const rien = { texte: null, bouton: null };
    expect(phraseDuDepot({ etat: "sans-hote", compte: null, joueur: null })).toEqual(rien);
    expect(phraseDuDepot({ etat: "attente", compte: null, joueur: "lelio" })).toEqual(rien);
    expect(phraseDuDepot(null)).toEqual(rien);
    expect(phraseDuDepot({ etat: "depose", compte: null, joueur: null })).toEqual(rien);
  });

  it("personne n'est connecté : le parcours reste sur l'appareil", () => {
    const phrase = phraseDuDepot({ etat: "personne", compte: null, joueur: null });
    expect(phrase.texte).toContain("Personne n'est connecté");
    expect(phrase.texte).toContain("reste sur cet appareil");
    expect(phrase.bouton).toBe("connecter"); // le serveur a répondu : le réseau est là (route A, H3)
  });

  it("personne n'est connecté sur l'appareil d'un enfant : on dit à qui ira ce qui s'y fait", () => {
    const phrase = phraseDuDepot({ etat: "personne", compte: null, joueur: "lelio" });
    expect(phrase.texte).toContain("celui de lelio");
    expect(phrase.bouton).toBe("connecter");
  });

  it("« Me connecter » n'est offert que quand personne n'est connecté (route A, H3)", () => {
    for (const etat of ["injoignable", "parent", "autre-compte", "eleve", "depose", "attente", "sans-hote"]) {
      expect(phraseDuDepot({ etat, compte: "lelio", joueur: "lelio" }).bouton, etat).not.toBe("connecter");
    }
  });

  it("un parent : rien n'est gardé", () => {
    expect(phraseDuDepot({ etat: "parent", compte: "papa", joueur: "lelio" })).toEqual({
      texte: "Compte parent : rien n'est gardé dans le compte d'un enfant.", bouton: null,
    });
  });

  it("un élève sur son appareil : on le lui dit, et il peut s'en détacher", () => {
    const phrase = phraseDuDepot({ etat: "depose", compte: "lelio", joueur: "lelio" });
    expect(phrase.texte).toBe("Ton parcours est gardé dans le compte lelio. Cet appareil est le tien.");
    expect(phrase.bouton).toBe("detacher");
  });

  it("un élève sur un appareil sans nom : il peut dire que c'est le sien", () => {
    for (const etat of ["eleve", "depose"]) {
      const phrase = phraseDuDepot({ etat, compte: "lelio", joueur: null });
      expect(phrase.texte).toBe("Ce que tu fais ici, connecté, est gardé dans le compte lelio.");
      expect(phrase.bouton).toBe("rattacher");
    }
  });

  it("un élève sur l'appareil d'un autre : on dit à qui il est, sans bouton", () => {
    const phrase = phraseDuDepot({ etat: "depose", compte: "saul", joueur: "lelio" });
    expect(phrase.texte).toContain("gardé dans le compte saul");
    expect(phrase.texte).toContain("celui de lelio");
    expect(phrase.bouton).toBeNull();
  });

  it("une panne, ou un compte qui vient de changer : une phrase, pas de bouton", () => {
    expect(phraseDuDepot({ etat: "injoignable", compte: "lelio", joueur: "lelio" }).texte).toContain("Pas de réseau");
    expect(phraseDuDepot({ etat: "injoignable", compte: null, joueur: null }).bouton).toBeNull();
    expect(phraseDuDepot({ etat: "autre-compte", compte: "lelio", joueur: null }).texte).toContain("vient de changer");
  });
});

describe("demander : une demande à l'hôte, avec un délai", () => {
  it("rend le statut et le corps lu quand l'hôte répond à temps", async () => {
    const vus = [];
    const chercher = async (adresse, options) => { vus.push([adresse, options]); return reponse(200, { identifiant: "lelio" }); };
    const rendu = await demander(chercher, "/api/compte", { cache: "no-store" });
    expect(rendu).toEqual({ status: 200, ok: true, corps: { identifiant: "lelio" } });
    // La demande est partie avec ses options, plus de quoi la couper.
    expect(vus[0][0]).toBe("/api/compte");
    expect(vus[0][1].cache).toBe("no-store");
    expect(vus[0][1].signal.aborted).toBe(false);
  });

  it("une réponse qui n'est pas du JSON : le corps vaut null, le statut reste lisible", async () => {
    const chercher = async () => ({ status: 401, ok: false, json: async () => { throw new Error("pas du JSON"); } });
    expect(await demander(chercher, "/api/compte")).toEqual({ status: 401, ok: false, corps: null });
  });

  it("pas de réseau : l'erreur remonte, l'appelant en fait une panne", async () => {
    const chercher = async () => { throw new Error("plus de réseau"); };
    await expect(demander(chercher, "/api/compte")).rejects.toThrow("plus de réseau");
  });

  it("le délai est de quinze secondes", () => {
    expect(DELAI_DU_RESEAU_MS).toBe(15000);
  });

  it("l'hôte ne répond jamais : après le délai, la demande est coupée et l'erreur remonte", async () => {
    vi.useFakeTimers();
    try {
      let signal = null;
      const chercher = (adresse, options) => { signal = options.signal; return new Promise(() => {}); };
      const attente = demander(chercher, "/api/journal", {}, 2000);
      const verdict = expect(attente).rejects.toThrow("pas répondu à temps");
      await vi.advanceTimersByTimeAsync(1999);
      expect(signal.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      await verdict;
      expect(signal.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("une réponse arrivée à temps arrête le minuteur : rien n'est coupé ensuite", async () => {
    vi.useFakeTimers();
    try {
      let signal = null;
      const chercher = async (adresse, options) => { signal = options.signal; return reponse(200, {}); };
      await demander(chercher, "/api/compte", {}, 2000);
      await vi.advanceTimersByTimeAsync(5000);
      expect(signal.aborted).toBe(false);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("synchroniser : ce que la relecture du 4 décembre 2026 a fait ajouter", () => {
  const fait = (id, qui = "lelio") => ({ id, quand: "2026-12-07T16:00:00.000Z", qui, appareil: "a1", fait: "etape-traversee", sur: id });

  // Un hôte qui sait répondre « lelio est connecté », puis rend une ligne à lire.
  function hoteAUneLigne() {
    return async (adresse) => (adresse.endsWith("compte")
      ? reponse(200, { identifiant: "lelio", role: "eleve" })
      : reponse(200, { curseur: 1, faits: [fait("x1")], encore: true, reparti: false, lignes: 3 }));
  }

  it("si le journal de l'appareil n'a pas pu être écrit, le rang de lecture n'avance pas et la lecture s'arrête", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    let demandes = 0;
    const hote = hoteAUneLigne();
    const chercher = (adresse, options) => { demandes += 1; return hote(adresse, options); };
    const journal = { ...fauxJournal([]), garde: () => false };
    const rendu = await synchroniser({ retour: "/", stockage, chercher, journal });
    expect(rendu.etat).toBe("depose");
    expect(rendu.recus.map((f) => f.id)).toEqual(["x1"]);
    expect(lireLaPage(stockage).curseur).toBe(0);
    expect(lireLaPage(stockage).deposes).toEqual([]);
    // « qui joue ? », puis un seul envoi : malgré « encore », on ne lit pas la suite.
    expect(demandes).toBe(2);
  });

  it("un « Non » écrit dans le stockage pendant que l'hôte répond n'est pas écrasé par la page", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "saul" });
    const journal = fauxJournal([fait("f1")]);
    const chercher = async (adresse) => {
      if (adresse.endsWith("compte")) return reponse(200, { identifiant: "lelio", role: "eleve" });
      retenirLeRefus(stockage, "lelio");              // le joueur touche « Non » à ce moment
      return reponse(200, { curseur: null, faits: [], encore: false, reparti: false, lignes: 1 });
    };
    await synchroniser({ retour: "/", stockage, chercher, journal });
    expect(lireLaPage(stockage).refus).toEqual(["lelio"]);
    expect(lireLaPage(stockage).deposes).toEqual(["f1"]);
  });

  it("l'appareil détaché pendant que l'hôte répond : le résultat le dit, et la question n'est pas reposée", async () => {
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "lelio" });
    const journal = fauxJournal([fait("f1")]);
    const chercher = async (adresse) => {
      if (adresse.endsWith("compte")) return reponse(200, { identifiant: "lelio", role: "eleve" });
      detacher(stockage, "lelio");                    // « Ce n'est pas mon appareil »
      return reponse(200, { curseur: 1, faits: [], encore: true, reparti: false, lignes: 1 });
    };
    const rendu = await synchroniser({ retour: "/", stockage, chercher, journal });
    expect(rendu.joueur).toBeNull();
    expect(rendu.question).toBe(false);
    expect(lireLaPage(stockage).refus).toEqual(["lelio"]);
  });

  it("l'hôte ne répond pas à « qui joue ? » : après le délai, c'est une panne comme une autre", async () => {
    vi.useFakeTimers();
    try {
      const journal = fauxJournal([]);
      const attente = synchroniser({
        retour: "/", stockage: fauxStockage(), chercher: () => new Promise(() => {}), journal, delaiMs: 1000,
      });
      await vi.advanceTimersByTimeAsync(1000);
      expect((await attente).etat).toBe("injoignable");
      // Une panne ne dit pas que le joueur est parti : on n'a rien dit au journal.
      expect(journal.etat.quiJoue).toBe("jamais-dit");
    } finally {
      vi.useRealTimers();
    }
  });
});
