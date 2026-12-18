/*
  LES MODES DE LA CHIMIE DE PREMIÈRE : MESURER ET TRANSFORMER (18 décembre 2026, tranche P4b)
  ===========================================================================================
  PROCHAINE-TRANCHE.md du 18/12 à 14 h 15. Pas de monde neuf : six modes de plus dans le monde de la mole
  (mole.js, qui les branche), comme molecules.js dans le monde de l'atome. Le premier corps est toujours le
  CURSEUR, traîné sur la glissière du bas ; le compteur écrit les mesures en haut à droite.

    avancement (douzaine7) : 2 H₂ + O₂ donne 2 H₂O, un mélange de départ (3 H₂ et 1 O₂, 2 et 2, ou 4 et 2) ;
                             le curseur fait avancer x, de 0 à 2 mol par 0,1 mol. Le tableau d'avancement :
                             le départ, l'état en cours écrit avec x, et les quantités du moment. Au-delà de
                             x max, une quantité serait négative : le tableau le dit, en rouge.
    volume     (douzaine10): un ballon de gaz (H₂, O₂ ou CO₂), de 0 à 48 L par litre, à 20 °C, 0 °C ou
                             100 °C, sous la pression de l'air. n = V ÷ Vm : le même volume, la même quantité
                             de matière, quel que soit le gaz ; mais pas la même masse (m = n × M).
    titrage    (douzaine8) : la BURETTE. 10 mL d'acide chlorhydrique de concentration inconnue (bécher A, B
                             ou C), du bleu de bromothymol, et la soude à 0,10 mol/L versée de 0 à 20 mL par
                             0,5 mL. Jaune tant que l'acide domine, vert à l'équivalence, bleu au-delà. Deux
                             barres : l'acide qui reste, la soude en trop (en millimoles).
    couple     (chou8)     : la même burette verse de la soude, dose par dose, dans un acide faible (l'acide
                             éthanoïque, ou l'ion ammonium). Chaque dose arrache un proton H⁺ : l'acide AH
                             devient sa base conjuguée A⁻. Dix particules, comptées.
    demi       (rouille7)  : deux demi-équations (Zn et Cu²⁺, Cu et Ag⁺, Al et Cu²⁺). Le curseur essaie les
                             multiplicateurs de chacune (1 à 3, neuf essais) ; les électrons cédés et captés
                             sont dessinés en points ; quand ils sont autant, ils s'annulent, et l'équation
                             complète s'écrit.
    carburant  (vite7)     : les BARRES D'ÉNERGIE. Trois carburants (essence, bois, hydrogène), leur énergie par
                             kilogramme (ou par litre), et l'énergie d'une quantité de 0 à 10 kg (ou L) par
                             demi-unité : E = m × Pc.

  LES VALEURS, arrondies comme au lycée :
    - le volume molaire : 22,4 L/mol à 0 °C, 24,0 à 20 °C, 30,6 à 100 °C (Vm = 22,4 × T ÷ 273, T en kelvins,
      sous la pression atmosphérique normale) ; les masses molaires H₂ 2, O₂ 32, CO₂ 44 g/mol ;
    - le titrage : un acide fort et une base forte, n(acide) = C_A × V_A ; le bleu de bromothymol est jaune
      sous pH 6, vert vers 7, bleu au-dessus de 7,6 : à l'équivalence d'un tel titrage, pH 7, il est vert ;
    - les pouvoirs calorifiques : essence 45 MJ/kg, bois sec 15 MJ/kg, dihydrogène 120 MJ/kg ; par litre :
      essence 34 MJ (0,75 kg/L), bois 8 MJ (environ 0,55 kg/L), dihydrogène comprimé à 700 bar 5 MJ (40 g/L).
  Les fonctions de calcul sont pures, essayées par transformations.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo } from "./commun.js";
import { glissiere } from "./son.js";

export const MODES_DES_TRANSFORMATIONS = ["avancement", "volume", "titrage", "couple", "demi", "carburant"];
export const REGLAGES_DES_TRANSFORMATIONS = {
  avancement: ["reactifs"], volume: ["gaz", "temperature"], titrage: ["solution"], couple: ["acide"], demi: ["echange"], carburant: ["carburant", "par"],
};
export const DEFAUTS_DES_TRANSFORMATIONS = {
  avancement: { reactifs: 1 },            // 1 : 3 mol de H₂ et 1 mol de O₂
  volume: { gaz: 1, temperature: 20 },   // 1 le dihydrogène ; 20 °C
  titrage: { solution: 1 },              // le bécher A
  couple: { acide: 1 },                  // 1 l'acide éthanoïque
  demi: { echange: 1 },                  // 1 le zinc et l'ion cuivre
  carburant: { carburant: 1, par: 1 },   // 1 l'essence ; 1 par kilogramme
};
export const BORNES_DES_TRANSFORMATIONS = { reactifs: [1, 3], gaz: [1, 3], temperature: [0, 100], solution: [1, 3], acide: [1, 2], echange: [1, 3], carburant: [1, 3], par: [1, 2] };
export const VALEURS_DES_TRANSFORMATIONS = {
  reactifs: [{ nom: "3 H₂ et 1 O₂", valeur: 1 }, { nom: "2 H₂ et 2 O₂", valeur: 2 }, { nom: "4 H₂ et 2 O₂", valeur: 3 }],
  gaz: [{ nom: "H₂", valeur: 1 }, { nom: "O₂", valeur: 2 }, { nom: "CO₂", valeur: 3 }],
  temperature: [{ nom: "20 °C", valeur: 20 }, { nom: "0 °C", valeur: 0 }, { nom: "100 °C", valeur: 100 }],
  solution: [{ nom: "le bécher A", valeur: 1 }, { nom: "le bécher B", valeur: 2 }, { nom: "le bécher C", valeur: 3 }],
  acide: [{ nom: "le vinaigre", valeur: 1 }, { nom: "l'ion ammonium", valeur: 2 }],
  echange: [{ nom: "Zn et Cu²⁺", valeur: 1 }, { nom: "Cu et Ag⁺", valeur: 2 }, { nom: "Al et Cu²⁺", valeur: 3 }],
  carburant: [{ nom: "l'essence", valeur: 1 }, { nom: "le bois", valeur: 2 }, { nom: "l'hydrogène", valeur: 3 }],
  par: [{ nom: "par kilogramme", valeur: 1 }, { nom: "par litre", valeur: 2 }],
};
export const MESURABLES_DES_TRANSFORMATIONS = {
  avancement: ["avancement", "atteint", "impossible", "dihydrogene", "dioxygene", "eau"],
  volume: ["volume", "moles", "masse"],
  titrage: ["verse", "equivalence", "depasse"],
  couple: ["doses", "acide", "base", "moitie"],
  demi: ["equilibre", "cedes", "captes"],
  carburant: ["quantite", "energie"],
};

// Les crans du curseur, mode par mode.
const CRANS = { avancement: 20, volume: 48, titrage: 40, couple: 10, demi: 8, carburant: 20 };
export const crans = (mode) => CRANS[mode];

// Écrire 3 et 0,5 sans « ,0 » inutile ; deux décimales au plus, sans les zéros de la fin.
const court = (x, d = 2) => nombre(x, d).replace(/,?0+$/, "");

// ---- L'avancement ---------------------------------------------------------------------------
export const MELANGES = { 1: { h: 3, o: 1 }, 2: { h: 2, o: 2 }, 3: { h: 4, o: 2 } };
/** Le tableau d'avancement de 2 H₂ + O₂ donne 2 H₂O, pour un départ (h, o) et un avancement x. */
export function avancer(h, o, x) {
  const xmax = Math.min(h / 2, o);
  const proche = (a, b) => Math.abs(a - b) < 1e-9;
  return {
    dihydrogene: h - 2 * x, dioxygene: o - x, eau: 2 * x, xmax,
    atteint: proche(x, xmax) ? 1 : 0, impossible: x > xmax + 1e-9 ? 1 : 0,
    // Qui s'épuise le premier : 1 le dihydrogène, 2 le dioxygène, 0 les deux ensemble.
    limitant: proche(h / 2, o) ? 0 : h / 2 < o ? 1 : 2,
  };
}

