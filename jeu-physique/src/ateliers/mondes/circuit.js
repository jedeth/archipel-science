/*
  LE MONDE DU CIRCUIT (10 décembre 2026, pour « Le circuit » au collège)
  =====================================================================
  Un monde sans moteur, comme la pression et la chaleur : le premier corps est un CURSEUR (un
  disque) qu'on traîne, et un compteur écrit les mesures en haut à droite. Six modes, un par
  étape de l'île :

    boucle  : l'ampèremètre traîné tout le long de la boucle (pile, une ou deux lampes en
              série) : l'intensité est la même partout ;
    tension : la pointe rouge du voltmètre traînée le long de la boucle, la noire sur la borne
              − : la « hauteur » électrique, qui ne descend que dans les lampes ; un profil des
              hauteurs est dessiné sous le circuit ;
    ohm     : le bouton d'un générateur réglable (0 à 12 V, par demi-volts) ; un frein de 3, 6
              ou 12 Ω ; I = U ÷ R, et le point qui se pose sur la droite du graphique ;
    facture : la durée de marche d'un appareil, de 1 min à 24 h (échelle des puissances de
              dix) ; P en watts, E = P × t en kWh, et ce que ça coûte ;
    joule   : l'intensité dans une petite ampoule à filament (0 à 3 A) ; P = R × I² dans le
              filament et dans les fils, la couleur du filament qui chauffe ;
    citron  : le nombre de citrons en série (1 à 6), deux métaux plantés dans chacun ; la
              tension s'ajoute, la LED s'allume vers 3 V.

  Les nombres sont réels (une lampe de poche de 15 Ω, une pile plate de 4,5 V, 230 V au
  secteur, 0,25 € le kWh). Les fonctions de calcul sont pures, essayées par atelier.test.js ;
  le dessin reçoit le contexte du canevas et les outils d'Atelier.svelte.

  Et deux modes de plus pour la seconde (14 décembre 2026, « Ce qui entre ressort », circuit12),
  essayés par circuit-lois.test.js :

    noeuds  : l'ampèremètre traîné sur tous les fils d'un circuit qui se partage en deux : un
              générateur de 6 V, une lampe sur le fil du haut (1 A), et en bas ce qu'on choisit
              (un moteur, 2 A ; une deuxième lampe, 1 A ; rien, le fil coupé). Ce qui arrive au
              carrefour en repart : 3 A = 1 A + 2 A. Chaque fil où l'on lâche l'ampèremètre
              garde sa mesure, écrite à côté de lui ;
    mailles : le voltmètre posé aux bornes de chaque lampe d'une boucle de trois lampes, ou de la
              pile (4,5 V) : les trois tensions, bout à bout, font celle de la pile, que les
              lampes soient pareilles (1,5 V chacune) ou différentes (0,75, 1,5 et 2,25 V).
  Ces deux modes ne parlent pas de résistance : en 4e, l'étape vient avant « Le frein ».

  Et un mode de plus, le même jour, pour « La carte d'identité du dipôle » (circuit13), essayé par
  circuit-caracteristique.test.js :

    caracteristique : le bouton d'un générateur réglable (0 à 6 V, par demi-volts) et un dipôle
              qu'on choisit : une résistance de 100 Ω, une petite lampe (6 V, 0,1 A), une
              thermistance (150 Ω dans l'air à 20 °C, 99 Ω dans la main à 34 °C, 50 Ω dans l'eau
              à 60 °C : R = 150 × e^(B × (1 ÷ T − 1 ÷ 293,15)), T en kelvins, B = 2 682 K, choisi
              pour tomber sur 50 Ω à 60 °C ; une vraie thermistance a un B de 2 000 à 5 000 K). Chaque fois qu'on
              lâche le bouton, le point (U, I) se pose sur le graphique et y reste : on trace la
              caractéristique point par point. La résistance donne une droite par l'origine, la
              lampe une courbe qui se couche (son filament chauffe : elle freine comme 29 Ω sous
              1 V, 60 Ω sous 6 V), la thermistance une droite qui se redresse quand elle chauffe.
              La lampe suit une loi simple, I = 0,1 × (U ÷ 6)^0,6, qui ressemble à celle d'une vraie
              petite lampe ; la thermistance est vue à température fixée (elle ne chauffe pas
              elle-même).

  Et un mode de plus, le même jour, pour « La courbe qui donne la température » (circuit14, le capteur
  et son étalonnage, un talon de seconde jusque-là), essayé par circuit-etalonnage.test.js :

    etalonnage : la thermistance de circuit13 plongée dans une eau qu'on règle de 0 à 100 °C, par 5 °C ;
              un ohmmètre lit sa résistance (293 Ω à 0 °C, 150 Ω à 20 °C, 21 Ω à 100 °C). Chaque
              fois qu'on lâche le curseur, le point (température, résistance) se pose sur le
              graphique et y reste : la courbe d'étalonnage se construit point par point. Un réglage
              plonge la thermistance dans un milieu dont on ne connaît pas la température (le frigo,
              5 °C ; la douche, 40 °C ; le thé, 70 °C) : la résistance qu'elle y prend est tracée en
              pointillés, et on cherche sur la courbe la température qui la donne.
*/
import { ENCRE, ENCRE_DOUCE, CUIVRE, COURANT, COULEURS, nombre, dureeLisible, pointDuChemin, projeterSurLeChemin, longueurDuChemin, auCran, texteAuHalo } from "./commun.js";
import { brancherLesModes } from "./commun.js";
import { PAQUET_DU_CIRCUIT } from "./travail-et-capteur.js";

const MODES = ["boucle", "tension", "ohm", "facture", "joule", "citron", "noeuds", "mailles", "caracteristique", "etalonnage"];
const REGLAGES = { boucle: ["lampes", "piles"], tension: ["lampes", "piles"], ohm: ["frein"], facture: ["appareil"], joule: ["filament"], citron: ["metaux"], noeuds: ["branche"], mailles: ["trio"], caracteristique: ["dipole", "bain"], etalonnage: ["milieu"] };
const DEFAUTS = {
  boucle: { lampes: 1, piles: 4.5, lampe: 15 },            // lampes en série, V, Ω par lampe
  tension: { lampes: 1, piles: 4.5, lampe: 15 },
  ohm: { frein: 3, max: 12 },                              // Ω, V au plus
  facture: { appareil: 2000, secteur: 230, prix: 0.25 },   // W, V, € le kWh
  joule: { filament: 2, fils: 0.02, max: 3 },              // Ω, Ω, A au plus
  citron: { metaux: 0.9, citrons: 6, seuil: 3 },           // V par citron, citrons au plus, V pour la LED
  noeuds: { branche: 2, haut: 1, connus: 0 },              // A dans le fil du bas, A dans celui de la lampe du haut ; 1 : deux mesures déjà écrites
  mailles: { trio: 1, piles: 4.5 },                        // 1 trois lampes pareilles, 2 différentes ; V
  caracteristique: { dipole: 1, bain: 20, max: 6 },        // 1 la résistance, 2 la lampe, 3 la thermistance ; °C ; V au plus
  etalonnage: { milieu: 0 },                               // °C du milieu inconnu ; 0 : pas de milieu inconnu
};
const BORNES = {
  lampes: [1, 2], piles: [1.5, 12], lampe: [1, 100], frein: [1, 100], max: [1, 24], appareil: [1, 5000], secteur: [100, 240], prix: [0.05, 1],
  filament: [0.01, 10], fils: [0.001, 1], metaux: [0, 3], citrons: [2, 8], seuil: [0.5, 6],
  branche: [0, 5], haut: [0.1, 5], connus: [0, 1], trio: [1, 2], dipole: [1, 3], bain: [0, 100], milieu: [0, 100],
};
const VALEURS = {
  lampes: [{ nom: "une lampe", valeur: 1 }, { nom: "deux lampes", valeur: 2 }],
  piles: [{ nom: "une pile", valeur: 4.5 }, { nom: "deux piles", valeur: 9 }],
  frein: [{ nom: "3 Ω", valeur: 3 }, { nom: "6 Ω", valeur: 6 }, { nom: "12 Ω", valeur: 12 }],
  appareil: [{ nom: "bouilloire", valeur: 2000 }, { nom: "lampe LED", valeur: 10 }, { nom: "télévision", valeur: 100 }, { nom: "radiateur", valeur: 1500 }],
  filament: [{ nom: "fil fin", valeur: 2 }, { nom: "fil moyen", valeur: 0.5 }, { nom: "fil gros", valeur: 0.05 }],
  metaux: [{ nom: "zinc", valeur: 0.9 }, { nom: "cuivre", valeur: 0 }, { nom: "magnésium", valeur: 1.6 }],
  // La seconde (circuit12) : ce qu'on branche sur le fil du bas (l'intensité qu'il demande, en A), et les trois lampes.
  branche: [{ nom: "un moteur", valeur: 2 }, { nom: "une lampe", valeur: 1 }, { nom: "rien", valeur: 0 }],
  trio: [{ nom: "pareilles", valeur: 1 }, { nom: "différentes", valeur: 2 }],
  // La caractéristique (circuit13) : le dipôle branché, et ce qui tient la thermistance à sa température.
  dipole: [{ nom: "résistance", valeur: 1 }, { nom: "lampe", valeur: 2 }, { nom: "thermistance", valeur: 3 }],
  bain: [{ nom: "air, 20 °C", valeur: 20 }, { nom: "main, 34 °C", valeur: 34 }, { nom: "eau, 60 °C", valeur: 60 }],
  // L'étalonnage (circuit14) : le milieu dont on cherche la température (sa valeur, cachée, en °C).
  milieu: [{ nom: "aucun", valeur: 0 }, { nom: "le frigo", valeur: 5 }, { nom: "la douche", valeur: 40 }, { nom: "le thé", valeur: 70 }],
};
// Ce qu'un objectif peut exiger d'une mesure, par mode (objectif.mesure).
const MESURABLES = { boucle: ["intensite"], tension: ["tension"], ohm: ["intensite", "tension"], facture: ["energie", "duree"], joule: ["intensite", "puissance", "temperature"], citron: ["tension", "allumee", "citrons"],
  noeuds: ["intensite", "mesures"], mailles: ["tension", "mesures"], caracteristique: ["intensite", "tension", "points"], etalonnage: ["temperature", "resistance", "points"] };

