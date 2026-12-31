<!--
  L'ÉTABLI DES MODÈLES : CE QUE GIAC A DÉMONTRÉ
  =============================================
  Une liste de formules, chacune suivie de ce qu'elle dit. Les formules sont recopiées : Giac ne
  tourne pas à l'écran, ce sont les essais de src/physique/ qui les lui redemandent.

      <Demontre liste={lu.loi.demontre} />
      <Demontre liste={lu.modele.demontre} enLigne />     (la formule dans la phrase, puis à la ligne)
-->
<script>
  import Formule from "../composants/Formule.svelte";

  let {
    liste,             // [{ tex, dit }]
    enLigne = false,   // vrai : une petite formule puis un retour à la ligne ; faux : la formule sur sa ligne, à gauche
  } = $props();
</script>

<ul class:blocs={!enLigne}>
  {#each liste as { tex, dit }}
    <li>
      {#if enLigne}<Formule latex={tex} /><br />{dit}
      {:else}<span class="defile"><Formule latex={tex} bloc /></span>{dit}{/if}
    </li>
  {/each}
</ul>

<style>
  ul { margin: 8px 0 0; padding-left: 20px; }
  li { margin: 6px 0; }
  ul.blocs li { margin: 8px 0; }
  /* Une formule plus large que l'écran défile dans sa ligne, sans élargir la page. */
  .defile { display: block; overflow-x: auto; overflow-y: hidden; padding: 3px 0; }
  .defile :global(.formule.bloc) { text-align: left; }
  .defile :global(.katex-display) { margin: 0; text-align: left; }
  .defile :global(.katex-display > .katex) { text-align: left; }
</style>
