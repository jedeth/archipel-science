/*
  LES MOLÉCULES DU MONDE DE L'ATOME (17 décembre 2026, PROCHAINE-TRANCHE.md de 20 h 15, P4a de la première)
  ==========================================================================================================
  Cinq modes de plus pour le monde de l'atome (atome.js les branche), un par étape du « bloc structure » :

    polarite  (tableau11) : une liaison entre l'atome choisi (réglage « partenaire » : H ou C) et celui du
                            curseur (H, C, N, O, Cl, F). Les électronégativités de Pauling ; le nuage de la
                            liaison penche vers le plus électronégatif ; δ+ et δ− ; au-delà d'un écart de
                            0,4, la liaison est dite polarisée (C–H, 0,35, ne l'est pas ; H–H, 0, non plus).
    alcanes   (carbone2)  : une chaîne de 1 à 8 carbones, chacun complété d'hydrogènes jusqu'à ses quatre
                            liaisons : CₙH₂ₙ₊₂, méthane… octane. Le compteur compte les H sur le dessin.
    isomeres  (carbone3)  : une formule brute (réglage « brute » : C₄H₁₀ ou C₅H₁₂) ; le curseur passe d'un
                            isomère à l'autre : même compte d'atomes, chaîne droite ou ramifiée.
    ecritures (carbone4)  : une chaîne de 1 à 7 carbones, écrite (réglage « notation ») développée,
                            semi-développée ou topologique.
    groupes   (carbone5)  : une chaîne de 1 à 5 carbones et un groupe greffé au bout (réglage « groupe » :
                            aucun, –OH, –COOH, –NH₂) : la famille et le nom changent avec le groupe.

  Les nombres sont comptés sur la molécule dessinée (les hydrogènes d'une chaîne, les carbones d'un
  squelette), jamais recopiés d'une table : molecules.test.js vérifie que le compte rejoint la règle
  CₙH₂ₙ₊₂. Les électronégativités sont celles de l'échelle de Pauling, arrondies au centième.
  Fonctions pures pour les calculs ; le dessin est en bas.
*/
import { ENCRE, ENCRE_DOUCE, texteAuHalo } from "./commun.js";
import { glissiere } from "./son.js";

export const MODES_DES_MOLECULES = ["polarite", "alcanes", "isomeres", "ecritures", "groupes"];
export const REGLAGES_DES_MOLECULES = { polarite: ["partenaire"], alcanes: [], isomeres: ["brute"], ecritures: ["notation"], groupes: ["groupe"] };
export const DEFAUTS_DES_MOLECULES = { polarite: { partenaire: 1 }, alcanes: {}, isomeres: { brute: 4 }, ecritures: { notation: 1 }, groupes: { groupe: 0 } };
export const BORNES_DES_MOLECULES = { partenaire: [1, 2], brute: [4, 5], notation: [1, 3], groupe: [0, 3] };
export const VALEURS_DES_MOLECULES = {
  partenaire: [{ nom: "l'hydrogène", valeur: 1 }, { nom: "le carbone", valeur: 2 }],
  brute: [{ nom: "C₄H₁₀", valeur: 4 }, { nom: "C₅H₁₂", valeur: 5 }],
  notation: [{ nom: "développée", valeur: 1 }, { nom: "semi-dév.", valeur: 2 }, { nom: "topologique", valeur: 3 }],
  groupe: [{ nom: "aucun", valeur: 0 }, { nom: "–OH", valeur: 1 }, { nom: "–COOH", valeur: 2 }, { nom: "–NH₂", valeur: 3 }],
};
export const MESURABLES_DES_MOLECULES = {
  polarite: ["ecart", "polarisee"], alcanes: ["carbones", "hydrogenes"], isomeres: ["carbones", "hydrogenes", "ramifications"],
  ecritures: ["carbones"], groupes: ["carbones", "famille"],
};

