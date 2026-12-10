// Les essais des mondes à curseur du 10 décembre 2026 : le circuit, l'aimant, l'optique (puis les autres, et le 8 décembre les fonctions).
// Les formules (sans écran), le contrôle d'une fiche, et ce que le compteur écrit.
import { describe, it, expect } from "vitest";
import { CIRCUIT, potentielDeLaBoucle, sDeLaDuree, temperatureDuFilament, couleurDuFilament } from "./circuit.js";
import { AIMANT, champDuFil, angleDeLAiguille, pasDuMoteur, toursParMinute, tensionDeLaBobine, BOBINE } from "./aimant.js";
import { OPTIQUE, largeurDeLaTache, imageParLaLentille, sDeLaDistance } from "./optique.js";
import { MATIERE, pasDeDistillation, solubilite, consomme, noircissement, sDeLaTemperature, plafondDeLEtoile, GAZ_PAR_GRAMME } from "./matiere.js";
import { dureeLisible, nombre, pointDuChemin, projeterSurLeChemin } from "./commun.js";
import { NOMBRES, sDeLaDuree as sDeLaCourse, ecrire } from "./nombres.js";
import { PUISSANCES, decomposer, ecrireLesFacteurs, exposant } from "./puissances.js";
import { BALANCE, membre, sDeLaValeur, valeurDuCurseur, inclinaison } from "./balance.js";
import { FONCTIONS, TABLEAU_SANS_RECETTE, valeurDuPortrait, ecrire as ecrireUnNombre, sDeLaValeur as sDeLaFonction, valeurDuCurseur as valeurDuFonctions, echelles, CADRE, TABLEAU, RANDONNEE, altitude, PROFILS, sensDeVariation, departDuCurseur, fenetre as fenetreDesFonctions } from "./fonctions.js";
import { pointDeLAxe, projeterSurLAxe } from "./index.js";
import { REELS, divisionPosee, A_RANGER, departDuCurseur as departSurLaDroite, sDeLaValeur as sDuReel, valeurDuCurseur as valeurDuReel } from "./reels.js";
import { LOGIQUE, UNIVERS, zoneDe, dansLEnsemble, estPremier, departDuCurseur as departDeLaLogique, sDeLaValeur as sDeLaLogique } from "./logique.js";
import { REPERE, sDeLaValeur as sDuRepere, departDuCurseur as departDansLeRepere, projete, TERRAINS, calculPose, EQUATIONS, versLaVue, QUADRILLAGES } from "./repere.js";
import { HASARD, sDeLaValeur as sDuHasard, departDuCurseur as departDuHasard, realise, zoneDeLaFace, frequences, TAILLES, PLACES, VENN } from "./hasard.js";
import { PYTHON, sDeLaValeur as sDuPython, comptes, LANCERS } from "./python.js";
import { suiteAuHasard } from "./commun.js";
import { controlerLAtelier, VALEURS_PAR_DEFAUT, REGLAGES } from "../atelier.js";
import { controlerLaFigure } from "../../episodes/moule/moule.js";

const mesurer = (MONDE, donnee, s, choisis = {}, etat = {}) => MONDE.mesures(MONDE.regler(donnee, choisis), donnee.mode, s, etat);
const atelier = (monde, donnee, extra = {}) => ({ type: "atelier", monde, vue: [320, 280], [monde]: donnee, corps: [{ id: "c", forme: "disque", x: 40, y: 246, r: 11, nom: "le curseur" }], alt: "Un atelier.", ...extra });

describe("les outils communs", () => {
  it("écrit les durées comme on les dit", () => {
    expect(dureeLisible(0.128)).toBe("0,13 s");
    expect(dureeLisible(1.28)).toBe("1,3 s");
    expect(dureeLisible(500)).toBe("8 min 20 s");
    expect(dureeLisible(180)).toBe("3 min");
    expect(dureeLisible(34920)).toBe("9 h 42 min");
    expect(dureeLisible(18 * 86400)).toBe("18 jours");
    expect(dureeLisible(4.2 * 365.25 * 86400)).toBe("4,2 ans");
  });
  it("écrit les nombres à la française, sans « −0 »", () => {
    expect(nombre(384000)).toBe("384 000");
    expect(nombre(-0.001, 1)).toBe("0,0");
    expect(nombre(-2.5, 1)).toBe("−2,5");
  });
  it("suit un chemin et y ramène un point", () => {
    const chemin = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }];
    expect(pointDuChemin(chemin, 0.75)).toEqual({ x: 100, y: 50 });
    expect(projeterSurLeChemin(chemin, 120, 50)).toBeCloseTo(0.75, 6);
    expect(projeterSurLAxe({ depart: { x: 0, y: 0 }, fin: { x: 100, y: 0 } }, 30, 40)).toBeCloseTo(0.3, 6);
    expect(pointDeLAxe({ chemin }, 0.25)).toEqual({ x: 50, y: 0 });
  });
});

describe("le monde du circuit", () => {
  it("garde la même intensité partout dans la boucle, et la divise par deux avec deux lampes", () => {
    const boucle = { mode: "boucle" };
    expect(mesurer(CIRCUIT, boucle, 0.1).intensite).toBeCloseTo(0.3, 9);
    expect(mesurer(CIRCUIT, boucle, 0.9).intensite).toBeCloseTo(0.3, 9);
    expect(mesurer(CIRCUIT, boucle, 0.1).lignes[0]).toBe("l'ampèremètre : 0,30 A");
    expect(mesurer(CIRCUIT, boucle, 0.1).lignes[1]).toBe("branché avant la lampe");
    expect(mesurer(CIRCUIT, boucle, 0.9).lignes[1]).toBe("branché après la lampe");
    expect(mesurer(CIRCUIT, boucle, 0.5, { lampes: 2 }).intensite).toBeCloseTo(0.15, 9);
    expect(mesurer(CIRCUIT, boucle, 0.5, { lampes: 1, piles: 9 }).intensite).toBeCloseTo(0.6, 9);
  });
  it("fait descendre la hauteur électrique dans les lampes seulement", () => {
    expect(potentielDeLaBoucle(0.05, 4.5, 1)).toBe(4.5);
    expect(potentielDeLaBoucle(0.95, 4.5, 1)).toBe(0);
    expect(potentielDeLaBoucle(0.5, 4.5, 2)).toBeCloseTo(2.25, 9);   // entre les deux lampes
    const tension = { mode: "tension" };
    expect(mesurer(CIRCUIT, tension, 0.5, { lampes: 2 }).lignes).toEqual(["le voltmètre : 2,25 V", "la pointe rouge entre les deux lampes", "une pile de 4,5 V, deux lampes"]);
    expect(mesurer(CIRCUIT, tension, 0.1, { piles: 9 }).tension).toBe(9);
  });
  it("suit la loi d'Ohm, par demi-volts", () => {
    const ohm = { mode: "ohm" };
    expect(mesurer(CIRCUIT, ohm, 0.5).tension).toBe(6);
    expect(mesurer(CIRCUIT, ohm, 0.5).intensite).toBe(2);
    expect(mesurer(CIRCUIT, ohm, 0.5, { frein: 6 }).intensite).toBe(1);
    expect(mesurer(CIRCUIT, ohm, 1, { frein: 12 }).lignes).toEqual(["tension : 12,0 V", "frein : 12 Ω", "intensité : 1,00 A"]);
    expect(CIRCUIT.ajuster(CIRCUIT.regler(ohm), "ohm", 0.51)).toBeCloseTo(0.5, 9);
  });
  it("fait la facture : une bouilloire trois minutes, une lampe LED dix heures", () => {
    const facture = { mode: "facture" };
    const r = CIRCUIT.regler(facture);
    expect(CIRCUIT.ajuster(r, "facture", sDeLaDuree(3) + 0.01)).toBeCloseTo(sDeLaDuree(3), 9);
    expect(mesurer(CIRCUIT, facture, sDeLaDuree(3)).lignes).toEqual(["puissance : 2 000 W", "durée : 3 min", "énergie : 0,10 kWh", "coût : 2,5 centimes"]);
    expect(mesurer(CIRCUIT, facture, sDeLaDuree(600), { appareil: 10 }).energie).toBeCloseTo(0.1, 9);
    expect(mesurer(CIRCUIT, facture, sDeLaDuree(1440), { appareil: 1500 }).lignes[3]).toBe("coût : 9,00 €");
  });
  it("chauffe le filament en R × I² : deux fois plus de courant, quatre fois plus de chaleur", () => {
    const joule = { mode: "joule" };
    const un = mesurer(CIRCUIT, joule, 1 / 3), deux = mesurer(CIRCUIT, joule, 2 / 3);
    expect(un.puissance).toBeCloseTo(2, 9);
    expect(deux.puissance / un.puissance).toBeCloseTo(4, 9);
    expect(un.temperature).toBe(260);
    expect(deux.lignes).toEqual(["intensité : 2,0 A", "le filament : 8,00 W, 980 °C", "les fils : 0,08 W, 22 °C"]);
    expect(temperatureDuFilament(1000)).toBe(3000);
    expect(couleurDuFilament(20)).toBe("rgb(90, 90, 90)");
  });
  it("ajoute la tension des citrons en série ; la LED s'allume vers 3 V", () => {
    const citron = { mode: "citron" };
    expect(mesurer(CIRCUIT, citron, 0.6).citrons).toBe(4);
    expect(mesurer(CIRCUIT, citron, 0.6).lignes).toEqual(["citrons en série : 4", "tension : 3,6 V", "la LED : allumée"]);
    expect(mesurer(CIRCUIT, citron, 0.4).allumee).toBe(0);
    expect(mesurer(CIRCUIT, citron, 0.2, { metaux: 1.6 }).allumee).toBe(1);
    expect(mesurer(CIRCUIT, citron, 1, { metaux: 0 }).lignes[2]).toBe("deux métaux pareils : rien");
  });
});

