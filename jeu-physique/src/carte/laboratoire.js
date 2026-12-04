/*
  L'ÎLE DU LABORATOIRE : LE LIEN ENTRE LA CARTE ET LE CHIMIODEX
  =============================================================
  Décision de Jérôme du 26 novembre 2026 : le Chimiodex a son île sur la carte du jeu.

  Les autres îles ont un écran par étape. Celle-ci, non : ses dix-huit étapes sont les
  dix-huit cartes à gagner de l'atelier des formules (src/episodes/labo/). Ce fichier fait
  le lien entre trois listes qui vont dans le même ordre :
    - les étapes de l'île, "x1" à "x18" (episodes.js, ligne « labo ») ;
    - les cartes du sentier du Chimiodex, "mol-h2", "mol-h2o"… (SENTIER, dans chimiodex.js) ;
    - les défis de l'atelier (DEFIS, dans defis.js).

  DEUX RÈGLES EN DÉCOULENT.
  1. Une étape est « traversée » quand le joueur POSSÈDE sa carte. On ne tient donc pas un
     second compte des étapes : on lit la collection du Chimiodex. La carte du jeu et
     l'album ne peuvent pas se contredire.
  2. Toucher une étape ouvre l'atelier au défi de cette carte. Attention au décalage :
     l'atelier a un défi de plus que l'île, le piège « H + O », qui ne donne aucune carte.
     L'étape 4 est donc le défi 5, l'étape 5 le défi 6, et ainsi de suite.

  Logique pure : rien ici ne touche à l'écran. Vérifié par laboratoire.test.js.
*/
import { LIGNES } from "./episodes.js";
import { SENTIER } from "../lib/chimiodex.js";
import { CARTES_DE_DEPART, collectionAvec, ecrireLaCollection } from "../lib/chimiodex-collection.js";
import { DEFIS, ecrireLeRang } from "../episodes/labo/defis.js";

/*
  Les dix-huit étapes, dans l'ordre du sentier. Pour chacune :
    id    : son nom sur la carte du jeu, "x6" ;
    carte : l'identifiant de la carte du Chimiodex qu'on y gagne, "reaction-combustion-h2" ;
    defi  : le numéro de son défi dans l'atelier, en comptant à partir de 1.
*/
export const ETAPES_DU_LABO = LIGNES.find((ligne) => ligne.cle === "labo").episodes.map((episode, rang) => ({
  id: episode.id,
  carte: SENTIER[rang],
  defi: DEFIS.findIndex((defi) => defi.id === SENTIER[rang]) + 1,
}));

/**
 * Les étapes de l'île que le joueur a traversées.
 * Reçoit : sa collection, la liste des identifiants de ses cartes.
 * Renvoie : les noms des étapes dont il possède la carte, par exemple ["x1", "x2"].
 */
export function etapesGagnees(collection) {
  return ETAPES_DU_LABO.filter((etape) => collection.includes(etape.carte)).map((etape) => etape.id);
}

/**
 * Tout ce que le joueur a traversé, pour la carte du jeu : les épisodes, plus les étapes
 * du laboratoire.
 * Reçoit : la liste des épisodes traversés, et la collection du Chimiodex.
 */
export function traversesAvecLeLabo(traverses, collection) {
  return [...traverses, ...etapesGagnees(collection)];
}

/**
 * Le numéro du défi de l'atelier qui correspond à une étape de l'île.
 * Reçoit : le nom d'une étape, "x6".
 * Renvoie : le numéro du défi (7 pour "x6"), ou null si ce nom n'est pas une étape de l'île.
 */
export function defiDeLEtape(id) {
  return ETAPES_DU_LABO.find((etape) => etape.id === id)?.defi ?? null;
}

/**
 * L'inverse : l'étape de l'île que joue un défi de l'atelier.
 * Reçoit : le rang du défi, en comptant à partir de 0 (comme « rang » dans EpisodeLabo).
 * Renvoie : le nom de l'étape, ou null pour le piège et pour un rang hors de la liste.
 */
export function etapeDuDefi(rang) {
  return ETAPES_DU_LABO.find((etape) => etape.defi === rang + 1)?.id ?? null;
}

/**
 * La mémoire du navigateur (localStorage), ou « undefined » si on ne peut pas y accéder
 * (navigation privée). Les fonctions qui lisent et écrivent s'en accommodent.
 */
export function memoireDuNavigateur() {
  try { return window.localStorage; } catch { return undefined; }
}

/**
 * Remet le laboratoire à neuf : les cartes de départ seulement, l'atelier au premier défi.
 * Appelé par « Tout effacer », dans la liste des épisodes.
 * Reçoit : la mémoire où écrire.
 */
export function effacerLeLaboratoire(stockage) {
  ecrireLaCollection(stockage, CARTES_DE_DEPART);
  ecrireLeRang(stockage, 0);
}

/**
 * Accorde le laboratoire au journal, quand le dépôt vient d'apporter des faits d'un autre
 * appareil (voir src/lib/depot.js). L'atelier lit sa collection dans la mémoire de
 * l'appareil : on y récrit donc celle que dit le journal, pour que l'album et la carte
 * du jeu montrent la même chose.
 * Reçoit : la mémoire où écrire ;
 *          les cartes gagnées d'après le journal (sans les cartes de départ) ;
 *          repart : true si un « Tout effacer » fait ailleurs vient d'arriver. L'atelier
 *                   revient alors à son premier défi. Sinon, son rang ne bouge pas : il
 *                   reprend où CET appareil s'était arrêté.
 */
export function accorderLeLaboratoire(stockage, gagnees, repart) {
  ecrireLaCollection(stockage, collectionAvec(gagnees));
  if (repart) ecrireLeRang(stockage, 0);
}