// ---- Le volume molaire ----------------------------------------------------------------------
export const GAZ = { 1: { formule: "H₂", M: 2 }, 2: { formule: "O₂", M: 32 }, 3: { formule: "CO₂", M: 44 } };
/** Le volume molaire (L/mol) sous la pression atmosphérique normale : 22,4 L à 0 °C, proportionnel à T en kelvins. */
export const volumeMolaire = (celsius) => Math.round(224 * (celsius + 273) / 273) / 10;

// ---- Le titrage -----------------------------------------------------------------------------
export const VOLUME_TITRE = 10;            // mL d'acide dans le bécher
export const SOUDE = 0.1;                  // mol/L, la soude de la burette
export const SOLUTIONS = { 1: 0.12, 2: 0.08, 3: 0.15 };   // mol/L, l'acide inconnu des béchers A, B, C
/** Le volume de soude à l'équivalence (mL) : C_A × V_A = C_B × V_B. */
export const volumeEquivalent = (ca, va = VOLUME_TITRE, cb = SOUDE) => Math.round((ca * va / cb) * 100) / 100;
/** Ce que contient le bécher après « verse » mL de soude : l'acide qui reste, la soude en trop (mmol), la teinte. */
export function titrer(ca, verse) {
  const acide = ca * VOLUME_TITRE, soude = SOUDE * verse, veq = volumeEquivalent(ca);
  const egal = Math.abs(verse - veq) < 1e-9;
  // Au millionième de millimole : 0,1 × 12 vaut 1,2000000000000002 pour l'ordinateur.
  const arrondi = (x) => Math.round(Math.max(0, x) * 1e6) / 1e6;
  return { acide: arrondi(acide - soude), exces: arrondi(soude - acide), veq,
    equivalence: egal ? 1 : 0, depasse: verse > veq + 1e-9 ? 1 : 0, teinte: egal ? "vert" : verse < veq ? "jaune" : "bleu" };
}
export const TEINTES_DU_BBT = { jaune: "#f1cf45", vert: "#5aae63", bleu: "#3f78c9" };