describe("le monde de l'aimant", () => {
  it("calcule le champ du fil et l'angle de l'aiguille", () => {
    expect(champDuFil(5, 1, 0)).toBe(100);
    expect(champDuFil(5, 1, 3)).toBeCloseTo(10, 9);
    expect(angleDeLAiguille(20, 20)).toBeCloseTo(45, 9);
    const fil = { mode: "fil" };
    const sous = (150 / 260);   // la boussole juste sous le fil (x = 190)
    expect(mesurer(AIMANT, fil, sous).lignes).toEqual(["courant : 5 A vers le nord", "juste sous le fil", "champ du fil : 100 µT", "l'aiguille : 79° vers l'ouest"]);
    expect(mesurer(AIMANT, fil, sous, { position: -1 }).angle).toBeCloseTo(78.69, 1);
    expect(mesurer(AIMANT, fil, sous, { courant: -1 }).angle).toBeCloseTo(78.69, 1);
    expect(mesurer(AIMANT, fil, sous, { courant: 0 }).lignes[3]).toBe("l'aiguille : vers le nord");
    expect(Math.abs(mesurer(AIMANT, fil, 0).angle)).toBeLessThan(2);
  });
  it("fait tourner le moteur avec le collecteur, et l'aligne sans lui", () => {
    const r = AIMANT.regler({ mode: "moteur" });
    const tourner = (choisis, I, secondes) => { const rr = { ...r, ...choisis }, etat = AIMANT.etatDeDepart(rr, "moteur"); for (let k = 0; k < secondes * 240; k++) pasDuMoteur(etat, I, rr, 1 / 240); return etat; };
    expect(toursParMinute(tourner({}, 1, 6).vitesse)).toBeGreaterThan(55);
    expect(toursParMinute(tourner({}, 1, 6).vitesse)).toBeLessThan(65);
    expect(toursParMinute(tourner({}, 2, 6).vitesse)).toBeGreaterThan(110);
    expect(toursParMinute(tourner({ sens: -1 }, 1, 6).vitesse)).toBeLessThan(-55);
    const bloque = tourner({ collecteur: 0 }, 1, 12);
    expect(Math.abs(bloque.omega)).toBeLessThan(0.01);
    expect(Math.abs(Math.sin(bloque.angle))).toBeLessThan(0.01);
    expect(toursParMinute(tourner({}, 0, 3).vitesse)).toBe(0);
  });
  it("ne donne de tension que si l'aimant bouge, d'autant plus vite et avec plus de spires", () => {
    expect(tensionDeLaBobine(1000, 207, 0)).toBeCloseTo(0, 12);
    expect(Math.abs(tensionDeLaBobine(1000, BOBINE.centre - 15, 500))).toBeCloseTo(1.5, 1);
    expect(Math.abs(tensionDeLaBobine(100, BOBINE.centre - 15, 500))).toBeCloseTo(0.15, 2);
    expect(Math.sign(tensionDeLaBobine(1000, 207, 500))).toBe(-Math.sign(tensionDeLaBobine(1000, 207, -500)));
    const r = AIMANT.regler({ mode: "bobine" });
    expect(AIMANT.mesures(r, "bobine", 0.5, { vitesse: 0, crete: 0 }).lignes).toEqual(["l'aimant : immobile", "spires : 500", "tension : 0,0 V", "la lampe : éteinte"]);
    expect(AIMANT.mesures(r, "bobine", 0.5, { vitesse: 900, crete: 1.8 }).lampe).toBe(1);
  });
  it("fait vivre l'aimant traîné : la tension naît du mouvement", () => {
    const r = AIMANT.regler({ mode: "bobine", spires: 1000 }), g = AIMANT.geometrie(r, "bobine"), etat = AIMANT.etatDeDepart(r, "bobine");
    // L'aimant avance de 800 pixels par seconde vers la bobine, de s = 0,3 (x = 102) à x = 302.
    let s = 0.3;
    for (let k = 0; k < 60; k++) { AIMANT.avancer(etat, 1000 / 240, { r, mode: "bobine", s, g }); s += (800 / 240) / (g.fin.x - g.depart.x); }
    expect(etat.crete).toBeGreaterThan(1.5);
    // Un geste très vif, d'un seul saut d'image, de x = 60 au creux de la bobine : la tension l'a vu passer.
    const vif = AIMANT.etatDeDepart(r, "bobine"), s60 = (60 - g.depart.x) / (g.fin.x - g.depart.x);
    AIMANT.avancer(vif, 1000 / 60, { r, mode: "bobine", s: s60, g });
    AIMANT.avancer(vif, 1000 / 60, { r, mode: "bobine", s: 1, g });
    expect(vif.crete).toBeGreaterThan(1.5);
    // Lent, avec 1 000 spires : 200 pixels par seconde ne suffisent pas.
    const lent = AIMANT.etatDeDepart(r, "bobine");
    for (let t = 0, x = 60; x < g.fin.x; t++, x += 200 / 240) AIMANT.avancer(lent, 1000 / 240, { r, mode: "bobine", s: (x - g.depart.x) / (g.fin.x - g.depart.x), g });
    expect(lent.crete).toBeLessThan(1.5);
    for (let k = 0; k < 480; k++) AIMANT.avancer(etat, 1000 / 240, { r, mode: "bobine", s, g });
    expect(etat.crete).toBeLessThan(0.05);
  });
});

describe("le monde de l'optique", () => {
  it("resserre la tache au foyer, et une vitre ne rassemble rien", () => {
    expect(largeurDeLaTache(5, 20)).toBe(0);
    expect(largeurDeLaTache(10, 20)).toBeCloseTo(8.8, 9);
    expect(largeurDeLaTache(10, 0)).toBeCloseTo(8.8, 9);
    const foyer = { mode: "foyer" };
    const auFoyer = (5 * 10 + 100 - 115) / 190;
    expect(mesurer(OPTIQUE, foyer, auFoyer).lignes).toEqual(["l'écran à 5,0 cm de la lentille", "la tache : 0,0 cm de large", "au foyer : le papier noircit"]);
    expect(mesurer(OPTIQUE, foyer, auFoyer, { lentille: 8 }).auFoyer).toBe(false);
    expect(mesurer(OPTIQUE, foyer, (12.5 * 10 + 100 - 115) / 190, { lentille: 8 }).auFoyer).toBe(true);
  });
  it("construit l'image : renversée au-delà du foyer, droite et agrandie en deçà", () => {
    expect(imageParLaLentille(-8, 4)).toEqual({ image: 8, grandissement: -1 });
    expect(imageParLaLentille(-6, 4)).toEqual({ image: 12, grandissement: -2 });
    expect(imageParLaLentille(-2, 4)).toEqual({ image: -4, grandissement: 2 });
    expect(imageParLaLentille(-4, 4).image).toBe(Infinity);
    const image = { mode: "image" }, sDeLObjet = (cm) => (170 - cm * 10 - 20) / 135;
    expect(mesurer(OPTIQUE, image, sDeLObjet(6)).lignes).toEqual(["la bougie à 6,0 cm de la lentille", "son image à 12,0 cm derrière", "renversée, 2,0 fois plus grande"]);
    expect(mesurer(OPTIQUE, image, sDeLObjet(2)).lignes).toEqual(["la bougie à 2,0 cm de la lentille", "image droite, du côté de la bougie", "agrandie 2,0 fois : une loupe"]);
    expect(mesurer(OPTIQUE, image, sDeLObjet(8)).lignes[2]).toBe("renversée, de la même taille");
    expect(mesurer(OPTIQUE, image, sDeLObjet(4)).lignes[1]).toBe("pas d'image : la bougie est au foyer");
  });
  it("compte le temps du voyage de la lumière, de la fusée et de l'avion", () => {
    const lumiere = { mode: "lumiere" };
    expect(mesurer(OPTIQUE, lumiere, sDeLaDistance(3.84e5)).lignes).toEqual(["distance : 384 000 km, la Lune", "la lumière met 1,3 s", "à 300 000 km par seconde"]);
    expect(mesurer(OPTIQUE, lumiere, sDeLaDistance(1.5e8)).lignes[1]).toBe("la lumière met 8 min 20 s");
    expect(mesurer(OPTIQUE, lumiere, sDeLaDistance(3.84e5), { messager: 11 }).lignes[1]).toBe("la fusée met 9 h 42 min");
    expect(mesurer(OPTIQUE, lumiere, sDeLaDistance(3.84e5), { messager: 0.25 }).lignes[1]).toBe("l'avion met 18 jours");
    const r = OPTIQUE.regler(lumiere);
    expect(OPTIQUE.ajuster(r, "lumiere", sDeLaDistance(3.84e5) + 0.006)).toBeCloseTo(sDeLaDistance(3.84e5), 9);
    expect(OPTIQUE.ajuster(r, "lumiere", sDeLaDistance(3e5))).toBeCloseTo(sDeLaDistance(3e5), 9);   // une seconde : pas happée par la Lune
  });
});

describe("le monde de la matière", () => {
  const faireVivre = (donnee, choisis, s, secondes) => {
    const r = MATIERE.regler(donnee, choisis), etat = MATIERE.etatDeDepart(r, donnee.mode);
    for (let k = 0; k < secondes * 60; k++) MATIERE.avancer(etat, 1000 / 60, { r, mode: donnee.mode, s });
    return MATIERE.mesures(r, donnee.mode, s, etat);
  };
  it("distille : l'eau salée donne de l'eau douce à 100 °C, le vin de l'alcool à 78 °C", () => {
    const sale = faireVivre({ mode: "distillation" }, {}, 1, 20);
    expect(sale.temperature).toBeCloseTo(100, 0);
    expect(sale.recueilli).toBeGreaterThan(15);
    expect(sale.lignes[3]).toContain("sans sel");
    const vin = faireVivre({ mode: "distillation" }, { melange: 1 }, 0.75, 10);
    expect(vin.temperature).toBeCloseTo(78, 0);
    expect(vin.bout).toBe("l'alcool");
    expect(vin.degre).toBeGreaterThan(85);
    expect(faireVivre({ mode: "distillation" }, { melange: 1 }, 0.5, 20).recueilli).toBe(0);   // 70 °C : rien ne bout
    // Le palier : une plaque plus forte fait bouillir plus vite, pas plus chaud.
    expect(faireVivre({ mode: "distillation" }, {}, 1, 10).temperature).toBeLessThan(100.5);
  });
  it("sature : 36 g de sel dans 100 mL d'eau froide, à peine plus à chaud ; le sucre, bien plus", () => {
    expect(solubilite(1, 20)).toBe(36);
    expect(solubilite(1, 100)).toBe(39);
    expect(solubilite(2, 100)).toBe(480);
    const sel = { mode: "saturation" };
    expect(mesurer(MATIERE, sel, 40 / 60).lignes).toEqual(["versé : 40 g de sel", "dissous : 36 g", "au fond : 4 g : c'est saturé"]);
    expect(mesurer(MATIERE, sel, 40 / 60, { solute: 2 }).lignes[2]).toBe("tout est dissous");
    expect(mesurer(MATIERE, sel, 40 / 60, { eau: 100 }).depot).toBe(1);
  });
  it("calcule la concentration en masse : C = m ÷ V", () => {
    const c = { mode: "concentration" };
    expect(mesurer(MATIERE, c, 0.2).lignes).toEqual(["sucre : 20 g", "volume : 0,5 L", "concentration : 40 g/L", "au goût : sucré comme un soda"]);
    expect(mesurer(MATIERE, c, 0.25, { volume: 0.25 }).concentration).toBe(100);
    expect(mesurer(MATIERE, c, 0.25, { volume: 1 }).lignes[1]).toBe("volume : 1 L");
  });
  it("garde la masse dans le flacon fermé, la perd quand le gaz s'en va", () => {
    const ferme = faireVivre({ mode: "masse" }, {}, 1, 5), ouvert = faireVivre({ mode: "masse" }, { ballon: 0 }, 1, 5);
    expect(ferme.gaz).toBeCloseTo(5 * GAZ_PAR_GRAMME, 2);
    expect(ferme.balance).toBe(265);
    expect(ouvert.balance).toBeCloseTo(265 - 5 * GAZ_PAR_GRAMME, 1);
    expect(ferme.lignes).toEqual(["bicarbonate versé : 5,0 g", "gaz formé : 2,6 g", "la balance : 265,0 g"]);
  });
  it("fait monter l'eau d'un cinquième quand la laine de fer a pris le dioxygène", () => {
    expect(consomme(7, 1)).toBeCloseTo(21, 0);
    expect(consomme(7, 0)).toBe(0);
    expect(mesurer(MATIERE, { mode: "air" }, 1).lignes).toEqual(["jours : 7", "l'eau est montée de 21 %", "le dioxygène restant : 0 %"]);
  });
  it("noircit la plaque sous l'uranium, au soleil comme dans le noir, jamais sous le sel de cuisine", () => {
    expect(noircissement(6, 1)).toBeCloseTo(95, 0);
    expect(noircissement(6, 0)).toBe(0);
    expect(mesurer(MATIERE, { mode: "plaque" }, 0.5, { lumiere: 1 }).noirci).toBeCloseTo(mesurer(MATIERE, { mode: "plaque" }, 0.5).noirci, 9);
  });
  it("fabrique les noyaux palier par palier ; le Soleil s'arrête au carbone, la géante va jusqu'au fer et explose", () => {
    const e = { mode: "etoile" };
    expect(mesurer(MATIERE, e, sDeLaTemperature(15)).lignes[1]).toBe("on y fabrique de l'hélium");
    expect(MATIERE.ajuster(MATIERE.regler(e), "etoile", 1)).toBeCloseTo(plafondDeLEtoile(1), 9);
    expect(mesurer(MATIERE, e, plafondDeLEtoile(1)).lignes).toEqual(["au cœur : 100 millions de °C", "on y fabrique du carbone et de l'oxygène", "le Soleil ne chauffera pas plus"]);
    expect(mesurer(MATIERE, e, 1, { etoile: 20 }).lignes).toEqual(["au cœur : 3,0 milliards de °C", "on y fabrique du fer", "puis l'étoile explose : supernova"]);
  });
});

