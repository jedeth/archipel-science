// Le dépôt des commentaires de relecture, essayé en vrai : on charge le module comme le jeu
// le charge, devant un faux navigateur et un faux hôte.
//
// Ce que ces essais prouvent : les branchements. Les règles sont dans relecture.js, éprouvées
// une à une dans relecture.test.js.
//
// Chaque essai recharge les fichiers de zéro (vi.resetModules) : c'est comme fermer le jeu
// et le rouvrir.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CLE_DE_LA_FILE, CLE_DE_L_INTERRUPTEUR } from "./relecture.js";

const ENTETE = "X-Commentaires-Compte";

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

const reponse = (statut, corps) => ({ status: statut, ok: statut >= 200 && statut < 300, json: async () => corps });

/*
  Un faux hôte : il garde les lignes de commentaire d'un compte, comme l'appli.
    compte     : qui a ouvert une session, { identifiant, role, relecteur }, ou null ;
    lignes     : ce qu'il a reçu ;
    appels     : les adresses demandées, dans l'ordre (pour compter les essais) ;
    panne      : « reseau » pour ne jamais répondre, ou null.
*/
function fauxHote({ compte = { identifiant: "test", role: "eleve", relecteur: true } } = {}) {
  const hote = { compte, lignes: [], fils: [], appels: [], panne: null };
  hote.chercher = async (adresse, options = {}) => {
    hote.appels.push(adresse);
    if (hote.panne === "reseau") throw new Error("Pas de réseau.");
    if (adresse.endsWith("/api/compte")) {
      if (hote.compte === null) return reponse(401, { erreur: "Non connecté." });
      // Le serveur n'ajoute « relecteur » que si le droit est porté (jamais false).
      const { relecteur, ...reste } = hote.compte;
      return reponse(200, relecteur ? { ...reste, relecteur: true } : reste);
    }
    if (!adresse.endsWith("/api/commentaires")) return reponse(404, {});
    // Le droit retiré : 404, jamais 403 — on n'apprend pas que la route existe.
    if (!hote.compte?.relecteur) return reponse(404, { erreur: "Page introuvable." });
    // La lecture seule : les fils, sans rien déposer.
    if ((options.method ?? "GET") === "GET") return reponse(200, { fils: hote.fils, plein: false });
    if (options.headers?.[ENTETE] !== hote.compte.identifiant) return reponse(403, { erreur: "autre-compte" });
    const { lignes } = JSON.parse(options.body);
    // Comme le vrai serveur (LIGNES_PAR_ENVOI) : au-delà de 50, l'envoi entier est refusé.
    if (lignes.length > 50) return reponse(400, { erreur: "Pas plus de 50 lignes par envoi." });
    const connus = new Set(hote.lignes.map((l) => l.id));
    let recus = 0, dejaLa = 0;
    for (const ligne of lignes) {
      if (connus.has(ligne.id)) { dejaLa += 1; continue; }
      hote.lignes.push(ligne);
      recus += 1;
    }
    return reponse(200, { recus, connus: dejaLa, refuses: 0, plein: false, fils: [] });
  };
  return hote;
}

let stockage = null;

/** Charge le dépôt de zéro, comme à l'ouverture du jeu, avec ce faux navigateur. */
async function chargerLeDepot(hote, pages = {}) {
  vi.resetModules();
  stockage = fauxStockage(pages);
  vi.stubGlobal("window", { localStorage: stockage, location: { search: "?retour=/" } });
  vi.stubGlobal("fetch", hote.chercher);
  const { relecture } = await import("./depot-de-relecture.svelte.js");
  return relecture;
}

const BROUILLON = { sur: "etape:ep1", etiquette: "ambigu", texte: "La consigne est ambiguë." };

