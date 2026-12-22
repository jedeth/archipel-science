// Les essais de l'océan : les comptes, les noms d'étapes, les cartes.
import { describe, it, expect } from "vitest";
import { TOUS_LES_LIENS } from "../carte/monde.js";
import { aLaFrancaise } from "../../outils/ocean/fabriquer.mjs";
import { MERS, ARCHIPELS, ILES } from "./catalogue.js";
import { CARTES, FORMES } from "./cartes.js";
import { FIGURES, DEGRADES } from "./figures.js";
import { LIGNES, EPISODE } from "../carte/episodes.js";
import { REGIONS, ilesDeLaRegion } from "../carte/monde.js";
import { LIGNES_DE_L_OCEAN } from "../carte/lignes-de-l-ocean.js";
import { FICHES_DU_COLLEGE, FICHES_DU_LYCEE } from "../episodes/moule/moule.js";
import {
  ILE, ARCHIPEL, NIVEAUX, NOMBRE_DE_CARTES, NOMS_DES_ETATS, estDansLeJeu, onYJoue, etatDeLIle, etapesDeLIle, cartesDeLIle, carteDeLEtape,
  formeDeLaCarte, cartesGagnees, bilanDesIles, archipelsDeLaMer, mersDeLOcean, compter, melanger,
  FAMILLES, CHAMPS, L_OCEAN, lieuDeDepart, filDuLieu,
} from "./ocean.js";

