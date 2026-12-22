// Le registre des cartes validées. Deux sortes de tests ici.
//
//   1. LE VRAI REGISTRE. On compare cartes-validees.json aux cartes du jeu d'aujourd'hui.
//      Si le fond d'une carte validée a changé sans révision, ce test échoue et dit quoi.
//      C'est lui qui tient la promesse « une carte validée ne bouge plus ».
//
//   2. LE MÉCANISME. Le vrai registre est encore vide : pour prouver que le contrôle sait
//      refuser, on lui montre de faux registres et de fausses cartes.
import { describe, it, expect } from "vitest";
import registreDuJeu from "./cartes-validees.json";
import { fondsDesCartes, fondDUneCarteDeLOcean, fondDUneCarteDesParentheses } from "./fonds.js";
import { DEFIS } from "./defis.js";
import { CARTES } from "../ocean/cartes.js";
import { CARTES_DES_PARENTHESES } from "../carte/cartes-parentheses.js";
import {
  registreVide, formeCanonique, empreinteDuFond, ecartsEntre, estUnJour, fondEnVigueur,
  controlerLeRegistre, validerUneCarte, reviserUneCarte, retirerUneCarte, texteDuRegistre,
} from "./registre.js";
import { executer, lireLaCommande, jourDAujourdhui } from "../../outils/registre/registre.mjs";

// ---- 1. Le vrai registre -----------------------------------------------------------------

describe("le registre des cartes validées du jeu", () => {
  it("est en ordre : aucune carte validée n'a changé de fond sans révision", () => {
    const problemes = controlerLeRegistre(registreDuJeu, fondsDesCartes());
    // Le message de l'échec est la liste des problèmes, écrite en clair.
    expect(problemes, "\n" + problemes.join("\n\n") + "\n").toEqual([]);
  });

  it("est écrit comme l'outil l'écrirait (pas de retouche à la main)", () => {
    expect(JSON.parse(texteDuRegistre(registreDuJeu))).toEqual(registreDuJeu);
  });
});

