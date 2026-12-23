// Les essais de hote.js : ce que le jeu apprend de l'appli qui l'a ouvert.
import { describe, it, expect } from "vitest";
import {
  CLE_DE_LA_LECTURE,
  adresseDeLaProgression,
  adresseDUneEtape,
  lireLaReponse,
  lireLaCreature,
  garderLaLecture,
  derniereLecture,
  oublierLaLecture,
  interrogerLHote,
  surveillerLHote,
  lireLEnTete,
  EN_TETES_DES_CARTES,
} from "./hote.js";

// Un faux carnet de navigateur : les trois gestes de localStorage, rien de plus.
function fauxCarnet(depart = {}) {
  const contenu = { ...depart };
  return {
    contenu,
    getItem: (cle) => (cle in contenu ? contenu[cle] : null),
    setItem: (cle, valeur) => { contenu[cle] = String(valeur); },
    removeItem: (cle) => { delete contenu[cle]; },
  };
}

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

// Une progression comme l'appli de la famille en écrit : on n'en regarde que trois champs.
const PROGRESSION = {
  version: 2,
  modifieLe: "2026-11-28T08:00:00.000Z",
  niveauxOuverts: 4,
  creature: { nom: "Braise", stade: 2 },
  validees: { DIST: "2026-11-20T10:00:00.000Z", SIGNE: "2026-11-22T10:00:00.000Z" },
  competences: {
    DIST: { tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null })) },
    DOUBLE: { tentatives: [{ juste: true }, { juste: false, code: "SIGNE_OUBLIE" }, { juste: true }, { juste: true }] },
    FACT_COMMUN: { tentatives: [] },
  },
};

describe("l'adresse de la progression", () => {
  it("se lit à côté de l'adresse de retour", () => {
    expect(adresseDeLaProgression("/")).toBe("/api/progression");
    expect(adresseDeLaProgression("/famille/")).toBe("/famille/api/progression");
  });

  it("ne garde ni la page ni ce qui suit le « ? » de l'adresse de retour", () => {
    expect(adresseDeLaProgression("/index.html")).toBe("/api/progression");
    expect(adresseDeLaProgression("/famille/index.html?onglet=jeu#haut")).toBe("/famille/api/progression");
  });

  it("sans adresse de retour, il n'y a pas d'hôte : pas d'adresse", () => {
    expect(adresseDeLaProgression(null)).toBe(null);
    expect(adresseDeLaProgression(undefined)).toBe(null);
  });
});

describe("l'adresse d'une étape", () => {
  it("ouvre l'appli sur le geste, et lui dit où revenir", () => {
    const adresse = adresseDUneEtape("/", "IR_CARRE_PLUS", "/jeu-physique/?retour=/");
    expect(adresse.startsWith("/?")).toBe(true);
    const lus = new URLSearchParams(adresse.slice(2));
    expect(lus.get("geste")).toBe("IR_CARRE_PLUS");
    // L'adresse du jeu revient entière, avec sa propre adresse de retour dedans.
    expect(lus.get("retour")).toBe("/jeu-physique/?retour=/");
  });

  it("garde ce que l'adresse de retour portait déjà", () => {
    const adresse = adresseDUneEtape("/famille/?eleve=1", "DIST", "/jeu-physique/?retour=%2Ffamille%2F%3Feleve%3D1");
    expect(adresse.startsWith("/famille/?")).toBe(true);
    const lus = new URLSearchParams(adresse.split("?")[1]);
    expect(lus.get("eleve")).toBe("1");
    expect(lus.get("geste")).toBe("DIST");
    expect(lus.get("retour")).toBe("/jeu-physique/?retour=%2Ffamille%2F%3Feleve%3D1");
  });

  it("un geste déjà présent dans l'adresse de retour est remplacé, pas doublé", () => {
    const adresse = adresseDUneEtape("/?geste=SIGNE", "DIST", "/jeu-physique/");
    expect(new URLSearchParams(adresse.split("?")[1]).getAll("geste")).toEqual(["DIST"]);
  });

  it("sans adresse de retour, ou sans geste : pas d'adresse", () => {
    expect(adresseDUneEtape(null, "DIST", "/jeu-physique/")).toBe(null);
    expect(adresseDUneEtape("/", null, "/jeu-physique/")).toBe(null);
    expect(adresseDUneEtape("/", "", "/jeu-physique/")).toBe(null);
  });
});