// ---- Le couple acide-base -------------------------------------------------------------------
export const COUPLES = {
  1: { acide: "CH₃COOH", base: "CH₃COO⁻", court: "AH", courte: "A⁻" },
  2: { acide: "NH₄⁺", base: "NH₃", court: "BH⁺", courte: "B" },
};
export const PARTICULES = 10;

// ---- Les demi-équations ---------------------------------------------------------------------
// Chaque échange : le réducteur qui cède (son ion, ses électrons), l'oxydant qui capte (son métal, ses électrons).
export const ECHANGES = {
  1: { red: "Zn", ox1: "Zn²⁺", n1: 2, ox: "Cu²⁺", red2: "Cu", n2: 2 },
  2: { red: "Cu", ox1: "Cu²⁺", n1: 2, ox: "Ag⁺", red2: "Ag", n2: 1 },
  3: { red: "Al", ox1: "Al³⁺", n1: 3, ox: "Cu²⁺", red2: "Cu", n2: 2 },
};
/** Les multiplicateurs essayés au cran k (0 à 8) : a devant le don, b devant la prise. */
export const multiplicateurs = (k) => ({ a: 1 + Math.floor(k / 3), b: 1 + (k % 3) });
const fois = (n, f) => (n > 1 ? n + " " : "") + f;
/** L'équation complète, quand les électrons s'annulent : « 2 Al + 3 Cu²⁺ → 2 Al³⁺ + 3 Cu » (pour le dessin seulement). */
export const equationComplete = (E, a, b) => fois(a, E.red) + " + " + fois(b, E.ox) + " → " + fois(a, E.ox1) + " + " + fois(b, E.red2);

// ---- Le carburant ---------------------------------------------------------------------------
export const CARBURANTS = {
  1: { nom: "l'essence", court: "essence", parKg: 45, parL: 34 },
  2: { nom: "le bois", court: "bois", parKg: 15, parL: 8 },
  3: { nom: "l'hydrogène", court: "hydrogène", parKg: 120, parL: 5 },
};

