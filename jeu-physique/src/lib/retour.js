/*
  LE RETOUR VERS L'APPLI QUI A OUVERT LE JEU
  ==========================================
  Décision de Jérôme du 19 novembre 2026. En ligne, le jeu est ouvert depuis l'exerciseur
  familial ; il lui faut un bouton pour y revenir. Mais le jeu ne doit rien savoir de
  l'exerciseur, et l'APK n'a nulle part où revenir.

  D'où cette règle : c'est la page qui ouvre le jeu qui dit où revenir, dans son adresse,
  par exemple « /jeu-physique/?retour=/ ». Sans « retour » dans l'adresse (l'APK, ou le
  jeu ouvert seul), pas de bouton.

  Prudence : n'importe qui peut fabriquer une adresse avec un « retour » de son choix. On
  n'accepte donc qu'un chemin du MÊME site, qui commence par une seule barre « / ».
  « //autre-site.fr » ou « https://… » mèneraient ailleurs : refusés.
*/

/**
 * L'adresse de retour lue dans la partie « ?… » de l'adresse de la page.
 * Reçoit : cette partie (window.location.search), par exemple "?retour=/".
 * Renvoie : le chemin de retour, ou null s'il n'y en a pas ou s'il mène hors du site.
 */
export function adresseDeRetour(recherche) {
  const retour = new URLSearchParams(recherche).get("retour");
  if (retour === null) return null;
  // Une seule barre au début, et pas de barre oblique inversée (que certains navigateurs
  // lisent comme une barre) : sinon on sortirait du site.
  if (!retour.startsWith("/") || retour.startsWith("//") || retour.includes("\\")) return null;
  return retour;
}