describe("la lecture prudente de la réponse", () => {
  it("ne retient que les compétences validées, le compte des dernières réponses et le dragon", () => {
    const lecture = lireLaReponse(PROGRESSION);
    expect(lecture).toEqual({
      validees: ["DIST", "SIGNE"],
      comptes: { DIST: { justes: 10, sur: 10 }, DOUBLE: { justes: 3, sur: 4 } },
      creature: { stade: 2, nom: "Braise" },
      enTeteDesCartes: "classe",
    });
  });

  it("ne compte que les dix dernières réponses", () => {
    const tentatives = [
      ...Array.from({ length: 5 }, () => ({ juste: false })),   // les plus anciennes : oubliées
      ...Array.from({ length: 3 }, () => ({ juste: false })),
      ...Array.from({ length: 7 }, () => ({ juste: true })),
    ];
    expect(lireLaReponse({ competences: { RECO: { tentatives } } }).comptes.RECO).toEqual({ justes: 7, sur: 10 });
  });

  it("un compte tout neuf (réponse vide) se lit : rien de validé, rien de compté, un œuf sans nom", () => {
    expect(lireLaReponse({})).toEqual({ validees: [], comptes: {}, creature: { stade: 0, nom: null }, enTeteDesCartes: "classe" });
  });

  it("une réponse qui n'est pas un objet est abîmée : null", () => {
    for (const corps of [null, undefined, "oui", 12, true, [], [{ validees: {} }]]) {
      expect(lireLaReponse(corps), JSON.stringify(corps)).toBe(null);
    }
  });

  it("des champs abîmés sont laissés de côté, le reste se lit", () => {
    const lecture = lireLaReponse({
      validees: ["DIST"],                                   // une liste au lieu d'un objet
      creature: "un dragon",                                // un texte au lieu d'un objet
      competences: {
        DIST: { tentatives: "dix" },
        SIGNE: null,
        DOUBLE: { tentatives: [null, 3, { juste: "oui" }, { juste: true }] },
      },
    });
    // Dans DOUBLE, seule la vraie réussite compte ; les quatre lignes sont des réponses.
    expect(lecture).toEqual({ validees: [], comptes: { DOUBLE: { justes: 1, sur: 4 } }, creature: { stade: 0, nom: null }, enTeteDesCartes: "classe" });
  });

  it("une date de validation qui n'en est pas une ne valide rien", () => {
    const validees = {
      DIST: "2026-11-20T10:00:00.000Z", FACT_COMMUN: "2026-11-21",
      SIGNE: "", DOUBLE: null, RECO: false, COMPOSE: "n'importe quoi", IR_DIFF: "oui", CANONIQUE: 20261120, PRODUIT_NUL: true,
    };
    expect(lireLaReponse({ validees }).validees).toEqual(["DIST", "FACT_COMMUN"]);
  });

  it("une réponse énorme est lue sans tout garder : deux cents noms au plus", () => {
    const noms = Array.from({ length: 500 }, (_, i) => "G" + i);
    const lecture = lireLaReponse({
      validees: Object.fromEntries(noms.map((nom) => [nom, "2026-11-20T10:00:00.000Z"])),
      competences: Object.fromEntries(noms.map((nom) => [nom, { tentatives: [{ juste: true }] }])),
    });
    expect(lecture.validees.length).toBe(200);
    expect(Object.keys(lecture.comptes).length).toBe(200);
    expect(lecture.validees[0]).toBe("G0");
  });

  it("les comptes des compétences de « Ma séance » sont lus, par leur liste exacte ; pas leurs « validees » (V2-E·a, 22/12/2026)", () => {
    const dix = (justes) => ({ tentatives: Array.from({ length: 10 }, (_, i) => ({ juste: i < justes })) });
    const lecture = lireLaReponse({
      validees: { "vec-somme": "2026-11-20" },
      competences: { "vec-somme": dix(3), "phy-poids": dix(4), "phy-inconnu": dix(1), "vec-": dix(1), DIST: dix(9) },
    });
    expect(lecture.comptes).toEqual({ "vec-somme": { justes: 3, sur: 10 }, "phy-poids": { justes: 4, sur: 10 }, DIST: { justes: 9, sur: 10 } });
    expect(lecture.validees).toEqual([]);
  });

  it("un nom de compétence étrange est écarté", () => {
    const corps = JSON.parse('{"validees":{"__proto__":"2026-11-20","constructor":"2026-11-20","DIST":"2026-11-20","un geste":"2026-11-20","<b>":"2026-11-20"},"competences":{"__proto__":{"tentatives":[{"juste":true}]}}}');
    const lecture = lireLaReponse(corps);
    expect(lecture.validees).toEqual(["DIST"]);
    expect(Object.keys(lecture.comptes)).toEqual([]);
  });
});

