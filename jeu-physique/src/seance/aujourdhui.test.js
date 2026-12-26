// Les essais du compositeur de la journée (« Aujourd'hui », V2-C, 18 décembre 2026) : la découverte est la
// prochaine étape non traversée, l'alternance maths / physique-chimie, au plus trois révisions, rien
// d'imposé, et jamais une étape cachée.
import { describe, it, expect, afterEach } from "vitest";
import {
  journeeDe, jourLocal, disciplineDuJour, competenceLaPlusFragile, parcoursDeLaClasse, prochaineEtape, seJoueIci, cycleDeLaClasse, REVISIONS_PAR_JOUR,
  etapesDeLaSeance, aSaHauteur, cycleDeLEtape, SEANCE_FINIE,
  programmeDuJour, gabaritsEntrainables, entrainablesDe, notionAcquise, SEUIL_FRAGILE, entrainementDuJour,
} from "./aujourdhui.js";
import { VECTEURS, QUATRIEME, PHYSIQUE_SECONDE, GABARIT_DE_LA_SEANCE, CE2 } from "./programmes.js";
import { etapesDuParcours, PARCOURS, PARCOURS_EN_PREPARATION } from "../parcours/parcours.js";
import { masquerLesEtapesEnPreparation, ETAPES_EN_PREPARATION } from "../carte/chantiers.js";
import { COMPETENCES_DE_LA_SEANCE } from "./seance.js";

const JEUDI = new Date(2026, 11, 18, 10);      // le 18 décembre 2026, à 10 h, à l'heure de l'appareil
const VENDREDI = new Date(2026, 11, 19, 10);
// Une étape traversée il y a longtemps : sa carte est due aujourd'hui (une carte gagnée revient le lendemain).
const traversee = (etape) => ({ fait: "etape-traversee", sur: etape, quand: "2026-12-01T10:00:00.000Z" });

afterEach(() => masquerLesEtapesEnPreparation(false));

// L'entraînement du jour, une seule source pour « Aujourd'hui » et la carte des portes (25/12/2026).
describe("entrainementDuJour", () => {
  it("est celui de la journée, pour chaque classe ; le chapitre du moment d'abord ; null sans programme", () => {
    const faits = [{ fait: SEANCE_FINIE, sur: "vecteurs:7/10", quand: "2026-12-17T10:00:00.000Z" }];
    for (const enfant of [{ classe: "2nde" }, { classe: "4e" }, { classe: "CE2" }, { classe: "4e", chapitres: { "4e-puissances": "en-ce-moment" } }]) {
      expect(entrainementDuJour(enfant, { faits, maintenant: JEUDI })).toEqual(journeeDe(enfant, { faits, maintenant: JEUDI }).entrainement);
    }
    expect(entrainementDuJour({ classe: "4e", chapitres: { "4e-puissances": "en-ce-moment" } }, { maintenant: JEUDI }).programme).toBe("4e-puissances");
    expect(entrainementDuJour({ classe: "CE2" }, { maintenant: JEUDI }).nomDuProgramme).toBe(CE2.nom);
    // En 2nde, un seul programme, celui du jour : la physique, si les vecteurs ont été travaillés la veille.
    expect(entrainementDuJour({ classe: "2nde" }, { faits, maintenant: JEUDI }).programme).toBe(PHYSIQUE_SECONDE.cle);
    expect(entrainementDuJour({ classe: "6e" }, { maintenant: JEUDI })).toBe(null);
    expect(() => entrainementDuJour({ classe: "4e" }, {})).toThrow(TypeError);
  });
});