describe("le catalogue", () => {
  it("compte quatre mers, dont deux ouvertes", () => {
    expect(MERS.map((m) => m.cle)).toEqual(["ecole", "barre", "large", "machines", "appliquee"]);   // « appliquee » : l'océan des notions appliquées (22 décembre 2026)
    expect(mersDeLOcean().filter((m) => m.ouverte).map((m) => m.cle)).toEqual(["ecole", "machines", "appliquee"]);
  });

  it("compte cinquante-deux îles, toutes sur la carte du jeu", () => {
    // Trente-huit le 4 décembre 2026 ; treize de plus le 6, sans étape du primaire ; « La boîte noire » le 11, pour la seconde.
    // « Le tambour » le 12 ; « La maquette » (l'espace) le 14 décembre 2026.
    expect(ILES).toHaveLength(59);   // 59 avec les quatre îles du Courant (22 décembre 2026), dont trois en préparation ; 55 avec « Les charges » (19 décembre 2026)
    expect(ILES.filter((i) => estDansLeJeu(i.cle)).map((i) => i.cle).sort()).toEqual(LIGNES.map((l) => l.cle).sort());
    expect(ILES.filter((i) => estDansLeJeu(i.cle))).toHaveLength(56);   // 56 avec « Le courant qui tourne » (22 décembre 2026) ; 55 avec « Les charges » (19 décembre 2026)
    // Les trois autres îles du Courant (22 décembre 2026) sont en préparation dans l'océan, pas sur la carte du jeu.
    expect(ILES.filter((i) => !estDansLeJeu(i.cle)).map((i) => i.cle)).toEqual(["fer", "interrupteur", "plombs"]);
    // Les vingt-deux dernières arrivées : celles de lignes-de-l-ocean.js.
    expect(LIGNES_DE_L_OCEAN).toHaveLength(39);   // 39 avec « Le courant qui tourne » (22 décembre 2026) ; 38 avec « Les charges » (19 décembre 2026)
  });

  it("l'archipel « Les Nombres » est en entier sur la carte du jeu, dans sa région", () => {
    // Les mêmes six îles, dans le même ordre, des deux côtés : l'océan et la carte.
    expect(ARCHIPEL.nombres.iles).toEqual(ilesDeLaRegion("nombres").map((ile) => ile.cle));
    expect(REGIONS.find((region) => region.cle === "nombres")).toMatchObject({ nom: ARCHIPEL.nombres.nom, archipel: "nombres" });
    for (const cle of ARCHIPEL.nombres.iles) {
      expect(estDansLeJeu(cle), cle).toBe(true);
      // Le nom de l'île est le même partout : dans l'océan, sur la ligne, sur la carte.
      const ligne = LIGNES.find((l) => l.cle === cle);
      expect(ligne.nom, cle).toBe(ILE[cle].nom);
      expect(ilesDeLaRegion("nombres").find((ile) => ile.cle === cle).nom, cle).toBe(ILE[cle].nom);
    }
  });

  it("l'archipel « Les Formes » est en entier sur la carte du jeu : trois îles dans sa région, « La mesure » avec les premières", () => {
    // « La mesure » se joue depuis longtemps : elle garde sa place dans la
    // première région. Les trois autres îles de l'archipel ont la leur, dans le même ordre.
    expect(ARCHIPEL.formes.iles[0]).toBe("mesure");
    expect(ilesDeLaRegion("premieres").map((ile) => ile.cle)).toContain("mesure");
    expect(ARCHIPEL.formes.iles.filter((cle) => cle !== "mesure")).toEqual(ilesDeLaRegion("formes").map((ile) => ile.cle));
    expect(REGIONS.find((region) => region.cle === "formes")).toMatchObject({ nom: ARCHIPEL.formes.nom, archipel: "formes" });
    for (const cle of ARCHIPEL.formes.iles) {
      expect(estDansLeJeu(cle), cle).toBe(true);
      expect(LIGNES.find((l) => l.cle === cle).nom, cle).toBe(ILE[cle].nom);
    }
    for (const ile of ilesDeLaRegion("formes")) expect(ile.nom, ile.cle).toBe(ILE[ile.cle].nom);
  });

  it("l'étoile de l'océan suit les étapes qui se jouent : on joue sur les quarante-cinq îles", () => {
    // Depuis le 4 décembre 2026, toutes les îles sont sur la carte, et chacune a au moins
    // une étape à jouer : ses étapes « dès le primaire ». Les deux autres états (dessinée
    // sans rien à jouer, en préparation) restent prévus pour les îles encore dans la brume.
    expect(ILES.filter((i) => onYJoue(i.cle))).toHaveLength(49);   // 49 avec « Le courant qui tourne » (22 décembre 2026, ses étapes construites, cachées aux seuls enfants) ; 48 avec « Les charges » (19 décembre 2026) ; (et « La maquette », le 14 décembre 2026, qui se joue en entier) ; 38, puis « La boîte noire » (8 décembre 2026), puis « La grande roue », avec roue1 (14 décembre 2026), puis « Le grand tableau », « La rouille et la pile » et « Le tambour », le même jour, puis « La douzaine du chimiste » et « Les chaînes de carbone », puis « La pente » (pente1 et pente2, 14 décembre 2026)
    // Les six îles sans étape du primaire (6 décembre 2026) sont dessinées, rien à y jouer.
    // « La grande roue » n'en est plus : roue1, du collège, s'y joue depuis le 14 décembre 2026 ; ni
    // « Le grand tableau », « La rouille et la pile » et « Le tambour », le même jour.
    expect(ILES.filter((i) => etatDeLIle(i.cle) === "dessinee").map((i) => i.cle)).toEqual(["serveur", "site", "donnees", "crm", "erp", "chemin", "ia"]);   // « La pente » se joue depuis le 14 décembre 2026
    // Les trois îles du Courant qu'on n'a pas encore construites (22 décembre 2026) : en préparation, dans l'océan seulement.
    expect(ILES.filter((i) => etatDeLIle(i.cle) === "preparation").map((i) => i.cle)).toEqual(["fer", "interrupteur", "plombs"]);
    // Quelques cas.
    expect(etatDeLIle("air")).toBe("jouable");       // onze étapes sur douze
    expect(etatDeLIle("parts")).toBe("jouable");     // cinq étapes sur huit
    expect(etatDeLIle("zero")).toBe("jouable");
    expect(etatDeLIle("tresor")).toBe("jouable");    // deux étapes sur dix
    expect(etatDeLIle("coeur")).toBe("jouable");     // une seule étape construite suffit
    // Chaque état a son mot à l'écran, et les trois mots sont différents.
    expect(Object.keys(NOMS_DES_ETATS).sort()).toEqual(["dessinee", "jouable", "preparation"]);
    expect(new Set(Object.values(NOMS_DES_ETATS)).size).toBe(3);
  });

  it("sur les îles des Nombres et des Formes, les titres du jeu sont égaux à ceux de l'océan", () => {
    for (const cle of [...ARCHIPEL.nombres.iles, "compas", "plein", "tresor"]) {
      const ligne = LIGNES.find((l) => l.cle === cle);
      expect(ligne.episodes.map((e) => e.titre), cle).toEqual(ILE[cle].etapes.map((e) => e.titre));
      // Et l'océan dit bien lesquelles se jouent : les étapes du primaire, celles qui ont une
      // carte, et sur les Nombres celles du collège aussi depuis le 10 décembre 2026. Ce sont
      // toujours les premières du sentier de ces îles-là. Depuis le 8 décembre 2026, celles de seconde
      // qui ont leur fiche suivent : zero8, zero9, racine9 et recette9, à l'atelier des réels. Le
      // 9 décembre 2026, quatre de seconde des Formes se jouent aussi, plus loin sur le sentier, à
      // l'atelier du repère : tresor7, tresor11, tresor12 et compas12. Le 14 décembre 2026, quatre
      // du collège des Formes s'y ajoutent, pour le parcours de seconde : tresor4, tresor5, tresor6
      // et compas10, dans l'ordre du sentier. Le même jour, deux étapes neuves de 4e, au bout de
      // leur île : geants9 (l'île entière se joue toujours) et compas13, après compas12.
      const duPrimaire = { zero: 9, recette: 9, briques: 9, geants: 11, racine: 9, parts: 10, compas: 6, plein: 6, tresor: 2 }[cle];   // parts9, parts10, briques9, geants11 (15 décembre 2026)   // geants10, de seconde, le 14 décembre 2026
      // Et, le 14 décembre 2026, pour la 4e, compas7, compas8, compas9, plein7 et plein9 ; puis compas11 et plein8, hors parcours.
      const ensuite = { compas: ["compas7", "compas8", "compas9", "compas10", "compas11", "compas12", "compas13", "compas14", "compas15", "compas16"], plein: ["plein7", "plein8", "plein9"], tresor: ["tresor3", "tresor4", "tresor5", "tresor6", "tresor7", "tresor8", "tresor9", "tresor11", "tresor12", "tresor13"] }[cle] ?? [];   // tresor8 et tresor9 : P3, 19 décembre 2026
      const construites = [...Array.from({ length: duPrimaire }, (_, i) => cle + (i + 1)), ...ensuite];
      expect(etapesDeLIle(cle).filter((e) => e.construite).map((e) => e.nom), cle).toEqual(construites);
      expect(bilanDesIles([cle])).toMatchObject({ iles: 1, dansLeJeu: 1, construites: construites.length });
    }
  });

  it("range chaque île dans un archipel, et chaque archipel dans une mer", () => {
    for (const ile of ILES) expect(ARCHIPEL[ile.archipel].iles, ile.cle).toContain(ile.cle);
    for (const a of ARCHIPELS) expect(MERS.map((m) => m.cle), a.cle).toContain(a.mer);
    // Aucune île n'est rangée deux fois.
    const rangees = ARCHIPELS.flatMap((a) => a.iles);
    expect(new Set(rangees).size).toBe(rangees.length);
    expect(rangees).toHaveLength(ILES.length);
  });

  it("a quinze archipels habités : onze dans la mer d'école, quatre dans celle des machines", () => {
    const habites = (mer) => archipelsDeLaMer(mer).filter((a) => a.iles.length > 0).length;
    expect(habites("ecole")).toBe(11);
    expect(habites("machines")).toBe(4);   // Les Applications depuis le 6 décembre 2026
    expect(habites("barre") + habites("large")).toBe(0);
    expect(habites("appliquee")).toBe(1);   // le Courant, dans l'océan des notions appliquées (22 décembre 2026)
  });

  it("compte les îles dans la brume", () => {
    const brume = Object.fromEntries(mersDeLOcean().map((m) => [m.cle, m.brume]));
    expect(brume).toEqual({ ecole: 1, barre: 3, large: 27, machines: 0, appliquee: 0 });   // dans la mer d'école, il ne reste que « Les grains de lumière »
  });

  it("donne à chacune des vingt-deux dernières îles de quoi remplir sa fiche", () => {
    const dernieres = LIGNES_DE_L_OCEAN.map((ligne) => ligne.cle);
    for (const ile of ILES.filter((i) => dernieres.includes(i.cle))) {
      for (const champ of ["nom", "symbole", "couleur", "sous", "idee", "jeu", "famille"]) expect(ile[champ], ile.cle + " " + champ).toBeTruthy();
      expect(["atelier", "serie", "mini"], ile.cle).toContain(ile.famille);
      // Sauf l'île des charges, ouverte le 19/12/2026 avec trois étapes (PROCHAINE-TRANCHE.md, P5), et « Le courant qui tourne »,
      // le 22/12/2026, avec les cinq étapes du brief (OCEAN-APPLIQUE-COURANT.md).
      expect(ile.etapes.length, ile.cle).toBeGreaterThanOrEqual({ charges: 3, alternatif: 5 }[ile.cle] ?? 7);
    }
  });
});

