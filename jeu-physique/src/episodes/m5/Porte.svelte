<!--
  ÉPISODE M5 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNE-MESURE.md, 7.1, étape 11 : « La table ne donne la corde que tous les 7,5°. Entre deux
  lignes, on devine. Peut-on fabriquer une règle qui donne la valeur pour n'importe quel
  angle, et même pour ce qu'on n'a jamais mesuré ? »

  La porte ouvre sur l'épisode M6, « La machine à prévoir ». Le joueur fait un pari, qui
  n'est pas jugé : c'est M6 qui répondra.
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
    La table d'Hipparque ne donne la corde que tous les 7,5°. Entre deux lignes, il faut
    deviner. Giac, lui, a répondu pour n'importe quel angle, d'un seul coup : il n'a pas lu
    une table, il a suivi une règle.
  </p>
  <p class="question">Peut-on fabriquer une règle qui donne la valeur pour tout, même pour ce qu'on n'a jamais mesuré ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode M6, « La machine à prévoir ».</p>
      <p class="fin">Fin de l'épisode M5.</p>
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
