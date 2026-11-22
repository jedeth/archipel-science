<!--
  ÉPISODE V3 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  LIGNE-ONDES.md, 6, V3 : « Paris, 1636. Le père Marin Mersenne publie ses lois des cordes.
  Avant lui, Vincenzo Galilei, le père de Galilée, avait remarqué qu'il ne suffit pas de
  doubler le poids qui tend une corde pour monter d'une octave. »

  Le joueur pince la corde et la regarde vibrer, au ralenti. Puis il donne un premier avis,
  qui n'est pas jugé : qu'est-ce qui fixe la note d'une corde ? L'épisode y répond.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import CordePincee from "./CordePincee.svelte";
  import { LIEU, DATE } from "./histoire.js";
  import { TENSION, PINCEMENT_FORT, REPONSES_DE_L_ACCROCHE, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  let corde = $state(null);              // le composant CordePincee, rempli par bind:this
  let vibre = $state(false);             // la corde est-elle en train de vibrer ?
  let aPince = $state(false);            // le joueur a-t-il pincé au moins une fois ?
  let avis = $state(null);               // son premier avis, ou null

  function pincer() {
    vibre = true;
    corde.pincer(PINCEMENT_FORT);
  }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Dans l'épisode V2, tu as serré dans ta tête les masses d'une file, jusqu'à ne plus les
    distinguer. Voici ce qu'on obtient : une corde. Celle-ci mesure un mètre, pèse un
    gramme, et un poids la tend.
  </p>
  <p>
    Cette année-là, le père Marin Mersenne publie un gros livre sur la musique. Il veut
    savoir ce qui fixe la note d'une corde.
  </p>

  <CordePincee bind:this={corde} tension={TENSION} auBout={() => { vibre = false; aPince = true; }} />
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={pincer} disabled={vibre}>Pincer la corde</button>
    <!-- min-height : la phrase change ; on lui réserve sa place. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if vibre}
        Au ralenti : en vrai, tu ne verrais qu'un flou.
      {:else if aPince}
        La corde a repris sa place. Tu peux la pincer encore.
      {:else}
        La corde est au repos.
      {/if}
    </p>

    {#if aPince}
      <p class="question">À ton avis, qu'est-ce qui fixe la note d'une corde ?</p>
      <Choix reponses={REPONSES_DE_L_ACCROCHE} choisie={avis} bloque={avis !== null} enColonne auChoisir={(reponse) => { avis = reponse; }} />
      {#if avis !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">
          Ton avis est noté. Mersenne a mesuré, corde après corde. Tu vas faire comme lui,
          avec des instruments qu'il n'avait pas.
        </p>
        <Admis phrases={ADMIS_DE_L_ACCROCHE} />
        <button class="bouton-principal" onclick={auContinuer}>Regarder le montage</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { margin: 0; font-weight: 600; }
  .constat { min-height: 1.5em; }
</style>
