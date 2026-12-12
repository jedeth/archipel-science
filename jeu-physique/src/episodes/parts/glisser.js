/*
  ÎLE « LES PARTS DU GÂTEAU » — LE DOIGT SUR LE DESSIN
  ====================================================
  Deux outils pour les dessins SVG que l'on touche :

    pointDansLeDessin(svg, evenement)  : où le doigt est-il, dans les unités du dessin ?
    glisser                            : rend un morceau de dessin déplaçable au doigt.

  POURQUOI CONVERTIR ? Le doigt donne sa position en pixels de l'écran. Le dessin, lui,
  compte dans ses propres unités (son « viewBox »), et il est étiré à la largeur du
  téléphone. La matrice de l'écran (getScreenCTM) fait passer des unités du dessin aux
  pixels ; son inverse fait le chemin de retour.

  UN APPUI N'EST PAS UN GLISSER : si le doigt a bougé de moins de 6 unités, le geste compte
  comme un simple appui (« aBouge » vaut false).
*/

const SEUIL_DU_GLISSER = 6;

/**
 * La position d'un appui dans les unités du dessin.
 * Reçoit : la balise <svg>, l'événement du pointeur.
 * Renvoie : { x, y }.
 */
export function pointDansLeDessin(svg, evenement) {
  const point = new DOMPoint(evenement.clientX, evenement.clientY);
  const dansLeDessin = point.matrixTransform(svg.getScreenCTM().inverse());
  return { x: dansLeDessin.x, y: dansLeDessin.y };
}

/**
 * Action Svelte : « use:glisser={{ … }} » sur une balise d'un dessin SVG.
 * Reçoit : les réglages { actif, auDeplacer, auLacher }.
 *   actif            : false, et le morceau ne se laisse pas prendre ;
 *   auDeplacer(dx, dy, ici) : appelée pendant le geste, avec le chemin parcouru depuis
 *                             l'appui, et l'endroit où est le doigt ;
 *   auLacher(dx, dy, aBouge, ici) : appelée quand le doigt se lève.
 */
export function glisser(noeud, reglages) {
  let depart = null;

  // Sans cette ligne, un doigt qui glisse fait défiler la page au lieu de tirer le morceau.
  noeud.style.touchAction = "none";

  function appui(evenement) {
    if (reglages.actif === false) return;
    depart = pointDansLeDessin(noeud.ownerSVGElement, evenement);
    // Capturer le pointeur : le morceau reçoit la suite du geste, même si le doigt en sort.
    noeud.setPointerCapture(evenement.pointerId);
    evenement.preventDefault();
  }

  function chemin(evenement) {
    const ici = pointDansLeDessin(noeud.ownerSVGElement, evenement);
    return { dx: ici.x - depart.x, dy: ici.y - depart.y, ici };
  }

  function mouvement(evenement) {
    if (depart === null) return;
    const { dx, dy, ici } = chemin(evenement);
    if (reglages.auDeplacer) reglages.auDeplacer(dx, dy, ici);
  }

  function fin(evenement) {
    if (depart === null) return;
    const { dx, dy, ici } = chemin(evenement);
    depart = null;
    if (reglages.auLacher) reglages.auLacher(dx, dy, Math.hypot(dx, dy) >= SEUIL_DU_GLISSER, ici);
  }

  noeud.addEventListener("pointerdown", appui);
  noeud.addEventListener("pointermove", mouvement);
  noeud.addEventListener("pointerup", fin);
  noeud.addEventListener("pointercancel", fin);

  return {
    update(nouveauxReglages) { reglages = nouveauxReglages; },
    destroy() {
      noeud.removeEventListener("pointerdown", appui);
      noeud.removeEventListener("pointermove", mouvement);
      noeud.removeEventListener("pointerup", fin);
      noeud.removeEventListener("pointercancel", fin);
    }
  };
}