describe("le dragon lu chez l'hôte", () => {
  it("un dragon bien écrit se lit tel quel", () => {
    expect(lireLaCreature({ nom: "Braise", stade: 4 })).toEqual({ stade: 4, nom: "Braise" });
    expect(lireLaCreature({ nom: null, stade: 0 })).toEqual({ stade: 0, nom: null });
    expect(lireLaCreature({ nom: "Braise", stade: 5, autre: "ignoré" })).toEqual({ stade: 5, nom: "Braise" });
  });

  it("un stade qui n'est pas un entier de 0 à 5 redevient un œuf", () => {
    for (const stade of [-1, 2.5, "3", NaN, Infinity, null, undefined, true, [2], {}]) {
      expect(lireLaCreature({ nom: "Braise", stade }), String(stade)).toEqual({ stade: 0, nom: "Braise" });
    }
  });

  it("un stade entier plus grand que le dernier reste un dragon accompli, comme chez l'hôte", () => {
    expect(lireLaCreature({ nom: "Braise", stade: 6 })).toEqual({ stade: 5, nom: "Braise" });
    expect(lireLaCreature({ nom: null, stade: 99 })).toEqual({ stade: 5, nom: null });
  });

  it("le nom est nettoyé : espaces du bord, signes invisibles, vingt-quatre lettres au plus", () => {
    expect(lireLaCreature({ stade: 2, nom: "  Braise  " }).nom).toBe("Braise");
    expect(lireLaCreature({ stade: 2, nom: "Bra\u0000i\nse\u007f" }).nom).toBe("Braise");
    expect(lireLaCreature({ stade: 2, nom: "x".repeat(60) }).nom).toBe("x".repeat(24));
    // Un nom reste un texte : des chevrons n'y sont que des lettres, écrites telles quelles.
    expect(lireLaCreature({ stade: 2, nom: "<b>Feu</b>" }).nom).toBe("<b>Feu</b>");
  });

  it("un nom vide, ou qui n'est pas un texte, compte pour « pas de nom »", () => {
    for (const nom of ["", "   ", "\n", null, undefined, 12, true, ["Braise"], { nom: "Braise" }]) {
      expect(lireLaCreature({ stade: 2, nom }), JSON.stringify(nom)).toEqual({ stade: 2, nom: null });
    }
  });

  it("ce qui n'est pas un objet donne un œuf sans nom", () => {
    for (const valeur of [null, undefined, "dragon", 3, true, [], [{ stade: 3 }]]) {
      expect(lireLaCreature(valeur), JSON.stringify(valeur)).toEqual({ stade: 0, nom: null });
    }
  });
});

