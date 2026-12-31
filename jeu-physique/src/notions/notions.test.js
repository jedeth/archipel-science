/*
  LES ESSAIS DE LA CARTE DES NOTIONS
  ==================================
  Ce que ces essais garantissent :
    - la carte n'a aucun défaut (controler() rend une liste vide) ;
    - toutes les étapes dessinées sur la carte du jeu déclarent leurs notions, et rien
      d'autre : pas d'étape fantôme dans etapes.js ;
    - les fonctions de lecture font ce qu'elles disent, sur des exemples qu'on peut relire ;
    - les talons (talons.js, 11/12/2026) entrent dans la carte, marqués, et aucune étape de la
      carte du jeu ne les touche ; le contrôle voit un talon qu'une étape toucherait ;
    - les 27 niveaux changés par les audits (11/12/2026) ;
    - les avertissements : la liste EXACTE des inversions de niveau connues.
*/
import { describe, it, expect } from "vitest";
import { LIGNES } from "../carte/episodes.js";
import { etapesDeLEbauche } from "../../outils/ocean/fabriquer.mjs";
import { ETAPES } from "./etapes.js";
import { ETAPES_EN_BRUME } from "./etapes-en-brume.js";
import { PONTS } from "./ponts.js";
import { TALONS_MATHS, TALONS_PHYSIQUE, TALONS_CHIMIE } from "./talons.js";
import { DOMAINES } from "./vocabulaire.js";
import {
  LISTE, NOTIONS, notion, notionsDeLEtape, etapesDeLaNotion, voisinesDeLEtape, avantTout,
  pontsDeLaNotion, controler, avertir,
} from "./notions.js";

const etapesDuJeu = LIGNES.flatMap((l) => l.episodes.map((e) => e.id));

describe("la carte des notions", () => {
  it("n'a aucun défaut", () => {
    expect(controler()).toEqual([]);
  });

  it("compte au moins 700 notions, dans quatre disciplines", () => {
    expect(LISTE.length).toBeGreaterThanOrEqual(700);
    expect(new Set(LISTE.map((n) => n.discipline))).toEqual(new Set(["maths", "physique", "chimie", "info"]));
  });

  it("déclare les notions de chaque étape dessinée sur la carte du jeu, et d'aucune autre", () => {
    const manquantes = etapesDuJeu.filter((e) => !ETAPES[e]);
    const fantomes = Object.keys(ETAPES).filter((e) => !etapesDuJeu.includes(e));
    expect(manquantes).toEqual([]);
    expect(fantomes).toEqual([]);
    expect(etapesDuJeu.length).toBe(588);   // 588 avec « Le courant qui tourne », la première île de l'océan des notions appliquées (22 décembre 2026) ; 583 avec l'île des charges et deux étapes de moins sur l'aimant (19 décembre 2026) ; 582 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 580 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 579 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 577 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 574 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 570 avec ciel13, pousser12 et rayon15, la physique de 5e ; 567 avec compas14 à compas16 ; 564 avec chaud15 (14 décembre 2026, la nuit) ; 374 le 4 décembre 2026, treize îles de plus le 6, les 21 étapes de la seconde en maths le 11, les 12 de la physique-chimie le 12, puis trois de 4e en maths le 14 (geants9, des12, compas13), puis tri12, ciel12 et chaud14 le même jour, puis les six de « La maquette » le même jour, puis les six étapes neuves des talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie de seconde, le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
  });

  it("déclare les notions de chaque étape de l'ébauche encore dans la brume, et d'aucune autre", () => {
    const brume = Object.keys(etapesDeLEbauche()).filter((e) => !etapesDuJeu.includes(e));
    expect(brume.length).toBe(304);   // 304 avec les trois îles du Courant en préparation, fer, interrupteur et plombs (22 décembre 2026)
    expect(brume.filter((e) => !ETAPES_EN_BRUME[e])).toEqual([]);
    expect(Object.keys(ETAPES_EN_BRUME).filter((e) => !brume.includes(e))).toEqual([]);
  });

  it("a au moins soixante ponts, tous entre deux disciplines ou deux domaines", () => {
    expect(PONTS.length).toBeGreaterThanOrEqual(60);
    for (const [a, b] of PONTS) {
      const na = NOTIONS[a], nb = NOTIONS[b];
      expect(na.discipline !== nb.discipline || na.domaine !== nb.domaine).toBe(true);
    }
  });
});

