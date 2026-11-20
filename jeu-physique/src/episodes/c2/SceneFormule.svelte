<!--
  ÉPISODE C2 — SCÈNE 4, « RETOURNER L'ÉQUATION »
  ==============================================
  LIGNE-CHIMIE-EAU.md, C2 : « l'équation de C1, retournée. Une équation de réaction a un sens,
  que le signe égal des mathématiques n'a pas. »
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";
  import { GESTES_DE_LA_FORMULE } from "./donnees.js";

  let { auContinuer } = $props();
  let geste = $state(null);

  const C1 = equationEnLatex([{ coef: 2, formule: "H2O" }], [{ coef: 2, formule: "H2" }, { coef: 1, formule: "O2" }]);
  const REACTIFS = [{ coef: 2, formule: "H2" }, { coef: 1, formule: "O2" }];
  const PRODUITS = [{ coef: 2, formule: "H2O" }];
  const C2 = equationEnLatex(REACTIFS, PRODUITS);
  const g = compterCote(REACTIFS), d = compterCote(PRODUITS);
  let fini = $derived(geste !== null && geste.bon);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Dans l'épisode C1, on défaisait l'eau. Ici, on la refait. Comment écrire cette réaction à
    partir de celle de C1 ?
  </div>
  <Formule latex={fini ? C2 : C1} bloc />
  <div class="ecran-panneau">
    {#if !fini}
      <div class="gestes">
        {#each GESTES_DE_LA_FORMULE as x (x.id)}
          <button class="bouton-secondaire geste" onclick={() => { geste = x; }}>{x.texte}</button>
        {/each}
      </div>
      {#if geste !== null && !geste.bon}<p class="ecran-encadre detour">{geste.consequence}</p>{/if}
    {:else}
      <table class="ecran-carnet compte">
        <thead><tr><th>atomes</th><th>à gauche</th><th>à droite</th></tr></thead>
        <tbody>
          <tr class="egal"><td>hydrogène</td><td>{g.H}</td><td>{d.H}</td></tr>
          <tr class="egal"><td>oxygène</td><td>{g.O}</td><td>{d.O}</td></tr>
        </tbody>
      </table>
      <p class="ecran-encadre">
        Les mêmes molécules, les mêmes nombres, la flèche dans l'autre sens. Une équation de
        réaction a un sens : elle dit ce qui disparaît (à gauche) et ce qui apparaît (à droite).
        Défaire l'eau coûte de l'électricité ; la refaire en rend.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
    {/if}
  </div>
</div>

<style>
  .gestes { display: grid; gap: 8px; }
  .geste { min-height: 48px; text-align: left; }
  .compte { margin: 6px auto; }
  .compte tr.egal td { background: #e3f4ea; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
