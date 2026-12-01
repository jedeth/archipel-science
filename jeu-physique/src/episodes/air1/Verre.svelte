<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — LE DESSIN DU VERRE
  ============================================================
  Un verre droit plein d'eau, sa carte postale, une main, un doigt. Les trois scènes s'en
  servent : chacune dit ce qu'elle veut voir, ce composant dessine. Il ne calcule rien.

  L'ÉCHELLE : 10 points de dessin pour 1 centimètre. Le verre fait 7 cm de large et 10 cm de
  haut (70 points sur 100) ; la carte postale, 10,5 cm de large (105 points).

  COMMENT LE VERRE TOURNE. Le verre, son eau, sa carte et la main sont dessinés DEBOUT, dans
  un repère dont le centre est le milieu du verre. Un seul réglage les fait tourner ensemble :
  transform="rotate(angle)". À 0 degré le verre est debout ; à 180 degrés, il est retourné.
  Les flèches et le filet d'eau qui tombe, eux, ne tournent pas : ils sont dessinés pour le
  verre retourné, et les scènes ne les demandent que dans cette position.
-->
<script>
  let {
    description,            // la phrase lue par un lecteur d'écran à la place du dessin
    angle = 0,              // de combien le verre a tourné, en degrés (180 : tête en bas)
    main = false,           // true : une main tient la carte contre le verre
    trou = false,           // true : le fond du verre est percé d'un petit trou
    doigt = false,          // true : un doigt bouche le petit trou
    niveau = 1,             // la part d'eau encore dans le verre : 1 (plein) à 0 (vide)
    chute = 0,              // de combien la carte est tombée, en points (0 : elle tient)
    flecheDessous = false,  // true : une flèche montre l'air qui pousse sous la carte
    flecheDessus = false    // true : une flèche montre l'air qui entre par le petit trou
  } = $props();

  // Le filet d'eau sous le verre : il existe tant que la carte est tombée et qu'il reste de l'eau.
  let coule = $derived(chute > 0 && niveau > 0.02);
</script>

<svg viewBox="0 0 300 200" class="scene" role="img" aria-label={description}>
  <!-- la table -->
  <rect x="20" y="192" width="260" height="8" class="table" />
  {#if chute > 0}
    <!-- la flaque grandit quand le verre se vide -->
    <ellipse cx="150" cy="192" rx={20 + 70 * (1 - niveau)} ry="3.5" class="eau" />
  {/if}
  {#if coule}
    <rect x="118" y="150" width="64" height="42" class="eau filet" />
  {/if}

  <g transform={"translate(150 100) rotate(" + angle + ")"}>
    <!-- l'eau : elle touche l'ouverture (en y = -50) et descend avec le niveau -->
    <rect x="-33" y="-50" width="66" height={98 * niveau} class="eau" />
    <!-- le verre : deux parois et un fond, percé ou non -->
    <path d="M -35 -50 V 50 M 35 -50 V 50" class="paroi" />
    {#if trou}
      <path d="M -35 50 H -3 M 3 50 H 35" class="paroi" />
    {:else}
      <path d="M -35 50 H 35" class="paroi" />
    {/if}
    {#if doigt}
      <rect x="-7" y="52" width="14" height="34" rx="7" class="peau" />
      <rect x="-4.5" y="54" width="9" height="7" rx="3" class="ongle" />
    {/if}
    <!-- la carte, et la main qui la tient -->
    <g transform={"translate(0 " + -chute + ") rotate(" + Math.min(25, chute / 3) + ")"}>
      <rect x="-52.5" y="-54.5" width="105" height="4" rx="1" class="carte" />
    </g>
    {#if main}
      <rect x="-34" y="-68" width="62" height="13" rx="6.5" class="peau" />
      <rect x="20" y="-70" width="24" height="11" rx="5.5" class="peau" transform="rotate(20 20 -64)" />
    {/if}
  </g>

  {#if flecheDessous}
    <!-- l'air pousse la carte vers le haut. UNE flèche, de la même taille que celle du
         dessus : quand les deux sont là, on voit qu'elles s'annulent. -->
    <path d="M 150 190 V 164 M 145 170 L 150 162 L 155 170" class="fleche" />
  {/if}
  {#if flecheDessus}
    <!-- l'air entre par le petit trou, et pousse l'eau vers le bas -->
    <path d="M 150 14 V 40 M 145 34 L 150 42 L 155 34" class="fleche" />
  {/if}
</svg>

<style>
  .scene { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .table { fill: #e9e4d8; stroke: #c9c4b8; }
  .eau { fill: #8cc8ee; opacity: 0.85; }
  .filet { opacity: 0.6; }
  .paroi { fill: none; stroke: #6b7682; stroke-width: 3; stroke-linecap: round; }
  .carte { fill: #fffdf6; stroke: #27303d; stroke-width: 1.2; }
  .peau { fill: #f0c9a4; stroke: #b98a62; stroke-width: 1; }
  .ongle { fill: #fbe6d4; stroke: #b98a62; stroke-width: 0.6; }
  .fleche { fill: none; stroke: #5661d1; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
</style>
