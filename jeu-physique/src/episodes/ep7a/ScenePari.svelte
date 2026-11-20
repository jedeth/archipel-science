<!--
  ÉPISODE 7a — SCÈNE 1, « LE PARI »
  =================================
  La lampe s'allume : la lumière traverse le gaz partout, sauf vers 3,5 µm. Que fait la
  molécule avec cette lumière-là ? Aucune réponse n'est jugée maintenant : la scène suivante
  relira le pari.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Spectre from "./Spectre.svelte";
  import { LAMBDA_HCL } from "../../lib/liaison.js";
  import { REPONSES_DU_PARI } from "./donnees.js";
  let { auContinuer } = $props();
  let pari = $state(null);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    La lampe est allumée. La lumière traverse le gaz partout, sauf vers 3,5 µm : là, elle
    est presque arrêtée. À ton avis, que fait la molécule avec cette lumière-là ?
  </div>
  <Spectre creux={[{ lambda0: LAMBDA_HCL, profondeur: 0.9 }]} />
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-note">Ton pari est noté. On va voir.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari })}>Pousser la molécule</button>
    {/if}
  </div>
</div>
