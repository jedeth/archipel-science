// Les essais de chantiers.js : les étapes dessinées sur la carte mais pas encore codées.
import { describe, it, expect } from "vitest";
import { LIGNES, EPISODE } from "./episodes.js";
import { ETAPES_CONSTRUITES, estEnConstruction, etapesJouables, sansLesChantiers } from "./chantiers.js";
import { etatsDuJeu } from "./monde.js";

describe("les étapes en construction", () => {
  it("chaque île en chantier existe, et ses étapes construites sont bien les siennes", () => {
    for (const [cle, construites] of Object.entries(ETAPES_CONSTRUITES)) {
      const ligne = LIGNES.find((l) => l.cle === cle);
      expect(ligne, cle).toBeDefined();
      for (const id of construites) expect(EPISODE[id].ligne, id).toBe(cle);
    }
  });


  it("une étape se joue dès qu'elle a une carte du primaire, ou une carte du collège et sa fiche : cent dix étapes, et treize îles sans rien à jouer", () => {
    // Le 4 décembre 2026, toutes les cartes « dès le primaire » ont reçu leur étape. Le 6, six îles
    // sans étape du primaire sont entrées sur la carte : leur liste est vide. Le même jour, les
    // deux étapes du collège des dés, la quatrième de la chute et la deuxième de « Pousser, tirer » ont reçu leur fiche : 106 + 4.
    // Le 11 décembre 2026, « La boîte noire » (la seconde) : une île de plus, sans rien à jouer.
    // Le 12 décembre, « Le tambour » (la seconde en physique-chimie) : une île de plus, sans rien à jouer.
    // Le 8 décembre 2026 (la vraie date), les deux premières étapes du lycée de « La boîte noire » se jouent,
    // et les sept autres le soir même : 180 + 7 ; puis sept étapes de seconde d'autres îles : 187 + 7 ;
    // puis, le 9 décembre, les huit étapes de seconde des cartes du lot 5 : 194 + 8 ; puis, le
    // 14 décembre 2026, sondage6, sondage7 et roue1, du collège : 202 + 3, et « La grande roue »
    // a désormais une étape à jouer : une île vide de moins ; puis six du collège, python2 à python6 et robot8 : + 6 ; puis les quatre des Formes, tresor4 à tresor6 et compas10 : + 4 ;
    // puis trois étapes neuves de 4e avec leur fiche (geants9, des12, compas13) : + 3 ; puis trois étapes neuves du collège avec leur fiche (tri12, ciel12, chaud14) : + 3 ;
    // puis les six du collège hors parcours (rouille1 à rouille4, compas11, plein8) : + 6.
    // Le 14 décembre 2026, une île neuve, « La maquette » (l'espace), ses six étapes jouables : une île de plus, et pas vide.
    expect(Object.keys(ETAPES_CONSTRUITES)).toHaveLength(50);   // 50 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 49 avec « Les charges » (19 décembre 2026)
    expect(Object.values(ETAPES_CONSTRUITES).filter((liste) => liste.length === 0)).toHaveLength(7);   // 8, puis « La pente » s'ouvre (14 décembre 2026)
    expect(Object.values(ETAPES_CONSTRUITES).flat()).toHaveLength(356);   // 356 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 351 avec chaud9, circuit11 et charges1, la fin de P5 et l'île des charges (19 décembre 2026) ; 348 avec escaliers9, boule5, balance9, tresor8, tresor9, des7 et des10, l'algèbre et les probabilités de première, jouables (P3, 19 décembre 2026) ; 341 avec douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, la chimie de première, jouables (P4b, 18 décembre 2026) ; 334 avec tableau11 et carbone2 à carbone5, la chimie de première, jouables (P4a, 18 décembre 2026) ; 329 avec roue2 à roue7, la trigonométrie de première, jouables (P2, 17 décembre 2026) ; 323 avec pente3 à pente6 et chute6, la dérivation de première, jouables (P1, 17 décembre 2026) ; 318 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 316 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 315 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 313 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 310 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 306 avec ciel13, pousser12 et rayon15, la physique de 5e ; 303 avec compas14 à compas16 ; 300 avec chaud15 (14 décembre 2026, la nuit)
  });

  it("sur « Les dés », les quatre étapes du primaire, les trois du collège, des7, des10 et des11 se jouent, les deux autres du lycée attendent", () => {
    // des11, de seconde, se joue depuis le 9 décembre 2026, à l'atelier du hasard ; des12, du
    // collège (la 4e), depuis le 14 décembre 2026, au bout du sentier.
    expect(ETAPES_CONSTRUITES.des).toEqual(["des1", "des2", "des3", "des4", "des5", "des6", "des7", "des10", "des11", "des12"]);   // des7 et des10 depuis P3 (19 décembre 2026)
    for (const numero of [8, 9]) expect(estEnConstruction("des" + numero), "des" + numero).toBe(true);
  });

  it("sur l'île de l'air, les cinq étapes du primaire et les six du collège se jouent, celle du lycée attend", () => {
    for (let numero = 1; numero <= 11; numero++) expect(estEnConstruction("air" + numero), "air" + numero).toBe(false);
    expect(estEnConstruction("air12")).toBe(true);
  });

  it("sur « Les parts du gâteau », les cinq étapes du primaire se jouent, et les trois du collège depuis le 10 décembre 2026", () => {
    const ligne = LIGNES.find((l) => l.cle === "parts");
    const toutes = ["parts1", "parts2", "parts3", "parts4", "parts5", "parts6", "parts7", "parts8", "parts9", "parts10"];   // parts9 et parts10, de 6e, le 15 décembre 2026
    expect(ETAPES_CONSTRUITES.parts).toEqual(toutes);
    expect(etapesJouables(ligne).map((episode) => episode.id)).toEqual(toutes);
    for (const nom of toutes) expect(estEnConstruction(nom), nom).toBe(false);
  });

  it("sur les îles des Nombres et des Formes, les étapes du primaire se jouent, dans l'ordre du sentier", () => {
    // Le nombre d'étapes du primaire de chaque île : ses premières étapes, sans trou.
    // Sur les Nombres, depuis le 10 décembre 2026, les étapes du collège aussi : les îles entières.
    // Depuis le 8 décembre 2026, zero8, zero9, racine9 et recette9, de seconde, à la suite. Et depuis
    // le 9 décembre, sur les Formes, quatre de seconde plus loin sur le sentier, à l'atelier du repère ;
    // et depuis le 14 décembre, quatre du collège entre les deux : tresor4, tresor5, tresor6 et compas10.
    // Le même jour, une étape neuve de 4e au bout de deux îles : geants9 (l'île entière se joue
    // toujours) et compas13, après compas12, rangée ici avec les étapes plus loin sur le sentier.
    const duPrimaire = { zero: 9, recette: 9, briques: 9, geants: 11, racine: 9, compas: 6, plein: 6, tresor: 2 };   // briques9 et geants11, de 6e, le 15 décembre 2026   // geants10, de seconde, le même jour
    // Et, le 14 décembre 2026, pour la 4e, compas7, compas8, compas9, plein7 et plein9 ; puis compas11 et plein8, hors parcours.
    const ensuite = { compas: ["compas7", "compas8", "compas9", "compas10", "compas11", "compas12", "compas13", "compas14", "compas15", "compas16"], plein: ["plein7", "plein8", "plein9"], tresor: ["tresor3", "tresor4", "tresor5", "tresor6", "tresor7", "tresor8", "tresor9", "tresor11", "tresor12", "tresor13"] };   // tresor8 et tresor9 depuis P3 (19 décembre 2026)
    for (const [cle, combien] of Object.entries(duPrimaire)) {
      const ligne = LIGNES.find((l) => l.cle === cle), plusLoin = ensuite[cle] ?? [];
      const attendues = [...ligne.episodes.slice(0, combien).map((episode) => episode.id), ...plusLoin];
      expect(ETAPES_CONSTRUITES[cle], cle).toEqual(attendues);
      expect(etapesJouables(ligne).map((episode) => episode.id), cle).toEqual(attendues);
      for (const episode of ligne.episodes.slice(combien)) expect(estEnConstruction(episode.id), episode.id).toBe(!plusLoin.includes(episode.id));
    }
  });

  it("deux îles ont un trou : « Pousser, tirer » saute la 4 et la 9 (lycée), « Le cœur de l'atome » joue la 1, la 2, la 3, puis la 9 et la 10", () => {
    expect(ETAPES_CONSTRUITES.pousser).toEqual(["pousser1", "pousser2", "pousser3", "pousser5", "pousser6", "pousser7", "pousser8", "pousser10", "pousser12"]);   // pousser12 la nuit du 14 décembre 2026
    expect(ETAPES_CONSTRUITES.coeur).toEqual(["coeur1", "coeur2", "coeur3", "coeur9", "coeur10"]);   // la 1 et la 3, du collège, depuis le 10 décembre 2026 ; la 9 et la 10, de seconde, depuis le 14
    expect(estEnConstruction("pousser2")).toBe(false);
    expect(estEnConstruction("pousser4")).toBe(true);
    expect(estEnConstruction("coeur4")).toBe(true);
  });

  it("le jeu compte 407 étapes à jouer sur 583 dessinées", () => {
    // 56 étapes des premières îles (elles n'ont pas de carte de l'océan), les 106 du primaire
    // et les 4 du collège qui ont leur fiche.
    expect(LIGNES.flatMap((ligne) => ligne.episodes)).toHaveLength(588);   // 588 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 583 avec l'île des charges et deux étapes de moins sur l'aimant (19 décembre 2026) ; 582 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 580 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 579 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 577 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 574 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 570 avec ciel13, pousser12 et rayon15, la physique de 5e ; 567 avec compas14 à compas16 ; 564 avec chaud15 ; 507, puis les 21 étapes de la seconde en maths le 11 décembre 2026, et les 12 de la physique-chimie le 12, puis trois de 4e en maths le 14, puis tri12, ciel12 et chaud14 le même jour, puis les six de l'île neuve « La maquette » le même jour, puis les six étapes neuves des talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie de seconde, le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
    expect(LIGNES.flatMap((ligne) => etapesJouables(ligne))).toHaveLength(412);   // 412 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 407 avec chaud9, circuit11 et charges1, la fin de P5 et l'île des charges (19 décembre 2026) ; 404 avec escaliers9, boule5, balance9, tresor8, tresor9, des7 et des10, l'algèbre et les probabilités de première, jouables (P3, 19 décembre 2026) ; 397 avec douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, la chimie de première, jouables (P4b, 18 décembre 2026) ; 390 avec tableau11 et carbone2 à carbone5, la chimie de première, jouables (P4a, 18 décembre 2026) ; 385 avec roue2 à roue7, la trigonométrie de première, jouables (P2, 17 décembre 2026) ; 379 avec pente3 à pente6 et chute6, la dérivation de première, jouables (P1, 17 décembre 2026) ; 374 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 372 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 371 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 369 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 366 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 362 avec ciel13, pousser12 et rayon15, la physique de 5e ; 359 avec compas14 à compas16 ; 356 avec chaud15 (14 décembre 2026, la nuit) ; 234, puis boite1 et boite2, les premières du lycée (8 décembre 2026), puis boite3 à boite9 le soir, puis sept de seconde sur d'autres îles, puis les huit du lot 5 (9 décembre), puis sondage6, sondage7 et roue1 le 14 décembre 2026, puis python2 à python6 et robot8 le même jour, puis tresor4, tresor5, tresor6 et compas10 le même jour, puis geants9, des12 et compas13 (étapes neuves de 4e) le même jour, puis tri12, ciel12 et chaud14 le même jour, puis circuit12, de seconde, le même jour, puis compas7, compas8, compas9, plein7 et plein9, pour la 4e, le même jour, puis tableau3, rouille5, tambour1 et tambour6 le 14 décembre 2026, puis tableau1, tableau2, tableau4, tableau5 et tableau6 le même jour, puis douzaine1, vite2 et carbone1 le même jour, puis circuit13 le même jour, puis chute11 le même jour, puis chaud13 le même jour, puis coeur9 et coeur10 le même jour, puis tambour2, tambour3, tambour4, tambour5 et tambour7 le même jour, puis rayon9, rayon10, rayon11 et rayon14 le même jour, puis tableau7 à tableau10 le même jour, puis douzaine2 à douzaine6 et douzaine9 le même jour, puis maquette1 à maquette6, l'île neuve de l'espace, le même jour, puis balance10, balance11, geants10, sondage10, robot13 et tresor13, six talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie, le 14 décembre 2026, puis rouille1 à rouille4, compas11 et plein8, les six étapes du collège hors parcours, le même jour, puis chou3 à chou6, le pH au collège, le même jour, puis boule2 à boule4, la croissance exponentielle au collège, le même jour, puis escaliers6, la suite géométrique, le même jour, puis pente1 et pente2, les premières étapes de « La pente », le même jour, puis robot6, robot7 et tresor3, trois étapes du collège qui manquaient, le même jour, puis tri14, l'étape neuve du dernier talon du cycle 4, le même jour
  });

  it("les étapes des autres îles ne sont pas en construction", () => {
    for (const id of ["ep1", "c3", "v4", "m6", "x18", "p11"]) expect(estEnConstruction(id), id).toBe(false);
    expect(estEnConstruction("inconnue")).toBe(false);
  });

  it("etapesJouables : une île finie garde tout, l'île de l'air ne garde que ses étapes construites", () => {
    const ressort = LIGNES.find((l) => l.cle === "ressort");
    expect(etapesJouables(ressort)).toHaveLength(ressort.episodes.length);
    const air = LIGNES.find((l) => l.cle === "air");
    expect(air.episodes).toHaveLength(12);
    expect(etapesJouables(air).map((e) => e.id)).toEqual(ETAPES_CONSTRUITES.air);
  });

  it("sansLesChantiers : une étape en construction n'est jamais ouverte", () => {
    // air12, « Le souffle qui aspire », est du lycée : toujours en construction (8 décembre 2026).
    const corriges = sansLesChantiers({ air11: "traverse", air12: "ouvert", ep1: "ouvert" });
    expect(corriges).toEqual({ air11: "traverse", air12: "envue", ep1: "ouvert" });
  });

  it("sur la carte, traverser une étape ouvre la suivante, sauf si elle est en construction", () => {
    expect(etatsDuJeu([]).air1).toBe("ouvert");
    expect(etatsDuJeu([]).air2).toBe("envue");
    const apresUne = etatsDuJeu(["air1"]);
    expect(apresUne.air1).toBe("traverse");
    expect(apresUne.air2).toBe("ouvert");
    const apresCinq = etatsDuJeu(["air1", "air2", "air3", "air4", "air5"]);
    expect(apresCinq.air5).toBe("traverse");
    expect(apresCinq.air6).toBe("ouvert");    // air6 se joue depuis le 8 décembre 2026
    const apresOnze = etatsDuJeu(["air1", "air2", "air3", "air4", "air5", "air6", "air7", "air8", "air9", "air10", "air11"]);
    expect(apresOnze.air12).toBe("envue");    // le lycée reste en construction
  });

  it("une étape construite s'ouvre par-dessus un chantier : la 5 de « Pousser, tirer » après la 3", () => {
    const auDebut = etatsDuJeu([]);
    expect(auDebut.pousser1).toBe("ouvert");
    expect(auDebut.pousser5).toBe("envue");
    const apres = etatsDuJeu(["pousser1", "pousser2", "pousser3"]);
    expect(apres.pousser4).toBe("envue");
    expect(apres.pousser5).toBe("ouvert");
    // Sur « Le cœur de l'atome », depuis le 10 décembre 2026, la 1 (Becquerel) s'ouvre d'emblée,
    // puis la 2 (les dés), puis la 3 : l'ordre des numéros, comme sur « Pousser, tirer ».
    expect(auDebut.coeur1).toBe("ouvert");
    expect(auDebut.coeur2).toBe("envue");
    expect(etatsDuJeu(["coeur1"]).coeur2).toBe("ouvert");
    expect(etatsDuJeu(["coeur1", "coeur2"]).coeur3).toBe("ouvert");
  });
});