// ---- Les calculs ----------------------------------------------------------------------------
// Les électronégativités de Pauling (arrondies) des atomes que le curseur propose, dans l'ordre.
export const PAULING = [["H", 2.2], ["C", 2.55], ["N", 3.04], ["O", 3.44], ["Cl", 3.16], ["F", 3.98]];
export const SEUIL_DE_POLARITE = 0.4;
/** La liaison entre « a » et « b » : l'écart, le côté δ−, et si elle est polarisée. */
export function liaison(a, b) {
  const chi = Object.fromEntries(PAULING), ecart = Math.round(Math.abs(chi[a] - chi[b]) * 100) / 100;
  const negatif = chi[a] === chi[b] ? null : chi[a] > chi[b] ? a : b;
  return { ecart, negatif, polarisee: ecart > SEUIL_DE_POLARITE };
}
// Les préfixes des chaînes, de 1 à 8 carbones.
export const PREFIXES = [null, "méth", "éth", "prop", "but", "pent", "hex", "hept", "oct"];
/**
 * Une chaîne droite de n carbones, dessinée : les carbones, et pour chacun ses hydrogènes (de quoi
 * compléter ses quatre liaisons). Renvoie { carbones, hydrogenes : la liste des H posés }.
 */
export function chaineDroite(n) {
  const hydrogenes = [];
  for (let i = 0; i < n; i++) {
    const voisins = (i > 0 ? 1 : 0) + (i < n - 1 ? 1 : 0);
    for (let h = 0; h < 4 - voisins; h++) hydrogenes.push({ carbone: i, rang: h });
  }
  return { carbones: n, hydrogenes };
}
// L'article devant un nom : « l'éthanol », « le méthanol », « la méthanamine », « l'éthanamine ».
export const avecLArticle = (mot, feminin = false) => (/^[aeéèiouy]/i.test(mot) ? "l'" + mot : (feminin ? "la " : "le ") + mot);
/** Le nom d'un alcane de n carbones : « méthane »… « octane ». */
export const nomDeLAlcane = (n) => PREFIXES[n] + "ane";
// Les isomères, par leur squelette : pour chaque carbone, l'indice du carbone auquel il est lié (−1 pour le
// premier), et sa place sur le dessin (en pas : la chaîne principale à l'horizontale, les branches dessus ou dessous).
export const ISOMERES = {
  4: [{ nom: "le butane", parents: [-1, 0, 1, 2], places: [[0, 0], [1, 0], [2, 0], [3, 0]] },
    { nom: "le 2-méthylpropane", parents: [-1, 0, 1, 1], places: [[0, 0], [1, 0], [2, 0], [1, -1]] }],
  5: [{ nom: "le pentane", parents: [-1, 0, 1, 2, 3], places: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]] },
    { nom: "le 2-méthylbutane", parents: [-1, 0, 1, 2, 1], places: [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1]] },
    { nom: "le 2,2-diméthylpropane", parents: [-1, 0, 1, 1, 1], places: [[0, 0], [1, 0], [2, 0], [1, -1], [1, 1]] }],
};
/** Ce qu'on compte sur un squelette : carbones, hydrogènes (4 − les liaisons de chaque C), ramifications (C à plus de 2 voisins). */
export function compterLeSquelette(parents) {
  const voisins = parents.map(() => 0);
  parents.forEach((p, i) => { if (p >= 0) { voisins[i] += 1; voisins[p] += 1; } });
  return { carbones: parents.length, hydrogenes: voisins.reduce((s, v) => s + (4 - v), 0), ramifications: voisins.reduce((s, v) => s + Math.max(0, v - 2), 0) };
}
// Les chiffres en indice, pour écrire C₄H₁₀.
const INDICES = "₀₁₂₃₄₅₆₇₈₉";
export const enIndice = (n) => (n === 1 ? "" : String(n).split("").map((c) => INDICES[Number(c)]).join(""));
/** La formule semi-développée d'une chaîne droite : « CH₃–CH₂–CH₃ » (« CH₄ » pour un seul carbone). */
export function semiDeveloppee(n) {
  if (n === 1) return "CH₄";
  return Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? "CH₃" : "CH₂")).join("–");
}
// Les groupes : la famille, et le nom de la molécule de n carbones qui le porte.
export const GROUPES = [
  { groupe: "", famille: "un alcane", nom: (n) => avecLArticle(nomDeLAlcane(n)) },
  { groupe: "–OH", famille: "un alcool", nom: (n) => avecLArticle(PREFIXES[n] + "anol") },
  { groupe: "–COOH", famille: "un acide carboxylique", nom: (n) => "l'acide " + PREFIXES[n] + "anoïque" },
  { groupe: "–NH₂", famille: "une amine", nom: (n) => avecLArticle(PREFIXES[n] + "anamine", true) },
];

