<!--
  ÉPISODE C1 — ÉTAPE « BILAN » (à la place des « flèches »)
  =========================================================
  Deux molécules d'eau avant ; deux dihydrogènes et un dioxygène après. Le joueur compte les
  atomes de chaque sorte (composant partagé BilanAtomes, aussi utilisé par C3).
-->
<script>
  import BilanAtomes from "../../composants/BilanAtomes.svelte";
  import { paillasseVide, ajouterMolecules, ajouterMolecule } from "../../lib/paillasse.js";

  let { auContinuer } = $props();
  const AVANT = ajouterMolecules(paillasseVide(), "H2O", 2);
  const APRES = ajouterMolecule(ajouterMolecules(paillasseVide(), "H2", 2), "O2");
  let tout = $state(false);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Le bilan : compte les atomes de chaque sorte, avant (deux molécules d'eau) et après (deux
    dihydrogènes et un dioxygène). Choisis la paillasse à regarder, compte, puis règle chaque
    case et touche « c'est le compte ».
  </div>
  <BilanAtomes avant={AVANT} apres={APRES} elements={["H", "O"]} auFini={() => { tout = true; }} />
  <div class="ecran-panneau">
    {#if tout}
      <p class="ecran-encadre">
        Autant d'atomes de chaque sorte avant et après : 4 hydrogènes, 2 oxygènes. Aucun atome
        n'a été créé, aucun n'a disparu : ils ont seulement changé de voisins. Une réaction
        chimique redistribue les atomes.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>L'écrire</button>
    {/if}
  </div>
</div>
