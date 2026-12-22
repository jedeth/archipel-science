// Les tests de la carte de l'accueil : sa géométrie (geometrie.js), son monde (monde.js),
// ses épisodes (episodes.js) et son dessin (dessin.js).
import { describe, it, expect } from "vitest";
import { ecran, cr, cle, creerHasard, lireLeChemin, fabriquerLIle, etatsDeLIle, etatDeLaCase } from "./geometrie.js";
import {
  ILES, ILE_DE, LIENS, REGIONS, DISPOSITIONS, liensDe, etatsDuJeu, placerLeMonde, placeDuPion,
  ilesDeLaRegion, premiereEtapeDeLaRegion,
} from "./monde.js";
import { LIGNES, EPISODE, accroche } from "./episodes.js";
import { FICHES_DU_LYCEE } from "../episodes/moule/moule.js";
import { LIGNES_DES_NOMBRES } from "./lignes-des-nombres.js";
import { LIGNES_DES_FORMES } from "./lignes-des-formes.js";
import { LIGNES_DE_L_OCEAN, PICTO_A_VENIR } from "./lignes-de-l-ocean.js";
import { ILE } from "../ocean/ocean.js";
import { estEnConstruction, etapesJouables } from "./chantiers.js";
import { PICTOS } from "./pictos.js";
import { dessinerLeMonde, arcEntre } from "./dessin.js";
import { LARGEUR_DU_NID_SUR_LA_CARTE } from "./dragon.js";

describe("la vue de trois quarts", () => {
  it("place une case : u descend vers la droite, v vers la gauche, z monte", () => {
    expect(ecran(0, 0)).toEqual([0, 0]);
    expect(ecran(1, 0)).toEqual([24, 12]);
    expect(ecran(0, 1)).toEqual([-24, 12]);
    expect(ecran(0, 0, 1)).toEqual([0, -12]);
  });

  it("cr() passe d'une colonne et d'une rangée de l'écran à une case", () => {
    const [u, v] = cr(3, -5);
    expect(ecran(u, v)).toEqual([3 * 24, -5 * 12]);
  });
});

