// LE FILET DE LA REMISE À ZÉRO (20 décembre 2026, pré-version V2, PROCHAINE-TRANCHE.md partie B).
//
// Avant le test des garçons, chacun est remis à neuf par le serveur (olympiade/outils/compte.js,
// remettreANeuf : un fait daté « parcours-efface » au bout de son journal du jeu, et une
// progression neuve pour l'appli). On vérifie ici, sur le VRAI jeu (les fichiers vivants chargés
// comme le jeu les charge, devant un faux navigateur et un faux hôte) et avec la VRAIE remise à
// neuf du serveur, qu'ensuite :
//   · « Aujourd'hui » propose de nouveau une première découverte, sans carte à revoir ;
//   · « Mon album » est vide ;
//   · la boîte de révision est vide ;
//   · un appareil qui tenait l'ancien état ne le re-pousse pas : ni celui qui a un journal (il
//     reçoit l'effacement), ni un VIEUX TÉLÉPHONE dont le journal est vide et l'ancien carnet
//     (jeu-physique:parcours:v1) plein (la reprise de l'ancienne mémoire) ;
//   · les clés de l'écran (la discipline du jour, le choix d'accueil, le Chimiodex, l'atelier des
//     formules) ne font revenir ni carte ni révision.
// Les règles, une à une, sont vérifiées ailleurs (journal.test.js, depot.test.js, boite.test.js,
// aujourdhui.test.js, album.test.js) ; ici, on regarde ce que voit l'enfant.
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { CLE_DU_CARNET, lireLeParcours } from "./progression.js";
import { CARTES_DE_DEPART, CLE_DU_CHIMIODEX, lireLaCollection } from "./chimiodex-collection.js";
import { CARTE_PAR_ID } from "./chimiodex.js";
import { CLE_DU_JOURNAL, CLE_DU_JOUEUR, ETAPE_TRAVERSEE, CARTE_GAGNEE, CARTE_REVISEE, SU, depuisLeDernierEffacement, etapesTraversees, cartesGagnees as cartesDuLabo } from "./journal.js";
import { ENTETE_DU_JOURNAL } from "./depot.js";
import { CLE_DE_MEMOIRE, lireLeRang } from "../episodes/labo/defis.js";
import { cartesGagnees } from "../ocean/ocean.js";
import { monAlbum } from "../album/album.js";
import { cartesDuJour } from "../revision/boite.js";
import { journeeDe, parcoursDeLaClasse, prochaineEtape, cycleDeLaClasse } from "../seance/aujourdhui.js";
import { etapesDuParcours } from "../parcours/parcours.js";
import { remettreANeuf } from "../../../olympiade/outils/compte.js";

// ---- Un faux navigateur et un faux hôte (comme depot-vivant.test.js, en plus court) ----------

function fauxStockage(pages = {}) {
  return {
    getItem: (cle) => (cle in pages ? pages[cle] : null),
    setItem: (cle, valeur) => { pages[cle] = String(valeur); },
    removeItem: (cle) => { delete pages[cle]; },
    pages,
  };
}

function fausseCible(plus = {}) {
  const ecouteurs = {};
  return {
    ...plus,
    addEventListener: (nom, fonction) => { (ecouteurs[nom] ??= []).push(fonction); },
    removeEventListener: (nom, fonction) => { ecouteurs[nom] = (ecouteurs[nom] ?? []).filter((autre) => autre !== fonction); },
  };
}

const reponse = (statut, corps) => ({ status: statut, ok: statut >= 200 && statut < 300, json: async () => corps });

// L'appli de la famille, réduite à ce que le dépôt lui demande : qui est connecté, et le journal
// de chaque enfant (déposer, puis rendre ce que l'appareil n'a pas encore lu).
function fauxHote(connecte, journaux) {
  const hote = { connecte, journaux };
  hote.chercher = async (adresse, options = {}) => {
    if (adresse === "/api/progression") return reponse(200, {});
    if (adresse === "/api/compte") return reponse(200, { ...hote.connecte });
    const compte = hote.connecte.identifiant;
    if (options.headers?.[ENTETE_DU_JOURNAL] !== compte) return reponse(403, { erreur: "autre-compte" });
    const lignes = (hote.journaux[compte] ??= []);
    const { faits, depuis } = JSON.parse(options.body);
    const connus = new Set(lignes.map((f) => f.id));
    const envoyes = new Set(faits.map((f) => f.id));
    for (const f of faits) if (!connus.has(f.id)) lignes.push({ ...f, qui: compte });
    if (depuis === null) return reponse(200, { curseur: null, faits: [], encore: false, reparti: false, lignes: lignes.length });
    return reponse(200, { curseur: lignes.length, faits: lignes.slice(depuis).filter((f) => !envoyes.has(f.id)), encore: false, reparti: false, lignes: lignes.length });
  };
  return hote;
}

