// Essais du moule : les règles d'une étape écrite en données (moule.js).
import { describe, it, expect } from "vitest";
import {
  SUR_MESURE, ETAPES_DU_MOULE, FICHES_DU_COLLEGE, FICHES_DU_LYCEE, estDuMoule, ileDeLEtape, etapeSuivante,
  lireLeNombre, ecrireLeNombre, jugerLeDefi,
  controlerLeDessin, controlerLaFigure, controlerLeDefi, controlerLEtape,
} from "./moule.js";
import { CARTES } from "../../ocean/cartes.js";
import { ETAPES } from "./contenus/zero.js";

describe("les étapes du moule", () => {
  it("toutes les cartes du primaire, sauf celles qui ont leur épisode à elles, et les étapes du collège qui ont leur fiche", () => {
    expect(CARTES).toHaveLength(391);   // 391 avec les cinq cartes du Courant qui tourne (22 décembre 2026, lycee-16.js) ; 386 avec les trois cartes de P5 (19 décembre 2026, lycee-15.js) ; 383 avec les sept cartes de P3, l'algèbre et les probabilités (19 décembre 2026, lycee-14.js) ; 376 avec les sept cartes de la chimie, mesurer et transformer (P4b, 18 décembre 2026, lycee-13.js) ; 369 avec les cinq cartes de la chimie, tableau11 et carbone2 à carbone5 (P4a, 17 décembre 2026, lycee-12.js) ;    // 364 avec les six cartes de la trigonométrie, roue2 à roue7 (P2, 17 décembre 2026, lycee-11.js) ; 358 avec les cinq cartes de la dérivation, pente3 à pente6 et chute6 (P1, 17 décembre 2026, lycee-10.js) ; 353 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 351 avec la carte de robot10 (lycee-9.js, 15 décembre 2026) ; 350 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 349 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 347 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 344 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 340 avec ciel13, pousser12 et rayon15, la physique de 5e ; 337 avec compas14 à compas16 ; 334 avec chaud15 ; 106 du primaire, 161 du collège, 49 du lycée (La boîte noire le 12 décembre 2026, Les Ondes, Les Nombres et L'Inconnue le 13, le lot 5 le 9 décembre, puis les seize des lots 4 et 6, le 14 décembre 2026, et les trois étapes neuves de 4e le même jour, puis tri12, ciel12 et chaud14, du collège, le même jour), puis les six de college-17.js (« La maquette »), le même jour, puis les six de lycee-7.js, puis les quatre de lycee-8.js le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
    expect(SUR_MESURE).toHaveLength(6);
    expect(FICHES_DU_COLLEGE).toHaveLength(152);    // 152 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 150 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 149 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 147 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 144 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 140 avec ciel13, pousser12 et rayon15, la physique de 5e ; 137 avec compas14 à compas16 ; 134 avec chaud15 (14 décembre 2026, la nuit) ; des5, des6, chute4 et pousser2, les prototypes du 6 décembre 2026 ; puis les 5 autres de « Pousser, tirer » ; puis chute5 et chute7, puis les quatre du Ciel (7 décembre), puis les six de L'air (8 décembre), puis les quatre du Chaud (9 décembre), puis les six du Circuit, les trois de L'aimant et les trois du Rayon (10 décembre), puis les cinq du Grand tri et les deux du Cœur de l'atome, puis les vingt-trois des Nombres, puis les cinq de « La balance » (11 décembre), puis sondage6, sondage7 et roue1 le 14 décembre 2026, puis python2 à python6 et robot8 le même jour, puis tresor4, tresor5, tresor6 et compas10 le même jour, puis geants9, des12 et compas13, les trois étapes neuves de 4e, le même jour, puis tri12, ciel12 et chaud14, trois étapes neuves de 4e en physique-chimie, le même jour, puis compas7, compas8, compas9, plein7 et plein9, pour la 4e, le même jour, puis tableau3, rouille5, tambour1 et tambour6 le 14 décembre 2026, puis tableau1, tableau2, tableau4, tableau5 et tableau6 le même jour, puis douzaine1, vite2 et carbone1 le même jour, puis maquette1 à maquette6, l'île neuve de l'espace, le même jour, puis rouille1 à rouille4, compas11 et plein8, les six étapes du collège hors parcours, le même jour, puis chou3 à chou6, le pH au collège, le même jour, puis boule2 à boule4, la croissance exponentielle au collège, le même jour, puis escaliers6, la suite géométrique, le même jour, puis pente1 et pente2, les premières étapes de « La pente », le même jour, puis robot6, robot7 et tresor3, trois étapes du collège qui manquaient, le même jour, puis tri14, l'étape neuve du dernier talon du cycle 4, le même jour
    // Le prototype du lycée (boite1, boite2), puis toute l'île le soir même (8 décembre 2026), puis
    // sept étapes de seconde d'autres îles : les réels, la balance, la logique ; puis, le 9 décembre,
    // les huit des cartes du lot 5 : le repère, le hasard, le python.
    expect(FICHES_DU_LYCEE).toEqual(["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9",
      "zero8", "zero9", "racine9", "recette9", "balance8", "robot11", "robot12",
      "tresor7", "tresor11", "tresor12", "compas12", "des11", "sondage9", "python7", "python12",
      "circuit12",
      "circuit13",
      "chute11",
      "chaud13",
      "coeur9", "coeur10",
      "tambour2", "tambour3", "tambour4", "tambour5", "tambour7",
      "rayon9", "rayon10", "rayon11", "rayon14",
      "tableau7", "tableau8", "tableau9", "tableau10",
      "douzaine2", "douzaine3", "douzaine4", "douzaine5", "douzaine6", "douzaine9",
      "balance10", "balance11", "geants10", "sondage10", "robot13", "tresor13",
      "chute12", "circuit14", "tri13", "carbone12",
      "pente3", "pente4", "pente5", "pente6", "chute6",
      "roue2", "roue3", "roue4", "roue5", "roue6", "roue7",   // P2, 17 décembre 2026
      "tableau11", "carbone2", "carbone3", "carbone4", "carbone5",
      "douzaine7", "douzaine8", "douzaine10", "rouille6", "rouille7", "chou8", "vite7",
      "escaliers9", "boule5", "balance9", "tresor8", "tresor9", "des7", "des10",
      "chaud9", "circuit11", "charges1",
      "alternatif1", "alternatif2", "alternatif3", "alternatif4", "alternatif5"]);   // « Le courant qui tourne », 22 décembre 2026 ; P5 et P3, 19 décembre 2026 ; P4b, 18 décembre 2026 ; P4a, le même jour ; P2 et P1, la première, 17 décembre 2026
    expect(ETAPES_DU_MOULE).toHaveLength(350);   // 350 avec les cinq étapes du Courant qui tourne (22 décembre 2026) ; 345 avec chaud9, circuit11 et charges1, la fin de P5 et l'île des charges (19 décembre 2026) ; 342 avec escaliers9, boule5, balance9, tresor8, tresor9, des7 et des10, l'algèbre et les probabilités de première, jouables (P3, 19 décembre 2026) ; 335 avec douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, la chimie de première, jouables (P4b, 18 décembre 2026) ; 328 avec tableau11 et carbone2 à carbone5, la chimie de première, jouables (P4a, 18 décembre 2026) ; 323 avec roue2 à roue7, la trigonométrie de première, jouables (P2, 17 décembre 2026) ; 317 avec pente3 à pente6 et chute6, la dérivation de première, jouables (P1, 17 décembre 2026) ; 312 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 310 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 309 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 307 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 304 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 300 avec ciel13, pousser12 et rayon15, la physique de 5e ; 297 avec compas14 à compas16 ; 294 avec chaud15 (14 décembre 2026, la nuit) ; 196, puis sondage6, sondage7 et roue1 le 14 décembre 2026, puis python2 à python6 et robot8 le même jour, puis tresor4, tresor5, tresor6 et compas10 le même jour, puis geants9, des12 et compas13 le même jour, puis tri12, ciel12 et chaud14 le même jour, puis circuit12, de seconde, le même jour, puis compas7, compas8, compas9, plein7 et plein9, pour la 4e, le même jour, puis tableau3, rouille5, tambour1 et tambour6 le 14 décembre 2026, puis tableau1, tableau2, tableau4, tableau5 et tableau6 le même jour, puis douzaine1, vite2 et carbone1 le même jour, puis circuit13 le même jour, puis chute11 le même jour, puis chaud13 le même jour, puis coeur9 et coeur10 le même jour, puis tambour2, tambour3, tambour4, tambour5 et tambour7 le même jour, puis rayon9, rayon10, rayon11 et rayon14 le même jour, puis tableau7 à tableau10 le même jour, puis douzaine2 à douzaine6 et douzaine9 le même jour, puis maquette1 à maquette6, l'île neuve de l'espace, le même jour (et maquette1, du primaire, que sa carte fait jouer), puis balance10, balance11, geants10, sondage10, robot13 et tresor13, six talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie, le 14 décembre 2026, puis rouille1 à rouille4, compas11 et plein8, les six étapes du collège hors parcours, le même jour, puis chou3 à chou6, le pH au collège, le même jour, puis boule2 à boule4, la croissance exponentielle au collège, le même jour, puis escaliers6, la suite géométrique, le même jour, puis pente1 et pente2, les premières étapes de « La pente », le même jour, puis robot6, robot7 et tresor3, trois étapes du collège qui manquaient, le même jour, puis tri14, l'étape neuve du dernier talon du cycle 4, le même jour
    expect(estDuMoule("boite1")).toBe(true);
    expect(estDuMoule("boite9")).toBe(true);
    expect(estDuMoule("zero8")).toBe(true);        // de seconde, depuis le 8 décembre 2026
    expect(estDuMoule("des8")).toBe(false);        // une étape du lycée sans fiche (balance9 a la sienne depuis P3, le 19 décembre 2026)
    expect(etapeSuivante("boite1").etape).toBe("boite2");
    expect(etapeSuivante("boite2").etape).toBe("boite3");
    expect(etapeSuivante("boite9")).toBeNull();
    expect(estDuMoule("zero1")).toBe(true);
    expect(estDuMoule("parts1")).toBe(false);
    expect(estDuMoule("air1")).toBe(false);
    expect(estDuMoule("air2")).toBe(true);
    expect(estDuMoule("zero5")).toBe(true);        // une étape du collège qui a sa fiche (10 décembre 2026)
    expect(estDuMoule("cadenas2")).toBe(false);    // une étape du collège sans fiche (robot6 en a une depuis le 14 décembre 2026)
    expect(estDuMoule("balance3")).toBe(true);     // la balance au collège (11 décembre 2026)
    expect(estDuMoule("des5")).toBe(true);         // une étape du collège avec sa fiche
    expect(estDuMoule("ep1")).toBe(false);
  });

  it("chaque étape connaît son île", () => {
    expect(ileDeLEtape("zero3")).toBe("zero");
    expect(ileDeLEtape("pousser7")).toBe("pousser");
    expect(ileDeLEtape("des6")).toBe("des");
    expect(ileDeLEtape("cadenas2")).toBeNull();    // une carte du collège sans fiche ne se joue pas
    expect(ileDeLEtape("balance5")).toBe("balance");
    expect(ileDeLEtape("ep1")).toBeNull();
  });

  it("l'étape suivante est la prochaine étape de l'île qui se joue", () => {
    expect(etapeSuivante("zero1").etape).toBe("zero2");
    expect(etapeSuivante("robot5").etape).toBe("robot6");    // robot6 et robot7, du collège, se jouent depuis le 14 décembre 2026, comme robot8
    expect(etapeSuivante("robot7").etape).toBe("robot8");
    expect(etapeSuivante("robot8").etape).toBe("robot11");   // robot9 et robot10, sans fiche ; robot11 (seconde) se joue
    expect(etapeSuivante("python1").etape).toBe("python2");  // python2 à python6, du collège, depuis le 14 décembre 2026
    expect(etapeSuivante("python2").etape).toBe("python3");
    expect(etapeSuivante("balance2").etape).toBe("balance3");   // la balance au collège (11 décembre 2026)
    expect(etapeSuivante("balance7").etape).toBe("balance8");   // balance8, de seconde, depuis le 8 décembre 2026
    expect(etapeSuivante("balance8").etape).toBe("balance9");   // balance9 se joue depuis P3 (19 décembre 2026) ; avant, on sautait à balance10
    expect(etapeSuivante("balance11").etape).toBe("balance12");   // balance12, la notion d'identité (4e), le 15 décembre 2026
    expect(etapeSuivante("balance12")).toBeNull();
    // Sur « Pousser, tirer », les six étapes du collège ont leur fiche : 1, 2, 3, 5, 6, 7, 8, 10 ; 4, 9 et 11 sont du lycée.
    expect(etapeSuivante("pousser1").etape).toBe("pousser2");
    expect(etapeSuivante("pousser2").etape).toBe("pousser3");
    expect(etapeSuivante("pousser3").etape).toBe("pousser5");
    expect(etapeSuivante("pousser6").etape).toBe("pousser7");
    expect(etapeSuivante("pousser7").etape).toBe("pousser8");
    expect(etapeSuivante("pousser8").etape).toBe("pousser10");
    expect(etapeSuivante("pousser10").etape).toBe("pousser12");   // pousser11, du lycée, sans fiche ; pousser12 (5e) la nuit du 14 décembre 2026
    expect(etapeSuivante("pousser12")).toBeNull();
    expect(etapeSuivante("coeur1").etape).toBe("coeur2");   // la 1 et la 3, du collège, depuis le 10 décembre 2026
    expect(etapeSuivante("coeur2").etape).toBe("coeur3");
    expect(etapeSuivante("coeur3").etape).toBe("coeur9");   // coeur4 à coeur8, du lycée, sans fiche ; coeur9 et coeur10 (seconde) depuis le 14 décembre 2026
    expect(etapeSuivante("coeur9").etape).toBe("coeur10");
    expect(etapeSuivante("coeur10")).toBeNull();
    expect(etapeSuivante("air1").etape).toBe("air2");
    expect(etapeSuivante("inconnue")).toBeNull();
    // Sur « Les dés », les étapes 5 et 6 du collège ont leur fiche : la porte de la 4 y mène.
    expect(etapeSuivante("des4").etape).toBe("des5");
    expect(etapeSuivante("des5").etape).toBe("des6");
    expect(etapeSuivante("des6").etape).toBe("des7");    // des7 et des10 se jouent depuis P3 (19 décembre 2026) ; des8 et des9, du lycée, sans fiche
    expect(etapeSuivante("des7").etape).toBe("des10");
    expect(etapeSuivante("des10").etape).toBe("des11");  // des11 (seconde) se joue depuis le 9 décembre 2026
    expect(etapeSuivante("des11").etape).toBe("des12");   // des12, du collège (la 4e), ajoutée au bout du sentier le 14 décembre 2026
    expect(etapeSuivante("des12")).toBeNull();
    // Les autres étapes de seconde du 9 décembre 2026 : la porte de la dernière étape jouable y mène.
    // Depuis le 14 décembre 2026, les étapes du collège tresor4, tresor5, tresor6 et compas10 se
    // jouent : le sentier les prend dans l'ordre des numéros, entre le primaire et la seconde.
    expect(etapeSuivante("tresor2").etape).toBe("tresor3");   // tresor3, la latitude et la longitude, le même jour
    expect(etapeSuivante("tresor3").etape).toBe("tresor4");
    expect(etapeSuivante("tresor4").etape).toBe("tresor5");
    expect(etapeSuivante("tresor5").etape).toBe("tresor6");
    expect(etapeSuivante("tresor6").etape).toBe("tresor7");
    expect(etapeSuivante("tresor7").etape).toBe("tresor8");   // tresor8 et tresor9 se jouent depuis P3 (19 décembre 2026)
    expect(etapeSuivante("tresor9").etape).toBe("tresor11");  // tresor10, en construction
    expect(etapeSuivante("tresor11").etape).toBe("tresor12");
    expect(etapeSuivante("compas6").etape).toBe("compas7");    // compas7, compas8 et compas9, de 4e, depuis le 14 décembre 2026
    expect(etapeSuivante("compas9").etape).toBe("compas10");
    expect(etapeSuivante("plein6").etape).toBe("plein7");      // plein7 et plein9, de 4e, depuis le 14 décembre 2026 ; plein8, hors parcours, le même jour
    expect(etapeSuivante("plein7").etape).toBe("plein8");
    expect(etapeSuivante("plein8").etape).toBe("plein9");
    expect(etapeSuivante("compas10").etape).toBe("compas11");   // compas11, hors parcours, depuis le 14 décembre 2026
    expect(etapeSuivante("compas11").etape).toBe("compas12");
    expect(etapeSuivante("compas12").etape).toBe("compas13");   // compas13, de 4e, ajoutée au bout de l'île le 14 décembre 2026
    expect(etapeSuivante("geants8").etape).toBe("geants9");     // geants9, de 4e, ajoutée au bout de l'île le 14 décembre 2026
    // Depuis le 14 décembre 2026, sondage6 et sondage7, du collège, se jouent entre les deux.
    expect(etapeSuivante("sondage5").etape).toBe("sondage6");
    expect(etapeSuivante("sondage6").etape).toBe("sondage7");
    expect(etapeSuivante("sondage7").etape).toBe("sondage9");
    expect(etapeSuivante("python1").etape).toBe("python2");
    expect(etapeSuivante("python6").etape).toBe("python7");   // python1, puis python2 à python6 du collège (14 décembre 2026), puis python7
    expect(etapeSuivante("python7").etape).toBe("python12");
    expect(etapeSuivante("chute3").etape).toBe("chute4");
    expect(etapeSuivante("chute4").etape).toBe("chute5");
    expect(etapeSuivante("chute5").etape).toBe("chute6");   // chute6, de première, se joue depuis le 17 décembre 2026 (P1)
    expect(etapeSuivante("chute7").etape).toBe("chute11");   // chute8 à chute10, du lycée, sans fiche ; chute11 (seconde) se joue depuis le 14 décembre 2026
    expect(etapeSuivante("chute11").etape).toBe("chute12");   // chute12, un talon de seconde, au bout du sentier depuis le même jour
    expect(etapeSuivante("chute12")).toBeNull();
    expect(etapeSuivante("ciel4").etape).toBe("ciel5");
    expect(etapeSuivante("ciel8").etape).toBe("ciel12");   // ciel9 à ciel11 sont du lycée, sans fiche ; ciel12, du collège, se joue depuis le 14 décembre 2026
    expect(etapeSuivante("ciel12").etape).toBe("ciel13");   // ciel13, les éclipses (5e), la nuit du 14 décembre 2026
    expect(etapeSuivante("ciel13").etape).toBe("ciel14");   // ciel14, le jour et l'année (6e), le 15 décembre 2026
    expect(etapeSuivante("ciel14")).toBeNull();
    expect(etapeSuivante("air5").etape).toBe("air6");
    expect(etapeSuivante("air10").etape).toBe("air11");
    expect(etapeSuivante("air11")).toBeNull();     // air12 est du lycée
    expect(etapeSuivante("chaud4").etape).toBe("chaud5");   // le collège du Chaud, depuis le 9 décembre 2026
    expect(etapeSuivante("chaud7").etape).toBe("chaud8");
    expect(etapeSuivante("chaud8").etape).toBe("chaud9");    // chaud9 se joue depuis P5 (19 décembre 2026)
    expect(etapeSuivante("chaud9").etape).toBe("chaud13");   // chaud10 à chaud12 sont du lycée, sans fiche ; chaud13 (seconde) et chaud14 (collège) se jouent depuis le 14 décembre 2026
    expect(etapeSuivante("chaud13").etape).toBe("chaud14");
    expect(etapeSuivante("chaud14").etape).toBe("chaud15");   // chaud15, l'effet de serre, au bout du sentier depuis la nuit du 14 décembre 2026
    expect(etapeSuivante("chaud15").etape).toBe("chaud16");   // chaud16, les ressources en énergie (6e), le 15 décembre 2026
    expect(etapeSuivante("chaud16")).toBeNull();
    expect(etapeSuivante("circuit3").etape).toBe("circuit4");   // L'étincelle et Le rayon au collège, depuis le 10 décembre 2026
    expect(etapeSuivante("circuit9").etape).toBe("circuit11");  // circuit11 se joue depuis P5 (19 décembre 2026) ; circuit10, du lycée, sans fiche ;
    expect(etapeSuivante("circuit11").etape).toBe("circuit12");  // circuit12, de seconde, se joue depuis le 14 décembre 2026
    expect(etapeSuivante("circuit13").etape).toBe("circuit14");   // circuit14, un talon de seconde, le même jour
    expect(etapeSuivante("circuit14")).toBeNull();
    expect(etapeSuivante("carbone1").etape).toBe("carbone2");   // carbone2 à carbone5, de première, ont leur fiche depuis le 18 décembre 2026 (P4a)
    expect(etapeSuivante("carbone5").etape).toBe("carbone12");   // carbone6 à carbone11, du lycée, sans fiche ; carbone12 le 14 décembre 2026
    expect(etapeSuivante("carbone12")).toBeNull();
    expect(etapeSuivante("aimant5").etape).toBe("aimant6");
    expect(etapeSuivante("aimant8")).toBeNull();
    expect(etapeSuivante("rayon5").etape).toBe("rayon6");
    expect(etapeSuivante("rayon8").etape).toBe("rayon9");   // rayon9, 10, 11 et 14, de seconde, depuis le 14 décembre 2026 ; rayon12 et rayon13 sans carte
    expect(etapeSuivante("rayon11").etape).toBe("rayon14");
    expect(etapeSuivante("rayon14").etape).toBe("rayon15");   // rayon15, voir un objet (5e), la nuit du 14 décembre 2026
    expect(etapeSuivante("rayon15")).toBeNull();
    expect(etapeSuivante("tri6").etape).toBe("tri7");   // la matière au collège
    expect(etapeSuivante("tri11").etape).toBe("tri12");   // depuis le 14 décembre 2026
    expect(etapeSuivante("tri12").etape).toBe("tri13");   // tri13, un talon de seconde, au bout du sentier depuis le même jour
    expect(etapeSuivante("tri13").etape).toBe("tri14");   // tri14, du collège, au bout du sentier depuis le même jour (le dernier talon du cycle 4)
    expect(etapeSuivante("tri14").etape).toBe("tri15");   // tri15, trier les matériaux (6e), le 15 décembre 2026
    expect(etapeSuivante("tri15")).toBeNull();
    expect(etapeSuivante("chou6").etape).toBe("chou8");   // chou7, du lycée, sans fiche ; chou8, le couple acide-base, jouable depuis P4b (18 décembre 2026)
    expect(etapeSuivante("chou8").etape).toBe("chou12");   // chou9 à chou11, du lycée, sans fiche ; chou12, les pictogrammes de danger (6e), le 15 décembre 2026
    expect(etapeSuivante("chou12").etape).toBe("chou13");   // chou13, les ions H⁺ et HO⁻ (3e), le 15 décembre 2026
    expect(etapeSuivante("chou13")).toBeNull();
    expect(etapeSuivante("parts5").etape).toBe("parts6");   // les Nombres au collège
    expect(etapeSuivante("zero4").etape).toBe("zero5");
    expect(etapeSuivante("racine8").etape).toBe("racine9");   // racine9, de seconde, depuis le 8 décembre 2026
    expect(etapeSuivante("racine9")).toBeNull();
    expect(etapeSuivante("cadenas2")).toBeNull();  // une étape qui ne se joue pas n'a pas de suite
  });
});

