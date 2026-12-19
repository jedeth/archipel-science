/*
  LE TRAVAIL QUI CHAUFFE ET LE CAPTEUR (19 décembre 2026, PROCHAINE-TRANCHE.md, P5 de la première)
  ===============================================================================================
  Deux modes de plus, en paquets, branchés par brancherLesModes (commun.js) comme ceux de P3 :

    travail (chaud9, dans le monde de la matière) : l'expérience de Joule. Un poids (réglage « poids » : 5, 10 ou 20 kg)
                     tombe de 2 m et fait tourner des palettes dans un bol d'eau isolé (réglage « bol » : 250 g, 500 g ou
                     1 kg). Le curseur compte les chutes, de 0 à 20. Le compteur écrit le travail fourni, W = n m g h, et
                     l'échauffement de l'eau, ΔT = W ÷ (m c), avec c = 4 180 J/(kg·°C). Deux barres côte à côte : le
                     travail fourni et la chaleur qu'il aurait fallu pour le même échauffement. Elles sont égales.
    pont    (circuit11, dans le monde du circuit) : le pont diviseur. Une pile de 5 V, une résistance fixe R₁ de 10 kΩ, et en
                     dessous un capteur R₂ (réglage « sonde ») : une photorésistance (le curseur va de la nuit au plein
                     jour) ou une thermistance (de 0 à 100 °C). Le compteur écrit R₂ et la tension U₂ à ses bornes ; avec
                     la photorésistance, la lampe du jardin s'allume au-dessus de 2,5 V.

  L'ORIGINE DES VALEURS. ΔT et U₂ sont CALCULÉS par les lois (ΔU = W quand rien ne chauffe le bol ; U₂ = U × R₂ ÷ (R₁ + R₂)).
  Les deux capteurs suivent des lois ADMISES, aux valeurs typiques : la photorésistance passe de 100 kΩ dans le noir à 1 kΩ
  en plein jour (10 kΩ à mi-chemin : dix fois moins à chaque moitié de l'échelle de 0 à 10) ; la thermistance est une CTN
  de 10 kΩ à 25 °C, de coefficient B = 3 950 K, R = 10 kΩ × exp(B (1/T − 1/298,15 K)).
  Fonctions pures pour les calculs, essayées par travail-et-capteur.test.js ; le dessin est en bas.
*/
import { ENCRE, ENCRE_DOUCE, nombre, auCran, texteAuHalo } from "./commun.js";
import { glissiere } from "./son.js";

const VIOLET = "#4b3f8f";

// ---- Le travail qui chauffe (chaud9) -------------------------------------------------------------
export const G = 9.8, HAUTEUR_DE_CHUTE = 2, CAPACITE_DE_L_EAU = 4180, CHUTES = 20, DEPART = 20;   // °C au départ
/** Le travail de n chutes d'un poids de m kg, en joules : n m g h. */
export const travail = (n, poids) => n * poids * G * HAUTEUR_DE_CHUTE;
/** L'échauffement d'une masse d'eau (en grammes) qui reçoit W joules sans autre échange : W ÷ (m c). */
export const echauffement = (W, grammes) => W / ((grammes / 1000) * CAPACITE_DE_L_EAU);

// ---- Le pont diviseur (circuit11) ----------------------------------------------------------------
export const PILE = 5, R1 = 10;   // volts ; kΩ
/** La tension aux bornes de R₂ : U × R₂ ÷ (R₁ + R₂). */
export const pontDiviseur = (U, r1, r2) => (U * r2) / (r1 + r2);
/** La photorésistance, en kΩ, à la lumière l (de 0, la nuit, à 1, le plein jour) : 100 kΩ, 10 kΩ à mi-chemin, 1 kΩ au bout. */
export const photoresistance = (l) => 100 * 10 ** (-2 * l);
/** La thermistance CTN, en kΩ, à t °C : 10 kΩ à 25 °C, B = 3 950 K. */
export const thermistance = (t) => 10 * Math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15));
export const SEUIL_DE_LA_LAMPE = 2.5;
const CRANS_DU_PONT = 20;

// ---- Les modes, leurs réglages ----------------------------------------------------------------
const REGLAGES = { travail: ["poids", "bol"], pont: ["sonde"] };
const DEFAUTS = { travail: { poids: 10, bol: 500 }, pont: { sonde: 1 } };
const BORNES = { poids: [5, 20], bol: [250, 1000], sonde: [1, 2] };
const VALEURS = {
  poids: [{ nom: "10 kg", valeur: 10 }, { nom: "5 kg", valeur: 5 }, { nom: "20 kg", valeur: 20 }],
  bol: [{ nom: "500 g d'eau", valeur: 500 }, { nom: "250 g d'eau", valeur: 250 }, { nom: "1 kg d'eau", valeur: 1000 }],
  sonde: [{ nom: "la lumière", valeur: 1 }, { nom: "la chaleur", valeur: 2 }],
};
const MESURABLES = { travail: ["chutes", "travail", "echauffement", "temperature"], pont: ["reglage", "resistance", "tension", "allumee"] };

