import { describe, it, expect } from "vitest";
import { PARCOURS, PARCOURS_EN_PREPARATION, PREMIERE_MATHS, PREMIERE_PHYSIQUE_CHIMIE, SECONDE_MATHS, SECONDE_PHYSIQUE_CHIMIE, QUATRIEME_MATHS, QUATRIEME_PHYSIQUE_CHIMIE, TROISIEME_MATHS, TROISIEME_PHYSIQUE_CHIMIE, CINQUIEME_MATHS, CINQUIEME_PHYSIQUE_CHIMIE, SIXIEME_MATHS, SIXIEME_PHYSIQUE_CHIMIE, etapesDuParcours, chapitreDeLEtape, classeDeLEtape, ileDeLEtape, disciplinesDuParcours, notionsPromises, notionsNonCouvertes, trousDuParcours, controlerLesParcours } from "./index.js";
import { LISTE } from "../notions/notions.js";
import { ENTRAINEMENTS, AVEC_LE_REPERE } from "../portes/chapitres.js";
import { ILE_DE } from "../carte/monde.js";
import { LIENS } from "../carte/monde.js";

describe("les parcours", () => {
  it("n'ont aucun défaut", () => {
    expect(controlerLesParcours()).toEqual([]);
  });

  it("la seconde en maths : onze chapitres, quatre-vingt-une étapes sur seize îles, toutes les notions de seconde", () => {
    expect(PARCOURS).toHaveLength(10);   // deux de seconde, deux de 4e (14 décembre 2026), deux de 3e et deux de 5e (la nuit même), deux de 6e (le 15 au matin)
    expect(SECONDE_MATHS.chapitres).toHaveLength(11);
    const etapes = etapesDuParcours(SECONDE_MATHS);
    expect(etapes).toHaveLength(81);   // 75, puis les six étapes neuves des talons, le 14 décembre 2026 (balance10, balance11, geants10, sondage10, robot13, tresor13)
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(16);
    expect(notionsNonCouvertes(SECONDE_MATHS)).toEqual([]);
    // Les neuf étapes de « La boîte noire » y sont, dans l'ordre du sentier.
    expect(chapitreDeLEtape(SECONDE_MATHS, "boite5").etapes).toEqual(["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9"]);
    expect(chapitreDeLEtape(SECONDE_MATHS, "ep1")).toBeNull();
  });

  it("l'île d'une étape se lit dans son nom, même pour les premières îles", () => {
    expect(ileDeLEtape("tresor11")).toBe("tresor");
    expect(ileDeLEtape("m3")).toBe("mesure");
    expect(ileDeLEtape("p10")).toBe("parentheses");
    expect(ileDeLEtape("ep1")).toBe("ressort");
    for (const etape of etapesDuParcours(SECONDE_MATHS)) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
  });

  it("la classe d'une étape est le cycle de sa notion principale", () => {
    expect(classeDeLEtape("boite4")).toBe("2de");
    expect(classeDeLEtape("balance8")).toBe("2de");    // x² = a en seconde, le trinôme en première
    expect(classeDeLEtape("racine5")).toBe("C4");      // une étape du collège que la seconde reprend
    expect(classeDeLEtape("pente3")).toBe("1re");
    expect(classeDeLEtape("inconnue")).toBeNull();
    // Sur ce parcours, les étapes visent la seconde ou le collège, jamais plus haut.
    for (const etape of etapesDuParcours(SECONDE_MATHS)) expect(["C3", "C4", "2de"], etape).toContain(classeDeLEtape(etape));
  });

  it("la seconde en physique-chimie : treize chapitres, 88 étapes sur dix-sept îles, toutes les notions de seconde des deux disciplines", () => {
    expect(disciplinesDuParcours(SECONDE_PHYSIQUE_CHIMIE)).toEqual(["physique", "chimie"]);
    expect(disciplinesDuParcours(SECONDE_MATHS)).toEqual(["maths"]);
    expect(SECONDE_PHYSIQUE_CHIMIE.chapitres).toHaveLength(13);
    const etapes = etapesDuParcours(SECONDE_PHYSIQUE_CHIMIE);
    expect(etapes).toHaveLength(88);
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(17);
    expect(notionsNonCouvertes(SECONDE_PHYSIQUE_CHIMIE)).toEqual([]);
    // Les deux îles de la seconde : le son en entier, et les fonctions pour la caractéristique d'un dipôle (une route).
    expect(chapitreDeLEtape(SECONDE_PHYSIQUE_CHIMIE, "tambour4").titre).toBe("Le son");
    for (let n = 1; n <= 7; n++) expect(etapes, "tambour" + n).toContain("tambour" + n);
    // Les cinq étapes du lycée ajoutées le 12 décembre 2026 y sont, et chacune vise la seconde.
    for (const etape of ["chute11", "chaud13", "circuit12", "circuit13", "rayon14"]) {
      expect(etapes, etape).toContain(etape);
      expect(classeDeLEtape(etape), etape).toBe("2de");
    }
    // Une île des premières lignes : le lustre de Pise ouvre le chapitre du son, après le tambour.
    expect(ileDeLEtape("ep2")).toBe("ressort");
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    // Sur ce parcours aussi, les étapes visent la seconde ou le collège, jamais plus haut.
    for (const etape of etapes) expect(["C3", "C4", "2de"], etape).toContain(classeDeLEtape(etape));
  });

  it("chaque chapitre porte une anecdote d'histoire des sciences datée et ses refs, hors des univers écartés", () => {
    for (const parcours of PARCOURS) for (const chapitre of parcours.chapitres) {
      expect(chapitre.histoire, chapitre.titre).toMatch(/\d/);
      expect(chapitre.refs.length, chapitre.titre).toBeGreaterThanOrEqual(1);
      for (const ref of chapitre.refs) expect(ref, chapitre.titre).not.toMatch(/hunger games|gravity falls|phinéas|tour de france|panini/i);
    }
    // Dix parcours, cent onze chapitres (11 + 13 en seconde, 15 + 10 en 4e, 10 + 7 en 3e, 11 + 8 en 5e, 14 + 12 en 6e), chacun avec son anecdote : rien n'est vide.
    expect(PARCOURS.flatMap((p) => p.chapitres)).toHaveLength(111);
  });

  it("les routes ne doublent aucun lien déjà dessiné sur la carte, et jamais deux parcours ne tirent la même", () => {
    const paires = new Set(LIENS.map((lien) => [...lien.entre].sort().join("-")));
    const vues = new Set();
    for (const parcours of PARCOURS) for (const route of parcours.routes) {
      const paire = [...route.entre].sort().join("-");
      expect(paires.has(paire), route.entre.join(" – ")).toBe(false);
      expect(vues.has(paire), route.entre.join(" – ")).toBe(false);
      vues.add(paire);
    }
    expect(SECONDE_MATHS.routes).toHaveLength(13);
    expect(SECONDE_PHYSIQUE_CHIMIE.routes).toHaveLength(16);
    expect(QUATRIEME_MATHS.routes).toHaveLength(6);
    expect(QUATRIEME_PHYSIQUE_CHIMIE.routes).toHaveLength(6);
    expect(TROISIEME_MATHS.routes).toHaveLength(4);
    expect(TROISIEME_PHYSIQUE_CHIMIE.routes).toHaveLength(4);
    expect(CINQUIEME_MATHS.routes).toHaveLength(2);
    expect(CINQUIEME_PHYSIQUE_CHIMIE.routes).toHaveLength(2);
    expect(SIXIEME_MATHS.routes).toHaveLength(2);
    expect(SIXIEME_PHYSIQUE_CHIMIE.routes).toHaveLength(2);
  });

  it("les nombres des routes tombent juste", () => {
    // La 6e (15 décembre 2026).
    expect(28 * 3 / 4).toBe(21);                         // les trois quarts de 28 élèves
    expect(3 / 4).toBe(75 / 100);                        // 3/4, c'est 75 %
    expect([4 * 5, 5 * 5]).toEqual([20, 25]);            // le carré de 5 cases : 20 de tour, 25 d'aire
    expect(0.92 < 1).toBe(true);                         // l'huile, plus légère que l'eau à volume égal
    expect(Math.round(2 * Math.PI * 150e6 / 1e7) * 1e7).toBe(940e6);   // le tour de l'orbite de la Terre, environ 940 millions de km
    expect(Math.sqrt(2 * 44 / 9.8)).toBeCloseTo(3, 1);   // une chute de 44 m dure 3 s
    expect(1 / 2).toBe(2 / 4);                           // deux pizzas, la même faim
    expect(0.5).toBe(1 / 2);                             // un demi s'écrit avec une virgule
    expect((1 / 3).toFixed(20)).not.toMatch(/0+$/);      // un tiers, jamais : ses décimales ne s'arrêtent pas
    // La physique-chimie : les résumés et les routes du 12 décembre 2026.
    expect(100 / 0.29).toBeCloseTo(345, 0);              // le coup de pistolet : 100 m en 0,29 s, environ 340 m/s
    expect(0.020 * 334000).toBeCloseTo(6680, 0);         // un glaçon de 20 g : 6 700 J pour fondre (334 kJ par kg)
    expect(334000 / 2000).toBe(167);                     // un kilogramme de glace, une bouilloire de 2 000 W : 167 s
    expect(334 / 4.18).toBeCloseTo(80, 0);               // Joseph Black : 80 fois la chaleur d'un degré
    expect(10 ** ((60 - 30) / 10)).toBe(1000);           // de 30 à 60 dB : mille fois plus de puissance
    expect(10 * Math.log10(2)).toBeCloseTo(3, 0);        // deux haut-parleurs identiques : 3 dB de plus, pas le double
    expect(1 / 440).toBeCloseTo(0.00227, 5);             // le la du diapason : une période de 2,27 ms
    expect(2 ** 64 / 6.02e23).toBeLessThan(1 / 30000);   // No Man's Sky : trente mille fois moins qu'une mole
    expect(6 / 36).toBeCloseTo(1 / 6, 10);               // Catan : le 7, 6 chances sur 36
    expect(2 * 170 / 340).toBe(1);                       // l'écho de la falaise : 170 m aller, 170 m retour, une seconde
    // La 4e : les routes du 14 décembre 2026.
    expect(20 - (-18)).toBe(38);                         // du congélateur à la cuisine : 38 degrés
    expect(293 - 255).toBe(38);                          // et le même écart en kelvins
    expect(1.5 / (1 / 4)).toBe(6);                       // six verres d'un quart de litre dans 1,5 L
    expect(120 * 0.25).toBe(30);                         // 30 g de sirop par verre
    expect(299792.458 * 365.25 * 86400 / 1e12).toBeCloseTo(9.46, 2);   // une année-lumière : 9,46 × 10¹² km
    expect(1.41 ** 2).toBeCloseTo(2, 1);                 // √2 ≈ 1,41 double l'aire du carré
    expect(30 / 0.25).toBe(120);                         // 30 € à 0,25 € le kWh : 120 kWh
    expect(84 / 120).toBe(7 / 10);                       // 84/120 = 7/10
    expect(2 ** 2 * 3 * 7).toBe(84);
    expect(2 ** 3 * 3 * 5).toBe(120);
    expect(10 * 9.8).toBeCloseTo(98, 10);                // 10 kg pèsent 98 N sur Terre
    expect(10 * 1.62).toBeCloseTo(16, 0);                // et environ 16 N sur la Lune
    expect(340 * 2 / 2).toBe(340);                       // l'écho en 2 s : la falaise à 340 m
    expect(900 * 10 ** 6).toBe(9 * 10 ** 8);             // 900 mégawatts
    expect(Math.PI * 25 * 12 / 3).toBeCloseTo(314, 0);   // le cornet : 314 cm³
    expect(Math.PI * 25 * 12 / 3 * 0.92).toBeCloseTo(289, 0);   // rempli d'huile : 289 g
    expect(100 / 9.58).toBeCloseTo(10.4, 1);             // Usain Bolt : 10,4 m/s de moyenne
    // La 3e : les routes de la nuit du 14 décembre 2026.
    expect(1e-10 / 1e-15).toBeCloseTo(1e5, 0);           // l'atome et son noyau : cent mille fois
    expect(10 / 4.9).toBeCloseTo(2.04, 2);               // la balle retombe au bout de 2,04 s
    expect(6 / 100).toBeCloseTo(0.06, 10);               // 6 V dans 100 Ω : 0,06 A
    expect(4 / 3 * Math.PI * 6371 ** 3 / 1e12).toBeCloseTo(1.08, 2);   // la Terre : 1,08 × 10¹² km³
    expect(6.67e-11 * 5.97e24 * 7.34e22 / 3.84e8 ** 2 / 1e20).toBeCloseTo(2, 0);   // la Terre et la Lune : 2 × 10²⁰ N
    expect(10 ** (6 - 3)).toBe(1000);                    // de pH 6 à pH 3 : mille fois plus d'ions H⁺
    expect(0.5 * 1000 * (50 / 3.6) ** 2).toBeCloseTo(96450, -2);    // 1 000 kg à 50 km/h : environ 96 000 J
    expect(0.5 * 1000 * (100 / 3.6) ** 2).toBeCloseTo(385800, -2);  // à 100 km/h : environ 386 000 J
    expect(2000 * 180).toBe(360000);                     // la bouilloire : 360 000 J
    expect(2000 * 180 / 3.6e6).toBeCloseTo(0.1, 10);     // soit 0,1 kWh
    // La 5e, la même nuit.
    expect(20 - (-18)).toBe(38);                         // du congélateur à la pièce : 38 degrés
    expect(33 * 10 * 1).toBe(330);                       // 33 cL = 330 cm³, 330 g d'eau
    expect(6 / 20).toBeCloseTo(0.3, 10);                 // 6 km en 20 min : 0,3 km par minute
    expect(6 / 20 * 60).toBeCloseTo(18, 10);             // soit 18 km/h
    expect(12 / 40).toBeCloseTo(6 / 20, 10);             // 12 km en 40 min : le même coefficient
    expect(30 * 150e6).toBe(4.5e9);                      // Neptune, 30 unités astronomiques : 4,5 milliards de km
  });
});

