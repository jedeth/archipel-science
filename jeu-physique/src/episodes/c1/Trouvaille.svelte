<!--
  ÉPISODE C1 — ÉTAPE « TROUVAILLE »
  =================================
  LIGNE-CHIMIE-EAU.md, C1 : atome, molécule, électrolyse, équation de réaction, coefficient.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Atomes et molécules</p>
    <p>Les boules sont des <strong>atomes</strong> ; accrochés ensemble, ils font une <strong>molécule</strong>. L'eau, H₂O : un oxygène, deux hydrogènes. Le petit chiffre en bas, l'indice, compte les atomes d'une sorte dans une molécule.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'électrolyse</p>
    <p>Défaire une molécule avec le courant d'une pile.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'équation de réaction, les coefficients</p>
    <Formule latex={"2\\,\\mathrm{H_{2}O} \\longrightarrow 2\\,\\mathrm{H_{2}} + \\mathrm{O_{2}}"} bloc />
    <p>La flèche se lit « donne ». Le grand chiffre devant une formule, le <strong>coefficient</strong>, compte les molécules. On règle les coefficients, jamais les formules, pour que chaque sorte d'atome soit aussi nombreuse des deux côtés : une réaction redistribue les atomes, elle n'en crée ni n'en détruit aucun.</p>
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
