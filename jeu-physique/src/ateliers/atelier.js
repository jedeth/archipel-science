/*
  L'ATELIER — LA LOGIQUE SANS ÉCRAN
  =================================
  Un atelier est une figure du moule qu'on MANIPULE (6 décembre 2026, décision de Jérôme :
  la physique et la chimie du collège se jouent dans des ateliers, pas dans des dessins).
  Le joueur attrape un corps du doigt et le lance ; un moteur physique (matter.js) le fait
  glisser, rebondir, se cogner ; le téléphone vibre au choc.

  Comme les autres figures, un atelier est une DONNÉE écrite dans la fiche :

    {
      type: "atelier",
      vue: [320, 220],                      // la taille du dessin, comme un dessin libre
      sol: { frottement: 0.02 },            // ce qui freine (0 : rien ; 0,1 : la moquette)
      corps: [                              // ce qu'on peut attraper (1 à 8)
        { id: "palet", forme: "disque", x: 80, y: 110, r: 16, masse: 1, classe: "p", nom: "le palet" },
        { id: "mur", forme: "boite", x: 300, y: 110, largeur: 10, hauteur: 80, fixe: true, classe: "gris" },
        { id: "balle", forme: "disque", x: 200, y: 110, r: 11, masse: 1, attrapable: false },   // bouge, mais ne se prend pas au doigt
      ],
      cibles: [{ id: "but", x: 260, y: 110, r: 28, classe: "jaune", nom: "la cible" }],   // 0 à 3
      poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "vers le nord" }],   // des forces toutes prêtes,
                                            // appliquées ensemble par le bouton « Pousser » (0 à 3)
      reglages: [{ cle: "frottement", nom: "Le sol", valeurs: [{ nom: "glace", valeur: 0.002 }, …] }],  // 0 à 2
      trace: true,                          // garder la trace du premier corps, tous les dixièmes de seconde
      objectif: { corps: "palet", cible: "but", mode: "passer" },   // facultatif : ce qu'il faut réussir
      poulies: { main: "main", charge: "seau", mobile: true, course: 200, plafond: 20 },   // facultatif :
                                            // une corde qui va de la charge à la main, par une poulie fixe
                                            // (et une poulie mobile sur la charge si « mobile ») ; on tire
                                            // la main vers le bas, la charge monte (voir § poulies)
      alt: "…",                             // la description, pour qui ne voit pas
    }

  LE MONDE VU DE CÔTÉ (7 décembre 2026, pour « La chute ») : monde: "cote". La pesanteur tire
  vers le bas, un sol ferme la vue en bas, le plafond est une vue plus haut (une balle lancée
  en l'air sort et revient). 100 pixels valent 1 m (PIXELS_PAR_METRE) : 1 pixel, 1 cm.

    {
      type: "atelier", monde: "cote", vue: [320, 280],
      pesanteur: 9.8,                       // en m/s² (9,8 la Terre, 1,6 la Lune) ; 9,8 si rien
      decor: "herbe",                       // le sol dessiné : "gris" (rien), "herbe", "eau"
      sol: { frottement: 0 },               // de côté, c'est l'AIR qui freine (0 si rien)
      corps: [
        { id: "planche", forme: "boite", x: 160, y: 236, largeur: 300, hauteur: 10, angle: 5.7, fixe: true, classe: "jaune" },
                                            // angle : en degrés, le bout droit descend si positif
        { id: "bille", forme: "disque", x: 22, pose: "planche", r: 9, tenu: true, classe: "rouge", nom: "la bille" },
                                            // pose : posée sur le dessus de cette boîte fixe (y se calcule) ;
                                            // tenu : retenue en l'air jusqu'au bouton « Lâcher »
        { id: "bateau", forme: "boite", x: 80, y: 217, largeur: 110, hauteur: 22, fixe: true, vitesse: 80 },
                                            // vitesse : en pixels par seconde, le corps avance tout seul
                                            // (sans physique : il est posé plus loin à chaque image, et
                                            // s'arrête au bord de la vue)
        { id: "mat", forme: "boite", x: 80, y: 146, largeur: 6, hauteur: 120, fixe: true, suit: "bateau" },
                                            // suit : avance avec ce corps ; un corps tenu qui suit part
                                            // avec sa vitesse quand on le lâche
      ],
      cibles: [{ id: "pied", x: 94, y: 198, r: 14, suit: "bateau", nom: "le pied du mât" }],   // suit : idem
      trace: { chaque: 500, repere: "bateau" },   // une marque toutes les 500 ms ; « repere » : les marques
                                            // sont gardées PAR RAPPORT à ce corps (vue du bateau)
      compteur: "ecarts",                   // en haut à droite : t, et les écarts entre marques en cm ;
                                            // "vitesses" : et l'écart divisé par le temps, en cm/s
      reglages: [{ cle: "angle", corps: "planche", nom: "La pente", valeurs: [{ nom: "douce", valeur: 5.7 }, …] }],
                                            // de côté : "pesanteur" (Terre / Lune si rien), "angle" et
                                            // "vitesse" d'un corps (tout est remis en place au changement)
      alt: "…",
    }

  La bille glisse sans frotter sur la planche (le moteur fait des polygones, qui ne roulent
  pas bien) : elle est seulement DESSINÉE qui tourne. Son mouvement est celui du plan incliné
  sans frottement : d = ½ a t², a = g sin(angle).

  LE MONDE D'UN ASTRE (7 décembre 2026, pour « Le ciel ») : monde: "astre". Un astre rond au
  milieu attire tout vers son centre, en 1/d² : à la distance d de son centre, la pesanteur
  vaut g × (r/d)². Pas de bords : un boulet lancé trop fort s'en va pour de bon.

    {
      type: "atelier", monde: "astre", vue: [320, 280],
      astre: { x: 160, y: 150, r: 64, g: 99, nom: "la Terre" },   // g : la pesanteur à la surface, en
                                            // pixels par seconde carrée (99 : une orbite basse en 6 s)
      corps: [{ id: "boulet", forme: "disque", x: 160, y: 70, r: 5, tenu: true, classe: "e", nom: "le boulet" }],
      tir: { corps: "boulet", dx: 1, dy: 0, vitesse: 54 },   // le bouton « Tirer » lance ce corps dans cette
                                            // direction, à « vitesse » pixels par seconde ; un canon
                                            // est dessiné là où il part
      reglages: [{ cle: "tir", nom: "Le tir", valeurs: [{ nom: "3 km/s", valeur: 27 }, …] }],   // la vitesse du tir
                                            // (les noms disent l'échelle de la vraie Terre) ;
                                            // "distance" avec « corps » : à combien de rayons du
                                            // centre le corps est posé (tout est remis en place)
      compteur: "pesanteur",                // en haut à droite : la distance du premier corps au centre
                                            // en rayons, et la pesanteur « g ÷ … » ; une flèche sur
                                            // le corps montre la force
      trace: { chaque: 200 },
      alt: "…",
    }

  Une poussée est une force pendant un court instant : elle donne au corps un élan dx, dy
  DIVISÉ PAR SA MASSE (une masse de 2 part deux fois moins vite). Deux poussées sur deux
  corps différents (Nour pousse Elias, Elias pousse Nour) se dessinent chacune sur son corps.

  Les poulies : la main (un corps non fixe) ne bouge que de haut en bas, sur « course »
  pixels sous son point de départ ; la charge monte d'autant (une poulie fixe) ou de moitié
  (une poulie mobile en plus). 100 pixels valent 1 m : l'atelier affiche la corde tirée et la
  montée de la charge. Aucune physique : la charge suit la main.

  Ce fichier ne dessine rien et ne connaît pas matter.js : il range ce qui se calcule et se
  vérifie sans écran. Atelier.svelte fait le reste. Vérifié par atelier.test.js.
*/
import { CLASSES } from "../episodes/moule/moule.js";