describe("les cartes du jeu et leur fond", () => {
  const cartes = fondsDesCartes();

  it("compte les 386 cartes de l'océan et les 11 cartes des parenthèses", () => {
    expect(cartes.filter((carte) => carte.famille === "ocean")).toHaveLength(CARTES.length);
    expect(cartes.filter((carte) => carte.famille === "parentheses")).toHaveLength(CARTES_DES_PARENTHESES.length);
    expect(CARTES.length).toBe(391);   // 391 avec les cinq cartes du Courant qui tourne (22 décembre 2026, lycee-16.js) ; 386 avec les trois cartes de P5 (19 décembre 2026, lycee-15.js) ; 383 avec les sept cartes de P3 (19 décembre 2026, lycee-14.js) ; 376 avec les sept cartes de la chimie, mesurer et transformer (P4b, 18 décembre 2026, lycee-13.js) ; 369 avec les cinq cartes de la chimie, tableau11 et carbone2 à carbone5 (P4a, 17 décembre 2026, lycee-12.js) ;    // 364 avec les six cartes de la trigonométrie, roue2 à roue7 (P2, 17 décembre 2026, lycee-11.js) ; 358 avec les cinq cartes de la dérivation, pente3 à pente6 et chute6 (P1, 17 décembre 2026, lycee-10.js) ; 353 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 351 avec la carte de robot10 (lycee-9.js, 15 décembre 2026) ; 350 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 349 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 347 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 344 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 340 avec ciel13, pousser12 et rayon15, la physique de 5e ; 337 avec compas14 à compas16 ; 334 avec chaud15 ; 259, puis les 9 du lycée de « La boîte noire » le 12 décembre 2026, puis les 11 des Ondes et les 7 des Nombres et de L'Inconnue le 13, puis les 8 du lot 5 le 9 décembre, puis les seize des lots 4 et 6, le 14 décembre 2026, puis les 3 de college-15.js et les 3 de college-16.js le même jour, puis les six de college-17.js (« La maquette »), le même jour, puis les six de lycee-7.js, puis les quatre de lycee-8.js le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
    expect(CARTES_DES_PARENTHESES.length).toBe(11);
  });

  it("donne à chaque carte un identifiant à elle, d'une famille à l'autre aussi", () => {
    const ids = cartes.map((carte) => carte.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9]*$/);
  });

  it("donne à chaque carte un fond dont on sait calculer l'empreinte", () => {
    for (const carte of cartes) {
      expect(empreinteDuFond(carte.fond), carte.id).toMatch(/^sha256:[0-9a-f]{64}$/);
    }
  });

  it("ne met dans le fond d'une carte de l'océan que le texte et le défi", () => {
    const carte = CARTES.find((c) => c.etape === "air1");
    const fond = fondDUneCarteDeLOcean(carte);
    expect(Object.keys(fond).sort()).toEqual(["defi", "notion", "phrase", "regle", "titre"]);
    expect(fond.titre).toBe(carte.titre);
    expect(fond.regle).toBe(carte.regle);
    // Sans défi déclaré, la clé « defi » est absente.
    expect(Object.keys(fondDUneCarteDeLOcean(carte, {})).sort()).toEqual(["notion", "phrase", "regle", "titre"]);
  });

  it("ne tient pas compte de la forme d'humour ni de la place sur le sentier : c'est de l'habillage", () => {
    const carte = CARTES.find((c) => c.etape === "air1");
    const rhabillee = { ...carte, forme: "une autre forme", numero: 99, ile: "ailleurs" };
    expect(empreinteDuFond(fondDUneCarteDeLOcean(rhabillee))).toBe(empreinteDuFond(fondDUneCarteDeLOcean(carte)));
  });

  it("ne garde, pour une carte des parenthèses, que le texte de la règle : l'italique est de l'habillage", () => {
    const carte = CARTES_DES_PARENTHESES[0];
    const fond = fondDUneCarteDesParentheses(carte);
    expect(Object.keys(fond).sort()).toEqual(["dit", "famille", "mots", "notion", "regle", "titre"]);
    for (const ligne of fond.regle) expect(typeof ligne).toBe("string");
    const sansItalique = { ...carte, regle: carte.regle.map((ligne) => ligne.map((m) => ({ texte: m.texte }))) };
    expect(empreinteDuFond(fondDUneCarteDesParentheses(sansItalique))).toBe(empreinteDuFond(fond));
  });

  it("dit qu'une carte de l'océan sans défi déclaré ne peut pas être validée", () => {
    for (const carte of cartes) {
      if (carte.famille !== "ocean") { expect(carte.manque, carte.id).toBeNull(); continue; }
      if (Object.hasOwn(DEFIS, carte.id)) expect(carte.manque, carte.id).toBeNull();
      else expect(carte.manque, carte.id).toContain("defis.js");
    }
  });

  it("ne déclare un défi que pour une carte qui existe", () => {
    const etapes = new Set(CARTES.map((carte) => carte.etape));
    for (const etape of Object.keys(DEFIS)) expect(etapes.has(etape), etape).toBe(true);
  });
});

// ---- 2. Le mécanisme ---------------------------------------------------------------------

// Trois fausses cartes : deux qui peuvent être validées, une à qui il manque son défi.
function faussesCartes() {
  return [
    { id: "gateau1", famille: "ocean", manque: null,
      fond: { titre: "Le quart", notion: "partager en parts égales", regle: "4 parts égales : chacune est un quart.", phrase: "Qui a pris la plus grosse ?", defi: { parts: 4, attendu: "1/4" } } },
    { id: "gateau2", famille: "ocean", manque: null,
      fond: { titre: "La moitié", notion: "deux quarts font une moitié", regle: "2/4 = 1/2", phrase: "Moitié moitié.", defi: { parts: 2, attendu: "1/2" } } },
    { id: "brume1", famille: "ocean", manque: "son étape n'a pas de défi déclaré",
      fond: { titre: "Dans la brume", notion: "à venir", regle: "à venir", phrase: "à venir" } },
  ];
}

