/*
  LE MONDE DE L'AIMANT (10 décembre 2026, pour « L'aimant » au collège)
  ====================================================================
  Un monde sans moteur physique : le premier corps est un CURSEUR (un disque) qu'on traîne, un
  compteur écrit les mesures en haut à droite. Trois modes, un par étape :

    fil    : vue de dessus, un fil tendu du sud au nord, à 1 cm au-dessus de la table ; on
             traîne une boussole d'ouest en est, sous le fil (ou posée dessus). Le champ du fil,
             20 × I × h ÷ r² en microteslas, s'ajoute à celui de la Terre (20 µT vers le nord) :
             l'aiguille tourne, d'autant plus qu'on est près du fil, de l'autre côté si on
             retourne le courant ou si on passe au-dessus (Ørsted, 1820) ;
    moteur : une bobine entre deux aimants, qui devient un aimant quand le courant passe et se
             tourne pour s'aligner ; le curseur règle le courant (0 à 2 A). Avec le collecteur,
             le courant s'inverse à chaque demi-tour et elle tourne sans fin ; sans lui, elle
             oscille et s'arrête alignée. On voit ses pôles changer de côté ;
    bobine : l'aimant, traîné vers une bobine reliée à une lampe. La tension vaut N × dΦ/dt :
             elle naît du MOUVEMENT (la vitesse du doigt), change de signe quand l'aimant
             repart, et vaut 0 s'il ne bouge pas. Plus de spires, plus vite : la lampe s'allume.

  Le moteur et la bobine ont un état (l'angle et la vitesse de la bobine ; la vitesse de
  l'aimant, la tension) que avancer() fait vivre entre deux images.
*/
import { ENCRE, ENCRE_DOUCE, CUIVRE, COURANT, COULEURS, nombre, auCran, texteAuHalo } from "./commun.js";

const MODES = ["fil", "moteur", "bobine"];
const REGLAGES = { fil: ["courant", "position"], moteur: ["collecteur", "sens"], bobine: ["spires"] };
const DEFAUTS = {
  fil: { courant: 1, position: 1, intensite: 5, hauteur: 1, terre: 20 },     // sens, dessous (1) ou dessus (−1), A, cm, µT
  moteur: { collecteur: 1, sens: 1, max: 2 },                                // avec (1) ou sans (0), pile (1 ou −1), A au plus
  bobine: { spires: 500, seuil: 1.5 },                                       // spires, V pour allumer la lampe
};
const BORNES = { courant: [-1, 1], position: [-1, 1], intensite: [0.5, 20], hauteur: [0.5, 5], terre: [5, 60], collecteur: [0, 1], sens: [-1, 1], max: [0.5, 5], spires: [10, 5000], seuil: [0.2, 10] };
const VALEURS = {
  courant: [{ nom: "coupé", valeur: 0 }, { nom: "vers le nord", valeur: 1 }, { nom: "vers le sud", valeur: -1 }],
  position: [{ nom: "sous le fil", valeur: 1 }, { nom: "sur le fil", valeur: -1 }],
  collecteur: [{ nom: "avec", valeur: 1 }, { nom: "sans", valeur: 0 }],
  sens: [{ nom: "dans un sens", valeur: 1 }, { nom: "retournée", valeur: -1 }],
  spires: [{ nom: "100", valeur: 100 }, { nom: "500", valeur: 500 }, { nom: "1 000", valeur: 1000 }],
};
const MESURABLES = { fil: ["angle", "champ"], moteur: ["vitesse", "intensite"], bobine: ["lampe", "crete"] };

// ---- Les calculs ----------------------------------------------------------------------
export const FIL = { x: 190, y0: 34, y1: 272, axe: 170, gauche: 40, droite: 300, pxParCm: 10 };
/**
 * Le champ horizontal d'un fil au niveau de la boussole, en microteslas.
 * Reçoit : I en ampères, h la hauteur du fil au-dessus de la boussole et dx le décalage sur le
 *          côté, en centimètres. Renvoie : 20 × I × h ÷ (h² + dx²) (2·10⁻⁷ I ÷ r, sa part horizontale).
 */
export const champDuFil = (I, h, dx) => (20 * I * h) / (h * h + dx * dx);
/**
 * L'angle de l'aiguille, en degrés, compté depuis le nord, positif vers l'est.
 * Reçoit : est, le champ vers l'est (µT) ; terre, celui de la Terre vers le nord (µT).
 */