describe("la dernière lecture gardée", () => {
  const lecture = { validees: ["DIST"], comptes: { SIGNE: { justes: 7, sur: 10 } }, creature: { stade: 3, nom: "Braise" }, enTeteDesCartes: "classe" };

  it("se garde et se relit telle quelle", () => {
    const carnet = fauxCarnet();
    garderLaLecture(carnet, lecture);
    expect(Object.keys(carnet.contenu)).toEqual([CLE_DE_LA_LECTURE]);
    expect(derniereLecture(carnet)).toEqual(lecture);
  });

  it("rien de gardé : null", () => {
    expect(derniereLecture(fauxCarnet())).toBe(null);
  });

  it("une note abîmée dans le carnet se lit comme « rien »", () => {
    for (const note of ["", "{", "null", "[]", '{"version":1}', '{"version":2,"validees":[],"comptes":{}}', '{"version":1,"validees":"DIST","comptes":{}}']) {
      expect(derniereLecture(fauxCarnet({ [CLE_DE_LA_LECTURE]: note })), note).toBe(null);
    }
  });

  it("un compte abîmé dans la note est écarté, le reste se lit", () => {
    const note = JSON.stringify({ version: 1, validees: ["DIST", 4, "un geste"], comptes: { SIGNE: { justes: 7, sur: 10 }, DOUBLE: { justes: 12, sur: 10 }, RECO: { justes: "3", sur: 4 }, COMPOSE: null }, creature: { stade: 3, nom: "Braise", couleur: "rouge" }, enTeteDesCartes: "classe" });
    expect(derniereLecture(fauxCarnet({ [CLE_DE_LA_LECTURE]: note }))).toEqual(lecture);
  });

  it("une note d'avant les cartes, sans dragon, se lit encore : un œuf sans nom", () => {
    const note = JSON.stringify({ version: 1, validees: ["DIST"], comptes: {} });
    expect(derniereLecture(fauxCarnet({ [CLE_DE_LA_LECTURE]: note }))).toEqual({ validees: ["DIST"], comptes: {}, creature: { stade: 0, nom: null }, enTeteDesCartes: "classe" });
  });

  it("un dragon retouché dans la note est relu avec la même méfiance", () => {
    const note = (creature) => JSON.stringify({ version: 1, validees: [], comptes: {}, creature });
    expect(derniereLecture(fauxCarnet({ [CLE_DE_LA_LECTURE]: note({ stade: -3, nom: 12 }) })).creature).toEqual({ stade: 0, nom: null });
    expect(derniereLecture(fauxCarnet({ [CLE_DE_LA_LECTURE]: note({ stade: 99, nom: 12 }) })).creature).toEqual({ stade: 5, nom: null });
  });

  it("s'oublie", () => {
    const carnet = fauxCarnet();
    garderLaLecture(carnet, lecture);
    oublierLaLecture(carnet);
    expect(derniereLecture(carnet)).toBe(null);
  });

  it("sans carnet, ou avec un carnet qui refuse, rien ne casse", () => {
    const refus = { getItem() { throw new Error("interdit"); }, setItem() { throw new Error("plein"); }, removeItem() { throw new Error("interdit"); } };
    for (const carnet of [null, undefined, refus]) {
      expect(() => garderLaLecture(carnet, lecture)).not.toThrow();
      expect(() => oublierLaLecture(carnet)).not.toThrow();
      expect(derniereLecture(carnet)).toBe(null);
    }
  });
});

describe("une adresse de retour qui mène ailleurs", () => {
  // hote.js ne se fie pas à ce qu'on lui passe : même si retour.js laissait passer une de
  // ces adresses, aucune ne doit donner une adresse où appeler, ni où envoyer le joueur.
  const AILLEURS = ["/.//exemple.fr/", "/a/..//exemple.fr/", "/%2e//exemple.fr/", "/\t/exemple.fr", "/\n/exemple.fr", "/\t/[", "//exemple.fr", "https://exemple.fr/", "/\\exemple.fr", "exercices", ""];

  it("ne donne ni adresse de progression, ni adresse d'étape", () => {
    for (const retour of AILLEURS) {
      expect(adresseDeLaProgression(retour)).toBe(null);
      expect(adresseDUneEtape(retour, "DIST", "/jeu-physique/?retour=/")).toBe(null);
    }
  });

  it("n'appelle pas le réseau, ne casse pas, ne touche pas au carnet", async () => {
    for (const retour of AILLEURS) {
      const carnet = fauxCarnet();
      garderLaLecture(carnet, { validees: ["DIST"], comptes: {}, creature: { stade: 0, nom: null }, enTeteDesCartes: "classe" });
      let appels = 0;
      const resultat = await interrogerLHote(retour, carnet, async () => { appels++; return reponse(200, PROGRESSION); });
      expect(resultat).toEqual({ etat: "sans-hote", lecture: null });
      expect(appels).toBe(0);
      expect(derniereLecture(carnet)).toEqual({ validees: ["DIST"], comptes: {}, creature: { stade: 0, nom: null }, enTeteDesCartes: "classe" });
    }
  });
});