describe("lire et écrire un nombre", () => {
  it("lit la virgule, le signe moins et les espaces", () => {
    expect(lireLeNombre("12")).toBe(12);
    expect(lireLeNombre("2,5")).toBe(2.5);
    expect(lireLeNombre("2.5")).toBe(2.5);
    expect(lireLeNombre("-3")).toBe(-3);
    expect(lireLeNombre("−3")).toBe(-3);
    expect(lireLeNombre(" − 3 ")).toBe(-3);
    expect(lireLeNombre("1 000")).toBe(1000);
  });

  it("refuse ce qui n'est pas un nombre", () => {
    for (const texte of ["", "deux", "3 m", "1/2", "--3", "3,", ",5", "1,2,3"]) {
      expect(lireLeNombre(texte), texte).toBeNull();
    }
  });

  it("écrit à la française", () => {
    expect(ecrireLeNombre(-2.5)).toBe("−2,5");
    expect(ecrireLeNombre(7)).toBe("7");
  });
});

describe("juger un défi", () => {
  const choix = { type: "choix", bonne: "b", relectures: { a: "non", b: "oui" } };
  const nombre = { type: "nombre", attendu: -3, reussi: "oui", rate: "non", indices: { "3": "le signe" } };
  const ranger = { type: "ranger", ordre: ["b", "a", "c"], reussi: "oui", rate: "non" };
  const cocher = { type: "cocher", bonnes: ["a", "c"], reussi: "oui", rate: "non" };

  it("un choix : la bonne réponse, et la relecture de celle qu'on a touchée", () => {
    expect(jugerLeDefi(choix, "b")).toEqual({ juste: true, texte: "oui" });
    expect(jugerLeDefi(choix, "a")).toEqual({ juste: false, texte: "non" });
  });

  it("un nombre : la valeur, l'indice d'une erreur attendue, sinon la phrase commune", () => {
    expect(jugerLeDefi(nombre, "−3")).toEqual({ juste: true, texte: "oui" });
    expect(jugerLeDefi(nombre, "-3,0")).toEqual({ juste: true, texte: "oui" });
    expect(jugerLeDefi(nombre, "3")).toEqual({ juste: false, texte: "le signe" });
    expect(jugerLeDefi(nombre, "5")).toEqual({ juste: false, texte: "non" });
    expect(jugerLeDefi(nombre, "trois").juste).toBe(false);
  });

  it("un nombre avec une tolérance", () => {
    const mesure = { type: "nombre", attendu: 3.14, tolerance: 0.01, reussi: "oui", rate: "non" };
    expect(jugerLeDefi(mesure, "3,15").juste).toBe(true);
    expect(jugerLeDefi(mesure, "3,13").juste).toBe(true);
    expect(jugerLeDefi(mesure, "3,2").juste).toBe(false);
  });

  it("un rangement : le bon ordre, exactement", () => {
    expect(jugerLeDefi(ranger, ["b", "a", "c"]).juste).toBe(true);
    expect(jugerLeDefi(ranger, ["a", "b", "c"]).juste).toBe(false);
  });

  it("des cases à cocher : toutes les bonnes, et seulement elles, dans n'importe quel ordre", () => {
    expect(jugerLeDefi(cocher, ["c", "a"]).juste).toBe(true);
    expect(jugerLeDefi(cocher, ["a"]).juste).toBe(false);
    expect(jugerLeDefi(cocher, ["a", "b", "c"]).juste).toBe(false);
  });
});