describe("lire la carte", () => {
  it("retrouve une notion par sa clé, avec son anneau", () => {
    expect(notion("fraction-part")).toMatchObject({ nom: expect.stringContaining("part"), discipline: "maths", cycle: "C3", anneau: 1 });
    expect(notion("gradient").anneau).toBe(3);
    expect(notion("inconnue")).toBeUndefined();
  });

  it("donne les notions d'une étape, et les étapes d'une notion", () => {
    expect(notionsDeLEtape("parts1").map((n) => n.cle)).toEqual(["partage-egal", "fraction-part"]);
    expect(notionsDeLEtape("inconnue")).toEqual([]);
    expect(etapesDeLaNotion("equilibrer-une-equation")).toContain("x8");
    expect(etapesDeLaNotion("equilibrer-une-equation")).toContain("x18");
    // La mole a son étape sur la carte depuis le 6 décembre 2026 (« La douzaine du chimiste » est sortie de la brume) ;
    // l'intégrale, elle, n'a d'étape que sur « La pente », arrivée le même jour.
    expect(etapesDeLaNotion("mole")).toEqual(["douzaine2"]);
    expect(etapesDeLaNotion("mole", { brume: true })).toEqual(["douzaine2"]);
    // Une notion encore dans la brume : le gradient, sur « La carte en relief ».
    expect(etapesDeLaNotion("gradient")).toEqual([]);
    expect(etapesDeLaNotion("gradient", { brume: true })).toContain("relief3");
  });

  it("déduit les voisines d'une étape de la carte, avec la raison de chaque lien", () => {
    // ep1 (la loi de Hooke) et recette1 touchent toutes deux la proportionnalité.
    const deEp1 = voisinesDeLEtape("ep1");
    expect(deEp1.find((v) => v.etape === "recette1").liens).toContainEqual({ type: "meme", notion: "proportionnalite", autre: "proportionnalite" });
    // x8, x12 et x15 (trois combustions du Chimiodex) partagent deux notions : elles passent devant.
    const premiere = voisinesDeLEtape("x8")[0];
    expect(premiere.etape).toBe("x12");
    expect(premiere.liens.filter((l) => l.type === "meme").map((l) => l.notion)).toEqual(["combustion-equation", "equilibrer-une-equation"]);
    // air1 n'a sa notion qu'à elle, mais air2 et air7 s'appuient dessus : ce sont des suites.
    const deAir1 = voisinesDeLEtape("air1");
    expect(deAir1.find((v) => v.etape === "air2").liens).toEqual([{ type: "apres", notion: "pression-de-l-air", autre: "pression-ecrase" }]);
    expect(deAir1.map((v) => v.etape)).toContain("air7");
    // Et dans l'autre sens, air2 voit air1 comme ce qui la prépare.
    expect(voisinesDeLEtape("air2").find((v) => v.etape === "air1").liens[0].type).toBe("avant");
    // Un pont relie la demi-vie des noyaux (coeur2) au condensateur qui se vide (circuit10).
    expect(voisinesDeLEtape("coeur2").find((v) => v.etape === "circuit10").liens[0].type).toBe("pont");
    expect(voisinesDeLEtape("inconnue")).toEqual([]);
  });

  it("remonte tous les « avant » d'une notion, sans doublon", () => {
    const avant = avantTout("division-fractions");
    expect(avant[0]).toBe("multiplication-fractions");
    expect(avant).toContain("partage-egal");
    expect(new Set(avant).size).toBe(avant.length);
    expect(avantTout("entiers")).toEqual([]);
  });

  it("donne les ponts d'une notion, avec l'autre rive et la phrase", () => {
    const ponts = pontsDeLaNotion("loi-de-hooke");
    expect(ponts.map((p) => p.autre)).toContain("proportionnalite");
    expect(ponts[0].phrase.length).toBeGreaterThan(20);
  });
});