describe("interroger l'hôte", () => {
  const gardee = { validees: ["DIST"], comptes: {}, creature: { stade: 1, nom: null }, enTeteDesCartes: "classe" };

  it("sans adresse de retour : aucun appel au réseau, pas de lecture, le carnet n'est pas touché", async () => {
    const carnet = fauxCarnet();
    garderLaLecture(carnet, gardee);
    let appels = 0;
    const resultat = await interrogerLHote(null, carnet, async () => { appels++; return reponse(200, PROGRESSION); });
    expect(resultat).toEqual({ etat: "sans-hote", lecture: null });
    expect(appels).toBe(0);
    expect(derniereLecture(carnet)).toEqual(gardee);
  });

  it("l'hôte répond : la lecture est rendue et gardée", async () => {
    const carnet = fauxCarnet();
    const demandes = [];
    const resultat = await interrogerLHote("/", carnet, async (adresse) => { demandes.push(adresse); return reponse(200, PROGRESSION); });
    expect(demandes).toEqual(["/api/progression"]);
    expect(resultat.etat).toBe("lue");
    expect(resultat.lecture.validees).toEqual(["DIST", "SIGNE"]);
    expect(derniereLecture(carnet)).toEqual(resultat.lecture);
  });

  it("le réseau ne répond pas : on rend la dernière lecture gardée", async () => {
    const carnet = fauxCarnet();
    garderLaLecture(carnet, gardee);
    const resultat = await interrogerLHote("/", carnet, async () => { throw new TypeError("Failed to fetch"); });
    expect(resultat).toEqual({ etat: "injoignable", lecture: gardee });
    expect(derniereLecture(carnet)).toEqual(gardee);
  });

  it("le réseau ne répond pas et rien n'est gardé : pas de lecture, rien ne casse", async () => {
    const resultat = await interrogerLHote("/", fauxCarnet(), async () => { throw new TypeError("Failed to fetch"); });
    expect(resultat).toEqual({ etat: "injoignable", lecture: null });
  });

  it("une réponse abîmée (page d'erreur, texte, panne du serveur) ne remplace pas la lecture gardée", async () => {
    const cas = [reponse(200, new SyntaxError("Unexpected token <")), reponse(200, "bonjour"), reponse(200, []), reponse(500, {}), reponse(404, {})];
    for (const fausse of cas) {
      const carnet = fauxCarnet();
      garderLaLecture(carnet, gardee);
      const resultat = await interrogerLHote("/", carnet, async () => fausse);
      expect(resultat).toEqual({ etat: "injoignable", lecture: gardee });
      expect(derniereLecture(carnet)).toEqual(gardee);
    }
  });

  it("personne n'est connecté (401) : pas de lecture, et l'ancienne est oubliée", async () => {
    // Le jeu ne garde pas la lecture de quelqu'un qui n'est plus connecté. Ce n'est PAS
    // un remède pour l'appareil partagé : l'hôte ne sert le jeu qu'à un joueur connecté,
    // ce refus n'arrive donc presque jamais (voir « L'appareil partagé » dans hote.js).
    for (const statut of [401, 403]) {
      const carnet = fauxCarnet();
      garderLaLecture(carnet, gardee);
      const resultat = await interrogerLHote("/", carnet, async () => reponse(statut, { erreur: "Non connecté." }));
      expect(resultat).toEqual({ etat: "refusee", lecture: null });
      expect(derniereLecture(carnet)).toBe(null);
    }
  });

  it("une réponse que l'on n'attend plus n'écrit rien dans le carnet", async () => {
    // Deux questions se croisent : la plus ancienne répond en dernier. Sa réponse ne doit
    // ni remplacer la lecture gardée, ni la faire oublier.
    const plusAttendue = () => false;
    for (const fausse of [reponse(200, PROGRESSION), reponse(401, {}), reponse(500, {})]) {
      const carnet = fauxCarnet();
      garderLaLecture(carnet, gardee);
      const resultat = await interrogerLHote("/", carnet, async () => fausse, plusAttendue);
      expect(resultat).toEqual({ etat: "depassee", lecture: null });
      expect(derniereLecture(carnet)).toEqual(gardee);
    }
    // Même chose quand le réseau casse au lieu de répondre.
    const carnet = fauxCarnet();
    const resultat = await interrogerLHote("/", carnet, async () => { throw new TypeError("Failed to fetch"); }, plusAttendue);
    expect(resultat).toEqual({ etat: "depassee", lecture: null });
  });

  it("la question « est-elle encore attendue ? » est posée après la réponse, pas avant", async () => {
    let attendue = true;
    const carnet = fauxCarnet();
    garderLaLecture(carnet, gardee);
    const resultat = await interrogerLHote("/", carnet, async () => { attendue = false; return reponse(200, PROGRESSION); }, () => attendue);
    expect(resultat.etat).toBe("depassee");
    expect(derniereLecture(carnet)).toEqual(gardee);
  });

  it("une fonction de réseau qui casse tout de suite ne fait pas casser la promesse", async () => {
    const resultat = await interrogerLHote("/", fauxCarnet(), () => { throw new Error("pas de réseau ici"); });
    expect(resultat).toEqual({ etat: "injoignable", lecture: null });
  });

  it("sans carnet, la lecture est rendue quand même", async () => {
    const resultat = await interrogerLHote("/", null, async () => reponse(200, PROGRESSION));
    expect(resultat.etat).toBe("lue");
    expect(resultat.lecture.validees).toEqual(["DIST", "SIGNE"]);
  });
});