// Le carbone du groupe –COOH est le dernier de la chaîne : une chaîne de n carbones qui le porte n'en dessine
// que n − 1 avec leurs hydrogènes (CH₃–COOH, l'acide éthanoïque, a deux carbones). Les autres groupes n'ont pas de carbone.
export const carbonesDessines = (n, groupe) => (GROUPES[groupe].groupe === "–COOH" ? n - 1 : n);

// ---- Les crans et les mesures ----------------------------------------------------------------
export function crans(r, mode) {
  if (mode === "polarite") return PAULING.length - 1;
  if (mode === "alcanes") return 7;
  if (mode === "isomeres") return ISOMERES[r.brute].length - 1;
  if (mode === "ecritures") return 6;
  return 4;
}
export function mesuresDesMolecules(r, mode, s) {
  const k = Math.round(Math.min(1, Math.max(0, s)) * crans(r, mode));
  if (mode === "polarite") {
    const a = r.partenaire === 2 ? "C" : "H", b = PAULING[k][0], l = liaison(a, b);
    return { a, b, ...l, polarisee: l.polarisee ? 1 : 0, jauge: null,
      lignes: [a + "–" + b, "écart d'électronégativité : " + String(l.ecart).replace(".", ","), l.negatif === null ? "aucun côté : pas de pôle" : (l.polarisee ? "polarisée : δ− sur " : "à peine : δ− sur ") + l.negatif] };
  }
  if (mode === "alcanes") {
    const n = k + 1, c = chaineDroite(n), h = c.hydrogenes.length;
    return { carbones: n, hydrogenes: h, jauge: null, lignes: ["C" + enIndice(n) + "H" + enIndice(h) + " : " + avecLArticle(nomDeLAlcane(n)), n + " carbone" + (n > 1 ? "s" : "") + ", " + h + " hydrogènes", "chaque C : 4 liaisons"] };
  }
  if (mode === "isomeres") {
    const iso = ISOMERES[r.brute][k], c = compterLeSquelette(iso.parents);
    return { ...c, isomere: k, parents: iso.parents, places: iso.places, jauge: null,
      lignes: ["C" + enIndice(c.carbones) + "H" + enIndice(c.hydrogenes) + " : " + iso.nom, c.carbones + " C, " + c.hydrogenes + " H", c.ramifications === 0 ? "chaîne droite" : "ramifié (" + c.ramifications + ")"] };
  }
  if (mode === "ecritures") {
    const n = k + 1;
    return { carbones: n, jauge: null, lignes: [n + " carbone" + (n > 1 ? "s" : "") + " : " + avecLArticle(nomDeLAlcane(n)), ["", "développée", "semi-développée", "topologique"][r.notation], r.notation === 2 ? semiDeveloppee(n) : ""] .filter((l) => l !== "") };
  }
  const n = k + 1, g = GROUPES[r.groupe];
  return { carbones: n, famille: r.groupe, jauge: null, lignes: [g.nom(n), g.famille, r.groupe === 0 ? "aucun groupe greffé" : "groupe : " + g.groupe] };
}