// ---- Les calculs ----------------------------------------------------------------------
// La boucle : où sont les fils, en pixels. Le chemin part de la borne + et finit à la borne −.
export const BOUCLE = { haut: 100, bas: 214, gauche: 30, droite: 290, moins: 130, plus: 190 };
const BOUCLE_DE_LA_TENSION = { haut: 96, bas: 196, gauche: 30, droite: 290, moins: 130, plus: 190 };
export function cheminDeLaBoucle(b = BOUCLE) {
  return [{ x: b.plus, y: b.bas }, { x: b.droite, y: b.bas }, { x: b.droite, y: b.haut }, { x: b.gauche, y: b.haut }, { x: b.gauche, y: b.bas }, { x: b.moins, y: b.bas }];
}
// Où sont les lampes sur le fil du haut (leur centre), et leur demi-largeur.
export const lampesDeLaBoucle = (n) => (n >= 2 ? [205, 115] : [160]);
const DEMI_LAMPE = 13;
// La fraction du chemin où commence et finit chaque lampe (le chemin va de droite à gauche en haut).
function segmentsDesLampes(b, n) {
  const L = longueurDuChemin(cheminDeLaBoucle(b)), avant = (b.droite - b.plus) + (b.bas - b.haut);
  return lampesDeLaBoucle(n).map((x) => [(avant + b.droite - x - DEMI_LAMPE) / L, (avant + b.droite - x + DEMI_LAMPE) / L]);
}
/**
 * La hauteur électrique (le potentiel, en volts, la borne − à 0) au point s de la boucle.
 * Elle reste celle de la borne + jusqu'à la première lampe, descend dans chaque lampe d'une
 * part égale, et vaut 0 après la dernière.
 */
export function potentielDeLaBoucle(s, piles, lampes, b = BOUCLE) {
  const segments = segmentsDesLampes(b, lampes);
  let v = piles;
  for (const [a, z] of segments) {
    if (s <= a) return v;
    const marche = piles / segments.length;
    if (s < z) return v - marche * (s - a) / (z - a);
    v -= marche;
  }
  return Math.max(0, v);
}
// Ce qu'il y a au point s de la boucle, pour le dire : avant, entre, dans, après les lampes.
function endroitDeLaBoucle(s, lampes, b) {
  const segments = segmentsDesLampes(b, lampes);
  const mot = lampes >= 2 ? "les lampes" : "la lampe";
  if (s < segments[0][0]) return "avant " + mot;
  for (let k = 0; k < segments.length; k++) {
    if (s <= segments[k][1]) return lampes >= 2 ? (k === 0 ? "dans la première lampe" : "dans la deuxième lampe") : "dans la lampe";
    if (k + 1 < segments.length && s < segments[k + 1][0]) return "entre les deux lampes";
  }
  return "après " + mot;
}
// La facture : les durées proposées, en minutes, de 1 min à 24 h ; et l'échelle (puissances de dix).
export const DUREES = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 300, 360, 480, 600, 720, 960, 1200, 1440];
export const sDeLaDuree = (minutes) => Math.log(minutes) / Math.log(1440);
const dureeDeS = (s) => Math.exp(Math.min(1, Math.max(0, s)) * Math.log(1440));
// Le filament : sa température quand il chauffe de P watts (et celle des gros fils de cuivre, qui se refroidissent mieux).
export const temperatureDuFilament = (watts) => Math.min(3000, 20 + 120 * watts);
const temperatureDesFils = (watts) => 20 + 30 * watts;

// ---- Le carrefour (noeuds, circuit12) ------------------------------------------------------
// Le générateur debout à gauche (sa borne + en haut), le fil qui arrive au carrefour A, deux fils
// de A à B (la lampe en haut, ce qu'on branche en bas), et le retour de B à la borne −.
export const CARREFOUR = { gauche: 36, a: 110, b: 250, droite: 296, haut: 100, bas: 172, retour: 250, plus: 142, moins: 212, milieu: 180 };
const K = CARREFOUR;
export const FILS_DU_CARREFOUR = {
  entree: [{ x: K.gauche, y: K.plus }, { x: K.gauche, y: K.haut }, { x: K.a, y: K.haut }],
  bas: [{ x: K.a, y: K.haut }, { x: K.a, y: K.bas }, { x: K.b, y: K.bas }, { x: K.b, y: K.haut }],
  haut: [{ x: K.a, y: K.haut }, { x: K.b, y: K.haut }],
  retour: [{ x: K.b, y: K.haut }, { x: K.droite, y: K.haut }, { x: K.droite, y: K.retour }, { x: K.gauche, y: K.retour }, { x: K.gauche, y: K.moins }],
};
// Le chemin de l'ampèremètre passe partout sans sauter : il va de A à B par le bas, revient par le
// haut, repasse par le haut, puis rentre au générateur. Le fil du haut y est donc deux fois : un point
// de ce fil se lit pareil à l'aller et au retour.
const PARCOURS_DU_CARREFOUR = [["entree", false], ["bas", false], ["haut", true], ["haut", false], ["retour", false]];
function morceauxDuCarrefour() {
  return PARCOURS_DU_CARREFOUR.map(([nom, envers]) => ({ nom, points: envers ? [...FILS_DU_CARREFOUR[nom]].reverse() : FILS_DU_CARREFOUR[nom] }));
}
export function cheminDuCarrefour() {
  const chemin = [];
  for (const { points } of morceauxDuCarrefour()) for (const p of points) {
    const dernier = chemin[chemin.length - 1];
    if (!dernier || dernier.x !== p.x || dernier.y !== p.y) chemin.push({ ...p });
  }
  return chemin;
}
/**
 * Le fil où se trouve l'ampèremètre, à la fraction s de son chemin.
 * Renvoie : "entree" (du générateur au carrefour), "haut" (la lampe), "bas" (ce qu'on branche)
 * ou "retour" (du second carrefour au générateur).
 */
export function filDuCarrefour(s) {
  const morceaux = morceauxDuCarrefour();
  const longueurs = morceaux.map((m) => longueurDuChemin(m.points));
  const total = longueurs.reduce((a, b) => a + b, 0);
  let fait = 0;
  for (let k = 0; k < morceaux.length; k++) {
    fait += longueurs[k];
    if (Math.min(1, Math.max(0, s)) * total <= fait + 1e-9) return morceaux[k].nom;
  }
  return "retour";
}
// L'intensité dans un fil du carrefour : ce qui entre au carrefour en ressort, haut + bas.
export function intensiteDuFil(fil, r) {
  if (fil === "haut") return r.haut;
  if (fil === "bas") return r.branche;
  return r.haut + r.branche;
}
const QUOI_EN_BAS = (branche) => (branche >= 2 ? "du moteur" : branche > 0 ? "de la deuxième lampe" : "coupé");
function endroitDuCarrefour(fil, r) {
  return { entree: "avant le carrefour", haut: "sur le fil de la lampe du haut", bas: "sur le fil " + QUOI_EN_BAS(r.branche), retour: "après le second carrefour" }[fil];
}
// Un nombre d'ampères ou de volts, sans décimale inutile : « 3 », « 1,5 », « 0,75 ».
export function court(x) {
  for (const d of [0, 1, 2]) if (Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-9) return nombre(x, d);
  return nombre(x, 2);
}

