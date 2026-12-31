// Les essais du mobilier de relecture : ce que la poignée, la pastille et le bandeau montrent.
//
// Les composants eux-mêmes (Poignee.svelte, Bandeau.svelte) se vérifient à l'œil, au banc
// (essais/relecture.py). Ici, les décisions : qui existe, qui porte une pastille, ce que le
// bandeau écrit, et quels boutons il offre. Le dépôt n'a pas de bibliothèque de montage de
// composants : les règles vivent donc dans un module pur, comme tableau-de-bord.js.
import { describe, it, expect } from "vitest";
import {
  laPoigneeExiste, laPastilleParait, libelleDuBandeau, boutonsDuBandeau,
  resteAEcrire, LE_PLAFOND, filDeLItem, itemDeLEcran, phraseDeLaVersion,
} from "./mobilier.js";

const fil = (id, sur, etat) => ({ id, sur, etat, etiquette: "ambigu", contexte: null, depuis: "2026-12-30T08:00:00.000Z", lignes: [] });

describe("la poignée", () => {
  it("n'existe pas sans le droit : un enfant ne voit jamais le mobilier", () => {
    expect(laPoigneeExiste({ droit: false, montre: true })).toBe(false);
    expect(laPoigneeExiste({ droit: false, montre: false })).toBe(false);
  });

  it("n'existe pas quand l'interrupteur est éteint : Jérôme joue comme un enfant", () => {
    // C'est à cela que sert le bouton de la carte d'accueil (forme A, 30/12) : relire le
    // parcours tel que l'enfant le voit, sans mobilier par-dessus.
    expect(laPoigneeExiste({ droit: true, montre: false })).toBe(false);
  });

  it("existe quand le droit est posé et l'interrupteur allumé", () => {
    expect(laPoigneeExiste({ droit: true, montre: true })).toBe(true);
  });
});

describe("la pastille", () => {
  it("ne paraît que sur un fil qui attend Jérôme", () => {
    // « ouvert » attend Claude Code, « lu » est pris en charge, « regle » est fini : aucun
    // des trois ne demande un geste de Jérôme. Une pastille qui paraîtrait toujours ne
    // dirait plus rien.
    expect(laPastilleParait(fil("c1", "etape:ep1", "attend-jerome"))).toBe(true);
    expect(laPastilleParait(fil("c1", "etape:ep1", "ouvert"))).toBe(false);
    expect(laPastilleParait(fil("c1", "etape:ep1", "lu"))).toBe(false);
    expect(laPastilleParait(fil("c1", "etape:ep1", "regle"))).toBe(false);
    expect(laPastilleParait(null)).toBe(false);
  });
});

describe("le fil d'un item", () => {
  it("se trouve par son nom d'item, et rend null quand il n'y en a pas", () => {
    const fils = [fil("c1", "etape:ep1", "ouvert"), fil("c2", "figure:ep1", "attend-jerome")];
    expect(filDeLItem(fils, "figure:ep1").id).toBe("c2");
    expect(filDeLItem(fils, "carte:distributivite")).toBe(null);
    expect(filDeLItem(null, "etape:ep1")).toBe(null);
  });

  it("préfère celui qui attend Jérôme quand l'item en a plusieurs", () => {
    // Deux commentaires sur la même étape : la poignée doit porter la pastille.
    const fils = [fil("c1", "etape:ep1", "regle"), fil("c2", "etape:ep1", "attend-jerome")];
    expect(filDeLItem(fils, "etape:ep1").id).toBe("c2");
  });
});