// Les sols proposés par défaut quand un réglage « frottement » ne donne pas ses valeurs.
export const SOLS = [
  { nom: "glace", valeur: 0.002 },
  { nom: "parquet", valeur: 0.02 },
  { nom: "moquette", valeur: 0.08 },
];
// Les pesanteurs proposées par défaut par un réglage « pesanteur », en m/s².
export const PESANTEURS = [
  { nom: "Terre", valeur: 9.8 },
  { nom: "Lune", valeur: 1.6 },
];
// Les valeurs qu'un réglage prend s'il ne donne pas les siennes.
export const VALEURS_PAR_DEFAUT = { frottement: SOLS, pesanteur: PESANTEURS };
// Les clés de réglage, et ce qu'elles touchent : le monde entier, ou un corps.
export const REGLAGES = ["frottement", "pesanteur", "angle", "vitesse", "tir", "distance"];
const REGLAGES_D_UN_CORPS = ["angle", "vitesse", "distance"];
const REGLAGES_DE_COTE = ["pesanteur", "angle", "vitesse"];
const REGLAGES_D_UN_ASTRE = ["tir", "distance"];
// Les sols dessinés du monde de côté.
export const DECORS = ["gris", "herbe", "eau"];

// Les couleurs des classes d'une forme, les mêmes que dans Figure.svelte (le canevas ne lit
// pas les feuilles de style). « p » et « q » prennent la couleur de l'île, donnée à part.
export const COULEURS = {
  rouge: "#d1495b", bleu: "#4a90d9", vert: "#3fae7c", jaune: "#f2c14e", gris: "#d9d5cb", eau: "#a9d8ea",
  c: "#ffffff", e: "#1f2430",
};
export const ENCRE = "#1f2430";
export const ENCRE_DOUCE = "#5c6370";
export const SOMME = "#e65100";          // la flèche somme, comme sur le ressort (--fleche-somme)

