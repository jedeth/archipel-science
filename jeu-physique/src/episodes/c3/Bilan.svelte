<!--
  ÉPISODE C3 — ÉTAPE « BILAN »
  ============================
  Un méthane et deux dioxygènes avant ; un dioxyde de carbone et deux molécules d'eau après.
  Le joueur compte les atomes de chaque sorte, carbone compris (composant BilanAtomes).
-->
<script>
  import BilanAtomes from "../../composants/BilanAtomes.svelte";
  import { paillasseVide, ajouterMolecules, ajouterMolecule } from "../../lib/paillasse.js";

  let { auContinuer } = $props();
  const AVANT = ajouterMolecules(ajouterMolecule(paillasseVide(), "CH4"), "O2", 2);
  const APRES = ajouterMolecules(ajouterMolecule(paillasseVide(), "CO2"), "H2O", 2);
  let tout = $state(false);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Le bilan : compte les atomes de chaque sorte, avant (un méthane et deux dioxygènes) et après
    (un dioxyde de carbone et deux molécules d'eau). Règle chaque case, puis « c'est le compte ».
  </div>
  <BilanAtomes avant={AVANT} apres={APRES} elements={["C", "H", "O"]} auFini={() => { tout = true; }} />
  <div class="ecran-panneau">
    {#if tout}
      <p class="ecran-encadre">
        1 carbone, 4 hydrogènes, 4 oxygènes, avant comme après. Brûler, c'est encore une
        redistribution d'atomes : rien ne se perd dans la flamme, pas même ce qu'on ne voit pas.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>L'écrire</button>
    {/if}
  </div>
</div>
