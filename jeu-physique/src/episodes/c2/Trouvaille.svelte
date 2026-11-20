<!--
  ÉPISODE C2 — ÉTAPE « TROUVAILLE »
  =================================
  LIGNE-CHIMIE-EAU.md, C2 : synthèse, décomposition, combustion ; hydrogène, « qui engendre
  l'eau ».
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Décomposition et synthèse</p>
    <Formule latex={"2\\,\\mathrm{H_{2}} + \\mathrm{O_{2}} \\longrightarrow 2\\,\\mathrm{H_{2}O}"} bloc />
    <p>Défaire un corps en corps plus simples, c'est une <strong>décomposition</strong> (l'électrolyse de C1). Le fabriquer à partir d'eux, une <strong>synthèse</strong>. La même réaction, dans les deux sens : la flèche dit lequel.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Une combustion</p>
    <p>Brûler le dihydrogène dans le dioxygène, comme Lavoisier : une <strong>combustion</strong>. Elle rend de l'énergie, en chaleur et en lumière. La pile à combustible fait la même réaction, sans flamme, et rend l'énergie surtout en électricité.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'eau n'est pas un élément</p>
    <p>Pendant des siècles, l'eau a été un élément. On sait la défaire et la refaire : elle est faite d'hydrogène et d'oxygène. Défaire coûte, refaire rend.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as p (p.terme)}<div class="pastille"><dt>{p.terme}</dt><dd>{p.origine}</dd></div>{/each}
  </dl>
  <p class="source">Étymologie vérifiée dans le Trésor de la langue française.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .trouvaille { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  h3 { margin: 16px 0 6px 0; font-size: 16px; }
  .nom { margin-bottom: 10px; }
  .nom p { margin: 0 0 6px 0; }
  .mot { font-weight: 700; font-size: 16px; }
  .pastilles { margin: 0; }
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
  .source { font-size: 12px; color: var(--encre-douce); }
</style>
