/*
  LE MOULE — ALLER CHERCHER LES FICHES D'UNE ÎLE
  ==============================================
  Les fiches des étapes sont rangées par île : contenus/zero.js, contenus/recette.js…
  Cent fiches, c'est beaucoup de texte. On ne les charge donc pas toutes à l'ouverture du
  jeu : on va chercher le fichier d'une île au moment où le joueur ouvre une de ses étapes.

  import.meta.glob est un outil de Vite (le programme qui fabrique le jeu) : il dresse la
  liste des fichiers du dossier, et donne pour chacun une fonction qui le charge.
*/
const FICHIERS = import.meta.glob("./contenus/*.js");

/**
 * Charge les fiches d'une île.
 * Reçoit : ile, la clé de l'île ("zero").
 * Renvoie : une promesse du dictionnaire nom de l'étape -> fiche, ou de null si l'île n'a
 *           pas de fichier.
 */
export async function chargerLIle(ile) {
  const charger = FICHIERS["./contenus/" + ile + ".js"];
  if (charger === undefined) return null;
  const module = await charger();
  return module.ETAPES;
}