describe("le hasard à graine", () => {
  it("redonne la même suite pour la même graine, entre 0 et 1", () => {
    const a = creerHasard(7);
    const b = creerHasard(7);
    for (let i = 0; i < 50; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
    expect(creerHasard(8)()).not.toBe(creerHasard(7)());
  });
});

describe("lireLeChemin", () => {
  it("pose les étapes et retrouve l'étape d'avant", () => {
    const chemin = lireLeChemin("*DD*GG*", ["a", "b", "c"]);
    expect(chemin.stations).toEqual({ a: [0, 0], b: [2, 0], c: [2, 2] });
    expect(chemin.precedente).toEqual({ a: null, b: "a", c: "b" });
    expect(chemin.parent.size).toBe(5);
  });

  it("un embranchement repart de l'endroit retenu", () => {
    const chemin = lireLeChemin("*DD*(GG*)DD*", ["a", "b", "suite", "c"]);
    expect(chemin.stations.suite).toEqual([2, 2]);
    expect(chemin.stations.c).toEqual([4, 0]);
    expect(chemin.precedente.suite).toBe("b");
    expect(chemin.precedente.c).toBe("b");
  });

  it("chaque case du sentier sait à quelle étape elle mène", () => {
    const chemin = lireLeChemin("*DD*", ["a", "b"]);
    expect(chemin.troncon.get(cle(1, 0))).toEqual({ mene: "b" });
    expect(chemin.troncon.get(cle(0, 0))).toEqual({ mene: "a" });
  });

  it("un chemin de traverse ne change pas l'ordre des étapes, même s'il fait une boucle", () => {
    // La boucle part de « a » et rejoint le sentier juste avant « b », par un autre côté.
    const chemin = lireLeChemin("*DDD*", ["a", "b"], [{ depuis: "a", pas: "GDDd" }]);
    expect(chemin.precedente.b).toBe("a");
    expect(chemin.troncon.get(cle(0, 1))).toEqual({ depuis: "a" });
    expect(chemin.troncon.get(cle(2, 0))).toEqual({ mene: "b" });   // case du sentier : inchangée
  });
});

describe("les états d'une île", () => {
  const ile = fabriquerLIle({ cle: "essai", episodes: ["a", "b", "c"], chemin: "*DD*DD*", traverses: [{ depuis: "a", pas: "GG" }] });

  it("au début : le premier épisode est ouvert, les autres en vue", () => {
    expect(etatsDeLIle(ile, [])).toEqual({ a: "ouvert", b: "envue", c: "envue" });
  });

  it("traverser un épisode ouvre le suivant", () => {
    expect(etatsDeLIle(ile, ["a"])).toEqual({ a: "traverse", b: "ouvert", c: "envue" });
  });

  it("un épisode traversé le reste, même si celui d'avant ne l'est pas", () => {
    expect(etatsDeLIle(ile, ["c"])).toEqual({ a: "ouvert", b: "envue", c: "traverse" });
  });

  it("un chemin de traverse s'éclaire quand l'étape d'où il part est traversée", () => {
    expect(etatDeLaCase(ile, cle(0, 1), etatsDeLIle(ile, []))).toBe("envue");
    expect(etatDeLaCase(ile, cle(0, 1), etatsDeLIle(ile, ["a"]))).toBe("traverse");
    expect(etatDeLaCase(ile, cle(1, 0), etatsDeLIle(ile, ["a"]))).toBe("ouvert");   // mène à « b »
  });

  it("la même description redonne la même île", () => {
    const autre = fabriquerLIle({ cle: "essai", episodes: ["a", "b", "c"], chemin: "*DD*DD*", traverses: [{ depuis: "a", pas: "GG" }] });
    expect([...autre.haut]).toEqual([...ile.haut]);
    expect([...autre.decor]).toEqual([...ile.decor]);
  });

  it("le sentier reste au niveau du sol : aucune colline dessus", () => {
    for (const k of ile.parent.keys()) expect(ile.haut.get(k)).toBe(1);
  });
});

describe("le monde du jeu", () => {
  const tous = LIGNES.flatMap((ligne) => ligne.episodes.map((e) => e.id));

  it("chaque épisode du jeu a une étape, une seule, et un pictogramme", () => {
    // 27 épisodes, les 18 étapes de l'île du laboratoire (laboratoire.test.js), les 11
    // de l'île des parenthèses (parentheses.test.js), les 12 de l'île « Le poids de
    // l'air », dont onze en construction (chantiers.test.js), les 47 des six îles de
    // l'archipel « Les Nombres », les 30 des trois îles de l'archipel « Les Formes », et
    // les 229 des vingt-deux îles posées le 4 décembre 2026 (iles-de-l-ocean.js).
    // Et, depuis le 6 décembre 2026, les 62 des six îles sans étape du primaire.
    // Puis les 71 des sept îles de la mer des machines sans étape du primaire, le même jour.
    // Et, le 11 décembre 2026, les 21 de la seconde : douze au bout de neuf îles, neuf sur « La boîte noire ».
    // Puis, le 14 décembre 2026, trois étapes neuves de 4e au bout de trois îles : geants9, des12, compas13 ;
    // et trois étapes neuves du collège au bout de trois autres îles : tri12, ciel12, chaud14.
    // Puis, le même jour, les six de l'île neuve « La maquette » (l'espace), dans l'archipel des Formes.
    expect(tous).toHaveLength(588);   // 588 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 583 avec l'île des charges (trois étapes) et deux de moins sur l'aimant (19 décembre 2026) ; 582 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 580 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 579 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 577 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 574 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 570 avec ciel13, pousser12 et rayon15, la physique de 5e ; 567 avec compas14 à compas16, la géométrie de 5e ; 564 avec chaud15, l'effet de serre (14 décembre 2026, la nuit) ; et les six étapes neuves des talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie de seconde, le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
    expect(Object.keys(ILE_DE).sort()).toEqual([...tous].sort());
    expect(Object.keys(PICTOS).sort()).toEqual([...tous].sort());
  });

  it("sur chaque île, les étapes suivent l'ordre de la ligne", () => {
    for (const ligne of LIGNES) {
      const ile = ILES.find((i) => i.cle === ligne.cle);
      expect(Object.keys(ile.stations)).toEqual(ligne.episodes.map((e) => e.id));
    }
  });

  it("les « suites » du ressort sont des embranchements : la suite ne bloque pas l'épisode d'après", () => {
    const ressort = ILES.find((i) => i.cle === "ressort");
    expect(ressort.precedente.ep3b).toBe("ep3a");
    expect(ressort.precedente.ep4).toBe("ep3a");
    expect(ressort.precedente.ep7b).toBe("ep7a");
  });

  it("au tout début : quarante-cinq étapes ouvertes, une par île qui a quelque chose à jouer", () => {
    // Chaque île a au moins une étape à jouer. La première étape À JOUER d'une île est
    // ouverte d'emblée : c'est presque toujours la première du sentier. Sur « Le cœur de
    // l'atome », c'est la deuxième (la première attend le collège).
    const etats = etatsDuJeu([]);
    const ouvertes = Object.keys(etats).filter((nom) => etats[nom] === "ouvert").sort();
    expect(ouvertes).toHaveLength(49);   // 49 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 48 avec « Les charges », le 19 décembre 2026 ; 38, puis « La boîte noire », la première île du lycée qui se joue (8 décembre 2026), puis « La grande roue », avec roue1, le 14 décembre 2026, puis « Le grand tableau », « La rouille et la pile » et « Le tambour », le même jour, puis « La douzaine du chimiste » et « Les chaînes de carbone », puis « La pente », avec pente1 et pente2 (14 décembre 2026)
    // Les six îles sans étape du primaire (6 décembre 2026) n'ouvrent rien.
    const attendues = LIGNES.filter((ligne) => etapesJouables(ligne).length > 0).map((ligne) => etapesJouables(ligne)[0].id).sort();
    expect(ouvertes).toEqual(attendues);
    for (const nom of ["air1", "c1", "ep1", "m1", "p1", "parts1", "v1", "x1", "zero1", "compas1", "balance1", "coeur1", "mbot1"]) expect(ouvertes, nom).toContain(nom);
    expect(ouvertes).not.toContain("coeur2");   // depuis le 10 décembre 2026, l'île s'ouvre sur la 1 (Becquerel, du collège)
  });

  it("sur l'île des parenthèses, la forme canonique est un embranchement après la huitième étape", () => {
    const parentheses = ILES.find((i) => i.cle === "parentheses");
    expect(parentheses.precedente.p9).toBe("p8");
    expect(parentheses.precedente.p11).toBe("p8");
    expect(parentheses.precedente.p10).toBe("p9");
  });

  it("vingt-huit liens, tous entre deux épisodes de lignes différentes", () => {
    // Vingt entre les quatre premières îles, trois qui partent du laboratoire, trois des
    // parenthèses, deux de l'île de l'air.
    expect(LIENS).toHaveLength(28);
    for (const lien of LIENS) {
      const [a, b] = lien.entre;
      expect(EPISODE[a], a).toBeDefined();
      expect(EPISODE[b], b).toBeDefined();
      expect(EPISODE[a].ligne).not.toBe(EPISODE[b].ligne);
      expect(lien.phrase.length).toBeGreaterThan(10);
    }
    // Pas deux fois le même lien.
    const paires = LIENS.map((lien) => [...lien.entre].sort().join("-"));
    expect(new Set(paires).size).toBe(LIENS.length);
  });

  it("un lien ne s'allume que si ses deux épisodes sont traversés", () => {
    expect(liensDe("m2", ["m2"]).every((lien) => !lien.allume)).toBe(true);
    const liens = liensDe("m2", ["m2", "ep1"]);
    // Depuis le 12 décembre 2026, un lien déduit de plus : Thalès et Ératosthène (le pont vers ciel1).
    expect(liens.map((lien) => lien.autre).sort()).toEqual(["c1", "ciel1", "ep1", "v6"]);
    expect(liens.find((lien) => lien.autre === "ep1").allume).toBe(true);
    expect(liens.find((lien) => lien.autre === "c1").allume).toBe(false);
    // Vu de l'autre bout, c'est le même lien.
    expect(liensDe("ep1", ["m2", "ep1"]).find((lien) => lien.autre === "m2").allume).toBe(true);
  });
});

describe("les régions de la carte", () => {
  it("seize régions : les neuf premières îles, les Nombres, les Formes, puis treize régions pour trente-six îles", () => {
    expect(REGIONS.map((region) => region.cle)).toEqual(["premieres", "nombres", "formes", "inconnue", "hasard", "courbes", "mouvement", "souffle", "etincelle", "ondes", "matiere", "reactions", "fil", "machines", "applications", "atelier", "courant"]);
    // Les douze régions du 4 décembre 2026 : chacune porte les îles nouvelles de son archipel.
    const nouvelles = REGIONS.slice(3).map((region) => ilesDeLaRegion(region.cle).map((ile) => ile.cle));
    expect(nouvelles).toEqual([
      ["balance", "robot"], ["des", "sondage"], ["escaliers", "pente", "boule", "roue", "boite"], ["chute", "pousser", "ciel"], ["chaud"], ["circuit", "aimant", "charges"],
      ["rayon", "tambour"], ["tri", "tableau", "coeur"], ["douzaine", "chou", "rouille", "carbone", "vite"], ["paquet", "cadenas"], ["machine", "serveur"], ["site", "donnees", "crm", "erp"], ["python", "chemin", "mbot", "ia"],
      ["alternatif"],   // le Courant, la première région de l'océan des notions appliquées (22 décembre 2026)
    ]);
    expect(ilesDeLaRegion("premieres")).toHaveLength(9);
    expect(ilesDeLaRegion("nombres").map((ile) => ile.cle)).toEqual(["parts", "zero", "recette", "briques", "geants", "racine"]);
    expect(ilesDeLaRegion("formes").map((ile) => ile.cle)).toEqual(["compas", "plein", "tresor", "maquette"]);
    // Chaque île est dans une région, et une seule.
    for (const ile of ILES) expect(REGIONS.map((region) => region.cle), ile.cle).toContain(ile.region);
    expect(REGIONS.flatMap((region) => ilesDeLaRegion(region.cle))).toHaveLength(ILES.length);
  });

  it("chaque région a ses deux dispositions, avec une place par île et une banderole par île à étapes", () => {
    expect(Object.keys(DISPOSITIONS).sort()).toEqual(REGIONS.map((region) => region.cle).sort());
    for (const region of REGIONS) {
      const cles = ilesDeLaRegion(region.cle).map((ile) => ile.cle).sort();
      // Les îlots de brume n'ont pas d'étape : ils n'ont pas de nom à afficher.
      const nommees = ilesDeLaRegion(region.cle).filter((ile) => ile.episodes.length > 0).map((ile) => ile.cle).sort();
      expect(Object.keys(DISPOSITIONS[region.cle])).toEqual(["portrait", "paysage"]);
      for (const disposition of Object.values(DISPOSITIONS[region.cle])) {
        expect(Object.keys(disposition.places).sort(), region.cle).toEqual(cles);
        expect(Object.keys(disposition.etiquettes).sort(), region.cle).toEqual(nommees);
      }
    }
  });

  it("le portrait garde la largeur d'un téléphone : 384 points", () => {
    for (const region of REGIONS) expect(DISPOSITIONS[region.cle].portrait.largeur, region.cle).toBe(384);
  });

  it("en ouvrant une région, on arrive sur la première étape de sa première île", () => {
    expect(premiereEtapeDeLaRegion("premieres")).toBe("ep1");
    expect(premiereEtapeDeLaRegion("nombres")).toBe("parts1");
    expect(premiereEtapeDeLaRegion("formes")).toBe("compas1");
  });

  it("placerLeMonde ne place que les îles de la région demandée, la première si l'on ne dit rien", () => {
    expect(placerLeMonde("portrait").region).toBe("premieres");
    expect(Object.keys(placerLeMonde("portrait").stations)).toHaveLength(68);
    const nombres = placerLeMonde("portrait", "nombres");
    expect(nombres.iles.map((ile) => ile.cle)).toEqual(ilesDeLaRegion("nombres").map((ile) => ile.cle));
    expect(Object.keys(nombres.stations)).toHaveLength(57);   // 57 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 47, puis quatre étapes de seconde le 11 décembre 2026, puis geants9 le 14, puis geants10 le même jour
    expect("ep1" in nombres.stations).toBe(false);
    const formes = placerLeMonde("portrait", "formes");
    expect(formes.iles.map((ile) => ile.cle)).toEqual(["compas", "plein", "tresor", "maquette"]);
    expect(Object.keys(formes.stations)).toHaveLength(44);    // 44 avec compas14 à compas16 (14 décembre 2026, la nuit) ; 30, puis trois étapes de seconde le 11 décembre 2026, puis compas13 le 14, puis les six de « La maquette » le même jour, puis tresor13
    expect("parts1" in formes.stations).toBe(false);
  });

  it("ce qui n'existe que dans la première région vaut null dans toutes les autres", () => {
    for (const nom of ["portrait", "paysage"]) {
      const nombres = placerLeMonde(nom, "nombres");
      const formes = placerLeMonde(nom, "formes");
      for (const monde of REGIONS.slice(1).map((region) => placerLeMonde(nom, region.cle))) {
        expect(monde.nid, nom).toBeNull();
        expect(monde.chimiodex, nom).toBeNull();
        expect(monde.cartes, nom).toBeNull();
      }
      expect(placeDuPion("parts3", formes), nom).toBeNull();
      expect(placeDuPion("tresor4", formes), nom).not.toBeNull();
      expect(placeDuPion("tresor4", nombres), nom).toBeNull();
      // Le pion n'est dessiné que dans la région de son étape.
      expect(placeDuPion("ep4", nombres), nom).toBeNull();
      expect(placeDuPion("parts3", nombres), nom).not.toBeNull();
      expect(placeDuPion("parts3", placerLeMonde(nom)), nom).toBeNull();
    }
  });

  it("aucun lien ne part encore des Nombres ni des Formes : un lien relie deux étapes de la même région", () => {
    // Le jour où un lien traversera deux régions, la carte n'en tracera pas l'arc (l'autre
    // étape n'est pas sur l'image) : il faudra alors décider quoi montrer à la place.
    for (const lien of LIENS) {
      const [a, b] = lien.entre;
      expect(ILE_DE[a].region, a + " et " + b).toBe(ILE_DE[b].region);
      expect(ILE_DE[a].region, a + " et " + b).toBe("premieres");
    }
  });
});

describe("l'archipel « Les Nombres »", () => {
  // Pour lire un résumé par le nom de son étape : resume("parts5").
  const resume = (nom) => EPISODE[nom].resume;
  // Les diviseurs d'un nombre, le plus grand diviseur commun, le plus petit multiple commun.
  const diviseurs = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  const ppcm = (a, b) => (a * b) / pgcd(a, b);

  it("six îles, cinquante-sept étapes, chaque île porte le nom de sa ligne", () => {
    // 47 étapes, puis quatre de la seconde le 11 décembre 2026 : zero8, zero9, recette9, racine9.
    // Puis une de 4e le 14 décembre 2026, au bout de « Géants et minuscules » : geants9 ; et une de seconde le même jour : geants10.
    expect(LIGNES_DES_NOMBRES.map((ligne) => ligne.episodes.length)).toEqual([10, 9, 9, 9, 11, 9]);   // et parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026)
    for (const ligne of LIGNES_DES_NOMBRES) {
      const ile = ILES.find((i) => i.cle === ligne.cle);
      expect(ile.nom, ligne.cle).toBe(ligne.nom);
      expect(ile.region, ligne.cle).toBe("nombres");
      // Le nom d'une étape : la clé de l'île, puis son rang. Son numéro : « Étape 3 ».
      ligne.episodes.forEach((episode, i) => {
        expect(episode.id).toBe(ligne.cle + (i + 1));
        expect(episode.numero).toBe("Étape " + (i + 1));
      });
    }
  });

  it("sur chaque île, la première étape est ouverte, les autres attendent leur tour", () => {
    // Depuis le 4 décembre 2026, les étapes du primaire des six îles se jouent (le moule).
    const etats = etatsDuJeu([]);
    for (const ligne of LIGNES_DES_NOMBRES) {
      expect(estEnConstruction(ligne.episodes[0].id), ligne.cle).toBe(false);
      expect(etats[ligne.episodes[0].id], ligne.cle).toBe("ouvert");
      for (const episode of ligne.episodes.slice(1)) expect(etats[episode.id], episode.id).toBe("envue");
      // Depuis le 10 décembre 2026, les étapes du collège aussi : les six îles se jouent jusqu'à la
      // dernière étape du collège. Celles de la seconde (11 décembre 2026) attendent.
      const niveau = (episode) => ILE[ligne.cle].etapes[Number(episode.id.replace(ligne.cle, "")) - 1].niveau;
      const duCollege = ligne.episodes.filter((episode) => niveau(episode) === "C");
      expect(estEnConstruction(duCollege.at(-1).id), ligne.cle).toBe(false);
      // Une étape du lycée attend sa fiche (FICHES_DU_LYCEE, depuis le 8 décembre 2026).
      for (const episode of ligne.episodes.filter((e) => niveau(e) === "L")) expect(estEnConstruction(episode.id), episode.id).toBe(!FICHES_DU_LYCEE.includes(episode.id));
    }
  });

  it("sur « Les parts du gâteau », la première étape est ouverte, et les cinq du primaire s'ouvrent l'une après l'autre", () => {
    const auDebut = etatsDuJeu([]);
    expect(auDebut.parts1).toBe("ouvert");
    for (let numero = 2; numero <= 8; numero++) expect(auDebut["parts" + numero], "parts" + numero).toBe("envue");
    // Une étape traversée ouvre la suivante, et seulement elle.
    const apresDeux = etatsDuJeu(["parts1", "parts2"]);
    expect(apresDeux.parts1).toBe("traverse");
    expect(apresDeux.parts2).toBe("traverse");
    expect(apresDeux.parts3).toBe("ouvert");
    expect(apresDeux.parts4).toBe("envue");
    // Après la cinquième, la sixième s'ouvre : depuis le 10 décembre 2026, elle a sa fiche du collège.
    const apresCinq = etatsDuJeu(["parts1", "parts2", "parts3", "parts4", "parts5"]);
    expect(apresCinq.parts5).toBe("traverse");
    expect(apresCinq.parts6).toBe("ouvert");
    for (let numero = 7; numero <= 8; numero++) expect(apresCinq["parts" + numero], "parts" + numero).toBe("envue");
  });

  it("les six îles ont la même couleur, lisible à côté du cerne orange des étapes ouvertes", () => {
    const couleurs = new Set(ilesDeLaRegion("nombres").map((ile) => ile.couleur));
    expect([...couleurs]).toEqual(["#c8740c"]);
    expect(dessinerLeMonde(placerLeMonde("portrait", "nombres"), etatsDuJeu([]), [])).toContain("#c8740c");
  });

  it("chaque résumé pose une question, sans phrase interminable", () => {
    for (const ligne of LIGNES_DES_NOMBRES) {
      for (const episode of ligne.episodes) {
        expect(episode.resume.length, episode.id).toBeGreaterThan(80);
        expect(episode.resume.length, episode.id).toBeLessThan(260);
        expect(episode.titre.length, episode.id).toBeLessThanOrEqual(40);
      }
    }
  });

  it("les résumés des Nombres tombent juste", () => {
    // Chaque nombre écrit dans un résumé est recalculé ici : le joueur doit pouvoir
    // vérifier ce que la fiche annonce.

    // Les parts du gâteau.
    expect(resume("parts2")).toContain("deux parts de la première");
    expect(2 / 4).toBe(4 / 8);                           // deux quarts et quatre huitièmes : la même faim
    expect(resume("parts5")).toContain("Vingt-quatre élèves");
    expect((24 * 3) % 4).toBe(0);                        // les trois quarts de 24 tombent juste : 18
    expect((24 * 3) / 4).toBe(18);
    expect(resume("parts6")).toContain("une demi-pizza");
    expect(3 + 2).not.toBe(6);                           // 1/2 + 1/3 = 3/6 + 2/6 = 5/6 : pas une pizza entière
    expect(resume("parts8")).toContain("deux litres");
    expect(2 / (1 / 4)).toBe(8);                         // huit verres d'un quart de litre

    // Sous zéro.
    expect(resume("zero2")).toContain("−2 °C");
    expect(resume("zero2")).toContain("−10 °C");         // les nombres de la carte et de la fiche
    expect(-10).toBeLessThan(-2);                        // −10 °C est plus froid que −2 °C
    expect(resume("zero3")).toContain("deuxième sous-sol");
    expect(-2 + 5).toBe(3);                              // on arrive au troisième étage
    expect(resume("zero6")).toContain("Le 4");
    expect(4 + -4).toBe(0);                              // un nombre et son reflet

    // La même recette.
    expect(resume("recette1")).toContain("douze");
    expect(12 / 4).toBe(3);                              // « tripler »
    expect(resume("recette3")).toContain("4 cm");
    expect((4 * 25000) / 100 / 1000).toBe(1);            // 4 cm au 1/25 000 : 1 km sur le terrain
    expect(EPISODE.recette3.titre).toContain("1/25 000");
    expect(resume("recette5")).toContain("500 g");
    expect((500 * 20) / 100).toBe(100);                  // 100 g en plus
    expect((500 + 100) / 500).toBe(1.2);                 // multiplier par 1,2
    expect(resume("recette6")).toContain("monte de 20 %, puis baisse de 20 %");
    expect((100 * 120 * 80) / 10000).toBe(96);           // 100 € deviennent 96 € : pas le prix de départ

    // Les briques.
    expect(resume("briques1")).toContain("Douze carrés");
    expect(diviseurs(12)).toHaveLength(6);               // trois tablettes : 1 × 12, 2 × 6, 3 × 4
    expect(diviseurs(13)).toHaveLength(2);               // une seule : 1 × 13
    expect(resume("briques4")).toContain("5 172");
    expect(5 + 1 + 7 + 2).toBe(15);                      // la somme des chiffres est un multiple de 3
    expect(5172 % 3).toBe(0);
    expect(resume("briques5")).toContain("Casse 60");
    expect(2 * 2 * 3 * 5).toBe(60);
    expect(resume("briques6")).toContain("180 cm sur 240 cm");
    expect(pgcd(180, 240)).toBe(60);                     // le plus grand carreau : 60 cm
    expect(resume("briques7")).toContain("toutes les 6 secondes");
    expect(resume("briques7")).toContain("toutes les 8 secondes");
    expect(ppcm(6, 8)).toBe(24);                         // ensemble toutes les 24 secondes

    // Géants et minuscules.
    expect(resume("geants3")).toContain("un million par mille");
    expect(1e6 * 1e3).toBe(1e9);                         // un milliard : les zéros s'ajoutent
    expect(resume("geants6")).toContain("10³ par 10⁴");
    expect(10 ** 3 * 10 ** 4).toBe(10 ** 7);
    expect(10 ** 7 / 10 ** 2).toBe(10 ** 5);
    expect((10 ** 2) ** 2).toBe(10 ** 4);
    expect(resume("geants7")).toContain("150 000 000 km");
    expect(1.5e8).toBe(150000000);
    expect(resume("geants7")).toContain("0,000 002 m");
    expect(2e-6).toBe(0.000002);
    // geants9, ajoutée le 14 décembre 2026 : 2 µm = 2 000 nm, soit vingt virus de 100 nm.
    expect(resume("geants9")).toContain("2 µm");
    expect(resume("geants9")).toContain("100 nm");
    expect((2 * 1000) / 100).toBe(20);

    // Le côté du carré.
    expect(resume("racine1")).toContain("treize nœuds, douze intervalles");
    expect(3 + 4 + 5).toBe(13 - 1);                      // treize nœuds font douze intervalles
    expect(3 ** 2 + 4 ** 2).toBe(5 ** 2);                // et ce triangle a un angle droit
    expect(resume("racine2")).toContain("49 carreaux");
    expect(Math.sqrt(49)).toBe(7);
    expect(Math.sqrt(144)).toBe(12);
    expect(5 * 5).toBe(25);
    expect(resume("racine3")).toContain("exactement 2");
    expect(1 ** 2 + 1 ** 2).toBe(2);                     // le carré bâti sur la diagonale d'un carreau
    expect(1.4 ** 2).toBeLessThan(2);                    // 1,96
    expect(1.5 ** 2).toBeGreaterThan(2);                 // 2,25
    expect(resume("racine6")).toContain("25 petits carrés de 2 carreaux");
    expect(25 * 2).toBe(50);
    expect(resume("racine7")).toContain("9 carreaux");
    expect(9 + 16).toBe(25);                             // côté 5, et non 3 + 4 = 7
    expect(Math.sqrt(9 + 16)).not.toBe(3 + 4);
  });
});

describe("l'archipel « Les Formes »", () => {
  const resume = (nom) => EPISODE[nom].resume;

  it("quatre îles, quarante-quatre étapes, chaque île porte le nom de sa ligne", () => {
    // 30 étapes, puis trois de la seconde le 11 décembre 2026 : compas12, tresor11, tresor12.
    // Puis une de 4e le 14 décembre 2026, au bout de « Règle et compas » : compas13. Et le même jour,
    // une quatrième île, « La maquette » (l'espace), six étapes.
    expect(LIGNES_DES_FORMES.map((ligne) => ligne.cle)).toEqual(["compas", "plein", "tresor", "maquette"]);
    expect(LIGNES_DES_FORMES.map((ligne) => ligne.episodes.length)).toEqual([16, 9, 13, 6]);   // 16 avec compas14 à compas16, la nuit du 14 décembre 2026 ;   // et tresor13, de seconde, le même jour
    for (const ligne of LIGNES_DES_FORMES) {
      const ile = ILES.find((i) => i.cle === ligne.cle);
      expect(ile.nom, ligne.cle).toBe(ligne.nom);
      expect(ile.region, ligne.cle).toBe("formes");
      ligne.episodes.forEach((episode, i) => {
        expect(episode.id).toBe(ligne.cle + (i + 1));
        expect(episode.numero).toBe("Étape " + (i + 1));
      });
    }
  });

  it("« La mesure » est de l'archipel, mais reste avec les premières îles", () => {
    // On y joue depuis longtemps : la déplacer changerait la carte que les enfants connaissent.
    expect(ILES.find((i) => i.cle === "mesure").region).toBe("premieres");
  });

  it("sur chaque île, la première étape est ouverte, les autres attendent leur tour", () => {
    // Depuis le 4 décembre 2026, les étapes du primaire des trois îles se jouent (le moule).
    const etats = etatsDuJeu([]);
    for (const ligne of LIGNES_DES_FORMES) {
      expect(estEnConstruction(ligne.episodes[0].id), ligne.cle).toBe(false);
      expect(etats[ligne.episodes[0].id], ligne.cle).toBe("ouvert");
      for (const episode of ligne.episodes.slice(1)) expect(etats[episode.id], episode.id).toBe("envue");
      // Depuis le 9 décembre 2026, la dernière étape de « Règle et compas » et de « La carte au trésor »,
      // de seconde, se joue aussi (à l'atelier du repère) ; celle de la troisième île attend encore.
      // Depuis le 14 décembre 2026, la dernière de « Règle et compas » est compas13, de 4e, qui se
      // joue aussi ; compas12, de seconde, juste avant elle, se joue toujours. Le même jour, plein9,
      // la dernière du « Plein et le creux », de 4e, se joue : les trois îles finissent par une étape jouable.
      // « La maquette » (le même jour) se joue en entier, jusqu'à maquette6.
      expect(estEnConstruction(ligne.episodes.at(-1).id), ligne.cle).toBe(!["compas16", "tresor13", "plein9", "maquette6"].includes(ligne.episodes.at(-1).id));   // compas16, la nuit du 14 décembre 2026 ;   // tresor13, de seconde, au bout de l'île le même jour
    }
    expect(estEnConstruction("compas12")).toBe(false);
  });

  it("les trois îles ont la même couleur, qui n'est ni celle des Nombres ni l'orange des étapes ouvertes", () => {
    const couleurs = new Set(ilesDeLaRegion("formes").map((ile) => ile.couleur));
    expect([...couleurs]).toEqual(["#a9522a"]);
    expect(ilesDeLaRegion("nombres").map((ile) => ile.couleur)).not.toContain("#a9522a");
    expect(dessinerLeMonde(placerLeMonde("portrait", "formes"), etatsDuJeu([]), [])).toContain("#a9522a");
  });

  it("chaque île a ses repères : le grand compas, le verre et le cône, la croix et la rose des vents", () => {
    const reperes = (cle) => ILES.find((i) => i.cle === cle).reperes.map((r) => r.dessin);
    expect(reperes("compas")).toEqual(["compas"]);
    expect(reperes("plein")).toEqual(["cylindre", "cone"]);
    expect(reperes("tresor")).toEqual(["croix", "rose"]);
    // Un repère ne recouvre jamais une étape : ses cases ne sont pas sur le sentier.
    for (const ile of ilesDeLaRegion("formes")) {
      const sentier = new Set(Object.values(ile.stations).map((s) => cle(s.u, s.v)));
      for (const repere of ile.reperes) {
        for (const [u, v] of repere.cases) expect(sentier.has(cle(u, v)), ile.cle + " " + repere.dessin).toBe(false);
      }
    }
  });

  it("chaque résumé pose une question, sans phrase interminable", () => {
    for (const ligne of LIGNES_DES_FORMES) {
      for (const episode of ligne.episodes) {
        expect(episode.resume, episode.id).toContain("?");
        expect(episode.resume.length, episode.id).toBeGreaterThan(80);
        expect(episode.resume.length, episode.id).toBeLessThan(260);
        expect(episode.titre.length, episode.id).toBeLessThanOrEqual(40);
      }
    }
  });

  it("les résumés des Formes tombent juste", () => {
    // Chaque nombre écrit dans un résumé est recalculé ici : le joueur doit pouvoir
    // vérifier ce que la fiche annonce.

    // Règle et compas.
    expect(resume("compas6")).toContain("3 cm, 4 cm et 8 cm");
    expect(3 + 4).toBeLessThan(8);                       // le triangle ne ferme pas
    expect(resume("compas11")).toContain("200 %");
    expect(200 / 100).toBe(2);                           // « toutes les longueurs doublent »
    expect(resume("compas11")).toContain("doublent");

    // Le plein et le creux.
    expect(resume("plein1")).toContain("4 m sur 4 m, le second 7 m sur 1 m");
    expect(2 * (4 + 4)).toBe(2 * (7 + 1));               // la même clôture : 16 m
    expect(4 * 4).not.toBe(7 * 1);                       // pas le même gazon : 16 m² et 7 m²
    expect(resume("plein5")).toContain("4 cubes de long, 3 de large et 2 de haut");
    expect(4 * 3 * 2).toBe(24);                          // la boîte de la fiche : 24 cubes
    expect(resume("plein6")).toContain("10 cm de côté");
    expect(10 ** 3).toBe(1000);                          // 1000 cm³ : un litre tout juste, il ne déborde pas
    expect(resume("plein6")).toContain("un mètre de côté");
    expect((100 / 10) ** 3).toBe(1000);                  // mille cubes dans le bac
    expect(resume("plein9")).toContain("deux fois plus grand");
    expect(2 ** 3).toBe(8);                              // huit fois plus lourd
    expect(2 ** 2).toBe(4);                              // des os seulement quatre fois plus solides

    // La carte au trésor.
    expect(resume("tresor4")).toContain("Trois pas à l'est et deux au nord, puis un pas à l'est et quatre au nord");
    expect([3 + 1, 2 + 4]).toEqual([1 + 3, 4 + 2]);      // l'ordre ne change rien : quatre à l'est, six au nord
    expect(resume("tresor5")).toContain("(2 ; 1)");
    expect(resume("tresor5")).toContain("(8 ; 9)");
    expect([(2 + 8) / 2, (1 + 9) / 2]).toEqual([5, 5]);  // le pilier du milieu
    expect(Math.hypot(8 - 2, 9 - 1)).toBe(10);           // la corde : le triangle 6, 8, 10
    expect(resume("tresor6")).toContain("monte de 2 carreaux chaque fois qu'on avance de 3");
    expect(resume("tresor6")).toContain("hauteur 1");
    const toit = (x) => 1 + (2 * x) / 3;
    expect(resume("tresor6")).toContain("(6 ; 5)");
    expect(toit(6)).toBe(5);                             // sur le toit
    expect(resume("tresor6")).toContain("(9 ; 8)");
    expect(toit(9)).toBe(7);                             // pas sur le toit : il est un carreau trop haut
    expect(resume("tresor7")).toContain("avance de 2 et monte de 3");
    expect(resume("tresor7")).toContain("avance de 6 et monte de 9");
    expect(2 * 9 - 3 * 6).toBe(0);                       // même pente : ils ne se croisent jamais
    // Le 19/12/2026 (P3), les résumés de tresor8 et tresor9 prennent les nombres de leurs fiches.
    expect(resume("tresor8")).toContain("(2 ; 1)");
    expect(resume("tresor8")).toContain("(−1 ; 2)");
    expect(2 * -1 + 1 * 2).toBe(0);                      // d'équerre
    expect(resume("tresor9")).toContain("5 pas du puits");
    expect(resume("tresor9")).toContain("(2 ; 1)");
    expect(resume("tresor9")).toContain("(6 ; 4)");
    expect((6 - 2) ** 2 + (4 - 1) ** 2).toBe(5 ** 2);    // bonne cachette
    expect(resume("tresor9")).toContain("(6 ; 5)");
    expect((6 - 2) ** 2 + (5 - 1) ** 2).not.toBe(5 ** 2); // trop loin
    expect(resume("tresor10")).toContain("troisième étage");
  });
});

describe("les vingt-deux îles posées le 4 décembre 2026", () => {
  // Douze régions de plus, une par archipel de l'océan qui n'avait pas encore d'île sur la
  // carte. Les étapes « dès le primaire » se jouent ; les autres attendent leur chantier.
  const NOUVELLES = REGIONS.slice(3).map((region) => region.cle);
  const cles = LIGNES_DE_L_OCEAN.map((ligne) => ligne.cle);

  it("trente-sept îles, 400 étapes, chaque île porte le nom de sa ligne et sa région", () => {
    // Vingt-deux îles et 229 étapes le 4 décembre 2026 ; six îles et 62 étapes de plus le 6 (sans étape du primaire) ;
    // « La boîte noire » et ses neuf étapes le 11, avec cinq étapes de seconde au bout du robot, des dés, du sondage et du python.
    // Puis des12, de 4e, au bout des dés le 14 décembre 2026, et tri12, ciel12 et chaud14, trois étapes neuves du collège, le même jour.
    expect(LIGNES_DE_L_OCEAN).toHaveLength(39);   // 39 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 38 avec « Les charges » (19 décembre 2026)
    expect(LIGNES_DE_L_OCEAN.reduce((somme, ligne) => somme + ligne.episodes.length, 0)).toBe(419);   // 419 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 414 avec l'île des charges (trois étapes) et deux étapes de moins sur l'aimant (19 décembre 2026) ; 413 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 411 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 410 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 408 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 405 avec ciel13, pousser12 et rayon15, la physique de 5e ; 402 avec chaud15 ; puis balance10, balance11, sondage10 et robot13, de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie de seconde, le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
    for (const ligne of LIGNES_DE_L_OCEAN) {
      const ile = ILES.find((i) => i.cle === ligne.cle);
      expect(ile.nom, ligne.cle).toBe(ligne.nom);
      expect(NOUVELLES, ligne.cle).toContain(ile.region);
      expect(Object.keys(ile.stations).sort(), ligne.cle).toEqual(ligne.episodes.map((e) => e.id).sort());
      ligne.episodes.forEach((episode, i) => {
        expect(episode.id).toBe(ligne.cle + (i + 1));
        expect(episode.numero).toBe("Étape " + (i + 1));
      });
    }
    // Toutes les îles des régions nouvelles sont dans ces lignes, et aucune autre.
    expect(NOUVELLES.flatMap((region) => ilesDeLaRegion(region).map((ile) => ile.cle)).sort()).toEqual([...cles].sort());
  });

  it("dans une région, toutes les îles ont la même couleur, qui n'est pas l'orange des étapes ouvertes", () => {
    for (const region of NOUVELLES) {
      const couleurs = new Set(ilesDeLaRegion(region).map((ile) => ile.couleur));
      expect(couleurs.size, region).toBe(1);
      expect([...couleurs][0], region).not.toBe("#e8590c");
    }
  });

  it("la première étape à jouer d'une île est ouverte d'emblée ; une île sans rien à jouer est toute en vue", () => {
    const etats = etatsDuJeu([]);
    // « La boîte noire » n'en est plus : ses deux premières étapes du lycée se jouent depuis le 8 décembre 2026.
    // « La grande roue » non plus : roue1, du collège, se joue depuis le 14 décembre 2026 ; ni
    // « Le grand tableau », « La rouille et la pile » et « Le tambour », le même jour (tableau3,
    // rouille5, tambour1 et tambour6, pour le parcours de physique-chimie de la 4e).
    // Ni « La douzaine du chimiste » et « Les chaînes de carbone », toujours le 14 décembre 2026.
    // Ni « La pente », dont pente1 et pente2, du collège, se jouent depuis le 14 décembre 2026.
    const SANS_PRIMAIRE = ["serveur", "site", "donnees", "crm", "erp", "chemin", "ia"];
    for (const ligne of LIGNES_DE_L_OCEAN) {
      const aJouer = etapesJouables(ligne);
      if (SANS_PRIMAIRE.includes(ligne.cle)) {
        expect(aJouer, ligne.cle).toHaveLength(0);
        for (const episode of ligne.episodes) expect(etats[episode.id], episode.id).toBe("envue");
        continue;
      }
      expect(aJouer.length, ligne.cle).toBeGreaterThanOrEqual(1);
      expect(etats[aJouer[0].id], ligne.cle).toBe("ouvert");
      for (const episode of ligne.episodes) {
        if (episode.id !== aJouer[0].id) expect(etats[episode.id], episode.id).toBe("envue");
      }
    }
    // 106 étapes à jouer sur ces îles : les 106 cartes du primaire, moins les 43 des Nombres,
    // des Formes et de l'île de l'air, plus les 43 du collège qui ont leur fiche (dont les quatre
    // de « Le chaud et le froid » depuis le 9 décembre 2026, et les douze de L'étincelle et du
    // Rayon et les sept de la Matière depuis le 10, les cinq de « La balance » depuis le 11).
    // Et les deux du lycée de « La boîte noire », le 8 décembre 2026, puis les sept autres le soir même ;
    // puis trois de seconde sur ces îles : balance8, robot11 et robot12 ; puis, le 9 décembre, des11,
    // sondage9, python7 et python12 ; puis, le 14 décembre 2026, sondage6, sondage7 et roue1, et six du collège : python2 à python6 et robot8 ; puis des12, de 4e, le même jour ; puis tri12, ciel12 et chaud14, avec leur fiche ; puis rouille1 à rouille4, hors parcours.
    expect(LIGNES_DE_L_OCEAN.reduce((somme, ligne) => somme + etapesJouables(ligne).length, 0)).toBe(245);   // 245 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 240 avec chaud9, circuit11 et charges1, la fin de P5 et l'île des charges (19 décembre 2026) ; 237 avec escaliers9, boule5, balance9, des7 et des10, l'algèbre et les probabilités de première, jouables (P3, 19 décembre 2026 ; tresor8 et tresor9 sont sur la ligne des Formes) ; 232 avec douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, la chimie de première, jouables (P4b, 18 décembre 2026) ; 225 avec tableau11 et carbone2 à carbone5, la chimie de première, jouables (P4a, 18 décembre 2026) ; 220 avec roue2 à roue7, la trigonométrie de première, jouables (P2, 17 décembre 2026) ; 214 avec pente3 à pente6 et chute6, la dérivation de première, jouables (P1, 17 décembre 2026) ; 209 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 207 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 206 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 204 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 201 avec ciel13, pousser12 et rayon15, la physique de 5e ; ... ; puis robot6 et robot7 (14 décembre 2026), puis chaud15 la nuit même
  });

  it("chaque résumé pose une question, sans phrase interminable", () => {
    for (const ligne of LIGNES_DE_L_OCEAN) {
      for (const episode of ligne.episodes) {
        expect(typeof episode.resume, episode.id).toBe("string");
        expect(episode.resume, episode.id).toContain("?");
        expect(episode.resume.length, episode.id).toBeGreaterThan(80);
        expect(episode.resume.length, episode.id).toBeLessThan(260);
      }
    }
  });

  it("une étape à jouer a son pictogramme à elle, une étape en construction porte la barrière de chantier", () => {
    const dejaVus = new Set();
    for (const ligne of LIGNES_DE_L_OCEAN) {
      for (const episode of ligne.episodes) {
        const picto = PICTOS[episode.id];
        if (estEnConstruction(episode.id)) {
          expect(picto, episode.id).toBe(PICTO_A_VENIR);
        } else {
          expect(picto, episode.id).not.toBe(PICTO_A_VENIR);
          expect(dejaVus.has(picto), episode.id + " : dessin déjà pris par une autre étape").toBe(false);
          dejaVus.add(picto);
        }
      }
    }
  });

  it("en ouvrant une région nouvelle, on arrive sur une étape de sa première île", () => {
    expect(premiereEtapeDeLaRegion("inconnue")).toBe("balance1");
    expect(premiereEtapeDeLaRegion("matiere")).toBe("tri1");
    expect(premiereEtapeDeLaRegion("atelier")).toBe("python1");
  });
});

describe("les dispositions de chaque région", () => {
  for (const region of REGIONS) {
    const ilesDIci = ilesDeLaRegion(region.cle);
    const nombreDEtapes = ilesDIci.reduce((somme, ile) => somme + ile.episodes.length, 0);

    for (const nomDeLaDisposition of Object.keys(DISPOSITIONS[region.cle])) {
      const monde = placerLeMonde(nomDeLaDisposition, region.cle);
      const nom = region.cle + ", " + nomDeLaDisposition;

      it(nom + " : toutes les îles tiennent dans l'image", () => {
        for (const ile of ilesDIci) {
          const [gauche, haut, droite, bas] = monde.cadres[ile.cle];
          expect(gauche, ile.cle).toBeGreaterThanOrEqual(0);
          expect(haut, ile.cle).toBeGreaterThanOrEqual(0);
          expect(droite, ile.cle).toBeLessThanOrEqual(monde.largeur);
          expect(bas, ile.cle).toBeLessThanOrEqual(monde.hauteur);
        }
      });

      it(nom + " : deux îles ne se recouvrent pas", () => {
        // Les cadres peuvent se frôler (une île est un losange dans son cadre), mais pas
        // se recouvrir de plus de 60 points dans les deux sens à la fois.
        for (let i = 0; i < ilesDIci.length; i++) {
          for (let j = i + 1; j < ilesDIci.length; j++) {
            const a = monde.cadres[ilesDIci[i].cle];
            const b = monde.cadres[ilesDIci[j].cle];
            const enLargeur = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
            const enHauteur = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
            expect(enLargeur > 60 && enHauteur > 60, ilesDIci[i].cle + " et " + ilesDIci[j].cle).toBe(false);
          }
        }
      });

      it(nom + " : deux pictogrammes ne se chevauchent pas (au moins 40 points d'écart)", () => {
        const noms = Object.keys(monde.stations);
        for (let i = 0; i < noms.length; i++) {
          for (let j = i + 1; j < noms.length; j++) {
            const p = monde.stations[noms[i]];
            const q = monde.stations[noms[j]];
            expect(Math.hypot(p.x - q.x, p.y - q.y), noms[i] + " et " + noms[j]).toBeGreaterThanOrEqual(40);
          }
        }
      });

      it(nom + " : chaque pictogramme est entier dans l'image", () => {
        for (const [ep, p] of Object.entries(monde.stations)) {
          expect(p.x, ep).toBeGreaterThan(24);
          expect(p.x, ep).toBeLessThan(monde.largeur - 24);
          expect(p.y, ep).toBeGreaterThan(24);
        }
      });

      it(nom + " : le dessin contient un pictogramme par étape et pas de valeur manquante", () => {
        const dessin = dessinerLeMonde(monde, etatsDuJeu(["ep1", "m2"]), ["ep1", "m2"]);
        expect(dessin.startsWith("<svg")).toBe(true);
        expect(dessin.endsWith("</svg>")).toBe(true);
        expect(dessin).not.toContain("NaN");
        expect(dessin).not.toContain("undefined");
        // Une pastille par épisode : un cercle de rayon 15,5.
        expect(dessin.split('r="15.5"').length - 1).toBe(nombreDEtapes);
      });

      it(nom + " : la banderole d'une île ne couvre aucun pictogramme", () => {
        // La banderole : haute de 26 points, large selon le nom (8,6 points par lettre).
        for (const ile of ilesDIci) {
          if (!(ile.cle in monde.etiquettes)) continue;   // un îlot de brume : pas de banderole
          const [ex, ey] = monde.etiquettes[ile.cle];
          const demiLargeur = (ile.nom.length * 8.6 + 26) / 2;
          for (const [ep, p] of Object.entries(monde.stations)) {
            const touche = Math.abs(p.x - ex) < demiLargeur + 15.5 && Math.abs(p.y - ey) < 13 + 15.5;
            expect(touche, ile.cle + " sur " + ep).toBe(false);
          }
        }
      });

      // Ce qui suit ne vaut que pour la première région : elle seule a le nid du dragon,
      // le bouton des cartes, le bouton du Chimiodex et les étapes « ep1 », « ep4 ».
      if (region.cle !== "premieres") continue;

      it(nom + " : le nid a sa place sur l'île des parenthèses, à l'écart des pictogrammes", () => {
        const [gauche, haut, droite, bas] = monde.cadres.parentheses;
        expect(monde.nid.x).toBeGreaterThan(gauche);
        expect(monde.nid.x).toBeLessThan(droite);
        expect(monde.nid.y).toBeGreaterThan(haut);
        expect(monde.nid.y).toBeLessThan(bas);
        // Le dessin du nid est large de LARGEUR_DU_NID_SUR_LA_CARTE et à peine plus haut ; son
        // milieu est 18 points au-dessus de la case. Aucun pictogramme (un rond de 15,5 de
        // rayon) ne doit le toucher : on demande la demi-diagonale du dessin, plus ce rayon.
        const demiDiagonale = Math.hypot(LARGEUR_DU_NID_SUR_LA_CARTE / 2, (LARGEUR_DU_NID_SUR_LA_CARTE * 124) / 120 / 2);
        for (const [ep, p] of Object.entries(monde.stations)) {
          expect(Math.hypot(p.x - monde.nid.x, p.y - (monde.nid.y - 18)), ep).toBeGreaterThanOrEqual(demiDiagonale + 15.5);
        }
      });

      it(nom + " : le bouton des cartes est dans l'image, à l'écart des pictogrammes et des banderoles", () => {
        const [x, y] = monde.cartes;
        expect(x).toBeGreaterThan(70);
        expect(x).toBeLessThan(monde.largeur - 70);
        expect(y).toBeGreaterThan(20);
        expect(y).toBeLessThan(monde.hauteur - 20);
        for (const [ep, p] of Object.entries(monde.stations)) {
          expect(Math.abs(p.x - x) > 86 || Math.abs(p.y - y) > 36, ep).toBe(true);
        }
        // La banderole du nom de l'île : même hauteur ou non, les deux ne se touchent pas.
        const [ex, ey] = monde.etiquettes.parentheses;
        const demiBanderole = ("Les parenthèses".length * 8.6 + 26) / 2;
        expect(Math.abs(ex - x) >= demiBanderole + 66 || Math.abs(ey - y) >= 34).toBe(true);
        // Ni le bouton du Chimiodex.
        expect(Math.hypot(monde.chimiodex[0] - x, monde.chimiodex[1] - y)).toBeGreaterThan(200);
      });

      it(nom + " : le nid est dessiné au stade du dragon, un œuf si l'on ne dit rien", () => {
        const etats = etatsDuJeu([]);
        const aile = "M46 62 Q22 40 26 72";
        const oeuf = 'rx="24" ry="30"';
        const sansRien = dessinerLeMonde(monde, etats, []);
        expect(sansRien).toContain(oeuf);
        expect(sansRien).not.toContain(aile);
        expect(dessinerLeMonde(monde, etats, [], 0)).toBe(sansRien);
        const jeune = dessinerLeMonde(monde, etats, [], 3);
        expect(jeune).toContain(aile);
        expect(jeune).not.toContain(oeuf);
        expect(jeune).not.toContain("NaN");
        expect(jeune).not.toContain("undefined");
        // Le reste de la carte ne change pas : une pastille par épisode.
        expect(jeune.split('r="15.5"').length - 1).toBe(nombreDEtapes);
      });

      it(nom + " : le pion se tient sur le sentier, juste avant l'étape", () => {
        const pion = placeDuPion("ep4", monde);
        const etape = monde.stations.ep4;
        expect(Math.hypot(pion.x - etape.x, pion.y - 25 - etape.y)).toBeCloseTo(Math.hypot(24, 12), 5);
        // Pour la première étape d'une île, il se tient sur l'étape elle-même.
        const depart = placeDuPion("ep1", monde);
        expect(depart).toEqual({ x: monde.stations.ep1.x, y: monde.stations.ep1.y + 25 });
      });
    }
  }

  it("dans les Nombres et dans les Formes, le dessin n'a ni nid ni œuf de dragon", () => {
    for (const region of ["nombres", "formes"]) {
      const dessin = dessinerLeMonde(placerLeMonde("portrait", region), etatsDuJeu([]), [], 3);
      expect(dessin, region).not.toContain("M46 62 Q22 40 26 72");
      expect(dessin, region).not.toContain('rx="24" ry="30"');
    }
  });
});

describe("accroche", () => {
  it("garde les premières phrases tant qu'elles tiennent", () => {
    expect(accroche("Une. Deux. Trois.", 10)).toBe("Une. Deux.");
    expect(accroche("Une. Deux. Trois.", 100)).toBe("Une. Deux. Trois.");
  });

  it("garde toujours la première phrase, même trop longue", () => {
    expect(accroche("Une phrase vraiment longue. Courte.", 5)).toBe("Une phrase vraiment longue.");
  });

  it("coupe aussi après un point d'interrogation", () => {
    expect(accroche("Pourquoi ? Parce que. Voilà tout.", 22)).toBe("Pourquoi ? Parce que.");
  });
});

describe("arcEntre", () => {
  it("part du premier point et arrive au second", () => {
    const trace = arcEntre({ x: 10, y: 20 }, { x: 110, y: 20 });
    expect(trace.startsWith("M10 20Q")).toBe(true);
    expect(trace.endsWith(" 110 20")).toBe(true);
  });
});
