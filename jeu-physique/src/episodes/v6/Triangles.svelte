<!--
  ÉPISODE V6 — LE DESSIN DES DEUX TRIANGLES
  =========================================
  Le montage vu de dessus, réduit à ce qu'il faut pour le calcul : les deux fentes à gauche,
  l'écran à droite, et un point P de l'écran : la première frange brillante à côté du centre.

      fente 1 ●━━━━━━━━━━━━━━━━━━━━━━━━━━━━● P
              ┃ a                       ╱  ┃ i
      milieu  ┼──────────── D ──────────────┼ centre de l'écran
              ┃        ╱
      fente 2 ●━━━━╱
                δ : ce que le trajet venu de la fente 2 a EN PLUS

  DEUX TRIANGLES DE MÊME FORME :
    - le GRAND (bleu) : du milieu des fentes au centre de l'écran (côté D), puis jusqu'à P
      (côté i) ;
    - le PETIT (orange) : entre les deux fentes (côté a) ; son petit côté δ est la
      différence des deux trajets.
  Ils ont les mêmes angles, à très peu près : δ est à a ce que i est à D.

  CE N'EST PAS À L'ÉCHELLE : à l'échelle, les deux fentes seraient confondues, et le petit
  triangle invisible. Le dessin grossit énormément l'écart des fentes.

  Ce composant ne reçoit aucun réglage : c'est une figure fixe. Les points sont calculés
  ci-dessous, plutôt qu'écrits à la main, pour que la figure reste juste si on la retouche.
-->
<script>
  let { description = "Deux triangles de même forme : un grand, des fentes à l'écran ; un petit, entre les deux fentes." } = $props();

  // ---- Les points de la figure, en points de dessin ----------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 190;
  const FENTE_1 = { x: 52, y: 52 };
  const FENTE_2 = { x: 52, y: 132 };
  const MILIEU = { x: 52, y: 92 };          // le milieu des deux fentes
  const CENTRE = { x: 292, y: 92 };         // le centre de l'écran, en face du milieu
  const P = { x: 292, y: 32 };              // la première frange brillante à côté du centre

  // Le point H : le pied de la perpendiculaire abaissée de la fente 1 sur le trajet qui va
  // de la fente 2 à P. Le morceau de trajet entre la fente 2 et H est ce que ce trajet a en
  // plus de l'autre : c'est δ.
  // (On « projette » la fente 1 sur la droite : un calcul de géométrie, fait une fois.)
  const longueur = Math.hypot(P.x - FENTE_2.x, P.y - FENTE_2.y);
  const direction = { x: (P.x - FENTE_2.x) / longueur, y: (P.y - FENTE_2.y) / longueur };      // la direction du trajet, de longueur 1
  const delta = (FENTE_1.x - FENTE_2.x) * direction.x + (FENTE_1.y - FENTE_2.y) * direction.y;   // la longueur de δ, en points
  const H = { x: FENTE_2.x + delta * direction.x, y: FENTE_2.y + delta * direction.y };
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- Le grand triangle : milieu des fentes, centre de l'écran, point P. -->
  <polygon points="{MILIEU.x},{MILIEU.y} {CENTRE.x},{CENTRE.y} {P.x},{P.y}" class="grand" />
  <!-- Le petit triangle : fente 1, fente 2, point H. -->
  <polygon points="{FENTE_1.x},{FENTE_1.y} {FENTE_2.x},{FENTE_2.y} {H.x},{H.y}" class="petit" />

  <!-- Les deux trajets de la lumière, de chaque fente au point P. -->
  <line x1={FENTE_1.x} y1={FENTE_1.y} x2={P.x} y2={P.y} class="trajet" />
  <line x1={FENTE_2.x} y1={FENTE_2.y} x2={P.x} y2={P.y} class="trajet" />
  <!-- Le morceau δ, en gras : ce que le second trajet a en plus. -->
  <line x1={FENTE_2.x} y1={FENTE_2.y} x2={H.x} y2={H.y} class="delta" />

  <!-- Le mur des fentes et l'écran : deux traits verticaux. -->
  <line x1={FENTE_1.x} y1="14" x2={FENTE_1.x} y2={HAUTEUR - 30} class="mur" />
  <line x1={CENTRE.x} y1="14" x2={CENTRE.x} y2={HAUTEUR - 30} class="ecran" />

  <!-- Les points. -->
  <circle cx={FENTE_1.x} cy={FENTE_1.y} r="4" class="point" />
  <circle cx={FENTE_2.x} cy={FENTE_2.y} r="4" class="point" />
  <circle cx={P.x} cy={P.y} r="4" class="frange" />
  <circle cx={CENTRE.x} cy={CENTRE.y} r="3" class="point" />

  <!-- Les noms des côtés. -->
  <text x={FENTE_1.x - 14} y={MILIEU.y + 4} class="lettre">a</text>
  <text x={(FENTE_2.x + H.x) / 2 + 4} y={(FENTE_2.y + H.y) / 2 + 16} class="lettre orange">δ</text>
  <text x={(MILIEU.x + CENTRE.x) / 2} y={MILIEU.y + 16} class="lettre bleu">D</text>
  <text x={CENTRE.x + 14} y={(CENTRE.y + P.y) / 2 + 4} class="lettre bleu">i</text>

  <!-- Les légendes. -->
  <text x={FENTE_1.x} y={HAUTEUR - 16} class="etiquette">les deux fentes</text>
  <text x={CENTRE.x} y={HAUTEUR - 16} class="etiquette">l'écran</text>
  <text x={P.x - 8} y={P.y - 8} class="etiquette fin">première frange brillante</text>
  <text x={LARGEUR / 2} y={HAUTEUR - 3} class="etiquette">Le dessin n'est pas à l'échelle.</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; }
  .grand { fill: rgba(60, 120, 200, 0.14); stroke: var(--action); stroke-width: 1.5; stroke-linejoin: round; }
  .petit { fill: rgba(217, 119, 6, 0.28); stroke: #d97706; stroke-width: 1.5; stroke-linejoin: round; }
  .trajet { stroke: var(--repere); stroke-width: 1.2; stroke-dasharray: 5 3; }
  .delta { stroke: #d97706; stroke-width: 4; stroke-linecap: round; }
  .mur { stroke: var(--encre); stroke-width: 3; }
  .ecran { stroke: var(--encre); stroke-width: 3; }
  .point { fill: var(--encre); }
  .frange { fill: var(--repere); }
  .lettre { font-size: 15px; font-style: italic; font-weight: 700; text-anchor: middle; fill: var(--encre); }
  .lettre.orange { fill: #b45309; }
  .lettre.bleu { fill: var(--action); }
  .etiquette { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); font-weight: 700; }
  .etiquette.fin { text-anchor: end; }
</style>
