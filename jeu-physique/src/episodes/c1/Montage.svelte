<!--
  ÉPISODE C1 — LE MONTAGE DESSINÉ
  ===============================
  Une pile, deux fils plongés dans un bac d'eau, deux tubes gradués retournés qui recueillent
  les gaz. Les volumes viennent de la scène (en mL) ; des bulles montent pendant que le
  courant passe. Échelle : 40 mL sur toute la hauteur d'un tube.
-->
<script>
  let { v1 = 0, v2 = 0, courant = false, temps = 0 } = $props();
  const MAX = 40;
  const HAUT = 30, BAS = 150;        // le haut et le bas des tubes, en points
  function niveau(v) { return HAUT + (Math.min(v, MAX) / MAX) * (BAS - HAUT); }
  // Des bulles qui montent, à des places fixes, décalées dans le temps.
  const BULLES = [0, 0.25, 0.5, 0.75];
</script>

<svg viewBox="0 0 300 200" class="montage" role="img"
     aria-label={"La pile, un bac d'eau et deux tubes retournés : " + Math.round(v1) + " mL de gaz dans le premier, " + Math.round(v2) + " mL dans le second"}>
  <!-- La pile -->
  <rect x="122" y="8" width="56" height="26" rx="4" class="pile" />
  <text x="150" y="25" class="t-pile">pile</text>
  <text x="128" y="20" class="borne">−</text><text x="170" y="20" class="borne">+</text>
  <!-- Le bac d'eau -->
  <rect x="40" y="110" width="220" height="80" class="eau" />
  <rect x="40" y="110" width="220" height="80" class="bac" />
  <!-- Les fils, jusqu'au bas des tubes -->
  <polyline points="128,34 128,60 95,60 95,186 100,186 100,160" class="fil" />
  <polyline points="172,34 172,60 205,60 205,186 200,186 200,160" class="fil" />
  <!-- Les deux tubes, avec leurs graduations et leur gaz -->
  {#each [[100, v1, "dihydrogène"], [200, v2, "dioxygène"]] as [x, v, nom] (x)}
    <rect x={x - 14} y={HAUT} width="28" height={BAS - HAUT + 20} rx="12" class="tube-eau" />
    <rect x={x - 14} y={HAUT} width="28" height={niveau(v) - HAUT} class="gaz" />
    <rect x={x - 14} y={HAUT} width="28" height={BAS - HAUT + 20} rx="12" class="tube" />
    {#each [10, 20, 30, 40] as g (g)}
      <line x1={x + 8} y1={niveau(g)} x2={x + 14} y2={niveau(g)} class="graduation" />
      <text x={x + 17} y={niveau(g) + 3} class="t-grad">{g}</text>
    {/each}
    {#if courant}
      {#each BULLES as d (d)}
        <circle cx={x - 6 + d * 12} cy={BAS + 15 - (((temps * 0.9 + d) % 1) * (BAS + 15 - niveau(v)))} r="1.6" class="bulle" />
      {/each}
    {/if}
  {/each}
  <text x="70" y="22" class="t-tube">tube 1</text>
  <text x="230" y="22" class="t-tube">tube 2</text>
</svg>

<style>
  .montage { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .pile { fill: #3a3f47; }
  .t-pile { font-size: 9px; fill: #ffffff; text-anchor: middle; }
  .borne { font-size: 9px; fill: #ffffff; font-weight: 700; }
  .eau { fill: #cfe7f5; }
  .bac { fill: none; stroke: #6b7682; stroke-width: 1.5; }
  .fil { fill: none; stroke: #b45309; stroke-width: 1.6; }
  .tube-eau { fill: #cfe7f5; }
  .gaz { fill: #ffffff; }
  .tube { fill: none; stroke: #4a5560; stroke-width: 1.4; }
  .graduation { stroke: #4a5560; stroke-width: 0.8; }
  .t-grad { font-size: 6px; fill: var(--encre-douce); }
  .t-tube { font-size: 8px; text-anchor: middle; fill: var(--encre-douce); }
  .bulle { fill: #ffffff; stroke: #6b7682; stroke-width: 0.5; }
</style>