/**
 * La couleur de remplissage d'une classe.
 * Reçoit : classe ("p", "rouge"…), accent (la couleur de l'île).
 * Renvoie : une couleur CSS.
 */
export function couleur(classe, accent) {
  if (classe === "p") return accent;
  if (classe === "q") return "#e8e8e8";    // approché : l'île en clair se calcule mal sans CSS
  return COULEURS[classe] ?? accent;
}

// Un corps est-il dans sa cible ? Le centre du corps à moins du rayon de la cible.
export function estDansLaCible(corps, cible) {
  const dx = corps.x - cible.x, dy = corps.y - cible.y;
  return Math.sqrt(dx * dx + dy * dy) <= cible.r;
}

/**
 * La somme de plusieurs poussées.
 * Reçoit : poussees, [{ corps, dx, dy }, …] ; corps, facultatif : ne compter que les poussées sur ce corps.
 * Renvoie : { dx, dy }.
 */
export function sommeDesPoussees(poussees, corps) {
  return poussees
    .filter((p) => corps === undefined || p.corps === corps)
    .reduce((somme, p) => ({ dx: somme.dx + p.dx, dy: somme.dy + p.dy }), { dx: 0, dy: 0 });
}

/**
 * L'élan qu'une poussée donne à un corps : la même poussée fait partir une masse double
 * deux fois moins vite.
 * Reçoit : poussee, { dx, dy } ; masse, celle du corps (1 si la fiche n'en donne pas).
 * Renvoie : { vx, vy }, la vitesse gagnée.
 */
export function elanDUnePoussee(poussee, masse = 1) {
  return { vx: poussee.dx / masse, vy: poussee.dy / masse };
}

// L'échelle des poulies et du monde de côté : 100 pixels pour un mètre, donc 1 pixel par centimètre.
export const PIXELS_PAR_METRE = 100;

/**
 * L'échelle de pesanteur à donner au moteur pour qu'un corps tombe comme dans la vraie vie.
 * Reçoit : pesanteur, en m/s² (9,8 sur Terre).
 * Renvoie : « gravity.scale » de matter.js (l'accélération en pixels par milliseconde carrée).
 */
export function echelleDeLaPesanteur(pesanteur) {
  return (pesanteur * PIXELS_PAR_METRE) / 1e6;
}

/**
 * Où poser un disque sur le dessus d'une boîte penchée, pour qu'il la touche sans s'y enfoncer.
 * Reçoit : disque, { x, r } ; planche, { x, y, largeur, hauteur, angle } (angle en degrés,
 *          le bout droit descend si positif).
 * Renvoie : y, le centre du disque.
 */
export function poseSurLaPlanche(disque, planche) {
  const theta = ((planche.angle ?? 0) * Math.PI) / 180;
  const dessus = planche.y + (disque.x - planche.x) * Math.tan(theta) - planche.hauteur / 2 / Math.cos(theta);
  return dessus - disque.r / Math.cos(theta);
}

/**
 * La pesanteur d'un astre à une distance de son centre, et la direction vers le centre.
 * Reçoit : astre, { x, y, r, g } ; position, { x, y } du corps.
 * Renvoie : { a, ux, uy, rapport } : l'accélération en pixels par seconde carrée, le vecteur
 *           unitaire vers le centre, et « rapport » = (d / r)², ce par quoi g est divisé.
 */