describe("la découverte", () => {
  it("est la prochaine étape non traversée du parcours de la classe, dans l'ordre", () => {
    const [maths] = parcoursDeLaClasse("2nde");
    const ordre = etapesDuParcours(maths).filter(seJoueIci);
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI }).decouverte.etape).toBe(ordre[0]);
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: [ordre[0]] }).decouverte.etape).toBe(ordre[1]);
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: [ordre[0], ordre[1]] }).decouverte.etape).toBe(ordre[2]);
  });

  it("dit ce que l'écran montre : le titre, l'île, la nature", () => {
    const { decouverte } = journeeDe({ classe: "2nde" }, { maintenant: JEUDI });
    expect(decouverte).toMatchObject({ etape: "racine5", nomDeLIle: expect.any(String), titre: expect.any(String) });
    expect(decouverte.nature.nom).toMatch(/^un(e)? /);
  });

  it("saute une étape dont un prérequis de son cycle n'est pas traversé, mais pas pour un prérequis d'un cycle antérieur", () => {
    expect(cycleDeLaClasse("2nde")).toBe("2de");
    expect(cycleDeLaClasse("4e")).toBe("C4");
    // Un élève de 2nde connaît le collège : sa première découverte est la première étape du parcours.
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI }).decouverte.etape).toBe("racine5");
    // En 4e, zero5 réclame une notion du cycle 4 que zero1 à zero4 enseignent : tant qu'elles ne sont pas
    // traversées, on la saute ; une fois traversées, c'est elle.
    expect(etapesDuParcours(parcoursDeLaClasse("4e")[0])[0]).toBe("zero5");
    expect(prochaineEtape(["zero5", "zero6"], [], "C4")).toBe("zero6");
    expect(prochaineEtape(["zero5", "zero6"], ["zero1", "zero2", "zero3", "zero4"], "C4")).toBe("zero5");
  });

  it("alterne un jour sur deux entre les maths et la physique-chimie ; le même jour, la journée ne change pas", () => {
    const premier = journeeDe({ classe: "2nde" }, { maintenant: JEUDI });
    expect(premier.discipline).toBe("maths");
    const hier = { jour: jourLocal(JEUDI), discipline: premier.discipline };
    // Le même jour : la même discipline, la même découverte.
    expect(journeeDe({ classe: "2nde" }, { maintenant: new Date(2026, 11, 18, 21), hier }).decouverte.etape).toBe(premier.decouverte.etape);
    // Le lendemain : l'autre discipline.
    const lendemain = journeeDe({ classe: "2nde" }, { maintenant: VENDREDI, hier });
    expect(lendemain.discipline).toBe("physique-chimie");
    expect(etapesDuParcours(parcoursDeLaClasse("2nde")[1])).toContain(lendemain.decouverte.etape);
    // Et le surlendemain, de nouveau les maths.
    expect(journeeDe({ classe: "2nde" }, { maintenant: new Date(2026, 11, 20, 10), hier: { jour: jourLocal(VENDREDI), discipline: "physique-chimie" } }).discipline).toBe("maths");
  });

  it("disciplineDuJour : quand une discipline n'a plus rien à proposer, on reste sur l'autre", () => {
    expect(disciplineDuJour(["maths"], { jour: "2026-12-17", discipline: "maths" }, "2026-12-18")).toBe("maths");
    expect(disciplineDuJour([], null, "2026-12-18")).toBeNull();
  });

  it("ne propose jamais une étape cachée aux enfants", () => {
    masquerLesEtapesEnPreparation(true);
    expect(ETAPES_EN_PREPARATION.length).toBeGreaterThan(0);
    // Un élève de 1re : ses parcours sont en préparation, donc absents ; la suite de la carte ne passe pas
    // non plus par une étape cachée, même toutes les autres traversées.
    for (const p of PARCOURS_EN_PREPARATION) {
      const ordre = etapesDuParcours(p);
      const avantLesCachees = ordre.filter((e) => !ETAPES_EN_PREPARATION.includes(e));
      expect(ETAPES_EN_PREPARATION).not.toContain(prochaineEtape(ordre, avantLesCachees, "1re"));
    }
    expect(ETAPES_EN_PREPARATION).not.toContain(journeeDe({ classe: "1re" }, { maintenant: JEUDI })?.decouverte?.etape);
  });

  it("une classe sans parcours (la terminale) : la suite de la carte, à partir de la dernière île ouverte", () => {
    const journee = journeeDe({ classe: "Tle" }, { maintenant: JEUDI, dernier: "parts1", traverses: ["parts1"] });
    expect(journee.discipline).toBeNull();
    expect(journee.decouverte.ile).toBe("parts");
    expect(journee.decouverte.etape).not.toBe("parts1");
  });

  // LA SÉANCE COMMUNE (20 décembre 2026) : un enfant du primaire suivait la suite de la carte, sans
  // regarder son niveau (un CM2 recevait « Le lustre de Pise », de seconde). Il suit maintenant les deux
  // parcours de 6e, sans les étapes dont une notion dépasse le cycle 3.
  it("le primaire (CP à CM2) suit les parcours de 6e, sans jamais une étape au-dessus du cycle 3", () => {
    expect(cycleDeLaClasse("CE2")).toBe("C2");
    expect(cycleDeLaClasse("CP")).toBe("C2");
    expect(cycleDeLaClasse("CM2")).toBe("C3");
    for (const classe of ["CP", "CE1", "CE2", "CM1", "CM2"]) {
      expect(parcoursDeLaClasse(classe).map((p) => p.classe + "/" + p.champ), classe).toEqual(["6e/maths", "6e/physique-chimie"]);
      let traverses = [], hier = null;
      const vues = new Set();
      for (let jour = 0; jour < 60; jour += 1) {
        const maintenant = new Date(2026, 11, 21 + jour, 10);
        const journee = journeeDe({ classe }, { maintenant, traverses, hier });
        if (journee.decouverte === null) break;
        const etape = journee.decouverte.etape;
        expect(aSaHauteur(etape, "C3"), classe + " : " + etape + " (" + cycleDeLEtape(etape) + ")").toBe(true);
        expect(parcoursDeLaClasse(classe).some((p) => etapesDuParcours(p).includes(etape)), classe + " : " + etape).toBe(true);
        vues.add(etape);
        traverses = [...traverses, etape];
        hier = { jour: jourLocal(maintenant), discipline: journee.discipline };
      }
      // Les deux disciplines y passent, et au moins trente étapes de 6e sont à sa hauteur.
      expect(vues.size, classe).toBeGreaterThanOrEqual(30);
    }
    // Les étapes de 6e au-dessus du cycle 3 ne sont jamais proposées, même les autres traversées.
    const [maths] = parcoursDeLaClasse("CE2");
    const tropHautes = etapesDuParcours(maths).filter((e) => !aSaHauteur(e, "C3"));
    expect(tropHautes.length).toBeGreaterThan(0);
    const toutSaufElles = etapesDuParcours(maths).filter((e) => aSaHauteur(e, "C3"));
    const journee = journeeDe({ classe: "CE2" }, { maintenant: JEUDI, traverses: toutSaufElles, hier: { jour: "2026-12-17", discipline: "physique-chimie" } });
    expect(tropHautes).not.toContain(journee.decouverte?.etape);
  });

  it("l'étape du jour reste celle du jour, même traversée : elle est alors faite", () => {
    const premiere = journeeDe({ classe: "2nde" }, { maintenant: JEUDI });
    expect(premiere.decouverte.faite).toBe(false);
    const hier = { jour: jourLocal(JEUDI), discipline: premiere.discipline, decouverte: premiere.decouverte.etape };
    const apres = journeeDe({ classe: "2nde" }, { maintenant: new Date(2026, 11, 18, 16), hier, traverses: [premiere.decouverte.etape] });
    expect(apres.decouverte.etape).toBe(premiere.decouverte.etape);
    expect(apres.decouverte.faite).toBe(true);
    // Le lendemain, une autre étape, à faire.
    const lendemain = journeeDe({ classe: "2nde" }, { maintenant: VENDREDI, hier, traverses: [premiere.decouverte.etape] });
    expect(lendemain.decouverte.etape).not.toBe(premiere.decouverte.etape);
    expect(lendemain.decouverte.faite).toBe(false);
    // Une étape retenue qui ne se joue plus (cachée depuis) n'est pas gardée.
    masquerLesEtapesEnPreparation(true);
    const cachee = ETAPES_EN_PREPARATION[0];
    const recomposee = journeeDe({ classe: "2nde" }, { maintenant: JEUDI, hier: { ...hier, decouverte: cachee } });
    expect(recomposee.decouverte.etape).not.toBe(cachee);
  });

  // LA PRÉ-VERSION V2 (20 décembre 2026, PROCHAINE-TRANCHE.md partie D) : les trois classes des garçons,
  // telles que les dit leur compte sur le serveur (Côme « 2nde », Saul « 4e », Lélio « CM2 »). Quarante
  // jours de découvertes, chacune traversée : jamais une étape cachée (le contenu de première). Une étape
  // du primaire ou du collège que seul un parcours de première cite reste montrée (v1, air6… : voir
  // ETAPES_EN_PREPARATION dans src/carte/chantiers.js). Depuis la séance commune (20/12), le primaire
  // (Lélio passe en CE2) lit les parcours de 6e.
  it("pré-version V2 : 2nde et 4e lisent leur parcours, CM2 et CE2 ceux de 6e ; jamais la première", () => {
    masquerLesEtapesEnPreparation(true);
    const sixieme = ["6e/maths", "6e/physique-chimie"];
    const attendu = { "2nde": ["2de/maths", "2de/physique-chimie"], "4e": ["4e/maths", "4e/physique-chimie"], CM2: sixieme, CE2: sixieme };
    for (const [classe, parcours] of Object.entries(attendu)) {
      const siens = parcoursDeLaClasse(classe);
      expect(siens.map((p) => p.classe + "/" + p.champ)).toEqual(parcours);
      for (const p of siens) {
        expect(PARCOURS).toContain(p);
        expect(PARCOURS_EN_PREPARATION).not.toContain(p);
      }
      let traverses = [];
      for (let jour = 0; jour < 40; jour += 1) {
        const journee = journeeDe({ classe }, { maintenant: new Date(2026, 11, 21 + jour, 10), traverses });
        const etape = journee.decouverte?.etape;
        expect(etape, classe + ", jour " + jour).toBeDefined();
        expect(ETAPES_EN_PREPARATION).not.toContain(etape);
        if (siens.length > 0) expect(siens.some((p) => etapesDuParcours(p).includes(etape)), classe + " : " + etape).toBe(true);
        traverses = [...traverses, etape];
      }
    }
  });

  it("veut l'heure, et ne joue rien", () => {
    expect(() => journeeDe({ classe: "2nde" }, {})).toThrow();
  });
});

