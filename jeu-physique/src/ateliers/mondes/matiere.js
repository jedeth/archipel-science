/*
  LE MONDE DE LA MATIÈRE (10 décembre 2026, pour « Le grand tri » et « Le cœur de l'atome »)
  =========================================================================================
  Un monde sans moteur : le premier corps est un CURSEUR (un disque) qu'on traîne, un compteur
  écrit les mesures en haut à droite. Sept modes, un par étape du collège :

    distillation : le bouton d'une plaque chauffante sous un ballon de vin (ou d'eau salée). La
                   température monte vers ce que demande la plaque, mais s'arrête au palier de ce
                   qui bout : 78 °C tant qu'il reste de l'alcool, 100 °C tant qu'il reste de
                   l'eau. La vapeur se condense dans le tube et coule dans le verre ;
    saturation   : les grammes de sel (ou de sucre) versés dans 100 mL d'eau ; au-delà de la
                   solubilité (36 g de sel, 200 g de sucre dans l'eau froide), le reste tombe au
                   fond. L'eau bouillante dissout à peine plus de sel (39 g), bien plus de sucre ;
    concentration: les grammes de sucre dans un volume d'eau (0,25 L, 0,5 L ou 1 L) : C = m ÷ V ;
    masse        : le bicarbonate versé dans le vinaigre, sur une balance. Le gaz formé s'en va
                   (la balance baisse) ou reste dans un ballon (elle ne bouge pas) : Lavoisier ;
    air          : les jours qui passent pour un tube retourné sur l'eau, avec de la laine de fer
                   dedans : elle rouille en prenant le dioxygène, l'eau monte d'un cinquième ;
    plaque       : les jours qu'une plaque photographique passe dans le noir, sous un sel
                   d'uranium (ou de cuisine), au soleil ou dans le tiroir : Becquerel, 1896 ;
    etoile       : la température au cœur d'une étoile (10 millions à 3 milliards de degrés) ;
                   chaque palier fabrique des noyaux plus lourds. Le Soleil s'arrête au carbone ;
                   une géante va jusqu'au fer, puis explose.

  La distillation, la balance et l'air ont un état qui vit entre deux images (ce qui a bouilli,
  le gaz qui s'échappe, la rouille).

  Et un mode de la seconde (14 décembre 2026, « Le prix du glaçon », chaud13), essayé par
  matiere-palier.test.js :

    palier       : l'énergie fournie (en joules) à un glaçon à 0 °C, de 0 à 10 000 J par 100 J, ou à
                   de l'eau à 100 °C, de 0 à 50 000 J par 500 J ; 20 g ou 40 g. Tant que le
                   changement d'état n'est pas fini, la température ne bouge pas : la glace fond à
                   0 °C, 334 J par gramme ; l'eau bout à 100 °C, 2 260 J par gramme (la vapeur
                   s'échappe). Q = m × L. La glace fondue, l'eau se réchauffe (4,185 J par gramme et
                   par degré, comme dans « Le chaud et le froid »). Un graphique dit la température
                   en fonction de l'énergie : le palier, puis la pente.

  Et deux modes pour « Le cœur de l'atome » en seconde (le même jour, coeur9 et coeur10), essayés
  par matiere-noyaux.test.js :

    fission      : les générations d'une réaction en chaîne, de 0 à 8. Au départ, 1 000 fissions ;
                   chacune en relance en moyenne une autre (l'atelier dit « une »), deux, ou une sur
                   deux. 1 000, puis 1 000 × relance à chaque génération : la réaction reste stable,
                   s'emballe (256 000 fissions à la huitième génération), ou s'éteint (4) ;
    fusion       : la température au cœur d'une étoile, de 1 à 30 millions de degrés, et la
                   pression (énorme, comme au cœur du Soleil, ou faible). La glissière va de 1 à 30
                   millions, par million. Deux noyaux d'hydrogène,
                   chargés +, foncent l'un vers l'autre et se repoussent ; plus il fait chaud, plus ils
                   s'approchent. À 15 millions de degrés, sous une pression énorme, ils se collent :
                   un éclair. Sous une pression faible, ils se croisent sans se rencontrer. C'est un
                   modèle : la carte dit « il faut 15 millions de degrés et une pression énorme », et
                   l'atelier en fait un seuil net (dans le Soleil, la fusion est rare et lente, même là).
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo } from "./commun.js";
import { brancherLesModes } from "./commun.js";
import { PAQUET_DE_LA_MATIERE } from "./travail-et-capteur.js";

const MODES = ["distillation", "saturation", "concentration", "masse", "air", "plaque", "etoile", "palier", "fission", "fusion"];
const REGLAGES = { distillation: ["melange"], saturation: ["solute", "eau"], concentration: ["volume"], masse: ["ballon"], air: ["dedans"], plaque: ["sel", "lumiere"], etoile: ["etoile"], palier: ["changement", "grammes"], fission: ["relance"], fusion: ["serre"] };
const DEFAUTS = {
  distillation: { melange: 0, volume: 100 },        // 0 de l'eau salée, 1 du vin à 12 % ; mL dans le ballon
  saturation: { solute: 1, eau: 20, max: 60 },      // 1 le sel, 2 le sucre ; °C ; g au plus
  concentration: { volume: 0.5, max: 100 },         // L ; g au plus
  masse: { ballon: 1, poudre: 5 },                  // 1 fermé par un ballon, 0 ouvert ; g de bicarbonate au plus
  air: { dedans: 1, jours: 7 },                     // 1 de la laine de fer, 0 rien ; jours au plus
  plaque: { sel: 1, lumiere: 0, jours: 6 },         // 1 d'uranium, 0 de cuisine ; 1 au soleil, 0 dans le noir ; jours au plus
  etoile: { etoile: 1 },                            // masses du Soleil (1 le Soleil, 20 une géante)
  palier: { changement: 1, grammes: 20 },           // 1 fondre la glace, 2 vaporiser l'eau ; g
  fission: { relance: 1, generations: 8, depart: 1000 },   // fissions relancées par fission ; générations au plus ; fissions au départ
  fusion: { serre: 1, max: 30, seuil: 15 },         // 1 une pression énorme, 0 faible ; millions de °C au plus ; millions de °C pour se coller
};
const BORNES = { melange: [0, 1], volume: [0.1, 200], solute: [1, 2], eau: [0, 100], max: [10, 500], ballon: [0, 1], poudre: [1, 20], dedans: [0, 1], jours: [1, 30], sel: [0, 1], lumiere: [0, 1], etoile: [0.5, 50], changement: [1, 2], grammes: [1, 100], relance: [0.1, 3], generations: [2, 12], depart: [1, 10000], serre: [0, 1], seuil: [1, 100] };
const VALEURS = {
  melange: [{ nom: "de l'eau salée", valeur: 0 }, { nom: "du vin", valeur: 1 }],
  solute: [{ nom: "du sel", valeur: 1 }, { nom: "du sucre", valeur: 2 }],
  eau: [{ nom: "froide", valeur: 20 }, { nom: "bouillante", valeur: 100 }],
  volume: [{ nom: "0,5 L", valeur: 0.5 }, { nom: "0,25 L", valeur: 0.25 }, { nom: "1 L", valeur: 1 }],
  ballon: [{ nom: "un ballon", valeur: 1 }, { nom: "rien", valeur: 0 }],
  dedans: [{ nom: "laine de fer", valeur: 1 }, { nom: "rien", valeur: 0 }],
  sel: [{ nom: "d'uranium", valeur: 1 }, { nom: "de cuisine", valeur: 0 }],
  lumiere: [{ nom: "dans le noir", valeur: 0 }, { nom: "au soleil", valeur: 1 }],
  etoile: [{ nom: "le Soleil", valeur: 1 }, { nom: "une géante", valeur: 20 }],
  // Le palier (chaud13) : le changement d'état, et ce qu'on chauffe.
  changement: [{ nom: "fondre", valeur: 1 }, { nom: "vaporiser", valeur: 2 }],
  grammes: [{ nom: "20 g", valeur: 20 }, { nom: "40 g", valeur: 40 }],
  // Le cœur de l'atome en seconde (coeur9, coeur10) : combien de fissions chaque fission relance ; la pression.
  relance: [{ nom: "une", valeur: 1 }, { nom: "deux", valeur: 2 }, { nom: "une sur deux", valeur: 0.5 }],
  serre: [{ nom: "énorme", valeur: 1 }, { nom: "faible", valeur: 0 }],
};
const MESURABLES = { distillation: ["recueilli", "degre", "temperature"], saturation: ["depot", "dissous", "ajoute"], concentration: ["concentration", "masse"],
  masse: ["balance", "gaz", "verse"], air: ["montee", "oxygene"], plaque: ["noirci"], etoile: ["temperature", "paliers"], palier: ["energie", "change", "temperature", "fini"],
  fission: ["generation", "fissions", "total"], fusion: ["temperature", "fusion"] };

// ---- Les calculs ----------------------------------------------------------------------
// La distillation : 100 mL de vin, 12 mL d'alcool ; l'alcool bout à 78 °C, l'eau à 100 °C.
export const BOUT = { alcool: 78, eau: 100 };
export const temperatureDemandee = (s) => 20 + 100 * Math.min(1, Math.max(0, s));
export function pasDeDistillation(etat, s, r, h) {
  const demandee = temperatureDemandee(s);
  // Le palier : on ne dépasse pas l'ébullition de ce qui reste à faire bouillir.
  const palier = etat.alcool > 0.01 ? BOUT.alcool : etat.eau > 0.01 ? BOUT.eau : 300;
  const vise = Math.min(demandee, palier);
  etat.temperature += (vise - etat.temperature) * (1 - Math.exp(-h / 1));
  // Ce qui bout : d'autant plus vite que la plaque demande plus que le palier.
  const exces = Math.max(0, demandee - palier) / 20;
  if (etat.temperature >= palier - 0.5 && exces > 0) {
    const debit = Math.min(1, exces) * 1.5 * h;    // mL par pas : 1,5 mL par seconde au plus
    if (palier === BOUT.alcool) { const a = Math.min(etat.alcool, debit); etat.alcool -= a; etat.recueilliAlcool += a; const e = Math.min(etat.eau, 0.1 * a); etat.eau -= e; etat.recueilliEau += e; }
    else if (palier === BOUT.eau) { const e = Math.min(etat.eau, debit); etat.eau -= e; etat.recueilliEau += e; }
  }
  return etat;
}
// La saturation : la solubilité, en grammes pour 100 mL d'eau, selon le soluté et la température.
export function solubilite(solute, eau) {
  const t = (Math.min(100, Math.max(20, eau)) - 20) / 80;
  return solute === 2 ? 200 + 280 * t : 36 + 3 * t;      // le sucre : 200 g à 20 °C… 480 à 100 ; le sel : 36… 39
}
// La balance : 200 g de flacon, 60 g de vinaigre, la poudre ; 84 g de bicarbonate donnent 44 g de gaz.
export const MASSE_DE_DEPART = 260;
export const GAZ_PAR_GRAMME = 44 / 84;
// L'air : la laine de fer prend le dioxygène (21 % de l'air) en quelques jours.
export const DIOXYGENE = 21;
export const consomme = (jours, dedans) => (dedans > 0 ? DIOXYGENE * (1 - Math.exp(-jours / 1.2)) : 0);
// La plaque : elle noircit sous l'uranium, au soleil comme dans le noir.
export const noircissement = (jours, sel) => (sel > 0 ? 100 * (1 - Math.exp(-jours / 2)) : 0);
// Les étoiles : les paliers de la fusion, en millions de degrés.
export const PALIERS = [
  { t: 15, fabrique: "de l'hélium", depuis: "l'hydrogène", teinte: "#f6d365" },
  { t: 100, fabrique: "du carbone et de l'oxygène", depuis: "l'hélium", teinte: "#f4a261" },
  { t: 600, fabrique: "du néon et du magnésium", depuis: "le carbone", teinte: "#e76f51" },
  { t: 1500, fabrique: "du silicium et du soufre", depuis: "l'oxygène", teinte: "#9d4edd" },
  { t: 3000, fabrique: "du fer", depuis: "le silicium", teinte: "#6c757d" },
];
const T_MIN = 10, T_MAX = 3000;
export const sDeLaTemperature = (millions) => Math.log(millions / T_MIN) / Math.log(T_MAX / T_MIN);
const temperatureDeS = (s) => T_MIN * Math.pow(T_MAX / T_MIN, Math.min(1, Math.max(0, s)));
// Le Soleil n'ira jamais plus chaud que 100 millions de degrés : il s'arrête au carbone.
export const plafondDeLEtoile = (etoile) => (etoile >= 8 ? 1 : sDeLaTemperature(100));

// ---- Le palier (chaud13) ---------------------------------------------------------------------
// L'énergie massique de changement d'état (J/g), la température du palier (°C), l'énergie au bout
// de la glissière (J) : fondre la glace, vaporiser l'eau.
export const CHANGEMENTS = {
  1: { L: 334, palier: 0, max: 10000, quoi: "fondu", avant: "glace", apres: "eau" },
  2: { L: 2260, palier: 100, max: 50000, quoi: "vaporisé", avant: "eau", apres: "vapeur" },
};
export const CAPACITE_DE_L_EAU = 4.185;     // J/(g·°C)
/**
 * Ce que devient ce qu'on chauffe quand on lui a fourni « energie » joules.
 * Renvoie : { change : les grammes qui ont changé d'état, temperature en °C, fini (1 quand tout a
 *           changé d'état) }. Pendant le changement, la température reste celle du palier ; la
 *           glace fondue, l'eau se réchauffe (jusqu'à 100 °C) ; l'eau vaporisée s'échappe.
 */
