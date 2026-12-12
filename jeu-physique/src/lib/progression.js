/*
  LA MÉMOIRE DU PARCOURS : LES CALCULS
  ====================================
  Décision de Jérôme du 22 novembre 2026 : l'appareil retient le parcours du joueur.
  Elle remplace celle du 18 novembre (« un accueil sans mémoire »).

  Ce que l'on retient, et rien d'autre :
    - traverses : la liste des épisodes traversés, c'est-à-dire joués jusqu'à leur porte ;
    - dernier   : le dernier épisode ouvert, pour reposer le pion au bon endroit.

  Où : dans le « stockage local » du navigateur (localStorage). C'est un petit carnet que
  le navigateur garde pour ce site, sur cet appareil. Rien n'est envoyé ailleurs, et il n'y
  a ni compte ni nom. Dans l'APK, ce carnet appartient à l'application : il disparaît si
  l'on efface ses données ou si on la désinstalle.

  Ce fichier ne contient que des fonctions « pures » : elles reçoivent le carnet en
  paramètre et ne touchent à rien d'autre. On peut ainsi les essayer sans navigateur
  (voir progression.test.js). La partie vivante, celle que les écrans regardent, est
  dans progression.svelte.js.
*/

// Le nom de la page du carnet. Le « v1 » permettra de changer de format un jour sans
// relire de travers ce qu'une ancienne version a écrit.
export const CLE_DU_CARNET = "jeu-physique:parcours:v1";

// Rend un parcours tout neuf. Une fonction, et non une constante : chaque appel rend un
// objet différent, que l'on peut modifier sans abîmer les autres.
export function parcoursVide() {
  return { traverses: [], dernier: null };
}

/*
  Lit le parcours dans le carnet.
    stockage : le carnet (window.localStorage), ou null s'il n'y en a pas.
  Rend toujours un parcours utilisable. Si le carnet est absent, illisible, ou s'il
  contient autre chose que ce qu'on attend, on repart d'un parcours vide : mieux vaut
  une carte grise qu'un écran en panne.
*/
export function lireLeParcours(stockage) {
  try {
    const texte = stockage?.getItem(CLE_DU_CARNET);
    if (!texte) return parcoursVide();
    const lu = JSON.parse(texte);                       // le texte redevient un objet
    const traverses = Array.isArray(lu?.traverses)
      ? lu.traverses.filter((nom) => typeof nom === "string")
      : [];
    const dernier = typeof lu?.dernier === "string" ? lu.dernier : null;
    return { traverses: [...new Set(traverses)], dernier };   // Set : sans doublon
  } catch {
    return parcoursVide();
  }
}

/*
  Écrit le parcours dans le carnet. Rend true si c'est fait, false sinon.
  L'écriture peut échouer (navigation privée, carnet plein) : le jeu continue alors
  sans mémoire, sans message d'erreur.
*/
export function ecrireLeParcours(stockage, parcours) {
  try {
    stockage.setItem(CLE_DU_CARNET, JSON.stringify(parcours));   // l'objet devient un texte
    return true;
  } catch {
    return false;
  }
}

// Rend un nouveau parcours où l'épisode « nom » est traversé. Le parcours reçu n'est pas
// modifié. Si l'épisode l'était déjà, on rend le parcours tel quel.
export function avecUnEpisodeTraverse(parcours, nom) {
  if (parcours.traverses.includes(nom)) return parcours;
  return { ...parcours, traverses: [...parcours.traverses, nom] };
}

// Rend un nouveau parcours où « nom » est le dernier épisode ouvert.
export function avecCeDernier(parcours, nom) {
  if (parcours.dernier === nom) return parcours;
  return { ...parcours, dernier: nom };
}

/**
 * Rend un nouveau parcours dont les épisodes traversés sont exactement ceux de la liste.
 * Sert quand le journal vient de recevoir des faits d'un autre appareil (depot.js) : le
 * carnet, tenu en double, doit dire la même chose que lui. Sans cela, la reprise du
 * prochain démarrage ferait revenir ce qu'un « Tout effacer » fait ailleurs a effacé.
 * Reçoit : le parcours, et la liste des épisodes traversés d'après le journal.
 * Renvoie : le parcours tel quel si rien ne change ; sinon un nouveau, où « dernier » est
 * gardé.
 */
export function avecCesTraverses(parcours, traverses) {
  const voulus = [...new Set(traverses)];
  const pareil = voulus.length === parcours.traverses.length
    && voulus.every((nom) => parcours.traverses.includes(nom));
  return pareil ? parcours : { ...parcours, traverses: voulus };
}
