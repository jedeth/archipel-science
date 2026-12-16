// LES ESSAIS DE LA BOÎTE À CARTES (16 décembre 2026, REVISION.md, tranche A1).
//
// Pour les lancer, depuis jeu-physique :   npx vitest run src/revision
//
// Les dates sont fabriquées À L'HEURE DE L'APPAREIL (new Date(année, mois, jour, heure)),
// puis écrites comme le journal les écrit : les essais passent ainsi sous n'importe quel
// fuseau horaire, à Paris comme sur le serveur de GitHub.
import { describe, it, expect } from "vitest";
import { INTERVALLES, LIMITE_PAR_JOUR, etatDeLaCarte, cartesDuJour, phraseDeLaSuite } from "./boite.js";
import { ETAPE_TRAVERSEE, CARTE_GAGNEE, CARTE_REVISEE, PARCOURS_EFFACE, SU, A_MOITIE, OUBLIE, faitsDUneRevision, jourLocal } from "../lib/journal.js";
import { aLaFormeDUnFait } from "../../../commun/journal.js";

// Le jour « n » de l'histoire, à l'heure donnée : le jour 0 est le 1er décembre 2026.
// Le jour 31 est le 1er janvier 2027 : le langage passe tout seul au mois suivant.
const leJour = (n, heure = 18, minute = 0) => new Date(2026, 11, 1 + n, heure, minute);

let numero = 0;
// Un fait du journal, écrit le jour « n ».
function fait(sorte, sur, n, avec = {}) {
  numero += 1;
  return { id: "f" + numero, quand: leJour(n, avec.heure ?? 18).toISOString(), qui: null, appareil: "a1", fait: sorte, sur, ...(avec.plus ?? {}) };
}
const gagnee = (carte, n, avec) => fait(ETAPE_TRAVERSEE, carte, n, avec);
const revisee = (carte, n, resultat, avec = {}) => fait(CARTE_REVISEE, carte, n, { ...avec, plus: { resultat } });
// Minuit du jour « n », à l'heure de l'appareil : la forme de « prochaine ».
const minuit = (n) => new Date(2026, 11, 1 + n);

describe("les intervalles", () => {
  it("demain, trois jours, une semaine, trois semaines ; dix cartes par jour", () => {
    expect(INTERVALLES).toEqual([1, 3, 7, 21]);
    expect(LIMITE_PAR_JOUR).toBe(10);
  });
});