describe("contrôler un dessin libre", () => {
  it("accepte les balises et les classes permises", () => {
    expect(controlerLeDessin('<g transform="translate(4 4)"><rect class="q" x="0" y="0" width="10" height="10"/><text class="gras" x="2" y="8">a</text></g>')).toEqual([]);
  });

  it("refuse ce qui n'a rien à faire dans un dessin", () => {
    expect(controlerLeDessin("")).not.toEqual([]);
    expect(controlerLeDessin('<script>alert(1)</script>')).not.toEqual([]);
    expect(controlerLeDessin('<rect onclick="x()" x="0"/>')).not.toEqual([]);
    expect(controlerLeDessin('<image href="x.png"/>')).not.toEqual([]);
    expect(controlerLeDessin('<rect style="fill:red" x="0"/>')).not.toEqual([]);
    expect(controlerLeDessin('<rect fill="red" x="0"/>')).not.toEqual([]);
    expect(controlerLeDessin('<rect class="violet" x="0"/>')).not.toEqual([]);
    expect(controlerLeDessin('<text class="t" x="0" y="0">a</text>')).not.toEqual([]);   // un texte n'a pas de trait
  });

  it("refuse une balise jamais fermée ou mal écrite", () => {
    expect(controlerLeDessin('<g><rect class="q" x="0"/>')).not.toEqual([]);
    expect(controlerLeDessin('<rect class="q" x="0">')).not.toEqual([]);
    expect(controlerLeDessin('<rect class="q" x=0/>')).not.toEqual([]);
    expect(controlerLeDessin('<text x="0" y="0">a < b</text>')).not.toEqual([]);
  });
});