// ---- Les mesures ----------------------------------------------------------------------------
export function mesuresDesTransformations(r, mode, s) {
  const t = Math.min(1, Math.max(0, s)), k = Math.round(t * CRANS[mode]);
  if (mode === "avancement") {
    const { h, o } = MELANGES[r.reactifs] ?? MELANGES[1], x = k / 10, a = avancer(h, o, x);
    const etat = a.impossible ? "impossible : une quantité serait négative"
      : a.atteint ? (a.limitant === 0 ? "x max : tout est épuisé" : "x max : " + (a.limitant === 1 ? "H₂" : "O₂") + " est épuisé")
      : "la réaction avance";
    return { avancement: x, ...a, depart: { h, o }, jauge: null, lignes: ["x = " + court(x, 1) + " mol", etat] };
  }
  if (mode === "volume") {
    const gaz = GAZ[r.gaz] ?? GAZ[1], vm = volumeMolaire(r.temperature), volume = k, moles = volume / vm, masse = moles * gaz.M;
    return { volume, moles, masse, vm, jauge: null,
      lignes: ["V = " + volume + " L de " + gaz.formule, "n = V ÷ Vm = " + nombre(moles, 2) + " mol", "m = n × M = " + court(masse, 1) + " g", "Vm = " + nombre(vm, 1) + " L/mol à " + r.temperature + " °C"] };
  }
  if (mode === "titrage") {
    const ca = SOLUTIONS[r.solution] ?? SOLUTIONS[1], verse = k / 2, b = titrer(ca, verse);
    const etat = { jaune: "jaune : l'acide domine", vert: "vert : l'équivalence !", bleu: "bleu : la soude est en trop" }[b.teinte];
    return { verse, ...b, jauge: null, lignes: ["versé : " + court(verse, 1) + " mL de soude", "soude : 0,10 mol/L", "bécher : 10 mL d'acide, C = ?", etat] };
  }
  if (mode === "couple") {
    const c = COUPLES[r.acide] ?? COUPLES[1], base = k, acide = PARTICULES - k;
    return { doses: k, acide, base, moitie: acide === base ? 1 : 0, jauge: null,
      lignes: [c.acide + " : " + acide, c.base + " : " + base, "couple " + c.acide + " / " + c.base] };
  }
  if (mode === "demi") {
    const E = ECHANGES[r.echange] ?? ECHANGES[1], { a, b } = multiplicateurs(k), cedes = a * E.n1, captes = b * E.n2;
    return { a, b, cedes, captes, equilibre: cedes === captes ? 1 : 0, jauge: null,
      lignes: ["cédés : " + cedes + " e⁻", "captés : " + captes + " e⁻", cedes === captes ? "ils s'annulent" : "pas autant : multiplie"] };
  }
  const C = CARBURANTS[r.carburant] ?? CARBURANTS[1], parKilo = r.par !== 2, quantite = k / 2;
  const pouvoir = parKilo ? C.parKg : C.parL, energie = quantite * pouvoir;
  return { quantite, energie, pouvoir, jauge: null,
    lignes: [C.court + " : " + pouvoir + " MJ par " + (parKilo ? "kg" : "litre"), (parKilo ? "m = " + court(quantite, 1) + " kg" : "V = " + court(quantite, 1) + " L"),
      "E = " + (parKilo ? "m" : "V") + " × " + pouvoir + " = " + court(energie, 1) + " MJ"] };
}

// ---- Le dessin ------------------------------------------------------------------------------
function rectangle(ctx, x, y, l, h, remplissage, trait = ENCRE, epaisseur = 1.5) {
  ctx.save();
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fillRect(x, y, l, h); }
  if (trait) { ctx.strokeStyle = trait; ctx.lineWidth = epaisseur; ctx.strokeRect(x, y, l, h); }
  ctx.restore();
}
function cercle(ctx, x, y, r, remplissage, trait = ENCRE, epaisseur = 1) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fill(); }
  if (trait) { ctx.strokeStyle = trait; ctx.lineWidth = epaisseur; ctx.stroke(); }
  ctx.restore();
}
function trait(ctx, x1, y1, x2, y2, teinte = ENCRE, epaisseur = 1.5) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function fleche(ctx, x1, x2, y) {
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.fillStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - 6, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - 8, y - 5); ctx.lineTo(x2 - 8, y + 5); ctx.closePath(); ctx.fill(); ctx.restore();
}
const nomDuCurseur = (ctx, o, nom) => texteAuHalo(ctx, o.nom ?? nom, 40, 240, { taille: 11, alignement: "left" });