describe("le monde des nombres", () => {
  const cran = (de, a, v) => (v - de) / (a - de);
  it("additionne les fractions quand les parts tombent juste", () => {
    expect(mesurer(NOMBRES, { mode: "somme" }, cran(1, 12, 6)).lignes).toEqual(["en parts de 1/6", "1/2 = 3/6 et 1/3 = 2/6", "1/2 + 1/3 = 5/6"]);
    expect(mesurer(NOMBRES, { mode: "somme" }, cran(1, 12, 4)).juste).toBe(0);
    expect(mesurer(NOMBRES, { mode: "somme" }, cran(1, 12, 12), { paire: 2 }).lignes[2]).toBe("1/4 + 2/3 = 11/12");
    expect(mesurer(NOMBRES, { mode: "somme" }, cran(1, 12, 10), { paire: 3 }).lignes[2]).toBe("2/5 + 1/2 = 9/10");
  });
  it("multiplie et divise les fractions", () => {
    expect(mesurer(NOMBRES, { mode: "produit" }, 0.5).lignes[2]).toBe("1/2 × 1/3 = 1/6 du carré");
    expect(mesurer(NOMBRES, { mode: "produit" }, 0.75, { fraction: 4 }).produit).toBeCloseTo(3 / 16, 12);
    expect(mesurer(NOMBRES, { mode: "division" }, 3 / 6).lignes[2]).toBe("2 ÷ 1/4 = 2 × 4 = 8 verres");
    expect(ecrire(6, 8)).toBe("3/4");
  });
  it("calcule avec les relatifs", () => {
    expect(mesurer(NOMBRES, { mode: "soustraction" }, cran(-6, 6, -3)).lignes).toEqual(["5 − (−3)", "= 5 + 3", "= 8"]);
    expect(mesurer(NOMBRES, { mode: "oppose" }, cran(-10, 10, 4)).lignes).toEqual(["le nombre : 4", "son opposé : −4", "4 + (−4) = 0"]);
    expect(mesurer(NOMBRES, { mode: "signes" }, cran(-5, 5, -2)).lignes).toEqual(["(−3) × (−2)", "deux signes pareils : plus", "= 6"]);
    expect(mesurer(NOMBRES, { mode: "signes" }, cran(-5, 5, 2), { facteur: 3 }).resultat).toBe(6);
  });
  it("calcule les prix, les pourcentages, les soldes, les vitesses", () => {
    expect(mesurer(NOMBRES, { mode: "prix" }, 0.5).lignes).toEqual(["masse : 5 kg", "prix : 12,00 €", "le prix d'un kilo : 2,40 €"]);
    expect(mesurer(NOMBRES, { mode: "prix" }, 0, { forfait: 5 }).lignes[2]).toBe("0 kg coûte 5 € : pas proportionnel");
    expect(mesurer(NOMBRES, { mode: "pourcentage" }, 0.7).lignes).toEqual(["+ 20 % de 500 g", "= 500 × 1,2", "= 600 g"]);
    expect(mesurer(NOMBRES, { mode: "soldes" }, 0.4).lignes).toEqual(["100 € + 20 % = 120 €", "120 € − 20 % = 96,00 €", "plus bas qu'au départ"]);
    expect(mesurer(NOMBRES, { mode: "soldes" }, 0.4, { hausse: 25 }).lignes[2]).toBe("revenu pile à 100 €");
    expect(mesurer(NOMBRES, { mode: "course" }, sDeLaCourse(10)).lignes).toEqual(["100 m en 10 s", "vitesse : 10,0 m/s", "= 36 km/h"]);
    expect(mesurer(NOMBRES, { mode: "course" }, sDeLaCourse(7560), { parcours: 42195 }).kmh).toBeCloseTo(20.09, 1);
  });
});

describe("le monde des puissances", () => {
  const cran = (de, a, v) => (v - de) / (a - de);
  it("casse un nombre en briques premières", () => {
    expect(decomposer(60)).toEqual([2, 2, 3, 5]);
    expect(ecrireLesFacteurs([2, 2, 3, 5])).toBe("2² × 3 × 5");
    expect(mesurer(PUISSANCES, { mode: "facteurs" }, cran(2, 120, 60)).lignes).toEqual(["60", "= 2 × 2 × 3 × 5", "= 2² × 3 × 5"]);
    expect(mesurer(PUISSANCES, { mode: "facteurs" }, cran(2, 120, 61)).premier).toBe(1);
  });
  it("trouve le plus grand carreau et le premier clignotement commun", () => {
    expect(mesurer(PUISSANCES, { mode: "carreaux" }, cran(1, 120, 60)).lignes[2]).toBe("4 × 3 = 12 carreaux, sans couper");
    expect(mesurer(PUISSANCES, { mode: "carreaux" }, cran(1, 120, 70)).juste).toBe(0);
    expect(mesurer(PUISSANCES, { mode: "phares" }, cran(0, 60, 24)).ensemble).toBe(1);
    expect(mesurer(PUISSANCES, { mode: "phares" }, cran(0, 60, 12)).ensemble).toBe(0);
    expect(mesurer(PUISSANCES, { mode: "impairs" }, cran(0, 9, 3)).lignes).toEqual(["7 + 5 = 12", "7 = 2 × 3 + 1 ; 5 = 2 × 2 + 1", "pair : les points seuls font une paire"]);
    expect(mesurer(PUISSANCES, { mode: "impairs" }, cran(0, 9, 3), { second: 6 }).pair).toBe(0);
  });
  it("écrit les puissances de dix, les petites et les grandes", () => {
    expect(exposant(-3)).toBe("⁻³");
    expect(mesurer(PUISSANCES, { mode: "echelle" }, cran(-10, 3, -3)).lignes).toEqual(["10⁻³ m", "= 0,001 m", "une fourmi, un millimètre"]);
    expect(mesurer(PUISSANCES, { mode: "exposants" }, cran(-4, 6, 4)).lignes).toEqual(["10³ × 10⁴", "= 10³⁺⁴", "= 10⁷ = 10 000 000"]);
    expect(mesurer(PUISSANCES, { mode: "exposants" }, cran(-4, 6, -4)).lignes[1]).toBe("= 10³⁻⁴");
    expect(mesurer(PUISSANCES, { mode: "valise" }, cran(-10, 10, 8)).lignes).toEqual(["la distance du Soleil : 150 000 000 km", "= 1,5 × 10⁸", "écriture scientifique : oui"]);
    expect(mesurer(PUISSANCES, { mode: "valise" }, cran(-10, 10, -6), { grandeur: 2 }).scientifique).toBe(1);
    expect(mesurer(PUISSANCES, { mode: "valise" }, cran(-10, 10, 7)).scientifique).toBe(0);
    expect(mesurer(PUISSANCES, { mode: "louche" }, 7 / 12).lignes).toEqual(["en 1 an", "36 792 000 battements de cœur", "≈ 4 × 10⁷"]);
    expect(mesurer(PUISSANCES, { mode: "louche" }, 10 / 12).ordre).toBe(9);   // 30 ans : 1 × 10⁹
    expect(mesurer(PUISSANCES, { mode: "louche" }, 9 / 12).ordre).toBe(8);    // 20 ans : 7 × 10⁸
  });
  it("approche √2 sans jamais l'atteindre, simplifie les racines, construit l'escargot", () => {
    expect(mesurer(PUISSANCES, { mode: "racine2" }, cran(1, 50, 12)).lignes[0]).toBe("17/12 = 1,41667");
    expect(mesurer(PUISSANCES, { mode: "racine2" }, cran(1, 50, 29)).ecart).toBeLessThan(0.002);
    expect(mesurer(PUISSANCES, { mode: "simplifier" }, cran(2, 100, 50)).lignes).toEqual(["√50", "= √(25 × 2)", "= 5√2"]);
    expect(mesurer(PUISSANCES, { mode: "simplifier" }, cran(2, 100, 36)).lignes[2]).toBe("= 6 : un carré parfait");
    expect(mesurer(PUISSANCES, { mode: "pythagore" }, cran(1, 12, 4)).lignes.slice(0, 2)).toEqual(["√9 + √16 = 3 + 4 = 7", "√(9 + 16) = √25 = 5"]);
    expect(mesurer(PUISSANCES, { mode: "escargot" }, cran(1, 16, 4)).lignes[1]).toBe("la dernière hypoténuse : √5 ≈ 2,24");
  });
});

