/*
  LE MONDE DU SON (14 décembre 2026, pour l'île « Le tambour » en seconde)
  =========================================================================
  Un monde sans moteur, comme l'optique, le circuit et le mouvement : le premier corps est un
  CURSEUR (un disque) qu'on traîne sur une glissière, en bas, et un compteur écrit les mesures en
  haut à droite. Cinq modes, un par étape du lycée :

    periode  (tambour2) : l'écran d'un oscilloscope, 10 ms de large, un carreau pour 1 ms. Le
                          signal d'une note pure (le diapason à 440 Hz, une note grave à 220 Hz,
                          une note aiguë à 880 Hz). Le curseur déplace un marqueur, de 0 à 10 ms par
                          crans de 0,05 ms : on le pose à la fin d'un motif, ou de quatre, et on lit
                          la durée. Le compteur ne dit ni la période ni la fréquence : on les trouve.
    retard   (tambour3) : un claquement près d'un premier micro ; le second, qu'on éloigne de 0 à
                          400 m, mètre par mètre. Un front d'onde file de l'un à l'autre, et l'écran
                          montre les deux signaux, décalés du retard Δt = d ÷ v. Le compteur écrit la
                          distance et le retard (au millième de seconde), pas la vitesse. La vitesse
                          du son dans l'air : v = 331,3 + 0,606 × θ (m/s, θ en °C) : 331 m/s à 0 °C,
                          343 m/s à 20 °C, 353 m/s à 35 °C.
    decibels (tambour4) : une échelle des niveaux sonores, de 0 à 130 dB, et des sources
                          identiques (1, 2, 4, 10, 20, 100, 1 000, et jusqu'au million). Ensemble,
                          n sources font L + 10 × log(n) : deux, + 3 dB ; dix, + 10 dB ; un million,
                          + 60 dB. Le réglage choisit le niveau d'une source : une conversation
                          (60 dB), un chuchotement (30 dB), une tondeuse (90 dB).
    spectre  (tambour5) : en haut, 5 ms du signal d'un instrument qui joue le la (440 Hz) ; en bas,
                          son spectre, une barre par harmonique (440, 880, 1 320 Hz…), de 0 à
                          4 000 Hz. Le curseur promène un repère sur le spectre, par 10 Hz. Les
                          dosages sont SIMPLIFIÉS, mais justes dans l'allure : le diapason, une
                          seule barre (un son pur) ; la flûte, presque seule (deux petites
                          harmoniques, 18 % et 7 %) ; le piano, toute une famille qui décroît ; le violon, des
                          harmoniques en 1/n, comme un signal en dents de scie.
    audible  (tambour7) : une frise des fréquences, de 1 Hz à 1 MHz, à l'échelle des zéros (40
                          pixels par puissance de dix) ; les infrasons sous 20 Hz, les ultrasons
                          au-dessus de 20 000 Hz ; une bande par oreille, toutes « environ » : toi à
                          15 ans (20 à 20 000 Hz), à 60 ans (20 à 12 000 Hz), le chien (65 à
                          45 000 Hz), l'éléphant (16 à 10 000 Hz), et les cris de la chauve-souris
                          (20 000 à 120 000 Hz). Le curseur choisit une fréquence parmi 1, 2, 3, 5
                          de chaque puissance de dix ; le compteur dit si c'est un infrason, un son
                          audible ou un ultrason, et si l'oreille choisie l'entend.
  Les fonctions de calcul sont pures, essayées par son.test.js.
*/
import { ENCRE, ENCRE_DOUCE, COULEURS, nombre, auCran, texteAuHalo } from "./commun.js";