export function pesanteurDeLAstre(astre, position) {
  const dx = astre.x - position.x, dy = astre.y - position.y;
  const d = Math.max(1e-6, Math.hypot(dx, dy));
  const rapport = (d / astre.r) ** 2;
  return { a: astre.g / rapport, ux: dx / d, uy: dy / d, rapport, d };
}

/**
 * La vitesse qu'il faut, à une distance du centre, pour tourner en rond sans tomber ni s'éloigner.
 * Reçoit : astre, { r, g } ; d, la distance au centre.
 * Renvoie : des pixels par seconde.
 */
export function vitesseDOrbite(astre, d) {
  return Math.sqrt((astre.g * astre.r * astre.r) / d);
}

/**
 * L'intervalle entre deux marques de la trace.
 * Reçoit : trace, true ou { chaque } (en millisecondes).
 * Renvoie : des millisecondes (100 si la fiche ne dit rien).
 */
export function intervalleDeLaTrace(trace) {
  return trace && typeof trace === "object" && trace.chaque !== undefined ? trace.chaque : 100;
}

/**
 * Les écarts entre marques successives de la trace : le chemin fait d'une image à l'autre.
 * Reçoit : marques, [{ x, y }, …].
 * Renvoie : des pixels, donc des centimètres (une liste plus courte d'un).
 */
export function ecartsDeLaTrace(marques) {
  return marques.slice(1).map((m, i) => Math.hypot(m.x - marques[i].x, m.y - marques[i].y));
}

/**
 * Les vitesses d'une image à l'autre : l'écart divisé par le temps.
 * Reçoit : marques, [{ x, y }, …] ; chaque, l'intervalle en millisecondes.
 * Renvoie : des centimètres par seconde.
 */
export function vitessesDeLaTrace(marques, chaque) {
  return ecartsDeLaTrace(marques).map((ecart) => (ecart * 1000) / chaque);
}

/**
 * Où en sont la corde et la charge, pour une main tirée vers le bas.
 * Reçoit : poulies, { mobile, course } ; yMain, où est la main ; departMain, où elle était ;
 *          departCharge, où était la charge.
 * Renvoie : { yMain, yCharge, tiree, montee } : la main remise dans sa course, la charge qui
 *           la suit (de moitié avec une poulie mobile), la corde tirée et la montée, en mètres.
 */
export function chargeDesPoulies(poulies, yMain, departMain, departCharge) {
  const course = Math.min(poulies.course, Math.max(0, yMain - departMain));
  const rapport = poulies.mobile ? 2 : 1;
  return {
    yMain: departMain + course,
    yCharge: departCharge - course / rapport,
    tiree: course / PIXELS_PAR_METRE,
    montee: course / rapport / PIXELS_PAR_METRE,
  };
}

/**
 * La vitesse d'un lancer, lue sur les derniers passages du doigt.
 * Reçoit : passages, [{ x, y, t }, …] (t en millisecondes), les plus récents en dernier ;
 *          plafond, la vitesse maximale, en pixels par milliseconde.
 * Renvoie : { vx, vy } en pixels par milliseconde (0 si le doigt s'est arrêté avant de lâcher).
 */
export function vitesseDuLancer(passages, plafond = 1.6) {
  if (passages.length < 2) return { vx: 0, vy: 0 };
  const dernier = passages[passages.length - 1];
  // On remonte au plus 80 ms en arrière : c'est le geste de la fin qui compte.
  let premier = dernier;
  for (let i = passages.length - 2; i >= 0 && dernier.t - passages[i].t <= 80; i--) premier = passages[i];
  const dt = dernier.t - premier.t;
  if (dt <= 0) return { vx: 0, vy: 0 };
  let vx = (dernier.x - premier.x) / dt, vy = (dernier.y - premier.y) / dt;
  const v = Math.sqrt(vx * vx + vy * vy);
  if (v > plafond) { vx *= plafond / v; vy *= plafond / v; }
  return { vx, vy };
}

// Dit si une valeur est un texte non vide d'au plus « max » caractères.
const estUnTexte = (valeur, max) => typeof valeur === "string" && valeur.trim().length > 0 && valeur.length <= max;
const estUnNombre = (valeur) => typeof valeur === "number" && Number.isFinite(valeur);