describe("le monde de la balance", () => {
  const s = (donnee, v, choisis = {}) => sDeLaValeur(BALANCE.regler(donnee, choisis), donnee.mode, v);
  const essai = (donnee, v, choisis = {}, etat = {}) => mesurer(BALANCE, donnee, s(donnee, v, choisis), choisis, etat);
  it("écrit les deux côtés, et ne redresse la balance qu'à la solution", () => {
    expect([membre(3, 2), membre(1, 10), membre(0, 10), membre(2, 0), membre(1, 0)]).toEqual(["3x + 2", "x + 10", "10", "2x", "x"]);
    expect(essai({ mode: "equation" }, 4).lignes).toEqual(["3x + 2 = x + 10", "x = 4 : 14 et 14", "la balance est droite"]);
    expect(essai({ mode: "equation" }, 2).lignes[2]).toBe("la droite descend");
    expect(essai({ mode: "equation" }, 6).ecart).toBe(4);
    expect(inclinaison(4)).toBeCloseTo(0.2, 9);
  });
  it("garde la solution à chaque ligne du calcul", () => {
    for (const pesee of [1, 2, 3, 4]) {
      expect(essai({ mode: "equation" }, 4, { pesee }).equilibre).toBe(1);
      expect(essai({ mode: "equation" }, 5, { pesee }).equilibre).toBe(0);
    }
    expect(essai({ mode: "equation", pesee: 5 }, 3).equilibre).toBe(1);
    expect(essai({ mode: "equation", pesee: 6 }, 5).equilibre).toBe(1);
    expect(essai({ mode: "equation", pesee: 7 }, 2).lignes[0]).toBe("2x + 9 = 5x + 3");
    expect(essai({ mode: "equation", pesee: 7 }, 2).equilibre).toBe(1);
  });
  it("compare les deux programmes de calcul d'une énigme", () => {
    expect(essai({ mode: "phrases" }, 9).lignes).toEqual(["2x + 7 = 25", "x = 9 : 25 = 25", "c'est la solution"]);
    expect(essai({ mode: "phrases" }, 5).lignes[1]).toBe("x = 5 : 17 < 25");
    expect(essai({ mode: "phrases", enigme: 2 }, 30).egal).toBe(1);
    expect(essai({ mode: "phrases", enigme: 2 }, 20).lignes[1]).toBe("x = 20 : 30 > 20");
    expect(essai({ mode: "phrases", enigme: 3 }, 7).egal).toBe(1);
    expect(valeurDuCurseur(BALANCE.regler({ mode: "phrases", enigme: 2 }), "phrases", 0)).toBe(10);
  });
  it("marque les essais de la balance penchée, et retourne le sens avec un nombre négatif", () => {
    expect(essai({ mode: "penchee" }, 3).lignes).toEqual(["2x + 3 < 11", "x = 3 : 9 < 11 ?", "oui : penche côté billes"]);
    expect(essai({ mode: "penchee" }, 4).lignes[2]).toBe("non : la balance est droite");
    expect(essai({ mode: "penchee" }, 5).lignes[2]).toBe("non : penche côté sacs");
    expect(essai({ mode: "penchee", inegalite: 3 }, -4).lignes).toEqual(["−2x < 6", "x = −4 : 8 < 6 ?", "non"]);
    expect(essai({ mode: "penchee", inegalite: 3 }, -2).vrai).toBe(1);
    // L'état garde les essais : ceux qui conviennent se comptent.
    const r = BALANCE.regler({ mode: "penchee", inegalite: 2 }), etat = BALANCE.etatDeDepart(r, "penchee");
    for (const v of [0, 1, 2, 3, 4, 5]) { const sv = sDeLaValeur(r, "penchee", v); BALANCE.avancer(etat, 16, { r, mode: "penchee", s: sv, m: BALANCE.mesures(r, "penchee", sv, etat) }); }
    expect(BALANCE.mesures(r, "penchee", sDeLaValeur(r, "penchee", 4), etat).trouvees).toBe(5);
    expect(etat.vus[5]).toBe(false);
  });
  it("ne choisit qu'avec le second indice : les sacs, les têtes et les pattes", () => {
    expect(essai({ mode: "systeme" }, 4).lignes).toEqual(["r + b = 10 et r = b + 2", "bleu 4, rouge 6", "les deux balances sont droites"]);
    expect(essai({ mode: "systeme" }, 5).second).toBe(0);
    expect(essai({ mode: "systeme", enquete: 2 }, 4).lignes).toEqual(["10 têtes, 28 pattes", "4 lapins, 6 poules", "28 pattes : c'est ça"]);
    expect(essai({ mode: "systeme", enquete: 2 }, 1).lignes.slice(1)).toEqual(["1 lapin, 9 poules", "22 pattes : pas assez"]);
    expect(essai({ mode: "systeme", enquete: 3 }, 5).second).toBe(1);
  });
  it("fait se croiser les droites, ou jamais, ou partout", () => {
    expect(essai({ mode: "droites" }, 1).lignes).toEqual(["y = x + 1 et y = 3 − x", "x = 1 : y = 2 et 2", "le point commun : (1 ; 2)"]);
    expect(essai({ mode: "droites" }, 0.5).lignes.slice(1)).toEqual(["x = 0,5 : y = 1,5 et 2,5", "écart 1"]);
    expect(essai({ mode: "droites", croisement: 2 }, 3).lignes[2]).toBe("écart 2 partout : jamais");
    expect(essai({ mode: "droites", croisement: 3 }, 2.5).lignes[2]).toBe("la même droite : une infinité");
    expect(essai({ mode: "droites", croisement: 4 }, 4).croise).toBe(1);
    expect(essai({ mode: "droites", croisement: 5 }, 2).lignes[2]).toBe("le point commun : (2 ; 4)");
    expect(BALANCE.ajuster(BALANCE.regler({ mode: "droites" }), "droites", 0.3)).toBeCloseTo(4 / 12, 9);
  });
});