// Ouvre le jeu (les fichiers vivants, rechargés de zéro) devant ce stockage et cet hôte.
async function ouvrirLeJeu(stockage, hote) {
  vi.resetModules();
  globalThis.window = fausseCible({
    localStorage: stockage,
    location: { search: "?retour=/" },
    fetch: hote.chercher,
    document: fausseCible({ visibilityState: "visible" }),
  });
  const { progression } = await import("./progression.svelte.js");
  const { journal } = await import("./journal.svelte.js");
  const { depot } = await import("./depot.svelte.js");
  return { progression, journal, depot };
}

// ---- Côme, en 2nde, avant la remise à neuf ---------------------------------------------------

const COME = { identifiant: "come", role: "eleve", classe: "2nde" };
// Les six premières étapes de son parcours de maths qui ont une carte : il les a traversées.
const PARCOURS_DE_COME = parcoursDeLaClasse("2nde");
const SES_ETAPES = etapesDuParcours(PARCOURS_DE_COME[0]).filter((etape) => cartesGagnees([etape]).length === 1).slice(0, 6);
// La découverte d'un premier jour : celle d'un compte neuf.
const PREMIERE_DECOUVERTE = journeeDe({ classe: "2nde" }, { traverses: [], faits: [], maintenant: new Date("2026-12-21T09:00:00.000Z") }).decouverte;

// Deux cartes du Chimiodex qu'il a gagnées au laboratoire (pas des cartes de départ).
const SES_CARTES_DU_LABO = Object.keys(CARTE_PAR_ID).filter((id) => !CARTES_DE_DEPART.includes(id)).slice(0, 2);

// Ce que l'appli garde de Côme : ses étapes du 10 décembre, deux cartes du laboratoire, et une
// révision réussie de la première carte le 12.
let numero = 0;
const fait = (quand, sorte, sur, plus = {}) => ({ id: `ancien-${++numero}`, quand, qui: "come", appareil: "telephone-de-come", fait: sorte, sur, ...plus });
function journalDeCome() {
  numero = 0;
  return [
    ...SES_ETAPES.map((etape, rang) => fait(`2026-12-10T16:0${rang}:00.000Z`, ETAPE_TRAVERSEE, etape)),
    fait("2026-12-10T17:00:00.000Z", CARTE_GAGNEE, SES_CARTES_DU_LABO[0]),
    fait("2026-12-10T17:01:00.000Z", CARTE_GAGNEE, SES_CARTES_DU_LABO[1]),
    fait("2026-12-12T17:00:00.000Z", CARTE_REVISEE, SES_ETAPES[0], { resultat: SU }),
  ];
}

// LA REMISE À NEUF, par la vraie fonction du serveur, le 20 décembre à 20 h : le texte qu'elle
// ajoute au bout du journal, relu en faits.
function remiseANeuf(journal) {
  const texte = journal.map((f) => JSON.stringify(f)).join("\n") + "\n";
  const { ajoutAuJournal } = remettreANeuf({ comptes: [COME], identifiant: "come", journal: texte, maintenant: Date.parse("2026-12-20T20:00:00.000Z") });
  return ajoutAuJournal.split("\n").filter(Boolean).map((ligne) => JSON.parse(ligne));
}

// Ce que voit l'enfant, d'après le jeu ouvert : la journée, l'album, la boîte.
function ceQueVoitLEnfant({ progression, journal }, maintenant) {
  const traverses = progression.traverses;
  return {
    traverses,
    journee: journeeDe({ classe: "2nde" }, { traverses, faits: journal.faits, maintenant }),
    album: monAlbum(traverses).gagnees,
    revisions: cartesDuJour(journal.faits, cartesGagnees(traverses), maintenant),
  };
}