describe("contrôler une figure", () => {
  it("pas de figure : rien à dire", () => {
    expect(controlerLaFigure(null)).toEqual([]);
  });

  it("une figure a toujours sa description", () => {
    expect(controlerLaFigure({ type: "droite", de: 0, a: 5, pas: 1 })).not.toEqual([]);
    expect(controlerLaFigure({ type: "droite", de: 0, a: 5, pas: 1, alt: "Une droite de 0 à 5" })).toEqual([]);
  });

  it("une marque ne sort pas de la droite, un point ne sort pas de la grille", () => {
    expect(controlerLaFigure({ type: "droite", de: 0, a: 5, pas: 1, marques: [{ x: 6 }], alt: "x" })).not.toEqual([]);
    expect(controlerLaFigure({ type: "grille", colonnes: 4, lignes: 3, points: [{ x: 5, y: 1 }], alt: "x" })).not.toEqual([]);
    expect(controlerLaFigure({ type: "grille", de: [-2, -2], colonnes: 4, lignes: 4, points: [{ x: -2, y: 2 }], alt: "x" })).toEqual([]);
  });

  it("un tableau a des lignes de même longueur, des barres ont un nom et une valeur", () => {
    expect(controlerLaFigure({ type: "tableau", lignes: [["a", "b"], ["c"]], alt: "x" })).not.toEqual([]);
    expect(controlerLaFigure({ type: "tableau", entetes: ["a", "b"], lignes: [["c", "d"]], alt: "x" })).toEqual([]);
    expect(controlerLaFigure({ type: "barres", barres: [{ nom: "a", valeur: 2 }, { nom: "b", valeur: 3 }], alt: "x" })).toEqual([]);
    expect(controlerLaFigure({ type: "barres", barres: [{ nom: "a", valeur: 2 }], alt: "x" })).not.toEqual([]);
    expect(controlerLaFigure({ type: "camembert", alt: "x" })).not.toEqual([]);
  });
});