describe("etatDeLaCarte", () => {
  it("une carte pas gagnée ne se révise pas", () => {
    expect(etatDeLaCarte([], "boite1", leJour(5))).toEqual({ case: 0, prochaine: null, acquise: false, derniere: null, due: false });
  });

  it("une carte gagnée est en case 0, due le lendemain dès minuit", () => {
    const faits = [gagnee("boite1", 0)];
    const leSoirMeme = etatDeLaCarte(faits, "boite1", leJour(0, 23, 59));
    expect(leSoirMeme).toMatchObject({ case: 0, acquise: false, derniere: null, due: false });
    expect(leSoirMeme.prochaine).toEqual(minuit(1));
    // Gagnée à 18 h, elle est due le lendemain à 0 h 01 : le jour se compte de minuit à minuit.
    expect(etatDeLaCarte(faits, "boite1", leJour(1, 0, 1)).due).toBe(true);
  });

  it("les quatre cases : « je savais » avance d'une case, et l'attente s'allonge", () => {
    const faits = [gagnee("boite1", 0)];
    // Jour 1 : su → case 1, revue 3 jours après (jour 4).
    faits.push(revisee("boite1", 1, SU));
    expect(etatDeLaCarte(faits, "boite1", leJour(1))).toMatchObject({ case: 1, prochaine: minuit(4), due: false });
    expect(etatDeLaCarte(faits, "boite1", leJour(3, 23)).due).toBe(false);
    expect(etatDeLaCarte(faits, "boite1", leJour(4, 7)).due).toBe(true);
    // Jour 4 : su → case 2, revue une semaine après (jour 11).
    faits.push(revisee("boite1", 4, SU));
    expect(etatDeLaCarte(faits, "boite1", leJour(4))).toMatchObject({ case: 2, prochaine: minuit(11) });
    // Jour 11 : su → case 3, revue trois semaines après (jour 32 : le 2 janvier).
    faits.push(revisee("boite1", 11, SU));
    expect(etatDeLaCarte(faits, "boite1", leJour(11))).toMatchObject({ case: 3, prochaine: minuit(32), acquise: false });
    expect(etatDeLaCarte(faits, "boite1", leJour(31)).due).toBe(false);
    expect(etatDeLaCarte(faits, "boite1", leJour(32)).due).toBe(true);
  });

  it("après la quatrième réussite, la carte est acquise et ne revient plus", () => {
    const faits = [gagnee("boite1", 0), revisee("boite1", 1, SU), revisee("boite1", 4, SU), revisee("boite1", 11, SU), revisee("boite1", 32, SU)];
    const etat = etatDeLaCarte(faits, "boite1", leJour(400));
    expect(etat).toMatchObject({ case: 4, prochaine: null, acquise: true, due: false });
    expect(etat.derniere.quand).toBe(leJour(32).toISOString());
    expect(cartesDuJour(faits, ["boite1"], leJour(400))).toEqual([]);
    // Un fait de plus, arrivé d'un autre appareil, ne la fait pas redescendre.
    expect(etatDeLaCarte([...faits, revisee("boite1", 40, OUBLIE)], "boite1", leJour(400)).acquise).toBe(true);
  });

  it("« à moitié » : la carte reste dans sa case, et l'attente repart de ce jour-là", () => {
    const faits = [gagnee("boite1", 0), revisee("boite1", 1, SU), revisee("boite1", 4, A_MOITIE)];
    // Elle était en case 1 (trois jours) : elle y reste, revue trois jours après le jour 4.
    expect(etatDeLaCarte(faits, "boite1", leJour(4))).toMatchObject({ case: 1, prochaine: minuit(7) });
    // En case 0, « à moitié » la ramène au lendemain.
    expect(etatDeLaCarte([gagnee("zero3", 0), revisee("zero3", 1, A_MOITIE)], "zero3", leJour(1))).toMatchObject({ case: 0, prochaine: minuit(2) });
  });

  it("« je ne savais plus » : la carte revient à la première case, revue demain", () => {
    const faits = [gagnee("boite1", 0), revisee("boite1", 1, SU), revisee("boite1", 4, SU), revisee("boite1", 11, OUBLIE)];
    expect(etatDeLaCarte(faits, "boite1", leJour(11))).toMatchObject({ case: 0, prochaine: minuit(12), acquise: false });
    expect(etatDeLaCarte(faits, "boite1", leJour(12, 8)).due).toBe(true);
  });

  it("une carte due hier et pas revue est due aujourd'hui, et le restera", () => {
    const faits = [gagnee("boite1", 0)];
    expect(etatDeLaCarte(faits, "boite1", leJour(1)).due).toBe(true);
    expect(etatDeLaCarte(faits, "boite1", leJour(2)).due).toBe(true);
    expect(etatDeLaCarte(faits, "boite1", leJour(60)).due).toBe(true);
    // Revue en retard, elle repart du jour où elle est revue, pas du jour où elle était due.
    faits.push(revisee("boite1", 60, SU));
    expect(etatDeLaCarte(faits, "boite1", leJour(60))).toMatchObject({ case: 1, prochaine: minuit(63) });
  });

  it("deux réponses le même jour (deux appareils) : la dernière du jour compte, une seule fois", () => {
    const faits = [gagnee("boite1", 0), revisee("boite1", 1, OUBLIE, { heure: 8 }), revisee("boite1", 1, SU, { heure: 19 })];
    expect(etatDeLaCarte(faits, "boite1", leJour(1, 20))).toMatchObject({ case: 1, prochaine: minuit(4) });
    // Deux « je savais » le même jour ne font pas avancer de deux cases.
    const double = [gagnee("boite1", 0), revisee("boite1", 1, SU, { heure: 8 }), revisee("boite1", 1, SU, { heure: 19 })];
    expect(etatDeLaCarte(double, "boite1", leJour(1, 20)).case).toBe(1);
  });

  it("après « Tout effacer », la carte n'est plus gagnée ; regagnée, elle repart de la case 0", () => {
    const faits = [gagnee("boite1", 0), revisee("boite1", 1, SU), fait(PARCOURS_EFFACE, null, 2)];
    expect(etatDeLaCarte(faits, "boite1", leJour(10))).toMatchObject({ case: 0, prochaine: null, due: false });
    faits.push(gagnee("boite1", 3));
    expect(etatDeLaCarte(faits, "boite1", leJour(3))).toMatchObject({ case: 0, prochaine: minuit(4) });
  });

  it("une carte du laboratoire (« carte-gagnee ») se compte de la même façon", () => {
    expect(etatDeLaCarte([fait(CARTE_GAGNEE, "Ox", 0)], "Ox", leJour(1))).toMatchObject({ case: 0, due: true });
  });
});

