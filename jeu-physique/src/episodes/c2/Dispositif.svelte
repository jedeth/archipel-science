<!--
  ÉPISODE C2 — ÉTAPE « DISPOSITIF »
  =================================
  La pile à combustible : elle reçoit du dihydrogène et du dioxygène, elle rend de
  l'électricité et de l'eau. L'anachronisme (une machine de 1842 et d'Apollo à côté de 1783)
  est dit dans « ce qu'on admet ».
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { ADMIS_DU_DISPOSITIF } from "./donnees.js";
  let { auContinuer } = $props();
</script>

<div class="ecran dispositif">
  <h2>La pile à combustible</h2>
  <svg viewBox="0 0 300 150" class="pile" role="img" aria-label="Une pile à combustible : du dihydrogène entre à gauche, du dioxygène à droite ; de l'eau coule en bas ; une lampe s'allume au-dessus">
    <rect x="95" y="50" width="110" height="70" rx="8" class="boite" />
    <text x="150" y="90" class="t-boite">pile</text>
    <line x1="20" y1="85" x2="92" y2="85" class="tuyau" /><text x="20" y="77" class="t">dihydrogène</text>
    <line x1="208" y1="85" x2="280" y2="85" class="tuyau" /><text x="280" y="77" class="t fin">dioxygène</text>
    <line x1="150" y1="122" x2="150" y2="140" class="tuyau eau" /><text x="158" y="142" class="t">eau</text>
    <polyline points="120,50 120,25 180,25 180,50" class="fil" />
    <circle cx="150" cy="25" r="9" class="lampe" /><text x="150" y="12" class="t milieu">électricité</text>
  </svg>
  <p>
    Une machine où entrent deux gaz, le dihydrogène et le dioxygène. Il en sort de l'eau, et du
    courant, qui allume une lampe. C'est l'électrolyse de l'épisode C1, à l'envers.
  </p>
  <p>Sur la paillasse, tu vas refaire l'eau avec les boules.</p>
  <Admis phrases={ADMIS_DU_DISPOSITIF} />
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .dispositif { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 18px; }
  .pile { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .boite { fill: #e9e4d8; stroke: #6b7682; stroke-width: 1.5; }
  .t-boite { font-size: 11px; text-anchor: middle; fill: var(--encre); }
  .tuyau { stroke: #9aa3ad; stroke-width: 5; }
  .tuyau.eau { stroke: #6fb3df; }
  .fil { fill: none; stroke: #b45309; stroke-width: 1.6; }
  .lampe { fill: #ffd54f; stroke: #b45309; stroke-width: 1.2; }
  .t { font-size: 8px; fill: var(--encre-douce); }
  .t.fin { text-anchor: end; }
  .t.milieu { text-anchor: middle; }
</style>