// Un faux document et une fausse fenêtre : ils retiennent qui écoute quoi, et « dire »
// prévient ceux qui écoutent, comme le navigateur le ferait.
// Reçoit : les champs à poser dessus au départ (« visibilityState » pour un document).
// Renvoie : la fausse cible, avec « ecouteurs » (qui écoute quoi) et « dire(nom, evenement) ».
function fausseCible(depart = {}) {
  const ecouteurs = {};
  return {
    ...depart,
    ecouteurs,
    addEventListener: (nom, fonction) => { (ecouteurs[nom] ??= []).push(fonction); },
    removeEventListener: (nom, fonction) => {
      ecouteurs[nom] = (ecouteurs[nom] ?? []).filter((autre) => autre !== fonction);
    },
    dire: (nom, evenement = {}) => { for (const fonction of ecouteurs[nom] ?? []) fonction(evenement); },
  };
}

describe("surveiller l'hôte : l'onglet du jeu resté ouvert", () => {
  // Monte une surveillance sur un faux navigateur, et note dans « gestes » ce qu'elle
  // déclenche, dans l'ordre : "relire" (relire la note du carnet) et "interroger" (reposer
  // la question à l'hôte).
  // Reçoit : l'état de l'onglet, "visible" (par défaut) ou "hidden".
  // Renvoie : { gestes, document, fenetre, arreter }.
  function monter(visibilite = "visible") {
    const gestes = [];
    const document = fausseCible({ visibilityState: visibilite });
    const fenetre = fausseCible();
    const arreter = surveillerLHote({
      document, fenetre,
      relire: () => gestes.push("relire"),
      interroger: () => gestes.push("interroger"),
    });
    return { gestes, document, fenetre, arreter };
  }

  it("tant que rien ne se passe, ne fait rien", () => {
    expect(monter().gestes).toEqual([]);
  });

  it("le joueur revient sur l'onglet : on relit la note, puis on repose la question", () => {
    const { gestes, document } = monter();
    document.dire("visibilitychange");
    expect(gestes).toEqual(["relire", "interroger"]);
  });

  it("l'onglet passe derrière : rien", () => {
    const { gestes, document } = monter("hidden");
    document.dire("visibilitychange");
    expect(gestes).toEqual([]);
  });

  it("la page ressort de la réserve du navigateur : on relit la note, puis on repose la question", () => {
    const { gestes, fenetre } = monter();
    fenetre.dire("pageshow", { persisted: true });
    expect(gestes).toEqual(["relire", "interroger"]);
  });

  it("une page qui s'affiche pour la première fois ne demande rien de plus", () => {
    const { gestes, fenetre } = monter();
    fenetre.dire("pageshow", { persisted: false });
    expect(gestes).toEqual([]);
  });

  it("un autre onglet efface la note : on la relit, sans rien demander à l'hôte", () => {
    const { gestes, fenetre } = monter("hidden");
    fenetre.dire("storage", { key: CLE_DE_LA_LECTURE, newValue: null });
    expect(gestes).toEqual(["relire"]);
  });

  it("un autre onglet écrit une nouvelle note : on la relit aussi", () => {
    const { gestes, fenetre } = monter("hidden");
    fenetre.dire("storage", { key: CLE_DE_LA_LECTURE, newValue: "{}" });
    expect(gestes).toEqual(["relire"]);
  });

  it("un autre onglet vide tout le carnet (clé absente) : la note est partie avec, on relit", () => {
    const { gestes, fenetre } = monter("hidden");
    fenetre.dire("storage", { key: null, newValue: null });
    expect(gestes).toEqual(["relire"]);
  });

  it("une autre clé du carnet ne regarde pas l'hôte : rien", () => {
    const { gestes, fenetre } = monter("hidden");
    fenetre.dire("storage", { key: "jeu-physique:parcours:v1", newValue: "{}" });
    fenetre.dire("storage", { key: CLE_DE_LA_LECTURE + ":autre", newValue: null });
    expect(gestes).toEqual([]);
  });

  it("la fonction rendue arrête tout : plus personne n'écoute", () => {
    const { gestes, document, fenetre, arreter } = monter();
    arreter();
    document.dire("visibilitychange");
    fenetre.dire("pageshow", { persisted: true });
    fenetre.dire("storage", { key: CLE_DE_LA_LECTURE, newValue: null });
    expect(gestes).toEqual([]);
    expect(Object.values(document.ecouteurs).flat()).toEqual([]);
    expect(Object.values(fenetre.ecouteurs).flat()).toEqual([]);
  });

  it("n'écoute que trois choses : le retour sur l'onglet, la réserve, le carnet", () => {
    const { document, fenetre } = monter();
    expect(Object.keys(document.ecouteurs)).toEqual(["visibilitychange"]);
    expect(Object.keys(fenetre.ecouteurs).sort()).toEqual(["pageshow", "storage"]);
  });
});