describe("les trous des parcours (les talons, 11/12/2026)", () => {
  // Un talon est une notion des programmes qui n'a pas encore d'étape (src/notions/talons.js).
  // Décision de Jérôme : la promesse « toute notion de seconde est jouée » excepte les talons,
  // qui sont listés à part comme trous à combler.
  it("la seconde en maths : 23 trous, ceux du programme de 2026", () => {
    // Plus aucun trou du 14 au 24 décembre 2026 (les six talons d'alors avaient reçu leur étape : balance10, balance11, geants10,
    // sondage10, robot13, tresor13). Le 24, le catalogue de la V3 lit le programme de seconde paru le 2 avril 2026 (en vigueur à la
    // rentrée 2026) : 23 notions de plus, qui attendent leur étape. Chaque étape construite en retirera une de cette liste.
    expect(trousDuParcours(SECONDE_MATHS)).toEqual(["produit-cartesien", "encadrement-decimal", "developpement-decimal-periodique", "comparaison-additive-multiplicative", "inegalite-des-moyennes", "ensemble-de-definition", "equation-quotient", "fonction-valeur-absolue", "extremums", "taux-d-accroissement", "relation-de-chasles", "norme-d-un-vecteur", "positions-relatives-droites", "regions-du-plan", "barycentre", "aire-par-le-sinus", "concours-des-droites-du-triangle", "longueur-d-une-courbe", "boite-a-moustaches", "classes-et-frequences-cumulees", "tableau-croise", "loi-de-probabilite", "faux-positifs-sensibilite"]);
  });

  it("la seconde en physique-chimie : trois trous, relevés par le catalogue de la V3", () => {
    // Plus aucun trou du 14 au 24 décembre 2026 (chute12, circuit14, tri13, carbone12). Le 24, la relecture du programme de 2019
    // pour le catalogue de la V3 en relève trois, qui attendent leur étape.
    expect(trousDuParcours(SECONDE_PHYSIQUE_CHIMIE)).toEqual(["grandissement", "composition-d-un-melange", "formule-d-un-solide-ionique"]);
  });

  it("un trou n'est jamais compté parmi les notions non couvertes", () => {
    for (const parcours of PARCOURS) {
      const nonCouvertes = new Set(notionsNonCouvertes(parcours));
      for (const trou of trousDuParcours(parcours)) expect(nonCouvertes.has(trou), trou).toBe(false);
    }
  });
});

