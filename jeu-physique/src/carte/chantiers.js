/*
  LES ÉTAPES EN CONSTRUCTION
  ==========================
  Une île nouvelle arrive entière sur la carte : toutes ses étapes y sont dessinées, avec
  leur titre et leur pictogramme, pour qu'on voie où mène le sentier. Mais ses étapes se
  codent une par une. Celles qui ne sont pas encore codées sont « en construction » :
    - sur la carte, elles restent grises, et leur fiche le dit, sans bouton ;
    - dans la liste, elles ne sont pas affichées, et le compte du parcours les ignore ;
    - l'application refuse de les ouvrir (voir ouvrir() dans App.svelte).

  POUR OUVRIR UNE ÉTAPE DE PLUS : coder son épisode, l'enregistrer dans App.svelte, puis
  ajouter son nom ici, dans ETAPES_CONSTRUITES. Rien d'autre à changer.

  Première île dans ce cas : « Le poids de l'air » (1er décembre 2026). Puis les six îles
  de l'archipel « Les Nombres » et les trois îles de l'archipel « Les Formes »
  (2 décembre 2026). Sur « Les parts du gâteau », les cinq étapes du primaire se jouent ;
  les autres îles de ces deux archipels n'ont encore aucune étape codée.

  Logique pure : rien ici ne touche à l'écran. Vérifié par chantiers.test.js.
*/
import { LIGNES } from "./episodes.js";

// Pour chaque île en chantier (la clé de sa ligne dans episodes.js) : les étapes qui se
// jouent déjà. Une île absente de ce dictionnaire est entièrement construite.
export const ETAPES_CONSTRUITES = {
  air: ["air1"],
  // L'archipel « Les Nombres » (2 décembre 2026) : six îles dessinées. « Les parts du
  // gâteau » a ses cinq étapes du primaire ; ses trois étapes du collège attendent.
  parts: ["parts1", "parts2", "parts3", "parts4", "parts5"],
  zero: [],
  recette: [],
  briques: [],
  geants: [],
  racine: [],
  // L'archipel « Les Formes » (2 décembre 2026) : trois îles dessinées, aucune étape codée.
  compas: [],
  plein: [],
  tresor: [],
};

// La liste de toutes les étapes en construction, calculée une fois au chargement.
const EN_CONSTRUCTION = [];
for (const ligne of LIGNES) {
  const construites = ETAPES_CONSTRUITES[ligne.cle];
  if (construites === undefined) continue;
  for (const episode of ligne.episodes) {
    if (!construites.includes(episode.id)) EN_CONSTRUCTION.push(episode.id);
  }
}

/**
 * Dit si une étape est en construction.
 * Reçoit : id, le nom d'une étape ("air7").
 * Renvoie : true si l'étape est dessinée sur la carte mais pas encore codée.
 */
export function estEnConstruction(id) {
  return EN_CONSTRUCTION.includes(id);
}

/**
 * Rend les étapes d'une ligne qui se jouent déjà.
 * Reçoit : ligne, une ligne de LIGNES (voir episodes.js).
 * Renvoie : la liste de ses épisodes, sans ceux qui sont en construction. Pour une île
 *           entièrement construite : tous ses épisodes.
 */
export function etapesJouables(ligne) {
  return ligne.episodes.filter((episode) => !estEnConstruction(episode.id));
}

/**
 * Corrige les états de la carte : une étape en construction n'est jamais « ouverte ».
 * Sans cela, traverser l'étape 1 allumerait le halo orange de l'étape 2 (« tu peux y
 * aller »), alors qu'il n'y a encore rien à jouer.
 * Reçoit : etats, le dictionnaire nom de l'étape -> "traverse", "ouvert" ou "envue".
 * Renvoie : un nouveau dictionnaire, où les étapes en construction sont "envue".
 */
export function sansLesChantiers(etats) {
  const corriges = { ...etats };
  for (const id of EN_CONSTRUCTION) {
    if (id in corriges) corriges[id] = "envue";
  }
  return corriges;
}
