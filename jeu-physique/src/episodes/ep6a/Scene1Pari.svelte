<!--
  ÉPISODE 6a — SCÈNE 1, « PARIER »
  ================================
  EPISODE-6-PENDULE.md : « on remplace la bille par une bille deux fois plus lourde, au bout
  du même fil. La période est-elle plus longue, identique ou plus courte ? (Pour le ressort,
  elle changeait.) » Le pari n'est pas jugé : il est revu à la scène 2.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import PendulePlein from "./PendulePlein.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  let { auContinuer } = $props();
  let pari = $state(null);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Même fil, 25 cm. On remplace la bille de 50 g par une bille de 100 g, deux fois plus
    lourde. Pour le ressort, doubler la masse changeait la période. Et ici : un aller-retour
    dure-t-il…
  </div>
  <div class="deux">
    <PendulePlein longueur={25} angle={0} masse={50} />
    <PendulePlein longueur={25} angle={0} masse={100} />
  </div>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-note">Ton pari est noté : tu vas le vérifier.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari })}>Chronométrer</button>
    {/if}
  </div>
</div>

<style>
  .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
</style>