// ---- La molécule en volume (18 décembre 2026, tranche « la chimie au propre », PROCHAINE-TRANCHE.md § A.3) ----
// Le dessin plat compte les atomes ; le bouton « Voir en 3D » de l'atelier montre en plus la FORME, avec le
// composant du Chimiodex (Molecule3D.svelte) et la géométrie de src/lib/geometrie-alcanes.js. Trois modes l'ont.
export const MODES_EN_VOLUME = ["alcanes", "isomeres", "groupes"];
const GROUPES_EN_VOLUME = [null, "OH", "COOH", "NH2"];   // dans l'ordre de GROUPES

/** Le squelette d'un isomère (ses « parents ») au format de geometrieDuSquelette : la chaîne principale est
 *  faite des carbones dont le parent est le précédent ; les autres sont des méthyles greffés sur leur parent. */
export function squeletteDesParents(parents) {
  let chaine = 1;
  while (chaine < parents.length && parents[chaine] === chaine - 1) chaine += 1;
  return { chaine, methyles: parents.slice(chaine) };
}

/** Ce que l'atelier montre en volume pour ces réglages et ce curseur : une description pour geometrieDuVolume,
 *  ou null pour un mode qui n'en a pas. */
export function volumeDesMolecules(r, mode, s) {
  if (!MODES_EN_VOLUME.includes(mode)) return null;
  const m = mesuresDesMolecules(r, mode, s);
  if (mode === "alcanes") return { alcane: m.carbones };
  if (mode === "isomeres") return { squelette: squeletteDesParents(m.parents) };
  return { groupe: GROUPES_EN_VOLUME[r.groupe], carbones: m.carbones };
}

