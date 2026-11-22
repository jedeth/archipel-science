<!--
  ÉPISODE M5 — ÉTAPE 4 : « PARI »
  ===============================
  LIGNE-MESURE.md, 7.1, étape 4 : « Si l'angle double, la corde double-t-elle ? »

  Le dessin montre la corde de 30°. Le joueur parie ; le pari n'est pas jugé ici. La table
  le rappellera.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Cercle from "./Cercle.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    Voici la corde d'un angle de 30°. Hipparque veut une table : pour chaque angle, sa corde.
    <strong>Si l'angle double, de 30° à 60°, la corde double-t-elle aussi ?</strong>
  </div>

  <Cercle angle={30} description="Un cercle, deux rayons qui font un angle de 30 degrés, et la corde qui joint leurs bouts." />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté. Pour le savoir, il faut ouvrir l'angle, et lire la corde.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Remplir la table</button>
    {/if}
  </div>
</div>