/*
  LA BURETTE (réutilisée par le titrage et le couple). Un tube gradué de 0 (en haut) à « max » mL ; le
  liquide descend à mesure qu'on verse ; un robinet, une goutte qui tombe tant qu'on n'est pas au bout ;
  dessous, le bécher et sa couleur.
*/
export const BURETTE = { x: 62, haut: 88, bas: 168, l: 14 };
function dessinerLaBurette(ctx, verse, max, teinteDuBecher) {
  const B = BURETTE, parMl = (B.bas - B.haut) / max, niveau = B.haut + parMl * verse;
  rectangle(ctx, B.x - B.l / 2, niveau, B.l, B.bas - niveau, "#e9eef6", null);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(B.x - B.l / 2, B.haut - 8); ctx.lineTo(B.x - B.l / 2, B.bas); ctx.lineTo(B.x - 2, B.bas + 10); ctx.lineTo(B.x - 2, B.bas + 18);
  ctx.moveTo(B.x + B.l / 2, B.haut - 8); ctx.lineTo(B.x + B.l / 2, B.bas); ctx.lineTo(B.x + 2, B.bas + 10); ctx.lineTo(B.x + 2, B.bas + 18); ctx.stroke();
  // Les graduations, tous les 5 mL, et leurs nombres à gauche.
  ctx.lineWidth = 1;
  for (let ml = 0; ml <= max; ml += 5) {
    const y = B.haut + parMl * ml;
    ctx.beginPath(); ctx.moveTo(B.x - B.l / 2, y); ctx.lineTo(B.x - B.l / 2 + 5, y); ctx.stroke();
    texteAuHalo(ctx, String(ml), B.x - B.l / 2 - 4, y + 3, { taille: 9, alignement: "right", teinte: ENCRE_DOUCE });
  }
  ctx.restore();
  // Le robinet.
  rectangle(ctx, B.x - 9, B.bas + 4, 18, 4, "#a7adb8", ENCRE, 1);
  // La goutte, tant qu'il reste à verser.
  if (verse > 0 && verse < max) cercle(ctx, B.x, B.bas + 25, 2.6, "#e9eef6", ENCRE, 1);
  // Le bécher et sa solution.
  ctx.save(); ctx.fillStyle = teinteDuBecher; ctx.fillRect(B.x - 27, 206, 54, 20); ctx.restore();
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(B.x - 30, 192); ctx.lineTo(B.x - 28, 226); ctx.lineTo(B.x + 28, 226); ctx.lineTo(B.x + 30, 192); ctx.stroke(); ctx.restore();
}

// Le tableau d'avancement : trois colonnes (H₂, O₂, H₂O), trois lignes (départ, en cours, maintenant).
const COLONNES = [130, 200, 272];
function dessinerLAvancement(ctx, g, m, o) {
  const { h, o: ox } = m.depart, x = m.avancement;
  texteAuHalo(ctx, "2 H₂", COLONNES[0], 88, { taille: 14, gras: true });
  texteAuHalo(ctx, "+", 165, 88, { taille: 14 });
  texteAuHalo(ctx, "O₂", COLONNES[1], 88, { taille: 14, gras: true });
  fleche(ctx, 222, 246, 83);
  texteAuHalo(ctx, "2 H₂O", COLONNES[2], 88, { taille: 14, gras: true });
  const lignes = [
    ["départ", [h, ox, 0].map((n) => court(n, 1))],
    ["en cours", [h + " − 2x", ox + " − x", "2x"]],
    ["x = " + court(x, 1), [m.dihydrogene, m.dioxygene, m.eau].map((n) => court(n, 1))],
  ];
  lignes.forEach(([nom, cases], rang) => {
    const y = 116 + 26 * rang;
    trait(ctx, 16, y - 17, 304, y - 17, "#d9d5cb", 1);
    texteAuHalo(ctx, nom, 16, y, { taille: 11, alignement: "left", gras: rang === 2, teinte: rang === 2 ? o.accent : ENCRE });
    cases.forEach((texte, c) => {
      const negatif = rang === 2 && [m.dihydrogene, m.dioxygene, m.eau][c] < -1e-9;
      const zero = rang === 2 && Math.abs([m.dihydrogene, m.dioxygene, m.eau][c]) < 1e-9 && c < 2;
      texteAuHalo(ctx, texte, COLONNES[c], y, { taille: 12, gras: rang === 2, teinte: negatif ? COULEURS.rouge : zero ? o.accent : ENCRE });
    });
  });
  // Des barres, sous le tableau : la quantité du moment (rien quand elle serait négative), 11 pixels par mole.
  [m.dihydrogene, m.dioxygene, m.eau].forEach((n, c) => {
    const l = Math.max(0, n) * 11;
    rectangle(ctx, COLONNES[c] - 6, 222 - l, 12, l, [COULEURS.bleu, COULEURS.rouge, COULEURS.eau][c], l > 0 ? ENCRE : null, 1);
  });
  trait(ctx, 110, 222, 292, 222, ENCRE, 1.2);
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.5, "1"], [1, "2 mol"]]);
  nomDuCurseur(ctx, o, "l'avancement x");
}

