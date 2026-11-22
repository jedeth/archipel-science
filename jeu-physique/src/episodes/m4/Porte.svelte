<!--
  ÉPISODE M4 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNE-MESURE.md, 6.1, étape 11 : « Alexandrie, toujours. Un astronome veut prévoir les
  éclipses. Il lui faut mesurer des longueurs dans le ciel, qu'aucune corde n'atteindra
  jamais. »

  La porte ouvre sur l'épisode M5, « La table des cordes ». Le joueur fait un pari, qui
  n'est pas jugé : c'est M5 qui répondra.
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
    Alexandrie, toujours. Un astronome veut prévoir les éclipses. Il lui faut des longueurs
    dans le ciel : d'une étoile à une autre, de la Terre à la Lune. Aucune corde ne les
    atteindra jamais, et aucune ombre ne les donnera.
  </p>
  <p class="question">Comment mesurer une longueur qu'aucune corde ne peut suivre ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode M5, « La table des cordes ».</p>
      <p class="fin">Fin de l'épisode M4.</p>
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