// Les mêmes cartes, après une retouche du fond de l'une d'elles.
function avecLeFond(cartes, id, retouche) {
  return cartes.map((carte) => (carte.id === id ? { ...carte, fond: { ...carte.fond, ...retouche } } : carte));
}

describe("l'empreinte d'un fond", () => {
  it("ne dépend pas de l'ordre dans lequel les clés sont écrites", () => {
    const a = { titre: "Le quart", defi: { parts: 4, attendu: "1/4" } };
    const b = { defi: { attendu: "1/4", parts: 4 }, titre: "Le quart" };
    expect(formeCanonique(a)).toBe(formeCanonique(b));
    expect(empreinteDuFond(a)).toBe(empreinteDuFond(b));
  });

  it("dépend de l'ordre d'une liste : c'est une autre liste", () => {
    expect(empreinteDuFond({ reponses: ["a", "b"] })).not.toBe(empreinteDuFond({ reponses: ["b", "a"] }));
  });

  it("change pour une seule lettre", () => {
    expect(empreinteDuFond({ regle: "2/4 = 1/2" })).not.toBe(empreinteDuFond({ regle: "2/4 = 1/3" }));
  });

  it("ne dépend pas de la façon dont un accent est écrit", () => {
    // « é » en un signe, puis « e » suivi de l'accent seul : le même mot à l'écran.
    expect(empreinteDuFond({ titre: "moitié" })).toBe(empreinteDuFond({ titre: "moitié" }));
  });

  it("vaut, pour un fond tout simple, ce que la recette SHA-256 donne partout", () => {
    // Calculé à part : printf '{"a":1}' | sha256sum
    expect(empreinteDuFond({ a: 1 })).toBe("sha256:015abd7f5cc57a2dd94b7590f04ad8084273905ee33ec5cebeae62276a97f862");
  });

  it("refuse ce qui ne s'écrit pas dans un fichier, et dit où", () => {
    expect(() => empreinteDuFond({ defi: { verifier: () => true } })).toThrow("defi.verifier");
    expect(() => empreinteDuFond({ titre: undefined })).toThrow("titre");
    expect(() => empreinteDuFond({ defi: { reponse: NaN } })).toThrow("defi.reponse");
    expect(() => empreinteDuFond({ quand: new Date(0) })).toThrow("quand");
  });
});

describe("les écarts entre deux fonds", () => {
  it("ne dit rien quand les fonds sont égaux", () => {
    expect(ecartsEntre({ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 })).toEqual([]);
  });

  it("dit le chemin de chaque ligne changée, ajoutée ou enlevée", () => {
    const avant = { regle: "2/4 = 1/2", defi: { parts: 4, reponses: ["a", "b"] } };
    const apres = { regle: "2/4 = 1/3", defi: { parts: 4, reponses: ["a"], aide: "compte" } };
    expect(ecartsEntre(avant, apres)).toEqual([
      { chemin: "defi.aide", avant: null, apres: '"compte"' },
      { chemin: "defi.reponses[1]", avant: '"b"', apres: null },
      { chemin: "regle", avant: '"2/4 = 1/2"', apres: '"2/4 = 1/3"' },
    ]);
  });
});

describe("les jours", () => {
  it("accepte un vrai jour, refuse le reste", () => {
    expect(estUnJour("2026-12-05")).toBe(true);
    expect(estUnJour("2028-02-29")).toBe(true);
    for (const faux of ["2026-02-30", "2026-13-01", "05/12/2026", "2026-12-5", "", null, 20261205]) {
      expect(estUnJour(faux), String(faux)).toBe(false);
    }
  });
});

