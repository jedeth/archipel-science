<!--
  ÉPISODE V2 — ÉTAPE 4 : « PARI »
  ===============================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 4 : « on pousse la première masse deux fois plus
  fort. La secousse arrive-t-elle au second repère plus tôt, au même instant, ou plus tard ? »

  Le joueur parie ; le pari n'est pas jugé ici. L'étape des mesures le rappellera, quand le
  chronomètre aura répondu.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import File from "./File.svelte";
  import { MASSES_VISIBLES, REPERES, REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let pari = $state(null);
  // La file au repos : autant de zéros que de masses visibles.
  const AU_REPOS = new Array(MASSES_VISIBLES).fill(0);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    La poussée douce lève la première masse de 1 cm : la bosse va d'un repère à l'autre
    en 1,58 s. On règle le poussoir sur la poussée forte : 2 cm, dans le même temps.
    <strong>Poussée deux fois plus fort, la bosse arrive-t-elle au second repère plus tôt, au même instant, ou plus tard ?</strong>
  </div>

  <File positions={AU_REPOS} reperes={REPERES}
        description="La file au repos, avec ses deux repères." />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté. Le chronomètre va trancher.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Faire les mesures</button>
    {/if}
  </div>
</div>
