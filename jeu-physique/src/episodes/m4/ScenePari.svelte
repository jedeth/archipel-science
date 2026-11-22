<!--
  ÉPISODE M4 — ÉTAPE 4 : « PARI »
  ===============================
  LIGNE-MESURE.md, 6.1, étape 4 : « En penchant la lampe, combien de sortes de courbes
  peut-on obtenir ? »

  Le dessin montre la lampe un peu penchée : la tache n'est déjà plus ronde. Le joueur
  parie ; le pari n'est pas jugé ici. La manipulation le rappellera.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Lampe from "./Lampe.svelte";
  import { REPONSES_DU_PARI, DISTANCE_DE_DEPART } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  // L'inclinaison de la lampe sur le dessin du pari, en degrés : assez pour voir un ovale.
  const INCLINAISON_DU_PARI = 30;

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    La lampe est maintenant penchée vers le haut. La tache n'est plus ronde : son bord
    dessine une autre courbe.
    <strong>En penchant la lampe de plus en plus, combien de sortes de courbes obtient-on ?</strong>
  </div>

  <Lampe inclinaison={INCLINAISON_DU_PARI} distance={DISTANCE_DE_DEPART} />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté. Pour le savoir, il faut pencher la lampe, et regarder le mur.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Pencher la lampe</button>
    {/if}
  </div>
</div>