describe("valider une carte", () => {
  it("la fait entrer au registre avec son fond et son empreinte", () => {
    const cartes = faussesCartes();
    const registre = validerUneCarte(registreVide(), cartes, "gateau1", "2026-12-05");
    expect(registre.cartes).toHaveLength(1);
    const entree = registre.cartes[0];
    expect(entree).toMatchObject({ id: "gateau1", famille: "ocean", validee: "2026-12-05", revisions: [] });
    expect(entree.fond).toEqual(cartes[0].fond);
    expect(entree.empreinte).toBe(empreinteDuFond(cartes[0].fond));
    expect(Object.hasOwn(entree, "retiree")).toBe(false);
    expect(controlerLeRegistre(registre, cartes)).toEqual([]);
  });

  it("ne modifie pas le registre qu'on lui donne", () => {
    const depart = registreVide();
    validerUneCarte(depart, faussesCartes(), "gateau1", "2026-12-05");
    expect(depart).toEqual({ version: 1, cartes: [] });
  });

  it("garde une copie du fond : retoucher la carte ensuite ne retouche pas le registre", () => {
    const cartes = faussesCartes();
    const registre = validerUneCarte(registreVide(), cartes, "gateau1", "2026-12-05");
    cartes[0].fond.defi.parts = 6;
    expect(registre.cartes[0].fond.defi.parts).toBe(4);
  });

  it("refuse une carte qui n'existe pas, une carte déjà validée, un jour illisible", () => {
    const cartes = faussesCartes();
    expect(() => validerUneCarte(registreVide(), cartes, "inconnue", "2026-12-05")).toThrow("Aucune carte");
    const registre = validerUneCarte(registreVide(), cartes, "gateau1", "2026-12-05");
    expect(() => validerUneCarte(registre, cartes, "gateau1", "2026-12-06")).toThrow("déjà au registre");
    expect(() => validerUneCarte(registreVide(), cartes, "gateau1", "le 5 décembre")).toThrow("n'est pas lisible");
  });

  it("refuse une carte à qui il manque son défi", () => {
    expect(() => validerUneCarte(registreVide(), faussesCartes(), "brume1", "2026-12-05")).toThrow("défi");
  });

  it("le texte du registre se relit tel quel", () => {
    const registre = validerUneCarte(registreVide(), faussesCartes(), "gateau1", "2026-12-05");
    const texte = texteDuRegistre(registre);
    expect(texte.endsWith("}\n")).toBe(true);
    expect(JSON.parse(texte)).toEqual(registre);
  });
});

describe("le contrôle du registre", () => {
  const cartes = faussesCartes();
  const valide = validerUneCarte(validerUneCarte(registreVide(), cartes, "gateau1", "2026-12-05"), cartes, "gateau2", "2026-12-06");

  it("accepte un registre vide, et un registre dont les cartes n'ont pas bougé", () => {
    expect(controlerLeRegistre(registreVide(), cartes)).toEqual([]);
    expect(controlerLeRegistre(valide, cartes)).toEqual([]);
  });

  it("REFUSE qu'on change la règle d'une carte validée, et dit ce qui a changé", () => {
    const retouchees = avecLeFond(cartes, "gateau2", { regle: "2/4 = 1/3" });
    const problemes = controlerLeRegistre(valide, retouchees);
    expect(problemes).toHaveLength(1);
    expect(problemes[0]).toContain("gateau2");
    expect(problemes[0]).toContain('regle : "2/4 = 1/2"  est devenu  "2/4 = 1/3"');
    expect(problemes[0]).toContain("reviser gateau2");
  });

  it("REFUSE qu'on change le défi d'une carte validée", () => {
    const retouchees = avecLeFond(cartes, "gateau1", { defi: { parts: 6, attendu: "1/4" } });
    const problemes = controlerLeRegistre(valide, retouchees);
    expect(problemes).toHaveLength(1);
    expect(problemes[0]).toContain("defi.parts : 4  est devenu  6");
  });

  it("laisse changer une carte qui n'est pas validée", () => {
    expect(controlerLeRegistre(valide, avecLeFond(cartes, "brume1", { regle: "tout autre chose" }))).toEqual([]);
  });

  it("REFUSE qu'une carte validée disparaisse du jeu", () => {
    const problemes = controlerLeRegistre(valide, cartes.filter((carte) => carte.id !== "gateau1"));
    expect(problemes).toHaveLength(1);
    expect(problemes[0]).toContain("n'est plus dans le jeu");
  });

  it("voit qu'on a retouché le registre à la main, le fond comme l'empreinte", () => {
    const fondRetouche = structuredClone(valide);
    fondRetouche.cartes[0].fond.regle = "une règle arrangée après coup";
    expect(controlerLeRegistre(fondRetouche, cartes)[0]).toContain("retouché à la main");

    const empreinteRetouchee = structuredClone(valide);
    empreinteRetouchee.cartes[0].empreinte = empreinteDuFond({ tout: "autre" });
    expect(controlerLeRegistre(empreinteRetouchee, cartes)[0]).toContain("retouché à la main");
  });

  it("voit qu'on a recopié l'empreinte du nouveau fond à la main pour faire taire le test", () => {
    // La tricherie : changer la carte, puis coller sa nouvelle empreinte dans le registre.
    const retouchees = avecLeFond(cartes, "gateau1", { regle: "arrangée" });
    const triche = structuredClone(valide);
    triche.cartes[0].empreinte = empreinteDuFond(retouchees[0].fond);
    expect(controlerLeRegistre(triche, retouchees).join("\n")).toContain("retouché à la main");
  });

  it("refuse deux lignes pour la même carte", () => {
    const double = { ...valide, cartes: [...valide.cartes, valide.cartes[0]] };
    expect(controlerLeRegistre(double, cartes).join("\n")).toContain("deux fois");
  });

  it("refuse un registre illisible, une ligne sans identifiant, un jour faux", () => {
    expect(controlerLeRegistre(null, cartes)).toHaveLength(1);
    expect(controlerLeRegistre({ version: 2, cartes: [] }, cartes)).toHaveLength(1);
    expect(controlerLeRegistre({ version: 1, cartes: "aucune" }, cartes)).toHaveLength(1);
    expect(controlerLeRegistre({ version: 1, cartes: [{}] }, cartes)[0]).toContain("sans identifiant");
    const mauvaisJour = structuredClone(valide);
    mauvaisJour.cartes[0].validee = "2026-02-30";
    expect(controlerLeRegistre(mauvaisJour, cartes)[0]).toContain("jour de validation");
  });
});