// ---- La maille (mailles, circuit12) --------------------------------------------------------
// La boucle de la pile et de trois lampes sur le fil du haut ; le chemin du voltmètre fait le tour
// entier, pile comprise, en partant de la borne + : à droite, en haut (les lampes de droite, du
// milieu, de gauche), à gauche, puis la pile, de sa borne − à sa borne +.
export const MAILLE = { haut: 100, bas: 214, gauche: 30, droite: 290, moins: 130, plus: 190, lampes: [80, 160, 240] };
export function cheminDeLaMaille(b = MAILLE) {
  return [{ x: b.plus, y: b.bas }, { x: b.droite, y: b.bas }, { x: b.droite, y: b.haut }, { x: b.gauche, y: b.haut }, { x: b.gauche, y: b.bas }, { x: b.moins, y: b.bas }, { x: b.plus, y: b.bas }];
}
// Les parts de la tension de la pile, en sixièmes, que prennent les trois lampes (de gauche à droite).
export const PARTS_DES_LAMPES = { 1: [2, 2, 2], 2: [1, 2, 3] };
const NOMS_DES_LAMPES = ["la lampe de gauche", "la lampe du milieu", "la lampe de droite"];
/**
 * Ce qui est aux bornes du voltmètre, au point s du chemin de la maille.
 * Renvoie : 0, 1 ou 2 (une lampe, de gauche à droite), "pile", ou "fil" (deux points d'un même fil).
 */
export function dipoleDeLaMaille(s, b = MAILLE) {
  const p = pointDuChemin(cheminDeLaMaille(b), s);
  if (Math.abs(p.y - b.haut) < 0.5) { const k = b.lampes.findIndex((x) => Math.abs(p.x - x) <= DEMI_LAMPE); if (k >= 0) return k; }
  if (Math.abs(p.y - b.bas) < 0.5 && p.x >= b.moins - 1e-9 && p.x <= b.plus + 1e-9) return "pile";
  return "fil";
}
export function tensionDeLaMaille(quoi, r) {
  if (quoi === "pile") return r.piles;
  if (quoi === "fil") return 0;
  return (r.piles * PARTS_DES_LAMPES[r.trio][quoi]) / 6;
}
// Les lampes de la maille ont une résistance de 10 Ω chacune (pareilles), ou 5, 10 et 15 Ω : 30 Ω en tout.
const INTENSITE_DE_LA_MAILLE = (r) => r.piles / 30;

// ---- La caractéristique (caracteristique, circuit13) -----------------------------------------
// La thermistance : 150 Ω à 20 °C, 50 Ω à 60 °C, et entre les deux la loi des thermistances
// (sa résistance baisse quand elle chauffe). B, en kelvins, est choisi pour passer par ces deux points.
export const B_DE_LA_THERMISTANCE = Math.log(3) / (1 / 293.15 - 1 / 333.15);
export const resistanceDeLaThermistance = (celsius) => 150 * Math.exp(B_DE_LA_THERMISTANCE * (1 / (celsius + 273.15) - 1 / 293.15));
/**
 * L'intensité qui traverse un dipôle sous la tension U (en volts), en ampères.
 * Reçoit : dipole (1 la résistance de 100 Ω, 2 la lampe, 3 la thermistance), U, et bain, la
 * température de la thermistance en °C.
 */
export function intensiteDuDipole(dipole, U, bain = 20) {
  if (U <= 0) return 0;
  if (dipole === 2) return 0.1 * Math.pow(U / 6, 0.6);
  if (dipole === 3) return U / resistanceDeLaThermistance(bain);
  return U / 100;
}
const OU_EST_LA_THERMISTANCE = { 20: "dans l'air à 20 °C", 34: "dans la main", 60: "dans l'eau à 60 °C" };
// Sous quel nom on garde les points d'un dipôle : la thermistance a une courbe par température.
export const courbeDuDipole = (r) => (r.dipole === 3 ? "thermistance " + r.bain : ["", "résistance", "lampe"][r.dipole]);
const NOM_DU_DIPOLE = { 1: "la résistance de 100 Ω", 2: "la lampe", 3: "la thermistance" };

// Ce que l'atelier a lu, au lâcher, pour le réglage choisi (les mesures des autres réglages sont gardées à part).
// L'étalonnage (circuit14) : la température de l'eau, de 0 à 100 °C par 5 °C, et les milieux inconnus.
const NOMS_DES_MILIEUX = { 5: "le frigo", 40: "la douche", 70: "le thé" };
// La résistance lue par l'ohmmètre, en ohms entiers.
export const resistanceLue = (celsius) => Math.round(resistanceDeLaThermistance(celsius));

function lecturesDuReglage(etat, cle) {
  return etat?.lus?.[cle] ?? {};
}

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

function mesures(r, mode, s, etat = {}) {
  if (mode === "etalonnage") {
    const temperature = Math.round(Math.min(1, Math.max(0, s)) * 20) * 5, resistance = resistanceLue(temperature);
    const points = Object.keys(lecturesDuReglage(etat, "etalonnage")).length;
    return { temperature, resistance, points, intensite: 0, jauge: null,
      lignes: ["l'eau : " + temperature + " °C", "la thermistance : " + resistance + " Ω", "points posés : " + points] };
  }
  if (mode === "caracteristique") {
    const tension = Math.round(Math.min(1, Math.max(0, s)) * r.max * 2) / 2, intensite = intensiteDuDipole(r.dipole, tension, r.bain);
    const quoi = NOM_DU_DIPOLE[r.dipole] + (r.dipole === 3 ? ", à " + r.bain + " °C" : "");
    // « points » : combien de points de ce dipôle (à cette température) sont posés sur le graphique.
    const points = Object.keys(lecturesDuReglage(etat, courbeDuDipole(r))).length;
    return { tension, intensite, points, jauge: null,
      lignes: ["tension : " + nombre(tension, 1) + " V", "intensité : " + nombre(intensite, 3) + " A", tension > 0 ? "U ÷ I = " + nombre(tension / intensite, 1).replace(/,0$/, "") + " Ω" : quoi] };
  }
  if (mode === "noeuds") {
    const fil = filDuCarrefour(s), intensite = intensiteDuFil(fil, r);
    const lus = lecturesDuReglage(etat, r.branche), lire = (f) => (lus[f] === undefined ? "?" : court(lus[f]) + " A");
    // « mesures » : combien des trois fils du premier carrefour ont leur mesure écrite (de 0 à 3).
    return { intensite, fil, mesures: ["entree", "haut", "bas"].filter((f) => lus[f] !== undefined).length, jauge: null,
      lignes: ["l'ampèremètre : " + nombre(intensite, 2) + " A", "branché " + endroitDuCarrefour(fil, r), "arrivent : " + lire("entree") + " ; repartent : " + lire("haut") + " et " + lire("bas")] };
  }
  if (mode === "mailles") {
    const quoi = dipoleDeLaMaille(s), tension = tensionDeLaMaille(quoi, r);
    const lus = lecturesDuReglage(etat, r.trio), lampes = [0, 1, 2].map((k) => lus[k]);
    const toutes = lampes.every((u) => u !== undefined);
    const somme = "lampes : " + lampes.map((u) => (u === undefined ? "?" : court(u))).join(" + ") + (toutes ? " = " + court(lampes.reduce((a, b) => a + b, 0)) + " V" : " V");
    const ou = quoi === "pile" ? "aux bornes de la pile" : quoi === "fil" ? "aux deux bouts d'un fil" : "aux bornes de " + NOMS_DES_LAMPES[quoi];
    return { tension, quoi, intensite: INTENSITE_DE_LA_MAILLE(r), mesures: lampes.filter((u) => u !== undefined).length, jauge: null,
      lignes: ["le voltmètre : " + nombre(tension, 2) + " V", ou, somme] };
  }
  if (mode === "boucle" || mode === "tension") {
    const b = mode === "tension" ? BOUCLE_DE_LA_TENSION : BOUCLE;
    const intensite = r.piles / (r.lampes * r.lampe);
    const endroit = endroitDeLaBoucle(s, r.lampes, b);
    const quoi = (r.piles >= 9 ? "deux piles" : "une pile") + " de " + nombre(r.piles, 1) + " V, " + (r.lampes >= 2 ? "deux lampes" : "une lampe");
    if (mode === "boucle") return { intensite, endroit, jauge: { valeur: intensite, min: 0, max: 1, unite: "A" }, lignes: ["l'ampèremètre : " + nombre(intensite, 2) + " A", "branché " + endroit, quoi] };
    const tension = potentielDeLaBoucle(s, r.piles, r.lampes, b);
    return { intensite, tension, endroit, jauge: { valeur: tension, min: 0, max: 10, unite: "V" }, lignes: ["le voltmètre : " + nombre(tension, 2) + " V", "la pointe rouge " + endroit, quoi] };
  }
  if (mode === "ohm") {
    const tension = Math.round(s * r.max * 2) / 2, intensite = tension / r.frein;
    return { tension, intensite, jauge: { valeur: intensite, min: 0, max: 4, unite: "A" }, lignes: ["tension : " + nombre(tension, 1) + " V", "frein : " + nombre(r.frein) + " Ω", "intensité : " + nombre(intensite, 2) + " A"] };
  }
  if (mode === "facture") {
    const minutes = dureeDeS(s), heures = minutes / 60, energie = (r.appareil * heures) / 1000, euros = energie * r.prix;
    const cout = euros < 1 ? nombre(euros * 100, euros * 100 < 10 ? 1 : 0) + " centimes" : nombre(euros, 2) + " €";
    return { duree: heures, energie, puissance: r.appareil, intensite: r.appareil / r.secteur, jauge: null,
      lignes: ["puissance : " + nombre(r.appareil) + " W", "durée : " + dureeLisible(minutes * 60), "énergie : " + nombre(energie, energie < 10 ? 2 : 1) + " kWh", "coût : " + cout] };
  }
  if (mode === "joule") {
    const intensite = Math.round(s * r.max * 10) / 10, puissance = r.filament * intensite * intensite, fils = r.fils * intensite * intensite;
    const temperature = temperatureDuFilament(puissance), tFils = temperatureDesFils(fils);
    return { intensite, puissance, temperature, fils, tFils, jauge: null,
      lignes: ["intensité : " + nombre(intensite, 1) + " A", "le filament : " + nombre(puissance, puissance < 10 ? 2 : 1) + " W, " + nombre(temperature) + " °C", "les fils : " + nombre(fils, 2) + " W, " + nombre(tFils) + " °C"] };
  }
  // citron
  const citrons = 1 + Math.round(Math.min(1, Math.max(0, s)) * (r.citrons - 1)), tension = citrons * r.metaux, allumee = tension >= r.seuil - 1e-9 ? 1 : 0;
  const lignes = ["citrons en série : " + citrons, "tension : " + nombre(tension, 1) + " V", "la LED : " + (allumee ? "allumée" : "éteinte")];
  if (r.metaux === 0) lignes[2] = "deux métaux pareils : rien";
  return { citrons, tension, allumee, jauge: null, lignes };
}