describe("l'entraînement", () => {
  it("désigne « Ma séance » sur la compétence la plus fragile ; jamais pratiquée compte pour zéro", () => {
    expect(competenceLaPlusFragile({}).competence).toBe(COMPETENCES_DE_LA_SEANCE[0]);
    const comptes = Object.fromEntries(COMPETENCES_DE_LA_SEANCE.map((id) => [id, { justes: 9, sur: 10 }]));
    comptes["vec-milieu"] = { justes: 3, sur: 10 };
    expect(competenceLaPlusFragile(comptes)).toEqual({ competence: "vec-milieu", nom: expect.any(String) });
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, comptes }).entrainement).toMatchObject({ sorte: "seance", programme: "vecteurs", nomDuProgramme: "les vecteurs", competence: "vec-milieu", faite: false });
    expect(competenceLaPlusFragile({}, VECTEURS).competence).toBe("vec-coordonnees");
  });

  it("en 4e (Saul) : le calcul de 4e, en commençant par la valeur d'une puissance ; fait par une séance de 4e", () => {
    const journee = (faits) => journeeDe({ classe: "4e" }, { maintenant: JEUDI, faits });
    expect(journee([]).entrainement).toMatchObject({ sorte: "seance", programme: "quatrieme", nomDuProgramme: "le calcul de 4e", competence: "pui-valeur", faite: false });
    const seance = (sur) => ({ fait: SEANCE_FINIE, sur, quand: new Date(2026, 11, 18, 9).toISOString() });
    expect(journee([seance("vecteurs:10/10")]).entrainement.faite).toBe(false);
    expect(journee([seance("quatrieme:6/10")]).entrainement.faite).toBe(true);
  });

  it("en CE2 (Lélio), en CM1, en CM2 : la course aux maths, en commençant par les tables", () => {
    for (const classe of ["CE2", "CM1", "CM2"]) {
      expect(journeeDe({ classe }, { maintenant: JEUDI }).entrainement, classe).toMatchObject({ sorte: "seance", programme: "ce2", nomDuProgramme: "la course aux maths", competence: "ce2-table", faite: false });
    }
  });

  it("une classe sans programme n'a pas d'entraînement : la séance se fait sans lui", () => {
    for (const classe of ["CP", "CE1", "6e", "5e"]) expect(journeeDe({ classe }, { maintenant: JEUDI }).entrainement, classe).toBeNull();
  });

  it("est fait quand une séance de son programme est allée jusqu'au bilan aujourd'hui", () => {
    const seance = (quand, sur = "vecteurs:7/10") => ({ fait: SEANCE_FINIE, sur, quand: quand.toISOString() });
    const faite = (faits) => journeeDe({ classe: "2nde" }, { maintenant: JEUDI, faits }).entrainement.faite;
    expect(SEANCE_FINIE).toBe("seance-finie");
    expect(faite([])).toBe(false);
    expect(faite([seance(new Date(2026, 11, 18, 8))])).toBe(true);
    expect(faite([seance(new Date(2026, 11, 17, 20))])).toBe(false);
    expect(faite([seance(new Date(2026, 11, 18, 8), "quatrieme:10/10")])).toBe(false);
  });
});

