<!--
  ÉPISODE M3 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNE-MESURE.md, 5.1, étape 11 : « Euclide trace des droites et des cercles. Cent ans
  avant lui, Ménechme coupait des cônes. Que donne un cône coupé de biais ? »

  CORRECTION (voir histoire.js) : les dates lues le 22 novembre 2026 donnent plutôt quelques
  dizaines d'années que cent ans entre Ménechme et Euclide. Le jeu écrit « quelques
  dizaines d'années ».

  La porte ouvre sur l'épisode M4, « Le cône coupé ». Le joueur fait un pari, qui n'est pas
  jugé : c'est M4 qui répondra.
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
    Avec sa règle et son compas, Euclide ne trace que des droites et des cercles. Quelques
    dizaines d'années avant lui, un autre géomètre, Ménechme, étudiait d'autres courbes :
    celles qu'on obtient en coupant un cône.
  </p>
  <p class="question">Un cône coupé de biais : quelle courbe la coupe dessine-t-elle ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode M4, « Le cône coupé ».</p>
      <p class="fin">Fin de l'épisode M3.</p>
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