// ---- La géométrie ---------------------------------------------------------------------
// L'axe du curseur : un chemin (la boucle) ou un segment (le bouton d'un générateur, la durée…).
function geometrie(r, mode) {
  switch (mode) {
    case "boucle": return { chemin: cheminDeLaBoucle(BOUCLE), boucle: BOUCLE };
    case "tension": return { chemin: cheminDeLaBoucle(BOUCLE_DE_LA_TENSION), boucle: BOUCLE_DE_LA_TENSION, profil: { x0: 40, x1: 300, bas: 272, haut: 248 } };
    case "ohm": return { depart: { x: 40, y: 246 }, fin: { x: 40, y: 110 }, graphe: { x0: 186, x1: 276, y0: 250, y1: 120 } };
    case "facture": return { depart: { x: 30, y: 246 }, fin: { x: 290, y: 246 } };
    case "joule": return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
    case "noeuds": return { chemin: cheminDuCarrefour() };
    case "mailles": return { chemin: cheminDeLaMaille(MAILLE), maille: MAILLE };
    case "caracteristique": return { depart: { x: 40, y: 246 }, fin: { x: 40, y: 110 }, graphe: { x0: 200, x1: 290, y0: 250, y1: 120 } };
    case "etalonnage": return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
    default: return { depart: { x: 40, y: 246 }, fin: { x: 270, y: 246 } };
  }
}
// Le voltmètre de la maille pend à l'intérieur de la boucle, relié par ses deux fils aux bornes de ce
// qu'il mesure : on le prend là où il est dessiné, et le doigt fait glisser son pied le long du fil.
// Les autres modes ne disent rien (undefined) : l'atelier prend alors le point de l'axe, comme avant.
function positionDuCurseur(g, s, mode) {
  if (mode !== "mailles") return undefined;
  const p = pointDuChemin(g.chemin, s), b = g.maille;
  // Le point du fil, ramené dans un rectangle intérieur : le voltmètre suit son pied sans sauter, même aux coins.
  return { x: Math.min(b.droite - 38, Math.max(b.gauche + 38, p.x)), y: Math.min(b.bas - 44, Math.max(b.haut + 38, p.y)) };
}
// Ce qui vit entre deux images, pour les modes de la seconde : les mesures gardées au lâcher.
// Avec « connus: 1 » (la scène de circuit12), l'intensité avant le carrefour et celle du fil de la
// lampe sont déjà écrites : il ne manque que celle du fil du bas.
function etatDeDepart(r, mode) {
  if (mode === "noeuds") return { lus: r.connus ? { [r.branche]: { entree: intensiteDuFil("entree", r), haut: r.haut } } : {}, horloge: 0 };
  return mode === "mailles" || mode === "caracteristique" || mode === "etalonnage" ? { lus: {}, horloge: 0 } : {};
}
// Les crans : un demi-volt, un dixième d'ampère, un citron ; les durées de la liste.
function ajuster(r, mode, s) {
  if (mode === "ohm" || mode === "caracteristique") return auCran(s, r.max * 2);
  if (mode === "etalonnage") return auCran(s, 20);
  if (mode === "joule") return auCran(s, r.max * 10);
  if (mode === "citron") return auCran(s, r.citrons - 1);
  if (mode === "facture") { const m = dureeDeS(s); const proche = DUREES.reduce((a, b) => (Math.abs(Math.log(b / m)) < Math.abs(Math.log(a / m)) ? b : a)); return sDeLaDuree(proche); }
  return s;
}

// ---- Ce qui bouge ---------------------------------------------------------------------
// Les tirets du courant avancent d'autant plus vite que l'intensité est grande ; le disque du compteur tourne.
function avancer(etat, dt, { r, mode, m, tenu }) {
  const I = m.intensite ?? 0;
  etat.tirets = ((etat.tirets ?? 0) + (dt / 1000) * Math.min(160, 40 + 60 * I) * (I > 0 ? 1 : 0)) % 1600;
  if (mode === "facture") etat.disque = ((etat.disque ?? 0) + (dt / 1000) * 0.9 * Math.log10(1 + r.appareil)) % (2 * Math.PI);
  // La seconde : une horloge pour les tirets de chaque fil, et la mesure gardée là où l'appareil
  // est posé (pas pendant qu'on le traîne : seulement quand il est lâché).
  if (mode === "noeuds" || mode === "mailles") {
    etat.horloge = ((etat.horloge ?? 0) + dt / 1000) % 3600;
    if (tenu) return;
    const reglage = mode === "noeuds" ? r.branche : r.trio, ou = mode === "noeuds" ? m.fil : m.quoi;
    if (ou === "fil") return;                     // deux points d'un même fil : rien à garder
    etat.lus ??= {};
    (etat.lus[reglage] ??= {})[ou] = mode === "noeuds" ? m.intensite : m.tension;
  }
  // La caractéristique : le point (U, I) se pose au lâcher, sous le nom de la courbe du dipôle.
  if (mode === "caracteristique" && !tenu) {
    etat.lus ??= {};
    (etat.lus[courbeDuDipole(r)] ??= {})[m.tension] = m.intensite;
  }
  // L'étalonnage : le point (température, résistance) se pose au lâcher.
  if (mode === "etalonnage" && !tenu) {
    etat.lus ??= {};
    (etat.lus.etalonnage ??= {})[m.temperature] = m.resistance;
  }
}