describe("les révisions et le devoir", () => {
  it("au plus trois cartes dues, dans l'ordre de la boîte", () => {
    const etapes = ["boite1", "boite2", "boite3", "boite4", "boite5"];
    const { revisions } = journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: etapes, faits: etapes.map(traversee) });
    expect(REVISIONS_PAR_JOUR).toBe(3);
    expect(revisions).toEqual(["boite1", "boite2", "boite3"]);
  });

  it("moins de trois dues : moins de trois ; aucune : une liste vide, et la journée reste valide", () => {
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: ["boite1"], faits: [traversee("boite1")] }).revisions).toEqual(["boite1"]);
    const sansRien = journeeDe({ classe: "2nde" }, { maintenant: JEUDI });
    expect(sansRien.revisions).toEqual([]);
    expect(sansRien.decouverte).not.toBeNull();
    expect(sansRien.entrainement).not.toBeNull();
  });

  it("la révision est faite quand une carte a été revue aujourd'hui et qu'il n'en reste plus de due", () => {
    const revue = (carte, quand) => ({ fait: "carte-revisee", sur: carte, resultat: "su", quand: quand.toISOString() });
    // boite1 gagnée il y a longtemps, revue ce matin : elle n'est plus due.
    const faits = [traversee("boite1"), revue("boite1", new Date(2026, 11, 18, 8))];
    const journee = journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: ["boite1"], faits });
    expect(journee.revisions).toEqual([]);
    expect(journee.revisionFaite).toBe(true);
    // Rien de dû et rien de revu : pas « faite », il n'y avait rien.
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI }).revisionFaite).toBe(false);
  });

  it("après une remise à zéro dans la journée, ni la révision ni la séance d'avant ne comptent pour « faites »", () => {
    const ce_matin = (h) => new Date(2026, 11, 18, h).toISOString();
    const avant = [
      traversee("boite1"),
      { fait: "carte-revisee", sur: "boite1", resultat: "su", quand: ce_matin(8) },
      { fait: SEANCE_FINIE, sur: "vecteurs:9/10", quand: ce_matin(8) },
    ];
    const efface = { fait: "parcours-efface", sur: null, quand: ce_matin(9) };
    const avantLEffacement = journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: ["boite1"], faits: avant });
    expect(avantLEffacement.revisionFaite && avantLEffacement.entrainement.faite).toBe(true);
    const apres = journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: [], faits: [...avant, efface] });
    expect(apres.revisionFaite).toBe(false);
    expect(apres.entrainement.faite).toBe(false);
  });

  it("le devoir passe tel quel ; pour ce premier pas, il vaut null", () => {
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI }).devoir).toBeNull();
    const devoir = { titre: "Les vecteurs", series: 1 };
    expect(journeeDe({ classe: "2nde" }, { maintenant: JEUDI, devoir }).devoir).toBe(devoir);
  });
});