// Le ballon de gaz : son rayon suit la racine cubique du volume ; dix points par mole.
function dessinerLeVolume(ctx, g, m, o) {
  const gaz = GAZ[o.r.gaz] ?? GAZ[1], R = 14 + 46 * Math.cbrt(m.volume / 48), cx = 110, cy = 216 - R;
  cercle(ctx, cx, cy, R, "#f4f1ea", ENCRE, 2);
  trait(ctx, cx, cy + R, cx, 228, ENCRE, 1.5);
  const points = Math.round(10 * m.moles);
  ctx.save(); ctx.fillStyle = o.accent;
  for (let k = 0; k < points; k++) {
    const rho = (R - 6) * Math.sqrt((k + 0.5) / Math.max(points, 1)), a = k * 2.39996;
    ctx.beginPath(); ctx.arc(cx + rho * Math.cos(a), cy + rho * Math.sin(a), 2.2, 0, 2 * Math.PI); ctx.fill();
  }
  ctx.restore();
  texteAuHalo(ctx, gaz.formule, cx, cy - R - 6, { taille: 13, gras: true });
  texteAuHalo(ctx, "un point : 0,1 mol", 304, 200, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "pèse " + court(m.masse, 1) + " g", 304, 218, { taille: 11, gras: true, alignement: "right", teinte: o.accent });
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.5, "24"], [1, "48 L"]]);
  nomDuCurseur(ctx, o, "le volume");
}

// Le titrage : la burette, le bécher qui vire, et deux barres en millimoles.
function dessinerLeTitrage(ctx, g, m, o) {
  dessinerLaBurette(ctx, m.verse, 20, TEINTES_DU_BBT[m.teinte]);
  const base = 206, parMmol = 60;
  const barres = [[175, m.acide, COULEURS.rouge, "acide restant"], [255, m.exces, COULEURS.bleu, "soude en trop"]];
  for (const [x, n, teinteDeLaBarre, nom] of barres) {
    const h = n * parMmol;
    if (h > 0) rectangle(ctx, x - 14, base - h, 28, h, teinteDeLaBarre, ENCRE, 1.2);
    texteAuHalo(ctx, court(n, 2) + " mmol", x, base - h - 5, { taille: 10, gras: true });
    texteAuHalo(ctx, nom, x, base + 14, { taille: 10, teinte: ENCRE_DOUCE });
  }
  trait(ctx, 140, base, 296, base, ENCRE, 1.2);
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.25, "5"], [0.5, "10"], [0.75, "15"], [1, "20 mL"]]);
  nomDuCurseur(ctx, o, "la soude versée");
}

// Le couple : la burette de soude, et dix particules d'acide qui perdent leur proton une à une.
function dessinerLeCouple(ctx, g, m, o) {
  const c = COUPLES[o.r.acide] ?? COUPLES[1];
  dessinerLaBurette(ctx, m.doses * 2, 20, "#eef3e4");
  for (let k = 0; k < PARTICULES; k++) {
    const x = 140 + 34 * (k % 5), y = 128 + 46 * Math.floor(k / 5), estAcide = k >= m.base;
    cercle(ctx, x, y, 11, estAcide ? o.accent : "#f4f1ea", ENCRE, 1.2);
    if (estAcide) { cercle(ctx, x + 10, y - 10, 5, "#ffffff", ENCRE, 1); texteAuHalo(ctx, "H", x + 10, y - 7, { taille: 7, gras: true }); }
    else texteAuHalo(ctx, "−", x, y + 4, { taille: 13, gras: true });
  }
  texteAuHalo(ctx, c.court + " : l'acide", 140, 212, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, c.courte + " : sa base", 230, 212, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "H₂O formée : " + m.base, 304, 228, { taille: 10, alignement: "right", teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.5, "5"], [1, "10 doses"]]);
  nomDuCurseur(ctx, o, "la soude versée");
}