// L'en-tête des cartes (16/12/2026, PROCHAINE-TRANCHE.md de 20 h 15, réponse 5) : réglé par le
// parent chez l'hôte, lu avec la même méfiance que le reste.
describe("l'en-tête des cartes, réglé par le parent", () => {
  it("se lit dans la réponse ; une valeur inconnue ou absente vaut « classe »", () => {
    for (const valeur of EN_TETES_DES_CARTES) expect(lireLaReponse({ enTeteDesCartes: valeur }).enTeteDesCartes).toBe(valeur);
    for (const valeur of [undefined, null, "", "CLASSE", 3, {}, "<script>"]) expect(lireLEnTete(valeur), String(valeur)).toBe("classe");
  });

  it("se garde dans le carnet et se relit", () => {
    const carnet = fauxCarnet({});
    garderLaLecture(carnet, { validees: [], comptes: {}, creature: { stade: 0, nom: null }, enTeteDesCartes: "les-deux" });
    expect(derniereLecture(carnet).enTeteDesCartes).toBe("les-deux");
  });
});

// Les étapes en préparation (17 décembre 2026, correctif C) : le réglage du parent se lit, et ne se lit que vrai.
import { lireLaReponse as lire, cacherLesEtapesEnPreparation } from "./hote.js";
describe("le réglage « montrer les étapes en préparation »", () => {
  it("se lit quand il vaut true, et seulement alors", () => {
    expect(lire({ montrerEnPreparation: true }).montrerEnPreparation).toBe(true);
    for (const v of [false, "true", 1, undefined]) expect(lire({ montrerEnPreparation: v })).not.toHaveProperty("montrerEnPreparation");
  });
  it("cache les étapes à un enfant connecté, pas au jeu ouvert seul, pas à un enfant à qui le parent les a ouvertes", () => {
    expect(cacherLesEtapesEnPreparation(true, null)).toBe(true);
    expect(cacherLesEtapesEnPreparation(true, { montrerEnPreparation: true })).toBe(false);
    expect(cacherLesEtapesEnPreparation(false, null)).toBe(false);
  });
});