// ---- Le dessin ------------------------------------------------------------------------
function fil(ctx, points, { epaisseur = 3, teinte = ENCRE } = {}) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath(); points.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke(); ctx.restore();
}
// Le courant : des tirets jaunes qui courent le long du fil, de la borne + vers la borne −.
function tiretsDuCourant(ctx, points, phase, intensite) {
  if (intensite <= 0) return;
  ctx.save(); ctx.strokeStyle = COURANT; ctx.lineWidth = 3; ctx.setLineDash([6, 12]); ctx.lineDashOffset = -phase; ctx.lineCap = "round";
  ctx.beginPath(); points.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke(); ctx.restore();
}
// Une pile couchée sur le fil du bas : la borne − à gauche, la + à droite.
function pile(ctx, x0, x1, y, etiquette) {
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x0 - 2, y - 14, x1 - x0 + 4, 28);
  ctx.fillStyle = COULEURS.jaune; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x0 + 4, y - 11, x1 - x0 - 8, 22, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.fillRect(x1 - 6, y - 5, 5, 10);
  ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("−", x0 + 13, y + 4); ctx.fillText("+", x1 - 15, y + 4);
  if (etiquette) { ctx.font = "11px system-ui, sans-serif"; ctx.fillStyle = ENCRE_DOUCE; ctx.fillText(etiquette, (x0 + x1) / 2, y + 26); }
  ctx.restore();
}
// Une lampe sur son fil : le verre, le filament, et une lueur qui suit la puissance (1 : celle d'une lampe à 4,5 V).
function lampe(ctx, x, y, eclat) {
  ctx.save();
  if (eclat > 0.02) {
    const halo = ctx.createRadialGradient(x, y, 4, x, y, 14 + 22 * Math.sqrt(eclat));
    halo.addColorStop(0, `rgba(255, 214, 80, ${Math.min(0.95, 0.35 + 0.5 * eclat)})`); halo.addColorStop(1, "rgba(255, 214, 80, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, 14 + 22 * Math.sqrt(eclat), 0, 2 * Math.PI); ctx.fill();
  }
  ctx.fillStyle = eclat > 0.02 ? "#fff3c4" : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, DEMI_LAMPE, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = eclat > 0.02 ? "#e65100" : ENCRE_DOUCE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - 9, y + 9); ctx.lineTo(x + 9, y - 9); ctx.moveTo(x - 9, y - 9); ctx.lineTo(x + 9, y + 9); ctx.stroke();
  ctx.restore();
}
// Un appareil de mesure rond, à la lettre A ou V : c'est aussi le curseur.
function appareil(ctx, x, y, lettre, teinte) {
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = teinte; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = teinte; ctx.font = "bold 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(lettre, x, y + 5);
  ctx.restore();
}
// Un curseur sur sa glissière : le rail, les étiquettes, le bouton.
function glissiere(ctx, g, s, etiquettes, accent) {
  const { depart: a, fin: b } = g;
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.strokeStyle = accent; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + s * (b.x - a.x), a.y + s * (b.y - a.y)); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif";
  const verticale = Math.abs(b.x - a.x) < 1;
  for (const [t, texte] of etiquettes) {
    const x = a.x + t * (b.x - a.x), y = a.y + t * (b.y - a.y);
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2;
    ctx.beginPath(); if (verticale) { ctx.moveTo(x + 7, y); ctx.lineTo(x + 12, y); } else { ctx.moveTo(x, y + 7); ctx.lineTo(x, y + 12); } ctx.stroke();
    ctx.textAlign = verticale ? "left" : "center"; ctx.fillText(texte, verticale ? x + 15 : x, verticale ? y + 3 : y + 23);
  }
  const x = a.x + s * (b.x - a.x), y = a.y + s * (b.y - a.y);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function dessinerLaBoucle(ctx, g, m, o) {
  const b = g.boucle, r = o.r, chemin = g.chemin;
  const eclat = (r.lampe * m.intensite * m.intensite) / 1.35;
  // Le fil, coloré du rouge (la hauteur de la borne +) au bleu (0 V) dans le mode « tension ».
  if (o.mode === "tension") {
    const N = 120;
    for (let k = 0; k < N; k++) {
      const p = pointDuChemin(chemin, k / N), q = pointDuChemin(chemin, (k + 1) / N);
      const v = potentielDeLaBoucle((k + 0.5) / N, r.piles, r.lampes, b) / r.piles;   // rouge à la borne +, bleu à 0 V
      fil(ctx, [p, q], { teinte: `rgb(${Math.round(70 + 170 * v)}, ${Math.round(110 - 40 * v)}, ${Math.round(200 - 140 * v)})`, epaisseur: 4 });
    }
  } else fil(ctx, chemin);
  tiretsDuCourant(ctx, chemin, o.etat.tirets ?? 0, m.intensite);
  pile(ctx, b.moins, b.plus, b.bas, r.piles >= 9 ? "deux piles : 9 V" : "la pile : " + nombre(r.piles, 1) + " V");
  for (const x of lampesDeLaBoucle(r.lampes)) lampe(ctx, x, b.haut, eclat);
  const ici = pointDuChemin(chemin, o.s);
  if (o.mode === "boucle") { appareil(ctx, ici.x, ici.y, "A", o.accent); o.outils.ecrireLeNom(ctx, o.nom ?? "l'ampèremètre", ici.x, ici.y, 13); }
  else {
    // Le voltmètre : ses deux fils, la pointe noire sur la borne −, la pointe rouge qu'on traîne.
    ctx.save(); ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5;
    ctx.strokeStyle = ENCRE; ctx.beginPath(); ctx.moveTo(38, 68); ctx.quadraticCurveTo(70, 160, b.moins - 4, b.bas - 6); ctx.stroke();
    ctx.strokeStyle = COULEURS.rouge; ctx.beginPath(); ctx.moveTo(42, 68); ctx.quadraticCurveTo((42 + ici.x) / 2, Math.min(ici.y, 80) - 10, ici.x, ici.y); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.arc(b.moins - 4, b.bas - 6, 4, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    appareil(ctx, ici.x, ici.y, "V", COULEURS.rouge);
    o.outils.ecrireLeNom(ctx, o.nom ?? "la pointe rouge", ici.x, ici.y, 13);
    // Le profil des hauteurs : le potentiel le long du fil, de la borne + à la borne −.
    const p = g.profil, N = 80, y = (v) => p.bas - (v / 9) * (p.bas - p.haut);   // 9 V tout en haut
    ctx.save();
    ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x0, p.bas); ctx.lineTo(p.x1, p.bas); ctx.stroke();
    ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let k = 0; k <= N; k++) { const x = p.x0 + (k / N) * (p.x1 - p.x0), v = potentielDeLaBoucle(k / N, r.piles, r.lampes, b); if (k === 0) ctx.moveTo(x, y(v)); else ctx.lineTo(x, y(v)); }
    ctx.stroke();
    const xi = p.x0 + o.s * (p.x1 - p.x0);
    ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(xi, y(m.tension), 4, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "left";
    ctx.fillText("la hauteur, de la borne + à la borne −", p.x0, p.haut - 8);
    ctx.textAlign = "right"; ctx.fillText("0 V", p.x0 - 3, p.bas + 3);
    ctx.restore();
  }
  o.outils.jauge(ctx, m.jauge);
}

function dessinerOhm(ctx, g, m, o) {
  const r = o.r, gr = g.graphe;
  // Le petit circuit : le générateur (la glissière), l'ampèremètre, le frein.
  fil(ctx, [{ x: 40, y: 100 }, { x: 150, y: 100 }, { x: 150, y: 256 }, { x: 40, y: 256 }]);
  tiretsDuCourant(ctx, [{ x: 40, y: 100 }, { x: 150, y: 100 }, { x: 150, y: 256 }, { x: 40, y: 256 }], o.etat.tirets ?? 0, m.intensite);
  ctx.save();
  ctx.fillStyle = "#e6d6b4"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.fillRect(138, 150, 24, 56); ctx.strokeRect(138, 150, 24, 56);
  for (const y of [164, 178, 192]) { ctx.beginPath(); ctx.moveTo(138, y); ctx.lineTo(162, y); ctx.stroke(); }
  ctx.restore();
  texteAuHalo(ctx, nombre(r.frein) + " Ω", 150, 222, { gras: true });
  texteAuHalo(ctx, "le frein", 150, 140, { taille: 11, teinte: ENCRE_DOUCE });
  appareil(ctx, 95, 100, "A", o.accent);
  glissiere(ctx, g, o.s, [[0, "0 V"], [0.5, "6 V"], [1, "12 V"]], o.accent);
  texteAuHalo(ctx, o.nom ?? "le bouton", 40, 270, { taille: 11 });
  // Le graphique : I en fonction de U, une droite par frein ; le point de la mesure.
  const X = (u) => gr.x0 + (u / 12) * (gr.x1 - gr.x0), Y = (i) => gr.y0 - (i / 4) * (gr.y0 - gr.y1);
  ctx.save();
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(gr.x0, gr.y1 - 6); ctx.lineTo(gr.x0, gr.y0); ctx.lineTo(gr.x1 + 6, gr.y0); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const u of [0, 6, 12]) ctx.fillText(String(u), X(u), gr.y0 + 12);
  ctx.textAlign = "right"; for (const i of [0, 2, 4]) ctx.fillText(String(i), gr.x0 - 4, Y(i) + 3);
  ctx.textAlign = "left"; ctx.fillText("I (A)", gr.x0 + 4, gr.y1 - 2);
  ctx.textAlign = "right"; ctx.fillText("U (V)", gr.x1 + 6, gr.y0 - 5);
  for (const R of [3, 6, 12]) {
    const choisi = R === r.frein;
    ctx.strokeStyle = choisi ? o.accent : "#d9d5cb"; ctx.lineWidth = choisi ? 2.5 : 1.5;
    const uMax = Math.min(12, 4 * R);
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(uMax), Y(uMax / R)); ctx.stroke();
    ctx.fillStyle = choisi ? ENCRE : ENCRE_DOUCE; ctx.textAlign = "left"; ctx.fillText(R + " Ω", X(uMax) + 3, Y(uMax / R) + (R === 3 ? 10 : 3));
  }
  ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(X(m.tension), Y(m.intensite), 5, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  o.outils.jauge(ctx, m.jauge);
}

