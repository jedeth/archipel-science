// Les essais de l'interrupteur : le bouton « Relecture » de l'écran d'accueil.
//
// Tranché par Jérôme le 30/12 (forme A, contre l'appui long et contre une adresse). IL NE
// RETIRE AUCUN DROIT : il masque le mobilier, par appareil. Rien ne s'efface, rien ne se
// dépose en moins — c'est ce que ces essais tiennent.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CLE_DE_LA_FILE, CLE_DE_L_INTERRUPTEUR } from "./relecture.js";
import { laPoigneeExiste } from "./mobilier.js";
import { apparenceDeLInterrupteur } from "./interrupteur.js";

function fauxStockage(pages = {}) {
  return {
    pages,
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => { pages[cle] = String(valeur); },
    removeItem: (cle) => { delete pages[cle]; },
  };
}

const reponse = (statut, corps) => ({ status: statut, ok: statut >= 200 && statut < 300, json: async () => corps });

function fauxHote({ relecteur = true } = {}) {
  const hote = { lignes: [], fils: [], appels: [], panne: null };
  hote.chercher = async (adresse, options = {}) => {
    hote.appels.push(adresse);
    if (hote.panne === "reseau") throw new Error("Pas de réseau.");
    if (adresse.endsWith("/api/compte")) {
      return reponse(200, relecteur ? { identifiant: "test", role: "eleve", relecteur: true } : { identifiant: "test", role: "eleve" });
    }
    if (!adresse.endsWith("/api/commentaires")) return reponse(404, {});
    if (!relecteur) return reponse(404, {});
    if ((options.method ?? "GET") === "GET") return reponse(200, { fils: hote.fils, plein: false });
    const { lignes } = JSON.parse(options.body);
    hote.lignes.push(...lignes);
    return reponse(200, { recus: lignes.length, connus: 0, refuses: 0, plein: false, fils: [] });
  };
  return hote;
}

let stockage = null;

async function chargerLeDepot(hote, pages = {}) {
  vi.resetModules();
  stockage = fauxStockage(pages);
  vi.stubGlobal("window", { localStorage: stockage, location: { search: "?retour=/" }, innerWidth: 390, innerHeight: 844 });
  vi.stubGlobal("fetch", hote.chercher);
  const { relecture } = await import("./depot-de-relecture.svelte.js");
  return relecture;
}

beforeEach(() => { vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("l'apparence du bouton", () => {
  it("n'existe pas du tout sans le droit", () => {
    expect(apparenceDeLInterrupteur({ droit: false, montre: true })).toBe(null);
    expect(apparenceDeLInterrupteur({ droit: false, montre: false })).toBe(null);
  });

  it("avec le droit et le mobilier affiché : bleu plein", () => {
    const vue = apparenceDeLInterrupteur({ droit: true, montre: true });
    expect(vue.plein).toBe(true);
    expect(vue.enfonce).toBe(true);     // aria-pressed
    expect(vue.mot).toBe("Relecture");
  });

  it("éteint : gris cerné, et le bouton le dit", () => {
    const vue = apparenceDeLInterrupteur({ droit: true, montre: false });
    expect(vue.plein).toBe(false);
    expect(vue.enfonce).toBe(false);
    expect(vue.mot).toBe("Relecture");
  });

  it("dit combien de commentaires attendent le réseau, et rien quand il n'y en a pas", () => {
    expect(apparenceDeLInterrupteur({ droit: true, montre: true, enAttente: 0 }).attente).toBe("");
    expect(apparenceDeLInterrupteur({ droit: true, montre: true, enAttente: 1 }).attente).toBe("1 en attente");
    expect(apparenceDeLInterrupteur({ droit: true, montre: true, enAttente: 3 }).attente).toBe("3 en attente");
  });

  it("éteint, une ligne en attente ne montre rien à l'écran (corollaire du § 5.4)", () => {
    // Le mobilier masqué, le jeu doit être exactement celui de l'enfant : pas même un chiffre.
    expect(apparenceDeLInterrupteur({ droit: true, montre: false, enAttente: 2 }).attente).toBe("");
  });
});

describe("ce que l'interrupteur ne touche pas", () => {
  it("éteint : le mobilier disparaît, mais le droit reste", async () => {
    const relecture = await chargerLeDepot(fauxHote());
    await relecture.synchroniser();
    expect(laPoigneeExiste(relecture)).toBe(true);
    relecture.basculer();
    expect(relecture.montre).toBe(false);
    expect(laPoigneeExiste(relecture)).toBe(false);
    expect(relecture.droit).toBe(true, "le droit n'est pas un affichage");
  });

  it("éteint : la file n'est pas vidée, et la ligne part quand même", async () => {
    const hote = fauxHote();
    const relecture = await chargerLeDepot(hote);
    await relecture.synchroniser();
    hote.panne = "reseau";
    await relecture.envoyer({ sur: "etape:ep1", etiquette: "ambigu", texte: "Ambiguë." });
    expect(relecture.enAttente).toBe(1);
    relecture.basculer();                       // on masque le mobilier
    expect(relecture.enAttente).toBe(1, "masquer n'efface rien");
    expect(JSON.parse(stockage.pages[CLE_DE_LA_FILE])).toHaveLength(1);
    hote.panne = null;
    await relecture.synchroniser();             // le réseau revient, mobilier toujours masqué
    expect(hote.lignes).toHaveLength(1, "la ligne part même masquée");
    expect(relecture.montre).toBe(false);
  });

  it("le réglage survit au rechargement, et ne vaut que pour cet appareil", async () => {
    const hote = fauxHote();
    let relecture = await chargerLeDepot(hote);
    relecture.basculer();
    expect(stockage.pages[CLE_DE_L_INTERRUPTEUR]).toBe("non");
    // On rouvre le jeu avec LE MÊME stockage : le réglage est retrouvé.
    relecture = await chargerLeDepot(hote, { ...stockage.pages });
    expect(relecture.montre).toBe(false);
    // Un autre appareil (un stockage neuf) repart à « montrer » : rien n'est passé au serveur.
    relecture = await chargerLeDepot(hote, {});
    expect(relecture.montre).toBe(true);
  });
});
