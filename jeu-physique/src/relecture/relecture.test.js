// Les essais de relecture.js : la file des commentaires et l'interrupteur, sur l'appareil.
import { describe, it, expect } from "vitest";
import { aLaFormeDUnCommentaire } from "../../../commun/commentaires.js";
import { CLE_DU_DEPOT } from "../lib/depot.js";
import {
  CLE_DE_LA_FILE, CLE_DE_L_INTERRUPTEUR,
  lireLaFile, ecrireLaFile, ajouterALaFile, retirerDeLaFile,
  lireLInterrupteur, ecrireLInterrupteur, nouvelleLigne,
  BATTEMENT_MS, leBattementEstUtile,
} from "./relecture.js";

// Un faux stockage : les trois gestes de localStorage, rien de plus (comme depot.test.js).
function fauxStockage(depart = {}) {
  const contenu = { ...depart };
  return {
    contenu,
    getItem: (cle) => (cle in contenu ? contenu[cle] : null),
    setItem: (cle, valeur) => { contenu[cle] = String(valeur); },
    removeItem: (cle) => { delete contenu[cle]; },
  };
}

const STOCKAGE_FERME = {
  getItem: () => { throw new Error("fermé"); },
  setItem: () => { throw new Error("fermé"); },
  removeItem: () => { throw new Error("fermé"); },
};

const UNE = (plus = {}) => nouvelleLigne({
  sorte: "commentaire", sur: "etape:ep1", etiquette: "ambigu", texte: "La consigne est ambiguë.",
  compte: "test", appareil: "a1b2c3", contexte: { gabarit: "DOUBLE", graine: 42 }, ...plus,
});

describe("la file des commentaires", () => {
  it("survit à une déconnexion : ce que l'appli efface ne la touche pas (§ 5.4)", () => {
    // La note du jeu (jeu-physique:hote:…) et le dépôt du journal sont effacés à chaque
    // connexion et déconnexion (note-du-jeu.js, 28/11). La clé de la file nomme la RELECTURE :
    // un commentaire écrit avant une déconnexion doit encore partir après.
    expect(CLE_DE_LA_FILE.startsWith("jeu-physique:relecture:")).toBe(true);
    expect(CLE_DE_L_INTERRUPTEUR.startsWith("jeu-physique:relecture:")).toBe(true);
    expect(CLE_DE_LA_FILE.startsWith("jeu-physique:hote:")).toBe(false);
    expect(CLE_DE_LA_FILE).not.toBe(CLE_DU_DEPOT);
  });

  it("est vide au départ, et ce qu'on écrit se relit", () => {
    const stockage = fauxStockage();
    expect(lireLaFile(stockage)).toEqual([]);
    const ligne = UNE();
    ajouterALaFile(stockage, ligne);
    expect(lireLaFile(stockage)).toEqual([ligne]);
  });

  it("garde l'ordre d'écriture : le premier commentaire part le premier", () => {
    const stockage = fauxStockage();
    const a = UNE({ texte: "Premier." }), b = UNE({ texte: "Deuxième." });
    ajouterALaFile(stockage, a);
    ajouterALaFile(stockage, b);
    expect(lireLaFile(stockage).map((l) => l.texte)).toEqual(["Premier.", "Deuxième."]);
  });

  it("retire par identifiant, et ignore un identifiant qu'elle ne connaît pas", () => {
    const stockage = fauxStockage();
    const a = UNE(), b = UNE();
    ecrireLaFile(stockage, [a, b]);
    retirerDeLaFile(stockage, [a.id, "jamais-vu"]);
    expect(lireLaFile(stockage).map((l) => l.id)).toEqual([b.id]);
  });

  it("ne garde pas deux fois la même ligne", () => {
    const stockage = fauxStockage();
    const a = UNE();
    ajouterALaFile(stockage, a);
    ajouterALaFile(stockage, a);
    expect(lireLaFile(stockage)).toHaveLength(1);
  });

  it("laisse tomber une ligne abîmée plutôt que de faire tomber le jeu", () => {
    // Ce qu'on relit dans un stockage n'est jamais sûr : un autre onglet, une version d'avant.
    const bonne = UNE();
    const stockage = fauxStockage({ [CLE_DE_LA_FILE]: JSON.stringify([bonne, { sorte: "n'importe quoi" }, 3]) });
    expect(lireLaFile(stockage)).toEqual([bonne]);
  });

  it("ne tombe pas sur un stockage absent, abîmé ou fermé", () => {
    expect(lireLaFile(null)).toEqual([]);
    expect(lireLaFile(STOCKAGE_FERME)).toEqual([]);
    expect(lireLaFile(fauxStockage({ [CLE_DE_LA_FILE]: "{{{" }))).toEqual([]);
    expect(lireLaFile(fauxStockage({ [CLE_DE_LA_FILE]: JSON.stringify({ pas: "une liste" }) }))).toEqual([]);
    expect(() => ajouterALaFile(STOCKAGE_FERME, UNE())).not.toThrow();
    expect(() => ajouterALaFile(null, UNE())).not.toThrow();
  });
});

