<!--
  ÉPISODE V4 — LE DESSIN DE LA NUIT
  =================================
  Un paysage de nuit, vu de côté : deux collines. Sur celle de gauche, ce qui fait le bruit
  (un canon, ou la foudre). Sur celle de droite, celui qui écoute.

      ✦ lueur                              ☺ on écoute
     ▟▙      ) ) )   le bruit avance →     ▟▙
    ▟██▙________________________________▟██▙

  Ce composant ne calcule rien. On lui dit :
    - si la lueur est visible en ce moment (« eclair ») ;
    - où en est le bruit sur son trajet (« part », de 0 à 1 ; null s'il n'y a pas de bruit en route) ;
    - si le bruit est arrivé (« arrive »).
-->
<script>
  let {
    sorte = "canon",        // "canon" : un canon sur la colline ; "orage" : un nuage et la foudre
    gauche = "",            // le nom écrit sous la colline de gauche
    droite = "",            // le nom écrit sous la colline de droite
    distance = "",          // la distance écrite entre les deux collines ("" : rien)
    eclair = false,         // la lueur est-elle visible en ce moment ?
    part = null,            // où en est le bruit, de 0 (au départ) à 1 (à l'arrivée) ; null : pas de bruit en route
    arrive = false,         // le bruit est-il arrivé à celui qui écoute ?
    description = "Un paysage de nuit, avec deux collines."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 150;
  const X_DEPART = 54;            // l'abscisse de ce qui fait le bruit
  const X_ARRIVEE = 286;          // l'abscisse de celui qui écoute
  const Y_SOMMET = 92;            // la hauteur du sommet des collines
  const Y_PLAINE = 118;           // la hauteur de la plaine

  // Quelques étoiles, toujours aux mêmes places.
  const ETOILES = [[24, 18], [96, 30], [140, 12], [188, 26], [232, 14], [270, 34], [318, 20], [120, 52], [210, 48]];

  // L'abscisse du front du bruit, pour une part du trajet.
  function xDuBruit(p) { return X_DEPART + 8 + p * (X_ARRIVEE - X_DEPART - 16); }
  // Le bruit est dessiné comme trois arcs qui se suivent : le premier est le plus net.
  // "filter" ne garde que les arcs déjà partis (ceux dont la part est positive).
  let arcs = $derived(part === null ? [] : [0, 0.05, 0.1].map((retard, rang) => ({ p: part - retard, rang: rang })).filter((arc) => arc.p > 0 && arc.p < 1));
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- Le ciel, d'un bleu de nuit ; il s'éclaire un instant pendant la lueur. -->
  <rect x="0" y="0" width={LARGEUR} height={HAUTEUR} rx="12" class="ciel" class:eclaire={eclair} />
  {#each ETOILES as etoile (etoile[0])}
    <circle cx={etoile[0]} cy={etoile[1]} r="1" class="etoile" />
  {/each}

  <!-- Le sol : deux collines et une plaine. -->
  <path d="M 0 {Y_PLAINE} Q 20 {Y_PLAINE} {X_DEPART - 22} {Y_SOMMET + 6} Q {X_DEPART} {Y_SOMMET - 8} {X_DEPART + 22} {Y_SOMMET + 6} Q 90 {Y_PLAINE} 130 {Y_PLAINE} L 210 {Y_PLAINE} Q 250 {Y_PLAINE} {X_ARRIVEE - 22} {Y_SOMMET + 6} Q {X_ARRIVEE} {Y_SOMMET - 8} {X_ARRIVEE + 22} {Y_SOMMET + 6} Q 322 {Y_PLAINE} {LARGEUR} {Y_PLAINE} L {LARGEUR} {HAUTEUR} L 0 {HAUTEUR} Z" class="sol" />

  <!-- Ce qui fait le bruit. -->
  {#if sorte === "canon"}
    <!-- Le canon : un tube penché et une roue. -->
    <line x1={X_DEPART - 8} y1={Y_SOMMET - 2} x2={X_DEPART + 10} y2={Y_SOMMET - 10} class="tube" />
    <circle cx={X_DEPART - 4} cy={Y_SOMMET} r="4" class="roue" />
    {#if eclair}
      <!-- La lueur du coup : une étoile jaune à la bouche du canon. -->
      <circle cx={X_DEPART + 14} cy={Y_SOMMET - 12} r="9" class="lueur" />
    {/if}
  {:else}
    <!-- Le nuage d'orage. -->
    <path d="M 26 34 Q 26 22 40 24 Q 46 12 60 18 Q 76 14 78 28 Q 90 30 84 40 L 30 40 Q 22 40 26 34 Z" class="nuage" />
    {#if eclair}
      <!-- La foudre : une ligne brisée, du nuage au sol. -->
      <path d="M 56 40 L 48 60 L 58 60 L 50 {Y_SOMMET - 4}" class="foudre" />
    {/if}
  {/if}

  <!-- Le bruit en route : des arcs qui avancent. -->
  {#each arcs as arc (arc.rang)}
    <path d="M {xDuBruit(arc.p)} 54 Q {xDuBruit(arc.p) + 12} 84 {xDuBruit(arc.p)} 112" class="bruit" style="opacity: {1 - 0.33 * arc.rang}" />
  {/each}

  <!-- Celui qui écoute : une tête, un corps. Un halo l'entoure quand le bruit arrive. -->
  {#if arrive}<circle cx={X_ARRIVEE} cy={Y_SOMMET - 12} r="15" class="halo" />{/if}
  <circle cx={X_ARRIVEE} cy={Y_SOMMET - 18} r="4" class="tete" />
  <line x1={X_ARRIVEE} y1={Y_SOMMET - 14} x2={X_ARRIVEE} y2={Y_SOMMET - 2} class="corps" />

  <!-- Les noms, et la distance. -->
  <text x={X_DEPART} y={HAUTEUR - 8} class="nom">{gauche}</text>
  <text x={X_ARRIVEE} y={HAUTEUR - 8} class="nom">{droite}</text>
  {#if distance !== ""}
    <line x1={X_DEPART + 36} y1={HAUTEUR - 12} x2={X_ARRIVEE - 36} y2={HAUTEUR - 12} class="regle" />
    <text x={(X_DEPART + X_ARRIVEE) / 2} y={HAUTEUR - 16} class="nom">{distance}</text>
  {/if}
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; border-radius: 12px; }
  .ciel { fill: #1b2740; }
  .ciel.eclaire { fill: #4a5f8f; }
  .etoile { fill: #e8edf7; }
  .sol { fill: #0d1420; }
  .tube { stroke: #c9d2e3; stroke-width: 5; stroke-linecap: round; }
  .roue { fill: none; stroke: #c9d2e3; stroke-width: 2; }
  .lueur { fill: #ffd54a; }
  .nuage { fill: #5c6b8a; }
  .foudre { fill: none; stroke: #ffd54a; stroke-width: 3; stroke-linejoin: round; }
  .bruit { fill: none; stroke: #9ecbff; stroke-width: 2.5; stroke-linecap: round; }
  .halo { fill: rgba(158, 203, 255, 0.25); stroke: #9ecbff; stroke-width: 1.5; }
  .tete { fill: #e8edf7; }
  .corps { stroke: #e8edf7; stroke-width: 2.5; stroke-linecap: round; }
  .nom { font-size: 10px; text-anchor: middle; fill: #c9d2e3; font-weight: 700; }
  .regle { stroke: #6f7f9f; stroke-width: 1; stroke-dasharray: 3 3; }
</style>
