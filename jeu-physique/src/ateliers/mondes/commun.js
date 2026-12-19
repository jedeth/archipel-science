/*
  LES MONDES À CURSEUR — CE QUI LEUR EST COMMUN
  =============================================
  Les couleurs du canevas, l'écriture des nombres, et quelques calculs de géométrie que les
  mondes du circuit, de l'aimant et de l'optique (10 décembre 2026) partagent. Ce fichier ne
  dépend de rien : atelier.js et les mondes l'importent sans former de boucle.
*/

// Les couleurs des classes d'une forme, les mêmes que dans Figure.svelte (le canevas ne lit
// pas les feuilles de style). « p » et « q » prennent la couleur de l'île, donnée à part.
export const COULEURS = {
  rouge: "#d1495b", bleu: "#4a90d9", vert: "#3fae7c", jaune: "#f2c14e", gris: "#d9d5cb", eau: "#a9d8ea",
  c: "#ffffff", e: "#1f2430",
};
export const ENCRE = "#1f2430";
export const ENCRE_DOUCE = "#5c6370";
export const CUIVRE = "#c8793a";
export const COURANT = "#f2b705";        // les tirets jaunes du courant, comme sur les cartes

// Écrit un nombre à la française : la virgule, et une espace fine tous les trois chiffres.
export function nombre(x, decimales = 0) {
  const [entier, fraction] = Math.abs(x).toFixed(decimales).split(".");
  const groupe = entier.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
  return (x < 0 && Number(Math.abs(x).toFixed(decimales)) !== 0 ? "−" : "") + groupe + (fraction !== undefined ? "," + fraction : "");
}

// Une durée en secondes, écrite comme on la dit : « 0,13 s », « 1,3 s », « 8 min 20 s »,
// « 9 h 42 min », « 18 jours », « 4,2 ans ».
export function dureeLisible(secondes) {
  const s = Math.abs(secondes);
  if (s < 1) return nombre(s, 2) + " s";
  if (s < 10) return nombre(s, 1) + " s";
  if (s < 60) return nombre(s) + " s";
  if (s < 3600) { const m = Math.floor(s / 60), r = Math.round(s - 60 * m); return r === 60 ? m + 1 + " min" : m + " min" + (r > 0 ? " " + String(r).padStart(2, "0") + " s" : ""); }
  if (s < 2 * 86400) { const h = Math.floor(s / 3600), m = Math.round((s - 3600 * h) / 60); return m === 60 ? h + 1 + " h" : h + " h" + (m > 0 ? " " + String(m).padStart(2, "0") + " min" : ""); }
  if (s < 365.25 * 86400) return nombre(s / 86400) + " jours";
  return nombre(s / (365.25 * 86400), 1) + " ans";
}

// Les points d'un chemin fait de segments, et sa longueur.
export function longueurDuChemin(points) {
  let L = 0;
  for (let k = 1; k < points.length; k++) L += Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y);
  return L;
}
// Le point d'un chemin à la fraction s de sa longueur (0 au début, 1 à la fin).
export function pointDuChemin(points, s) {
  const L = longueurDuChemin(points);
  let reste = Math.min(1, Math.max(0, s)) * L;
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1], b = points[k], l = Math.hypot(b.x - a.x, b.y - a.y);
    if (reste <= l || k === points.length - 1) { const t = l > 0 ? Math.min(1, reste / l) : 0; return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }; }
    reste -= l;
  }
  return { ...points[points.length - 1] };
}
// La fraction s du point du chemin le plus proche de (x, y).
export function projeterSurLeChemin(points, x, y) {
  const L = longueurDuChemin(points);
  let meilleur = Infinity, sMeilleur = 0, fait = 0;
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1], b = points[k], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / l2)) : 0;
    const d = Math.hypot(a.x + t * dx - x, a.y + t * dy - y);
    if (d < meilleur) { meilleur = d; sMeilleur = L > 0 ? (fait + t * Math.sqrt(l2)) / L : 0; }
    fait += Math.sqrt(l2);
  }
  return sMeilleur;
}
// Arrondit s au cran le plus proche, sur n crans réguliers de 0 à 1.
export const auCran = (s, n) => (n > 0 ? Math.round(Math.min(1, Math.max(0, s)) * n) / n : s);
// Le plus proche d'une liste de valeurs.
export const lePlusProche = (x, liste) => liste.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));