// Les étapes en préparation (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif C).
import { ETAPES_EN_PREPARATION, masquerLesEtapesEnPreparation } from "./chantiers.js";
import { cacherLesEtapesEnPreparation } from "../lib/hote.js";
describe("les étapes en préparation, cachées à un enfant", () => {
  it("ce sont les étapes du lycée que seuls des parcours en préparation citent ; pas celles du collège", () => {
    expect(ETAPES_EN_PREPARATION).toEqual(expect.arrayContaining(["pente3", "pente4", "pente5", "pente6", "chute6", "roue2", "roue3", "roue4", "roue5", "roue6", "roue7"]));
    for (const id of ["pente1", "pente2", "ep1", "air6", "chute11"]) expect(ETAPES_EN_PREPARATION, id).not.toContain(id);
  });
  it("une étape en préparation est sur le sentier pour le parent, pas pour l'enfant", () => {
    const pente = LIGNES.find((ligne) => ligne.cle === "pente");
    masquerLesEtapesEnPreparation(cacherLesEtapesEnPreparation(false, null));   // le parent : pas d'hôte
    expect(etapesJouables(pente).map((e) => e.id)).toContain("pente3");
    masquerLesEtapesEnPreparation(cacherLesEtapesEnPreparation(true, { montrerEnPreparation: false }));   // un enfant
    expect(etapesJouables(pente).map((e) => e.id)).not.toContain("pente3");
    expect(etapesJouables(pente).map((e) => e.id)).toContain("pente2");
    expect(estEnConstruction("pente3")).toBe(true);
    masquerLesEtapesEnPreparation(cacherLesEtapesEnPreparation(true, { montrerEnPreparation: true }));   // un enfant à qui le parent les a ouvertes
    expect(estEnConstruction("pente3")).toBe(false);
    masquerLesEtapesEnPreparation(false);
  });
});