// L'appareil branché au secteur, dessiné d'après sa puissance.
function dessinerLAppareil(ctx, P, x, y) {
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  if (P >= 1800) {                         // la bouilloire
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x - 30, y + 40); ctx.lineTo(x - 26, y - 20); ctx.quadraticCurveTo(x, y - 34, x + 26, y - 20); ctx.lineTo(x + 30, y + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 28, y - 8); ctx.quadraticCurveTo(x + 50, y, x + 30, y + 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 26, y - 14); ctx.lineTo(x - 44, y - 26); ctx.stroke();
    ctx.strokeStyle = "#c9c4b8"; for (const d of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(x + d, y - 40); ctx.quadraticCurveTo(x + d + 6, y - 50, x + d, y - 60); ctx.stroke(); }
  } else if (P >= 1000) {                  // le radiateur
    ctx.fillStyle = "#f2efe8"; ctx.fillRect(x - 36, y - 24, 72, 56); ctx.strokeRect(x - 36, y - 24, 72, 56);
    for (let k = -24; k <= 24; k += 12) { ctx.beginPath(); ctx.moveTo(x + k, y - 20); ctx.lineTo(x + k, y + 28); ctx.stroke(); }
  } else if (P >= 50) {                    // la télévision
    ctx.fillStyle = ENCRE; ctx.fillRect(x - 38, y - 26, 76, 48); ctx.fillStyle = "#7fb8e6"; ctx.fillRect(x - 33, y - 21, 66, 38);
    ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.lineTo(x, y + 34); ctx.moveTo(x - 16, y + 34); ctx.lineTo(x + 16, y + 34); ctx.stroke();
  } else {                                 // la lampe LED
    const halo = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 34); halo.addColorStop(0, "rgba(255, 220, 110, .9)"); halo.addColorStop(1, "rgba(255, 220, 110, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y - 6, 34, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = "#fff6d6"; ctx.beginPath(); ctx.arc(x, y - 6, 16, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#c9c4b8"; ctx.fillRect(x - 8, y + 10, 16, 14); ctx.strokeRect(x - 8, y + 10, 16, 14);
  }
  ctx.restore();
}
function dessinerLaFacture(ctx, g, m, o) {
  const r = o.r;
  const noms = { 2000: "la bouilloire", 10: "la lampe LED", 100: "la télévision", 1500: "le radiateur" };
  dessinerLAppareil(ctx, r.appareil, 70, 150);
  texteAuHalo(ctx, (noms[r.appareil] ?? "l'appareil") + ", " + nombre(r.appareil) + " W", 76, 206, { taille: 11 });
  // Le câble, la prise, le compteur et son disque qui tourne.
  fil(ctx, [{ x: 106, y: 170 }, { x: 150, y: 170 }, { x: 150, y: 150 }, { x: 196, y: 150 }], { epaisseur: 2.5 });
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillStyle = "#f2efe8";
  ctx.beginPath(); ctx.roundRect(196, 96, 96, 108, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.fillRect(206, 108, 76, 26);
  ctx.fillStyle = "#9be7a8"; ctx.font = "bold 13px ui-monospace, monospace"; ctx.textAlign = "center"; ctx.fillText(nombre(m.energie, m.energie < 10 ? 2 : 1) + " kWh", 244, 126);
  const a = o.etat.disque ?? 0;
  ctx.fillStyle = "#c9c4b8"; ctx.beginPath(); ctx.ellipse(244, 168, 30, 9, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.ellipse(244 + 26 * Math.cos(a), 168 + 7 * Math.sin(a), 4, 2.5, 0, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  texteAuHalo(ctx, "le compteur", 244, 220, { taille: 11, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, [[0, "1 min"], [sDeLaDuree(10), "10 min"], [sDeLaDuree(60), "1 h"], [sDeLaDuree(600), "10 h"], [1, "24 h"]], o.accent);
}

// La couleur d'un filament à T °C : noir, rouge sombre, orange, jaune, blanc.
export function couleurDuFilament(T) {
  const etapes = [[20, [90, 90, 90]], [450, [90, 60, 60]], [700, [150, 30, 20]], [1000, [225, 80, 30]], [1500, [255, 150, 40]], [2200, [255, 220, 90]], [3000, [255, 250, 225]]];
  for (let k = 1; k < etapes.length; k++) {
    const [t0, c0] = etapes[k - 1], [t1, c1] = etapes[k];
    if (T <= t1) { const f = Math.max(0, (T - t0) / (t1 - t0)); return `rgb(${c0.map((c, i) => Math.round(c + f * (c1[i] - c))).join(", ")})`; }
  }
  return "rgb(255, 250, 225)";
}
function dessinerJoule(ctx, g, m, o) {
  const haut = 112, bas = 214;
  // Les gros fils de cuivre, l'ampoule de verre, le filament fin au milieu.
  const gauche = [{ x: 132, y: haut }, { x: 40, y: haut }, { x: 40, y: bas }, { x: 130, y: bas }], droite = [{ x: 190, y: bas }, { x: 280, y: bas }, { x: 280, y: haut }, { x: 188, y: haut }];
  fil(ctx, gauche, { epaisseur: 7, teinte: CUIVRE }); fil(ctx, droite, { epaisseur: 7, teinte: CUIVRE });
  tiretsDuCourant(ctx, [...droite, ...gauche.slice()], o.etat.tirets ?? 0, m.intensite);
  const T = m.temperature, teinte = couleurDuFilament(T);
  ctx.save();
  if (T > 450) {
    const k = Math.min(1, (T - 450) / 1800), halo = ctx.createRadialGradient(160, haut, 6, 160, haut, 30 + 40 * k);
    halo.addColorStop(0, `rgba(255, ${Math.round(120 + 110 * k)}, 60, ${0.25 + 0.6 * k})`); halo.addColorStop(1, "rgba(255, 200, 80, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(160, haut, 30 + 40 * k, 0, 2 * Math.PI); ctx.fill();
  }
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  ctx.beginPath(); ctx.arc(160, haut - 4, 40, 0.15 * Math.PI, 0.85 * Math.PI, true); ctx.stroke();
  ctx.strokeStyle = teinte; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(132, haut);
  for (let k = 1; k <= 12; k++) ctx.lineTo(132 + k * (56 / 12), haut + (k % 2 === 0 ? 0 : -7));
  ctx.stroke();
  ctx.restore();
  texteAuHalo(ctx, "le filament", 160, haut + 30, { taille: 11, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "les fils de cuivre", 52, 170, { taille: 11, teinte: ENCRE_DOUCE, alignement: "left" });
  pile(ctx, 130, 190, bas, "générateur réglable");
  glissiere(ctx, g, o.s, [[0, "0 A"], [1 / 3, "1 A"], [2 / 3, "2 A"], [1, "3 A"]], o.accent);
}

function dessinerLesCitrons(ctx, g, m, o) {
  const r = o.r, n = m.citrons, pas = 46, y = 160;
  const zinc = r.metaux >= 1.2 ? "#dfe3e8" : r.metaux > 0 ? "#9aa0a6" : CUIVRE;
  const xDe = (k) => 50 + k * pas;
  // Les fils : du cuivre d'un citron au métal du suivant, et des deux bouts à la LED.
  ctx.save();
  for (let k = 0; k < r.citrons; k++) {
    const actif = k < n, x = xDe(k);
    ctx.globalAlpha = actif ? 1 : 0.3;
    ctx.fillStyle = "#f2d93b"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, 21, 15, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = zinc; ctx.fillRect(x - 11, y - 30, 5, 24); ctx.strokeRect(x - 11, y - 30, 5, 24);
    ctx.fillStyle = CUIVRE; ctx.fillRect(x + 5, y - 30, 7, 24); ctx.strokeRect(x + 5, y - 30, 7, 24);
    if (actif && k + 1 < n) { ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 8, y - 30); ctx.quadraticCurveTo(x + pas / 2, y - 48, x + pas - 9, y - 30); ctx.stroke(); }
  }
  ctx.restore();
  // La LED, en haut, reliée au premier et au dernier citron.
  const lx = 160, ly = 70, allumee = m.allumee === 1;
  // Deux fils qui ne se croisent pas : celui du zinc passe plus haut que celui du cuivre.
  fil(ctx, [{ x: xDe(0) - 9, y: y - 30 }, { x: xDe(0) - 9, y: 92 }, { x: lx - 5, y: 92 }, { x: lx - 5, y: ly + 8 }], { epaisseur: 2 });
  fil(ctx, [{ x: xDe(n - 1) + 8, y: y - 30 }, { x: xDe(n - 1) + 8, y: 104 }, { x: lx + 5, y: 104 }, { x: lx + 5, y: ly + 8 }], { epaisseur: 2 });
  ctx.save();
  if (allumee) { const halo = ctx.createRadialGradient(lx, ly, 3, lx, ly, 30); halo.addColorStop(0, "rgba(255, 60, 60, .9)"); halo.addColorStop(1, "rgba(255, 60, 60, 0)"); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(lx, ly, 30, 0, 2 * Math.PI); ctx.fill(); }
  ctx.fillStyle = allumee ? "#ff4040" : "#f4c2c2"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(lx, ly - 2, 9, Math.PI, 0); ctx.lineTo(lx + 9, ly + 8); ctx.lineTo(lx - 9, ly + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  texteAuHalo(ctx, "la LED", lx, ly - 18, { taille: 11, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, r.metaux >= 1.2 ? "magnésium et cuivre" : r.metaux > 0 ? "zinc et cuivre" : "cuivre et cuivre", 160, y + 34, { taille: 11, teinte: ENCRE_DOUCE });
  const etiquettes = Array.from({ length: r.citrons }, (_, k) => [k / (r.citrons - 1), String(k + 1)]);
  glissiere(ctx, g, o.s, etiquettes, o.accent);
  o.outils.jauge(ctx, m.jauge);
}

// ---- Le dessin des modes de la seconde (circuit12) ------------------------------------------
// Les tirets d'un fil avancent à proportion de son intensité : trois fois plus vite là où passent 3 A
// que là où passe 1 A (24 pixels par seconde et par ampère).
function tiretsDuFil(ctx, points, horloge, intensite) {
  if (intensite <= 0) return;
  ctx.save(); ctx.strokeStyle = COURANT; ctx.lineWidth = 3; ctx.setLineDash([6, 12]); ctx.lineDashOffset = -((horloge * 24 * intensite) % 18); ctx.lineCap = "round";
  ctx.beginPath(); points.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke(); ctx.restore();
}
// Le générateur debout, sa borne + en haut ; son nom à sa droite, sous le fil du bas.
function generateurDebout(ctx, x, yHaut, yBas, etiquette) {
  ctx.save();
  ctx.fillStyle = COULEURS.jaune; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - 11, yHaut + 4, 22, yBas - yHaut - 8, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.fillRect(x - 5, yHaut, 10, 5);
  ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("+", x, yHaut + 19); ctx.fillText("−", x, yBas - 10);
  ctx.restore();
  texteAuHalo(ctx, etiquette, x + 17, yBas - 6, { gras: true, taille: 12, alignement: "left" });
}
// Un petit moteur : un rond blanc marqué M.
function moteur(ctx, x, y) {
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, DEMI_LAMPE, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.font = "bold 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("M", x, y + 5);
  ctx.restore();
}
function dessinerLeCarrefour(ctx, g, m, o) {
  const r = o.r, h = o.etat.horloge ?? 0, lus = lecturesDuReglage(o.etat, r.branche), F = FILS_DU_CARREFOUR;
  // Les fils, puis le courant dans chacun ; le fil du bas est coupé quand rien n'y est branché.
  const coupe = r.branche <= 0;
  const basGauche = [F.bas[0], F.bas[1], { x: K.milieu - 12, y: K.bas }], basDroite = [{ x: K.milieu + 12, y: K.bas }, F.bas[2], F.bas[3]];
  fil(ctx, F.entree); fil(ctx, F.haut); fil(ctx, F.retour);
  if (coupe) { fil(ctx, basGauche); fil(ctx, basDroite); } else fil(ctx, F.bas);
  tiretsDuFil(ctx, F.entree, h, intensiteDuFil("entree", r));
  tiretsDuFil(ctx, F.haut, h, r.haut);
  tiretsDuFil(ctx, F.bas, h, r.branche);
  tiretsDuFil(ctx, F.retour, h, intensiteDuFil("retour", r));
  generateurDebout(ctx, K.gauche, K.plus, K.moins, "le générateur");
  // Les deux carrefours, la lampe du haut, et ce qui est branché en bas.
  ctx.save(); ctx.fillStyle = ENCRE;
  for (const x of [K.a, K.b]) { ctx.beginPath(); ctx.arc(x, K.haut, 4.5, 0, 2 * Math.PI); ctx.fill(); }
  ctx.restore();
  lampe(ctx, K.milieu, K.haut, 1);
  if (r.branche >= 2) moteur(ctx, K.milieu, K.bas);
  else if (r.branche > 0) lampe(ctx, K.milieu, K.bas, 1);
  else {
    ctx.save(); ctx.fillStyle = ENCRE;
    for (const x of [K.milieu - 12, K.milieu + 12]) { ctx.beginPath(); ctx.arc(x, K.bas, 3, 0, 2 * Math.PI); ctx.fill(); }
    ctx.restore();
    texteAuHalo(ctx, "coupé", K.milieu, K.bas - 9, { taille: 11, teinte: ENCRE_DOUCE });
  }
  // Ce que l'ampèremètre a lu sur chaque fil où on l'a lâché.
  const ecrire = (fil, x, y, alignement = "center") => { if (lus[fil] !== undefined) texteAuHalo(ctx, court(lus[fil]) + " A", x, y, { gras: true, taille: 13, alignement, teinte: o.accent }); };
  ecrire("entree", (K.gauche + K.a) / 2, K.haut - 9);
  ecrire("haut", K.milieu, K.haut - 21);
  ecrire("bas", K.milieu, K.bas + 30);
  ecrire("retour", (K.gauche + K.droite) / 2, K.retour + 18);
  // L'ampèremètre, sur le fil ; son nom sous lui, ou au-dessus quand il est sur le fil du bas ou
  // sur le retour (dessous, il y a la mesure du fil et le nom du générateur).
  const ici = pointDuChemin(g.chemin, o.s);
  appareil(ctx, ici.x, ici.y, "A", o.accent);
  o.outils.ecrireLeNom(ctx, o.nom ?? "l'ampèremètre", ici.x, ici.y, 13, 166);
}
function dessinerLaMaille(ctx, g, m, o) {
  const r = o.r, b = g.maille, lus = lecturesDuReglage(o.etat, r.trio);
  // La boucle, hors de la pile, et le courant qui va de la borne + à la borne −.
  const dehors = [{ x: b.plus, y: b.bas }, { x: b.droite, y: b.bas }, { x: b.droite, y: b.haut }, { x: b.gauche, y: b.haut }, { x: b.gauche, y: b.bas }, { x: b.moins, y: b.bas }];
  fil(ctx, dehors);
  tiretsDuCourant(ctx, dehors, o.etat.tirets ?? 0, m.intensite);
  pile(ctx, b.moins, b.plus, b.bas, "la pile : " + court(r.piles) + " V");
  // Les trois lampes : chacune brille selon la part qu'elle prend (la plus grande part brille le plus).
  const plusGrande = Math.max(...PARTS_DES_LAMPES[r.trio]);
  b.lampes.forEach((x, k) => {
    lampe(ctx, x, b.haut, PARTS_DES_LAMPES[r.trio][k] / plusGrande);
    if (lus[k] !== undefined) texteAuHalo(ctx, court(lus[k]) + " V", x, b.haut - 21, { gras: true, taille: 13, teinte: o.accent });
  });
  // Les deux bornes de ce que mesure le voltmètre : la borne la plus « haute » reçoit la pointe rouge.
  const chemin = g.chemin, L = longueurDuChemin(chemin), pied = pointDuChemin(chemin, o.s);
  let rouge, noire;
  if (m.quoi === "pile") { rouge = { x: b.plus, y: b.bas }; noire = { x: b.moins, y: b.bas }; }
  else if (m.quoi === "fil") { rouge = pointDuChemin(chemin, o.s - 8 / L); noire = pointDuChemin(chemin, o.s + 8 / L); }
  else { const x = b.lampes[m.quoi]; rouge = { x: x + DEMI_LAMPE, y: b.haut }; noire = { x: x - DEMI_LAMPE, y: b.haut }; }
  const ici = positionDuCurseur(g, o.s, "mailles");
  ctx.save(); ctx.lineWidth = 1.8;
  for (const [bout, teinte] of [[noire, ENCRE], [rouge, COULEURS.rouge]]) {
    ctx.strokeStyle = teinte; ctx.beginPath(); ctx.moveTo(ici.x, ici.y); ctx.quadraticCurveTo((ici.x + bout.x) / 2, (ici.y + bout.y) / 2 + (bout.y > ici.y ? -6 : 6), bout.x, bout.y); ctx.stroke();
    ctx.fillStyle = teinte; ctx.beginPath(); ctx.arc(bout.x, bout.y, 3, 0, 2 * Math.PI); ctx.fill();
  }
  ctx.restore();
  appareil(ctx, ici.x, ici.y, "V", COULEURS.rouge);
  // Le nom sous le voltmètre, ou au-dessus quand il pend au-dessus de la pile.
  o.outils.ecrireLeNom(ctx, o.nom ?? "le voltmètre", ici.x, ici.y, 13, Math.abs(pied.y - b.bas) < 0.5 ? ici.y : undefined);
}

// La caractéristique : le petit circuit (le générateur et sa glissière, l'ampèremètre, le dipôle), et
// le graphique I en fonction de U, où restent les points posés ; ceux des autres dipôles en gris.
const COURBES = ["résistance", "lampe", "thermistance 20", "thermistance 34", "thermistance 60"];
function dessinerLaCaracteristique(ctx, g, m, o) {
  const r = o.r, gr = g.graphe, boucle = [{ x: 40, y: 100 }, { x: 150, y: 100 }, { x: 150, y: 256 }, { x: 40, y: 256 }];
  // Ce qui entoure la thermistance : l'air (bleu pâle), la main (couleur de peau), l'eau chaude (rose).
  if (r.dipole === 3) {
    ctx.save(); ctx.fillStyle = r.bain >= 50 ? "#f6d2c8" : r.bain >= 30 ? "#f3dcc2" : "#d4e6f5"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5;
    ctx.fillRect(116, 160, 68, 64); ctx.strokeRect(116, 160, 68, 64); ctx.restore();
  }
  fil(ctx, boucle);
  tiretsDuCourant(ctx, boucle, o.etat.tirets ?? 0, m.intensite);
  if (r.dipole === 2) lampe(ctx, 150, 178, (m.tension * m.intensite) / 0.6);
  else {
    ctx.save(); ctx.fillStyle = "#e6d6b4"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.fillRect(140, 154, 20, 48); ctx.strokeRect(140, 154, 20, 48);
    // La thermistance : un trait en biais qui la traverse, plié au bout (le signe des capteurs).
    if (r.dipole === 3) { ctx.beginPath(); ctx.moveTo(132, 210); ctx.lineTo(168, 146); ctx.lineTo(176, 146); ctx.stroke(); }
    ctx.restore();
  }
  texteAuHalo(ctx, r.dipole === 1 ? "100 Ω" : r.dipole === 2 ? "la lampe" : OU_EST_LA_THERMISTANCE[r.bain] ?? r.bain + " °C", 150, r.dipole === 3 ? 240 : 222, { gras: r.dipole === 1, taille: r.dipole === 1 ? 13 : 11, teinte: r.dipole === 1 ? ENCRE : ENCRE_DOUCE });
  appareil(ctx, 95, 100, "A", o.accent);
  glissiere(ctx, g, o.s, [[0, "0 V"], [0.5, "3 V"], [1, "6 V"]], o.accent);
  texteAuHalo(ctx, o.nom ?? "le bouton", 40, 270, { taille: 11 });
  // Le graphique : U de 0 à 6 V, I de 0 à 0,12 A.
  const X = (u) => gr.x0 + (u / 6) * (gr.x1 - gr.x0), Y = (i) => gr.y0 - (i / 0.12) * (gr.y0 - gr.y1);
  ctx.save();
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(gr.x0, gr.y1 - 6); ctx.lineTo(gr.x0, gr.y0); ctx.lineTo(gr.x1 + 6, gr.y0); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const u of [0, 3, 6]) ctx.fillText(String(u), X(u), gr.y0 + 12);
  ctx.textAlign = "right"; for (const [i, texte] of [[0, "0"], [0.05, "0,05"], [0.1, "0,1"]]) ctx.fillText(texte, gr.x0 - 4, Y(i) + 3);
  ctx.textAlign = "left"; ctx.fillText("I (A)", gr.x0 + 4, gr.y1 - 2);
  ctx.textAlign = "right"; ctx.fillText("U (V)", gr.x1 + 6, gr.y0 - 5);
  const ici = courbeDuDipole(r), lus = o.etat.lus ?? {};
  for (const courbe of [...COURBES.filter((c) => c !== ici), ici]) {
    ctx.fillStyle = courbe === ici ? o.accent : "#c9c3b5";
    for (const [u, i] of Object.entries(lus[courbe] ?? {})) { ctx.beginPath(); ctx.arc(X(Number(u)), Y(i), courbe === ici ? 3.5 : 2.5, 0, 2 * Math.PI); ctx.fill(); }
  }
  ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(X(m.tension), Y(m.intensite), 5, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
}

// L'étalonnage : le bécher, le thermomètre, la thermistance et l'ohmmètre en haut à gauche ; le graphique
// R (θ) sous le compteur, aligné sur la glissière (θ de 0 à 100 °C, R de 0 à 300 Ω).
const XE = (celsius) => 40 + 2.4 * celsius, YE = (ohms) => 226 - 0.4 * ohms;
function teinteDeLEau(celsius) {
  const t = Math.min(1, Math.max(0, celsius / 100)), m = (a, b) => Math.round(a + (b - a) * t);
  return "rgb(" + m(196, 246) + ", " + m(222, 196) + ", " + m(246, 180) + ")";
}
function dessinerLEtalonnage(ctx, g, m, o) {
  const T = m.temperature;
  // Le bécher et son eau.
  ctx.save(); ctx.fillStyle = teinteDeLEau(T); ctx.fillRect(16, 44, 46, 38);
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 26); ctx.lineTo(14, 84); ctx.lineTo(64, 84); ctx.lineTo(64, 26); ctx.stroke();
  // Le thermomètre, debout dans l'eau, et la thermistance au bout de ses deux fils.
  ctx.lineWidth = 3; ctx.strokeStyle = "#9a948a"; ctx.beginPath(); ctx.moveTo(26, 18); ctx.lineTo(26, 74); ctx.stroke();
  ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(26, 76, 4, 0, 2 * Math.PI); ctx.fill();
  ctx.strokeStyle = CUIVRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(48, 70); ctx.lineTo(48, 20); ctx.lineTo(84, 20); ctx.lineTo(84, 34);
  ctx.moveTo(52, 70); ctx.lineTo(52, 24); ctx.lineTo(108, 24); ctx.lineTo(108, 34); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.arc(50, 72, 4, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  appareil(ctx, 96, 48, "Ω", o.accent);
  // La température, à droite du bécher (dessous, elle touchait « R (Ω) », le haut de l'axe).
  texteAuHalo(ctx, T + " °C", 68, 80, { taille: 11, gras: true, alignement: "left", teinte: ENCRE });
  // Le graphique.
  ctx.save(); ctx.strokeStyle = "#e7e2d6"; ctx.lineWidth = 1; ctx.beginPath();
  for (let c = 20; c <= 100; c += 20) { ctx.moveTo(XE(c), YE(0)); ctx.lineTo(XE(c), YE(300)); }
  for (let ohms = 100; ohms <= 300; ohms += 100) { ctx.moveTo(XE(0), YE(ohms)); ctx.lineTo(XE(100), YE(ohms)); }
  ctx.stroke();
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(XE(0), YE(300) - 6); ctx.lineTo(XE(0), YE(0)); ctx.lineTo(XE(100) + 6, YE(0)); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "right";
  for (const ohms of [0, 100, 200, 300]) ctx.fillText(String(ohms), XE(0) - 4, YE(ohms) + 3);
  ctx.textAlign = "left"; ctx.fillText("R (Ω)", XE(0) + 4, YE(300) - 2);
  ctx.textAlign = "right"; ctx.fillText("θ (°C)", XE(100) + 6, YE(0) - 5);
  ctx.restore();
  // Le milieu inconnu : sa résistance, en pointillés.
  if (o.r.milieu > 0) {
    const R = resistanceLue(o.r.milieu), y = YE(R);
    ctx.save(); ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(XE(0), y); ctx.lineTo(XE(100), y); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, (NOMS_DES_MILIEUX[o.r.milieu] ?? "le milieu") + " : " + R + " Ω", XE(100), y - 5, { taille: 10, gras: true, alignement: "right", teinte: COULEURS.rouge });
  }
  // Les points posés, reliés dans l'ordre des températures : la courbe d'étalonnage.
  const points = Object.entries(o.etat.lus?.etalonnage ?? {}).map(([c, R]) => [Number(c), R]).sort((a, b) => a[0] - b[0]);
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 1.5;
  if (points.length >= 2) { ctx.beginPath(); points.forEach(([c, R], i) => (i ? ctx.lineTo(XE(c), YE(R)) : ctx.moveTo(XE(c), YE(R)))); ctx.stroke(); }
  ctx.fillStyle = o.accent; for (const [c, R] of points) { ctx.beginPath(); ctx.arc(XE(c), YE(R), 3.5, 0, 2 * Math.PI); ctx.fill(); }
  // Le point d'aujourd'hui, et sa verticale jusqu'à la glissière.
  ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(XE(T), YE(m.resistance)); ctx.lineTo(XE(T), g.depart.y - 12); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(XE(T), YE(m.resistance), 5, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  glissiere(ctx, g, o.s, [[0, "0 °C"], [0.5, "50 °C"], [1, "100 °C"]], o.accent);
  texteAuHalo(ctx, o.nom ?? "l'eau", 40, 243, { taille: 11, alignement: "left" });
}

function dessiner(ctx, g, m, o) {
  if (o.mode === "etalonnage") dessinerLEtalonnage(ctx, g, m, o);
  else if (o.mode === "caracteristique") dessinerLaCaracteristique(ctx, g, m, o);
  else if (o.mode === "noeuds") dessinerLeCarrefour(ctx, g, m, o);
  else if (o.mode === "mailles") dessinerLaMaille(ctx, g, m, o);
  else if (o.mode === "boucle" || o.mode === "tension") dessinerLaBoucle(ctx, g, m, o);
  else if (o.mode === "ohm") dessinerOhm(ctx, g, m, o);
  else if (o.mode === "facture") dessinerLaFacture(ctx, g, m, o);
  else if (o.mode === "joule") dessinerJoule(ctx, g, m, o);
  else dessinerLesCitrons(ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const CIRCUIT = {
  monde: "circuit", nom: "le monde du circuit",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, avancer, dessiner, etatDeDepart, positionDuCurseur,
};

// 19 décembre 2026, la première, P5 : le pont diviseur et ses capteurs (circuit11), dans travail-et-capteur.js.
brancherLesModes(CIRCUIT, PAQUET_DU_CIRCUIT);