describe("cartesDuJour", () => {
  it("rend les cartes dues, celles qui attendent depuis le plus longtemps d'abord", () => {
    const faits = [gagnee("zero3", 2), gagnee("boite1", 0), gagnee("boite2", 1), gagnee("boite3", 5)];
    // Le jour 4 : boite1 (due le 1), boite2 (due le 2), zero3 (due le 3) ; boite3 pas encore gagnée.
    expect(cartesDuJour(faits, ["zero3", "boite1", "boite2", "boite3"], leJour(4))).toEqual(["boite1", "boite2", "zero3"]);
    expect(cartesDuJour(faits, ["zero3", "boite1", "boite2", "boite3"], leJour(0, 23))).toEqual([]);
  });

  it("ne rend que des cartes de la liste des cartes gagnées", () => {
    const faits = [gagnee("boite1", 0), gagnee("etape-sans-carte", 0)];
    expect(cartesDuJour(faits, ["boite1"], leJour(3))).toEqual(["boite1"]);
  });

  it("dix cartes au plus, les plus anciennes d'abord ; le reste attend", () => {
    // Douze cartes, gagnées une par jour : c1 le jour 0, c2 le jour 1…
    const cartes = Array.from({ length: 12 }, (_, i) => "c" + (i + 1));
    const faits = cartes.map((carte, i) => gagnee(carte, i));
    const dues = cartesDuJour(faits, cartes, leJour(20));
    expect(dues).toEqual(cartes.slice(0, 10));
    expect(cartesDuJour(faits, cartes, leJour(20), 3)).toEqual(["c1", "c2", "c3"]);
  });

  it("la limite vaut pour la journée : dix cartes revues n'en appellent pas dix autres", () => {
    const cartes = Array.from({ length: 12 }, (_, i) => "c" + (i + 1));
    const faits = cartes.map((carte) => gagnee(carte, 0));
    // Le jour 5, l'enfant en revoit quatre : il en reste six à proposer ce jour-là, pas dix.
    for (const carte of cartes.slice(0, 4)) faits.push(revisee(carte, 5, SU));
    expect(cartesDuJour(faits, cartes, leJour(5, 19))).toEqual(cartes.slice(4, 10));
    // Il revoit les six : c'est tout pour aujourd'hui, même s'il en reste deux dues.
    for (const carte of cartes.slice(4, 10)) faits.push(revisee(carte, 5, A_MOITIE));
    expect(cartesDuJour(faits, cartes, leJour(5, 20))).toEqual([]);
    // Le lendemain : les deux qui attendaient, puis celles dites « à moitié » en case 0.
    expect(cartesDuJour(faits, cartes, leJour(6)).slice(0, 2)).toEqual(["c11", "c12"]);
  });

  it("la reprise d'un journal ancien, sans aucun fait de révision : tout est dû, dix par jour", () => {
    // Un appareil d'avant la révision : quinze étapes traversées il y a longtemps, reprises
    // de l'ancien carnet (« reprise »), et pas un seul fait « carte-revisee ».
    const cartes = Array.from({ length: 15 }, (_, i) => "parts" + (i + 1));
    const faits = cartes.map((carte) => gagnee(carte, 0, { plus: { reprise: true } }));
    expect(cartesDuJour(faits, cartes, leJour(0, 20))).toEqual([]);          // le jour de la reprise : rien
    expect(cartesDuJour(faits, cartes, leJour(1))).toEqual(cartes.slice(0, 10));
    for (const carte of cartes) expect(etatDeLaCarte(faits, carte, leJour(1))).toMatchObject({ case: 0, derniere: null });
  });
});