export function etatDuPalier(energie, grammes, changement) {
  const c = CHANGEMENTS[changement] ?? CHANGEMENTS[1], Q = grammes * c.L;
  if (energie < Q - 1e-9) return { change: energie / c.L, temperature: c.palier, fini: 0 };
  const chauffe = changement === 1 ? Math.min(100, (energie - Q) / (grammes * CAPACITE_DE_L_EAU)) : c.palier;
  return { change: grammes, temperature: chauffe, fini: 1 };
}
const energieDuPalier = (r, s) => Math.round(Math.min(1, Math.max(0, s)) * 100) * (CHANGEMENTS[r.changement] ?? CHANGEMENTS[1]).max / 100;

// ---- La réaction en chaîne et la fusion (coeur9, coeur10) -------------------------------------
// Les fissions de la génération g, et toutes celles depuis le départ (1 000 × relance^g, et leur somme).
export const fissionsDeLaGeneration = (g, relance, depart = 1000) => depart * Math.pow(relance, g);
export function fissionsEnTout(g, relance, depart = 1000) {
  let total = 0;
  for (let k = 0; k <= g; k++) total += fissionsDeLaGeneration(k, relance, depart);
  return total;
}
// La fusion : les deux noyaux se collent quand il fait assez chaud ET qu'ils sont assez serrés.
export const ilsSeCollent = (temperature, serre, seuil = 15) => temperature >= seuil - 1e-9 && serre > 0;
// La température de la glissière, de 1 à 30 millions de degrés, par million.
export const temperatureDeLaFusion = (r, s) => 1 + Math.round(Math.min(1, Math.max(0, s)) * (r.max - 1));
// Leur plus petite distance, en pixels du dessin, quand ils se repoussent : 120 à froid, 24 au seuil.
export const approcheDesNoyaux = (temperature, seuil = 15) => 24 + 96 * (1 - Math.min(1, temperature / seuil));

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

