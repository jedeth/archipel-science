<!--
  ÉPISODE V5 — ÉTAPE 4 : « PARI »
  ===============================
  LIGNE-ONDES.md, 6, V5 : « deux haut-parleurs jouent la même note. Existe-t-il des endroits
  où l'on n'entend presque rien ? »

  Le joueur parie ; le pari n'est pas jugé ici. L'étape des relevés le rappellera, au
  premier endroit calme qu'il notera.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Salle from "./Salle.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    Les deux haut-parleurs jouent ensemble. Au milieu du rail, l'aiguille marque 2. On va
    maintenant promener le micro le long du rail.
    <strong>Existe-t-il des endroits où le micro n'entend presque rien, alors que les deux haut-parleurs jouent ?</strong>
  </div>

  <Salle micro={0} />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté. Le micro va trancher.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Promener le micro</button>
    {/if}
  </div>
</div>