describe("contrôler un défi", () => {
  const base = { consigne: "Combien ?" };

  it("un choix a une seule bonne réponse, et une relecture par réponse", () => {
    const defi = { ...base, type: "choix", reponses: [{ id: "a", texte: "un" }, { id: "b", texte: "deux" }], bonne: "a", relectures: { a: "oui", b: "non" } };
    expect(controlerLeDefi(defi, 0)).toEqual([]);
    expect(controlerLeDefi({ ...defi, bonne: "z" }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, relectures: { a: "oui" } }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, relectures: { a: "oui", b: "non", c: "?" } }, 0)).not.toEqual([]);
  });

  it("un nombre a sa réponse attendue, ses deux phrases, et des indices qui ne sont pas la bonne réponse", () => {
    const defi = { ...base, type: "nombre", attendu: 4, reussi: "oui", rate: "non" };
    expect(controlerLeDefi(defi, 0)).toEqual([]);
    expect(controlerLeDefi({ ...defi, attendu: "4" }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, rate: "" }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, indices: { "4": "bravo" } }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, indices: { quatre: "?" } }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, indices: { "-4": "le signe" } }, 0)).toEqual([]);
  });

  it("un rangement reprend tous ses éléments, et ne les montre pas déjà rangés", () => {
    const elements = [{ id: "a", texte: "un" }, { id: "b", texte: "deux" }, { id: "c", texte: "trois" }];
    const defi = { ...base, type: "ranger", elements, ordre: ["c", "a", "b"], reussi: "oui", rate: "non" };
    expect(controlerLeDefi(defi, 0)).toEqual([]);
    expect(controlerLeDefi({ ...defi, ordre: ["a", "b"] }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, ordre: ["a", "b", "c"] }, 0)).not.toEqual([]);
  });

  it("des cases à cocher ont au moins une bonne réponse et un intrus", () => {
    const elements = [{ id: "a", texte: "un" }, { id: "b", texte: "deux" }, { id: "c", texte: "trois" }];
    const defi = { ...base, type: "cocher", elements, bonnes: ["a", "c"], reussi: "oui", rate: "non" };
    expect(controlerLeDefi(defi, 0)).toEqual([]);
    expect(controlerLeDefi({ ...defi, bonnes: [] }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, bonnes: ["a", "b", "c"] }, 0)).not.toEqual([]);
    expect(controlerLeDefi({ ...defi, bonnes: ["z"] }, 0)).not.toEqual([]);
  });
});