function mesures(r, mode, s, etat = {}) {
  if (mode === "fission") {
    const generation = Math.round(Math.min(1, Math.max(0, s)) * r.generations), fissions = fissionsDeLaGeneration(generation, r.relance, r.depart), total = fissionsEnTout(generation, r.relance, r.depart);
    const verdict = r.relance > 1 ? "ça s'emballe" : r.relance < 1 ? "ça s'éteint" : "stable : une relance une";
    return { generation, fissions, total, jauge: null,
      lignes: ["génération : " + generation, "fissions : " + nombre(Math.round(fissions)), "en tout : " + nombre(Math.round(total)), verdict] };
  }
  if (mode === "fusion") {
    const temperature = temperatureDeLaFusion(r, s), fusion = ilsSeCollent(temperature, r.serre, r.seuil) ? 1 : 0;
    const verdict = fusion ? "ils se collent : fusion !" : r.serre > 0 ? "ils se repoussent" : "trop peu serrés : ils se ratent";
    return { temperature, fusion, jauge: null,
      lignes: ["au cœur : " + nombre(temperature) + (temperature >= 2 ? " millions de °C" : " million de °C"), "pression : " + (r.serre > 0 ? "énorme" : "faible"), verdict] };
  }
  if (mode === "palier") {
    const energie = energieDuPalier(r, s), c = CHANGEMENTS[r.changement] ?? CHANGEMENTS[1], { change, temperature, fini } = etatDuPalier(energie, r.grammes, r.changement);
    const lignes = ["énergie fournie : " + nombre(energie) + " J", c.quoi + " : " + nombre(change, change % 1 ? 1 : 0) + " g sur " + r.grammes, "température : " + nombre(temperature, r.changement === 2 ? 0 : 1) + " °C"];
    // Pendant le palier, ce que coûte un gramme : c'est L, qu'on lit sans le nommer.
    if (!fini && change > 0) lignes.push("soit " + nombre(energie / change) + " J par gramme " + c.quoi);
    else if (fini) lignes.push(r.changement === 2 ? "tout est parti en vapeur" : "tout a fondu");
    return { energie, change, temperature, fini, jauge: null, lignes };
  }
  if (mode === "distillation") {
    const T = etat.temperature ?? 20, rA = etat.recueilliAlcool ?? 0, rE = etat.recueilliEau ?? 0, recueilli = rA + rE;
    const degre = recueilli > 0 ? (100 * rA) / recueilli : 0, vin = r.melange > 0;
    const bout = T >= BOUT.alcool - 0.5 && (etat.alcool ?? 0) > 0.01 && temperatureDemandee(s) > BOUT.alcool ? "l'alcool" : T >= BOUT.eau - 0.5 && temperatureDemandee(s) > BOUT.eau ? "l'eau" : "rien";
    return { temperature: T, recueilli, degre, bout, jauge: { valeur: T, min: 0, max: 120, unite: "°C" },
      lignes: ["la plaque : " + nombre(100 * s) + " %", "température : " + nombre(T) + " °C", "ce qui bout : " + bout,
        "recueilli : " + nombre(recueilli, 1) + " mL" + (recueilli > 0.05 ? (vin ? ", à " + nombre(degre) + " % d'alcool" : ", sans sel") : "")] };
  }
  if (mode === "saturation") {
    const ajoute = Math.round(s * r.max), sol = solubilite(r.solute, r.eau), dissous = Math.min(ajoute, sol), depot = ajoute - dissous;
    const nom = r.solute === 2 ? "sucre" : "sel";
    return { ajoute, dissous, depot, solubilite: sol, jauge: null,
      lignes: ["versé : " + ajoute + " g de " + nom, "dissous : " + nombre(dissous) + " g", depot > 0 ? "au fond : " + nombre(depot) + " g : c'est saturé" : "tout est dissous"] };
  }
  if (mode === "concentration") {
    const masse = Math.round(s * r.max), concentration = masse / r.volume;
    const gout = concentration < 1 ? "de l'eau" : concentration < 40 ? "à peine sucré" : concentration < 150 ? "sucré comme un soda" : "un sirop";
    return { masse, concentration, jauge: null, lignes: ["sucre : " + masse + " g", "volume : " + nombre(r.volume, r.volume < 1 ? 2 : 0).replace(/0$/, "").replace(/,$/, "") + " L", "concentration : " + nombre(concentration) + " g/L", "au goût : " + gout] };
  }
  if (mode === "masse") {
    const verse = Math.round(s * r.poudre * 10) / 10, gaz = etat.gaz ?? verse * GAZ_PAR_GRAMME, parti = r.ballon > 0 ? 0 : (etat.parti ?? gaz);
    const balance = MASSE_DE_DEPART + r.poudre - parti;
    return { verse, gaz, balance, jauge: null, lignes: ["bicarbonate versé : " + nombre(verse, 1) + " g", "gaz formé : " + nombre(gaz, 1) + " g", "la balance : " + nombre(balance, 1) + " g"] };
  }
  if (mode === "air") {
    const jours = Math.round(s * r.jours * 2) / 2, montee = consomme(jours, r.dedans), oxygene = DIOXYGENE - montee;
    return { jours, montee, oxygene, jauge: null, lignes: ["jours : " + nombre(jours, jours % 1 ? 1 : 0), "l'eau est montée de " + nombre(montee) + " %", "le dioxygène restant : " + nombre(oxygene) + " %"] };
  }
  if (mode === "plaque") {
    const jours = Math.round(s * r.jours * 2) / 2, noirci = noircissement(jours, r.sel);
    return { jours, noirci, jauge: null, lignes: ["jours dans le tiroir : " + nombre(jours, jours % 1 ? 1 : 0), "sel " + (r.sel > 0 ? "d'uranium" : "de cuisine") + (r.lumiere > 0 ? ", au soleil" : ", dans le noir"), "la plaque : noircie à " + nombre(noirci) + " %"] };
  }
  // etoile
  const temperature = temperatureDeS(s), atteints = PALIERS.filter((p) => temperature >= p.t * 0.999), dernier = atteints[atteints.length - 1];
  const explose = r.etoile >= 8 && temperature >= T_MAX * 0.999;
  const t = temperature >= 1000 ? nombre(temperature / 1000, 1) + " milliards de °C" : nombre(temperature) + " millions de °C";
  return { temperature, paliers: atteints.length, explose, jauge: null,
    lignes: ["au cœur : " + t, dernier ? "on y fabrique " + dernier.fabrique : "trop froid : rien ne fusionne", explose ? "puis l'étoile explose : supernova" : r.etoile >= 8 ? "une géante, vingt fois le Soleil" : s >= plafondDeLEtoile(r.etoile) - 1e-9 ? "le Soleil ne chauffera pas plus" : "le Soleil"] };
}