function regler(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }
function geometrie() { return { depart: { x: 40, y: 256 }, fin: { x: 280, y: 256 } }; }
function ajuster(r, mode, s) { return auCran(s, mode === "travail" ? CHUTES : CRANS_DU_PONT); }

export function mesuresDuTravailEtDuCapteur(r, mode, s) {
  const u = Math.min(1, Math.max(0, s));
  if (mode === "travail") {
    const chutes = Math.round(u * CHUTES), W = travail(chutes, r.poids), dT = echauffement(W, r.bol);
    return { chutes, travail: W, echauffement: dT, temperature: DEPART + dT, jauge: null,
      lignes: [chutes + (chutes > 1 ? " chutes de 2 m" : " chute de 2 m"), "travail fourni : W = " + nombre(W) + " J", "eau : " + nombre(DEPART + dT, 2) + " °C (+ " + nombre(dT, 2) + " °C)"] };
  }
  const k = Math.round(u * CRANS_DU_PONT);
  if (r.sonde === 2) {
    const t = k * 5, R = thermistance(t), U2 = pontDiviseur(PILE, R1, R);
    return { reglage: t, resistance: R, tension: U2, allumee: 0, jauge: null,
      lignes: ["thermistance à " + t + " °C", "R₂ = " + nombre(R, R < 10 ? 2 : 1) + " kΩ", "U₂ = " + nombre(U2, 2) + " V"] };
  }
  const l = k / CRANS_DU_PONT, R = photoresistance(l), U2 = pontDiviseur(PILE, R1, R), allumee = U2 > SEUIL_DE_LA_LAMPE + 1e-9 ? 1 : 0;
  return { reglage: k / 2, resistance: R, tension: U2, allumee, jauge: null,
    lignes: ["lumière : " + nombre(k / 2, k % 2 ? 1 : 0) + " sur 10", "R₂ = " + nombre(R, R < 10 ? 2 : 1) + " kΩ", "U₂ = " + nombre(U2, 2) + " V" + (allumee ? " : lampe allumée" : "")] };
}

// ---- Le dessin --------------------------------------------------------------------------------
function rect(ctx, x, y, l, h, fond, trait = ENCRE, epaisseur = 2) {
  ctx.save(); ctx.fillStyle = fond; ctx.strokeStyle = trait; ctx.lineWidth = epaisseur; ctx.fillRect(x, y, l, h); ctx.strokeRect(x, y, l, h); ctx.restore();
}
function trait(ctx, points, teinte = ENCRE, epaisseur = 2, pointilles = null) {
  ctx.save(); ctx.strokeStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineJoin = "round"; ctx.lineCap = "round"; if (pointilles) ctx.setLineDash(pointilles);
  ctx.beginPath(); points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y))); ctx.stroke(); ctx.restore();
}