export const angleDeLAiguille = (est, terre = 20) => (Math.atan2(est, terre) * 180) / Math.PI;

// Le moteur : la bobine (moment d'inertie 1) reçoit K × I × sin, et frotte en − c × ω.
export const K_DU_MOTEUR = 19.74, FROTTEMENT_DU_MOTEUR = 2;   // à 1 A, avec le collecteur : 60 tours par minute
export function pasDuMoteur(etat, I, r, h) {
  let p;
  if (r.collecteur > 0) p = Math.sin(etat.angle) >= 0 ? -r.sens : r.sens;     // le collecteur inverse le courant à chaque demi-tour
  else p = r.sens;
  const couple = -K_DU_MOTEUR * I * p * Math.sin(etat.angle) - FROTTEMENT_DU_MOTEUR * etat.omega;
  etat.omega += couple * h;
  etat.angle += etat.omega * h;
  etat.polarite = p;
  etat.vitesse = (etat.vitesse ?? 0) + (etat.omega - (etat.vitesse ?? 0)) * (1 - Math.exp(-h / 0.6));
  return etat;
}
export const toursParMinute = (omega) => (omega * 60) / (2 * Math.PI);

// La bobine : le flux d'un aimant à u rayons de la bobine, et sa pente ; la tension N × dΦ/dt.
export const BOBINE = { centre: 222, axe: 150, rayonPx: 30, depart: 50, pxParCm: 10 };
export const FLUX_DE_L_AIMANT = 1.05e-4;     // Wb, l'aimant au creux de la bobine
const penteDuFlux = (u) => -3 * u * Math.pow(1 + u * u, -2.5);
/** Le flux de l'aimant dans une spire, en webers, quand il est en x (pixels). */
export const fluxDeLAimant = (x) => FLUX_DE_L_AIMANT * Math.pow(1 + ((x - BOBINE.centre) / BOBINE.rayonPx) ** 2, -1.5);
/**
 * La tension aux bornes de la bobine, en volts.
 * Reçoit : spires ; x, où est l'aimant (pixels) ; v, sa vitesse (pixels par seconde, vers la bobine si positive).
 * Renvoie : − N × dΦ/dt, avec Φ = Φ₀ ÷ (1 + u²)^1,5 et u = (x − centre) ÷ rayon.
 */
export function tensionDeLaBobine(spires, x, v) {
  const u = (x - BOBINE.centre) / BOBINE.rayonPx, a = (BOBINE.rayonPx / BOBINE.pxParCm) / 100;   // le rayon en mètres
  return -spires * FLUX_DE_L_AIMANT * (penteDuFlux(u) / a) * (v / (BOBINE.pxParCm * 100));
}

function reglages(params, choisis = {}) { return { ...DEFAUTS[params.mode], ...params, ...choisis }; }

function mesures(r, mode, s, etat = {}) {
  if (mode === "fil") {
    const x = FIL.gauche + s * (FIL.droite - FIL.gauche), dx = (x - FIL.x) / FIL.pxParCm;
    const champ = r.courant === 0 ? 0 : champDuFil(r.intensite, r.hauteur, dx);
    const est = -r.courant * r.position * champ, angle = angleDeLAiguille(est, r.terre);
    const ou = Math.abs(dx) < 0.25 ? "juste " + (r.position > 0 ? "sous" : "sur") + " le fil" : "à " + nombre(Math.abs(dx), 1) + " cm du fil, " + (dx < 0 ? "à l'ouest" : "à l'est");
    const aiguille = Math.abs(angle) < 0.5 ? "l'aiguille : vers le nord" : "l'aiguille : " + nombre(Math.abs(angle)) + "° vers " + (angle > 0 ? "l'est" : "l'ouest");
    return { angle, champ, dx, jauge: null, lignes: [r.courant === 0 ? "courant : coupé" : "courant : " + nombre(r.intensite) + " A vers le " + (r.courant > 0 ? "nord" : "sud"), ou, "champ du fil : " + nombre(champ, champ < 10 ? 1 : 0) + " µT", aiguille] };
  }
  if (mode === "moteur") {
    const intensite = Math.round(s * r.max * 10) / 10, vitesse = toursParMinute(etat.vitesse ?? 0);
    const arrete = Math.abs(vitesse) < 3;
    return { intensite, vitesse, jauge: null, lignes: ["courant : " + nombre(intensite, 1) + " A", arrete ? "la bobine : arrêtée" : nombre(Math.abs(vitesse)) + " tours par minute",
      arrete ? (r.collecteur > 0 ? "pas assez de courant" : "sans collecteur, elle s'aligne") : vitesse < 0 ? "sens des aiguilles d'une montre" : "sens inverse des aiguilles"] };
  }
  // bobine
  const v = etat.vitesse ?? 0, crete = etat.crete ?? 0, lampe = crete >= r.seuil ? 1 : 0;
  return { vitesse: Math.abs(v) / 1000, tension: etat.tension ?? 0, crete, lampe, jauge: { valeur: etat.tension ?? 0, min: -3, max: 3, unite: "V" },
    lignes: [Math.abs(v) < 20 ? "l'aimant : immobile" : "l'aimant : " + nombre(Math.abs(v) / 1000, 1) + " m/s", "spires : " + nombre(r.spires), "tension : " + nombre(crete, 1) + " V", "la lampe : " + (lampe ? "allumée" : "éteinte")] };
}