function geometrie(r, mode) {
  if (mode === "distillation" || mode === "concentration" || mode === "saturation" || mode === "masse") return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
  return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } };
}
function ajuster(r, mode, s) {
  if (mode === "saturation") return auCran(s, r.max / 2);
  if (mode === "concentration") return auCran(s, r.max / 5);
  if (mode === "masse") return auCran(s, r.poudre * 2);
  if (mode === "air" || mode === "plaque") return auCran(s, r.jours * 2);
  if (mode === "etoile") return Math.min(s, plafondDeLEtoile(r.etoile));
  if (mode === "palier") return auCran(s, 100);
  if (mode === "fission") return auCran(s, r.generations);
  if (mode === "fusion") return auCran(s, r.max - 1);
  return s;
}
function etatDeDepart(r, mode) {
  if (mode === "distillation") return { temperature: 20, alcool: r.melange > 0 ? 0.12 * r.volume : 0, eau: r.melange > 0 ? 0.88 * r.volume : r.volume, recueilliAlcool: 0, recueilliEau: 0 };
  if (mode === "masse") return { gaz: 0, parti: 0 };
  return {};
}
function avancer(etat, dt, { r, mode, s }) {
  const h = dt / 1000;
  etat.temps = (etat.temps ?? 0) + h;
  // La fusion : les deux noyaux font un aller-retour toutes les 2 secondes.
  if (mode === "fusion") etat.phase = ((etat.phase ?? 0) + h / 2) % 1;
  if (mode === "distillation") pasDeDistillation(etat, s, r, h);
  if (mode === "masse") {
    // Le gaz se forme en une seconde environ ; ouvert, il s'échappe une demi-seconde plus tard.
    const vise = Math.round(s * r.poudre * 10) / 10 * GAZ_PAR_GRAMME;
    etat.gaz += (Math.max(etat.gaz, vise) - etat.gaz) * (1 - Math.exp(-h / 0.4));
    etat.parti += (etat.gaz - etat.parti) * (1 - Math.exp(-h / 0.6));
  }
}

