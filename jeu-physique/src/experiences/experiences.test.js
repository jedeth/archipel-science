/*
  LES ESSAIS DU CATALOGUE DU MATÉRIEL
  ===================================
  Ce qu'ils garantissent : le catalogue n'a aucun défaut ; chaque fiche du moule qui porte
  une expérience « à refaire » a son entrée, et aucune entrée ne parle d'une fiche sans
  expérience ; « avec un adulte » est dit des deux côtés, ou d'aucun ; les fonctions de
  lecture font ce qu'elles disent.
*/
import { describe, it, expect } from "vitest";
import { MATERIEL } from "./materiel.js";
import { OBJETS, LIEUX } from "./objets.js";
import { materielDeLEtape, materielDesEtapes, listeDeCourses, controler } from "./experiences.js";

// Toutes les fiches du moule, île par île.
const contenus = import.meta.glob("../episodes/moule/contenus/*.js", { eager: true });
const fiches = Object.fromEntries(Object.values(contenus).flatMap((m) => Object.entries(m.ETAPES ?? {})));
const avecExperience = Object.entries(fiches).filter(([, f]) => f.aRefaire).map(([e]) => e);

describe("le catalogue du matériel", () => {
  it("n'a aucun défaut", () => {
    expect(controler()).toEqual([]);
  });

  it("a une entrée pour chaque expérience à refaire du moule, et pour rien d'autre", () => {
    expect(avecExperience.length).toBe(311);   // 311 avec des7 et des10, les deux « à refaire » de P3 (19 décembre 2026) ; 309 avec les sept étapes de P4b, la chimie de première (18 décembre 2026) ; 302 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 300 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 299 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 297 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 294 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 290 avec ciel13, pousser12 et rayon15, la physique de 5e ; 287 avec compas14 à compas16 ; 284 avec chaud15 (14 décembre 2026, la nuit) ; 98 du primaire, les 9 du lycée de « La boîte noire » (8 décembre 2026), les 7 de seconde d'autres îles (le même jour), les 8 du lot 5 (9 décembre), et les 91 du collège (des5, des6, chute4, les six de « Pousser, tirer », chute5, chute7, les quatre du Ciel, les six de L'air, les quatre du Chaud, les six du Circuit, les trois de L'aimant, les trois du Rayon, les cinq du Grand tri, les deux du Cœur de l'atome et les vingt-trois des Nombres, et les cinq de « La balance », puis sondage6, sondage7 et roue1 le 14 décembre 2026, puis python2 à python6 et robot8, puis tresor4 à tresor6 et compas10, puis les trois étapes neuves de 4e, geants9, des12 et compas13, le 14 décembre 2026, puis tri12, ciel12 et chaud14 le même jour), puis circuit12, de seconde, le même jour, puis compas7, compas8, compas9, plein7 et plein9, pour la 4e, le même jour, puis tableau3, rouille5, tambour1 et tambour6 le 14 décembre 2026, puis tableau1, tableau2, tableau4, tableau5 et tableau6 le même jour, puis douzaine1, vite2 et carbone1 le même jour, puis circuit13 le même jour, puis chute11 le même jour, puis chaud13 le même jour, puis coeur9 et coeur10 le même jour, puis tambour2, tambour3, tambour4, tambour5 et tambour7 le même jour, puis rayon9, rayon10, rayon11 et rayon14 le même jour, puis tableau7 à tableau10 le même jour, puis douzaine2 à douzaine6 et douzaine9 le même jour, puis maquette1 à maquette6, l'île neuve de l'espace, le même jour, puis balance10, balance11, geants10, sondage10, robot13 et tresor13, six talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie, le 14 décembre 2026, puis rouille3, rouille4, compas11 et plein8 (rouille1 et rouille2 n'ont pas d'« à refaire »), le même jour, puis chou3 à chou6, le pH au collège, le même jour, puis boule2 à boule4, la croissance exponentielle au collège, le même jour, puis escaliers6, la suite géométrique, le même jour, puis pente1 et pente2, les premières étapes de « La pente », le même jour, puis robot6, robot7 et tresor3, trois étapes du collège qui manquaient, le même jour, puis tri14, l'étape neuve du dernier talon du cycle 4, le même jour
    expect(avecExperience.filter((e) => !MATERIEL[e])).toEqual([]);
    expect(Object.keys(MATERIEL).filter((e) => !avecExperience.includes(e))).toEqual([]);
  });

  it("dit « avec un adulte » exactement quand la fiche le dit", () => {
    const fichesAvecAdulte = avecExperience.filter((e) => /adulte/i.test(fiches[e].aRefaire));
    const catalogueAvecAdulte = Object.entries(MATERIEL).filter(([, m]) => m.adulte !== false).map(([e]) => e);
    expect(fichesAvecAdulte.length).toBe(34);   // 34 avec douzaine8, douzaine10, rouille6 et chou8 (l'eau très chaude, le vinaigre et le bicarbonate, P4b, 18 décembre 2026) ; 30 avec chou12 (lire les étiquettes des produits ménagers, 15 décembre 2026) ; 29 avec compas16 (les ciseaux, la nuit du 14 décembre 2026) ;   // air8 (percer la bouteille) depuis le 8 décembre 2026, chaud5 et chaud7 (l'eau chaude) depuis le 9, aimant6 et aimant7 (le fil qui chauffe) et tri7 (l'eau qui bout) depuis le 10, puis tambour6 (l'écho, loin des voitures) le 14 décembre 2026, puis vite2 (le vinaigre et le bicarbonate), puis tambour3 (le parc, loin des voitures) et tambour7 (le volume bas) le même jour, puis rayon10 (percer la bouteille) le même jour, puis douzaine6 (le vinaigre et le bicarbonate) le même jour, puis chou4 et chou5 (l'eau très chaude du jus de chou), le 14 décembre 2026
    expect(catalogueAvecAdulte.sort()).toEqual(fichesAvecAdulte.sort());
  });

  it("ne cite que des objets qu'une fiche nomme ou décrit", () => {
    // Un objet de la cuisine cité par le catalogue doit se retrouver, par un mot de son nom,
    // dans le texte de la fiche : on vérifie sur quelques objets sans ambiguïté.
    for (const [etape, m] of Object.entries(MATERIEL)) {
      for (const cle of m.objets) {
        if (["thermometre-de-cuisine", "compas", "calculatrice", "ciseaux", "boussole", "loupe", "ficelle", "ventouses"].includes(cle)) {
          const mot = cle.split("-")[0].slice(0, 6);
          expect(fiches[etape].aRefaire.toLowerCase(), `${etape} cite ${cle}`).toContain(mot);
        }
      }
    }
  });
});