const MODES = ["periode", "retard", "decibels", "spectre", "audible"];
const REGLAGES = { periode: ["note"], retard: ["degres"], decibels: ["source"], spectre: ["instrument"], audible: ["oreille"] };
const DEFAUTS = {
  periode: { note: 440, ecran: 10 },                 // Hz ; ms sur la largeur de l'écran
  retard: { degres: 20, portee: 400 },               // °C ; m, le second micro au plus loin
  decibels: { source: 60 },                          // dB, une source seule
  spectre: { instrument: 1, fondamentale: 440 },     // 1 la flûte, 2 le piano, 3 le diapason, 4 le violon ; Hz
  audible: { oreille: 1 },                           // 1 toi à 15 ans, 2 à 60 ans, 3 le chien, 4 l'éléphant
};
const BORNES = { note: [20, 2000], ecran: [1, 100], degres: [-20, 50], portee: [50, 2000], source: [0, 130], instrument: [1, 4], fondamentale: [50, 1000], oreille: [1, 4] };
const VALEURS = {
  note: [{ nom: "le diapason", valeur: 440 }, { nom: "note grave", valeur: 220 }, { nom: "note aiguë", valeur: 880 }],
  degres: [{ nom: "à 20 °C", valeur: 20 }, { nom: "à 0 °C", valeur: 0 }, { nom: "à 35 °C", valeur: 35 }],
  source: [{ nom: "conversation", valeur: 60 }, { nom: "chuchotement", valeur: 30 }, { nom: "tondeuse", valeur: 90 }],
  instrument: [{ nom: "la flûte", valeur: 1 }, { nom: "le piano", valeur: 2 }, { nom: "le diapason", valeur: 3 }, { nom: "le violon", valeur: 4 }],
  oreille: [{ nom: "toi, à 15 ans", valeur: 1 }, { nom: "à 60 ans", valeur: 2 }, { nom: "le chien", valeur: 3 }, { nom: "l'éléphant", valeur: 4 }],
};
const MESURABLES = {
  periode: ["marqueur", "periode", "frequence"],
  retard: ["distance", "retard", "vitesse"],
  decibels: ["sources", "niveau"],
  spectre: ["frequence", "amplitude", "rang"],
  audible: ["frequence", "entend", "domaine"],
};

// ---- Les calculs ----------------------------------------------------------------------

// La vitesse du son dans l'air, en m/s, à θ degrés Celsius.
export const vitesseDuSon = (degres) => 331.3 + 0.606 * degres;
// Le niveau de n sources identiques qui jouent ensemble, en dB.
export const niveauDeNSources = (niveau, n) => niveau + 10 * Math.log10(n);
// Les nombres de sources que propose le curseur.
export const SOURCES = [1, 2, 4, 10, 20, 100, 1000, 10000, 100000, 1000000];
// Le dosage des harmoniques de chaque instrument : la hauteur de la barre de rang 1, 2, 3…
export const HARMONIQUES = {
  1: [1, 0.18, 0.07],
  2: [1, 0.7, 0.5, 0.35, 0.3, 0.2, 0.15, 0.1, 0.08],
  3: [1],
  4: [1, 0.5, 0.33, 0.25, 0.2, 0.17, 0.14, 0.12, 0.11],
};
// Ce qu'entend chaque oreille, en Hz, et comment le dire.
export const OREILLES = {
  1: { qui: "toi, à 15 ans", de: 20, a: 20000, oui: "tu l'entends", non: "tu ne l'entends pas" },
  2: { qui: "à 60 ans", de: 20, a: 12000, oui: "on l'entend", non: "on ne l'entend plus" },
  3: { qui: "le chien", de: 65, a: 45000, oui: "il l'entend", non: "il ne l'entend pas" },
  4: { qui: "l'éléphant", de: 16, a: 10000, oui: "il l'entend", non: "il ne l'entend pas" },
};
// Les cris de la chauve-souris, dessinés sur la frise sans être une oreille à choisir.
export const CRIS_DE_LA_CHAUVE_SOURIS = { de: 20000, a: 120000 };
// Les fréquences du curseur : 1, 2, 3 et 5 de chaque puissance de dix, de 1 Hz à 1 MHz.
export const FREQUENCES = (() => {
  const f = [];
  for (let p = 0; p < 6; p++) for (const c of [1, 2, 3, 5]) f.push(c * 10 ** p);
  f.push(1e6);
  return f;
})();
// Le domaine d'une fréquence : −1 un infrason, 0 un son audible, 1 un ultrason.
export const domaineDuSon = (f) => (f < 20 ? -1 : f > 20000 ? 1 : 0);
// La place d'une fréquence sur la frise (0 à 1) : 1 Hz à gauche, 1 MHz à droite.
export const sDeLaFrequence = (f) => Math.log10(f) / 6;
const frequenceDuCurseur = (s) => FREQUENCES.reduce((a, b) => (Math.abs(sDeLaFrequence(b) - s) < Math.abs(sDeLaFrequence(a) - s) ? b : a));
// Le rang de l'harmonique sous le repère f (0 s'il n'y a pas de barre).
export function rangSousLeRepere(f, fondamentale, instrument) {
  const k = Math.round(f / fondamentale), dosage = HARMONIQUES[instrument] ?? HARMONIQUES[1];
  return k >= 1 && k <= dosage.length && Math.abs(f - k * fondamentale) < 1e-6 ? k : 0;
}

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) {
  if (mode === "periode") return auCran(s, r.ecran * 20);
  if (mode === "retard") return auCran(s, r.portee);
  if (mode === "decibels") return auCran(s, SOURCES.length - 1);
  if (mode === "spectre") return auCran(s, 400);
  return sDeLaFrequence(frequenceDuCurseur(s));
}
function etatDeDepart() { return { temps: 0 }; }
function avancer(etat, dt) { etat.temps = (etat.temps ?? 0) + dt / 1000; }