describe("contrôler une fiche", () => {
  // On part d'une fiche juste, celle de l'île modèle, et on l'abîme de mille façons.
  const juste = ETAPES.zero1;
  const abimee = (changement) => controlerLEtape({ ...structuredClone(juste), ...changement });

  it("la fiche modèle est bonne", () => {
    expect(controlerLEtape(juste)).toEqual([]);
  });

  it("une fiche absente est signalée", () => {
    expect(controlerLEtape(undefined)).not.toEqual([]);
  });

  it("l'accroche finit par la question", () => {
    expect(abimee({ accroche: ["Une phrase.", "Une autre."] })).not.toEqual([]);
    expect(abimee({ accroche: ["Seule ?"] })).not.toEqual([]);
  });

  it("le pari a trois réponses", () => {
    const pari = structuredClone(juste.pari);
    pari.reponses.pop();
    delete pari.relectures.c;
    expect(abimee({ pari })).not.toEqual([]);
  });

  it("il faut trois défis, et au moins un geste qui montre quelque chose", () => {
    expect(abimee({ defis: juste.defis.slice(0, 2) })).not.toEqual([]);
    expect(abimee({ gestes: [] })).not.toEqual([]);
    expect(abimee({ gestes: [{ bouton: "Voir", figure: null, texte: "Rien à voir." }] })).not.toEqual([]);
  });

  it("deux ou trois idées à garder", () => {
    expect(abimee({ mots: [juste.mots[0]] })).not.toEqual([]);
  });

  it("ni tiret long ni flèche dans les textes", () => {
    expect(abimee({ aRefaire: "Essaie — chez toi." })).not.toEqual([]);
    expect(abimee({ aRefaire: "De 0 → 1." })).not.toEqual([]);
  });

  it("un texte trop long pour un téléphone est refusé", () => {
    expect(abimee({ accroche: ["x".repeat(171), "Alors ?"] })).not.toEqual([]);
  });
});