// L'ÉCRAN « TA SÉANCE » (la séance commune, 20 décembre 2026) : trois étapes numérotées, la suivante en
// avant ; « L'océan est à toi » quand il ne reste rien à faire.
describe("les trois étapes de la séance", () => {
  const journee = (champs) => ({ decouverte: null, entrainement: null, revisions: [], revisionFaite: false, ...champs });
  const decouverte = (faite) => ({ etape: "racine5", faite });
  const entrainement = (faite) => ({ sorte: "seance", programme: "vecteurs", faite });

  it("dans l'ordre : découvrir, s'entraîner, revoir ; la première à faire est la prochaine", () => {
    const s = etapesDeLaSeance(journee({ decouverte: decouverte(false), entrainement: entrainement(false), revisions: ["boite1"] }));
    expect(s.etapes.map((e) => e.cle)).toEqual(["decouvrir", "entrainer", "revoir"]);
    expect(s.etapes.map((e) => e.etat)).toEqual(["a-faire", "a-faire", "a-faire"]);
    expect(s.prochaine).toBe("decouvrir");
    expect(s.finie).toBe(false);
  });

  it("une étape faite passe la main à la suivante, même dans le désordre", () => {
    const s = etapesDeLaSeance(journee({ decouverte: decouverte(false), entrainement: entrainement(true), revisions: ["boite1"] }));
    expect(s.etapes.map((e) => e.etat)).toEqual(["a-faire", "faite", "a-faire"]);
    expect(s.prochaine).toBe("decouvrir");
    const t = etapesDeLaSeance(journee({ decouverte: decouverte(true), entrainement: entrainement(true), revisions: ["boite1"] }));
    expect(t.prochaine).toBe("revoir");
  });

  it("une étape sans rien à proposer ne compte pas : « rien »", () => {
    const s = etapesDeLaSeance(journee({ decouverte: decouverte(false) }));
    expect(s.etapes.map((e) => e.etat)).toEqual(["a-faire", "rien", "rien"]);
    const revue = etapesDeLaSeance(journee({ decouverte: decouverte(true), revisionFaite: true }));
    expect(revue.etapes.map((e) => e.etat)).toEqual(["faite", "rien", "faite"]);
  });

  it("tout fait, ou rien de prévu : la séance est finie, l'océan est à lui", () => {
    const toutFait = etapesDeLaSeance(journee({ decouverte: decouverte(true), entrainement: entrainement(true), revisionFaite: true }));
    expect(toutFait).toMatchObject({ prochaine: null, finie: true });
    const rienDePrevu = etapesDeLaSeance(journee({}));
    expect(rienDePrevu).toMatchObject({ prochaine: null, finie: true });
    expect(rienDePrevu.etapes.every((e) => e.etat === "rien")).toBe(true);
  });

  it("pareil pour les trois garçons : la même forme, quelle que soit la classe", () => {
    for (const classe of ["2nde", "4e", "CE2"]) {
      const s = etapesDeLaSeance(journeeDe({ classe }, { maintenant: JEUDI }));
      expect(s.etapes.map((e) => e.cle), classe).toEqual(["decouvrir", "entrainer", "revoir"]);
      expect(s.etapes[0].etat, classe).toBe("a-faire");
      expect(s.prochaine, classe).toBe("decouvrir");
    }
  });
});

