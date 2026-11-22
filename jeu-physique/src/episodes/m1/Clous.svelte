<!--
  ÉPISODE M1 — UN NOMBRE ÉCRIT EN CLOUS
  =====================================
  Dessine un nombre comme un scribe de Mésopotamie : en base soixante, avec des chevrons
  (qui valent dix) et des clous droits (qui valent un). C'est un schéma : les vrais clous
  sont groupés autrement dans l'argile.

  À poser à l'intérieur d'un <svg> :
    <Clous nombre={169} x={28} y={40} />      dessine « 2 ; 49 »
-->
<svelte:options namespace="svg" />

<script>
  import { enBaseSoixante, clousDuChiffre } from "../../lib/geoplan.js";

  let { nombre, x = 0, y = 0 } = $props();

  // La liste des signes à tracer, avec la position de chacun.
  // $derived.by : comme $derived, mais pour un calcul qui demande plusieurs lignes.
  let signes = $derived.by(() => {
    const liste = [];
    let curseur = 0;                       // où tracer le prochain signe, comme une plume qui avance
    for (const chiffre of enBaseSoixante(nombre)) {
      const { chevrons, clous } = clousDuChiffre(chiffre);
      for (let i = 0; i < chevrons; i++) {
        liste.push({ sorte: "chevron", x: curseur });
        curseur = curseur + 7;
      }
      if (chevrons > 0 && clous > 0) { curseur = curseur + 2; }
      for (let i = 0; i < clous; i++) {
        liste.push({ sorte: "clou", x: curseur });
        curseur = curseur + 5;
      }
      curseur = curseur + 9;               // un blanc avant le chiffre suivant
    }
    return liste;
  });
</script>

<!-- transform déplace tout le groupe à l'endroit demandé. -->
<g transform="translate({x}, {y})">
  {#each signes as signe, i (i)}
    {#if signe.sorte === "chevron"}
      <!-- Un chevron : deux traits qui se rejoignent à gauche, comme le signe « < ». -->
      <polyline points="{signe.x + 6},0 {signe.x},5 {signe.x + 6},10" class="chevron" />
    {:else}
      <!-- Un clou : une petite tête en triangle, et sa tige. -->
      <polygon points="{signe.x},0 {signe.x + 4},0 {signe.x + 2},3.5" class="tete" />
      <line x1={signe.x + 2} y1="3" x2={signe.x + 2} y2="10" class="tige" />
    {/if}
  {/each}
</g>

<style>
  .chevron { fill: none; stroke: #4a3520; stroke-width: 2; stroke-linejoin: round; }
  .tete { fill: #4a3520; }
  .tige { stroke: #4a3520; stroke-width: 1.6; }
</style>