beforeEach(() => { vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("le droit de relecture", () => {
  it("vient de /api/compte, et reste faux quand il n'y est pas", async () => {
    const relecture = await chargerLeDepot(fauxHote({ compte: { identifiant: "come", role: "eleve" } }));
    expect(relecture.droit).toBe(false);
    await relecture.synchroniser();
    expect(relecture.droit).toBe(false);
  });

  it("ne redemande pas « qui joue ? » à chaque écran : un enfant ne paie pas la relecture", async () => {
    // La relecture se synchronise au même moment que le dépôt du journal, c'est-à-dire à
    // CHAQUE changement d'écran. Si elle redemandait /api/compte à chaque fois, tous les
    // enfants paieraient une requête de plus par écran pour une fonction qu'ils ne voient
    // jamais. On demande UNE FOIS par ouverture du jeu ; le serveur, lui, revérifie le droit
    // à chaque requête — un droit retiré prend effet tout de suite côté serveur.
    const hote = fauxHote({ compte: { identifiant: "come", role: "eleve" } });
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    await relecture.synchroniser();
    await relecture.synchroniser();
    expect(hote.appels.filter((a) => a.endsWith("/api/compte"))).toHaveLength(1);
    expect(hote.appels.filter((a) => a.endsWith("/api/commentaires"))).toHaveLength(0);
  });

  it("est vrai pour un compte qui le porte", async () => {
    const relecture = await chargerLeDepot(fauxHote());
    await relecture.synchroniser();
    expect(relecture.droit).toBe(true);
  });
});

describe("l'interrupteur", () => {
  it("montre le mobilier au départ, et le bouton le bascule des deux côtés", async () => {
    const relecture = await chargerLeDepot(fauxHote());
    expect(relecture.montre).toBe(true);
    relecture.basculer();
    expect(relecture.montre).toBe(false);
    expect(stockage.pages[CLE_DE_L_INTERRUPTEUR]).toBe("non");
    relecture.basculer();
    expect(relecture.montre).toBe(true);
  });
});

describe("envoyer un commentaire", () => {
  it("la file part, puis se vide", async () => {
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    relecture.envoyer(BROUILLON);
    expect(relecture.enAttente).toBe(1);
    await relecture.synchroniser();
    expect(hote.lignes).toHaveLength(1);
    expect(hote.lignes[0].texte).toBe("La consigne est ambiguë.");
    expect(hote.lignes[0].qui).toBe("test");
    expect(relecture.enAttente).toBe(0);
  });

  it("part tout de suite, sans attendre un changement d'écran", async () => {
    // Trouvé au banc : la ligne restait en file jusqu'à ce que Jérôme change d'écran. Rien
    // n'était perdu, mais le tour de relecture s'allongeait d'autant — et s'il ferme le jeu
    // après avoir commenté, sa remarque attend la prochaine ouverture.
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    await relecture.envoyer(BROUILLON);
    expect(hote.lignes).toHaveLength(1);
    expect(relecture.enAttente).toBe(0);
  });

  it("le même commentaire n'est pas déposé deux fois", async () => {
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    relecture.envoyer(BROUILLON);
    await relecture.synchroniser();
    // Une seconde synchronisation ne doit rien renvoyer : la file est vide.
    await relecture.synchroniser();
    expect(hote.lignes).toHaveLength(1);
  });

  it("une longue file part par paquets, sans jamais se bloquer", async () => {
    // LE BLOCAGE QUE CELA ÉVITE : le serveur refuse plus de 50 lignes par envoi (400). Si la
    // file partait d'un bloc, une relecture longue hors ligne dépasserait 50, prendrait un 400
    // à chaque tour, et ne partirait PLUS JAMAIS. Tous les commentaires seraient perdus.
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    hote.panne = "reseau";
    for (let i = 0; i < 60; i += 1) {
      await relecture.envoyer({ ...BROUILLON, texte: `Remarque ${i}.` });
    }
    expect(relecture.enAttente).toBe(60);
    hote.panne = null;
    await relecture.synchroniser();
    expect(hote.lignes.length).toBeLessThanOrEqual(50, "un envoi reste sous le plafond du serveur");
    expect(hote.lignes.length).toBeGreaterThan(0, "et il part, au lieu d’être refusé");
    await relecture.synchroniser();
    expect(relecture.enAttente).toBe(0, "le reste suit au tour d’après");
    expect(hote.lignes).toHaveLength(60);
  });

  it("hors ligne : la ligne attend, et part au retour du réseau", async () => {
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    hote.panne = "reseau";
    relecture.envoyer(BROUILLON);
    await relecture.synchroniser();
    expect(relecture.enAttente).toBe(1);
    expect(hote.lignes).toHaveLength(0);
    // Elle est rangée sur l'appareil : fermer le jeu ne la perd pas.
    expect(JSON.parse(stockage.pages[CLE_DE_LA_FILE])).toHaveLength(1);
    hote.panne = null;
    await relecture.synchroniser();
    expect(hote.lignes).toHaveLength(1);
    expect(relecture.enAttente).toBe(0);
  });

  it("un 404 ne perd pas le commentaire et n'enchaîne pas les essais", async () => {
    // Le droit retiré en cours de route. Vigilance 1 de la conception : la ligne RESTE dans
    // la file (Jérôme ne perd pas ce qu'il a écrit), le jeu SE TAIT (l'enfant ne voit rien),
    // et aucun second envoi ne part dans la foulée — sinon chaque écran rejouerait l'échec.
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    // Le droit est retiré CÔTÉ SERVEUR. Le jeu ne le sait pas encore : il croit l'avoir, et
    // c'est bien ce cas qu'il faut éprouver — celui où l'envoi part et se fait refuser.
    hote.compte = { identifiant: "test", role: "eleve" };
    await relecture.envoyer(BROUILLON);
    expect(relecture.enAttente).toBe(1, "la ligne reste : Jérôme ne perd pas ce qu'il a écrit");
    expect(hote.lignes).toHaveLength(0);
    expect(relecture.droit).toBe(false, "le 404 de la route a rangé le mobilier");
    const avant = hote.appels.length;
    await relecture.synchroniser();
    // Sans le droit, plus rien ne part : chaque écran ne rejoue pas l'échec.
    expect(hote.appels.slice(avant).filter((a) => a.endsWith("/api/commentaires"))).toHaveLength(0);
  });

  it("la ligne porte la version du jeu et la taille de l'écran", async () => {
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    vi.stubGlobal("window", { localStorage: stockage, location: { search: "?retour=/" }, innerWidth: 390, innerHeight: 844 });
    await relecture.synchroniser();
    relecture.envoyer(BROUILLON);
    await relecture.synchroniser();
    expect(hote.lignes[0].contexte.largeur).toBe(390);
    expect(hote.lignes[0].contexte.hauteur).toBe(844);
  });

  it("sans le droit, envoyer ne range rien : la file ne se remplit pas en silence", async () => {
    const relecture = await chargerLeDepot(fauxHote({ compte: { identifiant: "come", role: "eleve" } }));
    await relecture.synchroniser();
    relecture.envoyer(BROUILLON);
    expect(relecture.enAttente).toBe(0);
  });
});

describe("les fils à relire", () => {
  it("se lisent même sans rien à envoyer : sinon Jérôme n'a aucun fil auquel répondre", async () => {
    // Les fils ne peuvent pas n'arriver qu'en réponse à un envoi : la file est vide la
    // plupart du temps, et Jérôme ouvre le jeu justement pour voir où en sont ses remarques.
    const hote = fauxHote();
    hote.fils = [{ id: "c1", sur: "etape:ep1", etat: "attend-jerome", lignes: [] }];
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    expect(relecture.enAttente).toBe(0);
    expect(relecture.fils.map((f) => f.id)).toEqual(["c1"]);
  });

  it("ne se demandent pas sans le droit : on n'apprend pas que la route existe", async () => {
    const hote = fauxHote({ compte: { identifiant: "come", role: "eleve" } });
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    expect(hote.appels.filter((a) => a.endsWith("/api/commentaires"))).toHaveLength(0);
  });
});

describe("ouvrir et fermer le bandeau", () => {
  it("est fermé au départ, s'ouvre sur un item, et se ferme", async () => {
    const relecture = await chargerLeDepot(fauxHote());
    await relecture.synchroniser();
    expect(relecture.ouvertSur).toBe(null);
    relecture.ouvrir("etape:ep1", { gabarit: "DOUBLE", graine: 42 });
    expect(relecture.ouvertSur).toBe("etape:ep1");
    expect(relecture.contexteOuvert).toEqual({ gabarit: "DOUBLE", graine: 42 });
    relecture.fermer();
    expect(relecture.ouvertSur).toBe(null);
    expect(relecture.contexteOuvert).toBe(null);
  });

  it("ne s'ouvre pas sans le droit : rien ne doit paraître à un enfant", async () => {
    const relecture = await chargerLeDepot(fauxHote({ compte: { identifiant: "come", role: "eleve" } }));
    await relecture.synchroniser();
    relecture.ouvrir("etape:ep1");
    expect(relecture.ouvertSur).toBe(null);
  });

  it("l'envoi depuis le bandeau ferme le bandeau : on retourne au jeu", async () => {
    // Jérôme relit EN JOUANT : le bandeau ne reste pas en travers de l'écran.
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    relecture.ouvrir("etape:ep1");
    relecture.envoyer({ sur: "etape:ep1", etiquette: "ambigu", texte: "Ambiguë." });
    expect(relecture.ouvertSur).toBe(null);
    expect(relecture.enAttente).toBe(1);
  });
});

describe("répondre à un fil", () => {
  it("« c'est réglé » part comme une ligne « regle » qui désigne le fil", async () => {
    const hote = fauxHote();
    hote.fils = [{ id: "c1", sur: "etape:ep1", etat: "attend-jerome", lignes: [] }];
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    relecture.repondre("c1", "regle");
    await relecture.synchroniser();
    expect(hote.lignes[0].sorte).toBe("regle");
    expect(hote.lignes[0].repond_a).toBe("c1");
    expect(hote.lignes[0].etiquette).toBe(null);
    expect(hote.lignes[0].sur).toBe("etape:ep1", "la réponse porte sur l’item du fil");
  });

  it("refuse un fil qu'elle ne connaît pas, au lieu d'inventer un item", async () => {
    // Une réponse rangée sur le mauvais item serait pire qu'une réponse perdue.
    const relecture = await chargerLeDepot(fauxHote());
    await relecture.synchroniser();
    relecture.repondre("jamais-vu", "regle");
    expect(relecture.enAttente).toBe(0);
  });

  it("refuse une sorte qui n'appartient pas à Jérôme", async () => {
    // « lu » et « change » appartiennent à Claude Code, depuis le serveur.
    const relecture = await chargerLeDepot(fauxHote());
    await relecture.synchroniser();
    relecture.repondre("c1", "change");
    expect(relecture.enAttente).toBe(0);
  });
});