// Les demi-équations, leurs multiplicateurs, et les électrons en points : cédés en haut, captés en bas.
function dessinerLesDemiEquations(ctx, g, m, o) {
  const E = ECHANGES[o.r.echange] ?? ECHANGES[1];
  const electrons = (n) => (n > 1 ? n + " " : "") + "e⁻";
  texteAuHalo(ctx, m.a + " × (  " + E.red + " → " + E.ox1 + " + " + electrons(E.n1) + "  )", 16, 100, { taille: 13, gras: true, alignement: "left" });
  texteAuHalo(ctx, m.b + " × (  " + E.ox + " + " + electrons(E.n2) + " → " + E.red2 + "  )", 16, 126, { taille: 13, gras: true, alignement: "left" });
  // Les rôles, écrits devant les électrons : rouille6 s'en sert pour nommer qui cède et qui capte.
  const rangee = (n, y, nom) => {
    texteAuHalo(ctx, nom, 16, y + 4, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
    for (let k = 0; k < n; k++) cercle(ctx, 116 + 18 * k, y, 6, COULEURS.jaune, ENCRE, 1);
  };
  rangee(m.cedes, 150, E.red + ", réducteur, cède");
  rangee(m.captes, 170, E.ox + ", oxydant, capte");
  if (m.equilibre) {
    texteAuHalo(ctx, equationComplete(E, m.a, m.b), 160, 200, { taille: 13, gras: true, teinte: o.accent });
    texteAuHalo(ctx, m.cedes + " e⁻ de chaque côté : ils s'annulent", 160, 216, { taille: 10, teinte: ENCRE_DOUCE });
  } else texteAuHalo(ctx, m.cedes + " e⁻ cédés, " + m.captes + " captés : pas encore", 160, 204, { taille: 11, teinte: COULEURS.rouge });
  glissiere(ctx, g, o.s, o.accent);
  nomDuCurseur(ctx, o, "les multiplicateurs");
}

// Les barres d'énergie : à gauche, l'énergie par kilogramme (ou par litre) des trois carburants ; à droite,
// l'énergie de la quantité choisie, et une flamme.
function dessinerLeCarburant(ctx, g, m, o) {
  const parKilo = o.r.par !== 2, max = parKilo ? 120 : 34, base = 206;
  texteAuHalo(ctx, "MJ par " + (parKilo ? "kg" : "litre"), 80, 92, { taille: 11, gras: true });
  Object.entries(CARBURANTS).forEach(([cle, C], rang) => {
    const x = 36 + 44 * rang, valeur = parKilo ? C.parKg : C.parL, h = 96 * valeur / max, choisi = Number(cle) === (o.r.carburant ?? 1);
    rectangle(ctx, x - 13, base - h, 26, h, choisi ? o.accent : "#d9d5cb", ENCRE, choisi ? 2.5 : 1);
    texteAuHalo(ctx, String(valeur), x, base - h - 5, { taille: 10, gras: true });
    texteAuHalo(ctx, rang === 2 ? "H₂" : C.court, x, base + 14, { taille: 10, teinte: ENCRE_DOUCE });
  });
  trait(ctx, 16, base, 146, base, ENCRE, 1.2);
  // L'énergie de la quantité choisie : de 0 à 1 200 MJ (par kg) ou 340 MJ (par litre).
  const plafond = parKilo ? 1200 : 340, h = Math.min(110, 110 * m.energie / plafond);
  rectangle(ctx, 222, base - h, 40, h, COULEURS.jaune, h > 0 ? ENCRE : null, 1.5);
  trait(ctx, 200, base, 284, base, ENCRE, 1.2);
  texteAuHalo(ctx, court(m.energie, 1) + " MJ", 242, base - h - 6, { taille: 12, gras: true, teinte: o.accent });
  texteAuHalo(ctx, "E", 242, base + 14, { taille: 10, teinte: ENCRE_DOUCE });
  if (m.energie > 0) {
    ctx.save(); ctx.fillStyle = COULEURS.rouge; ctx.beginPath();
    ctx.arc(180, base - 11, 9, -0.15 * Math.PI, 1.15 * Math.PI, false); ctx.lineTo(180, base - 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = COULEURS.jaune; ctx.beginPath(); ctx.arc(180, base - 9, 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  }
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.5, "5"], [1, parKilo ? "10 kg" : "10 L"]]);
  nomDuCurseur(ctx, o, "la quantité");
}

export function dessinerLesTransformations(ctx, g, m, o) {
  ({ avancement: dessinerLAvancement, volume: dessinerLeVolume, titrage: dessinerLeTitrage, couple: dessinerLeCouple, demi: dessinerLesDemiEquations, carburant: dessinerLeCarburant })[o.mode](ctx, g, m, o);
}