function mesures(r, mode, s) {
  const t = Math.min(1, Math.max(0, s));
  if (mode === "periode") {
    const marqueur = Math.round(t * r.ecran * 20) / 20;
    return { marqueur, periode: 1000 / r.note, frequence: r.note, jauge: null,
      lignes: ["marqueur : " + nombre(marqueur, 2) + " ms", "un carreau : 1 ms"] };
  }
  if (mode === "retard") {
    const distance = Math.round(t * r.portee), vitesse = vitesseDuSon(r.degres), retard = distance / vitesse;
    return { distance, retard, vitesse, jauge: null,
      lignes: ["second micro : " + nombre(distance) + " m", "retard : " + nombre(retard, 3) + " s", "air à " + nombre(r.degres) + " °C"] };
  }
  if (mode === "decibels") {
    const sources = SOURCES[Math.round(t * (SOURCES.length - 1))], niveau = niveauDeNSources(r.source, sources);
    return { sources, niveau, jauge: null,
      lignes: ["sources identiques : " + nombre(sources), "chacune : " + nombre(r.source) + " dB", "ensemble : " + nombre(niveau) + " dB"] };
  }
  if (mode === "spectre") {
    const frequence = Math.round(t * 400) * 10, rang = rangSousLeRepere(frequence, r.fondamentale, r.instrument);
    const amplitude = rang ? HARMONIQUES[r.instrument][rang - 1] : 0;
    return { frequence, rang, amplitude, jauge: null,
      lignes: ["repère : " + nombre(frequence) + " Hz", rang ? "hauteur de la barre : " + nombre(amplitude * 100) + " %" : "pas de barre ici"] };
  }
  const frequence = frequenceDuCurseur(t), oreille = OREILLES[r.oreille] ?? OREILLES[1];
  const entend = frequence >= oreille.de && frequence <= oreille.a ? 1 : 0, domaine = domaineDuSon(frequence);
  return { frequence, entend, domaine, jauge: null,
    lignes: ["fréquence : " + nombre(frequence) + " Hz", ["un infrason", "un son audible", "un ultrason"][domaine + 1], oreille.qui + " : " + (entend ? oreille.oui : oreille.non)] };
}

// ---- Le dessin ------------------------------------------------------------------------

