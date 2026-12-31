/*
  LES JEUX DU MOUVEMENT ET DU COURANT (terminale, physique) : la bille dans le train, le virage, le
  triphasé, l'aimant devant la bobine, le moteur asynchrone, le moteur à quatre temps.
  Le moule d'un jeu est dit dans outils.js.
*/
import { basculer } from "./outils.js";

const RAD = Math.PI / 180;

// ---- Une bille lâchée dans un train, vue du quai ou vue du train : 73 points font 1 mètre ------------
/** De combien le wagon a avancé au temps t (en points) : 2 m/s, et s'il freine, 4 m/s² de moins. */
export const avanceDuWagon = (t, freine) => 73 * (2 * t - (freine ? 2 * t * t : 0));
const train = {
  titre: "Une bille qui tombe dans un train.",
  choix: ["quai", "train", "regulier", "freine"],
  depart: () => ({ vue: "quai", allure: "regulier" }),
  faire: (etat, q) => (q === "quai" || q === "train" ? { ...etat, vue: q } : q === "regulier" || q === "freine" ? { ...etat, allure: q } : etat),
  voir({ vue, allure }) {
    const quai = vue === "quai", freine = allure === "freine", G = quai ? 50 : 85;
    return {
      phrase: quai ? (freine ? "Vue du quai, la bille garde sa vitesse. C'est le wagon qui ralentit sous elle." : "Vue du quai, la bille avance avec le train en tombant : elle suit une courbe.") : freine ? "Vue du train, la bille part vers l'avant, et pourtant rien ne la pousse : ce référentiel n'est pas galiléen." : "Vue du train, elle tombe tout droit, comme si le train était arrêté.",
      presses: { quai, train: !quai, regulier: !freine, freine },
      poses: [
        ["[data-depart]", { attr: { transform: "translate(" + G + " 0)" }, style: { display: quai ? "" : "none" } }],
        ["[data-wagon]", { attr: { transform: "translate(" + (G + (quai ? avanceDuWagon(0.5, freine) : 0)).toFixed(1) + " 0)" } }],
        ["[data-bille]", (d) => { const t = Number(d.bille) / 10; return { attr: { cx: (G + 75 + (quai ? 146 * t : 146 * t - avanceDuWagon(t, freine))).toFixed(1) } }; }],
      ],
    };
  },
};

// ---- Le virage : l'accélération qu'il demande, et ce que les pneus peuvent donner --------------------
export const RAYON_DU_VIRAGE = 60;
/** L'accélération qu'il faut pour tourner (m/s²) à v km/h, et celle que les pneus peuvent donner. */
export const ilFaut = (v) => (v / 3.6) ** 2 / RAYON_DU_VIRAGE;
export const lesPneusDonnent = (sol) => (sol === "sec" ? 0.8 : 0.4) * 9.81;
const virage = {
  titre: "Une voiture dans un virage de 60 mètres de rayon.",
  choix: ["50", "70", "90", "sec", "mouille"],
  depart: () => ({ v: 50, sol: "sec" }),
  faire: (etat, q) => (q === "sec" || q === "mouille" ? { ...etat, sol: q } : ["50", "70", "90"].includes(q) ? { ...etat, v: Number(q) } : etat),
  voir({ v, sol }) {
    const nombre = (x) => x.toFixed(1).replace(".", ","), faut = ilFaut(v), peut = lesPneusDonnent(sol), tient = faut <= peut, route = sol === "sec" ? "sèche" : "mouillée";
    return {
      phrase: "À " + v + " km/h, route " + route + (tient ? " : les pneus tiennent." : " : l'adhérence ne suffit pas, la voiture part tout droit."),
      presses: { 50: v === 50, 70: v === 70, 90: v === 90, sec: sol === "sec", mouille: sol === "mouille" },
      poses: [
        ["[data-faut]", { attr: { width: (faut * 11).toFixed(1) }, style: { fill: tient ? "#0b6e4f" : "#c62828" } }],
        ["[data-peut]", { attr: { width: (peut * 11).toFixed(1) } }],
        ["[data-dit-faut]", { texte: "il faut " + nombre(faut) + " m/s²" }],
        ["[data-dit-peut]", { texte: "les pneus : " + nombre(peut) }],
        ["[data-trace]", { attr: { d: tient ? "M30 150V130A85 85 0 0 1 115 45H146" : "M30 150V130Q30 84 52 50L74 16" }, style: { stroke: tient ? "#0b6e4f" : "#c62828" } }],
        ["[data-auto]", { attr: { transform: tient ? "translate(115 45) rotate(90)" : "translate(66 28) rotate(33)" } }],
      ],
    };
  },
};