describe("l'interrupteur du mobilier", () => {
  it("est VRAI par défaut : le droit posé, le mobilier se montre", () => {
    // Décision de Jérôme du 30/12 (forme A) : un bouton sur la carte d'accueil. Le droit
    // « relecteur » est ce qui coûte cher à poser ; une fois posé, on relit.
    expect(lireLInterrupteur(fauxStockage())).toBe(true);
    expect(lireLInterrupteur(null)).toBe(true);
    expect(lireLInterrupteur(STOCKAGE_FERME)).toBe(true);
  });

  it("ce qu'on écrit se relit, dans les deux sens", () => {
    const stockage = fauxStockage();
    ecrireLInterrupteur(stockage, false);
    expect(lireLInterrupteur(stockage)).toBe(false);
    ecrireLInterrupteur(stockage, true);
    expect(lireLInterrupteur(stockage)).toBe(true);
  });

  it("une valeur abîmée retombe sur « montrer »", () => {
    expect(lireLInterrupteur(fauxStockage({ [CLE_DE_L_INTERRUPTEUR]: "peut-être" }))).toBe(true);
    expect(() => ecrireLInterrupteur(STOCKAGE_FERME, false)).not.toThrow();
  });
});

describe("nouvelleLigne", () => {
  it("rend la forme du § 5.3, que le serveur acceptera", () => {
    const ligne = UNE();
    expect(aLaFormeDUnCommentaire(ligne)).toBe(true);
    expect(ligne.repond_a).toBe(null);
    expect(ligne.sorte).toBe("commentaire");
    expect(ligne.qui).toBe("test");
  });

  it("tire un identifiant au hasard : deux lignes de suite ne se confondent pas", () => {
    expect(UNE().id).not.toBe(UNE().id);
  });

  it("porte la version du jeu et la taille de l'écran, pour refaire l'écran (30/12)", () => {
    // Sans la version, Jérôme vérifie un « change » sur une copie hors ligne pas encore
    // remplacée et répond « toujours pas » à tort. Sans la taille, « la figure est coupée
    // en bas » ne se reproduit pas.
    const ligne = UNE({ version: { date: "30/12", commit: "abc1234" }, ecran: { largeur: 390, hauteur: 844 } });
    expect(ligne.contexte.version).toEqual({ date: "30/12", commit: "abc1234" });
    expect(ligne.contexte.largeur).toBe(390);
    expect(ligne.contexte.hauteur).toBe(844);
    expect(aLaFormeDUnCommentaire(ligne)).toBe(true);
  });

  it("hors d'un exercice, garde la version et l'écran sans gabarit ni graine", () => {
    const ligne = UNE({ contexte: null, version: { date: "30/12", commit: "abc1234" }, ecran: { largeur: 390, hauteur: 844 } });
    expect(ligne.contexte).toEqual({ largeur: 390, hauteur: 844, version: { date: "30/12", commit: "abc1234" } });
    expect(aLaFormeDUnCommentaire(ligne)).toBe(true);
  });

  it("sans rien à dire du contexte, le laisse à null", () => {
    expect(UNE({ contexte: null }).contexte).toBe(null);
  });

  it("une réponse porte « repond_a » et aucune étiquette", () => {
    const ligne = nouvelleLigne({ sorte: "regle", sur: "etape:ep1", texte: "C'est réglé.",
      compte: "test", appareil: "a1b2c3", repond_a: "c1" });
    expect(aLaFormeDUnCommentaire(ligne)).toBe(true);
    expect(ligne.etiquette).toBe(null);
    expect(ligne.repond_a).toBe("c1");
  });
});

// ---- LE BATTEMENT ---------------------------------------------------------------------------
// Sans battement, une réponse de Claude Code n'arrive qu'au changement d'écran ou au
// rechargement : Jérôme a dû recharger la page pour la voir (30 décembre 2026, son commentaire).
// Le battement va la chercher tout seul, mais SEULEMENT pour qui a le droit, et seulement
// quand la page est sous les yeux.
describe("le battement de la relecture", () => {
  it("bat pour qui a le droit, page ouverte", () => {
    expect(leBattementEstUtile({ droit: true, visible: true })).toBe(true);
  });

  // L'ANTI-BUT : aucun enfant ne doit battre. Il n'a pas le droit, donc la route lui répondrait
  // 404 — mais une requête toutes les vingt secondes sur son téléphone, pour une fonction qu'il
  // ne voit jamais, serait déjà de trop.
  it("ne bat JAMAIS sans le droit", () => {
    expect(leBattementEstUtile({ droit: false, visible: true })).toBe(false);
  });

  it("ne bat pas quand la page est passée à l'arrière-plan", () => {
    expect(leBattementEstUtile({ droit: true, visible: false })).toBe(false);
  });

  it("ne bat pas quand on ne sait rien", () => {
    expect(leBattementEstUtile({})).toBe(false);
  });

  it("bat assez souvent pour qu'une réponse se voie, assez peu pour ne pas peser", () => {
    expect(BATTEMENT_MS).toBeGreaterThanOrEqual(10000);
    expect(BATTEMENT_MS).toBeLessThanOrEqual(60000);
  });
});