export function glissiere(ctx, g, s, accent, etiquettes = []) {
  const { depart: a, fin: b } = g;
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.strokeStyle = accent; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + s * (b.x - a.x), a.y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const [u, texte] of etiquettes) {
    const x = a.x + u * (b.x - a.x);
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, a.y + 7); ctx.lineTo(x, a.y + 12); ctx.stroke();
    ctx.fillText(texte, x, a.y + 23);
  }
  const x = a.x + s * (b.x - a.x);
  ctx.fillStyle = accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, a.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
}
const ECRAN = "#16241f", GRILLE = "rgba(190, 230, 210, 0.18)", TRACE = "#7ef0b8";
// Un écran d'oscilloscope : le fond, la grille (colonnes et lignes), le cadre.
function ecran(ctx, x0, y0, largeur, hauteur, colonnes, lignes) {
  ctx.save(); ctx.fillStyle = ECRAN; ctx.fillRect(x0, y0, largeur, hauteur);
  ctx.strokeStyle = GRILLE; ctx.lineWidth = 1; ctx.beginPath();
  for (let k = 1; k < colonnes; k++) { const x = x0 + (k * largeur) / colonnes; ctx.moveTo(x, y0); ctx.lineTo(x, y0 + hauteur); }
  for (let k = 1; k < lignes; k++) { const y = y0 + (k * hauteur) / lignes; ctx.moveTo(x0, y); ctx.lineTo(x0 + largeur, y); }
  ctx.stroke(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0, largeur, hauteur); ctx.restore();
}
// Une courbe y(x), tracée point par point de x0 à x1.
function courbe(ctx, x0, x1, y, teinte, epaisseur = 2) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.beginPath();
  for (let x = x0; x <= x1 + 1e-9; x += 0.5) { if (x === x0) ctx.moveTo(x, y(x)); else ctx.lineTo(x, y(x)); }
  ctx.stroke(); ctx.restore();
}