/**
 * Contrôle un atelier écrit dans une fiche.
 * Reçoit : figure, la donnée (voir en tête de fichier).
 * Renvoie : la liste des erreurs, en français (vide si tout va bien).
 */
export function controlerLAtelier(figure) {
  const erreurs = [];
  const dire = (texte) => erreurs.push(texte);
  const [largeur, hauteur] = figure.vue ?? [];
  if (!(largeur >= 200 && largeur <= 360 && hauteur >= 120 && hauteur <= 280)) dire("« vue » doit être [largeur de 200 à 360, hauteur de 120 à 280]");
  if (!estUnTexte(figure.alt, 200)) dire("il manque « alt », la description de l'atelier en une phrase");
  if (figure.sol !== undefined && !(estUnNombre(figure.sol.frottement) && figure.sol.frottement >= 0 && figure.sol.frottement <= 0.3)) dire("« sol.frottement » : un nombre de 0 à 0,3");
  const cote = figure.monde === "cote", astre = figure.monde === "astre";
  if (figure.monde !== undefined && !["dessus", "cote", "astre"].includes(figure.monde)) dire("« monde » : « dessus » (rien), « cote » ou « astre »");
  if (figure.pesanteur !== undefined && (!cote || !(estUnNombre(figure.pesanteur) && figure.pesanteur >= 0 && figure.pesanteur <= 30))) dire("« pesanteur » : de 0 à 30 m/s², dans un monde vu de côté");
  if (figure.decor !== undefined && (!cote || !DECORS.includes(figure.decor))) dire("« decor » : « gris », « herbe » ou « eau », dans un monde vu de côté");
  if (astre !== (figure.astre !== undefined)) dire("« astre » va avec monde: \"astre\", et réciproquement");
  if (figure.astre !== undefined) {
    const a = figure.astre;
    if (!(estUnNombre(a.x) && estUnNombre(a.y) && a.r >= 20 && a.r <= 120 && a.g > 0 && a.g <= 2000)) dire("« astre » : x, y, un rayon de 20 à 120 et une pesanteur g de 0 à 2 000 pixels par seconde carrée");
    if (a.nom !== undefined && !estUnTexte(a.nom, 24)) dire("« astre.nom » : 24 caractères au plus");
  }
  const dedans = (x, y) => x >= 0 && x <= largeur && y >= 0 && y <= hauteur;

  const corps = figure.corps;
  const ids = [];
  if (!Array.isArray(corps) || corps.length < 1 || corps.length > 8) dire("« corps » : de 1 à 8");
  else {
    for (const c of corps) {
      if (!estUnTexte(c.id, 16)) dire("un corps n'a pas d'id");
      else if (ids.includes(c.id)) dire("deux corps ont l'id « " + c.id + " »");
      else ids.push(c.id);
      if (c.forme === "disque") {
        if (!(c.r >= 6 && c.r <= 60)) dire("corps « " + c.id + " » : le rayon va de 6 à 60");
      } else if (c.forme === "boite") {
        if (!(c.largeur >= 6 && c.largeur <= largeur && c.hauteur >= 6 && c.hauteur <= hauteur)) dire("corps « " + c.id + " » : largeur et hauteur de 6 au plus la vue");
      } else dire("corps « " + c.id + " » : forme « disque » ou « boite »");
      if (c.pose !== undefined ? !(c.x >= 0 && c.x <= largeur) : !dedans(c.x, c.y)) dire("corps « " + c.id + " » : hors de la vue");
      if (c.masse !== undefined && !(c.masse > 0 && c.masse <= 100)) dire("corps « " + c.id + " » : masse de 0 à 100");
      if (c.classe !== undefined && !CLASSES.includes(c.classe)) dire("corps « " + c.id + " » : classe « " + c.classe + " » inconnue");
      if (c.nom !== undefined && !estUnTexte(c.nom, 24)) dire("corps « " + c.id + " » : nom trop long (24 caractères)");
      if (c.attrapable !== undefined && typeof c.attrapable !== "boolean") dire("corps « " + c.id + " » : « attrapable » est vrai ou faux");
      // Le monde de côté : la planche penchée, le corps posé ou tenu, le corps qui avance ou qui suit.
      if (c.angle !== undefined && !(c.forme === "boite" && estUnNombre(c.angle) && Math.abs(c.angle) <= 60)) dire("corps « " + c.id + " » : « angle » de −60 à 60 degrés, sur une boîte");
      if (c.tenu !== undefined && (!(cote || astre) || typeof c.tenu !== "boolean" || c.fixe === true)) dire("corps « " + c.id + " » : « tenu » est vrai ou faux, sur un corps libre d'un monde vu de côté ou d'un astre");
      if (c.vitesse !== undefined && (!cote || c.fixe !== true || !(estUnNombre(c.vitesse) && Math.abs(c.vitesse) <= 300))) dire("corps « " + c.id + " » : « vitesse » de −300 à 300 pixels par seconde, sur un corps fixe d'un monde vu de côté");
    }
    // Ce qui désigne un autre corps se vérifie une fois tous les ids connus.
    const boiteFixe = (id) => corps.find((autre) => autre.id === id && autre.forme === "boite" && autre.fixe === true);
    for (const c of corps) {
      if (c.pose !== undefined && !(cote && c.forme === "disque" && c.fixe !== true && boiteFixe(c.pose) && c.pose !== c.id)) dire("corps « " + c.id + " » : « pose » désigne une boîte fixe du monde vu de côté, et le corps posé est un disque libre");
      if (c.suit !== undefined && !(cote && c.suit !== c.id && boiteFixe(c.suit)?.vitesse !== undefined)) dire("corps « " + c.id + " » : « suit » désigne une boîte fixe qui a une vitesse");
    }
  }
  const cibles = figure.cibles ?? [];
  const idsCibles = [];
  if (!Array.isArray(cibles) || cibles.length > 3) dire("« cibles » : 3 au plus");
  else for (const cible of cibles) {
    if (!estUnTexte(cible.id, 16) || ids.includes(cible.id) || idsCibles.includes(cible.id)) dire("une cible a un id vide ou déjà pris");
    else idsCibles.push(cible.id);
    if (!(cible.r >= 10 && cible.r <= 80) || !dedans(cible.x, cible.y)) dire("cible « " + cible.id + " » : rayon de 10 à 80, dans la vue");
    if (cible.classe !== undefined && !CLASSES.includes(cible.classe)) dire("cible « " + cible.id + " » : classe inconnue");
    if (cible.suit !== undefined && !(cote && corps?.find?.((c) => c.id === cible.suit && c.fixe === true && c.vitesse !== undefined))) dire("cible « " + cible.id + " » : « suit » désigne une boîte fixe qui a une vitesse");
  }
  const poussees = figure.poussees ?? [];
  if (!Array.isArray(poussees) || poussees.length > 3) dire("« poussees » : 3 au plus");
  else for (const p of poussees) {
    if (!ids.includes(p.corps)) dire("une poussée vise un corps inconnu « " + p.corps + " »");
    if (!estUnNombre(p.dx) || !estUnNombre(p.dy) || Math.abs(p.dx) > 12 || Math.abs(p.dy) > 12) dire("une poussée a dx, dy de −12 à 12");
    if (p.nom !== undefined && !estUnTexte(p.nom, 24)) dire("une poussée a un nom trop long");
  }
  const reglages = figure.reglages ?? [];
  if (!Array.isArray(reglages) || reglages.length > 2) dire("« reglages » : 2 au plus");
  else for (const r of reglages) {
    if (!REGLAGES.includes(r.cle)) dire("réglage « " + r.cle + " » inconnu (" + REGLAGES.join(", ") + ")");
    else if (REGLAGES_DE_COTE.includes(r.cle) && !cote) dire("réglage « " + r.cle + " » : seulement dans un monde vu de côté");
    else if (REGLAGES_D_UN_ASTRE.includes(r.cle) && !astre) dire("réglage « " + r.cle + " » : seulement dans le monde d'un astre");
    if (REGLAGES_D_UN_CORPS.includes(r.cle)) {
      const vise = corps?.find?.((c) => c.id === r.corps);
      if (r.cle === "distance") { if (!vise || vise.fixe === true) dire("réglage « distance » : « corps » désigne un corps libre de l'atelier"); }
      else if (!vise || vise.fixe !== true || vise.forme !== "boite") dire("réglage « " + r.cle + " » : « corps » désigne une boîte fixe de l'atelier");
      if (r.valeurs === undefined) dire("réglage « " + r.cle + " » : il faut donner ses valeurs");
    }
    if (r.cle === "tir" && (figure.tir === undefined || r.valeurs === undefined)) dire("réglage « tir » : il faut un « tir » dans la figure, et ses valeurs");
    if (reglages.filter((autre) => autre.cle === r.cle).length > 1) dire("deux réglages ont la clé « " + r.cle + " »");
    if (!estUnTexte(r.nom, 24)) dire("un réglage n'a pas de nom");
    const valeurs = r.valeurs ?? VALEURS_PAR_DEFAUT[r.cle] ?? [];
    if (!Array.isArray(valeurs) || valeurs.length < 2 || valeurs.length > 4) dire("un réglage a de 2 à 4 valeurs");
    else for (const v of valeurs) if (!estUnTexte(v.nom, 14) || !estUnNombre(v.valeur)) dire("une valeur de réglage est mal écrite");
  }
  // La trace : vrai, ou { chaque, repere }.
  const trace = figure.trace;
  if (trace !== undefined && typeof trace !== "boolean") {
    if (typeof trace !== "object" || trace === null) dire("« trace » : vrai, faux, ou { chaque, repere }");
    else {
      if (trace.chaque !== undefined && !(estUnNombre(trace.chaque) && trace.chaque >= 50 && trace.chaque <= 2000)) dire("« trace.chaque » : de 50 à 2 000 millisecondes");
      if (trace.repere !== undefined && !corps?.find?.((c) => c.id === trace.repere && c.vitesse !== undefined)) dire("« trace.repere » désigne un corps qui a une vitesse");
    }
  }
  if (figure.compteur !== undefined) {
    if (!["ecarts", "vitesses", "pesanteur"].includes(figure.compteur)) dire("« compteur » : « ecarts », « vitesses » ou « pesanteur »");
    if (figure.compteur === "pesanteur" ? !astre : !trace) dire(figure.compteur === "pesanteur" ? "« compteur: pesanteur » demande un astre" : "« compteur » demande une trace");
  }
  // Le tir : un corps libre, une direction, une vitesse (sauf si un réglage la donne).
  const tir = figure.tir;
  if (tir !== undefined) {
    if (!astre) dire("« tir » : seulement dans le monde d'un astre");
    const vise = corps?.find?.((c) => c.id === tir.corps);
    if (!vise || vise.fixe === true) dire("« tir.corps » désigne un corps libre de l'atelier");
    if (!(estUnNombre(tir.dx) && estUnNombre(tir.dy) && Math.hypot(tir.dx, tir.dy) > 0)) dire("« tir » : une direction dx, dy");
    const regle = reglages.some?.((r) => r.cle === "tir");
    if (!regle && !(estUnNombre(tir.vitesse) && tir.vitesse > 0 && tir.vitesse <= 1000)) dire("« tir.vitesse » : de 0 à 1 000 pixels par seconde, ou un réglage « tir »");
  }
  const objectif = figure.objectif;
  if (objectif !== undefined) {
    if (!ids.includes(objectif.corps)) dire("l'objectif vise un corps inconnu");
    if (!idsCibles.includes(objectif.cible)) dire("l'objectif vise une cible inconnue");
    if (objectif.mode !== undefined && !["passer", "arreter"].includes(objectif.mode)) dire("objectif.mode : « passer » ou « arreter »");
  }
  const poulies = figure.poulies;
  if (poulies !== undefined) {
    const main = corps?.find?.((c) => c.id === poulies.main), charge = corps?.find?.((c) => c.id === poulies.charge);
    if (!main || !charge || main === charge) dire("« poulies » : « main » et « charge » sont deux corps de l'atelier");
    else {
      if (main.fixe || charge.fixe) dire("« poulies » : la main et la charge ne sont pas fixes");
      if (!(main.y < charge.y)) dire("« poulies » : la main part plus haut que la charge");
    }
    if (typeof poulies.mobile !== "boolean") dire("« poulies.mobile » : vrai (une poulie mobile en plus) ou faux");
    if (!(estUnNombre(poulies.course) && poulies.course >= 60 && poulies.course <= 240)) dire("« poulies.course » : de 60 à 240 pixels");
    if (poulies.plafond !== undefined && !(estUnNombre(poulies.plafond) && poulies.plafond >= 8 && poulies.plafond <= 60)) dire("« poulies.plafond » : de 8 à 60");
    if (main && main.y + (poulies.course ?? 0) > hauteur) dire("« poulies » : la main sortirait de la vue en bas de sa course");
  }
  return erreurs;
}
