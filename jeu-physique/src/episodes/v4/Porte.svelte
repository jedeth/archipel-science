<!--
  ÉPISODE V4 — ÉTAPE 10 : « PORTE »
  =================================
  LIGNE-ONDES.md, 6, V4 : « Deux sons peuvent-ils donner du silence ? »

  La porte ouvre sur l'épisode V5 (« Deux ondes au même endroit »). Le joueur fait un pari,
  qui n'est pas jugé : V5 y répondra.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  // auRecommencer : rejoue l'épisode ; auQuitter : ramène à l'accueil.
  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>
  <p>
    Un son, c'est de l'air qui se serre puis se détend. Imagine deux haut-parleurs qui
    jouent la même note, dans la même pièce.
  </p>
  <p class="question">Deux sons peuvent-ils donner du silence ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton pari est noté : « {pari.texte} ». L'épisode suivant, « Deux ondes au même
        endroit », met deux sources côte à côte, sur l'eau puis dans l'air, et promène un
        micro entre elles.
      </p>
      <p class="fin">Fin de l'épisode V4.</p>
      <!-- Chaque bouton n'apparaît que si le parent a donné la fonction correspondante. -->
      {#if auQuitter !== null}<button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>{/if}
      {#if auRecommencer !== null}<button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'épisode</button>{/if}
    {/if}
  </div>
</div>

<style>
  .porte { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
