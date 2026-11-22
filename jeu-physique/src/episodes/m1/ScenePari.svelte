<!--
  ÉPISODE M1 — ÉTAPE « PARI »
  ===========================
  LIGNE-MESURE.md, 3.4, étape 4 : « Le grand carré, posé sur le côté le plus long,
  contient-il moins de carreaux que les deux petits réunis, autant, ou plus ? »
  Le pari est noté dans le carnet. Aucune réponse n'est jugée à ce moment : c'est la
  manipulation qui répondra.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import TroisCarres from "./TroisCarres.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    Voici le troisième carré, posé sur le côté le plus long. Il est penché : on ne voit pas
    tout de suite combien de carreaux il contient.
    <strong>Contient-il moins de carreaux que les deux petits réunis, autant, ou plus ?</strong>
  </div>

  <TroisCarres />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté : « {pari.texte} ». Pour le savoir, il faut compter le grand carré.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Compter le grand carré</button>
    {/if}
  </div>
</div>