describe("les talons", () => {
  // Les six notions du fil de la mesure, rangées dans le domaine « mesure » (décision du 11/12) ; deux ont reçu leur étape
  // le 14/12 (chute12, circuit14), les quatre autres restent des talons.
  const MESURE = ["variabilite-mesure", "incertitude-type", "incertitude-composee", "comparer-a-la-reference", "capteur-etalonnage", "monte-carlo-incertitudes"];
  const MESURE_JOUEE = ["variabilite-mesure", "capteur-etalonnage"];

  it("277 talons : 56 en maths, 153 en physique, 68 en chimie, tous marqués, et eux seuls", () => {
    // 157 talons et 790 autres notions le 11 décembre 2026 ; le 14, trois notions de 4e en maths
    // (prefixes-unites, evenement-contraire, cas-egalite-triangles) ; puis tests-chimiques a reçu son étape
    // (tri12) et n'est plus un talon, et deux notions de 4e sont arrivées avec la leur (annee-lumiere,
    // formes-conversions-energie). Puis six notions de l'espace avec l'île « La maquette » (patron-cube-pave,
    // perspective-cavaliere, reperage-pave, patron-pyramide-cone, sections-planes, vues-d-un-solide).
    // Le même jour encore, six talons de maths de seconde ont reçu leur étape (balance10, balance11, geants10,
    // sondage10, robot13, tresor13) : 50 talons de maths, 150 en tout. Puis quatre talons de physique-chimie de seconde
    // (chute12, circuit14, tri13, carbone12) : 60 en physique, 36 en chimie, 146 en tout.
    // Le 16 décembre 2026, les deux audits du 15 (métiers : 44 ; sciences appliquées : 90, moins effet-de-serre
    // qui existait déjà) ajoutent 133 talons : 6 en maths, 94 en physique, 33 en chimie ; 278 en tout.
    // Le 24 décembre 2026, le catalogue de la V3 et de la V4 (claude.ai, à la demande de Jérôme) ajoute 419 talons : 151 en maths,
    // 179 en physique, 89 en chimie (V3-CATALOGUE-DES-NOTIONS.md, V4-OCEAN-DES-NOTIONS.md) ; 691 en tout.
    expect([TALONS_MATHS.length, TALONS_PHYSIQUE.length, TALONS_CHIMIE.length]).toEqual([205, 332, 157]);   // 332 : les trois organes du frigo (evaporateur, compresseur-et-condenseur, detendeur), demandés par Jérôme le 31 décembre 2026 ;   // cinq talons des métiers ont reçu leur étape sur « Le courant qui tourne », le 22 décembre 2026 ; loi-de-coulomb a reçu son étape, charges2, le 19 décembre 2026
    expect(LISTE.filter((n) => n.talon === true)).toHaveLength(694);   // 694 avec les trois organes du frigo (31 décembre 2026) ;   // 691 avec le catalogue de la V3 et de la V4 (24 décembre 2026) ;   // 272 depuis « Le courant qui tourne » (22 décembre 2026) ; 277 depuis que loi-de-coulomb a son étape (charges2, 19 décembre 2026)
    expect(LISTE.filter((n) => n.talon === false)).toHaveLength(835);   // 835 avec les cinq notions du Courant qui tourne, qui ne sont plus des talons (22 décembre 2026) ; 830 avec loi-de-coulomb, qui n'est plus un talon (19 décembre 2026) ; 829 avec histogramme et ions-h-ho (15 décembre 2026) ; 827 avec identite (15 décembre 2026) ; 826 avec ressources-energie et signaux-information (15 décembre 2026) ; 824 avec rotation-revolution, proprietes-des-materiaux et pictogrammes-de-danger (15 décembre 2026) ; 821 avec fraction-quotient (15 décembre 2026) ; 820 avec eclipses, actions-contact-distance et sources-objets-diffusants ; 817 avec les trois de la géométrie de 5e ; 813 avec corps-pur-melange, qui n'est plus un talon (14 décembre 2026) ; 814 avec effet-de-serre, notion neuve la nuit même ; 817 avec parallelogramme, angles-paralleles et hauteurs-triangle
    expect(notion("tests-chimiques")).toMatchObject({ talon: false, discipline: "chimie", cycle: "C4" });
    expect(notion("incertitude-type")).toMatchObject({ talon: true, discipline: "physique", cycle: "1re", sorte: "objet" });
    expect(notion("isoler-une-variable")).toMatchObject({ talon: false, discipline: "maths", cycle: "2de", sorte: "operation" });   // un talon jusqu'au 14 décembre 2026 (balance10)
    expect(notion("esters-amides-peptides")).toMatchObject({ talon: true, discipline: "chimie", cycle: "U2" });
    expect(notion("loi-de-hooke").talon).toBe(false);
    expect(notion("schema-de-lewis")).toMatchObject({ talon: false, discipline: "chimie", cycle: "2de" });   // un talon jusqu'au 14 décembre 2026 (carbone12)
    expect(notion("dilution")).toMatchObject({ talon: false, discipline: "chimie", cycle: "2de" });   // de même (tri13)
  });

  it("aucune étape de la carte du jeu ne touche un talon", () => {
    const touches = Object.entries(ETAPES).filter(([, notions]) => notions.some((c) => NOTIONS[c]?.talon));
    expect(touches).toEqual([]);
  });

  it("le domaine « mesure » de la physique porte les six notions de la mesure du lycée, et les sept instruments des métiers depuis le 16 décembre 2026", () => {
    expect(DOMAINES.physique.mesure).toMatch(/incertitude/);
    const METIERS = ["capteurs-industriels", "pont-de-wheatstone-jauge", "thermocouple-sonde-platine", "mesure-de-pression-niveau", "debitmetres", "thermographie-infrarouge", "controles-non-destructifs"];
    // Le catalogue de la V3 et de la V4 (24 décembre 2026) y ajoute six talons : trois des voies technologique et professionnelle, trois de la licence.
    const CATALOGUE = ["systeme-international", "justesse-et-fidelite", "metrologie-dimensionnelle", "propagation-des-incertitudes", "analyse-dimensionnelle", "ajustement-d-un-modele"];
    expect(LISTE.filter((n) => n.domaine === "mesure").map((n) => n.cle).sort()).toEqual([...MESURE, ...METIERS, ...CATALOGUE].sort());
    for (const cle of CATALOGUE) expect(notion(cle)).toMatchObject({ discipline: "physique", talon: true });
    for (const cle of METIERS) expect(notion(cle)).toMatchObject({ discipline: "physique", talon: true });
    expect(DOMAINES.physique.materiaux).toMatch(/contrainte/);
    expect(DOMAINES.chimie.procedes).toMatch(/unitaires/);
    expect(notion("reacteurs-continus")).toMatchObject({ domaine: "procedes", talon: true });
    // Les quatre déplacements du 16 décembre 2026 (décision de Jérôme du 15) : manipulés en BTS, donc U1.
    for (const cle of ["viscosite", "echantillonnage", "quantification", "amplificateur"]) expect(notion(cle).cycle).toBe("U1");
    for (const cle of MESURE) expect(notion(cle)).toMatchObject({ discipline: "physique", talon: !MESURE_JOUEE.includes(cle) });
  });

  it("le contrôle voit un talon qu'une étape de la carte toucherait", () => {
    // Une étape factice, le temps de l'essai : le talon devrait alors quitter talons.js.
    try {
      ETAPES["etape-factice"] = ["incertitude-type"];
      expect(controler()).toContain("incertitude-type : talon touché par l'étape etape-factice de la carte : déplacer sa ligne de talons.js dans physique.js");
    } finally {
      delete ETAPES["etape-factice"];
    }
    expect(controler()).toEqual([]);
  });

  it("une étape encore dans la brume peut toucher un talon : elle n'est pas jouable", () => {
    try {
      ETAPES_EN_BRUME["etape-factice-brume"] = ["incertitude-type"];
      expect(controler()).toEqual([]);
    } finally {
      delete ETAPES_EN_BRUME["etape-factice-brume"];
    }
  });
});

