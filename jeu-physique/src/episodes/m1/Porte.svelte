<!--
  ÉPISODE M1 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNE-MESURE.md, 3.4, étape 11 : « Le scribe connaissait deux côtés et en calculait un
  troisième. Mais comment mesurer la hauteur d'une pyramide, quand on ne peut ni y grimper
  ni toucher son sommet, et qu'on ne connaît aucun de ses côtés penchés ? »

  La porte ouvre sur l'épisode M2, « L'ombre de la pyramide ». Le joueur fait un pari, qui
  n'est pas jugé : c'est M2 qui répondra.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>
  <p>
    Le scribe connaissait deux côtés d'un triangle, et en calculait un troisième. Mais une
    pyramide ? On ne peut pas y grimper avec une corde droite, ni toucher son sommet, et
    l'on ne connaît aucun de ses côtés penchés.
  </p>
  <p class="question">Comment mesurer sa hauteur ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode M2, « L'ombre de la pyramide ».</p>
      <p class="fin">Fin de l'épisode M1.</p>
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