// ---- Le triphasé : trois flèches décalées d'un tiers de tour, et leurs trois tensions ----------------
/** Les trois tensions à l'angle a (degrés), en volts, arrondies : leur somme est mise à zéro. */
export function tensions(a) {
  const t = [0, 1, 2].map((i) => Math.round(325 * Math.sin((a - 120 * i) * RAD)));
  t[2] = -t[0] - t[1];
  return t;
}
const triphase = {
  titre: "Trois tensions décalées d'un tiers de tour.",
  choix: ["marche", "cran"],
  saut: 1,
  depart: () => ({ a: 40, enMarche: false }),
  faire: (etat, q) => (q === "marche" ? basculer(etat) : q === "cran" ? { ...etat, a: (etat.a + 30) % 360 } : etat),
  avancer: (etat, s) => ({ ...etat, a: (etat.a + 60 * s) % 360 }),
  voir({ a, enMarche }) {
    const bout = (i) => { const u = (a - 120 * i) * RAD; return [(62 + 46 * Math.cos(u)).toFixed(1), (76 - 46 * Math.sin(u)).toFixed(1)]; };
    const t = tensions(a), temps = (126 + (a % 360) / 2).toFixed(1);
    return {
      phrase: "La hauteur de chaque flèche donne une tension. À tout instant, les trois se compensent.",
      presses: {},
      poses: [
        ["[data-bras]", (d) => { const [x, y] = bout(Number(d.bras)); return { attr: { d: "M62 76L" + x + " " + y } }; }],
        ["[data-bout]", (d) => { const [x, y] = bout(Number(d.bout)); return { attr: { cx: x, cy: y } }; }],
        ["[data-sur]", (d) => ({ attr: { cx: temps, cy: bout(Number(d.sur))[1] } })],
        ["[data-temps]", { attr: { d: "M" + temps + " 22V130" } }],
        ["[data-somme]", { texte: t.map((s, i) => (i ? (s < 0 ? " − " : " + ") + Math.abs(s) : String(s).replace("-", "− "))).join("") + " = 0" }],
        ["[data-mot]", { texte: enMarche ? "arrêter" : "faire tourner" }],
      ],
    };
  },
};

// ---- Le moteur asynchrone : le champ tourne, le rotor le suit avec du retard --------------------------
// Le glissement, en pour cent, et le mot de la charge.
export const CHARGES = [[0, "à vide"], [4, "charge normale"], [10, "forte charge"]];
const champTournant = {
  titre: "Un moteur asynchrone à faire tourner.",
  choix: ["marche", "charge"],
  saut: 1,
  depart: () => ({ champ: 0, rotor: 0, k: 1, enMarche: false }),
  faire: (etat, q) => (q === "marche" ? basculer(etat) : q === "charge" ? { ...etat, k: (etat.k + 1) % 3 } : etat),
  avancer: (etat, s) => ({ ...etat, champ: (etat.champ + 150 * s) % 360, rotor: (etat.rotor + 150 * s * (1 - CHARGES[etat.k][0] / 100)) % 360 }),
  voir({ champ, rotor, k, enMarche }) {
    const g = CHARGES[k][0];
    return {
      phrase: g ? "Regarde le trait rouge du rotor : il perd du terrain à chaque tour. C'est ce retard qui crée le courant, donc la force." : "Sans charge, le rotor tourne presque aussi vite que le champ : presque plus de courant induit, et presque plus de force.",
      presses: {},
      poses: [
        ["[data-champ]", { attr: { transform: "rotate(" + champ.toFixed(1) + " 80 80)" } }],
        ["[data-cage]", { attr: { transform: "rotate(" + rotor.toFixed(1) + " 80 80)" } }],
        ["[data-bobine]", (d) => ({ style: { "fill-opacity": (0.15 + 0.85 * Math.abs(Math.cos((champ - 60 * Number(d.bobine)) * RAD))).toFixed(2) } })],
        ["[data-rotor-dit]", { texte: g ? "rotor : 1 " + (500 - 15 * g) : "rotor : 1 500" }],
        ["[data-gliss]", { texte: "retard : " + (g || "presque 0") + " %" }],
        ["[data-charge]", { texte: CHARGES[k][1] }],
        ["[data-mot]", { texte: enMarche ? "arrêter" : "faire tourner" }],
      ],
    };
  },
};