// Le journal tel que le serveur le compte (et la page du parent) : depuis le dernier effacement.
const ceQueCompteLeServeur = (hote) => etapesTraversees(depuisLeDernierEffacement(hote.journaux.come));

describe("la remise à zéro, vue par le jeu (pré-version V2)", () => {
  beforeAll(async () => { await ouvrirLeJeu(fauxStockage(), fauxHote(COME, {})); delete globalThis.window; }, 30000);
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

  it("le décor : Côme a des étapes, des cartes dans son album et une carte à revoir", async () => {
    expect(SES_ETAPES.length).toBe(6);
    expect(SES_CARTES_DU_LABO.length).toBe(2);
    expect(PREMIERE_DECOUVERTE).not.toBeNull();
    vi.setSystemTime(new Date("2026-12-20T18:00:00.000Z"));
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "come" });
    const hote = fauxHote(COME, { come: journalDeCome() });
    const jeu = await ouvrirLeJeu(stockage, hote);
    await jeu.depot.synchroniser();
    const vu = ceQueVoitLEnfant(jeu, new Date());
    expect(vu.traverses).toEqual(expect.arrayContaining(SES_ETAPES));
    expect(vu.album).toBe(6);
    expect(vu.revisions.length).toBeGreaterThan(0);
    expect(vu.journee.revisions.length).toBeGreaterThan(0);
    expect(vu.journee.decouverte).not.toEqual(PREMIERE_DECOUVERTE);
  });

  it("son appareil de tous les jours reçoit l'effacement : première découverte, album vide, boîte vide, rien n'est re-poussé", async () => {
    // L'appareil tient l'ancien état : son journal, son carnet, son Chimiodex, son atelier.
    vi.setSystemTime(new Date("2026-12-20T18:00:00.000Z"));
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "come" });
    const hote = fauxHote(COME, { come: journalDeCome() });
    let jeu = await ouvrirLeJeu(stockage, hote);
    await jeu.depot.synchroniser();
    stockage.setItem(CLE_DE_MEMOIRE, JSON.stringify({ rang: 5 }));
    expect(lireLeParcours(stockage).traverses.length).toBe(6);
    expect(lireLaCollection(stockage).length).toBeGreaterThan(CARTES_DE_DEPART.length);

    // Le parent remet Côme à neuf, le soir.
    hote.journaux.come.push(...remiseANeuf(hote.journaux.come));

    // Le lendemain, Côme rouvre le jeu sur cet appareil.
    vi.setSystemTime(new Date("2026-12-21T09:00:00.000Z"));
    jeu = await ouvrirLeJeu(stockage, hote);
    await jeu.depot.synchroniser();
    const vu = ceQueVoitLEnfant(jeu, new Date());
    expect(vu.traverses).toEqual([]);
    expect(vu.album).toBe(0);
    expect(vu.revisions).toEqual([]);
    expect(vu.journee.decouverte).toEqual(PREMIERE_DECOUVERTE);
    expect(vu.journee.revisions).toEqual([]);
    // Les doubles de l'appareil redisent le journal : le carnet, le Chimiodex, l'atelier.
    expect(lireLeParcours(stockage).traverses).toEqual([]);
    expect(lireLaCollection(stockage)).toEqual(CARTES_DE_DEPART);
    expect(lireLeRang(stockage)).toBe(0);
    // Rien de l'ancien état n'est revenu chez le serveur.
    expect(ceQueCompteLeServeur(hote)).toEqual([]);
  });

  it("un VIEUX TÉLÉPHONE (journal vide, ancien carnet et Chimiodex pleins) ne fait rien revenir", async () => {
    // Un téléphone ouvert pour la dernière fois avant le journal (avant le 3 décembre) : il n'a
    // que l'ancien carnet du parcours et la collection du Chimiodex. À sa première ouverture, le
    // jeu recopie cette ancienne mémoire dans le journal (la reprise, journal.svelte.js).
    vi.setSystemTime(new Date("2026-12-21T09:00:00.000Z"));
    const hote = fauxHote(COME, { come: journalDeCome() });
    hote.journaux.come.push(...remiseANeuf(hote.journaux.come));
    const stockage = fauxStockage({
      [CLE_DU_JOUEUR]: "come",
      [CLE_DU_CARNET]: JSON.stringify({ traverses: SES_ETAPES, dernier: SES_ETAPES[5] }),
      [CLE_DU_CHIMIODEX]: JSON.stringify({ cartes: [...CARTES_DE_DEPART, ...SES_CARTES_DU_LABO] }),
    });
    expect(stockage.getItem(CLE_DU_JOURNAL)).toBeNull();
    const jeu = await ouvrirLeJeu(stockage, hote);
    await jeu.depot.synchroniser();
    const vu = ceQueVoitLEnfant(jeu, new Date());
    expect(vu.traverses).toEqual([]);
    expect(vu.album).toBe(0);
    expect(vu.revisions).toEqual([]);
    expect(vu.journee.decouverte).toEqual(PREMIERE_DECOUVERTE);
    expect(cartesDuLabo(jeu.journal.faits)).toEqual([]);
    expect(lireLaCollection(stockage)).toEqual(CARTES_DE_DEPART);
    expect(lireLeParcours(stockage).traverses).toEqual([]);
    // Chez le serveur non plus : la reprise est déposée (le journal ne perd rien), mais elle ne
    // compte pas, puisque l'ancienne mémoire date d'avant l'effacement.
    expect(ceQueCompteLeServeur(hote)).toEqual([]);
    expect(cartesDuLabo(depuisLeDernierEffacement(hote.journaux.come))).toEqual([]);
  });

  it("après la remise à neuf, ce que Côme joue compte de nouveau, sur tous ses appareils", async () => {
    vi.setSystemTime(new Date("2026-12-21T09:00:00.000Z"));
    const hote = fauxHote(COME, { come: journalDeCome() });
    hote.journaux.come.push(...remiseANeuf(hote.journaux.come));
    const stockage = fauxStockage({ [CLE_DU_JOUEUR]: "come" });
    const jeu = await ouvrirLeJeu(stockage, hote);
    await jeu.depot.synchroniser();
    const etape = PREMIERE_DECOUVERTE.etape;
    jeu.progression.marquerTraverse(etape);
    await jeu.depot.synchroniser();
    expect(jeu.progression.traverses).toEqual([etape]);
    expect(ceQueCompteLeServeur(hote)).toEqual([etape]);
  });

  it("les clés de l'écran survivent, sans faire revenir ni carte ni révision", async () => {
    // jeu-physique:aujourd-hui:v1 (la discipline d'hier), jeu-physique:accueil (le choix
    // d'accueil) : elles ne portent aucune progression. Le Chimiodex et l'atelier des formules
    // sont redits par le journal (essai précédent).
    vi.setSystemTime(new Date("2026-12-21T09:00:00.000Z"));
    const hote = fauxHote(COME, { come: journalDeCome() });
    hote.journaux.come.push(...remiseANeuf(hote.journaux.come));
    const stockage = fauxStockage({
      [CLE_DU_JOUEUR]: "come",
      "jeu-physique:aujourd-hui:v1": JSON.stringify({ jour: "2026-12-20", discipline: "maths" }),
      "jeu-physique:accueil": "portes",
    });
    const jeu = await ouvrirLeJeu(stockage, hote);
    await jeu.depot.synchroniser();
    const maintenant = new Date();
    const hier = JSON.parse(stockage.getItem("jeu-physique:aujourd-hui:v1"));
    const journee = journeeDe({ classe: "2nde" }, { traverses: jeu.progression.traverses, faits: jeu.journal.faits, maintenant, hier });
    // La discipline alterne (hier les maths, aujourd'hui la physique-chimie), mais l'étape
    // proposée est la PREMIÈRE de ce parcours-là, comme pour un compte neuf.
    const physique = PARCOURS_DE_COME.find((p) => p.champ === journee.discipline);
    expect(journee.discipline).toBe("physique-chimie");
    expect(journee.decouverte.etape).toBe(prochaineEtape(etapesDuParcours(physique), [], cycleDeLaClasse("2nde")));
    expect(journee.revisions).toEqual([]);
    expect(monAlbum(jeu.progression.traverses).gagnees).toBe(0);
    expect(stockage.getItem("jeu-physique:accueil")).toBe("portes");
  });
});