describe("faitsDUneRevision : écrire le fait", () => {
  const contexte = (n, heure = 18) => ({ quand: leJour(n, heure).toISOString(), qui: "come", appareil: "a1", tirer: () => "neuf-" + n + "-" + heure });

  it("fabrique un fait bien écrit, avec sa réponse", () => {
    const [nouveau] = faitsDUneRevision([gagnee("boite1", 0)], "boite1", SU, contexte(1));
    expect(nouveau).toEqual({ id: "neuf-1-18", quand: leJour(1).toISOString(), qui: "come", appareil: "a1", fait: CARTE_REVISEE, sur: "boite1", resultat: SU });
    expect(aLaFormeDUnFait(nouveau)).toBe(true);
  });

  it("un fait au plus par carte, par jour et par joueur", () => {
    const faits = [gagnee("boite1", 0), ...faitsDUneRevision([], "boite1", SU, contexte(1, 9))];
    expect(faitsDUneRevision(faits, "boite1", OUBLIE, contexte(1, 21))).toEqual([]);                   // le même jour : rien
    expect(faitsDUneRevision(faits, "boite2", SU, contexte(1, 21))).toHaveLength(1);                  // une autre carte
    expect(faitsDUneRevision(faits, "boite1", SU, contexte(2, 9))).toHaveLength(1);                   // un autre jour
    expect(faitsDUneRevision(faits, "boite1", SU, { ...contexte(1, 21), qui: "saul" })).toHaveLength(1);   // un autre joueur
  });

  it("une réponse inconnue n'écrit rien", () => {
    expect(faitsDUneRevision([], "boite1", "bof", contexte(1))).toEqual([]);
  });

  it("le jour est celui de l'appareil, de minuit à minuit", () => {
    expect(jourLocal(new Date(2026, 11, 17, 0, 1))).toBe("2026-12-17");
    expect(jourLocal(new Date(2026, 11, 17, 23, 59).toISOString())).toBe("2026-12-17");
    expect(jourLocal(new Date(2027, 0, 3, 12))).toBe("2027-01-03");
  });
});

describe("phraseDeLaSuite", () => {
  it("dit quand on reverra la carte, sans juger", () => {
    const apres = (...reponses) => {
      const jours = [1, 4, 11, 32];
      const faits = [gagnee("boite1", 0), ...reponses.map((r, i) => revisee("boite1", jours[i], r))];
      return phraseDeLaSuite(etatDeLaCarte(faits, "boite1", leJour(jours[reponses.length - 1])));
    };
    expect(apres(OUBLIE)).toBe("On la revoit demain.");
    expect(apres(A_MOITIE)).toBe("On la revoit demain.");
    expect(apres(SU)).toBe("On la revoit dans trois jours.");
    expect(apres(SU, SU)).toBe("On la revoit dans une semaine.");
    expect(apres(SU, SU, SU)).toBe("On la revoit dans trois semaines.");
    expect(apres(SU, SU, SU, SU)).toBe("Acquise : elle ne reviendra que si tu la rappelles.");
  });
});
