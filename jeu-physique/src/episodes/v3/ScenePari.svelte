<!--
  ÉPISODE V3 — ÉTAPE 4 : « PARI »
  ===============================
  LIGNE-ONDES.md, 6, V3 : « Vincenzo Galilei avait remarqué qu'il ne suffit pas de doubler
  le poids qui tend une corde pour monter d'une octave. »

  Le joueur parie : que faut-il faire au poids pour que la corde batte deux fois plus vite ?
  Le pari n'est pas jugé ici. L'étape des mesures le rappellera, quand le compteur aura
  répondu.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Corde from "./Corde.svelte";
  import { TENSION, REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    Sous un poids de 10 N, la corde fait 50 allers-retours par seconde. On veut qu'elle en
    fasse 100, sans toucher à sa longueur : il faut la tendre davantage.
    <strong>Que faut-il faire au poids pour doubler la cadence de la corde ?</strong>
  </div>

  <!-- La corde au repos : sa hauteur est nulle partout. « () => 0 » est une fonction qui rend toujours 0. -->
  <Corde hauteur={() => 0} poids={TENSION} description="La corde au repos, tendue par un poids de 10 newtons." />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté. Le compteur va trancher.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Faire les mesures</button>
    {/if}
  </div>
</div>
