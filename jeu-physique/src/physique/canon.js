/*
  LE NOYAU DE L'ÉTABLI « LE CANON SUR LA MONTAGNE » (prototype de claude.ai du 31 décembre 2026, entré tel
  quel dans le dépôt le même jour : seuls ont changé les « export » et le calcul pas à pas, mis en commun)
  ================================================================================
  Aucun écran ici : seulement des nombres. Aucun écran du jeu n'importe encore ce fichier.

  Un modèle = deux hypothèses :
    sol        : "plat"      (le sol est un plan)            ou "rond"    (la Terre est une boule)
    pesanteur  : "uniforme"  (la même partout, 9,81 m/s²)    ou "faiblit" (en 1/r², depuis le centre)

  Les quatre lois d'accélération ci-dessous dérivent de l'énergie potentielle par kilogramme :
    plat, uniforme : U = g·y                →  a = (0 ; −g)
    plat, faiblit  : U = −g·R²/(R + y)      →  a = (0 ; −g·R²/(R + y)²)
    rond, uniforme : U = g·√(x² + y²)       →  a = −g·(x ; y)/√(x² + y²)
    rond, faiblit  : U = −g·R²/√(x² + y²)   →  a = −g·R²·(x ; y)/(x² + y²)^(3/2)
  Elles sont écrites ici à la main. Les essais (canon.test.js) les REDEMANDENT AU VRAI GIAC : il dérive
  chaque potentiel, et l'on compare ses nombres aux nôtres. Dans le jeu, Giac les fabriquera en direct
  (tranche suivante).

  Repère : l'origine est au centre de la Terre, la montagne est sur l'axe des y. Unités : mètre, seconde.
*/
import { unPas } from "./pas-a-pas.js";

export const R = 6371e3;      // rayon de la Terre, en m
export const G0 = 9.81;       // pesanteur au sol, en m/s²
export const GM = G0 * R * R; // en m³/s² : choisi pour que la loi en 1/r² redonne exactement 9,81 m/s² au sol

/** Reçoit le modèle et une position (m). Renvoie l'accélération [ax, ay] en m/s². */
export function acceleration(sol, pesanteur, x, y) {
  if (sol === "plat") {
    const g = pesanteur === "uniforme" ? G0 : GM / (y * y);   // y = R + altitude
    return [0, -g];
  }
  const r = Math.hypot(x, y);
  const g = pesanteur === "uniforme" ? G0 : GM / (r * r);
  return [-g * x / r, -g * y / r];
}

/** Reçoit le modèle et une position. Renvoie l'énergie potentielle par kilogramme, en J/kg (zéro au sol). */
export function potentiel(sol, pesanteur, x, y) {
  const d = sol === "plat" ? y : Math.hypot(x, y);            // distance qui compte : la hauteur, ou le rayon
  return pesanteur === "uniforme" ? G0 * (d - R) : GM / R - GM / d;
}

/** Reçoit le modèle et une position. Renvoie l'altitude au-dessus du sol du modèle, en m. */
export function altitude(sol, x, y) { return sol === "plat" ? y - R : Math.hypot(x, y) - R; }

/**
 * La loi du boulet, pour le calcul pas à pas. Reçoit le modèle (sol, pesanteur).
 * Renvoie la fonction état [x, y, vx, vy] → dérivée [vx, vy, ax, ay] : la position varie comme la vitesse,
 * la vitesse comme l'accélération.
 */
export function loi(sol, pesanteur) {
  return (u) => { const a = acceleration(sol, pesanteur, u[0], u[1]); return [u[2], u[3], a[0], a[1]]; };
}