describe("réviser une carte validée", () => {
  const cartes = faussesCartes();
  const valide = validerUneCarte(registreVide(), cartes, "gateau2", "2026-12-06");
  const corrigees = avecLeFond(cartes, "gateau2", { regle: "2/4 = 1/2 : deux quarts font une moitié" });

  it("trace la correction, et le contrôle l'accepte alors", () => {
    expect(controlerLeRegistre(valide, corrigees)).toHaveLength(1);
    const revise = reviserUneCarte(valide, corrigees, "gateau2", "2027-01-10", "  la règle ne disait pas le mot moitié  ");
    expect(controlerLeRegistre(revise, corrigees)).toEqual([]);
    const entree = revise.cartes[0];
    expect(entree.revisions).toHaveLength(1);
    expect(entree.revisions[0]).toMatchObject({ date: "2027-01-10", raison: "la règle ne disait pas le mot moitié" });
    expect(entree.revisions[0].fond.regle).toBe("2/4 = 1/2 : deux quarts font une moitié");
  });

  it("garde le fond d'origine lisible : l'histoire n'est pas réécrite", () => {
    const revise = reviserUneCarte(valide, corrigees, "gateau2", "2027-01-10", "précision");
    expect(revise.cartes[0].validee).toBe("2026-12-06");
    expect(revise.cartes[0].fond.regle).toBe("2/4 = 1/2");
    expect(revise.cartes[0].empreinte).toBe(valide.cartes[0].empreinte);
    expect(fondEnVigueur(revise.cartes[0])).toMatchObject({ depuis: "2027-01-10", empreinte: revise.cartes[0].revisions[0].empreinte });
    expect(valide.cartes[0].revisions).toEqual([]);   // le registre reçu n'a pas bougé
  });

  it("après une révision, revenir à l'ancien texte sans le dire est refusé aussi", () => {
    const revise = reviserUneCarte(valide, corrigees, "gateau2", "2027-01-10", "précision");
    expect(controlerLeRegistre(revise, cartes)).toHaveLength(1);
  });

  it("enchaîne deux révisions dans l'ordre des jours", () => {
    const une = reviserUneCarte(valide, corrigees, "gateau2", "2027-01-10", "précision");
    const encore = avecLeFond(corrigees, "gateau2", { phrase: "Moitié, moitié." });
    const deux = reviserUneCarte(une, encore, "gateau2", "2027-02-01", "une virgule");
    expect(deux.cartes[0].revisions.map((r) => r.date)).toEqual(["2027-01-10", "2027-02-01"]);
    expect(controlerLeRegistre(deux, encore)).toEqual([]);
    expect(() => reviserUneCarte(une, encore, "gateau2", "2027-01-09", "trop tôt")).toThrow("avant le 2027-01-10");
  });

  it("refuse une révision sans raison, sans changement, ou d'une carte qui n'est pas validée", () => {
    expect(() => reviserUneCarte(valide, corrigees, "gateau2", "2027-01-10", "   ")).toThrow("pourquoi");
    expect(() => reviserUneCarte(valide, corrigees, "gateau2", "2027-01-10")).toThrow("pourquoi");
    expect(() => reviserUneCarte(valide, cartes, "gateau2", "2027-01-10", "pour rien")).toThrow("n'a pas changé");
    expect(() => reviserUneCarte(valide, corrigees, "gateau1", "2027-01-10", "pas validée")).toThrow("n'est pas au registre");
    expect(() => reviserUneCarte(valide, corrigees, "gateau2", "2026-12-01", "avant la validation")).toThrow("avant le 2026-12-06");
  });

  it("le contrôle refuse une révision sans raison écrite à la main dans le registre", () => {
    const revise = reviserUneCarte(valide, corrigees, "gateau2", "2027-01-10", "précision");
    const sansRaison = structuredClone(revise);
    sansRaison.cartes[0].revisions[0].raison = "";
    expect(controlerLeRegistre(sansRaison, corrigees).join("\n")).toContain("ne dit pas sa raison");
    const antidatee = structuredClone(revise);
    antidatee.cartes[0].revisions[0].date = "2026-01-01";
    expect(controlerLeRegistre(antidatee, corrigees).join("\n")).toContain("datée d'avant");
  });
});