// La lecture à voix haute (21 décembre 2026, V2-J) : le réglage du parent se lit, ne se lit que vrai,
// et se garde dans le carnet pour les visites sans réseau.
describe("le réglage « lire les consignes à voix haute »", () => {
  it("se lit quand il vaut true, et seulement alors", () => {
    expect(lire({ lectureAVoixHaute: true }).lectureAVoixHaute).toBe(true);
    for (const v of [false, "true", 1, undefined, null]) expect(lire({ lectureAVoixHaute: v })).not.toHaveProperty("lectureAVoixHaute");
  });
  it("voyage à côté de « en préparation » sans le toucher", () => {
    expect(lire({ lectureAVoixHaute: true })).not.toHaveProperty("montrerEnPreparation");
    expect(lire({ montrerEnPreparation: true, lectureAVoixHaute: true })).toMatchObject({ montrerEnPreparation: true, lectureAVoixHaute: true });
  });
  it("se garde dans le carnet et se relit (hors ligne), et une note retouchée ne l'allume pas", () => {
    const carnet = fauxCarnet({});
    garderLaLecture(carnet, { ...lire({ lectureAVoixHaute: true }) });
    expect(derniereLecture(carnet).lectureAVoixHaute).toBe(true);
    const retouchee = fauxCarnet({ [CLE_DE_LA_LECTURE]: JSON.stringify({ version: 1, validees: [], comptes: {}, lectureAVoixHaute: "oui" }) });
    expect(derniereLecture(retouchee)).not.toHaveProperty("lectureAVoixHaute");
  });
});

// Le chapitre du moment (23 décembre 2026, l'entraînement de 4e) : le réglage du parent se lit, relu
// avec méfiance (commun/chapitres-du-moment.js), et se garde dans le carnet pour les visites sans réseau.
describe("le réglage « chapitre du moment »", () => {
  it("se lit relu : clés et états inconnus ignorés, un seul « en ce moment », absent s'il est vide", () => {
    expect(lire({ chapitresDuMoment: { "4e-puissances": "en-ce-moment", "4e-triangles": "vu" } }).chapitresDuMoment).toEqual({ "4e-puissances": "en-ce-moment", "4e-triangles": "vu" });
    expect(lire({ chapitresDuMoment: { "4e-triangles": "en-ce-moment", "4e-puissances": "en-ce-moment", inconnu: "vu" } }).chapitresDuMoment).toEqual({ "4e-puissances": "en-ce-moment" });
    for (const v of [{}, { inconnu: "vu" }, "vu", null, undefined, []]) expect(lire({ chapitresDuMoment: v })).not.toHaveProperty("chapitresDuMoment");
  });
  it("se garde dans le carnet et se relit (hors ligne) ; une note retouchée ne passe pas", () => {
    const carnet = fauxCarnet({});
    garderLaLecture(carnet, { ...lire({ chapitresDuMoment: { "4e-puissances": "en-ce-moment" } }) });
    expect(derniereLecture(carnet).chapitresDuMoment).toEqual({ "4e-puissances": "en-ce-moment" });
    const retouchee = fauxCarnet({ [CLE_DE_LA_LECTURE]: JSON.stringify({ version: 1, validees: [], comptes: {}, chapitresDuMoment: { "4e-puissances": "toujours" } }) });
    expect(derniereLecture(retouchee)).not.toHaveProperty("chapitresDuMoment");
  });
});