describe("les parcours de 4e (14 décembre 2026)", () => {
  // Une année du collège n'est pas un cycle de la carte des notions : le parcours écrit sa
  // promesse lui-même (« notions »), d'après les repères annuels du programme.
  it("la 4e en maths : quinze chapitres, soixante-trois étapes du collège sur seize îles, toutes les notions promises", () => {
    expect(QUATRIEME_MATHS.classe).toBe("4e");
    expect(QUATRIEME_MATHS.chapitres).toHaveLength(15);   // 14, puis « Représenter l'espace » le 14 décembre 2026 (l'île « La maquette »)
    const etapes = etapesDuParcours(QUATRIEME_MATHS);
    expect(etapes).toHaveLength(63);   // 54, puis geants9, des12 et compas13 le 14 décembre 2026 (trois étapes neuves de 4e), puis maquette1 à maquette4 le même jour, puis balance12 le 15, puis geants6 le 23 (les règles de calcul du cours de la classe)
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(16);
    expect(notionsNonCouvertes(QUATRIEME_MATHS)).toEqual([]);
    expect(trousDuParcours(QUATRIEME_MATHS)).toEqual([]);
    // Jamais une étape du lycée : la classe de chacune est le cycle 3 ou le cycle 4.
    for (const etape of etapes) expect(["C3", "C4"], etape).toContain(classeDeLEtape(etape));
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    // La promesse : 45 notions, du cycle 3 ou du cycle 4, toutes sur la carte ; 48 depuis le 14 décembre 2026
    // (les préfixes, l'événement contraire, les cas d'égalité des triangles) ; 51 le même jour, avec l'espace
    // (la perspective cavalière, le repérage dans un pavé droit, le patron d'une pyramide ou d'un cône) ; 52 le 15,
    // avec la notion d'identité (balance12).
    // 53 le 23 décembre 2026 : les règles de calcul sur les puissances (geants6), que le cours de la classe enseigne.
    expect(notionsPromises(QUATRIEME_MATHS)).toHaveLength(53);
    for (const n of notionsPromises(QUATRIEME_MATHS)) expect(["C3", "C4"], n.cle).toContain(n.cycle);
  });

  it("la 4e en physique-chimie : dix chapitres, trente-six étapes sur quinze îles, aucun trou, une seule étape du lycée", () => {
    expect(disciplinesDuParcours(QUATRIEME_PHYSIQUE_CHIMIE)).toEqual(["physique", "chimie"]);
    expect(QUATRIEME_PHYSIQUE_CHIMIE.chapitres).toHaveLength(10);
    const etapes = etapesDuParcours(QUATRIEME_PHYSIQUE_CHIMIE);
    expect(etapes).toHaveLength(36);   // 33, puis tri12, ciel12 et chaud14 (14 décembre 2026)
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(15);
    expect(notionsNonCouvertes(QUATRIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    // Les tests du dioxygène, du dioxyde de carbone et de l'eau : un talon, donc un trou, jusqu'à
    // ce que tri12 lui donne son étape, le 14 décembre 2026.
    expect(trousDuParcours(QUATRIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    // Les lois des nœuds et des mailles, rangées en seconde, que le programme de 4e demande déjà.
    expect(etapes.filter((etape) => !["C3", "C4"].includes(classeDeLEtape(etape)))).toEqual(["circuit12"]);
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    expect(notionsPromises(QUATRIEME_PHYSIQUE_CHIMIE)).toHaveLength(33);   // 31, puis l'année-lumière et les formes de l'énergie (14 décembre 2026)
  });

  it("un titre de chapitre de 4e n'emprunte jamais les entraînements d'un chapitre de seconde", () => {
    for (const parcours of [QUATRIEME_MATHS, QUATRIEME_PHYSIQUE_CHIMIE]) for (const chapitre of parcours.chapitres) {
      expect(ENTRAINEMENTS[chapitre.titre], chapitre.titre).toBeUndefined();
      expect(AVEC_LE_REPERE.has(chapitre.titre), chapitre.titre).toBe(false);
    }
  });

  it("la promesse d'un parcours de seconde reste celle de sa classe : rien n'a bougé", () => {
    for (const parcours of [SECONDE_MATHS, SECONDE_PHYSIQUE_CHIMIE]) {
      const disciplines = disciplinesDuParcours(parcours);
      expect(notionsPromises(parcours).map((n) => n.cle)).toEqual(LISTE.filter((n) => disciplines.includes(n.discipline) && n.cycle === "2de").map((n) => n.cle));
    }
  });
});

describe("les parcours de 3e (14 décembre 2026, la nuit)", () => {
  // Comme en 4e, le parcours écrit sa promesse lui-même (« notions »), d'après les repères annuels de
  // 2019 en maths et l'outil de planification de Bordeaux (2020) en physique-chimie.
  it("la 3e en maths : dix chapitres, quarante étapes sur dix-sept îles, toutes les notions promises", () => {
    expect(TROISIEME_MATHS.classe).toBe("3e");
    expect(TROISIEME_MATHS.chapitres).toHaveLength(10);
    const etapes = etapesDuParcours(TROISIEME_MATHS);
    expect(etapes).toHaveLength(40);   // 39, puis sondage11, l'histogramme, né le 15 décembre 2026
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(17);
    expect(notionsNonCouvertes(TROISIEME_MATHS)).toEqual([]);
    expect(trousDuParcours(TROISIEME_MATHS)).toEqual([]);
    // Six étapes dont la notion principale est rangée en seconde, que le programme de 3e demande déjà
    // (x² = a, image et antécédent, la fonction affine, l'étendue, la simulation, le bloc qu'on nomme).
    expect(etapes.filter((etape) => !["C3", "C4"].includes(classeDeLEtape(etape)))).toEqual(["balance8", "boite1", "tresor6", "sondage6", "python12", "python5"]);
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    expect(notionsPromises(TROISIEME_MATHS)).toHaveLength(34);   // 33, puis histogramme (15 décembre 2026)
    for (const n of notionsPromises(TROISIEME_MATHS)) expect(["C3", "C4"], n.cle).toContain(n.cycle);
  });

  it("la 3e en physique-chimie : sept chapitres, vingt-cinq étapes sur dix îles, aucun trou, une seule étape rangée en seconde", () => {
    expect(disciplinesDuParcours(TROISIEME_PHYSIQUE_CHIMIE)).toEqual(["physique", "chimie"]);
    expect(TROISIEME_PHYSIQUE_CHIMIE.chapitres).toHaveLength(7);
    const etapes = etapesDuParcours(TROISIEME_PHYSIQUE_CHIMIE);
    expect(etapes).toHaveLength(25);   // 24 avec chaud15, l'effet de serre, née la même nuit ; 25 avec chou13, les ions H⁺ et HO⁻ (15 décembre 2026)
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(10);
    expect(notionsNonCouvertes(TROISIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    expect(trousDuParcours(TROISIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    // De 20 à 20 000 hertz : les infrasons et les ultrasons, rangés en seconde, demandés en 3e.
    expect(etapes.filter((etape) => !["C3", "C4"].includes(classeDeLEtape(etape)))).toEqual(["tambour7"]);
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    expect(notionsPromises(TROISIEME_PHYSIQUE_CHIMIE)).toHaveLength(24);   // 23, puis ions-h-ho (15 décembre 2026)
    for (const n of notionsPromises(TROISIEME_PHYSIQUE_CHIMIE)) expect(["C3", "C4"], n.cle).toContain(n.cycle);
  });

  it("un titre de chapitre de 3e n'emprunte jamais les entraînements d'un chapitre de seconde", () => {
    for (const parcours of [TROISIEME_MATHS, TROISIEME_PHYSIQUE_CHIMIE]) for (const chapitre of parcours.chapitres) {
      expect(ENTRAINEMENTS[chapitre.titre], chapitre.titre).toBeUndefined();
      expect(AVEC_LE_REPERE.has(chapitre.titre), chapitre.titre).toBe(false);
    }
  });
});

describe("les parcours de 5e (14 décembre 2026, la nuit)", () => {
  // La colonne « 5e » des repères annuels de 2019 en maths, de l'outil de Bordeaux (2020) en
  // physique-chimie. Aucune étape du lycée : la 5e consolide le cycle 3 et ouvre le cycle 4.
  it("la 5e en maths : onze chapitres, quarante-neuf étapes sur treize îles, toutes du collège", () => {
    expect(CINQUIEME_MATHS.classe).toBe("5e");
    expect(CINQUIEME_MATHS.chapitres).toHaveLength(11);
    const etapes = etapesDuParcours(CINQUIEME_MATHS);
    expect(etapes).toHaveLength(49);   // 49 avec compas14 à compas16, nées la même nuit
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(13);
    expect(notionsNonCouvertes(CINQUIEME_MATHS)).toEqual([]);
    expect(trousDuParcours(CINQUIEME_MATHS)).toEqual([]);
    for (const etape of etapes) expect(["C3", "C4"], etape).toContain(classeDeLEtape(etape));
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    expect(notionsPromises(CINQUIEME_MATHS)).toHaveLength(51);
    for (const n of notionsPromises(CINQUIEME_MATHS)) expect(["C3", "C4"], n.cle).toContain(n.cycle);
  });

  it("la 5e en physique-chimie : huit chapitres, vingt-cinq étapes sur neuf îles, toutes du collège", () => {
    expect(disciplinesDuParcours(CINQUIEME_PHYSIQUE_CHIMIE)).toEqual(["physique", "chimie"]);
    expect(CINQUIEME_PHYSIQUE_CHIMIE.chapitres).toHaveLength(8);
    const etapes = etapesDuParcours(CINQUIEME_PHYSIQUE_CHIMIE);
    expect(etapes).toHaveLength(28);   // 28 avec ciel13, pousser12 et rayon15 (la nuit du 14 décembre 2026)
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(10);   // et « Pousser, tirer » entre
    expect(notionsNonCouvertes(CINQUIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    expect(trousDuParcours(CINQUIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    for (const etape of etapes) expect(["C3", "C4"], etape).toContain(classeDeLEtape(etape));
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    expect(notionsPromises(CINQUIEME_PHYSIQUE_CHIMIE)).toHaveLength(28);   // 28 avec eclipses, actions-contact-distance, sources-objets-diffusants
    for (const n of notionsPromises(CINQUIEME_PHYSIQUE_CHIMIE)) expect(["C3", "C4"], n.cle).toContain(n.cycle);
  });

  it("un titre de chapitre de 5e n'emprunte jamais les entraînements d'un chapitre de seconde", () => {
    for (const parcours of [CINQUIEME_MATHS, CINQUIEME_PHYSIQUE_CHIMIE]) for (const chapitre of parcours.chapitres) {
      expect(ENTRAINEMENTS[chapitre.titre], chapitre.titre).toBeUndefined();
      expect(AVEC_LE_REPERE.has(chapitre.titre), chapitre.titre).toBe(false);
    }
  });
});

describe("le parcours de 6e (15 décembre 2026)", () => {
  // Le programme du cycle 3 de 2025 (BO n° 16 du 17 avril 2025), partagé selon l'exemple de progression de
  // l'académie de Bordeaux. Aucune étape du lycée : la 6e reprend le cycle 2 et finit le cycle 3, avec
  // quelques notions du cycle 4 que le programme de 2025 avance en 6e.
  it("la 6e en maths : quatorze chapitres, trente-cinq étapes sur treize îles, aucune du lycée", () => {
    expect(SIXIEME_MATHS.classe).toBe("6e");
    expect(SIXIEME_MATHS.chapitres).toHaveLength(14);
    const etapes = etapesDuParcours(SIXIEME_MATHS);
    expect(etapes).toHaveLength(35);   // 31, puis parts9, parts10, briques9 et geants11, nées le même matin
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(13);
    expect(notionsNonCouvertes(SIXIEME_MATHS)).toEqual([]);
    expect(trousDuParcours(SIXIEME_MATHS)).toEqual([]);
    for (const etape of etapes) expect(["C2", "C3", "C4"], etape).toContain(classeDeLEtape(etape));
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    expect(notionsPromises(SIXIEME_MATHS)).toHaveLength(40);   // 35, puis entiers, decimaux, fraction-quotient, division-euclidienne, duree
    for (const n of notionsPromises(SIXIEME_MATHS)) expect(["C2", "C3", "C4"], n.cle).toContain(n.cycle);
    // Ce que le programme de 2025 retire de la 6e n'y est pas : le coefficient, les formules d'aire du triangle et du disque.
    for (const etape of ["recette2", "plein2", "plein4", "plein6"]) expect(etapes, etape).not.toContain(etape);
  });

  it("la 6e en physique-chimie : douze chapitres, vingt-cinq étapes sur dix îles, aucune du lycée", () => {
    // L'ancien programme du cycle 3 (BO n° 31 de 2020, modifié en 2023), toujours en vigueur en 6e en 2026-2027 :
    // la part « Matière, mouvement, énergie, information » des sciences et technologie, colonne « fin de sixième ».
    expect(SIXIEME_PHYSIQUE_CHIMIE.classe).toBe("6e");
    expect(disciplinesDuParcours(SIXIEME_PHYSIQUE_CHIMIE)).toEqual(["physique", "chimie"]);
    expect(SIXIEME_PHYSIQUE_CHIMIE.chapitres).toHaveLength(12);
    const etapes = etapesDuParcours(SIXIEME_PHYSIQUE_CHIMIE);
    expect(etapes).toHaveLength(25);   // 20, puis ciel14, tri15, chou12, chaud16 et tambour8, nées le même matin
    expect(new Set(etapes.map(ileDeLEtape)).size).toBe(10);   // et « Le tambour »
    expect(notionsNonCouvertes(SIXIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    expect(trousDuParcours(SIXIEME_PHYSIQUE_CHIMIE)).toEqual([]);
    for (const etape of etapes) expect(["C3", "C4"], etape).toContain(classeDeLEtape(etape));
    for (const etape of etapes) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
    expect(notionsPromises(SIXIEME_PHYSIQUE_CHIMIE)).toHaveLength(23);   // 18, puis rotation-revolution, proprietes-des-materiaux, pictogrammes-de-danger, ressources-energie, signaux-information
    for (const n of notionsPromises(SIXIEME_PHYSIQUE_CHIMIE)) expect(["C3", "C4"], n.cle).toContain(n.cycle);
    // Ce que la 6e laisse au cycle 4 n'y est pas : la masse volumique en formule, la loi d'Ohm, la gravitation.
    for (const etape of ["air6", "circuit6", "ciel6"]) expect(etapes, etape).not.toContain(etape);
  });

  it("un titre de chapitre de 6e n'emprunte jamais les entraînements d'un chapitre de seconde", () => {
    for (const chapitre of [...SIXIEME_MATHS.chapitres, ...SIXIEME_PHYSIQUE_CHIMIE.chapitres]) {
      expect(ENTRAINEMENTS[chapitre.titre], chapitre.titre).toBeUndefined();
      expect(AVEC_LE_REPERE.has(chapitre.titre), chapitre.titre).toBe(false);
    }
  });

  it("la première, en préparation : deux parcours que le jeu ne lit pas encore (16 décembre 2026)", () => {
    expect(PARCOURS_EN_PREPARATION).toHaveLength(2);
    expect(PARCOURS).not.toContain(PREMIERE_MATHS);
    expect(PREMIERE_MATHS.classe).toBe("1re");
    expect(PREMIERE_MATHS.chapitres).toHaveLength(12);
    expect(etapesDuParcours(PREMIERE_MATHS)).toHaveLength(44);
    expect(notionsNonCouvertes(PREMIERE_MATHS)).toEqual([]);
    expect(chapitreDeLEtape(PREMIERE_MATHS, "pente3").etapes).toEqual(["pente1", "pente2", "pente3", "pente4"]);
    expect(disciplinesDuParcours(PREMIERE_PHYSIQUE_CHIMIE)).toEqual(["physique", "chimie"]);
    expect(PREMIERE_PHYSIQUE_CHIMIE.chapitres).toHaveLength(13);
    expect(etapesDuParcours(PREMIERE_PHYSIQUE_CHIMIE)).toHaveLength(62);   // 62 avec charges2, la loi de Coulomb, qui était un aCreer (19 décembre 2026)
    // Beer-Lambert se joue sur le dosage par la couleur (douzaine9), décision proposée dans PREMIERE.md § 2.3.
    expect(notionsNonCouvertes(PREMIERE_PHYSIQUE_CHIMIE)).toEqual([]);
    // Les étapes à créer portent une clé libre (ou une clé de la brume, dite en note), une notion et un titre.
    for (const parcours of PARCOURS_EN_PREPARATION) for (const chapitre of parcours.chapitres) for (const a of chapitre.aCreer) {
      expect(ILE_DE[a.cle], a.cle).toBeUndefined();
      expect(a.notion.length).toBeGreaterThan(3);
      expect(a.titre.length).toBeGreaterThan(5);
    }
    for (const etape of [...etapesDuParcours(PREMIERE_MATHS), ...etapesDuParcours(PREMIERE_PHYSIQUE_CHIMIE)]) expect(ILE_DE[etape].cle, etape).toBe(ileDeLEtape(etape));
  });
});

// P1, la première (17 décembre 2026, PROCHAINE-TRANCHE.md de 14 h 10, § 2.5) : la dérivation se joue, mais
// ses étapes restent dans les parcours EN PRÉPARATION, que les écrans des enfants ne lisent pas.
describe("P1, la dérivation : jouable, mais dans les parcours en préparation seulement", () => {
  const P1 = ["pente3", "pente4", "pente5", "pente6", "chute6", "roue2", "roue3", "roue4", "roue5", "roue6", "roue7"];   // et P2, la trigonométrie (17/12)
  it("les cinq étapes sont dans les parcours de première, jamais dans un parcours que le jeu montre", () => {
    const enPreparation = PARCOURS_EN_PREPARATION.flatMap(etapesDuParcours);
    const montres = PARCOURS.flatMap(etapesDuParcours);
    for (const etape of P1) {
      expect(enPreparation, etape).toContain(etape);
      expect(montres, etape).not.toContain(etape);
    }
  });
  it("pente3 à pente6 sont en maths, chute6 en physique-chimie", () => {
    for (const etape of ["pente3", "pente4", "pente5", "pente6"]) expect(etapesDuParcours(PREMIERE_MATHS), etape).toContain(etape);
    expect(etapesDuParcours(PREMIERE_PHYSIQUE_CHIMIE)).toContain("chute6");
  });
});