function dessinerLeTravail(ctx, m, o) {
  // Le bol isolé, son eau, les palettes ; la corde sur la poulie ; le poids, en bas de sa chute.
  rect(ctx, 24, 120, 96, 78, "#ffffff");
  rect(ctx, 28, 140, 88, 54, "#d6ecf3", "#d6ecf3", 0.1);
  trait(ctx, [[72, 96], [72, 176]]); trait(ctx, [[52, 160], [92, 160]], ENCRE, 3); trait(ctx, [[58, 176], [86, 144]], ENCRE, 3);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(72, 88, 8, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
  trait(ctx, [[80, 88], [150, 74]]);
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(156, 74, 7, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
  trait(ctx, [[163, 74], [163, 190]]);
  rect(ctx, 150, 190, 26, 22, o.accent);
  trait(ctx, [[186, 104], [186, 200]], VIOLET, 1.6, [4, 3]);
  texteAuHalo(ctx, "2 m", 198, 156, { taille: 10, teinte: VIOLET, alignement: "left" });
  texteAuHalo(ctx, o.r.poids + " kg", 163, 226, { taille: 10, teinte: ENCRE_DOUCE });
  // Le thermomètre de l'eau.
  const monte = Math.min(46, m.echauffement * 10);
  rect(ctx, 104, 100, 8, 60, "#ffffff", ENCRE, 1.5);
  rect(ctx, 105, 160 - 8 - monte, 6, 8 + monte, "#d1495b", "#d1495b", 0.1);
  // Les deux barres : le travail fourni, et la chaleur du même échauffement, m c ΔT.
  const echelle = 120 / travail(CHUTES, 20), W = m.travail, Q = (m.bol ?? o.r.bol) / 1000 * CAPACITE_DE_L_EAU * m.echauffement;
  const base = 212, hW = W * echelle, hQ = Q * echelle;
  rect(ctx, 232, base - hW, 26, Math.max(0.5, hW), o.accent);
  ctx.save(); ctx.strokeStyle = VIOLET; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(266, base - hQ, 26, Math.max(0.5, hQ)); ctx.restore();
  trait(ctx, [[224, base], [300, base]], ENCRE_DOUCE, 1.2);
  texteAuHalo(ctx, "W", 245, 226, { taille: 11, gras: true });
  texteAuHalo(ctx, "m c ΔT", 279, 226, { taille: 10, teinte: VIOLET });
  texteAuHalo(ctx, (o.r.bol >= 1000 ? "1 kg" : o.r.bol + " g") + " d'eau, bol isolé", 12, 18, { taille: 12, alignement: "left", gras: true });
}

function dessinerLePont(ctx, m, o) {
  // La pile à gauche ; R₁ en haut, le capteur R₂ en bas ; le voltmètre aux bornes de R₂ ; la lampe.
  const xg = 46, xd = 126, yh = 76, yb = 214;
  trait(ctx, [[xg, yh], [xd, yh], [xd, 92]]); trait(ctx, [[xd, 124], [xd, 150]]); trait(ctx, [[xd, 182], [xd, yb], [xg, yb], [xg, 158]]); trait(ctx, [[xg, 132], [xg, yh]]);
  trait(ctx, [[xg - 12, 136], [xg + 12, 136]], ENCRE, 3); trait(ctx, [[xg - 7, 152], [xg + 7, 152]], ENCRE, 3);
  texteAuHalo(ctx, "5 V", xg - 16, 148, { taille: 10, alignement: "right" });
  rect(ctx, xd - 10, 92, 20, 32, "#ffffff"); texteAuHalo(ctx, "R₁", xd - 16, 112, { taille: 10, alignement: "right" });
  rect(ctx, xd - 10, 150, 20, 32, o.accent); texteAuHalo(ctx, "R₂", xd - 16, 170, { taille: 10, alignement: "right" });
  if (o.r.sonde === 2) trait(ctx, [[xd + 14, 178], [xd + 24, 154]], ENCRE, 1.6);
  else { trait(ctx, [[xd + 30, 140], [xd + 16, 152]], ENCRE, 1.6); trait(ctx, [[xd + 36, 148], [xd + 22, 160]], ENCRE, 1.6); }
  // Le voltmètre, branché aux bornes de R₂.
  trait(ctx, [[xd, 140], [180, 140]], ENCRE, 1.4); trait(ctx, [[xd, 196], [180, 196]], ENCRE, 1.4);
  ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(180, 168, 15, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
  trait(ctx, [[180, 140], [180, 153]], ENCRE, 1.4); trait(ctx, [[180, 183], [180, 196]], ENCRE, 1.4);
  texteAuHalo(ctx, "V", 180, 172, { taille: 12, gras: true });
  // La tension lue, en barre, de 0 à 5 V, avec le seuil de la lampe.
  const bas = 212, haut = 92, Yv = (v) => bas - ((bas - haut) * v) / PILE;
  rect(ctx, 232, Yv(m.tension), 24, Math.max(0.5, bas - Yv(m.tension)), o.accent);
  trait(ctx, [[226, bas], [262, bas]], ENCRE_DOUCE, 1.2);
  texteAuHalo(ctx, "U₂", 244, 228, { taille: 11, gras: true });
  if (o.r.sonde !== 2) {
    trait(ctx, [[222, Yv(SEUIL_DE_LA_LAMPE)], [266, Yv(SEUIL_DE_LA_LAMPE)]], VIOLET, 1.5, [4, 3]);
    texteAuHalo(ctx, "2,5 V", 270, Yv(SEUIL_DE_LA_LAMPE) + 4, { taille: 10, teinte: VIOLET, alignement: "left" });
    // La lampe du jardin.
    ctx.save(); ctx.fillStyle = m.allumee ? "#f2c14e" : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(288, 120, 10, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  texteAuHalo(ctx, o.r.sonde === 2 ? "la sonde de chaleur" : "la sonde de lumière", 12, 18, { taille: 12, alignement: "left", gras: true });
  texteAuHalo(ctx, "R₁ = 10 kΩ", 12, 35, { taille: 11, alignement: "left" });
}

export function dessinerLeTravailEtLeCapteur(ctx, g, m, o) {
  if (o.mode === "travail") dessinerLeTravail(ctx, m, o); else dessinerLePont(ctx, m, o);
  glissiere(ctx, g, o.s, o.accent);
  texteAuHalo(ctx, o.nom ?? (o.mode === "travail" ? "les chutes" : o.r.sonde === 2 ? "la température" : "la lumière"), 40, 240, { taille: 11, alignement: "left" });
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

const paquet = (mode) => ({
  modes: [mode], reglages: { [mode]: REGLAGES[mode] }, defauts: { [mode]: DEFAUTS[mode] },
  bornes: Object.fromEntries(REGLAGES[mode].map((cle) => [cle, BORNES[cle]])),
  valeurs: Object.fromEntries(REGLAGES[mode].map((cle) => [cle, VALEURS[cle]])),
  mesurables: { [mode]: MESURABLES[mode] },
  regler, mesures: mesuresDuTravailEtDuCapteur, geometrie, ajuster, dessiner: dessinerLeTravailEtLeCapteur,
});
export const PAQUET_DE_LA_MATIERE = paquet("travail");
export const PAQUET_DU_CIRCUIT = paquet("pont");

/** Où poser le curseur d'une fiche pour qu'il parte au cran « cran » (sur 20) : { x, y } dans la vue. */
export const departDuTravailEtDuCapteur = (cran = 0) => ({ x: Math.round(40 + 12 * cran), y: 256 });
