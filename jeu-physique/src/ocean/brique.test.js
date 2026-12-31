// Les essais de la brique : ce qu'une carte au nouveau moule déduit de la carte des notions
// (brique.js, MOULE-DE-LA-BRIQUE.md § 10, tranches M0 et M2).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  ENCRE, PAPIER, GRIS_DU_TALON, NATURES_DE_LA_BRIQUE, LONGUEURS, TENONS_AU_PLUS, ETOILES_AU_PLUS,
  nomCourt, couper, dateDeLaPastille, contraste, meler, encreSur, lisibleSur,
  notionPrincipale, aUneCarte, briqueDeLaCarte, briqueDUnTalon, feuillesA6, estUneBrique,
  briqueDeLaNotion, quiReclame, voisine, RELIEF, placeDuTenon, VIBRATION_DE_L_EMBOITEMENT, vibrerAuContact,
  recouvrementDeLEmboitement, rangeesDeLIle, ileToutEnBriques, talonEnBoutDeRangee, TALON_VISIBLE_A, classeDeLaCarte,
  NOM_DU_TENON_AU_PLUS, seReplie, rangeesDeplieesAuDepart, basculerLaRangee,
} from "./brique.js";
import { NOMS_COURTS } from "../notions/noms-courts.js";
import katex from "katex";
import { CARTES } from "./cartes.js";
import { CARTES_DE_NOTION } from "./cartes-de-notion.js";
import { ILE } from "./ocean.js";
import { NOTIONS, LISTE, avantTout } from "../notions/notions.js";
import { NATURES, NATURE_DE, natureDeLaNotion, SORTES, SORTE_DE, sorteDeLaNotion } from "../notions/sortes.js";

const boite1 = CARTES.find((carte) => carte.etape === "boite1");
// Les seize cartes de la tranche M4a (PROCHAINE-TRANCHE.md du 16/12, 19 h 30) : les lots 1 et 3 du lycée.
const M4A = ["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9",
  "zero8", "zero9", "racine9", "recette9", "balance8", "robot11", "robot12"];
// Les neuf de la tranche M4b (PROCHAINE-TRANCHE.md du 16/12, 20 h 15) : le lot 2, la physique du lycée.
const M4B = ["tambour2", "tambour3", "tambour4", "tambour5", "tambour7", "rayon9", "rayon10", "rayon11", "rayon14"];
// Les huit de la tranche M4c (PROCHAINE-TRANCHE.md du 16/12, 22 h) : le lot 5, maths et informatique.
const M4C = ["tresor7", "tresor11", "tresor12", "compas12", "des11", "sondage9", "python7", "python12"];
// Les douze de la tranche M4d (PROCHAINE-TRANCHE.md du 17/12, 11 h 15) : le lot 4, la chimie.
const M4D = ["tableau7", "tableau8", "tableau9", "tableau10", "coeur9", "coeur10", "douzaine2", "douzaine3", "douzaine4", "douzaine5", "douzaine6", "douzaine9"];
// Les quinze de la tranche M4e (PROCHAINE-TRANCHE.md du 17/12, 12 h 10) : les lots 6 à 9, la fin de la seconde.
const M4E = ["chute11", "chaud13", "circuit12", "circuit13", "balance10", "balance11", "geants10", "sondage10", "robot13", "tresor13",
  "chute12", "circuit14", "tri13", "carbone12", "robot10"];
// Les cinq de la première, tranche P1 (PROCHAINE-TRANCHE.md du 17/12, 14 h 10) : la dérivation.
const P1 = ["pente3", "pente4", "pente5", "pente6", "chute6"];
// Les six de la première, tranche P2 (PROCHAINE-TRANCHE.md du 17/12, 16 h 30) : la trigonométrie.
const P2 = ["roue2", "roue3", "roue4", "roue5", "roue6", "roue7"];
// Les cinq de la première, tranche P4a (PROCHAINE-TRANCHE.md du 17/12, 20 h 15) : la chimie, le bloc structure.
const P4A = ["tableau11", "carbone2", "carbone3", "carbone4", "carbone5"];
// Les sept de la première, tranche P4b (PROCHAINE-TRANCHE.md du 18/12, 14 h 15) : la chimie, mesurer et transformer.
const P4B = ["douzaine7", "douzaine8", "douzaine10", "rouille6", "rouille7", "chou8", "vite7"];
const P3 = ["escaliers9", "boule5", "balance9", "tresor8", "tresor9", "des7", "des10"];
const P5 = ["chaud9", "circuit11", "charges1"];
// Les cinq de l'océan des notions appliquées, l'île « Le courant qui tourne » (22/12, OCEAN-APPLIQUE-COURANT.md). Sans parcours :
// l'en-tête dit la classe du cycle de leur notion, « Lycée · première » pour la valeur efficace, « Lycée · terminale » pour les autres.
const COURANT = ["alternatif1", "alternatif2", "alternatif3", "alternatif4", "alternatif5"];
const briques = CARTES.filter(estUneBrique);

