<!--
  ÉPISODE 6b — SCÈNE 4, « LA FORMULE »
  ====================================
  EPISODE-6-PENDULE.md : « ½ m v² = m g h, donc v = √(2 g h) au point bas. La masse se
  simplifie à nouveau. » Les gestes se font par choix (composant GestesGuides du 5b).
-->
<script>
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { DEPART_DE_LA_FORMULE, GESTES_DE_LA_FORMULE } from "./donnees.js";
  let { auContinuer } = $props();
  let fini = $state(false);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Ce que la hauteur a rangé, le mouvement le rend en bas : l'énergie du mouvement au point
    bas (épisode 5b) égale l'énergie de hauteur au lâcher. Isole la vitesse v.
  </div>
  <GestesGuides depart={DEPART_DE_LA_FORMULE} etapes={GESTES_DE_LA_FORMULE} auFinir={() => { fini = true; }} />
  {#if fini}
    <div class="ecran-panneau">
      <p class="ecran-encadre">La vitesse en bas ne dépend que de la hauteur : ni de la masse, ni du chemin. C'est ce que montrait la ligne CD.</p>
      <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
    </div>
  {/if}
</div>