/**
  Tire le boulet à l'horizontale depuis le sommet de la montagne.
  Reçoit  { sol, pesanteur, hauteur (m), vitesse (m/s), tours (facultatif : combien de tours suivre s'il ne retombe pas) }.
  Renvoie { points: [[x, y, t]…], fin, duree (s), portee (m, le long du sol), altitudeMax (m),
            angle (rad, de combien la verticale a tourné), periode (s ou null),
            energie: [départ, arrivée] en J/kg, garde: { nom, unite, valeurs: [départ, arrivée] } }.
  fin vaut "sol" (il retombe), "tour" (il revient sans toucher le sol) ou "loin" (il sort de la scène).
*/
export function tirer({ sol, pesanteur, hauteur, vitesse, tours }) {
  let e = [0, R + hauteur, vitesse, 0], t = 0, angle = 0, anglePrec = 0, altMax = hauteur, periode = null, fin = null;
  const points = [[e[0], e[1], 0]];
  const energie = (u) => (u[2] * u[2] + u[3] * u[3]) / 2 + potentiel(sol, pesanteur, u[0], u[1]);
  const garde = (u) => sol === "plat" ? u[2] : u[0] * u[3] - u[1] * u[2];   // vitesse horizontale, ou moment cinétique par kg (compté positif)
  const E0 = energie(e), K0 = Math.abs(garde(e));
  const f = loi(sol, pesanteur);
  const toursVoulus = tours || (pesanteur === "faiblit" ? 1 : 3);   // l'ellipse se referme : un tour suffit ; la rosace, non : on en montre trois
  for (let n = 0; n < 90000 && fin === null; n++) {
    // Le pas : fin près du sol, plus large quand on est loin (le mouvement y est plus lent).
    const h = sol === "plat" ? 0.25 : 0.5 * Math.pow(Math.hypot(e[0], e[1]) / R, 1.5);
    let suivant = unPas(f, e, h);
    if (altitude(sol, suivant[0], suivant[1]) < 0) {
      // Il a traversé le sol pendant ce pas : on cherche l'instant du contact par dichotomie.
      let bas = 0, haut = h;
      for (let i = 0; i < 40; i++) { const m = (bas + haut) / 2; const u = unPas(f, e, m); if (altitude(sol, u[0], u[1]) > 0) bas = m; else haut = m; }
      suivant = unPas(f, e, bas); t += bas; e = suivant; fin = "sol";
    } else { t += h; e = suivant; }
    if (sol === "rond") {
      let a = Math.atan2(e[0], e[1]), d = a - anglePrec;
      if (d < -Math.PI) d += 2 * Math.PI; if (d > Math.PI) d -= 2 * Math.PI;
      const avant = angle; angle += d; anglePrec = a;
      if (periode === null && avant < 2 * Math.PI && angle >= 2 * Math.PI) periode = t - h * (angle - 2 * Math.PI) / d;
      if (fin === null && angle >= 2 * Math.PI * toursVoulus) fin = "tour";
      if (fin === null && Math.hypot(e[0], e[1]) > 15 * R) fin = "loin";
    }
    altMax = Math.max(altMax, altitude(sol, e[0], e[1]));
    points.push([e[0], e[1], t]);
  }
  if (fin === null) fin = "loin";
  const portee = sol === "plat" ? e[0] : R * angle;
  const angleTourne = sol === "plat" ? Math.atan2(e[0], R) : angle;   // au sol plat : l'angle qu'aurait tourné la vraie verticale
  return {
    points, fin, duree: t, portee, altitudeMax: altMax, angle: angleTourne, periode,
    energie: [E0, energie(e)],
    garde: sol === "plat"
      ? { nom: "la vitesse horizontale", unite: "m/s", valeurs: [K0, Math.abs(garde(e))] }
      : { nom: "le moment cinétique par kilogramme", unite: "m²/s", valeurs: [K0, Math.abs(garde(e))] },
  };
}

/** Les réponses exactes, quand elles existent. Reçoit { sol, pesanteur, hauteur, vitesse }. Renvoie un objet, ou null. */
export function exact({ sol, pesanteur, hauteur, vitesse }) {
  if (sol === "plat" && pesanteur === "uniforme") {
    const duree = Math.sqrt(2 * hauteur / G0);               // h = g·t²/2
    return { sorte: "parabole", duree, portee: vitesse * duree };
  }
  if (sol === "rond" && pesanteur === "faiblit") {
    const r0 = R + hauteur, inverse = 2 / r0 - vitesse * vitesse / GM;   // 1/a, d'après l'énergie
    if (inverse <= 0) return { sorte: "liberation" };
    const a = 1 / inverse, perigee = Math.min(r0, 2 * a - r0);
    return { sorte: "ellipse", demiGrandAxe: a, periode: 2 * Math.PI * Math.sqrt(a * a * a / GM), touche: perigee < R };
  }
  return null;
}

/** Les repères d'une montagne de hauteur h (m) : vitesse de l'orbite ronde, vitesse de libération, pesanteur là-haut. */
export function reperes(hauteur) {
  const r = R + hauteur;
  return { orbiteRonde: Math.sqrt(GM / r), liberation: Math.sqrt(2 * GM / r), pesanteur: GM / (r * r), part: (R / r) * (R / r) };
}

/**
  Compare un tir à celui du modèle complet : de combien le résultat change-t-il ?
  Reçoit deux tirs. Renvoie { sorte, ecart } :
    sorte "portee"  : les deux retombent, ecart = écart relatif des portées ;
    sorte "periode" : les deux tournent, ecart = écart relatif des durées d'un tour ;
    sorte "nature"  : l'un retombe et l'autre non (ou l'un s'éloigne), ecart = Infinity.
*/
export function comparer(tir, complet) {
  if (tir.fin === "sol" && complet.fin === "sol") return { sorte: "portee", ecart: Math.abs(tir.portee / complet.portee - 1) };
  if (tir.fin === "tour" && complet.fin === "tour") return { sorte: "periode", ecart: Math.abs(tir.periode / complet.periode - 1) };
  return { sorte: "nature", ecart: Infinity };
}

/**
  Ce qui se passe physiquement pendant le tir du modèle complet : la cause de l'écart.
  Reçoit ce tir. Renvoie { verticale: degrés dont la verticale a tourné, pesanteur: part (0 à 1) dont elle a faibli }.
*/
export function jauges(tirComplet) {
  const r = R + tirComplet.altitudeMax;
  return { verticale: tirComplet.angle * 180 / Math.PI, pesanteur: 1 - (R / r) * (R / r) };
}

/** Au-delà de 1 % d'écart avec le modèle complet, un modèle est sorti de son domaine. */
export const SEUIL = 0.01;