describe("plusieurs programmes par classe : la physique de 2nde (V2-E·a, 22 décembre 2026)", () => {
  // Les comptes de l'hôte : chaque compétence d'un programme réussie « justes » fois sur dix.
  const reussies = (programme, justes) => Object.fromEntries(programme.competences.map((id) => [id, { justes, sur: 10 }]));
  const seance = (quand, sur) => ({ fait: SEANCE_FINIE, sur, quand: quand.toISOString() });
  // Côme a traversé les étapes qui enseignent les notions de 2de des onze gabarits.
  const TOUT_DECOUVERT = ["chaud13", "tambour2", "tambour6", "rayon9", "circuit12"];
  const journee = (champs) => journeeDe({ classe: "2nde" }, { maintenant: JEUDI, traverses: TOUT_DECOUVERT, ...champs });

  it("une notion de physique fragile, des vecteurs sûrs : la séance du jour est de physique", () => {
    const comptes = { ...reussies(VECTEURS, 10), ...reussies(PHYSIQUE_SECONDE, 9), "phy-poids": { justes: 4, sur: 10 } };
    expect(journee({ comptes }).entrainement).toMatchObject({ programme: "physique-2nde", nomDuProgramme: "la physique de 2nde", competence: "phy-poids", faite: false });
  });

  it("l'inverse : des vecteurs fragiles, la physique sûre, la séance est de vecteurs", () => {
    const comptes = { ...reussies(VECTEURS, 9), "vec-somme": { justes: 2, sur: 10 }, ...reussies(PHYSIQUE_SECONDE, 10) };
    expect(journee({ comptes }).entrainement).toMatchObject({ programme: "vecteurs", competence: "vec-somme" });
  });

  it("tout est fragile : le programme le moins récemment travaillé ; jamais travaillé passe avant ; à égalité, le premier", () => {
    expect(journee({}).entrainement.programme).toBe("vecteurs");
    // Hier, les vecteurs : aujourd'hui, la physique. Hier la physique : aujourd'hui les vecteurs.
    expect(journee({ faits: [seance(new Date(2026, 11, 17, 18), "vecteurs:6/10")] }).entrainement.programme).toBe("physique-2nde");
    expect(journee({ faits: [seance(new Date(2026, 11, 16, 18), "vecteurs:6/10"), seance(new Date(2026, 11, 17, 18), "physique-2nde:5/10")] }).entrainement.programme).toBe("vecteurs");
  });

  it("l'adaptatif mêle maths et physique sur plusieurs jours : chaque séance finie passe la main à l'autre programme", () => {
    const faits = [];
    const suite = [];
    for (let jour = 18; jour <= 23; jour++) {
      const maintenant = new Date(2026, 11, jour, 10);
      const { programme } = journeeDe({ classe: "2nde" }, { maintenant, faits, traverses: TOUT_DECOUVERT }).entrainement;
      suite.push(programme);
      faits.push(seance(new Date(2026, 11, jour, 17), `${programme}:6/10`));
    }
    expect(suite).toEqual(["vecteurs", "physique-2nde", "vecteurs", "physique-2nde", "vecteurs", "physique-2nde"]);
  });

  it("rien n'est fragile : le rappel, le moins récemment travaillé", () => {
    const comptes = { ...reussies(VECTEURS, 9), ...reussies(PHYSIQUE_SECONDE, 9) };
    expect(SEUIL_FRAGILE).toBe(0.8);
    expect(journee({ comptes, faits: [seance(new Date(2026, 11, 17, 18), "physique-2nde:9/10")] }).entrainement.programme).toBe("vecteurs");
  });

  it("une séance finie aujourd'hui fixe le programme du jour, « fait » ; une séance mêlée compte pour ses deux programmes", () => {
    const comptes = { ...reussies(VECTEURS, 10), "phy-poids": { justes: 0, sur: 10 } };
    // La physique est fragile, mais Côme a fini une séance de vecteurs ce matin : c'est celle du jour.
    expect(journee({ comptes, faits: [seance(new Date(2026, 11, 18, 8), "vecteurs:10/10")] }).entrainement).toMatchObject({ programme: "vecteurs", faite: true });
    expect(journee({ comptes, faits: [seance(new Date(2026, 11, 18, 8), "vecteurs+physique-2nde:8/10")] }).entrainement).toMatchObject({ programme: "vecteurs", faite: true });
    // Une séance d'un programme qui n'est pas de sa classe ne compte pas.
    expect(journee({ comptes, faits: [seance(new Date(2026, 11, 18, 8), "quatrieme:10/10")] }).entrainement).toMatchObject({ programme: "physique-2nde", faite: false });
  });

  it("programmeDuJour : null sans programme ; un seul programme, toujours lui", () => {
    expect(programmeDuJour([], { jour: "2026-12-18" })).toBeNull();
    expect(programmeDuJour([QUATRIEME], { jour: "2026-12-18" })).toMatchObject({ programme: QUATRIEME, competence: "pui-valeur", faite: false });
  });

  it("les autres classes n'ont toujours qu'un programme : la 4e, le CE2, la 1re", () => {
    expect(journeeDe({ classe: "4e" }, { maintenant: JEUDI }).entrainement.programme).toBe("quatrieme");
    expect(journeeDe({ classe: "CE2" }, { maintenant: JEUDI }).entrainement.programme).toBe("ce2");
    expect(journeeDe({ classe: "1re" }, { maintenant: JEUDI, faits: [seance(new Date(2026, 11, 17, 18), "vecteurs:6/10")] }).entrainement.programme).toBe("vecteurs");
  });
});