describe("retirer une carte validée", () => {
  const cartes = faussesCartes();
  const valide = validerUneCarte(registreVide(), cartes, "gateau1", "2026-12-05");
  const sansElle = cartes.filter((carte) => carte.id !== "gateau1");

  it("la garde au registre, et le contrôle accepte qu'elle ne soit plus dans le jeu", () => {
    const retire = retirerUneCarte(valide, "gateau1", "2027-03-01", "le défi change : remplacée par gateau1b");
    expect(retire.cartes).toHaveLength(1);
    expect(retire.cartes[0].retiree).toEqual({ date: "2027-03-01", raison: "le défi change : remplacée par gateau1b" });
    expect(retire.cartes[0].fond).toEqual(valide.cartes[0].fond);
    expect(controlerLeRegistre(retire, sansElle)).toEqual([]);
  });

  it("REFUSE que son identifiant resserve", () => {
    const retire = retirerUneCarte(valide, "gateau1", "2027-03-01", "remplacée");
    const problemes = controlerLeRegistre(retire, cartes);
    expect(problemes).toHaveLength(1);
    expect(problemes[0]).toContain("ne ressert jamais");
    expect(() => validerUneCarte(retire, cartes, "gateau1", "2027-04-01")).toThrow("déjà au registre");
  });

  it("refuse un retrait sans raison, en double, antidaté, ou d'une carte qui n'est pas validée", () => {
    expect(() => retirerUneCarte(valide, "gateau1", "2027-03-01", "")).toThrow("pourquoi");
    expect(() => retirerUneCarte(valide, "gateau2", "2027-03-01", "pas validée")).toThrow("n'est pas au registre");
    expect(() => retirerUneCarte(valide, "gateau1", "2026-12-01", "trop tôt")).toThrow("avant le 2026-12-05");
    const retire = retirerUneCarte(valide, "gateau1", "2027-03-01", "remplacée");
    expect(() => retirerUneCarte(retire, "gateau1", "2027-03-02", "encore")).toThrow("déjà retirée");
    expect(() => reviserUneCarte(retire, avecLeFond(cartes, "gateau1", { regle: "autre" }), "gateau1", "2027-03-02", "trop tard")).toThrow("retirée");
  });
});