describe("le bandeau", () => {
  it("nomme l'item en clair, et distingue l'étape de sa figure", () => {
    // « nommer n'est pas naviguer » : le bandeau dit de quoi on parle, il n'y emmène pas.
    expect(libelleDuBandeau("etape:ep1")).toBe("Étape · Le message codé");
    expect(libelleDuBandeau("figure:ep1")).toBe("Figure · Le message codé");
    expect(libelleDuBandeau("ecran:ma-seance")).toBe("Écran · Ma séance");
  });

  it("garde lisible une clé que les titres ne connaissent pas", () => {
    expect(libelleDuBandeau("etape:inconnue-du-jour")).toContain("inconnue-du-jour");
  });

  it("offre l'envoi sur un item sans fil", () => {
    expect(boutonsDuBandeau(null)).toEqual(["envoyer"]);
  });

  it("offre l'envoi encore sur un fil que Claude Code n'a pas repris", () => {
    // Jérôme peut préciser sa remarque tant que personne ne l'a traitée.
    expect(boutonsDuBandeau(fil("c1", "etape:ep1", "ouvert"))).toEqual(["envoyer"]);
  });

  it("remplace l'envoi par les deux boutons quand le fil attend une réponse", () => {
    expect(boutonsDuBandeau(fil("c1", "etape:ep1", "attend-jerome"))).toEqual(["regle", "toujours-pas"]);
  });

  it("n'offre que l'envoi sur un fil réglé : on peut rouvrir en écrivant", () => {
    expect(boutonsDuBandeau(fil("c1", "etape:ep1", "regle"))).toEqual(["envoyer"]);
  });
});

describe("le compte des signes", () => {
  it("plafonne à 400 signes, comme le serveur", () => {
    expect(LE_PLAFOND).toBe(400);
    expect(resteAEcrire("")).toBe(400);
    expect(resteAEcrire("abc")).toBe(397);
    expect(resteAEcrire("a".repeat(400))).toBe(0);
  });

  it("ne descend pas sous zéro : un texte trop long se coupe, il n'affole pas le compteur", () => {
    expect(resteAEcrire("a".repeat(500))).toBe(0);
  });
});

describe("l'item de l'écran où l'on est (le filet du § 4.1)", () => {
  it("dans une étape, nomme L'ÉTAPE, pas un écran", () => {
    // Le jeu range le nom de l'étape dans « ecran » : commenter là, c'est commenter l'étape.
    expect(itemDeLEcran({ ecran: "ep1", dansUnEpisode: true, vue: "auto" })).toBe("etape:ep1");
    expect(itemDeLEcran({ ecran: "boite1", dansUnEpisode: true, vue: "auto" })).toBe("etape:boite1");
  });

  it("à l'accueil, nomme l'écran d'accueil que le joueur a sous les yeux", () => {
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "auto", accueilDuJour: true })).toBe("ecran:aujourd-hui");
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "auto", accueilDuJour: false })).toBe("ecran:portes");
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "portes" })).toBe("ecran:portes");
  });

  it("nomme les autres écrans de passage", () => {
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "monde" })).toBe("ecran:ocean");
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "album" })).toBe("ecran:album");
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "chapitres" })).toBe("ecran:chapitres");
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "liste" })).toBe("ecran:liste");
  });

  it("dit sur quel établi des modèles on est (31/12/2026)", () => {
    // Un seul écran du jeu pour trois établis : sans cela, les trois remarques porteraient le même nom.
    expect(itemDeLEcran({ ecran: "etabli", dansUnEpisode: true, vue: "auto", etabli: "canon" })).toBe("ecran:etabli-canon");
    expect(itemDeLEcran({ ecran: "etabli", dansUnEpisode: true, vue: "auto", etabli: "electrons" })).toBe("ecran:etabli-electrons");
    // Sur le sommaire, ou si l'écran n'a pas encore dit où il est : l'écran commun.
    expect(itemDeLEcran({ ecran: "etabli", dansUnEpisode: true, vue: "auto", etabli: null })).toBe("ecran:etabli");
    expect(itemDeLEcran({ ecran: "etabli", dansUnEpisode: true, vue: "auto" })).toBe("ecran:etabli");
    // Une clé qui n'a pas la forme d'une clé ne fabrique pas un nom que le serveur refuserait.
    expect(itemDeLEcran({ ecran: "etabli", dansUnEpisode: true, vue: "auto", etabli: "a b:c" })).toBe("ecran:etabli");
    // L'établi à l'écran ne change rien au nom d'une étape ordinaire.
    expect(itemDeLEcran({ ecran: "ep1", dansUnEpisode: true, vue: "auto", etabli: "canon" })).toBe("etape:ep1");
  });

  it("rend null sur un écran qu'on n'a pas nommé, plutôt qu'un nom inventé", () => {
    // Un commentaire rangé sous un nom que le serveur refuse serait perdu en silence, et
    // Jérôme croirait avoir commenté.
    expect(itemDeLEcran({ ecran: "accueil", dansUnEpisode: false, vue: "brique" })).toBe(null);
    expect(itemDeLEcran({ ecran: null, dansUnEpisode: false, vue: null })).toBe(null);
  });
});