describe("la brique : les petits outils", () => {
  it("nomCourt : le nom d'une notion, coupé à son premier « : »", () => {
    expect(nomCourt("Image et antécédent : ce qui sort, ce qui est entré")).toBe("Image et antécédent");
    expect(nomCourt("La loi de Hooke")).toBe("La loi de Hooke");
    expect(nomCourt("Une fonction : une machine à prévoir : encore")).toBe("Une fonction");
  });

  // Le nom court des tenons (PROCHAINE-TRANCHE.md du 16/12, 20 h 15, § 2.2).
  it("nomCourt(notion) prend d'abord sa clé « court » ; sinon, le nom coupé au « : »", () => {
    expect(nomCourt(NOTIONS["taux-d-evolution"])).toBe("Taux d'évolution");
    expect(nomCourt(NOTIONS["image-antecedent"])).toBe(nomCourt(NOTIONS["image-antecedent"].nom));
    expect(NOTIONS["image-antecedent"].court).toBeUndefined();
    for (const [cle, court] of Object.entries(NOMS_COURTS)) expect(nomCourt(NOTIONS[cle]), cle).toBe(court);
  });

  it("le tenon du haut de recette9 dit « Taux d'évolution »", () => {
    expect(briqueDeLaCarte(CARTES.find((c) => c.etape === "recette9")).fournit).toEqual(["Taux d'évolution"]);
  });

  // Les notions qui ont une carte et dont le nom court dépasse 32 signes, sans « court » : la
  // liste exacte. Une notion qui reçoit son nom court en sort ; aucune n'y entre sans qu'on le voie.
  const ATTENDENT_UN_NOM_COURT = [
    "entiers", "fraction-droite-graduee", "fraction-d-une-quantite", "addition-fractions", "division-fractions",
    "addition-relatifs", "soustraction-relatifs", "regles-puissances", "triangle-3-4-5", "carres-parfaits",
    "encadrer-racine", "coefficient-proportionnalite", "echelle", "produit-en-croix", "inconnue-des-deux-cotes",
    "systeme-graphique", "cercle-report-longueur", "somme-angles-triangle", "triangle-rectangle-cercle",
    "triangles-semblables", "construire-racines", "patron-pyramide-cone", "unites-longueur", "aire-triangle",
    "volume-pave", "volume-cone-pyramide", "latitude-longitude", "produit-vecteur-reel",
    "dichotomie-numerique", "correlation-causalite", "harmoniques",
    "relativite-du-mouvement", "chute-carre-du-temps", "poids-masse", "actions-contact-distance",
    "energie-mecanique", "formes-conversions-energie", "signaux-information", "tour-de-la-terre", "orbite-chute",
    "pression-ecrase", "pression-profondeur", "pression-altitude", "conduction-convection-rayonnement",
    "champ-magnetique", "synthese-additive", "etats-de-la-matiere", "conservation-masse-etat", "dissolution",
    "atome-presque-vide", "classification-periodique", "dilution-ph",
    "sauvegardes-3-2-1",
    // P4b (18/12) : « classement-des-metaux » et « reaction-exo-endothermique », réclamées par rouille6 et vite7, ont reçu leur nom court.
  ];
  it("les notions qui ont une carte et un nom de plus de 32 signes sans « court » : la liste exacte", () => {
    const longues = LISTE.filter((n) => aUneCarte(n.cle) && [...nomCourt(n)].length > NOM_DU_TENON_AU_PLUS).map((n) => n.cle);
    expect(longues).toEqual(ATTENDENT_UN_NOM_COURT);
  });

  it("aucun tenon d'une brique (moule « brique ») n'écrit plus de 32 signes", () => {
    for (const carte of briques) {
      const brique = briqueDeLaCarte(carte);
      for (const nom of [...brique.fournit, ...brique.reclame.map((r) => r.nom)]) expect([...nom].length, carte.etape + " : " + nom).toBeLessThanOrEqual(NOM_DU_TENON_AU_PLUS);
    }
  });

  it("couper : rien si le texte tient ; sinon à la fin d'un mot, avec « … », sans dépasser", () => {
    expect(couper("court", 180)).toBe("court");
    const long = "1837 : Dirichlet donne la définition qu'on apprend encore : une sortie pour chaque entrée, peu importe la recette. Avant lui, Euler exigeait une formule, et la suite est longue, très longue.";
    const coupe = couper(long, 100);
    expect([...coupe].length).toBeLessThanOrEqual(100);
    expect(coupe.endsWith("…")).toBe(true);
    expect(long.startsWith(coupe.slice(0, -1))).toBe(true);
    // Pas de mot coupé en deux : ce qui suit la coupe, dans le texte, est un espace ou une ponctuation.
    expect(long[coupe.length - 1]).toMatch(/[\s,;:.]/);
    // Pas de virgule ni de deux-points juste avant les points de suspension.
    expect(couper("un, deux, trois, quatre, cinq, six, sept, huit", 20)).not.toMatch(/[,;: ]…$/);
  });

  it("dateDeLaPastille : l'année écrite en tête, et jamais une année inventée", () => {
    expect(dateDeLaPastille("1837 : Dirichlet donne la définition")).toBe("1837");
    expect(dateDeLaPastille("Vers 628, Brahmagupta pose la règle des signes")).toBe("vers 628");
    expect(dateDeLaPastille("Les Grecs classaient déjà les figures. 1727 : Euler…")).toBe(null);
    expect(dateDeLaPastille(undefined)).toBe(null);
  });
});