// ---- 3. L'outil --------------------------------------------------------------------------

describe("l'outil du registre", () => {
  const cartes = faussesCartes();

  it("range les mots d'une commande", () => {
    expect(lireLaCommande([])).toEqual({ commande: "voir", cartes: [], reglages: {} });
    expect(lireLaCommande(["reviser", "gateau1", "--raison", "une faute", "--jour", "2027-01-10"]))
      .toEqual({ commande: "reviser", cartes: ["gateau1"], reglages: { raison: "une faute", jour: "2027-01-10" } });
    expect(() => lireLaCommande(["valider", "--force", "oui"])).toThrow("inconnu");
    expect(() => lireLaCommande(["reviser", "gateau1", "--raison"])).toThrow("manque une valeur");
  });

  it("donne le jour de Paris, pas celui de Londres", () => {
    // Le 5 décembre à 23 h 30 à Londres (heure universelle), il est déjà le 6 à Paris.
    expect(jourDAujourdhui(new Date("2026-12-05T23:30:00Z"))).toBe("2026-12-06");
    expect(jourDAujourdhui(new Date("2026-12-05T12:00:00Z"))).toBe("2026-12-05");
  });

  it("« voir » n'écrit rien", () => {
    const resultat = executer([], registreVide(), cartes, "2026-12-05");
    expect(resultat.registre).toBeNull();
    expect(resultat.enOrdre).toBe(true);
    expect(resultat.lignes.join("\n")).toContain("Le registre est vide");
    expect(executer(["voir", "gateau1"], registreVide(), cartes, "2026-12-05").lignes.join("\n")).toContain("Le quart");
  });

  it("« valider » valide plusieurs cartes d'un coup, ou aucune si l'une est refusée", () => {
    const resultat = executer(["valider", "gateau1", "gateau2"], registreVide(), cartes, "2026-12-05");
    expect(resultat.registre.cartes.map((entree) => entree.id)).toEqual(["gateau1", "gateau2"]);
    expect(resultat.registre.cartes[0].validee).toBe("2026-12-05");
    expect(resultat.enOrdre).toBe(true);
    expect(() => executer(["valider", "gateau1", "brume1"], registreVide(), cartes, "2026-12-05")).toThrow("défi");
  });

  it("« reviser » et « retirer » exigent une raison, et datent du jour demandé", () => {
    const valide = executer(["valider", "gateau2"], registreVide(), cartes, "2026-12-05").registre;
    const corrigees = avecLeFond(cartes, "gateau2", { regle: "2/4 = 1/2, deux quarts font une moitié" });
    // Avant la révision, « voir » signale que le registre n'est pas en ordre.
    expect(executer([], valide, corrigees, "2027-01-10").enOrdre).toBe(false);
    expect(() => executer(["reviser", "gateau2"], valide, corrigees, "2027-01-10")).toThrow("pourquoi");
    const revise = executer(["reviser", "gateau2", "--raison", "plus clair"], valide, corrigees, "2027-01-10");
    expect(revise.enOrdre).toBe(true);
    expect(revise.registre.cartes[0].revisions[0]).toMatchObject({ date: "2027-01-10", raison: "plus clair" });
    const retire = executer(["retirer", "gateau2", "--raison", "remplacée", "--jour", "2027-02-01"], revise.registre, corrigees, "2027-01-10");
    expect(retire.registre.cartes[0].retiree).toEqual({ date: "2027-02-01", raison: "remplacée" });
    // La carte est encore dans le jeu : l'outil le dit.
    expect(retire.enOrdre).toBe(false);
  });

  it("refuse une commande inconnue en rappelant le mode d'emploi", () => {
    expect(() => executer(["effacer", "gateau1"], registreVide(), cartes, "2026-12-05")).toThrow("Commande inconnue");
  });
});
