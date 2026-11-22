<!--
  ÉPISODE V1 — ÉTAPE 4 : « PARI »
  ===============================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 4 : « on écarte la masse de gauche de 2 cm et on
  la lâche, l'autre étant immobile. La masse de droite reste-t-elle immobile, tremble-t-elle
  un peu, ou finit-elle par prendre tout le mouvement ? »

  Le dessin montre la masse de gauche écartée de 2 cm, prête à être lâchée. Le joueur
  parie ; le pari n'est pas jugé ici. L'étape suivante le rappellera.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import DeuxMasses from "./DeuxMasses.svelte";
  import { ECART_DU_LACHER, REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    La masse de gauche est écartée de 2 cm. La masse de droite est au repos. On va lâcher
    la masse de gauche, et attendre.
    <strong>Que fait la masse de droite ?</strong>
  </div>

  <DeuxMasses gauche={ECART_DU_LACHER} droite={0}
              description="Les deux masses reliées par le petit ressort. La masse de gauche est écartée de 2 centimètres vers la droite." />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté. Pour le savoir, il faut lâcher la masse, et regarder assez longtemps.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Lâcher la masse</button>
    {/if}
  </div>
</div>
