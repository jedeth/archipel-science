/*
  L'ÉTABLI DES MODÈLES : MOINS D'ANIMATIONS
  =========================================
  Le joueur a-t-il demandé à son appareil de réduire les animations ? La règle est celle des
  pages prototypes : rien ne bouge alors tout seul. Le canon dit la durée du vol au lieu de jouer
  le film ; l'onde et les électrons avancent d'un petit pas du modèle à chaque appui.

  Module pur : il n'importe rien.
*/

/**
  Reçoit : rien.
  Renvoie : vrai si l'appareil demande moins d'animations ; faux sinon, et hors d'un navigateur.
*/
export function calme() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