describe("où le changement est entré (le point que claude.ai a soulevé le 30/12)", () => {
  /*
    DEUX COMMITS NE S'ORDONNENT PAS. Un sha n'a pas d'ordre, et « date » s'écrit « 30/12 » : ni
    année, ni heure. Nos trois mises en ligne du 30/12 tombent toutes le même jour. La version
    porte donc un troisième champ, « instant » — la date du commit, à la seconde (audit du
    30/12/2026). C'est lui, et lui seul, qui dit laquelle des deux est la plus récente.
  */
  const QUI_TOURNE = { date: "31/12", commit: "def5678", instant: "2026-12-31T10:00:00.000Z" };
  const AVANT = { date: "30/12", commit: "abc1234", instant: "2026-12-30T04:00:00.000Z" };
  const APRES = { date: "31/12", commit: "9999999", instant: "2026-12-31T23:00:00.000Z" };
  const change = (version) => ({ id: "l2", sorte: "change", texte: "Récrit.", contexte: version ? { version } : null });

  it("avertit quand le changement n'est PAS ENCORE dans la version qu'on joue", () => {
    // LE DÉFAUT QUE CELA ÉVITE : la copie hors ligne garde l'ancienne version jusqu'à la
    // fermeture de toutes les pages (hors-ligne.svelte.js). Sans cet avertissement, Jérôme
    // vérifie sur l'ancienne, ne voit rien changer, et répond « toujours pas » à tort.
    const phrase = phraseDeLaVersion(change(APRES), QUI_TOURNE);
    expect(phrase).toContain("9999999");
    expect(phrase).toContain("def5678");
    expect(phrase).toMatch(/tu joues|pas encore/i);
  });

  it("ne dit rien quand on joue une version PLUS RÉCENTE que le changement", () => {
    // LE DÉFAUT CORRIGÉ (audit du 30/12) : la comparaison se faisait par égalité des commits.
    // Dès la mise en ligne suivante, l'avertissement devenait un mensonge — il disait « pas
    // encore celle-là » d'un changement que Jérôme avait pourtant sous les yeux. Un faux
    // avertissement est pire que pas d'avertissement : il envoie chercher un défaut réparé.
    expect(phraseDeLaVersion(change(AVANT), QUI_TOURNE)).toBe("");
  });

  it("ne dit rien quand on joue exactement la version où le changement est entré", () => {
    expect(phraseDeLaVersion(change(QUI_TOURNE), QUI_TOURNE)).toBe("");
  });

  it("se tait quand les instants manquent : on ne sait pas ordonner", () => {
    // Les lignes écrites avant cette correction n'ont que { date, commit }. On ne peut pas les
    // ordonner, donc on se tait — la règle de la fonction depuis le premier jour.
    const sansInstant = { date: "30/12", commit: "abc1234" };
    expect(phraseDeLaVersion(change(sansInstant), QUI_TOURNE)).toBe("");
    expect(phraseDeLaVersion(change(APRES), { date: "31/12", commit: "def5678" })).toBe("");
  });

  it("ne dit rien sur une ligne qui n'est pas un « change », ni sans version", () => {
    expect(phraseDeLaVersion({ sorte: "commentaire", contexte: { version: APRES } }, QUI_TOURNE)).toBe("");
    expect(phraseDeLaVersion(change(null), QUI_TOURNE)).toBe("");
  });

  it("ne dit rien quand on ne sait pas quelle version tourne : mieux vaut se taire", () => {
    expect(phraseDeLaVersion(change(APRES), null)).toBe("");
  });
});