function geometrie(r, mode) {
  if (mode === "fil") return { depart: { x: FIL.gauche, y: FIL.axe }, fin: { x: FIL.droite, y: FIL.axe } };
  if (mode === "moteur") return { depart: { x: 40, y: 254 }, fin: { x: 280, y: 254 }, centre: { x: 160, y: 140 } };
  return { depart: { x: BOBINE.depart, y: BOBINE.axe }, fin: { x: BOBINE.centre, y: BOBINE.axe } };
}
function ajuster(r, mode, s) { return mode === "moteur" ? auCran(s, r.max * 10) : s; }
function etatDeDepart(r, mode) { return mode === "moteur" ? { angle: Math.PI / 2, omega: 0, vitesse: 0, polarite: r.collecteur > 0 ? -r.sens : r.sens } : mode === "bobine" ? { vitesse: 0, tension: 0, crete: 0, avant: null, flux: null } : {}; }

function avancer(etat, dt, { r, mode, s, g }) {
  const h = dt / 1000;
  etat.tirets = ((etat.tirets ?? 0) + h * 70) % 1600;
  if (mode === "moteur") pasDuMoteur(etat, Math.round(s * r.max * 10) / 10, r, h);
  if (mode === "bobine") {
    // La tension vient de la variation du flux entre deux pas (− N × ΔΦ ÷ Δt), et non de la pente
    // au point d'arrivée : un geste vif peut sauter d'une image à l'autre par-dessus la zone où
    // le flux change le plus, et la tension doit l'avoir vu passer. Lissée sur 12 ms, comme une
    // aiguille qui a un peu d'inertie ; la crête retombe en 0,4 s.
    const x = g.depart.x + s * (g.fin.x - g.depart.x), flux = fluxDeLAimant(x);
    const brute = etat.avant === null || etat.avant === undefined ? 0 : (x - etat.avant) / h;
    const fem = etat.flux === null || etat.flux === undefined ? 0 : (-r.spires * (flux - etat.flux)) / h;
    etat.avant = x; etat.flux = flux;
    etat.vitesse += (brute - etat.vitesse) * (1 - Math.exp(-h / 0.05));
    etat.tension += (fem - etat.tension) * (1 - Math.exp(-h / 0.012));
    etat.crete = Math.max(Math.abs(etat.tension), (etat.crete ?? 0) * Math.exp(-h / 0.4));
  }
}