// ---- Le dessin ------------------------------------------------------------------------
function glissiere(ctx, g, s, etiquettes, accent, plafond = 1) {
  const { depart: a, fin: b } = g;
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  if (plafond < 1) { ctx.strokeStyle = "#efe9dc"; ctx.setLineDash([3, 4]); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(a.x + plafond * (b.x - a.x), a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]); }
  ctx.strokeStyle = accent; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + s * (b.x - a.x), a.y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const [t, texte] of etiquettes) { const x = a.x + t * (b.x - a.x); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, a.y + 7); ctx.lineTo(x, a.y + 12); ctx.stroke(); ctx.fillText(texte, x, a.y + 23); }
  const x = a.x + s * (b.x - a.x);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, a.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function becher(ctx, x, haut, largeur, hauteur, niveau, teinte) {
  ctx.save();
  if (niveau > 0) { ctx.fillStyle = teinte; ctx.fillRect(x + 2, haut + hauteur * (1 - niveau), largeur - 4, hauteur * niveau - 2); }
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x - 4, haut); ctx.lineTo(x, haut + 4); ctx.lineTo(x, haut + hauteur); ctx.lineTo(x + largeur, haut + hauteur); ctx.lineTo(x + largeur, haut); ctx.stroke();
  ctx.restore();
}
function dessinerLaDistillation(ctx, g, m, o) {
  const r = o.r, etat = o.etat, vin = r.melange > 0;
  const reste = ((etat.alcool ?? 0) + (etat.eau ?? 0)) / r.volume;
  // Le ballon et son liquide, la plaque, le thermomètre.
  const bx = 76, by = 150, R = 36;
  ctx.save();
  ctx.fillStyle = "#e9e4d8"; ctx.fillRect(30, 196, 92, 14); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.strokeRect(30, 196, 92, 14);
  const chaleur = Math.min(1, Math.max(0, (temperatureDemandee(o.s) - 20) / 100));
  if (chaleur > 0.02) { ctx.fillStyle = `rgba(230, 81, 0, ${0.25 + 0.6 * chaleur})`; ctx.fillRect(40, 192, 72, 4); }
  ctx.beginPath(); ctx.arc(bx, by, R, 0, 2 * Math.PI); ctx.save(); ctx.clip();
  const surface = by + R - 2 * R * Math.min(0.75, 0.7 * reste);
  ctx.fillStyle = vin ? "#8c1c3a" : "#a9d8ea"; ctx.fillRect(bx - R, surface, 2 * R, by + R - surface);
  if (m.bout !== "rien") { ctx.fillStyle = "rgba(255, 255, 255, 0.8)"; for (let k = 0; k < 6; k++) { const t = ((etat.temps ?? 0) * 1.5 + k / 6) % 1; ctx.beginPath(); ctx.arc(bx - 20 + k * 8, by + R - 6 - t * (by + R - surface - 6), 2.2, 0, 2 * Math.PI); ctx.fill(); } }
  if (!vin && reste < 0.15) { ctx.fillStyle = "#ffffff"; ctx.fillRect(bx - 18, by + R - 8, 36, 8); }
  ctx.restore();
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx, by, R, -Math.PI / 2 + 0.25, 3 * Math.PI / 2 - 0.25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 9, by - R + 1); ctx.lineTo(bx - 9, 84); ctx.moveTo(bx + 9, by - R + 1); ctx.lineTo(bx + 9, 96); ctx.stroke();
  // Le réfrigérant : un tube qui descend vers le verre, entouré d'eau froide.
  ctx.fillStyle = "rgba(169, 216, 234, 0.5)"; ctx.beginPath(); ctx.moveTo(bx + 9, 92); ctx.lineTo(236, 142); ctx.lineTo(236, 160); ctx.lineTo(bx + 9, 110); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + 9, 96); ctx.lineTo(244, 150); ctx.moveTo(bx + 9, 84); ctx.lineTo(bx - 9, 84); ctx.stroke();
  ctx.restore();
  texteAuHalo(ctx, "le réfrigérant", 166, 108, { taille: 11, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, vin ? "du vin" : "de l'eau salée", bx, 228, { taille: 11, teinte: ENCRE_DOUCE });
  // La goutte qui tombe, le verre qui se remplit.
  const recueilli = m.recueilli;
  if (m.bout !== "rien") { const t = ((etat.temps ?? 0) * 2) % 1; ctx.save(); ctx.fillStyle = vin && m.bout === "l'alcool" ? "#f3eccd" : "#a9d8ea"; ctx.beginPath(); ctx.arc(246, 154 + 30 * t, 3, 0, 2 * Math.PI); ctx.fill(); ctx.restore(); }
  becher(ctx, 226, 176, 40, 50, Math.min(1, recueilli / 40), vin ? (m.degre > 60 ? "#f3eccd" : "#d9c3b0") : "#a9d8ea");
  texteAuHalo(ctx, "le verre", 246, 240 - 4, { taille: 11, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, [[0, "éteinte"], [0.58, "78 °C"], [0.8, "100 °C"], [1, "à fond"]], o.accent);
  o.outils.jauge(ctx, m.jauge);
}
function dessinerLaSaturation(ctx, g, m, o) {
  const r = o.r, sucre = r.solute === 2, chaude = r.eau >= 60;
  becher(ctx, 110, 96, 100, 110, 0.82, chaude ? "rgba(169, 216, 234, 0.9)" : "rgba(169, 216, 234, 0.7)");
  if (chaude) { ctx.save(); ctx.strokeStyle = "#c9c4b8"; ctx.lineWidth = 2; for (const d of [-20, 0, 20]) { ctx.beginPath(); ctx.moveTo(160 + d, 90); ctx.quadraticCurveTo(166 + d, 78, 160 + d, 66); ctx.stroke(); } ctx.restore(); }
  // Le dépôt au fond : un tas d'autant plus haut qu'il en reste.
  if (m.depot > 0) {
    const h = Math.min(30, 3 + m.depot * 0.9);
    ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(116, 204); ctx.quadraticCurveTo(160, 204 - 2 * h, 204, 204); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 14; k++) { ctx.fillStyle = "#d9d5cb"; ctx.fillRect(124 + ((k * 37) % 72), 200 - ((k * 13) % Math.max(2, h)), 2.5, 2.5); }
    ctx.restore();
  }
  // La cuillère au-dessus.
  ctx.save(); ctx.strokeStyle = "#8d8d8d"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(36, 56); ctx.lineTo(102, 84); ctx.stroke();
  ctx.fillStyle = "#c9c4b8"; ctx.beginPath(); ctx.ellipse(112, 88, 12, 7, 0.4, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  texteAuHalo(ctx, "100 mL d'eau " + (chaude ? "bouillante" : "froide"), 160, 226, { taille: 11, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, [[0, "0 g"], [1 / 3, "20 g"], [2 / 3, "40 g"], [1, "60 g"]], o.accent);
  texteAuHalo(ctx, o.nom ?? (sucre ? "le sucre" : "le sel"), 40, 238, { taille: 11, alignement: "left" });
}
function dessinerLaConcentration(ctx, g, m, o) {
  const r = o.r, hauteur = 40 + 120 * Math.min(1, r.volume), alpha = Math.min(0.95, 0.08 + m.concentration / 350);
  becher(ctx, 120, 206 - hauteur - 8, 80, hauteur + 8, hauteur / (hauteur + 8), `rgba(196, 120, 40, ${alpha})`);
  texteAuHalo(ctx, nombre(r.volume, 2).replace(/0$/, "").replace(/,$/, "") + " L d'eau", 160, 226, { taille: 11, teinte: ENCRE_DOUCE });
  // Les morceaux de sucre posés à côté, un par 5 g.
  const n = Math.round(m.masse / 5);
  ctx.save(); for (let k = 0; k < n; k++) { const x = 22 + (k % 4) * 20, y = 190 - Math.floor(k / 4) * 16; ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillRect(x, y, 15, 12); ctx.strokeRect(x, y, 15, 12); } ctx.restore();
  if (n > 0) texteAuHalo(ctx, "un morceau : 5 g", 60, 210, { taille: 10, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, [[0, "0 g"], [0.25, "25 g"], [0.5, "50 g"], [0.75, "75 g"], [1, "100 g"]], o.accent);
}
function dessinerLaBalance(ctx, g, m, o) {
  const r = o.r, etat = o.etat;
  // La balance et son écran.
  ctx.save(); ctx.fillStyle = "#e9e4d8"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(70, 196, 180, 26, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.fillRect(130, 201, 60, 16); ctx.fillStyle = "#9be7a8"; ctx.font = "bold 12px ui-monospace, monospace"; ctx.textAlign = "center"; ctx.fillText(nombre(m.balance, 1) + " g", 160, 213); ctx.restore();
  // Le flacon, le vinaigre, la mousse ; le ballon qui gonfle, ou le gaz qui s'en va.
  const fx = 160, haut = 112;
  ctx.save(); ctx.fillStyle = "rgba(246, 240, 214, 0.9)"; ctx.fillRect(fx - 28, 160, 56, 34);
  if (m.gaz > 0.05 && m.gaz < 0.98 * m.verse * GAZ_PAR_GRAMME + 0.05) { ctx.fillStyle = "rgba(255, 255, 255, 0.9)"; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(fx - 22 + k * 6, 158 - ((k * 7) % 9), 4, 0, 2 * Math.PI); ctx.fill(); } }
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fx - 9, haut); ctx.lineTo(fx - 9, 140); ctx.lineTo(fx - 30, 156); ctx.lineTo(fx - 30, 194); ctx.lineTo(fx + 30, 194); ctx.lineTo(fx + 30, 156); ctx.lineTo(fx + 9, 140); ctx.lineTo(fx + 9, haut); ctx.stroke();
  if (r.ballon > 0) {
    const R = 10 + 22 * Math.sqrt(Math.min(1, (etat.gaz ?? 0) / (r.poudre * GAZ_PAR_GRAMME)));
    ctx.fillStyle = "rgba(209, 73, 91, 0.85)"; ctx.beginPath(); ctx.ellipse(fx, haut - R + 4, R * 0.9, R, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    texteAuHalo(ctx, "le ballon", fx + 44, haut - 20, { taille: 11, teinte: ENCRE_DOUCE, alignement: "left" });
  } else if ((etat.gaz ?? 0) - (etat.parti ?? 0) > 0.02 || m.gaz > 0.05) {
    ctx.strokeStyle = "#c9c4b8"; ctx.lineWidth = 2; for (const d of [-8, 0, 8]) { const t = ((etat.temps ?? 0) * 0.8 + d / 30) % 1; ctx.beginPath(); ctx.moveTo(fx + d, haut - 4 - 40 * t); ctx.quadraticCurveTo(fx + d + 6, haut - 14 - 40 * t, fx + d, haut - 24 - 40 * t); ctx.stroke(); }
    texteAuHalo(ctx, "le gaz s'en va", fx + 30, haut - 30, { taille: 11, teinte: ENCRE_DOUCE, alignement: "left" });
  }
  ctx.restore();
  texteAuHalo(ctx, "du vinaigre", fx - 40, 180, { taille: 11, teinte: ENCRE_DOUCE, alignement: "right" });
  glissiere(ctx, g, o.s, [[0, "0 g"], [0.5, nombre(r.poudre / 2, 1) + " g"], [1, nombre(r.poudre) + " g"]], o.accent);
  texteAuHalo(ctx, o.nom ?? "le bicarbonate", 40, 238, { taille: 11, alignement: "left" });
}
function dessinerLAir(ctx, g, m, o) {
  const r = o.r, x0 = 128, x1 = 192, haut = 70, bas = 214;
  // La cuve d'eau, le tube retourné, l'eau qui monte dedans.
  ctx.save(); ctx.fillStyle = "rgba(169, 216, 234, 0.7)"; ctx.fillRect(60, 190, 200, 34); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(60, 168); ctx.lineTo(60, 224); ctx.lineTo(260, 224); ctx.lineTo(260, 168); ctx.stroke();
  const niveau = 190 - (190 - haut) * (m.montee / 100);
  ctx.fillStyle = "rgba(169, 216, 234, 0.9)"; ctx.fillRect(x0 + 2, niveau, x1 - x0 - 4, bas - niveau);
  // Les molécules d'air au-dessus de l'eau : diazote en bleu, dioxygène en rouge, qui disparaît.
  const nO2 = Math.round(10 * m.oxygene / DIOXYGENE);
  const places = Array.from({ length: 50 }, (_, k) => ({ x: x0 + 8 + ((k * 37) % 48), y: haut + 8 + ((k * 53) % Math.max(10, niveau - haut - 14)) }));
  places.forEach((p, k) => { const o2 = k % 5 === 2 && Math.floor(k / 5) < nO2, argon = k === 49; if (k % 5 === 2 && !o2) return; ctx.fillStyle = argon ? "#9aa0a6" : o2 ? COULEURS.rouge : "#4a90d9"; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 2 * Math.PI); ctx.fill(); });
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, bas); ctx.lineTo(x0, haut + 10); ctx.quadraticCurveTo(x0, haut, (x0 + x1) / 2, haut); ctx.quadraticCurveTo(x1, haut, x1, haut + 10); ctx.lineTo(x1, bas); ctx.stroke();
  // La laine de fer, coincée en haut du tube, qui rouille.
  if (r.dedans > 0) { const rouille = m.montee / DIOXYGENE; ctx.strokeStyle = `rgb(${Math.round(120 + 70 * rouille)}, ${Math.round(120 - 40 * rouille)}, ${Math.round(125 - 85 * rouille)})`; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(160, haut + 14, 22 - k * 2, 6 + (k % 3), k * 0.5, 0, 2 * Math.PI); ctx.stroke(); } }
  // Le cinquième, marqué sur le tube.
  const cinquieme = 190 - (190 - haut) * 0.21; ctx.strokeStyle = COULEURS.rouge; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1 + 4, cinquieme); ctx.lineTo(x1 + 24, cinquieme); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  texteAuHalo(ctx, "un cinquième", x1 + 28, cinquieme + 4, { taille: 11, teinte: COULEURS.rouge, alignement: "left" });
  texteAuHalo(ctx, "diazote", 40, 110, { taille: 11, teinte: "#4a90d9", alignement: "left" }); texteAuHalo(ctx, "dioxygène", 40, 126, { taille: 11, teinte: COULEURS.rouge, alignement: "left" }); texteAuHalo(ctx, "argon", 40, 142, { taille: 11, teinte: "#7b8087", alignement: "left" });
  glissiere(ctx, g, o.s, [[0, "0"], [3 / 7, "3 j"], [1, "7 jours"]], o.accent);
}
function dessinerLaPlaque(ctx, g, m, o) {
  const r = o.r;
  // Le tiroir (ou le soleil), la plaque enveloppée de papier noir, le sel et la croix de cuivre posés dessus.
  if (r.lumiere > 0) { ctx.save(); ctx.fillStyle = COULEURS.jaune; ctx.beginPath(); ctx.arc(46, 80, 18, 0, 2 * Math.PI); ctx.fill(); ctx.restore(); }
  else { ctx.save(); ctx.fillStyle = "#3b3530"; ctx.fillRect(20, 96, 120, 100); ctx.fillStyle = "#5a514a"; ctx.fillRect(20, 96, 120, 10); ctx.restore(); texteAuHalo(ctx, "le tiroir", 80, 214, { taille: 11, teinte: ENCRE_DOUCE }); }
  ctx.save(); ctx.fillStyle = "#1f2430"; ctx.fillRect(36, 120, 88, 62);
  ctx.fillStyle = r.sel > 0 ? "#e8d85a" : "#ffffff"; ctx.beginPath(); ctx.ellipse(80, 150, 28, 16, 0, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = "#c8793a"; ctx.fillRect(74, 136, 12, 28); ctx.fillRect(66, 144, 28, 12);
  ctx.restore();
  // La plaque développée, à droite : noircie partout sauf sous la croix.
  const n = m.noirci / 100;
  ctx.save(); ctx.fillStyle = "#f2efe8"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillRect(176, 100, 110, 90); ctx.strokeRect(176, 100, 110, 90);
  if (n > 0) {
    const tache = ctx.createRadialGradient(231, 145, 4, 231, 145, 44); tache.addColorStop(0, `rgba(20, 20, 24, ${0.95 * n})`); tache.addColorStop(1, `rgba(20, 20, 24, ${0.15 * n})`);
    ctx.fillStyle = tache; ctx.beginPath(); ctx.ellipse(231, 145, 44, 30, 0, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = `rgba(242, 239, 232, ${Math.min(1, 1.2 * n)})`; ctx.fillRect(225, 128, 12, 34); ctx.fillRect(214, 139, 34, 12);
  }
  ctx.restore();
  texteAuHalo(ctx, "la plaque, développée", 231, 208, { taille: 11, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, [[0, "0"], [1 / 3, "2 j"], [2 / 3, "4 j"], [1, "6 jours"]], o.accent);
}
function dessinerLEtoile(ctx, g, m, o) {
  const r = o.r, cx = 112, cy = 140;
  ctx.save(); ctx.fillStyle = "#14182a"; ctx.fillRect(0, 70, o.LARGEUR, 160); ctx.restore();
  // Les couches de l'étoile, comme un oignon : chaque palier atteint ajoute la sienne au cœur.
  const geante = r.etoile >= 8, Rmax = geante ? 70 : 46;
  ctx.save();
  ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.arc(cx, cy, Rmax, 0, 2 * Math.PI); ctx.fill();
  PALIERS.slice(0, m.paliers).forEach((p, k) => { ctx.fillStyle = p.teinte; ctx.beginPath(); ctx.arc(cx, cy, Rmax * (1 - (k + 1) / (PALIERS.length + 1)), 0, 2 * Math.PI); ctx.fill(); });
  if (m.explose) { ctx.strokeStyle = "rgba(255, 240, 200, 0.9)"; ctx.lineWidth = 2; for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; ctx.beginPath(); ctx.moveTo(cx + (Rmax + 4) * Math.cos(a), cy + (Rmax + 4) * Math.sin(a)); ctx.lineTo(cx + (Rmax + 24) * Math.cos(a), cy + (Rmax + 24) * Math.sin(a)); ctx.stroke(); } }
  ctx.restore();
  // La légende des couches.
  const noms = ["hydrogène", "hélium", "carbone, oxygène", "néon, magnésium", "silicium, soufre", "fer"];
  const teintes = ["#ffe08a", ...PALIERS.map((p) => p.teinte)];
  noms.slice(0, m.paliers + 1).forEach((nom, k) => { ctx.save(); ctx.fillStyle = teintes[k]; ctx.fillRect(198, 86 + k * 20, 12, 12); ctx.restore(); texteAuHalo(ctx, nom, 214, 96 + k * 20, { taille: 10, teinte: "#e8ecf8", halo: "#14182a", alignement: "left" }); });
  texteAuHalo(ctx, geante ? "une géante" : "le Soleil", cx, 222, { taille: 11, teinte: "#e8ecf8", halo: "#14182a" });
  glissiere(ctx, g, o.s, [[0, "10 M"], [sDeLaTemperature(100), "100 M"], [sDeLaTemperature(1000), "1 Md"], [1, "3 Md °C"]], o.accent, plafondDeLEtoile(r.etoile));
}
// Le palier : la plaque, le bécher et ce qu'il contient (des glaçons qui fondent, ou de l'eau qui
// bout), un thermomètre ; à droite, la température en fonction de l'énergie, tracée jusqu'ici.
function dessinerLePalier(ctx, g, m, o) {
  const r = o.r, c = CHANGEMENTS[r.changement] ?? CHANGEMENTS[1], reste = Math.max(0, r.grammes - m.change);
  const bx = 34, haut = 100, larg = 96, haute = 100;
  // La plaque chauffante, rouge dès qu'on fournit de l'énergie.
  ctx.save(); ctx.fillStyle = m.energie > 0 ? "#e8704f" : "#c9c3b5"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.fillRect(bx - 8, haut + haute + 2, larg + 16, 12); ctx.strokeRect(bx - 8, haut + haute + 2, larg + 16, 12); ctx.restore();
  if (r.changement === 2) {
    // L'eau qui bout : son niveau baisse avec ce qui s'en va ; des bulles, et la vapeur au-dessus.
    becher(ctx, bx, haut, larg, haute, 0.7 * reste / r.grammes, COULEURS.eau);
    ctx.save(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
    if (reste > 0 && m.energie > 0) for (const [dx, dy] of [[20, 14], [44, 26], [70, 10], [58, 40]]) { const y = haut + haute - dy; if (y > haut + haute * (1 - 0.7 * reste / r.grammes) + 4) { ctx.beginPath(); ctx.arc(bx + dx, y, 3, 0, 2 * Math.PI); ctx.stroke(); } }
    ctx.restore();
    if (m.energie > 0) { ctx.save(); ctx.strokeStyle = "#b9c4cc"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (const dx of [28, 50, 72]) { ctx.beginPath(); ctx.moveTo(bx + dx, haut - 4); ctx.bezierCurveTo(bx + dx - 8, haut - 14, bx + dx + 8, haut - 22, bx + dx, haut - 32); ctx.stroke(); }
      ctx.restore(); }
  } else {
    // Les glaçons : un cube (20 g) ou deux (40 g), qui rapetissent ; l'eau de fonte monte dessous.
    becher(ctx, bx, haut, larg, haute, Math.min(0.6, 0.08 + 0.4 * m.change / 40), COULEURS.eau);
    const n = r.grammes >= 40 ? 2 : 1, cote = 30 * Math.cbrt(reste / r.grammes);
    ctx.save(); ctx.fillStyle = "#e6f3fb"; ctx.strokeStyle = "#7fb2d6"; ctx.lineWidth = 2;
    for (let k = 0; k < n; k++) { if (cote < 1) break; const cx = bx + larg / 2 + (n === 2 ? (k ? 20 : -20) : 0); ctx.fillRect(cx - cote / 2, haut + haute - 12 - cote, cote, cote); ctx.strokeRect(cx - cote / 2, haut + haute - 12 - cote, cote, cote); }
    ctx.restore();
  }
  // Le thermomètre, plongé à droite du bécher.
  const tx = bx + larg - 12, niveau = Math.max(0, Math.min(1, (m.temperature + 10) / 120));
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(tx - 4, haut - 20, 8, haute + 8, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COULEURS.rouge; ctx.fillRect(tx - 2, haut + haute - 12 - niveau * (haute - 6), 4, niveau * (haute - 6));
  ctx.beginPath(); ctx.arc(tx, haut + haute - 8, 5, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  // Le graphique : la température (axe de −10 à 110 °C) en fonction de l'énergie.
  const gx0 = 178, gx1 = 296, gy0 = 214, gy1 = 104;
  const X = (e) => gx0 + (e / c.max) * (gx1 - gx0), Y = (T) => gy0 - ((T + 10) / 120) * (gy0 - gy1);
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(gx0, gy1 - 6); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1 + 4, gy0); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "right";
  for (const T of [0, 100]) { ctx.fillText(T + " °C", gx0 - 3, Y(T) + 3); ctx.strokeStyle = "#e6e1d6"; ctx.beginPath(); ctx.moveTo(gx0 + 1, Y(T)); ctx.lineTo(gx1, Y(T)); ctx.stroke(); }
  ctx.textAlign = "right"; ctx.fillText("énergie", gx1 + 4, gy0 + 12);
  // La courbe, en clair jusqu'au bout, en couleur jusqu'à l'énergie fournie.
  for (const [jusqua, teinte, epais] of [[c.max, "#d9d5cb", 2], [m.energie, o.accent, 3]]) {
    ctx.strokeStyle = teinte; ctx.lineWidth = epais; ctx.beginPath();
    for (let k = 0; k <= 100; k++) { const e = (k / 100) * jusqua, T = etatDuPalier(e, r.grammes, r.changement).temperature; if (k === 0) ctx.moveTo(X(e), Y(T)); else ctx.lineTo(X(e), Y(T)); }
    ctx.stroke();
  }
  ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(X(m.energie), Y(m.temperature), 4, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  const fin = c.max >= 50000 ? ["0 J", "25 000 J", "50 000 J"] : ["0 J", "5 000 J", "10 000 J"];
  glissiere(ctx, g, o.s, [[0, fin[0]], [0.5, fin[1]], [1, fin[2]]], o.accent);
  texteAuHalo(ctx, o.nom ?? "l'énergie", 40, 236, { taille: 11, alignement: "left" });
}
// La réaction en chaîne : en haut, une fission (un neutron, l'uranium, deux morceaux et deux
// neutrons) ; en bas, une barre par génération, à l'échelle de la plus haute déjà atteinte.
function noyau(ctx, x, y, rayon, teinte, texte) {
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, rayon, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
  if (texte) texteAuHalo(ctx, texte, x, y + 4, { taille: 10, gras: true, halo: teinte });
}
function dessinerLaFission(ctx, g, m, o) {
  const r = o.r;
  noyau(ctx, 16, 92, 4, "#9aa3ad"); noyau(ctx, 52, 92, 16, "#e6c25c", "U");
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(22, 92); ctx.lineTo(33, 92); ctx.moveTo(74, 92); ctx.lineTo(92, 92); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.beginPath(); ctx.moveTo(98, 92); ctx.lineTo(90, 88); ctx.lineTo(90, 96); ctx.closePath(); ctx.fill(); ctx.restore();
  noyau(ctx, 116, 82, 12, "#7fb2d6", "Xe"); noyau(ctx, 140, 102, 11, "#9bcf9a", "Sr");
  noyau(ctx, 160, 78, 4, "#9aa3ad"); noyau(ctx, 166, 96, 4, "#9aa3ad");
  // Les barres des générations.
  const G = r.generations, x0 = 34, x1 = 290, bas = 208, haut = 134, larg = (x1 - x0) / (G + 1);
  let plusHaute = 0;
  for (let k = 0; k <= m.generation; k++) plusHaute = Math.max(plusHaute, fissionsDeLaGeneration(k, r.relance, r.depart));
  for (let k = 0; k <= G; k++) {
    const x = x0 + k * larg + 3, w = larg - 6;
    ctx.save(); ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 1; ctx.strokeRect(x, haut, w, bas - haut);
    if (k <= m.generation) { const h = (bas - haut) * fissionsDeLaGeneration(k, r.relance, r.depart) / plusHaute; ctx.fillStyle = k === m.generation ? o.accent : "#c9c3b5"; ctx.fillRect(x, bas - h, w, h); }
    ctx.restore();
    texteAuHalo(ctx, String(k), x + w / 2, bas + 12, { taille: 10, teinte: ENCRE_DOUCE });
  }
  texteAuHalo(ctx, "fissions, génération par génération", x0, haut - 8, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  glissiere(ctx, g, o.s, [[0, "0"], [0.5, String(G / 2)], [1, String(G)]], o.accent);
  texteAuHalo(ctx, o.nom ?? "les générations", 40, 238, { taille: 11, alignement: "left" });
}
// La fusion : le cœur de l'étoile, d'autant plus clair qu'il fait chaud ; deux noyaux + qui foncent
// l'un vers l'autre. Ils rebroussent chemin à la distance d'approche, ou se collent dans un éclair.
function dessinerLaFusion(ctx, g, m, o) {
  const r = o.r, cy = 150, cx = 160, phase = o.etat.phase ?? 0;
  const chaleur = Math.min(1, m.temperature / r.max);
  ctx.save(); ctx.fillStyle = `rgb(${Math.round(40 + 190 * chaleur)}, ${Math.round(30 + 90 * chaleur)}, ${Math.round(40 + 20 * chaleur)})`; ctx.fillRect(0, 74, o.LARGEUR, 150); ctx.restore();
  // L'aller (phase 0 à 0,5) et le retour (0,5 à 1) : de 130 pixels du centre jusqu'à l'approche.
  const proche = m.fusion ? 0 : approcheDesNoyaux(m.temperature, r.seuil) / 2, aller = phase < 0.5 ? phase * 2 : 2 - phase * 2;
  const d = 130 - (130 - proche) * Math.sin((aller * Math.PI) / 2);
  const decale = r.serre > 0 ? 0 : 34;     // sous une pression faible, ils passent l'un au-dessus de l'autre
  const colles = m.fusion && aller > 0.97;
  if (colles) {
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 60); halo.addColorStop(0, "rgba(255, 250, 210, 1)"); halo.addColorStop(1, "rgba(255, 250, 210, 0)");
    ctx.save(); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 60, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    noyau(ctx, cx, cy, 16, COULEURS.rouge, "+ +");
  } else {
    noyau(ctx, cx - d, cy - decale, 12, COULEURS.rouge, "+");
    noyau(ctx, cx + d, cy + decale, 12, COULEURS.rouge, "+");
  }
  texteAuHalo(ctx, m.fusion ? "l'éclair : ils se collent" : "deux noyaux d'hydrogène, chargés +", cx, 212, { taille: 11, teinte: "#fff4dc", halo: "#3a2a20" });
  glissiere(ctx, g, o.s, [[0, "1 M"], [(r.seuil - 1) / (r.max - 1), r.seuil + " M"], [1, r.max + " M °C"]], o.accent);
  texteAuHalo(ctx, o.nom ?? "la chaleur", 40, 238, { taille: 11, alignement: "left" });
}
function dessiner(ctx, g, m, o) {
  ({ fission: dessinerLaFission, fusion: dessinerLaFusion, palier: dessinerLePalier, distillation: dessinerLaDistillation, saturation: dessinerLaSaturation, concentration: dessinerLaConcentration, masse: dessinerLaBalance, air: dessinerLAir, plaque: dessinerLaPlaque, etoile: dessinerLEtoile })[o.mode](ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const MATIERE = {
  monde: "matiere", nom: "le monde de la matière",
  refaire: ["melange"],          // changer ce qu'il y a dans le ballon remet tout à neuf
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, avancer, dessiner, etatDeDepart,
};

// 19 décembre 2026, la première, P5 : le travail qui chauffe l'eau (chaud9), dans travail-et-capteur.js.
brancherLesModes(MATIERE, PAQUET_DE_LA_MATIERE);
