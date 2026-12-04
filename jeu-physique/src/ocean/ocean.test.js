// Les essais de l'océan : les comptes, les noms d'étapes, les cartes.
import { describe, it, expect } from "vitest";
import { MERS, ARCHIPELS, ILES } from "./catalogue.js";
import { CARTES, FORMES } from "./cartes.js";
import { FIGURES, DEGRADES } from "./figures.js";
import { LIGNES, EPISODE } from "../carte/episodes.js";
import { REGIONS, ilesDeLaRegion } from "../carte/monde.js";
import {
  ILE, ARCHIPEL, NIVEAUX, NOMBRE_DE_CARTES, NOMS_DES_ETATS, estDansLeJeu, onYJoue, etatDeLIle, etapesDeLIle, cartesDeLIle, carteDeLEtape,
  formeDeLaCarte, cartesGagnees, bilanDesIles, archipelsDeLaMer, mersDeLOcean, compter, melanger,
  FAMILLES, CHAMPS, L_OCEAN, lieuDeDepart, filDuLieu,
} from "./ocean.js";

describe("le catalogue", () => {
  it("compte quatre mers, dont deux ouvertes", () => {
    expect(MERS.map((m) => m.cle)).toEqual(["ecole", "barre", "large", "machines"]);
    expect(mersDeLOcean().filter((m) => m.ouverte).map((m) => m.cle)).toEqual(["ecole", "machines"]);
  });

  it("compte trente-huit îles : les seize du jeu et vingt-deux en préparation", () => {
    expect(ILES).toHaveLength(38);
    expect(ILES.filter((i) => estDansLeJeu(i.cle)).map((i) => i.cle).sort()).toEqual(LIGNES.map((l) => l.cle).sort());
    expect(ILES.filter((i) => estDansLeJeu(i.cle))).toHaveLength(16);
    expect(ILES.filter((i) => !estDansLeJeu(i.cle))).toHaveLength(22);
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

  it("dessinée ne veut pas dire jouable : l'étoile de l'océan suit les étapes qui se jouent", () => {
    // Seize îles sont sur la carte du jeu. On joue sur huit d'entre elles : les sept
    // premières et « Les parts du gâteau ». Cinq îles des Nombres et les trois des Formes
    // sont dessinées, leurs étapes sont en construction.
    expect(ILES.filter((i) => onYJoue(i.cle)).map((i) => i.cle).sort())
      .toEqual([...ilesDeLaRegion("premieres").filter((ile) => ile.episodes.length > 0).map((ile) => ile.cle), "parts"].sort());
    expect(ILES.filter((i) => onYJoue(i.cle))).toHaveLength(8);
    expect(ILES.filter((i) => etatDeLIle(i.cle) === "dessinee").map((i) => i.cle)).toEqual([...ARCHIPEL.nombres.iles.filter((cle) => cle !== "parts"), "compas", "plein", "tresor"]);
    expect(ILES.filter((i) => etatDeLIle(i.cle) === "preparation")).toHaveLength(22);
    // Trois cas, un de chaque sorte.
    expect(etatDeLIle("air")).toBe("jouable");       // une seule étape construite suffit
    expect(etatDeLIle("parts")).toBe("jouable");     // cinq étapes sur huit
    expect(etatDeLIle("zero")).toBe("dessinee");
    expect(etatDeLIle("tresor")).toBe("dessinee");
    expect(etatDeLIle("balance")).toBe("preparation");
    // Chaque état a son mot à l'écran, et les trois mots sont différents.
    expect(Object.keys(NOMS_DES_ETATS).sort()).toEqual(["dessinee", "jouable", "preparation"]);
    expect(new Set(Object.values(NOMS_DES_ETATS)).size).toBe(3);
  });

  it("sur les îles des Nombres et des Formes, les titres du jeu sont égaux à ceux de l'océan", () => {
    for (const cle of [...ARCHIPEL.nombres.iles, "compas", "plein", "tresor"]) {
      const ligne = LIGNES.find((l) => l.cle === cle);
      expect(ligne.episodes.map((e) => e.titre), cle).toEqual(ILE[cle].etapes.map((e) => e.titre));
      // Et l'océan dit bien lesquelles se jouent : les cinq étapes du primaire des parts
      // du gâteau, aucune ailleurs.
      const construites = cle === "parts" ? ["parts1", "parts2", "parts3", "parts4", "parts5"] : [];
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

  it("a quatorze archipels habités : onze dans la mer d'école, trois dans celle des machines", () => {
    const habites = (mer) => archipelsDeLaMer(mer).filter((a) => a.iles.length > 0).length;
    expect(habites("ecole")).toBe(11);
    expect(habites("machines")).toBe(3);
    expect(habites("barre") + habites("large")).toBe(0);
  });

  it("compte les îles dans la brume", () => {
    const brume = Object.fromEntries(mersDeLOcean().map((m) => [m.cle, m.brume]));
    expect(brume).toEqual({ ecole: 7, barre: 3, large: 27, machines: 7 });
  });

  it("donne à chaque île en préparation de quoi remplir sa fiche", () => {
    for (const ile of ILES.filter((i) => !estDansLeJeu(i.cle))) {
      for (const champ of ["nom", "symbole", "couleur", "sous", "idee", "jeu", "famille"]) expect(ile[champ], ile.cle + " " + champ).toBeTruthy();
      expect(["atelier", "serie", "mini"], ile.cle).toContain(ile.famille);
      expect(ile.etapes.length, ile.cle).toBeGreaterThanOrEqual(7);
    }
  });
});

describe("les étapes", () => {
  it("compte 229 étapes sur les îles en préparation", () => {
    const enPreparation = ILES.filter((i) => !estDansLeJeu(i.cle)).map((i) => i.cle);
    expect(bilanDesIles(enPreparation)).toMatchObject({ iles: 22, dansLeJeu: 0, etapes: 229, construites: 0, cartes: 63 });
  });

  it("compte 145 étapes sur les îles du jeu, dont 62 se jouent", () => {
    const duJeu = ILES.filter((i) => estDansLeJeu(i.cle)).map((i) => i.cle);
    expect(bilanDesIles(duJeu)).toMatchObject({ iles: 16, dansLeJeu: 16, etapes: 145, construites: 62, cartes: 43 });
  });

  it("nomme les étapes d'une île en préparation par sa clé et leur rang", () => {
    const etapes = etapesDeLIle("balance");
    expect(etapes.map((e) => e.nom)).toEqual(["balance1", "balance2", "balance3", "balance4", "balance5", "balance6", "balance7", "balance8", "balance9"]);
    expect(etapes[1]).toEqual({ nom: "balance2", numero: "2", etiquette: null, titre: "La même chose des deux côtés", notion: "résoudre ax + b = c", niveau: "P", construite: false });
  });

  it("une île passée de l'océan à la carte garde les mêmes noms d'étapes, la notion et le niveau", () => {
    // « Les parts du gâteau » était en préparation jusqu'au 2 décembre 2026. Ses étapes
    // se lisent maintenant dans le jeu : rien ne doit avoir changé pour qui les regarde,
    // sauf que les cinq du primaire se jouent.
    const etapes = etapesDeLIle("parts");
    expect(etapes.map((e) => e.nom)).toEqual(["parts1", "parts2", "parts3", "parts4", "parts5", "parts6", "parts7", "parts8"]);
    expect(etapes[1]).toEqual({ nom: "parts2", numero: "2", etiquette: null, titre: "Deux pizzas, la même faim", notion: "les fractions égales", niveau: "P", construite: true });
    expect(etapes.map((e) => e.construite)).toEqual([true, true, true, true, true, false, false, false]);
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
    expect(air.filter((e) => e.construite).map((e) => e.nom)).toEqual(["air1"]);
    expect(air[0].niveau).toBe("P");
  });

  it("connaît le nom de chaque niveau employé", () => {
    for (const ile of ILES) for (const etape of etapesDeLIle(ile.cle)) if (etape.niveau !== null) expect(NIVEAUX[etape.niveau], etape.nom).toBeTruthy();
  });
});

describe("les cartes", () => {
  it("compte 106 cartes, sur trente-deux îles", () => {
    expect(NOMBRE_DE_CARTES).toBe(106);
    expect(new Set(CARTES.map((c) => c.ile)).size).toBe(32);
    expect(cartesDeLIle("parts")).toHaveLength(5);
    expect(cartesDeLIle("ressort")).toHaveLength(0);
  });

  it("accroche chaque carte à une étape du primaire qui porte son titre", () => {
    for (const carte of CARTES) {
      const etape = etapesDeLIle(carte.ile).find((e) => e.nom === carte.etape);
      expect(etape, carte.etape).toBeDefined();
      expect(etape.titre, carte.etape).toBe(carte.titre);
      expect(etape.niveau, carte.etape).toBe("P");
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

  it("ne pose jamais deux fois la même forme d'humour sur une île", () => {
    for (const ile of ILES) {
      const formes = cartesDeLIle(ile.cle).map((c) => c.forme);
      expect(new Set(formes).size, ile.cle).toBe(formes.length);
    }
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
    expect(bilanDesIles(["air", "parts"], ["air1"])).toEqual({ iles: 2, dansLeJeu: 2, etapes: 20, construites: 6, cartes: 10, gagnees: 1 });
    expect(bilanDesIles(["air", "balance"], ["air1"])).toEqual({ iles: 2, dansLeJeu: 1, etapes: 21, construites: 1, cartes: 7, gagnees: 1 });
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
