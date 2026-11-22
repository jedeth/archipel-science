<!--
  ÉPISODE C3 — ÉTAPE « TROUVAILLE »
  =================================
  LIGNE-CHIMIE-EAU.md, C3 : combustion, méthane, dioxyde et monoxyde de carbone, tétraèdre.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">La combustion du méthane</p>
    <Formule latex={"\\mathrm{CH_{4}} + 2\\,\\mathrm{O_{2}} \\longrightarrow \\mathrm{CO_{2}} + 2\\,\\mathrm{H_{2}O}"} bloc />
    <p>Brûler, c'est réagir avec le dioxygène de l'air. Le méthane, gaz de la cuisinière, donne du <strong>dioxyde de carbone</strong> (invisible) et de l'eau (la buée).</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le monoxyde de carbone</p>
    <p>Quand l'air manque, le carbone ne prend qu'un oxygène : du <strong>monoxyde de carbone</strong>, CO, toxique. « Di » veut dire deux, « mono » un seul : les noms comptent les oxygènes.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Ajuster une équation</p>
    <p>Trouver les nombres de molécules pour que chaque sorte d'atome soit aussi nombreuse des deux côtés. On commence par l'atome qui n'est que dans une molécule de chaque côté.</p>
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