describe("le pont découverte → entraînement (CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md § 6)", () => {
  it("une notion du collège est connue d'un élève de 2nde ; une notion de 2de, seulement une fois découverte", () => {
    expect(notionAcquise("poids-masse", [], "2de")).toBe(true);
    expect(notionAcquise("signal-periodique", [], "2de")).toBe(false);
    expect(notionAcquise("signal-periodique", ["tambour2"], "2de")).toBe(true);
  });

  it("sans rien traversé, la physique de 2nde propose les gabarits du collège seulement", () => {
    const ids = gabaritsEntrainables(PHYSIQUE_SECONDE, [], "2nde");
    // L'écho (echo-sonar) est une notion du collège, comme la vitesse, le poids, la chute et la loi d'Ohm.
    expect(ids).toEqual(["phy-vitesse-moyenne", "phy-kmh-ms", "phy-poids", "phy-chute-hauteur", "phy-echo", "phy-ohm"]);
    for (const id of ids) expect(["C4", "C3"]).toContain(notionDe(id));
  });

  it("franchir une étape de découverte rend sa notion entraînable : tambour2 (le signal périodique) ouvre « Période et fréquence »", () => {
    expect(gabaritsEntrainables(PHYSIQUE_SECONDE, [], "2nde")).not.toContain("phy-frequence");
    expect(gabaritsEntrainables(PHYSIQUE_SECONDE, ["tambour2"], "2nde")).toContain("phy-frequence");
    expect(gabaritsEntrainables(PHYSIQUE_SECONDE, ["chaud13"], "2nde")).toContain("phy-fusion");
    expect(gabaritsEntrainables(PHYSIQUE_SECONDE, ["circuit12"], "2nde")).toEqual(expect.arrayContaining(["phy-noeuds", "phy-mailles"]));
    // Tout découvert : les onze.
    expect(gabaritsEntrainables(PHYSIQUE_SECONDE, ["chaud13", "tambour2", "tambour6", "rayon9", "circuit12"], "2nde")).toEqual([...PHYSIQUE_SECONDE.competences]);
  });

  it("les programmes d'avant ne sont pas filtrés (les vecteurs, la 4e) ; entrainablesDe réunit plusieurs programmes", () => {
    expect(gabaritsEntrainables(VECTEURS, [], "2nde")).toEqual([...VECTEURS.competences]);
    expect(gabaritsEntrainables(QUATRIEME, [], "4e")).toEqual([...QUATRIEME.competences]);
    const ensemble = entrainablesDe([VECTEURS, PHYSIQUE_SECONDE], [], "2nde");
    expect(ensemble.has("vec-somme")).toBe(true);
    expect(ensemble.has("phy-poids")).toBe(true);
    expect(ensemble.has("phy-frequence")).toBe(false);
  });

  it("la compétence désignée par « Aujourd'hui » est une compétence qu'il peut travailler", () => {
    const comptes = { "phy-poids": { justes: 9, sur: 10 }, "phy-vitesse-moyenne": { justes: 9, sur: 10 }, "phy-kmh-ms": { justes: 9, sur: 10 }, "phy-chute-hauteur": { justes: 5, sur: 10 }, "phy-echo": { justes: 9, sur: 10 }, "phy-ohm": { justes: 9, sur: 10 } };
    // Sans rien traversé : phy-fusion (jamais pratiquée) n'est pas proposée ; la plus fragile des autres l'est.
    const e = journeeDe({ classe: "2nde" }, { maintenant: JEUDI, comptes: { ...comptes, ...Object.fromEntries(VECTEURS.competences.map((id) => [id, { justes: 10, sur: 10 }])) } }).entrainement;
    expect(e).toMatchObject({ programme: "physique-2nde", competence: "phy-chute-hauteur" });
  });
});

// Le cycle de la notion d'un gabarit de la séance.
import { NOTIONS } from "../notions/notions.js";
function notionDe(id) { return NOTIONS[GABARIT_DE_LA_SEANCE[id].notion].cycle; }