describe("les niveaux changés par les audits (11/12/2026)", () => {
  // Les déplacements proposés par les trois audits et acceptés par Jérôme : seul le cycle
  // change, jamais la clé. 3 en maths du lycée, 8 en physique-chimie du lycée, 16 en prépa.
  const DEPLACEMENTS = {
    "somme-suite-geometrique": "1re", "integration-numerique": "Tle", regression: "Tle",
    "savon-amphiphile": "1re", rendement: "1re", "distillation-fractionnee": "1re",
    "geometrie-des-molecules": "1re", "loi-de-vitesse": "Tle", "mecanisme-reactionnel": "Tle",
    "conservation-du-debit": "Tle", bernoulli: "Tle",
    permutations: "U1", "espace-euclidien": "U1", series: "U1", "convergence-absolue": "U1",
    "theoreme-spectral-svd": "U2", "diagramme-de-phases": "U1", "facteur-de-boltzmann": "U1",
    "entropie-statistique": "U1", "loi-de-faraday": "U1", laser: "U2", "corps-noir": "U2",
    "eliminations-additions": "U1", "carbonyle-organomagnesiens": "U1",
    "strategie-de-synthese": "U1", "orbitales-frontieres": "U2", "courbes-courant-potentiel": "U2",
  };

  it("les 27 notions déplacées ont leur nouveau cycle", () => {
    expect(Object.keys(DEPLACEMENTS)).toHaveLength(27);
    const ecarts = Object.entries(DEPLACEMENTS).filter(([cle, cycle]) => notion(cle)?.cycle !== cycle);
    expect(ecarts).toEqual([]);
  });

  it("les niveaux d'énergie restent en terminale, avec le photon qu'ils supposent", () => {
    // L'audit proposait la première ; Jérôme a gardé la terminale (le photon y est).
    expect(notion("niveaux-d-energie").cycle).toBe("Tle");
    expect(notion("niveaux-d-energie").avant).toContain("photon");
    expect(notion("photon").cycle).toBe("Tle");
  });
});

