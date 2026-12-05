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
      ],
      cibles: [{ id: "but", x: 260, y: 110, r: 28, classe: "jaune", nom: "la cible" }],   // 0 à 3
      poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "vers le nord" }],   // des forces toutes prêtes,
                                            // appliquées ensemble par le bouton « Pousser » (0 à 3)
      reglages: [{ cle: "frottement", nom: "Le sol", valeurs: [{ nom: "glace", valeur: 0.002 }, …] }],  // 0 à 2
      trace: true,                          // garder la trace du premier corps, tous les dixièmes de seconde
      objectif: { corps: "palet", cible: "but", mode: "passer" },   // facultatif : ce qu'il faut réussir
      alt: "…",                             // la description, pour qui ne voit pas
    }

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
 * Reçoit : poussees, [{ dx, dy }, …].
 * Renvoie : { dx, dy }.
 */
export function sommeDesPoussees(poussees) {
  return poussees.reduce((somme, p) => ({ dx: somme.dx + p.dx, dy: somme.dy + p.dy }), { dx: 0, dy: 0 });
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
      if (!dedans(c.x, c.y)) dire("corps « " + c.id + " » : hors de la vue");
      if (c.masse !== undefined && !(c.masse > 0 && c.masse <= 100)) dire("corps « " + c.id + " » : masse de 0 à 100");
      if (c.classe !== undefined && !CLASSES.includes(c.classe)) dire("corps « " + c.id + " » : classe « " + c.classe + " » inconnue");
      if (c.nom !== undefined && !estUnTexte(c.nom, 24)) dire("corps « " + c.id + " » : nom trop long (24 caractères)");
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
    if (r.cle !== "frottement") dire("réglage « " + r.cle + " » inconnu (seulement « frottement »)");
    if (!estUnTexte(r.nom, 24)) dire("un réglage n'a pas de nom");
    const valeurs = r.valeurs ?? SOLS;
    if (!Array.isArray(valeurs) || valeurs.length < 2 || valeurs.length > 4) dire("un réglage a de 2 à 4 valeurs");
    else for (const v of valeurs) if (!estUnTexte(v.nom, 14) || !estUnNombre(v.valeur)) dire("une valeur de réglage est mal écrite");
  }
  const objectif = figure.objectif;
  if (objectif !== undefined) {
    if (!ids.includes(objectif.corps)) dire("l'objectif vise un corps inconnu");
    if (!idsCibles.includes(objectif.cible)) dire("l'objectif vise une cible inconnue");
    if (objectif.mode !== undefined && !["passer", "arreter"].includes(objectif.mode)) dire("objectif.mode : « passer » ou « arreter »");
  }
  return erreurs;
}