describe("le monde des fonctions", () => {
  it("la machine sans recette rend son tableau aux entiers, et ne repasse par 2 qu'en 1, 4, 6 et 8", () => {
    TABLEAU_SANS_RECETTE.forEach((y, x) => expect(valeurDuPortrait(x)).toBeCloseTo(y, 9));
    // Sur une grille fine, la courbe ne touche 2 qu'aux quatre entiers du tableau.
    const touches = [];
    for (let k = 0; k < 8000; k++) {
      const a = valeurDuPortrait(k / 1000) - 2, b = valeurDuPortrait((k + 1) / 1000) - 2;
      if (a === 0 || a * b < 0) touches.push(Math.round(k / 1000));
    }
    if (Math.abs(valeurDuPortrait(8) - 2) < 1e-9) touches.push(8);
    expect([...new Set(touches)]).toEqual([1, 4, 6, 8]);
  });
  it("écrit les nombres sans zéro inutile", () => {
    expect(ecrireUnNombre(7)).toBe("7");
    expect(ecrireUnNombre(-0.5)).toBe("−0,5");
    expect(ecrireUnNombre(0.25)).toBe("0,25");
    expect(ecrireUnNombre(4 / 3)).toBe("1,33");
  });
  it("la boîte rend l'image de ce qu'on glisse : 3 donne 7, 10 donne 21, −½ donne 0", () => {
    const r = FONCTIONS.regler({ mode: "machine" });
    for (const [x, y] of [[3, 7], [5, 11], [10, 21], [-0.5, 0]]) {
      const m = FONCTIONS.mesures(r, "machine", sDeLaFonction(r, "machine", x));
      expect([m.x, m.image]).toEqual([x, y]);
    }
    expect(mesurer(FONCTIONS, { mode: "machine" }, sDeLaFonction(r, "machine", 3)).lignes).toEqual(["la boîte est fermée", "f(3) = 7", "0 essai"]);
    expect(mesurer(FONCTIONS, { mode: "machine", boite: 1 }, 0).lignes[0]).toBe("f(x) = 2x + 1");
    expect(mesurer(FONCTIONS, { mode: "machine", machine: 3, boite: 1 }, 0).lignes[0]).toBe("pas de recette : un tableau");
    // Le curseur reste sur ses crans : des demis pour 2x + 1.
    expect(valeurDuFonctions(r, "machine", 0.51)).toBe(4);
  });
  it("un essai s'inscrit quand on lâche le curseur, pas pendant qu'on le traîne", () => {
    const r = FONCTIONS.regler({ mode: "machine", machine: 2, cherche: 9 }), etat = FONCTIONS.etatDeDepart(r, "machine");
    const lacher = (x, tenu) => { const m = FONCTIONS.mesures(r, "machine", sDeLaFonction(r, "machine", x), etat); FONCTIONS.avancer(etat, 16, { r, mode: "machine", m, tenu }); };
    lacher(0, false);                                   // la position de départ : pas un essai
    expect(FONCTIONS.mesures(r, "machine", 0, etat).essais).toBe(0);
    for (const x of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) lacher(x, true);   // traîné d'un bout à l'autre
    expect(FONCTIONS.mesures(r, "machine", 0, etat).trouves).toBe(0);
    lacher(3, false);
    let m = FONCTIONS.mesures(r, "machine", sDeLaFonction(r, "machine", 3), etat);
    expect([m.essais, m.trouves, m.lignes[2]]).toEqual([1, 1, "antécédents de 9 : 1"]);
    lacher(-3, true); lacher(-3, false);
    m = FONCTIONS.mesures(r, "machine", 0, etat);
    expect([m.essais, m.trouves]).toEqual([2, 2]);
  });
  it("le portrait pose un point par x lâché, et compte les antécédents de la sortie cherchée", () => {
    const r = FONCTIONS.regler({ mode: "portrait", machine: 3, cherche: 2 }), etat = FONCTIONS.etatDeDepart(r, "portrait");
    expect(FONCTIONS.mesures(r, "portrait", sDeLaFonction(r, "portrait", 4)).lignes).toEqual(["une machine sans recette", "x = 4 : f(x) = 2", "f(x) = 2 : 0 trouvé"]);
    for (const x of [1, 2, 4]) {
      const m = FONCTIONS.mesures(r, "portrait", sDeLaFonction(r, "portrait", x), etat);
      FONCTIONS.avancer(etat, 16, { r, mode: "portrait", m, tenu: true });
      FONCTIONS.avancer(etat, 16, { r, mode: "portrait", m, tenu: false });
    }
    const m = FONCTIONS.mesures(r, "portrait", 0, etat);
    expect([m.points, m.trouves, m.lignes[2]]).toEqual([3, 2, "f(x) = 2 : 2 trouvés"]);
    expect(mesurer(FONCTIONS, { mode: "portrait", machine: 2 }, 0).lignes).toEqual(["f(x) = x²", "x = −3 : f(x) = 9", "0 point posé"]);
    // Le repère tient dans son cadre, la glissière court sous l'axe des x.
    const E = echelles(r);
    expect([E.X(0), E.X(8), E.Y(-1), E.Y(5)]).toEqual([CADRE.gauche, CADRE.droite, CADRE.bas, CADRE.haut]);
    expect(FONCTIONS.geometrie(r, "portrait")).toEqual({ depart: { x: CADRE.gauche, y: 252 }, fin: { x: CADRE.droite, y: 252 } });
  });
  it("le contrôle accepte un atelier bien écrit, et refuse une machine qui n'existe pas", () => {
    expect(controlerLAtelier(atelier("fonctions", { mode: "machine", cherche: 21 }, { reglages: [{ cle: "boite", nom: "La boîte" }], objectif: { corps: "c", mode: "arreter", mesure: { cle: "image", min: 21, max: 21 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("fonctions", { mode: "portrait", machine: 3, cherche: 2 }, { reglages: [{ cle: "courbe", nom: "Le portrait" }], objectif: { corps: "c", mesure: { cle: "trouves", min: 4 } } }))).toEqual([]);
    // Six machines depuis le 8 décembre au soir (1/x, x³ et √x en plus) : la septième n'existe pas.
    expect(controlerLAtelier(atelier("fonctions", { mode: "machine", machine: 7 }))).toContainEqual(expect.stringContaining("fonctions.machine"));
    expect(controlerLAtelier(atelier("fonctions", { mode: "machine" }, { reglages: [{ cle: "courbe", nom: "La courbe" }] }))).toContainEqual(expect.stringContaining("des fonctions, mode portrait"));
    expect(VALEURS_PAR_DEFAUT.machine.map((v) => v.nom)).toEqual(["la boîte A", "la boîte B", "la boîte C"]);
  });
});

// Les six modes du 8 décembre au soir : les étapes 3 à 9 de « La boîte noire ».
describe("le monde des fonctions, les étapes 3 à 9", () => {
  // Lit le compteur d'un mode pour la valeur v du curseur (et un état, s'il y a des essais).
  const lire = (donnee, v, etat) => { const r = FONCTIONS.regler(donnee); return FONCTIONS.mesures(r, donnee.mode, sDeLaFonction(r, donnee.mode, v), etat); };
  // Lâche le curseur sur chaque valeur, comme un doigt qui le pose puis le relève.
  const lacher = (donnee, etat, valeurs) => {
    const r = FONCTIONS.regler(donnee);
    for (const v of valeurs) {
      const m = FONCTIONS.mesures(r, donnee.mode, sDeLaFonction(r, donnee.mode, v), etat);
      FONCTIONS.avancer(etat, 16, { r, mode: donnee.mode, m, tenu: true });
      FONCTIONS.avancer(etat, 16, { r, mode: donnee.mode, m, tenu: false });
    }
    return etat;
  };

  it("le portrait connaît 1/x, x³ et √x, et ne pose pas de point là où il n'y a pas d'image", () => {
    expect(lire({ mode: "portrait", machine: 4 }, 0.25).image).toBe(4);
    expect(lire({ mode: "portrait", machine: 4 }, 0).lignes[1]).toBe("x = 0 : on ne divise pas par 0");
    expect(lire({ mode: "portrait", machine: 5 }, -2).image).toBe(-8);
    expect(lire({ mode: "portrait", machine: 6 }, 6.25).image).toBe(2.5);
    expect(lire({ mode: "portrait", machine: 6 }, -1).lignes[1]).toBe("x = −1 : pas de racine d'un négatif");
    const etat = lacher({ mode: "portrait", machine: 4 }, FONCTIONS.etatDeDepart(), [0, 0.5, 2]);
    expect(lire({ mode: "portrait", machine: 4 }, 1, etat).points).toBe(2);
  });

  it("le croisement : les forfaits se croisent en 40 minutes, x² et x + 2 en −1 et en 2", () => {
    const forfaits = { mode: "croisement", duo: 1 };
    expect(lire(forfaits, 40)).toMatchObject({ ecart: 0, f: 30, g: 30 });
    expect(lire(forfaits, 40).lignes).toEqual(["f(x) = 10 + 0,5x · g(x) = 0,75x", "x = 40 : f(x) = 30 · g(x) = 30", "f(x) = g(x) · 0 croisement trouvé"]);
    expect(lire(forfaits, 20).lignes[2]).toBe("f(x) > g(x) · 0 croisement trouvé");
    expect(lire(forfaits, 60).lignes[2]).toBe("f(x) < g(x) · 0 croisement trouvé");
    const etat = lacher({ mode: "croisement", duo: 2 }, FONCTIONS.etatDeDepart(), [-2, -1, 0, 2]);
    expect(lire({ mode: "croisement", duo: 2 }, 1, etat)).toMatchObject({ trouves: 2, points: 4 });
  });

  it("le croisement : x² = 2 ne tombe sur aucun cran, la loupe l'encadre entre 1,414 et 1,415", () => {
    const r = FONCTIONS.regler({ mode: "croisement", duo: 3 }), n = 40;
    for (let k = 0; k <= n; k++) expect(FONCTIONS.mesures(r, "croisement", k / n).ecart).not.toBe(0);
    const loupe = { mode: "croisement", duo: 3, loupe: 2 };
    expect(lire(loupe, 1.414).ecart).toBeLessThan(0);
    expect(lire(loupe, 1.415).ecart).toBeGreaterThan(0);
    expect(lire(loupe, 1.414).lignes[1]).toBe("x = 1,414 : f(x) = 1,999396 · g(x) = 2");
    // Le curseur tombe juste sur ses crans, sans traîne d'arrondi : 1,43 et pas 1,430 000 000 000 000 2.
    expect(valeurDuFonctions(FONCTIONS.regler({ mode: "croisement", duo: 3, loupe: 1 }), "croisement", 0.3)).toBe(1.43);
    expect(fenetreDesFonctions(FONCTIONS.regler({ mode: "croisement", duo: 1, loupe: 2 }), "croisement").a).toBe(80);   // pas de loupe pour les forfaits
  });

  it("les variations : la balle monte jusqu'à 1,5 s et 13,25 m, la randonnée change trois fois de sens", () => {
    const balle = { mode: "variations", profil: 1 };
    expect([1.4, 1.5, 1.6, 3].map((t) => lire(balle, t).sens)).toEqual([1, 0, -1, -1]);
    expect(lire(balle, 1.5).lignes).toEqual(["h(t) = 2 + 15t − 5t²", "t = 1,5 s : h(t) = 13,25 m", "au sommet : ça cesse de monter"]);
    expect(lire(balle, 0).image).toBe(2);
    expect(PROFILS[1].f(3)).toBe(2);
    // La randonnée passe par ses points, monte ou descend sans hésiter entre eux.
    for (const [x, y] of RANDONNEE) expect(altitude(x)).toBe(y);
    for (let k = 0; k < RANDONNEE.length - 1; k++) {
      const [x0, y0] = RANDONNEE[k], [x1, y1] = RANDONNEE[k + 1];
      for (let i = 0; i < 20; i++) {
        const a = altitude(x0 + ((x1 - x0) * i) / 20), b = altitude(x0 + ((x1 - x0) * (i + 1)) / 20);
        expect(Math.sign(b - a)).toBe(Math.sign(y1 - y0));
      }
    }
    const rando = { mode: "variations", profil: 2 };
    expect([1, 3, 4, 5, 6].map((x) => sensDeVariation(PROFILS[2], x))).toEqual([1, 0, -1, 0, 1]);
    expect(lire(rando, 5).lignes.slice(1)).toEqual(["x = 5 km : f(x) = 800 m", "au plus bas : ça cesse de descendre"]);
    expect(lire(rando, 3).lignes[1]).toBe("x = 3 km : f(x) = 1\u202f200 m");
  });

  it("la course : √x devant avant 1, x³ après, les trois à égalité en 0 et en 1", () => {
    expect(lire({ mode: "course" }, 0.5)).toMatchObject({ devant: 1 });
    expect(lire({ mode: "course" }, 0.5).lignes).toEqual(["x = 0,5", "√x = 0,7071 · x² = 0,25 · x³ = 0,125", "devant : √x, derrière : x³"]);
    expect(lire({ mode: "course" }, 1)).toMatchObject({ ecart: 0, devant: 0 });
    expect(lire({ mode: "course" }, 0)).toMatchObject({ ecart: 0, devant: 0 });
    expect(lire({ mode: "course" }, 1.5).devant).toBe(3);
  });

  it("le miroir : le pli remet x² en place, le demi-tour x³, 1/x et x³ − 4x, rien ne remet x² + x", () => {
    const remet = (reflet, pli) => lire({ mode: "miroir", reflet, pli }, 1).coincide;
    expect([1, 2, 3, 4, 5].map((k) => remet(k, 1))).toEqual([1, 0, 0, 0, 0]);
    expect([1, 2, 3, 4, 5].map((k) => remet(k, 2))).toEqual([0, 1, 1, 0, 1]);
    expect([1, 2, 3, 4, 5].map((k) => remet(k, 0))).toEqual([0, 0, 0, 0, 0]);
    expect(lire({ mode: "miroir", reflet: 4 }, 1).lignes).toEqual(["f(x) = x² + x", "f(1) = 2 · f(−1) = 0", "ici, f(−x) n'est ni f(x) ni −f(x)"]);
    // Le piège de l'étape : x³ − 4x vaut 0 en 2 et en −2, et elle est pourtant impaire.
    expect(lire({ mode: "miroir", reflet: 5 }, 2).lignes[2]).toBe("f(−x) = f(x) = −f(x) = 0");
    expect(lire({ mode: "miroir", reflet: 5 }, 1).lignes[2]).toBe("ici, f(−x) = −f(x)");
    expect(lire({ mode: "miroir", reflet: 3, pli: 2 }, 0).lignes[1]).toBe("f(0) : on ne divise pas par 0");
    expect(lire({ mode: "miroir", reflet: 1, pli: 1 }, 2).lignes[2]).toBe("plié : la courbe retombe sur elle-même");
  });

  it("le tableau de signes se remplit case par case ; le quotient n'a pas de valeur en −3", () => {
    const produit = { mode: "signes", ecriture: 1 };
    expect(lire(produit, 0)).toMatchObject({ valeur: -6, signe: -1 });
    expect(lire(produit, 0).lignes).toEqual(["x = 0", "x − 2 = −2 · x + 3 = 3", "(x − 2)(x + 3) = −6 : négatif"]);
    expect([-5, -3, 2, 4].map((x) => lire(produit, x).signe)).toEqual([1, 0, 0, 1]);
    const etat = lacher(produit, FONCTIONS.etatDeDepart(), [-5, 0, 1]);
    expect(lire(produit, 0, etat).cases).toBe(2);              // deux morceaux, aucun zéro
    lacher(produit, etat, [-3, 2, 5.5]);
    expect(lire(produit, 0, etat).cases).toBe(5);
    const quotient = { mode: "signes", ecriture: 2 };
    expect(lire(quotient, -3).lignes[2]).toBe("(x − 2)/(x + 3) : interdit en −3");
    expect(Number.isNaN(lire(quotient, -3).signe)).toBe(true);
    expect(lire(quotient, 2).signe).toBe(0);
    expect(lacher(quotient, FONCTIONS.etatDeDepart(), [-3]) && lire(quotient, 0, lacher(quotient, FONCTIONS.etatDeDepart(), [-3])).cases).toBe(1);
  });

  it("le modèle du carré colle aux quatre relevés, la droite à deux, la proportion à un", () => {
    expect([1, 2, 3].map((modele) => lire({ mode: "modele", modele }, 0).colle)).toEqual([2, 1, 4]);
    expect([1, 2, 3].map((modele) => lire({ mode: "modele", modele, releves: 2 }, 0).colle)).toEqual([2, 1, 2]);
    expect(lire({ mode: "modele", modele: 3 }, 130).lignes).toEqual(["d = v² ÷ 100", "v = 130 km/h : d = 169 m", "colle à 4 relevés sur 4"]);
    expect(lire({ mode: "modele", modele: 1 }, 20).lignes[1]).toBe("v = 20 km/h : d = −20 m, absurde");
    expect([20, 30, 70, 100, 130].map((v) => lire({ mode: "modele", modele: 3 }, v).dedans)).toEqual([0, 1, 1, 1, 0]);
    expect(lire({ mode: "modele", modele: 3 }, 70).distance).toBe(49);
  });

  it("pose le curseur d'une fiche sur sa glissière, mode par mode", () => {
    expect(departDuCurseur({ mode: "machine", machine: 1 }, 0)).toEqual({ x: 80, y: 256 });
    expect(departDuCurseur({ mode: "portrait", machine: 2 }, 0)).toEqual({ x: 170, y: 252 });
    expect(departDuCurseur({ mode: "signes" }, 0)).toEqual({ x: (TABLEAU.gauche + TABLEAU.droite) / 2, y: 232 });
    expect(departDuCurseur({ mode: "variations", profil: 1 }, 0)).toEqual({ x: CADRE.gauche, y: 261 });
    expect(departDuCurseur({ mode: "modele" }, 150)).toEqual({ x: CADRE.droite, y: 252 });
    // Avec le tableau de flèches, le repère rétrécit pour lui laisser la place.
    expect(echelles(FONCTIONS.regler({ mode: "variations", fleches: 1 }), "variations").Y(0)).toBe(172);
  });

  it("le contrôle accepte les ateliers des six modes du soir, et refuse un réglage d'un autre mode", () => {
    const ok = (donnee, extra) => expect(controlerLAtelier(atelier("fonctions", donnee, extra))).toEqual([]);
    ok({ mode: "croisement", duo: 3 }, { reglages: [{ cle: "loupe", nom: "La loupe" }] });
    ok({ mode: "croisement", duo: 1 }, { objectif: { corps: "c", mode: "arreter", mesure: { cle: "ecart", min: 0, max: 0 } } });
    ok({ mode: "variations", profil: 2, fleches: 1 }, { reglages: [{ cle: "profil", nom: "La courbe" }] });
    ok({ mode: "course" }, { objectif: { corps: "c", mode: "arreter", mesure: [{ cle: "ecart", max: 0 }, { cle: "x", min: 0.5 }] } });
    ok({ mode: "miroir", reflet: 1, pli: 2 }, { reglages: [{ cle: "reflet", nom: "La courbe", valeurs: [{ nom: "x²", valeur: 1 }, { nom: "1/x", valeur: 3 }] }], objectif: { corps: "c", mesure: { cle: "coincide", min: 1 } } });
    ok({ mode: "signes", ecriture: 2 }, { objectif: { corps: "c", mesure: { cle: "cases", min: 5 } } });
    ok({ mode: "modele", releves: 2 }, { reglages: [{ cle: "modele", nom: "Le modèle" }], objectif: { corps: "c", reglages: { modele: 3 }, mesure: { cle: "colle", min: 2 } } });
    expect(controlerLAtelier(atelier("fonctions", { mode: "course", machine: 1 }))).toContainEqual(expect.stringContaining("inconnu pour le mode"));
    expect(controlerLAtelier(atelier("fonctions", { mode: "signes" }, { reglages: [{ cle: "pli", nom: "Le pli" }] }))).toContainEqual(expect.stringContaining("mode miroir"));
    expect(controlerLAtelier(atelier("fonctions", { mode: "modele", releves: 5 }))).toContainEqual(expect.stringContaining("fonctions.releves"));
    expect(controlerLAtelier(atelier("fonctions", { mode: "miroir" }, { objectif: { corps: "c", mesure: { cle: "trouves", min: 1 } } }))).toContainEqual(expect.stringContaining("objectif.mesure.cle"));
    for (const cle of ["duo", "loupe", "profil", "fleches", "reflet", "pli", "ecriture", "modele"]) expect(VALEURS_PAR_DEFAUT[cle].length).toBeGreaterThanOrEqual(2);
    // Chaque réglage du monde, avec ses valeurs par défaut, passe le contrôle (un nom tient en 14 signes).
    for (const [mode, cles] of Object.entries(FONCTIONS.reglages)) for (const cle of cles) {
      expect(controlerLAtelier(atelier("fonctions", { mode }, { reglages: [{ cle, nom: "Un réglage" }] }))).toEqual([]);
    }
  });
});

describe("les mondes de la seconde : les réels, la logique, le carré de la balance", () => {
  // Lit le compteur d'un monde pour la valeur v du curseur (et un état, s'il y a des essais).
  const lire = (MONDE, sDe, donnee, v, etat) => { const r = MONDE.regler(donnee); return MONDE.mesures(r, donnee.mode, sDe(r, donnee.mode, v), etat); };
  // Lâche le curseur sur chaque valeur, comme un doigt qui le pose puis le relève.
  const lacher = (MONDE, sDe, donnee, valeurs) => {
    const r = MONDE.regler(donnee), etat = MONDE.etatDeDepart(r, donnee.mode);
    for (const v of valeurs) {
      const m = MONDE.mesures(r, donnee.mode, sDe(r, donnee.mode, v), etat);
      MONDE.avancer(etat, 16, { r, mode: donnee.mode, m, tenu: true });
      MONDE.avancer(etat, 16, { r, mode: donnee.mode, m, tenu: false });
    }
    return etat;
  };

  it("l'intervalle : le crochet tourné vers l'extérieur exclut le bord, même vu de très près (zero8)", () => {
    const i2 = { mode: "intervalle", intervalle: 2 };   // [−2 ; 3[
    expect(lire(REELS, sDuReel, i2, -2)).toMatchObject({ dedans: 1, lignes: ["[−2 ; 3[ : −2 ≤ x < 3", "x = −2", "dans [−2 ; 3[ : le bord est compris"] });
    expect(lire(REELS, sDuReel, i2, 3)).toMatchObject({ dedans: 0, lignes: [expect.anything(), "x = 3", "hors de [−2 ; 3[ : le bord est exclu"] });
    // À la loupe la plus forte, 2,995 est encore dedans : il n'y a pas de « dernier nombre » avant 3.
    expect(lire(REELS, sDuReel, { ...i2, zoom: 2 }, 2.995).dedans).toBe(1);
    expect(lire(REELS, sDuReel, { mode: "intervalle", intervalle: 1 }, 18.5).lignes[1]).toBe("t = 18,5 °C");
    expect(departSurLaDroite({ mode: "intervalle", intervalle: 1 }, 20)).toEqual({ x: 160, y: 252 });
  });

  it("la distance oublie le signe, et compte les deux bords trouvés (zero9)", () => {
    expect(lire(REELS, sDuReel, { mode: "distance", centre: 5 }, 3).lignes[1]).toBe("|3 − 5| = |−2| = 2");
    expect(lire(REELS, sDuReel, { mode: "distance", centre: -5 }, -4).lignes[1]).toBe("|−4 + 5| = 1");
    // 3 et 7 sont pile à 2 de 5 ; 5 et 8 non.
    const etat = lacher(REELS, sDuReel, { mode: "distance", centre: 5 }, [3, 7, 8, 5]);
    expect(lire(REELS, sDuReel, { mode: "distance", centre: 5 }, 4, etat)).toMatchObject({ ecart: 1, dedans: 1, trouves: 2 });
  });

  it("la division posée : 1/8 s'arrête, 1/7 tourne sur six chiffres, 1/6 et 1/12 tournent sur un (racine9)", () => {
    expect(divisionPosee(8)).toMatchObject({ chiffres: [1, 2, 5], arret: true });
    expect(divisionPosee(7)).toMatchObject({ chiffres: [1, 4, 2, 8, 5, 7], arret: false, debut: 0 });
    expect(divisionPosee(6)).toMatchObject({ chiffres: [1, 6], arret: false, debut: 1 });
    expect(divisionPosee(12)).toMatchObject({ chiffres: [0, 8, 3], arret: false, debut: 2 });
    // Les q qui donnent un décimal, de 1 à 12 : ceux qui ne sont faits que de 2 et de 5.
    const decimaux = Array.from({ length: 12 }, (_, i) => i + 1).filter((q) => divisionPosee(q).arret || q === 1);
    expect(decimaux).toEqual([1, 2, 4, 5, 8, 10]);
    const etat = lacher(REELS, sDuReel, { mode: "decimal" }, [1, 2, 3, 4, 5, 8, 10, 7]);
    expect(lire(REELS, sDuReel, { mode: "decimal" }, 7, etat)).toMatchObject({ decimal: 0, periode: 6, trouves: 6, lignes: ["1/7 = 0,142857…", "le reste 1 revient : ça recommence", "pas décimal : dans ℚ, pas dans 𝔻"] });
  });

  it("les familles : douze nombres, chacun dans la plus petite qui le contient (racine9)", () => {
    expect(A_RANGER).toHaveLength(12);
    const famille = (ecrit) => A_RANGER.find((n) => n.ecrit === ecrit).famille;
    expect([famille("7"), famille("−3"), famille("0,5"), famille("1/3"), famille("√2")]).toEqual([1, 2, 3, 4, 5]);
    expect([famille("−12/4"), famille("√9"), famille("−1/4"), famille("22/7"), famille("π")]).toEqual([2, 1, 3, 4, 5]);
    const etat = lacher(REELS, sDuReel, { mode: "familles" }, [0, 1, 2]);
    expect(lire(REELS, sDuReel, { mode: "familles" }, 3, etat)).toMatchObject({ famille: 4, ranges: 3 });
  });

  it("l'évolution : après + 25 %, − 20 % ramène au départ ; après + 20 %, aucun cran entier (recette9)", () => {
    expect(lire(REELS, sDuReel, { mode: "evolution", prix: 80, montee: 25 }, 20)).toMatchObject({ final: 80, ecart: 0, lignes: [expect.anything(), "80 € × 1,25 × 0,8 = 80 €", expect.anything()] });
    expect(lire(REELS, sDuReel, { mode: "evolution", prix: 80, montee: 25 }, 25).final).toBe(75);
    expect(lire(REELS, sDuReel, { mode: "evolution", prix: 80, montee: 100 }, 50).ecart).toBe(0);
    for (let remise = 0; remise <= 60; remise++) expect(lire(REELS, sDuReel, { mode: "evolution", prix: 80, montee: 20 }, remise).ecart, remise).not.toBe(0);
    // Trois hausses de 10 % : × 1,331 ; il en faut huit pour dépasser le double.
    expect(lire(REELS, sDuReel, { mode: "suite", taux: 10 }, 3).valeur).toBe(133.1);
    expect(lire(REELS, sDuReel, { mode: "suite", taux: 10 }, 7).double).toBe(0);
    expect(lire(REELS, sDuReel, { mode: "suite", taux: 10 }, 8).double).toBe(1);
    expect(valeurDuReel(REELS.regler({ mode: "suite" }), "suite", 1)).toBe(12);
  });

  it("les ensembles : la classe de vingt, cinq dans les deux, quatre dans aucun (robot11)", () => {
    const U = UNIVERS[1], classe = Array.from({ length: 20 }, (_, i) => i + 1);
    expect(classe.filter((n) => zoneDe(U, n) === 2)).toEqual([2, 4, 9, 14, 19]);
    expect(classe.filter((n) => zoneDe(U, n) === 4)).toEqual([8, 15, 17, 20]);
    expect(classe.filter((n) => dansLEnsemble(2, zoneDe(U, n)))).toHaveLength(16);   // 12 + 9 − 5
    // De 1 à 20, ni pair ni multiple de 3 : 1, 5, 7, 11, 13, 17, 19.
    expect(classe.filter((n) => dansLEnsemble(3, zoneDe(UNIVERS[2], n)))).toEqual([1, 5, 7, 11, 13, 17, 19]);
    const etat = lacher(LOGIQUE, sDeLaLogique, { mode: "ensembles", univers: 1, zone: 1 }, [2, 4, 9, 14, 19, 8]);
    expect(lire(LOGIQUE, sDeLaLogique, { mode: "ensembles", univers: 1, zone: 1 }, 3, etat)).toMatchObject({ dans: 0, ranges: 6, trouves: 5 });
    expect(departDeLaLogique({ mode: "ensembles", univers: 1 }, 1)).toEqual({ x: 40, y: 252 });
  });

  it("pour tout, il existe : un contre-exemple démolit, un exemple prouve, quarante essais ne prouvent rien (robot12)", () => {
    const tous = { mode: "quantificateurs", enonce: 1 }, existe = { mode: "quantificateurs", enonce: 2 }, euler = { mode: "quantificateurs", enonce: 3 };
    expect(lire(LOGIQUE, sDeLaLogique, tous, 12, lacher(LOGIQUE, sDeLaLogique, tous, [4, 8]))).toMatchObject({ verdict: 0, lignes: [expect.anything(), "12 = 4 × 3", "vraie pour 2 essais : pas une preuve"] });
    expect(lire(LOGIQUE, sDeLaLogique, tous, 12, lacher(LOGIQUE, sDeLaLogique, tous, [4, 6])).verdict).toBe(-1);
    expect(lire(LOGIQUE, sDeLaLogique, existe, 12, lacher(LOGIQUE, sDeLaLogique, existe, [6, 8])).lignes[2]).toBe("exemple 8 : la phrase est vraie");
    // n² + n + 41 : premier pour n de 0 à 39, et 1 681 = 41 × 41 pour n = 40.
    for (let n = 0; n <= 39; n++) expect(estPremier(n * n + n + 41), n).toBe(true);
    expect(estPremier(1681)).toBe(false);
    const etat = lacher(LOGIQUE, sDeLaLogique, euler, Array.from({ length: 40 }, (_, n) => n));
    expect(lire(LOGIQUE, sDeLaLogique, euler, 0, etat).verdict).toBe(0);
    expect(lire(LOGIQUE, sDeLaLogique, euler, 40, lacher(LOGIQUE, sDeLaLogique, euler, [40]))).toMatchObject({ vrai: 0, verdict: -1, lignes: [expect.anything(), expect.stringMatching(/^40² \+ 40 \+ 41 = 1.681 = 41 × 41$/), "contre-exemple 40 : la phrase est fausse"] });
  });

  it("le carré de la balance : deux solutions pour 9, une pour 0, aucune pour −4 (balance8)", () => {
    const etat = lacher(BALANCE, sDeLaValeur, { mode: "carre", carre: 9 }, [3, -3, 2]);
    expect(lire(BALANCE, sDeLaValeur, { mode: "carre", carre: 9 }, -3, etat)).toMatchObject({ equilibre: 1, trouvees: 2, lignes: ["x² = 9", "x = −3 : (−3)² = 9", expect.anything()] });
    expect(lire(BALANCE, sDeLaValeur, { mode: "carre", carre: 0 }, 0).equilibre).toBe(1);
    for (let v = -4; v <= 4; v += 0.5) expect(lire(BALANCE, sDeLaValeur, { mode: "carre", carre: -4 }, v).equilibre, v).toBe(0);
    for (let v = -4; v <= 4; v += 0.5) expect(lire(BALANCE, sDeLaValeur, { mode: "carre", carre: 2 }, v).equilibre, v).toBe(0);
  });

  it("le contrôle accepte chaque réglage des trois mondes, et refuse une donnée hors bornes", () => {
    for (const [monde, MONDE] of [["reels", REELS], ["logique", LOGIQUE]]) {
      for (const [mode, cles] of Object.entries(MONDE.reglages)) {
        expect(controlerLAtelier(atelier(monde, { mode })), monde + " " + mode).toEqual([]);
        for (const cle of cles) expect(controlerLAtelier(atelier(monde, { mode }, { reglages: [{ cle, nom: "Un réglage" }] })), monde + " " + cle).toEqual([]);
      }
    }
    expect(controlerLAtelier(atelier("balance", { mode: "carre", carre: -4 }, { reglages: [{ cle: "carre", nom: "Le carré" }], objectif: { corps: "c", mesure: { cle: "trouvees", min: 2 } } }))).toEqual([]);
    expect(controlerLAtelier(atelier("reels", { mode: "intervalle", intervalle: 7 }))).toContainEqual(expect.stringContaining("reels.intervalle"));
    expect(controlerLAtelier(atelier("logique", { mode: "ensembles", enonce: 1 }))).toContainEqual(expect.stringContaining("inconnu pour le mode"));
    expect(controlerLAtelier(atelier("reels", { mode: "decimal" }, { objectif: { corps: "c", mesure: { cle: "verdict", min: 1 } } }))).toContainEqual(expect.stringContaining("objectif.mesure.cle"));
    // Les clés des réglages sont propres à chaque monde : VALEURS_PAR_DEFAUT les met toutes ensemble.
    for (const cle of ["intervalle", "zoom", "centre", "bande", "montee", "taux", "univers", "zone", "enonce", "carre"]) expect(VALEURS_PAR_DEFAUT[cle].length, cle).toBeGreaterThanOrEqual(2);
  });
});

describe("les mondes de la seconde du 9 décembre 2026 : le repère, le hasard, le python", () => {
  // Les mêmes aides que pour les réels et la logique : lire le compteur, lâcher le curseur.
  const lire = (MONDE, sDe, donnee, v, etat) => { const r = MONDE.regler(donnee); return MONDE.mesures(r, donnee.mode, sDe(r, donnee.mode, v), etat); };
  const lacher = (MONDE, sDe, donnee, valeurs) => {
    const r = MONDE.regler(donnee), etat = MONDE.etatDeDepart(r, donnee.mode);
    for (const v of valeurs) {
      const m = MONDE.mesures(r, donnee.mode, sDe(r, donnee.mode, v), etat);
      MONDE.avancer(etat, 16, { r, mode: donnee.mode, m, tenu: true });
      MONDE.avancer(etat, 16, { r, mode: donnee.mode, m, tenu: false });
    }
    return etat;
  };

  it("les rails : le déterminant s'annule pile quand v est un multiple de u (tresor7)", () => {
    expect(lire(REPERE, sDuRepere, { mode: "rails", rail: 1 }, 9)).toMatchObject({ det: 0, paralleles: 1, lignes: ["u (2 ; 3)   v (6 ; 9)", "2 × 9 − 6 × 3 = 0", "parallèles : v = 3 u"] });
    expect(lire(REPERE, sDuRepere, { mode: "rails", rail: 1 }, 7)).toMatchObject({ det: -4, paralleles: 0, lignes: [expect.anything(), "2 × 7 − 6 × 3 = −4", "ils se croisent en (−21 ; −31,5)"] });
    // Un seul cran parallèle par premier rail : 9 pour (2 ; 3), 2 pour (3 ; 1), 4,5 pour (4 ; 3).
    for (const [rail, seul] of [[1, 9], [2, 2], [3, 4.5]]) {
      const paralleles = [];
      for (let y = 0; y <= 10; y += 0.5) if (lire(REPERE, sDuRepere, { mode: "rails", rail }, y).paralleles) paralleles.push(y);
      expect(paralleles, "rail " + rail).toEqual([seul]);
    }
    // La pointe de v monte sur la verticale x = 12 du quadrillage.
    expect(departDansLeRepere({ mode: "rails" }, 0)).toEqual(versLaVue(QUADRILLAGES.rails, 12, 0));
    expect(departDansLeRepere({ mode: "rails" }, 10)).toEqual(versLaVue(QUADRILLAGES.rails, 12, 10));
  });

  it("la flèche étirée : ku = (3k ; 2k), de longueur |k| √13 (tresor11)", () => {
    expect(lire(REPERE, sDuRepere, { mode: "etirer" }, 1.5)).toMatchObject({ vx: 4.5, vy: 3, lignes: ["k = 1,5", "1,5 × (3 ; 2) = (4,5 ; 3)", "longueur √(4,5² + 3²) ≈ 5,41"] });
    expect(lire(REPERE, sDuRepere, { mode: "etirer" }, -2)).toMatchObject({ vx: -6, vy: -4 });
    expect(lire(REPERE, sDuRepere, { mode: "etirer" }, -2).longueur).toBeCloseTo(2 * Math.sqrt(13), 9);
    expect(lire(REPERE, sDuRepere, { mode: "etirer" }, 0).lignes[2]).toBe("longueur 0 : la flèche nulle");
    // La pointe de ku glisse sur la droite de u : le départ de k = 1 est le bout de u.
    expect(departDansLeRepere({ mode: "etirer" }, 1)).toEqual(versLaVue(QUADRILLAGES.etirer, 3, 2));
  });

  it("la droite : M(6 ; 5) est sur 2x − 3y + 3 = 0, M(6 ; 4) n'y est pas, x − 3 = 0 jamais (tresor12)", () => {
    expect(lire(REPERE, sDuRepere, { mode: "droite", equation: 1 }, 4)).toMatchObject({ valeur: 3, dessus: 0, lignes: ["2x − 3y + 3 = 0", "M(6 ; 4) : 2 × 6 − 3 × 4 + 3 = 3", "M n'est pas sur la droite"] });
    expect(lire(REPERE, sDuRepere, { mode: "droite", equation: 1 }, 5).dessus).toBe(1);
    expect(lire(REPERE, sDuRepere, { mode: "droite", equation: 2 }, 5).dessus).toBe(1);   // la même droite
    for (let y = 0; y <= 8; y += 0.5) expect(lire(REPERE, sDuRepere, { mode: "droite", equation: 3 }, y).dessus, y).toBe(0);
    expect(calculPose(EQUATIONS[3], 6, 4)).toBe("6 − 3");
    // Les nombres des fiches : (3 ; 3) est sur le rail, (9 ; 7) aussi.
    for (const [x, y] of [[3, 3], [9, 7], [0, 1]]) expect(2 * x - 3 * y + 3).toBe(0);
  });

  it("le projeté : le plus court est à angle droit, et sur la pente ce n'est pas le point juste dessous (compas12)", () => {
    expect(projete(TERRAINS[1])).toEqual({ tH: 3, AH: 4, tV: 3 });
    const pente = projete(TERRAINS[2]);
    expect(pente.tH).toBeCloseTo(5, 9); expect(pente.AH).toBeCloseTo(5, 9); expect(pente.tV).toBeCloseTo(1.25, 9);
    expect(lire(REPERE, sDuRepere, { mode: "projete", terrain: 1 }, 6)).toMatchObject({ am: 5, angle: 53, pied: 0, lignes: ["AM = 5", "angle en M : 53°"] });
    expect(lire(REPERE, sDuRepere, { mode: "projete", terrain: 1 }, 3)).toMatchObject({ am: 4, angle: 90, pied: 1 });
    expect(lire(REPERE, sDuRepere, { mode: "projete", terrain: 1 }, 5).am).toBeCloseTo(Math.sqrt(20), 9);
    // Le plus court, cran par cran : un seul, H.
    for (const terrain of [1, 2]) {
      const r = REPERE.regler({ mode: "projete", terrain }), longueurs = [];
      for (let t = 0; t <= (terrain === 1 ? 9 : 10); t += 0.5) longueurs.push([t, REPERE.mesures(r, "projete", sDuRepere(r, "projete", t)).am]);
      const plusCourt = longueurs.reduce((a, b) => (b[1] < a[1] ? b : a));
      expect(plusCourt[0], "terrain " + terrain).toBe(terrain === 1 ? 3 : 5);
    }
    // L'ombre de la pente : AV = 7 − 0,75 = 6,25, l'hypoténuse du triangle AHV.
    expect(Math.hypot(5, 5 - 1.25)).toBeCloseTo(6.25, 9);
  });

  it("les événements d'un dé : 4 faces pour A ∪ B, 1 pour A ∩ B, 3 pour le contraire de A (des11)", () => {
    const faces = [1, 2, 3, 4, 5, 6];
    expect(faces.map(zoneDeLaFace)).toEqual([4, 1, 4, 1, 3, 2]);
    expect([1, 2, 3, 4].map((choix) => faces.filter((f) => realise(choix, f)))).toEqual([[2, 4, 5, 6], [6], [1, 3, 5], [1, 3]]);
    const etat = lacher(HASARD, sDuHasard, { mode: "evenements", evenement: 1 }, faces);
    expect(lire(HASARD, sDuHasard, { mode: "evenements", evenement: 1 }, 5, etat)).toMatchObject({ ranges: 6, trouves: 4, lignes: ["face 5 : pair non, plus de 4 oui", "dans A ∪ B", "4 faces sur 6 : P(A ∪ B) = 4/6"] });
    expect(lire(HASARD, sDuHasard, { mode: "evenements", evenement: 3 }, 5, etat).lignes[2]).toBe("3 faces sur 6 : P(Ā) = 3/6");
    // Une face posée sans avoir touché le curseur n'est pas rangée.
    expect(lire(HASARD, sDuHasard, { mode: "evenements", evenement: 1 }, 2, HASARD.etatDeDepart()).ranges).toBe(0);
    // Chaque face a sa place dans sa zone : dans A si elle est paire, dans B si elle dépasse 4.
    const dans = (p, c) => Math.hypot(p.x - c.x, p.y - c.y) < VENN.rayon - 12, dehors = (p, c) => Math.hypot(p.x - c.x, p.y - c.y) > VENN.rayon + 12;
    for (const f of faces) {
      expect(f % 2 === 0 ? dans(PLACES[f], VENN.A) : dehors(PLACES[f], VENN.A), "face " + f + " et A").toBe(true);
      expect(f > 4 ? dans(PLACES[f], VENN.B) : dehors(PLACES[f], VENN.B), "face " + f + " et B").toBe(true);
    }
  });

  it("les échantillons : la fourchette 1/√n garde à peu près 95 % des points, et se resserre (sondage9)", () => {
    expect(suiteAuHasard(7)()).toBe(suiteAuHasard(7)());   // la même graine, les mêmes lancers
    expect(lire(HASARD, sDuHasard, { mode: "echantillons" }, 100).lignes).toEqual(["40 échantillons de 100 lancers", "fourchette 0,5 ± 0,1", expect.stringMatching(/^\d+ sur 40 dans la fourchette$/)]);
    let dedans = 0, total = 0;
    for (const proportion of [1, 2]) for (const serie of [1, 2, 3]) for (const n of TAILLES) {
      const m = lire(HASARD, sDuHasard, { mode: "echantillons", proportion, serie }, n);
      expect(m.dedans, proportion + "/" + serie + "/" + n).toBeGreaterThanOrEqual(34);
      dedans += m.dedans; total += 40;
    }
    expect(dedans / total).toBeGreaterThan(0.93);
    // Les nuages de la fiche (1re série) : de 0,2 à 0,9 pour 10 lancers, dans un trait pour 10 000.
    const dix = frequences(1, 1, 10), dixMille = frequences(1, 1, 10000);
    expect(Math.min(...dix)).toBe(0.2); expect(Math.max(...dix)).toBe(0.9);
    expect(Math.max(...dixMille) - Math.min(...dixMille)).toBeLessThan(0.04);
    // Le défi de la fiche : 1/√n ≤ 0,02 à partir de 5 000, pas à 2 000.
    expect(lire(HASARD, sDuHasard, { mode: "echantillons" }, 2000).demi).toBeGreaterThan(0.02);
    // Et le compteur l'écrit à trois décimales : « 0,02 » ferait croire la fourchette assez serrée.
    expect(lire(HASARD, sDuHasard, { mode: "echantillons" }, 2000).lignes[1]).toBe("fourchette 0,5 ± 0,022");
    expect(lire(HASARD, sDuHasard, { mode: "echantillons" }, 5000).demi).toBeLessThan(0.02);
    expect(departDuHasard({ mode: "echantillons" }, 10)).toEqual({ x: 40, y: 252 });
    expect(departDuHasard({ mode: "echantillons" }, 10000)).toEqual({ x: 280, y: 252 });
  });

  it("la liste : les indices partent de 0, le dernier est len − 1, au-delà IndexError (python7)", () => {
    expect(lire(PYTHON, sDuPython, { mode: "liste", liste: 1 }, 2)).toMatchObject({ existe: 1, lignes: ["len(classe) vaut 5", "indices de 0 à 4", "classe[2] : le 3e prénom"] });
    expect(lire(PYTHON, sDuPython, { mode: "liste", liste: 1 }, 0).lignes[2]).toBe("classe[0] : le 1er prénom");
    expect(lire(PYTHON, sDuPython, { mode: "liste", liste: 1 }, 5)).toMatchObject({ existe: 0, lignes: [expect.anything(), expect.anything(), "classe[5] : il n'existe pas"] });
    expect(lire(PYTHON, sDuPython, { mode: "liste", liste: 2 }, 5).existe).toBe(1);   // après append('Farid')
    expect(lire(PYTHON, sDuPython, { mode: "boucle", liste: 1 }, 3).lignes[1]).toBe("tour 3 : prenom vaut 'Chloé'");
    expect(lire(PYTHON, sDuPython, { mode: "boucle", liste: 1 }, 5)).toMatchObject({ fini: 1, lignes: [expect.anything(), expect.anything(), "fin : 5 tours, un par prénom"] });
  });

  it("le dé dans la machine : les comptes font n, fluctuent d'une exécution à l'autre, et se stabilisent (python12)", () => {
    for (const execution of [1, 2, 3]) for (const n of LANCERS) expect(comptes(execution, n).reduce((a, b) => a + b, 0)).toBe(n);
    // Les nombres que disent les fiches : 179, 169 et 164 six sur 1 000 ; aucun six sur 10 à la 1re exécution.
    expect([1, 2, 3].map((e) => comptes(e, 1000)[5])).toEqual([179, 169, 164]);
    expect(comptes(1, 10)[5]).toBe(0);
    // L'écart à 1/6 : plus de 6 points à 100 lancers, plus de 2 à 1 000, moins de 1 à 5 000 et 10 000.
    const ecart = (n) => lire(PYTHON, sDuPython, { mode: "de", execution: 1 }, n).ecart;
    expect(ecart(100)).toBeGreaterThan(6); expect(ecart(1000)).toBeGreaterThan(2);
    expect(ecart(5000)).toBeLessThan(1); expect(ecart(10000)).toBeLessThan(1);
    expect(lire(PYTHON, sDuPython, { mode: "de", execution: 1 }, 1000).lignes).toEqual(["1\u202f000 lancers", "six : 179 fois, 17,9 %", "écart à 1/6 : 2,8 points au plus"]);
  });

  it("le contrôle accepte chaque réglage des trois mondes", () => {
    for (const [monde, MONDE] of [["repere", REPERE], ["hasard", HASARD], ["python", PYTHON]]) {
      for (const [mode, cles] of Object.entries(MONDE.reglages)) {
        expect(controlerLAtelier(atelier(monde, { mode })), monde + " " + mode).toEqual([]);
        for (const cle of cles) expect(controlerLAtelier(atelier(monde, { mode }, { reglages: [{ cle, nom: "Un réglage" }] })), monde + " " + cle).toEqual([]);
      }
    }
    expect(controlerLAtelier(atelier("repere", { mode: "droite", terrain: 1 }))).toContainEqual(expect.stringContaining("inconnu pour le mode"));
    for (const cle of ["rail", "equation", "terrain", "evenement", "proportion", "serie", "liste", "execution"]) expect(VALEURS_PAR_DEFAUT[cle].length, cle).toBeGreaterThanOrEqual(2);
  });
});

describe("le contrôle des mondes à curseur", () => {
  it("accepte un atelier bien écrit dans chacun des trois mondes", () => {
    expect(controlerLAtelier(atelier("circuit", { mode: "ohm" }, { reglages: [{ cle: "frein", nom: "Le frein" }] }))).toEqual([]);
    expect(controlerLAtelier(atelier("aimant", { mode: "fil", intensite: 5 }, { reglages: [{ cle: "courant", nom: "Le courant" }, { cle: "position", nom: "La boussole" }] }))).toEqual([]);
    expect(controlerLaFigure(atelier("optique", { mode: "image" }))).toEqual([]);
    expect(controlerLAtelier(atelier("matiere", { mode: "masse" }, { reglages: [{ cle: "ballon", nom: "Le goulot" }], objectif: { corps: "c", mesure: [{ cle: "gaz", min: 2.5 }, { cle: "balance", min: 264.95 }] } }))).toEqual([]);
    expect(controlerLAtelier(atelier("balance", { mode: "penchee" }, { reglages: [{ cle: "inegalite", nom: "La balance" }], objectif: { corps: "c", mode: "arreter", mesure: [{ cle: "trouvees", min: 5 }, { cle: "x", min: 4, max: 4 }] } }))).toEqual([]);
    expect(controlerLAtelier(atelier("balance", { mode: "droites", croisement: 6 }))).toContainEqual(expect.stringContaining("balance.croisement"));
    expect(REGLAGES).toContain("spires");
    expect(VALEURS_PAR_DEFAUT.frein).toHaveLength(3);
  });
  it("refuse un mode inconnu, un nombre hors bornes, une donnée d'un autre monde, un curseur carré", () => {
    expect(controlerLAtelier(atelier("circuit", { mode: "pile" }))).toContainEqual(expect.stringContaining("circuit.mode"));
    expect(controlerLAtelier(atelier("circuit", { mode: "ohm", frein: 1000 }))).toContainEqual(expect.stringContaining("circuit.frein"));
    expect(controlerLAtelier(atelier("circuit", { mode: "ohm", bidule: 1 }))).toContainEqual(expect.stringContaining("inconnu pour le mode"));
    expect(controlerLAtelier({ ...atelier("circuit", { mode: "ohm" }), optique: { mode: "foyer" } })).toContainEqual(expect.stringContaining("monde: \"optique\""));
    expect(controlerLAtelier({ ...atelier("circuit", { mode: "ohm" }), circuit: undefined })).toContainEqual(expect.stringContaining("il faut « circuit"));
    expect(controlerLAtelier(atelier("aimant", { mode: "fil" }, { corps: [{ id: "b", forme: "boite", x: 40, y: 170, largeur: 20, hauteur: 20 }] }))).toContainEqual(expect.stringContaining("un disque"));
    expect(controlerLAtelier(atelier("aimant", { mode: "fil" }, { trace: true }))).toContainEqual(expect.stringContaining("pas dans le monde de l'aimant"));
  });
  it("n'accepte que les réglages du mode", () => {
    expect(controlerLAtelier(atelier("circuit", { mode: "ohm" }, { reglages: [{ cle: "lampes", nom: "Les lampes" }] }))).toContainEqual(expect.stringContaining("mode boucle ou tension"));
    expect(controlerLAtelier(atelier("circuit", { mode: "ohm" }, { reglages: [{ cle: "spires", nom: "Les spires" }] }))).toContainEqual(expect.stringContaining("le monde de l'aimant, mode bobine"));
    expect(controlerLAtelier(atelier("optique", { mode: "foyer" }, { reglages: [{ cle: "matiere", nom: "M" }] }))).toContainEqual(expect.stringContaining("monde de la chaleur"));
    expect(controlerLAtelier({ type: "atelier", vue: [320, 220], corps: [{ id: "p", forme: "disque", x: 50, y: 50, r: 10 }], reglages: [{ cle: "frein", nom: "F" }], alt: "Une patinoire." })).toContainEqual(expect.stringContaining("seulement dans le monde du circuit"));
    expect(controlerLAtelier(atelier("circuit", { mode: "ohm" }, { reglages: [{ cle: "frein", nom: "F", valeurs: [{ nom: "a", valeur: 3 }, { nom: "b", valeur: 500 }] }] }))).toContainEqual(expect.stringContaining("bornes"));
  });
  it("vérifie un objectif sur une mesure, sans cible ou avec", () => {
    const ohm = (objectif, extra = {}) => controlerLAtelier(atelier("circuit", { mode: "ohm" }, { reglages: [{ cle: "frein", nom: "Le frein" }], objectif, ...extra }));
    expect(ohm({ corps: "c", mode: "arreter", mesure: { cle: "intensite", min: 1.95, max: 2.05 } })).toEqual([]);
    expect(ohm({ corps: "c", mode: "arreter", mesure: { cle: "intensite", min: 2 }, reglages: { frein: 3 } })).toEqual([]);
    expect(ohm({ corps: "c", mesure: { cle: "temperature", min: 2 } })).toContainEqual(expect.stringContaining("objectif.mesure.cle"));
    expect(ohm({ corps: "c", mesure: { cle: "intensite" } })).toContainEqual(expect.stringContaining("un « min »"));
    expect(ohm({ corps: "c", mesure: { cle: "intensite", min: 3, max: 2 } })).toContainEqual(expect.stringContaining("min ≤ max"));
    expect(ohm({ corps: "c", cible: "nulle", mesure: { cle: "intensite", min: 2 } })).toContainEqual(expect.stringContaining("cible inconnue"));
    expect(ohm({ corps: "c" })).toContainEqual(expect.stringContaining("cible inconnue"));
    expect(ohm({ corps: "c", mesure: [{ cle: "intensite", min: 2 }, { cle: "tension", max: 6 }] })).toEqual([]);
    expect(ohm({ corps: "c", mesure: [{ cle: "intensite", min: 2 }, { cle: "lampe", max: 6 }] })).toContainEqual(expect.stringContaining("objectif.mesure.cle"));
    expect(ohm({ corps: "c", mesure: [] })).toContainEqual(expect.stringContaining("de une à trois"));
    expect(controlerLAtelier({ type: "atelier", vue: [320, 220], corps: [{ id: "p", forme: "disque", x: 50, y: 50, r: 10 }], cibles: [{ id: "b", x: 200, y: 50, r: 20 }], objectif: { corps: "p", cible: "b", mesure: { cle: "x", min: 1 } }, alt: "Une patinoire." }))
      .toContainEqual(expect.stringContaining("seulement dans un monde à curseur"));
  });
});