describe("les avertissements : les inversions de niveau", () => {
  /*
    Une inversion : une notion qui suppose (« avant ») une notion d'un cycle plus avancé
    qu'elle. Ce n'est pas un défaut (le jeu fait jouer tôt des notions tardives, et c'est
    voulu), mais l'idée « le niveau, c'est l'endroit où l'on coupe » les rend gênantes.
    Décision de Jérôme du 11/12/2026 : on ne change pas la carte maintenant ; on les corrige
    en phase 3 du chantier de cartographie (les liens), chacune avec lui.

    Cette liste est EXACTE, dans l'ordre de la carte. Si l'essai échoue :
      - une ligne en plus dans avertir() : une inversion NOUVELLE vient d'entrer. La corriger,
        ou, si Jérôme la garde, l'ajouter ici ;
      - une ligne en moins : une inversion a été corrigée. La rayer d'ici.
  */
  const INVERSIONS_CONNUES = [
    "somme-1-a-n (C4) suppose suite-arithmetique (1re)",
    "dichotomie-numerique (2de) suppose continuite-tvi (Tle)",
    "force-vecteur (C4) suppose somme-vecteurs (2de)",
    "son-milieu (C3) suppose onde-propagation (2de)",
    "systeme-solaire-echelle (C3) suppose ordres-de-grandeur (C4)",
    "masse-volumique (C3) suppose grandeur-quotient (C4)",
    "temperature (C2) suppose nombres-negatifs (C3)",
    "effet-joule (C4) suppose travail-chaleur (1re)",
    "theoreme-de-gauss (U1) suppose green-stokes (U3)",
    "theoreme-d-ampere (U1) suppose integrale-curviligne (U2)",
    "lumiere-sort-des-equations (U2) suppose edp (U3)",
    "equation-de-schrodinger (U2) suppose edp (U3)",
    "heisenberg (U2) suppose transformee-fourier (U3)",
    "analyse-spectrale (U2) suppose transformee-fourier (U3)",
    "test-de-flamme (C4) suppose spectres-de-raies (2de)",
    "orbitales-atomiques (U1) suppose fonction-d-onde (U2)",
    "volume-molaire (1re) suppose thermique-gaz-parfait (Tle)",
    "precipitation (U1) suppose constante-d-equilibre (U2)",
    "complexes (U1) suppose constante-d-equilibre (U2)",
    "aromaticite (U2) suppose mesomerie-huckel (U3)",
    "energie-de-liaison (Tle) suppose energie-relativiste (U2)",
    "fission (2de) suppose energie-de-liaison (Tle)",
    "fusion (2de) suppose energie-de-liaison (Tle)",
    "rmn (U1) suppose spin (U3)",
    "empilements-compacts (U1) suppose reseau-cristallin (U2)",
    "diviser-pour-regner (1re) suppose recursivite (Tle)",
    "du-transistor-a-la-puce (Tle) suppose transistor (U3)",
    "ligne-de-commande (2de) suppose systeme-d-exploitation (1re)",
    "routage (C4) suppose graphes (Tle)",
    "http (C4) suppose client-serveur-ports (2de)",
    "plus-proche-voisin (C4) suppose milieu-distance-repere (2de)",
    "capteur-ultrasons (C4) suppose vitesse-du-son (Tle)",
    "indicateurs (1re) suppose agregats (Tle)",
  ];

  it("avertir() rend exactement les 33 inversions connues, dans l'ordre de la carte", () => {
    expect(avertir()).toEqual(INVERSIONS_CONNUES);
  });

  it("une inversion n'est pas un défaut : le contrôle reste vide", () => {
    expect(avertir().length).toBeGreaterThan(0);
    expect(controler()).toEqual([]);
  });

  it("voit aussitôt une inversion nouvelle, talons compris", () => {
    // Le temps de l'essai, un talon de seconde suppose les primitives (terminale).
    const avant = notion("isoler-une-variable").avant;
    try {
      avant.push("primitives");
      expect(avertir()).toContain("isoler-une-variable (2de) suppose primitives (Tle)");
      expect(avertir()).toHaveLength(34);
    } finally {
      avant.pop();
    }
    expect(avertir()).toEqual(INVERSIONS_CONNUES);
  });

  it("un talon plus avancé, pris comme préalable, fait aussi une inversion", () => {
    // Le temps de l'essai, la température (C2) suppose l'incertitude-type (talon de première).
    const avant = notion("temperature").avant;
    try {
      avant.push("incertitude-type");
      expect(avertir()).toContain("temperature (C2) suppose incertitude-type (1re)");
    } finally {
      avant.pop();
    }
    expect(avertir()).toEqual(INVERSIONS_CONNUES);
  });

  it("une notion qui suppose une notion du même cycle n'est pas une inversion", () => {
    // Les niveaux d'énergie (Tle) supposent le photon (Tle) : rien à signaler.
    expect(avertir().filter((l) => l.startsWith("niveaux-d-energie "))).toEqual([]);
  });
});
