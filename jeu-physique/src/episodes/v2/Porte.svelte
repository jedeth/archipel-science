<!--
  ÉPISODE V2 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 11 : « Et si les masses étaient si serrées qu'on ne
  les distinguait plus ? » Seconde porte, fermée : « Que fait la secousse quand elle arrive
  au bout ? »

  La porte ouvre sur l'épisode V3 (« La note de la corde »). Le joueur fait un pari, qui
  n'est pas jugé : V3 y répondra. La seconde question est seulement posée.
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
    Ta file a des masses bien séparées : une tous les 2 cm. Imagine qu'on les prenne de
    plus en plus petites, de plus en plus serrées, jusqu'à ne plus les distinguer.
  </p>
  <p class="question">Que devient la file ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton pari est noté : « {pari.texte} ». L'épisode suivant, « La note de la corde »,
        tend une vraie corde. Tu y verras aussi ce que le jeu t'a caché ici : ce que fait
        la secousse quand elle arrive au bout.
      </p>
      <p class="fin">Fin de l'épisode V2.</p>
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
