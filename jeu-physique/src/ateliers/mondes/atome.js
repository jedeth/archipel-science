/*
  LE MONDE DE L'ATOME (14 décembre 2026, pour l'île « Le grand tableau » en seconde)
  ==================================================================================
  Un monde sans moteur, comme l'optique, le circuit et le son : le premier corps est un CURSEUR
  (un disque) qu'on traîne sur une glissière, en bas, et un compteur écrit les mesures en haut à
  droite. Quatre modes, un par étape du lycée :

    couches   (tableau7)  : le numéro atomique Z, de 1 à 18. Le noyau, et les électrons rangés sur
                            leurs couches : 2 au plus sur la première, 8 sur la deuxième, 8 sur la
                            troisième jusqu'à l'argon. Ceux de la dernière couche, les électrons de
                            valence, sont de la couleur de l'île. Le compteur écrit l'élément, le
                            nombre d'électrons par couche, et la configuration (1s² 2s² 2p⁶ 3s¹).
                            À droite, les trois premières lignes du tableau, la case allumée.
    ion       (tableau8)  : le même curseur ; l'atome perd ou gagne des électrons pour avoir la
                            dernière couche du gaz noble le plus proche (8, ou 2 pour l'hélium :
                            l'octet et le duet). 1, 2 ou 3 électrons de valence : il les perd ;
                            5, 6 ou 7 : il en gagne 3, 2 ou 1. Le carbone et le silicium (4), et le
                            bore, partagent plutôt leurs électrons : pas d'ion simple. Les gaz
                            nobles n'en forment pas. L'hydrogène perd le sien : H⁺.
    cristal   (tableau9)  : deux ions positifs (Na⁺, Mg²⁺ ou Al³⁺) et de 1 à 6 ions négatifs (Cl⁻
                            ou O²⁻), que le curseur ajoute. Le compteur fait les comptes des
                            charges ; quand elles s'annulent, le cristal est neutre, et sa formule
                            s'écrit avec le plus petit nombre d'ions : NaCl, MgCl₂, Al₂O₃.
    isotopes  (tableau10) : un élément (le carbone, l'hydrogène, l'oxygène, le chlore) et le
                            nombre de neutrons de son noyau, que le curseur règle autour des
                            isotopes connus. Le noyau, protons en rouge, neutrons en gris ;
                            l'écriture ᴬ_Z X ; et ce qu'on sait de cet isotope : stable (et sa part
                            dans la nature), radioactif (et sa demi-vie), ou qui se défait aussitôt.
                            Les parts et les demi-vies sont celles des tables, arrondies.
  Les fonctions de calcul sont pures, essayées par atome.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, auCran, texteAuHalo } from "./commun.js";
import { glissiere } from "./son.js";

const MODES = ["couches", "ion", "cristal", "isotopes"];
const REGLAGES = { couches: [], ion: [], cristal: ["cation", "anion"], isotopes: ["protons"] };
const DEFAUTS = {
  couches: {},
  ion: {},
  cristal: { cation: 1, anion: 1 },          // 1 Na⁺, 2 Mg²⁺, 3 Al³⁺ ; 1 Cl⁻, 2 O²⁻ (la charge, en valeur)
  isotopes: { protons: 6 },                  // le numéro atomique de l'élément
};
const BORNES = { cation: [1, 3], anion: [1, 2], protons: [1, 17] };
const VALEURS = {
  cation: [{ nom: "l'ion Na⁺", valeur: 1 }, { nom: "l'ion Mg²⁺", valeur: 2 }, { nom: "l'ion Al³⁺", valeur: 3 }],
  anion: [{ nom: "l'ion Cl⁻", valeur: 1 }, { nom: "l'ion O²⁻", valeur: 2 }],
  protons: [{ nom: "le carbone", valeur: 6 }, { nom: "l'hydrogène", valeur: 1 }, { nom: "l'oxygène", valeur: 8 }, { nom: "le chlore", valeur: 17 }],
};
const MESURABLES = {
  couches: ["z", "couches", "valence"],
  ion: ["z", "charge", "ion"],
  cristal: ["anions", "charge", "neutre"],
  isotopes: ["neutrons", "masse", "stable"],
};

// ---- Les calculs ----------------------------------------------------------------------

// Les dix-huit premiers éléments : le symbole, et le nom avec son article.
export const ELEMENTS = [null,
  ["H", "l'hydrogène"], ["He", "l'hélium"], ["Li", "le lithium"], ["Be", "le béryllium"], ["B", "le bore"], ["C", "le carbone"],
  ["N", "l'azote"], ["O", "l'oxygène"], ["F", "le fluor"], ["Ne", "le néon"], ["Na", "le sodium"], ["Mg", "le magnésium"],
  ["Al", "l'aluminium"], ["Si", "le silicium"], ["P", "le phosphore"], ["S", "le soufre"], ["Cl", "le chlore"], ["Ar", "l'argon"]];
const EXPOSANTS = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const INDICES = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
export const enExposant = (n) => String(n).split("").map((c) => EXPOSANTS[c]).join("");
export const enIndice = (n) => String(n).split("").map((c) => INDICES[c]).join("");

// Le nombre d'électrons sur chaque couche, pour Z de 1 à 18 : [2, 8, 1] pour le sodium.
export function couchesDe(z) {
  const c = [];
  for (const place of [2, 8, 8]) { if (z <= 0) break; c.push(Math.min(place, z)); z -= place; }
  return c;
}
// La configuration électronique : « 1s² 2s² 2p⁶ 3s¹ ».
export function configuration(z) {
  const parts = [];
  for (const [nom, place] of [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6]]) {
    if (z <= 0) break;
    parts.push(nom + enExposant(Math.min(place, z))); z -= place;
  }
  return parts.join(" ");
}
// La charge écrite en exposant : ⁺, ²⁺, ³⁻.
export const chargeEnExposant = (q) => (Math.abs(q) > 1 ? enExposant(Math.abs(q)) : "") + (q > 0 ? "⁺" : "⁻");
// Le gaz noble qui ferme la ligne d'avant, ou celle de l'atome.
const GAZ_NOBLES = [2, 10, 18];
// L'ion que forme l'atome Z : sa charge, et le gaz noble dont il prend la dernière couche
// (null s'il n'en forme pas : un gaz noble, ou un atome qui partage plutôt ses électrons).
export function ionDe(z) {
  if (GAZ_NOBLES.includes(z)) return null;
  if (z === 1) return { charge: 1, modele: 0 };
  if ([5, 6, 14].includes(z)) return null;
  const v = couchesDe(z).at(-1);
  if (v <= 3) return { charge: v, modele: GAZ_NOBLES.filter((g) => g < z).at(-1) };
  return { charge: -(8 - v), modele: GAZ_NOBLES.find((g) => g > z) };
}
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
const CATIONS = { 1: "Na", 2: "Mg", 3: "Al" }, ANIONS = { 1: "Cl", 2: "O" };
// La formule d'un solide fait de p ions X⁺ et de n ions Y⁻, réduite : « MgCl₂ ».
export function formule(cation, p, anion, n) {
  const d = pgcd(p, n), a = p / d, b = n / d;
  return CATIONS[cation] + (a > 1 ? enIndice(a) : "") + ANIONS[anion] + (b > 1 ? enIndice(b) : "");
}
// Les isotopes de chaque élément proposé, de son plus petit nombre de neutrons au plus grand :
// [statut, ce qu'on en dit] ; le statut : 1 stable, 0 radioactif, −1 se défait aussitôt.
export const ISOTOPES = {
  1: { de: 0, liste: [[1, "99,98 % de l'hydrogène"], [1, "0,02 % de l'hydrogène"], [0, "demi-vie 12 ans"], [-1, "se défait aussitôt"], [-1, "se défait aussitôt"]],
    noms: { 1: "l'hydrogène 1", 2: "le deutérium", 3: "le tritium" } },
  6: { de: 4, liste: [[0, "demi-vie 19 s"], [0, "demi-vie 20 min"], [1, "98,9 % du carbone"], [1, "1,1 % du carbone"], [0, "demi-vie 5 730 ans"], [0, "demi-vie 2,4 s"], [0, "demi-vie 0,7 s"]] },
  8: { de: 6, liste: [[0, "demi-vie 71 s"], [0, "demi-vie 2 min"], [1, "99,76 % de l'oxygène"], [1, "0,04 % de l'oxygène"], [1, "0,20 % de l'oxygène"], [0, "demi-vie 27 s"], [0, "demi-vie 14 s"]] },
  17: { de: 16, liste: [[0, "demi-vie 2,5 s"], [0, "demi-vie 1,5 s"], [1, "75,8 % du chlore"], [0, "demi-vie 300 000 ans"], [1, "24,2 % du chlore"], [0, "demi-vie 37 min"], [0, "demi-vie 56 min"]] },
};
const isotopesDe = (protons) => ISOTOPES[protons] ?? ISOTOPES[6];

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) {
  if (mode === "couches" || mode === "ion") return auCran(s, 17);
  if (mode === "cristal") return auCran(s, 5);
  return auCran(s, isotopesDe(r.protons).liste.length - 1);
}

function mesures(r, mode, s) {
  const t = Math.min(1, Math.max(0, s));
  if (mode === "couches") {
    const z = 1 + Math.round(t * 17), c = couchesDe(z), [, nom] = ELEMENTS[z];
    return { z, couches: c.length, valence: c.at(-1), jauge: null,
      lignes: ["Z = " + z + " : " + nom, "par couche : " + c.join(", "), configuration(z)] };
  }
  if (mode === "ion") {
    const z = 1 + Math.round(t * 17), c = couchesDe(z), [symbole, nom] = ELEMENTS[z], ion = ionDe(z);
    const premiere = nom + " : " + c.join(", ");
    if (!ion) {
      const lignes = GAZ_NOBLES.includes(z) ? [premiere, "couche pleine : stable", "pas d'ion"] : [premiere, "il partage plutôt", "pas d'ion simple"];
      return { z, charge: 0, ion: 0, jauge: null, lignes };
    }
    const q = ion.charge, n = Math.abs(q), e = n > 1 ? " électrons : " : " électron : ";
    const deuxieme = (q > 0 ? "perd " : "gagne ") + n + e + symbole + chargeEnExposant(q);
    const troisieme = ion.modele ? "comme " + ELEMENTS[ion.modele][1] + " : " + couchesDe(ion.modele).join(", ") : "un proton seul";
    return { z, charge: q, ion: 1, jauge: null, lignes: [premiere, deuxieme, troisieme] };
  }
  if (mode === "cristal") {
    const anions = 1 + Math.round(t * 5), plus = 2 * r.cation, moins = anions * r.anion, charge = plus - moins;
    const x = CATIONS[r.cation] + chargeEnExposant(r.cation), y = ANIONS[r.anion] + chargeEnExposant(-r.anion);
    return { anions, charge, neutre: charge === 0 ? 1 : 0, formule: charge === 0 ? formule(r.cation, 2, r.anion, anions) : null, jauge: null,
      lignes: ["2 " + x + " : + " + plus, anions + " " + y + " : − " + moins, charge === 0 ? "en tout : 0, neutre" : "en tout : " + (charge > 0 ? "+ " : "− ") + Math.abs(charge)] };
  }
  const iso = isotopesDe(r.protons), k = Math.round(t * (iso.liste.length - 1)), neutrons = iso.de + k, masse = r.protons + neutrons;
  const [statut, dit] = iso.liste[k], [symbole, nom] = ELEMENTS[r.protons];
  const appel = iso.noms?.[masse] ?? nom + " " + masse;
  return { neutrons, masse, stable: statut, symbole, jauge: null,
    lignes: [appel + " : A = " + masse, r.protons + (r.protons > 1 ? " protons, " : " proton, ") + neutrons + (neutrons > 1 ? " neutrons" : " neutron"),
      (statut === 1 ? "stable : " : statut === 0 ? "radioactif : " : "") + dit] };
}

// ---- Le dessin ------------------------------------------------------------------------

const CENTRE = { x: 95, y: 150 }, RAYONS = [26, 48, 70];
const PROTON = COULEURS.rouge, NEUTRON = "#a7adb8";
function cercle(ctx, x, y, r, remplissage, trait = null, epaisseur = 1.5) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
  if (remplissage) { ctx.fillStyle = remplissage; ctx.fill(); }
  if (trait) { ctx.strokeStyle = trait; ctx.lineWidth = epaisseur; ctx.stroke(); }
  ctx.restore();
}
// Le noyau, les couches et leurs électrons ; « teintes » donne la couleur de chaque électron.
function atome(ctx, z, couches, teintes) {
  couches.forEach((_, k) => cercle(ctx, CENTRE.x, CENTRE.y, RAYONS[k], null, "#c9c4b8", 1.2));
  cercle(ctx, CENTRE.x, CENTRE.y, 13, PROTON, ENCRE, 1.5);
  texteAuHalo(ctx, "+" + z, CENTRE.x, CENTRE.y + 4, { taille: 10, gras: true, teinte: "#ffffff", halo: PROTON });
  couches.forEach((n, k) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n, x = CENTRE.x + RAYONS[k] * Math.cos(a), y = CENTRE.y + RAYONS[k] * Math.sin(a);
      cercle(ctx, x, y, 4.5, teintes(k, i), ENCRE, 1);
    }
  });
}
// Les trois premières lignes du tableau, en petit, à droite : la case de Z allumée, et celle du
// gaz noble visé cerclée de vert.
const caseDe = (z) => (z === 1 ? [0, 0] : z === 2 ? [0, 7] : z <= 10 ? [1, z - 3] : [2, z - 11]);
function petitTableau(ctx, z, accent, modele = null) {
  const x0 = 186, y0 = 118, l = 15, h = 17;
  for (let zz = 1; zz <= 18; zz++) {
    const [ligne, col] = caseDe(zz), x = x0 + col * l, y = y0 + ligne * h, allume = zz === z;
    ctx.save(); ctx.fillStyle = allume ? accent : "#f4f1ea"; ctx.fillRect(x, y, l - 1, h - 1);
    if (zz === modele) { ctx.strokeStyle = COULEURS.vert; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, l - 3, h - 3); }
    ctx.fillStyle = allume ? "#ffffff" : ENCRE_DOUCE; ctx.font = (allume ? "bold " : "") + "8px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(ELEMENTS[zz][0], x + l / 2 - 0.5, y + 11); ctx.restore();
  }
}

function dessinerLesCouches(ctx, g, m, o) {
  const c = couchesDe(m.z);
  atome(ctx, m.z, c, (k) => (k === c.length - 1 ? o.accent : ENCRE));
  texteAuHalo(ctx, ELEMENTS[m.z][0], 246, 98, { taille: 26, gras: true });
  petitTableau(ctx, m.z, o.accent);
  texteAuHalo(ctx, "les lignes 1 à 3", 186, 188, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "1"], [9 / 17, "10"], [1, "18"]]);
  texteAuHalo(ctx, o.nom ?? "le numéro Z", 40, 240, { taille: 11, alignement: "left" });
}

function dessinerLIon(ctx, g, m, o) {
  const z = m.z, ion = ionDe(z), avant = couchesDe(z);
  if (!ion) atome(ctx, z, avant, () => ENCRE);
  else if (ion.charge > 0) {
    // Les électrons perdus : des ronds vides, posés au-delà de leur ancienne couche, en haut à gauche.
    const apres = avant.slice(0, -1), r = RAYONS[avant.length - 1] + 16;
    atome(ctx, z, apres, () => ENCRE);
    // La couche quittée, en pointillés.
    ctx.save(); ctx.strokeStyle = "#c9c4b8"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(CENTRE.x, CENTRE.y, RAYONS[avant.length - 1], 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    for (let i = 0; i < ion.charge; i++) {
      const a = -Math.PI * 0.75 - i * 0.32;
      cercle(ctx, CENTRE.x + r * Math.cos(a), CENTRE.y + r * Math.sin(a), 4.5, "#ffffff", o.accent, 2);
    }
  } else {
    const apres = [...avant.slice(0, -1), avant.at(-1) - ion.charge], gardes = avant.at(-1);
    atome(ctx, z, apres, (k, i) => (k === apres.length - 1 && i >= gardes ? o.accent : ENCRE));
  }
  const symbole = ELEMENTS[z][0] + (ion ? chargeEnExposant(ion.charge) : "");
  texteAuHalo(ctx, symbole, 246, 98, { taille: 26, gras: true });
  petitTableau(ctx, z, o.accent, ion?.modele || null);
  if (ion?.modele) texteAuHalo(ctx, "en vert, son modèle", 186, 188, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "1"], [9 / 17, "10"], [1, "18"]]);
  texteAuHalo(ctx, o.nom ?? "le numéro Z", 40, 240, { taille: 11, alignement: "left" });
}

function dessinerLeCristal(ctx, g, m, o) {
  const r = o.r, plus = CATIONS[r.cation] + chargeEnExposant(r.cation), moins = ANIONS[r.anion] + chargeEnExposant(-r.anion);
  const cations = [130, 190].map((x) => ({ x, y: 100 })), anions = Array.from({ length: m.anions }, (_, k) => ({ x: 160 + (k - (m.anions - 1) / 2) * 44, y: 160 }));
  // Chaque ion positif attire chaque ion négatif : des traits fins.
  ctx.save(); ctx.strokeStyle = "#c9c4b8"; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath();
  for (const a of cations) for (const b of anions) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
  ctx.stroke(); ctx.restore();
  for (const a of cations) { cercle(ctx, a.x, a.y, 15, PROTON, ENCRE, 1.5); texteAuHalo(ctx, plus, a.x, a.y + 4, { taille: 10, gras: true, teinte: "#ffffff", halo: PROTON }); }
  for (const b of anions) { cercle(ctx, b.x, b.y, 18, COULEURS.bleu, ENCRE, 1.5); texteAuHalo(ctx, moins, b.x, b.y + 4, { taille: 10, gras: true, teinte: "#ffffff", halo: COULEURS.bleu }); }
  if (m.neutre) texteAuHalo(ctx, m.formule, 160, 216, { taille: 20, gras: true, teinte: o.accent });
  else texteAuHalo(ctx, "pas neutre", 160, 214, { taille: 13, gras: true, teinte: COULEURS.rouge });
  glissiere(ctx, g, o.s, o.accent, [[0, "1"], [0.2, "2"], [0.4, "3"], [0.6, "4"], [0.8, "5"], [1, "6"]]);
  texteAuHalo(ctx, o.nom ?? "les ions négatifs", 40, 240, { taille: 11, alignement: "left" });
}

// Le noyau : protons et neutrons en tournesol (chaque grain à 137,5° du précédent), mêlés.
function dessinerLesIsotopes(ctx, g, m, o) {
  const z = o.r.protons, total = z + m.neutrons, centre = { x: 90, y: 150 };
  for (let k = total - 1; k >= 0; k--) {
    const est = Math.floor(((k + 1) * z) / total) > Math.floor((k * z) / total), a = k * 2.39996, d = 7 * Math.sqrt(k);
    cercle(ctx, centre.x + d * Math.cos(a), centre.y + d * Math.sin(a), 6.5, est ? PROTON : NEUTRON, ENCRE, 1);
  }
  // L'écriture ᴬ_Z X : le nombre de masse en haut, le numéro atomique en bas, à gauche du symbole.
  const symbole = m.symbole, largeur = symbole.length * 44 * 0.6, gauche = 255 - largeur / 2;
  texteAuHalo(ctx, symbole, 255, 170, { taille: 44, gras: true });
  texteAuHalo(ctx, String(m.masse), gauche - 2, 136, { taille: 18, gras: true, alignement: "right", teinte: o.accent });
  texteAuHalo(ctx, String(z), gauche - 2, 176, { taille: 18, gras: true, alignement: "right" });
  cercle(ctx, 46, 212, 5, PROTON, ENCRE, 1); texteAuHalo(ctx, "proton", 55, 216, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  cercle(ctx, 112, 212, 5, NEUTRON, ENCRE, 1); texteAuHalo(ctx, "neutron", 121, 216, { taille: 10, alignement: "left", teinte: ENCRE_DOUCE });
  const iso = isotopesDe(z), n = iso.liste.length - 1;
  glissiere(ctx, g, o.s, o.accent, [[0, String(iso.de)], [1, String(iso.de + n)]]);
  texteAuHalo(ctx, o.nom ?? "les neutrons", 40, 240, { taille: 11, alignement: "left" });
}

function dessiner(ctx, g, m, o) {
  ({ couches: dessinerLesCouches, ion: dessinerLIon, cristal: dessinerLeCristal, isotopes: dessinerLesIsotopes })[o.mode](ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const ATOME = {
  monde: "atome", nom: "le monde de l'atome",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, dessiner,
};