// L'océan des notions appliquées (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md) : « il ne s'ouvre aux enfants qu'île par île ».
import { ILES_APPLIQUEES_VALIDEES, estDeLOceanApplique, estCachee } from "./chantiers.js";
import { merMontree, mersDeLOcean } from "../ocean/ocean.js";
import { estDesMetiersSeulement, notionsPromises, PARCOURS_EN_PREPARATION } from "../parcours/parcours.js";
describe("l'océan des notions appliquées, gelé pour les enfants", () => {
  const COURANT = ["alternatif1", "alternatif2", "alternatif3", "alternatif4", "alternatif5"];
  it("ses quatre îles sont celles du Courant ; aucune n'est encore validée par Jérôme", () => {
    expect(["alternatif", "fer", "interrupteur", "plombs"].every(estDeLOceanApplique)).toBe(true);
    expect(estDeLOceanApplique("charges")).toBe(false);
    expect(ILES_APPLIQUEES_VALIDEES).toEqual([]);
    expect(ETAPES_EN_PREPARATION).toEqual(expect.arrayContaining(COURANT));
  });
  it("ses étapes se jouent pour le parent, et restent cachées à un enfant tant que l'île n'est pas validée", () => {
    const ligne = LIGNES.find((l) => l.cle === "alternatif");
    masquerLesEtapesEnPreparation(cacherLesEtapesEnPreparation(false, null));   // le parent
    expect(etapesJouables(ligne).map((e) => e.id)).toEqual(COURANT);
    expect(merMontree(mersDeLOcean().find((m) => m.cle === "appliquee"))).toBe(true);
    masquerLesEtapesEnPreparation(cacherLesEtapesEnPreparation(true, { montrerEnPreparation: false }));   // un enfant
    expect(etapesJouables(ligne)).toEqual([]);
    expect(COURANT.every(estCachee)).toBe(true);
    // L'autre océan disparaît de l'écran de l'océan ; les quatre mers du fondamental restent.
    expect(mersDeLOcean().filter(merMontree).map((m) => m.cle)).toEqual(["ecole", "barre", "large", "machines"]);
    masquerLesEtapesEnPreparation(false);
  });
  it("la voie générale ne promet pas une notion que seul l'océan appliqué joue", () => {
    expect(estDesMetiersSeulement("valeur-efficace")).toBe(true);
    expect(estDesMetiersSeulement("signal-periodique")).toBe(false);   // jouée aussi sur le tambour
    expect(estDesMetiersSeulement("reseau-triphase")).toBe(false);     // un talon : il n'a pas d'étape, il reste promis
    const premiere = PARCOURS_EN_PREPARATION.find((p) => p.cle === "premiere-physique-chimie");
    expect(notionsPromises(premiere).map((n) => n.cle)).not.toContain("valeur-efficace");
  });
});