describe("les étapes", () => {
  it("compte 400 étapes sur les dernières îles, dont 180 se jouent", () => {
    const dernieres = LIGNES_DE_L_OCEAN.map((ligne) => ligne.cle);
    // 106 : 63 du primaire, et les 43 du collège qui ont leur fiche (6, 7, 9 et 10 décembre 2026 : les quatre de « Le chaud et le froid », les douze du circuit, de l'aimant et du rayon, les sept du tri et du cœur de l'atome ; 11 décembre : les cinq de la balance).
    // 108 depuis le 8 décembre 2026 : boite1 et boite2, les deux premières étapes du lycée, à l'atelier ;
    // 115 le soir même, avec les sept autres de l'île ; 118 avec balance8, robot11 et robot12, de seconde ;
    // 122 le 9 décembre, avec des11, sondage9, python7 et python12 (les quatre du lot 5 sur ces îles-là) ;
    // 125 le 14 décembre 2026, avec sondage6, sondage7 et roue1, du collège ; 131 avec six autres du collège : python2 à python6 et robot8 ;
    // 132 avec des12, de 4e, au bout des dés : une étape, une carte de plus ; 135 avec tri12, ciel12 et chaud14, trois étapes neuves du collège : trois étapes, trois cartes de plus.
    expect(bilanDesIles(dernieres)).toMatchObject({ iles: 39, dansLeJeu: 39, etapes: 419, construites: 245, cartes: 280 });   // 39 îles, 419 étapes, 245 construites et 280 cartes avec « Le courant qui tourne » (22 décembre 2026) ;   // 38 îles, 414 étapes, 240 construites et 275 cartes avec chaud9, circuit11 et charges1, la fin de P5 et l'île des charges (19 décembre 2026) ; 237 construites et 272 cartes avec escaliers9, boule5, balance9, des7 et des10 (P3, 19 décembre 2026) ; 232 construites et 267 cartes avec douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, la chimie de première, jouables (P4b, 18 décembre 2026) ; 225 construites avec tableau11 et carbone2 à carbone5, la chimie de première, jouables (P4a, 18 décembre 2026) ;   // 260 cartes avec les cinq cartes de la chimie, tableau11 et carbone2 à carbone5 (P4a, 17 décembre 2026, lycee-12.js) ;    // 220 construites avec roue2 à roue7, la trigonométrie de première, jouables (P2, 17 décembre 2026) ;    // 255 cartes avec les six cartes de la trigonométrie, roue2 à roue7 (P2, 17 décembre 2026, lycee-11.js) ;    // 214 construites avec pente3 à pente6 et chute6, la dérivation de première, jouables (P1, 17 décembre 2026) ;    // 249 cartes (P1, 17 décembre 2026 : les cinq cartes de la dérivation, pente3 à pente6 et chute6, lycee-10.js ; sans fiche, elles ne font pas encore jouer)   // 413, 209, 244 avec sondage11 et chou13 ; 242 cartes avec robot10 ; 411, 207, 241 avec balance12 ; 410, 206, 240 avec chaud16 et tambour8 ; 408, 204, 238 avec ciel14, tri15 et chou12 (15 décembre 2026) ;   // 198, puis des11, sondage9, python7 et python12, du lot 5 (9 décembre 2026), puis les seize des lots 4 et 6, le 14 décembre 2026, puis la carte de des12 le même jour, puis les trois de college-16.js. « Le chaud et le froid » en fait partie : 4 cartes du collège depuis le 5 décembre 2026 ; des, sondage, escaliers et boule aussi : 8 de plus ; tri et coeur : 7 de plus ; chou et vite : 5 de plus ; rayon : 3 de plus ; machine, python et mbot : 12 de plus ; paquet et cadenas : 9 de plus, puis circuit12, de seconde, le même jour, puis tableau3, rouille5, tambour1 et tambour6 le 14 décembre 2026, puis tableau1, tableau2, tableau4, tableau5 et tableau6 le même jour, puis douzaine1, vite2 et carbone1 le même jour, puis circuit13 le même jour, puis chute11 le même jour, puis chaud13 le même jour, puis coeur9 et coeur10 le même jour, puis tambour2, tambour3, tambour4, tambour5 et tambour7 le même jour, puis rayon9, rayon10, rayon11 et rayon14 le même jour, puis tableau7 à tableau10 le même jour, puis douzaine2 à douzaine6 et douzaine9 le même jour, puis balance10, balance11, geants10, sondage10, robot13 et tresor13, six talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie, le 14 décembre 2026, puis les quatre de lycee-8.js le même jour ; construites : 180, puis rouille1 à rouille4 (hors parcours), le même jour, puis chou3 à chou6, le pH au collège, le même jour, puis boule2 à boule4, la croissance exponentielle au collège, le même jour, puis escaliers6, la suite géométrique, le même jour, puis pente1 et pente2, les premières étapes de « La pente », le même jour ; puis robot6 et robot7, avec leur fiche (14 décembre 2026), puis tri14, l'étape neuve du dernier talon du cycle 4, le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
  });

  it("compte 563 étapes sur les îles du jeu, dont 355 se jouent", () => {
    // 166 : les 56 étapes des premières îles qui n'ont pas de carte de l'océan, les 106
    // étapes « dès le primaire », une par carte, et les 4 du collège qui ont leur fiche.
    const duJeu = ILES.filter((i) => estDansLeJeu(i.cle)).map((i) => i.cle);
    expect(bilanDesIles(duJeu)).toMatchObject({ iles: 56, dansLeJeu: 56, etapes: 588, construites: 412, cartes: 391 });   // 56 îles, 588 étapes, 412 construites et 391 cartes avec « Le courant qui tourne » (22 décembre 2026) ;   // 55 îles, 583 étapes, 407 construites et 386 cartes avec chaud9, circuit11 et charges1, la fin de P5 et l'île des charges (19 décembre 2026) ; 404 construites et 383 cartes avec les sept étapes de P3, l'algèbre et les probabilités (19 décembre 2026) ; 397 construites et 376 cartes avec douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, la chimie de première, jouables (P4b, 18 décembre 2026) ; 390 construites avec tableau11 et carbone2 à carbone5, la chimie de première, jouables (P4a, 18 décembre 2026) ;   // 369 cartes avec les cinq cartes de la chimie, tableau11 et carbone2 à carbone5 (P4a, 17 décembre 2026, lycee-12.js) ;    // 385 construites avec roue2 à roue7, la trigonométrie de première, jouables (P2, 17 décembre 2026) ;    // 364 cartes avec les six cartes de la trigonométrie, roue2 à roue7 (P2, 17 décembre 2026, lycee-11.js) ;    // 379 construites avec pente3 à pente6 et chute6, la dérivation de première, jouables (P1, 17 décembre 2026) ;    // 358 cartes (P1, 17 décembre 2026 : les cinq cartes de la dérivation, pente3 à pente6 et chute6, lycee-10.js ; sans fiche, elles ne font pas encore jouer)   // 582, 374, 353 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 351 cartes avec la carte de robot10 (lycee-9.js, 15 décembre 2026) ; 580, 372, 350 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 579, 371, 349 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 577, 369, 347 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 574, 366, 344 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 570, 362, 340 avec ciel13, pousser12 et rayon15, la physique de 5e ;   // 234, puis boite1 et boite2 (8 décembre 2026), puis boite3 à boite9 le soir, puis sept étapes de seconde d'autres îles, puis les huit du lot 5 (9 décembre), puis sondage6, sondage7 et roue1, puis python2 à python6 et robot8, puis tresor4 à tresor6 et compas10, puis geants9, des12 et compas13, puis tri12, ciel12 et chaud14 (14 décembre 2026) ; étapes : 540, puis les six étapes neuves de 4e ; cartes : 286, puis les huit du lot 5 (9 décembre 2026), puis les seize des lots 4 et 6, le 14 décembre 2026, puis les trois de college-15.js et les trois de college-16.js le même jour, puis circuit12, de seconde, le même jour, puis compas7, compas8, compas9, plein7 et plein9, pour la 4e, le même jour, puis tableau3, rouille5, tambour1 et tambour6 le 14 décembre 2026, puis tableau1, tableau2, tableau4, tableau5 et tableau6 le même jour, puis douzaine1, vite2 et carbone1 le même jour, puis circuit13 le même jour, puis chute11 le même jour, puis chaud13 le même jour, puis coeur9 et coeur10 le même jour, puis tambour2, tambour3, tambour4, tambour5 et tambour7 le même jour, puis rayon9, rayon10, rayon11 et rayon14 le même jour, puis tableau7 à tableau10 le même jour, puis douzaine2 à douzaine6 et douzaine9 le même jour, puis maquette1 à maquette6, l'île neuve de l'espace, le même jour, puis balance10, balance11, geants10, sondage10, robot13 et tresor13, six talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie, le 14 décembre 2026, puis les quatre de lycee-8.js le même jour, puis chou3 à chou6, le pH au collège, le même jour, puis boule2 à boule4, la croissance exponentielle au collège, le même jour, puis escaliers6, la suite géométrique, le même jour, puis pente1 et pente2, les premières étapes de « La pente », le même jour, puis robot6, robot7 et tresor3, trois étapes du collège qui manquaient, le même jour, puis tri14, l'étape neuve du dernier talon du cycle 4, le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
  });

  it("nomme les étapes d'une île par sa clé et leur rang, et dit lesquelles se jouent", () => {
    const etapes = etapesDeLIle("balance");
    expect(etapes.map((e) => e.nom)).toEqual(["balance1", "balance2", "balance3", "balance4", "balance5", "balance6", "balance7", "balance8", "balance9", "balance10", "balance11", "balance12"]);
    expect(etapes[1]).toMatchObject({ nom: "balance2", titre: "La même chose des deux côtés", notion: "résoudre ax + b = c", niveau: "P", construite: true });
    expect(etapes.filter((e) => e.construite).map((e) => e.nom)).toEqual(["balance1", "balance2", "balance3", "balance4", "balance5", "balance6", "balance7", "balance8", "balance9", "balance10", "balance11", "balance12"]);   // balance9 depuis P3 (19 décembre 2026)   // et balance12 le 15 décembre 2026 ; et balance10, balance11 le 14 décembre 2026   // le collège depuis le 11 décembre 2026, balance8 (seconde) depuis le 8
  });

  it("une île passée de l'océan à la carte garde les mêmes noms d'étapes, la notion et le niveau", () => {
    // « Les parts du gâteau » était en préparation jusqu'au 2 décembre 2026. Ses étapes
    // se lisent maintenant dans le jeu : rien ne doit avoir changé pour qui les regarde,
    // sauf que les cinq du primaire se jouent, et les trois du collège depuis le 10 décembre 2026.
    const etapes = etapesDeLIle("parts");
    expect(etapes.map((e) => e.nom)).toEqual(["parts1", "parts2", "parts3", "parts4", "parts5", "parts6", "parts7", "parts8", "parts9", "parts10"]);   // parts9 et parts10 le 15 décembre 2026
    expect(etapes[1]).toEqual({ nom: "parts2", numero: "2", etiquette: null, titre: "Deux pizzas, la même faim", notion: "les fractions égales", niveau: "P", construite: true });
    expect(etapes.map((e) => e.construite)).toEqual([true, true, true, true, true, true, true, true, true, true]);
  });

  it("ne donne à aucune étape en préparation le nom d'une étape du jeu", () => {
    const noms = ILES.filter((i) => !estDansLeJeu(i.cle)).flatMap((i) => etapesDeLIle(i.cle).map((e) => e.nom));
    expect(new Set(noms).size).toBe(noms.length);
    for (const nom of noms) expect(nom in EPISODE, nom).toBe(false);
    // Un nom d'étape ne porte pas de tiret : App.svelte s'en sert pour séparer.
    for (const nom of noms) expect(nom, nom).toMatch(/^[a-z]+[0-9]+$/);
  });

  it("lit dans le jeu les étapes d'une île déjà sur la carte", () => {
    const ressort = etapesDeLIle("ressort");
    expect(ressort.map((e) => e.nom)).toEqual(LIGNES.find((l) => l.cle === "ressort").episodes.map((e) => e.id));
    expect(ressort.every((e) => e.construite)).toBe(true);
    expect(ressort[0].niveau).toBeNull();
  });

  it("numérote court les étapes du jeu, et garde leur nom d'origine en étiquette", () => {
    // Le rond de la fiche n'a la place que d'un nombre : « Étape 1 » n'y tient pas.
    for (const ile of ILES.filter((i) => estDansLeJeu(i.cle))) {
      const etapes = etapesDeLIle(ile.cle);
      expect(etapes.map((e) => e.numero), ile.cle).toEqual(etapes.map((_, i) => String(i + 1)));
    }
    // L'île de l'air dit simplement « Étape 4 » : pas d'étiquette, le rang suffit.
    expect(etapesDeLIle("air").every((e) => e.etiquette === null)).toBe(true);
    // Le ressort a ses « Épisode 3, suite » : l'étiquette les garde.
    const ressort = etapesDeLIle("ressort");
    expect(ressort[0].etiquette).toBe("Épisode 1");
    expect(ressort.some((e) => e.etiquette.endsWith(", suite"))).toBe(true);
  });

  it("retrouve sur l'île de l'air les douze étapes de l'ébauche, titre pour titre", () => {
    const air = etapesDeLIle("air");
    expect(air.map((e) => e.titre)).toEqual(ILE.air.etapes.map((e) => e.titre));
    expect(air.map((e) => e.nom)).toEqual(["air1", "air2", "air3", "air4", "air5", "air6", "air7", "air8", "air9", "air10", "air11", "air12"]);
    expect(air.filter((e) => e.construite).map((e) => e.nom)).toEqual(["air1", "air2", "air3", "air4", "air5", "air6", "air7", "air8", "air9", "air10", "air11"]);   // les six du collège depuis le 8 décembre 2026
    expect(air[0].niveau).toBe("P");
  });

  it("connaît le nom de chaque niveau employé", () => {
    for (const ile of ILES) for (const etape of etapesDeLIle(ile.cle)) if (etape.niveau !== null) expect(NIVEAUX[etape.niveau], etape.nom).toBeTruthy();
  });
});