// ---- La loi de Lenz : un aimant devant une bobine -----------------------------------------------------
/** Le pôle que la bobine présente à l'aimant : elle s'oppose à ce qui change. */
export const faceDeLaBobine = (nord, approche) => (nord === approche ? "N" : "S");
const aimant = {
  titre: "Un aimant devant une bobine.",
  choix: ["approche", "eloigne", "retourner"],
  depart: () => ({ nord: true, geste: "approche" }),
  faire: (etat, q) => (q === "retourner" ? { ...etat, nord: !etat.nord } : q === "approche" || q === "eloigne" ? { ...etat, geste: q } : etat),
  voir({ nord, geste }) {
    const approche = geste === "approche", faceNord = faceDeLaBobine(nord, approche) === "N", pole = nord ? "nord" : "sud";
    return {
      phrase: approche ? "Le pôle " + pole + " approche : la bobine lui présente un pôle " + pole + ", qui le repousse." : "Le pôle " + pole + " s'éloigne : la bobine lui présente un pôle " + (nord ? "sud" : "nord") + ", qui le retient.",
      presses: { approche, eloigne: !approche },
      poses: [
        ["[data-aimant]", { attr: { transform: "translate(" + (approche ? 0 : -14) + " 0)" } }],
        ["[data-pole-g]", { texte: nord ? "S" : "N" }],
        ["[data-pole-d]", { texte: nord ? "N" : "S" }],
        ["[data-moitie-g]", { style: { fill: nord ? "#1d5fbf" : "#c62828" } }],
        ["[data-moitie-d]", { style: { fill: nord ? "#c62828" : "#1d5fbf" } }],
        ["[data-va]", { attr: { transform: approche ? null : "rotate(180 64 34)" } }],
        ["[data-force]", { attr: { transform: approche ? null : "rotate(180 64 122)" } }],
        ["[data-courant]", { attr: { transform: faceNord ? null : "translate(504 0) scale(-1 1)" } }],
        ["[data-face]", { texte: faceNord ? "N" : "S", style: { fill: faceNord ? "#c62828" : "#1d5fbf" } }],
      ],
    };
  },
};

// ---- Le moteur à quatre temps : piston, bielle, soupapes ----------------------------------------------
const DIT_DU_TEMPS = ["L'entrée est ouverte. Le piston descend et aspire l'air et l'essence.", "Tout est fermé. Le piston remonte et serre le mélange.", "L'étincelle a mis le feu. Le gaz brûlant pousse le piston : c'est le seul temps moteur.", "La sortie est ouverte. Le piston remonte et chasse les gaz brûlés."];
/** Le temps du moteur (0 à 3) à l'angle a du vilebrequin, en degrés : un temps par demi-tour. */
export const tempsDuMoteur = (a) => Math.floor(a / 180) % 4;
/** La hauteur du piston à l'angle a : une bielle de 46 sur une manivelle de 17. */
export function piston(a) {
  const u = a * RAD, x = 75 + 17 * Math.sin(u), y = 128 - 17 * Math.cos(u);
  return { x, y, p: y - Math.sqrt(46 * 46 - (x - 75) * (x - 75)) };
}
const quatreTemps = {
  titre: "Un moteur à quatre temps à faire tourner.",
  choix: ["marche", "temps"],
  saut: 1,
  depart: () => ({ a: 60, enMarche: false }),
  faire: (etat, q) => (q === "marche" ? basculer(etat) : q === "temps" ? { ...etat, a: ((tempsDuMoteur(etat.a) + 1) % 4) * 180 + 60 } : etat),
  avancer: (etat, s) => ({ ...etat, a: (etat.a + 130 * s) % 720 }),
  voir({ a, enMarche }) {
    const t = tempsDuMoteur(a), { x, y, p } = piston(a), part = (a % 180) / 180;
    return {
      phrase: DIT_DU_TEMPS[t],
      presses: {},
      poses: [
        ["[data-piston]", { attr: { transform: "translate(0 " + p.toFixed(1) + ")" } }],
        ["[data-bielle]", { attr: { d: "M75 " + p.toFixed(1) + "L" + x.toFixed(1) + " " + y.toFixed(1) } }],
        ["[data-manet]", { attr: { cx: x.toFixed(1), cy: y.toFixed(1) } }],
        ["[data-gaz]", { attr: { height: Math.max(0, p - 10 - 44).toFixed(1) }, style: { fill: ["#a9c5ee", "#5f8fd6", part < 0.4 ? "#f2902e" : "#efb06a", "#b9b0a0"][t] } }],
        ["[data-adm]", { attr: { transform: t === 0 ? "translate(0 7)" : null } }],
        ["[data-ech]", { attr: { transform: t === 3 ? "translate(0 7)" : null } }],
        ["[data-feu]", { style: { display: t === 2 && part < 0.4 ? "" : "none" } }],
        ...[0, 1, 2, 3].map((n) => ['[data-temps="' + n + '"] > :first-child', { style: { fill: n === t ? (t === 2 ? "#f29a8e" : "#f2b705") : "#fffaf0" } }]),
        ["[data-tour]", { texte: t < 2 ? "tour 1 sur 2" : "tour 2 sur 2" }],
        ["[data-mot]", { texte: enMarche ? "arrêter" : "faire tourner" }],
      ],
    };
  },
};

export const JEUX = { train, virage, triphase, "champ-tournant": champTournant, aimant, "quatre-temps": quatreTemps };