describe("la brique : les couleurs et le contraste", () => {
  it("contraste : 21 pour le noir sur le blanc, 1 pour une couleur sur elle-même", () => {
    expect(contraste("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contraste("#5b6ee1", "#5b6ee1")).toBeCloseTo(1, 5);
    expect(contraste(ENCRE, PAPIER)).toBeGreaterThan(15);
  });

  it("meler : la première couleur, la seconde, ou entre les deux", () => {
    expect(meler("#000000", "#ffffff", 1)).toBe("#000000");
    expect(meler("#000000", "#ffffff", 0)).toBe("#ffffff");
    expect(meler("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  it("sur la bande de CHAQUE île, le mot « fournit » se lit (4,5 pour 1 au moins)", () => {
    for (const ile of Object.values(ILE)) {
      expect(contraste(encreSur(ile.couleur), ile.couleur), ile.cle).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("le nom de CHAQUE île et de chaque nature, assombri s'il le faut, se lit sur le papier", () => {
    for (const ile of Object.values(ILE)) {
      expect(contraste(lisibleSur(ile.couleur, PAPIER), PAPIER), ile.cle).toBeGreaterThanOrEqual(4.5);
      // Sur le fond pâle du dessin et du pont aussi.
      const pale = meler(ile.couleur, PAPIER, 0.14);
      expect(contraste(lisibleSur(ile.couleur, pale), pale), ile.cle).toBeGreaterThanOrEqual(4.5);
      expect(contraste(ENCRE, pale), ile.cle).toBeGreaterThanOrEqual(4.5);
    }
    for (const [cle, nature] of Object.entries(NATURES_DE_LA_BRIQUE)) {
      expect(contraste(lisibleSur(nature.couleur, PAPIER), PAPIER), cle).toBeGreaterThanOrEqual(4.5);
    }
    // Le talon : son gris, un peu assombri pour le texte, se lit sur son fond gris.
    expect(contraste(lisibleSur(GRIS_DU_TALON.trait, GRIS_DU_TALON.fond), GRIS_DU_TALON.fond)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(lisibleSur(GRIS_DU_TALON.trait, PAPIER), PAPIER)).toBeGreaterThanOrEqual(4.5);
  });

  it("une couleur qui se lit déjà n'est pas touchée", () => {
    expect(lisibleSur(ENCRE, PAPIER)).toBe(ENCRE);
  });

  it("quatre natures, chacune avec son mot, son icône et sa couleur, toutes différentes", () => {
    expect(Object.keys(NATURES_DE_LA_BRIQUE)).toEqual([...NATURES]);
    for (const champ of ["nom", "icone", "couleur"]) {
      expect(new Set(Object.values(NATURES_DE_LA_BRIQUE).map((n) => n[champ])).size, champ).toBe(4);
    }
  });
});

describe("« nature », le mot qu'on lit ; « sorte », l'ancien nom, gardé", () => {
  it("les nouveaux noms sont les anciens, pas des copies", () => {
    expect(NATURES).toBe(SORTES);
    expect(NATURE_DE).toBe(SORTE_DE);
    expect(natureDeLaNotion("image-antecedent")).toBe("objet");
    for (const notion of LISTE.slice(0, 200)) expect(natureDeLaNotion(notion.cle), notion.cle).toBe(sorteDeLaNotion(notion.cle));
    expect(natureDeLaNotion("une-cle-qui-n-existe-pas")).toBe(undefined);
  });
});

describe("la brique de « La machine à nombres » (boite1)", () => {
  const brique = briqueDeLaCarte(boite1);

  it("sa notion principale est la première de son étape", () => {
    expect(notionPrincipale("boite1").cle).toBe("image-antecedent");
    expect(brique.notion.cle).toBe("image-antecedent");
    expect(notionPrincipale("une-etape-inconnue")).toBe(null);
  });

  it("sa nature : un objet, ocre, un carré plein", () => {
    expect(brique.nature).toEqual({ cle: "objet", nom: "un objet", icone: "■", couleur: "#b8740f" });
  });

  it("elle fournit son nom court ; elle réclame ses « avant », par leur nom court", () => {
    expect(brique.fournit).toEqual(["Image et antécédent"]);
    expect(brique.reclame).toEqual([{ cle: "notion-fonction", nom: "Une fonction" }]);
    // Les tenons du bas sont exactement les « avant » de la notion (§ 6).
    expect(brique.reclame.map((t) => t.cle)).toEqual(NOTIONS["image-antecedent"].avant);
  });

  it("sa lignée : ce qu'il faut avoir rencontré avant, et seulement ce qui a une carte", () => {
    expect(brique.lignee[0]).toBe("notion-fonction");
    expect(brique.lignee.length).toBeGreaterThan(0);
    for (const cle of brique.lignee) expect(aUneCarte(cle), cle).toBe(true);
    expect(brique.lignee).not.toContain("image-antecedent");
  });

  it("trois étoiles et « Lycée · seconde » : le niveau, pas la réussite", () => {
    expect(brique.etoiles).toBe(3);
    expect(brique.niveau).toBe("Lycée · seconde");
  });

  it("sa date vient de sa pastille ; son résumé et son adresse, de sa source", () => {
    expect(brique.date).toBe("1837");
    expect(brique.resume).toBe(boite1.resume);
    expect(brique.adresse).toBe(boite1.adresse);
    expect(brique.filieres).toEqual([]);     // personne n'a encore dit où on la retrouve
  });
});

describe("toutes les cartes de l'océan savent se rendre en brique", () => {
  it("353 cartes : une nature, des tenons en nombre permis, des étoiles de 1 à 4, un résumé", () => {
    for (const carte of CARTES) {
      const brique = briqueDeLaCarte(carte);
      expect(brique.notion, carte.etape).not.toBe(null);
      expect(Object.keys(NATURES_DE_LA_BRIQUE), carte.etape).toContain(brique.nature?.cle);
      expect(brique.fournit.length, carte.etape).toBe(1);
      expect(brique.reclame.length, carte.etape).toBeLessThanOrEqual(TENONS_AU_PLUS.reclame);
      expect(brique.etoiles, carte.etape).toBeGreaterThanOrEqual(1);
      expect(brique.etoiles, carte.etape).toBeLessThanOrEqual(ETOILES_AU_PLUS);
      expect(brique.resume, carte.etape).toMatch(/\S/);
      // Une carte de l'ancien moule n'a pas de résumé : la brique prend sa compétence.
      if (!carte.resume) expect(brique.resume).toBe(carte.competence);
    }
  });

  it("une notion qui a des filières les donne par leur nom ; un pont, mot pour mot", () => {
    const avecFilieres = CARTES.map(briqueDeLaCarte).find((b) => b.filieres.length > 0);
    expect(avecFilieres.filieres[0].nom).toMatch(/\S/);
    const avecPont = CARTES.find((carte) => carte.pont);
    expect(briqueDeLaCarte(avecPont).pont).toBe(avecPont.pont);
  });
});

describe("le talon : une brique que personne n'a encore dessinée", () => {
  const talon = LISTE.find((notion) => notion.talon);

  it("son titre, sa nature, ce qu'il réclame, et la phrase du moule", () => {
    const brique = briqueDUnTalon(talon.cle, 3);
    expect(brique.titre).toBe(nomCourt(talon.nom));
    expect(brique.nature.cle).toBe(talon.sorte);
    expect(brique.reclame.length).toBeLessThanOrEqual(TENONS_AU_PLUS.reclame);
    expect(brique.phrase).toBe("Cette brique existe sur la carte, mais personne ne l'a encore dessinée ; tu es à 3 briques d'elle.");
    expect(briqueDUnTalon(talon.cle, 1).phrase).toContain("à 1 brique d'elle");
    expect(briqueDUnTalon(talon.cle).phrase).toBe("Cette brique existe sur la carte, mais personne ne l'a encore dessinée.");
    expect(briqueDUnTalon("une-cle-qui-n-existe-pas")).toBe(null);
  });
});

// ---- M1 : glisser par les tenons, les tenons en relief, la vibration ----------------------
describe("les voisines : la brique qui entre quand on touche un tenon", () => {
  it("la brique d'une notion est la carte dont elle est la notion PRINCIPALE", () => {
    expect(briqueDeLaNotion("image-antecedent")).toEqual({ cle: "image-antecedent", sorte: "carte", carte: boite1, etat: "a-gagner" });
    expect(briqueDeLaNotion("image-antecedent", ["boite1"]).etat).toBe("gagnee");
    expect(briqueDeLaNotion("image-antecedent", ["boite2"]).etat).toBe("a-gagner");
    expect(briqueDeLaNotion("une-cle-qui-n-existe-pas")).toBe(null);
    // Chaque carte rendue est bien celle de la notion demandée.
    for (const notion of LISTE) {
      const brique = briqueDeLaNotion(notion.cle);
      if (brique.sorte === "carte") expect(notionPrincipale(brique.carte.etape).cle, notion.cle).toBe(notion.cle);
    }
  });

  it("une notion sans carte à elle se montre en gris : un talon n'a pas de tenon du haut, une notion touchée fournit son nom", () => {
    // « Une fonction » est touchée par boite1 et boite9, mais n'est la notion principale d'aucune carte.
    const fonction = briqueDeLaNotion("notion-fonction");
    expect(fonction.sorte).toBe("talon");
    expect(fonction.talon.fournit).toEqual(["Une fonction"]);
    expect(fonction.talon.phrase).toBe("Cette notion est sur la carte, mais elle n'a pas encore de brique à elle.");
    expect(fonction.talon.reclame.map((t) => t.cle)).toEqual(["proportionnalite"]);
    // Un talon qui n'a pas de carte de notion : depuis le 31 décembre 2026, tout le lycée a la sienne, et
    // un talon qui a sa carte validée se montre « à lire », pas en talon.
    const aSaCarte = new Set(CARTES_DE_NOTION.map((carte) => carte.notion));
    const talon = LISTE.find((notion) => notion.talon && !aSaCarte.has(notion.cle));
    const declare = briqueDeLaNotion(talon.cle);
    expect(declare.sorte).toBe("talon");
    expect(declare.talon.cle).toBe(talon.cle);
    expect(declare.talon.fournit).toEqual([]);
    expect(declare.talon.phrase).toBe("Cette brique existe sur la carte, mais personne ne l'a encore dessinée.");
  });

  it("quiReclame : les notions qui l'ont parmi leurs « avant », celles qui ont une carte d'abord", () => {
    const qui = quiReclame("notion-fonction");
    expect(qui).toContain("image-antecedent");
    for (const cle of qui) expect(NOTIONS[cle].avant, cle).toContain("notion-fonction");
    const cartes = qui.map((cle) => briqueDeLaNotion(cle).sorte);
    expect(cartes.lastIndexOf("carte")).toBeLessThan(cartes.includes("talon") ? cartes.indexOf("talon") : cartes.length);
    expect(quiReclame("image-antecedent")).toEqual([]);     // personne ne la réclame encore
  });

  it("voisine : un tenon du bas mène à la brique réclamée, le tenon du haut à la première qui réclame", () => {
    expect(voisine("bas", "notion-fonction").cle).toBe("notion-fonction");
    expect(voisine("bas", "proportionnalite").carte.etape).toBe("recette1");
    const auDessus = voisine("haut", "notion-fonction");
    expect(auDessus.cle).toBe(quiReclame("notion-fonction")[0]);
    expect(auDessus.sorte).toBe("carte");
    expect(voisine("haut", "image-antecedent")).toBe(null);  // ce tenon ne mène nulle part
    expect(voisine("bas", "une-cle-qui-n-existe-pas")).toBe(null);
    // De la brique qui entre par le haut, redescendre par son tenon du bas ramène d'où l'on vient.
    expect(briqueDeLaCarte(auDessus.carte).reclame.map((t) => t.cle)).toContain("notion-fonction");
  });
});

describe("les tenons en relief : les mesures du § 7 du moule (16/12, 17 h 45)", () => {
  it("des tranches de 90 (le devant en prend 55), des tenons de 72 (deux fois 10 % de moins que la tranche, demandé par Jérôme), le premier à 100, puis tous les 150", () => {
    expect([RELIEF.hauteur, RELIEF.devant, RELIEF.diametre, RELIEF.aplati * 2, RELIEF.hauteurDuTenon, RELIEF.premier, RELIEF.pas, RELIEF.opaciteDuBas])
      .toEqual([90, 55, 72, 28, 26, 100, 150, 0.4]);
    // Le tenon ne déborde plus, ni n'arrive à fleur : son empreinte tient dans le dessus de la
    // tranche (35 de profondeur) avec au moins trois unités de marge de chaque côté.
    const dessus = RELIEF.hauteur - RELIEF.devant;
    expect(RELIEF.base - RELIEF.aplati).toBeGreaterThanOrEqual(3);
    expect(RELIEF.base + RELIEF.aplati).toBeLessThanOrEqual(dessus - 3);
    expect(RELIEF.diametre).toBeLessThanOrEqual(0.81 * RELIEF.hauteur);
    expect([0, 1, 2].map(placeDuTenon)).toEqual([100, 250, 400]);
  });

  it("trois creux tiennent sur la tranche sans se toucher ; un tenon et un creux de même rang sont à la même place", () => {
    const rayon = RELIEF.diametre / 2;
    expect(RELIEF.pas).toBeGreaterThan(RELIEF.diametre);                      // ils ne se chevauchent pas
    expect(placeDuTenon(0) - rayon).toBeGreaterThan(34);                      // hors du coin arrondi de la carte
    expect(placeDuTenon(TENONS_AU_PLUS.reclame - 1) + rayon).toBeLessThan(800 - 300);   // il reste de la place pour les noms
    // Le sommet du tenon monte dans le ciel de la tranche, sans en sortir.
    expect(RELIEF.base - RELIEF.hauteurDuTenon + RELIEF.ciel - RELIEF.aplati).toBeGreaterThanOrEqual(0);
    // Posée sur une autre, une brique descend de 94 unités : ses creux coiffent alors les tenons.
    expect(recouvrementDeLEmboitement()).toBe(94);
  });
});

// ---- M3 : l'album par rangées ---------------------------------------------------------------
describe("l'album par rangées : une rangée par lignée", () => {
  // L'île « La boîte noire », dont toutes les cartes sortiraient au moule de la brique.
  const boite = CARTES.filter((carte) => carte.ile === "boite").map((carte) => ({ ...carte, moule: "brique" }));

  it("une île mêlée (comme La boîte noire avant M4a : boite1 seule en brique) : une grille de huit, une rangée d'une brique", () => {
    const melee = CARTES.filter((carte) => carte.ile === "boite").map(({ moule, ...carte }) => (carte.etape === "boite1" ? { ...carte, moule } : carte));
    const album = rangeesDeLIle(melee, []);
    expect(album.grille.map((c) => c.etape)).toEqual(["boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9"]);
    expect(album.rangees.map((r) => r.briques.map((b) => b.carte.etape))).toEqual([["boite1"]]);
    expect(ileToutEnBriques(melee)).toBe(false);
    expect(ileToutEnBriques(boite)).toBe(true);
    expect(ileToutEnBriques([])).toBe(false);
  });

  it("toute en briques : une rangée par tête, la lignée dessous, de la plus récente à la plus ancienne", () => {
    const album = rangeesDeLIle(boite, []);
    expect(album.grille).toEqual([]);
    const rangees = Object.fromEntries(album.rangees.map((r) => [r.tete, r.briques.map((b) => b.carte.etape)]));
    // « Le portrait de la machine » (boite2) est la lignée commune : il n'a pas de rangée à lui, il est au bas des autres.
    expect(rangees["courbe-d-une-fonction"]).toBe(undefined);
    expect(rangees["fonction-cube-racine"]).toEqual(["boite6", "boite5", "boite2"]);
    expect(rangees["parite-fonction"]).toEqual(["boite7", "boite2"]);
    expect(rangees["image-antecedent"]).toEqual(["boite1"]);
    // Dans l'ordre des étapes de leur tête.
    expect(album.rangees.map((r) => r.briques[0].carte.etape)).toEqual(["boite1", "boite3", "boite4", "boite6", "boite7", "boite8", "boite9"]);
    // Chaque brique d'une rangée réclame, de proche en proche, celle d'en dessous.
    for (const r of album.rangees) {
      for (let i = 0; i + 1 < r.briques.length; i++) expect(avantTout(r.briques[i].cle), r.tete).toContain(r.briques[i + 1].cle);
    }
  });

  it("gagnée, à gagner, silhouette : selon ce qui est traversé et ce qui se joue", () => {
    const album = rangeesDeLIle(boite, ["boite2", "boite5"], boite.map((c) => c.etape).filter((e) => e !== "boite3"));
    const etats = Object.fromEntries(album.rangees.flatMap((r) => r.briques.map((b) => [b.carte.etape, b.etat])));
    expect(etats.boite2).toBe("gagnee");
    expect(etats.boite5).toBe("gagnee");
    expect(etats.boite6).toBe("a-gagner");
    expect(etats.boite3).toBe("silhouette");
    expect(album.rangees.find((r) => r.tete === "fonction-cube-racine").manque).toBe(1);
    expect(album.rangees.find((r) => r.tete === "resolution-graphique").manque).toBe(1);
  });

  // La règle du talon (PROCHAINE-TRANCHE.md du 16/12, 22 h, § 2.2) : au moins une brique gagnée,
  // au plus une à gagner. Avant M4c, « au plus deux à gagner » montrait des talons au-dessus de
  // rangées de deux où rien n'était gagné.
  it("le talon en bout de rangée : au moins une gagnée et au plus une à gagner ; invisible sinon", () => {
    // La première notion qui réclame « La parité d'une fonction » est un talon déclaré.
    const talon = quiReclame("parite-fonction")[0];
    expect(NOTIONS[talon].talon).toBe(true);
    expect(TALON_VISIBLE_A).toBe(1);
    expect(talonEnBoutDeRangee("parite-fonction", 0, 2).cle).toBe(talon);
    expect(talonEnBoutDeRangee("parite-fonction", 0, 2).phrase).toContain("c'est la prochaine");
    expect(talonEnBoutDeRangee("parite-fonction", 1, 1).phrase).toContain("tu es à 1 brique d'elle");
    expect(talonEnBoutDeRangee("parite-fonction", 2, 1)).toBe(null);   // deux à gagner : trop loin
    expect(talonEnBoutDeRangee("parite-fonction", 1, 0)).toBe(null);   // rien de gagné
    // Personne ne réclame « Image et antécédent » : pas de talon, même la rangée finie.
    expect(talonEnBoutDeRangee("image-antecedent", 0, 1)).toBe(null);
  });

  it("dans l'album : une rangée de deux sans rien de gagné ne montre rien", () => {
    // La rangée de boite7 (boite7 sur boite2) : rien de gagné, pas de talon (M4b en montrait un).
    const album = rangeesDeLIle(boite, []);
    expect(album.rangees.find((r) => r.tete === "parite-fonction").briques).toHaveLength(2);
    expect(album.rangees.find((r) => r.tete === "parite-fonction").talon).toBe(null);
    expect(album.rangees.every((r) => r.talon === null)).toBe(true);
  });

  it("dans l'album : une rangée de trois dont deux gagnées le montre ; une rangée finie le montre (« la prochaine »)", () => {
    // La rangée de boite6 : boite6, boite5, boite2. Deux gagnées, une à gagner.
    const presque = rangeesDeLIle(boite, ["boite5", "boite2"]).rangees.find((r) => r.tete === "fonction-cube-racine");
    expect(presque.briques).toHaveLength(3);
    expect(presque.manque).toBe(1);
    const suivante = quiReclame("fonction-cube-racine")[0];
    if (NOTIONS[suivante]?.talon) {
      expect(presque.talon?.cle).toBe(suivante);
      expect(presque.talon.aCombien).toBe(1);
    }
    // La rangée de boite7, entièrement gagnée : son talon, « la prochaine ».
    const finie = rangeesDeLIle(boite, ["boite7", "boite2"]).rangees.find((r) => r.tete === "parite-fonction");
    expect(finie.manque).toBe(0);
    expect(finie.talon?.cle).toBe(quiReclame("parite-fonction")[0]);
    expect(finie.talon.aCombien).toBe(0);
  });

  // Les talons qui PEUVENT se montrer en bout d'une rangée des îles des lots 1, 2, 3 et 5 : leur
  // nom tient sur une tranche (32 signes au plus), grâce au nom court s'il le faut.
  it("le nom de chaque talon qui peut se montrer dans les îles des lots 1, 2, 3 et 5 tient en 32 signes", () => {
    const iles = [...new Set(briques.map((carte) => carte.ile))];
    const vus = [];
    for (const ile of iles) {
      for (const r of rangeesDeLIle(CARTES.filter((carte) => carte.ile === ile), []).rangees) {
        const talon = talonEnBoutDeRangee(r.tete, 0, r.briques.length);
        if (talon) vus.push(talon);
      }
    }
    expect(vus.length).toBeGreaterThan(0);
    expect(vus.filter((talon) => [...talon.titre].length > NOM_DU_TENON_AU_PLUS).map((talon) => talon.cle + " : " + talon.titre)).toEqual([]);
    expect(nomCourt(NOTIONS["fonctions-hyperboliques"])).toBe("Fonctions hyperboliques");
  });

  it("les lignées de CARTES-POKEMON § 2 (la flèche, la chute, le son) se calculent depuis la carte des notions", () => {
    // La carte du collège descend de celle du primaire ; celle du lycée descend de celle du primaire
    // aussi. Mais la carte du lycée ne descend PAS de celle du collège : dans la carte des notions,
    // « Bout à bout » (tresor4) et « La flèche étirée » (tresor11) sont deux filles de « Trois pas à
    // l'est » (tresor2), de même pour la chute. Deux rangées, donc, pas une : c'est la carte qui décide.
    const descend = (haut, bas) => avantTout(notionPrincipale(haut).cle).includes(notionPrincipale(bas).cle);
    expect(descend("tresor4", "tresor2")).toBe(true);
    expect(descend("tresor11", "tresor2")).toBe(true);
    expect(descend("tresor11", "tresor4")).toBe(false);
    expect(descend("chute4", "chute2")).toBe(true);
    expect(descend("chute11", "chute2")).toBe(true);
    expect(descend("chute11", "chute4")).toBe(false);
    expect(descend("tambour4", "tambour1")).toBe(true);
    // Si l'île au trésor passait toute en briques : « Trois pas à l'est » (tresor2) est au bas de la
    // rangée où se trouve « La flèche étirée » (tresor11), et dans chaque rangée une brique est
    // toujours AU-DESSUS de ses ancêtres (la plus ancienne en bas), même quand la lignée a deux parents.
    const tresor = CARTES.filter((carte) => carte.ile === "tresor").map((carte) => ({ ...carte, moule: "brique" }));
    const album = rangeesDeLIle(tresor, []);
    const rangeeAvec = (etape) => album.rangees.find((r) => r.briques.some((b) => b.carte.etape === etape)).briques.map((b) => b.carte.etape);
    expect(rangeeAvec("tresor11")).toContain("tresor2");
    expect(rangeeAvec("tresor4")).toContain("tresor2");
    for (const r of album.rangees) {
      for (let i = 0; i < r.briques.length; i++) {
        for (let j = i + 1; j < r.briques.length; j++) expect(avantTout(r.briques[j].cle), `${r.briques[j].cle} au-dessous de ${r.briques[i].cle}`).not.toContain(r.briques[i].cle);
      }
    }
  });
});

describe("la vibration de l'emboîtement", () => {
  // Une fausse fenêtre : ce qu'il faut pour demander « moins d'animations ? » et pour vibrer.
  const fenetre = (moinsDAnimations, vibrer) => ({ matchMedia: () => ({ matches: moinsDAnimations }), navigator: vibrer === undefined ? {} : { vibrate: vibrer } });

  it("une fois, la durée du choc de l'atelier", () => {
    const appels = [];
    expect(vibrerAuContact(fenetre(false, (duree) => appels.push(duree)))).toBe(true);
    expect(appels).toEqual([VIBRATION_DE_L_EMBOITEMENT]);
    expect(VIBRATION_DE_L_EMBOITEMENT).toBe(25);
  });

  it("jamais chez qui a demandé moins d'animations ; rien non plus sans vibreur, ni s'il refuse", () => {
    const appels = [];
    expect(vibrerAuContact(fenetre(true, (duree) => appels.push(duree)))).toBe(false);
    expect(appels).toEqual([]);
    expect(vibrerAuContact(fenetre(false))).toBe(false);
    expect(vibrerAuContact(fenetre(false, () => { throw new Error("refusé"); }))).toBe(false);
    expect(vibrerAuContact(undefined)).toBe(false);
  });
});

describe("l'impression : A6, quatre par A4, les versos en miroir", () => {
  it("quatre par feuille ; au verso, les deux colonnes sont échangées", () => {
    expect(feuillesA6(["a", "b", "c", "d"])).toEqual([{ rectos: ["a", "b", "c", "d"], versos: ["b", "a", "d", "c"] }]);
  });

  it("une feuille incomplète garde ses cases vides, à la bonne place", () => {
    expect(feuillesA6(["a", "b", "c", "d", "e"])).toEqual([
      { rectos: ["a", "b", "c", "d"], versos: ["b", "a", "d", "c"] },
      { rectos: ["e", null, null, null], versos: [null, "e", null, null] },
    ]);
    expect(feuillesA6([])).toEqual([]);
  });
});

// ---- M2 : ce que la fabrique promet pour une carte au moule de la brique (§ 6 et § 10) ----
describe("les cartes « moule: brique » de la fabrique", () => {
  // Les clés du registre des crédits d'images : la première colonne de son tableau.
  const registre = readFileSync(new URL("../../CREDITS-IMAGES.md", import.meta.url), "utf8");
  const clesDuRegistre = [...registre.matchAll(/^\| `([^`]+)` \|/gm)].map(([, cle]) => cle);

  it("M4a à M4e, P1 à P5 : les soixante cartes de seconde et les trente-trois de première sont des briques ; les autres gardent l'ancien moule", () => {
    expect(briques.map((carte) => carte.etape).sort()).toEqual([...M4A, ...M4B, ...M4C, ...M4D, ...M4E, ...P1, ...P2, ...P3, ...P4A, ...P4B, ...P5, ...COURANT].sort());
    expect(CARTES.filter((carte) => carte.moule !== undefined && carte.moule !== "brique")).toEqual([]);
  });

  it("M4a : La boîte noire est la première île entièrement en briques ; Sous zéro et les autres restent mêlées", () => {
    expect(ileToutEnBriques(CARTES.filter((carte) => carte.ile === "boite"))).toBe(true);
    for (const ile of ["zero", "racine", "recette", "balance", "robot", "tambour", "rayon", "tresor", "compas", "des", "sondage", "python", "tableau", "coeur", "douzaine", "chute", "chaud", "circuit", "geants", "tri", "carbone"]) expect(ileToutEnBriques(CARTES.filter((carte) => carte.ile === ile)), ile).toBe(false);
    // Son album n'a plus de grille : toutes ses cartes sont rangées par lignée.
    expect(rangeesDeLIle(CARTES.filter((carte) => carte.ile === "boite"), []).grille).toEqual([]);
  });

  it("M4a : l'en-tête dit la classe de la CARTE, « Lycée · seconde », jamais celle de sa notion", () => {
    // Depuis P1 (17/12), les cartes de première disent « Lycée · première ».
    const attendu = (etape) => (etape === "alternatif2" ? "Lycée · première" : COURANT.includes(etape) ? "Lycée · terminale" : [...P1, ...P2, ...P3, ...P4A, ...P4B, ...P5].includes(etape) ? "Lycée · première" : "Lycée · seconde");
    for (const carte of briques) expect(briqueDeLaCarte(carte).niveau, carte.etape).toBe(attendu(carte.etape));
    // « Le portrait de la machine » : sa notion est du cycle 4, la carte est de seconde.
    expect(notionPrincipale("boite2").cycle).toBe("C4");
    expect(classeDeLaCarte(CARTES.find((carte) => carte.etape === "boite2"))).toBe("seconde");
  });

  it("M4a : les cinq formules sont celles des règles, et KaTeX sait les écrire", () => {
    const formules = Object.fromEntries(briques.filter((carte) => carte.formule).map((carte) => [carte.etape, carte.formule]));
    expect(formules).toEqual({ boite8: "(x-2)(x+3)", zero9: "|a-b|", balance8: "x^2 = a", recette9: "\\times 1{,}2", robot11: "A \\cap B \\qquad A \\cup B",
      tambour2: "f = \\frac{1}{T}", rayon9: "n_1 \\sin i_1 = n_2 \\sin i_2",
      tresor7: "xy' - x'y = 0", tresor11: "\\|\\vec u\\| = \\sqrt{x^2 + y^2}", tresor12: "ax + by + c = 0",
      des11: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)",
      tableau10: "^{14}_{6}\\text{C}", coeur10: "E = mc^2", douzaine2: "n = \\dfrac{N}{N_A}", douzaine3: "m = n \\times M", douzaine4: "C = \\dfrac{n}{V}",
      chaud13: "Q = m \\times L", circuit13: "U = R \\times I", sondage10: "\\bar{x} = \\dfrac{\\sum n_i x_i}{\\sum n_i}",
      tresor13: "\\det(\\vec u, \\vec v) = ad - bc",
      pente3: "f'(a)=\\lim_{h\\to 0}\\dfrac{f(a+h)-f(a)}{h}", pente4: "(x^n)'=n\\,x^{\\,n-1}", pente5: "f'(x)>0 \\Rightarrow f \\text{ croissante}",
      pente6: "f'(x)=0", chute6: "a=\\dfrac{\\mathrm{d}v}{\\mathrm{d}t}=v'(t)",
      roue2: "180^\\circ = \\pi\\ \\text{rad}", roue3: "M=(\\cos x\\,;\\,\\sin x)", roue4: "\\cos\\dfrac{\\pi}{4}=\\sin\\dfrac{\\pi}{4}=\\dfrac{\\sqrt2}{2}",
      roue5: "\\cos^2 x+\\sin^2 x=1", roue6: "f(x+T)=f(x)", roue7: "f(x)=a\\sin(bx+c)",
      // La chimie au propre (18/12) : les symboles des éléments en romain, \mathrm ; n reste en italique.
      tableau11: "\\mathrm{H}^{\\delta+}\\!-\\!\\mathrm{Cl}^{\\delta-}", carbone2: "\\mathrm{C}_n\\mathrm{H}_{2n+2}", carbone3: "\\mathrm{C_4H_{10}}",
      carbone4: "\\mathrm{CH_3\\!-\\!CH_2\\!-\\!CH_3}", carbone5: "-\\mathrm{OH},\\ -\\mathrm{COOH},\\ -\\mathrm{NH_2}",
      // P4b (18/12) : les formules du brief ; l'électron des deux formules de la rouille est écrit droit, \mathrm{e}.
      douzaine7: "n_i = n_{i,0} \\pm \\nu_i\\,x", douzaine8: "C_A\\,V_A = C_B\\,V_B", douzaine10: "n = \\dfrac{V}{V_m}",
      rouille6: "\\mathrm{Red} \\rightleftharpoons \\mathrm{Ox} + n\\,\\mathrm{e}^-", rouille7: "\\mathrm{Ox} + n\\,\\mathrm{e}^- \\rightleftharpoons \\mathrm{Red}",
      chou8: "\\mathrm{AH} \\rightleftharpoons \\mathrm{A^-} + \\mathrm{H^+}", vite7: "E = m \\times P_c",
      // P3 (19/12, sans brief) : les formules de Claude Code.
      escaliers9: "u_{n+1} = f(u_n)", boule5: "\\exp' = \\exp,\\quad \\exp(0) = 1", balance9: "X^2 - SX + P = 0",
      tresor8: "\\vec u \\cdot \\vec v = xx' + yy'", tresor9: "(x-a)^2 + (y-b)^2 = r^2", des7: "P_A(B) = \\dfrac{P(A \\cap B)}{P(A)}",
      des10: "E(X) = \\sum x_i\\,p_i",
      // P5 (19/12) : les formules du brief.
      chaud9: "\\Delta U = W + Q", circuit11: "U_2 = U\\,\\dfrac{R_2}{R_1 + R_2}", charges1: "\\vec{E} = \\dfrac{\\vec{F}}{q}",
      // Le courant qui tourne (22/12, OCEAN-APPLIQUE-COURANT.md) : les formules de Claude Code.
      alternatif1: "u(t) = \\hat{U}\\,\\sin(\\omega t + \\varphi), \\quad f = \\dfrac{1}{T}", alternatif2: "U = \\dfrac{\\hat{U}}{\\sqrt{2}}",
      alternatif3: "P = UI\\cos\\varphi",
      alternatif4: "\\underline{U} = \\hat{U}\\,e^{\\,j\\varphi}",
      alternatif5: "a\\cos\\omega t + b\\sin\\omega t = A\\cos(\\omega t - \\theta)" });
    // Dans une formule de chimie, aucun symbole d'élément ne reste en italique : KaTeX écrit en italique
    // (classe « mathnormal ») toute lettre hors de \mathrm. Seule la variable n de CₙH₂ₙ₊₂ y a droit. Le δ des
    // charges partielles n'est pas un élément : il garde l'écriture des lettres grecques.
    for (const etape of ["tableau11", "carbone2", "carbone3", "carbone4", "carbone5"]) {
      const italiques = [...katex.renderToString(formules[etape]).matchAll(/class="mord mathnormal(?: mtight)?"[^>]*>([^<]*)</g)]
        .map(([, lettre]) => lettre).filter((lettre) => /[A-Za-z]/.test(lettre));
      expect(italiques, etape).toEqual(etape === "carbone2" ? ["n", "n"] : []);
    }
    for (const [etape, latex] of Object.entries(formules)) {
      const rendu = katex.renderToString(latex, { throwOnError: true });
      expect(rendu, etape).toContain("katex");
    }
  });

  it("M4a : aucune brique ne porte d'image (elles viendront après, choisies par Jérôme)", () => {
    expect(briques.filter((carte) => carte.image !== undefined)).toEqual([]);
  });

  // M4d : six textes du lot 4 dépassent les longueurs du moule ; Jérôme a décidé le 17/12 de les garder mot pour mot,
  // tels que claude.ai les a écrits (journal 2026-12-17-brique-m4d.md). Ils sont listés ici, avec leur longueur, pour
  // que la liste ne grandisse pas en silence ; aucun autre texte ne dépasse.
  // M4e : le brief du 17/12 à 12 h 10 demande de garder ses textes et de lister nommément ceux qui dépassent.
  const RESUMES_LONGS_ADMIS = { tableau7: 170, coeur9: 161, douzaine3: 178, douzaine4: 162, douzaine6: 161, douzaine9: 184,
    circuit13: 163, robot13: 167, tresor13: 162, chute12: 163, circuit14: 161, tri13: 163, carbone12: 165, robot10: 166 };   // (douzaine8, admis à 166 en P4b, raccourci à 147 le 18/12 par claude.ai)
  const ADRESSES_LONGUES_ADMISES = { coeur9: 147, douzaine3: 144,
    circuit12: 145, balance11: 164, robot13: 155, chute12: 148, circuit14: 144, carbone12: 149, robot10: 145,
    // P2 : deux adresses du brief, gardées mot pour mot.
    roue5: 144, roue7: 149 };
  it("une brique a un résumé et une adresse, aux longueurs du moule (sauf les textes admis des lots 4 et 6 à 9)", () => {
    for (const carte of briques) {
      expect(carte.resume, carte.etape).toMatch(/\S/);
      expect(carte.adresse, carte.etape).toMatch(/\S/);
      expect([...carte.resume].length, carte.etape + " : résumé").toBeLessThanOrEqual(RESUMES_LONGS_ADMIS[carte.etape] ?? LONGUEURS.resume);
      expect([...carte.adresse].length, carte.etape + " : adresse").toBeLessThanOrEqual(ADRESSES_LONGUES_ADMISES[carte.etape] ?? LONGUEURS.adresse);
      if (carte.pastille) expect([...carte.pastille].length, carte.etape + " : pastille").toBeLessThanOrEqual(LONGUEURS.pastille);
    }
  });

  // LES RÈGLES TROP LONGUES (réponse 2 du 16/12, 20 h 15). 330 signes pour une carte nouvelle ; une
  // carte écrite avant le moule va jusqu'à 410, et celles qui dépassent 330 sont listées ici, pour que
  // la liste ne grandisse pas en silence. Les règles sont gelées et justes : on ne les raccourcit pas.
  // Le verso réduit son corps cran par cran, et essais/brique.py vérifie qu'aucune ne déborde.
  const REGLES_LONGUES_ADMISES = [
    "boite2", "boite3", "boite4", "boite5", "boite8", "boite9", "zero8", "robot11", "robot12",
    // M4b
    "tambour3", "tambour4", "tambour5", "tambour7", "rayon10", "rayon11", "rayon14",
    // M4c
    "tresor7", "sondage9",
    // M4e
    "carbone12",
  ];
  it("une règle de brique tient en 330 signes, sauf celles, listées, d'avant le moule ; aucune ne dépasse 410", () => {
    const longues = briques.filter((carte) => [...carte.regle].length > LONGUEURS.regle).map((carte) => carte.etape);
    expect(longues.sort()).toEqual(REGLES_LONGUES_ADMISES.slice().sort());
    for (const carte of briques) expect([...carte.regle].length, carte.etape).toBeLessThanOrEqual(LONGUEURS.regleExistante);
  });

  it("la nature de sa notion principale existe ; ses tenons du bas sont les « avant » de la notion", () => {
    for (const carte of briques) {
      const brique = briqueDeLaCarte(carte);
      expect(NATURES, carte.etape).toContain(brique.nature.cle);
      expect(brique.reclame.map((t) => t.cle), carte.etape).toEqual(brique.notion.avant.slice(0, TENONS_AU_PLUS.reclame));
    }
  });

  it("une image, si elle est là, est au registre des crédits ; une formule est un texte", () => {
    expect(clesDuRegistre.length).toBeGreaterThanOrEqual(6);
    expect(clesDuRegistre).toContain("hooke-1678-planche-ressorts");
    for (const carte of CARTES) {
      if (carte.image !== undefined) expect(clesDuRegistre, carte.etape).toContain(carte.image);
      if (carte.formule !== undefined) expect(carte.formule, carte.etape).toMatch(/\S/);
    }
  });

  // Le résumé s'écrit en clair, sans LaTeX ni puissance tapée au clavier. Les résumés de M4a, écrits
  // par claude.ai, portent de petites égalités lisibles (« |−3| = 3 », « f(−x) = f(x) ») : on les garde,
  // mot pour mot (PROCHAINE-TRANCHE.md du 16/12, 19 h 30, § 2.1).
  it("un résumé ne porte pas de LaTeX : ni barre oblique inverse, ni accent circonflexe", () => {
    for (const carte of briques) expect(carte.resume, carte.etape).not.toMatch(/[\\^]/);
  });
});

// La rangée repliée (PROCHAINE-TRANCHE.md du 16/12, 20 h 15, réponse 3, tranche M4b).
describe("la rangée repliée", () => {
  const cartesDeLaBoite = CARTES.filter((c) => c.ile === "boite");
  const { rangees } = rangeesDeLIle(cartesDeLaBoite, []);

  it("par défaut, aucune rangée n'est dépliée", () => {
    expect(rangeesDeplieesAuDepart(rangees, null)).toEqual([]);
    expect(rangeesDeplieesAuDepart(rangees, "boite2")).toEqual([]);   // boite2 n'est en tête d'aucune rangée
  });

  it("la rangée de la brique fraîchement gagnée arrive dépliée, et elle seule", () => {
    const tete = rangees.find((r) => seReplie(r));
    expect(rangeesDeplieesAuDepart(rangees, tete.briques[0].carte.etape)).toEqual([tete.tete]);
  });

  it("une rangée d'une seule brique n'a rien à replier", () => {
    const seule = rangees.find((r) => r.briques.length === 1);
    expect(seule).toBeDefined();
    expect(seReplie(seule)).toBe(false);
    expect(rangeesDeplieesAuDepart(rangees, seule.briques[0].carte.etape)).toEqual([]);
  });

  it("une seule rangée dépliée à la fois : déplier l'une replie l'autre ; toucher de nouveau replie", () => {
    expect(basculerLaRangee([], "a")).toEqual(["a"]);
    expect(basculerLaRangee(["a"], "b")).toEqual(["b"]);
    expect(basculerLaRangee(["a"], "a")).toEqual([]);
    expect(basculerLaRangee(["a", "b"], "c")).toEqual(["c"]);   // la démonstration en déplie deux
  });
});

// L'en-tête des cartes, réglé par le parent (réponse 5 du 16/12, 20 h 15).
describe("l'en-tête des cartes : la classe, le cycle, les deux, rien", () => {
  const boite2 = CARTES.find((c) => c.etape === "boite2");     // une carte de seconde, une notion du cycle 4
  const boite9 = CARTES.find((c) => c.etape === "boite9");     // une carte de seconde, une notion de seconde
  it("par défaut, la classe de la carte", () => {
    expect(briqueDeLaCarte(boite2).niveau).toBe("Lycée · seconde");
    expect(briqueDeLaCarte(boite2, "classe").niveau).toBe("Lycée · seconde");
  });
  it("le cycle : celui de la notion", () => {
    expect(briqueDeLaCarte(boite2, "cycle").niveau).toBe("Lycée · cycle 4");
    expect(briqueDeLaCarte(boite9, "cycle").niveau).toBe("Lycée · seconde");
  });
  it("les deux : la classe puis le cycle, une seule fois s'ils disent la même chose", () => {
    expect(briqueDeLaCarte(boite2, "les-deux").niveau).toBe("Lycée · seconde · cycle 4");
    expect(briqueDeLaCarte(boite9, "les-deux").niveau).toBe("Lycée · seconde");
  });
  it("rien : l'en-tête n'a plus que l'île et les étoiles", () => {
    expect(briqueDeLaCarte(boite2, "rien").niveau).toBe("");
    expect(briqueDeLaCarte(boite2, "rien").etoiles).toBe(3);
  });
});