// Un texte avec un halo blanc, pour rester lisible sur un fil ou un rayon.
export function texteAuHalo(ctx, texte, x, y, { gras = false, taille = 12, alignement = "center", teinte = ENCRE, halo = "#ffffff" } = {}) {
  ctx.save();
  ctx.font = (gras ? "bold " : "") + taille + "px system-ui, sans-serif";
  ctx.textAlign = alignement; ctx.lineJoin = "round";
  ctx.strokeStyle = halo; ctx.lineWidth = 4; ctx.strokeText(texte, x, y);
  ctx.fillStyle = teinte; ctx.fillText(texte, x, y);
  ctx.restore();
}

/**
 * Une suite de nombres au hasard, entre 0 et 1, qui est TOUJOURS la même pour la même graine
 * (le générateur « mulberry32 »). Les mondes du hasard et du python (9 décembre 2026) s'en
 * servent : une fiche, une photo ou un essai revoient exactement les mêmes lancers, et changer
 * de graine, c'est relancer. Math.random(), lui, change à chaque fois : impossible à vérifier.
 * Reçoit : graine, un entier.
 * Renvoie : une fonction ; chaque appel rend le nombre suivant de la suite, de 0 (compris) à 1 (exclu).
 */
export function suiteAuHasard(graine) {
  let etat = graine >>> 0;                              // un entier de 32 bits, sans signe
  return () => {
    etat = (etat + 0x6d2b79f5) >>> 0;                   // on avance d'un pas fixe…
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);               // …puis on mélange les bits, trois fois
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;       // 4 294 967 296 = 2³² : un nombre de [0 ; 1[
  };
}

/**
 * Branche des modes de plus sur un monde qui existe (19 décembre 2026, la première, P3) : le monde
 * « hote » garde son nom, ses modes et son dessin ; « paquet » apporte ses modes, avec leurs réglages,
 * leurs nombres, leurs mesures et leur dessin. Chaque fonction du monde regarde le mode : un mode du
 * paquet va au paquet, les autres vont au monde, comme avant. Le monde est changé SUR PLACE (le même
 * objet, que MONDES_A_CURSEUR range), et rendu.
 * paquet : { modes, reglages, defauts, bornes, valeurs, mesurables, regler, mesures, geometrie, ajuster,
 *            dessiner, refaire? } ; ses modes n'ont pas d'état, ne vivent pas seuls et suivent la glissière.
 */
export function brancherLesModes(hote, paquet) {
  const duPaquet = (mode) => paquet.modes.includes(mode);
  const avant = { ...hote };
  hote.modes = [...avant.modes, ...paquet.modes];
  for (const cle of ["reglages", "defauts", "bornes", "valeurs", "mesurables"]) hote[cle] = { ...avant[cle], ...paquet[cle] };
  hote.regler = (params, choisis) => (duPaquet(params.mode) ? paquet.regler(params, choisis) : avant.regler(params, choisis));
  hote.mesures = (r, mode, s, etat) => (duPaquet(mode) ? paquet.mesures(r, mode, s, etat) : avant.mesures(r, mode, s, etat));
  hote.geometrie = (r, mode) => (duPaquet(mode) ? paquet.geometrie(r, mode) : avant.geometrie(r, mode));
  hote.ajuster = (r, mode, s) => (duPaquet(mode) ? paquet.ajuster(r, mode, s) : avant.ajuster ? avant.ajuster(r, mode, s) : s);
  hote.dessiner = (ctx, g, m, o) => (duPaquet(o.mode) ? paquet.dessiner(ctx, g, m, o) : avant.dessiner(ctx, g, m, o));
  if (avant.etatDeDepart) hote.etatDeDepart = (r, mode) => (duPaquet(mode) ? {} : avant.etatDeDepart(r, mode));
  if (avant.avancer) hote.avancer = (etat, dt, contexte) => (duPaquet(contexte.mode) ? undefined : avant.avancer(etat, dt, contexte));
  if (avant.positionDuCurseur) hote.positionDuCurseur = (g, s, mode) => (duPaquet(mode) ? undefined : avant.positionDuCurseur(g, s, mode));
  if (avant.avecVolume) hote.avecVolume = (mode) => !duPaquet(mode) && avant.avecVolume(mode);
  if (paquet.refaire) hote.refaire = [...(avant.refaire ?? []), ...paquet.refaire];
  return hote;
}