// ---- Le dessin ------------------------------------------------------------------------
function boussole(ctx, x, y, R, angle, accent) {
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, R, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
  for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; ctx.beginPath(); ctx.moveTo(x + (R - 2) * Math.cos(a), y + (R - 2) * Math.sin(a)); ctx.lineTo(x + (R - (k % 4 === 0 ? 7 : 4)) * Math.cos(a), y + (R - (k % 4 === 0 ? 7 : 4)) * Math.sin(a)); ctx.stroke(); }
  ctx.translate(x, y); ctx.rotate((angle * Math.PI) / 180);
  ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.moveTo(0, -R + 6); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, R - 6); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
}
function dessinerLeFil(ctx, g, m, o) {
  const r = o.r, x = g.depart.x + o.s * (g.fin.x - g.depart.x), y = g.depart.y;
  // La table, le nord.
  ctx.save(); ctx.fillStyle = "#f6f1e7"; ctx.fillRect(0, 0, o.LARGEUR, o.HAUTEUR); ctx.restore();
  o.outils.fleche(ctx, 26, 92, 26, 52, ENCRE_DOUCE, 2.5);
  texteAuHalo(ctx, "nord", 26, 106, { taille: 11, teinte: ENCRE_DOUCE });
  const leFil = () => {
    ctx.save(); ctx.strokeStyle = CUIVRE; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(FIL.x, FIL.y0); ctx.lineTo(FIL.x, FIL.y1); ctx.stroke();
    if (r.courant !== 0) { ctx.strokeStyle = COURANT; ctx.lineWidth = 3; ctx.setLineDash([6, 12]); ctx.lineDashOffset = r.courant * (o.etat.tirets ?? 0); ctx.beginPath(); ctx.moveTo(FIL.x, FIL.y0); ctx.lineTo(FIL.x, FIL.y1); ctx.stroke(); }
    ctx.restore();
    texteAuHalo(ctx, "le fil", FIL.x + 8, FIL.y1 - 8, { taille: 11, teinte: ENCRE_DOUCE, alignement: "left" });
    if (r.courant !== 0) o.outils.fleche(ctx, FIL.x + 16, r.courant > 0 ? 124 : 84, FIL.x + 16, r.courant > 0 ? 84 : 124, COULEURS.rouge, 2.5);
  };
  // Sous le fil, la boussole est dessinée d'abord ; sur le fil, après lui.
  if (r.position > 0) { boussole(ctx, x, y, 24, m.angle, o.accent); leFil(); }
  else { leFil(); boussole(ctx, x, y, 24, m.angle, o.accent); }
  o.outils.ecrireLeNom(ctx, o.nom ?? "la boussole", x, y, 24);
}
function dessinerLeMoteur(ctx, g, m, o) {
  const r = o.r, { x: cx, y: cy } = g.centre, etat = o.etat;
  // Les deux aimants fixes, et leur champ, du nord vers le sud.
  ctx.save();
  ctx.fillStyle = COULEURS.rouge; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.fillRect(16, cy - 36, 46, 72); ctx.strokeRect(16, cy - 36, 46, 72);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(258, cy - 36, 46, 72); ctx.strokeRect(258, cy - 36, 46, 72);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 18px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("N", 39, cy + 6);
  ctx.fillStyle = ENCRE; ctx.fillText("S", 281, cy + 6);
  ctx.restore();
  for (const dy of [-26, 26]) o.outils.fleche(ctx, 70, cy + dy, 250, cy + dy, "#c9c4b8", 1.5, true);
  // La bobine : une barre qui tourne, son pôle nord en rouge. Le collecteur change ses pôles de côté.
  const a = etat.angle ?? Math.PI / 2, nordDevant = (etat.polarite ?? 1) > 0, L = 62;
  const ux = Math.cos(a), uy = -Math.sin(a);
  ctx.save();
  ctx.lineCap = "butt"; ctx.lineWidth = 22;
  ctx.strokeStyle = nordDevant ? COULEURS.rouge : "#ffffff"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + L * ux, cy + L * uy); ctx.stroke();
  ctx.strokeStyle = nordDevant ? "#ffffff" : COULEURS.rouge; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - L * ux, cy - L * uy); ctx.stroke();
  ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); const nx = -uy * 11, ny = ux * 11;
  ctx.moveTo(cx + L * ux + nx, cy + L * uy + ny); ctx.lineTo(cx - L * ux + nx, cy - L * uy + ny); ctx.lineTo(cx - L * ux - nx, cy - L * uy - ny); ctx.lineTo(cx + L * ux - nx, cy + L * uy - ny); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = CUIVRE; ctx.lineWidth = 1.5;
  for (let k = -5; k <= 5; k++) { if (k === 0) continue; const px = cx + (k * L / 6) * ux, py = cy + (k * L / 6) * uy; ctx.beginPath(); ctx.moveTo(px + nx, py + ny); ctx.lineTo(px - nx, py - ny); ctx.stroke(); }
  if (m.intensite > 0) {
    ctx.fillStyle = nordDevant ? "#ffffff" : ENCRE; ctx.font = "bold 13px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("N", cx + (L - 12) * ux * (nordDevant ? 1 : -1), cy + (L - 12) * uy * (nordDevant ? 1 : -1) + 5);
  }
  ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  texteAuHalo(ctx, "la bobine", cx, cy + 84, { taille: 11, teinte: ENCRE_DOUCE });
  // La glissière du courant.
  const { depart: d, fin: f } = g, x = d.x + o.s * (f.x - d.x);
  ctx.save();
  ctx.strokeStyle = "#d9d5cb"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(f.x, f.y); ctx.stroke();
  ctx.strokeStyle = o.accent; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(x, d.y); ctx.stroke();
  ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const [t, texte] of [[0, "0 A"], [0.5, "1 A"], [1, "2 A"]]) ctx.fillText(texte, d.x + t * (f.x - d.x), d.y + 22);
  ctx.fillStyle = o.accent; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, d.y, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
  texteAuHalo(ctx, o.nom ?? "le courant", 30, 238, { taille: 11, alignement: "left" });
}
function dessinerLaBobine(ctx, g, m, o) {
  const r = o.r, x = g.depart.x + o.s * (g.fin.x - g.depart.x), y = BOBINE.axe, R = BOBINE.rayonPx;
  const n = r.spires >= 1000 ? 14 : r.spires >= 500 ? 10 : 5, x0 = BOBINE.centre - 30, x1 = BOBINE.centre + 30;
  // Les fils vers la lampe ; la lampe, qui brille selon la tension.
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0, y + R); ctx.lineTo(x0, 238); ctx.lineTo(262, 238); ctx.moveTo(x1, y + R); ctx.lineTo(x1, 222); ctx.lineTo(290, 222); ctx.lineTo(290, 238); ctx.stroke();
  ctx.restore();
  const eclat = Math.min(1.5, m.crete / r.seuil);
  ctx.save();
  if (eclat >= 1) { const halo = ctx.createRadialGradient(276, 238, 4, 276, 238, 34); halo.addColorStop(0, "rgba(255, 214, 80, .95)"); halo.addColorStop(1, "rgba(255, 214, 80, 0)"); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(276, 238, 34, 0, 2 * Math.PI); ctx.fill(); }
  ctx.fillStyle = eclat >= 1 ? "#fff3c4" : eclat > 0.3 ? "#fbf3dc" : "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(276, 238, 12, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = eclat >= 1 ? "#e65100" : ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(268, 246); ctx.lineTo(284, 230); ctx.moveTo(268, 230); ctx.lineTo(284, 246); ctx.stroke();
  ctx.restore();
  texteAuHalo(ctx, "la lampe", 276, 268, { taille: 11, teinte: ENCRE_DOUCE });
  // L'arrière des spires, l'aimant, puis l'avant des spires : l'aimant entre dans la bobine.
  const spire = (moitie) => { ctx.save(); ctx.strokeStyle = CUIVRE; ctx.lineWidth = 3; if (moitie === "avant") ctx.globalAlpha = 0.55; for (let k = 0; k < n; k++) { const sx = x0 + (k + 0.5) * (60 / n); ctx.beginPath(); ctx.ellipse(sx, y, 6, R, 0, moitie === "arriere" ? -Math.PI / 2 : Math.PI / 2, moitie === "arriere" ? Math.PI / 2 : (3 * Math.PI) / 2); ctx.stroke(); } ctx.restore(); };
  spire("arriere");
  ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 30, y - 11, 30, 22); ctx.strokeRect(x - 30, y - 11, 30, 22);
  ctx.fillStyle = COULEURS.rouge; ctx.fillRect(x, y - 11, 30, 22); ctx.strokeRect(x, y - 11, 30, 22);
  ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = ENCRE; ctx.fillText("S", x - 15, y + 5); ctx.fillStyle = "#ffffff"; ctx.fillText("N", x + 15, y + 5);
  ctx.restore();
  spire("avant");
  texteAuHalo(ctx, "la bobine", BOBINE.centre, y - R - 10, { taille: 11, teinte: ENCRE_DOUCE });
  o.outils.ecrireLeNom(ctx, o.nom ?? "l'aimant", x, y, R + 2);
  o.outils.jauge(ctx, m.jauge);
}
function dessiner(ctx, g, m, o) {
  if (o.mode === "fil") dessinerLeFil(ctx, g, m, o);
  else if (o.mode === "moteur") dessinerLeMoteur(ctx, g, m, o);
  else dessinerLaBobine(ctx, g, m, o);
  o.outils.ecrireLesLignes(ctx, m.lignes);
}

export const AIMANT = {
  monde: "aimant", nom: "le monde de l'aimant",
  modes: MODES, reglages: REGLAGES, defauts: DEFAUTS, bornes: BORNES, valeurs: VALEURS, mesurables: MESURABLES,
  regler: reglages, mesures, geometrie, ajuster, avancer, dessiner, etatDeDepart,
};