// ---- Le dessin ------------------------------------------------------------------------------
function rond(ctx, x, y, r, fond, trait = ENCRE) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = fond; ctx.fill(); ctx.strokeStyle = trait; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
}
function segment(ctx, x1, y1, x2, y2, teinte = ENCRE, epaisseur = 2) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function atomeEcrit(ctx, x, y, symbole, accent, r = 11) {
  rond(ctx, x, y, r, symbole === "H" ? "#ffffff" : accent);
  texteAuHalo(ctx, symbole, x, y + 4, { taille: r > 9 ? 11 : 9, gras: true, teinte: symbole === "H" ? ENCRE : "#ffffff", halo: symbole === "H" ? "#ffffff" : accent });
}
// Une chaîne droite développée, centrée en (cx, cy), avec un pas de « pas » entre deux carbones.
function chaineDeveloppee(ctx, n, cx, cy, pas, accent, groupe = "") {
  const x0 = cx - ((n - 1) * pas) / 2, rh = 7, d = pas * 0.55;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * pas;
    if (i > 0) segment(ctx, x - pas, cy, x, cy);
    segment(ctx, x, cy, x, cy - d); atomeEcrit(ctx, x, cy - d, "H", accent, rh);
    segment(ctx, x, cy, x, cy + d); atomeEcrit(ctx, x, cy + d, "H", accent, rh);
    if (i === 0) { segment(ctx, x, cy, x - d, cy); atomeEcrit(ctx, x - d, cy, "H", accent, rh); }
    if (i === n - 1) {
      if (groupe === "") { segment(ctx, x, cy, x + d, cy); atomeEcrit(ctx, x + d, cy, "H", accent, rh); }
      else { segment(ctx, x, cy, x + d * 0.8, cy, accent, 3); texteAuHalo(ctx, groupe, x + d * 0.8 + 4, cy + 5, { taille: 14, gras: true, alignement: "left", teinte: ENCRE }); }
    }
  }
  for (let i = 0; i < n; i++) atomeEcrit(ctx, x0 + i * pas, cy, "C", accent);
}
// La ligne brisée d'un squelette topologique de n carbones.
function zigzag(ctx, n, cx, cy, pas, accent) {
  const x0 = cx - ((n - 1) * pas) / 2, pts = Array.from({ length: n }, (_, i) => [x0 + i * pas, cy + (i % 2 ? -14 : 14)]);
  if (n === 1) { texteAuHalo(ctx, "un seul C : CH₄", cx, cy + 4, { taille: 13 }); return; }
  for (let i = 1; i < n; i++) segment(ctx, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], ENCRE, 3);
  pts.forEach(([x, y]) => rond(ctx, x, y, 3.5, accent));
}
// Un squelette : les carbones à leurs places (en pas de 46), reliés à leur parent.
function squelette(ctx, parents, places, cx, cy, accent) {
  const pas = 46, largeur = Math.max(...places.map(([x]) => x)) * pas;
  const P = places.map(([x, y]) => [cx - largeur / 2 + x * pas, cy + y * pas]);
  parents.forEach((q, i) => { if (q >= 0) segment(ctx, P[q][0], P[q][1], P[i][0], P[i][1], ENCRE, 3); });
  P.forEach(([x, y]) => atomeEcrit(ctx, x, y, "C", accent));
}
export function dessinerLesMolecules(ctx, g, m, o) {
  const { mode, accent, r } = o;
  if (mode === "polarite") {
    const xa = 110, xb = 210, y = 150, chi = Object.fromEntries(PAULING);
    // Le nuage de la liaison : il penche vers le plus électronégatif, d'autant plus que l'écart est grand.
    const vers = m.negatif === null ? 0 : (m.negatif === m.b ? 1 : -1) * Math.min(1, m.ecart / 1.8);
    ctx.save(); ctx.fillStyle = accent; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.ellipse(160 + vers * 34, y, 58, 26, 0, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    segment(ctx, xa, y, xb, y, ENCRE, 3);
    atomeEcrit(ctx, xa, y, m.a, accent, 18); atomeEcrit(ctx, xb, y, m.b, accent, 18);
    texteAuHalo(ctx, String(chi[m.a]).replace(".", ","), xa, y + 40, { taille: 11, teinte: ENCRE_DOUCE });
    texteAuHalo(ctx, String(chi[m.b]).replace(".", ","), xb, y + 40, { taille: 11, teinte: ENCRE_DOUCE });
    if (m.negatif !== null) {
      const xm = m.negatif === m.b ? xb : xa, xp = m.negatif === m.b ? xa : xb;
      texteAuHalo(ctx, "δ−", xm, y - 30, { taille: 14, gras: true, teinte: accent });
      texteAuHalo(ctx, "δ+", xp, y - 30, { taille: 14, gras: true });
    }
    texteAuHalo(ctx, "électronégativité (Pauling)", 160, y + 58, { taille: 10, teinte: ENCRE_DOUCE });
  } else if (mode === "alcanes") {
    chaineDeveloppee(ctx, m.carbones, 160, 160, Math.min(40, 240 / (m.carbones + 1)), accent);
  } else if (mode === "isomeres") {
    squelette(ctx, m.parents, m.places, 160, 150, accent);
    texteAuHalo(ctx, "les H ne sont pas dessinés", 160, 228, { taille: 10, teinte: ENCRE_DOUCE });
  } else if (mode === "ecritures") {
    if (r.notation === 1) chaineDeveloppee(ctx, m.carbones, 160, 160, Math.min(40, 240 / (m.carbones + 1)), accent);
    else if (r.notation === 2) texteAuHalo(ctx, semiDeveloppee(m.carbones), 160, 166, { taille: m.carbones > 5 ? 13 : 16, gras: true });
    else zigzag(ctx, m.carbones, 160, 160, Math.min(42, 260 / m.carbones), accent);
  } else {
    const n = carbonesDessines(m.carbones, r.groupe);
    if (n === 0) texteAuHalo(ctx, "H–COOH", 160, 166, { taille: 16, gras: true });
    else chaineDeveloppee(ctx, n, 140, 160, Math.min(38, 200 / (n + 1)), accent, GROUPES[r.groupe].groupe);
  }
  glissiere(ctx, g, o.s, accent);
  texteAuHalo(ctx, o.nom ?? "le curseur", 40, 240, { taille: 11, alignement: "left" });
}