// La période : l'écran (x de 40 à 280 pour 0 à 10 ms, 24 pixels par ms), le signal, le marqueur.
function dessinerLaPeriode(ctx, g, m, o) {
  const r = o.r, X0 = 40, L = 240, Y0 = 64, H = 144, cy = Y0 + H / 2, parMs = L / r.ecran;
  ecran(ctx, X0, Y0, L, H, r.ecran, 6);
  const xm = X0 + m.marqueur * parMs;
  ctx.save(); ctx.fillStyle = "rgba(126, 240, 184, 0.14)"; ctx.fillRect(X0, Y0, xm - X0, H); ctx.restore();
  courbe(ctx, X0, X0 + L, (x) => cy - 48 * Math.sin((2 * Math.PI * ((x - X0) / parMs) * r.note) / 1000), TRACE);
  ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xm, Y0 - 4); ctx.lineTo(xm, Y0 + H + 4); ctx.stroke(); ctx.restore();
  texteAuHalo(ctx, "0", X0, Y0 + H + 14, { taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, nombre(r.ecran / 2) + " ms", X0 + L / 2, Y0 + H + 14, { taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, nombre(r.ecran) + " ms", X0 + L, Y0 + H + 14, { taille: 10, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? "le marqueur", 40, 240, { taille: 11, alignement: "left" });
}

// Un pic sur une trace : un claquement, une oscillation brève qui s'amortit.
function pic(x) { return (u) => (u < x ? 0 : -16 * Math.exp(-(u - x) / 4) * Math.sin((u - x) * 1.3)); }
// Le retard : en haut, la scène (le claquement, les deux micros, le front du son) ; en bas, l'écran
// à deux traces, de 0 à 1,25 s (192 pixels par seconde).
function dessinerLeRetard(ctx, g, m, o) {
  const r = o.r, sol = 112, x2 = 40 + (240 * m.distance) / r.portee;
  ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(16, sol); ctx.lineTo(304, sol); ctx.stroke(); ctx.restore();
  // Le front du son : un arc qui part du claquement, à l'échelle de la scène, en temps réel.
  const tau = (o.etat?.temps ?? 0) % 1.6, rayon = (240 * m.vitesse * tau) / r.portee;
  if (rayon > 2 && rayon < 250) {
    ctx.save(); ctx.beginPath(); ctx.rect(16, 64, 290, sol - 64); ctx.clip();
    ctx.strokeStyle = o.accent; ctx.globalAlpha = 1 - rayon / 300; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(40, 98, rayon, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.restore();
  }
  // Les deux mains qui claquent (deux palettes), et les micros : une tête ronde sur un pied.
  ctx.save(); ctx.fillStyle = "#c9a26b"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.2;
  ctx.fillRect(22, 84, 6, 20); ctx.strokeRect(22, 84, 6, 20); ctx.fillRect(30, 84, 6, 20); ctx.strokeRect(30, 84, 6, 20); ctx.restore();
  for (const x of [44, x2 + 4]) {
    ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, sol); ctx.lineTo(x, 96); ctx.stroke();
    ctx.fillStyle = "#4a5160"; ctx.beginPath(); ctx.arc(x, 92, 5, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  }
  texteAuHalo(ctx, "micro 1", 44, sol + 13, { taille: 10, teinte: ENCRE_DOUCE });
  if (x2 - 40 >= 44) texteAuHalo(ctx, "micro 2", x2 + 4, sol + 13, { taille: 10, teinte: ENCRE_DOUCE });
  else texteAuHalo(ctx, "micro 2", x2 + 12, 80, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  // L'écran : deux traces, le micro 1 en haut, le micro 2 en bas.
  const X0 = 40, L = 240, Y0 = 134, H = 88, parS = L / 1.25, ya = Y0 + 24, yb = Y0 + 64, xa = X0 + 2, xb = X0 + 2 + m.retard * parS;
  ecran(ctx, X0, Y0, L, H, 5, 2);
  courbe(ctx, X0, X0 + L, (x) => ya + pic(xa)(x), TRACE);
  courbe(ctx, X0, X0 + L, (x) => yb + (xb <= X0 + L ? pic(xb)(x) : 0), TRACE);
  texteAuHalo(ctx, "micro 1", X0 + L - 4, ya - 8, { taille: 10, teinte: "#cfe9dc", halo: ECRAN, alignement: "right" });
  // « micro 2 » à droite, sauf quand le pic y arrive : alors à gauche.
  if (xb > X0 + 150) texteAuHalo(ctx, "micro 2", X0 + 4, yb - 10, { taille: 10, teinte: "#cfe9dc", halo: ECRAN, alignement: "left" });
  else texteAuHalo(ctx, "micro 2", X0 + L - 4, yb - 10, { taille: 10, teinte: "#cfe9dc", halo: ECRAN, alignement: "right" });
  if (m.distance > 0 && xb <= X0 + L) {
    ctx.save(); ctx.strokeStyle = o.accent; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xa, yb + 14); ctx.moveTo(xb, yb - 18); ctx.lineTo(xb, yb + 14); ctx.stroke(); ctx.restore();
    if (xb - xa > 24) texteAuHalo(ctx, "Δt", (xa + xb) / 2, yb + 18, { taille: 11, gras: true, teinte: "#ffe7a8", halo: ECRAN });
  }
  texteAuHalo(ctx, "0", X0, Y0 + H + 13, { taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "0,5 s", X0 + 0.5 * parS, Y0 + H + 13, { taille: 10, teinte: ENCRE_DOUCE });
  texteAuHalo(ctx, "1 s", X0 + parS, Y0 + H + 13, { taille: 10, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent, [[0, "0"], [0.25, "100"], [0.5, "200"], [0.75, "300"], [1, "400 m"]]);
}

// Un petit haut-parleur : une caisse et un cône.
function hautParleur(ctx, x, y, teinte) {
  ctx.save(); ctx.fillStyle = teinte; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.rect(x, y + 4.5, 5, 8); ctx.moveTo(x + 5, y + 4.5); ctx.lineTo(x + 12, y); ctx.lineTo(x + 12, y + 17); ctx.lineTo(x + 5, y + 12.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
// Les décibels : à gauche, l'échelle (0 à 130 dB, 1,2 pixel par dB) ; à droite, les sources.
const REPERES_DU_BRUIT = [[0, "0 : le plus faible"], [30, "30 : chuchotement"], [60, "60 : conversation"], [90, "90 : tondeuse"], [110, "110 : concert"], [120, "120 : douleur"]];
function dessinerLesDecibels(ctx, g, m, o) {
  const x = 52, bas = 222, parDb = 1.2, y = (db) => bas - db * parDb;
  ctx.save(); ctx.fillStyle = "#efe9dc"; ctx.fillRect(x - 6, y(130), 12, 130 * parDb);
  ctx.fillStyle = "rgba(214, 69, 80, 0.25)"; ctx.fillRect(x - 6, y(130), 12, (130 - 85) * parDb);
  ctx.fillStyle = o.accent; ctx.fillRect(x - 4, y(Math.min(130, m.niveau)), 8, Math.min(130, m.niveau) * parDb);
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.2; ctx.strokeRect(x - 6, y(130), 12, 130 * parDb);
  ctx.strokeStyle = o.accent; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 10, y(m.niveau)); ctx.lineTo(x + 12, y(m.niveau)); ctx.stroke(); ctx.restore();
  for (const [db, texte] of REPERES_DU_BRUIT) {
    ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 6, y(db)); ctx.lineTo(x + 11, y(db)); ctx.stroke(); ctx.restore();
    texteAuHalo(ctx, texte, x + 14, y(db) + 4, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  }
  texteAuHalo(ctx, "risque", x, y(130) - 4, { taille: 9, teinte: COULEURS.rouge });
  // Les sources : une par haut-parleur jusqu'à 20 ; au-delà, 20 dessinés et le compte.
  const dessines = Math.min(20, m.sources);
  for (let k = 0; k < dessines; k++) hautParleur(ctx, 176 + (k % 10) * 13.5, 80 + Math.floor(k / 10) * 24, "#e6c25c");
  if (m.sources > 20) texteAuHalo(ctx, "… " + nombre(m.sources) + " en tout", 306, 144, { taille: 11, gras: true, alignement: "right" });
  const etiquettes = SOURCES.map((n, k) => [k / (SOURCES.length - 1), n >= 10000 ? "10" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[Math.round(Math.log10(n))] : nombre(n)]);
  glissiere(ctx, g, o.s, o.accent, etiquettes);
  texteAuHalo(ctx, o.nom ?? "les sources", 40, 240, { taille: 11, alignement: "left" });
}

// Le spectre : en haut, 5 ms du signal (48 pixels par ms) ; en bas, les barres, de 0 à 4 000 Hz
// (0,06 pixel par Hz), juste au-dessus de la glissière.
function dessinerLeSpectre(ctx, g, m, o) {
  const r = o.r, dosage = HARMONIQUES[r.instrument] ?? HARMONIQUES[1];
  const X0 = 40, L = 240, Y0 = 62, H = 66, cy = Y0 + H / 2;
  ecran(ctx, X0, Y0, L, H, 5, 2);
  const signal = (tms) => dosage.reduce((somme, a, k) => somme + a * Math.sin((2 * Math.PI * (k + 1) * r.fondamentale * tms) / 1000), 0);
  let plusHaut = 0;
  for (let u = 0; u <= 5; u += 0.01) plusHaut = Math.max(plusHaut, Math.abs(signal(u)));
  courbe(ctx, X0, X0 + L, (x) => cy - (30 * signal((x - X0) / 48)) / plusHaut, TRACE);
  texteAuHalo(ctx, "le signal, 1 ms par carreau", X0, Y0 - 6, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  const axe = 212, haut = 64, xf = (f) => X0 + f * 0.06;
  texteAuHalo(ctx, "le spectre", X0, axe - haut - 8, { taille: 10, teinte: ENCRE_DOUCE, alignement: "left" });
  dosage.forEach((a, k) => {
    const f = (k + 1) * r.fondamentale;
    if (f > 4000) return;
    ctx.save(); ctx.fillStyle = m.rang === k + 1 ? o.accent : "#8a93a3"; ctx.fillRect(xf(f) - 3, axe - a * haut, 6, a * haut); ctx.restore();
  });
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0, axe); ctx.lineTo(X0 + L, axe); ctx.stroke();
  ctx.strokeStyle = o.accent; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(xf(m.frequence), axe - haut - 2); ctx.lineTo(xf(m.frequence), axe); ctx.stroke(); ctx.restore();
  for (const f of [0, 1000, 2000, 3000, 4000]) texteAuHalo(ctx, f === 4000 ? "4 000 Hz" : nombre(f), xf(f), axe + 12, { taille: 10, teinte: ENCRE_DOUCE });
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? "le repère", 40, 241, { taille: 11, alignement: "left" });
}

// L'audible : la frise de 1 Hz à 1 MHz (40 pixels par puissance de dix), les deux domaines hors
// de l'oreille teintés, une bande par oreille et les cris de la chauve-souris.
function dessinerLAudible(ctx, g, m, o) {
  const r = o.r, X0 = 40, xf = (f) => X0 + 40 * Math.log10(f), haut = 64, axe = 202;
  ctx.save(); ctx.fillStyle = "rgba(80, 130, 200, 0.14)"; ctx.fillRect(X0, haut, xf(20) - X0, axe - haut);
  ctx.fillStyle = "rgba(150, 90, 190, 0.14)"; ctx.fillRect(xf(20000), haut, X0 + 240 - xf(20000), axe - haut); ctx.restore();
  texteAuHalo(ctx, "infrasons", (X0 + xf(20)) / 2, axe - 6, { taille: 10, teinte: "#35608f", halo: "#eef3fa" });
  texteAuHalo(ctx, "ultrasons", (xf(20000) + X0 + 240) / 2, axe - 6, { taille: 10, teinte: "#6b3f8c", halo: "#f4eef8" });
  const bandes = [...[1, 2, 3, 4].map((k) => ({ ...OREILLES[k], cle: k })), { qui: "cris de chauve-souris", ...CRIS_DE_LA_CHAUVE_SOURIS, cle: 0 }];
  bandes.forEach((b, k) => {
    const y = 84 + k * 22, choisie = b.cle === r.oreille, x1 = xf(b.de), x2 = xf(b.a);
    ctx.save(); ctx.fillStyle = choisie ? o.accent : b.cle === 0 ? "#b48fcf" : "#a7adb8"; ctx.fillRect(x1, y, x2 - x1, 7); ctx.restore();
    const largeur = b.qui.length * 10 * (choisie ? 0.6 : 0.56);
    if (x1 + 1 + largeur <= 312) texteAuHalo(ctx, b.qui, x1 + 1, y - 4, { taille: 10, gras: choisie, alignement: "left", teinte: choisie ? ENCRE : ENCRE_DOUCE });
    else texteAuHalo(ctx, b.qui, x2, y - 4, { taille: 10, gras: choisie, alignement: "right", teinte: choisie ? ENCRE : ENCRE_DOUCE });
  });
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0, axe); ctx.lineTo(X0 + 240, axe); ctx.stroke();
  ctx.strokeStyle = o.accent; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(xf(m.frequence), haut); ctx.lineTo(xf(m.frequence), axe); ctx.stroke(); ctx.restore();
  // Une graduation par puissance de dix ; un nombre une fois sur deux, pour qu'ils ne se touchent pas.
  ["1 Hz", "", "100 Hz", "", "10\u202f000 Hz", "", "1 MHz"].forEach((texte, p) => {
    ctx.save(); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0 + 40 * p, axe); ctx.lineTo(X0 + 40 * p, axe + 4); ctx.stroke(); ctx.restore();
    if (texte) texteAuHalo(ctx, texte, X0 + 40 * p, axe + 15, { taille: 10, teinte: ENCRE_DOUCE });
  });
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? "la fréquence", 40, 240, { taille: 11, alignement: "left" });
}

function dessiner(ctx, g, m, o) {
  ({ periode: dessinerLaPeriode, retard: dessinerLeRetard, decibels: dessinerLesDecibels, spectre: dessinerLeSpectre, audible: dessinerLAudible })[o.mode](ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const SON = {
  monde: "son", nom: "le monde du son",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, etatDeDepart, avancer, dessiner,
};