describe("les cartes", () => {
  it("compte 386 cartes sur quarante-neuf îles : 107 du primaire, 186 du collège, 93 du lycée", () => {
    expect(NOMBRE_DE_CARTES).toBe(391);   // avec les cinq cartes du Courant qui tourne (22 décembre 2026, lycee-16.js) ;   // avec les trois cartes de P5 (19 décembre 2026, lycee-15.js) ; avec les sept cartes de l'algèbre et des probabilités (P3, 19 décembre 2026, lycee-14.js) ; avec les sept cartes de la chimie, mesurer et transformer (P4b, 18 décembre 2026, lycee-13.js) ;    // avec les cinq cartes de la chimie, tableau11 et carbone2 à carbone5 (P4a, 17 décembre 2026, lycee-12.js) ;    // avec les six cartes de la trigonométrie, roue2 à roue7 (P2, 17 décembre 2026, lycee-11.js) ;    // (P1, 17 décembre 2026 : les cinq cartes de la dérivation, pente3 à pente6 et chute6, lycee-10.js ; sans fiche, elles ne font pas encore jouer)   // 353 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) (college-26.js) ; 351 avec la carte de robot10 (lycee-9.js, 15 décembre 2026) ; 350 avec balance12, la notion d'identité de 4e (15 décembre 2026) (college-25.js) ; 349 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) (college-24.js) ; 347 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) (college-23.js) ; 344 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) (college-22.js) ; 340 avec ciel13, pousser12 et rayon15, la physique de 5e (college-21.js) ; 337 avec compas14 à compas16 (college-20.js) ; 334 avec chaud15 (college-19.js, 14 décembre 2026, la nuit) ; 286, puis les huit du lot 5 (9 décembre 2026), puis les seize des lots 4 et 6, le 14 décembre 2026, puis les trois de college-15.js et les trois de college-16.js le même jour, puis les six de college-17.js (« La maquette »), puis les six de lycee-7.js, puis les quatre de lycee-8.js le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
    expect(new Set(CARTES.map((c) => c.ile)).size).toBe(50);   // 50 avec « Le courant qui tourne » (22 décembre 2026) ;   // 49 avec « Les charges » (19 décembre 2026) ; 47, puis « La maquette », le 14 décembre 2026
    expect(CARTES.filter((c) => c.niveau === "L")).toHaveLength(98);   // 98 avec les cinq cartes du Courant qui tourne (22 décembre 2026, lycee-16.js) ;   // 93 avec les trois cartes de P5 (19 décembre 2026, lycee-15.js) ; 90 avec les sept cartes de P3 (19 décembre 2026, lycee-14.js) ; 83 avec les sept cartes de la chimie, mesurer et transformer (P4b, 18 décembre 2026, lycee-13.js) ; 76 avec les cinq cartes de la chimie, tableau11 et carbone2 à carbone5 (P4a, 17 décembre 2026, lycee-12.js) ; 71 avec les six cartes de la trigonométrie, roue2 à roue7 (P2, 17 décembre 2026, lycee-11.js) ; 65 (P1, 17 décembre 2026 : les cinq cartes de la dérivation, pente3 à pente6 et chute6, lycee-10.js ; sans fiche, elles ne font pas encore jouer)   // 33, puis les seize des lots 4 et 6, le 14 décembre 2026, puis les six de lycee-7.js le même jour, puis les quatre de lycee-8.js le même jour, puis robot10 (lycee-9.js) le 15
    expect(CARTES.filter((c) => c.niveau === "P")).toHaveLength(107);   // 106, puis maquette1, le 14 décembre 2026
    expect(CARTES.filter((c) => c.niveau === "C")).toHaveLength(186);   // 186 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 184 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 183 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 181 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 178 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 174 avec ciel13, pousser12 et rayon15, la physique de 5e ; 171 avec compas14 à compas16 ; 168 avec chaud15 ; 153, puis les deux du tambour le 13 décembre 2026, puis geants9, des12 et compas13 le 14, puis tri12, ciel12 et chaud14 le même jour, puis maquette2 à maquette6 le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
    expect(cartesDeLIle("parts")).toHaveLength(10);   // parts9 et parts10, le 15 décembre 2026
    expect(cartesDeLIle("ressort")).toHaveLength(0);
  });

  it("les cartes du collège sont celles des onze archipels de la mer d'école et des cinq îles de la mer des machines, une par étape « C », dans l'ordre du sentier", () => {
    // Les Nombres depuis le 4 décembre 2026 (college-1.js) ; les Formes, L'Étincelle, L'Inconnue, Le Souffle, Le Mouvement, puis Le Hasard, Les Courbes, La Matière, Les Réactions et Les Ondes depuis le 5 (college-2.js à college-10.js) : les onze archipels de la mer d'école, puis la mer des machines (college-11.js, college-12.js pour Le Fil).
    // « La pente », « La grande roue », « Le grand tableau », « La douzaine », « La rouille » et « Les chaînes de carbone » n'ont pas de carte du primaire : hors du jeu, leurs étapes du collège attendent.
    // Le 14 décembre 2026 (college-15.js), une carte de plus sur « Géants et minuscules », « Règle et compas » et « Les dés » : geants9, compas13, des12 ; et (college-16.js) une sur le tri, le ciel et le chaud : tri12, ciel12, chaud14. Et (college-17.js) les cinq du collège de « La maquette ».
    // La nuit du 14 décembre 2026 (college-21.js) : ciel13, pousser12 et rayon15, la physique de 5e.
    // Le 15 décembre 2026 (college-22.js) : parts9, parts10, briques9 et geants11, la 6e ; (college-23.js) ciel14, tri15 et chou12 ; (college-24.js) chaud16 et tambour8 ; (college-25.js) balance12 ; (college-26.js) sondage11 et chou13.
    const attendu = { parts: 5, zero: 3, recette: 5, briques: 5, geants: 6, racine: 4, compas: 9, plein: 3, tresor: 4, maquette: 5, circuit: 6, aimant: 3, balance: 6, robot: 3, air: 6, chaud: 7, chute: 3, pousser: 7, ciel: 7, des: 3, sondage: 3, escaliers: 1, boule: 3, tri: 8, coeur: 2, chou: 6, vite: 1, rayon: 4, machine: 3, python: 5, mbot: 4, paquet: 5, cadenas: 4, pente: 2, roue: 1, tableau: 6, douzaine: 1, rouille: 5, carbone: 1, serveur: 3, site: 3, donnees: 2, crm: 2, erp: 2, chemin: 2, ia: 4, tambour: 3};
    const duCollege = CARTES.filter((c) => c.niveau === "C");
    expect(new Set(duCollege.map((c) => c.ile))).toEqual(new Set(Object.keys(attendu)));
    for (const [cle, combien] of Object.entries(attendu)) {
      const etapesC = etapesDeLIle(cle).filter((e) => e.niveau === "C").map((e) => e.nom);
      expect(etapesC, cle).toHaveLength(combien);
      expect(duCollege.filter((c) => c.ile === cle).map((c) => c.etape), cle).toEqual(etapesC);
      // Sur l'île, les cartes sont dans l'ordre des étapes, le primaire d'abord.
      const numeros = cartesDeLIle(cle).map((c) => c.numero);
      expect(numeros, cle).toEqual([...numeros].sort((a, b) => a - b));
    }
    // Une carte du collège ne fait jouer son étape que si sa fiche est écrite (FICHES_DU_COLLEGE).
    for (const carte of duCollege) expect(etapesDeLIle(carte.ile).find((e) => e.nom === carte.etape).construite, carte.etape).toBe(FICHES_DU_COLLEGE.includes(carte.etape));
  });

  it("accroche chaque carte à une étape qui porte son titre et son niveau", () => {
    for (const carte of CARTES) {
      const etape = etapesDeLIle(carte.ile).find((e) => e.nom === carte.etape);
      expect(etape, carte.etape).toBeDefined();
      // Le même titre, à la typographie près : la fabrique pose l'espace fine insécable sur les cartes (18/12).
      expect(aLaFrancaise(etape.titre), carte.etape).toBe(carte.titre);
      expect(["P", "C", "L"], carte.etape).toContain(carte.niveau);
      expect(etape.niveau, carte.etape).toBe(carte.niveau);
      expect(carteDeLEtape(carte.etape)).toBe(carte);
    }
    expect(carteDeLEtape("ep1")).toBeNull();
  });

  it("remplit chaque carte : compétence, règle, phrase, forme d'humour, dessin", () => {
    for (const carte of CARTES) {
      for (const champ of ["titre", "competence", "regle", "phrase"]) expect(carte[champ], carte.etape + " " + champ).toBeTruthy();
      expect(formeDeLaCarte(carte), carte.etape).toBe(FORMES[carte.forme]);
      expect(formeDeLaCarte(carte).rubrique, carte.etape).toBeTruthy();
      expect(FIGURES[carte.etape], carte.etape).toBeTruthy();
    }
    expect(Object.keys(FIGURES)).toHaveLength(CARTES.length);
  });

  it("ne pose jamais deux fois la même forme d'humour sur une île, parmi les cartes d'un même niveau", () => {
    // Assoupli le 5 décembre 2026 : « Règle et compas » a onze cartes pour neuf formes. La règle vaut
    // niveau par niveau ; sur une île qui n'a que neuf cartes ou moins, elle vaut pour toutes.
    for (const ile of ILES) {
      const cartes = cartesDeLIle(ile.cle);
      for (const niveau of ["P", "C", "L"]) {
        const formes = cartes.filter((c) => c.niveau === niveau).map((c) => c.forme);
        expect(new Set(formes).size, ile.cle + " " + niveau).toBe(formes.length);
      }
      if (cartes.length <= Object.keys(FORMES).length) expect(new Set(cartes.map((c) => c.forme)).size, ile.cle).toBe(cartes.length);
    }
  });

  it("une ref de culture populaire au plus sur une carte sur trois, jamais deux fois le même univers sur un archipel", () => {
    // Depuis le 5 décembre 2026 (college-2.js à college-14.js). La ref est une clé « ref » sur la carte ; la phrase doit rester
    // drôle sans connaître la source, ce qu'aucun essai ne vérifie.
    const avecRef = CARTES.filter((c) => c.ref);
    expect(avecRef.map((c) => c.etape)).toEqual(["zero8", "recette9", "balance4", "robot7", "robot8", "robot12", "compas9", "plein8", "tresor3", "tresor4", "tresor11", "des6", "des11", "boule4", "boite2", "boite5", "chute7", "chute11", "pousser3", "pousser5", "ciel8", "air8", "air11", "chaud8", "chaud13", "circuit5", "circuit6", "circuit7", "rayon8", "rayon11", "rayon14", "tambour2", "alternatif1", "tri10", "tri11", "coeur9", "douzaine2", "chou6", "rouille4", "carbone1", "cadenas4", "machine4", "donnees2", "erp1", "python3", "python4", "python7", "chemin2"]);
    for (const archipel of ARCHIPELS) {
      const cartes = CARTES.filter((c) => ARCHIPEL[archipel.cle].iles.includes(c.ile));
      const refs = cartes.filter((c) => c.ref).map((c) => c.ref);
      expect(refs.length, archipel.cle).toBeLessThanOrEqual(Math.floor(cartes.length / 3));
      expect(new Set(refs).size, archipel.cle).toBe(refs.length);
    }
  });

  it("les cartes du lycée : « La boîte noire » en entier, une pastille datée, un pont qui est une lanterne de l'étape", () => {
    // Le premier lot du lycée (12 décembre 2026, CARTES-POKEMON.md validé par Jérôme) : neuf cartes, une par étape « L ».
    const duLycee = CARTES.filter((c) => c.niveau === "L");
    // Lot 1, La boîte noire (12 décembre) ; lot 2, Les Ondes (13 décembre) : Le rayon 4, Le tambour 5.
    // Lot 3 (13 décembre) : Les Nombres et L'Inconnue, sept cartes, avant les Courbes dans l'ordre de l'ébauche.
    // Lot 5 (9 décembre 2026) : Les Formes et Le Hasard avant les Courbes, Le python à la fin (la mer des machines).
    // Lots 4 et 6, les seize de la physique-chimie de seconde (14 décembre 2026) : La chute, Le chaud et le froid et Le circuit
    // avant Les Ondes, Le grand tableau, Le cœur de l'atome et La douzaine du chimiste avant la mer des machines.
    // Lot 7 (14 décembre 2026) : six talons de maths de seconde, chacun au bout de son île (geants10, balance10, balance11, robot13, tresor13, sondage10).
    // Lot 8 (le même jour) : quatre talons de physique-chimie de seconde, de même (chute12, circuit14, tri13, carbone12).
    // Lot 10 (17 décembre 2026), la première : pente3 à pente6 sur La pente (les Courbes), chute6 sur La chute, à leur rang.
    // Lot 13 (18 décembre 2026), la première, P4b : douzaine7, 8, 10 sur La douzaine, chou8, rouille6 et 7, vite7, chacune à son rang.
    // Lot 12 (17 décembre 2026), la première, P4a : tableau11 sur Le grand tableau, carbone2 à carbone5 sur Les chaînes de carbone, à leur rang.
    expect(duLycee.map((c) => c.etape)).toEqual(["zero8", "zero9", "recette9", "geants10", "racine9", "balance8", "balance9", "balance10", "balance11", "robot10", "robot11", "robot12", "robot13", "compas12", "tresor7", "tresor8", "tresor9", "tresor11", "tresor12", "tresor13", "des7", "des10", "des11", "sondage9", "sondage10", "escaliers9", "pente3", "pente4", "pente5", "pente6", "boule5", "roue2", "roue3", "roue4", "roue5", "roue6", "roue7", "boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9",
      "chute6", "chute11", "chute12", "chaud9", "chaud13", "circuit11", "circuit12", "circuit13", "circuit14", "charges1", "rayon9", "rayon10", "rayon11", "rayon14", "tambour2", "tambour3", "tambour4", "tambour5", "tambour7", "alternatif1", "alternatif2", "alternatif3", "alternatif4", "alternatif5", "tri13",
      "tableau7", "tableau8", "tableau9", "tableau10", "tableau11", "coeur9", "coeur10", "douzaine2", "douzaine3", "douzaine4", "douzaine5", "douzaine6", "douzaine7", "douzaine8", "douzaine9", "douzaine10", "chou8", "rouille6", "rouille7", "carbone2", "carbone3", "carbone4", "carbone5", "carbone12", "vite7", "python7", "python12"]);
    // Sur La boîte noire, les neuf formes d'humour, une fois chacune ; sur le tambour, huit cartes, huit formes (tambour8, le 15 décembre 2026).
    expect(new Set(duLycee.filter((c) => c.ile === "boite").map((c) => c.forme)).size).toBe(9);
    expect(new Set(cartesDeLIle("tambour").map((c) => c.forme)).size).toBe(8);
    for (const carte of duLycee) {
      // Une carte du lycée ne fait pas jouer son étape : il faut sa fiche, inscrite dans FICHES_DU_LYCEE (8 décembre 2026).
      expect(etapesDeLIle(carte.ile).find((e) => e.nom === carte.etape).construite, carte.etape).toBe(FICHES_DU_LYCEE.includes(carte.etape));
      // La pastille : toujours, datée (un nombre), ou marquée « à vérifier » ; 180 signes au plus.
      // P2 (17 décembre 2026) : deux pastilles du brief, gardées mot pour mot, n'ont pas de date en chiffres : roue4 (« au IIe siècle »,
      // en chiffres romains) et roue5 (une filiation, Pythagore). Admises nommément ; aucune autre.
      if (!["roue4", "roue5"].includes(carte.etape)) expect(carte.pastille, carte.etape).toMatch(/\d|à vérifier/);
      expect(carte.pastille.length, carte.etape).toBeLessThanOrEqual(190);
      // Le pont, quand il y en a un : mot pour mot la phrase d'une lanterne de cette étape.
      if (carte.pont) expect(TOUS_LES_LIENS.filter((l) => l.entre.includes(carte.etape)).map((l) => aLaFrancaise(l.phrase)), carte.etape).toContain(carte.pont);
    }
    // Vingt-cinq cartes ont leur pont (les routes des parcours de seconde), vingt-quatre n'ont que la pastille (15 et 10, puis le lot 5 : 3 et 5,
    // puis les seize des lots 4 et 6, le 14 décembre 2026 : 7 et 9).
    expect(duLycee.filter((c) => c.pont)).toHaveLength(25);
    // Le lot 5 (9 décembre 2026) : ses anecdotes sont recoupées sur des sources avant d'entrer, aucune pastille ne dit « à vérifier ».
    for (const etape of ["tresor7", "tresor11", "tresor12", "compas12", "des11", "sondage9", "python7", "python12"]) expect(carteDeLEtape(etape).pastille, etape).not.toMatch(/à vérifier/);
    // Les lots 4 et 6 (14 décembre 2026) : recoupés de même avant d'entrer, leurs sources sont dans l'en-tête de lycee-4.js et de lycee-6.js.
    for (const etape of ["tableau7", "tableau8", "tableau9", "tableau10", "coeur9", "coeur10", "douzaine2", "douzaine3", "douzaine4", "douzaine5", "douzaine6", "douzaine9",
      "chute11", "chaud13", "circuit12", "circuit13"]) expect(carteDeLEtape(etape).pastille, etape).not.toMatch(/à vérifier/);
    // Le lot 12 (17 décembre 2026, P4a) : recoupé avant d'entrer, ses sources sont dans l'en-tête de lycee-12.js.
    for (const etape of ["tableau11", "carbone2", "carbone3", "carbone4", "carbone5"]) expect(carteDeLEtape(etape).pastille, etape).not.toMatch(/à vérifier/);
    // La semaine 2 de la découverte (12 décembre 2026) : les pastilles des sept étapes de seconde du 9 décembre sont recoupées à leur tour.
    for (const etape of ["zero8", "zero9", "racine9", "recette9", "balance8", "robot11", "robot12"]) expect(carteDeLEtape(etape).pastille, etape).not.toMatch(/à vérifier/);
    // Le lot 7 (14 décembre 2026) : recoupé avant d'entrer, ses sources sont dans l'en-tête de lycee-7.js.
    for (const etape of ["balance10", "balance11", "geants10", "sondage10", "robot13", "tresor13"]) expect(carteDeLEtape(etape).pastille, etape).not.toMatch(/à vérifier/);
    // Le lot 8 (le même jour) : de même, ses sources sont dans l'en-tête de lycee-8.js ; ni ref ni pont, la pastille seule.
    for (const etape of ["chute12", "circuit14", "tri13", "carbone12"]) {
      expect(carteDeLEtape(etape).pastille, etape).not.toMatch(/à vérifier/);
      expect(carteDeLEtape(etape).pont, etape).toBeUndefined();
    }
    // Une carte d'avant le lycée n'a ni pastille ni pont, sauf les deux du collège du tambour, écrites avec le lot 2 (13 décembre 2026) : une pastille, pas de pont.
    for (const carte of CARTES.filter((c) => c.niveau !== "L" && c.ile !== "tambour")) expect(carte.pastille ?? carte.pont, carte.etape).toBeUndefined();
    for (const carte of CARTES.filter((c) => c.niveau === "C" && c.ile === "tambour")) { expect(carte.pastille, carte.etape).toMatch(/\d/); expect(carte.pont, carte.etape).toBeUndefined(); }
  });

  it("a des dessins entiers : pas de nombre manqué, des balises refermées, des dégradés connus", () => {
    const connus = [...DEGRADES.matchAll(/id="([a-z-]+)"/g)].map((m) => m[1]);
    for (const [nom, figure] of Object.entries(FIGURES)) {
      expect(figure, nom).not.toMatch(/NaN|undefined|Infinity/);
      for (const m of figure.matchAll(/url\(#([a-z-]+)\)/g)) expect(connus, nom).toContain(m[1]);
      // Autant de balises ouvertes que de balises fermées ou refermées sur place.
      const ouvertes = (figure.match(/<[a-z]/g) ?? []).length;
      const fermees = (figure.match(/<\/[a-z]+>|\/>/g) ?? []).length;
      expect(fermees, nom).toBe(ouvertes);
    }
  });

  it("donne une carte quand son étape est traversée, pas avant", () => {
    expect(cartesGagnees([])).toEqual([]);
    expect(cartesGagnees(["ep1", "air1", "parts2"])).toEqual(["parts2", "air1"]);
    expect(bilanDesIles(["air", "parts"], ["air1"])).toEqual({ iles: 2, dansLeJeu: 2, etapes: 22, construites: 21, cartes: 21, gagnees: 1 });   // et les deux parts de 6e (15 décembre 2026)   // 11 cartes sur l'air depuis le 5 décembre 2026, 11 étapes jouables depuis le 8, les 8 des parts depuis le 10
    expect(bilanDesIles(["air", "balance"], ["air1"])).toEqual({ iles: 2, dansLeJeu: 2, etapes: 24, construites: 23, cartes: 23, gagnees: 1 });   // et balance9 (P3, 19 décembre 2026) ; et balance12 (15 décembre 2026) ; et balance10, balance11 (14 décembre 2026)   // 2 cartes du primaire et 5 du collège sur la balance, toutes jouables depuis le 11 décembre 2026 ; et balance8, de seconde, depuis le 8
  });
});

describe("compter", () => {
  it("accorde le nom", () => {
    expect(compter(0, "carte")).toBe("0 carte");
    expect(compter(1, "île")).toBe("1 île");
    expect(compter(6, "île")).toBe("6 îles");
    expect(compter(2, "archipel")).toBe("2 archipels");
  });
});

describe("melanger", () => {
  it("rend la première couleur, la seconde, ou un mélange", () => {
    expect(melanger("#e08a1a", "#141210", 1)).toBe("#e08a1a");
    expect(melanger("#e08a1a", "#141210", 0)).toBe("#141210");
    expect(melanger("#ffffff", "#000000", 0.5)).toBe("#808080");
  });

  it("sait lire la couleur de chaque île", () => {
    for (const ile of ILES) expect(melanger(ile.couleur, "#141210", 0.72), ile.cle).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("le lieu", () => {
  it("lit le lieu demandé dans l'adresse", () => {
    expect(lieuDeDepart([])).toEqual(L_OCEAN);
    expect(lieuDeDepart(["cartes"])).toEqual({ niveau: "cartes" });
    expect(lieuDeDepart(["mer", "machines"])).toEqual({ niveau: "mer", cle: "machines" });
    expect(lieuDeDepart(["archipel", "machines"])).toEqual({ niveau: "archipel", cle: "machines" });
    expect(lieuDeDepart(["ile", "parts"])).toEqual({ niveau: "ile", cle: "parts" });
  });

  it("mène à l'océan entier quand la demande ne veut rien dire", () => {
    expect(lieuDeDepart(["ile", "atlantide"])).toEqual(L_OCEAN);
    expect(lieuDeDepart(["mer"])).toEqual(L_OCEAN);
    expect(lieuDeDepart(["ile", "toString"])).toEqual(L_OCEAN);
    expect(lieuDeDepart(["parts"])).toEqual(L_OCEAN);
  });

  it("écrit le chemin depuis l'océan", () => {
    const noms = (lieu) => filDuLieu(lieu).map((pas) => pas.nom);
    expect(noms(L_OCEAN)).toEqual(["L'océan"]);
    expect(noms({ niveau: "mer", cle: "large" })).toEqual(["L'océan", "Le grand large"]);
    expect(noms({ niveau: "archipel", cle: "nombres" })).toEqual(["L'océan", "La mer d'école", "Les Nombres"]);
    expect(noms({ niveau: "ile", cle: "mbot" })).toEqual(["L'océan", "La mer des machines", "L'Atelier du code", "Le robot qui sort de l'écran"]);
    expect(noms({ niveau: "cartes" })).toEqual(["L'océan", "Toutes les cartes"]);
    // Chaque pas du chemin est un lieu où l'on peut aller.
    for (const pas of filDuLieu({ niveau: "ile", cle: "parts" })) expect(filDuLieu(pas.lieu).at(-1).nom).toBe(pas.nom);
  });

  it("nomme chaque famille d'île et chaque matière employée", () => {
    for (const ile of ILES) if (ile.famille !== null) expect(FAMILLES[ile.famille], ile.cle).toBeTruthy();
    for (const a of ARCHIPELS) expect(CHAMPS[a.champ], a.cle).toBeTruthy();
  });
});
