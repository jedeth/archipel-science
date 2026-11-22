<!--
  ÉPISODE V6 — LE DESSIN DES DEUX PRÉVISIONS
  ==========================================
  Le montage vu de dessus : une lampe à gauche, un écran percé de deux fentes au milieu, un
  écran qui reçoit la lumière à droite. Le dessin montre ce que l'on PRÉVOIT sur l'écran de
  droite, selon l'idée qu'on se fait de la lumière :

    - des GRAINS filent en ligne droite : ils passent par une fente ou par l'autre, et
      dessinent deux bandes brillantes ;
    - une ONDE sort de chaque fente en ronds, comme dans la cuve de l'épisode V5 : les deux
      ondes se superposent, et dessinent des bandes brillantes et noires tour à tour.

  CE N'EST PAS À L'ÉCHELLE : en vrai, les fentes sont écartées de deux dixièmes de
  millimètre, et l'écran est à deux mètres.
-->
<script>
  let {
    idee = "grains",        // "grains" ou "onde" : l'idée dont on montre la prévision
    description = "Le montage vu de dessus : une lampe, deux fentes, un écran."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 180;
  const LAMPE = { x: 22, y: 90 };
  const X_FENTES = 120;             // l'écran percé
  const Y_FENTES = [72, 108];       // la hauteur des deux fentes
  const X_ECRAN = 300;              // l'écran qui reçoit la lumière
  const Y_BAS = 160;                // le bas du mur et de l'écran (les légendes sont écrites dessous)

  // ---- La prévision « grains » ---------------------------------------------------------------
  // Chaque grain part de la lampe, passe par une fente, et continue TOUT DROIT jusqu'à
  // l'écran. On calcule où cette droite coupe l'écran (une règle de trois sur les hauteurs).
  function arriveeDesGrains(yDeLaFente) {
    const pente = (yDeLaFente - LAMPE.y) / (X_FENTES - LAMPE.x);
    return LAMPE.y + pente * (X_ECRAN - LAMPE.x);
  }
  const ARRIVEES = Y_FENTES.map((y) => arriveeDesGrains(y));
  // Quelques grains le long de chaque droite, pour le dessin.
  const GRAINS = [];
  for (const yDeLaFente of Y_FENTES) {
    for (let part = 0.15; part < 1; part += 0.14) {
      GRAINS.push({ x: LAMPE.x + part * (X_ECRAN - LAMPE.x), y: LAMPE.y + part * (arriveeDesGrains(yDeLaFente) - LAMPE.y) });
    }
  }

  // ---- La prévision « onde » -----------------------------------------------------------------
  // Les ronds qui sortent de chaque fente : des demi-cercles de plus en plus grands.
  const RAYONS = [24, 48, 72, 96, 120, 144, 168];
  // Les bandes sur l'écran : sept bandes brillantes, séparées par des bandes noires.
  const BANDES = [-3, -2, -1, 0, 1, 2, 3].map((numero) => 90 + numero * 22);
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <rect x="0" y="0" width={LARGEUR} height={HAUTEUR} rx="12" class="fond" />

  <!-- La lampe. -->
  <circle cx={LAMPE.x} cy={LAMPE.y} r="8" class="lampe" />
  <text x={LAMPE.x} y={LAMPE.y + 24} class="etiquette">lampe</text>

  {#if idee === "grains"}
    <!-- Les grains : des points le long de deux droites. -->
    {#each ARRIVEES as y, rang (rang)}
      <line x1={LAMPE.x} y1={LAMPE.y} x2={X_ECRAN} y2={y} class="droite" />
    {/each}
    {#each GRAINS as grain (grain.x + "-" + grain.y)}
      <circle cx={grain.x} cy={grain.y} r="2.2" class="grain" />
    {/each}
    <!-- Sur l'écran : deux bandes brillantes, là où arrivent les deux droites. -->
    {#each ARRIVEES as y, rang (rang)}
      <rect x={X_ECRAN} y={y - 9} width="14" height="18" class="bande" />
    {/each}
  {:else}
    <!-- L'onde : des ronds qui sortent de chaque fente, et se croisent. -->
    <!-- "A r r 0 0 1 x y" trace un arc de cercle de rayon r jusqu'au point (x, y). -->
    {#each Y_FENTES as yDeLaFente (yDeLaFente)}
      {#each RAYONS as rayon (rayon)}
        <path d="M {X_FENTES} {yDeLaFente - rayon} A {rayon} {rayon} 0 0 1 {X_FENTES} {yDeLaFente + rayon}" class="rond" />
      {/each}
    {/each}
    <!-- Sur l'écran : des bandes brillantes et noires tour à tour. -->
    {#each BANDES as y (y)}
      <rect x={X_ECRAN} y={y - 6} width="14" height="12" class="bande" />
    {/each}
  {/if}

  <!-- L'écran percé de deux fentes : trois morceaux de mur. Dessiné par-dessus le reste. -->
  <rect x={X_FENTES - 3} y="8" width="6" height={Y_FENTES[0] - 12} class="mur" />
  <rect x={X_FENTES - 3} y={Y_FENTES[0] + 4} width="6" height={Y_FENTES[1] - Y_FENTES[0] - 8} class="mur" />
  <rect x={X_FENTES - 3} y={Y_FENTES[1] + 4} width="6" height={Y_BAS - Y_FENTES[1] - 4} class="mur" />
  <text x={X_FENTES} y={HAUTEUR - 3} class="etiquette">deux fentes</text>

  <!-- L'écran qui reçoit la lumière : un cadre, dans lequel sont dessinées les bandes. -->
  <rect x={X_ECRAN} y="8" width="14" height={Y_BAS - 8} class="ecran" />
  <text x={X_ECRAN + 7} y={HAUTEUR - 3} class="etiquette">écran</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; border-radius: 12px; }
  .fond { fill: #10151f; }
  .lampe { fill: #ffd54a; }
  .droite { stroke: #ff6b5a; stroke-width: 1; stroke-dasharray: 3 4; opacity: 0.6; }
  .grain { fill: #ff6b5a; }
  .rond { fill: none; stroke: #ff6b5a; stroke-width: 1.2; opacity: 0.55; }
  .mur { fill: #c9d2e3; }
  .ecran { fill: none; stroke: #c9d2e3; stroke-width: 1.5; }
  .bande { fill: #ff4a36; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: #c9d2e3; font-weight: 700; }
</style>