describe("lire le catalogue", () => {
  it("donne le matériel d'une étape, objets nommés et rangés", () => {
    expect(materielDeLEtape("chou1")).toEqual({
      objets: [
        { cle: "chou-rouge", nom: "trois feuilles de chou rouge", lieu: "cuisine" },
        { cle: "eau-tres-chaude", nom: "de l'eau très chaude", lieu: "cuisine" },
        { cle: "verre", nom: "des verres", lieu: "cuisine" },
        { cle: "citron", nom: "un citron", lieu: "cuisine" },
        { cle: "bicarbonate", nom: "du bicarbonate alimentaire", lieu: "cuisine" },
      ],
      adulte: "l'eau très chaude",
      cadre: null,
    });
    expect(materielDeLEtape("parts1")).toBeUndefined();
  });

  it("rassemble le matériel d'une île, objet par objet, avec les étapes qui s'en servent", () => {
    const air = materielDesEtapes(["air1", "air2", "air3", "air4", "air5"]);
    expect(air.find((o) => o.cle === "bassine").etapes).toEqual(["air4", "air5"]);
    expect(air.find((o) => o.cle === "bouteille-plastique").etapes).toEqual(["air2", "air4"]);
    // La cuisine passe avant la salle de bain, comme dans LIEUX.
    const lieux = air.map((o) => o.lieu);
    expect(lieux.indexOf("cuisine")).toBeLessThan(lieux.indexOf("bain"));
  });

  it("fait la liste de courses du jeu entier, par endroit", () => {
    const liste = listeDeCourses();
    expect(Object.keys(liste)).toEqual(Object.keys(LIEUX));
    expect(liste.magasin.map((o) => o.cle)).toContain("pile-plate");
    expect(Object.values(liste).flat().length).toBe(Object.keys(OBJETS).length);
  });
});
